import { z } from "zod";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import "../../kit/fonts";
import { FONT } from "../../kit/fonts";
import { SafeArea } from "../../kit/SafeArea";
import { EASE, HELD } from "../../kit/screen";
import { CameraMarks } from "../../kit/CameraMarks";
import { BulbFalloff, Cupboard } from "./Cupboard";
import { Door, UnderDoor } from "./Door";
import { INK } from "./palette";
import { LampGlow, Server, type Lamp } from "./Server";

export const hedlundsSchema = z.object({
  showSafeArea: z.boolean(),
});

/** Frames of the spot at 24 fps. Beats: BRIEF.md. */
const T = { plugCut: 84, green: 108, doorFrom: 170, doorTo: 206, shut: 174, the: 182, signOff: 236, slogan: 300 } as const;

const lampAt = (f: number): Lamp => {
  if (f < 96) return "off";
  if (f < 100) return "amber";
  if (f < 102) return "off";
  if (f < T.green) return "amber";
  return "green";
};

/** A door eased shut by hand, not slammed: it swings in from just off frame and slows into the latch. */
const DOOR_EASE = Easing.bezier(0.3, 0, 0.4, 1);

/** Supers are graphics laid over the film: cut on, settle 6 px, held on twos. */
const rise = (f: number, from: number) => `0px ${interpolate(f, [from, from + 4], [6, 0], { ...HELD, easing: EASE.enter })}px`;
const shown = (f: number, from: number, to = Infinity) => (f >= from && f < to ? 1 : 0);

const superText: React.CSSProperties = {
  position: "absolute",
  left: 48,
  fontFamily: FONT.narrow,
  fontWeight: 700,
  color: INK.super,
  lineHeight: 1,
  textShadow: "0 1px 3px rgba(10,14,16,0.45)",
};

const Plate: React.FC<{ size: number }> = ({ size }) => (
  <div
    style={{
      display: "inline-block",
      backgroundColor: INK.petrol,
      color: INK.super,
      fontFamily: FONT.narrow,
      fontWeight: 700,
      fontSize: size,
      letterSpacing: "0.1em",
      padding: `${size * 0.16}px ${size * 0.26}px ${size * 0.12}px ${size * 0.36}px`,
      borderRadius: 3,
      boxShadow: "0 2px 4px rgba(10,14,16,0.35)",
    }}
  >
    HEDLUNDS
  </div>
);

const Supers: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ ...superText, top: 52, opacity: shown(f, 6, 80), translate: rise(f, 6) }}>
        <Plate size={34} />
        <div style={{ fontSize: 26, fontWeight: 600, letterSpacing: "0.12em", marginTop: 12 }}>HOME SERVER</div>
      </div>
      <div style={{ ...superText, top: 118, fontSize: 64, opacity: shown(f, 112, 166), translate: rise(f, 112) }}>
        THAT’S
        <br />
        IT.
      </div>
      {/* The line, one word at a time; DOOR. lands with the latch. */}
      {[
        { word: "SHUT", at: T.shut },
        { word: "THE", at: T.the },
        { word: "DOOR.", at: T.doorTo },
      ].map(({ word, at }, i) => (
        <div key={word} style={{ ...superText, top: 56 + i * 74, fontSize: 80, lineHeight: 0.9, opacity: shown(f, at), translate: rise(f, at) }}>
          {word}
        </div>
      ))}
      {/* Sign-off: small, bottom right, on the shut door. */}
      <div
        style={{
          ...superText,
          left: undefined,
          right: 48,
          top: 248,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          opacity: shown(f, T.signOff),
          translate: rise(f, T.signOff),
        }}
      >
        <Plate size={28} />
        <div style={{ fontSize: 26, fontWeight: 600, marginTop: 8, opacity: shown(f, T.slogan) }}>Still running.</div>
      </div>
    </>
  );
};

const Film: React.FC = () => {
  const f = useCurrentFrame();
  const lamp = lampAt(f);
  const angle = interpolate(f, [T.doorFrom, T.doorTo], [66, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: DOOR_EASE });
  return (
    <>
      <Cupboard />
      <Server lamp={lamp} plugged={f >= T.plugCut} />
      <BulbFalloff />
      <LampGlow lamp={lamp} />
      {f >= T.doorFrom ? <Door angle={angle} /> : null}
      <UnderDoor opacity={interpolate(f, [T.doorTo - 2, T.doorTo + 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
    </>
  );
};

/**
 * Hedlunds home server, "Shut the door". 15 s at 24 fps, one locked-off shot.
 * Brief, beats and inventions: BRIEF.md.
 */
export const HedlundsDoor: React.FC<z.infer<typeof hedlundsSchema>> = ({ showSafeArea }) => (
  <AbsoluteFill style={{ backgroundColor: INK.wall, overflow: "hidden" }}>
    <Film />
    <CameraMarks />
    <Supers />
    {showSafeArea ? <SafeArea /> : null}
  </AbsoluteFill>
);
