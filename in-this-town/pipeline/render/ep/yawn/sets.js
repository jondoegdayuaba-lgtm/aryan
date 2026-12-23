// Sets for "In This Town - Sleepy Leo" (Part 27).
// 'town':  the same town as Part 26 (Main Street, the bus stop, the wedding lawn, the school, the water tower), plus a
//          COFFEE shop with a line out the door, the yellow bus (with an interior you can sit in), and a soccer field.
//          Every yawn sends out a soft lavender ring: everyone it passes falls asleep where they stand (Zzz).
// 'home':  closed rooms side by side: our kitchen, Rosie's nursery (a crib, a mobile, star wallpaper, a night-light),
//          the math classroom, the dentist's room, the school cafeteria and the radio booth (ON AIR, a clock at 8:00).
// 'night': our street at night (the windows lit), the whole town beyond it, and the radio tower on the hill: when the
//          big yawn rolls out, the windows go dark one by one, then the whole town.
import * as THREE from 'three';
import { box, mat, rng, clamp, lerp, canvasTex, glowSprite, skyDome, stars } from '/src/lib.js';
import { Character } from '/src/char.js';
import { Crowd } from '/src/crowd.js';
import { Pet } from '/src/animals.js';
import * as K from '/src/kit.js';
import { makeBus } from '/ep/bus/sets.js';

// ---------- looks ----------
export const LEO = { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0x6a3a1a, hairStyle: 'spiky', shirt: 0xffd34d, pants: 0x2f5d8a, jeans: true,
  shoes: 0xe0453a, sole: 0xffffff, scale: 0.72 };
export const LEO_PJ = { roblox: true, skin: 0xf3c9a2, hair: 0x6a3a1a, hairStyle: 'spiky', shirt: 0x8fc4ee, pants: 0x8fc4ee, buttons: 0xffffff,
  slippers: true, shoes: 0x2f5d8a, sole: 0x2f5d8a, scale: 0.72 };
export const ME = { roblox: true, skin: 0xf3c9a2, hair: 0x4a2a17, hairStyle: 'spiky', shirt: 0x3ecf8e, hoodie: true, pants: 0x2a2f3a, jeans: true,
  shoes: 0xffffff, sole: 0x3ecf8e, scale: 0.86 };
const MOM = { roblox: true, skin: 0xf6d2b0, hair: 0x7a3a1a, hairStyle: 'bun', shirt: 0xc8a8f0, pants: 0xc8a8f0, buttons: 0xffffff, slippers: true,
  shoes: 0xff9cc0, sole: 0xff9cc0, scale: 0.98 };
const DAD = { roblox: true, skin: 0xf0c8a0, hair: 0x3a2618, hairStyle: 'short', shirt: 0xffffff, jacket: 0x5a7ab0, pants: 0x5a7ab0, slippers: true,
  shoes: 0x3a3a4a, sole: 0x3a3a4a, mustache: 0x3a2618, scale: 1.04 };
const ROSIE = { roblox: true, skin: 0xf6d2b0, hair: 0xd8a040, hairStyle: 'buzz', shirt: 0xffb3d1, pants: 0xffb3d1, shoes: 0xffffff, sole: 0xffffff, scale: 0.34 };
const BIZ = { roblox: true, skin: 0xe3b48b, hair: 0x2a1a10, hairStyle: 'short', shirt: 0xffffff, jacket: 0x2a3a5a, tie: 0xe0453a, pants: 0x2a3a5a,
  shoes: 0x1a1a1a, sole: 0x1a1a1a, scale: 1.0 };
const DRIVER = { roblox: true, skin: 0xc68e62, hair: 0x2a1a10, hairStyle: 'short', shirt: 0x8fc4ee, pants: 0x2e3a5c, hat: 'cap', hatColor: 0x2e3a5c,
  mustache: 0x2a1a10, shoes: 0x1a1a1a, sole: 0x1a1a1a, scale: 1.0 };
const RIDERS = [
  { roblox: true, skin: 0xf6d2b0, hair: 0xf2f2f2, hairStyle: 'bun', glasses: true, shirt: 0xffffff, jacket: 0xb68cf0, pants: 0x6a4a9a, shoes: 0x6a4a9a, sole: 0xffffff, scale: 0.92 },
  { roblox: true, tee: true, skin: 0x8a5a3a, hair: 0x15110e, hairStyle: 'curly', shirt: 0xe0453a, pants: 0x2a2f3a, jeans: true, shoes: 0xffffff, sole: 0xe0453a, scale: 0.78 },
  { roblox: true, skin: 0xf3c9a2, hair: 0xd8692a, hairStyle: 'long', shirt: 0x3ecf8e, pants: 0x2a3a5a, shoes: 0xffffff, sole: 0x3ecf8e, scale: 0.95 },
  { roblox: true, skin: 0xe3b48b, hair: 0x5a3a1e, hairStyle: 'short', shirt: 0xffd34d, hoodie: true, pants: 0x2a2f3a, shoes: 0x1a1a1a, sole: 0xffffff, scale: 0.9 },
  { roblox: true, skin: 0xc68e62, hair: 0x1a1210, hairStyle: 'bob', shirt: 0xff8fb0, pants: 0x3c3a5c, shoes: 0xffffff, sole: 0xff8fb0, scale: 0.94 },
  { roblox: true, skin: 0xf0c8a0, hair: 0x9a9a9a, hairStyle: 'short', shirt: 0x7a9a5a, jacket: 0x8a6a4a, pants: 0x4a3a2a, mustache: 0xbdbdbd, shoes: 0x1a1a1a, sole: 0x1a1a1a, scale: 0.98 },
];
const BRIDE = { roblox: true, skin: 0xf3c9a2, hair: 0xe0a040, hairStyle: 'bun', shirt: 0xffffff, pants: 0xffffff, shoes: 0xffffff, sole: 0xeeeeee, scale: 0.92 };
const GROOM = { roblox: true, skin: 0xc68e62, hair: 0x15110e, hairStyle: 'short', shirt: 0xffffff, jacket: 0x1a1a22, bowtie: 0x1a1a22, pants: 0x1a1a22,
  shoes: 0x111111, sole: 0x111111, scale: 1.0 };
const PRIEST = { roblox: true, skin: 0xf0c8a0, hair: 0xbdbdbd, hairStyle: 'buzz', glasses: true, shirt: 0x1a1a22, collar: 0xffffff, pants: 0x1a1a22,
  shoes: 0x111111, sole: 0x111111, scale: 1.0 };
const UNCLE = { roblox: true, skin: 0xe3b48b, hair: 0x6a4a2a, hairStyle: 'short', shirt: 0xffffff, jacket: 0x7a5a3a, tie: 0xffd34d, pants: 0x4a3a2a,
  mustache: 0x6a4a2a, belly: true, shoes: 0x1a1a1a, sole: 0x1a1a1a, scale: 1.04 };
const GRANNY = { roblox: true, skin: 0xf6d2b0, hair: 0xf2f2f2, hairStyle: 'bun', glasses: true, shirt: 0xffffff, jacket: 0xb68cf0, buttons: 0xffffff,
  pants: 0x6a4a9a, shoes: 0x6a4a9a, sole: 0xffffff, scale: 0.9 };
const JOG = { roblox: true, tee: true, skin: 0xe3b48b, hair: 0xd8a040, hairStyle: 'short', shirt: 0xffd34d, pants: 0x2a2f3a, hat: 'headband',
  hatColor: 0xe0453a, shoes: 0xffffff, sole: 0xe0453a, scale: 0.96 };
const BARISTA = { roblox: true, skin: 0xf3c9a2, hair: 0x2a1a10, hairStyle: 'bun', shirt: 0xffffff, apron: 0x6a3a1e, hat: 'cap', hatColor: 0x6a3a1e,
  pants: 0x2a2f3a, shoes: 0x1a1a1a, sole: 0x1a1a1a, scale: 0.92 };
const REF = { roblox: true, skin: 0xe3b48b, hair: 0x2a1a10, hairStyle: 'buzz', shirt: 0x1a1a1a, collar: 0xffffff, pants: 0x1a1a1a, hat: 'cap', hatColor: 0x1a1a1a,
  shoes: 0x1a1a1a, sole: 0xffffff, scale: 1.0 };
const RED = (skin, hair, hs) => ({ roblox: true, tee: true, skin, hair, hairStyle: hs, shirt: 0xe0453a, pants: 0xffffff, shoes: 0x1a1a1a, sole: 0xffffff, scale: 0.74 });
const BLUE = (skin, hair, hs) => ({ roblox: true, tee: true, skin, hair, hairStyle: hs, shirt: 0x2f8fd6, pants: 0xffffff, shoes: 0x1a1a1a, sole: 0xffffff, scale: 0.74 });
const PLAYERS = [RED(0xf3c9a2, 0x5a3a1e, 'short'), RED(0x8a5a3a, 0x15110e, 'curly'), RED(0xe3b48b, 0xd8a040, 'spiky'), RED(0xf6d2b0, 0x2a1a10, 'bob'),
  BLUE(0xc68e62, 0x15110e, 'short'), BLUE(0xf3c9a2, 0xd8692a, 'long'), BLUE(0xe3b48b, 0x2a1a10, 'spiky'), BLUE(0xf0c8a0, 0x6a3a1a, 'short')];
const TEACHER = { roblox: true, skin: 0xc68e62, hair: 0x2d2119, hairStyle: 'bun', glasses: true, shirt: 0xffffff, jacket: 0x3ecf8e, pants: 0x3c3a5c,
  shoes: 0x2b2b33, sole: 0x2b2b33, scale: 0.98 };
const DENTIST = { roblox: true, skin: 0xe3b48b, hair: 0x6b3a1e, hairStyle: 'bun', glasses: true, shirt: 0x7fd0e8, jacket: 0xffffff, buttons: 0x7fd0e8,
  pants: 0x7fd0e8, shoes: 0xffffff, sole: 0x7fd0e8, scale: 1.0 };
const DJ = { roblox: true, skin: 0x8a5a3a, hair: 0x15110e, hairStyle: 'curly', shirt: 0x8e44ad, jacket: 0x2a2a3a, pants: 0x2a2f3a, beard: 0x15110e,
  shoes: 0xffffff, sole: 0x8e44ad, scale: 1.0 };
const CLASSKIDS = [
  { roblox: true, tee: true, skin: 0x8a5a3a, hair: 0x15110e, hairStyle: 'curly', shirt: 0xe0453a, pants: 0x2a2f3a, jeans: true, shoes: 0xffffff, sole: 0xe0453a, scale: 0.72 },
  { roblox: true, tee: true, skin: 0xf6d2b0, hair: 0xd8a040, hairStyle: 'long', shirt: 0x9b6fe0, pants: 0x3e3a5c, shoes: 0xffffff, sole: 0x9b6fe0, scale: 0.72 },
  { roblox: true, tee: true, skin: 0xe3b48b, hair: 0x2a1a10, hairStyle: 'spiky', shirt: 0x3ecf8e, pants: 0x2a2f3a, jeans: true, shoes: 0x1a1a1a, sole: 0xffffff, scale: 0.72 },
  { roblox: true, tee: true, skin: 0xc68e62, hair: 0x1a1210, hairStyle: 'pigtails', shirt: 0xffd34d, pants: 0x2f5d8a, shoes: 0xffffff, sole: 0xffd34d, scale: 0.72 },
  { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0x7a3a1a, hairStyle: 'short', shirt: 0x2f8fd6, pants: 0x2a2f3a, jeans: true, shoes: 0xffffff, sole: 0x2f8fd6, scale: 0.72 },
  { roblox: true, tee: true, skin: 0xf0c8a0, hair: 0xe0a040, hairStyle: 'bob', shirt: 0xff6f91, pants: 0x3c3a5c, shoes: 0xffffff, sole: 0xff6f91, scale: 0.72 },
];

// ---------- the layout ----------
export const NWALK = -9.6, SWALK = 9.6;
export const MAILBOX = [22, -11.4];
export const TREE = [46, 18];
export const WTOWER = [64, -70];
export const WT_TOP = 38.2;
export const BUS = [-46, 11.6];            // the bus stop (faces -z, to the road)
export const POOL = [-66, 46];
export const WATER_Y = 0.45;
export const HALL = [112, -14];
export const PODIUM = [112, -10.2];
export const WED = [104, 50];              // the wedding: the couple stand here (facing -z); the arch behind them (+z)
export const CAKE = [119, 48];
export const CAKE_TOP = 3.7;
export const RULES = [-22, -13.8];
export const SCHOOL = [-150, -14];
export const ROOF_Y = 18.8;
export const ZOO = [150, 48];
export const ROCK_TOP = 4.4;
export const COFFEE = [74, -14];           // the coffee shop's front (faces +z); its door at x 74
export const BUSG = [-30, 4.2];            // the yellow bus, in the south lane, facing +x (its door on the +z side)
export const FIELD = [10, 72];             // the soccer field: x -22..42, z 54..90; goals at x -22 and 42
export const GOAL_L = -21, GOAL_R = 41;
// home
export const KIT = [0, 0];                 // the kitchen: x -18..18, z -16..16, 15 high
export const TABLE = [0, 0.5], TOP = 3.7;
export const NURS = [100, 0];              // Rosie's nursery: x 85..115, z -12..12; the crib at the back wall; the door in the right wall
export const CRIB = [100, -7.4];           // the crib's centre; its mattress top at y 2.2; rails 4.2 high; a step stool in front
export const CRIB_TOP = 2.2;
export const NDOOR = [115, 6];
export const ROCK = [109.5, -2.0, -0.95];       // Mom's rocking chair: x, z, facing             // the nursery door (in the right wall, x 115), the hallway beyond it
export const CLASS = [200, 0];
export const DESKS = [[192, -2], [200, -2], [208, -2], [192, 6], [200, 6], [208, 6]];
export const LEO_DESK = 4;
export const DENT = [300, 0];              // the dentist's room: the chair at (300, -2), head at -z
export const CAFE = [400, 0];              // the cafeteria: x 375..425, z -17..17
export const LTABLES = [[388, -6], [412, -6], [388, 8], [412, 8]];
export const RADIO = [500, 0];             // the radio booth: x 487..513, z -10..10; the desk at the back
export const RDESK = [500, -4.5];
// night
export const HOUSE = [0, -22];             // our house (faces +z), on the night street; the nursery is the right upstairs window
export const TOWER = [-60, -260];          // the radio tower on the hill


// ---------- textures ----------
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
// a thought bubble with a picture in it: 'ice' (an ice cream cone), 'dad' (Dad and his truck), 'home'
const bubbleTex = (kind) => once('bub' + kind, () => canvasTex(512, 512, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  const ink = '#2b2b3a';
  const C = [[256, 210, 118], [146, 232, 86], [366, 232, 88], [196, 140, 82], [316, 138, 86], [256, 300, 92], [160, 306, 62], [352, 304, 64]];
  for (const [x, y, r] of C) { g.beginPath(); g.arc(x, y, r + 9, 0, 6.3); g.fillStyle = ink; g.fill(); }
  for (const [x, y, r] of C) { g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fillStyle = '#ffffff'; g.fill(); }
  for (const [x, y, r] of [[112, 420, 30], [66, 474, 18]]) { g.beginPath(); g.arc(x, y, r + 8, 0, 6.3); g.fillStyle = ink; g.fill(); g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fillStyle = '#ffffff'; g.fill(); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const em = { ice: ['🍦'], dad: ['👨', '🚚'], home: ['🏠', '🍝'], cat: ['🐱'] }[kind];
  if (em.length === 1) { g.font = `190px ${EMOJI}`; g.fillText(em[0], 256, 228); }
  else { g.font = `140px ${EMOJI}`; g.fillText(em[0], 186, 222); g.fillText(em[1], 330, 236); }
}));
const bulbTex = () => once('bulb', () => canvasTex(256, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  const gr = g.createRadialGradient(128, 118, 10, 128, 118, 128); gr.addColorStop(0, 'rgba(255,240,150,0.9)'); gr.addColorStop(1, 'rgba(255,220,90,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.font = `150px ${EMOJI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('💡', 128, 132);
}));
const heartTex = () => once('heart', () => canvasTex(128, 128, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.font = `100px ${EMOJI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('❤️', 64, 70);
}));
const ruleTex = (kind) => once('rule' + kind, () => canvasTex(512, 640, (g, w, h) => {
  g.fillStyle = '#fffdf5'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#2b3a67'; g.lineWidth = 18; g.strokeRect(9, 9, w - 18, h - 18);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `230px ${EMOJI}`; g.fillText({ pepper: '🌶️', flowers: '🌸', cats: '🐱' }[kind], 256, 262);
  g.strokeStyle = '#e0262f'; g.lineWidth = 36; g.beginPath(); g.arc(256, 258, 178, 0, 6.3); g.stroke();
  g.beginPath(); g.moveTo(256 - 126, 258 - 126); g.lineTo(256 + 126, 258 + 126); g.stroke();
  g.fillStyle = '#e0262f'; let fs = 92; g.font = `900 ${fs}px Montserrat`; const tw = g.measureText('NO ' + kind.toUpperCase()).width; if (tw > 460) { fs = Math.floor(fs * 460 / tw); g.font = `900 ${fs}px Montserrat`; }
  g.fillText('NO ' + kind.toUpperCase(), 256, 548);
}));
const waterTex = () => once('water', () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#3fb4ee'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 4;
  const r = rng(5);
  for (let k = 0; k < 26; k++) { const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 18, y - 10, x + 36, y + 2); g.stroke(); }
}, { repeat: [5, 3] }));
const chalkTex = () => once('chalk', () => canvasTex(1024, 512, (g, w, h) => {
  g.fillStyle = '#2f5a46'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.05)'; for (let k = 0; k < 40; k++) g.fillRect((k * 197) % w, (k * 89) % h, 120, 30);
  g.fillStyle = '#f4f4ec'; g.font = '700 150px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('2 + 2 = ?', w / 2, h / 2 - 30);
  g.font = '700 54px Montserrat'; g.fillText('MATH', 150, 70); g.fillStyle = '#ffd34d'; g.fillText('★', 880, 420);
  g.strokeStyle = '#f4f4ec'; g.lineWidth = 6; g.beginPath(); g.moveTo(120, 410); g.lineTo(380, 410); g.stroke();
}));
// Mia's crayon drawings of cats; the calendar with a month of red Xs; Dad's photo; the photo on the truck's dash
const drawingTex = (k) => once('draw' + k, () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
  const c = ['#ff9a3d', '#8e44ad', '#2f8fd6'][k];
  g.strokeStyle = c; g.fillStyle = c; g.lineWidth = 10; g.lineCap = 'round';
  g.beginPath(); g.arc(128, 140, 64, 0, 6.3); g.stroke();
  g.beginPath(); g.moveTo(76, 104); g.lineTo(84, 50); g.lineTo(112, 82); g.moveTo(180, 104); g.lineTo(172, 50); g.lineTo(144, 82); g.stroke();
  for (const x of [106, 150]) { g.beginPath(); g.arc(x, 132, 9, 0, 6.3); g.fill(); }
  g.beginPath(); g.moveTo(128, 152); g.lineTo(118, 166); g.moveTo(128, 152); g.lineTo(138, 166); g.stroke();
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128 + s * 30, 158); g.lineTo(128 + s * 90, 150); g.stroke(); }
  g.fillStyle = '#ff5c8a'; g.font = '900 34px Montserrat'; g.textAlign = 'center'; g.fillText(['KITTY', 'MEOW', 'I ♥ CATS'][k], 128, 238);
}));
const calTex = () => once('cal', () => canvasTex(256, 320, (g, w, h) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#e0453a'; g.fillRect(0, 0, w, 64);
  g.fillStyle = '#ffffff'; g.font = '900 40px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SLEPT?', w / 2, 34);
  g.strokeStyle = '#cccccc'; g.lineWidth = 2;
  for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) {
    const x = 8 + c * 34.3, y = 72 + r * 48; g.strokeRect(x, y, 34, 48);
    if (r * 7 + c < 30) { g.strokeStyle = '#e0262f'; g.lineWidth = 5; g.beginPath(); g.moveTo(x + 6, y + 8); g.lineTo(x + 28, y + 40); g.moveTo(x + 28, y + 8); g.lineTo(x + 6, y + 40); g.stroke(); g.strokeStyle = '#cccccc'; g.lineWidth = 2; }
  }
}));
const photoTex = (who) => once('photo' + who, () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
  const gr = g.createLinearGradient(0, 16, 0, 200); gr.addColorStop(0, '#7fc6f0'); gr.addColorStop(1, '#cfe8ff'); g.fillStyle = gr; g.fillRect(16, 16, 224, 184);
  g.fillStyle = '#6cc04a'; g.fillRect(16, 168, 224, 32);
  if (who === 'dad') {
    g.fillStyle = '#d0453a'; g.fillRect(126, 100, 100, 62); g.fillStyle = '#f4f4f4'; g.fillRect(150, 112, 66, 30);
    g.fillStyle = '#222'; for (const x of [144, 206]) { g.beginPath(); g.arc(x, 166, 12, 0, 6.3); g.fill(); }
    g.fillStyle = '#f0c8a0'; g.fillRect(52, 78, 52, 52); g.fillStyle = '#2f8fd6'; g.fillRect(48, 66, 60, 18); g.fillStyle = '#d0453a'; g.fillRect(46, 130, 64, 46);
    g.fillStyle = '#222'; for (const x of [66, 88]) g.fillRect(x, 96, 6, 8); g.fillRect(68, 114, 18, 4);
  } else {
    g.fillStyle = '#f3c9a2'; g.fillRect(96, 74, 64, 64); g.fillStyle = '#6a3a1a'; g.fillRect(92, 64, 72, 18); g.fillRect(80, 80, 14, 30); g.fillRect(162, 80, 14, 30);
    g.fillStyle = '#ff8fb0'; g.fillRect(88, 138, 80, 50);
    g.fillStyle = '#222'; for (const x of [112, 138]) g.fillRect(x, 96, 7, 9); g.beginPath(); g.arc(128, 118, 10, 0.1, 3.0); g.stroke();
  }
  g.fillStyle = '#ff5c8a'; g.font = '900 30px Montserrat'; g.textAlign = 'center'; g.fillText(who === 'dad' ? 'MY DAD ♥' : 'MIA ♥', 128, 230);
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
const neonTex = () => once('neon', () => canvasTex(1024, 256, (g, w, h) => {
  g.fillStyle = '#1a1030'; g.fillRect(0, 0, w, h);
  g.font = '900 150px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = '#ff4fa0'; g.shadowBlur = 30; g.fillStyle = '#ff7fc0'; g.fillText('TRUCK STOP', w / 2, h / 2 + 6);
  g.shadowBlur = 0; g.lineWidth = 6; g.strokeStyle = '#ffd0ea'; g.strokeText('TRUCK STOP', w / 2, h / 2 + 6);
}));
const mileTex = () => once('mile', () => canvasTex(512, 320, (g, w, h) => {
  g.fillStyle = '#1f7a44'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffffff'; g.lineWidth = 12; g.strokeRect(14, 14, w - 28, h - 28);
  g.fillStyle = '#ffffff'; g.font = '900 96px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('HOME', w / 2, 110); g.fillText('1,000 MI', w / 2, 220);
}));
const nameTex = (t) => once('name' + t, () => canvasTex(512, 128, (g, w, h) => {
  g.fillStyle = '#d8b060'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a1a10'; g.font = '900 70px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, h / 2 + 4);
}));

// ---------- effects ----------

// ---------- Part 27 textures ----------
const zTex = () => once('zz', () => canvasTex(128, 128, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.font = '900 104px Montserrat, Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = '#2b3a67'; g.strokeText('Z', 64, 68);
  g.fillStyle = '#ffffff'; g.fillText('Z', 64, 68);
}));
// the yawn ring: a soft lavender halo with a bright rim
const ringTex = () => once('ring', () => canvasTex(256, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  const gr = g.createRadialGradient(128, 128, 60, 128, 128, 126);
  gr.addColorStop(0, 'rgba(200,180,255,0)'); gr.addColorStop(0.72, 'rgba(210,190,255,0.25)'); gr.addColorStop(0.9, 'rgba(240,230,255,0.95)'); gr.addColorStop(1, 'rgba(220,200,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}));
const starWallTex = () => once('starwall', () => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#cfe0f8'; g.fillRect(0, 0, w, h);
  const r = rng(17);
  for (let k = 0; k < 40; k++) {
    const x = r() * w, y = r() * h, s = 8 + r() * 14;
    g.fillStyle = ['#ffffff', '#ffe58a', '#f8c8e0'][k % 3]; g.beginPath();
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? s * 0.42 : s; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    g.closePath(); g.fill();
  }
  g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(400, 110, 40, 0, 6.3); g.fill(); g.fillStyle = '#cfe0f8'; g.beginPath(); g.arc(418, 96, 36, 0, 6.3); g.fill();
}, { repeat: [3, 2] }));
const clockTex = (hh, mm, night = false) => once('clock' + hh + ':' + mm + night, () => canvasTex(256, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.fillStyle = night ? '#e8ecff' : '#ffffff'; g.beginPath(); g.arc(128, 128, 120, 0, 6.3); g.fill();
  g.lineWidth = 14; g.strokeStyle = '#2b3a67'; g.stroke();
  g.fillStyle = '#2b3a67'; g.font = '900 34px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [n, a] of [[12, 0], [3, 0.5], [6, 1], [9, 1.5]]) g.fillText(String(n), 128 + Math.sin(a * Math.PI) * 88, 130 - Math.cos(a * Math.PI) * 88);
  const hand = (ang, len, lw) => { g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(ang) * len, 128 - Math.cos(ang) * len); g.stroke(); };
  hand(((hh % 12) + mm / 60) / 12 * Math.PI * 2, 56, 12); g.strokeStyle = '#e0453a'; hand(mm / 60 * Math.PI * 2, 86, 8);
  g.fillStyle = '#e0453a'; g.beginPath(); g.arc(128, 128, 10, 0, 6.3); g.fill();
}));
const onAirTex = (on) => once('onair' + on, () => canvasTex(512, 160, (g, w, h) => {
  g.fillStyle = on ? '#ff2a3a' : '#5a2a30'; g.fillRect(0, 0, w, h);
  g.strokeStyle = on ? '#ffd0d4' : '#3a1a1e'; g.lineWidth = 12; g.strokeRect(8, 8, w - 16, h - 16);
  g.font = '900 100px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (on) { g.shadowColor = '#ffffff'; g.shadowBlur = 24; }
  g.fillStyle = on ? '#ffffff' : '#8a5a60'; g.fillText('ON AIR', w / 2, h / 2 + 6);
}));
const foamTex = () => once('foam', () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#3a3e5a'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    const gr = g.createLinearGradient(x * 64, y * 64, x * 64 + 64, y * 64 + 64);
    if ((x + y) % 2) { gr.addColorStop(0, '#4a4f72'); gr.addColorStop(1, '#2e3250'); } else { gr.addColorStop(0, '#2e3250'); gr.addColorStop(1, '#4a4f72'); }
    g.fillStyle = gr; g.fillRect(x * 64 + 3, y * 64 + 3, 58, 58);
  }
}, { repeat: [5, 3] }));
const showTex = () => once('show', () => canvasTex(1024, 256, (g, w, h) => {
  g.fillStyle = '#2b3a67'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffd34d'; g.font = '900 96px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('THE GOODNIGHT SHOW', w / 2, 100);
  g.fillStyle = '#ffffff'; g.font = '700 56px Montserrat'; g.fillText('🌙  WITH LEO  🌙', w / 2, 196);
}));
const toothTex = () => once('tooth', () => canvasTex(256, 320, (g, w, h) => {
  g.fillStyle = '#e8f8ff'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffffff'; g.strokeStyle = '#2b3a67'; g.lineWidth = 10;
  g.beginPath(); g.moveTo(60, 70); g.quadraticCurveTo(128, 30, 196, 70); g.quadraticCurveTo(220, 150, 180, 250); g.lineTo(150, 170); g.lineTo(106, 170); g.lineTo(76, 250); g.quadraticCurveTo(36, 150, 60, 70); g.fill(); g.stroke();
  g.fillStyle = '#2b3a67'; for (const x of [104, 152]) { g.beginPath(); g.arc(x, 110, 9, 0, 6.3); g.fill(); }
  g.beginPath(); g.arc(128, 128, 22, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
  g.fillStyle = '#2f8fd6'; g.font = '900 34px Montserrat'; g.textAlign = 'center'; g.fillText('BRUSH 2X A DAY!', 128, 296);
}));
const coffeeTex = () => once('coffee', () => canvasTex(512, 256, (g, w, h) => {
  g.fillStyle = '#6a3a1e'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff1d6'; g.font = '900 120px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('COFFEE', w / 2, 104);
  g.font = '700 46px Montserrat'; g.fillStyle = '#ffd34d'; g.fillText('OPEN 24 / 7', w / 2, 208);
}));
const scoreTex = () => once('score', () => canvasTex(512, 256, (g, w, h) => {
  g.fillStyle = '#1a1a22'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#e0453a'; g.font = '900 54px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HOME', 130, 50);
  g.fillStyle = '#2f8fd6'; g.fillText('AWAY', 382, 50);
  g.fillStyle = '#ffd34d'; g.font = '900 130px Montserrat'; g.fillText('0', 130, 160); g.fillText('0', 382, 160);
  g.fillStyle = '#ffffff'; g.font = '900 60px Montserrat'; g.fillText(':', 256, 160);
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
// little stars that burst out of a poof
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
// a big comic word over someone's head: 'ACHOO!' (white, red outline), 'MEW!', 'ROAR!'
function words(scene, cap = 6) {
  const pool = [];
  for (let i = 0; i < cap; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false })); s.renderOrder = 20; s.visible = false; scene.add(s); pool.push(s); }
  let n = 0;
  const STY = { 'WAAAH!': ['#8fd6ff', '#1a4a8a'], 'HONK!': ['#ffd34d', '#7a4a0a'], 'TWEET!': ['#ffffff', '#2f8fd6'], 'BZZZZ': ['#e0e8f0', '#3a4a5a'], 'YAAAWN': ['#e2d4ff', '#5a3aa0'], 'ZZZ...': ['#ffffff', '#2b3a67'], 'SHHH...': ['#ffffff', '#5a3aa0'], 'I D-': ['#ffffff', '#c0306a'], 'SNORE': ['#ffffff', '#2b3a67'] };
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
function bubble(scene) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false })); s.visible = false; scene.add(s);
  const f = (kind, p, size, op = 1) => { const t = bubbleTex(kind); if (s.material.map !== t) { s.material.map = t; s.material.needsUpdate = true; } s.visible = op > 0.01; s.position.set(...p); s.scale.set(size, size, 1); s.material.opacity = clamp(op); };
  f.hide = () => { s.visible = false; };
  return f;
}
// ballistic bits: droplets, cake, noodles, letters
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

// Zzz: little Zs drifting up from a sleeper's head, on a loop
function zzzFx(scene, cap = 90) {
  const pool = [];
  for (let i = 0; i < cap; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: zTex(), transparent: true, depthWrite: false })); s.visible = false; s.renderOrder = 8; scene.add(s); pool.push(s); }
  let n = 0;
  const f = (p, T, t0, { cnt = 3, size = 0.8, rise = 2.4, rate = 0.55, side = 0.9, op = 1, seed = 0 } = {}) => {
    const a = T - t0; if (a < 0) return;
    const fade = clamp(a / 0.4) * op;
    for (let k = 0; k < cnt && n < cap; k++) {
      const u = ((a * rate + k / cnt + seed * 0.37) % 1 + 1) % 1;
      const s = pool[n++]; s.visible = true;
      s.position.set(p[0] + Math.sin(u * 5 + k + seed) * 0.35 + side * u, p[1] + u * rise, p[2]);
      const z = size * (0.45 + u * 0.8); s.scale.set(z, z, 1);
      s.material.rotation = -0.25 + Math.sin(u * 4 + k) * 0.15; s.material.opacity = fade * Math.sin(Math.PI * Math.min(1, u * 1.15));
    }
  };
  f.clear = () => { n = 0; for (const s of pool) s.visible = false; };
  return f;
}
// the yawn ring: a halo that grows out from the yawner (as a sprite that faces the camera, plus a ring on the floor)
function waveFx(scene, cap = 4) {
  const pool = [];
  for (let i = 0; i < cap; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ringTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.visible = false; scene.add(s);
    const fl = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 64), new THREE.MeshBasicMaterial({ color: 0xd8c8ff, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
    fl.rotation.x = -Math.PI / 2; fl.visible = false; scene.add(fl);
    pool.push({ s, fl });
  }
  let n = 0;
  const f = (p, T, t0, { r = 30, dur = 1.4, op = 0.8, floor = 0.08, flat = true, tall = 1 } = {}) => {
    const a = T - t0; if (a < 0 || a > dur || n >= cap) return;
    const u = a / dur, R = r * (1 - (1 - u) ** 2.2), k = pool[n++];
    k.s.visible = true; k.s.position.set(...p); k.s.scale.set(R * 2, R * 2 * tall, 1); k.s.material.opacity = op * (1 - u) ** 1.2;
    if (flat) { k.fl.visible = true; k.fl.position.set(p[0], floor, p[2]); k.fl.scale.setScalar(R); k.fl.material.opacity = op * 0.7 * (1 - u); }
  };
  f.clear = () => { n = 0; for (const k of pool) { k.s.visible = false; k.fl.visible = false; } };
  return f;
}
// the radius the yawn ring has reached, for falling asleep in order
export function waveR(T, t0, r = 30, dur = 1.4) { const a = T - t0; if (a < 0) return -1; const u = Math.min(1, a / dur); return r * (1 - (1 - u) ** 2.2); }


// eyelids: the screen closes like falling asleep (two dark lids drawn just in front of the camera), and Zs over them
function lidsFx(scene) {
  const g = new THREE.Group(); scene.add(g); g.visible = false;
  const lidTex = (top) => canvasTex(512, 512, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.fillStyle = '#140a1c'; c.beginPath();
    if (top) { c.moveTo(0, 0); c.lineTo(w, 0); c.lineTo(w, h * 0.82); c.quadraticCurveTo(w / 2, h * 1.12, 0, h * 0.82); }
    else { c.moveTo(0, h); c.lineTo(w, h); c.lineTo(w, h * 0.18); c.quadraticCurveTo(w / 2, -h * 0.12, 0, h * 0.18); }
    c.closePath(); c.fill();
    if (top) { c.strokeStyle = '#140a1c'; c.lineWidth = 9; c.lineCap = 'round';
      for (let k = 1; k < 12; k++) { const u = k / 12, x = u * w, y = (1 - u) * (1 - u) * h * 0.82 + 2 * u * (1 - u) * h * 1.12 + u * u * h * 0.82; c.beginPath(); c.moveTo(x, y - 4); c.lineTo(x + (u - 0.5) * 40, y + 26); c.stroke(); } }
  });
  const mk = (top) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: lidTex(top), transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); m.renderOrder = 999; g.add(m); return m; };
  const top = mk(true), bot = mk(false);
  const zs = [0, 1, 2].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: zTex(), transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); s.renderOrder = 1000; g.add(s); return s; });
  const f = (C, k, zz = -1) => {
    if (k <= 0.001) { g.visible = false; return; }
    g.visible = true; C.updateMatrixWorld();
    g.position.copy(C.position); g.quaternion.copy(C.quaternion);
    const d = 0.4, h = 2 * d * Math.tan(C.fov * Math.PI / 360), w = h * C.aspect * 1.4, H = h * 1.25;
    top.scale.set(w, H, 1); bot.scale.set(w, H, 1);
    const te = lerp(h * 0.56, -0.16 * H, k), be = lerp(-h * 0.56, 0.16 * H, k);
    top.position.set(0, te + 0.47 * H, -d); bot.position.set(0, be - 0.47 * H, -d);
    zs.forEach((s, i) => {
      const a = zz - i * 0.35; s.visible = zz >= 0 && a > 0;
      if (!s.visible) return;
      const u = (a % 1.6) / 1.6, sz = h * (0.07 + i * 0.03) * (0.6 + u * 0.6);
      s.position.set(h * (0.02 + i * 0.07 + u * 0.05), h * (-0.02 + i * 0.09 + u * 0.06), -d * 0.98); s.scale.set(sz, sz, 1);
      s.material.opacity = Math.min(1, a * 3) * (1 - Math.max(0, u - 0.8) / 0.2); s.material.rotation = -0.2;
    });
  };
  return f;
}
function fxInto(scene, S) {
  S.puff = puffs(scene); S.stars = starsFx(scene); S.word = words(scene); S.burst = K.sparkle(scene, 0xe8d8ff); S.burst2 = K.sparkle(scene, 0xfff1b0);
  S.bub = bubble(scene); S.bulb = sprite(scene, bulbTex()); S.heart = sprite(scene, heartTex());
  S.zzz = zzzFx(scene); S.wave = waveFx(scene); S.lids = lidsFx(scene);
  S.fxClear = () => { S.puff.clear(); S.stars.clear(); S.word.clear(); S.burst([0, 0, 0], 1, 0); S.burst2([0, 0, 0], 1, 0); S.bub.hide(); S.bulb.hide(); S.heart.hide(); S.zzz.clear(); S.wave.clear(); };
}

// ---------- props ----------
function holdIn(c, obj, side = 'R', off = [0, -2.1, 0.25], rot = [0, 0, 0]) {
  const sh = side === 'R' ? c.shR : c.shL;
  obj.position.set(...off); obj.rotation.set(...rot); sh.add(obj); obj.visible = false; return obj;
}
// a to-go coffee cup (a brown sleeve, a white lid); s = size
function cup(s = 1, sleeve = 0x8a5a3a) {
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.42 * s, 0.32 * s, 1.3 * s, 16), mat(0xffffff, { roughness: 0.4 })); g.add(b);
  const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.41 * s, 0.36 * s, 0.6 * s, 16), mat(sleeve, { roughness: 0.8 })); sl.position.y = -0.05 * s; g.add(sl);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.46 * s, 0.46 * s, 0.16 * s, 16), mat(0xf4f4f4, { roughness: 0.4 })); lid.position.y = 0.72 * s; g.add(lid);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.3 * s, 0.4 * s, 0.14 * s, 16), mat(0xf4f4f4)); top.position.y = 0.86 * s; g.add(top);
  return g;
}
function mug(color = 0xffffff) {
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.33, 0.8, 16), mat(color, { roughness: 0.3 })); g.add(b);
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 6, 12), mat(color)); h.position.set(0.38, 0, 0); g.add(h);
  const cf = new THREE.Mesh(new THREE.CircleGeometry(0.31, 16), mat(0x5a3418)); cf.rotation.x = -Math.PI / 2; cf.position.y = 0.36; g.add(cf);
  return g;
}
// the coffee pot (Mom pours it into the cereal)
function coffeePot() {
  const g = new THREE.Group();
  const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.7, 1.3, 16), new THREE.MeshStandardMaterial({ color: 0xd8eef8, roughness: 0.05, transparent: true, opacity: 0.55 })); g.add(gl);
  const cf = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.68, 0.7, 16), mat(0x4a2a12, { roughness: 0.3 })); cf.position.y = -0.3; g.add(cf);
  box(g, 1.2, 0.3, 1.2, 0x1a1a1a, 0, 0.75, 0, { r: 0.1 });
  box(g, 0.2, 0.9, 0.3, 0x1a1a1a, 0.85, 0.1, 0, { r: 0.06 });
  return g;
}
function tray(p, x, y, z, seed = 0) {
  const r = rng(seed), g = new THREE.Group(); g.position.set(x, y, z); p.add(g);
  box(g, 1.9, 0.12, 1.3, [0xe0453a, 0x3ecf8e, 0xff9ac0, 0xf28c28][seed % 4], 0, 0.06, 0, { r: 0.04 });
  box(g, 0.6, 0.3, 0.5, [0xd99a50, 0xffd34d, 0x5dbb4f][Math.floor(r() * 3)], -0.45, 0.25, 0.1, { r: 0.12 });
  const ap = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), mat(0xe0453a)); ap.position.set(0.5, 0.3, -0.25); g.add(ap);
  box(g, 0.3, 0.55, 0.3, 0xffffff, 0.45, 0.38, 0.3, { r: 0.04 });
  return g;
}
// Leo's blanket: hangs from his hand and drags on the floor behind him
function blanket(color = 0xffd34d) {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.95, map: K.carpetTex('#ffd34d') });
  const a = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.9, 0.12), m); a.position.set(0, -0.85, 0); g.add(a);
  const b = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.1, 3.2), m); b.position.set(0, -1.78, -1.55); b.rotation.x = 0.06; g.add(b);
  for (const [x, z] of [[-0.4, -0.8], [0.4, -2.0], [0, -2.8]]) { const st = new THREE.Mesh(new THREE.CircleGeometry(0.22, 5), mat(0x2f8fd6)); st.rotation.x = -Math.PI / 2; st.position.set(x, -1.72, z); g.add(st); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}
function drill() {
  const g = new THREE.Group();
  box(g, 0.22, 1.3, 0.22, 0xf4f4f4, 0, 0, 0, { r: 0.08 });
  box(g, 0.14, 0.5, 0.14, 0xb8c0c8, 0, 0.85, 0.15, { r: 0.04, matOpts: { metalness: 0.6 } }).rotation.x = 0.6;
  return g;
}
function toothbrush() {
  const g = new THREE.Group();
  box(g, 0.12, 0.12, 1.4, 0x3ecf8e, 0, 0, 0, { r: 0.04 });
  box(g, 0.14, 0.22, 0.3, 0xffffff, 0, 0.14, 0.58, { r: 0.04 });
  return g;
}
function headphones() {
  const g = new THREE.Group();
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.1, 8, 24, Math.PI), mat(0x2a2a3a, { roughness: 0.4 })); band.position.y = 0.55; g.add(band);
  for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 18), mat(0xe0453a, { roughness: 0.4 })); c.rotation.z = Math.PI / 2; c.position.set(s * 0.86, 0.45, 0); g.add(c); }
  return g;
}
function frameWith(p, tex, x, y, z, w, h, ry = 0, color = 0x8a5a3a) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g);
  box(g, w + 0.4, h + 0.4, 0.16, color, 0, 0, 0, { r: 0.04 });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 })); m.position.z = 0.09; g.add(m);
  return g;
}
const soccerTex = () => once('ball', () => canvasTex(256, 128, (g, w, h) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a1a1a';
  for (const [x, y] of [[32, 30], [96, 70], [160, 30], [224, 70], [64, 108], [192, 108], [128, 4]]) { g.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283 - 1.57; g.lineTo(x + Math.cos(a) * 17, y + Math.sin(a) * 17); } g.closePath(); g.fill(); }
}));

// ---------- the cast ----------
function cast(scene, S, list) {
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  for (const [k, look] of list) S[k] = mk(k, look);
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.root.rotation.order = 'XYZ'; c.root.scale.setScalar(c.o.scale ?? 1); c.pose(pose); if (face) c.setFace(face); return c; };
  S.hand = (c, side = 'R', off = 2.05) => { c.root.updateMatrixWorld(true); const v = (side === 'R' ? c.shR : c.shL).localToWorld(V0.set(0, -off, 0)); return [v.x, v.y, v.z]; };
  S.headTop = (c, up = 1.6) => { c.root.updateMatrixWorld(true); const v = c.head.localToWorld(V0.set(0, up, 0)); return [v.x, v.y, v.z]; };
  S.headAt = (c) => { c.root.updateMatrixWorld(true); const v = c.head.localToWorld(V0.set(0, 0.6, 0)); return [v.x, v.y, v.z]; };
  S.mouth = (c) => { c.root.updateMatrixWorld(true); const v = c.head.localToWorld(V0.set(0, 0.35, 0.8)); return [v.x, v.y, v.z]; };
  S.props = [];
  S.hold = (c, obj, side, off, rot) => { const o = holdIn(c, obj, side, off, rot); S.props.push(o); return o; };
  S.onHead = (c, obj, off = [0, 0, 0]) => { c.head.add(obj); obj.position.set(...off); obj.visible = false; S.props.push(obj); return obj; };
  S.pets = [];
  S.pet = (p) => { scene.add(p.root); p.root.visible = false; S.pets.push(p); return p; };
  S.hideCast = () => {
    for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.scale.setScalar(c.o.scale ?? 1); c.root.rotation.set(0, 0, 0); }
    for (const p of S.props) p.visible = false;
    for (const p of S.pets) { p.root.visible = false; p.root.rotation.set(0, 0, 0); p.root.scale.setScalar(p.o.scale); p.setFace('neutral'); }
  };
  // Leo's blanket (only in his pajamas) and his headphones
  if (S.leoPJ) S.blanket = S.hold(S.leoPJ, blanket(), 'L', [0, -1.95, 0.1]);
  if (S.leo) S.phones = S.onHead(S.leo, headphones(), [0, 0.6, 0]);
}

// ======================= THE TOWN =======================
function bigTree(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const bark = mat(0x7a5236, { roughness: 0.95, flatShading: true });
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.6, 15, 8), bark); tr.position.y = 7.5; tr.castShadow = true; g.add(tr);
  const r = rng(12), greens = [0x4fae45, 0x5dbb4f, 0x3f9e3c, 0x6cc04a];
  for (let k = 0; k < 14; k++) {
    const a = r() * 6.3, d = k < 2 ? 0 : 1.5 + r() * 2.8;
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), mat(greens[k % 4], { roughness: 0.9, flatShading: true }));
    const rad = 3.0 + r() * 1.6; m.position.set(Math.cos(a) * d, 16.2 + r() * 3.6 - d * 0.2, Math.sin(a) * d + 1.6); m.scale.set(rad, rad * 0.85, rad);
    m.castShadow = true; m.receiveShadow = true; g.add(m);
  }
  return g;
}
function waterTower(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const steel = mat(0xc0c8d0, { roughness: 0.5, metalness: 0.3 });
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const L = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 25, 8), steel); L.position.set(sx * 5.2, 12.5, sz * 5.2); L.rotation.set(sz * 0.04, 0, -sx * 0.04); L.castShadow = true; g.add(L);
  }
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(8, 8, 9, 36), mat(0x7fc6f0, { roughness: 0.45, metalness: 0.15 })); tank.position.y = 29.5; tank.castShadow = true; g.add(tank);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(8.04, 8.04, 3.4, 36, 1, true, -0.75, 1.5), new THREE.MeshStandardMaterial({ map: K.signTex('TOWN', { w: 512, h: 160, bg: '#7fc6f0', fg: '#ffffff', stroke: '#2b5a8a' }), roughness: 0.5 }));
  band.position.y = 30; g.add(band);
  const rf = new THREE.Mesh(new THREE.ConeGeometry(8.7, 4.4, 36), mat(0x2f6fb0, { roughness: 0.5 })); rf.position.y = 36.2; rf.castShadow = true; g.add(rf);
  return g;
}
function busStop(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  box(g, 9, 0.3, 4, 0x2f8fd6, 0, 7.6, 0.6, { r: 0.08 });
  for (const sx of [-4.2, 4.2]) box(g, 0.25, 7.6, 0.25, 0x6a7a8a, sx, 3.8, 2.3, { r: 0.04 });
  box(g, 8.6, 5.4, 0.12, 0xbfe6ff, 0, 4.4, 2.4, { r: 0.02, matOpts: { transparent: true, opacity: 0.35, roughness: 0.1 } });
  K.bench(g, 0, 1.3, Math.PI, 0x9a6a43);
  return g;
}
function townHall(p) {
  const [x, z] = HALL;
  K.shop(p, { x, z, W: 36, H: 20, D: 18, wall: 0xf4f0e6, trim: 0xffffff, awning: null, sign: 'TOWN HALL', signBg: '#2b3a67', signFg: '#ffd34d' });
  for (const cx of [-14, -7, 7, 14]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.9, 15, 14), mat(0xffffff, { roughness: 0.5 })); c.position.set(x + cx, 7.5, z + 1.2); c.castShadow = true; p.add(c); }
  K.bunting(p, [x - 18, 15, z + 1.4], [x + 18, 15, z + 1.4], { n: 22, sag: 2.6 });
}
function wedding(p, S) {
  const [x, z] = WED;
  const lawn = new THREE.Mesh(new THREE.CircleGeometry(21, 40), mat(0x7fd06a, { roughness: 1 })); lawn.rotation.x = -Math.PI / 2; lawn.position.set(x, 0.04, z); lawn.receiveShadow = true; p.add(lawn);
  const a = new THREE.Group(); a.position.set(x, 0, z + 2.6); p.add(a);
  for (const s of [-1, 1]) box(a, 0.6, 8, 0.6, 0xffffff, s * 4.2, 4, 0, { r: 0.1 });
  const top = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.34, 10, 30, Math.PI), mat(0xffffff)); top.position.y = 8; a.add(top);
  for (let k = 0; k < 9; k++) { const t = (k / 8) * Math.PI; const b = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), mat([0xff9cc0, 0xffffff, 0xffd0e0][k % 3], { roughness: 0.3 })); b.position.set(Math.cos(t) * 4.2, 8 + Math.sin(t) * 4.2, 0.3); a.add(b); }
  // an aisle runner and white chairs for the guests (in rows, facing the arch)
  box(p, 3, 0.06, 16, 0xffffff, x, 0.08, z - 9, { r: 0.02, cast: false });
  for (let k = 0; k < 8; k++) for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), mat([0xff9cc0, 0xffffff][k % 2])); f.position.set(x + s * 1.7, 0.3, z - 2 - k * 2); p.add(f); }
  for (const row of [0, 1]) for (const col of [-3, -2, -1, 1, 2, 3]) K.chair(p, x + col * 2.8, z - 9 - row * 3.4, 0, 0xffffff);
  const [tx, tz] = CAKE;
  K.table(p, tx, tz, { W: 4.4, D: 3.2, H: 3.4, color: 0xffffff, cloth: 0xffffff });
  const cake = new THREE.Group(); cake.position.set(tx, CAKE_TOP, tz); p.add(cake);
  let y = 0;
  for (const [r, h] of [[1.5, 1.2], [1.1, 1.0], [0.75, 0.9]]) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24), mat(0xfffaf2, { roughness: 0.5 })); t.position.y = y + h / 2; t.castShadow = true; cake.add(t);
    const rb = new THREE.Mesh(new THREE.TorusGeometry(r, 0.08, 6, 24), mat(0xff9cc0)); rb.rotation.x = Math.PI / 2; rb.position.y = y + 0.12; cake.add(rb);
    y += h;
  }
}
function school(p) {
  const [x, z] = SCHOOL;
  K.shop(p, { x, z, W: 40, H: 18, D: 22, wall: 0xf2b07a, trim: 0xffffff, awning: [0x2f8fd6, 0xffffff], sign: 'SCHOOL', signBg: '#2f8fd6', signFg: '#ffffff' });
  K.flowerBed(p, x - 12, z + 1.5, 8, 1.4, [0x4fae45]);
  K.bench(p, x + 14, z + 3, Math.PI, 0x2f8fd6);
}
// the soccer field: striped grass, white lines, two goals, bleachers on the north side, a scoreboard
function field(p, S) {
  const [cx, cz] = FIELD, W = 64, D = 36;
  for (let k = 0; k < 8; k++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(W / 8, D), mat(k % 2 ? 0x5cc24c : 0x4fb440, { roughness: 1 })); s.rotation.x = -Math.PI / 2; s.position.set(cx - W / 2 + W / 16 + k * W / 8, 0.05, cz); s.receiveShadow = true; p.add(s); }
  const line = (w, d, x, z) => box(p, w, 0.04, d, 0xffffff, x, 0.08, z, { r: 0, cast: false });
  line(W, 0.3, cx, cz - D / 2); line(W, 0.3, cx, cz + D / 2); line(0.3, D, cx - W / 2, cz); line(0.3, D, cx + W / 2, cz); line(0.3, D, cx, cz);
  const ring = new THREE.Mesh(new THREE.RingGeometry(5.6, 5.9, 48), mat(0xffffff)); ring.rotation.x = -Math.PI / 2; ring.position.set(cx, 0.09, cz); p.add(ring);
  for (const s of [-1, 1]) { line(0.3, 14, cx + s * (W / 2 - 7), cz); line(7, 0.3, cx + s * (W / 2 - 3.5), cz - 7); line(7, 0.3, cx + s * (W / 2 - 3.5), cz + 7); }
  // goals: white posts, a crossbar, a net (a see-through grid)
  const netTex = canvasTex(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 3; for (let k = 0; k <= 8; k++) { g.beginPath(); g.moveTo(k * 16, 0); g.lineTo(k * 16, h); g.stroke(); g.beginPath(); g.moveTo(0, k * 16); g.lineTo(w, k * 16); g.stroke(); } }, { repeat: [4, 2] });
  for (const s of [-1, 1]) {
    const gx = cx + s * W / 2;
    for (const dz of [-4, 4]) box(p, 0.4, 5.2, 0.4, 0xffffff, gx, 2.6, cz + dz, { r: 0.08 });
    box(p, 0.4, 0.4, 8.4, 0xffffff, gx, 5.2, cz, { r: 0.08 });
    const nm = new THREE.MeshBasicMaterial({ map: netTex, transparent: true, side: THREE.DoubleSide, depthWrite: false });
    const back = new THREE.Mesh(new THREE.PlaneGeometry(8, 5.2), nm); back.position.set(gx + s * 2.6, 2.6, cz); back.rotation.y = Math.PI / 2; p.add(back);
    for (const dz of [-4, 4]) { const sd = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 5.2), nm); sd.position.set(gx + s * 1.3, 2.6, cz + dz); p.add(sd); }
    const tp = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 8), nm); tp.rotation.x = Math.PI / 2; tp.position.set(gx + s * 1.3, 5.2, cz); p.add(tp);
  }
  // bleachers (north side, facing the field): four steps
  const bz = cz - D / 2 - 3;
  for (let k = 0; k < 4; k++) { box(p, 30, 0.4, 2.2, 0xdfe3ea, cx, 0.9 + k * 1.2, bz - k * 2.2, { r: 0.05 }); box(p, 30, 0.9 + k * 1.2, 0.2, 0x8a929a, cx, (0.9 + k * 1.2) / 2, bz - k * 2.2 + 1.0, { r: 0.02 }); }
  for (const s of [-1, 1]) box(p, 0.3, 5.6, 9, 0x8a929a, cx + s * 15, 2.8, bz - 3.3, { r: 0.04 });
  S.BLEACH = (k) => [bz - k * 2.2, 0.9 + k * 1.2 + 0.2];   // [z, top] of step k
  // the scoreboard (0 : 0)
  for (const s of [-1, 1]) box(p, 0.5, 12, 0.5, 0x3a3a44, cx + W / 2 + 8 + s * 4, 6, cz - 6, { r: 0.05 });
  box(p, 10.6, 6, 0.6, 0x1a1a22, cx + W / 2 + 8, 13.5, cz - 6, { r: 0.08 });
  const sb = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 4.8), new THREE.MeshBasicMaterial({ map: scoreTex(), toneMapped: false })); sb.position.set(cx + W / 2 + 8, 13.5, cz - 5.68); p.add(sb);
  // the ball
  S.ball = new THREE.Mesh(new THREE.SphereGeometry(0.75, 20, 14), new THREE.MeshStandardMaterial({ map: soccerTex(), roughness: 0.5 })); S.ball.castShadow = true; p.add(S.ball);
  S.ball.position.set(cx, 0.75, cz);
}
// the coffee shop (where the diner was): a big cup on the roof
function coffeeShop(p) {
  const [x, z] = COFFEE;
  K.shop(p, { x, z, W: 20, H: 15, D: 14, wall: 0xf2dcc0, sign: 'COFFEE', signBg: '#6a3a1e', signFg: '#fff1d6', awning: [0x6a3a1e, 0xfff1d6] });
  const c = cup(5.2, 0x6a3a1e); c.position.set(x + 5, 15 + 3.4, z - 7); p.add(c);
  for (let k = 0; k < 3; k++) { const st = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.22, 8, 16, Math.PI), mat(0xffffff, { transparent: true, opacity: 0.7 })); st.position.set(x + 4.4 + k * 0.6, 23.6 + k * 1.6, z - 7); st.rotation.z = k * 0.8; p.add(st); }
  K.signBoard(p, 'OPEN 24/7', x - 6, 3.2, z + 1.6, 5, 1.4, { bg: '#ffd34d', fg: '#6a3a1e' });
}
function streetAndTown(p, S) {
  K.roadX(p, -400, 400, 0, { w: 14, walk: 5 });
  for (const [x, sd, rf, dr, seed] of [[-78, 0xffc8d8, 0xb5473a, 0x8e44ad, 8], [-52, 0xa8d8f0, 0x3a5a8a, 0xffd34d, 13], [6, 0xc8f0d0, 0x3a7a5a, 0xe0453a, 24], [40, 0xfff1c4, 0xb5473a, 0x2f8fd6, 3], [-200, 0xe8d8f8, 0x6a4a9a, 0xffd34d, 21]])
    K.cottage(p, { x, z: -22, siding: sd, roof: rf, door: dr, shutter: 0xffffff, seed, porch: true });
  coffeeShop(p);
  K.shop(p, { x: -116, z: -14, W: 18, H: 14, D: 14, wall: 0xd8f0e8, sign: 'BAKERY', signBg: '#8e44ad', awning: [0xff9cc0, 0xffffff] });
  K.mailbox(p, MAILBOX[0], MAILBOX[1], 0, 0x2f5d8a);
  for (const [x, sd, rf, dr, seed] of [[-10, 0xfff1c4, 0x3a7a5a, 0xe0453a, 31], [16, 0xffd0e0, 0x8e44ad, 0xffffff, 5]])
    K.cottage(p, { x, z: 30, ry: Math.PI, siding: sd, roof: rf, door: dr, shutter: 0xffffff, seed, porch: true });
  bigTree(p, TREE[0], TREE[1]);
  busStop(p, BUS[0], BUS[1]);
  waterTower(p, WTOWER[0], WTOWER[1]);
  townHall(p); wedding(p, S); school(p); field(p, S);
  for (const [x, s, k] of [[-40, 1.0, 2], [26, 1.0, 3], [92, 1.1, 1], [-84, 1.0, 4], [-170, 1.2, 1], [130, 1.0, 2]]) K.leafyTree(p, x, -13.2, s, k);
  for (const [x, s] of [[-36, 1.0], [70, 1.1], [130, 1.0], [-130, 1.1], [-178, 1.0]]) K.leafyTree(p, x, 14.0, s, 4);
  for (const x of [-140, -90, -60, -34, 12, 54, 92, 140]) K.lampPost(p, x, -8.8);
  for (const x of [-120, -80, -26, 58, 84, 124]) K.lampPost(p, x, 8.8);
  K.car(p, 140, -3.6, Math.PI / 2, 0xffd34d); K.car(p, -170, 3.6, -Math.PI / 2, 0xe0453a); K.car(p, 100, -3.6, Math.PI / 2, 0x2f8fd6);
}
export function makeTown() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { shadow: 60 }));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ map: K.grassTex(), roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  K.mountains(scene, { r0: 1000, r1: 1250, n: 30 });
  streetAndTown(scene, S);
  const fr = rng(31);
  for (let k = 0; k < 220; k++) { const x = (fr() - 0.5) * 900, z = (fr() - 0.5) * 900; if (z > -90 && z < 112 && x > -230 && x < 200) continue; K.leafyTree(scene, x, z, 0.9 + fr() * 0.7, Math.floor(fr() * 9)); }
  // the yellow bus, with people inside
  S.bus = makeBus(scene); S.bus.g.position.set(BUSG[0], 0, BUSG[1]); S.bus.setFog(0);
  for (const c of [S.bus.driver, S.bus.lily, ...S.bus.kids]) c.root.visible = false;
  S.bus.inLight.intensity = 14;
  cast(scene, S, [['biz', BIZ], ['jog', JOG], ['granny', GRANNY], ['driver', DRIVER], ...RIDERS.map((o, i) => ['r' + i, o]),
    ['bride', BRIDE], ['groom', GROOM], ['priest', PRIEST], ['uncle', UNCLE], ['barista', BARISTA],
    ['leo', LEO], ['ref', REF], ...PLAYERS.map((o, i) => ['pl' + i, o]), ...RIDERS.slice(2, 6).map((o, i) => ['g' + i, o])]);
  S.riders = RIDERS.map((_, i) => S['r' + i]);
  S.players = PLAYERS.map((_, i) => S['pl' + i]);
  for (const c of [S.driver, ...S.riders]) S.bus.g.add(c.root);    // they ride in the bus (bus-local coordinates)
  fxInto(scene, S);
  S.veil = box(S.bride.head, 1.6, 2.4, 0.1, 0xffffff, 0, 0.6, -0.75, { r: 0.04, matOpts: { transparent: true, opacity: 0.6 } });
  S.props.push(S.veil);
  S.bouquet = S.hold(S.bride, (() => { const g = new THREE.Group(); for (let k = 0; k < 7; k++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), mat([0xff9cc0, 0xffffff, 0xffd34d][k % 3])); f.position.set(Math.cos(k) * 0.3, 0.2 + (k % 2) * 0.15, Math.sin(k) * 0.3); g.add(f); } box(g, 0.2, 0.8, 0.2, 0x4fae45, 0, -0.3, 0, { r: 0.05 }); return g; })(), 'R', [0, -2.1, 0.4]);
  // coffee: everyone's cup; the jogger has three
  S.bizCup = S.hold(S.biz, cup(1.0), 'R', [0, -2.25, 0.35]);
  S.grannyCup = S.hold(S.granny, cup(0.9, 0xe0453a), 'R', [0, -2.25, 0.35]);
  S.jogCups = [S.hold(S.jog, cup(0.9), 'R', [0, -2.25, 0.35]), S.hold(S.jog, cup(0.9, 0x2f8fd6), 'L', [0, -2.25, 0.35]), S.hold(S.jog, cup(0.9, 0x3ecf8e), 'R', [0, -1.25, 0.6])];
  S.giant = S.hold(S.uncle, cup(2.4, 0xe0453a), 'R', [0, -2.6, 0.7]);
  S.whistle = S.hold(S.ref, (() => { const g = new THREE.Group(); box(g, 0.3, 0.2, 0.4, 0xc0c4ca, 0, 0, 0, { r: 0.08, matOpts: { metalness: 0.7 } }); return g; })(), 'R', [0, -2.1, 0.3]);
  // the crowds: walkers on the street; the coffee line; the fans on the bleachers
  S.fol = new Crowd(scene, Array.from({ length: 40 }, () => ({ x: 0, z: 0 })), { seed: 12, faces: ['neutral', 'smile', 'happy', 'sleep', 'sleepyYawn', 'shock'] });
  const fans = []; for (let k = 0; k < 4; k++) for (let j = 0; j < 9; j++) { const [z, y] = S.BLEACH(k); fans.push({ x: FIELD[0] - 13 + j * 3.2 + (k % 2) * 1.2, z: z + 0.2, y }); }
  S.fans = new Crowd(scene, fans, { seed: 21, faces: ['happy', 'smile', 'sleep', 'shock'] });
  S.crowds = [S.fol, S.fans];
  S.light = (x, z, k = 1, y = 0) => { S.sunAt(x, z, k); S.sun.position.y += y; S.sun.target.position.y = y; };
  S.reset = () => {
    S.hideCast(); S.fxClear();
    for (const cw of S.crowds) cw.visible = false;
    S.bus.g.position.set(BUSG[0], 0, BUSG[1]); S.bus.g.rotation.set(0, 0, 0);
    S.ball.position.set(FIELD[0], 0.75, FIELD[1]);
  };
  S.reset();
  return S;
}


// ======================= HOME (kitchen, Rosie's nursery, the classroom, the dentist, the cafeteria, the radio booth) =======================
// a closed room; win = [x, y, w, h] cuts a window in the back wall; door = [z, w, h] cuts a doorway in the right (+x) wall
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
function kitchen(scene, S) {
  const [cx, cz] = KIT, W = 36, D = 32, H = 15;
  const R = room4(scene, cx, cz, { W, D, H, wall: 0xfff1d6, floor: 'tile', floorColor: 0xfff8ee, win: [-6, 8.4, 8, 6] });
  S.kitchenRoom = R;
  const g = R.g, bz = R.bz;
  box(g, 26, 3.3, 3.1, 0x7fc6c0, -4, 1.65, bz + 1.85, { r: 0.08 });
  box(g, 26.4, 0.3, 3.5, 0xf4f4f0, -4, 3.45, bz + 1.95, { r: 0.05 });
  for (let x = -16; x <= 8; x += 3.2) box(g, 0.12, 0.6, 0.12, 0xd8d8d8, x, 2.6, bz + 3.45, { r: 0.03 });
  box(g, 7, 3.8, 1.6, 0x7fc6c0, -14, 10.4, bz + 1.1, { r: 0.08 }); box(g, 7, 3.8, 1.6, 0x7fc6c0, 3.8, 10.4, bz + 1.1, { r: 0.08 });
  box(g, 3.4, 0.2, 2.0, 0xb8c0c8, -6, 3.55, bz + 1.9, { r: 0.05, matOpts: { metalness: 0.5, roughness: 0.25 } });
  box(g, 4.6, 8.4, 3.6, 0xf6f6f6, 13.4, 4.2, bz + 2.0, { r: 0.2 }); box(g, 0.2, 2.6, 0.25, 0xc8ccd2, 11.4, 5.4, bz + 3.85, { r: 0.06 });
  box(g, 4.62, 0.08, 3.62, 0xd8d8d8, 13.4, 5.8, bz + 2.0, { r: 0.02 });
  // the coffee machine on the counter (with its pot) and a stack of empty cups
  box(g, 2.4, 3.2, 2.0, 0x2a2a30, 4, 5.2, bz + 1.9, { r: 0.12 });
  box(g, 2.0, 0.3, 1.6, 0x1a1a1a, 4, 3.75, bz + 2.1, { r: 0.05 });
  const lightOn = box(g, 0.25, 0.25, 0.1, 0xff3a3a, 4.8, 6.2, bz + 2.95, { r: 0.05, matOpts: { emissive: 0xff2a2a, emissiveIntensity: 1.6 } }); void lightOn;
  S.pot = coffeePot(); S.pot.position.set(cx + 4, 4.55, cz + bz + 2.2); scene.add(S.pot);
  for (let k = 0; k < 6; k++) { const m = mug([0xffffff, 0xff9cc0, 0x7fc6f0][k % 3]); m.position.set(cx - 12 + (k % 3) * 1.0, 4.0 + Math.floor(k / 3) * 0.8, cz + bz + 2.4); scene.add(m); }
  // the table, four chairs, cereal bowls, a cereal box
  const [tx, tz] = TABLE;
  K.table(scene, tx, tz, { W: 10, D: 6, H: 3.4, color: 0x9a6a43, cloth: 0xffffff });
  S.chairs = [];
  for (const [x, z, ry] of [[-2.4, -4.0, 0], [2.4, -4.0, 0], [-6.6, 0, Math.PI / 2], [6.6, 0, -Math.PI / 2]]) S.chairs.push(K.chair(scene, tx + x, tz + z, ry, 0xc0703a));
  const bowl = (x, z, milk = 0xfff8ee) => { const b = new THREE.Group(); b.position.set(x, TOP, z); scene.add(b);
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.6, 0.6, 20, 1, true), mat(0x7fc6f0, { side: THREE.DoubleSide })); w.position.y = 0.3; b.add(w);
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.85, 20), mat(milk)); m.rotation.x = -Math.PI / 2; m.position.y = 0.48; b.add(m);
    const r = rng(Math.round(x * 10)); for (let k = 0; k < 9; k++) { const o = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.05, 5, 10), mat([0xffd34d, 0xff6f91, 0x3ecf8e][k % 3])); o.rotation.x = -Math.PI / 2; o.position.set((r() - 0.5) * 1.1, 0.52, (r() - 0.5) * 1.1); b.add(o); }
    return { b, m }; };
  S.bowls = [bowl(tx - 2.4, tz - 1.6), bowl(tx + 2.4, tz - 1.6)];
  S.momBowl = bowl(tx + 3.4, tz + 1.0);
  S.stream = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1, 8), mat(0x4a2a12, { roughness: 0.2 })); S.stream.visible = false; scene.add(S.stream);
  S.pourAt = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); S.stream.visible = true; S.stream.scale.set(1, d, 1); S.stream.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); S.stream.lookAt(b[0], b[1], b[2]); S.stream.rotateX(Math.PI / 2); };
  S.coffeeCereal = (k) => { S.momBowl.m.material.color.setHex(k > 0.5 ? 0x5a3418 : 0xfff8ee); };
  const cb = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.4, 0.6), new THREE.MeshStandardMaterial({ map: K.signTex('O\'S', { w: 256, h: 384, bg: '#ffd34d', fg: '#e0453a' }) })); cb.position.set(tx, TOP + 1.2, tz - 1.9); scene.add(cb);
  K.frame(g, 10, 10.5, bz + 0.4, 4.0, 2.8, 0x8a5a3a, '#ff9cc0');
  K.rug(scene, tx, tz, 16, 10, 0x5fb8e8);
  S.kitLamp = new THREE.PointLight(0xffd8a0, 0, 26, 1.5); S.kitLamp.position.set(tx, 12, tz); scene.add(S.kitLamp);
  const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.8, 1.4, 18, 1, true), new THREE.MeshStandardMaterial({ color: 0xffe0a0, emissive: 0xffc070, emissiveIntensity: 0.6, side: THREE.DoubleSide })); lampShade.position.set(tx, 12.4, tz); scene.add(lampShade);
  box(scene, 0.08, 2.0, 0.08, 0x3a3a3a, tx, 14, tz, { r: 0.02 });
  // the calendar of sleepless nights (30 red Xs)
  S.cal = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 3.5), new THREE.MeshStandardMaterial({ map: calTex(), roughness: 0.8 })); S.cal.position.set(cx + 17.6, 7.6, cz - 6); S.cal.rotation.y = -Math.PI / 2; scene.add(S.cal);
}
// Rosie's nursery: star wallpaper, the crib with a mobile, a rocking chair, a moon night-light, the door (right wall) to the hallway
function nursery(scene, S) {
  const [cx, cz] = NURS, W = 30, D = 24, H = 14;
  const wm = new THREE.MeshStandardMaterial({ map: starWallTex(), roughness: 0.9 });
  const R = room4(scene, cx, cz, { W, D, H, wallMat: wm, floor: '#c8b0f0', win: [-8, 8.2, 6.5, 5.2], door: [NDOOR[1] - cz, 5.2, 9.4], sky: 'night' });
  S.nursRoom = R;
  const bz = R.bz;
  // the hallway beyond the door: a dim corridor, a runner, a picture
  const hall = new THREE.Group(); hall.position.set(cx + W / 2 + 6, 0, cz + 6); scene.add(hall);
  box(hall, 12, 0.4, 14, 0x8a6a4a, 0, -0.2, 0, { r: 0, matOpts: { map: K.woodTex() } });
  box(hall, 12, 14, 0.6, 0xe8d8b8, 0, 7, -7, { r: 0 }); box(hall, 12, 14, 0.6, 0xe8d8b8, 0, 7, 7, { r: 0 }); box(hall, 0.6, 14, 14, 0xe8d8b8, 6, 7, 0, { r: 0 });
  box(hall, 12, 0.6, 14, 0xfbfbf8, 0, 14.3, 0, { r: 0 });
  box(hall, 3, 0.06, 12, 0xb5473a, 0, 0.04, 0, { r: 0.02, cast: false });
  K.frame(hall, 5.6, 8, -2, 3, 2.4, 0x8a5a3a, '#ffd34d');
  S.hallLamp = new THREE.PointLight(0xffc880, 10, 18, 1.4); S.hallLamp.position.set(cx + W / 2 + 6, 11, cz + 6); scene.add(S.hallLamp);
  // the crib: a white frame, bars, a mattress, a pink blanket, a teddy
  const [kx, kz] = CRIB;
  const cg = new THREE.Group(); cg.position.set(kx, 0, kz); scene.add(cg); S.crib = cg;
  const Wc = 7.2, Dc = 4.4;
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(cg, 0.4, 4.7, 0.4, 0xffffff, x * Wc / 2, 2.35, z * Dc / 2, { r: 0.08 });
  box(cg, Wc, 0.6, Dc, 0xffffff, 0, 1.6, 0, { r: 0.08 });
  box(cg, Wc - 0.4, 0.5, Dc - 0.4, 0xfff6fa, 0, CRIB_TOP - 0.25, 0, { r: 0.15 });
  for (const z of [-1, 1]) { box(cg, Wc, 0.3, 0.3, 0xffffff, 0, 4.2, z * Dc / 2, { r: 0.06 }); for (let k = 1; k < 12; k++) box(cg, 0.16, 2.2, 0.16, 0xffffff, -Wc / 2 + k * Wc / 12, 3.1, z * Dc / 2, { r: 0.04 }); }
  for (const x of [-1, 1]) { box(cg, 0.3, 0.3, Dc, 0xffffff, x * Wc / 2, 4.2, 0, { r: 0.06 }); for (let k = 1; k < 7; k++) box(cg, 0.16, 2.2, 0.16, 0xffffff, x * Wc / 2, 3.1, -Dc / 2 + k * Dc / 7, { r: 0.04 }); }
  box(scene, 2.6, 1.0, 1.9, 0xffd34d, kx + 0.6, 0.5, kz + Dc / 2 + 1.5, { r: 0.12 });   // Leo's step stool
  S.STOOL = [kx + 0.6, kz + Dc / 2 + 1.5, 1.0];
  S.cribBlanket = box(cg, 3.2, 0.25, 2.6, 0xff9cc0, 0.9, CRIB_TOP + 0.35, 0.2, { r: 0.1 });
  const teddy = new Pet({ kind: 'dog', fur: 0xc98a4a, belly: 0xf6dca0, ear: 0x9a6a3a, collar: 0xff5c8a, tag: null, scale: 0.22 }); teddy.at(kx - 2.8, CRIB_TOP, kz - 1.0, 0.6).pose({ sit: true }).setFace('happy'); scene.add(teddy.root);
  // the mobile: a little arm over the crib, with stars and a moon that turn
  box(scene, 0.15, 4.2, 0.15, 0xffffff, kx - Wc / 2 + 0.2, 6.3, kz - 1.0, { r: 0.04 });
  box(scene, 2.6, 0.15, 0.15, 0xffffff, kx - Wc / 2 + 1.4, 8.4, kz - 1.0, { r: 0.04 });
  S.mobile = new THREE.Group(); S.mobile.position.set(kx - 1.0, 8.3, kz - 1.0); scene.add(S.mobile);
  for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; const s = new THREE.Group(); s.position.set(Math.cos(a) * 1.3, 0, Math.sin(a) * 1.3); S.mobile.add(s);
    box(s, 0.03, 1.1, 0.03, 0xdddddd, 0, -0.55, 0, { r: 0, cast: false });
    const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), mat([0xffd34d, 0xff9cc0, 0x8fd6ff, 0xffffff, 0xb68cf0][k], { flatShading: true })); st.position.y = -1.2; s.add(st); }
  box(S.mobile, 2.8, 0.08, 0.08, 0xdddddd, 0, 0, 0, { r: 0 }); box(S.mobile, 0.08, 0.08, 2.8, 0xdddddd, 0, 0, 0, { r: 0 });
  // the rocking chair (Mom's), facing the crib, to its right
  const rc = new THREE.Group(); rc.position.set(ROCK[0], 0, ROCK[1]); rc.rotation.y = ROCK[2]; scene.add(rc); S.rocker = rc;
  const wood = 0xf0e6d8;
  box(rc, 3.4, 0.4, 3.2, wood, 0, 2.4, 0, { r: 0.1 }); box(rc, 3.4, 4.6, 0.4, wood, 0, 4.6, -1.5, { r: 0.1 }).rotation.x = -0.15;
  for (const s of [-1, 1]) { box(rc, 0.3, 1.4, 2.8, wood, s * 1.6, 3.3, 0, { r: 0.08 }); for (const z of [-1.2, 1.2]) box(rc, 0.3, 2.2, 0.3, wood, s * 1.5, 1.2, z, { r: 0.06 });
    const rk = new THREE.Mesh(new THREE.TorusGeometry(5, 0.16, 6, 20, 0.8), mat(wood)); rk.rotation.set(0, Math.PI / 2, Math.PI * 1.5 - 0.4); rk.position.set(s * 1.5, 5.1, 0); rc.add(rk); }
  box(rc, 3.0, 0.5, 2.8, 0xb68cf0, 0, 2.8, 0.1, { r: 0.2 });
  S.ROCK_SEAT = 3.05;
  // the moon night-light on the dresser, a toy box, blocks, a rug
  box(scene, 6, 4.2, 2.6, 0xffffff, cx + 9.5, 2.1, cz + bz + 1.8, { r: 0.1 }); for (const y of [1.4, 3.0]) box(scene, 1.0, 0.25, 0.2, 0xffd34d, cx + 9.5, y, cz + bz + 3.15, { r: 0.05 });
  S.nightLight = new THREE.Mesh(new THREE.SphereGeometry(0.9, 18, 12, 0, Math.PI * 2, 0, Math.PI), new THREE.MeshStandardMaterial({ color: 0xfff1b0, emissive: 0xffd870, emissiveIntensity: 1.2 })); S.nightLight.position.set(cx + 8.4, 4.6, cz + bz + 1.8); scene.add(S.nightLight);
  S.nlLight = new THREE.PointLight(0xffd090, 14, 20, 1.4); S.nlLight.position.set(cx + 8.4, 6.2, cz + bz + 3.6); scene.add(S.nlLight);
  for (const [x, z, c, l] of [[cx + 4, cz + 6, 0xe0453a, 'A'], [cx + 5.4, cz + 6.6, 0x2f8fd6, 'B'], [cx + 4.7, cz + 6.2, 0x3ecf8e, 'C']]) { const b = box(scene, 1.0, 1.0, 1.0, c, x, 0.5 + (l === 'C' ? 1.0 : 0), z, { r: 0.08 }); b.rotation.y = x; }
  K.rug(scene, cx, cz + 2, 12, 8, 0xffffff);
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.4), new THREE.MeshStandardMaterial({ map: nameTag('ROSIE', '#ff9cc0', '#ffffff') })); pic.position.set(kx, 10.8, cz + bz + 0.35); scene.add(pic);
  S.nClock = new THREE.Mesh(new THREE.CircleGeometry(1.1, 30), new THREE.MeshStandardMaterial({ map: clockTex(10, 0, true) })); S.nClock.position.set(cx + 2.5, 10.6, cz + bz + 0.36); scene.add(S.nClock);
  box(scene, 2.5, 2.5, 0.2, 0xffffff, cx + 2.5, 10.6, cz + bz + 0.28, { r: 0.6 });
  S.setNClock = (hh, mm) => { mm = Math.floor(mm / 15) * 15; const t = clockTex(hh, mm, true); if (S.nClock.material.map !== t) { S.nClock.material.map = t; S.nClock.material.needsUpdate = true; } };
  S.momBlanket = box(scene, 3.6, 0.5, 3.4, 0xffd34d, 0, 0, 0, { r: 0.2, matOpts: { map: K.carpetTex('#ffd34d') } }); S.momBlanket.visible = false;
  { const bed = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.5, 8, 20), mat(0x8e44ad, { roughness: 0.9 })); bed.rotation.x = -Math.PI / 2; bed.position.set(cx + W / 2 + 8.5, 0.45, cz + 10); scene.add(bed);
    const cush = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.3, 20), mat(0xd8b8ff)); cush.position.set(cx + W / 2 + 8.5, 0.2, cz + 10); scene.add(cush); }
  S.DOGBED = [cx + W / 2 + 8.5, cz + 10];
  S.nursLamp = new THREE.PointLight(0xffe6d0, 18, 32, 1.4); S.nursLamp.position.set(cx, 12, cz + 2); scene.add(S.nursLamp);
  S.moon = new THREE.PointLight(0x8fa8ff, 0, 30, 1.2); S.moon.position.set(cx - 8, 9, cz + bz + 2); scene.add(S.moon);
}
function classroom(scene, S) {
  const [cx, cz] = CLASS, W = 40, D = 30, H = 15;
  const R = room4(scene, cx, cz, { W, D, H, wall: 0xfff4d6, floor: 'tile', floorColor: 0xe8f0ff, win: [13, 8.4, 8, 6] });
  const bz = R.bz;
  const board = new THREE.Mesh(new THREE.PlaneGeometry(16, 7), new THREE.MeshStandardMaterial({ map: chalkTex(), roughness: 0.9 })); board.position.set(cx - 4, 8.0, cz + bz + 0.46); scene.add(board);
  box(scene, 16.8, 7.8, 0.3, 0x8a5a3a, cx - 4, 8.0, cz + bz + 0.25, { r: 0.05 }); box(scene, 16, 0.3, 0.6, 0x8a5a3a, cx - 4, 4.2, cz + bz + 0.6, { r: 0.04 });
  // the chalk line the teacher draws as she nods off (grows down the board)
  S.chalkLine = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.16), mat(0xf4f4ec)); S.chalkLine.position.set(cx + 1.6, 8.6, cz + bz + 0.5); scene.add(S.chalkLine);
  S.chalkAt = (k) => { S.chalkLine.visible = k > 0.01; const L = 5.2 * k; S.chalkLine.scale.x = Math.max(0.01, L); S.chalkLine.rotation.z = -1.1; S.chalkLine.position.set(cx + 1.6 + Math.cos(-1.1) * L / 2, 8.6 + Math.sin(-1.1) * L / 2, cz + bz + 0.5); };
  K.signBoard(scene, 'A B C D E F G H I J K L M', cx - 4, 13.2, cz + bz + 0.35, 24, 1.2, { bg: '#ffd34d', fg: '#2b3a67' });
  { const ck = new THREE.Mesh(new THREE.CircleGeometry(1.0, 30), new THREE.MeshStandardMaterial({ map: clockTex(10, 10) })); ck.position.set(cx + 7, 12.6, cz + bz + 0.36); scene.add(ck); }
  for (let k = 0; k < 6; k++) box(scene, 0.5, 2.4, 2.4, [0xe0453a, 0x2f8fd6, 0xffd34d, 0x3ecf8e, 0xff6f91, 0x8e44ad][k], cx - W / 2 + 0.6, 1.2, cz - 8 + k * 2.6, { r: 0.05 });
  box(scene, 7, 3.4, 3.4, 0x9a6a43, cx + 8, 1.7, cz + bz + 5.5, { r: 0.08 });
  const ap = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 10), mat(0xe0453a, { roughness: 0.35 })); ap.position.set(cx + 9.8, 3.8, cz + bz + 5.2); scene.add(ap);
  S.deskTop = 3.0;
  for (const [x, z] of DESKS) {
    box(scene, 4.0, 0.25, 2.6, 0xd8b890, x, 3.0, z, { r: 0.05 });
    for (const sx of [-1.7, 1.7]) box(scene, 0.25, 3.0, 0.25, 0x6a7a8a, x + sx, 1.5, z - 0.6, { r: 0.03 });
    box(scene, 2.4, 0.3, 2.2, 0x2f8fd6, x, 1.9, z + 2.4, { r: 0.05 }); box(scene, 2.4, 2.2, 0.25, 0x2f8fd6, x, 3.1, z + 3.5, { r: 0.05 });
    for (const sx of [-1, 1]) box(scene, 0.2, 1.9, 0.2, 0x6a7a8a, x + sx * 1.0, 0.95, z + 2.4, { r: 0.03 });
  }
  S.chairY = 2.05;
  S.classLamp = new THREE.PointLight(0xfff4e0, 30, 40, 1.3); S.classLamp.position.set(cx, 13, 4); scene.add(S.classLamp);
}
function dentistChair(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const blue = mat(0x58c4f0, { roughness: 0.45 });
  box(g, 1.6, 2.0, 1.6, 0xdfe3ea, 0, 1.0, 0, { r: 0.2 });
  box(g, 3.2, 0.6, 5.2, 0, 0, 2.3, 0.6, { r: 0.25, material: blue });
  const back = box(g, 3.2, 0.6, 4.6, 0, 0, 3.4, -3.4, { r: 0.25, material: blue }); back.rotation.x = 0.42;
  box(g, 2.0, 0.5, 1.4, 0, 0, 4.55, -5.6, { r: 0.2, material: blue });
  const foot = box(g, 3.0, 0.5, 2.6, 0, 0, 1.9, 4.0, { r: 0.2, material: blue }); foot.rotation.x = 0.35;
  box(g, 0.3, 9, 0.3, 0xdfe3ea, 3.6, 4.5, -5.2, { r: 0.05 });
  box(g, 0.25, 0.25, 4.2, 0xdfe3ea, 3.6, 9.0, -3.2, { r: 0.05 });
  const lamp = box(g, 2.2, 0.6, 1.3, 0xffffff, 3.0, 8.8, -1.2, { r: 0.2 }); lamp.rotation.z = 0.5;
  const lg = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.9), new THREE.MeshBasicMaterial({ color: 0xfffbe0 })); lg.rotation.x = Math.PI / 2; lg.rotation.y = -0.5; lg.position.set(2.9, 8.45, -1.2); g.add(lg);
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return g;
}
function dentist(scene, S) {
  const [cx, cz] = DENT, W = 32, D = 24, H = 15;
  const R = room4(scene, cx, cz, { W, D, H, wall: 0xdff4fb, floor: 'tile', floorColor: 0xf0faff, win: [9, 8.4, 7, 5] });
  const bz = R.bz;
  S.dChair = dentistChair(scene, cx, cz - 2);
  { const sg = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.4), new THREE.MeshStandardMaterial({ map: K.signTex('SAY AHHH!', { bg: '#58c4f0', fg: '#ffffff', w: 400, h: 110 }) })); sg.position.set(cx - 9, 10, cz + bz + 0.35); scene.add(sg); }
  { const tp = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 4.0), new THREE.MeshStandardMaterial({ map: toothTex() })); tp.position.set(cx - 2.5, 8.6, cz + bz + 0.35); scene.add(tp); }
  // the tool tray on its stand
  box(scene, 0.3, 4.4, 0.3, 0xdfe3ea, cx - 4, 2.2, cz - 1, { r: 0.05 }); box(scene, 3.0, 0.2, 2.0, 0xdfe3ea, cx - 4, 4.4, cz - 1, { r: 0.05 });
  for (let k = 0; k < 4; k++) box(scene, 0.12, 0.06, 1.4, 0xb8c0c8, cx - 5 + k * 0.6, 4.55, cz - 1, { r: 0.02, matOpts: { metalness: 0.7 } });
  box(scene, 6, 3.4, 2.4, 0xffffff, cx + 10, 1.7, cz + bz + 1.6, { r: 0.08 }); box(scene, 6.2, 0.3, 2.6, 0xd8e8f0, cx + 10, 3.5, cz + bz + 1.6, { r: 0.04 });
  S.dLamp = new THREE.PointLight(0xffffff, 26, 30, 1.4); S.dLamp.position.set(cx, 12, cz + 2); scene.add(S.dLamp);
}
function cafeteria(scene, S) {
  const [cx, cz] = CAFE, W = 50, D = 34, H = 16;
  const R = room4(scene, cx, cz, { W, D, H, wall: 0xfff1c4, floor: 'tile', floorColor: 0xfff6e6, win: [14, 9, 9, 6] });
  const bz = R.bz;
  const lunchTable = (x, z, len = 13) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    const top = mat(0x9ad0f0, { roughness: 0.5 }), seat = mat(0xffd34d, { roughness: 0.5 }), leg = mat(0x8a8a92, { metalness: 0.4, roughness: 0.4 });
    box(g, len, 0.35, 3.6, 0, 0, 2.8, 0, { r: 0.08, material: top });
    for (const s of [-1, 1]) {
      box(g, len, 0.3, 1.3, 0, 0, 1.6, s * 3.0, { r: 0.06, material: seat });
      for (const lx of [-len / 2 + 1, len / 2 - 1]) { box(g, 0.25, 1.6, 0.25, 0, lx, 0.8, s * 3.0, { r: 0.04, material: leg }); box(g, 0.25, 2.8, 0.25, 0, lx, 1.4, s * 1.1, { r: 0.04, material: leg }); }
    }
    g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    return g;
  };
  for (const [x, z] of LTABLES) lunchTable(x, z);
  // the serving counter and the LUNCH sign
  box(scene, 20, 3.6, 3, 0xd8dce2, cx - 8, 1.8, cz + bz + 2.2, { r: 0.08 }); box(scene, 20.4, 0.3, 3.4, 0xb8c0c8, cx - 8, 3.75, cz + bz + 2.2, { r: 0.04, matOpts: { metalness: 0.5 } });
  { const sg = new THREE.Mesh(new THREE.PlaneGeometry(10, 2.4), new THREE.MeshStandardMaterial({ map: K.signTex('LUNCH', { bg: '#e0453a', fg: '#ffffff', w: 512, h: 120 }) })); sg.position.set(cx - 8, 11, cz + bz + 0.35); scene.add(sg); }
  S.trays = []; const tr = rng(12);
  for (const [x, z] of LTABLES.slice(1)) for (const s of [-1, 1]) for (let j = 0; j < 4; j++) S.trays.push(tray(scene, x - 4.5 + j * 3 + (tr() - 0.5), 3.0, z + s * 1.0, j + (z > 0 ? 4 : 0)));
  S.cafeLamp = new THREE.PointLight(0xfff4e0, 30, 50, 1.3); S.cafeLamp.position.set(cx, 14, cz + 4); scene.add(S.cafeLamp);
}
// the radio booth: foam walls, the desk with a mixing board, two mics, the ON AIR sign, the clock, a window on the night town
function radio(scene, S) {
  const [cx, cz] = RADIO, W = 26, D = 20, H = 13;
  const fm = new THREE.MeshStandardMaterial({ map: foamTex(), roughness: 1 });
  const R = room4(scene, cx, cz, { W, D, H, wallMat: fm, floor: '#3a3e5a', win: [7, 7.6, 8, 4.6], sky: 'night' });
  const bz = R.bz;
  const [dx, dz] = RDESK;
  box(scene, 14, 3.4, 4.2, 0x2a2a3a, dx, 1.7, dz, { r: 0.08 });
  box(scene, 14.4, 0.3, 4.6, 0x3a3a4a, dx, 3.55, dz, { r: 0.04 });
  // the mixing board: sliders and glowing buttons
  box(scene, 6, 0.5, 2.4, 0x1a1a22, dx - 1.6, 3.95, dz - 0.6, { r: 0.06 }).rotation.x = 0.25;
  for (let k = 0; k < 10; k++) { box(scene, 0.12, 0.1, 1.3, 0x6a6a72, dx - 4.2 + k * 0.58, 4.25, dz - 0.6, { r: 0.02, cast: false }); box(scene, 0.3, 0.22, 0.22, [0xe0453a, 0xffd34d, 0x3ecf8e, 0x2f8fd6][k % 4], dx - 4.2 + k * 0.58, 4.35, dz - 0.6 + Math.sin(k * 1.7) * 0.4, { r: 0.04, cast: false, matOpts: { emissive: [0xe0453a, 0xffd34d, 0x3ecf8e, 0x2f8fd6][k % 4], emissiveIntensity: 0.8 } }); }
  // two mics on stands (Leo's on the left, the DJ's on the right)
  S.MICS = [[dx - 2.6, dz + 1.6], [dx + 3.6, dz + 1.6]];
  for (const [mx, mz] of S.MICS) {
    box(scene, 0.2, 1.0, 0.2, 0x2a2a30, mx, 4.0, mz - 0.6, { r: 0.05 });
    const arm = box(scene, 0.16, 0.16, 1.6, 0x2a2a30, mx, 4.5, mz, { r: 0.04 }); void arm;
    const mic = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.6, 6, 12), mat(0x3a3a44, { metalness: 0.6, roughness: 0.35 })); mic.position.set(mx, 4.55, mz + 0.8); mic.rotation.x = 1.0; scene.add(mic);
    const pf = new THREE.Mesh(new THREE.CircleGeometry(0.42, 20), new THREE.MeshStandardMaterial({ color: 0x1a1a1a, transparent: true, opacity: 0.6, side: THREE.DoubleSide })); pf.position.set(mx, 4.6, mz + 1.35); scene.add(pf);
  }
  // the ON AIR sign over the window, the show banner, the clock
  S.onAir = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.3), new THREE.MeshBasicMaterial({ map: onAirTex(false), toneMapped: false })); S.onAir.position.set(cx - 9, 11.3, cz + bz + 0.36); scene.add(S.onAir);
  for (const [mx, mz] of S.MICS) { box(scene, 2.4, 0.5, 2.2, 0xe0453a, mx, 2.35, mz + 2.2, { r: 0.2 }); box(scene, 0.4, 2.1, 0.4, 0x2a2a30, mx, 1.05, mz + 2.2, { r: 0.05 }); }
  S.STOOL_Y = 2.6;
  S.setOnAir = (on) => { const t = onAirTex(on); if (S.onAir.material.map !== t) { S.onAir.material.map = t; S.onAir.material.needsUpdate = true; } S.airLight.intensity = on ? 12 : 0; };
  S.airLight = new THREE.PointLight(0xff3040, 0, 14, 1.4); S.airLight.position.set(cx - 9, 10.8, cz + bz + 2); scene.add(S.airLight);
  { const b = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.25), new THREE.MeshStandardMaterial({ map: showTex() })); b.position.set(cx + 1, 11, cz + bz + 0.36); scene.add(b); }
  S.clock = new THREE.Mesh(new THREE.CircleGeometry(1.3, 32), new THREE.MeshStandardMaterial({ map: clockTex(7, 59, true), emissive: 0xffffff, emissiveMap: clockTex(7, 59, true), emissiveIntensity: 0.25 })); S.clock.position.set(cx - 9, 8.2, cz + bz + 0.36); scene.add(S.clock);
  S.setClock = (hh, mm) => { const t = clockTex(hh, mm, true); if (S.clock.material.map !== t) { S.clock.material.map = t; S.clock.material.emissiveMap = t; S.clock.material.needsUpdate = true; } };
  // a little radio tower toy, a lamp, a poster
  S.radioLamp = new THREE.PointLight(0xffd8b0, 18, 26, 1.4); S.radioLamp.position.set(cx, 11, cz + 3); scene.add(S.radioLamp);
}
export function makeHome() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.background = new THREE.Color(0xbfe4ff);
  S.hemi = new THREE.HemisphereLight(0xfff4e0, 0x8a6a4a, 1.2); scene.add(S.hemi);
  S.sun = new THREE.DirectionalLight(0xfff0d6, 1.6); S.sun.castShadow = true; S.sun.shadow.mapSize.set(2048, 2048);
  Object.assign(S.sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 100 }); scene.add(S.sun); scene.add(S.sun.target);
  S.fill = new THREE.PointLight(0xffe8c8, 34, 40, 1.4); scene.add(S.fill);
  S.light = (x, z) => { S.sun.position.set(x + 14, 28, z + 24); S.sun.target.position.set(x, 0, z); S.fill.position.set(x, 11, z + 6); };
  kitchen(scene, S); nursery(scene, S); classroom(scene, S); dentist(scene, S); cafeteria(scene, S); radio(scene, S);
  cast(scene, S, [['leo', LEO], ['leoPJ', LEO_PJ], ['me', ME], ['mom', MOM], ['dad', DAD], ['rosie', ROSIE], ['teacher', TEACHER], ['dentist', DENTIST], ['dj', DJ],
    ...CLASSKIDS.map((o, i) => ['k' + i, o])]);
  S.kids = CLASSKIDS.map((_, i) => S['k' + i]);
  fxInto(scene, S);
  S.dog = S.pet(new Pet({ kind: 'dog', fur: 0xe9b04a, belly: 0xfff6e6, ear: 0xc98a2e, collar: 0x2f8fd6, tag: 0xf5c542, scale: 0.42 }));
  S.chalk = S.hold(S.teacher, (() => { const g = new THREE.Group(); box(g, 0.14, 0.5, 0.14, 0xffffff, 0, 0, 0, { r: 0.03 }); return g; })(), 'R', [0, -2.2, 0.3]);
  S.drill = S.hold(S.dentist, drill(), 'R', [0, -2.2, 0.3], [-1.2, 0, 0]);
  S.leoTray = S.hold(S.leo, (() => { const g = new THREE.Group(); tray(g, 0, 0, 0, 2); return g; })(), 'R', [-1.0, -2.1, 0.6], [1.2, 0, 0]);
  S.momPot = S.hold(S.mom, coffeePot(), 'R', [0, -2.4, 0.5], [0, 0, 0]);
  S.momMug = S.hold(S.mom, mug(0xff9cc0), 'R', [0, -2.25, 0.35]);
  S.brush = S.hold(S.dad, toothbrush(), 'R', [0, -2.2, 0.4], [-1.2, 0, 0]);
  S.dadMouthBrush = (() => { const t = toothbrush(); t.scale.setScalar(0.9); S.dad.head.add(t); t.position.set(0.2, 0.35, 0.95); t.rotation.set(0, 0.5, 0); t.visible = false; S.props.push(t); return t; })();
  S.myCup = S.hold(S.dj, mug(0x8e44ad), 'R', [0, -2.25, 0.35]);
  // Mom's sleepy bags: drawn by her faces; her robe belt
  S.setNight = (k) => {
    S.hemi.intensity = lerp(1.2, 0.45, k); S.sun.intensity = lerp(1.6, 0.2, k); S.fill.intensity = lerp(34, 10, k);
    S.hemi.color.setHex(k > 0.5 ? 0x9aa8e0 : 0xfff4e0);
    for (const R of [S.kitchenRoom, S.nursRoom]) R.night(k);
  };
  S.reset = () => {
    S.hideCast(); S.fxClear();
    S.setNight(0); S.kitLamp.intensity = 0; S.moon.intensity = 0; S.nursLamp.intensity = 18; S.nlLight.intensity = 14; S.hallLamp.intensity = 10;
    S.chalkAt(0); S.coffeeCereal(0); S.setOnAir(false); S.setClock(7, 59); S.rocker.rotation.x = 0; S.momBowl.b.position.set(TABLE[0] + 3.4, TOP, TABLE[1] + 1.0); S.clock.material.emissiveIntensity = 0.25;
  };
  S.reset();
  return S;
}


// ======================= NIGHT (our street, the whole town, the radio tower on the hill) =======================
function radioTower(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const hill = new THREE.Mesh(new THREE.SphereGeometry(60, 28, 14), mat(0x24402e, { roughness: 1 })); hill.scale.set(1.4, 0.42, 1.2); hill.position.y = -6; hill.receiveShadow = true; g.add(hill);
  const top = 19.2, Hh = 64;
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const L = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, Hh, 6), mat(0xd8dce2, { metalness: 0.4, roughness: 0.4 }));
    L.position.set(sx * 2.4, top + Hh / 2, sz * 2.4); L.rotation.set(-sz * 0.034, 0, sx * 0.034); g.add(L);
  }
  for (let k = 0; k < 9; k++) { const y = top + 4 + k * 6.6, w = 4.8 * (1 - k / 11); const c = k % 2 ? 0xe0453a : 0xffffff; for (const [a, b, c2] of [[0, 1, 0], [0, -1, 0], [1, 0, 1], [-1, 0, 1]]) { const m = box(g, c2 ? 0.25 : w, 0.4, c2 ? w : 0.25, c, a * w / 2, y, b * w / 2, { r: 0.04 }); void m; } }
  const light = new THREE.Mesh(new THREE.SphereGeometry(0.9, 14, 10), new THREE.MeshStandardMaterial({ color: 0xff3a3a, emissive: 0xff2020, emissiveIntensity: 3 })); light.position.set(0, top + Hh + 0.9, 0); g.add(light);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xff4040, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); halo.position.copy(light.position); halo.scale.set(10, 10, 1); g.add(halo);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(14, 3.5), new THREE.MeshBasicMaterial({ map: nameTag('RADIO 8', '#2b3a67', '#ffd34d'), toneMapped: false })); sign.position.set(0, top + 8, 3.2); g.add(sign);
  const blink = (T) => { const on = (T * 1.2) % 1 < 0.55; light.material.emissiveIntensity = on ? 3 : 0.3; halo.material.opacity = on ? 0.9 : 0.1; };
  return { g, top: top + Hh + 0.9, blink };
}
export function makeNight() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  S.sky = skyDome(scene, 0x070b26, 0x2a2a64); S.sky.scale.setScalar(3.5);
  scene.fog = new THREE.Fog(0x1a1a40, 300, 1600);
  stars(scene, 900, 7);
  S.hemi = new THREE.HemisphereLight(0x7a8ad0, 0x2a2a3a, 0.8); scene.add(S.hemi);
  S.sun = new THREE.DirectionalLight(0xa8bcff, 1.0); S.sun.castShadow = true; S.sun.shadow.mapSize.set(2048, 2048);
  Object.assign(S.sun.shadow.camera, { left: -70, right: 70, top: 70, bottom: -70, near: 1, far: 500 }); scene.add(S.sun); scene.add(S.sun.target);
  S.light = (x, z) => { S.sun.position.set(x - 80, 140, z + 70); S.sun.target.position.set(x, 0, z); };
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xfff4d0, transparent: true, depthWrite: false, fog: false, toneMapped: false })); moon.position.set(-260, 300, -760); moon.scale.set(180, 180, 1); scene.add(moon);
  const mdisk = new THREE.Mesh(new THREE.CircleGeometry(36, 40), new THREE.MeshBasicMaterial({ color: 0xfff6dc, fog: false, toneMapped: false })); mdisk.position.set(-260, 300, -762); mdisk.lookAt(0, 0, 0); scene.add(mdisk);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshStandardMaterial({ map: K.grassTex(), color: 0x6a8a7a, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  K.roadX(scene, -500, 500, 0, { w: 14, walk: 5 });
  // our street: cottages with lit windows (ours: the middle one on the north side)
  S.homes = [];
  const H = (x, z, ry, sd, rf, dr, seed) => { const c = K.cottage(scene, { x, z, ry, siding: sd, roof: rf, door: dr, shutter: 0xffffff, seed, porch: true }); c.x = x; c.z = z; S.homes.push(c); return c; };
  S.ours = H(HOUSE[0], HOUSE[1], 0, 0xfff1c4, 0xb5473a, 0x2f8fd6, 3);
  for (const [x, sd, rf, dr, seed] of [[-52, 0xa8d8f0, 0x3a5a8a, 0xffd34d, 13], [-26, 0xffc8d8, 0xb5473a, 0x8e44ad, 8], [26, 0xc8f0d0, 0x3a7a5a, 0xe0453a, 24], [52, 0xe8d8f8, 0x6a4a9a, 0xffd34d, 21], [78, 0xffe0b8, 0x8a4a2a, 0x2f8fd6, 17], [-78, 0xd8f0e8, 0x3a7a5a, 0xe0453a, 29]])
    H(x, -22, 0, sd, rf, dr, seed);
  for (const [x, sd, rf, dr, seed] of [[-40, 0xfff1c4, 0x3a7a5a, 0xe0453a, 31], [-13, 0xffd0e0, 0x8e44ad, 0xffffff, 5], [13, 0xa8d8f0, 0xb5473a, 0xffd34d, 41], [40, 0xc8f0d0, 0x6a4a9a, 0xe0453a, 37], [66, 0xffc8d8, 0x3a5a8a, 0x8e44ad, 43], [-66, 0xe8d8f8, 0xb5473a, 0x2f8fd6, 47]])
    H(x, 30, Math.PI, sd, rf, dr, seed);
  for (const c of S.homes) { c.winMat.emissive.setHex(0xffc46a); c.lampMat.emissiveIntensity = 1.4; }
  // street lamps (a warm glow and a few lights)
  for (const [x, z] of [[-60, -8.8], [-20, -8.8], [20, -8.8], [60, -8.8], [-40, 8.8], [0, 8.8], [40, 8.8]]) {
    box(scene, 0.4, 14, 0.4, 0x3a3a44, x, 7, z, { r: 0.05 }); box(scene, 2.4, 0.4, 1.0, 0x3a3a44, x + 1, 14, z, { r: 0.05 });
    box(scene, 1.4, 0.2, 0.8, 0xfff0c0, x + 1.6, 13.75, z, { r: 0.03, matOpts: { emissive: 0xffd080, emissiveIntensity: 2.0 } });
  }
  for (const x of [-40, 0, 40]) { const l = new THREE.PointLight(0xffc070, 40, 40, 1.4); l.position.set(x + 1.6, 13, 0); scene.add(l); }
  // the whole town: little houses in every direction, each with lit windows
  S.town = [];
  const r = rng(77);
  const roofs = [0xb5473a, 0x3a5a8a, 0x3a7a5a, 0x6a4a9a, 0x8a4a2a], walls = [0xfff1c4, 0xffc8d8, 0xa8d8f0, 0xc8f0d0, 0xe8d8f8, 0xffe0b8];
  let tries = 0;
  while (S.town.length < 230 && tries++ < 4000) {
    const a = r() * Math.PI * 2, d = 70 + Math.sqrt(r()) * 420, x = Math.cos(a) * d, z = Math.sin(a) * d - 40;
    if (Math.abs(z) < 50 && Math.abs(x) < 110) continue;
    if (Math.hypot(x - TOWER[0], z - TOWER[1]) < 80) continue;
    if (S.town.some((h) => (h.x - x) ** 2 + (h.z - z) ** 2 < 300)) continue;
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = Math.round(r() * 4) * Math.PI / 2; scene.add(g);
    const w = 9 + r() * 6, h = 7 + r() * 5, dd = 8 + r() * 4;
    box(g, w, h, dd, walls[Math.floor(r() * walls.length)], 0, h / 2, 0, { r: 0.1 });
    const rf = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, dd) * 0.75, 4.2, 4), mat(roofs[Math.floor(r() * roofs.length)], { flatShading: true })); rf.rotation.y = Math.PI / 4; rf.position.y = h + 2.1; rf.scale.set(w / Math.max(w, dd), 1, dd / Math.max(w, dd)); g.add(rf);
    const wm = new THREE.MeshStandardMaterial({ color: 0x2a3050, emissive: new THREE.Color(0xffc46a), emissiveIntensity: 1.6, roughness: 0.3 });
    for (const [sx, sy] of [[-w * 0.25, h * 0.35], [w * 0.25, h * 0.35], [-w * 0.25, h * 0.72], [w * 0.25, h * 0.72]]) for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.8), wm); m.position.set(sx, sy, s * (dd / 2 + 0.05)); if (s < 0) m.rotation.y = Math.PI; g.add(m); }
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xffb04a, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending })); gl.scale.set(26, 26, 1); gl.position.set(0, h * 0.6, 0); g.add(gl);
    S.town.push({ x, z, wm, gl, d: Math.hypot(x - HOUSE[0], z - HOUSE[1]) });
    if (r() < 0.5) K.leafyTree(scene, x + 9, z + 5, 0.8 + r() * 0.5, Math.floor(r() * 9));
  }
  // lights out: houses whose distance is below R go dark (softly over a few metres)
  S.lightsOut = (R, soft = 10) => {
    for (const h of S.town) { const k = clamp((h.d - R) / soft + 1); h.wm.emissiveIntensity = 2.2 * k; h.gl.material.opacity = 0.42 * k; h.gl.visible = k > 0.01; }
    for (const c of S.homes) { const d = Math.hypot(c.x - HOUSE[0], c.z - HOUSE[1]); const k = clamp((d - R) / soft + 1); c.winMat.emissiveIntensity = 1.5 * k; c.lampMat.emissiveIntensity = 1.4 * k; }
  };
  S.tower = radioTower(scene, TOWER[0], TOWER[1]);
  S.tower.g.traverse((o) => { if (o.isMesh) o.castShadow = false; });
  for (let k = 0; k < 40; k++) { const x = (r() - 0.5) * 300, z = -130 - r() * 300; if (Math.hypot(x - TOWER[0], z - TOWER[1]) < 70) continue; K.leafyTree(scene, x, z, 0.9 + r() * 0.6, k); }
  cast(scene, S, []);
  fxInto(scene, S);
  S.reset = () => { S.hideCast(); S.fxClear(); S.lightsOut(-999); };
  S.reset();
  return S;
}
