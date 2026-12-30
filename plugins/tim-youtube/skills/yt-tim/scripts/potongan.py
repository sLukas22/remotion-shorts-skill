#!/usr/bin/env python3
"""Daftar potongan edit dari transkrip: hening, bertele-tele, diulang.

  potongan.py cari transkrip.json [--media video.mp4] -o potongan.json
  potongan.py render video.mp4 potongan.json hasil.mp4
File asli tidak pernah diubah.
"""
import argparse
import json
import re
import subprocess
from difflib import SequenceMatcher
from pathlib import Path

from umum import baca_transkrip, detik, gagal, jam, koma, simpan_json, utf8

NAPAS = 0.15  # detik yang disisakan di tiap sisi hening, supaya kalimat tidak terdengar terpotong
PENGISI = ["jadi ya gitu", "ya gitu", "kayak gitu", "gitu lah", "gitu deh", "apa ya", "apa namanya", "gimana ya", "maksudnya",
           "pokoknya", "eee+", "emm+", "ehm+", "hmm+", "anu", "gitu", "you know", "i mean", "um+", "uh+"]
_PENGISI = re.compile(r"\b(?:" + "|".join(PENGISI) + r")\b")


def kata(teks):
    return re.findall(r"[\w']+", teks.lower())


def diulang(a, b):
    """b mengulang a: kalimat hampir sama, atau a adalah awal kalimat b yang gagal."""
    ka, kb = kata(a), kata(b)
    if len(ka) >= 2 and len(kb) > len(ka) and kb[:len(ka)] == ka:
        return True
    return len(ka) >= 3 and SequenceMatcher(None, ka, kb).ratio() >= 0.8


def bertele(teks):
    semua = kata(teks)
    sisa = kata(_PENGISI.sub(" ", " ".join(semua)))
    return len(semua) >= 2 and len(sisa) / len(semua) <= 0.5


def hening_media(media, minimal, batas_db):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", media, "-map", "0:a:0", "-af",
                        f"silencedetect=noise={batas_db}dB:d={minimal}", "-f", "null", "-"], capture_output=True, text=True,
                       encoding="utf-8", errors="replace")
    if r.returncode:
        gagal(f"audio {media} tidak terbaca: {r.stderr.strip().splitlines()[-1]}")
    mulai = [float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", r.stderr)]
    selesai = [float(x) for x in re.findall(r"silence_end: (-?[\d.]+)", r.stderr)]
    if len(selesai) < len(mulai):
        selesai.append(durasi(media))
    return [(max(0.0, m), s) for m, s in zip(mulai, selesai)]


def durasi(media):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", media],
                       capture_output=True, text=True)
    if r.returncode:
        gagal(f"video tidak terbaca: {media}")
    return float(r.stdout)


def cari(seg, hening_minimal=1.0, hening=None):
    """hening: rentang dari audio asli. Tanpa itu, dipakai jarak antar kalimat."""
    if hening is None:
        hening = [(a["selesai"], b["mulai"]) for a, b in zip(seg, seg[1:])]
    pot = [{"mulai": m + NAPAS, "selesai": s - NAPAS, "alasan": "hening", "teks": ""}
           for m, s in hening if s - m >= hening_minimal and s - m > 2 * NAPAS]
    for i, s in enumerate(seg):
        akhir = s["selesai"]
        if any(diulang(s["teks"], t["teks"]) for t in seg[i + 1:i + 4]):
            alasan = "diulang"  # yang dipertahankan rekaman terakhir
        elif bertele(s["teks"]):
            alasan = "bertele-tele"
        else:
            continue
        pot.append({"mulai": s["mulai"], "selesai": akhir, "alasan": alasan, "teks": s["teks"]})
    pot.sort(key=lambda p: p["mulai"])
    return [{**p, "mulai": round(p["mulai"], 2), "selesai": round(p["selesai"], 2)} for p in pot]


def gabung(pot):
    """Rentang yang bersinggungan jadi satu, supaya tidak dihitung atau dipotong dua kali."""
    hasil = []
    for m, s in sorted((detik(p["mulai"]), detik(p["selesai"])) for p in pot):
        if s <= m:
            gagal(f"potongan {jam(m)} selesai sebelum mulai")
        if hasil and m <= hasil[-1][1] + 0.05:
            hasil[-1][1] = max(hasil[-1][1], s)
        else:
            hasil.append([m, s])
    return hasil


def cmd_cari(a):
    seg = baca_transkrip(a.transkrip)
    pot = cari(seg, a.hening, hening_media(a.media, a.hening, a.batas_db) if a.media else None)
    total = sum(s - m for m, s in gabung(pot))
    print(f"{len(pot)} potongan, −{koma(total)} dtk\n")
    print("| Mulai | Selesai | Alasan | Yang diucapkan |\n|---|---|---|---|")
    for p in pot:
        print(f"| {jam(p['mulai'])} | {jam(p['selesai'])} | {p['alasan']} | {p['teks'] or '(hening ' + koma(p['selesai'] - p['mulai']) + ' dtk)'} |")
    simpan_json(pot, a.keluar)
    print(f"\nDisimpan: {a.keluar}. Ini usulan: baca lagi sebelum dirender.")


def cmd_render(a):
    media, hasil = Path(a.media), Path(a.hasil)
    if not media.is_file():
        gagal(f"video tidak ada: {media}")
    if hasil.exists():
        gagal(f"{hasil} sudah ada. Pakai nama lain supaya tidak menimpa.")
    panjang = durasi(str(media))
    simpan, posisi = [], 0.0
    for m, s in gabung(json.loads(Path(a.potongan).read_text(encoding="utf-8"))):
        if m - posisi > 0.04:
            simpan.append((posisi, min(m, panjang)))
        posisi = s
    if panjang - posisi > 0.04:
        simpan.append((posisi, panjang))
    if not simpan:
        gagal("semua isi video terpotong, cek lagi daftar potongannya")
    f = []
    for i, (m, s) in enumerate(simpan):
        f.append(f"[0:v:0]trim={m:.3f}:{s:.3f},setpts=PTS-STARTPTS[v{i}];[0:a:0]atrim={m:.3f}:{s:.3f},asetpts=PTS-STARTPTS[a{i}];")
    f.append("".join(f"[v{i}][a{i}]" for i in range(len(simpan))) + f"concat=n={len(simpan)}:v=1:a=1[v][a]")
    hasil.parent.mkdir(parents=True, exist_ok=True)
    r = subprocess.run(["ffmpeg", "-v", "error", "-n", "-i", str(media), "-filter_complex", "".join(f), "-map", "[v]", "-map", "[a]",
                        "-c:v", "libx264", "-crf", "18", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k",
                        "-movflags", "+faststart", str(hasil)], capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode:
        hasil.unlink(missing_ok=True)
        gagal(f"render gagal: {r.stderr.strip()[-400:]}")
    print(f"{hasil}: {jam(panjang)} jadi {jam(durasi(str(hasil)))}, {len(simpan)} bagian disambung.")


def main():
    utf8()
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(required=True)
    c = sub.add_parser("cari")
    c.set_defaults(fn=cmd_cari)
    c.add_argument("transkrip")
    c.add_argument("--media", help="video/audio aslinya; hening dibaca dari suara, lebih tepat daripada dari transkrip")
    c.add_argument("--hening", type=float, default=1.0, help="hening minimal yang dipotong, detik")
    c.add_argument("--batas-db", type=float, default=-35, help="di bawah ini dianggap hening; ruangan berisik: coba -28")
    c.add_argument("-o", "--keluar", default="potongan.json")
    r = sub.add_parser("render")
    r.set_defaults(fn=cmd_render)
    for x in ("media", "potongan", "hasil"):
        r.add_argument(x)
    a = p.parse_args()
    a.fn(a)


if __name__ == "__main__":
    main()
