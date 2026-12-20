-- 2026-12-20 security review (Medium x2).
--
-- 1. Public rating stats counted every shelf_books row. A user can own any
--    number of shelves and the only unique key is (shelf_id, cache_key), so one
--    account could add the same book to 50 shelves at rating 1 and drag the
--    public average down. Now each user counts once (their latest rating).
--
-- 2. The notes paywall trigger was BEFORE UPDATE OF note only. An INSERT
--    carrying a note skipped it. Harmless while app_settings.paywall_enabled is
--    false, but it would have been a free bypass the day the paywall goes on.

create or replace function public.refresh_book_rating_stats(p_cache_key text)
 returns void
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
  v_title   text;
  v_author  text;
  v_counts  jsonb;
  v_total   integer;
  v_avg     numeric(4,2);
begin
  with per_user as (
    select distinct on (user_id) rating
    from public.shelf_books
    where cache_key = p_cache_key and rating is not null
    order by user_id, added_at desc
  )
  select
    coalesce((select jsonb_object_agg(rating::text, cnt)
              from (select rating, count(*) as cnt from per_user group by rating) t), '{}'::jsonb),
    (select count(*) from per_user),
    (select round(avg(rating)::numeric, 2) from per_user)
  into v_counts, v_total, v_avg;

  if v_total = 0 then
    delete from public.book_rating_stats where cache_key = p_cache_key;
    return;
  end if;

  select title, author into v_title, v_author
  from public.shelf_books
  where cache_key = p_cache_key
  order by added_at desc
  limit 1;

  insert into public.book_rating_stats (cache_key, title, author, rating_counts, total_ratings, avg_rating, updated_at)
  values (p_cache_key, coalesce(v_title, ''), coalesce(v_author, ''), v_counts, v_total, v_avg, now())
  on conflict (cache_key) do update set
    title         = excluded.title,
    author        = excluded.author,
    rating_counts = excluded.rating_counts,
    total_ratings = excluded.total_ratings,
    avg_rating    = excluded.avg_rating,
    updated_at    = now();
end;
$function$;

create or replace function public.enforce_notes_membership()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public', 'pg_temp'
as $function$
begin
  if (select auth.uid()) is not null
     and coalesce(btrim(new.note), '') <> ''
     and (tg_op = 'INSERT' or new.note is distinct from old.note)
     and public.paywall_enabled()
     and not public.has_membership((select auth.uid())) then
    raise exception 'membership_required'
      using errcode = 'P0001', hint = 'My Notes is part of NovelViz Membership.';
  end if;
  return new;
end;
$function$;

create or replace trigger trg_shelf_books_notes_membership
  before insert or update of note on public.shelf_books
  for each row execute function public.enforce_notes_membership();

-- Recompute every book's stats with the per-user rule.
do $$
declare k text;
begin
  for k in select distinct cache_key from public.shelf_books where rating is not null loop
    perform public.refresh_book_rating_stats(k);
  end loop;
end $$;
