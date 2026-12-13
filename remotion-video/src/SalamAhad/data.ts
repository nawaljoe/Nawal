// Video "Salam Ahad — Doa Pagi"
// Bacaan doa (sound TikTok @thalabulilmi.id, 13s) dimainkan dua kali:
//   bacaan 1 → tulisan Arab muncul frasa demi frasa, serentak dengan bacaan
//   bacaan 2 → maksud (Bahasa Melayu) ikut frasa yang sama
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

export const TITLE_S = 2.0; // tajuk "Salam Ahad · Doa Pagi"
export const PASS1_S = TITLE_S; // bacaan 1 bermula
export const PASS2_S = PASS1_S + SOUND_LEN; // bacaan 2
export const CLOSING_S = PASS2_S + SOUND_LEN; // doa penutup
export const CLOSING_LEN = 7.0;
export const MAIN_S = CLOSING_S + CLOSING_LEN + 0.4;

export const OUTRO_FRAMES = 300; // outro FK penuh 10s
export const OUTRO_XFADE = 12;
export const MAIN_FRAMES = Math.round(MAIN_S * FPS);
export const TOTAL_FRAMES = MAIN_FRAMES - OUTRO_XFADE + OUTRO_FRAMES;

// Rakaman latar: [saat mula dalam video, klip]
// (titik mula klip dipilih supaya elak frame hitam & muka di zon bawah)
const cut = (pass: number, i: number) => pass + PHRASE_T[i] - 0.15;
export const SHOTS: { at: number; b: BRoll }[] = [
  { at: 0, b: { src: "G.mp4", from: 4 } },
  { at: cut(PASS1_S, 0), b: { src: "E.mp4", from: 52 } },
  { at: cut(PASS1_S, 1), b: { src: "B.mp4", from: 12 } },
  { at: cut(PASS1_S, 2), b: { src: "A.mp4", from: 2 } },
  { at: cut(PASS1_S, 3), b: { src: "D.mp4", from: 6 } },
  { at: cut(PASS1_S, 4), b: { src: "F.mp4", from: 64 } },
  { at: cut(PASS2_S, 0), b: { src: "D.mp4", from: 14 } },
  { at: cut(PASS2_S, 1), b: { src: "H.mp4", from: 26 } },
  { at: cut(PASS2_S, 2), b: { src: "C.mp4", from: 26.2 } },
  { at: cut(PASS2_S, 3), b: { src: "H.mp4", from: 6 } },
  { at: cut(PASS2_S, 4), b: { src: "C.mp4", from: 64 } },
  { at: CLOSING_S - 0.15, b: { src: "B.mp4", from: 6.5 } },
  { at: CLOSING_S + 3.6, b: { src: "F.mp4", from: 44 } },
];
