---
name: yt-audit
description: "Mengaudit seluruh channel YouTube: hook, judul, thumbnail, jadwal upload, dan retensi, masing-masing diberi skor dengan bukti, lalu menunjuk satu hal yang harus dibenerin duluan. Pakai untuk /yt-audit, 'audit channel saya', 'kenapa channel saya nggak naik', atau 'apa yang salah dari channel saya'."
---

# yt-audit: audit channel

Baca `<skill>/../yt-tim/references/aturan.md` dan `channel/profil.md` dulu. `ALAT` = `<skill>/../yt-tim/scripts/`.

## Kumpulkan bukti

1. `python3 ALAT/yt.py ringkas @channel --jumlah 30 -o channel/data.json`. Jeda upload dihitung dari 12 video terbaru, dari tanggal pastinya.
2. Bandingkan 5 terbaik dengan 5 terlemah: topik, janji judul, durasi.
3. Pembuka dari 3 video terbaik dan 3 terlemah: `yt.py transkrip URL`, baca 30 detik pertama.
4. Thumbnail: minta tangkapan layar halaman channel kalau gambarnya tidak bisa dibuka.
5. Retensi dan CTR hanya ada di Studio pemilik. Minta CSV atau tangkapan layar 3 video; tanpa itu, jangan diberi skor.

## Nilai 0–100

| Aspek | Tinggi kalau |
|---|---|
| Hook | Janji judul muncul dalam 10 detik, tanpa salam panjang |
| Judul | Spesifik, intinya di 60 karakter pertama, tidak menipu |
| Thumbnail | Satu fokus, terbaca kecil, tidak mengulang judul |
| Jadwal upload | Jeda antar video stabil. Teratur 2 minggu sekali lebih baik daripada 5 video lalu hilang sebulan |
| Retensi | Dari data Studio saja |

Tiap skor wajib punya bukti: video mana, angka berapa, kutipan apa. Tidak ada bukti: tulis "belum ada data", bukan 50. Skor ini penilaian supaya bisa dibandingkan dengan audit berikutnya, bukan angka dari YouTube.

## Pilih satu

Tentukan **satu hal yang dibenerin duluan**: yang skornya rendah **dan** paling hulu. Orang harus klik dulu (judul, thumbnail), lalu bertahan (hook), baru retensi tengah dan jadwal berpengaruh.

## Hasil

Simpan ke `channel/audit-<tanggal>.md`. Kalau ada audit lama, bandingkan. Isinya:

- Tabel aspek, skor, bukti.
- **Benerin satu ini dulu:** apa, kenapa, dan contoh perbaikan pada satu video yang nyata.
- Yang sudah bagus dan jangan diubah.
- Data yang kurang dan cara mengambilnya.

Lanjutannya: skill untuk aspek itu (`/yt-script` untuk hook, `/yt-package` untuk judul dan thumbnail, `/yt-plan` untuk jadwal).
