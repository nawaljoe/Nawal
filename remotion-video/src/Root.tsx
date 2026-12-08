import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { UstazBroll } from "./ustaz-broll/Main";
import { TOTAL_FRAMES } from "./ustaz-broll/timeline";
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
      <Composition id="UstazBroll" component={UstazBroll} durationInFrames={TOTAL_FRAMES} fps={30} width={1080} height={1920} />
    </>
  );
};
