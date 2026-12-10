// Imbas public/bkj/gambar/ruang-01.jpg ... ruang-13.jpg (jpg/jpeg/png/webp) dan tulis
// src/bkj/gambar.generated.ts supaya PhotoSlot terus memaparkan gambar sebenar.
// Guna:  npm run gambar
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.join(root, "public/bkj/gambar");
const map = {};
let latar;
const bdir = path.join(root, "public/bkj");
for (const f of fs.readdirSync(bdir)) if (/^latar\.(jpe?g|png|webp)$/i.test(f)) latar = f;
for (const f of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
  const m = f.match(/^ruang-?0*(\d+)\.(jpe?g|png|webp)$/i);
  if (m) map[Number(m[1])] = f;
}
fs.writeFileSync(path.join(root, "src/bkj/gambar.generated.ts"),
  `// DIJANA oleh scripts/pasang_gambar.mjs — jangan edit.\nexport const GAMBAR: Record<number, string> = ${JSON.stringify(map, null, 2)};\n// Latar belakang pilihan: letak public/bkj/latar.jpg\nexport const LATAR: string | undefined = ${JSON.stringify(latar)};\n`);
console.log("Gambar dikesan:", Object.keys(map).length ? map : "(tiada — semua ruang kekal placeholder)");
