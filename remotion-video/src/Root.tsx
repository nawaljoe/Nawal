import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { Amanah, amanahSchema } from "./Amanah/Amanah";
import { FPS, MAIN_FRAMES, TOTAL_FRAMES } from "./Amanah/script";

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
    </>
  );
};
