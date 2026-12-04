import { z } from "zod";
import { AbsoluteFill, Freeze } from "remotion";
import "../../kit/fonts";
import { CameraMarks } from "../../kit/CameraMarks";
import { SafeArea } from "../../kit/SafeArea";
import { Film } from "./Film";
import { FreezeTint, Supers, TitleCard } from "./Graphics";
import { CUT } from "./shots";

export const goodStockSchema = z.object({
  showSafeArea: z.boolean(),
});

/** 30 s promo for the evening drama Good Stock. Brief and beats: BRIEF.md. */
export const GoodStockBees: React.FC<z.infer<typeof goodStockSchema>> = ({ showSafeArea }) => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    {/* The cliffhanger freeze stops the picture and its grain together. */}
    <Freeze frame={CUT.freeze} active={(f) => f >= CUT.freeze}>
      <Film />
      <CameraMarks />
    </Freeze>
    <FreezeTint />
    <Supers />
    <TitleCard />
    {showSafeArea ? <SafeArea /> : null}
  </AbsoluteFill>
);
