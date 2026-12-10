// Jana index.html (HyperFrames) daripada data cue Remotion: node scripts/build.mjs
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const C = await import("../../../remotion-video/src/bkj/cues.ts");
const { F2_ROWS, F2_TOTAL, F4A_ROWS, F4B_ROWS, F4_TOTAL, F5A_ROWS, F5B_ROWS, F5_JENAZAH_CHIPS, F5_TOTAL, SUMMARY, GRAND_TOTAL, ROLES, SLOTS, SCENES, WIPES, buildSfx, DURATION_S } = C;
const W = 1080, H = 1920, GOLD = "#FF3B47", GL = "#DCE6FF", NAVY = "#FFFFFF"; // tema Maju Johor: biru, merah, putih, hitam
const INK = "#14226B", INK2 = "#3B4A86", RED = "#D7192D", YELC = "#FFD21F";
const PHASE_COLOR = ["#E4202C", "#3E63FF", "#E4202C", "#3E63FF", "#E4202C", "#3E63FF", "#E4202C"];
const DUR = DURATION_S;

// ---------- ikon ----------
const IC = {
  mosque: '<path d="M14 32C14 19 34 19 34 32"/><path d="M11 32H37V42H11Z"/><path d="M24 14V9"/><path d="M7 42V21L9 17L11 21V42"/><path d="M37 42V21L39 17L41 21V42"/><path d="M21 42V37a3 3 0 0 1 6 0V42"/>',
  quran: '<path d="M24 12C18 9 10 9 6 11V37C10 35 18 35 24 38C30 35 38 35 42 37V11C38 9 30 9 24 12Z"/><path d="M24 12V38"/>',
  cap: '<path d="M3 18L24 8L45 18L24 28Z"/><path d="M12 23V33C12 38 36 38 36 33V23"/><path d="M45 18V31"/>',
  person: '<circle cx="24" cy="15" r="7"/><path d="M9 41C9 28 39 28 39 41"/>',
  pin: '<path d="M24 43C24 43 9 28 9 19a15 15 0 0 1 30 0C39 28 24 43 24 43Z"/><circle cx="24" cy="19" r="5"/>',
  clipboard: '<rect x="10" y="9" width="28" height="33" rx="4"/><path d="M17 9V5h14v4"/><path d="M16 26l6 6 10-12"/>',
  heart: '<path d="M24 41C10 30 6 21 10 15C14 9 21 11 24 17C27 11 34 9 38 15C42 21 38 30 24 41Z"/>',
  spade: '<path d="M33 6l9 9"/><path d="M38 11L26 23"/><path d="M26 23l-12 5-6 13 13-6 5-12Z"/>',
  rings: '<circle cx="18" cy="29" r="11"/><circle cx="31" cy="29" r="11"/><path d="M24 9l3 4-3 3-3-3Z"/>',
  shield: '<path d="M24 5L9 11V23C9 33 15 40 24 43C33 40 39 33 39 23V11Z"/><path d="M16 24l6 6 11-12"/>',
  coin: '<circle cx="24" cy="24" r="17"/><text x="24" y="30" text-anchor="middle" font-size="16" font-weight="800" fill="currentColor" stroke="none" font-family="Sora">RM</text>',
  bowl: '<path d="M6 24H42C42 34 34 41 24 41C14 41 6 34 6 24Z"/><path d="M16 12c-3 3 3 5 0 8M24 9c-3 3 3 5 0 8M32 12c-3 3 3 5 0 8"/><path d="M15 45H33"/>',
  group: '<circle cx="24" cy="15" r="6"/><circle cx="9" cy="21" r="4"/><circle cx="39" cy="21" r="4"/><path d="M13 41C13 29 35 29 35 41"/><path d="M2 37C2 29 9 27 14 30"/><path d="M46 37C46 29 39 27 34 30"/>',
  badge: '<circle cx="24" cy="19" r="12"/><path d="M17 29L14 44L24 38L34 44L31 29"/><path d="M24 13l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7Z"/>',
  hafaz: '<path d="M24 14C18 11 10 11 6 13V38C10 36 18 36 24 39C30 36 38 36 42 38V13C38 11 30 11 24 14Z"/><path d="M24 14V39"/><path d="M35 3l1.6 3.4 3.7.5-2.7 2.6.7 3.7-3.3-1.8-3.3 1.8.7-3.7-2.7-2.6 3.7-.5Z"/>',
  crescent: '<path d="M30 7a17 17 0 1 0 0 34 14 14 0 1 1 0-34Z"/><path d="M37 15l1.6 3.4 3.7.5-2.7 2.6.7 3.7-3.3-1.8-3.3 1.8.7-3.7-2.7-2.6 3.7-.5Z"/>',
};
const svg = (n, size, color) => `<svg width="${size}" height="${size}" viewBox="0 0 48 48" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="color:${color}">${IC[n]}</svg>`;

// ---------- pembina ----------
let uid = 0; const nid = (p = "e") => `${p}${uid++}`;
const js = []; // baris animasi
const J = (s) => js.push(s);
const fx = (n) => +n.toFixed(2);
const gold = "background:linear-gradient(180deg,#F0394A 0%,#D7192D 50%,#A80D18 100%);-webkit-background-clip:text;background-clip:text;color:transparent;";
const yel = `color:${YELC};`;
const goldTxt = (x) => `<span style="${gold}">${x}</span>`;
const shineCss = "background:linear-gradient(100deg,#B80F1B 0%,#F0394A 40%,#FF8A92 50%,#F0394A 60%,#B80F1B 100%);background-size:260% 100%;background-position:115% 0;-webkit-background-clip:text;background-clip:text;color:transparent;";
const H_ = "font-family:Sora;font-weight:700;", B_ = "font-family:Inter;font-weight:700;";
const css = (o) => Object.entries(o).map(([k, v]) => `${k}:${v}`).join(";");

// elemen generik: kembalikan {id, html}
function div(style, inner = "", id = nid(), extra = "") { return { id, html: `<div id="${id}" ${extra} style="position:absolute;${style}">${inner}</div>` }; }
const out = (e) => e.html;
const pop = (id, t, d = 0.5) => J(`tl.fromTo('#${id}',{scale:.4,opacity:0},{scale:1,opacity:1,duration:${d},ease:'back.out(1.7)'},${fx(t)});`);
const fade = (id, t, d = 0.3) => J(`tl.fromTo('#${id}',{opacity:0},{opacity:1,duration:${d}},${fx(t)});`);
const unfade = (id, t, d = 0.3) => J(`tl.to('#${id}',{opacity:0,duration:${d}},${fx(t)});`);
const shine = (id, t, d = 1.1) => J(`tl.fromTo('#${id}',{backgroundPosition:'115% 0'},{backgroundPosition:'-15% 0',duration:${d},ease:'power2.inOut'},${fx(t)});`);

function mask(top, t0, text, style, d = 0.6) {
  const id = nid("m"); J(`tl.fromTo('#${id}>i',{yPercent:115,opacity:0},{yPercent:0,opacity:1,duration:${d},ease:'power3.out'},${fx(t0)});`);
  return `<div id="${id}" style="position:absolute;left:0;width:${W}px;top:${top}px;text-align:center;overflow:hidden;padding-bottom:6px"><i style="display:block;font-style:normal;${style}">${text}</i></div>`;
}
function popText(top, t0, text, style, d = 0.5) { const e = div(`left:0;width:${W}px;top:${top}px;text-align:center;${style}`, text); pop(e.id, t0, d); return out(e); }
function karaoke(left, top, width, size, words, tEnd, col = INK) {
  const id = nid("k"); const first = words[0][1];
  let sp = words.map(([w, t, hi]) => { const sid = nid("w"); J(`tl.fromTo('#${sid}',{opacity:.2,y:14},{opacity:1,y:0,duration:.22,ease:'power2.out'},${fx(t - 0.05)});` + (hi ? `tl.to('#${sid}',{color:'#E4202C',duration:.2},${fx(t)});` : "")); return `<span id="${sid}" style="opacity:.2">${w}</span>`; }).join("");
  J(`tl.fromTo('#${id}',{opacity:0},{opacity:1,duration:.15},${fx(first - 0.3)});`);
  if (tEnd) J(`tl.to('#${id}',{opacity:0,duration:.3},${fx(tEnd)});`);
  return `<div id="${id}" style="position:absolute;left:${left}px;top:${top}px;width:${width}px;display:flex;flex-wrap:wrap;justify-content:center;gap:${size * 0.1}px ${size * 0.28}px;${H_}font-size:${size}px;line-height:1.18;text-align:center;color:${col};opacity:0">${sp}</div>`;
}
function counter(id, t0, n, dur = 1, dec = 0, prefix = "", suffix = "") {
  J(`cnt('#${id}',${fx(t0)},${n},${dur},${dec},'${prefix}','${suffix}');`);
  return `<span id="${id}">${prefix}0${suffix}</span>`;
}
function medal(t0, x, y, size, icon) {
  const e = div(`left:${x}px;top:${y}px;width:${size}px;height:${size}px;border-radius:50%;background:linear-gradient(180deg,#FF4C57,#B80F1B);display:flex;align-items:center;justify-content:center;box-shadow:0 0 40px rgba(228,32,44,.7),0 14px 30px rgba(0,0,0,.4)`, svg(icon, size * 0.6, NAVY));
  pop(e.id, t0); return out(e);
}
function pill(t0, x, y, w, h, text, size, dark, icon) {
  const e = div(`left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:999px;display:flex;align-items:center;justify-content:center;gap:14px;${H_}font-size:${size}px;letter-spacing:2px;white-space:nowrap;${dark ? `background:#15206B;color:#fff;border:2px solid #E4202C` : `background:linear-gradient(100deg,#FF4C57,#D4121E);color:${NAVY}`};box-shadow:0 12px 30px rgba(20,34,107,.3)`, (icon ? svg(icon, size * 1.3, dark ? "#fff" : NAVY) : "") + text);
  pop(e.id, t0); return out(e);
}
function sweepDiv(w, id, t0, dist) { // kilau bergerak
  J(`tl.fromTo('#${id}',{x:-200,opacity:1},{x:${dist},opacity:1,duration:.7,ease:'power2.inOut'},${fx(t0)});tl.set('#${id}',{opacity:0},${fx(t0 + 0.7)});`);
  return `<div id="${id}" style="position:absolute;top:0;bottom:0;left:0;width:${w}px;transform:skewX(-20deg);background:linear-gradient(90deg,transparent,rgba(255,255,255,.28),transparent);opacity:0"></div>`;
}
function row(r, y, h = 100, x = 120, w = 840) {
  const id = nid("r"), cid = nid("c"), sid = nid("s"); const big = h > 130;
  J(`tl.fromTo('#${id}',{x:160,opacity:0,scale:.9},{x:0,opacity:1,scale:1,duration:.5,ease:'back.out(1.5)'},${fx(r.t)});`);
  J(`tl.fromTo('#${id}',{boxShadow:'0 14px 34px rgba(20,34,107,.3),0 0 40px ${GOLD}'},{boxShadow:'0 14px 34px rgba(20,34,107,.3),0 0 0px ${GOLD}',duration:1,ease:'none'},${fx(r.t)});`);
  const num = r.n >= 0 ? `<div style="flex:none;${H_}font-size:${big ? 62 : 46}px;${yel}text-align:right;min-width:150px">${counter(cid, r.t + 0.15, r.n, 0.9)}</div>` : "";
  return `<div id="${id}" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:${big ? 34 : 28}px;opacity:0;background:#15206B;border-left:8px solid #E4202C;overflow:hidden;display:flex;align-items:center;padding:0 ${big ? 26 : 18}px 0 ${big ? 26 : 16}px;gap:${big ? 24 : 18}px">
  <div style="flex:none;width:${h - 28}px;height:${h - 28}px;border-radius:50%;background:linear-gradient(180deg,#FF4C57,#B80F1B);display:flex;align-items:center;justify-content:center;box-shadow:0 0 24px rgba(228,32,44,.5)">${svg(r.icon, (h - 28) * 0.62, NAVY)}</div>
  <div style="flex:1;${B_}font-size:${big ? 34 : 30}px;line-height:1.12;color:#fff">${r.label}${r.sub ? `<div style="font-weight:700;font-size:29px;color:rgba(255,255,255,.65);margin-top:3px">${r.sub}</div>` : ""}</div>${num}${sweepDiv(160, sid, r.t + 0.35, w + 40)}</div>`;
}
function total(t0, n, label, y, h = 100, x = 120, w = 840) {
  const id = nid("t"), cid = nid("c"), sid = nid("s");
  J(`tl.fromTo('#${id}',{scale:.8,opacity:0},{scale:1,opacity:1,duration:.55,ease:'back.out(1.5)'},${fx(t0)});`);
  return `<div id="${id}" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:30px;opacity:0;background:linear-gradient(100deg,#FF4C57,#E4202C 55%,#A80D18);box-shadow:0 0 60px rgba(228,32,44,.7),0 16px 40px rgba(0,0,0,.4);overflow:hidden;display:flex;align-items:center;justify-content:space-between;padding:0 34px">
  <div style="${H_}font-size:32px;letter-spacing:3px;color:${NAVY}">${label}</div><div style="${H_}font-size:60px;color:${NAVY}">${counter(cid, t0 + 0.1, n, 1.1)}</div>${sweepDiv(180, sid, t0 + 0.5, w + 60)}</div>`;
}
const gambar = {};
for (const f of fs.existsSync(path.join(root, "assets/gambar")) ? fs.readdirSync(path.join(root, "assets/gambar")) : []) { const m = f.match(/^ruang-?0*(\d+)\.(jpe?g|png|webp)$/i); if (m) gambar[+m[1]] = f; }
const topVideos = [];
function slot9(x, y, w, h, t0, rot) {
  J(`tl.fromTo('#vid9',{scale:.5,opacity:0,rotation:${rot * 0.4}},{scale:1,opacity:1,rotation:${rot},duration:.75,ease:'back.out(1.3)'},${fx(t0)});tl.to('#vid9',{opacity:.22,duration:.4},121.0);`);
  topVideos.push(`<video id="vid9" class="clip" src="assets/ruang9_video.mp4" muted playsinline data-start="${t0}" data-duration="15.5" data-media-start="2" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;object-fit:cover;object-position:center 30%;border-radius:32px;opacity:0;box-shadow:0 0 0 5px #E4202C,0 0 0 10px #15206B,0 26px 36px rgba(20,34,107,.35)"></video>`);
  return "";
}
const IMGSZ = JSON.parse(execSync(`python3 -I -c "import json,glob,re;from PIL import Image;print(json.dumps({int(re.findall(r'ruang-0*(\\d+)',f)[0]):Image.open(f).size for f in glob.glob('assets/gambar/ruang-*.*')}))"`, { cwd: root }).toString());
function fit(n, bw, bh) { // muat gambar dalam kotak tanpa pangkas (kekal nisbah asal)
  const a = n === 9 ? 1080 / 1920 : IMGSZ[n] ? IMGSZ[n][0] / IMGSZ[n][1] : null;
  if (!a) { const q = SLOTS.find((z) => z.n === n); return { w: q.w, h: q.h }; }
  let w = bw, h = w / a; if (h > bh) { h = bh; w = h * a; } return { w: Math.round(w), h: Math.round(h) };
}
function slot(n, x, y, t0, rot = 0, from = "up", bw, bh) {
  const s = SLOTS.find((q) => q.n === n); const d = bw ? fit(n, bw, bh) : { w: s.w, h: s.h }; const { w, h } = d; if (bw) x = x + (bw - w) / 2;
  if (n === 9) { // video (bisu)
    { const cx = x + w / 2; const w2 = Math.round(w * 0.87), h2 = Math.round(h * 0.87); x = Math.round(540 + (cx - 540) * 0.87 - w2 / 2); y = Math.round(380 + (y - 380) * 0.87 + 100); return slot9(x, y, w2, h2, t0, rot); }
    J(`tl.fromTo('#vid9',{scale:.5,opacity:0,rotation:${rot * 0.4}},{scale:1,opacity:1,rotation:${rot},duration:.75,ease:'back.out(1.3)'},${fx(t0)});tl.to('#vid9',{opacity:.22,duration:.4},121.0);`);
    topVideos.push(`<video id="vid9" class="clip" src="assets/ruang9_video.mp4" muted playsinline data-start="${t0}" data-duration="15.5" data-media-start="2" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;object-fit:cover;object-position:center 30%;border-radius:36px;opacity:0;box-shadow:0 0 0 6px #E4202C,0 0 0 12px #15206B,0 30px 40px rgba(20,34,107,.35)"></video>`);
    return "";
  } const id = nid("p"), sid = nid("s"); const portrait = h > w;
  const from_ = from === "left" ? "x:-500" : from === "right" ? "x:500" : from === "zoom" ? "scale:.5" : "y:260";
  J(`tl.fromTo('#${id}',{${from_},opacity:0,rotation:${rot * 0.4}},{x:0,y:0,scale:1,opacity:1,rotation:${rot},duration:.75,ease:'back.out(1.3)'},${fx(t0)});`);
  J(`tl.to('#${id}',{y:6,duration:2.2,ease:'sine.inOut',yoyo:true,repeat:${Math.ceil(12 / 2.2)}},${fx(t0 + 0.8)});`);
  const inner = gambar[n] ? `<img src="assets/gambar/${gambar[n]}" style="width:100%;height:100%;object-fit:cover">` : `<div style="position:absolute;inset:0;background:repeating-linear-gradient(135deg,rgba(255,255,255,.045) 0 16px,transparent 16px 32px)"></div><div style="position:absolute;inset:18px;border-radius:22px;border:3px dashed rgba(228,32,44,.6)"></div>
  <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px"><svg width="${Math.min(w, h) * 0.2}" height="${Math.min(w, h) * 0.2}" viewBox="0 0 48 48" fill="none" stroke="${GOLD}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="9" width="38" height="30" rx="5"/><circle cx="16" cy="19" r="3.5"/><path d="M5 33l11-9 8 7 7-6 12 9"/></svg>
  <div style="${H_}font-size:${Math.max(24, Math.min(40, w * 0.062))}px;letter-spacing:2px;white-space:nowrap;color:#fff">RUANG GAMBAR ${n}</div><div style="${B_}font-size:28px;letter-spacing:2px;color:rgba(255,255,255,.6)">${w}×${h} · ${portrait ? "POTRET" : "LANDSKAP"}</div></div>
  <div style="position:absolute;left:22px;top:22px;padding:7px 16px;border-radius:999px;background:rgba(2,6,22,.78);border:1.5px solid ${GOLD};${B_}font-size:26px;letter-spacing:2px;color:#fff">RUANG GAMBAR ${n}</div>`;
  J(`tl.fromTo('#${sid}',{x:-300,opacity:1},{x:${w + 100},opacity:1,duration:.9,ease:'power2.inOut'},${fx(t0 + 0.7)});tl.set('#${sid}',{opacity:0},${fx(t0 + 1.6)});`);
  return `<div id="${id}" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;opacity:0;filter:drop-shadow(0 30px 40px rgba(20,34,107,.35))"><div style="width:100%;height:100%;border-radius:38px;padding:6px;background:linear-gradient(135deg,#15206B,#E4202C 50%,#15206B);box-shadow:0 0 60px rgba(228,32,44,.35)"><div style="position:relative;width:100%;height:100%;border-radius:32px;overflow:hidden;background:linear-gradient(160deg,#0F2A66,#071A46)">${inner}<div id="${sid}" style="position:absolute;top:0;bottom:0;left:0;width:220px;transform:skewX(-20deg);background:linear-gradient(90deg,transparent,rgba(255,255,255,.22),transparent);opacity:0"></div></div></div></div>`;
}
function sub(t0, t1, html, size = 29, y = 322) {
  const id = nid("u"); J(`tl.fromTo('#${id}',{opacity:0,y:16},{opacity:1,y:0,duration:.4},${fx(t0)});`); if (t1) J(`tl.to('#${id}',{opacity:0,duration:.3},${fx(t1)});`);
  return `<div id="${id}" style="position:absolute;left:0;width:${W}px;top:${y}px;text-align:center;opacity:0;${B_}font-size:${size}px;letter-spacing:4px;color:${INK}">${html}</div>`;
}
const sceneHtml = [];
function scene(id, inner, zoom = 1.04) {
  const s = SCENES.find((q) => q.id === id); const from = WIPES.includes(s.from) ? s.from + 0.03 : s.from; const d = s.to - from; const sid = nid("sc");
  J(`tl.fromTo('#${sid}',{opacity:0},{opacity:1,duration:.12},${fx(from)});tl.to('#${sid}',{opacity:0,duration:.1},${fx(s.to - 0.1)});tl.fromTo('#${sid}',{scale:1},{scale:${zoom},duration:${fx(d)},ease:'none'},${fx(from)});`);
  sceneHtml.push(`<div id="${sid}" class="clip scene" data-start="${fx(from)}" data-duration="${fx(d)}"><div style="position:absolute;inset:0;transform-origin:540px 380px;transform:translateY(100px) scale(.87)">${inner}</div></div>`);
}
const bigText = (size, color = INK) => `${H_}font-size:${size}px;color:${color};`;

// ============ BABAK ============
// 1 Hook
scene("hook", [
  mask(290, 0, "JANGAN INGAT", `${bigText(62)}letter-spacing:8px`),
  (() => { const e = div(`left:0;width:${W}px;top:370px;text-align:center`, `<span id="bkj1" style="${H_}font-size:270px;line-height:1.05;letter-spacing:6px;${shineCss}filter:drop-shadow(0 0 40px rgba(228,32,44,.6))">BKJ</span>`); pop(e.id, 0.66, 0.55); shine("bkj1", 0.9); return out(e); })(),
  mask(668, 0.95, "BANTUAN KASIH JOHOR", `${B_}font-size:28px;letter-spacing:9px;color:${RED}`),
  mask(745, 1.3, "NI SETAKAT UNTUK", `${H_}font-size:44px;color:${INK2}`),
  mask(815, 1.92, "PEGAWAI MASJID", `${bigText(68)}line-height:1.1`),
  mask(895, 2.5, "&amp; SURAU JE?", `${bigText(68)}${gold}line-height:1.1`),
  slot(1, 230, 1000, 2.2, -1.2, "up", 620, 465),
].join(""), 1.07);
// 2 Kubur
scene("kubur", [
  mask(235, 4.74, "SUKARELAWAN", bigText(96)),
  mask(340, 5.4, `<span id="kb1" style="${H_}font-size:84px;${shineCss}">PENGGALI KUBUR</span>`, ""), (shine("kb1", 5.5), ""),
  slot(2, 120, 500, 5.3, -2, "zoom", 840, 573), medal(6.46, 830, 470, 130, "heart"),
  karaoke(140, 1110, 800, 50, [["PUN", 6.26], ["TERMASUK", 6.46], ["ANTARA", 7.02], ["GOLONGAN", 7.28], ["YANG", 7.7], ["DISANTUNI", 7.8, true]]),
].join(""), 1.0);
// 3 Overview
{
  const nodes = [11.2, 11.7, 12.1, 12.5, 12.9]; const lid = nid("l"); J(`tl.fromTo('#${lid}',{width:0},{width:780,duration:1.7,ease:'power2.inOut'},11.3);`);
  const grid = ["mosque", "quran", "cap", "pin", "clipboard", "shield", "rings", "spade"].map((ic, i) => { const e = div(`left:${105 + (i % 4) * 213}px;top:${745 + Math.floor(i / 4) * 190}px;width:150px;height:150px;border-radius:50%;background:#fff;border:3px solid ${GOLD};display:flex;align-items:center;justify-content:center;box-shadow:0 8px 24px rgba(20,34,107,.15),0 0 0px rgba(228,32,44,.3)`, svg(ic, 84, GOLD)); pop(e.id, 14.2 + i * 0.35, 0.45); return out(e); }).join("");
  scene("overview", [
    mask(255, 9.2, "KALAU KITA TENGOK DARI", `${B_}font-size:32px;letter-spacing:5px;color:${RED}`),
    `<div style="position:absolute;left:150px;top:438px;width:780px;height:6px;background:rgba(20,34,107,.15);border-radius:3px"></div><div id="${lid}" style="position:absolute;left:150px;top:438px;width:0;height:6px;background:linear-gradient(90deg,#E4202C,#FFFFFF);border-radius:3px;box-shadow:0 0 18px ${GOLD}"></div>`,
    nodes.map((nt, i) => { const e = div(`left:${150 + i * 195 - 45}px;top:396px;width:90px;height:90px;border-radius:50%;background:linear-gradient(180deg,#FF4C57,#B80F1B);display:flex;flex-direction:column;align-items:center;justify-content:center;color:${NAVY};box-shadow:0 0 30px ${PHASE_COLOR[i + 1]}`, `<div style="${B_}font-size:20px;letter-spacing:2px;margin-bottom:-4px">FASA</div><div style="${H_}font-size:38px">${i + 1}</div>`); pop(e.id, nt, 0.4); return out(e); }).join(""),
    mask(545, 13.9, "BANYAK KATEGORI", bigText(60)), mask(620, 14.9, "PENERIMA", `${bigText(60)}${gold}`), grid,
    mask(1115, 15.4, "DALAM SKOP", `${B_}font-size:30px;letter-spacing:6px;color:${RED}`),
    mask(1165, 16.06, "HAL EHWAL AGAMA ISLAM", `${bigText(56)}line-height:1.1`), mask(1240, 17.24, "NEGERI JOHOR", `${bigText(56)}${gold}line-height:1.1`),
    pill(18.32, 150, 1345, 780, 80, "TURUT MENERIMA BANTUAN", 30),
  ].join(""));
}
// splash header (dikongsi merentas babak)
const headers = [];
function phaseHeader(n, t0, t1, end, color) {
  const id = nid("h"), rid = nid("g"), tid = nid("n");
  J(`tl.fromTo('#${id}',{scale:1.15,opacity:0},{scale:2.3,opacity:1,duration:.6,ease:'back.out(1.7)'},${t0});tl.to('#${id}',{y:-428,scale:1,duration:.85,ease:'power2.inOut'},${t1});tl.fromTo('#${rid}',{scale:.2,opacity:.9},{scale:2.6,opacity:0,duration:.9,ease:'power3.out'},${t0});` + `tl.fromTo('#${tid}',{backgroundPosition:'115% 0'},{backgroundPosition:'-15% 0',duration:1.1,ease:'power2.inOut'},${fx(t0 + 0.4)});tl.to('#${id}',{opacity:0,duration:.12},${fx(end - 0.12)});`);
  headers.push(`<div class="clip" data-start="${t0}" data-duration="${fx(end - t0 + 0.05)}" style="position:absolute;inset:0"><div id="${rid}" style="position:absolute;left:${W / 2 - 300}px;top:500px;width:600px;height:600px;border-radius:50%;border:8px solid ${color};opacity:0"></div><div id="${id}" style="position:absolute;left:0;width:${W}px;top:740px;height:120px;display:flex;justify-content:center;align-items:center;opacity:0"><div style="${H_}font-size:80px;letter-spacing:6px;color:${INK};display:flex;gap:24px"><span>FASA</span><span id="${tid}" style="${shineCss}">${n}</span></div></div></div>`);
}
// 4 Fasa 1
{
  const tile = (x, t0, content, label) => { const e = div(`left:${x}px;top:1185px;width:260px;height:170px;border-radius:28px;background:#15206B;border-left:8px solid #E4202C;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px`, `<div style="${H_}font-size:52px;${yel}">${content}</div><div style="${B_}font-size:22px;letter-spacing:1px;color:rgba(255,255,255,.9);text-align:center">${label}</div>`); pop(e.id, t0); return out(e); };
  const k1 = nid("k"); J(`tl.to('#${k1}',{opacity:0,duration:.2},22.0);`);
  const m1 = nid("q"); J(`tl.to('#${m1}',{opacity:0,duration:.3},24.2);`);
  const kar = karaoke(140, 760, 800, 92, [["JOM", 20.68], ["KITA", 20.9], ["TENGOK", 21.1], ["SATU-SATU", 21.34, true]], 22.0);
  scene("fasa1", [kar,
    `<div id="${m1}">${mask(560, 22.32, "KITA MULAKAN DENGAN", `${B_}font-size:38px;letter-spacing:8px;color:${RED}`)}</div>`,
    sub(25.0, 0, "SUMBANGAN MAKANAN PELAJAR ASNAF"), slot(3, 120, 385, 24.9, -1.5, "up", 840, 790), medal(25.4, 830, 370, 130, "bowl"),
    tile(120, 28.6, counter(nid("c"), 28.7, 12024, 1.4), "PELAJAR ASNAF"), tile(410, 30.4, counter(nid("c"), 30.5, 276, 1), "SEKOLAH MENENGAH"), tile(700, 33.2, counter(nid("c"), 33.3, 2.52, 1.2, 2, "RM"), "JUTA PERUNTUKAN"),
    pill(36.1, 120, 1385, 840, 76, "RM7.00 SEHARI · 30 HARI · 1 OKT 2025", 28, true, "bowl"),
  ].join(""));
  phaseHeader(1, 22.8, 24.5, 39.0, PHASE_COLOR[1]);
}
// 5 Fasa 2
{
  scene("fasa2", [
    sub(42.0, 53.9, `GOLONGAN <span style="color:${GOLD}">BERKHIDMAT</span> DALAM INSTITUSI AGAMA`, 26),
    slot(4, 240, 380, 42.4, 1, "left", 600, 400), F2_ROWS.map((r, i) => row(r, 800 + i * 84, 74)).join(""), total(F2_TOTAL.t, F2_TOTAL.n, "JUMLAH", 1312, 80),
  ].join(""));
  phaseHeader(2, 40.0, 41.4, 60.0, PHASE_COLOR[2]);
}
// 6 Fasa 3
{
  const STRIP = ["mosque", "quran", "cap", "pin", "clipboard", "quran"];
  const sid = nid("z"); J(`tl.fromTo('#${sid}',{opacity:0,scale:.85},{opacity:1,scale:1,duration:.5,ease:'back.out(1.5)'},62.8);tl.to('#${sid}',{borderColor:'${GOLD}',boxShadow:'0 0 40px rgba(228,32,44,.45)',duration:.3},65.2);`);
  const icons = STRIP.map((ic, i) => { const id = nid("i"); J(`tl.to('#${id}',{backgroundColor:'${GOLD}',boxShadow:'0 0 22px rgba(228,32,44,.6)',duration:.25},${fx(63.2 + i * 0.25)});`); return `<div id="${id}" style="width:84px;height:84px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.08)">${svg(ic, 50, i * 0.25 > -1 ? "#fff" : NAVY)}</div>`; }).join("");
  scene("fasa3", [
    sub(62.5, 66.3, "PENYALURAN ELAUN DITERUSKAN"),
    `<div id="${sid}" style="position:absolute;left:120px;top:385px;width:840px;height:150px;border-radius:30px;background:#15206B;border:3px solid #15206B;opacity:0"><div style="position:absolute;left:28px;top:14px;${B_}font-size:26px;letter-spacing:3px;color:rgba(255,255,255,.6)">PENERIMA ELAUN</div><div style="position:absolute;left:30px;right:30px;top:48px;display:flex;justify-content:space-between">${icons}</div></div>`,
    pill(65.2, 650, 393, 290, 50, "✓ DITERUSKAN", 24), pill(67.0, 110, 590, 760, 64, "SKOP BANTUAN DIPERLUASKAN", 28, true),
    slot(5, 120, 668, 69.4, -2, "left", 500, 333), slot(6, 460, 1030, 70.6, 2, "right", 500, 330),
    (() => { const e = div(`left:640px;top:700px;width:320px;text-align:center`, `<div style="${H_}font-size:34px;color:${INK}">JURUNIKAH</div><div style="${H_}font-size:64px;${gold}">${counter(nid("c"), 69.9, 178, 0.9)}</div>`); pop(e.id, 69.8); return out(e); })(),
    (() => { const e = div(`left:120px;top:1050px;width:320px;text-align:center`, `<div style="${B_}font-size:29px;line-height:1.15;color:${INK}">KAKITANGAN KESELAMATAN &amp; PEMBERSIHAN<br>SEKOLAH AGAMA KERAJAAN JOHOR</div><div style="${H_}font-size:64px;${gold}">${counter(nid("c"), 71.5, 453, 0.9)}</div>`); pop(e.id, 70.9); return out(e); })(),
    total(73.9, 631, "JUMLAH", 1375, 96),
  ].join(""));
  phaseHeader(3, 60.8, 62.2, 75.3, PHASE_COLOR[3]);
}
// 7 Teaser Fasa 4
{
  const grp = nid("g"); J(`tl.to('#${grp}',{opacity:0,duration:.2},76.45);`);
  const rings = [0, 1, 2].map((i) => { const id = nid("o"); J(`tl.fromTo('#${id}',{scale:.4,opacity:.8},{scale:2.4,opacity:0,duration:1.3,ease:'power3.out'},${fx(78.36 + i * 0.25)});`); return `<div id="${id}" style="position:absolute;left:${W / 2 - 300}px;top:530px;width:600px;height:600px;border-radius:50%;border:5px solid ${GOLD};opacity:0"></div>`; }).join("");
  const orb = ["mosque", "quran", "cap", "group", "rings", "shield", "spade", "heart"].map((ic, i) => { const id = nid("b"); const a = (i / 8) * Math.PI * 2; J(`tl.fromTo('#${id}',{x:${fx(Math.cos(a) * 110)},y:${fx(Math.sin(a) * 110)},opacity:0},{x:${fx(Math.cos(a) * 320)},y:${fx(Math.sin(a) * 340)},opacity:1,duration:1.6,ease:'power3.out'},78.36);`); return `<div id="${id}" style="position:absolute;left:${W / 2 - 40}px;top:790px;width:80px;height:80px;border-radius:50%;background:#fff;border:2px solid ${GOLD};display:flex;align-items:center;justify-content:center;opacity:0">${svg(ic, 46, GOLD)}</div>`; }).join("");
  const f4 = nid("f");
  scene("teaser4", [
    `<div id="${grp}">${mask(600, 75.42, "TAPI", bigText(130))}${mask(735, 75.8, "TUNGGU", bigText(130))}${mask(870, 76.3, `<span id="dl" style="${shineCss}">DULU…</span>`, `${H_}font-size:130px`)}</div>`, (shine("dl", 76.4), ""),
    rings, orb, mask(640, 76.52, "MASUK", `${bigText(70)}letter-spacing:8px`),
    (() => { const e = div(`left:0;width:${W}px;top:710px;text-align:center`, `<span id="${f4}" style="${H_}font-size:200px;line-height:1.1;${shineCss}filter:drop-shadow(0 0 50px rgba(228,32,44,.7))">FASA 4</span>`); pop(e.id, 77.42); shine(f4, 77.55); return out(e); })(),
    karaoke(140, 1250, 800, 56, [["SKOP", 78.36], ["BANTUAN", 78.58], ["JADI", 78.98], ["LEBIH", 79.24, true], ["LUAS", 79.6, true], ["LAGI", 80.1, true]]),
  ].join(""), 1.1);
}
// 8 Tidak elaun
{
  const el = nid("el"), st = nid("st");
  J(`tl.fromTo('#${el}',{scale:.4,opacity:0},{scale:1,opacity:1,duration:.5,ease:'back.out(1.7)'},85.14);tl.fromTo('#${st}',{width:0},{width:'108%',duration:.3,ease:'power3.out'},85.3);`);
  scene("tidakelaun", [
    karaoke(140, 520, 800, 58, [["BANTUAN", 81.7], ["TURUT", 82.08], ["DIPERLUASKAN", 82.48, true], ["KEPADA", 83.22], ["GOLONGAN", 83.48], ["YANG", 84.06], ["TIDAK", 84.22], ["MENERIMA", 84.62]]),
    medal(84.3, W / 2 - 65, 880, 130, "coin"),
    `<div id="${el}" style="position:absolute;left:0;width:${W}px;top:1060px;text-align:center;opacity:0"><span style="position:relative;display:inline-block;${H_}font-size:150px;letter-spacing:4px;color:${INK}">ELAUN<span id="${st}" style="position:absolute;left:-24px;top:54%;height:14px;border-radius:7px;width:0;background:#E4202C;box-shadow:0 0 24px rgba(228,32,44,.5)"></span></span></div>`,
  ].join(""), 1.05);
}
// 9 Fasa 4A + TAULIAH
{
  const T0 = 94.02, ov = nid("ov"), bd = nid("bd");
  J(`tl.fromTo('#${ov}',{opacity:0},{opacity:1,duration:.3},93.2);tl.to('#${ov}',{opacity:0,duration:.3},95.15);`);
  const letters = "TAULIAH".split("").map((ch, i) => { const id = nid("L"); J(`tl.fromTo('#${id}',{y:120,scale:1.8,rotation:${i % 2 ? 12 : -12},opacity:0},{y:0,scale:1,rotation:0,opacity:1,duration:.45,ease:'back.out(1.4)'},${fx(T0 + i * 0.05)});tl.fromTo('#${id}',{backgroundPosition:'115% 0'},{backgroundPosition:'-15% 0',duration:.8,ease:'power2.inOut'},${fx(T0 + 0.4 + i * 0.05)});`); return `<div id="${id}" style="${H_}font-size:166px;line-height:1.05;${shineCss}opacity:0">${ch}</div>`; }).join("");
  const ul = nid("ul"); J(`tl.fromTo('#${ul}',{width:0},{width:840,duration:.6,ease:'power3.out'},${T0 + 0.4});`);
  const overlay = `<div id="${ov}" style="position:absolute;inset:0;opacity:0"><div style="position:absolute;inset:-700px;background:rgba(241,244,252,.96)"></div>${karaoke(140, 510, 800, 54, [["TURUT", 91.68], ["TERMASUK", 92.06], ["GURU", 92.6], ["TAKMIR", 92.9, true], ["YANG", 93.36], ["MEMPUNYAI", 93.56]])}${medal(T0 - 0.05, W / 2 - 65, 745, 130, "badge")}<div style="position:absolute;left:0;width:${W}px;top:880px;display:flex;justify-content:center;filter:drop-shadow(0 0 55px rgba(228,32,44,.75))">${letters}</div><div id="${ul}" style="position:absolute;left:120px;top:1070px;width:0;height:8px;border-radius:4px;background:linear-gradient(90deg,#E4202C,#fff);box-shadow:0 0 20px ${GOLD}"></div>${mask(1120, 94.54, "MENGAJAR", `${bigText(84)}letter-spacing:6px`)}</div>`;
  scene("fasa4a", [slot(7, 270, 380, 86.2, -1, "left", 540, 360), F4A_ROWS.map((r, i) => row(r, 770 + i * 92, 82)).join(""), overlay].join(""));
}
// 10 Fasa 4B
scene("fasa4b", [pill(99.94, 120, 380, 840, 90, "BUKAN TU JE!", 46), F4B_ROWS.map((r, i) => row(r, 490 + i * 205, 190)).join(""), slot(8, 150, 930, 100.9, 1, "right", 780, 520)].join(""));
phaseHeader(4, 80.65, 81.0, 108.2, PHASE_COLOR[4]);
// 11 Kubur 4
{
  const dk = nid("dk"), g1 = nid("g"), pl = nid("pl"), cd = nid("cd"), sl = nid("sl");
  J(`tl.fromTo('#${dk}',{opacity:0},{opacity:1,duration:.5},108.2);tl.to('#${dk}',{opacity:0,duration:.3},111.0);tl.to('#${g1}',{opacity:0,duration:.25},110.95);tl.to('#${pl}',{opacity:0,duration:.3},115.8);tl.to('#${cd}',{opacity:0,duration:.3},121.0);tl.to('#${sl}',{opacity:.22,duration:.4},121.0);`);
  const pil = pill(112.82, 160, 1365, 760, 80, "PUN TURUT MENERIMA BANTUAN", 28);
  const cdE = div(`left:120px;top:1345px;width:840px;height:120px;border-radius:30px;background:#15206B;border:3px solid ${GOLD};display:flex;align-items:center;justify-content:center;gap:28px;box-shadow:0 0 50px rgba(228,32,44,.45)`, `<div style="${H_}font-size:84px;${yel}">${counter(nid("c"), 116.1, 2997, 1.6)}</div><div style="${B_}font-size:32px;line-height:1.2;color:#fff;letter-spacing:1px">SUKARELAWAN<br>PENGGALI KUBUR</div>`, cd); pop(cd, 115.9);
  scene("kubur4", [
    `<div id="${dk}" style="position:absolute;inset:-700px;background:rgba(12,20,70,.92);opacity:0"></div>`,
    `<div id="${g1}">${mask(600, 108.28, "DAN YANG NI", bigText(66, "#fff"))}${mask(695, 109.24, "MUNGKIN RAMAI", bigText(66, "#fff"))}${mask(790, 110.06, "TAK SANGKA…", `${H_}font-size:92px;${yel}`)}</div>`,
    mask(245, 111.16, "SUKARELAWAN", bigText(96)), mask(350, 111.82, `<span id="kb2" style="${H_}font-size:84px;${shineCss}">PENGGALI KUBUR</span>`, ""), (shine("kb2", 111.95), ""),
    `<div id="${sl}">${slot(9, 301, 470, 111.9, -1.5, "zoom", 478, 850)}</div>`,
    `<div id="${pl}">${pil}</div>`, out(cdE),
    karaoke(140, 560, 800, 56, [["MEREKA", 121.1], ["YANG", 121.6], ["SELAMA", 121.78], ["NI", 122.06], ["MEMBANTU", 122.24], ["MASYARAKAT", 122.74], ["DALAM", 123.34], ["URUSAN", 123.56], ["PENGEBUMIAN", 123.96, true], ["TURUT", 125.18], ["KITA", 125.44], ["HARGAI", 125.66, true], ["DAN", 126.12], ["SANTUNI", 126.52, true]]),
    medal(125.66, W / 2 - 55, 1230, 110, "heart"), total(F4_TOTAL.t, F4_TOTAL.n, "JUMLAH FASA 4", 1360, 96),
  ].join(""));
  // nota: kad 'cd' dilenyapkan pada 121.0
  J(`tl.to('#${cd}',{opacity:0,duration:.3},121.0);`);
}
// 12 Fasa 5
scene("fasa5intro", [
  (() => { const e = div(`left:120px;top:470px;width:840px;height:210px;border-radius:34px;background:#15206B;border:3px solid ${GOLD};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;box-shadow:0 0 50px rgba(228,32,44,.35)`, `<div style="${B_}font-size:33px;letter-spacing:6px;color:#fff">PERUNTUKAN</div><div style="${H_}font-size:92px;${yel}">${counter(nid("c"), 130.8, 12377750, 1.6, 0, "RM")}</div>`); pop(e.id, 130.6); return out(e); })(),
  karaoke(140, 800, 800, 70, [["KALI", 130.5], ["NI,", 130.78], ["SENARAI", 131.36], ["PENERIMANYA", 131.68], ["LEBIH", 132.28, true], ["BANYAK", 132.62, true], ["LAGI!", 133.18, true]]),
].join(""));
scene("fasa5a", [slot(10, 270, 380, 133.9, -1, "left", 540, 360), F5A_ROWS.map((r, i) => row(r, 770 + i * 92, i === 5 ? 100 : 82)).join(""), F5_JENAZAH_CHIPS.map((c, i) => pill(c.t, 120 + i * 290, 1346, 260, 58, c.label.toUpperCase(), 22, true, ["spade", "person", "heart"][i])).join("")].join(""));
scene("fasa5b", [pill(150.6, 120, 380, 840, 64, "BUKAN TU SAHAJA…", 30), slot(11, 260, 462, 151.0, 1, "right", 560, 420), F5B_ROWS.map((r, i) => row(r, 900 + i * 82, 74)).join(""), total(F5_TOTAL.t, F5_TOTAL.n, "JUMLAH FASA 5", 1322, 80)].join(""));
phaseHeader(5, 128.8, 130.3, 164.3, PHASE_COLOR[5]);
// 13 Ringkasan
{
  const ng = nid("ng"); J(`tl.to('#${ng}',{opacity:0,duration:.25},165.5);`);
  const bars = SUMMARY.map((r, i) => { const id = nid("sb"), bw = Math.max(12, (r.n / 66238) * 450); J(`tl.fromTo('#${id}',{opacity:0},{opacity:1,duration:.15},${fx(r.t)});`); const bb = nid("bw"); J(`tl.fromTo('#${bb}',{width:0},{width:${fx(bw)},duration:.7,ease:'power3.out'},${fx(r.t)});`); return `<div id="${id}" style="position:absolute;left:120px;top:${340 + i * 118}px;width:840px;height:90px;opacity:0"><div style="position:absolute;left:0;top:0;width:150px;height:90px;border-radius:24px;background:linear-gradient(180deg,#FF4C57,#B80F1B);display:flex;align-items:center;justify-content:center;${H_}font-size:30px;color:${NAVY};letter-spacing:2px">${r.label}</div><div id="${bb}" style="position:absolute;left:166px;top:12px;height:66px;width:0;border-radius:16px;background:linear-gradient(90deg,${PHASE_COLOR[i + 1]},#15206B);box-shadow:0 0 24px ${PHASE_COLOR[i + 1]}"></div><div style="position:absolute;right:0;top:14px;${H_}font-size:48px;${gold}">${counter(nid("c"), r.t + 0.1, r.n, 0.9)}</div></div>`; }).join("");
  const gt = div(`left:120px;top:1000px;width:840px;height:270px;border-radius:38px;background:#15206B;border:3px solid ${GOLD};box-shadow:0 0 70px rgba(228,32,44,.45);display:flex;flex-direction:column;align-items:center;justify-content:center`, `<div style="${B_}font-size:34px;letter-spacing:5px;color:#fff">JUMLAH KESELURUHAN PENERIMA</div><div id="gts" style="${H_}font-size:150px;line-height:1.15;${yel}">${counter(nid("c"), GRAND_TOTAL.t + 0.1, GRAND_TOTAL.n, 1.7)}</div>`); pop(gt.id, GRAND_TOTAL.t); shine("gts", GRAND_TOTAL.t + 1.4);
  scene("ringkasan", [
    `<div id="${ng}">${mask(620, 164.3, "HAA,", `${B_}font-size:36px;letter-spacing:8px;color:${RED}`)}${popText(680, 164.5, `<span id="nm" style="${H_}font-size:150px;line-height:1.1;${shineCss}">NAMPAK</span>`, "")}${popText(830, 164.9, "TAK?", `${bigText(150)}line-height:1.1`)}</div>`, (shine("nm", 164.7), ""),
    mask(262, 165.7, "JUMLAH PENERIMA MENGIKUT FASA", `${B_}font-size:28px;letter-spacing:5px;color:${RED}`), bars, out(gt),
    karaoke(140, 1310, 800, 36, [["DALAM", 171.1], ["SKOP", 171.44], ["HAL", 171.88], ["EHWAL", 172.2], ["AGAMA", 172.56], ["ISLAM", 172.9], ["NEGERI", 173.2], ["JOHOR", 173.58, true]]),
  ].join(""));
}
// 14 Peranan
{
  const rg = nid("rg"); J(`tl.to('#${rg}',{opacity:0,duration:.3},187.8);`);
  scene("peranan", [
    mask(235, 175.42, "SETIAP GOLONGAN", bigText(68)), mask(322, 176.4, "PERANAN MASING-MASING", `${bigText(48)}${gold}`),
    slot(12, 253, 415, 177.0, -1, "up", 573, 430), `<div id="${rg}">${ROLES.map((r, i) => row({ t: r.t, icon: r.icon, label: r.label, n: -1 }, 870 + i * 108, 96)).join("")}</div>`,
    karaoke(140, 880, 800, 58, [["SETIAP", 188.1], ["KHIDMAT", 188.7], ["ADA", 189.16], ["NILAINYA.", 189.68, true], ["DAN", 190.26], ["SETIAP", 190.74], ["SUMBANGAN", 191.22], ["WAJAR", 192.0], ["DIHARGAI.", 192.52, true]]),
    medal(189.68, W / 2 - 60, 1300, 120, "heart"),
  ].join(""));
}
// 15 Bentuk
{
  const RING = ["mosque", "quran", "cap", "person", "pin", "clipboard", "heart", "spade", "rings", "shield"];
  const ring = RING.map((ic, i) => { const id = nid("rb"); const a0 = (i / 10) * Math.PI * 2 - Math.PI / 2; const t0 = 194.1 + i * 0.32; J(`tl.fromTo('#${id}',{scale:.4,opacity:0},{scale:1,opacity:1,duration:.45,ease:'back.out(1.7)'},${fx(t0)});`);
    // orbit: dijalankan dengan tween objek
    J(`orbit('#${id}',${fx(a0)},193.5,201.5,340,540,840);`);
    return `<div id="${id}" style="position:absolute;left:0;top:0;width:110px;height:110px;border-radius:50%;background:#15206B;border:3px solid ${GOLD};display:flex;align-items:center;justify-content:center;box-shadow:0 0 26px rgba(228,32,44,.4);opacity:0">${svg(ic, 62, GOLD)}</div>`; }).join("");
  const med = div(`left:${W / 2 - 160}px;top:680px;width:320px;height:320px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#1B3F96,#0A1F57);border:6px solid ${GOLD};box-shadow:0 0 80px rgba(228,32,44,.55);display:flex;flex-direction:column;align-items:center;justify-content:center`, `<div id="bkj3" style="${H_}font-size:104px;line-height:1.05;letter-spacing:4px;color:#fff">BKJ</div><div style="${B_}font-size:20px;letter-spacing:2px;color:#fff;margin-top:-4px;white-space:nowrap">BANTUAN KASIH JOHOR</div>`); pop(med.id, 193.6, 0.6); shine("bkj3", 193.8);
  const chips = [1, 2, 3, 4, 5].map((n, i) => { const e = div(`left:${120 + i * 172.5}px;top:1305px;width:150px;height:80px;border-radius:22px;display:flex;align-items:center;justify-content:center;${H_}font-size:28px;letter-spacing:2px;color:#15206B;background:#fff;border:2px solid rgba(20,34,107,.3)`, `FASA ${n}`); pop(e.id, 198.6 + i * 0.05, 0.4); J(`tl.to('#${e.id}',{backgroundColor:'${GOLD}',color:'${NAVY}',borderColor:'${GOLD}',scale:1.06,boxShadow:'0 0 34px ${PHASE_COLOR[n]}',duration:.2},${[199.68, 200.0, 200.3, 200.6, 200.98][i]});`); return out(e); }).join("");
  scene("bentuk", [karaoke(140, 235, 800, 42, [["INILAH", 193.5], ["ANTARA", 193.88], ["BENTUK", 194.3], ["BANTUAN", 194.68, true], ["YANG", 195.08], ["DISALURKAN", 195.28], ["KEPADA", 195.98], ["PELBAGAI", 196.28, true], ["KATEGORI", 197.0, true], ["PENERIMA", 197.54, true]]), ring, out(med), mask(1235, 198.04, "MELALUI BKJ", `${B_}font-size:34px;letter-spacing:5px;color:${INK}`), chips].join(""), 1.0);
}
// 16 Harapan
{
  const p1 = nid("a"), p2 = nid("b"), p3 = nid("c"), gp = nid("gp"), ec = nid("ec");
  J(`tl.to('#${p1}',{opacity:0,duration:.35},208.6);tl.to('#${p2}',{opacity:0,duration:.25},213.0);tl.to('#${gp}',{opacity:0,duration:.4},217.5);tl.fromTo('#${ec}',{opacity:0},{opacity:1,duration:.8},217.7);`);
  const k = (id, html) => `<div id="${id}">${html}</div>`;
  const shn = nid("sh"); J(`tl.fromTo('#${shn}',{backgroundPosition:'115% 0'},{backgroundPosition:'-15% 0',duration:1.1,ease:'power2.inOut'},218.0);`);
  scene("harapan", [
    k(p1, karaoke(140, 270, 800, 58, [["HARAPAN", 201.7], ["KITA,", 202.04, true], ["SEMOGA", 202.78], ["BANTUAN", 203.12], ["INI", 203.48], ["DAPAT", 203.74], ["MEMBERI", 203.98], ["MANFAAT", 204.44, true], ["DAN", 205.02], ["SEDIKIT", 205.32], ["SEBANYAK", 205.8], ["MERINGANKAN", 206.22], ["BEBAN", 207.12, true], ["MEREKA", 207.42], ["YANG", 207.72], ["MENERIMA.", 208.0]])),
    k(gp, slot(13, 120, 330, 208.9, -1, "up", 840, 573) + k(p2, karaoke(140, 960, 800, 50, [["KERAJAAN", 208.9], ["NEGERI", 209.4, true], ["JOHOR", 209.64, true], ["AKAN", 210.04], ["TERUS", 210.26], ["MEMBERI", 210.64], ["PERHATIAN", 211.14], ["KEPADA", 211.66], ["KEBAJIKAN", 211.96, true], ["RAKYAT,", 212.52, true]])) + karaoke(140, 960, 800, 50, [["TERMASUK", 213.2], ["MEREKA", 213.7], ["YANG", 213.88], ["SELAMA", 214.24], ["INI", 214.62], ["BERKHIDMAT", 214.86, true], ["UNTUK", 215.5], ["AGAMA", 215.76, true], ["DAN", 216.26], ["MASYARAKAT.", 216.6, true]])),
    `<div id="${ec}" style="position:absolute;inset:0;opacity:0"><img src="assets/logo_tengah.png" style="position:absolute;left:260px;top:360px;width:560px;height:auto"><div style="position:absolute;left:0;width:${W}px;top:700px;text-align:center;${B_}font-size:30px;letter-spacing:8px;color:${RED}">KERAJAAN NEGERI</div><div style="position:absolute;left:0;width:${W}px;top:750px;text-align:center"><span id="${shn}" style="${H_}font-size:150px;line-height:1.1;${shineCss}">JOHOR</span></div><div style="position:absolute;left:0;width:${W}px;top:940px;text-align:center;${H_}font-size:42px;letter-spacing:4px;color:${INK}">BANTUAN KASIH JOHOR</div><div style="position:absolute;left:0;width:${W}px;top:1010px;text-align:center;${B_}font-size:33px;letter-spacing:4px;color:${INK2}">HAL EHWAL AGAMA ISLAM NEGERI JOHOR</div></div>`,
  ].join(""), 1.03);
}

// ============ Latar, stepper, wipe, audio ============
const accentGlow = PHASE_COLOR.map((c, i) => { const id = `ag${i}`; return { id, c, html: `<div id="${id}" style="position:absolute;left:-300px;top:-300px;width:1100px;height:1100px;border-radius:50%;background:radial-gradient(circle,${c}55 0%,transparent 65%);opacity:${i === 0 ? 1 : 0}"></div>` }; });
const phaseStarts = SCENES.map((s) => s.phase).map((p, i) => [SCENES[i].from, p]).filter((x, i, a) => i === 0 || x[1] !== a[i - 1][1]);
phaseStarts.forEach(([t, p], i) => { if (i === 0) return; const prev = phaseStarts[i - 1][1]; J(`tl.to('#ag${prev}',{opacity:0,duration:.7},${fx(t - 0.1)});tl.to('#ag${p}',{opacity:1,duration:.7},${fx(t - 0.1)});`); });
J(`tl.to('#ag0',{x:60,y:60,duration:${DUR},ease:'sine.inOut'},0);`);
const wave = (y, a, f, ph, o, col) => { let d = `M0 ${H}`; for (let x = 0; x <= W; x += 24) d += ` L${x} ${fx(y + Math.sin(x * f + ph) * a + Math.sin(x * f * 2.3 - ph) * a * 0.35)}`; return `<path d="${d} L${W} ${H}Z" fill="${col}" fill-opacity="${o}"/>`; };
const waves = [[1330, 46, 0.006, 0, 0.13, "#2F55D4", 70], [1450, 58, 0.0045, 2, 0.17, "#E4202C", -50], [1580, 70, 0.0035, 4, 0.22, "#2F55D4", 40]].map(([y, a, f, ph, o, col, dx], i) => { const id = `wv${i}`; J(`tl.fromTo('#${id}',{x:${-Math.abs(dx)}},{x:${Math.abs(dx)},duration:${DUR},ease:'sine.inOut'},0);`); return `<svg id="${id}" width="${W + 200}" height="${H}" viewBox="-100 0 ${W + 200} ${H}" style="position:absolute;left:-100px;top:0;overflow:visible">${wave(y, a, f, ph, o, col)}</svg>`; }).join("");
let sd = 11; const rnd = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
const dust = Array.from({ length: 36 }, (_, i) => { const x = rnd() * W, sp = 18 + rnd() * 50, s = 2 + rnd() * 5, o = 0.25 + rnd() * 0.5, st = rnd() * 1800; const id = `du${i}`; const dist = H + 140; J(`tl.fromTo('#${id}',{y:${fx(1800 - st)}},{y:${-140},duration:${fx((1800 - st + 140) / sp)},ease:'none'},0);tl.fromTo('#${id}',{y:${H + 60}},{y:-140,duration:${fx(dist / sp)},ease:'none',repeat:${Math.ceil(DUR / (dist / sp))}},${fx((1800 - st + 140) / sp)});`); return `<div id="${id}" style="position:absolute;left:${fx(x)}px;top:0;width:${fx(s)}px;height:${fx(s)}px;border-radius:50%;background:#3E63FF;opacity:${fx(o * 0.5)};box-shadow:0 0 ${fx(s * 3)}px ${GOLD}"></div>`; }).join("");
const brackets = [[40, 40, 0], [W - 40, 40, 90], [W - 40, H - 40, 180], [40, H - 40, 270]].map(([x, y, r]) => `<svg width="80" height="80" style="position:absolute;left:${x - 40}px;top:${y - 40}px;transform:rotate(${r}deg);opacity:.55"><path d="M6 70V18Q6 6 18 6H70" stroke="${GOLD}" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`).join("");
const beams = [0, 1].map((i) => { const id = `bm${i}`; J(`tl.fromTo('#${id}',{x:${-450 + i * 620}},{x:${-450 + i * 620 + (14 + i * 8) * DUR % 3000},duration:${DUR},ease:'none'},0);`); return `<div id="${id}" style="position:absolute;top:-300px;height:${H + 600}px;width:${260 + i * 120}px;left:0;transform:skewX(-22deg);background:linear-gradient(90deg,transparent,rgba(255,255,255,.055),transparent)"></div>`; }).join("");
const swoosh = `<svg width="${W}" height="${H}" style="position:absolute;inset:0"><path d="M1080,1420 C905,1485 770,1640 720,1920 L760,1920 C810,1690 935,1545 1080,1478 Z" fill="#D7192D"/><path d="M1080,1478 C935,1545 810,1690 760,1920 L1080,1920 Z" fill="#1B2A7A"/><path d="M0,0 L235,0 C150,40 62,104 0,215 Z" fill="#D7192D"/><path d="M0,0 L175,0 C112,30 44,80 0,160 Z" fill="#1B2A7A"/></svg>`;
J(`tl.fromTo('#swo',{x:12},{x:-12,duration:${DUR},ease:'sine.inOut'},0);`);
const stage = `<div class="clip" data-start="0" data-duration="${DUR}" style="position:absolute;inset:0;background:linear-gradient(180deg,#FFFFFF 0%,#F1F4FC 60%,#E6ECFA 100%);overflow:hidden"><div style="opacity:.28">${accentGlow.map((a) => a.html).join("")}</div>${dust}<div id="swo" style="position:absolute;inset:0">${swoosh}</div></div>`;
const badge = `<div class="clip" data-start="0" data-duration="${DUR}" style="position:absolute;inset:0;z-index:40"><img id="lg" src="assets/logo_tengah.png" style="position:absolute;left:430px;top:150px;width:220px;height:auto"></div>`;
J(`tl.to('#lg',{opacity:0,duration:.4},217.6);`);
const caps = JSON.parse(fs.readFileSync(path.join(root, "assets/captions.json"), "utf8"));
const capHtml = caps.map((c, i) => { const id = `cp${i}`; J(`tl.set('#${id}',{opacity:1},${c.t});tl.fromTo('#${id}>span',{scale:.9},{scale:1,duration:.14,ease:'back.out(2)'},${c.t});tl.set('#${id}',{opacity:0},${c.e});`); return `<div id="${id}" style="position:absolute;left:100px;width:880px;bottom:340px;text-align:center;opacity:0"><span style="display:inline-block;font-family:Sora;font-weight:700;font-style:italic;font-size:56px;line-height:1.2;color:#fff;-webkit-text-stroke:9px #151A3A;paint-order:stroke fill;letter-spacing:1px;word-spacing:16px">${c.w.map(([w, h]) => (h ? `<span style="color:${YELC}">${w}</span>` : w)).join(" ")}</span></div>`; }).join("");
const captions = `<div class="clip" data-start="0" data-duration="${DUR}" style="position:absolute;inset:0;z-index:45">${capHtml}</div>`;
// stepper
const pStart = (p) => SCENES.find((s) => s.phase === p).from;
const pips = [1, 2, 3, 4, 5].map((n, i) => { const id = `pp${n}`, fid = `pf${n}`; const t0 = pStart(n), tn = n < 5 ? pStart(n + 1) : SCENES.find((s) => s.phase === 6).from; J(`tl.fromTo('#${fid}',{opacity:0},{opacity:1,duration:.3},${fx(t0)});tl.to('#pn${n}',{opacity:0,duration:.1},${fx(t0)});tl.to('#${id}',{scale:1.25,duration:.3,ease:'back.out(2)'},${fx(t0)});tl.to('#${id}',{scale:1,duration:.3},${fx(tn)});`); return `${i > 0 ? `<div id="pl${n}" style="width:46px;height:4px;border-radius:2px;background:rgba(20,34,107,.2)"></div>` : ""}<div id="${id}" style="position:relative;width:40px;height:40px;border-radius:50%;border:3px solid rgba(20,34,107,.3);display:flex;align-items:center;justify-content:center;${H_}font-size:28px;color:rgba(20,34,107,.55)"><div id="${fid}" style="position:absolute;inset:-3px;border-radius:50%;background:linear-gradient(180deg,#FF4C57,#B80F1B);box-shadow:0 0 24px ${GOLD};opacity:0;display:flex;align-items:center;justify-content:center;color:${NAVY}">${n}</div><span id="pn${n}">${n}</span></div>`; }).join("");
for (let n = 2; n <= 5; n++) J(`tl.to('#pl${n}',{backgroundColor:'${GOLD}',duration:.3},${fx(pStart(n))});`);
const stepper = `<div class="clip" data-start="20" data-duration="181.4" style="position:absolute;top:272px;left:0;width:${W}px;display:flex;justify-content:center;align-items:center;height:50px"><div id="stp" style="display:flex;align-items:center;opacity:0">${pips}</div></div>`;
J(`tl.fromTo('#stp',{opacity:0},{opacity:1,duration:.5},20);tl.to('#stp',{opacity:0,duration:.4},200.6);`);
const wipes = WIPES.map((b, i) => { const id = `wp${i}`; J(`tl.set('#${id}',{opacity:0},0);tl.set('#${id}',{opacity:1},${fx(b - 0.29)});tl.fromTo('#${id}',{x:-2220},{x:1400,duration:.62,ease:'power2.inOut'},${fx(b - 0.28)});tl.set('#${id}',{opacity:0},${fx(b + 0.36)});`); return `<div id="${id}" style="position:absolute;top:-200px;height:${H + 400}px;width:1900px;left:0;transform:skewX(-18deg);background:linear-gradient(90deg,#1B2A9F 0%,#E4202C 30%,#FF6A73 70%,#FFFFFF 98%);box-shadow:0 0 120px rgba(228,32,44,.8);transform-origin:50% 50%"></div>`; }).join("");
const wipeLayer = `<div class="clip" data-start="0" data-duration="${DUR}" style="position:absolute;inset:0;pointer-events:none;z-index:50;overflow:hidden">${wipes}</div>`;
// audio
const sfx = buildSfx();
const audio = `<audio id="vo" src="assets/vo.mp3" data-start="0" data-duration="217.6" data-track-index="1" data-volume="1"></audio><audio id="bgm" src="assets/bgm.mp3" data-start="0" data-duration="${DUR}" data-track-index="2" data-volume="0.15"></audio>` + sfx.map((s, i) => `<audio id="sf${i}" src="assets/sfx/${s.type}.wav" data-start="${s.t}" data-duration="2.4" data-track-index="${3 + (i % 4)}" data-volume="${s.vol}"></audio>`).join("");

const html = `<!doctype html>
<html lang="ms" data-resolution="portrait">
<head><meta charset="UTF-8"><meta name="viewport" content="width=1080, height=1920">
<script src="assets/gsap.min.js"></script>
<style>
@font-face{font-family:Sora;font-weight:600;src:url(assets/fonts/sora-latin-600-normal.woff2)}
@font-face{font-family:Sora;font-weight:700;src:url(assets/fonts/sora-latin-700-normal.woff2)}
@font-face{font-family:Inter;font-weight:700;src:url(assets/fonts/inter-latin-500-normal.woff2)}
@font-face{font-family:Inter;font-weight:700;src:url(assets/fonts/Inter-Bold.otf)}
@font-face{font-family:Inter;font-weight:600;src:url(assets/fonts/inter-latin-600-normal.woff2)}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1920px;overflow:hidden;background:#FFFFFF}
#root{position:relative;width:1080px;height:1920px;overflow:hidden;font-family:Inter}
.scene{position:absolute;inset:0;transform-origin:50% 45%}
</style></head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${DUR}" data-width="1080" data-height="1920">
${stage}
${sceneHtml.join("\n")}
${topVideos.join("\n")}
${headers.join("\n")}
${stepper}
${wipeLayer}
${badge}
${captions}
${audio}
</div>
<script>
window.__timelines = window.__timelines || {};
const tl = gsap.timeline({ paused: true });
const fmt = (v, d) => v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
function cnt(sel, t, n, dur, dec, pre, suf) { const o = { v: 0 }; const el = document.querySelector(sel); tl.fromTo(o, { v: 0 }, { v: n, duration: dur, ease: 'power3.out', onUpdate() { el.textContent = pre + fmt(dec ? o.v : Math.round(o.v), dec) + suf; } }, t); }
function orbit(sel, a0, t0, t1, r, cx, cy) { const o = { a: a0 }; const el = document.querySelector(sel); const f = () => { el.style.left = (cx + Math.cos(o.a) * r - 55) + 'px'; el.style.top = (cy + Math.sin(o.a) * r - 55) + 'px'; }; f(); tl.fromTo(o, { a: a0 }, { a: a0 + (t1 - t0) * 0.22, duration: t1 - t0, ease: 'none', onUpdate: f }, t0); }
${js.join("\n")}
window.__timelines["main"] = tl;
tl.seek(0);
</script>
</body></html>`;
fs.writeFileSync(path.join(root, "index.html"), html);
console.log("index.html:", (html.length / 1024).toFixed(0), "KB, tweens:", js.length, "sfx:", sfx.length);
