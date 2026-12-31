import * as THREE from "three";

export type Uniforms = {
  uFinish: { value: number };
  uTime: { value: number };
  uClear: { value: number };
  uDig: { value: number };
  uPool: { value: number };
  uLawn: { value: number };
  uNoise: { value: THREE.Texture };
};

/** Random grid sampled by every surface pattern. One lookup replaces four hashes per octave. */
function noiseTexture() {
  const n = 256, data = new Uint8Array(n * n);
  let s = 1337;
  for (let i = 0; i < data.length; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; data[i] = s >>> 24; }
  const t = new THREE.DataTexture(data, n, n, THREE.RedFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

export const createUniforms = (): Uniforms => ({
  uFinish: { value: -1 },
  uTime: { value: 0 },
  uClear: { value: 0 },
  uDig: { value: 0 },
  uPool: { value: 0 },
  uLawn: { value: 0 },
  uNoise: { value: noiseTexture() },
});

export const NOISE = /* glsl */ `
uniform sampler2D uNoise;
float h21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return texture2D(uNoise,(i+f+.5)/256.).r; }
float fbm(vec2 p){ float a=.5, s=0.; for(int i=0;i<3;i++){ s+=a*vn(p); p=p*2.03+17.1; a*=.5; } return s/.875; }
`;

/** Procedural surface patterns, keyed to each part's real-world size so nothing stretches. */
const PATTERNS: Record<string, string> = {
  // Bare board-marked concrete that is rendered smooth white from the ground up.
  plaster: /* glsl */ `
    vec3 raw = vec3(.36,.35,.335) * (.78 + .44*fbm(uv*1.7+vSeed));
    raw *= 1. - .35*(1.-smoothstep(0.,.03,abs(fract(uv.y/.8)-.5)*.8-.385+.0));
    float done = 1. - smoothstep(uFinish-.35, uFinish, vWP.y + .5*vn(vWP.xz*1.3+vWP.y));
    diffuseColor.rgb = mix(raw, diffuseColor.rgb*(.965+.05*fbm(uv*2.5)), done);`,
  concrete: /* glsl */ `
    diffuseColor.rgb *= .72 + .5*fbm(uv*1.4+vSeed*3.);
    diffuseColor.rgb *= .93 + .1*vn(uv*26.);`,
  stone: /* glsl */ `
    float tone = h21(vec2(vSeed, 3.7));
    diffuseColor.rgb *= mix(vec3(.72,.70,.66), vec3(1.14,1.08,.98), tone);
    diffuseColor.rgb *= .68 + .6*fbm(uv*7.+vSeed*9.);`,
  timber: /* glsl */ `
    float w = .14; float id = floor(uv.x/w); float f = fract(uv.x/w);
    float tone = h21(vec2(id, vSeed+1.));
    diffuseColor.rgb *= .72 + .42*tone;
    diffuseColor.rgb *= .8 + .36*fbm(vec2(uv.x*34.+id*7., uv.y*1.6+tone*30.));
    float aa = clamp(fwidth(uv.x/w), 0., .5);
    diffuseColor.rgb *= mix(1., .3, (1.-smoothstep(.05,.05+aa+.03, min(f,1.-f))) * (1.-smoothstep(.2,.5,aa)));`,
  floor: /* glsl */ `
    float tone = h21(vec2(vSeed, 9.1));
    diffuseColor.rgb *= .76 + .36*tone;
    diffuseColor.rgb *= .8 + .36*fbm(vec2(vLP.x*1.7+tone*40., vLP.z*30.));`,
  marble: /* glsl */ `
    float v = fbm(uv*1.3 + 2.2*fbm(uv*1.1+vSeed));
    diffuseColor.rgb *= 1. - .5*smoothstep(.07,0.,abs(v-.5)) * (.35+.65*vn(uv*2.));`,
  paver: /* glsl */ `
    diffuseColor.rgb *= .84 + .2*h21(vec2(vSeed,2.3));
    diffuseColor.rgb *= .84 + .3*fbm(uv*3.5+vSeed*5.);`,
  fabric: /* glsl */ `
    diffuseColor.rgb *= .9 + .18*vn(uv*42.);`,
};

function patterned(mat: THREE.MeshStandardMaterial, kind: string, u: Uniforms) {
  const body = PATTERNS[kind];
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uFinish = u.uFinish;
    shader.uniforms.uNoise = u.uNoise;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vLP; varying vec3 vLN; varying vec3 vWP; varying float vSeed;`)
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        vLN = abs(normal);
        #ifdef USE_INSTANCING
          vLP = position * vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
          vWP = (modelMatrix * instanceMatrix * vec4(position,1.)).xyz;
          vSeed = float(gl_InstanceID % 977);
        #else
          vLP = position; vWP = (modelMatrix * vec4(position,1.)).xyz; vSeed = 1.;
        #endif`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>\nvarying vec3 vLP; varying vec3 vLN; varying vec3 vWP; varying float vSeed; uniform float uFinish;\n${NOISE}`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        { vec2 uv = vLN.y>.6 ? vLP.xz : (vLN.x>.6 ? vLP.zy : vLP.xy);
        ${body} }`,
      );
  };
  mat.customProgramCacheKey = () => `ll-${kind}`;
  return mat;
}

export function createMaterials(u: Uniforms) {
  const std = (color: string, roughness: number, extra: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness: 0, ...extra });

  const leaf = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  // Leaf cards borrow the canopy's overall normal, so foliage shades as a soft volume.
  leaf.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      "#include <normal_fragment_begin>",
      "#include <normal_fragment_begin>\nnormal = normalize(vNormal);",
    );
  };

  const mats = {
    plaster: patterned(std("#ffffff", 0.82), "plaster", u),
    concrete: patterned(std("#ffffff", 0.9), "concrete", u),
    stone: patterned(std("#ffffff", 0.88), "stone", u),
    timber: patterned(std("#ffffff", 0.62), "timber", u),
    floor: patterned(std("#ffffff", 0.5), "floor", u),
    marble: patterned(std("#ffffff", 0.22), "marble", u),
    paver: patterned(std("#ffffff", 0.8), "paver", u),
    fabric: patterned(std("#ffffff", 0.95), "fabric", u),
    matte: std("#ffffff", 0.75),
    metal: std("#ffffff", 0.42, { metalness: 0.55 }),
    brass: std("#ffffff", 0.3, { metalness: 0.85 }),
    steel: std("#ffffff", 0.6, { metalness: 0.35 }),
    crane: std("#d9a531", 0.6, { metalness: 0.2 }),
    glass: std("#a9c0c4", 0.05, { transparent: true, opacity: 0.2, depthWrite: false, metalness: 0.1, envMapIntensity: 2.2 }),
    lamp: std("#fff1d6", 0.6, { emissive: new THREE.Color("#ffc06a"), emissiveIntensity: 0.4 }),
    glow: std("#2a2117", 0.9, { emissive: new THREE.Color("#ffa94f"), emissiveIntensity: 0 }),
    plan: new THREE.MeshBasicMaterial({ color: "#e9c27c", toneMapped: false }),
    leaf,
  };
  return mats;
}

export type Materials = ReturnType<typeof createMaterials>;
