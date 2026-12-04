import { Easing, interpolate } from "remotion";
import { EDGE, FG, HERO, POST, world, type Vec3 } from "./layout";

/** Blur in px for each focus layer: the near pink plant, the drift plant and sample, everything else. */
export type Focus = { fg: number; focus: number; rest: number };
export type Camera = { pos: Vec3; look: Vec3; fov: number; blur: Focus | null };

const SHARP = null;

/** Cut points, in frames at 24 fps. Beats: BRIEF.md. */
export const CUT = { track: 126, close: 270, sample: 408, back: 504, freeze: 516, end: 720 } as const;

/** The bumblebee's flight in the sample shot: enters, hovers, lands on the tube. Offset is metres from the landing spot. */
export const BEE_PATH = { from: 416, land: 454, offset: [-0.17, 0.08, -0.12] as Vec3 } as const;

/** A set-up in location terms: (u across, height above ground, z along). */
type Setup = { pos: Vec3; look: Vec3 };

const at = (s: Setup, t: number, b: Setup) => {
  const p = world(s.pos[0] + (b.pos[0] - s.pos[0]) * t, s.pos[1] + (b.pos[1] - s.pos[1]) * t, s.pos[2] + (b.pos[2] - s.pos[2]) * t);
  const l = world(s.look[0] + (b.look[0] - s.look[0]) * t, s.look[1] + (b.look[1] - s.look[1]) * t, s.look[2] + (b.look[2] - s.look[2]) * t);
  return { pos: p, look: l };
};

/** A camera move between two set-ups, eased like a dolly, or a drone on a programmed path. */
const move = (f: number, from: number, to: number, a: Setup, b: Setup, fov: number, easing = Easing.bezier(0.33, 0, 0.67, 1)) => {
  const t = interpolate(f, [from, to], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });
  return { ...at(a, t, b), fov };
};

/** A camera operator's hands: slow, small drift, the same on every render. */
const handheld = (f: number, amount: number): Vec3 => {
  const t = f / 24;
  return [
    amount * (Math.sin(t * 1.7 + 0.3) + 0.5 * Math.sin(t * 3.1 + 1.9)),
    amount * (Math.sin(t * 2.3 + 2.2) + 0.4 * Math.sin(t * 4.3 + 0.7)),
    amount * 0.5 * Math.sin(t * 1.3 + 4.1),
  ];
};

const shake = <T extends { pos: Vec3 }>(cam: T, f: number, amount: number): T => {
  const d = handheld(f, amount);
  return { ...cam, pos: [cam.pos[0] + d[0], cam.pos[1] + d[1], cam.pos[2] + d[2]] };
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const shotAt = (f: number): Camera => {
  if (f < CUT.track) {
    // Drone over the corridor, following the road's curve north and sinking a little.
    return {
      ...move(f, 0, CUT.track, { pos: [7, 24, 46], look: [0, 0, -70] }, { pos: [9, 17, 8], look: [3, 0, -110] }, 44, Easing.linear),
      blur: SHARP,
    };
  }
  if (f < CUT.close) {
    // Hand-held dolly down the mown buffer strip, along the registered edge. Slows to a stop.
    return {
      ...shake(
        move(
          f,
          CUT.track,
          CUT.close,
          { pos: [EDGE + 0.65, 1.3, -32], look: [EDGE - 0.7, 0.95, -48] },
          { pos: [EDGE + 0.62, 1.28, HERO.z + 4.8], look: [EDGE - 0.5, 1.02, HERO.z - 9] },
          50,
          Easing.bezier(0.2, 0, 0.3, 1),
        ),
        f,
        0.012,
      ),
      blur: SHARP,
    };
  }
  if (f < CUT.sample) {
    // Tripod, long lens. Focus starts on the near pink plant, then racks to the drift plant behind it.
    const rack = interpolate(f, [CUT.close + 20, CUT.close + 38], [0, 1], { ...clamp, easing: Easing.bezier(0.45, 0, 0.55, 1) });
    return {
      ...move(
        f,
        CUT.close,
        CUT.sample,
        { pos: [EDGE + 0.82, 1.22, HERO.z + 2.35], look: [(HERO.u + FG.u) / 2 - 0.62, 1.12, HERO.z + 0.35] },
        { pos: [EDGE + 0.72, 1.22, HERO.z + 1.85], look: [(HERO.u + FG.u) / 2 - 0.56, 1.14, HERO.z + 0.25] },
        28,
      ),
      blur: { fg: rack * 4, focus: (1 - rack) * 2.6, rest: 3 - rack * 0.4 },
    };
  }
  if (f < CUT.back) {
    // Macro on the sample tube lying on the marker post.
    return {
      ...move(
        f,
        CUT.sample,
        CUT.back,
        { pos: [POST.u + 0.2, POST.h + 0.24, POST.z - 0.3], look: [POST.u, POST.h + 0.02, POST.z] },
        { pos: [POST.u + 0.17, POST.h + 0.2, POST.z - 0.25], look: [POST.u, POST.h + 0.02, POST.z] },
        26,
      ),
      blur: { fg: 3, focus: 0, rest: 3.2 },
    };
  }
  // Back to the plant, wider: stock pink on one side, wild blue on the other, the drift between. Freezes.
  return {
    ...move(
      Math.min(f, CUT.freeze),
      CUT.back,
      CUT.freeze,
      { pos: [EDGE + 0.62, 1.08, HERO.z + 2.0], look: [EDGE - 0.45, 0.86, HERO.z - 3] },
      { pos: [EDGE + 0.62, 1.08, HERO.z + 1.95], look: [EDGE - 0.45, 0.86, HERO.z - 3] },
      40,
      Easing.linear,
    ),
    blur: { fg: 1.6, focus: 0, rest: 1 },
  };
};
