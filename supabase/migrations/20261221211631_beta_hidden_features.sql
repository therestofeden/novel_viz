-- 2026-12-21 (Stefano): during the beta, features that use a lot of AI calls
-- are hidden from readers. The list lives in app_settings so a feature can be
-- opened again without a deploy:
--   update public.app_settings set value = '["takeaways"]'::jsonb, updated_at = now()
--   where key = 'beta_hidden_features';
-- Names in use: 'takeaways', 'refine'. public.app_admins always see everything.
-- The edge functions ask hidden_features_for() too, so hiding is not only in the UI.
insert into public.app_settings (key, value)
values ('beta_hidden_features', '["takeaways", "refine"]'::jsonb)
on conflict (key) do nothing;

create or replace function public.hidden_features_for(p_user uuid)
returns jsonb
language sql
stable security definer
set search_path to 'public', 'pg_temp'
as $function$
  select case
    when exists (select 1 from public.app_admins a where a.user_id = p_user) then '[]'::jsonb
    else coalesce(
      (select s.value from public.app_settings s
        where s.key = 'beta_hidden_features' and jsonb_typeof(s.value) = 'array'),
      '[]'::jsonb)
  end;
$function$;

revoke all on function public.hidden_features_for(uuid) from public, anon, authenticated;
grant execute on function public.hidden_features_for(uuid) to service_role;

create or replace function public.my_membership()
returns jsonb
language sql
stable security definer
set search_path to 'public', 'pg_temp'
as $function$
  select jsonb_build_object(
    'paywall', public.paywall_enabled(),
    'is_member', public.has_membership((select auth.uid())),
    'is_admin', exists (select 1 from public.app_admins a where a.user_id = (select auth.uid())),
    'status', m.status,
    'current_period_end', m.current_period_end,
    'cancel_at_period_end', coalesce(m.cancel_at_period_end, false),
    'has_billing', m.stripe_customer_id is not null,
    'hidden_features', public.hidden_features_for((select auth.uid()))
  )
  from (select 1) one
  left join public.memberships m on m.user_id = (select auth.uid());
$function$;
