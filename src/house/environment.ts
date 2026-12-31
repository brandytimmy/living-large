import * as THREE from "three";
import { NOISE, type Uniforms } from "./materials";
import { rng } from "./geometry";
import { POOL } from "./model";

/* ------------------------------------------------------------------ sky */
export function createSky(u: Uniforms) {
  const uniforms = {
    uTop: { value: new THREE.Color() },
    uHor: { value: new THREE.Color() },
    uGlow: { value: new THREE.Color() },
    uGlowDir: { value: new THREE.Vector3(0, 0.2, -1) },
    uCloud: { value: 1 },
    uFall: { value: 4.8 },
    uNoise: u.uNoise,
    uGround: { value: new THREE.Color("#4e4a34") },
  };
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms,
    vertexShader: `varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: /* glsl */ `
      varying vec3 vD; uniform vec3 uTop,uHor,uGlow,uGlowDir,uGround; uniform float uCloud,uFall;
      ${NOISE}
      void main(){
        vec3 d = normalize(vD); float h = max(d.y,0.);
        vec3 c = mix(uHor, uTop, 1.-exp(-h*uFall));
        float s = max(dot(d, normalize(uGlowDir)),0.);
        c += uGlow*(.55*pow(s,5.) + .5*pow(s,42.) + 2.2*smoothstep(.9992,.9997,s));
        if(h>.012){
          vec2 q = d.xz/(h+.14);
          float n = fbm(q*vec2(.75,1.5)+vec2(3.1,8.4)); n = n*.72 + .28*fbm(q*3.6+n*2.);
          float k = smoothstep(.5,.78,n)*smoothstep(.012,.2,h)*uCloud;
          vec3 cc = mix(uHor*1.08, vec3(1.,.97,.93)*(uHor.r*.55+.42), .45) + uGlow*.5*pow(s,3.);
          c = mix(c, cc, k*.72);
        }
        c = mix(c, uGround*(uHor.r*.8+.1), smoothstep(.0,-.06,d.y));
        gl_FragColor = vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 20), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return { mesh, uniforms };
}

/* --------------------------------------------------------------- ground */
const SITE = { cx: 0.5, cz: 4, hx: 14.8, hz: 13.2 };

const GROUND_MASK = /* glsl */ `
  float box(vec2 p, vec2 a, vec2 b){ vec2 s = step(a-.01,p)*step(p,b+.01); return s.x*s.y; }
  float siteMask(vec2 p){
    vec2 q = abs(p-vec2(${SITE.cx.toFixed(1)},${SITE.cz.toFixed(1)}))-vec2(${SITE.hx.toFixed(1)},${SITE.hz.toFixed(1)});
    float d = length(max(q,0.))+min(max(q.x,q.y),0.);
    float road = max(abs(p.x-8.2)-3., -(p.y-10.)); road = max(road, p.y-60.);
    d = min(d, road);
    return d;
  }
`;

export function createGround(u: Uniforms) {
  // Fine 1/3 m grid over the plot so excavations have real depth, coarser beyond.
  const axis: number[] = [];
  const outer = [260, 200, 150, 115, 90, 70, 56, 45, 37, 31, 27, 23.5];
  outer.forEach((v) => axis.push(-v));
  for (let i = 0; i <= 126; i++) axis.push(-21 + i / 3);
  [...outer].reverse().forEach((v) => axis.push(v));
  const N = axis.length;
  const pos = new Float32Array(N * N * 3), nor = new Float32Array(N * N * 3);
  const hill = (x: number, z: number) => {
    const r = Math.hypot(x, z * 0.9);
    const k = THREE.MathUtils.smoothstep(r, 48, 210) * (z > 20 ? 0.25 : 1);
    return k * (13 + 9 * Math.sin(x * 0.021 + 1.2) + 7 * Math.sin(x * 0.043 + z * 0.02) + 5 * Math.cos(z * 0.035));
  };
  let i = 0;
  for (const z of axis) for (const x of axis) {
    pos.set([x, hill(x, z), z], i * 3);
    nor.set([0, 1, 0], i * 3);
    i++;
  }
  const idx: number[] = [];
  for (let z = 0; z < N - 1; z++) for (let x = 0; x < N - 1; x++) {
    const a = z * N + x;
    idx.push(a, a + N, a + 1, a + 1, a + N, a + N + 1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();

  const mat = new THREE.MeshLambertMaterial({ color: "#ffffff" });
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uClear: u.uClear, uDig: u.uDig, uPool: u.uPool, uLawn: u.uLawn, uNoise: u.uNoise });
    s.vertexShader = s.vertexShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vG; varying float vDepth; uniform float uDig,uPool;${GROUND_MASK}`)
      .replace("#include <begin_vertex>", /* glsl */ `
        vec3 transformed = position;
        float dHouse = box(position.xz, vec2(-11.,-5.67), vec2(10.67,4.67))*.97*uDig;
        float dPool = box(position.xz, vec2(${POOL.x0}.,${POOL.z0}.), vec2(${POOL.x1}.,${POOL.z1}.))*1.52*uPool;
        vDepth = max(dHouse,dPool); transformed.y -= vDepth;
        vG = transformed;`);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vG; varying float vDepth; uniform float uClear,uLawn;${NOISE}${GROUND_MASK}`)
      .replace("#include <color_fragment>", /* glsl */ `
        vec2 p = vG.xz;
        float n1 = fbm(p*.16), n2 = fbm(p*1.3), n3 = vn(p*9.);
        vec3 wild = mix(vec3(.105,.135,.038), vec3(.24,.205,.075), smoothstep(.3,.72,n1))*(.62+.55*n2)*(.82+.32*n3);
        vec3 dirt = mix(vec3(.17,.105,.058), vec3(.30,.205,.125), n2)*(.72+.45*n3);
        dirt *= 1. - .22*smoothstep(.6,.9,sin(p.x*3.1+n1*7.)*.5+.5);
        float stripe = smoothstep(-.12,.12,sin((p.x*.55+p.y*.84)*2.4));
        vec3 lawn = mix(vec3(.082,.15,.034), vec3(.108,.185,.046), stripe)*(.74+.4*n2)*(.84+.3*n3);
        float edge = siteMask(p) + (n2-.5)*2.6;
        float site = 1.-smoothstep(-.7,.5,edge);
        float reach = 1.-smoothstep(-1.5,1.5, length(p-vec2(0.,3.))+(n2-.5)*5. - uClear*31.);
        float grown = 1.-smoothstep(-1.5,1.5, length(p-vec2(0.,3.))+(n2-.5)*4. - uLawn*32.);
        vec3 g = mix(wild, dirt, site*reach);
        g = mix(g, lawn, site*grown*(1.-smoothstep(0.,.15,vDepth)));
        g *= mix(1.,.62,clamp(vDepth/.9,0.,1.));
        diffuseColor.rgb = g;`);
  };
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  return mesh;
}

/* ---------------------------------------------------------------- grass */
export function createGrass(u: Uniforms, count: number, near: number) {
  const R = rng(77);
  const pos: number[] = [], tip: number[] = [], nor: number[] = [];
  for (let b = 0; b < 8; b++) {
    const a = R() * 6.28, r = R() * 0.24, x = Math.cos(a) * r, z = Math.sin(a) * r, w = 0.02 + R() * 0.018, h = 0.6 + R() * 0.55;
    const fa = R() * 6.28, dx = Math.cos(fa) * w, dz = Math.sin(fa) * w, lean = 0.2 + R() * 0.2, la = R() * 6.28;
    pos.push(x - dx, 0, z - dz, x + dx, 0, z + dz, x + Math.cos(la) * lean, h, z + Math.sin(la) * lean);
    tip.push(0, 0, 1);
    for (let k = 0; k < 3; k++) nor.push(0, 1, 0);
  }
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute("tip", new THREE.Float32BufferAttribute(tip, 1));
  const inst = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    // Dense where the opening camera sits, thinner around the edges.
    const front = R() < 0.72;
    const x = front ? (R() - 0.5) * 34 - 3 : (R() - 0.5) * 80;
    const z = front ? near - Math.pow(R(), 1.7) * near : (R() - 0.65) * 70;
    inst.set([x, z, 0.3 + R() * R() * 0.75, R()], i * 4);
  }
  geo.setAttribute("inst", new THREE.InstancedBufferAttribute(inst, 4));
  geo.instanceCount = count;
  const mat = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uClear: u.uClear, uTime: u.uTime });
    s.vertexShader = s.vertexShader
      .replace("#include <common>", `#include <common>\nattribute float tip; attribute vec4 inst; varying float vTip; varying float vR; uniform float uClear,uTime;${GROUND_MASK}`)
      .replace("#include <begin_vertex>", /* glsl */ `
        float cs = cos(inst.w*6.28), sn = sin(inst.w*6.28);
        vec3 q = position*vec3(1.15,1.,1.15)*inst.z; q.xz = mat2(cs,sn,-sn,cs)*q.xz;
        float site = 1.-smoothstep(-.4,.7,siteMask(inst.xy));
        float cut = site*(1.-smoothstep(-1.,1., length(inst.xy-vec2(0.,3.)) - uClear*31.));
        q *= 1.-cut;
        float wind = sin(uTime*1.3+inst.x*.35+inst.y*.22)*.09 + sin(uTime*2.7+inst.w*20.)*.025;
        q.x += wind*tip*inst.z*1.6;
        vec3 transformed = vec3(inst.x,0.,inst.y)+q; vTip = tip; vR = inst.w;`);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vTip; varying float vR;")
      .replace("#include <normal_fragment_begin>", "#include <normal_fragment_begin>\nnormal = normalize(vNormal);")
      .replace("#include <color_fragment>", /* glsl */ `
        vec3 base = mix(vec3(.05,.07,.018), vec3(.09,.085,.03), vR);
        vec3 top = mix(vec3(.30,.34,.09), vec3(.78,.58,.24), fract(vR*7.3));
        diffuseColor.rgb = mix(base, top, vTip);`);
  };
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.receiveShadow = true;
  return mesh;
}

/* ---------------------------------------------------- permanent planting */
export function createLandscape(geos: Map<string, THREE.BufferGeometry>, leaf: THREE.Material, detail: number) {
  const R = rng(4), group = new THREE.Group();
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
  const put = (geo: string, items: { x: number; y: number; z: number; h: number; w: number }[], shadow: boolean) => {
    const mesh = new THREE.InstancedMesh(geos.get(geo)!, leaf, items.length);
    items.forEach((t, i) => {
      q.setFromAxisAngle(up, R() * 6.28);
      m.compose(new THREE.Vector3(t.x, t.y, t.z), q, new THREE.Vector3(t.w, t.h, t.w));
      mesh.setMatrixAt(i, m);
      const v = 0.82 + R() * 0.26;
      mesh.setColorAt(i, c.setRGB(v * (0.95 + R() * 0.16), v, v * 0.92));
    });
    mesh.computeBoundingSphere();
    mesh.castShadow = shadow;
    group.add(mesh);
  };
  // The one tree that was always here. It stays through every scene.
  put("oak", [{ x: -20, y: -0.1, z: -11, h: 12.5, w: 14 }], true);
  const far: { x: number; y: number; z: number; h: number; w: number }[] = [];
  const total = Math.round(190 * detail);
  for (let i = 0; i < total; i++) {
    const a = Math.PI * (1.02 + R() * 0.96), r = 52 + Math.pow(R(), 1.25) * 125;
    const x = Math.cos(a) * r * 1.25, z = Math.sin(a) * r + (Math.abs(x) > 45 ? R() * 45 : 0);
    if (z > -30 && Math.abs(x) < 34) continue;
    const rr = Math.hypot(x, z * 0.9), k = THREE.MathUtils.smoothstep(rr, 48, 210);
    const y = k * (13 + 9 * Math.sin(x * 0.021 + 1.2) + 7 * Math.sin(x * 0.043 + z * 0.02) + 5 * Math.cos(z * 0.035));
    const h = 5.5 + R() * 6;
    far.push({ x, y: y - 0.4, z, h, w: h * (0.9 + R() * 0.5) });
  }
  // Split into wedges so the ones outside the view are never drawn.
  const wedges = 14, sorted = far.map((t) => ({ t, a: Math.atan2(t.x, -t.z) })).sort((a, b) => a.a - b.a);
  const per = Math.ceil(sorted.length / wedges);
  for (let i = 0; i < sorted.length; i += per) put("far", sorted.slice(i, i + per).map((s) => s.t), false);
  return group;
}

/* ---------------------------------------------------------------- water */
export function createWater(u: Uniforms) {
  const w = POOL.x1 - POOL.x0, d = POOL.z1 - POOL.z0;
  const mat = new THREE.MeshStandardMaterial({ color: "#3f9fa6", roughness: 0.06, metalness: 0.15, transparent: true, opacity: 0.78, envMapIntensity: 1.6, emissive: "#1b8f9c", emissiveIntensity: 0 });
  mat.onBeforeCompile = (s) => {
    s.uniforms.uTime = u.uTime;
    s.uniforms.uNoise = u.uNoise;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvP = position.xz;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec2 vP; uniform float uTime;${NOISE}`)
      .replace("#include <normal_fragment_begin>", /* glsl */ `#include <normal_fragment_begin>
        { vec2 q = vP*1.5 + vec2(uTime*.12, uTime*.08); float e=.09;
          float a = fbm(q)+.5*fbm(q*2.3-uTime*.1), b = fbm(q+vec2(e,0.))+.5*fbm((q+vec2(e,0.))*2.3-uTime*.1), c2 = fbm(q+vec2(0.,e))+.5*fbm((q+vec2(0.,e))*2.3-uTime*.1);
          vec3 wn = normalize(vec3((a-b)*.55, 1., (a-c2)*.55));
          normal = normalize((viewMatrix*vec4(wn,0.)).xyz); }`);
  };
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), mat);
  mesh.position.set((POOL.x0 + POOL.x1) / 2, -1.4, (POOL.z0 + POOL.z1) / 2);
  mesh.renderOrder = 4;
  return { mesh, mat };
}
