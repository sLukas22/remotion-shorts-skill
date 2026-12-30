---
name: yt-edit
description: "Menyusun daftar potongan edit dari transkrip atau rekaman: bagian hening, bertele-tele, dan yang diulang, lengkap dengan waktunya. Bisa langsung merender potongan kasar tanpa mengubah file asli. Pakai untuk /yt-edit, 'potong bagian hening', 'bersihkan rekaman', 'bagian mana yang harus dipotong'."
---

# yt-edit: daftar potongan

Baca `<skill>/../yt-tim/references/aturan.md` dulu. `ALAT` = `<skill>/../yt-tim/scripts/`.

## Langkah

1. **Dapatkan transkrip berwaktu.** SRT, VTT, atau teks `00:12 Kalimat` bisa langsung dipakai. Kalau cuma ada rekaman:
   ```bash
   python3 ALAT/transkrip.py rekaman.mp4 -o video/<nama>/transkrip.json
   ```
2. **Cari kandidat.** Sertakan `--media` kalau file-nya ada, karena hening dibaca dari suaranya:
   ```bash
   python3 ALAT/potongan.py cari video/<nama>/transkrip.json --media rekaman.mp4 -o video/<nama>/potongan.json
   ```
   Ruangan berisik dan hening tidak ketemu: coba `--batas-db -28`. Gaya santai: `--hening 1.5`.
3. **Baca seluruh transkrip sendiri dan perbaiki daftarnya.** Alat cuma menangkap pola yang kelihatan. Tugasmu:
   - **Tambah** yang butuh dipahami: penjelasan yang diulang dengan kata lain, cerita yang tidak kembali ke janji video, pembuka sebelum hook.
   - **Kembalikan** yang salah tangkap: jeda sebelum kejutan, hening saat ada aksi di layar, pengulangan untuk penekanan.
   - Untuk yang diulang, pertahankan yang paling lancar. Biasanya yang terakhir.

   Tulis hasilnya ke `potongan.json` dengan format yang sama (`mulai`, `selesai`, `alasan`, `teks`). Waktu boleh `"1:02.5"`.
4. **Tunjukkan daftarnya** dan tandai yang ragu. Hening di video dengan aksi hanya bisa dipastikan dengan melihat gambarnya: ambil frame-nya dengan ffmpeg.
5. **Render kalau diminta:**
   ```bash
   python3 ALAT/potongan.py render rekaman.mp4 video/<nama>/potongan.json video/<nama>/potongan-kasar.mp4
   ```

## Hasil

Mulai dengan jumlah potongan dan total waktu yang dihemat ("3 potongan, −16,1 dtk"), lalu tabel mulai, selesai, alasan, ucapan. Setelah dipotong, waktu bergeser: chapter dan Shorts dibuat dari transkrip video **jadi**, bukan rekaman mentah. Lanjutannya: `/yt-chapters` dan `/yt-seo`.
