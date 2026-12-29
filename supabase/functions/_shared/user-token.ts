// Which bearer tokens are worth sending to Supabase Auth.
//
// 2026-12-29 (daily_backend): signed-out browsers send the public anon /
// publishable key as their bearer token. track-event and submit-feedback
// passed it to auth.getUser(), which made a network call to Auth that could
// only ever answer 403 (21 of them in 24 h, one per signed-out batch).
//
// This is a cheap pre-filter, NOT verification: the signature is not checked
// here. Anything returned must still go through auth.getUser() before its
// user id is trusted.

/** The bearer token if it looks like a signed-in user's JWT, else null. */
export function userTokenCandidate(authorization: string | null | undefined): string | null {
  const token = (authorization ?? "").replace(/^Bearer\s+/i, "").trim();
  const parts = token.split(".");
  if (parts.length !== 3) return null; // sb_publishable_..., empty, junk
  try {
    const b64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const claims = JSON.parse(atob(b64.padEnd(Math.ceil(b64.length / 4) * 4, "=")));
    // User tokens always carry the user id in `sub`; the project keys do not.
    return typeof claims?.sub === "string" && claims.sub ? token : null;
  } catch {
    return null;
  }
}
