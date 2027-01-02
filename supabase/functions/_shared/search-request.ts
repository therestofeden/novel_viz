// Reads a book search from the request, and keeps it out of our logs.
//
// 2027-01-02 (daily_backend): the query used to travel in the URL (?q=...).
// Supabase's gateway logs every full URL next to the caller's IP address and
// city, so each search, and each half-typed one, was stored with who made it,
// while search_cache deliberately stores only a hash. The page now POSTs the
// query in the body, which the gateway does not log. It is sent as text/plain,
// so the browser still makes no CORS preflight.
//
// GET ?q= keeps working for tabs opened before the change and for keep-warm.
import { readJsonBodyBounded } from "./body-limit.ts";

// 200 characters of query is at most 1,200 bytes even fully \u-escaped.
export const MAX_SEARCH_BODY_BYTES = 4096;

export type SearchInput = { q: string; limit: number };

/** Throws PayloadTooLargeError or SyntaxError for a bad POST body. */
export async function readSearchInput(req: Request): Promise<SearchInput> {
  let q: unknown;
  let limit: unknown;
  if (req.method === "POST") {
    const body = await readJsonBodyBounded(req, MAX_SEARCH_BODY_BYTES);
    if (body && typeof body === "object") ({ q, limit } = body as Record<string, unknown>);
  } else {
    const params = new URL(req.url).searchParams;
    q = params.get("q");
    limit = params.get("limit");
  }
  // 2026-11-03: a non-numeric limit used to become NaN, and slice(0, NaN)
  // silently returned nothing. Not finite -> 6; otherwise floored into 1..10.
  const n = limit === null || limit === undefined ? 6 : Number(limit);
  return {
    q: typeof q === "string" ? q.trim() : "",
    limit: Math.min(10, Math.max(1, Number.isFinite(n) ? Math.floor(n) : 6)),
  };
}

/** Error text for the logs. fetch() errors quote the full URL, query included. */
export function errorForLog(e: unknown): string {
  return String(e).replace(/(https?:\/\/[^\s?)]+)\?[^\s)]*/g, "$1?[redacted]").slice(0, 300);
}
