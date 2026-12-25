# Source: Udin Disuruh Beli Garam

Karakter, dunia 3D, musik, dan efek suara dibuat dengan kode (three.js + numpy). Suara: Supertonic 3 (lokal, `pip install supertonic faster-whisper soundfile scipy`).

```bash
# dari folder source/
python tts/gen.py 0        # ulangi untuk 1, 2, 3; lalu gen2.py 0..2 dan gen3.py (hanya kalau mau rekam ulang dialog)
python timeline.py         # susun dialog -> build/voice.wav + build/timeline.json
cd build && npm install
node render.mjs frames 0-1121 4
python audio.py            # musik + SFX + dialog -> mix.wav
ffmpeg -framerate 30 -i frames/f%04d.jpg -i mix.wav -af "volume=2.9dB,alimiter=limit=0.84:level=false" -c:v libx264 -crf 21 -pix_fmt yuv420p -c:a aac -b:a 192k video.mp4
```

- Dialog: `tts/lines.py`. Waktu mulai tiap dialog: `START` di `timeline.py`.
- Tampilan karakter: `build/cast.js`. Adegan dan kamera: `build/main.js`.
