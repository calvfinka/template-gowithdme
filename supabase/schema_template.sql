-- Jalankan sekali di Supabase SQL Editor (proyek yang sama dengan gowithdme.com).
-- Butuh fungsi is_admin() dari schema_rbac.sql (sudah ada di proyek utama).

create table if not exists tpl_templates(
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9-]+$'),
  name text not null, tagline text, description text,
  demo_url text, cover_url text,
  screenshots text[] not null default '{}',
  features text[] not null default '{}',
  published boolean not null default true,
  created_at timestamptz not null default now());

create table if not exists tpl_versions(
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references tpl_templates(id) on delete cascade,
  version text not null,
  released_at date not null default current_date,
  changelog text[] not null default '{}',
  file_path text not null,
  file_size bigint,
  is_latest boolean not null default false,
  created_at timestamptz not null default now(),
  unique(template_id, version));

create table if not exists tpl_downloads(
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete set null,
  template_id uuid references tpl_templates(id) on delete cascade,
  version_id uuid references tpl_versions(id) on delete set null,
  version text not null,
  downloaded_at timestamptz not null default now());
create index if not exists tpl_dl_user on tpl_downloads(user_id, template_id, downloaded_at desc);

-- versi yang baru dirilis otomatis jadi "terbaru"; URL halaman template tidak berubah
create or replace function tpl_set_latest() returns trigger language plpgsql as $$
begin
  update tpl_versions set is_latest=false where template_id=new.template_id and id<>new.id;
  new.is_latest := true; return new;
end $$;
drop trigger if exists tpl_latest_trg on tpl_versions;
create trigger tpl_latest_trg before insert on tpl_versions for each row execute function tpl_set_latest();

-- Download WAJIB login: fungsi menolak anon, mencatat siapa/template/versi/kapan, lalu mengembalikan path file
create or replace function tpl_download(p_version uuid) returns text
language plpgsql security definer set search_path=public as $$
declare v tpl_versions; ok boolean;
begin
  if auth.uid() is null then raise exception 'login_required'; end if;
  select * into v from tpl_versions where id=p_version;
  if not found then raise exception 'version_not_found'; end if;
  select published into ok from tpl_templates where id=v.template_id;
  if not ok and not is_admin() then raise exception 'not_available'; end if;
  insert into tpl_downloads(user_id,template_id,version_id,version) values(auth.uid(),v.template_id,v.id,v.version);
  return v.file_path;
end $$;
revoke all on function tpl_download(uuid) from public, anon;
grant execute on function tpl_download(uuid) to authenticated;

alter table tpl_templates enable row level security;
alter table tpl_versions  enable row level security;
alter table tpl_downloads enable row level security;

drop policy if exists tpl_t_read on tpl_templates;  create policy tpl_t_read on tpl_templates for select using (published or is_admin());
drop policy if exists tpl_t_w on tpl_templates;     create policy tpl_t_w on tpl_templates for all to authenticated using (is_admin()) with check (is_admin());
drop policy if exists tpl_v_read on tpl_versions;   create policy tpl_v_read on tpl_versions for select using (exists(select 1 from tpl_templates t where t.id=template_id and (t.published or is_admin())));
drop policy if exists tpl_v_w on tpl_versions;      create policy tpl_v_w on tpl_versions for all to authenticated using (is_admin()) with check (is_admin());
drop policy if exists tpl_d_read on tpl_downloads;  create policy tpl_d_read on tpl_downloads for select to authenticated using (user_id=auth.uid() or is_admin());

-- File template: bucket privat. Hanya user yang login yang bisa membuat signed URL.
insert into storage.buckets(id,name,public) values('templates','templates',false) on conflict (id) do nothing;
drop policy if exists tpl_s_read on storage.objects;  create policy tpl_s_read on storage.objects for select to authenticated using (bucket_id='templates');
drop policy if exists tpl_s_ins on storage.objects;   create policy tpl_s_ins on storage.objects for insert to authenticated with check (bucket_id='templates' and is_admin());
drop policy if exists tpl_s_upd on storage.objects;   create policy tpl_s_upd on storage.objects for update to authenticated using (bucket_id='templates' and is_admin());
drop policy if exists tpl_s_del on storage.objects;   create policy tpl_s_del on storage.objects for delete to authenticated using (bucket_id='templates' and is_admin());

-- Untuk notifikasi update: siapa yang masih memakai versi lama (hanya service_role / SQL Editor)
create or replace view tpl_update_targets as
select u.email, t.name as template, d.version as last_downloaded, l.version as latest, max(d.downloaded_at) as last_at
from tpl_downloads d
join tpl_templates t on t.id=d.template_id
join tpl_versions l on l.template_id=t.id and l.is_latest
join auth.users u on u.id=d.user_id
group by u.email, t.name, d.version, l.version
having d.version<>l.version
   and not exists(select 1 from tpl_downloads d2 where d2.user_id=(select id from auth.users where email=u.email) and d2.template_id=t.id and d2.version=l.version);
revoke all on tpl_update_targets from anon, authenticated;
