#!/usr/bin/env python3
"""Membuat halaman penjualan (ID + EN) dari kerangka index.html. Jalankan dari ROOT repo: python3 tools/build_shop.py
Halaman yang dibuat: beli, pesanan, akun, lisensi, detail-berbayar-contoh. Juga menambah menu Akun/Lisensi ke halaman lama
(aman dijalankan ulang). Semua teks panjang ada di bagian COPY di bawah."""
import re, os, io
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rd = lambda p: io.open(os.path.join(R, p), encoding="utf-8").read()
def wr(p, s):
    os.makedirs(os.path.dirname(os.path.join(R, p)) or R, exist_ok=True)
    io.open(os.path.join(R, p), "w", encoding="utf-8").write(s)

base = {"id": rd("index.html"), "en": rd("en/index.html")}
def cut(s, a, b, inc=True):
    i = s.index(a); j = s.index(b, i) + (len(b) if inc else 0); return s[i:j]
HDR = {l: cut(base[l], '<header class="bar"', '</header>') for l in base}
FTR = {l: cut(base[l], '<footer class="ft">', '</dialog>') for l in base}

NAV_T = {
 "id": dict(all="Semua template", gwm="GWM Magazine", det="Detail template", pat="Patch notes", acc="Akun", mine="Pembelian saya", lic="Lisensi &amp; refund", more="Lainnya", other="English", otherhref="/en/"),
 "en": dict(all="All templates", gwm="GWM Magazine", det="Template details", pat="Patch notes", acc="Account", mine="My purchases", lic="License &amp; refunds", more="More", other="Bahasa Indonesia", otherhref="/"),
}
def nav(l, active, other_path):
    t = NAV_T[l]; p = "/en/" if l == "en" else "/"
    def a(href, label, key): return '<a href="%s"%s>%s</a>' % (href, ' aria-current="page"' if key == active else "", label)
    return ('<nav class="nav" aria-label="Menu">' + a(p, t["all"], "all") + '<h4>%s</h4>' % t["gwm"] + a(p + "gwm-majalah.html", t["det"], "det") + a(p + "patch.html", t["pat"], "pat")
        + '<h4>GWM Drama</h4>' + a(p + "gwm-drama.html", t["det"], "drama")
        + '<h4>%s</h4>' % t["acc"] + a(p + "akun.html", t["mine"], "mine") + a(p + "lisensi.html", t["lic"], "lic")
        + '<h4>%s</h4><a href="https://docs.gowithdme.com">Docs</a><a href="%s">%s</a></nav>' % (t["more"], other_path or t["otherhref"], t["other"]))

def head(l, title, desc, canon, noindex, css):
    robots = '<meta name="robots" content="noindex,nofollow">' if noindex else ""
    alt = ""
    if not noindex:
        alt = '<link rel="alternate" hreflang="id" href="https://template.gowithdme.com/%s"><link rel="alternate" hreflang="en" href="https://template.gowithdme.com/en/%s">' % (canon, canon)
    return ('<!DOCTYPE html><html lang="%s"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#ffffff">'
      '<title>%s</title><meta name="description" content="%s">%s<link rel="canonical" href="https://template.gowithdme.com/%s%s">%s'
      '<meta property="og:type" content="website"><meta property="og:site_name" content="GoWithDME"><meta property="og:title" content="%s"><meta property="og:description" content="%s"><meta property="og:image" content="https://template.gowithdme.com/assets/og-template%s.png"><meta name="twitter:card" content="summary_large_image">'
      '<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml"><link rel="icon" href="/assets/favicon-32.png" sizes="32x32"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">'
      '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap">'
      '<script src="/js/theme.js"></script><link rel="stylesheet" href="/css/docs.css?v=4"><link rel="stylesheet" href="/css/template-docs.css?v=4">%s</head><body>\n') % (
      l, title, desc, robots, "en/" if l == "en" else "", canon, alt, title, desc, "-en" if l == "en" else "", css)

def page(l, fname, title, desc, body, active, scripts, noindex=True, extra_css='<link rel="stylesheet" href="/css/shop.css?v=1">'):
    other = ("/" if l == "en" else "/en/") + fname
    return (head(l, title, desc, fname, noindex, extra_css) + HDR[l] + '\n<div class="wrap">\n' + nav(l, active, other)
      + '\n<main id="isi" class="tpl shop"><article class="legal">' + body + '</article></main>\n<aside class="toc"></aside>\n</div>\n' + FTR[l]
      + '\n<script>document.getElementById("year").textContent=new Date().getFullYear()</script>\n<script src="/js/ui.js?v=5"></script>\n'
      + '<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js"></script><script src="/js/config.js"></script><script src="/js/app.js?v=5"></script>'
      + scripts + '</body></html>')

SH = '<script src="/js/shop.js?v=1"></script>'
COPY = {
 "beli": {"id": ("Checkout | GoWithDME Template", "Selesaikan pembelian template.", "Checkout", "Selesaikan pesanan Anda. Langkah berikutnya: transfer dan unggah bukti bayar.", "Memuat…"),
          "en": ("Checkout | GoWithDME Templates", "Complete your template purchase.", "Checkout", "Complete your order. Next: transfer and upload your payment proof.", "Loading…")},
 "pesanan": {"id": ("Pesanan | GoWithDME Template", "Status pesanan template.", "Pesanan", "Bayar, unggah bukti, lalu unduh template setelah dikonfirmasi.", "Memuat…"),
             "en": ("Order | GoWithDME Templates", "Template order status.", "Order", "Pay, upload your proof, then download once confirmed.", "Loading…")},
 "akun": {"id": ("Pembelian Saya | GoWithDME Template", "Lisensi dan pesanan Anda.", "Pembelian saya", "Lisensi, unduhan, dan riwayat pesanan Anda.", "Memuat…"),
          "en": ("My Purchases | GoWithDME Templates", "Your licenses and orders.", "My purchases", "Your licenses, downloads and order history.", "Loading…")},
}
for key, scr in (("beli", "shop-beli"), ("pesanan", "shop-pesanan"), ("akun", "shop-akun")):
    for l in ("id", "en"):
        t, d, h1, lead, load = COPY[key][l]
        idv = {"beli": "co", "pesanan": "od", "akun": "ak"}[key]
        sub = '<p class="tpl-lead lead" id="coTitle">%s</p>' % lead if key == "beli" else '<p class="tpl-lead lead">%s</p>' % lead
        body = '<header class="tpl-hero hero"><h1>%s</h1>%s</header><section><div id="%s"><p class="sh-empty">%s</p></div></section>' % (h1, sub, idv, load)
        wr(("en/" if l == "en" else "") + key + ".html",
           page(l, key + ".html", t, d, body, "mine", SH + '<script src="/js/%s.js?v=1"></script>' % scr))

# ---------------- Lisensi & refund (RINGKAS, WAJIB ditinjau pemilik sebelum dipakai) ----------------
LIC = {
 "id": ("Lisensi &amp; Refund Template | GoWithDME", "Aturan pemakaian lisensi, pembaruan, dan pengembalian dana template berbayar GoWithDME.", "Lisensi &amp; Refund",
  "Berlaku untuk template berbayar di template.gowithdme.com. Template gratis mengikuti syaratnya masing-masing.", [
  ("Apa yang Anda beli", "<p>Satu lisensi memberi hak <b>memakai</b> template pada blog milik Anda sendiri, termasuk blog komersial, dan mengunduh semua versinya, termasuk pembaruan yang dirilis kemudian. Lisensi terikat ke akun GoWithDME yang membeli.</p>"),
  ("Yang boleh", "<ul><li>Memasang dan mengubah template untuk blog Anda atau blog klien Anda (satu lisensi per klien).</li><li>Menyesuaikan warna, tata letak, dan kode untuk kebutuhan blog tersebut.</li></ul>"),
  ("Yang tidak boleh", "<ul><li>Menjual ulang, membagikan, atau mengunggah berkas template (asli maupun yang sudah diubah) ke tempat lain.</li><li>Membagikan kunci lisensi atau akun kepada orang lain.</li><li>Menghapus kredit atau hak cipta bawaan template, kecuali ditulis lain pada halaman produknya.</li></ul>"),
  ("Pembayaran", "<p>Pembayaran lewat transfer bank atau QRIS. Total yang harus dibayar termasuk <b>kode unik</b> 1–499 rupiah supaya transfer mudah dicocokkan. Pesanan yang belum ada bukti bayar akan kedaluwarsa dalam 24 jam. Setelah bukti diterima, kami konfirmasi paling lama 1×24 jam; unduhan terbuka begitu pesanan lunas.</p>"),
  ("Refund", "<p>Karena produk digital, pembelian tidak dapat dibatalkan setelah berkas diunduh, kecuali: (1) berkas rusak atau tidak dapat dipasang dan tidak bisa kami perbaiki, atau (2) tidak sesuai dengan yang dijanjikan di halaman produk. Ajukan dalam <b>7 hari</b> sejak pembayaran lewat WhatsApp atau email di bagian Bantuan dengan menyebut nomor pesanan. Bila disetujui, dana dikembalikan ke rekening asal dan lisensi dicabut.</p>"),
  ("Dukungan", "<p>Pertanyaan pemasangan dan kendala berkas dijawab lewat <a href=\"https://gowithdme.com/id/bantuan#kontak\">halaman Bantuan</a>. Kami dapat mencabut lisensi bila terbukti ada pelanggaran syarat di atas.</p>")]),
 "en": ("License &amp; Refunds | GoWithDME Templates", "License use, updates and refund rules for paid GoWithDME templates.", "License &amp; Refunds",
  "Applies to paid templates at template.gowithdme.com. Free templates follow their own terms.", [
  ("What you get", "<p>One license lets you <b>use</b> the template on your own blog, including commercial ones, and download every version, including later updates. The license is tied to the GoWithDME account that bought it.</p>"),
  ("Allowed", "<ul><li>Install and customize the template for your blog or a client's blog (one license per client).</li><li>Adjust colors, layout and code for that blog.</li></ul>"),
  ("Not allowed", "<ul><li>Reselling, sharing or re-uploading the template file (original or modified) elsewhere.</li><li>Sharing your license key or account with others.</li><li>Removing built-in credits or copyright notices unless the product page says otherwise.</li></ul>"),
  ("Payment", "<p>Pay by bank transfer or QRIS. The total includes a <b>unique code</b> of 1–499 rupiah so we can match your transfer. Orders without payment proof expire after 24 hours. Once we receive your proof we confirm within 1×24 hours; downloads open as soon as the order is paid.</p>"),
  ("Refunds", "<p>Because the product is digital, purchases cannot be cancelled once the file is downloaded, except when (1) the file is broken or cannot be installed and we cannot fix it, or (2) it does not match what the product page promises. Request within <b>7 days</b> of payment through WhatsApp or the email on the Help page, quoting your order number. If approved, the money is returned to the original account and the license is revoked.</p>"),
  ("Support", "<p>Installation questions and file problems are handled through the <a href=\"https://gowithdme.com/en/help#contact\">Help page</a>. We may revoke a license if the terms above are clearly violated.</p>")]),
}
for l in ("id", "en"):
    t, d, h1, lead, secs = LIC[l]
    body = '<header class="tpl-hero hero"><h1>%s</h1><p class="tpl-lead lead">%s</p></header>' % (h1, lead) + "".join('<section><h2>%s</h2>%s</section>' % s for s in secs)
    wr(("en/" if l == "en" else "") + "lisensi.html", page(l, "lisensi.html", t, d, body, "lic", "<script>/* tanpa skrip khusus */</script>", noindex=False))

# ---------------- Contoh halaman detail template BERBAYAR (salin lalu ubah) ----------------
DET = {
 "id": ("Template Blogger Premium: GWM Premium (contoh)", "Contoh halaman detail template berbayar. Salin file ini, ganti slug dan isi.", "Template Blogger Premium: GWM Premium",
  "Salin halaman ini untuk template berbayar Anda. Harga, tombol beli, dan status lisensi terisi otomatis dari tabel tpl_products.", "Pratinjau", "Yang Anda dapat", "Pertanyaan yang sering diajukan",
  [("Satu berkas XML", "Pasang lewat Cadangkan/Pulihkan di Blogger."), ("Lisensi seumur hidup", "Sekali bayar, semua pembaruan versi gratis."), ("Dukungan pemasangan", "Tanya lewat halaman Bantuan.")],
  [("Bagaimana cara bayarnya?", "Transfer bank atau QRIS. Setelah unggah bukti, kami konfirmasi maksimal 1×24 jam, lalu tombol Unduh terbuka."), ("Bolehkah dipakai untuk blog klien?", "Boleh, satu lisensi per klien. Lihat halaman Lisensi &amp; Refund."), ("Bagaimana kalau berkasnya bermasalah?", "Hubungi kami dalam 7 hari; bila tidak bisa diperbaiki, dana dikembalikan.")], "Lihat Demo"),
 "en": ("Premium Blogger Template: GWM Premium (sample)", "Sample detail page for a paid template. Copy this file, change the slug and the copy.", "Premium Blogger Template: GWM Premium",
  "Copy this page for your paid template. Price, buy button and license state fill in automatically from the tpl_products table.", "Preview", "What you get", "Frequently asked questions",
  [("One XML file", "Install through Backup/Restore in Blogger."), ("Lifetime license", "Pay once, all version updates are free."), ("Install support", "Ask through the Help page.")],
  [("How do I pay?", "Bank transfer or QRIS. After you upload proof we confirm within 1×24 hours, then the Download button unlocks."), ("Can I use it on client blogs?", "Yes, one license per client. See the License &amp; Refunds page."), ("What if the file has a problem?", "Contact us within 7 days; if we cannot fix it, you get a refund.")], "View Demo"),
}
for l in ("id", "en"):
    t, d, h1, lead, pv, inc, faq, feats, qs, demo = DET[l]
    body = ('<header class="tpl-hero"><h1>%s</h1><p class="tpl-lead">%s</p><div data-buybox="gwm-premium"></div>'
            '<p class="tpl-cta"><a class="tpl-btn" href="https://demo-gowithdme.blogspot.com/" target="_blank" rel="noopener">%s</a></p></header>' % (h1, lead, demo)
            + '<section><h2>%s</h2><div class="tpl-shots"><figure class="tpl-fig"><picture><source type="image/webp" srcset="/assets/tpl-demo-light.webp"><img src="/assets/tpl-demo-light.jpg" width="900" height="1598" loading="lazy" decoding="async" alt=""></picture></figure>'
              '<figure class="tpl-fig"><picture><source type="image/webp" srcset="/assets/tpl-demo-dark.webp"><img src="/assets/tpl-demo-dark.jpg" width="900" height="1598" loading="lazy" decoding="async" alt=""></picture></figure></div></section>' % pv
            + '<section><h2>%s</h2><div class="tpl-grid tpl-3">' % inc + "".join("<div class='tpl-card'><h3>%s</h3><p>%s</p></div>" % f for f in feats) + '</div></section>'
            + '<section><h2>%s</h2>' % faq + "".join("<details class='tpl-q'><summary>%s</summary><p>%s</p></details>" % q for q in qs) + '</section>')
    wr(("en/" if l == "en" else "") + "detail-berbayar-contoh.html", page(l, "detail-berbayar-contoh.html", t, d, body, "det", SH))

# ---------------- Tambahkan menu + skrip ke halaman lama ----------------
for l, pre in (("id", ""), ("en", "en/")):
    p = "/en/" if l == "en" else "/"
    t = NAV_T[l]
    for f in ("index.html", "gwm-majalah.html", "patch.html", "login.html"):
        fp = pre + f; s = rd(fp)
        if "akun.html" not in s:
            s = s.replace('<h4>%s</h4><a href="https://docs' % t["more"], '<h4>%s</h4><a href="%sakun.html">%s</a><a href="%slisensi.html">%s</a><h4>%s</h4><a href="https://docs' % (t["acc"], p, t["mine"], p, t["lic"], t["more"]), 1)
        if f != "login.html" and "shop.js" not in s:
            s = s.replace('<script src="/js/app.js?v=4"></script>', '<script src="/js/app.js?v=4"></script><script src="/js/shop.js?v=1"></script>', 1)
            s = s.replace('<link rel="stylesheet" href="/css/template-docs.css?v=4">', '<link rel="stylesheet" href="/css/template-docs.css?v=4"><link rel="stylesheet" href="/css/shop.css?v=1">', 1)
        wr(fp, s)
# pencarian halaman
ui = rd("js/ui.js")
if "akun.html" not in ui:
    ui = ui.replace('[b+"patch.html",', '[b+"akun.html",en?"My purchases":"Pembelian saya","license lisensi pesanan order akun account beli buy invoice"],[b+"lisensi.html",en?"License & refunds":"Lisensi & refund","refund syarat terms lisensi license"],[b+"patch.html",', 1)
    wr("js/ui.js", ui)
# sitemap & robots
sm = rd("sitemap.xml")
if "lisensi" not in sm:
    sm = sm.replace("</urlset>", '<url><loc>https://template.gowithdme.com/lisensi</loc></url><url><loc>https://template.gowithdme.com/en/lisensi</loc></url></urlset>'); wr("sitemap.xml", sm)
rb = rd("robots.txt")
if "pesanan" not in rb:
    rb = rb.replace("Disallow: /login.html\n", "Disallow: /login.html\nDisallow: /beli.html\nDisallow: /pesanan.html\nDisallow: /akun.html\nDisallow: /detail-berbayar-contoh.html\nDisallow: /en/beli.html\nDisallow: /en/pesanan.html\nDisallow: /en/akun.html\nDisallow: /en/detail-berbayar-contoh.html\n"); wr("robots.txt", rb)
print("selesai")
