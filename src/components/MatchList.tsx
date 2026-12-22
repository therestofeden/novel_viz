import { Link } from "react-router-dom";

import { inkFor, inkVars, petalPath } from "@/lib/dna-glyph";
import type { Match } from "@/lib/drawn-shape";
import { DNA_AXIS_IDS } from "@/lib/novel-types";
import { track } from "@/lib/track";
import { cn } from "@/lib/utils";

const TONE = DNA_AXIS_IDS.indexOf("tonal_register");

/** Books near a shape, each with its own little shape and what it is close on. */
export function MatchList({ matches, source, onNavy = false }: { matches: Match[]; source: string; onNavy?: boolean }) {
  const rule = onNavy ? "border-background/35" : "border-foreground/20";
  return (
    <ul className={cn("border-b", rule)}>
      {matches.map(({ book, why }) => (
        <li key={book.slug} className={cn("border-t", rule)}>
          <Link
            to={`/book/${book.slug}`}
            onClick={() => track("recommendation_clicked", { source })}
            className="group flex items-center gap-3 py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <svg viewBox="0 0 200 200" className="nv-ink h-11 w-11 flex-none" style={inkVars(inkFor(book.title, book.scores[TONE]))} aria-hidden="true">
              <path d={petalPath(book.scores)} fill={onNavy ? "#5BA3D9" : "var(--nv-ink)"} />
            </svg>
            <span className="flex min-w-0 flex-col">
              <span className="font-serif text-[19px] leading-tight group-hover:underline">{book.title}</span>
              <span className={cn("text-sm", onNavy ? "text-background/80" : "text-muted-foreground")}>
                {book.author}. {why}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
