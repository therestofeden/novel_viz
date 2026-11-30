-- 2026-11-30 (daily backend audit): set-based discovery_blocked_positions.
--
-- The old body called is_discovery_blocked() once per input row. That
-- function is SECURITY DEFINER (never inlined) and re-runs
-- book_norm_title() -- itself not inlinable because of its SET search_path --
-- for every blocklist row, so a list of N books cost about N x 17 x 2
-- unaccent+regex evaluations. popular-books sends ~3,500 books per memo miss:
-- measured 422 ms in Postgres alone (122 ms after this change), against a 1,500 ms GUARD_TIMEOUT_MS in
-- _shared/guardrails.ts. Past that timeout the guard silently falls back to
-- the 4 core regexes, so the other blocklist entries could reach the
-- autocomplete index and its public CDN snapshot.
--
-- Now each input title/author is normalised once and joined against the
-- blocklist. The match predicate is is_discovery_blocked()'s, verbatim.
-- Verified identical output (23/23 positions) on 2,518 rows covering
-- canon_books, novel_analyses and every blocklist entry, before applying.

create or replace function public.discovery_blocked_positions(p_titles text[], p_authors text[])
returns integer[]
language sql
stable
security definer
set search_path to 'public', 'extensions', 'pg_temp'
as $function$
  select coalesce(array_agg(x.ord order by x.ord), array[]::int[])::int[]
  from (
    select u.ord::int as ord,
           public.book_norm_title(u.title) as tn,
           coalesce(btrim(u.author), '') = '' as no_author,
           coalesce(public.book_norm_title(u.author), '') as an
    from unnest(p_titles, p_authors) with ordinality as u(title, author, ord)
  ) x
  where exists (
    select 1
    from public.discovery_blocklist b
    where (b.title_norm is null or b.title_norm = x.tn)
      and (
        b.author_match is null
        or (b.title_norm is not null and x.no_author)
        or x.an like '%' || b.author_match || '%'
      )
      and (b.title_norm is not null or not x.no_author)
  );
$function$;

-- create or replace keeps existing grants; restate them so this file is
-- self-contained (service_role only, as in 20261118183818).
revoke execute on function public.discovery_blocked_positions(text[], text[]) from public, anon, authenticated;
grant execute on function public.discovery_blocked_positions(text[], text[]) to service_role;
