import { X } from "lucide-react";
import { useId, useState } from "react";

import { NotePanel } from "@/components/notes/NotePanel";
import type { NoteDraft } from "@/lib/note-draft";
import { NOTE_MAX } from "@/lib/reader-notes";
import { cn } from "@/lib/utils";

const RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card";

/** Writing or changing one note: the words, who it is about, and where in the book. */
export function NoteSheet({
  open,
  editing,
  value,
  onChange,
  onSave,
  onDelete,
  onClose,
  busy,
  signedIn,
  here,
  marker,
  peopleAt,
  sceneAt,
}: {
  open: boolean;
  editing: boolean;
  value: NoteDraft;
  onChange: (change: Partial<NoteDraft>) => void;
  onSave: () => void;
  onDelete?: () => void;
  onClose: () => void;
  busy: boolean;
  signedIn: boolean;
  /** where a new note goes unless the reader says otherwise; null: the book has no places */
  here: number | null;
  /** the page's "You are at", when a note further on would move it */
  marker: number | null;
  peopleAt: (place: number) => string[];
  sceneAt: (place: number) => string | null;
}) {
  return (
    <NotePanel open={open} onClose={onClose} label={editing ? "Edit note" : "New note"} focus="textarea">
      <SheetBody {...{ editing, value, onChange, onSave, onDelete, onClose, busy, signedIn, here, marker, peopleAt, sceneAt }} />
    </NotePanel>
  );
}

function SheetBody({
  editing, value, onChange, onSave, onDelete, onClose, busy, signedIn, here, marker, peopleAt, sceneAt,
}: Omit<Parameters<typeof NoteSheet>[0], "open">) {
  const id = useId();
  const placed = here !== null;
  const unset = editing && value.place === null;
  const place = value.place ?? here ?? 0;
  const scene = placed && !unset ? sceneAt(place) : null;
  // Whoever it opened on comes first. Picking someone else doesn't reorder the row under the reader's finger.
  const [first] = useState(value.about);
  const people = placed ? peopleAt(place) : [];
  const subjects = [...new Set([first, null, ...people, value.about])];
  const movesMarker = marker !== null && !unset && place > marker;
  const empty = !value.text.trim();

  return (
    <div className="flex flex-col gap-3.5 px-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-2 md:p-6">
      <div className="flex items-center justify-between">
        <h2 aria-hidden="true" className="font-serif text-2xl font-normal">{editing ? "Edit note" : "New note"}</h2>
        <button type="button" onClick={onClose} aria-label="Close" className={cn("-mr-3 flex h-11 w-11 items-center justify-center", RING)}>
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <label htmlFor={`${id}-text`} className="sr-only">Your note</label>
      <textarea
        id={`${id}-text`}
        rows={4}
        maxLength={NOTE_MAX}
        value={value.text}
        onChange={(e) => onChange({ text: e.target.value })}
        placeholder="What do you want to remember?"
        className="w-full resize-none border border-foreground bg-background p-3 font-serif text-lg leading-snug placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground"
      />

      {placed && (
        <div role="group" aria-labelledby={`${id}-about`} className="flex flex-col gap-2">
          <span id={`${id}-about`} className="text-sm font-semibold">About</span>
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 py-0.5 [scrollbar-width:thin] md:mx-0 md:flex-wrap md:px-0.5">
            {subjects.map((name) => (
              <button
                key={name ?? ""}
                type="button"
                aria-pressed={value.about === name}
                onClick={() => onChange({ about: name })}
                className={cn(
                  "h-11 flex-none whitespace-nowrap border border-foreground px-3.5 text-[15px] transition-colors md:h-9",
                  RING,
                  value.about === name ? "bg-foreground text-background" : "hover:bg-foreground/10",
                )}
              >
                {name ?? "The book"}
              </button>
            ))}
          </div>
        </div>
      )}

      {placed && (
        <div className="flex flex-col">
          <label htmlFor={`${id}-place`} className="text-[15px]">
            {unset ? (
              "No place in the book yet"
            ) : (
              <>
                <strong className="font-semibold">{place >= 100 ? "At the end" : `At ${place}%`}</strong>
                {place < 100 && scene && ` after “${scene}”`}
              </>
            )}
          </label>
          <input
            id={`${id}-place`}
            aria-label="Where in the book"
            aria-valuetext={place >= 100 ? "At the end" : `${place}%`}
            type="range"
            min={0}
            max={100}
            step={1}
            value={place}
            onChange={(e) => onChange({ place: Number(e.target.value) })}
            className="h-11 w-full cursor-pointer accent-[hsl(var(--foreground))]"
          />
          {movesMarker && <p className="text-sm text-muted-foreground">This also moves “You are at” to {place}%.</p>}
        </div>
      )}

      <div className="flex gap-2.5">
        <button
          type="button"
          onClick={onSave}
          disabled={empty || busy}
          className={cn(
            "h-12 flex-1 border border-foreground bg-foreground px-4 text-base font-medium text-background transition-colors hover:bg-foreground/90",
            "disabled:border-foreground/30 disabled:bg-foreground/10 disabled:text-muted-foreground",
            RING,
          )}
        >
          {busy ? "Saving…" : signedIn ? "Save note" : "Sign in to save"}
        </button>
        {onDelete && (
          <button type="button" onClick={onDelete} disabled={busy} className={cn("h-12 border border-foreground px-5 text-base font-medium hover:bg-foreground/10 disabled:opacity-60", RING)}>
            Delete
          </button>
        )}
      </div>
    </div>
  );
}
