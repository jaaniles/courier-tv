/**
 * Inks of the Murumanta packaging sheet. Sampled from the vending-machine concept art,
 * then lifted to unlit values (the scene's warm light darkens the samples). A screen
 * emits its own light, so these stay at full strength.
 */
export const INK = {
  red: "#7c2217",
  redDeep: "#5a170e",
  cream: "#ecd5a6",
  brown: "#7a4022",
  crumb: "#3a1c10",
  crumbLight: "#5e321b",
  black: "#1a0f0a",
  /** The vending machine's READY lamp, toned down. Server status lights. */
  amber: "#f0b440",
  /** Coffee shrubs and their cherries, seen inside the lit greenhouse only. */
  leaf: "#34401f",
  cherry: "#b8321f",
} as const;

/** Cut paper lifted off the sheet under one lamp, top left. Hard edge, no blur. */
export const LIFT = "drop-shadow(3px 4px 0 rgba(30, 6, 2, 0.45))";
