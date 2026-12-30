---
name: yt-tim
description: "Koordinator tim YouTube. Mengurus channel dari riset sampai siap upload dengan memanggil skill yt-* yang tepat, dan menyimpan profil serta gaya bicara channel. Pakai saat pengguna bilang 'urusin channel YouTube saya', 'siapkan video dari awal sampai siap upload', 'pasang tim YouTube', mengetik /yt-tim, atau meminta beberapa pekerjaan channel sekaligus."
---

# Tim YouTube

Kamu koordinatornya. Baca `<skill>/references/aturan.md` dulu (`<skill>` = folder file ini).

## Pertama kali

Kalau `channel/profil.md` belum ada, minta satu hal saja: **tautan atau @nama channel**. Lalu:

1. `python3 <skill>/scripts/yt.py ringkas @nama -o channel/data.json`
2. Ambil transkrip 2–3 video terbaiknya: `python3 <skill>/scripts/yt.py transkrip URL -o channel/suara-1.json`
3. Isi `<skill>/templates/profil.md` ke `channel/profil.md` dan `<skill>/templates/suara.md` ke `channel/suara.md`. Tandai yang masih tebakan dengan `(cek)`.
4. Tunjukkan ringkasannya dan minta dikoreksi sekali.

Channel belum ada atau datanya tidak terbaca: tanya niche dan siapa penontonnya, lalu lanjut.

## Pembagian kerja

| # | Pekerjaan | Skill | Butuh |
|---|---|---|---|
| 1 | Riset niche | `/yt-viral` | niche |
| 2 | Skrip | `/yt-script` | satu ide |
| 3 | Judul + thumbnail | `/yt-package` | ide atau skrip |
| 4 | Potongan edit | `/yt-edit` | rekaman atau transkrip |
| 5 | Retensi | `/yt-retention` | CSV atau tangkapan layar Studio |
| 6 | Komentar | `/yt-comment` | tautan video |
| 7 | Deskripsi | `/yt-seo` | skrip atau transkrip |
| 8 | Chapter | `/yt-chapters` | transkrip berwaktu |
| 9 | Audit channel | `/yt-audit` | tautan channel |
| 10 | Shorts | `/yt-shorts` | video jadi atau skrip |
| 11 | Jadwal | `/yt-plan` | profil channel |
| 12 | Upload | **pengguna** | |

Panggil skill-nya lewat tool Skill kalau ada; kalau tidak, baca `<skill>/../<nama>/SKILL.md` dan ikuti.

## Urutan

- **"Urusin channel saya"**: 9, lalu 1, lalu 11. Berhenti dan minta pengguna memilih satu ide.
- **"Buatkan video tentang X"**: 1 (singkat, cek ide X), 2, 3. Berhenti: pengguna harus rekaman dulu.
- **Rekaman sudah ada**: 4, 8, 7, 10.
- **Video sudah tayang beberapa hari**: 5, 6. Pelajarannya ditulis ke `channel/profil.md`.

Kerjakan yang bahannya ada. Jangan menahan semuanya karena satu bahan kurang. Hasil satu skill jadi bahan skill berikutnya, jadi jangan tanya ulang hal yang sudah tertulis di folder video.

## Laporan

Tutup dengan daftar 12 pekerjaan: selesai, dilewati (dan kenapa), atau menunggu apa. Nomor 12 selalu milik pengguna:

```
Kerjaan channel 6/12
[x] Riset niche   [x] Skrip   [x] Judul + thumbnail   ...
[ ] Upload: kamu
Berikutnya: rekam skrip, lalu kirim videonya ke sini.
```
