-- 2026-12-15 (daily_backend): get_popular_books_sources() spent ~336 ms per
-- call (16k buffer hits) normalizing ~5k canon_books / seed_book_list rows on
-- the fly -- unaccent + 3 regexes per title and per author, plus the seed
-- "Title by Author" split -- only to anti-join against a 17-row blocklist.
-- That work is identical on every call, so store it once as generated
-- columns (book_norm_title is IMMUTABLE) and read the stored values.
-- Output is unchanged (verified by md5 of the RPC result before/after).
-- Writers need no change: generated columns fill themselves on insert/update.

alter table public.canon_books
  add column if not exists title_norm  text generated always as (public.book_norm_title(title)) stored,
  add column if not exists author_norm text generated always as (coalesce(public.book_norm_title(author), '')) stored,
  add column if not exists no_author   boolean generated always as (coalesce(btrim(author), '') = '') stored;

alter table public.seed_book_list
  add column if not exists title_norm  text generated always as (
    public.book_norm_title(case when entry ~* ' by ' then regexp_replace(entry, '^(.*) by .*$', '\1', 'i') else entry end)) stored,
  add column if not exists author_norm text generated always as (
    coalesce(public.book_norm_title(case when entry ~* ' by ' then regexp_replace(entry, '^.* by ', '', 'i') else '' end), '')) stored,
  add column if not exists no_author   boolean generated always as (
    coalesce(btrim(case when entry ~* ' by ' then regexp_replace(entry, '^.* by ', '', 'i') else '' end), '') = '') stored;

create or replace function public.get_popular_books_sources()
 returns jsonb
 language sql
 stable
 set search_path to 'public', 'extensions', 'pg_temp'
as $function$
  select jsonb_build_object(
    'blocklist_applied', true,
    'analyses', (
      select coalesce(jsonb_agg(jsonb_build_object('title', x.title, 'author', x.author, 'hit_count', x.hit_count)
                                order by x.hit_count desc nulls first), '[]'::jsonb)
      from (select title, author, hit_count from novel_analyses
            where not coalesce(discovery_blocked, false)
            order by hit_count desc nulls first limit 6000) x
    ),
    'search_cache', (
      select coalesce(jsonb_agg(jsonb_build_object(
               'results', (select coalesce(jsonb_agg(e.v), '[]'::jsonb)
                           from (select v, public.book_norm_title(v->>'title') as tn,
                   coalesce(btrim(v->>'author'), '') = '' as no_author,
                   coalesce(public.book_norm_title(v->>'author'), '') as an
                                 from jsonb_array_elements(case when jsonb_typeof(x.results) = 'array'
                                                                then x.results else '[]'::jsonb end) v) e
                           where not exists (
        select 1 from public.discovery_blocklist b
        where (b.title_norm is null or b.title_norm = e.tn)
          and (b.author_match is null
               or (b.title_norm is not null and e.no_author)
               or e.an like '%' || b.author_match || '%')
          and (b.title_norm is not null or not e.no_author))),
               'hit_count', x.hit_count)
             order by x.hit_count desc nulls first), '[]'::jsonb)
      from (select results, hit_count from search_cache
            order by hit_count desc nulls first limit 3000) x
    ),
    'canon', (
      select coalesce(jsonb_agg(jsonb_build_object('title', c.title, 'author', c.author)), '[]'::jsonb)
      from (select title, author, title_norm as tn, no_author, author_norm as an
            from canon_books limit 10000) c
      where not exists (
        select 1 from public.discovery_blocklist b
        where (b.title_norm is null or b.title_norm = c.tn)
          and (b.author_match is null
               or (b.title_norm is not null and c.no_author)
               or c.an like '%' || b.author_match || '%')
          and (b.title_norm is not null or not c.no_author))
    ),
    'seed', (
      select coalesce(jsonb_agg(s.entry), '[]'::jsonb)
      from (select entry, title_norm as tn, no_author, author_norm as an
            from seed_book_list limit 10000) s
      where not exists (
        select 1 from public.discovery_blocklist b
        where (b.title_norm is null or b.title_norm = s.tn)
          and (b.author_match is null
               or (b.title_norm is not null and s.no_author)
               or s.an like '%' || b.author_match || '%')
          and (b.title_norm is not null or not s.no_author))
    )
  );
$function$;

-- create or replace keeps the existing ACL (service_role only); restate it.
revoke all on function public.get_popular_books_sources() from public, anon, authenticated;
grant execute on function public.get_popular_books_sources() to service_role;
