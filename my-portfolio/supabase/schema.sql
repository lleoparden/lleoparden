-- Run once in the Supabase SQL editor (Project > SQL Editor > New query).
-- Then: Authentication > Users > Add user (your email + a strong password),
-- and make that user an admin with the last statement in this file.

create table if not exists site_content (
  key text primary key check (key in ('projects', 'experience', 'skills')),
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 200),
  body text not null check (char_length(body) between 1 and 4000),
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists page_views (
  id bigint generated always as identity primary key,
  path text not null check (char_length(path) <= 200),
  referrer text check (char_length(referrer) <= 200),
  created_at timestamptz not null default now()
);
create index if not exists page_views_created_idx on page_views (created_at desc);

create table if not exists admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

alter table site_content enable row level security;
alter table messages enable row level security;
alter table page_views enable row level security;
alter table admins enable row level security;

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where user_id = auth.uid());
$$;

-- Visitors: read site content, send a message, log a page view. Nothing else.
create policy "content is public" on site_content for select to anon, authenticated using (true);
create policy "admin writes content" on site_content for all to authenticated using (is_admin()) with check (is_admin());

create policy "anyone can send a message" on messages for insert to anon, authenticated with check (read = false);
create policy "admin reads messages" on messages for select to authenticated using (is_admin());
create policy "admin updates messages" on messages for update to authenticated using (is_admin()) with check (is_admin());
create policy "admin deletes messages" on messages for delete to authenticated using (is_admin());

create policy "anyone can log a view" on page_views for insert to anon, authenticated with check (true);
create policy "admin reads views" on page_views for select to authenticated using (is_admin());

create policy "admins see themselves" on admins for select to authenticated using (user_id = auth.uid());

-- After creating your user in Authentication > Users, replace the email and run:
-- insert into admins (user_id) select id from auth.users where email = 'YOUR_LOGIN_EMAIL';
