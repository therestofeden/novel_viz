-- 2026-12-22: what a reader told us they like ("Draw your shape"). One row per
-- reader. `answers` maps a DNA quality to a place on its slider, 0-100, e.g.
-- {"tonal_register": 84, "scale": 20}; a quality they skipped is left out.
-- Kept apart from what they finished, which is always worked out from the shelf.
create table public.reader_shapes (
  user_id uuid primary key references auth.users (id) on delete cascade,
  answers jsonb not null check (jsonb_typeof(answers) = 'object' and octet_length(answers::text) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.reader_shapes enable row level security;
revoke all on table public.reader_shapes from public, anon, authenticated;
grant select, insert, update, delete on table public.reader_shapes to authenticated;
grant all on table public.reader_shapes to service_role;

create policy "Readers see their own shape" on public.reader_shapes
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Readers add their own shape" on public.reader_shapes
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Readers change their own shape" on public.reader_shapes
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Readers delete their own shape" on public.reader_shapes
  for delete to authenticated using ((select auth.uid()) = user_id);
