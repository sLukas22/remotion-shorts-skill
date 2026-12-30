---
name: yt-seo
description: "Menulis deskripsi YouTube, kata kunci, dan hashtag yang siap tempel dari skrip atau transkrip. Pakai untuk /yt-seo, 'buatkan deskripsi', 'hashtag YouTube', 'SEO video', atau 'biar gampang dicari'."
---

# yt-seo: deskripsi

Baca `<skill>/../yt-tim/references/aturan.md`, `channel/profil.md`, dan isi folder videonya dulu.

## Langkah

1. **Pilih 1 kata kunci utama dan 2–4 pendukung** dari cara penonton bertanya. Cek dengan `yt.py niche "kata kunci"`: judul yang muncul memperlihatkan kata yang benar-benar dipakai. Jangan menyebut volume pencarian, datanya tidak ada.
2. **Dua kalimat pertama paling penting**, karena itu yang terlihat sebelum "selengkapnya". Isinya apa yang didapat penonton, dengan kata kunci utama yang masuk secara wajar. Bukan "Halo semuanya, di video kali ini".
3. **Isi berikutnya:** ringkasan 2–4 kalimat yang tidak membocorkan hasil, alat atau bahan yang disebut di video, chapter dari `chapter.txt`, tautan dari pengguna, lalu kredit dan sumber.
4. **Hashtag 3**, spesifik ke topiknya. Tag di kolom tag cukup beberapa, terutama untuk kata yang sering salah ketik.
5. ```bash
   python3 <skill>/../yt-tim/scripts/cek.py deskripsi video/<nama>/deskripsi.txt --durasi 12:30
   ```
   Perbaiki sampai tidak ada `SALAH`.

## Aturan

- Jangan menumpuk kata kunci dan jangan menyebut channel atau merek yang tidak ada di video.
- Tautan afiliasi atau sponsor harus disebut jelas, dan pengguna mencentang promosi berbayar di Studio.
- Tautan yang belum ada ditulis `[ISI: tautan produk]`.

## Hasil

`video/<nama>/deskripsi.txt` siap tempel, dan tampilkan isinya di chat dalam blok kode. Kata kunci dan tag ditulis terpisah di bawahnya.
