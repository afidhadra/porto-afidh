<script setup lang="ts">
import * as THREE from "three";
import { GPUComputationRenderer } from "three/addons/misc/GPUComputationRenderer.js";
import { site } from "~/data/content";
import { useMenuOpen, useTerminalOpen } from "~/composables/useSiteUi";

const route = useRoute();
const menuOpen = useMenuOpen();
const terminalOpen = useTerminalOpen();

/**
 * Global GPU particle layer.
 *
 * 20,736 points live in float ping-pong textures (position + velocity).
 * A velocity shader steers every point toward a target point-cloud texture;
 * a position shader integrates velocity. The points shader samples those
 * textures, snaps gl_Position to a pixel grid (dot-matrix look) and shades
 * each dot from its surface normal. Sections register a target shape via
 * `data-particle` attributes; the cloud morphs between shapes on scroll.
 */

const SIZE = 144; // 144 x 144 = 20,736 particles
const COUNT = SIZE * SIZE;

type P3 = { x: number; y: number; z: number; nx: number; ny: number; nz: number; cr?: number; cg?: number; cb?: number };
type ShapeData = { positions: Float32Array; normals: Float32Array; colors: Float32Array };

const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const frac = (n: number) => n - Math.floor(n);

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rngFor(name: string) {
  let h = 2166136261;
  for (let i = 0; i < name.length; i++) h = Math.imul(h ^ name.charCodeAt(i), 16777619);
  return mulberry32(h >>> 0);
}

function norm3(x: number, y: number, z: number) {
  const d = Math.hypot(x, y, z) || 1;
  return { nx: x / d, ny: y / d, nz: z / d };
}

function buildData(pts: P3[], rng: () => number): ShapeData {
  const clean = pts.filter((p) => [p.x, p.y, p.z, p.nx, p.ny, p.nz].every(Number.isFinite));
  const src = clean.length ? clean : sphereRaw(COUNT);
  const xs = src.map((p) => p.x), ys = src.map((p) => p.y), zs = src.map((p) => p.z);
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2;
  const cy = (Math.max(...ys) + Math.min(...ys)) / 2;
  const cz = (Math.max(...zs) + Math.min(...zs)) / 2;
  const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 1e-6);
  const positions = new Float32Array(COUNT * 3);
  const normals = new Float32Array(COUNT * 3);
  const colors = new Float32Array(COUNT * 3);
  const jitter = src.length < COUNT ? 0.006 : 0;
  for (let i = 0; i < COUNT; i++) {
    const p = src[Math.floor((i / COUNT) * src.length)]!;
    positions[i * 3] = ((p.x - cx) / span) * 2 + (rng() - 0.5) * jitter;
    positions[i * 3 + 1] = ((p.y - cy) / span) * 2 + (rng() - 0.5) * jitter;
    positions[i * 3 + 2] = ((p.z - cz) / span) * 2 + (rng() - 0.5) * jitter;
    const n = norm3(p.nx, p.ny, p.nz);
    normals[i * 3] = n.nx;
    normals[i * 3 + 1] = n.ny;
    normals[i * 3 + 2] = n.nz;
    colors[i * 3] = p.cr ?? 1;
    colors[i * 3 + 1] = p.cg ?? 1;
    colors[i * 3 + 2] = p.cb ?? 1;
  }
  return { positions, normals, colors };
}

/* ---------------- original parametric point-cloud generators ---------------- */

function sphereRaw(count: number): P3[] {
  const pts: P3[] = [];
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / Math.max(1, count - 1)) * 2;
    const rad = Math.sqrt(Math.max(0, 1 - y * y));
    const th = GOLDEN * i;
    const x = Math.cos(th) * rad, z = Math.sin(th) * rad;
    pts.push({ x, y, z, ...norm3(x, y, z) });
  }
  return pts;
}

function flowerRaw(count: number): P3[] {
  const pts: P3[] = [];
  const blossom = Math.round(count * 0.62);
  for (let i = 0; i < blossom; i++) {
    const a = i * GOLDEN;
    const r = Math.sqrt(i / blossom) * 0.52 * (0.84 + 0.16 * Math.sin(5 * a));
    pts.push({ x: Math.cos(a) * r, y: 0.36 + Math.sin(a) * r * 0.85, z: 0.18 * Math.sin(a * 0.5) * r, ...norm3(Math.cos(a) * 0.25, Math.sin(a) * 0.25, 1) });
  }
  const stem = Math.round(count * 0.18);
  for (let i = 0; i < stem; i++) {
    const t = i / stem;
    pts.push({ x: 0.07 * Math.sin(t * 2.4), y: 0.34 - t * 1.0, z: 0, nx: 0, ny: 0, nz: 1 });
  }
  const leaf = Math.round(count * 0.1);
  for (const [cx, cy, rot] of [[-0.3, -0.28, -0.6], [0.32, -0.46, 0.6]] as const) {
    for (let i = 0; i < leaf; i++) {
      const a = i * GOLDEN;
      const r = Math.sqrt(i / leaf) * 0.3;
      const lx = Math.cos(a) * r, ly = Math.sin(a) * r * 0.38;
      pts.push({ x: cx + lx * Math.cos(rot) - ly * Math.sin(rot), y: cy + lx * Math.sin(rot) + ly * Math.cos(rot), z: 0.04, nx: 0, ny: 0, nz: 1 });
    }
  }
  return pts;
}

function torusRaw(count: number): P3[] {
  const pts: P3[] = [];
  const R = 0.58, r = 0.3;
  for (let i = 0; i < count; i++) {
    const u = i * GOLDEN;
    const v = frac(i * 0.6180339) * Math.PI * 2;
    const ring = R + r * Math.cos(v);
    pts.push({ x: ring * Math.cos(u), y: ring * Math.sin(u), z: r * Math.sin(v), ...norm3(Math.cos(v) * Math.cos(u), Math.cos(v) * Math.sin(u), Math.sin(v)) });
  }
  return pts;
}

function cubeRaw(count: number, size = 0.62, cy = 0, rng: () => number): P3[] {
  const pts: P3[] = [];
  const faces = [
    { n: [1, 0, 0], u: [0, 1, 0], v: [0, 0, 1] }, { n: [-1, 0, 0], u: [0, 1, 0], v: [0, 0, -1] },
    { n: [0, 1, 0], u: [1, 0, 0], v: [0, 0, -1] }, { n: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1] },
    { n: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] }, { n: [0, 0, -1], u: [-1, 0, 0], v: [0, 1, 0] },
  ];
  const per = Math.floor(count / 6);
  const grid = Math.max(2, Math.round(Math.sqrt(per)));
  const step = (2 * size) / grid;
  for (const f of faces) {
    for (let i = 0; i < per; i++) {
      const ga = i % grid;
      const gb = Math.floor(i / grid) % grid;
      const u = -size + (ga + 0.5) * step + (rng() - 0.5) * step * 0.7;
      const v = -size + (gb + 0.5) * step + (rng() - 0.5) * step * 0.7;
      pts.push({
        x: f.n[0]! * size + f.u[0]! * u + f.v[0]! * v,
        y: cy + f.n[1]! * size + f.u[1]! * u + f.v[1]! * v,
        z: f.n[2]! * size + f.u[2]! * u + f.v[2]! * v,
        nx: f.n[0]!, ny: f.n[1]!, nz: f.n[2]!,
      });
    }
  }
  return pts;
}

function giftRaw(count: number, rng: () => number): P3[] {
  const pts = cubeRaw(Math.round(count * 0.72), 0.5, -0.18, rng);
  const ribbon = Math.round(count * 0.18);
  for (let i = 0; i < ribbon; i++) {
    const y = -0.68 + frac(i * 0.6180339) * 0.95;
    const side = i % 2 ? 1 : -1;
    pts.push({ x: (rng() - 0.5) * 0.16, y, z: side * 0.5, nx: 0, ny: 0, nz: side });
    pts.push({ x: (rng() - 0.5) * 1.0, y: -0.18 + (rng() - 0.5) * 0.16, z: (rng() - 0.5) * 1.0, nx: 0, ny: 0, nz: 1 });
  }
  const bow = Math.round(count * 0.1);
  for (let i = 0; i < bow; i++) {
    const a = (i / bow) * Math.PI * 2;
    const loopSide = i % 2 ? 1 : -1;
    pts.push({ x: loopSide * 0.16 + Math.cos(a) * 0.15, y: 0.42 + Math.sin(a) * 0.09, z: Math.sin(a * 2) * 0.05, ...norm3(Math.cos(a), Math.sin(a), 0.4) });
  }
  return pts;
}

function coinRaw(count: number): P3[] {
  const pts: P3[] = [];
  const face = Math.round(count * 0.4);
  for (const side of [1, -1]) {
    for (let i = 0; i < face; i++) {
      const r = Math.sqrt(i / face) * 0.62;
      const a = i * GOLDEN;
      pts.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, z: side * 0.09, nx: 0, ny: 0, nz: side });
    }
  }
  const rim = Math.max(0, count - face * 2);
  for (let i = 0; i < rim; i++) {
    const a = (i / rim) * Math.PI * 2;
    pts.push({ x: Math.cos(a) * 0.62, y: Math.sin(a) * 0.62, z: (frac(i * 0.37) - 0.5) * 0.18, ...norm3(Math.cos(a), Math.sin(a), 0) });
  }
  return pts;
}

function domeRaw(count: number): P3[] {
  const pts: P3[] = [];
  const dome = Math.round(count * 0.74);
  for (let i = 0; i < dome; i++) {
    const phi = Math.acos(Math.min(1, Math.max(-1, 1 - (i / dome) * 0.95)));
    const th = i * GOLDEN;
    const x = Math.sin(phi) * Math.cos(th) * 0.62;
    const z = Math.sin(phi) * Math.sin(th) * 0.62;
    const y = Math.cos(phi) * 0.55 - 0.08;
    pts.push({ x, y, z, ...norm3(x, y + 0.08, z) });
  }
  const brim = Math.max(0, count - dome);
  for (let i = 0; i < brim; i++) {
    const r = 0.6 + frac(i * 0.6180339) * 0.22;
    const a = i * GOLDEN;
    pts.push({ x: Math.cos(a) * r, y: -0.08, z: Math.sin(a) * r, nx: 0, ny: 1, nz: 0 });
  }
  return pts;
}

function pylonRaw(count: number): P3[] {
  const pts: P3[] = [];
  const levels = 16;
  const per = Math.floor((count * 0.7) / levels);
  for (let l = 0; l < levels; l++) {
    const t = l / (levels - 1);
    const y = -0.8 + t * 1.6;
    const r = 0.52 - t * 0.34;
    for (let i = 0; i < per; i++) {
      const a = (i / per) * Math.PI * 2 + l * 0.35;
      pts.push({ x: Math.cos(a) * r, y, z: Math.sin(a) * r, ...norm3(Math.cos(a), 0.25, Math.sin(a)) });
    }
  }
  const braces = Math.max(0, count - pts.length);
  for (let i = 0; i < braces; i++) {
    const seg = Math.floor(frac(i * 0.754877666 + 0.21) * (levels - 1));
    const t = frac(i * 0.754877666);
    const y1 = -0.8 + (seg / (levels - 1)) * 1.6;
    const y2 = -0.8 + ((seg + 1) / (levels - 1)) * 1.6;
    const a1 = seg * 0.35, a2 = a1 + Math.PI * 0.7;
    const r1 = 0.52 - (seg / (levels - 1)) * 0.34;
    const r2 = 0.52 - ((seg + 1) / (levels - 1)) * 0.34;
    pts.push({
      x: Math.cos(a1) * r1 * (1 - t) + Math.cos(a2) * r2 * t,
      y: y1 * (1 - t) + y2 * t,
      z: Math.sin(a1) * r1 * (1 - t) + Math.sin(a2) * r2 * t,
      nx: 0, ny: 0.4, nz: 1,
    });
  }
  return pts;
}

function asteriskRaw(count: number, rng: () => number): P3[] {
  const pts: P3[] = [];
  for (let i = 0; i < count; i++) {
    const bar = i % 3;
    const t = frac(i * 0.6180339) * 2 - 1;
    const thick = (rng() - 0.5) * 0.16;
    const depth = rng() > 0.5 ? 0.1 : -0.1;
    const ang = (bar * Math.PI) / 3;
    pts.push({
      x: Math.cos(ang) * t * 0.85 + Math.cos(ang + Math.PI / 2) * thick,
      y: Math.sin(ang) * t * 0.85 + Math.sin(ang + Math.PI / 2) * thick,
      z: depth, nx: 0, ny: 0, nz: 1,
    });
  }
  return pts;
}

function typewriterRaw(count: number): P3[] {
  const pts: P3[] = [];
  const paper = Math.round(count * 0.34);
  for (let i = 0; i < paper; i++) {
    const x = (frac(i * 0.754877) - 0.5) * 0.95;
    const y = 0.25 + frac(i * 0.31831) * 0.75;
    pts.push({ x, y, z: -0.3 - (y - 0.25) * 0.4, ...norm3(0, 0.37, 0.93) });
  }
  const body = Math.round(count * 0.36);
  for (let i = 0; i < body; i++) {
    const t = frac(i * 0.56984);
    const y = -0.55 + t * 0.75;
    const half = 0.42 + t * 0.12;
    const x = (frac(i * 0.754877 + 0.13) - 0.5) * 2 * half;
    pts.push({ x, y, z: 0.28, ...norm3(0, 0.2, 0.98) });
  }
  const keys = Math.round(count * 0.24);
  for (let i = 0; i < keys; i++) {
    const row = i % 3;
    const x = (frac(i * 0.754877 + row * 0.07) - 0.5) * 0.85;
    pts.push({ x, y: -0.12 - row * 0.13, z: 0.4 - row * 0.06, ...norm3(0, 0.6, 0.8) });
  }
  const knobs = Math.max(0, count - pts.length);
  for (let i = 0; i < knobs; i++) {
    const side = i % 2 ? 1 : -1;
    const a = (i / Math.max(1, knobs)) * Math.PI * 2;
    pts.push({ x: side * 0.6, y: 0.3 + Math.cos(a) * 0.09, z: -0.18 + Math.sin(a) * 0.09, ...norm3(side, 0.2, 0.2) });
  }
  return pts;
}

function textRaw(lines: string[], fontPx: number): P3[] {
  const c = document.createElement("canvas");
  c.width = 1000;
  c.height = lines.length * 210;
  const g = c.getContext("2d");
  if (!g) return sphereRaw(COUNT);
  g.clearRect(0, 0, c.width, c.height);
  g.fillStyle = "#fff";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = `800 ${fontPx}px 'Plus Jakarta Sans', sans-serif`;
  lines.forEach((line, i) => g.fillText(line, c.width / 2, 105 + i * 210));
  const img = g.getImageData(0, 0, c.width, c.height).data;
  const pts: P3[] = [];
  for (let y = 0; y < c.height; y += 4) {
    for (let x = 0; x < c.width; x += 4) {
      if (img[(y * c.width + x) * 4 + 3]! > 128) {
        pts.push({ x: x / c.width, y: -y / c.width, z: 0, nx: 0, ny: 0, nz: 1 });
      }
    }
  }
  return pts.length ? pts : sphereRaw(COUNT);
}

let rosePointCache: P3[] | null = null;

function sampleRoseImage(img: HTMLImageElement): P3[] {
  const W = Math.min(520, img.naturalWidth || 520);
  const H = Math.round((W * (img.naturalHeight || 800)) / (img.naturalWidth || 520));
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (!g) return [];
  g.drawImage(img, 0, 0, W, H);
  const data = g.getImageData(0, 0, W, H).data;
  const lum = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) {
    lum[i] = (0.299 * data[i * 4]! + 0.587 * data[i * 4 + 1]! + 0.114 * data[i * 4 + 2]!) / 255;
  }
  const pts: P3[] = [];
  const col = new THREE.Color();
  for (let y = 0; y < H; y += 2) {
    for (let x = 0; x < W; x += 2) {
      const i = (y * W + x) * 4;
      const r = data[i]!, gg = data[i + 1]!, b = data[i + 2]!;
      if (data[i + 3]! < 200) continue;
      const mx = Math.max(r, gg, b);
      const mn = Math.min(r, gg, b);
      const lumv = lum[y * W + x]!;
      const sat = mx > 0 ? (mx - mn) / mx : 0;
      if (lumv > 0.8 && sat < 0.22) continue;
      const dx = lum[y * W + Math.min(x + 1, W - 1)]! - lum[y * W + Math.max(x - 1, 0)]!;
      const dy = lum[Math.min(y + 1, H - 1) * W + x]! - lum[Math.max(y - 1, 0) * W + x]!;
      col.setRGB(r / 255, gg / 255, b / 255, THREE.SRGBColorSpace);
      pts.push({
        x: x / W,
        y: -y / W,
        z: Math.max(0, 0.82 - lumv) * 0.45,
        ...norm3(dx * 2.4, -dy * 2.4, 1),
        cr: col.r, cg: col.g, cb: col.b,
      });
    }
  }
  return pts;
}

function roseRaw(count: number): P3[] {
  return rosePointCache?.length ? rosePointCache : flowerRaw(count);
}

interface Pose { build: () => ShapeData; spin: number; tilt: number; oscillate?: boolean; useColor?: boolean }
function pose(name: string, gen: (rng: () => number) => P3[], spin: number, tilt: number, oscillate = false, useColor = false): Pose {
  return { build: () => buildData(gen(rngFor(name)), rngFor(name + ":jitter")), spin, tilt, oscillate, useColor };
}
const POSES: Record<string, Pose> = {
  flower: pose("flower", (r) => flowerRaw(COUNT), 0, 0.32, true),
  rose: pose("rose", () => roseRaw(COUNT), 0, 0.14, true, true),
  torus: pose("torus", () => torusRaw(COUNT), 0.22, 0.95),
  sphere: pose("sphere", () => sphereRaw(COUNT), 0.18, 0.3),
  cube: pose("cube", (r) => cubeRaw(COUNT, 0.62, 0, r), 0.3, 0.45),
  gift: pose("gift", (r) => giftRaw(COUNT, r), 0.28, 0.35),
  coin: pose("coin", () => coinRaw(COUNT), 0.35, 0.25),
  dome: pose("dome", () => domeRaw(COUNT), 0.22, 0.5),
  pylon: pose("pylon", () => pylonRaw(COUNT), 0.25, 0.3),
  asterisk: pose("asterisk", (r) => asteriskRaw(COUNT, r), 0.4, 0.4),
  typewriter: pose("typewriter", () => typewriterRaw(COUNT), 0, 0.18),
  textname: pose("textname", () => textRaw([site.firstName, site.lastName], 170), 0, 0.1),
  textstack: pose("textstack", () => textRaw(["RUST", "GO · TS"], 150), 0, 0.1),
};

/* ---------------- shaders (written for this implementation) ---------------- */

const VELOCITY_FRAG = /* glsl */ `
uniform sampler2D uTargetFrom;
uniform sampler2D uTargetTo;
uniform float uSwitch;
uniform float uDelta;
uniform float uAttract;
uniform float uDamping;
uniform float uTime;
uniform vec3 uPointer;
uniform float uPointerForce;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  vec2 uv = gl_FragCoord.xy / resolution.xy;
  vec3 pos = texture2D(texturePosition, uv).xyz;
  vec3 vel = texture2D(textureVelocity, uv).xyz;

  vec3 target = mix(
    texture2D(uTargetFrom, uv).xyz,
    texture2D(uTargetTo, uv).xyz,
    uSwitch
  );
  vec3 toTarget = target - pos;
  float dist = length(toTarget);
  float pull = uAttract * (0.55 + 0.9 * smoothstep(0.0, 1.6, dist));
  vel += toTarget * pull * uDelta;

  vec3 wander = vec3(
    hash12(uv * 17.0 + fract(uTime * 0.13)),
    hash12(uv * 29.0 - fract(uTime * 0.11)),
    hash12(uv * 41.0 + fract(uTime * 0.09))
  ) - 0.5;
  vel += wander * 0.3 * uDelta;

  vec3 away = pos - uPointer;
  float pd = length(away);
  float pf = uPointerForce * (1.0 - smoothstep(0.0, 0.85, pd));
  vec3 dirOut = away / max(pd, 0.001);
  vec3 tangent = vec3(-dirOut.y, dirOut.x, 0.0);
  vel += dirOut * pf * 14.0 * uDelta;
  vel += tangent * pf * 5.0 * uDelta;

  vel *= exp(-uDamping * uDelta);
  float sp = length(vel);
  if (sp > 9.0) vel *= 9.0 / sp;

  gl_FragColor = vec4(vel, 1.0);
}
`;

const POSITION_FRAG = /* glsl */ `
uniform float uDelta;
void main() {
  vec2 uv = gl_FragCoord.xy / resolution.xy;
  vec3 pos = texture2D(texturePosition, uv).xyz;
  vec3 vel = texture2D(textureVelocity, uv).xyz;
  gl_FragColor = vec4(pos + vel * uDelta, 1.0);
}
`;

const POINTS_VERT = /* glsl */ `
attribute vec2 aRef;
uniform sampler2D uPosTex;
uniform sampler2D uVelTex;
uniform sampler2D uNormFrom;
uniform sampler2D uNormTo;
uniform float uSwitch;
uniform float uTime;
uniform vec2 uResolution;
uniform float uCell;
uniform sampler2D uColorFromTex;
uniform sampler2D uColorToTex;
uniform float uColorMixFrom;
uniform float uColorMixTo;
varying float vLight;
varying vec3 vColor;
varying float vColorMix;

void main() {
  vec3 pos = texture2D(uPosTex, aRef).xyz;
  vec3 vel = texture2D(uVelTex, aRef).xyz;
  vec3 nRaw = mix(
    texture2D(uNormFrom, aRef).xyz,
    texture2D(uNormTo, aRef).xyz,
    uSwitch
  );
  vec3 n = length(nRaw) > 0.0001 ? normalize(nRaw) : vec3(0.0, 0.0, 1.0);
  vColor = mix(
    texture2D(uColorFromTex, aRef).xyz,
    texture2D(uColorToTex, aRef).xyz,
    uSwitch
  );
  vColorMix = mix(uColorMixFrom, uColorMixTo, uSwitch);
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  vec3 vn = normalize(normalMatrix * n);
  vec3 lightDir = normalize(vec3(-0.45, 0.6, 0.8));
  float dif = max(dot(vn, lightDir), 0.0);
  vec3 viewDir = normalize(-mv.xyz);
  float rim = pow(1.0 - abs(dot(vn, viewDir)), 3.0);
  float twinkle = 0.88 + 0.12 * sin(uTime * 2.3 + (aRef.x + aRef.y) * 90.0);
  float motion = clamp(length(vel) * 0.22, 0.0, 0.35);
  vLight = clamp((0.13 + dif * 0.87 + rim * 0.3 + motion) * twinkle, 0.05, 1.0);

  vec4 clip = projectionMatrix * mv;
  vec2 px = (clip.xy / clip.w * 0.5 + 0.5) * uResolution;
  px = (floor(px / uCell) + 0.5) * uCell;
  clip.xy = (px / uResolution * 2.0 - 1.0) * clip.w;
  gl_Position = clip;
  gl_PointSize = uCell * mix(0.34, 0.72, vLight);
}
`;

const POINTS_FRAG = /* glsl */ `
uniform vec3 uColor;
varying float vLight;
varying vec3 vColor;
varying float vColorMix;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float r = 0.5 * mix(0.55, 1.0, vLight);
  if (dot(c, c) > r * r) discard;
  float a = mix(0.16, 1.0, pow(vLight, 1.5));
  vec3 col = mix(uColor, vColor * (0.35 + 0.75 * vLight), vColorMix);
  gl_FragColor = vec4(col, a);
  #include <colorspace_fragment>
}
`;

/* ---------------- three.js setup ---------------- */

const canvasRef = ref<HTMLCanvasElement | null>(null);
let renderer: THREE.WebGLRenderer | undefined;
let compute: GPUComputationRenderer | undefined;
let scene: THREE.Scene | undefined;
let camera: THREE.PerspectiveCamera | undefined;
let group: THREE.Group | undefined;
let pointsMat: THREE.ShaderMaterial | undefined;
let velUniforms: Record<string, THREE.IUniform> | undefined;
let posUniforms: Record<string, THREE.IUniform> | undefined;
let posVar: ReturnType<GPUComputationRenderer["addVariable"]> | undefined;
let velVar: ReturnType<GPUComputationRenderer["addVariable"]> | undefined;

let currentShape = "";
let mountedFlag = false;
let reduced = false;
let raf = 0;
let lastT = 0;
let elapsed = 0;
let spinAngle = 0.5;
let switchStart = 0;
let fromPosTex: THREE.DataTexture | undefined;
let fromNormTex: THREE.DataTexture | undefined;
let toPosTex: THREE.DataTexture | undefined;
let toNormTex: THREE.DataTexture | undefined;
let activePosTex: THREE.DataTexture | undefined;
let activeNormTex: THREE.DataTexture | undefined;
let fromData: ShapeData | undefined;
let toData: ShapeData | undefined;
let activeData: ShapeData | undefined;
let fromColorTex: THREE.DataTexture | undefined;
let toColorTex: THREE.DataTexture | undefined;
let activeColorTex: THREE.DataTexture | undefined;
let fromColorMix = 0;
let toColorMix = 0;
let activeColorMix = 0;
let switching = false;
let settledShape = "";
const poseCache = new Map<string, ShapeData>();

const pointerClient = { x: 0, y: 0, active: false };
let pointerForce = 0;
let lastPointerMoveT = -1e9;

function makeTextures(data: ShapeData) {
  const posArr = new Float32Array(COUNT * 4);
  const normArr = new Float32Array(COUNT * 4);
  const colorArr = new Float32Array(COUNT * 4);
  for (let i = 0; i < COUNT; i++) {
    posArr[i * 4] = data.positions[i * 3]!;
    posArr[i * 4 + 1] = data.positions[i * 3 + 1]!;
    posArr[i * 4 + 2] = data.positions[i * 3 + 2]!;
    posArr[i * 4 + 3] = 1;
    normArr[i * 4] = data.normals[i * 3]!;
    normArr[i * 4 + 1] = data.normals[i * 3 + 1]!;
    normArr[i * 4 + 2] = data.normals[i * 3 + 2]!;
    normArr[i * 4 + 3] = 1;
    colorArr[i * 4] = data.colors[i * 3]!;
    colorArr[i * 4 + 1] = data.colors[i * 3 + 1]!;
    colorArr[i * 4 + 2] = data.colors[i * 3 + 2]!;
    colorArr[i * 4 + 3] = 1;
  }
  const mk = (arr: Float32Array) => {
    const tex = new THREE.DataTexture(arr, SIZE, SIZE, THREE.RGBAFormat, THREE.FloatType);
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.needsUpdate = true;
    return tex;
  };
  return { posTex: mk(posArr), normTex: mk(normArr), colorTex: mk(colorArr) };
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function setSwitch(value: number) {
  if (velUniforms) velUniforms.uSwitch!.value = value;
  if (pointsMat) pointsMat.uniforms.uSwitch!.value = value;
}

function blendedData(a: ShapeData, b: ShapeData, t: number): ShapeData {
  const positions = new Float32Array(COUNT * 3);
  const normals = new Float32Array(COUNT * 3);
  const colors = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    for (let k = 0; k < 3; k++) {
      positions[i * 3 + k] = a.positions[i * 3 + k]! * (1 - t) + b.positions[i * 3 + k]! * t;
      normals[i * 3 + k] = a.normals[i * 3 + k]! * (1 - t) + b.normals[i * 3 + k]! * t;
      colors[i * 3 + k] = a.colors[i * 3 + k]! * (1 - t) + b.colors[i * 3 + k]! * t;
    }
    const n = norm3(normals[i * 3]!, normals[i * 3 + 1]!, normals[i * 3 + 2]!);
    normals[i * 3] = n.nx;
    normals[i * 3 + 1] = n.ny;
    normals[i * 3 + 2] = n.nz;
  }
  return { positions, normals, colors };
}

function disposeAll(...texs: (THREE.DataTexture | undefined)[]) {
  for (const t of new Set(texs)) t?.dispose();
}

function setShape(name: string, force = false) {
  if (!Object.hasOwn(POSES, name)) name = "flower";
  if (!force && name === currentShape) return;
  if (!velUniforms || !pointsMat) return;

  let data = poseCache.get(name);
  if (!data || force) {
    data = POSES[name]!.build();
    poseCache.set(name, data);
  }
  const { posTex: newPos, normTex: newNorm, colorTex: newColor } = makeTextures(data);
  currentShape = name;
  spinAngle = 0.5;

  // first shape: seed both ends of the morph with the same textures
  if (!activePosTex || !activeNormTex) {
    velUniforms.uTargetFrom!.value = newPos;
    velUniforms.uTargetTo!.value = newPos;
    pointsMat.uniforms.uNormFrom!.value = newNorm;
    pointsMat.uniforms.uNormTo!.value = newNorm;
    fromPosTex = toPosTex = activePosTex = newPos;
    fromNormTex = toNormTex = activeNormTex = newNorm;
    pointsMat.uniforms.uColorFromTex!.value = newColor;
    pointsMat.uniforms.uColorToTex!.value = newColor;
    fromColorTex = toColorTex = activeColorTex = newColor;
    fromColorMix = toColorMix = activeColorMix = POSES[name]!.useColor ? 1 : 0;
    pointsMat.uniforms.uColorMixFrom!.value = activeColorMix;
    pointsMat.uniforms.uColorMixTo!.value = activeColorMix;
    fromData = toData = activeData = data;
    switching = false;
    setSwitch(1);
    if (reduced) settle();
    return;
  }

  if (reduced) {
    const old = [activePosTex, activeNormTex, toPosTex, toNormTex, activeColorTex, toColorTex];
    velUniforms.uTargetFrom!.value = newPos;
    velUniforms.uTargetTo!.value = newPos;
    pointsMat.uniforms.uNormFrom!.value = newNorm;
    pointsMat.uniforms.uNormTo!.value = newNorm;
    fromPosTex = toPosTex = activePosTex = newPos;
    fromNormTex = toNormTex = activeNormTex = newNorm;
    pointsMat.uniforms.uColorFromTex!.value = newColor;
    pointsMat.uniforms.uColorToTex!.value = newColor;
    fromColorTex = toColorTex = activeColorTex = newColor;
    fromColorMix = toColorMix = activeColorMix = POSES[name]!.useColor ? 1 : 0;
    pointsMat.uniforms.uColorMixFrom!.value = activeColorMix;
    pointsMat.uniforms.uColorMixTo!.value = activeColorMix;
    fromData = toData = activeData = data;
    switching = false;
    setSwitch(1);
    disposeAll(...old.filter((t) => t !== newPos && t !== newNorm && t !== newColor));
    settle();
    return;
  }

  let startPosTex: THREE.DataTexture;
  let startNormTex: THREE.DataTexture;
  let startColorTex: THREE.DataTexture;
  let startColorMix: number;
  let startData: ShapeData;
  if (switching && fromData && toData && fromPosTex && toPosTex && fromNormTex && toNormTex) {
    // rapid re-target: snapshot the currently blended cloud as the new start
    const p = easeInOutCubic(Math.min(1, (performance.now() - switchStart) / 1150));
    const blended = blendedData(fromData, toData, p);
    const bt = makeTextures(blended);
    startPosTex = bt.posTex;
    startNormTex = bt.normTex;
    startColorTex = bt.colorTex;
    startColorMix = fromColorMix * (1 - p) + toColorMix * p;
    startData = blended;
    disposeAll(fromPosTex, toPosTex);
    disposeAll(fromNormTex, toNormTex);
    disposeAll(fromColorTex, toColorTex);
  } else {
    startPosTex = activePosTex;
    startNormTex = activeNormTex;
    startColorTex = activeColorTex!;
    startColorMix = activeColorMix;
    startData = activeData!;
  }
  velUniforms.uTargetFrom!.value = startPosTex;
  velUniforms.uTargetTo!.value = newPos;
  pointsMat.uniforms.uNormFrom!.value = startNormTex;
  pointsMat.uniforms.uNormTo!.value = newNorm;
  pointsMat.uniforms.uColorFromTex!.value = startColorTex;
  pointsMat.uniforms.uColorToTex!.value = newColor;
  pointsMat.uniforms.uColorMixFrom!.value = startColorMix;
  pointsMat.uniforms.uColorMixTo!.value = POSES[name]!.useColor ? 1 : 0;
  fromPosTex = startPosTex;
  fromNormTex = startNormTex;
  fromColorTex = startColorTex;
  fromColorMix = startColorMix;
  toColorMix = POSES[name]!.useColor ? 1 : 0;
  toPosTex = newPos;
  toNormTex = newNorm;
  toColorTex = newColor;
  fromData = startData;
  toData = data;
  switching = true;
  switchStart = performance.now();
  setSwitch(0);
}

function stepSimulation(dt: number) {
  if (!compute || !velUniforms || !posUniforms) return;
  velUniforms.uDelta!.value = dt;
  velUniforms.uTime!.value = elapsed;
  posUniforms.uDelta!.value = dt;
  compute.compute();
  if (pointsMat && posVar && velVar) {
    pointsMat.uniforms.uPosTex!.value = compute.getCurrentRenderTarget(posVar).texture;
    pointsMat.uniforms.uVelTex!.value = compute.getCurrentRenderTarget(velVar).texture;
    pointsMat.uniforms.uTime!.value = elapsed;
  }
}

function settle() {
  if (settledShape === currentShape && activePosTex) {
    applyPose(0);
    renderer?.render(scene!, camera!);
    return;
  }
  settledShape = currentShape;
  // reduced motion: run physics offline until the cloud rests, then render once
  for (let i = 0; i < 180; i++) {
    elapsed += 1 / 60;
    stepSimulation(1 / 60);
  }
  spinAngle = 0.5;
  applyPose(0);
  renderer?.render(scene!, camera!);
}

function applyPose(now: number) {
  if (!group) return;
  const pose = POSES[currentShape] ?? POSES.flower!;
  const yaw = pose.oscillate ? Math.sin(now * 0.0003) * 0.18 : spinAngle;
  group.rotation.order = "YXZ";
  group.rotation.y = yaw;
  group.rotation.x = pose.tilt;
}

function refreshAccent() {
  if (!pointsMat) return;
  const css = getComputedStyle(document.documentElement).getPropertyValue("--c-accent").trim();
  pointsMat.uniforms.uColor!.value = new THREE.Color(css || "#f97316");
}

function layout() {
  if (!renderer || !camera || !group || !pointsMat) return;
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  const visibleH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
  const visibleW = visibleH * camera.aspect;
  group.scale.setScalar(Math.min(visibleH * 0.26, visibleW * 0.38));
  group.position.set(w < 768 ? 0 : visibleW * 0.175, visibleH * 0.04, 0);
  const db = new THREE.Vector2();
  renderer.getDrawingBufferSize(db);
  (pointsMat.uniforms.uResolution!.value as THREE.Vector2).copy(db);
  const cssCell = Math.min(7, Math.max(3, Math.round(Math.min(w, h) / 165)));
  pointsMat.uniforms.uCell!.value = cssCell * renderer.getPixelRatio();
  refreshAccent();
  if (reduced) settle();
}

function updatePointerUniform(now: number) {
  if (!velUniforms || !camera || !group) return;
  if (menuOpen.value || terminalOpen.value) {
    (velUniforms.uPointer!.value as THREE.Vector3).set(99, 99, 99);
    velUniforms.uPointerForce!.value = 0;
    return;
  }
  const u = velUniforms.uPointer!.value as THREE.Vector3;
  if (!pointerClient.active) {
    u.set(99, 99, 99);
    velUniforms.uPointerForce!.value = 0;
    return;
  }
  const ndc = new THREE.Vector3(
    (pointerClient.x / window.innerWidth) * 2 - 1,
    -(pointerClient.y / window.innerHeight) * 2 + 1,
    0.5,
  ).unproject(camera);
  const dir = ndc.sub(camera.position).normalize();
  const dist = -camera.position.z / dir.z;
  const world = camera.position.clone().add(dir.multiplyScalar(dist));
  group.updateMatrixWorld(true);
  const local = group.worldToLocal(world);
  u.copy(local);
  const hovering = pointerClient.active && now - lastPointerMoveT < 3000;
  velUniforms.uPointerForce!.value = pointerForce + (hovering ? 0.65 : 0);
}

function animate(t: number) {
  if (!mountedFlag) return;
  const dt = Math.min(0.05, Math.max(0.001, (t - (lastT || t)) / 1000));
  lastT = t;
  elapsed = (elapsed + dt) % 3600;
  const pose = POSES[currentShape] ?? POSES.flower!;
  if (pose.spin) spinAngle += dt * pose.spin;

  if (switching) {
    const p = Math.min(1, (performance.now() - switchStart) / 1150);
    setSwitch(easeInOutCubic(p));
    if (p >= 1) {
      switching = false;
      const oldFromPos = fromPosTex;
      const oldFromNorm = fromNormTex;
      velUniforms!.uTargetFrom!.value = toPosTex;
      pointsMat!.uniforms.uNormFrom!.value = toNormTex;
      fromPosTex = toPosTex;
      fromNormTex = toNormTex;
      fromData = toData;
      activePosTex = toPosTex;
      activeNormTex = toNormTex;
      activeData = toData;
      const oldFromColor = fromColorTex;
      pointsMat!.uniforms.uColorFromTex!.value = toColorTex;
      pointsMat!.uniforms.uColorMixFrom!.value = toColorMix;
      fromColorTex = toColorTex;
      fromColorMix = toColorMix;
      activeColorTex = toColorTex;
      activeColorMix = toColorMix;
      setSwitch(1);
      if (oldFromPos && oldFromPos !== toPosTex) oldFromPos.dispose();
      if (oldFromNorm && oldFromNorm !== toNormTex) oldFromNorm.dispose();
      if (oldFromColor && oldFromColor !== toColorTex) oldFromColor.dispose();
    }
  }

  pointerForce *= Math.exp(-dt * 2.4);
  applyPose(t);
  updatePointerUniform(t);
  stepSimulation(dt);
  renderer?.render(scene!, camera!);
  raf = requestAnimationFrame(animate);
}

onMounted(() => {
  const canvas = canvasRef.value;
  if (!canvas) return;
  mountedFlag = true;
  reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "high-performance" });
  } catch {
    return;
  }
  renderer.setClearColor(0x000000, 0);
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 8;

  compute = new GPUComputationRenderer(SIZE, SIZE, renderer);
  const glCtx = renderer.getContext();
  if (!glCtx.getExtension("EXT_color_buffer_float") && !glCtx.getExtension("EXT_color_buffer_half_float")) {
    compute.setDataType(THREE.HalfFloatType);
  }
  const dtPos = compute.createTexture();
  const dtVel = compute.createTexture();
  const rng = mulberry32(1337);
  {
    const p = dtPos.image.data as Float32Array;
    const v = dtVel.image.data as Float32Array;
    for (let i = 0; i < COUNT; i++) {
      const th = rng() * Math.PI * 2;
      const ph = Math.acos(2 * rng() - 1);
      const r = 0.4 + rng() * 1.4;
      p[i * 4] = r * Math.sin(ph) * Math.cos(th);
      p[i * 4 + 1] = r * Math.sin(ph) * Math.sin(th);
      p[i * 4 + 2] = r * Math.cos(ph);
      p[i * 4 + 3] = 1;
      v[i * 4 + 3] = 1;
    }
    dtPos.needsUpdate = true;
    dtVel.needsUpdate = true;
  }
  velVar = compute.addVariable("textureVelocity", VELOCITY_FRAG, dtVel);
  posVar = compute.addVariable("texturePosition", POSITION_FRAG, dtPos);
  compute.setVariableDependencies(velVar, [posVar, velVar]);
  compute.setVariableDependencies(posVar, [posVar, velVar]);
  velUniforms = velVar.material.uniforms as Record<string, THREE.IUniform>;
  posUniforms = posVar.material.uniforms as Record<string, THREE.IUniform>;
  velUniforms.uTargetFrom = { value: null };
  velUniforms.uTargetTo = { value: null };
  velUniforms.uSwitch = { value: 1 };
  velUniforms.uDelta = { value: 0 };
  velUniforms.uAttract = { value: 42 };
  velUniforms.uDamping = { value: 5.2 };
  velUniforms.uTime = { value: 0 };
  velUniforms.uPointer = { value: new THREE.Vector3(99, 99, 99) };
  velUniforms.uPointerForce = { value: 0 };
  posUniforms.uDelta = { value: 0 };
  const initError = compute.init();
  if (initError !== null) {
    console.error(initError);
    renderer.dispose();
    return;
  }

  // points geometry with per-particle texture reference
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3));
  const refs = new Float32Array(COUNT * 2);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const i = y * SIZE + x;
      refs[i * 2] = (x + 0.5) / SIZE;
      refs[i * 2 + 1] = (y + 0.5) / SIZE;
    }
  }
  geo.setAttribute("aRef", new THREE.BufferAttribute(refs, 2));
  pointsMat = new THREE.ShaderMaterial({
    vertexShader: POINTS_VERT,
    fragmentShader: POINTS_FRAG,
    uniforms: {
      uPosTex: { value: null },
      uVelTex: { value: null },
      uNormFrom: { value: null },
      uNormTo: { value: null },
      uColorFromTex: { value: null },
      uColorToTex: { value: null },
      uColorMixFrom: { value: 0 },
      uColorMixTo: { value: 0 },
      uSwitch: { value: 1 },
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uCell: { value: 8 },
      uColor: { value: new THREE.Color("#f97316") },
    },
    transparent: true,
    depthWrite: false,
    depthTest: false,
  });
  const points = new THREE.Points(geo, pointsMat);
  points.frustumCulled = false;
  group = new THREE.Group();
  group.add(points);
  scene.add(group);

  const roseImg = new Image();
  roseImg.src = "/images/rose.svg";
  roseImg.decode().then(() => {
    if (!mountedFlag) return;
    rosePointCache = sampleRoseImage(roseImg);
    if (currentShape === "rose") {
      poseCache.delete("rose");
      setShape("rose", true);
    }
  }).catch(() => undefined);

  currentShape = "";
  setShape("rose");
  layout();
  if (reduced) settle();
  else raf = requestAnimationFrame(animate);

  document.fonts?.ready.then(() => {
    if (!mountedFlag) return;
    if (currentShape.startsWith("text")) {
      poseCache.delete(currentShape);
      setShape(currentShape, true);
    }
  }).catch(() => undefined);

  // section-driven shape claims
  let io: IntersectionObserver | undefined;
  io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          const shape = (e.target as HTMLElement).dataset.particle;
          if (shape) setShape(shape);
        }
      }
    },
    { rootMargin: "-40% 0px -50% 0px" },
  );
  const observed = new Set<Element>();
  const observeSections = () => {
    for (const el of [...observed]) {
      if (!el.isConnected) {
        io?.unobserve(el);
        observed.delete(el);
      }
    }
    document.querySelectorAll("[data-particle]").forEach((el) => {
      if (!observed.has(el)) {
        observed.add(el);
        io?.observe(el);
      }
    });
  };
  observeSections();
  const stopRouteWatch = watch(
    () => route.path,
    async () => {
      await nextTick();
      observeSections();
    },
  );

  const onResize = () => layout();
  const onPointerMove = (e: PointerEvent) => {
    pointerClient.x = e.clientX;
    pointerClient.y = e.clientY;
    pointerClient.active = true;
    lastPointerMoveT = performance.now();
    pointerForce = Math.max(pointerForce, 0.5);
  };
  const onPointerDown = (e: PointerEvent) => {
    pointerClient.x = e.clientX;
    pointerClient.y = e.clientY;
    pointerClient.active = true;
    lastPointerMoveT = performance.now();
    pointerForce = 2.2;
  };
  const themeObs = new MutationObserver(() => refreshAccent());
  themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  window.addEventListener("resize", onResize);
  const onPointerGone = () => {
    pointerClient.active = false;
  };
  const onPointerOut = (e: PointerEvent) => {
    if (!e.relatedTarget) pointerClient.active = false;
  };
  const onPointerUp = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") pointerClient.active = false;
  };
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerdown", onPointerDown);
  const onParticleEvent = (e: Event) => {
    const detail = (e as CustomEvent<string>).detail;
    if (typeof detail === "string" && detail) setShape(detail);
  };
  window.addEventListener("porto:particle", onParticleEvent as EventListener);
  window.addEventListener("pointerout", onPointerOut);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("blur", onPointerGone);

  onBeforeUnmount(() => {
    mountedFlag = false;
    cancelAnimationFrame(raf);
    io?.disconnect();
    stopRouteWatch();
    themeObs.disconnect();
    window.removeEventListener("resize", onResize);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerdown", onPointerDown);
    window.removeEventListener("porto:particle", onParticleEvent as EventListener);
    window.removeEventListener("pointerout", onPointerOut);
    window.removeEventListener("pointerup", onPointerUp);
    window.removeEventListener("blur", onPointerGone);
    pointsMat?.uniforms.uNormFrom?.value?.dispose?.();
    pointsMat?.uniforms.uNormTo?.value?.dispose?.();
    velUniforms?.uTargetFrom?.value?.dispose?.();
    velUniforms?.uTargetTo?.value?.dispose?.();
    pointsMat?.uniforms.uColorFromTex?.value?.dispose?.();
    pointsMat?.uniforms.uColorToTex?.value?.dispose?.();
    geo.dispose();
    pointsMat?.dispose();
    compute?.dispose();
    renderer?.dispose();
  });
});
</script>

<template>
  <canvas
    ref="canvasRef"
    class="pointer-events-none fixed inset-0 z-[1] h-full w-full"
    aria-hidden="true"
  />
</template>
