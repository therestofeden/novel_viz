// 2026-12-21: Anti-Shelf picks now stay put until the reader asks for new
// ones, so a saved list can name a book the reader has shelved since. The page
// is "Books you haven't read yet": drop those when the list is read back.
type Titled = { title?: unknown; author?: unknown };

const norm = (s: unknown) =>
  String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const surname = (author: unknown) => norm(String(author ?? "").replace(/\(.*?\)/g, "")).split(" ").pop() ?? "";

export function withoutShelved<P>(payload: P, shelf: Titled[]): P {
  const recs = (payload as { recommendations?: unknown } | null)?.recommendations;
  if (!Array.isArray(recs)) return payload;
  const authorsByTitle = new Map<string, Set<string>>();
  for (const b of shelf) {
    const t = norm(b.title);
    if (!t) continue;
    if (!authorsByTitle.has(t)) authorsByTitle.set(t, new Set());
    authorsByTitle.get(t)!.add(surname(b.author));
  }
  const kept = recs.filter((r: Titled) => {
    const authors = authorsByTitle.get(norm(r?.title));
    if (!authors) return true;
    // Same title by someone else is a different book; no author on either side counts as a match.
    const s = surname(r?.author);
    return !(authors.has(s) || authors.has("") || s === "");
  });
  return { ...payload, recommendations: kept };
}
