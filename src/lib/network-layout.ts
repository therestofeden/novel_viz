/**
 * Label-aware spacing for the character map (design review 2026-12-21).
 *
 * The force layout only knew about circles, so on busy maps a neighbour's
 * circle sat on top of a name ("José Arcadio Buendía" was half hidden). This
 * treats every character as a box: circle plus the name under it.
 */

export interface MapBox {
  x: number;
  y: number;
  /** circle radius */
  r: number;
  /** name, already broken into lines */
  lines: string[];
}

export interface LabelMetrics {
  fontSize: number;
  lineHeight: number;
  /** average glyph width as a share of the font size (Space Grotesk 600 ≈ 0.58) */
  charWidth: number;
}

const GAP = 7;
export const LABEL_OFFSET = 5; // circle edge to the top of the name

export function boxOf(n: MapBox, m: LabelMetrics) {
  const textW = Math.max(0, ...n.lines.map((l) => l.length)) * m.fontSize * m.charWidth;
  const half = Math.max(n.r, textW / 2) + GAP / 2;
  return {
    left: n.x - half,
    right: n.x + half,
    top: n.y - n.r - GAP / 2,
    bottom: n.y + n.r + LABEL_OFFSET + n.lines.length * m.lineHeight + GAP / 2,
  };
}

/** Push overlapping boxes apart along the shorter way out, inside the canvas. Mutates and returns `nodes`. */
export function separate<T extends MapBox>(nodes: T[], m: LabelMetrics, width: number, height: number, rounds = 400): T[] {
  const clamp = (n: T) => {
    const b = boxOf(n, m);
    if (b.left < 0) n.x -= b.left;
    if (b.right > width) n.x -= b.right - width;
    if (b.top < 0) n.y -= b.top;
    if (b.bottom > height) n.y -= b.bottom - height;
  };
  nodes.forEach(clamp);
  for (let it = 0; it < rounds; it++) {
    let moved = false;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i];
        const b = nodes[j];
        const A = boxOf(a, m);
        const B = boxOf(b, m);
        const ox = Math.min(A.right, B.right) - Math.max(A.left, B.left);
        const oy = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top);
        if (ox <= 0.01 || oy <= 0.01) continue;
        moved = true;
        // A box against the edge can't give way, so after a while try the other axis.
        const alongX = it < rounds * 0.6 ? ox < oy : (it + i + j) % 2 === 0;
        if (alongX) {
          const s = (a.x <= b.x ? -1 : 1) * (ox / 2 + 0.2);
          a.x += s;
          b.x -= s;
        } else {
          const s = (a.y <= b.y ? -1 : 1) * (oy / 2 + 0.2);
          a.y += s;
          b.y -= s;
        }
        clamp(a);
        clamp(b);
      }
    }
    if (!moved) break;
  }
  return nodes;
}

/** Stretch a settled layout to use the whole canvas. Only ever moves people apart. Mutates and returns `nodes`. */
export function spread<T extends MapBox>(nodes: T[], m: LabelMetrics, width: number, height: number, max = 1.7): T[] {
  if (nodes.length < 2) return nodes;
  const boxes = nodes.map((n) => boxOf(n, m));
  const xs = nodes.map((n) => n.x);
  const ys = nodes.map((n) => n.y);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const left = Math.max(...boxes.map((b, i) => nodes[i].x - b.left));
  const top = Math.max(...boxes.map((b, i) => nodes[i].y - b.top));
  const bottom = Math.max(...boxes.map((b, i) => b.bottom - nodes[i].y));
  const sx = Math.max(1, Math.min(max, (width - 2 * left) / Math.max(1, x1 - x0)));
  const sy = Math.max(1, Math.min(max, (height - top - bottom) / Math.max(1, y1 - y0)));
  const midX = (x0 + x1) / 2;
  const midY = (y0 + y1) / 2;
  // Centre when it was stretched; a layout that already fills the canvas stays put.
  const cx = sx > 1 ? width / 2 : midX;
  const cy = sy > 1 ? (top + height - bottom) / 2 : midY;
  for (const n of nodes) {
    n.x = cx + (n.x - midX) * sx;
    n.y = cy + (n.y - midY) * sy;
  }
  return nodes;
}

/**
 * The scale and offset that frame just these characters. Early in a book only
 * a few are on the map; without this they sat in a corner of an empty canvas.
 */
export function frame(nodes: MapBox[], m: LabelMetrics, width: number, height: number, maxScale = 1.35) {
  if (nodes.length === 0) return { scale: 1, dx: 0, dy: 0 };
  const boxes = nodes.map((n) => boxOf(n, m));
  const pad = 14;
  const left = Math.min(...boxes.map((b) => b.left)) - pad;
  const right = Math.max(...boxes.map((b) => b.right)) + pad;
  const top = Math.min(...boxes.map((b) => b.top)) - pad;
  const bottom = Math.max(...boxes.map((b) => b.bottom)) + pad;
  const scale = Math.min(maxScale, width / (right - left), height / (bottom - top));
  return {
    scale,
    dx: width / 2 - ((left + right) / 2) * scale,
    dy: height / 2 - ((top + bottom) / 2) * scale,
  };
}

const HONORIFICS = new Set([
  "mr", "mrs", "ms", "miss", "dr", "sir", "lady", "lord", "madame", "mme", "monsieur", "m", "the", "count", "countess",
  "prince", "princess", "king", "queen", "captain", "colonel", "general", "father", "mother", "uncle", "aunt", "don", "dona", "doña", "st", "saint",
]);

/** One or two letters for inside the circle, skipping titles: "Mr. Collins" is C, not MR. */
export function initials(name: string): string {
  const words = name
    .replace(/\(.*?\)/g, " ")
    .split(/[\s-]+/)
    .map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ""))
    .filter(Boolean);
  const meaningful = words.filter((w) => !HONORIFICS.has(w.toLowerCase()));
  const use = (meaningful.length ? meaningful : words).filter((w, i, l) => i === 0 || i === l.length - 1);
  return use
    .slice(0, 2)
    .map((w) => [...w][0].toUpperCase())
    .join("");
}

/** Break a name into short lines so it fits under its circle; nothing is cut off. */
export function nameLines(name: string, max = 14): string[] {
  const lines: string[] = [];
  for (const word of name.trim().split(/\s+/)) {
    const last = lines[lines.length - 1];
    if (last !== undefined && last.length + 1 + word.length <= max) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}
