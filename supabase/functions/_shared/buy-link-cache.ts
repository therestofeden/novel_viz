// Cache policy for resolve-buy-link responses.
//
// The response body depends on the reader's country. When the caller pins the
// country (?country=XX / body.country), the URL fully determines the body, so
// a shared cache may keep it for a day. When the country is detected from
// request headers (CF-IPCountry, X-Vercel-IP-Country, X-Country-Code,
// Accept-Language), the URL does NOT determine the body: a shared cache keyed
// on URL alone would serve one country's shop links (and affiliate tags) to
// readers in another country. Those responses are `private` and carry a Vary
// on every header that decides the country, so even the browser cache
// re-resolves when a reader travels or changes language.

export const GEO_VARY_HEADERS = [
  "Origin",
  "CF-IPCountry",
  "X-Vercel-IP-Country",
  "X-Country-Code",
  "Accept-Language",
] as const;

export function buyLinkCacheHeaders(countryPinned: boolean): Record<string, string> {
  if (countryPinned) {
    return { "Cache-Control": "public, max-age=86400", "Vary": "Origin" };
  }
  return { "Cache-Control": "private, max-age=3600", "Vary": GEO_VARY_HEADERS.join(", ") };
}

/** True when the caller supplied a usable 2-letter country override. */
export function isPinnedCountry(override: string | null | undefined): boolean {
  return typeof override === "string" && /^[A-Za-z]{2}$/.test(override.trim());
}
