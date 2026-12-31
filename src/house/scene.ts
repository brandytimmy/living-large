import * as THREE from "three";
import { createGeometries } from "./geometry";
import { createMaterials, createUniforms } from "./materials";
import { PartSystem, ramp, smooth } from "./parts";
import { buildHouse } from "./model";
import { createGrass, createGround, createLandscape, createSky, createWater } from "./environment";

/* ------------------------------------------------------- camera journey */
// progress, camera x y z, target x y z, field of view
const CAMERA: number[][] = [
  [0.0, -3.5, 1.75, 34, 0, 4.7, 0, 36],
  [0.055, -7, 2.9, 31, 0.2, 2.6, 0, 36],
  [0.1, -14, 7.2, 25, 0, 0.4, 1.5, 38],
  [0.17, -12.5, 10.8, 18.5, 0, -0.4, 1.2, 38],
  [0.24, 1, 7.2, 23.5, 0, 0.8, 0, 38],
  [0.32, 15.5, 5.4, 20, 0.2, 2.6, 0, 38],
  [0.41, 18.5, 9.6, 16.5, 1, 4.2, 0, 38],
  [0.48, 2, 14.5, 23, 1.2, 5.2, 0, 38],
  [0.565, -11.5, 4.2, 21.5, -0.3, 3.5, 0, 38],
  [0.602, -3.2, 2.1, 10.5, -3.1, 1.95, 0, 42],
  [0.638, -2.4, 1.95, 4.4, -5.2, 1.5, -2.4, 50],
  [0.678, -1.9, 1.85, 2.2, -7.2, 1.25, -2.0, 52],
  [0.708, -5.4, 1.95, 2.9, 0.6, 1.25, -1.9, 52],
  [0.728, -4.2, 2.0, 5.2, -0.4, 1.7, -1.6, 48],
  [0.752, -2.4, 5.0, 11.2, -1.75, 4.9, 0, 42],
  [0.79, -2.3, 5.75, 5.3, -1.75, 4.75, -0.9, 48],
  [0.82, -1.5, 5.65, 4.7, -1.75, 4.75, -0.9, 48],
  [0.88, -5.2, 6.2, 17.5, -0.4, 3.6, 0, 40],
  [0.95, -12.6, 4.3, 25.2, 0, 3.4, 0.6, 38],
  [1.0, -11.8, 3.3, 24.6, 0.2, 3.5, 0.6, 38],
];

/** Monotone cubic interpolation: smooth, and never overshoots into a wall. */
function track(keys: number[][], col: number) {
  const n = keys.length;
  const x = keys.map((k) => k[0]), y = keys.map((k) => k[col]);
  const d = x.slice(0, -1).map((v, i) => (y[i + 1] - y[i]) / (x[i + 1] - v));
  const m = x.map((_, i) => {
    if (i === 0 || i === n - 1) return 0;
    if (d[i - 1] * d[i] <= 0) return 0;
    const h0 = x[i] - x[i - 1], h1 = x[i + 1] - x[i];
    return (3 * (h0 + h1)) / ((2 * h1 + h0) / d[i - 1] + (h1 + 2 * h0) / d[i]);
  });
  return (p: number) => {
    if (p <= x[0]) return y[0];
    if (p >= x[n - 1]) return y[n - 1];
    let i = 0;
    while (p > x[i + 1]) i++;
    const h = x[i + 1] - x[i], t = (p - x[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * y[i] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * y[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}

/* ----------------------------------------------------------- time of day */
type Light = { p: number; top: string; hor: string; glow: string; gd: [number, number, number]; sun: string; si: number; sd: [number, number, number]; hemi: number; env: number; exp: number; lamp: number };
const LIGHT: Light[] = [
  { p: 0.0, top: "#3f6f9f", hor: "#ffc58a", glow: "#ffa552", gd: [-0.2, 0.085, -0.97], sun: "#ffb871", si: 4.2, sd: [-0.42, 0.3, -0.72], hemi: 1.5, env: 0.55, exp: 1.12, lamp: 0 },
  { p: 0.1, top: "#4f86bd", hor: "#e6d3bd", glow: "#ffcf96", gd: [-0.8, 0.3, -0.45], sun: "#ffdcb0", si: 3.2, sd: [-0.8, 0.55, 0.1], hemi: 1.2, env: 0.6, exp: 1.0, lamp: 0 },
  { p: 0.24, top: "#3f7fc0", hor: "#cfdce4", glow: "#fff0d8", gd: [-0.6, 0.7, 0.3], sun: "#fff1dc", si: 3.5, sd: [-0.55, 0.85, 0.5], hemi: 1.15, env: 0.65, exp: 0.98, lamp: 0 },
  { p: 0.48, top: "#4583bd", hor: "#dcdcd4", glow: "#ffeed2", gd: [0.1, 0.7, 0.7], sun: "#ffeccf", si: 3.4, sd: [0.35, 0.8, 0.65], hemi: 1.1, env: 0.65, exp: 0.98, lamp: 0 },
  { p: 0.57, top: "#4a7eb0", hor: "#ecd6b8", glow: "#ffd9a0", gd: [-0.7, 0.4, 0.5], sun: "#ffdcae", si: 3.3, sd: [-0.5, 0.52, 0.75], hemi: 1.05, env: 0.65, exp: 1.0, lamp: 0.15 },
  { p: 0.65, top: "#5583ad", hor: "#f0d3ab", glow: "#ffcf90", gd: [-0.7, 0.35, 0.5], sun: "#ffd29a", si: 3.4, sd: [-0.42, 0.42, 0.8], hemi: 1.35, env: 0.6, exp: 1.14, lamp: 0.55 },
  { p: 0.72, top: "#5a7ea6", hor: "#f0c79b", glow: "#ffbe7c", gd: [-0.7, 0.28, 0.5], sun: "#ffc585", si: 2.8, sd: [-0.5, 0.36, 0.78], hemi: 1.25, env: 0.55, exp: 1.14, lamp: 0.7 },
  { p: 0.82, top: "#3d6090", hor: "#f2b57c", glow: "#ffa35c", gd: [0.62, 0.1, -0.8], sun: "#ffad70", si: 1.1, sd: [-0.62, 0.25, 0.72], hemi: 0.95, env: 0.42, exp: 1.12, lamp: 0.85 },
  { p: 0.9, top: "#2a6585", hor: "#efc08a", glow: "#ffa24e", gd: [0.62, 0.05, -0.8], sun: "#c99aa0", si: 0.7, sd: [-0.6, 0.5, 0.7], hemi: 0.72, env: 0.34, exp: 1.16, lamp: 1 },
  { p: 1.0, top: "#1b5273", hor: "#eab680", glow: "#ff9a48", gd: [0.62, 0.03, -0.8], sun: "#a9b6dc", si: 0.8, sd: [-0.55, 0.6, 0.7], hemi: 0.85, env: 0.32, exp: 1.24, lamp: 1 },
];

export type HouseScene = {
  setProgress: (p: number) => void;
  setActive: (on: boolean) => void;
  resize: () => void;
  dispose: () => void;
  ready: Promise<void>;
  /** Renders one exact frame and returns it as an image. Used to produce the stills. */
  capture: (p: number, w: number, h: number, seconds?: number) => string;
};

export function createHouseScene(canvas: HTMLCanvasElement, opts: { ambient: boolean }): HouseScene {
  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  const cores = navigator.hardwareConcurrency || 4;
  const modest = small || cores <= 4;
  const detail = small ? 0.55 : modest ? 0.75 : 1;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog("#ffffff", 55, 330);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.12, 900);

  const u = createUniforms();
  const mats = createMaterials(u);
  const { geos, rounded } = createGeometries(detail);

  const sky = createSky(u);
  scene.add(sky.mesh);
  const ground = createGround(u);
  const grass = createGrass(u, Math.round((small ? 9000 : 15000) * detail), window.innerWidth < window.innerHeight ? 41 : 32.5);
  const water = createWater(u);
  const landscape = createLandscape(geos, mats.leaf, detail);
  scene.add(ground, grass, water.mesh, landscape);

  const house = new PartSystem(scene, geos, mats);
  const craneGroup = new THREE.Group();
  craneGroup.position.set(14.5, 17.4, -8.5);
  scene.add(craneGroup);
  const crane = new PartSystem(craneGroup, geos, mats);
  buildHouse(house, crane, rounded);
  house.build();
  crane.build();
  // House first, then what lies behind it, so hidden ground and sky are never shaded.
  landscape.children.forEach((m) => { m.renderOrder = 1; });
  ground.renderOrder = 2;
  grass.renderOrder = 2;
  sky.mesh.renderOrder = 3;

  const sun = new THREE.DirectionalLight("#fff", 3);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(modest ? 1280 : 2048);
  const sc = sun.shadow.camera;
  sc.left = -27; sc.right = 27; sc.top = 24; sc.bottom = -24; sc.near = 5; sc.far = 130;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.05;
  sun.shadow.radius = 2.5;
  const hemi = new THREE.HemisphereLight("#fff", "#7d6d52", 1);
  scene.add(sun, sun.target, hemi);

  const lamps: [THREE.PointLight, number][] = [
    [new THREE.PointLight("#ffbf7d", 0, 13, 1.7), 20],
    [new THREE.PointLight("#ffc78c", 0, 12, 1.7), 18],
    [new THREE.PointLight("#ffbf7d", 0, 9, 1.7), 11],
    [new THREE.PointLight("#ffb46a", 0, 11, 1.7), 13],
  ];
  lamps[0][0].position.set(-6.6, 2.05, -0.6);
  lamps[1][0].position.set(0.9, 2.05, -0.3);
  lamps[2][0].position.set(-1.75, 5.85, 1.3);
  lamps[3][0].position.set(7, 3.05, 5.6);
  lamps.forEach(([l]) => scene.add(l));

  /* --- time of day --- */
  const cols = LIGHT.map((k) => ({ top: new THREE.Color(k.top), hor: new THREE.Color(k.hor), glow: new THREE.Color(k.glow), sun: new THREE.Color(k.sun) }));
  const v = new THREE.Vector3(), v2 = new THREE.Vector3();
  const setLight = (p: number) => {
    let i = 0;
    while (i < LIGHT.length - 2 && p > LIGHT[i + 1].p) i++;
    const a = LIGHT[i], b = LIGHT[i + 1], ca = cols[i], cb = cols[i + 1], t = smooth(ramp(p, a.p, b.p));
    const mix = (x: number, y: number) => x + (y - x) * t;
    sky.uniforms.uTop.value.lerpColors(ca.top, cb.top, t);
    sky.uniforms.uHor.value.lerpColors(ca.hor, cb.hor, t);
    sky.uniforms.uGlow.value.lerpColors(ca.glow, cb.glow, t);
    sky.uniforms.uGlowDir.value.lerpVectors(v.set(...a.gd), v2.set(...b.gd), t);
    sky.uniforms.uFall.value = 4.8 + 5.2 * ramp(p, 0.8, 0.95);
    sun.color.lerpColors(ca.sun, cb.sun, t);
    sun.intensity = mix(a.si, b.si);
    v.set(...a.sd).lerp(v2.set(...b.sd), t).normalize();
    sun.position.set(0, 2, 4).addScaledVector(v, 60);
    sun.target.position.set(0, 2, 4);
    sun.target.updateMatrixWorld();
    hemi.color.copy(sky.uniforms.uTop.value).lerp(sky.uniforms.uHor.value, 0.62 - 0.27 * ramp(p, 0.8, 0.95));
    hemi.intensity = mix(a.hemi, b.hemi);
    scene.environmentIntensity = mix(a.env, b.env);
    renderer.toneMappingExposure = mix(a.exp, b.exp);
    (scene.fog as THREE.Fog).color.copy(sky.uniforms.uHor.value).lerp(sky.uniforms.uTop.value, 0.16);
    const lamp = mix(a.lamp, b.lamp);
    // With the lamps off entirely the cheaper unlit shader variant is used.
    lamps.forEach(([l, power], k) => {
      l.intensity = power * lamp * (k === 3 ? ramp(p, 0.84, 0.92) : 1);
      l.visible = lamp > 0;
    });
    mats.lamp.emissiveIntensity = 0.5 + lamp * 2.4;
    mats.glow.emissiveIntensity = ramp(p, 0.82, 0.92) * 0.85;
    water.mat.emissiveIntensity = ramp(p, 0.84, 0.95) * 0.55;
  };

  // Reflections come from the sky itself: one daylight probe, one for dusk.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const probe = (p: number) => {
    setLight(p);
    const s = new THREE.Scene();
    s.add(sky.mesh);
    const rt = pmrem.fromScene(s, 0.01, 1, 1000, { size: 128 });
    scene.add(sky.mesh);
    return rt;
  };
  const envDay = probe(0.52), envDusk = probe(0.94);
  scene.environment = envDay.texture;

  /* --- pose the whole scene for a given progress --- */
  const tracks = [1, 2, 3, 4, 5, 6, 7].map((c) => track(CAMERA, c));
  const target = new THREE.Vector3();
  const pose = (p: number) => {
    u.uClear.value = smooth(ramp(p, 0.045, 0.122));
    u.uDig.value = smooth(ramp(p, 0.112, 0.145)) * (1 - smooth(ramp(p, 0.196, 0.218)));
    u.uPool.value = smooth(ramp(p, 0.125, 0.16));
    u.uFinish.value = -0.5 + 10 * ramp(p, 0.478, 0.54);
    u.uLawn.value = ramp(p, 0.522, 0.58);
    const fill = smooth(ramp(p, 0.8, 0.862));
    water.mesh.visible = fill > 0;
    water.mesh.position.y = -1.36 + 1.24 * fill;
    grass.visible = !(p > 0.62 && p < 0.72) && !(p > 0.775 && p < 0.83);
    house.update(p);
    crane.update(p);
    craneGroup.rotation.y = 0.35 + Math.sin(p * 46) * 0.55 - ramp(p, 0.16, 0.5) * 0.5;
    setLight(p);
    scene.environment = p > 0.815 ? envDusk.texture : envDay.texture;

    camera.position.set(tracks[0](p), tracks[1](p), tracks[2](p));
    target.set(tracks[3](p), tracks[4](p), tracks[5](p));
    // On narrow screens hold a minimum horizontal field of view, so the house still fits.
    const fov = tracks[6](p), inside = ramp(p, 0.59, 0.63) * (1 - ramp(p, 0.8, 0.86));
    const wantAspect = 1.55 - 0.72 * inside;
    const aspect = camera.aspect;
    let f = fov;
    if (aspect < wantAspect) {
      const wide = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(fov / 2)) * (wantAspect / aspect));
      f = Math.min(THREE.MathUtils.radToDeg(wide), 76);
      // Past the widest comfortable lens, step back instead.
      const covered = Math.tan(THREE.MathUtils.degToRad(f / 2)) / Math.tan(wide / 2);
      const back = (1 / covered - 1) * (1 - inside);
      if (back > 0) camera.position.sub(target).multiplyScalar(1 + back * 0.8).add(target);
    }
    camera.fov = f;
    camera.lookAt(target);
    camera.updateProjectionMatrix();
  };

  /* --- render loop with adaptive resolution --- */
  let live = false, progress = 0, posed = -1, active = false, raf = 0, last = 0, disposed = false;
  const maxDpr = Math.min(window.devicePixelRatio || 1, small ? 1.6 : 1.75);
  let dpr = Math.min(maxDpr, modest ? 0.75 : 1.5);
  let pace = 20, samples = 0, ambient = opts.ambient, lastAmbient = 0, tick = 0, shadowStale = false, longGaps = 0;
  // Shadow maps are redrawn every n-th moving frame, and always on the last one.
  let shadowEvery = modest ? 2 : 1, floor = 0.55;

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    posed = -1;
    // Resizing clears the canvas, so repaint in the same frame to avoid a flash.
    if (live) { pose(progress); posed = progress; renderer.render(scene, camera); }
  };

  const frame = (now: number) => {
    raf = 0;
    if (disposed || !active) return;
    const dt = now - last;
    last = now;
    const moving = posed !== progress;
    if (moving) {
      soften();
      pose(progress);
      posed = progress;
      shadowStale = tick++ % shadowEvery !== 0;
      renderer.shadowMap.needsUpdate = !shadowStale;
    } else if (shadowStale) {
      shadowStale = false;
      renderer.shadowMap.needsUpdate = true;
    }
    // Wind and water keep moving between scrolls, at a lower rate and only on capable devices.
    const refreshed = renderer.shadowMap.needsUpdate;
    if (moving || refreshed || (ambient && now - lastAmbient > 32)) {
      lastAmbient = now;
      u.uTime.value = now / 1000;
      renderer.render(scene, camera);
      // One long gap is just a pause between scrolls; several in a row mean the GPU is struggling.
      longGaps = dt > 400 ? longGaps + 1 : 0;
      if (dt > 0 && longGaps !== 1) adapt(Math.min(dt, 400));
    }
    if (posed !== progress || ambient || shadowStale) schedule();
    else settle();
  };

  /* Once scrolling pauses, repaint a single frame at full sharpness. */
  let idle = 0, crisp = false;
  const paintAt = (ratio: number) => {
    renderer.setPixelRatio(ratio);
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  };
  const settle = () => {
    window.clearTimeout(idle);
    idle = window.setTimeout(() => {
      if (disposed || !active || posed !== progress || crisp || dpr >= maxDpr) return;
      crisp = true;
      paintAt(Math.min(maxDpr, pace > 90 ? 1 : 1.25));
      renderer.render(scene, camera);
    }, 200);
  };
  const soften = () => {
    window.clearTimeout(idle);
    if (crisp) { crisp = false; paintAt(dpr); }
  };

  /** Last resort once resolution is at its floor: rarer, smaller shadow maps and thinner grass. */
  const economise = () => {
    shadowEvery = 6;
    floor = 0.42; // only while moving; the resting frame is repainted sharp
    tick = 0; // the next moving frame draws the new shadow map
    samples = 0;
    sun.shadow.mapSize.setScalar(768);
    sun.shadow.map?.dispose();
    sun.shadow.map = null;
    renderer.shadowMap.needsUpdate = true;
    const g = grass.geometry as THREE.InstancedBufferGeometry;
    g.instanceCount = Math.round(g.instanceCount * 0.55);
  };

  /** Trades resolution for smoothness, reacting within a few frames. */
  const adapt = (dt: number) => {
    pace += (dt - pace) * 0.25;
    if (++samples < (pace > 90 ? 3 : 6)) return;
    if (pace > 38) {
      ambient = false;
      if (dpr > floor) { dpr = Math.max(floor, dpr * Math.max(0.65, 30 / pace)); samples = 0; resize(); }
      else if (shadowEvery < 6) economise();
    } else if (pace < 18 && samples > 180 && dpr < maxDpr) {
      dpr = Math.min(maxDpr, dpr * 1.12);
      samples = 0;
      resize();
    }
  };

  const schedule = () => { if (!raf && active && !disposed) raf = requestAnimationFrame(frame); };

  const onVisibility = () => { if (!document.hidden) { last = performance.now(); longGaps = 0; schedule(); } };
  document.addEventListener("visibilitychange", onVisibility);

  resize();
  pose(0);
  // Compile the unlit and lit variants up front so neither stalls mid-scroll.
  const ready = renderer.compileAsync(scene, camera).then(() => {
    pose(0.7);
    return renderer.compileAsync(scene, camera);
  }).then(() => {
    if (disposed) return;
    pose(progress);
    renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
    live = true;
    posed = -1;
    schedule();
  });

  return {
    ready,
    setProgress(p) {
      if (p === progress) return;
      progress = p;
      schedule();
    },
    setActive(on) {
      active = on;
      longGaps = 0;
      last = performance.now();
      if (on) schedule();
    },
    resize() { resize(); schedule(); },
    capture(p, w, h, seconds) {
      const old = dpr;
      renderer.setPixelRatio(1);
      if (seconds !== undefined) u.uTime.value = seconds;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      pose(p);
      renderer.shadowMap.needsUpdate = true;
      renderer.render(scene, camera);
      const url = canvas.toDataURL("image/jpeg", 0.92);
      dpr = old;
      resize();
      schedule();
      return url;
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(idle);
      document.removeEventListener("visibilitychange", onVisibility);
      house.dispose();
      crane.dispose();
      geos.forEach((g) => g.dispose());
      Object.values(mats).forEach((m) => m.dispose());
      [ground, grass, water.mesh, sky.mesh].forEach((o) => { o.geometry.dispose(); (o.material as THREE.Material).dispose(); });
      envDay.dispose(); envDusk.dispose(); pmrem.dispose();
      sun.shadow.map?.dispose();
      renderer.dispose();
    },
  };
}
