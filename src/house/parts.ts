import * as THREE from "three";

type V3 = [number, number, number];
type Range = [number, number];

/**
 * Describes when and how a part enters the scene. Every value is a function of
 * scroll progress (0..1) only, so playing backwards is always exact.
 */
export type Anim = {
  in: Range;
  out?: Range;
  /** Offset the part travels in from. */
  from?: V3;
  /** Extra rotation that unwinds as the part arrives. */
  spin?: V3;
  /** Axis that grows from zero. Default is a quick overall scale-up. */
  grow?: "x" | "y" | "z" | "all";
  ease?: "out" | "inOut" | "back" | "land";
  /** Secondary travel, used for sliding doors. */
  slide?: { to: V3; open: Range; close?: Range };
};

export type PartOptions = {
  geo?: string;
  rot?: V3;
  color?: THREE.ColorRepresentation;
};

type Part = {
  pos: V3;
  size: V3;
  rot: V3;
  color: THREE.Color | null;
  anim: Anim | null;
  last: number;
};

type Batch = { geo: string; mat: string; parts: Part[]; mesh?: THREE.InstancedMesh };

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const ramp = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
export const smooth = (t: number) => t * t * (3 - 2 * t);

const EASE = {
  out: (t: number) => 1 - Math.pow(1 - t, 3),
  inOut: smooth,
  back: (t: number) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2),
  // Accelerates in, then settles: reads as weight being set down.
  land: (t: number) => (t < 0.8 ? Math.pow(t / 0.8, 1.7) * 1.012 : 1.012 - 0.012 * ((t - 0.8) / 0.2)),
};

/** Timing for item i of n inside [a, b], each taking `dur`. */
export function stagger(i: number, n: number, a: number, b: number, dur: number): Range {
  const start = a + (n > 1 ? ((b - a - dur) * i) / (n - 1) : 0);
  return [start, start + dur];
}

/** Natural colour of each material; a part's own colour replaces it. */
const BASE: Record<string, string> = {
  plaster: "#f1ece2", concrete: "#a8a399", stone: "#a3937c", timber: "#a8723f", floor: "#b58a5c",
  marble: "#efebe4", paver: "#c9c0b0", metal: "#26241f", brass: "#c6a46a", steel: "#80553d",
};

const NO_SHADOW = new Set(["glass", "lamp", "plan", "glow", "water"]);

export class PartSystem {
  private batches = new Map<string, Batch>();
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private e = new THREE.Euler();
  private p = new THREE.Vector3();
  private s = new THREE.Vector3();
  private off = new THREE.Vector3();

  constructor(
    private parent: THREE.Object3D,
    private geos: Map<string, THREE.BufferGeometry>,
    private mats: Record<string, THREE.Material>,
  ) {}

  /** `pos` is the centre of the part's base, `size` is width, height, depth. */
  add(mat: string, pos: V3, size: V3, anim: Anim | null = null, opt: PartOptions = {}) {
    const geo = opt.geo ?? "box";
    const key = `${geo}|${mat}`;
    let batch = this.batches.get(key);
    if (!batch) this.batches.set(key, (batch = { geo, mat, parts: [] }));
    batch.parts.push({
      pos,
      size,
      rot: opt.rot ?? [0, 0, 0],
      color: opt.color !== undefined ? new THREE.Color(opt.color) : null,
      anim,
      last: -1,
    });
  }

  build() {
    for (const b of this.batches.values()) {
      const geo = this.geos.get(b.geo);
      if (!geo) throw new Error(`Unknown geometry ${b.geo}`);
      const mesh = new THREE.InstancedMesh(geo, this.mats[b.mat], b.parts.length);
      mesh.frustumCulled = false;
      mesh.castShadow = !NO_SHADOW.has(b.mat);
      mesh.receiveShadow = !NO_SHADOW.has(b.mat);
      if (b.mat === "glass") mesh.renderOrder = 5;
      const base = new THREE.Color(BASE[b.mat] ?? "#ffffff");
      b.parts.forEach((part, i) => mesh.setColorAt(i, part.color ?? base));
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      b.mesh = mesh;
      this.parent.add(mesh);
    }
  }

  update(progress: number) {
    for (const b of this.batches.values()) {
      const mesh = b.mesh!;
      let dirty = false;
      let anyVisible = false;
      for (let i = 0; i < b.parts.length; i++) {
        const part = b.parts[i];
        const a = part.anim;
        let k = 1;
        let slide = 0;
        if (a) {
          k = ramp(progress, a.in[0], a.in[1]);
          if (a.out) k = Math.min(k, 1 - ramp(progress, a.out[0], a.out[1]));
          if (a.slide) {
            slide = ramp(progress, a.slide.open[0], a.slide.open[1]);
            if (a.slide.close) slide = Math.min(slide, 1 - ramp(progress, a.slide.close[0], a.slide.close[1]));
          }
        }
        if (k > 0) anyVisible = true;
        const stamp = k + slide * 2;
        if (stamp === part.last) continue;
        part.last = stamp;
        dirty = true;
        this.write(mesh, i, part, k, slide);
      }
      if (dirty) mesh.instanceMatrix.needsUpdate = true;
      mesh.visible = anyVisible;
    }
  }

  private write(mesh: THREE.InstancedMesh, i: number, part: Part, k: number, slide: number) {
    const { pos, size, rot, anim: a } = part;
    if (k <= 0) {
      this.m.makeScale(0, 0, 0);
      mesh.setMatrixAt(i, this.m);
      return;
    }
    const t = a ? EASE[a.ease ?? "out"](k) : 1;
    const r = 1 - t;
    this.e.set(rot[0] + (a?.spin?.[0] ?? 0) * r, rot[1] + (a?.spin?.[1] ?? 0) * r, rot[2] + (a?.spin?.[2] ?? 0) * r);
    this.q.setFromEuler(this.e);
    this.p.set(pos[0], pos[1], pos[2]);
    if (a?.from) this.p.add(this.off.set(a.from[0] * r, a.from[1] * r, a.from[2] * r));
    if (a?.slide && slide > 0) {
      const s = smooth(slide);
      this.p.add(this.off.set(a.slide.to[0] * s, a.slide.to[1] * s, a.slide.to[2] * s));
    }
    this.s.set(size[0], size[1], size[2]);
    const g = Math.max(t, 0.0001);
    if (a?.grow === "y") this.s.y *= g;
    else if (a?.grow === "x") this.s.x *= g;
    else if (a?.grow === "z") this.s.z *= g;
    else if (a?.grow === "all") this.s.multiplyScalar(g);
    else if (a) this.s.multiplyScalar(Math.min(1, 0.02 + k * 5));
    this.m.compose(this.p, this.q, this.s);
    mesh.setMatrixAt(i, this.m);
  }

  dispose() {
    for (const b of this.batches.values()) b.mesh?.dispose();
  }
}
