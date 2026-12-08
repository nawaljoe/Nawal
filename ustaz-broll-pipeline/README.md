# Video Ustaz + B-roll (split-screen bertopeng) — 9:16, 1080×1920, 30fps

Aliran kerja (semua dijalankan dalam sesi cloud):
1. `transcribe.py` — faster-whisper large-v3 (ms) → `transcript.json` (perkataan + masa).
2. `build_captions.py` — betulkan ejaan Whisper (Majlis Agama Islam Johor, bermastautin di Johor, elaun, pertandingan…), pecah ikut jeda → `remotion-video/src/ustaz-broll/captions.json`.
3. `prep_broll.sh` — stabilkan (vidstab 2-pass, smoothing 20) + skala 1080×1920@30 + grade seragam.
4. `prep_ustaz.sh` — grade warna ustaz + audio (highpass, afftdn, EQ, kompresor, loudnorm −14 LUFS).
5. Remotion komposisi `UstazBroll` (`remotion-video/src/ustaz-broll/`): `timeline.ts` = garis masa B-roll (edit di sini), `Main.tsx` = lapisan ustaz / panel B-roll bertopeng berbulu / sari kata.

Aset media berat disimpan di `remotion-video/public/ustaz-broll/` (tidak dalam git).
Render: `cd remotion-video && npx remotion render UstazBroll out/ustaz_broll.mp4 --codec=h264 --crf=16 --audio-codec=aac --jpeg-quality=95`
