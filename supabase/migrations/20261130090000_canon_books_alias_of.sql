-- 2026-11-30 daily feat: collapse alternate-title canon rows into one work.
--
-- Curation rounds 105+ deliberately added original-language / alternate
-- titles (e.g. "La Nuit", "Il Milione", "Vios kai Politeia tou Alexi Zorba")
-- so search finds a work however a reader types it. Side effect: search
-- returned the SAME work 2-4 times ("zorba" -> Zorba the Greek, Life and
-- Times of Alexis Zorbas, Vios kai Politeia...; "hafez" -> 3 Divan variants),
-- pushing other works off the 8-slot list, and the warmer would generate a
-- separate (paid) analysis per alias.
--
-- Fix: canon_books.alias_of points an alternate-title row at its canonical
-- row. Alias rows stay matchable (that's their job) but search_canon now
-- returns ONE row per work: the best-matching spelling, canonical on ties.
-- Return type is unchanged, so search-books needs no deploy.

alter table public.canon_books
  add column if not exists alias_of bigint references public.canon_books(id) on delete set null;
create index if not exists canon_books_alias_of_idx on public.canon_books(alias_of) where alias_of is not null;

update public.canon_books c set alias_of = m.canonical
from (values
  (203,162),(852,851),(853,851),(1008,1007),(665,613),(949,948),(834,833),
  (720,724),(721,724),(715,714),(951,950),(856,857),(865,857),
  (692,696),(701,696),(1061,1062),(1063,1062),(1054,1055),(1360,2165),
  (666,616),(819,818),(868,878),(873,878),(164,368),(994,993),(685,689),
  (1925,631),(687,686),(1065,1064),(690,688),(823,822),(881,886),(1025,1024),
  (953,952),(882,885),(887,885),(869,872),(871,872),(875,872),(903,902),
  (1002,1001),(2168,1001),(923,922),(1048,1046),(1049,1046),(658,536),
  (1777,1372),(717,716),(718,716),(663,604),(679,669),(684,669),(732,731),
  (1871,766),(1044,1043),(216,457),(674,673),(34,22),(667,639),(847,846),
  (848,846),(1017,1016),(969,393),(1675,729),(211,300),(1994,1316),(1806,522),
  (1004,1003),(671,668),(675,668),(2230,1767),(659,537),(708,713),(736,735),
  (737,735),(664,606),(961,960),(26,2232),(843,842),(844,842),(845,842),
  (158,135),(723,727),(728,727),(744,743),(859,863),(867,863),(739,738),
  (740,738),(741,738),(855,65),(864,65),(1047,1050),(1051,1050),(1822,937),
  (874,880),(1000,999),(829,828),(830,828),(1776,828),(660,538),(1451,2155),
  (832,831),(821,820),(906,905),(661,550),(697,703),(705,703),(662,596),
  (672,670),(956,955),(700,693),(967,966),(1041,1040),(338,5),(979,761),
  (722,719),(726,719),(850,849),(1813,10),(996,995),(734,733),(978,977),
  (971,970),(892,891),(858,866),(860,866),(1027,1026),(990,989),(115,52),
  (1006,1005),(959,958),(909,907),(698,695),(706,695),(264,443),(921,920),
  (813,812),(2231,1974)
) as m(alias, canonical)
where c.id = m.alias
  and exists (select 1 from public.canon_books k where k.id = m.canonical and k.alias_of is null);

create or replace function public.search_canon(p_q text)
 returns table(title text, author text, sim real)
 language plpgsql
 stable security definer
 set search_path to 'public', 'extensions', 'pg_temp'
as $function$
declare
  q text := public.immutable_unaccent(p_q);
begin
  perform set_config('pg_trgm.similarity_threshold', '0.28', true);
  perform set_config('pg_trgm.word_similarity_threshold', '0.42', true);
  return query
    with hits as (
      select
        coalesce(cb.alias_of, cb.id) as work_id,
        (cb.alias_of is null) as is_canonical,
        cb.title as t,
        cb.author as a,
        greatest(
          similarity(public.immutable_unaccent(cb.title), q),
          similarity(public.immutable_unaccent(cb.author), q),
          word_similarity(q, public.immutable_unaccent(cb.title)),
          word_similarity(q, public.immutable_unaccent(cb.author))
        ) as s
      from public.canon_books cb
      where public.immutable_unaccent(cb.title) % q
         or public.immutable_unaccent(cb.author) % q
         or q <% public.immutable_unaccent(cb.title)
         or q <% public.immutable_unaccent(cb.author)
    ), best as (
      -- one row per work: the best-matching spelling (so search-books'
      -- lexical re-scoring still sees what the reader typed), canonical
      -- title on ties.
      select distinct on (work_id) t, a, s
      from hits
      order by work_id, s desc, is_canonical desc
    )
    select best.t, best.a, best.s from best
    order by best.s desc
    limit 8;
end;
$function$;
