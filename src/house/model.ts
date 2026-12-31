import { stagger, type Anim, type PartSystem } from "./parts";
import { rng } from "./geometry";

/**
 * The house, in metres. +z faces the visitor, y is up, ground is 0.
 * Ground floor: living hall x -10..4, garage and entry x 4..10.
 * Upper floor: cantilevered volume x -5..10, bedroom x -5..1.5.
 */
export const FL = 0.3; // ground floor level
export const FU = 3.9; // upper floor level
export const POOL = { x0: -11, x1: -1, z0: 9, z1: 14 };

type V3 = [number, number, number];
type Range = [number, number];

export function buildHouse(P: PartSystem, crane: PartSystem, rounded: (w: number, h: number, d: number, r: number) => string) {
  site(P);
  foundation(P);
  structure(P);
  roof(P);
  envelope(P);
  landscape(P);
  living(P, rounded);
  kitchen(P, rounded);
  bedroom(P, rounded);
  finale(P, rounded);
  craneJib(crane);
}

/* ---------------------------------------------------------------- scene 1 */
function site(P: PartSystem) {
  // The architect's plan, drawn in gold across the empty field.
  const lines: [number, number, number, number][] = [
    [-10, 4, 4, 4], [4, 3, 10, 3], [10, 3, 10, -5], [10, -5, -10, -5], [-10, -5, -10, 4],
    [4, 4, 4, -5], [-10.9, -2.5, -10.9, 0.5], [-10.9, 0.5, -10, 0.5], [-10.9, -2.5, -10, -2.5],
    [-11, 9, -1, 9], [-1, 9, -1, 14], [-1, 14, -11, 14], [-11, 14, -11, 9],
    [5.5, 5.6, 5.5, 24], [10.8, 5.6, 10.8, 24], [-5, 5.6, 10, 5.6],
  ];
  lines.forEach(([x0, z0, x1, z1], i) => {
    const [a, b] = stagger(i, lines.length, 0.028, 0.098, 0.022);
    const alongX = z0 === z1;
    const len = Math.abs(alongX ? x1 - x0 : z1 - z0);
    P.add("plan", [(x0 + x1) / 2, 0.1, (z0 + z1) / 2], alongX ? [len, 0.05, 0.09] : [0.09, 0.05, len], {
      in: [a, b], out: [0.115 + i * 0.001, 0.14 + i * 0.001], grow: alongX ? "x" : "z", ease: "inOut",
    });
  });
  const stakes: [number, number][] = [[-10, 4], [4, 4], [10, 3], [10, -5], [-10, -5], [-11, 9], [-1, 9], [-1, 14], [-11, 14], [4, -5]];
  stakes.forEach(([x, z], i) => {
    P.add("timber", [x, 0, z], [0.09, 1.15, 0.09], { in: stagger(i, 10, 0.012, 0.06, 0.016), out: [0.12, 0.14], from: [0, 2.4, 0], ease: "land" });
    P.add("matte", [x + 0.17, 0.86, z], [0.3, 0.2, 0.015], { in: stagger(i, 10, 0.03, 0.07, 0.014), out: [0.12, 0.14], grow: "x" }, { color: "#c6a46a" });
  });
}

/* ---------------------------------------------------------------- scene 2 */
function foundation(P: PartSystem) {
  // Reinforcement laid in the excavation.
  for (let i = 0; i < 27; i++) {
    P.add("steel", [-10.1 + i * 0.777, -0.72, -0.4], [0.045, 0.045, 9.8], { in: stagger(i, 27, 0.136, 0.17, 0.012), from: [0, 1.6, -5] });
  }
  for (let i = 0; i < 13; i++) {
    P.add("steel", [0, -0.67, -5.1 + i * 0.78], [20.6, 0.045, 0.045], { in: stagger(i, 13, 0.142, 0.172, 0.012), from: [-6, 1.6, 0] });
  }
  // Strip footings pour upward out of the pit.
  const strips: [number, number, number, number][] = [
    [0, -5, 21, 0.7], [-3, 4, 15, 0.7], [7, 3, 6.4, 0.7], [-10, -0.5, 0.7, 9.4], [4, -0.5, 0.7, 9.4], [10, -1, 0.7, 8.4], [-3, -0.8, 13, 0.6],
  ];
  strips.forEach(([x, z, w, d], i) =>
    P.add("concrete", [x, -0.96, z], [w, 1.0, d], { in: stagger(i, 7, 0.158, 0.2, 0.018), grow: "y", ease: "inOut" }),
  );
  P.add("concrete", [-10.45, -0.96, -1], [1.3, 1.1, 3.5], { in: [0.18, 0.2], grow: "y" });
  // Column starter bars.
  for (const [x, z] of [[-10, 4], [-3, 4], [4, 4], [10, 3], [10, -5], [4, -5], [-3, -5], [-10, -5], [4.2, 5.3], [9.7, 5.3]])
    for (let k = 0; k < 4; k++)
      P.add("steel", [x + (k % 2 ? 0.09 : -0.09), 0, z + (k > 1 ? 0.09 : -0.09)], [0.035, 1.5, 0.035], { in: [0.2 + k * 0.002, 0.222 + k * 0.002], out: [0.3, 0.33], grow: "y" });
  // Slab poured in bays.
  for (let i = 0; i < 5; i++)
    P.add("concrete", [-8.24 + i * 4.12, -0.02, i < 3 ? -0.5 : -0.7], [4.1, 0.3, i < 3 ? 9.6 : 9.2], { in: stagger(i, 5, 0.2, 0.24, 0.018), grow: "z", ease: "inOut" });

  // Pool shell.
  const { x0, x1, z0, z1 } = POOL;
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
  P.add("matte", [cx, -1.48, cz], [w, 0.12, d], { in: [0.17, 0.195], grow: "x", ease: "inOut" }, { color: "#a9c9c6" });
  P.add("matte", [cx, -1.5, z0 - 0.1], [w + 0.4, 1.5, 0.22], { in: [0.185, 0.21], grow: "y" }, { color: "#b4d0cc" });
  P.add("matte", [cx, -1.5, z1 + 0.1], [w + 0.4, 1.5, 0.22], { in: [0.19, 0.215], grow: "y" }, { color: "#b4d0cc" });
  P.add("matte", [x0 - 0.1, -1.5, cz], [0.22, 1.5, d], { in: [0.195, 0.22], grow: "y" }, { color: "#b4d0cc" });
  P.add("matte", [x1 + 0.1, -1.5, cz], [0.22, 1.5, d], { in: [0.2, 0.225], grow: "y" }, { color: "#b4d0cc" });
  for (let i = 0; i < 4; i++) P.add("matte", [x1 - 0.35 - i * 0.4, -1.4, cz], [0.42, 1.12 - i * 0.28, 2.2], { in: [0.205, 0.225], grow: "y" }, { color: "#c2dad6" });

  // Materials delivered to site.
  const out: Range = [0.5, 0.53];
  for (let i = 0; i < 24; i++)
    P.add("timber", [13.6, 0.05 + Math.floor(i / 6) * 0.2, 7 + (i % 6) * 0.26], [4.2, 0.16, 0.22], { in: [0.125 + i * 0.001, 0.14 + i * 0.001], out, from: [0, 3, 0], ease: "land" });
  for (let i = 0; i < 36; i++)
    P.add("stone", [14 + (i % 4) * 0.56, 0.05 + Math.floor(i / 12) * 0.24, 10.6 + Math.floor((i % 12) / 4) * 0.4], [0.52, 0.22, 0.36], { in: [0.13 + i * 0.0008, 0.145 + i * 0.0008], out: [0.3 + i * 0.002, 0.31 + i * 0.002], from: [0, 3, 0], ease: "land" });
  for (let i = 0; i < 10; i++)
    P.add("steel", [-14.5 + (i % 5) * 0.12, 0.05 + Math.floor(i / 5) * 0.1, 2], [0.08, 0.08, 6], { in: [0.12, 0.135], out: [0.17, 0.18], from: [0, 2, 0], ease: "land" });

  // Tower crane mast.
  const cx0 = 14.5, cz0 = -8.5, crOut = (i: number): Range => [0.505 + (13 - i) * 0.0015, 0.52 + (13 - i) * 0.0015];
  P.add("concrete", [cx0, 0, cz0], [2.6, 0.5, 2.6], { in: [0.11, 0.125], out: [0.525, 0.54], grow: "y" });
  for (let i = 0; i < 13; i++) {
    const y = 0.5 + i * 1.3, a: Anim = { in: stagger(i, 13, 0.12, 0.165, 0.01), out: crOut(i), from: [0, 3, 0], ease: "land" };
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) P.add("crane", [cx0 + sx * 0.55, y, cz0 + sz * 0.55], [0.11, 1.3, 0.11], a);
    for (const s of [-1, 1]) {
      P.add("crane", [cx0, y, cz0 + s * 0.55], [1.1, 0.07, 0.07], a);
      P.add("crane", [cx0 + s * 0.55, y, cz0], [0.07, 0.07, 1.1], a);
      P.add("crane", [cx0 - 0.55 * s, y + 0.02, cz0 + s * 0.55], [0.055, 1.66, 0.055], a, { rot: [0, 0, -0.7 * s] });
      P.add("crane", [cx0 + s * 0.55, y + 0.02, cz0 - 0.55 * s], [0.055, 1.66, 0.055], a, { rot: [0.7 * s, 0, 0] });
    }
  }
}

/** Jib, in the crane's own rotating frame (origin at the slewing ring). */
function craneJib(C: PartSystem) {
  const a = (i: number): Anim => ({ in: [0.162 + i * 0.0012, 0.172 + i * 0.0012], out: [0.5, 0.515], grow: "all" });
  C.add("crane", [0, 0, 0], [1.5, 0.5, 1.5], a(0));
  C.add("matte", [0.9, 0.3, 0.8], [1.1, 1.4, 1], a(1), { color: "#f1ece2" });
  C.add("crane", [0, 0.5, 0], [0.3, 3.4, 0.3], a(2));
  for (let i = 0; i < 15; i++) {
    const x = -0.8 - i * 1.4;
    for (const s of [-1, 1]) {
      C.add("crane", [x - 0.7, 0.7, s * 0.4], [1.42, 0.09, 0.09], a(i));
      C.add("crane", [x - 0.7, 0.72, s * 0.2], [0.05, 1.05, 0.05], a(i), { rot: [s * -0.42, 0, i % 2 ? 0.75 : -0.75] });
    }
    C.add("crane", [x - 0.7, 1.6, 0], [1.42, 0.09, 0.09], a(i));
    C.add("crane", [x, 0.7, 0], [0.06, 0.06, 0.8], a(i));
  }
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) C.add("crane", [1.4 + i * 1.4, 0.7, s * 0.4], [1.42, 0.12, 0.12], a(i));
  C.add("concrete", [5.6, -0.4, 0], [1.3, 1.6, 1.1], a(5));
  C.add("metal", [-8, 2.55, 0], [16.2, 0.05, 0.05], a(8), { rot: [0, 0, 0.14] });
  C.add("metal", [3, 2.45, 0], [6.4, 0.05, 0.05], a(8), { rot: [0, 0, -0.42] });
  C.add("metal", [-14, -4.6, 0], [0.04, 5.4, 0.04], a(12));
  C.add("crane", [-14, -4.9, 0], [0.35, 0.4, 0.35], a(12));
}

/* ---------------------------------------------------------------- scene 3 */
function wall(P: PartSystem, pos: V3, size: V3, at: Range, mat = "plaster") {
  P.add(mat, pos, size, { in: at, grow: "y", ease: "inOut" });
}

function structure(P: PartSystem) {
  const H = 3.2;
  // Reinforcement cages rise first, then the walls climb around them.
  for (let i = 0; i < 28; i++) P.add("steel", [-9.8 + i * 0.73, FL, -5], [0.04, H, 0.04], { in: stagger(i, 28, 0.236, 0.27, 0.014), grow: "y" });
  for (let i = 0; i < 12; i++) for (const x of [-10, 4, 10]) P.add("steel", [x, FL, -4.6 + i * 0.72], [0.04, H, 0.04], { in: stagger(i, 12, 0.24, 0.272, 0.014), grow: "y" });
  for (let i = 0; i < 5; i++) wall(P, [-8 + i * 4, FL, -5], [4.01, H, 0.3], stagger(i, 5, 0.256, 0.31, 0.03));
  wall(P, [-10, FL, -0.5], [0.3, H, 9.3], [0.262, 0.3]);
  wall(P, [4, FL, -0.5], [0.3, H, 9.3], [0.272, 0.312]);
  wall(P, [10, FL, -1], [0.3, H, 8.3], [0.28, 0.32]);

  // Steel columns under the cantilever.
  for (const x of [4.2, 9.7]) P.add("metal", [x, 0.1, 5.3], [0.2, 3.4, 0.2], { in: [0.29, 0.322], grow: "y" });

  // Front stone wall laid block by block, leaving the door and garage openings.
  const blocks: V3[] = [];
  for (let r = 0; r < 16; r++)
    for (let c = 0; c < 13; c++) {
      const x = 4.44 + c * 0.5 + (r % 2 ? -0.12 : 0.12), y = FL + r * 0.2;
      if (x > 10.1 || (y < 2.69 && ((x > 4.55 && x < 6.0) || (x > 6.55 && x < 9.75)))) continue;
      blocks.push([x, y, 3]);
    }
  const R = rng(3);
  blocks.forEach((b, i) => P.add("stone", b, [0.49, 0.19, 0.34 + R() * 0.07], { in: stagger(i, blocks.length, 0.29, 0.365, 0.012), from: [0, 1.6, 1.4], spin: [0.4, 0.5, 0], ease: "land" }));

  // Chimney tower, also in stone.
  let n = 0;
  for (let r = 0; r < 41; r++) {
    const y = 0.02 + r * 0.2, at = stagger(r, 41, 0.285, 0.44, 0.012);
    for (let k = 0; k < 6; k++) P.add("stone", [-10.92 + R() * 0.03, y, -2.45 + k * 0.58 + (r % 2 ? 0.12 : -0.12)], [0.3, 0.19, 0.56], { in: at, from: [-1.2, 1.4, 0], spin: [0, 0.5, 0.3], ease: "land" });
    for (const z of [-2.55, 0.65]) for (let k = 0; k < 2; k++) P.add("stone", [-10.6 + k * 0.42, y, z], [0.41, 0.19, 0.3], { in: at, from: [0, 1.4, z > 0 ? 1.2 : -1.2], ease: "land" });
    n++;
  }
  P.add("plaster", [-10.45, 0.02 + n * 0.2, -0.95], [1.3, 0.14, 3.7], { in: [0.445, 0.46], from: [0, 4, 0], ease: "land" });

  // Intermediate slab craned in as panels.
  for (let i = 0; i < 6; i++)
    P.add("plaster", [-4.05 + i * 2.62, 3.5, 0.2], [2.6, 0.4, 11.2], { in: stagger(i, 6, 0.322, 0.362, 0.018), from: [0, 9, 0], spin: [0, 0.25, 0], ease: "land" });

  // Upper floor walls.
  const U = 3.0;
  for (let i = 0; i < 4; i++) wall(P, [-3.1 + i * 3.75, FU, -5], [3.76, U, 0.3], stagger(i, 4, 0.36, 0.395, 0.022));
  wall(P, [-5, FU, 0.2], [0.3, U, 10.8], [0.366, 0.398]);
  wall(P, [10, FU, 0.2], [0.3, U, 10.8], [0.372, 0.404]);
  wall(P, [1.5, FU, -0.4], [0.2, U, 9.2], [0.378, 0.406]);
  wall(P, [-1.75, FU, -2], [6.4, U, 0.2], [0.382, 0.408]);
  P.add("glow", [5.75, FU + 0.05, 1.4], [8.2, 2.85, 0.05], { in: [0.39, 0.41], grow: "y" });

  // Window frames.
  const fr = (x: number, y: number, z: number, h: number, i: number) =>
    P.add("metal", [x, y, z], [0.07, h, 0.13], { in: [0.375 + i * 0.002, 0.4 + i * 0.002], from: [0, 0, 3], grow: "y" });
  for (let i = 0; i < 8; i++) fr(-9.95 + i * 1.985, FL, 4, 3.2, i);
  P.add("metal", [-3, FL + 3.1, 4], [14, 0.1, 0.13], { in: [0.39, 0.412], grow: "x" });
  P.add("metal", [-3, FL - 0.02, 4], [14, 0.06, 0.16], { in: [0.385, 0.408], grow: "x" });
  for (let i = 0; i < 4; i++) fr(-4.8 + i * 2.06, FU, 4.2, 3, i + 4);
  for (let i = 0; i < 5; i++) fr(1.7 + i * 2.03, FU, 4.2, 3, i + 7);
  P.add("metal", [2.5, FU + 2.9, 4.2], [14.8, 0.1, 0.13], { in: [0.4, 0.42], grow: "x" });

  // Scaffolding, there and gone.
  const sOut: Range = [0.512, 0.538];
  for (let i = 0; i < 9; i++) {
    const x = -11 + i * 2.75;
    for (const z of [6.3, 7.3])
      for (let l = 0; l < 3; l++)
        P.add("metal", [x, l * 2.4, z], [0.06, 2.4, 0.06], { in: [0.262 + l * 0.045 + i * 0.002, 0.28 + l * 0.045 + i * 0.002], out: sOut, grow: "y" });
    if (i < 8)
      for (let l = 0; l < 3; l++) {
        const a: Anim = { in: [0.275 + l * 0.045 + i * 0.002, 0.29 + l * 0.045 + i * 0.002], out: sOut, grow: "x" };
        P.add("timber", [x + 1.37, 2.2 + l * 2.4, 6.8], [2.7, 0.05, 0.95], a, { color: "#c9a577" });
        P.add("metal", [x + 1.37, 3.2 + l * 2.4, 7.3], [2.75, 0.045, 0.045], a);
        P.add("metal", [x + 1.37, 2.15 + l * 2.4, 6.3], [2.75, 0.045, 0.045], a);
      }
  }
}

/* ---------------------------------------------------------------- scene 4 */
function roof(P: PartSystem) {
  for (let i = 0; i < 13; i++) P.add("steel", [-5.2 + i * 1.29, 6.9, 0.3], [0.14, 0.24, 11.6], { in: stagger(i, 13, 0.42, 0.455, 0.013), from: [0, 6, -3], ease: "land" });
  for (const z of [-4.6, 0.3, 5.4]) P.add("steel", [2.5, 6.86, z], [15.8, 0.12, 0.16], { in: [0.445, 0.46], grow: "x" });
  let n = 0;
  for (let c = 0; c < 8; c++)
    for (let r = 0; r < 4; r++) {
      const s = ((c * 7 + r * 3) % 5) - 2;
      P.add("timber", [-4.79 + c * 2.083, 7.14, -4.35 + r * 3.1], [2.07, 0.12, 3.08], { in: stagger(n++, 32, 0.45, 0.492, 0.016), from: [s * 1.2, 8 + (n % 3) * 1.5, s], spin: [0.5 * (s || 1), 0.7, 0.4], ease: "land" });
    }
  // Fascia closes from all four sides, then the crisp white roof plane.
  P.add("plaster", [2.5, 6.84, 6.5], [16.9, 0.52, 0.16], { in: [0.482, 0.505], from: [0, 0, 7] });
  P.add("plaster", [2.5, 6.84, -5.95], [16.9, 0.52, 0.16], { in: [0.484, 0.507], from: [0, 0, -7] });
  P.add("plaster", [-5.9, 6.84, 0.28], [0.16, 0.52, 12.4], { in: [0.486, 0.509], from: [-7, 0, 0] });
  P.add("plaster", [10.9, 6.84, 0.28], [0.16, 0.52, 12.4], { in: [0.488, 0.511], from: [7, 0, 0] });
  P.add("matte", [2.5, 7.24, 0.28], [16.7, 0.08, 12.3], { in: [0.5, 0.52], grow: "x", ease: "inOut" }, { color: "#cfc7b9" });
  P.add("timber", [2.5, 6.8, 5.35], [16.6, 0.05, 2.2], { in: [0.508, 0.53], grow: "x" }, { rot: [0, 0, 0] });
  for (let i = 0; i < 10; i++) P.add("metal", [1.2 + (i % 5) * 1.75, 7.45, -3.2 + Math.floor(i / 5) * 2.3], [1.65, 0.05, 1.9], { in: stagger(i, 10, 0.515, 0.545, 0.012), from: [0, 4, 0], ease: "land" }, { rot: [0.2, 0, 0], color: "#4a5a78" });

  // Lower roof and terrace over the living hall.
  P.add("plaster", [-7.9, 3.5, -0.3], [5.6, 0.42, 10.6], { in: [0.428, 0.452], from: [0, 7, 0], ease: "land" });
  P.add("paver", [-7.75, 3.92, -0.3], [5.2, 0.05, 10.2], { in: [0.5, 0.52], grow: "z" }, { color: "#b7ab98" });
}

function envelope(P: PartSystem) {
  // Timber cladding over the cantilever's side walls and front return.
  for (let i = 0; i < 9; i++) P.add("timber", [-5.18, FU - 0.38, -4.6 + i * 1.2], [0.05, 3.36, 1.19], { in: stagger(i, 9, 0.505, 0.54, 0.016), from: [-2.5, 0, 0] });
  for (let i = 0; i < 9; i++) P.add("timber", [10.18, FU - 0.38, -4.6 + i * 1.2], [0.05, 3.36, 1.19], { in: stagger(i, 9, 0.505, 0.54, 0.016), from: [2.5, 0, 0] });
  P.add("timber", [2.5, 3.46, 5.0], [14.6, 0.04, 1.9], { in: [0.512, 0.535], grow: "x" });

  // Vertical fins screen the right of the upper floor.
  for (let i = 0; i < 31; i++) P.add("timber", [1.75 + i * 0.27, FU, 5.05], [0.07, 2.95, 0.24], { in: stagger(i, 31, 0.515, 0.553, 0.012), from: [0, -1.5, 2], grow: "y" }, { color: "#b07a45" });

  // Glass. The centre panes are doors that part as the camera arrives.
  const ground = [-8.96, -6.97, -4.99, -3.0, -1.02, 0.97, 2.95];
  ground.forEach((x, i) => {
    const slide = i === 3 ? { to: [-1.95, 0, -0.09] as V3 } : i === 4 ? { to: [1.95, 0, -0.09] as V3 } : null;
    const anim: Anim = { in: stagger(i, 7, 0.52, 0.556, 0.016), from: [0, 0, 3.2] };
    if (slide) anim.slide = { ...slide, open: [0.578, 0.602], close: [0.772, 0.8] };
    P.add("glass", [x, FL + 0.03, 4], [1.93, 3.06, 0.04], anim);
    if (slide) for (const s of [-1, 1]) P.add("metal", [x + s * 0.95, FL + 0.03, 4], [0.05, 3.06, 0.07], { ...anim });
  });
  [-3.77, -1.71, 0.35].forEach((x, i) => {
    const anim: Anim = { in: stagger(i, 3, 0.53, 0.558, 0.016), from: [0, 0, 3.2] };
    if (i === 1) anim.slide = { to: [-2.0, 0, -0.09], open: [0.745, 0.768], close: [0.835, 0.855] };
    P.add("glass", [x, FU + 0.02, 4.2], [2.0, 2.88, 0.04], anim);
  });
  for (let i = 0; i < 4; i++) P.add("glass", [2.71 + i * 2.03, FU + 0.02, 4.2], [1.97, 2.88, 0.04], { in: stagger(i, 4, 0.532, 0.56, 0.014), from: [0, 0, 3.2] });

  // Balustrades.
  for (let i = 0; i < 6; i++) P.add("glass", [-3.85 + i * 2.55, FU, 5.68], [2.5, 1.02, 0.03], { in: stagger(i, 6, 0.54, 0.565, 0.012), grow: "y" });
  P.add("metal", [2.5, FU + 1.02, 5.68], [15.2, 0.04, 0.06], { in: [0.55, 0.57], grow: "x" });
  for (let i = 0; i < 2; i++) P.add("glass", [-9.25 + i * 2.65, FU + 0.02, 4.85], [2.6, 1.0, 0.03], { in: [0.545, 0.565], grow: "y" });
  P.add("metal", [-7.95, FU + 1.02, 4.85], [5.3, 0.04, 0.06], { in: [0.552, 0.57], grow: "x" });
  for (let i = 0; i < 2; i++) P.add("glass", [-10.55, FU + 0.02, 2.9 - i * 6.4], [0.03, 1.0, 3.6], { in: [0.548, 0.568], grow: "y" });

  // Entrance and garage.
  P.add("timber", [5.27, FL, 2.98], [1.35, 2.42, 0.09], { in: [0.53, 0.555], from: [0, 0, 2.5] }, { color: "#8a5429" });
  P.add("brass", [5.75, FL + 0.7, 3.06], [0.04, 1.1, 0.05], { in: [0.548, 0.56], grow: "y" });
  for (let i = 0; i < 12; i++) P.add("metal", [8.15, FL + i * 0.2, 2.98], [3.2, 0.19, 0.07], { in: stagger(i, 12, 0.525, 0.555, 0.01), from: [0, 1.5, 0] }, { color: "#6d665b" });
  P.add("plaster", [7.25, 2.68, 3.35], [6.2, 0.1, 0.9], { in: [0.53, 0.55], from: [0, 0, 2] });
}

function landscape(P: PartSystem) {
  const R = rng(9);
  // Terrace paving spreads outward from the living room doors.
  for (let x = 0; x < 12; x++)
    for (let z = 0; z < 4; z++) {
      const px = -10.9 + x * 1.22, d = Math.hypot(px + 2, z * 1.2);
      const a = 0.525 + d * 0.0024;
      P.add("paver", [px, 0, 4.72 + z * 1.2], [1.2, 0.17, 1.18], { in: [a, a + 0.012], from: [0, 0.9, 0], spin: [0.3, 0, 0.2] });
    }
  const { x0, x1, z0, z1 } = POOL;
  P.add("paver", [(x0 + x1) / 2, 0, z0 - 0.1], [x1 - x0 + 1.4, 0.19, 0.5], { in: [0.53, 0.555], grow: "x" }, { color: "#e4dccd" });
  P.add("paver", [(x0 + x1) / 2, 0, z1 + 0.35], [x1 - x0 + 1.4, 0.19, 0.7], { in: [0.535, 0.56], grow: "x" }, { color: "#e4dccd" });
  P.add("paver", [x0 - 0.35, 0, (z0 + z1) / 2], [0.7, 0.19, z1 - z0], { in: [0.54, 0.562], grow: "z" }, { color: "#e4dccd" });
  P.add("paver", [x1 + 0.35, 0, (z0 + z1) / 2], [0.7, 0.19, z1 - z0], { in: [0.54, 0.562], grow: "z" }, { color: "#e4dccd" });
  // Driveway.
  for (let z = 0; z < 20; z++)
    for (let x = 0; x < 3; x++) {
      const a = 0.532 + z * 0.0016 + x * 0.001;
      P.add("paver", [6.4 + x * 1.78, -0.04, 6.1 + z * 1.02], [1.7, 0.12, 0.96], { in: [a, a + 0.012], from: [0, 0.8, 0] }, { color: "#a9a194" });
    }
  // Stepping stones across the lawn.
  for (let i = 0; i < 9; i++) P.add("paver", [0.9 + Math.sin(i * 0.5) * 0.5 + 0.4, -0.02, 10.2 + i * 1.15], [1.3, 0.08, 0.8], { in: [0.55 + i * 0.002, 0.562 + i * 0.002], from: [0, 0.8, 0] });

  const plant = (geo: string, x: number, z: number, h: number, w: number, at: number) =>
    P.add("leaf", [x, 0, z], [w, h, w], { in: [at, at + 0.035], grow: "all", ease: "back" }, { geo, rot: [0, R() * 6.28, 0], color: [0.92 + R() * 0.16, 0.92 + R() * 0.16, 0.92].reduce((c, v) => (c << 8) | Math.min(255, Math.round(v * 236)), 0) });
  for (let i = 0; i < 12; i++) plant("cypress", -15 + i * 2.6 + R(), -9.2 - R() * 1.6, 6.8 + R() * 2.4, 7.5, 0.52 + i * 0.0025);
  plant("olive", -14.6, 5.2, 5.2, 5.6, 0.535);
  plant("olive", 3.4, 11.6, 4.0, 4.4, 0.54);
  plant("oak", 16.8, 3.2, 8.4, 9.5, 0.53);
  plant("olive", 14.2, 13.2, 4.8, 5.4, 0.545);
  plant("oak", -19.5, 9.5, 7.6, 8.6, 0.532);
  for (let i = 0; i < 15; i++) P.add("leaf", [-13.6, 0, -5 + i * 1.02], [0.95, 1.25, 1.06], { in: [0.54 + i * 0.0015, 0.565 + i * 0.0015], grow: "y" }, { geo: "hedge" });
  for (let i = 0; i < 17; i++) P.add("leaf", [12.6, 0, 5.2 + i * 1.02], [0.8, 0.85, 1.06], { in: [0.542 + i * 0.0012, 0.565 + i * 0.0012], grow: "y" }, { geo: "hedge" });
  for (let i = 0; i < 14; i++) plant(i % 3 ? "lavender" : "shrub", 4.7 + (R() - 0.5) * 0.7, 6.3 + i * 0.95, 0.75, 1.0, 0.552 + i * 0.001);
  for (let i = 0; i < 13; i++) plant(i % 4 ? "lavender" : "shrub", -12.35 + (R() - 0.5) * 0.3, 5 + i * 0.85, 0.7, 0.95, 0.552 + i * 0.001);
  for (let i = 0; i < 10; i++) plant(i % 3 ? "lavender" : "shrub", -10.6 + i * 1.05, 15.7 + R() * 0.4, 0.62, 1.05, 0.555 + i * 0.001);
  // Entrance planters.
  for (const x of [4.15, 6.3]) {
    P.add("metal", [x, 0.1, 3.75], [0.62, 0.62, 0.62], { in: [0.55, 0.565], from: [0, 1, 0] });
    P.add("leaf", [x, 0.68, 3.75], [0.95, 1.0, 0.95], { in: [0.555, 0.575], grow: "all" }, { geo: "shrub" });
  }
}

/* ---------------------------------------------------------------- scene 5 */
type Rounded = (w: number, h: number, d: number, r: number) => string;

function drop(at: number, y = 1.5): Anim {
  return { in: [at, at + 0.02], from: [0, y, 0], ease: "land" };
}

function living(P: PartSystem, rounded: Rounded) {
  // Floorboards run in a wave from the doors to the back wall.
  for (let r = 0; r < 40; r++)
    for (let c = 0; c < 7; c++) {
      const x = -8.86 + c * 1.98 + [0, -0.12, 0.1][r % 3], z = 3.76 - r * 0.214;
      const a = 0.572 + r * 0.00085 + ((c * 5 + r * 3) % 7) * 0.0012;
      P.add("floor", [x, FL - 0.015, z], [1.97, 0.03, 0.21], { in: [a, a + 0.01], from: [0, 0.7, 0.4], spin: [0.5, 0, 0] });
    }
  // Ceiling plane with recessed light lines.
  P.add("matte", [-3, 3.44, -0.5], [13.7, 0.05, 9], { in: [0.572, 0.59], grow: "x" }, { color: "#efe9df" });
  for (const z of [-3.2, 1.7]) P.add("lamp", [-3, 3.42, z], [12.4, 0.025, 0.05], { in: [0.588, 0.61], grow: "x" });

  // Panelled back wall with art, and the stone hearth on the chimney side.
  for (let i = 0; i < 5; i++) P.add("timber", [-9.25 + i * 1.1, FL, -4.82], [1.09, 3.12, 0.05], { in: stagger(i, 5, 0.595, 0.625, 0.014), from: [0, 0, 1.5] }, { color: "#8f5f36" });
  P.add("matte", [-6.9, 1.5, -4.77], [2.5, 1.45, 0.06], { in: [0.63, 0.645], from: [0, 0.5, 0.4] }, { color: "#ece4d4" });
  P.add("matte", [-7.35, 1.72, -4.73], [0.95, 0.95, 0.02], { in: [0.636, 0.65], grow: "all" }, { color: "#b4623a", geo: "ball" });
  P.add("matte", [-6.4, 1.62, -4.73], [0.62, 1.18, 0.02], { in: [0.638, 0.652], grow: "y" }, { color: "#2d3a3c" });
  P.add("matte", [-6.05, 1.62, -4.725], [0.5, 0.5, 0.02], { in: [0.64, 0.654], grow: "all" }, { color: "#c6a46a", geo: "ball" });

  P.add("stone", [-9.7, FL, -0.95], [0.32, 3.12, 3.2], { in: [0.6, 0.625], grow: "y" }, { color: "#b3a48e" });
  P.add("metal", [-9.53, FL + 0.55, -0.95], [0.04, 0.6, 1.7], { in: [0.62, 0.632], grow: "z" }, { color: "#5a5650" });
  P.add("lamp", [-9.5, FL + 0.6, -0.95], [0.03, 0.14, 1.4], { in: [0.628, 0.638], grow: "z" });
  P.add("marble", [-9.45, FL + 0.32, -0.95], [0.34, 0.1, 2.9], { in: [0.618, 0.632], from: [1, 0, 0] });

  // Rug and sofa group.
  P.add("fabric", [-6.7, FL + 0.015, -1.4], [4.9, 0.03, 3.9], { in: [0.615, 0.634], grow: "x", ease: "inOut" }, { color: "#ddd3c1" });
  P.add("fabric", [-6.7, FL + 0.02, -1.4], [4.5, 0.032, 3.5], { in: [0.62, 0.638], grow: "x", ease: "inOut" }, { color: "#cfc3ad" });
  const cream = "#eee7da";
  const s = (w: number, h: number, d: number, r: number, x: number, y: number, z: number, at: number, color = cream, rot: V3 = [0, 0, 0]) =>
    P.add("fabric", [x, FL + y, z], [1, 1, 1], drop(at), { geo: rounded(w, h, d, r), color, rot });
  s(3.8, 0.3, 1.05, 0.08, -6.7, 0.12, -3.3, 0.632);
  s(3.8, 0.62, 0.28, 0.1, -6.7, 0.2, -3.78, 0.636);
  s(0.28, 0.5, 1.1, 0.1, -8.6, 0.12, -3.3, 0.638);
  s(1.15, 0.3, 1.35, 0.08, -5.37, 0.12, -2.2, 0.64);
  for (let i = 0; i < 3; i++) s(1.16, 0.2, 0.92, 0.08, -7.82 + i * 1.18, 0.4, -3.2, 0.643 + i * 0.002);
  s(1.13, 0.2, 1.3, 0.08, -5.37, 0.4, -2.15, 0.648);
  for (let i = 0; i < 3; i++) s(1.12, 0.46, 0.22, 0.1, -7.82 + i * 1.2, 0.56, -3.58, 0.65 + i * 0.002, cream, [-0.16, 0, 0]);
  s(0.5, 0.46, 0.16, 0.08, -8.15, 0.58, -3.32, 0.656, "#b4623a", [-0.25, 0.3, 0]);
  s(0.5, 0.46, 0.16, 0.08, -5.5, 0.58, -3.32, 0.658, "#8b8a6c", [-0.25, -0.25, 0]);
  s(0.62, 0.32, 0.14, 0.07, -6.6, 0.58, -3.28, 0.66, "#c6a46a", [-0.25, 0, 0]);
  // Armchairs by the hearth.
  for (const [x, z, ry] of [[-8.5, 0.25, 2.55], [-6.5, 0.75, 3.35]] as V3[]) {
    const c = Math.cos(ry), sn = Math.sin(ry);
    const at = (dx: number, dy: number, dz: number): V3 => [x + dx * c + dz * sn, FL + dy, z - dx * sn + dz * c];
    const chair = (w: number, h: number, d: number, dx: number, dy: number, dz: number, t: number) =>
      P.add("fabric", at(dx, dy, dz), [1, 1, 1], drop(t), { geo: rounded(w, h, d, 0.09), color: "#a4643b", rot: [0, ry, 0] });
    chair(0.82, 0.24, 0.8, 0, 0.22, 0, 0.644);
    chair(0.82, 0.62, 0.2, 0, 0.3, -0.36, 0.648);
    chair(0.16, 0.42, 0.8, -0.42, 0.18, 0, 0.65);
    chair(0.16, 0.42, 0.8, 0.42, 0.18, 0, 0.652);
    P.add("brass", at(0, 0, 0), [0.6, 0.2, 0.6], drop(0.642), { geo: "cyl", color: "#b9b0a0" });
  }
  P.add("marble", [-7.0, FL + 0.32, -1.45], [1.25, 0.08, 1.25], drop(0.652), { geo: "cyl" });
  P.add("timber", [-7.0, FL + 0.03, -1.45], [0.7, 0.3, 0.7], drop(0.648), { geo: "cyl", color: "#6d4526" });
  P.add("matte", [-6.25, FL + 0.03, -0.85], [0.62, 0.42, 0.62], drop(0.656), { geo: "cyl", color: "#3a352d" });
  P.add("matte", [-7.15, FL + 0.4, -1.4], [0.4, 0.05, 0.3], drop(0.664, 0.6), { color: "#7a3f24", rot: [0, 0.4, 0] });
  P.add("matte", [-7.13, FL + 0.45, -1.4], [0.34, 0.04, 0.26], drop(0.666, 0.6), { color: "#ded5c4", rot: [0, 0.2, 0] });
  P.add("matte", [-6.72, FL + 0.4, -1.55], [0.2, 0.3, 0.2], drop(0.668, 0.6), { geo: "taper", color: "#d9cdb8" });
  P.add("leaf", [-6.72, FL + 0.6, -1.55], [0.42, 0.5, 0.42], { in: [0.67, 0.685], grow: "all", ease: "back" }, { geo: "shrub" });
  // Ring chandelier.
  for (const [d, y, t] of [[1.7, 2.35, 0.66], [1.15, 2.62, 0.664]]) {
    P.add("lamp", [-6.9, FL + y, -1.4], [d, d, d], { in: [t, t + 0.02], from: [0, 1.2, 0], grow: "all" }, { geo: "ring" });
    P.add("metal", [-6.9, FL + y, -1.4], [0.012, 3.1 - y, 0.012], { in: [t, t + 0.02], grow: "y" });
  }
  // Floor lamp and indoor olive.
  P.add("brass", [-9.05, FL, -3.9], [0.035, 1.6, 0.035], drop(0.658));
  P.add("lamp", [-9.05, FL + 1.5, -3.9], [0.46, 0.36, 0.46], drop(0.662), { geo: "shade" });
  P.add("matte", [-4.3, FL, -4.2], [0.62, 0.55, 0.62], drop(0.654), { geo: "taper", color: "#cfc3b0" });
  P.add("leaf", [-4.3, FL + 0.45, -4.2], [2.3, 2.3, 2.3], { in: [0.662, 0.688], grow: "all", ease: "back" }, { geo: "olive" });
}

function kitchen(P: PartSystem, rounded: Rounded) {
  // Cabinet run along the back wall.
  for (let i = 0; i < 6; i++) {
    const x = -2.95 + i * 0.86;
    P.add("timber", [x, FL + 0.08, -4.5], [0.84, 0.82, 0.62], { in: stagger(i, 6, 0.64, 0.672, 0.014), from: [0, 1.4, 0.8], ease: "land" }, { color: "#97693d" });
    P.add("matte", [x, FL + 1.95, -4.64], [0.84, 0.95, 0.38], { in: stagger(i, 6, 0.655, 0.685, 0.014), from: [0, 1.4, 0.8], ease: "land" }, { color: "#e9e2d5" });
    P.add("brass", [x + 0.32, FL + 0.72, -4.17], [0.02, 0.14, 0.02], { in: [0.676, 0.684], grow: "y" });
  }
  P.add("marble", [-0.8, FL + 0.9, -4.49], [5.2, 0.05, 0.66], { in: [0.668, 0.684], grow: "x" });
  P.add("marble", [-0.8, FL + 0.95, -4.82], [5.2, 1.0, 0.03], { in: [0.672, 0.69], grow: "y" });
  P.add("lamp", [-0.8, FL + 1.92, -4.62], [5.0, 0.02, 0.05], { in: [0.684, 0.695], grow: "x" });
  for (let i = 0; i < 2; i++) P.add("timber", [2.35 + i * 0.95, FL, -4.5], [0.94, 2.9, 0.66], { in: [0.65 + i * 0.006, 0.668 + i * 0.006], from: [0, 0, 2.2] }, { color: "#6f4a2a" });
  P.add("metal", [2.35, FL + 1.0, -4.15], [0.62, 1.15, 0.03], { in: [0.68, 0.69], grow: "y" });
  // Marble waterfall island.
  P.add("timber", [-0.7, FL, -2.35], [2.9, 0.88, 0.8], { in: [0.66, 0.678], from: [0, 1.6, 0], ease: "land" }, { color: "#6f4a2a" });
  P.add("marble", [-0.7, FL + 0.88, -2.25], [3.2, 0.08, 1.15], { in: [0.67, 0.688], from: [0, 1.4, 0], ease: "land" });
  for (const s of [-1, 1]) P.add("marble", [-0.7 + s * 1.56, FL, -2.25], [0.08, 0.88, 1.15], { in: [0.672, 0.688], grow: "y" });
  P.add("brass", [-0.2, FL + 0.96, -2.55], [0.035, 0.36, 0.035], drop(0.69, 0.5));
  P.add("brass", [-0.2, FL + 1.3, -2.44], [0.035, 0.035, 0.26], drop(0.692, 0.5));
  P.add("matte", [-1.3, FL + 0.96, -2.3], [0.44, 0.12, 0.44], drop(0.694, 0.5), { geo: "taper", color: "#3a352d" });
  for (let i = 0; i < 4; i++) P.add("matte", [-1.38 + (i % 2) * 0.16, FL + 1.03, -2.36 + Math.floor(i / 2) * 0.13], [0.12, 0.12, 0.12], drop(0.697, 0.5), { geo: "ball", color: "#c98a3c" });
  for (let i = 0; i < 4; i++) {
    const x = -1.75 + i * 0.7, t = 0.684 + i * 0.003;
    P.add("fabric", [x, FL + 0.64, -1.42], [1, 1, 1], drop(t), { geo: rounded(0.44, 0.1, 0.42, 0.045), color: "#a4643b" });
    P.add("fabric", [x, FL + 0.72, -1.22], [1, 1, 1], drop(t), { geo: rounded(0.44, 0.24, 0.06, 0.028), color: "#a4643b" });
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) P.add("metal", [x + a * 0.17, FL, -1.42 + b * 0.16], [0.028, 0.65, 0.028], drop(t));
  }
  for (let i = 0; i < 3; i++) {
    const x = -1.7 + i, a: Anim = { in: [0.688 + i * 0.003, 0.704 + i * 0.003], from: [0, 1.2, 0] };
    P.add("metal", [x, FL + 1.98, -2.25], [0.012, 1.14, 0.012], a);
    P.add("metal", [x, FL + 1.78, -2.25], [0.36, 0.22, 0.36], a, { geo: "dome" });
    P.add("lamp", [x, FL + 1.72, -2.25], [0.13, 0.13, 0.13], a, { geo: "ball" });
  }

  // Dining table for eight.
  const cx = 1.75, cz = 1.25;
  P.add("timber", [cx, FL + 0.72, cz], [3.1, 0.07, 1.08], drop(0.664), { color: "#7d5331" });
  for (const s of [-1, 1]) P.add("metal", [cx + s * 1.05, FL, cz], [0.1, 0.72, 0.8], drop(0.662));
  P.add("fabric", [cx, FL + 0.012, cz], [4.0, 0.02, 2.5], { in: [0.652, 0.668], grow: "x" }, { color: "#bcae97" });
  for (let i = 0; i < 6; i++) {
    const s = i < 3 ? 1 : -1, x = cx - 1 + (i % 3), z = cz + s * 0.82, t = 0.672 + i * 0.003;
    P.add("fabric", [x, FL + 0.42, z], [1, 1, 1], drop(t), { geo: rounded(0.52, 0.09, 0.5, 0.04), color: cream });
    P.add("fabric", [x, FL + 0.5, z + s * 0.24], [1, 1, 1], drop(t), { geo: rounded(0.52, 0.42, 0.07, 0.034), color: cream, rot: [s * 0.1, 0, 0] });
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) P.add("timber", [x + a * 0.21, FL, z + b * 0.2], [0.035, 0.43, 0.035], drop(t), { color: "#6f4a2a" });
    P.add("matte", [x, FL + 0.79, cz + s * 0.34], [0.27, 0.015, 0.27], drop(0.696, 0.4), { geo: "cyl", color: "#f3eee4" });
  }
  P.add("matte", [cx, FL + 0.79, cz], [0.22, 0.34, 0.22], drop(0.692, 0.6), { geo: "taper", color: "#d9cdb8" });
  P.add("leaf", [cx, FL + 1.05, cz], [0.6, 0.62, 0.6], { in: [0.697, 0.712], grow: "all", ease: "back" }, { geo: "shrub" });
  for (let i = 0; i < 3; i++) {
    const x = cx - 0.95 + i * 0.95, y = [1.75, 1.6, 1.82][i], a: Anim = { in: [0.684 + i * 0.003, 0.702 + i * 0.003], from: [0, 1, 0] };
    P.add("lamp", [x, FL + y, cz], [0.3, 0.3, 0.3], a, { geo: "ball" });
    P.add("brass", [x, FL + y + 0.29, cz], [0.014, 3.12 - y - 0.29, 0.014], a);
  }
  // Art on the end wall.
  P.add("matte", [3.82, FL + 1.0, 1.25], [0.05, 1.5, 1.9], { in: [0.69, 0.704], from: [-0.5, 0, 0] }, { color: "#e6dccb" });
  P.add("matte", [3.785, FL + 1.25, 0.95], [0.02, 0.9, 0.9], { in: [0.696, 0.708], grow: "all" }, { color: "#46564f", geo: "ball" });
  P.add("matte", [3.78, FL + 1.12, 1.6], [0.02, 0.7, 0.7], { in: [0.698, 0.71], grow: "all" }, { color: "#c6a46a", geo: "ball" });
}

const cream = "#efe8dc";

function bedroom(P: PartSystem, rounded: Rounded) {
  const Y = FU;
  for (let r = 0; r < 17; r++)
    for (let c = 0; c < 4; c++) {
      const a = 0.728 + (16 - r) * 0.0009 + ((c * 3 + r) % 4) * 0.001;
      P.add("floor", [-4.05 + c * 1.6, Y, -1.7 + r * 0.355], [1.59, 0.03, 0.35], { in: [a, a + 0.01], from: [0, 0.5, 0.4], spin: [0.5, 0, 0] }, { color: "#c4a078" });
    }
  for (let i = 0; i < 32; i++) P.add("timber", [-4.75 + i * 0.197, Y, -1.86], [0.12, 2.98, 0.07], { in: stagger(i, 32, 0.734, 0.756, 0.008), grow: "y" }, { color: "#96663c" });
  P.add("matte", [-1.75, Y + 2.92, 1.12], [6.3, 0.05, 6.1], { in: [0.56, 0.575], grow: "x" }, { color: "#f1ece2" });
  P.add("lamp", [-1.75, Y + 2.88, -1.76], [6.2, 0.03, 0.05], { in: [0.752, 0.762], grow: "x" });
  P.add("fabric", [-1.75, Y + 0.03, 0.5], [4.6, 0.03, 3.4], { in: [0.74, 0.754], grow: "x" }, { color: "#d6cab5" });

  const b = (w: number, h: number, d: number, r: number, x: number, y: number, z: number, t: number, color = cream, rot: V3 = [0, 0, 0]) =>
    P.add("fabric", [x, Y + y, z], [1, 1, 1], { in: [t, t + 0.014], from: [0, 1.3, 0], ease: "land" }, { geo: rounded(w, h, d, r), color, rot });
  b(2.5, 1.15, 0.16, 0.07, -1.75, 0.1, -1.68, 0.746, "#b9a687");
  b(2.3, 0.3, 2.35, 0.06, -1.75, 0.08, -0.42, 0.748, "#b9a687");
  b(2.16, 0.26, 2.2, 0.1, -1.75, 0.36, -0.42, 0.752, "#f6f2ea");
  b(2.36, 0.2, 1.55, 0.09, -1.75, 0.49, 0.02, 0.756, "#f3ede2");
  b(2.4, 0.09, 0.62, 0.04, -1.75, 0.66, 0.38, 0.76, "#a4643b");
  for (const s of [-1, 1]) {
    b(0.86, 0.44, 0.2, 0.09, -1.75 + s * 0.5, 0.62, -1.4, 0.758, "#fbf8f2", [-0.28, 0, 0]);
    b(0.62, 0.36, 0.16, 0.07, -1.75 + s * 0.42, 0.62, -1.16, 0.762, "#c2ae8d", [-0.32, 0, 0]);
    P.add("timber", [-1.75 + s * 1.62, Y + 0.1, -1.45], [0.58, 0.42, 0.44], { in: [0.752, 0.766], from: [0, 1, 0], ease: "land" }, { color: "#6f4a2a" });
    P.add("brass", [-1.75 + s * 1.62, Y + 1.15, -1.45], [0.012, 1.8, 0.012], { in: [0.762, 0.772], grow: "y" });
    P.add("lamp", [-1.75 + s * 1.62, Y + 0.98, -1.45], [0.24, 0.24, 0.24], { in: [0.764, 0.776], from: [0, 0.8, 0] }, { geo: "ball" });
    // Curtains.
    for (let k = 0; k < 9; k++) P.add("fabric", [(s < 0 ? -4.72 : 0.68) + k * 0.085, Y + 0.02, 3.8 + (k % 2) * 0.05], [0.11, 2.85, 0.11], { in: [0.742 + k * 0.001, 0.758 + k * 0.001], from: [s * 0.9, 0, 0] }, { geo: "cyl", color: "#e8dfcf" });
  }
  b(1.5, 0.16, 0.5, 0.06, -1.75, 0.34, 1.25, 0.762, "#8b8a6c");
  for (const s of [-1, 1]) P.add("brass", [-1.75 + s * 0.62, Y + 0.03, 1.25], [0.04, 0.32, 0.4], { in: [0.76, 0.772], from: [0, 0.8, 0] });
  P.add("matte", [-4.3, Y, -1.2], [0.42, 0.42, 0.42], { in: [0.756, 0.768], from: [0, 1, 0] }, { geo: "taper", color: "#cfc3b0" });
  P.add("leaf", [-4.3, Y + 0.34, -1.2], [1.6, 1.6, 1.6], { in: [0.762, 0.78], grow: "all", ease: "back" }, { geo: "olive" });
}

/* ---------------------------------------------------------------- scene 6 */
function finale(P: PartSystem, rounded: Rounded) {
  const T = 0.17;
  for (let i = 0; i < 3; i++) {
    const x = -9.3 + i * 1.9, t = 0.84 + i * 0.005;
    const a: Anim = { in: [t, t + 0.02], from: [0, 1.6, 0], ease: "land" };
    P.add("timber", [x, T + 0.2, 7.35], [0.76, 0.07, 1.95], a, { color: "#8f6238" });
    for (const s of [-1, 1]) P.add("timber", [x + s * 0.3, T, 7.35], [0.06, 0.2, 1.7], a, { color: "#8f6238" });
    P.add("fabric", [x, T + 0.27, 7.7], [1, 1, 1], a, { geo: rounded(0.7, 0.12, 1.25, 0.05), color: "#f3ede2" });
    P.add("fabric", [x, T + 0.27, 6.98], [1, 1, 1], a, { geo: rounded(0.7, 0.12, 0.72, 0.05), color: "#f3ede2", rot: [0.72, 0, 0] });
  }
  P.add("timber", [-8.35, T, 6.2], [0.07, 2.7, 0.07], { in: [0.85, 0.868], grow: "y" });
  P.add("fabric", [-8.35, T + 2.35, 6.2], [3.2, 0.55, 3.2], { in: [0.86, 0.882], grow: "all", ease: "back" }, { geo: "cone", color: "#f0e8d9" });

  // Fire table with lounge seating.
  P.add("concrete", [1.2, T, 7.1], [1.5, 0.42, 0.9], { in: [0.848, 0.866], from: [0, 1.4, 0], ease: "land" }, { color: "#5d574e" });
  P.add("lamp", [1.2, T + 0.42, 7.1], [1.05, 0.1, 0.22], { in: [0.872, 0.885], grow: "x" });
  for (const s of [-1, 1]) {
    P.add("fabric", [1.2 + s * 1.45, T + 0.05, 7.1], [1, 1, 1], { in: [0.852, 0.872], from: [0, 1.4, 0], ease: "land" }, { geo: rounded(0.8, 0.38, 1.7, 0.08), color: "#e4dac8" });
    P.add("fabric", [1.2 + s * 1.76, T + 0.2, 7.1], [1, 1, 1], { in: [0.854, 0.874], from: [0, 1.4, 0], ease: "land" }, { geo: rounded(0.2, 0.55, 1.7, 0.08), color: "#e4dac8" });
  }

  // Low path lights down the drive and pool edge.
  for (let i = 0; i < 9; i++)
    for (const x of [5.35, 11.2]) {
      const t = 0.86 + i * 0.004, z = 7 + i * 2.2;
      P.add("metal", [x, 0, z], [0.07, 0.42, 0.07], { in: [t, t + 0.01], grow: "y" });
      P.add("lamp", [x, 0.42, z], [0.13, 0.07, 0.13], { in: [t + 0.004, t + 0.014], grow: "all" });
    }
  for (let i = 0; i < 6; i++) P.add("lamp", [-10.4 + i * 1.75, -0.5, POOL.z1 - 0.03], [0.26, 0.12, 0.03], { in: [0.86, 0.875], grow: "all" });
  for (let i = 0; i < 6; i++) P.add("lamp", [-10.4 + i * 1.75, -0.5, POOL.z0 + 0.03], [0.26, 0.12, 0.03], { in: [0.86, 0.875], grow: "all" });
  // Light lines tucked under the eaves and the cantilever.
  P.add("lamp", [2.5, 6.78, 4.35], [14.4, 0.02, 0.05], { in: [0.862, 0.88], grow: "x" });
  P.add("lamp", [2.5, 3.44, 5.5], [14.4, 0.02, 0.04], { in: [0.862, 0.88], grow: "x" });
}
