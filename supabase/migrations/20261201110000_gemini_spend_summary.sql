-- 2026-12-01 daily feat: spend summary for the prefetch (warmer) budget.
--
-- On 2026-11-30 the warmer pushed November's Gemini spend past the account's
-- monthly spending cap (AI Studio), and every un-cached book then failed for
-- real readers until the cap reset on 1 Dec. analyze-novel now stops
-- *prefetch* generations (the warmer, hover prefetches) once today's or this
-- month's estimated spend passes PREFETCH_DAILY_BUDGET_USD /
-- PREFETCH_MONTHLY_BUDGET_USD, keeping the rest of the cap for readers.
-- Reader-initiated analyses are unaffected.

create or replace function public.gemini_spend_summary()
 returns table(today_usd numeric, month_usd numeric)
 language sql
 stable security definer
 set search_path to 'public', 'pg_temp'
as $function$
  select
    coalesce(sum(estimated_cost_usd) filter (where day = (now() at time zone 'utc')::date), 0)::numeric,
    coalesce(sum(estimated_cost_usd), 0)::numeric
  from public.gemini_daily_spend
  where day >= date_trunc('month', now() at time zone 'utc')::date;
$function$;

revoke all on function public.gemini_spend_summary() from public, anon, authenticated;
grant execute on function public.gemini_spend_summary() to service_role;
