---
name: yt-shorts
description: "Mengubah video panjang atau skrip jadi YouTube Shorts: memilih bagian yang kuat berdiri sendiri, memotongnya jadi 1080x1920, dan menulis judulnya. Pakai untuk /yt-shorts, 'bikin Shorts dari video ini', 'potong jadi klip', atau 'ide Shorts'."
---

# yt-shorts: Shorts

Baca `<skill>/../yt-tim/references/aturan.md` dulu. `ALAT` = `<skill>/../yt-tim/scripts/`.

## Dari video panjang (milik pengguna)

1. Transkrip video jadinya: `transkrip.py video.mp4 -o ...`.
2. **Pilih 3 bagian.** Syaratnya: dimengerti tanpa menonton yang lain, kalimat pertamanya sudah menarik, dan selesai (ada hasil atau kejutan). 20–45 detik biasanya cukup; batasnya 3 menit.
3. Tunjukkan pilihannya: waktu, kalimat pembuka, kalimat penutup, alasan.
4. Potong:
   ```bash
   python3 ALAT/klip.py video.mp4 1:02 1:37 video/<nama>/short-1.mp4
   python3 ALAT/klip.py video.mp4 1:02 1:37 video/<nama>/short-1.mp4 --gaya blur
   ```
   `potong` mengisi layar dari bagian tengah. `blur` mempertahankan gambar utuh; pakai kalau ada teks di layar atau orangnya di pinggir.
5. **Lihat hasilnya**: ambil 3 frame dengan ffmpeg dan pastikan orangnya tidak terpotong. Mulai dan akhir harus pas di kalimat.

Klip ini belum punya teks di layar. Sebutkan itu, karena banyak orang menonton tanpa suara.

## Dari ide atau skrip, tanpa rekaman

Kalau skill `remotion-shorts-skill` tersedia, pakai untuk Shorts teks bergerak. Kalau tidak, tulis naskah Shorts 20–45 detik: hook di detik pertama, satu ide, akhir yang nyambung ke awal.

## Aturan

- Hanya video milik pengguna atau yang izinnya jelas. Jangan mengunduh video orang untuk diunggah ulang.
- Shorts bukan cuplikan iklan. Kalau penonton harus pindah ke video lain untuk mengerti, pilih bagian lain.
- Musik: hanya yang haknya jelas.

## Hasil

File klipnya, judul tiap Short (cek dengan `cek.py paket`), dan urutan tayangnya. Upload tetap oleh pengguna.
