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
  const H = TL.hook as { f0: number; f1: number; z1F: number; p2F: number; z2F: number };
  if (frame < H.f0 || frame >= H.f1) return null;
  const phase2 = frame >= H.p2F;
  const t0 = phase2 ? H.p2F : 0;
  const inS = spring({ frame: frame - t0, fps, config: { damping: 18, stiffness: 160, mass: 0.7 } });
  const out = interpolate(frame, [H.f1 - 4, H.f1], [1, 0], { extrapolateLeft: "clamp" });
  const zF = phase2 ? H.z2F : H.z1F;
  const z = spring({ frame: frame - zF, fps, config: { damping: 9, stiffness: 220, mass: 0.6 } });
  const zOn = frame >= zF;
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
  const zakat = (size: number) =>
    line("ZAKAT", size, zOn ? GOLD : "#fff", {
      transform: zOn ? `scale(${1 + Math.max(0, 1 - z) * 0.35})` : "scale(0.92)",
      marginTop: 4,
      textShadow: zOn ? "0 0 38px rgba(233,196,106,0.55), 0 4px 22px rgba(0,0,0,0.55)" : "0 4px 22px rgba(0,0,0,0.55)",
    });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 330, opacity: out }}>
      <div style={{ textAlign: "center", transform: `translateY(${(1 - inS) * 40}px) scale(${0.94 + inS * 0.06})`, opacity: Math.min(1, inS * 1.5) }}>
        {!phase2 ? (
          <>
            {line("BOLEH BAYAR", 84)}
            {zakat(170)}
          </>
        ) : (
          <>
            {line("HA, BAGI ORANG ISLAM KAN,", 52)}
            {line("BOLEH BAYAR", 70)}
            {zakat(140)}
            {line("DEKAT SITU", 52)}
          </>
        )}
      </div>
    </AbsoluteFill>
  );
};

const NameCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const N = TL.name;
  if (frame < N.f0 || frame >= N.f1) return null;
  const f = frame - N.f0;
  const inS = spring({ frame: f, fps, config: { damping: 18, stiffness: 140, mass: 0.8 } });
  const out = interpolate(frame, [N.f1 - 8, N.f1], [1, 0], { extrapolateLeft: "clamp" });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "flex-start", paddingBottom: 690, paddingLeft: 60, opacity: out }}>
      <div
        style={{
          display: "flex",
          width: 900,
          borderRadius: 18,
          overflow: "hidden",
          background: "rgba(14,30,63,0.9)",
          boxShadow: "0 18px 50px rgba(0,0,0,0.45)",
          transform: `translateX(${(1 - inS) * -140}px)`,
          opacity: Math.min(1, inS * 1.5),
        }}
      >
        <div style={{ width: 12, background: GOLD }} />
        <div style={{ padding: "22px 30px 24px" }}>
          <div style={{ fontFamily: "Sora", fontWeight: 700, fontSize: 44, lineHeight: 1.15, color: "#fff" }}>Mohamad Yusof bin Mahmod</div>
          <div style={{ fontFamily: "Inter", fontWeight: 600, fontSize: 31, color: GOLD, marginTop: 8 }}>Auditor Syariah</div>
          <div style={{ fontFamily: "Inter", fontWeight: 500, fontSize: 27, lineHeight: 1.3, color: "rgba(255,255,255,0.92)", marginTop: 4 }}>
            Unit Penguatkuasaan dan Pemantauan,
            <br />
            Bahagian Pengurusan Halal, JAINJ
          </div>
        </div>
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
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 480 }}>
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

const Board: React.FC = () => (
  <AbsoluteFill>
    {/* bingkai kayu */}
    <AbsoluteFill
      style={{
        background:
          "repeating-linear-gradient(90deg, rgba(120,70,20,0.10) 0 3px, rgba(255,230,180,0.08) 3px 9px), linear-gradient(135deg,#E8BE84 0%,#D4A062 45%,#E6B87A 100%)",
      }}
    />
    {/* papan hijau */}
    <div
      style={{
        position: "absolute",
        left: 58,
        top: 58,
        right: 58,
        bottom: 168,
        background: "radial-gradient(90% 70% at 50% 45%, #356B55 0%, #27553F 55%, #1B3F2F 100%)",
        boxShadow: "inset 0 10px 30px rgba(0,0,0,0.55), inset 0 0 60px rgba(0,0,0,0.35), 0 0 0 4px rgba(120,80,30,0.65)",
      }}
    >
      {/* kesan padam */}
      <div style={{ position: "absolute", left: 120, top: 260, width: 620, height: 380, background: "radial-gradient(closest-side, rgba(255,255,255,0.07), transparent)", transform: "rotate(-8deg)" }} />
      <div style={{ position: "absolute", right: 60, top: 980, width: 560, height: 360, background: "radial-gradient(closest-side, rgba(255,255,255,0.06), transparent)", transform: "rotate(10deg)" }} />
    </div>
    {/* rak kapur */}
    <div
      style={{
        position: "absolute",
        left: 40,
        right: 40,
        bottom: 98,
        height: 70,
        borderRadius: 8,
        background: "linear-gradient(180deg,#F0CC95 0%,#D6A566 60%,#B98448 100%)",
        boxShadow: "0 8px 18px rgba(0,0,0,0.35)",
      }}
    >
      <div style={{ position: "absolute", right: 120, top: -14, width: 120, height: 18, borderRadius: 4, background: "#F7F4EA", transform: "rotate(-6deg)", boxShadow: "0 3px 5px rgba(0,0,0,0.3)" }} />
      <div style={{ position: "absolute", right: 250, top: -24, width: 150, height: 30, borderRadius: 4, background: "linear-gradient(180deg,#E8E2D0,#B8B09A)", boxShadow: "0 3px 5px rgba(0,0,0,0.3)" }} />
    </div>
  </AbsoluteFill>
);

const BoardBlock: React.FC<{ frames: number }> = ({ frames }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 10, frames - 10, frames], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <Board />
    </AbsoluteFill>
  );
};

export const Scene: React.FC<{ id: string; frames: number }> = ({ id, frames }) => {
  const frame = useCurrentFrame();
  const inA = interpolate(frame, [0, 9], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const outA = interpolate(frame, [frames - 9, frames], [1, 0], { extrapolateLeft: "clamp" });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, top: 300, width: 1080, height: 1012, opacity: inA * outA }}>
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
  // jeda panjang ustaz: papan hilang sekejap, video ustaz disorot (zum perlahan + vinyet)
  const beat = (TL.beats as { f0: number; f1: number }[]).find((b) => frame >= b.f0 - 4 && frame < b.f1 + 4);
  const bo = beat ? interpolate(frame, [beat.f0 - 4, beat.f0, beat.f1, beat.f1 + 4], [1, 0, 0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  const k = 1 - bo;
  const prog = beat ? Math.max(0, Math.min(1, (frame - beat.f0 + 4) / (beat.f1 - beat.f0 + 8))) : 0;
  const zs = scale * bo + (1.07 + 0.05 * prog) * k;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: inBeep ? undefined : `translateY(${ty * bo}px) scale(${zs})`, transformOrigin: `50% ${oy}%` }}>
        <OffthreadVideo src={staticFile("halal-bisnes/base.mp4")} muted />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: bo }}>
        <Sequence from={TL.block.f0} durationInFrames={TL.block.f1 - TL.block.f0}>
          <BoardBlock frames={TL.block.f1 - TL.block.f0} />
        </Sequence>
        {(TL.scenes as { id: string; f0: number; f1: number }[]).map((s) => (
          <Sequence key={s.id} from={s.f0} durationInFrames={s.f1 - s.f0}>
            <Scene id={s.id[0]} frames={s.f1 - s.f0} />
          </Sequence>
        ))}
      </AbsoluteFill>
      {k > 0 && <AbsoluteFill style={{ opacity: k, background: "radial-gradient(ellipse 70% 55% at 50% 40%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.7) 100%)" }} />}
      <Hook />
      <QuestionCard />
      <NameCard />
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
            <Board />
            <Scene id={s.id[0]} frames={n} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
