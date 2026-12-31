import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Blob = { c: [number, number, number]; r: [number, number, number]; n: number };
type FoliageSpec = {
  blobs: Blob[];
  leaf: number;
  dark: string;
  light: string;
  trunk?: { r: number; h: number; color: string; limbs?: [number, number, number][] };
  seed: number;
};

/** Foliage as thousands of small leaf cards merged into one geometry. */
function foliage({ blobs, leaf, dark, light, trunk, seed }: FoliageSpec) {
  const R = rng(seed);
  const pos: number[] = [], nor: number[] = [], col: number[] = [];
  const cd = new THREE.Color(dark), cl = new THREE.Color(light), c = new THREE.Color();
  const v = new THREE.Vector3(), n = new THREE.Vector3(), t = new THREE.Vector3(), b = new THREE.Vector3();
  const corner = new THREE.Vector3();
  const minY = Math.min(...blobs.map((o) => o.c[1] - o.r[1]));
  const maxY = Math.max(...blobs.map((o) => o.c[1] + o.r[1]));

  for (const o of blobs) {
    for (let i = 0; i < o.n; i++) {
      const z = R() * 2 - 1, a = R() * Math.PI * 2, s = Math.sqrt(1 - z * z);
      v.set(s * Math.cos(a), z, s * Math.sin(a));
      const depth = 0.62 + 0.42 * Math.pow(R(), 0.6);
      n.copy(v).add(t.set(0, 0.35, 0)).normalize();
      const px = o.c[0] + v.x * o.r[0] * depth, py = o.c[1] + v.y * o.r[1] * depth, pz = o.c[2] + v.z * o.r[2] * depth;
      t.set(R() - 0.5, R() - 0.5, R() - 0.5).normalize();
      b.set(R() - 0.5, R() - 0.5, R() - 0.5).cross(t).normalize();
      const sz = leaf * (0.6 + R() * 0.8);
      const shade = ((py - minY) / (maxY - minY)) * 0.45 + ((depth - 0.62) / 0.42) * 0.35 + R() * 0.3;
      c.copy(cd).lerp(cl, Math.min(1, shade));
      const quad: [number, number][] = [[-1, 0], [0, -0.45], [1, 0], [-1, 0], [1, 0], [0, 0.45]];
      for (const [x, y] of quad) {
        corner.copy(t).multiplyScalar(x * sz).addScaledVector(b, y * sz);
        pos.push(px + corner.x, py + corner.y, pz + corner.z);
        nor.push(n.x, n.y, n.z);
        col.push(c.r, c.g, c.b);
      }
    }
  }
  if (trunk) {
    const tc = new THREE.Color(trunk.color);
    const limb = (g: THREE.BufferGeometry) => {
      const f = g.toNonIndexed();
      pos.push(...(f.attributes.position.array as Float32Array));
      nor.push(...(f.attributes.normal.array as Float32Array));
      for (let i = 0; i < f.attributes.position.count; i++) col.push(tc.r, tc.g, tc.b);
    };
    limb(new THREE.CylinderGeometry(trunk.r * 0.6, trunk.r, trunk.h, 7).translate(0, trunk.h / 2, 0));
    for (const e of trunk.limbs ?? []) {
      const from = new THREE.Vector3(0, trunk.h * 0.85, 0), to = new THREE.Vector3(...e);
      const d = to.clone().sub(from);
      const g = new THREE.CylinderGeometry(trunk.r * 0.25, trunk.r * 0.5, d.length(), 5).translate(0, d.length() / 2, 0);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
      limb(g.translate(from.x, from.y, from.z));
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  return g;
}

function hedge(count: number) {
  const g = foliage({ blobs: [{ c: [0, 0.5, 0], r: [1, 1, 1], n: count }], leaf: 0.075, dark: "#26381d", light: "#6b8746", seed: 5 });
  // Push the sphere of leaves out to the faces of a clipped box.
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i += 6) {
    let cx = 0, cy = 0, cz = 0;
    for (let j = 0; j < 6; j++) { cx += p.getX(i + j) / 6; cy += p.getY(i + j) / 6; cz += p.getZ(i + j) / 6; }
    const dy = cy - 0.5, m = Math.max(Math.abs(cx), Math.abs(dy), Math.abs(cz)) || 1, k = 0.5 / m;
    for (let j = 0; j < 6; j++) p.setXYZ(i + j, p.getX(i + j) + cx * (k - 1), p.getY(i + j) + dy * (k - 1), p.getZ(i + j) + cz * (k - 1));
  }
  return g;
}

export function createGeometries(detail: number) {
  const g = new Map<string, THREE.BufferGeometry>();
  const n = (v: number) => Math.round(v * detail);
  g.set("box", new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0));
  g.set("cyl", new THREE.CylinderGeometry(0.5, 0.5, 1, 20).translate(0, 0.5, 0));
  g.set("cone", new THREE.CylinderGeometry(0.02, 0.5, 1, 24).translate(0, 0.5, 0));
  g.set("dome", new THREE.SphereGeometry(0.5, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 2, 1));
  g.set("ball", new THREE.SphereGeometry(0.5, 20, 14).translate(0, 0.5, 0));
  g.set("taper", new THREE.CylinderGeometry(0.5, 0.36, 1, 20).translate(0, 0.5, 0));
  g.set("shade", new THREE.CylinderGeometry(0.36, 0.5, 1, 24, 1, true).translate(0, 0.5, 0));
  g.set("ring", new THREE.TorusGeometry(0.5, 0.022, 8, 56).rotateX(Math.PI / 2));

  // Trees are one unit tall so the part system can scale them to any height.
  g.set("oak", foliage({
    blobs: [
      { c: [0, 0.68, 0], r: [0.3, 0.24, 0.3], n: n(900) },
      { c: [-0.27, 0.55, 0.06], r: [0.21, 0.16, 0.21], n: n(480) },
      { c: [0.26, 0.58, -0.05], r: [0.22, 0.17, 0.22], n: n(480) },
      { c: [0.05, 0.54, 0.27], r: [0.2, 0.14, 0.18], n: n(380) },
      { c: [-0.04, 0.6, -0.27], r: [0.2, 0.15, 0.18], n: n(380) },
      { c: [0.1, 0.86, 0.04], r: [0.17, 0.12, 0.17], n: n(300) },
    ],
    leaf: 0.024, dark: "#2c3b1c", light: "#8a9a4e", seed: 11,
    trunk: { r: 0.034, h: 0.5, color: "#5a4a3a", limbs: [[-0.24, 0.56, 0.05], [0.24, 0.58, -0.05], [0.03, 0.56, 0.22], [-0.03, 0.6, -0.22]] },
  }));
  g.set("olive", foliage({
    blobs: [
      { c: [0, 0.74, 0], r: [0.3, 0.2, 0.3], n: n(620) },
      { c: [-0.2, 0.62, 0.1], r: [0.18, 0.13, 0.18], n: n(280) },
      { c: [0.2, 0.64, -0.08], r: [0.19, 0.14, 0.19], n: n(280) },
    ],
    leaf: 0.026, dark: "#46533a", light: "#a5b08a", seed: 23,
    trunk: { r: 0.035, h: 0.5, color: "#6d6152", limbs: [[-0.16, 0.62, 0.08], [0.17, 0.64, -0.06]] },
  }));
  g.set("cypress", foliage({
    blobs: [
      { c: [0, 0.3, 0], r: [0.1, 0.26, 0.1], n: n(420) },
      { c: [0, 0.56, 0], r: [0.085, 0.28, 0.085], n: n(380) },
      { c: [0, 0.8, 0], r: [0.045, 0.2, 0.045], n: n(180) },
    ],
    leaf: 0.018, dark: "#1e2d1b", light: "#54703c", seed: 31,
    trunk: { r: 0.014, h: 0.2, color: "#5a4a3a" },
  }));
  g.set("shrub", foliage({
    blobs: [{ c: [0, 0.45, 0], r: [0.5, 0.5, 0.5], n: n(300) }],
    leaf: 0.07, dark: "#34472a", light: "#93a765", seed: 41,
  }));
  g.set("lavender", foliage({
    blobs: [{ c: [0, 0.3, 0], r: [0.5, 0.34, 0.5], n: n(120) }, { c: [0, 0.62, 0], r: [0.5, 0.3, 0.5], n: n(150) }],
    leaf: 0.06, dark: "#4c5a3c", light: "#a58fc0", seed: 43,
  }));
  g.set("hedge", hedge(n(520)));
  g.set("far", foliage({
    blobs: [
      { c: [0, 0.6, 0], r: [0.36, 0.34, 0.36], n: n(330) },
      { c: [0.2, 0.4, 0.1], r: [0.26, 0.24, 0.26], n: n(150) },
      { c: [-0.2, 0.46, -0.08], r: [0.24, 0.22, 0.24], n: n(130) },
    ],
    leaf: 0.052, dark: "#33422a", light: "#74834c", seed: 53,
    trunk: { r: 0.03, h: 0.35, color: "#4d4236" },
  }));

  /** Rounded box at true dimensions, so upholstery keeps even corner radii. */
  const rounded = (w: number, h: number, d: number, r: number) => {
    const key = `r${w},${h},${d},${r}`;
    if (!g.has(key)) g.set(key, new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)).translate(0, h / 2, 0));
    return key;
  };
  return { geos: g, rounded };
}
