// Sets for "In This Town - The Shadow Dance" (Part 32). Your shadow does whatever you secretly want to do.
// A shadow is a flat clone of its person: the same blocky body, posed on its own and pressed flat onto a wall (a curtain,
// the lockers, the back of the fridge). It is drawn so it darkens what it lies on (a multiply, once per pixel: a depth-only
// twin of every piece goes first, then the colour pass where the depth matches), so a wall keeps its colour and texture.
// Walls that carry shadows don't receive the sun's shadow map; people still cast real shadows on the floor, which run to
// the foot of the wall where their wall shadow starts.
// 'town':   a sunny street with a long cream garden wall (the hook: a businessman whose shadow skateboards, a grandma whose
//           shadow breakdances, a crossing guard whose shadow plays air guitar on his STOP sign), and the mailman and a puppy.
// 'school': the classroom (Mrs. Pratt's chalkboard on the front wall; my desk in the back corner, by the back wall), the
//           lunch line, and the hallway (lockers, the bulletin board with the TALENT SHOW sign-up sheet).
// 'home':   our kitchen: Dad's salad, and the fridge (it opens; the light inside; Dad's shadow lives there).
// 'show':   the school auditorium on talent show night: the stage, the giant red curtain, the spotlight, two hundred people.
import * as THREE from 'three';
import { box, mat, rng, clamp, lerp, canvasTex, glowSprite, geo, rbox } from '/src/lib.js';
import { Character, faceTexture } from '/src/char.js';
import { Pet } from '/src/animals.js';
import * as K from '/src/kit.js';

// ---------- the cast ----------
export const ME = { roblox: true, hoodie: true, skin: 0xf3c9a2, hair: 0x4a2a16, hairStyle: 'messy', shirt: 0x5f9a78, pants: 0x2a3a5a, jeans: true,
  sneakers: 0xffffff, sole: 0xe0453a, scale: 0.72 };
export const TYLER = { roblox: true, skin: 0xe8b890, hair: 0x1a1a22, hairStyle: 'spiky', hat: 'beanie', hatColor: 0x8e44ad, shirt: 0xffd34d, jacket: 0x2b2b3a,
  pants: 0x3a3a4a, jeans: true, sneakers: 0x8e44ad, sole: 0xffffff, scale: 0.74 };
const PRATT = { roblox: true, skin: 0xf3c9a2, hair: 0xb8562e, hairStyle: 'bun', glasses: true, shirt: 0xffffff, jacket: 0xf2b33d, pants: 0x5a4a7a,
  shoes: 0x8a3a2a, sole: 0x5a2a1a, scale: 1.0 };
const DAD = { roblox: true, tee: true, skin: 0xf0c8a0, hair: 0x3a2618, hairStyle: 'short', mustache: 0x3a2618, shirt: 0x3ecf8e, pants: 0x2a3a5a, jeans: true,
  belly: true, sneakers: 0xffffff, sole: 0x3ecf8e, scale: 1.04 };
const MAILMAN = { roblox: true, skin: 0x9c6a45, hair: 0x1c1712, hairStyle: 'short', hat: 'cap', hatColor: 0x2f5d8a, mustache: 0x1c1712, shirt: 0x9cc8ee,
  buttons: 0xffffff, pants: 0x2f5d8a, shoes: 0x1a1a1a, sole: 0x1a1a1a, scale: 1.0 };
const BIZ = { roblox: true, skin: 0xe3b48b, hair: 0x6a6a72, hairStyle: 'short', glasses: true, shirt: 0xffffff, jacket: 0x2a3a5a, tie: 0xe0453a, pants: 0x2a3a5a,
  shoes: 0x1a1a1a, sole: 0x1a1a1a, scale: 1.02 };
const GRANNY = { roblox: true, skin: 0xf6d2b0, hair: 0xe4e4ec, hairStyle: 'bun', glasses: true, shirt: 0xffffff, jacket: 0xff8fc0, pants: 0x6a5a8a,
  shoes: 0x8a6a5a, sole: 0x5a4a3a, scale: 0.92 };
const GUARD = { roblox: true, skin: 0x8a5a3a, hair: 0x15110e, hairStyle: 'short', hat: 'cap', hatColor: 0x2a3a5a, beard: 0x15110e, shirt: 0x2f5d8a,
  jacket: 0xd4f03a, jacketStripe: 0xe8e8f0, pants: 0x2a3a5a, shoes: 0x1a1a1a, sole: 0x1a1a1a, scale: 1.02 };
const PRINCIPAL = { roblox: true, skin: 0xf0c8a0, hair: 0x9a9a9a, hairStyle: 'bald', mustache: 0x9a9a9a, glasses: true, shirt: 0xffffff, jacket: 0x3a2a4a,
  tie: 0x2f8fd6, pants: 0x3a2a4a, belly: true, shoes: 0x1a1a1a, sole: 0x1a1a1a, scale: 1.04 };
const PENNY = { roblox: true, tee: true, skin: 0xc68e62, hair: 0x1a1210, hairStyle: 'pigtails', hat: 'bow', hatColor: 0xffd34d, shirt: 0xff5c8a, pants: 0x2f8fd6,
  jeans: true, sneakers: 0xffd34d, sole: 0xffffff, scale: 0.6 };
const LUNCHLADY = { roblox: true, skin: 0xe3b48b, hair: 0x8a5a3a, hairStyle: 'bun', hat: 'paper', hatColor: 0xffffff, shirt: 0xffffff, apron: 0x7fc6c0,
  pants: 0x3c3a5c, shoes: 0xffffff, sole: 0x7fc6c0, scale: 0.98 };
const KIDS = [
  { roblox: true, tee: true, skin: 0x8a5a3a, hair: 0x15110e, hairStyle: 'curly', shirt: 0xffd34d, pants: 0x2a2f3a, sneakers: 0xffffff, sole: 0xe0453a, scale: 0.66 },
  { roblox: true, tee: true, skin: 0xf6d2b0, hair: 0xd8a040, hairStyle: 'ponytail', shirt: 0xb68cf0, pants: 0x3e3a5c, sneakers: 0xffffff, sole: 0xb68cf0, scale: 0.64 },
  { roblox: true, tee: true, skin: 0xe3b48b, hair: 0x2a1a10, hairStyle: 'spiky', shirt: 0xe0453a, pants: 0x2a2f3a, sneakers: 0x1a1a1a, sole: 0xffffff, scale: 0.68 },
  { roblox: true, tee: true, skin: 0xc68e62, hair: 0x1a1210, hairStyle: 'pigtails', hat: 'bow', hatColor: 0x3ecf8e, shirt: 0x3ecf8e, pants: 0x2f5d8a, sneakers: 0xffffff, sole: 0xffd34d, scale: 0.62 },
  { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0x7a3a1a, hairStyle: 'curly', shirt: 0xff8a3d, pants: 0x2a2f3a, sneakers: 0xffffff, sole: 0x2f8fd6, scale: 0.66 },
  { roblox: true, tee: true, skin: 0xf6d2b0, hair: 0x15110e, hairStyle: 'bob', shirt: 0x6ac8ff, pants: 0x3c3a5c, sneakers: 0xffffff, sole: 0xff5c8a, scale: 0.64 },
  { roblox: true, tee: true, skin: 0xe8b890, hair: 0xe8c060, hairStyle: 'short', shirt: 0xff6f91, pants: 0x2a3a5a, sneakers: 0xffffff, sole: 0xe0453a, scale: 0.68 },
  { roblox: true, tee: true, skin: 0x9c6a45, hair: 0x1c1712, hairStyle: 'afro', shirt: 0x2f8fd6, pants: 0x2a2f3a, sneakers: 0xffd34d, sole: 0xffffff, scale: 0.68 },
  { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0xd8692a, hairStyle: 'long', shirt: 0xffffff, pants: 0x3f7ac8, jeans: true, sneakers: 0xff5c8a, sole: 0xffffff, scale: 0.64 },
  { roblox: true, tee: true, skin: 0xe3b48b, hair: 0x3a2416, hairStyle: 'buzz', shirt: 0x8e44ad, pants: 0x2a2f3a, sneakers: 0xffffff, sole: 0x8e44ad, scale: 0.68 },
];
const ADULTS = [
  { roblox: true, skin: 0xe3b48b, hair: 0xd8692a, hairStyle: 'ponytail', shirt: 0xff6f91, pants: 0x3c3a5c, shoes: 0xffffff, sole: 0xff6f91, scale: 0.96 },
  { roblox: true, skin: 0x8a5a3a, hair: 0x15110e, hairStyle: 'short', beard: 0x15110e, glasses: true, shirt: 0x6ac8ff, pants: 0x2a3a5a, shoes: 0x1a1a1a, sole: 0x1a1a1a, scale: 1.02 },
  { roblox: true, skin: 0xf3c9a2, hair: 0xe8c060, hairStyle: 'bun', shirt: 0xffd34d, jacket: 0x3ecf8e, pants: 0x3c3a5c, shoes: 0xffffff, sole: 0x3ecf8e, scale: 0.96 },
  { roblox: true, skin: 0xf0c8a0, hair: 0x5a3216, hairStyle: 'short', shirt: 0xe0453a, pants: 0x2a3a5a, jeans: true, sneakers: 0xffffff, sole: 0xe0453a, scale: 1.0 },
  { roblox: true, skin: 0xc68e62, hair: 0x2a1a10, hairStyle: 'long', shirt: 0xb68cf0, jacket: 0xffffff, pants: 0x3c3a5c, shoes: 0xffffff, sole: 0xb68cf0, scale: 0.96 },
  { roblox: true, skin: 0xf6d2b0, hair: 0x8a8a8a, hairStyle: 'short', mustache: 0x8a8a8a, shirt: 0x2f8fd6, jacket: 0x8a5a3a, pants: 0x3a3a4a, shoes: 0x3a2a1a, sole: 0x2a1a10, scale: 1.0 },
];

// ---------- the layout ----------
// town: the road runs along x at z 0; the north sidewalk z -12..-7 (top y 0.5); the garden wall's face at z -12
export const WALLZ = -12, WALKZ = -9.2, WALKY = 0.5, WALLH = 9;
export const HOOK = { me: 0, biz: 15, granny: 29, guard: 37 };
export const GATE = 74;                    // the gate in the wall (the mailman's stop); the puppy sits by it
// school: the classroom (x -22..22, z -17..17; inner walls at z -16.7 (the board) and +16.7 (the back)); the class faces -z
export const CLASS = [0, 0];
export const FRONTZ = -16.7, BACKZ = 16.7;
export const DESK_TOP = 2.55, SEAT_TOP = 1.55;
export const DESKS = [];                   // [x, z] of each desk (the chair is 1.9 behind it, at +z)
for (const z of [-7.5, -2.5, 2.5]) for (const x of [-13, -5, 3, 11]) DESKS.push([x, z]);
export const MYDESK = [13, 10.6], TYDESK = [5.4, 10.6];
export const PRATTP = [-12.5, -12.6];      // where Mrs. Pratt stands, left of the board
export const CAF = [100, 0];               // the lunch room (x 76..124, z -15..15; the back wall's face z -14.7)
export const LINEZ = -10.8;
export const HALL = [200, 0];              // the hallway (x 170..230, z -9..9; the back wall's face z -8.7; lockers' faces z -7.1)
export const BOARD = [199, 7.6];           // the bulletin board's centre (x, y), face at z -8.45
// show: the auditorium (x -27..27, z -46..42); the stage (top y 3.6) from the back wall to z -22; the curtain's face z -32.6
export const AUD = [0, 0];
export const STAGEY = 3.6, STAGEZ = -22, CURTZ = -33;
export const SPOT = [0, -27.2];            // centre stage: where I stand
export const ROW0 = -15, ROWDZ = 3.5, ROWS = 13, ROWDY = 0.75;
export const SEATX = Array.from({ length: 16 }, (_, k) => -19.5 + k * 2.6);
export const rowY = (r) => r * ROWDY;
export const rowZ = (r) => ROW0 + r * ROWDZ;
// home: the kitchen (x -18..18, z -14..14); the fridge against the back wall, left
export const KIT = [0, 0];
export const FRIDGE = [-11, -9.6];        // the fridge's front centre (x, z of its door when shut); 5.6 wide, 10.4 tall
export const DTABLE = [5, -1];             // Dad's table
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



// ======================= SHADOWS =======================
// what the light under a shadow is multiplied by (linear): dark, a little cool
const SHADE = new THREE.Color().setRGB(0.075, 0.07, 0.11);
let SH_COLOR = null, SH_DEPTH = null;
function shMats() {
  if (!SH_COLOR) {
    SH_COLOR = new THREE.MeshBasicMaterial({ color: SHADE, transparent: true, depthWrite: false, depthFunc: THREE.EqualDepth, side: THREE.DoubleSide, fog: false,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor });
    SH_DEPTH = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide, fog: false });
  }
  return [SH_COLOR, SH_DEPTH];
}
// turn every mesh under root into shadow: the colour pass (after everything opaque) and its depth-only twin (after the walls)
function shadowify(root, hide = null) {
  const [cm, dm] = shMats();
  const list = []; root.traverse((o) => { if (o.isMesh && !o.userData.isTwin && !o.userData.twin) list.push(o); });
  for (const o of list) {
    if (hide && hide(o)) { o.visible = false; continue; }
    o.material = cm; o.castShadow = false; o.receiveShadow = false; o.renderOrder = 11;
    // the depth twin rides on the mesh itself, so it moves and hides with it
    const d = new THREE.Mesh(o.geometry, dm); d.renderOrder = 10; d.userData.isTwin = true;
    o.add(d); o.userData.twin = d;
  }
  return root;
}
// a person's shadow: holder (on the wall) > flat (pressed flat) > tilt (turn it in the wall's plane) > the clone
export class Shade {
  constructor(scene, look) {
    this.holder = new THREE.Group(); this.holder.visible = false; scene.add(this.holder);
    this.flat = new THREE.Group(); this.holder.add(this.flat);
    this.tilt = new THREE.Group(); this.flat.add(this.tilt);
    const c = (this.c = new Character(look)); const fm = c.faceMat;
    // front details (the fringe, glasses, a beard, the hoodie's pocket and strings) sit inside the outline anyway, and
    // their nearly-equal depths punch light holes in the shadow: leave them out
    const front = (o) => (o.parent === c.head && o.position.z > 0.45) || (o.parent === c.torso && o.position.z > 0.42);
    shadowify(c.root, (o) => o.material === fm || o.material.alphaTest > 0 || o.material.transparent || front(o));
    this.tilt.add(c.root);
    this.s0 = look.scale ?? 1;
    this.props = [];
  }
  // (x, y, z): the foot point on the wall's face; ry: the way the wall faces (0 = +z); s: size against the person.
  // face: which way the body turns (0 = out of the wall; ±PI/2 = side on); roll: turned in the wall's plane (lying down,
  // upside down) about the feet; lift/slide: moved in the wall's plane after the roll; sx/sy: stretched
  wall(x, y, z, ry = 0, s = 1, o = {}) {
    const { face = 0, sx = 1, sy = 1, roll = 0, lift = 0, slide = 0, flat = 0.08, off = 0.3 } = o;
    const h = this.holder; h.visible = true;
    h.position.set(x + Math.sin(ry) * off, y, z + Math.cos(ry) * off); h.rotation.set(0, ry, 0);
    this.flat.scale.set(sx, sy, flat);
    this.tilt.rotation.set(0, 0, roll); this.tilt.position.set(slide, lift, 0);
    const r = this.c.root; r.visible = true; r.position.set(0, 0, 0); r.rotation.set(0, face, 0); r.scale.setScalar(this.s0 * s);
    for (const p of this.props) p.visible = false;
    this.c.pose({});
    return this;
  }
  pose(p) { this.c.pose(p); return this; }
  // a held (or worn) thing, in shadow: R/L = in that hand; head, torso, root
  prop(obj, where = 'R', off = [0, -2.1, 0.3], rot = [0, 0, 0]) {
    const c = this.c, par = where === 'R' ? c.shR : where === 'L' ? c.shL : where === 'head' ? c.head : where === 'torso' ? c.torso : c.root;
    shadowify(obj); obj.position.set(...off); obj.rotation.set(...rot); obj.visible = false; par.add(obj); this.props.push(obj);
    return obj;
  }
  hide() { this.holder.visible = false; }
}

// ======================= props =======================
const briefcase = () => { const g = new THREE.Group(); box(g, 1.7, 1.25, 0.45, 0x5a3a22, 0, -0.62, 0, { r: 0.08 }); box(g, 0.7, 0.14, 0.16, 0x2a1a10, 0, 0.06, 0, { r: 0.05 });
  box(g, 0.16, 0.1, 0.5, 0xd8b048, -0.5, -0.2, 0, { r: 0.02 }); box(g, 0.16, 0.1, 0.5, 0xd8b048, 0.5, -0.2, 0, { r: 0.02 }); return g; };
const cane = () => { const g = new THREE.Group(); const m = mat(0x6a3a1e, { roughness: 0.5 });
  const s = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 3.4, 8), m); s.position.y = -1.6; g.add(s);
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.11, 6, 12, Math.PI), m); h.position.set(0.32, 0.05, 0); g.add(h); return g; };
const stopTex = () => once('stop', () => canvasTex(256, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.beginPath(); for (let k = 0; k < 8; k++) { const a = (k + 0.5) / 8 * Math.PI * 2; g.lineTo(128 + Math.cos(a) * 126, 128 + Math.sin(a) * 126); } g.fill();
  g.fillStyle = '#d8232a'; g.beginPath(); for (let k = 0; k < 8; k++) { const a = (k + 0.5) / 8 * Math.PI * 2; g.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); } g.fill();
  g.fillStyle = '#ffffff'; g.font = '900 74px Montserrat, Arial Black'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('STOP', 128, 134);
}));
// the crossing guard's paddle: the sign on a pole (the handle end at the origin, the sign at +y)
const stopSign = () => { const g = new THREE.Group();
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 4.2, 8), mat(0xe8e8e8, { metalness: 0.4, roughness: 0.4 })); p.position.y = 1.8; g.add(p);
  const s = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.12, 8), mat(0xd8232a, { roughness: 0.5 })); s.rotation.set(Math.PI / 2, Math.PI / 8, 0); s.position.y = 4.4; g.add(s);
  for (const sz of [1, -1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(2.25, 2.25), new THREE.MeshStandardMaterial({ map: stopTex(), transparent: true, alphaTest: 0.5, roughness: 0.5 })); f.position.set(0, 4.4, sz * 0.07); if (sz < 0) f.rotation.y = Math.PI; g.add(f); }
  return g; };
const skateboard = () => { const g = new THREE.Group(); box(g, 3.6, 0.22, 1.0, 0x2a2a2a, 0, 0.55, 0, { r: 0.1 });
  for (const sx of [-1.25, 1.25]) for (const sz of [-0.42, 0.42]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.2, 12), mat(0xffd34d)); w.rotation.x = Math.PI / 2; w.position.set(sx, 0.24, sz); g.add(w); }
  return g; };
function mailBag() { const g = new THREE.Group(); box(g, 0.7, 1.6, 1.8, 0x6a4a2a, 0, 0, 0, { r: 0.2 }); box(g, 0.74, 0.5, 1.84, 0x5a3a1a, 0, 0.6, 0, { r: 0.15 }); return g; }
function letters() { const g = new THREE.Group(); for (let k = 0; k < 3; k++) { const b = box(g, 1.1, 0.04, 0.75, [0xffffff, 0xf4e6c8, 0xdcefff][k], 0.05 * k, 0.05 * k, 0.04 * k, { r: 0.01 }); b.rotation.y = 0.1 * k; } return g; }
const pillow = () => { const g = new THREE.Group(); box(g, 2.0, 1.55, 1.25, 0xffffff, 0, 0, 0, { r: 0.5 }); return g; };
const drumstick = (s = 1) => { const g = new THREE.Group(); g.scale.setScalar(s);
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 10), mat(0xc0702a, { roughness: 0.6 })); m.scale.set(1, 1.35, 1); m.position.y = 0.55; g.add(m);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.9, 8), mat(0xfff4e0)); b.position.y = -0.4; g.add(b);
  for (const sx of [-1, 1]) { const k = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), mat(0xfff4e0)); k.position.set(sx * 0.1, -0.88, 0); g.add(k); }
  return g; };
const pencil = (s = 1) => { const g = new THREE.Group(); g.scale.setScalar(s);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.0, 6), mat(0xffc531)); g.add(b);
  const t = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.4, 6), mat(0xf0d8b0)); t.position.y = -1.2; t.rotation.x = Math.PI; g.add(t);
  const e = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.3, 6), mat(0xff8fa8)); e.position.y = 1.15; g.add(e);
  return g; };
const fork = () => { const g = new THREE.Group(); const m = mat(0xd8dce4, { metalness: 0.7, roughness: 0.3 }); box(g, 0.1, 1.2, 0.05, 0, 0, -0.3, 0, { r: 0.02, material: m });
  for (const x of [-0.12, 0, 0.12]) box(g, 0.04, 0.35, 0.04, 0, x, -1.05, 0, { r: 0.01, material: m }); return g; };
// a plate or bowl of salad (a few leaves and a tomato)
function saladBowl(p, x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); p.add(g);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.7, 0.6, 20), mat(0xffffff, { roughness: 0.3 })); b.position.y = 0.3; g.add(b);
  const r = rng(5);
  for (let k = 0; k < 9; k++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.34, 8, 6), mat([0x5dbb4f, 0x7ed36a, 0x3e9a3a][k % 3], { roughness: 0.8 })); l.scale.set(1.2, 0.4, 0.9); l.position.set((r() - 0.5) * 1.2, 0.62 + r() * 0.12, (r() - 0.5) * 1.2); l.rotation.y = r() * 3; g.add(l); }
  const t = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), mat(0xe0453a, { roughness: 0.4 })); t.position.set(0.3, 0.78, 0.1); g.add(t);
  return g;
}
// a lunch tray: pizza, an apple, a milk carton (held level in front: the tray's centre at the origin)
const tray = () => { const g = new THREE.Group(); box(g, 2.4, 0.14, 1.6, 0xff9a2e, 0, 0, 0, { r: 0.05 });
  const pz = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.08, 3), mat(0xffc84a, { roughness: 0.6 })); pz.position.set(-0.5, 0.12, 0); pz.rotation.y = 0.4; g.add(pz);
  for (const [x, z] of [[-0.55, 0.15], [-0.35, -0.15], [-0.7, -0.1]]) { const pp = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 10), mat(0xc0303a)); pp.position.set(x, 0.17, z); g.add(pp); }
  const ap = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), mat(0xe0453a, { roughness: 0.35 })); ap.position.set(0.35, 0.3, 0.35); g.add(ap);
  box(g, 0.42, 0.7, 0.42, 0xffffff, 0.6, 0.42, -0.3, { r: 0.04 }); box(g, 0.44, 0.2, 0.44, 0x2f8fd6, 0.6, 0.6, -0.3, { r: 0.04 });
  return g; };
const microphone = () => { const g = new THREE.Group(); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.9, 10), mat(0x2a2a2a)); g.add(h);
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), mat(0x8a8a8a, { metalness: 0.7, roughness: 0.3 })); b.position.y = 0.55; g.add(b); return g; };
const clipboard = () => { const g = new THREE.Group(); box(g, 1.3, 1.7, 0.08, 0x8a5a3a, 0, 0, 0, { r: 0.03 }); box(g, 1.1, 1.4, 0.04, 0xffffff, 0, -0.08, 0.05, { r: 0.01 }); box(g, 0.5, 0.15, 0.1, 0xc8ccd2, 0, 0.75, 0.06, { r: 0.03 }); return g; };
function trophy(s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s);
  const gold = mat(0xf2c14e, { metalness: 0.75, roughness: 0.22 });
  const cup = new THREE.Mesh(geo('tcup', () => new THREE.CylinderGeometry(1.0, 0.45, 1.6, 20, 1, true)), gold); cup.position.y = 2.2; cup.material.side = THREE.DoubleSide; g.add(cup);
  const stem = new THREE.Mesh(geo('tstem', () => new THREE.CylinderGeometry(0.18, 0.25, 1.0, 10)), gold); stem.position.y = 1.0; g.add(stem);
  const base = new THREE.Mesh(geo('tbase', () => new THREE.CylinderGeometry(0.7, 0.8, 0.5, 16)), mat(0x2a2a3a, { roughness: 0.4 })); base.position.y = 0.25; g.add(base);
  for (const sx of [-1, 1]) { const h = new THREE.Mesh(geo('thandle', () => new THREE.TorusGeometry(0.42, 0.09, 6, 12, Math.PI * 1.2)), gold); h.position.set(sx * 1.05, 2.3, 0); h.rotation.z = sx > 0 ? -Math.PI * 0.6 : Math.PI * 0.4; g.add(h); }
  return g;
}
// a yellow rubber chicken (about 1.8 long, head at +x; origin at its middle)
function rubberChicken() {
  const g = new THREE.Group(); const y = mat(0xffd21f, { roughness: 0.45 });
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), y); b.scale.set(1.5, 0.9, 0.9); g.add(b);
  const n = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.2, 0.9, 8), y); n.position.set(0.72, 0.42, 0); n.rotation.z = -0.6; g.add(n);
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), y); h.position.set(1.0, 0.78, 0); g.add(h);
  const bk = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.32, 6), mat(0xff8a1a)); bk.position.set(1.3, 0.74, 0); bk.rotation.z = -Math.PI / 2; g.add(bk);
  for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), mat(0xe0302a)); c.position.set(0.92 + k * 0.08, 1.04 - k * 0.02, 0); g.add(c); }
  for (const sz of [-0.12, 0.12]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.6, 6), mat(0xff8a1a)); l.position.set(-0.1, -0.6, sz); g.add(l); }
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 6), mat(0x111111)); eye.position.set(1.12, 0.86, 0.2); g.add(eye);
  const e2 = eye.clone(); e2.position.z = -0.2; g.add(e2);
  return g;
}

// ======================= shared: lights, rooms =======================
// a closed room; walls named so a wall that carries shadows can skip the sun's shadow map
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
const shadeOf = (S, key, look) => { const h = new Shade(S.scene, look); S.shades.push(h); S[key] = h; return h; };

// ======================= TOWN: the street and the long garden wall =======================
const stuccoTex = () => once('stucco', () => canvasTex(512, 256, (g, w, h) => {
  g.fillStyle = '#f7e6c2'; g.fillRect(0, 0, w, h);
  const r = rng(11);
  for (let k = 0; k < 2600; k++) { const a = 0.035 + r() * 0.06; g.fillStyle = r() < 0.5 ? `rgba(190,150,100,${a})` : `rgba(255,255,255,${a + 0.03})`; const s = 2 + r() * 6; g.fillRect(r() * w, r() * h, s, s * (0.6 + r())); }
}));
const tileBandTex = () => once('tband', () => canvasTex(256, 64, (g, w, h) => {
  g.fillStyle = '#c8704a'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,230,200,0.55)'; g.lineWidth = 3;
  for (let x = 0; x <= w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
}));
function gardenWall(p, x0, x1, z, H = WALLH) {
  const L = x1 - x0, cx = (x0 + x1) / 2;
  const t = stuccoTex().clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(L / 14, 1);
  box(p, L, H, 1.2, 0, cx, H / 2, z - 0.6, { r: 0.04, receive: false, material: new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }) });
  const tb = tileBandTex().clone(); tb.needsUpdate = true; tb.wrapS = tb.wrapT = THREE.RepeatWrapping; tb.repeat.set(L / 8, 1);
  box(p, L, 1.1, 1.24, 0, cx, 0.55, z - 0.6, { r: 0.02, receive: false, material: new THREE.MeshStandardMaterial({ map: tb, roughness: 0.8 }) });
  box(p, L + 0.4, 0.7, 1.9, 0xe2cfa8, cx, H + 0.35, z - 0.6, { r: 0.08 });
}
function town(scene, S) {
  K.roadX(scene, -220, 260, 0, { w: 14, walk: 5 });
  gardenWall(scene, -90, GATE - 2.9, WALLZ); gardenWall(scene, GATE + 2.9, 200, WALLZ);
  // the gate: two posts and a wooden gate; a mailbox on the right post
  for (const sx of [-1, 1]) box(scene, 1.5, WALLH + 1.6, 1.8, 0xe2cfa8, GATE + sx * 2.9, (WALLH + 1.6) / 2, WALLZ - 0.6, { r: 0.08, receive: false });
  for (const sx of [-1, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.75, 14, 10), mat(0xe2cfa8)); b.position.set(GATE + sx * 2.9, WALLH + 2.1, WALLZ - 0.6); scene.add(b); }
  const gw = new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0x9a6a43, roughness: 0.7 });
  for (let k = 0; k < 7; k++) box(scene, 0.68, 7.2 + Math.sin(k / 6 * Math.PI) * 0.8, 0.25, 0, GATE - 2.04 + k * 0.68, (7.2 + Math.sin(k / 6 * Math.PI) * 0.8) / 2 + 0.3, WALLZ - 0.3, { r: 0.05, receive: false, material: gw });
  for (const y of [2.2, 5.4]) box(scene, 4.4, 0.5, 0.25, 0, GATE, y, WALLZ - 0.1, { r: 0.05, receive: false, material: gw });
  box(scene, 1.4, 1.1, 0.8, 0x2f5d8a, GATE + 2.9, 5.6, WALLZ + 0.5, { r: 0.12 }); box(scene, 1.0, 0.12, 0.1, 0x1a2a3a, GATE + 2.9, 5.8, WALLZ + 0.92, { r: 0.02 });
  // planters at the foot of the wall here and there
  for (const x of [-30, -8, 22, 36, 56, 94, 112]) {
    box(scene, 4.2, 1.2, 1.4, 0xb8603a, x, 1.1, WALLZ + 0.75, { r: 0.1 });
    const r = rng(x + 100);
    for (let k = 0; k < 5; k++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 6), mat([0x4fae45, 0x5dbb4f][k % 2], { roughness: 0.9 })); f.position.set(x - 1.6 + k * 0.8, 2.0 + r() * 0.3, WALLZ + 0.75); scene.add(f);
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), mat([0xff5c8a, 0xffd34d, 0xffffff][k % 3])); b.position.set(x - 1.6 + k * 0.8, 2.45 + r() * 0.2, WALLZ + 1.1); scene.add(b); }
  }
  // ivy on the wall cap
  const r = rng(21);
  for (let k = 0; k < 26; k++) { const x = -80 + r() * 260; if (Math.abs(x - GATE) < 5) continue; const n = 2 + Math.floor(r() * 4);
    for (let j = 0; j < n; j++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.55 + r() * 0.3, 8, 6), mat([0x3e8a3a, 0x4fae45][j % 2], { roughness: 0.95 })); s.position.set(x + j * 0.7, WALLH + 0.7 + r() * 0.3, WALLZ - 0.6 + (r() - 0.5) * 0.8); scene.add(s); } }
  // behind the wall: houses (their roofs show over it) and trees
  for (const [x, sd, rf] of [[-60, 0xc8f0d0, 0x8a4a2a], [-28, 0xffc8d8, 0xb5473a], [6, 0xa8d8f0, 0x3a7a5a], [38, 0xe8d8f8, 0x6a4a9a], [70, 0xfff1c4, 0x2f5d8a], [104, 0xffe0b8, 0xb5473a], [136, 0xc8f0d0, 0x3a5a8a]])
    K.cottage(scene, { x, z: -36, siding: sd, roof: rf, door: 0xe0453a, shutter: 0xffffff, seed: x + 200, porch: false, fence: false });
  for (let k = 0; k < 30; k++) { const x = -90 + k * 9.3 + (k % 3) * 2, z = -20 - (k % 4) * 3.5; if (Math.abs(x - GATE) < 4) continue; K.leafyTree(scene, x, z, 0.9 + (k % 3) * 0.2, k % 9); }
  for (let k = 0; k < 60; k++) { const x = -260 + k * 9, z = -60 - (k % 5) * 12; K.leafyTree(scene, x, z, 1.1 + (k % 4) * 0.2, (k * 7) % 9); }
  // the far side of the street
  for (const [x, sd, rf, dr] of [[-48, 0xc8f0d0, 0x3a7a5a, 0xe0453a], [-16, 0xfff1c4, 0x8e44ad, 0x2f8fd6], [16, 0xe8d8f8, 0x2f5d8a, 0xffd34d], [48, 0xffe0b8, 0xb5473a, 0x3ecf8e], [80, 0xffc8d8, 0x3a5a8a, 0x8e44ad], [112, 0xa8d8f0, 0x6a4a9a, 0xe0453a]])
    K.cottage(scene, { x, z: 22, ry: Math.PI, siding: sd, roof: rf, door: dr, shutter: 0xffffff, seed: x + 300, porch: true });
  for (const x of [-60, -20, 30, 70, 110]) K.lampPost(scene, x, 8.8);
  // the crossing (zebra stripes) where the crossing guard stands
  for (let k = 0; k < 6; k++) box(scene, 3.4, 0.06, 1.1, 0xf8f6ee, HOOK.guard + 3.2, 0.08, -5.5 + k * 2.2, { r: 0.02, cast: false });
  K.car(scene, -40, 3.6, -Math.PI / 2, 0x2f8fd6); K.car(scene, 128, -3.4, Math.PI / 2, 0xe0453a);
}
function townCast(scene, S) {
  cast(scene, S, [['me', ME], ['biz', BIZ], ['granny', GRANNY], ['guard', GUARD], ['mailman', MAILMAN], ['k0', KIDS[0]], ['k1', KIDS[1]], ['a0', ADULTS[0]], ['a3', ADULTS[3]]]);
  S.brief = S.hold(S.biz, briefcase(), 'L', [0, -2.05, 0], [0, 0, 0]);
  S.cane = S.hold(S.granny, cane(), 'R', [0, -2.0, 0.25], [0, Math.PI / 2, 0]);
  S.stop = S.hold(S.guard, stopSign(), 'R', [0, -2.0, 0.3], [Math.PI / 2, 0, 0]);
  S.bag = S.onTorso(S.mailman, mailBag(), [-1.45, 0.6, 0.2]);
  S.mail = S.hold(S.mailman, letters(), 'L', [0, -2.05, 0.35], [0.2, 0, 0]);
  S.dog = S.pet(new Pet({ kind: 'dog', fur: 0xffffff, belly: 0xffffff, ear: 0x8a5a3a, collar: 0xe0453a, tag: 0xf5c542, scale: 0.55 }));
  // the shadows
  for (const [k, look] of [['shMe', ME], ['shBiz', BIZ], ['shGranny', GRANNY], ['shGuard', GUARD], ['shMail', MAILMAN], ['shK0', KIDS[0]], ['shK1', KIDS[1]], ['shA0', ADULTS[0]], ['shA3', ADULTS[3]]]) shadeOf(S, k, look);
  S.shBoard = S.shBiz.prop(skateboard(), 'root', [0, 0, 0], [0, Math.PI / 2, 0]);
  S.shBrief = S.shBiz.prop(briefcase(), 'L', [0, -2.05, 0], [0, 0, 0]);
  S.shGuitar = S.shGuard.prop(stopSign(), 'torso', [0.2, 1.0, 0.7], [0, 0, 1.05]);
  S.shStop = S.shGuard.prop(stopSign(), 'R', [0, -2.0, 0.3], [-Math.PI / 2, 0, 0]);
  S.shBag = S.shMail.prop(mailBag(), 'torso', [-1.45, 0.6, 0.2]);
  S.shCane = S.shGranny.prop(cane(), 'R', [0, -2.0, 0.25], [0, Math.PI / 2, 0]);
}
export function makeTown() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { shadow: 60 }));
  S.light = (x, z, k = 1) => S.sunAt(x, z, k);
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ map: K.grassTex(), roughness: 0.95 }));
  grass.rotation.x = -Math.PI / 2; grass.position.y = -0.03; grass.receiveShadow = true; scene.add(grass);
  town(scene, S);
  townCast(scene, S);
  fxInto(scene, S);
  // a shadow on the garden wall: feet on the sidewalk line, x along the wall
  S.onWall = (h, x, s = 1, o = {}) => h.wall(x, WALKY, WALLZ, 0, s, o);
  S.reset = () => { S.hideCast(); S.fxClear(); S.light(0, -10); };
  S.reset();
  return S;
}

// ======================= SCHOOL: the classroom, the lunch line, the hallway =======================
const chalk = (g, text, x, y, size, a = 0.92) => { g.font = `700 ${size}px Montserrat, Arial`; g.fillStyle = `rgba(250,250,240,${a})`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x, y); };
const boardTex = (kind) => once('board' + kind, () => canvasTex(1024, 376, (g, w, h) => {
  g.fillStyle = '#2f5a46'; g.fillRect(0, 0, w, h);
  const r = rng(7); for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(255,255,255,${r() * 0.04})`; g.fillRect(r() * w, r() * h, 3 + r() * 40, 2 + r() * 6); }
  if (kind === 'lesson') {
    chalk(g, 'SHADOWS', 300, 70, 64);
    g.strokeStyle = 'rgba(255,240,150,0.9)'; g.lineWidth = 6; g.beginPath(); g.arc(130, 190, 46, 0, 6.3); g.stroke();
    for (let k = 0; k < 10; k++) { const a = k / 10 * 6.3; g.beginPath(); g.moveTo(130 + Math.cos(a) * 60, 190 + Math.sin(a) * 60); g.lineTo(130 + Math.cos(a) * 84, 190 + Math.sin(a) * 84); g.stroke(); }
    g.strokeStyle = 'rgba(250,250,240,0.9)'; g.lineWidth = 6; g.beginPath(); g.arc(330, 160, 18, 0, 6.3); g.moveTo(330, 178); g.lineTo(330, 250); g.moveTo(300, 205); g.lineTo(360, 205); g.moveTo(330, 250); g.lineTo(305, 300); g.moveTo(330, 250); g.lineTo(355, 300); g.stroke();
    g.fillStyle = 'rgba(20,30,25,0.85)'; g.beginPath(); g.ellipse(450, 300, 90, 16, 0, 0, 6.3); g.fill();
    chalk(g, '2 + 2 = 4', 760, 110, 56); chalk(g, 'Be kind!', 760, 230, 52); chalk(g, ':)', 900, 300, 46);
  } else if (kind === 'test') {
    chalk(g, 'SPELLING TEST', 512, 70, 70);
    chalk(g, '1. __________     2. __________', 512, 180, 44, 0.85); chalk(g, '3. __________     4. __________', 512, 260, 44, 0.85);
    chalk(g, 'NO TALKING!', 820, 336, 36, 0.8);
  } else {
    chalk(g, 'WHO WANTS TO', 512, 110, 70); chalk(g, 'GO FIRST?', 512, 220, 80);
    g.strokeStyle = 'rgba(255,240,150,0.9)'; g.lineWidth = 6; for (const [x, y] of [[160, 300], [860, 300]]) { g.beginPath(); for (let k = 0; k < 10; k++) { const a = (k / 10) * 6.283 - 1.57, rr = k % 2 ? 12 : 30; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.stroke(); }
  }
}));
const abcTex = () => once('abc', () => canvasTex(2048, 64, (g, w, h) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); const L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'; const cols = ['#e0453a', '#2f8fd6', '#3ecf8e', '#ff9a2e', '#8e44ad'];
  g.font = '800 40px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let k = 0; k < 26; k++) { g.fillStyle = cols[k % 5]; g.fillText(L[k] + L[k].toLowerCase(), (k + 0.5) * w / 26, h / 2 + 2); }
}));
const posterTex = (lines, bg, fg, w = 320, h = 400) => once('poster' + lines.join('|') + bg, () => canvasTex(w, h, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(14, 14, w - 28, h - 28);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((t, k) => { g.font = `${k ? 700 : 900} ${k ? 40 : 64}px Montserrat, ${EMOJI}`; g.fillText(t, w / 2, h * (0.28 + k * 0.22)); });
}));
// the talent show poster (on the bulletin board)
const showPosterTex = () => once('showposter', () => canvasTex(520, 540, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2b1a5a'); gr.addColorStop(1, '#8e2a6a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#ffd34d'; g.lineWidth = 12; g.strokeRect(10, 10, w - 20, h - 20);
  const star = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); for (let k = 0; k < 10; k++) { const a = (k / 10) * 6.283 - 1.57, rr = k % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); };
  star(70, 80, 34, '#ffd34d'); star(450, 90, 28, '#ff8fc0'); star(440, 440, 30, '#6ac8ff'); star(80, 450, 26, '#ffd34d');
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffd34d'; g.font = '900 92px Montserrat'; g.fillText('TALENT', w / 2, 170); g.fillText('SHOW!', w / 2, 270);
  g.fillStyle = '#ffffff'; g.font = '800 42px Montserrat'; g.fillText('FRIDAY  7 PM', w / 2, 360); g.font = `800 36px Montserrat, ${EMOJI}`; g.fillText('SIGN UP  👉', w / 2, 440);
}));
// the sign-up sheet; n letters of my line written so far
const SIGN = 'NOAH - DANCE';
const sheetTex = (n) => once('sheet' + n, () => canvasTex(400, 520, (g, w, h) => {
  g.fillStyle = '#fbfaf4'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2b2b3a'; g.font = '900 36px Montserrat'; g.textAlign = 'center'; g.fillText('SIGN UP!', w / 2, 52);
  g.strokeStyle = '#9ec0e8'; g.lineWidth = 2; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(24, 130 + k * 68); g.lineTo(w - 24, 130 + k * 68); g.stroke(); }
  g.textAlign = 'left'; g.font = '700 30px Montserrat'; g.fillStyle = '#2f5d8a';
  const rows = ['PENNY - JUGGLING', 'LEO - MAGIC', SIGN.slice(0, n), '', '', ''];
  rows.forEach((t, k) => { g.fillStyle = '#6a6a7a'; g.fillText(`${k + 1}.`, 28, 120 + k * 68); g.fillStyle = k === 2 ? '#1a1a2a' : '#2f5d8a'; g.font = k === 2 ? '800 32px Montserrat' : '700 28px Montserrat'; g.fillText(t, 72, 120 + k * 68); g.font = '700 30px Montserrat'; });
}));
const corkTex = () => once('cork', () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#c89a62'; g.fillRect(0, 0, w, h); const r = rng(3);
  for (let k = 0; k < 1600; k++) { g.fillStyle = r() < 0.5 ? 'rgba(120,80,40,0.25)' : 'rgba(255,230,190,0.25)'; g.fillRect(r() * w, r() * h, 2 + r() * 3, 2 + r() * 3); }
}, { repeat: [2, 1] }));
function plane(p, w, h, tex, x, y, z, ry = 0, emiss = 0.1) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: emiss }));
  m.position.set(x, y, z); m.rotation.y = ry; p.add(m); return m;
}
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
  const [cx, cz] = CLASS, W = 44, D = 34, H = 15;
  room6(scene, cx, cz, { W, D, H, wall: 0xf6ecd4, floor: 'tile', floorColor: 0xeef4ee, recv: { front: false, back: false } });
  // a green band low on the walls
  for (const [w, d, x, z] of [[W - 0.8, 0.12, 0, FRONTZ + 0.06], [W - 0.8, 0.12, 0, BACKZ - 0.06], [0.12, D - 0.8, -W / 2 + 0.36, 0], [0.12, D - 0.8, W / 2 - 0.36, 0]])
    box(scene, w, 3.0, d, 0x9fd4b4, cx + x, 1.5, cz + z, { r: 0.01, cast: false, receive: false });
  // the chalkboard, the alphabet, the clock
  S.boardMat = new THREE.MeshStandardMaterial({ map: boardTex('lesson'), roughness: 0.9, emissive: 0xffffff, emissiveMap: boardTex('lesson'), emissiveIntensity: 0.12 });
  const bd = new THREE.Mesh(new THREE.PlaneGeometry(18, 6.6), S.boardMat); bd.position.set(cx - 2, 8.4, cz + FRONTZ + 0.14); scene.add(bd);
  S.board = (kind) => { const t = boardTex(kind); if (S.boardMat.map !== t) { S.boardMat.map = t; S.boardMat.emissiveMap = t; S.boardMat.needsUpdate = true; } };
  for (const [w, h, x, y] of [[18.8, 0.4, 0, 11.9], [18.8, 0.4, 0, 4.9], [0.4, 7.4, -9.2, 8.4], [0.4, 7.4, 9.2, 8.4]]) box(scene, w, h, 0.3, 0x9a6a43, cx - 2 + x, y, cz + FRONTZ + 0.15, { r: 0.05, receive: false });
  box(scene, 17, 0.2, 0.7, 0x9a6a43, cx - 2, 4.85, cz + FRONTZ + 0.4, { r: 0.05 });
  plane(scene, 30, 1.15, abcTex(), cx, 13.4, cz + FRONTZ + 0.1, 0, 0.15);
  const clk = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.2, 28), mat(0xffffff)); clk.rotation.x = Math.PI / 2; clk.position.set(cx + 13, 11.2, cz + FRONTZ + 0.15); scene.add(clk);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.12, 6, 28), mat(0x2b2b3a)); rim.position.set(cx + 13, 11.2, cz + FRONTZ + 0.22); scene.add(rim);
  box(scene, 0.1, 0.8, 0.05, 0x2b2b3a, cx + 13, 11.5, cz + FRONTZ + 0.3, { r: 0.02 }); const mh = box(scene, 0.08, 0.6, 0.05, 0x2b2b3a, cx + 13.2, 11.0, cz + FRONTZ + 0.3, { r: 0.02 }); mh.rotation.z = -2.2;
  // Mrs. Pratt's desk (an apple, papers, a mug)
  box(scene, 7, 0.3, 3.2, 0x9a6a43, cx + 10, 3.4, cz - 11.6, { r: 0.06 }); box(scene, 6.6, 3.1, 0.2, 0x8a5a33, cx + 10, 1.75, cz - 10.2, { r: 0.04 });
  for (const sx of [-3.2, 3.2]) box(scene, 0.4, 3.2, 3.0, 0x8a5a33, cx + 10 + sx, 1.6, cz - 11.6, { r: 0.04 });
  const ap = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 10), mat(0xe0453a, { roughness: 0.35 })); ap.position.set(cx + 8, 3.95, cz - 11.2); scene.add(ap);
  box(scene, 1.8, 0.3, 1.3, 0xffffff, cx + 11, 3.7, cz - 11.8, { r: 0.02 }); box(scene, 0.6, 0.7, 0.6, 0x2f8fd6, cx + 12.5, 3.9, cz - 12, { r: 0.1 });
  // the windows (the +x wall), posters (the -x wall), cubbies and the star chart (the back wall)
  for (const z of [-9, 0, 9]) fakeWindow(scene, cx + W / 2 - 0.32, 8.2, cz + z, -Math.PI / 2, 6.4, 5.4);
  plane(scene, 4.4, 5.5, posterTex(['BE YOU!', '⭐ ⭐ ⭐', 'be kind'], '#ff8fc0', '#ffffff'), cx - W / 2 + 0.34, 8.6, cz - 6, Math.PI / 2);
  plane(scene, 4.4, 5.5, posterTex(['READ!', '📚', 'every day'], '#6ac8ff', '#ffffff'), cx - W / 2 + 0.34, 8.6, cz + 5, Math.PI / 2);
  const cub = new THREE.Group(); cub.position.set(cx - 13, 0, cz + BACKZ - 0.9); scene.add(cub);
  box(cub, 13, 4.2, 1.6, 0xe8c98a, 0, 2.1, 0, { r: 0.05 });
  for (let k = 0; k < 10; k++) box(cub, 2.2, 1.4, 0.2, [0xe0453a, 0x2f8fd6, 0xffd34d, 0x3ecf8e, 0xb68cf0][k % 5], -5.2 + (k % 5) * 2.6, 1.1 + Math.floor(k / 5) * 1.9, -0.85, { r: 0.06 });
  for (let k = 0; k < 4; k++) plane(scene, 2.6, 2.0, posterTex([['🌈', '🐶', '🚀', '🌻'][k]], ['#fff1a0', '#c8f0d0', '#e8d8f8', '#ffd8c8'][k], '#2b2b3a', 200, 160), cx - 18 + k * 3.2, 7.4 + (k % 2) * 0.4, cz + BACKZ - 0.08, Math.PI, 0.12);
  plane(scene, 10, 1.6, posterTex(['⭐ STAR STUDENTS ⭐'], '#ffd34d', '#c0303a', 640, 100), cx + 8, 13.0, cz + BACKZ - 0.08, Math.PI, 0.15);
  ceilingLights(scene, cx, cz, H, [[-10, -8], [10, -8], [-10, 6], [10, 6]]);
  // desks
  const cols = [0x2f8fd6, 0xe0453a, 0x3ecf8e, 0xffd34d];
  DESKS.forEach(([x, z], k) => desk(scene, cx + x, cz + z, cols[k % 4]));
  desk(scene, cx + MYDESK[0], cz + MYDESK[1], 0x8e44ad); desk(scene, cx + TYDESK[0], cz + TYDESK[1], 0xff9a2e);
  // my desk: a pencil and the test paper
  S.testPaper = box(scene, 1.4, 0.03, 1.8, 0xffffff, cx + MYDESK[0], DESK_TOP + 0.02, cz + MYDESK[1] + 0.2, { r: 0.01, cast: false });
  S.fill = new THREE.PointLight(0xfff0d8, 10, 60, 1.2); S.fill.position.set(cx, 12, cz + 4); scene.add(S.fill);
}
function lunchroom(scene, S) {
  const [cx, cz] = CAF, W = 48, D = 30, H = 14;
  room6(scene, cx, cz, { W, D, H, wall: 0xfff3cc, floor: 'tile', floorColor: 0xe6eef8, recv: { back: false } });
  box(scene, W - 0.8, 0.5, 0.12, 0x2f8fd6, cx, 3.3, cz - D / 2 + 0.36, { r: 0.01, cast: false, receive: false });
  // the serving counter against the back wall, right; the menu over it
  const sx0 = cx + 16;
  box(scene, 14, 3.3, 3.0, 0xc8d0dc, sx0, 1.65, cz - 13.2, { r: 0.08, matOpts: { metalness: 0.3, roughness: 0.4 } });
  box(scene, 14.4, 0.3, 3.4, 0xe8ecf2, sx0, 3.45, cz - 13.1, { r: 0.05, matOpts: { metalness: 0.4, roughness: 0.3 } });
  for (let k = 0; k < 5; k++) { box(scene, 2.2, 0.25, 1.6, 0xb8c0cc, sx0 - 5 + k * 2.5, 3.65, cz - 13.2, { r: 0.03 }); box(scene, 1.9, 0.12, 1.3, [0xffc84a, 0x5dbb4f, 0xffe066, 0xc0702a, 0xff9a2e][k], sx0 - 5 + k * 2.5, 3.8, cz - 13.2, { r: 0.04 }); }
  K.signBoard(scene, 'PIZZA FRIDAY!', sx0, 9.4, cz - D / 2 + 0.45, 11, 2.4, { bg: '#e0453a', fg: '#ffd34d', border: '#ffffff' });
  plane(scene, 12, 2.2, posterTex(['🍕 LUNCH 🍎'], '#3ecf8e', '#ffffff', 600, 110), cx - 8, 11.4, cz - D / 2 + 0.36, 0, 0.12);
  // two long tables with benches
  for (const z of [1, 8.5]) {
    box(scene, 18, 0.3, 4.2, 0x8fd0e8, cx - 6, 2.7, cz + z, { r: 0.08 });
    for (const sx of [-7.5, 0, 7.5]) box(scene, 0.3, 2.6, 3.4, 0x6a7a8a, cx - 6 + sx, 1.3, cz + z, { r: 0.04 });
    for (const sz of [-3.2, 3.2]) box(scene, 17, 0.3, 1.3, 0x2f8fd6, cx - 6, 1.6, cz + z + sz, { r: 0.06 });
  }
  const tc = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 0.85, 3.2, 16), mat(0x3a8a5a)); tc.position.set(cx - 21, 1.6, cz - 12.5); scene.add(tc);
  ceilingLights(scene, cx, cz, H, [[-10, -6], [10, -6], [-10, 6], [10, 6]]);
  S.fillC = new THREE.PointLight(0xfff0d8, 10, 60, 1.2); S.fillC.position.set(cx, 11, cz + 2); scene.add(S.fillC);
}
function hallway(scene, S) {
  const [cx, cz] = HALL, W = 60, D = 18, H = 14;
  room6(scene, cx, cz, { W, D, H, wall: 0xf4f0e0, floor: 'tile', floorColor: 0xf4f4ee, recv: { back: false } });
  const cols = [0x2f8fd6, 0x2f8fd6, 0xe0453a, 0x2f8fd6, 0x3ecf8e];
  const locker = (x, k) => {
    box(scene, 2.5, 8.6, 1.6, cols[k % 5], x, 4.3, cz - 7.9, { r: 0.05, receive: false, cast: false });
    for (let v = 0; v < 3; v++) box(scene, 1.2, 0.1, 0.05, 0x1a2a3a, x, 7.2 + v * 0.3, cz - 7.08, { r: 0.01, cast: false, receive: false });
    box(scene, 0.2, 0.6, 0.1, 0xc8ccd2, x + 0.8, 4.4, cz - 7.05, { r: 0.03, receive: false });
  };
  for (let k = 0; k < 7; k++) locker(cx - 28 + k * 2.6, k);
  for (let k = 0; k < 8; k++) locker(cx + 10 + k * 2.6, k + 2);
  // the bulletin board: cork in a wooden frame, the talent show poster and the sign-up sheet
  const [bx, by] = BOARD;
  const cork = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 6.4), new THREE.MeshStandardMaterial({ map: corkTex(), roughness: 0.95 })); cork.position.set(bx, by, cz - 8.58); scene.add(cork);
  for (const [w, h, x, y] of [[12, 0.35, 0, 3.35], [12, 0.35, 0, -3.35], [0.35, 7.0, -5.85, 0], [0.35, 7.0, 5.85, 0]]) box(scene, w, h, 0.3, 0x8a5a33, bx + x, by + y, cz - 8.55, { r: 0.04, receive: false });
  plane(scene, 5.0, 5.2, showPosterTex(), bx - 2.7, by, cz - 8.5, 0, 0.18);
  S.sheetMat = new THREE.MeshStandardMaterial({ map: sheetTex(0), roughness: 0.9, emissive: 0xffffff, emissiveMap: sheetTex(0), emissiveIntensity: 0.15 });
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 4.94), S.sheetMat); sh.position.set(bx + 2.9, by - 0.15, cz - 8.5); scene.add(sh);
  S.sheetAt = [bx + 2.9, by - 0.15, cz - 8.5];
  S.signup = (n) => { const t = sheetTex(clamp(Math.round(n), 0, SIGN.length)); if (S.sheetMat.map !== t) { S.sheetMat.map = t; S.sheetMat.emissiveMap = t; S.sheetMat.needsUpdate = true; } };
  for (const [x, y, c] of [[-4.9, 2.4, 0xe0453a], [-0.5, 2.4, 0x2f8fd6], [1.2, 2.1, 0x3ecf8e], [4.6, 2.1, 0xffd34d]]) { const pn = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), mat(c)); pn.position.set(bx + x, by + y, cz - 8.4); scene.add(pn); }
  K.signBoard(scene, 'GO TIGERS!', cx - 20, 11.2, cz - D / 2 + 0.45, 9, 1.9, { bg: '#ffd34d', fg: '#c0303a' });
  K.signBoard(scene, 'BE KIND :)', cx + 19, 11.2, cz - D / 2 + 0.45, 9, 1.9, { bg: '#3ecf8e', fg: '#ffffff' });
  ceilingLights(scene, cx, cz, H, [[-18, 0], [0, 0], [18, 0]]);
  S.fillH = new THREE.PointLight(0xfff0d8, 10, 60, 1.2); S.fillH.position.set(cx, 11, cz + 3); scene.add(S.fillH);
}
function schoolCast(scene, S) {
  cast(scene, S, [['me', ME], ['tyler', TYLER], ['pratt', PRATT], ['penny', PENNY], ['lady', LUNCHLADY], ...KIDS.map((o, k) => ['k' + k, o])]);
  S.kids = KIDS.map((_, k) => S['k' + k]);
  S.myTray = S.hold(S.me, tray(), 'R', [0.6, -2.0, 0.9], [Math.PI / 2, 0, 0]);
  S.kidTrays = [0, 1, 2, 3, 4].map((k) => S.hold(S.kids[k], tray(), 'R', [0.6, -2.0, 0.9], [Math.PI / 2, 0, 0]));
  S.myPencil = S.hold(S.me, pencil(0.5), 'R', [0, -2.1, 0.25], [Math.PI / 2, 0, 0]);
  S.chalkP = S.hold(S.pratt, (() => { const g = new THREE.Group(); box(g, 0.14, 0.6, 0.14, 0xffffff, 0, 0, 0, { r: 0.04 }); return g; })(), 'R', [0, -2.1, 0.2], [Math.PI / 2, 0, 0]);
  for (const [k, look] of [['shMe', ME], ['shTyler', TYLER], ['shPratt', PRATT], ['shK0', KIDS[0]], ['shK1', KIDS[1]], ['shK2', KIDS[2]], ['shK3', KIDS[3]]]) shadeOf(S, k, look);
  S.shPillow = S.shPratt.prop(pillow(), 'head', [0, 0.5, 1.3]);
  S.shPencil = S.shMe.prop(pencil(1.0), 'L', [0, -2.15, 0.2], [0, 0, -Math.PI / 2]);
  S.shTray = S.shMe.prop(tray(), 'R', [0.6, -2.0, 0.9], [Math.PI / 2, 0, 0]);
  S.shKTrays = ['shK0', 'shK1', 'shK2', 'shK3'].map((k) => S[k].prop(tray(), 'R', [0.6, -2.0, 0.9], [Math.PI / 2, 0, 0]));
}
export function makeSchool() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.background = new THREE.Color(0x2a2620);
  indoorLights(scene, S, { hemi: 1.1, sun: 1.5 });
  classroom(scene, S); lunchroom(scene, S); hallway(scene, S);
  schoolCast(scene, S);
  fxInto(scene, S);
  // shadows on the classroom's back wall (faces -z), its front wall (faces +z), the lunch room's back wall, the hallway's
  S.onBack = (h, x, s = 1, o = {}) => h.wall(CLASS[0] + x, 0, CLASS[1] + BACKZ, Math.PI, s, o);
  S.onFront = (h, x, s = 1, o = {}) => h.wall(CLASS[0] + x, 0, CLASS[1] + FRONTZ, 0, s, o);
  S.onCaf = (h, x, s = 1, o = {}) => h.wall(CAF[0] + x, 0, CAF[1] - 14.7, 0, s, o);
  S.onHall = (h, x, s = 1, o = {}) => h.wall(HALL[0] + x, 0, HALL[1] - 8.7, 0, s, { off: 0.42, ...o });
  S.onLockers = (h, x, s = 1, o = {}) => h.wall(HALL[0] + x, 0, HALL[1] - 7.1, 0, s, o);
  S.reset = () => { S.hideCast(); S.fxClear(); S.board('lesson'); S.signup(0); S.testPaper.visible = false; S.light(0, 0, 60, 10); };
  S.reset();
  return S;
}

// ======================= HOME: the kitchen and the fridge =======================
// the fridge (front face at FRIDGE z when shut): the shell, a lit inside (white, three shelves, food), and a door hinged on
// its left edge that swings open toward the room. S.fridge.open(k) 0..1 also turns the light on.
function fridge(scene, S) {
  const [fx, fz] = FRIDGE, W = 5.8, H = 10.6, D = 4.0, t = 0.35;
  const g = new THREE.Group(); g.position.set(fx, 0, fz); scene.add(g);
  const shell = mat(0xf2f4f6, { roughness: 0.35, metalness: 0.15 });
  const inside = new THREE.MeshStandardMaterial({ color: 0xf4f8fc, roughness: 0.6, emissive: 0xeaf4ff, emissiveIntensity: 0 });
  box(g, t, H, D, 0, -W / 2 + t / 2, H / 2, -D / 2, { r: 0.05, material: shell });
  box(g, t, H, D, 0, W / 2 - t / 2, H / 2, -D / 2, { r: 0.05, material: shell });
  box(g, W, t, D, 0, 0, H - t / 2, -D / 2, { r: 0.05, material: shell });
  box(g, W, 0.9, D, 0, 0, 0.45, -D / 2, { r: 0.05, material: shell });
  // the inside: back panel (the shadow lives here), liner, shelves
  const back = new THREE.Mesh(new THREE.BoxGeometry(W - 2 * t, H - t - 0.9, 0.3), inside); back.position.set(0, (H - t + 0.9) / 2, -D + 0.15); back.receiveShadow = false; g.add(back);
  S.fridgeBackZ = fz - D + 0.3;
  for (const y of [3.4, 5.9, 8.2]) box(g, W - 2 * t - 0.05, 0.12, D - 0.6, 0xdff0ff, 0, y, -D / 2 - 0.1, { r: 0.02, receive: false, matOpts: { roughness: 0.15, transparent: true, opacity: 0.75 } });
  box(g, W - 2 * t - 0.1, 1.4, 0.15, 0xdff0ff, 0, 1.6, -0.5, { r: 0.04, matOpts: { transparent: true, opacity: 0.6 } });
  // food: a pie (shelf 1), a cake and milk (shelf 2), a jelly and eggs (shelf 3)
  const pie = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.75, 0.4, 18), mat(0xd89a4a, { roughness: 0.7 })); pie.position.set(1.2, 3.68, -1.4); g.add(pie);
  const cake = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.9, 18), mat(0x7a4a2a, { roughness: 0.6 })); cake.position.set(-1.4, 6.42, -1.2); g.add(cake);
  const ic = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.18, 18), mat(0xffb3d1)); ic.position.set(-1.4, 6.9, -1.2); g.add(ic);
  box(g, 0.7, 1.4, 0.7, 0xffffff, 1.6, 6.66, -1.0, { r: 0.08 }); box(g, 0.72, 0.3, 0.72, 0x2f8fd6, 1.6, 7.2, -1.0, { r: 0.06 });
  const jel = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.7, 0.8, 14), new THREE.MeshStandardMaterial({ color: 0x3ecf8e, roughness: 0.15, transparent: true, opacity: 0.85 })); jel.position.set(1.4, 8.66, -1.3); g.add(jel);
  for (let k = 0; k < 4; k++) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), mat(0xfff4e0)); e.scale.set(1, 1.25, 1); e.position.set(-1.8 + k * 0.5, 8.55, -0.8); g.add(e); }
  S.fridgeLight = new THREE.PointLight(0xf4faff, 0, 16, 1.2); S.fridgeLight.position.set(fx, H - 1.6, fz - 1.0); scene.add(S.fridgeLight);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0 })); bulb.position.set(0, H - t - 0.4, -D + 0.8); g.add(bulb);
  // the door: pivot at its left edge
  const door = new THREE.Group(); door.position.set(fx - W / 2, 0, fz); scene.add(door);
  box(door, W, H - 0.1, 0.55, 0, W / 2, H / 2, 0.27, { r: 0.12, material: shell });
  box(door, 0.3, 3.6, 0.4, 0xc8ccd2, W - 0.6, H * 0.62, 0.7, { r: 0.1, matOpts: { metalness: 0.6, roughness: 0.3 } });
  for (const y of [3.2, 6.0]) box(door, W - 1.0, 0.7, 0.6, 0xe8f2fa, W / 2, y, -0.3, { r: 0.08 });
  for (let k = 0; k < 3; k++) box(door, 0.4, 1.2, 0.4, [0x3ecf8e, 0xe0453a, 0xffd34d][k], 1.2 + k * 1.4, 6.95, -0.3, { r: 0.12 });
  // magnets and a "DIET!" note on the front
  const note = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.8), new THREE.MeshStandardMaterial({ map: posterTex(['DIET!', '🥗'], '#fff1a0', '#c0303a', 200, 200), roughness: 0.9 })); note.position.set(W / 2 - 0.6, 7.3, 0.57); note.rotation.z = 0.08; door.add(note);
  for (const [x, y, c] of [[1.0, 8.6, 0xe0453a], [3.6, 5.2, 0x2f8fd6], [1.6, 4.0, 0xffd34d]]) box(door, 0.5, 0.5, 0.15, c, x, y, 0.6, { r: 0.2 });
  S.fridge = {
    door,
    open: (k) => { k = clamp(k); door.rotation.y = -1.95 * k; inside.emissiveIntensity = 0.04 * k; bulb.material.emissiveIntensity = 1.5 * k; S.fridgeLight.intensity = 5 * k; },
  };
}
function kitchen(scene, S) {
  const [cx, cz] = KIT, W = 36, D = 28, H = 15;
  room6(scene, cx, cz, { W, D, H, wall: 0xfff1d6, floor: 'tile', floorColor: 0xfff8ee, recv: { back: false } });
  const bz = cz - D / 2 + 0.3;
  // cabinets along the back wall, right; the window over the sink
  box(scene, 16, 3.4, 3.1, 0x7fc6c0, cx + 8, 1.7, bz + 1.6, { r: 0.08 }); box(scene, 16.4, 0.3, 3.5, 0xf4f4f0, cx + 8, 3.5, bz + 1.7, { r: 0.05 });
  box(scene, 7, 3.8, 1.6, 0x7fc6c0, cx + 13, 11.0, bz + 0.85, { r: 0.08 });
  fakeWindow(scene, cx + 5, 8.6, bz + 0.02, 0, 6, 4.6);
  box(scene, 3.0, 0.2, 2.0, 0xc8ccd2, cx + 5, 3.66, bz + 1.7, { r: 0.05, matOpts: { metalness: 0.6, roughness: 0.3 } });
  fridge(scene, S);
  // Dad's table and chairs (he sits behind it, facing +z)
  K.table(scene, cx + DTABLE[0], cz + DTABLE[1], { W: 9, D: 5.5, H: 3.4, color: 0x9a6a43, cloth: 0xffffff });
  for (const [x, z, ry] of [[DTABLE[0], DTABLE[1] - 3.6, 0], [DTABLE[0] + 5.6, DTABLE[1], -Math.PI / 2]]) K.chair(scene, cx + x, cz + z, ry, 0xc0703a);
  S.salad = saladBowl(scene, cx + DTABLE[0], 3.55, cz + DTABLE[1] - 1.2);
  box(scene, 1.0, 1.4, 0.6, 0xffffff, cx + DTABLE[0] + 2.6, 4.25, cz + DTABLE[1] - 1.4, { r: 0.05 });   // a "diet" water bottle... a glass of water
  K.rug(scene, cx - 4, cz + 5, 12, 8, 0x5fb8e8);
  K.frame(scene, cx - 2, 9.6, bz + 0.1, 3.6, 2.6, 0x8a5a3a, '#ff9cc0');
  S.kitLamp = new THREE.PointLight(0xffe0b0, 14, 36, 1.3); S.kitLamp.position.set(cx + 2, 12.5, cz + 2); scene.add(S.kitLamp);
}
export function makeHome() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.background = new THREE.Color(0x2a2620);
  indoorLights(scene, S, { hemi: 1.1, sun: 1.3 });
  kitchen(scene, S);
  cast(scene, S, [['dad', DAD], ['me', ME]]);
  S.fork = S.hold(S.dad, fork(), 'R', [0, -2.05, 0.25], [0.3, 0, 0]);
  S.carrot = S.hold(S.dad, (() => { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.2, 8), mat(0xff8a1a)); c.rotation.x = Math.PI; c.position.y = -0.5; g.add(c);
    const l = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.5, 6), mat(0x3ecf8e)); l.position.y = 0.3; g.add(l); return g; })(), 'L', [0, -2.1, 0.3], [Math.PI / 2, 0, 0]);
  shadeOf(S, 'shDad', DAD);
  S.shStick = S.shDad.prop(drumstick(1.1), 'R', [0, -2.15, 0.4], [0, 0, 0.4]);
  S.shStick2 = S.shDad.prop(drumstick(1.1), 'L', [0, -2.15, 0.4], [0, 0, -0.4]);
  fxInto(scene, S);
  S.inFridge = (h, x, y, s = 1, o = {}) => h.wall(FRIDGE[0] + x, y, S.fridgeBackZ, 0, s, { off: 0.25, ...o });
  S.reset = () => { S.hideCast(); S.fxClear(); S.fridge.open(0); S.light(0, 0, 40, 50); };
  S.reset();
  return S;
}

// ======================= SHOW: the auditorium on talent show night =======================
const beamTex = () => once('beam', () => canvasTex(64, 256, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0.08)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}, { srgb: false }));
// a light beam: a soft cone from `from` to `to`, end radius r
function beam(scene, color, r0 = 0.5) {
  const geo1 = new THREE.CylinderGeometry(0.02, 1, 1, 40, 1, true); geo1.translate(0, -0.5, 0);
  const m = new THREE.MeshBasicMaterial({ color, map: beamTex(), transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false });
  const mesh = new THREE.Mesh(geo1, m); mesh.visible = false; mesh.renderOrder = 5; scene.add(mesh);
  const up = new THREE.Vector3(0, -1, 0), d = new THREE.Vector3();
  mesh.aim = (from, to, r, op) => {
    d.set(to[0] - from[0], to[1] - from[1], to[2] - from[2]); const L = d.length(); d.normalize();
    mesh.position.set(...from); mesh.quaternion.setFromUnitVectors(up, d); mesh.scale.set(r, L, r); m.opacity = op; mesh.visible = op > 0.003;
  };
  return mesh;
}
// the main curtain: velvet with deep folds (faces +z; its front at z)
function curtain(p, x0, x1, y0, y1, z, color = 0xa8142c, amp = 0.5, wl = 2.6) {
  const W = x1 - x0, H = y1 - y0, nx = Math.round(W / wl * 10);
  const g = new THREE.PlaneGeometry(W, H, nx, 8); const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i); const sway = 1 + 0.15 * (y / H); pos.setZ(i, amp * Math.cos((x / wl) * Math.PI * 2) * sway - amp); }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, roughness: 0.78, metalness: 0.0, side: THREE.DoubleSide }));
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, z); m.receiveShadow = false; m.castShadow = false; p.add(m);
  return m;
}
function auditorium(scene, S) {
  const [cx, cz] = AUD, W = 54, D = 88, H = 34, z0 = -46, z1 = 42;
  const wallM = new THREE.MeshStandardMaterial({ color: 0x4a2a52, roughness: 0.9 });
  const sideM = new THREE.MeshStandardMaterial({ color: 0xc89a94, roughness: 0.92 });
  const add = (w, h, d, x, y, z, m, rc = true) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(cx + x, y, cz + z); b.receiveShadow = rc; scene.add(b); return b; };
  add(W, 0.4, D, 0, -0.2, (z0 + z1) / 2, new THREE.MeshStandardMaterial({ map: K.carpetTex('#5a1a2a'), roughness: 0.95 }));
  add(W, 0.6, D, 0, H + 0.3, (z0 + z1) / 2, mat(0x1a1420));
  add(0.6, H, D, -W / 2, H / 2, (z0 + z1) / 2, sideM, false); add(0.6, H, D, W / 2, H / 2, (z0 + z1) / 2, sideM, false);
  add(W, H, 0.6, 0, H / 2, z0, wallM); add(W, H, 0.6, 0, H / 2, z1, wallM);
  // dark wainscot and pilasters on the side walls; sconces
  for (const sx of [-1, 1]) {
    add(0.3, 5, D, sx * (W / 2 - 0.45), 2.5, (z0 + z1) / 2, mat(0x3a1a2a), false);
    for (const z of [-14, 6, 26]) { add(1.2, H, 1.6, sx * (W / 2 - 0.9), H / 2, z, mat(0x5a3a5a), false);
      const sc = new THREE.Mesh(new THREE.SphereGeometry(0.7, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xffe6b0, emissive: 0xffc870, emissiveIntensity: 1.3 }));
      sc.rotation.z = sx * Math.PI / 2; sc.position.set(cx + sx * (W / 2 - 1.6), 14, cz + z); scene.add(sc); }
  }
  // the stage
  const SW = 50, sz0 = z0, sz1 = STAGEZ;
  add(SW, STAGEY, sz1 - sz0, 0, STAGEY / 2, (sz0 + sz1) / 2, new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xc8a070, roughness: 0.55 }));
  add(SW + 0.2, STAGEY - 0.4, 0.3, 0, (STAGEY - 0.4) / 2, sz1 + 0.05, mat(0x2a1420));
  box(scene, SW + 0.6, 0.35, 0.8, 0xd8a840, cx, STAGEY - 0.1, cz + sz1 + 0.1, { r: 0.05, matOpts: { metalness: 0.5, roughness: 0.35 } });
  for (let k = 0; k < 18; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffd890, emissiveIntensity: 1.4 })); b.position.set(cx - 23 + k * 2.7, STAGEY + 0.15, cz + sz1 - 0.6); scene.add(b); }
  for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) box(scene, 4, (k + 1) * STAGEY / 4, 1.2, 0x3a1a2a, cx + sx * 21.5, (k + 1) * STAGEY / 8, cz + sz1 + 0.6 + (3 - k) * 1.2, { r: 0.03 });
  // the proscenium and the curtain; a valance with the banner
  const gold = mat(0xd8a840, { metalness: 0.55, roughness: 0.35 });
  for (const sx of [-1, 1]) { box(scene, 3.2, H, 3.2, 0x6a1a2a, cx + sx * 26, H / 2, cz + CURTZ + 2.6, { r: 0.1 }); box(scene, 0.4, H - 2, 3.3, 0, cx + sx * 24.5, H / 2, cz + CURTZ + 2.6, { r: 0.05, material: gold }); }
  box(scene, W, 4.4, 3.2, 0x6a1a2a, cx, H - 2.2, cz + CURTZ + 2.6, { r: 0.1 }); box(scene, W - 4, 0.4, 3.3, 0, cx, H - 4.6, cz + CURTZ + 2.6, { r: 0.05, material: gold });
  S.curtain = curtain(scene, cx - 24.5, cx + 24.5, STAGEY, H - 4.4, cz + CURTZ, 0xa8142c, 0.45, 2.6);
  S.curtainFront = cz + CURTZ;   // the folds' front (the shadow goes just in front)
  box(scene, 49, 0.55, 0.6, 0, cx, STAGEY + 0.4, cz + CURTZ + 0.1, { r: 0.1, material: gold });
  const val = curtain(scene, cx - 24.5, cx + 24.5, H - 8.6, H - 4.4, cz + CURTZ + 1.6, 0x8a1024, 0.35, 1.8);
  box(scene, 49, 0.4, 0.5, 0, cx, H - 8.5, cz + CURTZ + 1.75, { r: 0.08, material: gold });
  K.signBoard(scene, 'TALENT SHOW', cx, H - 6.4, cz + CURTZ + 2.3, 20, 2.8, { bg: '#2b1a5a', fg: '#ffd34d', border: '#ffd34d' });
  // the podium (the principal's), stage left
  K.podium(scene, cx - 17, cz + CURTZ + 6.5, 0.45, { color: 0x5a2a1a, seal: '#2b1a5a' });
  S.podium = [cx - 17, cz + CURTZ + 6.5];
  // the seats: raked rows (InstancedMesh: cushion, back, arms)
  const N = ROWS * SEATX.length;
  const cushion = new THREE.InstancedMesh(rbox(2.2, 0.55, 2.0, 0.15), mat(0xa01828, { roughness: 0.85 }), N);
  const back = new THREE.InstancedMesh(rbox(2.2, 2.6, 0.45, 0.15), mat(0xa01828, { roughness: 0.85 }), N);
  const arm = new THREE.InstancedMesh(rbox(0.3, 1.1, 2.0, 0.08), mat(0x2a1420), N);
  const M = new THREE.Matrix4();
  let i = 0;
  for (let r = 0; r < ROWS; r++) {
    const y = rowY(r), z = rowZ(r);
    if (r) add(W - 1, y, ROWDZ, 0, y / 2, z, new THREE.MeshStandardMaterial({ map: K.carpetTex('#5a1a2a'), roughness: 0.95 }));
    for (const x of SEATX) {
      M.makeTranslation(cx + x, y + 1.5, cz + z); cushion.setMatrixAt(i, M);
      M.makeTranslation(cx + x, y + 2.75, cz + z + 1.0); back.setMatrixAt(i, M);
      M.makeTranslation(cx + x + 1.25, y + 1.9, cz + z); arm.setMatrixAt(i, M);
      i++;
    }
  }
  for (const m of [cushion, back, arm]) { m.castShadow = true; m.receiveShadow = true; scene.add(m); }
  // the booth at the back: the spotlight
  box(scene, 14, 4, 4, 0x1a1420, cx, 32, cz + z1 - 2, { r: 0.1 });
  const can = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.3, 3.0, 16), mat(0x2a2a30, { metalness: 0.5, roughness: 0.4 })); can.position.set(cx, 32.6, cz + z1 - 4.4); can.rotation.x = -1.25; scene.add(can);
  S.spotFrom = [cx, 32.4, cz + z1 - 5.6];
  // the lighting truss over the stage front, with three color cans
  box(scene, 44, 0.6, 0.6, 0x2a2a30, cx, 30, cz + STAGEZ + 2, { r: 0.05 });
  S.trussCans = [-15, 0, 15].map((x) => [cx + x, 29.3, cz + STAGEZ + 2]);
  for (const [x, y, z] of S.trussCans) { const c2 = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.7, 1.4, 12), mat(0x1a1a1e)); c2.position.set(x, y, z); scene.add(c2); }
}
// the audience: real people in some seats (front rows, Tyler's row), simple stand-ins everywhere else
function audience(scene, S) {
  const r = rng(31);
  const taken = new Set(S.realSeats.map(([rr, k]) => rr * 100 + k));
  const empty = new Set([[2, 0], [5, 15], [7, 3], [9, 0], [9, 15], [11, 7], [12, 0], [12, 1], [12, 14], [12, 15], [10, 12], [6, 8], [4, 15]].map(([a, b]) => a * 100 + b));
  const seats = [];
  for (let rr = 0; rr < ROWS; rr++) for (let k = 0; k < SEATX.length; k++) { const id = rr * 100 + k; if (!taken.has(id) && !empty.has(id)) seats.push([rr, k]); }
  const n = seats.length;
  S.crowdN = n + S.realSeats.length;
  const skins = [0xf3c9a2, 0xe3b48b, 0xc68e62, 0x8a5a3a, 0xf6d2b0, 0x9c6a45];
  const shirts = [0xe0453a, 0x2f8fd6, 0x3ecf8e, 0xffd34d, 0xb68cf0, 0xff8a3d, 0x6ac8ff, 0xff6f91, 0xffffff, 0x3a3a4a];
  const hairs = [0x15110e, 0x3a2416, 0x7a3a1a, 0xd8a040, 0xd8692a, 0x8a8a8a, 0x2a1a10];
  const torso = new THREE.InstancedMesh(rbox(1.9, 1.95, 1.0, 0.2), mat(0xffffff, { roughness: 0.8 }), n);
  const headM = new THREE.InstancedMesh(rbox(1.25, 1.25, 1.2, 0.3), mat(0xffffff, { roughness: 0.6 }), n);
  const hairM = new THREE.InstancedMesh(rbox(1.38, 0.6, 1.36, 0.25), mat(0xffffff, { roughness: 0.85 }), n);
  const faceM = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.0, 0.96), new THREE.MeshStandardMaterial({ map: faceTexture('smile'), transparent: true, alphaTest: 0.35, roughness: 0.6 }), n);
  const handM = new THREE.InstancedMesh(rbox(0.5, 0.55, 0.5, 0.18), mat(0xffffff, { roughness: 0.6 }), n * 2);
  const C = new THREE.Color();
  const people = seats.map(([rr, k], j) => {
    const s = r() < 0.45 ? 0.62 + r() * 0.08 : 0.94 + r() * 0.1, skin = skins[Math.floor(r() * skins.length)];
    torso.setColorAt(j, C.setHex(shirts[Math.floor(r() * shirts.length)])); headM.setColorAt(j, C.setHex(skin)); hairM.setColorAt(j, C.setHex(hairs[Math.floor(r() * hairs.length)]));
    handM.setColorAt(2 * j, C.setHex(skin)); handM.setColorAt(2 * j + 1, C.setHex(skin));
    return { x: AUD[0] + SEATX[k] + (r() - 0.5) * 0.2, y: rowY(rr) + 1.78, z: AUD[1] + rowZ(rr) - 0.1, s, ph: r() * 6.28, rr, k };
  });
  for (const m of [torso, headM, hairM, faceM, handM]) { m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); }
  const Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), SC = new THREE.Vector3(), Mx = new THREE.Matrix4();
  const put = (im, j, x, y, z, s, ry = Math.PI, rx = 0) => { E.set(rx, ry, 0, 'YXZ'); Q.setFromEuler(E); P.set(x, y, z); SC.set(s, s, s); Mx.compose(P, Q, SC); im.setMatrixAt(j, Mx); };
  // mode: 'still' | 'clap' | 'cheer' | 'lean' (lean in, watching); k (0..1) how many join in (from the front)
  S.crowd = (T, mode = 'still', k = 1, bpm = 120) => {
    people.forEach((p, j) => {
      const on = (mode !== 'still') && ((p.rr + p.k * 0.37) % 13) / 13 < k;
      const beat = T * bpm / 60 * Math.PI * 2;
      const bob = on && mode === 'cheer' ? Math.abs(Math.sin(beat / 2 + p.ph)) * 0.25 * p.s : 0;
      const lean = mode === 'lean' ? 0.12 : 0;
      const ty = p.y + 1.0 * p.s + bob, tz = p.z - lean * p.s;
      put(torso, j, p.x, ty, tz, p.s, Math.PI, -lean);
      const hy = p.y + 2.62 * p.s + bob, hz = p.z - lean * 2.2 * p.s + (mode === 'lean' ? -0.15 : 0);
      put(headM, j, p.x, hy, hz, p.s); put(hairM, j, p.x, hy + 0.5 * p.s, hz + 0.02, p.s);
      put(faceM, j, p.x, hy - 0.02 * p.s, hz - 0.61 * p.s, p.s);
      let ax = 0.55, ay = 0.25, az = -0.75;
      if (on && mode === 'clap') { const c = Math.abs(Math.sin(beat / 2 + p.ph * 0.15)); ax = 0.08 + 0.34 * c; ay = 1.45; az = -1.0; }
      if (on && mode === 'cheer') { ax = 1.05; ay = 3.4 + 0.25 * Math.sin(beat + p.ph); az = -0.35; }
      put(handM, 2 * j, p.x - ax * p.s, p.y + ay * p.s + bob, p.z + az * p.s, p.s); put(handM, 2 * j + 1, p.x + ax * p.s, p.y + ay * p.s + bob, p.z + az * p.s, p.s);
    });
    for (const m of [torso, headM, hairM, faceM, handM]) m.instanceMatrix.needsUpdate = true;
  };
  S.crowd(0);
}
function showLights(scene, S) {
  scene.background = new THREE.Color(0x0a0810);
  S.hemi = new THREE.HemisphereLight(0x8a7ab0, 0x2a1a24, 0.55); scene.add(S.hemi);
  // the stage wash (warm, from the front, high); it casts shadows on the stage floor
  S.wash = new THREE.DirectionalLight(0xffe2c0, 0.8); S.wash.position.set(AUD[0] + 6, 46, AUD[1] + 10); S.wash.target.position.set(AUD[0], STAGEY, AUD[1] + CURTZ + 6);
  S.wash.castShadow = true; S.wash.shadow.mapSize.set(2048, 2048); S.wash.shadow.bias = -0.0004; S.wash.shadow.normalBias = 0.03;
  Object.assign(S.wash.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 200 }); scene.add(S.wash); scene.add(S.wash.target);
  // the house: a soft light over the seats, and the spill from the stage onto the front rows
  S.house = new THREE.PointLight(0xffd8b0, 12, 90, 1.0); S.house.position.set(AUD[0], 26, AUD[1] + 8); scene.add(S.house);
  S.spill = new THREE.PointLight(0xffe0c0, 10, 45, 1.2); S.spill.position.set(AUD[0], 9, AUD[1] + STAGEZ + 1); scene.add(S.spill);
  // Tyler's wall (the right side wall by row 3)
  S.sideLamp = new THREE.PointLight(0xffd8a8, 16, 30, 1.2); S.sideLamp.position.set(AUD[0] + 18, 10, AUD[1] + rowZ(3) + 4); scene.add(S.sideLamp);
  // the spotlight from the booth: a pool on me and the curtain behind me; its beam
  S.spot = new THREE.SpotLight(0xfff4e2, 0, 0, 0.17, 0.35, 0); S.spot.position.set(...S.spotFrom); S.spot.castShadow = true; S.spot.shadow.mapSize.set(1024, 1024); S.spot.shadow.bias = -0.0005;
  S.spotTo = [AUD[0] + SPOT[0], 11, AUD[1] + CURTZ]; S.spot.target.position.set(...S.spotTo); scene.add(S.spot); scene.add(S.spot.target);
  S.spotBeam = beam(scene, 0xfff0d0, 0.9);
  // three color lights from the truss, for the dance
  S.colors = [0xff4fa8, 0x4fd8ff, 0xffd84f].map((c, k) => {
    const L = new THREE.SpotLight(c, 0, 0, 0.3, 0.5, 0); L.position.set(...S.trussCans[k]); scene.add(L); scene.add(L.target);
    return { L, beam: beam(scene, c, 0.5), c };
  });
}
function showCast(scene, S) {
  // real people: [key, look, row, seat]
  const real = [['penny', PENNY, 0, 7], ['k0', KIDS[0], 0, 5], ['k1', KIDS[1], 0, 6], ['k2', KIDS[2], 0, 9], ['k3', KIDS[3], 0, 10], ['a0', ADULTS[0], 1, 5], ['a1', ADULTS[1], 1, 6],
    ['a2', ADULTS[2], 1, 9], ['a3', ADULTS[3], 1, 10], ['k4', KIDS[4], 0, 4], ['a4', ADULTS[4], 1, 8], ['k5', KIDS[5], 1, 7], ['tyler', TYLER, 3, 15], ['k6', KIDS[6], 3, 14], ['a5', ADULTS[5], 3, 13], ['k7', KIDS[7], 0, 8]];
  S.realSeats = real.map(([, , rr, k]) => [rr, k]);
  cast(scene, S, [['me', ME], ['principal', PRINCIPAL], ['pratt', PRATT], ...real.map(([k, o]) => [k, o])]);
  S.seatOf = {}; real.forEach(([k, , rr, kk]) => (S.seatOf[k] = [rr, kk]));
  S.mic = S.hold(S.principal, microphone(), 'R', [0, -2.05, 0.35], [Math.PI / 2 - 0.3, 0, 0]);
  S.clip = S.hold(S.principal, clipboard(), 'L', [0, -2.0, 0.4], [-0.3, 0, 0]);
  S.trophy = S.hold(S.penny, trophy(0.62), 'L', [0, -2.0, 0.4], [-Math.PI / 2, 0, 0]);
  S.ribbon = S.hold(S.me, (() => { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.08, 16), mat(0x2f8fd6)); c.rotation.x = Math.PI / 2; g.add(c);
    for (const sx of [-0.18, 0.18]) box(g, 0.24, 0.8, 0.04, 0x2f8fd6, sx, -0.6, 0, { r: 0.02 }); return g; })(), 'R', [0, -2.15, 0.3], [-Math.PI / 2, 0, 0]);
  S.chickens = Array.from({ length: 5 }, () => { const c = rubberChicken(); c.scale.setScalar(0.85); c.visible = false; scene.add(c); return c; });
  S.chickBag = (() => { const g = new THREE.Group(); box(g, 1.4, 1.2, 1.0, 0x3ecf8e, 0, 0.6, 0, { r: 0.2 }); for (let k = 0; k < 3; k++) { const c = rubberChicken(); c.scale.setScalar(0.5); c.position.set(-0.3 + k * 0.3, 1.35, 0); c.rotation.z = 1.1 + k * 0.3; g.add(c); } g.visible = false; scene.add(g); return g; })();
  shadeOf(S, 'shMe', ME); shadeOf(S, 'shTyler', TYLER);
}
export function makeShow() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  showCast(scene, S);
  auditorium(scene, S);
  showLights(scene, S);
  audience(scene, S);
  fxInto(scene, S);
  S.seat = (c, pose = {}, face = 'smile') => {
    const [rr, k] = S.seatOf[c === S.tyler ? 'tyler' : Object.keys(S.seatOf).find((q) => S[q] === c)];
    const s = c.o.scale ?? 1, top = rowY(rr) + 1.78;
    return S.put(c, AUD[0] + SEATX[k], AUD[1] + rowZ(rr) - 0.15, Math.PI, { sit: true, armL: [-0.5, 0, 0.1], armR: [-0.5, 0, -0.1], ...pose }, face, top - 1.36 * s);
  };
  S.seatPos = (c) => { const key = Object.keys(S.seatOf).find((q) => S[q] === c); const [rr, k] = S.seatOf[key]; return [AUD[0] + SEATX[k], rowY(rr) + 1.78, AUD[1] + rowZ(rr)]; };
  // the giant shadow on the curtain (and Tyler's on the side wall)
  S.onCurtain = (h, x, s = 1, o = {}) => h.wall(AUD[0] + x, STAGEY + 0.6, S.curtainFront, 0, s, { off: 0.25, flat: 0.05, ...o });
  S.onSide = (h, z, y, s = 1, o = {}) => h.wall(AUD[0] + 26.7, y, AUD[1] + z, -Math.PI / 2, s, o);
  // the spotlight: k 0..1 (pops on), radius of the pool at me
  S.spotOn = (k, op = 0.16) => {
    S.spot.intensity = 2.3 * k;
    S.spotBeam.aim(S.spotFrom, S.spotTo, 12.0, op * k);
  };
  // the dance lights: k 0..1, T for the sweep
  S.party = (k, T) => {
    S.colors.forEach(({ L, beam: b }, j) => {
      const sw = Math.sin(T * 1.3 + j * 2.1), tx = AUD[0] + (j - 1) * 9 + sw * 7, ty = STAGEY + 7 + 3 * Math.sin(T * 0.9 + j), tz = S.curtainFront;
      L.intensity = 5 * k; L.target.position.set(tx, ty, tz);
      b.aim(L.position.toArray(), [tx, ty - 2, tz + 1], 5.2, 0.13 * k);
    });
  };
  S.house0 = S.house.intensity;
  S.reset = () => {
    S.hideCast(); S.fxClear(); S.spotOn(0); S.party(0, 0); S.house.intensity = S.house0; S.wash.intensity = 0.8;
    for (const c of S.chickens) c.visible = false; S.chickBag.visible = false; S.crowd(0, 'still');
  };
  S.reset();
  return S;
}
