import { random } from "remotion";
import { makeCrumbs } from "../../kit/crumbs";
import { INK, LIFT } from "./palette";

// The heap fills the bowl: an upper arc for its top, the bowl's inner front rim for its base.
const HEAP = { cx: 62, base: 60, rx: 46, ry: 30, rimRy: 12 };
const heapPath = `M${HEAP.cx - HEAP.rx} ${HEAP.base} A${HEAP.rx} ${HEAP.ry} 0 0 1 ${HEAP.cx + HEAP.rx} ${HEAP.base} A${HEAP.rx} ${HEAP.rimRy} 0 0 1 ${HEAP.cx - HEAP.rx} ${HEAP.base} Z`;
const inHeap = (x: number, y: number) =>
  y <= HEAP.base
    ? ((x - HEAP.cx) / HEAP.rx) ** 2 + ((y - HEAP.base) / HEAP.ry) ** 2 < 1
    : ((x - HEAP.cx) / HEAP.rx) ** 2 + ((y - HEAP.base) / HEAP.rimRy) ** 2 < 1;

/** Granules on the heap's top edge break the arc so it reads as a pile, not a dome. */
const edge = Array.from({ length: 34 }, (_, i) => {
  const r = (k: string) => random(`spoon-edge-${i}-${k}`);
  const a = Math.PI + (i / 33) * Math.PI + (r("a") - 0.5) * 0.08;
  const k = 0.9 + r("k") * 0.16;
  return { x: HEAP.cx + Math.cos(a) * HEAP.rx * k, y: HEAP.base + Math.sin(a) * HEAP.ry * k };
});
const edgeCrumbs = edge.flatMap((p, i) =>
  makeCrumbs({
    seed: `spoon-e${i}`,
    count: 1,
    box: { x: p.x - 1, y: p.y - 1, w: 2, h: 2 },
    size: [2.6, 4.8],
    fills: [INK.crumb, INK.black, INK.crumbLight],
  }),
);

/** Facets catching the lamp sit on the upper left of the heap; the rest stay dark. */
const lit = makeCrumbs({
  seed: "spoon-lit",
  count: 38,
  box: { x: HEAP.cx - HEAP.rx, y: HEAP.base - HEAP.ry, w: HEAP.rx * 2, h: HEAP.ry + HEAP.rimRy },
  size: [1.8, 3.6],
  fills: [INK.brown, INK.crumbLight, INK.crumbLight],
  inside: (x, y) => inHeap(x, y) && (x - HEAP.cx) * 0.6 + (y - HEAP.base) < 4,
});
const dark = makeCrumbs({
  seed: "spoon-dark",
  count: 26,
  box: { x: HEAP.cx - HEAP.rx, y: HEAP.base - HEAP.ry, w: HEAP.rx * 2, h: HEAP.ry + HEAP.rimRy },
  size: [1.8, 3.4],
  fills: [INK.black],
  inside: inHeap,
});

/** The packaging's spoon, heaped with crumbs. 200×90. Halftone only where metal turns from the lamp. */
export const Spoon: React.FC<{ style?: React.CSSProperties }> = ({ style }) => (
  <svg width={200} height={90} viewBox="0 0 200 90" style={{ overflow: "visible", filter: LIFT, ...style }}>
    <defs>
      <pattern id="spoon-dots" width={3.4} height={3.4} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <circle cx={1.7} cy={1.7} r={0.85} fill={INK.brown} />
      </pattern>
    </defs>
    {/* handle, shaded along its underside */}
    <path d="M104 52 C132 44 162 30 196 22 L198 30 C164 40 136 54 108 62 Z" fill={INK.cream} />
    <path d="M106 58 C134 49 164 36 197 27 L198 30 C164 40 136 54 108 62 Z" fill="url(#spoon-dots)" />
    {/* bowl back */}
    <ellipse cx={62} cy={60} rx={54} ry={22} fill={INK.cream} />
    {/* heap */}
    <path d={heapPath} fill={INK.crumb} />
    {dark.map((c, i) => (
      <polygon key={`d${i}`} points={c.points} fill={c.fill} />
    ))}
    {lit.map((c, i) => (
      <polygon key={`l${i}`} points={c.points} fill={c.fill} />
    ))}
    {edgeCrumbs.map((c, i) => (
      <polygon key={`e${i}`} points={c.points} fill={c.fill} />
    ))}
    {/* front lip over the heap's base, shaded on its lower half */}
    <path d="M8 60 A54 22 0 0 0 116 60 L108 60 A46 12 0 0 1 16 60 Z" fill={INK.cream} />
    <path d="M14 68 A54 22 0 0 0 112 68 A54 18 0 0 1 14 68 Z" fill="url(#spoon-dots)" />
  </svg>
);
