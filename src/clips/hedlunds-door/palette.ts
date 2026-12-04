/** Hedlunds' set: varnished pine, white enamel, a painted hallway wall. Green is the only signal. */
export const INK = {
  pine: "#c08a4e",
  pineLight: "#d29e5f",
  pineDark: "#a57240",
  seam: "#5a3a1c",
  enamel: "#eeebe4",
  enamelShade: "#c9c4b9",
  wall: "#5f6d72",
  wallLight: "#77868a",
  trim: "#e4e1d9",
  floor: "#6e6a63",
  vinyl: "#8a877f",
  plug: "#3b3d3f",
  socket: "#f1efe9",
  petrol: "#21424e",
  green: "#52d66c",
  amber: "#f0a12e",
  super: "#f6f3ec",
} as const;

/** The camera frame: hallway wall on the left, the open cupboard from x = OPEN onwards. */
export const SET = {
  open: 296,
  trim: 14,
  shelfY: 198,
  floorY: 332,
  box: { x: 334, y: 112, w: 140, h: 86 },
  socket: { x: 356, y: 262 },
  heater: { x: 506, w: 150 },
} as const;
