import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { Amanah, amanahSchema } from "./Amanah/Amanah";
import { FPS, MAIN_FRAMES, TOTAL_FRAMES } from "./Amanah/script";
import { SalamAhad } from "./SalamAhad/SalamAhad";
import { TOTAL_FRAMES as SALAM_TOTAL } from "./SalamAhad/data";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      {/* Kata-kata motivasi: rakaman lapangan penuh skrin + teks pop-up + logo + outro FK */}
      <Composition
        id="Amanah"
        component={Amanah}
        schema={amanahSchema}
        defaultProps={{ music: true }}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
      />
      {/* Versi kosong: rakaman sahaja (tiada muzik, tulisan, logo tambahan, outro) */}
      <Composition
        id="AmanahKosong"
        component={Amanah}
        schema={amanahSchema}
        defaultProps={{ music: false, clean: true }}
        durationInFrames={MAIN_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
      />
      {/* Salam Ahad — Doa Pagi: Arab ikut bacaan, maksud, doa penutup, outro FK */}
      <Composition
        id="SalamAhad"
        component={SalamAhad}
        durationInFrames={SALAM_TOTAL}
        fps={FPS}
        width={1080}
        height={1920}
      />
    </>
  );
};
