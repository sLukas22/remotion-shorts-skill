---
name: yt-package
description: "Mengecek dan membuat judul serta thumbnail YouTube sebagai satu pasangan: tidak mengulang kata, janjinya sama dengan isi video, terbaca di HP. Pakai untuk /yt-package, 'cek judul saya', 'buatkan judul', 'ide thumbnail', 'kenapa CTR rendah', atau saat pengguna mengirim gambar thumbnail."
---

# yt-package: judul + thumbnail

Penonton melihat keduanya bersamaan, jadi dinilai bersamaan. Judul mengatakan satu hal, thumbnail menambah hal lain.

Baca `<skill>/../yt-tim/references/aturan.md`, `channel/profil.md`, dan `skrip.md` videonya kalau ada.

## Mengecek pasangan yang sudah ada

1. Lihat gambar thumbnail-nya. Lihat juga versi kecilnya, karena begitulah penonton melihatnya: `ffmpeg -i thumb.png -vf scale=168:-1 kecil.png`.
2. Jalankan:
   ```bash
   python3 <skill>/../yt-tim/scripts/cek.py paket --judul "..." --teks-thumbnail "..."
   ```
3. Jawab lima pertanyaan, masing-masing satu kalimat:
   - **Dobel?** Ada kata atau informasi yang diulang.
   - **Terbaca?** Di ukuran kecil, dan tidak tertutup label durasi di kanan bawah.
   - **Satu fokus?** Mata jatuh ke satu benda atau wajah dulu.
   - **Penasaran?** Berdua menimbulkan pertanyaan yang tidak ada kalau sendirian.
   - **Jujur?** Videonya benar-benar menjawab janji itu, dan cepat.
4. Beri putusan (pakai, perbaiki, atau ganti) dan versi perbaikannya, bukan cuma kritik.

## Membuat baru

Buat **3 pasangan** yang idenya berbeda, bukan 3 susunan kata. Tiap pasangan:

- Judul: inti di 60 karakter pertama, maksimal 100.
- Teks thumbnail: 0–4 kata, tidak ada yang sama dengan judul.
- Gambar: satu fokus, latar, warna, ekspresi. Cukup jelas untuk difoto atau didesain.
- Pertanyaan yang muncul di kepala penonton.

Jalankan `cek.py paket` untuk ketiganya, lalu urutkan dan sebut alasannya. Tiga pasangan ini bisa langsung dipakai untuk tes A/B di Studio (komputer saja, bukan Shorts).

Kalau pengguna minta gambarnya dan ada tool pembuat gambar, sebut biayanya dulu. Wajah asli memakai foto dari pengguna, bukan wajah buatan.

## Hasil

Simpan ke `video/<nama-pendek>/paket.md`. Di chat: pasangan yang disarankan, alasannya, dan dua cadangan.
