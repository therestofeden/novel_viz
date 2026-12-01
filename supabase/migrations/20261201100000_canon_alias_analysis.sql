-- 2026-12-01 daily feat: alternate titles reuse the canonical work's map.
--
-- canon_books.alias_of (2026-11-30) links 139 alternate / original-language
-- titles ("La Nuit", "Il Milione", "Vios kai Politeia tou Alexi Zorba") to
-- their canonical work. Search shows them, but analyze-novel keyed its cache
-- on the typed title only, so picking "La Nuit" missed the existing "Night"
-- map and paid for a fresh 30-80 s Gemini generation. Only 6 of 139 alias
-- titles had a cached map, while 42 of their canonical works did.
--
-- canon_alias_analysis(title, author) returns the canonical work's validated
-- analysis when `title` is an alias row. Lookups are exact cache_key / slug
-- matches (both indexed), so a miss costs one ~5 ms round trip.

create or replace function public.canon_alias_analysis(p_title text, p_author text default '')
 returns table(id uuid, analysis jsonb, slug text, title text, hit_count integer)
 language sql
 stable security definer
 set search_path to 'public', 'extensions', 'pg_temp'
as $function$
  with target as (
    select c.title, c.author
    from public.canon_books a
    join public.canon_books c on c.id = a.alias_of
    where a.alias_of is not null
      and lower(public.immutable_unaccent(a.title)) = lower(public.immutable_unaccent(trim(p_title)))
      and (
        coalesce(trim(p_author), '') = ''
        or lower(public.immutable_unaccent(a.author)) like '%' || lower(public.immutable_unaccent(split_part(trim(p_author), ' ', -1))) || '%'
        or lower(public.immutable_unaccent(c.author)) like '%' || lower(public.immutable_unaccent(split_part(trim(p_author), ' ', -1))) || '%'
      )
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
