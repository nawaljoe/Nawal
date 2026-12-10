import React from "react";
import { AbsoluteFill, Img, continueRender, delayRender, interpolateColors, staticFile } from "remotion";
import { Icon } from "./Icons";
import { GAMBAR, LATAR } from "./gambar.generated";
import { PHASE_COLOR, SCENES, SLOTS, WIPES, type IconName, type Row } from "./cues";
import { FONT_B, FONT_H, GOLD, GOLD_LIGHT, H, NAVY, W, clamp, easeBack, easeInOut, easeOut, fmt, lerp, prog, rand } from "./util";

// ---------- Fon (Sora + Inter, disertakan dalam public/bkj/fonts) ----------
const FONTS: [string, string, string][] = [
  ["Sora", "600", "bkj/fonts/sora-latin-600-normal.woff2"],
  ["Sora", "700", "bkj/fonts/sora-latin-700-normal.woff2"],
  ["Inter", "500", "bkj/fonts/inter-latin-500-normal.woff2"],
  ["Inter", "600", "bkj/fonts/inter-latin-600-normal.woff2"],
];
const fontHandle = delayRender("fonts-bkj");
Promise.all(FONTS.map(([family, weight, file]) => new FontFace(family, `url(${staticFile(file)})`, { weight }).load().then((f) => document.fonts.add(f))))
  .then(() => continueRender(fontHandle));

export const GOLD_TEXT: React.CSSProperties = {
  background: "linear-gradient(180deg,#FFF4C9 0%,#F2C14E 55%,#C98A1B 100%)",
  WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
};

export const sceneAt = (t: number) => {
  const i = SCENES.findIndex((s) => t >= s.from && t < s.to);
  return i < 0 ? SCENES.length - 1 : i;
};
export const accentAt = (t: number) => {
  const i = sceneAt(t);
  const prev = PHASE_COLOR[SCENES[Math.max(0, i - 1)].phase];
  return interpolateColors(prog(t, SCENES[i].from, 0.7), [0, 1], [prev, PHASE_COLOR[SCENES[i].phase]]);
};

// ---------- Latar: gradien + corak bintang Islamik + bokeh + debu emas (lapisan parallax) ----------
const dust = (() => { const r = rand(11); return Array.from({ length: 48 }, () => ({ x: r() * W, off: r() * 2200, sp: 18 + r() * 60, s: 2 + r() * 6, ph: r() * 6.28, a: 0.25 + r() * 0.55 })); })();
const bokeh = (() => { const r = rand(5); return Array.from({ length: 7 }, () => ({ x: r() * W, y: r() * H, s: 220 + r() * 380, sp: 4 + r() * 9, ph: r() * 6.28 })); })();

export const Stage: React.FC<{ t: number }> = ({ t }) => {
  const accent = accentAt(t);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg,#050F2E 0%,#0A2260 52%,#061744 100%)`, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: -300, top: -300 + Math.sin(t * 0.25) * 60, width: 1100, height: 1100, borderRadius: "50%", background: `radial-gradient(circle, ${accent}55 0%, transparent 65%)` }} />
      <div style={{ position: "absolute", right: -400, bottom: -250 + Math.cos(t * 0.2) * 70, width: 1200, height: 1200, borderRadius: "50%", background: "radial-gradient(circle, rgba(60,120,255,0.38) 0%, transparent 65%)" }} />
      {LATAR && <Img src={staticFile(`bkj/${LATAR}`)} style={{ position: "absolute", inset: 0, width: W, height: H, objectFit: "cover" }} />}
      {LATAR && <AbsoluteFill style={{ background: "linear-gradient(180deg,rgba(5,15,46,0.78),rgba(8,30,90,0.62))" }} />}
      {/* cahaya serong lembut (ganti corak bintang) */}
      {[0, 1].map((i) => (
        <div key={i} style={{ position: "absolute", top: -300, height: H + 600, width: 260 + i * 120, left: ((t * (14 + i * 8) + i * 620) % (W + 900)) - 450, transform: "skewX(-22deg)", background: "linear-gradient(90deg,transparent,rgba(255,255,255,0.055),transparent)" }} />
      ))}
      {/* gelombang berlapis (parallax) */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {[{ y: 1330, a: 46, f: 0.006, sp: 0.5, o: 0.13 }, { y: 1450, a: 58, f: 0.0045, sp: -0.38, o: 0.17 }, { y: 1580, a: 70, f: 0.0035, sp: 0.28, o: 0.22 }].map((w, i) => {
          let d = `M0 ${H}`;
          for (let x = 0; x <= W; x += 24) d += ` L${x} ${w.y + Math.sin(x * w.f + t * w.sp + i * 2) * w.a + Math.sin(x * w.f * 2.3 - t * w.sp) * w.a * 0.35}`;
          d += ` L${W} ${H}Z`;
          return <path key={i} d={d} fill={i === 1 ? accent : "#5B8CFF"} fillOpacity={w.o} />;
        })}
      </svg>
      {bokeh.map((b, i) => (
        <div key={i} style={{ position: "absolute", left: b.x + Math.sin(t * 0.15 + b.ph) * 80 - b.s / 2, top: ((b.y - t * b.sp * 3) % (H + 600) + H + 600) % (H + 600) - 300, width: b.s, height: b.s, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,255,255,0.07) 0%, transparent 68%)" }} />
      ))}
      {dust.map((d, i) => {
        const y = H + 60 - ((t * d.sp + d.off) % (H + 120));
        return <div key={i} style={{ position: "absolute", left: d.x + Math.sin(t * 0.8 + d.ph) * 26, top: y, width: d.s, height: d.s, borderRadius: "50%", background: GOLD_LIGHT, opacity: d.a * (0.55 + 0.45 * Math.sin(t * 2.2 + d.ph)), boxShadow: `0 0 ${d.s * 3}px ${GOLD}` }} />;
      })}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.5) 100%)" }} />
      {/* bracket sudut emas */}
      {[[40, 40, 0], [W - 40, 40, 90], [W - 40, H - 40, 180], [40, H - 40, 270]].map(([x, y, r], i) => (
        <svg key={i} width="80" height="80" style={{ position: "absolute", left: x - 40, top: y - 40, transform: `rotate(${r}deg)`, opacity: 0.55 }}>
          <path d="M6 70V18Q6 6 18 6H70" stroke={GOLD} strokeWidth="3" fill="none" strokeLinecap="round" />
        </svg>
      ))}
    </AbsoluteFill>
  );
};

// ---------- Pembalut babak (fade pendek + kamera zoom perlahan) ----------
export const Scene: React.FC<{ t: number; id: string; zoom?: [number, number]; children: React.ReactNode }> = ({ t, id, zoom = [1, 1.04], children }) => {
  const s = SCENES.find((x) => x.id === id)!;
  const from = WIPES.includes(s.from) ? s.from + 0.03 : s.from;
  if (t < from || t >= s.to) return null;
  const op = Math.min(prog(t, from, 0.12), 1 - prog(t, s.to - 0.1, 0.1));
  const sc = lerp(zoom[0], zoom[1], prog(t, s.from, s.to - s.from));
  return <AbsoluteFill style={{ opacity: op, transform: `scale(${sc})`, transformOrigin: "50% 45%" }}>{children}</AbsoluteFill>;
};

// ---------- Peralihan wipe emas ----------
export const Wipes: React.FC<{ t: number }> = ({ t }) => (
  <>
    {WIPES.map((b) => {
      const p = prog(t, b - 0.28, 0.62);
      if (p <= 0 || p >= 1) return null;
      const x = lerp(-2220, 1400, easeInOut(p));
      return (
        <AbsoluteFill key={b} style={{ pointerEvents: "none" }}>
          <div style={{ position: "absolute", top: -200, height: H + 400, width: 1900, left: 0, transform: `translateX(${x - 140}px) skewX(-18deg)`, background: "linear-gradient(90deg, rgba(6,20,58,0) 0%, rgba(6,20,58,0.7) 100%)" }} />
          <div style={{ position: "absolute", top: -200, height: H + 400, width: 1900, left: 0, transform: `translateX(${x}px) skewX(-18deg)`, background: "linear-gradient(90deg,#B8801A 0%,#F2C14E 30%,#FFE9A0 70%,#FFFFFF 98%)", boxShadow: "0 0 120px rgba(242,193,78,0.8)" }} />
        </AbsoluteFill>
      );
    })}
  </>
);

// ---------- Stepper fasa (kesinambungan visual) ----------
export const Stepper: React.FC<{ t: number }> = ({ t }) => {
  const sc = SCENES[sceneAt(t)];
  const vis = prog(t, 20.0, 0.5) * (1 - prog(t, 201.0, 0.4));
  if (vis <= 0) return null;
  const cur = sc.phase;
  return (
    <div style={{ position: "absolute", top: 160, left: 0, width: W, display: "flex", justifyContent: "center", alignItems: "center", opacity: vis }}>
      {[1, 2, 3, 4, 5].map((n, i) => {
        const done = cur === 6 || n < cur, on = n === cur;
        return (
          <React.Fragment key={n}>
            {i > 0 && <div style={{ width: 46, height: 4, borderRadius: 2, background: cur === 6 || n <= cur ? GOLD : "rgba(255,255,255,0.22)" }} />}
            <div style={{ width: on ? 50 : 40, height: on ? 50 : 40, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_H, fontWeight: 700, fontSize: on ? 26 : 21, color: on || done ? NAVY : "rgba(255,255,255,0.6)", background: on ? `linear-gradient(180deg,${GOLD_LIGHT},${GOLD})` : done ? "rgba(242,193,78,0.85)" : "transparent", border: on || done ? "none" : "3px solid rgba(255,255,255,0.28)", boxShadow: on ? `0 0 26px ${GOLD}` : "none" }}>{n}</div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

// ---------- Teks ----------
export const Mask: React.FC<{ t: number; t0: number; d?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ t, t0, d = 0.6, style, children }) => {
  const p = easeOut(prog(t, t0, d));
  if (t < t0) return null;
  return <div style={{ overflow: "hidden", paddingBottom: 6, ...style }}><div style={{ transform: `translateY(${(1 - p) * 115}%)`, opacity: clamp(p * 2.5) }}>{children}</div></div>;
};

export const Pop: React.FC<{ t: number; t0: number; d?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ t, t0, d = 0.5, style, children }) => {
  if (t < t0) return null;
  const p = prog(t, t0, d);
  return <div style={{ transform: `scale(${lerp(0.4, 1, easeBack(p))})`, opacity: clamp(p * 4), ...style }}>{children}</div>;
};

export const Shine: React.FC<{ t: number; t0: number; dur?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ t, t0, dur = 1.1, children, style }) => {
  const p = prog(t, t0, dur);
  return <div style={{ background: "linear-gradient(100deg,#D8A02C 0%,#FFE9A0 38%,#FFFFFF 50%,#FFE9A0 62%,#D8A02C 100%)", backgroundSize: "260% 100%", backgroundPosition: `${lerp(115, -15, easeInOut(p))}% 0`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", ...style }}>{children}</div>;
};

export const Karaoke: React.FC<{ t: number; words: [string, number, boolean?][]; size: number; style?: React.CSSProperties }> = ({ t, words, size, style }) => (
  t < words[0][1] - 0.3 ? null : <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `${size * 0.1}px ${size * 0.28}px`, fontFamily: FONT_H, fontWeight: 700, fontSize: size, lineHeight: 1.18, textAlign: "center", ...style }}>
    {words.map(([w, at, hi], i) => {
      const p = prog(t, at - 0.05, 0.22);
      return <span key={i} style={{ opacity: lerp(0.2, 1, p), transform: `translateY(${(1 - easeOut(p)) * 14}px)`, color: hi ? GOLD : "#fff", textShadow: hi && p > 0.5 ? `0 0 34px ${GOLD}` : "none" }}>{w}</span>;
    })}
  </div>
);

export const Counter: React.FC<{ t: number; t0: number; n: number; dur?: number; dec?: number; prefix?: string; suffix?: string }> = ({ t, t0, n, dur = 1.0, dec = 0, prefix = "", suffix = "" }) => {
  const v = n * easeOut(prog(t, t0, dur));
  return <>{prefix}{fmt(dec ? v : Math.round(v), dec)}{suffix}</>;
};

// ---------- Ruang gambar ----------
export const PhotoSlot: React.FC<{ t: number; n: number; x: number; y: number; t0: number; rot?: number; from?: "up" | "left" | "right" | "zoom" }> = ({ t, n, x, y, t0, rot = 0, from = "up" }) => {
  const slot = SLOTS.find((s) => s.n === n)!;
  const { w, h } = slot;
  if (t < t0) return null;
  const p = prog(t, t0, 0.75), e = easeBack(p);
  const dx = from === "left" ? -(1 - easeOut(p)) * 500 : from === "right" ? (1 - easeOut(p)) * 500 : 0;
  const dy = from === "up" ? (1 - easeOut(p)) * 260 : 0;
  const sc = from === "zoom" ? lerp(0.5, 1, e) : lerp(0.88, 1, e);
  const float = Math.sin((t - t0) * 1.3 + n) * 6;
  const file = GAMBAR[n];
  const sweep = prog(t, t0 + 0.7, 0.9);
  const portrait = h > w;
  return (
    <div style={{ position: "absolute", left: x, top: y + float, width: w, height: h, opacity: clamp(p * 3), transform: `translate(${dx}px,${dy}px) scale(${sc}) rotate(${rot * (0.4 + 0.6 * e) + Math.sin((t - t0) * 0.9 + n) * 0.5}deg)`, filter: "drop-shadow(0 34px 50px rgba(0,0,0,0.5))" }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 38, padding: 6, background: "linear-gradient(135deg,#FFF0B8,#F2C14E 40%,#B7791A 75%,#FFE08A)", boxShadow: `0 0 60px rgba(242,193,78,0.35)` }}>
        <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 32, overflow: "hidden", background: "linear-gradient(160deg,#0F2A66,#071A46)" }}>
          {file ? (
            <Img src={staticFile(`bkj/gambar/${file}`)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1 + 0.07 * prog(t, t0, 9)})` }} />
          ) : (
            <>
              <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(135deg, rgba(255,255,255,0.045) 0 16px, transparent 16px 32px)" }} />
              <div style={{ position: "absolute", inset: 18, borderRadius: 22, border: "3px dashed rgba(242,193,78,0.6)" }} />
              <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, color: GOLD }}>
                <svg width={Math.min(w, h) * 0.2} height={Math.min(w, h) * 0.2} viewBox="0 0 48 48" fill="none" stroke={GOLD} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="9" width="38" height="30" rx="5" /><circle cx="16" cy="19" r="3.5" /><path d="M5 33l11-9 8 7 7-6 12 9" /></svg>
                <div style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: clamp(w * 0.062, 24, 40), letterSpacing: 2, ...GOLD_TEXT, whiteSpace: "nowrap" }}>RUANG GAMBAR {n}</div>
                <div style={{ fontFamily: FONT_B, fontWeight: 600, fontSize: 21, letterSpacing: 2, color: "rgba(255,255,255,0.6)" }}>{w}×{h} · {portrait ? "POTRET" : "LANDSKAP"}</div>
              </div>
            </>
          )}
          <div style={{ position: "absolute", left: 22, top: 22, padding: "7px 16px", borderRadius: 999, background: "rgba(6,20,58,0.78)", border: `1.5px solid ${GOLD}`, fontFamily: FONT_B, fontWeight: 600, fontSize: 19, letterSpacing: 2, color: GOLD_LIGHT, display: file ? "none" : "block" }}>RUANG GAMBAR {n}</div>
          <div style={{ position: "absolute", top: 0, bottom: 0, width: 220, left: lerp(-300, w + 100, easeInOut(sweep)), transform: "skewX(-20deg)", background: "linear-gradient(90deg,transparent,rgba(255,255,255,0.22),transparent)", opacity: sweep > 0 && sweep < 1 ? 1 : 0 }} />
        </div>
      </div>
    </div>
  );
};

// ---------- Kad data ----------
export const RowCard: React.FC<{ t: number; row: Row; y: number; h?: number; x?: number; w?: number; accent?: string }> = ({ t, row, y, h = 100, x = 60, w = 860, accent = GOLD }) => {
  if (t < row.t) return null;
  const p = prog(t, row.t, 0.5), e = easeBack(p);
  const glow = 1 - prog(t, row.t, 1.0);
  const sweep = prog(t, row.t + 0.35, 0.7);
  const big = h > 130;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: h > 130 ? 34 : 28, opacity: clamp(p * 4), transform: `translateX(${(1 - easeOut(p)) * 160}px) scale(${lerp(0.9, 1, e)})`, background: "linear-gradient(100deg,rgba(255,255,255,0.15),rgba(255,255,255,0.06))", border: `2px solid rgba(255,255,255,${0.2 + glow * 0.5})`, boxShadow: `0 14px 34px rgba(0,0,0,0.35), 0 0 ${glow * 40}px ${accent}`, overflow: "hidden", display: "flex", alignItems: "center", padding: `0 ${big ? 26 : 18}px 0 ${big ? 26 : 16}px`, gap: big ? 24 : 18 }}>
      <div style={{ flex: "none", width: h - 28, height: h - 28, borderRadius: "50%", background: `linear-gradient(180deg,${GOLD_LIGHT},${GOLD})`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 24px rgba(242,193,78,0.5)` }}>
        <Icon name={row.icon} size={(h - 28) * 0.62} color={NAVY} />
      </div>
      <div style={{ flex: 1, fontFamily: FONT_B, fontWeight: 600, fontSize: big ? 36 : 30, lineHeight: 1.12, color: "#fff" }}>
        {row.label}
        {row.sub && <div style={{ fontWeight: 500, fontSize: 22, color: "rgba(255,255,255,0.65)", marginTop: 3 }}>{row.sub}</div>}
      </div>
      {row.n >= 0 && (
        <div style={{ flex: "none", fontFamily: FONT_H, fontWeight: 700, fontSize: big ? 62 : 46, ...GOLD_TEXT, textAlign: "right", minWidth: 150 }}>
          <Counter t={t} t0={row.t + 0.15} n={row.n} dur={0.9} />
        </div>
      )}
      <div style={{ position: "absolute", top: 0, bottom: 0, width: 160, left: lerp(-200, w + 40, easeInOut(sweep)), transform: "skewX(-20deg)", background: "linear-gradient(90deg,transparent,rgba(255,255,255,0.28),transparent)", opacity: sweep > 0 && sweep < 1 ? 1 : 0 }} />
    </div>
  );
};

export const TotalBar: React.FC<{ t: number; t0: number; n: number; label: string; y: number; x?: number; w?: number; h?: number }> = ({ t, t0, n, label, y, x = 60, w = 860, h = 104 }) => {
  if (t < t0) return null;
  const p = prog(t, t0, 0.55), e = easeBack(p);
  const sweep = prog(t, t0 + 0.5, 0.8);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 30, opacity: clamp(p * 4), transform: `scale(${lerp(0.8, 1, e)})`, background: "linear-gradient(100deg,#FFE9A0,#F2C14E 55%,#D99A1F)", boxShadow: `0 0 ${50 + 30 * (1 - p)}px rgba(242,193,78,0.7), 0 16px 40px rgba(0,0,0,0.4)`, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 34px" }}>
      <div style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 32, letterSpacing: 3, color: NAVY }}>{label}</div>
      <div style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 60, color: NAVY }}><Counter t={t} t0={t0 + 0.1} n={n} dur={1.1} /></div>
      <div style={{ position: "absolute", top: 0, bottom: 0, width: 180, left: lerp(-240, w + 60, easeInOut(sweep)), transform: "skewX(-20deg)", background: "linear-gradient(90deg,transparent,rgba(255,255,255,0.75),transparent)", opacity: sweep > 0 && sweep < 1 ? 1 : 0 }} />
    </div>
  );
};

// ---------- Tajuk fasa: splash besar -> terbang jadi header ----------
export const PhaseHeader: React.FC<{ t: number; n: number; t0: number; t1: number; accent: string }> = ({ t, n, t0, t1, accent }) => {
  if (t < t0) return null;
  const pin = prog(t, t0, 0.6), m = easeInOut(prog(t, t1, 0.85));
  const y = lerp(800, 266, m), sc = lerp(2.3, 1, m);
  const ring = prog(t, t0, 0.9);
  return (
    <>
      {ring < 1 && <div style={{ position: "absolute", left: W / 2 - 300, top: 800 - 300, width: 600, height: 600, borderRadius: "50%", border: `8px solid ${accent}`, opacity: (1 - ring) * 0.9, transform: `scale(${lerp(0.2, 2.6, easeOut(ring))})` }} />}
      <div style={{ position: "absolute", left: 0, width: W, top: y - 60, height: 120, display: "flex", justifyContent: "center", alignItems: "center", transform: `scale(${sc * lerp(0.5, 1, easeBack(pin))})`, opacity: clamp(pin * 3) }}>
        <div style={{ fontFamily: FONT_H, fontWeight: 700, fontSize: 80, letterSpacing: 6, color: "#fff", display: "flex", gap: 24, textShadow: `0 0 ${50 * (1 - m) + 14}px ${accent}` }}>
          <span>FASA</span>
          <Shine t={t} t0={t0 + 0.4} style={{ fontSize: 80 }}>{n}</Shine>
        </div>
      </div>
    </>
  );
};

export const Pill: React.FC<{ t: number; t0: number; x: number; y: number; w: number; h?: number; text: string; icon?: IconName; size?: number; dark?: boolean }> = ({ t, t0, x, y, w, h = 70, text, icon, size = 28, dark }) => (
  <Pop t={t} t0={t0} style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 999, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontFamily: FONT_H, fontWeight: 700, fontSize: size, letterSpacing: 2, whiteSpace: "nowrap", background: dark ? "rgba(6,20,58,0.85)" : "linear-gradient(100deg,#FFE9A0,#F2C14E)", color: dark ? GOLD_LIGHT : NAVY, border: dark ? `2px solid ${GOLD}` : "none", boxShadow: "0 12px 30px rgba(0,0,0,0.35)" }}>
    {icon && <Icon name={icon} size={size * 1.3} color={dark ? GOLD_LIGHT : NAVY} />}{text}
  </Pop>
);

export const Sub: React.FC<{ t: number; t0: number; t1?: number; children: React.ReactNode; y?: number; size?: number; color?: string }> = ({ t, t0, t1, children, y = 322, size = 29, color = "rgba(255,255,255,0.88)" }) => {
  if (t < t0 || (t1 !== undefined && t >= t1 + 0.3)) return null;
  const p = prog(t, t0, 0.4) * (t1 !== undefined ? 1 - prog(t, t1, 0.3) : 1);
  return <div style={{ position: "absolute", left: 0, width: W, top: y, textAlign: "center", opacity: p, transform: `translateY(${(1 - easeOut(prog(t, t0, 0.4))) * 16}px)`, fontFamily: FONT_B, fontWeight: 600, fontSize: size, letterSpacing: 4, color }}>{children}</div>;
};
