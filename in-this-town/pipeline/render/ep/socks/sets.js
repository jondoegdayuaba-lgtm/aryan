// Sets for "In This Town - The Land of Lost Socks" (Part 37). Every sock that goes missing ends up in the same place.
// Three sets:
//   'home': the laundry room (the washer, THE dryer with a round glass door, a basket, a clothesline) and my bedroom
//     (the night before the big game: the jersey laid out on the bed);
//   'socks': the Land of Lost Socks: sock mountains under a lavender sky, the dryer's door up in the sky like a moon,
//     a river of lint, the great laundry pile; lonely socks with faces, and Sir Argyle;
//   'town': the soccer field on game day (bleachers, Dad with a foam finger).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { box, mat, rng, clamp, lerp, canvasTex, glowSprite, geo, rbox } from '/src/lib.js';
import { Crowd } from '/src/crowd.js';
import { Character } from '/src/char.js';
import * as K from '/src/kit.js';

// ---------- the cast ----------
export const ME = { roblox: true, hoodie: true, skin: 0xf3c9a2, hair: 0x4a2a16, hairStyle: 'messy', shirt: 0x2f8fd6, pants: 0x2a3a5a, jeans: true,
  sneakers: 0xffffff, sole: 0xe0453a, scale: 0.72 };
// pajamas: a navy tee with stars, striped-blue pj pants, bare feet (skin-coloured "shoes")
const MEPJ = { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0x4a2a16, hairStyle: 'messy', shirt: 0x2b3a78, print: { stars: 36 }, pants: 0x6a9ae8,
  shoes: 0xf3c9a2, sole: 0xe8b890, scale: 0.72 };
// the soccer kit: a red jersey, white shorts; Dad's socks are added on the legs (one brown, one with a cat)
const MEKIT = { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0x4a2a16, hairStyle: 'messy', shirt: 0xe0453a, print: { text: '10' }, pants: 0xffffff,
  sneakers: 0x1a1a1a, sole: 0xffffff, scale: 0.72 };
const DAD = { roblox: true, skin: 0xf0c8a0, hair: 0x4a2a16, hairStyle: 'short', beard: 0x4a2a16, shirt: 0xe0453a, jacket: 0x2a3a5a, pants: 0x3a3a4a,
  shoes: 0x3a2a1a, sole: 0x2a1a10, scale: 0.98 };
const MOM = { roblox: true, skin: 0xf3c9a2, hair: 0x6a3a1a, hairStyle: 'ponytail', shirt: 0xff8fb0, jacket: 0xffffff, pants: 0x3c3a5c,
  shoes: 0xffffff, sole: 0xff8fb0, scale: 0.98 };
const TEAM = [0xe0453a, 0xe0453a, 0xe0453a, 0x2f8fd6, 0x2f8fd6, 0x2f8fd6];
const KIDS = [
  { roblox: true, tee: true, skin: 0x8a5a3a, hair: 0x15110e, hairStyle: 'curly', hat: 'headband', hatColor: 0xffffff, shirt: TEAM[0], print: { text: '7' }, pants: 0xffffff, sneakers: 0x1a1a1a, sole: 0xffffff, scale: 0.68 },
  { roblox: true, tee: true, skin: 0xf6d2b0, hair: 0xd8a040, hairStyle: 'ponytail', shirt: TEAM[1], print: { text: '4' }, pants: 0xffffff, sneakers: 0x1a1a1a, sole: 0xffffff, scale: 0.66 },
  { roblox: true, tee: true, skin: 0xe3b48b, hair: 0x2a1a10, hairStyle: 'spiky', shirt: TEAM[2], print: { text: '9' }, pants: 0xffffff, sneakers: 0x1a1a1a, sole: 0xffffff, scale: 0.7 },
  { roblox: true, tee: true, skin: 0xc68e62, hair: 0x1a1210, hairStyle: 'pigtails', hat: 'bow', hatColor: 0xffd34d, shirt: TEAM[3], print: { text: '3' }, pants: 0x1a1a2a, sneakers: 0xffffff, sole: 0x2f8fd6, scale: 0.66 },
  { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0x7a3a1a, hairStyle: 'curly', shirt: TEAM[4], print: { text: '8' }, pants: 0x1a1a2a, sneakers: 0xffffff, sole: 0x2f8fd6, scale: 0.68 },
  { roblox: true, tee: true, skin: 0xf6d2b0, hair: 0x15110e, hairStyle: 'bob', hat: 'cap', hatColor: 0xffd34d, shirt: 0xffd34d, pants: 0x1a1a2a, sneakers: 0xffffff, sole: 0x1a1a1a, scale: 0.7 },   // their goalie
];

// ---------- the layout ----------
// home: the laundry room at the origin (the dryer against the back wall, its door facing +z); my bedroom at x = 70
export const LR = { W: 30, D: 22, H: 15 };
export const DRYER = [3.6, -10.6];          // the dryer's centre x, its back z (the box is 6 wide, 6.4 deep, 7 tall; front at z -4.2)
export const DRYER_D = 6.4, DRYER_H = 7.0;
export const DOOR_C = [DRYER[0], 3.3, DRYER[1] + DRYER_D + 0.14];   // the round door's centre (on the front face)
export const WASHER = [-3.2, -10.6];
export const BR = { x: 70, W: 30, D: 22, H: 15 };
export const BED = { x: 70 - 6, z0: -10.6, z1: -1.0, w: 7.6 };   // the bed (head against the back wall)
export const MATT_Y = 3.0;
// the Land of Lost Socks (its own scene; y = 0 is the lavender ground)
export const HILL1 = [0, 0], HILL1_R = 26, HILL1_H = 10;           // where I land: a sock mountain
export const hill1Y = (x, z) => { const d = Math.hypot(x - HILL1[0], z - HILL1[1]) / HILL1_R; return d >= 1 ? 0 : HILL1_H * Math.sqrt(1 - d * d); };
export const RIVER_Z = 44, RIVER_W = 9;     // the river of lint (along x)
export const PILE = [6, 92], PILE_R = 30, PILE_H = 30;              // the great laundry pile: a round cone with a flat top
export const pileY = (x, z) => { const d = Math.hypot(x - PILE[0], z - PILE[1]); const top = 5; return d <= top ? PILE_H : d >= PILE_R ? 0 : PILE_H * Math.pow(1 - (d - top) / (PILE_R - top), 1.15); };
export const landY = (x, z) => Math.max(hill1Y(x, z), pileY(x, z), 0);
// town: the soccer field
export const FIELD = [0, 40];               // x -32..32, z 22..58; goals at x = -32 and +32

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
    'BZZZT!': ['#ffffff', '#e0453a'], 'BEEP!': ['#ffd34d', '#2b3a67'], 'BEEP BEEP!': ['#ffd34d', '#2b3a67'], 'GOAL!!': ['#ffd34d', '#e0453a'], 'BOING!': ['#ffd34d', '#8e44ad'],
    'WHOOSH!': ['#ffffff', '#7a4ad8'], 'POP!': ['#ffffff', '#ff5c8a'], 'NOOO!': ['#ffffff', '#c0303a'], 'WIGGLE': ['#ffd34d', '#e0453a'], 'THWUMP!': ['#ffffff', '#8e44ad'],
    'SPROING!': ['#ffd34d', '#2f8fd6'], 'BOOM!': ['#ffd34d', '#e0453a'], 'GASP!': ['#ffffff', '#2f6ad6'],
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


// ======================= socks =======================
const knit = (g, w, h, a = 0.1) => {
  g.globalAlpha = a; g.strokeStyle = '#000'; g.lineWidth = 1.2;
  for (let y = 0; y < h; y += 7) for (let x = 0; x < w; x += 8) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 4, y + 6); g.lineTo(x + 8, y); g.stroke(); }
  g.globalAlpha = 1;
};
// a sock's knit: n bands of a and b (rings round the leg and the foot)
const sockTex = (a, b, n = 5) => once('sock' + a + b + n, () => canvasTex(128, 256, (g, w, h) => {
  for (let k = 0; k < n * 2; k++) { g.fillStyle = k % 2 ? b : a; g.fillRect(0, Math.floor(k * h / (n * 2)), w, Math.ceil(h / (n * 2)) + 1); }
  knit(g, w, h);
}));
const argyleTex = () => once('argyle', () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#5a3a8a'; g.fillRect(0, 0, w, h);
  const dia = (cx, cy, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(cx, cy - 64); g.lineTo(cx + 32, cy); g.lineTo(cx, cy + 64); g.lineTo(cx - 32, cy); g.closePath(); g.fill(); };
  for (let r = -1; r < 3; r++) for (let c = 0; c < 5; c++) dia(c * 64 + (r % 2 ? 32 : 0), r * 64 + 32, (r + c) % 2 ? '#3ecf8e' : '#ffd34d');
  g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 3; g.setLineDash([8, 8]);
  for (let k = -4; k < 8; k++) { g.beginPath(); g.moveTo(k * 64, 0); g.lineTo(k * 64 + 128, h); g.stroke(); g.beginPath(); g.moveTo(k * 64 + 128, 0); g.lineTo(k * 64, h); g.stroke(); }
  g.setLineDash([]); knit(g, w, h);
}, { repeat: [2, 1] }));
const plainTex = (c) => once('plain' + c, () => canvasTex(64, 128, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); knit(g, w, h, 0.14); }));
// Dad's cat sock: white with an orange cat face
const catTex = () => once('catsock', () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#f4f0e8'; g.fillRect(0, 0, w, h);
  for (const cx of [64, 192]) {
    const cy = 140;
    g.fillStyle = '#ff9a3c'; g.beginPath(); g.arc(cx, cy, 42, 0, 6.3); g.fill();
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 38, cy - 18); g.lineTo(cx + s * 34, cy - 62); g.lineTo(cx + s * 10, cy - 38); g.fill(); }
    g.fillStyle = '#1a1a1a'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 15, cy - 6, 5, 9, 0, 0, 6.3); g.fill(); }
    g.fillStyle = '#ff6f91'; g.beginPath(); g.moveTo(cx - 6, cy + 8); g.lineTo(cx + 6, cy + 8); g.lineTo(cx, cy + 15); g.fill();
    g.strokeStyle = '#1a1a1a'; g.lineWidth = 2.5; for (const s of [-1, 1]) for (const d of [-6, 4]) { g.beginPath(); g.moveTo(cx + s * 14, cy + 12 + d * 0.3); g.lineTo(cx + s * 50, cy + 6 + d); g.stroke(); }
  }
  knit(g, w, h, 0.08);
}));
const MOUTH = {
  smile: (g, w, h) => { g.lineWidth = 11; g.strokeStyle = '#2a1520'; g.lineCap = 'round'; g.beginPath(); g.arc(w / 2, h * 0.18, w * 0.3, 0.55, Math.PI - 0.55); g.stroke(); },
  flat: (g, w, h) => { g.lineWidth = 10; g.strokeStyle = '#2a1520'; g.lineCap = 'round'; g.beginPath(); g.arc(w / 2, -h * 0.2, w * 0.42, 1.2, Math.PI - 1.2); g.stroke(); },
  sad: (g, w, h) => { g.lineWidth = 11; g.strokeStyle = '#2a1520'; g.lineCap = 'round'; g.beginPath(); g.arc(w / 2, h * 0.95, w * 0.28, Math.PI + 0.65, -0.65); g.stroke(); },
  open: (g, w, h) => {
    g.fillStyle = '#4a1a2a'; g.beginPath(); g.moveTo(w * 0.14, h * 0.28); g.quadraticCurveTo(w / 2, h * 0.36, w * 0.86, h * 0.28); g.quadraticCurveTo(w * 0.8, h * 0.95, w / 2, h * 0.95); g.quadraticCurveTo(w * 0.2, h * 0.95, w * 0.14, h * 0.28); g.fill();
    g.fillStyle = '#ff6f8a'; g.beginPath(); g.ellipse(w / 2, h * 0.8, w * 0.2, h * 0.12, 0, 0, 6.3); g.fill();
    g.fillStyle = '#ffffff'; g.fillRect(w * 0.3, h * 0.3, w * 0.4, h * 0.1);
  },
  o: (g, w, h) => { g.fillStyle = '#4a1a2a'; g.beginPath(); g.ellipse(w / 2, h / 2, w * 0.16, h * 0.3, 0, 0, 6.3); g.fill(); },
  grin: (g, w, h) => {
    g.fillStyle = '#4a1a2a'; g.beginPath(); g.moveTo(w * 0.1, h * 0.2); g.quadraticCurveTo(w / 2, h * 0.3, w * 0.9, h * 0.2); g.quadraticCurveTo(w / 2, h * 1.05, w * 0.1, h * 0.2); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(w * 0.16, h * 0.24); g.quadraticCurveTo(w / 2, h * 0.34, w * 0.84, h * 0.24); g.lineTo(w * 0.8, h * 0.36); g.quadraticCurveTo(w / 2, h * 0.46, w * 0.2, h * 0.36); g.fill();
  },
};
const mouthTex = (k) => once('mouth' + k, () => canvasTex(128, 96, (g, w, h) => { g.clearRect(0, 0, w, h); MOUTH[k](g, w, h); }));
const FACES = {
  neutral: { m: 'smile', eye: 1, brow: 0.0, by: 0 },
  happy: { m: 'grin', eye: 1, brow: 0.15, by: 0.06 },
  smile: { m: 'smile', eye: 1, brow: 0.1, by: 0.04 },
  talk: { m: 'open', eye: 1, brow: 0.12, by: 0.04 },
  sad: { m: 'sad', eye: 0.9, brow: -0.35, by: 0.02, look: [0, -0.05] },
  gasp: { m: 'o', eye: 1.25, brow: 0.25, by: 0.12 },
  yell: { m: 'open', eye: 1.15, brow: -0.3, by: 0 },
  closed: { m: 'grin', eye: 0.12, brow: 0.15, by: 0.06 },
  sleepy: { m: 'flat', eye: 0.35, brow: 0, by: 0 },
};
// A sock with a face. The pivot is under the heel; the foot points +z, and so does the face (on the front of the leg).
// The leg ("upper") bends at the ankle: pose.lean (forward), .tilt (sideways), .twist.
export class Sock {
  constructor(o = {}) {
    this.o = { a: '#e0453a', b: '#ffffff', n: 5, toe: 0x2f6ad6, heel: 0x2f6ad6, cuff: 0x2f6ad6, tex: null, scale: 0.5, face: true, ...o };
    const O = this.o;
    const root = (this.root = new THREE.Group()); root.visible = false;
    const tex = O.tex || sockTex(O.a, O.b, O.n);
    const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, side: THREE.DoubleSide });
    this.mat = m;
    const foot = new THREE.Mesh(geo('sockFoot', () => new THREE.CapsuleGeometry(0.68, 1.3, 6, 18)), m); foot.rotation.x = Math.PI / 2; foot.position.set(0, 0.68, 0.75); root.add(foot);
    const tm = mat(O.toe, { roughness: 0.95 }), hm = mat(O.heel, { roughness: 0.95 });
    const toe = new THREE.Mesh(geo('sockToe', () => new THREE.SphereGeometry(0.71, 18, 12)), tm); toe.position.set(0, 0.68, 1.5); toe.scale.set(1, 1, 0.92); root.add(toe);
    const heel = new THREE.Mesh(geo('sockToe', () => new THREE.SphereGeometry(0.71, 18, 12)), hm); heel.position.set(0, 0.7, 0.02); root.add(heel);
    const up = (this.upper = new THREE.Group()); up.position.y = 0.7; root.add(up);
    const leg = new THREE.Mesh(geo('sockLeg', () => new THREE.CylinderGeometry(0.72, 0.72, 3.2, 22, 1, true)), m); leg.position.y = 1.6; up.add(leg);
    const inner = new THREE.Mesh(geo('sockIn', () => new THREE.CircleGeometry(0.7, 20)), mat(0x2a1a24)); inner.rotation.x = -Math.PI / 2; inner.position.y = 2.7; up.add(inner);
    const cuff = new THREE.Mesh(geo('sockCuff', () => new THREE.TorusGeometry(0.74, 0.15, 8, 24)), mat(O.cuff, { roughness: 0.9 })); cuff.rotation.x = Math.PI / 2; cuff.position.y = 3.18; up.add(cuff);
    for (const q of [foot, toe, heel, leg, cuff]) q.castShadow = true;
    this.parts = { foot, toe, heel, leg, cuff };
    // the face
    const f = (this.faceG = new THREE.Group()); f.position.y = 2.15; up.add(f); f.visible = O.face;
    this.eyes = []; this.pupils = [];
    for (const s of [-1, 1]) {
      const eg = new THREE.Group(); eg.position.set(s * 0.29, 0.16, 0.6); eg.rotation.y = s * 0.42; f.add(eg);
      const wh = new THREE.Mesh(geo('sEye', () => new THREE.SphereGeometry(0.25, 16, 12)), mat(0xffffff, { roughness: 0.3 })); wh.scale.set(1, 1.18, 0.6); eg.add(wh);
      const pu = new THREE.Mesh(geo('sPup', () => new THREE.SphereGeometry(0.13, 12, 10)), mat(0x1a1420, { roughness: 0.2 })); pu.position.z = 0.1; pu.scale.set(1, 1.15, 0.6); eg.add(pu);
      const sh = new THREE.Mesh(geo('sShine', () => new THREE.SphereGeometry(0.045, 8, 6)), mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.6 })); sh.position.set(0.05, 0.06, 0.07); pu.add(sh);
      const br = box(f, 0.34, 0.07, 0.06, 0x2a1a24, s * 0.29, 0.52, 0.66, { r: 0.03, cast: false }); br.userData.s = s;
      this.eyes.push(eg); this.pupils.push(pu); (this.brows ??= []).push(br);
      const ck = new THREE.Mesh(geo('sCheek', () => new THREE.CircleGeometry(0.11, 14)), new THREE.MeshBasicMaterial({ color: 0xff8fb0, transparent: true, opacity: 0.75 }));
      ck.position.set(s * 0.5, -0.2, Math.sqrt(0.72 * 0.72 - 0.25) + 0.012); ck.rotation.y = s * 0.77; f.add(ck);
    }
    this.mouthM = new THREE.MeshBasicMaterial({ map: mouthTex('smile'), transparent: true, depthWrite: false, alphaTest: 0.05 });
    this.mouth = new THREE.Mesh(geo('sMouth', () => new THREE.PlaneGeometry(0.66, 0.5)), this.mouthM); this.mouth.position.set(0, -0.36, 0.745); this.mouth.renderOrder = 2; f.add(this.mouth);
    if (O.hat) {   // a little black top hat with a red band
      const h = (this.hat = new THREE.Group()); h.position.y = 3.25; h.rotation.z = -0.12; up.add(h);
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.66, 1.3, 20), mat(0x1c1a22, { roughness: 0.5 })); c.position.y = 0.75; h.add(c);
      const b = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.1, 22), mat(0x1c1a22, { roughness: 0.5 })); b.position.y = 0.12; h.add(b);
      const bd = new THREE.Mesh(new THREE.CylinderGeometry(0.67, 0.67, 0.22, 20), mat(0xd0303a)); bd.position.y = 0.32; h.add(bd);
      h.traverse((q) => { if (q.isMesh) q.castShadow = true; });
    }
    if (O.monocle) {
      const mo = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.04, 8, 24), mat(0xffc840, { metalness: 0.8, roughness: 0.25 })); mo.position.z = 0.14; this.eyes[1].add(mo);
      const gl = new THREE.Mesh(new THREE.CircleGeometry(0.28, 20), new THREE.MeshBasicMaterial({ color: 0xd8f0ff, transparent: true, opacity: 0.25, depthWrite: false })); gl.position.z = 0.15; this.eyes[1].add(gl);
      const ch = box(f, 0.035, 0.9, 0.035, 0xffc840, 0.52, -0.3, 0.58, { r: 0.01, matOpts: { metalness: 0.8, roughness: 0.25 } }); ch.rotation.z = 0.35;
    }
    if (O.mustache) {
      for (const s of [-1, 1]) {
        const mu = new THREE.Mesh(geo('stache', () => new THREE.CapsuleGeometry(0.1, 0.36, 4, 10)), mat(0xd8d8e0, { roughness: 0.9 }));
        mu.rotation.z = s * 1.2; mu.position.set(s * 0.22, -0.12, 0.74); f.add(mu);
        const cu = new THREE.Mesh(geo('stacheC', () => new THREE.SphereGeometry(0.1, 10, 8)), mat(0xd8d8e0, { roughness: 0.9 })); cu.position.set(s * 0.44, -0.0, 0.68); f.add(cu);
      }
      this.mouth.position.y = -0.46;
    }
    this.setFace('neutral');
  }
  at(x, y, z, ry = 0) { this.root.position.set(x, y, z); this.root.rotation.set(0, ry, 0); return this; }
  setFace(k) {
    const F = FACES[k] || FACES.neutral; this.face = k;
    const t = mouthTex(F.m); if (this.mouthM.map !== t) { this.mouthM.map = t; this.mouthM.needsUpdate = true; }
    this.eyes.forEach((e) => e.scale.set(1, F.eye, 1));
    this.brows.forEach((b) => { b.rotation.z = -b.userData.s * F.brow; b.position.y = 0.52 + F.by; });
    const L = F.look || [0, 0]; this.pupils.forEach((p) => p.position.set(L[0], L[1], 0.1));
  }
  // pose: { hop: height, squash: y-scale (1 = none), lean, tilt, twist, talk: 0..1, look: [x, y], blink }
  pose(p = {}) {
    const s = this.o.scale, sq = p.squash ?? 1;
    this.root.scale.set(s / Math.sqrt(sq), s * sq, s / Math.sqrt(sq));
    this.root.position.y += (p.hop || 0);
    this.upper.rotation.set(p.lean || 0, p.twist || 0, p.tilt || 0);
    if (p.talk != null) this.mouth.scale.set(1 + p.talk * 0.1, 0.55 + p.talk * 0.75, 1);
    else this.mouth.scale.set(1, 1, 1);
    if (p.look) this.pupils.forEach((q) => q.position.set(p.look[0] * 0.08, p.look[1] * 0.08, 0.1));
    if (p.blink) this.eyes.forEach((e) => (e.scale.y = Math.min(e.scale.y, 0.1)));
    return this;
  }
}
// a sock hop: returns { hop, squash } for a hop of height h every period seconds
export const hopP = (T, period = 0.5, h = 1.2, ph = 0) => {
  const u = ((T / period + ph) % 1 + 1) % 1, a = Math.sin(u * Math.PI);
  return { hop: a * h, squash: u < 0.08 ? 0.82 : u > 0.92 ? 0.85 : 1 + a * 0.12 };
};

// many socks without faces, lying about: one merged body per colour scheme (InstancedMesh)
const pileSock = () => geo('pileSock', () => {
  const foot = new THREE.CapsuleGeometry(0.68, 1.3, 3, 10); foot.rotateX(Math.PI / 2); foot.translate(0, 0.68, 0.75);
  const leg = new THREE.CylinderGeometry(0.72, 0.72, 3.0, 12, 1, false); leg.translate(0, 2.2, 0);
  return mergeGeometries([foot.toNonIndexed(), leg.toNonIndexed()]);
});
export const SCHEMES = [['#e0453a', '#ffffff'], ['#3ecf8e', '#ffffff'], ['#ffd34d', '#8e44ad'], ['#2f8fd6', '#ffd34d'], ['#ff8fb0', '#ffffff'],
  ['#ff9a3c', '#2f8fd6'], ['#8a8a96', '#8a8a96'], ['#2a2a34', '#2a2a34'], ['#b68cf0', '#ffffff'], ['#6ac8ff', '#ff5c8a']];
function sockPile(p, spots, seed = 3) {
  // spots: [[x, y, z, rx, ry, rz, s], ...]; split across the colour schemes
  const r = rng(seed), per = SCHEMES.map(() => []);
  spots.forEach((q, k) => per[Math.floor(r() * SCHEMES.length)].push(q));
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), Sc = new THREE.Vector3();
  per.forEach((list, i) => {
    if (!list.length) return;
    const [a, b] = SCHEMES[i];
    const im = new THREE.InstancedMesh(pileSock(), new THREE.MeshStandardMaterial({ map: sockTex(a, b, 4 + (i % 3)), roughness: 0.95 }), list.length);
    list.forEach(([x, y, z, rx, ry, rz, s], k) => { P.set(x, y, z); Q.setFromEuler(E.set(rx, ry, rz)); Sc.setScalar(s); M.compose(P, Q, Sc); im.setMatrixAt(k, M); });
    im.castShadow = false; im.receiveShadow = true; p.add(im);
  });
}

// ======================= textures =======================
const quiltTex = () => once('quilt', () => canvasTex(512, 512, (g, w, h) => {
  const cols = ['#c8b0f0', '#ffc0dc', '#b8f0d8', '#ffd8b8', '#b8dcff', '#e8c8ff', '#fff0b0'];
  const r = rng(11), n = 4, s = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    g.fillStyle = cols[Math.floor(r() * cols.length)]; g.fillRect(i * s, j * s, s, s);
    if (r() < 0.4) { g.fillStyle = 'rgba(255,255,255,0.35)'; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(i * s + 16 + r() * (s - 32), j * s + 16 + r() * (s - 32), 6, 0, 6.3); g.fill(); } }
  }
  g.strokeStyle = 'rgba(90,60,120,0.45)'; g.lineWidth = 3; g.setLineDash([10, 8]);
  for (let k = 0; k <= n; k++) { g.beginPath(); g.moveTo(k * s + 6, 0); g.lineTo(k * s + 6, h); g.stroke(); g.beginPath(); g.moveTo(0, k * s + 6); g.lineTo(w, k * s + 6); g.stroke(); }
  g.setLineDash([]); knit(g, w, h, 0.06);
}, { repeat: [60, 60] }));
// a mountain of tiny socks, drawn flat (for the far hills); base: the colour peeking through
const sockScatterTex = (base, seed = 5) => once('scatter' + base + seed, () => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  const r = rng(seed), cols = SCHEMES.flat();
  for (let k = 0; k < 230; k++) {
    const x = r() * w, y = r() * h, a = r() * 6.3, s = 0.7 + r() * 0.5, c1 = cols[Math.floor(r() * cols.length)], c2 = cols[Math.floor(r() * cols.length)];
    for (const [dx, dy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) {
      if (Math.abs(x + dx - w / 2) > w / 2 + 40 || Math.abs(y + dy - h / 2) > h / 2 + 40) continue;
      g.save(); g.translate(x + dx, y + dy); g.rotate(a); g.scale(s, s);
      g.fillStyle = 'rgba(40,20,60,0.25)'; g.beginPath(); g.roundRect(-9, -26, 20, 40, 8); g.fill();
      g.fillStyle = c1; g.beginPath(); g.roundRect(-11, -30, 20, 40, 7); g.fill(); g.beginPath(); g.roundRect(-11, -2, 34, 16, 8); g.fill();
      g.fillStyle = c2; for (let q = 0; q < 3; q++) g.fillRect(-11, -26 + q * 10, 20, 4);
      g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(-8, -29, 4, 32);
      g.restore();
    }
  }
}, { repeat: [6, 3] }));
const lintTex = () => once('lint', () => canvasTex(256, 256, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8a84b8'); gr.addColorStop(0.5, '#a49cd0'); gr.addColorStop(1, '#8a84b8'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(230,240,255,0.55)'; g.lineWidth = 3; for (let k = 0; k < 14; k++) { const y = 10 + k * 18; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x / 40 + k) * 4); g.stroke(); }
  const r = rng(21);
  for (let k = 0; k < 700; k++) {
    const x = r() * w, y = r() * h, l = 8 + r() * 26, a = (r() - 0.5) * 0.9;
    g.strokeStyle = r() < 0.5 ? `rgba(255,255,255,${0.2 + r() * 0.4})` : `rgba(110,90,140,${0.15 + r() * 0.3})`; g.lineWidth = 1 + r() * 2;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y + Math.sin(a) * l * 0.5 + (r() - 0.5) * 8, x + l, y + Math.sin(a) * l); g.stroke();
  }
  for (let k = 0; k < 18; k++) { g.fillStyle = ['rgba(255,150,190,0.5)', 'rgba(130,200,255,0.5)', 'rgba(255,230,120,0.5)'][k % 3]; g.beginPath(); g.arc(r() * w, r() * h, 2 + r() * 3, 0, 6.3); g.fill(); }
}, { repeat: [40, 1.2] }));
const fuzzTex = () => once('fuzz', () => canvasTex(128, 128, (g, w, h) => {
  g.fillStyle = '#d8d0e4'; g.fillRect(0, 0, w, h);
  const r = rng(23); for (let k = 0; k < 500; k++) { g.strokeStyle = r() < 0.6 ? 'rgba(255,255,255,0.6)' : 'rgba(120,100,150,0.35)'; g.lineWidth = 1; const x = r() * w, y = r() * h, a = r() * 6.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7); g.stroke(); }
}));
const FABRICS = ['denim', 'plaid', 'stripe', 'towel', 'polka', 'tee'];
const fabricTex = (k) => once('fab' + k, () => canvasTex(256, 128, (g, w, h) => {
  if (k === 'denim') { g.fillStyle = '#3a66b0'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,0.12)'; for (let x = -h; x < w; x += 4) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + h, h); g.stroke(); } g.strokeStyle = '#ffb84a'; g.setLineDash([8, 6]); g.lineWidth = 3; g.strokeRect(10, 10, w - 20, h - 20); g.setLineDash([]); }
  else if (k === 'plaid') { g.fillStyle = '#d8403a'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(30,30,40,0.35)'; for (let x = 0; x < w; x += 48) g.fillRect(x, 0, 16, h); for (let y = 0; y < h; y += 48) g.fillRect(0, y, w, 16); g.fillStyle = 'rgba(255,255,255,0.35)'; for (let x = 24; x < w; x += 48) g.fillRect(x, 0, 3, h); for (let y = 24; y < h; y += 48) g.fillRect(0, y, w, 3); }
  else if (k === 'stripe') { for (let y = 0; y < h; y += 16) { g.fillStyle = (y / 16) % 2 ? '#ffffff' : '#3ecf8e'; g.fillRect(0, y, w, 16); } }
  else if (k === 'towel') { g.fillStyle = '#ffb0c8'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.fillRect(0, h * 0.62, w, 10); g.fillRect(0, h * 0.75, w, 5); knit(g, w, h, 0.12); }
  else if (k === 'polka') { g.fillStyle = '#ffd34d'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; for (let y = 12; y < h; y += 28) for (let x = (y / 28) % 2 ? 26 : 12; x < w; x += 28) { g.beginPath(); g.arc(x, y, 7, 0, 6.3); g.fill(); } }
  else { g.fillStyle = '#8e6ad8'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(0, h / 2 - 2, w, 4); knit(g, w, h, 0.08); }
}));
const swirlTex = () => once('swirl', () => canvasTex(256, 256, (g, w, h) => {
  const cols = ['#7a4ad8', '#ff7ab8', '#5ac8ff', '#ffd34d', '#ffffff', '#b68cf0'];
  for (let k = 0; k < 12; k++) { g.fillStyle = cols[k % cols.length]; g.beginPath(); g.moveTo(k * 32 - 64, 0); g.lineTo(k * 32 - 32, 0); g.lineTo(k * 32 + 32, h); g.lineTo(k * 32, h); g.closePath(); g.fill(); }
  const r = rng(4); g.fillStyle = 'rgba(255,255,255,0.8)'; for (let k = 0; k < 40; k++) { g.beginPath(); g.arc(r() * w, r() * h, 1 + r() * 2.5, 0, 6.3); g.fill(); }
}, { repeat: [3, 6] }));
// what's seen through the open dryer door from the Land: the drum, and warm light beyond
const portholeTex = (k = 'open') => once('porthole' + k, () => canvasTex(512, 512, (g, w, h) => {
  const c = w / 2;
  g.fillStyle = '#5a5a6a'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 6; i++) { g.strokeStyle = i % 2 ? '#8a8a9a' : '#a8a8b8'; g.lineWidth = 16; g.beginPath(); g.arc(c, c, 236 - i * 22, 0, 6.3); g.stroke(); }
  g.fillStyle = 'rgba(30,30,40,0.6)'; for (let i = 0; i < 70; i++) { const a = (i / 70) * 6.283; for (let q = 0; q < 2; q++) { g.beginPath(); g.arc(c + Math.cos(a) * (200 - q * 40), c + Math.sin(a) * (200 - q * 40), 4, 0, 6.3); g.fill(); } }
  const gr = g.createRadialGradient(c, c, 10, c, c, 130); gr.addColorStop(0, '#fffbe8'); gr.addColorStop(0.6, '#ffe8b0'); gr.addColorStop(1, 'rgba(255,220,150,0.0)');
  g.fillStyle = gr; g.beginPath(); g.arc(c, c, 135, 0, 6.3); g.fill();
  for (const a of [0.3, 2.4, 4.5]) { g.fillStyle = '#c8c8d4'; g.save(); g.translate(c, c); g.rotate(a); g.beginPath(); g.roundRect(150, -16, 70, 32, 12); g.fill(); g.restore(); }
}));
const digitT = (text, col = '#5aff8a') => once('dig' + text + col, () => canvasTex(256, 96, (g, w, h) => {
  g.fillStyle = '#10141a'; g.fillRect(0, 0, w, h); g.fillStyle = col; g.font = '700 62px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 3);
}));
const signTexS = (lines, bg = '#a8703a', fg = '#ffffff') => once('ssign' + lines.join('|'), () => canvasTex(512, 320, (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(60,30,10,0.35)'; g.lineWidth = 3; for (let y = 20; y < h; y += 40) { g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + 8, w * 0.6, y - 8, w, y + 4); g.stroke(); }
  g.strokeStyle = '#6a3a1a'; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((t, k) => { g.font = `900 ${k === 0 ? 58 : 46}px Montserrat, ${EMOJI}`; g.fillText(t, w / 2, h * (lines.length === 3 ? [0.26, 0.54, 0.79][k] : [0.36, 0.7][k])); });
}));
const scoreTex = (a, b) => once('score' + a + b, () => canvasTex(512, 256, (g, w, h) => {
  g.fillStyle = '#1a1a22'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#e0453a'; g.font = '900 54px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HOME', 130, 50);
  g.fillStyle = '#2f8fd6'; g.fillText('AWAY', 382, 50);
  g.fillStyle = '#ffd34d'; g.font = '900 130px Montserrat'; g.fillText(String(a), 130, 160); g.fillText(String(b), 382, 160);
  g.fillStyle = '#ffffff'; g.font = '900 60px Montserrat'; g.fillText(':', 256, 160);
}));
const mintWall = () => once('mintwall', () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#cdeee2'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.55)';
  for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 10, h);
}, { repeat: [6, 3] }));
const navyWall = () => once('navywall', () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#5a8ad8'; g.fillRect(0, 0, w, h);
  const r = rng(8);
  for (let k = 0; k < 14; k++) { const x = r() * w, y = r() * h; g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.arc(x, y, 9, 0, 6.3); g.fill(); g.fillStyle = 'rgba(30,30,40,0.8)'; for (let q = 0; q < 5; q++) { const a = q / 5 * 6.283; g.beginPath(); g.arc(x + Math.cos(a) * 5, y + Math.sin(a) * 5, 2, 0, 6.3); g.fill(); } }
}, { repeat: [4, 2] }));
const jerseyTex = () => once('jersey', () => canvasTex(256, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.fillStyle = '#e0453a'; g.beginPath(); g.moveTo(70, 20); g.lineTo(186, 20); g.lineTo(250, 70); g.lineTo(220, 110); g.lineTo(196, 92); g.lineTo(196, 250); g.lineTo(60, 250); g.lineTo(60, 92); g.lineTo(36, 110); g.lineTo(6, 70); g.closePath(); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128, 22, 24, 0, Math.PI); g.fill(); g.fillRect(6, 66, 46, 8); g.fillRect(204, 66, 46, 8);
  g.font = '900 110px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('10', 128, 160);
}));

// ======================= props =======================
// a front-loading machine (6 wide, 7 tall, 6.4 deep); the round door (hinged on its left) on the front, centre y = 3.3
function machine(p, x, zBack, { dryer = false } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, zBack + 3.2); p.add(g);
  const white = mat(0xf6f6fa, { roughness: 0.32 });
  // the shell (no front face: the drum shows through the round hole in the front panel)
  for (const [w, h, d, x, y, z] of [[6, 7, 0.3, 0, 3.5, -3.05], [0.3, 7, 6.4, -2.85, 3.5, 0], [0.3, 7, 6.4, 2.85, 3.5, 0], [6, 0.3, 6.4, 0, 6.85, 0], [6, 0.3, 6.4, 0, 0.15, 0]]) box(g, w, h, d, 0, x, y, z, { r: 0.12, material: white });
  const fsh = once('machFront', () => {
    const s = new THREE.Shape(), hw = 3, hh = 3.5, rr = 0.45;
    s.moveTo(-hw + rr, -hh); s.lineTo(hw - rr, -hh); s.quadraticCurveTo(hw, -hh, hw, -hh + rr); s.lineTo(hw, hh - rr); s.quadraticCurveTo(hw, hh, hw - rr, hh);
    s.lineTo(-hw + rr, hh); s.quadraticCurveTo(-hw, hh, -hw, hh - rr); s.lineTo(-hw, -hh + rr); s.quadraticCurveTo(-hw, -hh, -hw + rr, -hh);
    const ho = new THREE.Path(); ho.absarc(0, 3.3 - 3.5, 1.85, 0, Math.PI * 2, true); s.holes.push(ho);
    return new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 2, curveSegments: 40 });
  });
  const fp = new THREE.Mesh(fsh, white); fp.position.set(0, 3.5, 2.9); fp.castShadow = fp.receiveShadow = true; g.add(fp);
  box(g, 5.7, 1.2, 0.25, 0xdfe5ee, 0, 6.2, 3.15, { r: 0.1 });
  for (const [kx, c] of [[-2.0, 0xc0c8d4], [-1.1, 0xc0c8d4]]) { const k = new THREE.Mesh(geo('knob', () => new THREE.CylinderGeometry(0.34, 0.34, 0.3, 18)), mat(c, { roughness: 0.3 })); k.rotation.x = Math.PI / 2; k.position.set(kx, 6.2, 3.35); g.add(k); }
  const disp = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.64), new THREE.MeshBasicMaterial({ map: digitT(dryer ? '0:42' : '1:05'), toneMapped: false })); disp.position.set(0.6, 6.2, 3.29); g.add(disp);
  const led = new THREE.Mesh(geo('led', () => new THREE.SphereGeometry(0.16, 10, 8)), new THREE.MeshBasicMaterial({ color: 0x5aff8a, toneMapped: false })); led.position.set(2.1, 6.2, 3.3); g.add(led);
  // the opening: a dark ring and the steel drum behind it
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.22, 10, 40), mat(0xc8ced8, { roughness: 0.3, metalness: 0.3 })); rim.position.set(0, 3.3, 3.2); g.add(rim);
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 5.2, 32, 1, true), new THREE.MeshStandardMaterial({ map: once('drumT', () => canvasTex(256, 128, (q, w, h) => { q.fillStyle = '#9aa0ae'; q.fillRect(0, 0, w, h); q.fillStyle = '#6a7080'; for (let y = 8; y < h; y += 14) for (let x = 6 + (y % 28 ? 7 : 0); x < w; x += 14) { q.beginPath(); q.arc(x, y, 3, 0, 6.3); q.fill(); } }, { repeat: [3, 1] })), roughness: 0.4, side: THREE.BackSide }));
  drum.rotation.x = Math.PI / 2; drum.position.set(0, 3.3, 0.55); g.add(drum);
  const back = new THREE.Mesh(new THREE.CircleGeometry(1.8, 32), mat(0x7a8090, { roughness: 0.5 })); back.position.set(0, 3.3, -2.0); g.add(back);
  for (let k = 0; k < 3; k++) { const fin = box(g, 0.5, 0.45, 4.6, 0xb8bec8, 0, 0, 0.6, { r: 0.12 }); const a = k * 2.094 + 0.4; fin.position.set(Math.cos(a) * 1.6, 3.3 + Math.sin(a) * 1.6, 0.6); fin.rotation.z = a; }
  // the door: a chrome ring, tinted glass, a handle; pivot on its left edge
  const door = new THREE.Group(); door.position.set(-2.15, 3.3, 3.34); g.add(door);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.36, 12, 44), mat(0xe8ecf2, { roughness: 0.22, metalness: 0.35 })); ring.position.x = 2.15; door.add(ring);
  const glassM = new THREE.MeshStandardMaterial({ color: 0x8ab0d8, transparent: true, opacity: 0.22, roughness: 0.05, depthWrite: false });
  const gl = new THREE.Mesh(new THREE.CircleGeometry(1.8, 40), glassM); gl.position.set(2.15, 0, 0.05); door.add(gl);
  const sheen = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 2.6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, depthWrite: false })); sheen.position.set(2.7, 0.2, 0.08); sheen.rotation.z = -0.6; door.add(sheen);
  box(door, 0.4, 1.2, 0.4, 0xc8ced8, 4.1, 0, 0.1, { r: 0.12 });
  // the swirl inside (the magic; hidden), and its light
  const swirl = new THREE.Mesh(new THREE.CircleGeometry(1.78, 40), new THREE.MeshBasicMaterial({ map: once('swirlDisc', () => canvasTex(256, 256, (q, w, h) => {
    const c = w / 2; for (let r = 128; r > 0; r -= 2) { const a = r / 128; q.fillStyle = `hsl(${(r * 5) % 360}, 80%, ${60 + 30 * (1 - a)}%)`; q.beginPath(); q.arc(c, c, r, 0, 6.3); q.fill(); }
    q.strokeStyle = 'rgba(255,255,255,0.9)'; q.lineWidth = 7; for (let k = 0; k < 5; k++) { q.beginPath(); for (let t = 0; t < 1; t += 0.02) { const a = k * 1.2566 + t * 7, rr = t * 124; q.lineTo(c + Math.cos(a) * rr, c + Math.sin(a) * rr); } q.stroke(); }
  })), toneMapped: false, transparent: true })); swirl.position.set(0, 3.3, -1.9); swirl.visible = false; g.add(swirl);
  const light = new THREE.PointLight(0xc88aff, 0, 14, 1.4); light.position.set(0, 3.3, 3.8); g.add(light);
  return { g, door, swirl, light, led, disp, front: zBack + 6.4 };
}
// a woven laundry basket (an open box with a wicker texture) with clothes inside
function basket(p, x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  const wick = new THREE.MeshStandardMaterial({ map: once('wicker', () => canvasTex(128, 128, (q, w, h) => { q.fillStyle = '#d8b070'; q.fillRect(0, 0, w, h); q.strokeStyle = '#a87a3a'; q.lineWidth = 3; for (let y = 0; y < h; y += 12) { q.beginPath(); for (let x = 0; x <= w; x += 8) q.lineTo(x, y + ((x / 8) % 2 ? 3 : -3)); q.stroke(); } for (let x = 0; x < w; x += 16) { q.fillStyle = 'rgba(120,80,30,0.25)'; q.fillRect(x, 0, 3, h); } })), roughness: 0.9 });
  for (const [w, d, bx, bz] of [[4.4, 0.25, 0, 1.6], [4.4, 0.25, 0, -1.6], [0.25, 3.4, 2.1, 0], [0.25, 3.4, -2.1, 0]]) box(g, w, 2.4, d, 0, bx, 1.2, bz, { r: 0.08, material: wick });
  box(g, 4.2, 0.2, 3.2, 0, 0, 0.1, 0, { r: 0.05, material: wick });
  const r = rng(5);
  for (let k = 0; k < 7; k++) { const f = FABRICS[k % 6]; const c = box(g, 1.6 + r() * 0.8, 0.6, 1.3 + r() * 0.5, 0, -1.2 + (k % 3) * 1.2, 2.2 + Math.floor(k / 3) * 0.35, -0.8 + (k % 2) * 1.4, { r: 0.25, material: new THREE.MeshStandardMaterial({ map: fabricTex(f), roughness: 0.9 }) }); c.rotation.set((r() - 0.5) * 0.5, r() * 3, (r() - 0.5) * 0.5); }
  return g;
}
// a little sock lying flat (for the clothesline, the board, the floor): returns a group, the foot pointing +x
function flatSock(scheme, s = 1) {
  const [a, b] = scheme;
  const g = new THREE.Group(); g.scale.setScalar(s);
  const m = new THREE.MeshStandardMaterial({ map: sockTex(a, b, 4), roughness: 0.95 });
  const leg = new THREE.Mesh(geo('fsLeg', () => new THREE.CapsuleGeometry(0.32, 1.2, 4, 10)), m); leg.position.y = 0.2; g.add(leg);
  const foot = new THREE.Mesh(geo('fsFoot', () => new THREE.CapsuleGeometry(0.32, 0.7, 4, 10)), m); foot.rotation.z = Math.PI / 2; foot.position.set(0.45, -0.55, 0); g.add(foot);
  for (const q of [leg, foot]) { q.scale.z = 0.55; q.castShadow = true; }
  return g;
}

// ======================= HOME: the laundry room (origin) and my bedroom (x = BR.x) =======================
function laundryRoom(scene, S) {
  const { W, D, H } = LR;
  const R6 = room6(scene, 0, 0, { W, D, H, wallMat: new THREE.MeshStandardMaterial({ map: mintWall(), roughness: 0.9 }), floor: 'tile', floorColor: 0xf4f0ff });
  // the window on the left wall (its sky switches day/night)
  S.lrWin = fakeWindow(scene, -W / 2 + 0.32, 8.4, -2, Math.PI / 2, 6.0, 5.0, 'day');
  S.lrSky = S.lrWin.children[0].material;
  S.washer = machine(scene, WASHER[0], WASHER[1]);
  S.dryer = machine(scene, DRYER[0], DRYER[1], { dryer: true });
  // a counter over the machines? no: a shelf with detergent, a plant
  box(scene, 14, 0.4, 2.2, 0xffffff, 0.2, 10.2, -D / 2 + 1.4, { r: 0.06 });
  for (const [x, c, h] of [[-5.2, 0x2f8fd6, 1.8], [-4.0, 0xff8fb0, 1.4], [-2.9, 0x3ecf8e, 1.6], [3.2, 0xffd34d, 1.2], [4.2, 0xb68cf0, 1.7]]) { box(scene, 0.9, h, 0.9, c, x, 10.4 + h / 2, -D / 2 + 1.4, { r: 0.18 }); box(scene, 0.4, 0.4, 0.4, 0xffffff, x, 10.4 + h + 0.2, -D / 2 + 1.4, { r: 0.08 }); }
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.45, 0.9, 14), mat(0xe0753a)); pot.position.set(6.0, 10.85, -D / 2 + 1.4); scene.add(pot);
  for (let k = 0; k < 6; k++) { const l = new THREE.Mesh(geo('leafS', () => new THREE.SphereGeometry(0.4, 8, 6)), mat(0x4fae45)); l.scale.set(0.5, 1.2, 0.5); l.position.set(6.0 + Math.cos(k) * 0.3, 11.7, -D / 2 + 1.4 + Math.sin(k) * 0.3); l.rotation.z = Math.cos(k) * 0.5; scene.add(l); }
  // the LOST SOCKS board (single socks pinned to it)
  box(scene, 7.2, 5.2, 0.3, 0xc89a62, 11.4, 8.4, -D / 2 + 0.5, { r: 0.05 });
  const bt = plane(scene, 6.4, 1.1, signTexS(['LOST SOCKS 😢'], '#fff4d8', '#c0303a'), 11.4, 10.3, -D / 2 + 0.7, 0, 0.12);
  bt.scale.y = 1;
  const r = rng(13);
  for (let k = 0; k < 6; k++) { const s = flatSock(SCHEMES[(k * 3) % SCHEMES.length], 0.62); s.position.set(9.0 + (k % 3) * 2.3, 6.9 + Math.floor(k / 3) * 1.9, -D / 2 + 0.8); s.rotation.z = (r() - 0.5) * 0.6; scene.add(s);
    const pin = new THREE.Mesh(geo('pinH', () => new THREE.SphereGeometry(0.13, 8, 6)), mat([0xe0453a, 0x2f8fd6, 0xffd34d][k % 3])); pin.position.set(s.position.x, s.position.y + 0.85, -D / 2 + 0.95); scene.add(pin); }
  // a clothesline across the right side with three socks pegged on it (all pairs: they're safe out here)
  box(scene, 0.3, 0.3, 0.3, 0x8a8f9a, W / 2 - 0.5, 11.4, -6, { r: 0.05 }); box(scene, 0.3, 0.3, 0.3, 0x8a8f9a, W / 2 - 0.5, 11.4, 6, { r: 0.05 });
  const lineM = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 12, 6), mat(0xffffff)); lineM.rotation.x = Math.PI / 2; lineM.position.set(W / 2 - 0.6, 11.3, 0); scene.add(lineM);
  for (let k = 0; k < 4; k++) { const s = flatSock(SCHEMES[[0, 0, 3, 3][k]], 0.7); s.position.set(W / 2 - 0.62, 10.4, -3.6 + k * 1.6 + (k > 1 ? 1.2 : 0)); s.rotation.y = Math.PI / 2; scene.add(s); box(scene, 0.14, 0.5, 0.2, 0xffd34d, W / 2 - 0.6, 11.2, s.position.z, { r: 0.03 }); }
  // the basket by the dryer, an ironing board folded against the wall, a mat
  S.basket = basket(scene, 10.0, -6.0, -0.3);
  box(scene, 1.4, 11, 0.3, 0xb8dcff, -12.6, 5.5, -10.2, { r: 0.4 }); box(scene, 0.2, 10, 0.2, 0x8a8f9a, -12.6, 5.0, -9.9, { r: 0.05 });
  K.rug(scene, 1.5, 1.5, 9, 5, 0xffc0dc);
  // the ceiling light
  S.lrLamp = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.3, 24), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4d8, emissiveIntensity: 1.0 })); S.lrLamp.position.set(0, H - 0.1, 0); scene.add(S.lrLamp);
  S.lrFill = new THREE.PointLight(0xfff0d8, 18, 40, 1.3); S.lrFill.position.set(0, 12, 4); scene.add(S.lrFill);
}
function bedroom(scene, S) {
  const { x: cx, W, D, H } = BR;
  room6(scene, cx, 0, { W, D, H, wallMat: new THREE.MeshStandardMaterial({ map: navyWall(), roughness: 0.92 }), floor: '#8fd0a0' });
  S.brWin = fakeWindow(scene, cx + 4, 8.6, -D / 2 + 0.32, 0, 6.0, 5.0, 'night');
  const { x: bx, z0, z1, w: bw } = BED, bl = z1 - z0, bzc = (z0 + z1) / 2;
  const wood = new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xc8905a, roughness: 0.6 });
  box(scene, bw, 1.4, bl, 0, bx, 1.1, bzc, { r: 0.1, material: wood });
  box(scene, bw - 0.3, 1.2, bl - 0.4, 0xffffff, bx, MATT_Y - 0.6, bzc + 0.1, { r: 0.25 });
  box(scene, bw + 0.6, 6.0, 0.6, 0, bx, 3.0, z0 + 0.3, { r: 0.25, material: wood });
  box(scene, bw + 0.6, 3.6, 0.6, 0, bx, 1.8, z1 + 0.1, { r: 0.2, material: wood });
  box(scene, 4.6, 0.8, 2.0, 0xffffff, bx, MATT_Y + 0.35, z0 + 1.7, { r: 0.36 });
  // a soccer-ball blanket (green with white balls) folded at the foot
  box(scene, bw + 0.2, 0.4, 3.6, 0, bx, MATT_Y + 0.15, z1 - 2.1, { r: 0.18, material: new THREE.MeshStandardMaterial({ map: once('ballBlanket', () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#3ecf8e'; g.fillRect(0, 0, w, h); for (let k = 0; k < 9; k++) { const x = 30 + (k % 3) * 95, y = 30 + Math.floor(k / 3) * 95; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 22, 0, 6.3); g.fill(); g.fillStyle = '#1a1a1a'; g.beginPath(); for (let q = 0; q < 5; q++) { const a = q / 5 * 6.283 - 1.57; g.lineTo(x + Math.cos(a) * 8, y + Math.sin(a) * 8); } g.fill(); } })), roughness: 0.9 }) });
  // the jersey laid out on the bed (where the lucky socks wait)
  const js = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), new THREE.MeshStandardMaterial({ map: jerseyTex(), transparent: true, alphaTest: 0.1, roughness: 0.9 })); js.rotation.x = -Math.PI / 2; js.rotation.z = Math.PI; js.position.set(bx, MATT_Y + 0.03, bzc - 0.4); scene.add(js);
  S.JERSEY = [bx, MATT_Y + 0.05, bzc - 0.4];
  // the nightstand and its lamp
  const nx = bx + bw / 2 + 2.0, nz = z0 + 1.6;
  box(scene, 2.8, 2.8, 2.6, 0xf4f4f4, nx, 1.4, nz, { r: 0.1 });
  const lb = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.45, 1.2, 14), mat(0xffd34d)); lb.position.set(nx, 3.4, nz - 0.3); scene.add(lb);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.9, 0.9, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0xfff1c8, emissive: 0xffd890, emissiveIntensity: 0.9, side: THREE.DoubleSide })); shade.position.set(nx, 4.4, nz - 0.3); scene.add(shade);
  S.brLamp = new THREE.PointLight(0xffc880, 34, 22, 1.5); S.brLamp.position.set(nx - 0.6, 5.2, nz + 1.4); scene.add(S.brLamp);
  // a trophy shelf, soccer posters, a ball, a goal-net toy box
  box(scene, 8, 0.3, 1.6, 0xffffff, cx + 9, 9.0, -D / 2 + 1.0, { r: 0.05 });
  for (const [x, h, c] of [[cx + 6.4, 1.6, 0xffd34d], [cx + 8.2, 2.2, 0xffd34d], [cx + 10.2, 1.3, 0xc8ced8], [cx + 11.8, 1.8, 0xd88a3a]]) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.2, h * 0.6, 14), mat(c, { metalness: 0.5, roughness: 0.3 })); cup.position.set(x, 9.15 + h * 0.4 + 0.3, -D / 2 + 1.0); scene.add(cup);
    box(scene, 0.7, 0.4, 0.7, 0x3a3a44, x, 9.35, -D / 2 + 1.0, { r: 0.06 });
  }
  plane(scene, 4.4, 5.6, posterTex(['GOAL!', '⚽', 'never quit'], '#e0453a', '#ffffff'), cx - W / 2 + 0.34, 8.4, -3, Math.PI / 2, 0.12);
  plane(scene, 4.4, 5.6, posterTex(['#10', '🏆', 'champs'], '#ffd34d', '#2b3a67'), cx - W / 2 + 0.34, 8.4, 3.8, Math.PI / 2, 0.12);
  S.brBall = new THREE.Mesh(new THREE.SphereGeometry(0.7, 18, 12), new THREE.MeshStandardMaterial({ map: soccerTex(), roughness: 0.5 })); S.brBall.position.set(cx + 5, 0.7, 4.5); S.brBall.castShadow = true; scene.add(S.brBall);
  box(scene, 4.2, 2.4, 2.4, 0x2f8fd6, cx + 11.5, 1.2, 6.5, { r: 0.15 }); box(scene, 4.4, 0.35, 2.6, 0xffffff, cx + 11.5, 2.5, 6.5, { r: 0.08 });
  K.rug(scene, cx + 1.5, 1.0, 11, 8, 0xffd34d);
  // under the bed: the dark gap and some stuff (a shoe, a block, a comic)
  box(scene, bw - 0.8, 1.2, bl - 1.2, 0x1a1626, bx, 0.75, bzc, { r: 0.05, cast: false });
  S.brFill = new THREE.PointLight(0x9ab0ff, 8, 46, 1.3); S.brFill.position.set(cx, 12, 4); scene.add(S.brFill);
}
const soccerTex = () => once('ball', () => canvasTex(256, 128, (g, w, h) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a1a1a';
  for (const [x, y] of [[32, 30], [96, 70], [160, 30], [224, 70], [64, 108], [192, 108], [128, 4]]) { g.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283 - 1.57; g.lineTo(x + Math.cos(a) * 17, y + Math.sin(a) * 17); } g.closePath(); g.fill(); }
}));
// socks on a character's legs: an overlay band of skin (bare shins) and a sock above the shoe; tex: [left, right] textures
function legSocks(c, texL, texR, { skin = true } = {}) {
  const out = [];
  [[c.hipL, texL], [c.hipR, texR]].forEach(([hip, tex]) => {
    if (skin) { const s = new THREE.Mesh(rbox(1.0, 0.5, 1.0, 0.1), mat(c.o.skin)); s.position.y = -0.98; s.castShadow = true; hip.add(s); out.push(s); }
    const m = new THREE.Mesh(rbox(1.04, 0.66, 1.04, 0.1), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 })); m.position.y = -1.47; m.castShadow = true; hip.add(m); out.push(m);
  });
  return out;
}
export function makeHome() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.background = new THREE.Color(0x2a2620);
  indoorLights(scene, S, { hemi: 1.1, sun: 1.3 });
  laundryRoom(scene, S); bedroom(scene, S);
  cast(scene, S, [['me', ME], ['mePJ', MEPJ], ['mom', MOM], ['dad', DAD]]);
  // socks (no faces out here), and the baby
  S.socks = [];
  const mk = (o) => { const s = new Sock(o); scene.add(s.root); S.socks.push(s); return s; };
  S.luckyA = mk({ a: '#e0453a', b: '#ffffff', toe: 0xe0453a, heel: 0xe0453a, cuff: 0xffffff, scale: 0.26, face: false });
  S.luckyB = mk({ a: '#e0453a', b: '#ffffff', toe: 0xe0453a, heel: 0xe0453a, cuff: 0xffffff, scale: 0.26, face: false });
  S.oddSock = mk({ a: '#3ecf8e', b: '#ffd34d', toe: 0x3ecf8e, heel: 0x3ecf8e, cuff: 0xffd34d, scale: 0.26, face: false });
  S.baby = mk({ a: '#e0453a', b: '#ffffff', n: 3, toe: 0xe0453a, heel: 0xe0453a, cuff: 0xffffff, scale: 0.17 });
  // a sock in my hand (a held copy: it follows my hand)
  S.handSock = flatSock(SCHEMES[0], 0.8); S.hold(S.mePJ, S.handSock, 'R', [0, -2.2, 0.35], [0, 0, 0]);
  S.momSock = flatSock(SCHEMES[2], 0.8); S.hold(S.mom, S.momSock, 'R', [0, -2.2, 0.35], [0, 0, 0]);
  S.dadSock = flatSock(SCHEMES[5], 0.8); S.hold(S.dad, S.dadSock, 'R', [0, -2.2, 0.35], [0, 0, 0]);
  // clothes tumbling inside the dryer (S.tumble.rotation.z spins them); S.tumbleSock: the one that vanishes
  S.tumble = new THREE.Group(); S.tumble.position.set(DRYER[0], 3.3, DRYER[1] + 4.2); scene.add(S.tumble);
  [['tee', 0.2], ['stripe', 1.5], ['towel', 2.6], ['denim', 3.7], ['polka', 4.9]].forEach(([f, a]) => { const c = box(S.tumble, 1.3, 0.5, 1.1, 0, Math.cos(a) * 1.2, Math.sin(a) * 1.2, (a % 1) - 0.4, { r: 0.22, material: new THREE.MeshStandardMaterial({ map: fabricTex(f), roughness: 0.9 }) }); c.rotation.z = a + 1.57; });
  S.tumbleSock = flatSock(SCHEMES[2], 0.7); S.tumbleSock.position.set(Math.cos(5.8) * 1.0, Math.sin(5.8) * 1.0, 0.9); S.tumble.add(S.tumbleSock);
  const ts2 = flatSock(SCHEMES[0], 0.6); ts2.position.set(Math.cos(0.9) * 1.1, Math.sin(0.9) * 1.1, 0.3); ts2.rotation.z = 2; S.tumble.add(ts2);
  S.junk = debris(scene, (i) => i % 4 === 0 ? flatSock(SCHEMES[i % 10], 0.6) : i % 4 === 1 ? new THREE.Mesh(geo('jBlock', () => new THREE.BoxGeometry(0.6, 0.6, 0.6)), mat([0xe0453a, 0x2f8fd6, 0xffd34d][i % 3])) : i % 4 === 2 ? new THREE.Mesh(geo('jShoe', () => new THREE.BoxGeometry(0.6, 0.45, 1.2)), mat(0xffffff)) : new THREE.Mesh(geo('jBook', () => new THREE.BoxGeometry(1.0, 0.12, 0.8)), mat(0xff8fb0)), 24);
  fxInto(scene, S);
  S.say = bubbles(scene, 4);
  S.setNight = (k) => {
    S.hemi.intensity = lerp(S._hemi0, 0.45, k); S.hemi.color.setHex(k > 0.5 ? 0x8a9ae8 : 0xfff4e0);
    S.sun.color.setHex(k > 0.5 ? 0x9ab0ff : 0xfff0d6); S._night = k;
    S.lrFill.intensity = lerp(18, 7, k); S.lrLamp.material.emissiveIntensity = lerp(1.0, 0.6, k);
    const t = winTex(k > 0.5 ? 'night' : 'day'); if (S.lrSky.map !== t) { S.lrSky.map = t; S.lrSky.needsUpdate = true; }
  };
  const light0 = S.light;
  S.light = (x, z, dx = 40, dz = 50, k = 1) => light0(x, z, dx, dz, k * lerp(1, 0.25, S._night ?? 0));
  // the dryer: door open angle (0 shut .. 1.75 wide), the swirl (0..1), the LED colour, the display
  S.setDryer = ({ open = 0, swirl = 0, T = 0, led = 0x5aff8a, text = '0:42', lz = 3.8 } = {}) => {
    S.dryer.light.position.z = lz; S.dryer.light.color.setHex(0xc88aff);
    S.dryer.door.rotation.y = -open;
    S.dryer.swirl.visible = swirl > 0.01; S.dryer.swirl.rotation.z = -T * 4; S.dryer.swirl.material.opacity = clamp(swirl);
    S.dryer.light.intensity = swirl * 26;
    S.dryer.led.material.color.setHex(led);
    const t = digitT(text, text === 'DONE' || text === 'BEEP' ? '#ffd34d' : '#5aff8a'); if (S.dryer.disp.material.map !== t) { S.dryer.disp.material.map = t; S.dryer.disp.material.needsUpdate = true; }
  };
  S.tick = (T) => {};
  S.reset = () => {
    S.hideCast(); S.fxClear(); S.say.clear(); S.junk.clear();
    for (const s of S.socks) { s.root.visible = false; s.root.rotation.set(0, 0, 0); s.setFace('neutral'); s.faceG.visible = s.o.face; s.root.scale.setScalar(s.o.scale); }
    S.setNight(0); S.setDryer({}); S.washer.door.rotation.y = 0; S.tumble.visible = false; S.tumbleSock.visible = true; S.tumble.rotation.z = 0;
    S.light(0, -2);
  };
  S.reset();
  return S;
}

// ======================= THE LAND OF LOST SOCKS =======================
function sockHills(scene, S) {
  // the ground: a patchwork quilt
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(5000, 5000), new THREE.MeshStandardMaterial({ map: quiltTex(), roughness: 0.95 }));
  gnd.rotation.x = -Math.PI / 2; gnd.receiveShadow = true; scene.add(gnd);
  const hemi = (R, H, tex, x, z, ry = 0) => {
    const m = new THREE.Mesh(geo('hemi', () => new THREE.SphereGeometry(1, 40, 18, 0, Math.PI * 2, 0, Math.PI / 2)), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 }));
    m.scale.set(R, H, R); m.position.set(x, 0, z); m.rotation.y = ry; m.receiveShadow = true; scene.add(m); return m;
  };
  // far: a ring of sock mountains
  const r = rng(71), bases = ['#d8c0f0', '#ffc8e0', '#c0e8f8', '#ffe0b8', '#d0f0d8'];
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * Math.PI * 2 + r() * 0.12, d = 380 + r() * 380, R = 90 + r() * 120, H = 60 + r() * 140;
    const t = sockScatterTex(bases[i % 5], 5 + (i % 4));
    const m = hemi(R, H, t, Math.sin(a) * d, 60 + Math.cos(a) * d, r() * 6);
    m.material = new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }); m.material.map = t.clone(); m.material.map.repeat.set(Math.round(R / 14), Math.round(H / 18)); m.material.map.needsUpdate = true;
  }
  // middle: smaller piles around the valley
  for (const [x, z, R, H] of [[-70, -20, 34, 22], [62, -30, 30, 18], [-90, 60, 40, 30], [90, 70, 36, 24], [-60, 130, 44, 36], [80, 140, 40, 30], [-30, -70, 30, 16], [40, -80, 36, 20], [-130, 10, 50, 40], [140, 20, 46, 34]]) {
    const t = sockScatterTex(bases[Math.floor(r() * 5)], 5 + Math.floor(r() * 4));
    const m = hemi(R, H, t, x, z, r() * 6); m.material = new THREE.MeshStandardMaterial({ map: t.clone(), roughness: 0.95 }); m.material.map.repeat.set(Math.round(R / 9), Math.round(H / 10)); m.material.map.needsUpdate = true;
  }
  // hill 1: where I land (and 1600 real socks on it)
  const h1 = hemi(HILL1_R, HILL1_H, null, HILL1[0], HILL1[1]);
  const t1 = sockScatterTex('#e8d0f8', 6).clone(); t1.repeat.set(4, 2); t1.needsUpdate = true; h1.material = new THREE.MeshStandardMaterial({ map: t1, roughness: 0.95 });
  const spots = [], q = rng(9);
  for (let k = 0; k < 1700; k++) {
    const rr = Math.sqrt(q()) * (HILL1_R + 3), a = q() * 6.283, x = HILL1[0] + Math.cos(a) * rr, z = HILL1[1] + Math.sin(a) * rr;
    const y = hill1Y(x, z) - 0.15;
    // the stages (where the camera gets close) only get socks lying flat
    const flat = Math.hypot(x - 0, z + 3) < 10 || Math.hypot(x, z + 13) < 9 || q() < 0.55;
    spots.push([x, y - (flat ? 0.2 : 0), z, flat ? Math.PI / 2 + (q() - 0.5) * 0.3 : (q() - 0.5) * 2.0, q() * 6.3, flat ? (q() - 0.5) * 0.3 : (q() - 0.5) * 2.0, 0.28 + q() * 0.12]);
  }
  // and around the valley floor, socks lying about
  for (let k = 0; k < 900; k++) { const x = (q() - 0.5) * 160, z = -40 + q() * 190; if (Math.abs(z - RIVER_Z) < RIVER_W / 2 + 1 || Math.hypot(x - PILE[0], z - PILE[1]) < PILE_R + 1 || Math.hypot(x, z) < HILL1_R + 2) continue; spots.push([x, 0.15, z, Math.PI / 2 + (q() - 0.5) * 0.5, q() * 6.3, (q() - 0.5) * 0.4, 0.28 + q() * 0.12]); }
  sockPile(scene, spots, 3);
  // the welcome sign, stuck in the hill
  const sx = SIGN[0], sz = SIGN[1];
  const sg = new THREE.Group(); sg.position.set(sx, hill1Y(sx, sz) - 0.4, sz); sg.rotation.y = SIGN[2]; scene.add(sg); S.sign = sg;
  box(sg, 0.4, 6.4, 0.4, 0x8a5a33, -2.6, 3.2, 0, { r: 0.08 }); box(sg, 0.4, 6.4, 0.4, 0x8a5a33, 2.6, 3.2, 0, { r: 0.08 });
  const sp = new THREE.Mesh(new THREE.BoxGeometry(7.0, 4.4, 0.3), [mat(0xa8703a), mat(0xa8703a), mat(0xa8703a), mat(0xa8703a), new THREE.MeshStandardMaterial({ map: signTexS(['LAND OF', 'LOST SOCKS', 'POP: 1 OF EACH'], '#a8703a', '#fff4d8'), roughness: 0.8, emissive: 0xffffff, emissiveMap: signTexS(['LAND OF', 'LOST SOCKS', 'POP: 1 OF EACH'], '#a8703a', '#fff4d8'), emissiveIntensity: 0.1 }), mat(0xa8703a)]);
  sp.position.y = 5.0; sp.castShadow = true; sg.add(sp);
  const sk = flatSock(SCHEMES[2], 0.7); sk.position.set(2.2, 7.6, 0.2); sk.rotation.z = -0.5; sg.add(sk);
}
function lintRiver(scene, S) {
  const m = new THREE.MeshStandardMaterial({ map: lintTex(), roughness: 0.8, emissive: 0x3a3070, emissiveIntensity: 0.25 });
  const rv = new THREE.Mesh(new THREE.PlaneGeometry(600, RIVER_W), m); rv.rotation.x = -Math.PI / 2; rv.position.set(0, 0.22, RIVER_Z); rv.receiveShadow = true; scene.add(rv); S.river = rv;
  // fuzzy banks
  const n = 260, im = new THREE.InstancedMesh(geo('fuzzBall', () => new THREE.SphereGeometry(1, 12, 8)), new THREE.MeshStandardMaterial({ map: fuzzTex(), roughness: 1 }), n);
  const M = new THREE.Matrix4(), r = rng(31);
  for (let k = 0; k < n; k++) { const side = k % 2 ? 1 : -1, x = -150 + (k / n) * 300 + (r() - 0.5) * 2, s = 0.9 + r() * 0.8; M.makeScale(s * 1.3, s * 0.55, s); M.setPosition(x, 0.1, RIVER_Z + side * (RIVER_W / 2 + 0.4 + r() * 0.6)); im.setMatrixAt(k, M); }
  im.receiveShadow = true; scene.add(im);
  // lint-ball stepping stones (they bob)
  S.stones = [];
  for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(geo('fuzzBall', () => new THREE.SphereGeometry(1, 12, 8)), new THREE.MeshStandardMaterial({ map: fuzzTex(), roughness: 1, color: 0xc8bcd8 })); b.scale.set(1.6, 0.8, 1.6); b.position.set(STONES[k][0], 0.35, STONES[k][1]); b.castShadow = true; b.receiveShadow = true; scene.add(b); S.stones.push(b); }
}
export const STONES = [[-1.0, RIVER_Z - 5.2], [0.8, RIVER_Z - 1.8], [-0.6, RIVER_Z + 1.8], [1.0, RIVER_Z + 5.2]];
export const STONE_TOP = 1.0;
function laundryPile(scene, S) {
  const [px, pz] = PILE;
  // the core: a cone of cloth so nothing shows through
  const core = new THREE.Mesh(new THREE.CylinderGeometry(5, PILE_R - 2.5, PILE_H, 36, 1), new THREE.MeshStandardMaterial({ map: fabricTex('tee'), color: 0xf0e4ff, emissive: 0x3a2a55, roughness: 0.95 }));
  core.position.set(px, PILE_H / 2 - 0.5, pz); core.receiveShadow = true; scene.add(core);
  // folded clothes in rings, one InstancedMesh per fabric
  const g = rbox(7.6, 2.3, 5.6, 0.8, 3), per = FABRICS.map(() => []), r = rng(41);
  for (let y = 1.1; y < PILE_H - 0.5; y += 2.1) {
    const d = 5 + (PILE_R - 5) * (1 - Math.pow(y / PILE_H, 1 / 1.15)) - 2.2, n = Math.max(4, Math.ceil(2 * Math.PI * d / 6.4)), a0 = r() * 6.3;
    for (let k = 0; k < n; k++) {
      const a = a0 + (k / n) * Math.PI * 2, da = Math.atan2(Math.sin(a + Math.PI / 2), Math.cos(a + Math.PI / 2));
      if (y < PILE_H - 3 && Math.abs(da) * d < 7.0) continue;   // a clear climbing path up the -z side
      per[Math.floor(r() * FABRICS.length)].push([px + Math.cos(a) * d, y, pz + Math.sin(a) * d, -a + Math.PI / 2 + (r() - 0.5) * 0.4, (r() - 0.5) * 0.22, (r() - 0.5) * 0.15]);
    }
  }
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), Sc = new THREE.Vector3(1, 1, 1);
  per.forEach((list, i) => {
    const im = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ map: fabricTex(FABRICS[i]), roughness: 0.9 }), list.length);
    list.forEach(([x, y, z, ry, rx, rz], k) => { P.set(x, y, z); Q.setFromEuler(E.set(rx, ry, rz)); M.compose(P, Q, Sc); im.setMatrixAt(k, M); });
    im.castShadow = true; im.receiveShadow = true; scene.add(im);
  });
  // the top: a stack of fluffy towels
  for (const [rad, y, c] of [[6.4, PILE_H - 1.3, 0xffb0c8], [5.6, PILE_H - 0.45, 0x8fd0ff]]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, 0.9, 28), new THREE.MeshStandardMaterial({ map: fabricTex('towel'), color: c, roughness: 0.95 })); t.position.set(px, y, pz); t.castShadow = t.receiveShadow = true; scene.add(t); }
  // socks scattered on the slopes
  const spots = [];
  for (let k = 0; k < 500; k++) { const a = r() * 6.3, d = 6 + r() * (PILE_R - 6), x = px + Math.cos(a) * d, z = pz + Math.sin(a) * d; spots.push([x, pileY(x, z) + 0.2, z, Math.PI / 2 + (r() - 0.5) * 0.8, r() * 6.3, (r() - 0.5) * 0.8, 0.3 + r() * 0.1]); }
  sockPile(scene, spots, 8);
  // the slingshot on the top: a wooden Y; the band (two stretched sock tubes) to a pouch
  const sg = new THREE.Group(); sg.position.set(SLING[0], PILE_H, SLING[1]); sg.rotation.set(0.42, SLING[2], 0, 'YXZ'); scene.add(sg); S.slingG = sg;
  const wd = new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xc8905a, roughness: 0.7 });
  box(sg, 0.9, 4.2, 0.9, 0, 0, 2.1, 0, { r: 0.2, material: wd });
  for (const s of [-1, 1]) { const pr = box(sg, 0.8, 4.4, 0.8, 0, s * 1.4, 5.6, 0, { r: 0.2, material: wd }); pr.rotation.z = -s * 0.42; }
  S.SLING_TIPS = [[-2.3, 7.6, 0], [2.3, 7.6, 0]];
  const bm = new THREE.MeshStandardMaterial({ map: sockTex('#e0453a', '#ffffff', 8), roughness: 0.95 });
  S.bands = [0, 1].map(() => { const b = new THREE.Mesh(geo('band', () => new THREE.CylinderGeometry(0.28, 0.28, 1, 12)), bm); b.castShadow = true; scene.add(b); return b; });
  S.pouch = new THREE.Mesh(geo('pouch', () => new THREE.SphereGeometry(0.75, 14, 10)), bm); S.pouch.scale.set(1.3, 0.8, 0.8); scene.add(S.pouch);
}
export const SLING = [PILE[0], PILE[1] + 3.4, 0];   // x, z, ry (it leans toward +z, the portal; the pouch is pulled back toward -z)
// the dryer door in the sky
function portal(scene, S) {
  const g = new THREE.Group(); g.position.set(...PORTAL); scene.add(g); S.portalG = g;
  g.lookAt(PORTAL_LOOK[0], PORTAL_LOOK[1], PORTAL_LOOK[2]);
  const R = PORTAL_R;
  const chrome = mat(0xe4e8f0, { roughness: 0.25, metalness: 0.25, emissive: 0x6a6a88, emissiveIntensity: 0.25 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(R, 2.6, 16, 80), chrome); g.add(ring);
  const view = new THREE.Mesh(new THREE.CircleGeometry(R - 0.5, 60), new THREE.MeshBasicMaterial({ map: portholeTex(), toneMapped: false, fog: false })); view.position.z = -0.5; g.add(view);
  // the door: glass in a chrome ring, hinged on the ring's left; S.portalDoor(k): 0 shut .. 1 wide open
  const hinge = new THREE.Group(); hinge.position.set(-R, 0, 0.6); g.add(hinge);
  const dr = new THREE.Mesh(new THREE.TorusGeometry(R - 0.4, 2.0, 14, 80), chrome); dr.position.x = R; hinge.add(dr);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(R - 1.2, 60), new THREE.MeshStandardMaterial({ color: 0x9ac0e8, transparent: true, opacity: 0.32, depthWrite: false, roughness: 0.05, emissive: 0x4a6a9a, emissiveIntensity: 0.3 })); glass.position.set(R, 0, 0.3); hinge.add(glass);
  box(hinge, 3.0, 9, 3.0, 0xe4e8f0, 2 * R + 2.4, 0, 0.5, { r: 0.8 });
  S.portalDoor = (k) => { hinge.rotation.y = -clamp(k) * 1.9; };
  S.portalDoor(1);
  // glow behind it, and a red alarm ring (the buzzer)
  S.portalGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xffe8b0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.75, fog: false }));
  S.portalGlow.scale.set(R * 4.2, R * 4.2, 1); g.add(S.portalGlow); S.portalGlow.position.z = -2;
  S.alarm = new THREE.Mesh(new THREE.TorusGeometry(R + 3.4, 1.2, 10, 80), new THREE.MeshBasicMaterial({ color: 0xff3a3a, transparent: true, opacity: 0, toneMapped: false, fog: false })); g.add(S.alarm);
  S.portalLight = new THREE.PointLight(0xffe0b0, 0, 400, 1.0); S.portalLight.position.set(0, 0, 20); g.add(S.portalLight);
}
export const PORTAL = [8, 80, 112], PORTAL_LOOK = [0, 0, -40];
// the swirl tunnel (far away): a long tube I tumble down
export const TUN = [-600, 30, 0], PORTAL_R = 18;
export const SIGN = [4.2, 4.0, Math.PI - 0.35];
function tunnel(scene, S) {
  const t = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 220, 40, 1, true), new THREE.MeshBasicMaterial({ map: swirlTex(), side: THREE.BackSide, toneMapped: false, fog: false }));
  t.rotation.x = Math.PI / 2; t.position.set(TUN[0], TUN[1], TUN[2]); scene.add(t); S.tube = t;
  const endT = once('tunEnd', () => canvasTex(256, 256, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.35, '#ffe8ff'); gr.addColorStop(0.7, '#c88aff'); gr.addColorStop(1, '#7a4ad8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }));
  for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CircleGeometry(7.2, 40), new THREE.MeshBasicMaterial({ map: endT, toneMapped: false, fog: false })); c.position.set(TUN[0], TUN[1], TUN[2] + s * 109); c.rotation.y = s > 0 ? Math.PI : 0; scene.add(c); }
}
export function makeSocks() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { top: 0x6a4ac8, bottom: 0xffc0e0, fog: 0xf0c8e8, near: 260, far: 1500, sun: 2.5, hemi: 1.3, shadow: 50 }));
  S.hemi.color.setHex(0xf0d8ff); S.hemi.groundColor.setHex(0xb08ac8); S.sun.color.setHex(0xfff0f8);
  scene.children.filter((o) => o.isSprite).forEach((c) => c.material.color.setHex(0xffd8f0));
  sockHills(scene, S); lintRiver(scene, S); laundryPile(scene, S); portal(scene, S); tunnel(scene, S);
  cast(scene, S, [['me', ME]]);
  S.socks = [];
  const mk = (o) => { const s = new Sock(o); scene.add(s.root); S.socks.push(s); return s; };
  // my lucky pair (red and white stripes); Sir Argyle; the lonely ones
  S.luckyA = mk({ a: '#e0453a', b: '#ffffff', toe: 0xe0453a, heel: 0xe0453a, cuff: 0xffffff, scale: 0.3 });
  S.luckyB = mk({ a: '#e0453a', b: '#ffffff', toe: 0xe0453a, heel: 0xe0453a, cuff: 0xffffff, scale: 0.3 });
  S.argyle = mk({ tex: argyleTex(), toe: 0x3a2a5a, heel: 0x3a2a5a, cuff: 0x3a2a5a, scale: 0.55, hat: true, monocle: true, mustache: true });
  S.lone = [
    mk({ a: '#3ecf8e', b: '#ffffff', toe: 0x2b9a6a, heel: 0x2b9a6a, cuff: 0xffffff, scale: 0.34 }),
    mk({ tex: plainTex('#8a8a96'), toe: 0x6a6a76, heel: 0x6a6a76, cuff: 0x6a6a76, scale: 0.36 }),
    mk({ a: '#ffd34d', b: '#8e44ad', toe: 0x8e44ad, heel: 0x8e44ad, cuff: 0x8e44ad, scale: 0.32 }),
    mk({ a: '#ff8fb0', b: '#ffffff', n: 8, toe: 0xff5c8a, heel: 0xff5c8a, cuff: 0xffffff, scale: 0.3 }),
    mk({ tex: plainTex('#2a2a34'), toe: 0x1a1a22, heel: 0x1a1a22, cuff: 0x1a1a22, scale: 0.38 }),
    mk({ a: '#6ac8ff', b: '#ff5c8a', toe: 0x2f8fd6, heel: 0x2f8fd6, cuff: 0xff5c8a, scale: 0.33 }),
  ];
  // a held lucky sock (in my hand, before it wakes up)
  S.handSock = flatSock(SCHEMES[0], 0.8); S.hold(S.me, S.handSock, 'R', [0, -2.2, 0.35], [0, 0, 0]);
  S.spray = debris(scene, (i) => { const m = new THREE.Mesh(pileSock(), new THREE.MeshStandardMaterial({ map: sockTex(...SCHEMES[i % 10], 4), roughness: 0.95 })); return m; }, 40);
  S.lintFx = debris(scene, () => new THREE.Mesh(geo('lintB', () => new THREE.SphereGeometry(0.3, 8, 6)), new THREE.MeshStandardMaterial({ map: fuzzTex(), roughness: 1 })), 20);
  fxInto(scene, S);
  S.say = bubbles(scene, 4);
  S.setSling = (p) => {
    // p: the pouch's world position (or null: at rest between the tips)
    S.slingG.updateMatrixWorld(true);
    const tips = S.SLING_TIPS.map((t) => S.slingG.localToWorld(new THREE.Vector3(...t)));
    const pp = p ? new THREE.Vector3(...p) : tips[0].clone().lerp(tips[1], 0.5);
    S.slingG.visible = true; S.pouch.position.copy(pp); S.pouch.visible = true; S.pouch.lookAt(tips[0].clone().lerp(tips[1], 0.5));
    S.bands.forEach((b, i) => { const a = tips[i], d = pp.clone().sub(a), L = d.length(); b.position.copy(a).addScaledVector(d, 0.5); b.scale.set(1, Math.max(0.01, L), 1); b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); b.visible = true; });
  };
  S.tick = (T) => {
    S.river.material.map.offset.x = -T * 0.03;
    S.stones.forEach((b, k) => { b.position.y = 0.35 + Math.sin(T * 2.2 + k * 1.3) * 0.08; });
    S.tube.material.map.offset.set(T * 0.25, T * 0.9);
    S.portalGlow.material.opacity = 0.65 + Math.sin(T * 1.3) * 0.08;
  };
  S.reset = () => {
    S.hideCast(); S.fxClear(); S.say.clear(); S.spray.clear(); S.lintFx.clear();
    for (const s of S.socks) { s.root.visible = false; s.root.rotation.set(0, 0, 0); s.setFace('neutral'); s.root.scale.setScalar(s.o.scale); }
    S.portalDoor(1); S.alarm.material.opacity = 0; S.portalLight.intensity = 0;
    S.setSling(null); S.slingG.visible = false; S.pouch.visible = false; S.bands.forEach((b) => (b.visible = false));
    S.sunAt(0, 40);
  };
  S.reset();
  return S;
}

// ======================= TOWN: the soccer field on game day =======================
function field(p, S) {
  const [cx, cz] = FIELD, W = 64, D = 36;
  for (let k = 0; k < 8; k++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(W / 8, D), mat(k % 2 ? 0x5cc24c : 0x4fb440, { roughness: 1 })); s.rotation.x = -Math.PI / 2; s.position.set(cx - W / 2 + W / 16 + k * W / 8, 0.05, cz); s.receiveShadow = true; p.add(s); }
  const line = (w, d, x, z) => box(p, w, 0.04, d, 0xffffff, x, 0.08, z, { r: 0, cast: false });
  line(W, 0.3, cx, cz - D / 2); line(W, 0.3, cx, cz + D / 2); line(0.3, D, cx - W / 2, cz); line(0.3, D, cx + W / 2, cz); line(0.3, D, cx, cz);
  const ring = new THREE.Mesh(new THREE.RingGeometry(5.6, 5.9, 48), mat(0xffffff)); ring.rotation.x = -Math.PI / 2; ring.position.set(cx, 0.09, cz); p.add(ring);
  for (const s of [-1, 1]) { line(0.3, 14, cx + s * (W / 2 - 7), cz); line(7, 0.3, cx + s * (W / 2 - 3.5), cz - 7); line(7, 0.3, cx + s * (W / 2 - 3.5), cz + 7); }
  const netTex = canvasTex(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 3; for (let k = 0; k <= 8; k++) { g.beginPath(); g.moveTo(k * 16, 0); g.lineTo(k * 16, h); g.stroke(); g.beginPath(); g.moveTo(0, k * 16); g.lineTo(w, k * 16); g.stroke(); } }, { repeat: [4, 2] });
  S.nets = [];
  for (const s of [-1, 1]) {
    const gx = cx + s * W / 2;
    for (const dz of [-4, 4]) box(p, 0.4, 5.2, 0.4, 0xffffff, gx, 2.6, cz + dz, { r: 0.08 });
    box(p, 0.4, 0.4, 8.4, 0xffffff, gx, 5.2, cz, { r: 0.08 });
    const nm = new THREE.MeshBasicMaterial({ map: netTex, transparent: true, side: THREE.DoubleSide, depthWrite: false });
    const back = new THREE.Mesh(new THREE.PlaneGeometry(8, 5.2), nm); back.position.set(gx + s * 2.6, 2.6, cz); back.rotation.y = Math.PI / 2; p.add(back); S.nets.push(back);
    for (const dz of [-4, 4]) { const sd = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 5.2), nm); sd.position.set(gx + s * 1.3, 2.6, cz + dz); p.add(sd); }
    const tp = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 8), nm); tp.rotation.x = Math.PI / 2; tp.position.set(gx + s * 1.3, 5.2, cz); p.add(tp);
  }
  // bleachers (north side, facing the field): four steps
  const bz = cz - D / 2 - 3;
  for (let k = 0; k < 4; k++) { box(p, 30, 0.4, 2.2, 0xdfe3ea, cx, 0.9 + k * 1.2, bz - k * 2.2, { r: 0.05 }); box(p, 30, 0.9 + k * 1.2, 0.2, 0x8a929a, cx, (0.9 + k * 1.2) / 2, bz - k * 2.2 + 1.0, { r: 0.02 }); }
  for (const s of [-1, 1]) box(p, 0.3, 5.6, 9, 0x8a929a, cx + s * 15, 2.8, bz - 3.3, { r: 0.04 });
  S.BLEACH = (k) => [bz - k * 2.2, 0.9 + k * 1.2 + 0.2];
  // the scoreboard
  for (const s of [-1, 1]) box(p, 0.5, 12, 0.5, 0x3a3a44, cx + W / 2 + 8 + s * 4, 6, cz - 6, { r: 0.05 });
  box(p, 10.6, 6, 0.6, 0x1a1a22, cx + W / 2 + 8, 13.5, cz - 6, { r: 0.08 });
  S.scoreM = new THREE.MeshBasicMaterial({ map: scoreTex(1, 1), toneMapped: false });
  const sb = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 4.8), S.scoreM); sb.position.set(cx + W / 2 + 8, 13.5, cz - 5.68); p.add(sb);
  S.setScore = (a, b) => { const t = scoreTex(a, b); if (S.scoreM.map !== t) { S.scoreM.map = t; S.scoreM.needsUpdate = true; } };
  K.signBoard(p, 'BIG GAME TODAY!', cx - 10, 7.6, bz - 7.2, 14, 1.6, { bg: '#ffd34d', fg: '#c0303a', border: '#e0453a' });
  S.bunt = K.bunting(p, [cx - 15, 7.0, bz + 1.0], [cx + 15, 7.0, bz + 1.0], { n: 18, sag: 1.0 });
  S.ball = new THREE.Mesh(new THREE.SphereGeometry(0.75, 20, 14), new THREE.MeshStandardMaterial({ map: soccerTex(), roughness: 0.5 })); S.ball.castShadow = true; p.add(S.ball);
  S.ball.position.set(cx, 0.75, cz);
}
// Dad's foam finger (#1)
function foamFinger() {
  const g = new THREE.Group();
  box(g, 1.3, 1.5, 0.6, 0xe0453a, 0, 0, 0, { r: 0.25 });
  box(g, 0.45, 1.9, 0.45, 0xe0453a, -0.2, 1.5, 0, { r: 0.2 });
  box(g, 0.4, 0.8, 0.4, 0xe0453a, 0.7, 0.2, 0, { r: 0.18 });
  const t = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.9), new THREE.MeshBasicMaterial({ map: once('no1', () => canvasTex(128, 128, (q, w, h) => { q.clearRect(0, 0, w, h); q.fillStyle = '#ffffff'; q.font = '900 80px Montserrat'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('#1', w / 2, h / 2 + 4); })), transparent: true }));
  t.position.set(0, -0.1, 0.31); g.add(t);
  return g;
}
export function makeTown() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { shadow: 50 }));
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), new THREE.MeshStandardMaterial({ map: K.grassTex(), roughness: 0.95 }));
  grass.rotation.x = -Math.PI / 2; grass.position.y = -0.03; grass.receiveShadow = true; scene.add(grass);
  field(scene, S);
  K.mountains(scene, { r0: 900, r1: 1100 });
  // trees around the field, houses beyond
  const r = rng(17);
  for (let k = 0; k < 26; k++) { const a = (k / 26) * Math.PI * 2, d = 62 + r() * 22; K.leafyTree(scene, FIELD[0] + Math.cos(a) * d * 1.2, FIELD[1] + Math.sin(a) * d * 0.9, 1.3 + r() * 0.5, k + 3, k % 4 === 0 ? 'tall' : 'round'); }
  for (let k = 0; k < 6; k++) K.cottage(scene, { x: -90 + k * 36, z: -70, seed: k + 2, siding: [0xf3dcae, 0xcfe8ff, 0xffd0d8, 0xd8f0c8, 0xfff0b0, 0xe8d8ff][k], roof: [0xb5473a, 0x2f5d8a, 0x8a4a8a, 0x3a7a4a, 0xb5473a, 0x5a4a8a][k], fence: false });
  // the crowd in the bleachers (Dad and Mom in the front row are real characters)
  const spots = [];
  for (let k = 0; k < 4; k++) { const [z, top] = S.BLEACH(k); for (let i = 0; i < 12; i++) { const x = FIELD[0] - 13 + i * 2.3 + (k % 2) * 1.1; if (k === 0 && Math.abs(x - DADSEAT[0]) < 3.6) continue; if (r() < 0.2) continue; spots.push({ x, z: z - 0.3, y: top, ry: 0, s: 0.86 }); } }
  S.crowd = new Crowd(scene, spots, { seed: 6, faces: ['happy', 'smile', 'grin', 'hugeGrin', 'laugh', 'starry', 'neutral'] });
  S.crowd.visible = false;
  S.crowdDo = (T, mode, look = null) => { S.crowd.visible = true; S.crowd.update(T, { mode, look }); };
  cast(scene, S, [['me', MEKIT], ['dad', DAD], ['mom', MOM], ...KIDS.map((o, k) => ['k' + k, o])]);
  S.kids = KIDS.map((_, k) => S['k' + k]);
  // socks: mine (one brown, one cat), the teams' (red or blue)
  S.mySocks = legSocks(S.me, plainTex('#7a4a28'), catTex());
  KIDS.forEach((o, k) => legSocks(S.kids[k], plainTex(k < 3 ? '#e0453a' : k < 5 ? '#2f8fd6' : '#1a1a2a'), plainTex(k < 3 ? '#e0453a' : k < 5 ? '#2f8fd6' : '#1a1a2a')));
  // Dad wears sandals today (his socks are on me): skin feet and a brown strap
  for (const hip of [S.dad.hipL, S.dad.hipR]) { box(hip, 1.06, 0.2, 0.5, 0x6a3a1a, 0, -1.62, 0.25, { r: 0.06 }); }
  S.finger = S.hold(S.dad, foamFinger(), 'R', [0, -2.4, 0.3], [0, 0, 0]);
  S.gloves = [S.hold(S.k5, new THREE.Mesh(geo('glove', () => new THREE.SphereGeometry(0.42, 12, 10)), mat(0x3ecf8e)), 'L', [0, -2.05, 0], [0, 0, 0]), S.hold(S.k5, new THREE.Mesh(geo('glove', () => new THREE.SphereGeometry(0.42, 12, 10)), mat(0x3ecf8e)), 'R', [0, -2.05, 0], [0, 0, 0])];
  fxInto(scene, S);
  S.say = bubbles(scene, 4);
  S.tick = (T) => {};
  S.reset = () => {
    S.hideCast(); S.fxClear(); S.say.clear(); S.crowd.visible = false; S.setScore(1, 1);
    S.ball.position.set(FIELD[0], 0.75, FIELD[1]); S.ball.visible = true;
    S.sunAt(FIELD[0], FIELD[1]);
  };
  S.reset();
  return S;
}
export const DADSEAT = [FIELD[0] - 2, 0];   // x (front row); z/top from S.BLEACH(0)
