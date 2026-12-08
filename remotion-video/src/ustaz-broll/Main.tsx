import React, { useEffect, useState } from "react";
import {
  AbsoluteFill, Audio, Easing, Img, spring, useVideoConfig, OffthreadVideo, Sequence, continueRender, delayRender,
  interpolate, staticFile, useCurrentFrame,
} from "remotion";
import captions from "./captions.json";
import { CALLOUTS, Callout as CalloutT } from "./callouts";
import { CLIP_LEN, FPS, SEGS, Seg } from "./timeline";

const W = 1080, H = 1920;
const PANEL_H = 860; // tinggi panel B-roll bila terbuka penuh
const FEATHER = 170; // lebar tepi berbulu (px)
const TRANS = 21; // 0.7s
const OVERLAP = 10; // silang-pudar antara dua B-roll bersambung
const BLUE = "#0B3D91", RED = "#C8102E";
const ease = Easing.bezier(0.65, 0, 0.35, 1);

// ── kumpulan B-roll bersambung (panel buka sekali untuk satu kumpulan) ──
const groups: { s: number; e: number }[] = [];
SEGS.forEach((g) => {
  const last = groups[groups.length - 1];
  if (last && Math.abs(last.e - g.from) < 0.01) last.e = g.to;
  else groups.push({ s: g.from, e: g.to });
});

const panelProgress = (frame: number) => {
  let p = 0;
  for (const g of groups) {
    const a = interpolate(frame, [g.s * FPS, g.s * FPS + TRANS], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
    const b = interpolate(frame, [g.e * FPS - TRANS, g.e * FPS], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
    p = Math.max(p, Math.min(a, b));
  }
  return p;
};

const BrollSeg: React.FC<{ seg: Seg; overlapIn: boolean; dur: number }> = ({ seg, overlapIn, dur }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, dur], [0, 1], { extrapolateRight: "clamp" });
  const z = seg.zoom[0] + (seg.zoom[1] - seg.zoom[0]) * t;
  const px = (seg.pan ?? 0) * t;
  const op = overlapIn ? interpolate(f, [0, OVERLAP], [0, 1], { extrapolateRight: "clamp" }) : 1;
  const avail = CLIP_LEN[seg.clip] - seg.inAt - 0.06;
  const rate = Math.min(1, avail / (dur / FPS)); // perlahan halus bila klip pendek
  const top = -(H - PANEL_H) * seg.focus;
  const originY = PANEL_H / 2 - top;
  return (
    <AbsoluteFill style={{ opacity: op }}>
      <div style={{ position: "absolute", left: 0, top, width: W, height: H, transformOrigin: `50% ${originY}px`, transform: `translateX(${px}px) scale(${z})` }}>
        <OffthreadVideo
          src={staticFile(`ustaz-broll/broll/${seg.clip}.mp4`)}
          startFrom={Math.round(seg.inAt * FPS)}
          muted
          playbackRate={rate}
          style={{ width: W, height: H, objectFit: "cover" }}
        />
      </div>
    </AbsoluteFill>
  );
};

const Caption: React.FC = () => {
  const frame = useCurrentFrame();
  const c = captions.find((x) => frame >= x.f0 && frame < x.f1);
  if (!c) return null;
  const l = frame - c.f0;
  const op = interpolate(l, [0, 5], [0, 1], { extrapolateRight: "clamp" }) * interpolate(frame, [c.f1 - 4, c.f1], [1, 0], { extrapolateLeft: "clamp" });
  const ty = interpolate(l, [0, 7], [14, 0], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 1379, height: 150, display: "flex", alignItems: "center", justifyContent: "center", opacity: op, transform: `translateY(${ty}px)` }}>
      <div style={{ textAlign: "center", fontFamily: "SoraCap, sans-serif", fontWeight: 700, fontSize: 58, lineHeight: 1.18, color: "#fff", letterSpacing: -0.5, textShadow: "0 3px 18px rgba(0,0,0,.65), 0 1px 3px rgba(0,0,0,.8)" }}>
        {c.words.map((w, i) => (
          <React.Fragment key={i}>
            {w.hl ? (
              <span style={{ background: BLUE, borderBottom: `5px solid ${RED}`, borderRadius: 12, padding: "0 14px 2px", boxShadow: "0 6px 18px rgba(0,0,0,.4)", textShadow: "none" }}>{w.t}</span>
            ) : (
              w.t
            )}
            {i < c.words.length - 1 ? " " : ""}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};


const Icon: React.FC<{ kind: string }> = ({ kind }) => {
  if (kind === "check") return (<svg width="64" height="64" viewBox="0 0 64 64"><path d="M14 33l13 13 24-28" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" /></svg>);
  if (kind === "cross") return (<svg width="60" height="60" viewBox="0 0 64 64"><path d="M16 16l32 32M48 16L16 48" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" /></svg>);
  if (kind === "crescent") return (
    <svg width="76" height="76" viewBox="0 0 76 76">
      <path d="M44 12a26 26 0 1 0 0 52 21 21 0 1 1 0-52z" fill="#fff" />
      <path d="M55 24l2.8 6.2 6.7.7-5 4.6 1.4 6.6-5.9-3.4-5.9 3.4 1.4-6.6-5-4.6 6.7-.7z" fill="#fff" />
    </svg>
  );
  return <span style={{ fontFamily: "SoraCap, sans-serif", fontWeight: 700, fontSize: kind.length > 2 ? 44 : 58, color: "#fff", letterSpacing: -1 }}>{kind}</span>;
};

const CalloutCard: React.FC<{ c: CalloutT }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f0 = Math.round(c.from * FPS), f1 = Math.round(c.to * FPS);
  if (frame < f0 || frame >= f1) return null;
  const l = frame - f0;
  const s = spring({ frame: l, fps, config: { damping: 15, stiffness: 150, mass: 0.7 } });
  const out = interpolate(frame, [f1 - 8, f1], [1, 0], { extrapolateLeft: "clamp" });
  const wipe = interpolate(l, [3, 15], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const stripe = interpolate(l, [6, 24], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const bad = c.badge === "cross";
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 292, opacity: Math.min(1, l / 5) * out, transform: `translateY(${(1 - s) * -70 - (1 - out) * 24}px) scale(${0.9 + 0.1 * s})`, transformOrigin: "50% 0%" }}>
      <div style={{ position: "relative", display: "flex", height: 128, background: "#fff", borderRadius: 22, overflow: "hidden", boxShadow: "0 16px 44px rgba(0,0,0,.45)" }}>
        <div style={{ width: 128, background: bad ? RED : BLUE, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
          <div style={{ transform: `scale(${0.6 + 0.4 * s})` }}><Icon kind={c.badge} /></div>
        </div>
        <div style={{ flex: 1, padding: "0 30px", display: "flex", flexDirection: "column", justifyContent: "center", clipPath: `inset(0 ${(1 - wipe) * 100}% 0 0)` }}>
          <div style={{ fontFamily: "SoraCap, sans-serif", fontWeight: 700, fontSize: 45, lineHeight: 1.05, color: bad ? RED : BLUE, letterSpacing: -0.5, whiteSpace: "nowrap" }}>{c.title}</div>
          {c.sub ? <div style={{ fontFamily: "InterCap, sans-serif", fontWeight: 600, fontSize: 27, color: "#3a3f4b", marginTop: 8, whiteSpace: "nowrap" }}>{c.sub}</div> : null}
        </div>
        <div style={{ position: "absolute", left: 128, right: 0, bottom: 0, height: 9, background: RED, transformOrigin: "0 50%", transform: `scaleX(${stripe})` }} />
      </div>
    </div>
  );
};

const TITLE: { t: string; bg: string; ul: string }[] = [
  { t: "ORANG AWAM", bg: BLUE, ul: RED },
  { t: "BOLEH MOHON", bg: BLUE, ul: RED },
  { t: "ELAUN ISBAT?", bg: RED, ul: "#fff" },
];
const TITLE_IN = 14, TITLE_OUT = Math.round(6.2 * FPS);
const TitleCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < TITLE_IN || frame >= TITLE_OUT) return null;
  const out = interpolate(frame, [TITLE_OUT - 10, TITLE_OUT], [1, 0], { extrapolateLeft: "clamp" });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 12, transform: `translateY(${(1 - out) * -40}px)`, opacity: out }}>
      {TITLE.map((l, i) => {
        const k = frame - TITLE_IN - i * 5;
        const s = spring({ frame: k, fps, config: { damping: 14, stiffness: 170, mass: 0.7 } });
        return (
          <div key={i} style={{ background: l.bg, borderBottom: `8px solid ${l.ul}`, borderRadius: 16, padding: "4px 38px 10px", fontFamily: "SoraCap, sans-serif", fontWeight: 700, fontSize: 108, lineHeight: 1.08, letterSpacing: -2, color: "#fff", whiteSpace: "nowrap", boxShadow: "0 14px 40px rgba(0,0,0,.45)", opacity: Math.min(1, Math.max(0, k / 4)), transform: `translateX(${(1 - s) * -110}px) scale(${0.94 + 0.06 * s})` }}>
            {l.t}
          </div>
        );
      })}
    </div>
  );
};

export const UstazBroll: React.FC<{ hideText?: boolean; hideLogo?: boolean; hideCaption?: boolean }> = ({ hideText, hideLogo, hideCaption }) => {
  const frame = useCurrentFrame();
  const [h] = useState(() => delayRender("font"));
  useEffect(() => {
    Promise.all([
      new FontFace("SoraCap", `url(${staticFile("sijil-halal/sora-latin-700-normal.woff2")})`, { weight: "700" }).load(),
      new FontFace("InterCap", `url(${staticFile("sijil-halal/inter-latin-600-normal.woff2")})`, { weight: "600" }).load(),
    ]).then((fs) => { fs.forEach((ff) => document.fonts.add(ff)); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);

  const p = panelProgress(frame);
  const R = PANEL_H * p;
  const F = Math.min(FEATHER, R);
  const mask = `linear-gradient(180deg,#000 0px,#000 ${Math.max(R - F, 0)}px,transparent ${R}px)`;

  // ustaz: penuh bingkai → turun & sedikit zum bila panel terbuka; nafas perlahan sepanjang video
  const breathe = 0.022 * (1 - Math.cos((2 * Math.PI * frame) / (FPS * 18))) / 2;
  const scale = 1 + 0.08 * p + breathe;
  const ty = 351 * p;
  const fade = 1;

  return (
    <AbsoluteFill style={{ backgroundColor: "#120d0b", opacity: fade }}>
      <Audio src={staticFile("ustaz-broll/ustaz_clean.wav")} />
      {/* LAPISAN 1 — ustaz */}
      <AbsoluteFill style={{ transformOrigin: "50% 0%", transform: `translateY(${ty}px) scale(${scale})` }}>
        <OffthreadVideo src={staticFile("ustaz-broll/ustaz_graded.mp4")} muted style={{ width: W, height: H }} />
      </AbsoluteFill>
      {/* LAPISAN 2 — panel B-roll dengan topeng berbulu */}
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: PANEL_H, overflow: "hidden", WebkitMaskImage: mask, maskImage: mask }}>
        {SEGS.map((s, i) => {
          const from = Math.round(s.from * FPS);
          const contiguousNext = SEGS[i + 1] && Math.abs(SEGS[i + 1].from - s.to) < 0.01;
          const dur = Math.round((s.to - s.from) * FPS) + (contiguousNext ? OVERLAP : 0);
          const overlapIn = i > 0 && Math.abs(SEGS[i - 1].to - s.from) < 0.01;
          return (
            <Sequence key={i} from={from} durationInFrames={dur}>
              <BrollSeg seg={s} overlapIn={overlapIn} dur={dur} />
            </Sequence>
          );
        })}
        {/* sedikit bayang atas supaya bar status telefon tak lenyap */}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(0,0,0,.28) 0%,rgba(0,0,0,0) 22%)" }} />
        {/* wap tema Johor: biru dari bawah, merah halus dari atas */}
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg,rgba(200,16,46,.10) 0%,rgba(200,16,46,0) 30%,rgba(11,61,145,0) 55%,rgba(11,61,145,.34) 100%)`, mixBlendMode: "soft-light" }} />
      </div>
      {/* LAPISAN 3 — bayang bawah untuk kebolehbacaan sari kata */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 640, background: "linear-gradient(180deg,rgba(10,6,5,0) 0%,rgba(10,6,5,.5) 100%)", pointerEvents: "none" }} />
      {/* LAPISAN 4 — sari kata */}
      {/* LAPISAN 5 — callout teks tema Johor */}
      {hideText ? null : <TitleCard />}
      {hideText ? null : CALLOUTS.map((c, i) => <CalloutCard key={i} c={c} />)}
      {/* LAPISAN 6 — SFX (halus, di bawah suara) */}
      {groups.map((g, i) => (
        <React.Fragment key={`g${i}`}>
          <Sequence from={Math.max(0, Math.round(g.s * FPS) - 3)}><Audio src={staticFile("ustaz-broll/sfx/whoosh_in.wav")} volume={0.3} /></Sequence>
          <Sequence from={Math.round(g.e * FPS) - TRANS - 2}><Audio src={staticFile("ustaz-broll/sfx/whoosh_out.wav")} volume={0.26} /></Sequence>
        </React.Fragment>
      ))}
      <Sequence from={TITLE_IN}><Audio src={staticFile("ustaz-broll/sfx/hit.wav")} volume={0.36} /></Sequence>
      {CALLOUTS.map((c, i) => (
        <Sequence key={`c${i}`} from={Math.round(c.from * FPS)}>
          <Audio src={staticFile(`ustaz-broll/sfx/${c.sfx}.wav`)} volume={c.sfx === "hit" ? 0.34 : 0.28} />
          {c.sfx !== "no" ? <Sequence from={4}><Audio src={staticFile("ustaz-broll/sfx/ding.wav")} volume={0.16} /></Sequence> : null}
        </Sequence>
      ))}
      {hideText || hideCaption ? null : <Caption />}
      {/* LAPISAN 7 — logo: jata Johor + Maju Johor (atas), tera air Fared Khalid (bawah) */}
      {hideLogo ? null : <Img src={staticFile("ustaz-broll/logo.png")} style={{ position: "absolute", left: 0, top: 0, width: W, height: H, pointerEvents: "none" }} />}
    </AbsoluteFill>
  );
};
