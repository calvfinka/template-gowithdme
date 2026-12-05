#!/usr/bin/env python3
"""Perbaiki versi di kartu beranda: tiap kartu memakai versi produknya sendiri (bukan versi GWM Magazine).
Jalankan dari ROOT repo situs: python3 tools/fix_versi_kartu.py   (aman diulang)"""
import io, os, glob, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rd = lambda p: io.open(os.path.join(R, p), encoding="utf-8").read()
wr = lambda p, s: io.open(os.path.join(R, p), "w", encoding="utf-8").write(s)
def sub(path, old, new, marker):
    s = rd(path)
    if marker in s: print("sudah:", path, "-", marker[:40]); return
    if old not in s: print("GAGAL: teks tidak ditemukan di", path, "-", old[:60]); sys.exit(1)
    wr(path, s.replace(old, new, 1)); print("diubah:", path)

# 1) versions.js: hanya kartu/tombol milik gwm-majalah yang diubah
sub("js/versions.js",
 'document.querySelectorAll(".tpl-card .tpl-meta").forEach(function(p){p.textContent="v"+top.version+" · "+date(top.release_date)});',
 'document.querySelectorAll(".tpl-card .tpl-meta").forEach(function(p){var c=p.closest(".tpl-card"),own=c&&c.getAttribute("data-product");if(own&&own!==SLUG)return;p.textContent="v"+top.version+" · "+date(top.release_date)});',
 'own!==SLUG')
sub("js/versions.js",
 'document.querySelectorAll("[data-dl]").forEach(function(b){b.dataset.ver=top.version});',
 'document.querySelectorAll("[data-dl]").forEach(function(b){if(b.dataset.slug&&b.dataset.slug!==SLUG)return;b.dataset.ver=top.version});',
 'b.dataset.slug!==SLUG')

# 2) shop.js: kartu produk lain mengambil versi terbarunya sendiri dari tpl_versions
sub("js/shop.js",
 'm.textContent=m.textContent+" · "+S.rp(p.price_idr)});',
 'm.textContent=m.textContent+" · "+S.rp(p.price_idr);\n      if(p&&c.hasAttribute("data-product"))S.latest(slug).then(function(v){if(v)m.textContent=m.textContent.replace(/^v[\\d.]+/,"v"+v)})});',
 'S.latest(slug).then(function(v){if(v)m.textContent=')

# 3) teks cadangan di kartu Drama (tampil sebentar sebelum data dimuat)
for f in ("index.html", "en/index.html"):
    s = rd(f)
    if 'class="tpl-meta">v2.0 · Premium</p>' in s: wr(f, s.replace('class="tpl-meta">v2.0 · Premium</p>', 'class="tpl-meta">v4.2 · Premium</p>', 1)); print("diubah:", f, "(teks cadangan v4.2)")

# 4) naikkan versi cache skrip agar browser memuat yang baru
n = 0
for f in glob.glob(os.path.join(R, "*.html")) + glob.glob(os.path.join(R, "en", "*.html")):
    rel = os.path.relpath(f, R).replace(os.sep, "/"); s = rd(rel); t = s.replace("versions.js?v=4", "versions.js?v=5").replace("shop.js?v=1", "shop.js?v=2")
    if t != s: wr(rel, t); n += 1
print("cache skrip dinaikkan di", n, "halaman")
