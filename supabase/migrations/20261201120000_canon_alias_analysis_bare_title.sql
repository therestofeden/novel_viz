-- 2026-12-01 daily feat (2): bare titles reuse the built map too.
--
-- A reader who types "Hamlet" and presses Enter sends no author, so the cache
-- key "v3|hamlet||" missed the built "v3|hamlet||william shakespeare" map and
-- went to Gemini (30-80 s, and a hard failure while credits are out).
-- canon_alias_analysis now also resolves a bare title when exactly ONE
-- canonical canon_books row has that title (ambiguous titles such as
-- "Ethics" are left alone). Alias resolution is unchanged.

create or replace function public.canon_alias_analysis(p_title text, p_author text default '')
 returns table(id uuid, analysis jsonb, slug text, title text, hit_count integer)
 language sql
 stable security definer
 set search_path to 'public', 'extensions', 'pg_temp'
as $function$
  with q as (
    select lower(public.immutable_unaccent(trim(p_title))) as t,
           coalesce(trim(p_author), '') as a,
           lower(public.immutable_unaccent(split_part(trim(coalesce(p_author, '')), ' ', -1))) as last
  ), alias_target as (
    select c.title, c.author
    from q
    join public.canon_books a on lower(public.immutable_unaccent(a.title)) = q.t and a.alias_of is not null
    join public.canon_books c on c.id = a.alias_of
    where q.a = ''
       or lower(public.immutable_unaccent(a.author)) like '%' || q.last || '%'
       or lower(public.immutable_unaccent(c.author)) like '%' || q.last || '%'
    limit 1
  ), bare_candidates as (
    select c.title, c.author
    from q
    join public.canon_books c on lower(public.immutable_unaccent(c.title)) = q.t and c.alias_of is null
    where q.a = ''
  ), bare_target as (
    select title, author from bare_candidates
    where (select count(*) from bare_candidates) = 1
  ), target as (
    select * from alias_target
    union all
    select * from bare_target where not exists (select 1 from alias_target)
    limit 1
  ), keys as (
    select 1 as pri, 'v3|' || lower(regexp_replace(trim(t.title), '\s+', ' ', 'g')) || '||' || lower(regexp_replace(trim(t.author), '\s+', ' ', 'g')) as k, null::text as s from target t
    union all
    select 2, 'v3|' || lower(regexp_replace(trim(t.title), '\s+', ' ', 'g')) || '||', null from target t
    union all
    select 3, null, trim(both '-' from regexp_replace(lower(trim(t.title)), '[^a-z0-9]+', '-', 'g')) from target t
  )
  select n.id, n.analysis, n.slug, n.title, n.hit_count
  from keys
  join public.novel_analyses n
    on n.is_validated = true
   and ((keys.k is not null and n.cache_key = keys.k) or (keys.s is not null and n.slug = keys.s))
  order by keys.pri
  limit 1;
$function$;

revoke all on function public.canon_alias_analysis(text, text) from public, anon, authenticated;
grant execute on function public.canon_alias_analysis(text, text) to service_role;
