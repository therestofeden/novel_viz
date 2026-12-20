import { useEffect, useState } from "react";
import { Bookmark, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";
import { track } from "@/lib/track";
import { STATUS_WORD, type ReadingStatus } from "@/components/ReadingStatusControl";

/**
 * First-run step on the signed-in home (UX review 2026-12-20). Before this, a
 * new account saw "Nothing in progress → Pick a book from your shelf", which
 * pointed at an empty shelf that pointed back home.
 *
 * Shows the most-read books that are already mapped (instant, no AI wait) with
 * one-tap "Read it" / "Want to read". Beta activation = visualise 1 + shelve 3,
 * so the goal shown is 3. Only rendered while the shelf has fewer than 3 books.
 */
type Suggestion = { cache_key: string; title: string; author: string; slug: string | null };

const GOAL = 3;

// Widely read books that are already mapped (checked 2026-12-20). A curated
// list beats hit_count order, which turns niche after the first few. A slug
// that disappears is simply skipped; the popular query fills any gap.
const STARTER_SLUGS = [
  "pride-and-prejudice", "the-great-gatsby", "the-little-prince", "one-hundred-years-of-solitude",
  "sapiens-a-brief-history-of-humankind", "the-catcher-in-the-rye", "crime-and-punishment",
  "the-lord-of-the-rings", "animal-farm", "brave-new-world", "thinking-fast-and-slow", "the-hobbit",
  "frankenstein", "the-count-of-monte-cristo", "norwegian-wood", "the-remains-of-the-day",
  "atomic-habits", "the-name-of-the-rose",
];

export function StarterShelf({ userId, shelfTotal, onAdded }: { userId: string; shelfTotal: number; onAdded: () => void }) {
  const [shelfId, setShelfId] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<Suggestion[] | null>(null);
  const [added, setAdded] = useState<Record<string, ReadingStatus>>({});
  const [pending, setPending] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [{ data: shelves }, { data: mine }, { data: curated }, { data: popular }] = await Promise.all([
        supabase.from("shelves").select("id").eq("user_id", userId).eq("is_default", true).limit(1),
        supabase.from("shelf_books").select("cache_key"),
        supabase
          .from("novel_analyses")
          .select("cache_key, title, author, slug")
          .eq("is_validated", true)
          .eq("discovery_blocked", false)
          .in("slug", STARTER_SLUGS),
        supabase
          .from("novel_analyses")
          .select("cache_key, title, author, slug")
          .eq("is_validated", true)
          .eq("discovery_blocked", false)
          .eq("has_dna_axes", true)
          .not("slug", "is", null)
          .order("hit_count", { ascending: false, nullsFirst: false })
          .limit(30),
      ]);
      if (cancelled) return;
      setShelfId(shelves?.[0]?.id ?? null);
      const have = new Set((mine ?? []).map((r) => r.cache_key));
      const seen = new Set<string>();
      const list: Suggestion[] = [];
      const order = new Map(STARTER_SLUGS.map((slug, i) => [slug, i]));
      const curatedSorted = ((curated ?? []) as Suggestion[]).sort(
        (a, b) => (order.get(a.slug ?? "") ?? 99) - (order.get(b.slug ?? "") ?? 99),
      );
      for (const r of [...curatedSorted, ...((popular ?? []) as Suggestion[])]) {
        const t = r.title.trim().toLowerCase();
        if (have.has(r.cache_key) || seen.has(t)) continue;
        seen.add(t);
        list.push(r);
        if (list.length >= 10) break;
      }
      setSuggestions(list);
    })().catch(() => setSuggestions([]));
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const add = async (s: Suggestion, status: ReadingStatus) => {
    if (!shelfId) {
      toast.error("Your shelf isn't ready yet. Try again in a moment.");
      return;
    }
    setPending(s.cache_key);
    const now = new Date().toISOString();
    const { error } = await supabase.from("shelf_books").upsert(
      {
        user_id: userId,
        shelf_id: shelfId,
        cache_key: s.cache_key,
        title: s.title,
        author: s.author || "",
        status,
        started_at: status === "want" ? null : now,
        finished_at: status === "finished" ? now : null,
      },
      { onConflict: "shelf_id,cache_key" },
    );
    setPending(null);
    if (error) {
      toast.error("Couldn't add to shelf");
      return;
    }
    setAdded((a) => ({ ...a, [s.cache_key]: status }));
    track("shelf_add", { status, source: "starter" });
    onAdded();
  };

  const count = Math.min(shelfTotal, GOAL);

  return (
    <section aria-labelledby="starter-heading" className="flex flex-col gap-4 border border-foreground bg-card p-5 md:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="starter-heading" className="font-serif text-2xl leading-tight md:text-[1.75rem]">
          Start your shelf: add {GOAL} books you know
        </h2>
        <span className="text-sm text-muted-foreground" aria-live="polite">
          {count} of {GOAL}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label="Books on your shelf"
        aria-valuemin={0}
        aria-valuemax={GOAL}
        aria-valuenow={count}
        className="h-1.5 w-full bg-foreground/15"
      >
        <div className="h-full bg-foreground transition-[width]" style={{ width: `${(count / GOAL) * 100}%` }} />
      </div>
      <p className="max-w-prose text-[15px] text-foreground/80">
        Books you've read draw your reading shape and tune your recommendations. These are already mapped, so they open
        instantly. Or search for any book above.
      </p>
      {suggestions === null ? (
        <Loader2 aria-label="Loading suggestions" className="h-5 w-5 animate-spin" />
      ) : suggestions.length === 0 ? null : (
        <ul className="divide-y divide-foreground/20 border-y border-foreground/20">
          {suggestions.map((s) => {
            const done = added[s.cache_key];
            return (
              <li key={s.cache_key} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-2.5">
                <span className="min-w-0 flex-[1_1_200px]">
                  {s.slug ? (
                    <a href={`/book/${s.slug}`} className="font-serif text-lg hover:underline">
                      {s.title}
                    </a>
                  ) : (
                    <span className="font-serif text-lg">{s.title}</span>
                  )}
                  {s.author ? <span className="text-sm text-muted-foreground"> · {s.author}</span> : null}
                </span>
                {done ? (
                  <span className="inline-flex h-11 items-center gap-1.5 text-sm md:h-9" role="status">
                    <Check aria-hidden="true" className="h-4 w-4" /> {STATUS_WORD[done]}
                  </span>
                ) : (
                  <span className="flex gap-2">
                    <button
                      type="button"
                      disabled={pending !== null}
                      onClick={() => add(s, "finished")}
                      aria-label={`I've read ${s.title}`}
                      className="inline-flex h-11 items-center gap-1.5 bg-foreground px-3 text-[13px] font-medium text-background hover:bg-foreground/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-60 md:h-9"
                    >
                      {pending === s.cache_key ? <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" /> : <Check aria-hidden="true" className="h-4 w-4" />}
                      I've read it
                    </button>
                    <button
                      type="button"
                      disabled={pending !== null}
                      onClick={() => add(s, "want")}
                      aria-label={`Want to read ${s.title}`}
                      className="inline-flex h-11 items-center gap-1.5 border border-foreground px-3 text-[13px] font-medium hover:bg-foreground/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-60 md:h-9"
                    >
                      <Bookmark aria-hidden="true" className="h-4 w-4" />
                      Want to read
                    </button>
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default StarterShelf;
