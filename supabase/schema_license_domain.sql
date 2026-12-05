-- Kunci lisensi per domain. Jalankan SETELAH schema_sales.sql. Aman diulang.
create table if not exists public.tpl_license_domains(
  license_id uuid primary key references public.tpl_licenses(id) on delete cascade,
  domain text not null,
  activated_at timestamptz not null default now(),
  last_seen timestamptz not null default now());
alter table public.tpl_license_domains enable row level security;
revoke all on public.tpl_license_domains from anon, authenticated;
grant select on public.tpl_license_domains to authenticated;
drop policy if exists tpl_ld_read on public.tpl_license_domains;
create policy tpl_ld_read on public.tpl_license_domains for select to authenticated
  using (is_admin() or exists(select 1 from public.tpl_licenses l where l.id=license_id and l.user_id=auth.uid()));

-- Dipanggil oleh template di blog pembeli. Aktivasi pertama mengunci domain.
create or replace function public.tpl_check_license(p_key text, p_slug text, p_domain text) returns jsonb
language plpgsql security definer set search_path=public as $$
declare lid uuid; d text; bound text;
begin
  d := regexp_replace(lower(trim(coalesce(p_domain,''))), '^www\.', '');
  if length(d) > 253 or d !~ '^[a-z0-9-]+(\.[a-z0-9-]+)+$' then
    return jsonb_build_object('ok',false,'reason','bad_domain'); end if;
  select id into lid from public.tpl_licenses
   where license_key=trim(p_key) and slug=p_slug and status='active';
  if lid is null then return jsonb_build_object('ok',false,'reason','invalid_key'); end if;
  insert into public.tpl_license_domains(license_id,domain) values(lid,d) on conflict (license_id) do nothing;
  select domain into bound from public.tpl_license_domains where license_id=lid;
  if bound <> d then return jsonb_build_object('ok',false,'reason','other_domain'); end if;
  update public.tpl_license_domains set last_seen=now() where license_id=lid;
  return jsonb_build_object('ok',true);
end $$;
revoke all on function public.tpl_check_license(text,text,text) from public;
grant execute on function public.tpl_check_license(text,text,text) to anon, authenticated;

-- Admin: lepas kunci domain bila pembeli pindah blog.
create or replace function public.tpl_admin_reset_domain(p_license uuid) returns void
language plpgsql security definer set search_path=public as $$
begin
  if not coalesce(is_admin(),false) then raise exception 'forbidden'; end if;
  delete from public.tpl_license_domains where license_id=p_license;
end $$;
revoke all on function public.tpl_admin_reset_domain(uuid) from public, anon;
grant execute on function public.tpl_admin_reset_domain(uuid) to authenticated;
