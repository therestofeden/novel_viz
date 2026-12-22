import { createContext, useContext, type CSSProperties } from "react";

import type { NoteDraft } from "@/lib/note-draft";
import type { ReaderNote } from "@/lib/note-places";

/** What one book page shares between its pen, map, notes and finishing screen. */
export interface PageNotesValue {
  title: string;
  notes: readonly ReaderNote[];
  line: ReaderNote | null;
  ready: boolean;
  signedIn: boolean;
  /** the paywall is on and this reader isn't a member: notes can be read, not written */
  locked: boolean;
  finished: boolean;
  /** the reader's place, 0-100; null when the book has no marker (non-fiction) */
  here: number | null;
  /** everything is showing: there is no "you are here" */
  everything: boolean;
  draft: NoteDraft;
  setDraft: (change: Partial<NoteDraft>) => void;
  busy: boolean;
  saveDraft: () => void;
  /** opens the sheet, about someone or about whoever is open on the map */
  write: (about?: string) => void;
  edit: (note: ReaderNote) => void;
  seeAll: () => void;
  upgrade: () => void;
  /** the last scene before a place, if the reader has reached it */
  scene: (place: number) => string | null;
  /** the composer beside the map is on screen, so other ways to write step aside */
  composerInView: boolean;
  composerRef: (el: HTMLElement | null) => void;
  finishing: boolean;
  setFinishing: (open: boolean) => void;
  /** the book's own ink as text, for a container with the class `nv-ink` */
  ink: CSSProperties;
}

export const PageNotesContext = createContext<PageNotesValue | null>(null);

/** The notes of the book page this is on, or null anywhere else. */
export const usePageNotes = () => useContext(PageNotesContext);
