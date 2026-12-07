import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { INFOGRAFIK_FRAMES, Infografik } from "./sijil-halal/Infografik";
import { HALAL_BISNES_FRAMES, HalalBisnes, WB_PREVIEW_FRAMES, WhiteboardPreview } from "./halal-bisnes/Main";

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
      <Composition
        id="HalalBisnes"
        component={HalalBisnes}
        durationInFrames={HALAL_BISNES_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="WhiteboardPreview"
        component={WhiteboardPreview}
        durationInFrames={WB_PREVIEW_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
