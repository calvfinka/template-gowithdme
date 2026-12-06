#!/usr/bin/env python3
"""Kunjungan pertama SELALU tema terang (tidak ikut pengaturan gelap/terang HP).
Pilihan manual lewat tombol tema tetap diingat. Jalankan dari ROOT repo situs: python3 tools/fix_tema_terang.py  (aman diulang)"""
import io, os, re, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
p = os.path.join(R, "js", "theme.js"); s = io.open(p, encoding="utf-8").read()
if "selalu TERANG" in s: print("sudah: js/theme.js"); sys.exit(0)
old1 = 'set(pref==="dark"||pref==="light"?pref:(window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"));'
if old1 not in s: print("GAGAL: baris awal tema tidak ditemukan"); sys.exit(1)
s = s.replace(old1, 'set(pref==="dark"||pref==="light"?pref:"light");', 1)
s, n = re.subn(r'  /\* belum memilih sendiri.*?mq\.addListener\(on\)\}catch\(e\)\{\}', '  /* Kunjungan pertama selalu TERANG: tidak mengikuti pengaturan gelap/terang HP. Hanya pilihan manual (tombol tema) yang diingat. */', s, 1, flags=re.S)
if n != 1: print("GAGAL: blok 'ikut pengaturan perangkat' tidak ditemukan"); sys.exit(1)
s = s.replace("awalnya mengikuti pengaturan perangkat.", "awalnya selalu terang.", 1)
io.open(p, "w", encoding="utf-8").write(s); print("diubah: js/theme.js")
