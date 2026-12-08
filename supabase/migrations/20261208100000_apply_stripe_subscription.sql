-- 2026-12-08 (daily_backend): atomic, ordered membership writes from stripe-webhook.
--
-- Before: stripe-webhook read the row, decided in TypeScript, then upserted.
-- Two deliveries for one reader (e.g. subscription.updated and .deleted a few
-- ms apart, or a Stripe retry overlapping the original) could interleave:
--   A fetches sub from Stripe (active) ... B fetches (canceled), B writes canceled,
--   A writes active  ->  a cancelled reader keeps access, and no later event fixes it.
-- After: each delivery records when it fetched the subscription from Stripe
-- (p_fetched_at). The row stores the newest fetch it has applied; an older
-- fetch of the same subscription is dropped as 'stale'. The duplicate-
-- subscription rule (was shouldApplySubscription) runs under the same row
-- lock, so read-decide-write is one atomic step.

ALTER TABLE public.memberships ADD COLUMN IF NOT EXISTS stripe_synced_at timestamptz;

CREATE OR REPLACE FUNCTION public.apply_stripe_subscription(
  p_user_id uuid,
  p_fetched_at timestamptz,
  p_customer_id text,
  p_subscription_id text,
  p_status text,
  p_price_id text,
  p_current_period_end timestamptz,
  p_cancel_at_period_end boolean
) RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  cur record;
  entitling constant text[] := ARRAY['active', 'trialing', 'past_due'];
BEGIN
  IF p_user_id IS NULL OR p_subscription_id IS NULL OR p_status IS NULL OR p_fetched_at IS NULL THEN
    RAISE EXCEPTION 'apply_stripe_subscription: missing argument';
  END IF;

  -- Make sure a row exists, then lock it for the decision.
  INSERT INTO public.memberships (user_id) VALUES (p_user_id) ON CONFLICT (user_id) DO NOTHING;
  SELECT m.stripe_subscription_id, m.status, m.stripe_synced_at
    INTO cur
    FROM public.memberships m
   WHERE m.user_id = p_user_id
   FOR UPDATE;

  -- Same subscription, older view of it: a newer delivery already won.
  IF cur.stripe_subscription_id = p_subscription_id
     AND cur.stripe_synced_at IS NOT NULL
     AND cur.stripe_synced_at > p_fetched_at THEN
    RETURN 'stale';
  END IF;

  -- A dead duplicate subscription never replaces a live, different one.
  IF cur.stripe_subscription_id IS NOT NULL
     AND cur.stripe_subscription_id <> p_subscription_id
     AND NOT (p_status = ANY (entitling))
     AND coalesce(cur.status, '') = ANY (entitling) THEN
    RETURN 'duplicate';
  END IF;

  UPDATE public.memberships SET
    stripe_customer_id     = coalesce(p_customer_id, stripe_customer_id),
    stripe_subscription_id = p_subscription_id,
    status                 = p_status,
    price_id               = p_price_id,
    current_period_end     = p_current_period_end,
    cancel_at_period_end   = coalesce(p_cancel_at_period_end, false),
    stripe_synced_at       = p_fetched_at,
    updated_at             = now()
  WHERE user_id = p_user_id;
  RETURN 'applied';
END;
$$;

REVOKE ALL ON FUNCTION public.apply_stripe_subscription(uuid, timestamptz, text, text, text, text, timestamptz, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.apply_stripe_subscription(uuid, timestamptz, text, text, text, text, timestamptz, boolean) TO service_role;
