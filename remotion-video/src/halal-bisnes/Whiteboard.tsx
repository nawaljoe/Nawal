// Animasi whiteboard: pen penanda hitam melukis garisan (stroke-dashoffset) + tulisan tangan (wipe).
// Setiap babak ialah senarai elemen {d, w, ...}; masa lukisan diagihkan mengikut "berat" supaya
// lukisan siap sebelum babak tamat dan sentiasa muncul serentak dengan dialog.
import React from "react";
import { MAP_SIL, MAP_BORDERS, MAP_FILLS, MAP_PINS } from "./mapdata";
import { Easing, interpolate, useCurrentFrame, Img, staticFile } from "remotion";

export const INK = "#F6F3EA";
export const GOLD = "#F5D56E";
export const GREEN = "#9FE3B4";

// ---- bentuk asas ----
const circ = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0`;
const rect = (x: number, y: number, w: number, h: number) => `M${x} ${y} h${w} v${h} h${-w} Z`;
// anak panah: garis + kepala (arah dihitung)
const arrow = (pts: [number, number][], head = 22) => {
  const [x1, y1] = pts[pts.length - 2];
  const [x2, y2] = pts[pts.length - 1];
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h1 = [x2 - head * Math.cos(a - 0.45), y2 - head * Math.sin(a - 0.45)];
  const h2 = [x2 - head * Math.cos(a + 0.45), y2 - head * Math.sin(a + 0.45)];
  return `M${pts.map((p) => p.join(" ")).join(" L")} M${h1[0].toFixed(1)} ${h1[1].toFixed(1)} L${x2} ${y2} L${h2[0].toFixed(1)} ${h2[1].toFixed(1)}`;
};
const curveArrow = (d: string, tip: [number, number], from: [number, number], head = 22) => {
  const a = Math.atan2(tip[1] - from[1], tip[0] - from[0]);
  const h1 = [tip[0] - head * Math.cos(a - 0.45), tip[1] - head * Math.sin(a - 0.45)];
  const h2 = [tip[0] - head * Math.cos(a + 0.45), tip[1] - head * Math.sin(a + 0.45)];
  return `${d} M${h1[0].toFixed(1)} ${h1[1].toFixed(1)} L${tip[0]} ${tip[1]} L${h2[0].toFixed(1)} ${h2[1].toFixed(1)}`;
};
const person = (x: number, y: number, s = 1) =>
  `${circ(x, y, 18 * s)} M${x} ${y + 18 * s} V${y + 70 * s} M${x - 28 * s} ${y + 42 * s} L${x} ${y + 34 * s} L${x + 28 * s} ${y + 42 * s} M${x} ${y + 70 * s} L${x - 20 * s} ${y + 110 * s} M${x} ${y + 70 * s} L${x + 20 * s} ${y + 110 * s}`;
const worker = (x: number, y: number) =>
  `${person(x, y)} M${x - 24} ${y - 4} a24 22 0 0 1 48 0 Z`;

type El = {
  d: string;
  w?: number; // berat masa lukisan
  c?: string;
  sw?: number;
  fill?: string; // warna isi (muncul selepas lukis)
  dash?: boolean;
  gap?: number; // jeda sebelum elemen ini (berat)
  lp?: "bob" | "pulse" | "flow"; // gerakan berterusan selepas siap dilukis
};
type Title = { text: string; y: number; size: number; color: string; atFrac: number };


const factory = (x: number, yb: number, k = 1) =>
  `M${x} ${yb} V${yb - 160 * k} L${x + 80 * k} ${yb - 110 * k} V${yb - 160 * k} L${x + 160 * k} ${yb - 110 * k} V${yb - 160 * k} L${x + 240 * k} ${yb - 110 * k} V${yb} Z M${x + 175 * k} ${yb - 130 * k} V${yb - 235 * k} H${x + 220 * k} V${yb - 110 * k} ${rect(x + 95 * k, yb - 60 * k, 50 * k, 60 * k)}`;
const house = (x: number, yb: number, k = 1) =>
  `M${x} ${yb} V${yb - 70 * k} L${x + 45 * k} ${yb - 112 * k} L${x + 90 * k} ${yb - 70 * k} V${yb} Z ${rect(x + 33 * k, yb - 45 * k, 24 * k, 45 * k)}`;
const clip = (x: number, y: number, k = 1) =>
  `${rect(x, y, 60 * k, 76 * k)} M${x + 14 * k} ${y + 22 * k} H${x + 46 * k} M${x + 14 * k} ${y + 40 * k} H${x + 46 * k} M${x + 14 * k} ${y + 58 * k} H${x + 34 * k} M${x + 22 * k} ${y} V${y - 8 * k} H${x + 38 * k} V${y}`;
const route = (sx: number, sy: number, tx: number, ty: number, bend: number, head = 18) => {
  const mx = (sx + tx) / 2, my = (sy + ty) / 2;
  const dx = tx - sx, dy = ty - sy, L = Math.hypot(dx, dy);
  const cx = mx + (-dy / L) * bend, cy = my + (dx / L) * bend;
  const a = Math.atan2(ty - cy, tx - cx);
  const ex = tx - 14 * Math.cos(a), ey = ty - 14 * Math.sin(a);
  return curveArrow(`M${sx} ${sy} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`, [+ex.toFixed(1), +ey.toFixed(1)], [cx, cy], head);
};

type Fill = { d: string; c: string; atFrac: number };
type Scene = { els: El[]; titles: Title[]; fills?: Fill[]; smoke?: [number, number][] };
const mp = MAP_PINS;
const ELEMENTS: Record<string, Scene> = {
  // P — pasaran sekitar kilang / premis
  P: {
    smoke: [[547, 282]],
    els: [
      { d: "M110 400 a370 190 0 1 0 740 0 a370 190 0 1 0 -740 0", w: 4, c: GOLD, sw: 5 },
      { d: factory(350, 520, 1), w: 4 },
      { d: `${house(150, 500, 1)} ${house(255, 530, 0.8)}`, w: 3 },
      { d: `${house(660, 500, 1)} ${house(770, 530, 0.8)}`, w: 3 },
      { d: `${person(470, 220, 0.5)} ${person(520, 220, 0.5)}`, w: 1.5, c: GREEN, lp: "bob" },
    ],
    titles: [
      { text: "PASARAN SEKITAR KILANG", y: 720, size: 56, color: INK, atFrac: 0.25 },
      { text: "ATAU PREMIS", y: 795, size: 56, color: GOLD, atFrac: 0.82 },
    ],
  },
  // A — PASARAN LEBIH LUAS (peta Malaysia dijejak daripada rekaan pengguna, tanpa teks)
  A: {
    smoke: [[207, 338]],
    els: [
      { d: factory(40, 540, 0.85), w: 3 },
      ...MAP_SIL.map((d) => ({ d, w: 4 })),
      { d: MAP_BORDERS, w: 4, sw: 2, c: "rgba(246,243,234,0.75)" },
      { d: Object.values(mp).map(([x, y]) => circ(x, y, 9)).join(" "), w: 1.5, c: GOLD, fill: GOLD, lp: "pulse" },
      { d: route(250, 470, mp.kl[0], mp.kl[1], -30), w: 1.5, c: GOLD, sw: 6, lp: "flow" },
      { d: route(250, 480, mp.jb[0], mp.jb[1], 50), w: 1.5, c: GOLD, sw: 6, lp: "flow" },
      { d: route(250, 450, mp.sw[0], mp.sw[1], -150), w: 3, c: GOLD, sw: 6, lp: "flow" },
      { d: route(250, 440, mp.sb[0], mp.sb[1], -230), w: 3, c: GOLD, sw: 6, lp: "flow" },
      { d: route(250, 430, mp.kd[0], mp.kd[1], -80), w: 2, c: GOLD, sw: 6, lp: "flow" },
    ],
    fills: MAP_FILLS.map((f) => ({ ...f, atFrac: 0.5 })),
    titles: [{ text: "PASARAN LEBIH LUAS", y: 700, size: 64, color: INK, atFrac: 0.55 }],
  },
  // B — PELANGGAN & JUALAN
  B: {
    els: [
      { d: person(130, 240, 1.4), w: 3, lp: "bob" },
      { d: arrow([[235, 390], [300, 390]]), w: 1, c: GOLD },
      { d: "M320 300 H365 L405 470 H570 L610 340 H378", w: 3 },
      { d: `${circ(425, 515, 22)} ${circ(555, 515, 22)}`, w: 1.5 },
      { d: `${rect(450, 390, 50, 50)} M450 410 H500`, w: 1.5, c: GREEN },
      { d: "M650 560 H910 M650 560 V260", w: 2 },
      { d: `${rect(690, 500, 44, 60)} ${rect(755, 440, 44, 120)} ${rect(820, 370, 44, 190)}`, w: 3, c: GOLD, fill: "rgba(245,213,110,0.35)", lp: "pulse" },
      { d: arrow([[675, 470], [760, 395], [815, 410], [905, 290]], 26), w: 3, c: GREEN, sw: 9, lp: "flow" },
    ],
    titles: [
      { text: "PELANGGAN BAHARU", y: 715, size: 56, color: INK, atFrac: 0.3 },
      { text: "JUALAN MENINGKAT", y: 790, size: 56, color: GOLD, atFrac: 0.7 },
    ],
  },
  // C — ZAKAT (bagi orang Islam, boleh bayar zakat)
  C: {
    els: [
      { d: "M50 320 H270 L250 260 H70 Z M110 320 v-60 M170 320 v-60", w: 2 },
      { d: `M75 320 V540 H245 V320 ${rect(130, 420, 70, 120)} ${rect(88, 350, 28, 28)}`, w: 3 },
      { d: arrow([[295, 520], [345, 440], [375, 470], [445, 360]], 24), w: 2.5, c: GREEN, sw: 9, lp: "flow" },
      { d: "M530 360 H650 V520 Q650 565 610 565 H570 Q530 565 530 520 Z M560 360 H620", w: 3 },
      { d: "M585 440 a34 34 0 1 0 28 56 a27 27 0 1 1 -28 -56", w: 2, c: GOLD, fill: "rgba(245,213,110,0.55)", lp: "pulse" },
      { d: circ(590, 300, 28), w: 1.5, c: GOLD, fill: "rgba(245,213,110,0.35)" },
      { d: arrow([[675, 470], [765, 470]]), w: 1.5, c: GOLD },
      { d: `${person(815, 400, 0.9)} ${person(870, 420, 0.8)} ${person(920, 400, 0.9)}`, w: 3, lp: "bob" },
    ],
    titles: [
      { text: "BAGI ORANG ISLAM", y: 715, size: 58, color: INK, atFrac: 0.3 },
      { text: "BOLEH BAYAR ZAKAT", y: 790, size: 58, color: GOLD, atFrac: 0.64 },
    ],
  },
  // D — PELUANG PEKERJAAN
  D: {
    smoke: [[237, 338]],
    els: [
      { d: "M50 560 V400 L125 450 V400 L200 450 V400 L275 450 V560 Z M215 450 V340 H260 V450", w: 3 },
      { d: worker(380, 410), w: 3, lp: "bob" },
      { d: worker(470, 410), w: 3, lp: "bob" },
      { d: worker(560, 410), w: 3, lp: "bob" },
      { d: arrow([[330, 610], [480, 610], [600, 610]]), w: 1, c: GREEN },
      { d: arrow([[665, 540], [725, 450], [775, 480], [890, 330]], 26), w: 3, c: GREEN, sw: 9, lp: "flow" },
      { d: `${circ(705, 575, 26)} ${circ(775, 575, 26)} ${circ(845, 575, 26)}`, w: 2, c: GOLD, fill: "rgba(245,213,110,0.4)", lp: "pulse" },
    ],
    titles: [
      { text: "PELUANG PEKERJAAN", y: 715, size: 58, color: INK, atFrac: 0.4 },
      { text: "ANAK-ANAK TEMPATAN", y: 790, size: 54, color: GOLD, atFrac: 0.62 },
    ],
  },
  // Q — kongsi projek & kerja
  Q: {
    smoke: [[198, 370]],
    els: [
      { d: factory(40, 560, 0.8), w: 3 },
      { d: `${house(340, 560, 0.9)} ${house(470, 560, 0.9)} ${house(600, 560, 0.9)}`, w: 3 },
      { d: `${clip(352, 330, 0.9)} ${clip(482, 330, 0.9)} ${clip(612, 330, 0.9)}`, w: 2, c: GREEN, lp: "bob" },
      { d: arrow([[250, 470], [320, 470]]), w: 1, c: GOLD },
      { d: `${circ(820, 360, 100)} ${circ(820, 360, 66)} ${circ(820, 360, 32)}`, w: 4, c: GOLD, sw: 7, lp: "pulse" },
      { d: arrow([[600, 215], [810, 350]], 26), w: 2, c: GREEN, sw: 9, lp: "flow" },
    ],
    titles: [
      { text: "KONGSI PROJEK & KERJA", y: 715, size: 56, color: INK, atFrac: 0.2 },
      { text: "ITULAH SASARANNYA", y: 790, size: 56, color: GOLD, atFrac: 0.7 },
    ],
  },
  // E — KEYAKINAN HALAL
  E: {
    els: [
      { d: `${rect(55, 420, 150, 140)} M55 450 H205 M105 420 V450 M155 420 V450`, w: 2.5 },
      { d: arrow([[225, 490], [285, 490]]), w: 1, c: GOLD },
      { d: `${rect(300, 120, 240, 440)} ${rect(330, 190, 40, 40)} M395 210 H505 ${rect(330, 300, 40, 40)} M395 320 H505 ${rect(330, 410, 40, 40)} M395 430 H505`, w: 4 },
      { d: "M338 210 L350 224 L368 196 M338 320 L350 334 L368 306 M338 430 L350 444 L368 416", w: 2, c: GREEN, sw: 9, lp: "pulse" },
      { d: "M720 130 L850 175 V300 C850 385 795 430 720 465 C645 430 590 385 590 300 V175 Z", w: 4 },
      { d: "M655 300 L705 350 L790 235", w: 2, c: GREEN, sw: 16, lp: "pulse" },
    ],
    titles: [
      { text: "PENGESAHAN HALAL", y: 735, size: 58, color: INK, atFrac: 0.4 },
      { text: "KEYAKINAN PENGGUNA", y: 795, size: 50, color: GOLD, atFrac: 0.7 },
    ],
  },
  // F — Jabatan Agama Islam Negeri Johor: wakil datang, disahkan dalam mesyuarat
  F: {
    els: [
      { d: `M60 560 V400 H320 V560 Z M60 400 H320 M95 400 V560 M145 400 V560 M235 400 V560 M285 400 V560 ${rect(165, 470, 50, 90)} M120 400 a70 70 0 0 1 140 0`, w: 5 },
      { d: `M190 330 V285 ${circ(190, 272, 12)}`, w: 1, c: GOLD },
      { d: `${person(420, 300, 1.2)} ${clip(455, 365, 0.7)}`, w: 3, lp: "bob" },
      { d: arrow([[330, 480], [395, 480]]), w: 1, c: GOLD },
      { d: "M560 560 H920 M600 560 V620 M880 560 V620", w: 2 },
      { d: `${person(630, 390, 0.8)} ${person(740, 390, 0.8)} ${person(850, 390, 0.8)}`, w: 3, lp: "bob" },
      { d: `${circ(740, 240, 62)}`, w: 2, c: GOLD, sw: 7, lp: "pulse" },
      { d: "M712 240 L734 264 L774 212", w: 1.5, c: GREEN, sw: 14, lp: "pulse" },
    ],
    titles: [
      { text: "JABATAN AGAMA ISLAM", y: 690, size: 54, color: INK, atFrac: 0.03 },
      { text: "NEGERI JOHOR", y: 750, size: 54, color: GOLD, atFrac: 0.17 },
      { text: "WAKIL & MESYUARAT", y: 810, size: 50, color: INK, atFrac: 0.42 },
      { text: "KEWIBAWAAN MENGESAHKAN", y: 868, size: 46, color: GOLD, atFrac: 0.78 },
    ],
  },
};

const ease = Easing.inOut(Easing.cubic);

export const Whiteboard: React.FC<{ id: string; frames: number }> = ({ id, frames }) => {
  const frame = useCurrentFrame();
  const { els, titles, fills, smoke } = ELEMENTS[id];
  const drawEnd = frames * 0.7; // lukisan siap pada 70% babak
  const totalW = els.reduce((s, e) => s + (e.w ?? 1) + (e.gap ?? 0), 0);
  let acc = 0;
  const timed = els.map((e) => {
    const start = ((acc + (e.gap ?? 0)) / totalW) * drawEnd + 4;
    acc += (e.w ?? 1) + (e.gap ?? 0);
    const dur = ((e.w ?? 1) / totalW) * drawEnd * 0.95;
    return { e, start, dur };
  });
  const drift = 1 + 0.035 * (frame / frames); // zum perlahan sepanjang babak
  const clampI = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
  return (
    <svg viewBox="0 0 960 900" width="100%" height="100%" style={{ opacity: 1, overflow: "visible", transform: `scale(${drift})`, transformOrigin: "50% 45%" }}>
      <defs>
        <filter id="wob" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence baseFrequency="0.018" numOctaves="2" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="4" result="d" />
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="3" result="g" />
          <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -1.7 0 0 0 1.72" result="m" />
          <feComposite in="d" in2="m" operator="in" />
        </filter>
      </defs>
      {fills && (
        <g filter="url(#wob)">
          {fills.map((f, i) => (
            <path key={i} d={f.d} fill={f.c} opacity={interpolate(frame, [f.atFrac * frames, f.atFrac * frames + 14], [0, 1], clampI)} />
          ))}
        </g>
      )}
      <g filter="url(#wob)" strokeLinecap="round" strokeLinejoin="round">
        {timed.map(({ e, start, dur }, i) => {
          const p = ease(interpolate(frame, [start, start + dur], [0, 1], clampI));
          const fillOp = e.fill ? interpolate(frame, [start + dur, start + dur + 8], [0, 1], clampI) : 0;
          const live = interpolate(frame, [start + dur, start + dur + 12], [0, 1], clampI); // gerakan bermula selepas siap
          const t = frame - (start + dur);
          let tf: string | undefined;
          if (e.lp === "bob") tf = `translateY(${Math.sin(t / 7 + i * 1.7) * 7 * live}px)`;
          if (e.lp === "pulse") tf = `scale(${1 + Math.sin(t / 9 + i) * 0.06 * live})`;
          return (
            <g key={i} style={{ transform: tf, transformBox: "fill-box", transformOrigin: "50% 50%" }}>
              {e.fill && <path d={e.d} fill={e.fill} stroke="none" opacity={fillOp} />}
              <path
                d={e.d}
                pathLength={1}
                fill="none"
                stroke={e.c ?? INK}
                strokeWidth={e.sw ?? 6}
                strokeDasharray="1 1"
                strokeDashoffset={1 - p}
              />
              {e.lp === "flow" && live > 0 && (
                <path
                  d={e.d}
                  pathLength={1}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth={(e.sw ?? 6) + 2}
                  opacity={0.9 * live}
                  strokeDasharray="0.09 0.91"
                  strokeDashoffset={-((t / 48) % 1)}
                />
              )}
            </g>
          );
        })}
      </g>
      {smoke &&
        frame > drawEnd * 0.3 &&
        smoke.flatMap(([sx, sy], j) =>
          [0, 1, 2].map((k) => {
            const u = (frame / 55 + k / 3 + j * 0.2) % 1;
            return (
              <circle key={`${j}-${k}`} cx={sx + Math.sin(u * 6 + k) * 9} cy={sy - u * 80} r={7 + u * 16} fill="none" stroke={INK} strokeWidth={3} opacity={(1 - u) * 0.55} />
            );
          }),
        )}
      {titles.map((tt, i) => {
        const size = Math.min(tt.size, 820 / (tt.text.length * 0.7));
        const s0 = tt.atFrac * frames;
        const tw = tt.text.length * size * 0.7;
        const x0 = 480 - tw / 2;
        const pr = interpolate(frame, [s0, s0 + 14], [0, 1], clampI);
        const rise = (1 - ease(pr)) * 14;
        return (
          <g key={i}>
            <clipPath id={`tc${id}${i}`}>
              <rect x={x0 - 14} y={tt.y - size * 1.05} width={pr * (tw + 28)} height={size * 1.5} />
            </clipPath>
            <text
              x="480"
              y={tt.y + rise}
              textAnchor="middle"
              fontFamily="Sora, sans-serif"
              fontWeight={700}
              fontSize={size}
              fill={tt.color}
              clipPath={`url(#tc${id}${i})`}
              letterSpacing="1"
              style={{ filter: "drop-shadow(0 3px 4px rgba(0,0,0,0.55))" }}
            >
              {tt.text}
            </text>
          </g>
        );
      })}
      {id === "E" && (
        <foreignObject x="610" y="495" width="220" height="200" style={{ overflow: "visible" }}>
          <Img
            src={staticFile("halal-bisnes/halal.png")}
            style={{
              width: 170,
              height: 163,
              marginLeft: 25,
              opacity: interpolate(frame, [frames * 0.55, frames * 0.65], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}
          />
        </foreignObject>
      )}
    </svg>
  );
};

export const WB_IDS = Object.keys(ELEMENTS);
