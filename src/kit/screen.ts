import { Easing } from "remotion";

/** The broadcast every clip renders at. In-game screens show it this size or smaller. */
export const SCREEN = { width: 640, height: 360, fps: 24 } as const;

/** Keep anything the viewer must read inside this inset (7.5% sides, 10% top and bottom). */
export const SAFE = { x: 48, y: 36 } as const;

/** Minimum type sizes in px at 640×360. Below these, text turns to mush on an in-game screen. */
export const TEXT_MIN = { headline: 50, support: 26 } as const;

/** Motion is held on twos: a new drawing every 2 frames (12 a second at 24 fps). */
export const HOLD = 2;

/** Spread into interpolate(): clamps both ends and holds each value for HOLD frames. */
export const HELD = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
  posterize: HOLD,
} as const;

/** House easings. Entrances decelerate, exits accelerate, a thump overshoots and settles. */
export const EASE = {
  enter: Easing.bezier(0.16, 1, 0.3, 1),
  exit: Easing.bezier(0.7, 0, 0.84, 0),
  thump: Easing.bezier(0.175, 0.885, 0.32, 1.275),
  move: Easing.bezier(0.65, 0, 0.35, 1),
  none: Easing.linear,
} as const;
