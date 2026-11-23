-- 2026-11-23 daily backend: make search_canon index-backed (98 ms -> ~1.5 ms).
--
-- Since 20260908082734 search_canon filters on unaccent(cb.title)/unaccent(cb.author),
-- but the trigram GIN indexes are on the raw columns, so every call was a full
-- scan of canon_books computing unaccent + 4 trigram similarities per row
-- (EXPLAIN ANALYZE on 1,916 rows: 98 ms, 447 buffers). It grows linearly with
-- every canon round and sits on the cold path of search-books.
--
-- extensions.unaccent() is STABLE (its dictionary is looked up via search_path),
-- so it cannot be indexed. immutable_unaccent() pins the dictionary by schema-
-- qualified name, which makes IMMUTABLE safe, and gets expression indexes.
-- search_path is pinned to '' (everything is schema-qualified) to satisfy the
-- function_search_path_mutable advisor; the index is still used (verified).
-- Results are identical: same dictionary, same thresholds, same ranking.

create or replace function public.immutable_unaccent(text)
  returns text
  language sql
  immutable parallel safe strict
  set search_path = ''
as $$ select extensions.unaccent('extensions.unaccent'::regdictionary, $1) $$;

create index if not exists idx_canon_books_title_unaccent_trgm
  on public.canon_books using gin (public.immutable_unaccent(title) extensions.gin_trgm_ops);
create index if not exists idx_canon_books_author_unaccent_trgm
  on public.canon_books using gin (public.immutable_unaccent(author) extensions.gin_trgm_ops);

create or replace function public.search_canon(p_q text)
  returns table(title text, author text, sim real)
  language plpgsql
  stable security definer
  set search_path to 'public', 'extensions', 'pg_temp'
as $function$
DECLARE
  q text := public.immutable_unaccent(p_q);
BEGIN
  PERFORM set_config('pg_trgm.similarity_threshold', '0.28', true);
  PERFORM set_config('pg_trgm.word_similarity_threshold', '0.42', true);
  RETURN QUERY
    SELECT
      cb.title,
      cb.author,
      GREATEST(
        similarity(public.immutable_unaccent(cb.title), q),
        similarity(public.immutable_unaccent(cb.author), q),
        word_similarity(q, public.immutable_unaccent(cb.title)),
        word_similarity(q, public.immutable_unaccent(cb.author))
      ) AS sim
    FROM public.canon_books cb
    WHERE public.immutable_unaccent(cb.title) % q
       OR public.immutable_unaccent(cb.author) % q
       OR q <% public.immutable_unaccent(cb.title)
       OR q <% public.immutable_unaccent(cb.author)
    ORDER BY sim DESC
    LIMIT 8;
END;
$function$;

revoke execute on function public.search_canon(text) from public, anon, authenticated;
grant execute on function public.search_canon(text) to service_role;

analyze public.canon_books;
