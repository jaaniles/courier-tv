import { makeBoards } from "./boards";
import { INK } from "./palette";

/** A run of vertical pine boards inside an SVG, from x0 to x1 and y0 to y1. */
export const Pine: React.FC<{ seed: string; x0: number; x1: number; y0: number; y1: number }> = ({ seed, x0, x1, y0, y1 }) => {
  const h = y1 - y0;
  return (
    <g>
      {makeBoards(seed, x0, x1, h).map((b) => (
        <g key={b.x}>
          <rect x={b.x} y={y0} width={b.w} height={h} fill={b.fill} />
          {b.grain.map((g) => (
            <line key={g.dx} x1={b.x + g.dx} x2={b.x + g.dx + 1.5} y1={y0} y2={y1} stroke={INK.seam} strokeWidth={0.8} opacity={g.o} />
          ))}
          {b.knot ? <ellipse cx={b.x + b.w * 0.5} cy={y0 + b.knot.cy} rx={b.knot.rx} ry={b.knot.rx * 1.6} fill={INK.seam} opacity={0.45} /> : null}
          <rect x={b.x} y={y0} width={1.4} height={h} fill={INK.seam} opacity={0.7} />
        </g>
      ))}
    </g>
  );
};
