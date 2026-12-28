-- 2026-12-28: title + author over 160 characters could never be saved
-- (check constraint from 2026-04), so a long-subtitled book was generated, and
-- paid for, again on every visit. 600 matches idea_notes and reader_notes.
alter table public.novel_analyses drop constraint if exists novel_analyses_cache_key_shape;
alter table public.novel_analyses add constraint novel_analyses_cache_key_shape
  check (char_length(cache_key) between 3 and 600);
alter table public.takeaway_questions_cache drop constraint if exists takeaway_questions_cache_cache_key_check;
alter table public.takeaway_questions_cache add constraint takeaway_questions_cache_cache_key_check
  check (char_length(cache_key) between 3 and 600);
