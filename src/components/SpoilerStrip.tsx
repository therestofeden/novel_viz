import { Eye, EyeOff } from "lucide-react";

import { cn } from "@/lib/utils";
import type { useSpoilerView } from "@/hooks/useSpoilerView";

const STOPS = [10, 25, 50, 75];

/**
 * "How far have you read?" One control for the whole page: the character map,
 * the timeline, the trait tiles and the essay all follow it. Shared by the
 * book page and the inline result on the home page, which used to carry two
 * copies of it.
 */
export function SpoilerStrip({ view, className }: { view: ReturnType<typeof useSpoilerView>; className?: string }) {
  const { showAll, progress, placed, showEverything, hideSpoilers, setProgress } = view;
  const at = Math.round(progress);

  return (
    <section
      aria-label="How far have you read?"
      className={cn("ink-border-b flex flex-col gap-3 px-4 py-4 md:flex-row md:items-center md:gap-8 md:px-8", className)}
    >
      <p className="flex items-start gap-2.5 text-[15px] leading-snug md:w-[21rem] md:flex-none">
        {showAll ? (
          <Eye className="mt-0.5 h-4 w-4 flex-none" aria-hidden="true" />
        ) : (
          <EyeOff className="mt-0.5 h-4 w-4 flex-none" aria-hidden="true" />
        )}
        <span>
          <strong className="font-semibold">{showAll ? "Showing the whole book." : placed ? `You are at ${at}%.` : `Spoilers hidden after ${at}%.`}</strong>{" "}
          <span className="text-muted-foreground">
            {showAll ? "The ending is visible." : placed ? "Spoilers stay hidden after this." : "Move this to where you are."}
          </span>
        </span>
      </p>

      {!showAll && (
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={progress}
            onChange={(e) => setProgress(Number(e.target.value))}
            className="h-11 min-w-0 flex-1 cursor-pointer accent-[hsl(var(--foreground))]"
            aria-label="How far you've read"
            aria-valuetext={`${at}%`}
          />
          <div data-stops className="hidden gap-1 sm:flex">
            {STOPS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setProgress(p)}
                aria-pressed={at === p}
                className={cn(
                  "h-9 border border-foreground px-2.5 text-[13px] tabular-nums transition-colors",
                  at === p ? "bg-foreground text-background" : "bg-card hover:bg-foreground/10",
                )}
              >
                {p}%
              </button>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={showAll ? hideSpoilers : showEverything}
        className="h-11 flex-none self-start border border-foreground bg-card px-4 text-[14px] font-medium transition-colors hover:bg-foreground/10 md:ml-auto md:h-9 md:self-auto"
      >
        {showAll ? "Hide spoilers" : "Show everything"}
      </button>
    </section>
  );
}

export default SpoilerStrip;
