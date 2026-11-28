# template.gowithdme.com (v2, Opsi A: statis)

Halaman memakai HTML + CSS asli gowithdme.com/id|en/template (GWM Magazine v10.2). Daftar template ada di kode (statis).
Supabase HANYA untuk login dan catatan download (fungsi `tpl_download`).

- `/` dan `/en/` daftar · `/gwm-majalah.html` dan `/en/gwm-majalah.html` detail · `/patch.html` patch notes
- `/login.html` · `/admin.html` (upload file versi baru, khusus admin)
- `supabase/schema_template.sql` · `seed/gwm-majalah-v10.2.xml` · `patch-gowithdme-main/apply.py`

## Setup sekali
1. SQL Editor Supabase: jalankan `supabase/schema_template.sql` (aman diulang).
2. Storage > bucket `templates` (dibuat oleh SQL, privat) > upload `seed/gwm-majalah-v10.2.xml` ke path persis `gwm-majalah/v10.2.xml`.
3. Authentication > URL Configuration > Redirect URLs: tambah `https://template.gowithdme.com/**`.

## Rilis versi baru (URL tidak berubah)
1. `/admin.html`: pilih template, isi versi (mis. 10.3), upload .xml.
2. Di `gwm-majalah.html` dan `en/gwm-majalah.html` ganti `data-ver="10.2"` pada tombol Download jadi versi baru; tambahkan blok versi di `patch.html` dan `en/patch.html`; commit dan push.

## Siapa yang belum update
`select * from tpl_update_targets('gwm-majalah','10.2');`
