import { random } from "remotion";

export type Crumb = { points: string; fill: string };

/**
 * Seeded irregular crumbs scattered in a box. Same seed, same crumbs, every render.
 * Use for coffee granules, gravel, anything made of many small broken pieces.
 */
export const makeCrumbs = (opts: {
  seed: string;
  count: number;
  box: { x: number; y: number; w: number; h: number };
  size: [number, number];
  fills: readonly string[];
  inside?: (x: number, y: number) => boolean;
}): Crumb[] => {
  const out: Crumb[] = [];
  let tries = 0;
  while (out.length < opts.count && tries < opts.count * 20) {
    tries++;
    const r = (k: string) => random(`${opts.seed}-${tries}-${k}`);
    const cx = opts.box.x + r("x") * opts.box.w;
    const cy = opts.box.y + r("y") * opts.box.h;
    if (opts.inside && !opts.inside(cx, cy)) continue;
    const size = opts.size[0] + r("s") * (opts.size[1] - opts.size[0]);
    const corners = 4 + Math.floor(r("n") * 3);
    const turn = r("t") * Math.PI * 2;
    const pts: string[] = [];
    for (let i = 0; i < corners; i++) {
      const a = turn + (i / corners) * Math.PI * 2 + (r(`a${i}`) - 0.5) * 0.9;
      const d = size * (0.55 + r(`d${i}`) * 0.45);
      pts.push(`${(cx + Math.cos(a) * d).toFixed(1)},${(cy + Math.sin(a) * d * 0.8).toFixed(1)}`);
    }
    out.push({ points: pts.join(" "), fill: opts.fills[Math.floor(r("f") * opts.fills.length)] });
  }
  return out;
};
