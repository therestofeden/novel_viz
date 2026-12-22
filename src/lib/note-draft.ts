/**
 * A note that isn't saved yet, kept in this browser per book. It survives the
 * sheet being closed by accident, a reload, and the trip to sign up.
 */
export interface NoteDraft {
  text: string;
  place: number | null;
  about: string | null;
  /** saved while signed out: finish it once they are signed in */
  waiting?: boolean;
}

const storageKey = (bookKey: string) => `nv:note-draft:${bookKey}`;
/** Long enough to confirm an email, short enough not to surprise anyone later. */
const WAIT_MS = 24 * 60 * 60 * 1000;

export function saveDraft(bookKey: string, draft: NoteDraft, now = Date.now()): void {
  if (!draft.text.trim()) return clearDraft(bookKey);
  try {
    window.localStorage.setItem(storageKey(bookKey), JSON.stringify({ ...draft, at: now }));
  } catch {
    /* storage is off: the draft lasts as long as the page */
  }
}

export function readDraft(bookKey: string, now = Date.now()): NoteDraft | null {
  try {
    const d = JSON.parse(window.localStorage.getItem(storageKey(bookKey)) ?? "null") as (NoteDraft & { at?: number }) | null;
    if (!d || typeof d.text !== "string" || !d.text.trim()) return null;
    return {
      text: d.text,
      place: typeof d.place === "number" ? d.place : null,
      about: typeof d.about === "string" ? d.about : null,
      waiting: d.waiting === true && typeof d.at === "number" && now - d.at <= WAIT_MS,
    };
  } catch {
    return null;
  }
}

export function clearDraft(bookKey: string): void {
  try {
    window.localStorage.removeItem(storageKey(bookKey));
  } catch {
    /* nothing to clear */
  }
}
