-- 2026-12-19 (daily_backend): get_constellation_anchor_candidates() is the
-- most expensive user-facing query in pg_stat_statements: ~128 ms mean,
-- 633 ms max, on every Constellation load for a non-empty shelf. It is also
-- EXECUTE-able by anon with no rate limit, so each anonymous call cost the
-- DB ~5.5k buffer hits.
--
-- Nearly all of that came from detoasting novel_analyses.analysis (a large
-- jsonb) for every row, just to read analysis->>'bookType' and to test
-- analysis->'dna'->'axes' IS NOT NULL. On top of that it re-ran
-- lower(regexp_replace(trim(..))) over ~2k canon_books and ~800 analyses rows.
-- That work is the same on every call, so we now store it once as generated
-- columns (all the expressions are IMMUTABLE) and the function reads the
-- stored values. This is the same pattern as 20261215090000.
--
-- The output is unchanged. The md5 of the ordered result for p_book_type
-- null / fiction / nonfiction was checked before and after.
-- Writers need no change: every writer to these tables lists its columns
-- explicitly, and generated columns fill themselves on insert and update.

set lock_timeout = '5s';

alter table public.canon_books
  add column if not exists match_title_key  text generated always as (lower(regexp_replace(btrim(title),  '\s+', ' ', 'g'))) stored,
  add column if not exists match_author_key text generated always as (lower(regexp_replace(btrim(author), '\s+', ' ', 'g'))) stored;

alter table public.novel_analyses
  add column if not exists match_title_key  text generated always as (lower(regexp_replace(btrim(title),  '\s+', ' ', 'g'))) stored,
  add column if not exists match_author_key text generated always as (lower(regexp_replace(btrim(author), '\s+', ' ', 'g'))) stored,
  add column if not exists book_kind        text generated always as (
    case when analysis->>'bookType' = 'nonfiction' then 'nonfiction' else 'fiction' end) stored,
  add column if not exists has_dna_axes     boolean generated always as ((analysis -> 'dna' -> 'axes') is not null) stored;

create or replace function public.get_constellation_anchor_candidates(p_book_type text)
 returns table(cache_key text, title text, author text)
 language sql
 stable security definer
 set search_path to 'public', 'pg_temp'
as $function$
  select distinct na.cache_key, na.title, na.author
  from public.novel_analyses na
  where na.is_validated
    and na.slug is not null
    and not na.discovery_blocked
    and na.has_dna_axes
    and (p_book_type is null or na.book_kind = p_book_type)
    and exists (
      select 1 from public.canon_books cb
      where cb.match_title_key = na.match_title_key
        and cb.match_author_key = na.match_author_key);
$function$;

-- create or replace keeps the ACL, but we restate it. Constellation.tsx calls
-- this RPC from the browser, and it returns only rows that novel_analyses'
-- public-read policy already exposes.
revoke all on function public.get_constellation_anchor_candidates(text) from public;
grant execute on function public.get_constellation_anchor_candidates(text) to anon, authenticated, service_role;

reset lock_timeout;
