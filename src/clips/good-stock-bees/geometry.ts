import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { random } from "remotion";

/** Typical stock spike the templates are built at; instances scale from it. */
export const SPIKE_R = 0.05;
export const SPIKE_H = 0.35;

const tint = (geo: THREE.BufferGeometry, rgb: [number, number, number]) => {
  const n = geo.getAttribute("position").count;
  const c = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.set(rgb, i * 3);
  geo.setAttribute("color", new THREE.BufferAttribute(c, 3));
  return geo;
};

/**
 * A lupine spike floret by floret: whorls of six, opening from the bottom, buds paler at the tip.
 * `colorAt(t)` gives the colour along the spike (0 base, 1 tip) as a multiplier, or as the real
 * colour for the drift plant, which has no instance colour.
 */
export const spikeGeometry = (seed: string, colorAt: (t: number) => [number, number, number], whorls = 13) => {
  const parts: THREE.BufferGeometry[] = [];
  const core = new THREE.CylinderGeometry(SPIKE_R * 0.25, SPIKE_R * 0.4, SPIKE_H, 5, 1, true);
  core.translate(0, SPIKE_H / 2, 0);
  parts.push(tint(core, [0.55, 0.75, 0.45]));
  for (let i = 0; i < whorls; i++) {
    const t = (i + 0.5) / whorls;
    const y = t * SPIKE_H;
    const ring = SPIKE_R * 0.8 * (1 - 0.6 * t);
    const size = 0.024 * (1 - 0.45 * t);
    for (let j = 0; j < 6; j++) {
      const a = (j / 6) * Math.PI * 2 + i * 0.63 + (random(`${seed}-a-${i}-${j}`) - 0.5) * 0.3;
      const f = new THREE.SphereGeometry(1, 6, 4);
      // Flattened so the banner petal faces out, tipped up a little.
      f.scale(size * 0.55, size * 1.0, size * 1.12);
      f.rotateZ(0.35);
      f.rotateY(-a);
      f.translate(Math.cos(a) * ring, y + (random(`${seed}-y-${i}-${j}`) - 0.5) * 0.008, Math.sin(a) * ring);
      const v = 0.86 + random(`${seed}-v-${i}-${j}`) * 0.22;
      const [r, g, b] = colorAt(t);
      parts.push(tint(f, [r * v, g * v, b * v]));
    }
  }
  // Each floret keeps its own rounded normals.
  return mergeGeometries(parts.map((p) => p.toNonIndexed()));
};

/** Stock and wild spikes take their hue from the instance; this only pales the buds at the tip. */
export const budTip = (t: number): [number, number, number] => {
  const k = Math.max(0, (t - 0.72) / 0.28);
  return [1 + 0.15 * k, 1 + 0.35 * k, 1 + 0.05 * k];
};

/** Far spikes: a six-sided cone, paler at the tip. */
export const coneGeometry = () => {
  const geo = new THREE.ConeGeometry(SPIKE_R * 0.95, SPIKE_H, 6, 2);
  geo.translate(0, SPIKE_H / 2, 0);
  const pos = geo.getAttribute("position");
  const c = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) c.set(budTip(pos.getY(i) / SPIKE_H), i * 3);
  geo.setAttribute("color", new THREE.BufferAttribute(c, 3));
  return geo;
};

/** A palmate leaf: nine leaflets radiating from the stalk, tips drooping. Unit radius. */
export const leafGeometry = () => {
  const verts: number[] = [];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const px = -sa;
    const pz = ca;
    const w = 0.11;
    const mid = 0.55;
    const tip = [ca, -0.28, sa];
    const base = [0, 0, 0];
    const l = [ca * mid + px * w, -0.06, sa * mid + pz * w];
    const rr = [ca * mid - px * w, -0.06, sa * mid - pz * w];
    verts.push(...base, ...l, ...tip, ...base, ...tip, ...rr);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
  geo.computeVertexNormals();
  return geo;
};

/** A spruce: seven stacked tiers. Unit height. */
export const spruceGeometry = () => {
  const parts = [0, 1, 2, 3, 4, 5, 6].map((i) => {
    const t = i / 6;
    const c = new THREE.ConeGeometry(0.2 * (1 - 0.8 * t) + 0.02, 0.24, 9);
    c.rotateY(i * 0.7);
    c.translate(0, 0.2 + t * 0.72, 0);
    return c.toNonIndexed();
  });
  const trunk = new THREE.CylinderGeometry(0.015, 0.02, 0.3, 4).toNonIndexed();
  trunk.translate(0, 0.15, 0);
  const merged = mergeGeometries([...parts, trunk]);
  merged.computeVertexNormals();
  return merged;
};

/** Push each vertex in or out a little, seeded, so a shape loses its machined outline. */
const lumpy = (geo: THREE.BufferGeometry, amount: number, seed: string) => {
  const pos = geo.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const k = 1 + (random(`${seed}-${Math.round(pos.getX(i) * 100)}-${Math.round(pos.getY(i) * 100)}-${Math.round(pos.getZ(i) * 100)}`) - 0.5) * amount;
    pos.setXYZ(i, pos.getX(i) * k, pos.getY(i) * k, pos.getZ(i) * k);
  }
  geo.computeVertexNormals();
  return geo;
};

/**
 * A birch: a thin pale trunk and five small loose leaf masses up its top half, narrow and a little
 * drooping. Unit height; colour from vertices.
 */
export const birchGeometry = (bark: string, leaf: string) => {
  const b = new THREE.Color(bark);
  const l = new THREE.Color(leaf);
  const trunk = new THREE.CylinderGeometry(0.008, 0.014, 0.9, 5).toNonIndexed();
  trunk.translate(0, 0.45, 0);
  const crowns = [0, 1, 2, 3, 4].map((i) => {
    const c = lumpy(new THREE.IcosahedronGeometry(1, 1), 0.45, `birch-${i}`).toNonIndexed();
    const w = 0.07 + 0.035 * Math.sin((i / 4) * Math.PI);
    c.scale(w, 0.09, w * 0.9);
    c.translate((random(`bx-${i}`) - 0.5) * 0.08, 0.42 + i * 0.12, (random(`bz-${i}`) - 0.5) * 0.08);
    const k = 0.85 + random(`bk-${i}`) * 0.25;
    return tint(c, [l.r * k, l.g * k, l.b * k]);
  });
  return mergeGeometries([tint(trunk, [b.r, b.g, b.b]), ...crowns]);
};

/** A spruce with its tiers knocked a little out of true. */
export const roughSpruce = () => lumpy(spruceGeometry(), 0.12, "spruce");

/** Stubble left by the mower: a tuft of short cut stems. */
export const stubbleGeometry = () => {
  const parts = [0, 1, 2, 3, 4].map((i) => {
    const c = new THREE.CylinderGeometry(0.006, 0.008, 0.12, 3, 1, true).toNonIndexed();
    c.rotateZ((random(`stub-a-${i}`) - 0.5) * 0.5);
    c.translate((random(`stub-x-${i}`) - 0.5) * 0.12, 0.06, (random(`stub-z-${i}`) - 0.5) * 0.12);
    return c;
  });
  return mergeGeometries(parts);
};

/**
 * A strip of ground laid along the road's curve from u0 to u1, draped over the terrain.
 * `place(u, z)` gives the world position for a point on the strip.
 */
export const ribbonGeometry = (u0: number, u1: number, zFrom: number, zTo: number, place: (u: number, z: number) => [number, number, number], step = 2, across = 4) => {
  const verts: number[] = [];
  const index: number[] = [];
  const rows = Math.ceil((zTo - zFrom) / step) + 1;
  for (let r = 0; r < rows; r++) {
    const z = Math.min(zFrom + r * step, zTo);
    for (let c = 0; c <= across; c++) verts.push(...place(u0 + ((u1 - u0) * c) / across, z));
  }
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < across; c++) {
      const a = r * (across + 1) + c;
      const b = a + across + 1;
      index.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return geo;
};

/** The cooperative's equipment shed: plank walls, a pitched roof, white corner boards. */
export const shedGeometry = (wall: string, roof: string, trim: string) => {
  const w = new THREE.Color(wall);
  const r = new THREE.Color(roof);
  const t = new THREE.Color(trim);
  const body = new THREE.BoxGeometry(6, 3, 9).toNonIndexed();
  body.translate(0, 1.5, 0);
  const roofGeo = new THREE.CylinderGeometry(3.6, 3.6, 9.4, 3, 1).toNonIndexed();
  roofGeo.rotateX(Math.PI / 2);
  roofGeo.rotateZ(Math.PI / 2);
  roofGeo.scale(1, 0.5, 1);
  roofGeo.translate(0, 3 + 0.9, 0);
  const corners = [-1, 1].flatMap((sx) =>
    [-1, 1].map((sz) => {
      const c = new THREE.BoxGeometry(0.18, 3, 0.18).toNonIndexed();
      c.translate(sx * 3, 1.5, sz * 4.5);
      return tint(c, [t.r, t.g, t.b]);
    }),
  );
  return mergeGeometries([tint(body, [w.r, w.g, w.b]), tint(roofGeo, [r.r, r.g, r.b]), ...corners]);
};
