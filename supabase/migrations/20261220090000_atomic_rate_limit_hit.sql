-- 2026-12-20 (daily_backend): atomic rate-limit check-and-record.
--
-- Every edge function did `count_recent_events` (read) and then, separately
-- and fire-and-forget, `INSERT INTO rate_limit_events` (write). That is a
-- check-then-act race: N parallel requests from one IP all read the same
-- count before any of their inserts land, so a burst sails straight past the
-- limit. For analyze-novel / takeaways every bypassed request is a paid
-- Gemini call. It also cost 2-3 PostgREST round trips per request.
--
-- rate_limit_hit() serialises each (route, ip_hash) bucket with a
-- transaction-scoped advisory lock, counts the hour (and optional day)
-- windows, and records the event only if the request is allowed — one
-- round trip, no race. Rejected requests are NOT recorded, so a client being
-- throttled does not keep extending its own lockout.
CREATE OR REPLACE FUNCTION public.rate_limit_hit(
  p_ip_hash     text,
  p_route       text,
  p_is_prefetch boolean,
  p_hour_limit  integer,
  p_day_limit   integer DEFAULT NULL
) RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_hour integer;
  v_day  integer := NULL;
BEGIN
  IF p_ip_hash IS NULL OR p_route IS NULL OR p_hour_limit IS NULL THEN
    RAISE EXCEPTION 'rate_limit_hit: ip_hash, route and hour_limit are required';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended(p_route || '|' || p_ip_hash, 0));

  SELECT count(*) FILTER (WHERE created_at > now() - interval '1 hour'),
         count(*)
    INTO v_hour, v_day
    FROM public.rate_limit_events
   WHERE ip_hash = p_ip_hash
     AND route = p_route
     AND is_prefetch = p_is_prefetch
     AND created_at > now() - CASE WHEN p_day_limit IS NULL
                                   THEN interval '1 hour' ELSE interval '1 day' END;
  IF p_day_limit IS NULL THEN v_day := NULL; END IF;

  IF v_hour >= p_hour_limit THEN
    RETURN jsonb_build_object('allowed', false, 'reason', 'hour', 'hour', v_hour, 'day', v_day);
  END IF;
  IF p_day_limit IS NOT NULL AND v_day >= p_day_limit THEN
    RETURN jsonb_build_object('allowed', false, 'reason', 'day', 'hour', v_hour, 'day', v_day);
  END IF;

  INSERT INTO public.rate_limit_events (ip_hash, route, is_prefetch)
  VALUES (p_ip_hash, p_route, p_is_prefetch);

  RETURN jsonb_build_object('allowed', true, 'reason', null, 'hour', v_hour + 1,
                            'day', v_day + 1);
END;
$$;

REVOKE ALL ON FUNCTION public.rate_limit_hit(text, text, boolean, integer, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rate_limit_hit(text, text, boolean, integer, integer) TO service_role;
