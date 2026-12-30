#!/usr/bin/env python3
"""Data publik YouTube tanpa API key (lewat yt-dlp), dan urutan video yang tembus.

  yt.py niche "kopi sachet"             cari channel di niche, urutkan video yang tembus
  yt.py tembus @channelA @channelB      sama, tapi channel-nya kamu yang pilih
  yt.py tembus data.csv                 sama, dari CSV: channel,judul,tayangan[,tanggal,url]
  yt.py ringkas @channel                angka dasar channel untuk audit
  yt.py komentar URL                    komentar teratas satu video
  yt.py transkrip URL                   subtitle satu video, dengan waktunya
Tambahkan -o berkas.json untuk menyimpan data lengkapnya.
"""
import argparse
import csv
import json
import shutil
import statistics
import subprocess
import sys
import tempfile
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timezone
from pathlib import Path

from umum import angka, baca_transkrip, gagal, jam, koma, ribuan, simpan_json, utf8

HARI = 86400
MIN_PEMBANDING = 5  # di bawah ini, "kondisi normal channel" belum bisa dipercaya
TANGGAL_PASTI = 12  # video terbaru yang dibuka satu per satu di ringkas
SHORTS_MAKS = 15  # per channel; tiap Short butuh satu permintaan sendiri
MASIH_BARU = 3  # hari; tayangannya belum matang, jadi tidak dipakai sebagai pembanding


class GagalAmbil(Exception):
    pass


def ytdlp(*arg, toleran=False):
    """toleran: sebagian video boleh gagal, sisanya tetap dipakai."""
    if shutil.which("yt-dlp"):
        cmd = ["yt-dlp"]
    else:
        cmd = [sys.executable, "-m", "yt_dlp"]
        if subprocess.run([*cmd, "--version"], capture_output=True).returncode:
            gagal("yt-dlp belum terpasang. Pasang dengan: python3 -m pip install -U yt-dlp")
    try:
        r = subprocess.run([*cmd, "--no-warnings", "--ignore-config", "--socket-timeout", "20", "--retries", "2",
                            "--extractor-retries", "1", *arg],
                           capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=240)
    except subprocess.TimeoutExpired:
        raise GagalAmbil("YouTube tidak menjawab dalam 4 menit")
    if r.returncode and not (toleran and r.stdout.strip()):
        pesan = next((b for b in reversed(r.stderr.splitlines()) if b.strip()), "yt-dlp gagal tanpa pesan")
        if "not a bot" in pesan:
            pesan = "YouTube minta login karena jaringan ini dicurigai bot. Jalankan dari komputer sendiri."
        elif "403" in pesan and "unnel" in pesan:
            pesan = "jaringan sesi ini tidak mengizinkan www.youtube.com."
        raise GagalAmbil(pesan)
    return r.stdout


def alamat_channel(c):
    c = c.strip().rstrip("/")
    if c.startswith("http"):
        for tab in ("/videos", "/shorts", "/streams", "/featured"):
            c = c.removesuffix(tab)
        return c
    return "https://www.youtube.com/" + (c if c.startswith("@") else f"channel/{c}" if c.startswith("UC") else f"@{c}")


def ambil_daftar(url, jumlah, *arg):
    data = json.loads(ytdlp("-J", "--flat-playlist", "--playlist-end", str(jumlah), *arg, url)) or {}
    return data, [e for e in data.get("entries") or [] if e and e.get("id")]


def ambil_channel(c, jumlah, tab="videos", bahasa="id"):
    """Kembalikan (video dengan angka tayangan, video yang angkanya tidak terbaca)."""
    url = f"{alamat_channel(c)}/{tab}"
    # Angka dan tanggal harus dari halaman berbahasa Inggris: yt-dlp membaca "1,8 rb" sebagai 18.
    # Judul di halaman itu bisa hasil terjemahan, jadi judul diambil terpisah.
    data, isi = ambil_daftar(url, jumlah, "--extractor-args", "youtubetab:approximate_date")
    judul = {}
    if bahasa != "en":
        try:
            _, lokal = ambil_daftar(url, jumlah, "--extractor-args", f"youtube:lang={bahasa}")
            judul = {e["id"]: e.get("title") for e in lokal}
        except GagalAmbil as e:
            print(f"Catatan: judul asli {c} gagal diambil, yang tampil mungkin terjemahan ({e})", file=sys.stderr)
    nama = data.get("channel") or data.get("uploader") or c
    video = [{
        "id": e["id"],
        "channel": nama,
        "channel_url": data.get("channel_url") or alamat_channel(c),
        "judul": judul.get(e["id"]) or e.get("title") or "",
        "tayangan": e.get("view_count"),
        "durasi": e.get("duration"),
        "waktu": e.get("timestamp"),
        "url": f"https://www.youtube.com/watch?v={e['id']}",
    } for e in isi]
    if tab == "shorts":  # daftar Shorts tidak memuat tayangan, jadi dibuka satu per satu
        return lengkapi(video[:SHORTS_MAKS])
    return [v for v in video if v["tayangan"] is not None], [v for v in video if v["tayangan"] is None]


def lengkapi(video):
    """Buka videonya satu per satu: tanggal pasti, dan angka yang tidak ada di daftar (biasanya kolaborasi)."""
    if not video:
        return [], []
    keluar = ytdlp("--skip-download", "--ignore-no-formats-error", "--ignore-errors", "--extractor-args", "youtube:skip=hls,dash",
                   "--print", "%(id)s\t%(view_count)s\t%(timestamp,upload_date)s", *(v["url"] for v in video), toleran=True)
    angka_ = {b[0]: b[1:] for b in (x.split("\t") for x in keluar.splitlines()) if len(b) == 3 and b[1].isdigit()}
    for v in video:
        if v["id"] in angka_:
            n, w = angka_[v["id"]]
            v["tayangan"] = int(n)
            if w.isdigit():
                # Jamnya tidak selalu ada; kalau tidak, yang datang tanggalnya saja: 20261230.
                w = datetime.strptime(w, "%Y%m%d").replace(tzinfo=timezone.utc).timestamp() if len(w) == 8 else int(w)
                v.update(waktu=w, waktu_pasti=True)
    return [v for v in video if v["tayangan"] is not None], [v for v in video if v["tayangan"] is None]


def ambil_banyak(channel, a):
    """Satu channel gagal tidak membatalkan yang lain; yang gagal dilaporkan."""
    baris, gagal_ = [], []

    def satu(c):
        try:
            return c, *ambil_channel(c, a.jumlah, a.tab, a.bahasa), None
        except GagalAmbil as e:
            return c, [], [], str(e)

    with ThreadPoolExecutor(4) as ex:
        for c, r, hilang, e in ex.map(satu, channel):
            baris += r
            if e or not r:
                gagal_.append(f"{c}: {e or 'tidak ada video yang tayangannya terbaca'}")
            elif hilang:
                gagal_.append(f"{r[0]['channel']}: {len(hilang)} video tanpa angka tayangan (biasanya kolaborasi atau belum tayang)")
    if not baris:
        raise GagalAmbil("; ".join(gagal_) or "tidak ada data")
    return baris, gagal_


def baca_csv(berkas):
    with open(berkas, encoding="utf-8-sig", newline="") as f:
        contoh = f.read(4096)
        f.seek(0)
        pemisah = max(",;\t", key=contoh.splitlines()[0].count) if contoh.strip() else ","
        hasil = []
        for no, b in enumerate(csv.DictReader(f, delimiter=pemisah), 2):
            b = {(k or "").strip().lower(): (v or "") for k, v in b.items() if not isinstance(v, list)}
            if not {"channel", "judul", "tayangan"} <= b.keys():
                gagal(f"{berkas} butuh kolom channel, judul, tayangan")
            n = angka(b["tayangan"])
            if n is None:
                gagal(f"{berkas} baris {no}: tayangan '{b['tayangan']}' tidak terbaca")
            waktu = None
            if b.get("tanggal", "").strip():
                try:
                    waktu = datetime.fromisoformat(b["tanggal"].strip()).replace(tzinfo=timezone.utc).timestamp()
                except ValueError:
                    gagal(f"{berkas} baris {no}: tanggal harus seperti 2026-12-31")
            hasil.append({"channel": b["channel"], "judul": b["judul"], "tayangan": n, "durasi": None,
                          "waktu": waktu, "waktu_pasti": waktu is not None, "url": b.get("url", "")})
    return hasil


def hitung_tembus(baris, maks_umur=None, kini=None):
    """Rasio = tayangan / median video LAIN di channel yang sama.

    Median, bukan rata-rata biasa: satu video viral bisa menarik rata-rata begitu tinggi
    sampai video tembus lain di channel itu kelihatan biasa saja.
    """
    kini = kini or time.time()
    per_channel = {}
    for b in baris:
        per_channel.setdefault(b.get("channel_url") or b["channel"], []).append(b)
    hasil, kurang = [], []
    for video in per_channel.values():
        nama = video[0]["channel"]

        def umur(v):
            return None if v["waktu"] is None else max(0, (kini - v["waktu"]) / HARI)

        matang = [v for v in video if umur(v) is None or umur(v) >= MASIH_BARU]
        for v in video:
            lain = [x["tayangan"] for x in matang if x is not v]
            if len(lain) < MIN_PEMBANDING:
                kurang.append(f"{nama}: cuma {len(video)} video, belum bisa dibandingkan")
                break
            normal = statistics.median(lain)
            if normal <= 0 or (maks_umur and umur(v) is not None and umur(v) > maks_umur):
                continue
            hasil.append({**v, "normal_channel": normal, "rasio": v["tayangan"] / normal,
                          "umur_hari": None if umur(v) is None else round(umur(v))})
    hasil.sort(key=lambda v: -v["rasio"])
    return hasil, kurang


def cetak_tembus(hasil, kurang, atas, per_channel):
    if not hasil:
        print("Tidak ada video yang bisa diurutkan.")
    else:
        print("| # | Rasio | Judul | Channel | Tayangan | Normalnya | Umur |\n|---|---|---|---|---|---|---|")
        # Satu channel yang lagi naik jangan sampai memenuhi seluruh tabel.
        jumlah, tampil, lewat = {}, [], 0
        for v in hasil:
            k = v.get("channel_url") or v["channel"]
            jumlah[k] = jumlah.get(k, 0) + 1
            if per_channel and jumlah[k] > per_channel:
                lewat += 1
            else:
                tampil.append(v)
        for i, v in enumerate(tampil[:atas], 1):
            umur = "?" if v["umur_hari"] is None else f"±{v['umur_hari']} hari"
            judul = v["judul"].replace("|", "/")
            judul = f"[{judul}]({v['url']})" if v["url"] else judul
            print(f"| {i} | {koma(v['rasio'])}x | {judul} | {v['channel']} | {ribuan(v['tayangan'])} "
                  f"| {ribuan(v['normal_channel'])} | {umur} |")
        print("\nRasio = tayangan dibagi median video lain di channel yang sama. Umur dari YouTube cuma perkiraan."
              + (f" Maksimal {per_channel} video per channel, {lewat} lainnya tidak ditampilkan." if lewat else ""))
    for k in kurang:
        print(f"Dilewati: {k}")


def cmd_niche(a):
    data = json.loads(ytdlp("-J", "--flat-playlist", f"ytsearch{a.hasil}:{a.kata}"))
    channel = {}
    for e in data.get("entries") or []:
        url = (e or {}).get("channel_url") or (e or {}).get("uploader_url")
        if url:
            channel.setdefault(url, 0)
            channel[url] += 1
    if not channel:
        raise GagalAmbil(f"pencarian '{a.kata}' tidak menghasilkan channel")
    # Channel yang paling sering muncul di pencarian = paling fokus di niche ini.
    pilih = sorted(channel, key=lambda u: -channel[u])[:a.channel_maks]
    baris, gagal_ = ambil_banyak(pilih, a)
    hasil, kurang = hitung_tembus(baris, a.maks_umur)
    print(f"Niche: {a.kata}. {len(pilih)} channel, {len(baris)} video, {date.today()}.\n")
    cetak_tembus(hasil, kurang + gagal_, a.atas, a.per_channel)
    return hasil


def cmd_tembus(a):
    berkas = [s for s in a.sumber if s.lower().endswith((".csv", ".tsv"))]
    channel = [s for s in a.sumber if s not in berkas]
    baris, gagal_ = [], []
    for b in berkas:
        if not Path(b).is_file():
            gagal(f"berkas tidak ada: {b}")
        baris += baca_csv(b)
    if channel:
        r, gagal_ = ambil_banyak(channel, a)
        baris += r
    hasil, kurang = hitung_tembus(baris, a.maks_umur)
    cetak_tembus(hasil, kurang + gagal_, a.atas, a.per_channel)
    return hasil


def ringkas(video, kini=None):
    kini = kini or time.time()
    tayang = [v["tayangan"] for v in video]
    # "1 bulan lalu" memberi tanggal yang sama ke banyak video, jadi jeda hanya dihitung dari tanggal pasti.
    waktu = sorted(v["waktu"] for v in video if v.get("waktu_pasti"))
    jeda = [(b - a) / HARI for a, b in zip(waktu, waktu[1:])]
    hasil, _ = hitung_tembus(video, kini=kini)
    return {
        "channel": video[0]["channel"],
        "jumlah_video": len(video),
        "median_tayangan": round(statistics.median(tayang)),
        "jeda_dihitung_dari": f"{len(waktu)} video",
        "jeda_upload_median_hari": round(statistics.median(jeda), 1) if jeda else None,
        "jeda_upload_terlama_hari": round(max(jeda), 1) if jeda else None,
        "hari_sejak_upload_terakhir": round((kini - waktu[-1]) / HARI) if waktu else None,
        "panjang_judul_median": round(statistics.median(len(v["judul"]) for v in video)),
        "terbaik": hasil[:5],
        "terlemah": hasil[-5:][::-1] if len(hasil) >= 10 else [],
    }


def cmd_ringkas(a):
    video, hilang = ambil_channel(a.channel, a.jumlah, a.tab, a.bahasa)
    try:
        terbaru = video[:TANGGAL_PASTI]
        lengkap, hilang = lengkapi(terbaru + hilang)
        video = lengkap + video[TANGGAL_PASTI:]
    except GagalAmbil as e:
        print(f"Catatan: tanggal pasti dan angka yang kosong gagal diambil ({e})", file=sys.stderr)
    if not video:
        raise GagalAmbil(f"tidak ada video yang terbaca di {a.channel}")
    r = ringkas(video)
    if hilang:
        print(f"PERHATIAN: {len(hilang)} video tidak dihitung karena tayangannya tidak terbaca.")
    for k, v in r.items():
        if not isinstance(v, list):
            print(f"{k.replace('_', ' ')}: {'tidak terbaca' if v is None else ribuan(v) if k == 'median_tayangan' else v}")
    for nama in ("terbaik", "terlemah"):
        if r[nama]:
            print(f"\n{nama.capitalize()}:")
            for v in r[nama]:
                print(f"  {koma(v['rasio'])}x  {ribuan(v['tayangan'])}  {v['judul']}")
    return {**r, "video": video}


def susun_komentar(mentah):
    dibalas = {k.get("parent") for k in mentah if k.get("author_is_uploader")}
    return [{"id": k["id"], "penulis": k.get("author"), "teks": k.get("text") or "", "suka": k.get("like_count") or 0,
             "sudah_dibalas": k["id"] in dibalas}
            for k in mentah if k.get("parent") == "root" and not k.get("author_is_uploader")]


def cmd_komentar(a):
    n = a.jumlah
    data = json.loads(ytdlp("-J", "--skip-download", "--write-comments", "--ignore-no-formats-error", "--extractor-args",
                            f"youtube:skip=hls,dash;comment_sort={a.urut};max_comments={n * 2},{n},{n},5", a.url))
    hasil = susun_komentar(data.get("comments") or [])
    print(f"{data.get('title')}: {len(hasil)} komentar, {sum(not k['sudah_dibalas'] for k in hasil)} belum dibalas\n")
    for k in hasil:
        tanda = "sudah dibalas" if k["sudah_dibalas"] else "belum"
        print(f"- [{tanda}, {k['suka']} suka] {k['penulis']}: {' '.join(k['teks'].split())}")
    return {"judul": data.get("title"), "url": a.url, "komentar": hasil}


def baca_json3(isi):
    seg = []
    for e in json.loads(isi).get("events", []):
        teks = " ".join("".join(s.get("utf8", "") for s in e.get("segs", [])).split())
        if teks:
            mulai = e["tStartMs"] / 1000
            seg.append({"mulai": mulai, "selesai": mulai + e.get("dDurationMs", 0) / 1000, "teks": teks})
    # Subtitle otomatis saling tumpang tindih: potong di awal baris berikutnya.
    for s, t in zip(seg, seg[1:]):
        s["selesai"] = min(s["selesai"], t["mulai"])
    return seg


def cmd_transkrip(a):
    if Path(a.url).is_file():
        seg = baca_transkrip(a.url)
    else:
        with tempfile.TemporaryDirectory() as d:
            ytdlp("--skip-download", "--write-subs", "--write-auto-subs", "--sub-langs", f"{a.bahasa}-orig,{a.bahasa}",
                  "--sub-format", "json3", "--ignore-no-formats-error", "--extractor-args", "youtube:skip=hls,dash", "-o", f"{d}/s", a.url)
            berkas = sorted(Path(d).glob("*.json3"), key=lambda p: "-orig" not in p.name)
            if not berkas:
                raise GagalAmbil(f"video ini tidak punya subtitle '{a.bahasa}'. Coba --bahasa en, atau transkrip dari "
                                 "file videonya dengan transkrip.py")
            seg = baca_json3(berkas[0].read_text(encoding="utf-8"))
    for s in seg:
        print(f"{jam(s['mulai'])} {s['teks']}")
    return {"sumber": a.url, "segmen": seg}


def main():
    utf8()
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="cmd", required=True)

    def tambah(nama, fn, *posisi, daftar=False, jumlah=30):
        s = sub.add_parser(nama)
        s.set_defaults(fn=fn)
        for x in posisi:
            s.add_argument(x, nargs="+" if daftar else None)
        s.add_argument("--jumlah", type=int, default=jumlah, help="video per channel, atau jumlah komentar")
        s.add_argument("-o", "--keluar", help="simpan data lengkap sebagai JSON")
        return s

    niche = tambah("niche", cmd_niche, "kata")
    niche.add_argument("--hasil", type=int, default=40, help="hasil pencarian yang dibaca")
    niche.add_argument("--channel-maks", type=int, default=8)
    tembus = tambah("tembus", cmd_tembus, "sumber", daftar=True)
    for s in (niche, tembus):
        s.add_argument("--maks-umur", type=int, default=180, help="hanya video yang umurnya di bawah ini (hari); 0 = semua")
        s.add_argument("--atas", type=int, default=15)
        s.add_argument("--per-channel", type=int, default=3, help="video per channel di tabel; 0 = tanpa batas")
    r = tambah("ringkas", cmd_ringkas, "channel")
    for s in (niche, tembus, r):
        s.add_argument("--tab", choices=["videos", "shorts"], default="videos")
        s.add_argument("--bahasa", default="id", help="bahasa judul asli channel-nya")
    k = tambah("komentar", cmd_komentar, "url", jumlah=50)
    k.add_argument("--urut", choices=["top", "new"], default="top")
    t = tambah("transkrip", cmd_transkrip, "url")
    t.add_argument("--bahasa", default="id")

    a = p.parse_args()
    try:
        hasil = a.fn(a)
    except GagalAmbil as e:
        gagal(str(e))
    if a.keluar:
        simpan_json(hasil, a.keluar)
        print(f"\nDisimpan: {a.keluar}")


if __name__ == "__main__":
    main()
