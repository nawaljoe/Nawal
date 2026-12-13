// Video "Salam Ahad — Doa Pagi"
// Bacaan doa (sound TikTok @thalabulilmi.id, 13s) dimainkan SEKALI:
// setiap frasa Arab muncul serentak dengan bacaan, maksudnya di bawah;
// kemudian kata-kata doa penutup, dan outro FK.
import { BRoll } from "../Amanah/script";

export const FPS = 30;
export const SOUND_LEN = 13.0; // saat
// masa mula setiap frasa dalam sound (dari kapsyen video asal + tenaga audio)
export const PHRASE_T = [0.35, 3.95, 6.25, 7.2, 9.4];
export const PHRASE_END = 12.9;

export const ARABIC = [
  "اَللَّهُمَّ بِكَ أَصْبَحْنَا،",
  "وَبِكَ أَمْسَيْنَا،",
  "وَبِكَ نَحْيَا،",
  "وَبِكَ نَمُوتُ،",
  "وَإِلَيْكَ النُّشُورُ",
];

export const MEANING = [
  "Ya Allah, dengan rahmat-Mu kami berada pada waktu pagi,",
  "dan dengan rahmat-Mu kami berada pada waktu petang.",
  "Dengan rahmat-Mu kami hidup,",
  "dengan kehendak-Mu kami mati,",
  "dan hanya kepada-Mu kami dibangkitkan.",
];

export const CLOSING =
  "Ya Allah, *permudahkanlah* segala urusan kami, bukakanlah pintu-pintu *rezeki* dari arah yang tak disangka, dan kurniakanlah *kebahagiaan* buat kami.";

export const SND_S = 1.6; // bacaan dimainkan SEKALI, bermula di sini
export const TITLE_S = SND_S + PHRASE_T[0] - 0.05; // tajuk sebelum frasa pertama
export const CLOSING_S = SND_S + SOUND_LEN + 0.2; // doa penutup selepas bacaan
export const CLOSING_LEN = 6.5;
export const MAIN_S = CLOSING_S + CLOSING_LEN + 0.4;

export const OUTRO_FRAMES = 300; // outro FK penuh 10s
export const OUTRO_XFADE = 12;
export const MAIN_FRAMES = Math.round(MAIN_S * FPS);
export const TOTAL_FRAMES = MAIN_FRAMES - OUTRO_XFADE + OUTRO_FRAMES;

// Rakaman latar: [saat mula dalam video, klip]
// (titik mula klip dipilih supaya elak frame hitam & muka di zon bawah)
const cut = (i: number) => SND_S + PHRASE_T[i] - 0.15;
export const SHOTS: { at: number; b: BRoll }[] = [
  { at: 0, b: { src: "K.mp4", from: 0.5 } }, // komuniti: YB berbaju oren
  { at: cut(0), b: { src: "L.mp4", from: 46 } }, // Infaq Jumaat: orang ramai
  { at: cut(1), b: { src: "J.mp4", from: 4 } }, // ziarah JKM: ruang tamu
  { at: cut(2), b: { src: "K.mp4", from: 16 } }, // komuniti malam
  { at: cut(3), b: { src: "J.mp4", from: 32 } }, // adik kerusi roda
  { at: cut(4), b: { src: "J.mp4", from: 12 } }, // YB bersama warga emas
  { at: CLOSING_S - 0.15, b: { src: "L.mp4", from: 8 } }, // Infaq Jumaat
  { at: CLOSING_S + 3.3, b: { src: "K.mp4", from: 20 } }, // jamuan komuniti
];
