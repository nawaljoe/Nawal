import React, { useEffect, useState } from "react";
import {
  AbsoluteFill, Audio, Easing, OffthreadVideo, Sequence, continueRender, delayRender,
  interpolate, staticFile, useCurrentFrame,
} from "remotion";
import captions from "./captions.json";
import { CLIP_LEN, FPS, SEGS, Seg, TOTAL_FRAMES } from "./timeline";

const W = 1080, H = 1920;
const PANEL_H = 860; // tinggi panel B-roll bila terbuka penuh
const FEATHER = 170; // lebar tepi berbulu (px)
const TRANS = 21; // 0.7s
const OVERLAP = 10; // silang-pudar antara dua B-roll bersambung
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
    <div style={{ position: "absolute", left: 70, right: 70, top: 1440, height: 230, display: "flex", alignItems: "center", justifyContent: "center", opacity: op, transform: `translateY(${ty}px)` }}>
      <div style={{ textAlign: "center", fontFamily: "SoraCap, sans-serif", fontWeight: 700, fontSize: 64, lineHeight: 1.22, color: "#fff", letterSpacing: -0.5, textShadow: "0 3px 18px rgba(0,0,0,.65), 0 1px 3px rgba(0,0,0,.8)" }}>
        {c.words.map((w, i) => (
          <span key={i} style={{ color: w.hl ? "#F6C96B" : "#fff" }}>{w.t}{i < c.words.length - 1 ? " " : ""}</span>
        ))}
      </div>
    </div>
  );
};

export const UstazBroll: React.FC = () => {
  const frame = useCurrentFrame();
  const [h] = useState(() => delayRender("font"));
  useEffect(() => {
    new FontFace("SoraCap", `url(${staticFile("sijil-halal/sora-latin-700-normal.woff2")})`, { weight: "700" })
      .load().then((ff) => { document.fonts.add(ff); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);

  const p = panelProgress(frame);
  const R = PANEL_H * p;
  const F = Math.min(FEATHER, R);
  const mask = `linear-gradient(180deg,#000 0px,#000 ${Math.max(R - F, 0)}px,transparent ${R}px)`;

  // ustaz: penuh bingkai → turun & sedikit zum bila panel terbuka; nafas perlahan sepanjang video
  const breathe = 0.022 * (1 - Math.cos((2 * Math.PI * frame) / (FPS * 18))) / 2;
  const scale = 1 + 0.08 * p + breathe;
  const ty = 351 * p;
  const fade = interpolate(frame, [TOTAL_FRAMES - 8, TOTAL_FRAMES], [1, 0], { extrapolateLeft: "clamp" });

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
      </div>
      {/* LAPISAN 3 — bayang bawah untuk kebolehbacaan sari kata */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 640, background: "linear-gradient(180deg,rgba(10,6,5,0) 0%,rgba(10,6,5,.5) 100%)", pointerEvents: "none" }} />
      {/* LAPISAN 4 — sari kata */}
      <Caption />
    </AbsoluteFill>
  );
};
