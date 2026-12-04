import { useMemo } from "react";
import * as THREE from "three";
import { Easing, interpolate, random } from "remotion";
import { makeBee } from "./bee";
import {
  birchGeometry,
  budTip,
  coneGeometry,
  leafGeometry,
  ribbonGeometry,
  roughSpruce,
  shedGeometry,
  SPIKE_H,
  SPIKE_R,
  spikeGeometry,
  stubbleGeometry,
} from "./geometry";
import { FG, FIELD, ground, HERO, LANES, noise, POST, POSTS, ROAD, STRETCHES, world, Z_RANGE, type Spike } from "./layout";
import { FLOWER, LAND, PLANT } from "./palette";
import { BEE_PATH } from "./shots";

export type Layer = "all" | "rest" | "focus" | "fg";

/** Wind time, shared by every plant material. Set once per frame by <Field>. */
const wind = { value: 0 };

/** Lambert with a breeze: tall things sway more than short ones, neighbours sway together. */
const swaying = (params: THREE.MeshLambertMaterialParameters) => {
  const m = new THREE.MeshLambertMaterial(params);
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uWind = wind;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uWind;")
      .replace(
        "#include <project_vertex>",
        `vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_INSTANCING
mvPosition = instanceMatrix * mvPosition;
#endif
vec4 rooted = modelMatrix * mvPosition;
// Height above the root, from the template's own y: spike tips move most, stem feet not at all.
float hgt = clamp(0.9 + transformed.y * 1.5, 0.0, 1.6);
float gust = sin(uWind * 1.1 + rooted.z * 0.21 + rooted.x * 0.13) + 0.4 * sin(uWind * 2.3 + rooted.x * 0.9);
mvPosition.x += gust * 0.016 * hgt * hgt;
mvPosition.z += gust * 0.007 * hgt * hgt;
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,
      );
  };
  return m;
};

const dummy = new THREE.Object3D();
const color = new THREE.Color();

const instanced = (geo: THREE.BufferGeometry, mat: THREE.Material, n: number, set: (i: number) => string | null) => {
  const mesh = new THREE.InstancedMesh(geo, mat, n);
  for (let i = 0; i < n; i++) {
    dummy.position.set(0, 0, 0);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    const c = set(i);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    if (c) mesh.setColorAt(i, color.set(c));
  }
  mesh.frustumCulled = false;
  return mesh;
};

const spikeMesh = (geo: THREE.BufferGeometry, spikes: Spike[]) =>
  instanced(geo, swaying({ vertexColors: true }), spikes.length, (i) => {
    const s = spikes[i];
    dummy.position.set(s.x, s.y, s.z);
    dummy.rotation.set(s.tiltX, random(`rot-${i}`) * 6.28, s.tiltZ);
    dummy.scale.set(s.r / SPIKE_R, s.h / SPIKE_H, s.r / SPIKE_R);
    return s.color;
  });

const stemMesh = (spikes: Spike[]) => {
  const geo = new THREE.CylinderGeometry(0.006, 0.009, 1, 4, 1, true);
  geo.translate(0, -0.5, 0);
  return instanced(geo, swaying({ color: PLANT.stem }), spikes.length, (i) => {
    const s = spikes[i];
    dummy.position.set(s.x, s.y, s.z);
    dummy.rotation.set(s.tiltX * 0.5, 0, s.tiltZ * 0.5);
    dummy.scale.set(1, 0.9, 1);
    return null;
  });
};

const leafMesh = () =>
  instanced(leafGeometry(), swaying({ side: THREE.DoubleSide }), FIELD.leaves.length, (i) => {
    const l = FIELD.leaves[i];
    dummy.position.set(l.x, l.y, l.z);
    dummy.rotation.set(0, l.rot, 0);
    dummy.scale.setScalar(l.s);
    return `#${color.set(l.wild ? PLANT.wildLeaf : PLANT.stockLeaf).multiplyScalar(0.82 + random(`leaf-${i}`) * 0.32).getHexString()}`;
  });

const stubbleMesh = () =>
  instanced(stubbleGeometry(), new THREE.MeshLambertMaterial({ color: PLANT.stubble }), FIELD.stubble.length, (i) => {
    const s = FIELD.stubble[i];
    dummy.position.set(s.x, s.y, s.z);
    dummy.rotation.set(0, s.rot, 0);
    dummy.scale.setScalar(1);
    return null;
  });

/** Forest edge: spruce behind, birch in front, the boundary wandering in and out. */
const treeMeshes = () => {
  const spruce: { p: THREE.Vector3Tuple; h: number }[] = [];
  const birch: { p: THREE.Vector3Tuple; h: number }[] = [];
  for (const side of [1, -1]) {
    for (let z = Z_RANGE[0] - 420; z < Z_RANGE[1] + 40; z += 2.4) {
      const edge = 36 + noise(z * 0.03, side * 3, "forest") * 26;
      for (let row = 0; row < 7; row++) {
        const k = `tree-${side}-${z}-${row}`;
        if (random(`${k}-keep`) < 0.22) continue;
        const u = side * (edge + row * 3.6 + random(`${k}-u`) * 3);
        const zz = z + random(`${k}-z`) * 2.2;
        const isBirch = row < 2 && random(`${k}-b`) < 0.55;
        const [x, y] = world(u, 0, zz);
        (isBirch ? birch : spruce).push({ p: [x, y, zz], h: isBirch ? 8 + random(`${k}-h`) * 7 : 7 + random(`${k}-h`) * 14 });
      }
    }
  }
  // A few birches left standing out in the meadow.
  for (let i = 0; i < 14; i++) {
    const side = i % 2 ? 1 : -1;
    const u = side * (22 + random(`lone-u-${i}`) * 12);
    const z = Z_RANGE[0] + random(`lone-z-${i}`) * (Z_RANGE[1] - Z_RANGE[0]);
    const [x, y] = world(u, 0, z);
    birch.push({ p: [x, y, z], h: 7 + random(`lone-h-${i}`) * 6 });
  }
  const spruceMesh = instanced(roughSpruce(), new THREE.MeshLambertMaterial(), spruce.length, (i) => {
    dummy.position.set(...spruce[i].p);
    dummy.rotation.set(0, random(`tr-${i}`) * 6.28, 0);
    dummy.scale.set(spruce[i].h * (0.85 + random(`tw-${i}`) * 0.3), spruce[i].h, spruce[i].h);
    return random(`tc-${i}`) > 0.5 ? LAND.spruce : LAND.spruceLight;
  });
  const birchMesh = instanced(birchGeometry(LAND.birchBark, LAND.birchLeaf), swaying({ vertexColors: true }), birch.length, (i) => {
    dummy.position.set(...birch[i].p);
    dummy.rotation.set(0, random(`br-${i}`) * 6.28, 0);
    dummy.scale.setScalar(birch[i].h);
    return null;
  });
  return { spruceMesh, birchMesh };
};

/** Marker posts with a pink band, one at each end of every registered stretch. */
const postMesh = () => {
  const geo = new THREE.CylinderGeometry(0.055, 0.06, POST.h, 10);
  geo.translate(0, POST.h / 2, 0);
  const band = new THREE.CylinderGeometry(0.057, 0.057, 0.1, 10);
  band.translate(0, POST.h - 0.1, 0);
  const g = new THREE.Group();
  g.add(instanced(geo, new THREE.MeshLambertMaterial({ color: LAND.post }), POSTS.length, (i) => (dummy.position.set(...POSTS[i]), null)));
  g.add(instanced(band, new THREE.MeshLambertMaterial({ color: LAND.postPaint }), POSTS.length, (i) => (dummy.position.set(...POSTS[i]), null)));
  return g;
};

/** The drift plant: blue at the foot of the spike, a short mauve band, pink at the top. */
const heroGroup = () => {
  const low = new THREE.Color(FLOWER.driftLow);
  const mid = new THREE.Color(FLOWER.driftMid);
  const high = new THREE.Color(FLOWER.driftHigh);
  const along = (t: number): [number, number, number] => {
    const c = t < 0.42 ? low.clone() : t < 0.62 ? low.clone().lerp(mid, (t - 0.42) / 0.1).lerp(high, Math.max(0, (t - 0.52) / 0.1)) : high.clone();
    const tip = budTip(t);
    return [c.r * tip[0], c.g * tip[1], c.b * tip[2]];
  };
  const parts = [
    { du: 0, dz: 0, y: 0.98, h: 0.44, r: 0.054, tx: 0.08, tz: -0.06 },
    { du: 0.13, dz: 0.06, y: 0.74, h: 0.3, r: 0.042, tx: -0.2, tz: 0.18 },
    { du: -0.09, dz: -0.1, y: 0.86, h: 0.26, r: 0.04, tx: 0.16, tz: -0.22 },
  ];
  return plantGroup(parts, (i) => spikeGeometry(`hero-${i}`, along, 13), PLANT.wildLeaf, HERO);
};

/** The foreground stock plant the lens starts on in the close shot. */
const fgGroup = () => {
  const pink = new THREE.Color(FLOWER.stock);
  const parts = [
    { du: 0, dz: 0, y: 0.8, h: 0.36, r: 0.052, tx: 0.05, tz: 0.04 },
    { du: 0.1, dz: -0.08, y: 0.66, h: 0.26, r: 0.04, tx: -0.14, tz: -0.1 },
  ];
  return plantGroup(parts, (i) => spikeGeometry(`fg-${i}`, (t) => {
    const tip = budTip(t);
    return [pink.r * tip[0], pink.g * tip[1], pink.b * tip[2]];
  }, 13), PLANT.stockLeaf, FG);
};

const plantGroup = (
  parts: { du: number; dz: number; y: number; h: number; r: number; tx: number; tz: number }[],
  geo: (i: number) => THREE.BufferGeometry,
  leaf: string,
  at: { u: number; z: number },
) => {
  const group = new THREE.Group();
  const mat = swaying({ vertexColors: true });
  const stems = new THREE.MeshLambertMaterial({ color: PLANT.stem });
  parts.forEach((p, i) => {
    const [x, y, z] = world(at.u + p.du, p.y, at.z + p.dz);
    const spike = new THREE.Mesh(geo(i), mat);
    spike.position.set(x, y, z);
    spike.rotation.set(p.tx, i * 2.1, p.tz);
    spike.scale.set(p.r / SPIKE_R, p.h / SPIKE_H, p.r / SPIKE_R);
    group.add(spike);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.01, p.y, 5), stems);
    stem.position.set(x, y - p.y / 2, z);
    stem.rotation.set(p.tx * 0.5, 0, p.tz * 0.5);
    group.add(stem);
  });
  for (let i = 0; i < 3; i++) {
    const leaves = new THREE.Mesh(leafGeometry(), new THREE.MeshLambertMaterial({ color: leaf, side: THREE.DoubleSide }));
    leaves.position.set(...world(at.u, 0.3 + i * 0.13, at.z));
    leaves.rotation.y = i * 1.3;
    leaves.scale.setScalar(0.22);
    group.add(leaves);
  }
  return group;
};

/**
 * The marker post by the drift plant with, on top, the sample: a sealed tube holding a few florets
 * cut from it, waiting for a person to carry it to the registry. Returns where a bee would land.
 */
const sampleGroup = () => {
  const group = new THREE.Group();
  const base = world(POST.u, 0, POST.z);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, POST.h, 20), new THREE.MeshLambertMaterial({ color: LAND.post }));
  post.position.set(base[0], base[1] + POST.h / 2, base[2]);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.057, 0.057, 0.1, 20), new THREE.MeshLambertMaterial({ color: LAND.postPaint }));
  band.position.set(base[0], base[1] + POST.h - 0.1, base[2]);
  group.add(post, band);

  const tube = new THREE.Group();
  const glassMat = new THREE.MeshLambertMaterial({ color: "#ffffff", transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide });
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.11, 20, 1, true), glassMat);
  const end = new THREE.Mesh(new THREE.SphereGeometry(0.014, 20, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), glassMat);
  end.position.y = -0.055;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.0165, 0.0165, 0.026, 20), new THREE.MeshLambertMaterial({ color: LAND.cap }));
  cap.position.y = 0.066;
  const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.0168, 0.0168, 0.012, 20), new THREE.MeshLambertMaterial({ color: LAND.postPaint }));
  seal.position.y = 0.05;
  tube.add(glass, end, cap, seal);
  for (let i = 0; i < 9; i++) {
    const f = new THREE.Mesh(
      new THREE.SphereGeometry(0.0068, 10, 8),
      new THREE.MeshLambertMaterial({ color: i < 4 ? FLOWER.driftLow : i < 6 ? FLOWER.driftMid : FLOWER.driftHigh }),
    );
    f.scale.set(0.8, 1.3, 1.05);
    f.position.set((random(`tube-x-${i}`) - 0.5) * 0.012, -0.05 + i * 0.0065, (random(`tube-z-${i}`) - 0.5) * 0.012);
    tube.add(f);
  }
  tube.rotation.set(0, 0.5, Math.PI / 2 - 0.08);
  tube.position.set(base[0], base[1] + POST.h + 0.0145, base[2]);
  group.add(tube);
  tube.updateMatrixWorld(true);
  const land = new THREE.Vector3(0, 0.02, 0).applyMatrix4(tube.matrixWorld).add(new THREE.Vector3(0, 0.0185, 0));
  const axis = new THREE.Vector3(0, 1, 0).transformDirection(tube.matrixWorld);
  return { group, land, heading: Math.atan2(-axis.z, axis.x) };
};

/** Ground: rolling meadow with drier and lusher patches; road, shoulder, sown soil and stretches laid over it. */
const groundGroup = () => {
  const group = new THREE.Group();
  const zMid = Z_RANGE[1] + 40 - 700;
  const meadow = new THREE.PlaneGeometry(900, 1400, 200, 320);
  meadow.rotateX(-Math.PI / 2);
  meadow.translate(0, 0, zMid);
  const pos = meadow.getAttribute("position");
  const cols = new Float32Array(pos.count * 3);
  const dry = new THREE.Color(LAND.meadowDry);
  const lush = new THREE.Color(LAND.meadowLush);
  const base = new THREE.Color(LAND.meadow);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    pos.setY(i, ground(x, z) - 0.03);
    const n = noise(x * 0.05, z * 0.04, "meadow") + (noise(x * 0.3, z * 0.25, "meadow-fine") - 0.5) * 0.4;
    const c = base.clone().lerp(n > 0.5 ? dry : lush, Math.abs(n - 0.5) * 1.6);
    cols.set([c.r, c.g, c.b], i * 3);
  }
  meadow.setAttribute("color", new THREE.BufferAttribute(cols, 3));
  meadow.computeVertexNormals();
  group.add(new THREE.Mesh(meadow, new THREE.MeshLambertMaterial({ vertexColors: true })));

  const place = (lift: number) => (u: number, z: number) => world(u, lift, z);
  const strip = (u0: number, u1: number, from: number, to: number, c: string, lift: number) =>
    group.add(new THREE.Mesh(ribbonGeometry(u0, u1, from, to, place(lift), 1.5), new THREE.MeshLambertMaterial({ color: c })));
  const far = Z_RANGE[0] - 600;
  strip(-ROAD.half - 0.6, ROAD.half + 0.6, far, Z_RANGE[1] + 40, LAND.shoulder, 0.02);
  strip(-ROAD.half, ROAD.half, far, Z_RANGE[1] + 40, LAND.road, 0.04);
  for (const st of STRETCHES) {
    const outer = LANES.first + (st.lanes - 1) * LANES.pitch + LANES.width + 0.1;
    const [u0, u1] = st.side > 0 ? [LANES.first - 0.2, outer] : [-outer, -(LANES.first - 0.2)];
    strip(u0, u1, st.from, st.to, st.cut ? PLANT.stubble : LAND.soil, 0.012);
  }
  return group;
};

const shedMesh = () => {
  const mesh = new THREE.Mesh(shedGeometry(LAND.shedWall, LAND.shedRoof, LAND.shedTrim), new THREE.MeshLambertMaterial({ vertexColors: true }));
  const [x, y, z] = world(-30, -0.1, -138);
  mesh.position.set(x, y, z);
  mesh.rotation.y = 0.35;
  return mesh;
};

/**
 * The whole location. `frame` drives the breeze and the bee. `layer` splits the location so close
 * shots can rack focus: "fg" is the near pink plant, "focus" the drift plant, the sample and the
 * bee, "rest" everything else.
 */
export const Field: React.FC<{ frame: number; fps: number; layer?: Layer }> = ({ frame, fps, layer = "all" }) => {
  const scene = useMemo(() => {
    const near = FIELD.spikes.filter((s) => s.near);
    const far = FIELD.spikes.filter((s) => !s.near);
    const sample = sampleGroup();
    const bee = makeBee();
    return {
      near: spikeMesh(spikeGeometry("stock", budTip), near),
      far: spikeMesh(coneGeometry(), far),
      stems: stemMesh(near),
      leaves: leafMesh(),
      stubble: stubbleMesh(),
      trees: treeMeshes(),
      posts: postMesh(),
      shed: shedMesh(),
      ground: groundGroup(),
      hero: heroGroup(),
      fg: fgGroup(),
      sample,
      bee,
    };
  }, []);
  wind.value = frame / fps;

  // The bee flies in from the wild side, hovers, and settles on the sample tube.
  const { bee, setFlying } = scene.bee;
  const { land, heading } = scene.sample;
  const t = interpolate(frame, [BEE_PATH.from, BEE_PATH.land], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.25, 0.1, 0.25, 1) });
  const start = land.clone().add(new THREE.Vector3(...BEE_PATH.offset));
  const mid = land.clone().add(new THREE.Vector3(BEE_PATH.offset[0] * 0.2, 0.03, BEE_PATH.offset[2] * 0.4));
  const p = new THREE.Vector3().lerpVectors(start, mid, t).lerp(new THREE.Vector3().lerpVectors(mid, land, t), t);
  const wobble = (1 - t) * 0.5 + 0.08 * (t < 1 ? 1 : 0);
  p.y += Math.sin(frame * 1.3) * 0.004 * wobble;
  p.x += Math.sin(frame * 0.9 + 1) * 0.003 * wobble;
  bee.visible = frame >= BEE_PATH.from;
  bee.position.copy(p);
  bee.rotation.set(0, interpolate(t, [0, 1], [heading + 2.2, heading]), t < 1 ? 0.25 * (1 - t) : 0);
  setFlying(frame < BEE_PATH.land + 4);

  const focus = (
    <>
      <primitive object={scene.hero} />
      <primitive object={scene.sample.group} />
      <primitive object={bee} />
    </>
  );
  if (layer === "focus") return focus;
  if (layer === "fg") return <primitive object={scene.fg} />;
  return (
    <>
      <primitive object={scene.ground} />
      <primitive object={scene.leaves} />
      <primitive object={scene.stems} />
      <primitive object={scene.near} />
      <primitive object={scene.far} />
      <primitive object={scene.stubble} />
      <primitive object={scene.trees.spruceMesh} />
      <primitive object={scene.trees.birchMesh} />
      <primitive object={scene.posts} />
      <primitive object={scene.shed} />
      {layer === "all" ? (
        <>
          {focus}
          <primitive object={scene.fg} />
        </>
      ) : null}
    </>
  );
};

