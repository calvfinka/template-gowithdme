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

---
## v4: Penjualan template berbayar (baru)

Alur: **detail template → Beli → Checkout → Pesanan (transfer/QRIS + unggah bukti) → admin konfirmasi → lisensi + unduhan**.

Halaman baru (ID + EN): `beli.html?slug=…`, `pesanan.html?id=…`, `akun.html` (lisensi & riwayat), `lisensi.html` (syarat lisensi & refund), `detail-berbayar-contoh.html` (salin untuk template berbayar baru).
JS/CSS: `js/shop.js` (alat bersama + tombol Beli otomatis), `js/shop-beli.js`, `js/shop-pesanan.js`, `js/shop-akun.js`, `css/shop.css`.
Halaman dibuat ulang dengan `python3 tools/build_shop.py` (aman diulang).

### Pasang
1. SQL Editor: jalankan `supabase/schema_sales.sql` (sudah diterapkan ke proyek lewat migrasi `tpl_sales_v1`; aman diulang).
2. Panel admin > **Penjualan Template** > tab **Pembayaran**: isi rekening, WhatsApp, dan (opsional) unggah gambar QRIS.
3. Tab **Produk & harga**: tambah produk (mis. `gwm-premium`), isi harga, lalu **Unggah versi baru** (berkas masuk bucket terjaga `templates-paid`).
4. Salin `detail-berbayar-contoh.html` jadi halaman produk Anda; ganti `data-buybox="gwm-premium"` dan teksnya. Tambahkan kartu di `index.html` dengan tombol `data-dl data-slug="gwm-premium"` (otomatis jadi tombol **Beli Rp…** bila harganya > 0).

### Aturan penting
- Harga 0 = gratis (alur lama tidak berubah). Harga > 0 = berbayar; berkas wajib di bucket `templates-paid` (dipaksa oleh database).
- Unduhan berbayar dicek di server (`tpl_get_download`) dan di storage (policy lisensi), bukan hanya di tombol.
- Pesanan & lisensi tidak bisa ditulis langsung dari browser; hanya lewat fungsi `tpl_create_order`, `tpl_submit_proof`, `tpl_admin_confirm`, dst.
- Kode unik 1–499 ditambah ke total agar transfer mudah dicocokkan. Pesanan tanpa bukti kedaluwarsa 24 jam.
- Payment gateway (Midtrans/Xendit) nanti cukup memanggil `tpl_mark_paid(order_id, null)` dari Edge Function (service_role); kolom `gateway_ref` sudah disiapkan.
- **Tinjau `lisensi.html`** (syarat & refund) dan sesuaikan sebelum dipakai jualan.
