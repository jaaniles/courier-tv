import { FONT } from "../../kit/fonts";
import { INK, LIFT } from "./palette";

/** The packaging's script logo with its swash, and the tracked line under it. */
export const Logo: React.FC<{ size: number; style?: React.CSSProperties; subline?: boolean }> = ({
  size,
  style,
  subline = true,
}) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", filter: LIFT, ...style }}>
    <div style={{ rotate: "-6deg", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <span style={{ fontFamily: FONT.script, fontSize: size, lineHeight: 1, color: INK.cream }}>Murumanta</span>
      <svg width={size * 3.2} height={size * 0.2} viewBox="0 0 320 20" style={{ marginTop: -size * 0.1 }}>
        <path d="M20 14 C110 4 220 2 304 6 L300 12 C214 9 118 12 24 19 Z" fill={INK.cream} />
      </svg>
    </div>
    {subline ? (
      <span
        style={{
          fontFamily: FONT.sans,
          fontWeight: 600,
          fontSize: Math.max(26, size * 0.3),
          letterSpacing: "0.32em",
          color: INK.cream,
          marginTop: size * 0.22,
          paddingLeft: "0.32em",
        }}
      >
        INSTANT COFFEE
      </span>
    ) : null}
  </div>
);
