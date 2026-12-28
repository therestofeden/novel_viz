// 2026-12-28 (beta feedback): for a book it doesn't know, the model may put
// the literal word "Unknown" in the required title/author fields. That was
// stored as the book's title, and every such book then shared one cache key
// ("v3|unknown||unknown") and one slug ("/book/unknown"), so a second one would
// have opened, and been shelved as, the first.
const PLACEHOLDER_RE =
  /^[\s"'([]*(?:unknown|untitled|unidentified|n\/?a|none|null|undefined|not (?:known|available|confirmed|specified|provided)|unknown (?:title|author|work|book))[\s"')\].]*$/i;

export function isPlaceholderName(s: unknown): boolean {
  return typeof s !== "string" || !s.trim() || PLACEHOLDER_RE.test(s);
}

/** The model's title and author, with placeholders replaced by what the reader asked for. */
export function resolveIdentity(
  model: { title?: unknown; author?: unknown },
  asked: { title: string; author?: string | null },
): { title: string; author: string } {
  const title = isPlaceholderName(model.title) ? asked.title.trim() || "Unknown" : String(model.title).trim();
  const author = isPlaceholderName(model.author) ? asked.author?.trim() || "Unknown" : String(model.author).trim();
  return { title, author };
}
