// Sets for "In This Town - The Blank Map" (Part 33). On your tenth birthday a treasure map falls out of the sky.
// One 'town' set, sunny, turning gold at the end (S.setMood(k): 0 day, 1 golden hour):
//   Main Street: our house (the birthday party on the front lawn: the table, the cake with ten candles, balloons,
//   bunting, presents; Grandpa's rocking chair on the porch), Tyler's house (the pirate chest in his yard), the bakery
//   (with its giant donut), the library (columns, steps), and the school with a cliff and a waterfall behind it.
//   The park: the playground (the slide tower over the sandbox), the duck pond, the creek nobody goes to (reeds, a
//   fallen log, mossy rocks, the frog) and its little red footbridge, and the oldest tree in town in the meadow beyond.
// Maps are parchment sheets with a live canvas: a line draws itself along a path (dashes, an ink tip) and little
// doodles appear where it passes (the bakery, a book, the creek, the frog, the waterfall, the bridge, the tree).
// Wherever I walk, a dotted golden line appears on the ground behind me (S.trail).
import * as THREE from 'three';
import { box, mat, geo, canvasTex, rng, clamp, lerp, glowSprite } from '/src/lib.js';
import { Character } from '/src/char.js';
import * as K from '/src/kit.js';

// ---------- the cast ----------
export const ME = { roblox: true, hoodie: true, skin: 0xf3c9a2, hair: 0x5a3416, hairStyle: 'messy', shirt: 0xf28c28, pants: 0x2a3a5a, jeans: true,
  sneakers: 0xffffff, sole: 0x2f8fd6, scale: 0.72 };
export const MIA = { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0x5a3416, hairStyle: 'long', hat: 'bow', hatColor: 0xff5c8a, shirt: 0xb68cf0,
  pants: 0x3f7ac8, jeans: true, sneakers: 0xffffff, sole: 0xff5c8a, scale: 0.8 };
export const BDAY = { roblox: true, tee: true, skin: 0xc68e62, hair: 0x1a1210, hairStyle: 'short', hat: 'paper', hatColor: 0x3ecf8e, shirt: 0xff6f91, pants: 0x2f3550,
  sneakers: 0xffffff, sole: 0xff6f91, scale: 0.7 };
export const TYLER = { roblox: true, skin: 0xe8b890, hair: 0x1a1a22, hairStyle: 'spiky', hat: 'beanie', hatColor: 0x8e44ad, shirt: 0xffd34d, jacket: 0x2b2b3a,
  pants: 0x3a3a4a, jeans: true, sneakers: 0x8e44ad, sole: 0xffffff, scale: 0.74 };
export const GRANDPA = { roblox: true, skin: 0xf0c8a0, hair: 0xeeeeee, hairStyle: 'short', mustache: 0xf4f4f4, glasses: true, shirt: 0xf2ead8,
  jacket: 0x8a6a4a, pants: 0x6a6a72, shoes: 0x5a3a24, sole: 0x2a1a10, hat: 'cap', hatColor: 0x7a6a58, scale: 0.97 };
export const ZOE = { roblox: true, tee: true, skin: 0x9c6a45, hair: 0x1f1610, hairStyle: 'ponytail', hat: 'headband', hatColor: 0x3ecf8e, shirt: 0xffd34d,
  pants: 0x2f5d8a, jeans: true, sneakers: 0x3ecf8e, sole: 0xffffff, scale: 0.7 };
const MOM = { roblox: true, skin: 0xf3c9a2, hair: 0x6a3a1a, hairStyle: 'long', shirt: 0x7fc6c0, pants: 0x3a3a5a, jeans: true, shoes: 0xffffff, sole: 0xdddddd, scale: 0.95 };
const KIDS = [
  { roblox: true, tee: true, skin: 0xc68e62, hair: 0x1a1210, hairStyle: 'afro', shirt: 0xff6f91, pants: 0x2f3550, sneakers: 0xffffff, sole: 0xff6f91, scale: 0.7 },
  { roblox: true, tee: true, skin: 0xf6d2b0, hair: 0xd8692a, hairStyle: 'bob', shirt: 0x3ecf8e, pants: 0x5a4a7a, jeans: true, sneakers: 0xffffff, sole: 0x3ecf8e, scale: 0.66 },
  { roblox: true, hoodie: true, skin: 0xe3b48b, hair: 0x2a1d14, hairStyle: 'buzz', shirt: 0x2f8fd6, pants: 0x2a2f3a, jeans: true, sneakers: 0xffd34d, sole: 0xffffff, scale: 0.7 },
  { roblox: true, tee: true, skin: 0x8a5a3a, hair: 0x15110e, hairStyle: 'curly', shirt: 0xe0453a, pants: 0x3f7ac8, jeans: true, sneakers: 0xffffff, sole: 0xe0453a, scale: 0.68 },
  { roblox: true, tee: true, skin: 0xf3d2b0, hair: 0xe0b050, hairStyle: 'ponytail', shirt: 0x58c4f0, pants: 0xff8fc0, sneakers: 0xffffff, sole: 0x58c4f0, scale: 0.64 },
];

// ---------- layout ----------
export const HOME = [0, -22];             // our house (front faces +z at z -22); the party is on the front lawn
export const TABLE = [0, -14.6];          // the party table (long along x)
export const TABLE_H = 2.4;
export const CAKE_DX = 2.0;            // the cake sits right of centre, so the birthday boy behind the table isn't hidden
export const PORCH = [-10, -18];          // Grandpa's rocking chair on the lawn, by the party
export const PORCH_RY = 0.55;
export const TY_H = [48, -22];            // Tyler's house
export const CHEST = [48, -15.5];         // the pirate chest in his yard (lid hinges at the back, opens toward +z)
export const BAKERY = [-62, -22];         // bakery front; the donut on its roof
export const DONUT = [-62, 25.5, -28];
export const LIB = [-104, -22];           // the library front (steps down to the sidewalk)
export const SCHOOL = [-158, -24];        // the school front
export const FALLS = [-158, -80];         // the waterfall (the foot of it; it falls from y FALLS_H) behind the school
export const FALLS_H = 30;
export const PLAY = [86, -46];            // the slide tower (platform at y 5.4); the sandbox under it
export const PLAT_Y = 5.4;
export const POND = [120, -50];
export const POND_R = 15;
export const CREEKZ = -50;                // the creek runs along x from the pond, east
export const BRIDGE = [152, -50];         // the footbridge (deck along z)
export const WILD = [186, -50];           // the creek nobody goes to: reeds, a log, rocks
export const FROG_ROCK = [184, -46.4];    // the frog's rock (top at y 1.3)
export const BENCH = [126, -33.4];          // a park bench facing +z, the pond behind it (where we lay the maps side by side)
export const OAK = [120, -112];           // the oldest tree in town
export const DIG = [120, -103.5];         // where the lines cross: in front of the oak, among the roots
export const PATHZ = -28;                 // the park path along x

// map coordinates (0..1 on the sheet; y down) of the places, and the paths drawn on the maps
export const MAPPT = { home: [0.5, 0.7], bakery: [0.32, 0.64], library: [0.18, 0.55], falls: [0.12, 0.26], creek: [0.78, 0.44], frog: [0.88, 0.5],
  bridge: [0.7, 0.36], tree: [0.52, 0.18] };
const P = MAPPT;
const MY_PATH = [P.home, [0.42, 0.72], P.bakery, [0.24, 0.64], P.library, [0.22, 0.74], [0.36, 0.84], [0.62, 0.82], [0.74, 0.62], P.creek, [0.84, 0.56], P.frog,
  [0.8, 0.62], [0.62, 0.56], [0.4, 0.44], [0.22, 0.36], P.falls, [0.24, 0.22], [0.42, 0.3], [0.58, 0.4], P.bridge, [0.62, 0.28], P.tree, [0.42, 0.16], [0.36, 0.26],
  [0.46, 0.3], P.tree, [0.6, 0.1], [0.7, 0.18], P.tree, [0.44, 0.08], [0.3, 0.14], [0.4, 0.22], P.tree];
const ZOE_PATH = [[0.92, 0.8], [0.84, 0.72], [0.9, 0.62], [0.74, 0.6], [0.66, 0.66], [0.6, 0.56], [0.7, 0.5], P.creek, [0.74, 0.4], P.bridge, [0.6, 0.38],
  [0.48, 0.3], P.tree, [0.62, 0.22], [0.72, 0.1], [0.58, 0.08], P.tree, [0.4, 0.12], [0.34, 0.2], [0.46, 0.24], P.tree, [0.66, 0.28], [0.68, 0.2], P.tree];
export const KAT = (place, kind = 'mine') => firstNear(pathInfo(kind === 'zoe' ? ZOE_PATH : MY_PATH), MAPPT[place]);
// where each doodle appears along MY path (fraction of its length), filled in by MapPaper
const DOODLES = [['home', P.home, 'home'], ['donut', P.bakery, 'bakery'], ['book', P.library, 'library'], ['falls', P.falls, 'waterfall!'],
  ['waves', P.creek, 'creek'], ['frog', P.frog, 'FROG!'], ['bridge', P.bridge, 'Zoe'], ['tree', P.tree, '']];
const ZOE_DOODLES = [['house', [0.92, 0.8], 'home'], ['waves', P.creek, 'creek'], ['bridge', P.bridge, 'him!'], ['tree', P.tree, '']];

// ---------- textures ----------
const TXC = {};
const once = (k, f) => (TXC[k] ??= f());
const V0 = new THREE.Vector3();
const EMOJI = "'Noto Color Emoji'";
const INK = '#5a3a1e';
// parchment: warm paper, darker burnt edges, a few stains; `old` is yellower and more worn
function parchment(g, w, h, seed = 1, old = false) {
  const r = rng(seed);
  g.fillStyle = old ? '#e2c98e' : '#f3e2b8'; g.fillRect(0, 0, w, h);
  for (let k = 0; k < 40; k++) {
    const x = r() * w, y = r() * h, rr = 20 + r() * 90;
    const gr = g.createRadialGradient(x, y, 0, x, y, rr);
    gr.addColorStop(0, old ? 'rgba(150,100,40,0.13)' : 'rgba(170,120,60,0.08)'); gr.addColorStop(1, 'rgba(170,120,60,0)');
    g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
  const e = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.32, w / 2, h / 2, Math.max(w, h) * 0.62);
  e.addColorStop(0, 'rgba(120,70,20,0)'); e.addColorStop(1, old ? 'rgba(110,60,15,0.7)' : 'rgba(130,80,30,0.5)');
  g.fillStyle = e; g.fillRect(0, 0, w, h);
  g.strokeStyle = old ? 'rgba(90,50,15,0.6)' : 'rgba(120,80,40,0.35)'; g.lineWidth = 6; g.strokeRect(14, 14, w - 28, h - 28);
}
// a compass rose (top right) and a faint grid: every map has them
function compass(g, x, y, s, a = 0.7) {
  g.save(); g.translate(x, y); g.globalAlpha = a; g.fillStyle = INK; g.strokeStyle = INK; g.lineWidth = 3;
  for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, -s); g.lineTo(s * 0.18, 0); g.lineTo(-s * 0.18, 0); g.closePath(); k % 2 ? g.stroke() : g.fill(); }
  g.beginPath(); g.arc(0, 0, s * 0.3, 0, 6.283); g.stroke();
  g.font = `900 ${Math.round(s * 0.42)}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('N', 0, -s * 1.3);
  g.restore();
}
function doodle(g, kind, x, y, s, a = 1, ink = INK) {
  g.save(); g.translate(x, y); g.globalAlpha = a; g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = Math.max(2, s * 0.09); g.lineJoin = g.lineCap = 'round';
  const L = (pts, close = false) => { g.beginPath(); pts.forEach(([px, py], i) => (i ? g.lineTo(px * s, py * s) : g.moveTo(px * s, py * s))); if (close) g.closePath(); g.stroke(); };
  if (kind === 'home' || kind === 'house') { L([[-0.5, 0.45], [-0.5, -0.05], [0, -0.5], [0.5, -0.05], [0.5, 0.45]], true); L([[-0.12, 0.45], [-0.12, 0.12], [0.12, 0.12], [0.12, 0.45]]); }
  else if (kind === 'donut') { g.beginPath(); g.arc(0, 0, s * 0.45, 0, 6.283); g.stroke(); g.beginPath(); g.arc(0, 0, s * 0.15, 0, 6.283); g.stroke(); for (let k = 0; k < 6; k++) { const q = k * 1.05; L([[Math.cos(q) * 0.3, Math.sin(q) * 0.3], [Math.cos(q) * 0.36, Math.sin(q) * 0.36 + 0.05]]); } }
  else if (kind === 'book') { L([[0, -0.3], [-0.5, -0.4], [-0.5, 0.35], [0, 0.45], [0.5, 0.35], [0.5, -0.4], [0, -0.3], [0, 0.45]]); L([[-0.38, -0.18], [-0.1, -0.12]]); L([[0.38, -0.18], [0.1, -0.12]]); }
  else if (kind === 'waves') { for (let k = -1; k <= 1; k++) { g.beginPath(); for (let i = 0; i <= 12; i++) { const px = -0.55 + i * 0.09, py = k * 0.28 + Math.sin(i * 1.3) * 0.07; i ? g.lineTo(px * s, py * s) : g.moveTo(px * s, py * s); } g.stroke(); } }
  else if (kind === 'frog') { g.beginPath(); g.ellipse(0, 0.08 * s, 0.5 * s, 0.34 * s, 0, 0, 6.283); g.stroke(); for (const sx of [-1, 1]) { g.beginPath(); g.arc(sx * 0.24 * s, -0.24 * s, 0.14 * s, 0, 6.283); g.stroke(); g.beginPath(); g.arc(sx * 0.24 * s, -0.24 * s, 0.04 * s, 0, 6.283); g.fill(); } L([[-0.2, 0.18], [0, 0.26], [0.2, 0.18]]); }
  else if (kind === 'falls') { L([[-0.55, 0.5], [-0.4, -0.45], [0.4, -0.45], [0.55, 0.5]]); for (const px of [-0.18, 0, 0.18]) L([[px, -0.4], [px, 0.42]]); L([[-0.3, 0.5], [0.3, 0.5]]); }
  else if (kind === 'bridge') { g.beginPath(); g.arc(0, 0.4 * s, 0.5 * s, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); L([[-0.48, 0.25], [-0.48, 0.0]]); L([[0.48, 0.25], [0.48, 0.0]]); }
  else if (kind === 'tree') { g.beginPath(); g.arc(0, -0.15 * s, 0.42 * s, 0, 6.283); g.stroke(); g.beginPath(); g.arc(-0.2 * s, -0.25 * s, 0.2 * s, 0, 6.283); g.stroke(); L([[-0.08, 0.25], [-0.1, 0.55]]); L([[0.08, 0.25], [0.1, 0.55]]); }
  else if (kind === 'slide') { L([[-0.4, 0.5], [-0.4, -0.3], [-0.1, -0.3], [-0.1, 0.5]]); L([[-0.1, -0.25], [0.5, 0.45]]); }
  else if (kind === 'chest') { L([[-0.5, 0.35], [-0.5, -0.1], [0.5, -0.1], [0.5, 0.35]], true); g.beginPath(); g.arc(0, -0.1 * s, 0.5 * s, Math.PI, 0); g.stroke(); L([[0, -0.1], [0, 0.1]]); }
  else if (kind === 'palm') { L([[0, 0.5], [0.05, -0.3]]); for (const q of [-2.6, -2.0, -1.1, -0.5]) L([[0.05, -0.3], [0.05 + Math.cos(q) * 0.45, -0.3 + Math.sin(q) * 0.3 + 0.15]]); }
  else if (kind === 'x') { g.strokeStyle = '#c0302a'; g.lineWidth = s * 0.18; L([[-0.4, -0.4], [0.4, 0.4]]); L([[0.4, -0.4], [-0.4, 0.4]]); }
  g.restore();
}
const label = (g, text, x, y, s, a = 1, ink = INK) => { if (!text) return; g.save(); g.globalAlpha = a; g.fillStyle = ink; g.font = `italic 700 ${s}px Georgia, serif`; g.textAlign = 'center'; g.fillText(text, x, y); g.restore(); };
// the arc length of a path, and the point at a fraction of it
function pathInfo(pts) {
  const seg = []; let L = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
  return { pts, seg, L };
}
function pointAt(info, f) {
  let d = clamp(f) * info.L;
  for (let i = 0; i < info.seg.length; i++) { if (d <= info.seg[i]) { const u = d / info.seg[i], a = info.pts[i], b = info.pts[i + 1]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), i]; } d -= info.seg[i]; }
  const e = info.pts[info.pts.length - 1]; return [e[0], e[1], info.seg.length - 1];
}
// the fraction along the path where it first comes within r of p
function firstNear(info, p, r = 0.02) {
  let d = 0;
  for (let i = 0; i < info.seg.length; i++) {
    for (let k = 0; k <= 20; k++) { const u = k / 20, a = info.pts[i], b = info.pts[i + 1]; if (Math.hypot(lerp(a[0], b[0], u) - p[0], lerp(a[1], b[1], u) - p[1]) < r) return (d + u * info.seg[i]) / info.L; }
    d += info.seg[i];
  }
  return 1;
}
// a smooth-ish dashed line along a path up to fraction k (in sheet pixels), with a glowing ink tip
function drawPath(g, info, k, w, h, { color = '#b8452a', width = 9, dash = [22, 14], tip = true, alpha = 1 } = {}) {
  if (k <= 0) return;
  g.save(); g.globalAlpha = alpha; g.strokeStyle = color; g.lineWidth = width; g.lineCap = 'round'; g.setLineDash(dash);
  g.beginPath();
  const [ex, ey, ei] = pointAt(info, k);
  g.moveTo(info.pts[0][0] * w, info.pts[0][1] * h);
  for (let i = 1; i <= ei; i++) g.lineTo(info.pts[i][0] * w, info.pts[i][1] * h);
  g.lineTo(ex * w, ey * h); g.stroke(); g.restore();
  if (tip && k < 0.999) {
    const gr = g.createRadialGradient(ex * w, ey * h, 0, ex * w, ey * h, 34);
    gr.addColorStop(0, 'rgba(255,236,150,1)'); gr.addColorStop(0.35, 'rgba(255,200,80,0.7)'); gr.addColorStop(1, 'rgba(255,200,80,0)');
    g.fillStyle = gr; g.fillRect(ex * w - 34, ey * h - 34, 68, 68);
  }
}
// grandpa's old map: dozens of lines, every place he ever went (fixed seed)
const GRANDPA_PATHS = (() => {
  const r = rng(77), out = [];
  for (let n = 0; n < 34; n++) {
    let x = 0.1 + r() * 0.8, y = 0.1 + r() * 0.8; const pts = [[x, y]];
    for (let k = 0; k < 9; k++) { x = clamp(x + (r() - 0.5) * 0.34, 0.06, 0.94); y = clamp(y + (r() - 0.5) * 0.34, 0.08, 0.92); pts.push([x, y]); }
    if (n % 3 === 0) pts.push(P.tree);
    out.push(pathInfo(pts));
  }
  return out;
})();

// A map sheet with a live canvas. kind: 'mine' | 'zoe' | 'grandpa' | 'mia' | 'tyler'
// draw({ k, x, glow, blank }): k = how far the line has drawn (0..1), x = the red X at the tree (0..1)
export class MapPaper {
  constructor(kind, W = 768, H = 1024) {
    this.kind = kind; this.W = W; this.H = H;
    this.base = document.createElement('canvas'); this.base.width = W; this.base.height = H;
    const b = this.base.getContext('2d');
    parchment(b, W, H, kind === 'zoe' ? 5 : kind === 'grandpa' ? 9 : 2, kind === 'grandpa');
    this.canvas = document.createElement('canvas'); this.canvas.width = W; this.canvas.height = H;
    this.g = this.canvas.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.canvas); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    this.info = pathInfo(kind === 'zoe' ? ZOE_PATH : MY_PATH);
    if (kind === 'both') this.info2 = pathInfo(ZOE_PATH);
    const dl = kind === 'zoe' ? ZOE_DOODLES : DOODLES;
    this.doodles = dl.map(([d, p, t]) => [d, p, t, firstNear(this.info, p)]);
    this.key = '';
    this.draw({ k: 0 });
  }
  draw({ k = 0, x = 0, glow = 0, blank = false } = {}) {
    const key = [k.toFixed(3), x.toFixed(2), glow.toFixed(2), blank].join('|');
    if (key === this.key) return; this.key = key;
    const { g, W, H } = this;
    g.drawImage(this.base, 0, 0);
    if (blank) { this.tex.needsUpdate = true; return; }
    if (this.kind === 'grandpa') {
      g.save(); g.globalAlpha = 0.85;
      GRANDPA_PATHS.forEach((pi, i) => drawPath(g, pi, 1, W, H, { color: ['#8a4a2a', '#4a5a8a', '#6a7a3a', '#8a3a5a'][i % 4], width: 5, dash: [14, 10], tip: false, alpha: 0.8 }));
      const r = rng(12);
      for (let n = 0; n < 26; n++) doodle(g, ['house', 'tree', 'waves', 'book', 'bridge', 'frog', 'donut', 'falls', 'slide'][n % 9], (0.08 + r() * 0.84) * W, (0.1 + r() * 0.8) * H, 36 + r() * 16, 0.75);
      g.restore();
      label(g, 'Walter, age 10', W * 0.34, H * 0.075, 50, 0.95, '#3a2a5a');
      compass(g, W * 0.88, H * 0.16, 44, 0.6);
      doodle(g, 'tree', P.tree[0] * W, P.tree[1] * H, 60, 1);
      doodle(g, 'x', P.tree[0] * W, P.tree[1] * H + 50, 34, 0.9);
      this.tex.needsUpdate = true; return;
    }
    if (this.kind === 'mia' || this.kind === 'tyler') {
      const T = this.kind === 'tyler';
      const pts = T ? [[0.12, 0.8], [0.3, 0.7], [0.3, 0.5], [0.5, 0.45], [0.62, 0.3], [0.8, 0.28]] : [[0.14, 0.3], [0.3, 0.4], [0.42, 0.62], [0.6, 0.66], [0.78, 0.55]];
      const info = pathInfo(pts);
      drawPath(g, info, 1, W, H, { tip: false });
      for (const [d, x, y] of T ? [['palm', 0.2, 0.45], ['house', 0.12, 0.8], ['palm', 0.7, 0.6], ['waves', 0.48, 0.82]] : [['house', 0.14, 0.3], ['tree', 0.32, 0.72], ['tree', 0.56, 0.36], ['slide', 0.78, 0.55]]) doodle(g, d, x * W, y * H, 70, 0.9);
      const e = pts[pts.length - 1]; doodle(g, 'x', e[0] * W, e[1] * H + (T ? 0 : 60), 60, 1);
      if (T) doodle(g, 'chest', e[0] * W, e[1] * H - 70, 70, 0.9);
      compass(g, W * 0.86, H * 0.82, 48, 0.75);
      this.tex.needsUpdate = true; return;
    }
    // mine / zoe: the line, the doodles it has passed, the X where all the lines cross
    compass(g, W * 0.88, H * 0.84, 40, clamp(k * 4) * 0.7);
    if (this.info2) drawPath(g, this.info2, k, W, H, { color: '#3a6a9a', width: 9 + 5 * glow, tip: false });
    drawPath(g, this.info, k, W, H, { color: this.kind === 'zoe' ? '#3a6a9a' : '#b8452a', width: 9 + 5 * glow });
    for (const [d, p, t, f] of this.doodles) {
      const a = clamp((k - f) / 0.04); if (a <= 0) continue;
      doodle(g, d, p[0] * W, p[1] * H, 58, a * 0.95);
      label(g, t, p[0] * W, p[1] * H + 58, 30, a * 0.9);
    }
    if (glow > 0) {
      const cx = P.tree[0] * W, cy = P.tree[1] * H;
      const gr = g.createRadialGradient(cx, cy, 0, cx, cy, 150);
      gr.addColorStop(0, `rgba(255,230,120,${0.75 * glow})`); gr.addColorStop(1, 'rgba(255,230,120,0)');
      g.fillStyle = gr; g.fillRect(cx - 150, cy - 150, 300, 300);
    }
    if (x > 0) { g.save(); const s = 70 * (1 + 0.6 * (1 - clamp(x))); doodle(g, 'x', P.tree[0] * W, P.tree[1] * H, s, clamp(x * 2)); g.restore(); }
    this.tex.needsUpdate = true;
  }
}
const noteTex = () => once('note', () => canvasTex(600, 800, (g, w, h) => {
  parchment(g, w, h, 21, true);
  g.fillStyle = '#c8b07a'; g.globalAlpha = 0.5; for (let k = 0; k < 11; k++) g.fillRect(40, 150 + k * 56, w - 80, 2); g.globalAlpha = 1;
  g.fillStyle = '#23305a'; g.font = 'italic 700 74px Georgia, serif'; g.textAlign = 'center';
  g.fillText('Mine was', w / 2, 190); g.fillText('blank too.', w / 2, 290); g.fillText('Keep', w / 2, 430); g.fillText('walking.', w / 2, 530);
  g.font = 'italic 700 54px Georgia, serif'; g.fillText('\u2014 Grandpa', w * 0.6, 670);
  g.font = '64px ' + EMOJI; g.fillText('\u2764\uFE0F', w * 0.2, 680);
}));
const waterTex = () => once('water', () => canvasTex(128, 512, (g, w, h) => {
  g.fillStyle = '#7fd0f2'; g.fillRect(0, 0, w, h);
  const r = rng(4);
  for (let k = 0; k < 90; k++) { const x = r() * w, y = r() * h, l = 30 + r() * 120; g.fillStyle = `rgba(255,255,255,${0.25 + r() * 0.6})`; g.fillRect(x, y, 2 + r() * 5, l); g.fillRect(x, y - h, 2 + r() * 5, l); }
}, { repeat: [1, 1] }));
const rockTex = () => once('rock', () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#9a8f84'; g.fillRect(0, 0, w, h);
  const r = rng(6); for (let k = 0; k < 400; k++) { g.fillStyle = `rgba(${r() < 0.5 ? '60,50,40' : '220,210,200'},${0.08 + r() * 0.12})`; g.fillRect(r() * w, r() * h, 4 + r() * 18, 3 + r() * 10); }
}, { repeat: [3, 3] }));
const barkTex = () => once('bark', () => canvasTex(256, 512, (g, w, h) => {
  g.fillStyle = '#6a4630'; g.fillRect(0, 0, w, h);
  const r = rng(8); for (let k = 0; k < 120; k++) { const x = r() * w; g.fillStyle = `rgba(${r() < 0.6 ? '40,25,15' : '140,100,70'},${0.3 + r() * 0.4})`; g.fillRect(x, r() * h, 3 + r() * 6, 40 + r() * 160); }
}, { repeat: [2, 1] }));

// ---------- fx (pools of sprites and little meshes) ----------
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
  const STY = { 'WHOOSH!': ['#ffffff', '#2f6ad6'], 'DIG!': ['#ffd34d', '#7a4a2a'], 'CLINK!': ['#ffffff', '#5a5a6a'], 'RIBBIT!': ['#b8f060', '#2b6a2a'],
    'YUM!': ['#ffd34d', '#c0303a'], 'BLANK?!': ['#ffffff', '#c0303a'], '?!': ['#ffd34d', '#e0453a'], 'WOW!': ['#ffd34d', '#2b3a67'], 'X': ['#ffffff', '#c0303a'] };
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
function openMap(kind, w = 1.95, h = 2.6) {
  const g = new THREE.Group();
  const paper = new MapPaper(kind);
  const gm = new THREE.PlaneGeometry(w, h, 24, 1);
  const pos = gm.attributes.position; for (let i = 0; i < pos.count; i++) { const x = pos.getX(i) / (w / 2); pos.setZ(i, -0.12 * x * x); }
  gm.computeVertexNormals();
  const front = new THREE.Mesh(gm, new THREE.MeshBasicMaterial({ map: paper.tex, color: 0xe2dccf }));
  g.add(front);
  const back = new THREE.Mesh(gm, new THREE.MeshBasicMaterial({ color: kind === 'grandpa' ? 0xb89c68 : 0xcbb88c, side: THREE.BackSide })); g.add(back);
  for (const s of [-1, 1]) { const r = new THREE.Mesh(geo('mroll', () => new THREE.CylinderGeometry(0.11, 0.11, h + 0.14, 12)), mat(kind === 'grandpa' ? 0xcfb27a : 0xe9d6a8, { roughness: 0.85 })); r.position.set(s * w / 2, 0, -0.14); g.add(r); }
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  g.userData.paper = paper;
  return g;
}
// a rolled scroll tied with a red ribbon (lies along x)
function scroll(old = false) {
  const g = new THREE.Group();
  const r = new THREE.Mesh(geo('scroll', () => new THREE.CylinderGeometry(0.32, 0.32, 2.3, 18)), mat(old ? 0xcfb27a : 0xf0ddb0, { roughness: 0.8 })); r.rotation.z = Math.PI / 2; g.add(r);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(geo('scrollEnd', () => new THREE.CylinderGeometry(0.2, 0.2, 0.06, 18)), mat(old ? 0xa88a52 : 0xd6bd88)); e.rotation.z = Math.PI / 2; e.position.x = s * 1.16; g.add(e); }
  const rib = new THREE.Mesh(geo('ribbon', () => new THREE.TorusGeometry(0.34, 0.06, 6, 24)), mat(old ? 0x6a5a3a : 0xd9303d, { roughness: 0.4 })); rib.rotation.y = Math.PI / 2; g.add(rib);
  if (!old) for (const s of [-1, 1]) { const b = new THREE.Mesh(geo('bowLoop', () => new THREE.TorusGeometry(0.16, 0.05, 6, 14)), rib.material); b.position.set(s * 0.06, 0.42, 0.12 * s); b.rotation.set(0.3, Math.PI / 2, s * 0.6); g.add(b); }
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return g;
}
function yoyo() {
  const g = new THREE.Group(); const gold = mat(0xf2c14e, { metalness: 0.8, roughness: 0.2, emissive: 0x8a5a10, emissiveIntensity: 0.4 });
  for (const s of [-1, 1]) { const d = new THREE.Mesh(geo('yy', () => new THREE.CylinderGeometry(0.42, 0.42, 0.16, 24)), gold); d.rotation.x = Math.PI / 2; d.position.z = s * 0.12; g.add(d); }
  const st = new THREE.Mesh(geo('yys', () => new THREE.CylinderGeometry(0.015, 0.015, 2.2, 4)), mat(0xffffff)); st.position.y = 1.1; g.add(st);
  return g;
}
// the pirate chest: { g, lid } (lid hinges at the back top edge; rotation.x negative opens it)
function chest(p, x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  const wood = new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xb07040, roughness: 0.7 });
  const gold = mat(0xf2c14e, { metalness: 0.7, roughness: 0.25 });
  box(g, 3.4, 1.9, 2.2, 0, 0, 0.95, 0, { r: 0.08, material: wood });
  for (const s of [-1, 1]) box(g, 0.25, 1.96, 2.26, 0, s * 1.2, 0.95, 0, { r: 0.04, material: gold });
  box(g, 3.1, 0.2, 1.9, 0x3a2414, 0, 1.75, 0, { r: 0.02 });                     // the dark inside
  // candy heaped inside
  const r = rng(3), cc = [0xff5c8a, 0xffd34d, 0x3ecf8e, 0x58c4f0, 0xb68cf0, 0xff9a2e];
  const candy = new THREE.Group(); g.add(candy);
  for (let k = 0; k < 40; k++) { const c = new THREE.Mesh(geo('candyB', () => new THREE.SphereGeometry(0.22, 8, 6)), mat(cc[k % 6], { roughness: 0.3 })); c.position.set((r() - 0.5) * 2.8, 1.85 + r() * 0.35, (r() - 0.5) * 1.6); c.scale.set(1.4, 1, 1); candy.add(c); }
  const lid = new THREE.Group(); lid.position.set(0, 1.9, -1.1); g.add(lid);
  const lg = new THREE.CylinderGeometry(1.1, 1.1, 3.4, 20, 1, false, 0, Math.PI); lg.rotateZ(Math.PI / 2); lg.rotateX(Math.PI / 2);
  const lm = new THREE.Mesh(lg, wood); lm.position.set(0, 0, 1.1); lm.scale.y = 0.6; lid.add(lm);
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.1, 6, 20, Math.PI), gold); b.rotation.y = Math.PI / 2; b.position.set(s * 1.2, 0, 1.1); b.scale.y = 0.6; lid.add(b); }
  box(lid, 0.5, 0.6, 0.2, 0, 0, -0.1, 2.25, { r: 0.05, material: gold });
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return { g, lid, candy };
}
function shovel(s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s);
  const h = new THREE.Mesh(geo('shH', () => new THREE.CylinderGeometry(0.07, 0.07, 2.6, 8)), mat(0xa0703a)); h.position.y = 0.5; g.add(h);
  box(g, 0.5, 0.12, 0.12, 0x2a2a2a, 0, 1.8, 0, { r: 0.04 });
  const b = box(g, 0.7, 0.9, 0.06, 0xb8bcc4, 0, -1.15, 0, { r: 0.08, matOpts: { metalness: 0.6, roughness: 0.35 } }); void b;
  return g;
}
// the rusty tin box: { g, lid } (lid hinges at the back; rotation.x negative opens it)
function tinBox() {
  const g = new THREE.Group(); const rust = mat(0x9a5a3a, { roughness: 0.75, metalness: 0.35 }), dark = mat(0x6a3a24, { roughness: 0.8, metalness: 0.3 });
  box(g, 1.8, 0.8, 1.2, 0, 0, 0.4, 0, { r: 0.08, material: rust });
  box(g, 1.6, 0.1, 1.0, 0x2a1a12, 0, 0.78, 0, { r: 0.02 });
  for (let k = 0; k < 6; k++) { const sp = box(g, 0.3, 0.2, 0.02, 0, -0.6 + k * 0.25, 0.3 + (k % 2) * 0.25, 0.61, { r: 0.02, material: dark }); void sp; }
  const lid = new THREE.Group(); lid.position.set(0, 0.82, -0.62); g.add(lid);
  box(lid, 1.88, 0.16, 1.28, 0, 0, 0.0, 0.62, { r: 0.06, material: rust });
  box(lid, 1.2, 0.04, 0.7, 0xc8a040, 0, 0.1, 0.62, { r: 0.02 });
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return { g, lid };
}
// a big green frog (about 1.3 long), facing +z; .userData.throat puffs, .userData.legs kick
function frog() {
  const g = new THREE.Group();
  const green = mat(0x5fbf3a, { roughness: 0.45 }), belly = mat(0xe8f0a0, { roughness: 0.5 });
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.62, 18, 14), green); b.scale.set(1.0, 0.62, 1.15); b.position.y = 0.42; g.add(b);
  const bl = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 12), belly); bl.scale.set(0.9, 0.5, 1.0); bl.position.set(0, 0.3, 0.12); g.add(bl);
  for (const s of [-1, 1]) {
    const eb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10), green); eb.position.set(s * 0.3, 0.8, 0.38); g.add(eb);
    const ew = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), mat(0xffffff)); ew.position.set(s * 0.32, 0.86, 0.5); g.add(ew);
    const ep = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), mat(0x111111)); ep.position.set(s * 0.33, 0.88, 0.62); g.add(ep);
    const leg = new THREE.Group(); leg.position.set(s * 0.5, 0.25, -0.35); g.add(leg);
    const th = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), green); th.scale.set(0.8, 0.6, 1.4); leg.add(th);
    const ft = box(leg, 0.4, 0.06, 0.5, 0, s * 0.15, -0.2, 0.35, { r: 0.03, material: green }); void ft;
    const arm = box(g, 0.14, 0.4, 0.14, 0, s * 0.42, 0.12, 0.55, { r: 0.05, material: green }); void arm;
  }
  const throat = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), mat(0xf0f4b0, { roughness: 0.4 })); throat.position.set(0, 0.28, 0.6); throat.scale.setScalar(0.4); g.add(throat);
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.025, 6, 20, Math.PI * 0.8), mat(0x2a4a1a)); mouth.position.set(0, 0.46, 0.66); mouth.rotation.set(0, 0, Math.PI * 1.1); g.add(mouth);
  g.userData.throat = throat;
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return g;
}
// candles on the cake: ten, each with a flame; returns { g, flames }
function candles(p, x, y, z, r = 1.0) {
  const g = new THREE.Group(); g.position.set(x, y, z); p.add(g);
  const flames = [];
  const fm = new THREE.MeshBasicMaterial({ color: 0xffc84a, toneMapped: false });
  for (let k = 0; k < 10; k++) {
    const a = k / 10 * Math.PI * 2, cx = Math.cos(a) * r, cz = Math.sin(a) * r;
    box(g, 0.1, 0.6, 0.1, [0xff5c8a, 0x58c4f0, 0xffd34d, 0x3ecf8e][k % 4], cx, 0.3, cz, { r: 0.02 });
    const f = new THREE.Mesh(geo('flame', () => new THREE.SphereGeometry(0.08, 8, 6)), fm); f.scale.set(1, 1.8, 1); f.position.set(cx, 0.72, cz); g.add(f); flames.push(f);
  }
  return { g, flames };
}
function present(p, x, z, s, color, ribbon) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); p.add(g);
  box(g, 1.6, 1.4, 1.6, color, 0, 0.7, 0, { r: 0.05 }); box(g, 1.64, 1.44, 0.25, ribbon, 0, 0.7, 0, { r: 0.02 }); box(g, 0.25, 1.44, 1.64, ribbon, 0, 0.7, 0, { r: 0.02 });
  return g; }
function rockingChair(p, x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  const w = new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xc08050, roughness: 0.7 });
  box(g, 2.6, 0.3, 2.4, 0, 0, 1.9, 0, { r: 0.06, material: w });
  box(g, 2.6, 3.4, 0.3, 0, 0, 3.6, -1.1, { r: 0.06, material: w });
  for (const s of [-1, 1]) { box(g, 0.2, 1.8, 0.2, 0, s * 1.15, 1.0, 0.9, { r: 0.04, material: w }); box(g, 0.2, 1.8, 0.2, 0, s * 1.15, 1.0, -0.9, { r: 0.04, material: w });
    const rk = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.12, 6, 20, 0.9), w); rk.rotation.set(0, Math.PI / 2, Math.PI * 1.5 - 0.45); rk.position.set(s * 1.15, 3.3, 0); g.add(rk);
    box(g, 0.2, 0.2, 2.2, 0, s * 1.25, 2.9, 0, { r: 0.05, material: w }); }
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return g;
}

// ---------- the town ----------
function street(p, S) {
  K.roadX(p, -240, 240, 0, { w: 14, walk: 5 });
  const sid = [0xf5b9c6, 0xb9e2b2, 0xe7e1f4, 0xa9d3ef, 0xf0c7a0, 0xffffff, 0xd9c4f0];
  const roofs = [0xb5473a, 0x4a4e69, 0x7a4b3a, 0x3d6b8f, 0x5a7a3a];
  const doors = [0xd94a3d, 0x2a9d8f, 0x3b6fd1, 0x2e8b57, 0xf28c28, 0x8e44ad];
  const sh = [0x2f5d8a, 0x9b2f2f, 0x2e6b48, null, 0x5a4a8a];
  let i = 0;
  for (const x of [-30, HOME[0], 24, TY_H[0]]) {
    const o = { x, z: -22, siding: sid[i % sid.length], roof: roofs[(i * 3) % roofs.length], door: doors[(i * 5) % doors.length], shutter: sh[i % sh.length], seed: 40 + i };
    if (x === HOME[0]) Object.assign(o, { siding: 0xb9e2b2, roof: 0x7a4b3a, door: 0xd94a3d, shutter: 0x2f5d8a, porch: false, fence: false, seed: 3 });
    if (x === TY_H[0]) Object.assign(o, { siding: 0xe7e1f4, roof: 0x4a4e69, door: 0x8e44ad, shutter: 0x2a2a3a, fence: false, seed: 7 });
    K.cottage(p, o); i++;
  }
  for (const x of [-222, -190, -158, -126, -94, -62, -30, 2, 34, 66, 98, 130, 162]) K.cottage(p, { x, z: 22, ry: Math.PI, siding: sid[(i + 2) % sid.length], roof: roofs[(i * 2) % roofs.length], door: doors[(i * 3) % doors.length], shutter: sh[(i + 1) % sh.length], seed: 60 + i++ });
  // the bakery and its giant donut
  const [bx, bz] = BAKERY;
  K.shop(p, { x: bx, z: bz, W: 22, H: 16, D: 16, wall: 0xfbe0ea, awning: [0xff6f91, 0xffffff], sign: 'BAKERY', signBg: '#ff6f91', signFg: '#ffffff' });
  { const d = new THREE.Group(); d.position.set(...DONUT); p.add(d);
    const dough = new THREE.Mesh(new THREE.TorusGeometry(5.2, 2.3, 18, 40), mat(0xe0a060, { roughness: 0.6 })); d.add(dough);
    const icing = new THREE.Mesh(new THREE.TorusGeometry(5.2, 2.0, 16, 40), mat(0xff8fb8, { roughness: 0.35 })); icing.position.z = 0.55; icing.scale.z = 0.9; d.add(icing);
    const sc = [0xffffff, 0xffd34d, 0x58c4f0, 0x3ecf8e, 0xb68cf0]; const r = rng(5);
    for (let k = 0; k < 60; k++) { const a = r() * 6.283, rr = 5.2 + (r() - 0.5) * 3.0; const s = box(d, 0.22, 0.6, 0.22, sc[k % 5], Math.cos(a) * rr, Math.sin(a) * rr, 2.3 + r() * 0.2, { r: 0.08, cast: false }); s.rotation.z = r() * 3; }
    for (const s of [-1, 1]) box(p, 0.8, 4, 0.8, 0x8a8a92, DONUT[0] + s * 3, 17.5, DONUT[2], { r: 0.05 });
    d.traverse((m) => { if (m.isMesh) m.castShadow = true; }); }
  // the library: columns, a pediment, wide steps
  { const [lx, lz] = LIB; const g = new THREE.Group(); g.position.set(lx, 0, lz); p.add(g);
    const wall = new THREE.MeshStandardMaterial({ color: 0xf2e6d0, map: K.brickTex(), roughness: 0.85 }), trim = mat(0xffffff, { roughness: 0.5 });
    box(g, 30, 17, 18, 0, 0, 8.5 + 1.2, -11, { r: 0.1, material: wall });
    for (let k = 0; k < 3; k++) box(g, 26 - k * 1.2, 0.4, 2.2, 0xe8e2d6, 0, 0.2 + k * 0.4, 2.4 - k * 0.9, { r: 0.05 });
    box(g, 30, 1.2, 6, 0, 0, 1.2 + 0.6 - 0.6, -0.5, { r: 0.05, material: trim });
    for (let k = -3; k <= 3; k++) { const c = new THREE.Mesh(geo('lcol', () => new THREE.CylinderGeometry(0.75, 0.85, 13, 14)), trim); c.position.set(k * 4, 7.7, 0.8); c.castShadow = true; g.add(c); }
    box(g, 31, 1.4, 4.2, 0, 0, 14.9, 0.6, { r: 0.08, material: trim });
    const ped = new THREE.Shape(); ped.moveTo(-15.5, 0); ped.lineTo(15.5, 0); ped.lineTo(0, 5); ped.lineTo(-15.5, 0);
    const pm = new THREE.Mesh(new THREE.ExtrudeGeometry(ped, { depth: 4.2, bevelEnabled: false }), trim); pm.position.set(0, 15.6, -1.5); pm.castShadow = true; g.add(pm);
    box(g, 4.4, 7.4, 0.4, 0x7a4a2a, 0, 5.0, -1.9, { r: 0.04 });
    K.signBoard(g, 'LIBRARY', 0, 13.0, 2.75, 12, 1.9, { bg: '#2b3a67', fg: '#ffd34d' });
    for (const s of [-1, 1]) { box(g, 3.2, 5.4, 0.3, 0x9fd3f2, s * 9.5, 8.2, -1.9, { r: 0.04, matOpts: { roughness: 0.1 } }); }
    g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); }
  // the school, a flag, and behind it the cliff and the waterfall
  { const [sx, sz] = SCHOOL;
    K.shop(p, { x: sx, z: sz, W: 40, H: 18, D: 22, wall: 0xf0c7a0, awning: null, sign: 'TOWN SCHOOL', signBg: '#c0303a', signFg: '#ffffff' });
    box(p, 0.4, 22, 0.4, 0xdfe3ea, sx + 24, 11, sz + 2, { r: 0.1 });
    const fl = box(p, 4.2, 2.6, 0.1, 0x2f8fd6, sx + 26.2, 20.4, sz + 2, { r: 0.02 }); void fl;
    S.school = [sx, sz]; }
  // the street: lamps, trees, cars, hydrants, mailboxes
  for (const x of [-210, -176, -130, -84, -44, 14, 60, 100]) K.lampPost(p, x, -8.8);
  for (const x of [-200, -160, -110, -70, -20, 20, 60, 100, 140]) K.lampPost(p, x, 8.8);
  for (const [x, s, k] of [[-216, 1.2, 1], [-186, 1.0, 2], [-124, 1.0, 1], [-82, 1.1, 3], [-44, 1.0, 1], [62, 1.2, 2], [92, 1.0, 3]]) K.leafyTree(p, x, -12.8, s, k);
  for (const [x, s] of [[-214, 1.1], [-178, 1.0], [-142, 1.2], [-110, 1.0], [-78, 1.1], [-46, 1.0], [-14, 1.1], [18, 1.0], [50, 1.1], [82, 1.0], [114, 1.1], [146, 1.0]]) K.leafyTree(p, x, 12.6, s, 4);
  K.car(p, 70, -4.2, Math.PI / 2, 0x3ecf8e); K.car(p, -200, 4.0, -Math.PI / 2, 0xffd34d); K.car(p, 120, 4.0, -Math.PI / 2, 0xe0453a); K.car(p, -120, -4.2, Math.PI / 2, 0x58c4f0);
  K.hydrant(p, -112, 9.4); K.hydrant(p, 26, -9.2);
  K.mailbox(p, HOME[0] + 6.5, -11.2, 0, 0xe0453a); K.mailbox(p, TY_H[0] + 6.5, -11.2, 0, 0x2f5d8a);
}
function waterfall(p, S) {
  const [fx, fz] = FALLS;
  const rock = new THREE.MeshStandardMaterial({ map: rockTex(), color: 0xb0a698, roughness: 0.95, flatShading: true });
  const r = rng(14);
  // the cliff: big blocky boulders stacked into a wall, a notch in the middle where the water comes over
  for (let k = 0; k < 46; k++) {
    const x = fx + (r() - 0.5) * 110, y = r() * (FALLS_H + 6), z = fz - 6 - r() * 10;
    if (Math.abs(x - fx) < 5.5 && y < FALLS_H + 1) continue;
    const m = new THREE.Mesh(geo('boulder', () => new THREE.IcosahedronGeometry(1, 1)), rock);
    const s = 7 + r() * 7; m.scale.set(s * 1.3, s, s); m.position.set(x, y, z); m.rotation.set(r() * 3, r() * 3, r() * 3); m.castShadow = m.receiveShadow = true; p.add(m);
  }
  box(p, 120, FALLS_H + 4, 14, 0, fx, (FALLS_H + 4) / 2, fz - 16, { r: 0.5, material: rock });
  for (const s of [-1, 1]) { const m = new THREE.Mesh(geo('boulder', () => new THREE.IcosahedronGeometry(1, 1)), rock); m.scale.set(6, FALLS_H * 0.6, 6); m.position.set(fx + s * 7.5, FALLS_H * 0.45, fz - 4); m.castShadow = true; p.add(m); }
  // grass and trees on top
  const top = new THREE.Mesh(new THREE.BoxGeometry(124, 1.2, 30), mat(0x6cc257, { roughness: 0.95 })); top.position.set(fx, FALLS_H + 4.4, fz - 16); p.add(top);
  for (const [dx, s, k] of [[-40, 1.2, 1], [-22, 1.0, 2], [18, 1.1, 3], [36, 1.3, 1], [-52, 1.0, 2], [50, 1.0, 3]]) { const t = K.leafyTree(p, fx + dx, fz - 14, s, k); t.position.y = FALLS_H + 4.6; }
  // the water: a falling sheet (its texture scrolls), a foamy pool, mist, a rainbow
  S.fallTex = waterTex().clone(); S.fallTex.needsUpdate = true; S.fallTex.wrapS = S.fallTex.wrapT = THREE.RepeatWrapping; S.fallTex.repeat.set(1, 2);
  const sheetM = new THREE.MeshStandardMaterial({ map: S.fallTex, color: 0xffffff, roughness: 0.1, transparent: true, opacity: 0.92, emissive: 0x4aa0d0, emissiveIntensity: 0.25 });
  const sheetG = new THREE.PlaneGeometry(8, FALLS_H + 2, 1, 12);
  const pos = sheetG.attributes.position; for (let i = 0; i < pos.count; i++) { const y = pos.getY(i) / (FALLS_H + 2) + 0.5; pos.setZ(i, 1.8 * (1 - y) * (1 - y)); }
  const sheet = new THREE.Mesh(sheetG, sheetM); sheet.position.set(fx, FALLS_H / 2, fz - 4.2); p.add(sheet);
  S.waterMat = new THREE.MeshStandardMaterial({ color: 0x3aa0d8, roughness: 0.08, metalness: 0.15 });
  const pool = new THREE.Mesh(new THREE.CircleGeometry(11, 40), S.waterMat); pool.rotation.x = -Math.PI / 2; pool.position.set(fx, 0.2, fz + 4); p.add(pool);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(11.3, 0.8, 8, 40), rock); rim.rotation.x = Math.PI / 2; rim.position.set(fx, 0.2, fz + 4); rim.scale.z = 0.5; p.add(rim);
  S.foam = []; for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(geo('foam', () => new THREE.RingGeometry(0.8, 1.6, 24)), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(fx, 0.3, fz - 1.5); p.add(m); S.foam.push(m); }
  S.rainbow = new THREE.Group(); S.rainbow.position.set(fx + 2, 4, fz + 6); p.add(S.rainbow);
  ['#ff5a5a', '#ffa64a', '#ffe14a', '#6ad86a', '#5ab0ff', '#9a7aff'].forEach((c, k) => { const m = new THREE.Mesh(new THREE.TorusGeometry(13 - k * 0.55, 0.28, 6, 48, Math.PI), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.32, depthWrite: false, toneMapped: false })); S.rainbow.add(m); });
  S.rainbow.rotation.y = 0.35;
}
function park(p, S) {
  const [px, pz] = POND;
  if (!S.waterMat) S.waterMat = new THREE.MeshStandardMaterial({ color: 0x3aa0d8, roughness: 0.08, metalness: 0.15 });
  const water = new THREE.Mesh(new THREE.CircleGeometry(POND_R, 64), S.waterMat); water.rotation.x = -Math.PI / 2; water.position.set(px, 0.22, pz); water.receiveShadow = true; p.add(water);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(POND_R + 0.4, 0.7, 8, 64), mat(0xb8b0a4, { roughness: 0.9, flatShading: true })); rim.rotation.x = Math.PI / 2; rim.position.set(px, 0.25, pz); rim.scale.z = 0.5; p.add(rim);
  const r = rng(9);
  for (let k = 0; k < 12; k++) { const a = r() * 6.283, d = r() * (POND_R - 4); const lp = new THREE.Mesh(geo('lily', () => new THREE.CircleGeometry(0.9, 14, 0.3, 5.9)), mat(0x4fae45, { roughness: 0.7 })); lp.rotation.x = -Math.PI / 2; lp.position.set(px + Math.cos(a) * d, 0.27, pz + Math.sin(a) * d); p.add(lp); }
  // the creek, east of the pond: tidy near the bridge, wild further on
  const cx0 = px + POND_R - 1, cx1 = 230;
  const st = new THREE.Mesh(new THREE.PlaneGeometry(cx1 - cx0, 5.6), S.waterMat); st.rotation.x = -Math.PI / 2; st.position.set((cx0 + cx1) / 2, 0.2, CREEKZ); p.add(st);
  for (const s of [-1, 1]) box(p, cx1 - cx0, 0.7, 1.0, 0x9a8a6a, (cx0 + cx1) / 2, 0.25, CREEKZ + s * 3.1, { r: 0.3, cast: false });
  { const [bx, bz] = BRIDGE; const b = new THREE.Group(); b.position.set(bx, 0, bz); p.add(b);
    const wood = new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xd8a070, roughness: 0.7 });
    for (let k = 0; k < 13; k++) { const t = k / 12, y = 0.6 + Math.sin(Math.PI * t) * 2.2, zz = -6 + t * 12; const pl2 = box(b, 4.4, 0.3, 1.0, 0, 0, y, zz, { r: 0.04, material: wood }); pl2.rotation.x = -Math.cos(Math.PI * t) * 0.5; }
    for (const s of [-1, 1]) {
      const pts = []; for (let k = 0; k <= 12; k++) { const t = k / 12; pts.push(new THREE.Vector3(s * 2.2, 2.6 + Math.sin(Math.PI * t) * 2.2, -6 + t * 12)); }
      b.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.16, 6), mat(0xe0453a, { roughness: 0.5 })));
      for (let k = 0; k <= 4; k++) { const t = k / 4; box(b, 0.25, 2.0, 0.25, 0xe0453a, s * 2.2, 1.6 + Math.sin(Math.PI * t) * 2.2, -6 + t * 12, { r: 0.05 }); }
    }
    b.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); }
  // the wild bit: tall reeds and cattails, a fallen log, mossy rocks, lily pads
  const [wx, wz] = WILD;
  for (let k = 0; k < 160; k++) { const x = wx - 22 + r() * 48, s = r() < 0.5 ? -1 : 1, z = wz + s * (3.2 + r() * 5.5); const h = 2.4 + r() * 3.4;
    const rd = box(p, 0.16, h, 0.16, [0x5a9a3a, 0x6aaa44, 0x4a8a34][k % 3], x, h / 2, z, { r: 0.03, cast: false }); rd.rotation.z = (r() - 0.5) * 0.35; rd.rotation.x = (r() - 0.5) * 0.3;
    if (k % 5 === 0) { const ct = box(p, 0.3, 0.9, 0.3, 0x6a4024, x + Math.sin(rd.rotation.z) * -h * 0.02, h + 0.2, z, { r: 0.12, cast: false }); ct.rotation.copy(rd.rotation); } }
  { const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.0, 11, 12), new THREE.MeshStandardMaterial({ map: barkTex(), color: 0xb08a6a, roughness: 0.9 })); lg.rotation.set(0, 0.3, Math.PI / 2); lg.position.set(wx - 8, 0.8, wz - 4.8); lg.castShadow = true; p.add(lg); }
  const moss = mat(0x7a9a5a, { roughness: 0.95, flatShading: true });
  for (const [x, z, s] of [[FROG_ROCK[0], FROG_ROCK[1], 1.3], [wx + 6, wz + 4.2, 1.0], [wx - 14, wz + 4.0, 0.9], [wx + 12, wz - 4.4, 1.2]]) { const m = new THREE.Mesh(geo('boulder', () => new THREE.IcosahedronGeometry(1, 1)), moss); m.scale.set(s * 1.6, s, s * 1.3); m.position.set(x, s * 0.3, z); m.castShadow = m.receiveShadow = true; p.add(m); }
  // the playground: the slide tower over the sandbox, swings
  { const [sx, sz] = PLAY; const g = new THREE.Group(); g.position.set(sx, 0, sz); p.add(g);
    const sand = new THREE.Mesh(new THREE.BoxGeometry(16, 0.3, 14), mat(0xf2dca0, { roughness: 1 })); sand.position.set(1, 0.15, 1); sand.receiveShadow = true; g.add(sand);
    for (const [w, d, x, z] of [[16.6, 0.5, 1, -6.2], [16.6, 0.5, 1, 8.2], [0.5, 14.4, -7.2, 1], [0.5, 14.4, 9.2, 1]]) box(g, w, 0.7, d, 0xe0453a, x, 0.35, z, { r: 0.08 });
    const post = mat(0x2f8fd6, { roughness: 0.4 });
    for (const sx2 of [-2.4, 2.4]) for (const sz2 of [-2.4, 2.4]) box(g, 0.4, PLAT_Y + 4.2, 0.4, 0, sx2, (PLAT_Y + 4.2) / 2, sz2, { r: 0.08, material: post });
    box(g, 5.4, 0.35, 5.4, 0xffd34d, 0, PLAT_Y, 0, { r: 0.06 });
    const roof = new THREE.Mesh(new THREE.ConeGeometry(4.4, 2.6, 4), mat(0xe0453a, { roughness: 0.5, flatShading: true })); roof.position.y = PLAT_Y + 5.4; roof.rotation.y = Math.PI / 4; roof.castShadow = true; g.add(roof);
    for (const sz2 of [-2.5, 2.5]) box(g, 5.0, 0.2, 0.2, 0xffffff, 0, PLAT_Y + 1.4, sz2, { r: 0.05 });
    for (let k = 0; k < 6; k++) box(g, 2.2, 0.18, 0.3, 0xdfe3ea, -3.4, 0.8 + k * 0.85, 0, { r: 0.04 });
    for (const s of [-1, 1]) box(g, 0.2, PLAT_Y + 0.6, 0.2, 0xdfe3ea, -3.4, (PLAT_Y + 0.6) / 2, s * 1.1, { r: 0.05 });
    // the slide: down toward +x
    const sl = new THREE.Group(); sl.position.set(2.6, PLAT_Y, 0); g.add(sl);
    const len = Math.hypot(PLAT_Y - 0.6, 8), ang = Math.atan2(PLAT_Y - 0.6, 8);
    const chute = box(sl, len, 0.2, 2.2, 0x3ecf8e, len / 2 * Math.cos(ang), -len / 2 * Math.sin(ang), 0, { r: 0.06, matOpts: { roughness: 0.25, metalness: 0.1 } }); chute.rotation.z = -ang;
    for (const s of [-1, 1]) { const w = box(sl, len, 0.7, 0.2, 0x3ecf8e, len / 2 * Math.cos(ang), -len / 2 * Math.sin(ang) + 0.35, s * 1.1, { r: 0.06 }); w.rotation.z = -ang; }
    g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    // the swings
    const sw = new THREE.Group(); sw.position.set(sx - 18, 0, sz + 2); p.add(sw);
    for (const s of [-1, 1]) { const a = box(sw, 0.3, 9, 0.3, 0xe0453a, s * 5, 4.2, -1.2, { r: 0.05 }); a.rotation.x = 0.25; const b2 = box(sw, 0.3, 9, 0.3, 0xe0453a, s * 5, 4.2, 1.2, { r: 0.05 }); b2.rotation.x = -0.25; }
    box(sw, 10.6, 0.35, 0.35, 0xe0453a, 0, 8.6, 0, { r: 0.08 });
    for (const s of [-1, 1]) { for (const d of [-0.5, 0.5]) box(sw, 0.06, 6.6, 0.06, 0xdfe3ea, s * 2.4 + d, 5.3, 0, { r: 0.02 }); box(sw, 1.4, 0.15, 0.7, 0xffd34d, s * 2.4, 2.0, 0, { r: 0.04 }); } }
  // the park path, the bench, lamps, trees, flowers
  const path = new THREE.Mesh(new THREE.BoxGeometry(124, 0.12, 4.2), new THREE.MeshStandardMaterial({ map: K.tileTex(8), color: 0xe8dcc6, roughness: 0.9 }));
  path.position.set(px + 8, 0.08, PATHZ); path.receiveShadow = true; p.add(path);
  const lnk = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.12, 16), path.material); lnk.position.set(80, 0.08, PATHZ + 8); p.add(lnk);
  const toOak = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.1, 52), path.material); toOak.position.set(OAK[0] - 20, 0.07, -84); toOak.rotation.y = 0.32; p.add(toOak);
  S.bench = K.bench(p, BENCH[0], BENCH[1], 0, 0x2e7a4a); S.bench.scale.set(1.2, 1, 1);
  for (const [x, z] of [[px - 20, PATHZ + 2.8], [px + 20, PATHZ + 2.8], [px + 44, PATHZ + 2.8], [px - 44, PATHZ + 2.8]]) K.lampPost(p, x, z);
  for (const [x, z, s, k] of [[px - 30, pz - 14, 1.2, 1], [px + 14, pz - 36, 1.3, 3], [px + 30, pz - 20, 1.0, 1], [px - 52, pz - 16, 1.0, 3], [px + 64, pz - 12, 1.1, 1], [px - 40, pz - 30, 1.1, 2], [px + 46, pz - 36, 1.0, 2], [px - 62, pz + 10, 1.1, 4]]) K.leafyTree(p, x, z, s, k);
  K.leafyTree(p, px - 12, pz + 12, 1.15, 6, 'blossom'); K.leafyTree(p, px + 26, pz + 6, 1.0, 8, 'blossom');
  K.flowerBed(p, px - 14, PATHZ + 3.2, 6, 1.2); K.flowerBed(p, px + 15, PATHZ + 3.2, 6, 1.2);
  // the meadow and the oldest tree in town
  const meadow = new THREE.Mesh(new THREE.CircleGeometry(46, 48), mat(0x7ccc5e, { roughness: 0.95 })); meadow.rotation.x = -Math.PI / 2; meadow.position.set(OAK[0], 0.04, OAK[1] + 4); meadow.receiveShadow = true; p.add(meadow);
  S.oak = bigOak(p, OAK[0], OAK[1]);
  const fr = rng(19); for (let k = 0; k < 90; k++) { const a = fr() * 6.283, d = 10 + fr() * 34; K.flowerBed(p, OAK[0] + Math.cos(a) * d, OAK[1] + 4 + Math.sin(a) * d, 0.7, 0.7, [[0xff5c8a, 0xffd34d, 0xffffff, 0xb68cf0][k % 4]]); }
}
// the oldest tree in town: a huge gnarled oak, roots spreading over the ground, a wide canopy (about 40 tall)
function bigOak(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const bark = new THREE.MeshStandardMaterial({ map: barkTex(), color: 0xc8a080, roughness: 0.95, flatShading: true });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 4.2, 18, 12, 4), bark); trunk.position.y = 9; g.add(trunk);
  const tp = trunk.geometry.attributes.position, r = rng(23);
  for (let i = 0; i < tp.count; i++) { const k = 1 + (r() - 0.5) * 0.18; tp.setX(i, tp.getX(i) * k); tp.setZ(i, tp.getZ(i) * k); }
  trunk.geometry.computeVertexNormals();
  for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283 + 0.3, rt = new THREE.Mesh(geo('root', () => new THREE.CylinderGeometry(0.5, 1.3, 9, 8)), bark);
    rt.position.set(Math.cos(a) * 4.6, 0.7, Math.sin(a) * 4.6); rt.rotation.set(0, -a, 0); rt.rotateZ(-(Math.PI / 2 + 0.22)); g.add(rt);
    if (Math.abs(Math.sin(a)) > 0.95 && Math.sin(a) > 0) rt.visible = false; }  // keep the dig spot (+z) clear
  for (const [a, tilt, len, y] of [[0.4, 0.9, 14, 15], [2.2, 0.8, 13, 16], [3.9, 0.95, 15, 14.5], [5.2, 0.75, 12, 17], [1.3, 0.5, 11, 18]]) {
    const b = new THREE.Mesh(geo('obranch', () => new THREE.CylinderGeometry(0.7, 1.6, 1, 8)), bark); b.scale.y = len;
    const dir = new THREE.Vector3(Math.cos(a) * Math.sin(tilt), Math.cos(tilt), Math.sin(a) * Math.sin(tilt));
    b.position.set(dir.x * len / 2, y + dir.y * len / 2 - 2, dir.z * len / 2); b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); g.add(b);
  }
  const greens = [0x3f9b3c, 0x4fae45, 0x5dbb4f, 0x2f8a34, 0x68c457];
  for (let k = 0; k < 36; k++) { const a = r() * 6.283, d = r() * 15, y = 24 + r() * 10 - d * 0.35; const m = new THREE.Mesh(geo('oleaf', () => new THREE.IcosahedronGeometry(1, 1)), mat(greens[k % 5], { roughness: 0.88, flatShading: true }));
    const s = 4.2 + r() * 3.4; m.scale.set(s, s * 0.8, s); m.position.set(Math.cos(a) * d, y, Math.sin(a) * d); m.rotation.set(r() * 3, r() * 3, 0); g.add(m); }
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return g;
}
// our front lawn party
function party(p, S) {
  const [tx, tz] = TABLE;
  K.table(p, tx, tz, { W: 10, D: 4.6, H: TABLE_H, color: 0xffffff, cloth: 0x9fd8f2 });
  S.cake = K.chocolateCake(p, tx + CAKE_DX, TABLE_H + 0.3, tz, 0.3);
  S.candles = candles(p, tx + CAKE_DX, TABLE_H + 0.3 + 2.15, tz, 0.48);
  for (const x of [-3.4, 4.4]) { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.6, 0.12, 16), mat(0xffffff)); pl.position.set(tx + x, TABLE_H + 0.36, tz + 0.9); p.add(pl); }
  for (const [x, z, s, c, rb] of [[-6.6, -12.6, 1.0, 0xff5c8a, 0xffffff], [-7.8, -13.9, 0.8, 0x58c4f0, 0xffd34d], [6.8, -12.8, 0.9, 0x3ecf8e, 0xff5c8a], [8.0, -14.2, 0.7, 0xb68cf0, 0xffffff]]) present(p, x, z, s, c, rb);
  S.balloons = [];
  for (const [x, y, z, c] of [[-5.6, 9.4, -18.8, 0xff5c8a], [-4.8, 10.2, -19.4, 0xffd34d], [-6.4, 10.0, -19.2, 0x58c4f0], [5.4, 9.6, -18.8, 0x3ecf8e], [6.2, 10.4, -19.2, 0xb68cf0], [4.6, 10.1, -19.4, 0xff9a2e]]) S.balloons.push(K.balloon(p, x, y, z, c, 0.75));
  K.bunting(p, [-9.5, 11.5, -22.3], [9.5, 11.5, -22.3], { n: 14, sag: 1.6 });
  K.signBoard(p, 'HAPPY 10TH!', 0, 13.6, -22.1, 10, 1.9, { bg: '#ffd34d', fg: '#c0303a', border: '#ffffff' });
  S.rocker = rockingChair(p, PORCH[0], PORCH[1], PORCH_RY);
}

// ---------- the trail of golden dashes on the ground ----------
function trail(scene, cap = 400, color = 0xffd34d, big = 1) {
  const mt = new THREE.MeshBasicMaterial({ toneMapped: false }); const cc = new THREE.Color(color); mt.color.setRGB(cc.r * 1.7, cc.g * 1.7, cc.b * 1.7);
  const m = new THREE.InstancedMesh(geo('dash' + big, () => new THREE.BoxGeometry(1.15 * big, 0.12, 0.55 * big)), mt, cap);
  m.frustumCulled = false; m.count = 0; scene.add(m);
  const M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3();
  // pts: [[x, z], ...] (world); k: how far along it the dashes go (0..1); gap: spacing; y: height
  const f = (pts, k = 1, { gap = 1.6, y = 0.1, grow = 0.6 } = {}) => {
    const info = pathInfo(pts); const end = info.L * clamp(k); let n = 0;
    for (let d = 0; d <= end && n < cap; d += gap) {
      const [x, z, i] = pointAt(info, d / info.L); const a = info.pts[i], b = info.pts[i + 1];
      const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
      const s = clamp((end - d) / grow + 0.15); sc.set(s, 1, s);
      e.set(0, -ang, 0); q.setFromEuler(e); v.set(x, y, z); M4.compose(v, q, sc); m.setMatrixAt(n++, M4);
    }
    m.count = n; m.instanceMatrix.needsUpdate = true;
  };
  f.clear = () => { m.count = 0; };
  f.mesh = m;
  return f;
}
// a tangle of walks all over town for the end: lots of little loops, many of them through the oak
export const WEB = (() => {
  const r = rng(42), out = [];
  const spots = [[HOME[0], -11], [BAKERY[0], -10], [LIB[0], -10], [SCHOOL[0], -10], [FALLS[0], FALLS[1] + 16], [PLAY[0], PLAY[1] + 9], [POND[0], POND[1] + 18], [BRIDGE[0], BRIDGE[1]], [WILD[0], WILD[1] + 8], [OAK[0], OAK[1] + 10], [TY_H[0], -11]];
  for (let n = 0; n < 16; n++) {
    const pts = []; let a = spots[Math.floor(r() * spots.length)];
    for (let k = 0; k < 4; k++) { const b = k === 2 ? spots[9] : spots[Math.floor(r() * spots.length)]; pts.push([a[0] + (r() - 0.5) * 6, a[1] + (r() - 0.5) * 6], [(a[0] + b[0]) / 2 + (r() - 0.5) * 30, (a[1] + b[1]) / 2 + (r() - 0.5) * 20]); a = b; }
    pts.push([a[0], a[1]]); out.push(pts);
  }
  return out;
})();

// ---------- the scene ----------
export function makeTown() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { shadow: 60 }));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ map: K.grassTex(), roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  K.mountains(scene, { r0: 1000, r1: 1250, n: 30 });
  street(scene, S); waterfall(scene, S); park(scene, S); party(scene, S);
  const fr = rng(31), spots = [];
  while (spots.length < 340) {
    const x = (fr() - 0.5) * 900, z = (fr() - 0.5) * 900;
    if (Math.abs(z) < 40 && x > -260 && x < 260) continue;
    if (x > 20 && x < 250 && z < 0 && z > -160) continue;
    if (Math.abs(x - FALLS[0]) < 70 && z > FALLS[1] - 30 && z < 0) continue;
    spots.push([x, z, 0.9 + fr() * 0.7]);
  }
  K.forest(scene, spots, { seed: 12 });

  // ---------- characters ----------
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.me = mk('me', ME); S.bday = mk('bday', BDAY); S.mia = mk('mia', MIA); S.tyler = mk('tyler', TYLER); S.grandpa = mk('grandpa', GRANDPA); S.zoe = mk('zoe', ZOE); S.mom = mk('mom', MOM);
  S.kids = KIDS.map((l, i) => mk('k' + i, l));
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.root.rotation.order = 'XYZ'; c.root.scale.setScalar(c.o.scale ?? 1); c.pose(pose); if (face) c.setFace(face); return c; };
  S.hand = (c, side = 'R', off = 2.05) => { c.root.updateMatrixWorld(true); const v = (side === 'R' ? c.shR : c.shL).localToWorld(V0.set(0, -off, 0)); return [v.x, v.y, v.z]; };
  S.headAt = (c, up = 0.6, fwd = 0) => { c.root.updateMatrixWorld(true); const v = c.head.localToWorld(V0.set(0, up, fwd)); return [v.x, v.y, v.z]; };
  S.props = [];
  const keepAll = (o) => { o.traverse((q) => (q.userData.keep = true)); return o; };
  // things held in front with both hands hang off the root (root-local units, before the character's scale)
  S.front = (c, obj, off = [0, 3.3, 2.15], rot = [0.45, Math.PI, 0]) => { c.root.add(keepAll(obj)); obj.position.set(...off); obj.rotation.set(...rot); obj.visible = false; S.props.push(obj); return obj; };
  S.hold = (c, obj, side = 'R', off = [0, -2.1, 0.25], rot = [0, 0, 0]) => { const sh = side === 'R' ? c.shR : c.shL; sh.add(keepAll(obj)); obj.position.set(...off); obj.rotation.set(...rot); obj.visible = false; S.props.push(obj); return obj; };

  // ---------- props ----------
  S.myMap = S.front(S.me, openMap('mine'));                 // my map, held up in front of me
  S.zoeMap = S.front(S.zoe, openMap('zoe'));
  S.miaMap = S.front(S.mia, openMap('mia'));
  S.tyMap = S.front(S.tyler, openMap('tyler'));
  S.gMap = openMap('grandpa'); scene.add(S.gMap); S.gMap.visible = false;   // Grandpa's old map (loose)
  S.mapA = openMap('mine'); scene.add(S.mapA); S.mapA.visible = false;      // loose copies for the side-by-side
  S.mapB = openMap('zoe'); scene.add(S.mapB); S.mapB.visible = false; S.mapB.children[0].material.transparent = true;
  S.mapAB = openMap('both'); scene.add(S.mapAB); S.mapAB.visible = false;
  S.scroll = scroll(); scene.add(S.scroll); S.scroll.visible = false;       // a map falling out of the sky
  S.scroll2 = scroll(); scene.add(S.scroll2); S.scroll2.visible = false;
  S.oldScroll = scroll(true); scene.add(S.oldScroll); S.oldScroll.visible = false;
  S.yoyo = yoyo(); scene.add(S.yoyo); S.yoyo.visible = false;
  S.miaShovel = S.hold(S.mia, shovel(0.9), 'R', [0, -2.0, 0.4], [0.3, 0, 0]);
  S.shovelMe = S.hold(S.me, shovel(1.2), 'R', [0, -2.0, 0.4], [0.3, 0, 0]);
  S.shovelZoe = S.hold(S.zoe, shovel(1.2), 'L', [0, -2.0, 0.4], [0.3, 0, 0]);
  S.candy = S.hold(S.tyler, (() => { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), mat(0xff5c8a, { roughness: 0.3 })); c.scale.set(1.5, 1, 1); g.add(c);
    for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.3, 8), mat(0xff5c8a, { roughness: 0.3 })); w.rotation.z = s * Math.PI / 2; w.position.x = s * 0.55; g.add(w); } return g; })(), 'R', [0, -2.2, 0.3]);
  S.wrapper = S.hold(S.tyler, (() => { const g = new THREE.Group(); box(g, 0.7, 0.05, 0.4, 0xffd34d, 0, 0, 0, { r: 0.02 }); return g; })(), 'R', [0, -2.2, 0.3]);
  S.frog = frog(); scene.add(S.frog); S.frog.visible = false;
  S.bdayBalloon = S.hold(S.bday, (() => { const g = new THREE.Group(); K.balloon(g, 0, 3.66, 0, 0xffd34d, 0.6); K.balloon(g, 0.7, 3.3, 0.3, 0x58c4f0, 0.55); return g; })(), 'L', [0, -2.1, 0]);
  S.chest = chest(scene, CHEST[0], CHEST[1], 0);
  S.tin = tinBox(); scene.add(S.tin.g); S.tin.g.visible = false;
  S.note = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.6), new THREE.MeshBasicMaterial({ map: noteTex(), color: 0xe2dccf, side: THREE.DoubleSide }));
  scene.add(S.note); S.note.visible = false;
  // the hole at the dig spot: a dark pit and a ring of dirt (grows with S.dig(k))
  S.hole = new THREE.Group(); S.hole.position.set(DIG[0], 0.05, DIG[1]); scene.add(S.hole);
  { const pit = new THREE.Mesh(new THREE.CircleGeometry(1.6, 24), mat(0x3a2414, { roughness: 1 })); pit.rotation.x = -Math.PI / 2; pit.position.y = 0.04; S.hole.add(pit);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.6, 8, 24), mat(0x6a4a2a, { roughness: 1, flatShading: true })); ring.rotation.x = Math.PI / 2; ring.scale.z = 0.6; S.hole.add(ring);
    const heap = new THREE.Mesh(new THREE.SphereGeometry(1.4, 12, 8), ring.material); heap.scale.set(1.2, 0.6, 1); heap.position.set(3.0, 0, 0.6); S.hole.add(heap); }
  S.dig = (k) => { S.hole.visible = k > 0.01; S.hole.scale.setScalar(0.3 + 0.7 * clamp(k)); };
  // the yo-yo hole in the sandbox
  S.sandHole = new THREE.Mesh(new THREE.CircleGeometry(0.9, 18), mat(0xc8a868, { roughness: 1 })); S.sandHole.rotation.x = -Math.PI / 2; scene.add(S.sandHole); S.sandHole.visible = false;

  // ---------- fx ----------
  S.puff = puffs(scene, 50); S.stars = starsFx(scene, 40); S.word = words(scene, 8); S.emo = emojis(scene, 24);
  S.burst = K.sparkle(scene, 0xfff1b0); S.glow = sprite(scene, glowSprite(), { additive: true }); S.glow2 = sprite(scene, glowSprite(), { additive: true });
  const cc = [0xff5c8a, 0xffd34d, 0x3ecf8e, 0x58c4f0, 0xb68cf0, 0xff9a2e];
  S.candies = debris(scene, (i) => { const g = new THREE.Group(); const c = new THREE.Mesh(geo('candyS', () => new THREE.SphereGeometry(0.22, 8, 6)), mat(cc[i % 6], { roughness: 0.3 })); c.scale.set(1.5, 1, 1); g.add(c);
    for (const s of [-1, 1]) { const w = new THREE.Mesh(geo('candyW', () => new THREE.ConeGeometry(0.14, 0.22, 6)), c.material); w.rotation.z = s * Math.PI / 2; w.position.x = s * 0.4; g.add(w); } return g; }, 60);
  S.dirt = debris(scene, () => new THREE.Mesh(geo('dirtB', () => new THREE.IcosahedronGeometry(0.22, 0)), mat(0x6a4a2a, { roughness: 1, flatShading: true })), 40);
  S.sandFx = debris(scene, () => new THREE.Mesh(geo('sandB', () => new THREE.IcosahedronGeometry(0.16, 0)), mat(0xf2dca0, { roughness: 1 })), 30);
  S.splash = debris(scene, () => new THREE.Mesh(geo('drop', () => new THREE.SphereGeometry(0.12, 6, 5)), new THREE.MeshStandardMaterial({ color: 0xcfefff, roughness: 0.1, transparent: true, opacity: 0.8 })), 30);
  S.trail = trail(scene, 400); S.trail2 = trail(scene, 400, 0x7fe0ff); S.web = trail(scene, 3000, 0xffd34d, 2.6);
  S.webAll = (k) => {   // every walk at once, as far as k
    const all = []; for (const w of WEB) all.push(...w.map((q, i) => ({ q, i, w })));
    // draw each walk with its own k into the one mesh
    const m = S.web.mesh; let n = 0; const M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3();
    for (const w of WEB) {
      const info = pathInfo(w), end = info.L * clamp(k);
      for (let d = 0; d <= end && n < 3000; d += 4.2) {
        const [x, z, i] = pointAt(info, d / info.L); const a = info.pts[i], b = info.pts[i + 1];
        e.set(0, -Math.atan2(b[1] - a[1], b[0] - a[0]), 0); q.setFromEuler(e); v.set(x, 0.14, z); sc.set(1, 1, 1); M4.compose(v, q, sc); m.setMatrixAt(n++, M4);
      }
    }
    m.count = n; m.instanceMatrix.needsUpdate = true; void all;
  };

  // ---------- light: 0 day, 1 golden hour ----------
  const PAL = [
    { sun: 0xfff0d6, si: 3.0, hemi: 0xdcefff, hi: 1.25, top: 0x2f86e0, bot: 0xcfe8ff, fog: 0xcfe6fb, sy: 1.0 },
    { sun: 0xffa860, si: 2.7, hemi: 0xffd0a8, hi: 1.0, top: 0x5a70d8, bot: 0xffb07a, fog: 0xf6c09a, sy: 0.38 },
  ];
  const cA = new THREE.Color(), cB = new THREE.Color();
  const mix = (a, b, k) => cA.setHex(a).lerp(cB.setHex(b), k).getHex();
  S.mood = 0;
  S.setMood = (k) => {
    k = clamp(k); S.mood = k; const A = PAL[0], B = PAL[1];
    S.sun.color.setHex(mix(A.sun, B.sun, k)); S.sun.intensity = lerp(A.si, B.si, k);
    S.hemi.color.setHex(mix(A.hemi, B.hemi, k)); S.hemi.intensity = lerp(A.hi, B.hi, k);
    S.sky.material.uniforms.top.value.setHex(mix(A.top, B.top, k));
    S.sky.material.uniforms.bottom.value.setHex(mix(A.bot, B.bot, k));
    scene.fog.color.setHex(mix(A.fog, B.fog, k));
  };
  S.light = (x, z, k = 1, front = false) => {
    S.sunAt(x, z, k);
    const sy = lerp(1, PAL[1].sy, S.mood);
    S.sun.position.set(x - 90 * k * (1 - sy) + 55 * k * sy, 95 * k * sy + 12, z + (front ? -75 : 75) * k);
  };
  // the waterfall's water moves; the foam rings spread
  S.tick = (T) => {
    S.fallTex.offset.y = (T * 1.4) % 1;
    S.foam.forEach((m, i) => { const f = (T * 0.8 + i / 4) % 1; m.scale.setScalar(1 + f * 5); m.material.opacity = 0.5 * (1 - f); });
    S.candles.flames.forEach((f, i) => { f.scale.set(1 + 0.15 * Math.sin(T * 23 + i), 1.8 + 0.3 * Math.sin(T * 17 + i * 2), 1); });
    S.balloons.forEach((b, i) => { b.userData.y0 ??= b.position.y; b.position.y = b.userData.y0 + Math.sin(T * 1.6 + i) * 0.25; b.rotation.z = Math.sin(T * 1.1 + i) * 0.06; });
  };
  S.reset = () => {
    S.setMood(0);
    for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.rotation.set(0, 0, 0); c.body.visible = true; }
    for (const o of S.props) o.visible = false;
    S.mapB.children[0].material.opacity = 1;
    for (const o of [S.gMap, S.mapA, S.mapB, S.mapAB, S.scroll, S.scroll2, S.oldScroll, S.frog, S.tin.g, S.note, S.sandHole, S.yoyo, S.bdayBalloon]) o.visible = false;
    S.chest.candy.visible = true; S.gMap.scale.set(1, 1, 1); S.myMap.scale.set(1, 1, 1); S.zoeMap.scale.set(1, 1, 1); S.tyMap.scale.set(1, 1, 1); S.miaMap.scale.set(1, 1, 1);
    S.myMap.position.set(0, 3.3, 2.15); S.myMap.rotation.set(0.45, Math.PI, 0); S.zoeMap.position.set(0, 3.3, 2.15); S.zoeMap.rotation.set(0.45, Math.PI, 0);
    S.chest.lid.rotation.x = 0; S.tin.lid.rotation.x = 0; S.frog.scale.setScalar(1); S.frog.userData.throat.scale.setScalar(0.4);
    S.dig(0); S.candles.g.visible = true;
    S.puff.clear(); S.stars.clear(); S.word.clear(); S.emo.clear(); S.candies.clear(); S.dirt.clear(); S.sandFx.clear(); S.splash.clear();
    S.burst([0, 0, 0], 1, 0); S.glow.hide(); S.glow2.hide();
    S.trail.clear(); S.trail2.clear(); S.web.clear();
    for (const m of [S.myMap, S.zoeMap, S.mapA, S.mapB]) m.userData.paper.draw({ k: 0 });
  };
  S.reset();
  return S;
}
