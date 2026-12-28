import { readableParam } from "@/lib/book-url";
import { FeedbackButton } from "@/components/FeedbackButton";
import { useEffect, useMemo, useRef, useState, lazy, Suspense } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeftRight, Loader2, LogOut, Sparkles, Trash2, BadgeCheck } from "lucide-react";
import { NovelVizLogo } from "@/components/NovelVizLogo";
import { toast } from "sonner";
import { track } from "@/lib/track";
import { cn } from "@/lib/utils";

import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useMembership } from "@/hooks/useMembership";
import Constellation from "@/components/Constellation";
import { RatingControl } from "@/components/RatingControl";
import { MustReadBadge } from "@/components/MustReadBadge";
import { ClassicBadge } from "@/components/ClassicBadge";
import { RatingDistributionSkeleton } from "@/components/RatingDistributionSkeleton";
// Same reasoning as BookPage: the recharts/d3 chunk is the second-largest
// asset in the build and this chart renders below the constellation, so
// it must not gate the shelf list from painting.
const RatingDistribution = lazy(() => import("@/components/RatingDistribution"));
import { ReadingStatusControl, STATUS_ORDER, STATUS_WORD, statusPatch, type ReadingStatus } from "@/components/ReadingStatusControl";
import { BookWords } from "@/components/notes/BookWords";
import { FinishMoment } from "@/components/notes/FinishMoment";
import { Shelf3D, ShelfReadingRoom } from "@/components/Shelf3D";
import { ThemeToggle } from "@/components/ThemeToggle";
import { glyphSource } from "@/lib/dna-glyph";
import { loadNoteSummaries, type NoteSummary } from "@/lib/note-summaries";
import type { NovelAnalysis } from "@/lib/novel-types";
import { GLYPH_SELECT, shelfToggleClass, titledGlyph, type Shelf3DBook } from "@/lib/shelf3d";


type ShelfBook = {
  id: string;
  cache_key: string;
  title: string;
  author: string;
  note: string | null;
  added_at: string;
  status: ReadingStatus;
  started_at: string | null;
  finished_at: string | null;
  rating: number | null;
};

/** One control in the header: plain words on a phone, icon and small caps from md up. */
const NAV_ITEM =
  "meta flex min-h-[44px] flex-1 items-center justify-center gap-2 whitespace-nowrap border-foreground px-1.5 hover:bg-foreground/10 " +
  "max-md:font-sans max-md:text-[13px] max-md:font-medium max-md:normal-case max-md:tracking-normal max-md:[&>svg]:hidden " +
  "md:flex-none md:border-l md:px-4 md:py-4";

const Shelf = () => {
  const { session, user, loading, signOut } = useAuth();
  const membership = useMembership();
  const navigate = useNavigate();
  const [books, setBooks] = useState<ShelfBook[]>([]);
  const [busy, setBusy] = useState(true);
  const [displayName, setDisplayName] = useState<string>("");
  const [defaultShelfId, setDefaultShelfId] = useState<string | null>(null);
  // cache_key -> slug, so clicking a book (list or graph) can jump straight to
  // its own /book/:slug page instead of routing through the home page's
  // title-based re-analysis flow (which visually looked like "jumping back
  // home" and re-ran a fresh lookup instead of opening the already-cached
  // analysis directly).
  const [slugByCacheKey, setSlugByCacheKey] = useState<Map<string, string>>(new Map());
  // cache_key -> glyph-only analysis, for the 3D shelf's spines and covers.
  const [glyphByCacheKey, setGlyphByCacheKey] = useState<Map<string, NovelAnalysis>>(new Map());
  const [filter, setFilterState] = useState<"all" | ReadingStatus>("all");
  // Books whose status was changed under the current filter stay visible until
  // the filter changes. Otherwise the book would vanish from under the control
  // the reader just used, and focus would land on another book (a11y review 2026-12-20, O1).
  const [pinnedIds, setPinnedIds] = useState<Set<string>>(new Set());
  const setFilter = (f: "all" | ReadingStatus) => {
    setFilterState(f);
    setPinnedIds(new Set());
  };
  // Latest write number per row; a response that isn't the latest is ignored.
  const statusSeq = useRef(new Map<string, number>());
  const [announce, setAnnounce] = useState("");
  // What the reader wrote on each book; null until (or unless) it could be read.
  const [noteSummaries, setNoteSummaries] = useState<Map<string, NoteSummary> | null>(null);
  const [finishing, setFinishing] = useState<{ id: string; just: boolean } | null>(null);
  const userId = user?.id;
  useEffect(() => {
    // Read again when the finishing screen closes: it may have added a line.
    if (!userId || finishing) return;
    let cancelled = false;
    loadNoteSummaries().then((s) => !cancelled && s && setNoteSummaries(s));
    return () => {
      cancelled = true;
    };
  }, [userId, finishing]);

  useEffect(() => {
    if (!loading && !session) navigate("/auth?next=/shelf", { replace: true });
  }, [loading, session, navigate]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      setBusy(true);
      const [{ data: shelfBooks }, { data: profile }, { data: shelfRow }] = await Promise.all([
        supabase
          .from("shelf_books")
          .select("id, cache_key, title, author, note, added_at, status, started_at, finished_at, rating")
          .order("added_at", { ascending: false }),
        supabase.from("profiles").select("display_name").eq("user_id", user.id).maybeSingle(),
        supabase
          .from("shelves")
          .select("id")
          .eq("user_id", user.id)
          .eq("is_default", true)
          .maybeSingle(),
      ]);
      if (cancelled) return;
      setBooks((shelfBooks ?? []) as ShelfBook[]);
      setDisplayName(profile?.display_name || user.email?.split("@")[0] || "Reader");
      setDefaultShelfId(shelfRow?.id ?? null);
      setBusy(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  // Resolve each shelf book's slug so we can link straight to /book/:slug.
  // Keyed on the cache_key set (not `books` itself) so a status change or
  // removal doesn't re-trigger this — only an actual change in which books
  // are on the shelf does. A book missing a slug (rare — only pre-slug
  // legacy rows or a non-validated analysis) falls back to the old
  // title-based route.
  const cacheKeysSignature = books.map((b) => b.cache_key).sort().join(",");
  useEffect(() => {
    if (books.length === 0) return;
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from("novel_analyses")
        .select(GLYPH_SELECT)
        .in("cache_key", books.map((b) => b.cache_key))
        .eq("is_validated", true);
      if (cancelled || !data) return;
      const m = new Map<string, string>();
      const g = new Map<string, NovelAnalysis>();
      for (const row of data as unknown as Array<{
        cache_key: string;
        slug: string | null;
        kind: string | null;
        dna: { axes?: Array<{ id: string; score: unknown }> } | null;
      }>) {
        if (row.slug) m.set(row.cache_key, row.slug);
        const axes = (row.dna?.axes ?? [])
          .filter((a) => a && typeof a.id === "string" && typeof a.score === "number")
          .map((a) => ({ id: a.id, score: a.score as number }));
        if (axes.length) g.set(row.cache_key, glyphSource("", row.kind === "nonfiction" ? "nonfiction" : "fiction", axes));
      }
      setSlugByCacheKey(m);
      setGlyphByCacheKey(g);
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cacheKeysSignature]);

  // Single source of truth for "open this book" from either the graph or the
  // list — prefers the direct /book/:slug route (opens the cached analysis
  // immediately) and only falls back to the home page's re-analysis flow
  // when we don't have a resolved slug for this cache_key.
  const openBook = (cacheKey: string, title: string) => {
    const slug = slugByCacheKey.get(cacheKey);
    navigate(slug ? `/book/${slug}` : `/?book=${readableParam(title)}`);
  };

  // Personal rating distribution — computed client-side from books already
  // on the page, no extra round-trip needed. Only "finished" books can carry
  // a rating (DB-enforced, see 20260715120000 migration) so filtering on
  // rating !== null is sufficient.
  const ratingStats = useMemo(() => {
    const counts = new Array<number>(11).fill(0);
    let sum = 0;
    let total = 0;
    for (const b of books) {
      if (b.rating === null) continue;
      counts[b.rating] += 1;
      sum += b.rating;
      total += 1;
    }
    return { counts, total, avg: total > 0 ? sum / total : null };
  }, [books]);

  const removeBook = async (id: string) => {
    const prev = books;
    const removed = prev.find((b) => b.id === id);
    setBooks((b) => b.filter((x) => x.id !== id));
    const { error } = await supabase.from("shelf_books").delete().eq("id", id);
    if (error) {
      setBooks(prev);
      toast.error("Couldn't remove book");
    } else {
      // Offer an undo (re-insert onto the default shelf) rather than a
      // blocking confirm. Notes live in reader_notes and stay either way.
      toast.success("Removed from shelf", {
        action: removed && user && defaultShelfId
          ? {
              label: "Undo",
              onClick: async () => {
                const { data: restored, error: restoreError } = await supabase
                  .from("shelf_books")
                  .insert({
                    user_id: user.id,
                    shelf_id: defaultShelfId,
                    cache_key: removed.cache_key,
                    title: removed.title,
                    author: removed.author,
                    note: removed.note,
                    status: removed.status,
                    started_at: removed.started_at,
                    finished_at: removed.finished_at,
                    rating: removed.rating,
                  })
                  .select("id, cache_key, title, author, note, added_at, status, started_at, finished_at, rating")
                  .maybeSingle();
                if (restoreError || !restored) {
                  toast.error("Couldn't restore book");
                  return;
                }
                setBooks((b) => [restored as ShelfBook, ...b]);
                toast.success("Restored");
              },
            }
          : undefined,
      });
    }
  };

  type StatusFields = Pick<ShelfBook, "status" | "started_at" | "finished_at" | "rating">;
  const pickStatus = (b: ShelfBook): StatusFields => ({
    status: b.status,
    started_at: b.started_at,
    finished_at: b.finished_at,
    rating: b.rating,
  });

  // Write the status fields for one row optimistically. On error, roll back
  // only that row (not the whole list, which could undo a concurrent rating
  // change). Returns true if this write landed and is still the latest one.
  const writeStatus = async (id: string, prev: StatusFields, next: StatusFields, title: string): Promise<boolean> => {
    const mine = (statusSeq.current.get(id) ?? 0) + 1;
    statusSeq.current.set(id, mine);
    setBooks((bs) => bs.map((b) => (b.id === id ? { ...b, ...next } : b)));
    const { error } = await supabase.from("shelf_books").update(next).eq("id", id);
    if (statusSeq.current.get(id) !== mine) return false;
    if (error) {
      setBooks((bs) => bs.map((b) => (b.id === id ? { ...b, ...prev } : b)));
      setAnnounce(`Couldn't save. ${title} is still ${STATUS_WORD[prev.status]}.`);
      toast.error("Couldn't update status");
      return false;
    }
    return true;
  };

  const changeStatus = async (book: ShelfBook, nextStatus: ReadingStatus) => {
    if (nextStatus === book.status) return;
    const prev = pickStatus(book);
    const next = statusPatch(prev, nextStatus);
    if (filter !== "all") setPinnedIds((p) => new Set(p).add(book.id));
    setAnnounce(`${book.title}: ${STATUS_WORD[nextStatus]}`);
    const ok = await writeStatus(book.id, prev, next, book.title);
    if (!ok) return;
    track("status_set", { status: nextStatus });
    if (nextStatus === "finished") setFinishing({ id: book.id, just: prev.status === "reading" });
    // Leaving Read clears the rating and dates (DB rule). Offer a way back.
    if (prev.rating != null && next.rating == null) {
      toast(`Rating ${prev.rating}/10 removed`, {
        description: `${book.title} is now ${STATUS_WORD[nextStatus]}.`,
        action: {
          label: "Undo",
          onClick: async () => {
            if (await writeStatus(book.id, next, prev, book.title))
              setAnnounce(`${book.title}: ${STATUS_WORD[prev.status]}, rating restored`);
          },
        },
      });
    }
  };

  const setRating = async (book: ShelfBook, rating: number | null) => {
    const prev = books;
    setBooks((bs) => bs.map((b) => (b.id === book.id ? { ...b, rating } : b)));
    const { error } = await supabase.from("shelf_books").update({ rating }).eq("id", book.id);
    if (error) {
      setBooks(prev);
      toast.error("Couldn't save rating");
    }
  };

  // The 3D shelf (2026-12-01) replaced "The list". Recency = when it was added.
  const byId = useMemo(() => new Map(books.map((b) => [b.id, b])), [books]);
  const finishingBook = finishing ? byId.get(finishing.id) : undefined;
  const shelfBooks = useMemo<Shelf3DBook[]>(
    () =>
      books
        .filter((b) => filter === "all" || b.status === filter || pinnedIds.has(b.id))
        .map((b) => ({
          key: b.id,
          title: b.title,
          author: b.author && b.author !== "Unknown" ? b.author : "",
          status: b.status,
          rating: b.rating,
          glyph: titledGlyph(glyphByCacheKey.get(b.cache_key), b.title),
          recency: Date.parse(b.added_at) || 0,
        })),
    [books, filter, pinnedIds, glyphByCacheKey],
  );
  const statusCount = (s: "all" | ReadingStatus) => (s === "all" ? books.length : books.filter((b) => b.status === s).length);
  const fmtDate = (iso: string, withDay: boolean) =>
    new Date(iso).toLocaleDateString(undefined, withDay ? { month: "short", day: "numeric" } : { month: "short", year: "numeric" });

  if (loading || !session) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-foreground" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <span role="status" aria-live="polite" className="sr-only">
        {announce}
      </span>
      {/* Dateline strip */}
      <div className="dateline-strip">
        <span>NovelViz</span>
        <span style={{ opacity: 0.4 }}>·</span>
        <span>Visualize any book</span>
        <span style={{ opacity: 0.4 }}>·</span>
        <span>Est. 2024</span>
      </div>
      {/* Masthead */}
      <header className="ink-border-b">
        {/* Phones: the controls get their own row. In one row they ran to 650px,
            and Sign out, the theme switch and feedback couldn't be reached. */}
        <div className="container mx-auto flex flex-col items-stretch justify-between px-0 md:flex-row md:px-8">
          <Link
            to="/"
            className="group flex items-center gap-3 border-foreground px-4 py-4 transition-colors hover:bg-foreground/10 md:border-r"
          >
            <NovelVizLogo size={48} className="text-foreground transition-colors group-hover:text-[#5ba3d9]" />
            <div className="leading-none">
              <div className="font-sans text-xl font-bold tracking-tight">NovelViz</div>
              <div className="meta mt-1 text-muted-foreground">Visualize any book</div>
            </div>
          </Link>
          <div className="flex flex-wrap items-stretch border-t border-foreground md:flex-nowrap md:border-t-0">
            <Link
              to="/anti-shelf"
              className={NAV_ITEM}
            >
              <Sparkles className="h-3.5 w-3.5" /> Anti-Shelf
            </Link>
            <Link
              to="/compare"
              className={NAV_ITEM}
            >
              <ArrowLeftRight className="h-3.5 w-3.5" /> Compare
            </Link>
            {/* 2026-11-18: membership lives here, next to the account's other
                controls, so cancelling is one tap from the shelf. */}
            {(membership.paywall || membership.hasBilling) && (
              <button
                type="button"
                onClick={() => membership.openMembership()}
                className={NAV_ITEM}
              >
                <BadgeCheck className="h-3.5 w-3.5" /> {membership.isMember ? "Member" : "Membership"}
              </button>
            )}
            <ThemeToggle className="border-foreground md:border-l md:px-4" />
            <button
              onClick={async () => {
                await signOut();
                navigate("/");
              }}
              className={NAV_ITEM}
            >
              <LogOut className="h-3.5 w-3.5" /> Sign out
            </button>
            <FeedbackButton page="shelf" className={cn(NAV_ITEM, "text-foreground md:text-muted-foreground")} />
          </div>
        </div>
      </header>

      <main className="container mx-auto grid grid-cols-12 gap-0">
        <aside className="col-span-12 ink-border-b border-foreground px-4 py-6 md:col-span-2 md:border-b-0 md:border-r md:py-12">
          <div className="meta text-muted-foreground">No. 002</div>
          <div className="display-num mt-2 text-5xl md:text-7xl">
            {String(books.length).padStart(2, "0")}
          </div>
          <div className="meta mt-3 text-muted-foreground">Books on shelf</div>
        </aside>

        <div className="col-span-12 px-4 py-10 md:col-span-10 md:px-10 md:py-16">
          <div className="meta mb-6 flex items-center gap-3 text-muted-foreground">
            <span className="inline-block h-2 w-2 bg-primary" />
            The Reader's Shelf
            <span className="inline-block h-px w-12 bg-foreground/40" />
            {displayName}
          </div>

          <h1 className="text-balance font-sans text-4xl font-bold leading-[0.95] tracking-tight md:text-6xl">
            Your<br />
            <span className="italic font-serif font-normal">collected</span><br />
            <span className="text-primary">readings.</span>
          </h1>

          {busy ? (
            <div className="mt-12 flex items-center gap-3">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span className="meta text-muted-foreground">Loading shelf…</span>
            </div>
          ) : books.length === 0 ? (
            <div className="mt-12 ink-border bg-card p-8">
              <div className="meta text-muted-foreground">Empty shelf</div>
              <p className="mt-3 max-w-xl font-serif text-base italic text-muted-foreground">
                You haven't saved anything yet. Analyse a book and click <em>+ Add to shelf</em>.
              </p>
              <Link
                to="/"
                className="meta mt-6 inline-flex items-center border border-foreground bg-foreground px-4 py-2 text-background hover:bg-ink-blue"
              >
                → Find a book
              </Link>
            </div>
          ) : (
            <>
              <Shelf3D
                className="mt-12"
                books={shelfBooks}
                label="Your library"
                onOpen={(sb) => {
                  const b = byId.get(sb.key);
                  if (b) openBook(b.cache_key, b.title);
                }}
                toolbar={(["all", ...STATUS_ORDER] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    aria-pressed={filter === f}
                    onClick={() => setFilter(f)}
                    className={shelfToggleClass(filter === f)}
                  >
                    {f === "all" ? "All" : STATUS_WORD[f]}
                    <span className={cn("tabular-nums", filter === f ? "text-background/80" : "text-muted-foreground")}>
                      {statusCount(f)}
                    </span>
                  </button>
                ))}
                empty={
                  <p className="border border-dashed border-foreground/30 p-6 font-serif text-lg text-foreground/80">
                    No books marked “{filter === "all" ? "" : STATUS_WORD[filter]}” yet.
                  </p>
                }
                renderDetail={(sb) => {
                  const b = byId.get(sb.key);
                  if (!b) return null;
                  const when =
                    b.status === "finished" && b.finished_at
                      ? ` · ${fmtDate(b.finished_at, false)}`
                      : b.status === "reading" && b.started_at
                        ? ` · since ${fmtDate(b.started_at, true)}`
                        : "";
                  return (
                    <ShelfReadingRoom
                      key={b.id}
                      book={sb}
                      eyebrow={`${STATUS_WORD[b.status]}${when}`}
                      badges={
                        <>
                          <MustReadBadge title={b.title} author={b.author} />
                          <ClassicBadge title={b.title} author={b.author} />
                        </>
                      }
                      words={
                        noteSummaries && (
                          <BookWords
                            summary={noteSummaries.get(b.cache_key)}
                            finished={b.status === "finished"}
                            onAddLine={() => setFinishing({ id: b.id, just: false })}
                          />
                        )
                      }
                    >
                      <Link
                        to={
                          slugByCacheKey.get(b.cache_key)
                            ? `/book/${slugByCacheKey.get(b.cache_key)}`
                            : `/?book=${readableParam(b.title)}`
                        }
                        className="inline-flex h-11 items-center bg-foreground px-5 text-[15px] font-medium text-background hover:bg-foreground/90"
                      >
                        Open book page
                      </Link>
                      <ReadingStatusControl compact value={b.status} onChange={(s) => changeStatus(b, s)} title={b.title} />
                      {b.status === "finished" && <RatingControl value={b.rating} onChange={(r) => setRating(b, r)} />}
                      <button
                        type="button"
                        onClick={() => removeBook(b.id)}
                        className="ml-auto inline-flex h-11 items-center gap-1.5 px-2 text-sm text-muted-foreground hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        aria-label={`Remove ${b.title} from your shelf`}
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    </ShelfReadingRoom>
                  );
                }}
              />

              <div className="mt-12">
                <div className="ink-border border-b-0 flex items-center justify-between bg-card px-4 py-2.5">
                  <div className="meta text-muted-foreground">
                    Tip: click a dot to open it · use <span className="text-foreground">Compare</span> in the nav to compare two books side by side
                  </div>
                </div>
                <Constellation
                  shelfId={defaultShelfId}
                  shelfBooks={books.map((b) => ({
                    id: b.id,
                    cache_key: b.cache_key,
                    title: b.title,
                    author: b.author,
                  }))}
                  onSelect={(cacheKey, title) => openBook(cacheKey, title)}
                />
              </div>

              {ratingStats.total > 0 && (
                <Suspense fallback={<RatingDistributionSkeleton className="mt-8" />}>
                  <RatingDistribution
                    className="mt-8"
                    counts={ratingStats.counts}
                    total={ratingStats.total}
                    avg={ratingStats.avg}
                    label="Your ratings"
                  />
                </Suspense>
              )}

            </>
          )}
        </div>
      </main>
      {finishingBook && (
        <FinishMoment
          open
          onClose={() => setFinishing(null)}
          title={finishingBook.title}
          cacheKey={finishingBook.cache_key}
          glyph={titledGlyph(glyphByCacheKey.get(finishingBook.cache_key), finishingBook.title)}
          justFinished={!!finishing?.just}
          rating={finishingBook.rating}
          onRate={(r) => setRating(finishingBook, r)}
        />
      )}
    </div>
  );
};

export default Shelf;
