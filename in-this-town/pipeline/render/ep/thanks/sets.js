// Sets for "In This Town - Mr. Grumble's Garden" (Part 29).
// 'day':   the town on a sunny day: a lemonade stand, the BAKERY (a jungle of flowers), the bus stop (flowers up to the
//          windows; the driver mows a path to the door), the Mother's Day street (the houses buried under hills of
//          flowers), and OUR street: every yard full of flowers except one, Mr. Grumble's (gray dirt, a dead tree, a
//          KEEP OUT sign). S.after(true): the morning after: his house painted bright, his yard bursting with flowers,
//          and a hill of flowers where the mailman used to be.
// 'night': our street that night: the whole street in his yard for a surprise party: string lights, balloons, a cake;
//          then his yard explodes into flowers (S.bloom).
// 'rooms': Mr. Grumble's living room: a table set for one, a cupcake with one candle, one birthday card; Lily's drawing
//          on the wall, her rock on the table, the window where she peeks in.
// Saying thank you: a POP, a puff of petals, and a flower springs up right where you're standing.
import * as THREE from 'three';
import { box, mat, rng, clamp, lerp, canvasTex, glowSprite, skyDome, stars, geo, smooth } from '/src/lib.js';
import { Character } from '/src/char.js';
import { Pet } from '/src/animals.js';
import { Crowd } from '/src/crowd.js';
import * as K from '/src/kit.js';
import { makeBus } from '/ep/bus/sets.js';

// ---------- looks ----------
export const GRUMBLE = { roblox: true, skin: 0xf0c8a0, hair: 0xe8e8e8, hairStyle: 'short', mustache: 0xe8e8e8, glasses: true, shirt: 0xe4dcc8,
  jacket: 0x7d7566, pants: 0x4a4a55, shoes: 0x5a3a24, sole: 0x3a2a1a, scale: 1.02 };
const lily = (shirt, bow) => ({ roblox: true, tee: true, skin: 0xf3c9a2, hair: 0xe8a845, hairStyle: 'pigtails', hat: 'bow', hatColor: bow, shirt,
  pants: 0x5a8ad8, jeans: true, sneakers: 0xffffff, sole: bow, scale: 0.62 });
export const LILY = lily(0xff9cc0, 0xff5c8a);
const LILY2 = lily(0xffd34d, 0x2f8fd6), LILY3 = lily(0xb68cf0, 0x3ecf8e);
const MAILMAN = { roblox: true, skin: 0x9c6a45, hair: 0x1c1712, hairStyle: 'short', hat: 'cap', hatColor: 0x2f5d8a, mustache: 0x1c1712, shirt: 0x9cc8ee,
  buttons: 0xffffff, pants: 0x2f5d8a, shoes: 0x1a1a1a, sole: 0x1a1a1a, scale: 1.0 };
const DRIVER = { roblox: true, skin: 0xe3b48b, hair: 0x6a4a2a, hairStyle: 'short', hat: 'cap', hatColor: 0x2a3a5a, beard: 0x6a4a2a, shirt: 0x2f8fd6,
  buttons: 0xffffff, pants: 0x2a3a5a, shoes: 0x1a1a1a, sole: 0x1a1a1a, scale: 1.04 };
const BAKER = { roblox: true, skin: 0xf6d2b0, hair: 0x8a5a3a, hairStyle: 'short', hat: 'chef', mustache: 0x8a5a3a, shirt: 0xffffff, apron: 0xffffff,
  pants: 0x3a3a4a, shoes: 0x1a1a1a, sole: 0x1a1a1a, scale: 1.0 };
const SELLER = { roblox: true, tee: true, skin: 0x8a5a3a, hair: 0x15110e, hairStyle: 'curly', hat: 'cap', hatColor: 0xffd34d, shirt: 0x3ecf8e, pants: 0x2a2f3a,
  jeans: true, sneakers: 0xffd34d, sole: 0xffffff, scale: 0.66 };
const GIRL = { roblox: true, tee: true, skin: 0xf6d2b0, hair: 0xd8692a, hairStyle: 'ponytail', shirt: 0x2f8fd6, pants: 0xffffff, sneakers: 0xff5c8a,
  sole: 0xffffff, scale: 0.66 };
const LADY = { roblox: true, skin: 0xc68e62, hair: 0x2a1a10, hairStyle: 'bun', shirt: 0xff6f91, jacket: 0xffd34d, pants: 0x3c3a5c, shoes: 0xffffff,
  sole: 0xff6f91, scale: 0.96 };
const MOM = { roblox: true, skin: 0xf3c9a2, hair: 0xe9b949, hairStyle: 'long', shirt: 0xb68cf0, jacket: 0xffffff, pants: 0x3c3a5c, shoes: 0xffffff,
  sole: 0xb68cf0, scale: 0.98 };
const KID1 = { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0x6a3a1a, hairStyle: 'spiky', shirt: 0xe0453a, pants: 0x2a2f3a, sneakers: 0xffd34d, sole: 0xffffff, scale: 0.64 };
const KID2 = { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0xe9b949, hairStyle: 'pigtails', shirt: 0xffd34d, pants: 0x2f5d8a, sneakers: 0xff5c8a, sole: 0xffffff, scale: 0.6 };
const NEIGH = [
  { roblox: true, skin: 0x8a5a3a, hair: 0x15110e, hairStyle: 'curly', shirt: 0x3ecf8e, apron: 0xffffff, pants: 0x2a2f3a, shoes: 0xffffff, sole: 0x3ecf8e, scale: 0.96 },
  { roblox: true, skin: 0xe3b48b, hair: 0xd8692a, hairStyle: 'short', beard: 0xd8692a, shirt: 0xe0453a, buttons: 0xffffff, pants: 0x2a3a5a, jeans: true, shoes: 0x3a2a1a, sole: 0x3a2a1a, scale: 1.1 },
  { roblox: true, skin: 0xf6d2b0, hair: 0x6a3a20, hairStyle: 'bun', shirt: 0xb68cf0, jacket: 0xff9cc0, pants: 0x6a4a9a, shoes: 0xffffff, sole: 0xb68cf0, scale: 0.9 },
];
const DOG = { kind: 'dog', fur: 0x9a6a3a, belly: 0xf4e6d0, ear: 0x6a4020, collar: 0x2f8fd6, tag: 0xf5c542, scale: 0.8 };

// ---------- the layout ----------
export const NWALK = -9.6, SWALK = 9.6;
export const GR = [0, -22];               // Mr. Grumble's house (north side, faces +z): its door at (0, -21.75), porch floor 1.25 up, out to z -17
export const PORCH_Y = 1.25;
export const STEP_Z = -15.4;              // the foot of his porch steps (his boot, for the tiny flower)
export const GMAIL = [5.2, -11.4];        // his mailbox, at the gate
export const OUR = [0, 30];               // our house (south side, faces -z), its porch out to z 25
export const NX = [-60, -30, 30, 60];     // the neighbors (north side, and south side at the same x)
export const LEM = [130, -11.2];          // the lemonade stand (north sidewalk, faces +z)
export const BAKERY = [176, -14];         // the bakery (faces +z), its door at x 182.8
export const BUSG = [232, 4.2];           // the bus at its stop (south lane, faces +x), its door at x 240.6 on the +z side
export const BUSDOOR = [240.6, 8.2];
export const MDAY = [-292, -262, -232, -202];   // the Mother's Day street: houses buried under hills of flowers
// rooms
export const ROOM = [0, 0];               // his living room: x -15..15, z -11..11; the window in the back wall at x 5
export const RTOP = 3.5;                  // the table top (the table at (0, -3))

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
  const STY = { 'THANK YOU!': ['#ffffff', '#e0457a'], 'THANK YOU': ['#ffffff', '#e0457a'], 'POP!': ['#fff6a0', '#e0457a'], 'HMPH.': ['#e8e8e8', '#4a4a55'],
    'SLAM!': ['#ffffff', '#2b2b3a'], 'SURPRISE!': ['#ffd34d', '#c0303a'], 'KNOCK KNOCK': ['#ffffff', '#7a4a1a'], 'VRRRM!': ['#ffffff', '#2f8fd6'],
    'THANKS, MOM!': ['#ffffff', '#e0457a'], 'WOW!': ['#ffd34d', '#e0457a'], 'OOOH!': ['#ffffff', '#8e44ad'], 'AWOOO!': ['#ffffff', '#7a4a1a'],
    'KEEP OUT!': ['#ffffff', '#c0303a'], 'HAPPY BIRTHDAY!': ['#ffd34d', '#e0457a'], 'THANK YOU!!!': ['#ffd34d', '#e0457a'], 'GET OFF MY LAWN!': ['#ffffff', '#c0303a'],
    'SHHH!': ['#ffffff', '#2b3a67'], 'BOOM!': ['#ffd34d', '#e0457a'] };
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
function sprite(scene, tex, { additive = false } = {}) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
  s.visible = false; scene.add(s);
  const f = (p, size, op = 1, rot = 0) => { s.visible = op > 0.01; s.position.set(...p); s.scale.set(size, size, 1); s.material.opacity = clamp(op); s.material.rotation = rot; };
  f.sprite = s; f.hide = () => { s.visible = false; };
  return f;
}
// floating emoji (music notes when they sing, hearts)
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
  S.headAt = (c) => { c.root.updateMatrixWorld(true); const v = c.head.localToWorld(V0.set(0, 0.6, 0)); return [v.x, v.y, v.z]; };
  S.feet = (c) => { c.root.updateMatrixWorld(true); return [c.root.position.x, c.root.position.y, c.root.position.z]; };
  S.props = [];
  const keepAll = (o) => { o.traverse((q) => (q.userData.keep = true)); return o; };
  S.hold = (c, obj, side, off, rot) => { const o = holdIn(c, keepAll(obj), side, off, rot); S.props.push(o); return o; };
  S.onHead = (c, obj, off = [0, 0, 0]) => { c.head.add(keepAll(obj)); obj.position.set(...off); obj.visible = false; S.props.push(obj); return obj; };
  S.onTorso = (c, obj, off = [0, 0, 0]) => { c.torso.add(keepAll(obj)); obj.position.set(...off); obj.visible = false; S.props.push(obj); return obj; };
  S.pets = [];
  S.pet = (p) => { scene.add(p.root); p.root.visible = false; S.pets.push(p); return p; };
  S.hideCast = () => {
    for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.scale.setScalar(c.o.scale ?? 1); c.root.rotation.set(0, 0, 0); }
    for (const p of S.props) p.visible = false;
    for (const p of S.pets) { p.root.visible = false; p.root.rotation.set(0, 0, 0); p.root.scale.setScalar(p.o.scale); p.setFace('neutral'); }
  };
}
function room4(scene, cx, cz, { W, D, H, wall = 0xfff1d6, wallMat = null, floor = 'wood', floorColor = 0xffffff, win = null }) {
  const g = new THREE.Group(); g.position.set(cx, 0, cz); scene.add(g);
  const wm = wallMat ?? new THREE.MeshStandardMaterial({ color: wall, roughness: 0.9 });
  const add = (w, h, d, x, y, z, m = wm) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = false; b.receiveShadow = true; g.add(b); return b; };
  const fm = floor === 'wood' ? new THREE.MeshStandardMaterial({ map: K.woodTex(), color: floorColor, roughness: 0.6 })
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
    for (const [w, h, x, y] of [[ww + 0.6, 0.4, wx, wy + wh / 2], [ww + 0.6, 0.5, wx, wy - wh / 2], [0.35, wh, wx - ww / 2, wy], [0.35, wh, wx + ww / 2, wy], [0.18, wh, wx, wy]])
      box(g, w, h, 0.5, 0xf4efe6, x, y, bz + 0.05, { r: 0.03 });
  } else add(W, H, 0.6, 0, H / 2, bz);
  box(g, W - 0.6, 0.8, 0.3, 0xf4efe6, 0, 0.4, bz + 0.4, { r: 0.03 });
  return { g, front, bz };
}

// ---------- flowers ----------
export const PETALS = [0xff5c8a, 0xffd34d, 0xffffff, 0xb68cf0, 0xff8a3d, 0xe0453a, 0x6ac8ff, 0xff9cc0];
const headGeo = () => geo('fl-head', () => {
  const sh = new THREE.Shape(), N = 40;
  for (let k = 0; k <= N; k++) { const a = (k / N) * Math.PI * 2, r = 0.44 + 0.17 * Math.cos(5 * a); const x = Math.cos(a) * r, y = Math.sin(a) * r; if (k) sh.lineTo(x, y); else sh.moveTo(x, y); }
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: false, curveSegments: 1 }); g.translate(0, 0, -0.05); return g;
});
const midGeo = () => geo('fl-mid', () => { const g = new THREE.SphereGeometry(0.18, 8, 5); g.scale(1, 1, 0.55); g.translate(0, 0, 0.08); return g; });
const stemGeo = () => geo('fl-stem', () => { const g = new THREE.CylinderGeometry(0.06, 0.07, 1, 5, 1, true); g.translate(0, 0.5, 0); return g; });
const leafGeo = () => geo('fl-leaf', () => { const g = new THREE.SphereGeometry(1, 7, 4); g.scale(0.34, 0.06, 0.15); g.translate(0.3, 0, 0); return g; });
// A field of flowers in a handful of instanced meshes. add() a flower; draw(g) places them all, g(i, d) giving each one's
// growth (0 = not there, 1 = grown, a little more = the overshoot of the pop). Faces look along +z, turned by yaw, tilted up by tilt.
export class Flowers {
  constructor(parent, cap, { glow = 0, cull = false } = {}) {
    this.cap = cap; this.n = 0; this.d = [];
    const mk = (g, m, c) => { const im = new THREE.InstancedMesh(g, m, c); im.castShadow = false; im.receiveShadow = true; im.frustumCulled = cull; im.count = 0; parent.add(im); return im; };
    const hm = new THREE.MeshStandardMaterial({ roughness: 0.5, side: THREE.DoubleSide });
    if (glow) { hm.emissive = new THREE.Color(0xffffff); hm.emissiveIntensity = glow; }
    this.head = mk(headGeo(), hm, cap);
    this.mid = mk(midGeo(), new THREE.MeshStandardMaterial({ roughness: 0.6 }), cap);
    this.stem = mk(stemGeo(), mat(0x3f9a3a, { roughness: 0.8 }), cap);
    this.leaf = mk(leafGeo(), mat(0x4fae45, { roughness: 0.8, flatShading: true }), cap * 2);
    const c = new THREE.Color(0xffffff);
    for (let i = 0; i < cap; i++) { this.head.setColorAt(i, c); this.mid.setColorAt(i, c); }
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._e = new THREE.Euler(0, 0, 0, 'YXZ'); this._p = new THREE.Vector3(); this._s = new THREE.Vector3();
    this._z = new THREE.Matrix4().makeScale(0, 0, 0);
    this.ims = [this.head, this.mid, this.stem, this.leaf];
  }
  add({ x, y = 0, z, s = 1, len = 1.2, yaw = 0, tilt = 0.35, col = null, ph = null, leaves = true, t = 0 }, r = Math.random) {
    if (this.n >= this.cap) return -1;
    const i = this.n++;
    const color = col ?? PETALS[Math.floor(r() * PETALS.length)];
    this.d[i] = { x, y, z, s, len, yaw, tilt, ph: ph ?? r() * 10, leaves, t };
    this.head.setColorAt(i, new THREE.Color(color)); this.mid.setColorAt(i, new THREE.Color(color === 0xffd34d || color === 0xff8a3d ? 0x8a4a1a : 0xffd34d));
    this.head.instanceColor.needsUpdate = true; this.mid.instanceColor.needsUpdate = true;
    return i;
  }
  clear() { this.n = 0; for (const m of this.ims) m.count = 0; }
  draw(g = null, T = 0, sway = 0.05) {
    const M = this._m, q = this._q, e = this._e, p = this._p, s = this._s;
    for (let i = 0; i < this.n; i++) {
      const d = this.d[i];
      const gr = g ? g(i, d) : 1;
      if (!(gr > 0.002)) { for (const m of [this.head, this.mid, this.stem]) m.setMatrixAt(i, this._z); this.leaf.setMatrixAt(i * 2, this._z); this.leaf.setMatrixAt(i * 2 + 1, this._z); continue; }
      const gs = Math.min(1, gr), sw = sway * Math.sin(T * 1.7 + d.ph), L = d.len * gs;
      e.set(0, d.yaw, sw * 0.6); q.setFromEuler(e); M.compose(p.set(d.x, d.y, d.z), q, s.set(d.s * gs, L, d.s * gs)); this.stem.setMatrixAt(i, M);
      e.set(-d.tilt, d.yaw, sw); q.setFromEuler(e);
      M.compose(p.set(d.x - Math.sin(sw * 0.6) * L * Math.cos(d.yaw), d.y + L, d.z + Math.sin(sw * 0.6) * L * Math.sin(d.yaw)), q, s.set(d.s * gr, d.s * gr, d.s * gr));
      this.head.setMatrixAt(i, M); this.mid.setMatrixAt(i, M);
      if (d.leaves && L > 0.25) for (const k of [0, 1]) {
        e.set(0, d.yaw + (k ? Math.PI : 0) + 0.5, (k ? -1 : 1) * 0.0 + 0.45); q.setFromEuler(e);
        M.compose(p.set(d.x, d.y + L * (0.3 + 0.15 * k), d.z), q, s.set(d.s * gs * 1.2, d.s * gs * 1.2, d.s * gs * 1.2)); this.leaf.setMatrixAt(i * 2 + k, M);
      } else { this.leaf.setMatrixAt(i * 2, this._z); this.leaf.setMatrixAt(i * 2 + 1, this._z); }
    }
    for (const m of [this.head, this.mid, this.stem]) { m.count = this.n; m.instanceMatrix.needsUpdate = true; }
    this.leaf.count = this.n * 2; this.leaf.instanceMatrix.needsUpdate = true;
    return this;
  }
  // a static field: drawn once, then culled by its bounds
  freeze() { this.draw(); for (const m of this.ims) { m.computeBoundingSphere(); m.frustumCulled = true; } return this; }
  set visible(v) { for (const m of this.ims) m.visible = v; }
}
// the pop of a flower springing up: 0 before t, an overshoot, settling to 1
export const popK = (a, d = 0.5) => { if (a <= 0) return 0; const u = a / d; return Math.max(0, 1 - Math.exp(-5.5 * u) * Math.cos(8.5 * u)); };
// fill a rectangle with flowers (skip(x, z) leaves holes), faces along yaw
function fillRect(F, r, x0, x1, z0, z1, { density = 1.4, s = [0.9, 1.4], len = [0.6, 1.4], yaw = 0, tilt = [0.2, 0.7], skip = null, y = 0, cols = null } = {}) {
  const n = Math.round((x1 - x0) * (z1 - z0) * density);
  for (let k = 0; k < n; k++) {
    const x = lerp(x0, x1, r()), z = lerp(z0, z1, r());
    if (skip && skip(x, z)) continue;
    F.add({ x, y, z, s: lerp(s[0], s[1], r()), len: lerp(len[0], len[1], r()), yaw: yaw + (r() - 0.5) * 1.1, tilt: lerp(tilt[0], tilt[1], r()), col: cols ? cols[Math.floor(r() * cols.length)] : null }, r);
  }
}
// cover the front of a hill (an ellipsoid at c with radii R) with flowers facing out
function fillHill(F, r, c, R, n, { s = [1.0, 1.6], front = 0 } = {}) {
  for (let k = 0; k < n; k++) {
    const az = (r() - 0.5) * Math.PI * (front ? 1.15 : 2) + (front ? 0 : 0), el = Math.asin(r() * 0.98);
    const nx = Math.sin(az) * Math.cos(el), ny = Math.sin(el), nz = Math.cos(az) * Math.cos(el);
    const x = c[0] + nx * R[0], y = c[1] + ny * R[1], z = c[2] + nz * R[2];
    F.add({ x, y: y - 0.15, z, s: lerp(s[0], s[1], r()), len: 0.35, yaw: Math.atan2(nx, nz), tilt: Math.asin(ny) * 0.9, leaves: false }, r);
  }
}
function hill(p, c, R, color = 0x4fae45) {
  const m = new THREE.Mesh(geo('hill', () => new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2)), mat(color, { roughness: 0.95, flatShading: true }));
  m.position.set(...c); m.scale.set(...R); m.receiveShadow = true; m.castShadow = true; p.add(m); return m;
}

// ---------- props ----------
function cup() { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.6, 12), mat(0xffffff)); g.add(c); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.05, 12), mat(0xfff06a, { emissive: 0x6a5a00 })); l.position.y = 0.26; g.add(l); return g; }
function bread() { const g = new THREE.Group(); const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 1.1, 4, 8), mat(0xd99a50, { roughness: 0.7 })); l.rotation.z = Math.PI / 2; g.add(l); box(g, 0.9, 0.9, 0.7, 0xf4e6c8, 0.2, -0.1, 0, { r: 0.08 }); return g; }
function mail() { const g = new THREE.Group(); for (let k = 0; k < 3; k++) { const b = box(g, 1.1, 0.04, 0.75, [0xffffff, 0xf4e6c8, 0xdcefff][k], 0.05 * k, 0.05 * k, 0.04 * k, { r: 0.01 }); b.rotation.y = 0.1 * k; } box(g, 0.25, 0.02, 0.3, 0xe0453a, 0.35, 0.2, -0.15, { r: 0.01 }); return g; }
function mailBag() { const g = new THREE.Group(); box(g, 0.7, 1.6, 1.8, 0x6a4a2a, 0, 0, 0, { r: 0.2 }); box(g, 0.74, 0.5, 1.84, 0x5a3a1a, 0, 0.6, 0, { r: 0.15 }); return g; }
function plate(cookies = 5) {
  const g = new THREE.Group();
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.7, 0.1, 20), mat(0xffffff)); g.add(p);
  const r = rng(3);
  for (let k = 0; k < cookies; k++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 12), mat(0xc88a4a, { roughness: 0.8 })); const a = k * 1.3; c.position.set(Math.cos(a) * 0.4 * (k ? 1 : 0), 0.1 + (k > 3 ? 0.1 : 0), Math.sin(a) * 0.4 * (k ? 1 : 0)); g.add(c); for (let j = 0; j < 3; j++) box(c, 0.08, 0.06, 0.08, 0x3a1a0a, (r() - 0.5) * 0.35, 0.05, (r() - 0.5) * 0.35, { r: 0.02, cast: false }); }
  if (!cookies) for (let j = 0; j < 7; j++) box(g, 0.08, 0.05, 0.08, 0xc88a4a, (r() - 0.5) * 0.9, 0.07, (r() - 0.5) * 0.9, { r: 0.02, cast: false });
  return g;
}
const drawingTex = () => once('drawing', () => canvasTex(512, 384, (g, w, h) => {
  g.fillStyle = '#fffdf6'; g.fillRect(0, 0, w, h);
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.fillStyle = '#7ed36a'; g.fillRect(0, 300, w, 84);
  g.strokeStyle = '#ffcc00'; g.lineWidth = 10; g.fillStyle = '#ffe14d'; g.beginPath(); g.arc(430, 70, 38, 0, 6.3); g.fill();
  for (let k = 0; k < 8; k++) { const a = k * 0.785; g.beginPath(); g.moveTo(430 + Math.cos(a) * 50, 70 + Math.sin(a) * 50); g.lineTo(430 + Math.cos(a) * 72, 70 + Math.sin(a) * 72); g.stroke(); }
  g.fillStyle = '#9fa0a8'; g.fillRect(70, 170, 150, 130); g.fillStyle = '#6a6a72'; g.beginPath(); g.moveTo(55, 175); g.lineTo(145, 105); g.lineTo(235, 175); g.fill();
  g.fillStyle = '#6a4a2a'; g.fillRect(130, 235, 34, 65);
  const fig = (x, s, hair, body) => { g.strokeStyle = '#333'; g.lineWidth = 6; g.fillStyle = '#ffd9b0'; g.beginPath(); g.arc(x, 300 - 110 * s, 24 * s, 0, 6.3); g.fill(); g.stroke(); g.strokeStyle = body; g.lineWidth = 10; g.beginPath(); g.moveTo(x, 300 - 86 * s); g.lineTo(x, 300 - 40 * s); g.moveTo(x - 26 * s, 300 - 70 * s); g.lineTo(x + 26 * s, 300 - 70 * s); g.moveTo(x, 300 - 40 * s); g.lineTo(x - 18 * s, 300); g.moveTo(x, 300 - 40 * s); g.lineTo(x + 18 * s, 300); g.stroke(); if (hair) { g.fillStyle = hair; g.fillRect(x - 24 * s, 300 - 136 * s, 48 * s, 12 * s); } };
  fig(300, 1.25, '#e8e8e8', '#7d7566'); fig(370, 0.85, '#e8a845', '#ff5c8a');
  g.fillStyle = '#ff5c8a'; g.font = '60px ' + EMOJI; g.fillText('❤️', 312, 150);
  g.fillStyle = '#2f5d8a'; g.font = '900 34px Montserrat'; g.textAlign = 'center'; g.fillText('MR. GRUMBLE + ME', 256, 360);
}));
function drawing() { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.65), new THREE.MeshStandardMaterial({ map: drawingTex(), roughness: 0.9, side: THREE.DoubleSide })); g.add(m); return g; }
function rock() {
  const g = new THREE.Group();
  const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.62, 1), mat(0x9a9a9e, { roughness: 0.95, flatShading: true })); r.scale.set(1.15, 0.85, 0.9); g.add(r);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), mat(0xffffff, { roughness: 0.3 })); e.position.set(s * 0.22, 0.12, 0.5); g.add(e); const pu = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), mat(0x111111)); pu.position.set(s * 0.22 + 0.03, 0.1, 0.64); g.add(pu); }
  const sm = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 6, 12, Math.PI), mat(0xe0457a)); sm.rotation.z = Math.PI; sm.position.set(0, -0.12, 0.54); g.add(sm);
  box(g, 0.1, 0.1, 0.05, 0xff5c8a, -0.4, -0.05, 0.47, { r: 0.03, cast: false }); box(g, 0.1, 0.1, 0.05, 0xff5c8a, 0.4, -0.05, 0.47, { r: 0.03, cast: false });
  return g;
}
function partyHat(color) {
  const g = new THREE.Group();
  const c = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.3, 14), mat(color, { roughness: 0.5 })); c.position.y = 0.65; g.add(c);
  const b = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.06, 6, 16), mat(0xffffff)); b.rotation.x = Math.PI / 2; b.position.y = 0.2; g.add(b);
  const pp = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), mat(0xffd34d)); pp.position.y = 1.35; g.add(pp);
  return g;
}
function balloons(n = 5, seed = 2) {
  const g = new THREE.Group(); const r = rng(seed); const cols = [0xe0453a, 0xffd34d, 0x2f8fd6, 0xff6f91, 0x3ecf8e, 0xb68cf0];
  g.balls = [];
  for (let k = 0; k < n; k++) {
    const x = (r() - 0.5) * 1.8, y = 4.0 + r() * 1.6, z = (r() - 0.5) * 1.2;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.75, 14, 10), mat(cols[k % 6], { roughness: 0.25 })); b.scale.set(1, 1.18, 1); b.position.set(x, y, z); g.add(b); g.balls.push(b);
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1, 3), mat(0xffffff)); const L = Math.hypot(x, y - 0.9, z); s.scale.y = L; s.position.set(x / 2, (y - 0.9) / 2, z / 2); s.lookAt(x, y - 0.9, z); s.rotateX(Math.PI / 2); g.add(s);
  }
  return g;
}
function mower() {
  const g = new THREE.Group();
  box(g, 2.0, 0.7, 2.2, 0xe0453a, 0, 0.75, 0, { r: 0.2 }); box(g, 1.4, 0.5, 1.2, 0x2a2a2a, 0, 1.3, -0.1, { r: 0.12 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.3, 12), mat(0x1a1a1a)); w.rotation.z = Math.PI / 2; w.position.set(sx * 1.05, 0.38, sz * 0.8); g.add(w); }
  for (const sx of [-1, 1]) { const h = box(g, 0.14, 3.2, 0.14, 0x8a8a8a, sx * 0.6, 2.1, -1.9, { r: 0.05 }); h.rotation.x = -0.6; }
  box(g, 1.4, 0.16, 0.16, 0x1a1a1a, 0, 3.4, -2.75, { r: 0.06 });
  box(g, 1.2, 1.0, 1.3, 0x3ecf8e, 0, 1.0, -1.6, { r: 0.3 });
  return g;
}
function lemonadeStand(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  box(g, 5.2, 0.3, 2.2, 0xf4efe6, 0, 2.3, 0, { r: 0.05 });
  box(g, 5.0, 2.2, 0.2, 0xffd34d, 0, 1.15, 1.0, { r: 0.04 });
  for (const sx of [-1, 1]) { box(g, 0.25, 5.6, 0.25, 0xffffff, sx * 2.45, 2.8, 1.0, { r: 0.05 }); box(g, 0.25, 5.6, 0.25, 0xffffff, sx * 2.45, 2.8, -1.0, { r: 0.05 }); }
  K.signBoard(g, 'LEMONADE 25¢', 0, 5.4, 1.1, 5.2, 1.5, { bg: '#ffffff', fg: '#e0453a', border: '#ffd34d' });
  const pit = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.55, 1.2, 14), new THREE.MeshStandardMaterial({ color: 0xfff06a, roughness: 0.15, transparent: true, opacity: 0.8 })); pit.position.set(-1.4, 3.05, 0); g.add(pit);
  for (const cx of [0.3, 1.0, 1.7]) { const c = cup(); c.position.set(cx, 2.75, 0.2); g.add(c); }
  return g;
}
function deadTree(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const bm = new THREE.MeshStandardMaterial({ color: 0x6e6258, roughness: 0.95, flatShading: true });
  const limb = (x0, y0, z0, len, rx, rz, r0 = 0.3) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r0 * 0.55, r0, len, 6), bm); m.position.set(x0, y0, z0); m.rotation.set(rx, 0, rz); m.translateY(len / 2); m.castShadow = true; g.add(m); const tip = new THREE.Vector3(0, len / 2, 0).applyMatrix4(m.matrix.compose(m.position, m.quaternion, m.scale)); return [tip.x, tip.y, tip.z]; };
  limb(0, 0, 0, 8.5, 0, 0.05, 0.75);
  const tips = [];
  for (const [y, rx, rz, L] of [[5.5, 0.3, 0.8, 4.5], [6.5, -0.4, -0.7, 4.2], [7.6, 0.6, 0.3, 3.6], [8.0, -0.5, 0.5, 3.4], [7.2, 0.1, -1.1, 3.8], [8.4, 0.05, 0.0, 3.0]]) {
    const t = limb(0.05 * y, y, 0, L, rx, rz, 0.28); tips.push(t);
    tips.push(limb(t[0], t[1], t[2], 1.6, rx * 1.4, rz * 1.5 + 0.4, 0.12));
  }
  // blossoms (they come with the bloom)
  const r = rng(12), cols = [0xff9cc0, 0xffffff, 0xff6f91, 0xffc8dd];
  g.buds = [];
  for (const t of tips) for (let k = 0; k < 6; k++) {
    const b = new THREE.Mesh(geo('bud', () => new THREE.IcosahedronGeometry(0.75, 0)), mat(cols[k % 4], { roughness: 0.6, flatShading: true }));
    b.position.set(t[0] + (r() - 0.5) * 1.8, t[1] + (r() - 0.3) * 1.4, t[2] + (r() - 0.5) * 1.8); b.userData.s = 0.8 + r() * 0.7; b.userData.d = r() * 0.5; b.scale.setScalar(0); b.visible = false; g.add(b); g.buds.push(b);
  }
  g.trunkMat = bm;
  return g;
}
function rockingChair(p, x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  const inner = new THREE.Group(); g.add(inner);
  const c = 0x7a5a3a;
  box(inner, 2.4, 0.3, 2.3, c, 0, 2.3, 0, { r: 0.06 }); box(inner, 2.4, 3.4, 0.3, c, 0, 4.0, -1.1, { r: 0.06 });
  for (const sx of [-1, 1]) { for (const sz of [-1, 1]) box(inner, 0.25, 2.1, 0.25, c, sx * 1.0, 1.25, sz * 0.9, { r: 0.04 }); const run = box(inner, 0.25, 0.25, 3.4, 0x5a3a24, sx * 1.0, 0.25, 0, { r: 0.1 }); run.scale.y = 1; box(inner, 0.25, 0.25, 2.2, c, sx * 1.15, 3.2, -0.1, { r: 0.06 }); }
  g.rock = inner;
  return g;
}
// a sign on a stake: two faces, KEEP OUT (before) and WELCOME! (after)
const signT = (text, bg, fg) => once('sg' + text, () => canvasTex(512, 256, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffffff'; g.lineWidth = 14; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = fg; g.font = '900 92px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 6); }));
function stakeSign(p, x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.set(0, ry, -0.06); p.add(g);
  box(g, 0.3, 4.2, 0.3, 0x6a4a2a, 0, 2.1, 0, { r: 0.05 });
  const m = new THREE.MeshStandardMaterial({ map: signT('KEEP OUT!', '#c0303a', '#ffffff'), roughness: 0.8 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.7, 0.2), [mat(0x6a4a2a), mat(0x6a4a2a), mat(0x6a4a2a), mat(0x6a4a2a), m, mat(0x6a4a2a)]); b.position.set(0, 3.9, 0.2); b.castShadow = true; g.add(b);
  g.set = (after) => { const t = after ? signT('WELCOME!', '#3ecf8e', '#ffffff') : signT('KEEP OUT!', '#c0303a', '#ffffff'); if (m.map !== t) { m.map = t; m.needsUpdate = true; } };
  return g;
}
function picketFence(p, x0, x1, z, gap = null, color = 0xfbfbf8, material = null) {
  const m = material ?? mat(color, { roughness: 0.7 });
  for (let x = x0; x <= x1; x += 1.05) { if (gap && x > gap[0] && x < gap[1]) continue; box(p, 0.42, 2.6, 0.22, 0, x, 1.3, z, { r: 0.04, material: m }); }
  for (const yy of [0.7, 1.9]) {
    if (gap) { box(p, gap[0] - x0, 0.22, 0.16, 0, (x0 + gap[0]) / 2, yy, z - 0.16, { r: 0.03, material: m }); box(p, x1 - gap[1], 0.22, 0.16, 0, (gap[1] + x1) / 2, yy, z - 0.16, { r: 0.03, material: m }); }
    else box(p, x1 - x0, 0.22, 0.16, 0, (x0 + x1) / 2, yy, z - 0.16, { r: 0.03, material: m });
  }
}
// string lights between points (bulbs share one material: off / on)
function stringLights(p, pts, n, sag, M) {
  const cols = [0xffe08a, 0xff8fb0, 0x8fe0ff, 0xb6ff8a, 0xffb05c];
  const mats = cols.map((c) => { const m = new THREE.MeshStandardMaterial({ color: c, emissive: new THREE.Color(c), emissiveIntensity: 0, roughness: 0.3 }); M.push(m); return m; });
  for (let s = 0; s + 1 < pts.length; s++) {
    const a = pts[s], b = pts[s + 1];
    for (let k = 0; k <= n; k++) {
      const u = k / n, y = lerp(a[1], b[1], u) - sag * 4 * u * (1 - u);
      const bl = new THREE.Mesh(geo('bulb', () => new THREE.SphereGeometry(0.2, 8, 6)), mats[(k + s) % cols.length]); bl.position.set(lerp(a[0], b[0], u), y, lerp(a[2], b[2], u)); p.add(bl);
      if (k < n) { const u2 = (k + 0.5) / n; const w = box(p, Math.hypot(b[0] - a[0], b[2] - a[2]) / n + 0.05, 0.04, 0.04, 0x222222, lerp(a[0], b[0], u2), lerp(a[1], b[1], u2) - sag * 4 * u2 * (1 - u2) + 0.2, lerp(a[2], b[2], u2), { r: 0.01, cast: false }); w.rotation.y = -Math.atan2(b[2] - a[2], b[0] - a[0]); }
    }
  }
}
const cardTex = () => once('card', () => canvasTex(768, 512, (g, w, h) => {
  g.fillStyle = '#fff6e0'; g.fillRect(0, 0, w / 2, h); g.fillStyle = '#ffffff'; g.fillRect(w / 2, 0, w / 2, h);
  g.fillStyle = '#e0d6c0'; g.fillRect(w / 2 - 3, 0, 6, h);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 60px Montserrat'; g.fillStyle = '#e0457a'; g.fillText('HAPPY', w / 4, 120); g.fillText('BIRTHDAY!', w / 4, 190);
  g.font = '110px ' + EMOJI; g.fillText('🎂', w / 4, 340);
  g.fillStyle = '#2b3a67'; g.font = 'italic 700 50px Georgia, serif'; g.textAlign = 'left';
  g.fillText('Dear Harold,', w / 2 + 40, 110);
  g.font = 'italic 600 40px Georgia, serif'; g.fillText('Happy birthday.', w / 2 + 40, 200);
  g.font = 'italic 700 50px Georgia, serif'; g.fillText('From,', w / 2 + 40, 320); g.fillText('Harold', w / 2 + 70, 400);
}));
function card() {
  const g = new THREE.Group();
  const W = 1.5, H = 2.0;
  const mk = (u0) => { const ge = new THREE.PlaneGeometry(W, H); const uv = ge.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, u0 + uv.getX(i) * 0.5); return new THREE.Mesh(ge, new THREE.MeshStandardMaterial({ map: cardTex(), roughness: 0.8, side: THREE.DoubleSide })); };
  const L = new THREE.Group(), R = new THREE.Group(); g.add(L); g.add(R);
  const l = mk(0); l.position.set(-W / 2, H / 2, 0); L.add(l); L.rotation.y = -0.45;
  const r = mk(0.5); r.position.set(W / 2, H / 2, 0); R.add(r); R.rotation.y = 0.45;
  return g;
}
function cupcake() {
  const g = new THREE.Group();
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.32, 0.5, 12), mat(0xff9cc0, { roughness: 0.6 })); c.position.y = 0.25; g.add(c);
  const f = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xfff6f0, { roughness: 0.5 })); f.position.y = 0.48; g.add(f);
  const cd = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 6), mat(0x6ac8ff)); cd.position.y = 1.15; g.add(cd);
  return g;
}

// ======================= THE STREET (day, and that night) =======================
function grayOf(c) { const C = new THREE.Color(c); const l = C.r * 0.3 + C.g * 0.59 + C.b * 0.11; return new THREE.Color(l * 0.72 + 0.05, l * 0.7 + 0.045, l * 0.66 + 0.04); }
function grumbleHouse(scene, S, night) {
  const [gx, gz] = GR;
  const H = K.cottage(scene, { x: gx, z: gz, siding: 0xbfe3ff, roof: 0xe0453a, door: 0xffd34d, shutter: 0xff8fb0, seed: 4, porch: true, fence: false });
  S.gdoor = H.door; S.gwin = H.winMat;
  // everything on the house goes gray (and comes back with the bloom)
  S.grays = [];
  H.g.traverse((o) => {
    if (!o.isMesh || Array.isArray(o.material) || o.material === H.winMat || o.material === H.lampMat) return;
    o.material = o.material.clone(); const after = o.material.color.clone(); S.grays.push([o.material, grayOf(after.getHex()), after]);
  });
  // the yard: gray dirt, a dead tree, dead bushes, his own gray fence, a KEEP OUT sign, a rocking chair on the porch
  const dirt = new THREE.MeshStandardMaterial({ map: K.grassTex(), color: 0x8a7e6c, roughness: 1 });
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(25, 9.6), dirt); yard.rotation.x = -Math.PI / 2; yard.position.set(gx, 0.035, gz + 4.8); yard.receiveShadow = true; scene.add(yard);
  S.grays.push([dirt, new THREE.Color(0x8a7e6c), new THREE.Color(0xffffff)]);
  const fm = new THREE.MeshStandardMaterial({ color: 0xfbfbf8, roughness: 0.7 });
  const fg = new THREE.Group(); scene.add(fg);
  picketFence(fg, gx - 12, gx + 12, gz + 9.6, [gx - 2.3, gx + 2.3], 0, fm);
  for (const sx of [-1, 1]) { const side = new THREE.Group(); side.position.set(gx + sx * 12.3, 0, gz + 4.8); side.rotation.y = Math.PI / 2; scene.add(side); picketFence(side, -4.6, 4.6, 0, null, 0, fm); }
  S.grays.push([fm, new THREE.Color(0x8e8a84), new THREE.Color(0xfbfbf8)]);
  S.tree = deadTree(scene, gx - 8.4, gz + 5.6);
  S.grays.push([S.tree.trunkMat, new THREE.Color(0x6e6258), new THREE.Color(0x8a5a3a)]);
  S.sign = stakeSign(scene, gx - 7.2, gz + 8.6, 0.18);
  S.rocker = rockingChair(scene, gx + 3.6, gz + 2.0, -0.35); S.rocker.position.y = PORCH_Y - 0.12;
  S.grays.push(...[]);
  K.mailbox(scene, GMAIL[0], GMAIL[1], 0, 0x7a7a80);
  // the bloom: a field of flowers that springs up out from where he stands
  const r = rng(29);
  S.bloomF = new Flowers(scene, 760, { glow: night ? 0.12 : 0 });
  const porch = (x, z) => Math.abs(x - gx) < 6.3 && z < gz + 5.3;
  fillRect(S.bloomF, r, gx - 11.8, gx + 11.8, gz + 0.6, gz + 9.2, { density: 2.3, s: [1.0, 1.6], len: [0.5, 1.6], tilt: [0.25, 0.8], skip: (x, z) => porch(x, z) || (Math.abs(x - gx) < 1.4 && z > gz + 5.3) });
  fillRect(S.bloomF, r, gx - 12.2, gx + 12.2, gz + 9.7, gz + 10.6, { density: 2.2, s: [1.0, 1.5], len: [1.6, 2.6], tilt: [0.3, 0.6] });     // along the fence
  for (let k = 0; k < 40; k++) { const x = gx - 5.8 + r() * 11.6; S.bloomF.add({ x, y: 8.7, z: gz + 5.0 + r() * 0.5, s: 1.0 + r() * 0.5, len: 0.3, tilt: 0.4, leaves: false }, r); }   // on the porch roof
  for (const wx of [-6.4, 6.4]) for (let k = 0; k < 7; k++) S.bloomF.add({ x: gx + wx - 1.7 + k * 0.57, y: 3.2, z: gz + 0.8, s: 0.9, len: 0.5, tilt: 0.3, leaves: false }, r);   // the window boxes
  for (let k = 0; k < 30; k++) { const a = r() * 6.28, rr = 1.6 + r() * 2.4; S.bloomF.add({ x: gx - 8.4 + Math.cos(a) * rr, z: gz + 5.6 + Math.sin(a) * rr, s: 1.2 + r() * 0.6, len: 0.6 + r() * 0.8 }, r); }   // around the tree
  S.bloomF.draw(() => 0);
  S.bloomK = 0;
  // the pops: single flowers springing up where someone says thank you
  S.popF = new Flowers(scene, 60, { glow: night ? 0.15 : 0 });
  S.bloomAt = [gx, STEP_Z];
  // k: 0 gray .. 1 bright; grow(i, d) for the field
  S._bk = null;
  S.setBloom = (k, T = 0, t0 = null, at = S.bloomAt, speed = 16) => {
    if (t0 === null && S._bk === k) return;
    S._bk = t0 === null ? k : null; S.bloomK = k;
    for (const [m, a, b] of S.grays) m.color.lerpColors(a, b, k);
    S.sign.set(k > 0.5);
    if (t0 === null) S.bloomF.draw(k >= 1 ? null : () => 0, T, 0.04);
    else S.bloomF.draw((i, d) => popK(T - t0 - Math.hypot(d.x - at[0], d.z - at[1]) / speed - (d.y > 2 ? 0.35 : 0) - (i % 7) * 0.025, 0.55), T, 0.04);
    for (const b of S.tree.buds) { const g = t0 === null ? (k >= 1 ? 1 : 0) : popK(T - t0 - 0.55 - b.userData.d, 0.5); b.visible = g > 0.01; b.scale.setScalar(b.userData.s * g); }
  };
}
// a neighbor's yard, full of flowers
function flowerYard(scene, x, z, south, r, glow = 0) {
  const F = new Flowers(scene, 340, { glow });
  const s = south ? -1 : 1;     // north yards run +z from the house front; south yards run -z
  const z0 = z + s * 0.8, z1 = z + s * 9.1;
  const porch = (xx, zz) => Math.abs(xx - x) < 6.3 && s * (zz - z) < 5.3;
  fillRect(F, r, x - 11.5, x + 11.5, Math.min(z0, z1), Math.max(z0, z1), { density: 1.25, s: [0.9, 1.4], len: [0.5, 1.3], yaw: south ? Math.PI : 0,
    skip: (xx, zz) => porch(xx, zz) || (Math.abs(xx - x) < 1.6 && s * (zz - z) > 5.3) });
  return F.freeze();
}
function buildStreet(scene, S, night) {
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ map: K.grassTex(), color: night ? 0x6a8a6a : 0xffffff, roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  K.roadX(scene, night ? -160 : -400, night ? 160 : 420, 0, { w: 14, walk: 5 });
  const r = rng(night ? 7 : 5);
  S.doors = {}; S.houses = {};
  const LOOK = [[0xffc8d8, 0xb5473a, 0x8e44ad], [0xc8f0d0, 0x3a7a5a, 0xe0453a], [0xfff1c4, 0x2f5d8a, 0x2f8fd6], [0xe8d8f8, 0x6a4a9a, 0xffd34d], [0xffe0b8, 0x8a4a2a, 0x3ecf8e]];
  NX.forEach((x, i) => {
    const [sd, rf, dr] = LOOK[i % 5];
    const h = K.cottage(scene, { x, z: GR[1], siding: sd, roof: rf, door: dr, shutter: 0xffffff, seed: 3 + i * 7, porch: true });
    S.doors['n' + x] = h.door; S.houses['n' + x] = h;
    flowerYard(scene, x, GR[1], false, r, night ? 0.08 : 0);
    const [sd2, rf2, dr2] = LOOK[(i + 2) % 5];
    const h2 = K.cottage(scene, { x, z: OUR[1], ry: Math.PI, siding: sd2, roof: rf2, door: dr2, shutter: 0xffffff, seed: 5 + i * 3, porch: true });
    S.doors['s' + x] = h2.door; S.houses['s' + x] = h2;
    flowerYard(scene, x, OUR[1], true, r, night ? 0.08 : 0);
  });
  S.ours = K.cottage(scene, { x: OUR[0], z: OUR[1], ry: Math.PI, siding: 0xa8d8f0, roof: 0x3a5a8a, door: 0xffd34d, shutter: 0xffffff, seed: 13, porch: true });
  flowerYard(scene, OUR[0], OUR[1], true, r, night ? 0.08 : 0);
  grumbleHouse(scene, S, night);
  for (const x of [-90, -45, 15, 45, 90]) K.lampPost(scene, x, -8.8);
  for (const x of [-75, -15, 18, 75]) K.lampPost(scene, x, 8.8);
  for (const [x, z, s, k] of [[-46, -40, 1.4, 1], [-15, -44, 1.3, 2], [16, -42, 1.5, 3], [46, -40, 1.2, 4], [-46, 48, 1.4, 5], [16, 48, 1.3, 6], [-16, 50, 1.2, 7], [46, 50, 1.3, 8]]) K.leafyTree(scene, x, z, s, k);
  for (let k = 0; k < 120; k++) { const x = (r() - 0.5) * 900, z = (r() - 0.5) * 800; if (Math.abs(z) < 70 && Math.abs(x) < 120) continue; if (night && Math.abs(x) > 300) continue; K.leafyTree(scene, x, z, 0.9 + r() * 0.7, Math.floor(r() * 9)); }
  K.car(scene, -40, 3.6, -Math.PI / 2, 0xe0453a); K.car(scene, 70, -3.6, Math.PI / 2, 0xffd34d);
}
function townEast(scene, S) {
  const r = rng(41);
  // the lemonade stand, on the north sidewalk, and the houses behind it
  S.stand = lemonadeStand(scene, LEM[0], LEM[1]);
  for (const [x, sd, rf] of [[110, 0xffc8d8, 0xb5473a], [140, 0xc8f0d0, 0x3a7a5a]]) { K.cottage(scene, { x, z: -24, siding: sd, roof: rf, door: 0x2f8fd6, shutter: 0xffffff, seed: x, porch: true }); flowerYard(scene, x, -24, false, r); }
  K.leafyTree(scene, LEM[0] - 6, -15, 1.2, 3);
  for (const x of [100, 150, 210, 250]) K.lampPost(scene, x, -8.8);
  // the bakery, swallowed by a jungle of flowers
  K.shop(scene, { x: BAKERY[0], z: BAKERY[1], W: 18, H: 14, D: 14, wall: 0xffe8d0, sign: 'BAKERY', signBg: '#e0453a', signFg: '#ffffff', awning: [0xff9cc0, 0xffffff] });
  K.shop(scene, { x: BAKERY[0] + 18, z: BAKERY[1], W: 16, H: 13, D: 14, wall: 0xd8ecff, sign: 'BOOKS', signBg: '#2f5d8a', signFg: '#ffffff', awning: [0x3ecf8e, 0xffffff] });
  const J = new Flowers(scene, 900);
  const [bx, bz] = BAKERY;
  const vineM = mat(0x3f9a3a, { roughness: 0.8 });
  for (let k = 0; k < 16; k++) { const x = bx - 8.6 + k * 1.15, L = 2.5 + r() * 4.5; const v = new THREE.Mesh(geo('vine', () => new THREE.CylinderGeometry(0.1, 0.1, 1, 5)), vineM); v.scale.y = L; v.position.set(x, 7.6 - L / 2, bz + 4.0); scene.add(v); for (let j = 0; j < 3; j++) J.add({ x, y: 7.6 - L * (0.3 + j * 0.3), z: bz + 4.15, s: 0.8, len: 0.15, tilt: 0.1, leaves: false }, r); }
  for (const [x, z, s, c] of [[bx - 11, bz + 2, 3.0, 0xff5c8a], [bx + 9.6, bz + 2.4, 2.6, 0xffd34d], [bx - 4, bz + 2.6, 2.2, 0xb68cf0], [bx + 3, bz + 2.8, 2.0, 0xffffff], [bx - 8, bz + 6, 2.4, 0xff8a3d], [bx + 6, bz + 6.5, 2.0, 0xff5c8a]]) K.bush(scene, x, z, s, 0x4fae45, c);
  for (const [x, z] of [[bx - 9.8, bz + 1.6], [bx + 9.6, bz + 1.6]]) { const b = K.bush(scene, x, z, 1.9, 0x5dbb4f, 0xff9cc0); b.position.y = 9.0; }     // on the awning, either side of the sign
  for (const [x, z] of [[bx - 6, bz - 2], [bx + 5, bz - 1.5]]) { const b = K.bush(scene, x, z, 2.6, 0x4fae45, 0xffd34d); b.position.y = 14.2; }       // on the roof
  fillRect(J, r, bx - 13, bx + 13, bz + 1.2, bz + 7.4, { density: 2.0, s: [1.0, 1.7], len: [0.8, 2.6], skip: (x, z) => Math.abs(x - (bx + 6.8)) < 1.3 && z < bz + 4 });
  fillRect(J, r, bx - 13, bx + 13, bz + 7.4, bz + 9.0, { density: 1.6, s: [1.0, 1.5], len: [0.5, 1.4] });
  for (let k = 0; k < 60; k++) J.add({ x: bx - 8.5 + r() * 17, y: 8.0 + r() * 0.3, z: bz + 2.4 + r() * 1.6, s: 0.8 + r() * 0.4, len: 0.15, tilt: 0.5, leaves: false }, r);
  for (const [x, z, s, len, c] of [[bx - 12.5, bz + 5, 3.4, 8.5, 0xff5c8a], [bx + 12.5, bz + 5, 3.0, 7.0, 0xffd34d], [bx - 2.5, bz + 6.5, 2.4, 5.0, 0xb68cf0], [bx + 3.5, bz + 7.5, 2.8, 6.0, 0xffffff], [bx + 16, bz + 6, 3.2, 9.0, 0xff8a3d]])
    J.add({ x, z, s, len, tilt: 0.25, col: c, yaw: (r() - 0.5) * 0.6 }, r);
  J.freeze();
  // the bus stop: flowers up to the windows; the bus waits in the middle of them
  S.bus = makeBus(scene); S.bus.g.position.set(BUSG[0], 0, BUSG[1]); S.bus.setFog(0);
  for (const c of [S.bus.driver, S.bus.lily, ...S.bus.kids]) c.root.visible = false;
  S.busF = new Flowers(scene, 1300);
  fillRect(S.busF, r, BUSG[0] - 26, BUSG[0] + 28, 9.0, 32, { density: 0.95, s: [1.1, 1.8], len: [1.6, 3.8], tilt: [0.15, 0.5] });
  fillRect(S.busF, r, BUSG[0] - 26, BUSG[0] + 28, 7.2, 9.0, { density: 1.6, s: [1.1, 1.6], len: [2.0, 3.6], tilt: [0.15, 0.5] });
  S.busF.draw();
  S.mower = mower(); scene.add(S.mower);
  K.signBoard(scene, 'BUS STOP', BUSG[0] - 12, 8.4, 12.8, 3.6, 1.3, { bg: '#2f8fd6', fg: '#ffffff', border: '#ffffff' }, Math.PI);
  box(scene, 0.25, 9, 0.25, 0x8a8a8a, BUSG[0] - 12, 4.5, 12.6, { r: 0.05 });
  // the Mother's Day street: hills of flowers where the houses are
  const M = new Flowers(scene, 2400);
  for (const [i, x] of MDAY.entries()) {
    const LOOKS = [[0xffc8d8, 0xb5473a], [0xc8f0d0, 0x3a7a5a], [0xfff1c4, 0x8e44ad], [0xe8d8f8, 0x2f5d8a]];
    K.cottage(scene, { x, z: -24, siding: LOOKS[i][0], roof: LOOKS[i][1], door: 0xe0453a, shutter: 0xffffff, seed: 50 + i, porch: true });
    const c = [x, 0, -29.5], R = [17, 17.5 - (i % 2) * 1.0, 13];
    hill(scene, c, R, [0x4fae45, 0x5dbb4f, 0x4a9e40, 0x56b84a][i]);
    fillHill(M, r, c, R, 330, { s: [1.4, 2.1], front: 1 });
    fillRect(M, r, x - 13, x + 13, -19, -12.5, { density: 1.2, s: [1.1, 1.6], len: [0.8, 2.0] });
  }
  M.freeze();
  const bn = new THREE.Group(); bn.position.set(-247, 0, 0); scene.add(bn);
  for (const sz of [-1, 1]) box(bn, 0.4, 16, 0.4, 0xffffff, 0, 8, sz * 9.4, { r: 0.05 });
  K.signBoard(bn, "HAPPY MOTHER'S DAY!", 0, 14.4, 0, 18.4, 2.6, { bg: '#ff6f91', fg: '#ffffff', border: '#ffffff' }, Math.PI / 2);
  for (const x of [-300, -270, -240, -210, -180]) K.lampPost(scene, x, 8.8);
  for (const [x, z, s] of [[-280, 30, 1.3], [-240, 28, 1.5], [-200, 32, 1.2], [-320, -10, 1.4]]) K.leafyTree(scene, x, z, s, 3);
}
function streetCast(scene, S, night) {
  const hats = night ? [0xe0453a, 0x2f8fd6, 0x3ecf8e, 0xffd34d, 0xff6f91, 0xb68cf0, 0xff8a3d, 0x6ac8ff, 0xe0453a, 0x3ecf8e] : null;
  const list = [['grumble', GRUMBLE], ['lily', LILY], ['lily2', LILY2], ['lily3', LILY3], ['mailman', MAILMAN], ['seller', SELLER], ['girl', GIRL],
    ['n0', NEIGH[0]], ['n1', NEIGH[1]], ['n2', NEIGH[2]], ['mom', MOM]];
  if (!night) list.push(['driver', DRIVER], ['baker', BAKER], ['lady', LADY], ['kid1', KID1], ['kid2', KID2]);
  else list.push(['baker', BAKER], ['driver', DRIVER], ['kid1', KID1], ['kid2', KID2]);
  cast(scene, S, list);
  S.mailHand = S.hold(S.mailman, mail(), 'R', [0, -2.05, 0.35], [0.2, 0, 0]);
  S.mailG = S.hold(S.grumble, mail(), 'R', [0, -2.05, 0.35], [0.2, 0, 0]);
  S.bag = S.onTorso(S.mailman, mailBag(), [-1.45, -0.2, 0.2]);
  S.dog = S.pet(new Pet(DOG));
  if (!night) {
    S.cupG = S.hold(S.girl, cup(), 'R', [0, -2.1, 0.3]);
    S.cupS = S.hold(S.seller, cup(), 'R', [0, -2.1, 0.3]);
    S.bread = S.hold(S.lady, bread(), 'L', [0.2, -2.0, 0.3], [0, 0.4, 0]);
    S.cookies = S.hold(S.lily, plate(5), 'R', [0.5, -2.05, 0.5], [0, 0, 0]);
    S.draw = S.hold(S.lily2, drawing(), 'R', [0.55, -1.9, 0.6], [0.1, 0, 0]);
    S.rock = S.hold(S.lily3, rock(), 'R', [0.4, -2.2, 0.5], [0, 0, 0]);
    S.rockG = S.hold(S.grumble, rock(), 'R', [0, -2.25, 0.35], [-0.3, 0, 0]);
    S.plateG = S.hold(S.grumble, plate(5), 'R', [0, -2.1, 0.5], [0, 0, 0]);
    S.bouquet = S.hold(S.kid1, (() => { const g = new THREE.Group(); const F = new Flowers(g, 9); const rr = rng(9); for (let k = 0; k < 9; k++) F.add({ x: (rr() - 0.5) * 0.6, z: (rr() - 0.5) * 0.3, s: 0.55, len: 1.0 + rr() * 0.5, tilt: 0.4, yaw: (rr() - 0.5) * 0.8, leaves: false }, rr); F.draw(); for (const m of F.ims) m.frustumCulled = false; return g; })(), 'R', [0, -2.1, 0.3], [-1.2, 0, 0]);
    S.ball = new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 12), mat(0xe0453a, { roughness: 0.4 })); scene.add(S.ball); S.ball.visible = false;
    S.ballG = S.hold(S.grumble, new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 12), mat(0xe0453a, { roughness: 0.4 })), 'R', [0, -2.35, 0.3]);
    S.lemonG = S.hold(S.grumble, cup(), 'L', [0, -2.1, 0.3]);
  } else {
    S.hats = [];
    for (const [k, c] of Object.entries(S.chars)) if (k !== 'grumble') S.hats.push(S.onHead(c, partyHat(hats[S.hats.length % hats.length]), [0, 1.95, 0]));
    S.hatG = S.onHead(S.grumble, partyHat(0xffd34d), [0.15, 1.95, 0]); S.hatG.rotation.z = -0.2;
    S.balloonsK = S.hold(S.kid1, balloons(5, 4), 'R', [0, -2.0, 0], [0, 0, 0]);
    S.balloons2 = S.hold(S.kid2, balloons(4, 7), 'L', [0, -2.0, 0], [0, 0, 0]);
  }
}
function fxInto(scene, S) {
  S.puff = puffs(scene, 60); S.stars = starsFx(scene, 48); S.word = words(scene, 8); S.emo = emojis(scene, 20);
  S.burst = K.sparkle(scene, 0xfff1b0);
  const petal = (i) => { const m = new THREE.Mesh(geo('petal', () => { const g = new THREE.SphereGeometry(0.22, 6, 4); g.scale(1, 0.25, 0.7); return g; }), mat(PETALS[i % PETALS.length], { roughness: 0.5 })); return m; };
  S.petals = debris(scene, petal, 120);
  S.confetti = debris(scene, (i) => new THREE.Mesh(geo('conf', () => new THREE.PlaneGeometry(0.28, 0.16)), mat([0xe0453a, 0xffd34d, 0x2f8fd6, 0x3ecf8e, 0xff6f91, 0xb68cf0][i % 6], { side: THREE.DoubleSide })), 160);
  S.fxClear = () => { S.puff.clear(); S.stars.clear(); S.word.clear(); S.emo.clear(); S.burst([0, 0, 0], 1, 0); S.petals.clear(); S.confetti.clear(); if (S.popF) S.popF.clear(); };
  // a THANK YOU: a flower pops up at p (on the ground), a puff of petals and a twinkle
  S.pops = [];
  S.pop = (p, T, t0, { s = 1.4, len = 1.3, col = null, yaw = 0, tilt = 0.45, seed = 1, fx = true, word = false } = {}) => {
    const a = T - t0; if (a < 0) return 0;
    const g = popK(a, 0.5), rr = rng(seed);
    const i = S.popF.add({ x: p[0], y: p[1], z: p[2], s, len, yaw, tilt, col: col ?? PETALS[Math.floor(rr() * PETALS.length)], ph: seed }, rr);
    if (i >= 0) S.pops[i] = g;
    if (fx && a < 0.9) {
      S.petals([p[0], p[1] + 0.4, p[2]], T, t0, { cnt: 8, dur: 0.9, speed: 3.5, up: 6, g: 9, size: 1.1, seed, drag: 1.5 });
      S.stars([p[0], p[1] + len * s * 0.8, p[2]], T, t0, { cnt: 5, spread: 1.6, size: 0.45, dur: 0.6, seed: seed + 2 });
    }
    if (word) S.word('POP!', [p[0], p[1] + len + 1.6, p[2]], T, t0, { size: 0.8, dur: 0.7 });
    return g;
  };
  S.popDraw = (T) => { S.popF.draw((i) => S.pops[i] ?? 0, T, 0.05); };
}

function lightsDay(scene, S) {
  Object.assign(S, K.daylight(scene, { shadow: 60 }));
  S.light = (x, z, k = 1) => S.sunAt(x, z, k);
}
function lightsNight(scene, S) {
  S.sky = skyDome(scene, 0x0a1030, 0x2a2a5a); S.sky.scale.setScalar(3.5);
  scene.fog = new THREE.Fog(0x141a38, 90, 520);
  stars(scene, 700, 9);
  S.hemi = new THREE.HemisphereLight(0x8a9ae0, 0x2a2a3a, 1.15); scene.add(S.hemi);
  S.sun = new THREE.DirectionalLight(0xaab8f0, 1.0); S.sun.castShadow = true; S.sun.shadow.mapSize.set(2048, 2048);
  Object.assign(S.sun.shadow.camera, { left: -50, right: 50, top: 50, bottom: -50, near: 1, far: 400 }); scene.add(S.sun); scene.add(S.sun.target);
  S.light = (x, z) => { S.sun.position.set(x - 50, 120, z + 70); S.sun.target.position.set(x, 0, z); };
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xfff4d0, transparent: true, depthWrite: false, fog: false, toneMapped: false })); moon.position.set(-160, 230, -700); moon.scale.set(170, 170, 1); scene.add(moon);
  const md = new THREE.Mesh(new THREE.CircleGeometry(30, 40), new THREE.MeshBasicMaterial({ color: 0xfff6dc, fog: false, toneMapped: false })); md.position.set(-160, 230, -698); md.lookAt(0, 0, 0); scene.add(md);
}

function makeStreet(night) {
  const scene = new THREE.Scene();
  const S = { scene, chars: {}, night };
  if (night) lightsNight(scene, S); else lightsDay(scene, S);
  buildStreet(scene, S, night);
  if (!night) townEast(scene, S);
  streetCast(scene, S, night);
  fxInto(scene, S);
  const [gx, gz] = GR;
  if (!night) {
    // the morning after: a hill of flowers where the mailman was (his arm and a letter sticking out, his cap on top)
    S.mailHill = new THREE.Group(); scene.add(S.mailHill);
    const c = [GMAIL[0] + 0.6, 0, GMAIL[1] + 1.4], R = [3.6, 3.9, 3.0];
    hill(S.mailHill, c, R, 0x4fae45);
    const MF = new Flowers(S.mailHill, 200); fillHill(MF, rng(61), c, R, 150, { s: [1.1, 1.6] }); MF.draw(); for (const m of MF.ims) m.frustumCulled = false;
    const arm = new THREE.Group(); arm.position.set(c[0] + 0.9, 3.0, c[2] + 0.6); arm.rotation.z = -0.25; S.mailHill.add(arm);
    box(arm, 0.95, 2.4, 0.95, 0x9cc8ee, 0, 1.2, 0, { r: 0.04 }); box(arm, 0.94, 0.9, 0.94, 0x9c6a45, 0, 2.8, 0, { r: 0.04 });
    const lt = mail(); lt.position.set(0, 3.4, 0.4); lt.rotation.set(1.2, 0, 0); arm.add(lt); S.mailArm = arm;
    const cap = new THREE.Group(); cap.position.set(c[0] - 0.7, 3.75, c[2] + 0.2); cap.rotation.set(0.1, 0.4, 0.2); S.mailHill.add(cap);
    box(cap, 1.6, 0.6, 1.6, 0x2f5d8a, 0, 0.3, 0, { r: 0.25 }); box(cap, 1.3, 0.12, 0.8, 0x2f5d8a, 0, 0.06, 1.1, { r: 0.05 });
    S.mailHill.visible = false;
  } else {
    // the party: string lights over the yard, balloons on the fence, a banner, a table with the cake, lights in the windows
    S.bulbs = [];
    const lg = new THREE.Group(); scene.add(lg);
    stringLights(lg, [[gx - 5.6, 8.4, gz + 4.7], [gx - 11.8, 3.2, gz + 9.6]], 9, 0.7, S.bulbs);
    stringLights(lg, [[gx + 5.6, 8.4, gz + 4.7], [gx + 11.8, 3.2, gz + 9.6]], 9, 0.7, S.bulbs);
    stringLights(lg, [[gx - 5.6, 8.4, gz + 4.7], [gx + 5.6, 8.4, gz + 4.7]], 14, 0.5, S.bulbs);
    stringLights(lg, [[gx - 11.8, 3.2, gz + 9.6], [gx - 8.4, 9.0, gz + 5.6], [gx - 2.6, 3.4, gz + 9.6]], 8, 0.4, S.bulbs);
    stringLights(lg, [[gx + 2.6, 3.4, gz + 9.6], [gx + 11.8, 3.2, gz + 9.6]], 12, 0.6, S.bulbs);
    S.yardLights = [];
    for (const [x, z] of [[gx - 6, gz + 7.6], [gx + 6, gz + 7.6], [gx, gz + 11]]) { const L = new THREE.PointLight(0xffd8a0, 0, 26, 1.4); L.position.set(x, 6.5, z); scene.add(L); S.yardLights.push(L); }
    for (const [x, c] of [[-11.6, 0xe0453a], [-9.6, 0xffd34d], [9.8, 0x2f8fd6], [11.8, 0xff6f91]]) K.balloon(scene, gx + x, 4.2, gz + 9.8, c, 0.8);
    S.banner = K.signBoard(scene, 'HAPPY BIRTHDAY, MR. GRUMBLE!', gx, 10.4, gz + 5.3, 11.2, 1.5, { bg: '#ffd34d', fg: '#e0457a', border: '#ffffff' });
    S.cakeT = K.table(scene, gx + 6.4, gz + 13.4, { W: 6, D: 3.6, H: 3.2, cloth: 0xff9cc0 });
    K.chocolateCake(scene, gx + 6.4, 3.5, gz + 13.4, 0.32);
    S.flames = [];
    const flameM = new THREE.SpriteMaterial({ map: glowSprite(), color: 0xffb040, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28; const cd = new THREE.Mesh(geo('cdl', () => new THREE.CylinderGeometry(0.06, 0.06, 0.7, 6)), mat([0xff6f91, 0x6ac8ff, 0xffd34d][k % 3])); cd.position.set(gx + 6.4 + Math.cos(a) * 0.5, 6.25, gz + 13.4 + Math.sin(a) * 0.5); scene.add(cd); const f = new THREE.Sprite(flameM); f.position.set(cd.position.x, 6.8, cd.position.z); f.scale.set(0.7, 0.9, 1); scene.add(f); S.flames.push(f); }
    S.cakeL = new THREE.PointLight(0xffb060, 10, 14, 1.4); S.cakeL.position.set(gx + 6.4, 7.6, gz + 13.4); scene.add(S.cakeL);
    S.porchL = new THREE.PointLight(0xffc070, 9, 20, 1.4); S.porchL.position.set(gx + 2.7, 7.2, gz + 2.2); scene.add(S.porchL);
    S.doorL = new THREE.PointLight(0xffd8a0, 0, 12, 1.6); S.doorL.position.set(gx, 5.2, gz - 0.6); scene.add(S.doorL);
    S.gwin.emissive.setHex(0xffc46a); S.gwin.emissiveIntensity = 0.0;
    for (const h of Object.values(S.houses)) { h.winMat.emissive.setHex(0xffc46a); h.winMat.emissiveIntensity = 0.9; h.lampMat.emissiveIntensity = 1.2; }
    S.ours.winMat.emissive.setHex(0xffc46a); S.ours.winMat.emissiveIntensity = 0.9;
    scene.traverse((o) => { if (o.isMesh && o.material && o.material.emissive && o.material.color && o.material.color.getHex() === 0xfff3d6 && o.material.emissiveIntensity === 0) o.material.emissiveIntensity = 1.4; });
    // the crowd: the whole street, in his yard and out on the sidewalk, facing his door
    const spots = []; const cr = rng(19);
    for (let k = 0; k < 140 && spots.length < 54; k++) {
      const x = gx + (cr() - 0.5) * 34, z = gz + 6.2 + cr() * 9.2;
      if ((Math.abs(x - gx) < 9.8 && z < gz + 12.6) || Math.abs(x - gx) < 3.0) continue;     // the named guests stand in front; keep a lane down the walk
      if (Math.abs(x - gx - 6.4) < 4.2 && Math.abs(z - gz - 13.4) < 2.8) continue;   // the cake table
      if (Math.abs(z - (gz + 9.6)) < 0.8) continue;              // the fence line
      if (spots.some((s) => Math.hypot(s.x - x, s.z - z) < 2.3)) continue;
      spots.push({ x, z, y: z > gz + 10 && z < gz + 15 ? 0.5 : 0 });
    }
    S.crowd = new Crowd(scene, spots, { seed: 23, faces: ['happy', 'laugh', 'smile', 'hush', 'yell', 'shock', 'gasp'] });
    S.crowd.group.visible = false;
    S.party = (lightsOn, T = 0) => {
      for (const m of S.bulbs) m.emissiveIntensity = lightsOn * 1.1;
      if (S.banner) S.banner.visible = lightsOn > 0;
      for (const L of S.yardLights) L.intensity = lightsOn * 11;
      for (const f of S.flames) { f.scale.set(0.7 + Math.sin(T * 23 + f.position.x) * 0.06, 0.9 + Math.sin(T * 31 + f.position.z) * 0.1, 1); }
      S.cakeL.intensity = 10 + Math.sin(T * 17) * 1.5;
    };
  }
  S.reset = () => {
    S.hideCast(); S.fxClear(); S.pops.length = 0;
    S.gdoor.rotation.y = 0; for (const d of Object.values(S.doors)) d.rotation.y = 0;
    S.rocker.rock.rotation.x = 0;
    if (S.mower) S.mower.visible = false;
    if (S.mailHill) S.mailHill.visible = false;
    if (S.crowd) S.crowd.group.visible = false;
    if (S.bus) S.bus.setDoor(0);
  };
  S.setBloom(0);
  S.reset();
  return S;
}
export function makeDay() { return makeStreet(false); }
export function makeNight() { return makeStreet(true); }

// ======================= ROOMS (Mr. Grumble's living room) =======================
const wallpaperTex = () => once('wp', () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#d9ccb0'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#cbbd9e'; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 26, h);
  g.fillStyle = '#b9a988'; for (let y = 20; y < h; y += 64) for (let x = 45; x < w; x += 64) { g.beginPath(); g.arc(x, y, 5, 0, 6.3); g.fill(); }
}, { repeat: [6, 3] }));
const outsideTex = () => once('out', () => canvasTex(512, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5aa8ec'); gr.addColorStop(1, '#d6ecff'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffffff'; for (const [x, y, r] of [[90, 90, 34], [125, 80, 40], [160, 95, 30], [380, 140, 26], [410, 130, 30]]) { g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); }
  g.fillStyle = '#ffc8d8'; g.fillRect(320, 250, 160, 150); g.fillStyle = '#b5473a'; g.beginPath(); g.moveTo(300, 255); g.lineTo(400, 180); g.lineTo(500, 255); g.fill();
  g.fillStyle = '#5dbb4f'; g.fillRect(0, 380, w, 132);
  const cols = ['#ff5c8a', '#ffd34d', '#ffffff', '#b68cf0', '#ff8a3d']; const r = rng(5);
  for (let k = 0; k < 160; k++) { g.fillStyle = cols[k % 5]; g.beginPath(); g.arc(r() * w, 390 + r() * 120, 5 + r() * 5, 0, 6.3); g.fill(); }
}));
export function makeRooms() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.background = new THREE.Color(0x2a2620);
  S.hemi = new THREE.HemisphereLight(0xfff0d8, 0x6a5a4a, 1.05); scene.add(S.hemi);
  S.sun = new THREE.DirectionalLight(0xfff0d6, 1.6); S.sun.position.set(30, 40, -60); S.sun.castShadow = true; S.sun.shadow.mapSize.set(2048, 2048);
  Object.assign(S.sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 200 }); scene.add(S.sun); scene.add(S.sun.target);
  S.light = () => {};
  const [cx, cz] = ROOM, W = 30, D = 22, H = 13;
  const wpm = new THREE.MeshStandardMaterial({ map: wallpaperTex(), roughness: 0.9 });
  const R = room4(scene, cx, cz, { W, D, H, wallMat: wpm, floor: 'wood', floorColor: 0xb89a7a, win: [5, 6.4, 6.4, 5.2] });
  const g = R.g, bz = R.bz;
  const out = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshBasicMaterial({ map: outsideTex(), toneMapped: false })); out.position.set(5, 6.4, bz - 6); g.add(out);
  S.winLight = new THREE.PointLight(0xdcefff, 14, 26, 1.2); S.winLight.position.set(cx + 5, 7, cz + bz + 2.5); scene.add(S.winLight);
  // the table, set for one: a cupcake with one candle, one card; Lily's rock, an empty cookie plate
  K.rug(g, 0, -2.6, 16, 10, 0x9a6a5a);
  K.table(g, 0, -3, { W: 7, D: 4.4, H: 3.2, color: 0x7a5232, cloth: 0xf4efe6 });
  for (const [x, z, ry] of [[0, -6.0, 0], [-4.8, -3, Math.PI / 2], [4.8, -3, -Math.PI / 2]]) K.chair(g, x, z, ry, 0x7a5232);
  S.card = card(); S.card.position.set(cx + 1.1, RTOP, cz - 2.0); S.card.rotation.y = -0.12; scene.add(S.card);
  S.cupcake = cupcake(); S.cupcake.position.set(cx - 0.8, RTOP, cz - 2.4); scene.add(S.cupcake);
  S.flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xffb040, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); S.flame.position.set(cx - 0.8, RTOP + 1.6, cz - 2.4); scene.add(S.flame);
  S.candle = new THREE.PointLight(0xffa040, 6, 9, 1.5); S.candle.position.set(cx - 0.8, RTOP + 1.9, cz - 2.2); scene.add(S.candle);
  const rk = rock(); rk.position.set(cx + 2.7, RTOP + 0.45, cz - 2.6); rk.rotation.y = -0.4; rk.scale.setScalar(0.8); scene.add(rk);
  const pl = plate(0); pl.position.set(cx - 2.5, RTOP + 0.05, cz - 2.2); scene.add(pl);
  // Lily's drawing, taped to the wall by the window; an old clock; photos; a floor lamp; an armchair
  const dr = drawing(); dr.position.set(cx - 2.6, 7.0, cz + bz + 0.35); dr.scale.setScalar(1.3); scene.add(dr);
  for (const [x, y] of [[-1.43, 1.07], [1.43, 1.07], [-1.43, -1.07], [1.43, -1.07]]) box(dr, 0.45, 0.16, 0.02, 0xf4f0d0, x * 0.98, y * 0.98, 0.02, { r: 0.01, cast: false }).rotation.z = 0.6 * Math.sign(x * y);
  const clk = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.25, 24), mat(0xffffff)); clk.rotation.x = Math.PI / 2; clk.position.set(cx - 9, 9.6, cz + bz + 0.45); scene.add(clk);
  box(scene, 0.1, 0.8, 0.05, 0x222222, cx - 9, 9.9, cz + bz + 0.62, { r: 0.02, cast: false }); box(scene, 0.55, 0.1, 0.05, 0x222222, cx - 8.8, 9.6, cz + bz + 0.62, { r: 0.02, cast: false });
  K.frame(g, -10.4, 6.4, bz + 0.35, 2.4, 1.8, 0x5a3a24, '#c8a878'); K.frame(g, -7.4, 6.0, bz + 0.35, 1.8, 2.4, 0x5a3a24, '#a8c8d8');
  const lampM = new THREE.MeshStandardMaterial({ color: 0xfff1c2, emissive: new THREE.Color(0xffb85c), emissiveIntensity: 0.9, roughness: 0.4 });
  box(g, 0.2, 7, 0.2, 0x3a2a1a, -12, 3.5, -7, { r: 0.05 }); const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.4, 1.6, 16), lampM); shade.position.set(-12, 7.6, -7); g.add(shade);
  S.lamp = new THREE.PointLight(0xffc070, 12, 20, 1.4); S.lamp.position.set(cx - 12, 7.0, cz - 6); scene.add(S.lamp);
  box(g, 4.4, 2.2, 3.6, 0x6a7a5a, -10, 1.6, 2, { r: 0.3 }); box(g, 4.4, 3.4, 1.0, 0x6a7a5a, -10, 3.4, 0.6, { r: 0.3 }); for (const s of [-1, 1]) box(g, 0.9, 2.8, 3.6, 0x5a6a4a, -10 + s * 2.2, 2.0, 2, { r: 0.3 });
  K.shelf(g, 11, 5.0, bz + 0.9, 5, 7, 4); K.shelf(g, 11, 7.6, bz + 0.9, 5, 6, 8);
  cast(scene, S, [['grumble', GRUMBLE], ['lily', LILY]]);
  S.puff = puffs(scene, 20); S.stars = starsFx(scene, 12); S.word = words(scene, 4); S.emo = emojis(scene, 6);
  S.fxClear = () => { S.puff.clear(); S.stars.clear(); S.word.clear(); S.emo.clear(); };
  S.reset = () => { S.hideCast(); S.fxClear(); S.flame.visible = true; S.candle.intensity = 6; };
  S.reset();
  return S;
}
