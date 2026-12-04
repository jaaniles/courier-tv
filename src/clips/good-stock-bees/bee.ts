import * as THREE from "three";
import { random } from "remotion";
import { BEE } from "./palette";

/** Colour a fuzzy body part by its own length: `bands(t)` takes -1 (rear) to 1 (front). */
const fuzzy = (r: [number, number, number], seg: [number, number], bands: (t: number) => string, seed: string) => {
  const geo = new THREE.SphereGeometry(1, seg[0], seg[1]);
  const pos = geo.getAttribute("position");
  const colors = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const t = pos.getX(i);
    c.set(bands(t));
    colors.set([c.r, c.g, c.b], i * 3);
    // Hair: every vertex pushed out a little, seeded.
    const k = 1 + random(`${seed}-${i}`) * 0.28;
    pos.setXYZ(i, pos.getX(i) * r[0] * k, pos.getY(i) * r[1] * k, pos.getZ(i) * r[2] * k);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true }));
};

/**
 * A bumblebee about 18 mm long, head towards +X. Two sets of wings: a translucent blur for flight,
 * folded flat for landing. `setFlying()` swaps them.
 */
export const makeBee = () => {
  const bee = new THREE.Group();
  const head = fuzzy([0.0029, 0.0027, 0.0027], [12, 8], () => BEE.black, "bee-head");
  head.position.x = 0.0074;
  const thorax = fuzzy([0.0043, 0.0041, 0.0042], [16, 12], (t) => (t > 0.25 ? BEE.yellow : BEE.black), "bee-thorax");
  thorax.position.x = 0.0029;
  const abdomen = fuzzy(
    [0.0064, 0.0047, 0.005],
    [18, 12],
    (t) => (t > 0.45 ? BEE.black : t > 0.05 ? BEE.yellow : t > -0.45 ? BEE.black : BEE.white),
    "bee-abdomen",
  );
  abdomen.position.x = -0.0058;
  abdomen.rotation.z = 0.12;
  bee.add(head, thorax, abdomen);

  const legMat = new THREE.MeshLambertMaterial({ color: BEE.black });
  for (let i = 0; i < 6; i++) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.0004, 0.0003, 0.006, 4), legMat);
    const side = i % 2 ? 1 : -1;
    leg.position.set(0.004 - Math.floor(i / 2) * 0.0028, -0.004, side * 0.0022);
    leg.rotation.set(side * 0.5, 0, 0.3);
    bee.add(leg);
  }

  const wingMat = (opacity: number) =>
    new THREE.MeshLambertMaterial({ color: BEE.wing, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
  const spread = new THREE.Group();
  const folded = new THREE.Group();
  for (const side of [1, -1]) {
    // In flight the wings beat far faster than a frame: what the camera records is a pale fan.
    const fan = new THREE.Mesh(new THREE.CircleGeometry(1, 20, -0.7, 1.4), wingMat(0.32));
    fan.scale.set(0.011, 0.011, 1);
    fan.rotation.set(-Math.PI / 2 + side * 0.35, 0, side * Math.PI / 2);
    fan.position.set(0.003, 0.0038, side * 0.002);
    spread.add(fan);
    const wing = new THREE.Mesh(new THREE.CircleGeometry(1, 16), wingMat(0.5));
    wing.scale.set(0.0062, 0.0022, 1);
    wing.rotation.set(-Math.PI / 2, 0, side * 0.12);
    wing.position.set(-0.0035, 0.0046, side * 0.0016);
    folded.add(wing);
  }
  bee.add(spread, folded);
  const setFlying = (flying: boolean) => {
    spread.visible = flying;
    folded.visible = !flying;
  };
  setFlying(true);
  return { bee, setFlying };
};
