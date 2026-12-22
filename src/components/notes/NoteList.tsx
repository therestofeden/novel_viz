import { usePageNotes } from "@/components/notes/context";
import { inReadingOrder, type ReaderNote } from "@/lib/note-places";
import { cn } from "@/lib/utils";

const day = (iso: string) => new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
export const placeWord = (n: Pick<ReaderNote, "place" | "createdAt">) =>
  n.place === null ? day(n.createdAt) : n.place >= 100 ? "End" : `${n.place}%`;

/**
 * Every note in reading order: where, who, what. Tapping one opens it.
 * `here` adds the reader's own place to the list.
 */
export function NoteList({ here, scenes, className }: { here?: boolean; scenes?: boolean; className?: string }) {
  const page = usePageNotes();
  if (!page) return null;
  const list = inReadingOrder(page.notes);
  const at = here && page.here !== null && !page.everything ? Math.round(page.here) : null;
  const passed = at === null ? list.length : list.filter((n) => (n.place ?? -1) <= at).length;
  const mark = at !== null && (
    <li key="here" className="border-t border-foreground py-3 text-[15px] font-semibold">{`You are here, at ${at}%`}</li>
  );
  return (
    <ul className={cn("nv-ink", className)} style={page.ink}>
      {list.slice(0, passed).map((n) => <Row key={n.id} note={n} scenes={scenes} />)}
      {mark}
      {list.slice(passed).map((n) => <Row key={n.id} note={n} scenes={scenes} />)}
    </ul>
  );
}

function Row({ note, scenes }: { note: ReaderNote; scenes?: boolean }) {
  const page = usePageNotes()!;
  const scene = scenes && note.place !== null && note.place < 100 ? page.scene(note.place) : null;
  const body = (
    <>
      <span className={cn("font-serif leading-tight text-[color:var(--nv-ink)]", note.place === null ? "pt-0.5 text-[15px]" : "text-xl")}>{placeWord(note)}</span>
      <span className="flex min-w-0 flex-col gap-0.5">
        {page.here !== null && <span className="text-sm font-semibold">{note.about ?? "The book"}</span>}
        <span className="whitespace-pre-wrap break-words font-serif text-lg leading-snug">{note.text}</span>
        {scene && <span className="text-sm text-muted-foreground">After “{scene}”</span>}
      </span>
    </>
  );
  const cls = "grid w-full grid-cols-[56px_minmax(0,1fr)] gap-2 py-3.5 text-left";
  return (
    <li className="border-t border-foreground/25">
      {page.locked ? (
        <div className={cls}>{body}</div>
      ) : (
        <button
          type="button"
          onClick={() => page.edit(note)}
          className={cn(cls, "hover:bg-foreground/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-foreground")}
        >
          {body}
        </button>
      )}
    </li>
  );
}
