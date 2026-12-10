-- 2026-12-10 (daily_backend): apply the discovery blocklist inside
-- get_popular_books_sources() so popular-books needs ONE database round trip
-- on a memo miss instead of two in series.
--
-- Measured on 2026-12-10 04:03 UTC (edge_logs origin_time): the sources RPC
-- took 1503 ms, then discovery_blocked_positions took 821 ms for the ~3.6k
-- titles the function had just downloaded (about 150 KB sent back up). The
-- function logged 2625 ms end to end. Both RPCs together do ~450 ms of
-- Postgres work; the rest is PostgREST/round-trip overhead paid twice.
--
-- Same predicate as discovery_blocked_positions / is_discovery_blocked, written
-- inline as a NOT EXISTS anti-join on discovery_blocklist with each row's
-- normalized title/author computed once (the same shape as
-- discovery_blocked_positions). Calling is_discovery_blocked per row measured
-- 834 ms, and a helper SQL function was not inlined for the seed rows' regexp
-- arguments (693 ms); see the run notes for the final timing. Applied per
-- source row before dedupe:
--   analyses      -> the discovery_blocked flag the trigger keeps up to date
--   search_cache  -> each element of results[] is filtered
--   canon         -> is_discovery_blocked(title, author)
--   seed          -> "Title by Author" split on the LAST " by " (case-
--                    insensitive), the same rule as splitSeedEntry() in JS
-- The result carries blocklist_applied: true. popular-books only skips its own
-- filterBlocked() call when it sees that flag, so either deploy order is safe.
-- pb_blocked(text,text) was created by an intermediate version of this change
-- on the live DB (service_role-only, unused). Drop it once approved:
--   drop function if exists public.pb_blocked(text, text);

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
      from (select title, author, public.book_norm_title(title) as tn,
                   coalesce(btrim(author), '') = '' as no_author,
                   coalesce(public.book_norm_title(author), '') as an
            from (select title, author from canon_books limit 10000) c0) c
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
      from (select entry, public.book_norm_title(t) as tn,
                   coalesce(btrim(a), '') = '' as no_author,
                   coalesce(public.book_norm_title(a), '') as an
            from (select entry,
                         case when entry ~* ' by ' then regexp_replace(entry, '^(.*) by .*$', '\1', 'i') else entry end as t,
                         case when entry ~* ' by ' then regexp_replace(entry, '^.* by ', '', 'i') else '' end as a
                  from seed_book_list limit 10000) s0) s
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

revoke all on function public.get_popular_books_sources() from public, anon, authenticated;
grant execute on function public.get_popular_books_sources() to service_role;
