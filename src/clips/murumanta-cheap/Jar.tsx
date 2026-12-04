import { makeCrumbs } from "../../kit/crumbs";
import { FONT } from "../../kit/fonts";
import { INK, LIFT } from "./palette";

const BODY = { x: 8, y: 40, w: 124, h: 134, r: 18 };

const crumbs = makeCrumbs({
  seed: "jar",
  count: 140,
  box: { x: BODY.x, y: BODY.y, w: BODY.w, h: BODY.h },
  size: [2.2, 4.6],
  fills: [INK.crumbLight, INK.brown, INK.black],
});

/** Squat glass jar full of dark crumbs, wearing the red sheet as its label. 140×180. */
export const Jar: React.FC<{ style?: React.CSSProperties }> = ({ style }) => (
  <svg width={140} height={180} viewBox="0 0 140 180" style={{ overflow: "visible", filter: LIFT, ...style }}>
    <defs>
      <clipPath id="jar-body">
        <rect x={BODY.x} y={BODY.y} width={BODY.w} height={BODY.h} rx={BODY.r} />
      </clipPath>
    </defs>
    {/* lid */}
    <rect x={20} y={4} width={100} height={28} rx={4} fill={INK.brown} />
    {[30, 42, 55, 67, 80, 92, 105].map((x, i) => (
      <rect key={x} x={x + (i % 2) * 0.6} y={7} width={2.4} height={22} fill={INK.crumb} opacity={0.55} />
    ))}
    <rect x={26} y={30} width={88} height={12} fill={INK.black} />
    {/* glass full of crumbs */}
    <g clipPath="url(#jar-body)">
      <rect x={BODY.x} y={BODY.y} width={BODY.w} height={BODY.h} fill={INK.crumb} />
      {crumbs.map((c, i) => (
        <polygon key={i} points={c.points} fill={c.fill} />
      ))}
      {/* label: the packaging sheet wrapped round */}
      <rect x={0} y={78} width={140} height={64} fill={INK.red} />
      <rect x={0} y={80} width={140} height={2} fill={INK.cream} />
      <rect x={0} y={138} width={140} height={2} fill={INK.cream} />
      <text
        x={71}
        y={118}
        textAnchor="middle"
        fontFamily={FONT.script}
        fontSize={26}
        fill={INK.cream}
        transform="rotate(-6 71 112)"
      >
        Murumanta
      </text>
      <rect x={34} y={124} width={74} height={2.5} fill={INK.cream} transform="rotate(-6 71 125)" />
      {/* the glass catching the lamp */}
      <rect x={19} y={46} width={7} height={120} rx={3} fill={INK.cream} opacity={0.5} />
    </g>
  </svg>
);
