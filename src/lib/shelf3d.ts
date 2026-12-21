import type { NovelAnalysis } from "@/lib/novel-types";
import { glyphAxes, hasEnoughDna, hashKey, normaliseTitle } from "@/lib/dna-glyph";
import { cn } from "@/lib/utils";

/**
 * The 3D shelf (2026-12-01): pure helpers behind <Shelf3D>.
 *
 * Design source: the "NovelViz 3D shelf" prototype Stefano approved on
 * 2026-12-01, modelled on hft.md/quant-books. It is plain CSS 3D (no WebGL):
 * each book is a box of three faces (spine, front cover, top) and the book
 * nearest the centre turns 90 degrees to show its cover.
 *
 * Everything here is pure so the ordering and the layout maths can be tested
 * without a browser.
 */

export type ShelfStatus = "want" | "reading" | "finished";
export type ArrangeMode = "recent" | "author" | "shape";

export interface Shelf3DBook {
  /** stable key, e.g. the shelf_books id or cache_key */
  key: string;
  title: string;
  author: string;
  status: ShelfStatus;
  rating: number | null;
  /** slim, glyph-only analysis (see glyphSource); null when never analysed */
  glyph: NovelAnalysis | null;
  /** larger = more recent; drives "Recently added" */
  recency: number;
}

/**
 * novel_analyses columns the shelf needs: slug, book type and DNA only, via
 * PostgREST JSON paths, never the full analysis payload. Typed as plain
 * string on purpose: the literal makes supabase-js's select parser recurse
 * too deep (TS2589).
 */
export const GLYPH_SELECT: string = "cache_key, slug, kind:analysis->>bookType, dna:analysis->dna";

/** Glyph-ready analysis, or null when there is too little DNA to draw one. */
export function shelfGlyph(b: { glyph: NovelAnalysis | null }): NovelAnalysis | null {
  return b.glyph && hasEnoughDna(glyphAxes(b.glyph)) ? b.glyph : null;
}

/**
 * The shared glyph with this shelf row's title on it. A book's colour comes
 * from its title, and /shelf drew every book with a blank one, so the whole
 * library came out in two reds (2026-12-01 to 2026-12-21). The row's own title
 * is what the home shelf uses too, so a book has the same colour on both.
 */
export function titledGlyph(glyph: NovelAnalysis | null | undefined, title: string): NovelAnalysis | null {
  return glyph ? { ...glyph, title } : null;
}

/** Square-cornered toggle used by the shelf's controls (filters + arrange). */
export function shelfToggleClass(active: boolean): string {
  return cn(
    "inline-flex h-9 items-center gap-1.5 whitespace-nowrap border px-3 text-sm transition-colors",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    active
      ? "border-foreground bg-foreground text-background"
      : "border-foreground/60 text-foreground hover:border-foreground hover:bg-foreground/[0.05]",
  );
}

// ─── Ordering ────────────────────────────────────────────────────────────────

/** Last word of the first author, so "Kazuo Ishiguro" files under I. */
export function authorSortKey(author: string): string {
  const first = (author || "").split(/,|&| and /i)[0].replace(/\bet al\.?/i, "").trim();
  const words = first.split(/\s+/).filter(Boolean);
  return (words[words.length - 1] ?? "").toLowerCase();
}

function scoresOf(b: Shelf3DBook): Array<number | null> | null {
  if (!b.glyph) return null;
  const axes = glyphAxes(b.glyph);
  return hasEnoughDna(axes) ? axes.map((a) => a.score) : null;
}

/** Mean squared gap over the axes both books measured; Infinity if too few. */
export function shapeDistance(a: Array<number | null>, b: Array<number | null>): number {
  let sum = 0;
  let n = 0;
  for (let i = 0; i < 12; i++) {
    const x = a[i];
    const y = b[i];
    if (x === null || y === null || x === undefined || y === undefined) continue;
    sum += (x - y) ** 2;
    n += 1;
  }
  return n >= 6 ? sum / n : Infinity;
}

/**
 * "Shape": books with similar DNA stand next to each other. Starts from the
 * book closest to the group's average shape, then always steps to the nearest
 * book not yet placed. Fiction and non-fiction are measured on different
 * twelve axes, so they are chained separately (fiction first); books without
 * enough DNA keep their recent order at the end.
 */
function chainByShape(group: Array<{ b: Shelf3DBook; s: Array<number | null> }>): Shelf3DBook[] {
  if (group.length === 0) return [];
  const avg = Array.from({ length: 12 }, (_, i) => {
    const vals = group.map((g) => g.s[i]).filter((v): v is number => typeof v === "number");
    return vals.length ? vals.reduce((x, y) => x + y, 0) / vals.length : null;
  });
  const left = [...group];
  let at = left.reduce((best, g, i) => (shapeDistance(g.s, avg) < shapeDistance(left[best].s, avg) ? i : best), 0);
  const out: Shelf3DBook[] = [];
  let cur = left.splice(at, 1)[0];
  out.push(cur.b);
  while (left.length) {
    at = 0;
    let best = Infinity;
    for (let i = 0; i < left.length; i++) {
      const d = shapeDistance(cur.s, left[i].s);
      if (d < best) {
        best = d;
        at = i;
      }
    }
    cur = left.splice(at, 1)[0];
    out.push(cur.b);
  }
  return out;
}

export function arrangeBooks(books: Shelf3DBook[], mode: ArrangeMode): Shelf3DBook[] {
  const recent = [...books].sort((a, b) => b.recency - a.recency);
  if (mode === "recent") return recent;
  if (mode === "author") {
    return recent.sort(
      (a, b) =>
        authorSortKey(a.author).localeCompare(authorSortKey(b.author), undefined, { sensitivity: "base" }) ||
        a.title.localeCompare(b.title, undefined, { sensitivity: "base" }),
    );
  }
  const fiction: Array<{ b: Shelf3DBook; s: Array<number | null> }> = [];
  const nonfiction: Array<{ b: Shelf3DBook; s: Array<number | null> }> = [];
  const rest: Shelf3DBook[] = [];
  for (const b of recent) {
    const s = scoresOf(b);
    if (!s) rest.push(b);
    else if (b.glyph?.bookType === "nonfiction") nonfiction.push({ b, s });
    else fiction.push({ b, s });
  }
  return [...chainByShape(fiction), ...chainByShape(nonfiction), ...rest];
}

// ─── Geometry ────────────────────────────────────────────────────────────────

export interface ShelfDims {
  compact: boolean;
  /** tallest book, px */
  H: number;
  wMin: number;
  wMax: number;
  /** book depth = the front cover's width when a book turns, px */
  D: number;
  gap: number;
  /** how far the open book lifts and comes forward */
  lift: number;
  forward: number;
  /** extra space either side of the open book */
  margin: number;
  /** shelf board height */
  plank: number;
}

export function shelfDims(containerWidth: number): ShelfDims {
  const compact = containerWidth < 640;
  const H = compact ? 224 : 300;
  return {
    compact,
    H,
    wMin: compact ? 27 : 36,
    wMax: compact ? 38 : 52,
    D: Math.round(H * 0.68),
    gap: compact ? 2 : 3,
    lift: compact ? 6 : 10,
    forward: compact ? 40 : 70,
    margin: compact ? 10 : 22,
    plank: compact ? 14 : 18,
  };
}

/**
 * Spine width and height for a book, as fractions 0..1. Placeholder until
 * page counts are stored: derived from the title so it never changes between
 * visits and varies along the shelf.
 */
export function spineSize(title: string, dims: ShelfDims): { w: number; h: number } {
  const h = hashKey(normaliseTitle(title) || title);
  return {
    w: Math.round(dims.wMin + ((h % 5) / 4) * (dims.wMax - dims.wMin)),
    h: Math.round(dims.H * (0.84 + (((h >>> 7) % 9) / 8) * 0.16)),
  };
}

/** How open book i is at scroll position pos: 1 at the centre, 0 one step away. */
export function openness(i: number, pos: number, reduce = false): number {
  if (reduce) return i === Math.round(pos) ? 1 : 0;
  const t = Math.max(0, 1 - Math.abs(i - pos));
  return t * t * (3 - 2 * t);
}

/**
 * Centre x of every book, relative to the shelf's focus point (0 = the middle
 * of the stage). pos is a fractional index; the open book widens from its
 * spine width to D so its neighbours slide apart. `end` is where the last
 * book's right edge sits, for placing the empty slots after it.
 */
export function shelfLayout(
  widths: number[],
  pos: number,
  dims: Pick<ShelfDims, "D" | "gap" | "margin">,
  reduce = false,
): { centers: number[]; open: number[]; end: number } {
  const n = widths.length;
  if (n === 0) return { centers: [], open: [], end: 0 };
  const { D, gap, margin } = dims;
  const open = widths.map((_, i) => openness(i, pos, reduce));
  const ext = widths.map((w, i) => w + open[i] * (D - w) + open[i] * margin * 2);
  const start = [0];
  for (let i = 1; i <= n; i++) start[i] = start[i - 1] + ext[i - 1] + gap;
  const k = Math.min(n - 1, Math.max(0, Math.floor(pos)));
  const f = Math.min(1, Math.max(0, pos - k));
  let anchor = start[k] + ext[k] / 2 + (k < n - 1 ? f * (ext[k] / 2 + gap + ext[k + 1] / 2) : 0);
  // rubber band past either end while dragging
  if (pos < 0) anchor += pos * (widths[0] + gap);
  if (pos > n - 1) anchor += (pos - (n - 1)) * (widths[n - 1] + gap);
  return {
    centers: ext.map((e, i) => start[i] + e / 2 - anchor),
    open,
    end: start[n] - anchor,
  };
}
