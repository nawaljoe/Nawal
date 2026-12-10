import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FPS, buildSfx } from "./cues";
import { Stage, Stepper, Wipes } from "./ui";
import { Bentuk, Fasa1, Fasa2, Fasa3, Fasa4A, Fasa4B, Fasa5A, Fasa5B, Fasa5Intro, Harapan, Headers, Hook, Kubur, Kubur4, Overview, Peranan, Ringkasan, TidakElaun, Teaser4 } from "./scenes";

const SFX = buildSfx();

export const BKJ: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{ background: "#050F2E" }}>
      <Stage t={t} />
      <Hook t={t} /><Kubur t={t} /><Overview t={t} /><Fasa1 t={t} /><Fasa2 t={t} /><Fasa3 t={t} />
      <Teaser4 t={t} /><TidakElaun t={t} /><Fasa4A t={t} /><Fasa4B t={t} /><Kubur4 t={t} />
      <Fasa5Intro t={t} /><Fasa5A t={t} /><Fasa5B t={t} /><Ringkasan t={t} /><Peranan t={t} /><Bentuk t={t} /><Harapan t={t} />
      <Headers t={t} />
      <Stepper t={t} />
      <Wipes t={t} />
      {/* Audio: VO ElevenLabs + muzik latar + SFX diselaraskan ikut timestamp */}
      <Audio src={staticFile("bkj/vo.mp3")} volume={1} />
      <Audio src={staticFile("bkj/bgm.mp3")} volume={0.15} />
      {SFX.map((s, i) => (
        <Sequence key={i} from={Math.round(s.t * FPS)} durationInFrames={Math.ceil(2.4 * FPS)} layout="none">
          <Audio src={staticFile(`bkj/sfx/${s.type}.wav`)} volume={s.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
