import { normTitle } from "@/lib/dna-similarity";
import { DNA_AXIS_IDS, type DnaAxisId } from "@/lib/novel-types";
import { SHAPE_BOOKS, type ShapeBook } from "@/lib/shape-books";

/**
 * "Draw your shape" (2026-12-22): a reader sets what they like, quality by
 * quality, and gets a shape, a sentence and three books. No AI anywhere.
 *
 * An answer is a place on a slider, 0-100. The slider runs through the books
 * we have, from the lowest to the highest, so its middle is the middle book
 * and not a score of 50. Everything here is pure; storage is in shape-store.ts.
 */
export type Answers = Partial<Record<DnaAxisId, number>>;
/** Twelve scores in canonical order; null where we know nothing. */
export type Taste = Array<number | null>;

export interface Quality {
  id: DnaAxisId;
  name: string;
  ask: string;
  low: string;
  high: string;
  /** how a suggestion says "it is close on this" */
  why: string;
}

const Q = (id: DnaAxisId, name: string, ask: string, low: string, high: string, why: string): Quality => ({ id, name, ask, low, high, why });

/** Clockwise from the top of the glyph. */
export const QUALITIES: Quality[] = [
  Q("interiority", "Outside or inside", "Do you want to watch what people do, or live in their heads?", "What they do", "What they think", "inner life"),
  Q("plot_density", "Quiet or busy", "How much should happen?", "Very little", "Something, always", "pace"),
  Q("time_linearity", "Jumpy or straight", "Should the story run in order, or jump around in time?", "Jumps around", "Straight through", "time"),
  Q("scale", "Small or vast", "One room, or a whole century?", "One room, one day", "Continents, generations", "scale"),
  Q("realism", "Strange or real", "Should it obey the rules of our world?", "Dreamlike", "True to life", "realism"),
  Q("tonal_register", "Dark or light", "What mood do you like a book to leave you in?", "Bleak", "Joyful", "mood"),
  Q("prose_density", "Plain or rich", "Short, clean sentences, or long and lush ones?", "Plain", "Lavish", "prose"),
  Q("moral_ambiguity", "Clear or grey", "Do you want to know who is right?", "Good and evil", "You decide", "moral grey"),
  Q("character_vs_plot", "Story or people", "What keeps you reading?", "What happens", "Who it happens to", "character"),
  Q("political_charge", "Private or political", "How much should it argue with the world?", "Not at all", "Loudly", "politics"),
  Q("formal_experimentation", "Classic or playful", "Told the usual way, or breaking the rules?", "The usual way", "Breaks the rules", "form"),
  Q("ending_openness", "Closed or open", "Should the ending tie everything up?", "All tied up", "Left open", "ending"),
];

/**
 * The five that are asked. Tested on 393 novels: together they say more about
 * which books are close than any other five. The other seven are optional.
 */
export const QUESTIONS: DnaAxisId[] = ["tonal_register", "character_vs_plot", "realism", "scale", "time_linearity"];

const indexOf = (id: DnaAxisId) => DNA_AXIS_IDS.indexOf(id);
export const countAnswers = (answers: Answers) => Object.keys(answers).length;

// ─── The slider ──────────────────────────────────────────────────────────────

const sorted = new Map<number, number[]>();
function scoresOn(axis: number): number[] {
  let s = sorted.get(axis);
  if (!s) sorted.set(axis, (s = SHAPE_BOOKS.map((b) => b.scores[axis]).sort((a, b) => a - b)));
  return s;
}

/** The score at a place on the slider. */
export function scoreAt(axis: number, place: number): number {
  const s = scoresOn(axis);
  const x = (Math.max(0, Math.min(100, place)) / 100) * (s.length - 1);
  const a = Math.floor(x);
  return s[a] + (s[Math.ceil(x)] - s[a]) * (x - a);
}

/** Where a score sits on the slider. */
export function placeOf(axis: number, score: number): number {
  const s = scoresOn(axis);
  return (100 * s.filter((x) => x < score).length + 50 * s.filter((x) => x === score).length) / s.length;
}

/** Two well-known books near a place. None for the ending: that would give it away. */
export function booksNear(id: DnaAxisId, place: number, count = 2): ShapeBook[] {
  if (id === "ending_openness") return [];
  const axis = indexOf(id);
  const v = scoreAt(axis, place);
  return SHAPE_BOOKS.filter((b) => Math.abs(b.scores[axis] - v) <= 7).slice(0, count);
}

/** The question after this one; null when it's time to show the shape. */
export function nextQuestion(at: DnaAxisId, answers: Answers): DnaAxisId | null {
  const k = QUESTIONS.indexOf(at);
  if (k >= 0) return QUESTIONS[k + 1] ?? null;
  return QUESTIONS.find((id) => !(id in answers)) ?? null;
}

// ─── From answers and books to a taste ───────────────────────────────────────

export function saidScores(answers: Answers): Taste {
  return DNA_AXIS_IDS.map((id, i) => (typeof answers[id] === "number" ? scoreAt(i, answers[id]!) : null));
}

export interface ReadBook {
  scores: Taste;
  /** 0-10, when they rated it */
  rating?: number | null;
}

const usable = (b: ReadBook) => b.scores.filter((s) => typeof s === "number").length >= 6;
/** A 10 counts five times as much as a 6 or less. Not rated counts like an 8. */
const weight = (b: ReadBook) => (typeof b.rating === "number" ? Math.max(1, b.rating - 5) : 3);

/** The books' average, higher ratings counting for more; null without books. */
export function averageOf(books: ReadBook[]): Taste | null {
  const known = books.filter(usable);
  if (known.length === 0) return null;
  return DNA_AXIS_IDS.map((_, i) => {
    const on = known.filter((b) => typeof b.scores[i] === "number");
    const sum = on.reduce((t, b) => t + weight(b), 0);
    return sum ? on.reduce((t, b) => t + weight(b) * (b.scores[i] as number), 0) / sum : null;
  });
}

/**
 * What they said counts like one and a half books. In the test, that beat
 * dropping the answers after three books, and beat either of the two alone.
 */
const SAID_COUNTS_AS = 1.5;

export function tasteFrom(answers: Answers, books: ReadBook[]): Taste {
  const said = saidScores(answers);
  const read = averageOf(books);
  if (!read) return said;
  const share = SAID_COUNTS_AS / (SAID_COUNTS_AS + books.filter(usable).length);
  return said.map((s, i) => (s === null ? read[i] : read[i] === null ? s : s * share + (read[i] as number) * (1 - share)));
}

// ─── Suggestions ─────────────────────────────────────────────────────────────

export interface Match {
  book: ShapeBook;
  why: string;
}

/** The closest books, one per writer, leaving out titles they already have. */
export function findMatches(taste: Taste, haveTitles: string[] = [], count = 3): Match[] {
  const known = taste.flatMap((t, i) => (t === null ? [] : [i]));
  if (known.length === 0) return [];
  const have = new Set(haveTitles.map(normTitle));
  const gap = (b: ShapeBook, i: number) => Math.abs(b.scores[i] - (taste[i] as number));
  const near = SHAPE_BOOKS.map((book, rank) => ({ book, rank, d: known.reduce((t, i) => t + gap(book, i) ** 2, 0) }))
    .filter((x) => !have.has(normTitle(x.book.title)))
    .sort((x, y) => x.d - y.d || x.rank - y.rank);
  const out: Match[] = [];
  for (const { book } of near) {
    if (out.some((m) => m.book.author === book.author)) continue;
    const close = [...known].sort((i, j) => gap(book, i) - gap(book, j) || i - j).slice(0, 2);
    out.push({ book, why: `Closest on ${close.map((i) => QUALITIES[i].why).join(" and ")}` });
    if (out.length === count) break;
  }
  return out;
}

// ─── Words ───────────────────────────────────────────────────────────────────

type Side = -1 | 0 | 1;
/** From which score a book is plainly at one end, for the five we put into words. */
const PLAIN: Partial<Record<DnaAxisId, [number, number]>> = {
  tonal_register: [30, 50],
  character_vs_plot: [52, 78],
  realism: [40, 75],
  scale: [35, 65],
  time_linearity: [45, 80],
};

const saidSide = (answers: Answers, id: DnaAxisId): Side => {
  const p = answers[id];
  return typeof p !== "number" ? 0 : p < 36 ? -1 : p > 64 ? 1 : 0;
};
const readSide = (avg: Taste, id: DnaAxisId): Side => {
  const v = avg[indexOf(id)];
  const plain = PLAIN[id];
  return typeof v !== "number" || !plain ? 0 : v <= plain[0] ? -1 : v >= plain[1] ? 1 : 0;
};

/** "You like light, small books that put people first."; null when nothing stands out. */
function words(side: (id: DnaAxisId) => Side): string | null {
  const pick = (id: DnaAxisId, low: string, high: string) => (side(id) < 0 ? [low] : side(id) > 0 ? [high] : []);
  const kind = [
    ...pick("tonal_register", "dark", "light"),
    ...pick("scale", "small", "sweeping"),
    ...pick("realism", "strange", "realistic"),
  ];
  const how = [
    ...pick("character_vs_plot", "put the story first", "put people first"),
    ...pick("time_linearity", "jump around in time", "run straight through"),
  ];
  if (!kind.length && !how.length) return null;
  return `You like ${kind.length ? `${kind.join(", ")} ` : ""}books${how.length ? ` that ${how.join(" and ")}` : ""}.`;
}

export const sentenceFor = (answers: Answers): string => words((id) => saidSide(answers, id)) ?? "You like a bit of everything.";
export const sentenceForBooks = (avg: Taste): string => words((id) => readSide(avg, id)) ?? "Your books are nothing alike.";

const ENDS: Partial<Record<DnaAxisId, [string, string]>> = {
  tonal_register: ["dark", "light"],
  scale: ["small", "sweeping"],
  realism: ["strange", "realistic"],
  character_vs_plot: ["story-first", "people-first"],
  time_linearity: ["tangled", "straight-ahead"],
};

/** Their answers beside some books: the widest plain gap, or else where the two agree. */
function saidAgainst(answers: Answers, avg: Taste): { said: string; read: string } | null {
  const said = saidScores(answers);
  const both = QUESTIONS.map((id) => ({ id, said: saidSide(answers, id), read: readSide(avg, id) }))
    .filter((x) => x.said !== 0 && x.read !== 0)
    .map((x) => ({ ...x, gap: Math.abs((said[indexOf(x.id)] as number) - (avg[indexOf(x.id)] as number)) }));
  const x = both.filter((b) => b.said !== b.read).sort((a, b) => b.gap - a.gap)[0] ?? both[0];
  if (!x) return null;
  const word = (side: Side) => ENDS[x.id]![side < 0 ? 0 : 1];
  return { said: word(x.said), read: word(x.read) };
}

/** For the library; null when answers and books say nothing plain about each other. */
export function whatTheyFinish(answers: Answers, avg: Taste): string | null {
  const x = saidAgainst(answers, avg);
  if (!x) return null;
  return x.said === x.read
    ? `You said you like ${x.said} books, and that is what you finish.`
    : `You said you like ${x.said} books. You keep finishing ${x.read} ones.`;
}

/** For the result while drawing: the answers, the loved books, or the gap between them. */
export function sentenceForDrawing(answers: Answers, loved: ReadBook[]): string {
  const avg = averageOf(loved);
  if (!avg) return sentenceFor(answers);
  if (countAnswers(answers) === 0) return sentenceForBooks(avg);
  const x = saidAgainst(answers, avg);
  return x && x.said !== x.read
    ? `You said you like ${x.said} books. The ones you loved are ${x.read}.`
    : (words((id) => saidSide(answers, id)) ?? sentenceForBooks(avg));
}
