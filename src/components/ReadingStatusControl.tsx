import { KeyboardEvent, useRef } from "react";
import { Bookmark, BookOpen, Check, Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Reading-status control shared by the book page (ShelfChip) and the Shelf
 * page. Added 2026-12-20 after an accessibility review
 * (claude/a11y_reading_status_toggle_2026-12-20.md). It replaces two
 * click-to-cycle buttons. One labelled the current state and the other the
 * next action, and neither exposed a role or state. Cycling also forced
 * Reading -> Want to read through Read, which wiped the rating.
 *
 * Pattern: a WAI-ARIA radiogroup with roving tabindex. All three options are
 * always visible.
 * - Tab enters the group at the checked option (or the first).
 * - Arrow keys move focus and wrap.
 * - Space/Enter select (manual activation, so arrowing doesn't write to the DB).
 * - value=null means "not on the shelf yet": nothing is checked, and picking
 *   an option adds the book.
 *
 * Selected = inverted ink (12.5:1 in both themes) + a filled icon, so the
 * state never relies on colour alone.
 */

export type ReadingStatus = "want" | "reading" | "finished";

export const STATUS_ORDER: ReadingStatus[] = ["want", "reading", "finished"];

// UI words. "finished" is only ever a DB value.
export const STATUS_WORD: Record<ReadingStatus, string> = {
  want: "Want to read",
  reading: "Reading",
  finished: "Read",
};

const ICON = { want: Bookmark, reading: BookOpen, finished: Check } as const;

export type StatusFields = {
  status: ReadingStatus;
  rating: number | null;
  started_at: string | null;
  finished_at: string | null;
};

/**
 * The fields to write when moving a row to `next`. This is the same lifecycle
 * the old cycle used:
 * - reading and finished keep (or stamp) started_at;
 * - only finished has finished_at;
 * - a rating only survives on finished (the DB enforces this too, see
 *   migration 20260715120000).
 */
export function statusPatch(row: StatusFields, next: ReadingStatus): StatusFields {
  const now = new Date().toISOString();
  return {
    status: next,
    started_at: next === "want" ? null : (row.started_at ?? now),
    finished_at: next === "finished" ? (row.finished_at ?? now) : null,
    rating: next === "finished" ? row.rating : null,
  };
}

interface Props {
  /** Current status, or null when the book isn't on the shelf. */
  value: ReadingStatus | null;
  onChange: (next: ReadingStatus) => void;
  /** Book title, used in the group's accessible name. */
  title: string;
  disabled?: boolean;
  /** Shows a spinner on this option while it is being written. */
  pending?: ReadingStatus | null;
  className?: string;
  /** in a narrow card: words only on a phone, so all three fit */
  compact?: boolean;
}

export function ReadingStatusControl({ value, onChange, title, disabled, pending, className, compact }: Props) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  // Roving tabindex: the checked option is the single tab stop (the first if none).
  const tabStop = value ? STATUS_ORDER.indexOf(value) : 0;

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    let to: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") to = (i + 1) % STATUS_ORDER.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") to = (i + STATUS_ORDER.length - 1) % STATUS_ORDER.length;
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = STATUS_ORDER.length - 1;
    if (to === null) return;
    e.preventDefault();
    refs.current[to]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label={`Reading status for ${title}`}
      aria-disabled={disabled || undefined}
      className={cn("grid w-full grid-cols-[1.45fr_1fr_0.85fr] border border-foreground sm:inline-grid sm:w-auto", className)}
    >
      {STATUS_ORDER.map((s, i) => {
        const Icon = ICON[s];
        const checked = value === s;
        return (
          <button
            key={s}
            ref={(el) => (refs.current[i] = el)}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={i === tabStop ? 0 : -1}
            disabled={disabled}
            onClick={() => !checked && onChange(s)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cn(
              "inline-flex h-11 items-center justify-center gap-1.5 whitespace-nowrap px-3 text-[13px] font-medium transition-colors md:h-9",
              compact && "max-sm:px-1.5 max-sm:[&>svg:not(.animate-spin)]:hidden",
              "disabled:cursor-not-allowed disabled:opacity-60",
              "focus-visible:relative focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              i > 0 && "border-l border-foreground",
              checked
                ? "bg-foreground text-background hover:bg-foreground/90"
                : "bg-card text-foreground hover:bg-foreground/10",
            )}
          >
            {pending === s ? (
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
            ) : (
              <Icon aria-hidden="true" className={cn("h-4 w-4", checked && s !== "finished" && "fill-current")} />
            )}
            {STATUS_WORD[s]}
          </button>
        );
      })}
    </div>
  );
}
