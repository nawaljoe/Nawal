// Semua data & timing video BKJ di sini (tiada React) supaya boleh dikongsi
// dengan skrip dokumen (scripts/jana_dokumen.ts). Masa (saat) diselaraskan dengan
// timestamp perkataan sebenar dalam VO ElevenLabs (Whisper word-timestamps).
export const FPS = 30;
export const DURATION_S = 220;
export const TOTAL_FRAMES = DURATION_S * FPS;

export type IconName =
  | "mosque" | "quran" | "cap" | "person" | "pin" | "clipboard" | "heart" | "spade"
  | "rings" | "shield" | "coin" | "bowl" | "group" | "badge" | "hafaz" | "crescent";

export type Row = { t: number; icon: IconName; label: string; sub?: string; n: number };

export const PHASE_COLOR = ["#F2C14E", "#4FC3F7", "#7C93FF", "#2DD4BF", "#FFC83D", "#FFE9A8", "#F2C14E"];

// ---- Senarai baris (nama kategori & angka = butiran BKJ Fasa 1–5, tidak diubah) ----
export const F2_ROWS: Row[] = [
  { t: 47.3, icon: "mosque", label: "Pegawai Masjid & Surau", n: 5508 },
  { t: 48.48, icon: "quran", label: "Guru Al-Quran", n: 1733 },
  { t: 50.0, icon: "cap", label: "Guru Takmir", n: 714 },
  { t: 50.95, icon: "pin", label: "Penggerak DUN", n: 56 },
  { t: 51.95, icon: "clipboard", label: "Penyelia KAFA", n: 24 },
  { t: 53.15, icon: "quran", label: "Penyelia Al-Quran", n: 11 },
];
export const F2_TOTAL = { t: 54.5, n: 8046 };

export const F4A_ROWS: Row[] = [
  { t: 86.7, icon: "mosque", label: "Pegawai Masjid & Surau Tidak Berelaun", n: 2743 },
  { t: 89.4, icon: "quran", label: "Guru Al-Quran Tidak Berelaun", n: 1143 },
  { t: 95.3, icon: "cap", label: "Tauliah Mengajar (Guru Takmir)", n: 838 },
  { t: 95.85, icon: "person", label: "Pembantu Guru TAJ", sub: "Tadika Agama Johor", n: 64 },
  { t: 97.7, icon: "group", label: "AJK Masjid & Surau", n: 28874 },
];
export const F4B_ROWS: Row[] = [
  { t: 102.9, icon: "rings", label: "Pasangan Baru Berkahwin (Islam) 2024–2025", n: 29493 },
  { t: 104.4, icon: "shield", label: "Pekerja Pembersihan & Pengawal Keselamatan Pejabat Agama Daerah", n: 86 },
];
export const F4_TOTAL = { t: 126.5, n: 66238 };

export const F5A_ROWS: Row[] = [
  { t: 134.9, icon: "hafaz", label: "Penerima Elaun Galakan Hafaz Al-Quran", n: 710 },
  { t: 137.3, icon: "mosque", label: "Pegawai Masjid & Surau", n: 7731 },
  { t: 138.95, icon: "quran", label: "Guru Al-Quran", n: 2776 },
  { t: 140.1, icon: "cap", label: "Guru Takmir", n: 1678 },
  { t: 141.4, icon: "pin", label: "Penggerak DUN", n: 56 },
  { t: 144.6, icon: "heart", label: "Pengurusan Jenazah", n: 6603 },
];
export const F5_JENAZAH_CHIPS = [
  { t: 146.8, label: "Penggali Kubur" },
  { t: 147.95, label: "Pemandu" },
  { t: 149.25, label: "Pemandi" },
];
export const F5B_ROWS: Row[] = [
  { t: 152.0, icon: "person", label: "Pembantu TAJ", sub: "Tadika Agama Johor", n: 59 },
  { t: 153.95, icon: "clipboard", label: "Penyelia KAFA", n: 25 },
  { t: 155.05, icon: "quran", label: "Penyelia Al-Quran", n: 11 },
  { t: 156.3, icon: "group", label: "AJK Masjid & Surau", n: 29505 },
  { t: 159.5, icon: "crescent", label: "Pengurusan Muallaf", n: 357 },
];
export const F5_TOTAL = { t: 161.0, n: 49511 };

export const SUMMARY = [
  { t: 165.95, label: "FASA 1", n: 12024 },
  { t: 166.4, label: "FASA 2", n: 8046 },
  { t: 166.85, label: "FASA 3", n: 631 },
  { t: 167.3, label: "FASA 4", n: 66238 },
  { t: 167.75, label: "FASA 5", n: 49511 },
];
export const GRAND_TOTAL = { t: 168.6, n: 136450 };

export const ROLES = [
  { t: 178.75, icon: "cap" as IconName, label: "Mendidik anak-anak" },
  { t: 179.95, icon: "quran" as IconName, label: "Mengajar Al-Quran" },
  { t: 181.3, icon: "mosque" as IconName, label: "Menguruskan masjid & surau" },
  { t: 183.1, icon: "group" as IconName, label: "Membimbing masyarakat" },
  { t: 186.3, icon: "heart" as IconName, label: "Urusan pengurusan jenazah" },
];

// ---- Ruang gambar (tempat letak gambar sebenar) ----
export type Slot = { n: number; w: number; h: number; scene: string; guna: string };
export const SLOTS: Slot[] = [
  { n: 1, w: 860, h: 440, scene: "Hook (0:00)", guna: "Pegawai masjid & surau" },
  { n: 2, w: 600, h: 750, scene: "Teaser penggali kubur (0:05)", guna: "Sukarelawan penggali kubur" },
  { n: 3, w: 620, h: 775, scene: "Fasa 1 (0:25)", guna: "Pelajar asnaf SPM / sumbangan makanan" },
  { n: 4, w: 860, h: 280, scene: "Fasa 2 (0:42)", guna: "Penerima elaun (pegawai masjid, guru Al-Quran, guru takmir)" },
  { n: 5, w: 415, h: 520, scene: "Fasa 3 (1:09)", guna: "Jurunikah" },
  { n: 6, w: 415, h: 520, scene: "Fasa 3 (1:10)", guna: "Kakitangan keselamatan & pembersihan Sekolah Agama Kerajaan Johor" },
  { n: 7, w: 860, h: 330, scene: "Fasa 4 senarai A (1:26)", guna: "Pegawai masjid/surau & guru Al-Quran tak berelaun, guru takmir bertauliah, pembantu TAJ, AJK" },
  { n: 8, w: 860, h: 300, scene: "Fasa 4 senarai B (1:41)", guna: "Pasangan baru berkahwin, petugas kebersihan & keselamatan pejabat agama" },
  { n: 9, w: 680, h: 850, scene: "Fasa 4 – penggali kubur (1:52)", guna: "Sukarelawan penggali kubur" },
  { n: 10, w: 860, h: 290, scene: "Fasa 5 senarai A (2:15)", guna: "Penerima elaun hafaz / guru Al-Quran / pengurusan jenazah" },
  { n: 11, w: 860, h: 250, scene: "Fasa 5 senarai B (2:31)", guna: "Pembantu TAJ, penyelia KAFA, pengurusan muallaf" },
  { n: 12, w: 860, h: 400, scene: "Peranan (2:57)", guna: "Mendidik, mengajar Al-Quran, menguruskan masjid" },
  { n: 13, w: 640, h: 800, scene: "Penutup (3:29)", guna: "Kebajikan rakyat / penerima BKJ" },
];

// ---- Senarai babak (storyboard) ----
export type SceneDef = { id: string; from: number; to: number; phase: number; title: string; vo: string; visual: string; transition: string };
export const SCENES: SceneDef[] = [
  { id: "hook", from: 0, to: 3.7, phase: 0, title: "Hook", vo: "Jangan ingat BKJ ni setakat untuk pegawai masjid dan surau je!",
    visual: "Teks kinetik 'JANGAN INGAT…' → 'BKJ' hentam masuk (glow + light sweep) → 'PEGAWAI MASJID & SURAU JE?' reveal bertopeng; RUANG GAMBAR 1 terapung masuk.", transition: "Snap zoom ke babak 2" },
  { id: "kubur", from: 3.7, to: 9.0, phase: 0, title: "Teaser penggali kubur", vo: "Haa, sukarelawan penggali kubur pun termasuk antara golongan yang disantuni tau!",
    visual: "'SUKARELAWAN PENGGALI KUBUR' kinetik, RUANG GAMBAR 2 (potret) condong masuk, lencana hati pada 'termasuk'.", transition: "Whoosh wipe emas" },
  { id: "overview", from: 9.0, to: 20.0, phase: 0, title: "Gambaran Fasa 1–5", vo: "Sebenarnya, kalau kita lihat dari Fasa 1 sampailah Fasa 5, ada banyak kategori penerima dalam skop Hal Ehwal Agama Islam Negeri Johor yang turut menerima bantuan ni.",
    visual: "Garis masa 5 nod dilukis mengikut sebutan; grid 8 ikon kategori pop satu-satu; plat 'HAL EHWAL AGAMA ISLAM NEGERI JOHOR'.", transition: "Whoosh wipe emas" },
  { id: "fasa1", from: 20.0, to: 39.0, phase: 1, title: "FASA 1", vo: "Haa, jom kita tengok satu-satu! Kita mulakan dengan Fasa 1. Dalam fasa ni, bantuan diberikan dalam bentuk sumbangan makanan kepada pelajar asnaf yang menduduki peperiksaan SPM 2025. Maknanya, sepanjang tempoh peperiksaan, keperluan makanan pelajar pun turut diberi perhatian.",
    visual: "'JOM TENGOK SATU-SATU' → splash 'FASA 1' terbang jadi tajuk; RUANG GAMBAR 3; 3 kad KPI dengan number counter (12,024 / 276 / RM2.52 juta) + chip RM7.00 sehari.", transition: "Whoosh wipe emas" },
  { id: "fasa2", from: 39.0, to: 60.0, phase: 2, title: "FASA 2", vo: "Lepas tu, kita masuk pula Fasa 2. Kali ni, bantuan melibatkan golongan yang berkhidmat dalam institusi agama. Antaranya pegawai masjid dan surau, guru Al-Quran, guru takmir, penggerak DUN, penyelia KAFA dan penyelia Al-Quran. Dan menariknya, … disalurkan sebanyak dua kali!",
    visual: "Splash 'FASA 2'; RUANG GAMBAR 4; 6 kad penerima masuk tepat pada sebutan; bar JUMLAH 8,046; lencana '2×' pada 'dua kali'.", transition: "Whoosh wipe emas" },
  { id: "fasa3", from: 60.0, to: 75.3, phase: 3, title: "FASA 3", vo: "Seterusnya, Fasa 3 pula. Penyaluran bantuan kepada kumpulan penerima elaun tadi diteruskan. Dalam masa yang sama, skop bantuan turut diperluaskan kepada jurunikah serta kakitangan keselamatan dan pembersihan Sekolah Agama Kerajaan Johor.",
    visual: "Splash 'FASA 3'; jalur ikon penerima elaun menyala 'DITERUSKAN'; dua kad potret (RUANG GAMBAR 5 & 6) dengan counter 178 & 453; bar JUMLAH 631.", transition: "Whoosh wipe emas" },
  { id: "teaser4", from: 75.3, to: 80.6, phase: 4, title: "Tapi tunggu dulu…", vo: "Tapi tunggu dulu… masuk Fasa 4, skop bantuan jadi lebih luas lagi!",
    visual: "Jeda dramatik: 'TAPI TUNGGU DULU…' + riser; 'MASUK FASA 4' hentaman; cincin skop mengembang & ikon mengorbit pada 'lebih luas'.", transition: "Whoosh wipe emas" },
  { id: "tidakelaun", from: 80.6, to: 85.8, phase: 4, title: "FASA 4 – tidak menerima elaun", vo: "Kali ni, bantuan turut diperluaskan kepada golongan yang tidak menerima elaun.",
    visual: "Header FASA 4; ayat dibina perkataan demi perkataan; 'ELAUN' besar dipangkah merah pada sebutan 'elaun'.", transition: "Soft cut" },
  { id: "fasa4a", from: 85.8, to: 99.9, phase: 4, title: "FASA 4 – Senarai + TAULIAH", vo: "Antaranya pegawai masjid dan surau yang tak berelaun, serta guru Al-Quran yang tak berelaun. Turut termasuk guru takmir yang mempunyai TAULIAH MENGAJAR, pembantu guru Tadika Agama Johor dan AJK masjid serta surau.",
    visual: "RUANG GAMBAR 7; kad pegawai & guru Al-Quran tak berelaun; layar digelapkan → jeda → 'TAULIAH' SAIZ BESAR huruf demi huruf + soft impact + light sweep, 'MENGAJAR' menyusul; kad Guru Takmir, Pembantu TAJ, AJK.", transition: "Soft cut" },
  { id: "fasa4b", from: 99.9, to: 108.2, phase: 4, title: "FASA 4 – 'Bukan tu je!'", vo: "Bukan tu je! Bantuan ni turut melibatkan pasangan yang baru berkahwin, petugas kebersihan dan keselamatan pejabat agama daerah.",
    visual: "Banner 'BUKAN TU JE!' snap; 2 kad besar (29,493 / 86); RUANG GAMBAR 8.", transition: "Soft cut + riser" },
  { id: "kubur4", from: 108.2, to: 127.4, phase: 4, title: "FASA 4 – Penggali kubur", vo: "Dan yang ni mungkin ramai tak sangka… Sukarelawan penggali kubur pun turut menerima bantuan! Ya, hampir tiga ribu sukarelawan penggali kubur termasuk dalam kategori penerima Fasa 4. Mereka yang selama ni membantu masyarakat dalam urusan pengebumian pun turut kita hargai dan santuni.",
    visual: "Layar digelapkan + riser → jeda → 'SUKARELAWAN PENGGALI KUBUR' hentaman + RUANG GAMBAR 9; counter 2,997; teks 'turut kita hargai dan santuni' perkataan demi perkataan; bar JUMLAH FASA 4 66,238.", transition: "Whoosh wipe emas" },
  { id: "fasa5intro", from: 127.4, to: 133.4, phase: 5, title: "FASA 5", vo: "Haa, sekarang kita masuk pula Fasa 5. Kali ni, senarai penerimanya lebih banyak lagi!",
    visual: "Splash 'FASA 5'; plat peruntukan RM12,377,750 (counter) + 'LEBIH BANYAK LAGI'.", transition: "Soft cut" },
  { id: "fasa5a", from: 133.4, to: 150.4, phase: 5, title: "FASA 5 – Senarai A", vo: "Antaranya penerima Elaun Galakan Hafaz Al-Quran, pegawai masjid dan surau, guru Al-Quran, guru takmir serta penggerak DUN. Selain tu, … pengurusan jenazah yang terdiri daripada penggali kubur, pemandu jenazah dan pemandi jenazah.",
    visual: "RUANG GAMBAR 10; 6 kad penerima; kad 'Pengurusan Jenazah' dengan 3 cip (penggali kubur / pemandu / pemandi) mengikut sebutan.", transition: "Whoosh wipe emas" },
  { id: "fasa5b", from: 150.4, to: 164.3, phase: 5, title: "FASA 5 – Senarai B", vo: "Bukan tu sahaja. Pembantu Tadika Agama Johor, penyelia KAFA, penyelia Al-Quran, AJK masjid dan surau, serta mereka yang terlibat dalam pengurusan muallaf turut termasuk dalam senarai penerima Fasa 5.",
    visual: "Chip 'BUKAN TU SAHAJA'; RUANG GAMBAR 11; 5 kad; bar JUMLAH FASA 5 49,511.", transition: "Whoosh wipe emas" },
  { id: "ringkasan", from: 164.3, to: 174.3, phase: 6, title: "Ringkasan Fasa 1–5", vo: "Haa, nampak tak? Dari Fasa 1 sampailah Fasa 5, semakin banyak kategori penerima yang disantuni dalam skop Hal Ehwal Agama Islam Negeri Johor.",
    visual: "'NAMPAK TAK?' → 5 bar infografik menaik 'Fasa 1…Fasa 5' → counter JUMLAH KESELURUHAN 136,450 + 'skop Hal Ehwal Agama Islam Negeri Johor'.", transition: "Whoosh wipe emas" },
  { id: "peranan", from: 174.3, to: 193.3, phase: 6, title: "Setiap golongan ada peranan", vo: "Bagi kita, setiap golongan ni memainkan peranan masing-masing. Ada yang mendidik anak-anak, mengajar Al-Quran, menguruskan masjid dan surau, membimbing masyarakat, malah ada juga yang berkhidmat dalam urusan pengurusan jenazah. Setiap khidmat ada nilainya. Dan setiap sumbangan wajar dihargai.",
    visual: "RUANG GAMBAR 12; 5 kad peranan menyala mengikut sebutan; 'SETIAP KHIDMAT ADA NILAINYA. DAN SETIAP SUMBANGAN WAJAR DIHARGAI.' perkataan demi perkataan dengan glow pada 'NILAINYA' & sparkle pada 'DIHARGAI'.", transition: "Soft cut" },
  { id: "bentuk", from: 193.3, to: 201.5, phase: 6, title: "BKJ Fasa 1 hingga Fasa 5", vo: "Inilah antara bentuk bantuan yang disalurkan kepada pelbagai kategori penerima melalui BKJ Fasa 1 hingga Fasa 5.",
    visual: "Medalion BKJ dikelilingi 10 ikon kategori mengorbit; 5 nod 'FASA 1…5' menyala berturutan.", transition: "Whoosh wipe emas" },
  { id: "harapan", from: 201.5, to: 220, phase: 6, title: "Harapan & penutup", vo: "Harapan kita, semoga bantuan ini dapat memberi manfaat dan sedikit sebanyak meringankan beban mereka yang menerima. Kerajaan Negeri Johor akan terus memberi perhatian kepada kebajikan rakyat, termasuk mereka yang selama ini berkhidmat untuk agama dan masyarakat.",
    visual: "Teks karaoke (perkataan menyala ikut VO); RUANG GAMBAR 13; kad penutup 'KERAJAAN NEGERI JOHOR'; sambung ke outro FK.", transition: "Cross-fade ke outro" },
];

export const WIPES = [3.7, 9.0, 20.0, 39.0, 60.0, 75.3, 80.6, 127.4, 150.4, 164.3, 174.3, 193.3, 201.5];

export type SfxType = "whoosh" | "pop" | "click" | "impact" | "hit" | "riser" | "sparkle" | "tick";
export type Sfx = { t: number; type: SfxType; vol: number; note: string };

export function buildSfx(): Sfx[] {
  const s: Sfx[] = [];
  const add = (t: number, type: SfxType, vol: number, note: string) => s.push({ t: Math.max(0, +t.toFixed(2)), type, vol, note });
  WIPES.forEach((b) => add(b - 0.12, "whoosh", 0.55, "Peralihan babak"));
  add(0.66, "hit", 0.5, "'BKJ' muncul");
  add(1.92, "pop", 0.4, "Ruang Gambar 1 / teks 'pegawai masjid'");
  add(4.74, "pop", 0.4, "'Sukarelawan penggali kubur'");
  add(5.3, "pop", 0.35, "Ruang Gambar 2");
  add(7.3, "sparkle", 0.4, "Lencana 'golongan yang disantuni'");
  [11.2, 11.7, 12.1, 12.5, 12.9].forEach((t, i) => add(t, "click", 0.4, `Nod garis masa Fasa ${i + 1}`));
  for (let i = 0; i < 8; i++) add(14.2 + i * 0.35, "pop", 0.3, `Ikon kategori ${i + 1}`);
  add(15.4, "pop", 0.4, "Plat skop Hal Ehwal Agama Islam");
  add(18.32, "sparkle", 0.35, "'Turut menerima bantuan'");
  add(20.68, "pop", 0.35, "'Jom tengok satu-satu'");
  [[22.8, 1], [40.0, 2], [60.8, 3], [77.4, 4], [128.8, 5]].forEach(([t, n]) => add(t, "impact", 0.65, `Splash FASA ${n}`));
  add(24.9, "pop", 0.4, "Ruang Gambar 3");
  [28.6, 30.4, 33.2].forEach((t, i) => add(t, "click", 0.4, `KPI Fasa 1 #${i + 1}`));
  add(36.1, "pop", 0.35, "Chip RM7.00 sehari");
  [[F2_ROWS, "Fasa 2"], [F4A_ROWS, "Fasa 4A"], [F4B_ROWS, "Fasa 4B"], [F5A_ROWS, "Fasa 5A"], [F5B_ROWS, "Fasa 5B"]].forEach(([rows, nm]) => {
    (rows as Row[]).forEach((r) => { add(r.t, "pop", 0.35, `${nm}: ${r.label}`); add(r.t + 0.22, "click", 0.22, `${nm}: counter ${r.n.toLocaleString("en-US")}`); });
  });
  add(42.4, "pop", 0.35, "Ruang Gambar 4");
  add(F2_TOTAL.t, "impact", 0.5, "Jumlah Fasa 2 = 8,046"); add(58.46, "hit", 0.45, "Lencana 2×");
  add(62.8, "pop", 0.35, "Jalur ikon elaun"); add(65.2, "sparkle", 0.35, "'DITERUSKAN'");
  add(67.0, "pop", 0.35, "'Skop bantuan diperluaskan'");
  add(69.4, "pop", 0.4, "Ruang Gambar 5"); add(69.9, "click", 0.35, "Jurunikah 178");
  add(70.6, "pop", 0.4, "Ruang Gambar 6"); add(71.5, "click", 0.35, "Kakitangan 453");
  add(73.9, "impact", 0.5, "Jumlah Fasa 3 = 631");
  add(75.0, "riser", 0.55, "Riser sebelum Fasa 4"); add(75.42, "pop", 0.4, "'Tapi tunggu dulu'");
  add(77.42, "hit", 0.6, "'Masuk Fasa 4'"); add(78.36, "sparkle", 0.4, "Cincin skop mengembang");
  add(80.7, "impact", 0.5, "Header FASA 4");
  add(82.0, "pop", 0.3, "Ayat 'golongan yang tidak menerima'"); add(85.14, "impact", 0.6, "'ELAUN' besar"); add(85.3, "click", 0.4, "'ELAUN' dipangkah");
  add(86.2, "pop", 0.35, "Ruang Gambar 7");
  add(91.7, "riser", 0.45, "Riser sebelum TAULIAH");
  add(94.02, "impact", 0.8, "TAULIAH — soft impact"); add(94.15, "sparkle", 0.35, "TAULIAH light sweep"); add(94.54, "pop", 0.4, "'MENGAJAR'");
  add(99.94, "hit", 0.5, "'Bukan tu je!'"); add(100.9, "pop", 0.35, "Ruang Gambar 8");
  add(106.8, "riser", 0.5, "Riser sebelum penggali kubur"); add(111.16, "impact", 0.75, "SUKARELAWAN PENGGALI KUBUR");
  add(111.9, "pop", 0.4, "Ruang Gambar 9"); add(116.2, "click", 0.4, "Counter 2,997"); add(117.8, "sparkle", 0.45, "2,997 siap");
  add(125.66, "sparkle", 0.35, "'hargai dan santuni'"); add(F4_TOTAL.t, "impact", 0.55, "Jumlah Fasa 4 = 66,238");
  add(130.6, "click", 0.4, "Peruntukan RM12,377,750"); add(132.28, "hit", 0.5, "'LEBIH BANYAK LAGI'");
  add(133.9, "pop", 0.35, "Ruang Gambar 10");
  F5_JENAZAH_CHIPS.forEach((c) => add(c.t, "pop", 0.35, `Cip: ${c.label}`));
  add(150.6, "hit", 0.45, "'Bukan tu sahaja'"); add(151.0, "pop", 0.35, "Ruang Gambar 11");
  add(158.9, "riser", 0.4, "Riser sebelum jumlah Fasa 5"); add(F5_TOTAL.t, "impact", 0.55, "Jumlah Fasa 5 = 49,511");
  add(164.3, "hit", 0.5, "'Nampak tak?'");
  SUMMARY.forEach((r) => add(r.t, "click", 0.4, `Bar ${r.label}`));
  add(168.0, "riser", 0.4, "Riser sebelum jumlah keseluruhan"); add(GRAND_TOTAL.t + 0.8, "impact", 0.7, "Jumlah 136,450"); add(GRAND_TOTAL.t + 1.6, "sparkle", 0.45, "136,450 siap");
  add(175.4, "pop", 0.35, "'Setiap golongan'"); add(177.0, "pop", 0.35, "Ruang Gambar 12");
  ROLES.forEach((r) => add(r.t, "pop", 0.35, `Peranan: ${r.label}`));
  add(189.68, "sparkle", 0.45, "'NILAINYA' glow"); add(192.52, "sparkle", 0.45, "'DIHARGAI'");
  add(193.6, "pop", 0.35, "Medalion BKJ"); add(198.62, "hit", 0.45, "'BKJ'");
  [199.68, 200.0, 200.3, 200.6, 200.98].forEach((t, i) => add(t, "click", 0.4, `Nod FASA ${i + 1} menyala`));
  add(201.8, "pop", 0.3, "'Harapan kita'"); add(208.9, "pop", 0.35, "Ruang Gambar 13");
  add(217.6, "whoosh", 0.4, "Gambar keluar, kad penutup masuk"); add(217.9, "sparkle", 0.4, "Kad penutup");
  return s.sort((a, b) => a.t - b.t);
}
