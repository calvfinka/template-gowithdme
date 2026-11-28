# template.gowithdme.com

Situs statis (HTML + JS vanilla + Supabase) untuk template Blogger GoWithDME. Terpisah dari repo blog.

- `index.html` daftar template · `t.html?s=<slug>` detail · `patch.html?s=<slug>&v=<versi>` patch notes
- `login.html` masuk/daftar (email + Google) · `admin.html` upload versi baru (khusus admin)
- `supabase/schema_template.sql` tabel, RLS, RPC `tpl_download`, bucket privat `templates`
- `supabase/seed_gowithdme_majalah.sql` + `seed/gowithdme-majalah-v10.2.xml` isi awal

## Setup sekali
1. Supabase SQL Editor (proyek yang sama dengan gowithdme.com): jalankan `supabase/schema_template.sql`.
2. Storage > bucket `templates` > upload `seed/gowithdme-majalah-v10.2.xml` ke path `gowithdme-majalah/v10.2.xml`, lalu jalankan `supabase/seed_gowithdme_majalah.sql`.
3. Supabase > Authentication > URL Configuration: tambahkan `https://template.gowithdme.com/**` ke Redirect URLs (wajib agar Google login dan konfirmasi email kembali ke sini).
4. Isi URL preview live di `admin.html` (Template baru / ubah info, slug `gowithdme-majalah`).

## Rilis versi baru
Buka `/admin.html` > Rilis versi baru > pilih template, isi versi, perubahan, file .xml. URL halaman tidak berubah; versi baru otomatis jadi "Terbaru".

## Data download / notifikasi update
Tabel `tpl_downloads` (user, template, versi, waktu). Daftar user yang belum memakai versi terbaru: `select * from tpl_update_targets;` (SQL Editor).
