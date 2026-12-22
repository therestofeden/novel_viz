import * as DialogPrimitive from "@radix-ui/react-dialog";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * How much of the window the on-screen keyboard covers. Phones don't move
 * fixed elements out of its way, so a sheet at the bottom would sit behind it.
 */
function useKeyboardHeight(active: boolean): number {
  const [height, setHeight] = useState(0);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!active || !vv) return;
    const measure = () => setHeight(Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)));
    measure();
    vv.addEventListener("resize", measure);
    vv.addEventListener("scroll", measure);
    return () => {
      vv.removeEventListener("resize", measure);
      vv.removeEventListener("scroll", measure);
      setHeight(0);
    };
  }, [active]);
  return height;
}

/**
 * The frame for everything that opens over a page to do with notes. On a phone
 * it is a sheet from the bottom, or the whole screen (`full`); on larger
 * screens both are a panel in the middle.
 */
export function NotePanel({
  open,
  onClose,
  label,
  full,
  focus,
  className,
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  full?: boolean;
  /** CSS selector of what gets the cursor on opening; the panel itself otherwise */
  focus?: string;
  className?: string;
  children: ReactNode;
}) {
  const keyboard = useKeyboardHeight(open);
  const cameFrom = useRef<HTMLElement | null>(null);
  return (
    <DialogPrimitive.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[#0F2B4D]/45 dark:bg-black/60" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          tabIndex={-1}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            cameFrom.current = document.activeElement as HTMLElement | null;
            const panel = e.currentTarget as HTMLElement;
            ((focus && panel.querySelector<HTMLElement>(focus)) || panel).focus();
          }}
          onCloseAutoFocus={(e) => {
            // Radix only knows how to go back to its own trigger; these open from anywhere.
            e.preventDefault();
            if (cameFrom.current?.isConnected) cameFrom.current.focus();
          }}
          style={keyboard > 0 && !full ? { bottom: keyboard, maxHeight: `calc(100dvh - ${keyboard}px)` } : undefined}
          className={cn(
            "fixed inset-x-0 bottom-0 z-50 flex flex-col overflow-y-auto overscroll-contain bg-card text-foreground outline-none",
            full ? "top-0 bg-background" : "max-h-[92dvh] border-t border-foreground",
            "md:inset-auto md:left-1/2 md:top-1/2 md:max-h-[86vh] md:w-full md:max-w-lg md:-translate-x-1/2 md:-translate-y-1/2 md:border md:border-foreground",
            className,
          )}
        >
          <DialogPrimitive.Title className="sr-only">{label}</DialogPrimitive.Title>
          {children}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
