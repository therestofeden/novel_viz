import rows from "./shape-books.json";

/**
 * Well-known novels with their twelve scores, best known first. "Draw your
 * shape" takes its examples, its covers and its suggestions from here, so it
 * needs no server and no AI. Refresh the scores with scripts/shape-books.mjs.
 * About 6 KB zipped: import it only from code that loads on demand.
 */
export interface ShapeBook {
  slug: string;
  title: string;
  author: string;
  /** canonical order, 0-100 */
  scores: number[];
}

export const SHAPE_BOOKS: ShapeBook[] = (rows as Array<[string, string, string, number[]]>).map(
  ([slug, title, author, scores]) => ({ slug, title, author, scores }),
);
