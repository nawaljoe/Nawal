// Callout teks + SFX. Masa dalam saat. Tema Johor: biru #0B3D91, merah #C8102E, putih.
export type Badge = "check" | "cross" | "crescent" | string; // string lain = teks besar (cth "18+")
export type Callout = {
  from: number; to: number; badge: Badge; title: string; sub?: string;
  sfx: "pop" | "hit" | "no"; // bunyi masuk
};
export const CALLOUTS: Callout[] = [
  { from: 0.2, to: 3.5, badge: "crescent", title: "SYARAT PERMOHONAN", sub: "Elaun · bukan pelajar tahfiz sahaja", sfx: "pop" },
  { from: 14.0, to: 18.4, badge: "check", title: "PROFESIONAL PUN BOLEH", sub: "Peguam · Doktor · Hafiz Quran", sfx: "pop" },
  { from: 37.0, to: 41.8, badge: "18+", title: "UMUR 18 TAHUN", sub: "dan ke atas", sfx: "hit" },
  { from: 46.0, to: 49.4, badge: "check", title: "60 · 70 TAHUN PUN BOLEH", sub: "dengan syarat lulus penilaian", sfx: "pop" },
  { from: 53.6, to: 57.4, badge: "check", title: "LULUS SESI PENILAIAN", sub: "dipanggil untuk sesi penilaian", sfx: "pop" },
  { from: 59.3, to: 63.6, badge: "check", title: "BERMASTAUTIN DI JOHOR", sub: "menetap di Johor", sfx: "hit" },
  { from: 66.2, to: 69.2, badge: "cross", title: "TAK LAYAK", sub: "jika tidak bermastautin di Johor", sfx: "no" },
  { from: 70.2, to: 74.4, badge: "crescent", title: "KECUALI", sub: "dengan kebenaran Majlis Agama Islam Johor", sfx: "pop" },
  { from: 77.0, to: 81.0, badge: "check", title: "ADA SUMBANGAN SEMASA", sub: "bukan sumbangan yang lama", sfx: "pop" },
  { from: 95.0, to: 98.8, badge: "crescent", title: "DIPERTIMBANGKAN", sub: "oleh pihak Majlis", sfx: "pop" },
  { from: 118.6, to: 122.4, badge: "5", title: "SELAMA 5 TAHUN", sub: "bermastautin di Johor", sfx: "hit" },
  { from: 122.5, to: 124.2, badge: "check", title: "BOLEH MEMOHON", sfx: "hit" },
];
