// Sets for "In This Town - The Goat Who Picked Me" (Part 49). Comedy / underdog, warm ending.
// THE TOWN ('town'): Main Street dressed for the PET PARADE, the parade running east (+x) from the START arch ("PET
// PARADE", the big "312 PETS" board) to the FINISH arch. Pets sit in rows on both sidewalks (instanced), the town stands
// behind them, bunting across the street. On the north side: the fire station and, beside it, TURNIP's pen (a wooden
// fence with a "BEWARE OF GOAT" sign, his shed, a straw bale, a trough, and his "collection": four bitten mailboxes, the
// mayor's chewed top hat, one bent trumpet). THE LOOP CLUE: a neat little pile of carrot tops at the foot of his fence by
// the feeding gap (S.pile(k) grows it: 1 = small and neat, 3+ = thirty years of carrots); Dad has straw in his hair and a
// carrot in his coat pocket. The bakery (a wedding cake on a display table outside), the fountain in the little plaza,
// Grandma's bench (Sir Shelly), Mr. Ortiz's spot (his parrot), the finish arch with a chequered line.
// TURNIP: a blocky cream goat with brown patches (one round his left eye), small curved horns, a little brown beard, a
// red collar with a bell, huge expressive eyes, three legs (the back left one is missing; he hops). Expressions: neutral,
// grumpy, sad, happy, chew, gentle, goofy, shock, hopeful, determined, sleep, love; mouths: smile, open, chew, grin,
// frown, tongue, o, flat; cream on his face after the cake. Also: the goose (angry, honks, flaps), Marshmallow (the
// fluffiest white puppy), the parrot (Mr. Ortiz's), Sir Shelly, 47 bone-shaped dog biscuits, my "8 TODAY" sash.
// S.setMood(k): 0 day, 1 dawn (warm, low sun: the fence at six in the morning).
// THE HOME ('home'): my bedroom (birthday morning, the Marshmallow poster, a box of dog biscuits, a dream bubble) and
// the kitchen at dawn (the clock at 6:00, the front door open to a pink sky).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { box, mat, geo, canvasTex, rng, clamp, lerp, glowSprite, stars, rbox } from '/src/lib.js';
import { Character } from '/src/char.js';
import { Pet } from '/src/animals.js';
import { Crowd } from '/src/crowd.js';
import * as K from '/src/kit.js';

// ---------- looks (our family, as in Parts 43-48) ----------
export const ME = { roblox: true, skin: 0xf3c9a2, hair: 0x3a2414, hairStyle: 'messy', shirt: 0x2f8fd6, hoodie: true, pants: 0x2a2f3a, jeans: true,
  sneakers: 0xffd34d, sole: 0xffffff, scale: 0.86 };
// Dad: our family's dad (Part 45's), in his brown work coat; straw in his hair and a carrot in his pocket are added below
export const DAD = { roblox: true, skin: 0xf3c9a2, hair: 0x3a2414, hairStyle: 'short', shirt: 0x58a6d8, jacket: 0x8a5a30, buttons: 0xf2c14e,
  pants: 0x3a4152, jeans: true, shoes: 0x4a2e1c, sole: 0x2a1a10, scale: 1.04 };
// Dad at eight, thirty years ago (Part 45's kid Dad) with his own birthday sash
const KIDDAD = { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0x3a2414, hairStyle: 'messy', shirt: 0xffd34d, pants: 0x2a2f3a, jeans: true,
  sneakers: 0xd9303d, sole: 0xffffff, hat: 'cap', hatColor: 0x2f8fd6, scale: 0.84 };
// my little sister
const SIS = { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0x3a2414, hairStyle: 'pigtails', shirt: 0xff7ab0, pants: 0x9a7ae0,
  sneakers: 0xffffff, sole: 0xff7ab0, scale: 0.6 };
export const GRANDMA = { roblox: true, skin: 0xf3d0b0, hair: 0xdedede, hairStyle: 'bun', glasses: true, shirt: 0xb06fb0, jacket: 0xf6b8cc, buttons: 0xffffff,
  pants: 0x6b5a8a, slippers: 0xff8fb8, scale: 0.94 };
const YOUNG_GMA = { roblox: true, tee: true, skin: 0xf3d0b0, hair: 0x6a3a1e, hairStyle: 'pigtails', shirt: 0xff8fb8, apron: 0xffffff, pants: 0xff8fb8,
  sneakers: 0xd9303d, sole: 0xffffff, scale: 0.72 };
const MAYOR = { roblox: true, skin: 0xf0c8a0, hair: 0x9a9a9a, hairStyle: 'short', mustache: 0x8a8a8a, shirt: 0xffffff, jacket: 0x2b3a67, tie: 0xd9303d,
  sash: 0xe0b030, pants: 0x2b3a67, shoes: 0x1a1a1e, sole: 0x1a1a1e, belly: true, hat: 'tophat', scale: 1.1 };
const ORTIZ = { roblox: true, skin: 0xc8946a, hair: 0x2a1d14, hairStyle: 'short', mustache: 0x2a1d14, shirt: 0x7a5236, pants: 0x6b4630,
  shoes: 0x4a3020, sole: 0x2a1a10 };
const BAKER = { roblox: true, skin: 0xe8b48a, hair: 0x3a2a1a, hairStyle: 'short', mustache: 0x3a2a1a, shirt: 0xffffff, apron: 0xf6d6e2, pants: 0xd8d8de,
  shoes: 0xf4f4f4, sole: 0xdddddd, belly: true, hat: 'chef' };
const DRUM = { roblox: true, skin: 0x9c6a45, hair: 0x1f1a18, hairStyle: 'short', shirt: 0xffffff, jacket: 0xd9303d, buttons: 0xf2c14e, pants: 0xffffff,
  shoes: 0x1a1a1e, sole: 0x1a1a1e, hat: 'cap', hatColor: 0xd9303d };
const DRUM2 = { ...DRUM, skin: 0xf0c8a0, hair: 0xd8692a };
// kids Turnip picked over the years (each in a birthday sash), and the kid at the end who doesn't run
const KID_A = { roblox: true, tee: true, skin: 0xe8b48a, hair: 0x1c1712, hairStyle: 'spiky', shirt: 0x3ecf8e, pants: 0x2b3a67, jeans: true, sneakers: 0xffffff, scale: 0.84 };
const KID_B = { roblox: true, tee: true, skin: 0xf6d2b0, hair: 0xf2c75c, hairStyle: 'ponytail', shirt: 0xb68cf0, pants: 0x2a2a35, sneakers: 0xb68cf0, scale: 0.82 };
const KID_C = { roblox: true, tee: true, skin: 0x9c6a45, hair: 0x1f1a18, hairStyle: 'afro', shirt: 0xff6f91, pants: 0x2f3550, sneakers: 0xffffff, scale: 0.84 };

// ---------- layout (Main Street runs along x; the parade goes east, +x) ----------
export const WALK = 0.5;                  // the sidewalk top
export const PLAZA_Y = 0.3;               // the little plaza round the fountain
export const START_X = -178;              // the START arch
export const FINISH_X = 62;               // the FINISH arch (the chequered line across the road)
export const FIRE = [-152, -20];          // the fire station (front faces +z, the street)
export const PEN = { x0: -137, x1: -111, zf: -14.2, zb: -33 };   // Turnip's pen: front fence along z = zf
export const GAP_X = -118.6;              // the feeding gap in his front fence (Dad's carrot goes through here)
export const PILE_AT = [-118.6, -13.25];  // the carrot tops pile at the foot of the fence, by the gap
export const BREAK = [-129.5, -121.5];    // the stretch of fence Turnip smashes through
export const SHED = [-115.2, -28.2];
export const MARSH_AT = [-101, -8.6];     // Marshmallow's spot on the north sidewalk
export const BAKERY = [-62, -20];
export const CAKE = [-58, -13.4];         // the wedding cake on its display table outside the bakery
export const FOUNT = [0, 0];              // the fountain in the middle of the plaza (radius PLAZA_R)
export const PLAZA_R = 17;
export const ORTIZ_AT = [26, 9.0];        // Mr. Ortiz and his parrot on the south sidewalk
export const GMA_BENCH = [42, 11.2];      // Grandma's bench (south side, facing the street, -z)
// the home set: two open-front rooms
export const BED = [0, 0];                // my bedroom centre
export const KIT = [90, 0];               // the kitchen centre

// ---------- textures ----------
const TXC = new Map();
const TX = (k, f) => { if (!TXC.has(k)) TXC.set(k, f()); return TXC.get(k); };
const lm = (c, o = {}) => mat(c, { roughness: 0.85, ...o });
function blobPath(g, x, y, rx, ry, seed, n = 9) {
  const r = rng(seed); g.beginPath();
  for (let k = 0; k <= n; k++) { const a = k / n * Math.PI * 2, f = 0.8 + r() * 0.35; const px = x + Math.cos(a) * rx * f, py = y + Math.sin(a) * ry * f; if (k) g.lineTo(px, py); else g.moveTo(px, py); }
  g.closePath();
}
const goatFurTex = (patches = true) => TX('gfur' + patches, () => canvasTex(512, 512, (g) => {
  g.fillStyle = '#f6eedc'; g.fillRect(0, 0, 512, 512);
  const r = rng(49);
  for (let i = 0; i < 2400; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.35)' : 'rgba(170,140,100,0.10)'; g.fillRect(r() * 512, r() * 512, 2, 6 + r() * 6); }
  if (patches) {
    g.fillStyle = '#9a6438'; blobPath(g, 150, 170, 110, 90, 3); g.fill(); blobPath(g, 380, 360, 80, 70, 5); g.fill(); blobPath(g, 420, 90, 50, 40, 7); g.fill();
    g.fillStyle = 'rgba(120,70,30,0.35)'; for (let i = 0; i < 300; i++) g.fillRect(60 + r() * 180, 90 + r() * 160, 2, 6);
  }
}));
// Turnip's eyes (the upper front of his head): big round eyes, brows, a brown patch round his left eye
const GF = {
  neutral: { lid: 0.12, brow: 'level' }, grumpy: { lid: 0.48, brow: 'angry', py: 8 }, sad: { lid: 0.1, brow: 'worried', py: 18, wet: true },
  happy: { closed: 'happy', brow: 'up', blush: true }, chew: { lid: 0.45, brow: 'relaxed', blush: true }, gentle: { lid: 0.32, brow: 'up', blush: true, py: 8 },
  goofy: { lid: 0, brow: 'high', wonky: true }, shock: { lid: 0, brow: 'high', small: true }, hopeful: { lid: 0, brow: 'worried', big: true, blush: true },
  determined: { lid: 0.22, brow: 'angry' }, sleep: { closed: 'sleep', brow: 'relaxed', blush: true }, love: { closed: 'happy', brow: 'up', blush: true, hearts: true },
  look: { lid: 0.12, brow: 'up', px: 18 }, lookL: { lid: 0.12, brow: 'up', px: -18 }, up: { lid: 0.05, brow: 'up', py: -16, big: true, blush: true },
};
const goatEyes = (key) => TX('ge' + key, () => canvasTex(512, 320, (g) => {
  let k = key, px = 0, py = 0;
  if (k.includes('@')) { const [a, b] = k.split('@'); k = a; [px, py] = b.split(',').map(Number); }
  const E = GF[k] || GF.neutral; px += E.px || 0; py += E.py || 0;
  g.clearRect(0, 0, 512, 320);
  const ink = '#1c1418';
  // the patch round his left eye (viewer's right)
  g.fillStyle = '#9a6438'; blobPath(g, 368, 168, 118, 112, 11, 11); g.fill();
  if (E.blush) { g.fillStyle = 'rgba(255,120,140,0.42)'; for (const x of [70, 442]) { g.beginPath(); g.ellipse(x, 262, 46, 26, 0, 0, 6.3); g.fill(); } }
  const R = E.big ? 82 : E.small ? 76 : 76, RY = R * 1.1;
  for (const [i, x] of [[0, 148], [1, 364]]) {
    const y = 172;
    g.lineCap = 'round';
    if (E.closed === 'happy') { g.strokeStyle = ink; g.lineWidth = 16; g.beginPath(); g.arc(x, y + 26, 48, 1.12 * Math.PI, 1.88 * Math.PI); g.stroke(); }
    else if (E.closed === 'sleep') { g.strokeStyle = ink; g.lineWidth = 14; g.beginPath(); g.arc(x, y - 6, 46, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
    else {
      g.fillStyle = '#ffffff'; g.strokeStyle = ink; g.lineWidth = 9;
      g.beginPath(); g.ellipse(x, y, R, RY, 0, 0, 6.3); g.fill(); g.stroke();
      let qx = px, qy = py;
      if (E.wonky) { qx = i ? 22 : -26; qy = i ? 26 : -22; }
      const pr = E.small ? 22 : E.big ? 50 : 42;
      g.save(); g.beginPath(); g.ellipse(x, y, R - 4, RY - 4, 0, 0, 6.3); g.clip();
      g.fillStyle = '#7a4a22'; g.beginPath(); g.arc(x + qx, y + 6 + qy, pr, 0, 6.3); g.fill();
      g.fillStyle = ink; g.beginPath(); g.arc(x + qx, y + 6 + qy, pr * 0.62, 0, 6.3); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x + qx - pr * 0.38, y + qy - pr * 0.3, pr * 0.34, 0, 6.3); g.fill();
      g.beginPath(); g.arc(x + qx + pr * 0.36, y + qy + pr * 0.42, pr * 0.15, 0, 6.3); g.fill();
      if (E.big) { g.beginPath(); g.arc(x + qx + pr * 0.1, y + qy - pr * 0.45, pr * 0.12, 0, 6.3); g.fill(); }
      if (E.hearts) { /* unused with closed eyes */ }
      // the lid: a fur-coloured cap from the top
      if (E.lid > 0) { g.fillStyle = i ? '#9a6438' : '#efe3c8'; g.fillRect(x - R - 6, y - RY - 6, 2 * R + 12, (2 * RY + 12) * E.lid + 4); }
      g.restore();
      if (E.lid > 0) { g.strokeStyle = ink; g.lineWidth = 11; const ly = y - RY + 2 * RY * E.lid; g.beginPath(); g.moveTo(x - R * 0.95, ly + 4); g.quadraticCurveTo(x, ly - 6, x + R * 0.95, ly + 4); g.stroke(); }
      if (E.wet) { g.strokeStyle = 'rgba(120,190,255,0.95)'; g.lineWidth = 10; g.beginPath(); g.arc(x, y + 4, R - 6, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke();
        g.fillStyle = 'rgba(130,200,255,0.95)'; const tx = x + (i ? 40 : -40), ty = y + RY + 6; g.beginPath(); g.moveTo(tx, ty - 22); g.quadraticCurveTo(tx + 16, ty, tx, ty + 14); g.quadraticCurveTo(tx - 16, ty, tx, ty - 22); g.fill(); }
    }
    // brows: short fuzzy tufts
    const b = { level: [0, 0, 70], up: [-8, -10, 58], high: [-14, -16, 44], relaxed: [6, 4, 78], angry: [-16, 22, 74], worried: [22, -18, 60] }[E.brow];
    const dir = i ? -1 : 1;   // outer side
    g.strokeStyle = i ? '#5a3418' : '#8a5a30'; g.lineWidth = 20;
    g.beginPath(); g.moveTo(x - 42 * dir, b[2] + b[0]); g.lineTo(x + 38 * dir, b[2] + b[1]); g.stroke();
  }
}));
// the muzzle: a pink nose, nostrils and the mouth
const goatMouth = (k) => TX('gm' + k, () => canvasTex(256, 200, (g) => {
  g.clearRect(0, 0, 256, 200);
  const ink = '#2a1a1c';
  g.fillStyle = '#f2a2aa'; g.beginPath(); g.moveTo(86, 34); g.quadraticCurveTo(128, 18, 170, 34); g.quadraticCurveTo(162, 70, 128, 76); g.quadraticCurveTo(94, 70, 86, 34); g.fill();
  g.fillStyle = ink; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(128 + s * 22, 46, 8, 11, s * 0.4, 0, 6.3); g.fill(); }
  g.strokeStyle = ink; g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.moveTo(128, 76); g.lineTo(128, 104); g.stroke();
  const my = 110;
  switch (k) {
    case 'open': case 'bleat':
      g.fillStyle = '#5a1620'; g.beginPath(); g.moveTo(70, my - 6); g.quadraticCurveTo(128, my + 6, 186, my - 6); g.quadraticCurveTo(178, my + 76, 128, my + 80); g.quadraticCurveTo(78, my + 76, 70, my - 6); g.fill();
      g.fillStyle = '#ff7f95'; g.beginPath(); g.ellipse(128, my + 56, 34, 18, 0, 0, 6.3); g.fill(); break;
    case 'o': g.fillStyle = '#5a1620'; g.beginPath(); g.ellipse(128, my + 18, 20, 24, 0, 0, 6.3); g.fill(); break;
    case 'chew': g.beginPath(); g.moveTo(74, my + 6); g.quadraticCurveTo(100, my + 22, 128, my + 4); g.quadraticCurveTo(156, my + 22, 182, my + 6); g.stroke(); break;
    case 'chew2': g.beginPath(); g.moveTo(80, my + 14); g.quadraticCurveTo(104, my - 2, 128, my + 14); g.quadraticCurveTo(152, my - 2, 176, my + 14); g.stroke(); break;
    case 'grin':
      g.fillStyle = '#3a1018'; g.beginPath(); g.moveTo(60, my - 4); g.quadraticCurveTo(128, my + 90, 196, my - 4); g.quadraticCurveTo(128, my + 24, 60, my - 4); g.fill();
      g.fillStyle = '#fbfbf0'; g.fillRect(84, my + 6, 88, 14); break;
    case 'frown': g.beginPath(); g.arc(128, my + 46, 44, 1.2 * Math.PI, 1.8 * Math.PI); g.stroke(); break;
    case 'flat': g.beginPath(); g.moveTo(88, my + 10); g.lineTo(168, my + 10); g.stroke(); break;
    case 'tongue':
      g.beginPath(); g.arc(128, my - 30, 56, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke();
      g.fillStyle = '#ff7f95'; g.beginPath(); g.ellipse(150, my + 44, 24, 32, 0.2, 0, 6.3); g.fill();
      g.strokeStyle = '#c94a66'; g.lineWidth = 5; g.beginPath(); g.moveTo(150, my + 22); g.lineTo(152, my + 58); g.stroke(); break;
    default: g.beginPath(); g.arc(128, my - 34, 54, 0.22 * Math.PI, 0.78 * Math.PI); g.stroke();   // smile
  }
}));
// the goose's face: two fierce little eyes under heavy brows
const gooseFace = (k) => TX('gf' + k, () => canvasTex(256, 128, (g) => {
  g.clearRect(0, 0, 256, 128);
  for (const [i, x] of [[0, 74], [1, 182]]) {
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, 70, 34, 36, 0, 0, 6.3); g.fill();
    g.fillStyle = '#1a1418'; g.beginPath(); g.arc(x + (i ? -8 : 8), 76, k === 'shock' ? 10 : 17, 0, 6.3); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x + (i ? -12 : 4), 70, 5, 0, 6.3); g.fill();
    g.strokeStyle = '#1a1418'; g.lineWidth = 15; g.lineCap = 'round'; g.beginPath();
    if (k === 'shock') { g.moveTo(x - 30, 22); g.lineTo(x + 30, 22); }
    else if (k === 'smug') { g.moveTo(x - 30, 44); g.lineTo(x + 30, 44); }
    else { const inner = i ? -1 : 1; g.moveTo(x - 32 * inner, 26); g.lineTo(x + 30 * inner, 52); }
    g.stroke();
    if (k === 'smug') { g.fillStyle = '#ffffff'; g.fillRect(x - 36, 20, 72, 30); g.strokeStyle = '#1a1418'; g.lineWidth = 9; g.beginPath(); g.moveTo(x - 34, 50); g.lineTo(x + 34, 50); g.stroke(); }
  }
}));
const sashTex = (txt = '8 TODAY') => TX('sash' + txt, () => canvasTex(1024, 192, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 192); gr.addColorStop(0, '#ffe36a'); gr.addColorStop(0.5, '#ffd034'); gr.addColorStop(1, '#f2b41e');
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 192);
  g.fillStyle = '#e0303a'; g.fillRect(0, 0, 1024, 18); g.fillRect(0, 174, 1024, 18);
  g.font = '900 118px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 16; g.strokeStyle = '#ffffff'; g.lineJoin = 'round'; g.strokeText(txt, 512, 102);
  g.fillStyle = '#d42a36'; g.fillText(txt, 512, 102);
  g.fillStyle = '#ffffff';
  for (const x of [120, 904]) { g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 18 : 40; g.lineTo(x + Math.cos(a) * rr, 98 + Math.sin(a) * rr); } g.fill(); }
}));
const checkerTex = () => TX('chk', () => canvasTex(256, 32, (g) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#111' : '#fff'; g.fillRect(i * 16, j * 16, 16, 16); } }, { repeat: [3, 1] }));
const strawTex = () => TX('straw', () => canvasTex(256, 256, (g) => {
  g.fillStyle = '#e8c45a'; g.fillRect(0, 0, 256, 256); const r = rng(8);
  for (let i = 0; i < 700; i++) { g.strokeStyle = r() < 0.5 ? 'rgba(160,110,30,0.5)' : 'rgba(255,240,170,0.7)'; g.lineWidth = 2; g.beginPath(); const x = r() * 256, y = r() * 256; g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 30, y + (r() - 0.5) * 10); g.stroke(); }
  g.fillStyle = 'rgba(150,40,30,0.8)'; g.fillRect(0, 70, 256, 10); g.fillRect(0, 176, 256, 10);
}));
const plankTex = () => TX('plank', () => canvasTex(64, 256, (g) => {
  g.fillStyle = '#b07a48'; g.fillRect(0, 0, 64, 256); const r = rng(3);
  for (let i = 0; i < 40; i++) { g.fillStyle = r() < 0.5 ? 'rgba(90,50,20,0.25)' : 'rgba(255,220,170,0.15)'; g.fillRect(r() * 64, r() * 256, 2, 20 + r() * 60); }
  g.fillStyle = '#3a2a20'; for (const y of [40, 210]) { g.beginPath(); g.arc(32, y, 4, 0, 6.3); g.fill(); }
}));
const posterTex = () => TX('mposter', () => canvasTex(512, 680, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 680); gr.addColorStop(0, '#ff9ac8'); gr.addColorStop(1, '#b48cf0'); g.fillStyle = gr; g.fillRect(0, 0, 512, 680);
  g.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = 0; i < 14; i++) { const x = (i * 97) % 512, y = (i * 173) % 680; g.beginPath(); g.arc(x, y, 14, 0, 6.3); g.fill(); }
  // a fluffy white puppy: puffs
  g.fillStyle = '#ffffff'; const r = rng(4);
  for (let i = 0; i < 26; i++) { const a = r() * 6.28, d = r() * 120; g.beginPath(); g.arc(256 + Math.cos(a) * d * 1.1, 380 + Math.sin(a) * d * 0.8, 50 + r() * 22, 0, 6.3); g.fill(); }
  for (let i = 0; i < 14; i++) { const a = r() * 6.28, d = r() * 70; g.beginPath(); g.arc(256 + Math.cos(a) * d, 250 + Math.sin(a) * d * 0.8, 44 + r() * 16, 0, 6.3); g.fill(); }
  g.fillStyle = '#f2e6d0'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(256 + s * 108, 250, 38, 64, s * 0.3, 0, 6.3); g.fill(); }
  g.fillStyle = '#1c1418'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(256 + s * 46, 240, 20, 26, 0, 0, 6.3); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(256 + s * 46 - 7, 232, 7, 0, 6.3); g.fill(); g.fillStyle = '#1c1418'; }
  g.beginPath(); g.ellipse(256, 290, 22, 15, 0, 0, 6.3); g.fill();
  g.fillStyle = '#ff7f95'; g.beginPath(); g.ellipse(262, 322, 14, 20, 0.2, 0, 6.3); g.fill();
  g.fillStyle = '#ff4f8a'; for (const [x, y] of [[90, 140], [430, 170], [400, 560]]) { g.beginPath(); g.moveTo(x, y + 18); g.bezierCurveTo(x - 34, y - 8, x - 12, y - 34, x, y - 12); g.bezierCurveTo(x + 12, y - 34, x + 34, y - 8, x, y + 18); g.fill(); }
  g.font = '900 64px Montserrat'; g.textAlign = 'center'; g.lineWidth = 12; g.strokeStyle = '#ffffff'; g.lineJoin = 'round';
  g.strokeText('MARSHMALLOW', 256, 92); g.fillStyle = '#d42a6a'; g.fillText('MARSHMALLOW', 256, 92);
  g.font = '900 40px Montserrat'; g.strokeText('FLUFFIEST PUPPY', 256, 632); g.fillStyle = '#5a3aa0'; g.fillText('FLUFFIEST PUPPY', 256, 632);
}));
const clockTex = () => TX('clock', () => canvasTex(256, 256, (g) => {
  g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(128, 128, 120, 0, 6.3); g.fill();
  g.strokeStyle = '#d9303d'; g.lineWidth = 14; g.stroke();
  g.fillStyle = '#2a2a30'; g.font = '900 34px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let k = 1; k <= 12; k++) { const a = k / 12 * 6.283; g.fillText(String(k), 128 + Math.sin(a) * 90, 128 - Math.cos(a) * 90); }
}));
const dawnView = () => TX('dawn', () => canvasTex(256, 256, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5a6ad8'); gr.addColorStop(0.45, '#ff9ab0'); gr.addColorStop(0.75, '#ffc27a'); gr.addColorStop(1, '#ffe0a0');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,240,200,0.95)'; g.beginPath(); g.arc(170, 190, 26, 0, 6.3); g.fill();
  g.fillStyle = '#6a8a5a'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, 200); g.quadraticCurveTo(90, 170, 150, 205); g.quadraticCurveTo(210, 185, 256, 200); g.lineTo(256, h); g.fill();
  g.fillStyle = '#4a6a4a'; for (const x of [40, 220]) { g.beginPath(); g.arc(x, 196, 22, 0, 6.3); g.fill(); }
}));
const dayView = () => TX('dayv', () => canvasTex(256, 256, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4a9ae8'); gr.addColorStop(1, '#cfe8ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff'; for (const [x, y, r] of [[60, 60, 22], [84, 54, 26], [108, 62, 20], [190, 96, 16], [208, 92, 20]]) { g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); }
  g.fillStyle = '#5dbb4f'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, 190); g.quadraticCurveTo(80, 160, 140, 196); g.quadraticCurveTo(200, 170, 256, 190); g.lineTo(256, h); g.fill();
}));
const bubbleTex = () => TX('bubble', () => canvasTex(512, 512, (g) => {
  g.clearRect(0, 0, 512, 512); const r = rng(6);
  g.fillStyle = '#ffffff';
  for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283; g.beginPath(); g.arc(256 + Math.cos(a) * 170, 256 + Math.sin(a) * 150, 78 + r() * 18, 0, 6.3); g.fill(); }
  g.beginPath(); g.ellipse(256, 256, 200, 175, 0, 0, 6.3); g.fill();
  g.fillStyle = 'rgba(190,220,255,0.55)'; g.beginPath(); g.ellipse(256, 270, 190, 160, 0, 0, 6.3); g.fill();
}));

// ---------- props ----------
function holdIn(c, obj, side = 'R', off = [0, -2.1, 0.25], rot = [0, 0, 0]) {
  const sh = side === 'R' ? c.shR : c.shL; sh.add(obj); obj.position.set(...off); obj.rotation.set(...rot); obj.traverse((q) => { q.userData.keep = true; }); return obj;
}
const shadowAll = (g) => { g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return g; };
// a bone-shaped dog biscuit (geometry merged; about 0.62 long)
const biscuitGeo = () => geo('biscuit', () => {
  const parts = [new THREE.BoxGeometry(0.42, 0.14, 0.16)];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const s = new THREE.SphereGeometry(0.1, 8, 6); s.translate(sx * 0.23, 0, sz * 0.075); parts.push(s); }
  const m = mergeGeometries(parts.map((p) => p.index ? p.toNonIndexed() : p)); m.computeVertexNormals(); return m;
});
export function carrot(s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s);
  const c = new THREE.Mesh(geo('carrotC', () => new THREE.ConeGeometry(0.17, 1.1, 10)), mat(0xf2801e, { roughness: 0.55 })); c.rotation.x = Math.PI; c.position.y = -0.55; g.add(c);
  for (let k = 0; k < 4; k++) { const l = new THREE.Mesh(geo('carrotL', () => new THREE.ConeGeometry(0.06, 0.6, 5)), mat(0x4fae45)); l.position.set(Math.cos(k * 1.6) * 0.05, 0.28, Math.sin(k * 1.6) * 0.05); l.rotation.set(Math.sin(k * 2.1) * 0.5, 0, Math.cos(k * 2.1) * 0.5); g.add(l); }
  return shadowAll(g);
}
// the leafy top of an eaten carrot: a little tuft of leaves on an orange stub
const topGeoL = () => geo('ctopL', () => { const parts = []; for (let k = 0; k < 4; k++) { const c = new THREE.ConeGeometry(0.07, 0.62, 5); c.translate(0, 0.31, 0); c.rotateZ((k - 1.5) * 0.35); c.rotateY(k * 1.3); parts.push(c.toNonIndexed()); } const m = mergeGeometries(parts); m.computeVertexNormals(); return m; });
function weddingCake(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const icing = mat(0xfffaf4, { roughness: 0.55 }), pink = mat(0xffa8c8, { roughness: 0.5 });
  const tier = (parent, r, h, y) => {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 36), icing); c.position.y = y + h / 2; parent.add(c);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.14, 8, 40), pink); rim.rotation.x = Math.PI / 2; rim.position.y = y + h; parent.add(rim);
    for (let k = 0; k < Math.round(r * 6); k++) { const a = k / Math.round(r * 6) * Math.PI * 2; const d = new THREE.Mesh(geo('cdot', () => new THREE.SphereGeometry(0.14, 8, 6)), pink); d.position.set(Math.cos(a) * (r + 0.05), y + h * 0.55, Math.sin(a) * (r + 0.05)); parent.add(d); }
  };
  const cake = new THREE.Group(); cake.position.y = 3.3; g.add(cake);
  tier(cake, 1.9, 1.5, 0); tier(cake, 1.4, 1.4, 1.5); tier(cake, 0.95, 1.2, 2.9);
  const top = new THREE.Group(); top.position.y = 4.1; cake.add(top);
  box(top, 0.28, 0.6, 0.2, 0x1a1a1e, -0.22, 0.3, 0, { r: 0.06 }); box(top, 0.24, 0.24, 0.2, 0xf0c8a0, -0.22, 0.75, 0, { r: 0.08 });
  const dress = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.65, 12), icing); dress.position.set(0.22, 0.32, 0); top.add(dress); box(top, 0.22, 0.22, 0.2, 0xf0c8a0, 0.22, 0.76, 0, { r: 0.08 });
  // the display table with a pink cloth and a little sign
  box(g, 5.0, 0.3, 3.4, 0xffffff, 0, 3.15, 0, { r: 0.05 });
  box(g, 5.2, 2.4, 3.6, 0xffc8dc, 0, 1.75, 0, { r: 0.06 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.25, 0.6, 0.25, 0x8a5a3a, sx * 2.2, 0.3, sz * 1.4, { r: 0.04 });
  K.signBoard(g, ['WEDDING', 'CAKE'], 2.0, 3.9, 1.6, 1.3, 0.9, { bg: '#ffffff', fg: '#d42a6a', border: '#ff8fb8' }, 0);
  // the splat (after Turnip): a flattened cake and cream all over
  const splat = new THREE.Group(); splat.visible = false; g.add(splat);
  const cm = mat(0xfffaf4, { roughness: 0.5 });
  const r = rng(19);
  for (let k = 0; k < 16; k++) { const b = new THREE.Mesh(geo('cream', () => new THREE.SphereGeometry(1, 10, 8)), k % 4 === 0 ? pink : cm); const a = r() * 6.28, d = r() * 2.4; b.position.set(Math.cos(a) * d, 3.35 + r() * 0.5, Math.sin(a) * d * 0.7); b.scale.set(0.5 + r() * 0.5, 0.22 + r() * 0.25, 0.5 + r() * 0.5); splat.add(b); }
  for (let k = 0; k < 10; k++) { const b = new THREE.Mesh(geo('cream', () => new THREE.SphereGeometry(1, 10, 8)), cm); const a = r() * 6.28, d = 2.8 + r() * 3; b.position.set(Math.cos(a) * d, 0.08, Math.sin(a) * d); b.scale.set(0.4 + r() * 0.5, 0.08, 0.4 + r() * 0.5); splat.add(b); }
  return { g: shadowAll(g), cake, splat };
}
// a mailbox with a bite out of it (dented), on a post; color, lean
function bittenMailbox(color, lean = 0.1, seed = 1) {
  const g = new THREE.Group(); const r = rng(seed);
  box(g, 0.4, 3.0, 0.4, 0x6b4630, 0, 1.5, 0, { r: 0.05 });
  const b = new THREE.Group(); b.position.y = 3.6; b.rotation.z = lean; b.rotation.y = (r() - 0.5) * 0.3; g.add(b);
  box(b, 1.2, 0.62, 2.0, color, 0, -0.24, 0, { r: 0.12 });
  box(b, 1.2, 0.62, 1.15, color, 0, 0.3, -0.42, { r: 0.12 });       // the front top corner is gone (the bite)
  const dark = mat(0x1a1a20);
  box(b, 1.08, 0.5, 0.06, 0, 0, 0.32, 0.12, { r: 0.02, material: dark });
  box(b, 1.08, 0.06, 0.85, 0, 0, 0.06, 0.55, { r: 0.02, material: dark });
  // tooth marks along the bitten edge
  for (let k = 0; k < 5; k++) { const t = new THREE.Mesh(geo('tooth', () => new THREE.ConeGeometry(0.09, 0.22, 4)), mat(color)); t.position.set(-0.45 + k * 0.22, 0.58, 0.16); t.rotation.x = Math.PI; b.add(t); }
  box(b, 0.08, 0.6, 0.3, 0xe0453a, 0.64, 0.1, -0.6, { r: 0.02 });
  return shadowAll(g);
}
// the mayor's top hat with a big bite out of it
function chewedHat() {
  const g = new THREE.Group();
  const blk = new THREE.MeshStandardMaterial({ color: 0x1b1b22, roughness: 0.5, side: THREE.DoubleSide });
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.1, 28, 1, false, 0.5, Math.PI * 2 - 1.3), blk); g.add(brim);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.68, 1.2, 28, 1, false, 0.3, Math.PI * 2 - 1.1), blk); crown.position.y = 0.65; g.add(crown);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.69, 0.7, 0.22, 28, 1, true, 0.3, Math.PI * 2 - 1.1), new THREE.MeshStandardMaterial({ color: 0xc0303a, side: THREE.DoubleSide })); band.position.y = 0.2; g.add(band);
  for (let k = 0; k < 4; k++) { const t = new THREE.Mesh(geo('htooth', () => new THREE.ConeGeometry(0.08, 0.22, 4)), blk); const a = 0.3 + Math.PI * 2 - 1.1 + 0.04 + k * 0.26; t.position.set(Math.sin(a) * 0.66, 1.18, Math.cos(a) * 0.66); t.rotation.x = Math.PI; g.add(t); }
  return shadowAll(g);
}
// a trumpet, bent in the middle (Turnip's work)
function bentTrumpet() {
  const g = new THREE.Group(); const gold = mat(0xf0c040, { metalness: 0.8, roughness: 0.25 });
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.6, 10), gold); pipe.rotation.z = Math.PI / 2; pipe.position.x = -0.6; g.add(pipe);
  const kink = new THREE.Group(); kink.position.x = 0.2; kink.rotation.z = 0.9; g.add(kink);
  const pipe2 = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.2, 10), gold); pipe2.rotation.z = Math.PI / 2; pipe2.position.x = 0.6; kink.add(pipe2);
  const prof = []; for (let k = 0; k <= 10; k++) { const t = k / 10; prof.push(new THREE.Vector2(0.09 + Math.pow(t, 3) * 0.55, t * 0.9)); }
  const bell = new THREE.Mesh(new THREE.LatheGeometry(prof, 20), new THREE.MeshStandardMaterial({ color: 0xf0c040, metalness: 0.8, roughness: 0.25, side: THREE.DoubleSide })); bell.rotation.z = -Math.PI / 2; bell.position.x = 1.2; kink.add(bell);
  for (let k = 0; k < 3; k++) { const v = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.45, 8), gold); v.position.set(-0.9 + k * 0.24, 0.22, 0); g.add(v); }
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.07, 8, 16, Math.PI), gold); loop.position.set(-0.7, -0.3, 0); loop.rotation.z = Math.PI; g.add(loop);
  // a bite: a dent ring
  const dent = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.04, 6, 10), mat(0x8a6a20, { metalness: 0.6 })); dent.position.set(0.2, 0, 0); dent.rotation.y = Math.PI / 2; g.add(dent);
  return shadowAll(g);
}
function snareDrum() {
  const g = new THREE.Group();
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.8, 24), mat(0xd9303d, { roughness: 0.4 })); g.add(shell);
  for (const y of [-0.42, 0.42]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.06, 6, 24), mat(0xe8e8ee, { metalness: 0.6, roughness: 0.3 })); r.rotation.x = Math.PI / 2; r.position.y = y; g.add(r); }
  const head = new THREE.Mesh(new THREE.CircleGeometry(0.88, 24), mat(0xffffff)); head.rotation.x = -Math.PI / 2; head.position.y = 0.41; g.add(head);
  for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; const z = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.8, 0.05), mat(0xf2f2f2)); z.position.set(Math.cos(a) * 0.9, 0, Math.sin(a) * 0.9); z.rotation.z = k % 2 ? 0.5 : -0.5; g.add(z); }
  return shadowAll(g);
}
function stick() { const g = new THREE.Group(); box(g, 0.08, 1.1, 0.08, 0xe8d0a0, 0, -0.4, 0.3, { r: 0.03 }); const t = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), mat(0xffffff)); t.position.set(0, -0.95, 0.3); g.add(t); return g; }

// ---------- the parrot (Part 42's, copied) ----------
function makeParrot() {
  const root = new THREE.Group();
  const G = 0x2fbf4f, G2 = 0x23a043, Y = 0xffd34d, R = 0xe0453a, B = 0x2f6fd6, BEAK = 0xf2b233;
  const body = new THREE.Group(); body.position.y = 0.45; root.add(body);
  for (const s of [-1, 1]) { box(root, 0.16, 0.5, 0.16, 0x8a8a90, s * 0.25, 0.25, 0.05, { r: 0.05 }); box(root, 0.42, 0.14, 0.5, 0x8a8a90, s * 0.25, 0.06, 0.12, { r: 0.05 }); }
  const torso = new THREE.Group(); body.add(torso); torso.rotation.x = -0.15;
  box(torso, 1.3, 1.7, 1.2, G, 0, 0.8, 0, { r: 0.45 });
  const belly = box(torso, 0.95, 1.1, 0.3, 0x9be06a, 0, 0.65, 0.5, { r: 0.3 });
  const wings = [];
  for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(s * 0.66, 1.3, -0.05); torso.add(w);
    box(w, 0.26, 1.4, 1.0, G2, 0, -0.55, 0, { r: 0.12 }); box(w, 0.28, 0.4, 0.95, B, 0, -1.1, -0.05, { r: 0.1 }); box(w, 0.28, 0.3, 0.7, R, 0, -1.4, -0.12, { r: 0.1 }); wings.push({ g: w, s }); }
  const tail = new THREE.Group(); tail.position.set(0, 0.15, -0.5); torso.add(tail); tail.rotation.x = 0.5;
  box(tail, 0.42, 1.7, 0.14, R, -0.12, -0.75, 0, { r: 0.06 }); box(tail, 0.4, 1.5, 0.14, B, 0.14, -0.65, -0.06, { r: 0.06 });
  const head = new THREE.Group(); head.position.set(0, 1.85, 0.12); torso.add(head);
  box(head, 1.1, 1.0, 1.0, G, 0, 0.35, 0, { r: 0.4 });
  box(head, 0.8, 0.3, 0.6, Y, 0, 0.78, 0.15, { r: 0.14 });
  for (const [x, c, h, rz] of [[-0.18, R, 0.6, 0.35], [0, Y, 0.75, 0], [0.18, R, 0.6, -0.35]]) box(head, 0.18, h, 0.18, c, x, 0.95 + h / 2, -0.15, { r: 0.07 }).rotation.z = rz;
  const eyes = [];
  for (const s of [-1, 1]) {
    { const pt = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 12), mat(0xffffff, { roughness: 0.6 })); pt.position.set(s * 0.3, 0.42, 0.44); pt.scale.set(1, 1.05, 0.35); head.add(pt); }
    const e = new THREE.Group(); e.position.set(s * 0.3, 0.42, 0.5); head.add(e);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 12), mat(0xffffff, { roughness: 0.3 })); e.add(ball);
    const pup = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), mat(0x111111, { roughness: 0.2 })); pup.position.z = 0.12; e.add(pup);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })); glint.position.set(0.03, 0.04, 0.2); e.add(glint);
    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 12), mat(G, { roughness: 0.6 })); e.add(lid);
    eyes.push({ e, pup, glint, lid });
  }
  const beak = new THREE.Group(); beak.position.set(0, 0.12, 0.5); head.add(beak);
  box(beak, 0.42, 0.42, 0.42, BEAK, 0, 0.02, 0.12, { r: 0.16 });
  box(beak, 0.26, 0.3, 0.2, 0xd89a20, 0, -0.14, 0.32, { r: 0.08 }).rotation.x = 0.4;
  const jaw = new THREE.Group(); jaw.position.set(0, -0.14, -0.05); beak.add(jaw);
  box(jaw, 0.4, 0.2, 0.4, 0xc88a1a, 0, -0.08, 0.16, { r: 0.07 }); box(jaw, 0.24, 0.08, 0.26, 0xff5a7a, 0, 0.03, 0.14, { r: 0.04 });
  root.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  const set = ({ eyeL = 1, eyeR = 1, look = [0, 0], beak: bk = 0, wings: wg = 0, head: hd = [0, 0, 0], lean = 0, hop = 0 } = {}) => {
    eyes.forEach((E, i) => { const o = clamp(i === 0 ? eyeL : eyeR);
      E.pup.position.set(look[0] * 0.06, look[1] * 0.05, 0.12); E.glint.position.set(0.03 + look[0] * 0.06, 0.04 + look[1] * 0.05, 0.2);
      const k = 1 - o; E.lid.visible = k > 0.02; E.pup.visible = E.glint.visible = k < 0.6; E.lid.scale.set(1, Math.max(0.05, k), 1); E.lid.position.set(0, 0.2 * (1 - k), 0.01); });
    jaw.rotation.x = clamp(bk) * 0.95;
    wings.forEach((W) => { W.g.rotation.z = W.s * clamp(wg) * 1.1; W.g.rotation.x = -clamp(wg) * 0.2; });
    head.rotation.set(hd[0], hd[1], hd[2]); torso.rotation.x = -0.15 + lean; body.position.y = 0.45 + hop;
  };
  set();
  return { root, head, set };
}

// ---------- Sir Shelly (Part 44's tortoise, copied) ----------
const shellTex = (young) => TX('shell' + young, () => canvasTex(1024, 512, (g) => {
  const base = young ? '#86ad46' : '#6f8f3a', fills = young ? ['#92b94e', '#86ad46', '#9cc257'] : ['#7a9a40', '#6c8c36', '#84a446'];
  const ring = young ? '#b0d066' : '#93b252', line = young ? '#4d6e22' : '#3f5a1e';
  g.fillStyle = base; g.fillRect(0, 0, 1024, 512);
  const r = rng(young ? 7 : 3);
  const cell = (x0, y0, w, h) => {
    g.fillStyle = fills[Math.floor(r() * 3)]; g.fillRect(x0, y0, w, h);
    for (let k = 1; k <= 3; k++) { const ix = w * 0.13 * k, iy = h * 0.13 * k; g.strokeStyle = ring; g.globalAlpha = 0.5; g.lineWidth = 5; g.strokeRect(x0 + ix, y0 + iy, w - 2 * ix, h - 2 * iy); }
    g.globalAlpha = 1; g.strokeStyle = line; g.lineWidth = 9; g.strokeRect(x0, y0, w, h);
  };
  cell(0, 0, 1024, 120);
  for (let k = 0; k < 6; k++) cell(k * 1024 / 6 + 40, 120, 1024 / 6, 190);
  for (let k = 0; k < 10; k++) cell(k * 1024 / 10, 310, 1024 / 10, 202);
  if (!young) { g.globalAlpha = 0.16; for (let k = 0; k < 400; k++) { g.fillStyle = r() < 0.5 ? '#2a3a12' : '#c8d890'; g.fillRect(r() * 1024, r() * 512, 3 + r() * 6, 3 + r() * 6); } g.globalAlpha = 1; }
}));
const rTex = () => TX('rdecal', () => canvasTex(256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  g.font = '900 210px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = 'rgba(246,234,196,0.86)'; g.fillText('R', 128, 136);
  g.globalCompositeOperation = 'destination-out'; const r = rng(11);
  for (let k = 0; k < 140; k++) { g.globalAlpha = 0.3 + r() * 0.5; g.fillRect(r() * 256, r() * 256, 2 + r() * 10, 1 + r() * 4); }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}));
const TFACE = {
  neutral: { lid: 0.45, m: 'line' }, blink: { lid: 1, m: 'line' }, smile: { lid: 0.38, m: 'smile', blush: true }, talk: { lid: 0.32, m: 'open' },
  wide: { lid: 0, m: 'o' }, up: { lid: 0.22, m: 'line', py: -13 }, upSmile: { lid: 0.22, m: 'smile', py: -13, blush: true }, munch: { lid: 0.55, m: 'chew', blush: true },
};
const tortFace = (k) => TX('tf' + k, () => canvasTex(256, 220, (g) => {
  const E = TFACE[k] || TFACE.neutral;
  g.fillStyle = '#a3bd6c'; g.fillRect(0, 0, 256, 220);
  g.strokeStyle = 'rgba(70,90,35,0.35)'; g.lineWidth = 4;
  for (const [y, w] of [[34, 50], [46, 36]]) { g.beginPath(); g.moveTo(128 - w, y); g.quadraticCurveTo(128, y - 8, 128 + w, y); g.stroke(); }
  const R = 33;
  for (const sx of [-1, 1]) {
    const cx = 128 + sx * 52, cy = 92;
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(cx, cy, R, R * 1.05, 0, 0, 6.3); g.fill();
    g.fillStyle = '#1b1b1b'; g.beginPath(); g.arc(cx, cy + 4 + (E.py || 0) * 0.6, R * 0.5, 0, 6.3); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(cx - 6, cy - 4 + (E.py || 0) * 0.6, R * 0.17, 0, 6.3); g.fill();
    if (E.lid > 0) {
      const h = E.lid * R * 2.1;
      g.save(); g.beginPath(); g.ellipse(cx, cy, R + 2, R * 1.05 + 2, 0, 0, 6.3); g.clip();
      g.fillStyle = '#8fa95a'; g.fillRect(cx - R - 4, cy - R * 1.1 - 4, 2 * R + 8, h + 4); g.restore();
      g.strokeStyle = '#4f6626'; g.lineWidth = 6; g.beginPath();
      if (E.lid >= 1) { g.moveTo(cx - R, cy + 2); g.quadraticCurveTo(cx, cy + 16, cx + R, cy + 2); }
      else { const y = cy - R * 1.05 + h; g.moveTo(cx - R + 3, y); g.quadraticCurveTo(cx, y + 5, cx + R - 3, y); }
      g.stroke();
    }
  }
  if (E.blush) { g.fillStyle = 'rgba(255,120,120,0.35)'; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(128 + sx * 86, 150, 20, 12, 0, 0, 6.3); g.fill(); } }
  g.strokeStyle = '#3f5520'; g.fillStyle = '#5a2a2a'; g.lineWidth = 7; g.lineCap = 'round';
  const my = 168;
  if (E.m === 'line') { g.beginPath(); g.moveTo(70, my - 4); g.quadraticCurveTo(128, my + 10, 186, my - 4); g.stroke(); }
  else if (E.m === 'smile') { g.beginPath(); g.moveTo(66, my - 12); g.quadraticCurveTo(128, my + 26, 190, my - 12); g.stroke(); }
  else if (E.m === 'open') { g.beginPath(); g.ellipse(128, my + 4, 34, 24, 0, 0, 6.3); g.fill(); g.stroke(); }
  else if (E.m === 'o') { g.beginPath(); g.ellipse(128, my + 4, 16, 20, 0, 0, 6.3); g.fill(); g.stroke(); }
  else if (E.m === 'chew') { g.beginPath(); g.moveTo(80, my); g.lineTo(104, my - 8); g.lineTo(128, my); g.lineTo(152, my - 8); g.lineTo(176, my); g.stroke(); }
}));
function tortoise({ young = false } = {}) {
  const brows = !young, bow = !young;
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const skin = lm(young ? 0xb0cc72 : 0x9fb86a);
  const dome = new THREE.Group(); dome.position.y = 0.5; dome.scale.set(1.05, 0.78, 1.18); body.add(dome);
  const shell = new THREE.Mesh(new THREE.SphereGeometry(1.3, 40, 18, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ map: shellTex(young), roughness: 0.55 }));
  shell.castShadow = true; dome.add(shell);
  if (!young) { const rMat = new THREE.MeshStandardMaterial({ map: rTex(), transparent: true, depthWrite: false, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 });
    dome.add(new THREE.Mesh(new THREE.SphereGeometry(1.306, 20, 10, Math.PI / 2 - 0.62, 1.24, 0.28, 0.72), rMat)); }
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.32, 0.3, 40), lm(young ? 0x6a8f34 : 0x55702c)); rim.scale.z = 1.18; rim.position.y = 0.5; rim.castShadow = true; body.add(rim);
  const legs = [];
  for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const L = new THREE.Group(); L.position.set(sx * 0.88, 0.5, sz * 0.82); body.add(L);
    box(L, 0.52, 0.56, 0.52, 0, 0, -0.24, 0, { r: 0.12, material: skin });
    legs.push(L);
  }
  const neck = new THREE.Group(); neck.position.set(0, 0.62, 1.1); body.add(neck);
  const nk = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.95, 14), skin); nk.rotation.x = Math.PI / 2; nk.position.z = 0.32; nk.castShadow = true; neck.add(nk);
  const head = new THREE.Group(); head.position.set(0, 0.22, 0.86); neck.add(head);
  box(head, 0.98, 0.84, 1.0, 0, 0, 0, 0, { r: 0.22, material: skin });
  const faceMat = new THREE.MeshStandardMaterial({ map: tortFace('neutral'), roughness: 0.7 });
  const fp = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.77), faceMat); fp.position.set(0, 0, 0.505); head.add(fp);
  if (brows) for (const sx of [-1, 1]) { const b = box(head, 0.36, 0.13, 0.2, 0xf6f6f2, sx * 0.22, 0.44, 0.38, { r: 0.05 }); b.rotation.z = -sx * 0.22; }
  if (bow) { const bw = new THREE.Group(); bw.position.set(0, -0.12, 0.58); neck.add(bw);
    for (const sx of [-1, 1]) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.34, 4), lm(0xd9303d, { roughness: 0.5 })); c.rotation.z = sx * Math.PI / 2; c.position.x = sx * 0.17; bw.add(c); }
    box(bw, 0.12, 0.12, 0.12, 0xb02028, 0, 0, 0.02, { r: 0.03 }); }
  const T = {
    root, body, neck, head, legs, faceMat, _f: 'neutral',
    setFace(k) { if (this._f !== k) { this.faceMat.map = tortFace(k); this.faceMat.needsUpdate = true; this._f = k; } return this; },
    at(x, y, z, ry = 0) { root.position.set(x, y, z); root.rotation.set(0, ry, 0); root.visible = true; return this; },
    pose({ walk = null, out = 0.7, up = 0, yaw = 0, nod = 0 } = {}) {
      neck.position.z = 0.75 + out * 0.45; neck.rotation.set(-up * 0.6 + nod, yaw, 0); head.rotation.set(-up * 0.5, yaw * 0.3, 0);
      legs.forEach((L, i) => { const s = walk === null ? 0 : Math.sin(walk + (i === 0 || i === 3 ? 0 : Math.PI)); L.rotation.set(s * 0.55, 0, 0); });
      body.position.y = walk === null ? 0 : Math.abs(Math.sin(walk)) * 0.06;
      return this;
    },
  };
  root.visible = false; shadowAll(root); return T;
}

// ======================= TURNIP =======================
// faces +z. Scale 1 is about 5 units to the horn tips; we use 0.86 (about my height when he stands tall).
export class Goat {
  constructor({ scale = 0.86 } = {}) {
    this.o = { scale };
    const root = (this.root = new THREE.Group()); root.scale.setScalar(scale);
    const fur = new THREE.MeshStandardMaterial({ map: goatFurTex(true), roughness: 0.9 });
    const furP = new THREE.MeshStandardMaterial({ map: goatFurTex(false), roughness: 0.9 });
    const cream = lm(0xf6eedc), brown = lm(0x9a6438), hoof = lm(0x4a3f3a, { roughness: 0.6 });
    const body = (this.body = new THREE.Group()); body.position.y = 2.4; root.add(body);
    box(body, 1.75, 1.55, 2.75, 0, 0, 0, 0, { r: 0.45, material: fur });
    box(body, 1.45, 0.5, 2.3, 0, 0, -0.62, 0.05, { r: 0.22, material: furP });   // a lighter belly
    // legs: front left, front right, back right. The back left leg is missing (a smooth rounded hip there).
    this.legs = [];
    for (const [x, z, k] of [[-0.5, 0.92, 0], [0.5, 0.92, 1], [0.42, -0.95, 2]]) {
      const hip = new THREE.Group(); hip.position.set(x, -0.5, z); body.add(hip);
      box(hip, 0.5, 1.5, 0.52, 0, 0, -0.72, 0, { r: 0.2, material: furP });
      if (k === 1) box(hip, 0.54, 0.5, 0.56, 0, 0, -1.2, 0, { r: 0.2, material: brown });   // a brown sock
      box(hip, 0.56, 0.32, 0.6, 0, 0, -1.56, 0.03, { r: 0.12, material: hoof });
      this.legs.push(hip);
    }
    box(body, 0.62, 0.5, 0.7, 0, -0.42, -0.55, -0.95, { r: 0.24, material: furP });   // the rounded left hip
    // tail: a short upright tuft
    this.tail = new THREE.Group(); this.tail.position.set(0, 0.55, -1.3); body.add(this.tail);
    box(this.tail, 0.32, 0.7, 0.3, 0, 0, 0.3, -0.05, { r: 0.14, material: furP }).rotation.x = -0.45;
    box(this.tail, 0.3, 0.3, 0.28, 0, 0, 0.62, -0.2, { r: 0.12, material: brown });
    // neck + collar + bell
    const neck = (this.neck = new THREE.Group()); neck.position.set(0, 0.45, 1.05); body.add(neck);
    const nm = box(neck, 0.95, 1.4, 0.95, 0, 0, 0.55, 0.15, { r: 0.35, material: furP }); nm.rotation.x = 0.35;
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.12, 8, 20), mat(0xd9303d, { roughness: 0.5 })); collar.position.set(0, 0.35, 0.1); collar.rotation.x = Math.PI / 2 + 0.35; neck.add(collar);
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), mat(0xf2c14e, { metalness: 0.75, roughness: 0.25 })); bell.position.set(0, 0.05, 0.72); neck.add(bell);
    this.bell = bell;
    // head
    const head = (this.head = new THREE.Group()); head.position.set(0, 1.25, 0.55); neck.add(head);
    box(head, 1.5, 1.38, 1.38, 0, 0, 0.1, 0, { r: 0.42, material: furP });
    this.eyeMat = new THREE.MeshStandardMaterial({ transparent: true, alphaTest: 0.3, roughness: 0.55 });
    const eyes = new THREE.Mesh(new THREE.PlaneGeometry(1.44, 0.9), this.eyeMat); eyes.position.set(0, 0.32, 0.7); head.add(eyes);
    // muzzle (long, a goat's) with the nose and mouth; the lower jaw chews
    const mz = (this.muzzle = new THREE.Group()); mz.position.set(0, -0.28, 0.66); head.add(mz);
    box(mz, 1.0, 0.72, 0.9, 0, 0, 0, 0.18, { r: 0.3, material: cream });
    this.mouthMat = new THREE.MeshStandardMaterial({ transparent: true, alphaTest: 0.3, roughness: 0.5 });
    const mf = new THREE.Mesh(new THREE.PlaneGeometry(0.94, 0.73), this.mouthMat); mf.position.set(0, -0.02, 0.64); mz.add(mf);
    this.jaw = new THREE.Group(); this.jaw.position.set(0, -0.32, 0.0); mz.add(this.jaw);
    box(this.jaw, 0.82, 0.24, 0.78, 0, 0, -0.08, 0.2, { r: 0.1, material: cream });
    // the beard hangs from the jaw
    const beard = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.85, 8), lm(0x8a5a34)); beard.position.set(0, -0.55, 0.12); beard.rotation.x = Math.PI + 0.15; this.jaw.add(beard);
    // a held thing (the sash, a biscuit, a carrot, cake) sits here, at the front of the mouth
    this.mouth = new THREE.Group(); this.mouth.position.set(0, -0.25, 0.7); mz.add(this.mouth);
    // cream all over his face (after the wedding cake)
    this.cream = new THREE.Group(); this.cream.visible = false; head.add(this.cream);
    { const cm = mat(0xfffaf4, { roughness: 0.45 }), pk = mat(0xffa8c8, { roughness: 0.45 });
      // dabs on his nose and cheeks, a dollop with a cherry on his head
      for (const [x, y, z, sx, sy] of [[0.28, -0.5, 1.12, 0.2, 0.13], [-0.32, -0.62, 1.06, 0.16, 0.11], [0.05, -0.85, 1.02, 0.24, 0.12], [-0.62, -0.1, 0.66, 0.14, 0.12], [0.6, -0.22, 0.66, 0.13, 0.1]]) {
        const b = new THREE.Mesh(geo('cream', () => new THREE.SphereGeometry(1, 10, 8)), x > 0.5 ? pk : cm); b.position.set(x, y, z); b.scale.set(sx, sy, 0.09); this.cream.add(b); }
      const top = new THREE.Mesh(geo('cream', () => new THREE.SphereGeometry(1, 10, 8)), cm); top.position.set(0.15, 0.95, 0.15); top.scale.set(0.42, 0.22, 0.38); this.cream.add(top);
      const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), mat(0xd0102a, { roughness: 0.2 })); cherry.position.set(0.2, 1.17, 0.15); this.cream.add(cherry); }
    // ears: floppy, out to the sides
    this.ears = [];
    for (const s of [-1, 1]) {
      const e = new THREE.Group(); e.position.set(s * 0.72, 0.42, -0.05); head.add(e);
      box(e, 0.95, 0.3, 0.52, 0, s * 0.45, 0, 0, { r: 0.13, material: s < 0 ? brown : furP });
      box(e, 0.7, 0.06, 0.34, 0xf4a8b0, s * 0.5, -0.13, 0.02, { r: 0.03 });
      this.ears.push({ g: e, s });
    }
    // horns: small, curving back
    for (const s of [-1, 1]) {
      const h = new THREE.Mesh(geo('horn', () => new THREE.TorusGeometry(0.38, 0.12, 8, 14, Math.PI * 0.75)), lm(0xe6d3a8, { roughness: 0.6 }));
      h.position.set(s * 0.34, 0.85, -0.25); h.rotation.set(0, Math.PI / 2, 0); h.rotation.z = 0; h.scale.set(1, 1, 1);
      const hg = new THREE.Group(); hg.position.set(s * 0.36, 0.72, -0.1); hg.rotation.set(0, 0, -s * 0.18); head.add(hg);
      h.position.set(0, 0, -0.38); h.rotation.set(0, -Math.PI / 2, 0); hg.add(h);
    }
    // a goofy tuft of hair between the horns
    for (let k = 0; k < 3; k++) { const t = box(head, 0.22, 0.42, 0.22, 0, -0.18 + k * 0.18, 0.92, 0.12, { r: 0.08, material: k === 1 ? brown : furP }); t.rotation.set(0.3, 0, (k - 1) * 0.45); }
    root.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    this.setFace('neutral', 'smile');
  }
  setFace(eyes, mouth) {
    if (eyes && this._e !== eyes) { this.eyeMat.map = goatEyes(eyes); this.eyeMat.needsUpdate = true; this._e = eyes; }
    if (mouth && this._m !== mouth) { this.mouthMat.map = goatMouth(mouth); this.mouthMat.needsUpdate = true; this._m = mouth; }
    return this;
  }
  // p: { hop (phase, radians) , hopH, run (bool: a faster bound), wag (phase), head [x,y,z], neck (x tilt), ears (-1 down .. 1 up),
  //      jaw (0..1 open), chew (phase: side-to-side munch), lie (0..1), lean, rear (0..1 up on the back leg) }
  pose(p = {}) {
    const B = this.body;
    B.position.set(0, 2.4, 0); B.rotation.set(0, 0, 0);
    for (const l of this.legs) l.rotation.set(0, 0, 0);
    if (p.hop !== undefined && p.hop !== null) {
      const ph = p.hop, s = Math.sin(ph), H = p.hopH ?? 1.1;
      const air = Math.max(0, s);
      B.position.y += air * H;
      B.rotation.x = -Math.cos(ph) * 0.16;
      this.legs[0].rotation.x = -0.75 * s; this.legs[1].rotation.x = -0.75 * s + 0.12;
      this.legs[2].rotation.x = 0.85 * Math.sin(ph + 0.6);
      B.rotation.z = Math.sin(ph) * 0.05;
    }
    if (p.lie) {
      const k = clamp(p.lie);
      B.position.y = lerp(B.position.y, 1.0, k);
      this.legs[0].rotation.x = lerp(this.legs[0].rotation.x, -1.45, k); this.legs[1].rotation.x = lerp(this.legs[1].rotation.x, -1.45, k);
      this.legs[2].rotation.x = lerp(this.legs[2].rotation.x, 1.5, k);
    }
    if (p.rear) { const k = clamp(p.rear); B.rotation.x -= 0.6 * k; B.position.y += 0.7 * k; this.legs[0].rotation.x += 0.9 * k; this.legs[1].rotation.x += 0.7 * k; this.legs[2].rotation.x += 0.5 * k; }
    if (p.lean) B.rotation.x += p.lean;
    this.tail.rotation.set(0, Math.sin(p.wag ?? 0) * 0.5, 0);
    const hd = p.head || [0, 0, 0];
    this.neck.rotation.set(p.neck ?? 0, 0, 0);
    this.head.rotation.set(hd[0], hd[1], hd[2] || 0);
    const ear = p.ears ?? 0;
    for (const { g, s } of this.ears) g.rotation.set(0, 0, s * (0.35 * ear) - s * 0.15);
    const ch = p.chew;
    this.jaw.rotation.set(clamp(p.jaw ?? 0) * 0.5 + (ch !== undefined && ch !== null ? (0.5 + 0.5 * Math.sin(ch * 2)) * 0.22 : 0), ch !== undefined && ch !== null ? Math.sin(ch) * 0.18 : 0, 0);
    this.muzzle.rotation.set(0, ch !== undefined && ch !== null ? Math.sin(ch) * 0.05 : 0, 0);
    return this;
  }
  at(x, y, z, ry = 0) { this.root.position.set(x, y, z); this.root.rotation.set(0, ry, 0); this.root.visible = true; return this; }
}

// ======================= THE GOOSE =======================
export class Goose {
  constructor({ scale = 0.95 } = {}) {
    const root = (this.root = new THREE.Group()); root.scale.setScalar(scale);
    const W = lm(0xfbfbf6, { roughness: 0.75 }), G = lm(0xd8dbe2), O = lm(0xf28a1e, { roughness: 0.5 });
    const body = (this.body = new THREE.Group()); body.position.y = 1.75; root.add(body);
    const b = new THREE.Mesh(geo('gbody', () => new THREE.SphereGeometry(1, 20, 14)), W); b.scale.set(0.95, 0.78, 1.3); body.add(b);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.9, 8), W); tail.position.set(0, 0.25, -1.3); tail.rotation.x = -2.0; body.add(tail);
    this.wings = [];
    for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(s * 0.82, 0.3, 0.2); body.add(w);
      box(w, 0.2, 0.8, 1.9, 0, s * 0.06, -0.15, -0.35, { r: 0.12, material: W }); box(w, 0.22, 0.45, 1.0, 0, s * 0.07, -0.3, -1.05, { r: 0.1, material: G });
      this.wings.push({ g: w, s }); }
    // the neck: three segments that can stretch forward (hissing) or up
    this.n1 = new THREE.Group(); this.n1.position.set(0, 0.45, 0.95); body.add(this.n1);
    box(this.n1, 0.48, 1.0, 0.48, 0, 0, 0.45, 0, { r: 0.22, material: W });
    this.n2 = new THREE.Group(); this.n2.position.set(0, 0.9, 0); this.n1.add(this.n2);
    box(this.n2, 0.44, 0.95, 0.44, 0, 0, 0.42, 0, { r: 0.2, material: W });
    this.headG = new THREE.Group(); this.headG.position.set(0, 0.9, 0); this.n2.add(this.headG);
    box(this.headG, 0.78, 0.7, 0.95, 0, 0, 0.18, 0.1, { r: 0.3, material: W });
    this.faceMat = new THREE.MeshStandardMaterial({ transparent: true, alphaTest: 0.3, roughness: 0.6 });
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.37), this.faceMat); f.position.set(0, 0.33, 0.585); this.headG.add(f);
    const beak = new THREE.Group(); beak.position.set(0, 0.08, 0.55); this.headG.add(beak);
    box(beak, 0.42, 0.18, 0.62, 0, 0, 0.04, 0.3, { r: 0.08, material: O });
    box(beak, 0.12, 0.1, 0.1, 0x2a1a10, 0, 0.12, 0.2, { r: 0.03 });
    this.jaw = new THREE.Group(); this.jaw.position.set(0, -0.05, 0.02); beak.add(this.jaw);
    box(this.jaw, 0.36, 0.12, 0.54, 0, 0, -0.04, 0.27, { r: 0.05, material: O });
    box(this.jaw, 0.24, 0.05, 0.36, 0xff6a80, 0, 0.03, 0.24, { r: 0.02 });
    this.legs = [];
    for (const s of [-1, 1]) { const L = new THREE.Group(); L.position.set(s * 0.38, -0.6, 0.1); body.add(L);
      box(L, 0.16, 1.1, 0.16, 0, 0, -0.55, 0, { r: 0.05, material: O }); box(L, 0.5, 0.08, 0.55, 0, 0, -1.12, 0.18, { r: 0.04, material: O }); this.legs.push(L); }
    shadowAll(root);
    this.setFace('angry');
  }
  setFace(k) { if (this._f !== k) { this.faceMat.map = gooseFace(k); this.faceMat.needsUpdate = true; this._f = k; } return this; }
  // p: { run (phase), honk 0..1, wings 0..1 (flap amount), stretch 0..1 (neck forward, hissing), head [x,y,z] }
  pose(p = {}) {
    const run = p.run;
    this.body.position.y = 1.75 + (run != null ? Math.abs(Math.sin(run)) * 0.25 : 0);
    this.body.rotation.set(run != null ? 0.12 : 0, 0, run != null ? Math.sin(run) * 0.1 : 0);
    this.legs.forEach((L, i) => { L.rotation.x = run != null ? Math.sin(run + i * Math.PI) * 0.8 : 0; });
    const wg = p.wings ?? 0, fl = run != null ? Math.sin(run * 2.2) : Math.sin((p.T ?? 0) * 18);
    this.wings.forEach(({ g, s }) => { g.rotation.set(0, 0, s * wg * (0.4 + 0.6 * (0.5 + 0.5 * fl))); });
    const st = clamp(p.stretch ?? 0);
    this.n1.rotation.x = 0.15 + st * 0.95; this.n2.rotation.x = -0.1 + st * 0.35; this.headG.rotation.x = -0.05 - st * 1.15;
    if (p.head) { this.headG.rotation.x += p.head[0]; this.headG.rotation.y = p.head[1]; this.headG.rotation.z = p.head[2] || 0; }
    this.jaw.rotation.x = clamp(p.honk ?? 0) * 0.7;
    return this;
  }
  at(x, y, z, ry = 0) { this.root.position.set(x, y, z); this.root.rotation.set(0, ry, 0); this.root.visible = true; return this; }
}

// ======================= MARSHMALLOW (a Pet, very fluffy) =======================
function fluffy(pet) {
  const W = mat(0xffffff, { roughness: 1 }), r = rng(77);
  const g = geo('fluff', () => new THREE.IcosahedronGeometry(1, 1));
  const add = (parent, n, cx, cy, cz, rx, ry, rz, s0, s1) => {
    for (let k = 0; k < n; k++) { const m = new THREE.Mesh(g, W); const a = r() * 6.283, b = r() * 3.14;
      m.position.set(cx + Math.cos(a) * Math.sin(b) * rx, cy + Math.cos(b) * ry, cz + Math.sin(a) * Math.sin(b) * rz); m.scale.setScalar(s0 + r() * (s1 - s0)); m.rotation.set(r() * 3, r() * 3, 0); m.castShadow = true; parent.add(m); }
  };
  add(pet.body, 26, 0, 0.1, 0, 0.85, 0.75, 1.3, 0.38, 0.6);
  add(pet.head, 12, 0, 0.45, -0.2, 0.9, 0.55, 0.6, 0.3, 0.48);
  for (const { g: e, s } of pet.ears) add(e, 4, s * 0.12, -0.5, 0, 0.18, 0.5, 0.16, 0.24, 0.34);
  add(pet.tail, 5, 0, 0.6, -0.5, 0.2, 0.25, 0.35, 0.28, 0.4);
  for (const l of pet.legs) add(l, 3, 0, -0.45, 0, 0.25, 0.35, 0.25, 0.25, 0.32);
}

// ======================= PET ROWS (instanced: hundreds of pets, a few draw calls) =======================
const PET_FURS = [[0xe9b04a, 0xfff6e6], [0x2a2a2a, 0xf4f4f4], [0xf4f4f4, 0xffffff], [0xa8683a, 0xe8c49a], [0x8a8a92, 0xe8e8ee], [0xf28c28, 0xfff0d8],
  [0x5a3a24, 0xc8946a], [0xd8c8a8, 0xfffaf0], [0x3a3a44, 0xd8d8e0], [0xf6d2a0, 0xffffff]];
const petEyesTex = () => TX('petEyes', () => canvasTex(256, 128, (g) => {
  g.clearRect(0, 0, 256, 128);
  for (const x of [72, 184]) { g.fillStyle = '#1a1418'; g.beginPath(); g.ellipse(x, 64, 30, 34, 0, 0, 6.3); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 10, 52, 11, 0, 6.3); g.fill(); g.beginPath(); g.arc(x + 9, 78, 5, 0, 6.3); g.fill(); }
}));
export class PetRows {
  // spots: [{x, z, ry, s?}]
  constructor(parent, spots, { seed = 3 } = {}) {
    const r = rng(seed);
    this.pets = spots.map((p, i) => {
      const kind = r() < 0.55 ? 0 : r() < 0.6 ? 1 : 2;            // dog, cat, bunny
      const c = PET_FURS[Math.floor(r() * PET_FURS.length)];
      return { ...p, kind, fur: c[0], light: c[1], s: (p.s ?? 1) * (kind === 0 ? 0.62 + r() * 0.2 : kind === 1 ? 0.5 + r() * 0.08 : 0.46 + r() * 0.08), ph: r() * 10, stand: r() < 0.3, i, dir: r() };
    });
    const N = this.pets.length;
    const mk = (geom, count, m) => { const im = new THREE.InstancedMesh(geom, m, count); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); parent.add(im); return im; };
    this.fur = mk(rbox(1, 1, 1, 0.3, 3), N * 10, new THREE.MeshStandardMaterial({ roughness: 0.85 }));
    this.light = mk(rbox(1, 1, 1, 0.3, 3), N * 2, new THREE.MeshStandardMaterial({ roughness: 0.85 }));
    this.eyes = mk(new THREE.PlaneGeometry(1, 0.5), N, new THREE.MeshStandardMaterial({ map: petEyesTex(), transparent: true, alphaTest: 0.3, roughness: 0.5 }));
    this.nose = mk(rbox(1, 1, 1, 0.3, 2), N, new THREE.MeshStandardMaterial({ color: 0x1a1418, roughness: 0.4 }));
    this.eyes.castShadow = false;
    const col = new THREE.Color();
    this.pets.forEach((p, i) => { for (let k = 0; k < 10; k++) this.fur.setColorAt(i * 10 + k, col.setHex(p.fur)); for (let k = 0; k < 2; k++) this.light.setColorAt(i * 2 + k, col.setHex(p.light)); });
    this.fur.instanceColor.needsUpdate = true; this.light.instanceColor.needsUpdate = true;
    this._P = new THREE.Matrix4(); this._L = new THREE.Matrix4(); this._M = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._e = new THREE.Euler(); this._v = new THREE.Vector3(); this._s = new THREE.Vector3();
    this.group = { set visible(v) { } };
    this.meshes = [this.fur, this.light, this.eyes, this.nose];
    this.update(0, {});
  }
  set visible(v) { for (const m of this.meshes) m.visible = v; }
  // mode: 'sit' (the default), 'run' (scatter away from `from`, starting at t0), 'cheer' (bounce); look: [x, z] they turn to
  update(T, { mode = 'sit', look = null, from = null, t0 = 0, keep = null, speed = 14 } = {}) {
    const P = this._P, L = this._L, M = this._M, q = this._q, e = this._e, v = this._v, sc = this._s;
    let nf = 0, nl = 0, ne = 0;
    const part = (mesh, idx, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0, piv = null) => {
      if (piv) { L.makeTranslation(piv[0], piv[1], piv[2]); M.makeRotationFromEuler(e.set(rx, ry, rz)); L.multiply(M); M.makeTranslation(x - piv[0], y - piv[1], z - piv[2]); L.multiply(M); }
      else { L.makeRotationFromEuler(e.set(rx, ry, rz)); L.setPosition(x, y, z); }
      M.makeScale(w, h, d); L.multiply(M);
      M.multiplyMatrices(P, L); mesh.setMatrixAt(idx, M);
    };
    for (const p of this.pets) {
      if (keep && !keep(p)) continue;
      const t = T + p.ph;
      let px = p.x, pz = p.z, ry = p.ry ?? 0, run = false, bob = 0;
      if (look && mode !== 'run') ry = Math.atan2(look[0] - p.x, look[1] - p.z);
      if (mode === 'run' && from) {
        const age = Math.max(0, T - t0 - p.dir * 0.35);
        if (T >= t0 + p.dir * 0.35) {
          run = true;
          let dx = p.x - from[0], dz = p.z - from[1]; const dl = Math.hypot(dx, dz) || 1; dx /= dl; dz /= dl;
          // away from Turnip, and out to the side away from the street
          const side = Math.sign(p.z) || 1; dx = dx * 0.7 + (p.dir - 0.5) * 0.6; dz = dz * 0.4 + side * 0.8;
          const dd = Math.hypot(dx, dz); dx /= dd; dz /= dd;
          const dist = age * speed * (0.8 + p.dir * 0.4);
          if (dist > 70) continue;
          px += dx * dist; pz += dz * dist; ry = Math.atan2(dx, dz);
        }
      }
      if (mode === 'cheer') bob = Math.abs(Math.sin(t * 7)) * 0.4;
      const s = p.s;
      e.set(0, ry, 0); q.setFromEuler(e);
      P.compose(v.set(px, (p.y ?? WALK) + bob * s, pz), q, sc.set(s, s, s));
      const wag = Math.sin(t * (run ? 16 : 9)) * 0.7;
      const hy = Math.sin(t * 1.3) * 0.12;
      const st = run || p.stand;
      const lg = run ? Math.sin(t * 18) * 0.9 : 0;
      // body
      if (st) part(this.fur, nf++, 0, 1.55 + (run ? Math.abs(Math.cos(t * 18)) * 0.3 : 0), 0, 1.4, 1.25, 2.3);
      else part(this.fur, nf++, 0, 1.25, -0.25, 1.4, 1.25, 2.0, -0.55, 0, 0);
      // head
      const hp = st ? [0, 2.55, 1.35] : [0, 2.45, 0.55];
      part(this.fur, nf++, hp[0], hp[1], hp[2], 1.45, 1.3, 1.2, -0.05 + hy * 0.5, hy, 0, [hp[0], hp[1] - 0.5, hp[2] - 0.3]);
      // legs
      if (st) { for (const [lx, lz, k] of [[-0.42, 0.75, 0], [0.42, 0.75, 1], [-0.42, -0.75, 1], [0.42, -0.75, 0]]) part(this.fur, nf++, lx, 0.55, lz, 0.42, 1.1, 0.42, (k ? 1 : -1) * lg, 0, 0, [lx, 1.1, lz]); }
      else { part(this.fur, nf++, -0.42, 0.6, 0.55, 0.42, 1.2, 0.42); part(this.fur, nf++, 0.42, 0.6, 0.55, 0.42, 1.2, 0.42); part(this.fur, nf++, -0.6, 0.45, -0.55, 0.6, 0.9, 1.15); part(this.fur, nf++, 0.6, 0.45, -0.55, 0.6, 0.9, 1.15); }
      // tail
      if (p.kind === 2) part(this.light, nl++, 0, st ? 1.7 : 0.75, st ? -1.25 : -1.25, 0.6, 0.6, 0.5);
      else part(this.fur, nf++, 0, st ? 1.9 : 0.8, st ? -1.4 : -1.2, 0.28, 0.28, 1.0, p.kind === 1 ? -0.9 : -0.6, wag, 0, [0, st ? 1.7 : 0.7, st ? -1.1 : -0.8]);
      if (p.kind === 2) nf++;   // keep the count steady
      // ears
      const ex = hp[0], ey = hp[1], ez = hp[2];
      if (p.kind === 0) { for (const s2 of [-1, 1]) part(this.fur, nf++, ex + s2 * 0.82, ey - 0.15, ez - 0.05, 0.36, 1.0, 0.3, 0, 0, s2 * 0.25 + hy * 0.3); }
      else if (p.kind === 1) { for (const s2 of [-1, 1]) part(this.fur, nf++, ex + s2 * 0.45, ey + 0.72, ez - 0.1, 0.45, 0.45, 0.22, 0, 0, Math.PI / 4); }
      else { for (const s2 of [-1, 1]) part(this.fur, nf++, ex + s2 * 0.32, ey + 1.25, ez - 0.1, 0.3, 1.5, 0.2, 0, 0, s2 * 0.12 + Math.sin(t * 2) * 0.05); }
      while (nf % 10) nf++;
      // muzzle + nose, eyes
      part(this.light, nl++, ex, ey - 0.35, ez + 0.62, p.kind === 0 ? 0.85 : 0.6, 0.5, 0.45);
      if (p.kind !== 2) nl++;
      while (nl % 2) nl++;
      part(this.nose, ne, ex, ey - 0.22, ez + 0.86, 0.28, 0.18, 0.1);
      part(this.eyes, ne++, ex, ey + 0.18, ez + 0.61, 1.1, 0.55, 1);
    }
    for (const m of [this.fur]) { m.count = nf; m.instanceMatrix.needsUpdate = true; }
    this.light.count = nl; this.light.instanceMatrix.needsUpdate = true;
    this.eyes.count = ne; this.eyes.instanceMatrix.needsUpdate = true;
    this.nose.count = ne; this.nose.instanceMatrix.needsUpdate = true;
  }
}

// ---------- my sash ("8 TODAY"), on the torso; returns { g, tail } ----------
function addSash(c, txt = '8 TODAY') {
  const g = new THREE.Group(); c.torso.add(g);
  const m = new THREE.MeshStandardMaterial({ map: sashTex(txt), roughness: 0.55 });
  const front = new THREE.Mesh(new THREE.PlaneGeometry(2.72, 0.62), m); front.position.set(0, 1.0, 0.6); front.rotation.z = -0.8; g.add(front);
  const backM = mat(0xffd034, { roughness: 0.55 });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(2.72, 0.62), backM); back.position.set(0, 1.0, -0.56); back.rotation.set(0, Math.PI, 0.8); g.add(back);
  box(g, 0.6, 0.07, 1.1, 0xffd034, -0.78, 2.01, 0, { r: 0.02 });            // over the shoulder
  // the rosette at the hip and two little tails
  const ros = new THREE.Group(); ros.position.set(0.72, 0.12, 0.64); g.add(ros);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.1, 16), mat(0xe0303a, { roughness: 0.5 })); disc.rotation.x = Math.PI / 2; ros.add(disc);
  const disc2 = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 16), mat(0xffd034, { roughness: 0.5 })); disc2.rotation.x = Math.PI / 2; disc2.position.z = 0.03; ros.add(disc2);
  for (const s of [-1, 1]) { const t = box(ros, 0.2, 0.6, 0.05, 0xffd034, s * 0.12, -0.38, 0, { r: 0.02 }); t.rotation.z = s * 0.25; }
  g.traverse((q) => { q.userData.keep = true; });
  return g;
}
// Dad's clues: straw in his hair, a carrot in his coat pocket
function dadClues(c) {
  const straw = new THREE.Group(); c.head.add(straw);
  const sm = mat(0xf5d56a, { roughness: 0.7 });
  for (const [x, y, z, rx, rz, l] of [[-0.35, 1.45, 0.25, 0.4, 0.7, 0.9], [0.1, 1.52, 0.35, 0.6, -0.3, 0.8], [0.42, 1.42, 0.05, -0.2, -1.0, 0.85], [-0.1, 1.5, -0.3, -0.7, 0.4, 0.8],
    [0.55, 1.25, 0.4, 0.3, -1.3, 0.7], [-0.6, 1.3, -0.1, 0.1, 1.2, 0.75], [0.2, 1.48, -0.1, 0.2, 0.15, 0.9], [-0.25, 1.4, 0.55, 1.1, 0.3, 0.6]]) {
    const s = box(straw, 0.07, l, 0.07, 0, x, y, z, { r: 0.02, material: sm }); s.rotation.set(rx, 0, rz);
  }
  const pocket = new THREE.Group(); c.torso.add(pocket); pocket.position.set(0.68, 0.55, 0.56);
  box(pocket, 0.62, 0.55, 0.1, 0x6a4422, 0, 0, 0, { r: 0.03 });
  const cr = carrot(1.05); cr.position.set(-0.04, 0.42, 0.02); cr.rotation.set(0, 0, -0.18); pocket.add(cr);
  straw.traverse((q) => { q.userData.keep = true; }); pocket.traverse((q) => { q.userData.keep = true; });
  return { straw, pocket, carrot: cr };
}

// ---------- the fire station, Turnip's pen ----------
function fireStation(p) {
  const [x, z] = FIRE;
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const wall = new THREE.MeshStandardMaterial({ color: 0xd8604a, map: K.brickTex(), roughness: 0.85 });
  box(g, 26, 17, 18, 0, 0, 8.5, -9, { r: 0.08, material: wall });
  box(g, 27, 1.2, 19, 0xf4f1ea, 0, 17.4, -9, { r: 0.06 });
  for (const sx of [-6.2, 6.2]) {
    box(g, 9.4, 10.4, 0.3, sx < 0 ? 0x2a2a30 : 0xffffff, sx, 5.2, 0.1, { r: 0.04 });
    if (sx < 0) { box(g, 9.8, 0.5, 0.5, 0xffffff, sx, 10.3, 0.3, { r: 0.04 }); for (const q of [-1, 1]) box(g, 0.5, 10.4, 0.5, 0xffffff, sx + q * 4.7, 5.2, 0.3, { r: 0.04 }); }
    else for (let k = 0; k < 4; k++) box(g, 8.6, 2.2, 0.2, 0xf2f2f4, sx, 1.6 + k * 2.45, 0.32, { r: 0.04 });
    for (let k = 0; k < 4; k++) box(g, 1.7, 1.1, 0.12, 0x9fd3f2, sx - 3.2 + k * 2.13, 8.95, 0.44, { r: 0.03, matOpts: { roughness: 0.1 } });
  }
  K.signBoard(g, 'FIRE STATION', 0, 13.6, 0.4, 18, 2.6, { bg: '#ffffff', fg: '#c0303a', border: '#c0303a' });
  // the hose tower with a siren light
  box(g, 6, 26, 6, 0, -10, 13, -13, { r: 0.06, material: wall });
  box(g, 7, 1, 7, 0xf4f1ea, -10, 26.4, -13, { r: 0.05 });
  box(g, 1.6, 1.2, 1.6, 0xff3030, -10, 27.4, -13, { r: 0.3, matOpts: { emissive: 0xff2020, emissiveIntensity: 0.5 } });
  // a fire truck by the front
  const t = new THREE.Group(); t.position.set(x - 6.2, 0, z - 10.5); t.rotation.y = 0; p.add(t);
  const red = mat(0xd9303d, { roughness: 0.35, metalness: 0.15 });
  box(t, 5.4, 4.0, 13, 0, 0, 3.3, -1.2, { r: 0.25, material: red });
  box(t, 5.2, 4.2, 4.4, 0, 0, 3.5, 7.4, { r: 0.4, material: red });
  box(t, 4.8, 1.7, 0.2, 0, 0, 4.5, 9.6, { r: 0.05, material: mat(0x23344d, { roughness: 0.1 }) });
  box(t, 5.6, 0.6, 18, 0xdfe3ea, 0, 1.45, 0.4, { r: 0.1, matOpts: { metalness: 0.5, roughness: 0.3 } });
  for (const s of [-1, 1]) box(t, 0.2, 0.45, 12, 0xffffff, s * 2.75, 3.3, -1.2, { r: 0.05 });
  const lad = new THREE.Group(); lad.position.set(0, 5.5, -1.2); t.add(lad);
  for (const s of [-1, 1]) box(lad, 0.22, 0.22, 13, 0xdfe3ea, s * 1.0, 0, 0, { r: 0.05 });
  for (let k = 0; k < 12; k++) box(lad, 2.0, 0.14, 0.14, 0xdfe3ea, 0, 0, -5.8 + k * 1.05, { r: 0.03 });
  for (const s of [-1, 1]) for (const sz of [-5.6, 6.8]) { const w = new THREE.Mesh(geo('ftwheel', () => new THREE.CylinderGeometry(1.25, 1.25, 0.85, 18)), mat(0x1a1a1e, { roughness: 0.8 })); w.rotation.z = Math.PI / 2; w.position.set(s * 2.65, 1.25, sz); t.add(w); }
  shadowAll(t);
  return shadowAll(g);
}
function goatShed(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const wood = new THREE.MeshStandardMaterial({ map: plankTex(), color: 0xc89060, roughness: 0.8 });
  box(g, 7, 5, 5.5, 0, 0, 2.5, 0, { r: 0.05, material: wood });
  box(g, 2.6, 3.4, 0.2, 0x2a1d14, 0.8, 1.7, 2.76, { r: 0.02 });
  const roofM = mat(0xc0303a, { roughness: 0.7 });
  for (const s of [-1, 1]) { const r = box(g, 4.4, 0.35, 6.6, 0, s * 1.9, 6.0, 0, { r: 0.05, material: roofM }); r.rotation.z = -s * 0.55; }
  const tri = new THREE.Shape(); tri.moveTo(-3.5, 0); tri.lineTo(3.5, 0); tri.lineTo(0, 2.4); tri.lineTo(-3.5, 0);
  for (const zz of [2.75, -2.95]) { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.2, bevelEnabled: false }), wood); m.position.set(0, 5, zz); g.add(m); }
  K.signBoard(g, 'TURNIP', 0, 6.0, 2.98, 3.2, 0.9, { bg: '#fff3d0', fg: '#8a4a20', border: '#8a4a20' });
  return shadowAll(g);
}
function strawBale(p, x, z, ry = 0) { const m = box(p, 3.2, 1.6, 1.8, 0xffffff, x, 0.8, z, { r: 0.12, material: new THREE.MeshStandardMaterial({ map: strawTex(), roughness: 1 }) }); m.rotation.y = ry; return m; }

// ======================= THE TOWN =======================
export function makeTown49() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { shadow: 55 }));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ map: K.grassTex(), roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  K.mountains(scene, { r0: 900, r1: 1150, n: 30 });
  // Main Street, split by the plaza
  K.roadX(scene, -340, -PLAZA_R + 1, 0); K.roadX(scene, PLAZA_R - 1, 340, 0);
  const plaza = new THREE.Mesh(new THREE.CylinderGeometry(PLAZA_R, PLAZA_R, PLAZA_Y, 64), new THREE.MeshStandardMaterial({ map: K.tileTex(8), color: 0xf2e8d8, roughness: 0.85 }));
  plaza.position.set(FOUNT[0], PLAZA_Y / 2, FOUNT[1]); plaza.receiveShadow = true; scene.add(plaza);
  // the fountain
  { const f = new THREE.Group(); f.position.set(FOUNT[0], PLAZA_Y, FOUNT[1]); scene.add(f);
    const stone = mat(0xe8e2d6, { roughness: 0.8 });
    const wallG = new THREE.Mesh(new THREE.CylinderGeometry(6, 6.2, 1.3, 40, 1, true), new THREE.MeshStandardMaterial({ color: 0xe8e2d6, roughness: 0.8, side: THREE.DoubleSide })); wallG.position.y = 0.65; f.add(wallG);
    const rimG = new THREE.Mesh(new THREE.TorusGeometry(6.05, 0.4, 8, 48), stone); rimG.rotation.x = Math.PI / 2; rimG.position.y = 1.3; f.add(rimG);
    S.waterMat = new THREE.MeshStandardMaterial({ color: 0x4ab4f0, roughness: 0.05, metalness: 0.1, emissive: new THREE.Color(0x1a5a90), emissiveIntensity: 0.25 });
    const w = new THREE.Mesh(new THREE.CircleGeometry(5.9, 40), S.waterMat); w.rotation.x = -Math.PI / 2; w.position.y = 1.05; f.add(w);
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 1.0, 4.2, 16), stone); ped.position.y = 2.1; f.add(ped);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 1.0, 0.9, 32), stone); bowl.position.y = 4.4; f.add(bowl);
    const w2 = new THREE.Mesh(new THREE.CircleGeometry(2.25, 32), S.waterMat); w2.rotation.x = -Math.PI / 2; w2.position.y = 4.82; f.add(w2);
    const ped2 = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 1.8, 12), stone); ped2.position.y = 5.6; f.add(ped2);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 12), mat(0x58c4f0, { roughness: 0.2 })); ball.position.y = 6.8; f.add(ball);
    const fallM = new THREE.MeshStandardMaterial({ color: 0xcfeeff, transparent: true, opacity: 0.38, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false, emissive: new THREE.Color(0x6ab8f0), emissiveIntensity: 0.3 });
    const fall = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.9, 3.6, 32, 1, true), fallM); fall.position.y = 2.95; f.add(fall);
    const jet = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.25, 2.4, 8, 1, true), fallM); jet.position.y = 8.2; f.add(jet);
    S.fountWater = [w, w2];
    shadowAll(f); fall.castShadow = false; jet.castShadow = false; }
  // the plaza's benches and planters
  for (const a of [0.6, 2.5, 3.8, 5.6]) { const b = K.bench(scene, FOUNT[0] + Math.cos(a) * 12, FOUNT[1] + Math.sin(a) * 12, -a - Math.PI / 2); b.position.y = PLAZA_Y; }
  // buildings: north side fronts at z -20 (facing the street), south side at z +20
  const sid = [0xf5b9c6, 0xb9e2b2, 0xe7e1f4, 0xa9d3ef, 0xf0c7a0, 0xffffff, 0xd9c4f0, 0xffe0a0];
  const roofs = [0xb5473a, 0x4a4e69, 0x7a4b3a, 0x3d6b8f, 0x5a7a3a];
  const doors = [0xd94a3d, 0x2a9d8f, 0x3b6fd1, 0x2e8b57, 0xf28c28, 0x8e44ad];
  S.winMats = []; S.lampMats = [];
  let i = 0;
  const house = (x, z, ry) => { const h = K.cottage(scene, { x, z, ry, fence: false, siding: sid[i % sid.length], roof: roofs[(i * 3) % roofs.length], door: doors[(i * 5) % doors.length], shutter: [0x2f5d8a, 0x9b2f2f, 0x2e6b48, null][i % 4], seed: 60 + i }); i++; S.winMats.push(h.winMat); S.lampMats.push(h.lampMat); return h; };
  for (const x of [-270, -240, -210, -186]) house(x, -20, 0);
  fireStation(scene);
  K.shop(scene, { x: -98, z: -20, W: 20, H: 15, D: 14, wall: 0xdff0ff, awning: [0x2f8fd6, 0xffffff], sign: 'PET SHOP', signBg: '#2f8fd6', signFg: '#ffffff' });
  K.shop(scene, { x: BAKERY[0], z: BAKERY[1], W: 22, H: 16, D: 16, wall: 0xfbe0ea, awning: [0xff6f91, 0xffffff], sign: 'BAKERY', signBg: '#ff6f91', signFg: '#ffffff' });
  K.shop(scene, { x: -34, z: -24, W: 18, H: 14, D: 14, wall: 0xfff2c8, awning: [0xffb02e, 0xffffff], sign: 'TOYS', signBg: '#ffb02e', signFg: '#ffffff' });
  house(30, -24, 0);
  K.shop(scene, { x: 52, z: -20, W: 20, H: 15, D: 14, wall: 0xe0f0e0, awning: [0x3ecf8e, 0xffffff], sign: 'BOOKS', signBg: '#2e8b57', signFg: '#ffffff' });
  for (const x of [84, 112, 140, 168, 196]) house(x, -20, 0);
  for (const x of [-262, -232, -202, -172, -142, -112, -84]) house(x, 20, Math.PI);
  K.shop(scene, { x: -56, z: 20, ry: Math.PI, W: 20, H: 15, D: 14, wall: 0xffe6f0, awning: [0xb68cf0, 0xffffff], sign: 'FLOWERS', signBg: '#8e44ad', signFg: '#ffffff' });
  house(-30, 24, Math.PI);
  K.shop(scene, { x: 30, z: 24, ry: Math.PI, W: 20, H: 15, D: 14, wall: 0xdff7ff, awning: [0x58c4f0, 0xffffff], sign: 'ICE CREAM', signBg: '#ff6f91', signFg: '#ffffff' });
  for (const x of [62, 90, 118, 146, 174]) house(x, 20, Math.PI);
  // trees, lamps, the forest round the town
  for (const x of [-200, -165, -128, -95, -60, -25, 30, 65, 100, 135]) S.lampMats.push(K.lampPost(scene, x, -12.4));
  for (const x of [-210, -175, -140, -105, -70, -40, 40, 75, 110]) S.lampMats.push(K.lampPost(scene, x, 12.4, Math.PI));
  for (const [x, s, k] of [[-228, 1.1, 1], [-197, 1.0, 2], [-82, 1.05, 3], [-24, 1.1, 1], [42, 1.0, 2], [70, 1.15, 3], [126, 1.0, 1]]) K.leafyTree(scene, x, -16.5, s, k);
  for (const [x, s, k] of [[-218, 1.05, 4], [-188, 1.1, 5], [-157, 1.0, 6], [-127, 1.1, 4], [-98, 1.0, 5], [-70, 1.1, 6], [-12, 1.0, 4], [16, 1.05, 5], [76, 1.1, 6], [104, 1.0, 4]]) K.leafyTree(scene, x, 16.5, s, k);
  const fr = rng(49), spots = [];
  while (spots.length < 300) {
    const x = (fr() - 0.5) * 900, z = (fr() - 0.5) * 900;
    if (Math.abs(z) < 46 && x > -300 && x < 230) continue;
    spots.push([x, z, 0.9 + fr() * 0.7]);
  }
  K.forest(scene, spots, { seed: 12 });
  S.stars = stars(scene, 500, 5); S.stars.material.opacity = 0;
  // ---------- parade dressing ----------
  // START arch ("PET PARADE"), FINISH arch, bunting, balloons, the 312 PETS board
  const arch = (x, text, bg, fg) => {
    const g = new THREE.Group(); g.position.set(x, 0, 0); scene.add(g);
    for (const sz of [-1, 1]) { box(g, 1.6, 12.5, 1.6, 0xffffff, 0, 6.25, sz * 8.6, { r: 0.12 }); for (let k = 0; k < 6; k++) box(g, 1.7, 0.5, 1.7, k % 2 ? 0xe0453a : 0x2f8fd6, 0, 1.2 + k * 2, sz * 8.6, { r: 0.08 }); }
    box(g, 1.4, 3.2, 19.6, 0xffffff, 0, 13.6, 0, { r: 0.12 });
    for (const sx of [-1, 1]) K.signBoard(g, text, sx * 0.72, 13.6, 0, 18.4, 2.8, { bg, fg, border: '#ffffff' }, sx * Math.PI / 2);
    const cols = [0xff5c8a, 0xffd34d, 0x58c4f0, 0x3ecf8e, 0xb68cf0];
    for (const sz of [-1, 1]) for (let k = 0; k < 5; k++) K.balloon(g, (k % 2 ? 0.6 : -0.6), 16.5 + (k % 3) * 0.9, sz * 8.6 + (k - 2) * 0.7, cols[k], 0.9);
    return shadowAll(g);
  };
  S.startArch = arch(START_X, 'PET PARADE', '#ff6f91', '#ffffff');
  S.finishArch = arch(FINISH_X, 'FINISH', '#ffd34d', '#c0303a');
  const chk = new THREE.Mesh(new THREE.PlaneGeometry(14, 1.4), new THREE.MeshStandardMaterial({ map: checkerTex(), roughness: 0.7 }));
  chk.rotation.x = -Math.PI / 2; chk.rotation.z = Math.PI / 2; chk.position.set(FINISH_X, 0.07, 0); chk.receiveShadow = true; scene.add(chk);
  for (let x = START_X + 16; x < FINISH_X; x += 22) { if (Math.abs(x) < PLAZA_R + 4) continue; K.bunting(scene, [x, 11, -12.4], [x + 4, 11, 12.4], { n: 18, sag: 1.6 }); }
  { const g = new THREE.Group(); g.position.set(START_X + 9, 0, -15.5); scene.add(g);
    for (const sx of [-1, 1]) box(g, 0.5, 7, 0.5, 0x8a5a3a, sx * 4.4, 3.5, 0, { r: 0.05 });
    K.signBoard(g, ['PET PARADE', '312 PETS!'], 0, 7.4, 0.3, 10, 5.0, { bg: '#2f8fd6', fg: '#ffffff', border: '#ffd34d' });
    S.board = shadowAll(g); }
  // ---------- Turnip's pen ----------
  { const P = PEN, g = new THREE.Group(); scene.add(g);
    const yard = new THREE.Mesh(new THREE.PlaneGeometry(P.x1 - P.x0, P.zf - P.zb), mat(0x8cc860, { roughness: 1 })); yard.rotation.x = -Math.PI / 2; yard.position.set((P.x0 + P.x1) / 2, 0.03, (P.zf + P.zb) / 2); yard.receiveShadow = true; g.add(yard);
    const wood = new THREE.MeshStandardMaterial({ map: plankTex(), color: 0xffffff, roughness: 0.85 });
    S.plankMat = wood;
    const H = 3.4, pw = 0.62, gap = 0.12;
    S.breakPlanks = [];
    for (let x = P.x0 + 0.4; x < P.x1 - 0.2; x += pw + gap) {
      if (Math.abs(x - GAP_X) < 0.75) continue;                // the feeding gap (a head fits through)
      const m = box(g, pw, H, 0.22, 0, x, H / 2, P.zf, { r: 0.04, material: wood });
      if (x > BREAK[0] && x < BREAK[1]) { g.remove(m); scene.add(m); S.breakPlanks.push({ m, p0: m.position.clone() }); }
    }
    for (const y of [0.9, 2.6]) {
      box(g, BREAK[0] - P.x0, 0.3, 0.2, 0x8a5a30, (P.x0 + BREAK[0]) / 2, y, P.zf - 0.2, { r: 0.04 });
      box(g, P.x1 - BREAK[1], 0.3, 0.2, 0x8a5a30, (P.x1 + BREAK[1]) / 2, y, P.zf - 0.2, { r: 0.04 });
      const rail = box(scene, BREAK[1] - BREAK[0], 0.3, 0.2, 0x8a5a30, (BREAK[0] + BREAK[1]) / 2, y, P.zf - 0.2, { r: 0.04 }); S.breakPlanks.push({ m: rail, p0: rail.position.clone(), rail: true });
    }
    for (const x of [P.x0, BREAK[0] - 0.2, BREAK[1] + 0.2, P.x1]) box(g, 0.5, H + 0.6, 0.5, 0x7a4a26, x, (H + 0.6) / 2, P.zf - 0.1, { r: 0.06 });
    // the other three sides (plainer)
    for (const [ax, az, bx, bz] of [[P.x0, P.zf, P.x0, P.zb], [P.x1, P.zf, P.x1, P.zb], [P.x0, P.zb, P.x1, P.zb]]) {
      const L = Math.hypot(bx - ax, bz - az), along = ax === bx ? 'z' : 'x';
      for (let k = 0.5; k < L; k += 0.74) box(g, along === 'x' ? 0.62 : 0.22, H, along === 'x' ? 0.22 : 0.62, 0, along === 'x' ? ax + k : ax, H / 2, along === 'x' ? az : az - k, { r: 0.04, material: wood });
    }
    // BEWARE OF GOAT
    S.beware = new THREE.Group(); S.beware.position.set(-132.2, 4.6, P.zf + 0.25); g.add(S.beware);
    box(S.beware, 0.3, 4.6, 0.3, 0x7a4a26, 0, -2.3, -0.1, { r: 0.05 });
    K.signBoard(S.beware, ['BEWARE', 'OF GOAT!'], 0, 0.4, 0.1, 4.6, 2.6, { bg: '#ffd34d', fg: '#c0303a', border: '#c0303a' });
    S.beware.rotation.z = 0.08;
    goatShed(g, SHED[0], SHED[1]);
    strawBale(g, -133.6, -19.2, 0.2); strawBale(g, -133.2, -21.3, -0.1); strawBale(g, -133.5, -20.3, 0.35).position.y = 2.4; S.bale = [-133.4, -20.2];
    const trough = new THREE.Group(); trough.position.set(-114.5, 0, -19.5); g.add(trough);
    box(trough, 3.4, 1.0, 1.4, 0x5a8ac8, 0, 0.6, 0, { r: 0.12 }); box(trough, 3.0, 0.1, 1.0, 0x8fd0f0, 0, 1.02, 0, { r: 0.03 });
    // his collection, along the back fence: four bitten mailboxes, the mayor's chewed hat, one bent trumpet
    S.mailboxes = [[0x2f5d8a, 0.15], [0xe0453a, -0.12], [0x3ecf8e, 0.22], [0xffd34d, -0.2]].map(([c, l], k) => { const m = bittenMailbox(c, l, k + 1); m.position.set(-135 + k * 2.7, 0, -30.4); m.rotation.y = (k - 1.5) * 0.12; g.add(m); return m; });
    S.MAILX = -130.95; S.HATX = -123.6; S.TRUMPX = -120.2; S.COLZ = -30.4;
    box(g, 0.5, 4.2, 0.5, 0x7a4a26, S.HATX, 2.1, -30.4, { r: 0.06 });
    S.hat = chewedHat(); S.hat.position.set(S.HATX, 4.25, -30.4); S.hat.rotation.set(0.1, 0.6, 0.12); g.add(S.hat);
    { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.0, 2.2, 14), mat(0x8a5a30, { roughness: 0.9 })); st.position.set(S.TRUMPX, 1.1, -30.4); g.add(st);
      const top = new THREE.Mesh(new THREE.CircleGeometry(0.9, 14), mat(0xd8b080)); top.rotation.x = -Math.PI / 2; top.position.set(S.TRUMPX, 2.21, -30.4); g.add(top); }
    S.trumpet = bentTrumpet(); S.trumpet.position.set(S.TRUMPX - 0.3, 2.45, -30.2); S.trumpet.rotation.set(0.15, 0.25, 0.1); S.trumpet.scale.setScalar(1.25); g.add(S.trumpet);
    shadowAll(g); }
  // the carrot-top pile at the foot of the fence by the feeding gap: instanced tufts on a little mound; S.pile(k) sets its size
  { const g = new THREE.Group(); g.position.set(PILE_AT[0], WALK * 0 + 0.02, PILE_AT[1]); scene.add(g);
    const NT = 160, r = rng(31);
    const leaves = new THREE.InstancedMesh(topGeoL(), mat(0x4fae45, { roughness: 0.8, flatShading: true }), NT);
    const stubs = new THREE.InstancedMesh(geo('stub', () => new THREE.CylinderGeometry(0.12, 0.13, 0.18, 8)), mat(0xf2801e, { roughness: 0.6 }), NT);
    leaves.castShadow = stubs.castShadow = true; g.add(leaves); g.add(stubs);
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1);
    // a dome of tops: layer by layer (the first 20 make the small neat pile)
    const pts = [];
    for (let k = 0; k < NT; k++) { const ring = k < 20 ? 0 : 1; const a = r() * 6.283; const R = k < 20 ? Math.sqrt(r()) * 0.75 : Math.sqrt(r()) * 2.4; const hgt = k < 20 ? 0.12 + (0.75 - R) * 0.45 : 0.1 + Math.max(0, 2.4 - R) * 0.55; pts.push([Math.cos(a) * R, hgt, Math.sin(a) * R * 0.75, r() * 6, (r() - 0.5) * 1.6, ring]); }
    pts.forEach(([x, y, z, ry, rz], k) => {
      M.compose(v.set(x, y, z), q.setFromEuler(e.set(Math.cos(ry) * 1.2 + rz * 0.3, ry, rz)), s.set(1, 1, 1)); leaves.setMatrixAt(k, M);
      const sv = new THREE.Vector3(0, -0.05, 0).applyQuaternion(q); M.compose(v.set(x + sv.x, y + sv.y, z + sv.z), q, s); stubs.setMatrixAt(k, M);
    });
    const mound = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8, 0, 6.283, 0, Math.PI / 2), mat(0x5a9a3a, { roughness: 1, flatShading: true })); mound.scale.set(2.2, 1.1, 1.6); g.add(mound);
    S.pileG = g;
    S.pile = (k = 1) => { const big = k > 1.2; leaves.count = stubs.count = big ? NT : 20; mound.visible = big; g.scale.setScalar(big ? k / 2.2 : k); g.position.z = PILE_AT[1] + (big ? 0.6 : 0); };
    S.pile(1); }
  // ---------- the wedding cake outside the bakery ----------
  S.cake = weddingCake(scene, CAKE[0], CAKE[1]);
  // ---------- Grandma's bench ----------
  S.gBench = K.bench(scene, GMA_BENCH[0], GMA_BENCH[1], Math.PI, 0x2f8fd6); S.gBench.position.y = WALK;

  // ---------- characters ----------
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.me = mk('me', ME); S.meSash = addSash(S.me);
  S.dad = mk('dad', DAD); S.dadClue = dadClues(S.dad);
  S.dadCarrot = holdIn(S.dad, carrot(1.3), 'R', [0, -2.25, 0.45], [Math.PI / 2 - 0.3, 0, 0]);
  S.kidDad = mk('kidDad', KIDDAD); addSash(S.kidDad);
  S.grandma = mk('grandma', GRANDMA); S.youngGma = mk('youngGma', YOUNG_GMA); addSash(S.youngGma);
  S.mayor = mk('mayor', MAYOR); S.ortiz = mk('ortiz', ORTIZ); S.baker = mk('baker', BAKER);
  S.drum1 = mk('drum1', DRUM); S.drum2 = mk('drum2', DRUM2);
  for (const d of [S.drum1, S.drum2]) { const dr = snareDrum(); d.torso.add(dr); dr.position.set(0, 0.25, 1.3); dr.rotation.x = 0.25; dr.traverse((q) => { q.userData.keep = true; }); d.sticks = [holdIn(d, stick(), 'L', [0, -1.9, 0.2], [0.5, 0, 0]), holdIn(d, stick(), 'R', [0, -1.9, 0.2], [0.5, 0, 0])]; }
  S.kidA = mk('kidA', KID_A); addSash(S.kidA); S.kidB = mk('kidB', KID_B); addSash(S.kidB); S.kidC = mk('kidC', KID_C); addSash(S.kidC);
  S.biscuitHand = holdIn(S.me, new THREE.Mesh(biscuitGeo(), mat(0xc8894a, { roughness: 0.8 })), 'R', [0, -2.2, 0.45], [0, 0, 0.3]);
  S.biscuitHand.scale.setScalar(1.4);
  // animals
  S.turnip = new Goat({ scale: 0.86 }); scene.add(S.turnip.root); S.turnip.root.visible = false;
  S.goose = new Goose({ scale: 0.95 }); scene.add(S.goose.root); S.goose.root.visible = false;
  S.marsh = new Pet({ kind: 'dog', fur: 0xffffff, belly: 0xffffff, ear: 0xf6ead8, collar: 0xff6fa8, tag: 0xffd34d, scale: 0.68 }); fluffy(S.marsh); scene.add(S.marsh.root); S.marsh.root.visible = false;
  S.parrot = makeParrot(); S.parrot.root.scale.setScalar(0.42); S.ortiz.torso.add(S.parrot.root); S.parrot.root.position.set(-1.25, 2.12, 0.05);
  S.shelly = tortoise(); scene.add(S.shelly.root); S.youngShelly = tortoise({ young: true }); scene.add(S.youngShelly.root);
  // the sash in Turnip's mouth (l28) and the long ribbon end he nibbles (the hook)
  S.sashChew = new THREE.Group(); S.turnip.mouth.add(S.sashChew);
  { const m = new THREE.MeshStandardMaterial({ map: sashTex('8 TODAY'), roughness: 0.55, side: THREE.DoubleSide });
    const a = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.4), m); a.position.set(0.45, -0.35, 0.05); a.rotation.set(0.2, 0.3, -1.1); S.sashChew.add(a);
    const b = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.4), m); b.position.set(-0.35, -0.3, 0.1); b.rotation.set(-0.2, -0.4, 1.2); S.sashChew.add(b);
    S.sashChew.visible = false; }
  S.ribbon = new THREE.Mesh(new THREE.BoxGeometry(1, 0.05, 1), new THREE.MeshStandardMaterial({ map: sashTex('8 TODAY'), roughness: 0.55 })); S.ribbon.visible = false; scene.add(S.ribbon);
  S.ribbonFrom = (a, b, w = 0.5) => {   // a ribbon of the sash from point a to point b (world)
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
    S.ribbon.visible = true; S.ribbon.position.copy(A).add(B).multiplyScalar(0.5);
    S.ribbon.scale.set(w, 1, d.length()); S.ribbon.lookAt(B);
  };
  // a carrot for Turnip held by kid Dad? a biscuit in Turnip's mouth; a carrot in Turnip's mouth
  S.tBiscuit = new THREE.Mesh(biscuitGeo(), mat(0xc8894a, { roughness: 0.8 })); S.tBiscuit.scale.setScalar(1.4); S.turnip.mouth.add(S.tBiscuit); S.tBiscuit.position.set(0, -0.05, 0.15);
  S.tCarrot = carrot(1.2); S.turnip.mouth.add(S.tCarrot); S.tCarrot.position.set(0.1, -0.05, 0.35); S.tCarrot.rotation.set(Math.PI / 2, 0, 0.3);
  // 47 dog biscuits (instanced): S.biscuits(list of [x,y,z,rx,ry,rz]) or null to hide
  S.bisc = new THREE.InstancedMesh(biscuitGeo(), mat(0xc8894a, { roughness: 0.8 }), 47); S.bisc.castShadow = true; S.bisc.frustumCulled = false; scene.add(S.bisc);
  { const r = rng(47); S.biscSeed = Array.from({ length: 47 }, () => [r(), r(), r(), r(), r()]); }
  S.biscuits = (pts) => {
    if (!pts) { S.bisc.visible = false; return; }
    S.bisc.visible = true; const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3(1.3, 1.3, 1.3);
    pts.forEach((p, k) => { M.compose(v.set(p[0], p[1], p[2]), q.setFromEuler(e.set(p[3], p[4], p[5])), s); S.bisc.setMatrixAt(k, M); });
    S.bisc.count = pts.length; S.bisc.instanceMatrix.needsUpdate = true;
  };
  // ---------- pets in rows on both sidewalks, the town behind them ----------
  const petSpots = [], ppl = [];
  // keep clear: Turnip's fence, the board, Marshmallow's spot, the cake, Mr. Ortiz's spot, Grandma's bench, the fire station apron
  const clear = (x, side, w = 0) => (side < 0 && x > PEN.x0 - 1 - w && x < PEN.x1 + 1 + w) || (side < 0 && Math.abs(x - (START_X + 9)) < 6) ||
    (side < 0 && Math.abs(x - MARSH_AT[0]) < 1.8) || (side < 0 && Math.abs(x - CAKE[0]) < 4.5 + w) || (side > 0 && Math.abs(x - ORTIZ_AT[0]) < 2.2 + w) ||
    (side > 0 && Math.abs(x - GMA_BENCH[0]) < 5.2 + w);
  { const r = rng(8);
    for (const side of [-1, 1]) for (let x = START_X + 4; x < FINISH_X - 3; x += 2.15 + r() * 0.5) {
      if (Math.abs(x - FOUNT[0]) < PLAZA_R + 2) continue;
      if (clear(x, side)) continue;
      petSpots.push({ x, z: side * (8.6 + r() * 0.5), ry: side < 0 ? 0 : Math.PI });
    }
    for (const side of [-1, 1]) for (const zz of [10.9, 13.7]) for (let x = START_X + 3; x < FINISH_X + 8; x += 2.5 + r() * 0.8) {
      if (Math.abs(x - FOUNT[0]) < PLAZA_R + 1) continue;
      if (clear(x, side, 1) && !(side < 0 && Math.abs(x - MARSH_AT[0]) < 3)) continue;
      ppl.push({ x: x + (r() - 0.5) * 0.8, z: side * (zz + (r() - 0.5) * 0.6), y: zz < 12 ? WALK : 0 });
    }
    // round the plaza
    for (let k = 0; k < 34; k++) { const a = k / 34 * 6.283; if (Math.abs(Math.cos(a)) > 0.93) continue; ppl.push({ x: FOUNT[0] + Math.cos(a) * (PLAZA_R + 1.5), z: FOUNT[1] + Math.sin(a) * (PLAZA_R + 1.5), y: 0 }); }
  }
  S.pets = new PetRows(scene, petSpots, { seed: 5 });
  S.crowd = new Crowd(scene, ppl, { seed: 49, faces: ['happy', 'smile', 'grin', 'gasp', 'shock', 'laugh', 'proud', 'scared', 'stare', 'sweet', 'starry', 'gladCry'] });
  S.crowdFaces = ['happy', 'smile', 'grin', 'gasp', 'shock', 'laugh', 'proud', 'scared', 'stare', 'sweet', 'starry', 'gladCry'];
  // a small crowd that runs (the chase, l17)
  S.runners = new Crowd(scene, Array.from({ length: 40 }, () => ({ x: 0, z: 0 })), { seed: 13, faces: ['determined', 'laugh', 'shock', 'hugeGrin', 'panic', 'grin'] });
  // ---------- effects ----------
  S.burst = K.sparkle(scene, 0xffe39a); S.burst2 = K.sparkle(scene, 0xffffff); S.heart = K.sparkle(scene, 0xff7aa8);
  S.puffs = Array.from({ length: 8 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: K.puffTex(), transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; scene.add(s); return s; });
  S.puff = (i, p, age, size = 2) => { const s = S.puffs[i]; if (age < 0 || age > 0.7) { s.visible = false; return; } s.visible = true; s.position.set(p[0], p[1] + age * 1.5, p[2]); const k = size * (0.6 + age * 2.0); s.scale.set(k, k, 1); s.material.opacity = 0.9 * (1 - age / 0.7); };
  // the fence: age < 0 intact; then the planks fly out toward the street and land
  { const r = rng(13); S.breakPlanks.forEach((b) => { b.v = [(b.p0.x - (BREAK[0] + BREAK[1]) / 2) * 1.2 + (r() - 0.5) * 6, 5 + r() * 6, 9 + r() * 10]; b.w = [(r() - 0.5) * 12, (r() - 0.5) * 8, (r() - 0.5) * 12]; }); }
  S.fence = (age) => {
    for (const b of S.breakPlanks) {
      if (age === null || age < 0) { b.m.position.copy(b.p0); b.m.rotation.set(0, 0, 0); continue; }
      const t = Math.min(age, 1.2), sl = b.rail ? 0.6 : 1;
      const y = b.p0.y + b.v[1] * t * sl - 13 * t * t;
      const land = y < 0.25;
      const tl = land ? (b.v[1] * sl + Math.sqrt(b.v[1] * b.v[1] * sl * sl + 4 * 13 * (b.p0.y - 0.25))) / 26 : t;
      const tt = Math.min(t, tl);
      b.m.position.set(b.p0.x + b.v[0] * tt * 0.5 * sl, land ? 0.25 : y, b.p0.z + b.v[2] * tt * sl);
      b.m.rotation.set(land ? Math.PI / 2 : b.w[0] * tt, b.w[1] * tt, land ? b.w[2] * 0.2 : b.w[2] * tt);
    }
  };
  // ---------- moods: 0 day, 1 dawn ----------
  const PAL = [
    { sun: 0xfff0d6, si: 3.0, hemi: 0xdcefff, hi: 1.25, top: 0x2f86e0, bot: 0xcfe8ff, fog: 0xcfe6fb },
    { sun: 0xffa868, si: 2.4, hemi: 0xffc8b8, hi: 1.0, top: 0x6a74d8, bot: 0xffb08a, fog: 0xf6c0a0 },
  ];
  const cA = new THREE.Color(), cB = new THREE.Color();
  const mixC = (a, b, k) => cA.setHex(a).lerp(cB.setHex(b), k).getHex();
  S.mood = 0;
  S.setMood = (k) => {
    k = clamp(k, 0, 1); S.mood = k; const A = PAL[0], B = PAL[1];
    S.sun.color.setHex(mixC(A.sun, B.sun, k)); S.sun.intensity = lerp(A.si, B.si, k);
    S.hemi.color.setHex(mixC(A.hemi, B.hemi, k)); S.hemi.intensity = lerp(A.hi, B.hi, k);
    S.sky.material.uniforms.top.value.setHex(mixC(A.top, B.top, k)); S.sky.material.uniforms.bottom.value.setHex(mixC(A.bot, B.bot, k));
    scene.fog.color.setHex(mixC(A.fog, B.fog, k));
    for (const m of S.lampMats) m.emissiveIntensity = k * 1.2;
    for (const m of S.winMats) m.emissiveIntensity = k * 0.5;
  };
  S.light = (x, z, k = 1) => { S.sunAt(x, z, k); if (S.mood > 0.5) S.sun.position.set(x + 95 * k, 34 * k, z + 70 * k); };
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  S.putDog = (d, x, z, ry, pose = {}, y = 0) => { d.root.visible = true; d.at(x, y, z, ry); d.pose(pose); return d; };
  S.reset = () => {
    S.setMood(0); S.light(0, 0, 1);
    for (const a of [S.turnip, S.goose, S.marsh]) a.root.visible = false;
    S.shelly.root.visible = false; S.youngShelly.root.visible = false;
    S.turnip.cream.visible = false; S.turnip.root.scale.setScalar(0.86);
    S.sashChew.visible = false; S.ribbon.visible = false; S.tBiscuit.visible = false; S.tCarrot.visible = false;
    S.meSash.visible = true; S.biscuitHand.visible = false; S.dadCarrot.visible = false; S.dadClue.carrot.visible = true; S.dadClue.straw.visible = true;
    S.biscuits(null); S.fence(null); S.pile(1);
    S.cake.cake.visible = true; S.cake.splat.visible = false;
    S.pets.visible = true; S.pets.update(0, {}); S.crowd.visible = true; S.crowd.update(0, { mode: 'idle', look: [0, 0] }); S.runners.visible = false;
    S.burst([0, 0, 0], 1, 0); S.burst2([0, 0, 0], 1, 0); S.heart([0, 0, 0], 1, 0);
    for (const s of S.puffs) s.visible = false;
    S.parrot.set({});
  };
  S.reset();
  return S;
}

// ======================= HOME: my bedroom and the kitchen =======================
export function makeHome49() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.background = new THREE.Color(0xf6e7c8);
  S.hemi = new THREE.HemisphereLight(0xfff4e0, 0xb08a60, 1.2); scene.add(S.hemi);
  S.sun = new THREE.DirectionalLight(0xfff0d6, 2.4); S.sun.castShadow = true; S.sun.shadow.mapSize.set(2048, 2048);
  Object.assign(S.sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 120 }); S.sun.shadow.bias = -0.0004; S.sun.shadow.normalBias = 0.03;
  scene.add(S.sun); scene.add(S.sun.target);
  S.fill = new THREE.PointLight(0xffe0b0, 60, 45, 1.3); scene.add(S.fill);
  // ---- my bedroom ----
  { const [bx, bz] = BED;
    K.room(scene, bx, bz, { W: 30, D: 22, H: 15, wall: 0xbfe0f5, floor: 'wood', window: true });
    // the bed (left), a blue blanket, a pillow
    const bed = new THREE.Group(); bed.position.set(bx - 9.5, 0, bz - 4.5); scene.add(bed);
    box(bed, 7.4, 1.6, 11, 0x8a5a3a, 0, 0.8, 0, { r: 0.1 }); box(bed, 7.4, 4.2, 0.6, 0x8a5a3a, 0, 2.1, -5.4, { r: 0.1 });
    box(bed, 7.0, 1.0, 10.4, 0xffffff, 0, 2.1, 0.1, { r: 0.2 }); box(bed, 7.2, 0.5, 7.0, 0x2f8fd6, 0, 2.75, 1.8, { r: 0.2 });
    box(bed, 4.4, 0.9, 2.2, 0xfff6e0, 0, 3.0, -4.0, { r: 0.35 });
    shadowAll(bed);
    // the poster (Marshmallow), a birthday banner, balloons, a desk
    const post = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 6.9), new THREE.MeshStandardMaterial({ map: posterTex(), roughness: 0.7 })); post.position.set(bx - 2.6, 7.6, bz - 10.62); scene.add(post);
    box(scene, 5.5, 7.2, 0.1, 0xffffff, bx - 2.6, 7.6, bz - 10.7, { r: 0.02 });
    K.bunting(scene, [bx + 1.5, 14.2, bz - 10.5], [bx + 14, 14.2, bz - 10.5], { n: 10, sag: 0.9 });
    K.signBoard(scene, 'HAPPY 8TH BIRTHDAY!', bx - 5.6, 12.9, bz - 10.6, 11, 1.4, { bg: '#ff6f91', fg: '#ffffff' });
    S.POSTER = [bx - 2.6, 7.6, bz - 10.62];
    for (const [x, y, z, c] of [[bx - 13, 9.5, bz + 2, 0xff5c8a], [bx - 12.4, 10.6, bz + 3.4, 0xffd34d], [bx - 13.2, 11.2, bz + 0.6, 0x58c4f0], [bx + 12.6, 10.4, bz - 6, 0x3ecf8e], [bx + 12.0, 11.4, bz - 7.2, 0xb68cf0]]) K.balloon(scene, x, y, z, c, 1.0);
    K.table(scene, bx + 10, bz - 7.5, { W: 6, D: 3.5, H: 3.6, color: 0xffffff });
    K.shelf(scene, bx + 10, 8.5, bz - 10.2, 6, 7, 4);
    K.rug(scene, bx + 1, bz + 1, 12, 8, 0xffb0d0);
    // the box of dog biscuits on the bed
    const bb = new THREE.Group(); bb.position.set(bx - 8.0, 3.2, bz + 2.6); scene.add(bb);
    box(bb, 2.6, 1.6, 1.8, 0xd9a05a, 0, 0.8, 0, { r: 0.05 });
    K.signBoard(bb, ['DOGGY', 'BISCUITS'], 0, 0.9, 0.92, 2.3, 1.2, { bg: '#e0453a', fg: '#ffffff' });
    S.biscBox = shadowAll(bb);
    S.cover = box(scene, 7.0, 0.9, 4.8, 0x2f8fd6, bx - 9.5, 3.5, bz - 3.9, { r: 0.3 }); S.cover.visible = false;
    // the dream bubble: Marshmallow on a cloud (behind me, up and to the side)
    S.bubble = new THREE.Group(); scene.add(S.bubble);
    { const m = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: bubbleTex(), transparent: true, depthWrite: false, toneMapped: false, opacity: 0.96 })); S.bubble.add(m); S.bubbleMat = m.material;
      S.dots = [0, 1, 2].map((k) => { const d = new THREE.Mesh(new THREE.CircleGeometry(0.4 - k * 0.1, 20), m.material); S.bubble.add(d); return d; }); }
    S.dreamDog = new Pet({ kind: 'dog', fur: 0xffffff, belly: 0xffffff, ear: 0xf6ead8, collar: 0xff6fa8, tag: 0xffd34d, scale: 0.5 }); fluffy(S.dreamDog); S.bubble.add(S.dreamDog.root);
    S.bubble.visible = false; }
  // ---- the kitchen at dawn ----
  { const [kx, kz] = KIT;
    const rm = K.room(scene, kx, kz, { W: 30, D: 22, H: 15, wall: 0xffe6a8, floor: 'wood', window: false });
    // a dawn window (left) and the front door (right), open, pink sky outside
    box(scene, 7.6, 6.6, 0.3, 0xffffff, kx - 6, 8.4, kz - 10.65, { r: 0.04 });
    const v = new THREE.Mesh(new THREE.PlaneGeometry(7, 6), new THREE.MeshBasicMaterial({ map: dawnView(), toneMapped: false })); v.position.set(kx - 6, 8.4, kz - 10.45); scene.add(v);
    box(scene, 0.2, 6, 0.2, 0xffffff, kx - 6, 8.4, kz - 10.35, { r: 0.02 }); box(scene, 7, 0.2, 0.2, 0xffffff, kx - 6, 8.4, kz - 10.35, { r: 0.02 });
    const dv = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 8.4), new THREE.MeshBasicMaterial({ map: dawnView(), toneMapped: false })); dv.position.set(kx + 8.5, 4.2, kz - 10.5); scene.add(dv);
    box(scene, 5.2, 9.0, 0.4, 0xffffff, kx + 8.5, 4.5, kz - 10.75, { r: 0.04 });
    box(scene, 4.4, 8.6, 0.1, 0xffffff, kx + 8.5, 4.3, kz - 10.6, { r: 0.01, material: new THREE.MeshBasicMaterial({ map: dawnView(), toneMapped: false }) });
    S.door = new THREE.Group(); S.door.position.set(kx + 6.4, 0, kz - 10.3); scene.add(S.door);
    box(S.door, 4.2, 8.4, 0.3, 0x2a9d8f, 2.1, 4.2, 0, { r: 0.04 }); box(S.door, 0.35, 0.35, 0.3, 0xf2c14e, 3.6, 4.2, 0.25, { r: 0.12 });
    S.door.rotation.y = -1.1;
    S.doorGlow = new THREE.PointLight(0xffb070, 40, 22, 1.5); S.doorGlow.position.set(kx + 8.5, 5, kz - 8.5); scene.add(S.doorGlow);
    // the wall clock at 6:00
    const cl = new THREE.Group(); cl.position.set(kx + 1.5, 10.6, kz - 10.6); scene.add(cl);
    const face = new THREE.Mesh(new THREE.CircleGeometry(1.8, 32), new THREE.MeshStandardMaterial({ map: clockTex(), roughness: 0.5 })); face.position.z = 0.12; cl.add(face);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.16, 8, 32), mat(0xd9303d)); rim.position.z = 0.1; cl.add(rim);
    S.handH = box(cl, 0.16, 1.0, 0.06, 0x2a2a30, 0, 0, 0.2, { r: 0.03 }); S.handM = box(cl, 0.12, 1.45, 0.06, 0x2a2a30, 0, 0, 0.24, { r: 0.03 });
    S.handH.geometry = rbox(0.16, 1.0, 0.06, 0.03); S.handH.geometry = S.handH.geometry.clone(); S.handH.geometry.translate(0, 0.42, 0);
    S.handM.geometry = rbox(0.12, 1.45, 0.06, 0.03).clone(); S.handM.geometry.translate(0, 0.62, 0);
    S.setClock = (h) => { S.handH.rotation.z = -h / 12 * Math.PI * 2; S.handM.rotation.z = -(h % 1) * Math.PI * 2; };
    S.setClock(6);
    // counter and cupboards (left), a table with a birthday card and two bowls
    box(scene, 12, 3.6, 3.6, 0x9fd0c0, kx - 8, 1.8, kz - 8.6, { r: 0.06 }); box(scene, 12.2, 0.4, 3.8, 0xf4efe6, kx - 8, 3.8, kz - 8.6, { r: 0.05 });
    for (const x of [-12, -4]) box(scene, 3.6, 3.8, 2.2, 0x9fd0c0, kx + x, 12.0, kz - 9.6, { r: 0.08 });
    const kettle = new THREE.Mesh(new THREE.SphereGeometry(0.9, 16, 12), mat(0xe0453a, { roughness: 0.3 })); kettle.scale.set(1, 0.85, 1); kettle.position.set(kx - 11, 4.75, kz - 8.4); scene.add(kettle);
    K.table(scene, kx - 3, kz + 1.5, { W: 7, D: 4.5, H: 3.4, cloth: 0xffffff });
    K.chair(scene, kx - 6.5, kz + 1.5, Math.PI / 2); K.chair(scene, kx + 0.5, kz + 1.5, -Math.PI / 2);
    for (const x of [-4.4, -1.6]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.5, 0.6, 16), mat(0x58c4f0, { roughness: 0.3 })); b.position.set(kx + x, 4.05, kz + 1.4); scene.add(b); }
    K.signBoard(scene, ['HAPPY', '8TH!'], kx - 3, 4.6, kz + 2.4, 1.4, 1.4, { bg: '#ffd34d', fg: '#c0303a' });
    // coat hooks by the door
    for (let k = 0; k < 3; k++) box(scene, 0.25, 0.25, 0.6, 0x5a3a24, kx + 12.5 - k * 1.1, 9.2, kz - 10.4, { r: 0.08 });
    void rm; }
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.me = mk('me', ME); S.meSash = addSash(S.me);
  S.sis = mk('sis', SIS);
  S.dad = mk('dad', DAD); S.dadClue = dadClues(S.dad);
  S.keys = holdIn(S.dad, (() => { const g = new THREE.Group(); const r = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.04, 6, 14), mat(0xdfe3ea, { metalness: 0.7, roughness: 0.3 })); g.add(r); box(g, 0.1, 0.5, 0.04, 0xf2c14e, 0.1, -0.35, 0, { r: 0.02, matOpts: { metalness: 0.7, roughness: 0.3 } }); return g; })(), 'L', [0, -2.15, 0.3]);
  S.biscuitHand = holdIn(S.me, new THREE.Mesh(biscuitGeo(), mat(0xc8894a, { roughness: 0.8 })), 'R', [0, -2.2, 0.45], [0, 0, 0.3]); S.biscuitHand.scale.setScalar(1.4);
  S.bisc = new THREE.InstancedMesh(biscuitGeo(), mat(0xc8894a, { roughness: 0.8 }), 47); S.bisc.castShadow = true; S.bisc.frustumCulled = false; scene.add(S.bisc);
  S.biscuits = (pts) => {
    if (!pts) { S.bisc.visible = false; return; }
    S.bisc.visible = true; const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3(1.3, 1.3, 1.3);
    pts.forEach((p, k) => { M.compose(v.set(p[0], p[1], p[2]), q.setFromEuler(e.set(p[3], p[4], p[5])), s); S.bisc.setMatrixAt(k, M); });
    S.bisc.count = pts.length; S.bisc.instanceMatrix.needsUpdate = true;
  };
  S.burst = K.sparkle(scene, 0xffe39a); S.heart = K.sparkle(scene, 0xff7aa8);
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  // light a room: 'bed' (morning sun through the window) or 'kit' (dawn: low, warm)
  S.lightRoom = (which) => {
    if (which === 'bed') { const [x, z] = BED; S.sun.position.set(x + 14, 26, z + 22); S.sun.target.position.set(x, 0, z - 2); S.sun.color.setHex(0xfff0d6); S.sun.intensity = 1.8;
      S.hemi.color.setHex(0xfff4e0); S.hemi.intensity = 1.0; S.fill.position.set(x + 2, 13.5, z + 9); S.fill.color.setHex(0xffe8c8); S.fill.intensity = 32; scene.background.setHex(0xbfe0f5); }
    else if (which === 'bedDawn') { const [x, z] = BED; S.sun.position.set(x + 16, 14, z + 20); S.sun.target.position.set(x - 8, 0, z - 4); S.sun.color.setHex(0xffb27a); S.sun.intensity = 1.5;
      S.hemi.color.setHex(0xd8c8f0); S.hemi.intensity = 0.8; S.fill.position.set(x - 6, 10, z + 4); S.fill.color.setHex(0xffc8a0); S.fill.intensity = 40; scene.background.setHex(0x8a90c8); }
    else { const [x, z] = KIT; S.sun.position.set(x - 20, 16, z + 18); S.sun.target.position.set(x, 0, z - 4); S.sun.color.setHex(0xffb27a); S.sun.intensity = 1.9;
      S.hemi.color.setHex(0xffd8c0); S.hemi.intensity = 0.95; S.fill.position.set(x - 2, 12, z + 5); S.fill.color.setHex(0xffd0a0); S.fill.intensity = 50; scene.background.setHex(0xffe6a8); }
  };
  { const r = rng(47); S.biscSeed = Array.from({ length: 47 }, () => [r(), r(), r(), r(), r()]); }
  S.reset = () => { S.bubble.visible = false; S.cover.visible = false; S.biscuits(null); S.biscuitHand.visible = false; S.burst([0, 0, 0], 1, 0); S.heart([0, 0, 0], 1, 0); S.meSash.visible = true; S.keys.visible = true; };
  S.reset();
  return S;
}
