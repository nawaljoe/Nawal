import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BRollClip } from "../Amanah/Amanah";
import { fonts } from "../Amanah/fonts";
import { PopText } from "../Amanah/PopText";
import {
  ARABIC,
  CLOSING,
  CLOSING_LEN,
  CLOSING_S,
  FPS,
  MAIN_FRAMES,
  MEANING,
  OUTRO_FRAMES,
  OUTRO_XFADE,
  PASS1_S,
  PASS2_S,
  PHRASE_END,
  PHRASE_T,
  SHOTS,
  SOUND_LEN,
  TITLE_S,
} from "./data";

const f = (s: number) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const XFADE = 8;
// Zon teks bawah: muka dalam rakaman kebanyakannya pada y 350-1000
const ZONE = { top: 1010, bottom: 1500 };
const GOLD = "#FFD27A";

/* ── Latar rakaman ── */
const Background: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {SHOTS.map((s, i) => {
        const start = f(s.at);
        const end = i + 1 < SHOTS.length ? f(SHOTS[i + 1].at) : MAIN_FRAMES;
        return (
          <Sequence
            key={i}
            from={Math.max(0, start - (i === 0 ? 0 : XFADE))}
            durationInFrames={end - start + XFADE * 2}
            layout="none"
          >
            <BRollClip b={s.b} />
          </Sequence>
        );
      })}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(0,0,0,0.30) 0%, rgba(0,0,0,0.10) 18%, rgba(0,0,0,0.10) 42%, rgba(0,0,0,0.55) 54%, rgba(0,0,0,0.80) 68%, rgba(0,0,0,0.80) 84%, rgba(0,0,0,0.55) 100%)",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.5) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

/* ── Tajuk: Salam Ahad → Doa Pagi ── */
const Title: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = f(TITLE_S) + 6;
  const out = interpolate(frame, [dur - 10, dur], [0, 1], clamp);
  const t1 = spring({
    frame: frame - 1,
    fps,
    config: { damping: 11, stiffness: 150 },
  });
  const t2 = spring({ frame: frame - 18, fps, config: { damping: 13 } });
  const line = interpolate(frame, [14, 36], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  return (
    <AbsoluteFill
      style={{
        top: ZONE.top,
        height: ZONE.bottom - ZONE.top,
        justifyContent: "center",
        alignItems: "center",
        opacity: 1 - out,
        filter: `blur(${out * 10}px)`,
      }}
    >
      <div
        style={{
          fontFamily: fonts.serif,
          fontStyle: "italic",
          fontWeight: 700,
          fontSize: 150,
          color: GOLD,
          transform: `translateY(${(1 - t1) * 60}px) scale(${0.4 + 0.6 * t1})`,
          opacity: Math.min(1, t1 * 1.5),
          textShadow:
            "0 0 40px rgba(255,180,80,0.5), 0 6px 24px rgba(0,0,0,0.7)",
          lineHeight: 1.1,
        }}
      >
        Salam Ahad
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 22,
          marginTop: 14,
        }}
      >
        <div
          style={{
            width: 110 * line,
            height: 2,
            background: `linear-gradient(90deg, rgba(255,210,122,0), ${GOLD})`,
          }}
        />
        <div
          style={{
            fontFamily: fonts.sans,
            fontWeight: 700,
            fontSize: 46,
            letterSpacing: 14,
            color: "white",
            opacity: t2,
            transform: `translateY(${(1 - t2) * 24}px)`,
            textShadow: "0 3px 14px rgba(0,0,0,0.7)",
          }}
        >
          DOA PAGI
        </div>
        <div
          style={{
            width: 110 * line,
            height: 2,
            background: `linear-gradient(90deg, ${GOLD}, rgba(255,210,122,0))`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

/* ── Label kecil di atas selepas tajuk ── */
const HeaderPill: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({
    frame: frame - f(TITLE_S) + 2,
    fps,
    config: { damping: 18 },
  });
  const out = interpolate(
    frame,
    [MAIN_FRAMES - 20, MAIN_FRAMES - 4],
    [0, 1],
    clamp,
  );
  return (
    <div
      style={{
        position: "absolute",
        top: 272,
        width: "100%",
        display: "flex",
        justifyContent: "center",
        opacity: s * (1 - out),
        transform: `translateY(${(1 - s) * -30}px)`,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          padding: "12px 30px",
          borderRadius: 999,
          border: "1.5px solid rgba(255,210,122,0.7)",
          background: "rgba(10,10,14,0.45)",
        }}
      >
        <span style={{ color: GOLD, fontSize: 22 }}>✦</span>
        <span
          style={{
            fontFamily: fonts.sans,
            fontWeight: 700,
            fontSize: 28,
            letterSpacing: 6,
            color: "white",
          }}
        >
          SALAM AHAD · DOA PAGI
        </span>
        <span style={{ color: GOLD, fontSize: 22 }}>✦</span>
      </div>
    </div>
  );
};

/* ── Frasa yang muncul ikut bacaan (frasa semasa = emas, terdahulu = putih) ── */
const SyncedPhrases: React.FC<{
  phrases: string[];
  arabic?: boolean;
  fontSize: number;
}> = ({ phrases, arabic, fontSize }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = f(SOUND_LEN);
  const out = interpolate(frame, [total - 10, total], [0, 1], clamp);
  return (
    <AbsoluteFill
      style={{
        top: ZONE.top,
        height: ZONE.bottom - ZONE.top,
        padding: "0 70px",
        justifyContent: "center",
        opacity: 1 - out,
        transform: `translateY(${-out * 24}px)`,
        filter: `blur(${out * 8}px)`,
      }}
    >
      <div
        dir={arabic ? "rtl" : "ltr"}
        style={{
          textAlign: "center",
          lineHeight: arabic ? 1.75 : 1.32,
          fontFamily: arabic ? fonts.arabic : fonts.sans,
          fontWeight: 700,
          fontSize,
        }}
      >
        {phrases.map((p, i) => {
          const st = f(PHRASE_T[i]);
          const en =
            i + 1 < phrases.length ? f(PHRASE_T[i + 1]) : f(PHRASE_END);
          const s = spring({
            frame: frame - st,
            fps,
            config: { damping: 13, stiffness: 140, mass: 0.7 },
          });
          const op = interpolate(frame, [st, st + 6], [0, 1], clamp);
          const blur = interpolate(frame, [st, st + 8], [10, 0], clamp);
          const active = frame >= st && frame < en;
          const after = frame >= en;
          const color = active ? GOLD : "#FFFFFF";
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                margin: arabic ? "0 14px" : "0 10px",
                opacity: op * (after ? 0.82 : 1),
                transform: `translateY(${(1 - s) * 40}px) scale(${0.6 + 0.4 * s})`,
                filter: `blur(${blur}px)`,
                color,
                textShadow: active
                  ? "0 0 28px rgba(255,190,90,0.6), 0 4px 16px rgba(0,0,0,0.7)"
                  : "0 3px 14px rgba(0,0,0,0.7)",
              }}
            >
              {p}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ── Komposisi ── */
export const SalamAhad: React.FC = () => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 3], [1, 0], clamp);
  const outroIn = interpolate(
    frame,
    [MAIN_FRAMES - OUTRO_XFADE, MAIN_FRAMES],
    [0, 1],
    clamp,
  );
  // bacaan ke-3 perlahan di bawah doa penutup, pudar sebelum outro
  const pass3Vol = (fr: number) =>
    interpolate(
      fr,
      [0, f(CLOSING_LEN) - 30, f(CLOSING_LEN) + 6],
      [0.5, 0.45, 0],
      clamp,
    );

  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <Sequence durationInFrames={MAIN_FRAMES} layout="none">
        <Background />

        <Sequence durationInFrames={f(TITLE_S) + 6} layout="none">
          <Title />
        </Sequence>
        <HeaderPill />

        {/* Bacaan 1: Arab */}
        <Sequence
          from={f(PASS1_S)}
          durationInFrames={f(SOUND_LEN)}
          layout="none"
        >
          <SyncedPhrases phrases={ARABIC} arabic fontSize={88} />
        </Sequence>
        {/* Bacaan 2: maksud */}
        <Sequence
          from={f(PASS2_S)}
          durationInFrames={f(SOUND_LEN)}
          layout="none"
        >
          <SyncedPhrases phrases={MEANING} fontSize={52} />
        </Sequence>
        {/* Doa penutup */}
        <Sequence
          from={f(CLOSING_S)}
          durationInFrames={f(CLOSING_LEN)}
          layout="none"
        >
          <AbsoluteFill
            style={{
              top: ZONE.top,
              height: ZONE.bottom - ZONE.top,
              padding: "0 80px",
              justifyContent: "center",
            }}
          >
            <PopText text={CLOSING} duration={f(CLOSING_LEN)} fontSize={56} />
          </AbsoluteFill>
        </Sequence>

        {/* Audio: bacaan doa ×2, kemudian ×1 perlahan di bawah doa penutup */}
        <Sequence
          from={f(PASS1_S)}
          durationInFrames={f(SOUND_LEN)}
          layout="none"
        >
          <Audio src={staticFile("audio/doa-pagi.wav")} />
        </Sequence>
        <Sequence
          from={f(PASS2_S)}
          durationInFrames={f(SOUND_LEN)}
          layout="none"
        >
          <Audio src={staticFile("audio/doa-pagi.wav")} />
        </Sequence>
        <Sequence
          from={f(CLOSING_S)}
          durationInFrames={f(CLOSING_LEN) + 6}
          layout="none"
        >
          <Audio src={staticFile("audio/doa-pagi.wav")} volume={pass3Vol} />
        </Sequence>

        <AbsoluteFill
          style={{
            backgroundImage: `url(${staticFile("fx/grain.png")})`,
            backgroundPosition: `${(frame * 137) % 512}px ${(frame * 251) % 512}px`,
            mixBlendMode: "overlay",
            opacity: 0.14,
          }}
        />
        <AbsoluteFill style={{ backgroundColor: "black", opacity: fadeIn }} />
      </Sequence>

      {/* Outro FK */}
      <Sequence
        from={MAIN_FRAMES - OUTRO_XFADE}
        durationInFrames={OUTRO_FRAMES}
        layout="none"
      >
        <AbsoluteFill style={{ opacity: outroIn }}>
          <OffthreadVideo
            src={staticFile("brand/fk-outro.mp4")}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
