// Motion-graphic overlay for the "Elaun Isbat" TikTok (YB EXCO Agama Johor).
// Rendered transparent (ProRes 4444) and composited by FFmpeg over the base picture.
// Timing comes from timeline.json (tiktok-elaun-isbat/pipeline/timeline.py): graphics land on the spoken word.
import React from "react";
import { AbsoluteFill, Easing, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import TL from "./timeline.json";

const NAVY = "#0E1E3F", NAVY_A = "rgba(10,24,58,0.9)", GOLD = "#C9A24B", GOLD_LIT = "#E9C46A", WHITE = "#FFFFFF";
const FPS = 30;
export const ISBAT_FRAMES = Math.round(TL.duration * FPS);

const FONTS: [string, string, string, string][] = [
  ["Sora", "600", "normal", "isbat/sora-latin-600-normal.woff2"], ["Sora", "700", "normal", "isbat/sora-latin-700-normal.woff2"],
  ["Inter", "500", "normal", "isbat/inter-latin-500-normal.woff2"], ["Inter", "600", "normal", "isbat/inter-latin-600-normal.woff2"],
];
const fh = delayRender("fonts");
Promise.all(FONTS.map(([fam, w, st, file]) => new FontFace(fam, `url(${staticFile(file)})`, { weight: w, style: st }).load().then((l) => document.fonts.add(l)))).then(() => continueRender(fh));

const f = (s: number) => Math.round(s * FPS);
const ease = Easing.out(Easing.cubic);
// 0..1 progress between two times (seconds, local to the enclosing Sequence)
const useP = (a: number, b: number, e = ease) => interpolate(useCurrentFrame(), [f(a), f(b)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const useOut = (end: number, d = 0.2) => interpolate(useCurrentFrame(), [f(end - d), f(end)], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const usePop = (at: number) => { const fr = useCurrentFrame(); return spring({ frame: fr - f(at), fps: FPS, config: { damping: 14, mass: 0.6, stiffness: 140 } }); };

// ---------- 1. Hook: Menteri Besar announcement as kinetic type --------------------------------
const Hook: React.FC<{ len: number }> = ({ len }) => {
  const out = useOut(len, 0.25);
  const words: [string, number][] = [["INSENTIF", 0.05], ["GALAKAN", 0.8], ["MENGHAFAZ", 1.3], ["AL-QURAN", 2.0]];
  const panel = useP(0, 0.35);
  const count = useP(3.6, 4.6, Easing.out(Easing.quad));
  const juta = usePop(5.2), ringgit = usePop(5.9);
  const num = (count * 5.9).toFixed(1);
  return (
    <div style={{ position: "absolute", left: 54, top: 1190, width: 972, opacity: out, transform: `translateY(${(1 - panel) * 30}px)` }}>
      <div style={{ background: NAVY_A, borderTop: `5px solid ${GOLD}`, borderRadius: 6, padding: "30px 38px 38px", boxShadow: "0 18px 60px rgba(0,0,0,.5)", opacity: panel }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0 18px", font: "700 52px/1.15 Sora", color: WHITE, minHeight: 60 }}>
          {words.map(([w, at]) => <Word key={w} at={at}>{w}</Word>)}
        </div>
        <div style={{ marginTop: 14, display: "flex", alignItems: "baseline", gap: 22, opacity: useP(3.55, 3.8) }}>
          <span style={{ font: "700 150px/1 Sora", color: GOLD_LIT, letterSpacing: "-0.02em", textShadow: "0 4px 24px rgba(0,0,0,.55)" }}>RM{num}</span>
          <span style={{ font: "700 76px/1 Sora", color: WHITE, opacity: juta, transform: `scale(${0.7 + 0.3 * juta})`, transformOrigin: "left bottom" }}>JUTA</span>
          <span style={{ font: "600 34px Inter", letterSpacing: "0.2em", color: GOLD_LIT, opacity: ringgit, transform: `translateY(${(1 - ringgit) * 14}px)` }}>RINGGIT</span>
        </div>
        <div style={{ marginTop: 10, font: "600 28px Inter", letterSpacing: "0.22em", color: GOLD_LIT, opacity: useP(2.9, 3.3) }}>INSENTIF ISBAT</div>
      </div>
    </div>
  );
};
const Word: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const p = useP(at, at + 0.22);
  return <span style={{ display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 22}px)` }}>{children}</span>;
};

// ---------- 2. Title card -----------------------------------------------------------------------
const Title: React.FC<{ len: number }> = ({ len }) => {
  const out = useOut(len - 0.05, 0.12);
  const line = (txt: string, at: number, size: number, color: string) => {
    const p = useP(at, at + 0.45);
    return <div style={{ overflow: "hidden", height: size * 1.12 }}><div style={{ font: `700 ${size}px/1.12 Sora`, color, transform: `translateY(${(1 - p) * 110}%)`, letterSpacing: "-0.01em" }}>{txt}</div></div>;
  };
  const rule = useP(0.65, 1.15, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill style={{ opacity: out, alignItems: "center", justifyContent: "center", textAlign: "center" }}>
      <div style={{ font: "600 34px Inter", letterSpacing: "0.5em", color: GOLD_LIT, opacity: useP(0.3, 0.6), marginBottom: 26 }}>JOM KENALI</div>
      {line("ELAUN", 0.35, 210, WHITE)}
      {line("ISBAT", 0.5, 210, GOLD_LIT)}
      <div style={{ height: 6, width: 560 * rule, background: GOLD, margin: "34px 0 30px" }} />
      <div style={{ font: "500 36px Inter", color: "rgba(255,255,255,.88)", opacity: useP(0.9, 1.3), maxWidth: 800 }}>Insentif Galakan Menghafaz Al-Quran</div>
    </AbsoluteFill>
  );
};

// ---------- 3. Info cards over B-roll -----------------------------------------------------------
const Card: React.FC<{ len: number; top?: number; children: React.ReactNode; label: string }> = ({ len, top = 330, children, label }) => {
  const p = useP(0, 0.4); const out = useOut(len, 0.25);
  return (
    <div style={{ position: "absolute", left: 72, top, width: 880, opacity: p * out, transform: `translateY(${(1 - p) * -24}px)` }}>
      <div style={{ background: NAVY_A, borderTop: `4px solid ${GOLD}`, borderRadius: 6, padding: "24px 34px 30px", boxShadow: "0 14px 50px rgba(0,0,0,.45)" }}>
        <div style={{ font: "600 24px Inter", letterSpacing: "0.22em", color: GOLD_LIT, marginBottom: 14, display: "flex", alignItems: "center", gap: 14 }}>
          <i style={{ width: 12, height: 12, borderRadius: 6, background: GOLD, display: "inline-block" }} />{label}
        </div>
        {children}
      </div>
    </div>
  );
};
const Big: React.FC<{ children: React.ReactNode; color?: string; size?: number }> = ({ children, color = WHITE, size = 66 }) => (
  <span style={{ font: `700 ${size}px/1.1 Sora`, color, whiteSpace: "nowrap" }}>{children}</span>
);

const IsbatCard: React.FC<{ len: number }> = ({ len }) => (
  <Card len={len} label="APA ITU ISBAT?">
    <Big size={50}>Mengesahkan hafazan <span style={{ color: GOLD_LIT }}>Al-Quran</span></Big>
  </Card>
);
const NamaCard: React.FC<{ len: number }> = ({ len }) => {
  const p = usePop(0.7);
  return (
    <Card len={len} top={330} label="NAMA ELAUN">
      <div style={{ font: "700 44px/1.15 Sora", color: WHITE, whiteSpace: "nowrap" }}>Elaun Galakan Menghafaz</div>
      <div style={{ font: "700 44px/1.15 Sora", color: WHITE, whiteSpace: "nowrap" }}>Al-Quran Negeri Johor</div>
      <div style={{ marginTop: 18, opacity: p, transform: `translateX(${(1 - p) * -30}px)`, display: "flex", alignItems: "baseline", gap: 18 }}>
        <span style={{ font: "600 28px Inter", letterSpacing: "0.18em", color: "rgba(255,255,255,.8)" }}>ISTILAHNYA</span>
        <span style={{ font: "700 84px/1 Sora", color: GOLD_LIT }}>ISBAT</span>
      </div>
    </Card>
  );
};
const RandomCard: React.FC<{ len: number }> = ({ len }) => {
  const p = usePop(0.1), q = usePop(1.9);
  return (
    <Card len={len} top={330} label="SOALAN SECARA">
      <div style={{ font: "700 130px/1 Sora", color: GOLD_LIT, opacity: p, transform: `scale(${0.85 + 0.15 * p})`, transformOrigin: "left center" }}>RANDOM</div>
      <div style={{ marginTop: 14, font: "600 36px Sora", color: WHITE, opacity: q, whiteSpace: "nowrap" }}>Pastikan memang dah hafaz &amp; jaga</div>
    </Card>
  );
};
const KaedahCard: React.FC<{ len: number }> = ({ len }) => (
  <Card len={len} top={300} label="KAEDAH SOALAN">
    <Big size={44}>Diluluskan oleh <span style={{ color: GOLD_LIT }}>Majlis Agama</span></Big>
  </Card>
);
const Juzuk10: React.FC<{ len: number }> = ({ len }) => {
  const a = useP(0.1, 0.7), b = usePop(0.9), n1 = Math.round(a * 10), n2 = Math.round(useP(1.0, 1.7) * 20);
  const arrow = useP(0.7, 1.0);
  return (
    <Card len={len} top={360} label="CONTOH PERMOHONAN BARU">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div><div style={{ font: "700 150px/1 Sora", color: WHITE }}>{n1}</div><div style={{ font: "600 38px Inter", color: GOLD_LIT, letterSpacing: "0.1em" }}>JUZUK</div></div>
        <div style={{ font: "700 100px Sora", color: GOLD, opacity: arrow, transform: `translateX(${(1 - arrow) * -30}px)` }}>→</div>
        <div style={{ transform: `scale(${0.85 + 0.15 * b})`, opacity: b }}><div style={{ font: "700 150px/1 Sora", color: GOLD_LIT }}>{n2}</div><div style={{ font: "600 38px Inter", color: WHITE, letterSpacing: "0.1em" }}>SOALAN</div></div>
      </div>
    </Card>
  );
};
const Bacaan: React.FC<{ len: number }> = ({ len }) => {
  const p1 = usePop(0.15), p2 = usePop(0.9);
  return (
    <Card len={len} top={360} label="BACAAN SAMBUNGAN">
      <div style={{ display: "grid", gap: 18 }}>
        <div style={{ opacity: p1, transform: `translateX(${(1 - p1) * -40}px)` }}><Big size={74} color={GOLD_LIT}>± 2 minit</Big></div>
        <div style={{ opacity: p2, transform: `translateX(${(1 - p2) * -40}px)` }}><Big size={74}>8 – 9 baris</Big></div>
      </div>
    </Card>
  );
};
const Juzuk1: React.FC<{ len: number; rows: number[] }> = ({ len, rows }) => {
  const h = usePop(0.1), r1 = usePop(rows[0]), r2 = usePop(rows[1]);
  const row = (n: string, t: string, p: number) => (
    <div style={{ display: "flex", alignItems: "center", gap: 22, opacity: p, transform: `translateX(${(1 - p) * -40}px)`, marginTop: 20 }}>
      <div style={{ width: 70, height: 70, borderRadius: 35, background: GOLD, color: NAVY, font: "700 38px Sora", display: "grid", placeItems: "center" }}>{n}</div>
      <div style={{ font: "600 40px Sora", color: WHITE }}>{t}</div>
    </div>);
  return (
    <Card len={len} top={340} label="PENILAIAN">
      <div style={{ opacity: h }}><Big size={72}>1 juzuk = <span style={{ color: GOLD_LIT }}>2 soalan</span></Big></div>
      {row("1", "4 maqra' awal", r1)}
      {row("2", "4 maqra' akhir", r2)}
    </Card>
  );
};

// ---------- 4. Sweep transition (navy panel, gold edge) ------------------------------------------
const Sweep: React.FC = () => {
  const x = interpolate(useCurrentFrame(), [0, f(0.22), f(0.44)], [-1650, -120, 1350], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  return <div style={{ position: "absolute", top: -200, left: 0, width: 1500, height: 2320, background: NAVY, transform: `translateX(${x}px) skewX(-12deg)`, boxShadow: `16px 0 0 ${GOLD}` }} />;
};

// ---------- 5. End card ---------------------------------------------------------------------------
const End: React.FC<{ len: number }> = ({ len }) => {
  const rule = useP(0.45, 1.0, Easing.inOut(Easing.cubic));
  const l = (t: string, at: number, size: number, c: string) => { const p = useP(at, at + 0.4); return <div style={{ overflow: "hidden", height: size * 1.15 }}><div style={{ font: `700 ${size}px/1.15 Sora`, color: c, transform: `translateY(${(1 - p) * 110}%)` }}>{t}</div></div>; };
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center", opacity: useOut(len, 0.1) }}>
      {l("ELAUN", 0.2, 120, WHITE)}{l("ISBAT", 0.3, 120, GOLD_LIT)}
      <div style={{ height: 5, width: 460 * rule, background: GOLD, margin: "28px 0 24px" }} />
      <div style={{ font: "500 34px Inter", color: "rgba(255,255,255,.9)", opacity: useP(0.7, 1.1) }}>Pengesahan hafazan Al-Quran</div>
      <div style={{ font: "500 24px Inter", color: "rgba(255,255,255,.65)", opacity: useP(1.0, 1.4), marginTop: 20 }}>Sumber: Belanjawan Johor 2027 · JAINJ</div>
    </AbsoluteFill>
  );
};

export const IsbatOverlay: React.FC = () => {
  const G: any = TL.gfx; const L: any = TL.layout;
  const seq = (s: number, e: number, node: (len: number) => React.ReactNode, key: string) => (
    <Sequence key={key} from={f(s)} durationInFrames={Math.max(1, f(e - s))} layout="none">{node(e - s)}</Sequence>);
  return (
    <AbsoluteFill>
      {seq(G.hook.s, G.hook.e, (len) => <Hook len={len} />, "hook")}
      {seq(G.title.s - 0.05, G.title.e, (len) => <Title len={len} />, "title")}
      {G.cards.map((c: any) => seq(c.s, c.e, (len) => c.kind === "nama" ? <NamaCard len={len} /> : c.kind === "random" ? <RandomCard len={len} /> : c.kind === "isbat" ? <IsbatCard len={len} /> : c.kind === "kaedah" ? <KaedahCard len={len} /> : c.kind === "juzuk10" ? <Juzuk10 len={len} /> : c.kind === "bacaan" ? <Bacaan len={len} /> : <Juzuk1 len={len} rows={c.rows} />, c.kind))}
      {seq(G.end.s, G.end.e, (len) => <End len={len} />, "end")}
      {[L.hook, L.u0, G.end.s].map((cut: number, i: number) => seq(cut - 0.22, cut + 0.22, () => <Sweep />, "sw" + i))}
    </AbsoluteFill>
  );
};
