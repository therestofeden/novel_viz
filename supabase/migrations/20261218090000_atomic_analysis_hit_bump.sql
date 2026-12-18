-- 2026-12-18 (daily_backend): atomic, server-only hit counter for novel_analyses.
--
-- Before: analyze-novel bumped hit_count with a read-modify-write
-- (`update ... set hit_count = <value read earlier> + 1`), so two concurrent
-- cache hits on the same book lost an increment, and BookPage.tsx sent the
-- same PATCH straight from the browser. Since 20261214100000 the client roles
-- only have SELECT on novel_analyses (and RLS has no UPDATE policy), so the
-- browser PATCH failed with 42501 on every /book/:slug view: a wasted round
-- trip whose error was silently dropped. That write is removed from the client.
--
-- This function does `hit_count = hit_count + 1` in one statement. It is
-- EXECUTE-able by service_role only: hit_count feeds popular-books ranking,
-- so a public RPC would let anyone pump a book up the autocomplete list.
create or replace function public.bump_analysis_hit(p_id uuid)
returns void
language sql
security invoker
set search_path = ''
as $$
  update public.novel_analyses
     set hit_count = hit_count + 1,
         last_accessed_at = now()
   where id = p_id;
$$;

revoke all on function public.bump_analysis_hit(uuid) from public, anon, authenticated;
grant execute on function public.bump_analysis_hit(uuid) to service_role;
