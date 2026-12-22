/**
 * Refreshes the scores in src/lib/shape-books.json: the well-known novels
 * "Draw your shape" uses for its examples, covers and first suggestions.
 * The list itself is hand-picked; only scores, titles and authors are re-read.
 * Books that lost their page, or are on the do-not-suggest list, drop out.
 *
 *   VITE_SUPABASE_URL=… VITE_SUPABASE_PUBLISHABLE_KEY=… node scripts/shape-books.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";

const FILE = new URL("../src/lib/shape-books.json", import.meta.url);
const AXES = [
  "interiority", "plot_density", "time_linearity", "scale", "realism", "tonal_register", "prose_density",
  "moral_ambiguity", "character_vs_plot", "political_charge", "formal_experimentation", "ending_openness",
];
const { VITE_SUPABASE_URL: base, VITE_SUPABASE_PUBLISHABLE_KEY: key } = process.env;
if (!base || !key) throw new Error("Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY");

const old = JSON.parse(readFileSync(FILE, "utf8"));
const query = new URLSearchParams({
  select: "slug,title,author,kind:analysis->>bookType,axes:analysis->dna->axes",
  is_validated: "eq.true",
  discovery_blocked: "is.false",
  slug: `in.(${old.map((b) => b[0]).join(",")})`,
});
const res = await fetch(`${base}/rest/v1/novel_analyses?${query}`, { headers: { apikey: key } });
if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
const live = new Map((await res.json()).map((r) => [r.slug, r]));

const next = [];
for (const [slug, title, author] of old) {
  const row = live.get(slug);
  const score = new Map((row?.axes ?? []).map((a) => [a.id, a.score]));
  if (!row || row.kind === "nonfiction" || !AXES.every((id) => Number.isFinite(score.get(id)))) {
    console.log("dropped:", title);
    continue;
  }
  next.push([slug, title, row.author || author, AXES.map((id) => Math.round(score.get(id)))]);
}
writeFileSync(FILE, `[\n${next.map((b) => `  ${JSON.stringify(b)}`).join(",\n")}\n]\n`);
const changed = next.filter((b) => JSON.stringify(b) !== JSON.stringify(old.find((o) => o[0] === b[0]))).length;
console.log(`${next.length} books, ${changed} changed`);
