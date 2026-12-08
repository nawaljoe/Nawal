// Garis masa B-roll — semua masa dalam SAAT mengikut video ustaz (124.4s).
// Edit fail ini sahaja untuk tukar/alih B-roll. `focus` = bahagian menegak klip (0 atas … 1 bawah)
// yang dipaparkan dalam panel; `zoom` = skala mula → akhir (Ken Burns perlahan).
export const FPS = 30;
export const TOTAL_FRAMES = 3732; // 124.388s

export type Seg = {
  clip: string; // fail dalam public/ustaz-broll/broll
  from: number; // masa mula panel
  to: number; // masa tamat panel
  inAt: number; // mula main dari saat ke-? dalam klip
  focus: number;
  zoom: [number, number];
  pan?: number; // anjakan mendatar (px) sepanjang klip
  why: string; // sebab pilihan (rujukan suntingan)
};

export const CLIP_LEN: Record<string, number> = {
  IMG_1491: 8.53, IMG_1492: 11.43, IMG_8355: 4.83, IMG_8356: 6.5, IMG_8357: 5.1,
  IMG_8358: 4.97, IMG_8359: 4.6, IMG_8360: 4.63, IMG_8361: 3.43, IMG_8362: 9.47, IMG_8363: 5.97,
};

export const SEGS: Seg[] = [
  { clip: "IMG_8359", from: 0.0, to: 4.4, inAt: 0.1, focus: 0.62, zoom: [1.05, 1.12], pan: -14, why: "pelajar tahfiz (kad tajuk)" },
  { clip: "IMG_8360", from: 4.4, to: 8.4, inAt: 0.2, focus: 0.6, zoom: [1.06, 1.12], pan: 12, why: "mereka yang pernah menghafaz" },
  { clip: "IMG_8361", from: 8.4, to: 11.6, inAt: 0.05, focus: 0.7, zoom: [1.05, 1.1], pan: -10, why: "membaca/menghafaz Quran" },
  { clip: "IMG_8356", from: 11.6, to: 17.6, inAt: 0.1, focus: 0.5, zoom: [1.06, 1.13], pan: 14, why: "bekerja bidang profesional" },

  { clip: "IMG_8362", from: 22.0, to: 31.0, inAt: 0.2, focus: 0.55, zoom: [1.04, 1.12], pan: -16, why: "hafiz-hafiz Quran dari kecil" },
  { clip: "IMG_1491", from: 31.0, to: 39.3, inAt: 0.1, focus: 0.5, zoom: [1.06, 1.14], pan: 12, why: "keputusan Majlis, umur 18 tahun" },

  { clip: "IMG_8358", from: 48.5, to: 53.3, inAt: 0.1, focus: 0.55, zoom: [1.06, 1.12], pan: -12, why: "dipanggil sesi penilaian" },
  { clip: "IMG_8357", from: 53.3, to: 58.2, inAt: 0.1, focus: 0.5, zoom: [1.06, 1.12], pan: 12, why: "datang dan lulus" },
  { clip: "IMG_8363", from: 58.2, to: 64.1, inAt: 0.0, focus: 0.5, zoom: [1.05, 1.12], pan: -14, why: "bermastautin di Johor" },

  { clip: "IMG_1492", from: 69.4, to: 80.8, inAt: 0.1, focus: 0.45, zoom: [1.05, 1.14], pan: 16, why: "kebenaran Majlis, sumbangan semasa" },

  { clip: "IMG_8355", from: 86.0, to: 90.6, inAt: 0.1, focus: 0.55, zoom: [1.06, 1.12], pan: -12, why: "tak ada menyumbang di Johor" },
  { clip: "IMG_8362", from: 90.6, to: 98.8, inAt: 1.0, focus: 0.4, zoom: [1.14, 1.06], pan: 14, why: "dibawa kepada Majlis untuk pertimbangan" },

  { clip: "IMG_8363", from: 105.0, to: 111.0, inAt: 0.0, focus: 0.62, zoom: [1.14, 1.06], pan: 14, why: "dah lama bermastautin" },
  { clip: "IMG_8358", from: 111.0, to: 116.2, inAt: 0.0, focus: 0.5, zoom: [1.13, 1.06], pan: -12, why: "jadi guru di Johor" },
];
