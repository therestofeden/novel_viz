// Edge-function URL builder that pins execution to the database's region.
//
// 2026-12-17 (daily_backend): Supabase runs an edge function in the region
// nearest the CALLER, but every DB-bound function here makes several
// PostgREST round trips to eu-west-1. Measured on the popular-books memo miss
// (same code, same data): eu-west-1 284 ms, eu-central-1 903 ms, us-west-1
// (where the GitHub keep-warm runner lands) 1.6-2.4 s. One browser->Ireland
// hop is cheaper than N function->Ireland hops, so we pin.
//
// The query parameter (not the x-region header) is used on purpose: it is a
// plain URL change, so it adds no CORS preflight and needs no allow-headers
// change on the functions. Set VITE_SUPABASE_FUNCTION_REGION=auto to go back
// to nearest-region routing (e.g. during a regional outage, since a pinned
// request is NOT re-routed by Supabase).
// Not used for resolve-buy-link: it has no DB dependency and routes by the
// caller's geo headers, so nearest-region is right for it.
const configured = (import.meta.env.VITE_SUPABASE_FUNCTION_REGION as string | undefined)?.trim();
export const FUNCTION_REGION: string | null =
  configured === "auto" ? null : configured || "eu-west-1";

export function functionUrl(name: string, params?: Record<string, string | number>): string {
  const url = new URL(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/${name}`);
  for (const [k, v] of Object.entries(params ?? {})) url.searchParams.set(k, String(v));
  if (FUNCTION_REGION) url.searchParams.set("forceFunctionRegion", FUNCTION_REGION);
  return url.toString();
}

/**
 * Function name for `supabase.functions.invoke()` that pins the call to the
 * DB region. supabase-js builds the URL as `new URL(`${base}/${name}`)`, so a
 * query string in the name survives. We do NOT use invoke's `region` option:
 * it also sends an `x-region` header, which is not in our CORS allow-headers
 * and would fail the browser preflight on every pinned call.
 */
export function pinnedFunction(name: string): string {
  return FUNCTION_REGION
    ? `${name}?forceFunctionRegion=${encodeURIComponent(FUNCTION_REGION)}`
    : name;
}
