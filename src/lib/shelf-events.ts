/**
 * Same-page sync between the components that can add a book to the shelf
 * (ShelfChip in the hero, ReaderNotes further down).
 *
 * Each one kept its own copy of the row. When notes added the book, the chip
 * still offered "add", and its insert then failed on the
 * UNIQUE (shelf_id, cache_key) constraint (a11y review 2026-12-20, U5).
 *
 * A window event is enough here: both components live on the same page and
 * just need to re-read the row.
 */
const EVENT = "nv:shelf-changed";

export type ShelfChanged = { cacheKey: string; source: string };

export function emitShelfChanged(detail: ShelfChanged): void {
  try {
    window.dispatchEvent(new CustomEvent<ShelfChanged>(EVENT, { detail }));
  } catch {
    /* non-browser (tests) */
  }
}

/** Calls `cb` when another source changes this book's shelf row. Returns the unsubscribe. */
export function onShelfChanged(cacheKey: string | null, source: string, cb: () => void): () => void {
  const handler = (e: Event) => {
    const d = (e as CustomEvent<ShelfChanged>).detail;
    if (d && d.cacheKey === cacheKey && d.source !== source) cb();
  };
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}
