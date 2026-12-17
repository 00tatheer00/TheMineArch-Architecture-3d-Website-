-- TheMineArch: content schema for the admin panel.
-- Run once in Supabase → SQL Editor (safe to re-run). Then make yourself an admin (see bottom).

-- ---------------------------------------------------------------- tables
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.hero_slides (
  id uuid primary key default gen_random_uuid(),
  title text not null default '',
  caption text not null default '',
  day_url text not null,
  night_url text,               -- optional: without it, night mode darkens the day photo
  position integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  place text not null default '',
  year text not null default '',
  discipline text not null default 'Interior',
  summary text not null default '',
  cover_url text not null,
  cover_alt text not null default '',
  gallery jsonb not null default '[]'::jsonb,  -- [{ "url": "...", "alt": "..." }]
  facts jsonb not null default '[]'::jsonb,    -- [{ "label": "Area", "value": "310 m²" }]
  featured boolean not null default false,     -- shows in the stacking cards on the home page
  published boolean not null default true,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists hero_slides_position on public.hero_slides (position);
create index if not exists projects_position on public.projects (position);

create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists hero_slides_touch on public.hero_slides;
create trigger hero_slides_touch before update on public.hero_slides for each row execute function public.touch_updated_at();
drop trigger if exists projects_touch on public.projects;
create trigger projects_touch before update on public.projects for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------- who is an admin
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------- table access for the API roles
-- Newer Supabase projects do not expose new tables to the API automatically. These grants open the door;
-- the row level security policies below decide which rows each role may actually read or change.
grant usage on schema public to anon, authenticated;
grant select on public.projects, public.hero_slides to anon, authenticated;
grant insert, update, delete on public.projects, public.hero_slides to authenticated;
grant select on public.admins to authenticated;

-- ---------------------------------------------------------------- row level security
alter table public.admins enable row level security;
alter table public.hero_slides enable row level security;
alter table public.projects enable row level security;

drop policy if exists "admins read own row" on public.admins;
create policy "admins read own row" on public.admins for select using (user_id = auth.uid());

drop policy if exists "public reads published slides" on public.hero_slides;
create policy "public reads published slides" on public.hero_slides for select using (published or public.is_admin());
drop policy if exists "admins write slides" on public.hero_slides;
create policy "admins write slides" on public.hero_slides for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "public reads published projects" on public.projects;
create policy "public reads published projects" on public.projects for select using (published or public.is_admin());
drop policy if exists "admins write projects" on public.projects;
create policy "admins write projects" on public.projects for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------- image storage
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 15728640, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do update set public = true;

drop policy if exists "public reads media" on storage.objects;
create policy "public reads media" on storage.objects for select using (bucket_id = 'media');
drop policy if exists "admins upload media" on storage.objects;
create policy "admins upload media" on storage.objects for insert with check (bucket_id = 'media' and public.is_admin());
drop policy if exists "admins update media" on storage.objects;
create policy "admins update media" on storage.objects for update using (bucket_id = 'media' and public.is_admin());
drop policy if exists "admins delete media" on storage.objects;
create policy "admins delete media" on storage.objects for delete using (bucket_id = 'media' and public.is_admin());

-- ---------------------------------------------------------------- starter content (only if empty)
-- Image paths starting with "/" are files bundled with the site; uploads from the admin panel are full URLs.
insert into public.hero_slides (title, caption, day_url, night_url, position)
select * from (values
  ('The Courtyard', 'Day & night study', '/images/hero/day.jpg', '/images/hero/night.jpg', 0),
  ('Garden House', 'Sydney, Australia', '/images/project-2.jpg', null, 1),
  ('Foundry Loft', 'Melbourne, Australia', '/images/project-1.jpg', null, 2)
) as v(title, caption, day_url, night_url, position)
where not exists (select 1 from public.hero_slides);

insert into public.projects (slug, title, place, year, discipline, summary, cover_url, cover_alt, facts, featured, position)
values
  ('noir-residence', 'Noir Residence', 'Madrid, Spain', '2024', 'Interior',
   'A penthouse wrapped in Nero Marquina marble and smoked walnut, lit by linear grazing light.',
   '/images/hero-bg.jpg', 'Living room with black marble feature wall, walnut ceiling and city views',
   '[{"label":"Area","value":"310 m²"},{"label":"Scope","value":"Full interior"}]', true, 0),
  ('garden-house', 'Garden House', 'Sydney, Australia', '2023', 'Architecture',
   'A double-height concrete home that dissolves into its garden through a 7 m glass wall.',
   '/images/project-2.jpg', 'Double-height concrete living space opening onto a garden through full glazing',
   '[{"label":"Area","value":"420 m²"},{"label":"Scope","value":"Architecture & interior"}]', true, 1),
  ('library-office', 'The Library Office', 'Dubai, UAE', '2022', 'Workplace',
   'An executive floor organised around a walnut library wall that glows at dusk.',
   '/images/project-3.jpg', 'Executive office lined with lit walnut bookshelves overlooking a night skyline',
   '[{"label":"Area","value":"260 m²"},{"label":"Scope","value":"Workplace interior"}]', true, 2),
  ('foundry-loft', 'Foundry Loft', 'Melbourne, Australia', '2023', 'Interior',
   'A former foundry turned family loft: steel windows, old brick and soft, low furniture.',
   '/images/project-1.jpg', 'Industrial loft with tall steel windows, brick walls and a low grey sofa',
   '[{"label":"Area","value":"240 m²"},{"label":"Scope","value":"Interior & joinery"}]', false, 3),
  ('quiet-suite', 'Quiet Suite', 'Melbourne, Australia', '2022', 'Interior',
   'A main suite in concrete, linen and smoked oak — made for slow mornings.',
   '/images/contact-bg.jpg', 'Dark bedroom with concrete wall, pleated lamp and linen bedding',
   '[{"label":"Area","value":"85 m²"},{"label":"Scope","value":"Interior"}]', false, 4)
on conflict (slug) do nothing;

-- ---------------------------------------------------------------- studio details
-- (same as supabase/settings.sql)
create table if not exists public.settings (
  id integer primary key default 1 check (id = 1),   -- exactly one row
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

drop trigger if exists settings_touch on public.settings;
create trigger settings_touch before update on public.settings for each row execute function public.touch_updated_at();

grant select on public.settings to anon, authenticated;
grant insert, update on public.settings to authenticated;

alter table public.settings enable row level security;
drop policy if exists "public reads settings" on public.settings;
create policy "public reads settings" on public.settings for select using (true);
drop policy if exists "admins write settings" on public.settings;
create policy "admins write settings" on public.settings for all using (public.is_admin()) with check (public.is_admin());

insert into public.settings (id, data) values (1, '{
  "email": "contact@theminearch.com",
  "phone": "(+706) 898-0751",
  "whatsapp": "",
  "address": "69 Queen St, Melbourne, Australia",
  "city": "Melbourne",
  "timezone": "Australia/Melbourne",
  "socials": [{"label": "Instagram", "href": ""}, {"label": "LinkedIn", "href": ""}, {"label": "Behance", "href": ""}],
  "founder": "Syed Raza Jan",
  "founderRole": "Founder & Principal Architect",
  "founderQuote": "Architecture is patience — the patience to get every detail right, and the courage to leave out everything else.",
  "founderImage": "/images/about-bg.jpg",
  "statement": "TheMineArch is an architecture and interior studio led by Syed Raza Jan. Since 2017 we have shaped homes, workplaces and gardens where light and proportion do the talking."
}'::jsonb) on conflict (id) do nothing;

-- ---------------------------------------------------------------- make yourself an admin
-- 1) Supabase → Authentication → Users → "Add user" (email + password, auto-confirm).
-- 2) Then run (with that email):
--    insert into public.admins (user_id) select id from auth.users where email = 'you@example.com' on conflict do nothing;
-- 3) Authentication → Sign In / Providers → turn OFF "Allow new users to sign up".
