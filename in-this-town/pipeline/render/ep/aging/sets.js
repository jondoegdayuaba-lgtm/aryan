// Sets for "In This Town - Screen Time" (Part 25).
// 'town': our street, the school (with a clock tower), its field for gym class, a picnic table for lunch, the park (kites,
//         a bike path, a grassy hill for the sunset) and Grandma Rose's pink cottage with a big front lawn. People get one
//         year older every time they check their phone (a puff and an orange "+1 YEAR"); looking up takes a year back
//         (a sparkle and a green "-1 YEAR"). Day to sunset.
// 'home': our kitchen (the fridge with its freezer full of phones, the dining table, the armchair, the front door), and
//         Max's bedroom (x 58..82) for the morning montage.
import * as THREE from 'three';
import { box, mat, rng, clamp, lerp, canvasTex, glowSprite } from '/src/lib.js';
import { Character } from '/src/char.js';
import { Crowd } from '/src/crowd.js';
import * as K from '/src/kit.js';

// ---------- looks ----------
export const ME = { roblox: true, skin: 0xf3c9a2, hair: 0x4a2a17, hairStyle: 'spiky', shirt: 0x3ecf8e, hoodie: true, pants: 0x2a2f3a, jeans: true,
  sneakers: 0x2f8fd6, sole: 0xffffff, scale: 0.86 };
export const MAX_HAIR = 0x5a3a1e;
export const MAX = { roblox: true, skin: 0xf3c9a2, hair: MAX_HAIR, hairStyle: 'messy', shirt: 0xe0453a, hoodie: true, pants: 0x2a3a5a, jeans: true,
  sneakers: 0xffffff, sole: 0xe0453a, scale: 0.97 };
const MOM = { roblox: true, skin: 0xf6d2b0, hair: 0x7a3a1a, hairStyle: 'long', shirt: 0x5fb8e8, pants: 0x3c3a5c, shoes: 0xd94a3d, sole: 0xffffff, scale: 0.98 };
export const DAD_HAIR = 0x3a2618;
const DAD = { roblox: true, skin: 0xf0c8a0, hair: DAD_HAIR, hairStyle: 'short', shirt: 0xffffff, jacket: 0x3a4a6a, tie: 0xe0453a, pants: 0x3a4a6a,
  shoes: 0x1a1a1e, sole: 0x111111, scale: 1.04 };
const ROSE = { roblox: true, skin: 0xf6d2b0, hair: 0xf2f2f2, hairStyle: 'bun', glasses: true, shirt: 0xffffff, jacket: 0xff8fb0, buttons: 0xffffff,
  pants: 0x8a7ab8, shoes: 0xffffff, sole: 0xd8d8d8, scale: 0.86 };
const MAN = { roblox: true, skin: 0xe3b48b, hair: 0x4a2c1d, hairStyle: 'short', shirt: 0xffffff, jacket: 0x6a7a8a, tie: 0x2f8fd6, pants: 0x3a3a44,
  shoes: 0x3a2a1e, sole: 0x1a1a1e };
const TEEN = { roblox: true, tee: true, skin: 0xc68e62, hair: 0x15110e, hairStyle: 'short', shirt: 0xffd34d, pants: 0x2a2f3a, jeans: true,
  sneakers: 0x3ecf8e, sole: 0xffffff, scale: 0.92 };
const LADY = { roblox: true, skin: 0xf3c9a2, hair: 0x2d2119, hairStyle: 'bun', shirt: 0xb68cf0, pants: 0xff8fb0, shoes: 0xffffff, sole: 0xdddddd };
const FAN = { roblox: true, skin: 0xf0c8a0, hair: 0x8a5a2a, hairStyle: 'short', shirt: 0x2f8fd6, belly: true, pants: 0x3a3a44, shoes: 0xffffff, sole: 0xdddddd, scale: 1.02 };
const KID = { roblox: true, tee: true, skin: 0xc68e62, hair: 0x15110e, hairStyle: 'spiky', shirt: 0xff9a3d, pants: 0x2a2f3a, sneakers: 0xffffff, sole: 0xe0453a, scale: 0.72 };
const GYMKIDS = [
  { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0xe0a040, hairStyle: 'ponytail', shirt: 0xffffff, pants: 0xe0453a, sneakers: 0xffffff, sole: 0x2f8fd6, scale: 0.86 },
  { roblox: true, tee: true, skin: 0x8a5a3a, hair: 0x15110e, hairStyle: 'buzz', shirt: 0xffffff, pants: 0xe0453a, sneakers: 0xffffff, sole: 0x2f8fd6, scale: 0.88 },
  { roblox: true, tee: true, skin: 0xf0c8a0, hair: 0x6a3a1a, hairStyle: 'curly', shirt: 0xffffff, pants: 0xe0453a, sneakers: 0xffffff, sole: 0x2f8fd6, scale: 0.85 },
  { roblox: true, tee: true, skin: 0xe3b48b, hair: 0x2d2119, hairStyle: 'pigtails', shirt: 0xffffff, pants: 0xe0453a, sneakers: 0xffffff, sole: 0x2f8fd6, scale: 0.84 },
];
const COACH = { roblox: true, skin: 0xe3b48b, hair: 0x2d2119, hairStyle: 'buzz', shirt: 0xe0453a, pants: 0x2a2f3a, hat: 'cap', hatColor: 0x2a2f3a, shoes: 0xffffff, sole: 0xdddddd, scale: 1.02 };
const KITEKIDS = [
  { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0x4a2a17, hairStyle: 'bob', shirt: 0xff6f9a, pants: 0x3c4a7a, jeans: true, sneakers: 0xffd34d, sole: 0xffffff, scale: 0.8 },
  { roblox: true, tee: true, skin: 0xc68e62, hair: 0x15110e, hairStyle: 'messy', shirt: 0x2f8fd6, pants: 0x2a2f3a, sneakers: 0xffffff, sole: 0xe0453a, scale: 0.82 },
];

// ---------- layout ----------
export const NWALK = -9.6, SWALK = 9.6;
export const MY_H = [0, -30];             // our house (north side, faces +z)
export const SCHOOL = [74, 42];           // the school's front (faces -z); the door at x 61.2
export const LUNCH = [46, 24];            // the picnic table by the school (lunch)
export const FIELD = [112, 30];           // the gym class bench (faces +z, toward the field)
export const PARK = [-40, 34];            // the park lawn (south side)
export const PATH_Z = 20;                 // the bike path through the park, along x
export const HILL = [-46, 58];            // a grassy hill in the park (the sunset)
export const KITES = [[-58, 40], [-34, 46]];
export const ROSE_H = [-96, -42];         // Grandma Rose's cottage (front at z -42, faces +z); her lawn z -40..-14
export const LAWN = [-96, -24];
// the kitchen: 30 wide (x -15..15), 22 deep (z -11..11), 15 high
export const TABLE = [-5, -0.6], TOP = 3.6;
export const ARM = [9.5, 5.0];            // the armchair (faces -x)
export const FRIDGE = [11.4, -8.6];       // the fridge (faces +z); the freezer (top part) opens to the right
export const FDOOR = [-3, 11];            // the front door (in the front wall)
export const WIN = [6, -11];
export const RX = 70;                     // Max's bedroom: x 58..82, z -10..10; the bed against the back wall
export const BED = [RX - 4, -5.6];        // the mattress (x RX-6.3..RX-1.7, z -9.6..-1.6), top at y 2.3
export const BED_TOP = 2.3;

// ---------- textures ----------
const TXC = {};
const once = (k, f) => (TXC[k] ??= f());
const tagTex = (text, fill, stroke) => once('tag' + text + fill, () => canvasTex(640, 170, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.font = '900 100px Montserrat, Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = 24; g.strokeStyle = '#ffffff'; g.strokeText(text, w / 2, h / 2 + 4);
  g.lineWidth = 11; g.strokeStyle = stroke; g.strokeText(text, w / 2, h / 2 + 4);
  g.fillStyle = fill; g.fillText(text, w / 2, h / 2 + 4);
}));
const zTex = () => once('zzz', () => canvasTex(128, 128, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.font = '900 104px Montserrat, Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = '#2b3a67'; g.strokeText('Z', 64, 68); g.fillStyle = '#ffffff'; g.fillText('Z', 64, 68);
}));
const puffT = () => once('puff', () => canvasTex(128, 128, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  for (const [x, y, r] of [[64, 70, 40], [40, 76, 28], [88, 76, 30], [56, 50, 30], [78, 52, 26]]) {
    const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.75, 'rgba(235,238,242,0.95)'); gr.addColorStop(1, 'rgba(220,224,230,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
}));
// a heart-shaped cloud and a fluffy round one, for looking up
const cloudT = (heart) => once('cloud' + heart, () => canvasTex(512, 512, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  const blob = (x, y, r) => { const gr = g.createRadialGradient(x - r * 0.25, y - r * 0.35, r * 0.1, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.7, 'rgba(246,248,252,0.98)'); gr.addColorStop(1, 'rgba(226,232,242,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
  if (heart) {
    for (let k = 0; k < 64; k++) {
      const a = (k / 64) * Math.PI * 2, x = 16 * Math.sin(a) ** 3, y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
      blob(256 + x * 12.5, 250 + y * 12.5, 46);
    }
    for (const [x, y, r] of [[200, 220, 80], [312, 220, 80], [256, 300, 80], [256, 230, 70]]) blob(x, y, r);
  } else {
    for (const [x, y, r] of [[256, 290, 110], [160, 310, 80], [350, 312, 86], [210, 230, 90], [306, 226, 96], [420, 330, 56], [96, 338, 52]]) blob(x, y, r);
  }
}));
const sunT = () => once('sun', () => canvasTex(256, 256, (g, w, h) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(255,250,220,1)'); gr.addColorStop(0.22, 'rgba(255,214,120,1)'); gr.addColorStop(0.3, 'rgba(255,170,90,0.75)');
  gr.addColorStop(0.6, 'rgba(255,120,70,0.25)'); gr.addColorStop(1, 'rgba(255,100,60,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}));
const kiteTex = (a, b) => once('kite' + a + b, () => canvasTex(256, 320, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  const P = [[128, 0], [256, 110], [128, 320], [0, 110]], C = [128, 110];
  const tri = (p, q, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(C[0], C[1]); g.lineTo(...p); g.lineTo(...q); g.closePath(); g.fill(); };
  tri(P[0], P[1], a); tri(P[1], P[2], b); tri(P[2], P[3], a); tri(P[3], P[0], b);
  g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 320); g.moveTo(0, 110); g.lineTo(256, 110); g.stroke();
}));
const clockTex = (hh, mm) => once('clock' + hh + ':' + mm, () => canvasTex(256, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.fillStyle = '#2b3a67'; g.beginPath(); g.arc(128, 128, 126, 0, 6.3); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128, 128, 112, 0, 6.3); g.fill();
  g.fillStyle = '#2b3a67'; g.font = '900 30px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let k = 1; k <= 12; k++) { const a = (k / 12) * Math.PI * 2; g.fillText(String(k), 128 + Math.sin(a) * 88, 128 - Math.cos(a) * 88); }
  const hand = (a, L, wd, c) => { g.strokeStyle = c; g.lineWidth = wd; g.lineCap = 'round'; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(a) * L, 128 - Math.cos(a) * L); g.stroke(); };
  hand(((hh % 12) + mm / 60) / 12 * Math.PI * 2, 54, 12, '#1b1c20'); hand(mm / 60 * Math.PI * 2, 80, 8, '#e0453a');
  g.fillStyle = '#1b1c20'; g.beginPath(); g.arc(128, 128, 9, 0, 6.3); g.fill();
}));
const labelTex = (text, bg, fg, w = 256, h = 128, size = 54) => once('lbl' + text + bg, () => canvasTex(w, h, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = `900 ${size}px Montserrat, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 3);
}));
const posterTex = (k) => once('poster' + k, () => canvasTex(256, 360, (g, w, h) => {
  const bg = ['#2b3a67', '#ff6f4a', '#3ecf8e'][k]; g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffffff'; g.font = '900 44px Montserrat'; g.textAlign = 'center';
  if (k === 0) { g.fillStyle = '#ffd34d'; for (let i = 0; i < 30; i++) g.fillRect((i * 97) % 240 + 8, (i * 61) % 340 + 8, 4, 4); g.fillStyle = '#ff6f4a'; g.beginPath(); g.arc(128, 170, 60, 0, 6.3); g.fill(); g.fillStyle = '#ffffff'; g.fillText('SPACE', 128, 320); }
  if (k === 1) { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128, 150, 70, 0, 6.3); g.fill(); g.fillStyle = '#1b1c20'; g.fillRect(70, 140, 116, 20); g.fillStyle = '#ffffff'; g.fillText('SKATE', 128, 320); }
  if (k === 2) { g.fillStyle = '#ffffff'; g.fillRect(60, 80, 136, 160); g.fillStyle = '#e0453a'; g.fillRect(80, 100, 96, 120); g.fillStyle = '#ffffff'; g.fillText('GAME ON', 128, 320); }
}));

// ---------- the phones ----------
// screens: 'feed' (a scrolling app), 'notif' (a lock screen with 99+), 'mail' (the inbox: 9,999+ unread)
function screenTex(kind) {
  return once('scr' + kind, () => canvasTex(240, 480, (g, w, h) => {
    const rr = (x, y, ww, hh, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + ww, y, x + ww, y + hh, r); g.arcTo(x + ww, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + ww, y, r); g.closePath(); };
    if (kind === 'feed') {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#ff2d6f'; g.fillRect(0, 0, w, 46); g.fillStyle = '#ffffff'; g.font = '900 24px Montserrat'; g.textAlign = 'center'; g.fillText('ScrollTok', w / 2, 32);
      const cols = ['#ffd34d', '#5fb8e8', '#3ecf8e', '#ff9a3d', '#b68cf0', '#ff6f9a'];
      for (let k = 0; k < 3; k++) { const y = 58 + k * 140; g.fillStyle = cols[k * 2]; rr(10, y, w - 20, 108, 10); g.fill(); g.fillStyle = cols[k * 2 + 1]; g.beginPath(); g.arc(60, y + 54, 30, 0, 6.3); g.fill();
        g.fillStyle = '#ff2d6f'; g.font = '900 22px Montserrat'; g.textAlign = 'left'; g.fillText('♥ ' + (120 + k * 77), 16, y + 130); }
    } else if (kind === 'notif') {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a4a9a'); gr.addColorStop(1, '#8a5ad0'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = '#ffffff'; g.font = '700 64px Montserrat'; g.textAlign = 'center'; g.fillText('3:47', w / 2, 110);
      for (let k = 0; k < 4; k++) { g.fillStyle = 'rgba(255,255,255,0.85)'; rr(14, 150 + k * 66, w - 28, 54, 12); g.fill(); g.fillStyle = '#ff2d6f'; g.beginPath(); g.arc(40, 177 + k * 66, 14, 0, 6.3); g.fill(); g.fillStyle = '#333'; g.fillRect(64, 168 + k * 66, 120, 8); g.fillRect(64, 182 + k * 66, 80, 6); }
      g.fillStyle = '#ff2d2d'; g.beginPath(); g.arc(w / 2, 430, 36, 0, 6.3); g.fill(); g.fillStyle = '#ffffff'; g.font = '900 30px Montserrat'; g.fillText('99+', w / 2, 441);
    } else {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#2f6fd6'; g.fillRect(0, 0, w, 74); g.fillStyle = '#ffffff'; g.font = '900 26px Montserrat'; g.textAlign = 'left'; g.fillText('Inbox', 14, 32);
      g.fillStyle = '#ff2d2d'; rr(14, 42, 150, 26, 13); g.fill(); g.fillStyle = '#ffffff'; g.font = '900 18px Montserrat'; g.fillText('9,999+ unread', 24, 61);
      for (let k = 0; k < 7; k++) { const y = 86 + k * 56; g.fillStyle = '#2f6fd6'; g.beginPath(); g.arc(26, y + 22, 7, 0, 6.3); g.fill(); g.fillStyle = '#222'; g.fillRect(42, y + 10, 150, 9); g.fillStyle = '#999'; g.fillRect(42, y + 28, 120, 7); g.fillStyle = '#eee'; g.fillRect(0, y + 50, w, 2); }
    }
  }));
}
export function phone(kind = 'feed', s = 1) {
  const g = new THREE.Group();
  box(g, 1.05 * s, 2.0 * s, 0.14 * s, 0x1a1a22, 0, 0, 0, { r: 0.1 * s });
  const sm = new THREE.MeshBasicMaterial({ map: screenTex(kind), color: 0xd8d8d8, toneMapped: false });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.94 * s, 1.88 * s), sm); scr.position.z = 0.075 * s; g.add(scr);
  g.userData.setKind = (k) => { const t = screenTex(k); if (sm.map !== t) { sm.map = t; sm.needsUpdate = true; } };
  return g;
}
// hold something in a hand: obj goes on the shoulder group
function holdIn(c, obj, side = 'R', off = [0, -2.1, 0.25], rot = [0, 0, 0]) {
  const sh = side === 'R' ? c.shR : c.shL;
  obj.position.set(...off); obj.rotation.set(...rot); sh.add(obj); obj.visible = false; return obj;
}
function cane() {
  const g = new THREE.Group(); const wood = mat(0x7a4a2a, { roughness: 0.5 });
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 2.3, 8), wood); sh.position.y = -1.05; sh.castShadow = true; g.add(sh);
  const hd = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.09, 8, 16, Math.PI), wood); hd.position.set(0.28, 0.1, 0); g.add(hd);
  const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.14, 8), mat(0x1a1a1a)); tip.position.y = -2.2; g.add(tip);
  return g;
}
function briefcase() {
  const g = new THREE.Group();
  box(g, 1.9, 1.4, 0.5, 0x6a3a1e, 0, -0.9, 0, { r: 0.1 });
  box(g, 0.7, 0.14, 0.16, 0x3a2010, 0, -0.1, 0, { r: 0.05 });
  for (const x of [-0.55, 0.55]) box(g, 0.2, 0.14, 0.54, 0xd8b060, x, -0.38, 0, { r: 0.03 });
  return g;
}

// ---------- aging ----------
// a character that ages: hair greys then goes white (and balds on top), a mustache and a beard grow, glasses,
// forehead lines, bushy white eyebrows. setAge(age, { beard }) — beard overrides the hanging beard's length.
const V0 = new THREE.Vector3();
function ager(c, young, { bald = true, glassesAt = 55, hairy = true } = {}) {
  const hm = new THREE.MeshStandardMaterial({ color: young, roughness: 0.62 });
  const hair = [];
  c.head.traverse((m) => { if (m.isMesh && m.material?.color && m.material.color.getHex() === young) { m.material = hm; hair.push(m); } });
  const H = c.head, bx = (p, w, h, d, x, y, z, o = {}) => box(p, w, h, d, 0, x, y, z, { r: 0.04, material: hm, ...o });
  // mustache (follows the hair colour)
  const must = new THREE.Group(); must.position.set(0, 0.38, 0.64); H.add(must);
  for (const sx of [-1, 1]) { const m = bx(must, 0.42, 0.16, 0.1, sx * 0.19, 0, 0, { r: 0.05 }); m.rotation.z = sx * 0.2; }
  // beard: a chin piece, sideburns, and a hanging part (its length scales)
  const beard = new THREE.Group(); H.add(beard);
  bx(beard, 1.28, 0.42, 0.34, 0, 0.12, 0.5, { r: 0.12 });
  for (const sx of [-1, 1]) bx(beard, 0.18, 0.72, 0.9, sx * 0.64, 0.42, 0.18, { r: 0.06 });
  const hang = new THREE.Group(); hang.position.set(0, 0.02, 0.58); beard.add(hang);
  bx(hang, 1.04, 1, 0.3, 0, -0.5, 0, { r: 0.1 });
  const tip = bx(hang, 0.6, 0.22, 0.26, 0, -1.08, 0.0, { r: 0.08 });
  // white bushy eyebrows, forehead lines
  const brows = new THREE.Group(); H.add(brows);
  for (const sx of [-1, 1]) box(brows, 0.4, 0.13, 0.1, 0xf4f4f4, sx * 0.28, 0.96, 0.64, { r: 0.04 });
  const wr = new THREE.Group(); H.add(wr);
  const skinD = new THREE.Color(c.o.skin).multiplyScalar(0.78).getHex();
  for (const [y, w] of [[1.03, 0.62], [1.1, 0.5]]) box(wr, w, 0.035, 0.03, skinD, 0, y, 0.625, { r: 0.01 });
  for (const sx of [-1, 1]) for (const k of [0, 1]) { const b = box(wr, 0.16, 0.03, 0.03, skinD, sx * 0.6, 0.72 - k * 0.07, 0.62, { r: 0.01 }); b.rotation.z = sx * (0.25 - k * 0.5); }
  // the old man's hair: white sides and back, bald on top (shown when the young hair is hidden)
  const old = new THREE.Group(); H.add(old);
  const wm = mat(0xf6f6f6, { roughness: 0.9 });
  for (const sx of [-1, 1]) box(old, 0.24, 0.62, 1.0, 0, sx * 0.7, 0.98, -0.12, { r: 0.08, material: wm });
  box(old, 1.42, 0.62, 0.26, 0, 0, 0.92, -0.62, { r: 0.08, material: wm });
  for (const sx of [-1, 1]) { const t = box(old, 0.3, 0.2, 0.3, 0, sx * 0.72, 1.36, -0.1, { r: 0.08, material: wm }); t.rotation.z = sx * -0.5; }
  // gold glasses
  const gl = new THREE.Group(); H.add(gl);
  const gm = mat(0xc89a3a, { metalness: 0.6, roughness: 0.3 });
  for (const x of [-0.3, 0.3]) {
    box(gl, 0.46, 0.05, 0.05, 0, x, 0.84, 0.66, { r: 0.02, material: gm }); box(gl, 0.46, 0.05, 0.05, 0, x, 0.44, 0.66, { r: 0.02, material: gm });
    box(gl, 0.05, 0.44, 0.05, 0, x - 0.21, 0.64, 0.66, { r: 0.02, material: gm }); box(gl, 0.05, 0.44, 0.05, 0, x + 0.21, 0.64, 0.66, { r: 0.02, material: gm });
  }
  box(gl, 0.16, 0.05, 0.05, 0, 0, 0.72, 0.66, { r: 0.02, material: gm });
  const cY = new THREE.Color(young), cG = new THREE.Color(0x9c9c9c), cW = new THREE.Color(0xf2f2f2);
  c.hang = hang; c.setBald = (b) => { for (const m of hair) m.visible = !b; };
  c.age = 15;
  c.setAge = (age, o = {}) => {
    c.age = age;
    const k1 = clamp((age - 28) / 30), k2 = clamp((age - 58) / 22);
    hm.color.copy(cY).lerp(cG, k1).lerp(cW, k2);
    const ms = clamp((age - 24) / 8); must.visible = hairy && ms > 0.02; must.scale.set(ms, ms, 1);
    const bs = clamp((age - 36) / 10); beard.visible = hairy && bs > 0.02; beard.scale.set(1, bs, 1);
    const L = o.beard ?? (age < 52 ? 0 : lerp(0.3, 2.5, clamp((age - 52) / 37)));
    hang.visible = L > 0.05; hang.scale.y = Math.max(0.05, L);
    const isOld = bald && age >= 74;
    for (const m of hair) m.visible = !isOld;
    old.visible = isOld;
    brows.visible = hairy && age >= 70; wr.visible = age >= 48; gl.visible = age >= glassesAt;
  };
  c.setAge(15);
  return c;
}

// ---------- effects ----------
function puffs(scene, cap = 30) {
  const pool = [];
  for (let i = 0; i < cap; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT(), transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; scene.add(s); pool.push(s); }
  let n = 0;
  const f = (p, T, t0, { cnt = 7, dur = 0.7, rise = 0.6, size = 1.2, spread = 1.0, color = 0xffffff, op = 0.9, seed = 1 } = {}) => {
    const a = T - t0; if (a < 0 || a > dur) return;
    const r = rng(seed);
    for (let k = 0; k < cnt && n < cap; k++) {
      const ang = (k / cnt) * Math.PI * 2 + r() * 0.6, sp = spread * (0.7 + r() * 0.6), u = a / dur;
      const s = pool[n++]; s.visible = true; s.material.color.setHex(color);
      const out = 1 - Math.pow(1 - u, 2.2);
      s.position.set(p[0] + Math.cos(ang) * sp * out, p[1] + rise * u + r() * 0.2, p[2] + Math.sin(ang) * sp * out);
      const sz = size * (0.55 + 0.6 * out) * (0.8 + r() * 0.4); s.scale.set(sz, sz, 1);
      s.material.opacity = op * (1 - u) ** 1.3;
    }
  };
  f.clear = () => { n = 0; for (const s of pool) s.visible = false; };
  return f;
}
// "+1 YEAR" (orange, older) / "-1 YEAR" (green, younger) over someone's head
function tags(scene, cap = 8) {
  const pool = [];
  for (let i = 0; i < cap; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false })); s.renderOrder = 20; s.visible = false; scene.add(s); pool.push(s); }
  let n = 0;
  const f = (text, p, T, t0, { size = 1.4, dur = 1.3, young = false, rise = 1.4, dx = 0 } = {}) => {
    const a = T - t0; if (a < 0 || a > dur || n >= cap) return;
    const s = pool[n++];
    const tex = young ? tagTex(text, '#33c35a', '#1c7a35') : tagTex(text, '#ff8a1f', '#a8400c');
    if (s.material.map !== tex) { s.material.map = tex; s.material.needsUpdate = true; }
    const pop = a < 0.16 ? 0.4 + 0.75 * (a / 0.16) : a < 0.3 ? 1.15 - 0.15 * ((a - 0.16) / 0.14) : 1;
    s.visible = true; s.position.set(p[0] + dx * Math.min(1, a / dur), p[1] + rise * Math.min(1, a / dur) ** 0.7, p[2]);
    s.scale.set(size * 3.76 * pop, size * pop, 1); s.material.opacity = a > dur - 0.35 ? (dur - a) / 0.35 : 1;
  };
  f.clear = () => { n = 0; for (const s of pool) s.visible = false; };
  return f;
}
// sleepy Zs floating up from a point
function zees(scene) {
  const pool = [0, 1, 2].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: zTex(), transparent: true, depthWrite: false })); s.visible = false; scene.add(s); return s; });
  const f = (p, T, size = 0.8) => {
    pool.forEach((s, k) => { const u = ((T * 0.55 + k / 3) % 1); s.visible = true; s.position.set(p[0] + u * 1.4 * size + Math.sin(T * 3 + k) * 0.15 * size, p[1] + u * 2.4 * size, p[2]);
      const z = size * (0.5 + u * 0.7); s.scale.set(z, z, 1); s.material.opacity = Math.min(1, u * 5) * (1 - u) * 1.4; });
  };
  f.clear = () => pool.forEach((s) => { s.visible = false; });
  return f;
}
function bird() {
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8), mat(0x3f6fb0, { roughness: 0.5 })); b.scale.set(0.9, 0.85, 1.25); g.add(b);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), mat(0xf6e8c8)); belly.position.set(0, -0.08, 0.12); g.add(belly);
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), mat(0x3f6fb0)); h.position.set(0, 0.2, 0.36); g.add(h);
  const bk = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.2, 6), mat(0xf2a11f)); bk.rotation.x = Math.PI / 2; bk.position.set(0, 0.18, 0.6); g.add(bk);
  g.userData.wings = [-1, 1].map((s) => { const w = new THREE.Group(); w.position.set(s * 0.22, 0.06, 0); g.add(w); box(w, 0.9, 0.06, 0.46, 0x2f5a9a, s * 0.45, 0, 0, { r: 0.02 }); return w; });
  return g;
}
function kite(a, b) {
  const g = new THREE.Group();
  const k = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.25), new THREE.MeshStandardMaterial({ map: kiteTex(a, b), transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.6 }));
  g.add(k);
  const tail = new THREE.Group(); g.add(tail); g.userData.tail = tail;
  for (let i = 0; i < 6; i++) { const t = new THREE.Group(); t.position.set(0, -1.9 - i * 0.6, 0); tail.add(t); box(t, 0.5, 0.18, 0.04, i % 2 ? 0xffd34d : 0xff6f9a, 0, 0, 0, { r: 0.02 }); }
  return g;
}
function bike(color = 0x2f8fd6) {
  const g = new THREE.Group();
  const tyre = mat(0x1d1d1d, { roughness: 0.8 });
  g.userData.wheels = [];
  for (const x of [-1.6, 1.6]) {
    const wg = new THREE.Group(); wg.position.set(x, 1.1, 0); g.add(wg); g.userData.wheels.push(wg);
    const w = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.13, 8, 28), tyre); wg.add(w);
    for (let k = 0; k < 6; k++) { const s = box(wg, 0.05, 1.9, 0.05, 0xdddddd, 0, 0, 0, { r: 0.01 }); s.rotation.z = k * Math.PI / 6; }
  }
  const bar = (x0, y0, x1, y1) => { const L = Math.hypot(x1 - x0, y1 - y0); const b = box(g, L, 0.16, 0.16, color, (x0 + x1) / 2, (y0 + y1) / 2, 0, { r: 0.05 }); b.rotation.z = Math.atan2(y1 - y0, x1 - x0); };
  bar(-1.6, 1.1, -0.2, 1.1); bar(-0.2, 1.1, 0.9, 2.3); bar(-1.6, 1.1, -0.5, 2.3); bar(-0.5, 2.3, 0.9, 2.3); bar(0.9, 2.3, 1.6, 1.1); bar(-0.2, 1.1, -0.5, 2.3);
  bar(0.9, 2.3, 1.1, 3.0);
  box(g, 0.9, 0.2, 0.5, 0x222222, -0.6, 2.5, 0, { r: 0.08 });
  box(g, 0.14, 0.14, 1.8, 0x333333, 1.1, 3.05, 0, { r: 0.05 });
  for (const s of [-1, 1]) box(g, 0.2, 0.2, 0.4, 0x222222, 1.1, 3.05, s * 0.9, { r: 0.06 });
  return g;
}
function prunes() {
  const g = new THREE.Group();
  const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.5, 20), new THREE.MeshStandardMaterial({ color: 0xe8f4ff, transparent: true, opacity: 0.35, roughness: 0.05 })); jar.position.y = 0.75; g.add(jar);
  const r = rng(3); for (let k = 0; k < 16; k++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), mat(0x4a2440, { roughness: 0.4 })); p.scale.set(1, 0.8, 1.2); p.position.set((r() - 0.5) * 0.8, 0.2 + r() * 1.0, (r() - 0.5) * 0.8); g.add(p); }
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.24, 20), mat(0x8e44ad)); lid.position.y = 1.6; g.add(lid);
  const lb = new THREE.Mesh(new THREE.CylinderGeometry(0.635, 0.635, 0.6, 20, 1, true, -0.9, 1.8), new THREE.MeshStandardMaterial({ map: labelTex('PRUNES', '#ffd34d', '#4a2440', 512, 128, 72), roughness: 0.7 })); lb.position.y = 0.8; g.add(lb);
  return g;
}
function tray(p) {
  const g = new THREE.Group(); p.add(g);
  box(g, 2.4, 0.12, 1.6, 0x5fb8e8, 0, 0.06, 0, { r: 0.04 });
  box(g, 0.9, 0.3, 0.7, 0xf2c890, -0.5, 0.25, 0, { r: 0.08 }); box(g, 0.92, 0.08, 0.72, 0x3ecf8e, -0.5, 0.31, 0, { r: 0.02 });
  const ap = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), mat(0xe0453a, { roughness: 0.35 })); ap.position.set(0.6, 0.38, 0.1); g.add(ap);
  box(g, 0.3, 0.6, 0.3, 0xffffff, 0.55, 0.42, -0.45, { r: 0.04 });
  return g;
}

// ---------- the cast ----------
function cast(scene, S, town = true) {
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.me = mk('me', ME); S.max = ager(mk('max', MAX), MAX_HAIR); S.mom = mk('mom', MOM); S.dad = ager(mk('dad', DAD), DAD_HAIR, { glassesAt: 60 });
  S.rose = ager(mk('rose', ROSE), 0xf2f2f2, { bald: false, glassesAt: 200, hairy: false }); S.rose.setAge(91);
  if (town) {
    S.man = mk('man', MAN); S.teen = ager(mk('teen', TEEN), TEEN.hair, { bald: false }); S.lady = ager(mk('lady', LADY), LADY.hair, { bald: false, glassesAt: 40, hairy: false });
    S.fan = ager(mk('fan', FAN), FAN.hair); S.kid = mk('kid', KID); S.coach = mk('coach', COACH);
    S.gym = GYMKIDS.map((o, i) => mk('gym' + i, o)); S.kk = KITEKIDS.map((o, i) => mk('kk' + i, o));
  }
  // props in hands
  S.maxPhone = holdIn(S.max, phone('feed'), 'R', [0.15, -2.35, 0.55], [-1.35, 0, 0]);
  S.dadPhone = holdIn(S.dad, phone('mail'), 'R', [0.15, -2.35, 0.55], [-1.35, 0, 0]);
  S.momPhone = holdIn(S.mom, phone('feed'), 'R', [0.15, -2.35, 0.55], [-1.35, 0, 0]);
  S.cane = holdIn(S.max, cane(), 'R', [0, -2.05, 0.2]);
  S.case = holdIn(S.dad, briefcase(), 'L', [0, -2.1, 0]);
  if (town) {
    S.manPhone = holdIn(S.man, phone('feed'), 'R', [0.15, -2.35, 0.55], [-1.35, 0, 0]);
    S.teenPhone = holdIn(S.teen, phone('feed'), 'R', [0.15, -2.35, 0.55], [-1.35, 0, 0]);
    S.ladyPhone = holdIn(S.lady, phone('feed'), 'R', [0.15, -2.35, 0.55], [-1.35, 0, 0]);
    S.fanPhone = holdIn(S.fan, phone('feed'), 'R', [0.15, -2.35, 0.55], [-1.35, 0, 0]);
    S.pack = new THREE.Group(); S.max.torso.add(S.pack); box(S.pack, 1.6, 1.7, 0.7, 0x2f8fd6, 0, 0.95, -0.85, { r: 0.25 }); box(S.pack, 1.2, 0.7, 0.3, 0xffd34d, 0, 0.55, -1.25, { r: 0.12 }); S.pack.visible = false;
  }
  // the single white hair that pops up on the man's head
  if (town) { S.hair1 = new THREE.Group(); S.hair1.position.set(0.1, 1.45, 0.1); S.man.head.add(S.hair1); box(S.hair1, 0.07, 0.9, 0.07, 0xffffff, 0, 0.45, 0, { r: 0.02 }); const cu = box(S.hair1, 0.3, 0.07, 0.07, 0xffffff, 0.12, 0.88, 0, { r: 0.02 }); cu.rotation.z = -0.5; S.hair1.visible = false; }
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.root.rotation.order = 'XYZ'; c.pose(pose); if (face) c.setFace(face); return c; };
  S.hand = (c, side = 'R', off = 2.05) => { c.root.updateMatrixWorld(true); const v = (side === 'R' ? c.shR : c.shL).localToWorld(V0.set(0, -off, 0)); return [v.x, v.y, v.z]; };
  S.headTop = (c, up = 1.6) => { c.root.updateMatrixWorld(true); const v = c.head.localToWorld(V0.set(0, up, 0)); return [v.x, v.y, v.z]; };
  S.headAt = (c) => { c.root.updateMatrixWorld(true); const v = c.head.localToWorld(V0.set(0, 0.6, 0)); return [v.x, v.y, v.z]; };
  S.hideCast = () => {
    for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.scale.setScalar(c.o.scale ?? 1); c.root.rotation.set(0, 0, 0); }
    for (const p of [S.maxPhone, S.dadPhone, S.momPhone, S.cane, S.case, S.manPhone, S.teenPhone, S.ladyPhone, S.fanPhone, S.pack, S.hair1]) if (p) p.visible = false;
    S.maxPhone.userData.setKind('feed');
    S.max.setAge(15); S.dad.setAge(40);
    if (town) { S.man.setFace('neutral'); S.teen.setAge(15); S.lady.setAge(38); S.fan.setAge(35); }
  };
}

// ---------- the town ----------
function street(p, S) {
  K.roadX(p, -400, 400, 0, { w: 14, walk: 5 });
  S.house = K.cottage(p, { x: MY_H[0], z: MY_H[1], siding: 0xfff1c4, roof: 0xb5473a, door: 0x2f8fd6, shutter: 0x3a7a3a, seed: 3, porch: true, fence: true });
  K.mailbox(p, 3.4, -11.6, 0, 0x2f8fd6);
  for (const [x, sd, rf, dr, sh, sdd] of [[-36, 0xffc8d8, 0xb5473a, 0x8e44ad, 0xffffff, 8], [36, 0xa8d8f0, 0x3a5a8a, 0xffd34d, 0xffffff, 13], [70, 0xc8f0d0, 0x3a7a5a, 0xe0453a, 0xffffff, 24], [-140, 0xe8d8f8, 0x6a4a9a, 0xffd34d, 0xffffff, 21]])
    K.cottage(p, { x, z: -22, siding: sd, roof: rf, door: dr, shutter: sh, seed: sdd, porch: true });
  // Grandma Rose's pink cottage, set back behind a big lawn with a white picket fence and flower beds
  { const [x, z] = ROSE_H;
    K.cottage(p, { x, z, siding: 0xffd0e0, roof: 0x8e44ad, door: 0xffffff, shutter: 0xff6f9a, seed: 5, porch: true, fence: false });
    for (let fx = x - 16; fx <= x + 16; fx += 1.05) { if (Math.abs(fx - x) < 2.2) continue; box(p, 0.42, 2.6, 0.22, 0xfbfbf8, fx, 1.3, -13.6, { r: 0.04 }); }
    for (const s of [-1, 1]) for (const yy of [0.7, 1.9]) box(p, 14, 0.22, 0.16, 0xfbfbf8, x + s * 9.2, yy, -13.76, { r: 0.03 });
    for (const s of [-1, 1]) for (let fz = -14; fz >= z + 2; fz -= 1.05) box(p, 0.22, 2.6, 0.42, 0xfbfbf8, x + s * 16.2, 1.3, fz, { r: 0.04 });
    const path = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 22), mat(0xe8dcc8)); path.rotation.x = -Math.PI / 2; path.position.set(x, 0.05, -25); p.add(path);
    K.flowerBed(p, x - 9, z + 9.5, 9, 2.2, [0xff5c8a, 0xffd34d, 0xff9a3d, 0xb68cf0]); K.flowerBed(p, x + 9, z + 9.5, 9, 2.2, [0xff5c8a, 0xffffff, 0xffd34d]);
    K.flowerBed(p, x - 10, -15.6, 10, 1.8, [0xff5c8a, 0xffd34d, 0xb68cf0]); K.flowerBed(p, x + 10, -15.6, 10, 1.8, [0xff9a3d, 0xff5c8a, 0xffffff]);
    S.can = new THREE.Group(); p.add(S.can);
    const cm = mat(0x3ecf8e, { roughness: 0.35, metalness: 0.2 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 1.0, 14), cm); body.position.y = 0; S.can.add(body);
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 1.4, 8), cm); sp.position.set(0, 0.3, 0.8); sp.rotation.x = 1.0; S.can.add(sp);
    const hd = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.07, 6, 12, Math.PI), cm); hd.position.set(0, 0.55, -0.1); hd.rotation.y = Math.PI / 2; S.can.add(hd);
    S.can.visible = false; }
  // the school: a clock tower on the roof, the field beside it (a bench, a hoop, cones), a picnic table for lunch
  K.shop(p, { x: SCHOOL[0], z: SCHOOL[1], ry: Math.PI, W: 30, H: 17, D: 16, wall: 0xf2b07a, trim: 0xffffff, awning: [0x2f8fd6, 0xffffff], sign: 'SCHOOL', signBg: '#2f8fd6', signFg: '#ffffff' });
  { const [x, z] = SCHOOL;
    box(p, 7, 7, 6, 0xf2b07a, x, 20.5, z + 4, { r: 0.1 });
    const rf = new THREE.Mesh(new THREE.ConeGeometry(5.4, 4, 4), mat(0x2f8fd6)); rf.position.set(x, 26, z + 4); rf.rotation.y = Math.PI / 4; p.add(rf);
    S.clockFace = new THREE.Mesh(new THREE.CircleGeometry(2.7, 40), new THREE.MeshStandardMaterial({ map: clockTex(2, 55), roughness: 0.5 }));
    S.clockFace.position.set(x, 20.6, z + 0.95); S.clockFace.rotation.y = Math.PI; p.add(S.clockFace);
    S.setClock = (hh, mm) => { const t = clockTex(hh, mm); if (S.clockFace.material.map !== t) { S.clockFace.material.map = t; S.clockFace.material.needsUpdate = true; } };
    K.flowerBed(p, x - 8, z - 1.5, 8, 1.6); }
  { const [x, z] = FIELD;
    K.bench(p, x, z, 0, 0x2f8fd6);
    const field = new THREE.Mesh(new THREE.PlaneGeometry(46, 34), mat(0x5fbf4a, { roughness: 1 })); field.rotation.x = -Math.PI / 2; field.position.set(x + 6, 0.03, z + 15); field.receiveShadow = true; p.add(field);
    for (const [a, b, c2, d] of [[-17, 4, 29, 0.3], [-17, 26, 29, 0.3], [-17, 15, 0.3, 22], [29, 15, 0.3, 22], [6, 15, 0.3, 22]]) { const l = new THREE.Mesh(new THREE.PlaneGeometry(c2 === 0.3 ? 0.3 : 46, c2 === 0.3 ? d : 0.3), mat(0xffffff)); l.rotation.x = -Math.PI / 2; l.position.set(x + (c2 === 0.3 ? a : 6), 0.06, z + b); p.add(l); }
    for (const cx of [-8, -4, 0, 4, 8]) { const cone = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.1, 10), mat(0xff8a1f)); cone.position.set(x + 14 + cx, 0.55, z + 20); p.add(cone); }
    const hp = new THREE.Group(); hp.position.set(x + 20, 0, z + 28); p.add(hp);
    box(hp, 0.4, 11, 0.4, 0x8a8a92, 0, 5.5, 0, { r: 0.05 }); box(hp, 4, 2.8, 0.2, 0xffffff, 0, 11.5, -0.5, { r: 0.05 });
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.07, 6, 18), mat(0xff6a1f)); rim.rotation.x = Math.PI / 2; rim.position.set(0, 10.6, -1.5); hp.add(rim);
    for (let fx = x - 20; fx <= x + 30; fx += 2.4) box(p, 0.15, 4, 0.15, 0x9aa0a8, fx, 2, z - 3, { r: 0.03 });
    box(p, 50, 3.6, 0.05, 0x9aa0a8, x + 5, 2.2, z - 3, { r: 0, matOpts: { transparent: true, opacity: 0.25 } });
    S.ball = new THREE.Mesh(new THREE.SphereGeometry(0.62, 18, 12), mat(0xe0453a, { roughness: 0.4 })); S.ball.castShadow = true; p.add(S.ball); S.ball.visible = false; }
  { const [x, z] = LUNCH, g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
    box(g, 8, 0.4, 3.4, 0xc0703a, 0, 3.2, 0, { r: 0.06 });
    for (const sz of [-2.6, 2.6]) box(g, 8, 0.35, 1.2, 0xc0703a, 0, 1.9, sz, { r: 0.05 });
    for (const sx of [-3.2, 3.2]) { box(g, 0.4, 3.2, 0.4, 0x8a4a2a, sx, 1.6, 0, { r: 0.04 }); box(g, 0.4, 0.4, 6.4, 0x8a4a2a, sx, 1.2, 0, { r: 0.04 }); }
    const t = tray(g); t.position.set(-1.0, 3.42, -0.7); t.rotation.y = Math.PI; const t2 = tray(g); t2.position.set(2.6, 3.42, -0.7); t2.rotation.y = Math.PI; }
  // the park: a bike path, a hill
  { const pth = new THREE.Mesh(new THREE.PlaneGeometry(90, 4.4), mat(0xd8cdb8, { roughness: 0.9 })); pth.rotation.x = -Math.PI / 2; pth.position.set(PARK[0], 0.04, PATH_Z); pth.receiveShadow = true; p.add(pth);
    const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x6cc04a, { roughness: 1 })); hill.scale.set(22, 4.2, 16); hill.position.set(HILL[0], -0.6, HILL[1]); hill.receiveShadow = true; p.add(hill);
    for (const [x, z, s] of [[-70, 30, 1.2], [-12, 52, 1.1], [-74, 60, 1.3], [-20, 30, 0.9]]) K.leafyTree(p, x, z, s, 2);
    for (const [x, z] of [[-30, 26], [-56, 26]]) K.bench(p, x, z, 0, 0x9a6a43); }
  // trees, lamps
  for (const [x, s, k] of [[-50, 1.1, 1], [-22, 1.0, 2], [22, 1.0, 3], [56, 1.1, 1], [96, 1.0, 2], [-118, 1.2, 4], [-74, 1.0, 3]]) K.leafyTree(p, x, -13.2, s, k);
  for (const [x, s] of [[-84, 1.1], [16, 1.0], [140, 1.1]]) K.leafyTree(p, x, 14.0, s, 4);
  for (const x of [-96, -64, -26, 26, 60, 92, 126]) K.lampPost(p, x, -8.8);
  for (const x of [-90, -50, -10, 30, 100, 150]) K.lampPost(p, x, 8.8);
  K.car(p, -60, -3.6, Math.PI / 2, 0x2f8fd6); K.car(p, 130, 4.0, -Math.PI / 2, 0xffd34d);
}
export function makeTown() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { shadow: 60 }));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ map: K.grassTex(), roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  K.mountains(scene, { r0: 1000, r1: 1250, n: 30 });
  street(scene, S);
  const fr = rng(31);
  for (let k = 0; k < 240; k++) {
    const x = (fr() - 0.5) * 900, z = (fr() - 0.5) * 900;
    if (Math.abs(z) < 80 && x > -200 && x < 200) continue;
    K.leafyTree(scene, x, z, 0.9 + fr() * 0.7, Math.floor(fr() * 9));
  }
  cast(scene, S, true);
  S.puff = puffs(scene); S.tag = tags(scene); S.burst = K.sparkle(scene); S.burst2 = K.sparkle(scene, 0xb0ffb8); S.zz = zees(scene);
  S.fol = new Crowd(scene, Array.from({ length: 60 }, () => ({ x: 0, z: 0 })), { seed: 12, faces: ['neutral', 'smile', 'happy', 'serious', 'shock'] });
  S.crowds = [S.fol];
  S.place = (cw, T, n, fn, { mode = 'idle', face = null, look = null, offset = 0, faceMix = null } = {}) => {
    for (const p of cw.people) if (p.i >= offset && p.i < offset + n) { const q = fn(p); p.x = q[0]; p.z = q[1]; p.ry = q[2] ?? p.ry; p.y = q[3] ?? 0; }
    cw.update(T, { mode, face, look, faceMix, keep: (p) => p.i >= offset && p.i < offset + n });
  };
  // birds (a V), kites (with strings to the kids), clouds to look up at, the setting sun
  S.birds = Array.from({ length: 7 }, () => { const b = bird(); b.scale.setScalar(1.6); scene.add(b); b.visible = false; return b; });
  S.flyBirds = (T, c, dir = [1, 0, 0.2], sp = 6) => {
    S.birds.forEach((b, i) => { const k = Math.ceil(i / 2) * (i % 2 ? 1 : -1); b.visible = true;
      b.position.set(c[0] + dir[0] * sp * T - Math.abs(k) * 2.2 * dir[0] + k * 2.2 * -dir[2], c[1] + Math.sin(T * 2 + i) * 0.3, c[2] + dir[2] * sp * T - Math.abs(k) * 2.2 * dir[2] + k * 2.2 * dir[0]);
      b.rotation.set(0, Math.atan2(dir[0], dir[2]), 0); const fl = Math.sin(T * 11 + i * 0.7) * 0.7; b.userData.wings[0].rotation.z = fl; b.userData.wings[1].rotation.z = -fl; });
  };
  S.kites = [[0xff6f9a, 0xffd34d], [0x2f8fd6, 0x3ecf8e]].map(([a, b]) => { const k = kite('#' + a.toString(16).padStart(6, '0'), '#' + b.toString(16).padStart(6, '0')); k.scale.setScalar(1.4); scene.add(k); k.visible = false; return k; });
  S.strings = S.kites.map(() => { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0xffffff })); scene.add(l); l.visible = false; return l; });
  S.flyKites = (T) => {
    S.kites.forEach((k, i) => {
      const [x, z] = KITES[i], kid = S.kk[i];
      S.put(kid, x, z, Math.PI - 0.3 + i * 0.6, { armR: [-2.3, 0, -0.2], head: [-0.5, 0, 0] }, 'happy');
      const kp = [x + 6 + Math.sin(T * 0.9 + i) * 1.2, 26 + i * 6 + Math.sin(T * 1.3 + i * 2) * 1.0, z - 10 - i * 4];
      k.visible = true; k.position.set(...kp); k.rotation.set(0.3, Math.PI + 0.2, Math.sin(T * 1.7 + i) * 0.25);
      k.userData.tail.children.forEach((t, j) => { t.position.x = Math.sin(T * 4 + j * 0.8 + i) * 0.3 * j * 0.4; t.rotation.z = Math.sin(T * 5 + j) * 0.5; });
      const h = S.hand(kid, 'R');
      const s = S.strings[i]; s.visible = true; s.geometry.setFromPoints([new THREE.Vector3(...h), new THREE.Vector3(kp[0], kp[1] - 1.4, kp[2])]);
    });
  };
  S.cloudH = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudT(true), transparent: true, depthWrite: false, fog: false })); scene.add(S.cloudH); S.cloudH.visible = false;
  S.cloudR = [0, 1, 2].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudT(false), transparent: true, depthWrite: false, fog: false })); scene.add(s); s.visible = false; return s; });
  S.sunDisk = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunT(), transparent: true, depthWrite: false, fog: false, toneMapped: false })); scene.add(S.sunDisk); S.sunDisk.visible = false;
  S.myBike = bike(0x3ecf8e); scene.add(S.myBike); S.myBike.visible = false;
  S.flyCane = cane(); scene.add(S.flyCane); S.flyCane.visible = false;
  // light moods: 0 day .. 1 sunset
  const PAL = [
    { sun: 0xfff0d6, si: 3.0, hemi: 0xdcefff, hi: 1.25, top: 0x2f86e0, bot: 0xcfe8ff, fog: 0xcfe6fb },
    { sun: 0xff9a5a, si: 2.5, hemi: 0xffc0a0, hi: 1.0, top: 0x4a4ab8, bot: 0xff9a5a, fog: 0xf2a080 },
  ];
  const cA = new THREE.Color(), cB = new THREE.Color();
  const mix = (a, b, k) => cA.setHex(a).lerp(cB.setHex(b), k).getHex();
  S.mood = 0;
  S.setMood = (k) => {
    k = clamp(k); S.mood = k; const A = PAL[0], B = PAL[1];
    S.sun.color.setHex(mix(A.sun, B.sun, k)); S.sun.intensity = lerp(A.si, B.si, k);
    S.hemi.color.setHex(mix(A.hemi, B.hemi, k)); S.hemi.intensity = lerp(A.hi, B.hi, k);
    S.sky.material.uniforms.top.value.setHex(mix(A.top, B.top, k)); S.sky.material.uniforms.bottom.value.setHex(mix(A.bot, B.bot, k));
    scene.fog.color.setHex(mix(A.fog, B.fog, k));
  };
  S.light = (x, z, k = 1, y = 0) => {
    S.sunAt(x, z, k);
    const sy = lerp(1, 0.3, S.mood);
    S.sun.position.set(x - 95 * k * (1 - sy) + 55 * k * sy, y + 95 * k * sy + 10, z + 75 * k * sy - 20 * (1 - sy) * k);
    S.sun.target.position.set(x, y, z);
  };
  S.reset = () => {
    S.hideCast(); S.setMood(0);
    S.puff.clear(); S.tag.clear(); S.zz.clear();
    for (const cw of S.crowds) cw.visible = false;
    for (const b of [S.burst, S.burst2]) b([0, 0, 0], 1, 0);
    for (const o of [...S.birds, ...S.kites, ...S.strings, S.cloudH, ...S.cloudR, S.sunDisk, S.myBike, S.ball, S.can, S.flyCane]) o.visible = false;
    S.setClock(2, 55);
  };
  S.reset();
  return S;
}

// ---------- home: the kitchen and Max's bedroom ----------
function fridge(scene) {
  const [x, z] = FRIDGE, g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const W = 4.6, D = 3.4, H = 8.0, fy0 = 5.0;          // the freezer: y 5.0..7.8
  const white = mat(0xf6f6f6, { roughness: 0.35 }), inner = mat(0xdaf0ff, { roughness: 0.4 });
  box(g, W, fy0, D, 0, 0, fy0 / 2, 0, { r: 0.2, material: white });                       // the fridge part (closed)
  box(g, W, 0.3, D, 0, 0, H - 0.05, 0, { r: 0.08, material: white });                       // top
  box(g, 0.25, H - fy0, D, 0, -W / 2 + 0.125, (H + fy0) / 2, 0, { r: 0.04, material: white }); // sides
  box(g, 0.25, H - fy0, D, 0, W / 2 - 0.125, (H + fy0) / 2, 0, { r: 0.04, material: white });
  box(g, W - 0.4, H - fy0, 0.2, 0, 0, (H + fy0) / 2, -D / 2 + 0.1, { r: 0.02, material: inner }); // back (frosty)
  box(g, W - 0.5, 0.12, D - 0.4, 0, 0, fy0 + 0.1, 0.1, { r: 0.02, material: inner });          // floor
  const shelf = [box(g, W - 0.5, 0.1, D - 0.6, 0, 0, fy0 + 1.45, 0.0, { r: 0.02, material: mat(0xffffff, { transparent: true, opacity: 0.55 }) })];   // a shelf
  // frost along the top edge: little icicles
  for (let k = 0; k < 9; k++) { const ic = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.3 + (k % 3) * 0.12, 5), mat(0xffffff, { roughness: 0.1 })); ic.rotation.x = Math.PI; ic.position.set(-1.9 + k * 0.47, H - 0.4, D / 2 - 0.4); g.add(ic); }
  // the phones inside: a heap on the floor and a row on the shelf, frosty; Max's (later) in an ice block
  const r = rng(9), ph = [];
  for (let k = 0; k < 14; k++) { const p = phone(k % 3 ? 'feed' : 'notif', 0.62); p.rotation.set(-Math.PI / 2 + (r() - 0.5) * 0.5, r() * 6, (r() - 0.5) * 0.4); p.position.set(-1.5 + (k % 5) * 0.75 + (r() - 0.5) * 0.2, fy0 + 0.25 + Math.floor(k / 5) * 0.14, -0.9 + r() * 1.6); g.add(p); ph.push(p); }
  for (let k = 0; k < 4; k++) { if (k === 2) continue; const p = phone('feed', 0.62); p.position.set(-1.4 + k * 0.9, fy0 + 2.15, -0.9); p.rotation.set(-0.25, 0, 0); g.add(p); shelf.push(p); }
  // frost sprites over the phones
  const fm = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, roughness: 0.2 });
  const fr = new THREE.Mesh(new THREE.BoxGeometry(W - 0.6, 0.12, D - 0.6), fm); fr.position.set(0, fy0 + 0.6, 0.05); g.add(fr); shelf.push(fr);
  // the cube of ice with Max's phone in it (on the shelf front)
  const ice = new THREE.Group(); ice.position.set(0.3, fy0 + 2.1, 0.6); ice.rotation.x = -0.45; g.add(ice);
  const ip = phone('notif', 0.55); ice.add(ip); ice.userData.phone = ip;
  ice.add(new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.24, 0.42), new THREE.MeshStandardMaterial({ color: 0xcfeaff, transparent: true, opacity: 0.42, roughness: 0.05, metalness: 0.1, depthWrite: false })));
  ice.visible = false;
  // the doors: the freezer (hinged on the right) and the fridge (closed)
  const door = new THREE.Group(); door.position.set(W / 2, 0, D / 2); g.add(door);
  box(door, W, H - fy0 - 0.05, 0.3, 0, -W / 2, (H + fy0) / 2, 0.15, { r: 0.12, material: white });
  box(door, 0.2, 1.6, 0.25, 0xc8ccd2, -W + 0.4, (H + fy0) / 2, 0.42, { r: 0.08, matOpts: { metalness: 0.6, roughness: 0.25 } });
  box(door, W - 0.6, H - fy0 - 0.5, 0.06, 0, -W / 2, (H + fy0) / 2, -0.02, { r: 0.04, material: inner });
  box(g, 0.2, 2.4, 0.25, 0xc8ccd2, -W / 2 + 0.4, fy0 - 1.6, D / 2 + 0.15, { r: 0.08, matOpts: { metalness: 0.6, roughness: 0.25 } });
  box(g, W - 0.05, 0.08, 0.06, 0xd8d8d8, 0, fy0 - 0.02, D / 2 + 0.02, { r: 0.02 });
  // magnets and a drawing on the fridge door
  const dr = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), new THREE.MeshStandardMaterial({ map: posterTex(2), roughness: 0.8 })); dr.position.set(-0.6, 3.6, D / 2 + 0.03); g.add(dr);
  for (const [mx, my, c] of [[-1.2, 4.2, 0xe0453a], [0.1, 4.2, 0x2f8fd6], [1.2, 2.6, 0xffd34d]]) box(g, 0.3, 0.3, 0.12, c, mx, my, D / 2 + 0.08, { r: 0.08 });
  const lt = new THREE.PointLight(0xcfe8ff, 0, 9, 1.6); lt.position.set(0, fy0 + 1.4, 1.2); g.add(lt);
  return { g, door, ice, shelf, top: [x, fy0, z], open: (k) => { door.rotation.y = k * 1.9; lt.intensity = k * 7; } };
}
export function makeHome() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.background = new THREE.Color(0xbfe4ff);
  S.hemi = new THREE.HemisphereLight(0xfff4e0, 0x8a6a4a, 1.3); scene.add(S.hemi);
  S.sun = new THREE.DirectionalLight(0xfff0d6, 2.0); S.sun.position.set(14, 26, 22); S.sun.castShadow = true; S.sun.shadow.mapSize.set(2048, 2048);
  Object.assign(S.sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 90 }); scene.add(S.sun); scene.add(S.sun.target);
  S.fill = new THREE.PointLight(0xffe8c8, 40, 40, 1.4); S.fill.position.set(0, 11, 6); scene.add(S.fill);
  const W = 30, D = 22, H = 15;
  const wall = new THREE.MeshStandardMaterial({ color: 0xfff1d6, roughness: 0.9 });
  const add = (w, h, d, x, y, z, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; scene.add(b); return b; };
  const fl = new THREE.Mesh(new THREE.BoxGeometry(W, 0.4, D), new THREE.MeshStandardMaterial({ map: K.tileTex(10), color: 0xfff8ee, roughness: 0.6 })); fl.position.y = -0.2; fl.receiveShadow = true; scene.add(fl);
  add(0.6, H, D, W / 2, H / 2, 0, wall); add(0.6, H, D, -W / 2, H / 2, 0, wall);
  add(W, 0.6, D, 0, H + 0.3, 0, mat(0xfbfbf8));
  // the front wall with the front door (x -5..-1, hinged at x -5, opens inward) and a window (x -1..5)
  { const f = (S.front = new THREE.Group()); scene.add(f); const fz = D / 2;
    const fw = (w, h, x, y) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.6), wall); b.position.set(x, y, fz); b.receiveShadow = true; f.add(b); };
    fw(10, H, -10, H / 2); fw(6, H, 7, H / 2); fw(5, H, 12.5, H / 2); fw(6, 5.6, 2, H - 2.8); fw(6, 4, 2, 2);
    fw(4, 5.4, -3, H - 2.7);
    S.door = new THREE.Group(); S.door.position.set(-5, 0, fz - 0.35); f.add(S.door);
    box(S.door, 4.0, 9.6, 0.4, 0x2f8fd6, 2.0, 4.8, 0, { r: 0.06 });
    box(S.door, 0.3, 0.3, 0.3, 0xf2c14e, 3.5, 4.6, -0.3, { r: 0.1 });
    for (const [w, h, x, y] of [[5.4, 0.4, 2, 9.6], [5.4, 0.4, 2, 4.0], [0.35, 5.6, -0.85, 6.8], [0.35, 5.6, 4.85, 6.8], [0.18, 5.6, 2, 6.8]]) box(f, w, h, 0.5, 0xffffff, x, y, fz - 0.05, { r: 0.03 });
    K.frame(f, -10, 8.0, fz - 0.4, 3.0, 2.2, 0x8a5a3a, '#7fc6f0'); K.shelf(f, 10, 6.5, fz - 0.8, 5, 6, 8);
    // outside the front door: the porch, an evening sky
    S.duskMat = new THREE.MeshBasicMaterial({ color: 0xff9a6a });
    const dk = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), S.duskMat); dk.position.set(-3, 10, fz + 14); dk.rotation.y = Math.PI; f.add(dk);
    const pf = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), mat(0xb08060)); pf.rotation.x = -Math.PI / 2; pf.position.set(-3, 0.02, fz + 5); f.add(pf);
    for (const sx of [-6, 1]) K.bush(f, sx, fz + 8, 1.0, 0x3f9e3c);
    S.porchLight = new THREE.PointLight(0xffb070, 0, 20, 1.6); S.porchLight.position.set(-3, 9, fz + 3); f.add(S.porchLight); }
  // the back wall with the window (8 x 6, centre at x 6, y 7)
  const wx = WIN[0], ww = 8, wh = 6, wy = 7, bz = -D / 2;
  add(wx - ww / 2 + W / 2, H, 0.6, (-W / 2 + wx - ww / 2) / 2, H / 2, bz, wall);
  add(W / 2 - wx - ww / 2, H, 0.6, (wx + ww / 2 + W / 2) / 2, H / 2, bz, wall);
  add(ww, wy - wh / 2, 0.6, wx, (wy - wh / 2) / 2, bz, wall);
  add(ww, H - wy - wh / 2, 0.6, wx, (H + wy + wh / 2) / 2, bz, wall);
  for (const [w, h, x, y] of [[ww + 0.6, 0.4, wx, wy + wh / 2], [ww + 0.6, 0.4, wx, wy - wh / 2], [0.35, wh, wx - ww / 2, wy], [0.35, wh, wx + ww / 2, wy], [0.18, wh, wx, wy], [ww, 0.18, wx, wy]])
    box(scene, w, h, 0.5, 0xffffff, x, y, bz + 0.05, { r: 0.03 });
  for (const s of [-1, 1]) box(scene, 1.6, 7.6, 0.3, 0xff9cc0, wx + s * (ww / 2 + 1.1), wy + 0.4, bz + 0.5, { r: 0.12 });
  // the counter along the back wall (x -14..8.6), cupboards, the sink under the window
  { const cz = bz + 1.85;
    add(22.6, 3.3, 3.1, -2.7, 1.65, cz, mat(0x7fc6c0, { roughness: 0.6 }));
    add(23.0, 0.3, 3.5, -2.7, 3.45, cz + 0.1, mat(0xf4f4f0, { roughness: 0.35 }));
    for (let x = -13; x <= 7; x += 3.1) box(scene, 0.12, 0.6, 0.12, 0xd8d8d8, x, 2.6, cz + 1.6, { r: 0.03 });
    add(10, 3.8, 1.6, -9, 10.2, bz + 1.1, mat(0x7fc6c0, { roughness: 0.6 }));
    for (const x of [-12.5, -9, -5.5]) box(scene, 0.1, 0.8, 0.12, 0xd8d8d8, x + 1.2, 9.0, bz + 1.95, { r: 0.03 });
    const sink = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.2, 2.0), mat(0xb8c0c8, { metalness: 0.5, roughness: 0.25 })); sink.position.set(wx - 2.6, 3.55, cz); scene.add(sink);
    box(scene, 0.25, 1.6, 0.25, 0xc8ccd2, wx - 2.6, 4.3, cz - 1.0, { r: 0.08, matOpts: { metalness: 0.6, roughness: 0.25 } });
    box(scene, 0.22, 0.22, 1.0, 0xc8ccd2, wx - 2.6, 5.0, cz - 0.6, { r: 0.08, matOpts: { metalness: 0.6, roughness: 0.25 } });
    box(scene, 1.6, 1.2, 1.0, 0xe0453a, -11.5, 4.2, cz, { r: 0.25 });
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.4, 0.8, 14), mat(0xd8692a)); pot.position.set(wx + 2.4, 4.0, cz - 0.3); scene.add(pot);
    for (const [x, z] of [[0, 0], [0.3, 0.2], [-0.3, 0.1]]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), mat(0x4fae45)); l.position.set(wx + 2.4 + x, 4.7 + z, cz - 0.3 + z); scene.add(l); } }
  S.fridge = fridge(scene);
  // outside the window: the yard, the hedge, the sky (Grandma Rose cartwheels past at the end)
  { const og = mat(0x6cc04a, { roughness: 1 }); const o = new THREE.Mesh(new THREE.PlaneGeometry(90, 40), og); o.rotation.x = -Math.PI / 2; o.position.set(0, -0.05, bz - 20); scene.add(o);
    K.flowerBed(scene, wx - 4, bz - 3.6, 10, 2.2); K.flowerBed(scene, wx + 6, bz - 3.6, 6, 2.2, [0xff5c8a, 0xffd34d, 0xff9a3d]);
    for (let x = -14; x <= 26; x += 1.6) K.bush(scene, x, bz - 14, 1.0, 0x3f9e3c);
    S.skyMat = new THREE.MeshBasicMaterial({ color: 0x9fd4ff }); const sky = new THREE.Mesh(new THREE.PlaneGeometry(160, 70), S.skyMat); sky.position.set(0, 20, bz - 40); scene.add(sky);
    K.leafyTree(scene, -6, bz - 20, 1.0, 2); K.leafyTree(scene, 22, bz - 22, 1.1, 3); }
  // the dining table, four chairs
  { K.table(scene, TABLE[0], TABLE[1], { W: 9, D: 5.5, H: 3.4, color: 0x9a6a43, cloth: 0xfff4e0 });
    for (const [x, z, ry] of [[-2.2, -3.6, 0], [2.2, -3.6, 0], [-2.2, 3.6, Math.PI], [2.2, 3.6, Math.PI]]) K.chair(scene, TABLE[0] + x, TABLE[1] + z, ry, 0xc0703a);
    S.prunes = prunes(); S.prunes.position.set(TABLE[0] + 0.4, TOP + 0.02, TABLE[1] - 0.2); scene.add(S.prunes);
    S.bfast = new THREE.Group(); scene.add(S.bfast);
    for (const [x, z] of [[-2.2, -1.4], [-2.2, 1.4]]) { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.75, 0.1, 24), mat(0xffffff, { roughness: 0.3 })); pl.position.set(TABLE[0] + x, TOP + 0.05, TABLE[1] + z); S.bfast.add(pl);
      for (let k = 0; k < 3; k++) { const pc = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.12, 18), mat(0xe8b060)); pc.position.set(TABLE[0] + x, TOP + 0.16 + k * 0.12, TABLE[1] + z); S.bfast.add(pc); } }
    S.dinner = new THREE.Group(); scene.add(S.dinner);
    for (const [x, z] of [[-2.4, -1.6], [2.4, -1.6], [-2.4, 1.6], [2.4, 1.6]]) { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.75, 0.1, 24), mat(0xffffff, { roughness: 0.3 })); pl.position.set(TABLE[0] + x, TOP + 0.05, TABLE[1] + z); S.dinner.add(pl); }
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.0, 0.6, 20), mat(0xe0453a)); sp.position.set(TABLE[0], TOP + 0.35, TABLE[1]); S.dinner.add(sp);
    const nd = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.2, 20), mat(0xffd890)); nd.position.set(TABLE[0], TOP + 0.6, TABLE[1]); S.dinner.add(nd); }
  // the armchair (big), a reading lamp, the rug, a wall clock
  { const [x, z] = ARM, g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = -Math.PI / 2; scene.add(g); g.scale.setScalar(1.3);
    const c = 0x6a8a5a; box(g, 5, 1.6, 4.2, c, 0, 1.6, 0, { r: 0.45 }); box(g, 5, 4.6, 1.1, c, 0, 3.6, -1.7, { r: 0.45 });
    for (const s of [-1, 1]) box(g, 0.9, 2.8, 4.2, c, s * 2.45, 2.3, 0, { r: 0.4 });
    box(g, 3.9, 0.7, 3.2, 0x8aaa6a, 0, 2.6, 0.3, { r: 0.3 });
    for (const sx of [-2, 2]) for (const sz of [-1.6, 1.6]) box(g, 0.4, 0.8, 0.4, 0x5a3a24, sx, 0.4, sz, { r: 0.08 });
    S.armSeat = 2.95 * 1.3;
    const lamp = new THREE.Group(); lamp.position.set(x + 2.5, 0, z + 5.0); scene.add(lamp); box(lamp, 0.25, 9, 0.25, 0x3a3a3a, 0, 4.5, 0, { r: 0.05 });
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.5, 1.8, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0xfff1c8, emissive: 0xffd890, emissiveIntensity: 0.5, side: THREE.DoubleSide })); sh.position.y = 9.4; lamp.add(sh); }
  K.rug(scene, 3, 0, 12, 8, 0x5fb8e8);
  { const ck = new THREE.Mesh(new THREE.CircleGeometry(1.2, 32), new THREE.MeshStandardMaterial({ map: clockTex(7, 45), roughness: 0.5 })); ck.position.set(W / 2 - 0.32, 10.5, -3.6); ck.rotation.y = -Math.PI / 2; scene.add(ck); }
  K.frame(scene, -3, 9.0, bz + 0.4, 3.0, 2.2, 0x8a5a3a, '#ff9cc0');

  // ----- Max's bedroom (x 58..82, z -10..10), the bed against the back wall, a window in the left wall -----
  { const bw = 24, bd = 20, bh = 14, cx = RX, wallB = new THREE.MeshStandardMaterial({ color: 0xbfd8f2, roughness: 0.9 });
    const f2 = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.4, bd), new THREE.MeshStandardMaterial({ map: K.tileTex(8), color: 0xd8b890, roughness: 0.7 })); f2.position.set(cx, -0.2, 0); f2.receiveShadow = true; scene.add(f2);
    add(bw, bh, 0.6, cx, bh / 2, -bd / 2, wallB); add(0.6, bh, bd, cx + bw / 2, bh / 2, 0, wallB);
    add(bw, 0.6, bd, cx, bh + 0.3, 0, mat(0xfbfbf8));
    // left wall with a window (z -5..1, y 4.5..10)
    const lx = cx - bw / 2;
    add(0.6, bh, 5, lx, bh / 2, -7.5, wallB); add(0.6, bh, 9, lx, bh / 2, 5.5, wallB); add(0.6, 4.5, 6, lx, 2.25, -2, wallB); add(0.6, 4, 6, lx, 12, -2, wallB);
    for (const [h, d, y, z] of [[0.4, 6.6, 10, -2], [0.4, 6.6, 4.5, -2], [5.5, 0.35, 7.25, -5], [5.5, 0.35, 7.25, 1], [5.5, 0.18, 7.25, -2]]) box(scene, 0.5, h, d, 0xffffff, lx + 0.05, y, z, { r: 0.03 });
    S.roomSky = new THREE.MeshBasicMaterial({ color: 0x1a2350 }); const rs = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), S.roomSky); rs.position.set(lx - 12, 8, -2); rs.rotation.y = Math.PI / 2; scene.add(rs);
    K.leafyTree(scene, lx - 9, -6, 0.8, 3);
    // the bed: frame, mattress, blanket, pillow, headboard
    const [bx0, bz0] = BED;
    box(scene, 5.2, 1.4, 8.6, 0x8a5a3a, bx0, 0.7, bz0 - 0.2, { r: 0.1 });
    box(scene, 4.8, 0.9, 8.0, 0xffffff, bx0, BED_TOP - 0.45, bz0 - 0.2, { r: 0.2 });
    S.blanket = box(scene, 5.0, 0.35, 5.0, 0xe0453a, bx0, BED_TOP + 0.1, bz0 + 1.3, { r: 0.15 });
    box(scene, 3.0, 0.7, 1.6, 0xffffff, bx0, BED_TOP + 0.3, bz0 - 3.4, { r: 0.3 });
    box(scene, 5.4, 4.6, 0.5, 0x8a5a3a, bx0, 2.3, -bd / 2 + 0.5, { r: 0.1 });
    // the nightstand with a lamp; posters; a desk; clothes on the floor
    box(scene, 2.2, 2.6, 2.2, 0xf2f2f2, bx0 + 4.2, 1.3, -8.4, { r: 0.08 });
    const lp = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.6, 0.9, 12), new THREE.MeshStandardMaterial({ color: 0xfff1c8, emissive: 0xffd890, emissiveIntensity: 0.4 })); lp.position.set(bx0 + 4.2, 3.2, -8.4); scene.add(lp);
    for (const [k, x] of [[0, cx - 6], [1, cx + 1.5], [2, cx + 6.5]]) { const pm = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.6), new THREE.MeshStandardMaterial({ map: posterTex(k), roughness: 0.8 })); pm.position.set(x, 8.2, -bd / 2 + 0.32); scene.add(pm); }
    box(scene, 6, 0.3, 2.6, 0x9a6a43, cx + 7, 3.6, -8.4, { r: 0.05 }); for (const sx of [-2.7, 2.7]) box(scene, 0.3, 3.6, 2.4, 0x8a5a3a, cx + 7 + sx, 1.8, -8.4, { r: 0.04 });
    box(scene, 3.0, 2.0, 0.3, 0x1a1a22, cx + 7, 4.9, -9.2, { r: 0.05 }); box(scene, 2.7, 1.7, 0.05, 0x2f8fd6, cx + 7, 4.9, -9.02, { r: 0.02, matOpts: { emissive: new THREE.Color(0x2f6fd6), emissiveIntensity: 0.6 } });
    for (const [x, z, c, r2] of [[cx + 2, 3, 0x2f8fd6, 0.4], [cx + 3.4, 4.2, 0xffd34d, 1.2], [cx - 1, 5, 0x3a3a44, 2.0]]) { const b = box(scene, 1.8, 0.25, 1.4, c, x, 0.15, z, { r: 0.1 }); b.rotation.y = r2; }
    K.rug(scene, cx + 1, 2, 9, 6, 0x8e44ad);
    S.glow = new THREE.PointLight(0x7fb8ff, 0, 7, 1.5); scene.add(S.glow);
    S.roomLamp = new THREE.PointLight(0xffe0b0, 30, 30, 1.4); S.roomLamp.position.set(cx, 11, 2); scene.add(S.roomLamp); }

  cast(scene, S, false);
  S.puff = puffs(scene); S.tag = tags(scene); S.burst = K.sparkle(scene); S.burst2 = K.sparkle(scene, 0xb0ffb8); S.zz = zees(scene);
  S.dropPhone = phone('mail', 1); scene.add(S.dropPhone); S.dropPhone.visible = false;
  S.light = () => {};
  // the kitchen's light: 0 morning, 1 afternoon, 2 evening (the window sky darkens, the lamp light warms)
  S.setTime = (k) => { S.skyMat.color.setHex(k < 0.5 ? 0xbfe8ff : k < 1.5 ? 0x9fd4ff : 0xff9a6a); S.sun.intensity = k < 1.5 ? 2.0 : 1.2; S.sun.color.setHex(k < 1.5 ? 0xfff0d6 : 0xffb070); S.hemi.intensity = k < 1.5 ? 1.3 : 1.15; };
  S.reset = () => {
    S.hideCast(); S.puff.clear(); S.tag.clear(); S.zz.clear(); for (const b of [S.burst, S.burst2]) b([0, 0, 0], 1, 0);
    S.setTime(0); S.fridge.open(0); S.fridge.ice.visible = false; for (const m of S.fridge.shelf) m.visible = true; S.door.rotation.y = 0; S.porchLight.intensity = 0;
    S.prunes.visible = false; S.bfast.visible = false; S.dinner.visible = false; S.glow.intensity = 0; S.dropPhone.visible = false;
  };
  S.reset();
  return S;
}
