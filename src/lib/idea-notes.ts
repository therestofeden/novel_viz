import { supabase } from "@/integrations/supabase/client";

/**
 * A reader's notes and stars on the ideas of a non-fiction book.
 *
 * Signed in, they belong to the account (public.idea_notes). Signed out, they
 * stay in this browser, as they always did, and move to the account the first
 * time that book is opened signed in. One shared store, because the ideas and
 * "Your notes" show the same marks on the same page.
 */
export interface IdeaMark {
  ideaId: string;
  /** the idea's own words, so a note still makes sense if the book is mapped again */
  claim: string;
  note: string;
  starred: boolean;
}
export type IdeaMarks = Readonly<Record<string, IdeaMark>>;

interface Book {
  marks: IdeaMarks;
  /** whose marks these are: a user id, null for this browser, undefined before loading */
  owner: string | null | undefined;
}

const EMPTY: IdeaMarks = {};
const books = new Map<string, Book>();
const listeners = new Set<() => void>();
const publish = (key: string, book: Book) => {
  books.set(key, book);
  listeners.forEach((l) => l());
};

export const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
export const marksFor = (key: string): IdeaMarks => books.get(key)?.marks ?? EMPTY;
/** Tests only. */
export const resetIdeaNotes = () => books.clear();

const isEmpty = (m: IdeaMark) => !m.starred && !m.note.trim();

// ─── This browser ────────────────────────────────────────────────────────────

const storageKey = (key: string) => `nviz_ideas_${key}`;

function readLocal(key: string): Record<string, IdeaMark> {
  try {
    const raw = JSON.parse(window.localStorage.getItem(storageKey(key)) ?? "null") as
      | { stars?: string[]; notes?: Record<string, string>; claims?: Record<string, string> }
      | null;
    const out: Record<string, IdeaMark> = {};
    const at = (id: string) => (out[id] ??= { ideaId: id, claim: raw?.claims?.[id] ?? "", note: "", starred: false });
    for (const id of raw?.stars ?? []) at(id).starred = true;
    for (const [id, note] of Object.entries(raw?.notes ?? {})) if (typeof note === "string" && note) at(id).note = note;
    return out;
  } catch {
    return {};
  }
}

function writeLocal(key: string, marks: IdeaMarks): void {
  try {
    const list = Object.values(marks);
    if (list.length === 0) return window.localStorage.removeItem(storageKey(key));
    window.localStorage.setItem(
      storageKey(key),
      JSON.stringify({
        stars: list.filter((m) => m.starred).map((m) => m.ideaId),
        notes: Object.fromEntries(list.filter((m) => m.note).map((m) => [m.ideaId, m.note])),
        claims: Object.fromEntries(list.map((m) => [m.ideaId, m.claim])),
      }),
    );
  } catch {
    /* storage is off: the marks last for this visit */
  }
}

// ─── The account ─────────────────────────────────────────────────────────────

const toRow = (userId: string, key: string, m: IdeaMark) => ({
  user_id: userId,
  cache_key: key,
  idea_id: m.ideaId,
  claim: m.claim.slice(0, 2000),
  note: m.note.slice(0, 8000),
  starred: m.starred,
  updated_at: new Date().toISOString(),
});

/** Loads once per book and reader. `claimOf` gives an idea's words for marks saved before they were kept. */
export async function loadIdeaMarks(key: string, userId: string | null, claimOf: (id: string) => string): Promise<void> {
  if (books.get(key)?.owner === userId && books.has(key)) return;
  const local = readLocal(key);
  if (!userId) return publish(key, { marks: local, owner: null });

  books.set(key, { marks: EMPTY, owner: userId });
  const { data, error } = await supabase
    .from("idea_notes")
    .select("idea_id, claim, note, starred")
    .eq("user_id", userId)
    .eq("cache_key", key);
  if (books.get(key)?.owner !== userId) return; // signed out or switched meanwhile
  if (error) {
    // Show what this browser has, keep it, and try the account again next time.
    books.set(key, { marks: local, owner: undefined });
    listeners.forEach((l) => l());
    throw error;
  }
  const marks: Record<string, IdeaMark> = {};
  for (const r of data ?? []) marks[r.idea_id] = { ideaId: r.idea_id, claim: r.claim, note: r.note, starred: r.starred };
  // What the reader marked while this was loading wins.
  Object.assign(marks, books.get(key)!.marks);
  const moving = Object.values(local).filter((m) => !marks[m.ideaId]);
  for (const m of moving) marks[m.ideaId] = { ...m, claim: m.claim || claimOf(m.ideaId) };
  publish(key, { marks, owner: userId });
  if (Object.keys(local).length === 0) return;
  if (moving.length > 0) {
    const { error: moveError } = await supabase
      .from("idea_notes")
      .upsert(moving.map((m) => toRow(userId, key, marks[m.ideaId])), { onConflict: "user_id,cache_key,idea_id", ignoreDuplicates: true });
    if (moveError) throw moveError; // the browser copy stays until the move works
  }
  writeLocal(key, EMPTY);
}

/** Changes one mark at once on screen, then saves it. Rejects if the account refused it. */
export async function saveIdeaMark(key: string, userId: string | null, mark: IdeaMark): Promise<void> {
  // A note saves a moment after the typing stops. If the reader signed out in
  // that moment, the page is someone else's by now: save it, don't show it.
  const open = books.get(key);
  const mine = !open || open.owner === undefined || open.owner === userId;
  const book = mine && open ? open : { marks: mine || userId ? EMPTY : readLocal(key), owner: userId };
  const { [mark.ideaId]: before, ...rest } = book.marks;
  const marks = isEmpty(mark) ? rest : { ...rest, [mark.ideaId]: mark };
  if (mine) publish(key, { ...book, marks });
  if (!userId) return writeLocal(key, marks);

  const { error } = isEmpty(mark)
    ? await supabase.from("idea_notes").delete().eq("user_id", userId).eq("cache_key", key).eq("idea_id", mark.ideaId)
    : await supabase.from("idea_notes").upsert(toRow(userId, key, mark), { onConflict: "user_id,cache_key,idea_id" });
  if (!error) return;
  // Not saved: a star goes back, but never throw away words someone typed.
  const now = books.get(key);
  if (mine && now?.owner === book.owner && mark.note === (before?.note ?? "")) {
    const { [mark.ideaId]: _dropped, ...others } = now.marks;
    publish(key, { ...now, marks: before ? { ...others, [mark.ideaId]: before } : others });
  }
  throw error;
}
