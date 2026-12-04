import { AbsoluteFill } from "remotion";
import { SCREEN } from "./screen";

/**
 * Grain of the printed sheet under the rostrum camera. Fixed seed: paper doesn't change
 * between frames. Leave screen marks (scanlines, glare) to the in-game TV shader.
 */
export const PaperGrain: React.FC<{ opacity?: number; seed?: number }> = ({ opacity = 0.22, seed = 3 }) => (
  <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "multiply", opacity }}>
    <svg width={SCREEN.width} height={SCREEN.height}>
      <filter id="paper-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={seed} stitchTiles="stitch" />
        <feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.45  0 0 0 0 0.4  0 0 0 0.9 0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#paper-grain)" />
    </svg>
  </AbsoluteFill>
);
