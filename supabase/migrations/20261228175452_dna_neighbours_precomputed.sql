-- 2026-12-28 (daily_backend): get_dna_neighbours() runs from the browser on
-- every book page (and again on each drag of the DNA sliders). It had become
-- the most expensive user-facing query in pg_stat_statements: 154-228 ms mean,
-- 716 ms max. anon can EXECUTE it, so it was also cheap to abuse.
--
-- With only ~800 books the cost was all repeated work, once per axis (x12):
--   * book_norm_title() (unaccent + 3 regexps) was re-run for every axis row;
--   * the whole analysis jsonb (~6 kB, TOASTed) was detoasted for every book;
--   * the 12-fold rows were then grouped by five wide text columns, which
--     spilled to disk.
--
-- Same cure as 20261215090000 and 20261219090000: store the derived values as
-- generated columns (all IMMUTABLE), then score each book once. shared_axes is
-- computed only for the rows actually returned. Output is unchanged.
-- Writers need no change: generated columns fill themselves.

set lock_timeout = '5s';

-- [{id, score, <prose>}, ...] -> [{id, score}, ...]. Keeps order and
-- duplicates, so scoring over it is identical to scoring over the original.
create or replace function public.dna_axis_scores(p_axes jsonb)
 returns jsonb
 language sql
 immutable parallel safe
 set search_path to 'pg_catalog', 'pg_temp'
as $function$
  select jsonb_agg(jsonb_build_object('id', a.value->'id', 'score', a.value->'score') order by a.ordinality)
  from jsonb_array_elements(case when jsonb_typeof(p_axes) = 'array' then p_axes else '[]'::jsonb end)
       with ordinality a;
$function$;

revoke all on function public.dna_axis_scores(jsonb) from public, anon, authenticated;
grant execute on function public.dna_axis_scores(jsonb) to service_role;

alter table public.novel_analyses
  add column if not exists neighbour_norm text generated always as (
    coalesce(public.book_norm_title(title), lower(btrim(title)))) stored,
  add column if not exists dna_scores jsonb generated always as (
    public.dna_axis_scores(analysis -> 'dna' -> 'axes')) stored;

create or replace function public.get_dna_neighbours(
  p_cache_key text,
  p_book_type text default 'fiction'::text,
  p_axes jsonb default null::jsonb,
  p_limit integer default 8,
  p_exclude_titles text[] default null::text[])
 returns table(cache_key text, title text, author text, slug text, distance numeric, match_pct integer, shared_axes text[])
 language sql
 stable
 set search_path to 'public', 'extensions', 'pg_temp'
as $function$
  WITH target_row AS MATERIALIZED (
    SELECT n.neighbour_norm, n.discovery_blocked, n.dna_scores AS axes
    FROM novel_analyses n
    WHERE n.cache_key = p_cache_key AND n.is_validated
    LIMIT 1
  ),
  excluded AS MATERIALIZED (
    SELECT tr.neighbour_norm AS t FROM target_row tr
    UNION
    SELECT coalesce(public.book_norm_title(x), lower(btrim(x))) FROM unnest(coalesce(p_exclude_titles, ARRAY[]::text[])) AS x
  ),
  target AS MATERIALIZED (
    SELECT a.value->>'id' AS axis_id, (a.value->>'score')::numeric AS score
    FROM (SELECT COALESCE(p_axes, (SELECT axes FROM target_row)) AS axes) src
    CROSS JOIN LATERAL jsonb_array_elements(src.axes) a
    WHERE src.axes IS NOT NULL
      AND NOT coalesce((SELECT tr.discovery_blocked FROM target_row tr), false)
  ),
  scored AS (
    SELECT n.cache_key, n.title, n.author, n.slug, n.neighbour_norm AS norm, n.dna_scores, s.ss, s.n_axes
    FROM novel_analyses n
    CROSS JOIN LATERAL (
      SELECT sum((((a.value->>'score')::numeric) - t.score) * (((a.value->>'score')::numeric) - t.score)) AS ss,
             count(*) AS n_axes
      FROM jsonb_array_elements(n.dna_scores) a
      JOIN target t ON t.axis_id = a.value->>'id'
    ) s
    WHERE n.is_validated
      AND n.slug IS NOT NULL
      AND NOT n.discovery_blocked
      AND n.cache_key IS DISTINCT FROM p_cache_key
      AND n.book_kind = COALESCE(p_book_type, 'fiction')
      AND n.neighbour_norm NOT IN (SELECT e.t FROM excluded e WHERE e.t IS NOT NULL)
      AND s.n_axes >= 10
  ),
  deduped AS (
    SELECT DISTINCT ON (s.norm)
           s.cache_key, s.title, s.author, s.slug, s.ss, s.n_axes, s.dna_scores
    FROM scored s
    ORDER BY s.norm, s.ss ASC, s.cache_key COLLATE "C"
  ),
  top AS (
    SELECT * FROM deduped d
    ORDER BY d.ss ASC, d.cache_key COLLATE "C"
    LIMIT least(COALESCE(p_limit, 8), 24)
  )
  SELECT
    d.cache_key,
    d.title,
    d.author,
    d.slug,
    round(sqrt(d.ss), 1) AS distance,
    greatest(0, least(100, round(100 - sqrt(d.ss / d.n_axes))))::int AS match_pct,
    (COALESCE((
      SELECT array_agg(a.value->>'id' ORDER BY abs((a.value->>'score')::numeric - t.score), a.value->>'id')
      FROM jsonb_array_elements(d.dna_scores) a
      JOIN target t ON t.axis_id = a.value->>'id'
      WHERE abs((a.value->>'score')::numeric - t.score) <= 10
    ), ARRAY[]::text[]))[1:3] AS shared_axes
  FROM top d
  ORDER BY d.ss ASC, d.cache_key COLLATE "C";
$function$;

-- create or replace keeps the ACL; restated because DnaNeighbourhood.tsx calls
-- this from the browser, signed in or not.
revoke all on function public.get_dna_neighbours(text, text, jsonb, integer, text[]) from public;
grant execute on function public.get_dna_neighbours(text, text, jsonb, integer, text[]) to anon, authenticated, service_role;

reset lock_timeout;
