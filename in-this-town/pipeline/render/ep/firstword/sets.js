// Sets for "In This Town - Poppy's First Word" (Part 30).
// 'town':  our street (our house with Dad's driveway, the neighbours' house where the burp kid lives, the sidewalk where a
//          baby says BALL! and bounces away) and the park: a big green hill with a road down it, the ice cream truck parked
//          at the top, and the playground at the bottom (a gate, a sandbox, swings, a slide, a spring rider), birds.
//          S.frz(k) turns the whole world a frozen, faded blue except Sam, Poppy and the stroller.
// 'home':  our kitchen (the oven, Poppy's high chair), Sam's bedroom (the alarm-clock-free morning) and the bathroom (bath time).
// 'nursery': Poppy's room at night: the crib, the moon in the window, the night-light.
import * as THREE from 'three';
import { box, mat, rng, clamp, lerp, canvasTex, glowSprite, skyDome, stars, geo } from '/src/lib.js';
import { Character } from '/src/char.js';
import * as K from '/src/kit.js';

// ---------- looks ----------
export const SAM = { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0x5a3216, hairStyle: 'spiky', shirt: 0xff8a3d, pants: 0x2f5d8a, jeans: true,
  sneakers: 0xffffff, sole: 0xff8a3d, scale: 0.72 };
const SAM_PJ = { roblox: true, skin: 0xf3c9a2, hair: 0x5a3216, hairStyle: 'spiky', shirt: 0x8fc4ee, pants: 0x8fc4ee, buttons: 0xffffff,
  slippers: 0x2f5d8a, shoes: 0x2f5d8a, sole: 0x2f5d8a, scale: 0.72 };
export const POPPY = { roblox: true, skin: 0xf6d2b0, hair: 0xe8b850, hairStyle: 'buzz', hat: 'bow', hatColor: 0xff5c8a, shirt: 0xffb3d1, pants: 0xffb3d1,
  shoes: 0xffffff, sole: 0xffffff, scale: 0.34 };
const DAD = { roblox: true, tee: true, skin: 0xf0c8a0, hair: 0x3a2618, hairStyle: 'short', mustache: 0x3a2618, shirt: 0xe0453a, pants: 0x2a3a5a, jeans: true,
  sneakers: 0xffffff, sole: 0xe0453a, scale: 1.08 };
const MOM = { roblox: true, skin: 0xf3c9a2, hair: 0x8a4a22, hairStyle: 'long', shirt: 0xb68cf0, jacket: 0xffffff, pants: 0x3c3a5c, shoes: 0xffffff,
  sole: 0xb68cf0, scale: 0.98 };
const GRANDPA = { roblox: true, skin: 0xf0c8a0, hair: 0xf2f2f2, hairStyle: 'short', mustache: 0xf2f2f2, glasses: true, shirt: 0xffffff, jacket: 0x3f7ac8,
  pants: 0x3f7ac8, slippers: 0x8a5a3a, shoes: 0x8a5a3a, sole: 0x8a5a3a, scale: 0.98 };
const BURP = { roblox: true, tee: true, skin: 0xe3b48b, hair: 0x2a1a10, hairStyle: 'short', shirt: 0xffd34d, pants: 0x2a2f3a,
  jeans: true, sneakers: 0x3ecf8e, sole: 0xffffff, scale: 0.66 };
const BABY = { roblox: true, skin: 0xc68e62, hair: 0x1a1210, hairStyle: 'buzz', shirt: 0x8fc4ee, pants: 0x8fc4ee, shoes: 0xffffff, sole: 0xffffff, scale: 0.34 };
const BMOM = { roblox: true, skin: 0xc68e62, hair: 0x1a1210, hairStyle: 'bun', shirt: 0xffd34d, jacket: 0x3ecf8e, pants: 0x3c3a5c, shoes: 0xffffff,
  sole: 0x3ecf8e, scale: 0.96 };
const ICEMAN = { roblox: true, skin: 0xf6d2b0, hair: 0x6a4a2a, hairStyle: 'short', hat: 'paper', hatColor: 0xffffff, mustache: 0x6a4a2a, shirt: 0xffffff,
  apron: 0xff9cc0, pants: 0x6ac8ff, shoes: 0xffffff, sole: 0xff9cc0, belly: true, scale: 1.02 };
const LITTLE = [
  { roblox: true, tee: true, skin: 0x8a5a3a, hair: 0x15110e, hairStyle: 'curly', shirt: 0xe0453a, pants: 0x2a2f3a, sneakers: 0xffffff, sole: 0xe0453a, scale: 0.5 },
  { roblox: true, tee: true, skin: 0xf6d2b0, hair: 0xd8a040, hairStyle: 'pigtails', shirt: 0xb68cf0, pants: 0x3e3a5c, sneakers: 0xffffff, sole: 0xb68cf0, scale: 0.48 },
  { roblox: true, tee: true, skin: 0xe3b48b, hair: 0x2a1a10, hairStyle: 'spiky', shirt: 0x3ecf8e, pants: 0x2a2f3a, sneakers: 0x1a1a1a, sole: 0xffffff, scale: 0.5 },
  { roblox: true, tee: true, skin: 0xc68e62, hair: 0x1a1210, hairStyle: 'pigtails', hat: 'bow', hatColor: 0xffd34d, shirt: 0xffd34d, pants: 0x2f5d8a, sneakers: 0xffffff, sole: 0xffd34d, scale: 0.48 },
  { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0x7a3a1a, hairStyle: 'short', shirt: 0x2f8fd6, pants: 0x2a2f3a, sneakers: 0xffffff, sole: 0x2f8fd6, scale: 0.5 },
];
const PARENTS = [
  { roblox: true, skin: 0xe3b48b, hair: 0xd8692a, hairStyle: 'ponytail', shirt: 0xff6f91, pants: 0x3c3a5c, shoes: 0xffffff, sole: 0xff6f91, scale: 0.96 },
  { roblox: true, skin: 0x8a5a3a, hair: 0x15110e, hairStyle: 'short', beard: 0x15110e, shirt: 0x6ac8ff, pants: 0x2a3a5a, shoes: 0x1a1a1a, sole: 0x1a1a1a, scale: 1.02 },
];

// ---------- the layout ----------
export const OUR = [0, -22];               // our house (north side of the street, faces +z); the porch out to z -17, the fence at z -12.4
export const DRIVE = [15.5, -17];          // the family car, on the driveway right of the house (faces +z)
export const NEXT = [-32, -22];            // next door: the burp kid's house
export const BALLW = 60;                   // the sidewalk where the baby says BALL!
export const PK = [300, 0];                // the park: the road comes down the hill along x 300; the playground gate at z 4
export const GATE_Z = 4;
export const HILL_TOP = 18;
export const TRUCK_TOP = -64;              // where the truck is parked (its centre), at the top of the hill
export const SAND = [300, 9.5];            // the sandbox, right behind the gate
export const SWING = [289, 17];
export const SLIDE = [311, 15];
export const SPRING = [293.5, 8.5];
export const SAMSPOT = [287, 2.0];         // Sam and Poppy (the stroller), by the playground fence, left of the gate
// home
export const KIT = [0, 0];                 // the kitchen: x -18..18, z -15..15; the oven at the back wall (x 6); the high chair at (-3, -1)
export const HCHAIR = [-9, 3.0];
export const HC_SEAT = 3.6;
export const BED = [100, 0];               // Sam's bedroom; the bed against the back wall
export const BATH = [200, 0];              // the bathroom; the tub along the back wall
export const TUB = [200, -6.2];
export const NURS = [0, 0];                // (the 'nursery' set) the crib at the back wall
export const CRIB = [0, -6.6];
export const CRIB_TOP = 2.2;

// the hill: flat at the playground, rising to the top (z -70)
export const hillH = (z) => { const u = clamp((-10 - z) / 60); return HILL_TOP * u * u * (3 - 2 * u); };
export const hillSlope = (z) => { const u = clamp((-10 - z) / 60); return u <= 0 || u >= 1 ? 0 : -HILL_TOP * 6 * u * (1 - u) / 60; };

// ---------- shared fx ----------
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
  const STY = { 'BALL!': ['#ffd34d', '#2f8fd6'], 'BOING!': ['#ffffff', '#2f8fd6'], 'CAR!': ['#ffffff', '#e0453a'], 'HOT!': ['#ffd34d', '#e0453a'],
    'GOOD MORNING!': ['#ffd34d', '#c0303a'], 'BUUURP!': ['#b8f07a', '#3a7a2a'], 'STRONG!': ['#ffffff', '#e0453a'], 'FLY!': ['#ffffff', '#2f8fd6'],
    'MONEY!': ['#b8f07a', '#2a6a3a'], 'PFFFBT!': ['#ffffff', '#ff5c8a'], 'SNAP!': ['#ffffff', '#2b2b3a'], 'NO!': ['#ffffff', '#2f6ad6'], 'NO.': ['#ffffff', '#2f6ad6'],
    'CLONK!': ['#ffffff', '#6a4a2a'], 'POOF!': ['#ffffff', '#8e44ad'], 'I GOT IT!': ['#ffd34d', '#e0453a'], 'HEE HEE!': ['#ffd34d', '#ff5c8a'],
    'SAM.': ['#ffffff', '#ff5c8a'], 'AAAH!': ['#ffffff', '#c0303a'], 'COME BACK!': ['#ffffff', '#c0303a'], 'WHOA!': ['#ffd34d', '#2b3a67'] };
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
// the freeze: every material in the scene (but the ones we keep) fades to a cold, pale blue-gray
function freezer(S, keep, chars = []) {
  const keepSet = new Set(), swap = new Map();
  const cl = (m) => { if (!swap.has(m)) swap.set(m, m.clone()); return swap.get(m); };
  for (const o of keep) o.traverse((q) => keepSet.add(q));
  for (const q of keepSet) if (q.isMesh && q.material) q.material = Array.isArray(q.material) ? q.material.map(cl) : cl(q.material);
  for (const c of chars) if (swap.has(c.faceMat)) c.faceMat = swap.get(c.faceMat);
  let mats = null;
  // materials are shared between sets (mat() caches them), so the ones we tint become this scene's own copies first
  const priv = new Map();
  const own = (m) => { if (!m || !m.color || m.blending === THREE.AdditiveBlending) return m; if (!priv.has(m)) priv.set(m, m.clone()); return priv.get(m); };
  const collect = () => {
    mats = new Map();
    S.scene.traverse((o) => {
      if (keepSet.has(o) || !(o.isMesh || o.isInstancedMesh)) return;
      o.material = Array.isArray(o.material) ? o.material.map(own) : own(o.material);
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        if (!m || !m.color || mats.has(m) || m.blending === THREE.AdditiveBlending) continue;
        mats.set(m, { c: m.color.clone(), e: m.emissive ? m.emissive.clone() : null, ei: m.emissiveIntensity });
      }
    });
    for (const c of Object.values(S.chars)) if (priv.has(c.faceMat)) c.faceMat = priv.get(c.faceMat);
  };
  let last = 0;
  S.frz = (k) => {
    k = clamp(k);
    if (!mats) collect();
    if (Math.abs(k - last) < 1e-4) return;
    last = k;
    for (const [m, o] of mats) {
      const c = o.c, l = c.r * 0.3 + c.g * 0.59 + c.b * 0.11;
      m.color.setRGB(lerp(c.r, l * 0.62 + 0.1, k), lerp(c.g, l * 0.7 + 0.13, k), lerp(c.b, l * 0.78 + 0.24, k));
      if (o.e && m.emissiveIntensity !== undefined) m.emissiveIntensity = o.ei * (1 - 0.6 * k);
    }
    if (S.scene.background && S.scene.background.isColor) {
      S._bg0 ??= S.scene.background.clone();
      const c = S._bg0, l = c.r * 0.3 + c.g * 0.59 + c.b * 0.11;
      S.scene.background.setRGB(lerp(c.r, l * 0.62 + 0.1, k), lerp(c.g, l * 0.7 + 0.13, k), lerp(c.b, l * 0.78 + 0.24, k));
    }
    if (S.scene.fog) { S._fog0 ??= S.scene.fog.color.clone(); const c = S._fog0, l = c.r * 0.3 + c.g * 0.59 + c.b * 0.11; S.scene.fog.color.setRGB(lerp(c.r, l * 0.62 + 0.1, k), lerp(c.g, l * 0.7 + 0.13, k), lerp(c.b, l * 0.78 + 0.24, k)); }
    if (S.hemi) S.hemi.intensity = S._hemi0 * (1 - 0.15 * k);
  };
  S.refreeze = () => { mats = null; last = -1; };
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

// ---------- props ----------
// a stroller (faces +z: the handle behind, at -z); Poppy sits in it at y 1.55
export const STROLLER_SEAT = 1.55;
function stroller(color = 0xff9cc0, trim = 0xffffff) {
  const g = new THREE.Group();
  for (const [x, z] of [[-1.05, -0.9], [1.05, -0.9], [-1.05, 0.95], [1.05, 0.95]]) {
    const wh = new THREE.Mesh(geo('swheel', () => new THREE.CylinderGeometry(0.42, 0.42, 0.22, 16)), mat(0x2a2a30, { roughness: 0.8 })); wh.rotation.z = Math.PI / 2; wh.position.set(x, 0.42, z); wh.castShadow = true; g.add(wh);
    box(g, 0.24, 0.24, 0.24, 0xdddddd, x, 0.42, z, { r: 0.06 });
  }
  for (const x of [-0.95, 0.95]) { const a = box(g, 0.14, 0.14, 2.3, 0xdddddd, x, 0.95, 0, { r: 0.04 }); a.rotation.x = 0.05; }
  box(g, 2.0, 0.5, 2.0, color, 0, 1.3, 0.05, { r: 0.18 });               // the seat tub
  box(g, 2.0, 1.8, 0.35, color, 0, 2.1, -0.85, { r: 0.12 });             // the back
  for (const x of [-1.0, 1.0]) box(g, 0.25, 0.9, 1.9, color, x, 1.75, 0.05, { r: 0.1 });
  box(g, 2.1, 0.18, 2.1, trim, 0, 1.55, 0.05, { r: 0.06 });
  const hood = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 2.1, 18, 1, true, 0, Math.PI), mat(color, { side: THREE.DoubleSide, roughness: 0.8 }));
  hood.rotation.z = Math.PI / 2; hood.rotation.y = 0; hood.position.set(0, 2.6, -0.45); hood.rotation.x = -0.35; hood.castShadow = true; g.add(hood); g.hood = hood;
  for (const x of [-0.95, 0.95]) { const h = box(g, 0.14, 2.2, 0.14, 0xdddddd, x, 2.0, -1.35, { r: 0.04 }); h.rotation.x = -0.45; }
  box(g, 2.2, 0.22, 0.22, 0x2a2a30, 0, 3.0, -1.8, { r: 0.08 });          // the handle bar, y 3.0, z -1.8
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return g;
}
function pillow(c = 0xe8f4ff) {
  const g = new THREE.Group();
  box(g, 3.2, 0.9, 2.2, c, 0, 0.45, 0, { r: 0.42 });
  box(g, 3.0, 0.04, 2.0, 0x8fc4ee, 0, 0.92, 0, { r: 0.02, cast: false }).scale.set(1, 1, 1);
  return g;
}
function rock() {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.DodecahedronGeometry(1.0, 0), mat(0x9a948c, { flatShading: true, roughness: 0.95 })); m.scale.set(1.3, 0.85, 1.1); m.position.y = 0.7; m.castShadow = true; g.add(m);
  const m2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5, 0), mat(0x8a847c, { flatShading: true, roughness: 0.95 })); m2.position.set(0.9, 0.35, 0.4); m2.castShadow = true; g.add(m2);
  return g;
}
function cone(c1 = 0xff9cc0, c2 = 0xfff1c4) {
  const g = new THREE.Group();
  const w = new THREE.Mesh(geo('wafer', () => new THREE.ConeGeometry(0.32, 1.0, 10)), mat(0xd8a050, { roughness: 0.8 })); w.rotation.x = Math.PI; w.position.y = -0.5; g.add(w);
  const s1 = new THREE.Mesh(geo('scoop', () => new THREE.SphereGeometry(0.38, 14, 10)), mat(c1, { roughness: 0.6 })); s1.position.y = 0.12; g.add(s1);
  const s2 = new THREE.Mesh(geo('scoop', () => new THREE.SphereGeometry(0.38, 14, 10)), mat(c2, { roughness: 0.6 })); s2.position.y = 0.6; s2.scale.setScalar(0.9); g.add(s2);
  return g;
}
function cupProp(c = 0xffd34d) { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.3, 0.8, 14), mat(c)); g.add(m); return g; }
function dollar() { const g = new THREE.Group(); box(g, 1.3, 0.62, 0.04, 0x8fd08a, 0, 0, 0, { r: 0.02 }); const t = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ map: once('usd', () => canvasTex(64, 64, (c, w, h) => { c.fillStyle = '#2a6a3a'; c.font = '900 52px Montserrat'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', 32, 34); })), transparent: true })); t.position.z = 0.03; g.add(t); return g; }
function mug(c = 0xffffff) { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.3, 0.7, 14), mat(c)); g.add(m); const h = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 6, 12), mat(c)); h.position.x = 0.38; g.add(h); return g; }
function soda() { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.8, 14), mat(0x3ecf8e, { metalness: 0.4, roughness: 0.3 })); g.add(m); box(g, 0.4, 0.06, 0.4, 0xdddddd, 0, 0.42, 0, { r: 0.03 }); return g; }
function pizzaTray() {
  const g = new THREE.Group();
  const t = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.08, 28), mat(0xb8bcc4, { metalness: 0.6, roughness: 0.35 })); g.add(t);
  const p = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 0.16, 28), mat(0xf0b050, { roughness: 0.8 })); p.position.y = 0.11; g.add(p);
  const s = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.05, 28), mat(0xe0453a, { roughness: 0.7 })); s.position.y = 0.2; g.add(s);
  const ch = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.05, 28), mat(0xffe08a, { roughness: 0.6 })); ch.position.y = 0.23; g.add(ch);
  const r = rng(4); for (let k = 0; k < 9; k++) { const a = r() * 6.28, d = 0.25 + r() * 0.75; const pp = new THREE.Mesh(geo('pep', () => new THREE.CylinderGeometry(0.17, 0.17, 0.05, 12)), mat(0xb02a20)); pp.position.set(Math.cos(a) * d, 0.27, Math.sin(a) * d); g.add(pp); }
  return g;
}
function bird(c = 0x5a7ab0) {
  const g = new THREE.Group();
  const b = new THREE.Mesh(geo('bbody', () => new THREE.SphereGeometry(0.5, 12, 8)), mat(c)); b.scale.set(0.8, 0.75, 1.2); g.add(b);
  const h = new THREE.Mesh(geo('bhead', () => new THREE.SphereGeometry(0.32, 10, 8)), mat(c)); h.position.set(0, 0.32, 0.55); g.add(h);
  const bk = new THREE.Mesh(geo('beak', () => new THREE.ConeGeometry(0.1, 0.3, 6)), mat(0xffb030)); bk.rotation.x = Math.PI / 2; bk.position.set(0, 0.28, 0.9); g.add(bk);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(geo('beye', () => new THREE.SphereGeometry(0.06, 6, 5)), mat(0x111111)); e.position.set(s * 0.17, 0.42, 0.78); g.add(e); }
  g.wings = [];
  for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(s * 0.3, 0.15, 0); g.add(w); const m = box(w, 1.1, 0.08, 0.6, c, s * 0.55, 0, 0, { r: 0.03 }); m.castShadow = false; g.wings.push(w); }
  const tail = box(g, 0.4, 0.06, 0.5, c, 0, 0.05, -0.7, { r: 0.02 }); tail.rotation.x = -0.2;
  g.flap = (ph) => { const a = Math.sin(ph) * 0.9; g.wings[0].rotation.z = a; g.wings[1].rotation.z = -a; };
  return g;
}
// the ice cream truck: faces +z; its centre on the ground between the axles; the serving window on the +x side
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
  g.at = (x, z, dist = 0, bump = 0) => { g.position.set(x, hillH(z + 0.4), z); g.rotation.set(-Math.atan(hillSlope(z + 0.4)) + bump, 0, 0); for (const w of g.wheels) w.rotation.x = dist / 1.1; };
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
function springRider(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const sp = new THREE.Mesh(new THREE.TorusKnotGeometry(0.35, 0.08, 40, 6, 1, 6), mat(0xffd34d, { metalness: 0.4 })); sp.scale.set(1, 3.0, 1); sp.position.y = 1.2; g.add(sp);
  const h = new THREE.Group(); h.position.y = 2.4; g.add(h);
  box(h, 1.0, 1.2, 2.6, 0x3ecf8e, 0, 0.3, 0, { r: 0.4 }); box(h, 0.9, 1.4, 0.9, 0x3ecf8e, 0, 1.2, 1.3, { r: 0.3 });
  for (const s of [-1, 1]) box(h, 0.12, 0.5, 0.3, 0x2a2a30, s * 0.46, 1.5, 1.6, { r: 0.05 });
  g.horse = h; return g;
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

// ======================= TOWN =======================
function lightsDay(scene, S) {
  Object.assign(S, K.daylight(scene, { shadow: 70 }));
  S.light = (x, z, k = 1) => S.sunAt(x, z, k);
}
function street(scene, S) {
  K.roadX(scene, -200, 200, 0, { w: 14, walk: 5 });
  const r = rng(5);
  S.our = K.cottage(scene, { x: OUR[0], z: OUR[1], siding: 0xa8d8f0, roof: 0x3a5a8a, door: 0xffd34d, shutter: 0xffffff, seed: 13, porch: true, fence: false });
  S.next = K.cottage(scene, { x: NEXT[0], z: NEXT[1], siding: 0xffe0b8, roof: 0x8a4a2a, door: 0x3ecf8e, shutter: 0xffffff, seed: 21, porch: false, fence: false });
  for (const [x, sd, rf, dr] of [[32, 0xffc8d8, 0xb5473a, 0x8e44ad], [64, 0xc8f0d0, 0x3a7a5a, 0xe0453a], [96, 0xe8d8f8, 0x6a4a9a, 0xffd34d], [-64, 0xfff1c4, 0x2f5d8a, 0x2f8fd6], [-96, 0xffc8d8, 0x8a4a2a, 0x2f8fd6]])
    K.cottage(scene, { x, z: -22, siding: sd, roof: rf, door: dr, shutter: 0xffffff, seed: x + 100, porch: x % 64 === 0 });
  for (const [x, sd, rf, dr] of [[-48, 0xc8f0d0, 0x3a7a5a, 0xe0453a], [-16, 0xfff1c4, 0x8e44ad, 0x2f8fd6], [16, 0xe8d8f8, 0x2f5d8a, 0xffd34d], [48, 0xffe0b8, 0xb5473a, 0x3ecf8e], [80, 0xffc8d8, 0x3a5a8a, 0x8e44ad]])
    K.cottage(scene, { x, z: 22, ry: Math.PI, siding: sd, roof: rf, door: dr, shutter: 0xffffff, seed: x + 300, porch: true });
  // our driveway and the family car; a low hedge where the fence would be
  box(scene, 7, 0.12, 15, 0xd8d2c6, DRIVE[0], 0.06, -14.8, { r: 0.03, cast: false });
  S.car = K.car(scene, DRIVE[0], DRIVE[1], 0, 0x2f8fd6);
  for (const x of [-10.5, -6.5, 6.5, 10.5]) K.bush(scene, x, -12.6, 1.0, 0x5dbb4f, x < 0 ? 0xff5c8a : 0xffd34d);
  // next door: a picnic table, a tree
  K.table(scene, NEXT[0] + 5, -15.5, { W: 6, D: 3.4, H: 2.8, color: 0x9a6a43 });
  S.nextTree = K.leafyTree(scene, NEXT[0] - 6.5, -16, 1.0, 4);
  for (const x of [-80, -40, 27, 50, 80, 110]) K.lampPost(scene, x, -8.8);
  for (const x of [-60, -20, 30, 70]) K.lampPost(scene, x, 8.8);
  for (const [x, z, s, k] of [[-48, -40, 1.4, 1], [-15, -44, 1.3, 2], [16, -42, 1.5, 3], [46, -40, 1.2, 4], [-46, 48, 1.4, 5], [16, 48, 1.3, 6], [-16, 50, 1.2, 7], [46, 50, 1.3, 8]]) K.leafyTree(scene, x, z, s, k);
  for (let k = 0; k < 90; k++) { const x = -260 + r() * 480, z = (r() - 0.5) * 800; if (Math.abs(z) < 70) continue; K.leafyTree(scene, x, z, 0.9 + r() * 0.7, Math.floor(r() * 9)); }
  K.car(scene, -50, 3.6, -Math.PI / 2, 0xe0453a);
  K.mailbox(scene, 7, -11.6, 0, 0x2f5d8a);
}
function park(scene, S) {
  const [px] = PK;
  // the hill (and the plateau at the top), with the road down it
  const HW = 300, HD = 150;
  const hg = new THREE.PlaneGeometry(HW, HD, 120, 75); hg.rotateX(-Math.PI / 2); hg.translate(px, 0, -6 - HD / 2);
  const pos = hg.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i); const side = clamp((Math.abs(x - px) - 70) / 80); pos.setY(i, hillH(z) * (1 - 0.35 * side) + (z < -12 ? Math.sin(x * 0.07) * Math.sin(z * 0.09) * 0.6 * clamp((-12 - z) / 10) : 0) - 0.02); }
  hg.computeVertexNormals();
  const hill = new THREE.Mesh(hg, new THREE.MeshStandardMaterial({ map: K.grassTex(), color: 0xf4fff0, roughness: 0.95 })); hill.receiveShadow = true; scene.add(hill);
  const rg = new THREE.PlaneGeometry(9, 118, 1, 118); rg.rotateX(-Math.PI / 2); rg.translate(px, 0, -114 / 2 - 2);
  const rp = rg.attributes.position; for (let i = 0; i < rp.count; i++) rp.setY(i, hillH(rp.getZ(i)) + 0.06);
  rg.computeVertexNormals();
  const road = new THREE.Mesh(rg, mat(0x6a6e78, { roughness: 0.9 })); road.receiveShadow = true; scene.add(road);
  const lg = new THREE.PlaneGeometry(0.4, 118, 1, 118); lg.rotateX(-Math.PI / 2); lg.translate(px, 0, -114 / 2 - 2);
  const lp = lg.attributes.position; for (let i = 0; i < lp.count; i++) lp.setY(i, hillH(lp.getZ(i)) + 0.09);
  const dash = new THREE.Mesh(lg, mat(0xfff1a0, { roughness: 0.6 })); scene.add(dash);
  // a walk from the road to the playground gate
  box(scene, 7, 0.1, 6, 0xd8d2c6, px, 0.05, 1.0, { r: 0.03, cast: false });
  // trees on the hillside and along the top; lamps along the road
  const r = rng(77);
  for (let k = 0; k < 46; k++) {
    const x = px + (r() < 0.5 ? -1 : 1) * (12 + r() * 70), z = -16 - r() * 120;
    const t = K.leafyTree(scene, x, z, 0.9 + r() * 0.6, Math.floor(r() * 9)); if (t) t.position.y = hillH(z) - 0.2;
  }
  for (const z of [-20, -40, -60]) { const lg2 = new THREE.Group(); lg2.position.y = hillH(z); scene.add(lg2); K.lampPost(lg2, px + 7.5, z); }
  // the top: two benches and a sign
  for (const x of [px - 12, px + 12]) { const b = K.bench(scene, x, TRUCK_TOP - 4, 0); if (b) b.position.y = HILL_TOP; }
  // the playground: a fence around it (the gate faces the hill), the sandbox, swings, slide, spring rider
  fence(scene, px - 18, px + 18, GATE_Z, [px - 3, px + 3], 0xffd34d);
  fence(scene, -36, -4, px - 18, null, 0xffd34d, Math.PI / 2);
  fence(scene, -36, -4, px + 18, null, 0xffd34d, Math.PI / 2);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(36, 32), mat(0xe8c48a, { roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.position.set(px, 0.03, GATE_Z + 16); ground.receiveShadow = true; scene.add(ground);
  sandbox(scene, SAND[0], SAND[1]);
  S.swing = swingSet(scene, SWING[0], SWING[1]);
  slide(scene, SLIDE[0], SLIDE[1]); S.slideRot = 0;
  S.spring = springRider(scene, SPRING[0], SPRING[1]);
  K.signBoard(scene, 'PLAYGROUND', px - 7, 6.6, GATE_Z - 0.2, 6.6, 1.5, { bg: '#2f8fd6', fg: '#ffffff', border: '#ffd34d' });
  box(scene, 0.3, 6.0, 0.3, 0x8a8a8a, px - 7, 3.0, GATE_Z - 0.3, { r: 0.05 });
  for (const [x, z] of [[px - 26, 8], [px + 26, 6], [px - 30, 22]]) K.bench(scene, x, z, x < px ? Math.PI / 2 : -Math.PI / 2);
  S.can = trashCan(scene, px + 13, -9.5);
  for (const [x, z, s, k] of [[px - 32, 32, 1.4, 2], [px + 30, 30, 1.3, 5], [px - 40, 0, 1.2, 7], [px + 40, -2, 1.5, 3], [px + 24, 42, 1.2, 1]]) K.leafyTree(scene, x, z, s, k);
  for (let k = 0; k < 60; k++) { const x = px + (r() - 0.5) * 260, z = 30 + r() * 200; K.leafyTree(scene, x, z, 0.9 + r() * 0.7, Math.floor(r() * 9)); }
  // the truck
  S.truck = iceTruck(scene);
  S.truck.at(px, TRUCK_TOP);
  // birds
  S.birds = [];
  for (let k = 0; k < 9; k++) { const b = bird([0x5a7ab0, 0x7a5a3a, 0x4a6a9a][k % 3]); scene.add(b); S.birds.push(b); }
}
function townCast(scene, S) {
  cast(scene, S, [['sam', SAM], ['poppy', POPPY], ['dad', DAD], ['mom', MOM], ['grandpa', GRANDPA], ['burp', BURP], ['baby', BABY], ['bmom', BMOM],
    ['iceman', ICEMAN], ['k0', LITTLE[0]], ['k1', LITTLE[1]], ['k2', LITTLE[2]], ['k3', LITTLE[3]], ['k4', LITTLE[4]], ['p0', PARENTS[0]], ['p1', PARENTS[1]]]);
  S.kids = [S.k0, S.k1, S.k2, S.k3, S.k4];
  S.stroller = stroller(0xff9cc0, 0xffffff); scene.add(S.stroller); S.stroller.hood.visible = false;
  S.stroller2 = stroller(0x6ac8ff, 0xffffff); scene.add(S.stroller2);
  S.pillow = pillow(); scene.add(S.pillow);
  S.pillowS = S.hold(S.sam, pillow(), 'R', [0, -2.2, 0.6], [0, 0, 0]);
  S.rock = rock(); scene.add(S.rock);
  S.rockS = S.hold(S.sam, rock(), 'R', [0, -2.4, 0.4], [0, 0, 0]);
  S.mugG = S.hold(S.grandpa, mug(0xffffff), 'R', [0, -2.1, 0.3]);
  S.mugD = S.hold(S.dad, mug(0xe0453a), 'L', [0, -2.1, 0.3]);
  S.soda = S.hold(S.burp, soda(), 'R', [0, -2.1, 0.3]);
  const capM = () => { const g = new THREE.Group(); box(g, 1.6, 0.6, 1.6, 0x3ecf8e, 0, 0.3, 0, { r: 0.25 }); box(g, 1.3, 0.12, 0.8, 0x3ecf8e, 0, 0.06, 1.1, { r: 0.05 }); return g; };
  S.cap = capM(); scene.add(S.cap);
  S.capH = S.onHead(S.burp, capM(), [0, 1.15, 0.05]);
  S.ball = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 12), mat(0xe0453a, { roughness: 0.4 })); scene.add(S.ball);
  S.cones = []; for (let k = 0; k < 6; k++) { const c = cone([0xff9cc0, 0x8fe08a, 0xfff1c4, 0x6a3a1e, 0xffd34d, 0xb68cf0][k], [0xfff1c4, 0xff9cc0, 0x6a3a1e, 0xfff1c4, 0xff9cc0, 0xffffff][k]); scene.add(c); S.cones.push(c); }
  S.coneP = S.hold(S.poppy, cone(0xff9cc0, 0xfff1c4), 'R', [0, -2.3, 0.4], [0.3, 0, 0]);
  S.coneK = S.hold(S.k1, cone(0x8fe08a, 0xfff1c4), 'R', [0, -2.3, 0.4], [0.3, 0, 0]);
  S.coneD = S.hold(S.dad, cone(0x6a3a1e, 0xfff1c4), 'R', [0, -2.3, 0.4], [0.3, 0, 0]);
  S.coneI = S.hold(S.iceman, cone(0xffd34d, 0xff9cc0), 'R', [0, -2.3, 0.4], [0.3, 0, 0]);
}
function fxInto(scene, S) {
  S.puff = puffs(scene, 60); S.stars = starsFx(scene, 40); S.word = words(scene, 8); S.emo = emojis(scene, 20);
  S.burst = K.sparkle(scene, 0xfff1b0);
  S.ringA = sprite(scene, ringTex(), { additive: false, depthTest: false }); S.ringA.sprite.renderOrder = 15;
  S.ringB = sprite(scene, ringTex(), { additive: false, depthTest: false }); S.ringB.sprite.renderOrder = 15;
  S.glow = sprite(scene, glowSprite(), { additive: true });
  S.spit = debris(scene, (i) => new THREE.Mesh(geo('spit', () => new THREE.SphereGeometry(0.09, 6, 5)), mat(0xdff4ff, { roughness: 0.1, transparent: true, opacity: 0.85 })), 40);
  S.leaves = debris(scene, (i) => new THREE.Mesh(geo('leaf', () => { const g = new THREE.SphereGeometry(0.3, 6, 4); g.scale(1, 0.2, 0.6); return g; }), mat([0x4fae45, 0x68c457, 0x8fd04a][i % 3])), 60);
  S.feathers = debris(scene, (i) => new THREE.Mesh(geo('feather', () => { const g = new THREE.SphereGeometry(0.22, 6, 4); g.scale(1, 0.15, 0.45); return g; }), mat(0xffffff)), 40);
  S.bolts = debris(scene, (i) => new THREE.Mesh(geo('bolt', () => new THREE.CylinderGeometry(0.1, 0.1, 0.45, 6)), mat(0xb8bcc4, { metalness: 0.7, roughness: 0.3 })), 8);
  S.drops = debris(scene, (i) => new THREE.Mesh(geo('drop', () => new THREE.SphereGeometry(0.14, 6, 5)), mat(0x9fd8ff, { roughness: 0.1, transparent: true, opacity: 0.8 })), 30);
  S.fxClear = () => { S.puff.clear(); S.stars.clear(); S.word.clear(); S.emo.clear(); S.burst([0, 0, 0], 1, 0); S.spit.clear(); S.leaves.clear(); S.feathers.clear(); S.bolts.clear(); S.drops.clear(); S.ringA.hide(); S.ringB.hide(); S.glow.hide(); };
}
export function makeTown() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  lightsDay(scene, S);
  S._hemi0 = S.hemi ? S.hemi.intensity : 1;
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ map: K.grassTex(), roughness: 0.95 }));
  grass.rotation.x = -Math.PI / 2; grass.position.y = -0.03; grass.receiveShadow = true; scene.add(grass);
  street(scene, S);
  park(scene, S);
  townCast(scene, S);
  fxInto(scene, S);
  freezer(S, [S.sam.root, S.poppy.root, S.stroller], [S.sam, S.poppy]);
  S.reset = () => {
    S.hideCast(); S.fxClear(); S.frz(0);
    for (const o of [S.stroller, S.stroller2, S.pillow, S.rock, S.cap, S.ball, ...S.cones]) { o.visible = false; o.rotation.set(0, 0, 0); o.scale.setScalar(1); }
    S.car.position.set(DRIVE[0], 0, DRIVE[1]); S.car.rotation.set(0, 0, 0);
    S.truck.at(PK[0], TRUCK_TOP);
    for (const b of S.birds) b.visible = false;
    for (const sw of S.swing.swings) sw.rotation.x = 0;
    S.spring.horse.rotation.set(0, 0, 0);
    S.our.door.rotation.y = 0;
  };
  S.reset();
  return S;
}

// ======================= HOME (kitchen, Sam's bedroom, the bathroom) =======================
const tileWall = () => once('tilewall', () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#d8f0f4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b8d8de'; g.lineWidth = 4;
  for (let k = 0; k <= 8; k++) { g.beginPath(); g.moveTo(k * 32, 0); g.lineTo(k * 32, h); g.stroke(); g.beginPath(); g.moveTo(0, k * 32); g.lineTo(w, k * 32); g.stroke(); }
}, { repeat: [5, 3] }));
const fridgeArt = () => once('fart', () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#ff5c8a'; g.lineWidth = 9; g.lineCap = 'round';
  g.beginPath(); g.arc(128, 110, 54, 0, 6.3); g.stroke();
  g.fillStyle = '#2f8fd6'; for (const x of [108, 148]) { g.beginPath(); g.arc(x, 100, 8, 0, 6.3); g.fill(); }
  g.beginPath(); g.arc(128, 120, 22, 0.2, 2.9); g.stroke();
  g.fillStyle = '#ff8a3d'; g.font = '900 38px Montserrat'; g.textAlign = 'center'; g.fillText('POPPY', 128, 222);
}));
function highChair(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = box(g, 0.25, 3.4, 0.25, 0xffffff, a * 1.0, 1.7, b * 0.95, { r: 0.06 }); l.rotation.set(-b * 0.08, 0, a * 0.08); }
  box(g, 2.2, 0.35, 2.0, 0xff9cc0, 0, HC_SEAT - 0.2, 0, { r: 0.1 });
  box(g, 2.2, 2.4, 0.3, 0xff9cc0, 0, HC_SEAT + 1.0, -0.95, { r: 0.1 });
  for (const s of [-1, 1]) box(g, 0.25, 0.5, 1.9, 0xffffff, s * 1.1, HC_SEAT + 0.05, 0, { r: 0.06 });
  box(g, 2.8, 0.25, 1.3, 0xffffff, 0, HC_SEAT + 0.42, 1.35, { r: 0.12 });        // the tray
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.22, 0.25, 16), mat(0x6ac8ff)); bowl.position.set(1.0, HC_SEAT + 0.66, 1.55); g.add(bowl);
  const sp = box(g, 0.12, 0.06, 0.8, 0xff8a3d, -0.9, HC_SEAT + 0.58, 1.5, { r: 0.03 }); sp.rotation.y = 0.5;
  return g;
}
function oven(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  box(g, 5.0, 6.8, 3.4, 0xf4f4f4, 0, 3.4, 0, { r: 0.1 });
  box(g, 4.8, 0.15, 3.2, 0x2a2a30, 0, 6.85, 0, { r: 0.03 });
  for (const [a, b] of [[-1.2, -0.7], [1.2, -0.7], [-1.2, 0.8], [1.2, 0.8]]) { const bn = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.07, 6, 20), mat(0x444448)); bn.rotation.x = Math.PI / 2; bn.position.set(a, 6.95, b); g.add(bn); }
  box(g, 5.0, 0.9, 0.3, 0xe8e8ea, 0, 6.2, 1.75, { r: 0.05 });
  for (const a of [-1.6, -0.6, 0.6, 1.6]) { const k = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.25, 12), mat(0x2a2a30)); k.rotation.x = Math.PI / 2; k.position.set(a, 6.2, 1.95); g.add(k); }
  // the door: hinged at the bottom (rotation.x opens it toward +z)
  const door = new THREE.Group(); door.position.set(0, 0.9, 1.75); g.add(door);
  box(door, 4.6, 4.4, 0.3, 0xf4f4f4, 0, 2.2, 0, { r: 0.06 });
  box(door, 3.4, 2.4, 0.1, 0x1a1a22, 0, 2.5, 0.12, { r: 0.04, matOpts: { roughness: 0.15 } });
  box(door, 3.6, 0.25, 0.3, 0xc8ccd2, 0, 4.0, 0.35, { r: 0.08, matOpts: { metalness: 0.6 } });
  g.door = door;
  const glow = new THREE.Mesh(new THREE.BoxGeometry(4.4, 4.0, 2.8), new THREE.MeshBasicMaterial({ color: 0xff8a30, transparent: true, opacity: 0.0 })); glow.position.set(0, 3.1, 0); g.add(glow); g.glow = glow;
  box(g, 4.4, 0.12, 2.8, 0x8a8a90, 0, 2.6, 0.1, { r: 0.02 });
  return g;
}
function kitchen(scene, S) {
  const [cx, cz] = KIT, W = 36, D = 30, H = 15;
  const R = room4(scene, cx, cz, { W, D, H, wall: 0xfff1d6, floor: 'tile', floorColor: 0xfff8ee, win: [-9, 8.4, 7, 5.6] });
  const g = R.g, bz = R.bz;
  box(g, 14, 3.3, 3.1, 0x7fc6c0, -9, 1.65, bz + 1.85, { r: 0.08 }); box(g, 14.4, 0.3, 3.5, 0xf4f4f0, -9, 3.45, bz + 1.95, { r: 0.05 });
  box(g, 7, 3.3, 3.1, 0x7fc6c0, 13.4, 1.65, bz + 1.85, { r: 0.08 }); box(g, 7.4, 0.3, 3.5, 0xf4f4f0, 13.4, 3.45, bz + 1.95, { r: 0.05 });
  box(g, 7, 3.8, 1.6, 0x7fc6c0, -12, 10.4, bz + 1.1, { r: 0.08 }); box(g, 7, 3.8, 1.6, 0x7fc6c0, 13.4, 10.4, bz + 1.1, { r: 0.08 });
  S.oven = oven(scene, cx + 5.4, cz + bz + 2.0);
  box(g, 4.4, 8.6, 3.6, 0xf6f6f6, -16.0 + 0.2, 4.3, bz + 2.0, { r: 0.2 });
  const art = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.8), new THREE.MeshStandardMaterial({ map: fridgeArt() })); art.position.set(cx - 15.8, 6.2, cz + bz + 3.85); scene.add(art);
  K.table(scene, cx + 2, cz + 1.5, { W: 9, D: 5.5, H: 3.4, color: 0x9a6a43, cloth: 0xffffff });
  for (const [x, z, ry] of [[cx + 0, cz + 5.8, Math.PI], [cx + 4, cz + 5.8, Math.PI], [cx + 7.4, cz + 1.5, -Math.PI / 2]]) K.chair(scene, x, z, ry, 0xc0703a);
  S.hchair = highChair(scene, HCHAIR[0], HCHAIR[1]);
  S.hchair.rotation.y = 0.5;
  K.rug(scene, cx + 1, cz + 2, 18, 11, 0x5fb8e8);
  K.frame(g, 10, 10.5, bz + 0.4, 4.0, 2.8, 0x8a5a3a, '#ff9cc0');
  S.kitLamp = new THREE.PointLight(0xffe0b0, 16, 30, 1.4); S.kitLamp.position.set(cx + 1, 12.5, cz + 2); scene.add(S.kitLamp);
  S.ovenL = new THREE.PointLight(0xff8a30, 0, 10, 1.6); S.ovenL.position.set(cx + 5.4, 3.4, cz + bz + 5); scene.add(S.ovenL);
}
function bedroom(scene, S) {
  const [cx, cz] = BED, W = 26, D = 22, H = 14;
  const R = room4(scene, cx, cz, { W, D, H, wall: 0xcfe6ff, floor: '#8fb8e8', win: [6, 8.2, 6, 5], sky: 'dawn' });
  const bz = R.bz;
  // the bed: headboard against the back wall, foot toward +z
  const bg = new THREE.Group(); bg.position.set(cx - 4, 0, cz + bz + 5.6); scene.add(bg); S.bed = bg;
  box(bg, 6, 1.4, 9, 0x8a5a3a, 0, 0.9, 0, { r: 0.1 });
  box(bg, 6.4, 4.2, 0.5, 0x8a5a3a, 0, 2.1, -4.6, { r: 0.12 });
  S.mattress = box(bg, 5.6, 1.0, 8.6, 0xffffff, 0, 2.1, 0, { r: 0.3 });
  S.blanket = box(bg, 5.8, 0.5, 5.8, 0xff8a3d, 0, 2.7, 1.4, { r: 0.22, matOpts: { map: K.carpetTex('#ff8a3d') } });
  S.bPillow = box(bg, 3.6, 0.8, 2.0, 0xffffff, 0, 2.9, -3.0, { r: 0.35 });
  box(scene, 3.4, 3.2, 2.6, 0xffd34d, cx + 2.4, 1.6, cz + bz + 2.0, { r: 0.1 });
  S.clock = new THREE.Group(); S.clock.position.set(cx + 2.4, 3.2, cz + bz + 2.0); scene.add(S.clock);
  box(S.clock, 1.4, 1.0, 0.8, 0x2a2a30, 0, 0.5, 0, { r: 0.12 });
  const ct = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.6), new THREE.MeshBasicMaterial({ map: once('clk', () => canvasTex(128, 64, (c, w, h) => { c.fillStyle = '#111'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff4040'; c.font = '700 44px Montserrat'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('6:30', w / 2, h / 2 + 2); })), toneMapped: false })); ct.position.set(0, 0.5, 0.41); S.clock.add(ct);
  K.shelf(scene, cx + 8, 7.0, cz + bz + 0.9, 5, 6, 3);
  K.frame(scene, cx - 4, 9.5, cz + bz + 0.35, 4.4, 3.0, 0x2f5d8a, '#ff8a3d');
  K.rug(scene, cx, cz + 3, 10, 7, 0xffd34d);
  S.bedLamp = new THREE.PointLight(0xffe6c0, 14, 30, 1.4); S.bedLamp.position.set(cx, 12, cz + 2); scene.add(S.bedLamp);
  S.dawn = new THREE.PointLight(0xffb070, 10, 26, 1.3); S.dawn.position.set(cx + 6, 8, cz + bz + 2.5); scene.add(S.dawn);
}
function bathroom(scene, S) {
  const [cx, cz] = BATH, W = 24, D = 20, H = 13;
  const R = room4(scene, cx, cz, { W, D, H, wallMat: new THREE.MeshStandardMaterial({ map: tileWall(), roughness: 0.5 }), floor: 'tile', floorColor: 0xe8f4ff, win: [7, 9.2, 4, 3.4] });
  const bz = R.bz;
  // the tub along the back wall
  const [tx, tz] = TUB;
  const tg = new THREE.Group(); tg.position.set(tx, 0, tz); scene.add(tg); S.tub = tg;
  box(tg, 11, 2.6, 0.6, 0xffffff, 0, 1.3, 2.3, { r: 0.25 }); box(tg, 11, 2.6, 0.6, 0xffffff, 0, 1.3, -2.3, { r: 0.25 });
  box(tg, 0.6, 2.6, 5.2, 0xffffff, -5.2, 1.3, 0, { r: 0.25 }); box(tg, 0.6, 2.6, 5.2, 0xffffff, 5.2, 1.3, 0, { r: 0.25 });
  box(tg, 10.4, 0.6, 4.4, 0xffffff, 0, 0.3, 0, { r: 0.2 });
  S.water = new THREE.Mesh(new THREE.PlaneGeometry(10.2, 4.2), new THREE.MeshStandardMaterial({ color: 0x8fd8ff, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.85 })); S.water.rotation.x = -Math.PI / 2; S.water.position.set(0, 2.05, 0); tg.add(S.water);
  S.bubbles = [];
  const r = rng(12);
  for (let k = 0; k < 46; k++) { const b = new THREE.Mesh(geo('bub', () => new THREE.SphereGeometry(0.4, 12, 8)), mat(0xffffff, { roughness: 0.3 })); const s = 0.5 + r() * 0.9; b.scale.setScalar(s); b.position.set(-4.6 + r() * 9.2, 2.1 + r() * 0.2, -1.8 + r() * 3.6); tg.add(b); }
  S.floatBubs = [];
  for (let k = 0; k < 10; k++) { const b = new THREE.Mesh(geo('fbub', () => new THREE.SphereGeometry(0.25, 12, 8)), new THREE.MeshStandardMaterial({ color: 0xe8f8ff, roughness: 0.05, transparent: true, opacity: 0.55 })); scene.add(b); S.floatBubs.push(b); }
  S.duck = new THREE.Group(); const dk = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 10), mat(0xffd34d)); dk.scale.set(1, 0.8, 1.2); S.duck.add(dk); const dh = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), mat(0xffd34d)); dh.position.set(0, 0.5, 0.35); S.duck.add(dh); const db = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.3, 8), mat(0xff8a3d)); db.rotation.x = Math.PI / 2; db.position.set(0, 0.45, 0.72); S.duck.add(db); scene.add(S.duck);
  box(tg, 1.2, 0.3, 0.6, 0xc8ccd2, -4.4, 3.6, -2.6, { r: 0.1, matOpts: { metalness: 0.7 } }); box(tg, 0.3, 1.4, 0.3, 0xc8ccd2, -4.4, 3.0, -2.75, { r: 0.08, matOpts: { metalness: 0.7 } });
  // a towel rack, a mat, a sink
  box(scene, 0.3, 0.3, 5, 0xc8ccd2, cx + 11.4, 7, cz - 2, { r: 0.1 }); box(scene, 0.2, 4.5, 3.6, 0xff9cc0, cx + 11.4, 5, cz - 2, { r: 0.1 });
  K.rug(scene, cx - 1, cz - 1.2, 6, 2.6, 0x6ac8ff);
  box(scene, 4, 3.6, 2.4, 0xffffff, cx - 10, 1.8, cz + 2, { r: 0.12 });
  S.water.material.userData.keep = true;
  S.bathLamp = new THREE.PointLight(0xfff0e0, 16, 30, 1.4); S.bathLamp.position.set(cx, 11, cz + 1); scene.add(S.bathLamp);
}
export function makeHome() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.background = new THREE.Color(0x2a2620);
  S.hemi = new THREE.HemisphereLight(0xfff4e0, 0x8a7a6a, 1.15); scene.add(S.hemi); S._hemi0 = S.hemi.intensity;
  S.sun = new THREE.DirectionalLight(0xfff0d6, 1.4); S.sun.position.set(30, 40, 60); S.sun.castShadow = true; S.sun.shadow.mapSize.set(2048, 2048);
  Object.assign(S.sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 200 }); scene.add(S.sun); scene.add(S.sun.target);
  S.light = (x, z) => { S.sun.position.set(x + 30, 40, z + 60); S.sun.target.position.set(x, 0, z); };
  kitchen(scene, S); bedroom(scene, S); bathroom(scene, S);
  cast(scene, S, [['sam', SAM], ['samPJ', SAM_PJ], ['poppy', POPPY], ['dad', DAD], ['mom', MOM], ['grandpa', GRANDPA]]);
  S.pizza = S.hold(S.mom, pizzaTray(), 'R', [-1.0, -2.2, 1.0], [0, 0, 0]);
  S.pizzaT = pizzaTray(); scene.add(S.pizzaT);
  S.bill = S.hold(S.grandpa, dollar(), 'R', [0, -2.25, 0.4], [0, 0, 0.2]);
  S.cupM = S.hold(S.mom, cupProp(0xffd34d), 'R', [0, -2.2, 0.35], [0, 0, 0]);
  S.bib = S.onHead(S.poppy, (() => { const g = new THREE.Group(); box(g, 1.6, 1.3, 0.12, 0xffffff, 0, 0, 0, { r: 0.1 }); return g; })(), [0, -1.95, 0.72]);
  S.puff = puffs(scene, 40); S.stars = starsFx(scene, 24); S.word = words(scene, 6); S.emo = emojis(scene, 12);
  S.ringA = sprite(scene, ringTex(), { depthTest: false }); S.ringA.sprite.renderOrder = 15;
  S.glow = sprite(scene, glowSprite(), { additive: true });
  S.spit = debris(scene, (i) => new THREE.Mesh(geo('spit', () => new THREE.SphereGeometry(0.09, 6, 5)), mat(0xdff4ff, { roughness: 0.1, transparent: true, opacity: 0.85 })), 40);
  S.drops = debris(scene, (i) => new THREE.Mesh(geo('drop', () => new THREE.SphereGeometry(0.12, 6, 5)), mat(0x9fd8ff, { roughness: 0.1, transparent: true, opacity: 0.8 })), 30);
  S.stream = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 1, 10), new THREE.MeshStandardMaterial({ color: 0x9fd8ff, roughness: 0.05, transparent: true, opacity: 0.75 })); S.stream.visible = false; scene.add(S.stream);
  S.pour = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); S.stream.visible = true; S.stream.scale.set(1, d, 1); S.stream.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); S.stream.lookAt(b[0], b[1], b[2]); S.stream.rotateX(Math.PI / 2); };
  S.fxClear = () => { S.puff.clear(); S.stars.clear(); S.word.clear(); S.emo.clear(); S.spit.clear(); S.drops.clear(); S.ringA.hide(); S.glow.hide(); S.stream.visible = false; };
  freezer(S, [S.poppy.root], [S.poppy]);
  S.reset = () => {
    S.hideCast(); S.fxClear(); S.frz(0);
    S.oven.door.rotation.x = 0; S.oven.glow.material.opacity = 0; S.ovenL.intensity = 0; S.pizzaT.visible = false;
    S.duck.position.set(TUB[0] + 2.4, 2.15, TUB[1] + 0.6); S.duck.rotation.set(0, -0.5, 0);
    for (const b of S.floatBubs) b.visible = false;
  };
  S.reset();
  return S;
}

// ======================= NURSERY (night) =======================
const starWallTex = () => once('starwall', () => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#f8d8e8'; g.fillRect(0, 0, w, h);
  const r = rng(17);
  for (let k = 0; k < 40; k++) {
    const x = r() * w, y = r() * h, s = 8 + r() * 14;
    g.fillStyle = ['#ffffff', '#ffe58a', '#c8d8ff'][k % 3]; g.beginPath();
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? s * 0.42 : s; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    g.closePath(); g.fill();
  }
}, { repeat: [3, 2] }));
const nameTag = (t, bg, fg) => once('tag' + t, () => canvasTex(512, 128, (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = '900 76px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, h / 2 + 4);
}));
export function makeNursery() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.background = new THREE.Color(0x0e1028);
  S.hemi = new THREE.HemisphereLight(0x8a9ae0, 0x3a2a3a, 0.75); scene.add(S.hemi);
  S.light = () => {};
  const [cx, cz] = NURS, W = 28, D = 22, H = 14;
  const R = room4(scene, cx, cz, { W, D, H, wallMat: new THREE.MeshStandardMaterial({ map: starWallTex(), roughness: 0.9 }), floor: '#c8b0f0', win: [-7.5, 8.2, 6.5, 5.2], sky: 'night' });
  const bz = R.bz;
  const [kx, kz] = CRIB;
  const cg = new THREE.Group(); cg.position.set(kx, 0, kz); scene.add(cg); S.crib = cg;
  const Wc = 7.2, Dc = 4.4;
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(cg, 0.4, 4.7, 0.4, 0xffffff, x * Wc / 2, 2.35, z * Dc / 2, { r: 0.08 });
  box(cg, Wc, 0.6, Dc, 0xffffff, 0, 1.6, 0, { r: 0.08 });
  box(cg, Wc - 0.4, 0.5, Dc - 0.4, 0xfff6fa, 0, CRIB_TOP - 0.25, 0, { r: 0.15 });
  for (const z of [-1, 1]) { box(cg, Wc, 0.3, 0.3, 0xffffff, 0, 4.2, z * Dc / 2, { r: 0.06 }); for (let k = 1; k < 12; k++) box(cg, 0.16, 2.2, 0.16, 0xffffff, -Wc / 2 + k * Wc / 12, 3.1, z * Dc / 2, { r: 0.04 }); }
  for (const x of [-1, 1]) { box(cg, 0.3, 0.3, Dc, 0xffffff, x * Wc / 2, 4.2, 0, { r: 0.06 }); for (let k = 1; k < 7; k++) box(cg, 0.16, 2.2, 0.16, 0xffffff, x * Wc / 2, 3.1, -Dc / 2 + k * Dc / 7, { r: 0.04 }); }
  box(cg, 3.2, 0.25, 2.6, 0xff9cc0, -1.6, CRIB_TOP + 0.15, -0.4, { r: 0.1 });
  box(scene, 2.6, 1.0, 1.9, 0xffd34d, kx + 1.0, 0.5, kz + Dc / 2 + 1.6, { r: 0.12 });
  // the mobile
  box(scene, 0.15, 4.2, 0.15, 0xffffff, kx - Wc / 2 + 0.2, 6.3, kz - 1.0, { r: 0.04 });
  box(scene, 2.6, 0.15, 0.15, 0xffffff, kx - Wc / 2 + 1.4, 8.4, kz - 1.0, { r: 0.04 });
  S.mobile = new THREE.Group(); S.mobile.position.set(kx - 1.0, 8.3, kz - 1.0); scene.add(S.mobile);
  for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; const s = new THREE.Group(); s.position.set(Math.cos(a) * 1.3, 0, Math.sin(a) * 1.3); S.mobile.add(s);
    box(s, 0.03, 1.1, 0.03, 0xdddddd, 0, -0.55, 0, { r: 0, cast: false });
    const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), mat([0xffd34d, 0xff9cc0, 0x8fd6ff, 0xffffff, 0xb68cf0][k], { flatShading: true })); st.position.y = -1.2; s.add(st); }
  // the moon night-light on the dresser
  box(scene, 6, 4.2, 2.6, 0xffffff, cx + 8.5, 2.1, cz + bz + 1.8, { r: 0.1 });
  const nl = new THREE.Mesh(new THREE.SphereGeometry(0.9, 18, 12, 0, Math.PI * 2, 0, Math.PI), new THREE.MeshStandardMaterial({ color: 0xfff1b0, emissive: 0xffd870, emissiveIntensity: 1.3 })); nl.position.set(cx + 7.6, 4.6, cz + bz + 1.8); scene.add(nl);
  S.nl = new THREE.PointLight(0xffc880, 16, 24, 1.4); S.nl.position.set(cx + 7.4, 6.2, cz + bz + 3.8); scene.add(S.nl);
  S.moon = new THREE.PointLight(0x9ab0ff, 12, 34, 1.2); S.moon.position.set(cx - 7.5, 9, cz + bz + 3); scene.add(S.moon);
  S.fill = new THREE.PointLight(0xffd8b0, 6, 30, 1.4); S.fill.position.set(cx + 2, 10, cz + 6); scene.add(S.fill);
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.4), new THREE.MeshStandardMaterial({ map: nameTag('POPPY', '#ff9cc0', '#ffffff') })); pic.position.set(kx, 10.8, cz + bz + 0.35); scene.add(pic);
  K.rug(scene, cx, cz + 2, 12, 8, 0xffffff);
  for (const [x, z, c] of [[cx + 4, cz + 5, 0xe0453a], [cx + 5.4, cz + 5.6, 0x2f8fd6], [cx + 4.7, cz + 5.2, 0x3ecf8e]]) { const b = box(scene, 1.0, 1.0, 1.0, c, x, 0.5, z, { r: 0.08 }); b.rotation.y = x; }
  cast(scene, S, [['samPJ', SAM_PJ], ['poppy', POPPY]]);
  S.puff = puffs(scene, 12); S.stars = starsFx(scene, 24); S.word = words(scene, 4); S.emo = emojis(scene, 16);
  S.fxClear = () => { S.puff.clear(); S.stars.clear(); S.word.clear(); S.emo.clear(); };
  S.reset = () => { S.hideCast(); S.fxClear(); };
  S.reset();
  return S;
}
