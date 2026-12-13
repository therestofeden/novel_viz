-- Defence in depth: these tables are server-only (edge functions use the
-- service role; the constellation RPC is SECURITY DEFINER). RLS is already
-- deny-all, but anon/authenticated still held SELECT, so a single bad policy
-- or an RLS disable would expose the abuse-tracking hashes, Gemini spend and
-- circuit state over PostgREST. Remove the grant so the table isn't even
-- reachable from the client roles.
revoke all on table public.canon_books          from anon, authenticated;
revoke all on table public.gemini_daily_spend   from anon, authenticated;
revoke all on table public.gemini_model_circuit from anon, authenticated;
revoke all on table public.rate_limit_events    from anon, authenticated;
