import { random } from "remotion";
import { INK } from "./palette";

export type Board = { x: number; w: number; fill: string; grain: { dx: number; o: number }[]; knot: { cy: number; rx: number } | null };

const mix = (a: string, b: string, t: number) => {
  const p = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  const c = [0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * t));
  return `rgb(${c.join(",")})`;
};

/** Seeded tongue-and-groove pine boards across [x0, x1]: each board its own width, tone, grain and maybe a knot. */
export const makeBoards = (seed: string, x0: number, x1: number, height: number): Board[] => {
  const out: Board[] = [];
  let x = x0;
  let i = 0;
  while (x < x1) {
    const r = (k: string) => random(`${seed}-${i}-${k}`);
    const w = 25 + r("w") * 6;
    const grainCount = 2 + Math.floor(r("g") * 3);
    out.push({
      x,
      w,
      fill: mix(INK.pineDark, INK.pineLight, 0.2 + r("t") * 0.65),
      grain: Array.from({ length: grainCount }, (_, g) => ({
        dx: 3 + random(`${seed}-${i}-gx${g}`) * (w - 6),
        o: 0.08 + random(`${seed}-${i}-go${g}`) * 0.12,
      })),
      knot: r("k") < 0.28 ? { cy: 20 + r("ky") * (height - 40), rx: 2 + r("kr") * 2.5 } : null,
    });
    x += w;
    i++;
  }
  return out;
};
