import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import { Field, type Layer } from "./Field";
import { SKY } from "./palette";
import { shotAt, type Camera } from "./shots";

const Rig: React.FC<{ cam: Camera }> = ({ cam }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  camera.position.set(...cam.pos);
  camera.fov = cam.fov;
  // A near plane scaled to the camera's height keeps depth precise from the drone and up close.
  camera.near = Math.min(1, Math.max(0.02, (cam.pos[1] + 2) * 0.02));
  camera.far = 1200;
  camera.updateProjectionMatrix();
  camera.lookAt(...cam.look);
  return null;
};

/**
 * The evening sky as an equirectangular canvas: blue overhead, warm haze at the horizon, the glow
 * of the low sun in the north-west, and long thin cloud lit from below. Columns: 0 is -X, 768 is -Z.
 */
const skyTexture = () => {
  const c = document.createElement("canvas");
  c.width = 2048;
  c.height = 1024;
  const g = c.getContext("2d")!;
  const v = g.createLinearGradient(0, 0, 0, 512);
  v.addColorStop(0, SKY.zenith);
  v.addColorStop(0.7, SKY.high);
  v.addColorStop(0.9, SKY.high);
  v.addColorStop(0.985, SKY.horizon);
  v.addColorStop(1, SKY.horizon);
  g.fillStyle = v;
  g.fillRect(0, 0, 2048, 1024);
  for (const cx of [1900, 1900 - 2048]) {
    const glow = g.createRadialGradient(cx, 500, 0, cx, 500, 520);
    glow.addColorStop(0, "rgba(255,214,150,0.85)");
    glow.addColorStop(0.35, "rgba(255,214,150,0.35)");
    glow.addColorStop(1, "rgba(255,214,150,0)");
    g.fillStyle = glow;
    g.fillRect(0, 0, 2048, 1024);
  }
  for (let i = 0; i < 26; i++) {
    const x = random(`cloud-x-${i}`) * 2048;
    const y = 360 + random(`cloud-y-${i}`) * 130;
    const w = 120 + random(`cloud-w-${i}`) * 320;
    const h = 6 + random(`cloud-h-${i}`) * 14;
    for (const dx of [0, -2048, 2048]) {
      const cl = g.createRadialGradient(x + dx, y, 0, x + dx, y, w);
      cl.addColorStop(0, "rgba(246,230,207,0.75)");
      cl.addColorStop(1, "rgba(246,230,207,0)");
      g.fillStyle = cl;
      g.save();
      g.translate(x + dx, y);
      g.scale(1, h / w);
      g.translate(-(x + dx), -y);
      g.fillRect(x + dx - w, y - w, w * 2, w * 2);
      g.restore();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

const Sky: React.FC<{ at: [number, number, number] }> = ({ at }) => {
  const tex = useMemo(skyTexture, []);
  return (
    <mesh position={at}>
      <sphereGeometry args={[1000, 48, 24]} />
      <meshBasicMaterial map={tex} side={THREE.BackSide} fog={false} depthWrite={false} />
    </mesh>
  );
};

const Scene: React.FC<{ cam: Camera; frame: number; fps: number; layer: Layer }> = ({ cam, frame, fps, layer }) => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} flat gl={{ antialias: true }}>
      <Rig cam={cam} />
      <fog attach="fog" args={[SKY.horizon, 60, 520]} />
      <hemisphereLight args={[SKY.fill, "#7a7a48", 1.4]} />
      <directionalLight position={[-60, 20, 14]} color={SKY.sun} intensity={2.5} />
      {layer === "all" || layer === "rest" ? <Sky at={cam.pos} /> : null}
      <Field frame={frame} fps={fps} layer={layer} />
    </ThreeCanvas>
  );
};

/** A layer drawn on its own canvas, softened by the lens. The edges are overscanned so blur never shows black. */
const Soft: React.FC<{ px: number; children: React.ReactNode }> = ({ px, children }) => (
  <AbsoluteFill style={{ filter: px > 0.05 ? `blur(${px}px)` : undefined }}>{children}</AbsoluteFill>
);

/**
 * The location footage. The camera is real, so it moves smoothly at 24 fps; only graphics hold
 * on twos. In close shots the lens focuses on one layer and the others go soft.
 */
export const Film: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cam = shotAt(frame);
  if (!cam.blur) {
    return (
      <AbsoluteFill>
        <Scene cam={cam} frame={frame} fps={fps} layer="all" />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ scale: "1.02" }}>
      <Soft px={cam.blur.rest}>
        <Scene cam={cam} frame={frame} fps={fps} layer="rest" />
      </Soft>
      <Soft px={cam.blur.focus}>
        <Scene cam={cam} frame={frame} fps={fps} layer="focus" />
      </Soft>
      <Soft px={cam.blur.fg}>
        <Scene cam={cam} frame={frame} fps={fps} layer="fg" />
      </Soft>
    </AbsoluteFill>
  );
};
