#!/usr/bin/env python3
"""Kurangi kedip/siluet saat pindah halaman:
 1) elemen yang diganti JS setelah data siap (teks tombol akun, versi/harga kartu, tombol Beli/Unduh, kotak beli)
    disembunyikan (tata letak tetap) sampai datanya siap, dengan pengaman 2,5 detik;
 2) warna latar/tema-browser langsung benar di tema gelap (tanpa kilat putih);
 3) transisi halus antar-halaman di browser yang mendukung (header tetap diam).
Jalankan dari ROOT repo situs: python3 tools/fix_kedip_halaman.py   (aman diulang)"""
import io, os, re, glob, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rd = lambda p: io.open(os.path.join(R, p), encoding="utf-8").read()
wr = lambda p, s: io.open(os.path.join(R, p), "w", encoding="utf-8").write(s)
def sub(path, old, new, marker):
    s = rd(path)
    if marker in s: print("sudah:", path, "-", marker); return
    if old not in s: print("GAGAL: teks tidak ditemukan di", path, "-", old[:70]); sys.exit(1)
    wr(path, s.replace(old, new, 1)); print("diubah:", path)

# --- theme.js
sub("js/theme.js",
 'function set(t,save){root.setAttribute("data-theme",t);',
 'var tm=document.querySelector(\'meta[name="theme-color"]\');\n  function set(t,save){root.setAttribute("data-theme",t);root.style.colorScheme=t;if(tm)tm.setAttribute("content",t==="dark"?"#161618":"#ffffff");',
 'root.style.colorScheme')
sub("js/theme.js",
 'document.addEventListener("DOMContentLoaded",function(){',
 '/* anti-kedip: bagian yang diganti JS disembunyikan sampai siap (css/docs.css); pengaman 2,5 dtk bila data lambat/gagal */\n  root.classList.add("gwm-w-acc","gwm-w-shop");\n  window.gwmReveal=function(k){root.classList.remove("gwm-w-"+k)};\n  setTimeout(function(){window.gwmReveal("acc");window.gwmReveal("shop")},2500);\n  document.addEventListener("DOMContentLoaded",function(){\n    if(!window.T)window.gwmReveal("acc");   /* halaman tanpa tombol akun / skrip gagal dimuat */\n    if(!window.S)window.gwmReveal("shop");  /* halaman tanpa kartu/tombol dinamis */',
 'gwm-w-acc')

# --- app.js: tombol akun siap setelah status login diketahui
sub("js/app.js",
 ',"")))})})\n}',
 ',"")))});window.gwmReveal&&window.gwmReveal("acc")})\n}',
 'gwmReveal("acc")')

# --- shop.js: tampilkan setelah tombol/harga/versi selesai diganti
sub("js/shop.js",
 'function boot(){(window.TPL_READY||Promise.resolve()).then(function(){enhanceButtons();buyboxes()})}',
 'function boot(){var rev=function(){setTimeout(function(){window.gwmReveal&&window.gwmReveal("shop")},30)};\n  (window.TPL_READY||Promise.resolve()).then(function(){enhanceButtons();buyboxes();return Promise.all([S.products(),S.owned()])}).then(rev,rev)}',
 'gwmReveal("shop")')

# --- css
s = rd("css/docs.css")
if "gwm-w-acc" not in s:
    wr("css/docs.css", s.rstrip("\n") + """
/* anti-kedip saat pindah halaman (lihat js/theme.js) */
html.gwm-w-acc #tbAccBtn span,html.gwm-w-acc .mm-login span{visibility:hidden}
html.gwm-w-shop .tpl-card .tpl-meta,html.gwm-w-shop .tpl-card .tpl-btn-pri,html.gwm-w-shop [data-dl][data-slug],html.gwm-w-shop [data-buybox]{visibility:hidden}
@view-transition{navigation:auto}
.bar{view-transition-name:topbar}
::view-transition-group(root){animation-duration:.14s}
@media (prefers-reduced-motion:reduce){@view-transition{navigation:none}}
"""); print("diubah: css/docs.css")
else: print("sudah: css/docs.css")

# --- naikkan versi cache berkas
n = 0
for f in glob.glob(os.path.join(R, "*.html")) + glob.glob(os.path.join(R, "en", "*.html")):
    rel = os.path.relpath(f, R).replace(os.sep, "/"); s = rd(rel)
    t = re.sub(r'/css/docs\.css\?v=\d+', '/css/docs.css?v=5', s)
    t = re.sub(r'/js/app\.js\?v=\d+', '/js/app.js?v=6', t)
    t = re.sub(r'/js/shop\.js\?v=\d+', '/js/shop.js?v=3', t)
    t = re.sub(r'/js/theme\.js(\?v=\d+)?"', '/js/theme.js?v=2"', t)
    if t != s: wr(rel, t); n += 1
print("cache berkas dinaikkan di", n, "halaman")
