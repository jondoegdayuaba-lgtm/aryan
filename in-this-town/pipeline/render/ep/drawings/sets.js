// Sets for "In This Town - Ruby's Drawings" (Part 31). Everything you draw comes to life, until sunset.
// Drawings are paper cut-outs: crayon (Ruby's: scribbled, wobbly, lumpy) or clean markers (Tyler's), with a white paper
// rim, three hand-drawn frames swapped a few times a second (the line "boils"), and the drawing flat on its sheet until it
// peels up and steps off.
// 'town':  our street (the hook: butterflies, flowers and a kite that kids drew; Tyler's rocket skateboard) and the Town Art
//          Fair: the stage, the booths, the ferris wheel, Tyler's giant canvas, the cotton candy cart, the bouncy castle, the
//          mayor's car, and the long paper where Ruby draws. S.sunset(k) turns the day gold, then orange.
// 'home':  our kitchen (Ruby's little art table; the cat, the dog and the bird) and my bedroom at night.
import * as THREE from 'three';
import { box, mat, rng, clamp, lerp, canvasTex, glowSprite, geo } from '/src/lib.js';
import { Character } from '/src/char.js';
import * as K from '/src/kit.js';

// ---------- the cast ----------
export const ME = { roblox: true, hoodie: true, skin: 0xf3c9a2, hair: 0x6a3a1a, hairStyle: 'short', shirt: 0x2f8fd6, pants: 0x2a3a5a, jeans: true,
  sneakers: 0xffffff, sole: 0xe0453a, scale: 0.72 };
const ME_PJ = { roblox: true, skin: 0xf3c9a2, hair: 0x6a3a1a, hairStyle: 'short', shirt: 0x8fd08a, pants: 0x8fd08a, buttons: 0xffffff,
  slippers: 0x2f5d8a, shoes: 0x2f5d8a, sole: 0x2f5d8a, scale: 0.72 };
export const RUBY = { roblox: true, tee: true, skin: 0xf6d2b0, hair: 0xd8692a, hairStyle: 'pigtails', hat: 'bow', hatColor: 0xffd34d, shirt: 0xe0453a,
  pants: 0x3f7ac8, jeans: true, sneakers: 0xffffff, sole: 0xff5c8a, scale: 0.52 };
const RUBY_PJ = { roblox: true, skin: 0xf6d2b0, hair: 0xd8692a, hairStyle: 'pigtails', hat: 'bow', hatColor: 0xffd34d, shirt: 0xffb3d1, pants: 0xffb3d1,
  buttons: 0xffffff, slippers: 0xff5c8a, shoes: 0xff5c8a, sole: 0xff5c8a, scale: 0.52 };
export const TYLER = { roblox: true, skin: 0xe8b890, hair: 0x1a1a22, hairStyle: 'spiky', hat: 'beanie', hatColor: 0x8e44ad, shirt: 0x2b2b3a,
  apron: 0xf4f4f4, pants: 0x3a3a4a, jeans: true, sneakers: 0x8e44ad, sole: 0xffffff, scale: 0.74 };
const DAD = { roblox: true, tee: true, skin: 0xf0c8a0, hair: 0x3a2618, hairStyle: 'short', mustache: 0x3a2618, shirt: 0x3ecf8e, pants: 0x2a3a5a, jeans: true,
  sneakers: 0xffffff, sole: 0x3ecf8e, scale: 1.04 };
const MOM = { roblox: true, skin: 0xf3c9a2, hair: 0x8a4a22, hairStyle: 'long', shirt: 0xff8fc0, jacket: 0xffffff, pants: 0x3c3a5c, shoes: 0xffffff,
  sole: 0xff8fc0, scale: 0.98 };
const MAYOR = { roblox: true, skin: 0xf0c8a0, hair: 0x9a9a9a, hairStyle: 'short', hat: 'tophat', hatColor: 0x1a1a22, mustache: 0x9a9a9a, shirt: 0xffffff,
  jacket: 0x2a2a3a, sash: 0xe0453a, pants: 0x2a2a3a, belly: true, shoes: 0x1a1a1a, sole: 0x1a1a1a, scale: 1.04 };
const VENDOR = { roblox: true, skin: 0xc68e62, hair: 0x1a1210, hairStyle: 'short', hat: 'paper', hatColor: 0xff8fc0, shirt: 0xffffff, apron: 0xff8fc0,
  pants: 0x3c3a5c, shoes: 0xffffff, sole: 0xff8fc0, scale: 1.0 };
const LITTLE = [
  { roblox: true, tee: true, skin: 0x8a5a3a, hair: 0x15110e, hairStyle: 'curly', shirt: 0xffd34d, pants: 0x2a2f3a, sneakers: 0xffffff, sole: 0xe0453a, scale: 0.62 },
  { roblox: true, tee: true, skin: 0xf6d2b0, hair: 0xd8a040, hairStyle: 'ponytail', shirt: 0xb68cf0, pants: 0x3e3a5c, sneakers: 0xffffff, sole: 0xb68cf0, scale: 0.6 },
  { roblox: true, tee: true, skin: 0xe3b48b, hair: 0x2a1a10, hairStyle: 'spiky', shirt: 0xe0453a, pants: 0x2a2f3a, sneakers: 0x1a1a1a, sole: 0xffffff, scale: 0.64 },
  { roblox: true, tee: true, skin: 0xc68e62, hair: 0x1a1210, hairStyle: 'pigtails', hat: 'bow', hatColor: 0x3ecf8e, shirt: 0x3ecf8e, pants: 0x2f5d8a, sneakers: 0xffffff, sole: 0xffd34d, scale: 0.56 },
  { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0x7a3a1a, hairStyle: 'curly', shirt: 0xff8a3d, pants: 0x2a2f3a, sneakers: 0xffffff, sole: 0x2f8fd6, scale: 0.6 },
  { roblox: true, tee: true, skin: 0xf6d2b0, hair: 0x15110e, hairStyle: 'bob', shirt: 0x6ac8ff, pants: 0x3c3a5c, sneakers: 0xffffff, sole: 0xff5c8a, scale: 0.58 },
];
const ADULTS = [
  { roblox: true, skin: 0xe3b48b, hair: 0xd8692a, hairStyle: 'ponytail', shirt: 0xff6f91, pants: 0x3c3a5c, shoes: 0xffffff, sole: 0xff6f91, scale: 0.96 },
  { roblox: true, skin: 0x8a5a3a, hair: 0x15110e, hairStyle: 'short', beard: 0x15110e, glasses: true, shirt: 0x6ac8ff, pants: 0x2a3a5a, shoes: 0x1a1a1a, sole: 0x1a1a1a, scale: 1.02 },
  { roblox: true, skin: 0xf3c9a2, hair: 0xe8c060, hairStyle: 'bun', shirt: 0xffd34d, jacket: 0x3ecf8e, pants: 0x3c3a5c, shoes: 0xffffff, sole: 0x3ecf8e, scale: 0.96 },
  { roblox: true, skin: 0xf0c8a0, hair: 0x5a3216, hairStyle: 'short', shirt: 0xe0453a, pants: 0x2a3a5a, jeans: true, sneakers: 0xffffff, sole: 0xe0453a, scale: 1.0 },
];

// ---------- the layout ----------
export const OUR = [0, -22];               // our house, north of the street, facing +z
export const WALKZ = -9.4, WALKY = 0.5;    // the sidewalk in front of it
export const FAIR = [300, 0];              // the Town Art Fair: a plaza from x 230 to 410
export const CANVAS = [281, -12];          // Tyler's canvas faces +z; the T-rex's origin (the ground under its hips) is drawn at x 281, y 1
export const TS = 1.25, MS = 1.45;         // the T-rex's size; the mommy's
export const CANDY = [298, -5];            // the cotton candy cart
export const CASTLE = [314, -14];          // the bouncy castle
export const MCAR = [329, -5.5];           // the mayor's car (faces +x)
export const REXZ = -8;                    // the line the T-rex stomps along (its plane faces +z)
export const RPAPER = [362, REXZ];         // Ruby's long paper: the mommy's feet; the paper lies behind it (-z)
export const LADDER = [297.5, -9.6];       // Tyler's stepladder, just right of the canvas
export const KIT = [0, 0];                 // the kitchen (x -18..18, z -15..15)
export const ATABLE = [-7, -3];            // Ruby's little art table
export const ATABLE_H = 1.9;
export const BED = [100, 0];               // my bedroom; the bed's headboard against the back wall
export const BEDTOP = 2.65;

// ---------- looks ----------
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
  const STY = { 'ROAR!': ['#ffffff', '#2b9142'], 'ROOOAR!': ['#ffffff', '#2b9142'], 'CHOMP!': ['#ffd34d', '#c0303a'], 'POP!': ['#ffffff', '#2f8fd6'],
    'CRUNCH!': ['#ffffff', '#6a4a2a'], 'STOMP!': ['#ffffff', '#6a4a2a'], 'BZZZ!': ['#ffffff', '#2f6ad6'], 'BOING!': ['#ffffff', '#ff9a2e'], 'ZOOM!': ['#ffd34d', '#e0453a'],
    'HAHA!': ['#ffd34d', '#c0303a'], 'HA HA!': ['#ffd34d', '#c0303a'], '1': ['#ffffff', '#e0453a'], '2': ['#ffffff', '#e0453a'], '3': ['#ffffff', '#e0453a'], '4': ['#ffffff', '#e0453a'],
    '5?!': ['#ffd34d', '#e0453a'], 'POOF!': ['#ffffff', '#8e44ad'], 'GULP!': ['#ffd34d', '#2b9142'], 'TA-DA!': ['#ffd34d', '#ff5c8a'], 'PINK': ['#ffffff', '#ff5c8a'],
    'LUMPY': ['#ffffff', '#d0387e'], 'WOW!': ['#ffd34d', '#2b3a67'], 'BONK!': ['#ffffff', '#6a4a2a'], 'THUD!': ['#ffffff', '#2b2b3a'], 'CLANG!': ['#ffffff', '#2b2b3a'],
    'SCRIBBLE!': ['#ffffff', '#ff5c8a'], 'AWW!': ['#ffffff', '#ff5c8a'], 'PURR': ['#ffffff', '#ff9a2e'], 'TWEET?': ['#ffffff', '#2f6ad6'] };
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
  S.hideCast = () => {
    for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.scale.setScalar(c.o.scale ?? 1); c.root.rotation.set(0, 0, 0); }
    for (const p of S.props) p.visible = false;
  };
}

function room4(scene, cx, cz, { W, D, H, wall = 0xfff1d6, wallMat = null, floor = 'wood', floorColor = 0xffffff, win = null, sky = 'day' }) {
  const g = new THREE.Group(); g.position.set(cx, 0, cz); scene.add(g);
  const wm = wallMat ?? new THREE.MeshStandardMaterial({ color: wall, roughness: 0.9 });
  const add = (w, h, d, x, y, z, m = wm) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = false; b.receiveShadow = true; g.add(b); return b; };
  const fm = floor === 'wood' ? new THREE.MeshStandardMaterial({ map: K.woodTex(), color: floorColor, roughness: 0.6 })
    : floor === 'tile' ? new THREE.MeshStandardMaterial({ map: K.tileTex(10), color: floorColor, roughness: 0.5 })
      : new THREE.MeshStandardMaterial({ map: K.carpetTex(floor), roughness: 0.95 });
  add(W, 0.4, D, 0, -0.2, 0, fm);
  add(W, 0.6, D, 0, H + 0.3, 0, mat(0xfbfbf8));
  add(0.6, H, D, -W / 2, H / 2, 0); add(0.6, H, D, W / 2, H / 2, 0);
  const front = add(W, H, 0.6, 0, H / 2, D / 2);
  const bz = -D / 2;
  if (win) {
    const [wx, wy, ww, wh] = win;
    add(wx - ww / 2 + W / 2, H, 0.6, (-W / 2 + wx - ww / 2) / 2, H / 2, bz);
    add(W / 2 - wx - ww / 2, H, 0.6, (wx + ww / 2 + W / 2) / 2, H / 2, bz);
    add(ww, wy - wh / 2, 0.6, wx, (wy - wh / 2) / 2, bz);
    add(ww, H - wy - wh / 2, 0.6, wx, (H + wy + wh / 2) / 2, bz);
    for (const [w, h, x, y] of [[ww + 0.6, 0.4, wx, wy + wh / 2], [ww + 0.6, 0.4, wx, wy - wh / 2], [0.35, wh, wx - ww / 2, wy], [0.35, wh, wx + ww / 2, wy], [0.18, wh, wx, wy], [ww, 0.18, wx, wy]])
      box(g, w, h, 0.5, 0xffffff, x, y, bz + 0.05, { r: 0.03 });
    const sp = new THREE.Mesh(new THREE.PlaneGeometry(ww * 2.4, wh * 2.4), new THREE.MeshBasicMaterial({ map: winTex(sky), toneMapped: false })); sp.position.set(wx, wy, bz - 3); g.add(sp);
  } else add(W, H, 0.6, 0, H / 2, bz);
  box(g, W - 0.6, 0.8, 0.3, 0xffffff, 0, 0.4, bz + 0.4, { r: 0.03 });
  return { g, front, bz };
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


// ======================= PAPER: drawings that come to life =======================
// Every drawing is authored in its own world units (x right = the way it faces, y up, origin on the ground) as a list of
// ops; the same ops make the cut-out (a paper rim round the crayon) for each moving part, and the flat sheet of paper
// (the drawing before it comes to life, and after sunset). Kid drawings are scribbled crayon; Tyler's are clean markers.
const PAPERC = '#fffdf3';
const shadeCss = (hex, k) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); };
const bboxP = (pts) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of pts) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a, b, c, d]; };
function pathPts(g, pts, closed, smooth) {
  const n = pts.length; if (n < 2) return;
  g.beginPath();
  if (!smooth) { g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < n; i++) g.lineTo(pts[i][0], pts[i][1]); if (closed) g.closePath(); return; }
  if (closed) {
    g.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2);
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
    g.closePath();
  } else {
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < n - 1; i++) { const p = pts[i], q = pts[i + 1]; g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
    g.lineTo(pts[n - 1][0], pts[n - 1][1]);
  }
}
function kidFill(g, pts, color, r, sp, ang, smooth) {
  const bb = bboxP(pts);
  g.save(); pathPts(g, pts, true, smooth); g.clip();
  g.globalAlpha = 0.34; g.fillStyle = color; g.fillRect(bb[0] - 4, bb[1] - 4, bb[2] - bb[0] + 8, bb[3] - bb[1] + 8);
  g.globalAlpha = 0.9; g.strokeStyle = color; g.lineWidth = sp * 0.92; g.lineCap = 'round'; g.lineJoin = 'round';
  const cx = (bb[0] + bb[2]) / 2, cy = (bb[1] + bb[3]) / 2, R = Math.hypot(bb[2] - bb[0], bb[3] - bb[1]) / 2 + sp;
  g.translate(cx, cy); g.rotate(ang);
  g.beginPath(); g.moveTo(-R, -R); let left = true;
  for (let y = -R; y <= R; y += sp) { g.lineTo((left ? R : -R) + (r() - 0.5) * sp * 2.5, y + sp * 0.5 + (r() - 0.5) * sp * 0.5); left = !left; }
  g.stroke(); g.restore(); g.globalAlpha = 1;
}
function strokeC(g, cp, color, w, r, crayon, closed, smooth) {
  g.strokeStyle = color; g.lineCap = 'round'; g.lineJoin = 'round';
  if (!crayon) { g.globalAlpha = 1; g.lineWidth = w; pathPts(g, cp, closed, smooth); g.stroke(); return; }
  for (let k = 0; k < 2; k++) {
    g.globalAlpha = 0.78 + 0.2 * r(); g.lineWidth = w * (0.8 + 0.35 * r());
    pathPts(g, cp.map(([x, y]) => [x + (r() - 0.5) * w * 0.4, y + (r() - 0.5) * w * 0.4]), closed, smooth); g.stroke();
  }
  g.globalAlpha = 1;
}
function kidText(g, o, M, r) {
  const [x, y] = M.p(o.x, o.y), px = o.size * M.s;
  g.save(); g.font = `900 ${px}px Montserrat, Arial Black, sans-serif`; g.textBaseline = 'middle'; g.fillStyle = o.color;
  const ch = [...o.text], ws = ch.map((c) => g.measureText(c).width * 1.04), tot = ws.reduce((a, b) => a + b, 0);
  let cx = x - tot / 2;
  ch.forEach((c, i) => { g.save(); g.translate(cx + ws[i] / 2, y + (r() - 0.5) * px * 0.18); g.rotate((r() - 0.5) * (o.pro ? 0.02 : 0.3)); g.fillText(c, -ws[i] / 2, 0); g.restore(); cx += ws[i]; });
  g.restore();
}
function mapper(rect, res) {
  const [x0, x1, y0, y1] = rect, k = res / Math.max(x1 - x0, y1 - y0);
  return { W: Math.max(8, Math.round((x1 - x0) * k)), H: Math.max(8, Math.round((y1 - y0) * k)), s: k, p: (x, y) => [(x - x0) * k, (y1 - y) * k] };
}
function drawOps(g, ops, M, seed, { sheet = false, rim = 0.13 } = {}) {
  const r = rng(seed), s = M.s;
  const P = ops.map((o) => {
    const a = o.jit ?? (o.pro ? 0.02 : 0.07);
    const cp = o.pts ? o.pts.map(([x, y]) => M.p(x + (r() - 0.5) * a, y + (r() - 0.5) * a)) : null;
    const cc = o.c ? M.p(o.c[0] + (r() - 0.5) * a * 0.5, o.c[1] + (r() - 0.5) * a * 0.5) : null;
    return { ...o, cp, cc };
  });
  g.lineJoin = 'round'; g.lineCap = 'round';
  if (sheet) { g.fillStyle = PAPERC; g.fillRect(0, 0, M.W, M.H); }
  else {
    g.fillStyle = PAPERC; g.strokeStyle = PAPERC;
    for (const o of P) {
      const rr = (o.rim ?? rim);
      if (o.k === 'shape') { pathPts(g, o.cp, true, o.smooth !== false); g.fill(); g.lineWidth = ((o.line ? o.lw ?? 0.1 : 0) + rr * 2) * s; g.stroke(); }
      else if (o.k === 'line') { pathPts(g, o.cp, !!o.closed, o.smooth !== false); g.lineWidth = ((o.lw ?? 0.1) + rr * 2) * s; g.stroke(); }
      else if (o.k === 'dot' || o.k === 'eye') { g.beginPath(); g.arc(o.cc[0], o.cc[1], (o.r + rr) * s, 0, 7); g.fill(); }
    }
  }
  for (const o of P) {
    if (o.k === 'shape') {
      if (o.fill) {
        if (o.pro) {
          const bb = bboxP(o.cp);
          g.save(); pathPts(g, o.cp, true, o.smooth !== false); g.clip();
          const gr = g.createLinearGradient(0, bb[1], 0, bb[3]); gr.addColorStop(0, o.fill); gr.addColorStop(0.5, o.fill); gr.addColorStop(1, o.shade ?? o.fill);
          g.fillStyle = gr; g.fillRect(bb[0] - 2, bb[1] - 2, bb[2] - bb[0] + 4, bb[3] - bb[1] + 4);
          if (o.hi) { g.globalAlpha = 0.35; g.strokeStyle = '#ffffff'; g.lineWidth = 0.18 * s; pathPts(g, o.cp.map(([x, y]) => [x, y + 0.14 * s]), true, o.smooth !== false); g.stroke(); g.globalAlpha = 1; }
          g.restore();
        } else kidFill(g, o.cp, o.fill, r, s * (o.sp ?? 0.15), o.ang ?? (-0.7 + (r() - 0.5) * 0.5), o.smooth !== false);
      }
      if (o.line) strokeC(g, o.cp, o.line, (o.lw ?? 0.1) * s, r, !o.pro, true, o.smooth !== false);
    } else if (o.k === 'line') strokeC(g, o.cp, o.color, (o.lw ?? 0.1) * s, r, !o.pro, !!o.closed, o.smooth !== false);
    else if (o.k === 'dot') { g.globalAlpha = o.pro ? 1 : 0.92; g.fillStyle = o.color; g.beginPath(); g.arc(o.cc[0], o.cc[1], o.r * s, 0, 7); g.fill(); g.globalAlpha = 1; }
    else if (o.k === 'eye') {
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(o.cc[0], o.cc[1], o.r * s, 0, 7); g.fill();
      g.lineWidth = (o.lw ?? 0.06) * s; g.strokeStyle = o.line ?? '#1a1a1a'; g.stroke();
      const [dx, dy] = o.look ?? [0.2, 0];
      g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(o.cc[0] + dx * o.r * s, o.cc[1] - dy * o.r * s, o.r * (o.pr ?? 0.5) * s, 0, 7); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(o.cc[0] + (dx - 0.18) * o.r * s, o.cc[1] - (dy + 0.22) * o.r * s, o.r * 0.15 * s, 0, 7); g.fill();
    } else if (o.k === 'text') kidText(g, o, M, r);
  }
  // crayon grain: specks of paper show through the colour
  if (!sheet) {
    g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = PAPERC;
    const n = Math.round(M.W * M.H / 700);
    for (let k = 0; k < n; k++) { g.globalAlpha = 0.18 + r() * 0.25; g.fillRect(r() * M.W, r() * M.H, 1 + r() * 2.2, 1 + r() * 1.2); }
    g.restore();
  }
}
const tintOps = (ops, k) => ops.map((o) => ({ ...o, fill: o.fill && shadeCss(o.fill, k), shade: o.shade && shadeCss(o.shade, k), line: o.line && shadeCss(o.line, Math.min(1, k * 1.05)), color: o.color && shadeCss(o.color, k) }));
// one moving piece of a drawing: a cut-out plane whose group sits at the pivot (in the parent's units)
function paperPart(ops, rect, pivot = [0, 0], { res = 512, seeds = [1, 2, 3], parent = [0, 0], z = 0, tint = null, emiss = 0.3 } = {}) {
  const M = mapper(rect, res), src = tint ? tintOps(ops, tint) : ops;
  const texs = seeds.map((sd) => canvasTex(M.W, M.H, (g) => { g.clearRect(0, 0, M.W, M.H); drawOps(g, src, M, sd); }));
  const m = new THREE.MeshStandardMaterial({ map: texs[0], alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.92, emissive: 0xffffff, emissiveMap: texs[0], emissiveIntensity: emiss });
  const [x0, x1, y0, y1] = rect;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), m);
  mesh.position.set((x0 + x1) / 2 - pivot[0], (y0 + y1) / 2 - pivot[1], 0);
  mesh.castShadow = true;
  mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: texs[0], alphaTest: 0.5 });
  const g = new THREE.Group(); g.add(mesh); g.position.set(pivot[0] - parent[0], pivot[1] - parent[1], z);
  g.mesh = mesh; g.mat = m; g.texs = texs; g.base = g.position.clone();
  g.boil = (T, fps = 6, off = 0) => { const t = texs[(Math.floor(T * fps) + off) % texs.length]; if (m.map !== t) { m.map = t; m.emissiveMap = t; } };
  return g;
}
// the whole drawing flat on a sheet of paper (margin of paper round it)
function sheetTex(ops, rect, { res = 1024, seed = 1, margin = 0.08, blank = false, lines = false } = {}) {
  const [x0, x1, y0, y1] = rect, mx = (x1 - x0) * margin, my = (y1 - y0) * margin;
  const R = [x0 - mx, x1 + mx, y0 - my, y1 + my], M = mapper(R, res);
  const tex = canvasTex(M.W, M.H, (g) => {
    drawOps(g, blank ? [] : ops, M, seed, { sheet: true });
    if (lines) { g.strokeStyle = 'rgba(120,160,220,0.25)'; g.lineWidth = 2; for (let y = M.H * 0.08; y < M.H; y += M.H / 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(M.W, y); g.stroke(); } }
  });
  tex.rect = R;
  return tex;
}
function sheetMesh(tex, { emiss = 0.22 } = {}) {
  const [x0, x1, y0, y1] = tex.rect;
  const m = new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.95, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: emiss });
  const g = new THREE.Group();
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), m); mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0); mesh.castShadow = true; mesh.receiveShadow = true; g.add(mesh);
  g.mesh = mesh; g.mat = m; g.setTex = (t) => { if (m.map !== t) { m.map = t; m.emissiveMap = t; } };
  return g;
}
// helpers for authoring
const ell = (cx, cy, rx, ry, n = 18, r = null, lump = 0) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, k = 1 + (r ? (r() - 0.5) * lump : 0); return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]; });
const wave = (x0, y0, x1, y1, amp, waves, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, nx = -(y1 - y0), ny = x1 - x0, L = Math.hypot(nx, ny) || 1, s = Math.sin(u * Math.PI * 2 * waves) * amp * Math.sin(u * Math.PI); return [x0 + (x1 - x0) * u + nx / L * s, y0 + (y1 - y0) * u + ny / L * s]; });
const tri = (pts, fill, line, lw = 0.06, pro = true) => ({ k: 'shape', pts, fill, line, lw, pro, smooth: false });

// ---------- Tyler's T-rex (clean markers; faces +x; origin on the ground under the hips) ----------
const TG = '#46c35a', TGS = '#2b9142', TOUT = '#163d22', TBEL = '#d9f59c', TSPOT = '#2f8f40', TSPK = '#ff9a3d';
const TREX = {
  torso: [
    ...[[-8, 8.75], [-5.5, 9.75], [-3, 10.45], [-0.5, 11.05], [1.6, 12.15]].map(([x, y]) => tri([[x - 0.6, y - 0.15], [x + 0.05, y + 1.05], [x + 0.65, y + 0.1]], TSPK, TOUT, 0.12)),
    { k: 'shape', pts: [[-10.6, 7.9], [-8, 8.9], [-5, 9.9], [-2, 10.6], [0.8, 11.4], [2.2, 12.6], [3.4, 13.4], [4.8, 12.9], [5.0, 11.2], [4.7, 9.0], [3.6, 6.6], [1.6, 5.0], [-1.2, 4.7], [-3.0, 5.4], [-5.6, 6.6], [-8.4, 7.3]], fill: TG, shade: TGS, line: TOUT, lw: 0.24, pro: true, hi: true },
    { k: 'shape', pts: [[4.3, 11.0], [4.4, 9.0], [3.5, 6.9], [1.6, 5.5], [-0.6, 5.3], [0.4, 6.9], [1.9, 8.9], [3.1, 10.6]], fill: TBEL, shade: '#b8e07a', line: '#6aa04a', lw: 0.08, pro: true },
    ...[[-3, 8.6, 0.4], [-5.8, 8.1, 0.32], [-1.0, 9.3, 0.3], [-7.8, 7.95, 0.26], [-4.3, 9.3, 0.22]].map(([x, y, r]) => ({ k: 'dot', c: [x, y], r, color: TSPOT, pro: true })),
  ],
  head: [
    ...[4.9, 5.7, 6.5, 7.3, 8.1, 8.8].map((x) => tri([[x - 0.3, 12.5], [x, 11.85], [x + 0.3, 12.5]], '#ffffff', TOUT, 0.06)),
    { k: 'shape', pts: [[2.4, 13.6], [3.2, 15.0], [5.0, 15.7], [7.2, 15.3], [8.9, 14.5], [9.5, 13.5], [9.2, 12.6], [7.0, 12.3], [4.6, 12.3], [3.0, 12.4]], fill: TG, shade: TGS, line: TOUT, lw: 0.24, pro: true, hi: true },
    { k: 'eye', c: [5.6, 14.3], r: 0.58, look: [0.35, 0.05], pr: 0.52, lw: 0.08, pro: true },
    { k: 'line', pts: [[4.8, 15.15], [6.4, 14.85]], color: TOUT, lw: 0.24, pro: true, smooth: false },
    { k: 'dot', c: [8.6, 14.35], r: 0.13, color: TOUT, pro: true },
    { k: 'line', pts: [[3.4, 13.1], [3.9, 13.7]], color: TGS, lw: 0.1, pro: true },
  ],
  mouth: [
    { k: 'shape', pts: [[3.8, 12.5], [9.0, 12.5], [8.7, 9.6], [5.5, 9.3], [3.8, 11.6]], fill: '#7a1a2a', shade: '#4a0a18', line: TOUT, lw: 0.1, pro: true, smooth: false },
    { k: 'shape', pts: [[4.4, 10.7], [6.8, 10.0], [7.8, 10.5], [6.0, 11.1]], fill: '#ff6f8a', line: '#a03050', lw: 0.06, pro: true },
  ],
  jaw: [
    ...[5.3, 6.1, 6.9, 7.7, 8.4].map((x) => tri([[x - 0.27, 12.05], [x, 12.6], [x + 0.27, 12.05]], '#ffffff', TOUT, 0.06)),
    { k: 'shape', pts: [[3.2, 12.4], [5.0, 12.2], [7.6, 12.1], [8.8, 11.9], [8.6, 11.35], [7.0, 11.0], [4.6, 11.05], [3.4, 11.5]], fill: TG, shade: TGS, line: TOUT, lw: 0.22, pro: true },
  ],
  lids: [
    { k: 'shape', pts: ell(5.6, 14.3, 0.68, 0.68, 16), fill: TG, line: TOUT, lw: 0.08, pro: true },
    { k: 'line', pts: [[5.05, 14.2], [5.6, 14.55], [6.15, 14.2]], color: TOUT, lw: 0.16, pro: true },
  ],
  leg: [
    { k: 'shape', pts: [[-2.2, 7.8], [0.4, 8.6], [2.4, 7.6], [2.6, 5.6], [1.6, 3.6], [1.5, 1.6], [2.8, 0.9], [3.6, 0.35], [3.4, 0.0], [-0.6, 0.0], [-0.8, 0.8], [-0.4, 2.6], [-1.6, 4.4], [-2.6, 6.0]], fill: TG, shade: TGS, line: TOUT, lw: 0.22, pro: true, hi: true },
    tri([[3.25, 0.5], [4.15, 0.18], [3.4, 0.0]], '#ffffff', TOUT, 0.06), tri([[2.45, 0.62], [3.25, 0.2], [2.55, 0.02]], '#ffffff', TOUT, 0.06),
    { k: 'line', pts: [[-1.3, 6.4], [0.5, 5.2], [1.5, 6.5]], color: TGS, lw: 0.14, pro: true },
  ],
  arm: [
    { k: 'shape', pts: [[3.0, 8.5], [3.9, 8.6], [5.1, 7.7], [5.6, 7.1], [5.2, 6.9], [4.6, 7.4], [3.4, 7.8]], fill: TG, shade: TGS, line: TOUT, lw: 0.14, pro: true },
    tri([[5.45, 7.2], [5.9, 6.75], [5.3, 6.95]], '#ffffff', TOUT, 0.04),
  ],
};
TREX.rects = { torso: [-11.3, 5.7, 4.0, 14.6], head: [2.0, 10.0, 11.6, 16.1], mouth: [3.4, 9.4, 9.0, 12.9], jaw: [2.9, 9.2, 10.7, 12.9], lids: [4.6, 6.6, 13.4, 15.2], leg: [-3.1, 4.4, -0.25, 9.0], arm: [2.6, 6.2, 6.4, 9.0] };
TREX.all = [...tintOps(TREX.leg, 0.8), ...tintOps(TREX.arm, 0.8), ...TREX.torso, ...TREX.head, ...TREX.jaw, ...TREX.leg, ...TREX.arm];
TREX.rect = [-11.3, 10.0, -0.25, 16.1];
function makeTrex() {
  const root = new THREE.Group(), body = new THREE.Group(), HP = [0, 6.6]; root.add(body); body.position.set(HP[0], HP[1], 0);
  const R = TREX.rects;
  const legF = paperPart(tintOps(TREX.leg, 0.8), R.leg, [0.2, 6.6], { z: -0.3, res: 768 });
  const legN = paperPart(TREX.leg, R.leg, [0.2, 6.6], { z: 0.3, res: 768 });
  const armF = paperPart(tintOps(TREX.arm, 0.8), R.arm, [3.4, 8.2], { parent: HP, z: -0.2, res: 320 });
  const torso = paperPart(TREX.torso, R.torso, HP, { parent: HP, res: 2048 });
  const head = paperPart(TREX.head, R.head, [3.6, 12.7], { parent: HP, z: 0.06, res: 1024 });
  const mouth = paperPart(TREX.mouth, R.mouth, [3.8, 12.45], { parent: [3.6, 12.7], z: -0.03, res: 512 });
  const jaw = paperPart(TREX.jaw, R.jaw, [3.8, 12.35], { parent: [3.6, 12.7], z: 0.03, res: 768 });
  const lids = paperPart(TREX.lids, R.lids, [5.6, 14.3], { parent: [3.6, 12.7], z: 0.05, res: 256 });
  const armN = paperPart(TREX.arm, R.arm, [3.4, 8.2], { parent: HP, z: 0.2, res: 320 });
  root.add(legF, legN); body.add(armF, torso, head, armN); head.add(mouth, jaw, lids);
  const parts = [legF, armF, torso, head, mouth, jaw, lids, legN, armN];
  Object.assign(root, { body, legF, legN, armF, armN, torso, head, jaw, mouth, lids, parts });
  // walk: step phase (null = standing); open: jaw 0..1; tilt: head; lean: the upper body, about the hips; sit: legs forward
  root.pose = ({ walk = null, amp = 0.4, open = 0, tilt = 0, lean = 0, bob = 0, happy = false, armUp = 0, sit = 0 } = {}) => {
    const s = walk == null ? 0 : Math.sin(walk);
    legN.rotation.z = s * amp + sit * 1.35; legF.rotation.z = -s * amp + sit * 1.2;
    body.position.y = HP[1] + (walk == null ? 0 : Math.abs(Math.cos(walk)) * 0.35 * amp) + bob;
    body.rotation.z = lean + (walk == null ? 0 : Math.sin(walk * 2) * 0.015);
    head.rotation.z = tilt + (walk == null ? 0 : Math.sin(walk * 2 + 0.6) * 0.04);
    jaw.rotation.z = -0.75 * open; mouth.scale.y = clamp(open * 1.15, 0.001, 1); mouth.visible = open > 0.02;
    lids.visible = happy; armN.rotation.z = armUp; armF.rotation.z = armUp * 0.8;
  };
  root.boil = (T) => parts.forEach((p, i) => p.boil(T, 6, i));
  root.pose();
  return root;
}

// ---------- Ruby's mommy T-rex (pink crayon, lumpy, one big eye; faces +x) ----------
const MP = '#ff8fc0', MPL = '#d0387e', MBEL = '#ffd6ea';
const MOMMY = {
  body: [
    ...[[-4.4, 7.6], [-3.3, 9.8], [-1.1, 11.3], [1.1, 12.5]].map(([x, y]) => ({ k: 'shape', pts: [[x - 0.7, y - 0.3], [x - 0.1, y + 1.3], [x + 0.7, y + 0.1]], fill: '#b68cf0', line: '#7a4ac0', lw: 0.12, smooth: false })),
    { k: 'shape', pts: [[-2.6, 1.6], [-2.7, 0], [-0.8, 0], [-0.6, 1.6]], fill: MP, line: MPL, lw: 0.16, smooth: false },
    { k: 'shape', pts: [[0.8, 1.6], [0.9, 0], [2.9, 0], [2.6, 1.6]], fill: MP, line: MPL, lw: 0.16, smooth: false },
    { k: 'shape', pts: [[-3.8, 1.2], [-4.4, 3.0], [-6.2, 2.5], [-6.7, 3.4], [-4.8, 4.7], [-4.6, 7.0], [-3.4, 9.4], [-1.2, 10.7], [0.8, 11.7], [2.1, 13.0], [4.2, 13.2], [5.9, 12.1], [6.1, 10.4], [4.9, 9.3], [4.6, 7.8], [4.3, 5.4], [3.7, 2.6], [3.0, 1.2]], fill: MP, line: MPL, lw: 0.22, sp: 0.2 },
    { k: 'shape', pts: [[-1.4, 2.2], [-2.2, 5.0], [-1.0, 8.0], [1.2, 8.6], [2.4, 6.0], [2.0, 2.6]], fill: MBEL, line: MPL, lw: 0.1, sp: 0.18 },
    { k: 'shape', pts: [[0.4, 4.6], [-0.3, 5.3], [-0.2, 5.8], [0.4, 5.5], [1.0, 5.8], [1.1, 5.3]], fill: '#ff3a6a', line: '#c01a4a', lw: 0.06, smooth: false },
    ...[[-2.2, 0.15], [-1.6, 0.1], [-1.0, 0.15], [1.2, 0.15], [1.8, 0.1], [2.4, 0.15]].map(([x, y]) => ({ k: 'line', pts: [[x, y], [x, y + 0.5]], color: MPL, lw: 0.1 })),
    { k: 'eye', c: [3.0, 11.3], r: 0.98, look: [0.42, 0.05], pr: 0.42, lw: 0.1 },
    { k: 'eye', c: [5.05, 11.45], r: 0.36, look: [0.3, 0], pr: 0.55, lw: 0.08 },
    ...[[2.3, 12.15, 1.95, 12.7], [2.75, 12.35, 2.6, 12.95], [3.25, 12.35, 3.3, 12.95]].map(([a, b, c, d]) => ({ k: 'line', pts: [[a, b], [c, d]], color: '#1a1a1a', lw: 0.1 })),
    { k: 'line', pts: [[2.6, 9.8], [3.5, 9.25], [4.7, 9.3], [5.6, 9.9]], color: '#a0204a', lw: 0.18 },
    { k: 'shape', pts: [[3.7, 9.36], [4.15, 9.3], [4.1, 8.95], [3.75, 8.98]], fill: '#ffffff', line: '#a0204a', lw: 0.05, smooth: false },
    { k: 'dot', c: [1.95, 10.1], r: 0.38, color: '#ff5c8a' }, { k: 'dot', c: [5.75, 10.6], r: 0.28, color: '#ff5c8a' },
    { k: 'shape', pts: [[4.1, 13.4], [3.0, 14.1], [3.1, 12.9]], fill: '#ffd34d', line: '#c89a10', lw: 0.08, smooth: false },
    { k: 'shape', pts: [[4.1, 13.4], [5.1, 14.2], [5.2, 12.9]], fill: '#ffd34d', line: '#c89a10', lw: 0.08, smooth: false },
    { k: 'dot', c: [4.1, 13.4], r: 0.25, color: '#ffb800' },
  ],
  arm: [
    { k: 'line', pts: wave(2.0, 7.0, 12.8, 7.3, 0.4, 2.5), color: MPL, lw: 0.78 },
    { k: 'line', pts: wave(2.0, 7.0, 12.8, 7.3, 0.4, 2.5), color: MP, lw: 0.52 },
    ...[[13.5, 7.95], [13.8, 7.3], [13.5, 6.65]].map((p) => ({ k: 'line', pts: [[12.8, 7.3], p], color: MPL, lw: 0.26 })),
  ],
};
MOMMY.rects = { body: [-7.3, 6.7, -0.3, 14.6], arm: [1.3, 14.3, 5.9, 8.7] };
MOMMY.all = [...MOMMY.arm, ...MOMMY.body, ...MOMMY.arm];
MOMMY.rect = [-7.3, 14.3, -0.3, 14.6];
function makeMommy() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const armF = paperPart(tintOps(MOMMY.arm, 0.85), MOMMY.rects.arm, [2.0, 7.0], { z: -0.35, res: 1024 });
  const torso = paperPart(MOMMY.body, MOMMY.rects.body, [0, 0], { res: 2048 });
  const armN = paperPart(MOMMY.arm, MOMMY.rects.arm, [2.0, 7.0], { z: 0.35, res: 1024 });
  body.add(armF, torso, armN);
  const parts = [armF, torso, armN];
  Object.assign(root, { body, armF, armN, torso, parts });
  root.pose = ({ arms = -1.35, armsF = null, wig = 0, T = 0, bob = 0, lean = 0, sq = 1 } = {}) => {
    armN.rotation.z = arms + Math.sin(T * 7) * wig; armF.rotation.z = (armsF ?? arms) + Math.sin(T * 7 + 1.3) * wig;
    body.position.y = bob; body.rotation.z = lean; body.scale.set(1 / Math.sqrt(sq), sq, 1);
  };
  root.boil = (T) => parts.forEach((p, i) => p.boil(T, 6, i));
  root.pose();
  return root;
}

// ---------- Ruby's other drawings ----------
const CO = '#ff9a2e', COL = '#c85a12';
const CAT = [
  ...[[-0.55, -0.55, -0.78, -1.5], [-0.2, -0.72, -0.26, -1.62], [0.2, -0.72, 0.26, -1.62], [0.55, -0.55, 0.78, -1.5]].map(([a, b, c, d]) => ({ k: 'line', pts: [[a, b], [c, d]], color: COL, lw: 0.15 })),
  { k: 'line', pts: [[0.8, -0.1], [1.3, 0.1], [1.5, 0.6], [1.25, 0.98], [1.0, 0.78]], color: COL, lw: 0.15 },
  { k: 'shape', pts: [[-0.78, 0.42], [-0.62, 1.3], [-0.18, 0.8]], fill: CO, line: COL, lw: 0.1, smooth: false },
  { k: 'shape', pts: [[0.18, 0.8], [0.62, 1.3], [0.78, 0.42]], fill: CO, line: COL, lw: 0.1, smooth: false },
  { k: 'shape', pts: ell(0, 0, 0.92, 0.88, 16, rng(31), 0.12), fill: CO, line: COL, lw: 0.11 },
  ...[[-0.45, 0.72, -0.32, 0.48], [0, 0.82, 0, 0.56], [0.45, 0.72, 0.32, 0.48]].map(([a, b, c, d]) => ({ k: 'line', pts: [[a, b], [c, d]], color: COL, lw: 0.09 })),
  { k: 'dot', c: [-0.32, 0.2], r: 0.11, color: '#1a1a1a' }, { k: 'dot', c: [0.32, 0.2], r: 0.11, color: '#1a1a1a' },
  { k: 'shape', pts: [[-0.09, 0.0], [0.09, 0.0], [0, -0.11]], fill: '#ff5c8a', line: '#ff5c8a', lw: 0.03, smooth: false },
  { k: 'line', pts: [[-0.26, -0.18], [-0.13, -0.29], [0, -0.16], [0.13, -0.29], [0.26, -0.18]], color: '#1a1a1a', lw: 0.06, smooth: false },
  ...[[-0.35, -0.05, -1.05, 0.08], [-0.35, -0.12, -1.0, -0.25], [0.35, -0.05, 1.05, 0.08], [0.35, -0.12, 1.0, -0.25]].map(([a, b, c, d]) => ({ k: 'line', pts: [[a, b], [c, d]], color: '#1a1a1a', lw: 0.04 })),
];
const CAT_RECT = [-1.4, 1.85, -1.85, 1.55];
const DB = '#b07a45', DBL = '#6a4220';
const DOG = [
  { k: 'line', pts: [[-1.75, 1.95], [-2.2, 2.5], [-2.05, 2.95]], color: DBL, lw: 0.16 },
  { k: 'shape', pts: ell(-0.2, 1.7, 1.75, 0.82, 18, rng(41), 0.12), fill: DB, line: DBL, lw: 0.12 },
  { k: 'dot', c: [-0.8, 1.9], r: 0.3, color: '#7a4a22' }, { k: 'dot', c: [0.3, 1.5], r: 0.22, color: '#7a4a22' },
  { k: 'shape', pts: ell(1.6, 2.5, 0.75, 0.7, 14, rng(42), 0.1), fill: DB, line: DBL, lw: 0.12 },
  { k: 'shape', pts: [[1.2, 3.12], [0.75, 2.9], [0.7, 2.05], [1.08, 2.25]], fill: '#7a4a22', line: DBL, lw: 0.08 },
  { k: 'dot', c: [1.85, 2.72], r: 0.11, color: '#1a1a1a' }, { k: 'dot', c: [2.32, 2.45], r: 0.15, color: '#1a1a1a' },
  { k: 'shape', pts: [[1.98, 2.08], [2.15, 1.58], [2.36, 2.02]], fill: '#ff6f8a', line: '#c0405a', lw: 0.04 },
  { k: 'line', pts: [[1.75, 2.15], [2.0, 2.08], [2.3, 2.15]], color: '#1a1a1a', lw: 0.05 },
];
const DOG_RECT = [-2.6, 2.75, 0.6, 3.4];
const DLEG = [{ k: 'line', pts: [[0, 0.1], [0.04, -0.95]], color: DBL, lw: 0.17 }, { k: 'dot', c: [0.07, -1.0], r: 0.13, color: DBL }];
const DLEG_RECT = [-0.35, 0.4, -1.3, 0.35];
const DOG_HIPS = [-1.4, -0.75, -0.1, 0.55, 1.15];
function makeDog() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const legs = DOG_HIPS.map((x, i) => { const l = paperPart(DLEG, DLEG_RECT, [0, 0], { res: 128, seeds: [i + 1, i + 7, i + 13], z: (i % 2 ? -0.04 : 0.04) }); l.position.set(x, 1.05, i % 2 ? -0.04 : 0.04); body.add(l); return l; });
  const torso = paperPart(DOG, DOG_RECT, [0, 0], { res: 512 }); body.add(torso);
  Object.assign(root, { body, legs, torso, parts: [...legs, torso] });
  root.boil = (T) => root.parts.forEach((p, i) => p.boil(T, 6, i));
  return root;
}
const BIRD = (() => {
  const r = rng(51), pts = [];
  for (let k = 0; k < 46; k++) { const a = k * 2.3 + r() * 0.8, rr = 0.25 + r() * 0.38; pts.push([Math.cos(a) * rr - 0.05, Math.sin(a) * rr * 0.85 + 0.05]); }
  return [
    { k: 'line', pts: [[-0.1, -0.45], [-0.15, -0.9]], color: '#ff8a1e', lw: 0.07 }, { k: 'line', pts: [[0.15, -0.45], [0.12, -0.9]], color: '#ff8a1e', lw: 0.07 },
    { k: 'line', pts: [[-0.35, 0.3], [-0.75, 0.85], [-0.2, 0.5], [-0.6, 0.95]], color: '#2f6ad6', lw: 0.08 },
    { k: 'line', pts, color: '#2f6ad6', lw: 0.09 },
    { k: 'shape', pts: [[0.52, 0.08], [0.98, -0.04], [0.52, -0.2]], fill: '#ff8a1e', line: '#c85a12', lw: 0.04, smooth: false },
    { k: 'eye', c: [0.12, 0.27], r: 0.19, look: [0.4, 0], pr: 0.5, lw: 0.04 }, { k: 'eye', c: [0.42, 0.24], r: 0.13, look: [0.4, 0], pr: 0.55, lw: 0.04 },
  ];
})();
const BIRD_RECT = [-1.0, 1.2, -1.15, 1.2];
const butterfly = (c) => [
  { k: 'shape', pts: ell(-0.36, 0.18, 0.36, 0.3, 12, rng(61), 0.1), fill: c, line: shadeCss(c, 0.6), lw: 0.05 },
  { k: 'shape', pts: ell(0.36, 0.18, 0.36, 0.3, 12, rng(62), 0.1), fill: c, line: shadeCss(c, 0.6), lw: 0.05 },
  { k: 'shape', pts: ell(-0.28, -0.2, 0.25, 0.22, 10, rng(63), 0.1), fill: shadeCss(c, 0.9), line: shadeCss(c, 0.6), lw: 0.05 },
  { k: 'shape', pts: ell(0.28, -0.2, 0.25, 0.22, 10, rng(64), 0.1), fill: shadeCss(c, 0.9), line: shadeCss(c, 0.6), lw: 0.05 },
  { k: 'dot', c: [-0.38, 0.2], r: 0.09, color: '#ffffff' }, { k: 'dot', c: [0.38, 0.2], r: 0.09, color: '#ffffff' },
  { k: 'line', pts: [[0, 0.36], [0, -0.38]], color: '#2b2b3a', lw: 0.09 },
  { k: 'line', pts: [[0, 0.34], [-0.18, 0.62]], color: '#2b2b3a', lw: 0.04 }, { k: 'line', pts: [[0, 0.34], [0.18, 0.62]], color: '#2b2b3a', lw: 0.04 },
];
const BFLY_RECT = [-0.85, 0.85, -0.6, 0.8];
const flowerD = (c, seed) => { const r = rng(seed); return [
  { k: 'line', pts: [[0, 0], [0.08, 0.9], [-0.04, 1.7]], color: '#3aa040', lw: 0.1 },
  { k: 'shape', pts: [[0.05, 0.7], [0.55, 0.95], [0.35, 0.6]], fill: '#4fc45a', line: '#2a8a30', lw: 0.04 },
  ...Array.from({ length: 6 }, (_, i) => { const a = i / 6 * Math.PI * 2 + r(); return { k: 'shape', pts: ell(Math.cos(a) * 0.32, 1.9 + Math.sin(a) * 0.32, 0.22, 0.22, 10, r, 0.15), fill: c, line: shadeCss(c, 0.65), lw: 0.04 }; }),
  { k: 'dot', c: [0, 1.9], r: 0.2, color: '#ffd34d' },
]; };
const FLOWER_RECT = [-0.85, 0.85, -0.1, 2.6];
const KITE = [
  { k: 'line', pts: wave(0, -1.0, 0.3, -3.6, 0.25, 2), color: '#2b2b3a', lw: 0.05 },
  ...[-1.7, -2.5, -3.2].map((y) => ({ k: 'shape', pts: [[-0.2, y + 0.12], [0.2, y - 0.12], [0.2, y + 0.12], [-0.2, y - 0.12]], fill: '#ffd34d', line: '#c89a10', lw: 0.03, smooth: false })),
  { k: 'shape', pts: [[0, 1.0], [0.65, 0], [0, -1.0], [-0.65, 0]], fill: '#ff5c8a', line: '#b02a5a', lw: 0.08, smooth: false },
  { k: 'line', pts: [[0, 1.0], [0, -1.0]], color: '#b02a5a', lw: 0.05, smooth: false }, { k: 'line', pts: [[-0.65, 0], [0.65, 0]], color: '#b02a5a', lw: 0.05, smooth: false },
];
const KITE_RECT = [-0.9, 0.9, -3.8, 1.2];
// Tyler's rocket skateboard (markers) and its flame
const BOARD = [
  tri([[-4.2, 0.75], [-4.65, 1.08], [-3.75, 0.75]], '#ffffff', '#3a1010', 0.06), tri([[-4.2, 0.35], [-4.65, 0.02], [-3.75, 0.35]], '#ffffff', '#3a1010', 0.06),
  { k: 'shape', pts: [[-4.2, 0.35], [-2.4, 0.35], [-2.1, 0.55], [-2.4, 0.75], [-4.2, 0.75]], fill: '#e0453a', shade: '#a02a2a', line: '#3a1010', lw: 0.08, pro: true, smooth: false },
  { k: 'line', pts: [[-3.9, 0.55], [-2.6, 0.55]], color: '#ffffff', lw: 0.08, pro: true },
  { k: 'line', pts: [[-1.5, 0.32], [-1.5, 0.08]], color: '#9aa0aa', lw: 0.14, pro: true }, { k: 'line', pts: [[1.5, 0.32], [1.5, 0.08]], color: '#9aa0aa', lw: 0.14, pro: true },
  { k: 'dot', c: [-1.5, 0.02], r: 0.32, color: '#1a1a1a', pro: true }, { k: 'dot', c: [1.5, 0.02], r: 0.32, color: '#1a1a1a', pro: true },
  { k: 'dot', c: [-1.5, 0.02], r: 0.12, color: '#c8ccd2', pro: true }, { k: 'dot', c: [1.5, 0.02], r: 0.12, color: '#c8ccd2', pro: true },
  { k: 'shape', pts: [[-2.4, 0.45], [-2.25, 0.82], [2.2, 0.82], [2.5, 0.45], [2.2, 0.3], [-2.2, 0.3]], fill: '#8e44ad', shade: '#5e2a7a', line: '#2b1a3a', lw: 0.1, pro: true },
  { k: 'shape', pts: [[-1.2, 0.42], [-0.5, 0.72], [-0.2, 0.47], [0.3, 0.74], [0.7, 0.47], [1.2, 0.66], [1.5, 0.4]], fill: '#ffd34d', shade: '#ff8a1e', pro: true, smooth: false },
];
const BOARD_RECT = [-4.9, 2.8, -0.45, 1.25];
const FLAME = [
  { k: 'shape', pts: [[-4.2, 0.38], [-5.4, 0.15], [-6.7, 0.55], [-5.4, 0.95], [-4.2, 0.72]], fill: '#ff7a1e', shade: '#ff4a1a', pro: true },
  { k: 'shape', pts: [[-4.2, 0.46], [-5.1, 0.4], [-5.9, 0.55], [-5.1, 0.7], [-4.2, 0.64]], fill: '#fff1a0', pro: true },
];
const FLAME_RECT = [-7.0, -4.0, -0.05, 1.15];
// the cages
const CAGE1 = [
  { k: 'line', pts: [[-7.5, 0.2], [7.5, 0.2], [7.5, 14.5], [-7.5, 14.5], [-7.5, 0.2]], color: '#6a6e78', lw: 0.34, smooth: false, jit: 0.25 },
  ...[-5.6, -3.7, -1.9, 0, 1.9, 3.7, 5.6].map((x) => ({ k: 'line', pts: [[x, 0.2], [x + 0.1, 7.2], [x - 0.05, 14.5]], color: '#6a6e78', lw: 0.26, jit: 0.25 })),
  { k: 'line', pts: [[-7.5, 7.2], [7.5, 7.3]], color: '#6a6e78', lw: 0.26, jit: 0.25 },
];
const CAGE1_RECT = [-8.2, 8.2, -0.4, 15.2];
const CAGE2 = [
  ...[-8.4, -6.8, -5.2, -3.6, -2, -0.4, 1.2, 2.8, 4.4, 6.0, 7.6].map((x) => ({ k: 'line', pts: [[x + 0.4, 0.3], [x + 0.4, 18.2]], color: '#1a1a1a', lw: 0.38, pro: true, smooth: false })),
  { k: 'line', pts: [[-9.4, 0.3], [9.4, 0.3], [9.4, 18.2], [-9.4, 18.2], [-9.4, 0.3]], color: '#1a1a1a', lw: 0.6, pro: true, smooth: false },
  { k: 'line', pts: [[-9.4, 6.2], [9.4, 6.2]], color: '#1a1a1a', lw: 0.4, pro: true, smooth: false }, { k: 'line', pts: [[-9.4, 12.2], [9.4, 12.2]], color: '#1a1a1a', lw: 0.4, pro: true, smooth: false },
  { k: 'line', pts: [[-0.45, 8.4], [-0.45, 9.3], [0, 9.8], [0.45, 9.3], [0.45, 8.4]], color: '#8a8e98', lw: 0.22, pro: true },
  { k: 'shape', pts: [[-0.8, 8.5], [0.8, 8.5], [0.8, 7.2], [-0.8, 7.2]], fill: '#ffd34d', shade: '#e0a010', line: '#1a1a1a', lw: 0.12, pro: true, smooth: false },
  { k: 'dot', c: [0, 7.85], r: 0.16, color: '#1a1a1a', pro: true },
  { k: 'text', x: 7.4, y: 1.3, text: 'TYLER', size: 0.9, color: '#1a1a1a', pro: true },
];
const CAGE2_RECT = [-10.1, 10.1, -0.4, 18.9];
// the drawing of me: noodle arms, giant head, a crown that says BEST BROTHER
const SK = '#f6c9a0', SKL = '#c07a4a';
const ME_D = {
  body: [
    { k: 'line', pts: [[-0.35, 1.4], [-0.45, 0.15]], color: '#2f3550', lw: 0.17 }, { k: 'line', pts: [[0.35, 1.4], [0.45, 0.15]], color: '#2f3550', lw: 0.17 },
    { k: 'shape', pts: ell(-0.58, 0.12, 0.3, 0.14, 10), fill: '#e0453a', line: '#9a2020', lw: 0.04 }, { k: 'shape', pts: ell(0.58, 0.12, 0.3, 0.14, 10), fill: '#e0453a', line: '#9a2020', lw: 0.04 },
    { k: 'shape', pts: [[-0.62, 2.45], [0.62, 2.45], [0.66, 1.3], [-0.64, 1.3]], fill: '#2f8fd6', line: '#1a5a9a', lw: 0.08, smooth: false },
    { k: 'shape', pts: ell(0, 3.6, 1.38, 1.32, 18, rng(71), 0.08), fill: SK, line: SKL, lw: 0.11 },
    { k: 'shape', pts: [[-1.3, 4.0], [-1.05, 4.75], [-0.72, 4.25], [-0.36, 5.0], [0, 4.35], [0.36, 5.0], [0.72, 4.25], [1.05, 4.75], [1.3, 4.0], [0.6, 4.6], [-0.6, 4.6]], fill: '#6a3a1a', line: '#4a2410', lw: 0.08, smooth: false },
    { k: 'shape', pts: [[-1.38, 4.62], [1.38, 4.62], [1.42, 5.55], [0.95, 5.18], [0.48, 5.88], [0, 5.25], [-0.48, 5.88], [-0.95, 5.18], [-1.42, 5.55]], fill: '#ffd34d', line: '#c89a10', lw: 0.08, smooth: false },
    { k: 'dot', c: [0.48, 5.78], r: 0.11, color: '#e0453a' }, { k: 'dot', c: [-0.48, 5.78], r: 0.11, color: '#2f8fd6' }, { k: 'dot', c: [0, 5.18], r: 0.1, color: '#3ecf8e' },
    { k: 'text', x: 0, y: 4.9, text: 'BEST BROTHER', size: 0.27, color: '#e0453a' },
    { k: 'dot', c: [-0.46, 3.72], r: 0.17, color: '#1a1a1a' }, { k: 'dot', c: [0.46, 3.72], r: 0.17, color: '#1a1a1a' },
    { k: 'dot', c: [-0.4, 3.8], r: 0.05, color: '#ffffff' }, { k: 'dot', c: [0.52, 3.8], r: 0.05, color: '#ffffff' },
    { k: 'line', pts: [[-0.8, 3.08], [-0.35, 2.68], [0.35, 2.68], [0.8, 3.08]], color: '#a0303a', lw: 0.12 },
    { k: 'dot', c: [-0.92, 3.25], r: 0.2, color: '#ff8fa0' }, { k: 'dot', c: [0.92, 3.25], r: 0.2, color: '#ff8fa0' },
  ],
  arm: [
    { k: 'line', pts: wave(0.55, 2.2, 3.0, 2.05, 0.18, 1.5, 16), color: SKL, lw: 0.26 },
    { k: 'line', pts: wave(0.55, 2.2, 3.0, 2.05, 0.18, 1.5, 16), color: SK, lw: 0.16 },
    { k: 'dot', c: [3.05, 2.05], r: 0.2, color: SK },
  ],
};
ME_D.rects = { body: [-1.95, 1.95, -0.2, 6.25], arm: [0.25, 3.45, 1.55, 2.65] };
ME_D.all = [...ME_D.arm, ...ME_D.arm.map((o) => ({ ...o, pts: o.pts && o.pts.map(([x, y]) => [-x, y]), c: o.c && [-o.c[0], o.c[1]] })), ...ME_D.body];
ME_D.rect = [-3.5, 3.5, -0.2, 6.25];
function makeMeD() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const torso = paperPart(ME_D.body, ME_D.rects.body, [0, 0], { res: 640 });
  const armR = paperPart(ME_D.arm, ME_D.rects.arm, [0.55, 2.2], { z: 0.05, res: 320 });
  const armL = paperPart(ME_D.arm, ME_D.rects.arm, [0.55, 2.2], { z: 0.05, res: 320, seeds: [4, 5, 6] }); armL.scale.x = -1; armL.position.x = -0.55;
  body.add(torso, armR, armL);
  Object.assign(root, { body, torso, armR, armL, parts: [torso, armR, armL] });
  root.pose = ({ r = -1.1, l = -1.1, T = 0, wig = 0, bob = 0 } = {}) => { armR.rotation.z = r + Math.sin(T * 8) * wig; armL.rotation.z = l + Math.sin(T * 8 + 1) * wig; body.position.y = bob; };
  root.boil = (T) => root.parts.forEach((p, i) => p.boil(T, 6, i));
  root.pose();
  return root;
}

// ======================= props =======================
const crayonM = (c) => { const g = new THREE.Group();
  const b = new THREE.Mesh(geo('cray', () => new THREE.CylinderGeometry(0.16, 0.16, 1.6, 10)), mat(c, { roughness: 0.6 })); g.add(b);
  const l = new THREE.Mesh(geo('crayL', () => new THREE.CylinderGeometry(0.17, 0.17, 0.9, 10)), mat(0xfff8e6)); l.position.y = -0.1; g.add(l);
  const t = new THREE.Mesh(geo('crayT', () => new THREE.ConeGeometry(0.16, 0.4, 10)), mat(c, { roughness: 0.6 })); t.position.y = 1.0; g.add(t);
  return g; };
// a giant artist's pencil (yellow, pink eraser); the tip at +y
const pencilM = (s = 1) => { const g = new THREE.Group();
  const b = new THREE.Mesh(geo('pen', () => new THREE.CylinderGeometry(0.22, 0.22, 3.2, 6)), mat(0xffc531, { roughness: 0.5 })); g.add(b);
  const w = new THREE.Mesh(geo('penW', () => new THREE.ConeGeometry(0.22, 0.6, 6)), mat(0xf1d2a8)); w.position.y = 1.9; g.add(w);
  const t = new THREE.Mesh(geo('penT', () => new THREE.ConeGeometry(0.08, 0.22, 6)), mat(0x2b2b2b)); t.position.y = 2.1; g.add(t);
  const f = new THREE.Mesh(geo('penF', () => new THREE.CylinderGeometry(0.23, 0.23, 0.3, 10)), mat(0xc8ccd2, { metalness: 0.6, roughness: 0.3 })); f.position.y = -1.75; g.add(f);
  const e = new THREE.Mesh(geo('penE', () => new THREE.CylinderGeometry(0.22, 0.22, 0.4, 10)), mat(0xff8fa0)); e.position.y = -2.1; g.add(e);
  g.scale.setScalar(s); return g; };
function crayonBox(p, x, y, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g);
  box(g, 2.2, 1.0, 0.9, 0xffd34d, 0, 0.5, 0, { r: 0.05 }); box(g, 2.25, 0.3, 0.95, 0x2fae5a, 0, 0.75, 0, { r: 0.04 });
  [0xe0453a, 0x2f8fd6, 0x3ecf8e, 0xff8fc0, 0x8e44ad, 0xff9a2e].forEach((c, k) => { const cr = crayonM(c); cr.scale.setScalar(0.75); cr.position.set(-0.85 + k * 0.34, 1.2 + (k % 2) * 0.12, 0); g.add(cr); });
  return g;
}
// a little easel with a framed picture (faces +z)
function easel(p, x, z, ry, art, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(s); p.add(g);
  for (const sx of [-1, 1]) { const l = box(g, 0.25, 7.2, 0.25, 0x9a6a43, sx * 1.4, 3.4, 0.2, { r: 0.05 }); l.rotation.z = sx * 0.12; }
  const bl = box(g, 0.25, 7.2, 0.25, 0x9a6a43, 0, 3.3, -1.0, { r: 0.05 }); bl.rotation.x = -0.3;
  box(g, 3.6, 0.25, 0.6, 0x9a6a43, 0, 2.6, 0.35, { r: 0.05 });
  box(g, 4.0, 3.2, 0.2, 0x6a4a2a, 0, 4.4, 0.45, { r: 0.05 });
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.8), new THREE.MeshStandardMaterial({ map: art, roughness: 0.9, emissive: 0xffffff, emissiveMap: art, emissiveIntensity: 0.18 }));
  pic.position.set(0, 4.4, 0.56); g.add(pic);
  return g;
}
const artTex = (kind) => once('art' + kind, () => canvasTex(360, 280, (g, w, h) => {
  g.fillStyle = PAPERC; g.fillRect(0, 0, w, h);
  if (kind === 0) { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8fd0ff'); gr.addColorStop(1, '#e8f6ff'); g.fillStyle = gr; g.fillRect(16, 16, w - 32, h - 32); g.fillStyle = '#ffd34d'; g.beginPath(); g.arc(270, 80, 36, 0, 7); g.fill(); g.fillStyle = '#4fae45'; g.beginPath(); g.moveTo(16, 230); g.quadraticCurveTo(140, 140, 344, 220); g.lineTo(344, 264); g.lineTo(16, 264); g.fill(); }
  else if (kind === 1) { g.fillStyle = '#ffe8f0'; g.fillRect(16, 16, w - 32, h - 32); g.fillStyle = '#e0453a'; g.fillRect(120, 120, 120, 110); g.fillStyle = '#8a4a2a'; g.beginPath(); g.moveTo(100, 124); g.lineTo(180, 50); g.lineTo(260, 124); g.fill(); g.fillStyle = '#ffd34d'; g.fillRect(165, 175, 30, 55); }
  else if (kind === 2) { g.fillStyle = '#1a2a5a'; g.fillRect(16, 16, w - 32, h - 32); g.fillStyle = '#fff6d0'; g.beginPath(); g.arc(240, 90, 34, 0, 7); g.fill(); const r = rng(3); g.fillStyle = '#ffffff'; for (let k = 0; k < 30; k++) g.fillRect(20 + r() * 320, 20 + r() * 200, 3, 3); }
  else { g.fillStyle = '#fff1c4'; g.fillRect(16, 16, w - 32, h - 32); for (const [x, c] of [[90, '#ff5c8a'], [180, '#b68cf0'], [270, '#ff9a2e']]) { g.strokeStyle = '#3aa040'; g.lineWidth = 8; g.beginPath(); g.moveTo(x, 250); g.lineTo(x, 140); g.stroke(); g.fillStyle = c; for (let a = 0; a < 6; a++) { g.beginPath(); g.arc(x + Math.cos(a) * 28, 120 + Math.sin(a) * 28, 20, 0, 7); g.fill(); } g.fillStyle = '#ffd34d'; g.beginPath(); g.arc(x, 120, 16, 0, 7); g.fill(); } }
  g.strokeStyle = '#d8c8a0'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
}));
// Tyler's giant canvas on an easel, and the stepladder; the canvas faces +z, the T-rex's feet at y 1
function bigCanvas(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const paper = new THREE.MeshStandardMaterial({ color: PAPERC, roughness: 0.92, emissive: PAPERC, emissiveIntensity: 0.3 });
  const b = box(g, 30, 23, 0.5, 0, -0.8, 11.8, 0, { r: 0.05, material: paper });
  for (const [w, h, bx, by] of [[30.8, 0.6, -0.8, 23.5], [30.8, 0.6, -0.8, 0.1], [0.6, 24, -16.1, 11.8], [0.6, 24, 14.5, 11.8]]) box(g, w, h, 0.9, 0x8a5a3a, bx, by, 0.05, { r: 0.08 });
  box(g, 30, 23, 0.3, 0xb08060, -0.8, 11.8, -0.45, { r: 0.05, material: new THREE.MeshStandardMaterial({ map: K.woodTex(), roughness: 0.8 }) });
  for (const sx of [-1, 1]) { const l = box(g, 0.7, 27, 0.7, 0x8a5a3a, -0.8 + sx * 10, 12.5, -0.9, { r: 0.1 }); l.rotation.x = -0.06; }
  const bl = box(g, 0.7, 27, 0.7, 0x8a5a3a, -0.8, 12.0, -5.0, { r: 0.1 }); bl.rotation.x = -0.3;
  return g;
}
function ladder(p, x, z, ry = 0, H = 9) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = box(g, 0.3, H + 0.6, 0.3, 0xc8ccd2, sx * 1.3, H / 2, sz * 1.2, { r: 0.05, matOpts: { metalness: 0.5, roughness: 0.4 } }); l.rotation.x = -sz * 0.13; }
  for (let k = 1; k <= 4; k++) box(g, 2.8, 0.2, 0.7, 0xe0453a, 0, k * H / 4.6, 1.2 - k * 0.3 + 0.05, { r: 0.04 });
  box(g, 3.0, 0.35, 2.0, 0xe0453a, 0, H, 0, { r: 0.06 });
  return g;
}
// the cotton candy cart (faces +z); clouds of pink and blue on sticks on top
function candyCart(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  box(g, 6, 3.2, 3.4, 0xffffff, 0, 2.4, 0, { r: 0.15 });
  box(g, 6.1, 0.9, 3.5, 0xff8fc0, 0, 3.6, 0, { r: 0.12 });
  for (const sx of [-1, 1]) { const w = new THREE.Mesh(geo('cwheel', () => new THREE.CylinderGeometry(0.9, 0.9, 0.4, 16)), mat(0x2f8fd6)); w.rotation.x = Math.PI / 2; w.position.set(sx * 2.0, 0.9, 1.75); g.add(w); const w2 = w.clone(); w2.position.z = -1.75; g.add(w2); }
  for (const sx of [-1, 1]) box(g, 0.2, 5.2, 0.2, 0xffffff, sx * 2.8, 6.6, 0, { r: 0.04 });
  for (let k = 0; k < 6; k++) box(g, 1.1, 0.3, 4.2, k % 2 ? 0xffffff : 0xff8fc0, -2.75 + k * 1.1, 9.3, 0, { r: 0.05 });
  K.signBoard(g, 'COTTON CANDY', 0, 2.4, 1.75, 5.6, 1.3, { bg: '#ff8fc0', fg: '#ffffff', border: '#ffffff' });
  g.puffs = [];
  const cl = [0xffb3d9, 0x9fd8ff, 0xffb3d9, 0xffd0ea, 0x9fd8ff];
  for (let k = 0; k < 5; k++) {
    const c = new THREE.Group(); c.position.set(-2.0 + k * 1.0, 4.2, 0.6 - (k % 2) * 1.0); g.add(c);
    const st = new THREE.Mesh(geo('cstick', () => new THREE.CylinderGeometry(0.06, 0.06, 1.6, 6)), mat(0xffffff)); st.position.y = 0.8; c.add(st);
    const r = rng(k + 5);
    for (let j = 0; j < 5; j++) { const s = new THREE.Mesh(geo('cpuff', () => new THREE.SphereGeometry(0.55, 12, 9)), mat(cl[k], { roughness: 1 })); s.position.set((r() - 0.5) * 0.7, 2.0 + r() * 0.7, (r() - 0.5) * 0.7); s.scale.setScalar(0.8 + r() * 0.5); c.add(s); }
    g.puffs.push(c);
  }
  return g;
}
// the bouncy castle (faces +z): g.pop(k) lets the air out
function bouncy(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const body = new THREE.Group(); g.add(body); g.body = body;
  const C = [0xe0453a, 0xffd34d, 0x2f8fd6, 0x3ecf8e];
  box(body, 13, 2.2, 13, 0x2f8fd6, 0, 1.1, 0, { r: 0.9 });
  box(body, 11, 0.6, 11, 0xffd34d, 0, 2.3, 0, { r: 0.3 });
  for (const [w, d, bx, bz, c] of [[13, 1.4, 0, -6, 0xe0453a], [1.4, 13, -6, 0, 0xe0453a], [1.4, 13, 6, 0, 0xe0453a], [4.0, 1.4, -4.5, 6, 0xe0453a], [4.0, 1.4, 4.5, 6, 0xe0453a]]) box(body, w, 5.0, d, c, bx, 4.6, bz, { r: 0.6 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const t = new THREE.Mesh(geo('ctow', () => new THREE.CylinderGeometry(1.2, 1.3, 8.5, 14)), mat(C[(sx + 1 + sz + 1) / 2 | 0], { roughness: 0.5 })); t.position.set(sx * 6, 4.25, sz * 6); t.castShadow = true; body.add(t);
    const cn = new THREE.Mesh(geo('ccone', () => new THREE.ConeGeometry(1.5, 2.6, 14)), mat(0xffd34d, { roughness: 0.5 })); cn.position.set(sx * 6, 9.8, sz * 6); cn.castShadow = true; body.add(cn);
  }
  const arch = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.7, 10, 20, Math.PI), mat(0x3ecf8e, { roughness: 0.5 })); arch.position.set(0, 4.6, 6); body.add(arch);
  g.pop = (k, T = 0) => {
    const w = k > 0 && k < 1 ? Math.sin(T * 30) * 0.06 * (1 - k) : 0;
    body.scale.set(1 + 0.18 * k + w, Math.max(0.12, 1 - 0.88 * k), 1 + 0.18 * k - w);
  };
  return g;
}
// a sheet of paper lying on the ground (a plain plane, the same paper colour as the drawings' rims)
function paperSheet(w, d) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ color: PAPERC, roughness: 0.92, emissive: PAPERC, emissiveIntensity: 0.3 }));
  m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m;
}
// a drawing that lies flat on its paper until it peels up: hinge (on the ground at the drawing's y=0 line) > root
function onPaper(p, root, { flip = false, s = 1, rect }) {
  const hinge = new THREE.Group(); p.add(hinge); hinge.add(root);
  root.scale.set(flip ? -s : s, s, s);
  const [x0, x1, y0, y1] = rect, mx = 0.6, w = (x1 - x0) * s + mx * 2, d = (y1 - y0) * s + mx * 2;
  const cx = ((x0 + x1) / 2) * s * (flip ? -1 : 1);
  const sheet = paperSheet(w, d); sheet.position.set(cx, 0.03, -((y0 + y1) / 2) * s); p.add(sheet);
  const cover = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), sheet.material); cover.rotation.x = -Math.PI / 2; cover.visible = false; p.add(cover);
  const obj = { hinge, root, sheet, cover, s, flip, w, d, cx, cz: -((y0 + y1) / 2) * s, x: 0, z: 0 };
  obj.place = (x, z, ry = 0) => {
    obj.x = x; obj.z = z; hinge.position.set(x, 0.05, z); hinge.rotation.set(-Math.PI / 2, 0, 0); hinge.rotation.order = 'YXZ'; hinge.rotation.y = ry;
    sheet.position.set(x + obj.cx, 0.03, z + obj.cz); cover.position.set(x, 0.07, z);
  };
  // peel 0 = flat on the paper, 1 = standing; lift raises it off the floor
  obj.peel = (k, lift = 0) => {
    hinge.rotation.x = lerp(-Math.PI / 2, 0, k); hinge.position.y = 0.05 + lift;
    root.scale.z = s * lerp(0.03, 1, smoothK(k));
    root.parts && root.parts.forEach((q) => (q.mesh.castShadow = k > 0.2));
  };
  // reveal: how much of the drawing is drawn so far (from its feet up); the rest is hidden under plain paper
  obj.reveal = (k) => {
    if (k >= 1) { cover.visible = false; return; }
    cover.visible = true; const dd = d * (1 - k);
    cover.scale.set(w + 0.02, dd + 0.02, 1); cover.position.set(obj.x + obj.cx, 0.08, obj.z + obj.cz - d / 2 + dd / 2 - 0.01 + (d - dd) * 0);
    cover.position.z = obj.z + obj.cz - d / 2 + dd / 2;
  };
  obj.show = (v) => { hinge.visible = v; sheet.visible = v; if (!v) cover.visible = false; };
  return obj;
}
const smoothK = (k) => k * k * (3 - 2 * k);
// the pool of sheets of paper that flutter down at sunset (each shows one little drawing)
function flutters(scene, texs, cap = 40) {
  const pool = [];
  for (let i = 0; i < cap; i++) {
    const t = texs[i % texs.length];
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5 * (t.image.height / t.image.width)), new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.9, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.25 }));
    m.castShadow = true; m.visible = false; m.rotation.order = 'YXZ'; scene.add(m); pool.push(m);
  }
  let n = 0;
  const f = (p, T, t0, { cnt = 10, spread = 6, up = 3, fall = 1.6, size = 1, floor = 0.06, seed = 1, sway = 1.2 } = {}) => {
    const a = T - t0; if (a < 0) return;
    const r = rng(seed);
    for (let k = 0; k < cnt && n < cap; k++) {
      const ox = (r() - 0.5) * spread * 2, oz = (r() - 0.5) * spread, h0 = p[1] + r() * up, ph = r() * 6.3, om = 2.2 + r() * 1.4, del = r() * 0.25;
      const b = Math.max(0, a - del), y = h0 - fall * b + Math.sin(b * om * 2 + ph) * 0.15;
      const m = pool[n++]; m.visible = a > del;
      const land = y <= floor;
      m.position.set(p[0] + ox + Math.sin(b * om + ph) * sway * (land ? 0 : 1), land ? floor + k * 0.002 : y, p[2] + oz + Math.cos(b * om * 0.7 + ph) * sway * 0.4);
      m.rotation.set(land ? -Math.PI / 2 : -Math.PI / 2 + Math.sin(b * om + ph) * 0.7, r() * 6.3, land ? 0 : Math.cos(b * om + ph) * 0.5);
      m.scale.setScalar(size * (0.8 + r() * 0.5) * Math.min(1, b * 6 + 0.2));
    }
  };
  f.clear = () => { n = 0; for (const m of pool) m.visible = false; };
  return f;
}

// ======================= TOWN + THE ART FAIR =======================
const plazaTex = () => once('plaza', () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#eadfc6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8caa8'; g.lineWidth = 4;
  for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(0, k * 64); g.lineTo(w, k * 64); g.stroke(); for (let j = 0; j <= 4; j++) { g.beginPath(); g.moveTo(j * 64 + (k % 2) * 32, k * 64); g.lineTo(j * 64 + (k % 2) * 32, k * 64 + 64); g.stroke(); } }
  const r = rng(4); g.fillStyle = 'rgba(160,140,100,0.12)'; for (let k = 0; k < 300; k++) g.fillRect(r() * w, r() * h, 2, 2);
}, { repeat: [30, 12] }));
function lightsDay(scene, S) {
  const before = new Set(scene.children);
  Object.assign(S, K.daylight(scene, { shadow: 70 }));
  S.clouds = scene.children.filter((o) => o.isSprite && !before.has(o));
  S._hemi0 = S.hemi.intensity;
  const U = S.sky.material.uniforms, top0 = U.top.value.clone(), bot0 = U.bottom.value.clone(), fog0 = scene.fog.color.clone();
  const sun0 = S.sun.color.clone(), sunI = S.sun.intensity, hs0 = S.hemi.color.clone(), hg0 = S.hemi.groundColor.clone();
  const TOP = new THREE.Color(0x3a3a8a), BOT = new THREE.Color(0xff8a3a), FOG = new THREE.Color(0xffa870), SUN = new THREE.Color(0xff9450),
    HS = new THREE.Color(0xffbf9a), HG = new THREE.Color(0x7a5a72), CL = new THREE.Color(0xffa880), W1 = new THREE.Color(1, 1, 1);
  const GOLD = new THREE.Color(0xffd68a);
  S.sunDisc = sprite(scene, glowSprite(), { additive: true });
  S.sk = 0;
  S.sunset = (k) => {
    k = clamp(k); S.sk = k;
    // gold first (k 0..0.4), then orange
    const g = clamp(k / 0.4), o = clamp((k - 0.25) / 0.75);
    U.top.value.copy(top0).lerp(TOP, o); U.bottom.value.copy(bot0).lerp(GOLD, g * (1 - o)).lerp(BOT, o);
    scene.fog.color.copy(fog0).lerp(GOLD, g * (1 - o)).lerp(FOG, o);
    S.sun.color.copy(sun0).lerp(GOLD, g * (1 - o)).lerp(SUN, o); S.sun.intensity = sunI * (1 - 0.3 * o);
    S.hemi.color.copy(hs0).lerp(HS, o); S.hemi.groundColor.copy(hg0).lerp(HG, o); S.hemi.intensity = S._hemi0 * (1 - 0.18 * o);
    for (const c of S.clouds) c.material.color.copy(W1).lerp(CL, o);
  };
  S.light = (x, z, k = 1) => {
    S.sunAt(x, z, k);
    if (S.sk > 0) { const o = S.sk; S.sun.position.set(x + lerp(55, 110, o) * k, lerp(95, 34, o) * k, z + lerp(75, 30, o) * k); }
  };
}
function street(scene, S) {
  K.roadX(scene, -200, 200, 0, { w: 14, walk: 5 });
  const r = rng(5);
  S.our = K.cottage(scene, { x: OUR[0], z: OUR[1], siding: 0xffe0b8, roof: 0x3a5a8a, door: 0xe0453a, shutter: 0xffffff, seed: 13, porch: true, fence: false });
  for (const [x, sd, rf, dr] of [[-32, 0xc8f0d0, 0x8a4a2a, 0x2f8fd6], [32, 0xffc8d8, 0xb5473a, 0x8e44ad], [64, 0xa8d8f0, 0x3a7a5a, 0xe0453a], [96, 0xe8d8f8, 0x6a4a9a, 0xffd34d], [-64, 0xfff1c4, 0x2f5d8a, 0x2f8fd6], [-96, 0xffc8d8, 0x8a4a2a, 0x2f8fd6]])
    K.cottage(scene, { x, z: -22, siding: sd, roof: rf, door: dr, shutter: 0xffffff, seed: x + 100, porch: x % 64 === 0 });
  for (const [x, sd, rf, dr] of [[-48, 0xc8f0d0, 0x3a7a5a, 0xe0453a], [-16, 0xfff1c4, 0x8e44ad, 0x2f8fd6], [16, 0xe8d8f8, 0x2f5d8a, 0xffd34d], [48, 0xffe0b8, 0xb5473a, 0x3ecf8e], [80, 0xffc8d8, 0x3a5a8a, 0x8e44ad]])
    K.cottage(scene, { x, z: 22, ry: Math.PI, siding: sd, roof: rf, door: dr, shutter: 0xffffff, seed: x + 300, porch: true });
  for (const x of [-10.5, -6.5, 6.5, 10.5]) K.bush(scene, x, -12.6, 1.0, 0x5dbb4f, x < 0 ? 0xff5c8a : 0xffd34d);
  for (const x of [-80, -40, 27, 50, 80, 110]) K.lampPost(scene, x, -8.8);
  for (const x of [-60, -20, 30, 70]) K.lampPost(scene, x, 8.8);
  for (const [x, z, s, k] of [[-48, -40, 1.4, 1], [-15, -44, 1.3, 2], [16, -42, 1.5, 3], [46, -40, 1.2, 4], [-46, 48, 1.4, 5], [16, 48, 1.3, 6], [-16, 50, 1.2, 7], [46, 50, 1.3, 8]]) K.leafyTree(scene, x, z, s, k);
  for (let k = 0; k < 70; k++) { const x = -260 + r() * 480, z = (r() - 0.5) * 800; if (Math.abs(z) < 70) continue; K.leafyTree(scene, x, z, 0.9 + r() * 0.7, Math.floor(r() * 9)); }
  K.car(scene, -50, 3.6, -Math.PI / 2, 0xe0453a);
  K.mailbox(scene, 7, -11.6, 0, 0x2f5d8a);
  // the paper flowers the neighbours' kids drew, in the front yards
  S.flowers = [];
  const fc = ['#ff5c8a', '#ffd34d', '#b68cf0', '#ff9a2e', '#6ac8ff', '#ff5c8a', '#3ecf8e', '#ffd34d', '#b68cf0', '#ff9a2e'];
  [[-14, -13.6], [-12.4, -14.2], [12.2, -13.8], [14.0, -14.4], [20, -14], [-20, -14.2], [26, -13.8], [-26, -14], [36, -14.0], [42, -14.2]].forEach(([x, z], k) => {
    const f = paperPart(flowerD(fc[k], 80 + k), FLOWER_RECT, [0, 0], { res: 256, seeds: [k + 1, k + 4, k + 7] }); f.position.set(x, 0, z); f.scale.setScalar(1.6 + (k % 3) * 0.25); scene.add(f); S.flowers.push(f);
  });
}
function fair(scene, S) {
  const [fx] = FAIR;
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(200, 84), new THREE.MeshStandardMaterial({ map: plazaTex(), roughness: 0.92 }));
  pl.rotation.x = -Math.PI / 2; pl.position.set(fx + 20, 0.02, -14); pl.receiveShadow = true; scene.add(pl);
  K.stage(scene, fx, -50, { W: 34, D: 12, back: 0x8e44ad, banner: 'TOWN ART FAIR', bannerBg: '#ffd34d', bannerFg: '#8e44ad' });
  S.fw = K.ferrisWheel(scene, fx + 52, -110, 0.9);
  for (const [x, z, ry, c, t, bg, fg] of [[248, -28, 0.5, 0xe0453a, 'FACE PAINT', '#ffd34d', '#c0303a'], [264, -40, 0.25, 0x2f8fd6, 'CRAYONS', '#ffffff', '#2f8fd6'],
    [336, -42, -0.1, 0x3ecf8e, 'SNACKS', '#ffffff', '#2a8a4a'], [388, -34, -0.45, 0xff6f91, 'PRIZES', '#ffd34d', '#c0303a'], [404, -14, -0.9, 0xffd34d, 'LEMONADE', '#ffffff', '#c0303a']])
    K.booth(scene, x, z, ry, { color: c, sign: t, signBg: bg, signFg: fg });
  const poles = [[256, -22], [282, -30], [318, -30], [346, -30], [376, -22]];
  for (const [x, z] of poles) box(scene, 0.5, 16, 0.5, 0xffffff, x, 8, z, { r: 0.08 });
  for (let k = 0; k < poles.length - 1; k++) K.bunting(scene, [poles[k][0], 15.6, poles[k][1]], [poles[k + 1][0], 15.6, poles[k + 1][1]], { n: 18, sag: 2.4 });
  const bc = [0xe0453a, 0xffd34d, 0x2f8fd6, 0x3ecf8e, 0xff6f91, 0xb68cf0];
  for (const [x, z] of [[252, -23], [270, -33], [342, -36], [384, -28]]) for (let k = 0; k < 3; k++) K.balloon(scene, x - 1 + k, 13 + (k % 2) * 1.4, z + 2.6, bc[(x + k) % 6], 0.8);
  // the art on easels: a row on each side
  for (const [x, z, ry, a] of [[236, -6, 0.6, 0], [242, -14, 0.5, 1], [244, 6, 0.8, 2], [386, -6, -0.6, 3], [392, 4, -0.8, 0], [380, -18, -0.4, 1], [254, 10, 0.4, 3]]) easel(scene, x, z, ry, artTex(a), 1.1);
  // Tyler's canvas and his ladder
  S.bigCanvas = bigCanvas(scene, CANVAS[0], CANVAS[1]);
  S.ladder = ladder(scene, LADDER[0], LADDER[1], 0, 9);
  // cotton candy; the bouncy castle; the mayor's car
  S.cart = candyCart(scene, CANDY[0], CANDY[1]);
  S.castle = bouncy(scene, CASTLE[0], CASTLE[1]);
  S.mcar = K.car(scene, MCAR[0], MCAR[1], Math.PI / 2, 0xffc531);
  K.signBoard(scene, 'MAYOR', MCAR[0] - 5.6, 2.2, MCAR[1] + 3.0, 3.6, 1.0, { bg: '#2a2a3a', fg: '#ffd34d', border: '#ffd34d' });
  box(scene, 0.2, 2.2, 0.2, 0x8a8a8a, MCAR[0] - 5.6, 1.1, MCAR[1] + 2.9, { r: 0.04 });
  // the kids' drawing corner: the long roll of paper (Ruby's) with the roll at the far end
  const roll = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 34, 18), mat(0xfffdf3, { roughness: 0.9 })); roll.rotation.z = Math.PI / 2; roll.position.set(RPAPER[0] - 5.0, 1.0, RPAPER[1] - 23.0); roll.castShadow = true; scene.add(roll);
  S.kidsCorner = K.signBoard(scene, 'KIDS DRAW HERE', RPAPER[0] + 16, 4.0, RPAPER[1] - 2.5, 5.6, 1.4, { bg: '#ff8fc0', fg: '#ffffff', border: '#ffffff' }, -0.5);
  box(scene, 0.25, 4.0, 0.25, 0x8a8a8a, RPAPER[0] + 16, 2.0, RPAPER[1] - 2.7, { r: 0.04 });
  S.crayonBoxF = crayonBox(scene, RPAPER[0] + 12.5, 0.02, RPAPER[1] + 2.0, -0.3);
  // trees round the fair
  const r = rng(9);
  for (let k = 0; k < 60; k++) { const x = fx + (r() - 0.5) * 300, z = -70 - r() * 160; if (Math.abs(x - fx - 52) < 30 && z > -140) continue; K.leafyTree(scene, x, z, 1.0 + r() * 0.8, Math.floor(r() * 9)); }
  for (let k = 0; k < 40; k++) { const x = fx + (r() - 0.5) * 320, z = 40 + r() * 140; K.leafyTree(scene, x, z, 0.9 + r() * 0.7, Math.floor(r() * 9)); }
  for (const [x, z] of [[225, -30], [222, 10], [416, 12], [414, -40]]) K.leafyTree(scene, x, z, 1.4, (x + z) & 7);
}
function townCast(scene, S) {
  cast(scene, S, [['me', ME], ['ruby', RUBY], ['tyler', TYLER], ['dad', DAD], ['mom', MOM], ['mayor', MAYOR], ['vendor', VENDOR],
    ...LITTLE.map((o, k) => ['k' + k, o]), ...ADULTS.map((o, k) => ['a' + k, o])]);
  S.kids = LITTLE.map((_, k) => S['k' + k]); S.adults = ADULTS.map((_, k) => S['a' + k]);
  S.pencilT = S.hold(S.tyler, pencilM(1), 'R', [0, -2.15, 0.35], [Math.PI / 2, 0, 0]);
  S.pencil2 = pencilM(0.74); scene.add(S.pencil2);
  S.crayonR = S.hold(S.ruby, crayonM(0xff5ca8), 'R', [0, -2.15, 0.3], [Math.PI / 2, 0, 0]); S.crayonR.scale.setScalar(1.7);
  S.crayon2 = crayonM(0xff5ca8); S.crayon2.scale.setScalar(0.88); scene.add(S.crayon2);
  S.markerA = S.hold(S.a1, crayonM(0x6a6e78), 'R', [0, -2.15, 0.3], [Math.PI / 2, 0, 0]); S.markerA.scale.setScalar(1.3);
  S.markerB = S.hold(S.a0, crayonM(0x6a6e78), 'R', [0, -2.15, 0.3], [Math.PI / 2, 0, 0]); S.markerB.scale.setScalar(1.3);
  S.sketch = S.hold(S.tyler, (() => { const g = new THREE.Group(); box(g, 1.8, 2.3, 0.12, 0x2b2b3a, 0, 0, 0, { r: 0.05 }); const p = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.1), new THREE.MeshStandardMaterial({ map: artTex(0), emissive: 0xffffff, emissiveMap: artTex(0), emissiveIntensity: 0.2 })); p.position.z = 0.07; g.add(p); return g; })(), 'L', [0.2, -2.0, 0.7], [-0.4, 0, 0]);
}
// the drawings in town
function drawingsTown(scene, S) {
  S.rex = makeTrex(); scene.add(S.rex);
  S.mommy = makeMommy();
  S.momP = onPaper(scene, S.mommy, { flip: true, s: MS, rect: MOMMY.rect }); S.momP.place(RPAPER[0], RPAPER[1]);
  S.cage1 = paperPart(CAGE1, CAGE1_RECT, [0, 0], { res: 1024 });
  S.cageP1 = onPaper(scene, S.cage1, { s: 1.5, rect: CAGE1_RECT });
  S.cage2 = paperPart(CAGE2, CAGE2_RECT, [0, 0], { res: 1024 });
  S.cageP2 = onPaper(scene, S.cage2, { s: 1.6, rect: CAGE2_RECT });
  S.rexSheet = sheetMesh(sheetTex(TREX.all, TREX.rect, { res: 1024, margin: 0.06 })); S.rexSheet.scale.setScalar(TS); scene.add(S.rexSheet);
  S.momSheet = sheetMesh(sheetTex(MOMMY.all, MOMMY.rect, { res: 1024, margin: 0.06 })); S.momSheet.scale.set(-MS, MS, MS); scene.add(S.momSheet);
  // the hook: butterflies, a kite; Tyler's rocket skateboard
  const bc = ['#ff5c8a', '#ffd34d', '#6ac8ff', '#b68cf0', '#ff9a2e', '#3ecf8e', '#ff5c8a', '#6ac8ff'];
  S.bflies = bc.map((c, k) => { const b = paperPart(butterfly(c), BFLY_RECT, [0, 0], { res: 384, seeds: [k + 2, k + 5, k + 9] }); scene.add(b); return b; });
  S.hookSheet = paperSheet(3.6, 2.8); scene.add(S.hookSheet);
  S.kite = paperPart(KITE, KITE_RECT, [0, 0], { res: 384 }); scene.add(S.kite);
  S.board = new THREE.Group(); scene.add(S.board);
  S.boardP = paperPart(BOARD, BOARD_RECT, [0, 0], { res: 768 }); S.board.add(S.boardP);
  S.flame = paperPart(FLAME, FLAME_RECT, [-4.2, 0.55], { res: 384, z: -0.02 }); S.board.add(S.flame);
  S.board.scale.setScalar(1.3);
  S.catT = paperPart(CAT, CAT_RECT, [0, 0], { res: 512 }); scene.add(S.catT);
  S.dogT = makeDog(); scene.add(S.dogT);
  S.birdT = paperPart(BIRD, BIRD_RECT, [0, 0], { res: 384 }); scene.add(S.birdT);
  S.drawn = [S.rex, S.mommy, S.cage1, S.cage2, ...S.bflies, S.kite, S.boardP, S.flame, ...S.flowers];
  S.boilAll = (T) => { S.rex.boil(T); S.mommy.boil(T); S.dogT.boil(T); for (const p of [S.cage1, S.cage2, ...S.bflies, S.kite, S.boardP, S.catT, S.birdT, ...S.flowers]) p.boil(T, 6); S.flame.boil(T, 14); };
}
function fxInto(scene, S, cap = 1) {
  S.puff = puffs(scene, 70); S.stars = starsFx(scene, 40); S.word = words(scene, 8); S.emo = emojis(scene, 24);
  S.burst = K.sparkle(scene, 0xfff1b0);
  S.glow = sprite(scene, glowSprite(), { additive: true });
  S.bits = debris(scene, (i) => { const m = new THREE.Mesh(geo('pbit', () => new THREE.PlaneGeometry(0.5, 0.4)), new THREE.MeshStandardMaterial({ color: PAPERC, side: THREE.DoubleSide, roughness: 0.9, emissive: PAPERC, emissiveIntensity: 0.2 })); return m; }, 40);
  S.candyBits = debris(scene, (i) => new THREE.Mesh(geo('cbit', () => new THREE.SphereGeometry(0.3, 8, 6)), mat([0xffb3d9, 0x9fd8ff][i % 2], { roughness: 1 })), 24);
  S.carBits = debris(scene, (i) => new THREE.Mesh(geo('carbit', () => new THREE.BoxGeometry(0.5, 0.2, 0.4)), mat([0xffc531, 0x23344d, 0xcfd3da][i % 3], { roughness: 0.4 })), 16);
  const thumbs = [sheetTex(butterfly('#ff5c8a'), BFLY_RECT, { res: 192 }), sheetTex(flowerD('#ffd34d', 3), FLOWER_RECT, { res: 192 }), sheetTex(KITE, KITE_RECT, { res: 192 }),
    sheetTex(CAT, CAT_RECT, { res: 192 }), sheetTex(DOG, DOG_RECT, { res: 192 }), sheetTex(butterfly('#6ac8ff'), BFLY_RECT, { res: 192 }), sheetTex(BIRD, BIRD_RECT, { res: 192 })];
  S.flutter = flutters(scene, thumbs, 46);
  S.fxClear = () => { S.puff.clear(); S.stars.clear(); S.word.clear(); S.emo.clear(); S.burst([0, 0, 0], 1, 0); S.bits.clear(); S.candyBits.clear(); S.carBits.clear(); S.flutter.clear(); S.glow.hide(); S.sunDisc && S.sunDisc.hide(); };
}
export function makeTown() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  lightsDay(scene, S);
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ map: K.grassTex(), roughness: 0.95 }));
  grass.rotation.x = -Math.PI / 2; grass.position.y = -0.03; grass.receiveShadow = true; scene.add(grass);
  street(scene, S);
  fair(scene, S);
  townCast(scene, S);
  drawingsTown(scene, S);
  fxInto(scene, S);
  // the T-rex in the canvas (k 0) or out of it, stomping along REXZ (k 1)
  S.rexAt = (x, y, z, { inCanvas = false, flip = false } = {}) => {
    const r = S.rex; r.visible = true; r.position.set(x, y, z); r.rotation.set(0, 0, 0);
    r.scale.set(flip ? -TS : TS, TS, inCanvas ? TS * 0.03 : TS);
    r.parts.forEach((q) => (q.mesh.castShadow = !inCanvas));
  };
  S.reset = () => {
    S.hideCast(); S.fxClear(); S.sunset(0);
    for (const o of [S.rex, S.rexSheet, S.momSheet, S.board, S.kite, S.hookSheet, S.pencil2, S.crayon2, S.catT, S.dogT, S.birdT, ...S.bflies]) { o.visible = false; o.rotation.set(0, 0, 0); }
    S.rex.pose(); S.mommy.pose({ arms: 0 }); S.mommy.armN.scale.set(1, 1, 1); S.mommy.armF.scale.set(1, 1, 1); S.mommy.body.rotation.set(0, 0, 0);
    for (const o of [S.momP, S.cageP1, S.cageP2]) { o.show(false); o.cover.visible = false; o.root.scale.setScalar(o.s); if (o.flip) o.root.scale.x = -o.s; }
    S.momP.place(RPAPER[0], RPAPER[1]); S.momP.peel(0); S.momP.show(true); S.momP.reveal(0);
    S.cart.puffs.forEach((p) => (p.visible = true));
    S.castle.pop(0); S.mcar.scale.set(1, 1, 1); S.mcar.position.set(MCAR[0], 0, MCAR[1]); S.mcar.rotation.set(0, Math.PI / 2, 0);
    S.fw.userData.update(0);
    for (const f of S.flowers) { f.visible = true; f.rotation.set(0, 0, 0); }
  };
  S.reset();
  return S;
}

// ======================= HOME (the kitchen by day, my bedroom at night) =======================
const fridgeArt = () => once('fart', () => sheetTex(DOG, DOG_RECT, { res: 384, margin: 0.1 }));
function artTable(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  box(g, 7.4, 0.3, 4.6, 0xffd34d, 0, ATABLE_H - 0.15, 0, { r: 0.1 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.4, ATABLE_H - 0.3, 0.4, 0x2f8fd6, sx * 3.3, (ATABLE_H - 0.3) / 2, sz * 1.9, { r: 0.08 });
  // a little stool (behind, at -z: Ruby sits facing +z)
  const st = new THREE.Group(); st.position.set(0, 0, -3.2); g.add(st);
  box(st, 2.0, 0.3, 2.0, 0xe0453a, 0, 1.0, 0, { r: 0.12 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(st, 0.25, 0.9, 0.25, 0xe0453a, sx * 0.75, 0.45, sz * 0.75, { r: 0.05 });
  return g;
}
function kitchen(scene, S) {
  const [cx, cz] = KIT, W = 36, D = 30, H = 15;
  const R = room4(scene, cx, cz, { W, D, H, wall: 0xfff1d6, floor: 'tile', floorColor: 0xfff8ee, win: [4, 8.4, 8, 5.6] });
  const g = R.g, bz = R.bz;
  box(g, 14, 3.3, 3.1, 0x7fc6c0, 7, 1.65, bz + 1.85, { r: 0.08 }); box(g, 14.4, 0.3, 3.5, 0xf4f4f0, 7, 3.45, bz + 1.95, { r: 0.05 });
  box(g, 7, 3.8, 1.6, 0x7fc6c0, 13.4, 10.4, bz + 1.1, { r: 0.08 }); box(g, 6, 3.8, 1.6, 0x7fc6c0, -4.5, 10.4, bz + 1.1, { r: 0.08 });
  // the fridge, covered with Ruby's drawings
  box(g, 4.4, 8.6, 3.6, 0xf6f6f6, -15.6, 4.3, bz + 2.0, { r: 0.2 });
  [[sheetTex(CAT, CAT_RECT, { res: 384, margin: 0.1 }), -16.3, 6.6, 0.1], [fridgeArt(), -14.8, 5.1, -0.08], [sheetTex(BIRD, BIRD_RECT, { res: 384, margin: 0.1 }), -16.0, 3.4, 0.06]].forEach(([t, x, y, rz]) => {
    const [a, b, c, d] = t.rect, w = 1.7, h = w * (d - c) / (b - a);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.15 }));
    m.position.set(cx + x, y, cz + bz + 3.85); m.rotation.z = rz; scene.add(m);
    box(scene, 0.35, 0.35, 0.2, [0xe0453a, 0x2f8fd6, 0xffd34d][Math.round(x) & 1 ? 0 : 1], cx + x, y + h / 2 - 0.1, cz + bz + 3.95, { r: 0.15 });
  });
  K.table(scene, cx + 8, cz + 3, { W: 9, D: 5.5, H: 3.4, color: 0x9a6a43, cloth: 0xffffff });
  for (const [x, z, ry] of [[cx + 6, cz + 7.3, Math.PI], [cx + 10, cz + 7.3, Math.PI], [cx + 13.4, cz + 3, -Math.PI / 2]]) K.chair(scene, x, z, ry, 0xc0703a);
  S.atable = artTable(scene, ATABLE[0], ATABLE[1]);
  S.ttop = new THREE.Group(); S.ttop.position.set(ATABLE[0], ATABLE_H, ATABLE[1]); scene.add(S.ttop);
  S.cbox = crayonBox(S.ttop, 2.4, 0, -0.9, 0.3);
  const r = rng(3);
  for (let k = 0; k < 7; k++) { const c = crayonM([0xe0453a, 0x2f8fd6, 0x3ecf8e, 0xff5ca8, 0x8e44ad, 0xff9a2e, 0xffd34d][k]); c.rotation.set(Math.PI / 2, 0, r() * 6.3); c.position.set(-2.8 + r() * 1.6, 0.17, -1.4 + r() * 2.6); c.scale.setScalar(0.9); S.ttop.add(c); }
  // two loose drawings on the table
  [[CAT, CAT_RECT, -3.0, 0.4, 0.3], [BIRD, BIRD_RECT, 2.8, 1.0, -0.25]].forEach(([o, rc, x, z, ry]) => { const t = sheetTex(o, rc, { res: 256, margin: 0.12 }); const m = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2 * (rc[3] - rc[2]) / (rc[1] - rc[0])), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })); m.rotation.set(-Math.PI / 2, 0, ry); m.position.set(x, 0.03, z); S.ttop.add(m); });
  K.rug(scene, cx - 6, cz + 3, 14, 10, 0x5fb8e8);
  K.frame(g, 10, 10.5, bz + 0.4, 4.0, 2.8, 0x8a5a3a, '#ff9cc0');
  S.kitLamp = new THREE.PointLight(0xffe0b0, 16, 34, 1.4); S.kitLamp.position.set(cx - 2, 12.5, cz + 2); scene.add(S.kitLamp);
}
const nightWall = () => once('nwall', () => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#bcd6f4'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.35)'; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 24, h);
}, { repeat: [4, 2] }));
function bedroom(scene, S) {
  const [cx, cz] = BED, W = 28, D = 22, H = 14;
  const R = room4(scene, cx, cz, { W, D, H, wallMat: new THREE.MeshStandardMaterial({ map: nightWall(), roughness: 0.9 }), floor: '#8fb8e8', win: [8.5, 8.2, 5.5, 4.6], sky: 'night' });
  const bz = R.bz;
  S.wallZ = cz + bz + 0.32;
  // the bed: the headboard against the back wall, the foot toward +z
  const bg = new THREE.Group(); bg.position.set(cx - 3, 0, cz + bz + 5.6); scene.add(bg); S.bed = bg;
  box(bg, 6.4, 1.4, 9, 0x8a5a3a, 0, 0.9, 0, { r: 0.1 });
  box(bg, 6.8, 4.4, 0.5, 0x8a5a3a, 0, 2.2, -4.6, { r: 0.12 });
  box(bg, 6.0, 1.0, 8.6, 0xffffff, 0, 2.1, 0, { r: 0.3 });
  S.blanket = box(bg, 6.2, 0.5, 5.4, 0x2f8fd6, 0, 2.7, 1.6, { r: 0.22, matOpts: { map: K.carpetTex('#2f8fd6') } });
  S.bPillow = box(bg, 3.8, 0.8, 2.0, 0xffffff, 0, 2.9, -3.1, { r: 0.35 });
  S.btop = new THREE.Group(); S.btop.position.set(cx - 3, BEDTOP + 0.3, cz + bz + 7.4); scene.add(S.btop);
  // the nightstand and its lamp
  box(scene, 3.0, 3.0, 2.6, 0xffd34d, cx + 2.6, 1.5, cz + bz + 2.0, { r: 0.1 });
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 1.4, 12), mat(0xffffff)); lampBase.position.set(cx + 2.6, 3.7, cz + bz + 2.0); scene.add(lampBase);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 1.1, 1.2, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0xfff1c4, emissive: 0xffc870, emissiveIntensity: 0.9, side: THREE.DoubleSide })); shade.position.set(cx + 2.6, 4.8, cz + bz + 2.0); scene.add(shade);
  S.lamp = new THREE.PointLight(0xffc880, 22, 28, 1.3); S.lamp.position.set(cx + 2.6, 5.4, cz + bz + 3.2); scene.add(S.lamp);
  K.shelf(scene, cx + 9.5, 7.0, cz + bz + 0.9, 5, 6, 3);
  K.rug(scene, cx, cz + 3, 10, 7, 0xffd34d);
  // the wall over the bed: Ruby's drawings, taped up (and a space in the middle)
  S.wallArt = [];
  [[CAT, CAT_RECT, -6.4, 9.6, 0.08], [DOG, DOG_RECT, 0.2, 10.4, -0.05], [BIRD, BIRD_RECT, -6.2, 6.6, -0.1], [butterfly('#ff5c8a'), BFLY_RECT, 0.6, 6.5, 0.07]].forEach(([o, rc, x, y, rz], k) => {
    const t = sheetTex(o, rc, { res: 384, margin: 0.12 }), w = k === 1 ? 2.9 : 2.2, h = w * (t.rect[3] - t.rect[2]) / (t.rect[1] - t.rect[0]);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.12, roughness: 0.9 }));
    m.position.set(cx + x, y, S.wallZ + 0.02 + k * 0.002); m.rotation.z = rz; scene.add(m); S.wallArt.push(m);
    const tp = box(scene, 0.8, 0.28, 0.04, 0xfff1a0, cx + x, y + h / 2 - 0.05, S.wallZ + 0.06, { r: 0.02, cast: false }); tp.rotation.z = rz + 0.2;
  });
  // the spot where the drawing of me goes: a sheet with tape
  S.meSheet = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 4.4), new THREE.MeshStandardMaterial({ color: PAPERC, roughness: 0.92, emissive: PAPERC, emissiveIntensity: 0.3 }));
  S.meSheet.position.set(cx - 3, 8.4, S.wallZ + 0.03); scene.add(S.meSheet);
  for (const sx of [-1, 1]) { const tp = box(scene, 0.9, 0.3, 0.04, 0xfff1a0, cx - 3 + sx * 1.3, 10.55, S.wallZ + 0.07, { r: 0.02, cast: false }); tp.rotation.z = sx * 0.4; }
  S.moonL = new THREE.PointLight(0x9ab8ff, 6, 30, 1.2); S.moonL.position.set(cx + 8, 9, cz + bz + 3); scene.add(S.moonL);
}
export function makeHome() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.background = new THREE.Color(0x2a2620);
  S.hemi = new THREE.HemisphereLight(0xfff4e0, 0x8a7a6a, 1.15); scene.add(S.hemi); S._hemi0 = S.hemi.intensity;
  S.sun = new THREE.DirectionalLight(0xfff0d6, 1.4); S.sun.position.set(30, 40, 60); S.sun.castShadow = true; S.sun.shadow.mapSize.set(2048, 2048);
  Object.assign(S.sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 200 }); scene.add(S.sun); scene.add(S.sun.target);
  S.light = (x, z, night = false) => {
    S.sun.position.set(x + 30, 40, z + 60); S.sun.target.position.set(x, 0, z);
    S.sun.intensity = night ? 0.35 : 1.4; S.sun.color.setHex(night ? 0x9ab8ff : 0xfff0d6);
    S.hemi.intensity = night ? 0.55 : S._hemi0; S.hemi.color.setHex(night ? 0xb8c8ff : 0xfff4e0);
  };
  kitchen(scene, S); bedroom(scene, S);
  cast(scene, S, [['me', ME], ['mePJ', ME_PJ], ['ruby', RUBY], ['rubyPJ', RUBY_PJ], ['dad', DAD], ['mom', MOM]]);
  S.mug = S.hold(S.dad, (() => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.3, 0.7, 14), mat(0xe0453a)); g.add(m); const h = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 6, 12), mat(0xe0453a)); h.position.x = 0.38; g.add(h); return g; })(), 'L', [0, -2.1, 0.3]);
  S.crayonR = S.hold(S.ruby, crayonM(0xff9a2e), 'R', [0, -2.15, 0.3], [Math.PI / 2, 0, 0]); S.crayonR.scale.setScalar(1.7);
  S.crayonP = S.hold(S.rubyPJ, crayonM(0xe0453a), 'R', [0, -2.15, 0.3], [Math.PI / 2, 0, 0]); S.crayonP.scale.setScalar(1.7);
  // the drawings at home
  S.cat = paperPart(CAT, CAT_RECT, [0, 0], { res: 768 });
  S.catP = onPaper(S.ttop, S.cat, { s: 0.62, rect: CAT_RECT }); S.catP.place(0.2, -0.6);
  S.catSheet = sheetMesh(sheetTex(CAT, CAT_RECT, { res: 1024, margin: 0.14 })); scene.add(S.catSheet);
  S.dog = makeDog(); scene.add(S.dog);
  S.bird = paperPart(BIRD, BIRD_RECT, [0, 0], { res: 512 }); scene.add(S.bird);
  S.meD = makeMeD();
  S.meP = onPaper(S.btop, S.meD, { s: 0.5, rect: ME_D.rect }); S.meP.place(0, 0);
  S.meSheetH = sheetMesh(sheetTex(ME_D.all, ME_D.rect, { res: 1024, margin: 0.1 })); scene.add(S.meSheetH);
  S.boilAll = (T) => { S.cat.boil(T, 6); S.dog.boil(T); S.bird.boil(T, 6); S.meD.boil(T); };
  S.puff = puffs(scene, 40); S.stars = starsFx(scene, 24); S.word = words(scene, 8); S.emo = emojis(scene, 16);
  S.glow = sprite(scene, glowSprite(), { additive: true });
  S.fxClear = () => { S.puff.clear(); S.stars.clear(); S.word.clear(); S.emo.clear(); S.glow.hide(); };
  S.reset = () => {
    S.hideCast(); S.fxClear();
    S.catP.place(0.2, -0.6); S.catP.peel(0); S.catP.show(true); S.cat.rotation.set(0, 0, 0); S.cat.position.set(0, 0, 0);
    for (const o of [S.catSheet, S.dog, S.bird, S.meSheetH]) { o.visible = false; o.rotation.set(0, 0, 0); }
    S.meP.place(0, 0); S.meP.peel(0); S.meP.show(false); S.meD.position.set(0, 0, 0); S.meD.rotation.set(0, 0, 0); S.meD.pose({ r: 0, l: 0 }); S.meD.body.rotation.set(0, 0, 0);
    S.meSheet.visible = true;
  };
  S.reset();
  return S;
}
