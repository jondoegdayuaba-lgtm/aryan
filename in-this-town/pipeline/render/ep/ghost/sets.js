// Sets for "In This Town - Ghost Boy" (Part 28).
// 'town':  Main Street on a sunny day: the park bench (a spider on a thread), the BAKERY with a line out the door, our
//          house, the playground slide, the school, and the fair at the end of town with a HAUNTED HOUSE.
// 'rooms': closed rooms side by side: the movie theater (dark, a monster on the screen), the barber shop, our hallway,
//          Theo's bedroom (day, or a stormy night), the school gym on picture day, and the school hallway (lockers).
// 'storm': our house on a stormy night (rain, lightning), the yard, the dark woods behind it, the creek and the old bridge.
// Getting scared: a shocked face, a POOF, and the body fades away; hats, glasses, shoes and anything held stay, floating.
import * as THREE from 'three';
import { box, mat, rng, clamp, lerp, canvasTex, glowSprite, skyDome, stars } from '/src/lib.js';
import { Character } from '/src/char.js';
import { Pet } from '/src/animals.js';
import * as K from '/src/kit.js';
import { backpack } from '/ep/lava/sets.js';

// ---------- looks ----------
export const THEO = { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0x5a3418, hairStyle: 'short', glasses: true, shirt: 0x3ecf8e, pants: 0x2f5d8a, jeans: true,
  sneakers: 0xe0453a, sole: 0xffffff, scale: 0.66 };
const THEO_PJ = { roblox: true, skin: 0xf3c9a2, hair: 0x5a3418, hairStyle: 'short', glasses: true, shirt: 0x8fc4ee, pants: 0x8fc4ee, buttons: 0xffffff,
  slippers: 0x2f5d8a, shoes: 0x2f5d8a, sole: 0x2f5d8a, scale: 0.66 };
const THEO_RAIN = { roblox: true, skin: 0xf3c9a2, hair: 0x5a3418, hairStyle: 'short', glasses: true, hat: 'helmet', hatColor: 0xffd34d, shirt: 0xffd34d,
  buttons: 0xffffff, pants: 0x2f5d8a, sneakers: 0xe0453a, sole: 0xe0453a, scale: 0.66 };
const DAD = { roblox: true, skin: 0xf0c8a0, hair: 0x3a2618, hairStyle: 'short', hat: 'helmet', hatColor: 0x2f6a4a, shirt: 0x3a8a5a, buttons: 0xffd34d,
  pants: 0x2a3a5a, mustache: 0x3a2618, shoes: 0x2a2a2a, sole: 0x2a2a2a, scale: 1.04 };
const MOM = { roblox: true, skin: 0xf6d2b0, hair: 0x7a3a1a, hairStyle: 'bun', shirt: 0xc8a8f0, jacket: 0xff9cc0, pants: 0x3c3a5c, shoes: 0xffffff, sole: 0xff9cc0, scale: 0.98 };
const BULLY = { roblox: true, tee: true, skin: 0xe3b48b, hair: 0x2a1a10, hairStyle: 'short', hat: 'cap', hatColor: 0xe0453a, shirt: 0x2a2a3a,
  pants: 0x4a4a5a, jeans: true, sneakers: 0xffffff, sole: 0xe0453a, scale: 0.86 };
const BENCH = { roblox: true, skin: 0xe3b48b, hair: 0x9a9a9a, hairStyle: 'short', hat: 'tophat', glasses: true, mustache: 0xbdbdbd, shirt: 0xffffff,
  jacket: 0x6a4a2a, tie: 0xe0453a, pants: 0x3a3a4a, shoes: 0x1a1a1a, sole: 0x1a1a1a, scale: 1.0 };
const LINE = [
  { roblox: true, skin: 0xf3c9a2, hair: 0xe0a040, hairStyle: 'long', hat: 'bow', hatColor: 0xff5c8a, shirt: 0xff9cc0, pants: 0x3c3a5c, shoes: 0xffffff, sole: 0xff5c8a, scale: 0.94 },
  { roblox: true, skin: 0xc68e62, hair: 0x2a1a10, hairStyle: 'short', hat: 'helmet', hatColor: 0xffc21a, beard: 0x2a1a10, shirt: 0xf28c28, pants: 0x2f5d8a, jeans: true, shoes: 0x6a4a2a, sole: 0x3a2a1a, scale: 1.04 },
  { roblox: true, tee: true, skin: 0xf6d2b0, hair: 0xd8692a, hairStyle: 'spiky', hat: 'cap', hatColor: 0x2f8fd6, shirt: 0xffd34d, pants: 0x2a2f3a, jeans: true, sneakers: 0x2f8fd6, sole: 0xffffff, scale: 0.74 },
  { roblox: true, skin: 0xf6d2b0, hair: 0xf2f2f2, hairStyle: 'bun', hat: 'beanie', hatColor: 0x8e44ad, glasses: true, shirt: 0xffffff, jacket: 0xb68cf0, pants: 0x6a4a9a, shoes: 0x6a4a9a, sole: 0xffffff, scale: 0.9 },
  { roblox: true, tee: true, skin: 0x8a5a3a, hair: 0x15110e, hairStyle: 'curly', hat: 'headband', hatColor: 0x3ecf8e, shirt: 0xffffff, pants: 0x2a2f3a, sneakers: 0x3ecf8e, sole: 0xffffff, scale: 0.96 },
];
const RUN = [
  { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0x6a3a1a, hairStyle: 'spiky', shirt: 0xe0453a, pants: 0x2a2f3a, sneakers: 0xffd34d, sole: 0xffffff, scale: 0.8 },
  { roblox: true, tee: true, skin: 0xc68e62, hair: 0x15110e, hairStyle: 'pigtails', shirt: 0x9b6fe0, pants: 0x3e3a5c, sneakers: 0xff5c8a, sole: 0xffffff, scale: 0.78 },
  { roblox: true, tee: true, skin: 0xe3b48b, hair: 0x2a1a10, hairStyle: 'short', shirt: 0x2f8fd6, pants: 0xffffff, sneakers: 0x3ecf8e, sole: 0xffffff, scale: 0.82 },
  { roblox: true, tee: true, skin: 0xf6d2b0, hair: 0xd8a040, hairStyle: 'bob', shirt: 0xffd34d, pants: 0x2f5d8a, sneakers: 0x2f8fd6, sole: 0xffffff, scale: 0.8 },
];
const PARTY = [
  { roblox: true, skin: 0xc68e62, hair: 0x15110e, hairStyle: 'short', hat: 'beanie', hatColor: 0xe0453a, shirt: 0x2f8fd6, buttons: 0xffffff, pants: 0x2a2f3a, shoes: 0x1a1a1a, sole: 0x1a1a1a, scale: 1.0 },
  { roblox: true, skin: 0xf3c9a2, hair: 0xd8692a, hairStyle: 'long', hat: 'beanie', hatColor: 0xffd34d, shirt: 0xff6f91, buttons: 0xffffff, pants: 0x3c3a5c, shoes: 0xffffff, sole: 0xff6f91, scale: 0.94 },
  { roblox: true, skin: 0xe3b48b, hair: 0x6a4a2a, hairStyle: 'short', hat: 'cap', hatColor: 0x2f5d8a, beard: 0x6a4a2a, shirt: 0x7a9a5a, pants: 0x4a3a2a, shoes: 0x3a2a1a, sole: 0x3a2a1a, scale: 1.04 },
  { roblox: true, skin: 0xf6d2b0, hair: 0xf2f2f2, hairStyle: 'bun', hat: 'helmet', hatColor: 0xf28c28, glasses: true, shirt: 0xb68cf0, buttons: 0xffffff, pants: 0x6a4a9a, shoes: 0x6a4a9a, sole: 0xffffff, scale: 0.9 },
];
const BARBER = { roblox: true, skin: 0xf0c8a0, hair: 0x2a1a10, hairStyle: 'short', mustache: 0x2a1a10, shirt: 0xffffff, apron: 0x2f8fd6, pants: 0x2a2f3a,
  shoes: 0x1a1a1a, sole: 0x1a1a1a, scale: 1.0 };
const PHOTOG = { roblox: true, skin: 0xc68e62, hair: 0x15110e, hairStyle: 'short', beard: 0x15110e, glasses: true, hat: 'beanie', hatColor: 0xff6f91,
  shirt: 0xffffff, jacket: 0x2a2a3a, pants: 0x2a2f3a, jeans: true, shoes: 0xffffff, sole: 0xff6f91, scale: 1.0 };
const KIDS = [
  { roblox: true, tee: true, skin: 0x8a5a3a, hair: 0x15110e, hairStyle: 'curly', shirt: 0xe0453a, pants: 0x2a2f3a, jeans: true, shoes: 0xffffff, sole: 0xe0453a, scale: 0.74 },
  { roblox: true, tee: true, skin: 0xf6d2b0, hair: 0xd8a040, hairStyle: 'long', shirt: 0x9b6fe0, pants: 0x3e3a5c, shoes: 0xffffff, sole: 0x9b6fe0, scale: 0.72 },
  { roblox: true, tee: true, skin: 0xe3b48b, hair: 0x2a1a10, hairStyle: 'spiky', shirt: 0xffd34d, pants: 0x2a2f3a, jeans: true, shoes: 0x1a1a1a, sole: 0xffffff, scale: 0.74 },
  { roblox: true, tee: true, skin: 0xc68e62, hair: 0x1a1210, hairStyle: 'pigtails', shirt: 0xff6f91, pants: 0x2f5d8a, shoes: 0xffffff, sole: 0xff6f91, scale: 0.72 },
];
const BISCUIT = { kind: 'dog', fur: 0xe2a84c, belly: 0xf4efe6, ear: 0xb87a2a, collar: 0xd9303d, tag: 0xf5c542, scale: 0.9 };
const PUPPY = { kind: 'dog', fur: 0xffffff, belly: 0xffffff, ear: 0x8a5a3a, collar: 0x2f8fd6, tag: 0xf5c542, scale: 0.5 };

// ---------- the layout ----------
export const NWALK = -9.6, SWALK = 9.6;
export const BENCHP = [-40, 13.4];        // the park bench (south side, faces -z to the road); seat top 2.0
export const BAKERY = [20, -14];          // the bakery's front (faces +z); its door at x 26.8; the line along the sidewalk
export const OURS = [-20, -22];           // our house (faces +z); its gate at (-20, -12.4)
export const SLIDE = [-104, 34];          // the playground slide: the deck (7 up) at x -104, the chute down toward +x
export const DECK_Y = 7.0;
export const PUP = [62, 10.6];            // the puppy, on the south sidewalk
export const SCHOOL = [150, 26];          // the school (south side, faces -z)
export const FAIR = [300, -40];           // the haunted house at the fair (faces +z), its door at (300, -40)
// rooms
export const THEATER = [0, 0];            // x -22..22, z -22..22; the screen on the back wall; 5 rows of seats facing -z
export const BARB = [100, 0];             // x 85..115, z -12..12; the barber chair at (100, -4) facing +z
export const HALLR = [200, 0];            // our hallway: x 187..213, z -7..7
export const BED = [300, 0];              // Theo's room: x 284..316, z -13..13; the bed along the left wall, the window at the back
export const GYM = [400, 0];              // picture day: x 380..420, z -16..16; the backdrop at the back, the stool at (400, -10)
export const SHALL = [500, 0];            // the school hallway: x 475..525, z -9..9; lockers along the back wall
// storm
export const HOUSE = [0, 0];              // our house (faces +z), its porch out to z 5, the fence (with a gate) at z 9.6
export const WOODS0 = 34;                 // the woods begin here (z); the trail winds north through them
export const CREEK = 214;                 // the creek (along x) and the old footbridge across it (along z) at x 0
export const BRIDGE_Y = 4.6;
export const trailX = (z) => (z < WOODS0 ? 0 : Math.sin((z - WOODS0) / 34) * 10 + Math.sin((z - WOODS0) / 13) * 2.4);

// ---------- shared helpers (as in Part 27) ----------
const TXC = {};
const once = (k, f) => (TXC[k] ??= f());
const V0 = new THREE.Vector3();
const EMOJI = "'Noto Color Emoji'";
const wordTex = (text, fill, stroke) => once('w' + text + fill, () => canvasTex(720, 220, (g, w, h) => {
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
const heartTex = () => once('heart', () => canvasTex(128, 128, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.font = `100px ${EMOJI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('❤️', 64, 70);
}));
const winTex = (night) => once('win' + night, () => canvasTex(256, 256, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  if (night) { gr.addColorStop(0, '#0b1238'); gr.addColorStop(1, '#2a2a6a'); } else { gr.addColorStop(0, '#4a9ae8'); gr.addColorStop(1, '#cfe8ff'); }
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (night) { g.fillStyle = '#ffffff'; const r = rng(9); for (let k = 0; k < 40; k++) g.fillRect(r() * w, r() * h * 0.6, 2, 2); g.fillStyle = '#fff6d0'; g.beginPath(); g.arc(190, 60, 22, 0, 6.3); g.fill(); }
  else { g.fillStyle = '#ffffff'; for (const [x, y, r] of [[60, 50, 20], [82, 44, 24], [104, 52, 18], [190, 80, 14]]) { g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); } }
  g.fillStyle = night ? '#1d3a2a' : '#5dbb4f'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, 190); g.quadraticCurveTo(80, 160, 140, 200); g.quadraticCurveTo(200, 170, 256, 190); g.lineTo(256, h); g.fill();
  g.fillStyle = night ? '#ffd890' : '#ffffff'; for (const x of [40, 200]) g.fillRect(x, 200, 14, 14);
}));
const nameTag = (t, bg = '#ffd34d', fg = '#2b3a67') => once('tag' + t, () => canvasTex(512, 128, (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = '900 76px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, h / 2 + 4);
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
  const f = (p, T, t0, { cnt = 8, dur = 0.7, spread = 2.4, size = 0.7, seed = 3 } = {}) => {
    const a = T - t0; if (a < 0 || a > dur) return;
    const r = rng(seed);
    for (let k = 0; k < cnt && n < cap; k++) {
      const ang = (k / cnt) * Math.PI * 2 + r(), el = (r() - 0.3) * 1.2, u = a / dur, out = 1 - (1 - u) ** 2;
      const s = pool[n++]; s.visible = true; s.material.color.setHex(cols[k % 4]);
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
  const STY = { 'BOO!': ['#ffffff', '#5a3aa0'], 'POOF!': ['#ffffff', '#6a7a90'], 'EEK!': ['#ffd34d', '#c0303a'], 'AAAH!': ['#ffd34d', '#c0303a'],
    'WOOF!': ['#ffd34d', '#7a4a0a'], 'BOOM!': ['#fff6a0', '#2b3a67'], 'CRACK!': ['#fff6a0', '#2b3a67'], 'ROAR!': ['#ff8a6a', '#5a0a0a'], 'SNIP!': ['#ffffff', '#2b3a67'],
    'FLASH!': ['#ffffff', '#2f8fd6'], 'HA HA!': ['#ffd34d', '#c0303a'], 'GHOST BOY!': ['#ffffff', '#5a3aa0'], 'CLICK': ['#ffffff', '#2b2b3a'], 'yip!': ['#ffffff', '#2f8fd6'],
    'HOOT': ['#fff6a0', '#2b3a67'], 'SNAP!': ['#ffffff', '#5a3418'], 'CHEESE!': ['#ffd34d', '#c0303a'], 'WHAT?!': ['#ffffff', '#c0303a'] };
  const f = (text, p, T, t0, { size = 1.6, dur = 0.9, rise = 0.8, tilt = 0.12 } = {}) => {
    const a = T - t0; if (a < 0 || a > dur || n >= cap) return;
    const s = pool[n++]; const [fill, st] = STY[text] ?? ['#ffffff', '#2b2b3a'];
    const tex = wordTex(text, fill, st); if (s.material.map !== tex) { s.material.map = tex; s.material.needsUpdate = true; }
    const pop = a < 0.12 ? 0.3 + 0.95 * (a / 0.12) : a < 0.26 ? 1.25 - 0.25 * ((a - 0.12) / 0.14) : 1;
    s.visible = true; s.position.set(p[0], p[1] + rise * Math.min(1, a / dur) ** 0.6, p[2]);
    s.scale.set(size * 3.27 * pop, size * pop, 1); s.material.rotation = tilt * Math.sin(a * 20) * Math.exp(-a * 5) + tilt * 0.5;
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
function debris(scene, make, cap = 24) {
  const pool = Array.from({ length: cap }, (_, i) => { const m = make(i); m.visible = false; scene.add(m); return m; });
  let n = 0;
  const f = (p, T, t0, { cnt = 12, dur = 1.0, speed = 6, up = 6, g = 18, size = 1, seed = 4, spin = 6, floor = -99, flat = false, dir = null } = {}) => {
    const a = T - t0; if (a < 0 || a > dur) return;
    const r = rng(seed);
    for (let k = 0; k < cnt && n < cap; k++) {
      const ang = r() * Math.PI * 2, sp = speed * (0.4 + r() * 0.8), vu = up * (0.5 + r() * 0.8);
      const vx = dir ? dir[0] * sp + Math.cos(ang) * sp * 0.4 : Math.cos(ang) * sp, vz = dir ? dir[2] * sp + Math.sin(ang) * sp * 0.4 : Math.sin(ang) * sp;
      const m = pool[n++]; m.visible = true;
      const y = Math.max(floor, p[1] + vu * a - 0.5 * g * a * a);
      m.position.set(p[0] + vx * a, y, p[2] + vz * a);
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
function frameWith(p, tex, x, y, z, w, h, ry = 0, color = 0x8a5a3a) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g);
  box(g, w + 0.4, h + 0.4, 0.16, color, 0, 0, 0, { r: 0.04 });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 })); m.position.z = 0.09; g.add(m);
  return g;
}
function cast(scene, S, list) {
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  for (const [k, look] of list) S[k] = mk(k, look);
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.root.rotation.order = 'XYZ'; c.root.scale.setScalar(c.o.scale ?? 1); c.pose(pose); if (face) c.setFace(face); return c; };
  S.hand = (c, side = 'R', off = 2.05) => { c.root.updateMatrixWorld(true); const v = (side === 'R' ? c.shR : c.shL).localToWorld(V0.set(0, -off, 0)); return [v.x, v.y, v.z]; };
  S.headTop = (c, up = 1.6) => { c.root.updateMatrixWorld(true); const v = c.head.localToWorld(V0.set(0, up, 0)); return [v.x, v.y, v.z]; };
  S.headAt = (c) => { c.root.updateMatrixWorld(true); const v = c.head.localToWorld(V0.set(0, 0.6, 0)); return [v.x, v.y, v.z]; };
  S.mouth = (c) => { c.root.updateMatrixWorld(true); const v = c.head.localToWorld(V0.set(0, 0.35, 0.8)); return [v.x, v.y, v.z]; };
  S.props = [];
  const keepAll = (o) => { o.traverse((q) => (q.userData.keep = true)); return o; };
  S.hold = (c, obj, side, off, rot) => { const o = holdIn(c, keepAll(obj), side, off, rot); S.props.push(o); return o; };
  S.onBack = (c, obj, off = [0, 1.0, -0.9]) => { c.torso.add(keepAll(obj)); obj.position.set(...off); obj.visible = false; S.props.push(obj); return obj; };
  S.onHead = (c, obj, off = [0, 0, 0]) => { c.head.add(keepAll(obj)); obj.position.set(...off); obj.visible = false; S.props.push(obj); return obj; };
  S.pets = [];
  S.pet = (p) => { scene.add(p.root); p.root.visible = false; S.pets.push(p); return p; };
  S.hideCast = () => {
    for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.scale.setScalar(c.o.scale ?? 1); c.root.rotation.set(0, 0, 0); }
    for (const p of S.props) p.visible = false;
    for (const p of S.pets) { p.root.visible = false; p.root.rotation.set(0, 0, 0); p.root.scale.setScalar(p.o.scale); p.setFace('neutral'); if (p._ghosted) p.ghost(0); }
  };
}
function room4(scene, cx, cz, { W, D, H, wall = 0xfff1d6, wallMat = null, floor = 'wood', floorColor = 0xffffff, win = null, door = null, sky = 'day' }) {
  const g = new THREE.Group(); g.position.set(cx, 0, cz); scene.add(g);
  const wm = wallMat ?? new THREE.MeshStandardMaterial({ color: wall, roughness: 0.9 });
  const add = (w, h, d, x, y, z, m = wm) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = false; b.receiveShadow = true; g.add(b); return b; };
  const fm = floor === 'wood' ? new THREE.MeshStandardMaterial({ map: K.woodTex(), color: floorColor, roughness: 0.6 })
    : floor === 'tile' ? new THREE.MeshStandardMaterial({ map: K.tileTex(10), color: floorColor, roughness: 0.6 })
      : new THREE.MeshStandardMaterial({ map: K.carpetTex(floor), roughness: 0.95 });
  add(W, 0.4, D, 0, -0.2, 0, fm);
  add(W, 0.6, D, 0, H + 0.3, 0, mat(0xfbfbf8));
  add(0.6, H, D, -W / 2, H / 2, 0);
  if (door) {
    const [dz, dw, dh] = door;
    add(0.6, H, dz - dw / 2 + D / 2, W / 2, H / 2, (-D / 2 + dz - dw / 2) / 2);
    add(0.6, H, D / 2 - dz - dw / 2, W / 2, H / 2, (dz + dw / 2 + D / 2) / 2);
    add(0.6, H - dh, dw, W / 2, (H + dh) / 2, dz);
    for (const s of [-1, 1]) box(g, 0.8, dh, 0.4, 0xffffff, W / 2, dh / 2, dz + s * (dw / 2 + 0.1), { r: 0.04 });
    box(g, 0.8, 0.4, dw + 0.6, 0xffffff, W / 2, dh + 0.1, dz, { r: 0.04 });
  } else add(0.6, H, D, W / 2, H / 2, 0);
  const front = add(W, H, 0.6, 0, H / 2, D / 2);
  const bz = -D / 2;
  let skyM = null;
  if (win) {
    const [wx, wy, ww, wh] = win;
    add(wx - ww / 2 + W / 2, H, 0.6, (-W / 2 + wx - ww / 2) / 2, H / 2, bz);
    add(W / 2 - wx - ww / 2, H, 0.6, (wx + ww / 2 + W / 2) / 2, H / 2, bz);
    add(ww, wy - wh / 2, 0.6, wx, (wy - wh / 2) / 2, bz);
    add(ww, H - wy - wh / 2, 0.6, wx, (H + wy + wh / 2) / 2, bz);
    for (const [w, h, x, y] of [[ww + 0.6, 0.4, wx, wy + wh / 2], [ww + 0.6, 0.4, wx, wy - wh / 2], [0.35, wh, wx - ww / 2, wy], [0.35, wh, wx + ww / 2, wy], [0.18, wh, wx, wy], [ww, 0.18, wx, wy]])
      box(g, w, h, 0.5, 0xffffff, x, y, bz + 0.05, { r: 0.03 });
    skyM = new THREE.MeshBasicMaterial({ map: winTex(sky === 'night'), toneMapped: false });
    const sp = new THREE.Mesh(new THREE.PlaneGeometry(ww * 2.2, wh * 2.2), skyM); sp.position.set(wx, wy, bz - 3); g.add(sp);
  } else add(W, H, 0.6, 0, H / 2, bz);
  box(g, W - 0.6, 0.8, 0.3, 0xffffff, 0, 0.4, bz + 0.4, { r: 0.03 });
  const night = (k) => { if (skyM) { const t = winTex(k > 0.5); if (skyM.map !== t) { skyM.map = t; skyM.needsUpdate = true; } } };
  return { g, front, bz, night };
}

// ---------- textures ----------
const monsterTex = (roar) => once('mon' + roar, () => canvasTex(1024, 512, (g, w, h) => {
  const gr = g.createRadialGradient(512, 300, 40, 512, 300, 620); gr.addColorStop(0, '#4a2070'); gr.addColorStop(1, '#0a0614');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#05030a';
  for (let k = 0; k < 9; k++) { const x = k * 128 + 20; g.beginPath(); g.moveTo(x - 64, h); g.lineTo(x, h - 190 - ((k * 37) % 90)); g.lineTo(x + 64, h); g.fill(); }
  g.fillStyle = '#fff6d0'; g.beginPath(); g.arc(860, 90, 46, 0, 6.3); g.fill();
  const s = roar ? 1.22 : 0.92, cy = roar ? 268 : 330;
  g.fillStyle = '#5fbf3a'; g.beginPath(); g.ellipse(512, cy, 232 * s, 190 * s, 0, 0, 6.3); g.fill();
  g.fillStyle = '#f2e6c8';
  for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(512 + sx * 140 * s, cy - 140 * s); g.lineTo(512 + sx * 235 * s, cy - 270 * s); g.lineTo(512 + sx * 80 * s, cy - 170 * s); g.fill(); }
  for (const sx of [-1, 1]) {
    g.fillStyle = '#fff8d0'; g.beginPath(); g.ellipse(512 + sx * 86 * s, cy - 48 * s, 54 * s, (roar ? 62 : 36) * s, 0, 0, 6.3); g.fill();
    g.fillStyle = '#d81a1a'; g.beginPath(); g.arc(512 + sx * 86 * s, cy - 42 * s, 22 * s, 0, 6.3); g.fill();
    g.fillStyle = '#000'; g.beginPath(); g.arc(512 + sx * 86 * s, cy - 42 * s, 10 * s, 0, 6.3); g.fill();
  }
  g.strokeStyle = '#1e4a12'; g.lineWidth = 20 * s; g.lineCap = 'round';
  for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(512 + sx * 28 * s, cy - 86 * s); g.lineTo(512 + sx * 145 * s, cy - 118 * s); g.stroke(); }
  g.fillStyle = '#2a0a10'; g.beginPath();
  if (roar) g.ellipse(512, cy + 82 * s, 150 * s, 96 * s, 0, 0, 6.3); else g.ellipse(512, cy + 72 * s, 132 * s, 30 * s, 0, 0, 6.3); g.fill();
  g.fillStyle = '#ffffff';
  for (let k = 0; k < 7; k++) { const x = 512 - 120 * s + k * 40 * s, y0 = roar ? cy + 4 * s : cy + 46 * s; g.beginPath(); g.moveTo(x - 16 * s, y0); g.lineTo(x + 16 * s, y0); g.lineTo(x, y0 + (roar ? 50 : 34) * s); g.fill(); }
  if (roar) for (let k = 0; k < 6; k++) { const x = 512 - 100 * s + k * 40 * s, y0 = cy + 170 * s; g.beginPath(); g.moveTo(x - 14 * s, y0); g.lineTo(x + 14 * s, y0); g.lineTo(x, y0 - 40 * s); g.fill(); }
}));
const newsTex = () => once('news', () => canvasTex(256, 192, (g, w, h) => {
  g.fillStyle = '#f6f3ea'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#222'; g.font = '900 30px Montserrat'; g.textAlign = 'center'; g.fillText('DAILY TOWN', w / 2, 34);
  g.fillRect(12, 44, w - 24, 3);
  g.fillStyle = '#9a9a9a'; for (let c = 0; c < 3; c++) for (let l = 0; l < 10; l++) g.fillRect(14 + c * 80, 58 + l * 12, 70 - (l % 3) * 8, 5);
}));
const stripeTex = (a, b, n = 8, diag = false) => once('str' + a + b + n + diag, () => canvasTex(128, 128, (g, w, h) => {
  for (let k = 0; k < n * 2; k++) {
    g.fillStyle = k % 2 ? b : a;
    if (diag) { g.beginPath(); const x = (k - n) * (w / n); g.moveTo(x, h); g.lineTo(x + w / n, h); g.lineTo(x + w / n + w, 0); g.lineTo(x + w, 0); g.fill(); }
    else g.fillRect(k * (w / n), 0, w / n, h);
  }
}));
const backdropTex = () => once('backdrop', () => canvasTex(512, 512, (g, w, h) => {
  const gr = g.createRadialGradient(256, 220, 30, 256, 256, 380); gr.addColorStop(0, '#7fb6e8'); gr.addColorStop(1, '#2a4a7a');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const r = rng(4); for (let k = 0; k < 90; k++) { g.fillStyle = `rgba(255,255,255,${0.03 + r() * 0.05})`; g.beginPath(); g.arc(r() * w, r() * h, 20 + r() * 60, 0, 6.3); g.fill(); }
}));
const boltTex = () => once('bolt', () => canvasTex(256, 512, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  const pts = [[130, 0], [100, 120], [150, 150], [90, 290], [140, 310], [80, 512]];
  for (const [lw, col] of [[26, 'rgba(160,190,255,0.25)'], [12, 'rgba(210,225,255,0.7)'], [5, '#ffffff']]) {
    g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
  }
}));
const photoLabelTex = (t) => once('plab' + t, () => canvasTex(512, 96, (g, w, h) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2b3a67'; g.font = '800 44px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, h / 2 + 2);
}));
const owlTex = () => once('owl', () => canvasTex(128, 64, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  for (const x of [36, 92]) { const gr = g.createRadialGradient(x, 32, 2, x, 32, 26); gr.addColorStop(0, '#fffbe0'); gr.addColorStop(0.4, '#ffd34d'); gr.addColorStop(1, 'rgba(255,200,40,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, 32, 26, 0, 6.3); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(x, 32, 6, 0, 6.3); g.fill(); }
}));

// ---------- effects ----------
function fxInto(scene, S) {
  S.puff = puffs(scene, 60); S.stars = starsFx(scene, 40); S.word = words(scene); S.burst = K.sparkle(scene, 0xe8f0ff);
  S.heart = sprite(scene, heartTex());
  S.pop = debris(scene, (i) => new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 5), mat(i % 3 ? 0xfff6d8 : 0xffd34d)), 60);
  S.fxClear = () => { S.puff.clear(); S.stars.clear(); S.word.clear(); S.burst([0, 0, 0], 1, 0); S.heart.hide(); S.pop.clear(); if (S.photo) S.photo.hide(); };
  // POOF: a cloud, a few sparkles (someone just turned invisible)
  S.poof = (p, T, t0, { size = 1.5, seed = 1, cnt = 9, word = false, color = 0xeef2ff } = {}) => {
    S.puff(p, T, t0, { cnt, dur: 0.75, rise: 0.8, size, spread: size * 1.1, color, op: 0.9, seed });
    S.stars([p[0], p[1] + 0.3, p[2]], T, t0, { cnt: 6, spread: size * 1.6, size: 0.45 * size, dur: 0.7, seed: seed + 3 });
    if (word) S.word('POOF!', [p[0], p[1] + 1.6 * size, p[2]], T, t0, { size: 0.9 * size, dur: 0.8 });
  };
}
// a photo frame drawn just in front of the camera (picture day): white edges and a label strip
function photoFx(scene) {
  const g = new THREE.Group(); g.visible = false; scene.add(g);
  const wm = new THREE.MeshBasicMaterial({ color: 0xf4f1ea, depthTest: false, depthWrite: false, toneMapped: false });
  const bars = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), wm); m.renderOrder = 50; g.add(m); return m; });
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ depthTest: false, depthWrite: false, toneMapped: false })); lab.renderOrder = 51; g.add(lab);
  const f = (C, label, k = 1, tilt = 0) => {
    g.visible = k > 0.01; if (!g.visible) return;
    const d = 1, h = 2 * d * Math.tan((C.fov * Math.PI / 180) / 2), w = h * C.aspect;
    C.updateMatrixWorld(); g.position.copy(C.position); g.quaternion.copy(C.quaternion); g.translateZ(-d); g.rotateZ(tilt);
    const t = h * 0.05 * k, tb = h * 0.17 * k;
    bars[0].scale.set(w * 1.2, t, 1); bars[0].position.set(0, h / 2 - t / 2, 0);
    bars[1].scale.set(w * 1.2, tb, 1); bars[1].position.set(0, -h / 2 + tb / 2, 0);
    bars[2].scale.set(t, h * 1.2, 1); bars[2].position.set(-w / 2 + t / 2, 0, 0);
    bars[3].scale.set(t, h * 1.2, 1); bars[3].position.set(w / 2 - t / 2, 0, 0);
    const tex = photoLabelTex(label); if (lab.material.map !== tex) { lab.material.map = tex; lab.material.needsUpdate = true; }
    lab.scale.set(w * 0.8, w * 0.8 * 96 / 512, 1); lab.position.set(0, -h / 2 + tb * 0.5, 0.001); lab.visible = k > 0.95;
  };
  f.hide = () => { g.visible = false; };
  return f;
}
// rain: streaks that stay put in the world and wrap around the camera
function rainFx(scene, n = 2600) {
  const pos = new Float32Array(n * 6), base = new Float32Array(n * 3), r = rng(5);
  for (let i = 0; i < n * 3; i++) base[i] = r();
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.LineBasicMaterial({ color: 0xc8d8f0, transparent: true, opacity: 0.4, depthWrite: false });
  const L = new THREE.LineSegments(g, m); L.frustumCulled = false; L.visible = false; scene.add(L);
  const wrap = (v, b) => ((v % b) + b) % b;
  const f = (C, T, k = 1, { bx = 60, by = 40, bz = 60, speed = 62, len = 1.7, wind = 0.35 } = {}) => {
    L.visible = k > 0.01; if (!L.visible) return; m.opacity = 0.42 * k;
    const cx = C.position.x, cy = C.position.y, cz = C.position.z;
    for (let i = 0; i < n; i++) {
      const x = cx - bx / 2 + wrap(base[i * 3] * bx * 7 - cx, bx), z = cz - bz / 2 + wrap(base[i * 3 + 2] * bz * 7 - cz, bz);
      const y = cy + by * 0.5 - wrap(base[i * 3 + 1] * by + T * speed * (0.85 + base[i * 3] * 0.3), by);
      pos.set([x, y, z, x - wind * len, y + len, z - wind * len * 0.3], i * 6);
    }
    g.attributes.position.needsUpdate = true;
  };
  f.hide = () => { L.visible = false; };
  return f;
}

// ---------- props ----------
function newspaper() {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ map: newsTex(), roughness: 0.9, side: THREE.DoubleSide });
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.0), m); p.position.set(s * 0.72, 0, 0); p.rotation.y = -s * 0.25; g.add(p); }
  return g;
}
function popcorn() {
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.4, 1.1, 14, 1, true), new THREE.MeshStandardMaterial({ map: stripeTex('#e0302a', '#ffffff', 6), side: THREE.DoubleSide, roughness: 0.6 }));
  g.add(b);
  const r = rng(3);
  for (let k = 0; k < 12; k++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.17, 6, 5), mat(k % 4 ? 0xfff6d8 : 0xffd34d)); p.position.set((r() - 0.5) * 0.7, 0.55 + r() * 0.25, (r() - 0.5) * 0.7); g.add(p); }
  return g;
}
function glasses3d() {
  const g = new THREE.Group();
  box(g, 1.6, 0.55, 0.08, 0xffffff, 0, 0, 0, { r: 0.04 });
  const lens = (c, x) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.36), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.35, transparent: true, opacity: 0.85 })); m.position.set(x, 0, 0.05); g.add(m); };
  lens(0xff3030, -0.38); lens(0x30a0ff, 0.38);
  for (const s of [-1, 1]) box(g, 0.06, 0.1, 1.1, 0xffffff, s * 0.78, 0.1, -0.55, { r: 0.02 });
  return g;
}
// a flashlight, pointing down its holder's arm (-y); with a light cone; spot = a real light too
function flashlight(spot = false, beamLen = 16) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.1, 12), mat(0x1a1a22, { roughness: 0.4 })); g.add(body);
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.24, 0.45, 14), mat(0xffd34d, { roughness: 0.4 })); head.position.y = -0.72; g.add(head);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.33, 16), new THREE.MeshBasicMaterial({ color: 0xfff6d0, toneMapped: false })); lens.position.y = -0.95; lens.rotation.x = Math.PI / 2; g.add(lens);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 3.4, beamLen, 24, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xfff2c0, transparent: true, opacity: 0.06, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false }));
  beam.position.y = -0.95 - beamLen / 2; g.add(beam); g.beam = beam;
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xfff0c0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.9 }));
  glow.position.y = -1.0; glow.scale.set(1.3, 1.3, 1); g.add(glow);
  if (spot) {
    const L = new THREE.SpotLight(0xfff0d0, 120, 60, 0.42, 0.5, 1.4); L.position.y = -1.0; g.add(L);
    const tg = new THREE.Object3D(); tg.position.y = -20; g.add(tg); L.target = tg; g.light = L;
  }
  return g;
}
// the barber's cape: a striped cone from the neck down over the lap
function cape() {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ map: stripeTex('#ffffff', '#9fd0f0', 10), roughness: 0.8, side: THREE.DoubleSide });
  const c = new THREE.Mesh(new THREE.ConeGeometry(1.75, 2.7, 24, 1, true), m); c.position.y = -0.15; g.add(c);
  const n = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.1, 6, 20), mat(0xffffff)); n.rotation.x = Math.PI / 2; n.position.y = 1.15; g.add(n);
  return g;
}
function scissors() {
  const g = new THREE.Group();
  for (const s of [-1, 1]) { const b = box(g, 0.08, 1.0, 0.05, 0xc8ccd2, 0, 0.2, 0, { r: 0.02, matOpts: { metalness: 0.8, roughness: 0.2 } }); b.rotation.z = s * 0.3; g.add(b);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.05, 6, 12), mat(0xe0453a)); ring.position.set(s * 0.2, -0.4, 0); g.add(ring); }
  return g;
}
function spider() {
  const g = new THREE.Group();
  const bm = mat(0x1a1a1f, { roughness: 0.5 });
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), bm); b.position.y = 0.1; g.add(b);
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), bm); h.position.set(0, -0.32, 0.12); g.add(h);
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), mat(0xffffff)); e.position.set(s * 0.12, -0.3, 0.36); g.add(e);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 5), mat(0x000000)); p.position.set(s * 0.12, -0.32, 0.45); g.add(p);
  }
  g.legs = [];
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) {
    const L = new THREE.Group(); L.position.set(s * 0.25, 0.0, -0.2 + k * 0.15); g.add(L);
    box(L, 0.7, 0.07, 0.07, 0x1a1a1f, s * 0.35, 0, 0, { r: 0.02 }); const f = box(L, 0.07, 0.55, 0.07, 0x1a1a1f, s * 0.68, -0.25, 0, { r: 0.02 }); void f;
    L.rotation.y = s * (-0.6 + k * 0.4); g.legs.push({ L, s, k });
  }
  const th = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1, 4), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 }));
  th.visible = false; g.thread = th;
  return g;
}
function stool(p, x, z, top = 2.6, color = 0xe0453a) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const s = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.35, 20), mat(color, { roughness: 0.5 })); s.position.y = top - 0.17; s.castShadow = true; g.add(s);
  for (const a of [0.6, 2.7, 4.8]) { const l = box(g, 0.16, top, 0.16, 0x3a3a44, Math.cos(a) * 0.6, top / 2 - 0.1, Math.sin(a) * 0.6, { r: 0.03 }); l.rotation.set(Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12); }
  return g;
}
function tripodCam(p, x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  for (const a of [0, 2.1, 4.2]) { const l = box(g, 0.12, 5.4, 0.12, 0x2a2a30, Math.sin(a) * 0.8, 2.6, Math.cos(a) * 0.8, { r: 0.03 }); l.rotation.set(Math.cos(a) * 0.17, 0, -Math.sin(a) * 0.17); }
  box(g, 1.8, 1.2, 1.0, 0x1a1a22, 0, 5.6, 0, { r: 0.1 });
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.9, 16), mat(0x2a2a30, { roughness: 0.3 })); lens.rotation.x = Math.PI / 2; lens.position.set(0, 5.6, 0.85); g.add(lens);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(0.34, 16), mat(0x5a8ad0, { roughness: 0.05, metalness: 0.6 })); gl.position.set(0, 5.6, 1.31); g.add(gl);
  const fm = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0 });
  box(g, 1.0, 0.5, 0.5, 0, 0, 6.5, 0.1, { r: 0.06, material: fm });
  return { g, fm };
}
function umbrellaLight(p, x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  box(g, 0.14, 8.4, 0.14, 0x2a2a30, 0, 4.2, 0, { r: 0.03 });
  for (const a of [0, 2.1, 4.2]) { const l = box(g, 0.1, 1.8, 0.1, 0x2a2a30, Math.sin(a) * 0.5, 0.8, Math.cos(a) * 0.5, { r: 0.03 }); l.rotation.set(Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5); }
  const u = new THREE.Mesh(new THREE.SphereGeometry(2.6, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2.4), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.4, side: THREE.DoubleSide }));
  u.rotation.x = -Math.PI / 2 - 0.3; u.position.set(0, 8.4, -0.4); g.add(u);
  return g;
}

// ---------- the cast (shared) ----------
function castAll(scene, S, list) {
  cast(scene, S, list);
  S.ghost = (c, k, parts = null) => { c.ghost(k, parts); return c; };
}

// ======================= THE TOWN (a sunny day) =======================
function hauntedHouse(p, S) {
  const [hx, hz] = FAIR;
  const g = new THREE.Group(); g.position.set(hx, 0, hz); p.add(g);
  const wall = new THREE.MeshStandardMaterial({ color: 0x5a4a6a, map: K.sidingTex(), roughness: 0.9 });
  const add = (w, h, d, x, y, z, m = wall) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; g.add(b); return b; };
  add(26, 17, 16, 0, 8.5, -8);
  add(9, 12, 9, 8, 22, -9).rotation.y = 0.06;
  const roofM = mat(0x2a1a3a, { roughness: 0.9 });
  for (const s of [-1, 1]) { const r = add(16, 0.8, 18, s * 6.6, 20.2, -8, roofM); r.rotation.z = -s * 0.62; r.rotation.y = s * 0.03; }
  const cone = new THREE.Mesh(new THREE.ConeGeometry(7.4, 9, 4), roofM); cone.position.set(8, 32.5, -9); cone.rotation.y = Math.PI / 4 + 0.08; cone.rotation.z = 0.08; cone.castShadow = true; g.add(cone);
  const glowM = new THREE.MeshStandardMaterial({ color: 0x9cff6a, emissive: 0x7aff4a, emissiveIntensity: 1.1 });
  for (const [x, y, w, h] of [[-8, 6, 4, 4.6], [8, 6, 4, 4.6], [-8, 13, 3.6, 3.6], [8, 22.5, 3.4, 4]]) {
    add(w, h, 0.3, x, y, 0.05, glowM);
    add(w + 0.6, 0.4, 0.5, x, y + h / 2, 0.1, mat(0x1a1020)); add(w + 0.6, 0.4, 0.5, x, y - h / 2, 0.1, mat(0x1a1020));
    add(0.3, h, 0.5, x, y, 0.15, mat(0x1a1020)); add(w, 0.3, 0.5, x, y, 0.15, mat(0x1a1020));
  }
  for (const [x, y, rz] of [[-8, 13, 0.5], [-8, 13, -0.4]]) add(4.4, 0.5, 0.3, x, y, 0.35, mat(0x7a5236)).rotation.z = rz;   // boarded up
  add(6, 9.2, 0.4, 0, 4.6, 0.02, mat(0x0a050c));                    // the dark doorway
  add(7.2, 0.6, 0.8, 0, 9.4, 0.25, mat(0x1a1020));
  for (const s of [-1, 1]) add(0.6, 9.2, 0.8, s * 3.3, 4.6, 0.25, mat(0x1a1020));
  S.hdoor = new THREE.Group(); S.hdoor.position.set(hx - 2.9, 0, hz + 0.35); p.add(S.hdoor);
  box(S.hdoor, 5.8, 9.0, 0.35, 0x6a1a1a, 2.9, 4.5, 0, { r: 0.04 });
  box(S.hdoor, 0.4, 0.4, 0.3, 0xc8a040, 5.2, 4.4, 0.25, { r: 0.1, matOpts: { metalness: 0.7, roughness: 0.3 } });
  K.signBoard(g, 'HAUNTED HOUSE', 0, 14.2, 0.4, 15, 3.2, { bg: '#1a0a24', fg: '#9cff6a', border: '#9cff6a' });
  // the front yard: tombstones, pumpkins, a black iron fence
  for (const [x, z, s] of [[-11, 5, 1], [-7.5, 8, 0.8], [9, 6, 1.1], [12.5, 9, 0.8]]) {
    box(g, 2.2 * s, 3 * s, 0.6, 0x8a8a96, x, 1.5 * s, z, { r: 0.5 * s });
  }
  for (const [x, z] of [[-5, 3.4], [5, 3.6], [-14, 10], [14, 3]]) {
    const pk = new THREE.Mesh(new THREE.SphereGeometry(0.9, 14, 10), mat(0xf28c28, { roughness: 0.6 })); pk.scale.set(1.15, 0.85, 1.15); pk.position.set(x, 0.75, z); pk.castShadow = true; g.add(pk);
    box(g, 0.2, 0.5, 0.2, 0x3a7a2a, x, 1.6, z, { r: 0.05 });
  }
  for (let x = -16; x <= 16; x += 1.2) if (Math.abs(x) > 3.2) box(g, 0.2, 3.2, 0.2, 0x1a1a22, x, 1.6, 12, { r: 0.03 });
  for (const y of [1.0, 2.8]) for (const s of [-1, 1]) box(g, 13, 0.16, 0.16, 0x1a1a22, s * 9.6, y, 12, { r: 0.03 });
  // bats
  S.bats = [];
  for (let k = 0; k < 5; k++) {
    const b = new THREE.Group(); b.position.set(-10 + k * 5, 26 + (k % 2) * 4, -4); g.add(b);
    const bm = mat(0x1a1020);
    const bd = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 6), bm); b.add(bd);
    for (const s of [-1, 1]) { const wg = new THREE.Group(); b.add(wg); const w = box(wg, 1.4, 0.08, 0.7, 0x1a1020, s * 0.75, 0, 0, { r: 0.02 }); void w; wg.userData.s = s; b.userData.wings = (b.userData.wings || []).concat(wg); }
    S.bats.push(b);
  }
}
function slide(p) {
  const [sx, sz] = SLIDE;
  const g = new THREE.Group(); g.position.set(sx, 0, sz); p.add(g);
  for (const [x, z] of [[-1.8, -1.8], [1.8, -1.8], [-1.8, 1.8], [1.8, 1.8]]) box(g, 0.4, DECK_Y + 4, 0.4, 0x2f8fd6, x, (DECK_Y + 4) / 2, z, { r: 0.08 });
  box(g, 4.2, 0.4, 4.2, 0xffd34d, 0, DECK_Y - 0.2, 0, { r: 0.06 });
  const roof = new THREE.Mesh(new THREE.ConeGeometry(3.6, 2.6, 4), mat(0xe0453a)); roof.position.y = DECK_Y + 5.2; roof.rotation.y = Math.PI / 4; roof.castShadow = true; g.add(roof);
  for (const s of [-1, 1]) box(g, 4.2, 0.25, 0.25, 0x2f8fd6, 0, DECK_Y + 1.6, s * 1.9, { r: 0.05 });
  // the ladder on the -x side
  for (const z of [-0.9, 0.9]) { const r = box(g, 0.25, DECK_Y + 1.2, 0.25, 0x3ecf8e, -3.2, (DECK_Y + 1.2) / 2 - 0.3, z, { r: 0.05 }); r.rotation.z = -0.18; }
  for (let k = 1; k < 7; k++) box(g, 0.2, 0.2, 2.0, 0x3ecf8e, -3.2 - 0.18 * (DECK_Y * k / 7) + 0.6, DECK_Y * k / 7, 0, { r: 0.05 });
  // the chute: down toward +x
  const L = 13, ang = Math.atan2(DECK_Y - 0.6, L - 1.5);
  const ch = new THREE.Group(); ch.position.set(2.0, DECK_Y - 0.3, 0); ch.rotation.z = -ang; g.add(ch);
  const len = Math.hypot(L - 1.5, DECK_Y - 0.6);
  box(ch, len, 0.25, 2.4, 0xffd34d, len / 2, 0, 0, { r: 0.08 });
  for (const s of [-1, 1]) box(ch, len, 0.8, 0.25, 0xffa020, len / 2, 0.4, s * 1.2, { r: 0.08 });
  box(g, 2.5, 0.25, 2.4, 0xffd34d, 2.0 + L - 1.2, 0.5, 0, { r: 0.06 });
  // sand under it all
  const sand = new THREE.Mesh(new THREE.CircleGeometry(14, 32), mat(0xf0d8a0, { roughness: 1 })); sand.rotation.x = -Math.PI / 2; sand.position.set(4, 0.03, 0); sand.receiveShadow = true; g.add(sand);
  return { ang, len, x0: sx + 2.0, y0: DECK_Y - 0.3 };
}
export function makeTown() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { shadow: 60 }));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ map: K.grassTex(), roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  K.mountains(scene, { r0: 1000, r1: 1250, n: 30 });
  K.roadX(scene, -420, 420, 0, { w: 14, walk: 5 });
  // north side: cottages, our house, the bakery
  for (const [x, sd, rf, dr, seed] of [[-130, 0xffc8d8, 0xb5473a, 0x8e44ad, 8], [-74, 0xc8f0d0, 0x3a7a5a, 0xe0453a, 24], [-46, 0xfff1c4, 0xb5473a, 0x2f8fd6, 3],
    [56, 0xe8d8f8, 0x6a4a9a, 0xffd34d, 21], [84, 0xffe0b8, 0x8a4a2a, 0x2f8fd6, 17], [112, 0xd8f0e8, 0x3a7a5a, 0xe0453a, 29]])
    K.cottage(scene, { x, z: -22, siding: sd, roof: rf, door: dr, shutter: 0xffffff, seed, porch: true });
  S.ours = K.cottage(scene, { x: OURS[0], z: OURS[1], siding: 0xa8d8f0, roof: 0x3a5a8a, door: 0xffd34d, shutter: 0xffffff, seed: 13, porch: true });
  K.shop(scene, { x: BAKERY[0], z: BAKERY[1], W: 18, H: 14, D: 14, wall: 0xffe8d0, sign: 'BAKERY', signBg: '#e0453a', signFg: '#ffffff', awning: [0xff9cc0, 0xffffff] });
  K.shop(scene, { x: BAKERY[0] + 17, z: BAKERY[1], W: 15, H: 13, D: 14, wall: 0xd8ecff, sign: 'BOOKS', signBg: '#2f5d8a', signFg: '#ffffff', awning: [0x3ecf8e, 0xffffff] });
  for (let k = 0; k < 7; k++) { const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 0.9, 4, 8), mat(0xd99a50, { roughness: 0.7 })); l.rotation.z = Math.PI / 2; l.position.set(BAKERY[0] - 7 + k * 1.6, 2.3, BAKERY[1] - 0.6); scene.add(l); }
  box(scene, 12, 0.3, 1.4, 0xffffff, BAKERY[0] - 2, 1.9, BAKERY[1] - 0.6, { r: 0.05 });
  // south side: the park, the playground, cottages, the school
  K.bench(scene, BENCHP[0], BENCHP[1], Math.PI, 0x9a6a43);
  K.leafyTree(scene, BENCHP[0] - 1, BENCHP[1] + 8, 1.6, 3);
  for (const [x, z, s, k] of [[-62, 20, 1.2, 1], [-20, 22, 1.1, 2], [-84, 18, 1.0, 4], [-150, 16, 1.3, 5], [24, 16, 1.0, 6]]) K.leafyTree(scene, x, z, s, k);
  K.flowerBed(scene, BENCHP[0] + 6, BENCHP[1] + 2, 4, 2); K.flowerBed(scene, BENCHP[0] - 6, BENCHP[1] + 2, 4, 2);
  S.slide = slide(scene);
  for (const [x, sd, rf, dr, seed] of [[60, 0xfff1c4, 0x3a7a5a, 0xe0453a, 31], [92, 0xffd0e0, 0x8e44ad, 0xffffff, 5], [-6, 0xa8d8f0, 0xb5473a, 0xffd34d, 41], [-180, 0xc8f0d0, 0x6a4a9a, 0xe0453a, 37]])
    K.cottage(scene, { x, z: 30, ry: Math.PI, siding: sd, roof: rf, door: dr, shutter: 0xffffff, seed, porch: true });
  K.shop(scene, { x: SCHOOL[0], z: SCHOOL[1], ry: Math.PI, W: 36, H: 20, D: 18, wall: 0xe8a07a, sign: 'SCHOOL', signBg: '#2f5d8a', signFg: '#ffffff', awning: null });
  box(scene, 0.3, 22, 0.3, 0xd8d8d8, SCHOOL[0] - 22, 11, SCHOOL[1] - 6, { r: 0.05 });
  box(scene, 3.6, 2.2, 0.1, 0xe0453a, SCHOOL[0] - 20.2, 20.6, SCHOOL[1] - 6, { r: 0.02 });
  for (const x of [-150, -96, -60, -10, 40, 100, 160]) K.lampPost(scene, x, -8.8);
  for (const x of [-120, -76, -24, 30, 84, 130]) K.lampPost(scene, x, 8.8);
  K.hydrant(scene, 8, -8.6); K.mailbox(scene, OURS[0] + 4, -11.6, 0, 0x2f5d8a);
  K.car(scene, 140, -3.6, Math.PI / 2, 0xffd34d); K.car(scene, -170, 3.6, -Math.PI / 2, 0xe0453a);
  // the fair at the end of town: the haunted house, booths, a ferris wheel, bunting
  const fairG = new THREE.Mesh(new THREE.PlaneGeometry(90, 60), mat(0xe8d6a8, { roughness: 1 })); fairG.rotation.x = -Math.PI / 2; fairG.position.set(FAIR[0], 0.03, FAIR[1] + 22); fairG.receiveShadow = true; scene.add(fairG);
  hauntedHouse(scene, S);
  K.booth(scene, FAIR[0] - 30, FAIR[1] + 14, 0.5, { color: 0xe0453a, sign: 'GAMES' });
  K.booth(scene, FAIR[0] + 30, FAIR[1] + 12, -0.5, { color: 0x2f8fd6, sign: 'CANDY', signBg: '#ff9cc0', signFg: '#ffffff' });
  K.ferrisWheel(scene, FAIR[0] + 48, FAIR[1] - 50, 1.2);
  K.bunting(scene, [FAIR[0] - 34, 12, FAIR[1] + 30], [FAIR[0] + 34, 12, FAIR[1] + 30]);
  for (const [x, c] of [[-24, 0xe0453a], [-20, 0xffd34d], [22, 0x3ecf8e], [26, 0xff6f91]]) K.balloon(scene, FAIR[0] + x, 9, FAIR[1] + 20, c);
  const fr = rng(31);
  for (let k = 0; k < 200; k++) { const x = (fr() - 0.5) * 1000, z = (fr() - 0.5) * 900; if (z > -100 && z < 90 && x > -240 && x < 380) continue; K.leafyTree(scene, x, z, 0.9 + fr() * 0.7, Math.floor(fr() * 9)); }
  castAll(scene, S, [['theo', THEO], ['bench', BENCH], ...LINE.map((o, i) => ['l' + i, o]), ...RUN.map((o, i) => ['r' + i, o])]);
  S.line = LINE.map((_, i) => S['l' + i]); S.runners = RUN.map((_, i) => S['r' + i]);
  S.bag = S.onBack(S.theo, backpack(0x2f8fd6));
  S.paper = newspaper(); scene.add(S.paper); S.paper.visible = false;
  S.puppy = S.pet(new Pet(PUPPY));
  S.spider = spider(); scene.add(S.spider); scene.add(S.spider.thread);
  S.leaf = new THREE.Group(); scene.add(S.leaf);
  { const lm = new THREE.MeshStandardMaterial({ color: 0xf08a24, roughness: 0.7, side: THREE.DoubleSide }); const l = new THREE.Mesh(new THREE.CircleGeometry(0.5, 10), lm); l.scale.set(1, 0.6, 1); S.leaf.add(l); box(S.leaf, 0.05, 0.5, 0.05, 0x8a4a1a, 0, -0.45, 0, { r: 0.01 }); }
  S.spiderAt = (x, y, z, top, T, ry = 0) => {
    const sp = S.spider; sp.visible = true; sp.position.set(x, y, z); sp.rotation.set(0, ry, Math.sin(T * 2.2) * 0.12);
    for (const { L, s, k } of sp.legs) L.rotation.z = s * (0.15 * Math.sin(T * 14 + k * 1.3));
    const th = sp.thread; th.visible = true; th.position.set(x, (y + 0.4 + top) / 2, z); th.scale.set(1, Math.max(0.01, top - y - 0.4), 1);
  };
  fxInto(scene, S);
  S.reset = () => {
    S.hideCast(); S.fxClear();
    S.spider.visible = false; S.spider.thread.visible = false; S.leaf.visible = false; S.paper.visible = false;
    S.hdoor.rotation.y = 0;
  };
  S.reset();
  return S;
}

// ======================= ROOMS (the theater, the barber, our hallway, Theo's room, picture day, the school hallway) =======================
function theater(scene, S) {
  const [cx, cz] = THEATER, W = 44, D = 44, H = 20;
  const R = room4(scene, cx, cz, { W, D, H, wall: 0x4a1a2a, floor: '#5a1a2a' });
  const g = R.g, bz = R.bz;
  // the screen
  S.screenM = new THREE.MeshBasicMaterial({ map: monsterTex(false), toneMapped: false });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(32, 16), S.screenM); scr.position.set(0, 11.5, bz + 0.4); g.add(scr);
  box(g, 34, 0.8, 0.6, 0x1a0a10, 0, 3.1, bz + 0.5, { r: 0.05 });
  for (const s of [-1, 1]) box(g, 4, H, 1.2, 0x8a1a2a, s * 18.5, H / 2, bz + 0.9, { r: 0.3 });    // curtains
  S.screenLight = new THREE.PointLight(0x9a7aff, 40, 70, 1.2); S.screenLight.position.set(cx, 10, cz + bz + 8); scene.add(S.screenLight);
  // five rows of seats, each row a step up
  S.seats = [];
  for (let r = 0; r < 5; r++) {
    const z = -6 + r * 5.2, y = r * 0.9;
    if (r) box(g, W - 2, y, 5.2, 0x3a1020, 0, y / 2, z + 0.4, { r: 0.04 });
    for (let k = 0; k < 11; k++) {
      const x = -13 + k * 2.6;
      box(g, 2.2, 0.6, 2.0, 0xb81a2a, x, y + 1.6, z, { r: 0.15 });
      box(g, 2.2, 2.6, 0.5, 0xb81a2a, x, y + 2.8, z + 1.0, { r: 0.15 });
      box(g, 0.3, 1.2, 2.0, 0x2a0a10, x + 1.2, y + 1.6, z, { r: 0.05 });
      S.seats.push([cx + x, y + 1.9, cz + z]);
    }
  }
  // the audience: popcorn and 3D glasses, floating where the people would be
  S.buckets = []; S.specs = [];
  const r = rng(8);
  const HERO = 4 * 11 + 5;
  S.seats.forEach(([x, y, z], i) => {
    if (i === HERO) {
      const b = popcorn(); b.position.set(x + 0.9, y + 1.3, z - 0.6); scene.add(b); b.userData.p = [x + 0.9, y + 1.3, z - 0.6]; S.heroB = b; S.buckets.push(b);
      const s = glasses3d(); s.position.set(x, y + 3.9, z - 0.2); s.scale.setScalar(0.9); s.rotation.y = Math.PI; scene.add(s); s.userData.p = [x, y + 3.9, z - 0.2]; S.heroS = s; S.specs.push(s);
      return;
    }
    if (r() < 0.5) { const b = popcorn(); b.position.set(x, y + 1.3, z - 0.6); scene.add(b); S.buckets.push(b); b.userData.p = [x, y + 1.3, z - 0.6]; }
    if (r() < 0.45) { const s = glasses3d(); s.position.set(x, y + 3.9, z - 0.2); s.scale.setScalar(0.9); s.rotation.y = Math.PI; scene.add(s); S.specs.push(s); s.userData.p = [x, y + 3.9, z - 0.2]; }
  });
}
function barber(scene, S) {
  const [cx, cz] = BARB, W = 30, D = 24, H = 14;
  const R = room4(scene, cx, cz, { W, D, H, wall: 0xbfead8, floor: 'tile', floorColor: 0xffffff });
  const g = R.g, bz = R.bz;
  // the mirror and the counter
  const mir = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), new THREE.MeshStandardMaterial({ color: 0xcfe8f4, roughness: 0.05, metalness: 0.7 })); mir.position.set(0, 7.6, bz + 0.35); g.add(mir);
  box(g, 14.6, 6.6, 0.2, 0xffffff, 0, 7.6, bz + 0.3, { r: 0.05 });
  box(g, 16, 3.6, 2.4, 0x2f5d8a, 0, 1.8, bz + 1.5, { r: 0.08 }); box(g, 16.4, 0.3, 2.8, 0xffffff, 0, 3.7, bz + 1.6, { r: 0.05 });
  for (let k = 0; k < 6; k++) box(g, 0.4, 0.9 + (k % 3) * 0.3, 0.4, [0xe0453a, 0x3ecf8e, 0xffd34d, 0x2f8fd6][k % 4], -6 + k * 2.2, 4.3, bz + 1.6, { r: 0.12 });
  // the barber pole
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 5, 18), new THREE.MeshStandardMaterial({ map: stripeTex('#e0302a', '#ffffff', 4, true), roughness: 0.3 }));
  pole.position.set(cx + 12.6, 7, cz + bz + 1); scene.add(pole); S.pole = pole;
  // the chair (faces +z)
  const ch = new THREE.Group(); ch.position.set(cx, 0, cz - 4); scene.add(ch);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.6, 0.4, 20), mat(0xc8ccd2, { metalness: 0.7, roughness: 0.25 })); base.position.y = 0.2; ch.add(base);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 1.8, 12), mat(0xc8ccd2, { metalness: 0.7, roughness: 0.25 })); post.position.y = 1.2; ch.add(post);
  box(ch, 3.2, 0.8, 3.0, 0xc0303a, 0, 2.4, 0, { r: 0.25 });
  box(ch, 3.2, 4.2, 0.7, 0xc0303a, 0, 4.6, -1.4, { r: 0.25 });
  for (const s of [-1, 1]) box(ch, 0.5, 0.5, 2.6, 0xc0303a, s * 1.75, 3.4, 0, { r: 0.2 });
  box(ch, 2.4, 0.2, 1.0, 0xc8ccd2, 0, 1.0, 2.0, { r: 0.05, matOpts: { metalness: 0.6 } });
  K.frame(g, -11, 9, bz + 0.4, 3.2, 2.4, 0x8a5a3a, '#ffd34d');
  // hair on the floor
  const r = rng(5); for (let k = 0; k < 14; k++) { const h = box(scene, 0.5, 0.05, 0.12, 0x5a3418, cx + (r() - 0.5) * 5, 0.05, cz - 3 + (r() - 0.5) * 4, { r: 0.02, cast: false }); h.rotation.y = r() * 3; }
}
function hallway(scene, S) {
  const [cx, cz] = HALLR, W = 26, D = 14, H = 14;
  const R = room4(scene, cx, cz, { W, D, H, wall: 0xd8e4f4, floor: 'wood' });
  const g = R.g, bz = R.bz;
  K.frame(g, -6, 8.5, bz + 0.4, 3.0, 2.2, 0x8a5a3a, '#ff9cc0'); K.frame(g, 5, 8.5, bz + 0.4, 3.0, 2.2, 0x8a5a3a, '#7fc6f0');
  for (const x of [-10.5, 0, 10.5]) { box(g, 4.2, 9.4, 0.3, 0xffffff, x, 4.7, bz + 0.35, { r: 0.04 }); box(g, 3.6, 9.0, 0.3, 0xc89a6a, x, 4.5, bz + 0.45, { r: 0.04 }); }
  box(g, 0.6, 0.9, 0.12, 0xffffff, -7.6, 5.4, bz + 0.4, { r: 0.04 });
  S.hallSwitch = box(g, 0.16, 0.4, 0.14, 0xf0f0f0, -7.6, 5.4, bz + 0.5, { r: 0.03 });
  S.hallLight = new THREE.PointLight(0xffe2b0, 30, 30, 1.4); S.hallLight.position.set(cx, 12, cz); scene.add(S.hallLight);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(1.0, 16, 10), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffe2b0, emissiveIntensity: 1.2 })); lamp.position.set(cx, 13.4, cz); scene.add(lamp); S.hallBulb = lamp;
  K.rug(scene, cx, cz, 16, 5, 0x5fb8e8);
}
function bedroom(scene, S) {
  const [cx, cz] = BED, W = 32, D = 26, H = 14;
  const R = room4(scene, cx, cz, { W, D, H, wall: 0xd8f0d0, floor: 'wood', win: [4, 8.2, 7, 5.6] });
  S.bedRoom = R;
  const g = R.g, bz = R.bz;
  // the bed along the left wall
  box(g, 6.6, 1.6, 11, 0x8a5a3a, -12.2, 0.8, -5.5, { r: 0.1 });
  box(g, 6.2, 1.0, 10.6, 0xffffff, -12.2, 2.1, -5.5, { r: 0.3 });
  box(g, 6.3, 0.5, 7.4, 0x2f8fd6, -12.2, 2.75, -3.8, { r: 0.2 });
  box(g, 4.0, 0.9, 2.0, 0xffffff, -12.2, 3.0, -9.6, { r: 0.4 });
  box(g, 6.6, 4.4, 0.6, 0x8a5a3a, -12.2, 2.2, -11.2, { r: 0.1 });
  // a dog bed, a toy shelf, a lamp, posters (rockets and dinosaurs)
  const db = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.8, 10, 24), mat(0xc0303a, { roughness: 0.9 })); db.rotation.x = Math.PI / 2; db.position.set(cx + 6, 0.7, cz + 4); scene.add(db);
  const dbm = new THREE.Mesh(new THREE.CircleGeometry(2.2, 24), mat(0xffd34d, { roughness: 1 })); dbm.rotation.x = -Math.PI / 2; dbm.position.set(cx + 6, 0.35, cz + 4); scene.add(dbm);
  K.shelf(g, 11, 6.5, bz + 0.9, 7, 7, 4); K.shelf(g, 11, 9.5, bz + 0.9, 7, 6, 9);
  K.frame(g, -4, 8.6, bz + 0.4, 3.2, 4.0, 0x2f5d8a, '#ffd34d');
  box(g, 1.6, 3.6, 1.6, 0xffffff, -8.0, 1.8, -10.2, { r: 0.1 });
  S.bedLamp = new THREE.PointLight(0xffc880, 0, 26, 1.4); S.bedLamp.position.set(cx - 8, 6, cz - 9); scene.add(S.bedLamp);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 1.1, 1.2, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0xffe0a0, emissive: 0xffb060, emissiveIntensity: 0, side: THREE.DoubleSide })); shade.position.set(cx - 8, 4.3, cz - 10.2); scene.add(shade); S.bedShade = shade;
  K.rug(scene, cx + 2, cz + 2, 12, 8, 0xe86a7a);
  // the window's lightning
  S.winFlash = new THREE.Mesh(new THREE.PlaneGeometry(7, 5.6), new THREE.MeshBasicMaterial({ color: 0xdfe8ff, transparent: true, opacity: 0, toneMapped: false }));
  S.winFlash.position.set(cx + 4, 8.2, cz + bz - 0.2); scene.add(S.winFlash);
}
function gym(scene, S) {
  const [cx, cz] = GYM, W = 40, D = 32, H = 16;
  const R = room4(scene, cx, cz, { W, D, H, wall: 0xf4e8c8, floor: 'wood' });
  const g = R.g, bz = R.bz;
  const bd = new THREE.Mesh(new THREE.PlaneGeometry(16, 13), new THREE.MeshStandardMaterial({ map: backdropTex(), roughness: 0.95 })); bd.position.set(0, 6.5, bz + 0.5); g.add(bd);
  box(g, 16.6, 0.5, 0.6, 0x2a2a30, 0, 13.2, bz + 0.6, { r: 0.1 });
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(16, 6), new THREE.MeshStandardMaterial({ map: backdropTex(), roughness: 0.95 })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0.03, bz + 3.4); g.add(fl);
  S.stool = stool(scene, cx, cz + bz + 5.5, 2.4, 0xe0453a);
  S.tcam = tripodCam(scene, cx, cz + 4, Math.PI);
  umbrellaLight(scene, cx - 7, cz - 4, 0.6); umbrellaLight(scene, cx + 7, cz - 4, -0.6);
  K.signBoard(g, 'PICTURE DAY', 0, 14.6, bz + 0.5, 12, 1.8, { bg: '#ffd34d', fg: '#c0303a' });
  for (const s of [-1, 1]) box(g, 0.5, 6, 3, 0xe0453a, s * (W / 2 - 0.6), 9, -2, { r: 0.05 });
  S.flashL = new THREE.PointLight(0xffffff, 0, 60, 1.2); S.flashL.position.set(cx, 7, cz + 4); scene.add(S.flashL);
}
function schoolHall(scene, S) {
  const [cx, cz] = SHALL, W = 50, D = 18, H = 14;
  const R = room4(scene, cx, cz, { W, D, H, wall: 0xf4f0e0, floor: 'tile', floorColor: 0xf4f4ee });
  const g = R.g, bz = R.bz;
  const cols = [0x2f8fd6, 0x2f8fd6, 0xe0453a, 0x2f8fd6, 0x3ecf8e];
  S.lockers = [];
  for (let k = 0; k < 18; k++) {
    const x = -22 + k * 2.6;
    const c = cols[k % 5];
    box(g, 2.5, 8.6, 1.6, c, x, 4.3, bz + 1.1, { r: 0.05 });
    for (let v = 0; v < 3; v++) box(g, 1.2, 0.1, 0.05, 0x1a2a3a, x, 7.2 + v * 0.3, bz + 1.93, { r: 0.01, cast: false });
    box(g, 0.2, 0.6, 0.1, 0xc8ccd2, x + 0.8, 4.4, bz + 1.95, { r: 0.03 });
  }
  // the door the bully hides behind (an open locker, x = -22 + 8 * 2.6)
  const ldx = cx - 22 + 8 * 2.6;
  S.lockerDoor = new THREE.Group(); S.lockerDoor.position.set(ldx - 1.25, 0, cz + bz + 1.95); scene.add(S.lockerDoor);
  box(S.lockerDoor, 2.5, 8.4, 0.2, 0x2f8fd6, 1.25, 4.3, 0, { r: 0.04 });
  K.signBoard(g, 'GO TIGERS!', 14, 11.4, bz + 0.4, 9, 2.0, { bg: '#ffd34d', fg: '#c0303a' });
  box(g, 7, 4.5, 0.3, 0xc89a6a, -14, 11.0, bz + 0.4, { r: 0.04 });
  for (let k = 0; k < 6; k++) box(g, 1.4, 1.2, 0.1, [0xffffff, 0xff9cc0, 0xffd34d][k % 3], -16.5 + (k % 3) * 2.2, 10.4 + Math.floor(k / 3) * 1.6, bz + 0.6, { r: 0.02 });
}
export function makeRooms() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.background = new THREE.Color(0xbfe4ff);
  S.hemi = new THREE.HemisphereLight(0xfff4e0, 0x8a6a4a, 1.2); scene.add(S.hemi);
  S.sun = new THREE.DirectionalLight(0xfff0d6, 1.6); S.sun.castShadow = true; S.sun.shadow.mapSize.set(2048, 2048);
  Object.assign(S.sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 100 }); scene.add(S.sun); scene.add(S.sun.target);
  S.fill = new THREE.PointLight(0xffe8c8, 34, 40, 1.4); scene.add(S.fill);
  S.light = (x, z, k = 1) => { S.sun.position.set(x + 14, 28, z + 24); S.sun.target.position.set(x, 0, z); S.fill.position.set(x, 11, z + 6); S.hemi.intensity = 1.2 * k; S.sun.intensity = 1.6 * k; S.fill.intensity = 34 * k; };
  theater(scene, S); barber(scene, S); hallway(scene, S); bedroom(scene, S); gym(scene, S); schoolHall(scene, S);
  castAll(scene, S, [['theo', THEO], ['theoPJ', THEO_PJ], ['barber', BARBER], ['photog', PHOTOG], ['bully', BULLY], ...KIDS.map((o, i) => ['k' + i, o])]);
  S.kids = KIDS.map((_, i) => S['k' + i]);
  S.bag = S.onBack(S.theo, backpack(0x2f8fd6));
  S.cape = S.onBack(S.theo, cape(), [0, 1.0, 0.1]);
  S.snips = S.hold(S.barber, scissors(), 'R', [0, -2.2, 0.35], [-1.0, 0, 0]);
  S.biscuit = S.pet(new Pet(BISCUIT));
  fxInto(scene, S);
  S.photo = photoFx(scene);
  S.screen = (roar) => { const t = monsterTex(roar); if (S.screenM.map !== t) { S.screenM.map = t; S.screenM.needsUpdate = true; } };
  S.bedNight = (k, flash = 0) => {
    S.bedRoom.night(k); S.bedLamp.intensity = 14 * k; S.bedShade.material.emissiveIntensity = 0.9 * k;
    S.winFlash.material.opacity = flash * 0.95;
  };
  S.reset = () => {
    S.hideCast(); S.fxClear();
    S.screen(false); S.bedNight(0); S.hallLight.intensity = 30; S.hallBulb.material.emissiveIntensity = 1.2;
    S.flashL.intensity = 0; S.tcam.fm.emissiveIntensity = 0; S.lockerDoor.rotation.y = 0;
    for (const b of S.buckets) { b.position.set(...b.userData.p); b.rotation.set(0, 0, 0); }
    for (const s of S.specs) { s.position.set(...s.userData.p); s.rotation.set(0, Math.PI, 0); }
    scene.background.setHex(0xbfe4ff);
  };
  S.reset();
  return S;
}

// ======================= THE STORM (our house, the yard, the woods, the creek and the old bridge) =======================
function pineWoods(p, spots, seed = 3) {
  const r = rng(seed);
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.5, 0.8, 6, 6), mat(0x4a3424, { roughness: 1, flatShading: true }), spots.length);
  const cones = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 7), new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true }), spots.length * 3);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(), c = new THREE.Color();
  const greens = [0x1f4a2e, 0x24553a, 0x1a3f2a, 0x2a5a3a];
  spots.forEach(([x, z, s], i) => {
    M.compose(v.set(x, 3 * s, z), q.identity(), sc.set(s, s, s)); trunks.setMatrixAt(i, M);
    [[6.5, 7, 7], [5, 6, 11], [3.4, 5, 14.6]].forEach(([rad, h, y], k) => {
      M.compose(v.set(x, y * s, z), q.setFromEuler(e.set(0, r() * 3, 0)), sc.set(rad * s, h * s, rad * s)); cones.setMatrixAt(i * 3 + k, M);
      cones.setColorAt(i * 3 + k, c.setHex(greens[Math.floor(r() * greens.length)]));
    });
  });
  trunks.castShadow = cones.castShadow = true; trunks.receiveShadow = cones.receiveShadow = true;
  p.add(trunks); p.add(cones);
}
export function makeStorm() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  S.sky = skyDome(scene, 0x060914, 0x1c2234); S.sky.scale.setScalar(3.5);
  scene.fog = new THREE.Fog(0x0c1018, 50, 320);
  stars(scene, 500, 9); S.starsOn = false;
  S.hemi = new THREE.HemisphereLight(0x7a8ac0, 0x1a1f2a, 0.95); scene.add(S.hemi);
  S.sun = new THREE.DirectionalLight(0x9ab0e8, 0.9); S.sun.castShadow = true; S.sun.shadow.mapSize.set(2048, 2048);
  Object.assign(S.sun.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, near: 1, far: 400 }); scene.add(S.sun); scene.add(S.sun.target);
  S.light = (x, z) => { S.sun.position.set(x - 60, 120, z - 50); S.sun.target.position.set(x, 0, z); };
  S.bolt = new THREE.DirectionalLight(0xdfe8ff, 0); S.bolt.position.set(40, 200, 200); scene.add(S.bolt);
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xfff4d0, transparent: true, depthWrite: false, fog: false, toneMapped: false })); moon.position.set(-120, 260, 700); moon.scale.set(170, 170, 1); scene.add(moon);
  const mdisk = new THREE.Mesh(new THREE.CircleGeometry(32, 40), new THREE.MeshBasicMaterial({ color: 0xfff6dc, fog: false, toneMapped: false, transparent: true })); mdisk.position.set(-120, 260, 702); mdisk.lookAt(0, 0, 0); scene.add(mdisk);
  S.moon = [moon, mdisk];
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshStandardMaterial({ map: K.grassTex(), color: 0x4a6a4a, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  // our house, lights on
  S.ours = K.cottage(scene, { x: HOUSE[0], z: HOUSE[1], siding: 0xa8d8f0, roof: 0x3a5a8a, door: 0xffd34d, shutter: 0xffffff, seed: 13, porch: true });
  S.ours.winMat.emissive.setHex(0xffc46a); S.ours.winMat.emissiveIntensity = 1.0; S.ours.lampMat.emissiveIntensity = 1.4;
  S.porchL = new THREE.PointLight(0xffc070, 26, 24, 1.4); S.porchL.position.set(HOUSE[0] + 2.7, 7.4, HOUSE[1] + 2); scene.add(S.porchL);
  S.doorGlow = new THREE.PointLight(0xffd8a0, 0, 20, 1.4); S.doorGlow.position.set(HOUSE[0], 4, HOUSE[1] - 1); scene.add(S.doorGlow);
  for (const [x, sd, rf, seed] of [[-34, 0xffc8d8, 0xb5473a, 8], [34, 0xc8f0d0, 0x3a7a5a, 24]]) { const c = K.cottage(scene, { x, z: HOUSE[1] - 6, siding: sd, roof: rf, door: 0xe0453a, shutter: 0xffffff, seed, porch: true }); c.winMat.emissive.setHex(0xffc46a); c.winMat.emissiveIntensity = 1.2; }
  // the yard: a dirt path from the gate to the woods, and on through them (the trail)
  const pathM = mat(0x5a4a3a, { roughness: 1 });
  for (let z = 10; z < CREEK + 60; z += 3) { const p = new THREE.Mesh(new THREE.CircleGeometry(2.6, 12), pathM); p.rotation.x = -Math.PI / 2; p.position.set(trailX(z), 0.04, z); p.receiveShadow = true; scene.add(p); }
  // the woods
  const r = rng(77), spots = [];
  for (let k = 0; k < 520; k++) {
    const z = WOODS0 + 4 + r() * 330, x = (r() - 0.5) * 240, s = 0.9 + r() * 0.8;
    if (Math.abs(x - trailX(z)) < 7.5 + s * 2) continue;
    if (Math.abs(z - CREEK) < 13 && Math.abs(x) < 40) continue;
    spots.push([x, z, s]);
  }
  pineWoods(scene, spots);
  S.trees = spots;
  // the creek, and the old footbridge across it
  const water = new THREE.Mesh(new THREE.PlaneGeometry(400, 9), new THREE.MeshStandardMaterial({ color: 0x1a3048, roughness: 0.15, metalness: 0.3 })); water.rotation.x = -Math.PI / 2; water.position.set(0, 0.06, CREEK); scene.add(water);
  for (const s of [-1, 1]) { const bank = new THREE.Mesh(new THREE.PlaneGeometry(400, 2.4), mat(0x3a3024, { roughness: 1 })); bank.rotation.x = -Math.PI / 2; bank.position.set(0, 0.05, CREEK + s * 5.6); scene.add(bank); }
  const bx = trailX(CREEK), wood = new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0x8a6a4a, roughness: 0.9 });
  const bridge = new THREE.Group(); bridge.position.set(bx, 0, CREEK); scene.add(bridge);
  for (let k = 0; k < 9; k++) { const z = -8 + k * 2.0; const y = BRIDGE_Y + Math.sin((k / 8) * Math.PI) * 0.8; box(bridge, 6, 0.35, 1.8, 0, 0, y, z, { r: 0.04, material: wood }).rotation.z = (k % 2 ? 0.02 : -0.02); }
  for (const s of [-1, 1]) {
    for (const z of [-7.5, -2.5, 2.5, 7.5]) box(bridge, 0.5, BRIDGE_Y + 3.2, 0.5, 0, s * 2.9, (BRIDGE_Y + 3.2) / 2, z, { r: 0.05, material: wood });
    box(bridge, 0.3, 0.3, 17, 0, s * 2.9, BRIDGE_Y + 2.6, 0, { r: 0.04, material: wood });
  }
  for (const z of [-5.6, 5.6]) box(bridge, 6.4, 0.6, 0.6, 0, 0, BRIDGE_Y - 0.4, z, { r: 0.05, material: wood });
  // rocks along the creek
  for (let k = 0; k < 26; k++) { const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(0.6 + r() * 0.9), mat(0x6a6a72, { roughness: 1, flatShading: true })); rk.position.set((r() - 0.5) * 60, 0.3, CREEK + (r() < 0.5 ? -1 : 1) * (4.5 + r() * 2)); scene.add(rk); }
  // the owl (two glowing eyes in a tree)
  S.owl = new THREE.Sprite(new THREE.SpriteMaterial({ map: owlTex(), transparent: true, depthWrite: false, toneMapped: false })); S.owl.scale.set(2.4, 1.2, 1); S.owl.visible = false; scene.add(S.owl);
  // the cast
  castAll(scene, S, [['theoR', THEO_RAIN], ['theoPJ', THEO_PJ], ['dad', DAD], ['mom', MOM], ...PARTY.map((o, i) => ['p' + i, o])]);
  S.party = PARTY.map((_, i) => S['p' + i]);
  S.torch = S.hold(S.theoR, flashlight(true, 18), 'R', [0, -2.2, 0.3], [0, 0, 0]);
  S.dadTorch = S.hold(S.dad, flashlight(true, 18), 'R', [0, -2.2, 0.3], [0, 0, 0]);
  S.torches = S.party.map((c) => S.hold(c, flashlight(false, 16), 'R', [0, -2.2, 0.3], [0, 0, 0]));
  S.biscuit = S.pet(new Pet(BISCUIT));
  fxInto(scene, S);
  S.rain = rainFx(scene);
  S.bounce = new THREE.PointLight(0xffe8c8, 0, 9, 1.6); scene.add(S.bounce);   // the flashlight's light, bouncing back onto his face
  S.boltS = new THREE.Sprite(new THREE.SpriteMaterial({ map: boltTex(), transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: THREE.AdditiveBlending })); S.boltS.visible = false; scene.add(S.boltS);
  // lightning: k = 0..1 (the flash); at = where the bolt shows (in the sky)
  S.flash = (k, at = null, size = 60) => {
    S.bolt.intensity = 2.6 * k; S.hemi.intensity = 0.95 + 0.7 * k;
    if (at && k > 0.05) { S.boltS.visible = true; S.boltS.position.set(...at); S.boltS.scale.set(size * 0.5, size, 1); S.boltS.material.opacity = Math.min(1, k * 1.4); }
    else S.boltS.visible = false;
  };
  S.clear = (k) => { for (const m of S.moon) { m.material.opacity = k; m.visible = k > 0.01; } scene.fog.far = lerp(320, 600, k); S.hemi.intensity += 0.55 * k; S.sun.intensity = 0.9 + 0.5 * k; };
  S.reset = () => {
    S.hideCast(); S.fxClear();
    S.flash(0); S.clear(0); S.rain.hide(); S.owl.visible = false; S.doorGlow.intensity = 0; S.bounce.intensity = 0;
    S.ours.door.rotation.y = 0;
  };
  S.reset();
  return S;
}
