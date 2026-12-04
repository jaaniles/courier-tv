import { AbsoluteFill, useCurrentFrame } from "remotion";
import { HOLD, SCREEN } from "./screen";

/**
 * Marks of the tripod camera that filmed the spot: corners darken through the lens, and the
 * sensor's grain changes with each held frame. Screen marks (scanlines, glare) stay with the game.
 */
export const CameraMarks: React.FC = () => {
  const seed = Math.floor(useCurrentFrame() / HOLD) % 12;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 80% at 52% 48%, rgba(0,0,0,0) 60%, rgba(10,6,2,0.42) 100%)" }} />
      <AbsoluteFill style={{ mixBlendMode: "soft-light", opacity: 0.32 }}>
        <svg width={SCREEN.width} height={SCREEN.height}>
          <filter id={`sensor-${seed}`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={1} seed={seed} stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter={`url(#sensor-${seed})`} />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
