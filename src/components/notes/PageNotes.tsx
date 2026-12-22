import { ChevronLeft, PenLine } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";

import { PageNotesContext, type PageNotesValue } from "@/components/notes/context";
import { NoteList } from "@/components/notes/NoteList";
import { NotePanel } from "@/components/notes/NotePanel";
import { NoteSheet } from "@/components/notes/NoteSheet";
import { useMembership } from "@/hooks/useMembership";
import { useReaderNotes } from "@/hooks/useReaderNotes";
import type { useSpoilerView } from "@/hooks/useSpoilerView";
import { bookInk, inkVars } from "@/lib/dna-glyph";
import { clearDraft, readDraft, saveDraft as keepDraft, type NoteDraft } from "@/lib/note-draft";
import { isFiction, type NovelAnalysis } from "@/lib/novel-types";
import { furthestNote, peopleMet, sceneBefore, type ReaderNote } from "@/lib/note-places";
import { addNote, changeNote, removeNote, type NewNote } from "@/lib/reader-notes";
import { addIfMissing } from "@/lib/shelf-lookup";
import { track } from "@/lib/track";

const BLANK: NoteDraft = { text: "", place: null, about: null };
const STRIP_MS = 6000;

type Strip = { name: string; text: string; action: string; run: () => void };

/**
 * Notes for one book's page (2026-12-22, from the prototype Stefano approved).
 * Wraps the page: the pen is always in the corner, the character map and "Your
 * notes" read from it through usePageNotes(), and saving, the reader's place
 * and the trip to sign up are handled here once.
 */
export function PageNotes({
  analysis,
  cacheKey,
  view,
  finished,
  selectedCharacterId,
  children,
}: {
  analysis: NovelAnalysis;
  cacheKey: string | null;
  view: ReturnType<typeof useSpoilerView>;
  finished: boolean;
  /** whoever is open on the map: a new note is about them */
  selectedCharacterId?: string | null;
  children: ReactNode;
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const membership = useMembership();
  const { notes, line, ready, userId, authLoading } = useReaderNotes(cacheKey);
  const locked = !!userId && !membership.loading && membership.paywall && !membership.isMember;

  const fiction = isFiction(analysis);
  const characters = fiction ? analysis.characters : null;
  const events = fiction ? analysis.events : null;
  const person = characters?.find((c) => c.id === selectedCharacterId)?.name ?? null;
  const here = !fiction ? null : finished ? 100 : Math.round(view.progress);

  // ── The note being written ─────────────────────────────────────────────────
  const [draft, setDraftState] = useState<NoteDraft>(BLANK);
  const [editing, setEditing] = useState<ReaderNote | null>(null);
  const [sheet, setSheet] = useState(false);
  const [all, setAll] = useState(false);
  const [busy, setBusy] = useState(false);
  const [finishing, setFinishing] = useState(false);

  useEffect(() => {
    setDraftState((cacheKey && readDraft(cacheKey)) || BLANK);
    setSheet(false);
    setAll(false);
  }, [cacheKey]);

  const setDraft = useCallback(
    (change: Partial<NoteDraft>) =>
      setDraftState((d) => {
        const next = { ...d, ...change };
        if (cacheKey) keepDraft(cacheKey, next);
        return next;
      }),
    [cacheKey],
  );

  // Opening someone on the map makes the note about them; closing them, about the book.
  const lastPerson = useRef(person);
  useEffect(() => {
    if (lastPerson.current === person) return;
    lastPerson.current = person;
    setDraft({ about: person });
  }, [person, setDraft]);

  // ── The line at the bottom: "Saved", "Note deleted" ────────────────────────
  const [strip, setStrip] = useState<Strip | null>(null);
  useEffect(() => {
    if (!strip) return;
    const t = window.setTimeout(() => setStrip(null), STRIP_MS);
    return () => window.clearTimeout(t);
  }, [strip]);

  // ── Saving ─────────────────────────────────────────────────────────────────
  const refused = useCallback(
    (e: unknown, message: string) => {
      if (/membership_required/.test((e as { message?: string })?.message ?? "")) membership.openMembership("notes");
      else toast.error(message);
    },
    [membership],
  );

  const { showAll, progress, setProgress } = view;
  /** A note further on means the reader is further on (Stefano, 2026-12-22). Never hides what they chose to show. */
  const movePlace = useCallback(
    (place: number | null) => {
      if (place !== null && !showAll && place > progress) setProgress(place);
    },
    [showAll, progress, setProgress],
  );

  const store = useCallback(
    async (note: NewNote): Promise<boolean> => {
      if (!userId || !cacheKey) return false;
      setBusy(true);
      try {
        await addNote(cacheKey, userId, note);
      } catch (e) {
        refused(e, "Couldn't save that note. It's still here; please try again.");
        return false;
      } finally {
        setBusy(false);
      }
      clearDraft(cacheKey);
      setDraftState({ ...BLANK, about: lastPerson.current });
      movePlace(note.place);
      track("note_saved", { length: note.text.length, about_someone: note.about !== null, place: note.place });
      const seeAll = { name: "Note saved", action: "See all notes", run: () => setAll(true) };
      setStrip({ ...seeAll, text: "Saved" });
      const book = { cacheKey, title: analysis.title, author: analysis.author || "", status: "reading" as const };
      if ((await addIfMissing(userId, book, "notes")) === "added") {
        setStrip({ ...seeAll, text: `Saved. ${analysis.title} is in your library as Reading.` });
      }
      return true;
    },
    [userId, cacheKey, refused, movePlace, analysis.title, analysis.author],
  );

  const saveDraft = useCallback(async () => {
    if (!draft.text.trim() || busy || !cacheKey) return;
    const note = { text: draft.text, about: draft.about, place: here === null ? null : (draft.place ?? here) };
    if (!userId) {
      // Finished by the effect below when they come back signed in.
      keepDraft(cacheKey, { ...note, waiting: true });
      navigate(`/auth?next=${encodeURIComponent(location.pathname + location.search)}`, { state: { noteOn: analysis.title } });
      return;
    }
    if (await store(note)) setSheet(false);
  }, [draft, busy, cacheKey, here, userId, store, navigate, location.pathname, location.search, analysis.title]);

  useEffect(() => {
    if (!userId || !cacheKey) return;
    const waiting = readDraft(cacheKey);
    if (!waiting?.waiting) return;
    // No longer waiting before it is sent, so a second mount can't save it twice.
    const note = { text: waiting.text, place: waiting.place, about: waiting.about };
    keepDraft(cacheKey, note);
    void store(note).then((ok) => !ok && setSheet(true));
    // Only on arriving signed in, not every time `store` changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, cacheKey]);

  const saveEdit = async () => {
    if (!editing || !cacheKey || busy) return;
    setBusy(true);
    try {
      await changeNote(cacheKey, editing);
      movePlace(editing.place);
      setSheet(false);
    } catch (e) {
      refused(e, "Couldn't save that change. It's still here; please try again.");
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!editing || !cacheKey || busy) return;
    const gone = notes.find((n) => n.id === editing.id) ?? editing;
    setBusy(true);
    try {
      await removeNote(cacheKey, gone.id);
      setSheet(false);
      setStrip({
        name: "Note deleted",
        text: "Note deleted",
        action: "Undo",
        run: () => {
          setStrip(null);
          if (userId) addNote(cacheKey, userId, gone, gone.createdAt).catch((e) => refused(e, "Couldn't bring that note back. Please try again."));
        },
      });
    } catch {
      toast.error("Couldn't delete that note. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  // ── Opening things ─────────────────────────────────────────────────────────
  const upgrade = useCallback(() => membership.openMembership("notes"), [membership]);
  const write = useCallback(
    (about?: string) => {
      if (locked) return upgrade();
      if (about !== undefined) setDraft({ about });
      setEditing(null);
      setSheet(true);
    },
    [locked, upgrade, setDraft],
  );
  const edit = useCallback((note: ReaderNote) => {
    setEditing(note);
    setSheet(true);
  }, []);
  const seeAll = useCallback(() => setAll(true), []);

  // "Write a note" on the home page lands here with ?note=1.
  const asked = params.get("note") === "1";
  useEffect(() => {
    if (!asked || !cacheKey || authLoading || membership.loading) return;
    const rest = new URLSearchParams(params);
    rest.delete("note");
    setParams(rest, { replace: true });
    write();
  }, [asked, cacheKey, authLoading, membership.loading, params, setParams, write]);

  // First time on this device: start from the furthest place they wrote anything.
  useEffect(() => {
    if (!fiction || !ready || showAll || view.placed) return;
    const furthest = furthestNote(notes);
    if (furthest !== null && furthest > progress) setProgress(furthest);
  }, [fiction, ready, showAll, view.placed, notes, progress, setProgress]);

  // ── The composer beside the map (computers) ────────────────────────────────
  const [composerInView, setComposerInView] = useState(false);
  const observer = useRef<IntersectionObserver | null>(null);
  const composerRef = useCallback((el: HTMLElement | null) => {
    observer.current?.disconnect();
    observer.current = null;
    setComposerInView(false);
    if (!el || typeof IntersectionObserver === "undefined") return;
    observer.current = new IntersectionObserver(([entry]) => setComposerInView(entry.isIntersecting));
    observer.current.observe(el);
  }, []);

  const reached = view.effectiveProgress;
  const scene = useCallback((place: number) => (events ? sceneBefore(events, place, reached) : null), [events, reached]);
  const peopleAt = (place: number) => (characters ? peopleMet(characters, Math.max(place, reached)).map((c) => c.name) : []);
  const ink = useMemo(() => inkVars(bookInk(analysis)) as PageNotesValue["ink"], [analysis]);

  const value = useMemo<PageNotesValue>(
    () => ({
      title: analysis.title, notes, line, ready, signedIn: !!userId, locked, finished, here, everything: view.everything,
      draft, setDraft, busy, saveDraft: () => void saveDraft(), write, edit, seeAll, upgrade, scene,
      composerInView, composerRef, finishing, setFinishing, ink,
    }),
    [analysis.title, notes, line, ready, userId, locked, finished, here, view.everything, draft, setDraft, busy, saveDraft, write, edit, seeAll, upgrade, scene, composerInView, composerRef, finishing, ink],
  );

  return (
    <PageNotesContext.Provider value={value}>
      {children}

      {cacheKey && !composerInView && (
        <button
          type="button"
          onClick={() => write()}
          aria-label="Write a note"
          className="fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom))] right-4 z-40 flex h-[60px] w-[60px] items-center justify-center rounded-full border border-background/40 bg-foreground text-background transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background md:right-6"
        >
          <PenLine className="h-6 w-6" aria-hidden="true" />
        </button>
      )}

      {strip && (
        <div
          role="status"
          aria-label={strip.name}
          className="fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom))] left-4 right-[92px] z-40 flex min-h-[60px] items-center justify-between gap-3 border border-foreground bg-card px-4 py-2 text-[15px] leading-snug md:left-auto md:right-[100px] md:max-w-md"
        >
          <span>{strip.text}</span>
          <button type="button" onClick={strip.run} className="min-h-[44px] flex-none font-medium underline underline-offset-4">
            {strip.action}
          </button>
        </div>
      )}

      <NotePanel open={all} onClose={() => setAll(false)} label="Your notes" full>
        <div className="flex flex-col px-4 pb-24 md:p-6">
          <button type="button" onClick={() => setAll(false)} className="-ml-1 flex min-h-[56px] items-center gap-1.5 self-start text-[15px] font-medium hover:underline md:min-h-[44px]">
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            {analysis.title}
          </button>
          <h2 aria-hidden="true" className="mt-3 font-serif text-[2.25rem] font-normal leading-none">Your notes</h2>
          <p className="mb-5 mt-1.5 text-[15px] text-muted-foreground">
            {notes.length} so far, {fiction ? "in reading order" : "oldest first"}
          </p>
          <NoteList here scenes />
        </div>
      </NotePanel>

      <NoteSheet
        key={editing?.id ?? "new"}
        open={sheet}
        editing={!!editing}
        value={editing ?? draft}
        onChange={(change) => (editing ? setEditing({ ...editing, ...change }) : setDraft(change))}
        onSave={() => void (editing ? saveEdit() : saveDraft())}
        onDelete={editing ? () => void remove() : undefined}
        onClose={() => setSheet(false)}
        busy={busy}
        signedIn={!!userId}
        here={here}
        marker={showAll ? null : here}
        peopleAt={peopleAt}
        sceneAt={scene}
      />
    </PageNotesContext.Provider>
  );
}
