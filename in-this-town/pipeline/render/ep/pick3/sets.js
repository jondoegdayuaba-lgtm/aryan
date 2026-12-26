// Sets for "You Pick What Happens #3: A jellyfish stings Kai" (the cartoon version; our own bright blocky style).
// A sunny cartoon beach: pale sand that slopes into a turquoise sea with gentle low-poly waves, foam at the waterline,
// a striped beach towel with Kai's red backpack, his boots and his blue water bottle (the bottle matters for option A),
// a beach umbrella, palm trees, a little sandcastle. Kai (our own explorer kid, the face of the series): messy brown
// hair, freckles, the open olive short-sleeved shirt over the mustard tee, khaki cargo shorts rolled up, barefoot for
// the sea (his boots wait on the towel). The jellyfish: cute, translucent, blocky (a stepped dome bell, pink
// inner glow, a frilly rim, wavy oral arms and long trailing tentacles), with its own friendly face system.
// The cutaway lab (under the beach, inside its own backdrop): a giant tentacle covered in tiny harpoon capsules, and
// one big capsule (a coiled spring with a harpoon inside, a lid and a trigger hair) below a slice of Kai's skin.
import * as THREE from 'three';
import { box, mat, geo, canvasTex, rng, clamp, lerp, glowSprite, rbox } from '/src/lib.js';
import { Character } from '/src/char.js';
import * as K from '/src/kit.js';

// ---------- layout ----------
export const SEA_KAI = [-14, -6.2];     // Kai splashing in the sea (knee-deep), facing +z (the beach)
export const TOWEL = [1.0, 3.2];          // the towel's centre (long side along x)
export const SIT = [0.2, 3.2];            // where Kai sits on the towel, facing +x
export const SIT_Y = -1.34;               // root height (above the ground) that seats a character
export const BOTTLE = [1.55, 4.15];       // the water bottle standing on the towel, by Kai's left side
export const KNEEL = [0.6, -0.95];        // Kai kneeling at the water's edge (option B), facing +x
export const SHORE_KAI = [0.9, 0.9];      // Kai standing on the wet sand for the vote
export const LY = -300;                   // the cutaway lab sits under the beach, inside its own backdrop
export const LAB = [0, 0];                // the giant tentacle (x, z; at height LY)
export const BIG = [40, 0];               // the big capsule and the skin slice

// the sand: a beach that slopes into the sea (the waterline is z = 0), flat where the towel is
export function sandH(z) {
  if (z >= 0) { const k = Math.min(1, z / 1.8); return 0.55 * (1 - (1 - k) * (1 - k)); }
  if (z > -2.1) return z * 0.42;                       // the shore slope
  if (z > -12) return -0.88 - (-2.1 - z) * 0.004;      // a shallow sandy shelf (knee-deep)
  return Math.max(-4, -0.92 + (z + 12) * 0.12);
}
// the sea's surface (gentle rolling waves toward the shore)
export function seaY(x, z, T) {
  const near = clamp((z + 26) / 10);
  return 0.045 * Math.sin(0.9 * z - 1.7 * T) * near + 0.03 * Math.sin(0.55 * x + 0.35 * z + 1.1 * T) + 0.018 * Math.sin(1.7 * x - 0.9 * z - 2.3 * T);
}

// ---------- looks ----------
const SKIN_C = 0xf3c9a2;
export const KAI_LOOK = { roblox: true, tee: true, skin: SKIN_C, hair: 0x6b3f22, hairStyle: 'messy', shirt: 0xe8b23a, sleeve: 0x6f7d3c,
  pants: 0xc9b27c, shoes: 0x7a4a26, sole: 0x3a2414 };
const TX = new Map();
const tx = (k, f) => { if (!TX.has(k)) TX.set(k, f()); return TX.get(k); };

// ---------- textures ----------
const sandTex = () => tx('sand', () => canvasTex(256, 256, (g) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256);
  const r = rng(12);
  for (let k = 0; k < 900; k++) { const v = 200 + Math.floor(r() * 55); g.fillStyle = `rgba(${v - 30},${v - 50},${v - 110},${0.25 + r() * 0.3})`; g.fillRect(r() * 256, r() * 256, 2 + r() * 3, 2 + r() * 3); }
}, { repeat: [60, 60] }));
const towelTex = () => tx('towel', () => canvasTex(256, 256, (g) => {
  const cols = ['#ffd23f', '#1fb5c9', '#ffffff', '#1fb5c9', '#ffd23f', '#ff6f91', '#ffd23f', '#1fb5c9'];
  cols.forEach((c, i) => { g.fillStyle = c; g.fillRect(i * 32, 0, 32, 256); });
  g.fillStyle = 'rgba(255,255,255,0.18)'; for (let y = 0; y < 256; y += 8) g.fillRect(0, y, 256, 3);
}));
const umbTex = () => tx('umb', () => canvasTex(512, 64, (g) => {
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#ff4f5e'; g.fillRect(i * 64, 0, 64, 64); }
}));
const decalTex = () => tx('freckles', () => canvasTex(512, 512, (g) => {
  g.clearRect(0, 0, 512, 512);
  g.fillStyle = 'rgba(176,104,60,0.75)';
  for (const [x, y, r] of [[110, 318, 7], [134, 304, 6], [148, 330, 6], [122, 340, 5], [96, 334, 5], [402, 318, 7], [378, 304, 6], [364, 330, 6], [390, 340, 5], [416, 334, 5], [238, 300, 4], [256, 292, 4], [274, 300, 4]]) {
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
}));
// the sting mark on his shin: soft red tentacle lines, cartoon, not gory
const weltTex = () => tx('welt', () => canvasTex(256, 256, (g) => {
  g.clearRect(0, 0, 256, 256); g.lineCap = 'round';
  const blot = g.createRadialGradient(128, 130, 10, 128, 130, 120); blot.addColorStop(0, 'rgba(255,90,90,0.55)'); blot.addColorStop(1, 'rgba(255,90,90,0)');
  g.fillStyle = blot; g.fillRect(0, 0, 256, 256);
  for (const [y0, a, w] of [[70, 18, 16], [128, 22, 18], [186, 16, 14]]) {
    g.strokeStyle = 'rgba(226,52,64,0.95)'; g.lineWidth = w;
    g.beginPath(); g.moveTo(20, y0); for (let x = 20; x <= 236; x += 6) g.lineTo(x, y0 + Math.sin(x / 26) * a * 0.6 + (x - 128) * 0.25); g.stroke();
    g.strokeStyle = 'rgba(255,170,170,0.8)'; g.lineWidth = w * 0.3;
    g.beginPath(); g.moveTo(24, y0 - 3); for (let x = 24; x <= 232; x += 6) g.lineTo(x, y0 - 3 + Math.sin(x / 26) * a * 0.6 + (x - 128) * 0.25); g.stroke();
  }
}));
const dropTex = () => tx('dropLogo', () => canvasTex(128, 128, (g) => {
  g.clearRect(0, 0, 128, 128);
  g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(64, 12); g.quadraticCurveTo(108, 70, 96, 92); g.quadraticCurveTo(80, 120, 64, 118); g.quadraticCurveTo(48, 120, 32, 92); g.quadraticCurveTo(20, 70, 64, 12); g.fill();
  g.fillStyle = '#2aa6ff'; g.beginPath(); g.ellipse(52, 82, 8, 14, -0.4, 0, Math.PI * 2); g.fill();
}));
const backdropTex = (top, bot) => canvasTex(64, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
});
const dotsTex = () => canvasTex(256, 256, (g) => {
  g.clearRect(0, 0, 256, 256); g.fillStyle = 'rgba(255,255,255,0.24)';
  for (let y = 0; y < 256; y += 32) for (let x = (y / 32) % 2 ? 16 : 0; x < 256; x += 32) { g.beginPath(); g.arc(x + 8, y + 8, 5, 0, Math.PI * 2); g.fill(); }
}, { repeat: [10, 5] });

// ---------- the jellyfish's face ----------
const jfCache = new Map();
function jellyFace(expr) {
  if (jfCache.has(expr)) return jfCache.get(expr);
  let px = 0, py = 0;
  if (expr.includes('@')) { const [b, a] = expr.split('@'); [px, py] = a.split(',').map(Number); expr = b; }
  const t = canvasTex(512, 256, (g) => {
    g.clearRect(0, 0, 512, 256); g.lineCap = 'round'; g.lineJoin = 'round';
    const ink = '#2a1838', L = 176, R = 336, Y = 110;
    const blush = (a = 0.6) => { g.fillStyle = `rgba(255,96,150,${a})`; for (const x of [96, 416]) { g.beginPath(); g.ellipse(x, 160, 40, 22, 0, 0, Math.PI * 2); g.fill(); } };
    const eye = (x, y, s = 1, ex = 0, ey = 0) => {
      g.fillStyle = ink; g.beginPath(); g.ellipse(x, y, 34 * s, 42 * s, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x - 11 * s + ex, y - 14 * s + ey, 13 * s, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(x + 11 * s + ex * 0.6, y + 14 * s + ey * 0.6, 6 * s, 0, Math.PI * 2); g.fill();
    };
    const mouth = (k) => {
      g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = 11; const my = 182;
      if (k === 'smile') { g.beginPath(); g.arc(256, my - 34, 34, 0.18 * Math.PI, 0.82 * Math.PI); g.stroke(); }
      if (k === 'open') { g.fillStyle = '#5a1430'; g.beginPath(); g.moveTo(222, my - 18); g.quadraticCurveTo(256, my - 8, 290, my - 18); g.quadraticCurveTo(286, my + 26, 256, my + 26); g.quadraticCurveTo(226, my + 26, 222, my - 18); g.fill();
        g.fillStyle = '#ff7aa8'; g.beginPath(); g.ellipse(256, my + 14, 15, 8, 0, 0, Math.PI * 2); g.fill(); }
      if (k === 'o') { g.beginPath(); g.ellipse(256, my - 4, 13, 17, 0, 0, Math.PI * 2); g.fill(); }
      if (k === 'wavy') { g.beginPath(); g.moveTo(222, my - 6); for (let i = 0; i < 4; i++) g.quadraticCurveTo(230 + i * 17, my - 6 + (i % 2 ? 10 : -10), 239 + i * 17, my - 6); g.stroke(); }
      if (k === 'tongue') { g.beginPath(); g.arc(256, my - 34, 34, 0.18 * Math.PI, 0.82 * Math.PI); g.stroke(); g.fillStyle = '#ff6f9a'; g.beginPath(); g.ellipse(268, my + 4, 13, 15, 0, 0, Math.PI * 2); g.fill(); }
    };
    switch (expr) {
      case 'happy': blush(); eye(L, Y, 1, px, py); eye(R, Y, 1, px, py); mouth('smile'); break;
      case 'wave': blush(); eye(L, Y); eye(R, Y); mouth('open'); break;
      case 'joy': blush(0.7); g.strokeStyle = ink; g.lineWidth = 13; for (const x of [L, R]) { g.beginPath(); g.arc(x, Y + 18, 30, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); } mouth('open'); break;
      case 'oops': blush(0.45); eye(L, Y + 4, 0.92, 14, -6); eye(R, Y + 4, 0.92, 14, -6); mouth('wavy');
        g.strokeStyle = '#6a4a7a'; g.lineWidth = 9; for (const [x, s] of [[L, 1], [R, -1]]) { g.beginPath(); g.moveTo(x - 30 * s, 52); g.lineTo(x + 24 * s, 40); g.stroke(); }
        g.fillStyle = 'rgba(120,200,255,0.95)'; g.beginPath(); g.moveTo(R + 62, 36); g.quadraticCurveTo(R + 80, 66, R + 62, 78); g.quadraticCurveTo(R + 44, 66, R + 62, 36); g.fill(); break;
      case 'derp': blush(); eye(L, Y + 6, 0.62); eye(R, Y - 2, 0.85); mouth('tongue'); break;
      case 'shock': for (const x of [L, R]) { g.fillStyle = '#ffffff'; g.strokeStyle = ink; g.lineWidth = 8; g.beginPath(); g.ellipse(x, Y, 38, 46, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = ink; g.beginPath(); g.arc(x, Y + 4, 13, 0, Math.PI * 2); g.fill(); }
        mouth('o'); break;
      default: eye(L, Y); eye(R, Y); mouth('smile');
    }
  });
  jfCache.set(expr, t);
  return t;
}

// ---------- the jellyfish ----------
// root: placed in the world; body: bobs; bell: pulses. About 1.7 wide at s = 1 (the bell), tentacles trail ~2.6.
export class Jelly {
  constructor(parent, s = 1, color = 0xd3a6ff, inner = 0xff6fb5) {
    this.root = new THREE.Group(); parent.add(this.root); this.root.scale.setScalar(s); this.s = s;
    const b = (this.body = new THREE.Group()); this.root.add(b);
    const bell = (this.bell = new THREE.Group()); b.add(bell);
    this.shell = new THREE.MeshStandardMaterial({ color, transparent: true, opacity: 0.6, roughness: 0.22, metalness: 0.0, emissive: color, emissiveIntensity: 0.32 });
    // a faceted low-poly dome (blocky, like our trees), see-through, with a soft shine
    const dome = new THREE.Mesh(geo('jdome', () => new THREE.SphereGeometry(0.92, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2)), new THREE.MeshStandardMaterial({ color, transparent: true, opacity: 0.62, roughness: 0.2, emissive: color, emissiveIntensity: 0.32, flatShading: true }));
    dome.scale.set(1, 0.95, 1); dome.renderOrder = 1; bell.add(dome); this.shell = dome.material;
    const cap = new THREE.Mesh(geo('jcap', () => new THREE.CylinderGeometry(0.93, 0.93, 0.16, 10)), this.shell); cap.position.y = 0.02; cap.renderOrder = 1; bell.add(cap);
    const shine = new THREE.Mesh(rbox(0.34, 0.07, 0.2, 0.03), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 }));
    shine.position.set(-0.32, 0.78, 0.3); shine.rotation.set(0.5, 0.6, 0.35); shine.renderOrder = 2; bell.add(shine);
    // the pink inner glow (four petals, seen through the bell)
    const im = mat(inner, { emissive: inner, emissiveIntensity: 0.6, roughness: 0.4 });
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; const p = new THREE.Mesh(rbox(0.3, 0.14, 0.3, 0.06), im); p.position.set(Math.cos(a) * 0.3, 0.42, Math.sin(a) * 0.3); p.rotation.y = -a; bell.add(p); }
    // the frilly rim
    for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; const f = new THREE.Mesh(geo('jfrill', () => rbox(0.3, 0.16, 0.14, 0.05)), this.shell); f.position.set(Math.cos(a) * 0.9, -0.08, Math.sin(a) * 0.9); f.rotation.y = -a + Math.PI / 2; f.renderOrder = 1; bell.add(f); }
    // the face, on the dome's front (a curved patch just outside the shell)
    this.faceMat = new THREE.MeshBasicMaterial({ map: jellyFace('happy'), transparent: true, alphaTest: 0.25 });
    const face = new THREE.Mesh(new THREE.SphereGeometry(0.935, 20, 8, Math.PI / 2 - 0.78, 1.56, Math.PI / 2 - 0.82, 0.74), this.faceMat);
    face.scale.copy(dome.scale); face.renderOrder = 2; bell.add(face);
    this._face = 'happy';
    // oral arms (four short wavy ribbons) and tentacles (instanced little blocks)
    this.armMat = new THREE.MeshStandardMaterial({ color: inner, transparent: true, opacity: 0.8, roughness: 0.3, emissive: inner, emissiveIntensity: 0.35, depthWrite: false });
    this.tentMat = new THREE.MeshStandardMaterial({ color, transparent: true, opacity: 0.92, roughness: 0.3, emissive: color, emissiveIntensity: 0.55, depthWrite: false });
    this.NT = 10; this.NS = 13; this.NA = 4; this.NAS = 6;
    this.tent = new THREE.InstancedMesh(geo('jtent', () => rbox(0.13, 0.16, 0.13, 0.05)), this.tentMat, this.NT * this.NS);
    this.arms = new THREE.InstancedMesh(geo('jarm', () => rbox(0.24, 0.2, 0.1, 0.04)), this.armMat, this.NA * this.NAS);
    for (const m of [this.tent, this.arms]) { m.frustumCulled = false; m.renderOrder = 0; b.add(m); }
    this.M4 = new THREE.Matrix4(); this.Q = new THREE.Quaternion(); this.P = new THREE.Vector3(); this.SC = new THREE.Vector3();
    this.root.traverse((m) => { if (m.isMesh) { m.castShadow = false; m.receiveShadow = false; } });
    this.root.visible = false;
  }
  setFace(e) { if (this._face !== e) { this.faceMat.map = jellyFace(e); this.faceMat.needsUpdate = true; this._face = e; } }
  // trail: where the tentacles stream (local [x, z] per unit length); droop: how much they hang down; len: length
  pose(T, { pulse = 1, trail = [0, -0.55], droop = 0.7, len = 2.6, wave = 1, tilt = [0, 0], shrug = 0, ph = 0 } = {}) {
    this.root.visible = true;
    const pk = Math.sin((T + ph) * 2.6) * pulse;
    this.bell.scale.set(1 - 0.045 * pk + 0.06 * shrug, 1 + 0.08 * pk - 0.05 * shrug, 1 - 0.045 * pk + 0.06 * shrug);
    this.body.rotation.set(tilt[0], 0, tilt[1]);
    const { M4, Q, P, SC } = this;
    let n = 0;
    for (let i = 0; i < this.NT; i++) {
      const a = (i + 0.5) / this.NT * Math.PI * 2;
      for (let k = 0; k < this.NS; k++) {
        const t = (k + 1) / this.NS, r = 0.76 * (1 - 0.35 * t);
        const w = wave * (0.16 * t + 0.03);
        P.set(Math.cos(a) * r + trail[0] * Math.pow(t, 1.4) * len + Math.sin((T + ph) * 2.1 + i * 1.3 - k * 0.55) * w,
          -0.04 - t * len * droop + Math.sin((T + ph) * 2.6 - k * 0.4) * 0.05 * t + shrug * 0.25 * (1 - t),
          Math.sin(a) * r + trail[1] * Math.pow(t, 1.4) * len + Math.cos((T + ph) * 1.8 + i * 0.7 - k * 0.5) * w);
        const s = 1 - 0.45 * t; SC.set(s, s, s);
        M4.compose(P, Q, SC); this.tent.setMatrixAt(n++, M4);
      }
    }
    n = 0;
    for (let i = 0; i < this.NA; i++) {
      const a = i / this.NA * Math.PI * 2 + 0.3;
      for (let k = 0; k < this.NAS; k++) {
        const t = (k + 1) / this.NAS;
        P.set(Math.cos(a) * 0.18 + Math.sin((T + ph) * 2.4 + k * 0.9 + i) * 0.1 * t + trail[0] * t * 0.5, -0.05 - t * 1.1 * droop, Math.sin(a) * 0.18 + Math.cos((T + ph) * 2.0 + k * 0.8 + i * 2) * 0.1 * t + trail[1] * t * 0.5);
        Q.setFromAxisAngle(this.P.clone().set(0, 1, 0), a + Math.sin((T + ph) * 3 + k) * 0.6); const s = 1 - 0.3 * t; SC.set(s, 1, s);
        M4.compose(P, Q, SC); this.arms.setMatrixAt(n++, M4);
      }
    }
    Q.identity();
    this.tent.instanceMatrix.needsUpdate = true; this.arms.instanceMatrix.needsUpdate = true;
    return this;
  }
  at(p, ry = 0) { this.root.position.set(p[0], p[1], p[2]); this.root.rotation.set(0, ry, 0); return this; }
}

// ---------- props ----------
function waterBottle() {
  // a bright blue sporty bottle with a white cap and a water-drop logo
  const g = new THREE.Group();
  box(g, 0.5, 1.15, 0.5, 0x2aa6ff, 0, 0.575, 0, { r: 0.18 });
  box(g, 0.53, 0.14, 0.53, 0xffffff, 0, 0.28, 0, { r: 0.05 });
  box(g, 0.36, 0.16, 0.36, 0xe8f6ff, 0, 1.2, 0, { r: 0.06 });
  const cap = box(g, 0.42, 0.24, 0.42, 0xffffff, 0, 1.36, 0, { r: 0.08 });
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.04, 6, 14), mat(0xffffff)); loop.position.set(0, 1.56, 0); g.add(loop);
  const lm = new THREE.MeshStandardMaterial({ map: dropTex(), transparent: true, alphaTest: 0.2, roughness: 0.5 });
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.36), lm); logo.position.set(0, 0.68, 0.252); g.add(logo);
  g.userData.cap = cap;
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return g;
}
function palm(p, x, z, s = 1, lean = 0.25, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, sandH(z), z); g.scale.setScalar(s); g.rotation.y = ry; p.add(g);
  let px = 0, py = 0;
  for (let k = 0; k < 9; k++) {
    const seg = box(g, 0.9 - k * 0.04, 1.05, 0.9 - k * 0.04, k % 2 ? 0x9a6a43 : 0x8a5a36, px, py + 0.5, 0, { r: 0.12 });
    seg.rotation.z = -lean * (k / 9); px += Math.sin(lean * k / 9) * 1.0; py += Math.cos(lean * k / 9) * 1.0;
  }
  const top = new THREE.Group(); top.position.set(px, py + 0.3, 0); g.add(top);
  const lf = [0x3f9b3c, 0x4fae45, 0x5dbb4f];
  for (let k = 0; k < 7; k++) {
    const a = k / 7 * Math.PI * 2;
    const arm = new THREE.Group(); arm.rotation.y = a; top.add(arm);
    for (let j = 0; j < 4; j++) { const m = box(arm, 0.9 - j * 0.12, 0.12, 0.7 - j * 0.1, lf[(k + j) % 3], 0.6 + j * 0.8, -0.12 - j * j * 0.16, 0, { r: 0.04 }); m.rotation.z = -0.25 - j * 0.15; }
  }
  for (const [cx, cz] of [[0.3, 0.2], [-0.25, 0.25], [0.05, -0.32]]) { const c = new THREE.Mesh(geo('coco', () => new THREE.SphereGeometry(0.28, 8, 6)), mat(0x6b4426, { flatShading: true })); c.position.set(cx, -0.2, cz); top.add(c); }
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return g;
}
function umbrella(p, x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, sandH(z), z); g.rotation.set(0.12, ry, -0.1); p.add(g);
  box(g, 0.14, 5.4, 0.14, 0xf4f4f4, 0, 2.7, 0, { r: 0.04 });
  const c = new THREE.Mesh(new THREE.ConeGeometry(3.4, 1.3, 8, 1, true), new THREE.MeshStandardMaterial({ map: umbTex(), side: THREE.DoubleSide, roughness: 0.7, flatShading: true }));
  c.position.y = 5.6; c.castShadow = true; g.add(c);
  box(g, 0.3, 0.3, 0.3, 0xff4f5e, 0, 6.3, 0, { r: 0.1 });
  return g;
}
function sandcastle(p, x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, sandH(z), z); g.scale.setScalar(s); p.add(g);
  const sm = 0xe9c98a;
  box(g, 2.4, 0.9, 2.4, sm, 0, 0.45, 0, { r: 0.08 });
  for (const [tx2, tz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { box(g, 0.7, 1.5, 0.7, sm, tx2, 0.75, tz, { r: 0.06 }); for (let k = 0; k < 4; k++) box(g, 0.2, 0.2, 0.2, sm, tx2 + (k % 2 ? 0.22 : -0.22), 1.6, tz + (k < 2 ? 0.22 : -0.22), { r: 0.03 }); }
  box(g, 1.0, 1.4, 1.0, sm, 0, 1.4, 0, { r: 0.06 });
  box(g, 0.04, 0.8, 0.04, 0x8a5a36, 0, 2.5, 0, { r: 0.01 });
  box(g, 0.5, 0.3, 0.03, 0xff4f5e, 0.27, 2.75, 0, { r: 0.01 });
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
}
function starfish(p, x, z, color = 0xff8a3d, s = 1, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, sandH(z) + 0.05, z); g.scale.setScalar(s); g.rotation.y = ry; p.add(g);
  for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; const m = box(g, 0.22, 0.1, 0.62, color, Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3, { r: 0.05 }); m.rotation.y = a; }
  box(g, 0.3, 0.12, 0.3, color, 0, 0, 0, { r: 0.06 });
}
function shell(p, x, z, color = 0xffd6e0, s = 1) {
  const m = new THREE.Mesh(geo('shellG', () => new THREE.SphereGeometry(0.25, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2)), mat(color, { flatShading: true, roughness: 0.5 }));
  m.position.set(x, sandH(z), z); m.scale.set(s, s * 0.6, s * 1.2); m.castShadow = true; p.add(m);
}
function backpack(p, x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, sandH(z), z); g.rotation.y = ry; p.add(g);
  box(g, 1.6, 1.7, 0.75, 0xd9303d, 0, 0.85, 0, { r: 0.2 });
  box(g, 1.3, 0.7, 0.32, 0xb8252f, 0, 0.5, 0.45, { r: 0.12 });
  box(g, 1.64, 0.35, 0.78, 0xb8252f, 0, 1.58, 0, { r: 0.12 });
  for (const sx of [-1, 1]) box(g, 0.22, 1.6, 0.08, 0xd9303d, sx * 0.5, 0.85, -0.42, { r: 0.03 });
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
}
function boot(p, x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, sandH(z), z); g.rotation.y = ry; p.add(g);
  box(g, 0.62, 0.9, 0.62, 0x7a4a26, 0, 0.55, 0, { r: 0.08 });
  box(g, 0.64, 0.36, 1.0, 0x7a4a26, 0, 0.2, 0.18, { r: 0.1 });
  box(g, 0.66, 0.1, 1.02, 0x3a2414, 0, 0.04, 0.18, { r: 0.03 });
  box(g, 0.66, 0.2, 0.66, 0xa8adb6, 0, 1.02, 0, { r: 0.05 });
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
}

// ---------- a tiny harpoon capsule (a stinging cell): shell, coiled spring, harpoon, lid, trigger hair ----------
// built pointing +y, base at 0, about 1.9 tall at s = 1. fire(f): 0 loaded .. 1 fired (thread out by `reach`).
function capsule(parent, s = 1, { reach = 3, shellOp = 0.42, detail = 1 } = {}) {
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g);
  const shm = new THREE.MeshStandardMaterial({ color: 0xf6eeff, transparent: true, opacity: shellOp, roughness: 0.15, emissive: 0xe6d8ff, emissiveIntensity: 0.25, depthWrite: false });
  const shellM = new THREE.Mesh(geo('capG' + detail, () => new THREE.CapsuleGeometry(0.5, 0.9, detail ? 8 : 4, detail ? 18 : 10)), shm); shellM.position.y = 0.95; shellM.renderOrder = 3; g.add(shellM);
  const coilG = geo('coil' + detail, () => {
    const pts = []; const N = 220;
    for (let i = 0; i <= N; i++) { const t = i / N, a = t * Math.PI * 2 * 7; pts.push(new THREE.Vector3(Math.cos(a) * 0.3, 0.2 + t * 1.25, Math.sin(a) * 0.3)); }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), detail ? 400 : 160, 0.05, detail ? 6 : 4, false);
  });
  const coilMat = mat(0x6a2fb0, { roughness: 0.35, emissive: 0x6a2fb0, emissiveIntensity: 0.25 });
  const coil = new THREE.Mesh(coilG, coilMat); g.add(coil);
  const hm = mat(0x3a2a5a, { roughness: 0.3, metalness: 0.2 });
  const harp = new THREE.Group(); g.add(harp);
  const shaft = new THREE.Mesh(geo('hshaft', () => new THREE.CylinderGeometry(0.05, 0.05, 1.0, 6)), hm); shaft.position.y = -0.5; harp.add(shaft);
  const tip = new THREE.Mesh(geo('htip', () => new THREE.ConeGeometry(0.14, 0.36, 6)), hm); tip.position.y = 0.16; harp.add(tip);
  for (const a of [0, 2.1, 4.2]) { const bb = new THREE.Mesh(geo('hbarb', () => { const q = new THREE.ConeGeometry(0.05, 0.22, 4); q.translate(0, 0.11, 0); return q; }), hm); bb.position.set(Math.cos(a) * 0.06, -0.12, Math.sin(a) * 0.06); bb.rotation.set(Math.sin(a) * 2.6, 0, -Math.cos(a) * 2.6); harp.add(bb); }
  const thread = new THREE.Mesh(geo('thread', () => { const q = new THREE.CylinderGeometry(0.045, 0.045, 1, 6); q.translate(0, 0.5, 0); return q; }), coilMat); thread.position.y = 1.85; g.add(thread);
  const lidP = new THREE.Group(); lidP.position.set(-0.3, 1.86, 0); g.add(lidP);
  const lid = new THREE.Mesh(geo('lid', () => rbox(0.62, 0.1, 0.6, 0.04)), mat(0xb89ae8, { roughness: 0.4 })); lid.position.set(0.3, 0.03, 0); lidP.add(lid);
  const hair = new THREE.Mesh(geo('hair', () => { const q = new THREE.CylinderGeometry(0.025, 0.04, 0.75, 5); q.translate(0, 0.375, 0); return q; }), mat(0x8a6ad8)); hair.position.set(0.3, 1.82, 0.05); hair.rotation.z = -0.35; g.add(hair);
  const api = { g, coil, harp, thread, lidP, hair, shellM, s };
  api.fire = (f, wob = 0) => {
    const open = clamp(f / 0.12), out = clamp((f - 0.05) / 0.95);
    lidP.rotation.z = 2.2 * open;
    coil.scale.set(1 - 0.55 * out, 1 - 0.8 * out, 1 - 0.55 * out); coil.position.y = 0.2 * 0.8 * out;
    const L = out * reach;
    harp.position.y = 1.55 + L + (out > 0 ? 0.5 : 0) * out;
    thread.visible = L > 0.02; thread.scale.set(1, Math.max(0.001, L + 0.2 * out), 1);
    hair.rotation.z = -0.35 + wob;
  };
  api.fire(0);
  return api;
}

// ---------- the beach ----------
export function makeBeach() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { top: 0x2f8fe8, bottom: 0xcdefff, fog: 0xcfeefc, shadow: 26, sun: 3.0, hemi: 1.35, near: 200, far: 1500 }));
  S.hemi.groundColor = new THREE.Color(0xe9d6a6);
  // hills far behind the beach (none over the sea)
  K.mountains(scene, { r0: 900, r1: 1150, n: 30, gap: (a) => Math.cos(a) < 0.25 });
  // the sand
  {
    const W = 600, D = 240, NZ = 240;
    const g = new THREE.PlaneGeometry(W, D, 4, NZ); g.rotateX(-Math.PI / 2); g.translate(0, 0, D / 2 - 140);
    const pos = g.attributes.position, col = [];
    const dry = new THREE.Color(0xf6dea6), wet = new THREE.Color(0xd9b97c), deep = new THREE.Color(0x6fb9b0);
    for (let i = 0; i < pos.count; i++) {
      const z = pos.getZ(i); pos.setY(i, sandH(z));
      const c = z > 1.0 ? dry.clone() : z > -0.4 ? dry.clone().lerp(wet, clamp((1.0 - z) / 1.4)) : wet.clone().lerp(deep, clamp((-0.4 - z) / 9));
      col.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: sandTex(), vertexColors: true, roughness: 0.95 }));
    m.receiveShadow = true; scene.add(m);
  }
  // the sea: a near surface with rolling low-poly waves (see-through, so legs, sand and jellyfish show), and the open sea
  {
    const g = new THREE.PlaneGeometry(400, 46, 200, 92); g.rotateX(-Math.PI / 2); g.translate(0, 0, -18);
    const m = new THREE.MeshStandardMaterial({ color: 0x1fc2e2, transparent: true, opacity: 0.5, roughness: 0.12, metalness: 0.05, flatShading: true, depthWrite: false, emissive: 0x0a6a8a, emissiveIntensity: 0.12 });
    const w = new THREE.Mesh(g, m); w.renderOrder = 4; scene.add(w); S.sea = w; S.seaMat = m;
    const base = g.attributes.position.array.slice();
    w.userData.update = (T) => {
      const a = g.attributes.position.array;
      for (let i = 0; i < a.length; i += 3) a[i + 1] = seaY(base[i], base[i + 2], T) * (Math.abs(base[i]) < 190 ? 1 : 0);
      g.attributes.position.needsUpdate = true;
    };
    const far = new THREE.Mesh(new THREE.PlaneGeometry(4000, 2000), new THREE.MeshStandardMaterial({ color: 0x1e9fd0, roughness: 0.2, metalness: 0.05, emissive: 0x0a5a80, emissiveIntensity: 0.15 }));
    far.rotation.x = -Math.PI / 2; far.position.set(0, -0.04, -40.5 - 1000); scene.add(far);
    // white wave crests rolling in, and foam at the waterline
    S.crests = [];
    const cm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, depthWrite: false });
    for (let k = 0; k < 7; k++) { const c = new THREE.Mesh(geo('crest', () => rbox(1, 0.06, 0.28, 0.02)), cm.clone()); c.renderOrder = 5; scene.add(c); S.crests.push(c); }
    const crr = rng(77), cbase = S.crests.map(() => [(crr() - 0.5) * 60, crr(), 6 + crr() * 12]);
    S.foam = new THREE.Mesh(new THREE.PlaneGeometry(400, 0.55), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false }));
    S.foam.rotation.x = -Math.PI / 2; S.foam.renderOrder = 5; scene.add(S.foam);
    S.foam2 = new THREE.Mesh(new THREE.PlaneGeometry(400, 0.25), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false }));
    S.foam2.rotation.x = -Math.PI / 2; S.foam2.renderOrder = 5; scene.add(S.foam2);
    S.foam.userData.update = (T) => {
      const sw = 0.5 + 0.5 * Math.sin(T * 1.1);
      S.foam.position.set(0, 0.03 + seaY(0, -0.3, T) * 0.3, -0.42 + sw * 0.28); S.foam.material.opacity = 0.55 + 0.3 * sw;
      S.foam2.position.set(0, 0.03, -1.35 + 0.4 * Math.sin(T * 1.1 - 1.2)); S.foam2.material.opacity = 0.35 + 0.25 * Math.sin(T * 1.1 - 1.2);
      S.crests.forEach((c, i) => { const [x, ph, len] = cbase[i]; const f = (T * 0.09 + ph) % 1; const z = -22 + f * 20;
        c.position.set(x, 0.04 + seaY(x, z, T), z); c.scale.set(len * (0.6 + 0.4 * Math.sin(Math.PI * f)), 1, 1); c.material.opacity = 0.75 * Math.sin(Math.PI * f); });
    };
  }
  // the beach: palms, the umbrella, a sandcastle, shells, starfish, a few rocks
  palm(scene, -9, 10, 1.0, 0.35, 0.4); palm(scene, 7.5, 13, 1.1, 0.3, 2.2); palm(scene, -19, 7, 0.95, 0.4, 1.0); palm(scene, 18, 9, 1.05, 0.28, 3.0);
  palm(scene, -32, 14, 1.0, 0.3, 0.2); palm(scene, 30, 16, 1.0, 0.35, 1.7);
  umbrella(scene, -2.6, 6.2, 0.5);
  sandcastle(scene, 5.4, 6.0, 0.8);
  starfish(scene, 3.6, 1.7, 0xff8a3d, 1.0, 0.4); starfish(scene, -4.5, 2.6, 0xff5c8a, 0.8, 1.2);
  for (const [x, z, c, s] of [[2.4, 1.2, 0xffd6e0, 1], [-1.8, 1.6, 0xfff1c8, 0.8], [4.6, 2.4, 0xffc0a8, 0.9], [-3.4, 4.4, 0xffe0f0, 1.1], [6.2, 3.2, 0xfff1c8, 0.8]]) shell(scene, x, z, c, s);
  for (const [x, z, s] of [[-7, 1.4, 1.2], [9, 0.8, 1.5], [-26, -0.5, 1.8], [12.5, -1.2, 1.1]]) { const r = new THREE.Mesh(geo('rock', () => new THREE.IcosahedronGeometry(0.8, 0)), mat(0x9aa0a8, { flatShading: true })); r.position.set(x, sandH(z) + 0.2 * s, z); r.scale.set(s, s * 0.6, s); r.rotation.y = x; r.castShadow = true; scene.add(r); }
  // the towel, Kai's backpack and boots
  { const t = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.8), new THREE.MeshStandardMaterial({ map: towelTex(), roughness: 0.9 }));
    t.rotation.x = -Math.PI / 2; t.position.set(TOWEL[0], sandH(TOWEL[1]) + 0.03, TOWEL[1]); t.receiveShadow = true; scene.add(t); }
  backpack(scene, -2.6, 3.9, 0.9);
  boot(scene, -2.2, 2.0, 1.2); boot(scene, -1.5, 1.8, 0.7);
  S.bottleStand = waterBottle(); S.bottleStand.position.set(BOTTLE[0], sandH(BOTTLE[1]) + 0.03, BOTTLE[1]); S.bottleStand.rotation.y = -0.6; scene.add(S.bottleStand);

  // ---------- Kai ----------
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  const dressKai = (c) => {
    const O = 0x6f7d3c, Od = 0x5a6630, T = c.torso;
    // the open short-sleeved shirt: back, two front panels with a placket edge, a collar, a chest pocket
    box(T, 2.08, 2.04, 0.5, O, 0, 1.0, -0.28, { r: 0.05 });
    for (const sx of [-1, 1]) {
      box(T, 0.62, 2.04, 1.08, O, sx * 0.73, 1.0, 0, { r: 0.05 });
      box(T, 0.08, 2.0, 0.04, Od, sx * 0.43, 1.0, 0.545, { r: 0.01 });
      const col = box(T, 0.5, 0.18, 0.5, Od, sx * 0.42, 1.96, 0.36, { r: 0.04 }); col.rotation.set(0.3, 0, sx * 0.5);
    }
    box(T, 0.42, 0.42, 0.06, Od, -0.72, 1.38, 0.56, { r: 0.03 });
    box(T, 0.44, 0.1, 0.07, O, -0.72, 1.6, 0.57, { r: 0.02 });
    box(T, 2.06, 0.26, 1.06, 0xc9b27c, 0, 0.12, 0, { r: 0.04 });     // the shorts' waistband
    box(T, 2.08, 0.08, 1.08, 0x6b4a2a, 0, 0.2, 0, { r: 0.02 });      // a belt
    for (const sh of [c.shL, c.shR]) box(sh, 1.04, 0.12, 1.04, Od, 0, -0.56, 0, { r: 0.03 });
    // khaki cargo shorts rolled up (a cuff), bare legs and bare feet for the sea
    for (const [hip, sx] of [[c.hipL, -1], [c.hipR, 1]]) {
      hip.children.forEach((m) => { m.visible = false; m.userData.hidden = true; });
      box(hip, 1.0, 0.9, 1.0, 0xc9b27c, 0, -0.43, 0, { r: 0.08 });
      box(hip, 1.06, 0.18, 1.06, 0xd8c592, 0, -0.84, 0, { r: 0.05 });
      box(hip, 0.12, 0.38, 0.5, 0xb39a62, sx * 0.52, -0.5, 0.05, { r: 0.03 });
      box(hip, 0.92, 0.86, 0.92, SKIN_C, 0, -1.34, 0, { r: 0.1 });
      box(hip, 0.96, 0.26, 1.16, SKIN_C, 0, -1.84, 0.1, { r: 0.1 });
      for (let k = 0; k < 4; k++) box(hip, 0.18, 0.14, 0.12, 0xf7d4b0, -0.3 + k * 0.2, -1.9, 0.68, { r: 0.05 });
    }
    const hc = c.o.hair;
    for (const [x, z, rz, rx] of [[0.25, 0.25, -0.5, 0.3], [-0.12, -0.32, 0.35, -0.3]]) { const m = box(c.head, 0.32, 0.42, 0.3, hc, x, 1.68, z, { r: 0.08 }); m.rotation.set(rx, 0.2, rz); }
    const dm = new THREE.MeshStandardMaterial({ map: decalTex(), transparent: true, alphaTest: 0.2, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 });
    const d = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 1.12), dm); d.position.set(0, 0.62, 0.616); c.head.add(d);
    c.root.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    // the sting mark on the front of his right shin, and the tiny loaded capsules still stuck there
    c.weltMat = new THREE.MeshStandardMaterial({ map: weltTex(), transparent: true, opacity: 0, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -3, depthWrite: false });
    const wl = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.78), c.weltMat); wl.position.set(0, -1.32, 0.462); c.hipR.add(wl); wl.castShadow = false;
    c.bits = []; const br = rng(23);
    const bm = new THREE.MeshStandardMaterial({ color: 0xf4ecff, roughness: 0.2, emissive: 0xd8c4ff, emissiveIntensity: 0.4 });
    const cm2 = mat(0x7a3ad0, { emissive: 0x7a3ad0, emissiveIntensity: 0.3 });
    for (let k = 0; k < 11; k++) {
      const g = new THREE.Group(); g.position.set((br() - 0.5) * 0.7, -1.0 - br() * 0.66, 0.475); g.rotation.z = (br() - 0.5) * 2;
      const sh = new THREE.Mesh(geo('bitS', () => rbox(0.07, 0.11, 0.05, 0.022)), bm); g.add(sh);
      const co = new THREE.Mesh(geo('bitC', () => rbox(0.035, 0.06, 0.03, 0.012)), cm2); co.position.z = 0.012; g.add(co);
      const hr = new THREE.Mesh(geo('bitH', () => rbox(0.012, 0.07, 0.012, 0.004)), cm2); hr.position.set(0.01, 0.075, 0); hr.rotation.z = -0.3; g.add(hr);
      g.visible = false; c.hipR.add(g); c.bits.push(g);
    }
    // the bottle he can pick up (left hand) and the sea water cupped in his hands
    c.bottle = waterBottle(); c.bottle.scale.setScalar(0.95); c.bottle.position.set(0, -2.05, 0.15); c.shL.add(c.bottle); c.bottle.visible = false;
    return c;
  };
  S.kai = dressKai(mk('kai', KAI_LOOK));
  S.cupWater = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), new THREE.MeshStandardMaterial({ color: 0x5fd8f0, transparent: true, opacity: 0.75, roughness: 0.05, emissive: 0x1a8ab0, emissiveIntensity: 0.25 }));
  S.cupWater.scale.set(1.25, 0.42, 1.0); S.cupWater.visible = false; S.cupWater.renderOrder = 6; scene.add(S.cupWater);
  // foam rings round his legs when he stands in the sea
  S.rings = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.07, 6, 20), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false })); m.rotation.x = Math.PI / 2; m.renderOrder = 5; m.visible = false; scene.add(m); return m; });

  // ---------- jellyfish ----------
  S.jelly = new Jelly(scene, 1.0);
  S.jellies = [new Jelly(scene, 0.9, 0xa8e4ff, 0x6fb8ff), new Jelly(scene, 0.8, 0xffc0e6, 0xff7fa8), new Jelly(scene, 0.75, 0xc8f5c0, 0x7fd88a)];

  // ---------- effects: splash spray, drips, glints, sparkle ----------
  const spray = (n, color = 0xffffff, seed = 1) => {
    const m = new THREE.InstancedMesh(geo('drop', () => new THREE.IcosahedronGeometry(1, 0)), new THREE.MeshStandardMaterial({ color, roughness: 0.15, transparent: true, opacity: 0.88, emissive: 0x9fe8ff, emissiveIntensity: 0.25 }), n);
    m.frustumCulled = false; m.visible = false; m.renderOrder = 6; scene.add(m);
    const r = rng(seed), base = Array.from({ length: n }, () => [r(), r(), r(), r()]);
    const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), Sc = new THREE.Vector3();
    // c: where it bursts; t: seconds since; up, spread, size; dir: a push [x, z]; floor: the water height
    return (c, t, { up = 1, spread = 1, size = 1, dir = [0, 0], floor = 0, dur = 1.6 } = {}) => {
      if (!c || t < 0 || t > dur) { m.visible = false; return; }
      m.visible = true;
      base.forEach(([a, b, cc, d], i) => {
        const ang = a * 6.283, sp = (0.3 + b * 0.9) * spread, vy = (2.6 + cc * 4.4) * up;
        const tt = t - d * 0.1, y = c[1] + vy * tt - 9.8 * tt * tt;
        if (tt < 0 || y < floor - 0.1) { Sc.set(0, 0, 0); P.set(0, -50, 0); }
        else { P.set(c[0] + (Math.cos(ang) * sp * 2.2 + dir[0] * 3) * tt, y, c[2] + (Math.sin(ang) * sp * 2.2 + dir[1] * 3) * tt); const s = (0.05 + d * 0.09) * size; Sc.set(s, s, s); }
        M4.compose(P, Q, Sc); m.setMatrixAt(i, M4);
      });
      m.instanceMatrix.needsUpdate = true;
    };
  };
  S.sprayA = spray(70, 0xe8fbff, 3); S.sprayB = spray(70, 0xe8fbff, 4); S.sprayC = spray(90, 0xe8fbff, 5);
  S.glints = Array.from({ length: 6 }, () => K.sparkle(scene, 0xffffff));
  S.burst = K.sparkle(scene, 0xfff1b0);
  S.zapGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xfff27a, transparent: true, opacity: 0, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
  S.zapGlow.visible = false; S.zapGlow.renderOrder = 9; scene.add(S.zapGlow);

  // ---------- the cutaway lab: a giant tentacle with its capsules, one big capsule, a slice of skin ----------
  {
    const [lx, lz] = LAB;
    const bd = new THREE.Mesh(new THREE.SphereGeometry(70, 32, 16), new THREE.MeshBasicMaterial({ map: backdropTex('#58c8e8', '#dcf8ff'), side: THREE.BackSide, fog: false }));
    bd.position.set(lx + 20, LY + 10, lz); scene.add(bd);
    const dots = new THREE.Mesh(new THREE.SphereGeometry(69, 32, 16), new THREE.MeshBasicMaterial({ map: dotsTex(), side: THREE.BackSide, transparent: true, fog: false, depthWrite: false }));
    dots.position.copy(bd.position); scene.add(dots);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(60, 40), new THREE.MeshStandardMaterial({ color: 0xbfeaf6, roughness: 0.9 }));
    floor.rotation.x = -Math.PI / 2; floor.position.set(lx + 20, LY + 0.05, lz); floor.receiveShadow = true; scene.add(floor);
    // the giant tentacle: a wavy chain of lilac blocks along x, capsules over its front and top
    const tg = new THREE.Group(); tg.position.set(lx, LY + 6, lz); scene.add(tg); S.bigTent = tg;
    const tm = mat(0xc9a0ff, { roughness: 0.35, emissive: 0xb080ff, emissiveIntensity: 0.3 });
    const tY = (x) => Math.sin(x * 0.22) * 1.2;
    for (let k = -8; k <= 8; k++) { const x = k * 1.9; const m = box(tg, 2.0, 2.7 - Math.abs(k) * 0.02, 2.7, 0, x, tY(x), 0, { r: 0.5, material: tm }); m.rotation.z = Math.cos(x * 0.22) * 0.25; }
    S.caps = [];
    const cr = rng(31);
    for (let k = 0; k < 30; k++) {
      const x = -15 + k * 1.03 + (cr() - 0.5) * 0.2, row = k % 3;
      const holder = new THREE.Group(); tg.add(holder);
      if (row === 0) { holder.position.set(x, tY(x) + 1.28, 0.1); holder.rotation.z = -Math.cos(x * 0.22) * 0.25; }
      else if (row === 1) { holder.position.set(x, tY(x) + 0.75, 1.05); holder.rotation.x = Math.PI / 4; }
      else { holder.position.set(x, tY(x) - 0.25, 1.33); holder.rotation.x = Math.PI / 2 - 0.25; }
      const c = capsule(holder, 0.6, { reach: 4, detail: 0 }); c.x = x; c.row = row; S.caps.push(c);
    }
    // the big capsule, standing on a slab of tentacle, and the slice of skin above it
    const [bx, bz] = BIG;
    box(scene, 9, 2.0, 6, 0, bx, LY + 1.0, bz, { r: 0.6, material: tm });
    S.bigCap = capsule(scene, 3.0, { reach: 1.6, shellOp: 0.38 }); S.bigCap.g.position.set(bx, LY + 2.0, bz);
    const sk = new THREE.Group(); sk.position.set(bx, LY, bz); scene.add(sk); S.skinSlab = sk;
    const skm = (c) => mat(c, { roughness: 0.7, emissive: c, emissiveIntensity: 0.35 });
    box(sk, 16, 1.2, 6, 0, 0, 0, 0, { r: 0.4, material: skm(0xffdcc4) });            // the outer skin (facing down, at the capsule)
    box(sk, 16, 1.6, 6, 0, 0, 1.4, 0, { r: 0.3, material: skm(0xffbfa8) });
    box(sk, 16, 1.4, 6, 0, 0, 2.9, 0, { r: 0.3, material: skm(0xf7a3a0) });
    for (let k = 0; k < 7; k++) { const c = new THREE.Mesh(geo('cell', () => new THREE.SphereGeometry(0.35, 10, 8)), mat(0xffeadc, { roughness: 0.8 })); c.position.set(-6.5 + k * 2.1, 1.4 + (k % 2) * 0.3, 3.05); c.scale.set(1.4, 0.8, 0.2); sk.add(c); }
    sk.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  }

  // ---------- helpers ----------
  const V0 = new THREE.Vector3(), Q0 = new THREE.Quaternion(), Q1 = new THREE.Quaternion();
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  S.headPos = (c, up = 0.62) => { c.root.updateMatrixWorld(true); return c.head.localToWorld(V0.set(0, up, 0.3)).clone(); };
  S.handPos = (c, side = 'R', off = 2.0) => { c.root.updateMatrixWorld(true); return (side === 'R' ? c.shR : c.shL).localToWorld(V0.set(0, -off, 0.2)).clone(); };
  // a point on the front of his right shin (u: -1 left .. 1 right, v: 0 top .. 1 bottom), and its outward normal
  S.shin = (c, u = 0, v = 0.5, out = 0.02) => { c.root.updateMatrixWorld(true); return c.hipR.localToWorld(V0.set(u * 0.4, -0.95 - v * 0.75, 0.47 + out)).clone(); };
  S.bitPos = (c, i) => { c.root.updateMatrixWorld(true); return c.bits[i].getWorldPosition(new THREE.Vector3()); };
  // hold the bottle upright in the world (plus a tilt), whatever the arm does
  const E0 = new THREE.Euler();
  S.holdBottle = (c, rx = 0, rz = 0) => {
    c.bottle.visible = true; c.root.updateMatrixWorld(true); c.shL.getWorldQuaternion(Q0); Q0.invert();
    Q1.setFromEuler(E0.set(rx, c.root.rotation.y, rz, 'YXZ')); c.bottle.quaternion.copy(Q0.multiply(Q1));
  };
  S.hideAll = () => {
    for (const j of [S.jelly, ...S.jellies]) j.root.visible = false;
    for (const f of [S.sprayA, S.sprayB, S.sprayC]) f(null, 0);
    S.glints.forEach((gl) => gl([0, 0, 0], 1, 0)); S.burst([0, 0, 0], 1, 0);
    S.zapGlow.visible = false; S.cupWater.visible = false; S.rings.forEach((r) => { r.visible = false; });
    const c = S.kai; c.bottle.visible = false; c.weltMat.opacity = 0; c.bits.forEach((b) => { b.visible = false; });
    S.bottleStand.visible = true;
    S.caps.forEach((cp) => cp.fire(0)); S.bigCap.fire(0);
  };
  S.reset = (x = 0, z = 0, k = 1) => { S.hideAll(); S.sunAt(x, z, k); };
  S.labLight = (x, z) => { S.sunAt(x, z, 0.5); S.sun.position.y += LY; S.sun.target.position.y = LY; };
  S.reset();
  return S;
}
