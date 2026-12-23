// Sets for "In This Town - Grandpa's Best Friend" (Part 36). Once a year, every grandparent gets to be ten years old
// again, for one whole day. One big outdoor set, 'town':
//   our street: Grandpa's house (the porch, his rocking chair) and mine next door;
//   the park (east, across the road): the KID AGAIN DAY gate, a pirate-ship playground with a plank over the sandbox,
//     a skate ramp, swings, a slide, the ice cream truck at the curb;
//   the hill (west): the old oak on top, where the sun goes down.
// Light: setMood(0) day .. 1 sunset .. 2 dusk.
import * as THREE from 'three';
import { box, mat, rng, clamp, lerp, canvasTex, glowSprite, geo } from '/src/lib.js';
import { Character } from '/src/char.js';
import * as K from '/src/kit.js';

// ---------- the cast ----------
export const ME = { roblox: true, hoodie: true, skin: 0xf3c9a2, hair: 0x4a2a16, hairStyle: 'messy', shirt: 0x2f8fd6, pants: 0x2a3a5a, jeans: true,
  sneakers: 0xffffff, sole: 0xe0453a, scale: 0.72 };
// Grandpa (old): bald, a white mustache, glasses, a brown cardigan, a red bow tie
const GPA = { roblox: true, skin: 0xf0c8a0, hair: 0xe4e4ec, hairStyle: 'bald', mustache: 0xe4e4ec, glasses: true, shirt: 0xf3ead8, jacket: 0x9a6a3a,
  bowtie: 0xd0303a, pants: 0x8a8aa0, shoes: 0x5a3a24, sole: 0x4a2e1c, scale: 0.96 };
// Grandpa at ten: brown hair, the same glasses, the same cardigan and bow tie (and his old-man shoes)
const KPA = { roblox: true, skin: 0xf0c8a0, hair: 0x6a4020, hairStyle: 'short', glasses: true, shirt: 0xf3ead8, jacket: 0x9a6a3a,
  bowtie: 0xd0303a, pants: 0x8a8aa0, shoes: 0x5a3a24, sole: 0x4a2e1c, scale: 0.7 };
// the grandma in the hook (old, then ten), and an old man with a cap (old, then ten)
const GMA = { roblox: true, skin: 0xf6d2b0, hair: 0xdcdce4, hairStyle: 'bun', glasses: true, shirt: 0xffffff, jacket: 0xff8fb0, pants: 0x6a5ab8,
  shoes: 0xffffff, sole: 0xff8fb0, scale: 0.92 };
const KMA = { ...GMA, hair: 0x8a4a20, scale: 0.66 };
const GP2 = { roblox: true, skin: 0x9c6a45, hair: 0xe4e4ec, hairStyle: 'short', beard: 0xe4e4ec, hat: 'cap', hatColor: 0x2f5d8a, shirt: 0x6ac8ff,
  pants: 0x3a3a4a, shoes: 0x1a1a1a, sole: 0x1a1a1a, scale: 0.95 };
const KP2 = { ...GP2, hair: 0x1a1210, beard: null, scale: 0.68 };
const VENDOR = { roblox: true, skin: 0xe3b48b, hair: 0x2a1a10, hairStyle: 'short', shirt: 0xffffff, apron: 0xff8fb0, hat: 'paper', hatColor: 0xff8fb0,
  pants: 0x2a2a35, shoes: 0x1a1a1a, sole: 0x1a1a1a, scale: 1.0 };
const KIDS = [
  { roblox: true, tee: true, skin: 0x8a5a3a, hair: 0x15110e, hairStyle: 'curly', hat: 'headband', hatColor: 0xe0453a, shirt: 0xffd34d, pants: 0x2a2f3a, sneakers: 0xffffff, sole: 0xe0453a, scale: 0.66 },
  { roblox: true, tee: true, skin: 0xf6d2b0, hair: 0xd8a040, hairStyle: 'ponytail', shirt: 0x6ac8ff, pants: 0x3e3a5c, sneakers: 0xffffff, sole: 0xb68cf0, scale: 0.64 },
  { roblox: true, tee: true, skin: 0xe3b48b, hair: 0x2a1a10, hairStyle: 'spiky', hat: 'headband', hatColor: 0x2f8fd6, shirt: 0xe0453a, pants: 0x2a2f3a, sneakers: 0x1a1a1a, sole: 0xffffff, scale: 0.68 },
  { roblox: true, tee: true, skin: 0xc68e62, hair: 0x1a1210, hairStyle: 'pigtails', hat: 'bow', hatColor: 0x3ecf8e, shirt: 0x3ecf8e, pants: 0x2f5d8a, sneakers: 0xffffff, sole: 0xffd34d, scale: 0.62 },
  { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0x7a3a1a, hairStyle: 'curly', shirt: 0xff8a3d, pants: 0x2a2f3a, sneakers: 0xffffff, sole: 0x2f8fd6, scale: 0.66 },
  { roblox: true, tee: true, skin: 0xf6d2b0, hair: 0x15110e, hairStyle: 'bob', shirt: 0xb68cf0, pants: 0x3c3a5c, sneakers: 0xffffff, sole: 0xff5c8a, scale: 0.64 },
];

// ---------- the layout ----------
export const GH = [0, -22];                 // Grandpa's house (faces +z); its porch: x -6..6, z -22..-17, top PORCH_Y
export const PORCH_Y = 1.25;
export const ROCK = [3.6, -19.6];           // his rocking chair on the porch (faces +z); the seat top is ROCK_SEAT
export const ROCK_SEAT = PORCH_Y + 1.9;
export const MYHOUSE = [35, -22];
export const NWALK = -9.6, SWALK = 9.6;     // the sidewalks
export const PK = [150, 40];                // the park
export const GATE = [150, 12.8];            // its gate (the banner over it)
export const SHIP = [150, 52], DECK_Y = 3.4; // the pirate ship (along x, the bow at +x); the wheel on a step at x-4.6 (top WHEEL_Y)
export const WHEEL_Y = 4.0;
export const PLANK = [151.6, 48.6, 43.2];   // x, z0 (at the rail), z1 (the end, over the sandbox)
export const SAND = [151.6, 42.6];
export const RAMP = [122, 30];              // the kicker (it rises toward +x; the lip at x+2.6, 1.6 up)
export const SWINGS = [176, 25], SLIDE = [182, 40];
export const TRUCK = [168, 3.8];            // the ice cream truck at the south curb (faces -x; its window faces the sidewalk)
export const HILL = [-250, -20], HILL_H = 13, HILL_S = 34;
export const hillY = (x, z) => HILL_H * Math.exp(-((x - HILL[0]) ** 2 + (z - HILL[1]) ** 2) / (HILL_S * HILL_S));
export const OAK = HILL;                     // the oak on top; we sit against its trunk on the east side
export const HOLE = [HILL[0] + 4.4, HILL[1] + 0.6];
// the kicker's surface height at x (world)
export const rampY = (x) => {
  const dx = x - RAMP[0]; if (dx < -2.6 || dx > 2.6) return 0;
  // the quadratic curve from (-2.6, 0) via (0.2, 0.25) to (2.6, 1.6): solve x(s) for s
  let lo = 0, hi = 1;
  for (let i = 0; i < 24; i++) { const s = (lo + hi) / 2, xs = -2.6 * (1 - s) ** 2 + 0.4 * (1 - s) * s + 2.6 * s * s; if (xs < dx) lo = s; else hi = s; }
  const s = (lo + hi) / 2; return 0.5 * (1 - s) * s + 1.6 * s * s;
};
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
// the NO! wave: a pale blue ring with a bright rim (the giggle wave is the same, in warm yellow)
const ringTex = () => once('ring', () => canvasTex(256, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  const gr = g.createRadialGradient(128, 128, 50, 128, 128, 126);
  gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.7, 'rgba(255,255,255,0.18)'); gr.addColorStop(0.9, 'rgba(255,255,255,0.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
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
  const STY = { 'MMMRRGH!': ['#ffffff', '#5a2a6a'], 'MMMMRRRGH!!': ['#ffffff', '#5a2a6a'], 'CHOMP!': ['#ffd34d', '#c0303a'], 'NOM NOM': ['#ffd34d', '#c0303a'],
    'YIP!': ['#ffffff', '#e0453a'], 'AAAH!': ['#ffffff', '#c0303a'], 'SCRIBBLE': ['#ffffff', '#2b2b3a'], 'THUNK!': ['#ffffff', '#2b2b3a'], 'CHIRP...': ['#ffffff', '#2b9142'],
    'CLAP!': ['#ffd34d', '#c0303a'], 'WOO!': ['#ffd34d', '#ff5c8a'], 'WOW!': ['#ffd34d', '#2b3a67'], 'SQUEAK!': ['#ffd34d', '#e0453a'], 'SHHH!': ['#ffffff', '#2f6ad6'],
    'GULP!': ['#ffd34d', '#2b9142'], 'TA-DA!': ['#ffd34d', '#ff5c8a'], '?!': ['#ffd34d', '#e0453a'], 'BIG': ['#ffffff', '#e0453a'], 'WILD': ['#ffffff', '#8e44ad'],
    'RIDICULOUS': ['#ffffff', '#2f8fd6'], 'BAWK!': ['#ffd34d', '#e0453a'], 'STRUM!': ['#ffffff', '#2b2b3a'], 'CRUNCH': ['#ffffff', '#3a8a3a'],
    'POOF!': ['#ffffff', '#ff5c8a'], 'ZOOM!': ['#ffd34d', '#e0453a'], 'FLIP!': ['#ffd34d', '#2f8fd6'], 'YUM!': ['#ffd34d', '#ff5c8a'], 'BRRR!': ['#bfe6ff', '#2f6ad6'],
    'ARR!': ['#ffd34d', '#1c1a24'], 'FWUMP!': ['#ffe8a8', '#a8702a'], 'DIG DIG': ['#ffffff', '#6a4426'], 'CLICK': ['#ffffff', '#2b2b3a'], 'KNOCK KNOCK': ['#ffffff', '#6a4426'],
    'SLURP!': ['#ffd34d', '#ff5c8a'], 'CLUNK!': ['#ffffff', '#6a4426'] };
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
// a pool of little meshes thrown out from p (spit, leaves, feathers, bolts); `at` freezes them at a moment (for the NO!)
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
function holdIn(c, obj, side = 'R', off = [0, -2.1, 0.25], rot = [0, 0, 0]) {
  const sh = side === 'R' ? c.shR : c.shL;
  obj.position.set(...off); obj.rotation.set(...rot); sh.add(obj); obj.visible = false; return obj;
}
function cast(scene, S, list) {
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  for (const [k, look] of list) S[k] = mk(k, look);
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.root.rotation.order = 'XYZ'; c.root.scale.setScalar(c.o.scale ?? 1); c.pose(pose); if (face) c.setFace(face); return c; };
  S.hand = (c, side = 'R', off = 2.05) => { c.root.updateMatrixWorld(true); const v = (side === 'R' ? c.shR : c.shL).localToWorld(V0.set(0, -off, 0)); return [v.x, v.y, v.z]; };
  S.headTop = (c, up = 1.6) => { c.root.updateMatrixWorld(true); const v = c.head.localToWorld(V0.set(0, up, 0)); return [v.x, v.y, v.z]; };
  S.headAt = (c, up = 0.6, fwd = 0) => { c.root.updateMatrixWorld(true); const v = c.head.localToWorld(V0.set(0, up, fwd)); return [v.x, v.y, v.z]; };
  S.props = [];
  const keepAll = (o) => { o.traverse((q) => (q.userData.keep = true)); return o; };
  S.hold = (c, obj, side, off, rot) => { const o = holdIn(c, keepAll(obj), side, off, rot); S.props.push(o); return o; };
  S.onHead = (c, obj, off = [0, 0, 0]) => { c.head.add(keepAll(obj)); obj.position.set(...off); obj.visible = false; S.props.push(obj); return obj; };
  S.onTorso = (c, obj, off = [0, 0, 0], rot = [0, 0, 0]) => { c.torso.add(keepAll(obj)); obj.position.set(...off); obj.rotation.set(...rot); obj.visible = false; S.props.push(obj); return obj; };
  S.pets = [];
  S.pet = (p) => { scene.add(p.root); p.root.visible = false; S.pets.push(p); return p; };
  S.putPet = (p, x, z, ry, pose = {}, face = 'neutral', y = 0) => { p.root.visible = true; p.at(x, y, z, ry); p.pose(pose); if (face) p.setFace(face); return p; };
  S.shades = [];
  S.hideCast = () => {
    for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.scale.setScalar(c.o.scale ?? 1); c.root.rotation.set(0, 0, 0); }
    for (const p of S.props) p.visible = false;
    for (const p of S.pets) { p.root.visible = false; p.root.rotation.set(0, 0, 0); p.root.scale.setScalar(p.o.scale); p.setFace('neutral'); }
    for (const h of S.shades) h.hide();
  };
}
const winTex = (kind) => once('win' + kind, () => canvasTex(256, 256, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  if (kind === 'night') { gr.addColorStop(0, '#0b1238'); gr.addColorStop(1, '#2a2a6a'); }
  else if (kind === 'dawn') { gr.addColorStop(0, '#6a8ae0'); gr.addColorStop(0.6, '#ffb88a'); gr.addColorStop(1, '#ffe0a0'); }
  else { gr.addColorStop(0, '#4a9ae8'); gr.addColorStop(1, '#cfe8ff'); }
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (kind === 'night') { g.fillStyle = '#ffffff'; const r = rng(9); for (let k = 0; k < 40; k++) g.fillRect(r() * w, r() * h * 0.6, 2, 2); g.fillStyle = '#fff6d0'; g.beginPath(); g.arc(150, 70, 26, 0, 6.3); g.fill(); }
  else if (kind === 'dawn') { g.fillStyle = '#fff4c0'; g.beginPath(); g.arc(190, 190, 30, 0, 6.3); g.fill(); }
  else { g.fillStyle = '#ffffff'; for (const [x, y, r] of [[60, 50, 20], [82, 44, 24], [104, 52, 18], [190, 80, 14]]) { g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); } }
  g.fillStyle = kind === 'night' ? '#1d3a2a' : '#5dbb4f'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, 190); g.quadraticCurveTo(80, 160, 140, 200); g.quadraticCurveTo(200, 170, 256, 190); g.lineTo(256, h); g.fill();
  g.fillStyle = kind === 'night' ? '#ffd890' : '#ffffff'; for (const x of [40, 200]) g.fillRect(x, 200, 14, 14);
}));



function fxInto(scene, S) {
  S.puff = puffs(scene, 50); S.stars = starsFx(scene, 40); S.word = words(scene, 8); S.emo = emojis(scene, 24);
  S.burst = K.sparkle(scene, 0xfff1b0);
  S.glow = sprite(scene, glowSprite(), { additive: true });
  const conf = [0xff5c8a, 0xffd34d, 0x2f8fd6, 0x3ecf8e, 0xb68cf0, 0xff9a2e];
  S.confetti = debris(scene, (i) => new THREE.Mesh(geo('conf', () => new THREE.PlaneGeometry(0.34, 0.22)), new THREE.MeshStandardMaterial({ color: conf[i % 6], side: THREE.DoubleSide, roughness: 0.6, emissive: conf[i % 6], emissiveIntensity: 0.35 })), 90);
  S.fxClear = () => { S.puff.clear(); S.stars.clear(); S.word.clear(); S.emo.clear(); S.burst([0, 0, 0], 1, 0); S.glow.hide(); S.confetti.clear(); };
}

// ======================= looks for this episode =======================
// a comic speech bubble (white, a dark outline, a tail at the bottom left); \n splits lines
const bubbleLines = (text) => {
  if (text.includes('\n')) return text.split('\n');
  const w = text.split(' '), out = []; let cur = '';
  for (const x of w) { if ((cur + ' ' + x).trim().length > 13 && cur) { out.push(cur); cur = x; } else cur = (cur + ' ' + x).trim(); }
  if (cur) out.push(cur); return out;
};
const bubbleTex = (text) => once('bub' + text, () => {
  const L = bubbleLines(text), W = 1024, LH = 118, H = 120 + L.length * LH + 120;
  return canvasTex(W, H, (g) => {
    g.clearRect(0, 0, W, H);
    const bw = Math.min(980, 160 + Math.max(...L.map((l) => l.length)) * 62), x0 = (W - bw) / 2, y0 = 20, bh = H - 150;
    const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    g.lineJoin = 'round';
    const tail = () => { g.beginPath(); g.moveTo(x0 + bw * 0.22, y0 + bh - 6); g.lineTo(x0 + bw * 0.12, H - 14); g.lineTo(x0 + bw * 0.38, y0 + bh - 6); g.closePath(); };
    g.fillStyle = '#1c1a24'; rr(x0 - 10, y0 - 10, bw + 20, bh + 20, 70); g.fill(); tail(); g.lineWidth = 22; g.strokeStyle = '#1c1a24'; g.stroke(); g.fill();
    g.fillStyle = '#ffffff'; rr(x0, y0, bw, bh, 62); g.fill(); tail(); g.fill();
    g.fillStyle = '#1c1a24'; g.font = `900 100px Montserrat, ${EMOJI}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    L.forEach((l, k) => g.fillText(l, W / 2, y0 + 60 + LH / 2 + k * LH - 4));
  });
});
function bubbles(scene, cap = 6) {
  const pool = [];
  for (let i = 0; i < cap; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false })); s.renderOrder = 22; s.visible = false; s.center.set(0.2, 0); scene.add(s); pool.push(s); }
  let n = 0;
  // p: where the tail points (a mouth); the bubble sits up and to the right of it
  const f = (text, p, T, t0, { size = 1.6, dur = 1.6, wob = 0.03 } = {}) => {
    const a = T - t0; if (a < 0 || a > dur || n >= cap) return;
    const s = pool[n++]; const tex = bubbleTex(text); if (s.material.map !== tex) { s.material.map = tex; s.material.needsUpdate = true; }
    const asp = tex.image.width / tex.image.height;
    const pop = a < 0.1 ? 0.4 + 0.75 * (a / 0.1) : a < 0.22 ? 1.15 - 0.15 * ((a - 0.1) / 0.12) : 1;
    const sh = size * (tex.image.height / 380);
    s.visible = true; s.position.set(p[0], p[1], p[2]); s.scale.set(sh * asp * pop, sh * pop, 1);
    s.material.rotation = Math.sin(a * 3) * wob; s.material.opacity = a > dur - 0.2 ? (dur - a) / 0.2 : 1;
  };
  f.clear = () => { n = 0; for (const s of pool) s.visible = false; };
  return f;
}
// the bedside alarm clock: red digits
const digitsTex = (h, m) => once('dig' + h + ':' + m, () => canvasTex(256, 112, (g, w, hh) => {
  g.fillStyle = '#120808'; g.fillRect(0, 0, w, hh);
  const t = `${h}:${String(m).padStart(2, '0')}`;
  g.font = '900 86px "DejaVu Sans Mono", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = 'rgba(255,40,40,0.12)'; g.fillText('88:88', w / 2, hh / 2 + 4);
  g.shadowColor = '#ff2a2a'; g.shadowBlur = 18; g.fillStyle = '#ff3a3a'; g.fillText(t, w / 2, hh / 2 + 4);
}));
// a round wall clock at h:m
const wallClockTex = (h, m) => once('wc' + h + ':' + m, () => canvasTex(256, 256, (g, w) => {
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128, 128, 124, 0, 6.3); g.fill();
  g.strokeStyle = '#2b2b3a'; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 118, 0, 6.3); g.stroke();
  g.fillStyle = '#2b2b3a'; g.font = '800 34px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let k = 1; k <= 12; k++) { const a = k / 12 * 6.283 - 1.5708; g.fillText(String(k), 128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); }
  g.lineCap = 'round';
  const hand = (a, L, lw, c) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a - 1.5708) * L, 128 + Math.sin(a - 1.5708) * L); g.stroke(); };
  hand(((h % 12) + m / 60) / 12 * 6.283, 56, 12, '#2b2b3a'); hand(m / 60 * 6.283, 84, 8, '#2b2b3a'); hand(m / 60 * 6.283 + 0.3, 90, 3, '#e0453a');
  g.fillStyle = '#e0453a'; g.beginPath(); g.arc(128, 128, 9, 0, 6.3); g.fill();
}));
const posterTex = (lines, bg, fg, w = 320, h = 400) => once('poster' + lines.join('|') + bg, () => canvasTex(w, h, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(14, 14, w - 28, h - 28);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((t, k) => { g.font = `${k ? 700 : 900} ${k ? 40 : 64}px Montserrat, ${EMOJI}`; g.fillText(t, w / 2, h * (0.28 + k * 0.22)); });
}));
const stripeTex = (a, b) => once('str' + a + b, () => canvasTex(128, 128, (g, w, h) => {
  g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; for (let k = -4; k < 8; k++) { g.beginPath(); g.moveTo(k * 32, 0); g.lineTo(k * 32 + 16, 0); g.lineTo(k * 32 + 16 + 64, h); g.lineTo(k * 32 + 64, h); g.fill(); }
  g.fillStyle = '#ffffff'; for (let k = 0; k < 9; k++) { g.beginPath(); g.arc((k * 37) % w, (k * 53) % h, 6, 0, 6.3); g.fill(); }
}));
function plane(p, w, h, tex, x, y, z, ry = 0, emiss = 0.1) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: emiss }));
  m.position.set(x, y, z); m.rotation.y = ry; p.add(m); return m;
}

function cone(c1 = 0xff9cc0, c2 = 0xfff1c4) {
  const g = new THREE.Group();
  const w = new THREE.Mesh(geo('wafer', () => new THREE.ConeGeometry(0.32, 1.0, 10)), mat(0xd8a050, { roughness: 0.8 })); w.rotation.x = Math.PI; w.position.y = -0.5; g.add(w);
  const s1 = new THREE.Mesh(geo('scoop', () => new THREE.SphereGeometry(0.38, 14, 10)), mat(c1, { roughness: 0.6 })); s1.position.y = 0.12; g.add(s1);
  const s2 = new THREE.Mesh(geo('scoop', () => new THREE.SphereGeometry(0.38, 14, 10)), mat(c2, { roughness: 0.6 })); s2.position.y = 0.6; s2.scale.setScalar(0.9); g.add(s2);
  return g;
}
function iceTruck(p) {
  const g = new THREE.Group(); p.add(g);
  const body = new THREE.Group(); g.add(body);
  box(body, 5.2, 5.6, 8.2, 0xffffff, 0, 4.4, -1.4, { r: 0.35, matOpts: { roughness: 0.4 } });
  box(body, 5.0, 4.0, 3.4, 0xffffff, 0, 3.4, 4.4, { r: 0.4, matOpts: { roughness: 0.4 } });
  box(body, 4.6, 1.6, 0.2, 0, 0, 4.4, 6.08, { r: 0.05, material: mat(0x23344d, { roughness: 0.1, metalness: 0.3 }) });
  for (const s of [-1, 1]) box(body, 0.2, 1.4, 2.0, 0, s * 2.52, 4.3, 4.6, { r: 0.05, material: mat(0x23344d, { roughness: 0.1, metalness: 0.3 }) });
  for (const s of [-1, 1]) { box(body, 5.3, 0.5, 8.3, 0xff9cc0, 0, 2.2, -1.4, { r: 0.1 }); box(body, 5.3, 0.35, 8.3, 0x6ac8ff, 0, 6.7, -1.4, { r: 0.1 }); void s; }
  box(body, 5.1, 0.5, 3.5, 0xff9cc0, 0, 1.9, 4.4, { r: 0.15 });
  // the serving window (+x), with its awning
  box(body, 0.2, 2.2, 3.6, 0x2a2026, 2.62, 4.9, -1.0, { r: 0.05 });
  box(body, 0.4, 0.3, 4.0, 0xffffff, 2.8, 3.7, -1.0, { r: 0.05 });
  const aw = box(body, 1.4, 0.15, 4.2, 0xff5c8a, 3.2, 6.25, -1.0, { r: 0.04 }); aw.rotation.z = -0.35;
  const signT = once('icesign', () => canvasTex(512, 160, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.font = '900 92px Montserrat'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 16; c.strokeStyle = '#2f8fd6'; c.strokeText('ICE CREAM', w / 2, h / 2 + 4); c.fillStyle = '#ff5c8a'; c.fillText('ICE CREAM', w / 2, h / 2 + 4); }));
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 2.0), new THREE.MeshStandardMaterial({ map: signT, roughness: 0.6 })); m.position.set(s * 2.63, 4.5, -1.4 - (s > 0 ? 2.6 : 0)); m.rotation.y = s * Math.PI / 2; if (s > 0) m.scale.set(0.42, 0.7, 1); body.add(m); }
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.4), new THREE.MeshStandardMaterial({ map: signT, roughness: 0.6 })); m.position.set(0, 5.2, -5.52); m.rotation.y = Math.PI; body.add(m); }
  // the giant cone on the roof
  const cg = cone(0xff9cc0, 0xfff1c4); cg.scale.setScalar(2.4); cg.position.set(0, 9.0, -1.6); body.add(cg);
  const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 10), mat(0xe0262f, { roughness: 0.3 })); cherry.position.set(0, 10.8, -1.6); body.add(cherry);
  // bumpers, lights, wheels
  box(body, 5.4, 0.6, 0.5, 0xcfd3da, 0, 1.5, 6.2, { r: 0.15, matOpts: { metalness: 0.5, roughness: 0.3 } }); box(body, 5.4, 0.6, 0.5, 0xcfd3da, 0, 1.5, -5.6, { r: 0.15, matOpts: { metalness: 0.5, roughness: 0.3 } });
  for (const s of [-1, 1]) { box(body, 0.9, 0.6, 0.2, 0xfff3c4, s * 1.8, 2.6, 6.12, { r: 0.1 }); box(body, 0.8, 0.5, 0.2, 0xd94a3d, s * 1.9, 2.8, -5.55, { r: 0.08 }); }
  g.wheels = [];
  for (const [x, z] of [[-2.4, -3.6], [2.4, -3.6], [-2.4, 4.4], [2.4, 4.4]]) {
    const w = new THREE.Group(); w.position.set(x, 1.1, z); body.add(w);
    const t = new THREE.Mesh(geo('twheel', () => new THREE.CylinderGeometry(1.1, 1.1, 0.8, 20)), mat(0x1a1a1e, { roughness: 0.8 })); t.rotation.z = Math.PI / 2; w.add(t);
    box(w, 0.84, 1.0, 1.0, 0xcfd3da, 0, 0, 0, { r: 0.3 }); box(w, 0.86, 0.25, 1.7, 0x9aa0a8, 0, 0, 0, { r: 0.05 });
    g.wheels.push(w);
  }
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  g.body = body;
  // place it at z on the road (on the hill), rolling: its wheels turn with the distance
  return g;
}
function swingSet(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  for (const s of [-1, 1]) for (const d of [-1, 1]) { const l = box(g, 0.35, 8.4, 0.35, 0xe0453a, s * 5.2, 3.95, d * 1.4, { r: 0.08 }); l.rotation.x = -d * 0.18; }
  box(g, 11, 0.4, 0.4, 0x2f8fd6, 0, 7.9, 0, { r: 0.1 });
  g.swings = [];
  for (const sx of [-2.4, 2.4]) {
    const sw = new THREE.Group(); sw.position.set(sx, 7.8, 0); g.add(sw);
    for (const s of [-1, 1]) box(sw, 0.08, 5.6, 0.08, 0x9aa0a8, s * 0.9, -2.8, 0, { r: 0.02 });
    box(sw, 2.2, 0.25, 1.1, 0xffd34d, 0, -5.6, 0, { r: 0.06 });
    g.swings.push(sw);
  }
  return g;
}
function slide(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const DY = 6;
  for (const [a, b] of [[-1.8, -1.8], [1.8, -1.8], [-1.8, 1.8], [1.8, 1.8]]) box(g, 0.4, DY + 4, 0.4, 0x2f8fd6, a, (DY + 4) / 2, b, { r: 0.08 });
  box(g, 4.2, 0.4, 4.2, 0xffd34d, 0, DY - 0.2, 0, { r: 0.06 });
  const roof = new THREE.Mesh(new THREE.ConeGeometry(3.6, 2.6, 4), mat(0x3ecf8e)); roof.position.y = DY + 5.2; roof.rotation.y = Math.PI / 4; roof.castShadow = true; g.add(roof);
  for (let k = 1; k < 6; k++) box(g, 2.0, 0.2, 0.2, 0xe0453a, 0, DY * k / 6, -2.6 - 0.12 * k, { r: 0.05 });
  for (const s of [-1, 1]) box(g, 0.25, DY + 1.2, 0.25, 0xe0453a, s * 1.0, (DY + 1.2) / 2 - 0.3, -2.9, { r: 0.05 });
  const L = 9, ang = Math.atan2(DY - 0.6, L);
  const ch = new THREE.Group(); ch.position.set(0, DY - 0.3, 2.0); ch.rotation.x = ang; g.add(ch);
  const len = Math.hypot(L, DY - 0.6);
  box(ch, 2.4, 0.25, len, 0xffd34d, 0, 0, len / 2, { r: 0.08 });
  for (const s of [-1, 1]) box(ch, 0.25, 0.8, len, 0xff8a3d, s * 1.2, 0.4, len / 2, { r: 0.08 });
  return g;
}
function sandbox(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  for (const [w, d, a, b] of [[8, 0.6, 0, -3.7], [8, 0.6, 0, 3.7], [0.6, 8, -3.7, 0], [0.6, 8, 3.7, 0]]) box(g, w, 0.8, d, 0xc0703a, a, 0.4, b, { r: 0.06 });
  const s = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.5, 7.4), mat(0xf0d8a0, { roughness: 1 })); s.position.y = 0.25; s.receiveShadow = true; g.add(s);
  const bk = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.4, 0.8, 12), mat(0xe0453a)); bk.position.set(1.8, 0.9, -1.6); g.add(bk);
  const castle = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 1.1, 10), mat(0xe8c890, { roughness: 1 })); castle.position.set(-1.6, 1.0, 1.2); g.add(castle);
  return g;
}
function fence(p, x0, x1, z, gap = null, color = 0xfbfbf8, ry = 0) {
  const g = new THREE.Group(); g.position.set(0, 0, 0); g.rotation.y = ry; p.add(g);
  for (let x = x0; x <= x1; x += 1.05) { if (gap && x > gap[0] && x < gap[1]) continue; box(g, 0.42, 2.4, 0.22, color, x, 1.2, z, { r: 0.04 }); }
  for (const yy of [0.7, 1.8]) {
    if (gap) { box(g, gap[0] - x0, 0.22, 0.16, color, (x0 + gap[0]) / 2, yy, z - 0.16, { r: 0.03 }); box(g, x1 - gap[1], 0.22, 0.16, color, (x1 + gap[1]) / 2, yy, z - 0.16, { r: 0.03 }); }
    else box(g, x1 - x0, 0.22, 0.16, color, (x0 + x1) / 2, yy, z - 0.16, { r: 0.03 });
  }
  return g;
}
function trashCan(p, x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g); const c = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 0.85, 2.6, 16), mat(0x3a7a5a, { metalness: 0.3 })); c.position.y = 1.3; c.castShadow = true; g.add(c); const l = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.2, 16), mat(0x2a5a4a)); l.position.y = 2.7; g.add(l); return g; }
function skateboard() {
  const g = new THREE.Group();
  box(g, 3.1, 0.16, 0.95, 0x3ecf8e, 0, 0, 0, { r: 0.07 });
  box(g, 2.9, 0.04, 0.85, 0x2a2a2e, 0, 0.09, 0, { r: 0.02, cast: false });
  box(g, 1.0, 0.03, 0.5, 0xffd34d, 0, -0.09, 0, { r: 0.02, cast: false });
  for (const sx of [-1.05, 1.05]) {
    box(g, 0.25, 0.2, 0.7, 0xb8bcc4, sx, -0.17, 0, { r: 0.04 });
    for (const sz of [-0.38, 0.38]) { const w = new THREE.Mesh(geo('skw', () => new THREE.CylinderGeometry(0.16, 0.16, 0.16, 12)), mat(0xff6f91)); w.rotation.x = Math.PI / 2; w.position.set(sx, -0.3, sz); g.add(w); }
  }
  return g;
}

// ======================= props =======================
// the newspaper pirate hat: a folded paper bicorne (seen from the front it is a triangle), a skull doodle in marker
const newsTex = () => once('news', () => canvasTex(300, 125, (g, w, h) => {
  g.fillStyle = '#f2efe4'; g.fillRect(0, 0, w, h);
  const r = rng(12);
  g.fillStyle = '#2b2b33'; g.font = '900 15px Montserrat'; g.fillText('THE DAILY TOWN', 10, 16);
  g.fillStyle = 'rgba(60,60,70,0.38)';
  for (let y = 26; y < h; y += 8) for (let x = 8; x < w - 10; x += 46) g.fillRect(x, y, 30 + r() * 10, 3);
  g.fillStyle = 'rgba(60,60,70,0.25)'; g.fillRect(200, 30, 80, 44);
  // the skull doodle, middle (in the triangle)
  const cx = 150, cy = 62;
  g.strokeStyle = '#16141c'; g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.moveTo(cx - 30, cy + 8); g.lineTo(cx + 30, cy + 40); g.moveTo(cx + 30, cy + 8); g.lineTo(cx - 30, cy + 40); g.stroke();
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(cx, cy + 6, 22, 0, 6.3); g.fill(); g.stroke();
  g.fillStyle = '#16141c'; g.beginPath(); g.arc(cx - 8, cy + 4, 6, 0, 6.3); g.fill(); g.beginPath(); g.arc(cx + 8, cy + 4, 6, 0, 6.3); g.fill();
  g.beginPath(); g.arc(cx, cy + 14, 8, 0.2, Math.PI - 0.2); g.stroke();
}));
function pirateHat() {
  const g = new THREE.Group();
  const sh = new THREE.Shape(); sh.moveTo(-1.5, 0); sh.lineTo(1.5, 0); sh.lineTo(0, 1.25); sh.lineTo(-1.5, 0);
  const ge = new THREE.ExtrudeGeometry(sh, { depth: 0.36, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 1 });
  ge.translate(0, 0, -0.18);
  const t = newsTex().clone(); t.needsUpdate = true; t.repeat.set(1 / 3, 1 / 1.25); t.offset.set(0.5, 0);
  const m = new THREE.Mesh(ge, new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })); m.castShadow = true; g.add(m);
  box(g, 3.2, 0.26, 0.62, 0xe8e4d8, 0, 0.08, 0, { r: 0.06 });
  return g;
}
// a wooden sword: the grip at the origin, the blade along -y (it carries on from the arm)
function sword() {
  const g = new THREE.Group();
  box(g, 0.22, 0.8, 0.22, 0x7a4a2a, 0, 0, 0, { r: 0.05 });
  box(g, 0.95, 0.18, 0.3, 0x5a3a1a, 0, -0.45, 0, { r: 0.05 });
  box(g, 0.32, 2.5, 0.12, 0xe0c090, 0, -1.75, 0, { r: 0.05 });
  box(g, 0.22, 0.25, 0.12, 0xe0c090, 0, -3.05, 0, { r: 0.1 });
  return g;
}
function mug(color = 0xe0453a) {
  const g = new THREE.Group();
  const c = new THREE.Mesh(geo('mugC', () => new THREE.CylinderGeometry(0.32, 0.29, 0.66, 14)), mat(color, { roughness: 0.4 })); c.castShadow = true; g.add(c);
  const h = new THREE.Mesh(geo('mugH', () => new THREE.TorusGeometry(0.2, 0.07, 6, 12)), mat(color, { roughness: 0.4 })); h.position.x = 0.36; g.add(h);
  const t = new THREE.Mesh(geo('mugT', () => new THREE.CircleGeometry(0.27, 14)), mat(0x7a4a2a)); t.rotation.x = -Math.PI / 2; t.position.y = 0.31; g.add(t);
  return g;
}
// a cane: the grip at the origin, the shaft down (-y)
function cane() {
  const g = new THREE.Group();
  box(g, 0.16, 2.3, 0.16, 0x7a4a2a, 0, -1.1, 0, { r: 0.06 });
  const hk = new THREE.Mesh(geo('caneH', () => new THREE.TorusGeometry(0.3, 0.08, 6, 12, Math.PI)), mat(0x7a4a2a)); hk.position.set(0.3, 0.02, 0); g.add(hk);
  return g;
}
// two cones held together (one hand)
function conePair(a = 0xff9cc0, b = 0x9a5a3a) {
  const g = new THREE.Group();
  const c1 = cone(a, 0xfff1c4); c1.position.set(-0.32, 0, 0); c1.rotation.z = 0.18; g.add(c1);
  const c2 = cone(b, 0x8fe0a0); c2.position.set(0.32, 0, 0); c2.rotation.z = -0.18; g.add(c2);
  return g;
}
function trowel() {
  const g = new THREE.Group();
  box(g, 0.2, 0.7, 0.2, 0x3ecf8e, 0, 0, 0, { r: 0.06 });
  box(g, 0.08, 0.3, 0.08, 0xb8bcc4, 0, -0.5, 0, { r: 0.02 });
  box(g, 0.5, 0.75, 0.08, 0xb8bcc4, 0, -1.0, 0, { r: 0.12, matOpts: { metalness: 0.6, roughness: 0.35 } });
  return g;
}
// the rusty lunch box: hollow, a hinged lid (lid.rotation.x < 0 opens it), a faded rocket on the front; inside, the marble
// and the folded note. Origin at its bottom centre, front +z.
const rustTex = () => once('rust', () => canvasTex(128, 128, (g, w, h) => {
  g.fillStyle = '#a8502e'; g.fillRect(0, 0, w, h);
  const r = rng(7);
  for (let i = 0; i < 520; i++) { g.fillStyle = ['rgba(110,50,25,0.55)', 'rgba(210,130,70,0.45)', 'rgba(70,35,20,0.5)', 'rgba(80,120,150,0.35)'][i % 4]; const s = 2 + r() * 9; g.fillRect(r() * w, r() * h, s, s * 0.7); }
}));
const rocketTex = () => once('rocketDecal', () => canvasTex(256, 140, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.globalAlpha = 0.62;
  g.fillStyle = '#e8dcc0'; g.fillRect(8, 8, w - 16, h - 16);
  g.fillStyle = '#3a6aa8'; g.fillRect(14, 14, w - 28, h - 28);
  g.fillStyle = '#ffffff'; for (let k = 0; k < 14; k++) g.fillRect((k * 53) % 220 + 20, (k * 37) % 100 + 18, 3, 3);
  g.fillStyle = '#e8e0d0'; g.beginPath(); g.ellipse(128, 70, 46, 18, 0, 0, 6.3); g.fill();
  g.fillStyle = '#d0503a'; g.beginPath(); g.moveTo(174, 70); g.lineTo(150, 52); g.lineTo(150, 88); g.fill();
  g.beginPath(); g.moveTo(92, 70); g.lineTo(70, 56); g.lineTo(70, 84); g.fill();
  g.fillStyle = '#ffb84a'; g.beginPath(); g.moveTo(80, 70); g.lineTo(50, 62); g.lineTo(50, 78); g.fill();
  g.globalAlpha = 1;
}));
const marbleTex = () => once('marble', () => canvasTex(128, 64, (g, w, h) => {
  g.fillStyle = '#2f7ae8'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#bfe6ff'; g.lineWidth = 7; g.beginPath(); for (let x = 0; x <= w; x += 4) g.lineTo(x, 32 + Math.sin(x / 10) * 14); g.stroke();
  g.strokeStyle = '#1a3aa8'; g.lineWidth = 5; g.beginPath(); for (let x = 0; x <= w; x += 4) g.lineTo(x, 34 + Math.sin(x / 10 + 2) * 18); g.stroke();
}));
function marble(r = 0.3) {
  const m = new THREE.Mesh(geo('marble' + r, () => new THREE.SphereGeometry(r, 24, 16)), new THREE.MeshStandardMaterial({ map: marbleTex(), roughness: 0.05, metalness: 0.15, emissive: 0x2a6aff, emissiveIntensity: 0.45 }));
  m.castShadow = true; return m;
}
function lunchBox() {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ map: rustTex(), roughness: 0.7, metalness: 0.35 });
  const inner = mat(0x5a3a2a, { roughness: 0.9 });
  const W = 2.0, H = 1.1, D = 1.1, T = 0.08;
  box(g, W, T, D, 0, 0, T / 2, 0, { material: m, r: 0.02 });
  box(g, W, H, T, 0, 0, H / 2, D / 2 - T / 2, { material: m, r: 0.02 }); box(g, W, H, T, 0, 0, H / 2, -D / 2 + T / 2, { material: m, r: 0.02 });
  box(g, T, H, D, 0, W / 2 - T / 2, H / 2, 0, { material: m, r: 0.02 }); box(g, T, H, D, 0, -W / 2 + T / 2, H / 2, 0, { material: m, r: 0.02 });
  box(g, W - 2 * T, 0.02, D - 2 * T, 0, 0, T + 0.01, 0, { material: inner, cast: false });
  const dec = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.85), new THREE.MeshStandardMaterial({ map: rocketTex(), transparent: true, roughness: 0.8 })); dec.position.set(0, 0.55, D / 2 + 0.01); g.add(dec);
  const lid = new THREE.Group(); lid.position.set(0, H, -D / 2); g.add(lid);
  box(lid, W + 0.06, 0.3, D + 0.06, 0, 0, 0.15, D / 2, { material: m, r: 0.05 });
  for (const s of [-1, 1]) box(lid, 0.1, 0.35, 0.1, 0x6a6a72, s * 0.45, 0.45, D / 2, { r: 0.03 });
  box(lid, 1.0, 0.1, 0.12, 0x6a6a72, 0, 0.62, D / 2, { r: 0.04 });
  box(g, 0.2, 0.25, 0.06, 0xc8c8d0, 0, H - 0.12, D / 2 + 0.03, { r: 0.03, matOpts: { metalness: 0.6, roughness: 0.3 } });
  g.lid = lid;
  g.marble = marble(0.28); g.marble.position.set(0.45, T + 0.3, 0.05); g.add(g.marble);
  g.note = new THREE.Group(); g.add(g.note); g.note.position.set(-0.35, T + 0.06, 0);
  box(g.note, 0.95, 0.06, 0.72, 0xf6f0dc, 0, 0, 0, { r: 0.01 });
  box(g.note, 0.93, 0.02, 0.3, 0xe8e0c8, 0, 0.04, 0.12, { r: 0.01, cast: false });
  return g;
}
// the note, unfolded (for the close-up): lined paper, pencil, a kid's hand
const noteTex = () => once('note', () => canvasTex(1024, 720, (g, w, h) => {
  g.fillStyle = '#f7f1de'; g.fillRect(0, 0, w, h);
  const gr = g.createRadialGradient(w / 2, h / 2, 100, w / 2, h / 2, 640); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(150,110,50,0.35)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(80,130,210,0.45)'; g.lineWidth = 3; for (let y = 120; y < h; y += 92) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.strokeStyle = 'rgba(220,80,80,0.5)'; g.beginPath(); g.moveTo(110, 0); g.lineTo(110, h); g.stroke();
  g.strokeStyle = 'rgba(120,100,70,0.25)'; g.lineWidth = 4; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2 + 6, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2 - 8); g.stroke();
  const r = rng(31);
  const write = (text, x, y, size) => {
    g.font = `700 ${size}px Montserrat`; g.fillStyle = '#34343e';
    let cx = x;
    for (const ch of text) {
      g.save(); g.translate(cx, y + (r() - 0.5) * 6); g.rotate((r() - 0.5) * 0.16); g.fillText(ch, 0, 0); g.restore();
      cx += g.measureText(ch).width * (0.98 + r() * 0.1);
    }
  };
  write('To my best friend,', 150, 196, 86);
  write('whoever you are.', 190, 380, 86);
  g.fillStyle = '#e0453a'; g.font = `110px ${EMOJI}`; g.fillText('❤', 160, 560);
  write('- Walt, age 10', 380, 560, 64);
  // two stick kids holding hands, bottom right
  g.strokeStyle = '#34343e'; g.lineWidth = 7; g.lineCap = 'round';
  for (const [x0, s] of [[820, 1], [910, 0.9]]) {
    g.beginPath(); g.arc(x0, 600 - 70 * s, 18 * s, 0, 6.3); g.stroke();
    g.beginPath(); g.moveTo(x0, 600 - 52 * s); g.lineTo(x0, 600 - 10 * s); g.lineTo(x0 - 16, 640); g.moveTo(x0, 600 - 10 * s); g.lineTo(x0 + 16, 640); g.stroke();
  }
  g.beginPath(); g.moveTo(820, 560); g.lineTo(865, 575); g.lineTo(910, 565); g.stroke();
}));
// the rocking chair: a group that rocks about x at its runners; the seat top 1.9 up, facing +z
function rockingChair(p, x, y, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g);
  const r = new THREE.Group(); g.add(r);
  const wood = new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xc08a58, roughness: 0.75 });
  for (const s of [-1, 1]) {
    const t = new THREE.Mesh(new THREE.TorusGeometry(6, 0.13, 6, 28, 0.62), wood); t.position.set(s * 1.1, 6.0, 0); t.rotation.set(0, Math.PI / 2, -Math.PI / 2 - 0.31); r.add(t);
    for (const zz of [-0.8, 0.8]) box(r, 0.2, 1.75, 0.2, 0, s * 1.1, 0.95, zz, { material: wood, r: 0.05 });
    box(r, 0.22, 0.2, 2.0, 0, s * 1.25, 2.95, 0.05, { material: wood, r: 0.06 });
    box(r, 0.18, 1.0, 0.18, 0, s * 1.25, 2.4, 0.9, { material: wood, r: 0.05 });
    const post = box(r, 0.22, 3.4, 0.22, 0, s * 1.1, 3.4, -1.0, { material: wood, r: 0.05 }); post.rotation.x = -0.12;
  }
  box(r, 2.5, 0.28, 2.2, 0, 0, 1.76, 0, { material: wood, r: 0.06 });
  for (let k = 0; k < 4; k++) { const sl = box(r, 2.2, 0.36, 0.14, 0, 0, 2.6 + k * 0.72, -1.05 - k * 0.09, { material: wood, r: 0.05 }); sl.rotation.x = -0.12; }
  box(r, 2.2, 0.22, 1.9, 0xd04a4a, 0, 1.96, 0.05, { r: 0.1 });       // a cushion
  g.rock = r; return g;
}
// the playground pirate ship: along x (the bow at +x); deck at DECK_Y; the wheel on a step at the stern; the plank
// off the -z rail over the sandbox; a mast with a sail (a smiley skull)
const sailTex = () => once('sail', () => canvasTex(256, 220, (g, w, h) => {
  g.fillStyle = '#fbf7ee'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#e0453a'; for (let k = 0; k < 4; k++) g.fillRect(0, 12 + k * 58, w, 16);
  g.fillStyle = '#1c1a24'; g.beginPath(); g.arc(128, 112, 58, 0, 6.3); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128, 102, 34, 0, 6.3); g.fill(); g.fillRect(108, 118, 40, 26);
  g.fillStyle = '#1c1a24'; g.beginPath(); g.arc(116, 100, 9, 0, 6.3); g.fill(); g.beginPath(); g.arc(140, 100, 9, 0, 6.3); g.fill();
  g.strokeStyle = '#1c1a24'; g.lineWidth = 5; g.beginPath(); g.arc(128, 112, 14, 0.3, Math.PI - 0.3); g.stroke();
  for (const x of [116, 128, 140]) g.fillRect(x - 1, 132, 3, 12);
}));
function pirateShip(p, S) {
  const [x, z] = SHIP;
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const wood = new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xc8884a, roughness: 0.8 });
  const dark = new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0x8a5030, roughness: 0.85 });
  // the hull: a long box, a pointed bow, a red band and gold trim, portholes
  box(g, 13, 3.0, 6.4, 0, -0.5, 1.7, 0, { material: dark, r: 0.2 });
  const bow = box(g, 4.4, 3.0, 4.4, 0, 6.0, 1.7, 0, { material: dark, r: 0.2 }); bow.rotation.y = Math.PI / 4; bow.scale.set(1, 1, 1);
  box(g, 13.2, 0.5, 6.6, 0xd0303a, -0.5, 2.4, 0, { r: 0.08 });
  box(g, 13.3, 0.18, 6.7, 0xf2c14e, -0.5, 2.75, 0, { r: 0.05 });
  for (const s of [-1, 1]) for (const px of [-4.5, -1.5, 1.5]) { const ph = new THREE.Mesh(geo('port', () => new THREE.CylinderGeometry(0.42, 0.42, 0.2, 16)), mat(0x2a2a33, { roughness: 0.3 })); ph.rotation.x = Math.PI / 2; ph.position.set(px, 1.4, s * 3.22); g.add(ph); const rim = new THREE.Mesh(geo('portR', () => new THREE.TorusGeometry(0.45, 0.08, 6, 16)), mat(0xf2c14e, { metalness: 0.5, roughness: 0.3 })); rim.position.set(px, 1.4, s * 3.3); g.add(rim); }
  // the deck
  box(g, 13, 0.3, 6.2, 0, -0.5, DECK_Y - 0.15, 0, { material: wood, r: 0.04 });
  const dk = box(g, 3.1, 0.3, 3.1, 0, 6.0, DECK_Y - 0.15, 0, { material: wood, r: 0.04 }); dk.rotation.y = Math.PI / 4;
  // rails (a gap on the -z side for the plank)
  const rail = (x0, x1, zz) => { for (let xx = x0; xx <= x1 + 0.01; xx += 1.0) box(g, 0.2, 1.3, 0.2, 0xf2e6c8, xx, DECK_Y + 0.65, zz, { r: 0.05 }); box(g, x1 - x0 + 0.3, 0.22, 0.3, 0xf2e6c8, (x0 + x1) / 2, DECK_Y + 1.35, zz, { r: 0.06 }); };
  rail(-6.8, 5.0, 3.0); rail(-6.8, 0.6, -3.0); rail(2.6, 5.0, -3.0);
  // the stern step and the wheel
  box(g, 2.4, WHEEL_Y - DECK_Y, 5.6, 0, -5.6, (DECK_Y + WHEEL_Y) / 2, 0, { material: wood, r: 0.04 });
  box(g, 0.3, 1.6, 0.3, 0x7a4a2a, -4.2, WHEEL_Y + 0.8, 0, { r: 0.05 });
  const wh = new THREE.Group(); wh.position.set(-4.0, WHEEL_Y + 1.6, 0); wh.rotation.y = Math.PI / 2; g.add(wh);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.1, 8, 24), mat(0x7a4a2a)); wh.add(ring);
  for (let k = 0; k < 8; k++) { const sp = box(wh, 0.1, 2.4, 0.1, 0x9a6a3a, 0, 0, 0, { r: 0.03 }); sp.rotation.z = k * Math.PI / 8; }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.25, 12), mat(0xf2c14e, { metalness: 0.5 })); hub.rotation.x = Math.PI / 2; wh.add(hub);
  S.wheel = wh;
  // the mast, the sail, the crow's nest, a flag
  box(g, 0.5, 13, 0.5, 0x7a4a2a, 1.0, DECK_Y + 6.5, 0, { r: 0.08 });
  box(g, 0.3, 0.3, 7.0, 0x7a4a2a, 1.0, DECK_Y + 10.4, 0, { r: 0.06 });
  const sail = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 5.4, 6, 4), new THREE.MeshStandardMaterial({ map: sailTex(), side: THREE.DoubleSide, roughness: 0.85 }));
  sail.position.set(1.35, DECK_Y + 7.6, 0); sail.rotation.y = Math.PI / 2; g.add(sail); S.sail = sail;
  const nest = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.9, 1.0, 12, 1, true), new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xc8884a, side: THREE.DoubleSide })); nest.position.set(1.0, DECK_Y + 11.6, 0); g.add(nest);
  S.flag = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.4, 8, 1), mat(0x1c1a24, { side: THREE.DoubleSide }));
  S.flag.position.set(2.2, DECK_Y + 12.6, 0); g.add(S.flag);
  // the plank off the -z side, over the sandbox
  const pl = PLANK; box(g, 1.3, 0.22, pl[1] - pl[2] + 0.4, 0, pl[0] - x, DECK_Y + 0.02, (pl[1] + pl[2]) / 2 - z, { material: wood, r: 0.05 });
  // a ladder at the stern and a little slide off the bow side
  for (const s of [-1, 1]) box(g, 0.2, DECK_Y + 1.2, 0.2, 0x2f8fd6, -7.4, (DECK_Y + 1.2) / 2, s * 0.8, { r: 0.05 });
  for (let k = 1; k <= 4; k++) box(g, 0.2, 0.2, 1.6, 0xffd34d, -7.4, k * DECK_Y / 4.4, 0, { r: 0.05 });
  // a cannon (painted wood) at the bow
  const cn = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 1.8, 14), mat(0x2a2a33, { metalness: 0.4, roughness: 0.4 })); cn.rotation.z = -Math.PI / 2 + 0.15; cn.position.set(6.4, DECK_Y + 0.8, 0); g.add(cn);
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return g;
}
// the kicker ramp (plywood, a metal lip at +x)
function ramp(p) {
  const [x, z] = RAMP;
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const sh = new THREE.Shape(); sh.moveTo(-2.6, 0); sh.lineTo(2.6, 0); sh.lineTo(2.6, 1.6); sh.quadraticCurveTo(0.2, 0.25, -2.6, 0);
  const ge = new THREE.ExtrudeGeometry(sh, { depth: 4, bevelEnabled: false }); ge.translate(0, 0, -2);
  const m = new THREE.Mesh(ge, new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xe0c49a, roughness: 0.7 })); m.castShadow = m.receiveShadow = true; g.add(m);
  box(g, 0.25, 0.25, 4.1, 0xb8bcc4, 2.55, 1.6, 0, { r: 0.08, matOpts: { metalness: 0.6, roughness: 0.3 } });
  // the concrete pad, a painted line, a couple of cones
  box(p, 40, 0.12, 14, 0xc8c8cc, x + 4, 0.06, z, { r: 0.02, cast: false });
  box(p, 30, 0.02, 0.3, 0xffd34d, x + 4, 0.13, z + 4.6, { cast: false });
  for (const dx of [-12, 16]) { const c = new THREE.Mesh(geo('tcone', () => new THREE.ConeGeometry(0.5, 1.3, 10)), mat(0xff8a3d)); c.position.set(x + dx, 0.75, z + 5.6); c.castShadow = true; p.add(c); }
  return g;
}

// ======================= the town =======================
function street(p, S) {
  K.roadX(p, -150, 280, 0, { w: 14, walk: 5 });
  // north: Grandpa's house (the porch), mine next door, more houses
  S.gh = K.cottage(p, { x: GH[0], z: GH[1], siding: 0xf3dcae, roof: 0x8a4a2a, door: 0x2f8a5a, shutter: 0x8a4a2a, seed: 3, porch: true, fence: false, W: 20 });
  S.chair = rockingChair(p, ROCK[0], PORCH_Y, ROCK[1], 0);
  box(p, 1.4, 1.2, 1.4, 0x9a6a43, ROCK[0] + 2.4, PORCH_Y + 0.6, ROCK[1] + 0.3, { r: 0.06 });     // a little side table
  for (const [x, siding, roof, seed] of [[MYHOUSE[0], 0xbfe0ff, 0x2f5d8a, 1], [-35, 0xd8f0d0, 0x3a7a5a, 4], [-70, 0xffd8c8, 0x5a4a8a, 6], [70, 0xfff0b8, 0xb5473a, 5], [105, 0xe8e0ff, 0xb5473a, 7], [140, 0xffe0ec, 0x3a7a5a, 8], [175, 0xf3dcae, 0x2f5d8a, 9], [210, 0xd8f0d0, 0xb5473a, 10]])
    K.cottage(p, { x, z: -22.2, siding, roof, seed, W: 20, fence: x !== MYHOUSE[0] });
  // south: houses up to the park
  for (const [x, siding, roof, seed] of [[-60, 0xfff0b8, 0x3a7a5a, 12], [-25, 0xffd8c8, 0xb5473a, 13], [10, 0xd8f0d0, 0x5a4a8a, 14], [45, 0xf3dcae, 0x2f5d8a, 15], [80, 0xbfe0ff, 0xb5473a, 16], [225, 0xffe0ec, 0x3a7a5a, 17]])
    K.cottage(p, { x, z: 22.2, ry: Math.PI, siding, roof, seed, W: 20 });
  for (let x = -130; x <= 260; x += 24) { K.leafyTree(p, x + 6, -13.4, 0.75, Math.abs(x) + 2); K.lampPost(p, x - 4, -11.4); }
  for (let x = -118; x <= 96; x += 30) K.leafyTree(p, x, 13.4, 0.72, Math.abs(x) + 31);
  for (const x of [GH[0], MYHOUSE[0], -35, 70]) K.mailbox(p, x + 7, -11.6, 0, x === GH[0] ? 0x2f8a5a : 0x2f5d8a);
  K.hydrant(p, 52, -11.6);
  K.car(p, MYHOUSE[0] + 14, -16, 0, 0xe0453a);
}
function park(p, S) {
  const [gx, gz] = GATE;
  fence(p, 104, 196, gz, [gx - 5.5, gx + 5.5], 0xfbfbf8);
  for (const s of [-1, 1]) { box(p, 0.9, 9.4, 0.9, 0xffffff, gx + s * 6.0, 4.7, gz, { r: 0.1 }); const b = new THREE.Mesh(geo('gball', () => new THREE.SphereGeometry(0.7, 14, 10)), mat(0xffd34d)); b.position.set(gx + s * 6.0, 9.8, gz); p.add(b); }
  K.signBoard(p, 'KID AGAIN DAY!', gx, 8.0, gz - 0.06, 12.4, 2.4, { bg: '#ff5c8a', fg: '#ffffff', border: '#ffd34d' }, Math.PI);
  K.signBoard(p, 'KID AGAIN DAY!', gx, 8.0, gz + 0.06, 12.4, 2.4, { bg: '#ff5c8a', fg: '#ffffff', border: '#ffd34d' });
  K.bunting(p, [gx - 6.0, 9.4, gz], [gx - 20, 6.0, gz + 0.2], { n: 8 }); K.bunting(p, [gx + 6.0, 9.4, gz], [gx + 20, 6.0, gz + 0.2], { n: 8 });
  for (const [x, y, c] of [[-6.8, 11.0, 0xff5c8a], [-5.6, 11.8, 0x2f8fd6], [6.6, 11.4, 0x3ecf8e], [5.4, 12.0, 0xffd34d]]) K.balloon(p, gx + x, y, gz, c, 0.8);
  box(p, 7, 0.12, 30, 0xe8dcc0, gx, 0.06, gz + 15, { r: 0.02, cast: false });
  pirateShip(p, S); sandbox(p, SAND[0], SAND[1]);
  ramp(p);
  S.swings = swingSet(p, SWINGS[0], SWINGS[1]);
  slide(p, SLIDE[0], SLIDE[1]);
  K.bench(p, 132, 17.5, 0); K.bench(p, 190, 17.5, 0); trashCan(p, 138, 16.5);
  for (const [x, z, s, k] of [[108, 62, 1.3, 1], [126, 74, 1.4, 2], [160, 78, 1.2, 3], [192, 66, 1.4, 4], [198, 22, 1.1, 5], [104, 22, 1.0, 6], [140, 86, 1.3, 7], [182, 88, 1.2, 8]]) K.leafyTree(p, x, z, s, k);
  K.flowerBed(p, 136, 15, 10, 2); K.flowerBed(p, 164, 15, 10, 2);
  S.truck = iceTruck(p); S.truck.position.set(TRUCK[0], 0, TRUCK[1]); S.truck.rotation.y = -Math.PI / 2;
}
function hill(p, S) {
  const [hx, hz] = HILL, N = 120, SZ = 240;
  const g = new THREE.PlaneGeometry(SZ, SZ, N, N); g.rotateX(-Math.PI / 2);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i) + hx, z = pos.getZ(i) + hz; pos.setY(i, hillY(x, z) + 0.02); }
  g.computeVertexNormals();
  const t = K.grassTex().clone(); t.needsUpdate = true; t.repeat.set(SZ / 11.5, SZ / 11.5);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 })); m.position.set(hx, 0, hz); m.receiveShadow = true; p.add(m);
  // the old oak (a big one) on top, its roots
  const og = new THREE.Group(); og.position.set(hx, HILL_H - 0.3, hz); p.add(og);
  K.leafyTree(og, 0, 0, 2.1, 12);
  for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283 + 0.3; const rt = box(og, 0.6, 0.5, 2.8, 0x7a5236, Math.sin(a) * 1.9, 0.25, Math.cos(a) * 1.9, { r: 0.2 }); rt.rotation.y = a; rt.rotation.x = 0.18; }
  // the hole by the roots (hidden until he digs), a dirt pile
  S.hole = new THREE.Group(); p.add(S.hole); S.hole.position.set(HOLE[0], hillY(...HOLE) + 0.04, HOLE[1]);
  const hm = new THREE.Mesh(new THREE.CircleGeometry(1.0, 16), mat(0x3a2414, { roughness: 1 })); hm.rotation.x = -Math.PI / 2; hm.rotation.z = 0.2; hm.scale.set(1.2, 1, 1); S.hole.add(hm);
  S.pile = new THREE.Mesh(new THREE.SphereGeometry(0.9, 10, 6, 0, 6.3, 0, 1.4), mat(0x6a4426, { roughness: 1, flatShading: true })); S.pile.position.set(1.6, -0.2, 0.9); S.pile.scale.set(1.2, 0.7, 1); S.hole.add(S.pile);
  // wildflowers and rocks on the slope; a few trees down the far side
  const r = rng(41);
  for (let k = 0; k < 60; k++) { const a = r() * 6.283, d = 8 + r() * 44, x = hx + Math.cos(a) * d, z = hz + Math.sin(a) * d; const f = new THREE.Mesh(geo('wf', () => new THREE.SphereGeometry(0.22, 6, 5)), mat([0xffd34d, 0xffffff, 0xff8fb0, 0xb68cf0][k % 4])); f.position.set(x, hillY(x, z) + 0.25, z); p.add(f); }
  for (const [dx, dz, s, k] of [[-40, 30, 1.1, 21], [-48, -26, 1.2, 22], [36, 44, 1.0, 23], [30, -48, 1.1, 24], [-70, 4, 1.3, 25]]) { const tg = new THREE.Group(); tg.position.set(0, hillY(hx + dx, hz + dz), 0); p.add(tg); K.leafyTree(tg, hx + dx, hz + dz, s, k); }
}
// the low sun (a disc and a glow), far to the west
const sunTex = () => once('sunDisc', () => canvasTex(256, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  const gr = g.createRadialGradient(128, 128, 10, 128, 128, 126);
  gr.addColorStop(0, 'rgba(255,252,230,1)'); gr.addColorStop(0.45, 'rgba(255,214,120,1)'); gr.addColorStop(0.62, 'rgba(255,150,70,0.85)'); gr.addColorStop(0.8, 'rgba(255,120,60,0.25)'); gr.addColorStop(1, 'rgba(255,110,60,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}));
// fireflies at dusk (around the oak)
function fireflies(p, n = 26) {
  const r = rng(77), L = [];
  for (let k = 0; k < n; k++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xfff08a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    s.userData = { a: r() * 6.283, d: 3 + r() * 14, y: 1 + r() * 6, ph: r() * 6, sp: 0.2 + r() * 0.4 };
    s.visible = false; p.add(s); L.push(s);
  }
  return L;
}

export function makeTown() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { shadow: 60 }));
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), new THREE.MeshStandardMaterial({ map: K.grassTex(), roughness: 0.95 }));
  grass.rotation.x = -Math.PI / 2; grass.position.y = -0.03; grass.receiveShadow = true; scene.add(grass);
  street(scene, S); park(scene, S); hill(scene, S);
  K.mountains(scene, { r0: 900, r1: 1100, gap: (a) => Math.abs(a - 4.712) < 0.55 });
  cast(scene, S, [['me', ME], ['gpa', GPA], ['kpa', KPA], ['gma', GMA], ['kma', KMA], ['gp2', GP2], ['kp2', KP2], ['vendor', VENDOR], ...KIDS.map((o, k) => ['k' + k, o])]);
  S.kids = KIDS.map((_, k) => S['k' + k]);
  // props
  S.hatK = S.onHead(S.kpa, pirateHat(), [0, 0.95, 0]);
  S.hatG = S.onHead(S.gpa, pirateHat(), [0, 0.95, 0]);
  S.hatMe = S.onHead(S.me, pirateHat(), [0, 0.95, 0]);
  S.hatHeld = S.hold(S.me, pirateHat(), 'R', [0, -2.15, 0.45], [Math.PI / 2 + 0.25, 0, 0]);
  S.swordK = S.hold(S.kpa, sword(), 'R', [0, -2.0, 0.15], [0, 0, 0]);
  S.swordMe = S.hold(S.me, sword(), 'R', [0, -2.0, 0.15], [0, 0, 0]);
  S.mug = S.hold(S.gpa, mug(), 'R', [0, -2.2, 0.35], [1.25, 0, 0]);
  S.cane = S.hold(S.gma, cane(), 'R', [0, -2.1, 0.25], [0, 0, 0]);
  S.cane2 = S.hold(S.gp2, cane(), 'L', [0, -2.1, 0.25], [0, 0, 0]);
  S.caneFree = cane(); scene.add(S.caneFree); S.props.push(S.caneFree);
  S.conesR = S.hold(S.kpa, conePair(0xff9cc0, 0x9a5a3a), 'R', [0, -2.4, 0.2], [1.5, 0, 0]);
  S.conesL = S.hold(S.kpa, conePair(0x8fd0ff, 0xffd34d), 'L', [0, -2.4, 0.2], [1.5, 0, 0]);
  S.coneV = cone(0xffd34d, 0xff9cc0); scene.add(S.coneV); S.props.push(S.coneV);
  S.trowel = S.hold(S.kpa, trowel(), 'R', [0, -2.1, 0.2], [0, 0, 0]);
  S.box = lunchBox(); scene.add(S.box); S.props.push(S.box);
  S.marbleMe = S.hold(S.me, marble(0.3), 'R', [0, -2.35, 0.3], [0, 0, 0]);
  S.board = skateboard(); scene.add(S.board); S.props.push(S.board);
  S.note = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.95), new THREE.MeshStandardMaterial({ map: noteTex(), roughness: 0.9, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: noteTex(), emissiveIntensity: 0.12 }));
  scene.add(S.note); S.props.push(S.note);
  for (const o of S.props) o.traverse((q) => { if (q.isMesh) q.castShadow = true; });
  const dirt = mat(0x6a4426, { roughness: 1, flatShading: true });
  S.dirt = debris(scene, () => new THREE.Mesh(geo('clod', () => new THREE.DodecahedronGeometry(0.22, 0)), dirt), 30);
  const sandM = mat(0xf0d8a0, { roughness: 1 });
  S.sand = debris(scene, () => new THREE.Mesh(geo('sandb', () => new THREE.DodecahedronGeometry(0.18, 0)), sandM), 30);
  fxInto(scene, S);
  S.say = bubbles(scene, 4);
  S.ff = fireflies(scene);
  // the sun
  S.sunD = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunTex(), transparent: true, depthWrite: false, fog: false })); S.sunD.visible = false; scene.add(S.sunD);
  S.sunG = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xff9a50, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); S.sunG.visible = false; scene.add(S.sunG);
  // alt: the sun's height over the horizon (world units at ~2100 away); fade 0..1
  S.setSun = (alt, op = 1) => {
    const x = HILL[0] - 2100, z = HILL[1] - 60;
    S.sunD.visible = S.sunG.visible = op > 0.01;
    S.sunD.position.set(x, alt, z); S.sunD.scale.set(230, 230, 1); S.sunD.material.opacity = op;
    S.sunG.position.set(x, alt, z); S.sunG.scale.set(900, 900, 1); S.sunG.material.opacity = 0.55 * op;
  };
  S.clouds = scene.children.filter((o) => o.isSprite && o.material.map === K.cloudTex());
  // light: 0 day, 1 sunset, 2 dusk
  const PAL = [
    { sun: 0xfff0d6, si: 3.0, hemi: 0xdcefff, hi: 1.25, top: 0x2f86e0, bot: 0xcfe8ff, fog: 0xcfe6fb, cl: 0xffffff },
    { sun: 0xff9a50, si: 2.7, hemi: 0xffc8a8, hi: 1.0, top: 0x4a5ac8, bot: 0xffa060, fog: 0xf6a878, cl: 0xffc0a0 },
    { sun: 0xc09ae8, si: 0.95, hemi: 0xa0a0e8, hi: 1.1, top: 0x1c2258, bot: 0xd8788a, fog: 0x7a5a8a, cl: 0x8a6aa8 },
  ];
  const cA = new THREE.Color(), cB = new THREE.Color();
  const mixC = (a, b, k) => cA.setHex(a).lerp(cB.setHex(b), k).getHex();
  S.mood = 0;
  S.setMood = (k) => {
    k = clamp(k, 0, 2); S.mood = k; const i = Math.min(1, Math.floor(k)), f = k - i, A = PAL[i], B = PAL[i + 1];
    S.sun.color.setHex(mixC(A.sun, B.sun, f)); S.sun.intensity = lerp(A.si, B.si, f);
    S.hemi.color.setHex(mixC(A.hemi, B.hemi, f)); S.hemi.intensity = lerp(A.hi, B.hi, f);
    S.sky.material.uniforms.top.value.setHex(mixC(A.top, B.top, f));
    S.sky.material.uniforms.bottom.value.setHex(mixC(A.bot, B.bot, f));
    scene.fog.color.setHex(mixC(A.fog, B.fog, f));
    for (const c of S.clouds) c.material.color.setHex(mixC(A.cl, B.cl, f));
  };
  // the sun's direction: high from the south-east by day, low from the west at sunset
  S.light = (x, z, k = 1) => {
    const m = clamp(S.mood, 0, 1);
    S.sun.position.set(x + lerp(55, -120, m) * k, lerp(95, 34, m) * k + 6, z + lerp(75, -8, m) * k); S.sun.target.position.set(x, 0, z);
    const c = S.sun.shadow.camera; c.left = c.bottom = -60 * k; c.right = c.top = 60 * k; c.updateProjectionMatrix();
  };
  S.tick = (T) => {
    const pos = S.flag.geometry.attributes.position; if (!S.flag.userData.x0) S.flag.userData.x0 = Float32Array.from(pos.array);
    const x0 = S.flag.userData.x0; for (let i = 0; i < pos.count; i++) { const x = x0[i * 3]; pos.array[i * 3 + 2] = Math.sin(x * 1.6 - T * 6) * 0.22 * (x + 1.2) / 2.4; } pos.needsUpdate = true;
    S.swings.swings.forEach((s, i) => (s.rotation.x = Math.sin(T * 2.2 + i * 1.7) * 0.25));
    S.chair.rock.rotation.x = Math.sin(T * 1.6) * 0.06;
    const dusk = clamp((S.mood - 1.3) / 0.5);
    for (const s of S.ff) {
      const u = s.userData; s.visible = dusk > 0.02;
      if (!s.visible) continue;
      const a = u.a + T * u.sp, x = OAK[0] + 4 + Math.cos(a) * u.d, z = OAK[1] + Math.sin(a) * u.d;
      s.position.set(x, hillY(x, z) + u.y + Math.sin(T * 1.3 + u.ph) * 0.6, z);
      const tw = 0.5 + 0.5 * Math.sin(T * 3 + u.ph * 2); s.scale.setScalar(0.9 + tw * 0.6); s.material.opacity = dusk * (0.35 + 0.65 * tw);
    }
  };
  S.poof = (p, T, t0, s = 1, word = true) => {
    S.puff(p, T, t0, { cnt: 12, dur: 0.85, size: 2.2 * s, spread: 1.9 * s, rise: 0.8, color: 0xfff4dc, seed: 5 });
    S.stars(p, T, t0, { cnt: 10, dur: 0.8, spread: 2.8 * s, size: 0.6 * s, seed: 7 });
    if (word) S.word('POOF!', [p[0], p[1] + 2.0 * s, p[2]], T, t0, { size: 0.9 * s, dur: 0.8, rise: 0.4 });
    const a = T - t0; if (a >= 0 && a < 0.45) S.burst(p, 7 * s * (0.5 + a * 1.6), 1 - a / 0.45, a * 2);
  };
  S.reset = () => {
    S.hideCast(); S.fxClear(); S.dirt.clear(); if (S.sand && S.sand.clear) S.sand.clear(); S.say.clear(); S.setMood(0); S.setSun(0, 0); S.light(0, -8);
    S.hole.visible = false; S.box.lid.rotation.x = 0; S.box.marble.visible = true; S.box.note.visible = true;
    S.chair.rock.rotation.x = 0;
  };
  S.reset();
  return S;
}
