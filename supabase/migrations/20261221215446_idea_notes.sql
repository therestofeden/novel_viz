-- 2026-12-21: notes and stars on a non-fiction book's ideas. They lived only in
-- the reader's browser (IdeasTab "Phase 1"), so they were missing on every other
-- device. One row per idea the reader marked. `claim` keeps the idea's own words,
-- because a book that is mapped again can number its ideas differently.
create table public.idea_notes (
  user_id uuid not null references auth.users (id) on delete cascade,
  cache_key text not null check (char_length(cache_key) between 1 and 600),
  idea_id text not null check (char_length(idea_id) between 1 and 200),
  claim text not null default '' check (char_length(claim) <= 2000),
  note text not null default '' check (char_length(note) <= 8000),
  starred boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, cache_key, idea_id)
);

alter table public.idea_notes enable row level security;
revoke all on table public.idea_notes from public, anon, authenticated;
grant select, insert, update, delete on table public.idea_notes to authenticated;
grant all on table public.idea_notes to service_role;

create policy "Readers see their own idea notes" on public.idea_notes
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Readers add their own idea notes" on public.idea_notes
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Readers change their own idea notes" on public.idea_notes
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Readers delete their own idea notes" on public.idea_notes
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Same rule as My Notes: free while the paywall is off, members' when it is on.
-- The function only looks at new.note / old.note, so it fits this table as it is.
create trigger trg_idea_notes_membership
  before insert or update of note on public.idea_notes
  for each row execute function public.enforce_notes_membership();
