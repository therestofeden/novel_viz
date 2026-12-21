// 2026-12-21: features hidden during the beta (app_settings.beta_hidden_features,
// see migration 20261221211631). The app hides them; this keeps a direct call
// from spending on them. Admins are never blocked.
export type BetaFeature = "takeaways" | "refine";

type Rpc = { rpc: (fn: string, args: Record<string, unknown>) => PromiseLike<{ data: unknown; error: unknown }> };

/** true: hidden for this reader. false: open. null: couldn't check, so don't spend. */
export async function betaHidden(
  admin: Rpc, feature: BetaFeature, userId: string | null, timeoutMs = 4000,
): Promise<boolean | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      Promise.resolve(admin.rpc("hidden_features_for", { p_user: userId })).then(({ data, error }) =>
        error || !Array.isArray(data) ? null : data.includes(feature)),
      new Promise<null>((resolve) => { timer = setTimeout(() => resolve(null), timeoutMs); }),
    ]);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** The refusal to send when betaHidden() is not false. */
export function betaHiddenResponse(hidden: true | null, headers: Record<string, string>): Response {
  return new Response(
    JSON.stringify(hidden
      ? { error: "This isn't part of the beta yet.", code: "beta_hidden" }
      : { error: "Something didn't load. Please try again.", code: "beta_check_failed" }),
    { status: hidden ? 403 : 503, headers: { ...headers, "Content-Type": "application/json" } },
  );
}
