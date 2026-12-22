import type { ReadingStatus } from "@/components/ReadingStatusControl";
import { supabase } from "@/integrations/supabase/client";
import { emitShelfChanged } from "@/lib/shelf-events";
import { track } from "@/lib/track";
import { normalizeForSearch } from "@/lib/utils";

export type ShelfRow = {
  id: string;
  status: ReadingStatus;
  rating: number | null;
  started_at: string | null;
  finished_at: string | null;
  note: string | null;
};

export type ShelfBookLookupRow = ShelfRow & { cache_key: string; title: string; author: string };

const authorSurname = (name: string): string => {
  const parts = normalizeForSearch(name).split(" ");
  return parts[parts.length - 1] ?? "";
};

/**
 * Finds this book's existing row on the shelf, if any. Matches by
 * normalized title (+ author surname when both sides have one) instead of
 * an exact cache_key match — cache_key embeds whatever author string a
 * given analysis run happened to return, and that can drift for the same
 * book across separate analyses (e.g. "" vs "John Steinbeck"), which used
 * to let the same title silently get added to the shelf twice. Falls back
 * to an exact cache_key match first, since it's the most precise signal
 * when available.
 */
export function findShelfRow(
  rows: ShelfBookLookupRow[],
  title: string,
  author: string | null | undefined,
  cacheKey: string | null,
): ShelfBookLookupRow | null {
  if (cacheKey) {
    const byCacheKey = rows.find((r) => r.cache_key === cacheKey);
    if (byCacheKey) return byCacheKey;
  }

  const normTitle = normalizeForSearch(title);
  const candidates = rows.filter((r) => normalizeForSearch(r.title) === normTitle);
  if (candidates.length === 0) return null;
  if (candidates.length === 1) return candidates[0];

  // Multiple rows share this normalized title — disambiguate by author
  // surname when we have one on both sides; otherwise just take the first.
  if (author && author.trim() && author !== "Unknown") {
    const authorMatch = candidates.find((r) => normalizeForSearch(r.author).includes(authorSurname(author)));
    if (authorMatch) return authorMatch;
  }
  return candidates[0];
}

/**
 * Puts a book on the reader's default shelf unless it is already there, in
 * which case nothing about it changes. Used when something else brings a book
 * in: a save that waited for sign-up, or a first note.
 */
export async function addIfMissing(
  userId: string,
  /** `undated`: read at some point, we don't know when, so it isn't counted as finished this year */
  book: { cacheKey: string; title: string; author: string; status: ReadingStatus; undated?: boolean },
  source: string,
): Promise<"added" | "there" | "failed"> {
  const { data: shelves } = await supabase.from("shelves").select("id").eq("user_id", userId).eq("is_default", true).limit(1);
  const shelfId = shelves?.[0]?.id;
  if (!shelfId) return "failed";
  const { data: rows, error: readError } = await supabase
    .from("shelf_books")
    .select("id, cache_key, title, author, status, rating, started_at, finished_at, note")
    .eq("shelf_id", shelfId);
  if (readError) return "failed";
  if (findShelfRow((rows as ShelfBookLookupRow[] | null) ?? [], book.title, book.author, book.cacheKey)) return "there";
  const now = new Date().toISOString();
  const { error } = await supabase.from("shelf_books").insert({
    user_id: userId,
    shelf_id: shelfId,
    cache_key: book.cacheKey,
    title: book.title,
    author: book.author,
    status: book.status,
    started_at: book.status === "want" || book.undated ? null : now,
    finished_at: book.status === "finished" && !book.undated ? now : null,
  });
  if (error) return error.code === "23505" ? "there" : "failed";
  emitShelfChanged({ cacheKey: book.cacheKey, source });
  track("shelf_add", { status: book.status });
  return "added";
}
