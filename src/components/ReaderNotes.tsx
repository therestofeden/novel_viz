import { useCallback, useEffect, useRef, useState } from "react";
import { BookOpen, ChevronDown, ChevronUp, Loader2, Lock, LogIn, PenLine, Save } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { track } from "@/lib/track";
import { emitShelfChanged, onShelfChanged } from "@/lib/shelf-events";
import { useAuth } from "@/hooks/useAuth";
import { useIsMobile } from "@/hooks/use-mobile";
import { useMembership } from "@/hooks/useMembership";
import { useIdeaNotes } from "@/hooks/useIdeaNotes";
import type { IdeaCard } from "@/lib/novel-types";

interface Props {
  cacheKey: string | null;
  bookTitle: string;
  bookAuthor?: string;
  /** non-fiction: the reader's notes on these ideas are listed here too */
  ideas?: IdeaCard[];
}

/**
 * Collapsible reading notes panel.
 *
 * States:
 *  - Guest      → nudge to sign in
 *  - Signed in, book not shelved → offer to add to shelf first
 *  - Signed in, book shelved    → editable textarea, auto-saves on blur
 */
export function ReaderNotes({ cacheKey, bookTitle, bookAuthor, ideas }: Props) {
  const { marks } = useIdeaNotes(cacheKey ?? bookTitle, ideas);
  const ideaNotes = Object.values(marks).filter((m) => m.note.trim());
  const { user } = useAuth();
  const membership = useMembership();
  // 2026-11-18: writing notes is a members' feature (the shelf_books trigger
  // enforces it server-side). A reader who isn't a member still sees any note
  // they already wrote, read-only, and can always clear it from the shelf.
  const locked = !!user && !membership.loading && membership.paywall && !membership.isMember;
  const isMobile = useIsMobile();
  // 2026-09-19: defaults to open — reader notes are the app's own
  // "note taking" feature and used to lose the default-open slot to the
  // AI-generated essay below, which taught readers to consume someone
  // else's take instead of recording their own.
  const [open, setOpen] = useState(true);
  const [note, setNote] = useState("");
  const [shelfId, setShelfId] = useState<string | null>(null);   // shelf_books.id
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const dirtyRef = useRef(false);
  dirtyRef.current = dirty;
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  // Re-read the row when the shelf chip adds or removes this book.
  const [reloadKey, setReloadKey] = useState(0);
  useEffect(() => onShelfChanged(cacheKey, "notes", () => setReloadKey((k) => k + 1)), [cacheKey]);

  // Jump to the notes panel from anywhere on the page (mobile FAB) and open it.
  const jumpToNotes = useCallback(() => {
    containerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    setOpen(true);
  }, []);

  // ── Load note when panel opens ──────────────────────────────────────────────
  useEffect(() => {
    if (!open || !user || !cacheKey) return;
    let cancelled = false;
    setLoading(true);
    supabase
      .from("shelf_books")
      .select("id, note")
      .eq("cache_key", cacheKey)
      .maybeSingle()
      .then(({ data }) => {
        if (cancelled) return;
        setShelfId(data?.id ?? null);
        // Don't clobber text the reader is typing when a reload comes from the chip.
        if (!dirtyRef.current) setNote(data?.note ?? "");
        setLoading(false);
      });
    return () => { cancelled = true; };
  }, [open, user, cacheKey, reloadKey]);

  // ── Debounced auto-save ─────────────────────────────────────────────────────
  const scheduleAutosave = useCallback((value: string) => {
    if (!shelfId) return;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(async () => {
      setSaving(true);
      const { error } = await supabase
        .from("shelf_books")
        .update({ note: value })
        .eq("id", shelfId);
      setSaving(false);
      if (error && /membership_required/.test(error.message ?? "")) membership.openMembership("notes");
      else if (error) toast.error("Couldn't save note");
      else { setDirty(false); track("note_saved", { length: value.length }); }
    }, 1200);
  }, [shelfId, membership]);

  const handleChange = (value: string) => {
    setNote(value);
    setDirty(true);
    scheduleAutosave(value);
  };

  // ── Save on blur (flush pending debounce) ───────────────────────────────────
  const handleBlur = async () => {
    if (!shelfId || !dirty) return;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    setSaving(true);
    const { error } = await supabase
      .from("shelf_books")
      .update({ note })
      .eq("id", shelfId);
    setSaving(false);
    if (error && /membership_required/.test(error.message ?? "")) membership.openMembership("notes");
    else if (error) toast.error("Couldn't save note");
    else setDirty(false);
  };

  // ── Add to shelf then enable notes ─────────────────────────────────────────
  const addToShelf = async () => {
    if (!user || !cacheKey) return;
    setLoading(true);
    // Ensure default shelf exists
    const { data: shelfRow } = await supabase
      .from("shelves")
      .select("id")
      .eq("user_id", user.id)
      .eq("is_default", true)
      .maybeSingle();

    // 2026-07-22: always set status explicitly — this insert used to omit
    // it and rely on the shelf_books.status column default, which was
    // 'finished' (now fixed to 'want' — see ShelfChip.tsx's addToShelf for
    // the full story). Don't depend on the column default here either; this
    // is a lower-traffic secondary add path (notes-taking on a book you're
    // presumably reading or about to), so it just needs a sensible fixed
    // default rather than its own read/want-to-read chooser.
    const { data: inserted, error } = await supabase
      .from("shelf_books")
      .insert({
        user_id: user.id,
        cache_key: cacheKey,
        title: bookTitle,
        author: bookAuthor || "",
        shelf_id: shelfRow?.id ?? null,
        status: "want",
      })
      .select("id")
      .maybeSingle();

    setLoading(false);
    if (error && error.code === "23505") {
      // Already on the shelf (added by the chip in this tab, or elsewhere): use that row.
      setReloadKey((k) => k + 1);
      return;
    }
    if (error) {
      toast.error("Couldn't add to shelf");
    } else {
      setShelfId(inserted?.id ?? null);
      emitShelfChanged({ cacheKey, source: "notes" });
      toast.success("Added to your shelf as Want to read — you can now take notes");
    }
  };

  return (
    <div ref={containerRef} className="ink-border-b scroll-mt-20">
      {/* ── Mobile FAB: thumb-reachable entry point, visible from anywhere ───
          Icon-only circle (was a wider pill with a "Notes" label) — the pill's
          footprint was wide enough to permanently blot out a word or two of
          whatever text happened to scroll underneath it in the bottom-right
          corner (most visibly the reading essay below). Still `fixed`, still
          reachable from anywhere by design, but the smaller footprint means
          it now sits in the corner the way a standard FAB does rather than
          eclipsing multi-word chunks of body copy. */}
      {isMobile && !open && (
        <button
          onClick={jumpToNotes}
          aria-label="Open my notes"
          className="fixed bottom-5 right-4 z-50 flex h-12 w-12 items-center justify-center rounded-full border border-foreground bg-foreground text-background shadow-lg transition-transform active:scale-95"
          style={{ bottom: "calc(1.25rem + env(safe-area-inset-bottom))" }}
        >
          <PenLine className="h-4 w-4" />
          {note && (
            <span
              className="absolute right-0.5 top-0.5 inline-block h-2 w-2 rounded-full bg-primary ring-2 ring-foreground"
              title="Note saved"
            />
          )}
        </button>
      )}

      {/* ── Toggle header ─────────────────────────────────────────── */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-4 py-3 transition-colors hover:bg-card"
        aria-expanded={open}
      >
        <span className="meta flex items-center gap-2 text-muted-foreground">
          <PenLine className="h-3.5 w-3.5" />
          My Notes
          {note && !open && (
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-primary" title="Note saved" />
          )}
        </span>
        <span className="meta flex items-center gap-2 text-muted-foreground">
          {saving && <Loader2 className="h-3 w-3 animate-spin" />}
          {open ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </span>
      </button>

      {/* ── Panel body ────────────────────────────────────────────── */}
      {open && (
        <div className="border-t border-foreground/20 bg-card px-4 py-4">

          {/* Guest */}
          {!user && (
            <div className="flex items-start gap-3">
              <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
              <div>
                <p className="font-sans text-sm text-foreground">Sign in to keep reading notes for this book.</p>
                <Link
                  to={`/auth?next=${encodeURIComponent(window.location.pathname + window.location.search)}`}
                  className="meta mt-2 inline-flex items-center gap-1.5 border border-foreground bg-foreground px-3 py-1.5 text-background transition-colors hover:brightness-90"
                >
                  <LogIn className="h-3 w-3" /> Sign in
                </Link>
              </div>
            </div>
          )}

          {/* Signed in, loading */}
          {user && loading && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span className="meta">Loading…</span>
            </div>
          )}

          {/* Signed in, not a member: keep what they wrote visible, offer the way in */}
          {locked && !loading && (
            <div className="space-y-3">
              {note.trim() && (
                <p className="whitespace-pre-wrap border-l-2 border-foreground/30 pl-3 font-serif text-sm leading-relaxed text-foreground/80">
                  {note}
                </p>
              )}
              <div className="flex items-start gap-3">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                <div>
                  <p className="font-sans text-sm text-foreground">
                    {note.trim()
                      ? "Editing notes is part of NovelViz Membership."
                      : "Keep your thoughts, quotes and questions on every book with NovelViz Membership."}
                  </p>
                  <button
                    type="button"
                    onClick={() => membership.openMembership("notes")}
                    className="meta mt-2 inline-flex min-h-[44px] items-center gap-1.5 border border-foreground bg-foreground px-3 py-1.5 text-background transition-colors hover:brightness-90"
                  >
                    <PenLine className="h-3 w-3" /> See membership
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Signed in, not shelved */}
          {user && !locked && !loading && shelfId === null && (
            <div className="flex items-start gap-3">
              <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
              <div>
                <p className="font-sans text-sm text-foreground">Add this book to your shelf to take notes.</p>
                <button
                  onClick={addToShelf}
                  className="meta mt-2 inline-flex items-center gap-1.5 border border-foreground bg-foreground px-3 py-1.5 text-background transition-colors hover:brightness-90"
                >
                  <Save className="h-3 w-3" /> Add to shelf
                </button>
              </div>
            </div>
          )}

          {/* Signed in, shelved — show editable notes */}
          {user && !locked && !loading && shelfId !== null && (
            <div className="space-y-2">
              <textarea
                value={note}
                onChange={(e) => handleChange(e.target.value)}
                onBlur={handleBlur}
                placeholder="Your thoughts, favourite quotes, questions to revisit…"
                rows={5}
                className={cn(
                  "w-full resize-y bg-background font-serif text-sm leading-relaxed text-foreground placeholder:text-muted-foreground/50 focus:outline-none",
                  "border border-foreground/30 px-3 py-2 focus:border-foreground",
                )}
              />
              <div className="meta flex items-center gap-2 text-muted-foreground">
                {saving ? (
                  <><Loader2 className="h-3 w-3 animate-spin" /> Saving…</>
                ) : dirty ? (
                  <><span className="h-1.5 w-1.5 rounded-full bg-amber-400 inline-block" /> Unsaved</>
                ) : note ? (
                  <><span className="h-1.5 w-1.5 rounded-full bg-green-500 inline-block" /> Saved</>
                ) : (
                  "Auto-saves as you type"
                )}
              </div>
            </div>
          )}

          {ideaNotes.length > 0 && (
            <section className="mt-5 border-t border-foreground/20 pt-4">
              <h3 className="text-[15px] font-semibold">On the ideas</h3>
              <ul className="mt-3 space-y-4">
                {ideaNotes.map((m) => (
                  <li key={m.ideaId} className="border-l-2 border-foreground/30 pl-3">
                    {m.claim && <p className="text-sm leading-snug text-muted-foreground">{m.claim}</p>}
                    <p className="mt-1 whitespace-pre-wrap font-serif text-base leading-relaxed">{m.note}</p>
                  </li>
                ))}
              </ul>
              {!user && (
                <p className="mt-3 text-sm text-muted-foreground">
                  Kept in this browser. Sign in to have them everywhere.
                </p>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
