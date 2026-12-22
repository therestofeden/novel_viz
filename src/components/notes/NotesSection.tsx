import { Lock } from "lucide-react";
import { useId } from "react";

import { usePageNotes } from "@/components/notes/context";
import { NoteList } from "@/components/notes/NoteList";
import { useIdeaNotes } from "@/hooks/useIdeaNotes";
import { NOTE_MAX } from "@/lib/reader-notes";
import type { IdeaCard } from "@/lib/novel-types";
import { cn } from "@/lib/utils";

const LINK =
  "min-h-[44px] flex-none text-[15px] underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground";

/** The paywall's way in. Only shows once membership is switched on. */
function Locked({ has }: { has: boolean }) {
  const page = usePageNotes()!;
  return (
    <div className="flex items-start gap-3">
      <Lock className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      <div>
        <p className="text-[15px]">
          {has ? "Writing notes is part of NovelViz Membership." : "Keep your thoughts on every book with NovelViz Membership."}
        </p>
        <button type="button" onClick={page.upgrade} className={LINK}>See membership</button>
      </div>
    </div>
  );
}

/** The one line a finished book is remembered by, and the way to change it. */
function Line() {
  const page = usePageNotes()!;
  if (!page.finished || page.locked || !page.signedIn || !page.ready) return null;
  return page.line ? (
    <button type="button" onClick={() => page.setFinishing(true)} aria-label="Change the line you remember it by" className="border-t border-foreground py-3.5 text-left hover:bg-foreground/[0.04]">
      <span className="block text-sm font-semibold">To remember it by</span>
      <span className="mt-0.5 block font-serif text-lg italic leading-snug">{page.line.text}</span>
    </button>
  ) : (
    <button type="button" onClick={() => page.setFinishing(true)} className={cn(LINK, "self-start")}>
      Add one line to remember it by
    </button>
  );
}

/** "Your notes" on a book's page: the latest one, and the way to all of them. */
export function NotesSection({ ideas, bookKey, className }: { ideas?: IdeaCard[]; bookKey?: string; className?: string }) {
  const id = useId();
  const page = usePageNotes();
  const { marks } = useIdeaNotes(bookKey ?? "", ideas);
  const ideaNotes = Object.values(marks).filter((m) => m.note.trim());
  if (!page) return null;
  const last = page.notes[page.notes.length - 1];

  return (
    <section aria-labelledby={id} className={cn("flex flex-col gap-3", className)}>
      <div className="flex items-baseline justify-between gap-4">
        <h2 id={id} className="font-serif text-[1.75rem] font-normal leading-tight tracking-[-0.015em] md:text-[2.5rem]">Your notes</h2>
        {page.notes.length > 1 && (
          <button type="button" onClick={page.seeAll} className={LINK}>{`See all ${page.notes.length}`}</button>
        )}
      </div>

      {last ? (
        page.locked ? (
          <p className="max-w-3xl whitespace-pre-wrap font-serif text-lg leading-snug">{last.text}</p>
        ) : (
          <button
            type="button"
            onClick={() => page.edit(last)}
            className="flex max-w-3xl flex-col gap-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-4 focus-visible:ring-offset-background"
          >
            {last.place !== null && (
              <span className="text-sm font-semibold">
                {last.about ?? "The book"}, {last.place >= 100 ? "at the end" : `at ${last.place}%`}
              </span>
            )}
            <span className="whitespace-pre-wrap break-words font-serif text-xl leading-snug">{last.text}</span>
          </button>
        )
      ) : page.signedIn && !page.ready ? (
        <p className="text-[15px] text-muted-foreground">Loading your notes…</p>
      ) : (
        !page.locked && ideaNotes.length === 0 && (
          <p className="max-w-3xl text-[15px] text-muted-foreground">Tap the pen to write your first note on this book.</p>
        )
      )}

      <Line />
      {page.locked && <Locked has={!!last} />}

      {ideaNotes.length > 0 && (
        <section className="max-w-3xl border-t border-foreground/25 pt-4">
          <h3 className="text-[15px] font-semibold">On the ideas</h3>
          <ul className="mt-3 space-y-4">
            {ideaNotes.map((m) => (
              <li key={m.ideaId} className="border-l-2 border-foreground/30 pl-3">
                {m.claim && <p className="text-sm leading-snug text-muted-foreground">{m.claim}</p>}
                <p className="mt-1 whitespace-pre-wrap font-serif text-lg leading-snug">{m.note}</p>
              </li>
            ))}
          </ul>
          {!page.signedIn && <p className="mt-3 text-sm text-muted-foreground">Kept in this browser. Sign in to have them everywhere.</p>}
        </section>
      )}
    </section>
  );
}

/** On a computer: notes stay open beside the map, with somewhere to type. */
export function NotesAside({ className }: { className?: string }) {
  const id = useId();
  const page = usePageNotes();
  if (!page) return null;
  const about = page.draft.about ?? "The book";
  const place = page.draft.place ?? page.here;

  return (
    <section aria-labelledby={id} className={cn("flex min-h-0 flex-col gap-4 bg-card", className)}>
      <h2 id={id} className="font-serif text-[1.75rem] font-normal leading-tight">Your notes</h2>
      {page.locked ? (
        <Locked has={page.notes.length > 0} />
      ) : (
        <form
          ref={page.composerRef}
          onSubmit={(e) => {
            e.preventDefault();
            page.saveDraft();
          }}
          className="flex flex-none flex-col border border-foreground bg-background focus-within:ring-1 focus-within:ring-foreground"
        >
          <label htmlFor={`${id}-text`} className="px-3.5 pt-2.5 text-sm">
            <strong className="font-semibold">{about}</strong>
            {place !== null && (place >= 100 ? ", at the end" : `, at ${Math.round(place)}%`)}
          </label>
          <textarea
            id={`${id}-text`}
            rows={3}
            maxLength={NOTE_MAX}
            value={page.draft.text}
            onChange={(e) => page.setDraft({ text: e.target.value })}
            placeholder="What do you want to remember?"
            className="w-full resize-none bg-transparent px-3.5 py-2 font-serif text-lg leading-snug placeholder:text-muted-foreground focus:outline-none"
          />
          <div className="flex items-center justify-between gap-3 border-t border-foreground/25 py-2 pl-3.5 pr-2">
            <span className="text-sm leading-snug text-muted-foreground">
              {page.draft.about ? "Click them again for the whole book" : "Click a person to write about them"}
            </span>
            <button
              type="submit"
              disabled={!page.draft.text.trim() || page.busy}
              className="h-10 flex-none bg-foreground px-4 text-[15px] font-medium text-background hover:bg-foreground/90 disabled:bg-foreground/10 disabled:text-muted-foreground"
            >
              {page.busy ? "Saving…" : page.signedIn ? "Save" : "Sign in to save"}
            </button>
          </div>
        </form>
      )}
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <NoteList />
        <Line />
      </div>
    </section>
  );
}
