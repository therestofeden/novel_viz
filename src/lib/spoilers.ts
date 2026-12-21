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
    return { showAll: v.showAll, progress: Math.max(0, Math.min(100, v.progress)) };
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

/** A relationship whose nature the reader hasn't reached: the line shows, the story doesn't. */
export type MaskedRelationship = Relationship & { masked?: true };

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
  return relationships.map((r) =>
    isAhead(relationshipKnownAt(r, events), progress) ? { ...r, description: "", masked: true as const } : r,
  );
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

/** The one DNA axis whose evidence is, by definition, about the ending. */
export const ENDING_AXIS = "ending_openness";
