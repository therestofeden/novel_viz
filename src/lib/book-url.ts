// Book addresses a person can read (beta feedback, 2026-12-28).

/**
 * A title as a query value: spaces become "+" and accents, commas and colons
 * stay as typed. Only characters that would change the URL's meaning are
 * escaped. URLSearchParams reads it back exactly.
 */
export function readableParam(value: string): string {
  return value.replace(/[%&#+\\"<>`\s]/g, (c) => (c === " " ? "+" : encodeURIComponent(c)));
}

/**
 * Once a book is mapped, show its own address (/book/its-title) in place of
 * /?book=…. Browsers always print an apostrophe in a query as %27, so this is
 * the only fully clean form. The address bar alone changes: the reader stays on
 * the page, and a refresh or a copied link opens the book's page.
 */
export function showBookUrl(slug: string): void {
  if (!/^[a-z0-9-]+$/.test(slug)) return;
  window.history.replaceState(window.history.state, "", `/book/${slug}`);
}
