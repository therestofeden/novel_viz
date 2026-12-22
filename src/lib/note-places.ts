import type { Character, PlotEvent } from "@/lib/novel-types";
import { isAhead } from "@/lib/spoilers";

/** One of a reader's own notes. Saving and loading are in lib/reader-notes. */
export interface ReaderNote {
  id: string;
  text: string;
  /** 0-100, how far in; null when the book has no marker, or for notes from before 2026-12-22 */
  place: number | null;
  /** a character's name; null for the book as a whole */
  about: string | null;
  createdAt: string;
}

export function inReadingOrder(notes: readonly ReaderNote[]): ReaderNote[] {
  return [...notes].sort((a, b) => (a.place ?? -1) - (b.place ?? -1) || a.createdAt.localeCompare(b.createdAt));
}

/** The last scene before `place`, never one past `reached`: its name could be a spoiler. */
export function sceneBefore(events: PlotEvent[], place: number, reached: number): string | null {
  let last: PlotEvent | null = null;
  for (const e of events) {
    if (isAhead(e.position, Math.min(place, reached))) continue;
    if (!last || e.position >= last.position) last = e;
  }
  return last?.title ?? null;
}

export function peopleMet(characters: Character[], place: number): Character[] {
  return characters.filter((c) => typeof c.introducedAt !== "number" || !isAhead(c.introducedAt, place));
}

export function furthestNote(notes: readonly ReaderNote[]): number | null {
  const places = notes.map((n) => n.place).filter((p): p is number => p !== null);
  return places.length ? Math.max(...places) : null;
}
