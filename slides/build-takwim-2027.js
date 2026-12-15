const pptxgen = require('pptxgenjs');
const pres = new pptxgen();
pres.layout = 'LAYOUT_16x9'; // 10 x 5.625
pres.title = 'Perbincangan Penyelarasan Takwim 2027';
const NAVY = '0B1E6B', DEEP = 'E9EDF8', RED = 'E3202B', WHITE = 'FFFFFF', CARD = 'C9D3F5', MUTED = '3A4670';
const para = (o) => ({ line: { color: o.fill.color, width: 0 }, ...o });
const shadow = () => ({ type: 'outer', color: '000000', opacity: 0.3, blur: 10, offset: 3, angle: 90 });

// ---------- helpers ----------
const LOGO = require('path').join(__dirname, 'assets', 'logo-johor.png');
const addLogo = (slide) => slide.addImage({ path: LOGO, x: 8.45, y: 0.2, w: 1.11, h: 0.55, altText: 'Jata Negeri Johor dan logo Maju Johor' });
function frame(slide, title, noteText, bw = 7.6) {
  slide.background = { color: WHITE };
  slide.addShape(pres.shapes.PARALLELOGRAM, para({ x: 6.4, y: -0.9, w: 4.8, h: 1.9, fill: { color: DEEP } }));
  slide.addShape(pres.shapes.PARALLELOGRAM, para({ x: -1.2, y: 4.6, w: 5.2, h: 1.8, fill: { color: DEEP } }));
  slide.addShape(pres.shapes.PARALLELOGRAM, para({ x: 0.35, y: 0.25, w: 0.9, h: 0.3, fill: { color: RED } }));
  slide.addShape(pres.shapes.PARALLELOGRAM, para({ x: 1.05, y: 0.25, w: 0.45, h: 0.3, fill: { color: NAVY } }));
  slide.addShape(pres.shapes.PARALLELOGRAM, { x: 0.5, y: 0.75, w: bw, h: 0.95, fill: { color: RED }, line: { color: RED, width: 0 }, shadow: shadow() });
  slide.addText(title, { x: 1.1, y: 0.75, w: bw - 0.8, h: 0.95, fontFace: 'Arial', fontSize: 30, bold: true, color: WHITE, margin: 0, valign: 'middle', isTextBox: true });
  slide.addShape(pres.shapes.PARALLELOGRAM, para({ x: 8.55, y: 5.05, w: 0.6, h: 0.22, fill: { color: RED } }));
  slide.addShape(pres.shapes.PARALLELOGRAM, para({ x: 9.05, y: 5.05, w: 0.6, h: 0.22, fill: { color: NAVY } }));
  addLogo(slide);
  slide.addNotes(noteText);
}
function card(slide, x, y, w, h, label, items) {
  const cw = Math.max(2.4, label.length * 0.125 + 0.55);
  slide.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: WHITE }, line: { color: CARD, width: 1.25 } });
  slide.addShape(pres.shapes.PARALLELOGRAM, para({ x: x - 0.15, y: y - 0.17, w: cw, h: 0.4, fill: { color: NAVY } }));
  slide.addText(label, { x: x + 0.1, y: y - 0.17, w: cw - 0.3, h: 0.4, fontFace: 'Arial', fontSize: 14, bold: true, color: WHITE, margin: 0, valign: 'middle', isTextBox: true });
  const runs = [];
  items.forEach((it, i) => {
    const parts = typeof it === 'string' ? [{ text: it }] : it; // string, or array of runs (e.g. with highlight)
    parts.forEach((r, j) => runs.push({ text: r.text, options: { ...(r.options || {}), ...(j === 0 ? { bullet: { indent: 18 } } : {}), ...(j === parts.length - 1 && i < items.length - 1 ? { breakLine: true } : {}) } }));
  });
  slide.addText(runs,
    { x: x + 0.2, y: y + 0.32, w: w - 0.35, h: h - 0.4, fontFace: 'Arial', fontSize: 14, bold: true, color: NAVY, margin: 0, valign: 'top', paraSpaceAfter: 3, isTextBox: true });
}

// ---------- Slide 1: Tajuk ----------
const s = pres.addSlide();
s.background = { color: WHITE };
s.addShape(pres.shapes.PARALLELOGRAM, para({ x: -1.2, y: 3.9, w: 6.2, h: 2.2, fill: { color: DEEP } }));
s.addShape(pres.shapes.PARALLELOGRAM, para({ x: 6.4, y: -0.9, w: 4.8, h: 1.9, fill: { color: DEEP } }));
s.addShape(pres.shapes.PARALLELOGRAM, para({ x: 0.35, y: 0.35, w: 0.9, h: 0.3, fill: { color: RED } }));
s.addShape(pres.shapes.PARALLELOGRAM, para({ x: 1.05, y: 0.35, w: 0.45, h: 0.3, fill: { color: NAVY } }));
s.addShape(pres.shapes.PARALLELOGRAM, { x: 0.5, y: 1.0, w: 8.8, h: 2.6, fill: { color: RED }, line: { color: RED, width: 0 }, shadow: { type: 'outer', color: '000000', opacity: 0.35, blur: 12, offset: 4, angle: 90 } });
s.addText('PERBINCANGAN PENYELARASAN', { x: 1.5, y: 1.3, w: 7.0, h: 0.5, fontFace: 'Arial', fontSize: 22, bold: true, color: WHITE, charSpacing: 2, margin: 0, isTextBox: true });
s.addText('Takwim 2027', { x: 1.5, y: 1.85, w: 7.0, h: 1.4, fontFace: 'Arial', fontSize: 72, bold: true, color: WHITE, margin: 0, valign: 'middle', isTextBox: true });
s.addText('PROGRAM / AKTIVITI PENGERUSI', { x: 0.6, y: 3.75, w: 8.0, h: 0.4, fontFace: 'Arial', fontSize: 24, bold: true, color: NAVY, margin: 0, isTextBox: true });
s.addText('JAWATANKUASA HAL EHWAL AGAMA ISLAM', { x: 0.6, y: 4.15, w: 8.0, h: 0.4, fontFace: 'Arial', fontSize: 24, bold: true, color: NAVY, margin: 0, isTextBox: true });
s.addText('Negeri Johor', { x: 0.6, y: 4.6, w: 8.0, h: 0.5, fontFace: 'Arial', fontSize: 28, bold: true, color: RED, margin: 0, isTextBox: true });
s.addShape(pres.shapes.PARALLELOGRAM, para({ x: 8.55, y: 5.05, w: 0.6, h: 0.22, fill: { color: RED } }));
s.addShape(pres.shapes.PARALLELOGRAM, para({ x: 9.05, y: 5.05, w: 0.6, h: 0.22, fill: { color: NAVY } }));
addLogo(s);
s.addNotes('Slide 1: Tajuk. Perbincangan Penyelarasan Takwim 2027 Program / Aktiviti Pengerusi Jawatankuasa Hal Ehwal Agama Islam Negeri Johor.');

// ---------- Slide 2: Latar Belakang ----------
const s2 = pres.addSlide();
frame(s2, '2.0  LATAR BELAKANG', 'Slide 2: Latar belakang (Strategik dan berorientasikan perancangan).');
s2.addText('Perancangan program dan aktiviti tahun 2027 dirangka bagi memastikan setiap inisiatif berkaitan hal ehwal agama Islam Negeri Johor dapat dilaksanakan secara terancang, tersusun dan berimpak tinggi, selaras dengan aspirasi pembangunan serta kesejahteraan ummah di Negeri Johor.', { x: 0.6, y: 2.2, w: 8.8, h: 2.7, fontFace: 'Arial', fontSize: 22, bold: true, color: NAVY, margin: 0, valign: 'top', lineSpacingMultiple: 1.15, isTextBox: true });

// ---------- Slide 3: Penglibatan ----------
const s3 = pres.addSlide();
frame(s3, '3.0  PENGLIBATAN', 'Slide 3: Penglibatan agensi-agensi agama Islam Negeri Johor.');
const agensi = ['Majlis Agama Islam Negeri Johor', 'Jabatan Agama Islam Negeri Johor', 'Jabatan Mufti Negeri Johor', 'Jabatan Pendakwaan Syariah Negeri Johor', 'Jabatan Kehakiman Syariah Negeri Johor', 'Perbadanan Islam Negeri Johor'];
s3.addText(agensi.map((a, i) => ({ text: a, options: { bullet: { indent: 26 }, breakLine: i < agensi.length - 1 } })), { x: 0.7, y: 2.1, w: 8.6, h: 2.8, fontFace: 'Arial', fontSize: 22, bold: true, color: NAVY, margin: 0, valign: 'top', paraSpaceAfter: 7, isTextBox: true });

// ---------- Slide 4: Perancangan Program (1/2) ----------
const s4 = pres.addSlide();
frame(s4, [{ text: '4.0  PERANCANGAN PROGRAM', options: { breakLine: true } }, { text: '(CADANGAN)', options: { fontSize: 20 } }], 'Slide 4: Perancangan program (1/3): PMS, BPI, Dakwah, Halal.');
card(s4, 0.6, 2.15, 4.3, 1.3, 'BHG. PENGURUSAN MASJID & SURAU', ['Lawatan ke baik pulih masjid & surau', 'Lawatan ke tapak tanah perkuburan', 'Guru takmir yang adakan kelas']);
card(s4, 5.1, 2.15, 4.3, 1.3, 'BHG. PENDIDIKAN ISLAM', ['Sekolah agama di pulau dan darat', 'Program bersama ma’had tahfiz']);
card(s4, 0.6, 3.65, 4.3, 1.3, 'BHG. DAKWAH', ['Kelas agama', 'Orang Asli', 'Program dakwah']);
card(s4, 5.1, 3.65, 4.3, 1.3, 'BHG. PENGURUSAN HALAL', ['Lawatan premis halal', 'Pembersihan kapal']);

// ---------- Slide 5: Perancangan Program (2/3) ----------
const s4b = pres.addSlide();
frame(s4b, [{ text: '4.0  PERANCANGAN PROGRAM', options: { breakLine: true } }, { text: '(CADANGAN)', options: { fontSize: 20 } }], 'Slide 5: Perancangan program (2/3): Pembangunan Keluarga dan Penguatkuasaan.');
card(s4b, 0.6, 2.15, 8.8, 1.3, 'BHG. PEMBANGUNAN KELUARGA', ['Program bersama golongan yang kembali ke fitrah', 'Perjumpaan bersama ibu tunggal']);
card(s4b, 0.6, 3.7, 8.8, 1.3, 'BHG. PENGUATKUASAAN', ['Program pencegahan maksiat', 'Program tinjauan ke pasar malam bagi mengesan tabung kutipan derma yang diletakkan tanpa kelulusan']);

// ---------- Slide 6: Perancangan Program (3/3) ----------
const s5 = pres.addSlide();
frame(s5, [{ text: '4.0  PERANCANGAN PROGRAM', options: { breakLine: true } }, { text: '(CADANGAN)', options: { fontSize: 20 } }], 'Slide 6: Perancangan program (3/3): MAINJ, PIJ, Jabatan Mufti, dan nota.');
card(s5, 0.6, 2.1, 4.0, 1.45, 'MAINJ', ['Penerima bantuan perniagaan', 'Rumah transit', 'Rumah asnaf', 'Penerima-penerima bantuan']);
card(s5, 0.6, 3.8, 4.0, 0.8, 'JABATAN MUFTI', ['Penetapan arah kiblat']);
card(s5, 4.8, 2.1, 4.6, 2.5, 'PIJ', ['Lawatan ke sekolah yang terima bantuan “SPM” intervensi', 'Lawatan ke ladang-ladang PIJ', 'Lawatan untuk meninjau hartanah milik PIJ']);
s5.addText([
  { text: '*  YB Pengerusi mahu semua lawatan ini dilaksanakan secara menyeluruh.', options: { breakLine: true } },
  { text: '** Jika lawatan memerlukan bermalam, pertimbangan untuk bermalam akan diberikan (contohnya di tahfiz swasta dan sekolah menengah agama).' }
], { x: 0.6, y: 4.72, w: 7.8, h: 0.6, fontFace: 'Arial', fontSize: 11, bold: true, color: MUTED, margin: 0, valign: 'top', paraSpaceAfter: 2, isTextBox: true });

// ---------- Slide 6: Libat Urus ----------
const s6 = pres.addSlide();
frame(s6, 'LIBAT URUS', 'Slide 6: Sesi libat urus YB Exco Agama Islam Negeri Johor (sambungan perancangan program).');
card(s6, 0.6, 2.15, 5.3, 2.75, 'DI DALAM NEGERI', [
  [{ text: 'Program terdekat: Amanat Tahun Baharu YB Exco Agama Johor (penglibatan semua agensi di bawah portfolio Hal Ehwal Agama Islam Negeri Johor) \u2013 ' }, { text: 'cadangan tarikh 4 Januari 2027', options: { highlight: 'FFE600' } }],
  'Libat urus YB Exco ke daerah \u2013 2 kali sebulan',
  'Takwim sukan YB Exco bersama jabatan \u2013 2 bulan sekali']);
card(s6, 6.1, 2.15, 3.3, 2.75, 'DI LUAR NEGERI', [
  'Perancangan dan susunan program hendaklah dilaporkan oleh pihak MAINJ dan JAINJ',
  'Meneliti amalan terbaik pentadbiran negeri dilawati untuk penambahbaikan di Johor']);

// ---------- Slide 7: Tindakan Seterusnya ----------
const s7 = pres.addSlide();
frame(s7, '5.0  TINDAKAN SETERUSNYA', 'Slide 7: Permulaan program dan jadual mesyuarat pertama dan kedua.');
s7.addText([{ text: 'Program yang dicadangkan akan bermula pada ' }, { text: 'Januari 2027', options: { color: RED } }],
  { x: 0.6, y: 1.95, w: 8.8, h: 0.5, fontFace: 'Arial', fontSize: 20, bold: true, color: NAVY, margin: 0, valign: 'middle', isTextBox: true });
card(s7, 0.6, 2.95, 4.3, 1.4, 'MESYUARAT PERTAMA', ['Tarikh: 15 Disember 2026 (Selasa)', 'Masa: 2:30 petang', 'Platform: Google Meet (dalam talian)']);
card(s7, 5.1, 2.95, 4.3, 1.4, 'MESYUARAT KEDUA', ['Tarikh: 18 Disember 2026 (Jumaat)', 'Masa: 2:30 petang', 'Platform: Google Meet (dalam talian)']);
s7.addText('Penyusunan takwim beserta tarikh-tarikh pelaksanaan akan dimaklumkan semula pada mesyuarat kedua.',
  { x: 0.6, y: 4.5, w: 7.8, h: 0.6, fontFace: 'Arial', fontSize: 16, bold: true, color: NAVY, margin: 0, valign: 'top', isTextBox: true });

// ---------- Slides: Cadangan program negeri di DUN Semerah ----------
const semerah = [
  ['Program khas lesen motor', 'JPJ'],
  ['Program X-tif Johor (semarak subuh, aerobik, briskwalk, fun run)', 'Rakan Muda, Majlis Belia BP'],
  ['Subuh macam Jumaat peringkat DUN Semerah / Parlimen Parit Sulong (panggil Alif Satar & Azam Al-Kankari)', 'MAIJ, JAIJ & pejabat Exco Agama'],
  ['Program Jom Sambung Belajar untuk lepasan SPM 2026 (dicadangkan selepas keputusan SPM keluar; panggil semua IPT negeri & awam menyertai)', ''],
  ['Kaunter One-Stop Orang Semerah (OS-OS): himpunkan kaunter bergerak pejabat tanah (bayar cukai tanah), MPBP (bayar cukai pintu & saman parkir), Polis (saman trafik), JPJ (saman JPJ), TNB, Unifi, SAJ, MAIJ (zakat), Tabung Haji, ASB dan LHDN untuk memudahkan orang Semerah mengakses', ''],
  ['Jobs Orang Semerah: himpunkan semua syarikat yang ada peluang kerja kosong', 'penglibatan Jabatan Tenaga Kerja'],
  ['Musim buah: Fiesta Buah DUN Semerah (durian, manggis, rambutan, duku, jambu batu dan lain-lain)', 'usahasama Exco Pertanian, FAMA, Peladang'],
  ['Food Fest DUN Semerah: panggil semua pengusaha makanan & perusahaan makanan ringan (yang terakhir kita buat ialah Kenduri Rakyat)', ''],
  ['Karnival Jom Heboh', 'usahasama TV3'],
  ['Karnival Barisan Hadapan: panggil ATM, Polis, Kastam, APMM dan Marin untuk menunjuk aset. Boleh buat di Parit Simen dan bawa bot laju Polis, Kastam, APMM', ''],
  ['Program Ride, Clean, Solat: konvoi motor ke masjid yang kurang penjagaan, bersihkan kawasan masjid dan solat berjemaah. Boleh bawa skuad sukarelawan MAIJ bersama PBT', ''],
  ['Karnival Wow! Wau Johor: pertandingan wau cantik & menerbangkan wau. Setiap kampung menyertai, dengan hadiah disediakan', ''],
];
function semerahSlide(from, to, noteText) {
  const sl = pres.addSlide();
  frame(sl, [{ text: 'DUN SEMERAH', options: { breakLine: true } }, { text: 'CADANGAN PROGRAM NEGERI UNTUK DIBAWA', options: { fontSize: 20 } }], noteText, 8.2);
  const runs = [];
  for (let i = from; i < to; i++) {
    const [main, who] = semerah[i];
    const last = i === to - 1;
    const bl = last ? {} : { breakLine: true };
    const bullet = { type: 'number', numberStartAt: from + 1, indent: 30 };
    if (who) {
      runs.push({ text: main, options: { bold: true, color: NAVY, bullet } });
      runs.push({ text: ' \u2013 ' + who, options: { bold: false, color: RED, ...bl } });
    } else {
      runs.push({ text: main, options: { bold: true, color: NAVY, bullet, ...bl } });
    }
  }
  sl.addText(runs, { x: 0.6, y: 2.0, w: 8.8, h: 3.0, fontFace: 'Arial', fontSize: 16, margin: 0, valign: 'top', paraSpaceAfter: 10, isTextBox: true });
}
semerahSlide(0, 4, 'Cadangan program negeri di DUN Semerah (1/4): program 1 hingga 4.');
semerahSlide(4, 6, 'Cadangan program negeri di DUN Semerah (2/4): program 5 hingga 6.');
semerahSlide(6, 9, 'Cadangan program negeri di DUN Semerah (3/4): program 7 hingga 9.');
semerahSlide(9, 12, 'Cadangan program negeri di DUN Semerah (4/4): program 10 hingga 12.');

// ---------- Slide 12: Terima Kasih ----------
const s8 = pres.addSlide();
s8.background = { color: WHITE };
s8.addShape(pres.shapes.PARALLELOGRAM, para({ x: -1.2, y: 3.9, w: 6.2, h: 2.2, fill: { color: DEEP } }));
s8.addShape(pres.shapes.PARALLELOGRAM, para({ x: 6.4, y: -0.9, w: 4.8, h: 1.9, fill: { color: DEEP } }));
s8.addShape(pres.shapes.PARALLELOGRAM, para({ x: 0.35, y: 0.35, w: 0.9, h: 0.3, fill: { color: RED } }));
s8.addShape(pres.shapes.PARALLELOGRAM, para({ x: 1.05, y: 0.35, w: 0.45, h: 0.3, fill: { color: NAVY } }));
s8.addText('Terima Kasih', { x: 0.5, y: 1.6, w: 9.0, h: 2.4, fontFace: 'Arial', fontSize: 90, bold: true, color: NAVY, align: 'center', valign: 'middle', margin: 0, isTextBox: true });
s8.addShape(pres.shapes.PARALLELOGRAM, para({ x: 8.55, y: 5.05, w: 0.6, h: 0.22, fill: { color: RED } }));
s8.addShape(pres.shapes.PARALLELOGRAM, para({ x: 9.05, y: 5.05, w: 0.6, h: 0.22, fill: { color: NAVY } }));
addLogo(s8);
s8.addNotes('Slide 8: Penutup. Terima kasih.');

// pptxgenjs writes a <a:pPr> for every run; a paragraph made of several runs must keep only the first one
const JSZip = require('jszip');
const fs = require('fs');
pres.writeFile({ fileName: 'takwim-2027.pptx' }).then(async (f) => {
  const zip = await JSZip.loadAsync(fs.readFileSync(f), { createFolders: false });
  for (const name of Object.keys(zip.files).filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))) {
    let xml = await zip.file(name).async('string');
    xml = xml.replace(/<a:p>[\s\S]*?<\/a:p>/g, (para) => {
      let seen = 0;
      return para.replace(/<a:pPr\b[^>]*?(?:\/>|>[\s\S]*?<\/a:pPr>)/g, (m) => (seen++ === 0 ? m : ''));
    });
    zip.file(name, xml);
  }
  fs.writeFileSync(f, await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }));
  console.log('ok');
});
