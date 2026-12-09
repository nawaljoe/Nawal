import React from "react";
import { AbsoluteFill } from "remotion";
import { Icon } from "./Icons";
import {
  F2_ROWS, F2_TOTAL, F4A_ROWS, F4B_ROWS, F4_TOTAL, F5A_ROWS, F5B_ROWS, F5_JENAZAH_CHIPS, F5_TOTAL,
  GRAND_TOTAL, ROLES, SUMMARY, PHASE_COLOR, type IconName, type Row,
} from "./cues";
import { Counter, Karaoke, Mask, PhaseHeader, PhotoSlot, Pill, Pop, RowCard, Scene, Shine, Sub, TotalBar, GOLD_TEXT, accentAt } from "./ui";
import { FONT_B, FONT_H, GOLD, GOLD_LIGHT, NAVY, W, clamp, easeBack, easeInOut, easeOut, lerp, prog } from "./util";

type T = { t: number };
const C: React.CSSProperties = { position: "absolute", left: 0, width: W, textAlign: "center" };
const fade = (t: number, a: number, d = 0.25) => 1 - prog(t, a, d);
const slotX = (w: number) => (W - w) / 2;
const Medal: React.FC<{ t: number; t0: number; x: number; y: number; size: number; icon: IconName }> = ({ t, t0, x, y, size, icon }) => (
  <Pop t={t} t0={t0} style={{ position: "absolute", left: x, top: y, width: size, height: size, borderRadius: "50%", background: `linear-gradient(180deg,${GOLD_LIGHT},${GOLD})`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 40px rgba(242,193,78,0.7), 0 14px 30px rgba(0,0,0,0.4)" }}>
    <Icon name={icon} size={size * 0.6} color={NAVY} />
  </Pop>
);

// ============ 1. HOOK ============
export const Hook: React.FC<T> = ({ t }) => (
  <Scene t={t} id="hook" zoom={[1, 1.07]}>
    <Mask t={t} t0={0.0} style={{ ...C, top: 290 }}><div style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 62, letterSpacing: 8, color: "#fff" }}>JANGAN INGAT</div></Mask>
    <Pop t={t} t0={0.62} d={0.55} style={{ ...C, top: 370 }}>
      <Shine t={t} t0={0.8} style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 270, lineHeight: 1.05, letterSpacing: 6, filter: "drop-shadow(0 0 40px rgba(242,193,78,0.6))" }}>BKJ</Shine>
    </Pop>
    <Mask t={t} t0={0.95} style={{ ...C, top: 668 }}><div style={{ fontFamily: FONT_B, fontWeight: 600, fontSize: 28, letterSpacing: 9, color: GOLD_LIGHT }}>BANTUAN KASIH JOHOR</div></Mask>
    <Mask t={t} t0={1.3} style={{ ...C, top: 745 }}><div style={{ fontFamily: FONT_H, fontWeight: 600, fontSize: 44, color: "rgba(255,255,255,0.85)" }}>NI SETAKAT UNTUK</div></Mask>
    <Mask t={t} t0={1.86} style={{ ...C, top: 815 }}><div style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 68, color: "#fff", lineHeight: 1.1 }}>PEGAWAI MASJID</div></Mask>
    <Mask t={t} t0={2.5} style={{ ...C, top: 895 }}><div style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 68, ...GOLD_TEXT, lineHeight: 1.1 }}>& SURAU JE?</div></Mask>
    <PhotoSlot t={t} n={1} x={60} y={1010} t0={2.2} rot={-1.2} />
  </Scene>
);

// ============ 2. TEASER KUBUR ============
export const Kubur: React.FC<T> = ({ t }) => (
  <Scene t={t} id="kubur" zoom={[1.02, 1.0]}>
    <Mask t={t} t0={4.58} style={{ ...C, top: 235 }}><div style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 96, color: "#fff" }}>SUKARELAWAN</div></Mask>
    <Mask t={t} t0={5.18} style={{ ...C, top: 340 }}><Shine t={t} t0={5.3} style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 84 }}>PENGGALI KUBUR</Shine></Mask>
    <PhotoSlot t={t} n={2} x={slotX(600)} y={500} t0={5.0} rot={-2} from="zoom" />
    <Medal t={t} t0={6.2} x={735} y={470} size={150} icon="heart" />
    <div style={{ position: "absolute", left: 110, top: 1300, width: 860 }}>
      <Karaoke t={t} size={50} words={[["PUN", 6.0], ["TERMASUK", 6.2], ["ANTARA", 6.76], ["GOLONGAN", 7.04], ["YANG", 7.46], ["DISANTUNI", 7.58, true]]} />
    </div>
  </Scene>
);

// ============ 3. GAMBARAN ============
const GRID: IconName[] = ["mosque", "quran", "cap", "pin", "clipboard", "shield", "rings", "spade"];
export const Overview: React.FC<T> = ({ t }) => {
  const nodes = [10.7, 11.25, 11.55, 11.8, 12.06];
  const line = easeInOut(prog(t, 10.85, 1.2));
  return (
    <Scene t={t} id="overview">
      <Mask t={t} t0={8.92} style={{ ...C, top: 255 }}><div style={{ fontFamily: FONT_B, fontWeight: 600, fontSize: 32, letterSpacing: 5, color: GOLD_LIGHT }}>KALAU KITA TENGOK DARI</div></Mask>
      <div style={{ position: "absolute", left: 150, top: 438, width: 780, height: 6, background: "rgba(255,255,255,0.15)", borderRadius: 3 }}>
        <div style={{ width: `${line * 100}%`, height: "100%", background: `linear-gradient(90deg,${GOLD},${GOLD_LIGHT})`, borderRadius: 3, boxShadow: `0 0 18px ${GOLD}` }} />
      </div>
      {nodes.map((nt, i) => (
        <Pop key={i} t={t} t0={nt} d={0.4} style={{ position: "absolute", left: 150 + i * 195 - 45, top: 396, width: 90, height: 90, borderRadius: "50%", background: `linear-gradient(180deg,${GOLD_LIGHT},${GOLD})`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: NAVY, boxShadow: `0 0 30px ${PHASE_COLOR[i + 1]}` }}>
          <div style={{ fontFamily: FONT_B, fontWeight: 600, fontSize: 14, letterSpacing: 2, marginBottom: -4 }}>FASA</div>
          <div style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 38 }}>{i + 1}</div>
        </Pop>
      ))}
      <Mask t={t} t0={12.74} style={{ ...C, top: 545 }}><div style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 60, color: "#fff" }}>BANYAK KATEGORI</div></Mask>
      <Mask t={t} t0={13.3} style={{ ...C, top: 620 }}><div style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 60, ...GOLD_TEXT }}>PENERIMA</div></Mask>
      {GRID.map((ic, i) => {
        const col = i % 4, row = Math.floor(i / 4);
        return (
          <Pop key={i} t={t} t0={13.2 + i * 0.4} d={0.45} style={{ position: "absolute", left: 105 + col * 213, top: 745 + row * 190 + Math.sin(t * 1.4 + i) * 5, width: 150, height: 150, borderRadius: "50%", background: "rgba(255,255,255,0.08)", border: `3px solid ${GOLD}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 30px rgba(242,193,78,0.3)" }}>
            <Icon name={ic} size={84} color={GOLD} />
          </Pop>
        );
      })}
      <Mask t={t} t0={15.0} style={{ ...C, top: 1115 }}><div style={{ fontFamily: FONT_B, fontWeight: 600, fontSize: 30, letterSpacing: 6, color: GOLD_LIGHT }}>DALAM SKOP</div></Mask>
      <Mask t={t} t0={15.3} style={{ ...C, top: 1165 }}><div style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 56, color: "#fff", lineHeight: 1.1 }}>HAL EHWAL AGAMA ISLAM</div></Mask>
      <Mask t={t} t0={15.9} style={{ ...C, top: 1240 }}><div style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 56, ...GOLD_TEXT, lineHeight: 1.1 }}>NEGERI JOHOR</div></Mask>
      <Pill t={t} t0={17.0} x={150} y={1345} w={780} h={80} size={30} text="TURUT MENERIMA BANTUAN" />
    </Scene>
  );
};

// ============ 4. FASA 1 ============
export const Fasa1: React.FC<T> = ({ t }) => {
  const tile = (x: number, t0: number, content: React.ReactNode, label: string) => (
    <Pop t={t} t0={t0} style={{ position: "absolute", left: x, top: 1185, width: 270, height: 170, borderRadius: 28, background: "linear-gradient(160deg,rgba(255,255,255,0.16),rgba(255,255,255,0.06))", border: "2px solid rgba(255,255,255,0.25)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6 }}>
      <div style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 52, ...GOLD_TEXT }}>{content}</div>
      <div style={{ fontFamily: FONT_B, fontWeight: 600, fontSize: 20, letterSpacing: 2, color: "rgba(255,255,255,0.8)" }}>{label}</div>
    </Pop>
  );
  return (
    <Scene t={t} id="fasa1">
      <div style={{ opacity: fade(t, 21.1, 0.2) }}>
        <div style={{ position: "absolute", left: 110, top: 760, width: 860 }}>
          <Karaoke t={t} size={92} words={[["JOM", 19.2], ["KITA", 19.8], ["TENGOK", 20.1], ["SATU-SATU", 20.4, true]]} />
        </div>
      </div>
      <Mask t={t} t0={21.28} style={{ ...C, top: 560, opacity: fade(t, 22.9, 0.3) }}><div style={{ fontFamily: FONT_B, fontWeight: 600, fontSize: 38, letterSpacing: 8, color: GOLD_LIGHT }}>KITA MULA DENGAN</div></Mask>
      <Sub t={t} t0={24.0}>SUMBANGAN MAKANAN PELAJAR ASNAF</Sub>
      <PhotoSlot t={t} n={3} x={slotX(620)} y={385} t0={24.2} rot={-1.5} />
      <Medal t={t} t0={24.7} x={745} y={370} size={140} icon="bowl" />
      {tile(60, 25.6, <Counter t={t} t0={25.7} n={12024} dur={1.4} />, "PELAJAR ASNAF")}
      {tile(355, 28.5, <Counter t={t} t0={28.6} n={276} dur={1.0} />, "SEKOLAH MENENGAH")}
      {tile(650, 31.9, <Counter t={t} t0={32.0} n={2.52} dur={1.2} dec={2} prefix="RM" />, "JUTA PERUNTUKAN")}
      <Pill t={t} t0={33.6} x={60} y={1385} w={860} h={76} size={25} icon="bowl" text="RM7.00 SEHARI · 30 HARI · 1 OKT 2025" dark />
    </Scene>
  );
};

// ============ 5. FASA 2 ============
export const Fasa2: React.FC<T> = ({ t }) => (
  <Scene t={t} id="fasa2">
    <Sub t={t} t0={40.0} t1={53.7}>PENERIMA <span style={{ color: GOLD, textShadow: t > 42.4 ? `0 0 24px ${GOLD}` : "none" }}>ELAUN</span></Sub>
    <Sub t={t} t0={53.86} size={32}>DISALURKAN SEBANYAK <span style={{ fontFamily: FONT_H, fontSize: 54, color: GOLD, textShadow: `0 0 28px ${GOLD}`, display: "inline-block", transform: `scale(${t > 54.7 ? lerp(1.5, 1, easeOut(prog(t, 54.7, 0.4))) : 1})` }}>{t > 55.1 ? "2×" : t > 54.7 ? "1×" : ""}</span></Sub>
    <PhotoSlot t={t} n={4} x={60} y={380} t0={40.4} rot={1} from="left" />
    {F2_ROWS.map((r, i) => <RowCard key={i} t={t} row={r} y={680 + i * 112} h={100} accent={PHASE_COLOR[2]} />)}
    <TotalBar t={t} t0={F2_TOTAL.t} n={F2_TOTAL.n} label="JUMLAH" y={1362} h={100} />
  </Scene>
);

// ============ 6. FASA 3 ============
const STRIP: IconName[] = ["mosque", "quran", "cap", "pin", "clipboard", "quran"];
export const Fasa3: React.FC<T> = ({ t }) => {
  const done = t >= 60.72;
  return (
    <Scene t={t} id="fasa3">
      <Sub t={t} t0={58.3} t1={61.9}>PENYALURAN ELAUN DITERUSKAN</Sub>
      <Pop t={t} t0={58.5} style={{ position: "absolute", left: 60, top: 385, width: 860, height: 150, borderRadius: 30, background: "rgba(255,255,255,0.08)", border: `3px solid ${done ? GOLD : "rgba(255,255,255,0.25)"}`, boxShadow: done ? `0 0 40px rgba(242,193,78,0.45)` : "none" }}>
        <div style={{ position: "absolute", left: 28, top: 14, fontFamily: FONT_B, fontWeight: 600, fontSize: 19, letterSpacing: 3, color: "rgba(255,255,255,0.6)" }}>PENERIMA ELAUN</div>
        <div style={{ position: "absolute", left: 30, right: 30, top: 48, display: "flex", justifyContent: "space-between" }}>
          {STRIP.map((ic, i) => { const on = t >= 58.9 + i * 0.25; return <div key={i} style={{ width: 84, height: 84, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", background: on ? `linear-gradient(180deg,${GOLD_LIGHT},${GOLD})` : "rgba(255,255,255,0.08)", boxShadow: on ? "0 0 22px rgba(242,193,78,0.6)" : "none" }}><Icon name={ic} size={50} color={on ? NAVY : "rgba(255,255,255,0.4)"} /></div>; })}
        </div>
      </Pop>
      <Pill t={t} t0={60.72} x={640} y={393} w={250} h={44} size={19} text="✓ DITERUSKAN" />
      <Pill t={t} t0={62.4} x={110} y={590} w={760} h={64} size={28} text="BANTUAN TURUT DIPERLUASKAN" dark />
      <PhotoSlot t={t} n={5} x={60} y={675} t0={64.2} rot={-2} from="left" />
      <PhotoSlot t={t} n={6} x={505} y={675} t0={66.1} rot={2} from="right" />
      <Pop t={t} t0={65.1} style={{ position: "absolute", left: 60, top: 1215, width: 415, textAlign: "center" }}>
        <div style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 34, color: "#fff" }}>JURUNIKAH</div>
        <div style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 64, ...GOLD_TEXT }}><Counter t={t} t0={65.3} n={178} dur={0.9} /></div>
      </Pop>
      <Pop t={t} t0={66.4} style={{ position: "absolute", left: 505, top: 1215, width: 415, textAlign: "center" }}>
        <div style={{ fontFamily: FONT_B, fontWeight: 600, fontSize: 22, lineHeight: 1.15, color: "#fff", letterSpacing: 0 }}>KAKITANGAN KESELAMATAN & PEMBERSIHAN<br />SEKOLAH AGAMA KERAJAAN JOHOR</div>
        <div style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 64, ...GOLD_TEXT }}><Counter t={t} t0={67.2} n={453} dur={0.9} /></div>
      </Pop>
      <TotalBar t={t} t0={69.3} n={631} label="JUMLAH" y={1375} h={96} />
    </Scene>
  );
};

// ============ 7. TEASER FASA 4 ============
const ORBIT: IconName[] = ["mosque", "quran", "cap", "group", "rings", "shield", "spade", "heart"];
export const Teaser4: React.FC<T> = ({ t }) => {
  const o = prog(t, 73.76, 1.6);
  return (
    <Scene t={t} id="teaser4" zoom={[1, 1.1]}>
      <div style={{ opacity: fade(t, 72.2, 0.2) }}>
        <Mask t={t} t0={70.72} style={{ ...C, top: 600 }}><div style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 130, color: "#fff" }}>TAPI</div></Mask>
        <Mask t={t} t0={71.06} style={{ ...C, top: 735 }}><div style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 130, color: "#fff" }}>TUNGGU</div></Mask>
        <Mask t={t} t0={71.58} style={{ ...C, top: 870 }}><Shine t={t} t0={71.7} style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 130 }}>DULU…</Shine></Mask>
      </div>
      {[0, 1, 2].map((i) => { const p = prog(t, 73.76 + i * 0.25, 1.3); return p > 0 && p < 1 ? <div key={i} style={{ position: "absolute", left: W / 2 - 300, top: 830 - 300, width: 600, height: 600, borderRadius: "50%", border: `5px solid ${GOLD}`, opacity: (1 - p) * 0.8, transform: `scale(${lerp(0.4, 2.4, easeOut(p))})` }} /> : null; })}
      {t >= 73.76 && ORBIT.map((ic, i) => {
        const a = (i / ORBIT.length) * Math.PI * 2 + t * 0.5, r = lerp(110, 390, easeOut(o));
        return <div key={i} style={{ position: "absolute", left: W / 2 + Math.cos(a) * r - 40, top: 830 + Math.sin(a) * r * 0.95 - 40, width: 80, height: 80, borderRadius: "50%", background: "rgba(6,20,58,0.7)", border: `2px solid ${GOLD}`, display: "flex", alignItems: "center", justifyContent: "center", opacity: clamp(o * 3) }}><Icon name={ic} size={46} color={GOLD} /></div>;
      })}
      <Mask t={t} t0={72.38} style={{ ...C, top: 640 }}><div style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 70, letterSpacing: 8, color: "#fff" }}>MASUK</div></Mask>
      <Pop t={t} t0={72.76} d={0.5} style={{ ...C, top: 710 }}><Shine t={t} t0={72.9} style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 200, lineHeight: 1.1, filter: "drop-shadow(0 0 50px rgba(242,193,78,0.7))" }}>FASA 4</Shine></Pop>
      <div style={{ position: "absolute", left: 110, top: 1250, width: 860 }}>
        <Karaoke t={t} size={64} words={[["SKOPNYA", 73.76], ["LEBIH", 74.16, true], ["LUAS", 74.4, true], ["LAGI", 74.86, true]]} />
      </div>
    </Scene>
  );
};

// ============ 8. FASA 4 — TAULIAH ============
export const Tauliah: React.FC<T> = ({ t }) => {
  const T0 = 79.96;
  const dim = lerp(1, 0.18, easeOut(prog(t, T0 - 0.05, 0.3)));
  const letters = "TAULIAH".split("");
  return (
    <Scene t={t} id="tauliah" zoom={[1, 1.06]}>
      <div style={{ position: "absolute", left: 110, top: 555, width: 860, opacity: dim }}>
        <Karaoke t={t} size={54} words={[["KITA", 76.84], ["PERLUASKAN", 77.02], ["BANTUAN", 77.7], ["KEPADA", 78.16], ["MEREKA", 78.44], ["YANG", 78.86], ["DAH", 79.18], ["MEMPUNYAI", 79.46, true]]} />
      </div>
      <Medal t={t} t0={T0 - 0.05} x={W / 2 - 65} y={770} size={130} icon="badge" />
      <div style={{ position: "absolute", left: 0, width: W, top: 905, display: "flex", justifyContent: "center", filter: `drop-shadow(0 0 ${t > T0 ? 55 : 0}px rgba(242,193,78,0.75))` }}>
        {letters.map((ch, i) => {
          const p = prog(t, T0 + i * 0.07, 0.45);
          return <div key={i} style={{ opacity: clamp(p * 4), transform: `translateY(${(1 - easeBack(p)) * 120}px) scale(${lerp(1.8, 1, easeOut(p))}) rotate(${(1 - p) * (i % 2 ? 12 : -12)}deg)` }}><Shine t={t} t0={T0 + 0.5 + i * 0.07} dur={0.9} style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 166, lineHeight: 1.05 }}>{ch}</Shine></div>;
        })}
      </div>
      <div style={{ position: "absolute", left: 120, top: 1090, width: 840 * easeOut(prog(t, T0 + 0.5, 0.7)), height: 8, borderRadius: 4, background: `linear-gradient(90deg,${GOLD},#fff)`, boxShadow: `0 0 20px ${GOLD}` }} />
      <Mask t={t} t0={80.74} style={{ ...C, top: 1175 }}><div style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 50, letterSpacing: 4, color: "#fff" }}>TAPI TAK MENERIMA</div></Mask>
      <Pop t={t} t0={81.88} style={{ ...C, top: 1245 }}>
        <span style={{ position: "relative", display: "inline-block", fontFamily: FONT_H, fontWeight: 700, fontSize: 104, letterSpacing: 4, color: "#fff" }}>
          ELAUN
          <span style={{ position: "absolute", left: -20, top: "52%", height: 12, borderRadius: 6, width: `${(100 + 8) * easeOut(prog(t, 82.0, 0.3))}%`, background: "#FF5A5F", boxShadow: "0 0 24px #FF5A5F" }} />
        </span>
      </Pop>
    </Scene>
  );
};

// ============ 9–10. FASA 4 senarai ============
export const Fasa4A: React.FC<T> = ({ t }) => (
  <Scene t={t} id="fasa4a">
    <PhotoSlot t={t} n={7} x={60} y={380} t0={82.8} rot={-1} from="left" />
    {F4A_ROWS.map((r, i) => <RowCard key={i} t={t} row={r} y={730 + i * 124} h={112} accent={PHASE_COLOR[4]} />)}
    <Pill t={t} t0={82.9} x={60} y={1262} w={860} h={76} size={26} icon="badge" text="BERTAULIAH · TIDAK MENERIMA ELAUN" dark />
  </Scene>
);
export const Fasa4B: React.FC<T> = ({ t }) => (
  <Scene t={t} id="fasa4b">
    <Pill t={t} t0={89.96} x={60} y={380} w={860} h={90} size={46} text="BUKAN TU JE!" />
    {F4B_ROWS.map((r, i) => <RowCard key={i} t={t} row={r} y={490 + i * 205} h={190} accent={PHASE_COLOR[4]} />)}
    <PhotoSlot t={t} n={8} x={60} y={1115} t0={90.6} rot={1} from="right" />
  </Scene>
);

// ============ 11. PENGGALI KUBUR ============
export const Kubur4: React.FC<T> = ({ t }) => {
  const dimSlot = lerp(1, 0.22, easeOut(prog(t, 112.0, 0.4)));
  return (
    <Scene t={t} id="kubur4" zoom={[1, 1.05]}>
      <AbsoluteFill style={{ background: "rgba(2,8,28,0.55)", opacity: prog(t, 100.0, 0.5) * (1 - prog(t, 102.5, 0.3)) }} />
      <div style={{ opacity: fade(t, 102.3, 0.25) }}>
        <Mask t={t} t0={100.02} style={{ ...C, top: 600 }}><div style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 66, color: "#fff" }}>DAN YANG NI</div></Mask>
        <Mask t={t} t0={100.78} style={{ ...C, top: 695 }}><div style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 66, color: "#fff" }}>MUNGKIN RAMAI</div></Mask>
        <Mask t={t} t0={101.62} style={{ ...C, top: 790 }}><div style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 92, ...GOLD_TEXT }}>TAK SANGKA…</div></Mask>
      </div>
      <Mask t={t} t0={102.66} style={{ ...C, top: 245 }}><div style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 96, color: "#fff" }}>SUKARELAWAN</div></Mask>
      <Mask t={t} t0={103.26} style={{ ...C, top: 350 }}><Shine t={t} t0={103.4} style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 84 }}>PENGGALI KUBUR</Shine></Mask>
      <div style={{ opacity: dimSlot }}><PhotoSlot t={t} n={9} x={slotX(680)} y={470} t0={103.3} rot={-1.5} from="zoom" /></div>
      <div style={{ opacity: fade(t, 112.0, 0.3) }}>
        <Pill t={t} t0={104.4} x={110} y={1360} w={860} h={0} size={0} text="" />
        {t < 106.1 && <Pill t={t} t0={104.4} x={110} y={1365} w={760} h={80} size={28} text="PUN TURUT MENERIMA BANTUAN" />}
        <Pop t={t} t0={106.14} style={{ position: "absolute", left: 60, top: 1345, width: 860, height: 120, borderRadius: 30, background: "rgba(6,20,58,0.88)", border: `3px solid ${GOLD}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 28, boxShadow: `0 0 50px rgba(242,193,78,0.45)` }}>
          <div style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 84, ...GOLD_TEXT }}><Counter t={t} t0={106.4} n={2997} dur={1.6} /></div>
          <div style={{ fontFamily: FONT_B, fontWeight: 600, fontSize: 25, lineHeight: 1.2, color: "#fff", letterSpacing: 1 }}>SUKARELAWAN<br />PENGGALI KUBUR</div>
        </Pop>
      </div>
      <div style={{ position: "absolute", left: 90, top: 560, width: 900 }}>
        <Karaoke t={t} size={56} style={{ textShadow: "0 4px 24px rgba(0,0,0,0.8)" }} words={[["MEREKA", 112.1], ["YANG", 112.82], ["MEMBANTU", 113.04], ["MASYARAKAT", 113.42], ["DALAM", 114.0], ["URUSAN", 114.2], ["PENGEBUMIAN", 114.62, true], ["PUN", 115.3], ["TAK", 115.54], ["DILUPAKAN", 115.98, true]]} />
      </div>
      <Medal t={t} t0={115.98} x={W / 2 - 55} y={1230} size={110} icon="heart" />
      <TotalBar t={t} t0={F4_TOTAL.t} n={F4_TOTAL.n} label="JUMLAH FASA 4" y={1360} h={96} />
    </Scene>
  );
};

// ============ 12. FASA 5 ============
export const Fasa5Intro: React.FC<T> = ({ t }) => (
  <Scene t={t} id="fasa5intro">
    <Pop t={t} t0={119.6} style={{ position: "absolute", left: 60, top: 470, width: 860, height: 210, borderRadius: 34, background: "linear-gradient(160deg,rgba(255,255,255,0.16),rgba(255,255,255,0.06))", border: `3px solid ${GOLD}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, boxShadow: "0 0 50px rgba(242,193,78,0.35)" }}>
      <div style={{ fontFamily: FONT_B, fontWeight: 600, fontSize: 26, letterSpacing: 6, color: GOLD_LIGHT }}>PERUNTUKAN</div>
      <div style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 92, ...GOLD_TEXT }}><Counter t={t} t0={119.8} n={12377750} dur={1.6} prefix="RM" /></div>
    </Pop>
    <div style={{ position: "absolute", left: 110, top: 800, width: 860 }}>
      <Karaoke t={t} size={78} words={[["KALI", 119.3], ["NI,", 119.56], ["SENARAINYA", 120.14], ["LEBIH", 120.62, true], ["BANYAK", 120.82, true], ["LAGI!", 121.26, true]]} />
    </div>
  </Scene>
);
const CHIP_ICONS: IconName[] = ["spade", "person", "heart"];
export const Fasa5A: React.FC<T> = ({ t }) => (
  <Scene t={t} id="fasa5a">
    <PhotoSlot t={t} n={10} x={60} y={380} t0={122.4} rot={-1} from="left" />
    {F5A_ROWS.map((r, i) => <RowCard key={i} t={t} row={r} y={690 + i * 112} h={i === 5 ? 120 : 100} accent={PHASE_COLOR[5]} />)}
    {F5_JENAZAH_CHIPS.map((c, i) => <Pill key={i} t={t} t0={c.t} x={60 + i * 300} y={1392} w={260} h={58} size={18} icon={CHIP_ICONS[i]} text={c.label.toUpperCase()} dark />)}
  </Scene>
);
export const Fasa5B: React.FC<T> = ({ t }) => (
  <Scene t={t} id="fasa5b">
    <Pill t={t} t0={138.46} x={60} y={380} w={860} h={64} size={30} text="BUKAN TU SAHAJA…" />
    <PhotoSlot t={t} n={11} x={60} y={462} t0={139.0} rot={1} from="right" />
    {F5B_ROWS.map((r, i) => <RowCard key={i} t={t} row={r} y={735 + i * 112} h={100} accent={PHASE_COLOR[5]} />)}
    <TotalBar t={t} t0={F5_TOTAL.t} n={F5_TOTAL.n} label="JUMLAH FASA 5" y={1305} h={100} />
  </Scene>
);

// ============ 13. RINGKASAN ============
export const Ringkasan: React.FC<T> = ({ t }) => {
  const max = 66238;
  return (
    <Scene t={t} id="ringkasan">
      <div style={{ opacity: fade(t, 153.6, 0.25) }}>
        <Mask t={t} t0={152.16} style={{ ...C, top: 620 }}><div style={{ fontFamily: FONT_B, fontWeight: 600, fontSize: 36, letterSpacing: 8, color: GOLD_LIGHT }}>HAA,</div></Mask>
        <Pop t={t} t0={152.4} style={{ ...C, top: 680 }}><Shine t={t} t0={152.6} style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 150, lineHeight: 1.1 }}>NAMPAK</Shine></Pop>
        <Pop t={t} t0={152.9} style={{ ...C, top: 830 }}><div style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 150, color: "#fff", lineHeight: 1.1 }}>TAK?</div></Pop>
      </div>
      <Mask t={t} t0={153.9} style={{ ...C, top: 262 }}><div style={{ fontFamily: FONT_B, fontWeight: 600, fontSize: 28, letterSpacing: 5, color: GOLD_LIGHT }}>JUMLAH PENERIMA MENGIKUT FASA</div></Mask>
      {SUMMARY.map((r, i) => {
        const p = prog(t, r.t, 0.7), y = 340 + i * 118;
        if (t < r.t) return null;
        return (
          <div key={i} style={{ position: "absolute", left: 60, top: y, width: 860, height: 90, opacity: clamp(p * 4) }}>
            <div style={{ position: "absolute", left: 0, top: 0, width: 150, height: 90, borderRadius: 24, background: `linear-gradient(180deg,${GOLD_LIGHT},${GOLD})`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_H, fontWeight: 700, fontSize: 30, color: NAVY, letterSpacing: 2 }}>{r.label}</div>
            <div style={{ position: "absolute", left: 166, top: 12, height: 66, width: Math.max(12, (r.n / max) * 470) * easeOut(p), borderRadius: 16, background: `linear-gradient(90deg,${PHASE_COLOR[i + 1]},#fff)`, boxShadow: `0 0 24px ${PHASE_COLOR[i + 1]}` }} />
            <div style={{ position: "absolute", right: 0, top: 14, fontFamily: FONT_H, fontWeight: 700, fontSize: 48, ...GOLD_TEXT }}><Counter t={t} t0={r.t + 0.1} n={r.n} dur={0.9} /></div>
          </div>
        );
      })}
      <Pop t={t} t0={GRAND_TOTAL.t} style={{ position: "absolute", left: 60, top: 1000, width: 860, height: 270, borderRadius: 38, background: "linear-gradient(160deg,rgba(255,255,255,0.18),rgba(255,255,255,0.06))", border: `3px solid ${GOLD}`, boxShadow: "0 0 70px rgba(242,193,78,0.45)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: FONT_B, fontWeight: 600, fontSize: 27, letterSpacing: 5, color: GOLD_LIGHT }}>JUMLAH KESELURUHAN PENERIMA</div>
        <Shine t={t} t0={GRAND_TOTAL.t + 1.4} style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 150, lineHeight: 1.15 }}><Counter t={t} t0={GRAND_TOTAL.t + 0.1} n={GRAND_TOTAL.n} dur={1.7} /></Shine>
      </Pop>
      <div style={{ position: "absolute", left: 90, top: 1310, width: 900 }}>
        <Karaoke t={t} size={36} words={[["DALAM", 156.7], ["SKOP", 157.1], ["HAL", 157.6], ["EHWAL", 157.8], ["AGAMA", 158.1], ["ISLAM", 158.5], ["NEGERI", 158.9], ["JOHOR", 159.2, true]]} />
      </div>
    </Scene>
  );
};

// ============ 14. PERANAN ============
export const Peranan: React.FC<T> = ({ t }) => {
  const rows: Row[] = ROLES.map((r) => ({ t: r.t, icon: r.icon, label: r.label, n: -1 }));
  const rowOp = fade(t, 176.8, 0.3);
  return (
    <Scene t={t} id="peranan">
      <Mask t={t} t0={163.78} style={{ ...C, top: 235 }}><div style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 68, color: "#fff" }}>SETIAP GOLONGAN</div></Mask>
      <Mask t={t} t0={164.74} style={{ ...C, top: 322 }}><div style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 48, ...GOLD_TEXT }}>ADA PERANAN MASING-MASING</div></Mask>
      <PhotoSlot t={t} n={12} x={60} y={415} t0={165.9} rot={-1} from="up" />
      <div style={{ opacity: rowOp }}>{rows.map((r, i) => <RowCard key={i} t={t} row={r} y={850 + i * 112} h={100} accent={GOLD} />)}</div>
      <div style={{ position: "absolute", left: 110, top: 880, width: 860 }}>
        <Karaoke t={t} size={68} words={[["SETIAP", 177.06], ["KHIDMAT", 177.5], ["ADA", 177.9], ["NILAINYA", 178.38, true], ["DAN", 179.0], ["WAJAR", 179.4], ["DIHARGAI.", 179.94, true]]} />
      </div>
      <Medal t={t} t0={178.38} x={W / 2 - 70} y={1230} size={140} icon="heart" />
    </Scene>
  );
};

// ============ 15. BENTUK BANTUAN ============
const RING: IconName[] = ["mosque", "quran", "cap", "person", "pin", "clipboard", "heart", "spade", "rings", "shield"];
export const Bentuk: React.FC<T> = ({ t }) => (
  <Scene t={t} id="bentuk">
    <div style={{ position: "absolute", left: 110, top: 235, width: 860 }}>
      <Karaoke t={t} size={42} words={[["INILAH", 180.92], ["ANTARA", 181.3], ["BENTUK", 181.72], ["BANTUAN", 182.04, true], ["YANG", 182.44], ["DISALURKAN", 182.64], ["KEPADA", 183.32], ["PELBAGAI", 183.62, true], ["KATEGORI", 184.36, true], ["PENERIMA", 184.88, true]]} />
    </div>
    {RING.map((ic, i) => {
      const a = (i / RING.length) * Math.PI * 2 - Math.PI / 2 + (t - 180.9) * 0.22;
      return <Pop key={i} t={t} t0={181.4 + i * 0.32} d={0.45} style={{ position: "absolute", left: W / 2 + Math.cos(a) * 340 - 55, top: 840 + Math.sin(a) * 340 - 55, width: 110, height: 110, borderRadius: "50%", background: "rgba(6,20,58,0.78)", border: `3px solid ${GOLD}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 26px rgba(242,193,78,0.4)" }}><Icon name={ic} size={62} color={GOLD} /></Pop>;
    })}
    <Pop t={t} t0={180.95} d={0.6} style={{ position: "absolute", left: W / 2 - 160, top: 840 - 160, width: 320, height: 320, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%,#1B3F96,#0A1F57)", border: `6px solid ${GOLD}`, boxShadow: "0 0 80px rgba(242,193,78,0.55)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <Shine t={t} t0={181.2} style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 120, lineHeight: 1.05, letterSpacing: 4 }}>BKJ</Shine>
      <div style={{ fontFamily: FONT_B, fontWeight: 600, fontSize: 18, letterSpacing: 4, color: GOLD_LIGHT }}>BANTUAN KASIH JOHOR</div>
    </Pop>
    <Mask t={t} t0={185.4} style={{ ...C, top: 1235 }}><div style={{ fontFamily: FONT_B, fontWeight: 600, fontSize: 34, letterSpacing: 5, color: "#fff" }}>MELALUI BKJ</div></Mask>
    {[1, 2, 3, 4, 5].map((n, i) => {
      const on = t >= [187.04, 187.4, 187.7, 188.0, 188.3][i];
      return <Pop key={n} t={t} t0={186.0 + i * 0.05} d={0.4} style={{ position: "absolute", left: 60 + i * 177, top: 1305, width: 150, height: 80, borderRadius: 22, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_H, fontWeight: 700, fontSize: 28, letterSpacing: 2, color: on ? NAVY : "rgba(255,255,255,0.55)", background: on ? `linear-gradient(180deg,${GOLD_LIGHT},${GOLD})` : "rgba(255,255,255,0.08)", border: on ? "none" : "2px solid rgba(255,255,255,0.25)", boxShadow: on ? `0 0 34px ${PHASE_COLOR[n]}` : "none", transform: on ? "scale(1.06)" : "none" }}>FASA {n}</Pop>;
    })}
  </Scene>
);

// ============ 16. HARAPAN & PENUTUP ============
export const Harapan: React.FC<T> = ({ t }) => {
  const endP = prog(t, 203.9, 0.8);
  return (
    <Scene t={t} id="harapan" zoom={[1, 1.03]}>
      <div style={{ position: "absolute", left: 90, top: 270, width: 900, opacity: fade(t, 195.0, 0.35) }}>
        <Karaoke t={t} size={58} words={[["HARAPAN", 189.04], ["KITA,", 189.42, true], ["SEMOGA", 190.28], ["BANTUAN", 190.6], ["INI", 190.94], ["DAPAT", 191.26], ["MEMBERI", 191.58], ["MANFAAT", 192.06, true], ["DAN", 192.6], ["MERINGANKAN", 192.84], ["BEBAN", 193.54, true], ["MEREKA", 193.84], ["YANG", 194.16], ["MENERIMA.", 194.4]]} />
      </div>
      <div style={{ opacity: fade(t, 203.8, 0.4) }}>
        <PhotoSlot t={t} n={13} x={slotX(640)} y={330} t0={195.4} rot={-1} from="up" />
        <div style={{ position: "absolute", left: 90, top: 1170, width: 900, opacity: fade(t, 199.4, 0.25) }}>
          <Karaoke t={t} size={50} words={[["KERAJAAN", 195.38], ["NEGERI", 195.88, true], ["JOHOR", 196.12, true], ["AKAN", 196.46], ["TERUS", 196.66], ["MEMBERI", 197.06], ["PERHATIAN", 197.58], ["KEPADA", 198.06], ["KEBAJIKAN", 198.34, true], ["RAKYAT,", 198.92, true]]} />
        </div>
        <div style={{ position: "absolute", left: 90, top: 1170, width: 900 }}>
          {t >= 199.5 && <Karaoke t={t} size={50} words={[["TERMASUK", 199.62], ["MEREKA", 200.2], ["YANG", 200.4], ["SELAMA", 200.76], ["INI", 201.14], ["BERKHIDMAT", 201.36, true], ["UNTUK", 201.96], ["AGAMA", 202.22, true], ["DAN", 202.74], ["MASYARAKAT.", 203.08, true]]} />}
        </div>
      </div>
      {endP > 0 && (
        <AbsoluteFill style={{ opacity: endP }}>
          <div style={{ position: "absolute", left: W / 2 - 150, top: 420 + (1 - easeOut(endP)) * 40, width: 300, height: 300, borderRadius: "50%", border: `4px dashed ${GOLD}`, background: "rgba(255,255,255,0.06)", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 8 }}>
            <div style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 34, letterSpacing: 3, ...GOLD_TEXT }}>RUANG LOGO</div>
            <div style={{ fontFamily: FONT_B, fontWeight: 600, fontSize: 18, letterSpacing: 2, color: "rgba(255,255,255,0.6)" }}>300×300 · PNG TELUS</div>
          </div>
          <div style={{ ...C, top: 800 }}><div style={{ fontFamily: FONT_B, fontWeight: 600, fontSize: 30, letterSpacing: 8, color: GOLD_LIGHT }}>KERAJAAN NEGERI</div></div>
          <div style={{ ...C, top: 850 }}><Shine t={t} t0={204.4} style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 150, lineHeight: 1.1 }}>JOHOR</Shine></div>
          <div style={{ ...C, top: 1040 }}><div style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 42, letterSpacing: 4, color: "#fff" }}>BANTUAN KASIH JOHOR</div></div>
          <div style={{ ...C, top: 1110 }}><div style={{ fontFamily: FONT_B, fontWeight: 600, fontSize: 26, letterSpacing: 4, color: "rgba(255,255,255,0.75)" }}>HAL EHWAL AGAMA ISLAM NEGERI JOHOR</div></div>
        </AbsoluteFill>
      )}
    </Scene>
  );
};

// ============ Header fasa berterusan merentas babak ============
const SPANS = [
  { n: 1, t0: 21.5, t1: 23.3, end: 37.7 },
  { n: 2, t0: 37.85, t1: 39.5, end: 56.2 },
  { n: 3, t0: 56.5, t1: 57.9, end: 70.6 },
  { n: 4, t0: 75.5, t1: 76.9, end: 100.0 },
  { n: 5, t0: 117.6, t1: 119.2, end: 152.0 },
];
export const Headers: React.FC<T> = ({ t }) => (
  <>
    {SPANS.map((s) => (t >= s.t0 && t < s.end + 0.05 ? (
      <div key={s.n} style={{ position: "absolute", inset: 0, opacity: 1 - prog(t, s.end - 0.12, 0.12) }}>
        <PhaseHeader t={t} n={s.n} t0={s.t0} t1={s.t1} accent={accentAt(t)} />
      </div>
    ) : null))}
  </>
);
