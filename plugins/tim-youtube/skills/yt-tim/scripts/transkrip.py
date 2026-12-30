#!/usr/bin/env python3
"""Transkrip video atau audio milik sendiri, di komputer sendiri (faster-whisper).

  transkrip.py video.mp4 -o transkrip.json [--bahasa id] [--model small]
Menulis juga .srt dengan nama yang sama.
"""
import argparse
import subprocess
from pathlib import Path

from umum import gagal, jam, simpan_json, utf8


def waktu_srt(s):
    ms = round(s * 1000)
    return f"{ms // 3600000:02d}:{ms % 3600000 // 60000:02d}:{ms % 60000 // 1000:02d},{ms % 1000:03d}"


def main():
    utf8()
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("media")
    p.add_argument("-o", "--keluar", required=True)
    p.add_argument("--bahasa", default="id")
    p.add_argument("--model", default="small", help="small cepat; medium atau large-v3 lebih teliti, lebih lama")
    a = p.parse_args()
    if not Path(a.media).is_file():
        gagal(f"berkas tidak ada: {a.media}")
    try:
        import numpy as np
        from faster_whisper import WhisperModel
    except ImportError:
        gagal("faster-whisper belum terpasang. Pasang dengan: python3 -m pip install faster-whisper")

    # Audio didekode ffmpeg sendiri: pembaca bawaan faster-whisper rusak di sebagian versi PyAV.
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", a.media, "-map", "0:a:0", "-ac", "1", "-ar", "16000", "-f", "s16le", "-"],
                       capture_output=True)
    if r.returncode or not r.stdout:
        gagal(f"audio tidak terbaca: {r.stderr.decode(errors='replace').strip()[-300:]}")
    audio = np.frombuffer(r.stdout, np.int16).astype(np.float32) / 32768

    model = WhisperModel(a.model, device="auto", compute_type="int8")
    # word_timestamps: awal/akhir kalimat jadi pas di katanya, penting untuk daftar potongan.
    segmen, _ = model.transcribe(audio, language=a.bahasa, vad_filter=True, word_timestamps=True)
    seg = []
    for s in segmen:
        mulai, selesai = (s.words[0].start, s.words[-1].end) if s.words else (s.start, s.end)
        seg.append({"mulai": round(float(mulai), 2), "selesai": round(float(selesai), 2), "teks": s.text.strip()})
        print(f"{jam(mulai)} {s.text.strip()}", flush=True)
    if not seg:
        gagal("tidak ada ucapan yang terdengar di berkas ini")
    simpan_json({"sumber": a.media, "durasi": round(len(audio) / 16000, 2), "segmen": seg}, a.keluar)
    srt = Path(a.keluar).with_suffix(".srt")
    srt.write_text("\n".join(f"{i}\n{waktu_srt(s['mulai'])} --> {waktu_srt(s['selesai'])}\n{s['teks']}\n"
                             for i, s in enumerate(seg, 1)), encoding="utf-8")
    print(f"\nDisimpan: {a.keluar} dan {srt}. Hasil otomatis: cek lagi nama orang, merek, dan angka.")


if __name__ == "__main__":
    main()
