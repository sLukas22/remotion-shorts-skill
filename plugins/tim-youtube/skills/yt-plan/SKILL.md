---
name: yt-plan
description: "Menyusun jadwal konten YouTube 4 minggu yang sanggup dijalani: video apa, tayang kapan, dan kapan harus menulis, rekaman, dan edit. Pakai untuk /yt-plan, 'buatkan jadwal upload', 'content plan', 'kalender konten', atau 'bulan ini bikin video apa'."
---

# yt-plan: jadwal

Baca `<skill>/../yt-tim/references/aturan.md`, `channel/profil.md`, `riset.md`, dan audit terakhir dulu.

## Langkah

1. **Tentukan kapasitas.** Tanya hanya kalau belum tertulis: berapa jam seminggu yang benar-benar ada. Kalau jam segitu cuma cukup untuk satu video, jadwalkan satu.
2. **Lihat kebiasaan sekarang** dengan `python3 <skill>/../yt-tim/scripts/yt.py ringkas @channel`. Naikkan pelan-pelan: dari sebulan sekali ke dua minggu sekali, bukan langsung tiga kali seminggu.
3. **Isi idenya** dari `riset.md` atau `/yt-viral`. Kira-kira 70% yang terbukti cocok di channel ini, 20% pengembangannya, 10% percobaan. Beri tahu mana yang percobaan.
4. **Mundur dari tanggal tayang**: riset dan skrip, rekaman, edit, judul + thumbnail, siap minimal sehari sebelumnya.
5. **Sisakan satu minggu longgar** atau satu video cadangan.
6. Cek tanggal penting yang relevan (Ramadan, Lebaran, tahun ajaran, rilis produk). Pastikan tanggalnya dengan pencarian, jangan dari ingatan.

Jam tayang terbaik cuma bisa dilihat di Studio ("Kapan penonton Anda aktif di YouTube"). Tanpa data itu, pilih jam yang tetap dan bilang itu bukan hasil perhitungan.

## Hasil

Simpan ke `channel/jadwal-<bulan>.md`:

| Minggu | Tayang | Video | Jenis | Skrip | Rekam | Edit + paket |
|---|---|---|---|---|---|---|

Ditambah Shorts yang diambil dari tiap video, dan satu ukuran keberhasilan untuk akhir bulan. Tutup dengan yang harus dikerjakan **minggu ini**. Lanjutannya: `/yt-script` untuk video pertama.
