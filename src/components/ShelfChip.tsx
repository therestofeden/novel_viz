import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { BookmarkPlus, Library, X } from "lucide-react";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";
import { track } from "@/lib/track";
import { emitShelfChanged, onShelfChanged } from "@/lib/shelf-events";
import { rememberSave } from "@/lib/pending-save";
import { useAuth } from "@/hooks/useAuth";
import { RatingControl } from "@/components/RatingControl";
import { NovelAnalysis } from "@/lib/novel-types";
import { normalizeForSearch } from "@/lib/utils";
import {
  ReadingStatusControl,
  STATUS_WORD,
  statusPatch,
  type ReadingStatus,
} from "@/components/ReadingStatusControl";

// Kept as a re-export for older imports. The source of truth is ReadingStatusControl.
export { STATUS_WORD };

type ShelfRow = {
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

interface Props {
  analysis: NovelAnalysis;
  cacheKey: string | null;
  /** told the saved status whenever it changes; null when the book isn't on the shelf */
  onStatus?: (status: ReadingStatus | null) => void;
}

/**
 * Shelf chip: shown on an analysed book.
 * - Signed-out → "Save to shelf" (routes to /auth, then back to this page)
 * - Signed-in → the shared ReadingStatusControl (radiogroup). Nothing is
 *   checked until the book is saved, and picking an option adds it. Once it's
 *   saved, picking another option changes the status directly (no cycling).
 *   Then come the 0–10 rating (Read only), the shelf link and remove.
 */
export const ShelfChip = ({ analysis, cacheKey, onStatus }: Props) => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [row, setRow] = useState<ShelfRow | null>(null);
  const savedStatus = row?.status ?? null;
  useEffect(() => onStatus?.(savedStatus), [savedStatus, onStatus]);
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<ReadingStatus | null>(null);
  // Polite live-region text. Status changes are announced here because the
  // focused radio's own name doesn't change.
  const [announce, setAnnounce] = useState("");
  // Each status write gets a number; a response that isn't the latest one is ignored.
  const writeSeq = useRef(0);
  // Bumped when another component (ReaderNotes) changes this book's row, so we re-read it.
  const [reloadKey, setReloadKey] = useState(0);
  useEffect(() => onShelfChanged(cacheKey, "chip", () => setReloadKey((k) => k + 1)), [cacheKey]);
  const notify = () => cacheKey && emitShelfChanged({ cacheKey, source: "chip" });
  const [shelfId, setShelfId] = useState<string | null>(null);

  // Look up the user's default shelf and this book's row on it
  useEffect(() => {
    if (!user || !cacheKey) {
      setRow(null);
      setShelfId(null);
      return;
    }
    let cancelled = false;
    (async () => {
      const { data: shelves } = await supabase
        .from("shelves")
        .select("id")
        .eq("user_id", user.id)
        .eq("is_default", true)
        .limit(1);
      const sid = shelves?.[0]?.id ?? null;
      if (cancelled) return;
      setShelfId(sid);
      if (!sid) {
        setRow(null);
        return;
      }
      const { data: existingRows } = await supabase
        .from("shelf_books")
        .select("id, cache_key, title, author, status, rating, started_at, finished_at, note")
        .eq("shelf_id", sid);
      if (cancelled) return;
      const match = findShelfRow((existingRows as ShelfBookLookupRow[] | null) ?? [], analysis.title, analysis.author, cacheKey);
      setRow(match);
    })();
    return () => {
      cancelled = true;
    };
  }, [user, cacheKey, analysis.title, analysis.author, reloadKey]);

  // 2026-07-22 (Stefano: "the add to library - read - want to read thing is
  // confusing"): this insert used to omit `status` entirely and rely on the
  // shelf_books.status column default — which was 'finished', a leftover
  // from before the want/reading/finished lifecycle existed (the table's
  // original migration, 002_shelf_foundations, predates rating_0_10_and_
  // started_at by over a week). Effect in production: every "Add to shelf"
  // click silently created a row marked already-read — with no
  // started_at/finished_at (a combination cycling through the UI can never
  // actually produce), the rating control exposed immediately, and no way
  // to say "I just want to read this later" without noticing afterwards and
  // clicking through the status pill. Confirmed via query: 49 of the 52
  // shelf_books rows in production carry exactly that fingerprint
  // (status='finished' AND started_at IS NULL AND finished_at IS NULL).
  // Fixed on both ends: the column default is now 'want' (see the
  // accompanying migration), and this function always passes status
  // explicitly, taken from an explicit user choice shown at add time
  // instead of one undifferentiated button.
  //
  // Same-day follow-up: added "reading" as a third add-time choice
  // (previously only reachable by adding then cycling the pill once). Mirrors
  // cycleStatus below — "reading" and "finished" both stamp started_at,
  // only "finished" also stamps finished_at — so a book added straight into
  // "reading" ends up in exactly the state it would if it had gotten there
  // by cycling through the pill instead.
  const addToShelf = async (status: ReadingStatus) => {
    if (authLoading) return;
    if (!user) {
      // Finished by PendingSave once they are signed in.
      if (cacheKey) rememberSave({ cacheKey, title: analysis.title, author: analysis.author || "", status });
      navigate(`/auth?next=${encodeURIComponent(location.pathname + location.search)}`);
      return;
    }
    if (!cacheKey || !shelfId) {
      toast.error("Couldn't add to shelf yet — try again in a moment.");
      return;
    }
    setBusy(true);
    setPending(status);
    const now = new Date().toISOString();
    try {
      // Upsert on the UNIQUE (shelf_id, cache_key) key: if the book was
      // already added elsewhere (e.g. by ReaderNotes) and this component
      // hadn't heard yet, set its status instead of failing. The note and
      // rating aren't in the payload, so they are left as they are.
      const { data: inserted, error } = await supabase
        .from("shelf_books")
        .upsert(
          {
            user_id: user.id,
            shelf_id: shelfId,
            cache_key: cacheKey,
            title: analysis.title,
            author: analysis.author || "",
            status,
            started_at: status === "finished" || status === "reading" ? now : null,
            finished_at: status === "finished" ? now : null,
          },
          { onConflict: "shelf_id,cache_key" },
        )
        .select("id, status, rating, started_at, finished_at, note")
        .maybeSingle();
      if (error) throw error;
      setRow((inserted as ShelfRow | null) ?? null);
      track("shelf_add", { status });
      notify();
      setAnnounce(`${analysis.title} added to your shelf as ${STATUS_WORD[status]}`);
      toast.success(`Added to your shelf · ${STATUS_WORD[status]}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't update shelf");
    } finally {
      setBusy(false);
      setPending(null);
    }
  };

  const removeFromShelf = async () => {
    if (!user || !cacheKey || !shelfId || !row) return;
    const removed = row;
    setBusy(true);
    try {
      const { error } = await supabase.from("shelf_books").delete().eq("id", removed.id);
      if (error) throw error;
      setRow(null);
      notify();
      toast.success("Removed from your shelf", {
        description: removed.note ? "Your note was removed too." : undefined,
        action: {
          label: "Undo",
          onClick: async () => {
            const { data: restored, error: restoreError } = await supabase
              .from("shelf_books")
              .insert({
                user_id: user.id,
                shelf_id: shelfId,
                cache_key: cacheKey,
                title: analysis.title,
                author: analysis.author || "",
                note: removed.note,
                status: removed.status,
                started_at: removed.started_at,
                finished_at: removed.finished_at,
                rating: removed.rating,
              })
              .select("id, status, rating, started_at, finished_at, note")
              .maybeSingle();
            if (restoreError || !restored) {
              toast.error("Couldn't restore");
              return;
            }
            setRow(restored as ShelfRow);
            notify();
            toast.success("Restored to your shelf");
          },
        },
      });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't update shelf");
    } finally {
      setBusy(false);
    }
  };

  // Write `next` over `prev` optimistically. On error, roll this row back.
  // Returns true if this write landed and is still the latest one.
  const writeStatus = async (prev: ShelfRow, next: ShelfRow): Promise<boolean> => {
    const mine = ++writeSeq.current;
    setRow(next);
    const { status, started_at, finished_at, rating } = next;
    const { error } = await supabase
      .from("shelf_books")
      .update({ status, started_at, finished_at, rating })
      .eq("id", next.id);
    if (mine !== writeSeq.current) return false;
    if (error) {
      setRow(prev);
      setAnnounce(`Couldn't save. ${analysis.title} is still ${STATUS_WORD[prev.status]}.`);
      toast.error("Couldn't update status");
      return false;
    }
    return true;
  };

  const changeStatus = async (nextStatus: ReadingStatus) => {
    if (!row || nextStatus === row.status) return;
    const prev = row;
    const next: ShelfRow = { ...row, ...statusPatch(row, nextStatus) };
    setAnnounce(`${analysis.title}: ${STATUS_WORD[nextStatus]}`);
    const ok = await writeStatus(prev, next);
    if (!ok) return;
    track("status_set", { status: nextStatus });
    // Leaving Read clears the rating and dates (DB rule). Offer a way back
    // instead of losing them silently.
    if (prev.rating != null && next.rating == null) {
      toast(`Rating ${prev.rating}/10 removed`, {
        description: `${analysis.title} is now ${STATUS_WORD[nextStatus]}.`,
        action: {
          label: "Undo",
          onClick: async () => {
            if (await writeStatus(next, prev)) setAnnounce(`${analysis.title}: ${STATUS_WORD[prev.status]}, rating restored`);
          },
        },
      });
    }
  };

  const setRating = async (rating: number | null) => {
    if (!row) return;
    const prev = row;
    setRow({ ...row, rating });
    const { error } = await supabase.from("shelf_books").update({ rating }).eq("id", row.id);
    if (error) {
      setRow(prev);
      toast.error("Couldn't save rating");
    } else {
      track("rating_set", { rating });
    }
  };

  // Signed out: one "Save to shelf" that goes through /auth and back here.
  if (!user) {
    return (
      <div className="flex items-stretch border border-foreground">
        <button
          type="button"
          onClick={() => addToShelf("want")}
          disabled={busy || authLoading}
          className="inline-flex h-11 items-center gap-2 bg-card px-4 text-[13px] font-medium transition-colors hover:bg-foreground/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-60 md:h-9"
        >
          <BookmarkPlus aria-hidden="true" className="h-4 w-4" />
          Save to shelf
        </button>
      </div>
    );
  }

  const focusRing =
    "focus-visible:relative focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background";

  return (
    <div className="flex flex-wrap items-stretch gap-2">
      <ReadingStatusControl
        value={row?.status ?? null}
        onChange={(s) => (row ? changeStatus(s) : addToShelf(s))}
        title={analysis.title}
        disabled={busy}
        pending={pending}
      />
      {row?.status === "finished" && (
        <div className="flex items-center border border-foreground bg-card px-2">
          <RatingControl value={row.rating} onChange={setRating} disabled={busy} className="border-0 px-1" />
        </div>
      )}
      <div className="flex items-stretch border border-foreground">
        <Link
          to="/shelf"
          className={`inline-flex h-11 items-center gap-1.5 bg-card px-3 text-[13px] font-medium hover:bg-foreground/10 md:h-9 ${focusRing}`}
        >
          <Library aria-hidden="true" className="h-4 w-4" /> Shelf
        </Link>
        {row && (
          <button
            type="button"
            onClick={removeFromShelf}
            disabled={busy}
            aria-label={`Remove ${analysis.title} from your shelf`}
            title="Remove from shelf"
            className={`inline-flex h-11 w-11 items-center justify-center border-l border-foreground bg-card transition-colors hover:bg-destructive hover:text-destructive-foreground disabled:opacity-60 md:h-9 md:w-9 ${focusRing}`}
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        )}
      </div>
      <span role="status" aria-live="polite" className="sr-only">
        {announce}
      </span>
    </div>
  );
};
