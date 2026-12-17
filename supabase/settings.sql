-- TheMineArch: studio details (contact, socials, founder) edited in the admin panel → "Studio details".
-- Run once in Supabase → SQL Editor (safe to re-run). Already included in schema.sql for new projects.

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
