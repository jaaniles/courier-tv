import { FONT } from "../../kit/fonts";
import { SCREEN } from "../../kit/screen";
import { INK, SET } from "./palette";

export type Lamp = "off" | "amber" | "green";

const { box, socket, shelfY } = SET;
const LAMP = { x: box.x + box.w - 16, y: box.y + box.h - 14 };
const LAMP_FILL: Record<Lamp, string> = { off: "#77736b", amber: INK.amber, green: INK.green };

/** The Hedlunds home server on its shelf: white enamel, a nameplate, one lamp. No screen, no buttons. */
export const Server: React.FC<{ lamp: Lamp; plugged: boolean }> = ({ lamp, plugged }) => (
  <svg width={SCREEN.width} height={SCREEN.height} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <linearGradient id="box-face" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#f6f4ef" />
        <stop offset="1" stopColor={INK.enamelShade} />
      </linearGradient>
      <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="3" />
      </filter>
    </defs>
    <rect x={box.x - 6} y={box.y + 6} width={box.w} height={box.h - 6} rx={8} fill="#2a1706" opacity={0.35} filter="url(#soft)" />
    <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={7} fill="url(#box-face)" />
    <rect x={box.x + 6} y={box.y + 1} width={box.w - 12} height={1.6} fill="#ffffff" opacity={0.8} />
    <rect x={box.x + 4} y={box.y + box.h - 1.5} width={box.w - 8} height={1.5} fill="#2a1706" opacity={0.6} />
    <rect x={box.x + 12} y={box.y + 12} width={58} height={15} rx={2} fill={INK.petrol} />
    <text x={box.x + 41} y={box.y + 23.5} textAnchor="middle" fontFamily={FONT.narrow} fontWeight={700} fontSize={10} letterSpacing="0.08em" fill={INK.super}>
      HEDLUNDS
    </text>
    <circle cx={LAMP.x} cy={LAMP.y} r={6.6} fill="#bdb8ad" />
    <circle cx={LAMP.x} cy={LAMP.y} r={4.8} fill={LAMP_FILL[lamp]} />
    {plugged ? (
      <g>
        <path
          d={`M ${box.x} ${box.y + box.h - 10} C ${box.x - 14} ${box.y + box.h - 8} ${box.x - 16} ${shelfY} ${box.x - 14} ${shelfY + 10} C ${box.x - 10} ${shelfY + 30} ${socket.x - 4} ${socket.y - 30} ${socket.x} ${socket.y - 10}`}
          fill="none"
          stroke="#2f3133"
          strokeWidth={3.2}
          strokeLinecap="round"
        />
        <circle cx={socket.x} cy={socket.y} r={10.5} fill={INK.plug} />
        <circle cx={socket.x} cy={socket.y} r={6.5} fill="#4a4d50" />
        <rect x={socket.x - 3} y={socket.y - 14} width={6} height={6} rx={1.5} fill={INK.plug} />
      </g>
    ) : (
      <g>
        <path
          d={`M ${box.x} ${box.y + box.h - 10} C ${box.x - 10} ${box.y + box.h - 8} ${box.x - 12} ${shelfY - 2} ${box.x - 14} ${shelfY - 5}`}
          fill="none"
          stroke="#2f3133"
          strokeWidth={3.2}
          strokeLinecap="round"
        />
        <rect x={box.x - 30} y={shelfY - 10} width={22} height={10} rx={3} fill={INK.plug} />
        <rect x={box.x - 36} y={shelfY - 7} width={6} height={1.6} fill="#9a9690" />
        <rect x={box.x - 36} y={shelfY - 3.6} width={6} height={1.6} fill="#9a9690" />
      </g>
    )}
  </svg>
);

/** The lamp's light on the box face and the boards behind it. Drawn above the bulb falloff: it is its own light. */
export const LampGlow: React.FC<{ lamp: Lamp }> = ({ lamp }) =>
  lamp === "off" ? null : (
    <svg width={SCREEN.width} height={SCREEN.height} style={{ position: "absolute", inset: 0, mixBlendMode: "screen" }}>
      <defs>
        <radialGradient id="lamp-glow">
          <stop offset="0" stopColor={LAMP_FILL[lamp]} stopOpacity="0.85" />
          <stop offset="0.25" stopColor={LAMP_FILL[lamp]} stopOpacity="0.3" />
          <stop offset="1" stopColor={LAMP_FILL[lamp]} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={LAMP.x} cy={LAMP.y} r={32} fill="url(#lamp-glow)" />
    </svg>
  );
