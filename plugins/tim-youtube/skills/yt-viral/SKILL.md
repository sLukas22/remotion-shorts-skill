---
name: yt-viral
description: "Mencari video yang lagi tembus di satu niche YouTube, diurutkan dari yang paling jauh mengalahkan kondisi normal channel-nya sendiri, lalu mengubah polanya jadi ide. Pakai untuk /yt-viral, 'cari ide video', 'video apa yang lagi rame di niche saya', riset niche, atau riset kompetitor."
---

# yt-viral: riset niche

Tayangan besar di channel besar tidak berarti apa-apa. Yang dicari: video yang jauh melampaui channel-nya sendiri, karena di situ idenya yang bekerja, bukan jumlah subscriber.

Baca `<skill>/../yt-tim/references/aturan.md` dan `channel/profil.md` dulu.

## Langkah

1. **Tentukan niche** dari permintaan atau profil. Pakai frasa yang diketik penonton ("resep kopi rumahan"), bukan kategori ("kuliner").
2. **Ambil datanya.** Kalau profil punya channel pembanding, pakai itu, karena lebih tepat:
   ```bash
   python3 <skill>/../yt-tim/scripts/yt.py tembus @channelA @channelB @channelC -o video/riset/data.json
   python3 <skill>/../yt-tim/scripts/yt.py niche "resep kopi rumahan" -o video/riset/data.json
   ```
   Default-nya video 6 bulan terakhir. Tambah `--tab shorts` untuk Shorts (lebih lambat, 15 terbaru per channel, jadi pilih 3–4 channel saja); jangan dicampur dengan video panjang.
3. **Buang yang menyesatkan**: channel di luar niche, video yang naik karena berita atau tokoh sesaat, kolaborasi dengan orang terkenal.
4. **Baca polanya** dari video dengan rasio 2x ke atas. Untuk 3 teratas, ambil pembukanya dengan `yt.py transkrip URL`. Cari apa yang berulang: janji judul, format (tes, banding, tantangan), sudut pandang, rentang harga, taruhannya.
5. **Ubah jadi 5 ide** untuk channel ini. Tiap ide menyebut video mana yang jadi buktinya dan apa bedanya.

## Hasil

Simpan ke `video/riset/riset.md`:

- Tabel dari alat, maksimal 10 baris, dengan tautan.
- 2–4 pola, masing-masing dengan video buktinya.
- 5 ide: judul kerja, kenapa berpeluang, bukti, tingkat kesulitan. Tandai satu yang paling layak dibuat duluan dan alasannya.

Sebut tanggal pengambilan dan jumlah channel. Kalau cuma 1 video yang mendukung suatu pola, bilang begitu. Lanjutannya: `/yt-script` dengan ide yang dipilih.
