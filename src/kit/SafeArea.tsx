import { AbsoluteFill } from "remotion";
import { SAFE } from "./screen";

/** Review overlay: the inset that must hold every readable mark. Off in final renders. */
export const SafeArea: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div
      style={{
        position: "absolute",
        left: SAFE.x,
        right: SAFE.x,
        top: SAFE.y,
        bottom: SAFE.y,
        outline: "1px dashed rgba(0,255,255,0.8)",
      }}
    />
  </AbsoluteFill>
);
