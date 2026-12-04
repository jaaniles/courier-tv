import { SCREEN } from "../../kit/screen";
import { INK, SET } from "./palette";
import { Pine } from "./Pine";

const { open, trim, shelfY, floorY, heater, socket } = SET;
const W = SCREEN.width;
const H = SCREEN.height;

/** The water heater beside the server: Hedlunds' older product, the same enamel. Runs off the top and right of frame. */
const Heater: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="heater-round" x1="0" x2="1">
        <stop offset="0" stopColor="#a8a296" />
        <stop offset="0.32" stopColor="#d9d5cb" />
        <stop offset="0.75" stopColor="#c3beb2" />
        <stop offset="1" stopColor="#8f897d" />
      </linearGradient>
    </defs>
    <path
      d={`M ${heater.x} -10 L ${heater.x} ${floorY - 22} Q ${heater.x} ${floorY - 10} ${heater.x + 12} ${floorY - 8} L ${heater.x + heater.w - 12} ${floorY - 8} Q ${heater.x + heater.w} ${floorY - 10} ${heater.x + heater.w} ${floorY - 22} L ${heater.x + heater.w} -10 Z`}
      fill="url(#heater-round)"
    />
    <rect x={heater.x + 18} y={floorY - 8} width={8} height={8} fill="#4a4741" />
    <rect x={heater.x + heater.w - 26} y={floorY - 8} width={8} height={8} fill="#4a4741" />
    <rect x={heater.x + 30} y={118} width={44} height={14} rx={2} fill={INK.petrol} />
    <rect x={heater.x + 36} y={123} width={30} height={4} fill={INK.super} opacity={0.75} />
    <rect x={heater.x + 30} y={200} width={58} height={40} fill="#f7f5ef" stroke="#bdb7ab" strokeWidth={0.8} />
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={heater.x + 35} y={207 + i * 8} width={i === 0 ? 40 : 30 + (i % 2) * 14} height={2.4} fill="#8d8780" />
    ))}
    <circle cx={heater.x + 50} cy={floorY - 34} r={6} fill="#b48a3c" />
    <rect x={heater.x + 47} y={floorY - 28} width={6} height={10} fill="#9a7432" />
  </g>
);

const Shelf: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="under-shelf" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#2a1706" stopOpacity="0.55" />
        <stop offset="1" stopColor="#2a1706" stopOpacity="0" />
      </linearGradient>
    </defs>
    <rect x={open} y={shelfY + 10} width={heater.x - open} height={34} fill="url(#under-shelf)" />
    <rect x={open} y={shelfY} width={heater.x - open - 4} height={10} fill={INK.pineLight} />
    <rect x={open} y={shelfY} width={heater.x - open - 4} height={1.6} fill="#e8bf86" />
    <rect x={open} y={shelfY + 8.6} width={heater.x - open - 4} height={1.4} fill={INK.seam} opacity={0.6} />
    <path d={`M ${heater.x - 40} ${shelfY + 10} l 0 22 l 4 0 l 0 -18 l 18 0 l 0 -4 Z`} fill="#8a8884" />
  </g>
);

/** A surface-mounted Schuko socket on the panel below the shelf. */
const Socket: React.FC = () => (
  <g>
    <rect x={socket.x - 16} y={socket.y - 14} width={34} height={34} rx={5} fill="#2a1706" opacity={0.25} />
    <rect x={socket.x - 17} y={socket.y - 17} width={34} height={34} rx={5} fill={INK.socket} />
    <circle cx={socket.x} cy={socket.y} r={11} fill="#d6d1c7" />
    <circle cx={socket.x - 5} cy={socket.y} r={1.7} fill="#57534c" />
    <circle cx={socket.x + 5} cy={socket.y} r={1.7} fill="#57534c" />
  </g>
);

/** Everything in frame that never changes: hallway wall, door trim, the cupboard and its fittings. */
export const Cupboard: React.FC = () => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <linearGradient id="daylight" x1="0" x2="1">
        <stop offset="0" stopColor={INK.wallLight} />
        <stop offset="1" stopColor={INK.wall} />
      </linearGradient>
      <linearGradient id="jamb" x1="0" x2="1">
        <stop offset="0" stopColor="#1d1004" stopOpacity="0.6" />
        <stop offset="1" stopColor="#1d1004" stopOpacity="0" />
      </linearGradient>
    </defs>
    <rect width={open} height={H} fill="url(#daylight)" />
    <rect y={floorY - 6} width={open} height={18} fill={INK.trim} opacity={0.85} />
    <rect y={floorY + 12} width={open} height={H - floorY} fill={INK.floor} />
    <Pine seed="arvo-back" x0={open} x1={W} y0={0} y1={floorY} />
    <Socket />
    <Shelf />
    <rect x={open} width={heater.x - open} y={floorY} height={H - floorY} fill={INK.vinyl} />
    <Heater />
    <rect x={open} width={22} height={H} fill="url(#jamb)" />
    <rect x={open - trim} width={trim} height={H} fill={INK.trim} />
    <rect x={open - 2} width={2} height={H} fill="#9b978e" />
  </svg>
);

/** The bulb hangs above frame, right of centre: light falls off down and out across the cupboard. */
export const BulbFalloff: React.FC = () => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <radialGradient id="bulb" cx="440" cy="-60" r="420" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#fff1d6" stopOpacity="0" />
        <stop offset="0.45" stopColor="#3a2008" stopOpacity="0.05" />
        <stop offset="1" stopColor="#1f1004" stopOpacity="0.6" />
      </radialGradient>
    </defs>
    <rect x={open} width={W - open} height={H} fill="url(#bulb)" />
  </svg>
);
