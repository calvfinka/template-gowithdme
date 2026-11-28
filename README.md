# template.gowithdme.com (v3)

Halaman memakai HTML + CSS asli gowithdme.com/id|en/template (GWM Magazine v10.2). 
Supabase HANYA untuk login dan catatan download (fungsi `tpl_download`), serta membaca versi.

- `/` dan `/en/` daftar · `/gwm-majalah.html` dan `/en/gwm-majalah.html` detail · `/patch.html` patch notes
- `/login.html`
- `supabase/schema_template.sql` · `seed/gwm-majalah-v10.2.xml` · `patch-gowithdme-main/apply.py`

## Setup sekali
1. SQL Editor Supabase: jalankan `supabase/schema_template.sql` (aman diulang).
2. Storage > bucket `templates` (dibuat oleh SQL, privat) > upload `seed/gwm-majalah-v10.2.xml` ke path persis `gwm-majalah/v10.2.xml`.
3. Authentication > URL Configuration > Redirect URLs: tambah `https://template.gowithdme.com/**`.

## Rilis versi baru
admin.gowithdme.com > Kelola Template (khusus Pemilik). Daftar versi di sini dibaca dari tabel `tpl_versions`; bila gagal, HTML statis v10.2 yang tampil.

## Siapa yang belum update
`select * from tpl_update_targets('gwm-majalah','10.2');`
