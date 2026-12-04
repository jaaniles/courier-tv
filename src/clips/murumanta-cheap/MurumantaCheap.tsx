import { z } from "zod";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import "../../kit/fonts";
import { FONT } from "../../kit/fonts";
import { PaperGrain } from "../../kit/PaperGrain";
import { SafeArea } from "../../kit/SafeArea";
import { EASE, HELD } from "../../kit/screen";
import { HeatHouse } from "./HeatHouse";
import { Jar } from "./Jar";
import { Logo } from "./Logo";
import { INK, LIFT } from "./palette";
import { Cheap } from "./Cheap";
import { Spoon } from "./Spoon";

export const murumantaSchema = z.object({
  word: z.string(),
  showSafeArea: z.boolean(),
});

/** Absolutely place a box by its centre. */
const at = (x: number, y: number, w: number, h: number): React.CSSProperties => ({
  position: "absolute",
  left: x - w / 2,
  top: y - h / 2,
  width: w,
  height: h,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
});

const LogoOpen: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div
      style={{
        ...at(320, 172, 640, 240),
        translate: `${interpolate(f, [2, 14], [-560, 0], { ...HELD, easing: EASE.enter })}px ${interpolate(f, [58, 66], [0, -300], { ...HELD, easing: EASE.exit })}px`,
      }}
    >
      <Logo size={100} />
    </div>
  );
};

const JarIn: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div
      style={{
        ...at(130, 206, 140, 180),
        translate: `${interpolate(f, [4, 14, 88, 96], [-280, 0, 0, -320], { ...HELD, easing: [EASE.enter, EASE.none, EASE.exit] })}px ${interpolate(f, [4, 10, 14], [0, -14, 0], { ...HELD, easing: [EASE.enter, EASE.thump] })}px`,
        rotate: `${interpolate(f, [4, 14, 88, 96], [-8, 0, 0, -14], { ...HELD, easing: [EASE.enter, EASE.none, EASE.exit] })}deg`,
      }}
    >
      <Jar />
    </div>
  );
};

const slabLine: React.CSSProperties = {
  fontFamily: FONT.slab,
  fontSize: 30,
  lineHeight: 1,
  color: INK.cream,
};

const TastesGood: React.FC = () => {
  const f = useCurrentFrame();
  const out = interpolate(f, [70, 78], [0, 260], { ...HELD, easing: EASE.exit });
  return (
    <>
      <div
        style={{
          ...at(512, 130, 200, 90),
          scale: 0.86,
          translate: `${interpolate(f, [8, 18], [260, 0], { ...HELD, easing: EASE.enter }) + out}px 0px`,
          rotate: "-8deg",
        }}
      >
        <Spoon />
      </div>
      {["TASTES", "GOOD", "TOO."].map((word, i) => (
        <div
          key={word}
          style={{
            ...at(516, 200 + i * 36, 160, 36),
            ...slabLine,
            filter: LIFT,
            translate: `${interpolate(f, [12 + i * 3, 20 + i * 3], [260, 0], { ...HELD, easing: EASE.enter }) + out}px 0px`,
          }}
        >
          {word}
        </div>
      ))}
    </>
  );
};

const Grown: React.FC = () => {
  const f = useCurrentFrame();
  const out = interpolate(f, [80, 88], [0, 240], { ...HELD, easing: EASE.exit });
  return (
    <>
      <div
        style={{
          ...at(326, 168, 520, 160),
          translate: `0px ${interpolate(f, [6, 18], [240, 0], { ...HELD, easing: EASE.enter }) + out}px`,
        }}
      >
        <HeatHouse />
      </div>
      <div
        style={{
          ...at(320, 294, 560, 64),
          flexDirection: "column",
          fontFamily: FONT.sans,
          fontWeight: 600,
          fontSize: 26,
          letterSpacing: "0.14em",
          color: INK.cream,
          filter: LIFT,
          translate: `0px ${interpolate(f, [14, 22], [120, 0], { ...HELD, easing: EASE.enter }) + out}px`,
        }}
      >
        <span>GROWN IN SCANDINAVIA</span>
        <span>ON DATA CENTER HEAT</span>
      </div>
    </>
  );
};

const EndSheet: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <div
        style={{
          ...at(168, 92, 260, 90),
          translate: `0px ${interpolate(f, [0, 10], [-200, 0], { ...HELD, easing: EASE.enter })}px`,
        }}
      >
        <Logo size={58} subline={false} />
      </div>
      <div
        style={{
          ...at(150, 240, 140, 180),
          scale: 0.86,
          translate: `${interpolate(f, [4, 14], [-280, 0], { ...HELD, easing: EASE.enter })}px 0px`,
        }}
      >
        <Jar />
      </div>
      <div
        style={{
          ...at(406, 144, 300, 34),
          fontFamily: FONT.sans,
          fontWeight: 600,
          fontSize: 26,
          letterSpacing: "0.32em",
          paddingLeft: "0.32em",
          color: INK.cream,
          filter: LIFT,
          opacity: interpolate(f, [14, 16], [0, 1], HELD),
          translate: `0px ${interpolate(f, [14, 20], [-16, 0], { ...HELD, easing: EASE.enter })}px`,
        }}
      >
        STILL
      </div>
    </>
  );
};

/**
 * Murumanta, "Still cheap". 15 s at 24 fps, motion held on twos.
 * Brief, beats and inventions: BRIEF.md.
 */
export const MurumantaCheap: React.FC<z.infer<typeof murumantaSchema>> = ({ word, showSafeArea }) => (
  <AbsoluteFill style={{ backgroundColor: INK.red, overflow: "hidden" }}>
    <Sequence name="Logo" durationInFrames={70}>
      <LogoOpen />
    </Sequence>
    <Sequence name="Jar" from={56} durationInFrames={100}>
      <JarIn />
    </Sequence>
    <Sequence name="Tastes good" from={144} durationInFrames={80}>
      <TastesGood />
    </Sequence>
    <Sequence name="Grown" from={216} durationInFrames={90}>
      <Grown />
    </Sequence>
    <Sequence name="End sheet" from={300}>
      <EndSheet />
    </Sequence>
    <Cheap word={word} />
    <PaperGrain />
    {showSafeArea ? <SafeArea /> : null}
  </AbsoluteFill>
);
