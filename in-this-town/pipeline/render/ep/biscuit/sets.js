// Sets for "In This Town - Biscuit Talks" (Part 35). On your birthday, your pet can talk, for one day.
// 'home':   my bedroom (birthday morning: balloons, the banner, Mom with pancakes and bacon; the mirror on the right wall
//           is a hole into a mirrored copy of the room, so a reflection is real geometry; at night: moonlight, the
//           red alarm clock at 11:59), and next door Grandpa's kitchen at midnight (the goldfish).
// 'school': the classroom on show-and-tell day: Biscuit on the little table at the front, the class, Lily, Ms. Park.
// 'town':   our street (my house, the sidewalk to school), the school's front, and Mia's backyard birthday party.
import * as THREE from 'three';
import { box, mat, rng, clamp, lerp, canvasTex, glowSprite, geo } from '/src/lib.js';
import { Character } from '/src/char.js';
import { Pet, Goldfish } from '/src/animals.js';
import * as K from '/src/kit.js';

// ---------- the cast ----------
export const ME = { roblox: true, hoodie: true, skin: 0xf3c9a2, hair: 0x4a2a16, hairStyle: 'messy', shirt: 0x2f8fd6, pants: 0x2a3a5a, jeans: true,
  sneakers: 0xffffff, sole: 0xe0453a, scale: 0.72 };
export const MEPJ = { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0x4a2a16, hairStyle: 'messy', shirt: 0x9fd0ff, pants: 0x6a9ae8,
  shoes: 0xf3c9a2, sole: 0xe8b890, scale: 0.72 };
const MOM = { roblox: true, skin: 0xf3c9a2, hair: 0x6a3a1a, hairStyle: 'ponytail', shirt: 0xff8fb0, jacket: 0xffffff, pants: 0x3c3a5c,
  shoes: 0xffffff, sole: 0xff8fb0, scale: 0.98 };
const LILY = { roblox: true, tee: true, skin: 0xf6d2b0, hair: 0xe0a040, hairStyle: 'ponytail', hat: 'bow', hatColor: 0xff5c8a, shirt: 0xff8fc0, pants: 0x6a5ab8,
  jeans: true, sneakers: 0xffffff, sole: 0xff5c8a, scale: 0.68 };
const PARK = { roblox: true, skin: 0xe8c09a, hair: 0x1a1210, hairStyle: 'bun', glasses: true, shirt: 0xffffff, jacket: 0x3ecf8e, pants: 0x3c3a5c,
  shoes: 0x8a3a2a, sole: 0x5a2a1a, scale: 1.0 };
const GRANDPA = { roblox: true, skin: 0xf0c8a0, hair: 0xe4e4ec, hairStyle: 'bald', mustache: 0xe4e4ec, glasses: true, shirt: 0xd8c8a8, jacket: 0x8a5a3a,
  pants: 0x5a4a3a, shoes: 0x3a2a1a, sole: 0x2a1a10, scale: 0.96 };
const MIA = { roblox: true, tee: true, skin: 0xc68e62, hair: 0x1a1210, hairStyle: 'pigtails', shirt: 0xb68cf0, pants: 0x2f8fd6, jeans: true,
  sneakers: 0xffd34d, sole: 0xffffff, scale: 0.64 };
const KIDS = [
  { roblox: true, tee: true, skin: 0x8a5a3a, hair: 0x15110e, hairStyle: 'curly', shirt: 0xffd34d, pants: 0x2a2f3a, sneakers: 0xffffff, sole: 0xe0453a, scale: 0.66 },
  { roblox: true, tee: true, skin: 0xf6d2b0, hair: 0xd8a040, hairStyle: 'ponytail', shirt: 0x6ac8ff, pants: 0x3e3a5c, sneakers: 0xffffff, sole: 0xb68cf0, scale: 0.64 },
  { roblox: true, tee: true, skin: 0xe3b48b, hair: 0x2a1a10, hairStyle: 'spiky', shirt: 0xe0453a, pants: 0x2a2f3a, sneakers: 0x1a1a1a, sole: 0xffffff, scale: 0.68 },
  { roblox: true, tee: true, skin: 0xc68e62, hair: 0x1a1210, hairStyle: 'pigtails', hat: 'bow', hatColor: 0x3ecf8e, shirt: 0x3ecf8e, pants: 0x2f5d8a, sneakers: 0xffffff, sole: 0xffd34d, scale: 0.62 },
  { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0x7a3a1a, hairStyle: 'curly', shirt: 0xff8a3d, pants: 0x2a2f3a, sneakers: 0xffffff, sole: 0x2f8fd6, scale: 0.66 },
  { roblox: true, tee: true, skin: 0xf6d2b0, hair: 0x15110e, hairStyle: 'bob', shirt: 0xb68cf0, pants: 0x3c3a5c, sneakers: 0xffffff, sole: 0xff5c8a, scale: 0.64 },
  { roblox: true, tee: true, skin: 0xe8b890, hair: 0xe8c060, hairStyle: 'short', shirt: 0xff6f91, pants: 0x2a3a5a, sneakers: 0xffffff, sole: 0xe0453a, scale: 0.68 },
  { roblox: true, tee: true, skin: 0x9c6a45, hair: 0x1c1712, hairStyle: 'afro', shirt: 0x2f8fd6, pants: 0x2a2f3a, sneakers: 0xffd34d, sole: 0xffffff, scale: 0.68 },
  { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0xd8692a, hairStyle: 'long', shirt: 0xffffff, pants: 0x3f7ac8, jeans: true, sneakers: 0xff5c8a, sole: 0xffffff, scale: 0.64 },
  { roblox: true, tee: true, skin: 0xe3b48b, hair: 0x3a2416, hairStyle: 'buzz', shirt: 0x8e44ad, pants: 0x2a2f3a, sneakers: 0xffffff, sole: 0x8e44ad, scale: 0.68 },
];
const ADULTS = [
  { roblox: true, skin: 0xe3b48b, hair: 0xd8692a, hairStyle: 'ponytail', shirt: 0xff6f91, pants: 0x3c3a5c, shoes: 0xffffff, sole: 0xff6f91, scale: 0.96 },
  { roblox: true, skin: 0x8a5a3a, hair: 0x15110e, hairStyle: 'short', beard: 0x15110e, glasses: true, shirt: 0x6ac8ff, pants: 0x2a3a5a, shoes: 0x1a1a1a, sole: 0x1a1a1a, scale: 1.02 },
];
// Biscuit: a golden-brown pup with a red collar and a gold tag
export const BISCUIT = { kind: 'dog', fur: 0xd99a4e, belly: 0xfff3dc, ear: 0x9a5a2a, collar: 0xe0453a, tag: 0xf5c542, scale: 0.5 };

// ---------- the layout ----------
// home: my bedroom (x -16..16, z -12..12; inner faces x ±15.7, z ±11.7). The bed's head is on the back wall, left.
export const ROOM = [0, 0], RW = 32, RD = 24, RH = 15;
export const BED = { x: -8.5, z0: -11.7, z1: -0.7, w: 7.4 };
export const MATT_Y = 3.0;                        // top of the mattress (the blanket's top is ~3.3)
export const PILLOW = [-8.5, -10.1];
export const NIGHT = [-2.4, -10.4], NIGHT_Y = 3.2;  // the nightstand (the clock on it)
export const WIN = [4.5, 8.6, 7.6, 5.6];           // the window in the back wall: x, y, w, h
export const DESK = [11.4, -8.6];
export const MIRZ = 3.2, MIRY = 6.4, MIRW = 4.8, MIRH = 9.2;   // the mirror on the right wall (x 15.7), centre z, y
export const MIRX = RW / 2;                        // the mirror plane
export const DOGBED = [5.2, -5.6];
// Grandpa's kitchen (next door), x 90..120
export const GK = [105, 0];
export const BOWL = [110, -8.8], COUNTER_Y = 3.6;
export const GCLOCK = [110, 10.0];   // right above the fishbowl (a gap in the cabinets)
// school: the classroom (x -22..22, z -17..17); the class faces -z; the show-and-tell table at the front
export const FRONTZ = -16.7, BACKZ = 16.7;
export const DESK_TOP = 2.55, SEAT_TOP = 1.55;
export const DESKS = [];
for (const z of [-5, 0.6, 6.2]) for (const x of [-13, -5, 3, 11]) DESKS.push([x, z]);
export const LILYDESK = [3, -5];
export const SHOW = [0, -11], SHOW_Y = 2.7;
export const PARKP = [11.5, -12.6];
// town: the road along x at z 0, the north sidewalk z -12..-7 (top y 0.5); my house at x 0; the school at x 150
export const WALKZ = -9.4, WALKY = 0.5;
export const HOUSE = [0, -22.2];
export const SCHOOL = [150, -30], SCHOOL_DOOR = [150, -29.4];
export const PARTY = [-140, 26];                    // Mia's party table (the backyard is south of the road)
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
    'RIDICULOUS': ['#ffffff', '#2f8fd6'], 'BAWK!': ['#ffd34d', '#e0453a'], 'STRUM!': ['#ffffff', '#2b2b3a'], 'CRUNCH': ['#ffffff', '#3a8a3a'] };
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
function partyHat(a = '#ff5c8a', b = '#ffd34d') {
  const g = new THREE.Group();
  const c = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.5, 20, 1, true), new THREE.MeshStandardMaterial({ map: stripeTex(a, b), roughness: 0.6, side: THREE.DoubleSide }));
  c.position.y = 0.75; g.add(c);
  const pm = new THREE.Mesh(geo('pom', () => new THREE.SphereGeometry(0.2, 10, 8)), mat(0xffffff)); pm.position.y = 1.52; g.add(pm);
  return g;
}
// Mom's birthday breakfast: a tray, a pancake stack with a candle, and bacon
function pancakeTray() {
  const g = new THREE.Group();
  box(g, 3.0, 0.16, 2.0, 0xffffff, 0, 0, 0, { r: 0.06 });
  const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.8, 0.08, 24), mat(0xf4f4f4)); pl.position.set(-0.5, 0.12, 0); g.add(pl);
  for (let k = 0; k < 4; k++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.18, 22), mat(0xe8a850, { roughness: 0.7 })); p.position.set(-0.5, 0.24 + k * 0.17, 0); g.add(p); }
  const syr = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.06, 22), mat(0x9a4a10, { roughness: 0.2 })); syr.position.set(-0.5, 0.92, 0); g.add(syr);
  box(g, 0.3, 0.12, 0.3, 0xfff3a0, -0.45, 0.99, 0.05, { r: 0.04 });
  box(g, 0.09, 0.55, 0.09, 0x6ac8ff, -0.6, 1.2, -0.15, { r: 0.03 });
  const fl = new THREE.Mesh(geo('flame', () => new THREE.SphereGeometry(0.1, 8, 6)), new THREE.MeshBasicMaterial({ color: 0xffd060 })); fl.scale.y = 1.7; fl.position.set(-0.6, 1.58, -0.15); g.add(fl);
  for (let k = 0; k < 3; k++) { const b = new THREE.Group(); b.position.set(0.75, 0.14, -0.55 + k * 0.42); g.add(b);
    for (let j = 0; j < 4; j++) { const sgm = box(b, 0.36, 0.07, 0.22, j % 2 ? 0xb8442a : 0xd8603a, -0.5 + j * 0.33, 0.04 + (j % 2) * 0.05, 0, { r: 0.03 }); sgm.rotation.z = (j % 2 ? -0.3 : 0.3); } }
  g.userData.flame = fl;
  return g;
}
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
function leashFx(scene, n = 14) {
  const segs = Array.from({ length: n }, () => { const m = new THREE.Mesh(geo('lseg', () => new THREE.CylinderGeometry(0.06, 0.06, 1, 6)), mat(0xe0453a, { roughness: 0.5 })); m.visible = false; m.castShadow = true; scene.add(m); return m; });
  const A = new THREE.Vector3(), B = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), D = new THREE.Vector3();
  const pt = (u, a, b, sag) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - sag * 4 * u * (1 - u), lerp(a[2], b[2], u)];
  const f = (a, b, sag = 0.8) => {
    for (let k = 0; k < n; k++) {
      const p0 = pt(k / n, a, b, sag), p1 = pt((k + 1) / n, a, b, sag);
      A.set(...p0); B.set(...p1); D.subVectors(B, A); const L = D.length();
      const m = segs[k]; m.visible = true; m.position.addVectors(A, B).multiplyScalar(0.5); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(Y, D.normalize());
    }
  };
  f.hide = () => { for (const m of segs) m.visible = false; };
  return f;
}
// a glass fishbowl with water, gravel and a plant; returns { g, fish }
function fishbowl(p, x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); p.add(g);
  const water = new THREE.Mesh(new THREE.SphereGeometry(1.25, 28, 20, 0, Math.PI * 2, 0.55, Math.PI - 0.55), new THREE.MeshStandardMaterial({ color: 0x7fd0ff, transparent: true, opacity: 0.35, roughness: 0.1, depthWrite: false }));
  water.position.y = 1.25; g.add(water);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(1.35, 28, 20, 0, Math.PI * 2, 0.35, Math.PI - 0.5), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0.1, depthWrite: false, side: THREE.DoubleSide }));
  glass.position.y = 1.3; g.add(glass);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.06, 6, 24), mat(0xe8f4ff, { roughness: 0.1 })); rim.rotation.x = Math.PI / 2; rim.position.y = 2.55; g.add(rim);
  for (let k = 0; k < 14; k++) { const s = new THREE.Mesh(geo('pebble', () => new THREE.SphereGeometry(0.16, 6, 4)), mat([0xff8fc0, 0x6ac8ff, 0xffd34d, 0xffffff][k % 4])); const a = k * 2.4; s.position.set(Math.cos(a) * 0.4 * (k % 3) * 0.7, 0.2, Math.sin(a) * 0.3 * (k % 3) * 0.7); g.add(s); }
  for (let k = 0; k < 3; k++) { const l = box(g, 0.12, 0.9 + k * 0.2, 0.12, 0x3ecf8e, -0.5 + k * 0.18, 0.6 + k * 0.1, -0.3, { r: 0.05 }); l.rotation.z = -0.2 + k * 0.2; }
  const fish = new Goldfish({ color: 0xff8a1f, scale: 0.55 }); fish.root.position.set(0, 1.3, 0); g.add(fish.root);
  return { g, fish };
}

// ======================= HOME: my bedroom (and its mirror twin), Grandpa's kitchen =======================
const wallTex = () => once('wallpaper', () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#cfe4fa'; g.fillRect(0, 0, w, h);
  const r = rng(5);
  for (let k = 0; k < 18; k++) {
    const x = r() * w, y = r() * h, s = 5 + r() * 7; g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.9)' : 'rgba(255,214,90,0.9)';
    g.beginPath(); for (let j = 0; j < 10; j++) { const a = (j / 10) * 6.283 - 1.57, rr = j % 2 ? s * 0.45 : s; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill();
  }
}, { repeat: [4, 2] }));
const photoTex = () => once('photo', () => canvasTex(256, 200, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8fd0ff'); gr.addColorStop(1, '#d8f4c0'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#5dbb4f'; g.fillRect(0, 150, w, 50);
  g.font = `120px ${EMOJI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🧒', 90, 110); g.fillText('🐶', 176, 128);
  g.font = `40px ${EMOJI}`; g.fillText('❤️', 134, 40);
}));
function bedroom(scene, S) {
  const g = new THREE.Group(); scene.add(g); S.roomG = g;
  const W = RW, D = RD, H = RH;
  const wm = new THREE.MeshStandardMaterial({ map: wallTex(), roughness: 0.92 });
  const add = (p, w, h, d, x, y, z, m = wm) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.receiveShadow = true; p.add(b); return b; };
  add(g, W, 0.4, D, 0, -0.2, 0, new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xffffff, roughness: 0.6 }));
  add(g, W, 0.6, D, 0, H + 0.3, 0, mat(0xfbfbf8));
  add(g, 0.6, H, D, -W / 2, H / 2, 0);
  add(g, W, H, 0.6, 0, H / 2, D / 2);
  // the back wall, around the window
  const [wx, wy, ww, wh] = WIN, bz = -D / 2;
  add(g, wx - ww / 2 + W / 2, H, 0.6, (-W / 2 + wx - ww / 2) / 2, H / 2, bz);
  add(g, W / 2 - wx - ww / 2, H, 0.6, (wx + ww / 2 + W / 2) / 2, H / 2, bz);
  add(g, ww, wy - wh / 2, 0.6, wx, (wy - wh / 2) / 2, bz);
  add(g, ww, H - wy - wh / 2, 0.6, wx, (H + wy + wh / 2) / 2, bz);
  for (const [w, h, x, y] of [[ww + 0.6, 0.4, wx, wy + wh / 2], [ww + 0.6, 0.4, wx, wy - wh / 2], [0.35, wh, wx - ww / 2, wy], [0.35, wh, wx + ww / 2, wy], [0.18, wh, wx, wy], [ww, 0.18, wx, wy]])
    box(g, w, h, 0.5, 0xffffff, x, y, bz + 0.05, { r: 0.03 });
  box(g, ww + 1.2, 0.3, 1.0, 0xffffff, wx, wy - wh / 2 - 0.25, bz + 0.5, { r: 0.05 });
  S.skyM = new THREE.MeshBasicMaterial({ map: winTex('day'), toneMapped: false });
  const sp = new THREE.Mesh(new THREE.PlaneGeometry(ww * 2.4, wh * 2.4), S.skyM); sp.position.set(wx, wy, bz - 3); g.add(sp);
  // curtains
  for (const sx of [-1, 1]) box(g, 1.6, wh + 1.6, 0.4, 0xffd34d, wx + sx * (ww / 2 + 0.9), wy + 0.1, bz + 0.6, { r: 0.15, matOpts: { map: K.carpetTex('#ffd34d') } });
  box(g, ww + 5, 0.2, 0.2, 0xffffff, wx, wy + wh / 2 + 1.0, bz + 0.7, { r: 0.05 });
  // baseboards (not on the mirror wall)
  for (const [w, d, x, z] of [[W - 0.6, 0.3, 0, -D / 2 + 0.4], [W - 0.6, 0.3, 0, D / 2 - 0.4], [0.3, D - 0.6, -W / 2 + 0.4, 0]]) box(g, w, 0.8, d, 0xffffff, x, 0.4, z, { r: 0.03, cast: false });
  // the bed
  const { x: bx, z0, z1, w: bw } = BED, bl = z1 - z0, bzc = (z0 + z1) / 2;
  const wood = new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xc8905a, roughness: 0.6 });
  box(g, bw, 1.2, bl, 0, bx, 1.0, bzc, { r: 0.1, material: wood });
  box(g, bw - 0.3, 1.2, bl - 0.4, 0xffffff, bx, MATT_Y - 0.6, bzc + 0.1, { r: 0.25 });
  box(g, bw + 0.6, 6.4, 0.6, 0, bx, 3.2, z0 + 0.3, { r: 0.25, material: wood });
  box(g, bw + 0.6, 3.6, 0.6, 0, bx, 1.8, z1 + 0.1, { r: 0.2, material: wood });
  for (const sx of [-1, 1]) { const k = new THREE.Mesh(geo('bedKnob', () => new THREE.SphereGeometry(0.4, 12, 8)), mat(0xc8905a)); k.position.set(bx + sx * (bw / 2 + 0.1), 3.8, z1 + 0.1); g.add(k); }
  S.pillow = box(g, 4.8, 0.8, 2.2, 0xffffff, PILLOW[0], MATT_Y + 0.35, PILLOW[1], { r: 0.38 });
  // the blanket: a rocket-blue quilt (S.blanket can be raised over me)
  S.blanket = box(scene, bw + 0.2, 0.4, 7.6, 0, bx, MATT_Y + 0.18, z1 - 3.9, { r: 0.18, material: new THREE.MeshStandardMaterial({ map: stripeTex('#2f6ad6', '#4f8af0'), roughness: 0.9 }) });
  // the nightstand, its lamp and the alarm clock
  const [nx, nz] = NIGHT;
  box(g, 3.0, NIGHT_Y, 2.6, 0xf4f4f4, nx, NIGHT_Y / 2, nz, { r: 0.1 });
  for (const y of [1.0, 2.3]) box(g, 0.6, 0.2, 0.2, 0x2f8fd6, nx, y, nz + 1.35, { r: 0.05 });
  const lb = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 1.4, 14), mat(0x2f8fd6)); lb.position.set(nx - 0.8, NIGHT_Y + 0.7, nz - 0.5); g.add(lb);
  S.lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.95, 1.0, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0xfff1c8, emissive: 0xffd890, emissiveIntensity: 0.2, side: THREE.DoubleSide }));
  S.lampShade.position.set(nx - 0.8, NIGHT_Y + 1.8, nz - 0.5); g.add(S.lampShade);
  box(g, 1.9, 1.0, 0.9, 0x2b2b3a, nx + 0.5, NIGHT_Y + 0.5, nz + 0.4, { r: 0.18 });
  S.clockM = new THREE.MeshBasicMaterial({ map: digitsTex(7, 30), toneMapped: false });
  const cf = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.7), S.clockM); cf.position.set(nx + 0.5, NIGHT_Y + 0.5, nz + 0.86); g.add(cf);
  S.clockAt = [nx + 0.5, NIGHT_Y + 0.5, nz + 0.9];
  S.setClock = (h, m) => { const t = digitsTex(h, m); if (S.clockM.map !== t) { S.clockM.map = t; S.clockM.needsUpdate = true; } };
  // the desk by the window, its chair, a globe, a pencil cup; the corkboard with the photo of me and Biscuit
  const [dx, dz] = DESK;
  box(g, 3.4, 0.3, 6.0, 0, dx + 2.0, 3.3, dz, { r: 0.06, material: wood });
  for (const sz of [-2.6, 2.6]) box(g, 3.0, 3.2, 0.3, 0xf4f4f4, dx + 2.0, 1.6, dz + sz, { r: 0.05 });
  const gl = new THREE.Mesh(new THREE.SphereGeometry(0.7, 18, 12), new THREE.MeshStandardMaterial({ map: K.carpetTex('#3a8ad8'), roughness: 0.5 })); gl.position.set(dx + 2.4, 4.6, dz - 1.6); g.add(gl);
  box(g, 0.2, 0.9, 0.2, 0x8a5a33, dx + 2.4, 3.8, dz - 1.6, { r: 0.05 });
  const pc = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.7, 12), mat(0xe0453a)); pc.position.set(dx + 2.6, 3.8, dz + 1.6); g.add(pc);
  for (let k = 0; k < 3; k++) box(g, 0.08, 0.9, 0.08, [0xffd34d, 0x3ecf8e, 0x2f8fd6][k], dx + 2.5 + k * 0.1, 4.3, dz + 1.55 + k * 0.05, { r: 0.02 });
  K.chair(g, dx - 1.2, dz + 0.2, Math.PI / 2, 0xe0453a);
  box(g, 0.2, 4.2, 5.4, 0xc89a62, W / 2 - 0.42, 8.6, dz, { r: 0.04 });
  plane(g, 2.6, 2.0, photoTex(), W / 2 - 0.55, 9.0, dz - 0.9, -Math.PI / 2, 0.12);
  plane(g, 1.8, 2.3, posterTex(['A+', '⭐'], '#ffffff', '#e0453a', 200, 260), W / 2 - 0.55, 8.2, dz + 1.6, -Math.PI / 2, 0.1);
  // a shelf of toys over the bed, posters on the left wall, a toy box, the rug
  K.shelf(g, BED.x, 10.2, z0 + 0.95, 6, 6, 3);
  plane(g, 4.6, 5.8, posterTex(['TO THE', 'MOON', '🚀'], '#2b3a67', '#ffd34d'), -W / 2 + 0.34, 8.4, -4, Math.PI / 2, 0.14);
  plane(g, 4.6, 5.8, posterTex(['ROAR!', '🦖', 'DINO'], '#3ecf8e', '#ffffff'), -W / 2 + 0.34, 8.4, 4.5, Math.PI / 2, 0.14);
  box(g, 4.4, 2.6, 2.6, 0xe0453a, -W / 2 + 2.0, 1.3, 7.6, { r: 0.15 }); box(g, 4.6, 0.4, 2.8, 0xffd34d, -W / 2 + 2.0, 2.7, 7.6, { r: 0.1 });
  K.rug(g, 3.0, 0.5, 13, 9, 0x8fd0ff);
  // the dog bed (a purple ring, a cushion, a chew bone)
  const db = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.6, 10, 24), mat(0x8e44ad, { roughness: 0.9 })); db.rotation.x = -Math.PI / 2; db.position.set(DOGBED[0], 0.55, DOGBED[1]); g.add(db);
  const cu = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.4, 24), mat(0xd8b8ff)); cu.position.set(DOGBED[0], 0.25, DOGBED[1]); g.add(cu);
  const bone = new THREE.Group(); bone.position.set(DOGBED[0] + 2.6, 0.25, DOGBED[1] + 1.4); bone.rotation.y = 0.6; g.add(bone);
  box(bone, 1.1, 0.22, 0.22, 0xffffff, 0, 0, 0, { r: 0.1 }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const k = new THREE.Mesh(geo('boneK', () => new THREE.SphereGeometry(0.17, 8, 6)), mat(0xffffff)); k.position.set(sx * 0.58, 0, sz * 0.12); bone.add(k); }
  // birthday: the banner, balloons, bunting
  K.signBoard(g, 'HAPPY 10th BIRTHDAY!', 0, 13.1, -D / 2 + 0.36, 17, 1.8, { bg: '#ff5c8a', fg: '#ffffff', border: '#ffd34d' });
  S.balloons = [];
  for (const [x, y, z, c] of [[-4.4, 7.4, z1 + 0.2, 0xff5c8a], [-3.6, 8.3, z1 - 0.3, 0xffd34d], [-4.9, 8.6, z1 - 0.6, 0x2f8fd6], [13.6, 8.2, -3.2, 0x3ecf8e], [14.3, 9.0, -2.4, 0xff9a2e], [12.9, 9.3, -3.8, 0xb68cf0]]) S.balloons.push(K.balloon(g, x, y, z, c, 0.7));
  K.bunting(g, [-W / 2 + 0.6, 13.8, -D / 2 + 0.8], [-W / 2 + 0.6, 13.8, D / 2 - 0.8], { n: 14, sag: 1.6 });
  // a ceiling light
  S.ceilLamp = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.3, 24), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4d8, emissiveIntensity: 1.0 })); S.ceilLamp.position.set(0, H - 0.1, 0); g.add(S.ceilLamp);
  // the right wall, around the mirror (not part of the room group: the mirror twin doesn't need it)
  const mz0 = MIRZ - MIRW / 2, mz1 = MIRZ + MIRW / 2, my0 = MIRY - MIRH / 2, my1 = MIRY + MIRH / 2;
  add(scene, 0.6, H, mz0 + D / 2, W / 2, H / 2, (-D / 2 + mz0) / 2);
  add(scene, 0.6, H, D / 2 - mz1, W / 2, H / 2, (mz1 + D / 2) / 2);
  add(scene, 0.6, my0, MIRW, W / 2, my0 / 2, MIRZ);
  add(scene, 0.6, H - my1, MIRW, W / 2, (H + my1) / 2, MIRZ);
  for (const [w, d, x, z] of [[0.3, mz0 + D / 2 - 0.6, W / 2 - 0.4, (-D / 2 + mz0) / 2], [0.3, D / 2 - mz1 - 0.6, W / 2 - 0.4, (mz1 + D / 2) / 2]]) box(scene, w, 0.8, d, 0xffffff, x, 0.4, z, { r: 0.03, cast: false });
  // the mirror's white frame and its glass (a faint sheen)
  for (const [h, d, y, z] of [[0.45, MIRW + 0.9, my1 + 0.22, MIRZ], [0.45, MIRW + 0.9, my0 - 0.22, MIRZ], [MIRH, 0.45, MIRY, mz0 - 0.22], [MIRH, 0.45, MIRY, mz1 + 0.22]])
    box(scene, 0.5, h, d, 0xffffff, W / 2 - 0.4, y, z, { r: 0.08 });
  const sheen = once('sheen', () => canvasTex(128, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h); const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, 'rgba(210,235,255,0.09)'); gr.addColorStop(1, 'rgba(210,235,255,0.03)'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,255,255,0.13)'; for (const [x0, ww] of [[20, 18], [52, 8]]) { c.beginPath(); c.moveTo(x0, h); c.lineTo(x0 + ww, h); c.lineTo(x0 + ww + 70, 0); c.lineTo(x0 + 70, 0); c.fill(); }
  }));
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(MIRW, MIRH), new THREE.MeshBasicMaterial({ map: sheen, transparent: true, depthWrite: false, toneMapped: false }));
  glass.position.set(W / 2 - 0.32, MIRY, MIRZ); glass.rotation.y = -Math.PI / 2; glass.renderOrder = 5; scene.add(glass);
  // the mirror twin: the room, reflected across the mirror plane (x = MIRX); its own lamp
  const mg = new THREE.Group(); mg.position.x = 2 * MIRX; mg.scale.x = -1; scene.add(mg); S.mirrorG = mg;
  const twin = g.clone(); mg.add(twin);
  const tb = S.blanket.clone(); mg.add(tb); S.blanketM = tb;
  // the right wall's far side as seen in the mirror is the real right wall's inside: the twin needs its own right wall (seen
  // only past the frame), so add a plain wall at the far end of the twin (the reflection of the left wall is in the clone)
  S.lamp = new THREE.PointLight(0xffc880, 0, 16, 1.6); S.lamp.position.set(nx - 0.8, NIGHT_Y + 2.4, nz + 0.4); scene.add(S.lamp);
  S.clockGlow = new THREE.PointLight(0xff3a3a, 0, 6, 1.6); S.clockGlow.position.set(nx + 0.5, NIGHT_Y + 0.9, nz + 1.6); scene.add(S.clockGlow);
  S.moon = new THREE.PointLight(0x8fb0ff, 0, 40, 1.1); S.moon.position.set(wx, wy + 1, bz + 4); scene.add(S.moon);
  S.fill = new THREE.PointLight(0xfff0d8, 22, 46, 1.3); S.fill.position.set(0, 12, 4); scene.add(S.fill);
}
function grandpaKitchen(scene, S) {
  const [cx, cz] = GK, W = 30, D = 22, H = 14;
  room6(scene, cx, cz, { W, D, H, wall: 0xfff3cc, floor: 'tile', floorColor: 0xf0e8d8 });
  const bz = cz - D / 2 + 0.3;
  // the counter along the back wall; cabinets over it; the fishbowl; a kettle and a radio
  box(scene, 20, COUNTER_Y - 0.3, 3.0, 0xffffff, cx + 3, (COUNTER_Y - 0.3) / 2, bz + 1.6, { r: 0.06 });
  box(scene, 20.4, 0.3, 3.4, 0xc8a070, cx + 3, COUNTER_Y - 0.15, bz + 1.7, { r: 0.04, matOpts: { map: K.woodTex() } });
  for (let k = 0; k < 2; k++) box(scene, 4.6, 3.6, 1.8, 0xa8d8c0, cx - 4.5 + k * 5, 10.6, bz + 0.9, { r: 0.06 });
  for (let k = 0; k < 6; k++) box(scene, 0.5, 0.18, 0.18, 0xffffff, cx - 5.6 + k * 3.4, 2.4, bz + 3.15, { r: 0.04 });
  S.bowl = fishbowl(scene, BOWL[0], COUNTER_Y, BOWL[1]);
  const ket = new THREE.Mesh(new THREE.SphereGeometry(0.8, 16, 12), mat(0xe0453a, { roughness: 0.3, metalness: 0.2 })); ket.position.set(cx + 10.5, COUNTER_Y + 0.7, bz + 1.6); scene.add(ket);
  box(scene, 2.0, 1.2, 1.0, 0x8a5a33, cx - 3.5, COUNTER_Y + 0.6, bz + 1.4, { r: 0.12 });
  // the clock on the back wall, left of the cabinets
  S.gClockM = new THREE.MeshStandardMaterial({ map: wallClockTex(11, 59), roughness: 0.5, emissive: 0xffffff, emissiveMap: wallClockTex(11, 59), emissiveIntensity: 0.2 });
  const ck = new THREE.Mesh(new THREE.CircleGeometry(1.7, 40), S.gClockM); ck.position.set(GCLOCK[0], GCLOCK[1], bz + 0.32); scene.add(ck);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.16, 8, 40), mat(0x8a5a33)); rim.position.set(GCLOCK[0], GCLOCK[1], bz + 0.34); scene.add(rim);
  S.setGClock = (h, m) => { const t = wallClockTex(h, m); if (S.gClockM.map !== t) { S.gClockM.map = t; S.gClockM.emissiveMap = t; S.gClockM.needsUpdate = true; } };
  fakeWindow(scene, cx + 11, 9.0, bz + 0.3, 0, 5.4, 4.0, 'night');
  // the table, two chairs, Grandpa's newspaper
  K.table(scene, cx - 5, cz + 3, { W: 7, D: 5, H: 3.4, color: 0x9a6a43, cloth: 0xff9a9a });
  K.chair(scene, cx - 5, cz + 6.6, Math.PI, 0x8a5a33); K.chair(scene, cx - 9.6, cz + 3, Math.PI / 2, 0x8a5a33);
  box(scene, 2.2, 0.05, 1.6, 0xf0f0e8, cx - 4.2, 3.85, cz + 2.6, { r: 0.01 });
  S.gLamp = new THREE.PointLight(0xffc880, 26, 26, 1.5); S.gLamp.position.set(cx + 4, 9.5, cz - 3); scene.add(S.gLamp);
  S.gMoon = new THREE.PointLight(0x8fb0ff, 10, 30, 1.2); S.gMoon.position.set(cx + 9, 9, bz + 4); scene.add(S.gMoon);
  const shade_ = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.6, 1.2, 18, 1, true), new THREE.MeshStandardMaterial({ color: 0xffd890, emissive: 0xffc870, emissiveIntensity: 0.9, side: THREE.DoubleSide })); shade_.position.set(cx + 4, 11.4, cz - 3); scene.add(shade_);
  box(scene, 0.1, 2.6, 0.1, 0x2b2b3a, cx + 4, 13.0, cz - 3, { r: 0.02 });
}
export function makeHome() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.background = new THREE.Color(0x2a2620);
  indoorLights(scene, S, { hemi: 1.1, sun: 1.35 });
  bedroom(scene, S); grandpaKitchen(scene, S);
  cast(scene, S, [['me', ME], ['mePJ', MEPJ], ['mom', MOM], ['grandpa', GRANDPA]]);
  // my reflection: a second me inside the mirror twin (posed like me; the twin's scale flips it)
  S.mePJM = new Character(MEPJ); S.mirrorG.add(S.mePJM.root); S.mePJM.root.visible = false; S.chars.mePJM = S.mePJM;
  S.dog = S.pet(new Pet(BISCUIT));
  S.dogM = new Pet(BISCUIT); S.mirrorG.add(S.dogM.root); S.dogM.root.visible = false; S.pets.push(S.dogM);
  S.tray = S.hold(S.mom, pancakeTray(), 'R', [0.95, -2.15, 0.35], [1.4, 0, 0]);
  S.teddy = teddy(1.0); scene.add(S.teddy); S.props.push(S.teddy);
  S.teddyM = teddy(1.0); S.mirrorG.add(S.teddyM); S.props.push(S.teddyM);
  S.myTeddy = S.hold(S.mePJ, teddy(0.8), 'L', [0.3, -2.0, 0.6], [1.2, 0, 0]);
  S.ball = ball(); scene.add(S.ball); S.props.push(S.ball);
  S.hats = [S.onHead(S.mePJ, partyHat('#2f8fd6', '#ffd34d'), [0.15, 0.95, 0.05])];
  fxInto(scene, S);
  S.say = bubbles(scene, 4);
  const NIGHTSKY = { hemi: 0x7a8ad8 };
  S.setNight = (k) => {
    S.hemi.intensity = lerp(S._hemi0, 0.42, k); S.hemi.color.setHex(k > 0.5 ? NIGHTSKY.hemi : 0xfff4e0);
    S.sun.color.setHex(k > 0.5 ? 0x9ab0ff : 0xfff0d6);
    S._night = k;
    S.fill.intensity = lerp(22, 3, k); S.moon.intensity = 16 * k; S.lamp.intensity = 0;
    S.clockGlow.intensity = 3.5 * k;
    S.ceilLamp.material.emissiveIntensity = lerp(1.0, 0.05, k);
    const t = winTex(k > 0.5 ? 'night' : 'day'); if (S.skyM.map !== t) { S.skyM.map = t; S.skyM.needsUpdate = true; }
  };
  const light0 = S.light;
  S.light = (x, z, dx = 40, dz = 50, k = 1) => light0(x, z, dx, dz, k * lerp(1, 0.22, S._night ?? 0));
  S.tick = (T) => { S.balloons.forEach((b, i) => { b.rotation.z = Math.sin(T * 1.1 + i) * 0.05; b.rotation.x = Math.sin(T * 0.9 + i * 2) * 0.04; }); const f = S.tray.userData.flame; if (f) f.scale.set(1 + Math.sin(T * 31) * 0.12, 1.7 + Math.sin(T * 23) * 0.25, 1); };
  S.reset = () => {
    S.hideCast(); S.fxClear(); S.say.clear(); S.setNight(0); S.setClock(7, 30); S.setGClock(11, 59);
    S.blanket.visible = true; S.blanket.position.set(BED.x, MATT_Y + 0.18, BED.z1 - 3.9); S.blanket.rotation.set(0, 0, 0); S.blanket.scale.set(1, 1, 1);
    S.blanketM.position.copy(S.blanket.position); S.blanketM.rotation.copy(S.blanket.rotation); S.blanketM.scale.copy(S.blanket.scale);
    S.light(0, -2);
  };
  S.reset();
  return S;
}

// ======================= SCHOOL: the classroom on show-and-tell day =======================
const chalk = (g, text, x, y, size, a = 0.92) => { g.font = `700 ${size}px Montserrat, Arial`; g.fillStyle = `rgba(250,250,240,${a})`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x, y); };
const boardTex = () => once('board', () => canvasTex(1024, 376, (g, w, h) => {
  g.fillStyle = '#2f5a46'; g.fillRect(0, 0, w, h);
  const r = rng(7); for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(255,255,255,${r() * 0.04})`; g.fillRect(r() * w, r() * h, 3 + r() * 40, 2 + r() * 6); }
  chalk(g, 'SHOW & TELL!', 420, 80, 82);
  chalk(g, 'TODAY:', 300, 200, 46, 0.85); chalk(g, '1. NOAH + his dog', 420, 270, 44, 0.85);
  // a chalk dog
  g.strokeStyle = 'rgba(255,240,170,0.95)'; g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.ellipse(860, 230, 80, 48, 0, 0, 6.3); g.stroke();
  g.beginPath(); g.arc(790, 160, 40, 0, 6.3); g.stroke();
  g.beginPath(); g.moveTo(760, 140); g.lineTo(748, 190); g.moveTo(820, 140); g.lineTo(834, 188); g.stroke();
  for (const x of [810, 840, 890, 915]) { g.beginPath(); g.moveTo(x, 270); g.lineTo(x, 320); g.stroke(); }
  g.beginPath(); g.moveTo(940, 210); g.quadraticCurveTo(985, 170, 975, 140); g.stroke();
  g.fillStyle = 'rgba(255,240,170,0.95)'; g.beginPath(); g.arc(778, 158, 6, 0, 6.3); g.arc(806, 158, 6, 0, 6.3); g.fill();
  g.strokeStyle = 'rgba(255,140,170,0.95)'; g.beginPath(); for (let k = 0; k < 20; k++) { const a = k / 20 * 6.283; const x = 960 + 16 * Math.pow(Math.sin(a), 3), y = 80 - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a)); k ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); g.stroke();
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
  // the chair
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
  // the chalkboard, the alphabet, the clock
  plane(scene, 18, 6.6, boardTex(), cx - 2, 8.4, cz + FRONTZ + 0.14, 0, 0.12);
  for (const [w, h, x, y] of [[18.8, 0.4, 0, 11.9], [18.8, 0.4, 0, 4.9], [0.4, 7.4, -9.2, 8.4], [0.4, 7.4, 9.2, 8.4]]) box(scene, w, h, 0.3, 0x9a6a43, cx - 2 + x, y, cz + FRONTZ + 0.15, { r: 0.05, receive: false });
  box(scene, 17, 0.2, 0.7, 0x9a6a43, cx - 2, 4.85, cz + FRONTZ + 0.4, { r: 0.05 });
  plane(scene, 30, 1.15, abcTex(), cx, 13.4, cz + FRONTZ + 0.1, 0, 0.15);
  const clk = new THREE.Mesh(new THREE.CircleGeometry(1.1, 30), new THREE.MeshStandardMaterial({ map: wallClockTex(9, 15), roughness: 0.5 })); clk.position.set(cx + 13, 11.2, cz + FRONTZ + 0.2); scene.add(clk);
  // Ms. Park's desk (an apple, papers, a mug)
  box(scene, 7, 0.3, 3.2, 0x9a6a43, cx + 14, 3.4, cz - 11.6, { r: 0.06 }); box(scene, 6.6, 3.1, 0.2, 0x8a5a33, cx + 14, 1.75, cz - 10.2, { r: 0.04 });
  for (const sx of [-3.2, 3.2]) box(scene, 0.4, 3.2, 3.0, 0x8a5a33, cx + 14 + sx, 1.6, cz - 11.6, { r: 0.04 });
  const ap = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 10), mat(0xe0453a, { roughness: 0.35 })); ap.position.set(cx + 12, 3.95, cz - 11.2); scene.add(ap);
  box(scene, 1.8, 0.3, 1.3, 0xffffff, cx + 15, 3.7, cz - 11.8, { r: 0.02 }); box(scene, 0.6, 0.7, 0.6, 0x2f8fd6, cx + 16.5, 3.9, cz - 12, { r: 0.1 });
  // the show-and-tell table: a little round table with a star cloth
  const [tx, tz] = SHOW;
  const top = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.0, 0.25, 28), mat(0xffd34d)); top.position.set(tx, SHOW_Y - 0.12, tz); top.castShadow = top.receiveShadow = true; scene.add(top);
  const cloth = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.3, 1.0, 28, 1, true), new THREE.MeshStandardMaterial({ map: stripeTex('#ff5c8a', '#ff8fb0'), side: THREE.DoubleSide, roughness: 0.8 })); cloth.position.set(tx, SHOW_Y - 0.65, tz); scene.add(cloth);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.4, SHOW_Y - 0.2, 10), mat(0x9a6a43)); leg.position.set(tx, (SHOW_Y - 0.2) / 2, tz); scene.add(leg);
  K.signBoard(scene, '⭐ SHOW & TELL ⭐', tx, SHOW_Y - 0.75, tz + 2.32, 3.6, 0.7, { bg: '#ffffff', fg: '#e0453a' });
  // the windows (+x wall), posters (-x wall), cubbies and the star chart (the back wall)
  for (const z of [-9, 0, 9]) fakeWindow(scene, cx + W / 2 - 0.32, 8.2, cz + z, -Math.PI / 2, 6.4, 5.4);
  plane(scene, 4.4, 5.5, posterTex(['BE YOU!', '⭐ ⭐ ⭐', 'be kind'], '#ff8fc0', '#ffffff'), cx - W / 2 + 0.34, 8.6, cz - 6, Math.PI / 2);
  plane(scene, 4.4, 5.5, posterTex(['PETS!', '🐶 🐱 🐟', 'we love them'], '#6ac8ff', '#ffffff'), cx - W / 2 + 0.34, 8.6, cz + 5, Math.PI / 2);
  const cub = new THREE.Group(); cub.position.set(cx - 13, 0, cz + BACKZ - 0.9); scene.add(cub);
  box(cub, 13, 4.2, 1.6, 0xe8c98a, 0, 2.1, 0, { r: 0.05 });
  for (let k = 0; k < 10; k++) box(cub, 2.2, 1.4, 0.2, [0xe0453a, 0x2f8fd6, 0xffd34d, 0x3ecf8e, 0xb68cf0][k % 5], -5.2 + (k % 5) * 2.6, 1.1 + Math.floor(k / 5) * 1.9, -0.85, { r: 0.06 });
  for (let k = 0; k < 4; k++) plane(scene, 2.6, 2.0, posterTex([['🌈', '🐶', '🚀', '🌻'][k]], ['#fff1a0', '#c8f0d0', '#e8d8f8', '#ffd8c8'][k], '#2b2b3a', 200, 160), cx - 18 + k * 3.2, 7.4 + (k % 2) * 0.4, cz + BACKZ - 0.08, Math.PI, 0.12);
  plane(scene, 10, 1.6, posterTex(['⭐ STAR STUDENTS ⭐'], '#ffd34d', '#c0303a', 640, 100), cx + 8, 13.0, cz + BACKZ - 0.08, Math.PI, 0.15);
  ceilingLights(scene, cx, cz, H, [[-10, -8], [10, -8], [-10, 6], [10, 6]]);
  const cols = [0x2f8fd6, 0xe0453a, 0x3ecf8e, 0xffd34d];
  DESKS.forEach(([x, z], k) => desk(scene, cx + x, cz + z, cols[k % 4]));
  S.fill = new THREE.PointLight(0xfff0d8, 14, 60, 1.2); S.fill.position.set(cx, 12, cz - 4); scene.add(S.fill);
}
// who sits where: k index -> desk index (Lily at the front, right of the aisle; my empty desk is the back-right one)
export const SEATS = [[0, 0], [1, 1], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10]];
export const LILY_SEAT = 2, MY_SEAT = 11;
export function makeSchool() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.background = new THREE.Color(0x2a2620);
  indoorLights(scene, S, { hemi: 1.15, sun: 1.5 });
  classroom(scene, S);
  cast(scene, S, [['me', ME], ['lily', LILY], ['park', PARK], ...KIDS.map((o, k) => ['k' + k, o])]);
  S.kids = KIDS.map((_, k) => S['k' + k]);
  S.dog = S.pet(new Pet(BISCUIT));
  S.myBag = S.onTorso(S.me, backpack(0xe0453a), [0, 1.0, -1.0]);
  S.homework = S.hold(S.park, paper('HOMEWORK'), 'R', [0, -2.2, 0.3], [0.2, 0, 0]);
  fxInto(scene, S);
  S.say = bubbles(scene, 4);
  // seat a kid at a desk (facing the board, -z)
  S.seat = (c, d, pose = {}, face = 'neutral', ry = Math.PI) => { const [x, z] = DESKS[d]; return S.put(c, x, z + 1.9, ry, { sit: true, armL: [-0.55, 0, 0.12], armR: [-0.55, 0, -0.12], ...pose }, face, SEAT_TOP - 1.36 * (c.o.scale ?? 1)); };
  S.tick = () => {};
  S.reset = () => { S.hideCast(); S.fxClear(); S.say.clear(); S.light(0, -4, 60, 10); };
  S.reset();
  return S;
}

// ======================= TOWN: our street, the school's front, Mia's party =======================
function picket(p, x0, x1, z, h = 2.6) {
  const n = Math.round((x1 - x0) / 1.1);
  for (let k = 0; k <= n; k++) { const b = box(p, 0.5, h, 0.22, 0xffffff, x0 + k * 1.1, h / 2, z, { r: 0.08 }); b.castShadow = true; }
  for (const y of [0.8, h - 0.6]) box(p, x1 - x0, 0.25, 0.18, 0xffffff, (x0 + x1) / 2, y, z - 0.15, { r: 0.04 });
}
function schoolFront(p, S) {
  const [x, z] = SCHOOL;
  K.shop(p, { x, z, W: 46, H: 17, D: 20, wall: 0xe8a07c, trim: 0xffffff, awning: null, sign: 'MAPLE ELEMENTARY', signBg: '#2b3a67', signFg: '#ffffff' });
  box(p, 8.4, 8.0, 0.4, 0xffffff, x, 4.0, z + 0.15, { r: 0.04 });
  for (const sx of [-1, 1]) box(p, 3.8, 7.4, 0.3, 0x2f8fd6, x + sx * 2.0, 3.7, z + 0.3, { r: 0.04 });
  for (const sx of [-1, 1]) box(p, 0.2, 1.2, 0.2, 0xffd34d, x + sx * 0.5, 3.8, z + 0.5, { r: 0.05 });
  // the steps and the path to the sidewalk
  for (let k = 0; k < 3; k++) box(p, 14 - k * 1.2, 0.35, 1.6, 0xd8d2c6, x, 0.17 + k * 0.35, z + 2.8 - k * 0.9, { r: 0.04 });
  box(p, 7, 0.12, 16, 0xd8d2c6, x, 0.06, z + 11, { r: 0.02, cast: false });
  // the flagpole, a bike rack, flower beds, a bench
  box(p, 0.35, 20, 0.35, 0xe8e8ee, x - 16, 10, z + 6, { r: 0.1, matOpts: { metalness: 0.5, roughness: 0.3 } });
  S.flag = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.8, 8, 1), new THREE.MeshStandardMaterial({ map: once('flagT', () => canvasTex(128, 80, (g) => { g.fillStyle = '#2f8fd6'; g.fillRect(0, 0, 128, 80); g.fillStyle = '#ffd34d'; g.font = '900 48px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('★', 64, 42); })), side: THREE.DoubleSide, roughness: 0.7 }));
  S.flag.position.set(x - 13.8, 18.4, z + 6); p.add(S.flag);
  for (let k = 0; k < 6; k++) { const r = new THREE.Mesh(geo('rackLoop', () => new THREE.TorusGeometry(0.9, 0.08, 6, 16, Math.PI)), mat(0x3a8a5a, { metalness: 0.4, roughness: 0.4 })); r.position.set(x + 12 + k * 1.2, 0, z + 7); r.rotation.y = Math.PI / 2; p.add(r); }
  K.flowerBed(p, x - 9, z + 3.8, 7, 2.2); K.flowerBed(p, x + 9, z + 3.8, 7, 2.2);
  K.bench(p, x + 18, z + 3.4, 0);
  for (const sx of [-1, 1]) K.leafyTree(p, x + sx * 30, z + 8, 1.2, 11 + sx);
}
function party(p, S) {
  const [px, pz] = PARTY;
  // Mia's house beyond the yard (facing the street), the picket fence along the sidewalk
  K.cottage(p, { x: px, z: pz + 24, ry: Math.PI, siding: 0xffe0ec, roof: 0x6a5ab8, door: 0x3ecf8e, seed: 9, fence: false, W: 24 });
  picket(p, px - 26, px - 3, 12.4); picket(p, px + 3, px + 26, 12.4);
  // the table, the cake, presents, the banner on two poles, balloons
  K.table(p, px, pz, { W: 10, D: 5, H: 3.4, color: 0x9a6a43, cloth: 0xffffff });
  K.chocolateCake(p, px - 1.2, 3.85, pz, 0.36);
  S.candles = [];
  for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283; const c = box(p, 0.1, 0.6, 0.1, [0xff5c8a, 0x2f8fd6, 0xffd34d][k % 3], px - 1.2 + Math.cos(a) * 0.9, 5.9, pz + Math.sin(a) * 0.9, { r: 0.03 });
    const f = new THREE.Mesh(geo('flame', () => new THREE.SphereGeometry(0.1, 8, 6)), new THREE.MeshBasicMaterial({ color: 0xffd060 })); f.scale.y = 1.7; f.position.set(c.position.x, 6.35, c.position.z); p.add(f); S.candles.push(f); }
  for (const [x, z, c, s] of [[-4.0, -0.9, 0x2f8fd6, 1], [-5.4, 0.7, 0xff5c8a, 0.8], [-3.6, 1.3, 0xffd34d, 0.7]]) { box(p, 1.4 * s, 1.2 * s, 1.4 * s, c, px + x, 3.6 + 0.6 * s, pz + z, { r: 0.08 }); box(p, 1.45 * s, 0.25, 0.3, 0xffffff, px + x, 3.6 + 0.6 * s, pz + z, { r: 0.04 }); }
  for (let k = 0; k < 6; k++) box(p, 0.9, 0.05, 0.9, 0xffffff, px - 4 + k * 1.6, 3.85, pz + 1.8, { r: 0.3 });
  for (const sx of [-1, 1]) box(p, 0.3, 9, 0.3, 0xffffff, px + sx * 9, 4.5, pz + 6, { r: 0.06 });
  K.signBoard(p, 'HAPPY BIRTHDAY MIA!', px, 8.0, pz + 6.02, 17, 2.0, { bg: '#b68cf0', fg: '#ffffff', border: '#ffd34d' });
  K.signBoard(p, 'HAPPY BIRTHDAY MIA!', px, 8.0, pz + 6, 17, 2.0, { bg: '#b68cf0', fg: '#ffffff', border: '#ffd34d' }, Math.PI);
  K.bunting(p, [px - 9, 8.9, pz + 6], [px - 14, 7.6, pz - 5], { n: 7 }); K.bunting(p, [px + 9, 8.9, pz + 6], [px + 14, 7.6, pz - 5], { n: 7 });
  for (const [x, y, z, c] of [[-9.6, 9.2, 6.4, 0xff5c8a], [-8.6, 10.0, 5.6, 0xffd34d], [9.2, 9.6, 5.8, 0x3ecf8e], [8.4, 10.3, 6.6, 0x2f8fd6], [-7.2, 6.8, -1.4, 0xb68cf0]]) K.balloon(p, px + x, y, pz + z, c, 0.8);
  K.leafyTree(p, px - 20, pz + 6, 1.3, 4); K.leafyTree(p, px + 21, pz + 2, 1.1, 6);
  K.flowerBed(p, px, pz + 14.5, 20, 2.5);
}
function street(p, S) {
  K.roadX(p, -280, 280, 0, { w: 14, walk: 5 });
  // north: our street's houses (mine is the blue one at x 0)
  const H = [[-70, 0xf3dcae, 0xb5473a, 3], [-35, 0xd8f0d0, 0x3a7a5a, 4], [0, 0xbfe0ff, 0x2f5d8a, 1], [35, 0xfff0b8, 0xb5473a, 5], [70, 0xffd8c8, 0x5a4a8a, 6], [102, 0xe8e0ff, 0xb5473a, 7]];
  for (const [x, siding, roof, seed] of H) K.cottage(p, { x, z: HOUSE[1], siding, roof, seed, porch: x === 0, W: 20 });
  // south: more houses, except at Mia's yard
  for (const [x, siding, roof, seed] of [[-60, 0xfff0b8, 0x3a7a5a, 12], [-25, 0xffd8c8, 0xb5473a, 13], [10, 0xd8f0d0, 0x5a4a8a, 14], [45, 0xf3dcae, 0x2f5d8a, 15], [80, 0xbfe0ff, 0xb5473a, 16], [115, 0xffe0ec, 0x3a7a5a, 17], [150, 0xf3dcae, 0x5a4a8a, 18], [-200, 0xd8f0d0, 0xb5473a, 19]])
    K.cottage(p, { x, z: 22.2, ry: Math.PI, siding, roof, seed, W: 20 });
  // trees and lamps along the sidewalks, mailboxes, a hydrant
  for (let x = -250; x <= 250; x += 24) { K.leafyTree(p, x + 6, -13.4, 0.75, Math.abs(x) + 2); if (Math.abs(x - 150) > 14) K.lampPost(p, x - 4, -11.4); }
  for (let x = -238; x <= 250; x += 30) K.leafyTree(p, x, 13.4, 0.72, Math.abs(x) + 31);
  for (const [x] of H) K.mailbox(p, x + 7, -11.6, 0, x === 0 ? 0xe0453a : 0x2f5d8a);
  K.hydrant(p, 52, -11.6);
  schoolFront(p, S); party(p, S);
  K.mountains(p, { r0: 900, r1: 1100 });
}
export function makeTown() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { shadow: 60 }));
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ map: K.grassTex(), roughness: 0.95 }));
  grass.rotation.x = -Math.PI / 2; grass.position.y = -0.03; grass.receiveShadow = true; scene.add(grass);
  street(scene, S);
  cast(scene, S, [['me', ME], ['lily', LILY], ['mia', MIA], ['mom', MOM], ...KIDS.slice(0, 8).map((o, k) => ['k' + k, o]), ['a0', ADULTS[0]], ['a1', ADULTS[1]]]);
  S.kids = KIDS.slice(0, 8).map((_, k) => S['k' + k]);
  S.dog = S.pet(new Pet(BISCUIT));
  S.cat = S.pet(new Pet({ kind: 'cat', fur: 0x9a9aa8, belly: 0xffffff, ear: 0x9a9aa8, collar: 0xff5c8a, tag: 0xf5c542, scale: 0.36 }));
  S.myBag = S.onTorso(S.me, backpack(0xe0453a), [0, 1.0, -1.0]);
  S.lilyBag = S.onTorso(S.lily, backpack(0xb68cf0), [0, 1.0, -1.0]);
  S.kidBags = [0, 1, 2, 3].map((k) => S.onTorso(S.kids[k], backpack([0x2f8fd6, 0xffd34d, 0x3ecf8e, 0xff9a2e][k]), [0, 1.0, -1.0]));
  S.hats = [S.mia, ...S.kids.slice(0, 5)].map((c, k) => S.onHead(c, partyHat(['#b68cf0', '#ff5c8a', '#2f8fd6', '#3ecf8e', '#ff9a2e', '#ffd34d'][k], '#ffffff'), [0.1, 0.95, 0]));
  S.ball = ball(); scene.add(S.ball); S.props.push(S.ball);
  S.leash = leashFx(scene);
  fxInto(scene, S);
  S.say = bubbles(scene, 5);
  // light: 0 morning/day, 1 golden hour (the walk home)
  const PAL = [
    { sun: 0xfff0d6, si: 3.0, hemi: 0xdcefff, hi: 1.25, top: 0x2f86e0, bot: 0xcfe8ff, fog: 0xcfe6fb },
    { sun: 0xffa060, si: 2.6, hemi: 0xffc8a0, hi: 0.95, top: 0x5a6ad0, bot: 0xffa870, fog: 0xf6b890 },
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
  // a low sun from the west for the golden hour (long shadows down the sidewalk)
  S.light = (x, z, k = 1) => {
    const sy = lerp(1, 0.32, S.mood);
    S.sun.position.set(x + 55 * k + 70 * S.mood, 95 * k * sy + 8, z + 75 * k); S.sun.target.position.set(x, 0, z);
    const c = S.sun.shadow.camera; c.left = c.bottom = -60 * k; c.right = c.top = 60 * k; c.updateProjectionMatrix();
  };
  S.tick = (T) => {
    const pos = S.flag.geometry.attributes.position; if (!S.flag.userData.x0) S.flag.userData.x0 = Float32Array.from(pos.array);
    const x0 = S.flag.userData.x0; for (let i = 0; i < pos.count; i++) { const x = x0[i * 3]; pos.array[i * 3 + 2] = Math.sin(x * 1.3 - T * 5) * 0.25 * (x + 2.2) / 4.4; } pos.needsUpdate = true;
    S.candles.forEach((f, i) => f.scale.set(1 + Math.sin(T * 31 + i) * 0.12, 1.7 + Math.sin(T * 23 + i * 2) * 0.25, 1));
  };
  S.reset = () => { S.hideCast(); S.fxClear(); S.say.clear(); S.leash.hide(); S.setMood(0); for (const f of S.candles) f.visible = true; S.light(0, -8); };
  S.reset();
  return S;
}
