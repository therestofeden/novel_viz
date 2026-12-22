import { supabase } from "@/integrations/supabase/client";
import type { ReaderNote } from "@/lib/note-places";

/**
 * A reader's own notes on a book (public.reader_notes, 2026-12-22). Plain
 * storage, no AI: what the reader typed, how far in they were, and who it is
 * about. One shared store, because the pen, the character map, "Your notes"
 * and the finishing screen show the same notes on the same page.
 *
 * Nothing changes on screen until the account has it, so what a reader sees is
 * what is saved.
 */
export type NewNote = Pick<ReaderNote, "text" | "place" | "about">;

export interface BookNotes {
  notes: readonly ReaderNote[];
  /** the one line to remember a finished book by */
  line: ReaderNote | null;
  /** the account's notes are in; false while loading, after a failure, and signed out */
  ready: boolean;
}

export const NOTE_MAX = 8000;
export const LINE_MAX = 300;

const NONE: BookNotes = { notes: [], line: null, ready: false };
const books = new Map<string, { owner: string; book: BookNotes }>();
const listeners = new Set<() => void>();
const publish = (key: string, owner: string, book: BookNotes) => {
  books.set(key, { owner, book });
  listeners.forEach((l) => l());
};

export const subscribeNotes = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
export const notesFor = (key: string): BookNotes => books.get(key)?.book ?? NONE;
/** Tests only. */
export const resetReaderNotes = () => books.clear();

type Row = { id: string; kind: string; note: string; place: number | null; about: string | null; created_at: string };
const COLUMNS = "id, kind, note, place, about, created_at";
const fromRow = (r: Row): ReaderNote => ({ id: r.id, text: r.note, place: r.place, about: r.about, createdAt: r.created_at });
const tidy = (n: NewNote) => ({
  note: n.text.trim().slice(0, NOTE_MAX),
  place: n.place === null ? null : Math.max(0, Math.min(100, Math.round(n.place))),
  about: n.about,
});

/** Loads once per book and reader; a failed load is tried again next time. */
export async function loadNotes(key: string, userId: string | null): Promise<void> {
  const have = books.get(key);
  if (!userId) {
    if (have) {
      books.delete(key);
      listeners.forEach((l) => l());
    }
    return;
  }
  if (have?.owner === userId && have.book.ready) return;
  publish(key, userId, NONE);
  const { data, error } = await supabase
    .from("reader_notes")
    .select(COLUMNS)
    .eq("user_id", userId)
    .eq("cache_key", key)
    .order("created_at", { ascending: true });
  if (books.get(key)?.owner !== userId) return; // signed out or switched meanwhile
  if (error) throw error;
  const rows = (data ?? []) as Row[];
  const line = rows.find((r) => r.kind === "line");
  const notes = rows.filter((r) => r.kind === "note").map(fromRow);
  // Saved while this was loading: the answer may be from just before it.
  const { notes: early, line: earlyLine } = notesFor(key);
  publish(key, userId, {
    notes: [...notes, ...early.filter((n) => !notes.some((x) => x.id === n.id))],
    line: earlyLine ?? (line ? fromRow(line) : null),
    ready: true,
  });
}

/**
 * Returns a way to show a change once it is saved. By then the reader may have
 * signed out and someone else signed in: their page doesn't get it.
 */
function onScreen(key: string) {
  const owner = books.get(key)?.owner;
  return (change: (b: BookNotes) => Partial<BookNotes>): void => {
    const have = books.get(key);
    if (have && have.owner === owner) publish(key, have.owner, { ...have.book, ...change(have.book) });
  };
}

/** `writtenAt` keeps the date of a note that is being brought back. */
export async function addNote(key: string, userId: string, note: NewNote, writtenAt?: string): Promise<ReaderNote> {
  const show = onScreen(key);
  const { data, error } = await supabase
    .from("reader_notes")
    .insert({ user_id: userId, cache_key: key, kind: "note", ...tidy(note), ...(writtenAt && { created_at: writtenAt }) })
    .select(COLUMNS)
    .single();
  if (error) throw error;
  const saved = fromRow(data as Row);
  show((b) => ({ notes: [...b.notes, saved].sort((a, z) => a.createdAt.localeCompare(z.createdAt)) }));
  return saved;
}

export async function changeNote(key: string, note: ReaderNote): Promise<void> {
  const show = onScreen(key);
  const next = tidy(note);
  const { error } = await supabase.from("reader_notes").update({ ...next, updated_at: new Date().toISOString() }).eq("id", note.id);
  if (error) throw error;
  show((b) => ({ notes: b.notes.map((n) => (n.id === note.id ? { ...n, text: next.note, place: next.place, about: next.about } : n)) }));
}

export async function removeNote(key: string, id: string): Promise<void> {
  const show = onScreen(key);
  const { error } = await supabase.from("reader_notes").delete().eq("id", id);
  if (error) throw error;
  show((b) => ({ notes: b.notes.filter((n) => n.id !== id) }));
}

/** The one line per book. Saving it empty takes it away. */
export async function saveLine(key: string, userId: string, text: string): Promise<void> {
  const show = onScreen(key);
  const note = text.trim().slice(0, LINE_MAX);
  const mine = () => supabase.from("reader_notes");
  const line = notesFor(key).line;
  if (!note) {
    if (!line) return;
    const { error } = await mine().delete().eq("id", line.id);
    if (error) throw error;
    return show(() => ({ line: null }));
  }
  const change = () =>
    mine()
      .update({ note, updated_at: new Date().toISOString() })
      .eq("user_id", userId).eq("cache_key", key).eq("kind", "line")
      .select(COLUMNS)
      .maybeSingle();
  let { data, error } = line
    ? await change()
    : await mine().insert({ user_id: userId, cache_key: key, kind: "line", note }).select(COLUMNS).maybeSingle();
  // Written on another device since this page loaded: this one replaces it.
  if (error?.code === "23505") ({ data, error } = await change());
  if (error) throw error;
  if (!data) throw new Error("line_not_saved");
  show(() => ({ line: fromRow(data as Row) }));
}
