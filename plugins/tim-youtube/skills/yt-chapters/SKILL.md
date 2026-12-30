---
name: yt-chapters
description: "Membuat chapter YouTube (timestamp) dari transkrip video jadi, dan memastikan aturannya terpenuhi supaya muncul. Pakai untuk /yt-chapters, 'buatkan timestamp', 'chapter video', atau 'kenapa chapter saya tidak muncul'."
---

# yt-chapters: chapter

Baca `<skill>/../yt-tim/references/aturan.md` dulu.

## Langkah

1. **Transkrip dari video yang sudah jadi**, bukan rekaman mentah: `yt.py transkrip URL` untuk yang sudah diunggah, atau `transkrip.py video.mp4`. Keduanya di `<skill>/../yt-tim/scripts/`.
2. **Cari titik ganti topik**, bukan membagi rata. Video 5–10 menit biasanya 4–7 chapter. Mulai tiap chapter di awal kalimatnya, dibulatkan ke bawah ke detik penuh.
3. **Beri nama** 2–5 kata yang menjelaskan isinya. Hindari "Pembuka" dan "Penutup". Chapter hasil jangan membocorkan jawabannya: "Hasilnya", bukan "Kopi sachet menang".
4. Simpan ke `video/<nama>/chapter.txt`, lalu cek dengan durasi videonya:
   ```bash
   python3 <skill>/../yt-tim/scripts/cek.py chapter video/<nama>/chapter.txt --durasi 2:10
   ```

## Format

```
0:00 Dua kopi, satu pemenang
0:21 Cara gua nguji
1:02 Rasa pertama
1:37 Hasilnya
```

## Chapter tidak muncul

Jalankan `cek.py` pada deskripsinya. Kalau aman, sebab lain menurut YouTube: channel punya teguran aktif, atau isinya dianggap tidak cocok untuk sebagian penonton. Di forum YouTube juga ada laporan bahwa fitur lanjutan channel harus aktif dulu. Chapter tidak dijamin selalu tampil.
