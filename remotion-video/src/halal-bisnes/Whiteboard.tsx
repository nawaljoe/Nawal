// Animasi whiteboard: pen penanda hitam melukis garisan (stroke-dashoffset) + tulisan tangan (wipe).
// Setiap babak ialah senarai elemen {d, w, ...}; masa lukisan diagihkan mengikut "berat" supaya
// lukisan siap sebelum babak tamat dan sentiasa muncul serentak dengan dialog.
import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig, Img, staticFile } from "remotion";

export const INK = "#14171F";
export const GOLD = "#C9A24B";
export const GREEN = "#1F7A4D";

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
};
type Title = { text: string; y: number; size: number; color: string; atFrac: number };

const ELEMENTS: Record<string, { els: El[]; titles: Title[] }> = {
  // A — PASARAN LEBIH LUAS
  A: {
    els: [
      { d: "M60 560 V400 L140 450 V400 L220 450 V400 L300 450 V560 Z", w: 3 },
      { d: "M240 450 V330 H290 V450 M262 305 c-20 -25 25 -40 0 -65 c-15 -20 20 -30 15 -50", w: 2 },
      { d: `${rect(130, 500, 44, 60)} ${rect(80, 480, 28, 28)} ${rect(230, 490, 40, 30)}`, w: 1.5 },
      { d: `${rect(345, 500, 70, 60)} M345 522 H415 M370 500 V522`, w: 1.5, c: GREEN },
      { d: curveArrow("M335 470 C 430 400 520 370 600 335", [602, 334], [560, 352]), w: 2.5, c: GOLD, sw: 9 },
      { d: "M650 120 L690 110 L715 150 L700 200 L725 260 L745 330 L725 395 L690 420 L668 380 L676 330 L650 270 L638 200 Z", w: 3 },
      { d: "M780 250 L850 215 L915 235 L935 300 L910 370 L850 400 L795 370 L775 310 Z", w: 3 },
      { d: `${circ(700, 205, 9)} ${circ(722, 335, 9)} ${circ(852, 305, 9)} ${circ(690, 150, 9)}`, w: 1.5, c: GOLD, fill: GOLD },
      { d: curveArrow("M740 330 C 780 270 800 290 825 300", [828, 302], [815, 296], 18), w: 2, c: GOLD, dash: true },
      { d: curveArrow("M690 260 C 700 235 710 225 704 214", [703, 212], [704, 220], 14), w: 1.2, c: GOLD, dash: true },
    ],
    titles: [{ text: "PASARAN LEBIH LUAS", y: 740, size: 64, color: INK, atFrac: 0.72 }],
  },
  // B — PELANGGAN & JUALAN
  B: {
    els: [
      { d: person(130, 240, 1.4), w: 3 },
      { d: arrow([[235, 390], [300, 390]]), w: 1, c: GOLD },
      { d: "M320 300 H365 L405 470 H570 L610 340 H378", w: 3 },
      { d: `${circ(425, 515, 22)} ${circ(555, 515, 22)}`, w: 1.5 },
      { d: `${rect(450, 390, 50, 50)} M450 410 H500`, w: 1.5, c: GREEN },
      { d: "M650 560 H910 M650 560 V260", w: 2 },
      { d: `${rect(690, 500, 44, 60)} ${rect(755, 440, 44, 120)} ${rect(820, 370, 44, 190)}`, w: 3, c: GOLD, fill: "rgba(201,162,75,0.35)" },
      { d: arrow([[675, 470], [760, 395], [815, 410], [905, 290]], 26), w: 3, c: GREEN, sw: 9 },
    ],
    titles: [
      { text: "PELANGGAN BAHARU", y: 715, size: 56, color: INK, atFrac: 0.3 },
      { text: "POTENSI JUALAN MENINGKAT", y: 785, size: 48, color: GOLD, atFrac: 0.66 },
    ],
  },
  // C — ZAKAT / MANFAAT
  C: {
    els: [
      { d: "M50 320 H270 L250 260 H70 Z M110 320 v-60 M170 320 v-60", w: 2 },
      { d: `M75 320 V540 H245 V320 ${rect(130, 420, 70, 120)} ${rect(88, 350, 28, 28)}`, w: 3 },
      { d: arrow([[295, 520], [345, 440], [375, 470], [445, 360]], 24), w: 2.5, c: GREEN, sw: 9 },
      { d: "M530 360 H650 V520 Q650 565 610 565 H570 Q530 565 530 520 Z M560 360 H620", w: 3 },
      { d: "M585 440 a34 34 0 1 0 28 56 a27 27 0 1 1 -28 -56", w: 2, c: GOLD, fill: "rgba(201,162,75,0.55)" },
      { d: circ(590, 300, 28), w: 1.5, c: GOLD, fill: "rgba(201,162,75,0.35)" },
      { d: arrow([[675, 470], [765, 470]]), w: 1.5, c: GOLD },
      { d: `${person(815, 400, 0.9)} ${person(870, 420, 0.8)} ${person(920, 400, 0.9)}`, w: 3 },
    ],
    titles: [
      { text: "PERNIAGAAN BERKEMBANG", y: 690, size: 54, color: INK, atFrac: 0.35 },
      { text: "LEBIH BANYAK MANFAAT", y: 745, size: 46, color: GOLD, atFrac: 0.68 },
      { text: "KEPADA MASYARAKAT", y: 798, size: 46, color: GOLD, atFrac: 0.76 },
    ],
  },
  // D — PELUANG PEKERJAAN
  D: {
    els: [
      { d: "M50 560 V400 L125 450 V400 L200 450 V400 L275 450 V560 Z M215 450 V340 H260 V450", w: 3 },
      { d: worker(380, 410), w: 3 },
      { d: worker(470, 410), w: 3 },
      { d: worker(560, 410), w: 3 },
      { d: arrow([[330, 610], [480, 610], [600, 610]]), w: 1, c: GREEN },
      { d: arrow([[665, 540], [725, 450], [775, 480], [890, 330]], 26), w: 3, c: GREEN, sw: 9 },
      { d: `${circ(705, 575, 26)} ${circ(775, 575, 26)} ${circ(845, 575, 26)}`, w: 2, c: GOLD, fill: "rgba(201,162,75,0.4)" },
    ],
    titles: [
      { text: "PELUANG PEKERJAAN", y: 715, size: 58, color: INK, atFrac: 0.35 },
      { text: "EKONOMI TEMPATAN", y: 785, size: 50, color: GOLD, atFrac: 0.72 },
    ],
  },
  // E — KEYAKINAN HALAL
  E: {
    els: [
      { d: `${rect(55, 420, 150, 140)} M55 450 H205 M105 420 V450 M155 420 V450`, w: 2.5 },
      { d: arrow([[225, 490], [285, 490]]), w: 1, c: GOLD },
      { d: `${rect(300, 120, 240, 440)} ${rect(330, 190, 40, 40)} M395 210 H505 ${rect(330, 300, 40, 40)} M395 320 H505 ${rect(330, 410, 40, 40)} M395 430 H505`, w: 4 },
      { d: "M338 210 L350 224 L368 196 M338 320 L350 334 L368 306 M338 430 L350 444 L368 416", w: 2, c: GREEN, sw: 9 },
      { d: "M720 130 L850 175 V300 C850 385 795 430 720 465 C645 430 590 385 590 300 V175 Z", w: 4 },
      { d: "M655 300 L705 350 L790 235", w: 2, c: GREEN, sw: 16 },
    ],
    titles: [
      { text: "PENGESAHAN HALAL", y: 735, size: 58, color: INK, atFrac: 0.4 },
      { text: "KEYAKINAN PENGGUNA", y: 795, size: 50, color: GOLD, atFrac: 0.7 },
    ],
  },
};

const ease = Easing.inOut(Easing.cubic);

export const Whiteboard: React.FC<{ id: string; frames: number }> = ({ id, frames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { els, titles } = ELEMENTS[id];
  const drawEnd = frames * 0.7; // lukisan siap pada 70% babak
  const totalW = els.reduce((s, e) => s + (e.w ?? 1) + (e.gap ?? 0), 0);
  let acc = 0;
  const timed = els.map((e) => {
    const start = ((acc + (e.gap ?? 0)) / totalW) * drawEnd + 4;
    acc += (e.w ?? 1) + (e.gap ?? 0);
    const dur = ((e.w ?? 1) / totalW) * drawEnd * 0.95;
    return { e, start, dur };
  });
  const pop = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" });
  const exit = interpolate(frame, [frames - 8, frames], [1, 0], { extrapolateLeft: "clamp" });
  void fps;
  return (
    <svg viewBox="0 0 960 830" width="100%" height="100%" style={{ opacity: 1 }}>
      <defs>
        <filter id="wob" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence baseFrequency="0.018" numOctaves="2" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="3.5" />
        </filter>
      </defs>
      <g filter="url(#wob)" strokeLinecap="round" strokeLinejoin="round">
        {timed.map(({ e, start, dur }, i) => {
          const p = ease(interpolate(frame, [start, start + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
          const fillOp = e.fill ? interpolate(frame, [start + dur, start + dur + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
          return (
            <g key={i}>
              {e.fill && <path d={e.d} fill={e.fill} stroke="none" opacity={fillOp} />}
              <path
                d={e.d}
                pathLength={1}
                fill="none"
                stroke={e.c ?? INK}
                strokeWidth={e.sw ?? 6}
                strokeDasharray={e.dash ? "0.02 0.02" : "1 1"}
                strokeDashoffset={e.dash ? 0 : 1 - p}
                opacity={e.dash ? (p > 0 ? 1 : 0) : 1}
                style={e.dash ? { clipPath: undefined } : undefined}
              />
            </g>
          );
        })}
      </g>
      {titles.map((t, i) => {
        const s = t.atFrac * frames;
        const w = interpolate(frame, [s, s + 14], [0, 960], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <g key={i}>
            <clipPath id={`tc${id}${i}`}>
              <rect x="0" y={t.y - t.size} width={w} height={t.size * 1.4} />
            </clipPath>
            <text
              x="480"
              y={t.y}
              textAnchor="middle"
              fontFamily="PermanentMarker, Sora, sans-serif"
              fontSize={t.size}
              fill={t.color}
              clipPath={`url(#tc${id}${i})`}
              letterSpacing="1"
            >
              {t.text}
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
