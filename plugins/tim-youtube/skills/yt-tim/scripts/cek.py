#!/usr/bin/env python3
"""Cek aturan YouTube sebelum ditempel ke Studio. Keluar dengan kode 1 kalau ada yang SALAH.

  cek.py paket --judul "..." --teks-thumbnail "..."
  cek.py chapter chapter.txt [--durasi 12:30]
  cek.py deskripsi deskripsi.txt [--durasi 12:30]
"""
import argparse
import re
import sys
from pathlib import Path

from umum import detik, gagal, jam, utf8

UMUM = set("yang dan di ke dari ini itu buat untuk dengan sama lawan vs atau apa aku saya gua gue kamu lu kita the a of to in is "
           "and for with my your".split())
_BARIS = re.compile(r"^\s*[-•*]?\s*[\[(]?((?:\d+:)?\d{1,2}:\d{2})[\])]?\s*[-–:|]?\s*(.*)$")


def cek_paket(judul, thumb):
    salah, saran = [], []
    if not judul.strip():
        salah.append("Judul kosong")
    if len(judul) > 100:
        salah.append(f"Judul {len(judul)} karakter, batas YouTube 100")
    if re.search("[<>]", judul):
        salah.append("Judul memuat < atau >, YouTube menolaknya")
    if len(judul) > 60:
        saran.append(f"Judul {len(judul)} karakter: taruh intinya di 60 karakter pertama, sisanya sering terpotong di HP")
    kj, kt = (re.findall(r"\w+", t.lower()) for t in (judul, thumb))
    dobel = [k for k in dict.fromkeys(kt) if k in kj and k not in UMUM]
    if dobel:
        saran.append(f"Kata dobel di judul dan thumbnail: {', '.join(dobel)}. Thumbnail harus menambah, bukan mengulang")
    if len(kt) > 4:
        saran.append(f"Teks thumbnail {len(kt)} kata: susah dibaca di HP, usahakan 4 kata atau kurang")
    return salah, saran


def ambil_chapter(teks):
    return [(detik(m[1]), m[2].strip()) for m in map(_BARIS.match, teks.splitlines()) if m]


def cek_chapter(teks, durasi=None):
    ch = ambil_chapter(teks)
    salah, saran = [], []
    if len(ch) < 3:
        salah.append(f"Cuma {len(ch)} chapter, YouTube butuh minimal 3")
    if ch and ch[0][0] != 0:
        salah.append(f"Chapter pertama mulai di {jam(ch[0][0])}, harus 0:00")
    batas = ch + ([(durasi, None)] if durasi and ch else [])
    for (w, n), (w2, _) in zip(batas, batas[1:]):
        if w2 <= w:
            salah.append(f"{jam(w2)} tidak lebih besar dari {jam(w)}: urutan salah atau melewati akhir video")
        elif w2 - w < 10:
            salah.append(f"Chapter {jam(w)} cuma {w2 - w:.0f} detik, minimal 10")
    for w, n in ch:
        if not n:
            salah.append(f"Chapter {jam(w)} tidak punya nama")
        elif len(n) > 40:
            saran.append(f"Nama chapter {jam(w)} panjang ({len(n)} karakter), sering terpotong")
    return salah, saran


def cek_deskripsi(teks, durasi=None):
    salah, saran = [], []
    besar = len(teks.encode("utf-8"))
    if besar > 5000:
        salah.append(f"Deskripsi {besar} byte, batas 5.000")
    if re.search("[<>]", teks):
        salah.append("Deskripsi memuat < atau >, YouTube menolaknya")
    tagar = re.findall(r"(?<!\S)#\w+", teks)
    if len(tagar) > 60:
        salah.append(f"{len(tagar)} hashtag: lewat dari 60, YouTube mengabaikan semuanya")
    elif len(tagar) > 5:
        saran.append(f"{len(tagar)} hashtag: yang tampil dekat judul paling banyak 3")
    if ambil_chapter(teks):
        s, r = cek_chapter(teks, durasi)
        salah += s
        saran += r
    return salah, saran


def main():
    utf8()
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("paket")
    s.add_argument("--judul", required=True)
    s.add_argument("--teks-thumbnail", default="")
    for n in ("chapter", "deskripsi"):
        s = sub.add_parser(n)
        s.add_argument("berkas")
        s.add_argument("--durasi", type=detik)
    a = p.parse_args()
    if a.cmd == "paket":
        salah, saran = cek_paket(a.judul, a.teks_thumbnail)
    else:
        if not Path(a.berkas).is_file():
            gagal(f"berkas tidak ada: {a.berkas}")
        teks = Path(a.berkas).read_text(encoding="utf-8-sig")
        salah, saran = (cek_chapter if a.cmd == "chapter" else cek_deskripsi)(teks, a.durasi)
    for x in salah:
        print(f"SALAH: {x}")
    for x in saran:
        print(f"SARAN: {x}")
    if not salah and not saran:
        print("Aman.")
    sys.exit(1 if salah else 0)


if __name__ == "__main__":
    main()
