import { SCREEN } from "../../kit/screen";
import { INK, SET } from "./palette";
import { Pine } from "./Pine";

const HINGE = 664;
const DOOR_W = HINGE - SET.open;
const TOP = -24;
const DOOR_H = SET.floorY + 1 - TOP;
const VENT = { x: 24, y: DOOR_H - 46, w: 100, slots: 4 };

/**
 * The cupboard door, hinged just off the right of frame. `angle` 0 is shut; near 100 it is swung
 * open towards the camera and out of frame. Filmed, so it moves on every frame.
 */
export const Door: React.FC<{ angle: number }> = ({ angle }) => {
  const lit = 0.5 + 0.5 * Math.cos((angle * Math.PI) / 180);
  return (
    <div style={{ position: "absolute", inset: 0, perspective: 760, perspectiveOrigin: "320px 170px" }}>
      <div
        style={{
          position: "absolute",
          left: SET.open,
          top: TOP,
          width: DOOR_W,
          height: DOOR_H,
          transformOrigin: "right center",
          rotate: `y ${angle}deg`,
          filter: `brightness(${lit})`,
        }}
      >
        <svg width={DOOR_W} height={DOOR_H}>
          <defs>
            <linearGradient id="door-daylight" x1="0" x2="1">
              <stop offset="0" stopColor="#dfe8ea" stopOpacity="0.16" />
              <stop offset="0.6" stopColor="#1b2124" stopOpacity="0.1" />
              <stop offset="1" stopColor="#1b2124" stopOpacity="0.45" />
            </linearGradient>
            <linearGradient id="vent-leak" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor={INK.green} stopOpacity="0.1" />
              <stop offset="1" stopColor={INK.green} stopOpacity="0.38" />
            </linearGradient>
          </defs>
          <Pine seed="arvo-door" x0={0} x1={DOOR_W} y0={0} y1={DOOR_H} />
          <rect width={DOOR_W} height={DOOR_H} fill="url(#door-daylight)" />
          <rect width={3} height={DOOR_H} fill="#2a1706" opacity={0.5} />
          {Array.from({ length: VENT.slots }, (_, i) => (
            <g key={i}>
              <rect x={VENT.x} y={VENT.y + i * 9} width={VENT.w} height={4.5} rx={1} fill="#120a03" />
              <rect x={VENT.x + 2} y={VENT.y + i * 9 + 1} width={VENT.w - 4} height={3} fill="url(#vent-leak)" />
            </g>
          ))}
          <circle cx={22} cy={DOOR_H * 0.52} r={6} fill="#8c8a85" />
          <circle cx={21} cy={DOOR_H * 0.52 - 1.5} r={3} fill="#c7c4bd" />
        </svg>
      </div>
    </div>
  );
};

/** Light from the lamp leaking under the shut door onto the floor. Only there once the door is shut. */
export const UnderDoor: React.FC<{ opacity: number }> = ({ opacity }) => (
  <svg width={SCREEN.width} height={SCREEN.height} style={{ position: "absolute", inset: 0, opacity, mixBlendMode: "screen" }}>
    <defs>
      <linearGradient id="floor-leak" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor={INK.green} stopOpacity="0.8" />
        <stop offset="1" stopColor={INK.green} stopOpacity="0" />
      </linearGradient>
    </defs>
    <rect x={SET.open} y={SET.floorY + 1} width={SCREEN.width - SET.open} height={14} fill="url(#floor-leak)" />
  </svg>
);
