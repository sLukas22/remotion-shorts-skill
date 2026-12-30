# Tim YouTube

Tim kecil di dalam Claude untuk mengurus channel YouTube. Ada 11 skill, tiap skill mengerjakan satu tugas, dan satu koordinator yang membagi kerjanya. Gratis, tanpa daftar, tanpa API key.

**Satu batasnya: tim ini tidak upload, tidak posting, dan tidak membalas komentar.** Hasilnya siap tempel, tombolnya tetap kamu yang tekan.

## Pasang

Di Claude Code:

```
/plugin install tim-youtube --marketplace sLukas22/remotion-shorts-skill
```

Lalu bilang: **"Urusin channel YouTube saya, ini linknya: ..."**

## Isi tim

| Skill | Tugas | Yang kamu kasih |
|---|---|---|
| `/yt-tim` | Koordinator: profil channel, gaya bicara, urutan kerja | tautan channel |
| `/yt-viral` | Video yang tembus di niche, diurutkan dari yang paling jauh mengalahkan channel-nya sendiri | niche atau channel pembanding |
| `/yt-script` | Satu ide jadi skrip, dengan 5 hook yang dinilai | ide |
| `/yt-package` | Judul dan thumbnail dicek sebagai pasangan | judul, gambar |
| `/yt-edit` | Daftar potongan: hening, bertele-tele, diulang. Bisa merender potongan kasar | rekaman atau transkrip |
| `/yt-retention` | Di mana orang kabur dan apa yang diubah | CSV atau tangkapan layar Studio |
| `/yt-comment` | Draf balasan dalam gaya kamu | tautan video |
| `/yt-seo` | Deskripsi, kata kunci, hashtag | skrip atau transkrip |
| `/yt-chapters` | Chapter yang memenuhi aturan YouTube | transkrip |
| `/yt-audit` | Skor channel, lalu satu hal yang dibenerin duluan | tautan channel |
| `/yt-shorts` | Bagian terbaik video panjang jadi 1080x1920 | file video |
| `/yt-plan` | Jadwal 4 minggu yang sanggup dijalani | waktu yang kamu punya |

## Kebutuhan

Skill-nya cuma teks, jadi langsung jalan. Alat pendukungnya butuh Python 3.9 ke atas, dan sebagian butuh tambahan yang juga gratis:

- **yt-dlp**, untuk membaca data publik YouTube: `python3 -m pip install -U yt-dlp`
- **ffmpeg**, untuk memotong video
- **faster-whisper**, untuk mentranskrip rekaman sendiri: `python3 -m pip install faster-whisper`

Di sesi cloud Claude, `www.youtube.com` harus diizinkan di pengaturan jaringan environment-nya. YouTube kadang menolak server cloud; kalau begitu, jalankan dari komputer sendiri atau kirim tangkapan layar.

Retensi dan CTR cuma bisa dilihat pemilik channel, jadi harus kamu yang mengirimnya dari YouTube Studio.

## Tes

```
python3 -m unittest discover -s plugins/tim-youtube/tests
```

Aturan YouTube yang dipakai dan sumbernya ada di [`aturan.md`](skills/yt-tim/references/aturan.md). Lisensi MIT.
