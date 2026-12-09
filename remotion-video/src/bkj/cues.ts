// Semua data & timing video BKJ di sini (tiada React) supaya boleh dikongsi
// dengan skrip dokumen (scripts/jana_dokumen.ts). Masa (saat) diselaraskan dengan
// timestamp perkataan sebenar dalam VO ElevenLabs (Whisper word-timestamps).
export const FPS = 30;
export const DURATION_S = 207;
export const TOTAL_FRAMES = DURATION_S * FPS;

export type IconName =
  | "mosque" | "quran" | "cap" | "person" | "pin" | "clipboard" | "heart" | "spade"
  | "rings" | "shield" | "coin" | "bowl" | "group" | "badge" | "hafaz" | "crescent";

export type Row = { t: number; icon: IconName; label: string; sub?: string; n: number };

export const PHASE_COLOR = ["#F2C14E", "#4FC3F7", "#7C93FF", "#2DD4BF", "#FFC83D", "#FFE9A8", "#F2C14E"];

// ---- Senarai baris (nama kategori & angka = butiran BKJ Fasa 1–5, tidak diubah) ----
export const F2_ROWS: Row[] = [
  { t: 43.9, icon: "mosque", label: "Pegawai Masjid & Surau", n: 5508 },
  { t: 45.7, icon: "quran", label: "Guru Al-Quran", n: 1733 },
  { t: 46.95, icon: "cap", label: "Guru Takmir", n: 714 },
  { t: 48.05, icon: "pin", label: "Penggerak DUN", n: 56 },
  { t: 49.2, icon: "clipboard", label: "Penyelia KAFA", n: 24 },
  { t: 50.35, icon: "quran", label: "Penyelia Al-Quran", n: 11 },
];
export const F2_TOTAL = { t: 51.3, n: 8046 };

export const F4A_ROWS: Row[] = [
  { t: 83.4, icon: "mosque", label: "Pegawai Masjid & Surau Tidak Berelaun", n: 2743 },
  { t: 84.75, icon: "cap", label: "Tauliah Mengajar (Guru Takmir)", n: 838 },
  { t: 86.25, icon: "quran", label: "Guru Al-Quran Tidak Berelaun", n: 1143 },
  { t: 87.5, icon: "person", label: "Pembantu Guru TAJ", sub: "Tadika Agama Johor", n: 64 },
];
export const F4B_ROWS: Row[] = [
  { t: 91.4, icon: "group", label: "AJK Masjid & Surau", n: 28874 },
  { t: 93.8, icon: "rings", label: "Pasangan Baru Berkahwin (Islam) 2024–2025", n: 29493 },
  { t: 95.6, icon: "shield", label: "Pekerja Pembersihan & Pengawal Keselamatan Pejabat Agama Daerah", n: 86 },
];
export const F4_TOTAL = { t: 115.9, n: 66238 };

export const F5A_ROWS: Row[] = [
  { t: 122.8, icon: "mosque", label: "Pegawai Masjid & Surau", n: 7731 },
  { t: 124.65, icon: "quran", label: "Guru Al-Quran", n: 2776 },
  { t: 125.7, icon: "cap", label: "Guru Takmir", n: 1678 },
  { t: 126.85, icon: "pin", label: "Penggerak DUN", n: 56 },
  { t: 128.3, icon: "hafaz", label: "Penerima Elaun Galakan Hafaz Al-Quran", n: 710 },
  { t: 131.7, icon: "heart", label: "Pengurusan Jenazah", n: 6603 },
];
export const F5_JENAZAH_CHIPS = [
  { t: 134.7, label: "Penggali Kubur" },
  { t: 135.95, label: "Pemandu" },
  { t: 137.2, label: "Pemandi" },
];
export const F5B_ROWS: Row[] = [
  { t: 139.5, icon: "person", label: "Pembantu TAJ", sub: "Tadika Agama Johor", n: 59 },
  { t: 141.85, icon: "clipboard", label: "Penyelia KAFA", n: 25 },
  { t: 143.0, icon: "quran", label: "Penyelia Al-Quran", n: 11 },
  { t: 144.3, icon: "group", label: "AJK Masjid & Surau", n: 29505 },
  { t: 147.7, icon: "crescent", label: "Pengurusan Muallaf", n: 357 },
];
export const F5_TOTAL = { t: 149.3, n: 49511 };

export const SUMMARY = [
  { t: 154.2, label: "FASA 1", n: 12024 },
  { t: 154.65, label: "FASA 2", n: 8046 },
  { t: 155.1, label: "FASA 3", n: 631 },
  { t: 155.55, label: "FASA 4", n: 66238 },
  { t: 156.0, label: "FASA 5", n: 49511 },
];
export const GRAND_TOTAL = { t: 157.0, n: 136450 };

export const ROLES = [
  { t: 167.1, icon: "cap" as IconName, label: "Mendidik anak-anak" },
  { t: 168.5, icon: "quran" as IconName, label: "Mengajar Al-Quran" },
  { t: 169.95, icon: "mosque" as IconName, label: "Menguruskan masjid & surau" },
  { t: 171.9, icon: "group" as IconName, label: "Membimbing masyarakat" },
  { t: 173.8, icon: "heart" as IconName, label: "Urusan pengurusan jenazah" },
];

// ---- Ruang gambar (tempat letak gambar sebenar) ----
export type Slot = { n: number; w: number; h: number; scene: string; guna: string };
export const SLOTS: Slot[] = [
  { n: 1, w: 860, h: 440, scene: "Hook (0:00)", guna: "Pegawai masjid & surau" },
  { n: 2, w: 600, h: 750, scene: "Teaser penggali kubur (0:04)", guna: "Sukarelawan penggali kubur" },
  { n: 3, w: 620, h: 775, scene: "Fasa 1 (0:23)", guna: "Pelajar asnaf SPM / sumbangan makanan" },
  { n: 4, w: 860, h: 280, scene: "Fasa 2 (0:40)", guna: "Penerima elaun (pegawai masjid, guru Al-Quran, guru takmir)" },
  { n: 5, w: 415, h: 520, scene: "Fasa 3 (1:04)", guna: "Jurunikah" },
  { n: 6, w: 415, h: 520, scene: "Fasa 3 (1:06)", guna: "Kakitangan keselamatan & pembersihan Sekolah Agama Kerajaan Johor" },
  { n: 7, w: 860, h: 330, scene: "Fasa 4 senarai A (1:22)", guna: "Pegawai masjid/surau, guru takmir & guru Al-Quran bertauliah" },
  { n: 8, w: 860, h: 300, scene: "Fasa 4 senarai B (1:30)", guna: "AJK masjid, pasangan baru berkahwin, pekerja pejabat agama" },
  { n: 9, w: 680, h: 850, scene: "Fasa 4 – penggali kubur (1:43)", guna: "Sukarelawan penggali kubur" },
  { n: 10, w: 860, h: 290, scene: "Fasa 5 senarai A (2:02)", guna: "Penerima elaun hafaz / guru Al-Quran / pengurusan jenazah" },
  { n: 11, w: 860, h: 250, scene: "Fasa 5 senarai B (2:18)", guna: "Pembantu TAJ, penyelia KAFA, pengurusan muallaf" },
  { n: 12, w: 860, h: 400, scene: "Peranan (2:43)", guna: "Mendidik, mengajar Al-Quran, menguruskan masjid" },
  { n: 13, w: 640, h: 800, scene: "Penutup (3:15)", guna: "Kebajikan rakyat / penerima BKJ" },
];

// ---- Senarai babak (storyboard) ----
export type SceneDef = { id: string; from: number; to: number; phase: number; title: string; vo: string; visual: string; transition: string };
export const SCENES: SceneDef[] = [
  { id: "hook", from: 0, to: 3.7, phase: 0, title: "Hook", vo: "Jangan ingat BKJ ni setakat untuk pegawai masjid dan surau je!",
    visual: "Teks kinetik 'JANGAN INGAT…' → 'BKJ' hentam masuk (glow + light sweep) → 'PEGAWAI MASJID & SURAU JE?' reveal bertopeng; RUANG GAMBAR 1 terapung masuk.", transition: "Snap zoom ke babak 2" },
  { id: "kubur", from: 3.7, to: 8.8, phase: 0, title: "Teaser penggali kubur", vo: "Haa, sukarelawan penggali kubur pun termasuk antara golongan yang disantuni tau!",
    visual: "'SUKARELAWAN PENGGALI KUBUR' kinetik, RUANG GAMBAR 2 (potret) condong masuk, lencana hati berdenyut pada 'disantuni'.", transition: "Whoosh wipe emas" },
  { id: "overview", from: 8.8, to: 19.1, phase: 0, title: "Gambaran Fasa 1–5", vo: "Sebenarnya, kalau kita tengok dari Fasa 1 sampai Fasa 5, banyak kategori penerima dalam skop Hal Ehwal Agama Islam Negeri Johor yang turut menerima bantuan ni.",
    visual: "Garis masa 5 nod dilukis mengikut sebutan; grid 8 ikon kategori pop satu-satu; plat 'HAL EHWAL AGAMA ISLAM NEGERI JOHOR'.", transition: "Whoosh wipe emas" },
  { id: "fasa1", from: 19.1, to: 37.7, phase: 1, title: "FASA 1", vo: "Jom kita tengok satu-satu. Kita mula dengan Fasa 1. … sumbangan makanan kepada pelajar asnaf yang menduduki peperiksaan SPM 2025.",
    visual: "'JOM TENGOK SATU-SATU' → splash 'FASA 1' membesar lalu terbang jadi tajuk; RUANG GAMBAR 3 (potret); 3 kad KPI dengan number counter (12,024 / 276 / RM2.52 juta) + chip RM7.00 sehari.", transition: "Whoosh wipe emas" },
  { id: "fasa2", from: 37.7, to: 56.2, phase: 2, title: "FASA 2", vo: "Lepas tu, masuk Fasa 2. … pegawai masjid dan surau, guru Al-Quran, guru takmir, penggerak DUN, penyelia KAFA dan penyelia Al-Quran … disalurkan sebanyak dua kali.",
    visual: "Splash 'FASA 2'; RUANG GAMBAR 4; 6 kad penerima masuk tepat pada sebutan; bar JUMLAH 8,046; lencana '2×' pada 'dua kali'.", transition: "Whoosh wipe emas" },
  { id: "fasa3", from: 56.2, to: 70.6, phase: 3, title: "FASA 3", vo: "Kemudian, Fasa 3 pula. Penyaluran kepada kumpulan penerima elaun tadi diteruskan. Dalam masa yang sama, bantuan turut diperluaskan kepada jurunikah serta kakitangan keselamatan dan pembersihan Sekolah Agama Kerajaan Johor.",
    visual: "Splash 'FASA 3'; jalur ikon penerima elaun menyala 'DITERUSKAN'; dua kad potret (RUANG GAMBAR 5 & 6) pop dengan counter 178 & 453; bar JUMLAH 631.", transition: "Whoosh wipe emas" },
  { id: "teaser4", from: 70.6, to: 75.4, phase: 4, title: "Tapi tunggu dulu…", vo: "Tapi tunggu dulu… Masuk Fasa 4, skopnya lebih luas lagi!",
    visual: "Jeda dramatik: 'TAPI TUNGGU DULU…' + riser; 'MASUK FASA 4' hentaman; cincin skop mengembang & ikon mengorbit makin luas pada 'lebih luas'.", transition: "Whoosh wipe emas" },
  { id: "tauliah", from: 75.4, to: 82.6, phase: 4, title: "FASA 4 – TAULIAH", vo: "Fasa 4 ni pula, kita perluaskan bantuan kepada mereka yang dah mempunyai tauliah, tapi tak menerima elaun.",
    visual: "Splash 'FASA 4'; ayat dibina perkataan demi perkataan; jeda visual → 'TAULIAH' SAIZ BESAR huruf demi huruf + soft impact + light sweep, elemen lain malap; 'TAK MENERIMA ELAUN' dengan ELAUN dipangkah.", transition: "Soft cut" },
  { id: "fasa4a", from: 82.6, to: 90.3, phase: 4, title: "FASA 4 – Senarai A", vo: "Antaranya, pegawai masjid dan surau, guru takmir, guru Al-Quran dan pembantu guru Tadika Agama Johor.",
    visual: "RUANG GAMBAR 7; 4 kad bertauliah-tak-berelaun; chip 'BERTAULIAH · TIDAK MENERIMA ELAUN'.", transition: "Soft cut" },
  { id: "fasa4b", from: 90.3, to: 100.0, phase: 4, title: "FASA 4 – 'Bukan tu je!'", vo: "Bukan tu je! Turut termasuk AJK masjid dan surau, pasangan baharu berkahwin, pekerja pembersihan dan pengawal keselamatan pejabat agama daerah.",
    visual: "Banner 'BUKAN TU JE!' snap; 3 kad besar dengan counter (28,874 / 29,493 / 86); RUANG GAMBAR 8.", transition: "Soft cut + riser" },
  { id: "kubur4", from: 100.0, to: 117.0, phase: 4, title: "FASA 4 – Penggali kubur", vo: "Dan yang ni mungkin ramai tak sangka… Sukarelawan penggali kubur pun turut menerima bantuan! Ya, hampir tiga ribu sukarelawan penggali kubur termasuk dalam kategori penerima Fasa 4. Mereka yang membantu masyarakat dalam urusan pengebumian pun tak dilupakan.",
    visual: "Layar digelapkan + riser → jeda sunyi → 'SUKARELAWAN PENGGALI KUBUR' hentaman + RUANG GAMBAR 9 (besar); counter 2,997; teks 'tak dilupakan' perkataan demi perkataan; bar JUMLAH FASA 4 66,238.", transition: "Whoosh wipe emas" },
  { id: "fasa5intro", from: 117.0, to: 122.0, phase: 5, title: "FASA 5", vo: "Haa, masuk pula Fasa 5. Kali ni, senarainya lebih banyak lagi!",
    visual: "Splash 'FASA 5'; plat peruntukan RM12,377,750 (counter) + 'LEBIH BANYAK LAGI!'.", transition: "Soft cut" },
  { id: "fasa5a", from: 122.0, to: 138.4, phase: 5, title: "FASA 5 – Senarai A", vo: "Antaranya pegawai masjid dan surau, guru Al-Quran, guru takmir, penggerak DUN dan penerima Elaun Galakan Hafaz Al-Quran. Selain tu, pengurusan jenazah: penggali kubur, pemandu jenazah dan pemandi jenazah.",
    visual: "RUANG GAMBAR 10; 6 kad penerima; kad 'Pengurusan Jenazah' dengan 3 cip (penggali kubur / pemandu / pemandi) pop mengikut sebutan.", transition: "Soft cut" },
  { id: "fasa5b", from: 138.4, to: 152.0, phase: 5, title: "FASA 5 – Senarai B", vo: "Bukan tu sahaja. Pembantu Tadika Agama Johor, penyelia KAFA, penyelia Al-Quran, AJK masjid dan surau serta pengurusan muallaf turut termasuk dalam senarai penerima Fasa 5.",
    visual: "Chip 'BUKAN TU SAHAJA'; RUANG GAMBAR 11; 5 kad; bar JUMLAH FASA 5 49,511.", transition: "Whoosh wipe emas" },
  { id: "ringkasan", from: 152.0, to: 162.6, phase: 6, title: "Ringkasan Fasa 1–5", vo: "Haa, nampak tak? Dari Fasa 1 sampai Fasa 5, semakin banyak kategori penerima yang disantuni dalam skop Hal Ehwal Agama Islam Negeri Johor.",
    visual: "'NAMPAK TAK?' → 5 bar infografik menaik mengikut 'Fasa 1…Fasa 5' → counter JUMLAH KESELURUHAN 136,450 + 'skop Hal Ehwal Agama Islam Negeri Johor'.", transition: "Whoosh wipe emas" },
  { id: "peranan", from: 162.6, to: 180.7, phase: 6, title: "Setiap golongan ada peranan", vo: "Bagi kita, setiap golongan ni ada peranan masing-masing. Ada yang mendidik anak-anak, mengajar Al-Quran, menguruskan masjid dan surau, membimbing masyarakat, malah ada yang berkhidmat dalam urusan pengurusan jenazah. Setiap khidmat ada nilainya dan wajar dihargai.",
    visual: "RUANG GAMBAR 12; 5 kad peranan menyala mengikut sebutan; ayat 'SETIAP KHIDMAT ADA NILAINYA…' perkataan demi perkataan dengan glow pada 'NILAINYA' & sparkle pada 'DIHARGAI'.", transition: "Soft cut" },
  { id: "bentuk", from: 180.7, to: 189.0, phase: 6, title: "BKJ Fasa 1 hingga Fasa 5", vo: "Inilah antara bentuk bantuan yang disalurkan kepada pelbagai kategori penerima melalui BKJ Fasa 1 hingga Fasa 5.",
    visual: "Medalion BKJ dikelilingi 10 ikon kategori mengorbit; 5 nod 'FASA 1…5' menyala berturutan pada 'Fasa 1 hingga Fasa 5'.", transition: "Whoosh wipe emas" },
  { id: "harapan", from: 189.0, to: 207, phase: 6, title: "Harapan & penutup", vo: "Harapan kita, semoga bantuan ini dapat memberi manfaat dan meringankan beban mereka yang menerima. Kerajaan Negeri Johor akan terus memberi perhatian kepada kebajikan rakyat, termasuk mereka yang selama ini berkhidmat untuk agama dan masyarakat.",
    visual: "Teks karaoke (perkataan menyala ikut VO); RUANG GAMBAR 13; kad penutup 'KERAJAAN NEGERI JOHOR' + RUANG LOGO; fade out.", transition: "Fade akhir" },
];

export const WIPES = [3.7, 8.8, 19.1, 37.7, 56.2, 70.6, 75.4, 117.0, 138.4, 152.0, 162.6, 180.7, 189.0];

export type SfxType = "whoosh" | "pop" | "click" | "impact" | "hit" | "riser" | "sparkle" | "tick";
export type Sfx = { t: number; type: SfxType; vol: number; note: string };

export function buildSfx(): Sfx[] {
  const s: Sfx[] = [];
  const add = (t: number, type: SfxType, vol: number, note: string) => s.push({ t: Math.max(0, +t.toFixed(2)), type, vol, note });
  WIPES.forEach((b) => add(b - 0.12, "whoosh", 0.55, "Peralihan babak"));
  add(0.62, "hit", 0.5, "'BKJ' muncul");
  add(1.86, "pop", 0.4, "Ruang Gambar 1 / teks 'pegawai masjid'");
  add(4.58, "pop", 0.4, "'Sukarelawan penggali kubur'");
  add(4.9, "pop", 0.35, "Ruang Gambar 2");
  add(7.1, "sparkle", 0.4, "Lencana 'golongan yang disantuni'");
  [10.7, 11.25, 11.55, 11.8, 12.06].forEach((t, i) => add(t, "click", 0.4, `Nod garis masa Fasa ${i + 1}`));
  for (let i = 0; i < 8; i++) add(13.2 + i * 0.4, "pop", 0.3, `Ikon kategori ${i + 1}`);
  add(15.3, "pop", 0.4, "Plat skop Hal Ehwal Agama Islam");
  add(17.0, "sparkle", 0.35, "'Turut menerima bantuan'");
  add(19.2, "pop", 0.35, "'Jom tengok satu-satu'");
  [[21.5, 1], [37.9, 2], [56.5, 3], [75.5, 4], [117.6, 5]].forEach(([t, n]) => add(t, "impact", 0.65, `Splash FASA ${n}`));
  add(23.6, "pop", 0.4, "Ruang Gambar 3");
  [25.6, 28.5, 31.9].forEach((t, i) => { add(t, "click", 0.4, `KPI Fasa 1 #${i + 1}`); });
  add(33.6, "pop", 0.35, "Chip RM7.00 sehari");
  [[F2_ROWS, "Fasa 2"], [F4A_ROWS, "Fasa 4A"], [F4B_ROWS, "Fasa 4B"], [F5A_ROWS, "Fasa 5A"], [F5B_ROWS, "Fasa 5B"]].forEach(([rows, nm]) => {
    (rows as Row[]).forEach((r) => { add(r.t, "pop", 0.35, `${nm}: ${r.label}`); add(r.t + 0.22, "click", 0.22, `${nm}: counter ${r.n.toLocaleString("en-US")}`); });
  });
  add(40.4, "pop", 0.35, "Ruang Gambar 4"); add(42.4, "sparkle", 0.3, "'ELAUN' ditonjolkan");
  add(F2_TOTAL.t, "impact", 0.5, "Jumlah Fasa 2 = 8,046"); add(54.7, "hit", 0.45, "Lencana 2×");
  add(58.6, "pop", 0.35, "Jalur ikon elaun"); add(60.72, "sparkle", 0.35, "'DITERUSKAN'");
  add(62.5, "pop", 0.35, "'Bantuan turut diperluaskan'");
  add(64.2, "pop", 0.4, "Ruang Gambar 5"); add(65.3, "click", 0.35, "Jurunikah 178");
  add(66.1, "pop", 0.4, "Ruang Gambar 6"); add(67.2, "click", 0.35, "Kakitangan 453");
  add(69.3, "impact", 0.5, "Jumlah Fasa 3 = 631");
  add(70.3, "riser", 0.55, "Riser sebelum Fasa 4"); add(70.72, "pop", 0.4, "'Tapi tunggu dulu'");
  add(72.38, "hit", 0.6, "'Masuk Fasa 4'"); add(73.76, "sparkle", 0.4, "Cincin skop mengembang");
  add(77.0, "pop", 0.3, "Ayat pembinaan tauliah"); add(77.8, "riser", 0.4, "Riser kecil sebelum 'TAULIAH'");
  add(79.96, "impact", 0.8, "TAULIAH — soft impact"); add(80.1, "sparkle", 0.35, "TAULIAH light sweep");
  add(82.0, "click", 0.4, "'ELAUN' dipangkah");
  add(82.8, "pop", 0.35, "Ruang Gambar 7"); add(89.96, "hit", 0.5, "'Bukan tu je!'"); add(90.6, "pop", 0.35, "Ruang Gambar 8");
  add(99.0, "riser", 0.5, "Riser sebelum penggali kubur"); add(102.66, "impact", 0.75, "SUKARELAWAN PENGGALI KUBUR");
  add(103.2, "pop", 0.4, "Ruang Gambar 9"); add(106.5, "click", 0.4, "Counter 2,997"); add(108.0, "sparkle", 0.45, "2,997 siap");
  add(113.0, "pop", 0.3, "Teks 'tak dilupakan'"); add(F4_TOTAL.t, "impact", 0.55, "Jumlah Fasa 4 = 66,238");
  add(119.5, "click", 0.4, "Peruntukan RM12,377,750"); add(120.14, "hit", 0.5, "'LEBIH BANYAK LAGI'");
  add(122.5, "pop", 0.35, "Ruang Gambar 10");
  F5_JENAZAH_CHIPS.forEach((c) => add(c.t, "pop", 0.35, `Cip: ${c.label}`));
  add(138.46, "hit", 0.45, "'Bukan tu sahaja'"); add(139.0, "pop", 0.35, "Ruang Gambar 11");
  add(148.9, "riser", 0.4, "Riser sebelum jumlah Fasa 5"); add(F5_TOTAL.t, "impact", 0.55, "Jumlah Fasa 5 = 49,511");
  add(152.16, "hit", 0.5, "'Nampak tak?'");
  SUMMARY.forEach((r) => add(r.t, "click", 0.4, `Bar ${r.label}`));
  add(156.4, "riser", 0.4, "Riser sebelum jumlah keseluruhan"); add(GRAND_TOTAL.t + 0.8, "impact", 0.7, "Jumlah 136,450"); add(GRAND_TOTAL.t + 1.6, "sparkle", 0.45, "136,450 siap");
  add(162.8, "pop", 0.35, "Ruang Gambar 12");
  ROLES.forEach((r) => add(r.t, "pop", 0.35, `Peranan: ${r.label}`));
  add(178.38, "sparkle", 0.45, "'NILAINYA' glow"); add(179.94, "sparkle", 0.45, "'DIHARGAI'");
  add(180.95, "pop", 0.35, "Medalion BKJ"); add(186.0, "hit", 0.45, "'BKJ'");
  [187.04, 187.4, 187.7, 188.0, 188.3].forEach((t, i) => add(t, "click", 0.4, `Nod FASA ${i + 1} menyala`));
  add(189.3, "pop", 0.3, "'Harapan kita'"); add(195.4, "pop", 0.35, "Ruang Gambar 13"); add(204.0, "sparkle", 0.4, "Kad penutup"); add(203.9, "whoosh", 0.4, "Gambar keluar, kad penutup masuk");
  return s.sort((a, b) => a.t - b.t);
}
