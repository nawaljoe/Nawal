const pptxgen = require("pptxgenjs");
const React = require("react");
const RDS = require("react-dom/server");
const sharp = require("sharp");
const fa = require("react-icons/fa");
const path = require("path");
let applyTheme = async () => {}; // pilihan: pasang tema Office jika skrip apply_theme.js tersedia
try { ({ applyTheme } = require(process.env.APPLY_THEME || "./apply_theme.js")); } catch (e) {}

const CANVA = process.env.CANVA === "1";
const OUT = process.argv[2] || (path.join(__dirname, "..", "output", "Penggulungan_Hal_Ehwal_Agama_Islam_2027_") + (CANVA ? "Canva_" : "") + "16x9.pptx");
const A = (f) => path.join(__dirname, "assets", f);

const NAVY = "20237A", DNAVY = "12175E", RED = "CF2430", TINT = "EEF0FA", MID = "8E96C9",
  GREY = "4A4F6A", LINE = "D9DCEE", AMBER = "F2A900", AMBERT = "FFF4D6", WHITE = "FFFFFF", INK = "141A4A";
const FONT = "Arial";

const THEME = {
  name: "Maju Johor 2027", headFontFace: "Arial", bodyFontFace: "Arial",
  colors: { dk1: INK, lt1: WHITE, dk2: NAVY, lt2: TINT, accent1: NAVY, accent2: RED, accent3: "3D52C4",
    accent4: MID, accent5: DNAVY, accent6: AMBER, hlink: NAVY, folHlink: GREY },
};

async function icon(name, color = "#FFFFFF", size = 256) {
  const svg = RDS.renderToStaticMarkup(React.createElement(fa[name], { color, size: String(size) }));
  const buf = await sharp(Buffer.from(svg)).resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  return "image/png;base64," + buf.toString("base64");
}

const sh = () => ({ type: "outer", color: "1A2060", blur: 8, offset: 2, angle: 90, opacity: 0.14 });

(async () => {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 in = 16:9 (1920 x 1080 px)
  const K = 13.333 / 10;
  pres.title = "Penggulungan Hal Ehwal Agama Islam – Belanjawan Johor 2027";
  pres.author = "Jawatankuasa Hal Ehwal Agama Islam Negeri Johor";
  pres.theme = { headFontFace: "Arial", bodyFontFace: "Arial" };

  // ---------- layouts ----------
  pres.defineSlideMaster({
    title: "KANDUNGAN", background: { color: WHITE },
    objects: [
      { text: { text: "HAL EHWAL AGAMA ISLAM NEGERI JOHOR   |   PENGGULUNGAN BELANJAWAN 2027",
          options: { x: 0.5, y: 7.08, w: 8.0, h: 0.3, fontFace: FONT, fontSize: 10, color: GREY, margin: 0, valign: "middle" } } },
      { image: { path: A("logo_belanjawan.png"), x: 10.85, y: 7.03, w: 0.87, h: 0.42 } },
      { image: { path: A("logo_johor.png"), x: 11.85, y: 7.03, w: 0.53, h: 0.42 } },
      { image: { path: A("logo_maju.png"), x: 12.47, y: 7.03, w: 0.36, h: 0.42 } },
    ],
  });
  pres.defineSlideMaster({
    title: "KANDUNGAN_TANPA_NO", background: { color: WHITE },
    objects: [
      { text: { text: "HAL EHWAL AGAMA ISLAM NEGERI JOHOR   |   PENGGULUNGAN BELANJAWAN 2027",
          options: { x: 0.5, y: 7.08, w: 8.0, h: 0.3, fontFace: FONT, fontSize: 10, color: GREY, margin: 0, valign: "middle" } } },
      { image: { path: A("logo_belanjawan.png"), x: 10.85, y: 7.03, w: 0.87, h: 0.42 } },
      { image: { path: A("logo_johor.png"), x: 11.85, y: 7.03, w: 0.53, h: 0.42 } },
      { image: { path: A("logo_maju.png"), x: 12.47, y: 7.03, w: 0.36, h: 0.42 } },
    ],
  });
  pres.defineSlideMaster({
    title: "TANPA_BELANJAWAN", background: { color: WHITE },
    objects: [
      { text: { text: "HAL EHWAL AGAMA ISLAM NEGERI JOHOR   |   PENGGULUNGAN BELANJAWAN 2027",
          options: { x: 0.5, y: 7.08, w: 8.0, h: 0.3, fontFace: FONT, fontSize: 10, color: GREY, margin: 0, valign: "middle" } } },
      { image: { path: A("logo_johor.png"), x: 11.85, y: 7.03, w: 0.53, h: 0.42 } },
      { image: { path: A("logo_maju.png"), x: 12.47, y: 7.03, w: 0.36, h: 0.42 } },
    ],
  });
  pres.defineSlideMaster({ title: "TAKZIAH", background: { path: A("bg_takziah.png") }, objects: [] });
  pres.defineSlideMaster({
    title: "TANPA_LOGO", background: { color: WHITE },
    objects: [{ text: { text: "HAL EHWAL AGAMA ISLAM NEGERI JOHOR   |   PENGGULUNGAN BELANJAWAN 2027", options: { x: 0.5, y: 7.08, w: 8.0, h: 0.3, fontFace: FONT, fontSize: 10, color: GREY, margin: 0, valign: "middle" } } }],
  });
  pres.defineSlideMaster({ title: "GELAP", background: { path: A("bg_dark.png") }, objects: [] });

  if (CANVA) {
    // Versi mesra Canva: tiada objek pada layout/master. Semua elemen (latar, footer, logo) diletakkan terus pada setiap slaid supaya Canva mengimportnya sebagai elemen boleh edit.
    pres.defineSlideMaster({ title: "BLANK", background: { color: WHITE }, objects: [] });
    const origAdd = pres.addSlide.bind(pres);
    pres.addSlide = (opts) => {
      const mn = opts && opts.masterName;
      const s = origAdd({ masterName: "BLANK" });
      if (mn === "GELAP") s.addImage({ path: A("bg_dark.jpg"), x: 0, y: 0, w: 13.333, h: 7.5, altText: "Latar" });
      else if (mn === "TAKZIAH") s.addImage({ path: A("bg_takziah.jpg"), x: 0, y: 0, w: 13.333, h: 7.5, altText: "Latar" });
      else if (mn === "TANPA_LOGO") s.addText("HAL EHWAL AGAMA ISLAM NEGERI JOHOR   |   PENGGULUNGAN BELANJAWAN 2027", { x: 0.5, y: 7.08, w: 8.0, h: 0.3, fontFace: FONT, fontSize: 10, color: GREY, margin: 0, valign: "middle", isTextBox: true });
      else {
        s.addText("HAL EHWAL AGAMA ISLAM NEGERI JOHOR   |   PENGGULUNGAN BELANJAWAN 2027", { x: 0.5, y: 7.08, w: 8.0, h: 0.3, fontFace: FONT, fontSize: 10, color: GREY, margin: 0, valign: "middle", isTextBox: true });
        if (mn !== "TANPA_BELANJAWAN") s.addImage({ path: A("logo_belanjawan.png"), x: 10.85, y: 7.03, w: 0.87, h: 0.42 });
        s.addImage({ path: A("logo_johor.png"), x: 11.85, y: 7.03, w: 0.53, h: 0.42 });
        s.addImage({ path: A("logo_maju.png"), x: 12.47, y: 7.03, w: 0.36, h: 0.42 });
      }
      return s;
    };
  }

  // ---------- helpers ----------
  const T = (s, text, x, y, w, h, o = {}) =>
    s.addText(text, Object.assign({ x, y, w, h, fontFace: FONT, fontSize: 14, color: INK, margin: 0, isTextBox: true, valign: "top" }, o));
  const R = (s, x, y, w, h, o = {}) => s.addShape(pres.shapes.RECTANGLE, Object.assign({ x, y, w, h }, o));
  const RR = (s, x, y, w, h, o = {}) => s.addShape(pres.shapes.ROUNDED_RECTANGLE, Object.assign({ x, y, w, h, rectRadius: 0.1 }, o));

  const icons = {};
  const need = ["FaCamera","FaSchool","FaMosque","FaQuran","FaChalkboardTeacher","FaHandHoldingHeart","FaHandsHelping","FaHome","FaHeartbeat","FaShieldAlt","FaStore","FaMapMarkerAlt","FaUtensils","FaGift","FaLaptop","FaChevronRight","FaArrowRight","FaArrowDown","FaUsers","FaBuilding","FaMoneyBillWave","FaSun","FaMoon","FaLandmark","FaSeedling","FaHandshake","FaBookOpen","FaDonate","FaEye","FaGavel","FaCheck","FaUserTie","FaCalendarCheck","FaHourglassHalf","FaRegCalendarAlt","FaMapPin","FaTools"];
  for (const n of need) { icons[n] = await icon(n, "#FFFFFF"); icons[n + "_N"] = await icon(n, "#" + NAVY); icons[n + "_M"] = await icon(n, "#" + MID); icons[n + "_R"] = await icon(n, "#" + RED); }

  // hexagon badge with icon (motif from Maju Johor emblem)
  const hex = (s, x, y, d, ic, fill = NAVY, name = "ikon") => {
    s.addShape(pres.shapes.HEXAGON, { x, y, w: d, h: d, rotate: 90, fill: { color: fill }, line: { color: fill, width: 0 }, objectName: "Hex " + name });
    const k = d * 0.46;
    s.addImage({ data: icons[ic], x: x + (d - k) / 2, y: y + (d - k) / 2, w: k, h: k, altText: name });
  };

  const photo = (s, x, y, w, h, label, hint = "Gantikan: klik kanan > Format Shape > Fill > Picture") => {
    RR(s, x, y, w, h, { fill: { color: "E9ECF8" }, line: { color: MID, width: 1.5, dashType: "dash" }, objectName: "RUANG GAMBAR: " + label });
    const cy = y + h / 2;
    if (h < 1.3) {
      s.addImage({ data: icons.FaCamera_M, x: x + 0.25, y: cy - 0.2, w: 0.4, h: 0.4, altText: "ruang gambar" });
      T(s, "RUANG GAMBAR", x + 0.8, cy - 0.28, w - 0.9, 0.22, { fontSize: 11, bold: true, color: NAVY });
      T(s, label, x + 0.8, cy - 0.04, w - 0.9, 0.34, { fontSize: 12, color: GREY });
      return;
    }
    const d = Math.min(0.55, h * 0.3);
    s.addImage({ data: icons.FaCamera_M, x: x + w / 2 - d / 2, y: cy - d - 0.12, w: d, h: d, altText: "ruang gambar" });
    T(s, "RUANG GAMBAR", x + 0.1, cy - 0.02, w - 0.2, 0.25, { fontSize: 11, bold: true, color: NAVY, align: "center" });
    T(s, label, x + 0.15, cy + 0.24, w - 0.3, Math.max(0.3, h / 2 - 0.3), { fontSize: 12, color: GREY, align: "center" });
  };

  // header: number chip + ADUN pill, title, subtitle
  const hdr = (s, no, pill, title, sub, draft) => {
    const pw = Math.min(8.0, 0.45 + pill.length * 0.128);
    R(s, 0.5, 0.42, pw, 0.38, { fill: { color: NAVY }, objectName: "Pil ADUN" });
    T(s, pill, 0.68, 0.42, pw - 0.2, 0.38, { fontSize: 12, bold: true, color: WHITE, valign: "middle", charSpacing: 1 });
    if (draft) {
      RR(s, 6.6, 1.88, 2.9, 0.32, { fill: { color: AMBER }, objectName: "Penanda draf" });
      T(s, draft, 6.6, 1.88, 2.9, 0.32, { fontSize: 11, bold: true, color: INK, align: "center", valign: "middle" });
    }
    T(s, title, 0.5, 0.88, 9.0, 0.97, { fontSize: 30, bold: true, color: NAVY, valign: "bottom", fontFace: FONT });
    if (sub) T(s, sub, 0.5, 1.88, 9.0, 0.32, { fontSize: 15, color: GREY });
  };
  const card = (s, x, y, w, h, o = {}) =>
    RR(s, x, y, w, h, Object.assign({ fill: { color: WHITE }, line: { color: LINE, width: 0.75 }, shadow: sh() }, o));

  const widen = (s) => {
    const oT = s.addText.bind(s), oS = s.addShape.bind(s), oI = s.addImage.bind(s), oB = s.addTable.bind(s);
    const sc = (o) => { const n = Object.assign({}, o); if (n.x !== undefined) n.x *= K; if (n.w !== undefined) n.w *= K; return n; };
    const cen = (o) => { const n = Object.assign({}, o); if (n.x !== undefined && n.w !== undefined) n.x = K * (n.x + n.w / 2) - n.w / 2; return n; };
    s.addText = (t, o) => oT(t, sc(o));
    s.addShape = (type, o) => oS(type, ((type === "hexagon" || type === "ellipse") && Math.abs(o.w - o.h) < 0.01) ? cen(o) : sc(o));
    s.addImage = (o) => oI(cen(o));
    s.addTable = (r, o) => oB(r, Object.assign(sc(o), o.colW ? { colW: o.colW.map((c) => c * K) } : {}));
    return s;
  };
  const newSlide = (notes, master = "KANDUNGAN") => { const s = widen(pres.addSlide({ masterName: master })); if (notes) s.addNotes(notes); return s; };

  // =================== SLIDE 1 – SAKJ INFRASTRUKTUR ===================
  {
    const s = newSlide("Sumber: dokumen V1 – Penggulungan. Isu: infrastruktur & konsep guna sama SK–SAKJ, dimasukkan dalam Pelan Kemajuan Pendidikan Islam 2027–2035. 499+62+1+13 = 575. Fasa 7 (Belanjawan 2027) = 10 SAKJ: 9 SA baharu + 1 SA bangunan tambahan.");
    hdr(s, 1, "YB PEMANIS  ·  YB TENANG  ·  YB TANJUNG SURAT", "Infrastruktur dan Konsep Guna Sama Sekolah Agama",
      "Termasuk dalam Pelan Kemajuan Pendidikan Islam 2027–2035");
    T(s, "575", 0.5, 2.28, 2.3, 0.95, { fontSize: 66, bold: true, color: NAVY, valign: "middle" });
    T(s, "Sekolah Agama Kerajaan Johor (SAKJ)", 2.75, 2.4, 3.1, 0.75, { fontSize: 16, bold: true, color: INK, valign: "middle" });
    const rows = [[499, "Bangunan sendiri", 0.4], [62, "Bangunan guna sama", 0.4], [13, "Lain-lain", 0.58, "Bangunan kerajaan, balai raya, rumah ladang, pejabat daerah"], [1, "Rumah kedai", 0.4]];
    let ry = 3.27;
    rows.forEach(([n, l, h, d]) => {
      T(s, String(n), 0.5, ry, 0.95, 0.34, { fontSize: 22, bold: true, color: NAVY, valign: "middle" });
      T(s, l, 1.5, ry, 4.2, 0.3, { fontSize: 14, bold: true, valign: "middle" });
      if (d) T(s, d, 1.5, ry + 0.27, 4.3, 0.2, { fontSize: 11, color: GREY });
      R(s, 1.5, ry + h - 0.1, Math.max(0.06, 4.2 * n / 499), 0.08, { fill: { color: n === 499 ? NAVY : MID } });
      ry += h + 0.04;
    });
    photo(s, 6.0, 2.3, 3.5, 1.85, "Gambar Sekolah Agama Kerajaan Johor");
    card(s, 6.0, 4.3, 1.7, 0.95); card(s, 7.8, 4.3, 1.7, 0.95);
    T(s, "210,000", 6.1, 4.33, 1.5, 0.5, { fontSize: 24, bold: true, color: NAVY, valign: "middle", align: "center" });
    T(s, "murid SAKJ", 6.1, 4.82, 1.5, 0.3, { fontSize: 13, color: GREY, align: "center" });
    T(s, "5,000", 7.9, 4.33, 1.5, 0.5, { fontSize: 24, bold: true, color: NAVY, valign: "middle", align: "center" });
    T(s, "tenaga pengajar", 7.9, 4.82, 1.5, 0.3, { fontSize: 13, color: GREY, align: "center" });
    // timeline
    T(s, "PEMBINAAN SAKJ", 0.5, 5.4, 4, 0.25, { fontSize: 12, bold: true, color: RED, charSpacing: 2 });
    const ph = [[0.5, 2.5, "FASA 5  ·  Jun 2017", "30 SAKJ", "", false], [3.3, 2.5, "FASA 6  ·  Belanjawan 2025", "5 SAKJ", "3 SA baharu · 2 bangunan tambahan", false], [6.1, 3.4, "FASA 7  ·  Belanjawan 2027", "10 SAKJ", "9 SA baharu · 1 SA bangunan tambahan", true]];
    ph.forEach(([x, w, a, b, c, hot], i) => {
      RR(s, x, 5.7, w, 1.2, { fill: { color: hot ? NAVY : TINT }, line: { color: hot ? NAVY : LINE, width: 0.75 }, shadow: hot ? sh() : undefined, objectName: "Fasa" });
      T(s, a, x + 0.15, 5.78, w - 0.3, 0.28, { fontSize: 12, bold: true, color: hot ? "FFB3B8" : RED, valign: "middle" });
      T(s, b, x + 0.15, 6.05, w - 0.3, 0.5, { fontSize: 28, bold: true, color: hot ? WHITE : NAVY, valign: "middle" });
      if (c) T(s, c, x + 0.15, 6.55, w - 0.3, 0.28, { fontSize: 12, color: hot ? WHITE : GREY, valign: "middle" });
      if (i < 2) s.addImage({ data: icons.FaChevronRight_M, x: x + w + 0.03, y: 6.15, w: 0.2, h: 0.2, altText: "seterusnya" });
    });
  }

  // =================== SLIDE 2 – BAIK PULIH ===================
  {
    const s = newSlide("Sumber: dokumen. Baik pulih 2022–2026: RM79.06 juta, 717 projek. 4 SAKJ DUN Tenang disenaraikan di bawah peruntukan JAKIM. Pada 2026 peruntukan baik pulih di bawah JAKIM dialihkan kepada ICU JPM; setakat ini dimaklumkan tiada peruntukan daripada Persekutuan.");
    hdr(s, 2, "SAMBUNGAN  ·  INFRASTRUKTUR SEKOLAH AGAMA", "Baik Pulih dan Naik Taraf Sekolah Agama", "Rekod baik pulih bagi tempoh 2022–2026");
    RR(s, 0.5, 2.35, 5.3, 2.4, { fill: { color: NAVY }, shadow: sh(), objectName: "Panel hero" });
    T(s, "RM79.06 juta", 0.75, 2.45, 4.9, 0.95, { fontSize: 50, bold: true, color: WHITE, valign: "middle" });
    T(s, "peruntukan baik pulih, 2022–2026", 0.75, 3.38, 4.9, 0.3, { fontSize: 15, color: "D5D9F5" });
    R(s, 0.75, 3.78, 4.8, 0.02, { fill: { color: MID } });
    T(s, "717", 0.75, 3.85, 1.9, 0.8, { fontSize: 50, bold: true, color: WHITE, valign: "middle" });
    T(s, "projek baik pulih", 2.65, 3.85, 3.0, 0.8, { fontSize: 20, bold: true, color: WHITE, valign: "middle" });
    photo(s, 6.0, 2.35, 3.5, 2.4, "Gambar baik pulih sekolah agama");
    card(s, 0.5, 4.95, 2.6, 1.9);
    T(s, "4", 0.7, 5.0, 1.2, 0.7, { fontSize: 44, bold: true, color: RED, valign: "middle" });
    T(s, "SAKJ di DUN Tenang disenaraikan baik pulih di bawah peruntukan JAKIM", 0.7, 5.72, 2.25, 1.1, { fontSize: 14 });
    T(s, "PERUBAHAN SALURAN PERUNTUKAN, 2026", 3.3, 4.95, 6.2, 0.25, { fontSize: 12, bold: true, color: RED, charSpacing: 2 });
    const bx = [[3.3, "Peruntukan baik pulih di bawah JAKIM", TINT, INK, LINE], [5.5, "Dialihkan kepada ICU JPM", TINT, INK, LINE], [7.7, "Setakat ini tiada peruntukan daripada Persekutuan", WHITE, RED, RED]];
    bx.forEach(([x, t, f, c, l], i) => {
      RR(s, x, 5.3, 1.8, 1.55, { fill: { color: f }, line: { color: l, width: 1.5 }, objectName: "Aliran" });
      T(s, t, x + 0.12, 5.35, 1.56, 1.45, { fontSize: 14, bold: i === 2, color: c, valign: "middle", align: "center" });
      if (i < 2) s.addImage({ data: icons.FaArrowRight_N, x: x + 1.85, y: 5.95, w: 0.3, h: 0.3, altText: "ke" });
    });
  }

  // =================== SLIDE 3 – KATEGORI MASJID ===================
  {
    const s = newSlide("Sumber: dokumen. 28+33+786 = 847 masjid. 1,807+85 = 1,892 surau. 5,701+1,894 = 7,595 pegawai.");
    hdr(s, 3, "YB PUTERI WANGSA  ·  YB ENDAU  ·  YB TENANG", "Kebajikan Pegawai Masjid dan Surau", "Tiga kategori masjid: siapa melantik dan siapa membayar");
    const cats = [
      ["FaLandmark", "28", "Masjid Kerajaan", "Pegawai dilantik oleh SPAJ dan menerima gaji daripada Kerajaan Negeri Johor. Penempatan dan pertukaran diuruskan JAINJ."],
      ["FaBuilding", "33", "Masjid Institusi", "Di bawah GLC, badan berkanun atau institusi pendidikan. Pegawai dilantik dan dibayar gaji oleh institusi berkenaan."],
      ["FaMosque", "786", "Masjid & Surau Kariah", "Diuruskan Jawatankuasa Kariah. Pegawai dilantik MAINJ dan ditauliahkan. Bukan penjawat awam: menerima elaun, bukan gaji."],
    ];
    cats.forEach(([ic, n, name, d], i) => {
      const x = 0.5 + i * 3.05;
      card(s, x, 2.35, 2.9, 3.3);
      hex(s, x + 0.2, 2.5, 0.7, ic, i === 2 ? RED : NAVY, name);
      T(s, n, x + 1.05, 2.5, 1.7, 0.7, { fontSize: 40, bold: true, color: NAVY, valign: "middle" });
      T(s, name, x + 0.2, 3.28, 2.55, 0.35, { fontSize: 16, bold: true, color: INK, valign: "middle" });
      T(s, d, x + 0.2, 3.7, 2.55, 1.9, { fontSize: 15, color: GREY });
    });
    const st = [["847", "masjid", "28 kerajaan · 33 institusi · 786 kariah"], ["1,892", "surau", "1,807 kariah · 85 institusi"], ["7,595", "pegawai masjid & surau", "5,701 menerima elaun · 1,894 tidak"]];
    st.forEach(([n, l, d], i) => {
      const x = 0.5 + i * 3.05;
      RR(s, x, 5.85, 2.9, 1.05, { fill: { color: i === 2 ? NAVY : TINT }, line: { color: i === 2 ? NAVY : LINE, width: 0.75 }, objectName: "Statistik" });
      T(s, n, x + 0.15, 5.9, 1.3, 0.95, { fontSize: 26, bold: true, color: i === 2 ? WHITE : NAVY, valign: "middle" });
      T(s, l, x + 1.4, 5.95, 1.4, 0.45, { fontSize: 13, bold: true, color: i === 2 ? WHITE : INK, valign: "middle" });
      T(s, d, x + 1.4, 6.4, 1.4, 0.45, { fontSize: 10, color: i === 2 ? "D5D9F5" : GREY });
    });
  }

  // =================== SLIDE 4 – KADAR IMBUHAN ===================
  {
    const s = newSlide("Sumber: dokumen. Kadar imbuhan dinaikkan 100% mulai Januari 2025 bagi beberapa kategori; melibatkan RM7.87 juta setahun. Elaun ialah sagu hati dan penghargaan, bukan gaji hakiki atau sumber pergantungan utama.");
    hdr(s, 4, "YB PUTERI WANGSA  ·  YB ENDAU  ·  YB TENANG", "Imbuhan Bulanan Dinaikkan 100%", "Mulai Januari 2025 · sagu hati dan penghargaan, bukan gaji hakiki");
    const hd = (t) => ({ text: t, options: { bold: true, color: WHITE, fill: { color: NAVY }, fontSize: 13, align: "center", valign: "middle" } });
    const cell = (t, o = {}) => ({ text: t, options: Object.assign({ fontSize: 16, align: "center", valign: "middle", color: INK }, o) });
    const data = [["Bilal Masjid", "RM100.00", "RM200.00", "670 orang"], ["Noja Masjid", "RM80.00", "RM160.00", "650 orang"], ["Imam Surau", "RM100.00", "RM200.00", "1,410 orang"], ["Bilal Surau", "RM50.00", "RM100.00", "1,260 orang"]];
    const rowsT = [[hd("Jawatan"), hd("Kadar Lama"), hd("Kadar Baharu"), hd("Bilangan")]];
    data.forEach((r, i) => {
      const f = { color: i % 2 ? WHITE : TINT };
      rowsT.push([cell(r[0], { bold: true, align: "left", fill: f }), cell(r[1], { color: GREY, fill: f }), cell(r[2], { bold: true, color: RED, fontSize: 18, fill: f }), cell(r[3], { fill: f })]);
    });
    s.addTable(rowsT, { x: 0.5, y: 2.4, w: 5.9, colW: [1.75, 1.25, 1.5, 1.4], rowH: [0.5, 0.64, 0.64, 0.64, 0.64], fontFace: FONT, border: { type: "solid", color: LINE, pt: 0.75 }, margin: [0, 0.1, 0, 0.1], objectName: "Jadual kadar imbuhan" });
    photo(s, 6.6, 2.4, 2.9, 3.1, "Gambar imam, bilal dan aktiviti masjid");
    RR(s, 0.5, 5.75, 9.0, 1.1, { fill: { color: NAVY }, shadow: sh(), objectName: "Peruntukan kenaikan" });
    T(s, "RM7.87 juta", 0.8, 5.8, 3.9, 1.0, { fontSize: 42, bold: true, color: WHITE, valign: "middle" });
    T(s, "peruntukan kenaikan setahun", 4.7, 5.8, 2.8, 1.0, { fontSize: 16, color: "D5D9F5", valign: "middle" });
    RR(s, 7.5, 6.05, 1.8, 0.5, { fill: { color: RED }, objectName: "Penanda 100%" });
    T(s, "NAIK 100%", 7.5, 6.05, 1.8, 0.5, { fontSize: 15, bold: true, color: WHITE, align: "center", valign: "middle" });
  }

  // =================== SLIDE 5 – SUMBANGAN ONE-OFF ===================
  {
    const s = newSlide("Sumber: dokumen. JUMLAH dalam dokumen: RM19,545,000.00. SEMAKAN: jumlah tujuh baris dalam jadual dokumen ialah RM19,245,500 (beza RM299,500) dan 7,822 x RM500 = RM3,911,000 berbanding RM3,910,000 dalam jadual. Angka dikekalkan seperti dokumen; mohon pengesahan sebelum pembentangan. Ayat at-Taubah 9:18 dalam dokumen: 'Sesungguhnya yang memakmurkan masjid-masjid Allah ...'.");
    hdr(s, 5, "YB PUTERI WANGSA  ·  YB ENDAU  ·  YB TENANG", "Sumbangan One-Off Setiap Tahun", "Tanda penghargaan kepada pegawai masjid dan surau, 2022–2027");
    T(s, "RM19.545 juta", 0.5, 2.3, 5.6, 0.85, { fontSize: 46, bold: true, color: NAVY, valign: "middle" });
    T(s, "jumlah sumbangan one-off\n2022–2027", 6.1, 2.38, 3.4, 0.7, { fontSize: 15, color: GREY, valign: "middle" });
    const yrs = [["2022", "1,779 orang", 1779000], ["2023", "4,576 orang", 2288000], ["2024", "4,511 orang", 2255500], ["2025", "5,552 orang", 2776000], ["2026", "5,702 orang", 5702000], ["2026 (Fasa 4)", "2,675 orang", 535000], ["2027", "7,822 orang", 3910000]];
    const base = 5.6, maxH = 2.05, cw = 1.2, gap = 0.1;
    yrs.forEach(([y, p, v], i) => {
      const x = 0.5 + i * (cw + gap), h = Math.max(0.12, maxH * v / 5702000);
      const hot = i === 6;
      R(s, x + 0.1, base - h, cw - 0.2, h, { fill: { color: hot ? RED : NAVY }, objectName: "Bar " + y });
      T(s, "RM" + v.toLocaleString("en-US"), x - 0.05, base - h - 0.3, cw + 0.1, 0.26, { fontSize: 12, bold: true, color: hot ? RED : NAVY, align: "center", valign: "bottom" });
      T(s, y, x - 0.05, base + 0.08, cw + 0.1, 0.3, { fontSize: i === 5 ? 12 : 16, bold: true, align: "center", valign: "middle" });
      T(s, p, x - 0.05, base + 0.4, cw + 0.1, 0.28, { fontSize: 12, color: GREY, align: "center" });
    });
    R(s, 0.5, base, 9.0, 0.02, { fill: { color: MID } });
    RR(s, 0.5, 6.35, 9.0, 0.6, { fill: { color: TINT }, line: { color: LINE, width: 0.75 }, objectName: "Komitmen" });
    T(s, "Kerajaan Negeri akan meneliti cadangan YB ADUN demi kebajikan pegawai masjid dan surau, penggerak yang memakmurkan rumah Allah.", 0.7, 6.37, 8.6, 0.56, { fontSize: 13, italic: true, color: NAVY, valign: "middle" });
  }

  // =================== SLIDE 6 – TANAH PERKUBURAN (3 slaid) ===================
  {
    const PILL = "YB PUTERI WANGSA  ·  YB PARIT YAANI  ·  YB KOTA ISKANDAR";
    const head = (s, title, sub) => {
      const pw = 0.45 + PILL.length * 0.128;
      R(s, 0.5, 0.42, pw, 0.38, { fill: { color: NAVY }, objectName: "Pil ADUN" });
      T(s, PILL, 0.68, 0.42, pw - 0.2, 0.38, { fontSize: 12, bold: true, color: WHITE, valign: "middle", charSpacing: 1 });
      T(s, title, 0.5, 0.88, 12.3, 0.97, { fontSize: 30, bold: true, color: NAVY, valign: "bottom" });
      T(s, sub, 0.5, 1.88, 12.3, 0.32, { fontSize: 15, color: GREY });
    };
    const mk = (n) => { const s = pres.addSlide({ masterName: "KANDUNGAN" }); s.addNotes(n); return s; };
    const Y = (s, x, y, w, h, o) => card(s, x, y, w, h, o);

    // ---- A: struktur & data
    {
      const s = mk("Sumber: jawapan YB (nota pengguna). Tanah perkuburan Islam terbahagi dua: Kerajaan (ditadbir urus oleh pejabat kadi daerah) dan kariah (ditadbir urus oleh jawatankuasa pengurusan masjid dan surau kariah masing-masing). 639 tapak: 608 kariah, 31 kerajaan. RM5 juta Belanjawan 2027 ialah baik pulih dan naik taraf tanah perkuburan kerajaan melalui Unit Pembangunan, JAINJ. Poster Tekad: Menaik Taraf Tanah Perkuburan Islam (RM5 juta).");
      head(s, "Perancangan Tanah Perkuburan Islam", "Dua jenis tanah perkuburan Islam di Johor");
      Y(s, 0.5, 2.35, 7.9, 1.25);
      T(s, "639", 0.7, 2.4, 2.1, 1.15, { fontSize: 60, bold: true, color: NAVY, valign: "middle" });
      T(s, "tapak tanah perkuburan Islam", 2.75, 2.4, 1.9, 1.15, { fontSize: 16, bold: true, valign: "middle" });
      const bw = 3.4, kw = Math.max(0.12, bw * 31 / 639);
      R(s, 4.75, 2.82, kw, 0.3, { fill: { color: RED }, objectName: "Bar kerajaan" });
      R(s, 4.75 + kw, 2.82, bw - kw, 0.3, { fill: { color: NAVY }, objectName: "Bar kariah" });
      T(s, "31 kerajaan", 4.75, 3.17, 1.5, 0.3, { fontSize: 13, bold: true, color: RED });
      T(s, "608 kariah", 4.75 + bw - 1.6, 3.17, 1.6, 0.3, { fontSize: 13, bold: true, color: NAVY, align: "right" });
      const cs = [["FaLandmark", RED, "31", "Tanah perkuburan Islam Kerajaan", "Ditadbir urus oleh Pejabat Kadi Daerah"], ["FaMosque", NAVY, "608", "Tanah perkuburan Islam Kariah", "Ditadbir urus oleh Jawatankuasa Pengurusan Masjid dan Surau kariah masing-masing"]];
      cs.forEach(([ic, col, n, name, d], i) => {
        const x = 0.5 + i * 4.05;
        Y(s, x, 3.75, 3.85, 1.85);
        hex(s, x + 0.2, 3.9, 0.6, ic, col, name);
        T(s, n, x + 0.95, 3.9, 2.7, 0.6, { fontSize: 34, bold: true, color: col, valign: "middle" });
        T(s, name, x + 0.2, 4.6, 3.5, 0.3, { fontSize: 14, bold: true });
        T(s, d, x + 0.2, 4.92, 3.5, 0.65, { fontSize: 13, color: GREY });
      });
      RR(s, 0.5, 5.75, 7.9, 1.1, { fill: { color: NAVY }, shadow: sh(), objectName: "RM5 juta" });
      T(s, "RM5 juta", 0.7, 5.75, 2.9, 1.1, { fontSize: 36, bold: true, color: WHITE, valign: "middle" });
      T(s, "Belanjawan 2027: baik pulih dan naik taraf tanah perkuburan kerajaan melalui Unit Pembangunan, JAINJ", 3.6, 5.8, 4.6, 1.0, { fontSize: 14, color: WHITE, valign: "middle" });
      RR(s, 8.66 - 0.04, 2.35 - 0.04, 4.5 + 0.08, 4.5 + 0.08, { fill: { color: WHITE }, line: { color: MID, width: 1 }, shadow: sh(), objectName: "RUANG GAMBAR: poster Tekad tanah perkuburan" });
      s.addImage({ path: path.join(__dirname, "assets", "posters", "3039.jpg"), x: 8.66, y: 2.35, w: 4.5, h: 4.5, altText: "Poster Tekad: Menaik Taraf Tanah Perkuburan Islam RM5 juta" });
    }
    // ---- B: tabung TPKIJ + QR besar
    {
      const s = mk("Sumber: jawapan YB (nota pengguna). Peruntukan baik pulih dan naik taraf tanah perkuburan kariah melalui Tabung Perkuburan Islam Negeri Johor (TPKIJ) diselia oleh PMS, JAINJ. Purata hasil pendapatan tahunan tabung kubur RM2 juta (menampung baik pulih 40 tapak perkuburan kariah). Orang ramai boleh menyumbang melalui QR (DuitNow QR Tabung Urusan Kubur Johor, imej daripada pengguna, dipotong kepada kad putih).");
      head(s, "Tabung Perkuburan Islam Negeri Johor (TPKIJ)", "Baik pulih dan naik taraf tanah perkuburan kariah");
      RR(s, 0.5, 2.35, 6.3, 2.2, { fill: { color: NAVY }, shadow: sh(), objectName: "Hero RM2 juta" });
      T(s, "PURATA HASIL PENDAPATAN TAHUNAN TABUNG KUBUR", 0.72, 2.45, 5.9, 0.28, { fontSize: 12, bold: true, color: "FFB3B8", charSpacing: 1 });
      T(s, "RM2 juta", 0.72, 2.75, 5.9, 1.0, { fontSize: 60, bold: true, color: WHITE, valign: "middle" });
      RR(s, 0.72, 3.88, 5.6, 0.42, { fill: { color: RED } });
      T(s, "Menampung baik pulih 40 tapak perkuburan kariah", 0.72, 3.88, 5.6, 0.42, { fontSize: 14, bold: true, color: WHITE, align: "center", valign: "middle" });
      Y(s, 0.5, 4.75, 3.05, 2.1);
      hex(s, 0.7, 4.9, 0.6, "FaBuilding", NAVY, "PMS JAINJ");
      T(s, "Diselia oleh PMS, JAINJ", 1.4, 4.9, 2.1, 0.6, { fontSize: 15, bold: true, valign: "middle" });
      T(s, "Peruntukan baik pulih dan naik taraf tanah perkuburan kariah melalui TPKIJ", 0.7, 5.6, 2.7, 1.2, { fontSize: 14, color: GREY });
      Y(s, 3.75, 4.75, 3.65, 2.1, { fill: { color: TINT } });
      hex(s, 3.95, 4.9, 0.6, "FaDonate", RED, "sumbangan");
      T(s, "Sumbangan orang ramai", 4.65, 4.9, 2.1, 0.6, { fontSize: 15, bold: true, valign: "middle" });
      T(s, "Orang ramai boleh menyumbang kepada TPKIJ melalui kod QR di sebelah", 3.95, 5.6, 2.7, 1.2, { fontSize: 14, color: GREY });
      const qw = 5.83, qh = qw * 465 / 615;
      RR(s, 7.0, 2.35, 5.83, 4.5, { fill: { color: WHITE }, line: { color: MID, width: 1 }, shadow: sh(), objectName: "RUANG GAMBAR: QR Tabung Urusan Kubur Johor" });
      s.addImage({ path: path.join(__dirname, "assets", "qr_tabung_card.jpg"), x: 7.0, y: 2.35 + (4.5 - qh) / 2, w: qw, h: qh, altText: "DuitNow QR: Tabung Urusan Kubur Johor" });
    }
    // ---- C: penyelarasan & projek
    {
      const s = mk("Sumber: jawapan YB (nota pengguna). Sebarang isu penempatan tapak perkuburan diselaraskan bersama JAINJ, MAINJ, PBT, Pejabat Tanah Daerah serta agensi berkaitan. Kota Iskandar: projek pembangunan tanah perkuburan Islam dalam pelaksanaan (Bukit Rodziah; Setia Eco Garden). Tanjung Kupang: tanah perkuburan Islam Kampung Pekajang, keluasan 9 ekar, dalam proses mendapatkan kebenaran penggunaan tapak daripada MAINJ. Parit Besar: penyelarasan telah dilaksanakan bersama MAINJ bagi mengenal pasti tapak perkuburan baru yang bersesuaian.");
      head(s, "Penyelarasan dan Projek Tanah Perkuburan", "Isu penempatan tapak diselaraskan · Kota Iskandar, Tanjung Kupang dan Parit Besar");
      T(s, "ISU PENEMPATAN TAPAK PERKUBURAN DISELARASKAN BERSAMA", 0.5, 2.3, 12.3, 0.25, { fontSize: 12, bold: true, color: RED, charSpacing: 1 });
      ["JAINJ", "MAINJ", "PBT", "Pejabat Tanah Daerah", "Agensi berkaitan"].forEach((n, i) => {
        const x = 0.5 + i * 2.5;
        RR(s, x, 2.6, 2.3, 0.7, { fill: { color: i === 0 ? NAVY : WHITE }, line: { color: NAVY, width: 1.5 }, shadow: sh(), objectName: n });
        T(s, n, x + 0.1, 2.6, 2.1, 0.7, { fontSize: 15, bold: true, color: i === 0 ? WHITE : NAVY, align: "center", valign: "middle" });
      });
      const cw = 3.98, gx = 0.2;
      const cols = [
        [NAVY, "KOTA ISKANDAR", "Projek pembangunan dalam pelaksanaan", "Gambar projek tanah perkuburan Kota Iskandar"],
        [RED, "TANJUNG KUPANG", "Menangani tanah perkuburan Islam", "Gambar tanah perkuburan Kampung Pekajang"],
        [NAVY, "PARIT BESAR", "Penyelesaian isu tanah kubur", "Gambar lokasi tapak perkuburan Parit Besar"]];
      cols.forEach(([col, h, sub, ph], i) => {
        const x = 0.5 + i * (cw + gx);
        RR(s, x, 3.5, cw, 0.45, { fill: { color: col }, objectName: h });
        T(s, h, x + 0.2, 3.5, cw - 0.4, 0.45, { fontSize: 14, bold: true, color: WHITE, valign: "middle", charSpacing: 1 });
        T(s, sub, x, 4.0, cw, 0.28, { fontSize: 13, color: GREY });
        if (i === 0) {
          [["Bukit Rodziah", "Projek Pembangunan Tanah Perkuburan Islam"], ["Setia Eco Garden", "Projek Pembangunan Tanah Perkuburan Islam"]].forEach(([n, d], k) => {
            const y = 4.33 + k * 0.78;
            Y(s, x, y, cw, 0.7);
            s.addImage({ data: icons.FaMapMarkerAlt_R, x: x + 0.2, y: y + 0.17, w: 0.26, h: 0.36, altText: "lokasi" });
            T(s, n, x + 0.62, y + 0.04, cw - 0.75, 0.34, { fontSize: 15, bold: true, valign: "middle" });
            T(s, d, x + 0.62, y + 0.38, cw - 0.75, 0.28, { fontSize: 11, color: GREY });
          });
        } else {
          Y(s, x, 4.33, cw, 1.48);
          if (i === 1) {
            T(s, "Kampung Pekajang", x + 0.2, 4.38, cw - 0.4, 0.32, { fontSize: 15, bold: true, valign: "middle" });
            T(s, "9 ekar", x + 0.2, 4.7, cw - 0.4, 0.5, { fontSize: 28, bold: true, color: RED, valign: "middle" });
            T(s, "Dalam proses mendapatkan kebenaran penggunaan tapak daripada MAINJ", x + 0.2, 5.22, cw - 0.4, 0.55, { fontSize: 12, color: GREY });
          } else {
            T(s, "Penyelarasan bersama MAINJ", x + 0.2, 4.38, cw - 0.4, 0.32, { fontSize: 15, bold: true, valign: "middle" });
            T(s, "Telah dilaksanakan bagi mengenal pasti tapak perkuburan baru yang bersesuaian", x + 0.2, 4.78, cw - 0.4, 0.95, { fontSize: 14, color: GREY });
          }
        }
        photo(s, x, 5.93, cw, 0.92, ph);
      });
    }
    // ---- D: perancangan jangka panjang
    {
      const s = mk("Sumber: jawapan YB (nota pengguna). Perancangan jangka panjang dikemukakan YB Puteri Wangsa. Penyediaan Pelan Induk Pengurusan dan Pembangunan Tanah Perkuburan Islam Negeri Johor bagi tempoh 10 hingga 20 tahun, meliputi: mengenal pasti dan penyediaan tanah kubur bersesuai; memperkukuh kerjasama antara jabatan/agensi; penyelenggaraan dan naik taraf terancang; memperkukuh sumber kewangan.");
      const pw = 0.45 + "YB PUTERI WANGSA".length * 0.128;
      R(s, 0.5, 0.42, pw, 0.38, { fill: { color: NAVY }, objectName: "Pil ADUN" });
      T(s, "YB PUTERI WANGSA", 0.68, 0.42, pw - 0.2, 0.38, { fontSize: 12, bold: true, color: WHITE, valign: "middle", charSpacing: 1 });
      T(s, "Perancangan Jangka Panjang Tanah Perkuburan", 0.5, 0.88, 12.3, 0.97, { fontSize: 30, bold: true, color: NAVY, valign: "bottom" });
      T(s, "Pelan Induk untuk tanah perkuburan Islam seluruh Negeri Johor", 0.5, 1.88, 12.3, 0.32, { fontSize: 15, color: GREY });
      RR(s, 0.5, 2.35, 8.2, 2.05, { fill: { color: NAVY }, shadow: sh(), objectName: "Hero pelan induk" });
      T(s, "10 – 20", 0.75, 2.45, 3.4, 1.15, { fontSize: 64, bold: true, color: WHITE, valign: "middle" });
      T(s, "tahun", 0.75, 3.6, 3.4, 0.45, { fontSize: 22, bold: true, color: "FFB3B8" });
      T(s, "PELAN INDUK", 4.25, 2.55, 4.2, 0.28, { fontSize: 12, bold: true, color: "FFB3B8", charSpacing: 2 });
      T(s, "Pengurusan dan Pembangunan Tanah Perkuburan Islam Negeri Johor", 4.25, 2.85, 4.2, 1.4, { fontSize: 19, bold: true, color: WHITE, valign: "top" });
      T(s, "PELAN INDUK MELIPUTI", 0.5, 4.55, 8.2, 0.25, { fontSize: 12, bold: true, color: RED, charSpacing: 1 });
      [["FaMapMarkerAlt", "Mengenal pasti dan penyediaan tanah kubur bersesuai"], ["FaHandshake", "Memperkukuh kerjasama antara jabatan dan agensi"], ["FaTools", "Penyelenggaraan dan naik taraf terancang"], ["FaMoneyBillWave", "Memperkukuh sumber kewangan"]].forEach(([ic, tx], i) => {
        const x = 0.5 + (i % 2) * 4.15, y = 4.88 + Math.floor(i / 2) * 1.03;
        Y(s, x, y, 4.05, 0.95);
        hex(s, x + 0.15, y + 0.17, 0.6, ic, i % 2 ? RED : NAVY, tx);
        T(s, tx, x + 0.9, y + 0.05, 3.05, 0.85, { fontSize: 14, bold: true, valign: "middle" });
      });
      photo(s, 8.95, 2.35, 3.88, 4.5, "Gambar tanah perkuburan Islam / lokasi");
    }
  }

  // =================== SLIDE 7 – MAINJ LUAR BANDAR ===================
  {
    const s = newSlide("Sumber: dokumen. Mesyuarat Jawatankuasa Zakat dan Fitrah Bil 8/2/2025 (Ogos 2025) memutuskan amil agihan dilantik dalam kalangan ketua kampung. 112 + 435 = 547. Jawapan ini khusus skop Hal Ehwal Agama Islam (MAINJ). Gambar skrin eMAIJ (epayment.maij.gov.my) ialah skrin log masuk sahaja; gantikan dengan tangkapan skrin eBantuanMAINJ jika perlu.", "KANDUNGAN_TANPA_NO");
    hdr(s, 7, "YB BUKIT KEPONG", "Perkhidmatan MAINJ di Kawasan Luar Bandar", "Amil agihan dilantik dalam kalangan ketua kampung · Ogos 2025");
    RR(s, 0.5, 2.35, 9.0, 1.7, { fill: { color: NAVY }, shadow: sh(), objectName: "Panel hero" });
    T(s, "112", 0.8, 2.45, 2.0, 1.0, { fontSize: 56, bold: true, color: "B9BFEA", align: "center", valign: "middle" });
    T(s, "amil agihan sebelum ini", 0.7, 3.4, 2.3, 0.5, { fontSize: 13, color: "D5D9F5", align: "center" });
    s.addImage({ data: icons.FaArrowRight, x: 3.2, y: 2.9, w: 0.55, h: 0.55, altText: "menjadi" });
    T(s, "547", 4.0, 2.4, 2.5, 1.1, { fontSize: 66, bold: true, color: WHITE, align: "center", valign: "middle" });
    T(s, "amil agihan kini", 4.0, 3.4, 2.5, 0.5, { fontSize: 14, bold: true, color: WHITE, align: "center" });
    RR(s, 6.9, 2.75, 2.35, 1.05, { fill: { color: RED }, objectName: "Pertambahan" });
    T(s, "+435", 6.9, 2.78, 2.35, 0.55, { fontSize: 30, bold: true, color: WHITE, align: "center", valign: "middle" });
    T(s, "dalam kalangan ketua kampung", 7.0, 3.3, 2.15, 0.45, { fontSize: 12, color: WHITE, align: "center" });
    card(s, 0.5, 4.25, 2.1, 1.35); card(s, 2.75, 4.25, 2.1, 1.35);
    T(s, "13", 0.65, 4.28, 1.8, 0.6, { fontSize: 36, bold: true, color: RED, valign: "middle", align: "center" });
    T(s, "amil agihan di DUN Bukit Kepong", 0.65, 4.9, 1.8, 0.65, { fontSize: 13, align: "center" });
    T(s, "15", 2.9, 4.28, 1.8, 0.6, { fontSize: 36, bold: true, color: RED, valign: "middle", align: "center" });
    T(s, "Amil Zakat Fitrah dilantik", 2.9, 4.9, 1.8, 0.65, { fontSize: 13, align: "center" });
    photo(s, 5.0, 4.25, 4.5, 1.35, "Gambar program MAINJ / amil agihan");
    card(s, 0.5, 5.75, 6.15, 1.15); card(s, 6.75, 5.75, 2.75, 1.15);
    RR(s, 0.57, 5.78, 1.38, 1.09, { fill: { color: WHITE }, line: { color: MID, width: 1.25 }, objectName: "RUANG GAMBAR: laman e-Payment MAIJ" });
    s.addImage({ path: A("emaij.jpg"), x: 0.38, y: 5.82, w: 1.76, h: 1.01, altText: "Skrin sistem eMAIJ (epayment.maij.gov.my)", hyperlink: { url: "https://epayment.maij.gov.my", tooltip: "e-Payment MAIJ" } });
    s.addImage({ path: A("qr_epayment.png"), x: 1.944, y: 5.82, w: 0.95, h: 0.95, altText: "Kod QR e-Payment MAIJ: https://epayment.maij.gov.my", hyperlink: { url: "https://epayment.maij.gov.my", tooltip: "e-Payment MAIJ" } });
    T(s, [{ text: "e-Payment MAIJ", options: { bold: true, fontSize: 16, color: NAVY, breakLine: true } }, { text: "Bayar dan mohon bantuan zakat melalui eBantuanMAINJ", options: { breakLine: true } }, { text: "epayment.maij.gov.my", options: { fontSize: 12, bold: true, color: NAVY, hyperlink: { url: "https://epayment.maij.gov.my" } } }], 3.0, 5.78, 3.5, 1.09, { fontSize: 13, valign: "middle" });
    hex(s, 6.9, 5.97, 0.7, "FaUsers", RED, "komuniti");
    T(s, [{ text: "Program komuniti", options: { bold: true, breakLine: true } }, { text: "Mohon melalui MAINJ Daerah" }], 7.7, 5.82, 1.7, 1.05, { fontSize: 14, valign: "middle" });
  }

  // =================== SLIDE 8 – ORANG ASLI ===================
  {
    const s = newSlide("Sumber: dokumen. Bahagian Dakwah JAINJ menyelaras aktiviti dakwah, bimbingan agama dan pengimarahan masjid/surau di perkampungan Orang Asli. 7 kekosongan Penggerak Orang Asli belum diisi oleh JAKIM.");
    hdr(s, 8, "YB TIRAM", "Penyelarasan Dakwah Masyarakat Orang Asli", "Tenaga pengajar dan penyelarasan dengan Penggerak Orang Asli JAKIM");
    const t = [["61", "perkampungan Orang Asli"], ["36", "masjid dan surau"], ["36", "tenaga pengajar"], ["29", "Penggerak Orang Asli"], ["7", "kekosongan jawatan Penggerak"]];
    t.forEach(([n, l], i) => {
      const x = 0.5 + i * 1.84, hot = i === 4;
      RR(s, x, 2.35, 1.64, 1.6, { fill: { color: hot ? RED : (i === 0 ? NAVY : TINT) }, line: { color: hot ? RED : (i === 0 ? NAVY : LINE), width: 0.75 }, shadow: sh(), objectName: "Angka " + n });
      T(s, n, x, 2.4, 1.64, 0.8, { fontSize: 46, bold: true, color: hot || i === 0 ? WHITE : NAVY, align: "center", valign: "middle" });
      T(s, l, x + 0.1, 3.2, 1.44, 0.7, { fontSize: 14, color: hot || i === 0 ? WHITE : INK, align: "center" });
    });
    T(s, "JAINJ MEMPERKUKUH KERJASAMA DENGAN", 0.5, 4.15, 5.0, 0.25, { fontSize: 12, bold: true, color: RED, charSpacing: 1 });
    s.addShape(pres.shapes.OVAL, { x: 0.5, y: 4.85, w: 1.65, h: 1.65, fill: { color: NAVY }, shadow: sh(), objectName: "Hab JAINJ" });
    T(s, "JAINJ\nBahagian Dakwah", 0.55, 4.85, 1.55, 1.65, { fontSize: 13, bold: true, color: WHITE, align: "center", valign: "middle" });
    [["JAKIM", 4.5], ["Pejabat Kadi Daerah", 5.2]].forEach(([n, y]) => {
      s.addShape(pres.shapes.LINE, { x: 2.15, y: 5.67, w: 0.6, h: y + 0.275 - 5.67, line: { color: MID, width: 1.5 } });
      RR(s, 2.75, y, 2.7, 0.55, { fill: { color: WHITE }, line: { color: NAVY, width: 1.5 }, objectName: n });
      T(s, n, 2.85, y, 2.5, 0.55, { fontSize: 15, bold: true, color: NAVY, align: "center", valign: "middle" });
    });
    s.addShape(pres.shapes.LINE, { x: 2.15, y: 5.67, w: 0.6, h: 6.38 - 5.67, line: { color: MID, width: 1.5 } });
    RR(s, 2.75, 5.95, 2.7, 0.9, { fill: { color: TINT }, line: { color: RED, width: 1.5 }, objectName: "Jadual kelas" });
    T(s, "Jadual kelas agama diselaraskan: pertemuan lebih kerap", 2.85, 5.95, 2.5, 0.9, { fontSize: 13, bold: true, valign: "middle", align: "center" });
    photo(s, 5.7, 4.15, 3.8, 2.7, "Gambar aktiviti dakwah Orang Asli");
  }

  // =================== SLIDE 9 – KAFA ===================
  {
    const s = newSlide("Sumber: dokumen. Cadangan YB Simpang Jeram: elaun guru KAFA dinaikkan sehingga RM2,000 menjelang Julai 2027. Guru KAFA ialah kakitangan JAKIM. Gaji minimum dicapai: JAKIM RM1,100 + Kerajaan Negeri Johor RM662 = RM1,762. Bonus Kerajaan Negeri dipanjangkan kepada KAFA sejak 2022; guru KAFA menerima tidak kurang daripada RM2,000. Kerajaan Persekutuan disarankan menyemak dan menaikkan kadar di peringkat nasional sebelum dipertimbangkan Kerajaan Negeri.");
    hdr(s, 9, "YB SIMPANG JERAM", "Elaun Guru KAFA", "Cadangan: dinaikkan sehingga RM2,000 menjelang Julai 2027");
    RR(s, 0.5, 2.4, 2.5, 1.7, { fill: { color: TINT }, line: { color: LINE, width: 0.75 }, objectName: "JAKIM" });
    T(s, "JAKIM", 0.5, 2.5, 2.5, 0.3, { fontSize: 13, bold: true, color: RED, align: "center", charSpacing: 2 });
    T(s, "RM1,100", 0.5, 2.9, 2.5, 0.9, { fontSize: 36, bold: true, color: NAVY, align: "center", valign: "middle" });
    T(s, "+", 3.0, 2.8, 0.4, 0.9, { fontSize: 36, bold: true, color: MID, align: "center", valign: "middle" });
    RR(s, 3.4, 2.4, 2.5, 1.7, { fill: { color: TINT }, line: { color: LINE, width: 0.75 }, objectName: "Kerajaan Negeri" });
    T(s, "KERAJAAN NEGERI JOHOR", 3.4, 2.5, 2.5, 0.3, { fontSize: 11, bold: true, color: RED, align: "center" });
    T(s, "RM662", 3.4, 2.9, 2.5, 0.9, { fontSize: 36, bold: true, color: NAVY, align: "center", valign: "middle" });
    T(s, "=", 5.9, 2.8, 0.4, 0.9, { fontSize: 36, bold: true, color: MID, align: "center", valign: "middle" });
    RR(s, 6.3, 2.4, 3.2, 1.7, { fill: { color: NAVY }, shadow: sh(), objectName: "Jumlah" });
    T(s, "JUMLAH KESELURUHAN", 6.3, 2.5, 3.2, 0.3, { fontSize: 12, bold: true, color: "FFB3B8", align: "center", charSpacing: 1 });
    T(s, "RM1,762", 6.3, 2.85, 3.2, 0.9, { fontSize: 46, bold: true, color: WHITE, align: "center", valign: "middle" });
    T(s, "gaji minimum telah dicapai", 6.3, 3.7, 3.2, 0.3, { fontSize: 13, color: "D5D9F5", align: "center" });
    photo(s, 0.5, 4.35, 3.4, 2.5, "Gambar guru dan murid KAFA");
    card(s, 4.1, 4.35, 5.4, 1.05);
    hex(s, 4.25, 4.5, 0.75, "FaDonate", NAVY, "bonus");
    T(s, "Bonus Kerajaan Negeri dipanjangkan kepada KAFA sejak 2022. Guru KAFA menerima tidak kurang daripada RM2,000.", 5.15, 4.38, 4.25, 0.99, { fontSize: 14, valign: "middle" });
    card(s, 4.1, 5.55, 5.4, 1.3, { fill: { color: TINT } });
    hex(s, 4.25, 5.82, 0.75, "FaUserTie", RED, "persekutuan");
    T(s, [{ text: "Guru KAFA ialah kakitangan JAKIM. ", options: { bold: true } }, { text: "Kerajaan Persekutuan disarankan menyemak dan menaikkan kadar elaun di peringkat nasional dahulu." }], 5.15, 5.58, 4.25, 1.24, { fontSize: 14, valign: "middle" });
  }

  // =================== SLIDE 10 – SURAU AN NAIM ===================
  {
    const s = newSlide("Sumber: jawapan YB (nota pengguna). Permohonan dalam tindakan Jabatan Mufti untuk dibawa ke mesyuarat Jawatankuasa Fatwa. Beberapa perkara perlu dipatuhi sebelum dinaik taraf ke masjid. Tindakan selanjutnya dilaksanakan melalui Pejabat Kadi Daerah kepada jawatankuasa tersebut. Slaid ini menggantikan versi lama yang menyebut Jawatankuasa Fatwa bersidang 25 November 2026 (daripada draf teks); sila sahkan status terkini.");
    hdr(s, 10, "YB TENANG", "Permohonan Naik Taraf Surau An Naim kepada Masjid", "Taman Wawasan, Labis, Segamat");
    const st = [["1", "Permohonan", "YB Tenang mohon Surau An Naim dinaik taraf sebagai masjid", "done"], ["2", "Jabatan Mufti", "Dalam tindakan untuk dibawa ke mesyuarat Jawatankuasa Fatwa", "now"], ["3", "Pematuhan syarat", "Beberapa perkara perlu dipatuhi sebelum dinaik taraf ke masjid", "next"], ["4", "Pejabat Kadi Daerah", "Tindakan selanjutnya dilaksanakan melalui Pejabat Kadi Daerah kepada jawatankuasa tersebut", "next"]];
    s.addShape(pres.shapes.LINE, { x: 1.4, y: 2.8, w: 7.2, h: 0, line: { color: MID, width: 2, dashType: "dash" } });
    st.forEach(([n, t, d, k], i) => {
      const x = 0.5 + i * 2.3, now = k === "now";
      RR(s, x, 3.2, 2.1, 1.55, { fill: { color: now ? NAVY : WHITE }, line: { color: now ? NAVY : (k === "done" ? NAVY : MID), width: now ? 0.75 : 1.5, dashType: k === "next" ? "dash" : "solid" }, shadow: now ? sh() : undefined, objectName: "Langkah " + n });
      s.addShape(pres.shapes.HEXAGON, { x: x + 0.7, y: 2.4, w: 0.7, h: 0.7, rotate: 90, fill: { color: now ? RED : (k === "done" ? NAVY : "FFFFFF") }, line: { color: now ? RED : (k === "done" ? NAVY : MID), width: 1.5 } });
      T(s, n, x + 0.7, 2.4, 0.7, 0.7, { fontSize: 20, bold: true, color: k === "next" ? MID : WHITE, align: "center", valign: "middle" });
      T(s, t, x + 0.1, 3.27, 1.9, 0.5, { fontSize: 14, bold: true, color: now ? WHITE : NAVY, align: "center", valign: "middle" });
      T(s, d, x + 0.1, 3.78, 1.9, 0.9, { fontSize: 12, color: now ? "D5D9F5" : GREY, align: "center" });
    });
    photo(s, 0.5, 5.0, 5.3, 1.9, "Gambar Surau An Naim, Taman Wawasan, Labis");
    card(s, 6.0, 5.0, 3.5, 1.9, { fill: { color: TINT } });
    T(s, "STATUS", 6.2, 5.1, 3.1, 0.25, { fontSize: 12, bold: true, color: RED, charSpacing: 2 });
    T(s, "Dalam tindakan Jabatan Mufti", 6.2, 5.38, 3.1, 0.7, { fontSize: 22, bold: true, color: NAVY, valign: "middle" });
    T(s, "Beberapa perkara perlu dipatuhi sebelum dinaik taraf ke masjid", 6.2, 6.1, 3.1, 0.75, { fontSize: 14, color: GREY });
  }

  // =================== PRESTASI ZAKAT 2025 & 2026 ===================
  {
    const s = pres.addSlide({ masterName: "TANPA_BELANJAWAN" });
    s.addNotes("Sumber: maklumat daripada pengguna. 2025: sasaran RM420 juta; pencapaian RM433.71 juta; belanja RM422.59 juta; zakat belum diagih RM20.4 juta. 2026: sasaran RM463 juta; jangkaan capaian RM473 juta (lebihan kutipan RM8-RM10 juta); anggaran belanja RM463 juta; anggaran zakat belum diagih RM23 juta. Logo Belanjawan 2027 tidak digunakan pada slaid ini.");
    const pill = "ZAKAT";
    const pw = 0.45 + pill.length * 0.128;
    R(s, 0.5, 0.42, pw, 0.38, { fill: { color: NAVY }, objectName: "Pil" });
    T(s, pill, 0.68, 0.42, pw - 0.2, 0.38, { fontSize: 12, bold: true, color: WHITE, valign: "middle", charSpacing: 1 });
    T(s, "Prestasi Zakat 2025 dan 2026", 0.5, 0.88, 12.3, 0.97, { fontSize: 30, bold: true, color: NAVY, valign: "bottom" });
    T(s, "Sasaran, capaian, belanja dan zakat belum diagih (RM juta)", 0.5, 1.88, 12.3, 0.32, { fontSize: 15, color: GREY });
    const cats = ["Sasaran", "Capaian", "Belanja", "Belum diagih"];
    if (CANVA) {
    {
      const vals = [[420, 433.71, 422.59, 20.4], [463, 473, 463, 23]], cols = [NAVY, RED], base = 6.0, scale = 3.3 / 473;
      cats.forEach((c, k) => {
        const gx = 0.75 + k * 1.8;
        vals.forEach((v, si) => {
          const h = Math.max(0.05, v[k] * scale), x = gx + si * 0.78;
          R(s, x, base - h, 0.72, h, { fill: { color: cols[si] }, objectName: "Bar " + c + " " + (2025 + si) });
          T(s, String(v[k]), x - 0.1, base - h - 0.3, 0.92, 0.27, { fontSize: 13, bold: true, align: "center", valign: "bottom" });
        });
        T(s, c, gx - 0.1, base + 0.08, 1.72, 0.32, { fontSize: 14, align: "center", valign: "middle" });
      });
      R(s, 0.6, base, 7.3, 0.02, { fill: { color: MID } });
      R(s, 3.0, 6.62, 0.2, 0.2, { fill: { color: NAVY } }); T(s, "2025", 3.28, 6.58, 0.8, 0.28, { fontSize: 14, valign: "middle" });
      R(s, 4.3, 6.62, 0.2, 0.2, { fill: { color: RED } }); T(s, "2026", 4.58, 6.58, 0.8, 0.28, { fontSize: 14, valign: "middle" });
    }
    } else {
    s.addChart(pres.charts.BAR, [
      { name: "2025", labels: cats, values: [420, 433.71, 422.59, 20.4] },
      { name: "2026", labels: cats, values: [463, 473, 463, 23] },
    ], {
      x: 0.5, y: 2.3, w: 7.5, h: 4.6, barDir: "col", barGrouping: "clustered", barGapWidthPct: 55,
      chartColors: [NAVY, RED], showLegend: true, legendPos: "b", legendFontSize: 14, legendFontFace: "Arial", legendColor: INK,
      showValue: true, dataLabelPosition: "outEnd", dataLabelFontSize: 13, dataLabelFontBold: true, dataLabelFontFace: "Arial", dataLabelColor: INK, dataLabelFormatCode: "General",
      catAxisLabelFontSize: 14, catAxisLabelFontFace: "Arial", catAxisLabelColor: INK,
      valAxisHidden: true, valGridLine: { style: "none" }, catGridLine: { style: "none" }, valAxisMaxVal: 540, valAxisMinVal: 0,
    });
    }
    // kad 2025
    card(s, 8.25, 2.35, 4.58, 2.1);
    R(s, 8.45, 2.5, 0.9, 0.32, { fill: { color: NAVY } });
    T(s, "2025", 8.45, 2.5, 0.9, 0.32, { fontSize: 14, bold: true, color: WHITE, align: "center", valign: "middle" });
    T(s, "RM433.71 juta", 8.45, 2.88, 4.2, 0.6, { fontSize: 32, bold: true, color: NAVY, valign: "middle" });
    T(s, "pencapaian · sasaran RM420 juta", 8.45, 3.48, 4.2, 0.3, { fontSize: 14, bold: true });
    T(s, "Belanja RM422.59 juta · zakat belum diagih RM20.4 juta", 8.45, 3.85, 4.2, 0.5, { fontSize: 13, color: GREY });
    // kad 2026
    RR(s, 8.25, 4.65, 4.58, 2.2, { fill: { color: NAVY }, shadow: sh(), objectName: "Kad 2026" });
    R(s, 8.45, 4.8, 0.9, 0.32, { fill: { color: RED } });
    T(s, "2026", 8.45, 4.8, 0.9, 0.32, { fontSize: 14, bold: true, color: WHITE, align: "center", valign: "middle" });
    T(s, "RM473 juta", 8.45, 5.16, 4.2, 0.6, { fontSize: 32, bold: true, color: WHITE, valign: "middle" });
    T(s, "jangkaan capaian · sasaran RM463 juta", 8.45, 5.76, 4.2, 0.3, { fontSize: 14, bold: true, color: WHITE });
    T(s, "Lebihan kutipan RM8 – RM10 juta", 8.45, 6.1, 4.2, 0.3, { fontSize: 13, bold: true, color: "FFB3B8" });
    T(s, "Anggaran belanja RM463 juta · anggaran zakat belum diagih RM23 juta", 8.45, 6.4, 4.2, 0.42, { fontSize: 12, color: "D5D9F5" });
  }

  // =================== TREND KUTIPAN ZAKAT 2023-2026 ===================
  {
    const s = pres.addSlide({ masterName: "TANPA_LOGO" });
    s.addNotes("Sumber: maklumat daripada pengguna. 2023: RM383 juta; 2024: RM412.29 juta; 2025: RM433.7 juta; 2026: RM463 juta (sasaran). Perbezaan RM80 juta (463 - 383) dikira daripada angka di atas. Paksi menegak bermula pada RM350 juta (dinyatakan pada slaid) supaya trend menaik jelas. Dua logo (jata Johor, Maju Johor) di kanan atas; logo Belanjawan 2027 tidak digunakan.");
    R(s, 0.5, 0.42, 1.2, 0.38, { fill: { color: NAVY }, objectName: "Pil" });
    T(s, "ZAKAT", 0.68, 0.42, 1.0, 0.38, { fontSize: 12, bold: true, color: WHITE, valign: "middle", charSpacing: 1 });
    s.addImage({ path: A("logo_johor.png"), x: 11.35, y: 0.3, w: 0.82, h: 0.65, altText: "Jata Johor" });
    s.addImage({ path: A("logo_maju.png"), x: 12.27, y: 0.3, w: 0.56, h: 0.65, altText: "Maju Johor" });
    T(s, "Trend Kutipan Zakat 2023 hingga 2026", 0.5, 0.88, 10.6, 0.97, { fontSize: 30, bold: true, color: NAVY, valign: "bottom" });
    T(s, "Kutipan zakat tahunan (RM juta) · 2026 ialah sasaran", 0.5, 1.88, 10.6, 0.32, { fontSize: 15, color: GREY });
    const data = [["2023", "RM383 juta", 383], ["2024", "RM412.29 juta", 412.29], ["2025", "RM433.7 juta", 433.7], ["2026", "RM463 juta", 463]];
    const base = 6.2, minV = 350, scale = 3.0 / (463 - minV), gw = 2.825, bw = 2.3, x0 = 1.3;
    [350, 400, 450].forEach((g) => {
      const y = base - (g - minV) * scale;
      R(s, x0, y, 11.3, 0.01, { fill: { color: g === minV ? MID : LINE }, objectName: "Garis grid " + g });
      T(s, "RM" + g, 0.35, y - 0.14, 0.85, 0.28, { fontSize: 11, color: GREY, align: "right", valign: "middle" });
    });
    const pts = data.map(([y, l, v], i) => ({ cx: x0 + i * gw + gw / 2, top: base - (v - minV) * scale }));
    data.forEach(([y, l, v], i) => {
      const hot = i === 3, p = pts[i], h = (v - minV) * scale;
      R(s, p.cx - bw / 2, p.top, bw, h, { fill: { color: hot ? RED : NAVY }, objectName: "Bar " + y });
      T(s, l, p.cx - bw / 2, p.top + 0.17, bw, 0.45, { fontSize: 20, bold: true, color: WHITE, align: "center", valign: "middle" });
      T(s, y, p.cx - 1, base + 0.1, 2, 0.4, { fontSize: 20, bold: true, align: "center", valign: "middle" });
      if (hot) { RR(s, p.cx - 0.6, p.top + 0.7, 1.2, 0.34, { fill: { color: WHITE }, objectName: "Penanda sasaran" }); T(s, "SASARAN", p.cx - 0.6, p.top + 0.7, 1.2, 0.34, { fontSize: 12, bold: true, color: RED, align: "center", valign: "middle", charSpacing: 1 }); }
    });
    for (let i = 0; i < 3; i++) {
      const a = pts[i], b = pts[i + 1];
      s.addShape(pres.shapes.LINE, { x: a.cx, y: Math.min(a.top, b.top), w: b.cx - a.cx, h: Math.abs(a.top - b.top), flipV: b.top < a.top, line: { color: AMBER, width: 3.5 }, objectName: "Garis trend" });
    }
    pts.forEach((p, i) => s.addShape(pres.shapes.OVAL, { x: p.cx - 0.1, y: p.top - 0.1, w: 0.2, h: 0.2, fill: { color: WHITE }, line: { color: AMBER, width: 3 }, objectName: "Titik " + i }));
    T(s, "Paksi menegak bermula pada RM350 juta", 1.3, 6.78, 6, 0.25, { fontSize: 11, italic: true, color: GREY });
    card(s, 0.9, 2.4, 3.9, 0.95);
    T(s, "+RM80 juta", 1.1, 2.45, 3.5, 0.5, { fontSize: 26, bold: true, color: RED, valign: "middle" });
    T(s, "sasaran 2026 berbanding kutipan 2023", 1.1, 2.93, 3.5, 0.35, { fontSize: 13, color: GREY });
  }

  // =================== TREND ZAKAT: SASARAN VS PENCAPAIAN ===================
  {
    const s = pres.addSlide({ masterName: "TANPA_LOGO" });
    s.addNotes("Sumber: maklumat daripada pengguna. Sasaran: 2023 RM358,362,022; 2024 RM388,075,527; 2025 RM423,525,277; 2026 RM463 juta. Pencapaian: 2023 RM383 juta; 2024 RM412.29 juta; 2025 RM433.7 juta; 2026 RM473 juta (sasaran pencapaian). Angka sasaran 2023-2025 dibundarkan kepada dua tempat perpuluhan (juta) pada graf. SEMAKAN: slaid Prestasi Zakat menulis sasaran 2025 RM420 juta dan pencapaian RM433.71 juta; slaid ini RM423.53 juta dan RM433.7 juta. Paksi menegak bermula pada RM330 juta (dinyatakan pada slaid).");
    R(s, 0.5, 0.42, 1.2, 0.38, { fill: { color: NAVY }, objectName: "Pil" });
    T(s, "ZAKAT", 0.68, 0.42, 1.0, 0.38, { fontSize: 12, bold: true, color: WHITE, valign: "middle", charSpacing: 1 });
    s.addImage({ path: A("logo_johor.png"), x: 11.35, y: 0.3, w: 0.82, h: 0.65, altText: "Jata Johor" });
    s.addImage({ path: A("logo_maju.png"), x: 12.27, y: 0.3, w: 0.56, h: 0.65, altText: "Maju Johor" });
    T(s, "Trend Kutipan Zakat 2023 hingga 2026", 0.5, 0.88, 10.6, 0.97, { fontSize: 30, bold: true, color: NAVY, valign: "bottom" });
    T(s, "Sasaran dan pencapaian kutipan zakat tahunan (RM juta)", 0.5, 1.88, 10.6, 0.32, { fontSize: 15, color: GREY });
    const yrs = ["2023", "2024", "2025", "2026"];
    const sas = [358.362022, 388.075527, 423.525277, 463], pen = [383, 412.29, 433.7, 473];
    const sasL = ["358.36", "388.08", "423.53", "463"], penL = ["383", "412.29", "433.7", "473"];
    const base = 6.2, minV = 330, scale = 3.2 / 160, gw = 2.825, x0 = 1.3;
    const Yp = (v) => base - (v - minV) * scale;
    [350, 400, 450].forEach((g) => {
      R(s, x0, Yp(g), 11.3, 0.01, { fill: { color: LINE }, objectName: "Garis grid " + g });
      T(s, "RM" + g, 0.35, Yp(g) - 0.14, 0.85, 0.28, { fontSize: 11, color: GREY, align: "right", valign: "middle" });
    });
    R(s, x0, base, 11.3, 0.02, { fill: { color: MID }, objectName: "Garis asas" });
    const cx = (i) => x0 + i * gw + gw / 2;
    const seg = (arr, col, dash, nm) => { for (let i = 0; i < 3; i++) {
      const ay = Yp(arr[i]), by = Yp(arr[i + 1]);
      s.addShape(pres.shapes.LINE, { x: cx(i), y: Math.min(ay, by), w: gw, h: Math.abs(ay - by), flipV: by < ay, line: { color: col, width: 3.5, dashType: dash }, objectName: nm }); } };
    seg(sas, AMBER, "dash", "Garis sasaran");
    seg(pen, NAVY, "solid", "Garis pencapaian");
    yrs.forEach((y, i) => {
      const hot = i === 3;
      s.addShape(pres.shapes.OVAL, { x: cx(i) - 0.09, y: Yp(sas[i]) - 0.09, w: 0.18, h: 0.18, fill: { color: WHITE }, line: { color: AMBER, width: 3 }, objectName: "Titik sasaran " + y });
      s.addShape(pres.shapes.OVAL, { x: cx(i) - 0.1, y: Yp(pen[i]) - 0.1, w: 0.2, h: 0.2, fill: { color: hot ? RED : NAVY }, line: { color: WHITE, width: 2 }, objectName: "Titik pencapaian " + y });
      T(s, penL[i], cx(i) - 0.9, Yp(pen[i]) - 0.52, 1.8, 0.4, { fontSize: 20, bold: true, color: hot ? RED : NAVY, align: "center", valign: "middle" });
      T(s, sasL[i], cx(i) - 0.9, Yp(sas[i]) + 0.14, 1.8, 0.34, { fontSize: 16, bold: true, color: "B07A00", align: "center", valign: "middle" });
      T(s, y, cx(i) - 1, base + 0.1, 2, 0.4, { fontSize: 20, bold: true, align: "center", valign: "middle" });
    });
    RR(s, cx(3) - 1.15, Yp(pen[3]) - 1.02, 2.3, 0.36, { fill: { color: RED }, objectName: "Penanda sasaran pencapaian" });
    T(s, "SASARAN PENCAPAIAN", cx(3) - 1.15, Yp(pen[3]) - 1.02, 2.3, 0.36, { fontSize: 12, bold: true, color: WHITE, align: "center", valign: "middle", charSpacing: 1 });
    // legenda
    s.addShape(pres.shapes.LINE, { x: 1.4, y: 2.52, w: 0.5, h: 0, line: { color: NAVY, width: 3.5 } });
    T(s, "Pencapaian", 2.0, 2.37, 1.6, 0.3, { fontSize: 14, bold: true, valign: "middle" });
    s.addShape(pres.shapes.LINE, { x: 3.7, y: 2.52, w: 0.5, h: 0, line: { color: AMBER, width: 3.5, dashType: "dash" } });
    T(s, "Sasaran", 4.3, 2.37, 1.6, 0.3, { fontSize: 14, bold: true, valign: "middle" });
    T(s, "Paksi menegak bermula pada RM330 juta", 1.3, 6.78, 6, 0.25, { fontSize: 11, italic: true, color: GREY });
  }

  // =================== SLIDE 11 – BELANJAWAN HERO ===================
  {
    const s = widen(pres.addSlide({ masterName: "GELAP" }));
    s.addNotes("Sumber: dokumen. 30 Tekad di bawah lima teras Belanjawan Johor 2027 yang berkaitan pembangunan agama Islam, kebajikan masyarakat, pendidikan dan pembangunan ekonomi Islam. Keseluruhan peruntukan: RM620.615 juta.");
    RR(s, 0.7, 0.6, 4.2, 0.42, { fill: { color: RED }, objectName: "Bahagian B" });
    T(s, "BAHAGIAN B  ·  ULASAN BELANJAWAN", 0.7, 0.6, 4.2, 0.42, { fontSize: 12, bold: true, color: WHITE, align: "center", valign: "middle", charSpacing: 1 });
    T(s, "BELANJAWAN 2027:\nKomitmen Memperkasa Syiar Islam dan Kesejahteraan Rakyat", 0.7, 1.25, 8.6, 1.7, { fontSize: 32, bold: true, color: WHITE, valign: "top" });
    T(s, "RM620.615 juta", 0.7, 3.15, 8.6, 1.3, { fontSize: 68, bold: true, color: WHITE, valign: "middle" });
    T(s, [{ text: "keseluruhan peruntukan bagi ", options: {} }, { text: "30 Tekad", options: { bold: true, color: "FFB3B8" } }, { text: " di bawah ", options: {} }, { text: "lima teras", options: { bold: true, color: "FFB3B8" } }, { text: " Belanjawan Johor 2027", options: {} }], 0.7, 4.5, 8.6, 0.5, { fontSize: 18, color: "D5D9F5" });
    const f = [["FaMosque", "Masjid\n& surau"], ["FaBookOpen", "Pendidikan\nIslam"], ["FaStore", "Ekonomi\nIslam & halal"], ["FaHandHoldingHeart", "Kebajikan\n& asnaf"]];
    f.forEach(([ic, t], i) => {
      const x = 0.7 + i * 2.2;
      hex(s, x, 5.25, 0.7, ic, i === 3 ? RED : "3D52C4", t);
      T(s, t, x + 0.78, 5.25, 1.35, 0.7, { fontSize: 12, bold: true, color: WHITE, valign: "middle" });
    });
    RR(s, 2.9, 6.55, 4.2, 0.72, { fill: { color: WHITE }, objectName: "Logo" });
    s.addImage({ path: A("logo_belanjawan.png"), x: 3.15, y: 6.66, w: 1.04, h: 0.5 });
    s.addImage({ path: A("logo_johor.png"), x: 4.65, y: 6.66, w: 0.63, h: 0.5 });
    s.addImage({ path: A("logo_maju.png"), x: 5.7, y: 6.66, w: 0.43, h: 0.5 });
  }

  // =================== SLIDE TERAS (5 teras, poster Tekad) ===================
  {
    const TERAS = [
      { no: "01", name: "Tadbir Urus Kerajaan", items: [
        [18, "3036", "Platform Digital Halal Bersepadu Johor", "RM200 ribu", 0.2],
        [30, "3038", "Program Semarak Subuh Johor 2027", "RM3 juta", 3],
        [31, "3040", "Program Semarak Maghrib & Isyak", "RM6 juta", 6],
        [34, "3042", "Bantuan One-Off Bilik Guru", "RM8.9 juta", 8.9],
        [36, "3044", "Bantuan Badan Kebajikan Sekolah Agama", "RM2 juta", 2],
        [37, "3046", "Bantuan Pengurusan Tahfiz", "RM3.1 juta", 3.1]] },
      { no: "02", name: "Pembangunan Ekonomi", items: [
        [18, "muzium", "Transformasi Muzium dan Galeri Warisan Johor", "RM2.7 juta", 2.7],
        [46, "3048", "Program Rintis Pemacu Ekonomi Wakaf Johor", "RM1 juta", 1],
        [47, "3050", "Perluasan Program Insentif Halal (Usahawan Medan Niaga PBT)", "RM200 ribu", 0.2]] },
      { no: "03", name: "Jaringan Keselamatan Sosial", items: [
        [2, "3052", "Program Infaq Jumaat Johor", "RM27 juta", 27],
        [9, "3054", "BKJ Pengawal Keselamatan & Pekerja Pembersihan", "RM3.2 juta", 3.2],
        [21, "3025", "BKJ Penggerak Syiar Islam", "RM24.8 juta", 24.8],
        [27, "3026", "Bantuan Sara Hidup Bulanan", "RM111.7 juta", 111.7],
        [28, "3027", "Dapur Kasih Johor & Belanja Dapur Asnaf", "RM9 juta", 9],
        [29, "3028", "Bantuan Hari Raya Keluarga Asnaf", "RM20 juta", 20],
        [30, "3029", "Gerobok Rezeki Johor", "RM3.2 juta", 3.2],
        [31, "3030", "Bantuan Perubatan Bulanan Asnaf", "RM107 juta", 107],
        [32, "3031", "Bantuan Sewa Rumah Asnaf", "RM1 juta", 1],
        [33, "3032", "Bantuan Peningkatan Ekonomi Asnaf", "RM1.2 juta", 1.2],
        [34, "3033", "Bantuan Perlindungan Takaful Khairat", "RM500 ribu", 0.5],
        [45, "3034", "Program Bina Baharu & Baik Pulih Rumah Asnaf", "RM10.6 juta", 10.6]] },
      { no: "04", name: "Kemudahan dan Keperluan Asas", items: [
        [27, "3035", "Pembinaan 10 Sekolah Agama Kerajaan Johor Fasa 7", "RM191 juta", 191],
        [28, "3037", "Baik Pulih & Naik Taraf Sekolah Agama Kerajaan", "RM14 juta", 14],
        [29, "3039", "Menaik Taraf Tanah Perkuburan Islam", "RM5 juta", 5],
        [30, "3041", "Menaik Taraf Masjid-Masjid Kerajaan", "RM12 juta", 12]] },
      { no: "06", name: "Orang Muda Johor", items: [
        [25, "3043", "Program Back to School", "RM16.8 juta", 16.8],
        [26, "3045", "Bantuan Sokongan Pendidikan Anak Asnaf", "RM27.8 juta", 27.8],
        [29, "3047", "Penyediaan Makan Tengah Hari Pelajar SPM 2027", "RM3 juta", 3],
        [37, "3051", "Insentif Galakan Menghafaz Al-Quran (ISBAT)", "RM5.9 juta", 5.9],
        [38, "3053", "Insentif Pengukuhan Tadika Agama Johor (TAJ)", "RM615 ribu", 0.615]] },
    ];
    const fmtM = (v) => "RM" + Number(v.toFixed(3)).toString() + " juta";
    const grand = TERAS.reduce((a, z) => a + z.items.reduce((b, i) => b + i[4], 0), 0);
    console.log("Jumlah semua poster (juta):", Number(grand.toFixed(3)), "bilangan:", TERAS.reduce((a, z) => a + z.items.length, 0));
    TERAS.forEach((z) => {
      const total = z.items.reduce((a, i) => a + i[4], 0);
      const parts = []; for (let i = 0; i < z.items.length; i += 6) parts.push(z.items.slice(i, i + 6));
      parts.forEach((its, pi) => {
        const s = pres.addSlide({ masterName: "KANDUNGAN" });
        s.addNotes("Sumber: poster Tekad Belanjawan Johor 2027 (folder Drive). Teras " + z.no + ": " + z.name + ". Jumlah peruntukan teras ialah hasil tambah jumlah pada poster bagi " + z.items.length + " Tekad = " + fmtM(total) + " (dikira, bukan angka rasmi dalam dokumen penggulungan). Jumlah semua poster = RM" + Number(grand.toFixed(3)) + " juta, berbanding RM620.615 juta dalam dokumen: sila sahkan.");
        const pw = 0.45 + ("TERAS " + z.no).length * 0.14;
        R(s, 0.5, 0.42, pw, 0.38, { fill: { color: NAVY }, objectName: "Pil teras" });
        T(s, "TERAS " + z.no, 0.68, 0.42, pw - 0.2, 0.38, { fontSize: 12, bold: true, color: WHITE, valign: "middle", charSpacing: 1 });
        if (parts.length > 1) {
          R(s, 0.5 + pw + 0.1, 0.42, 1.9, 0.38, { fill: { color: RED }, objectName: "Bahagian" });
          T(s, "BAHAGIAN " + (pi + 1) + " / " + parts.length, 0.5 + pw + 0.1, 0.42, 1.9, 0.38, { fontSize: 12, bold: true, color: WHITE, align: "center", valign: "middle", charSpacing: 1 });
        }
        T(s, z.name, 0.5, 0.88, 12.3, 0.97, { fontSize: 30, bold: true, color: NAVY, valign: "bottom" });
        T(s, "Tekad Belanjawan Johor 2027 · " + z.items.length + " Tekad dalam teras ini", 0.5, 1.88, 12.3, 0.32, { fontSize: 15, color: GREY });
        // hero jumlah
        RR(s, 0.5, 2.35, 4.95, 1.55, { fill: { color: NAVY }, shadow: sh(), objectName: "Jumlah teras" });
        T(s, "JUMLAH PERUNTUKAN TERAS " + z.no, 0.7, 2.45, 4.6, 0.28, { fontSize: 12, bold: true, color: "FFB3B8", charSpacing: 1 });
        T(s, fmtM(total), 0.7, 2.75, 4.6, 0.8, { fontSize: 42, bold: true, color: WHITE, valign: "middle" });
        T(s, z.items.length + " Tekad" + (parts.length > 1 ? " · Tekad " + String(its[0][0]).padStart(2, "0") + " hingga " + String(its[its.length - 1][0]).padStart(2, "0") + " pada slaid ini" : ""), 0.7, 3.5, 4.6, 0.3, { fontSize: 14, color: "D5D9F5" });
        // senarai
        const rh = Math.min(0.5, 2.8 / its.length);
        its.forEach(([tk, key, nm, amt], i) => {
          const y = 4.05 + i * rh;
          T(s, "T" + String(tk).padStart(2, "0"), 0.5, y, 0.55, rh, { fontSize: 13, bold: true, color: RED, valign: "middle" });
          T(s, nm, 1.08, y, 3.0, rh, { fontSize: 13, color: INK, valign: "middle" });
          T(s, amt, 4.1, y, 1.35, rh, { fontSize: 13, bold: true, color: NAVY, align: "right", valign: "middle" });
          if (i < its.length - 1) s.addShape(pres.shapes.LINE, { x: 0.5, y: y + rh, w: 4.95, h: 0, line: { color: LINE, width: 0.75 } });
        });
        // grid poster
        const AX = 5.75, AW = 7.08, AY = 2.35, AH = 4.5, g = 0.14, n = its.length;
        const cols = n <= 3 ? n : (n === 4 ? 2 : 3), rows = Math.ceil(n / cols);
        const size = Math.min(2.2, (AW - g * (cols - 1)) / cols, (AH - g * (rows - 1)) / rows);
        const gridH = rows * size + (rows - 1) * g;
        its.forEach(([tk, key, nm], i) => {
          const r = Math.floor(i / cols), c = i % cols, inRow = (r === rows - 1) ? (n - r * cols) : cols;
          const rowW = inRow * size + (inRow - 1) * g;
          const x = AX + (AW - rowW) / 2 + c * (size + g), y = AY + (AH - gridH) / 2 + r * (size + g);
          RR(s, x - 0.04, y - 0.04, size + 0.08, size + 0.08, { fill: { color: WHITE }, line: { color: MID, width: 1 }, shadow: sh(), objectName: "RUANG GAMBAR: poster Tekad " + tk });
          s.addImage({ path: path.join(__dirname, "assets", "posters", key + ".jpg"), x, y, w: size, h: size, altText: "Poster Tekad " + tk + ": " + nm });
        });
      });
    });
  }

  // =================== AYAT AL-QURAN 9:18 ===================
  {
    const s = pres.addSlide({ masterName: "GELAP" });
    const verse = "إِنَّمَا يَعْمُرُ مَسَٰجِدَ ٱللَّهِ مَنْ ءَامَنَ بِٱللَّهِ وَٱلْيَوْمِ ٱلْـَٔاخِرِ وَأَقَامَ ٱلصَّلَوٰةَ وَءَاتَى ٱلزَّكَوٰةَ وَلَمْ يَخْشَ إِلَّا ٱللَّهَ ۖ فَعَسَىٰٓ أُو۟لَٰٓئِكَ أَن يَكُونُوا۟ مِنَ ٱلْمُهْتَدِينَ";
    s.addNotes("Surah at-Taubah, ayat 18 (rasm Uthmani): " + verse + "\\nTerjemahan: seperti dalam teks penggulungan (bahagian jawapan pegawai masjid dan surau). Ayat dipaparkan sebagai gambar (fon Amiri Quran) supaya tanda baca kekal di semua komputer; sila semak dengan mushaf sebelum paparan.");
    RR(s, 0.7, 0.55, 3.6, 0.42, { fill: { color: RED }, objectName: "Penanda ayat" });
    T(s, "SURAH AT-TAUBAH  ·  AYAT 18", 0.7, 0.55, 3.6, 0.42, { fontSize: 12, bold: true, color: WHITE, align: "center", valign: "middle", charSpacing: 1 });
    s.addImage({ path: A("ayat_9_18.png"), x: 0.87, y: 1.2, w: 11.6, h: 11.6 * 427 / 2400, altText: "Surah at-Taubah ayat 18: " + verse });
    T(s, "Maksudnya: “Sesungguhnya yang memakmurkan masjid-masjid Allah hanyalah orang yang beriman kepada Allah dan Hari Akhirat, mendirikan solat, menunaikan zakat dan tidak takut melainkan kepada Allah. Maka mudah-mudahan mereka itu termasuk dalam golongan yang mendapat petunjuk.”", 1.3, 3.95, 10.73, 1.7, { fontSize: 22, color: WHITE, align: "center", valign: "middle" });
    T(s, "(Surah at-Taubah, 9:18)", 1.3, 5.7, 10.73, 0.4, { fontSize: 16, bold: true, color: "FFB3B8", align: "center", valign: "middle" });
    RR(s, 3.87, 6.5, 5.6, 0.72, { fill: { color: WHITE }, objectName: "Logo" });
    s.addImage({ path: A("logo_belanjawan.png"), x: 5.3 - 0.52, y: 6.61, w: 1.04, h: 0.5 });
    s.addImage({ path: A("logo_johor.png"), x: 6.667 - 0.315, y: 6.61, w: 0.63, h: 0.5 });
    s.addImage({ path: A("logo_maju.png"), x: 8.03 - 0.215, y: 6.61, w: 0.43, h: 0.5 });
  }

  // =================== ULASAN BELANJAWAN (5 slaid dengan poster Tekad) ===================
  {
    const PP = (k) => path.join(__dirname, "assets", "posters", k + ".jpg");
    const poster = (s, key, x, y, sz, alt) => {
      RR(s, x - 0.04, y - 0.04, sz + 0.08, sz + 0.08, { fill: { color: WHITE }, line: { color: MID, width: 1 }, shadow: sh(), objectName: "RUANG GAMBAR: poster " + alt });
      s.addImage({ path: PP(key), x, y, w: sz, h: sz, altText: "Poster Tekad: " + alt });
    };
    const head = (s, pill, title, sub) => {
      const pw = 0.45 + pill.length * 0.128;
      R(s, 0.5, 0.42, pw, 0.38, { fill: { color: NAVY }, objectName: "Pil" });
      T(s, pill, 0.68, 0.42, pw - 0.2, 0.38, { fontSize: 12, bold: true, color: WHITE, valign: "middle", charSpacing: 1 });
      T(s, title, 0.5, 0.88, 12.3, 0.97, { fontSize: 30, bold: true, color: NAVY, valign: "bottom" });
      T(s, sub, 0.5, 1.88, 12.3, 0.32, { fontSize: 15, color: GREY });
    };
    const mk = (notes) => { const s = pres.addSlide({ masterName: "KANDUNGAN" }); s.addNotes(notes); return s; };

    // ---- PERTAMA: masjid & surau
    {
      const s = mk("Sumber: teks penggulungan; poster Tekad dari folder Drive. Infaq Jumaat RM27 juta (538 masjid); Semarak Subuh RM3 juta (56 DUN); Semarak Maghrib dan Isyak RM6 juta + Semarak Puasa Sunat setiap Khamis; Gerobok Rezeki RM3.2 juta.");
      head(s, "ULASAN BELANJAWAN 2027  ·  PERTAMA", "Memperkukuh Pengimarahan Masjid dan Surau", "Masjid sebagai pusat penyatuan ummah, kebajikan dan pembangunan masyarakat");
      const c = [["FaDonate", "RM27 juta", "Infaq Jumaat Johor", "melalui 538 buah masjid", "3052"], ["FaSun", "RM3 juta", "Semarak Subuh Johor 2027", "di seluruh 56 kawasan DUN", "3038"],
        ["FaMoon", "RM6 juta", "Semarak Maghrib dan Isyak", "+ Semarak Puasa Sunat setiap Khamis", "3040"], ["FaGift", "RM3.2 juta", "Gerobok Rezeki Johor", "", "3029"]];
      c.forEach(([ic, a, n, d, k], i) => {
        const x = 0.5 + (i % 2) * 3.8, y = 2.4 + Math.floor(i / 2) * 2.25;
        card(s, x, y, 3.65, 2.15);
        hex(s, x + 0.2, y + 0.12, 0.52, ic, i === 0 ? RED : NAVY, n);
        T(s, a, x + 0.2, y + 0.72, 3.3, 0.5, { fontSize: 28, bold: true, color: NAVY, valign: "middle" });
        T(s, n, x + 0.2, y + 1.25, 3.3, 0.4, { fontSize: 15, bold: true });
        if (d) T(s, d, x + 0.2, y + 1.68, 3.3, 0.4, { fontSize: 13, color: GREY });
        poster(s, k, 8.45 + (i % 2) * 2.25, 2.4 + Math.floor(i / 2) * 2.25, 2.15, n);
      });
    }
    // ---- KEDUA: pendidikan
    {
      const s = mk("Sumber: teks penggulungan; poster Tekad dari folder Drive. RM191 juta (10 SAKJ Fasa 7); RM14 juta; RM3.1 juta; RM2 juta; RM615,000; RM5.9 juta; RM2.89 juta bilik guru (5,000+ guru, 578 SAKJ). Poster bilik guru dalam folder (RM8.9 juta, 48,000 guru) tidak dimasukkan kerana angkanya berbeza daripada teks.");
      head(s, "ULASAN BELANJAWAN 2027  ·  KEDUA", "Memperkasa Pendidikan Islam dan Institusi Agama", "Bukan sekadar bangunan: pengurusan, kebajikan guru, kemudahan dan modal insan");
      RR(s, 0.5, 2.35, 6.0, 1.75, { fill: { color: NAVY }, shadow: sh(), objectName: "Hero RM191 juta" });
      T(s, "RM191 juta", 0.75, 2.42, 5.6, 0.95, { fontSize: 54, bold: true, color: WHITE, valign: "middle" });
      T(s, "Pembinaan 10 buah SAKJ Fasa 7", 0.75, 3.37, 5.6, 0.35, { fontSize: 18, bold: true, color: WHITE });
      RR(s, 0.75, 3.75, 4.0, 0.28, { fill: { color: RED } });
      T(s, "9 SA baharu  ·  1 SA bangunan tambahan", 0.75, 3.75, 4.0, 0.28, { fontSize: 12, bold: true, color: WHITE, align: "center", valign: "middle" });
      const g = [["RM14 juta", "Baik pulih dan naik taraf SAKJ"], ["RM3.1 juta", "Bantuan pengurusan pusat tahfiz"], ["RM2 juta", "Bantuan badan kebajikan sekolah agama"],
        ["RM615,000", "Kemudahan Tadika Agama Johor"], ["RM5.9 juta", "Insentif Galakan Menghafaz Al-Quran (ISBAT)"], ["RM2.89 juta", "Bantuan one-off bilik guru: 5,000+ guru, 578 SAKJ"]];
      g.forEach(([a, l], i) => {
        const x = 0.5 + (i % 2) * 3.05, y = 4.25 + Math.floor(i / 2) * 0.86;
        card(s, x, y, 2.95, 0.78, { fill: { color: i === 5 ? TINT : WHITE } });
        T(s, a, x + 0.15, y + 0.03, 2.7, 0.34, { fontSize: 20, bold: true, color: NAVY, valign: "middle" });
        T(s, l, x + 0.15, y + 0.36, 2.7, 0.4, { fontSize: 12, color: INK });
      });
      ["3035", "3037", "3046", "3044", "3053", "3051"].forEach((k, i) => {
        const names = ["SAKJ Fasa 7", "Baik pulih SAKJ", "Pusat tahfiz", "Badan kebajikan sekolah agama", "Tadika Agama Johor", "ISBAT"];
        poster(s, k, 6.78 + (i % 3) * 2.03, 2.62 + Math.floor(i / 3) * 2.03, 1.93, names[i]);
      });
    }
    // ---- KETIGA: halal & wakaf
    {
      const s = mk("Sumber: teks penggulungan; poster Tekad dari folder Drive. RM200,000 Platform Digital Halal Bersepadu Johor; RM200,000 perluasan Program Insentif Halal usahawan medan niaga PBT; RM1 juta Program Rintis Pemacu Ekonomi Wakaf Johor; RM1.2 juta Bantuan Peningkatan Ekonomi Asnaf.");
      head(s, "ULASAN BELANJAWAN 2027  ·  KETIGA", "Memperkasa Ekonomi Islam dan Industri Halal", "Dua tonggak: ekonomi halal, serta ekonomi wakaf dan pembangunan asnaf");
      const P = [
        [0.5, NAVY, "1  EKONOMI HALAL", [["RM200,000", "Platform Digital Halal Bersepadu Johor", "Selaras pensijilan, permohonan, pemantauan", "3036"], ["RM200,000", "Insentif Halal usahawan medan niaga PBT", "Bimbingan, dokumentasi dan insentif", "3050"]]],
        [6.78, RED, "2  EKONOMI WAKAF & ASNAF", [["RM1 juta", "Program Rintis Pemacu Ekonomi Wakaf Johor", "Wakaf produktif, manfaat berterusan", "3048"], ["RM1.2 juta", "Bantuan Peningkatan Ekonomi Asnaf", "Dibantu, diperkasa, berdikari", "3032"]]],
      ];
      P.forEach(([x, col, h, cs]) => {
        RR(s, x, 2.35, 6.05, 0.5, { fill: { color: col }, objectName: h });
        T(s, h, x + 0.2, 2.35, 5.6, 0.5, { fontSize: 15, bold: true, color: WHITE, valign: "middle", charSpacing: 1 });
        cs.forEach(([a, n, d, k], i) => {
          const y = 2.98 + i * 1.95;
          card(s, x, y, 4.05, 1.85);
          T(s, a, x + 0.2, y + 0.12, 3.6, 0.5, { fontSize: 28, bold: true, color: col, valign: "middle" });
          T(s, n, x + 0.2, y + 0.68, 3.65, 0.55, { fontSize: 15, bold: true });
          T(s, d, x + 0.2, y + 1.3, 3.65, 0.4, { fontSize: 12, color: GREY });
          poster(s, k, x + 4.2, y, 1.85, n);
        });
      });
    }
    // ---- KEEMPAT (a): sara hidup, makanan, perubatan
    {
      const s = mk("Sumber: teks penggulungan; poster Tekad dari folder Drive. RM111.7 juta Bantuan Sara Hidup Bulanan (RM200–RM800; 26,200 KIR); RM9 juta Dapur Kasih Johor dan Belanja Dapur Asnaf; RM20 juta Bantuan Hari Raya Keluarga Asnaf; RM107 juta Bantuan Perubatan Bulanan Asnaf (hemodialisis sehingga RM2,980; rawatan jantung one-off sehingga RM20,000).");
      head(s, "ULASAN BELANJAWAN 2027  ·  KEEMPAT", "Memperkukuh Kebajikan dan Kesejahteraan Asnaf", "Sara hidup, makanan dan perubatan · tiada golongan yang tercicir");
      RR(s, 0.5, 2.35, 4.4, 2.35, { fill: { color: NAVY }, shadow: sh(), objectName: "Hero sara hidup" });
      T(s, "SARA HIDUP BULANAN", 0.72, 2.47, 4.0, 0.25, { fontSize: 12, bold: true, color: "FFB3B8", charSpacing: 2 });
      T(s, "RM111.7 juta", 0.72, 2.8, 4.0, 0.8, { fontSize: 40, bold: true, color: WHITE, valign: "middle" });
      T(s, "RM200 hingga RM800 sebulan", 0.72, 3.7, 4.0, 0.3, { fontSize: 17, bold: true, color: WHITE });
      T(s, "dijangka manfaatkan 26,200 Ketua Isi Rumah miskin dan asnaf", 0.72, 4.05, 4.0, 0.55, { fontSize: 13, color: "D5D9F5" });
      [["RM9 juta", "Dapur Kasih Johor dan Belanja Dapur Asnaf"], ["RM20 juta", "Bantuan Hari Raya Keluarga Asnaf"]].forEach(([a, l], i) => {
        const x = 0.5 + i * 2.25;
        card(s, x, 4.85, 2.15, 2.0);
        T(s, a, x + 0.15, 4.95, 1.9, 0.5, { fontSize: 26, bold: true, color: NAVY, valign: "middle" });
        T(s, l, x + 0.15, 5.5, 1.9, 1.3, { fontSize: 14 });
      });
      RR(s, 5.05, 2.35, 3.2, 1.65, { fill: { color: RED }, shadow: sh(), objectName: "Hero perubatan" });
      T(s, "PERUBATAN", 5.25, 2.45, 2.8, 0.25, { fontSize: 12, bold: true, color: "FFD3D6", charSpacing: 2 });
      T(s, "RM107 juta", 5.25, 2.75, 2.8, 0.65, { fontSize: 34, bold: true, color: WHITE, valign: "middle" });
      T(s, "Bantuan Perubatan Bulanan Asnaf", 5.25, 3.45, 2.8, 0.5, { fontSize: 14, bold: true, color: WHITE });
      [["RM2,980", "sehingga, bantuan rawatan hemodialisis"], ["RM20,000", "sehingga, bantuan one-off rawatan jantung"]].forEach(([a, l], i) => {
        const y = 4.15 + i * 1.4;
        card(s, 5.05, y, 3.2, 1.3);
        T(s, a, 5.25, y + 0.08, 2.8, 0.5, { fontSize: 28, bold: true, color: RED, valign: "middle" });
        T(s, l, 5.25, y + 0.62, 2.8, 0.62, { fontSize: 14 });
      });
      ["3026", "3027", "3028", "3030"].forEach((k, i) => {
        const nm = ["Bantuan Sara Hidup Bulanan", "Dapur Kasih Johor", "Bantuan Hari Raya Asnaf", "Bantuan Perubatan Bulanan"][i];
        poster(s, k, 8.5 + (i % 2) * 2.25, 2.4 + Math.floor(i / 2) * 2.25, 2.15, nm);
      });
    }
    // ---- KEEMPAT (b): perumahan, perlindungan, pemerkasaan
    {
      const s = mk("Sumber: teks penggulungan; poster Tekad dari folder Drive. RM10.6 juta Bina Baharu dan Baik Pulih Rumah Asnaf; RM1 juta Bantuan Sewa Rumah Asnaf; RM500,000 Bantuan Perlindungan Takaful Khairat (26,000 penerima); RM1.2 juta Bantuan Peningkatan Ekonomi Asnaf.");
      head(s, "ULASAN BELANJAWAN 2027  ·  KEEMPAT", "Memperkukuh Kebajikan dan Kesejahteraan Asnaf", "Perumahan, perlindungan dan pemerkasaan · asnaf diperkasakan supaya mampu berdikari");
      const c = [["FaHome", "PERUMAHAN", "RM10.6 juta", "Bina Baharu dan Baik Pulih Rumah Asnaf", "", "3034"], ["FaHome", "PERUMAHAN", "RM1 juta", "Bantuan Sewa Rumah Asnaf", "", "3031"],
        ["FaShieldAlt", "PERLINDUNGAN", "RM500,000", "Bantuan Perlindungan Takaful Khairat", "26,000 penerima asnaf dijangka mendapat manfaat", "3033"], ["FaSeedling", "PEMERKASAAN EKONOMI", "RM1.2 juta", "Bantuan Peningkatan Ekonomi Asnaf", "", "3032"]];
      c.forEach(([ic, tag, a, n, d, k], i) => {
        const col = i % 2, row = Math.floor(i / 2);
        poster(s, k, 0.5 + col * 2.25, 2.4 + row * 2.25, 2.15, n);
        const x = 5.15 + col * 3.9, y = 2.4 + row * 2.25;
        card(s, x, y, 3.8, 2.15, { fill: { color: i === 2 ? TINT : WHITE } });
        hex(s, x + 0.2, y + 0.12, 0.5, ic, i < 2 ? NAVY : RED, tag);
        T(s, tag, x + 0.85, y + 0.12, 2.8, 0.5, { fontSize: 12, bold: true, color: RED, valign: "middle", charSpacing: 1 });
        T(s, a, x + 0.2, y + 0.72, 3.4, 0.5, { fontSize: 28, bold: true, color: NAVY, valign: "middle" });
        T(s, n, x + 0.2, y + 1.25, 3.4, 0.5, { fontSize: 15, bold: true });
        if (d) T(s, d, x + 0.2, y + 1.72, 3.4, 0.35, { fontSize: 12, color: GREY });
      });
    }
  }

  // =================== SLIDE 17 – PENUTUP ===================
  {
    const s = widen(pres.addSlide({ masterName: "GELAP" }));
    s.addNotes("Sumber: dokumen. Penutup: masjid terus diimarahkan, sekolah agama terus diperkasakan, kebajikan asnaf terus dibela, institusi Islam terus dihormati; pelaksanaan menyeluruh di 56 kawasan DUN; pemantauan, keberkesanan penyaluran bantuan, ketelusan dan integriti. Tema Belanjawan: Johor Maju, Rakyat Sejahtera.");
    T(s, "JOHOR MAJU, RAKYAT SEJAHTERA", 0.7, 0.65, 8.6, 0.3, { fontSize: 14, bold: true, color: "FFB3B8", charSpacing: 3 });
    T(s, "Komitmen Membangunkan Agenda Agama Johor", 0.7, 1.05, 9.2, 1.3, { fontSize: 34, bold: true, color: WHITE, valign: "top" });
    const m = [["FaMosque", "Masjid terus diimarahkan"], ["FaSchool", "Sekolah agama terus diperkasakan"], ["FaHandHoldingHeart", "Kebajikan asnaf terus dibela"], ["FaLandmark", "Institusi Islam terus dihormati"]];
    m.forEach(([ic, t], i) => {
      const x = 0.7 + (i % 2) * 4.4, y = 2.6 + Math.floor(i / 2) * 1.15;
      hex(s, x, y, 0.85, ic, i % 3 === 0 ? RED : "3D52C4", t);
      T(s, t, x + 1.0, y, 3.2, 0.85, { fontSize: 18, bold: true, color: WHITE, valign: "middle" });
    });
    RR(s, 0.7, 5.05, 8.6, 1.05, { fill: { color: WHITE, transparency: 90 }, line: { color: "8E96C9", width: 1 }, objectName: "Pelaksanaan" });
    T(s, "56", 0.9, 5.05, 1.4, 1.05, { fontSize: 54, bold: true, color: WHITE, valign: "middle" });
    T(s, "kawasan DUN: pelaksanaan inisiatif secara menyeluruh", 2.3, 5.05, 2.6, 1.05, { fontSize: 15, bold: true, color: WHITE, valign: "middle" });
    ["Pemantauan", "Keberkesanan bantuan", "Ketelusan", "Integriti"].forEach((t, i) => {
      const y = 5.12 + Math.floor(i / 2) * 0.46, x = 5.05 + (i % 2) * 2.1;
      T(s, t, x, y, 2.05, 0.4, { fontSize: 13, bold: true, color: "D5D9F5", valign: "middle" });
      s.addImage({ data: icons.FaCheck, x: x - 0.22, y: y + 0.1, w: 0.18, h: 0.18, altText: "tanda" });
    });
    RR(s, 2.9, 6.5, 4.2, 0.72, { fill: { color: WHITE }, objectName: "Logo" });
    s.addImage({ path: A("logo_belanjawan.png"), x: 3.15, y: 6.61, w: 1.04, h: 0.5 });
    s.addImage({ path: A("logo_johor.png"), x: 4.65, y: 6.61, w: 0.63, h: 0.5 });
    s.addImage({ path: A("logo_maju.png"), x: 5.7, y: 6.61, w: 0.43, h: 0.5 });
  }

  // =================== TAKZIAH ===================
  {
    const s = pres.addSlide({ masterName: "TAKZIAH" });
    s.addNotes("Ucapan takziah. Laporan kematian Guru Takmir Daerah Segamat: Ustaz Hamdi bin Abdul Razak, No. IC 920228-03-5843. (No. IC tidak dipaparkan pada slaid atas sebab privasi.) Gambar ditukar kepada hitam putih. Khat Arab: Inna lillahi wa inna ilaihi raji'un, diambil daripada gambar contoh pengguna.");
    T(s, "AL-FATIHAH", 0.5, 0.3, 12.33, 0.45, { fontSize: 22, bold: true, color: WHITE, align: "center", valign: "middle", charSpacing: 4 });
    const aw = 5.4;
    s.addImage({ path: A("rujuk.png"), x: (13.333 - aw) / 2, y: 0.72, w: aw, h: aw * 398 / 1543, altText: "Inna lillahi wa inna ilaihi raji'un" });
    const d = 2.85;
    s.addImage({ path: A("takziah_foto.png"), x: (13.333 - d) / 2, y: 2.2, w: d, h: d, altText: "Gambar Ustaz Hamdi bin Abdul Razak (hitam putih)" });
    T(s, [{ text: "USTAZ HAMDI BIN ABDUL RAZAK", options: { fontSize: 30, bold: true } }, { text: "  (1992 - 2026)", options: { fontSize: 24, bold: true, color: "BDBDBD" } }], 0.5, 5.12, 12.33, 0.5, { fontSize: 30, color: WHITE, align: "center", valign: "middle" });
    s.addShape(pres.shapes.LINE, { x: 3.5, y: 5.7, w: 6.33, h: 0, line: { color: WHITE, width: 1 } });
    T(s, "GURU TAKMIR DAERAH SEGAMAT", 0.5, 5.78, 12.33, 0.32, { fontSize: 16, bold: true, color: "BDBDBD", align: "center", valign: "middle", charSpacing: 2 });
    T(s, "Semoga rohnya ditempatkan di kalangan\norang yang beriman & beramal soleh", 0.5, 6.25, 12.33, 0.8, { fontSize: 20, bold: true, color: WHITE, align: "center", valign: "top" });
  }

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("written", OUT);
})();
