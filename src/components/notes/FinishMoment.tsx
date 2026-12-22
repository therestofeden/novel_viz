import { X } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";

import { DnaGlyph } from "@/components/DnaGlyph";
import { NotePanel } from "@/components/notes/NotePanel";
import { placeWord } from "@/components/notes/NoteList";
import { useMembership } from "@/hooks/useMembership";
import { useReaderNotes } from "@/hooks/useReaderNotes";
import { bookInk, glyphAxes, hasEnoughDna, inkVars } from "@/lib/dna-glyph";
import type { NovelAnalysis } from "@/lib/novel-types";
import { inReadingOrder } from "@/lib/note-places";
import { LINE_MAX, saveLine } from "@/lib/reader-notes";
import { cn } from "@/lib/utils";

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  cacheKey: string;
  /** for the book's colour and shape; null when it was never mapped */
  glyph: NovelAnalysis | null;
  /** they were reading it until a moment ago, as opposed to "read it years ago" */
  justFinished: boolean;
  rating: number | null;
  onRate: (rating: number) => void;
}

/** After "Read": a rating, one line to remember the book by, and what they wrote on the way. */
export function FinishMoment(props: Props) {
  const said = props.justFinished ? "You finished" : "You've read";
  return (
    <NotePanel open={props.open} onClose={props.onClose} label={`${said} ${props.title}`} full>
      <Body {...props} said={said} />
    </NotePanel>
  );
}

const RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function Body({ onClose, title, cacheKey, glyph, rating, onRate, said }: Props & { said: string }) {
  const id = useId();
  const { notes, line, userId } = useReaderNotes(cacheKey);
  const { openMembership } = useMembership();
  const [typed, setTyped] = useState<string | null>(null);
  const [all, setAll] = useState(false);
  const [busy, setBusy] = useState(false);
  const text = typed ?? line?.text ?? "";
  const ink = glyph ? bookInk(glyph) : null;
  const shape = glyph && hasEnoughDna(glyphAxes(glyph)) ? glyph : null;
  const ordered = inReadingOrder(notes);
  const shown = all ? ordered : ordered.slice(-2);

  const save = async () => {
    if (!userId || busy) return;
    if (typed === null || typed.trim() === (line?.text ?? "")) return onClose();
    setBusy(true);
    try {
      await saveLine(cacheKey, userId, typed);
      toast.success("Saved to your library");
      onClose();
    } catch (e) {
      if (/membership_required/.test((e as { message?: string })?.message ?? "")) openMembership("notes");
      else toast.error("Couldn't save that line. It's still here; please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="nv-ink" style={ink ? inkVars(ink) : undefined}>
      <div
        className={cn("relative flex items-center justify-between gap-3 px-4 py-6 pr-14 pt-[calc(1.5rem+env(safe-area-inset-top))] md:px-6", !ink && "bg-foreground text-background")}
        style={ink ? { backgroundColor: ink.ink, color: ink.onInk } : undefined}
      >
        <h2 aria-hidden="true" className="min-w-0 break-words font-serif text-[2rem] font-normal leading-[1.08]">
          {said}
          <span className="block">{title}</span>
        </h2>
        {shape && <DnaGlyph analysis={shape} variant="plate" size={104} className="h-auto w-[92px] flex-none" />}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-1.5 top-[calc(0.375rem+env(safe-area-inset-top))] flex h-11 w-11 items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-current"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-col gap-6 px-4 pb-8 pt-5 md:px-6">
        <div className="flex flex-col gap-2">
          <span id={`${id}-rate`} className="text-[15px] font-semibold">Your rating</span>
          <div role="group" aria-labelledby={`${id}-rate`} className="grid grid-cols-6 gap-1.5">
            {Array.from({ length: 11 }, (_, n) => (
              <button
                key={n}
                type="button"
                aria-pressed={rating === n}
                onClick={() => onRate(n)}
                className={cn("h-11 border border-foreground text-base tabular-nums", RING, rating === n ? "bg-foreground text-background" : "hover:bg-foreground/10")}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        <form
          className="flex flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            void save();
          }}
        >
          <label htmlFor={`${id}-line`} className="text-[15px] font-semibold">One line to remember it by</label>
          <textarea
            id={`${id}-line`}
            rows={2}
            maxLength={LINE_MAX}
            value={text}
            onChange={(e) => setTyped(e.target.value)}
            placeholder="This is what your library will show"
            className="w-full resize-none border border-foreground bg-card p-3 font-serif text-[19px] italic leading-snug placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground"
          />
          <button type="submit" disabled={busy} className={cn("h-12 border border-foreground bg-foreground text-base font-medium text-background hover:bg-foreground/90 disabled:opacity-60", RING)}>
            {busy ? "Saving…" : "Save"}
          </button>
        </form>

        {ordered.length > 0 && (
          <div>
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="font-serif text-2xl font-normal">What you wrote</h3>
              {ordered.length > 2 && (
                <button type="button" onClick={() => setAll((a) => !a)} className="min-h-[44px] flex-none text-[15px] underline underline-offset-4">
                  {all ? "Show fewer" : `See all ${ordered.length}`}
                </button>
              )}
            </div>
            <ul className="mt-1">
              {shown.map((n) => (
                <li key={n.id} className="grid grid-cols-[56px_minmax(0,1fr)] gap-2 border-t border-foreground/25 py-3">
                  <span className={cn("font-serif leading-tight text-[color:var(--nv-ink,inherit)]", n.place === null ? "pt-0.5 text-[15px]" : "text-xl")}>{placeWord(n)}</span>
                  <span className="flex min-w-0 flex-col gap-0.5">
                    {n.about && <span className="text-sm font-semibold">{n.about}</span>}
                    <span className="whitespace-pre-wrap break-words font-serif text-lg leading-snug">{n.text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
