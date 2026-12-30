"""Fungsi bersama: angka gaya Indonesia, waktu, dan baca transkrip."""
import json
import re
import sys
from pathlib import Path

_KALI = {
    "rb": 1e3, "ribu": 1e3, "k": 1e3,
    "jt": 1e6, "juta": 1e6, "m": 1e6,
    "miliar": 1e9, "b": 1e9,
}


def gagal(pesan):
    sys.exit(f"GAGAL: {pesan}")


def angka(teks):
    """'1,2 rb' -> 1200, '1.234.567' -> 1234567, '98,5%' -> 98.5. None kalau bukan angka."""
    if teks is None:
        return None
    if isinstance(teks, (int, float)):
        return float(teks)
    t = re.sub(r"(x|kali)?\s*(ditonton|tayangan|penayangan|views?)", "", str(teks).lower())
    m = re.fullmatch(r"\s*(-?[\d.,]*\d)\s*([a-z]*)\s*%?\s*", t)
    if not m or (m[2] and m[2] not in _KALI):
        return None
    n, kali = m[1], _KALI.get(m[2], 1)
    if not m[2] and re.fullmatch(r"-?\d{1,3}([.,]\d{3})+", n):
        return float(re.sub(r"[.,]", "", n))
    if "," in n and "." in n:
        desimal = max(n.rfind(","), n.rfind("."))
        n = re.sub(r"[.,]", "", n[:desimal]) + "." + n[desimal + 1:]
    try:
        return float(n.replace(",", ".")) * kali
    except ValueError:
        return None


def koma(n, desimal=1):
    return f"{n:.{desimal}f}".replace(".", ",")


def ribuan(n):
    return f"{int(round(n)):,}".replace(",", ".")


def detik(teks):
    """'1:02:03', '02:10', '00:00:04,500' atau '12.5' -> detik."""
    if isinstance(teks, (int, float)):
        return float(teks)
    bagian = str(teks).strip().replace(",", ".").split(":")
    if len(bagian) > 3:
        raise ValueError(f"waktu tidak dikenal: {teks}")
    total = 0.0
    for b in bagian:
        total = total * 60 + float(b)
    return total


def jam(s):
    s = int(s)
    j, m, d = s // 3600, s % 3600 // 60, s % 60
    return f"{j}:{m:02d}:{d:02d}" if j else f"{m}:{d:02d}"


_WAKTU = r"(?:\d+:)?\d{1,2}:\d{2}(?:[.,]\d+)?"


def baca_transkrip(berkas):
    """Baca .json buatan skill ini, .srt, .vtt, atau teks berisi waktu di awal baris."""
    p = Path(berkas)
    if not p.is_file():
        gagal(f"transkrip tidak ada: {p}")
    isi = p.read_text(encoding="utf-8-sig")
    if p.suffix.lower() == ".json":
        data = json.loads(isi)
        seg = data["segmen"] if isinstance(data, dict) else data
        return [{"mulai": float(s["mulai"]), "selesai": float(s["selesai"]), "teks": s["teks"].strip()} for s in seg]

    seg = []
    if "-->" in isi:
        for blok in re.split(r"\n\s*\n", isi.replace("\r", "")):
            m = re.search(rf"({_WAKTU})\s*-->\s*({_WAKTU})[^\n]*\n(.*)", blok, re.S)
            if m:
                teks = re.sub(r"<[^>]+>", "", " ".join(m[3].split()))
                if teks:
                    seg.append({"mulai": detik(m[1]), "selesai": detik(m[2]), "teks": teks})
    else:
        for baris in isi.splitlines():
            m = re.match(rf"\s*[\[(]?({_WAKTU})[\])]?\s*[-–:]?\s*(.+)", baris)
            if m:
                seg.append({"mulai": detik(m[1]), "selesai": None, "teks": m[2].strip()})
        # Teks polos tidak punya waktu selesai: perkirakan dari panjang kalimat.
        for i, s in enumerate(seg):
            perkiraan = s["mulai"] + max(1.0, len(s["teks"].split()) / 2.5)
            lanjut = seg[i + 1]["mulai"] if i + 1 < len(seg) else perkiraan
            s["selesai"] = min(perkiraan, lanjut) if lanjut > s["mulai"] else perkiraan
    if not seg:
        gagal(f"tidak ada baris berwaktu di {p}. Butuh format seperti '00:12 Kalimatnya'.")
    return seg


def simpan_json(data, berkas):
    p = Path(berkas)
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def utf8():
    """Terminal Windows sering bukan UTF-8."""
    for s in (sys.stdout, sys.stderr):
        if hasattr(s, "reconfigure"):
            s.reconfigure(encoding="utf-8")
