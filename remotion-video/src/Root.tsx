import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { ISBAT_FRAMES, IsbatOverlay } from "./isbat/Isbat";
import { INFOGRAFIK_FRAMES, Infografik } from "./sijil-halal/Infografik";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition
        id="SijilHalalInfografik"
        component={Infografik}
        durationInFrames={INFOGRAFIK_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition id="IsbatOverlay" component={IsbatOverlay} durationInFrames={ISBAT_FRAMES} fps={30} width={1080} height={1920} />
    </>
  );
};
