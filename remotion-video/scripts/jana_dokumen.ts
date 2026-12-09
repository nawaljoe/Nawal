// Jana BKJ_STORYBOARD.md daripada src/bkj/cues.ts.  Guna: node scripts/jana_dokumen.ts
import fs from "node:fs";
import { SCENES, SLOTS, buildSfx } from "../src/bkj/cues.ts";
const mmss = (t: number) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, "0")}`;
let o = `# BKJ Fasa 1–5 — Storyboard, Ruang Gambar & SFX\n\n1080×1920 · 30fps · 9:16 · ~3:27 · Komposisi Remotion: \`BKJ\`\n\n## 1. Storyboard & susunan\n\n| # | Masa | Babak | VO | Visual & animasi | Peralihan |\n|---|---|---|---|---|---|\n`;
SCENES.forEach((s, i) => { o += `| ${i + 1} | ${mmss(s.from)}–${mmss(s.to)} | **${s.title}** | ${s.vo} | ${s.visual} | ${s.transition} |\n`; });
o += `\n## 2. Senarai Ruang Gambar (${SLOTS.length})\n\nLetak fail di \`public/bkj/gambar/ruang-01.jpg\` … \`ruang-13.jpg\` (jpg/png/webp), kemudian jalankan \`npm run gambar\`. Gambar dipangkas \`cover\`; eksport saiz ×2 untuk ketajaman.\n\n| Ruang | Babak | Saiz bingkai (px) | Cadangan kandungan |\n|---|---|---|---|\n`;
SLOTS.forEach((s) => { o += `| RUANG GAMBAR ${s.n} | ${s.scene} | ${s.w}×${s.h} (${s.h > s.w ? "potret" : "landskap"}) → eksport ${s.w * 2}×${s.h * 2} | ${s.guna} |\n`; });
o += `| RUANG LOGO | Kad penutup (3:24) | 300×300 PNG telus | Logo Kerajaan Negeri Johor / BKJ |\n`;
o += `\n## 3. Senarai SFX mengikut timestamp\n\n| Masa | SFX | Vol | Sasaran |\n|---|---|---|---|\n`;
buildSfx().forEach((s) => { o += `| ${mmss(s.t)} | ${s.type} | ${s.vol} | ${s.note} |\n`; });
o += `\n## 4. Peralihan & timing\n\n- Wipe emas (0.6s, whoosh) pada sempadan fasa; potongan lembut + riser pada sub-babak.\n- Semua kemunculan elemen dikunci pada timestamp perkataan sebenar VO (Whisper word-timestamps).\n- Kamera: zoom perlahan 3–10% setiap babak; latar parallax (corak bintang Islamik, bokeh, debu emas).\n- Zon selamat TikTok: kandungan antara y≈160–1480, x≈60–920.\n- Muzik latar sintetik 108 BPM (volum 0.15) — boleh diganti dengan muzik pilihan anda (\`public/bkj/bgm.mp3\`).\n`;
fs.writeFileSync("BKJ_STORYBOARD.md", o);
console.log("BKJ_STORYBOARD.md siap");
