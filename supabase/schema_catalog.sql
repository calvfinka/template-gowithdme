-- Katalog otomatis (sudah diterapkan lewat migrasi tpl_catalog_v1). Aman dijalankan ulang.
alter table public.tpl_products
  add column if not exists description text not null default '' check (length(description) <= 2000),
  add column if not exists features text not null default '' check (length(features) <= 3000),
  add column if not exists image_url text not null default '' check (image_url = '' or image_url ~ '^(https://|/)'),
  add column if not exists demo_url text not null default '' check (demo_url = '' or demo_url ~ '^https://');
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('tpl-images','tpl-images',true,2097152,array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
drop policy if exists tpl_img_admin_ins on storage.objects;
create policy tpl_img_admin_ins on storage.objects for insert to authenticated with check (bucket_id='tpl-images' and public.is_admin());
drop policy if exists tpl_img_admin_sel on storage.objects;
create policy tpl_img_admin_sel on storage.objects for select to authenticated using (bucket_id='tpl-images' and public.is_admin());

-- Pratinjau halaman produk (diatur dari admin > Penjualan Template > Produk & harga)
alter table public.tpl_products add column if not exists previews jsonb not null default '[]'::jsonb;
alter table public.tpl_products drop constraint if exists tpl_products_previews_chk;
alter table public.tpl_products add constraint tpl_products_previews_chk
  check (jsonb_typeof(previews)='array' and jsonb_array_length(previews)<=8 and length(previews::text)<=8000);
