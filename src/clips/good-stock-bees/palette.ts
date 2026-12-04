/**
 * Good Stock's location at bloom week, filmed on a June evening. Flower colours follow
 * Courier's lupine note: registered stock is clear even pink, wild is blue-violet, drift is two-tone.
 */
export const FLOWER = {
  stockPale: "#f6a6ca",
  stock: "#ec6aa8",
  stockDeep: "#d64a8a",
  wild: ["#5d63cf", "#6c55c0", "#7a6fdc", "#5048a8"],
  wildPale: "#9a94e8",
  driftLow: "#5c5cd0",
  driftMid: "#a45cb0",
  driftHigh: "#f07cb4",
} as const;

export const PLANT = {
  stockLeaf: "#4f8f34",
  wildLeaf: "#5f7a5c",
  stem: "#557a3a",
  stubble: "#a39a62",
} as const;

export const LAND = {
  road: "#7f7b74",
  shoulder: "#9b927f",
  soil: "#6b5f45",
  meadow: "#7c8f45",
  meadowDry: "#9a9a58",
  meadowLush: "#5f7d3a",
  post: "#9a8a70",
  postPaint: "#f07cb4",
  cap: "#e8e2d4",
  spruce: "#1a2a20",
  spruceLight: "#24382a",
  birchBark: "#e6e1d6",
  birchLeaf: "#5a7f36",
  shedWall: "#8e3b2a",
  shedRoof: "#4a4a48",
  shedTrim: "#e9e4d8",
} as const;

/** Midsummer evening, about ten o'clock: the sun low in the north-west, haze over the corridor. */
export const SKY = {
  zenith: "#7fa3c8",
  high: "#a9c0d6",
  horizon: "#f1d8ab",
  glow: "#ffd28a",
  cloud: "#f6e6cf",
  cloudShade: "#c9b6b4",
  sun: "#ffd9a0",
  fill: "#a9bfd6",
} as const;

/** The show's own graphics: white type on plum plates; plum is also its cliffhanger tint. */
export const SHOW = {
  plum: "#4b2253",
  plumDeep: "#341639",
  ink: "#ffffff",
  pink: "#f07cb4",
  tint: "#6e3f78",
} as const;

/** The bumblebee: black, a lemon collar and band, white tail. */
export const BEE = {
  black: "#1a1614",
  yellow: "#e8c23a",
  white: "#ece8de",
  wing: "#e8eef2",
} as const;
