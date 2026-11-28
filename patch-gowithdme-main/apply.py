#!/usr/bin/env python3
"""Jalankan dari ROOT repo gowithdme (blog/utama): python3 apply.py
Hanya mengubah tombol Download Free/Unduh Gratis di halaman template lama agar menuju
template.gowithdme.com (wajib login). Halaman lama TIDAK dihapus."""
import sys,os
T="https://template.gowithdme.com/"
ok=0
for f,lang in (("id/template.html","id"),("en/template.html","en"),("src/template.id.body.html","id"),("src/template.en.body.html","en")):
    if not os.path.exists(f): print("lewati (tidak ada):",f); continue
    s=open(f,encoding="utf-8").read()
    old='href="../downloads/gwm-majalah-blogger-v10.2.xml" download>'
    new='href="%s%sgwm-majalah.html?dl=gwm-majalah@10.2" rel="noopener">'%(T,"en/" if lang=="en" else "")
    if old in s:
        open(f,"w",encoding="utf-8").write(s.replace(old,new)); ok+=1; print("diubah:",f)
    elif "template.gowithdme.com" in s: print("sudah diubah:",f)
    else: print("PERINGATAN: tombol tidak ditemukan di",f)
sys.exit(0 if ok or True else 1)
