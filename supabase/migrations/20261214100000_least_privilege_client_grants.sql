-- Least-privilege client grants (daily_backend 2026-12-14).
--
-- 1. Every RLS policy on user-owned tables targets `authenticated` only
--    (anonymous sign-ins also run as `authenticated`), yet `anon` still held
--    SELECT/REFERENCES/TRIGGER on them. RLS currently returns 0 rows, but one
--    mis-scoped policy would expose user data to unauthenticated callers.
-- 2. `authenticated` held REFERENCES/TRIGGER, which no client needs.
-- 3. Default privileges auto-granted ALL on every new public table, sequence
--    and function to anon/authenticated, so each new server-only object was
--    exposed until someone remembered to revoke. New objects now start closed:
--    a migration that adds a client-facing table or RPC must GRANT explicitly.
--
-- Public read tables (book_dna_consensus, book_rating_stats, novel_analyses,
-- pca_basis) keep their anon SELECT.

do $$
declare t text;
begin
  foreach t in array array[
    'book_overrides','book_takeaways','pinned_characters',
    'recommendation_blocks','recommendation_feedback',
    'shelf_books','shelf_cluster_members','shelf_clusters',
    'shelf_recommendations','shelves','profiles','memberships'
  ] loop
    execute format('revoke all on table public.%I from anon', t);
    execute format('revoke references, trigger, truncate on table public.%I from authenticated', t);
  end loop;
end $$;

revoke references, trigger, truncate on table
  public.book_dna_consensus, public.book_rating_stats,
  public.novel_analyses, public.pca_basis
from anon, authenticated;

alter default privileges for role postgres in schema public
  revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public
  revoke all on sequences from anon, authenticated;
alter default privileges for role postgres in schema public
  revoke execute on functions from public, anon, authenticated;
