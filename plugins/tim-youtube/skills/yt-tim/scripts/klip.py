#!/usr/bin/env python3
"""Ambil satu bagian video panjang jadi Shorts 1080x1920.

  klip.py video.mp4 1:02 1:37 short.mp4 [--gaya potong|blur]
potong: isi layar penuh dari bagian tengah. blur: gambar utuh, latar diburamkan.
"""
import argparse
import subprocess
from pathlib import Path

from umum import detik, gagal, jam, utf8

FILTER = {
    "potong": "[0:v:0]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1[v]",
    "blur": "[0:v:0]split[a][b];[a]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=30:2[l];"
            "[b]scale=1080:1920:force_original_aspect_ratio=decrease[g];[l][g]overlay=(W-w)/2:(H-h)/2,setsar=1[v]",
}


def main():
    utf8()
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("video")
    p.add_argument("mulai", type=detik)
    p.add_argument("selesai", type=detik)
    p.add_argument("hasil")
    p.add_argument("--gaya", choices=FILTER, default="potong")
    a = p.parse_args()
    panjang = a.selesai - a.mulai
    if not Path(a.video).is_file():
        gagal(f"video tidak ada: {a.video}")
    if Path(a.hasil).exists():
        gagal(f"{a.hasil} sudah ada. Pakai nama lain supaya tidak menimpa.")
    if not 0 < panjang <= 180:
        gagal(f"panjang klip {panjang:.0f} detik; Shorts harus di atas 0 dan maksimal 3 menit")
    Path(a.hasil).parent.mkdir(parents=True, exist_ok=True)
    r = subprocess.run(["ffmpeg", "-v", "error", "-n", "-ss", str(a.mulai), "-t", str(panjang), "-i", a.video, "-filter_complex",
                        FILTER[a.gaya], "-map", "[v]", "-map", "0:a:0?", "-c:v", "libx264", "-crf", "18", "-preset", "veryfast",
                        "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", a.hasil],
                       capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode:
        Path(a.hasil).unlink(missing_ok=True)
        gagal(f"klip gagal: {r.stderr.strip()[-400:]}")
    print(f"{a.hasil}: {jam(panjang)}, 1080x1920, dari {jam(a.mulai)} sampai {jam(a.selesai)}.")


if __name__ == "__main__":
    main()
