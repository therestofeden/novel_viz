import type { NoteSummary } from "@/lib/note-summaries";

/**
 * The reader's own words under a book in the library: the line they finished
 * it with, or their latest note until there is one.
 */
export function BookWords({
  summary,
  finished,
  onAddLine,
}: {
  summary: NoteSummary | undefined;
  finished: boolean;
  onAddLine?: () => void;
}) {
  const line = finished ? summary?.line : null;
  const count = summary?.notes ?? 0;
  return (
    <div className="flex flex-col items-start gap-1">
      {line ? (
        <p className="line-clamp-4 whitespace-pre-wrap break-words font-serif text-xl italic leading-snug">{line}</p>
      ) : summary?.lastNote ? (
        <>
          {summary.lastAbout && <span className="text-sm font-semibold">{summary.lastAbout}</span>}
          <p className="line-clamp-4 whitespace-pre-wrap break-words font-serif text-lg leading-snug">{summary.lastNote}</p>
        </>
      ) : null}
      {(count > 0 || !line) && (
        <span className="text-sm text-muted-foreground">{count === 0 ? "No notes yet" : count === 1 ? "1 note" : `${count} notes`}</span>
      )}
      {finished && !line && onAddLine && (
        <button type="button" onClick={onAddLine} className="min-h-[44px] text-[15px] underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground">
          Add one line to remember it by
        </button>
      )}
    </div>
  );
}
