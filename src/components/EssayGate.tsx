import { useEffect, useState, type ReactNode } from "react";

/**
 * The essay discusses the whole book, ending included. While spoilers are
 * held back it waits behind one tap instead of sitting open at the bottom
 * of the page.
 */
export function EssayGate({ held, bookKey, children }: { held: boolean; bookKey: string | null; children: ReactNode }) {
  const [opened, setOpened] = useState(false);
  useEffect(() => setOpened(false), [bookKey]);

  if (!held || opened) return <>{children}</>;
  return (
    <div className="not-prose flex max-w-3xl flex-col items-start gap-4 border border-foreground/30 bg-card p-5 md:p-6">
      <p className="font-serif text-lg leading-snug">This essay talks about the whole book, including how it ends.</p>
      <button
        type="button"
        onClick={() => setOpened(true)}
        className="h-11 border border-foreground bg-card px-4 font-sans text-[14px] font-medium transition-colors hover:bg-foreground/10"
      >
        Read it anyway
      </button>
    </div>
  );
}

export default EssayGate;
