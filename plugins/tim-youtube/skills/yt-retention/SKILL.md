---
name: yt-retention
description: "Membaca data retensi penonton YouTube, menunjukkan di detik berapa orang kabur, apa yang sedang diucapkan, dan apa yang harus diubah. Pakai untuk /yt-retention, 'kenapa penonton kabur', 'baca grafik retensi', atau saat pengguna mengirim CSV atau tangkapan layar retensi dari YouTube Studio."
---

# yt-retention: di mana orang kabur

Baca `<skill>/../yt-tim/references/aturan.md` dulu.

## Dapatkan datanya

- **CSV (paling tepat).** Di komputer: YouTube Studio, buka videonya, Analytics, laporan Audience retention, Advanced mode, lalu Export current view. Nama menunya bisa berubah.
- **Tangkapan layar.** Baca titiknya dari gambar, dan sebut semua angkanya perkiraan.
- Butuh juga durasi video, dan transkripnya kalau ada (`yt.py transkrip URL`).

Data ini cuma bisa dilihat pemilik channel. Jangan memperkirakan retensi video orang lain.

## Langkah

1. ```bash
   python3 <skill>/../yt-tim/scripts/retensi.py retensi.csv --durasi 2:10 --transkrip video/<nama>/transkrip.json
   ```
2. **Cari sebabnya** dari ucapan dan gambar tepat sebelum turun. Yang sering terjadi:

   | Pola | Biasanya karena | Perbaikan |
   |---|---|---|
   | Jatuh di 0–30 detik | Pembuka tidak sesuai judul, salam terlalu lama | Mulai dari hasil atau aksi |
   | Jatuh tajam di satu titik | Jawabannya sudah diberikan, sponsor, ganti topik | Pindahkan jawaban, buka pertanyaan baru dulu |
   | Turun pelan terus | Tempo datar | Potong, tambah perubahan tiap 30–45 detik |
   | Naik | Diputar ulang: menarik, atau tidak terbaca | Lihat gambarnya untuk membedakan |

3. **Pisahkan fakta dari dugaan.** "Turun 40 poin di 0:36" adalah fakta. "Karena intronya kepanjangan" adalah dugaan, dan sebut buktinya.
4. Data sedikit (di bawah sekitar 100 tayangan) naik-turunnya kebetulan. Bilang begitu.

## Hasil

- Angka utama: yang masih nonton di 0:30, rata-rata, dan di akhir.
- Titik kabur, terbesar dulu: waktu, poin yang hilang, yang diucapkan, yang diubah.
- **Satu perubahan** untuk video berikutnya. Untuk video yang sudah tayang, bagian buruk bisa dipotong dengan editor di Studio; yang melakukannya pengguna.

Kalau pola yang sama muncul di beberapa video, tulis ke `channel/profil.md` supaya `/yt-script` memakainya.
