#!/usr/bin/env python3
"""Membuat halaman "Cara Pasang Template GWM Drama" (ID + EN) dari kerangka lisensi.html.
Jalankan dari ROOT repo: python3 tools/build_cara_pasang.py   (aman diulang)
Yang dibuat/diubah: cara-pasang.html, en/cara-pasang.html, menu di semua halaman, pencarian (js/ui.js), sitemap.xml."""
import re, os, io, glob
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rd = lambda p: io.open(os.path.join(R, p), encoding="utf-8").read()
wr = lambda p, s: io.open(os.path.join(R, p), "w", encoding="utf-8").write(s)
HELP = {"id": "https://gowithdme.com/id/bantuan#kontak", "en": "https://gowithdme.com/en/help#contact"}
def co(kind, icon, html): return '<div class="co %s"><b>%s</b><div>%s</div></div>' % (kind, icon, html)
def steps(items): return '<ol class="tpl-steps">' + "".join("<li><b>%s</b><span>%s</span></li>" % i for i in items) + "</ol>"
def sec(h, body, i=None): return '<section%s><h2%s>%s</h2>%s</section>' % (' aria-labelledby="%s"' % i if i else "", ' id="%s"' % i if i else "", h, body)

C = {
"id": dict(
 title="Cara Pasang Template GWM Drama v5.3 | GoWithDME",
 desc="Panduan pasang template GWM Drama v5.3 di Blogger, langkah demi langkah, tanpa perlu bisa coding.",
 h1="Cara Pasang Template GWM Drama v5.3",
 lead="Tidak perlu bisa coding. Ikuti 4 langkah ini, kira-kira 5 menit. Kamu cuma butuh <b>file template</b> dan <b>kunci lisensi</b> dari pembelianmu.",
 body=[
  sec("Sebelum mulai", "<ul><li>Pembayaran kamu sudah <b>dikonfirmasi</b> (kamu akan menerima email tanda terima).</li><li>Siapkan <b>kunci lisensi</b> yang bentuknya <code>GWM-XXXX-XXXX-XXXX-XXXX</code>. Ada di email tanda terima dan di halaman <a href=\"/akun.html\">Pembelian saya</a>.</li><li>Punya blog di Blogger. Satu lisensi untuk <b>satu blog</b>, dan template hanya jalan di alamat blog yang kamu tulis saat memesan.</li></ul>", "sebelum"),
  sec("Langkah 1: Download file template", steps([("Masuk ke akunmu", "Buka <a href=\"/login.html\">halaman masuk</a>, lalu login dengan akun yang sama saat membeli."), ("Buka Pembelian saya", "Klik menu <b>Pembelian saya</b>. Di situ ada tombol <b>Unduh</b> untuk GWM Drama."), ("Simpan filenya", "File berakhiran <code>.xml</code>. Simpan di tempat yang mudah dicari, misalnya folder Download. <b>Jangan dibuka atau diubah</b>, langsung dipakai apa adanya.")]), "langkah1"),
  sec("Langkah 2: Upload ke Blogger", steps([("Buka Tema", "Masuk ke Blogger, pilih blogmu, lalu klik <b>Tema</b> di menu kiri."), ("Cadangkan dulu (disarankan)", "Klik panah ▼ di samping tombol <b>Sesuaikan</b>, pilih <b>Cadangkan/Pulihkan</b>, lalu <b>Cadangkan</b>. Ini supaya tema lamamu aman kalau suatu hari ingin kembali."), ("Pulihkan dengan file baru", "Di jendela yang sama, klik <b>Pulihkan</b> (atau <b>Upload</b>), pilih file <code>.xml</code> tadi, tunggu sampai selesai.")]) + co("warn", "!", "<p>Tema lama akan <b>tergantikan</b>. Widget dan isi tata letak lama bisa berubah, jadi cadangkan dulu.</p>"), "langkah2"),
  sec("Langkah 3: Isi kunci lisensi", steps([("Buka Tata Letak", "Di Blogger, klik <b>Tata Letak</b> di menu kiri."), ("Cari kotak Kunci Lisensi GWM", "Klik <b>Edit</b> pada kotak <b>Kunci Lisensi GWM</b>."), ("Tempel kuncinya", "Tempel kunci lisensimu di kolom isi, lalu klik <b>Simpan</b>. Tulis persis seperti aslinya: huruf besar semua, tanpa spasi atau tanda kutip.")]) + co("tip", "i", "<p>Kotak Kunci Lisensi tidak terlihat? Buka <b>Tema &gt; Sesuaikan</b> dan isi kolom <b>Kunci lisensi (cadangan)</b>. Hasilnya sama saja.</p>"), "langkah3"),
  sec("Langkah 4: Cek hasilnya", "<p>Buka <b>alamat blogmu yang asli</b> (misalnya <code>namablog.blogspot.com</code>), bukan tombol Pratinjau di Blogger. Kalau tidak ada tulisan merah di bagian atas halaman, template sudah aktif. Selesai! 🎉</p><p>Baru dipasang tapi tampilan masih lama? Tutup tab lalu buka lagi, atau coba lewat jendela penyamaran.</p>", "langkah4"),
  sec("Muncul tulisan merah di blog? Ini artinya", "<details class='tpl-q'><summary>\"Kunci lisensi belum diisi\"</summary><p>Kuncinya belum ditempel. Ulangi Langkah 3.</p></details><details class='tpl-q'><summary>\"Kunci lisensi tidak valid\"</summary><p>Ada yang salah ketik atau terpotong. Salin ulang kunci dari email tanda terima atau halaman Pembelian saya, lalu tempel lagi. Pastikan huruf besar dan tidak ada spasi.</p></details><details class='tpl-q'><summary>\"Kunci lisensi ini terdaftar untuk domain lain\"</summary><p>Kunci ini terikat ke alamat blog yang kamu tulis saat memesan, dan alamat blog yang sekarang berbeda. Cek ejaan alamat tadi. Kalau memang pindah blog, lihat bagian di bawah.</p></details><details class='tpl-q'><summary>\"Alamat (domain) blog ini tidak dikenali\"</summary><p>Hubungi kami dan sebutkan alamat blogmu, nanti kami bantu cek.</p></details><details class='tpl-q'><summary>Tulisan merahnya lain dari itu</summary><p>Tidak apa-apa. Foto layarnya dan kirim ke kami lewat <a href=\"%s\">halaman Bantuan</a>.</p></details>" % HELP["id"], "banner"),
  sec("Mau pindah blog?", "<p>Satu kunci hanya untuk satu blog. Kalau kamu pindah ke blog baru atau ganti alamat, kami bantu <b>membuka kuncinya</b>:</p><ol><li>Hubungi kami lewat <a href=\"%s\">halaman Bantuan</a> atau email <a href=\"mailto:info@gowithdme.com\">info@gowithdme.com</a>.</li><li>Tulis <b>kunci lisensi</b> dan <b>alamat blog barumu</b>.</li><li>Hapus kunci dari kotak Kunci Lisensi di blog lama, supaya blog lama tidak merebut kuncinya lagi.</li><li>Setelah kami konfirmasi, pasang template dan kunci di blog baru (Langkah 2 dan 3).</li></ol><p>Untuk blog <b>klien</b> atau blog tambahan, dibutuhkan lisensi sendiri. Lihat <a href=\"/lisensi.html\">Lisensi &amp; Refund</a>.</p>" % HELP["id"], "pindah"),
 ],
 menu="Cara pasang", sq="cara pasang install tutorial panduan kunci lisensi blogger pulihkan restore"),
"en": dict(
 title="How to Install the GWM Drama v5.3 Template | GoWithDME",
 desc="Step-by-step guide to installing the GWM Drama v5.3 template on Blogger. No coding needed.",
 h1="How to Install the GWM Drama v5.3 Template",
 lead="No coding needed. Follow these 4 steps, about 5 minutes. All you need is the <b>template file</b> and your <b>license key</b>.",
 body=[
  sec("Before you start", "<ul><li>Your payment has been <b>confirmed</b> (you will get a receipt email).</li><li>Have your <b>license key</b> ready. It looks like <code>GWM-XXXX-XXXX-XXXX-XXXX</code> and is in the receipt email and on <a href=\"/en/akun.html\">My purchases</a>.</li><li>A Blogger blog. One license covers <b>one blog</b>, and the template only works on the blog address you gave when ordering.</li></ul>", "sebelum"),
  sec("Step 1: Download the template file", steps([("Sign in", "Open the <a href=\"/en/login.html\">sign-in page</a> and use the same account you bought with."), ("Open My purchases", "Click <b>My purchases</b>. You will see a <b>Download</b> button for GWM Drama."), ("Save the file", "It ends in <code>.xml</code>. Keep it somewhere easy to find, like your Downloads folder. <b>Do not open or edit it</b>, use it as it is.")]), "langkah1"),
  sec("Step 2: Upload to Blogger", steps([("Open Theme", "Go to Blogger, pick your blog, then click <b>Theme</b> in the left menu."), ("Back up first (recommended)", "Click the ▼ arrow next to the <b>Customize</b> button, choose <b>Backup/Restore</b>, then <b>Download</b>. This keeps your old theme safe."), ("Restore with the new file", "In the same window click <b>Restore</b> (or <b>Upload</b>), choose the <code>.xml</code> file, and wait until it finishes.")]) + co("warn", "!", "<p>Your old theme will be <b>replaced</b>. Widgets and layout may change, so back up first.</p>"), "langkah2"),
  sec("Step 3: Enter your license key", steps([("Open Layout", "In Blogger click <b>Layout</b> in the left menu."), ("Find the GWM License Key box", "Click <b>Edit</b> on the <b>Kunci Lisensi GWM</b> box."), ("Paste your key", "Paste your license key into the content field and click <b>Save</b>. Write it exactly as given: all capitals, no spaces, no quotes.")]) + co("tip", "i", "<p>Can't see the license box? Open <b>Theme &gt; Customize</b> and fill in <b>Kunci lisensi (cadangan)</b>. It works the same.</p>"), "langkah3"),
  sec("Step 4: Check the result", "<p>Open your <b>real blog address</b> (like <code>yourblog.blogspot.com</code>), not Blogger's Preview button. If there is no red message at the top, the template is active. Done! 🎉</p><p>Still seeing the old look? Close the tab and open it again, or try a private window.</p>", "langkah4"),
  sec("Red message on your blog? Here is what it means", "<details class='tpl-q'><summary>\"Kunci lisensi belum diisi\" (key not entered)</summary><p>The key hasn't been pasted yet. Repeat Step 3.</p></details><details class='tpl-q'><summary>\"Kunci lisensi tidak valid\" (key not valid)</summary><p>There is a typo or the key got cut off. Copy it again from your receipt email or My purchases and paste it again. Keep capitals and no spaces.</p></details><details class='tpl-q'><summary>\"Terdaftar untuk domain lain\" (registered to another domain)</summary><p>The key is tied to the blog address you gave when ordering, and this blog's address is different. Check the spelling of that address. If you really are moving blogs, see below.</p></details><details class='tpl-q'><summary>\"Alamat (domain) blog ini tidak dikenali\" (domain not recognised)</summary><p>Contact us with your blog address and we will check it.</p></details><details class='tpl-q'><summary>A different red message</summary><p>No problem. Take a screenshot and send it through the <a href=\"%s\">Help page</a>.</p></details>" % HELP["en"], "banner"),
  sec("Moving to another blog?", "<p>One key works for one blog. If you move to a new blog or change address, we will <b>unlock the key</b> for you:</p><ol><li>Contact us through the <a href=\"%s\">Help page</a> or email <a href=\"mailto:info@gowithdme.com\">info@gowithdme.com</a>.</li><li>Include your <b>license key</b> and the <b>new blog address</b>.</li><li>Clear the key from the license box on your old blog so it can't grab the key again.</li><li>Once we confirm, install the template and key on the new blog (Steps 2 and 3).</li></ol><p>Client blogs or extra blogs need their own license. See <a href=\"/en/lisensi.html\">License &amp; Refunds</a>.</p>" % HELP["en"], "pindah"),
 ],
 menu="How to install", sq="install tutorial guide how to license key blogger restore"),
}

for l in ("id", "en"):
    pre = "en/" if l == "en" else ""
    c = C[l]; s = rd(pre + "lisensi.html")
    s = re.sub(r'<a href="(?:/en/|/)cara-pasang\.html"[^>]*>.*?</a>', "", s)   # supaya aman diulang (tidak dobel)
    q = lambda t: t.replace("&", "&amp;")
    s = re.sub(r"<title>.*?</title>", "<title>%s</title>" % q(c["title"]), s, 1)
    s = re.sub(r'<meta name="description" content=".*?">', '<meta name="description" content="%s">' % c["desc"], s, 1)
    s = re.sub(r'(og:title" content=")[^"]*', r"\g<1>" + q(c["title"]), s, 1)
    s = re.sub(r'(og:description" content=")[^"]*', r"\g<1>" + c["desc"], s, 1)
    s = s.replace("lisensi.html", "cara-pasang.html", 0)
    s = re.sub(r'(<link rel="canonical" href="[^"]*?)lisensi(\.html)?"', r'\1cara-pasang\2"', s, 1)
    s = re.sub(r'(<link rel="alternate" hreflang="[a-z]+" href="[^"]*?)lisensi(\.html)?"', r'\1cara-pasang\2"', s)
    main = '<main id="isi" class="tpl shop"><article class="legal"><header class="tpl-hero hero"><h1>%s</h1><p class="tpl-lead lead">%s</p></header>%s</article></main>' % (c["h1"], c["lead"], "".join(c["body"]))
    s = re.sub(r'<main id="isi".*?</main>', lambda m: main, s, 1, flags=re.S)
    # menu: lisensi tidak lagi aktif, tambah "Cara pasang" aktif
    s = re.sub(r'<a href="(/en/|/)lisensi\.html" aria-current="page">(.*?)</a>', r'<a href="\1lisensi.html">\2</a><a href="\1cara-pasang.html" aria-current="page">%s</a>' % c["menu"], s, 1)
    # tombol ganti bahasa harus menuju versi lain dari halaman INI, bukan dari halaman lisensi
    s = re.sub(r'<a href="[^"]*lisensi\.html">(English|Bahasa Indonesia)</a>', lambda m: '<a href="%scara-pasang.html">%s</a>' % ("/" if l == "en" else "/en/", m.group(1)), s, 1)
    wr(pre + "cara-pasang.html", s)

# menu di halaman lain (idempotent)
for f in glob.glob(os.path.join(R, "*.html")) + glob.glob(os.path.join(R, "en", "*.html")):
    rel = os.path.relpath(f, R).replace(os.sep, "/")
    if rel.endswith("cara-pasang.html"): continue
    s = rd(rel)
    if "cara-pasang.html" in s: continue
    en = rel.startswith("en/"); m = C["en" if en else "id"]["menu"]
    n = re.sub(r'(<a href="(/en/|/)lisensi\.html"[^>]*>.*?</a>)', lambda x: x.group(1) + '<a href="%scara-pasang.html">%s</a>' % (x.group(2), m), s, 1)
    if n != s: wr(rel, n)

# pencarian
ui = rd("js/ui.js")
if "cara-pasang" not in ui:
    ui = ui.replace('[b+"lisensi.html"', '[b+"cara-pasang.html",en?"How to install":"Cara pasang","%s %s"],[b+"lisensi.html"' % (C["id"]["sq"], C["en"]["sq"]), 1); wr("js/ui.js", ui)
# sitemap
sm = rd("sitemap.xml")
if "cara-pasang" not in sm:
    sm = sm.replace("</urlset>", '<url><loc>https://template.gowithdme.com/cara-pasang</loc></url><url><loc>https://template.gowithdme.com/en/cara-pasang</loc></url></urlset>'); wr("sitemap.xml", sm)
print("selesai")
