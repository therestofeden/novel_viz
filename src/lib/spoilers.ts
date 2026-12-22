import type { Character, PlotEvent, Relationship } from "@/lib/novel-types";

/**
 * Spoiler rules for the book page (design review 2026-12-21).
 *
 * The home page promises "the timeline with spoilers held back", but the page
 * used to open with everything showing, and three places leaked the ending
 * even with the slider on: the trait tiles, the network's relationship text,
 * and the AI essay. The rules live here, away from React, so every view hides
 * the same things.
 */

/** Where a reader who hasn't told us anything starts: enough to meet the cast. */
export const DEFAULT_PROGRESS = 25;

export interface SpoilerView {
  /** true: the whole book is showing, ending included */
  showAll: boolean;
  /** 0-100, how far the reader has got; used when `showAll` is false */
  progress: number;
  /** the reader said where they are; without it `progress` is only our starting guess */
  placed?: boolean;
}

type StoredView = SpoilerView & { finished: boolean };

const storageKey = (bookKey: string) => `nv:spoilers:${bookKey}`;

/** A finished book has nothing left to spoil; anything else starts held back. */
export function defaultView(finished: boolean): SpoilerView {
  return { showAll: finished, progress: DEFAULT_PROGRESS };
}

/**
 * The reader's last choice for this book, or null. A choice made before they
 * finished the book is dropped once they have: it was about where they were.
 */
export function loadView(bookKey: string | null, finished: boolean): SpoilerView | null {
  if (!bookKey) return null;
  try {
    const raw = window.localStorage.getItem(storageKey(bookKey));
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<StoredView>;
    if (typeof v.showAll !== "boolean" || typeof v.progress !== "number" || !Number.isFinite(v.progress)) return null;
    if (finished && !v.finished) return null;
    return {
      showAll: v.showAll,
      progress: Math.max(0, Math.min(100, v.progress)),
      // Choices saved before 2026-12-22 don't say: any place but the default was theirs.
      placed: v.placed ?? v.progress !== DEFAULT_PROGRESS,
    };
  } catch {
    return null;
  }
}

export function saveView(bookKey: string | null, view: SpoilerView, finished: boolean): void {
  if (!bookKey) return;
  try {
    window.localStorage.setItem(storageKey(bookKey), JSON.stringify({ ...view, finished } satisfies StoredView));
  } catch {
    /* private mode or full storage: the choice just lasts for this visit */
  }
}

// ─── Relationships ───────────────────────────────────────────────────────────

/** Same tolerance the timeline and the network use for "has the reader got here". */
export const isAhead = (position: number, progress: number) => position > progress + 0.1;

/** A relationship whose story the reader hasn't reached: the line shows, the description doesn't. */
export type MaskedRelationship = Relationship & {
  masked?: true;
  /** masked, but its kind (family, work...) is safe to name once both people have been met */
  kindShown?: true;
  /** masked: the first scene the two share that the reader has already read */
  seenIn?: string;
};

/**
 * Kinds that say nothing about what happens. Romance and enmity are often
 * where the book is going (Elizabeth and Wickham), so those stay unnamed.
 */
const OPEN_KINDS = new Set(["family", "friend", "mentor", "professional", "acquaintance"]);
/** ...unless the tie itself is the secret ("secretly his father"). */
const SECRET_TIE =
  /\b(secret(?:ly)?|unknown to|unaware|unbeknownst|reveal(?:s|ed)?|turns out|discover(?:s|ed)?|true (?:identity|parentage|father|mother|son|daughter)|biological|illegitimate|long-lost|disguis(?:e|ed)|conceal(?:s|ed)?|impost[eo]r|pretend(?:s|ing)?|posing as)\b/i;

/**
 * When it is safe to say what a relationship is. Descriptions sum up the whole
 * arc ("from wounded pride to devotion"), so being introduced isn't enough.
 * New maps carry `revealedAt`; older ones fall back to the last event the two
 * share, and to the end of the book when they share none.
 */
export function relationshipKnownAt(rel: Relationship, events: PlotEvent[]): number {
  if (typeof rel.revealedAt === "number" && Number.isFinite(rel.revealedAt)) return rel.revealedAt;
  let last = -1;
  for (const e of events) {
    if (e.characterIds.includes(rel.fromId) && e.characterIds.includes(rel.toId)) last = Math.max(last, e.position);
  }
  return last < 0 ? 100 : last;
}

/** Same length and order as the input, so indexes stay valid. */
export function maskRelationships(
  relationships: Relationship[],
  events: PlotEvent[],
  progress: number,
): MaskedRelationship[] {
  if (progress >= 100) return relationships;
  return relationships.map((r) => {
    if (!isAhead(relationshipKnownAt(r, events), progress)) return r;
    const first = events
      .filter((e) => !isAhead(e.position, progress) && e.characterIds.includes(r.fromId) && e.characterIds.includes(r.toId))
      .sort((a, b) => a.position - b.position)[0];
    return {
      ...r,
      description: "",
      masked: true as const,
      ...(OPEN_KINDS.has(r.type) && !SECRET_TIE.test(r.description ?? "") ? { kindShown: true as const } : {}),
      ...(first ? { seenIn: first.title } : {}),
    };
  });
}

// ─── Shared scenes ───────────────────────────────────────────────────────────

export interface SceneLink {
  fromId: string;
  toId: string;
  /** how many events they share */
  scenes: number;
  /** position of the first one: the link appears when the reader gets there */
  firstAt: number;
}

/**
 * Links for characters the map leaves on their own. Many maps name eight to
 * fourteen characters but only a handful of relationships, so people like
 * Mr Bennet floated unattached. When such a character shares an event with
 * someone, that is a real connection we already know about: draw it, to the
 * one or two people they share most scenes with.
 */
export function sceneLinks(
  characters: Character[],
  relationships: Relationship[],
  events: PlotEvent[],
  perCharacter = 2,
): SceneLink[] {
  const linked = new Set<string>();
  for (const r of relationships) {
    linked.add(r.fromId);
    linked.add(r.toId);
  }
  const known = new Set(characters.map((c) => c.id));
  const out = new Map<string, SceneLink>();
  for (const c of characters) {
    if (linked.has(c.id)) continue;
    const shared = new Map<string, { scenes: number; firstAt: number }>();
    for (const e of events) {
      if (!e.characterIds.includes(c.id)) continue;
      for (const other of new Set(e.characterIds)) {
        if (other === c.id || !known.has(other)) continue;
        const s = shared.get(other);
        shared.set(other, {
          scenes: (s?.scenes ?? 0) + 1,
          firstAt: Math.min(s?.firstAt ?? Infinity, e.position),
        });
      }
    }
    [...shared.entries()]
      .sort((a, b) => b[1].scenes - a[1].scenes || a[1].firstAt - b[1].firstAt || a[0].localeCompare(b[0]))
      .slice(0, perCharacter)
      .forEach(([other, s]) => {
        const key = [c.id, other].sort().join("|");
        if (!out.has(key)) out.set(key, { fromId: c.id, toId: other, ...s });
      });
  }
  return [...out.values()];
}

// ─── Text ────────────────────────────────────────────────────────────────────

const FATE_WORDS =
  /\b(dies|died|dying|death|dead|deceased|kill(?:s|ed|er|ing)?|murder(?:s|ed|er|ing)?|suicide|hang(?:s|ed)|execut(?:es|ed|ion)|betray(?:s|ed|al)?|sacrific(?:e|es|ed|ing)|eventual(?:ly)?|ultimately|in the end|turns out|secretly|revealed)\b/i;

/**
 * Character notes are written about the whole book, and some name a fate.
 * This is a coarse net, not a guarantee: it holds back the notes that say so
 * outright until the reader has finished.
 */
export function mayGiveAway(text: string | null | undefined): boolean {
  return !!text && FATE_WORDS.test(text);
}

/** "Mr. Darcy", "D.H. Lawrence", "St. Petersburg": a full stop that doesn't end a sentence. */
const NOT_AN_END = /(?:^|[\s("“‘])(?:Mrs?|Ms|Dr|St|Sr|Jr|Prof|Rev|Capt|Col|Gen|Lt|Sgt|Mme|Mlle|Fr|No|Vol|vs|c|ca|(?:[A-Z]\.)*[A-Z])\.$/;
/** Wording that announces where the story goes. */
const TELLS =
  /\b(eventual(?:ly)?|ultimate(?:ly)?|in the end|at last|finally|culminat\w+|end(?:s|ing) (?:in|with)|turns out|only to|followed by|result(?:s|ing) in|triggers?|doom(?:ed)?|downfall|ruin|redemption|true love|(?:his|her|their|own) (?:own )?(?:tragic )?(?:death|suicide|execution|assassination|murder|demise|destruction)|double suicide|(?:early|sudden|tragic)\W+(?:\w+\W+)?death|driven to)\b/i;

/**
 * Summaries run to the end of the book, but their first sentence is nearly
 * always the set-up. This returns the part that is safe to show while spoilers
 * are held back: the first sentence, cut short at the clause before it starts
 * telling. Equal to the whole summary when that is one harmless sentence; null
 * when nothing useful is left.
 */
export function summaryOpening(summary: string | null | undefined): string | null {
  const text = summary?.trim() ?? "";
  if (!text) return null;
  let first = text;
  for (const m of text.matchAll(/[.!?]["”’')\]]*(?=\s+["“‘(*]?[\p{Lu}\d])/gu)) {
    const upTo = text.slice(0, m.index! + m[0].length);
    if (NOT_AN_END.test(upTo)) continue;
    first = upTo;
    break;
  }
  const tells = TELLS.exec(first);
  if (!tells) return first;
  const before = first.slice(0, tells.index);
  const cut = Math.max(before.lastIndexOf(", "), before.lastIndexOf("; "), before.lastIndexOf("—"), before.lastIndexOf(" – "));
  const head = before.slice(0, Math.max(0, cut)).trim();
  return head.length >= 50 ? `${head}…` : null;
}

/** The one DNA axis whose evidence is, by definition, about the ending. */
export const ENDING_AXIS = "ending_openness";
