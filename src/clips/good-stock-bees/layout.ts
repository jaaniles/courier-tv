import { random } from "remotion";
import { FLOWER } from "./palette";

/**
 * The location, in metres. A corridor road curves gently north (-Z) over rolling ground.
 * Positions are kept as (u, z): `u` is the distance across from the road's centre line, `z`
 * along the world axis. `world()` turns them into scene coordinates.
 *
 * Either side, pink stock stands in straight sown lanes, cut into registered stretches with
 * gravel access gaps between them. Each stretch was sown from its own seed lot on its own day,
 * so its shade and height differ a little from its neighbours'. Beyond the registered edge,
 * a mown buffer strip, then ragged wild blue. One drift plant stands in the seam: the story.
 */
export const ROAD = { half: 3 } as const;
export const LANES = { first: 3.8, width: 1.2, pitch: 1.7 } as const;
export const EDGE = LANES.first + 3 * LANES.pitch + LANES.width; // 10.1, outer edge of four lanes
export const Z_RANGE = [-260, 30] as const;

/** The road's centre line wanders a little; the hero sits where it runs nearly straight. */
export const centre = (z: number) => 18 * Math.sin((z + 62) / 120) + 6 * Math.sin((z + 20) / 47) - 6 * Math.sin(42 / 47);

/** Rolling ground: long swells along the corridor, smaller ones across it. */
export const ground = (x: number, z: number) =>
  0.9 * Math.sin(z / 41 + 1) + 0.5 * Math.sin(x / 19 + z / 67) + 0.22 * Math.sin(x / 7.3 - z / 11) + 0.08 * Math.sin(x * 0.9 + z * 0.37);

export type Vec3 = [number, number, number];
export const world = (u: number, y: number, z: number): Vec3 => {
  const x = centre(z) + u;
  return [x, y + ground(x, z), z];
};

/** The drift plant, on the outer row of the outer lane, right side. */
export const HERO = { u: EDGE - 0.12, z: -62 } as const;

/** The registry's marker post at the edge, just short of the drift plant. The sample waits on it. */
export const POST = { u: EDGE + 0.3, z: HERO.z + 3.4, h: 1.05 } as const;

/** A stock plant between the close-up camera and the drift plant: the lens starts on it. */
export const FG = { u: EDGE - 0.32, z: HERO.z + 0.95 } as const;

/** Plants this close to the hero are drawn floret by floret; the rest are cones. */
const NEAR = { zFrom: HERO.z - 30, zTo: HERO.z + 26, uFrom: 3.4, uTo: 18 } as const;

export type Spike = { x: number; y: number; z: number; h: number; r: number; tiltX: number; tiltZ: number; color: string; near: boolean };
export type Leaf = { x: number; y: number; z: number; s: number; rot: number; wild: boolean };
export type Stretch = { side: number; from: number; to: number; lanes: number; shade: number; lift: number; cut: boolean };

const isNear = (u: number, z: number) => u >= NEAR.uFrom && u <= NEAR.uTo && z >= NEAR.zFrom && z <= NEAR.zTo;

/** Smooth seeded value noise. */
export const noise = (x: number, z: number, seed: string) => {
  const xi = Math.floor(x);
  const zi = Math.floor(z);
  const fx = x - xi;
  const fz = z - zi;
  const v = (a: number, b: number) => random(`${seed}-${a}-${b}`);
  const sx = fx * fx * (3 - 2 * fx);
  const sz = fz * fz * (3 - 2 * fz);
  const top = v(xi, zi) * (1 - sx) + v(xi + 1, zi) * sx;
  const bot = v(xi, zi + 1) * (1 - sx) + v(xi + 1, zi + 1) * sx;
  return top * (1 - sz) + bot * sz;
};

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a: string, b: string, t: number) =>
  `#${hex(a)
    .map((v, i) => Math.round(v + (hex(b)[i] - v) * t))
    .map((v) => v.toString(16).padStart(2, "0"))
    .join("")}`;

/**
 * Registered stretches, 30–70 m long, with 3–5 m access gaps. The hero's stretch is fixed so the
 * close shots land inside it. On the left, one stretch has already been cut this week.
 */
const makeStretches = (): Stretch[] => {
  const out: Stretch[] = [];
  for (const side of [1, -1]) {
    let z = Z_RANGE[1];
    let i = 0;
    while (z > Z_RANGE[0]) {
      const r = (n: string) => random(`stretch-${side}-${i}-${n}`);
      let len = 30 + r("len") * 40;
      if (side > 0 && z > HERO.z + 20 && z - len < HERO.z + 20) len = z - (HERO.z - 30); // keep the hero's stretch whole
      out.push({
        side,
        from: z - len,
        to: z,
        lanes: side > 0 ? 4 : 3 + Math.round(r("lanes")),
        shade: r("shade"),
        lift: (r("lift") - 0.5) * 0.12,
        cut: side < 0 && i === 2,
      });
      z -= len + 3 + r("gap") * 2;
      i++;
    }
  }
  return out;
};

export const STRETCHES = makeStretches();

/** Stock shade of a stretch: somewhere between pale and deep pink, the same across the stretch. */
const stretchPink = (shade: number) =>
  shade < 0.5 ? mix(FLOWER.stockPale, FLOWER.stock, shade * 2) : mix(FLOWER.stock, FLOWER.stockDeep, (shade - 0.5) * 2);

const makeField = () => {
  const spikes: Spike[] = [];
  const leaves: Leaf[] = [];
  const stubble: { x: number; y: number; z: number; rot: number }[] = [];
  const push = (u: number, y: number, z: number, s: Omit<Spike, "x" | "y" | "z" | "near">) => {
    const [x, gy, wz] = world(u, y, z);
    spikes.push({ ...s, x, y: gy, z: wz, near: isNear(u, z) });
  };

  for (const st of STRETCHES) {
    const pink = stretchPink(st.shade);
    for (let lane = 0; lane < st.lanes; lane++) {
      for (let row = 0; row < 4; row++) {
        const uBase = LANES.first + lane * LANES.pitch + 0.15 + row * 0.3;
        for (let z = st.from + 0.4; z < st.to - 0.4; z += 0.34) {
          const k = `s${st.side}-${lane}-${row}-${z.toFixed(2)}`;
          const r = (n: string) => random(`${k}-${n}`);
          if (r("gap") < 0.07) continue;
          const u = st.side * (uBase + (r("u") - 0.5) * 0.2);
          const pz = z + (r("z") - 0.5) * 0.26;
          if (Math.abs(u - HERO.u) < 0.3 && Math.abs(pz - HERO.z) < 0.3) continue;
          if (Math.abs(u - FG.u) < 0.25 && Math.abs(pz - FG.z) < 0.25) continue;
          if (st.cut) {
            stubble.push({ ...xyz(u, pz), rot: r("rot") * 6.28 });
            continue;
          }
          // Patchy vigour: a soft swell of taller plants here, a thinner patch there.
          const vigour = (noise(u * 0.6, pz * 0.18, `vig${st.side}`) - 0.5) * 0.16;
          const base = 0.76 + st.lift + vigour;
          const count = 1 + Math.floor(r("n") * 3);
          for (let i = 0; i < count; i++) {
            const main = i === 0;
            push(main ? u : u + (r(`ou${i}`) - 0.5) * 0.24, main ? base + r("y") * 0.08 : base - 0.14 + r(`y${i}`) * 0.12, main ? pz : pz + (r(`oz${i}`) - 0.5) * 0.24, {
              h: main ? 0.32 + r("h") * 0.07 : 0.22 + r(`h${i}`) * 0.08,
              r: main ? 0.05 + r("r") * 0.006 : 0.04,
              tiltX: (r(`tx${i}`) - 0.5) * 0.2,
              tiltZ: (r(`tz${i}`) - 0.5) * 0.2 - 0.04,
              color: mix(pink, r(`c${i}`) > 0.5 ? FLOWER.stockPale : FLOWER.stockDeep, r(`m${i}`) * 0.22),
            });
          }
          for (let i = 0; i < 3; i++) {
            const [x, y, wz] = world(u, base * 0.3 + i * 0.16 + r(`ly${i}`) * 0.08, pz);
            leaves.push({ x, y, z: wz, s: 0.2 + r(`ls${i}`) * 0.07, rot: r(`lr${i}`) * 6.28, wild: false });
          }
        }
      }
    }
  }

  // Wild: beyond the registered edge, patchy, taller and uneven.
  for (const side of [1, -1]) {
    const edge = side > 0 ? EDGE + 1.3 : LANES.first + 3 * LANES.pitch + LANES.width + 0.6;
    for (let gu = edge; gu < edge + 18; gu += 0.55) {
      for (let z = Z_RANGE[0]; z < Z_RANGE[1]; z += 0.55) {
        const k = `w${side}-${gu.toFixed(2)}-${z.toFixed(2)}`;
        const r = (n: string) => random(`${k}-${n}`);
        const density = noise(gu * 0.25, z * 0.12, `wd${side}`) + Math.max(0, 0.5 - (gu - edge) / 6) - (gu - edge) / 30;
        if (r("keep") > density * 1.4) continue;
        const u = side * (gu + r("u") * 0.4);
        const pz = z + (r("z") - 0.5) * 0.5;
        const count = 1 + Math.floor(r("n") * 4);
        for (let i = 0; i < count; i++) {
          push(u + side * r(`ou${i}`) * 0.3, 0.6 + r(`y${i}`) * 0.55, pz + (r(`oz${i}`) - 0.5) * 0.35, {
            h: 0.26 + r(`h${i}`) * 0.26,
            r: 0.036 + r(`r${i}`) * 0.012,
            tiltX: (r(`tx${i}`) - 0.5) * 0.45,
            tiltZ: (r(`tz${i}`) - 0.5) * 0.45,
            color: mix(FLOWER.wild[Math.floor(r(`c${i}`) * FLOWER.wild.length)], FLOWER.wildPale, r(`m${i}`) * 0.3),
          });
        }
        for (let i = 0; i < 4; i++) {
          const [x, y, wz] = world(u + (r(`lx${i}`) - 0.5) * 0.3, 0.2 + i * 0.15 + r(`ly${i}`) * 0.1, pz + (r(`lz${i}`) - 0.5) * 0.3);
          leaves.push({ x, y, z: wz, s: 0.2 + r(`ls${i}`) * 0.09, rot: r(`lr${i}`) * 6.28, wild: true });
        }
      }
    }
  }

  return { spikes, leaves, stubble };
};

const xyz = (u: number, z: number) => {
  const [x, y, wz] = world(u, 0, z);
  return { x, y, z: wz };
};

export const FIELD = makeField();

/** Registry marker posts: one at each end of every right-hand stretch, on the registered edge. */
export const POSTS = STRETCHES.filter((s) => s.side > 0)
  .flatMap((s) => [s.from + 0.5, s.to - 0.5])
  .filter((z) => Math.abs(z - POST.z) > 4)
  .map((z) => world(EDGE + 0.3, 0, z));
