import { useMemo, useState } from "react";
import { toast } from "sonner";

import { DrawYourShape } from "@/components/DrawYourShape";
import { LibraryPortrait } from "@/components/LibraryPortrait";
import { MatchList } from "@/components/MatchList";
import { petal, petalPath, readingShape } from "@/lib/dna-glyph";
import {
  type Answers, type ReadBook, averageOf, findMatches, saidScores, sentenceFor, tasteFrom, whatTheyFinish,
} from "@/lib/drawn-shape";
import { clearShapeDraft, readShapeDraft, saveShape } from "@/lib/shape-store";
import { track } from "@/lib/track";
import { cn } from "@/lib/utils";

const FOCUS = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

/**
 * The signed-in reader's shape: what they told us as a dotted outline, what
 * they finished as the solid shape, and books near it. Loaded on demand (it
 * brings the book list with it); LibraryPortrait stands in until it arrives.
 */
export function ReadingPanel({
  userId,
  answers,
  books,
  haveTitles,
  className,
}: {
  userId: string;
  /** what they told us; null when they never drew a shape, undefined when we couldn't read it */
  answers: Answers | null | undefined;
  /** finished fiction with its scores */
  books: Array<ReadBook & { title: string }>;
  /** everything on their shelf, whatever its status */
  haveTitles: string[];
  className?: string;
}) {
  const [drawing, setDrawing] = useState(false);
  const [bySaid, setBySaid] = useState(false);

  const shape = useMemo(() => readingShape(books), [books]);
  const outlines = useMemo(() => books.map((b) => petalPath(b.scores)), [books]);
  const said = useMemo(() => {
    if (!answers) return null;
    // Every book counts the same here: it is about what they finish, not what they rate.
    const plainAverage = averageOf(books.map((b) => ({ scores: b.scores })));
    return {
      path: saidScores(answers).flatMap((s, i) => (s === null ? [] : [petal(i, s)])).join(" "),
      sentence: sentenceFor(answers),
      against: plainAverage && whatTheyFinish(answers, plainAverage),
    };
  }, [answers, books]);

  const canChoose = !!answers && books.length > 0;
  const matches = useMemo(() => {
    if (!answers && books.length < 3) return [];
    return findMatches(canChoose && bySaid ? saidScores(answers!) : tasteFrom(answers ?? {}, books), haveTitles);
  }, [answers, books, haveTitles, canChoose, bySaid]);

  if (drawing) {
    return (
      <div className={className}>
        <DrawYourShape
          title="Draw what you like to read."
          initial={answers ? { answers, loved: [], done: false } : readShapeDraft()}
          haveTitles={haveTitles}
          askForBooks={books.length < 3}
          onCancel={() => setDrawing(false)}
          onSave={async (draft) => {
            const message = await saveShape(userId, draft);
            clearShapeDraft();
            toast.success(message);
            track("shape_saved", { answers: Object.keys(draft.answers).length, loved: draft.loved.length, signed_in: true });
            setDrawing(false);
          }}
        />
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col gap-5", className)}>
      <LibraryPortrait
        className="flex-1"
        shape={shape}
        outlines={outlines}
        count={books.length}
        said={said}
        action={
          answers !== undefined && (
            <button
              type="button"
              onClick={() => setDrawing(true)}
              className={cn("min-h-[44px] self-start border border-background px-4 text-[15px] font-medium hover:bg-background/10", FOCUS)}
            >
              {answers ? "Change what you said" : books.length >= 3 ? "Draw what you like" : "Draw it now"}
            </button>
          )
        }
      />
      {matches.length > 0 && (
        <section aria-labelledby="near-shape" className="flex flex-col gap-3 border border-foreground bg-card p-5 md:p-6">
          <h2 id="near-shape" className="font-serif text-2xl font-normal leading-tight">Books near your shape</h2>
          {canChoose && (
            <div role="group" aria-label="Suggest books by" className="grid grid-cols-2 border border-foreground">
              {[["By what I read", false] as const, ["By what I said", true] as const].map(([label, value]) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={bySaid === value}
                  onClick={() => setBySaid(value)}
                  className={cn("min-h-[44px] px-2 text-[15px] font-medium", FOCUS, bySaid === value ? "bg-foreground text-background" : "hover:bg-foreground/[0.06]")}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
          <MatchList matches={matches} source={bySaid ? "shape_said" : "shape_read"} />
        </section>
      )}
    </div>
  );
}

export default ReadingPanel;
