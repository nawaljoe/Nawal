# Gaya slaid: Penggulungan Hal Ehwal Agama Islam, DUN Johor (Belanjawan 2027)

Penjana: `build.js` (pptxgenjs). Jalankan `npm install && npm run build` (versi biasa) atau `npm run build:canva` (versi mesra Canva). Output ke `../output/`. Aset (logo, poster Tekad, QR, latar) dalam `assets/`.

## Format
- 16:9, 13.333 x 7.5 inci (1920 x 1080 px). Satu slaid satu mesej; mesti jelas dalam 5-10 saat di skrin besar.
- Fon Arial sahaja. Tajuk 30pt tebal navy, subtajuk 15pt kelabu, isi 13-16pt, angka utama 32-64pt tebal.
- Bahasa Melayu. Kekalkan angka dan istilah rasmi daripada sumber; jangan cipta fakta atau statistik. Tandakan angka yang tidak konsisten untuk pengesahan (nota pembentang + nota semakan), jangan betulkan sendiri.

## Warna
Navy `20237A` (utama), merah `CF2430` (aksen/sasaran), tint `EEF0FA`, tengah `8E96C9`, kelabu `4A4F6A`, teks `141A4A`, kuning `F2A900` (garis trend / penanda draf sahaja). Latar slaid gelap: navy gradien + corak bulatan halus (`bg_dark`). Latar takziah: hitam + corak segi empat halus (`bg_takziah`).

## Susun atur
- Penjuru atas kiri: pil navy (nama ADUN atau kategori, huruf besar 12pt berjarak). Tajuk 30pt di bawah (disandar ke bawah), subtajuk di bawahnya. Kandungan bermula y 2.35.
- Footer: teks kecil "HAL EHWAL AGAMA ISLAM NEGERI JOHOR | PENGGULUNGAN BELANJAWAN 2027" kiri; tiga logo (Belanjawan 2027, jata Johor, Maju Johor) kanan. **Tiada nombor muka surat** (footer atau atas).
- Kad putih bucu bulat, bayang halus; kad hero navy untuk angka utama. Ikon dalam heksagon (motif logo Maju Johor), putih atas navy/merah.
- Variasi susun atur antara slaid: angka besar, garis masa, perbandingan, carta aliran, rangkaian, jadual, graf.
- Ruang gambar: kotak bergaris putus-putus (tint + ikon kamera + keterangan). Poster Tekad dari Drive dimasukkan dalam bingkai putih bersempadan (grid persegi). QR dipaparkan sebesar mungkin.
- Slaid gelap (hero Bahagian B, ayat, penutup): logo dalam pil putih di bawah tengah.
- Ayat Al-Quran: gambar fon Amiri Quran (putih atas navy), terjemahan daripada teks sendiri. Takziah: gaya "Al-Fatihah", khat Arab daripada gambar contoh pengguna, foto bulat hitam putih tepi lembut, nama + (tahun lahir - wafat), doa. No. IC tidak dipaparkan.

## Peraturan khas pengguna
- Slaid tertentu (cth. zakat) buang logo Belanjawan 2027; dua logo (jata Johor + Maju Johor) di kanan atas jika diminta.
- Graf menaik: garis/bar jelas; jika paksi tidak bermula sifar, nyatakan pada slaid ("Paksi menegak bermula pada RM... juta").
- Hantar fail yang diminta sahaja (selalunya satu slaid, PPTX); kadangkala "Canva editable".

## Mesra Canva (`CANVA=1`)
Tiada objek pada layout/master; latar, footer dan logo diletakkan terus pada setiap slaid. Graf dibuat daripada bentuk + teks (bukan carta asli). Gambar dimampatkan. Import ke Canva belum diuji dari sesi ini (alat Canva menolak muat naik PPTX).

## Semakan sebelum hantar
Jalankan pengesah fail PPTX, render ke PDF/JPG (LibreOffice) dan periksa: teks melimpah, bertindih, jarak, kontras. Satu slaid disalin ke fail sendiri dengan python-pptx; pastikan `[Content_Types].xml` ada `Default Extension="jpg"` jika slaid ada gambar jpg.
