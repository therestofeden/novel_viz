import type { ReactNode } from "react";

import { petalPath, type ReadingShape } from "@/lib/dna-glyph";
import { cn } from "@/lib/utils";

const MIN_BOOKS = 3;

/** What the reader told us they like, ready to draw. */
export interface SaidShape {
  /** petals of the qualities they set */
  path: string;
  /** "You like light, small books." */
  sentence: string;
  /** their answers beside their finished books, when there is something to say */
  against: string | null;
}

/**
 * "Your reading shape": the average glyph of the reader's finished fiction in
 * sky blue, with every finished book's outline faintly behind it. Sits on a
 * navy panel, so it uses cream strokes. Fiction only: fiction and non-fiction
 * DNA use different twelve axes, so a mixed average would mean nothing.
 *
 * With `said` (2026-12-22, "Draw your shape") a dotted outline shows what the
 * reader told us they like, over what they finished.
 */
export function LibraryPortrait({
  shape,
  outlines,
  count,
  said,
  action,
  className,
}: {
  shape: ReadingShape | null;
  /** one petal path per finished fiction book */
  outlines: string[];
  /** how many finished fiction books fed the shape */
  count: number;
  said?: SaidShape | null;
  /** a button under the words */
  action?: ReactNode;
  className?: string;
}) {
  const ready = shape !== null && count >= MIN_BOOKS;
  const filling = !ready && !!said && shape !== null && count > 0;
  const average = shape && (
    <>
      Short on {shape.shortest}.
      {shape.nearest && (
        <>
          {" "}The book closest to your average is{" "}
          <em className="font-serif text-background">{shape.nearest}</em>.
        </>
      )}
    </>
  );
  return (
    <section
      className={cn("flex flex-wrap items-center gap-6 bg-foreground p-6 text-background md:p-7", className)}
      aria-label="Your reading shape"
    >
      <svg
        viewBox="0 0 200 200"
        className="mx-auto h-auto w-full max-w-[250px] flex-none sm:mx-0 sm:w-[220px] md:w-[250px]"
        role="img"
        aria-label={
          ready
            ? `Your reading shape, the average of ${count} finished books. Long on ${shape.longest}. Short on ${shape.shortest}.${said ? " A dotted outline shows what you told us." : ""}`
            : said
            ? "A dotted outline of what you told us you like. Your finished books will fill it in."
            : "Your reading shape appears here once you have finished a few fiction books."
        }
      >
        <circle cx={100} cy={100} r={94} fill="none" stroke="hsl(var(--background))" strokeOpacity={0.3} strokeWidth={0.6} strokeDasharray="1.5 2.5" />
        {ready &&
          outlines.map((d, i) => (
            <path key={i} d={d} fill="none" stroke="hsl(var(--background))" strokeOpacity={0.28} strokeWidth={0.6} />
          ))}
        {(ready || filling) && <path d={petalPath(shape.avg)} fill="#5BA3D9" fillOpacity={ready ? 1 : 0.45} />}
        {said && (
          <path d={said.path} fill="none" stroke="hsl(var(--background))" strokeWidth={1.3} strokeDasharray="3 2.4" strokeLinejoin="round" />
        )}
        <circle cx={100} cy={100} r={3.4} fill="hsl(var(--background))" />
      </svg>
      <div className="flex min-w-[180px] flex-1 flex-col gap-3">
        <h2 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-background/75">Your reading shape</h2>
        {ready ? (
          <>
            <p className="font-serif text-[1.75rem] leading-[1.15]">{said?.against ?? `Long on ${shape.longest}.`}</p>
            <p className="text-[15px] leading-relaxed text-background/80">
              {said?.against && `Long on ${shape.longest}. `}
              {average}
            </p>
            <p className="text-[13px] text-background/65">
              The average of {count} finished fiction {count === 1 ? "book" : "books"}.
            </p>
          </>
        ) : said ? (
          <>
            <p className="font-serif text-[1.75rem] leading-[1.15]">
              {filling ? `${count === 1 ? "One book" : "Two books"} in. Three make a shape.` : said.sentence}
            </p>
            <p className="text-[15px] leading-relaxed text-background/80">
              {filling
                ? said.sentence
                : "The dotted line is what you told us. Finish three novels and what you read fills it in."}
            </p>
          </>
        ) : (
          <>
            <p className="font-serif text-[1.5rem] leading-[1.2]">Your shape appears after three books.</p>
            <p className="text-[15px] leading-relaxed text-background/80">
              Finish {Math.max(1, MIN_BOOKS - count)} more fiction {MIN_BOOKS - count === 1 ? "book" : "books"} and
              this fills in with the average of everything you have read.
            </p>
          </>
        )}
        {said && (ready || filling) && (
          <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
            <li className="flex items-center gap-2">
              <svg width="22" height="10" aria-hidden="true">
                <line x1="0" y1="5" x2="22" y2="5" stroke="hsl(var(--background))" strokeWidth="2" strokeDasharray="4 3" />
              </svg>
              <span>What you told us</span>
            </li>
            <li className="flex items-center gap-2">
              <span aria-hidden="true" className="block h-3.5 w-3.5" style={{ background: "#5BA3D9" }} />
              <span>What you finished</span>
            </li>
          </ul>
        )}
        {action}
      </div>
    </section>
  );
}
export default LibraryPortrait;
