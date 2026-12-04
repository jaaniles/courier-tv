import { random, useCurrentFrame } from "remotion";
import { HOLD } from "../../kit/screen";
import { INK, LIFT } from "./palette";

/**
 * One building in cutaway: a data hall shares its wall with a coffee greenhouse, and a
 * duct carries the racks' heat through that wall. 520×160.
 * Moving parts, both held on twos: the racks' status lights and the heat in the duct.
 */

const GROUND = 156;
const RACKS = [0, 1, 2, 3].map((i) => ({ x: 14 + i * 44, y: 80, w: 34, h: GROUND - 80 }));

/** A coffee shrub: a stem, drooping branches, leaves in pairs, cherries at the nodes. */
const shrub = (seed: string, baseX: number, height: number) => {
  const r = (k: string) => random(`${seed}-${k}`);
  const stem = `M${baseX} ${GROUND - 8} L${baseX + (r("lean") - 0.5) * 6} ${GROUND - 8 - height}`;
  const branches: { d: string; leaves: { x: number; y: number; rot: number }[]; cherries: { x: number; y: number }[] }[] = [];
  const count = 8;
  for (let i = 0; i < count; i++) {
    const y = GROUND - 14 - (i / count) * (height - 8);
    const side = i % 2 === 0 ? -1 : 1;
    const len = (32 - i * 2.6) * (0.85 + r(`len${i}`) * 0.3);
    const ex = baseX + side * len;
    const ey = y + 3 + r(`droop${i}`) * 4;
    const leaves = [0.3, 0.5, 0.7, 0.92].flatMap((t) => {
      const lx = baseX + side * len * t;
      const ly = y + (ey - y) * t * t;
      const tilt = side * (18 + r(`tilt${i}${t}`) * 20);
      return [
        { x: lx, y: ly - 3, rot: -30 * side + tilt },
        { x: lx, y: ly + 3, rot: 30 * side + tilt },
      ];
    });
    const cherries = [0, 1, 2].map((k) => ({ x: baseX + side * (len * 0.4 + k * 2.6), y: y + 3 + (k % 2) * 2.4 }));
    branches.push({ d: `M${baseX} ${y} Q${baseX + side * len * 0.5} ${y - 2} ${ex} ${ey}`, leaves, cherries });
  }
  return { stem, branches };
};

const SHRUBS = [
  shrub("s1", 250, 60),
  shrub("s2", 318, 70),
  shrub("s3", 392, 72),
  shrub("s4", 466, 62),
];

const LEAF = "M0 0 C3 -3.2 9 -3.2 12 0 C9 3.2 3 3.2 0 0 Z";

export const HeatHouse: React.FC<{ style?: React.CSSProperties }> = ({ style }) => {
  const frame = useCurrentFrame();
  const held = Math.floor(frame / HOLD) * HOLD;
  const blink = Math.floor(frame / 6);
  const flow = (held * 1.4) % 16;
  return (
    <svg width={520} height={160} viewBox="0 0 520 160" style={{ overflow: "visible", filter: LIFT, ...style }}>
      <defs>
        <clipPath id="duct">
          <rect x={18} y={60} width={276} height={12} />
        </clipPath>
      </defs>

      {/* greenhouse, lit from inside */}
      <polygon points={`200,58 360,4 520,58 520,${GROUND} 200,${GROUND}`} fill={INK.cream} />
      <rect x={208} y={GROUND - 9} width={304} height={9} fill={INK.brown} />
      {SHRUBS.map((s, si) => (
        <g key={si}>
          <path d={s.stem} stroke={INK.leaf} strokeWidth={2.4} fill="none" strokeLinecap="round" />
          {s.branches.map((b, bi) => (
            <g key={bi}>
              <path d={b.d} stroke={INK.leaf} strokeWidth={1.6} fill="none" />
              {b.leaves.map((l, li) => (
                <path key={li} d={LEAF} fill={INK.leaf} transform={`translate(${l.x} ${l.y}) rotate(${l.rot})`} />
              ))}
              {b.cherries.map((c, ci) => (
                <circle key={ci} cx={c.x} cy={c.y} r={2.1} fill={INK.cherry} />
              ))}
            </g>
          ))}
        </g>
      ))}
      {/* glazing bars over the plants */}
      <g stroke={INK.redDeep} strokeWidth={3} fill="none" strokeLinejoin="round">
        <polyline points={`200,58 360,4 520,58 520,${GROUND}`} strokeWidth={4} />
        <line x1={280} y1={31} x2={280} y2={GROUND} />
        <line x1={360} y1={4} x2={360} y2={GROUND} />
        <line x1={440} y1={31} x2={440} y2={GROUND} />
        <line x1={200} y1={58} x2={520} y2={58} />
        <line x1={200} y1={108} x2={520} y2={108} />
      </g>

      {/* data hall, cut open */}
      <rect x={0} y={44} width={204} height={GROUND - 44} fill={INK.black} />
      {RACKS.map((rk, ri) => (
        <g key={ri}>
          <rect x={rk.x} y={rk.y} width={rk.w} height={rk.h} fill={INK.crumb} stroke={INK.crumbLight} strokeWidth={1.5} />
          {Array.from({ length: 11 }, (_, row) =>
            [0, 1, 2].map((col) => {
              const on = random(`led-${ri}-${row}-${col}-${blink + ((ri + row) % 3)}`) > 0.3;
              const cream = random(`ledc-${ri}-${row}-${col}`) > 0.8;
              return (
                <rect
                  key={`${row}-${col}`}
                  x={rk.x + 6 + col * 8}
                  y={rk.y + 6 + row * 6.4}
                  width={4}
                  height={2.4}
                  fill={cream ? INK.cream : INK.amber}
                  opacity={on ? 1 : 0.18}
                />
              );
            }),
          )}
        </g>
      ))}

      {/* the duct: rack heat through the shared wall into the greenhouse */}
      <rect x={14} y={56} width={284} height={20} fill={INK.crumb} />
      <rect x={18} y={60} width={276} height={12} fill={INK.redDeep} />
      <g clipPath="url(#duct)">
        {Array.from({ length: 20 }, (_, i) => {
          const x = 10 + i * 16 + flow;
          return <path key={i} d={`M${x} 61.5 L${x + 6} 66 L${x} 70.5`} stroke={INK.amber} strokeWidth={2.4} fill="none" />;
        })}
      </g>
      <polygon points={`298,56 312,50 312,82 298,76`} fill={INK.crumb} />

      {/* shared wall and ground */}
      <rect x={198} y={44} width={8} height={GROUND - 44} fill={INK.black} />
      <rect x={-10} y={GROUND} width={540} height={5} fill={INK.cream} />
    </svg>
  );
};
