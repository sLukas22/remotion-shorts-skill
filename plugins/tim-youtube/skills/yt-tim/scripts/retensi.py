#!/usr/bin/env python3
"""Cari titik penonton kabur dari CSV retensi YouTube Studio.

  retensi.py retensi.csv --durasi 2:10 [--transkrip transkrip.json]
"""
import argparse
import csv
import statistics
from pathlib import Path

from umum import angka, baca_transkrip, detik, gagal, jam, koma, simpan_json, utf8

INTRO = 30  # detik; YouTube Studio juga melaporkan intro sampai 0:30
MIN_POIN = 2.0  # penurunan di bawah ini cuma riak


def pilih_kolom(kepala):
    k = [h.lower() for h in kepala]

    def cari(ya, tidak=()):
        return next((i for i, h in enumerate(k) if any(x in h for x in ya) and not any(x in h for x in tidak)), None)

    ret = cari(["absolut"])
    if ret is None:
        ret = cari(["retensi", "retention", "watching", "menonton"], ["relati", "typical", "umum", "posisi", "position"])
    pos = cari(["posisi", "position", "waktu", "time", "elapsed", "detik", "second"], ["absolut", "retensi pen"])
    if ret is None or pos is None or ret == pos:
        gagal(f"kolom posisi dan retensi tidak dikenali. Kolom yang ada: {', '.join(kepala)}. "
              "Ganti nama dua kolomnya jadi 'posisi' dan 'retensi'.")
    return pos, ret


def baca(berkas, durasi):
    teks = Path(berkas).read_text(encoding="utf-8-sig")
    baris1 = teks.splitlines()[0] if teks.strip() else gagal("CSV-nya kosong")
    pemisah = max(",;\t", key=baris1.count)
    kepala, *isi = list(csv.reader(teks.splitlines(), delimiter=pemisah))
    ip, ir = pilih_kolom(kepala)
    titik = [(b[ip].strip(), angka(b[ir])) for b in isi if len(b) > max(ip, ir)]
    titik = [(p, r) for p, r in titik if p and r is not None]
    if len(titik) < 10:
        gagal(f"cuma {len(titik)} titik yang terbaca, terlalu sedikit")
    if any(":" in p for p, _ in titik):
        waktu = [detik(p) for p, _ in titik]
    else:
        waktu = [angka(p) for p, _ in titik]
        if None in waktu:
            gagal("ada posisi yang bukan angka")
        if not any(x in kepala[ip].lower() for x in ("detik", "second")):
            if not durasi:
                gagal("posisinya dalam persen, jadi butuh --durasi video, misalnya --durasi 2:10")
            penuh = 1 if max(waktu) <= 1.01 else 100
            waktu = [w / penuh * durasi for w in waktu]
    ret = [r for _, r in titik]
    if max(ret) <= 3:  # pecahan (0,84), bukan persen
        ret = [r * 100 for r in ret]
    return sorted(zip(waktu, ret))


def analisis(titik):
    beda = [titik[i][1] - titik[i + 1][1] for i in range(len(titik) - 1)]
    normal = statistics.median([b for b in beda if b > 0] or [0])
    turun, naik = [], []
    for i, b in enumerate(beda):
        for daftar, nilai, batas in ((turun, b, max(3 * normal, 1.0)), (naik, -b, 1.0)):
            if nilai < batas:
                continue
            if daftar and daftar[-1]["_i"] == i - 1:  # sambungan dari penurunan yang sama
                daftar[-1].update(_i=i, selesai=titik[i + 1][0], ke=titik[i + 1][1])
            else:
                daftar.append({"_i": i, "mulai": titik[i][0], "selesai": titik[i + 1][0], "dari": titik[i][1], "ke": titik[i + 1][1]})
    for d in turun + naik:
        del d["_i"]
        d["poin"] = round(abs(d["dari"] - d["ke"]), 1)
    intro = next((r for w, r in titik if w >= INTRO), None)
    return {
        "retensi_intro": intro,
        "rata_rata": round(statistics.mean(r for _, r in titik), 1),
        "akhir": titik[-1][1],
        "kabur": sorted([d for d in turun if d["poin"] >= MIN_POIN], key=lambda d: -d["poin"])[:5],
        "diulang": sorted([d for d in naik if d["poin"] >= MIN_POIN], key=lambda d: -d["poin"])[:3],
    }


def main():
    utf8()
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("csv")
    p.add_argument("--durasi", type=detik)
    p.add_argument("--transkrip")
    p.add_argument("-o", "--keluar")
    a = p.parse_args()
    if not Path(a.csv).is_file():
        gagal(f"berkas tidak ada: {a.csv}")
    h = analisis(baca(a.csv, a.durasi))
    seg = baca_transkrip(a.transkrip) if a.transkrip else []
    if h["retensi_intro"] is not None:
        print(f"Masih nonton di 0:30: {koma(h['retensi_intro'])}%")
    print(f"Rata-rata retensi: {koma(h['rata_rata'])}%. Di akhir video: {koma(h['akhir'])}%\n")
    for judul, kunci in (("Orang kabur", "kabur"), ("Diputar ulang", "diulang")):
        if not h[kunci]:
            print(f"{judul}: tidak ada lonjakan yang jelas.")
            continue
        print(f"{judul}:")
        for d in h[kunci]:
            # Orang pergi karena yang barusan mereka dengar, jadi mundur 5 detik.
            d["teks"] = " ".join(s["teks"] for s in seg if s["selesai"] > d["mulai"] - 5 and s["mulai"] < d["selesai"])
            print(f"- {jam(d['mulai'])}–{jam(d['selesai'])}: {koma(d['dari'])}% ke {koma(d['ke'])}% ({koma(d['poin'])} poin)"
                  + (f"\n  Yang diucapkan: \"{d['teks']}\"" if d["teks"] else ""))
    if a.keluar:
        simpan_json(h, a.keluar)
        print(f"\nDisimpan: {a.keluar}")


if __name__ == "__main__":
    main()
