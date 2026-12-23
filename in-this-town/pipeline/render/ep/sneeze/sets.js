// Sets for "In This Town - Bless You" (Part 26).
// 'town': the main street (a big tree, a mailbox, a bus stop, the town rules board), the water tower, the public pool,
//         the town hall (the mayor's podium), a wedding on the lawn, the school (with a flat roof), the zoo's lion
//         enclosure and the ice cream truck. Every sneeze teleports you: a lavender poof and a sparkle, gone; a poof
//         where you land.
// 'home': four closed rooms side by side: our kitchen (the spaghetti), Mia's bedroom (cats everywhere), the math
//         classroom and the principal's office.
// 'road': night, a truck stop out in the desert, a thousand miles away; Dad's big rig (with a cab you can look into)
//         and the highway.
import * as THREE from 'three';
import { box, mat, rng, clamp, lerp, canvasTex, glowSprite, skyDome, stars } from '/src/lib.js';
import { Character } from '/src/char.js';
import { Crowd } from '/src/crowd.js';
import { Pet } from '/src/animals.js';
import * as K from '/src/kit.js';
import { makeTruck } from '/ep/icecream/sets.js';

// ---------- looks ----------
export const MIA = { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0x6a3a1a, hairStyle: 'pigtails', shirt: 0xff8fb0, pants: 0x8e6ad8, jeans: true,
  sneakers: 0xffffff, sole: 0xff5c8a, scale: 0.7 };
export const ME = { roblox: true, skin: 0xf3c9a2, hair: 0x4a2a17, hairStyle: 'spiky', shirt: 0x3ecf8e, hoodie: true, pants: 0x2a2f3a, jeans: true,
  sneakers: 0x2f8fd6, sole: 0xffffff, scale: 0.86 };
const MOM = { roblox: true, skin: 0xf6d2b0, hair: 0x7a3a1a, hairStyle: 'long', shirt: 0x5fb8e8, pants: 0x3c3a5c, shoes: 0xd94a3d, sole: 0xffffff, scale: 0.98 };
const DAD = { roblox: true, skin: 0xf0c8a0, hair: 0x3a2618, hairStyle: 'short', shirt: 0xd0453a, collar: 0xffffff, pants: 0x4a6a9a, jeans: true,
  hat: 'cap', hatColor: 0x2f8fd6, shoes: 0x6a4a2a, sole: 0x3a2a1a, scale: 1.04 };
const JOG = { roblox: true, tee: true, skin: 0xe3b48b, hair: 0xd8a040, hairStyle: 'short', shirt: 0xffd34d, pants: 0x2a2f3a, hat: 'headband', hatColor: 0xe0453a,
  sneakers: 0xffffff, sole: 0x2f8fd6 };
const MAIL = { roblox: true, skin: 0x8a5a3a, hair: 0x15110e, hairStyle: 'short', shirt: 0x8fc4ee, pants: 0x2a3a5a, hat: 'cap', hatColor: 0x2a3a5a,
  mustache: 0x15110e, shoes: 0x1a1a1e, sole: 0x111111 };
const GRANNY = { roblox: true, skin: 0xf6d2b0, hair: 0xf2f2f2, hairStyle: 'bun', glasses: true, shirt: 0xffffff, jacket: 0xb68cf0, buttons: 0xffffff,
  pants: 0x6a5a8a, shoes: 0xffffff, sole: 0xd8d8d8, scale: 0.86 };
const MAYOR = { roblox: true, skin: 0xf0c8a0, hair: 0xb8b8b8, hairStyle: 'short', shirt: 0xffffff, jacket: 0x2a2a3a, tie: 0xe0453a, sash: 0xffd34d,
  hat: 'tophat', hatColor: 0x1a1a1e, belly: true, mustache: 0xb8b8b8, pants: 0x2a2a3a, shoes: 0x111111, sole: 0x111111, scale: 1.02 };
const BRIDE = { roblox: true, skin: 0xf3c9a2, hair: 0xe0a040, hairStyle: 'bun', shirt: 0xffffff, pants: 0xffffff, shoes: 0xffffff, sole: 0xeeeeee, scale: 0.95 };
const GROOM = { roblox: true, skin: 0xc68e62, hair: 0x15110e, hairStyle: 'short', shirt: 0xffffff, jacket: 0x1a1a22, bowtie: 0x1a1a22, pants: 0x1a1a22,
  shoes: 0x111111, sole: 0x111111 };
const ICEMAN = { roblox: true, skin: 0xf0c8a0, hair: 0x5a3a1e, hairStyle: 'short', shirt: 0xffffff, apron: 0xff8fb0, hat: 'paper', hatColor: 0xffffff,
  mustache: 0x5a3a1e, belly: true, pants: 0x5fb8e8, shoes: 0xffffff, sole: 0xdddddd, scale: 0.9 };
const SWIM = [
  { roblox: true, tee: true, skin: 0xc68e62, hair: 0x15110e, hairStyle: 'buzz', shirt: 0xc68e62, pants: 0x2f8fd6, sneakers: 0xffffff, sole: 0xffffff, scale: 0.72 },
  { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0xe0a040, hairStyle: 'ponytail', shirt: 0xff6f9a, pants: 0xff6f9a, sneakers: 0xffffff, sole: 0xffffff, scale: 0.7 },
];
const PRINCIPAL = { roblox: true, skin: 0xe3b48b, hair: 0x9a9a9a, hairStyle: 'buzz', glasses: true, shirt: 0xffffff, jacket: 0x7a5a3a, tie: 0x2f8fd6,
  mustache: 0x6a6a6a, belly: true, pants: 0x5a4a3a, shoes: 0x3a2a1e, sole: 0x1a1a1e, scale: 1.02 };
const TEACHER = { roblox: true, skin: 0xc68e62, hair: 0x2d2119, hairStyle: 'bun', glasses: true, shirt: 0xffffff, jacket: 0x3ecf8e, pants: 0x3c3a5c,
  shoes: 0x8a4a2a, sole: 0x3a2a1a };
const CLASSKIDS = [
  { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0xe0a040, hairStyle: 'ponytail', shirt: 0x2f8fd6, pants: 0x2a2f3a, sneakers: 0xffffff, sole: 0x2f8fd6, scale: 0.7 },
  { roblox: true, tee: true, skin: 0x8a5a3a, hair: 0x15110e, hairStyle: 'buzz', shirt: 0xffd34d, pants: 0x2a3a5a, sneakers: 0xffffff, sole: 0xe0453a, scale: 0.72 },
  { roblox: true, tee: true, skin: 0xf0c8a0, hair: 0x6a3a1a, hairStyle: 'curly', shirt: 0x3ecf8e, pants: 0x2a2f3a, sneakers: 0xffffff, sole: 0x3ecf8e, scale: 0.7 },
  { roblox: true, tee: true, skin: 0xe3b48b, hair: 0x2d2119, hairStyle: 'bob', shirt: 0xb68cf0, pants: 0x3c4a7a, sneakers: 0xffffff, sole: 0xb68cf0, scale: 0.69 },
  { roblox: true, tee: true, skin: 0xc68e62, hair: 0x15110e, hairStyle: 'messy', shirt: 0xff9a3d, pants: 0x2a2f3a, sneakers: 0xffffff, sole: 0xff9a3d, scale: 0.71 },
];

// ---------- layout: the town ----------
export const NWALK = -9.6, SWALK = 9.6;
export const MAILBOX = [22, -11.4];        // the mailbox on the north sidewalk
export const TREE = [46, 18];              // the big tree on the south side; its branch points at the road (-z)
export const WTOWER = [64, -70];           // the water tower, behind the shops
export const WT_TOP = 38.2;                // the top of its roof
export const BUS = [-46, 11.6];            // the bus stop (faces -z, to the road)
export const POOL = [-66, 46];             // the public pool's centre; water x -81..-51, z 38..54
export const WATER_Y = 0.45;
export const HALL = [112, -14];            // the town hall's front; the podium at z -10.4
export const PODIUM = [112, -10.2];
export const WED = [104, 50];              // the wedding: the couple stand here (facing -z); the arch behind them
export const CAKE = [119, 48];             // the cake table
export const CAKE_TOP = 3.7;
export const RULES = [-22, -13.8];         // the town rules board (faces +z)
export const SCHOOL = [-150, -14];         // the school's front (faces +z); its flat roof at y 18.8
export const ROOF_Y = 18.8;
export const ZOO = [150, 48];              // the lion enclosure: x 136..164, z 37..60; bars along z 37; the big rock at the centre
export const ROCK_TOP = 4.4;
export const ICE = [-96, -3.6];            // the ice cream truck (north lane; its serving window faces the north sidewalk)
// ---------- home ----------
export const KIT = [0, 0];                 // the kitchen: x -18..18, z -16..16, 15 high
export const TABLE = [0, 0.5], TOP = 3.7;
export const BEDR = [100, 0];              // Mia's bedroom: x 86..114, z -11..11
export const BEDP = [91.5, -5.5];          // the mattress centre (head at the back wall), top at y 2.4
export const BED_TOP = 2.4;
export const CLASS = [200, 0];             // the classroom: x 180..220, z -15..15; the chalkboard on the back wall
export const DESKS = [[192, -2], [200, -2], [208, -2], [192, 6], [200, 6], [208, 6]];   // student desks (kids face -z)
export const MIA_DESK = 4;
export const OFFICE = [300, 0];            // the principal's office: x 286..314, z -11..11; the window behind the desk
export const PDESK = [300, -3];
// ---------- road ----------
export const RIG = [0, -6];                // Dad's big rig parked at the truck stop, facing +x
export const HWY_Z = 22;
export const MILE = [30, 10];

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
  g.fillStyle = '#ffffff'; g.font = '900 40px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DAD HOME?', w / 2, 34);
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
  const STY = { 'ACHOO!': ['#ffffff', '#e0262f'], 'MEW!': ['#ffd34d', '#c0602a'], 'ROAR!': ['#ffb020', '#8a3a0a'], 'SPLAT!': ['#ff5c4a', '#7a1a10'], 'POOF!': ['#d8b8ff', '#6a3ab0'] };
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
function fxInto(scene, S) {
  S.puff = puffs(scene); S.stars = starsFx(scene); S.word = words(scene); S.burst = K.sparkle(scene, 0xe8d8ff); S.burst2 = K.sparkle(scene, 0xfff1b0);
  S.bub = bubble(scene); S.bulb = sprite(scene, bulbTex()); S.heart = sprite(scene, heartTex());
  S.drops = debris(scene, () => new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshStandardMaterial({ color: 0x9fdcff, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.7 })), 30);
  S.fxClear = () => { S.puff.clear(); S.stars.clear(); S.word.clear(); S.burst([0, 0, 0], 1, 0); S.burst2([0, 0, 0], 1, 0); S.bub.hide(); S.bulb.hide(); S.heart.hide(); S.drops.clear(); };
}

// ---------- props ----------
function holdIn(c, obj, side = 'R', off = [0, -2.1, 0.25], rot = [0, 0, 0]) {
  const sh = side === 'R' ? c.shR : c.shL;
  obj.position.set(...off); obj.rotation.set(...rot); sh.add(obj); obj.visible = false; return obj;
}
function backpack(color = 0xffd34d) {
  const g = new THREE.Group();
  box(g, 1.7, 1.9, 1.0, color, 0, 0, 0, { r: 0.3 });
  box(g, 1.3, 0.8, 0.3, 0xff8fb0, 0, -0.3, 0.6, { r: 0.12 });
  box(g, 1.5, 0.08, 0.08, 0x9a9a9a, 0, 0.75, 0.48, { r: 0.02 });
  return g;
}
export function kitten(scale = 0.3) {
  return new Pet({ kind: 'cat', fur: 0xf2a24a, belly: 0xfff6e6, ear: 0xf2a24a, collar: 0x2f8fd6, tag: 0xf5c542, scale });
}
function lion() {
  const L = new Pet({ kind: 'cat', fur: 0xe0a040, belly: 0xf6dca0, ear: 0xe0a040, collar: null, scale: 1.45 });
  const mane = mat(0x9a4a1e, { roughness: 0.9 });
  const m = new THREE.Mesh(new THREE.SphereGeometry(1.0, 14, 10), mane); m.scale.set(1.6, 1.55, 0.8); m.position.set(0, -0.05, -0.35); L.head.add(m);
  for (const [x, y] of [[-1.1, 0.8], [1.1, 0.8], [-1.3, -0.3], [1.3, -0.3], [0, 1.25], [0, -1.1], [-0.8, -1.0], [0.8, -1.0]]) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8), mane); b.position.set(x, y, -0.3); L.head.add(b);
  }
  const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 6), mane); tuft.position.set(0, 1.25, -1.7); L.tail.add(tuft);
  L.root.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return L;
}
function cone(sprinkles = true) {
  const g = new THREE.Group();
  const c = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.1, 12), mat(0xd9a05b, { roughness: 0.8 })); c.rotation.x = Math.PI; c.position.y = -0.55; g.add(c);
  const s = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), mat(0xff9fb8, { roughness: 0.6 })); s.position.y = 0.12; g.add(s);
  if (sprinkles) { const r = rng(4); const cols = [0xffe066, 0x6fe3ff, 0x9ef07a, 0xffffff, 0xb68cf0]; for (let k = 0; k < 16; k++) { const a = r() * 6.3, e = r() * 1.2; box(g, 0.05, 0.16, 0.05, cols[k % 5], Math.cos(a) * 0.4 * Math.cos(e), 0.12 + Math.sin(e) * 0.4, Math.sin(a) * 0.4 * Math.cos(e), { r: 0.01, cast: false }).rotation.set(r() * 3, r() * 3, 0); } }
  return g;
}
function mug(text = '#1 BOSS') {
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.33, 0.8, 16), mat(0xffffff, { roughness: 0.3 })); g.add(b);
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 6, 12), mat(0xffffff)); h.position.set(0.38, 0, 0); g.add(h);
  const cf = new THREE.Mesh(new THREE.CircleGeometry(0.31, 16), mat(0x5a3418)); cf.rotation.x = -Math.PI / 2; cf.position.y = 0.36; g.add(cf);
  return g;
}
function handbag() {
  const g = new THREE.Group();
  box(g, 1.1, 0.8, 0.45, 0xe0453a, 0, -0.75, 0, { r: 0.12 });
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.06, 6, 12, Math.PI), mat(0x8a2a20)); h.position.y = -0.35; g.add(h);
  return g;
}
function mailbag() {
  const g = new THREE.Group();
  box(g, 1.5, 1.3, 0.7, 0x6a4a2a, 0, 0, 0, { r: 0.15 }); box(g, 1.52, 0.5, 0.74, 0x5a3a1e, 0, 0.45, 0.02, { r: 0.08 });
  for (let k = 0; k < 4; k++) box(g, 1.0, 0.06, 0.6, 0xffffff, -0.1 + k * 0.05, 0.72 + k * 0.05, 0, { r: 0.01 });
  return g;
}
function letter() {
  const g = new THREE.Group();
  box(g, 1.0, 0.04, 0.66, 0xffffff, 0, 0, 0, { r: 0.01 });
  box(g, 0.2, 0.05, 0.24, 0xe0453a, 0.32, 0.01, -0.16, { r: 0.01 });
  return g;
}
function wallet() {
  const g = new THREE.Group();
  for (const s of [-1, 1]) { const h = new THREE.Group(); h.position.x = s * 0.02; h.rotation.y = s * 0.35; g.add(h); box(h, 1.5, 1.1, 0.08, 0x6a3a1e, s * 0.76, 0, 0, { r: 0.05 }); }
  const ph = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.9), new THREE.MeshStandardMaterial({ map: photoTex('mia'), roughness: 0.6 })); ph.position.set(-0.72, 0, 0.3); ph.rotation.y = -0.35; g.add(ph);
  // the little bag with one orange cat hair, and its label
  const bag = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshStandardMaterial({ color: 0xeef6ff, transparent: true, opacity: 0.55, roughness: 0.1 }));
  bag.position.set(0.74, 0, 0.32); bag.rotation.y = 0.35; g.add(bag);
  const hair = box(g, 0.04, 0.6, 0.02, 0xf2a24a, 0.72, -0.02, 0.33, { r: 0.01, cast: false }); hair.rotation.z = 0.5;
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.2), new THREE.MeshStandardMaterial({ map: K.signTex('EMERGENCY', { w: 256, h: 64, bg: '#ffd34d', fg: '#c0262f' }) }));
  lab.position.set(0.74, 0.32, 0.34); lab.rotation.y = 0.35; g.add(lab);
  return g;
}
function frameWith(p, tex, x, y, z, w, h, ry = 0, color = 0x8a5a3a) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g);
  box(g, w + 0.4, h + 0.4, 0.16, color, 0, 0, 0, { r: 0.04 });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 })); m.position.z = 0.09; g.add(m);
  return g;
}

// ---------- the cast ----------
function cast(scene, S, list) {
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  for (const [k, look] of list) S[k] = mk(k, look);
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.root.rotation.order = 'XYZ'; c.root.scale.setScalar(c.o.scale ?? 1); c.pose(pose); if (face) c.setFace(face); return c; };
  S.hand = (c, side = 'R', off = 2.05) => { c.root.updateMatrixWorld(true); const v = (side === 'R' ? c.shR : c.shL).localToWorld(V0.set(0, -off, 0)); return [v.x, v.y, v.z]; };
  S.headTop = (c, up = 1.6) => { c.root.updateMatrixWorld(true); const v = c.head.localToWorld(V0.set(0, up, 0)); return [v.x, v.y, v.z]; };
  S.headAt = (c) => { c.root.updateMatrixWorld(true); const v = c.head.localToWorld(V0.set(0, 0.6, 0)); return [v.x, v.y, v.z]; };
  S.props = [];
  S.hold = (c, obj, side, off, rot) => { const o = holdIn(c, obj, side, off, rot); S.props.push(o); return o; };
  S.pets = [];
  S.pet = (p) => { scene.add(p.root); p.root.visible = false; S.pets.push(p); return p; };
  S.hideCast = () => {
    for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.scale.setScalar(c.o.scale ?? 1); c.root.rotation.set(0, 0, 0); }
    for (const p of S.props) p.visible = false;
    for (const p of S.pets) { p.root.visible = false; p.root.rotation.set(0, 0, 0); p.root.scale.setScalar(p.o.scale); p.setFace('neutral'); }
  };
  // Mia's cat-ear headband and her backpack (both worlds she's in)
  if (S.mia) {
    const ears = new THREE.Group(); S.mia.head.add(ears); ears.position.set(0, 1.18, 0);
    box(ears, 1.4, 0.12, 0.2, 0xff5c8a, 0, 0, 0, { r: 0.04 });
    for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.5, 4), mat(0xff5c8a)); c.position.set(s * 0.45, 0.25, 0); c.rotation.y = Math.PI / 4; ears.add(c); }
    S.miaPack = backpack(); S.mia.torso.add(S.miaPack); S.miaPack.position.set(0, 1.1, -0.95); S.props.push(S.miaPack); S.miaPack.visible = false;
  }
}

// ======================= THE TOWN =======================
function bigTree(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const bark = mat(0x7a5236, { roughness: 0.95, flatShading: true });
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.6, 15, 8), bark); tr.position.y = 7.5; tr.castShadow = true; g.add(tr);
  const br = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.66, 9, 7), bark); br.position.set(0, 10.6, -4.5); br.rotation.x = -1.3; br.castShadow = true; g.add(br);
  const br2 = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 5, 7), bark); br2.position.set(2.2, 12.5, 0.5); br2.rotation.z = -0.9; g.add(br2);
  const r = rng(12), greens = [0x4fae45, 0x5dbb4f, 0x3f9e3c, 0x6cc04a];
  for (let k = 0; k < 14; k++) {
    const a = r() * 6.3, d = k < 2 ? 0 : 1.5 + r() * 2.8;
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), mat(greens[k % 4], { roughness: 0.9, flatShading: true }));
    const rad = 3.0 + r() * 1.6; m.position.set(Math.cos(a) * d, 16.2 + r() * 3.6 - d * 0.2, Math.sin(a) * d + 3.6); m.scale.set(rad, rad * 0.85, rad);
    m.castShadow = true; m.receiveShadow = true; g.add(m);
  }
  // a little clump of leaves on the branch's end
  return g;
}
function waterTower(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const steel = mat(0xc0c8d0, { roughness: 0.5, metalness: 0.3 });
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const L = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 25, 8), steel); L.position.set(sx * 5.2, 12.5, sz * 5.2); L.rotation.set(sz * 0.04, 0, -sx * 0.04); L.castShadow = true; g.add(L);
  }
  for (const y of [8, 16]) for (const [a, b] of [[[-5.3, -5.3], [5.3, -5.3]], [[-5.3, 5.3], [5.3, 5.3]], [[-5.3, -5.3], [-5.3, 5.3]], [[5.3, -5.3], [5.3, 5.3]]]) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]); const m = box(g, L, 0.3, 0.3, 0xa8b0b8, (a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, { r: 0.05 }); m.rotation.y = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
  }
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(8, 8, 9, 36), mat(0x7fc6f0, { roughness: 0.45, metalness: 0.15 })); tank.position.y = 29.5; tank.castShadow = true; g.add(tank);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(8.04, 8.04, 3.4, 36, 1, true, -0.75, 1.5), new THREE.MeshStandardMaterial({ map: K.signTex('TOWN', { w: 512, h: 160, bg: '#7fc6f0', fg: '#ffffff', stroke: '#2b5a8a' }), roughness: 0.5 }));
  band.position.y = 30; g.add(band);
  const rf = new THREE.Mesh(new THREE.ConeGeometry(8.7, 4.4, 36), mat(0x2f6fb0, { roughness: 0.5 })); rf.position.y = 36.2; rf.castShadow = true; g.add(rf);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.2, 8), steel); pole.position.y = 39.2; g.add(pole);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 8), mat(0xffd34d, { metalness: 0.5, roughness: 0.3 })); ball.position.y = 40.4; g.add(ball);
  const walk = new THREE.Mesh(new THREE.TorusGeometry(8.6, 0.18, 6, 48), steel); walk.rotation.x = Math.PI / 2; walk.position.y = 25.6; g.add(walk);
  const deck = new THREE.Mesh(new THREE.RingGeometry(8, 9.2, 48), mat(0x8a929a, { side: THREE.DoubleSide })); deck.rotation.x = -Math.PI / 2; deck.position.y = 25.0; g.add(deck);
  for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; box(g, 0.1, 1.3, 0.1, 0xa8b0b8, Math.cos(a) * 9.1, 25.6, Math.sin(a) * 9.1, { r: 0.02, cast: false }); }
  return g;
}
function busStop(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  box(g, 9, 0.3, 4, 0x2f8fd6, 0, 7.6, 0.6, { r: 0.08 });
  for (const sx of [-4.2, 4.2]) box(g, 0.25, 7.6, 0.25, 0x6a7a8a, sx, 3.8, 2.3, { r: 0.04 });
  box(g, 8.6, 5.4, 0.12, 0xbfe6ff, 0, 4.4, 2.4, { r: 0.02, matOpts: { transparent: true, opacity: 0.35, roughness: 0.1 } });
  box(g, 0.12, 5.4, 3.4, 0xbfe6ff, -4.2, 4.4, 0.8, { r: 0.02, matOpts: { transparent: true, opacity: 0.35, roughness: 0.1 } });
  K.bench(g, 0, 1.3, Math.PI, 0x9a6a43);
  const sign = new THREE.Group(); sign.position.set(5.6, 0, -1); g.add(sign);
  box(sign, 0.22, 9, 0.22, 0x6a7a8a, 0, 4.5, 0, { r: 0.04 });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1.2, 28), new THREE.MeshStandardMaterial({ map: K.signTex('BUS', { w: 256, h: 256, bg: '#2f8fd6', fg: '#ffffff' }), side: THREE.DoubleSide })); disc.position.set(0, 8.4, -0.15); disc.rotation.y = Math.PI; sign.add(disc);
  return g;
}
function pool(p, S) {
  const [cx, cz] = POOL, W = 30, D = 16;
  const deckM = new THREE.MeshStandardMaterial({ map: K.tileTex(12), color: 0xf4ecdc, roughness: 0.7 });
  const add = (w, d, x, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.6, d), deckM); b.position.set(x, 0.3, z); b.receiveShadow = true; p.add(b); };
  add(W + 12, 6, cx, cz - D / 2 - 3); add(W + 12, 6, cx, cz + D / 2 + 3); add(6, D, cx - W / 2 - 3, cz); add(6, D, cx + W / 2 + 3, cz);
  for (const [w, d, x, z] of [[W + 0.6, 0.5, cx, cz - D / 2], [W + 0.6, 0.5, cx, cz + D / 2], [0.5, D, cx - W / 2, cz], [0.5, D, cx + W / 2, cz]]) box(p, w, 0.7, d, 0xffffff, x, 0.35, z, { r: 0.08 });
  const wm = new THREE.MeshStandardMaterial({ map: waterTex(), color: 0xffffff, roughness: 0.12, metalness: 0.05, transparent: true, opacity: 0.9 });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(W, D), wm); water.rotation.x = -Math.PI / 2; water.position.set(cx, WATER_Y, cz); water.receiveShadow = true; p.add(water);
  S.waterMat = wm;
  // lane ropes, floats, the ladder, the lifeguard's chair and umbrella, a diving board
  for (const lz of [cz - 3, cz + 3]) for (let k = 0; k < 30; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), mat(k % 2 ? 0xffffff : 0xe0453a)); b.position.set(cx - W / 2 + 0.5 + k * 1.0, WATER_Y + 0.08, lz); p.add(b); }
  S.ring = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.36, 10, 20), mat(0xff6f9a, { roughness: 0.4 })); S.ring.rotation.x = Math.PI / 2; S.ring.position.set(cx + 6, WATER_Y + 0.15, cz + 5); p.add(S.ring);
  const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.32, 10, 20), mat(0xffd34d, { roughness: 0.4 })); r2.rotation.x = Math.PI / 2; r2.position.set(cx - 8, WATER_Y + 0.15, cz - 5.5); p.add(r2);
  for (const s of [-0.8, 0.8]) { const rl = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.09, 6, 14, Math.PI), mat(0xdedede, { metalness: 0.7, roughness: 0.25 })); rl.position.set(cx + 10 + s, 1.2, cz - D / 2 - 0.2); rl.rotation.y = Math.PI / 2; p.add(rl); }
  const lg = new THREE.Group(); lg.position.set(cx - W / 2 - 3, 0.6, cz - 4); p.add(lg);
  for (const [sx, sz] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) box(lg, 0.2, 7, 0.2, 0xffffff, sx, 3.5, sz, { r: 0.04 });
  box(lg, 2.2, 0.3, 2.0, 0xffffff, 0, 6.2, 0, { r: 0.05 }); box(lg, 2.2, 2.2, 0.25, 0xe0453a, 0, 7.4, -0.9, { r: 0.05 });
  const um = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.2, 12), mat(0xffd34d)); um.position.set(cx + W / 2 + 3, 7.2, cz + 5); p.add(um);
  box(p, 0.15, 7, 0.15, 0xdedede, cx + W / 2 + 3, 3.5, cz + 5, { r: 0.03 });
  box(p, 1.6, 0.25, 7, 0x2f8fd6, cx + W / 2 - 1.5, 1.3, cz + 1, { r: 0.06 }); box(p, 1.2, 1.0, 1.2, 0xdedede, cx + W / 2 + 1.5, 0.8, cz + 1, { r: 0.06 });
  // a white fence around it
  for (let fx = cx - W / 2 - 6; fx <= cx + W / 2 + 6; fx += 1.2) for (const fz of [cz - D / 2 - 6]) { if (Math.abs(fx - (cx - 10)) < 3) continue; box(p, 0.16, 3.2, 0.16, 0xffffff, fx, 1.6, fz, { r: 0.03, cast: false }); }
  box(p, W + 12, 0.2, 0.2, 0xffffff, cx, 3.0, cz - D / 2 - 6, { r: 0.03 });
  K.signBoard(p, 'POOL', cx - 10, 5.2, cz - D / 2 - 6.1, 7, 2.2, { bg: '#2f8fd6', fg: '#ffffff', border: '#ffffff' }, Math.PI);
}
function townHall(p) {
  const [x, z] = HALL;
  K.shop(p, { x, z, W: 36, H: 20, D: 18, wall: 0xf4f0e6, trim: 0xffffff, awning: null, sign: 'TOWN HALL', signBg: '#2b3a67', signFg: '#ffd34d' });
  for (const cx of [-14, -7, 7, 14]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.9, 15, 14), mat(0xffffff, { roughness: 0.5 })); c.position.set(x + cx, 7.5, z + 1.2); c.castShadow = true; p.add(c); }
  K.podium(p, PODIUM[0], PODIUM[1], 0, { color: 0x6b3a1e, seal: '#2b3a67' });
  K.bunting(p, [x - 18, 15, z + 1.4], [x + 18, 15, z + 1.4], { n: 22, sag: 2.6 });
  for (const s of [-1, 1]) { box(p, 0.2, 14, 0.2, 0xdedede, x + s * 20, 7, z + 2, { r: 0.04 }); box(p, 3, 2, 0.1, s > 0 ? 0x2f8fd6 : 0xe0453a, x + s * 20 + 1.5, 13, z + 2, { r: 0.02 }); }
}
function wedding(p, S) {
  const [x, z] = WED;
  const lawn = new THREE.Mesh(new THREE.CircleGeometry(21, 40), mat(0x7fd06a, { roughness: 1 })); lawn.rotation.x = -Math.PI / 2; lawn.position.set(x, 0.04, z); lawn.receiveShadow = true; p.add(lawn);
  // the arch: two white posts, a curved top, ribbons, balloons
  const a = new THREE.Group(); a.position.set(x, 0, z + 2.6); p.add(a);
  for (const s of [-1, 1]) box(a, 0.6, 8, 0.6, 0xffffff, s * 4.2, 4, 0, { r: 0.1 });
  const top = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.34, 10, 30, Math.PI), mat(0xffffff)); top.position.y = 8; a.add(top);
  for (let k = 0; k < 9; k++) { const t = (k / 8) * Math.PI; const b = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), mat([0xff9cc0, 0xffffff, 0xffd0e0][k % 3], { roughness: 0.3 })); b.position.set(Math.cos(t) * 4.2, 8 + Math.sin(t) * 4.2, 0.3); a.add(b); }
  // white chairs for the guests (in rows, facing the arch)
  for (const row of [0, 1]) for (const col of [-3, -2, -1, 1, 2, 3]) K.chair(p, x + col * 2.8, z - 9 - row * 3.4, 0, 0xffffff);
  // the cake table and the cake (three tiers), and the smashed cake (with the mayor sitting in it)
  const [tx, tz] = CAKE;
  K.table(p, tx, tz, { W: 4.4, D: 3.2, H: 3.4, color: 0xffffff, cloth: 0xffffff });
  S.cake = new THREE.Group(); S.cake.position.set(tx, CAKE_TOP, tz); p.add(S.cake);
  const tiers = [[1.5, 1.2], [1.1, 1.0], [0.75, 0.9]]; let y = 0;
  for (const [r, h] of tiers) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24), mat(0xfffaf2, { roughness: 0.5 })); t.position.y = y + h / 2; t.castShadow = true; S.cake.add(t);
    const rb = new THREE.Mesh(new THREE.TorusGeometry(r, 0.08, 6, 24), mat(0xff9cc0)); rb.rotation.x = Math.PI / 2; rb.position.y = y + 0.12; S.cake.add(rb);
    y += h;
  }
  for (const s of [-1, 1]) { const tp = new THREE.Group(); tp.position.set(s * 0.18, y, 0); S.cake.add(tp); box(tp, 0.22, 0.5, 0.18, s < 0 ? 0xffffff : 0x1a1a22, 0, 0.3, 0, { r: 0.04 }); box(tp, 0.18, 0.18, 0.18, 0xf3c9a2, 0, 0.65, 0, { r: 0.04 }); }
  S.smash = new THREE.Group(); S.smash.position.set(tx, CAKE_TOP, tz); p.add(S.smash); S.smash.visible = false;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.8, 0.55, 24), mat(0xfffaf2)); base.position.y = 0.28; S.smash.add(base);
  const r = rng(8);
  for (let k = 0; k < 14; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.35 + r() * 0.3, 10, 8), mat(k % 4 ? 0xfffaf2 : 0xff9cc0, { roughness: 0.5 })); const aa = r() * 6.3, d = 1.2 + r() * 1.4; b.position.set(Math.cos(aa) * d, 0.1 + r() * 0.2, Math.sin(aa) * d); b.scale.y = 0.5; S.smash.add(b); }
  S.cakeBits = debris(p, (i) => { const m = new THREE.Mesh(i % 3 ? new THREE.SphereGeometry(0.32, 8, 6) : new THREE.BoxGeometry(0.6, 0.5, 0.6), mat(i % 4 ? 0xfffaf2 : 0xff9cc0, { roughness: 0.5 })); m.castShadow = true; return m; }, 20);
  // frosting on the mayor (blobs on his hat and shoulders), hidden until he lands
  S.frost = [];
}
function rulesBoard(p) {
  const [x, z] = RULES;
  for (const s of [-1, 1]) box(p, 0.6, 14, 0.6, 0x8a5a3a, x + s * 12.6, 7, z, { r: 0.08 });
  box(p, 25.8, 10.8, 0.5, 0x9a6a43, x, 8.4, z - 0.1, { r: 0.1 });
  K.signBoard(p, 'TOWN RULES', x, 12.6, z + 0.2, 14, 2.4, { bg: '#2b3a67', fg: '#ffd34d' });
  ['pepper', 'flowers', 'cats'].forEach((k, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 8), new THREE.MeshStandardMaterial({ map: ruleTex(k), roughness: 0.7 })); m.position.set(x - 8 + i * 8, 7.2, z + 0.2); p.add(m); });
  box(p, 26.4, 0.6, 1.0, 0x8a5a3a, x, 14.0, z, { r: 0.06 });
}
function school(p) {
  const [x, z] = SCHOOL;
  K.shop(p, { x, z, W: 40, H: 18, D: 22, wall: 0xf2b07a, trim: 0xffffff, awning: [0x2f8fd6, 0xffffff], sign: 'SCHOOL', signBg: '#2f8fd6', signFg: '#ffffff' });
  // the roof: a parapet, air-con units, vents, a skylight, a flagpole, a ball and a frisbee stuck up there
  const ry = ROOF_Y, rz = z - 11;
  for (const [w, d, xx, zz] of [[40.8, 0.5, x, z + 0.15], [40.8, 0.5, x, z - 22.15], [0.5, 22.8, x - 20.15, rz], [0.5, 22.8, x + 20.15, rz]]) box(p, w, 1.2, d, 0xffffff, xx, ry + 0.6, zz, { r: 0.05 });
  const roofTop = new THREE.Mesh(new THREE.PlaneGeometry(40, 22), mat(0x9aa0a8, { roughness: 0.95 })); roofTop.rotation.x = -Math.PI / 2; roofTop.position.set(x, ry + 0.01, rz); roofTop.receiveShadow = true; p.add(roofTop);
  for (const [ax, az] of [[-12, -6], [10, -14]]) { box(p, 4, 2.6, 3, 0xd8dce2, x + ax, ry + 1.3, z + az, { r: 0.1 }); const f = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.2, 18), mat(0x5a6068)); f.position.set(x + ax, ry + 2.7, z + az); p.add(f); }
  for (const [vx, vz] of [[4, -4], [6, -5], [-4, -16]]) { const v = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 1.8, 10), mat(0xc0c4ca, { metalness: 0.4 })); v.position.set(x + vx, ry + 0.9, z + vz); p.add(v); }
  box(p, 6, 0.8, 4, 0x9fd3f2, x - 2, ry + 0.4, z - 12, { r: 0.1, matOpts: { roughness: 0.1, metalness: 0.2 } });
  box(p, 0.25, 12, 0.25, 0xdedede, x + 18, ry + 6, z - 2, { r: 0.04 }); box(p, 3.4, 2.2, 0.1, 0x2f8fd6, x + 16.2, ry + 10.8, z - 2, { r: 0.02 });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.6, 14, 10), mat(0xe0453a)); ball.position.set(x + 7, ry + 0.6, z - 3); p.add(ball);
  const fr = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.12, 20), mat(0xffd34d)); fr.position.set(x - 7, ry + 0.06, z - 8); p.add(fr);
  K.flowerBed(p, x - 12, z + 1.5, 8, 1.4, [0x4fae45]);   // no flowers in this town: just hedges
  K.bench(p, x + 14, z + 3, Math.PI, 0x2f8fd6);
}
function zoo(p) {
  const [x, z] = ZOO;
  const dirt = new THREE.Mesh(new THREE.PlaneGeometry(30, 24), mat(0xd8c08a, { roughness: 1 })); dirt.rotation.x = -Math.PI / 2; dirt.position.set(x, 0.05, z + 0.5); dirt.receiveShadow = true; p.add(dirt);
  const grassy = new THREE.Mesh(new THREE.CircleGeometry(7, 24), mat(0xb8c070, { roughness: 1 })); grassy.rotation.x = -Math.PI / 2; grassy.position.set(x + 7, 0.07, z + 4); p.add(grassy);
  const rock = mat(0xa89a88, { roughness: 0.95, flatShading: true });
  // the back wall of rocks, the big flat rock in the middle, a log, a water pool, two trees
  for (let k = 0; k < 8; k++) { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), rock); m.scale.set(4 + (k % 3), 5 + (k % 2) * 2, 3); m.position.set(x - 14 + k * 4, 3, z + 12); m.castShadow = true; m.receiveShadow = true; p.add(m); }
  const big = new THREE.Mesh(new THREE.BoxGeometry(9, ROCK_TOP, 7), rock); big.position.set(x - 3, ROCK_TOP / 2, z + 2); big.castShadow = true; big.receiveShadow = true; p.add(big);
  const bigTop = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), rock); bigTop.scale.set(5.6, 1.2, 4.4); bigTop.position.set(x - 3, ROCK_TOP - 1.1, z + 2); p.add(bigTop);
  const log = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 7, 10), mat(0x7a5236, { roughness: 0.95 })); log.rotation.z = Math.PI / 2; log.rotation.y = 0.4; log.position.set(x + 8, 0.8, z - 5); log.castShadow = true; p.add(log);
  const wp = new THREE.Mesh(new THREE.CircleGeometry(3, 20), mat(0x5ab0e0, { roughness: 0.15 })); wp.rotation.x = -Math.PI / 2; wp.position.set(x - 10, 0.09, z - 4); p.add(wp);
  K.leafyTree(p, x + 11, z + 9, 1.1, 5); K.leafyTree(p, x - 12, z + 8, 0.9, 6);
  // the bars along the front (z 37), a top rail, and the sign
  const bm = mat(0x2f4a3a, { metalness: 0.4, roughness: 0.4 });
  for (let bx = x - 15; bx <= x + 15; bx += 1.15) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 9.5, 6), bm); b.position.set(bx, 4.75, z - 11); p.add(b); }
  for (const yy of [0.4, 9.4]) box(p, 30.4, 0.3, 0.3, 0x2f4a3a, x, yy, z - 11, { r: 0.04 });
  for (const s of [-1, 1]) for (let bz = z - 11; bz <= z + 12; bz += 1.15) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 9.5, 6), bm); b.position.set(x + s * 15, 4.75, bz); p.add(b); }
  K.signBoard(p, 'LIONS', x, 11.6, z - 11.2, 7, 2.2, { bg: '#e0a040', fg: '#5a2a0a', border: '#ffffff' }, Math.PI);
  K.signBoard(p, 'ZOO', x - 22, 9, z - 14, 6, 2.6, { bg: '#3ecf8e', fg: '#ffffff', border: '#ffffff' }, Math.PI);
}
function streetAndTown(p, S) {
  K.roadX(p, -400, 400, 0, { w: 14, walk: 5 });
  // north side: houses and shops
  for (const [x, sd, rf, dr, seed] of [[-78, 0xffc8d8, 0xb5473a, 0x8e44ad, 8], [-52, 0xa8d8f0, 0x3a5a8a, 0xffd34d, 13], [6, 0xc8f0d0, 0x3a7a5a, 0xe0453a, 24], [40, 0xfff1c4, 0xb5473a, 0x2f8fd6, 3], [-200, 0xe8d8f8, 0x6a4a9a, 0xffd34d, 21]])
    K.cottage(p, { x, z: -22, siding: sd, roof: rf, door: dr, shutter: 0xffffff, seed, porch: true });
  K.shop(p, { x: 74, z: -14, W: 20, H: 15, D: 14, wall: 0xffe0b8, sign: 'DINER', signBg: '#e0453a', awning: [0xe0453a, 0xffffff] });
  K.shop(p, { x: -116, z: -14, W: 18, H: 14, D: 14, wall: 0xd8f0e8, sign: 'BAKERY', signBg: '#8e44ad', awning: [0xff9cc0, 0xffffff] });
  K.mailbox(p, MAILBOX[0], MAILBOX[1], 0, 0x2f5d8a);
  // south side
  for (const [x, sd, rf, dr, seed] of [[-10, 0xfff1c4, 0x3a7a5a, 0xe0453a, 31], [16, 0xffd0e0, 0x8e44ad, 0xffffff, 5]])
    K.cottage(p, { x, z: 30, ry: Math.PI, siding: sd, roof: rf, door: dr, shutter: 0xffffff, seed, porch: true });
  bigTree(p, TREE[0], TREE[1]);
  busStop(p, BUS[0], BUS[1]);
  waterTower(p, WTOWER[0], WTOWER[1]);
  pool(p, S); townHall(p); wedding(p, S); rulesBoard(p); school(p); zoo(p);
  for (const [x, s, k] of [[-40, 1.0, 2], [26, 1.0, 3], [92, 1.1, 1], [-84, 1.0, 4], [-170, 1.2, 1], [130, 1.0, 2]]) K.leafyTree(p, x, -13.2, s, k);
  for (const [x, s] of [[-36, 1.0], [70, 1.1], [130, 1.0], [-130, 1.1], [-178, 1.0]]) K.leafyTree(p, x, 14.0, s, 4);
  for (const x of [-140, -90, -60, -34, 12, 54, 92, 140]) K.lampPost(p, x, -8.8);
  for (const x of [-120, -80, -26, 58, 84, 124]) K.lampPost(p, x, 8.8);
  K.car(p, 2, 3.6, -Math.PI / 2, 0x2f8fd6); K.car(p, 140, -3.6, Math.PI / 2, 0xffd34d); K.car(p, -170, 3.6, -Math.PI / 2, 0xe0453a);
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
  for (let k = 0; k < 220; k++) { const x = (fr() - 0.5) * 900, z = (fr() - 0.5) * 900; if (Math.abs(z) < 90 && x > -230 && x < 200) continue; K.leafyTree(scene, x, z, 0.9 + fr() * 0.7, Math.floor(fr() * 9)); }
  cast(scene, S, [['mia', MIA], ['jog', JOG], ['mail', MAIL], ['granny', GRANNY], ['mayor', MAYOR], ['bride', BRIDE], ['groom', GROOM], ['iceman', ICEMAN],
    ['sw0', SWIM[0]], ['sw1', SWIM[1]]]);
  fxInto(scene, S);
  S.kit = S.pet(kitten()); S.lion = S.pet(lion());
  // props in hands
  S.bag = S.hold(S.mail, mailbag(), 'L', [0.2, -1.6, 0.4]);
  S.letter = S.hold(S.mail, letter(), 'R', [0, -2.15, 0.35], [1.2, 0, 0]);
  S.purse = S.hold(S.granny, handbag(), 'L', [0, -1.6, 0.1]);
  S.knife = S.hold(S.groom, (() => { const g = new THREE.Group(); box(g, 0.12, 1.4, 0.04, 0xdedede, 0, -0.5, 0, { r: 0.02, matOpts: { metalness: 0.7 } }); box(g, 0.16, 0.5, 0.12, 0xffffff, 0, 0.3, 0, { r: 0.03 }); return g; })(), 'R', [0, -2.2, 0.4], [1.3, 0, 0]);
  S.scoop = S.hold(S.iceman, cone(true), 'R', [0, -2.3, 0.5], [-0.3, 0, 0]);
  S.miaCone = S.hold(S.mia, cone(true), 'R', [0, -2.3, 0.45], [-0.2, 0, 0]);
  S.letters = debris(scene, () => letter(), 14);
  // the veil
  S.veil = box(S.bride.head, 1.6, 2.4, 0.1, 0xffffff, 0, 0.6, -0.75, { r: 0.04, matOpts: { transparent: true, opacity: 0.6 } });
  // frosting blobs that stay on the mayor
  S.frost = new THREE.Group(); S.mayor.head.add(S.frost);
  for (const [x, y, z, s] of [[0.3, 2.7, 0.2, 0.5], [-0.4, 2.2, 0.5, 0.35], [0.6, 1.3, 0.55, 0.3], [-0.5, 0.2, 0.62, 0.28]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(s, 10, 8), mat(0xfffaf2)); b.position.set(x, y, z); S.frost.add(b); }
  S.frost.visible = false;
  // the ice cream truck (a day version, lit inside)
  S.ice = makeTruck(scene, { night: false }); S.ice.T.position.set(ICE[0], 0, ICE[1]);
  S.iceLight = new THREE.PointLight(0xfff0dc, 0, 16, 1.3); S.iceLight.position.set(ICE[0] - 2.5, 7.4, ICE[1] - 1.8); scene.add(S.iceLight);
  // walkers
  S.fol = new Crowd(scene, Array.from({ length: 40 }, () => ({ x: 0, z: 0 })), { seed: 12, faces: ['neutral', 'smile', 'happy', 'shock', 'gasp'] });
  S.crowds = [S.fol];
  S.light = (x, z, k = 1, y = 0) => { S.sunAt(x, z, k); S.sun.position.y += y; S.sun.target.position.y = y; };
  S.reset = () => {
    S.hideCast(); S.fxClear(); S.letters.clear(); S.cakeBits.clear();
    for (const cw of S.crowds) cw.visible = false;
    S.cake.visible = true; S.smash.visible = false; S.frost.visible = false; S.iceLight.intensity = 0; S.veil.visible = true;
  };
  S.reset();
  return S;
}

// ======================= HOME (kitchen, Mia's room, the classroom, the principal's office) =======================
function room4(scene, cx, cz, { W, D, H, wall = 0xfff1d6, floor = 'wood', floorColor = 0xffffff, win = null }) {
  const g = new THREE.Group(); g.position.set(cx, 0, cz); scene.add(g);
  const wm = new THREE.MeshStandardMaterial({ color: wall, roughness: 0.9 });
  const add = (w, h, d, x, y, z, m = wm) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = false; b.receiveShadow = true; g.add(b); return b; };
  const fm = floor === 'wood' ? new THREE.MeshStandardMaterial({ map: K.woodTex(), color: floorColor, roughness: 0.6 })
    : floor === 'tile' ? new THREE.MeshStandardMaterial({ map: K.tileTex(10), color: floorColor, roughness: 0.6 })
      : new THREE.MeshStandardMaterial({ map: K.carpetTex(floor), roughness: 0.95 });
  add(W, 0.4, D, 0, -0.2, 0, fm);
  add(W, 0.6, D, 0, H + 0.3, 0, mat(0xfbfbf8));
  add(0.6, H, D, -W / 2, H / 2, 0); add(0.6, H, D, W / 2, H / 2, 0);
  const front = add(W, H, 0.6, 0, H / 2, D / 2);
  const bz = -D / 2;
  let sky = null;
  if (win) {
    const [wx, wy, ww, wh] = win;
    add(wx - ww / 2 + W / 2, H, 0.6, (-W / 2 + wx - ww / 2) / 2, H / 2, bz);
    add(W / 2 - wx - ww / 2, H, 0.6, (wx + ww / 2 + W / 2) / 2, H / 2, bz);
    add(ww, wy - wh / 2, 0.6, wx, (wy - wh / 2) / 2, bz);
    add(ww, H - wy - wh / 2, 0.6, wx, (H + wy + wh / 2) / 2, bz);
    for (const [w, h, x, y] of [[ww + 0.6, 0.4, wx, wy + wh / 2], [ww + 0.6, 0.4, wx, wy - wh / 2], [0.35, wh, wx - ww / 2, wy], [0.35, wh, wx + ww / 2, wy], [0.18, wh, wx, wy], [ww, 0.18, wx, wy]])
      box(g, w, h, 0.5, 0xffffff, x, y, bz + 0.05, { r: 0.03 });
    sky = new THREE.MeshBasicMaterial({ map: winTex(false), toneMapped: false });
    const sp = new THREE.Mesh(new THREE.PlaneGeometry(ww * 2.2, wh * 2.2), sky); sp.position.set(wx, wy, bz - 3); g.add(sp);
  } else add(W, H, 0.6, 0, H / 2, bz);
  box(g, W - 0.6, 0.8, 0.3, 0xffffff, 0, 0.4, bz + 0.4, { r: 0.03 });
  const night = (k) => { if (sky) { const t = winTex(k > 0.5); if (sky.map !== t) { sky.map = t; sky.needsUpdate = true; } } };
  return { g, front, sky, bz, night };
}
function kitchen(scene, S) {
  const [cx, cz] = KIT, W = 36, D = 32, H = 15;
  const R = room4(scene, cx, cz, { W, D, H, wall: 0xfff1d6, floor: 'tile', floorColor: 0xfff8ee, win: [-6, 8.4, 8, 6] });
  S.kitchenRoom = R;
  const g = R.g, bz = R.bz;
  // counter along the back wall, cupboards, the sink under the window, a stove with a pot, the fridge
  box(g, 26, 3.3, 3.1, 0x7fc6c0, -4, 1.65, bz + 1.85, { r: 0.08 });
  box(g, 26.4, 0.3, 3.5, 0xf4f4f0, -4, 3.45, bz + 1.95, { r: 0.05 });
  for (let x = -16; x <= 8; x += 3.2) box(g, 0.12, 0.6, 0.12, 0xd8d8d8, x, 2.6, bz + 3.45, { r: 0.03 });
  box(g, 7, 3.8, 1.6, 0x7fc6c0, -14, 10.4, bz + 1.1, { r: 0.08 }); box(g, 7, 3.8, 1.6, 0x7fc6c0, 3.8, 10.4, bz + 1.1, { r: 0.08 });
  box(g, 3.4, 0.2, 2.0, 0xb8c0c8, -6, 3.55, bz + 1.9, { r: 0.05, matOpts: { metalness: 0.5, roughness: 0.25 } });
  box(g, 4.2, 0.3, 2.6, 0x2a2a2e, 4, 3.62, bz + 1.9, { r: 0.05 });
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.8, 1.2, 16), mat(0xc0c4ca, { metalness: 0.6, roughness: 0.25 })); pot.position.set(4, 4.4, bz + 1.9); g.add(pot);
  box(g, 4.6, 8.4, 3.6, 0xf6f6f6, 13.4, 4.2, bz + 2.0, { r: 0.2 }); box(g, 0.2, 2.6, 0.25, 0xc8ccd2, 11.4, 5.4, bz + 3.85, { r: 0.06 });
  box(g, 4.62, 0.08, 3.62, 0xd8d8d8, 13.4, 5.8, bz + 2.0, { r: 0.02 });
  // the dining table, four chairs (two at the back, one at each end), the spaghetti
  const [tx, tz] = TABLE;
  K.table(scene, tx, tz, { W: 10, D: 6, H: 3.4, color: 0x9a6a43, cloth: 0xffffff });
  S.chairs = [];
  for (const [x, z, ry] of [[-2.4, -4.0, 0], [2.4, -4.0, 0], [-6.6, 0, Math.PI / 2], [6.6, 0, -Math.PI / 2]]) S.chairs.push(K.chair(scene, tx + x, tz + z, ry, 0xc0703a));
  box(scene, 2.2, 0.6, 2.2, 0xff8fb0, tx - 6.6, 2.78, tz, { r: 0.25 });   // Mia's booster cushion
  S.spag = new THREE.Group(); S.spag.position.set(tx, TOP, tz); S.spag.scale.setScalar(0.72); scene.add(S.spag);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 1.4, 1.0, 28, 1, true), mat(0xffffff, { side: THREE.DoubleSide, roughness: 0.3 })); bowl.position.y = 0.5; S.spag.add(bowl);
  const bb = new THREE.Mesh(new THREE.CircleGeometry(1.4, 24), mat(0xffffff)); bb.rotation.x = -Math.PI / 2; bb.position.y = 0.02; S.spag.add(bb);
  const nd = new THREE.Mesh(new THREE.SphereGeometry(1.85, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xf2d27a, { roughness: 0.7 })); nd.scale.y = 0.55; nd.position.y = 0.75; S.spag.add(nd);
  const sauce = new THREE.Mesh(new THREE.SphereGeometry(1.1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xc8321e, { roughness: 0.5 })); sauce.scale.y = 0.4; sauce.position.y = 1.3; S.spag.add(sauce);
  for (const [x, z] of [[0.4, 0.3], [-0.5, -0.2], [0.1, -0.6], [-0.3, 0.6]]) { const mb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), mat(0x7a3a1e)); mb.position.set(x, 1.55, z); S.spag.add(mb); }
  S.plates = new THREE.Group(); scene.add(S.plates);
  for (const [x, z] of [[-2.4, -1.8], [2.4, -1.8], [-3.6, 0.6], [3.6, 0.6]]) { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.75, 0.1, 24), mat(0xffffff, { roughness: 0.3 })); pl.position.set(tx + x, TOP + 0.05, tz + z); S.plates.add(pl); }
  // the splat: noodles everywhere, sauce on the tablecloth (hidden until Dad and Mia land in it)
  S.splat = new THREE.Group(); S.splat.position.set(tx, TOP, tz); scene.add(S.splat); S.splat.visible = false;
  const r = rng(6);
  for (let k = 0; k < 9; k++) { const s = new THREE.Mesh(new THREE.CircleGeometry(0.5 + r() * 0.6, 16), mat(0xc8321e, { roughness: 0.5 })); s.rotation.x = -Math.PI / 2; s.position.set((r() - 0.5) * 8, 0.03 + k * 0.002, (r() - 0.5) * 4.6); S.splat.add(s); }
  for (let k = 0; k < 26; k++) { const n = new THREE.Mesh(new THREE.TorusGeometry(0.4 + r() * 0.4, 0.06, 5, 12, Math.PI * (0.6 + r())), mat(0xf2d27a)); n.rotation.set(-Math.PI / 2 + (r() - 0.5) * 0.4, 0, r() * 6.3); n.position.set((r() - 0.5) * 8.4, 0.08, (r() - 0.5) * 5); S.splat.add(n); }
  const tipped = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 1.4, 1.0, 28, 1, true), mat(0xffffff, { side: THREE.DoubleSide, roughness: 0.3 })); tipped.position.set(3.2, 0.9, 1.2); tipped.rotation.set(0.3, 0, 1.3); S.splat.add(tipped);
  S.noodles = debris(scene, () => new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.07, 5, 12, Math.PI * 1.2), mat(0xf2d27a)), 26);
  S.sauceBits = debris(scene, () => new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), mat(0xc8321e)), 12);
  // a wall clock, a picture of the family, a rug under the table
  K.frame(g, 10, 10.5, bz + 0.4, 4.0, 2.8, 0x8a5a3a, '#ff9cc0');
  K.rug(scene, tx, tz, 16, 10, 0x5fb8e8);
  S.kitLamp = new THREE.PointLight(0xffd8a0, 0, 26, 1.5); S.kitLamp.position.set(tx, 12, tz); scene.add(S.kitLamp);
  const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.8, 1.4, 18, 1, true), new THREE.MeshStandardMaterial({ color: 0xffe0a0, emissive: 0xffc070, emissiveIntensity: 0.6, side: THREE.DoubleSide })); lampShade.position.set(tx, 12.4, tz); scene.add(lampShade);
  box(scene, 0.08, 2.0, 0.08, 0x3a3a3a, tx, 14, tz, { r: 0.02 });
}
function bedroom(scene, S) {
  const [cx, cz] = BEDR, W = 28, D = 22, H = 14;
  const R = room4(scene, cx, cz, { W, D, H, wall: 0xffd6e6, floor: '#b68cf0', win: [6, 8.0, 7, 5.6] });
  S.bedRoom = R;
  const g = R.g, bz = R.bz;
  // the bed: frame, mattress, a blanket, a pillow, the headboard
  const [bx, bzz] = BEDP;
  box(scene, 5.4, 1.4, 9.0, 0xffffff, bx, 0.7, bzz, { r: 0.12 });
  box(scene, 5.0, 1.0, 8.4, 0xffffff, bx, BED_TOP - 0.5, bzz, { r: 0.2 });
  S.blanket = box(scene, 5.2, 0.35, 5.4, 0xff9cc0, bx, BED_TOP + 0.1, bzz + 1.4, { r: 0.15 });
  box(scene, 3.0, 0.7, 1.6, 0xffffff, bx, BED_TOP + 0.35, bzz - 3.4, { r: 0.3 });
  box(scene, 5.6, 4.8, 0.5, 0xffffff, bx, 2.4, bz + 0.5, { r: 0.12 });
  // the nightstand: a lamp and Dad's photo
  box(scene, 2.4, 2.6, 2.2, 0xffffff, bx + 4.4, 1.3, bz + 1.6, { r: 0.08 });
  const lp = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 0.9, 12), new THREE.MeshStandardMaterial({ color: 0xfff1c8, emissive: 0xffd890, emissiveIntensity: 0.25 })); lp.position.set(bx + 5.0, 3.5, bz + 1.4); scene.add(lp);
  box(scene, 0.12, 0.9, 0.12, 0xd8d8d8, bx + 5.0, 2.9, bz + 1.4, { r: 0.03 });
  S.dadPhoto = frameWith(scene, photoTex('dad'), bx + 3.9, 3.55, bz + 1.6, 1.4, 1.4, -0.3, 0xffd34d);
  S.bedLamp = new THREE.PointLight(0xffc880, 0, 22, 1.5); S.bedLamp.position.set(bx + 3.0, 7.0, bz + 4.0); scene.add(S.bedLamp);
  S.moon = new THREE.PointLight(0x8fa8ff, 0, 30, 1.2); S.moon.position.set(cx + 6, 9, bz + 2); scene.add(S.moon);
  // cat drawings on the walls, a cat poster, the calendar of red Xs, a cat plush, a dresser, a rug
  for (const [k, x, y] of [[0, cx - 2, 9.2], [1, cx + 0.8, 6.8], [2, cx - 5.6, 6.6]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshStandardMaterial({ map: drawingTex(k), roughness: 0.8 })); m.position.set(x, y, bz + 0.33); m.rotation.z = (k - 1) * 0.08; scene.add(m); }
  S.cal = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 3.5), new THREE.MeshStandardMaterial({ map: calTex(), roughness: 0.8 })); S.cal.position.set(cx + 13.6, 7.2, -3.0); S.cal.rotation.y = -Math.PI / 2; scene.add(S.cal);
  box(scene, 5, 4.2, 2.4, 0xffffff, cx + 11.5, 2.1, 5.5, { r: 0.1 }); for (const y of [1.2, 2.6]) box(scene, 0.8, 0.2, 0.2, 0xffd34d, cx + 10.2, y, 5.5, { r: 0.05 }).rotation.y = Math.PI / 2;
  K.rug(scene, cx + 2, 2, 9, 6, 0xffffff);
  S.plushPet = (new Pet({ kind: 'cat', fur: 0xff9cc0, belly: 0xffffff, ear: 0xff9cc0, collar: 0xffd34d, tag: null, scale: 0.34 }));
  S.roomLamp = new THREE.PointLight(0xffe6d0, 26, 30, 1.4); S.roomLamp.position.set(cx, 12, 2); scene.add(S.roomLamp);
}
function classroom(scene, S) {
  const [cx, cz] = CLASS, W = 40, D = 30, H = 15;
  const R = room4(scene, cx, cz, { W, D, H, wall: 0xfff4d6, floor: 'tile', floorColor: 0xe8f0ff, win: [13, 8.4, 8, 6] });
  const bz = R.bz;
  const board = new THREE.Mesh(new THREE.PlaneGeometry(16, 7), new THREE.MeshStandardMaterial({ map: chalkTex(), roughness: 0.9 })); board.position.set(cx - 4, 8.0, bz + 0.46); scene.add(board);
  box(scene, 16.8, 7.8, 0.3, 0x8a5a3a, cx - 4, 8.0, bz + 0.25, { r: 0.05 }); box(scene, 16, 0.3, 0.6, 0x8a5a3a, cx - 4, 4.2, bz + 0.6, { r: 0.04 });
  // the alphabet strip, a clock, a world map, cubbies along the side wall
  K.signBoard(scene, 'A B C D E F G H I J K L M', cx - 4, 13.2, bz + 0.35, 24, 1.2, { bg: '#ffd34d', fg: '#2b3a67' });
  { const ck = new THREE.Mesh(new THREE.CircleGeometry(1.0, 30), mat(0xffffff)); ck.position.set(cx + 7, 12.6, bz + 0.36); scene.add(ck); }
  for (let k = 0; k < 6; k++) box(scene, 0.5, 2.4, 2.4, [0xe0453a, 0x2f8fd6, 0xffd34d, 0x3ecf8e, 0xff6f91, 0x8e44ad][k], cx - W / 2 + 0.6, 1.2, cz - 8 + k * 2.6, { r: 0.05 });
  // the teacher's desk with an apple
  box(scene, 7, 3.4, 3.4, 0x9a6a43, cx + 8, 1.7, bz + 5.5, { r: 0.08 });
  const ap = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 10), mat(0xe0453a, { roughness: 0.35 })); ap.position.set(cx + 9.8, 3.8, bz + 5.2); scene.add(ap);
  // student desks + chairs (kids face -z)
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
function office(scene, S) {
  const [cx, cz] = OFFICE, W = 28, D = 22, H = 14;
  const R = room4(scene, cx, cz, { W, D, H, wall: 0xdfe8d8, floor: '#7a5a8a', win: [-5, 8.2, 8, 6] });
  const bz = R.bz;
  // the desk (faces +z), the nameplate, a mug, a lamp, papers; the big swivel chair behind it
  const [dx, dz] = PDESK;
  box(scene, 9, 3.4, 4, 0x6a3a1e, dx, 1.7, dz, { r: 0.08 });
  box(scene, 9.4, 0.25, 4.4, 0x5a2e16, dx, 3.5, dz, { r: 0.05 });
  const np = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.75), new THREE.MeshStandardMaterial({ map: nameTex('PRINCIPAL'), roughness: 0.4, metalness: 0.3 })); np.position.set(dx, 4.05, dz + 1.82); np.rotation.x = -0.35; scene.add(np);
  box(scene, 3.1, 0.8, 0.3, 0x2a1a10, dx, 3.95, dz + 1.7, { r: 0.04 }).rotation.x = -0.35;
  for (let k = 0; k < 3; k++) box(scene, 1.4, 0.06, 1.9, 0xffffff, dx - 2.8 + k * 0.1, 3.68 + k * 0.06, dz - 0.4, { r: 0.01 }).rotation.y = k * 0.1;
  S.pchair = new THREE.Group(); S.pchair.position.set(dx, 0, dz - 3.6); scene.add(S.pchair);
  box(S.pchair, 3.6, 0.8, 3.4, 0x1a1a22, 0, 2.6, 0, { r: 0.3 });
  box(S.pchair, 3.6, 4.6, 0.8, 0x1a1a22, 0, 5.0, -1.5, { r: 0.35 });
  for (const s of [-1, 1]) box(S.pchair, 0.5, 1.2, 2.6, 0x1a1a22, s * 1.9, 3.4, 0, { r: 0.15 });
  box(S.pchair, 0.4, 2.2, 0.4, 0x6a6a72, 0, 1.2, 0, { r: 0.06 });
  for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; box(S.pchair, 1.6, 0.25, 0.3, 0x6a6a72, Math.cos(a) * 0.8, 0.3, Math.sin(a) * 0.8, { r: 0.05 }).rotation.y = -a; }
  S.pseat = 3.0;
  // diplomas, a bookshelf, a flag, a plant
  for (const x of [cx + 6, cx + 10]) { box(scene, 2.4, 1.8, 0.15, 0x2a1a10, x, 9, bz + 0.35, { r: 0.03 }); const d = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.4), mat(0xfff8e0)); d.position.set(x, 9, bz + 0.44); scene.add(d); }
  box(scene, 6, 9, 2, 0x8a5a3a, cx + 10, 4.5, bz + 1.2, { r: 0.06 });
  for (const y of [2.2, 4.4, 6.6]) K.shelf(scene, cx + 10, y, bz + 1.6, 5.4, 6, Math.round(y * 3));
  box(scene, 0.15, 9, 0.15, 0xd8b060, cx - 12, 4.5, bz + 2, { r: 0.03 }); box(scene, 3, 2, 0.08, 0x2f8fd6, cx - 10.5, 7.6, bz + 2, { r: 0.02 });
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.6, 1.4, 14), mat(0xd8692a)); pot.position.set(cx - 11, 0.7, cz + 4); scene.add(pot);
  for (const [x, y, z] of [[0, 2.0, 0], [0.5, 2.6, 0.3], [-0.5, 2.4, -0.2]]) { const l = new THREE.Mesh(new THREE.IcosahedronGeometry(0.8, 0), mat(0x4fae45, { flatShading: true })); l.position.set(cx - 11 + x, y, cz + 4 + z); scene.add(l); }
  S.offLamp = new THREE.PointLight(0xfff0d8, 26, 30, 1.4); S.offLamp.position.set(cx, 12, 2); scene.add(S.offLamp);
}
export function makeHome() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.background = new THREE.Color(0xbfe4ff);
  S.hemi = new THREE.HemisphereLight(0xfff4e0, 0x8a6a4a, 1.2); scene.add(S.hemi);
  S.sun = new THREE.DirectionalLight(0xfff0d6, 1.6); S.sun.castShadow = true; S.sun.shadow.mapSize.set(2048, 2048);
  Object.assign(S.sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 100 }); scene.add(S.sun); scene.add(S.sun.target);
  S.fill = new THREE.PointLight(0xffe8c8, 34, 40, 1.4); scene.add(S.fill);
  S.light = (x, z) => { S.sun.position.set(x + 14, 28, z + 24); S.sun.target.position.set(x, 0, z); S.fill.position.set(x, 11, z + 6); };
  kitchen(scene, S); bedroom(scene, S); classroom(scene, S); office(scene, S);
  cast(scene, S, [['mia', MIA], ['me', ME], ['mom', MOM], ['dad', DAD], ['principal', PRINCIPAL], ['teacher', TEACHER],
    ...CLASSKIDS.map((o, i) => ['k' + i, o])]);
  S.kids = CLASSKIDS.map((_, i) => S['k' + i]);
  S.plush = S.pet(S.plushPet);
  fxInto(scene, S);
  S.kit = S.pet(kitten());
  S.deskPack = backpack(); scene.add(S.deskPack); S.deskPack.visible = false;
  S.mug = S.hold(S.principal, mug(), 'R', [0, -2.25, 0.45]);
  S.chalk = S.hold(S.teacher, (() => { const g = new THREE.Group(); box(g, 0.14, 0.5, 0.14, 0xffffff, 0, 0, 0, { r: 0.03 }); return g; })(), 'R', [0, -2.2, 0.3]);
  S.wallet = S.hold(S.dad, wallet(), 'R', [0, -2.4, 0.7], [-1.2, 0, 0]); S.wallet.scale.setScalar(0.55);
  S.dadNoodles = new THREE.Group(); S.dad.head.add(S.dadNoodles); S.dadNoodles.position.set(0, 1.7, 0);
  for (let k = 0; k < 7; k++) { const n = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.06, 5, 12, Math.PI * 1.4), mat(0xf2d27a)); n.position.set((k - 3) * 0.18, 0.05 + (k % 2) * 0.12, (k % 3 - 1) * 0.25); n.rotation.set(0, k, (k - 3) * 0.4); S.dadNoodles.add(n); }
  S.props.push(S.dadNoodles);
  S.dadSauce = box(S.dad.head, 0.42, 0.26, 0.06, 0xc8321e, -0.42, -0.25, 0.64, { r: 0.1 }); S.props.push(S.dadSauce);
  S.miaSauce = box(S.mia.head, 0.36, 0.24, 0.06, 0xc8321e, 0.45, -0.3, 0.64, { r: 0.1 }); S.props.push(S.miaSauce);
  S.setNight = (k) => {
    S.hemi.intensity = lerp(1.2, 0.5, k); S.sun.intensity = lerp(1.6, 0.25, k); S.fill.intensity = lerp(34, 10, k);
    S.hemi.color.setHex(k > 0.5 ? 0x9aa8e0 : 0xfff4e0);
    for (const R of [S.kitchenRoom, S.bedRoom]) R.night(k);
  };
  S.reset = () => {
    S.hideCast(); S.fxClear(); S.noodles.clear(); S.sauceBits.clear();
    S.setNight(0); S.bedLamp.intensity = 0; S.moon.intensity = 0; S.kitLamp.intensity = 0; S.roomLamp.intensity = 26;
    S.spag.visible = true; S.splat.visible = false; S.plates.visible = true; S.deskPack.visible = false; S.pchair.rotation.y = 0;
  };
  S.reset();
  return S;
}

// ======================= THE ROAD (night, a thousand miles away) =======================
function bigRig(p) {
  const g = new THREE.Group(); p.add(g);
  const red = 0xc8322a, chrome = { metalness: 0.8, roughness: 0.2 };
  box(g, 42, 1.2, 4.6, 0x2a2a2e, -14, 2.4, 0, { r: 0.1 });
  // the trailer
  box(g, 30, 11, 8.4, 0xf2f2f2, -19, 8.7, 0, { r: 0.15 });
  for (const s of [-1, 1]) { box(g, 30.02, 0.7, 0.05, 0x2f8fd6, -19, 5.0, s * 4.22, { r: 0.02, cast: false }); box(g, 30.02, 0.35, 0.05, 0xc8322a, -19, 4.3, s * 4.22, { r: 0.02, cast: false }); }
  // the cab: a floor, a back wall, a roof, the driver's side wall, the passenger door (hidden to look in), the dash and the windshield
  const cab = new THREE.Group(); g.add(cab);
  const cm = mat(red, { roughness: 0.4, metalness: 0.2 });
  const add = (w, h, d, x, y, z, m = cm) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; cab.add(b); return b; };
  add(8.6, 0.4, 8.0, 2.7, 4.2, 0, mat(0x3a3a40));              // floor (y 4.4)
  add(0.4, 8.4, 8.0, -1.6, 8.4, 0);                             // back wall
  add(9.0, 0.5, 8.4, 2.6, 12.6, 0);                             // roof
  add(2.4, 1.6, 8.0, 0.6, 13.6, 0);                             // the sleeper's top fairing
  const side = (z) => { const s = new THREE.Group(); cab.add(s);
    const a = (w, h, x, y) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.3), cm); b.position.set(x, y, z); b.castShadow = true; s.add(b); };
    a(8.8, 3.6, 2.6, 6.2); a(3.4, 4.6, 0.1, 10.3); a(0.6, 4.6, 7.0, 10.3); a(8.8, 0.6, 2.6, 12.3);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 4.0), new THREE.MeshStandardMaterial({ color: 0x1d2a3d, transparent: true, opacity: 0.25, roughness: 0.1 })); gl.position.set(4.7, 10.1, z); s.add(gl);
    box(s, 0.8, 0.3, 0.3, 0xdedede, 4.6, 7.4, z + Math.sign(z) * 0.2, { r: 0.05 });
    return s; };
  side(-4.0); const door = side(4.0);
  add(1.4, 3.4, 8.0, 7.4, 6.1, 0, mat(0x2a2a30));               // the dashboard (top y 7.8)
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(8.0, 4.4), new THREE.MeshStandardMaterial({ color: 0x9fc0e0, transparent: true, opacity: 0.12, roughness: 0.05, side: THREE.DoubleSide }));
  glass.position.set(7.8, 10.0, 0); glass.rotation.y = Math.PI / 2; glass.rotation.x = 0; cab.add(glass);
  for (const s of [-1, 1]) add(0.5, 4.6, 0.5, 7.8, 10.0, s * 3.85);
  // the hood, the grille, the bumper, the headlights, the stacks, the tanks
  add(5.2, 3.6, 7.2, 10.8, 5.8, 0); const hood = add(5.0, 0.6, 6.6, 10.8, 7.7, 0); hood.rotation.z = -0.08;
  box(g, 0.3, 3.2, 4.4, 0xdedede, 13.45, 5.8, 0, { r: 0.05, matOpts: chrome });
  for (let k = 0; k < 6; k++) box(g, 0.35, 0.12, 4.0, 0x8a8a8a, 13.5, 4.5 + k * 0.5, 0, { r: 0.02 });
  box(g, 0.8, 1.0, 8.2, 0xdedede, 13.6, 3.4, 0, { r: 0.2, matOpts: chrome });
  S_HL.length = 0;
  for (const s of [-1, 1]) { const hl = box(g, 0.3, 0.9, 1.3, 0xfff7dd, 13.45, 5.6, s * 2.9, { r: 0.12, matOpts: { emissive: 0xfff3d0, emissiveIntensity: 2.5 } }); S_HL.push(hl); }
  for (const s of [-1, 1]) {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 12, 12), mat(0xdedede, chrome)); st.position.set(-1.0, 9.6, s * 4.4); g.add(st);
    const tk = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 4.2, 18), mat(0xdedede, chrome)); tk.rotation.z = Math.PI / 2; tk.position.set(3.2, 3.2, s * 3.6); g.add(tk);
  }
  // wheels
  const wg = new THREE.CylinderGeometry(1.6, 1.6, 1.2, 22); wg.rotateX(Math.PI / 2);
  const wheels = [];
  for (const [x, z] of [[10.6, 3.9], [10.6, -3.9], [-4.6, 3.9], [-4.6, -3.9], [-8.2, 3.9], [-8.2, -3.9], [-26, 3.9], [-26, -3.9], [-29.6, 3.9], [-29.6, -3.9]]) {
    const w = new THREE.Mesh(wg, mat(0x16181d, { roughness: 0.9 })); w.position.set(x, 1.6, z); w.castShadow = true; g.add(w); wheels.push(w);
    const h = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 1.25, 14).rotateX(Math.PI / 2), mat(0xdedede, chrome)); h.position.set(x, 1.6, z); g.add(h);
  }
  // inside: two seats, the steering wheel, glowing gauges, Mia's photo on the dash, a little tree air freshener, the sleeper's curtain
  for (const z of [-1.9, 1.9]) { add(2.6, 1.4, 2.6, 3.6, 5.3, z, mat(0x4a3a2a)); add(0.7, 3.6, 2.6, 2.0, 7.4, z, mat(0x4a3a2a)); }
  const sw = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.12, 8, 24), mat(0x1a1a1e)); sw.position.set(6.3, 8.3, -1.9); sw.rotation.y = Math.PI / 2; sw.rotation.x = 0; sw.rotation.z = 0; cab.add(sw);
  sw.rotation.set(0, Math.PI / 2, 0); sw.rotateX(0.5);
  for (const z of [-2.4, -1.4]) { const gz = new THREE.Mesh(new THREE.CircleGeometry(0.3, 16), new THREE.MeshBasicMaterial({ color: 0x7ff0c0, toneMapped: false })); gz.position.set(6.68, 7.4, z); gz.rotation.y = -Math.PI / 2; cab.add(gz); }
  const ph = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshStandardMaterial({ map: photoTex('mia'), roughness: 0.6 })); ph.position.set(7.0, 8.4, 0.4); ph.rotation.set(0, -Math.PI / 2, 0); ph.rotateX(-0.25); cab.add(ph);
  const tree = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.8, 4), mat(0x3ecf8e)); tree.position.set(6.6, 11.2, 0.2); cab.add(tree);
  box(cab, 0.15, 6.8, 7.4, 0x2f5a8a, 0.4, 8.6, 0, { r: 0.05 });
  const dome = new THREE.PointLight(0xffd59a, 10, 14, 1.4); dome.position.set(3.6, 11.6, 0); cab.add(dome);
  const dash = new THREE.PointLight(0x7fe0ff, 3, 6, 1.6); dash.position.set(6.4, 8.2, -1.6); cab.add(dash);
  const beam = new THREE.SpotLight(0xfff0d0, 0, 120, 0.42, 0.6, 1.2); beam.position.set(14, 5.8, 0); g.add(beam); g.add(beam.target); beam.target.position.set(60, 0, 0);
  return { g, door, dome, beam, wheels, cab };
}
const S_HL = [];
function cactus(p, x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); p.add(g);
  const cm = mat(0x2f6a4a, { roughness: 0.9 });
  const t = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.7, 7, 10), cm); t.position.y = 3.5; g.add(t);
  for (const sx of [-1, 1]) { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 2.6, 8), cm); a.position.set(sx * 1.3, 4 + sx * 0.6, 0); g.add(a); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 1.4, 8), cm); b.rotation.z = Math.PI / 2; b.position.set(sx * 0.8, 2.8 + sx * 0.6, 0); g.add(b); }
}
export function makeRoad() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  S.sky = skyDome(scene, 0x070b26, 0x3a2a64); S.sky.scale.setScalar(3.5);
  scene.fog = new THREE.Fog(0x2a2050, 300, 1500);
  stars(scene, 900, 7);
  S.hemi = new THREE.HemisphereLight(0x6a7ac0, 0x2a2038, 0.75); scene.add(S.hemi);
  S.sun = new THREE.DirectionalLight(0xa8bcff, 0.9); S.sun.castShadow = true; S.sun.shadow.mapSize.set(2048, 2048);
  Object.assign(S.sun.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, near: 1, far: 400 }); scene.add(S.sun); scene.add(S.sun.target);
  S.light = (x, z) => { S.sun.position.set(x - 80, 120, z + 60); S.sun.target.position.set(x, 0, z); };
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xfff4d0, transparent: true, depthWrite: false, fog: false, toneMapped: false })); moon.position.set(-300, 260, -700); moon.scale.set(160, 160, 1); scene.add(moon);
  const mdisk = new THREE.Mesh(new THREE.CircleGeometry(34, 40), new THREE.MeshBasicMaterial({ color: 0xfff6dc, fog: false, toneMapped: false })); mdisk.position.set(-300, 260, -702); mdisk.lookAt(0, 0, 0); scene.add(mdisk);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), mat(0x5a4a5a, { roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  // the highway
  const hw = new THREE.Mesh(new THREE.PlaneGeometry(4000, 18), mat(0x2a2a33, { roughness: 0.9 })); hw.rotation.x = -Math.PI / 2; hw.position.set(0, 0.03, HWY_Z); hw.receiveShadow = true; scene.add(hw);
  for (let x = -1000; x < 1000; x += 12) box(scene, 5, 0.06, 0.4, 0xffd34d, x, 0.07, HWY_Z, { r: 0, cast: false });
  for (const s of [-1, 1]) box(scene, 2000, 0.06, 0.35, 0xffffff, 0, 0.07, HWY_Z + s * 8.2, { r: 0, cast: false });
  // the truck stop: the lot, the diner with its neon sign, lamp posts with warm light
  const lot = new THREE.Mesh(new THREE.PlaneGeometry(140, 46), mat(0x34343c, { roughness: 0.95 })); lot.rotation.x = -Math.PI / 2; lot.position.set(0, 0.02, -10); lot.receiveShadow = true; scene.add(lot);
  for (let x = -60; x <= 60; x += 14) box(scene, 0.3, 0.05, 10, 0xffffff, x, 0.05, -12, { r: 0, cast: false });
  const diner = new THREE.Group(); diner.position.set(-6, 0, -38); scene.add(diner);
  box(diner, 40, 12, 16, 0xe8e0d0, 0, 6, -8, { r: 0.1 });
  for (let k = 0; k < 6; k++) box(diner, 5, 4, 0.2, 0xffd890, -15 + k * 6, 5.5, 0.1, { r: 0.02, matOpts: { emissive: 0xffc870, emissiveIntensity: 1.4 } });
  box(diner, 41, 1.2, 1.4, 0x2f8fd6, 0, 12.3, 0.5, { r: 0.05 });
  const neon = new THREE.Mesh(new THREE.PlaneGeometry(22, 5.5), new THREE.MeshBasicMaterial({ map: neonTex(), toneMapped: false })); neon.position.set(0, 16.4, 0.2); diner.add(neon);
  box(diner, 23, 6.3, 0.4, 0x1a1030, 0, 16.4, -0.1, { r: 0.1 });
  for (const s of [-1, 1]) box(diner, 0.4, 4, 0.4, 0x3a3a44, s * 8, 13.2, -0.1, { r: 0.05 });
  for (const [x, z] of [[-40, -2], [24, -2], [52, 4]]) {
    box(scene, 0.4, 14, 0.4, 0x3a3a44, x, 7, z, { r: 0.05 }); box(scene, 2.4, 0.4, 1.0, 0x3a3a44, x + 1, 14, z, { r: 0.05 });
    const b = box(scene, 1.4, 0.2, 0.8, 0xfff0c0, x + 1.6, 13.75, z, { r: 0.03, matOpts: { emissive: 0xffd080, emissiveIntensity: 2.0 } });
    const l = new THREE.PointLight(0xffc070, 46, 40, 1.4); l.position.set(x + 1.6, 13, z); scene.add(l);
  }
  // the mile sign
  { const [x, z] = MILE; const gsg = new THREE.Group(); gsg.position.set(x, 0, z); gsg.rotation.y = Math.PI / 2; scene.add(gsg);
    for (const s of [-1, 1]) box(gsg, 0.3, 9.6, 0.3, 0x8a8a92, s * 3.2, 4.8, -0.2, { r: 0.04 });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(8, 5), new THREE.MeshStandardMaterial({ map: mileTex(), roughness: 0.5, emissive: 0xffffff, emissiveMap: mileTex(), emissiveIntensity: 0.25 })); m.position.y = 9; gsg.add(m); }
  // the desert: cacti, rocks, mesas far away
  const r = rng(17);
  for (let k = 0; k < 70; k++) { const x = (r() - 0.5) * 700, z = -60 - r() * 300; cactus(scene, x, z, 0.8 + r() * 0.8); }
  for (let k = 0; k < 40; k++) { const x = (r() - 0.5) * 700, z = 40 + r() * 300; cactus(scene, x, z, 0.8 + r() * 0.8); }
  for (let k = 0; k < 12; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(80 + r() * 120, 40 + r() * 50, 60), mat(0x3a2a4a, { roughness: 1, flatShading: true })); m.position.set(-700 + k * 130, 20, -700 - r() * 200); scene.add(m); }
  // Dad's rig
  S.rig = bigRig(scene); S.rig.g.position.set(RIG[0], 0, RIG[1]);
  S.hl = S_HL.slice();
  cast(scene, S, [['mia', MIA], ['dad', DAD]]);
  fxInto(scene, S);
  S.kit = S.pet(kitten());
  S.sandwich = S.hold(S.dad, (() => { const g = new THREE.Group(); box(g, 1.0, 0.18, 0.8, 0xf2d6a0, 0, 0, 0, { r: 0.05 }); box(g, 1.04, 0.12, 0.84, 0x4fae45, 0, 0.13, 0, { r: 0.03 }); box(g, 1.0, 0.18, 0.8, 0xf2d6a0, 0, 0.27, 0, { r: 0.05 }); return g; })(), 'R', [0, -2.2, 0.5]);
  S.reset = () => {
    S.hideCast(); S.fxClear();
    S.rig.g.position.set(RIG[0], 0, RIG[1]); S.rig.g.rotation.set(0, 0, 0); S.rig.door.visible = true; S.rig.beam.intensity = 0; S.rig.dome.intensity = 10;
  };
  S.reset();
  return S;
}
