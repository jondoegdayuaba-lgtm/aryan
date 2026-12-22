// Shared helpers: cached geometry and materials, canvas textures, easing, noise.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const geoCache = new Map();
const matCache = new Map();

export function rbox(w, h, d, r = 0.12, seg = 2) {
  const key = `rb:${w}:${h}:${d}:${r}:${seg}`;
  if (!geoCache.has(key)) {
    const rr = Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3);
    geoCache.set(key, rr > 0.01 ? new RoundedBoxGeometry(w, h, d, seg, rr) : new THREE.BoxGeometry(w, h, d));
  }
  return geoCache.get(key);
}

export function geo(key, make) {
  if (!geoCache.has(key)) geoCache.set(key, make());
  return geoCache.get(key);
}

export function mat(color, opts = {}) {
  const key = `${color}:${JSON.stringify(opts)}`;
  if (!matCache.has(key)) {
    const o = { color, roughness: 0.62, metalness: 0, ...opts };
    if (o.emissive !== undefined && typeof o.emissive === 'number') o.emissive = new THREE.Color(o.emissive);
    matCache.set(key, new THREE.MeshStandardMaterial(o));
  }
  return matCache.get(key);
}

// A box mesh placed by its center; shadows on by default.
export function box(parent, w, h, d, color, x, y, z, opts = {}) {
  const { r = 0.1, matOpts = {}, cast = true, receive = true, material } = opts;
  const m = new THREE.Mesh(rbox(w, h, d, r), material || mat(color, matOpts));
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = receive;
  parent.add(m);
  return m;
}

export function canvasTex(w, h, draw, { repeat = null, srgb = true } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (t) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(t));
export const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const easeIn = (t) => Math.pow(clamp(t), 3);
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

export function v3(a) { return new THREE.Vector3(a[0], a[1], a[2]); }
export function lerpV(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }

// Smooth pseudo-random noise in [-1, 1] for handheld camera shake.
export function noise1(x, seed = 0) {
  const i = Math.floor(x), f = x - i;
  const h = (n) => { const s = Math.sin((n + seed * 101.3) * 127.1) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
  const u = f * f * (3 - 2 * f);
  return h(i) * (1 - u) + h(i + 1) * u;
}

// Deterministic RNG so every frame builds the same world.
export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function glowSprite() {
  return canvasTex(64, 64, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.35, 'rgba(255,255,255,0.55)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}

// Floating glowing specks (fireflies / dust) that drift with time.
export function particles(parent, { count = 200, box: b = [40, 12, 40], center = [0, 6, 0], color = 0x9fe8ff,
  size = 0.35, seed = 7, opacity = 0.9 } = {}) {
  const r = rng(seed);
  const base = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    base[i * 3] = center[0] + (r() - 0.5) * b[0];
    base[i * 3 + 1] = center[1] + (r() - 0.5) * b[1];
    base[i * 3 + 2] = center[2] + (r() - 0.5) * b[2];
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(base.slice(), 3));
  const m = new THREE.PointsMaterial({ color, size, map: glowSprite(), transparent: true, opacity,
    depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
  // keep specks that drift right past the camera from turning into screen-filling blobs
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <fog_vertex>',
      'gl_PointSize = min(gl_PointSize, 34.0);\n#include <fog_vertex>');
  };
  const p = new THREE.Points(g, m);
  p.frustumCulled = false;
  parent.add(p);
  p.userData.update = (t) => {
    const a = g.attributes.position.array;
    for (let i = 0; i < count; i++) {
      a[i * 3] = base[i * 3] + Math.sin(t * 0.4 + i) * 0.6;
      a[i * 3 + 1] = base[i * 3 + 1] + Math.sin(t * 0.7 + i * 1.7) * 0.5;
      a[i * 3 + 2] = base[i * 3 + 2] + Math.cos(t * 0.35 + i * 0.6) * 0.6;
    }
    g.attributes.position.needsUpdate = true;
  };
  return p;
}

// Vertical gradient sky dome.
export function skyDome(parent, top, bottom, radius = 900) {
  const g = new THREE.SphereGeometry(radius, 32, 16);
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(top) }, bottom: { value: new THREE.Color(bottom) } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: 'uniform vec3 top; uniform vec3 bottom; varying vec3 vP; void main(){ float h = clamp(vP.y*1.6+0.15,0.0,1.0); gl_FragColor = vec4(mix(bottom, top, pow(h,0.8)),1.0); }',
  });
  const s = new THREE.Mesh(g, m);
  s.renderOrder = -10;
  parent.add(s);
  return s;
}

export function stars(parent, count = 500, seed = 3) {
  const r = rng(seed);
  const p = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const th = r() * Math.PI * 2, ph = r() * 0.45 + 0.08;
    p[i * 3] = Math.cos(th) * Math.cos(ph) * 800;
    p[i * 3 + 1] = Math.sin(ph) * 800;
    p[i * 3 + 2] = Math.sin(th) * Math.cos(ph) * 800;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, fog: false,
    transparent: true, opacity: 0.85, map: glowSprite(), depthWrite: false });
  const s = new THREE.Points(g, m);
  parent.add(s);
  return s;
}
