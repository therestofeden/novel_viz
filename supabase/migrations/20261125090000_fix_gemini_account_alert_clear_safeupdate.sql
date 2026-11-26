-- 2026-11-25 (daily_backend): gemini_account_alert_clear() has never worked.
--
-- Supabase loads pg_safeupdate for PostgREST sessions, which rejects any
-- DELETE without a WHERE clause ("DELETE requires a WHERE clause"). The edge
-- functions call this RPC through PostgREST (service_role), so every clear
-- since 2026-09-29 failed and was only logged as account_alert_clear_error.
--
-- Impact seen in production: a quota_exhausted burst on 2026-11-23 10:19 UTC
-- left one row in gemini_account_alert. Gemini recovered by 10:23 (successful
-- analysis + spend recorded), but the row could never be cleared, so /health
-- has returned 503 "degraded" for 2 days and would have stayed red forever,
-- making the uptime signal useless.
--
-- Fix: an explicit always-true predicate satisfies safeupdate. Signature,
-- SECURITY INVOKER, search_path and grants (service_role only) are unchanged.
create or replace function public.gemini_account_alert_clear()
returns void
language sql
set search_path = public, pg_temp
as $$
  delete from public.gemini_account_alert where true;
$$;

revoke execute on function public.gemini_account_alert_clear() from public, anon, authenticated;
grant execute on function public.gemini_account_alert_clear() to service_role;
