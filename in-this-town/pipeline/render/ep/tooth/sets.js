// Sets for "In This Town - The Tooth Garden" (Part 38). You don't put your tooth under your pillow: you plant it, and by
// morning it grows into whatever you wished for.
// 'home':   our kitchen in the morning (my apple and my first wobbly tooth; Dad behind his newspaper; the toaster).
// 'school': the classroom on show-and-tell day: Sparky on the little table at the front, Bella, Ms. Park, the class.
// 'town':   the Tooth Garden in the snow (night, dawn, day): plots of warm magic soil with a sprout and a tooth on each,
//           Finn's puppy, the twins' trampoline, my plot; and the town square on Winter Lights night: the giant tree,
//           the crowd, the Mayor on his little stage with the big switch, the countdown board.
import * as THREE from 'three';
import { box, mat, rng, clamp, lerp, canvasTex, glowSprite, geo, rbox, skyDome, stars } from '/src/lib.js';
import { Character } from '/src/char.js';
import { Pet } from '/src/animals.js';
import { Crowd } from '/src/crowd.js';
import * as K from '/src/kit.js';

// ---------- the cast ----------
export const ME = { roblox: true, hoodie: true, skin: 0xf3c9a2, hair: 0x4a2a16, hairStyle: 'messy', shirt: 0x2f8fd6, pants: 0x2a3a5a, jeans: true,
  sneakers: 0xffffff, sole: 0xe0453a, scale: 0.72 };
export const MEW = { ...ME, hat: 'beanie', hatColor: 0xe0453a };                  // me in the snow: a red beanie
export const MEPJ = { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0x4a2a16, hairStyle: 'messy', shirt: 0x9fd0ff, pants: 0x6a9ae8,
  shoes: 0xf3c9a2, sole: 0xe8b890, scale: 0.72, hat: 'beanie', hatColor: 0xe0453a };
const MOM = { roblox: true, skin: 0xf3c9a2, hair: 0x6a3a1a, hairStyle: 'ponytail', shirt: 0xff8fb0, jacket: 0xffffff, pants: 0x3c3a5c,
  shoes: 0xffffff, sole: 0xff8fb0, scale: 0.98 };
const DAD = { roblox: true, skin: 0xf3c9a2, hair: 0x3a2214, hairStyle: 'short', beard: 0x3a2214, glasses: true, shirt: 0xffffff, jacket: 0x3a6ab0,
  pants: 0x2a2f3a, shoes: 0x3a2a1a, sole: 0x2a1a10, scale: 0.98 };
const BELLA = { roblox: true, tee: true, skin: 0xf6d2b0, hair: 0xe0a040, hairStyle: 'ponytail', hat: 'bow', hatColor: 0xff5c8a, shirt: 0xff8fc0,
  pants: 0x6a5ab8, jeans: true, sneakers: 0xffffff, sole: 0xff5c8a, scale: 0.68 };
const PARK = { roblox: true, skin: 0xe8c09a, hair: 0x1a1210, hairStyle: 'bun', glasses: true, shirt: 0xffffff, jacket: 0x3ecf8e, pants: 0x3c3a5c,
  shoes: 0x8a3a2a, sole: 0x5a2a1a, scale: 1.0 };
const FINN = { roblox: true, hoodie: true, skin: 0x9c6a45, hair: 0x1c1712, hairStyle: 'afro', shirt: 0xffd34d, pants: 0x2a2f3a, sneakers: 0xffffff,
  sole: 0x2f8fd6, scale: 0.7, hat: 'beanie', hatColor: 0x3ecf8e };
const TWIN = { roblox: true, tee: true, skin: 0xe3b48b, hair: 0xd8692a, hairStyle: 'pigtails', shirt: 0xb68cf0, pants: 0x2f5d8a, jeans: true,
  sneakers: 0xffd34d, sole: 0xffffff, scale: 0.64, hat: 'beanie', hatColor: 0xb68cf0 };
const MAYOR = { roblox: true, skin: 0xf0c8a0, hair: 0xd8d8e0, hairStyle: 'bald', mustache: 0xd8d8e0, glasses: true, shirt: 0xffffff, jacket: 0x2b2b4a,
  bowtie: 0xe0453a, sash: 0xffd34d, belly: true, pants: 0x2b2b4a, shoes: 0x1a1a1a, sole: 0x1a1a1a, scale: 1.04, hat: 'tophat', hatColor: 0x1e1e2a };
const KIDS = [
  { roblox: true, tee: true, skin: 0x8a5a3a, hair: 0x15110e, hairStyle: 'curly', shirt: 0xffd34d, pants: 0x2a2f3a, sneakers: 0xffffff, sole: 0xe0453a, scale: 0.66 },
  { roblox: true, tee: true, skin: 0xf6d2b0, hair: 0xd8a040, hairStyle: 'bob', shirt: 0x6ac8ff, pants: 0x3e3a5c, sneakers: 0xffffff, sole: 0xb68cf0, scale: 0.64 },
  { roblox: true, tee: true, skin: 0xe3b48b, hair: 0x2a1a10, hairStyle: 'spiky', shirt: 0xe0453a, pants: 0x2a2f3a, sneakers: 0x1a1a1a, sole: 0xffffff, scale: 0.68 },
  { roblox: true, tee: true, skin: 0xc68e62, hair: 0x1a1210, hairStyle: 'pigtails', hat: 'bow', hatColor: 0x3ecf8e, shirt: 0x3ecf8e, pants: 0x2f5d8a, sneakers: 0xffffff, sole: 0xffd34d, scale: 0.62 },
  { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0x7a3a1a, hairStyle: 'curly', shirt: 0xff8a3d, pants: 0x2a2f3a, sneakers: 0xffffff, sole: 0x2f8fd6, scale: 0.66 },
  { roblox: true, tee: true, skin: 0xf6d2b0, hair: 0x15110e, hairStyle: 'bob', shirt: 0xb68cf0, pants: 0x3c3a5c, sneakers: 0xffffff, sole: 0xff5c8a, scale: 0.64 },
  { roblox: true, tee: true, skin: 0xe8b890, hair: 0xe8c060, hairStyle: 'short', shirt: 0xff6f91, pants: 0x2a3a5a, sneakers: 0xffffff, sole: 0xe0453a, scale: 0.68 },
  { roblox: true, tee: true, skin: 0x9c6a45, hair: 0x1c1712, hairStyle: 'afro', shirt: 0x2f8fd6, pants: 0x2a2f3a, sneakers: 0xffd34d, sole: 0xffffff, scale: 0.68 },
  { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0xd8692a, hairStyle: 'long', shirt: 0xffffff, pants: 0x3f7ac8, jeans: true, sneakers: 0xff5c8a, sole: 0xffffff, scale: 0.64 },
  { roblox: true, tee: true, skin: 0xe3b48b, hair: 0x3a2416, hairStyle: 'buzz', shirt: 0x8e44ad, pants: 0x2a2f3a, sneakers: 0xffffff, sole: 0x8e44ad, scale: 0.68 },
];
// Finn's puppy: a little white pup with brown patches and a blue collar
export const PUPPY = { kind: 'dog', fur: 0xf6f0e6, belly: 0xffffff, ear: 0xa8703a, collar: 0x2f8fd6, tag: 0xf5c542, scale: 0.34 };

// ---------- the layout ----------
// home: the kitchen (x -15..15, z -11..11); the table in the middle; Dad on its far side (facing +z), me on its near-left
export const KT = [0, 1.5], KT_Y = 3.4, KT_TOP = 3.7;   // the kitchen table: centre, height, top of the cloth (x -4..4, z -1..4)
export const DADSEAT = [0.2, -2.3];                // Dad's chair behind the table: he faces +z
export const MYSEAT = [-5.4, 1.5];                 // my chair at the left end: I face +x
export const CHAIR_TOP = 2.48;                     // the seat of a kitchen chair
export const TOASTER = [6.2, -9.2], COUNTER_Y = 3.6;
// school: the classroom (x -22..22, z -17..17); the class faces -z; the show-and-tell table at the front
export const FRONTZ = -16.7, BACKZ = 16.7;
export const DESK_TOP = 2.55, SEAT_TOP = 1.55;
export const DESKS = [];
for (const z of [-5, 0.6, 6.2]) for (const x of [-13, -5, 3, 11]) DESKS.push([x, z]);
export const BELLADESK = 1;
export const SHOW = [0, -11], SHOW_Y = 2.7;
export const PARKP = [11.5, -12.6];
// town: the Tooth Garden around the origin (plots x -15..15, z -12..12; the gate at z +15); the street beyond (z 26);
// the square at x 300: the giant tree at its north end, the stage to its east
export const PLOTS = [];                            // [x, z] of each plot's centre (5.4 x 4.2 each)
for (const z of [-8, 0, 8]) for (const x of [-11, 0, 11]) PLOTS.push([x, z]);
export const MYPLOT = 7, FINNPLOT = 3, TWINPLOT = 5;   // my plot: front row, middle (x 0, z 8)
export const SOIL_Y = 0.55;                          // top of the raised beds
export const SPROUT_Z = 0.8;                         // the sprout (and the mound) sit toward the front of a plot
export const SQ = [300, 0];
export const TREE = [300, -30], TREE_H = 46;
export const STAGE = [300, -13], STAGE_Y = 2.2;   // the little stage in front of the tree (z -16.5..-9.5), steps at +z
export const LEVER = [304.5, -12.5];               // the switch box; the lever arm is 0.95 to its +x
export const MAYORP = [306.6, -12.6];
export const MESPOT = [295.5, -3.5];               // where I stand at the front of the crowd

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
  const STY = { 'HIC!': ['#ffd34d', '#e0453a'], 'hic!': ['#ffd34d', '#e0453a'], 'FWOOSH!': ['#ffd34d', '#e0453a'], 'POP!': ['#ffffff', '#ff5c8a'], 'BOING!': ['#ffd34d', '#2f8fd6'],
    'BOING!!': ['#ffd34d', '#8e44ad'], 'TA-DA!': ['#ffd34d', '#ff5c8a'], 'ZZT!': ['#ffffff', '#2f6ad6'], 'OHHH!': ['#ffffff', '#2b2b3a'], 'rawr?': ['#ffffff', '#3a8a3a'],
    'CHOMP!': ['#ffd34d', '#c0303a'], 'HA HA HA!': ['#ffd34d', '#e0453a'], 'SPARKY!': ['#ffd34d', '#3a8a3a'], 'ROAAAR!': ['#ffd34d', '#8e44ad'], 'WOW!': ['#ffd34d', '#2b3a67'],
    'YAY!': ['#ffd34d', '#ff5c8a'], 'PLOP!': ['#ffffff', '#2f8fd6'], 'CRACK!': ['#ffd34d', '#8a5a3a'], 'flap flap': ['#ffffff', '#2f8fd6'], 'CLICK!': ['#ffffff', '#2b2b3a'],
    'WOOF!': ['#ffd34d', '#e0453a'], '?!': ['#ffd34d', '#e0453a'] };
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
  g.fillStyle = kind === 'night' ? '#1d3a2a' : kind === 'snow' ? '#f2f6fc' : '#5dbb4f'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, 190); g.quadraticCurveTo(80, 160, 140, 200); g.quadraticCurveTo(200, 170, 256, 190); g.lineTo(256, h); g.fill();
  g.fillStyle = kind === 'night' ? '#ffd890' : '#ffffff'; for (const x of [40, 200]) g.fillRect(x, 200, 14, 14);
}));



function room6(scene, cx, cz, { W, D, H, wall = 0xfff1d6, wallMat = null, floor = 'wood', floorColor = 0xffffff, recv = {}, ceiling = 0xfbfbf8 }) {
  const g = new THREE.Group(); g.position.set(cx, 0, cz); scene.add(g);
  const wm = wallMat ?? new THREE.MeshStandardMaterial({ color: wall, roughness: 0.92 });
  const add = (w, h, d, x, y, z, m = wm, rc = true) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = false; b.receiveShadow = rc; g.add(b); return b; };
  const fm = floor === 'wood' ? new THREE.MeshStandardMaterial({ map: K.woodTex(), color: floorColor, roughness: 0.6 })
    : floor === 'tile' ? new THREE.MeshStandardMaterial({ map: K.tileTex(10), color: floorColor, roughness: 0.5 })
      : new THREE.MeshStandardMaterial({ map: K.carpetTex(floor), roughness: 0.95 });
  const fl = add(W, 0.4, D, 0, -0.2, 0, fm);
  add(W, 0.6, D, 0, H + 0.3, 0, mat(ceiling));
  const L = add(0.6, H, D, -W / 2, H / 2, 0, wm, recv.left ?? true), R = add(0.6, H, D, W / 2, H / 2, 0, wm, recv.right ?? true);
  const F = add(W, H, 0.6, 0, H / 2, D / 2, wm, recv.front ?? true), B = add(W, H, 0.6, 0, H / 2, -D / 2, wm, recv.back ?? true);
  for (const [w, d, x, z] of [[W - 0.6, 0.3, 0, -D / 2 + 0.4], [W - 0.6, 0.3, 0, D / 2 - 0.4], [0.3, D - 0.6, -W / 2 + 0.4, 0], [0.3, D - 0.6, W / 2 - 0.4, 0]])
    box(g, w, 0.8, d, 0xffffff, x, 0.4, z, { r: 0.03, receive: false, cast: false });
  return { g, floor: fl, L, R, F, B };
}
// a window drawn on a wall (frame + sky): (x, y) on a wall facing ry
function fakeWindow(p, x, y, z, ry, w, h, sky = 'day') {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: winTex(sky), toneMapped: false })); s.position.z = 0.05; g.add(s);
  for (const [bw, bh, bx, by] of [[w + 0.6, 0.4, 0, h / 2], [w + 0.6, 0.4, 0, -h / 2], [0.35, h, -w / 2, 0], [0.35, h, w / 2, 0], [0.18, h, 0, 0], [w, 0.18, 0, 0]])
    box(g, bw, bh, 0.3, 0xffffff, bx, by, 0.15, { r: 0.03, cast: false });
  box(g, w + 1.0, 0.3, 0.9, 0xffffff, 0, -h / 2 - 0.25, 0.4, { r: 0.05, cast: false });
  return g;
}
function indoorLights(scene, S, { hemi = 1.05, sun = 1.5, sky = 0xfff4e0, ground = 0x8a7a6a } = {}) {
  S.hemi = new THREE.HemisphereLight(sky, ground, hemi); scene.add(S.hemi); S._hemi0 = hemi;
  S.sun = new THREE.DirectionalLight(0xfff0d6, sun); S.sun.castShadow = true; S.sun.shadow.mapSize.set(2048, 2048);
  S.sun.shadow.bias = -0.0004; S.sun.shadow.normalBias = 0.03;
  Object.assign(S.sun.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 1, far: 220 }); scene.add(S.sun); scene.add(S.sun.target);
  S._sun0 = sun;
  // the light comes in from (dx, dz) (a window side), high
  S.light = (x, z, dx = 50, dz = 20, k = 1) => { S.sun.position.set(x + dx, 55, z + dz); S.sun.target.position.set(x, 0, z); S.sun.intensity = S._sun0 * k; S.sun.shadow.camera.updateProjectionMatrix(); };
}
function fxInto(scene, S) {
  S.puff = puffs(scene, 50); S.stars = starsFx(scene, 40); S.word = words(scene, 8); S.emo = emojis(scene, 24);
  S.burst = K.sparkle(scene, 0xfff1b0);
  S.glow = sprite(scene, glowSprite(), { additive: true });
  const conf = [0xff5c8a, 0xffd34d, 0x2f8fd6, 0x3ecf8e, 0xb68cf0, 0xff9a2e];
  S.confetti = debris(scene, (i) => new THREE.Mesh(geo('conf', () => new THREE.PlaneGeometry(0.34, 0.22)), new THREE.MeshStandardMaterial({ color: conf[i % 6], side: THREE.DoubleSide, roughness: 0.6, emissive: conf[i % 6], emissiveIntensity: 0.35 })), 90);
  S.fxClear = () => { S.puff.clear(); S.stars.clear(); S.word.clear(); S.emo.clear(); S.burst([0, 0, 0], 1, 0); S.glow.hide(); S.confetti.clear(); };
}

// ======================= looks for this episode =======================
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

// ---------- props ----------
// Mister Snuggles: a blocky teddy bear (about 1.9 tall), a blue bow tie; faces +z
function teddy(s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s);
  const fur = 0xb07a48, lite = 0xf0d2a8;
  box(g, 1.2, 1.1, 0.9, fur, 0, 0.6, 0, { r: 0.4 }); box(g, 0.8, 0.7, 0.2, lite, 0, 0.55, 0.42, { r: 0.25 });
  for (const sx of [-1, 1]) { box(g, 0.42, 0.42, 0.7, fur, sx * 0.42, 0.2, 0.3, { r: 0.2 }); box(g, 0.36, 0.7, 0.36, fur, sx * 0.72, 0.8, 0.05, { r: 0.17 }).rotation.z = sx * 0.5; }
  const h = new THREE.Group(); h.position.set(0, 1.45, 0.05); g.add(h); g.userData.head = h;
  box(h, 1.15, 1.0, 0.95, fur, 0, 0, 0, { r: 0.42 });
  box(h, 0.55, 0.38, 0.3, lite, 0, -0.18, 0.48, { r: 0.15 });
  box(h, 0.2, 0.13, 0.1, 0x2b1a10, 0, -0.08, 0.64, { r: 0.05 });
  for (const sx of [-1, 1]) {
    const e = new THREE.Mesh(geo('tedEar', () => new THREE.SphereGeometry(0.24, 12, 8)), mat(fur)); e.position.set(sx * 0.46, 0.48, 0); e.scale.z = 0.6; h.add(e);
    const ei = new THREE.Mesh(geo('tedEarI', () => new THREE.SphereGeometry(0.13, 10, 6)), mat(lite)); ei.position.set(sx * 0.46, 0.48, 0.12); ei.scale.z = 0.4; h.add(ei);
    const ey = new THREE.Mesh(geo('tedEye', () => new THREE.SphereGeometry(0.075, 10, 8)), mat(0x1a1210, { roughness: 0.2 })); ey.position.set(sx * 0.22, 0.12, 0.47); h.add(ey);
  }
  box(g, 0.25, 0.2, 0.12, 0x2f8fd6, 0, 1.0, 0.45, { r: 0.05 }); for (const sx of [-1, 1]) box(g, 0.34, 0.3, 0.1, 0x2f8fd6, sx * 0.25, 1.0, 0.44, { r: 0.08 }).rotation.z = sx * 0.3;
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; } });
  return g;
}
// a party hat (a striped cone with a pompom); sits on a head at y 0
function ball(color = 0xe0453a) {
  const g = new THREE.Group();
  const b = new THREE.Mesh(geo('ballS', () => new THREE.SphereGeometry(0.42, 18, 14)), mat(color, { roughness: 0.4 })); g.add(b);
  const st = new THREE.Mesh(geo('ballT', () => new THREE.TorusGeometry(0.42, 0.06, 6, 24)), mat(0xffd34d)); st.rotation.x = 0.4; g.add(st);
  return g;
}
function backpack(color = 0xe0453a) {
  const g = new THREE.Group();
  box(g, 1.7, 2.0, 0.8, color, 0, 0, 0, { r: 0.25 }); box(g, 1.3, 0.9, 0.3, shade(color), 0, -0.45, 0.5, { r: 0.15 });
  for (const sx of [-0.55, 0.55]) box(g, 0.2, 1.9, 0.1, 0x2b2b3a, sx, 0.1, -0.45, { r: 0.05 });
  return g;
}
const shade = (c) => { const x = new THREE.Color(c); x.multiplyScalar(0.78); return x.getHex(); };
function paper(text = 'HOMEWORK') {
  const t = once('paper' + text, () => canvasTex(200, 260, (g, w, h) => {
    g.fillStyle = '#fbfaf4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#9ec0e8'; g.lineWidth = 2; for (let k = 0; k < 9; k++) { g.beginPath(); g.moveTo(10, 60 + k * 22); g.lineTo(w - 10, 60 + k * 22); g.stroke(); }
    g.fillStyle = '#2b2b3a'; g.font = '900 28px Montserrat'; g.textAlign = 'center'; g.fillText(text, w / 2, 38);
    g.strokeStyle = '#e0453a'; g.lineWidth = 4; g.beginPath(); g.moveTo(30, 100); g.quadraticCurveTo(80, 70, 120, 110); g.stroke();
  }));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.3), new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.9 }));
  const g = new THREE.Group(); g.add(m); return g;
}
// a leash: a sagging chain of short segments from a to b (call S.leash(a, b) each frame)


// ======================= SPARKY: a dragon the size of a hamster =======================
// Pivot between his feet; he faces +z; about 1.5 tall at scale 1 (to the horn tips). Big head, big eyes, a cream belly,
// orange spikes and wings, a curly tail. setFace(k), pose({ hop, squash, lean, tilt, look, nod, flap, wag, hic, arms, talk }).
const D_GREEN = 0x4fc46a, D_BELLY = 0xffe08a, D_ORANGE = 0xff8a3d, D_HORN = 0xfff1d0;
const dMouthTex = (k) => once('dmouth' + k, () => canvasTex(160, 120, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.lineCap = 'round'; g.lineJoin = 'round';
  const dark = '#3a1420', tongue = '#ff6f8a', tooth = '#ffffff';
  const fang = (x, y, s = 1) => { g.fillStyle = tooth; g.beginPath(); g.moveTo(x - 7 * s, y); g.lineTo(x + 7 * s, y); g.lineTo(x, y + 13 * s); g.closePath(); g.fill(); };
  if (k === 'smile') { g.strokeStyle = dark; g.lineWidth = 10; g.beginPath(); g.arc(80, 22, 40, 0.22 * Math.PI, 0.78 * Math.PI); g.stroke(); }
  else if (k === 'flat') { g.strokeStyle = dark; g.lineWidth = 10; g.beginPath(); g.moveTo(44, 60); g.lineTo(116, 60); g.stroke(); }
  else if (k === 'sad') { g.strokeStyle = dark; g.lineWidth = 10; g.beginPath(); g.arc(80, 98, 36, 1.22 * Math.PI, 1.78 * Math.PI); g.stroke(); }
  else if (k === 'wavy') { g.strokeStyle = dark; g.lineWidth = 9; g.beginPath(); for (let i = 0; i <= 20; i++) { const x = 40 + i * 4; const y = 60 + Math.sin(i * 0.95) * 7; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  else if (k === 'o') { g.fillStyle = dark; g.beginPath(); g.ellipse(80, 62, 17, 21, 0, 0, 6.3); g.fill(); g.fillStyle = tongue; g.beginPath(); g.ellipse(80, 74, 10, 7, 0, 0, 6.3); g.fill(); }
  else {   // grin / open
    const big = k === 'open';
    g.fillStyle = dark; g.beginPath();
    if (big) g.ellipse(80, 58, 44, 40, 0, 0, 6.3); else { g.moveTo(28, 34); g.quadraticCurveTo(80, 44, 132, 34); g.quadraticCurveTo(122, 104, 80, 104); g.quadraticCurveTo(38, 104, 28, 34); }
    g.fill();
    g.fillStyle = tongue; g.beginPath(); g.ellipse(80, big ? 84 : 88, big ? 26 : 24, 14, 0, 0, 6.3); g.fill();
    fang(52, big ? 22 : 37); fang(108, big ? 22 : 37);
  }
}));
const D_FACES = {
  neutral: { eye: 1, pupil: 1, mouth: 'smile', brow: 0 },
  smile: { eye: 1, pupil: 1, mouth: 'smile', brow: 0.2 },
  happy: { eye: 0.22, pupil: 0, mouth: 'grin', brow: 0.4 },
  proud: { eye: 0.3, pupil: 0, mouth: 'grin', brow: 0.6 },
  shock: { eye: 1.25, pupil: 0.62, mouth: 'o', brow: 0.9 },
  hic: { eye: 1.35, pupil: 0.55, mouth: 'o', brow: 1.0 },
  sad: { eye: 0.92, pupil: 1.1, mouth: 'sad', brow: -0.8 },
  worried: { eye: 1.05, pupil: 0.9, mouth: 'wavy', brow: -0.6 },
  determined: { eye: 0.72, pupil: 1.0, mouth: 'flat', brow: -1.0 },
  roar: { eye: 0.6, pupil: 1.0, mouth: 'open', brow: -0.9 },
  sleepy: { eye: 0.12, pupil: 0, mouth: 'smile', brow: 0 },
  curious: { eye: 1.1, pupil: 1.0, mouth: 'o', brow: 0.5 },
};
export class Dragon {
  constructor(o = {}) {
    this.o = Object.assign({ scale: 0.3, body: D_GREEN, belly: D_BELLY, accent: D_ORANGE }, o);
    const O = this.o;
    const M = (c, r = 0.55) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
    const skin = M(O.body), belly = M(O.belly, 0.6), acc = M(O.accent, 0.5), horn = M(D_HORN, 0.4);
    const sph = (p, r, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const s = new THREE.Mesh(geo('dsph', () => new THREE.SphereGeometry(1, 28, 20)), m); s.scale.set(r * sx, r * sy, r * sz); s.position.set(x, y, z); s.castShadow = true; p.add(s); return s; };
    const cone = (p, r, h, m, x, y, z, rx = 0, rz = 0) => { const c = new THREE.Mesh(geo('dcone', () => new THREE.ConeGeometry(1, 1, 14)), m); c.scale.set(r, h, r); c.position.set(x, y, z); c.rotation.set(rx, 0, rz); c.castShadow = true; p.add(c); return c; };
    this.root = new THREE.Group(); this.root.scale.setScalar(O.scale);
    this.bodyG = new THREE.Group(); this.root.add(this.bodyG);
    // body, belly, feet, little arms
    sph(this.bodyG, 0.44, skin, 0, 0.52, 0, 1, 1.06, 0.95);
    sph(this.bodyG, 0.34, belly, 0, 0.5, 0.2, 0.86, 1.0, 0.5);
    for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(geo('dbband', () => new THREE.TorusGeometry(1, 0.08, 6, 20, Math.PI)), M(0xf0c860, 0.6)); b.scale.setScalar(0.24 - k * 0.03); b.position.set(0, 0.36 + k * 0.17, 0.33 + (k === 1 ? 0.02 : 0)); b.rotation.set(0, 0, Math.PI); this.bodyG.add(b); }
    this.feet = [-1, 1].map((s) => sph(this.bodyG, 0.17, skin, s * 0.24, 0.12, 0.06, 1, 0.75, 1.35));
    for (const f of this.feet) for (const t of [-1, 0, 1]) sph(f, 0.32, horn, t * 0.45, -0.2, 0.85, 1, 0.8, 1);
    this.arms = [-1, 1].map((s) => { const a = new THREE.Group(); a.position.set(s * 0.34, 0.66, 0.16); this.bodyG.add(a); sph(a, 0.1, skin, 0, -0.12, 0.04, 1, 1.5, 1); sph(a, 0.08, skin, 0, -0.26, 0.08); return a; });
    // the tail: four balls curling out behind, an arrow tip
    this.tail = new THREE.Group(); this.tail.position.set(0, 0.34, -0.36); this.bodyG.add(this.tail);
    let tp = this.tail;
    for (let k = 0; k < 4; k++) {
      const seg = new THREE.Group(); seg.position.set(0, k ? 0.03 : 0, k ? -0.16 : 0); seg.rotation.y = 0.25; tp.add(seg);
      sph(seg, 0.15 - k * 0.025, skin, 0, 0, -0.08); if (k < 3) cone(seg, 0.05, 0.12, acc, 0, 0.13 - k * 0.02, -0.08);
      tp = seg;
    }
    const tip = cone(tp, 0.12, 0.2, acc, 0, 0.0, -0.22, -Math.PI / 2); tip.scale.z = 0.05;
    // back spikes
    for (let k = 0; k < 4; k++) cone(this.bodyG, 0.075 - k * 0.008, 0.16, acc, 0, 0.98 - k * 0.2, -0.22 - k * 0.07, -0.6 - k * 0.25);
    // wings: a little scalloped orange membrane on a green arm
    const wshape = new THREE.Shape();
    wshape.moveTo(0, 0); wshape.lineTo(0.62, 0.34); wshape.quadraticCurveTo(0.6, 0.12, 0.5, 0.02); wshape.quadraticCurveTo(0.42, -0.08, 0.32, -0.08); wshape.quadraticCurveTo(0.24, -0.16, 0.12, -0.14); wshape.quadraticCurveTo(0.04, -0.12, 0, 0);
    const wgeo = geo('dwing', () => new THREE.ShapeGeometry(wshape, 10));
    const wm = new THREE.MeshStandardMaterial({ color: O.accent, roughness: 0.6, side: THREE.DoubleSide });
    this.wings = [-1, 1].map((s) => {
      const g = new THREE.Group(); g.position.set(s * 0.18, 0.78, -0.26); this.bodyG.add(g);
      const w = new THREE.Mesh(wgeo, wm); w.scale.set(s, 1, 1); w.castShadow = true; g.add(w);
      const bone = new THREE.Mesh(geo('dwbone', () => new THREE.CylinderGeometry(0.03, 0.03, 0.72, 6)), skin); bone.position.set(s * 0.31, 0.17, 0); bone.rotation.z = -s * 1.07; g.add(bone);
      return g;
    });
    // the head: round, a snout, big eyes, nostrils, horns, cheeks, the mouth
    this.headG = new THREE.Group(); this.headG.position.set(0, 0.98, 0.06); this.bodyG.add(this.headG);
    sph(this.headG, 0.38, skin, 0, 0.06, 0, 1.12, 0.96, 1.0);
    sph(this.headG, 0.24, skin, 0, -0.08, 0.27, 1.15, 0.76, 1.0);
    for (const s of [-1, 1]) sph(this.headG, 0.03, M(0x1e3a22), s * 0.08, -0.03, 0.5, 1, 0.7, 0.6);
    this.eyes = []; this.pupils = []; this.brows = [];
    const white = M(0xffffff, 0.25), black = M(0x14141c, 0.2);
    for (const s of [-1, 1]) {
      const eg = new THREE.Group(); eg.position.set(s * 0.16, 0.12, 0.27); this.headG.add(eg);
      sph(eg, 0.135, white, 0, 0, 0, 1, 1.15, 0.62);
      const pg = new THREE.Group(); eg.add(pg);
      sph(pg, 0.08, black, 0, -0.01, 0.07, 1, 1.15, 0.5);
      sph(pg, 0.028, white, -s * 0.02 + 0.015, 0.04, 0.11);
      this.eyes.push(eg); this.pupils.push(pg);
      const br = new THREE.Mesh(geo('dbrow', () => new THREE.BoxGeometry(0.16, 0.035, 0.04)), M(0x2a7a3a)); br.position.set(s * 0.16, 0.31, 0.3); this.headG.add(br); this.brows.push(br);
      cone(this.headG, 0.055, 0.2, horn, s * 0.17, 0.42, -0.06, -0.35, -s * 0.25);
      const ck = new THREE.Mesh(geo('dcheek', () => new THREE.CircleGeometry(0.06, 16)), new THREE.MeshBasicMaterial({ color: 0xff8fb0, transparent: true, opacity: 0.75 })); ck.position.set(s * 0.29, -0.06, 0.29); ck.rotation.y = s * 0.7; this.headG.add(ck);
    }
    this.mouthM = new THREE.MeshBasicMaterial({ map: dMouthTex('smile'), transparent: true, depthWrite: false });
    this.mouth = new THREE.Mesh(geo('dmouthP', () => new THREE.PlaneGeometry(0.3, 0.225)), this.mouthM); this.mouth.position.set(0, -0.15, 0.475); this.mouth.rotation.x = -0.35; this.headG.add(this.mouth);
    this.faceK = 'neutral'; this.setFace('neutral');
  }
  at(x, y, z, ry = 0) { this.root.position.set(x, y, z); this.root.rotation.set(0, ry, 0); return this; }
  setFace(k) {
    const f = D_FACES[k] ?? D_FACES.neutral; this.faceK = k; this.face = f;
    this.eyes.forEach((e) => e.scale.set(1, f.eye, 1)); this.pupils.forEach((p) => { p.visible = f.pupil > 0; p.scale.setScalar(f.pupil || 1); });
    this.brows.forEach((b, i) => { b.rotation.z = (i ? -1 : 1) * f.brow * 0.35; b.position.y = 0.31 + (f.eye - 1) * 0.12 + Math.abs(f.brow) * 0.015; });
    this.setMouth(f.mouth);
    return this;
  }
  setMouth(m) { const t = dMouthTex(m); if (this.mouthM.map !== t) { this.mouthM.map = t; this.mouthM.needsUpdate = true; } }
  pose({ hop = 0, squash = 1, lean = 0, tilt = 0, look = 0, nod = 0, flap = 0, wag = 0, hic = 0, arms = 0, talk = null, blink = 0, gaze = [0, 0] } = {}) {
    const B = this.bodyG;
    B.position.set(0, hop + hic * 0.16, 0);
    B.scale.set(1 / Math.sqrt(squash) * (1 - hic * 0.08), squash * (1 + hic * 0.22), 1 / Math.sqrt(squash) * (1 - hic * 0.08));
    B.rotation.set(lean - hic * 0.15, 0, tilt);
    this.headG.rotation.set(nod - hic * 0.35, look, tilt * 0.4);
    const fa = 0.35 + flap;
    this.wings.forEach((w, i) => { const s = i ? 1 : -1; w.rotation.set(0.2, s * (0.75 - flap * 0.9), s * (0.2 + flap * 0.5)); w.scale.setScalar(1 + hic * 0.25); });
    this.tail.rotation.set(0, wag, 0);
    this.arms.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.set(-arms, 0, s * (0.35 + arms * 0.6 + hic * 0.5)); });
    if (blink) this.eyes.forEach((e) => e.scale.y = this.face.eye * (1 - blink * 0.92));
    this.pupils.forEach((p) => p.position.set(gaze[0] * 0.04, gaze[1] * 0.04, 0));
    if (talk != null) this.setMouth(talk > 0.55 ? 'open' : talk > 0.2 ? 'o' : this.face.mouth);
    void fa;
    return this;
  }
  // a point on him: up (0 feet .. 1 top of the head), fwd (in front of his face), in world space
  point(up = 0.7, fwd = 0) {
    this.root.updateMatrixWorld(true);
    return this.root.localToWorld(new THREE.Vector3(0, 0.15 + up * 1.25, fwd)).toArray();
  }
  mouthAt(fwd = 0.1) { this.root.updateMatrixWorld(true); return this.headG.localToWorld(new THREE.Vector3(0, -0.15, 0.5 + fwd)).toArray(); }
}
// a hop: height and squash for time T (period p, height h)
export const hopP = (T, p = 0.36, h = 0.5, ph = 0) => { const u = ((T / p + ph) % 1 + 1) % 1, s = Math.sin(u * Math.PI); return { hop: h * s, squash: u < 0.12 ? 0.82 + u * 1.5 : 1 + 0.08 * s }; };

// ---------- fire: flickering flame sprites (a pool), a flame trail ----------
const flameTex = () => once('flame', () => canvasTex(128, 192, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  const drawF = (sx, sy, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(64, 10 + sy); g.bezierCurveTo(64 + 50 * sx, 70, 64 + 58 * sx, 120, 64, 182); g.bezierCurveTo(64 - 58 * sx, 120, 64 - 50 * sx, 70, 64, 10 + sy); g.fill(); };
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,90,30,0)'); gr.addColorStop(0.35, 'rgba(255,110,30,0.95)'); gr.addColorStop(1, 'rgba(255,190,60,1)');
  drawF(1, 0, gr);
  const g2 = g.createLinearGradient(0, 40, 0, h); g2.addColorStop(0, 'rgba(255,220,90,0)'); g2.addColorStop(0.5, 'rgba(255,230,120,1)'); g2.addColorStop(1, 'rgba(255,250,210,1)');
  drawF(0.6, 60, g2);
}));
function fires(scene, cap = 40) {
  const pool = [];
  for (let i = 0; i < cap; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.center.set(0.5, 0.05); s.visible = false; scene.add(s); pool.push(s); }
  let n = 0;
  // a fire burning at p from t0 (it grows in 0.25 s), size s; `out` puts it out at that time
  const f = (p, T, t0, { size = 1, dur = 99, out = null, seed = 1, cnt = 3, spread = 0.3 } = {}) => {
    const a = T - t0; if (a < 0 || a > dur) return;
    const r = rng(seed);
    const k = clamp(a / 0.25) * (out != null ? clamp(1 - (T - out) / 0.3) : 1);
    if (k <= 0) return;
    for (let i = 0; i < cnt && n < cap; i++) {
      const s = pool[n++]; s.visible = true;
      const ox = (r() - 0.5) * spread * 2, oz = (r() - 0.5) * spread;
      const fl = 1 + Math.sin(T * (17 + i * 5) + seed * 3) * 0.12 + Math.sin(T * 29 + i) * 0.06;
      const sz = size * (i ? 0.62 + r() * 0.3 : 1) * k;
      s.position.set(p[0] + ox, p[1], p[2] + oz); s.scale.set(sz * 0.62 * (2 - fl), sz * fl, 1);
      s.material.rotation = Math.sin(T * 11 + i * 2) * 0.08; s.material.opacity = 0.95;
    }
  };
  f.clear = () => { n = 0; for (const s of pool) s.visible = false; };
  return f;
}

// ---------- the tooth: a little white molar; the sprout it grows on ----------
export function toothMesh(s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s);
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, emissive: 0xfff8e8, emissiveIntensity: 0.12 });
  const crown = new THREE.Mesh(geo('toothC', () => rbox(0.5, 0.42, 0.44, 0.16, 3)), m); crown.position.y = 0.36; crown.castShadow = true; g.add(crown);
  for (const sx of [-1, 1]) { const r = new THREE.Mesh(geo('toothR', () => new THREE.ConeGeometry(0.11, 0.34, 10)), m); r.position.set(sx * 0.12, 0.08, 0); r.rotation.set(Math.PI, 0, sx * 0.15); g.add(r); }
  return g;
}
function sprout(p, x, y, z, s = 1, seed = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); g.rotation.y = seed * 1.3; p.add(g);
  const stem = new THREE.Mesh(geo('stem', () => new THREE.CylinderGeometry(0.05, 0.07, 1.1, 8)), mat(0x3ea84a)); stem.position.y = 0.55; g.add(stem);
  for (const sx of [-1, 1]) { const l = new THREE.Mesh(geo('leaf', () => new THREE.SphereGeometry(0.22, 12, 8)), mat(0x5fd45a, { roughness: 0.6 })); l.scale.set(1.4, 0.25, 0.7); l.position.set(sx * 0.26, 0.5, 0); l.rotation.z = sx * 0.35; g.add(l); }
  const t = toothMesh(0.6); t.position.y = 1.02; g.add(t);
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xbfe8ff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55 })); gl.position.y = 1.25; gl.scale.setScalar(1.6); g.add(gl);
  g.userData.glow = gl;
  return g;
}

// ======================= HOME: the kitchen =======================
const kWallTex = () => once('kwall', () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#fff1c8'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,170,90,0.22)'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 12, h);
}));
const paperTex = (holed) => once('news' + holed, () => canvasTex(512, 384, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.fillStyle = '#f4f1e8'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#1e1e24'; g.font = '900 54px Georgia, serif'; g.textAlign = 'center'; g.fillText('THE DAILY TOOTH', w / 2, 60);
  g.fillRect(20, 76, w - 40, 4);
  g.font = '800 30px Montserrat, Arial'; g.fillText('WINTER LIGHTS TONIGHT!', w / 2, 118);
  g.fillStyle = '#b8b0a0'; g.fillRect(28, 140, 200, 130);
  g.fillStyle = '#6a6458'; for (let k = 0; k < 9; k++) { g.fillRect(250, 146 + k * 16, 230, 6); g.fillRect(28, 284 + k * 10, 452, 4); }
  if (holed) {
    // a burnt hole in the middle (Dad's face shows through), charred edges
    const cx = w / 2, cy = h * 0.52;
    const gr = g.createRadialGradient(cx, cy, 70, cx, cy, 165);
    gr.addColorStop(0, 'rgba(30,18,10,1)'); gr.addColorStop(0.45, 'rgba(70,40,20,0.9)'); gr.addColorStop(1, 'rgba(120,80,40,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, 170, 0, 6.3); g.fill();
    g.globalCompositeOperation = 'destination-out';
    g.beginPath(); for (let k = 0; k <= 24; k++) { const a = k / 24 * 6.283, rr = 108 + Math.sin(k * 2.7) * 16 + Math.sin(k * 5.1) * 9; const x = cx + Math.cos(a) * rr * 1.15, y = cy + Math.sin(a) * rr; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.fill();
    g.globalCompositeOperation = 'source-over';
  }
}));
function newspaper() {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ map: paperTex(false), roughness: 0.9, side: THREE.DoubleSide, transparent: true, alphaTest: 0.5 });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 3.0, 6, 1), m); p.castShadow = true; g.add(p);
  // a soft fold down the middle
  const pos = p.geometry.attributes.position; for (let i = 0; i < pos.count; i++) pos.setZ(i, -Math.abs(pos.getX(i)) * 0.12); pos.needsUpdate = true; p.geometry.computeVertexNormals();
  g.userData.m = m;
  g.setHoled = (h) => { const t = paperTex(h); if (m.map !== t) { m.map = t; m.needsUpdate = true; } };
  return g;
}
function apple() {
  const g = new THREE.Group();
  const a = new THREE.Mesh(geo('appleS', () => new THREE.SphereGeometry(0.42, 18, 14)), mat(0xe0453a, { roughness: 0.35 })); a.scale.set(1, 0.92, 1); g.add(a);
  box(g, 0.05, 0.22, 0.05, 0x5a3a22, 0, 0.44, 0, { r: 0.02 });
  const l = new THREE.Mesh(geo('leaf', () => new THREE.SphereGeometry(0.22, 12, 8)), mat(0x5fd45a)); l.scale.set(0.7, 0.18, 0.4); l.position.set(0.12, 0.5, 0); g.add(l);
  // the bite: a pale flat patch on the front
  const b = new THREE.Mesh(geo('biteC', () => new THREE.CircleGeometry(0.2, 16)), mat(0xfff4d8)); b.position.set(0, 0.04, 0.4); g.add(b); g.userData.bite = b; b.visible = false;
  return g;
}
function kitchen(scene, S) {
  const cx = 0, cz = 0, W = 30, D = 22, H = 14;
  room6(scene, cx, cz, { W, D, H, wallMat: new THREE.MeshStandardMaterial({ map: kWallTex(), roughness: 0.92 }), floor: 'tile', floorColor: 0xf0e8d8 });
  const bz = cz - D / 2 + 0.3;
  // the counter along the back wall, the cabinets over it, the fridge, the window over the sink
  box(scene, 22, COUNTER_Y - 0.3, 3.0, 0x7ac8b0, cx + 2, (COUNTER_Y - 0.3) / 2, bz + 1.6, { r: 0.06 });
  box(scene, 22.4, 0.3, 3.4, 0xf4f4f4, cx + 2, COUNTER_Y - 0.15, bz + 1.7, { r: 0.04 });
  for (let k = 0; k < 6; k++) box(scene, 0.5, 0.18, 0.18, 0xffffff, cx - 7.5 + k * 3.8, 2.4, bz + 3.15, { r: 0.04 });
  for (const x of [-6.5, -1.5, 11.0]) box(scene, 4.6, 3.6, 1.8, 0x7ac8b0, cx + x, 10.6, bz + 0.9, { r: 0.06 });
  fakeWindow(scene, cx + 5, 8.6, bz + 0.3, 0, 6.4, 4.6, 'snow');
  box(scene, 3.4, 8.6, 3.2, 0xf4f4f4, cx - 12.4, 4.3, bz + 1.8, { r: 0.2 });
  box(scene, 0.2, 2.6, 0.2, 0xc0c0c8, cx - 11.0, 5.8, bz + 3.45, { r: 0.05 });
  for (let k = 0; k < 4; k++) plane(scene, 0.8, 0.8, posterTex([['⭐', '🦷', '🎨', '❤️'][k]], ['#ffd34d', '#ffffff', '#8fd0ff', '#ff8fb0'][k], '#2b2b3a', 128, 128), cx - 13.2 + (k % 2) * 1.0, 6.6 + Math.floor(k / 2) * 1.0, bz + 3.42, 0, 0.12);
  // the toaster (two slots; S.toast pops up)
  const [tx, tz] = TOASTER;
  box(scene, 2.4, 1.6, 1.4, 0xd8dce4, tx, COUNTER_Y + 0.8, tz, { r: 0.35, matOpts: { metalness: 0.6, roughness: 0.25 } });
  box(scene, 0.25, 0.5, 0.3, 0x2b2b3a, tx + 1.25, COUNTER_Y + 0.9, tz + 0.3, { r: 0.05 });
  S.toasts = [-0.4, 0.4].map((dx) => box(scene, 0.85, 1.0, 0.18, 0, tx + dx, COUNTER_Y + 1.5, tz, { r: 0.12, material: new THREE.MeshStandardMaterial({ color: 0xe8b070, roughness: 0.8 }) }));
  // a kettle, a fruit bowl
  const ket = new THREE.Mesh(new THREE.SphereGeometry(0.8, 16, 12), mat(0xe0453a, { roughness: 0.3, metalness: 0.2 })); ket.position.set(cx + 10.5, COUNTER_Y + 0.7, bz + 1.6); scene.add(ket);
  // the table, the chairs
  K.table(scene, KT[0], KT[1], { W: 8, D: 5, H: KT_Y, color: 0x9a6a43, cloth: 0xfff0f0 });
  K.chair(scene, DADSEAT[0], DADSEAT[1], 0, 0x8a5a33); K.chair(scene, MYSEAT[0], MYSEAT[1], Math.PI / 2, 0x8a5a33);
  K.chair(scene, KT[0] + 2.5, KT[1] + 3.7, Math.PI, 0x8a5a33);
  // breakfast on the table: plates, a juice jug, a cereal box
  for (const [x, z] of [[KT[0] + 0.2, KT[1] - 1.2], [KT[0] - 2.6, KT[1] + 1.1]]) { const pl = new THREE.Mesh(geo('plate', () => new THREE.CylinderGeometry(0.75, 0.6, 0.1, 22)), mat(0xffffff, { roughness: 0.3 })); pl.position.set(x, KT_TOP + 0.05, z); scene.add(pl); }
  box(scene, 0.9, 1.5, 0.5, 0xffd34d, KT[0] + 2.8, KT_TOP + 0.75, KT[1] - 1.4, { r: 0.05 });
  const jug = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.45, 1.1, 14), new THREE.MeshStandardMaterial({ color: 0xffb040, roughness: 0.2, transparent: true, opacity: 0.85 })); jug.position.set(KT[0] + 1.8, KT_TOP + 0.55, KT[1] + 1.0); scene.add(jug);
  ceilingLights(scene, cx, cz, H, [[-5, 0], [6, 0]]);
  S.fill = new THREE.PointLight(0xfff0d8, 20, 46, 1.3); S.fill.position.set(cx, 11, cz + 4); scene.add(S.fill);
}
export function makeHome() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.background = new THREE.Color(0x2a2620);
  indoorLights(scene, S, { hemi: 1.15, sun: 1.45 });
  kitchen(scene, S);
  cast(scene, S, [['mePJ', MEPJ], ['me', ME], ['dad', DAD], ['mom', MOM]]);
  S.sparky = new Dragon({ scale: 0.32 }); scene.add(S.sparky.root); S.sparky.root.visible = false;
  S.paper = newspaper(); scene.add(S.paper); S.props.push(S.paper);
  S.apple = apple(); scene.add(S.apple); S.props.push(S.apple);
  S.tooth = toothMesh(0.36); scene.add(S.tooth); S.props.push(S.tooth);
  fxInto(scene, S);
  S.fire = fires(scene, 40);
  S.say = bubbles(scene, 4);
  const clear0 = S.fxClear; S.fxClear = () => { clear0(); S.fire.clear(); };
  S.tick = () => {};
  S.reset = () => {
    S.hideCast(); S.fxClear(); S.say.clear(); S.sparky.root.visible = false; S.sparky.setFace('neutral'); S.sparky.pose({});
    S.paper.setHoled(false); S.apple.userData.bite.visible = false;
    for (const t of S.toasts) { t.position.y = COUNTER_Y + 1.5; t.material.color.setHex(0xe8b070); t.rotation.set(0, 0, 0); }
    S.light(0, 0, 40, 50);
  };
  S.reset();
  return S;
}


// ======================= SCHOOL: the classroom on show-and-tell day =======================
const chalk = (g, text, x, y, size, a = 0.92) => { g.font = `700 ${size}px Montserrat, Arial`; g.fillStyle = `rgba(250,250,240,${a})`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x, y); };
const boardTex = () => once('board', () => canvasTex(1024, 376, (g, w, h) => {
  g.fillStyle = '#2f5a46'; g.fillRect(0, 0, w, h);
  const r = rng(7); for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(255,255,255,${r() * 0.04})`; g.fillRect(r() * w, r() * h, 3 + r() * 40, 2 + r() * 6); }
  chalk(g, 'SHOW & TELL!', 400, 80, 82);
  chalk(g, 'What did YOUR', 330, 200, 46, 0.85); chalk(g, 'tooth grow?', 330, 262, 46, 0.85);
  // a chalk tooth with a smile, and a little sprout
  g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 8; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(760, 140); g.quadraticCurveTo(800, 110, 840, 135); g.quadraticCurveTo(880, 110, 920, 140); g.quadraticCurveTo(940, 220, 905, 300);
  g.quadraticCurveTo(890, 325, 875, 300); g.lineTo(860, 250); g.quadraticCurveTo(840, 235, 820, 250); g.lineTo(805, 300); g.quadraticCurveTo(790, 325, 775, 300); g.quadraticCurveTo(740, 220, 760, 140); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.arc(815, 180, 7, 0, 6.3); g.arc(865, 180, 7, 0, 6.3); g.fill();
  g.beginPath(); g.arc(840, 198, 20, 0.2, Math.PI - 0.2); g.stroke();
  g.strokeStyle = 'rgba(150,240,150,0.95)'; g.beginPath(); g.moveTo(840, 110); g.lineTo(840, 60); g.stroke();
  g.beginPath(); g.ellipse(818, 62, 20, 9, -0.4, 0, 6.3); g.ellipse(862, 62, 20, 9, 0.4, 0, 6.3); g.stroke();
}));
const abcTex = () => once('abc', () => canvasTex(2048, 64, (g, w, h) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); const L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'; const cols = ['#e0453a', '#2f8fd6', '#3ecf8e', '#ff9a2e', '#8e44ad'];
  g.font = '800 40px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let k = 0; k < 26; k++) { g.fillStyle = cols[k % 5]; g.fillText(L[k] + L[k].toLowerCase(), (k + 0.5) * w / 26, h / 2 + 2); }
}));
function ceilingLights(scene, cx, cz, H, spots) {
  for (const [x, z] of spots) box(scene, 6, 0.2, 2.0, 0xffffff, cx + x, H - 0.15, cz + z, { r: 0.05, cast: false, matOpts: { emissive: 0xfff6e0, emissiveIntensity: 1.1 } });
}
// a school desk (top centred at x, z) and its chair behind it (+z): the kid sits facing -z
function desk(p, x, z, color = 0x2f8fd6) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  box(g, 3.6, 0.22, 2.5, 0xe8c98a, 0, DESK_TOP - 0.11, 0, { r: 0.06 });
  for (const sx of [-1.55, 1.55]) box(g, 0.16, DESK_TOP - 0.2, 0.16, 0x8a8f9a, sx, (DESK_TOP - 0.2) / 2, 0, { r: 0.03 });
  box(g, 3.2, 0.12, 0.16, 0x8a8f9a, 0, 0.5, 0, { r: 0.03 });
  box(g, 3.3, 0.7, 2.2, 0xa8adb8, 0, DESK_TOP - 0.6, 0, { r: 0.04 });
  const c = new THREE.Group(); c.position.set(0, 0, 1.9); g.add(c);
  box(c, 1.9, 0.2, 1.8, color, 0, SEAT_TOP - 0.1, 0, { r: 0.08 });
  box(c, 1.9, 1.6, 0.2, color, 0, SEAT_TOP + 1.0, 0.85, { r: 0.08 });
  for (const sx of [-0.8, 0.8]) for (const sz of [-0.75, 0.75]) box(c, 0.12, SEAT_TOP - 0.2, 0.12, 0x8a8f9a, sx, (SEAT_TOP - 0.2) / 2, sz, { r: 0.03 });
  return g;
}
function classroom(scene, S) {
  const cx = 0, cz = 0, W = 44, D = 34, H = 15;
  room6(scene, cx, cz, { W, D, H, wall: 0xf6ecd4, floor: 'tile', floorColor: 0xeef4ee });
  for (const [w, d, x, z] of [[W - 0.8, 0.12, 0, FRONTZ + 0.06], [W - 0.8, 0.12, 0, BACKZ - 0.06], [0.12, D - 0.8, -W / 2 + 0.36, 0], [0.12, D - 0.8, W / 2 - 0.36, 0]])
    box(scene, w, 3.0, d, 0x9fd4b4, cx + x, 1.5, cz + z, { r: 0.01, cast: false, receive: false });
  plane(scene, 18, 6.6, boardTex(), cx - 2, 8.4, cz + FRONTZ + 0.14, 0, 0.12);
  for (const [w, h, x, y] of [[18.8, 0.4, 0, 11.9], [18.8, 0.4, 0, 4.9], [0.4, 7.4, -9.2, 8.4], [0.4, 7.4, 9.2, 8.4]]) box(scene, w, h, 0.3, 0x9a6a43, cx - 2 + x, y, cz + FRONTZ + 0.15, { r: 0.05, receive: false });
  box(scene, 17, 0.2, 0.7, 0x9a6a43, cx - 2, 4.85, cz + FRONTZ + 0.4, { r: 0.05 });
  plane(scene, 30, 1.15, abcTex(), cx, 13.4, cz + FRONTZ + 0.1, 0, 0.15);
  const clk = new THREE.Mesh(new THREE.CircleGeometry(1.1, 30), new THREE.MeshStandardMaterial({ map: wallClockTex(9, 15), roughness: 0.5 })); clk.position.set(cx + 13, 11.2, cz + FRONTZ + 0.2); scene.add(clk);
  box(scene, 7, 0.3, 3.2, 0x9a6a43, cx + 14, 3.4, cz - 11.6, { r: 0.06 }); box(scene, 6.6, 3.1, 0.2, 0x8a5a33, cx + 14, 1.75, cz - 10.2, { r: 0.04 });
  for (const sx of [-3.2, 3.2]) box(scene, 0.4, 3.2, 3.0, 0x8a5a33, cx + 14 + sx, 1.6, cz - 11.6, { r: 0.04 });
  const ap = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 10), mat(0xe0453a, { roughness: 0.35 })); ap.position.set(cx + 12, 3.95, cz - 11.2); scene.add(ap);
  box(scene, 1.8, 0.3, 1.3, 0xffffff, cx + 15, 3.7, cz - 11.8, { r: 0.02 }); box(scene, 0.6, 0.7, 0.6, 0x2f8fd6, cx + 16.5, 3.9, cz - 12, { r: 0.1 });
  const [tx, tz] = SHOW;
  const top = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.0, 0.25, 28), mat(0xffd34d)); top.position.set(tx, SHOW_Y - 0.12, tz); top.castShadow = top.receiveShadow = true; scene.add(top);
  const cloth = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.3, 1.0, 28, 1, true), new THREE.MeshStandardMaterial({ map: stripeTex('#3ecf8e', '#8fe8b8'), side: THREE.DoubleSide, roughness: 0.8 })); cloth.position.set(tx, SHOW_Y - 0.65, tz); scene.add(cloth);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.4, SHOW_Y - 0.2, 10), mat(0x9a6a43)); leg.position.set(tx, (SHOW_Y - 0.2) / 2, tz); scene.add(leg);
  K.signBoard(scene, '⭐ SHOW & TELL ⭐', tx, SHOW_Y - 0.75, tz + 2.32, 3.6, 0.7, { bg: '#ffffff', fg: '#e0453a' });
  // snow outside the windows (+x wall)
  for (const z of [-9, 0, 9]) fakeWindow(scene, cx + W / 2 - 0.32, 8.2, cz + z, -Math.PI / 2, 6.4, 5.4, 'snow');
  plane(scene, 4.4, 5.5, posterTex(['BE YOU!', '⭐ ⭐ ⭐', 'be kind'], '#ff8fc0', '#ffffff'), cx - W / 2 + 0.34, 8.6, cz - 6, Math.PI / 2);
  plane(scene, 4.4, 5.5, posterTex(['WINTER', '❄️ ⛄ ❄️', 'LIGHTS!'], '#6ac8ff', '#ffffff'), cx - W / 2 + 0.34, 8.6, cz + 5, Math.PI / 2);
  const cub = new THREE.Group(); cub.position.set(cx - 13, 0, cz + BACKZ - 0.9); scene.add(cub);
  box(cub, 13, 4.2, 1.6, 0xe8c98a, 0, 2.1, 0, { r: 0.05 });
  for (let k = 0; k < 10; k++) box(cub, 2.2, 1.4, 0.2, [0xe0453a, 0x2f8fd6, 0xffd34d, 0x3ecf8e, 0xb68cf0][k % 5], -5.2 + (k % 5) * 2.6, 1.1 + Math.floor(k / 5) * 1.9, -0.85, { r: 0.06 });
  for (let k = 0; k < 4; k++) plane(scene, 2.6, 2.0, posterTex([['🦷', '🐶', '🚲', '🧸'][k]], ['#fff1a0', '#c8f0d0', '#e8d8f8', '#ffd8c8'][k], '#2b2b3a', 200, 160), cx - 18 + k * 3.2, 7.4 + (k % 2) * 0.4, cz + BACKZ - 0.08, Math.PI, 0.12);
  plane(scene, 10, 1.6, posterTex(['⭐ STAR STUDENTS ⭐'], '#ffd34d', '#c0303a', 640, 100), cx + 8, 13.0, cz + BACKZ - 0.08, Math.PI, 0.15);
  ceilingLights(scene, cx, cz, H, [[-10, -8], [10, -8], [-10, 6], [10, 6]]);
  const cols = [0x2f8fd6, 0xe0453a, 0x3ecf8e, 0xffd34d];
  DESKS.forEach(([x, z], k) => desk(scene, cx + x, cz + z, cols[k % 4]));
  S.fill = new THREE.PointLight(0xfff0d8, 14, 60, 1.2); S.fill.position.set(cx, 12, cz - 4); scene.add(S.fill);
}
// who sits where: kid k -> desk index (Bella at the front, right of the aisle; my desk is the back-right one)
export const SEATS = [[0, 0], [1, 1], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10]];
export const BELLA_SEAT = 2, MY_SEAT = 11;
export function makeSchool() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.background = new THREE.Color(0x2a2620);
  indoorLights(scene, S, { hemi: 1.15, sun: 1.5 });
  classroom(scene, S);
  cast(scene, S, [['me', MEW], ['bella', BELLA], ['park', PARK], ...KIDS.map((o, k) => ['k' + k, o])]);
  S.kids = KIDS.map((_, k) => S['k' + k]);
  S.sparky = new Dragon({ scale: 0.32 }); scene.add(S.sparky.root); S.sparky.root.visible = false;
  fxInto(scene, S);
  S.fire = fires(scene, 24);
  S.say = bubbles(scene, 4);
  const clear0 = S.fxClear; S.fxClear = () => { clear0(); S.fire.clear(); };
  S.seat = (c, d, pose = {}, face = 'neutral', ry = Math.PI) => { const [x, z] = DESKS[d]; return S.put(c, x, z + 1.9, ry, { sit: true, armL: [-0.55, 0, 0.12], armR: [-0.55, 0, -0.12], ...pose }, face, SEAT_TOP - 1.36 * (c.o.scale ?? 1)); };
  S.tick = () => {};
  S.reset = () => { S.hideCast(); S.fxClear(); S.say.clear(); S.sparky.root.visible = false; S.sparky.setFace('neutral'); S.sparky.pose({}); S.light(0, -4, 60, 10); };
  S.reset();
  return S;
}

// ======================= TOWN =======================
const SNOW = 0xf2f6fc;
const crackTex = () => once('crack', () => canvasTex(256, 128, (g, w, h) => {
  g.fillStyle = '#000000'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#ffffff'; g.lineCap = 'round'; g.lineJoin = 'round';
  const r = rng(13);
  for (let k = 0; k < 7; k++) {
    let x = (k + 0.5) * w / 7, y = h; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y);
    for (let s = 0; s < 6; s++) { x += (r() - 0.5) * 30; y -= h / 7; g.lineTo(x, y); }
    g.stroke();
  }
}));
const soilTex = () => once('soil', () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#5e3c26'; g.fillRect(0, 0, w, h);
  const r = rng(5);
  for (let k = 0; k < 600; k++) { g.fillStyle = r() < 0.5 ? `rgba(30,18,10,${0.3 + r() * 0.4})` : `rgba(130,90,56,${0.3 + r() * 0.4})`; g.beginPath(); g.arc(r() * w, r() * h, 1 + r() * 4, 0, 6.3); g.fill(); }
  for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(255,214,110,${0.6 + r() * 0.4})`; g.fillRect(r() * w, r() * h, 3, 3); }
}));
const nameTex = (t) => once('name' + t, () => canvasTex(256, 128, (g, w, h) => {
  g.fillStyle = '#fff6e0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a5a3a'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
  g.fillStyle = '#5a3a22'; g.font = `900 ${t.length > 6 ? 46 : 60}px Montserrat, ${EMOJI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, h / 2 + 4);
}));
const PLOT_NAMES = ['ZOE', 'LEO', 'AVA', 'FINN', 'NOAH', 'THE TWINS', 'SAM', 'ME! 🦷', 'MILA'];
const PW = 5.4, PD = 4.2, MOUND_R = 1.45;
// one plot: a raised bed of planks, magic soil, a name stake; a sprout (the tooth on top); a mound that cracks open
function plot(p, S, i) {
  const [x, z] = PLOTS[i];
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const wood = new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xc89a6a, roughness: 0.7 });
  for (const [w, d, px, pz] of [[PW + 0.4, 0.4, 0, -PD / 2], [PW + 0.4, 0.4, 0, PD / 2], [0.4, PD, -PW / 2, 0], [0.4, PD, PW / 2, 0]]) {
    box(g, w, SOIL_Y + 0.1, d, 0, px, (SOIL_Y + 0.1) / 2, pz, { r: 0.06, material: wood });
    box(g, w + 0.1, 0.14, d + 0.12, SNOW, px, SOIL_Y + 0.17, pz, { r: 0.06, cast: false });
  }
  const soilM = new THREE.MeshStandardMaterial({ map: soilTex(), roughness: 0.95, emissive: new THREE.Color(0xff9a40), emissiveIntensity: 0.22 });
  box(g, PW - 0.4, SOIL_Y, PD - 0.4, 0, 0, SOIL_Y / 2, 0, { r: 0.04, material: soilM, cast: false });
  // the name stake at the back
  box(g, 0.18, 1.6, 0.18, 0x8a5a3a, 0, 0.8 + SOIL_Y * 0.5, -PD / 2 + 0.5, { r: 0.04 });
  plane(g, 1.6, 0.8, nameTex(PLOT_NAMES[i]), 0, 1.75, -PD / 2 + 0.62, 0, 0.18);
  // the sprout
  const sp = sprout(g, 0, SOIL_Y, SPROUT_Z, 1.5, i + 1);
  // the mound: four quarter-domes that hinge open at the base; cracks that glow
  const mound = new THREE.Group(); mound.position.set(0, SOIL_Y - 0.05, SPROUT_Z - 0.2); g.add(mound);
  const mm = new THREE.MeshStandardMaterial({ map: soilTex(), roughness: 0.95, emissive: new THREE.Color(0xffd27a), emissiveMap: crackTex(), emissiveIntensity: 0 });
  const quarters = [];
  for (let k = 0; k < 4; k++) {
    const arm = new THREE.Group(); arm.rotation.y = k * Math.PI / 2 + 0.3; mound.add(arm);
    const piv = new THREE.Group(); piv.position.set(MOUND_R, 0, 0); arm.add(piv);
    const q = new THREE.Mesh(geo('mq', () => new THREE.SphereGeometry(MOUND_R, 14, 8, Math.PI * 0.75, Math.PI / 2, 0, Math.PI / 2)), mm);
    q.position.set(-MOUND_R, 0, 0); q.castShadow = true; piv.add(q); quarters.push(piv);
  }
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xffd27a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  glow.position.set(0, SOIL_Y + 0.8, SPROUT_Z); glow.scale.setScalar(4.5); g.add(glow);
  const P = { g, x, z, sp, mound, quarters, mm, soilM, glow, top: SOIL_Y };
  // state: 'none' | 'sprout' (k: 0..1 grown) | 'mound' (k: 0..1 swelling; shake) | 'open' (k: 0..1 opened)
  P.set = (state, k = 1, T = 0) => {
    sp.visible = state === 'sprout' && k > 0.01;
    if (sp.visible) { sp.scale.setScalar(1.5 * k); sp.userData.glow.material.opacity = 0.35 + 0.25 * Math.sin(T * 3 + i); sp.rotation.z = Math.sin(T * 2 + i) * 0.06; }
    mound.visible = state === 'mound' || state === 'open';
    glow.material.opacity = 0;
    if (state === 'mound') {
      const s = 0.25 + k * 0.85, sh = k > 0.5 ? (k - 0.5) * 0.12 : 0;
      mound.scale.set(s, s * 0.85, s); mound.rotation.set(Math.sin(T * 37 + i) * sh, 0, Math.sin(T * 41 + i * 2) * sh);
      quarters.forEach((q) => (q.rotation.z = 0));
      mm.emissiveIntensity = clamp((k - 0.3) / 0.7) * 1.6; glow.material.opacity = clamp((k - 0.5) / 0.5) * 0.7;
    } else if (state === 'open') {
      mound.scale.set(1.1, 0.94, 1.1); mound.rotation.set(0, 0, 0);
      quarters.forEach((q, j) => (q.rotation.z = -easeOutL(k) * (1.75 + j * 0.06)));
      mm.emissiveIntensity = 1.6 * (1 - k); glow.material.opacity = 0.7 * (1 - k);
    }
  };
  P.set('none');
  return P;
}
const easeOutL = (t) => 1 - Math.pow(1 - clamp(t), 3);
function picketRun(p, x0, z0, x1, z1, h = 2.2, gapC = null, gapW = 0) {
  const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 1.0), ry = Math.atan2(x1 - x0, z1 - z0) + Math.PI / 2;
  const pm = mat(0xffffff), sm = mat(SNOW, { roughness: 0.95 });
  for (let k = 0; k <= n; k++) {
    const u = k / n, x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u;
    if (gapC && Math.hypot(x - gapC[0], z - gapC[1]) < gapW) continue;
    const b = new THREE.Mesh(rbox(0.42, h, 0.2, 0.08), pm); b.position.set(x, h / 2, z); b.rotation.y = ry; b.castShadow = true; p.add(b);
    const c = new THREE.Mesh(rbox(0.5, 0.18, 0.3, 0.08), sm); c.position.set(x, h + 0.06, z); c.rotation.y = ry; p.add(c);
  }
  for (const y of [0.6, h - 0.5]) {
    if (gapC) {
      // two rails, one on each side of the gap
      const dx = (x1 - x0) / L, dz = (z1 - z0) / L, t = (gapC[0] - x0) * dx + (gapC[1] - z0) * dz;
      for (const [a, b2] of [[0, t - gapW], [t + gapW, L]]) { const r = new THREE.Mesh(rbox(b2 - a, 0.18, 0.14, 0.04), pm); r.position.set(x0 + dx * (a + b2) / 2, y, z0 + dz * (a + b2) / 2 - 0.12); r.rotation.y = ry; p.add(r); }
    } else { const r = new THREE.Mesh(rbox(L, 0.18, 0.14, 0.04), pm); r.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); r.rotation.y = ry; p.add(r); }
  }
}
// a pine with snow on every tier
function snowPine(p, x, z, s = 1, seed = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); g.rotation.y = seed; p.add(g);
  box(g, 1.2, 4, 1.2, 0x6b4630, 0, 2, 0, { r: 0.1 });
  const gm = mat(0x2a6a44, { roughness: 0.9, flatShading: true }), sm = mat(SNOW, { roughness: 0.95, flatShading: true });
  [[5.6, 5.0, 5.4], [4.6, 4.4, 8.8], [3.5, 3.8, 11.8], [2.4, 3.2, 14.4]].forEach(([r0, h, y], i) => {
    const c = new THREE.Mesh(geo('spc' + i, () => new THREE.ConeGeometry(r0, h, 8)), gm); c.position.y = y; c.castShadow = true; g.add(c);
    const sc = new THREE.Mesh(geo('sps' + i, () => new THREE.ConeGeometry(r0 * 0.62, h * 0.5, 8)), sm); sc.position.y = y + h * 0.27; g.add(sc);
  });
  return g;
}
function snowRoofs(h) {
  const sm = new THREE.MeshStandardMaterial({ color: SNOW, roughness: 0.95 });
  h.g.children.filter((m) => m.isMesh && Math.abs(m.rotation.z) > 0.3 && m.position.y > 14).forEach((m) => {
    const k = new THREE.Mesh(m.geometry, sm); k.position.copy(m.position); k.position.y += 0.32; k.rotation.copy(m.rotation); k.scale.set(0.97, 0.7, 0.98); h.g.add(k);
  });
}
// a few wishes that grew overnight
function bike(color = 0xe0453a) {
  const g = new THREE.Group();
  const tm = mat(0x22222a, { roughness: 0.6 }), fm = mat(color, { roughness: 0.35, metalness: 0.2 });
  for (const x of [-1.15, 1.15]) { const w = new THREE.Mesh(geo('bw', () => new THREE.TorusGeometry(0.75, 0.13, 8, 22)), tm); w.position.set(x, 0.88, 0); g.add(w); }
  const bar = (x0, y0, x1, y1) => { const L = Math.hypot(x1 - x0, y1 - y0); const b = new THREE.Mesh(geo('bb', () => new THREE.CylinderGeometry(0.09, 0.09, 1, 8)), fm); b.scale.y = L; b.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0); b.rotation.z = Math.atan2(x0 - x1, y1 - y0); g.add(b); };
  bar(-1.15, 0.88, -0.1, 0.9); bar(-0.1, 0.9, 0.85, 1.8); bar(-1.15, 0.88, -0.35, 1.75); bar(-0.35, 1.75, 0.85, 1.8); bar(-0.1, 0.9, -0.45, 1.9); bar(1.15, 0.88, 0.85, 1.8); bar(0.85, 1.8, 0.95, 2.35);
  box(g, 0.7, 0.2, 0.36, 0x2b2b3a, -0.48, 2.0, 0, { r: 0.08 }); box(g, 0.14, 0.14, 1.3, 0x2b2b3a, 0.95, 2.4, 0, { r: 0.05 });
  return g;
}
function present(c = 0x2f8fd6, rb = 0xffd34d, s = 1.6) {
  const g = new THREE.Group();
  box(g, s, s, s, c, 0, s / 2, 0, { r: 0.08 }); box(g, s + 0.04, s + 0.04, 0.3, rb, 0, s / 2, 0, { r: 0.04 }); box(g, 0.3, s + 0.04, s + 0.04, rb, 0, s / 2, 0, { r: 0.04 });
  for (const sx of [-1, 1]) { const b = new THREE.Mesh(geo('bow', () => new THREE.TorusGeometry(0.32, 0.1, 8, 16)), mat(rb)); b.position.set(sx * 0.3, s + 0.25, 0); b.rotation.set(0, Math.PI / 2, sx * 0.6); g.add(b); }
  return g;
}
function cupcake() {
  const g = new THREE.Group();
  const c = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 0.75, 1.1, 16), mat(0xff8fb0)); c.position.y = 0.55; g.add(c);
  for (const [r, y] of [[1.1, 1.3], [0.85, 1.75], [0.55, 2.1]]) { const f = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 10), mat(0xfff4f8, { roughness: 0.5 })); f.scale.y = 0.55; f.position.y = y; g.add(f); }
  const ch = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), mat(0xe0453a, { roughness: 0.3 })); ch.position.y = 2.45; g.add(ch);
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return g;
}
function trampoline() {
  const g = new THREE.Group();
  const R = 2.3, H = 1.3;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(R, 0.14, 8, 36), mat(0x2f8fd6, { roughness: 0.4 })); ring.rotation.x = Math.PI / 2; ring.position.y = H; g.add(ring);
  const pad = new THREE.Mesh(new THREE.TorusGeometry(R - 0.1, 0.22, 8, 36), mat(0xffd34d, { roughness: 0.6 })); pad.rotation.x = Math.PI / 2; pad.position.y = H + 0.08; g.add(pad);
  const bed = new THREE.Mesh(new THREE.CircleGeometry(R - 0.25, 30), mat(0x22222a, { roughness: 0.8, side: THREE.DoubleSide })); bed.rotation.x = -Math.PI / 2; bed.position.y = H; g.add(bed);
  for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; const l = new THREE.Mesh(geo('tl', () => new THREE.CylinderGeometry(0.08, 0.08, 1.3, 6)), mat(0x8a8f9a)); l.position.set(Math.cos(a) * R, H / 2, Math.sin(a) * R); g.add(l); }
  g.userData.bed = bed;
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return g;
}
const SKY = {
  night: { top: 0x0b1442, bottom: 0x3a4a8a, fog: 0x2a3466, near: 140, far: 900, hemiS: 0x9fb2ff, hemiG: 0x3a4266, hemi: 1.05, sunC: 0xb8c8ff, sun: 1.0, stars: 1, moon: 1, lamps: 1 },
  dawn: { top: 0x4a6ad0, bottom: 0xffb48a, fog: 0xf0b8a0, near: 160, far: 1000, hemiS: 0xffd8c0, hemiG: 0x8a7a9a, hemi: 1.15, sunC: 0xffb070, sun: 1.8, stars: 0.15, moon: 0.3, lamps: 0.4 },
  day: { top: 0x3a8ae8, bottom: 0xd8ecff, fog: 0xdfe9f5, near: 200, far: 1300, hemiS: 0xe8f2ff, hemiG: 0xc8d2e4, hemi: 1.3, sunC: 0xfff0d6, sun: 2.6, stars: 0, moon: 0, lamps: 0 },
  // Winter Lights night: a little brighter blue, so the crowd reads
  fest: { top: 0x101a52, bottom: 0x4a5aa0, fog: 0x343e78, near: 160, far: 900, hemiS: 0xa8b8ff, hemiG: 0x4a4a70, hemi: 1.1, sunC: 0xb8c8ff, sun: 1.0, stars: 1, moon: 1, lamps: 1 },
  // the blackout: only the moon
  dark: { top: 0x070b26, bottom: 0x1a2452, fog: 0x141a40, near: 140, far: 800, hemiS: 0x7a8ad8, hemiG: 0x20243a, hemi: 0.62, sunC: 0x9aaeff, sun: 0.75, stars: 1, moon: 1, lamps: 0 },
};
function snowfall(scene, n = 1800, size = [40, 30, 40], seed = 7) {
  let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const base = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { base[i * 4] = (r() - 0.5) * size[0]; base[i * 4 + 1] = r() * size[1]; base[i * 4 + 2] = (r() - 0.5) * size[2]; base[i * 4 + 3] = r() * 6.28; }
  const pos = new Float32Array(n * 3);
  const geom = new THREE.BufferGeometry(); geom.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geom, new THREE.PointsMaterial({ map: glowSprite(), size: 0.36, transparent: true, depthWrite: false, color: 0xffffff, opacity: 0.9 }));
  pts.frustumCulled = false; pts.visible = false; scene.add(pts);
  return {
    pts,
    at(T, c, speed = 1.4) {
      pts.visible = true;
      for (let i = 0; i < n; i++) {
        const y = ((base[i * 4 + 1] - T * speed) % size[1] + size[1]) % size[1];
        pos[i * 3] = c[0] + base[i * 4] + 0.6 * Math.sin(T * 0.8 + base[i * 4 + 3]);
        pos[i * 3 + 1] = c[1] - size[1] / 2 + y;
        pos[i * 3 + 2] = c[2] + base[i * 4 + 2] + 0.4 * Math.cos(T * 0.6 + base[i * 4 + 3]);
      }
      geom.attributes.position.needsUpdate = true;
    },
  };
}
// a string of glowing bulbs between a and b
function stringLights(p, a, b, mats, { n = 18, sag = 1.6 } = {}) {
  const pts = [];
  for (let k = 0; k <= n; k++) { const u = k / n; pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u)); }
  p.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.05, 4), mat(0x2a2a30)));
  for (let k = 1; k < n; k++) { const m = new THREE.Mesh(geo('slb', () => new THREE.SphereGeometry(0.24, 10, 8)), mats[k % mats.length]); m.position.copy(pts[k]); m.position.y -= 0.22; p.add(m); }
}
// the giant tree: five tiers, snow on the tips, ornaments, a spiral of bulbs (lit from the bottom up), the star
function giantTree(p, S) {
  const [x, z] = TREE;
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.0, 6, 12), mat(0x5a3a22)); trunk.position.y = 3; g.add(trunk);
  const skirt = new THREE.Mesh(new THREE.CircleGeometry(14, 40), mat(0xb3261e, { roughness: 1 })); skirt.rotation.x = -Math.PI / 2; skirt.position.y = 0.06; g.add(skirt);
  // the envelope: radius at height y
  const Y0 = 4, YT = TREE_H - 3.5, R0 = 13;
  const env = (y) => R0 * clamp(1 - (y - Y0) / (YT - Y0 + 3)) + 0.4;
  const gm = mat(0x1f6b3a, { roughness: 0.85, flatShading: true }), sm = mat(SNOW, { roughness: 0.95, flatShading: true });
  const tiers = 6;
  for (let i = 0; i < tiers; i++) {
    const yb = Y0 + i * (YT - Y0) / tiers * 0.98, h = (YT - Y0) / tiers * 1.75, r = env(yb) * 1.02;
    const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 12), gm); c.position.y = yb + h / 2; c.castShadow = c.receiveShadow = true; g.add(c);
    const s = new THREE.Mesh(new THREE.ConeGeometry(r * 0.55, h * 0.45, 12), sm); s.position.y = yb + h * 0.78; g.add(s);
  }
  // ornaments
  const r = rng(11), cols = [0xd94a3d, 0xf2c94c, 0x3b6fd1, 0xe8e8f0, 0xff8fd0];
  for (let i = 0; i < 70; i++) {
    const y = Y0 + 1 + r() * (YT - Y0 - 4), a = r() * 6.283, rr = env(y) * 0.86;
    const o = new THREE.Mesh(geo('orn', () => new THREE.SphereGeometry(0.62, 12, 8)), mat(cols[i % 5], { roughness: 0.25, metalness: 0.3 }));
    o.position.set(Math.cos(a) * rr, y - 0.8, Math.sin(a) * rr); g.add(o);
  }
  // the spiral of bulbs: u 0 (bottom) .. 1 (top)
  const TURNS = 6.5;
  const spiral = (u, out = 0.2) => { const y = Y0 + 0.6 + u * (YT - Y0 - 1.6), a = u * TURNS * 6.283 + 1.2, rr = env(y) * 0.92 + out; return [x + Math.cos(a) * rr, y, z + Math.sin(a) * rr]; };
  S.spiral = spiral;
  const bc = [0xff4d4d, 0xffd34d, 0x4dd2ff, 0x7dff7a, 0xff8cf0];
  g.bulbs = [];
  const NB = 300;
  for (let i = 0; i < NB; i++) {
    const u = i / NB, q = spiral(u, 0.1);
    const m = new THREE.MeshStandardMaterial({ color: bc[i % 5], emissive: new THREE.Color(bc[i % 5]), emissiveIntensity: 0, roughness: 0.3 });
    const b = new THREE.Mesh(geo('tbulb', () => new THREE.SphereGeometry(0.36, 8, 6)), m); b.position.set(q[0] - x, q[1], q[2] - z); g.add(b); g.bulbs.push([b, u]);
  }
  // the garland the bulbs hang on
  const gp = []; for (let k = 0; k <= 260; k++) { const q = spiral(k / 260, 0.05); gp.push(new THREE.Vector3(q[0] - x, q[1], q[2] - z)); }
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(gp), 600, 0.09, 4), mat(0xffd34d, { metalness: 0.5, roughness: 0.3 })));
  // the star
  const st = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + Math.PI / 2, rr = i % 2 ? 1.2 : 2.9; const px = Math.cos(a) * rr, py = Math.sin(a) * rr; i ? st.lineTo(px, py) : st.moveTo(px, py); }
  const starMat = new THREE.MeshStandardMaterial({ color: 0xffd34d, emissive: new THREE.Color(0xffc23a), emissiveIntensity: 0.05, roughness: 0.3, metalness: 0.3 });
  const star = new THREE.Mesh(new THREE.ExtrudeGeometry(st, { depth: 0.6, bevelEnabled: true, bevelSize: 0.15, bevelThickness: 0.15, bevelSegments: 2 }), starMat);
  star.position.set(0, TREE_H - 0.6, -0.3); g.add(star);
  S.starTop = [x, TREE_H - 0.6, z];
  const starGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xffd87a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  starGlow.position.set(0, TREE_H - 0.6, 0.6); starGlow.scale.setScalar(16); g.add(starGlow);
  g.glow = new THREE.PointLight(0xffb36a, 0, 70, 1.3); g.glow.position.set(0, 18, 16); g.add(g.glow);
  // light the bulbs up to `upto` (0..1), the star k
  g.setLights = (upto, T = 0, star = 0) => {
    for (const [b, u] of g.bulbs) { const on = u < upto ? 1 : 0; b.material.emissiveIntensity = on * (1.6 + 0.9 * Math.sin(T * 2.2 + u * 97)); }
    starMat.emissiveIntensity = 0.05 + star * 2.6; starGlow.material.opacity = star * 0.95; starGlow.scale.setScalar(14 + star * 6 + Math.sin(T * 3) * star);
    g.glow.intensity = clamp(upto) * 160;
  };
  g.setLights(0);
  return g;
}
const countTex = (t, on) => once('cnt' + t + on, () => canvasTex(256, 320, (g, w, h) => {
  g.fillStyle = '#1a1a24'; g.fillRect(0, 0, w, h);
  g.fillStyle = on ? '#ffd34d' : '#3a3a4a'; g.font = '900 40px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('COUNTDOWN', w / 2, 40);
  if (on) { g.shadowColor = '#ff4a3a'; g.shadowBlur = 30; g.fillStyle = '#ff5a4a'; } else g.fillStyle = '#26262e';
  g.font = '900 190px Montserrat'; g.fillText(t, w / 2, 190);
}));
function square(p, S) {
  const [cx, cz] = SQ;
  // the plaza: a round of grey stones, swept, a ring of snow at the edge
  const pl = new THREE.Mesh(new THREE.CircleGeometry(46, 60), new THREE.MeshStandardMaterial({ map: K.tileTex(14), color: 0xb8c0cc, roughness: 0.8 }));
  pl.rotation.x = -Math.PI / 2; pl.position.set(cx, 0.03, cz - 8); pl.receiveShadow = true; p.add(pl);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(46, 0.9, 6, 60), mat(SNOW, { roughness: 0.95 })); rim.rotation.x = -Math.PI / 2; rim.position.set(cx, 0.1, cz - 8); rim.scale.z = 0.5; p.add(rim);
  S.tree = giantTree(p, S);
  // the little stage in front of the tree; the big switch
  const [sx, sz] = STAGE;
  const wood = new THREE.MeshStandardMaterial({ map: K.woodTex(), roughness: 0.75 });
  box(p, 14, STAGE_Y, 7, 0, sx, STAGE_Y / 2, sz, { r: 0.06, material: wood });
  box(p, 14.4, 0.3, 0.5, 0xe0453a, sx, STAGE_Y - 0.1, sz + 3.6, { r: 0.05 });
  for (let k = 0; k < 3; k++) box(p, 4, STAGE_Y / 3, 1.0, 0, sx, (k + 0.5) * STAGE_Y / 3, sz + 4.0 + (2 - k) * 1.0, { r: 0.03, material: wood });
  K.signBoard(p, '✨ WINTER LIGHTS ✨', sx, STAGE_Y * 0.5, sz + 3.56, 11, 1.4, { bg: '#c0303a', fg: '#ffd34d' });
  // the switch: a red box on a post, a big lever with a ball on the end
  const [lx, lz] = LEVER;
  box(p, 1.8, 1.8, 1.2, 0xe0453a, lx, STAGE_Y + 2.1, lz, { r: 0.12 });
  box(p, 0.5, 1.4, 0.5, 0x2b2b3a, lx, STAGE_Y + 0.7, lz, { r: 0.05 });
  K.signBoard(p, '⚡', lx, STAGE_Y + 2.2, lz + 0.62, 0.9, 0.9, { bg: '#ffd34d', fg: '#2b2b3a' });
  S.lever = new THREE.Group(); S.lever.position.set(lx + 0.95, STAGE_Y + 2.1, lz); p.add(S.lever);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.2, 8), mat(0xc0c4cc, { metalness: 0.6, roughness: 0.3 })); arm.position.y = 1.1; S.lever.add(arm);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.35, 14, 10), mat(0xe0453a, { roughness: 0.3 })); knob.position.y = 2.25; S.lever.add(knob);
  S.setLever = (k) => { S.lever.rotation.x = 0.55 - k * 1.5; };
  // the countdown board, stage left
  S.countM = new THREE.MeshBasicMaterial({ map: countTex('10', true), toneMapped: false });
  const cb = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 5.0), S.countM); cb.position.set(sx - 9.5, 7.2, sz + 0.5); p.add(cb);
  box(p, 4.5, 5.5, 0.4, 0x2b2b3a, sx - 9.5, 7.2, sz + 0.25, { r: 0.08 }); box(p, 0.5, 4.6, 0.5, 0x2b2b3a, sx - 9.5, 2.3, sz + 0.2, { r: 0.05 });
  S.setCount = (t, on = true) => { const tex = countTex(t, on); if (S.countM.map !== tex) { S.countM.map = tex; S.countM.needsUpdate = true; } };
  // lamp posts around the plaza, strings of lights between them, the town's lit windows
  const bc = [0xff4d4d, 0xffd34d, 0x4dd2ff, 0x7dff7a, 0xff8cf0];
  const bulbMats = bc.map((c) => new THREE.MeshStandardMaterial({ color: c, emissive: new THREE.Color(c), emissiveIntensity: 2, roughness: 0.3 }));
  S.glowMats.push(...bulbMats.map((m) => [m, 2.2]));
  const ring = [];
  for (let k = 0; k < 10; k++) { const a = (k / 10) * 6.283 + 0.31; const lx2 = cx + Math.sin(a) * 40, lz2 = cz - 8 + Math.cos(a) * 40; ring.push([lx2, lz2]); S.glowMats.push([K.lampPost(p, lx2, lz2, a), 1.8]); }
  for (let k = 0; k < 10; k++) { const [ax, az] = ring[k], [bx, bz] = ring[(k + 1) % 10]; stringLights(p, [ax, 12.4, az], [bx, 12.4, bz], bulbMats, { n: 22, sag: 2.2 }); }
  // strings from the tree's top out to the lamp posts (behind the crowd only)
  // the town around the square: shops and houses facing in, their windows lit
  const r = rng(21);
  const winM = new THREE.MeshStandardMaterial({ color: 0x3a3020, emissive: new THREE.Color(0xffc870), emissiveIntensity: 1.2, roughness: 0.4 });
  S.glowMats.push([winM, 1.2]);
  const shops = [['BAKERY', '#e0453a'], ['TOYS', '#2f8fd6'], ['BOOKS', '#3ecf8e'], ['CAFE', '#b68cf0'], ['GIFTS', '#ff9a2e'], ['CANDY', '#ff5c8a']];
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * 6.283 + 0.26; if (Math.abs(Math.atan2(Math.sin(a - Math.PI), Math.cos(a - Math.PI))) < 0.5) continue;   // keep the back (behind the tree) clear
    const hx = cx + Math.sin(a) * 66, hz = cz - 8 + Math.cos(a) * 66, ry = a + Math.PI;
    if (k % 2) {
      const [sign, bg] = shops[k % shops.length];
      const sg = K.shop(p, { x: hx, z: hz, ry, sign, signBg: bg, W: 18, H: 16, awning: [[0xe0453a, 0xffffff], [0x2f8fd6, 0xffffff], [0x3ecf8e, 0xffffff]][k % 3] });
      box(sg, 13.8, 5.8, 0.2, 0, -1, 4.2, 0.28, { r: 0.02, material: winM, cast: false });
      for (const wx of [-5, 0, 5]) box(sg, 2.6, 2.6, 0.2, 0, wx, 12.0, 0.08, { r: 0.02, material: winM, cast: false });
    } else {
      const h = K.cottage(p, { x: hx, z: hz, ry, siding: [0xf3dcae, 0xcfe3f0, 0xf6c8c8, 0xd8f0d0][k % 4], roof: [0xb5473a, 0x2f5d8a, 0x5a8a3a][k % 3], fence: false, seed: k });
      h.winMat.emissiveIntensity = 1.0; h.winMat.color.setHex(0x3a3020); h.winMat.emissive.setHex(0xffc870); S.glowMats.push([h.winMat, 1.0]); snowRoofs(h);
    }
    void r;
  }
  // warm light pools that the blackout turns off
  S.sqLights = [[S.gardenLight, 22]];
  for (const [lx3, lz3, I] of [[cx - 16, cz + 4, 50], [cx + 16, cz + 4, 50], [cx, cz + 18, 50], [cx, STAGE[1] + 6, 40]]) {
    const L = new THREE.PointLight(0xffc880, I, 46, 1.3); L.position.set(lx3, 11, lz3); p.add(L); S.sqLights.push([L, I]);
  }
  // the crowd: everyone faces the tree; a gap at the front for us
  const spots = [];
  for (const q of blobSpots(cx, cz + 10, 170, 30, 9)) if (!(Math.abs(q.x - (cx - 4.5)) < 8 && q.z < cz + 3)) spots.push(q);
  S.crowd = new Crowd(p, spots, { seed: 4, faces: ['happy', 'smile', 'neutral', 'shock', 'starry', 'grin'], look: [TREE[0], TREE[1]] });
  S.crowdIdle = () => S.crowd.update(0, { mode: 'idle', faceMix: (q) => q.f % 3 });
}
function blobSpots(cx, cz, n, rad, seed) {
  const r = rng(seed), out = [];
  let tries = 0;
  while (out.length < n && tries++ < n * 40) {
    const x = cx + (r() - 0.5) * 2 * rad * 1.25, z = cz + (r() - 0.5) * 2 * rad * 0.62;
    if (z < STAGE[1] + 6.5) continue;
    if (out.some((o) => (o.x - x) ** 2 + (o.z - z) ** 2 < 9.5)) continue;
    out.push({ x, z, ry: Math.PI });
  }
  return out;
}
export function makeTown() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {}, glowMats: [] };
  // the sky, the lights
  S.sky = skyDome(scene, 0x0b1442, 0x3a4a8a); S.sky.scale.setScalar(3.5);
  scene.fog = new THREE.Fog(0x2a3466, 140, 900);
  S.hemi = new THREE.HemisphereLight(0x9fb2ff, 0x3a4266, 1); scene.add(S.hemi);
  S.sun = new THREE.DirectionalLight(0xb8c8ff, 1); S.sun.castShadow = true; S.sun.shadow.mapSize.set(2048, 2048);
  S.sun.shadow.bias = -0.0004; S.sun.shadow.normalBias = 0.03; scene.add(S.sun); scene.add(S.sun.target);
  S.sunAt = (x, z, k = 1, dx = -45, dz = 70) => {
    S.sun.position.set(x + dx * k, 95 * k, z + dz * k); S.sun.target.position.set(x, 0, z);
    Object.assign(S.sun.shadow.camera, { left: -60 * k, right: 60 * k, top: 60 * k, bottom: -60 * k, near: 1, far: 400 }); S.sun.shadow.camera.updateProjectionMatrix();
  };
  S.starsP = stars(scene, 700, 5);
  S.moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: once('moonT', () => canvasTex(256, 256, (g, w, h) => {
    const gr = g.createRadialGradient(128, 128, 40, 128, 128, 128); gr.addColorStop(0, 'rgba(255,250,220,1)'); gr.addColorStop(0.42, 'rgba(255,248,215,1)'); gr.addColorStop(0.47, 'rgba(255,240,200,0.35)'); gr.addColorStop(1, 'rgba(255,240,200,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(220,210,180,0.5)'; for (const [x, y, r] of [[110, 100, 12], [150, 140, 16], [120, 160, 8]]) { g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); }
  })), fog: false, transparent: true, depthWrite: false }));
  S.moon.scale.setScalar(80); scene.add(S.moon);
  // the ground: snow everywhere
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshStandardMaterial({ color: SNOW, roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  // ---- the Tooth Garden ----
  S.plots = PLOTS.map((_, i) => plot(scene, S, i));
  for (const z of [-4, 4]) { const pth = new THREE.Mesh(new THREE.PlaneGeometry(34, 2.6), mat(0xd4dbe6, { roughness: 1 })); pth.rotation.x = -Math.PI / 2; pth.position.set(0, 0.02, z); scene.add(pth); }
  for (const x of [-5.5, 5.5]) { const pth = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 26), mat(0xd4dbe6, { roughness: 1 })); pth.rotation.x = -Math.PI / 2; pth.position.set(x, 0.021, 0); scene.add(pth); }
  picketRun(scene, -17, -12.5, 17, -12.5); picketRun(scene, -17, -12.5, -17, 13); picketRun(scene, 17, -12.5, 17, 13);
  picketRun(scene, -17, 13, 17, 13, 2.2, [0, 13], 2.4);
  // the arch over the gate
  for (const sx of [-2.6, 2.6]) { box(scene, 0.7, 7.2, 0.7, 0xffffff, sx, 3.6, 13, { r: 0.1 }); box(scene, 0.9, 0.3, 0.9, SNOW, sx, 7.3, 13, { r: 0.1 }); }
  K.signBoard(scene, 'TOOTH GARDEN 🦷', 0, 8.2, 13.1, 7.4, 1.8, { bg: '#fff6e0', fg: '#c0303a', border: '#8a5a3a' });
  K.signBoard(scene, 'TOOTH GARDEN 🦷', 0, 8.2, 12.9, 7.4, 1.8, { bg: '#fff6e0', fg: '#c0303a', border: '#8a5a3a' }, Math.PI);
  S.glowMats.push([K.lampPost(scene, -5.2, 14.6, 0), 1.8], [K.lampPost(scene, 5.2, 14.6, 0), 1.8]);
  S.gardenLight = new THREE.PointLight(0xffc880, 22, 46, 1.2); S.gardenLight.position.set(0, 10, 15); scene.add(S.gardenLight);
  // the wishes that grow overnight (placed and shown by the shots)
  S.bike = bike(0xe0453a); S.cake = cupcake(); S.gift = present(0x2f8fd6, 0xffd34d); S.gift2 = present(0xff5c8a, 0xffffff, 1.3); S.tramp = trampoline();
  S.bear = teddy(1.4);
  for (const o of [S.bike, S.cake, S.gift, S.gift2, S.tramp, S.bear]) { scene.add(o); o.visible = false; }
  S.wishes = [S.bike, S.cake, S.gift, S.gift2, S.tramp, S.bear];
  // ---- the street beyond the gate (z 28), the houses across it; behind the garden, more houses and pines ----
  K.roadX(scene, -220, 220, 28, { w: 14, walk: 5 });
  for (const s of [-1, 1]) box(scene, 440, 0.6, 1.1, SNOW, 0, 0.25, 28 + s * 7.6, { r: 0.25, cast: false });
  S.homes = [];
  [[-62, 44, 0xf3dcae, 0xb5473a], [-34, 44, 0xcfe3f0, 0x2f5d8a], [-6, 44, 0xf6c8c8, 0x5a8a3a], [22, 44, 0xd8f0d0, 0xb5473a], [50, 44, 0xfff1c8, 0x2f5d8a],
    [-40, -30, 0xf3dcae, 0x2f5d8a], [-12, -30, 0xd8f0d0, 0xb5473a], [16, -30, 0xcfe3f0, 0x5a8a3a], [44, -30, 0xf6c8c8, 0xb5473a]].forEach(([x, z, siding, roof], k) => {
    const h = K.cottage(scene, { x, z, ry: z > 0 ? Math.PI : 0, siding, roof, fence: z < 0, seed: k + 3 });
    h.winMat.color.setHex(0x3a3020); h.winMat.emissive.setHex(0xffc870); S.glowMats.push([h.winMat, 1.0], [h.lampMat, 1.4]); snowRoofs(h); S.homes.push(h);
  });
  const pr = rng(31);
  for (let k = 0; k < 26; k++) { const x = -90 + k * 7.2 + pr() * 3, z = -52 - pr() * 26; snowPine(scene, x, z, 0.9 + pr() * 0.7, k); }
  for (const [x, z, s] of [[-24, -8, 1.0], [24, -6, 0.9], [-26, 6, 0.8], [26, 8, 1.1], [-74, 30, 1.0], [74, 22, 1.0]]) snowPine(scene, x, z, s, x);
  // ---- the square (Winter Lights) ----
  square(scene, S);
  // ---- the cast ----
  cast(scene, S, [['me', MEW], ['finn', FINN], ['twinA', TWIN], ['twinB', { ...TWIN, hatColor: 0xffd34d, shirt: 0xffd34d }], ['bella', { ...BELLA, hat: 'beanie', hatColor: 0xff5c8a }],
    ['mom', { ...MOM, hat: 'beanie', hatColor: 0xffffff }], ['dad', { ...DAD, hat: 'beanie', hatColor: 0x3a6ab0 }], ['mayor', MAYOR]]);
  S.puppy = S.pet(new Pet(PUPPY));
  S.sparky = new Dragon({ scale: 0.32 }); scene.add(S.sparky.root);
  // the big dragon I wished for (it only lives in my head)
  S.dream = new Dragon({ scale: 15 }); scene.add(S.dream.root);
  S.dreamGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xb08aff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false })); scene.add(S.dreamGlow);
  S.dreamLight = new THREE.PointLight(0xc8b0ff, 0, 160, 1.0); scene.add(S.dreamLight);
  // a warm key light the shots can put near a face (the glow of the magic soil at night)
  S.key = new THREE.PointLight(0xffc890, 0, 14, 1.4); scene.add(S.key);
  S.keyAt = (p, I = 6, c = 0xffc890) => { S.key.position.set(...p); S.key.intensity = I; S.key.color.setHex(c); };
  S.tooth = toothMesh(0.34); scene.add(S.tooth); S.props.push(S.tooth);
  fxInto(scene, S);
  S.fire = fires(scene, 64);
  S.say = bubbles(scene, 4);
  S.snow = snowfall(scene);
  const clear0 = S.fxClear; S.fxClear = () => { clear0(); S.fire.clear(); S.snow.pts.visible = false; };
  // the time of day: a palette, or a blend of two
  const C = (a, b, u) => new THREE.Color(a).lerp(new THREE.Color(b), u);
  S.setTime = (a, b = a, u = 0) => {
    const A = SKY[a], B = SKY[b], L = (k) => A[k] + (B[k] - A[k]) * u;
    S.sky.material.uniforms.top.value.copy(C(A.top, B.top, u)); S.sky.material.uniforms.bottom.value.copy(C(A.bottom, B.bottom, u));
    scene.fog.color.copy(C(A.fog, B.fog, u)); scene.fog.near = L('near'); scene.fog.far = L('far');
    S.hemi.color.copy(C(A.hemiS, B.hemiS, u)); S.hemi.groundColor.copy(C(A.hemiG, B.hemiG, u)); S.hemi.intensity = L('hemi');
    S.sun.color.copy(C(A.sunC, B.sunC, u)); S.sun.intensity = L('sun');
    S.starsP.material.opacity = 0.85 * L('stars'); S.starsP.visible = L('stars') > 0.02;
    S.moon.material.opacity = L('moon'); S.moon.visible = L('moon') > 0.02;
    S.power(L('lamps'));
  };
  S.power = (k) => { for (const [m, I] of S.glowMats) m.emissiveIntensity = I * k; for (const [L, I] of S.sqLights) L.intensity = I * k; };
  // put the moon in the sky behind what the camera looks at
  S.moonAt = (x, z, ang = 0.3, el = 0.32) => { S.moon.position.set(x - Math.sin(ang) * 700, 700 * Math.tan(el), z - Math.cos(ang) * 700); };
  S.tick = () => {};
  S.reset = () => {
    S.hideCast(); S.fxClear(); S.say.clear();
    for (const sp of [S.sparky, S.dream]) { sp.root.visible = false; sp.root.scale.setScalar(sp.o.scale); sp.setFace('neutral'); sp.pose({}); }
    S.dreamGlow.material.opacity = 0; S.dreamLight.intensity = 0; S.key.intensity = 0;
    S.plots.forEach((P, i) => P.set(i < 6 ? 'sprout' : 'none', 1, 0));
    for (const w of S.wishes) { w.visible = false; w.scale.setScalar(1); w.rotation.set(0, 0, 0); }
    S.tree.setLights(0); S.setLever(0); S.setCount('10', true);
    S.crowd.update(0, {});
    S.setTime('night'); S.sunAt(0, 0); S.moonAt(0, 0);
  };
  S.reset();
  return S;
}
