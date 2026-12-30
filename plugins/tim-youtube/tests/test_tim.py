"""python3 -m unittest discover -s plugins/tim-youtube/tests   (tidak butuh internet)"""
import json
import re
import shutil
import subprocess
import sys
import tempfile
import unittest
from datetime import datetime, timezone
from pathlib import Path
from unittest import mock

AKAR = Path(__file__).resolve().parent.parent
ALAT = AKAR / "skills/yt-tim/scripts"
DATA = Path(__file__).resolve().parent / "data"
sys.path.insert(0, str(ALAT))
sys.dont_write_bytecode = True

import cek  # noqa: E402
import potongan  # noqa: E402
import retensi  # noqa: E402
import yt  # noqa: E402
from umum import angka, baca_transkrip, detik, jam  # noqa: E402

KINI = datetime(2026, 12, 31, tzinfo=timezone.utc).timestamp()


def jalan(alat, *arg):
    return subprocess.run([sys.executable, "-B", str(ALAT / alat), *map(str, arg)], capture_output=True, text=True, encoding="utf-8")


class Umum(unittest.TestCase):
    def test_angka(self):
        for teks, nilai in {"1,2 rb": 1200, "3,4 jt": 3.4e6, "12K": 12000, "1.234.567": 1234567, "1,234": 1234, "1.5M": 1.5e6,
                            "98,5%": 98.5, "0.84": 0.84, "2 miliar": 2e9, "12 rb x ditonton": 12000, "1.234,5": 1234.5,
                            "abc": None, "": None, "5 kucing": None}.items():
            self.assertEqual(angka(teks), nilai, teks)

    def test_waktu(self):
        self.assertEqual((detik("1:02:03"), detik("2:10"), detik("00:00:04,500")), (3723, 130, 4.5))
        self.assertEqual((jam(3723), jam(38.9)), ("1:02:03", "0:38"))

    def test_transkrip_teks_polos(self):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / "t.txt"
            p.write_text("00:04 Jadi gua beli dua kopi ini.\n[00:12] Yang satu sachet.\ncatatan tanpa waktu\n", encoding="utf-8")
            s = baca_transkrip(p)
        self.assertEqual([(x["mulai"], x["teks"]) for x in s], [(4, "Jadi gua beli dua kopi ini."), (12, "Yang satu sachet.")])
        self.assertLess(s[0]["selesai"], 12)


class Tembus(unittest.TestCase):
    def setUp(self):
        self.hasil, self.kurang = yt.hitung_tembus(yt.baca_csv(DATA / "niche.csv"), maks_umur=180, kini=KINI)

    def test_urutan_rasio(self):
        self.assertEqual([(v["judul"], round(v["rasio"], 1)) for v in self.hasil[:2]], [("Hook gagal total", 9.2), ("Setup meja 500 rb", 5.4)])

    def test_channel_kecil_tidak_dinilai(self):
        self.assertNotIn("Channel Kecil", {v["channel"] for v in self.hasil})
        self.assertEqual(len(self.kurang), 1)

    def test_video_lama_disaring(self):
        self.assertNotIn("Lama banget", {v["judul"] for v in self.hasil})

    def test_komentar(self):
        k = yt.susun_komentar([
            {"id": "1", "parent": "root", "text": "Kopinya merek apa bang?", "author": "@rara", "like_count": 3},
            {"id": "1.1", "parent": "1", "text": "ada di deskripsi", "author_is_uploader": True},
            {"id": "2", "parent": "root", "text": "Ditunggu part 2", "author": "@dimas"},
            {"id": "3", "parent": "root", "text": "pin", "author_is_uploader": True}])
        self.assertEqual([(x["penulis"], x["sudah_dibalas"]) for x in k], [("@rara", True), ("@dimas", False)])

    def test_subtitle_json3(self):
        s = yt.baca_json3(json.dumps({"events": [
            {"tStartMs": 0, "dDurationMs": 5000, "segs": [{"utf8": "halo "}, {"utf8": "semua"}]},
            {"tStartMs": 2000, "segs": [{"utf8": "\n"}]},
            {"tStartMs": 3000, "dDurationMs": 2000, "segs": [{"utf8": "ini kopi"}]}]}))
        self.assertEqual(s, [{"mulai": 0, "selesai": 3, "teks": "halo semua"}, {"mulai": 3, "selesai": 5, "teks": "ini kopi"}])

    def test_judul_asli_angka_inggris(self):
        """Halaman bahasa Indonesia memberi judul asli tapi angka salah (1,8 rb jadi 18)."""
        def palsu(*arg, toleran=False):
            if "--print" in arg:
                return "c\t2500000\t20261220\n"
            lokal = "youtube:lang=id" in arg
            return json.dumps({"channel": "Kopi", "channel_url": "u", "entries": [
                {"id": "a", "title": "Kopi sachet" if lokal else "Instant coffee", "view_count": 18 if lokal else 1800},
                {"id": "c", "title": "Kolaborasi", "view_count": None}]})
        with mock.patch.object(yt, "ytdlp", palsu):
            ada, hilang = yt.ambil_channel("@kopi", 5)
            self.assertEqual([(v["judul"], v["tayangan"]) for v in ada], [("Kopi sachet", 1800)])
            self.assertEqual([v["id"] for v in hilang], ["c"])
            lengkap, sisa = yt.lengkapi(hilang)
            shorts, _ = yt.ambil_channel("@kopi", 5, "shorts")
        self.assertEqual((lengkap[0]["tayangan"], sisa), (2500000, []))
        self.assertEqual(round((KINI - lengkap[0]["waktu"]) / 86400), 11)
        self.assertIn("Kolaborasi", {v["judul"] for v in shorts})

    def test_channel_senama_tidak_dicampur(self):
        b = [{"channel": "Kopi", "channel_url": u, "judul": f"{u}{i}", "tayangan": n, "waktu": None, "url": ""}
             for u, n in (("u1", 100), ("u2", 10000)) for i in range(6)]
        self.assertEqual({round(v["rasio"], 1) for v in yt.hitung_tembus(b)[0]}, {1.0})

    def test_batas_per_channel(self):
        r = jalan("yt.py", "tembus", DATA / "niche.csv", "--maks-umur", 0, "--per-channel", 1)
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertEqual(sum(b.startswith("| ") and "Kopi Rumahan" in b for b in r.stdout.splitlines()), 1)

    def test_ringkas(self):
        r = yt.ringkas([v for v in yt.baca_csv(DATA / "niche.csv") if v["channel"] == "Kopi Rumahan"], kini=KINI)
        self.assertEqual((r["jumlah_video"], r["jeda_upload_median_hari"], r["hari_sejak_upload_terakhir"]), (7, 7, 1))

    def test_jeda_tidak_dari_tanggal_perkiraan(self):
        v = [{"channel": "Kopi", "judul": "a", "tayangan": 1, "waktu": KINI - 30 * 86400, "url": ""} for _ in range(6)]
        self.assertIsNone(yt.ringkas(v, kini=KINI)["jeda_upload_median_hari"])


class Potongan(unittest.TestCase):
    def test_contoh_kopi(self):
        p = potongan.cari(baca_transkrip(DATA / "kopi.srt"))
        self.assertEqual([(x["alasan"], jam(x["mulai"])) for x in p], [("hening", "0:08"), ("bertele-tele", "0:18"), ("diulang", "0:27")])

    def test_kalimat_biasa_aman(self):
        self.assertFalse(potongan.bertele("Maksudnya kopi ini lebih murah dari yang tadi"))
        self.assertFalse(potongan.diulang("Yang satu sachet", "Yang satu mahal banget harganya"))
        self.assertTrue(potongan.diulang("Gua seduh", "Gua seduh pakai air yang sama"))

    def test_gabung_tidak_dihitung_dua_kali(self):
        self.assertEqual(potongan.gabung([{"mulai": "0:01", "selesai": "0:05"}, {"mulai": 3, "selesai": 8}]), [[1, 8]])

    @unittest.skipUnless(shutil.which("ffmpeg"), "butuh ffmpeg")
    def test_video_sungguhan(self):
        """10 detik: nada, hening di 3-6, nada. Hening harus ketemu, terpotong, dan gambar-suara tetap sama panjang."""
        with tempfile.TemporaryDirectory() as d:
            d = Path(d)
            subprocess.run(["ffmpeg", "-v", "error", "-f", "lavfi", "-i", "testsrc=s=640x360:r=30:d=10", "-f", "lavfi", "-i",
                            "sine=f=440:d=10", "-af", "volume=0:enable='between(t,3,6)'", "-pix_fmt", "yuv420p", d / "asli.mp4"], check=True)
            shutil.copy(DATA / "kopi.srt", d / "t.srt")
            (d / "t.txt").write_text("00:01 Kalimat pembuka yang wajar.\n", encoding="utf-8")
            r = jalan("potongan.py", "cari", d / "t.txt", "--media", d / "asli.mp4", "-o", d / "p.json")
            self.assertEqual(r.returncode, 0, r.stderr)
            pot = json.loads((d / "p.json").read_text(encoding="utf-8"))
            self.assertEqual([x["alasan"] for x in pot], ["hening"])
            self.assertAlmostEqual(pot[0]["mulai"], 3.15, delta=0.1)
            r = jalan("potongan.py", "render", d / "asli.mp4", d / "p.json", d / "hasil.mp4")
            self.assertEqual(r.returncode, 0, r.stderr)
            pjg = [float(x) for x in subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=duration", "-of", "csv=p=0",
                                                     d / "hasil.mp4"], capture_output=True, text=True).stdout.split()]
            self.assertAlmostEqual(pjg[0], 7.3, delta=0.15)
            self.assertAlmostEqual(pjg[0], pjg[1], delta=0.1)
            self.assertNotEqual(jalan("potongan.py", "render", d / "asli.mp4", d / "p.json", d / "hasil.mp4").returncode, 0)
            for gaya in ("potong", "blur"):
                r = jalan("klip.py", d / "asli.mp4", "0:01", "0:04", d / f"{gaya}.mp4", "--gaya", gaya)
                self.assertEqual(r.returncode, 0, r.stderr)
                u = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=width,height,duration",
                                    "-of", "csv=p=0", d / f"{gaya}.mp4"], capture_output=True, text=True).stdout.strip().split(",")
                self.assertEqual(u[:2], ["1080", "1920"])
                self.assertAlmostEqual(float(u[2]), 3, delta=0.1)


class Retensi(unittest.TestCase):
    def test_titik_kabur(self):
        h = retensi.analisis(retensi.baca(DATA / "retensi.csv", 130))
        self.assertEqual(jam(h["kabur"][0]["mulai"]), "0:36")
        self.assertGreater(h["kabur"][0]["poin"], 30)
        self.assertEqual(len(h["kabur"]), 1)
        self.assertEqual(jam(h["diulang"][0]["mulai"]), "1:29")

    def test_nyambung_ke_ucapan(self):
        r = jalan("retensi.py", DATA / "retensi.csv", "--durasi", "2:10", "--transkrip", DATA / "kopi.srt")
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertIn("Hasilnya bikin gua kaget", r.stdout)

    def test_persen_butuh_durasi(self):
        r = jalan("retensi.py", DATA / "retensi.csv")
        self.assertNotEqual(r.returncode, 0)
        self.assertIn("--durasi", r.stderr)

    def test_kolom_inggris_dan_pecahan(self):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / "r.csv"
            p.write_text("Video position (%),Absolute audience retention (%),Relative audience retention (%)\n" +
                         "".join(f"{i / 20},{1 - i * .01 - (.3 if i > 10 else 0):.2f},0.5\n" for i in range(21)), encoding="utf-8")
            h = retensi.analisis(retensi.baca(p, 100))
        self.assertEqual((h["kabur"][0]["mulai"], h["kabur"][0]["poin"]), (50, 31))


class Cek(unittest.TestCase):
    def test_paket(self):
        salah, saran = cek.cek_paket("Kopi sachet lawan kopi 50 ribu, siapa menang?", "KOPI SACHET")
        self.assertEqual(salah, [])
        self.assertIn("kopi, sachet", saran[0])
        self.assertEqual(cek.cek_paket("Kopi 50 ribu kalah?", "YANG MURAH MENANG"), ([], []))
        self.assertTrue(cek.cek_paket("a" * 101, "")[0])

    def test_chapter(self):
        bagus = "0:00 Dua kopi, satu pemenang\n0:21 Cara gua nguji\n1:02 Rasa pertama\n1:37 Hasilnya\n"
        self.assertEqual(cek.cek_chapter(bagus, 130), ([], []))
        self.assertTrue(cek.cek_chapter(bagus.replace("0:00", "0:03"))[0])
        self.assertTrue(cek.cek_chapter("0:00 A\n0:05 B\n0:30 C")[0])
        self.assertTrue(cek.cek_chapter(bagus, 100)[0])
        self.assertTrue(cek.cek_chapter("0:00 A\n0:30 B")[0])

    def test_deskripsi(self):
        self.assertEqual(cek.cek_deskripsi("Gua uji kopi sachet.\n\n#kopi #kopisachet"), ([], []))
        self.assertTrue(cek.cek_deskripsi("#a " * 61)[0])
        self.assertTrue(cek.cek_deskripsi("x" * 5001)[0])


class Skill(unittest.TestCase):
    NAMA = {"yt-tim", "yt-viral", "yt-script", "yt-package", "yt-edit", "yt-retention", "yt-comment", "yt-seo", "yt-chapters",
            "yt-audit", "yt-shorts", "yt-plan"}

    def test_lengkap_dan_rujukannya_ada(self):
        self.assertEqual({p.parent.name for p in (AKAR / "skills").glob("*/SKILL.md")}, self.NAMA)
        for p in (AKAR / "skills").glob("*/SKILL.md"):
            isi = p.read_text(encoding="utf-8")
            m = re.match(r'---\nname: (\S+)\ndescription: "([^"\n]+)"\n---\n', isi)
            self.assertTrue(m, p)
            self.assertEqual(m[1], p.parent.name)
            self.assertLessEqual(len(m[2]), 1024)
            for r in re.findall(r"<skill>/([\w./-]+)", isi):
                self.assertTrue((p.parent / r).exists(), f"{p.parent.name} merujuk {r}")
            for s in re.findall(r"`/(yt-[a-z]+)`", isi):
                self.assertIn(s, self.NAMA)
            for a in re.findall(r"(\w+\.py) (\w+)", isi):
                if a[0] == "yt.py":
                    self.assertIn(a[1], {"niche", "tembus", "ringkas", "komentar", "transkrip"})


if __name__ == "__main__":
    unittest.main()
