import { supabase } from "@/integrations/supabase/client";
import type { Answers } from "@/lib/drawn-shape";
import { DNA_AXIS_IDS } from "@/lib/novel-types";
import { addIfMissing } from "@/lib/shelf-lookup";

/**
 * Where a drawn shape lives. Signed out: in this browser. Signed in: on the
 * account (public.reader_shapes). A shape drawn before signing up moves over
 * the first time they are signed in, if they tapped "Save my shape".
 */
export interface ShapeDraft {
  answers: Answers;
  /** slugs of books they said they loved */
  loved: string[];
  /** they got as far as the result */
  done: boolean;
}

const KEY = "nv:drawn-shape";
/** Long enough to confirm an email, short enough not to surprise anyone later. */
const WAIT_MS = 24 * 60 * 60 * 1000;

/** Keeps only what can be an answer: a known quality with a place from 0 to 100. */
function cleanAnswers(raw: unknown): Answers {
  const out: Answers = {};
  if (!raw || typeof raw !== "object") return out;
  for (const id of DNA_AXIS_IDS) {
    const v = (raw as Record<string, unknown>)[id];
    if (typeof v === "number" && v >= 0 && v <= 100) out[id] = v;
  }
  return out;
}

const isEmpty = (d: ShapeDraft) => Object.keys(d.answers).length === 0 && d.loved.length === 0;

// ─── This browser ────────────────────────────────────────────────────────────

type Stored = Partial<ShapeDraft> & { savedAt?: number };

function readStored(): (ShapeDraft & { savedAt?: number }) | null {
  try {
    const raw = JSON.parse(window.localStorage.getItem(KEY) ?? "null") as Stored | null;
    if (!raw || typeof raw !== "object") return null;
    const loved = Array.isArray(raw.loved) ? raw.loved.filter((s): s is string => typeof s === "string").slice(0, 3) : [];
    const draft = { answers: cleanAnswers(raw.answers), loved, done: raw.done === true };
    return isEmpty(draft) ? null : { ...draft, savedAt: typeof raw.savedAt === "number" ? raw.savedAt : undefined };
  } catch {
    return null;
  }
}

function store(draft: ShapeDraft, savedAt?: number): void {
  try {
    if (isEmpty(draft)) window.localStorage.removeItem(KEY);
    else window.localStorage.setItem(KEY, JSON.stringify({ ...draft, savedAt }));
  } catch {
    /* storage is off: the shape lasts as long as the page */
  }
}

const plain = ({ answers, loved, done }: ShapeDraft): ShapeDraft => ({ answers, loved, done });

export function readShapeDraft(): ShapeDraft | null {
  const d = readStored();
  return d && plain(d);
}
export const saveShapeDraft = (draft: ShapeDraft): void => store(plain(draft));
export const clearShapeDraft = (): void => store({ answers: {}, loved: [], done: false });

/** "Save my shape" while signed out: PendingShape finishes it once they are signed in. */
export const keepForSignUp = (draft: ShapeDraft, now = Date.now()): void => store(plain(draft), now);

/** The shape waiting for an account, if they asked for that within the last day. */
export function waitingShape(now = Date.now()): ShapeDraft | null {
  const d = readStored();
  return d?.savedAt !== undefined && now - d.savedAt <= WAIT_MS ? plain(d) : null;
}

// ─── The account ─────────────────────────────────────────────────────────────

/** What they told us; null when they never drew a shape. Rejects when it can't be read. */
export async function loadAnswers(userId: string): Promise<Answers | null> {
  const { data, error } = await supabase.from("reader_shapes").select("answers").eq("user_id", userId).maybeSingle();
  if (error) throw error;
  const answers = cleanAnswers(data?.answers);
  return Object.keys(answers).length ? answers : null;
}

export async function saveAnswers(userId: string, answers: Answers): Promise<void> {
  const { error } = await supabase
    .from("reader_shapes")
    .upsert({ user_id: userId, answers, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
  if (error) throw error;
}

/** Puts loved books on the shelf as read. Returns the titles that were new there. */
async function shelveLoved(userId: string, slugs: string[]): Promise<string[]> {
  if (slugs.length === 0) return [];
  const { data, error } = await supabase
    .from("novel_analyses")
    .select("slug, cache_key, title, author")
    .eq("is_validated", true)
    .in("slug", slugs);
  if (error) throw error;
  const added: string[] = [];
  for (const slug of slugs) {
    const b = (data ?? []).find((r) => r.slug === slug);
    if (!b) continue;
    const book = { cacheKey: b.cache_key, title: b.title, author: b.author ?? "", status: "finished" as const, undated: true };
    const result = await addIfMissing(userId, book, "drawn-shape");
    if (result === "failed") throw new Error(`Couldn't add ${b.title}`);
    if (result === "added") added.push(b.title);
  }
  return added;
}

const SAVED = "nv:shape-saved";
/** The home page re-reads the reader's shape and shelf when this fires. */
export function onShapeSaved(cb: () => void): () => void {
  window.addEventListener(SAVED, cb);
  return () => window.removeEventListener(SAVED, cb);
}

/** Saves a drawn shape to the account, answers first. Returns what to tell the reader. */
export async function saveShape(userId: string, draft: ShapeDraft): Promise<string> {
  const said = Object.keys(draft.answers).length > 0;
  if (said) await saveAnswers(userId, draft.answers);
  const added = await shelveLoved(userId, draft.loved);
  window.dispatchEvent(new Event(SAVED));
  const books = added.length ? `${listTitles(added)} ${added.length === 1 ? "is" : "are"} on your shelf.` : "";
  return [said && "Your shape is saved.", books].filter(Boolean).join(" ") || "Your books were already on your shelf.";
}

const listTitles = (t: string[]) => (t.length < 2 ? (t[0] ?? "") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`);
