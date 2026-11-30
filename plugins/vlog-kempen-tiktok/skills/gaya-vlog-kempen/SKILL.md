---
name: gaya-vlog-kempen
description: Gaya suntingan vlog "turun padang" / jalan kempen ala @mnhelmy (TikTok, 6 video dikaji) — rakaman tangan long-take, tajuk hook merah 3 saat, kapsyen bold pop-in 2–6 patah perkataan, label konteks merah, sisip meme kucing sebagai reaksi, blur muka, bunyi asal tanpa muzik, kad penutup poster. Guna bila Nawal minta edit rakaman mentah vlog/lawatan/aduan/kempen jadi TikTok bergaya sama, atau nak tiru gaya video @mnhelmy.
---

# Gaya Vlog Kempen (@mnhelmy)

Dikaji daripada 6 video (76–144s, 9:16, 720×1280, 30fps; 93k–1.1J tontonan). Rahsianya: **suntingan
ringan, bukan berat** — kekalkan rasa rakaman telefon yang "betul-betul ada di situ", tambah hanya
apa yang menolong penonton faham & ketawa. Jawab Nawal dalam BM santai.

## Resipi ringkas (ikut turutan ini)

1. **Hook 0–3s**: tajuk merah besar atas skrin, 2 baris, huruf besar, bahasa pasar/provokatif
   (cth. "MAKCIK KAU BAGI KETUPAT", "DAGING MURAH AHAD NI", "BEDAH PAKAI VIDEO CALL").
   Mula dengan **momen paling lucu/pelik**, bukan intro. Sentiasa hilang tepat ~3.0s.
2. **Badan**: long-take (purata 1 potongan setiap 8–15s; video temu bual kadang 30–40s tanpa potong).
   Potong hanya untuk: buang bahagian mati, lompat masa (jump cut), atau selit reaksi.
3. **Kapsyen dibakar** sepanjang dialog — wajib (penonton tonton senyap). Lihat spesifikasi bawah.
4. **Label konteks merah** (2–3s) bila perlu terangkan siapa/bila/di mana: "DAK NOR BARU KELUAR LOKAP",
   "FLASHBACK", "SEBELUM / SELEPAS 27 NOVEMBER 2026", "ADUAN 26 NOVEMBER 2026", "PERCUBAAN KEDUA".
5. **Sisip meme kucing** (1.5–2.5s, skrin penuh, bunyi meme ikut) selepas ayat lucu/kenyataan
   dramatik — dengan kapsyen merah bergaya dialog ("EH UNCLE?", "AUNTY– YOU ULANG BALIK APA U CAKAP").
6. **Privasi**: blur/mosaik muka orang awam/pesakit/kanak-kanak yang tak setuju (pixelate segi empat).
7. **Bunyi**: bunyi asal sahaja ("original sound") — **tiada muzik latar**. Perbualan di lokasi
   dinormalkan kuat (~ -9 hingga -13 LUFS, puncak ~0 dBFS). SFX hanya melalui sisip meme.
8. **Penutup**: kad statik poster/logo ~2.3s (kempen, ajakan). Untuk video aduan: kolaj
   **SEBELUM → SELEPAS** (foto asal, label merah + tarikh) sebagai ganjaran akhir.
9. **Kapsyen posting**: 1–2 ayat santai + emoji, sebut nama/tempat/tarikh, CTA ringan
   ("korang dah belum?", "tunai janji itu wajib"), hashtag minimum.

## Spesifikasi visual (720×1280; skala ikut lebar W)

| Elemen | Spesifikasi |
|---|---|
| Fon | Sans tebal sangat (Montserrat/Poppins ExtraBold) — fallback Inter ExtraBold |
| Tajuk hook | MERAH #FF2424, garis hitam tebal (~0.007W) + bayang/glow merah, HURUF BESAR, tengah, ~11–25% dari atas, saiz ≈ 0.125W, pop-in 110ms, 0–3s |
| Label konteks | Sama warna dengan hook, lebih kecil (≈ 0.052W), 1–3 baris, ~13–20% dari atas, 2–3s |
| Kapsyen | Huruf kecil/biasa (bukan CAPS), saiz ≈ 0.072W, tengah, ~72–78% dari atas (di atas zon UI TikTok), 2–6 patah perkataan, 1–2 baris, pop-in 110ms (skala 82→100%) |
| Warna kapsyen | `biru` = putih + garis biru tua #1B1B7A (lalai) · `oren` = kuning-oren #FFB000 + garis merah tua (video pasar/daging) · `pink` = pink #FF5FA8 + garis putih (video santai/basikal). **Satu warna setiap video** |
| Ritma kapsyen | Satu kapsyen ikut satu nafas/frasa ≈ 1–2.5s; ketawa ditulis "Ha ha ha"; loghat dikekalkan ("kayuh kayuh", "Waibee", "Eh seminggu lagi") |
| Sisip meme | Skrin penuh 9:16, 1.5–2.5s, bunyi asal meme |
| Kad penutup | Poster/logo di tengah, latar hitam, ~2.3s |
| Eksport | H.264, 30fps, CRF 18, AAC 192k, yuv420p |

## Pustaka meme & SFX (dalam `assets/`)

**Meme (`assets/meme/`, 720×1280, dengan bunyi asal)** — diekstrak daripada 4 sisip dalam video rujukan:
`kucing_eh_uncle`, `kucing_aunty_ulang`, `kucing_marah`, `tauke_sapa_cakap_tu`.
⚠️ Klip ni ada **teks merah/biru yang dah dibakar** daripada suntingan asal dan meme itu hak pihak
ketiga — gunakan sebagai rujukan/latihan. Untuk video sebenar, simpan meme **bersih** sendiri
(`assets/meme/<nama>.mp4`) lalu panggil ikut nama dalam `inserts`.

Bila guna meme: selepas ayat lucu/dramatik, 1.5–2.5s, skrin penuh; kucing marah/terkejut untuk
pertengkaran, reaksi "apa cakap tu?" untuk kenyataan pelik; letak kapsyen merah bergaya dialog.

**SFX (`assets/sfx/*.wav`, dijana asli oleh `scripts/jana_sfx.py` — bebas hak cipta)**

| Nama | Bunyi | Bila guna |
|---|---|---|
| `boom` | hentaman rendah | tajuk hook 0s, kenyataan dramatik |
| `pop` | pop pendek | label konteks muncul |
| `whoosh` | angin | tepat sebelum sisip meme / peralihan |
| `scratch` | gesel rekod | jeda lucu selepas kenyataan pelik |
| `ding` | loceng | "betul!", angka/fakta penting |
| `tik` | klik kecil | kapsyen berturutan (jarang) |
| `sedih` | nada turun | kecewa/ketawa pahit |

`"auto_sfx": true` dalam `cues.json` = `boom` pada hook, `pop` pada setiap label, `whoosh` sebelum
setiap sisip. Tambah manual: `"sfx":[{"s":5.8,"name":"scratch","vol":0.6}]`. Kekalkan SFX **jarang
& perlahan** (vol 0.5–0.8) — rujukan memang hampir tiada muzik/SFX selain bunyi meme. Pek ni
ialah penghampiran saya (audio rujukan tak boleh diasing); tukar dengan SFX kegemaran Nawal
dengan letak fail ber-nama sama dalam `assets/sfx/`.

## Cara guna (skrip siap)

```bash
# 1) transkrip BM → tulis cues.json (lihat contoh/cues.contoh.json)
# 2) bakar semua overlay:
python3 plugins/vlog-kempen-tiktok/skills/gaya-vlog-kempen/scripts/vlog_overlay.py mentah.mp4 cues.json keluar.mp4
```

`cues.json` ada: `hook`, `captions[{s,e,t,style?}]`, `labels[{s,e,t}]`, `inserts[{s,e,file,audio?}]`,
`sfx[{s,name,vol}]`, `auto_sfx`, `endcard`, `endcard_dur`. `inserts[].file` boleh nama meme (cth. `kucing_marah`) atau laluan. Skrip menjana fail ASS (libass) + overlay ffmpeg; font jatuh ke Inter
jika Montserrat tiada (`GAYA_FONT` untuk tukar). Potongan/jump cut & blur muka dibuat dahulu
(ffmpeg `trim/concat`, `boxblur`/`pixelize` dengan `enable='between(t,a,b)'`).

## Aliran kerja

1. Tonton rakaman mentah (contact sheet 1 frame/6s + transkrip Whisper `ms`). Cari **momen hook**
   dan frasa paling kuat. Whisper lemah pada loghat Melaka/Cina-Melayu → **semak sendiri**, jangan
   masukkan perkataan yang tak pasti dalam kapsyen.
2. Tunjuk Nawal pelan ringkas: tajuk hook, senarai label, tempat sisip meme, urutan potongan.
   Tunggu lulus sebelum render pertama.
3. Render → semak contact sheet + dengar bunyi → hantar.

## Jangan

- Jangan reka dialog/kejadian/angka; jangan tambah muzik latar atau transisi mewah/zoom berlebihan.
- Jangan tukar maksud kata-kata orang; jangan paparkan muka orang yang perlu dilindungi.
- Jangan tuntut data yang tak disahkan (harga, tarikh, jumlah) — ambil daripada rakaman/Nawal.
- Kandungan ini politik/kempen: pastikan Nawal sahkan fakta & kebenaran siaran sebelum terbit.

## Contoh dikaji (rujukan, bukan salinan)

| Video | Durasi | Tajuk hook | Kapsyen | Ciri khas |
|---|---|---|---|---|
| Ketupat / uncle | 129s | MAKCIK KAU BAGI KETUPAT | biru | 2 sisip kucing, kad poster penutup |
| Dak Nor (testimoni) | 144s | DAK NOR | biru | wajah bercakap 1 take + sisip foto lama berlabel |
| Basikal uncle | 106s | LAWA + disclaimer tarikh | pink | video lama diedit lewat, label "PERCUBAAN KEDUA" |
| Bedah video call | 117s | BEDAH PAKAI VIDEO CALL | biru | label "FLASHBACK", sisip kucing |
| Daging murah | 126s | DAGING MURAH AHAD NI | oren | sisip lucu "TAUKE DAGING – SAPA CAKAP TU", info lokasi di akhir |
| Pokok tumbang | 76s | POKOK TUMBANG GUYS | biru | SEBELUM/SELEPAS dengan tarikh aduan & siap |

Statistik: 1.1J / 985k / 903k / 933k tontonan (video bercerita/ketawa) vs ~95k (video aduan teknikal)
— **watak + loghat + humor** menang berbanding berita pentadbiran; letak momen lucu dalam 3 saat pertama.
