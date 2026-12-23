// Sets for "In This Town - The Laundry Basket Kart" (Part 34). Whoever wins the big hill race becomes mayor for a day.
// One 'race' set, sunny, turning gold at the very end (S.setMood(k): 0 day, 1 golden hour):
//   The big hill: a smooth ridge (top plateau at y HH) with the race course curving down it: an asphalt road with hay
//   bales on both sides, the START arch and the announcer's stand on top, houses, the bakery (half way down), the
//   mailman, a farm with a fence, a red barn and a very confused cow near the bottom, the last turn (kerbs, tyre stacks),
//   then the final straight through the town square: the mud pit, the grandstand, the FINISH arch, the town hall (and
//   its podium), the school (its playground and its NO RECESS sign), and our house, whose driveway is my workshop.
// The course is a smooth curve: COURSE.at(s) gives the point s along it (x, y, z, heading, pitch, left normal).
// Karts: my laundry basket on a skateboard with a pizza-box spoiler; Chad's golden kart with two rockets.
import * as THREE from 'three';
import { box, mat, geo, canvasTex, rng, clamp, lerp, glowSprite } from '/src/lib.js';
import { Character } from '/src/char.js';
import { Crowd } from '/src/crowd.js';
import * as K from '/src/kit.js';

// ---------- the cast ----------
const ME0 = { roblox: true, hoodie: true, skin: 0xf3c9a2, hair: 0x5a3416, hairStyle: 'messy', shirt: 0xf28c28, pants: 0x2a3a5a, jeans: true,
  sneakers: 0xffffff, sole: 0x2f8fd6, scale: 0.72 };
const CHAD0 = { roblox: true, skin: 0xf6d2b0, hair: 0xf2c75c, hairStyle: 'spiky', shirt: 0xffffff, jacket: 0xe0453a, pants: 0x2b2b3a, jeans: true,
  sneakers: 0xffffff, sole: 0xe0453a, scale: 0.74 };
export const ME = ME0;
export const ME_H = { ...ME0, hat: 'helmet', hatColor: 0x3ecf8e };
export const ME_CROWN = { ...ME0, hat: 'crown' };
export const CHAD = CHAD0;
export const CHAD_H = { ...CHAD0, hat: 'helmet', hatColor: 0xf5c542 };
export const CHAD_CROWN = { ...CHAD0, hat: 'crown' };
const ANN = { roblox: true, skin: 0xe3b48b, hair: 0x2d2119, hairStyle: 'short', mustache: 0x2d2119, shirt: 0xffffff, jacket: 0x2b3a67, pants: 0x2b2b3a,
  shoes: 0x1e1e1e, sole: 0x1e1e1e, hat: 'tophat', hatColor: 0x1b1b22, bowtie: 0xe0453a, scale: 1.0 };
const MOM = { roblox: true, skin: 0xf3c9a2, hair: 0x6a3a1a, hairStyle: 'long', shirt: 0x7fc6c0, pants: 0x3a3a5a, jeans: true, shoes: 0xffffff, sole: 0xdddddd, scale: 0.95 };
const BAKER = { roblox: true, skin: 0xf0c8a0, hair: 0x2a1d14, hairStyle: 'short', mustache: 0x2a1d14, shirt: 0xffffff, pants: 0x3a3a4a, hat: 'chef',
  apron: 0xffffff, shoes: 0x1e1e1e, sole: 0x1e1e1e, belly: true, scale: 1.0 };
const MAIL = { roblox: true, skin: 0x9c6a45, hair: 0x15110e, hairStyle: 'short', shirt: 0x5a8fd6, pants: 0x2b3a67, hat: 'cap', hatColor: 0x2b3a67,
  shoes: 0x1e1e1e, sole: 0x1e1e1e, scale: 1.0 };
const KIDS = [
  { roblox: true, tee: true, skin: 0xc68e62, hair: 0x1a1210, hairStyle: 'afro', shirt: 0xff6f91, pants: 0x2f3550, sneakers: 0xffffff, sole: 0xff6f91, scale: 0.7 },
  { roblox: true, tee: true, skin: 0xf6d2b0, hair: 0xd8692a, hairStyle: 'bob', shirt: 0x3ecf8e, pants: 0x5a4a7a, jeans: true, sneakers: 0xffffff, sole: 0x3ecf8e, scale: 0.66 },
  { roblox: true, hoodie: true, skin: 0xe3b48b, hair: 0x2a1d14, hairStyle: 'buzz', shirt: 0x2f8fd6, pants: 0x2a2f3a, jeans: true, sneakers: 0xffd34d, sole: 0xffffff, scale: 0.7 },
  { roblox: true, tee: true, skin: 0x8a5a3a, hair: 0x15110e, hairStyle: 'curly', shirt: 0xe0453a, pants: 0x3f7ac8, jeans: true, sneakers: 0xffffff, sole: 0xe0453a, scale: 0.68 },
  { roblox: true, tee: true, skin: 0xf3d2b0, hair: 0xe0b050, hairStyle: 'ponytail', shirt: 0x58c4f0, pants: 0xff8fc0, sneakers: 0xffffff, sole: 0x58c4f0, scale: 0.64 },
  { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0x5a3416, hairStyle: 'pigtails', shirt: 0xb68cf0, pants: 0x2f5d8a, jeans: true, sneakers: 0xffffff, sole: 0xb68cf0, scale: 0.66 },
];
// last year's racers (the opening shot): helmets, three colours
const RACERS = [
  { roblox: true, tee: true, skin: 0x9c6a45, hair: 0x15110e, hairStyle: 'short', shirt: 0x2f8fd6, pants: 0x2a2f3a, hat: 'helmet', hatColor: 0x2f8fd6, scale: 0.7 },
  { roblox: true, tee: true, skin: 0xf6d2b0, hair: 0xd8692a, hairStyle: 'bob', shirt: 0x3ecf8e, pants: 0x2a2f3a, hat: 'helmet', hatColor: 0xffffff, scale: 0.68 },
  { roblox: true, tee: true, skin: 0xe3b48b, hair: 0x2a1d14, hairStyle: 'buzz', shirt: 0xb68cf0, pants: 0x2a2f3a, hat: 'helmet', hatColor: 0xff6f91, scale: 0.7 },
];

// ---------- the hill ----------
export const HH = 65;                       // the hilltop's height
export const SLOPE_Z = 340;                 // the slope runs from z 0 (top) to z -340 (bottom): gentle at the crest, steep in the middle
export const hAt = (z) => { const u = clamp(-z / SLOPE_Z, 0, 1); return HH * (1 - u) * (1 - u); };   // a sharp lip at the top, a long runout at the bottom
export const RW = 6.5;                      // half the road's width
// the course: a smooth curve down the hill, a right-hand last turn at the bottom, then the final straight (along +x)
const CP = [[0, 46], [0, 12], [4, -50], [-6, -120], [7, -190], [-3, -258], [0, -318], [2, -360], [14, -394], [40, -413], [76, -421], [130, -421], [230, -421]];
export const COURSE = (() => {
  const curve = new THREE.CatmullRomCurve3(CP.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
  const N = 4000, P = curve.getSpacedPoints(N), L = curve.getLength(), ds = L / N;
  const X = P.map((p) => p.x), Z = P.map((p) => p.z);
  const at = (s) => {
    const f = clamp(s / L, 0, 1) * N, i = Math.min(N - 1, Math.floor(f)), u = f - i;
    const x = lerp(X[i], X[i + 1], u), z = lerp(Z[i], Z[i + 1], u);
    const i0 = Math.max(0, i - 2), i1 = Math.min(N, i + 3);
    const dx = X[i1] - X[i0], dz = Z[i1] - Z[i0], d = Math.hypot(dx, dz) || 1;
    const y = hAt(z), dy = hAt(Z[i1]) - hAt(Z[i0]);
    return { x, y, z, ry: Math.atan2(dx, dz), pitch: -Math.atan2(dy, d), n: [dz / d, -dx / d], d: [dx / d, dz / d] };
  };
  // the point off to the racer's left (off > 0) or right (off < 0)
  const side = (s, off) => { const p = at(s); const x = p.x + p.n[0] * off, z = p.z + p.n[1] * off; return [x, hAt(z), z]; };
  const sAt = (fn) => { let best = 0, bd = 1e9; for (let i = 0; i <= N; i++) { const v = fn(X[i], Z[i]); if (v < bd) { bd = v; best = i; } } return best * ds; };
  return { L, N, ds, X, Z, at, side, sAt };
})();
export const S_START = COURSE.sAt((x, z) => Math.abs(z - 24));      // the start line (on the flat top)
export const S_CREST = COURSE.sAt((x, z) => Math.abs(z - 0));       // where it tips over
export const S_BAKERY = COURSE.sAt((x, z) => Math.abs(z + 124));
export const S_MAIL = COURSE.sAt((x, z) => Math.abs(z + 196));
export const S_COW = COURSE.sAt((x, z) => Math.abs(z + 290));
export const S_TURN = COURSE.sAt((x, z) => Math.hypot(x - 18, z + 398)); // the last turn
export const S_MUD = COURSE.sAt((x, z) => (z < -415 ? Math.abs(x - 100) : 1e9));
export const S_FINISH = COURSE.sAt((x, z) => (z < -415 ? Math.abs(x - 130) : 1e9));
export const FIN_X = 130, FIN_Z = -421;
export const MUD = [100, -437];             // the mud pit, on the far (left) side of the final straight
export const STAND = [146, -406];           // the grandstand's front row (faces -z, toward the road)
export const HALL = [160, -462];            // the town hall front (faces +z, onto the square)
export const POD = [160, -449];             // its podium (faces +z)
export const SCHOOL = [60, -472];           // the school front (faces +z); its playground in front of it
export const PLAY = [60, -452];
export const HOME = [-120, -470];           // our house (front faces +z); the driveway to its right
export const DRIVE = [-104, -458];          // my workshop: the driveway
export const TRUCK = [196, -446];           // the ice cream truck, by the town hall

// ---------- helpers ----------
const TXC = {};
const once = (k, f) => (TXC[k] ??= f());
const V0 = new THREE.Vector3();
const EMOJI = "'Noto Color Emoji'";
const wordW = (text) => Math.max(720, Math.round(text.length * 108 + 120));
const wordTex = (text, fill, stroke) => once('w' + text + fill, () => canvasTex(wordW(text), 220, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.font = '900 140px Montserrat, Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = 30; g.strokeStyle = '#ffffff'; g.strokeText(text, w / 2, h / 2 + 6);
  g.lineWidth = 14; g.strokeStyle = stroke; g.strokeText(text, w / 2, h / 2 + 6);
  g.fillStyle = fill; g.fillText(text, w / 2, h / 2 + 6);
}));
const puffT = () => once('puff', () => canvasTex(128, 128, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  for (const [x, y, r] of [[64, 70, 40], [40, 76, 28], [88, 76, 30], [56, 50, 30], [78, 52, 26]]) {
    const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.75, 'rgba(235,238,242,0.95)'); gr.addColorStop(1, 'rgba(220,224,230,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
}));
const starT = () => once('star', () => canvasTex(128, 128, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.beginPath();
  for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 - Math.PI / 2, r = k % 2 ? 22 : 60; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); }
  g.closePath(); g.fill();
}));
const emojiTex = (e) => once('e' + e, () => canvasTex(128, 128, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.font = `100px ${EMOJI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, 64, 70);
}));
function puffs(scene, cap = 40) {
  const pool = [];
  for (let i = 0; i < cap; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT(), transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; scene.add(s); pool.push(s); }
  let n = 0;
  const f = (p, T, t0, { cnt = 9, dur = 0.7, rise = 0.6, size = 1.4, spread = 1.4, color = 0xf2e8ff, op = 0.95, seed = 1 } = {}) => {
    const a = T - t0; if (a < 0 || a > dur) return;
    const r = rng(seed);
    for (let k = 0; k < cnt && n < cap; k++) {
      const ang = (k / cnt) * Math.PI * 2 + r() * 0.6, sp = spread * (0.7 + r() * 0.6), u = a / dur;
      const s = pool[n++]; s.visible = true; s.material.color.setHex(color);
      const out = 1 - Math.pow(1 - u, 2.4);
      s.position.set(p[0] + Math.cos(ang) * sp * out, p[1] + (r() - 0.4) * spread * out + rise * u, p[2] + Math.sin(ang) * sp * out);
      const sz = size * (0.55 + 0.6 * out) * (0.8 + r() * 0.4); s.scale.set(sz, sz, 1);
      s.material.opacity = op * (1 - u) ** 1.3;
    }
  };
  f.clear = () => { n = 0; for (const s of pool) s.visible = false; };
  return f;
}
function starsFx(scene, cap = 24) {
  const pool = [];
  for (let i = 0; i < cap; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: starT(), transparent: true, depthWrite: false })); s.visible = false; scene.add(s); pool.push(s); }
  let n = 0;
  const cols = [0xffe066, 0xff8fd0, 0x8fe0ff, 0xffffff];
  const f = (p, T, t0, { cnt = 8, dur = 0.7, spread = 2.4, size = 0.7, seed = 3, colors = cols } = {}) => {
    const a = T - t0; if (a < 0 || a > dur) return;
    const r = rng(seed);
    for (let k = 0; k < cnt && n < cap; k++) {
      const ang = (k / cnt) * Math.PI * 2 + r(), el = (r() - 0.3) * 1.2, u = a / dur, out = 1 - (1 - u) ** 2;
      const s = pool[n++]; s.visible = true; s.material.color.setHex(colors[k % colors.length]);
      s.position.set(p[0] + Math.cos(ang) * spread * out, p[1] + el * spread * out, p[2] + Math.sin(ang) * spread * out);
      const z = size * (1 - u * 0.6) * (0.7 + r() * 0.6); s.scale.set(z, z, 1); s.material.rotation = a * 6 + k; s.material.opacity = 1 - u ** 2;
    }
  };
  f.clear = () => { n = 0; for (const s of pool) s.visible = false; };
  return f;
}
function words(scene, cap = 6) {
  const pool = [];
  for (let i = 0; i < cap; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false })); s.renderOrder = 20; s.visible = false; scene.add(s); pool.push(s); }
  let n = 0;
  const STY = { 'WHOOSH!': ['#ffffff', '#2f6ad6'], 'GO!': ['#3ecf8e', '#1d5a3a'], '3': ['#ffffff', '#c0303a'], '2': ['#ffffff', '#c0303a'], '1': ['#ffffff', '#c0303a'],
    'PFFT!': ['#cfcfcf', '#3a3a44'], 'SPLAT!': ['#8a5a2a', '#ffffff'], 'SKRRT!': ['#ffffff', '#e0453a'], 'ZOOM!': ['#ffd34d', '#c0303a'], 'MOO?': ['#ffffff', '#3a3a44'],
    'TIE?!': ['#ffd34d', '#2b3a67'], 'THUNK!': ['#ffffff', '#5a4a3a'], 'BONK!': ['#ffd34d', '#c0303a'], 'SHLOOP!': ['#8a5a2a', '#ffffff'], 'YAY!': ['#ffd34d', '#e0453a'],
    'HMPH!': ['#ffffff', '#c0303a'], 'NOM!': ['#ff8fc0', '#7a2a4a'] };
  const f = (text, p, T, t0, { size = 1.6, dur = 0.9, rise = 0.8, tilt = 0.12 } = {}) => {
    const a = T - t0; if (a < 0 || a > dur || n >= cap) return;
    const s = pool[n++]; const [fill, st] = STY[text] ?? ['#ffffff', '#2b2b3a'];
    const tex = wordTex(text, fill, st); if (s.material.map !== tex) { s.material.map = tex; s.material.needsUpdate = true; }
    const pop = a < 0.12 ? 0.3 + 0.95 * (a / 0.12) : a < 0.26 ? 1.25 - 0.25 * ((a - 0.12) / 0.14) : 1;
    s.visible = true; s.position.set(p[0], p[1] + rise * Math.min(1, a / dur) ** 0.6, p[2]);
    s.scale.set(size * (wordW(text) / 220) * pop, size * pop, 1); s.material.rotation = tilt * Math.sin(a * 20) * Math.exp(-a * 5) + tilt * 0.5;
    s.material.opacity = a > dur - 0.25 ? (dur - a) / 0.25 : 1;
  };
  f.clear = () => { n = 0; for (const s of pool) s.visible = false; };
  return f;
}
function sprite(scene, tex, { additive = false, depthTest = true } = {}) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
  s.visible = false; scene.add(s);
  const f = (p, size, op = 1, rot = 0, color = 0xffffff) => { s.visible = op > 0.01; s.position.set(...p); s.scale.set(size, size, 1); s.material.opacity = clamp(op); s.material.rotation = rot; s.material.color.setHex(color); };
  f.sprite = s; f.hide = () => { s.visible = false; };
  return f;
}
function emojis(scene, cap = 16) {
  const pool = [];
  for (let i = 0; i < cap; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false })); s.visible = false; scene.add(s); pool.push(s); }
  let n = 0;
  const f = (e, p, T, t0, { dur = 1.4, size = 1.1, rise = 2.4, wob = 0.5, seed = 1 } = {}) => {
    const a = T - t0; if (a < 0 || a > dur || n >= cap) return;
    const s = pool[n++]; const tex = emojiTex(e); if (s.material.map !== tex) { s.material.map = tex; s.material.needsUpdate = true; }
    const u = a / dur; s.visible = true;
    s.position.set(p[0] + Math.sin(a * 5 + seed) * wob, p[1] + rise * u, p[2]);
    const z = size * Math.min(1, a / 0.15); s.scale.set(z, z, 1); s.material.rotation = Math.sin(a * 7 + seed) * 0.3; s.material.opacity = u > 0.7 ? (1 - u) / 0.3 : 1;
  };
  f.clear = () => { n = 0; for (const s of pool) s.visible = false; };
  return f;
}
function debris(scene, make, cap = 24) {
  const pool = Array.from({ length: cap }, (_, i) => { const m = make(i); m.visible = false; scene.add(m); return m; });
  let n = 0;
  const f = (p, T, t0, { cnt = 12, dur = 1.0, speed = 6, up = 6, g = 18, size = 1, seed = 4, spin = 6, floor = -99, flat = false, dir = null, drag = 0 } = {}) => {
    const a = T - t0; if (a < 0 || a > dur) return;
    const r = rng(seed);
    for (let k = 0; k < cnt && n < cap; k++) {
      const ang = r() * Math.PI * 2, sp = speed * (0.4 + r() * 0.8), vu = up * (0.5 + r() * 0.8);
      const vx = dir ? dir[0] * sp + Math.cos(ang) * sp * 0.4 : Math.cos(ang) * sp, vz = dir ? dir[2] * sp + Math.sin(ang) * sp * 0.4 : Math.sin(ang) * sp;
      const m = pool[n++]; m.visible = true;
      const ta = drag ? (1 - Math.exp(-drag * a)) / drag : a;
      const y = Math.max(floor, p[1] + vu * ta - 0.5 * g * a * a);
      m.position.set(p[0] + vx * ta + (drag ? Math.sin(a * 4 + k) * 0.4 : 0), y, p[2] + vz * ta);
      m.rotation.set(flat ? 0 : a * spin * (r() - 0.5) * 2, a * spin * (r() - 0.5) * 2, a * spin * (r() - 0.5));
      m.scale.setScalar(size * (0.6 + r() * 0.6));
    }
  };
  f.clear = () => { n = 0; for (const m of pool) m.visible = false; };
  return f;
}

// ---------- props ----------
// an open map: a gently curved sheet with a roll at each side; .paper is its MapPaper. Origin at its centre, it faces +z.

// ---------- textures ----------
const roadTex = () => once('road', () => canvasTex(256, 512, (g, w, h) => {
  g.fillStyle = '#5b5f68'; g.fillRect(0, 0, w, h);
  const r = rng(3); for (let k = 0; k < 2600; k++) { g.fillStyle = r() < 0.5 ? 'rgba(30,30,36,0.25)' : 'rgba(200,200,210,0.16)'; g.fillRect(r() * w, r() * h, 2, 2); }
  g.fillStyle = '#f4f4f0'; g.fillRect(8, 0, 9, h); g.fillRect(w - 17, 0, 9, h);
  g.fillStyle = '#ffd34d'; g.fillRect(w / 2 - 5, 30, 10, 170); g.fillRect(w / 2 - 5, 286, 10, 170);
}, { repeat: [1, 1] }));
const kerbTex = () => once('kerb', () => canvasTex(64, 256, (g, w, h) => {
  for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? '#ffffff' : '#e0453a'; g.fillRect(0, k * h / 4, w, h / 4); }
}));
const checkTex = (nx = 8, ny = 2) => once('chk' + nx + ny, () => canvasTex(nx * 32, ny * 32, (g, w, h) => {
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { g.fillStyle = (i + j) % 2 ? '#111111' : '#ffffff'; g.fillRect(i * 32, j * 32, 32, 32); }
}));
const bannerTex = (text, bg = '#e0453a', fg = '#ffffff') => once('ban' + text, () => canvasTex(1024, 192, (g, w, h) => {
  for (let i = 0; i < 32; i++) for (let j = 0; j < 6; j++) { g.fillStyle = (i + j) % 2 ? '#111' : '#fff'; g.fillRect(i * 32, j * 32, 32, 32); }
  g.fillStyle = bg; g.fillRect(150, 18, w - 300, h - 36);
  g.font = '900 120px Montserrat, Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fg; g.fillText(text, w / 2, h / 2 + 6);
}));
const slotTex = () => once('slots', () => canvasTex(256, 128, (g, w, h) => {
  g.fillStyle = '#4aa8e8'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2c78b8';
  for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) { const x = 10 + i * 31, y = 22 + j * 34; g.beginPath(); g.roundRect(x, y, 20, 24, 8); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(0, 0, w, 8);
}));
const pizzaTex = () => once('pizza', () => canvasTex(512, 384, (g, w, h) => {
  g.fillStyle = '#d2aa6e'; g.fillRect(0, 0, w, h);
  const r = rng(5); for (let k = 0; k < 900; k++) { g.fillStyle = 'rgba(120,80,40,0.12)'; g.fillRect(r() * w, r() * h, 3, 1); }
  g.strokeStyle = '#b08a52'; g.lineWidth = 6; g.strokeRect(14, 14, w - 28, h - 28);
  g.font = '900 120px Montserrat, Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#d9303d'; g.fillText('PIZZA', w / 2, h / 2 - 40);
  g.font = '800 46px Montserrat, Arial, sans-serif'; g.fillStyle = '#2a2a2a'; g.fillText('HOT & FRESH', w / 2, h / 2 + 60);
}));
const turboTex = () => once('turbo', () => canvasTex(256, 128, (g, w, h) => {
  g.fillStyle = '#fbfbf4'; g.fillRect(0, 0, w, h);
  g.save(); g.translate(w / 2, h / 2); g.rotate(-0.06);
  g.font = 'italic 900 70px Montserrat, Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#e0453a'; g.fillText('TURBO', 0, 4); g.restore();
  g.strokeStyle = '#e0453a'; g.lineWidth = 5; g.beginPath(); g.moveTo(30, 104); g.lineTo(226, 100); g.stroke();
}));
const numTex = (n, bg = '#ffffff', fg = '#111') => once('num' + n + bg, () => canvasTex(128, 128, (g, w, h) => {
  g.fillStyle = bg; g.beginPath(); g.arc(64, 64, 60, 0, Math.PI * 2); g.fill();
  g.font = '900 86px Montserrat, Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fg; g.fillText(String(n), 64, 70);
}));
const posterTex = () => once('poster', () => canvasTex(512, 720, (g, w, h) => {
  g.fillStyle = '#ffd34d'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#111' : '#fff'; g.fillRect(i * 32, j * 32, 32, 32); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#c0303a';
  g.font = '900 92px Montserrat, Arial Black, sans-serif'; g.fillText('BIG HILL', w / 2, 150); g.fillText('RACE', w / 2, 250);
  g.fillStyle = '#2b3a67'; g.font = '900 52px Montserrat, Arial Black, sans-serif'; g.fillText('SATURDAY!', w / 2, 350);
  g.fillStyle = '#111'; g.font = '800 40px Montserrat, Arial, sans-serif'; g.fillText('WINNER =', w / 2, 460); g.fillText('MAYOR FOR A DAY', w / 2, 515);
  g.font = `120px ${EMOJI}`; g.fillText('🏁', w / 2, 630);
}));
const recessTex = () => once('recess', () => canvasTex(768, 512, (g, w, h) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c0303a'; g.lineWidth = 22; g.strokeRect(11, 11, w - 22, h - 22);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#c0303a'; g.font = '900 120px Montserrat, Arial Black, sans-serif'; g.fillText('NO RECESS', w / 2, 170);
  g.fillStyle = '#2a2a2a'; g.font = '800 52px Montserrat, Arial, sans-serif'; g.fillText('FOREVER!', w / 2, 290);
  g.font = 'italic 700 40px Georgia, serif'; g.fillText('by order of Mayor Chad 👑', w / 2, 400);
}));
const sashTex = () => once('sash', () => canvasTex(64, 512, (g, w, h) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#e0453a'; g.fillRect(0, 0, 8, h); g.fillRect(w - 8, 0, 8, h);
  g.save(); g.translate(w / 2, h / 2); g.rotate(Math.PI / 2); g.font = '900 44px Montserrat, Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#c0303a'; g.fillText('MAYOR', 0, 3); g.restore();
}));
const photoTex = () => once('photo', () => canvasTex(640, 480, (g, w, h) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#9fd3f2'; g.fillRect(20, 20, w - 40, h - 110);
  g.fillStyle = '#5b5f68'; g.fillRect(20, 250, w - 40, h - 340);
  for (let j = 0; j < 12; j++) { g.fillStyle = j % 2 ? '#111' : '#fff'; g.fillRect(w / 2 - 8, 20 + j * 25, 16, 25); }
  const head = (x, skin, hair, helm) => {
    g.fillStyle = skin; g.fillRect(x - 60, 120, 120, 110);
    g.fillStyle = helm; g.beginPath(); g.ellipse(x, 120, 72, 50, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#111'; g.fillRect(x - 30, 160, 14, 22); g.fillRect(x + 16, 160, 14, 22);
    g.strokeStyle = '#111'; g.lineWidth = 6; g.beginPath(); g.arc(x, 192, 26, 0.1, Math.PI - 0.1); g.stroke();
  };
  head(w / 2 - 80, '#f3c9a2', '#5a3416', '#3ecf8e'); head(w / 2 + 80, '#f6d2b0', '#f2c75c', '#f5c542');
  g.fillStyle = '#2a2a2a'; g.font = '900 46px Montserrat, Arial Black, sans-serif'; g.textAlign = 'center'; g.fillText('PHOTO FINISH', w / 2, h - 40);
}));
const strawTex = () => once('straw', () => canvasTex(128, 128, (g, w, h) => {
  g.fillStyle = '#e8c46a'; g.fillRect(0, 0, w, h); const r = rng(7);
  for (let k = 0; k < 260; k++) { g.strokeStyle = r() < 0.5 ? 'rgba(160,120,40,0.45)' : 'rgba(255,240,170,0.5)'; g.lineWidth = 2; g.beginPath(); const x = r() * w, y = r() * h; g.moveTo(x, y); g.lineTo(x + 18 * (r() - 0.5), y + 4); g.stroke(); }
  g.fillStyle = 'rgba(120,80,30,0.5)'; g.fillRect(0, 36, w, 5); g.fillRect(0, 88, w, 5);
}));
const cowTex = () => once('cow', () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#1e1e22';
  for (const [x, y, rx, ry] of [[50, 60, 40, 30], [170, 40, 34, 40], [120, 150, 50, 34], [220, 190, 30, 36], [40, 200, 34, 26]]) { g.beginPath(); g.ellipse(x, y, rx, ry, 0.4, 0, Math.PI * 2); g.fill(); }
}));
const mudTex = () => once('mud', () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#6a4424'; g.fillRect(0, 0, w, h); const r = rng(9);
  for (let k = 0; k < 140; k++) { g.fillStyle = r() < 0.5 ? 'rgba(40,24,10,0.35)' : 'rgba(150,100,60,0.3)'; g.beginPath(); g.ellipse(r() * w, r() * h, 6 + r() * 18, 4 + r() * 10, r() * 3, 0, Math.PI * 2); g.fill(); }
}, { repeat: [2, 2] }));

// ---------- props ----------
const metal = (c, o = {}) => mat(c, { metalness: 0.6, roughness: 0.3, ...o });
function wheel(g, r, w, x, y, z, color = 0x1e1e22, hub = 0xdfe3ea) {
  const wg = new THREE.Group(); wg.position.set(x, y, z); g.add(wg);
  const t = new THREE.Mesh(geo('whl' + r + w, () => new THREE.CylinderGeometry(r, r, w, 18)), mat(color, { roughness: 0.6 })); t.rotation.z = Math.PI / 2; wg.add(t);
  const h = new THREE.Mesh(geo('hub' + r + w, () => new THREE.CylinderGeometry(r * 0.45, r * 0.45, w + 0.04, 10)), mat(hub, { roughness: 0.35, metalness: 0.4 })); h.rotation.z = Math.PI / 2; wg.add(h);
  const sp = box(wg, w + 0.06, r * 1.5, r * 0.18, hub, 0, 0, 0, { r: 0.02 }); void sp;
  wg.userData.r = r; return wg;
}
const shadowAll = (g) => { g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return g; };
// my kart: a laundry basket on a skateboard, a pizza box on two sticks for a spoiler. Origin on the ground, front +z.
function basketKart() {
  const g = new THREE.Group(), wheels = [];
  const deckM = new THREE.MeshStandardMaterial({ color: 0xffffff, map: K.woodTex(), roughness: 0.6 });
  box(g, 2.1, 0.2, 5.2, 0, 0, 0.82, 0, { r: 0.08, material: deckM });
  box(g, 2.12, 0.04, 5.22, 0x2a2a30, 0, 0.93, 0, { r: 0.02 });
  for (const z of [-1.8, 1.8]) { box(g, 1.6, 0.18, 0.4, 0xb8bcc4, 0, 0.62, z, { r: 0.05, matOpts: { metalness: 0.5, roughness: 0.35 } });
    for (const x of [-0.85, 0.85]) wheels.push(wheel(g, 0.42, 0.34, x, 0.42, z, 0xffd34d, 0xffffff)); }
  // the basket: floor, four slotted walls, a thick rim, handle holes at the ends
  const bm = new THREE.MeshStandardMaterial({ color: 0xffffff, map: slotTex(), roughness: 0.45 }), rim = mat(0x2f86c8, { roughness: 0.4 });
  const BW = 2.5, BL = 3.4, BH = 1.15, y0 = 0.95;
  box(g, BW, 0.14, BL, 0x3a96d8, 0, y0 + 0.07, 0, { r: 0.05 });
  for (const s of [-1, 1]) { box(g, 0.14, BH, BL, 0, s * BW / 2, y0 + BH / 2, 0, { r: 0.04, material: bm }); box(g, BW, BH, 0.14, 0, 0, y0 + BH / 2, s * BL / 2, { r: 0.04, material: bm }); }
  for (const s of [-1, 1]) { box(g, 0.26, 0.18, BL + 0.2, 0, s * BW / 2, y0 + BH, 0, { r: 0.06, material: rim }); box(g, BW + 0.2, 0.18, 0.26, 0, 0, y0 + BH, s * BL / 2, { r: 0.06, material: rim }); }
  // TURBO, in marker, taped to the front
  const tb = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.75), new THREE.MeshStandardMaterial({ map: turboTex(), roughness: 0.8 })); tb.position.set(0, y0 + 0.55, BL / 2 + 0.09); g.add(tb);
  for (const x of [-0.8, 0.8]) box(g, 0.3, 0.12, 0.02, 0xdedcc8, x, y0 + 0.95, BL / 2 + 0.1, { r: 0.01, cast: false });
  // the spoiler: a pizza box on two sticks
  for (const x of [-0.75, 0.75]) { const st = box(g, 0.12, 1.5, 0.12, 0xc8a070, x, y0 + BH + 0.6, -BL / 2 - 0.25, { r: 0.03 }); st.rotation.x = -0.25; }
  const pz = new THREE.Group(); pz.position.set(0, y0 + BH + 1.35, -BL / 2 - 0.5); pz.rotation.x = -0.18; g.add(pz);
  box(pz, 2.5, 0.24, 1.9, 0xc9a26a, 0, 0, 0, { r: 0.03 });
  const top = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.8), new THREE.MeshStandardMaterial({ map: pizzaTex(), roughness: 0.8 })); top.rotation.x = -Math.PI / 2; top.position.y = 0.125; top.rotation.z = Math.PI; pz.add(top);
  // pull rope at the front
  const rope = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.05, 6, 20, Math.PI), mat(0xe0453a, { roughness: 0.8 })); rope.position.set(0, 1.4, BL / 2 + 0.25); rope.rotation.x = Math.PI / 2 + 0.6; g.add(rope);
  const seat = new THREE.Object3D(); seat.position.set(0, y0 + 0.12 - 1.36 * 0.72 + 0.04, -0.55); g.add(seat);
  g.userData = { wheels, seat, spoiler: pz };
  return shadowAll(g);
}
// Chad's kart: gold, low, a red stripe, a big 1, and two rockets with flames
function rocketKart() {
  const g = new THREE.Group(), wheels = [];
  const gold = metal(0xf5c542, { metalness: 0.75, roughness: 0.22 });
  box(g, 2.7, 0.9, 5.0, 0, 0, 1.05, -0.2, { r: 0.3, material: gold });
  const nose = new THREE.Mesh(geo('knose', () => new THREE.CylinderGeometry(0.3, 1.35, 2.0, 4, 1)), gold); nose.rotation.set(Math.PI / 2, Math.PI / 4, 0); nose.scale.set(1, 1, 0.55); nose.position.set(0, 0.95, 3.0); g.add(nose);
  box(g, 0.5, 0.92, 6.6, 0xe0453a, 0, 1.08, 0.3, { r: 0.1 });
  box(g, 2.2, 1.3, 0.3, 0x2a2a30, 0, 1.75, -1.6, { r: 0.1 });                                     // seat back
  box(g, 0.3, 0.3, 0.9, 0x2a2a30, 0, 1.7, 1.1, { r: 0.1 }); const sw = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.08, 8, 20), mat(0x2a2a30)); sw.position.set(0, 2.0, 0.75); sw.rotation.x = -0.6; g.add(sw);
  for (const s of [-1, 1]) { const n = new THREE.Mesh(new THREE.CircleGeometry(0.55, 24), new THREE.MeshStandardMaterial({ map: numTex(1, '#ffffff', '#c0303a'), roughness: 0.5 })); n.position.set(s * 1.36, 1.1, 0.3); n.rotation.y = s * Math.PI / 2; g.add(n); }
  for (const [x, z, r] of [[-1.45, 1.9, 0.55], [1.45, 1.9, 0.55], [-1.5, -1.9, 0.72], [1.5, -1.9, 0.72]]) wheels.push(wheel(g, r, 0.5, x, r, z, 0x1e1e22, 0xf5c542));
  // the rockets
  const flames = [], rockets = [];
  for (const s of [-1, 1]) {
    const rk = new THREE.Group(); rk.position.set(s * 0.85, 1.95, -2.2); g.add(rk); rockets.push(rk);
    const body = new THREE.Mesh(geo('rkb', () => new THREE.CylinderGeometry(0.42, 0.42, 2.6, 16)), metal(0xdfe3ea)); body.rotation.x = Math.PI / 2; rk.add(body);
    const tip = new THREE.Mesh(geo('rkt', () => new THREE.ConeGeometry(0.42, 0.9, 16)), mat(0xe0453a, { roughness: 0.4 })); tip.rotation.x = Math.PI / 2; tip.position.z = 1.75; rk.add(tip);
    const ring = new THREE.Mesh(geo('rkr', () => new THREE.CylinderGeometry(0.47, 0.36, 0.5, 16)), mat(0x3a3a44, { roughness: 0.4, metalness: 0.5 })); ring.rotation.x = Math.PI / 2; ring.position.z = -1.5; rk.add(ring);
    const fl = new THREE.Group(); fl.position.z = -1.75; rk.add(fl);
    const outer = new THREE.Mesh(geo('flo', () => new THREE.ConeGeometry(0.42, 2.4, 14)), new THREE.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false })); outer.rotation.x = -Math.PI / 2; outer.position.z = -1.2; fl.add(outer);
    const inner = new THREE.Mesh(geo('fli', () => new THREE.ConeGeometry(0.24, 1.4, 12)), new THREE.MeshBasicMaterial({ color: 0xfff1b0, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false })); inner.rotation.x = -Math.PI / 2; inner.position.z = -0.7; fl.add(inner);
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xff9a40, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); gl.scale.set(3.4, 3.4, 1); gl.position.z = -0.8; fl.add(gl);
    flames.push(fl);
  }
  const seat = new THREE.Object3D(); seat.position.set(0, 1.25 - 1.36 * 0.74, -0.7); g.add(seat);
  g.userData = { wheels, seat, flames, rockets };
  shadowAll(g); flames.forEach((f) => f.traverse((m) => { if (m.isMesh) m.castShadow = false; }));
  return g;
}
// last year's soapbox karts
function soapKart(color, num) {
  const g = new THREE.Group(), wheels = [];
  box(g, 2.3, 1.1, 4.6, color, 0, 1.15, 0, { r: 0.35, matOpts: { roughness: 0.35 } });
  const nose = new THREE.Mesh(geo('snose', () => new THREE.SphereGeometry(1.15, 16, 10)), mat(color, { roughness: 0.35 })); nose.scale.set(1, 0.48, 1.0); nose.position.set(0, 1.15, 2.3); g.add(nose);
  for (const s of [-1, 1]) { const n = new THREE.Mesh(new THREE.CircleGeometry(0.5, 20), new THREE.MeshStandardMaterial({ map: numTex(num), roughness: 0.5 })); n.position.set(s * 1.17, 1.2, 0.2); n.rotation.y = s * Math.PI / 2; g.add(n); }
  for (const [x, z] of [[-1.35, 1.6], [1.35, 1.6], [-1.35, -1.6], [1.35, -1.6]]) wheels.push(wheel(g, 0.55, 0.4, x, 0.55, z));
  const seat = new THREE.Object3D(); seat.position.set(0, 1.3 - 1.36 * 0.7, -0.6); g.add(seat);
  g.userData = { wheels, seat };
  return shadowAll(g);
}
// the two-seater we build together: two baskets on one long plank, one rocket, one pizza box
function twoSeater() {
  const g = new THREE.Group(); const wheels = [];
  const deckM = new THREE.MeshStandardMaterial({ color: 0xffffff, map: K.woodTex(), roughness: 0.6 });
  box(g, 2.3, 0.25, 9.2, 0, 0, 0.85, 0, { r: 0.08, material: deckM });
  for (const z of [-3.6, 3.6]) for (const x of [-0.95, 0.95]) wheels.push(wheel(g, 0.48, 0.36, x, 0.48, z, 0xffd34d, 0xffffff));
  const bm = new THREE.MeshStandardMaterial({ color: 0xffffff, map: slotTex(), roughness: 0.45 }), rim = mat(0x2f86c8, { roughness: 0.4 });
  const pm = new THREE.MeshStandardMaterial({ color: 0xff8fc0, map: slotTex(), roughness: 0.45 });
  for (const [zc, m] of [[2.0, bm], [-2.0, pm]]) {
    const BW = 2.5, BL = 3.4, BH = 1.15, y0 = 0.98;
    box(g, BW, 0.14, BL, 0x3a96d8, 0, y0 + 0.07, zc, { r: 0.05 });
    for (const s of [-1, 1]) { box(g, 0.14, BH, BL, 0, s * BW / 2, y0 + BH / 2, zc, { r: 0.04, material: m }); box(g, BW, BH, 0.14, 0, 0, y0 + BH / 2, zc + s * BL / 2, { r: 0.04, material: m }); }
    for (const s of [-1, 1]) { box(g, 0.26, 0.18, BL + 0.2, 0, s * BW / 2, y0 + BH, zc, { r: 0.06, material: rim }); box(g, BW + 0.2, 0.18, 0.26, 0, 0, y0 + BH, zc + s * BL / 2, { r: 0.06, material: rim }); }
  }
  const rk = new THREE.Group(); rk.position.set(0, 2.0, -4.6); g.add(rk);
  const body = new THREE.Mesh(geo('rkb', () => new THREE.CylinderGeometry(0.42, 0.42, 2.6, 16)), metal(0xdfe3ea)); body.rotation.x = Math.PI / 2; rk.add(body);
  const tip = new THREE.Mesh(geo('rkt', () => new THREE.ConeGeometry(0.42, 0.9, 16)), mat(0xe0453a, { roughness: 0.4 })); tip.rotation.x = Math.PI / 2; tip.position.z = 1.75; rk.add(tip);
  for (const x of [-0.75, 0.75]) box(g, 0.14, 1.3, 0.14, 0xc8a070, x, 2.4, -3.9, { r: 0.03 });
  const pz = new THREE.Group(); pz.position.set(0, 3.15, -3.9); pz.rotation.x = -0.15; g.add(pz);
  box(pz, 2.5, 0.24, 1.9, 0xc9a26a, 0, 0, 0, { r: 0.03 });
  const top = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.8), new THREE.MeshStandardMaterial({ map: pizzaTex(), roughness: 0.8 })); top.rotation.x = -Math.PI / 2; top.rotation.z = Math.PI; top.position.y = 0.125; pz.add(top);
  const tb = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.75), new THREE.MeshStandardMaterial({ map: turboTex(), roughness: 0.8 })); tb.position.set(0, 1.55, 3.8); g.add(tb);
  const seatA = new THREE.Object3D(); seatA.position.set(0, 1.12 - 1.36 * 0.72 + 0.04, 1.45); g.add(seatA);
  const seatB = new THREE.Object3D(); seatB.position.set(0, 1.12 - 1.36 * 0.74 + 0.04, -2.55); g.add(seatB);
  g.userData = { wheels, seatA, seatB };
  return shadowAll(g);
}
// a very confused cow (origin at its feet, facing +z); userData.head turns
function cow() {
  const g = new THREE.Group(); const spots = new THREE.MeshStandardMaterial({ map: cowTex(), roughness: 0.7 });
  box(g, 2.6, 2.3, 4.4, 0, 0, 3.0, 0, { r: 0.4, material: spots });
  for (const [x, z] of [[-0.85, 1.5], [0.85, 1.5], [-0.85, -1.5], [0.85, -1.5]]) { box(g, 0.7, 1.9, 0.7, 0xffffff, x, 0.95, z, { r: 0.15, material: spots }); box(g, 0.74, 0.35, 0.74, 0x2a2a2e, x, 0.17, z, { r: 0.1 }); }
  const head = new THREE.Group(); head.position.set(0, 3.9, 2.4); g.add(head);
  box(head, 1.7, 1.6, 1.8, 0, 0, 0.1, 0.5, { r: 0.35, material: spots });
  box(head, 1.5, 0.9, 0.6, 0xf2a6b8, 0, -0.35, 1.45, { r: 0.25 });
  for (const s of [-1, 1]) {
    box(head, 0.2, 0.22, 0.1, 0x4a2a3a, s * 0.35, -0.3, 1.76, { r: 0.05 });                            // nostrils
    const eye = box(head, 0.36, 0.42, 0.08, 0xffffff, s * 0.45, 0.45, 1.42, { r: 0.08 }); void eye;
    box(head, 0.18, 0.22, 0.06, 0x111111, s * 0.42, 0.42, 1.47, { r: 0.05 });
    box(head, 0.6, 0.2, 0.36, 0xf2f2f2, s * 1.05, 0.55, 0.35, { r: 0.08 });                             // ears
    const horn = box(head, 0.18, 0.55, 0.18, 0xf4ecd6, s * 0.55, 1.05, 0.3, { r: 0.08 }); horn.rotation.z = -s * 0.4;
    const brow = box(head, 0.42, 0.08, 0.06, 0x2a2a2e, s * 0.45, 0.78, 1.45, { r: 0.02 }); brow.rotation.z = s * 0.35;   // one up, one down: confused
    if (s > 0) brow.position.y = 0.86;
  }
  box(g, 0.14, 1.4, 0.14, 0x2a2a2e, 0, 2.6, -2.3, { r: 0.05 });   // tail
  g.userData.head = head;
  return shadowAll(g);
}
function arch(p, x, z, ry, text, w = 18, h = 11, color = '#e0453a') {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  const chk = new THREE.MeshStandardMaterial({ map: checkTex(1, 8), roughness: 0.6 });
  for (const s of [-1, 1]) box(g, 1.0, h, 1.0, 0, s * w / 2, h / 2, 0, { r: 0.08, material: chk });
  const bn = box(g, w + 1.4, 2.6, 0.5, 0xffffff, 0, h + 0.8, 0, { r: 0.08 });
  for (const sz of [-1, 1]) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(w + 1.3, 2.5), new THREE.MeshStandardMaterial({ map: bannerTex(text, color), roughness: 0.6 })); pl.position.set(0, h + 0.8, sz * 0.26); if (sz < 0) pl.rotation.y = Math.PI; g.add(pl); }
  void bn;
  K.balloon(g, -w / 2, h + 2.6, 0, 0xffd34d, 0.9); K.balloon(g, w / 2, h + 2.6, 0, 0x58c4f0, 0.9);
  return shadowAll(g);
}
function fence(p, a, b, h = 2.2) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 4)), ry = Math.atan2(b[0] - a[0], b[1] - a[1]);
  const wood = mat(0xf4f0e6, { roughness: 0.7 });
  for (let k = 0; k <= n; k++) { const x = lerp(a[0], b[0], k / n), z = lerp(a[1], b[1], k / n); box(p, 0.35, h, 0.35, 0, x, hAt(z) + h / 2, z, { r: 0.05, material: wood }); }
  for (let k = 0; k < n; k++) {
    const x0 = lerp(a[0], b[0], k / n), z0 = lerp(a[1], b[1], k / n), x1 = lerp(a[0], b[0], (k + 1) / n), z1 = lerp(a[1], b[1], (k + 1) / n);
    const y0 = hAt(z0), y1 = hAt(z1), len = Math.hypot(x1 - x0, z1 - z0, y1 - y0);
    for (const hh of [0.75, 1.6]) { const r = box(p, 0.2, 0.3, len, 0, (x0 + x1) / 2, (y0 + y1) / 2 + hh, (z0 + z1) / 2, { r: 0.04, material: wood }); r.rotation.set(-Math.atan2(y1 - y0, Math.hypot(x1 - x0, z1 - z0)), ry, 0, 'YXZ'); }
  }
}
function barn(p, x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, hAt(z), z); g.rotation.y = ry; p.add(g);
  box(g, 20, 14, 18, 0xc0392b, 0, 7, -9, { r: 0.1 });
  box(g, 20.6, 1.0, 18.6, 0x7a5a4a, 0, 0.5, -9, { r: 0.05 });
  const roof = new THREE.Shape(); roof.moveTo(-11, 0); roof.lineTo(-7, 6); roof.lineTo(7, 6); roof.lineTo(11, 0); roof.lineTo(-11, 0);
  const rm = new THREE.Mesh(new THREE.ExtrudeGeometry(roof, { depth: 19.2, bevelEnabled: false }), mat(0x5a4a4a, { roughness: 0.7 })); rm.position.set(0, 14, -18.6); g.add(rm);
  box(g, 8, 9, 0.3, 0xffffff, 0, 4.5, 0.1, { r: 0.04 }); box(g, 7, 8, 0.32, 0xa03024, 0, 4.4, 0.12, { r: 0.04 });
  for (const s of [-1, 1]) { const d = box(g, 0.4, 10.4, 0.34, 0xffffff, 0, 4.5, 0.15, { r: 0.03 }); d.rotation.z = s * 0.72; }
  box(g, 4, 3, 0.3, 0xffffff, 0, 11.4, 0.1, { r: 0.04 }); box(g, 3.2, 2.3, 0.32, 0x3a2a24, 0, 11.4, 0.12, { r: 0.04 });
  const silo = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 22, 20), mat(0xdfe3ea, { roughness: 0.4, metalness: 0.3 })); silo.position.set(14, 11, -8); g.add(silo);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(3.4, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xc0392b, { roughness: 0.5 })); dome.position.set(14, 22, -8); g.add(dome);
  return shadowAll(g);
}
function grandstand(p, x, z, len = 64, ry = Math.PI) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  const seat = [0xe0453a, 0xffffff, 0x2f8fd6, 0xffffff];
  for (let k = 0; k < 4; k++) { box(g, len, 1.2 * (k + 1), 2.6, 0xb8bcc4, 0, 0.6 * (k + 1), -k * 2.6, { r: 0.04 }); box(g, len, 0.3, 1.0, seat[k], 0, 1.2 * (k + 1) + 0.15, -k * 2.6 - 0.4, { r: 0.04 }); }
  box(g, len, 0.8, 0.3, 0xffffff, 0, 0.4, 1.4, { r: 0.04 });
  const roof = box(g, len + 2, 0.5, 12, 0xffffff, 0, 10.5, -4.0, { r: 0.06 }); void roof;
  for (const xx of [-len / 2, -len / 6, len / 6, len / 2]) box(g, 0.5, 10.5, 0.5, 0xdfe3ea, xx, 5.25, -9.6, { r: 0.06 });
  const front = new THREE.Mesh(new THREE.PlaneGeometry(len + 2, 1.6), new THREE.MeshStandardMaterial({ map: checkTex(40, 2), roughness: 0.6 })); front.position.set(0, 9.9, 2.01); g.add(front);
  return shadowAll(g);
}
// the town hall: columns, steps, a clock, flags
function townHall(p) {
  const [hx, hz] = HALL; const g = new THREE.Group(); g.position.set(hx, 0, hz); p.add(g);
  const wall = new THREE.MeshStandardMaterial({ color: 0xf2e6d0, map: K.brickTex(), roughness: 0.85 }), trim = mat(0xffffff, { roughness: 0.5 });
  box(g, 40, 20, 22, 0, 0, 10 + 1.2, -13, { r: 0.1, material: wall });
  for (let k = 0; k < 4; k++) box(g, 34 - k * 1.2, 0.4, 2.4, 0xe8e2d6, 0, 0.2 + k * 0.4, 3.0 - k * 1.0, { r: 0.05 });
  box(g, 38, 1.2, 7, 0, 0, 1.0, -0.8, { r: 0.05, material: trim });
  for (let k = -4; k <= 4; k++) { if (k === 0) continue; const c = new THREE.Mesh(geo('hcol', () => new THREE.CylinderGeometry(0.8, 0.9, 15, 14)), trim); c.position.set(k * 4.2, 9.1, 1.4); g.add(c); }
  box(g, 40, 1.6, 5, 0, 0, 17.4, 0.6, { r: 0.08, material: trim });
  const ped = new THREE.Shape(); ped.moveTo(-20, 0); ped.lineTo(20, 0); ped.lineTo(0, 6); ped.lineTo(-20, 0);
  const pm = new THREE.Mesh(new THREE.ExtrudeGeometry(ped, { depth: 5, bevelEnabled: false }), trim); pm.position.set(0, 18.2, -1.9); g.add(pm);
  const clock = new THREE.Mesh(new THREE.CircleGeometry(1.8, 32), new THREE.MeshStandardMaterial({ map: K.signTex(['🕑'], { bg: '#ffffff', fg: '#222', w: 128, h: 128 }), roughness: 0.4 })); clock.position.set(0, 20.4, 3.15); g.add(clock);
  box(g, 6, 9, 0.4, 0x7a4a2a, 0, 6.0, -1.9, { r: 0.04 });
  K.signBoard(g, 'TOWN HALL', 0, 15.4, 3.15, 16, 2.0, { bg: '#2b3a67', fg: '#ffd34d' });
  for (const s of [-1, 1]) for (const xx of [12, 16]) box(g, 3.0, 6, 0.3, 0x9fd3f2, s * xx, 9, -1.9, { r: 0.04, matOpts: { roughness: 0.1 } });
  for (const s of [-1, 1]) { box(g, 0.3, 14, 0.3, 0xdfe3ea, s * 23, 7, 3, { r: 0.08 }); box(g, 4, 2.4, 0.1, s < 0 ? 0x2f8fd6 : 0xe0453a, s * 23 + 2.1 * s, 12.6, 3, { r: 0.02 }); }
  return shadowAll(g);
}
function iceTruck(p, x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  box(g, 5.4, 5.4, 11, 0xffffff, 0, 3.7, -0.8, { r: 0.45, matOpts: { roughness: 0.35 } });
  box(g, 5.2, 2.6, 3.0, 0xffffff, 0, 2.3, 6.0, { r: 0.4, matOpts: { roughness: 0.35 } });
  box(g, 5.45, 1.2, 11.1, 0xff8fc0, 0, 2.2, -0.8, { r: 0.1 });
  box(g, 4.6, 1.5, 0.2, 0x23344d, 0, 4.3, 4.6, { r: 0.05, matOpts: { roughness: 0.1 } });
  box(g, 0.2, 2.6, 5.4, 0x2a2a30, 2.72, 4.6, -1.0, { r: 0.05 });                 // the serving window (on its right side)
  box(g, 0.9, 0.2, 5.8, 0xff8fc0, 3.1, 3.3, -1.0, { r: 0.04 });
  K.signBoard(g, 'ICE CREAM', 2.76, 6.9, -1.0, 7, 1.4, { bg: '#ff8fc0', fg: '#ffffff', border: '#ffffff' }, Math.PI / 2);
  for (const [xx, zz] of [[-2.7, 3.8], [2.7, 3.8], [-2.7, -4.6], [2.7, -4.6]]) wheel(g, 1.0, 0.7, xx, 1.0, zz);
  // the giant cone on the roof
  const cn = new THREE.Mesh(new THREE.ConeGeometry(1.4, 3.6, 16), mat(0xe0a060, { roughness: 0.6 })); cn.rotation.x = Math.PI; cn.position.set(0, 8.4, -1.5); g.add(cn);
  for (const [yy, c] of [[10.6, 0xff8fc0], [11.9, 0xfff6e0], [13.0, 0x7a4a2a]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(1.35, 18, 12), mat(c, { roughness: 0.5 })); s.position.set(0, yy, -1.5); g.add(s); }
  const ch = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 8), mat(0xe0303a, { roughness: 0.3 })); ch.position.set(0, 14.3, -1.5); g.add(ch);
  return shadowAll(g);
}
function iceCone(color = 0xff8fc0) {
  const g = new THREE.Group();
  const c = new THREE.Mesh(geo('icone', () => new THREE.ConeGeometry(0.28, 0.85, 12)), mat(0xe0a060, { roughness: 0.6 })); c.rotation.x = Math.PI; g.add(c);
  const s = new THREE.Mesh(geo('iscoop', () => new THREE.SphereGeometry(0.33, 12, 8)), mat(color, { roughness: 0.5 })); s.position.y = 0.5; g.add(s);
  return g;
}
function mic() { const g = new THREE.Group(); box(g, 0.22, 0.9, 0.22, 0x2a2a30, 0, 0, 0, { r: 0.08 }); const h = new THREE.Mesh(geo('mich', () => new THREE.SphereGeometry(0.24, 12, 8)), mat(0x9a9aa4, { roughness: 0.4, metalness: 0.5 })); h.position.y = 0.55; g.add(h); return g; }
function flagStick(tex) {
  const g = new THREE.Group(); box(g, 0.12, 3.0, 0.12, 0xdfe3ea, 0, 1.1, 0, { r: 0.03 });
  const geom = new THREE.PlaneGeometry(1.9, 1.3, 12, 1); geom.translate(0.95, 0, 0);
  const f = new THREE.Mesh(geom, new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.7 })); f.position.y = 2.0; g.add(f);
  g.userData.cloth = f; g.userData.base = Float32Array.from(geom.attributes.position.array);
  return g;
}
const waveFlag = (fl, T, amp = 0.25) => { const m = fl.userData.cloth, pos = m.geometry.attributes.position, b = fl.userData.base;
  for (let i = 0; i < pos.count; i++) { const x = b[i * 3]; pos.setZ(i, Math.sin(x * 2.6 - T * 14) * amp * (x / 1.9)); } pos.needsUpdate = true; m.geometry.computeVertexNormals(); };
function photo() { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), new THREE.MeshBasicMaterial({ map: photoTex(), color: 0xe8e8e8, side: THREE.DoubleSide })); return m; }
function sash() {
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.5, 2.75, 0.06), [mat(0xffffff), mat(0xffffff), mat(0xffffff), mat(0xffffff), new THREE.MeshStandardMaterial({ map: sashTex(), roughness: 0.6 }), mat(0xffffff)]);
  m.position.set(0, 1.0, 0.53); m.rotation.z = 0.72; return m;
}
function shades() { const g = new THREE.Group(); box(g, 1.34, 0.34, 0.08, 0x111111, 0, 0.7, 0.64, { r: 0.05, matOpts: { roughness: 0.1, metalness: 0.4 } }); box(g, 1.4, 0.08, 0.6, 0x111111, 0, 0.82, 0.35, { r: 0.02 }); return g; }
function hammer() { const g = new THREE.Group(); box(g, 0.16, 1.2, 0.16, 0x9a6a43, 0, 0, 0, { r: 0.04 }); box(g, 0.7, 0.28, 0.28, 0x5a5a66, 0, 0.62, 0, { r: 0.05, matOpts: { metalness: 0.6, roughness: 0.3 } }); return g; }
function wrench() { const g = new THREE.Group(); box(g, 0.14, 1.1, 0.08, 0x9aa0aa, 0, 0, 0, { r: 0.03, matOpts: { metalness: 0.7, roughness: 0.3 } }); box(g, 0.42, 0.22, 0.08, 0x9aa0aa, 0, 0.6, 0, { r: 0.03, matOpts: { metalness: 0.7, roughness: 0.3 } }); return g; }
function tumbleweed() { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1.0, 1), new THREE.MeshStandardMaterial({ color: 0xa8844a, wireframe: true })); const m2 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.8, 1), m.material); m2.rotation.set(0.5, 0.7, 0.2); m.add(m2); return m; }
function letter() { const g = new THREE.Group(); box(g, 0.6, 0.02, 0.4, 0xffffff, 0, 0, 0, { r: 0.01, cast: false }); box(g, 0.14, 0.03, 0.14, 0xe0453a, 0.18, 0.01, -0.1, { r: 0.01, cast: false }); return g; }

// ---------- the course on the hill ----------
function ribbon(p, s0, s1, off0, off1, material, { step = 1, dy = 0.08, vScale = 26 } = {}) {
  const pos = [], uv = [], idx = []; let k = 0;
  for (let s = s0; s <= s1 + 1e-6; s += step) {
    const P = COURSE.at(s);
    for (const [o, u] of [[off0, 0], [off1, 1]]) { const x = P.x + P.n[0] * o, z = P.z + P.n[1] * o; pos.push(x, hAt(z) + dy, z); uv.push(u, s / vScale); }
    if (k > 0) { const a = (k - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    k++;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, material); m.receiveShadow = true; p.add(m); return m;
}
function course(p, S) {
  const L = COURSE.L;
  const rt = roadTex(); rt.wrapS = rt.wrapT = THREE.RepeatWrapping;
  ribbon(p, 0, L, RW, -RW, new THREE.MeshStandardMaterial({ map: rt, roughness: 0.85 }));
  const kt = kerbTex(); kt.wrapS = kt.wrapT = THREE.RepeatWrapping; const km = new THREE.MeshStandardMaterial({ map: kt, roughness: 0.6 });
  ribbon(p, S_TURN - 46, S_TURN + 34, RW + 1.5, RW - 0.1, km, { dy: 0.14, vScale: 6 }); ribbon(p, S_TURN - 46, S_TURN + 34, -RW + 0.1, -RW - 1.5, km, { dy: 0.14, vScale: 6 });
  // the start line and the finish line, painted across
  for (const s of [S_START, S_FINISH]) { const P = COURSE.at(s);
    const q = new THREE.Group(); q.position.set(P.x, P.y + 0.12, P.z); q.rotation.y = P.ry; p.add(q);
    const l = new THREE.Mesh(new THREE.PlaneGeometry(RW * 2, 2.2), new THREE.MeshStandardMaterial({ map: checkTex(12, 2), roughness: 0.7 })); l.rotation.x = -Math.PI / 2; l.receiveShadow = true; q.add(l); }
  // hay bales down both sides of the hill, tyre stacks round the last turn
  const bales = [], tyres = [];
  for (let s = S_CREST - 30; s < S_TURN - 40; s += 13) for (const o of [RW + 2.0, -RW - 2.0]) bales.push([s + (o > 0 ? 0 : 6.5), o]);
  for (let s = S_TURN + 40; s < S_FINISH - 20; s += 13) bales.push([s, -RW - 2.0]);
  for (let s = S_TURN - 42; s < S_TURN + 36; s += 3.6) tyres.push([s, RW + 2.6]);
  const bm = new THREE.InstancedMesh(new THREE.BoxGeometry(1.4, 1.5, 2.8), new THREE.MeshStandardMaterial({ map: strawTex(), roughness: 0.95 }), bales.length);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), v = new THREE.Vector3(), sc = new THREE.Vector3(1, 1, 1);
  bales.forEach(([s, o], i) => { const P = COURSE.at(s); const [x, y, z] = COURSE.side(s, o); M.compose(v.set(x, y + 0.72, z), q.setFromEuler(e.set(P.pitch, P.ry, 0)), sc); bm.setMatrixAt(i, M); });
  bm.castShadow = bm.receiveShadow = true; p.add(bm);
  const tm = new THREE.InstancedMesh(new THREE.TorusGeometry(0.75, 0.38, 8, 16), mat(0x1e1e22, { roughness: 0.7 }), tyres.length * 3);
  const tc = [0xffffff, 0xe0453a, 0x1e1e22]; const col = new THREE.Color();
  tyres.forEach(([s, o], i) => { const [x, y, z] = COURSE.side(s, o); for (let k = 0; k < 3; k++) { M.compose(v.set(x, y + 0.38 + k * 0.72, z), q.setFromEuler(e.set(Math.PI / 2, 0, 0)), sc); tm.setMatrixAt(i * 3 + k, M); tm.setColorAt(i * 3 + k, col.setHex(k === 1 ? tc[i % 2] : 0x1e1e22)); } });
  tm.castShadow = tm.receiveShadow = true; p.add(tm);
  // arches
  { const P = COURSE.at(S_START); S.startArch = arch(p, P.x, P.z, P.ry, 'START', RW * 2 + 5, 9, '#2f8fd6'); S.startArch.position.y = P.y; }
  { const P = COURSE.at(S_FINISH); S.finArch = arch(p, P.x, P.z, P.ry, 'FINISH', RW * 2 + 5, 10, '#e0453a'); }
  // the announcer's stand beside the start (left side)
  { const [x, y, z] = COURSE.side(S_START + 4, RW + 6); const g = new THREE.Group(); g.position.set(x, y, z); p.add(g);
    box(g, 4, 3, 4, 0xffffff, 0, 1.5, 0, { r: 0.06, matOpts: { map: K.woodTex() } }); box(g, 4.4, 0.4, 4.4, 0xe0453a, 0, 3.2, 0, { r: 0.05 });
    for (const sx of [-1, 1]) box(g, 0.2, 2.4, 0.2, 0xdfe3ea, sx * 2, 4.4, -2, { r: 0.04 });
    const sb = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.2), new THREE.MeshStandardMaterial({ map: bannerTex('RACE', '#2b3a67'), roughness: 0.6 })); sb.position.set(0, 1.9, 2.02); g.add(sb);
    S.annStand = [x, y + 3.4, z]; shadowAll(g); }
  // bunting over the start and along the final straight
  { const [ax, ay, az] = COURSE.side(S_START - 14, RW + 6), [bx, by, bz] = COURSE.side(S_START + 14, RW + 6); K.bunting(p, [ax, ay + 7, az], [bx, by + 7, bz], { n: 14 });
    const [cx, cy, cz] = COURSE.side(S_START - 14, -RW - 6), [dx, dy, dz] = COURSE.side(S_START + 14, -RW - 6); K.bunting(p, [cx, cy + 7, cz], [dx, dy + 7, dz], { n: 14 }); }
  for (const [x0, x1] of [[96, 124], [136, 176]]) K.bunting(p, [x0, 8, FIN_Z - 9], [x1, 8, FIN_Z - 9], { n: 14 });
}
// houses down the hill, on a stone plinth (the slope runs under them)
function hillHouse(p, s, side, o, seed) {
  const [x, , z] = COURSE.side(s, side * (RW + 14)); const P = COURSE.at(s);
  const f = [P.x - x, P.z - z]; const ry = Math.atan2(f[0], f[1]);
  const g = new THREE.Group(); g.position.set(x, hAt(z) - 0.35, z); g.rotation.y = ry; p.add(g);
  box(g, 18, 12, 16, 0x9b9189, 0, -5.5, -7, { r: 0.08 });
  K.cottage(g, { x: 0, z: 0, fence: false, W: 16, ...o, seed });
  return g;
}
function hill(p, S) {
  const sid = [0xf5b9c6, 0xb9e2b2, 0xe7e1f4, 0xa9d3ef, 0xf0c7a0, 0xffffff, 0xd9c4f0];
  const roofs = [0xb5473a, 0x4a4e69, 0x7a4b3a, 0x3d6b8f, 0x5a7a3a];
  const doors = [0xd94a3d, 0x2a9d8f, 0x3b6fd1, 0x2e8b57, 0xf28c28, 0x8e44ad];
  let i = 0;
  for (const [z, side] of [[-34, 1], [-40, -1], [-72, 1], [-80, -1], [-158, -1], [-160, 1], [-226, 1], [-232, -1]]) {
    const s = COURSE.sAt((x, zz) => Math.abs(zz - z));
    hillHouse(p, s, side, { siding: sid[i % sid.length], roof: roofs[(i * 3) % roofs.length], door: doors[(i * 5) % doors.length], shutter: 0x2f5d8a }, 60 + i); i++;
  }
  // the bakery, half way down on the right (it faces the road)
  { const s = S_BAKERY; const [x, , z] = COURSE.side(s, -(RW + 13)); const P = COURSE.at(s); const ry = Math.atan2(P.x - x, P.z - z);
    const g = new THREE.Group(); g.position.set(x, hAt(z) - 0.3, z); g.rotation.y = ry; p.add(g);
    box(g, 20, 12, 18, 0x9b9189, 0, -5.6, -8, { r: 0.08 });
    K.shop(g, { x: 0, z: 0, W: 18, H: 15, D: 16, wall: 0xfbe0ea, awning: [0xff6f91, 0xffffff], sign: 'BAKERY', signBg: '#ff6f91', signFg: '#ffffff' });
    const d = new THREE.Group(); d.position.set(0, 21.5, -6); g.add(d);
    d.add(new THREE.Mesh(new THREE.TorusGeometry(4.2, 1.9, 16, 36), mat(0xe0a060, { roughness: 0.6 })));
    const ic = new THREE.Mesh(new THREE.TorusGeometry(4.2, 1.65, 14, 36), mat(0xff8fb8, { roughness: 0.35 })); ic.position.z = 0.45; ic.scale.z = 0.9; d.add(ic);
    const sc = [0xffffff, 0xffd34d, 0x58c4f0, 0x3ecf8e, 0xb68cf0]; const r = rng(5);
    for (let k = 0; k < 46; k++) { const a = r() * 6.283, rr = 4.2 + (r() - 0.5) * 2.4; const q = box(d, 0.2, 0.5, 0.2, sc[k % 5], Math.cos(a) * rr, Math.sin(a) * rr, 1.95, { r: 0.07, cast: false }); q.rotation.z = r() * 3; }
    for (const sx of [-1, 1]) box(g, 0.7, 4, 0.7, 0x8a8a92, sx * 2.6, 16.5, -6, { r: 0.05 });
    shadowAll(g); S.bakeryAt = [x, hAt(z), z, ry]; S.bakery = g; }
  // the mailman's corner: a house and a mailbox on the left
  { const s = S_MAIL; const [x, y, z] = COURSE.side(s, RW + 4.5); K.mailbox(p, x, z, COURSE.at(s).ry + Math.PI / 2, 0x2f5d8a); p.children[p.children.length - 1].position.y = y; S.mailAt = [x, y, z]; }
  // the farm near the bottom, on the left: a fence, a barn, a silo; the cow at the fence
  { const s0 = S_COW - 40, s1 = S_COW + 40; const pts = []; for (let s = s0; s <= s1; s += 10) { const [x, , z] = COURSE.side(s, RW + 5.5); pts.push([x, z]); }
    for (let k = 0; k < pts.length - 1; k++) fence(p, pts[k], pts[k + 1]);
    const [bx, , bz] = COURSE.side(S_COW - 6, RW + 46); barn(p, bx, bz, Math.PI / 2);
    const [cx, cy, cz] = COURSE.side(S_COW, RW + 8.6); S.cowAt = [cx, cy, cz]; }
}
// the town square at the bottom: the mud pit, the grandstand, the town hall, the school, our house
function town(p, S) {
  // the mud pit
  { const g = new THREE.Group(); g.position.set(MUD[0], 0.06, MUD[1]); p.add(g);
    const shape = new THREE.Shape(); const r = rng(4); for (let k = 0; k <= 24; k++) { const a = k / 24 * Math.PI * 2, rr = 1 + 0.12 * Math.sin(a * 3 + 1) + 0.06 * r(); const x = Math.cos(a) * 8.5 * rr, z = Math.sin(a) * 5.2 * rr; if (k) shape.lineTo(x, z); else shape.moveTo(x, z); }
    const mt = mudTex(); mt.wrapS = mt.wrapT = THREE.RepeatWrapping;
    const m = new THREE.Mesh(new THREE.ShapeGeometry(shape, 24), new THREE.MeshStandardMaterial({ map: mt, color: 0xb08a6a, roughness: 0.2, metalness: 0.05 })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; g.add(m);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1, 0.08, 6, 40), mat(0x5a3a1e, { roughness: 0.9 })); rim.rotation.x = Math.PI / 2; rim.scale.set(8.7, 5.4, 6); g.add(rim);
    for (let k = 0; k < 9; k++) { const b = new THREE.Mesh(geo('mudb', () => new THREE.SphereGeometry(0.35, 8, 6)), mat(0x6a4424, { roughness: 0.2 })); b.position.set((r() - 0.5) * 11, 0.05, (r() - 0.5) * 5.5); b.scale.y = 0.4; g.add(b); }
    K.signBoard(p, 'MUD!', MUD[0] - 10, 2.6, MUD[1] - 3, 3.4, 1.4, { bg: '#8a5a2a', fg: '#ffffff' }, 0.6); }
  // the grandstand (faces the road, on the right of the final straight)
  grandstand(p, STAND[0], STAND[1], 64, Math.PI);
  // barriers along the far side of the final straight
  for (let x = 116; x < 200; x += 4) box(p, 3.8, 1.2, 0.4, (x / 4) % 2 ? 0xffffff : 0xe0453a, x + 2, 0.6, FIN_Z - RW - 2.4, { r: 0.05 });
  townHall(p);
  { const pod = K.podium(p, POD[0], POD[1], 0, { color: 0x6b3a1e, seal: '#2b3a67' }); pod.children.slice(-4).forEach((m) => { m.visible = false; });   // no mic stands: they hide the faces
    const mk = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), mat(0x333333)); mk.position.set(POD[0] + 0.9, 4.75, POD[1] + 0.6); p.add(mk);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.8, 6), mat(0x222222)); st.position.set(POD[0] + 0.9, 4.4, POD[1] + 0.45); st.rotation.x = 0.4; p.add(st); }
  box(p, 3.0, 1.6, 2.0, 0x9a6a43, POD[0], 0.8, POD[1] - 1.6, { r: 0.05, matOpts: { map: K.woodTex() } });     // a crate to stand on behind it
  // the school and its playground (the fence along the front; the sign on the gate)
  { const [sx, sz] = SCHOOL;
    K.shop(p, { x: sx, z: sz, W: 40, H: 18, D: 22, wall: 0xf0c7a0, awning: null, sign: 'TOWN SCHOOL', signBg: '#c0303a', signFg: '#ffffff' });
    const [px, pz] = PLAY; const g = new THREE.Group(); g.position.set(px, 0, pz); p.add(g);
    const sand = new THREE.Mesh(new THREE.BoxGeometry(22, 0.3, 14), mat(0xf2dca0, { roughness: 1 })); sand.position.set(0, 0.15, -1); sand.receiveShadow = true; g.add(sand);
    const post = mat(0x2f8fd6, { roughness: 0.4 }), PY = 5.0;
    for (const a of [-2.4, 2.4]) for (const b2 of [-2.4, 2.4]) box(g, 0.4, PY + 4.2, 0.4, 0, a - 4, (PY + 4.2) / 2, b2 - 1, { r: 0.08, material: post });
    box(g, 5.4, 0.35, 5.4, 0xffd34d, -4, PY, -1, { r: 0.06 });
    const roof = new THREE.Mesh(new THREE.ConeGeometry(4.4, 2.6, 4), mat(0xe0453a, { roughness: 0.5, flatShading: true })); roof.position.set(-4, PY + 5.4, -1); roof.rotation.y = Math.PI / 4; g.add(roof);
    const sl = box(g, 2.6, 0.3, 9.0, 0x3ecf8e, -4, PY / 2 + 0.2, 6.0 - 3.2, { r: 0.1 }); sl.rotation.x = 0.55; void sl;
    // swings
    for (const a of [-1, 1]) { const l = box(g, 0.35, 7.5, 0.35, 0xe0453a, 4 + a * 4.5, 3.6, -1, { r: 0.06 }); void l; }
    box(g, 9.4, 0.35, 0.35, 0xe0453a, 4, 7.3, -1, { r: 0.06 });
    for (const a of [-2, 2]) { box(g, 0.06, 5.0, 0.06, 0x555555, 4 + a - 0.5, 4.8, -1, { r: 0.01 }); box(g, 0.06, 5.0, 0.06, 0x555555, 4 + a + 0.5, 4.8, -1, { r: 0.01 }); box(g, 1.4, 0.2, 0.7, 0x2b2b3a, 4 + a, 2.3, -1, { r: 0.05 }); }
    // the fence and gate along the front (z = PLAY z + 7.5)
    const fz = pz + 7.5; const metalF = mat(0x3a8a4a, { roughness: 0.5 });
    for (let x = px - 14; x <= px + 14; x += 1.0) { if (Math.abs(x - px) < 2.6) continue; box(p, 0.12, 3.2, 0.12, 0, x, 1.6, fz, { r: 0.02, material: metalF }); }
    for (const hh of [0.4, 3.1]) { box(p, 11.6, 0.18, 0.18, 0, px - 8.3, hh, fz, { r: 0.03, material: metalF }); box(p, 11.6, 0.18, 0.18, 0, px + 8.3, hh, fz, { r: 0.03, material: metalF }); }
    S.gate = new THREE.Group(); S.gate.position.set(px - 2.5, 0, fz); p.add(S.gate);
    for (let k = 0; k < 6; k++) box(S.gate, 0.12, 3.0, 0.12, 0, 0.45 + k * 0.85, 1.6, 0, { r: 0.02, material: metalF });
    for (const hh of [0.5, 2.9]) box(S.gate, 5.0, 0.18, 0.18, 0, 2.5, hh, 0, { r: 0.03, material: metalF });
    S.recessSign = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.8), new THREE.MeshStandardMaterial({ map: recessTex(), roughness: 0.6, side: THREE.DoubleSide })); S.recessSign.position.set(2.5, 1.8, 0.14); S.gate.add(S.recessSign);
    S.playFz = fz; shadowAll(g); }
  // our house, the garage and the driveway (my workshop), the race poster on the garage wall
  { const [hx, hz] = HOME;
    K.cottage(p, { x: hx, z: hz, siding: 0xb9e2b2, roof: 0x7a4b3a, door: 0xd94a3d, shutter: 0x2f5d8a, fence: false, seed: 3 });
    for (const x of [hx - 34, hx - 68]) K.cottage(p, { x, z: hz, siding: 0xf5b9c6, roof: 0x4a4e69, door: 0x2a9d8f, fence: true, seed: 9 + x });
    const gx = hx + 17, gz = hz - 2; const g = new THREE.Group(); g.position.set(gx, 0, gz); p.add(g);
    box(g, 11, 9, 13, 0xb9e2b2, 0, 4.5, -6.5, { r: 0.06, matOpts: { map: K.sidingTex() } });
    box(g, 12, 0.8, 14, 0x7a4b3a, 0, 9.3, -6.5, { r: 0.06 });
    box(g, 8.4, 7, 0.3, 0x2a2420, 0, 3.5, 0.05, { r: 0.02 });                               // the open garage door: dark inside
    box(g, 8.8, 0.5, 0.4, 0xffffff, 0, 7.2, 0.1, { r: 0.04 });
    const sh = box(g, 0.3, 4, 4, 0x9a6a43, -3.8, 2, -4, { r: 0.04 }); void sh;
    const poster = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.6), new THREE.MeshStandardMaterial({ map: posterTex(), roughness: 0.7 })); poster.position.set(5.56, 4.2, -3.2); poster.rotation.y = Math.PI / 2; g.add(poster);
    const drive = box(p, 10, 0.1, 30, 0xc8c4bc, gx, 0.05, gz + 15, { r: 0.02, cast: false }); void drive;
    K.table(p, gx + 8.5, gz + 8, { W: 5.5, D: 3, H: 3.2, color: 0x9a6a43 });
    shadowAll(g); S.garage = [gx, gz]; }
  // the ice cream truck, parked by the town hall
  S.truck = iceTruck(p, TRUCK[0], TRUCK[1], 0);
  // lamp posts and trees round the square
  for (const x of [100, 140, 180, 220]) K.lampPost(p, x, FIN_Z + RW + 3.2);
  for (const [x, z] of [[24, -446], [96, -460], [126, -470], [204, -470], [-86, -446], [-150, -446]]) K.leafyTree(p, x, z, 1.1, 3);
}

export function makeRace() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { shadow: 60 }));
  scene.fog.near = 320; scene.fog.far = 2000;
  // the ground: flat, with the ridge of the hill rising behind the town
  const gg = new THREE.PlaneGeometry(3000, 3000, 1, 1500); const gp = gg.attributes.position;
  for (let i = 0; i < gp.count; i++) gp.setZ(i, hAt(-gp.getY(i)));
  gg.computeVertexNormals();
  const ground = new THREE.Mesh(gg, new THREE.MeshStandardMaterial({ map: K.grassTex(), roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  K.mountains(scene, { r0: 1000, r1: 1250, n: 30 });
  course(scene, S); hill(scene, S); town(scene, S);
  // trees everywhere but on the course, the farm and the square
  const fr = rng(31), spots = [], CS = []; for (let s = 0; s < COURSE.L; s += 8) { const P = COURSE.at(s); CS.push([P.x, P.z]); }
  while (spots.length < 380) {
    const x = (fr() - 0.5) * 900, z = 120 - fr() * 820;
    if (CS.some(([a, b]) => (a - x) ** 2 + (b - z) ** 2 < 34 * 34)) continue;
    if (z < -380 && z > -500 && x > -170 && x < 240) continue;
    if (x < -20 && x > -110 && z < -230 && z > -350) continue;
    spots.push([x, z, 0.9 + fr() * 0.7]);
  }
  const fo = K.forest(scene, spots, { seed: 12 });
  { const M = new THREE.Matrix4(), v = new THREE.Vector3();
    spots.forEach(([x, z], i) => { const y = hAt(z); fo.trunks.getMatrixAt(i, M); v.setFromMatrixPosition(M); M.setPosition(v.x, v.y + y, v.z); fo.trunks.setMatrixAt(i, M);
      for (let k = 0; k < 5; k++) { fo.clumps.getMatrixAt(i * 5 + k, M); v.setFromMatrixPosition(M); M.setPosition(v.x, v.y + y, v.z); fo.clumps.setMatrixAt(i * 5 + k, M); } });
    fo.trunks.instanceMatrix.needsUpdate = true; fo.clumps.instanceMatrix.needsUpdate = true; }

  // ---------- characters ----------
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.me = mk('me', ME); S.meH = mk('meH', ME_H); S.meCrown = mk('meCrown', ME_CROWN);
  S.chad = mk('chad', CHAD); S.chadH = mk('chadH', CHAD_H); S.chadCrown = mk('chadCrown', CHAD_CROWN);
  S.ann = mk('ann', ANN); S.mom = mk('mom', MOM); S.baker = mk('baker', BAKER); S.mail = mk('mail', MAIL);
  S.kids = KIDS.map((l, i) => mk('k' + i, l));
  S.racers = RACERS.map((l, i) => mk('r' + i, l));
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = null) => { c.root.visible = true; c.at(x, y ?? hAt(z), z, ry); c.root.rotation.order = 'YXZ'; c.root.scale.setScalar(c.o.scale ?? 1); c.pose(pose); if (face) c.setFace(face); return c; };
  S.hand = (c, side = 'R', off = 2.05) => { c.root.updateMatrixWorld(true); const v = (side === 'R' ? c.shR : c.shL).localToWorld(V0.set(0, -off, 0)); return [v.x, v.y, v.z]; };
  S.headAt = (c, up = 0.6, fwd = 0) => { c.root.updateMatrixWorld(true); const v = c.head.localToWorld(V0.set(0, up, fwd)); return [v.x, v.y, v.z]; };
  S.props = [];
  const keepAll = (o) => { o.traverse((q) => (q.userData.keep = true)); return o; };
  S.hold = (c, obj, side = 'R', off = [0, -2.1, 0.25], rot = [0, 0, 0]) => { const sh = side === 'R' ? c.shR : c.shL; sh.add(keepAll(obj)); obj.position.set(...off); obj.rotation.set(...rot); obj.visible = false; S.props.push(obj); return obj; };
  S.onHead = (c, obj) => { c.head.add(keepAll(obj)); obj.visible = false; S.props.push(obj); return obj; };
  S.onTorso = (c, obj) => { c.torso.add(keepAll(obj)); obj.visible = false; S.props.push(obj); return obj; };

  // ---------- karts ----------
  S.kMe = basketKart(); scene.add(S.kMe); S.kChad = rocketKart(); scene.add(S.kChad); S.k2 = twoSeater(); scene.add(S.k2);
  S.kOld = [soapKart(0x2f8fd6, 4), soapKart(0x3ecf8e, 7), soapKart(0xff6f91, 9)]; S.kOld.forEach((k) => scene.add(k));
  S.karts = [S.kMe, S.kChad, S.k2, ...S.kOld];
  const spin = (k, dist) => k.userData.wheels.forEach((w) => { w.rotation.x = dist / w.userData.r; });
  // a kart on the course at s, lane (+ left), with extra pitch/roll/yaw; it sits on the road
  S.kart = (k, s, lane = 0, { roll = 0, yaw = 0, pitch = 0, lift = 0, dist = null } = {}) => {
    const P = COURSE.at(s); const x = P.x + P.n[0] * lane, z = P.z + P.n[1] * lane;
    k.visible = true; k.position.set(x, hAt(z) + 0.08 + lift, z); k.rotation.set(P.pitch + pitch, P.ry + yaw, roll, 'YXZ');
    spin(k, dist ?? s); return P;
  };
  S.place = (k, x, z, ry, { y = null, pitch = 0, roll = 0, dist = 0 } = {}) => { k.visible = true; k.position.set(x, y ?? hAt(z), z); k.rotation.set(pitch, ry, roll, 'YXZ'); spin(k, dist); };
  const Qk = new THREE.Quaternion();
  // someone sitting in a kart (pose as for sitting; the kart's seat sets where)
  S.ride = (c, k, pose = {}, face = 'neutral', seat = 'seat') => {
    k.updateMatrixWorld(true); const p = k.userData[seat].getWorldPosition(new THREE.Vector3());
    S.put(c, p.x, p.z, 0, { sit: true, ...pose }, face, p.y);
    k.getWorldQuaternion(Qk); c.root.quaternion.copy(Qk); return c;
  };
  S.rideAt = (c, k, local, pose = {}, face = 'neutral') => {
    k.updateMatrixWorld(true); const p = k.localToWorld(new THREE.Vector3(...local));
    S.put(c, p.x, p.z, 0, { sit: true, ...pose }, face, p.y); k.getWorldQuaternion(Qk); c.root.quaternion.copy(Qk); return c;
  };
  S.flame = (k, a, T, sputter = 0) => k.userData.flames.forEach((f, i) => {
    const fl = sputter ? (Math.sin(T * 31 + i * 2) > 0.2 - sputter * 0.6 ? 0.25 : 1) * (1 - sputter * 0.7) : 1;
    const v = a * fl; f.visible = v > 0.02; f.scale.set(0.8 + 0.3 * v, 0.8 + 0.3 * v, v * (1 + 0.18 * Math.sin(T * 47 + i * 3)));
  });

  // ---------- props ----------
  S.shadesChad = S.onHead(S.chadH, shades()); S.shadesChad2 = S.onHead(S.chad, shades());
  S.sashKid = S.onTorso(S.kids[0], sash());
  S.sashChad = S.onTorso(S.chadCrown, sash()); S.sashMe = S.onTorso(S.meCrown, sash()); S.sashChadOld = S.onTorso(S.chad, sash());
  S.micAnn = S.hold(S.ann, mic(), 'R', [0, -2.0, 0.35], [-1.2, 0, 0]);
  S.flagGreen = S.hold(S.ann, flagStick(once('green', () => canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#3ecf8e'; g.fillRect(0, 0, w, h); }))), 'L', [0, -2.0, 0.1], [-1.3, 0, 0]);
  S.flagChk = S.hold(S.ann, flagStick(checkTex(6, 4)), 'L', [0, -2.0, 0.1], [-1.3, 0, 0]);
  S.photo = S.hold(S.ann, photo(), 'R', [0, -2.2, 0.4], [1.57, 0, 0]);
  S.hammer = S.hold(S.me, hammer(), 'R', [0, -2.0, 0.3], [-1.57, 0, 0]);
  S.wrench = S.hold(S.chad, wrench(), 'R', [0, -2.0, 0.3], [-1.57, 0, 0]);
  S.cones = S.kids.map((c, i) => S.hold(c, iceCone([0xff8fc0, 0xfff6e0, 0x7a4a2a, 0x9be08a, 0xffd34d, 0xb68cf0][i]), 'R', [0, -2.1, 0.35], [1.35, 0, 0]));
  S.coneMe = S.hold(S.meCrown, iceCone(0x7a4a2a), 'R', [0, -2.1, 0.35], [1.55, 0, 0]);
  S.coneChad = S.hold(S.chadCrown, iceCone(0xff8fc0), 'L', [0, -2.1, 0.35], [1.55, 0, 0]);
  S.donutTray = S.hold(S.baker, (() => { const g = new THREE.Group(); box(g, 2.4, 0.12, 1.4, 0xc0c4cc, 0, 0, 0, { r: 0.04 }); for (let k = 0; k < 6; k++) { const d = new THREE.Mesh(geo('dnt', () => new THREE.TorusGeometry(0.22, 0.11, 8, 14)), mat([0xff8fb8, 0x7a4a2a, 0xffd34d][k % 3])); d.rotation.x = Math.PI / 2; d.position.set(-0.8 + (k % 3) * 0.8, 0.12, k < 3 ? -0.3 : 0.3); g.add(d); } return g; })(), 'R', [0.6, -2.1, 0.6], [-1.57, 0, 0]);
  S.mailBag = S.hold(S.mail, (() => { const g = new THREE.Group(); box(g, 1.2, 1.3, 0.6, 0x7a5a3a, 0, 0, 0, { r: 0.12 }); return g; })(), 'L', [0.3, -1.6, 0.2]);
  S.cow = cow(); scene.add(S.cow); S.cow.visible = false;
  S.tumble = tumbleweed(); scene.add(S.tumble); S.tumble.visible = false;
  // build-montage pieces: a loose basket, a loose skateboard, a loose pizza box (shown one by one before the kart is whole)
  S.partBasket = (() => { const g = new THREE.Group(); const bm = new THREE.MeshStandardMaterial({ color: 0xffffff, map: slotTex(), roughness: 0.45 }), rim = mat(0x2f86c8, { roughness: 0.4 });
    const BW = 2.5, BL = 3.4, BH = 1.15; box(g, BW, 0.14, BL, 0x3a96d8, 0, 0.07, 0, { r: 0.05 });
    for (const s of [-1, 1]) { box(g, 0.14, BH, BL, 0, s * BW / 2, BH / 2, 0, { r: 0.04, material: bm }); box(g, BW, BH, 0.14, 0, 0, BH / 2, s * BL / 2, { r: 0.04, material: bm }); }
    for (const s of [-1, 1]) { box(g, 0.26, 0.18, BL + 0.2, 0, s * BW / 2, BH, 0, { r: 0.06, material: rim }); box(g, BW + 0.2, 0.18, 0.26, 0, 0, BH, s * BL / 2, { r: 0.06, material: rim }); }
    return shadowAll(g); })(); scene.add(S.partBasket);
  S.partBoard = (() => { const g = new THREE.Group(); const deckM = new THREE.MeshStandardMaterial({ color: 0xffffff, map: K.woodTex(), roughness: 0.6 });
    box(g, 2.1, 0.2, 5.2, 0, 0, 0.82, 0, { r: 0.08, material: deckM }); box(g, 2.12, 0.04, 5.22, 0x2a2a30, 0, 0.93, 0, { r: 0.02 }); const ws = [];
    for (const z of [-1.8, 1.8]) { box(g, 1.6, 0.18, 0.4, 0xb8bcc4, 0, 0.62, z, { r: 0.05 }); for (const x of [-0.85, 0.85]) ws.push(wheel(g, 0.42, 0.34, x, 0.42, z, 0xffd34d, 0xffffff)); }
    g.userData.wheels = ws; return shadowAll(g); })(); scene.add(S.partBoard);
  S.partPizza = (() => { const g = new THREE.Group(); box(g, 2.5, 0.24, 1.9, 0xc9a26a, 0, 0, 0, { r: 0.03 }); const top = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.8), new THREE.MeshStandardMaterial({ map: pizzaTex(), roughness: 0.8 })); top.rotation.x = -Math.PI / 2; top.position.y = 0.125; g.add(top); return shadowAll(g); })(); scene.add(S.partPizza);
  S.loose = [S.partBasket, S.partBoard, S.partPizza];

  // ---------- crowds ----------
  const raceSpots = [];
  { const r = rng(5);
    for (const side of [1, -1]) for (let s = S_START - 16; s < S_START + 18; s += 2.6) for (let row = 0; row < 3; row++) { const [x, y, z] = COURSE.side(s + (r() - 0.5), side * (RW + 3.5 + row * 2.6 + r() * 0.6)); raceSpots.push({ x, y, z, zone: 'start' }); }
    for (let k = 0; k < 4; k++) for (let x = STAND[0] - 30; x <= STAND[0] + 30; x += 2.4 + r() * 0.5) raceSpots.push({ x, y: 1.2 * (k + 1), z: STAND[1] + k * 2.6 + 0.4, ry: Math.PI, zone: 'stand' });
    for (let x = 116; x < 200; x += 2.4) for (let row = 0; row < 2; row++) raceSpots.push({ x: x + r() * 0.8, y: 0, z: FIN_Z - RW - 4.2 - row * 2.6, zone: 'far' });
    for (const s of [S_BAKERY - 14, S_MAIL + 30, S_TURN - 60]) for (let k = 0; k < 8; k++) { const [x, y, z] = COURSE.side(s + k * 2.2, (k % 2 ? 1 : -1) * (RW + 4 + r() * 2)); raceSpots.push({ x, y, z, zone: 'hill' }); } }
  S.crowd = new Crowd(scene, raceSpots, { seed: 9, faces: ['happy', 'smile', 'starry', 'grin', 'hugeGrin', 'shock', 'gasp', 'laugh', 'neutral'] });
  S.crowd.visible = false;
  const townSpots = []; { const r = rng(8); for (let row = 0; row < 6; row++) for (let k = 0; k < 13; k++) { const x = POD[0] - 19 + k * 3.1 + (row % 2) * 1.5 + r() * 0.6, z = POD[1] + 15 + row * 3.0 + r() * 0.6; townSpots.push({ x, z, ry: Math.PI }); } }
  S.town = new Crowd(scene, townSpots, { seed: 14, faces: ['happy', 'smile', 'grin', 'hugeGrin', 'laugh', 'starry', 'neutral', 'shock'] });
  S.town.visible = false;
  S.crowdLook = (T, mode, look, keep = null, face = null) => { S.crowd.visible = true; S.crowd.update(T, { mode, look, keep: keep ? (p) => keep(raceSpots[p.i]) : null, face }); };

  // ---------- fx ----------
  S.puff = puffs(scene, 60); S.stars = starsFx(scene, 40); S.word = words(scene, 8); S.emo = emojis(scene, 24);
  S.burst = K.sparkle(scene, 0xfff1b0); S.glow = sprite(scene, glowSprite(), { additive: true });
  const cc = [0xff5c8a, 0xffd34d, 0x3ecf8e, 0x58c4f0, 0xb68cf0, 0xff9a2e, 0xffffff];
  S.confetti = debris(scene, (i) => new THREE.Mesh(geo('conf', () => new THREE.PlaneGeometry(0.35, 0.22)), new THREE.MeshStandardMaterial({ color: cc[i % 7], side: THREE.DoubleSide, roughness: 0.6 })), 90);
  S.mud = debris(scene, () => new THREE.Mesh(geo('mudB', () => new THREE.IcosahedronGeometry(0.28, 0)), mat(0x6a4424, { roughness: 0.3, flatShading: true })), 50);
  S.donuts = debris(scene, (i) => { const d = new THREE.Mesh(geo('dnt2', () => new THREE.TorusGeometry(0.4, 0.2, 8, 14)), mat([0xff8fb8, 0x7a4a2a, 0xffd34d][i % 3], { roughness: 0.5 })); return d; }, 12);
  S.letters = debris(scene, () => letter(), 16);
  S.tools = debris(scene, (i) => [hammer, wrench, () => { const g = new THREE.Group(); box(g, 0.5, 0.5, 0.5, 0xd8a070, 0, 0, 0, { r: 0.05 }); return g; }][i % 3](), 12);
  S.sparks = debris(scene, () => new THREE.Mesh(geo('spk', () => new THREE.BoxGeometry(0.08, 0.08, 0.4)), new THREE.MeshBasicMaterial({ color: 0xffd34d })), 30);
  S.smoke = (p, T, t0, o = {}) => S.puff(p, T, t0, { color: 0x55555e, op: 0.9, rise: 2.2, ...o });
  S.dust = (p, T, t0, o = {}) => S.puff(p, T, t0, { color: 0xd8c8a8, op: 0.85, rise: 0.8, ...o });

  // ---------- light: 0 day, 1 golden hour ----------
  const PAL = [
    { sun: 0xfff0d6, si: 3.0, hemi: 0xdcefff, hi: 1.25, top: 0x2f86e0, bot: 0xcfe8ff, fog: 0xcfe6fb, sy: 1.0 },
    { sun: 0xffa860, si: 2.7, hemi: 0xffd0a8, hi: 1.0, top: 0x5a70d8, bot: 0xffb07a, fog: 0xf6c09a, sy: 0.38 },
  ];
  const cA = new THREE.Color(), cB = new THREE.Color();
  const mixC = (a, b, k) => cA.setHex(a).lerp(cB.setHex(b), k).getHex();
  S.mood = 0;
  S.setMood = (k) => {
    k = clamp(k); S.mood = k; const A = PAL[0], B = PAL[1];
    S.sun.color.setHex(mixC(A.sun, B.sun, k)); S.sun.intensity = lerp(A.si, B.si, k);
    S.hemi.color.setHex(mixC(A.hemi, B.hemi, k)); S.hemi.intensity = lerp(A.hi, B.hi, k);
    S.sky.material.uniforms.top.value.setHex(mixC(A.top, B.top, k));
    S.sky.material.uniforms.bottom.value.setHex(mixC(A.bot, B.bot, k));
    scene.fog.color.setHex(mixC(A.fog, B.fog, k));
  };
  // keep the sun's shadow box on what the camera looks at (the hill lifts it)
  S.light = (x, z, k = 1, y = null) => {
    const yy = y ?? hAt(z), sh = 60 * k, sy = lerp(1, PAL[1].sy, S.mood);
    S.sun.position.set(x + 55 * k - 60 * k * (1 - sy), yy + 95 * k * sy + 10, z + 75 * k); S.sun.target.position.set(x, yy, z);
    const c = S.sun.shadow.camera; c.left = c.bottom = -sh; c.right = c.top = sh; c.far = 600; c.updateProjectionMatrix();
  };
  S.flags = [S.flagGreen, S.flagChk];
  S.tick = (T) => { for (const f of S.flags) waveFlag(f, T); S.kChad.userData.rockets.forEach((r, i) => { r.rotation.z = 0; void i; }); };
  S.reset = () => {
    S.setMood(0);
    for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.rotation.set(0, 0, 0); c.root.quaternion.identity(); c.body.visible = true; }
    for (const o of S.props) o.visible = false;
    for (const k of S.karts) { k.visible = false; k.rotation.set(0, 0, 0); }
    S.kMe.userData.spoiler.visible = true;
    for (const o of [S.cow, S.tumble, ...S.loose]) o.visible = false;
    S.flame(S.kChad, 0, 0);
    S.recessSign.visible = true; S.gate.rotation.y = 0; S.cow.userData.head.rotation.set(0, 0, 0);
    S.crowd.visible = false; S.town.visible = false;
    S.puff.clear(); S.stars.clear(); S.word.clear(); S.emo.clear(); S.confetti.clear(); S.mud.clear(); S.donuts.clear(); S.letters.clear(); S.tools.clear(); S.sparks.clear();
    S.burst([0, 0, 0], 1, 0); S.glow.hide();
  };
  S.reset();
  return S;
}
