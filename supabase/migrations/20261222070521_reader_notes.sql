-- 2026-12-22: a reader's own notes, one row each. Until now a book had a single
-- text box (shelf_books.note), so a note couldn't say where in the book it was
-- written or who it was about, and it was lost when the book left the shelf.
--   kind 'note': written while reading. `place` is how far in (0-100, null when
--                the book has no such marker); `about` is a character's name,
--                null for the book as a whole.
--   kind 'line': the one line to remember a finished book by. One per book.
create table public.reader_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  cache_key text not null check (char_length(cache_key) between 1 and 600),
  kind text not null default 'note' check (kind in ('note', 'line')),
  note text not null check (char_length(note) <= 8000 and btrim(note) <> ''),
  place smallint check (place between 0 and 100),
  about text check (char_length(about) between 1 and 200),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index reader_notes_by_book on public.reader_notes (user_id, cache_key, created_at desc);
create unique index reader_notes_one_line on public.reader_notes (user_id, cache_key) where kind = 'line';

alter table public.reader_notes enable row level security;
revoke all on table public.reader_notes from public, anon, authenticated;
grant select, insert, update, delete on table public.reader_notes to authenticated;
grant all on table public.reader_notes to service_role;

create policy "Readers see their own notes" on public.reader_notes
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Readers add their own notes" on public.reader_notes
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Readers change their own notes" on public.reader_notes
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Readers delete their own notes" on public.reader_notes
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Same rule as before: free while the paywall is off, members' when it is on.
create trigger trg_reader_notes_membership
  before insert or update of note on public.reader_notes
  for each row execute function public.enforce_notes_membership();

-- What the home page and the library show under each book, in one read.
create function public.my_note_summaries()
returns table (
  cache_key text, notes int, last_note text, last_about text, last_place smallint,
  last_at timestamptz, furthest smallint, line text
)
language sql stable security invoker set search_path = ''
as $$
  select r.cache_key,
    (count(*) filter (where r.kind = 'note'))::int,
    (array_agg(r.note order by r.created_at desc) filter (where r.kind = 'note'))[1],
    (array_agg(r.about order by r.created_at desc) filter (where r.kind = 'note'))[1],
    (array_agg(r.place order by r.created_at desc) filter (where r.kind = 'note'))[1],
    max(r.created_at) filter (where r.kind = 'note'),
    max(r.place),
    max(r.note) filter (where r.kind = 'line')
  from public.reader_notes r
  where r.user_id = (select auth.uid())
  group by r.cache_key
$$;
revoke all on function public.my_note_summaries() from public, anon, authenticated;
grant execute on function public.my_note_summaries() to authenticated, service_role;

-- Keep what readers already wrote. shelf_books.note stays as it is, as a backup.
insert into public.reader_notes (user_id, cache_key, note, created_at, updated_at)
select user_id, cache_key, left(note, 8000), added_at, added_at
from public.shelf_books
where btrim(coalesce(note, '')) <> '';
