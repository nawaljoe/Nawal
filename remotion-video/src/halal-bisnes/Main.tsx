// TikTok "Sijil Halal Malaysia — bukan sekadar pengiktirafan".
// base.mp4 (ustaz, grade + potongan) + lapisan: hook, kad soalan, subtitle kecil, whiteboard, kad penutup, logo.
// Semua masa datang dari timeline.json (dijana oleh pipeline/timeline.py daripada EDL + masa perkataan Whisper).
import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import TL from "./timeline.json";
import { Whiteboard, INK } from "./Whiteboard";

const NAVY = "#0E1E3F";
const GOLD = "#E9C46A";
const GOLD_D = "#C9A24B";

const FONTS: [string, string, string][] = [
  ["Sora", "700", "halal-bisnes/sora-latin-700-normal.woff2"],
  ["Inter", "500", "halal-bisnes/inter-latin-500-normal.woff2"],
  ["Inter", "600", "halal-bisnes/inter-latin-600-normal.woff2"],
  ["PermanentMarker", "400", "halal-bisnes/permanent-marker-latin-400-normal.woff2"],
];
const fontHandle = delayRender("fonts");
Promise.all(
  FONTS.map(([family, weight, file]) => {
    const f = new FontFace(family, `url(${staticFile(file)})`, { weight, style: "normal" });
    return f.load().then((l) => document.fonts.add(l));
  }),
).then(() => continueRender(fontHandle));

export const HALAL_BISNES_FRAMES = TL.total;

type Shot = { f0: number; f1: number; s0: number; s1: number; oy: number };
type Cue = { f0: number; f1: number; parts: [string, number][] };

const useZoom = () => {
  const frame = useCurrentFrame();
  const sh = (TL.shots as Shot[]).find((x) => frame >= x.f0 && frame < x.f1);
  let scale = 1, oy = 30, ty = 0;
  if (sh) {
    const t = interpolate(frame, [sh.f0, sh.f1], [0, 1], { easing: Easing.inOut(Easing.quad) });
    scale = sh.s0 + (sh.s1 - sh.s0) * t;
    oy = sh.oy;
  }
  return { scale, oy, ty };
};

const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const H = TL.hook;
  if (frame < H.f0 || frame >= H.f1) return null;
  const inS = spring({ frame, fps, config: { damping: 18, stiffness: 160, mass: 0.7 } });
  const out = interpolate(frame, [H.f1 - 4, H.f1], [1, 0], { extrapolateLeft: "clamp" });
  // "ZAKAT" dihentak ketika perkataan itu disebut
  const z = spring({ frame: frame - H.zakatF, fps, config: { damping: 9, stiffness: 220, mass: 0.6 } });
  const zOn = frame >= H.zakatF;
  const line = (txt: string, size: number, color = "#fff", extra: React.CSSProperties = {}) => (
    <div
      style={{
        fontFamily: "Sora",
        fontWeight: 700,
        fontSize: size,
        lineHeight: 1.08,
        letterSpacing: 1,
        color,
        textShadow: "0 4px 22px rgba(0,0,0,0.55), 0 1px 3px rgba(0,0,0,0.6)",
        ...extra,
      }}
    >
      {txt}
    </div>
  );
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 330, opacity: out }}>
      <div style={{ textAlign: "center", transform: `translateY(${(1 - inS) * 40}px) scale(${0.94 + inS * 0.06})`, opacity: inS }}>
        {line("HA, BAGI ORANG ISLAM,", 58)}
        {line("BOLEH BAYAR", 64)}
        {line("ZAKAT", 150, zOn ? GOLD : "#fff", {
          transform: zOn ? `scale(${1 + Math.max(0, 1 - z) * 0.35})` : "scale(0.9)",
          marginTop: 4,
          textShadow: zOn
            ? "0 0 38px rgba(233,196,106,0.55), 0 4px 22px rgba(0,0,0,0.55)"
            : "0 4px 22px rgba(0,0,0,0.55)",
        })}
      </div>
    </AbsoluteFill>
  );
};

const QuestionCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const C = TL.card;
  if (frame < C.f0 || frame >= C.f1) return null;
  const f = frame - C.f0;
  const inS = spring({ frame: f, fps, config: { damping: 15, stiffness: 150, mass: 0.7 } });
  const out = interpolate(frame, [C.f1 - 7, C.f1], [1, 0], { extrapolateLeft: "clamp" });
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingTop: 300, opacity: out }}>
      <div
        style={{
          width: 880,
          padding: "40px 48px 44px",
          borderRadius: 34,
          background: "rgba(14,30,63,0.88)",
          border: "2px solid rgba(233,196,106,0.7)",
          boxShadow: "0 24px 70px rgba(0,0,0,0.45)",
          transform: `translateY(${(1 - inS) * 90}px) scale(${0.9 + inS * 0.1})`,
          opacity: Math.min(1, inS * 1.4),
        }}
      >
        <div style={{ fontFamily: "Inter", fontWeight: 600, fontSize: 28, letterSpacing: 7, color: GOLD, marginBottom: 14 }}>
          SOALAN
        </div>
        <div style={{ fontFamily: "Sora", fontWeight: 700, fontSize: 54, lineHeight: 1.2, color: "#fff" }}>
          Apa kaitan <span style={{ color: GOLD }}>sijil halal</span> dengan perkembangan perniagaan?
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const cue = (TL.cues as Cue[]).find((c) => frame >= c.f0 && frame < c.f1);
  if (!cue) return null;
  const a = interpolate(frame, [cue.f0, cue.f0 + 3, cue.f1 - 3, cue.f1], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 395 }}>
      <div
        style={{
          maxWidth: 880,
          textAlign: "center",
          fontFamily: "Inter",
          fontWeight: 600,
          fontSize: 42,
          lineHeight: 1.28,
          color: "#fff",
          opacity: a,
          padding: "10px 24px",
          borderRadius: 14,
          background: "rgba(8,14,30,0.82)",
          textShadow: "0 2px 8px rgba(0,0,0,0.7)",
          transform: `translateY(${(1 - a) * 6}px)`,
        }}
      >
        {cue.parts.map(([t, hl], i) => (
          <span key={i} style={hl ? { color: GOLD, fontWeight: 600 } : undefined}>
            {t}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const Scene: React.FC<{ id: string; frames: number }> = ({ id, frames }) => {
  const frame = useCurrentFrame();
  const inA = interpolate(frame, [0, 9], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const outA = interpolate(frame, [frames - 9, frames], [1, 0], { extrapolateLeft: "clamp" });
  // Whiteboard satu skrin penuh: kertas putih menutup video ustaz (suara ustaz kekal)
  return (
    <AbsoluteFill style={{ opacity: inA * outA }}>
      <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 50% 40%, #FFFFFF 0%, #F6F4EE 100%)" }} />
      <div style={{ position: "absolute", left: 0, top: 440, width: 1080, height: 934 }}>
        <Whiteboard id={id} frames={frames} />
      </div>
    </AbsoluteFill>
  );
};

const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const E = TL.end;
  if (frame < E.f0) return null;
  const f = frame - E.f0;
  const a = interpolate(f, [0, 10], [0, 1], { extrapolateRight: "clamp" });
  const s = spring({ frame: f - 6, fps, config: { damping: 200 } });
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(14,30,63,0.2) 0%, rgba(14,30,63,0.78) 55%, rgba(14,30,63,0.9) 100%)" }} />
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 540 }}>
        <div style={{ textAlign: "center", transform: `translateY(${(1 - s) * 30}px)`, opacity: s }}>
          <div style={{ width: 190, height: 190, borderRadius: 95, background: "#fff", margin: "0 auto 36px", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 12px 40px rgba(0,0,0,0.4)" }}>
            <Img src={staticFile("halal-bisnes/halal.png")} style={{ width: 150, height: 143 }} />
          </div>
          <div style={{ fontFamily: "Sora", fontWeight: 700, fontSize: 62, color: "#fff", lineHeight: 1.15 }}>JANGAN RAGU-RAGU LAGI.</div>
          <div style={{ fontFamily: "Sora", fontWeight: 700, fontSize: 52, color: GOLD, lineHeight: 1.2, marginTop: 14 }}>
            DAPATKAN SIJIL HALAL MALAYSIA.
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const HalalBisnes: React.FC = () => {
  const frame = useCurrentFrame();
  const { scale, oy, ty } = useZoom();
  const inBeep = frame >= TL.beep.f0 && frame < TL.beep.f1;
  const inHook = frame < TL.hook.f1;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: inBeep ? undefined : `translateY(${ty}px) scale(${scale})`, transformOrigin: `50% ${oy}%` }}>
        <OffthreadVideo src={staticFile("halal-bisnes/base.mp4")} muted />
      </AbsoluteFill>
      {(TL.scenes as { id: string; f0: number; f1: number }[]).map((s) => (
        <Sequence key={s.id} from={s.f0} durationInFrames={s.f1 - s.f0}>
          <Scene id={s.id[0]} frames={s.f1 - s.f0} />
        </Sequence>
      ))}
      <Hook />
      <QuestionCard />
      {!inBeep && !inHook && frame < TL.end.f0 && <Subtitles />}
      <EndCard />
      {!inBeep && (
        <AbsoluteFill>
          <Img src={staticFile("halal-bisnes/logo.png")} style={{ width: 1080, height: 1920 }} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

void INK;
void GOLD_D;
void NAVY;

// Pratonton: hanya lima animasi whiteboard (tanpa video ustaz), panjang sebenar setiap babak.
export const WB_PREVIEW_FRAMES = (TL.scenes as { f0: number; f1: number }[]).reduce((a, s) => a + (s.f1 - s.f0) + 6, 0);
export const WhiteboardPreview: React.FC = () => {
  let at = 0;
  return (
    <AbsoluteFill style={{ background: "#FBFAF6" }}>
      {(TL.scenes as { id: string; f0: number; f1: number }[]).map((s) => {
        const n = s.f1 - s.f0; const from = at; at += n + 6;
        return (
          <Sequence key={s.id} from={from} durationInFrames={n + 6}>
            <Scene id={s.id[0]} frames={n} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
