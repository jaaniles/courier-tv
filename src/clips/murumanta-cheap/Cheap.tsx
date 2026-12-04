import { interpolate, useCurrentFrame } from "remotion";
import { FONT } from "../../kit/fonts";
import { EASE, HELD } from "../../kit/screen";
import { INK, LIFT } from "./palette";

const W = 460;
const H = 110;

/**
 * The word CHEAP. It drops in during the second beat and never leaves: every later claim
 * has to fit around it. One element, keyframed across the whole clip.
 */
export const Cheap: React.FC<{ word: string }> = ({ word }) => {
  const frame = useCurrentFrame();
  const keys = [66, 74, 144, 152, 216, 226, 300, 310];
  const ease = [EASE.thump, EASE.none, EASE.move, EASE.none, EASE.move, EASE.none, EASE.thump];
  return (
    <div
      style={{
        position: "absolute",
        left: -W / 2,
        top: -H / 2,
        width: W,
        height: H,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        filter: LIFT,
        fontFamily: FONT.slab,
        fontSize: 98,
        lineHeight: 1,
        letterSpacing: -2,
        color: INK.cream,
        translate: `${interpolate(frame, keys, [396, 396, 396, 262, 262, 156, 156, 406], { ...HELD, easing: ease })}px ${interpolate(frame, keys, [-110, 190, 190, 182, 182, 84, 84, 218], { ...HELD, easing: ease })}px`,
        scale: interpolate(frame, keys, [1, 1, 1, 0.82, 0.82, 0.5, 0.5, 0.94], { ...HELD, easing: ease }),
      }}
    >
      {word}
    </div>
  );
};
