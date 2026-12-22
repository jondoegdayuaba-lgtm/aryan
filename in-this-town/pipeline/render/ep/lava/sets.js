// Sets for "In This Town - The Floor Is Lava" (Part 18).
// 'town': one long street. North side, west to east: the school with its clock tower (the race starts on its steps),
//         a row of benches, a row of parked cars, a long picket fence past the playground, the ice cream stand (finish line).
//         South side: the bakery (with its zipline over the road), Mr. Peterson's house, the "everybody's ready" corner.
//         Every Friday from three to four the ground is lava; touch it and you turn into a garden gnome.
import * as THREE from 'three';
import { box, mat, rbox, geo, canvasTex, rng, clamp, glowSprite } from '/src/lib.js';
import { Character } from '/src/char.js';
import { Pet } from '/src/animals.js';
import * as K from '/src/kit.js';

// ---------- looks ----------
export const ME = { roblox: true, skin: 0xf3c9a2, hair: 0x5a3018, hairStyle: 'messy', shirt: 0xe0453a, hoodie: true, pants: 0x2f4f86, jeans: true,
  sneakers: 0xf4f4f4, sole: 0xffffff, scale: 0.88 };
export const ME_SOCKS = { ...ME, sneakers: 0, shoes: 0xf7f7f7, sole: 0xe6e6e6 };
export const MAYA = { roblox: true, tee: true, skin: 0xe8b48a, hair: 0x2b1d14, hairStyle: 'ponytail', hat: 'headband', hatColor: 0xff6f91, shirt: 0x8e5cf0,
  pants: 0x23262e, sneakers: 0xff6f91, sole: 0xffffff, scale: 0.88 };
export const SAM = { roblox: true, tee: true, skin: 0x9c6a45, hair: 0x1f1a18, hairStyle: 'short', hat: 'cap', hatColor: 0x2f8fd6, shirt: 0xffd34d,
  pants: 0x2f4f86, sneakers: 0x3ecf8e, sole: 0xffffff, scale: 0.6 };
const MAIL = { roblox: true, skin: 0xf0c8a0, hair: 0x6b4630, hairStyle: 'short', mustache: 0x6b4630, hat: 'cap', hatColor: 0x2b3a67, shirt: 0x8fc0ea,
  pants: 0x2b3a67, shoes: 0x1a1a1e, sole: 0x1a1a1e };
const BAKER = { roblox: true, skin: 0xf3c9a2, hair: 0x3a2a1e, hairStyle: 'short', mustache: 0x3a2a1e, hat: 'chef', shirt: 0xffffff, apron: 0xf0f0f0,
  pants: 0x3a3e4a, shoes: 0x1a1a1e, sole: 0x1a1a1e, belly: true };
export const PETER = { roblox: true, skin: 0xf3cfb0, hair: 0xdcdce2, hairStyle: 'short', glasses: true, mustache: 0xdcdce2, shirt: 0xf2f2f2, jacket: 0x6a8a5a,
  pants: 0x8a7a6a, slippers: 0x8a4a3a };
const MRS_P = { roblox: true, skin: 0xf3cfb0, hair: 0xe6e6ea, hairStyle: 'bun', glasses: true, shirt: 0xff8fa8, pants: 0x5a4a7a, shoes: 0x6b4630, sole: 0x3a2a1e };
export const JOGGER = { roblox: true, tee: true, skin: 0x7a4f33, hair: 0x15110e, hairStyle: 'short', hat: 'headband', hatColor: 0xe0453a, shirt: 0x3ecf8e,
  pants: 0x23262e, sneakers: 0xff6f91, sole: 0xffffff };
const LADY = { roblox: true, skin: 0xf6d2b0, hair: 0xd8692a, hairStyle: 'long', shirt: 0x58c4f0, pants: 0x34405e, shoes: 0xffffff, sole: 0xffffff };
const NEWSMAN = { roblox: true, skin: 0xe3b48b, hair: 0x2d2119, hairStyle: 'short', glasses: true, shirt: 0xffffff, tie: 0x2f5d8a, pants: 0x3a3e4a,
  shoes: 0x1a1a1e, sole: 0x1a1a1e };
const SERVER = { roblox: true, skin: 0xf3c9a2, hair: 0xf2c75c, hairStyle: 'ponytail', hat: 'paper', shirt: 0xffffff, apron: 0xff8fb0, pants: 0x2a2f3a,
  shoes: 0xffffff, sole: 0xffffff };
const CUSTOMER = { roblox: true, skin: 0x9c6a45, hair: 0x1f1a18, hairStyle: 'afro', shirt: 0xffd34d, pants: 0x34405e, shoes: 0xffffff, sole: 0xffffff };
const KIDS = [
  { roblox: true, tee: true, skin: 0xe8b48a, hair: 0x1c1712, hairStyle: 'spiky', shirt: 0xff6f91, pants: 0x2b3a67, jeans: true, sneakers: 0xffffff, scale: 0.84 },
  { roblox: true, tee: true, skin: 0x9c6a45, hair: 0x1f1a18, hairStyle: 'afro', shirt: 0xffd34d, pants: 0x2f3550, sneakers: 0xffffff, scale: 0.85 },
  { roblox: true, skin: 0xf0c8a0, hair: 0x8a5a3a, hairStyle: 'pigtails', shirt: 0xffffff, jacket: 0xb68cf0, pants: 0x34405e, jeans: true, sneakers: 0xb68cf0, scale: 0.82 },
  { roblox: true, tee: true, skin: 0x7a4f33, hair: 0x15110e, hairStyle: 'short', shirt: 0x58c4f0, pants: 0x2a4fb0, sneakers: 0xffffff, scale: 0.8 },
  { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0xf2c75c, hairStyle: 'short', hat: 'cap', hatColor: 0xe0453a, shirt: 0x3ecf8e, pants: 0x23262e, sneakers: 0xe0453a, scale: 0.84 },
];

// ---------- layout ----------
export const SCHOOL = [-150, -18];       // school front at z = -18 (faces +z); its steps reach the sidewalk
export const STOOP_Y = 1.4;
export const BENCH_X = [-132, -122, -112, -102], BENCH_Z = -9.8, BENCH_Y = 1.8;   // the benches along the north sidewalk
export const CAR_X = [-86, -75, -64, -53, -42], CAR_Z = -4.3;                     // parked cars, noses to +x
export const FENCE_Z = -12.6, FENCE_X = [-32, 86], FENCE_Y = 3.25;               // the long picket fence (top rail)
export const PLAY = [58, -30];                                                     // the playground (x 34..84, z -13.6..-46)
export const SLIDE = [58, -35.5], DECK_Y = 6.0, LIP_Z = -25.2, LIP_Y = 1.45;       // slide platform centre; the chute ends at LIP_Z
export const PBENCH = [58, -14.6];                                                // the playground bench (faces the slide)
export const STONES = [-16.9, -18.5, -20.0, -21.35, -22.2];                       // backpack, lunchbox, skateboard, shoe, shoe (z, x = 58)
export const GAP_Z = -23.7;                                                       // where I step down
export const ICE = [108, -14], ICE_Y = 1.2;                                       // the ice cream deck (x 92..124, z -20..-8.4)
export const FINISH_X = 97;
export const BAKERY = [-16, 24];
export const CUST_H = [-10, -22];                                                 // the house the bakery zips to
export const PETER_H = [-48, 22];
export const READY = [-84, 9];                                                    // the "everybody's ready" corner (south sidewalk)
export const LAVA_Y = 0.62;

// ---------- textures ----------
const wrap9 = (w, h, f) => { for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) f(ox, oy); };
const lavaTex = () => canvasTex(512, 512, (g, w, h) => {
  const r = rng(5);
  g.fillStyle = '#ff5a14'; g.fillRect(0, 0, w, h);
  // big soft orange-yellow pools
  for (let i = 0; i < 26; i++) {
    const x = r() * w, y = r() * h, rad = 40 + r() * 90, hot = r() < 0.5;
    wrap9(w, h, (ox, oy) => {
      const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad);
      gr.addColorStop(0, hot ? 'rgba(255,214,74,0.95)' : 'rgba(255,140,30,0.9)'); gr.addColorStop(1, 'rgba(255,120,30,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x + ox, y + oy, rad, 0, Math.PI * 2); g.fill();
    });
  }
  // dark cooled crust plates with soft edges
  for (let i = 0; i < 22; i++) {
    const x = r() * w, y = r() * h, rad = 16 + r() * 34, n = 7, pts = [];
    for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2 + r() * 0.5, d = rad * (0.7 + r() * 0.5); pts.push([Math.cos(a) * d, Math.sin(a) * d]); }
    wrap9(w, h, (ox, oy) => {
      g.save(); g.translate(x + ox, y + oy); g.shadowColor = 'rgba(255,200,60,0.9)'; g.shadowBlur = 10;
      g.fillStyle = r() < 0.5 ? '#a8280c' : '#c4380e'; g.beginPath(); pts.forEach(([px, py], k) => (k ? g.lineTo(px, py) : g.moveTo(px, py))); g.closePath(); g.fill();
      g.restore();
    });
  }
  // bright yellow swirls
  g.lineCap = 'round';
  for (let i = 0; i < 18; i++) {
    const x = r() * w, y = r() * h, a = r() * 6.28, L = 40 + r() * 70;
    wrap9(w, h, (ox, oy) => {
      g.strokeStyle = 'rgba(255,236,120,0.85)'; g.lineWidth = 3 + r() * 5;
      g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + Math.cos(a) * L, y + oy + Math.sin(a) * L * 0.3, x + ox + Math.cos(a + 0.8) * L, y + oy + Math.sin(a + 0.8) * L); g.stroke();
    });
  }
}, { repeat: [1, 1] });
const glowTex = () => canvasTex(256, 256, (g, w, h) => {
  const r = rng(9);
  g.clearRect(0, 0, w, h); g.lineCap = 'round';
  for (let i = 0; i < 14; i++) {
    const x = r() * w, y = r() * h, a = r() * 6.28, L = 30 + r() * 50;
    wrap9(w, h, (ox, oy) => {
      g.strokeStyle = 'rgba(255,240,160,0.9)'; g.lineWidth = 2 + r() * 4;
      g.beginPath(); g.moveTo(x + ox, y + oy); g.bezierCurveTo(x + ox + Math.cos(a) * L, y + oy, x + ox, y + oy + Math.sin(a) * L, x + ox + Math.cos(a + 1) * L, y + oy + Math.sin(a + 1) * L); g.stroke();
    });
  }
}, { repeat: [1, 1] });
const clockTex = () => canvasTex(512, 512, (g, w) => {
  g.fillStyle = '#2b3a67'; g.beginPath(); g.arc(256, 256, 252, 0, 6.3); g.fill();
  g.fillStyle = '#fffbea'; g.beginPath(); g.arc(256, 256, 226, 0, 6.3); g.fill();
  g.fillStyle = '#1c1a24'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 62px Montserrat';
  for (let k = 1; k <= 12; k++) { const a = k / 12 * Math.PI * 2; g.fillText(String(k), 256 + Math.sin(a) * 180, 256 - Math.cos(a) * 180); }
  for (let k = 0; k < 60; k++) { const a = k / 60 * Math.PI * 2, r0 = k % 5 ? 214 : 206; g.lineWidth = k % 5 ? 3 : 7; g.strokeStyle = '#1c1a24';
    g.beginPath(); g.moveTo(256 + Math.sin(a) * r0, 256 - Math.cos(a) * r0); g.lineTo(256 + Math.sin(a) * 224, 256 - Math.cos(a) * 224); g.stroke(); }
  void w;
});
const tallyTex = (maya, me) => canvasTex(512, 384, (g) => {
  g.fillStyle = '#7a4a26'; g.fillRect(0, 0, 512, 384);
  g.fillStyle = '#2f3b33'; g.fillRect(22, 22, 468, 340);
  g.fillStyle = '#ffffff'; g.font = '900 50px Comic Sans MS, Montserrat'; g.textAlign = 'center'; g.fillText('FRIDAY RACE', 256, 82);
  g.font = '900 64px Comic Sans MS, Montserrat'; g.textAlign = 'left';
  g.fillStyle = '#ff9ad5'; g.fillText('MAYA', 52, 190); g.fillStyle = '#fff3a0'; g.fillText(String(maya), 340, 190);
  g.fillStyle = '#9ad5ff'; g.fillText('ME', 52, 300); g.fillStyle = '#fff3a0'; g.fillText(String(me), 340, 300);
  g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 4; g.beginPath(); g.moveTo(40, 225); g.lineTo(472, 225); g.stroke();
});
const finishTex = () => canvasTex(1024, 192, (g) => {
  const s = 32;
  for (let y = 0; y < 192; y += s) for (let x = 0; x < 1024; x += s) { g.fillStyle = ((x + y) / s) % 2 ? '#ffffff' : '#1c1a24'; g.fillRect(x, y, s, s); }
  g.fillStyle = '#ffd34d'; g.fillRect(260, 24, 504, 144);
  g.fillStyle = '#e0453a'; g.font = '900 112px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FINISH', 512, 100);
});
const backAt4Tex = () => canvasTex(256, 160, (g) => {
  g.fillStyle = '#d9b27a'; g.fillRect(0, 0, 256, 160);
  g.fillStyle = '#3a2a1e'; g.font = '900 50px Comic Sans MS, Montserrat'; g.textAlign = 'center'; g.fillText('BACK', 128, 66); g.fillText('AT 4', 128, 126);
});

// ---------- props ----------
function holdIn(c, obj, side = 'R', off = [0, -2.1, 0.25], rot = [0, 0, 0]) {
  const sh = side === 'R' ? c.shR : c.shL;
  obj.position.set(...off); obj.rotation.set(...rot); sh.add(obj); return obj;
}
export function backpack(color = 0x2f8fd6) {
  const g = new THREE.Group();
  box(g, 1.6, 1.9, 0.75, color, 0, 0, 0, { r: 0.28 });
  box(g, 1.2, 0.8, 0.3, 0xffd34d, 0, -0.38, 0.46, { r: 0.12 });
  box(g, 0.24, 0.1, 0.24, 0xffffff, 0, -0.05, 0.62, { r: 0.04 });
  box(g, 1.64, 0.18, 0.78, 0x2b3a67, 0, 0.55, 0, { r: 0.06 });
  return g;
}
export function lunchbox() {
  const g = new THREE.Group();
  box(g, 1.4, 1.0, 0.65, 0xe0453a, 0, 0, 0, { r: 0.12 });
  box(g, 1.44, 0.14, 0.7, 0xffffff, 0, 0.22, 0, { r: 0.04 });
  box(g, 0.5, 0.5, 0.06, 0xffd34d, 0, -0.15, 0.34, { r: 0.12 });   // a star sticker
  box(g, 0.7, 0.12, 0.14, 0x1c1a24, 0, 0.66, 0, { r: 0.05 }); box(g, 0.12, 0.25, 0.14, 0x1c1a24, -0.3, 0.56, 0, { r: 0.04 }); box(g, 0.12, 0.25, 0.14, 0x1c1a24, 0.3, 0.56, 0, { r: 0.04 });
  return g;
}
export function skateboard() {
  const g = new THREE.Group();
  box(g, 3.1, 0.16, 0.95, 0x3ecf8e, 0, 0, 0, { r: 0.07 });
  box(g, 2.9, 0.04, 0.85, 0x2a2a2e, 0, 0.09, 0, { r: 0.02, cast: false });
  box(g, 1.0, 0.03, 0.5, 0xffd34d, 0, -0.09, 0, { r: 0.02, cast: false });
  for (const sx of [-1.05, 1.05]) {
    box(g, 0.25, 0.2, 0.7, 0xb8bcc4, sx, -0.17, 0, { r: 0.04 });
    for (const sz of [-0.38, 0.38]) { const w = new THREE.Mesh(geo('skw', () => new THREE.CylinderGeometry(0.16, 0.16, 0.16, 12)), mat(0xff6f91)); w.rotation.x = Math.PI / 2; w.position.set(sx, -0.3, sz); g.add(w); }
  }
  return g;
}
export function shoe() {
  const g = new THREE.Group();
  box(g, 1.0, 0.44, 1.2, 0xf4f4f4, 0, 0, 0, { r: 0.14 });
  box(g, 1.02, 0.14, 1.24, 0xe0453a, 0, -0.2, 0, { r: 0.05 });
  box(g, 0.5, 0.06, 0.5, 0x2f8fd6, 0, 0.23, 0.15, { r: 0.03 });
  return g;
}
export function cone(scoops = [0xff9ac0, 0x8a5a3a], s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s);
  const c = new THREE.Mesh(geo('lcone', () => { const k = new THREE.ConeGeometry(0.42, 1.3, 14); k.rotateX(Math.PI); return k; }), mat(0xd9a05b, { roughness: 0.8 }));
  c.position.y = -0.65; c.castShadow = true; g.add(c);
  scoops.forEach((col, i) => { const b = new THREE.Mesh(geo('lscoop', () => new THREE.SphereGeometry(1, 20, 14)), mat(col, { roughness: 0.6 })); b.scale.set(0.52, 0.46, 0.52); b.position.y = 0.2 + i * 0.62; b.castShadow = true; g.add(b); });
  const ch = new THREE.Mesh(geo('cherry', () => new THREE.SphereGeometry(0.16, 12, 8)), mat(0xd9303d, { roughness: 0.25 })); ch.position.y = 0.2 + scoops.length * 0.62 - 0.1; g.add(ch);
  return g;
}
function pogo() {
  const g = new THREE.Group();
  const m = mat(0xe0453a, { roughness: 0.35 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 3.6, 10), m); pole.position.y = 2.8; pole.castShadow = true; g.add(pole);
  for (let k = 0; k < 6; k++) { const t = new THREE.Mesh(geo('coil', () => new THREE.TorusGeometry(0.26, 0.06, 6, 16)), mat(0xd8dce4, { metalness: 0.6, roughness: 0.3 })); t.rotation.x = Math.PI / 2; t.position.y = 0.35 + k * 0.14; g.add(t); }
  const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 0.4, 10), mat(0x1c1a24)); tip.position.y = 0.2; g.add(tip);
  box(g, 1.9, 0.18, 0.4, 0x1c1a24, 0, 1.15, 0, { r: 0.05 });            // foot pegs
  box(g, 3.3, 0.2, 0.2, 0x1c1a24, 0, 4.55, 0, { r: 0.06 });             // handlebar
  for (const sx of [-1.45, 1.45]) box(g, 0.4, 0.34, 0.34, 0xffd34d, sx, 4.55, 0, { r: 0.1 });
  return g;
}
function wateringCan() {
  const g = new THREE.Group();
  const m = mat(0x3ecf8e, { roughness: 0.4 });
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 1.0, 14), m); g.add(b);
  const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.12, 1.3, 8), m); sp.position.set(0, 0.25, 0.85); sp.rotation.x = 1.0; g.add(sp);
  box(g, 0.14, 0.5, 0.9, 0x2e9e6e, 0, 0.7, -0.15, { r: 0.05 });
  return g;
}
function newspaper() {
  const g = new THREE.Group();
  const p = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.6), new THREE.MeshStandardMaterial({ map: K.signTex(['DAILY', 'NEWS'], { w: 384, h: 256, bg: '#f2efe6', fg: '#222' }), side: THREE.DoubleSide }));
  g.add(p); return g;
}
function cakeBox() {
  const g = new THREE.Group();
  box(g, 1.5, 1.0, 1.5, 0xffc8dc, 0, 0, 0, { r: 0.06 });
  box(g, 1.54, 0.12, 0.3, 0xe0453a, 0, 0.0, 0, { r: 0.02 }); box(g, 0.3, 1.04, 1.54, 0xe0453a, 0, 0.0, 0, { r: 0.02 });
  box(g, 0.5, 0.3, 0.1, 0xe0453a, 0, 0.6, 0, { r: 0.04 });
  return g;
}
function shoppingBag() {
  const g = new THREE.Group();
  box(g, 1.1, 1.3, 0.6, 0xd9b27a, 0, 0, 0, { r: 0.04 });
  for (const [x, c] of [[-0.25, 0x3ecf8e], [0.2, 0xffd34d]]) box(g, 0.32, 0.6, 0.32, c, x, 0.8, 0, { r: 0.1 });
  return g;
}
function briefcase() {
  const g = new THREE.Group();
  box(g, 1.2, 0.85, 0.35, 0x5a3a22, 0, 0, 0, { r: 0.06 }); box(g, 0.5, 0.12, 0.12, 0x2a1d14, 0, 0.5, 0, { r: 0.04 });
  return g;
}

// ---------- the street ----------
function playground(p, S) {
  const [px, pz] = PLAY;
  // the play area: a patch of rubber mulch under the toys (lava covers it on Fridays)
  box(p, 50, 0.1, 32, 0xa85a3a, px, 0.05, pz - 1.5, { r: 0.02, cast: false });
  // the slide: platform, posts, rails, pointed roof, ladder at the back, chute down to the front
  const [sx, sz] = SLIDE, hw = 2.3, Y = DECK_Y;
  const g = new THREE.Group(); p.add(g); S.slide = g;
  box(g, hw * 2 + 0.4, 0.4, hw * 2 + 0.4, 0xffd34d, sx, Y - 0.2, sz, { r: 0.06 });
  for (const ox of [-hw, hw]) for (const oz of [-hw, hw]) box(g, 0.45, Y + 4.6, 0.45, 0x2f8fd6, sx + ox, (Y + 4.6) / 2, sz + oz, { r: 0.08 });
  for (const ox of [-hw, hw]) { box(g, 0.3, 0.3, hw * 2, 0x2f8fd6, sx + ox, Y + 1.5, sz, { r: 0.06 }); for (let k = 0; k < 4; k++) box(g, 0.14, 1.5, 0.14, 0xffffff, sx + ox, Y + 0.75, sz - hw + 0.9 + k * 1.0, { r: 0.04 }); }
  const roof = new THREE.Mesh(new THREE.ConeGeometry(3.9, 2.6, 4), mat(0xe0453a, { flatShading: true })); roof.position.set(sx, Y + 5.9, sz); roof.rotation.y = Math.PI / 4; roof.castShadow = true; g.add(roof);
  // ladder (back, -z)
  for (const ox of [-0.9, 0.9]) { const r = box(g, 0.28, Y + 1.8, 0.28, 0x3ecf8e, sx + ox, (Y + 1.8) / 2, sz - hw - 0.7, { r: 0.06 }); r.rotation.x = 0.12; }
  for (let k = 1; k < 7; k++) box(g, 1.8, 0.2, 0.2, 0xffffff, sx, k * 0.95, sz - hw - 0.7 - (k * 0.95 - (Y + 1.8) / 2) * 0.12, { r: 0.05 });
  // chute: from the platform front edge down to the lip
  const z0 = sz + hw, y0 = Y + 0.05, z1 = LIP_Z - 1.2, y1 = LIP_Y;
  const L = Math.hypot(z1 - z0, y0 - y1), th = Math.atan2(y0 - y1, z1 - z0);
  const ch = new THREE.Group(); ch.position.set(sx, (y0 + y1) / 2, (z0 + z1) / 2); ch.rotation.x = th; g.add(ch);
  box(ch, 2.3, 0.22, L + 0.2, 0xff8a1f, 0, 0, 0, { r: 0.08, matOpts: { roughness: 0.25 } });
  for (const ox of [-1.25, 1.25]) box(ch, 0.25, 0.75, L + 0.2, 0xff8a1f, ox, 0.3, 0, { r: 0.08, matOpts: { roughness: 0.25 } });
  box(g, 2.3, 0.22, 1.3, 0xff8a1f, sx, y1, LIP_Z - 0.6, { r: 0.08, matOpts: { roughness: 0.25 } });
  for (const ox of [-1.25, 1.25]) box(g, 0.25, 0.6, 1.3, 0xff8a1f, sx + ox, y1 + 0.3, LIP_Z - 0.6, { r: 0.06 });
  // support legs under the chute
  for (const [zz, hh] of [[LIP_Z - 0.6, y1], [z1 - 2.5, y1 + 1.6]]) for (const ox of [-0.9, 0.9]) box(g, 0.25, hh, 0.25, 0x2f8fd6, sx + ox, hh / 2, zz, { r: 0.05 });
  // swings
  const sw = [px - 16, pz - 4];
  for (const ox of [-5, 5]) for (const oz of [-1.6, 1.6]) { const l = box(p, 0.35, 9.2, 0.35, 0xe0453a, sw[0] + ox, 4.5, sw[1] + oz * 0.7, { r: 0.06 }); l.rotation.x = oz > 0 ? -0.28 : 0.28; }
  box(p, 10.6, 0.4, 0.4, 0xe0453a, sw[0], 9.0, sw[1], { r: 0.08 });
  for (const ox of [-2.2, 2.2]) {
    for (const k of [-0.6, 0.6]) box(p, 0.08, 6.2, 0.08, 0x9aa0aa, sw[0] + ox + k, 5.9, sw[1], { r: 0.02, cast: false });
    box(p, 1.6, 0.2, 0.8, 0xffd34d, sw[0] + ox, 2.8, sw[1], { r: 0.06 });
  }
  // monkey bars
  const mb = [px + 15, pz - 6];
  for (const oz of [-4, 4]) for (const ox of [-1.1, 1.1]) box(p, 0.3, 6.5, 0.3, 0x3ecf8e, mb[0] + ox, 3.25, mb[1] + oz, { r: 0.06 });
  for (const ox of [-1.1, 1.1]) box(p, 0.25, 0.25, 8.3, 0x3ecf8e, mb[0] + ox, 6.5, mb[1], { r: 0.05 });
  for (let k = 0; k < 8; k++) box(p, 2.2, 0.18, 0.18, 0xffffff, mb[0], 6.55, mb[1] - 3.5 + k, { r: 0.05 });
  // spring rider (a duck)
  const sr = new THREE.Group(); sr.position.set(px + 16, 0, pz + 7); p.add(sr);
  for (let k = 0; k < 5; k++) { const t = new THREE.Mesh(geo('coilB', () => new THREE.TorusGeometry(0.4, 0.1, 6, 14)), mat(0xd8dce4, { metalness: 0.5, roughness: 0.3 })); t.rotation.x = Math.PI / 2; t.position.y = 0.3 + k * 0.28; sr.add(t); }
  box(sr, 1.4, 1.2, 2.6, 0xffd34d, 0, 2.3, 0, { r: 0.5 }); box(sr, 1.1, 1.1, 1.1, 0xffd34d, 0, 3.4, 1.0, { r: 0.45 }); box(sr, 0.6, 0.3, 0.6, 0xff8a1f, 0, 3.3, 1.75, { r: 0.12 });
  for (const ox of [-0.4, 0.4]) box(sr, 0.14, 0.14, 0.06, 0x1c1a24, ox, 3.6, 1.56, { r: 0.04 });
  // a sign
  const sg = new THREE.Group(); sg.position.set(px - 21, 0, -14.4); p.add(sg);
  for (const ox of [-2.4, 2.4]) box(sg, 0.3, 6.5, 0.3, 0x6b4630, ox, 3.25, 0, { r: 0.05 });
  K.signBoard(sg, 'PLAYGROUND', 0, 5.6, 0.2, 5.6, 1.6, { bg: '#3ecf8e', fg: '#ffffff', border: '#ffffff' });
  // the bench just inside the fence, facing the slide
  K.bench(p, PBENCH[0], PBENCH[1], Math.PI, 0x2f8fd6);
  // trees round the back
  for (const [x, z, s, k] of [[px - 24, pz - 14, 1.1, 1], [px + 24, pz - 15, 1.0, 2], [px - 2, pz - 18, 1.2, 3], [px + 26, pz + 4, 0.9, 1]]) K.leafyTree(p, x, z, s, k);
}

function fence(p) {
  const [x0, x1] = FENCE_X, z = FENCE_Z;
  const pick = mat(0xfbfbf8, { roughness: 0.55 });
  const g = new THREE.Group(); p.add(g);
  const n = Math.round((x1 - x0) / 1.0);
  const inst = new THREE.InstancedMesh(rbox(0.5, 3.0, 0.24, 0.05), pick, n); inst.castShadow = true; inst.receiveShadow = true;
  const M = new THREE.Matrix4();
  for (let k = 0; k < n; k++) { M.makeTranslation(x0 + 0.5 + k * 1.0, 1.5, z); inst.setMatrixAt(k, M); }
  g.add(inst);
  for (let x = x0; x < x1; x += 8) box(g, 0.5, 3.3, 0.5, 0xfbfbf8, x, 1.65, z, { r: 0.06 });
  // a wide flat top rail you can run on, and a lower rail
  box(g, x1 - x0, 0.25, 0.7, 0xffffff, (x0 + x1) / 2, FENCE_Y - 0.12, z, { r: 0.06 });
  box(g, x1 - x0, 0.22, 0.16, 0xfbfbf8, (x0 + x1) / 2, 1.0, z - 0.2, { r: 0.04 });
}

function school(p, S) {
  const [x, z] = SCHOOL;
  K.shop(p, { x, z, W: 40, H: 17, D: 18, wall: 0xe8a07c, trim: 0xffffff, awning: null, sign: 'TOWN SCHOOL', signBg: '#2b3a67', signFg: '#ffffff' });
  // doors (double) in the middle
  box(p, 7.4, 7.6, 0.4, 0xffffff, x - 12, STOOP_Y + 3.7, z + 0.15, { r: 0.04 });
  box(p, 3.3, 7.0, 0.3, 0xd94a3d, x - 13.75, STOOP_Y + 3.5, z + 0.3, { r: 0.04 }); box(p, 3.3, 7.0, 0.3, 0xd94a3d, x - 10.25, STOOP_Y + 3.5, z + 0.3, { r: 0.04 });
  // the stoop out to the sidewalk, with steps
  box(p, 24, STOOP_Y, 5.6, 0xd8d2c6, x - 6, STOOP_Y / 2, z + 2.8, { r: 0.05 });
  // clock tower
  box(p, 8, 12, 8, 0xe8a07c, x, 17 + 6, z - 4, { r: 0.05, matOpts: { map: K.brickTex() } });
  box(p, 9, 0.8, 9, 0xffffff, x, 29.2, z - 4, { r: 0.05 });
  const roof = new THREE.Mesh(new THREE.ConeGeometry(6.6, 5.5, 4), mat(0x2b3a67, { flatShading: true })); roof.position.set(x, 32.4, z - 4); roof.rotation.y = Math.PI / 4; roof.castShadow = true; p.add(roof);
  const cf = new THREE.Mesh(new THREE.CircleGeometry(3.3, 48), new THREE.MeshStandardMaterial({ map: clockTex(), roughness: 0.5 }));
  cf.position.set(x, 23.5, z + 0.06); p.add(cf);
  const hands = new THREE.Group(); hands.position.set(x, 23.5, z + 0.2); p.add(hands);
  const hh = new THREE.Group(); hands.add(hh); box(hh, 0.36, 1.7, 0.1, 0x1c1a24, 0, 0.75, 0, { r: 0.05 });
  const mh = new THREE.Group(); hands.add(mh); box(mh, 0.24, 2.6, 0.1, 0x1c1a24, 0, 1.15, 0.06, { r: 0.05 });
  box(hands, 0.4, 0.4, 0.2, 0xe0453a, 0, 0, 0.12, { r: 0.12 });
  S.clockAt = [x, 23.5, z];
  S.setClock = (h, m) => { mh.rotation.z = -m / 60 * Math.PI * 2; hh.rotation.z = -((h % 12) + m / 60) / 12 * Math.PI * 2; };
  S.setClock(2, 59);
}

function iceCream(p, S) {
  const [ix, iz] = ICE;
  K.shop(p, { x: ix, z: -21, W: 30, H: 15, D: 14, wall: 0xffe0ec, trim: 0xffffff, awning: [0xff6f91, 0xffffff], sign: 'SCOOPS', signBg: '#ff6f91', signFg: '#ffffff' });
  // the deck out front (safe from lava): x 92..124, z -21..-8.4
  box(p, 32, ICE_Y, 12.6, 0xb08060, ix, ICE_Y / 2, -14.7, { r: 0.05, material: new THREE.MeshStandardMaterial({ map: K.woodTex(), roughness: 0.8 }) });
  // a walk-up stand on the deck, with a giant cone on its roof
  const b = K.booth(p, ix + 7, iz - 2.2, 0, { color: 0xff6f91, sign: 'ICE CREAM', signBg: '#ffffff', signFg: '#ff4f81' });
  b.position.y = ICE_Y;
  const bc = new THREE.Mesh(new THREE.ConeGeometry(1.1, 3.0, 16), mat(0xd9a05b, { roughness: 0.8 })); bc.rotation.x = Math.PI; bc.position.set(ix + 7, ICE_Y + 13.0, iz - 2.2); bc.castShadow = true; p.add(bc);
  for (const [dy, c] of [[1.9, 0xff9ac0], [2.9, 0x8a5a3a], [3.7, 0xfff3d6]]) { const s = new THREE.Mesh(geo('bigScoop', () => new THREE.SphereGeometry(1, 20, 14)), mat(c, { roughness: 0.6 })); s.scale.setScalar(dy > 3 ? 0.85 : 1.05); s.position.set(ix + 7, ICE_Y + 12.2 + dy, iz - 2.2); p.add(s); }
  // cones on the counter
  for (let k = 0; k < 3; k++) { const c = cone([[0xff9ac0], [0x7fd69a], [0xfff3d6]][k][0] ? [[0xff9ac0, 0x8a5a3a], [0x7fd69a], [0xfff3d6, 0xff9ac0]][k] : [], 0.7); c.position.set(ix + 4.6 + k * 1.2, ICE_Y + 4.0, iz + 0.6); p.add(c); }
  // the finish line: two poles and a checkered banner across the deck
  for (const zz of [-8.9, -20.2]) box(p, 0.45, 9, 0.45, 0xffffff, FINISH_X, ICE_Y + 4.5, zz, { r: 0.06 });
  const ftx = finishTex();
  for (const [ry, dx] of [[Math.PI / 2, 0.03], [-Math.PI / 2, -0.03]]) {
    const fb = new THREE.Mesh(new THREE.PlaneGeometry(11.3, 2.1), new THREE.MeshStandardMaterial({ map: ftx, roughness: 0.7 }));
    fb.position.set(FINISH_X + dx, ICE_Y + 8.2, -14.55); fb.rotation.y = ry; p.add(fb);
  }
  // checkered strip on the deck
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 11.3), new THREE.MeshStandardMaterial({ map: canvasTex(64, 512, (g) => { for (let y = 0; y < 512; y += 32) for (let x = 0; x < 64; x += 32) { g.fillStyle = ((x + y) / 32) % 2 ? '#fff' : '#1c1a24'; g.fillRect(x, y, 32, 32); } }), roughness: 0.7 }));
  fl.rotation.x = -Math.PI / 2; fl.position.set(FINISH_X, ICE_Y + 0.02, -14.55); p.add(fl);
  // the race tally chalkboard on an easel
  const eg = new THREE.Group(); eg.position.set(103.5, ICE_Y, -9.6); eg.rotation.y = -0.25; p.add(eg);
  for (const ox of [-1.5, 1.5]) { const l = box(eg, 0.2, 5.6, 0.2, 0x7a4a26, ox, 2.7, -0.3, { r: 0.04 }); l.rotation.x = -0.12; }
  S.tally41 = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 3.0), new THREE.MeshStandardMaterial({ map: tallyTex(41, 0), roughness: 0.8 }));
  S.tally42 = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 3.0), new THREE.MeshStandardMaterial({ map: tallyTex(42, 0), roughness: 0.8 }));
  for (const t of [S.tally41, S.tally42]) { t.position.set(0, 3.7, 0.05); t.rotation.x = -0.12; eg.add(t); }
  S.tallyAt = [103.5, ICE_Y + 3.7, -9.6];
  // tables + umbrellas
  for (const [x, z, c] of [[122.5, -10.6, 0x3ecf8e], [99, -18, 0x58c4f0]]) {
    const t = K.table(p, x, z, { W: 3.2, D: 3.2, H: 3.0, color: 0xffffff }); t.position.y = ICE_Y;
    const pole = box(p, 0.2, 6, 0.2, 0xffffff, x, ICE_Y + 3, z, { r: 0.04 }); void pole;
    const u = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.2, 10, 1, true), mat(c, { side: THREE.DoubleSide })); u.position.set(x, ICE_Y + 6.4, z); u.castShadow = true; p.add(u);
  }
}

function bakery(p, S) {
  const [bx, bz] = BAKERY;
  K.shop(p, { x: bx, z: bz, ry: Math.PI, W: 18, H: 16, D: 14, wall: 0xfff0d8, awning: [0x8a5a3a, 0xfff0d8], sign: 'BAKERY', signBg: '#8a5a3a', signFg: '#fff3d6' });
  // a little launch deck on the roof, with a railing
  box(p, 6, 0.4, 4, 0x8a5a3a, bx + 4, 17.0, bz + 1.6, { r: 0.05 });
  for (const ox of [-2.8, 2.8]) box(p, 0.2, 1.6, 0.2, 0x8a5a3a, bx + 4 + ox, 17.9, bz + 3.4, { r: 0.04 });
  // bread loaves in the window
  for (let k = 0; k < 5; k++) box(p, 1.1, 0.6, 0.7, 0xd99a5a, bx + 5 - k * 2.2, 2.0, bz - 0.6, { r: 0.28 });
  // the zipline: from the roof deck over the road to the porch post of the house opposite
  const [cx, cz] = CUST_H;
  const A = new THREE.Vector3(bx + 4, 20.2, bz + 1.0), B = new THREE.Vector3(cx + 3, 8.6, cz + 6.4);
  // the landing pad: a little platform on legs with a tall pole the cable ties to
  box(p, 3.4, 0.35, 3.4, 0x8a5a3a, B.x, 1.4, B.z - 0.6, { r: 0.05 });
  for (const ox of [-1.4, 1.4]) for (const oz of [-1.4, 1.4]) box(p, 0.25, 1.4, 0.25, 0x6b4630, B.x + ox, 0.7, B.z - 0.6 + oz, { r: 0.04 });
  box(p, 0.35, 9.4, 0.35, 0x6b4630, B.x, 4.7, B.z - 2.1, { r: 0.05 }); box(p, 0.25, 0.25, 1.8, 0x6b4630, B.x, 8.75, B.z - 1.2, { r: 0.04 });
  S.padAt = [B.x, 1.57, B.z - 0.6];
  for (const v of [A]) { const post = box(p, 0.35, 3.4, 0.35, 0x6b4630, v.x, 18.9, v.z + 0.2, { r: 0.05 }); void post; }
  const L = A.distanceTo(B);
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, L, 6), mat(0x2a2a2e, { roughness: 0.4, metalness: 0.4 }));
  cable.position.copy(A).add(B).multiplyScalar(0.5); cable.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); p.add(cable);
  S.zip = { A, B };
  // the trolley: a pulley block with a T handle
  S.trolley = new THREE.Group(); p.add(S.trolley);
  box(S.trolley, 0.5, 0.7, 1.0, 0xffd34d, 0, 0, 0, { r: 0.1 });
  box(S.trolley, 0.12, 0.8, 0.12, 0x1c1a24, 0, -0.6, 0, { r: 0.04 });
  box(S.trolley, 3.2, 0.2, 0.2, 0x1c1a24, 0, -1.0, 0, { r: 0.06 });
}

function street(p, S) {
  K.roadX(p, -240, 240, 0, { w: 14, walk: 5 });
  const sid = [0xf5b9c6, 0xb9e2b2, 0xe7e1f4, 0xa9d3ef, 0xf0c7a0, 0xffffff, 0xd9c4f0];
  const roofs = [0xb5473a, 0x4a4e69, 0x7a4b3a, 0x3d6b8f, 0x5a7a3a];
  const doors = [0xd94a3d, 0x2a9d8f, 0x3b6fd1, 0x2e8b57, 0xf28c28, 0x8e44ad];
  const sh = [0x2f5d8a, 0x9b2f2f, 0x2e6b48, null, 0x5a4a8a];
  let i = 0;
  for (const x of [-112, -80, -48, CUST_H[0], 18, 146, 178]) {
    const o = { x, z: -22, siding: sid[i % sid.length], roof: roofs[(i * 3) % roofs.length], door: doors[(i * 5) % doors.length], shutter: sh[i % sh.length], seed: 40 + i };
    if (x === CUST_H[0]) Object.assign(o, { porch: true, fence: false, siding: 0xb9e2b2, seed: 7 });
    if (x === 18) o.fence = false;
    K.cottage(p, o); i++;
  }
  for (const x of [-144, -112, -80, PETER_H[0], 16, 48, 80, 112, 144]) {
    const o = { x, z: 22, ry: Math.PI, siding: sid[(i + 2) % sid.length], roof: roofs[(i * 2) % roofs.length], door: doors[(i * 3) % doors.length], shutter: sh[(i + 1) % sh.length], seed: 60 + i };
    if (x === PETER_H[0]) Object.assign(o, { porch: true, siding: 0xf7e384, roof: 0x7a4b3a, door: 0x2a9d8f, shutter: 0x2e6b48, seed: 3 });
    const h = K.cottage(p, o); if (x === PETER_H[0]) S.peterHome = h;
    i++;
  }
  // Mr. Peterson's garden gnomes (his collection) and flowers
  const [ex, ez] = PETER_H;
  K.flowerBed(p, ex - 7, ez - 8.2, 5, 1.4); K.flowerBed(p, ex + 7, ez - 8.2, 5, 1.4);
  // benches on the north sidewalk (the race), and one on the south (the lady)
  for (const x of BENCH_X) K.bench(p, x, BENCH_Z, 0, 0x9a6a43);
  K.bench(p, READY[0] - 12, 9.8, Math.PI, 0x2f8fd6);
  // parked cars, noses east
  const cc = [0xe0453a, 0x3ecf8e, 0xffd34d, 0x58c4f0, 0xff6f91];
  CAR_X.forEach((x, k) => K.car(p, x, CAR_Z, Math.PI / 2, cc[k]));
  K.car(p, READY[0] + 2, 4.3, -Math.PI / 2, 0xb68cf0);          // the newspaper man's car
  K.car(p, 40, 4.3, -Math.PI / 2, 0xffffff);
  fence(p);
  // lamp posts and trees kept out of the race route
  for (const x of [-196, 132, 196]) K.lampPost(p, x, -8.8);
  for (const x of [-172, -130, -62, -30, 2, 34, 66, 98, 130, 170]) K.lampPost(p, x, 8.8);
  for (const [x, s] of [[-128, 1.1], [-64, 1.2], [32, 1.0], [64, 1.1], [96, 1.0], [128, 1.2]]) K.leafyTree(p, x, 12.8, s, 4);
  for (const [x, s, k] of [[-176, 1.2, 1], [132, 1.0, 2], [162, 1.1, 3]]) K.leafyTree(p, x, -12.8, s, k);
  K.hydrant(p, READY[0] + 14, 9.4);
  K.mailbox(p, ex + 4.2, 11.2, Math.PI); K.mailbox(p, 20, 11.2, Math.PI, 0xe0453a);
}

// ---------- gnomes ----------
function makeGnome(scene, look, { s = 0.34, hat = 0xd9303d, beard = false } = {}) {
  const G = new THREE.Group(); G.visible = false; scene.add(G);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.3, 20), mat(0x8c9a74, { roughness: 0.9 })); base.position.y = 0.15; base.castShadow = true; G.add(base);
  const c = new Character({ ...look, scale: s }); c.root.position.y = 0.3; G.add(c.root);
  const hg = new THREE.Group(); hg.position.y = 1.05; c.head.add(hg);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.9, 0.3, 20), mat(hat)); hg.add(brim);
  const cn = new THREE.Mesh(new THREE.ConeGeometry(0.84, 2.9, 20), mat(hat)); cn.position.set(0, 1.5, -0.12); cn.rotation.x = -0.12; cn.castShadow = true; hg.add(cn);
  if (beard) {
    const b = new THREE.Mesh(new THREE.ConeGeometry(0.72, 1.9, 14), mat(0xffffff)); b.rotation.x = Math.PI; b.position.set(0, -0.35, 0.5); b.scale.z = 0.55; c.head.add(b);
    box(c.head, 1.0, 0.3, 0.2, 0xffffff, 0, 0.35, 0.66, { r: 0.12 });
  }
  // glazed pottery
  G.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.roughness = Math.min(m.material.roughness ?? 0.6, 0.22); m.material.envMapIntensity = 1.2; m.castShadow = true; } });
  c.pose({ armL: [-0.55, 0, 0.45], armR: [-0.55, 0, -0.45] });
  return { G, c, hat: hg };
}

// ---------- the town ----------
export function makeTown() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { shadow: 70 }));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ map: K.grassTex(), roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  K.mountains(scene, { r0: 1000, r1: 1250, n: 30 });
  street(scene, S); school(scene, S); playground(scene, S); iceCream(scene, S); bakery(scene, S);
  const fr = rng(31), spots = [];
  while (spots.length < 380) {
    const x = (fr() - 0.5) * 900, z = (fr() - 0.5) * 900;
    if (Math.abs(z) < 52 && x > -250 && x < 250) continue;
    spots.push([x, z, 0.9 + fr() * 0.7]);
  }
  K.forest(scene, spots, { seed: 12 });

  // ---------- the lava ----------
  const lt = lavaTex(); lt.wrapS = lt.wrapT = THREE.RepeatWrapping; lt.repeat.set(90, 90);
  const lavaMat = new THREE.MeshStandardMaterial({ map: lt, emissiveMap: lt, emissive: new THREE.Color(0xffffff), emissiveIntensity: 0.8, roughness: 0.45 });
  const lava = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), lavaMat); lava.rotation.x = -Math.PI / 2; lava.receiveShadow = true; lava.visible = false; scene.add(lava);
  const gt = glowTex(); gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(160, 160);
  const glowMat = new THREE.MeshBasicMaterial({ map: gt, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false, color: 0xffd070 });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), glowMat); glow.rotation.x = -Math.PI / 2; glow.visible = false; scene.add(glow);
  // bubbles that swell and pop near the camera's subject
  const NB = 46;
  const bub = new THREE.InstancedMesh(geo('bub', () => new THREE.SphereGeometry(1, 14, 10)), new THREE.MeshStandardMaterial({ color: 0xff7a1a, emissive: new THREE.Color(0xff5a10), emissiveIntensity: 0.7, roughness: 0.3 }), NB);
  bub.frustumCulled = false; bub.visible = false; scene.add(bub);
  const br = rng(17), bbase = Array.from({ length: NB }, () => [br() * 2 - 1, br() * 2 - 1, br(), 1.1 + br() * 1.3, 0.16 + br() * 0.3]);
  // glowing embers drifting up
  const NE = 90, epos = new Float32Array(NE * 3);
  const embG = new THREE.BufferGeometry(); embG.setAttribute('position', new THREE.BufferAttribute(epos, 3));
  const emb = new THREE.Points(embG, new THREE.PointsMaterial({ map: glowSprite(), color: 0xffb040, size: 0.32, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  emb.frustumCulled = false; emb.visible = false; scene.add(emb);
  const er = rng(23), ebase = Array.from({ length: NE }, () => [er() * 2 - 1, er() * 2 - 1, er(), 0.6 + er() * 0.8]);
  const M4 = new THREE.Matrix4(), V = new THREE.Vector3(), Q = new THREE.Quaternion(), SC = new THREE.Vector3();
  S.lavaY = LAVA_Y;
  // level 0..1 (0 = gone, 1 = full); c = centre for bubbles/embers; R = their spread
  S.lava = (level, T, c = null, R = 14) => {
    const on = level > 0.001;
    lava.visible = on; glow.visible = on && level > 0.5;
    const y = -0.5 + (LAVA_Y + 0.5) * level;
    lava.position.y = y; glow.position.y = y + 0.03;
    lavaMat.emissiveIntensity = 0.2 + 0.6 * level;
    lt.offset.set(T * 0.006, T * 0.003); gt.offset.set(-T * 0.01, T * 0.007);
    glowMat.opacity = 0.35 + 0.25 * Math.sin(T * 2.3) ** 2;
    bub.visible = on && !!c && level > 0.8; emb.visible = bub.visible;
    if (!bub.visible) return;
    bbase.forEach(([bx, bz, ph, per, rad], j) => {
      const f = ((T / per) + ph) % 1, k = f < 0.85 ? Math.sin(f / 0.85 * Math.PI * 0.5) : 0;
      const s = rad * k;
      V.set(c[0] + bx * R, y - 0.05 + s * 0.25, c[2] + bz * R);
      M4.compose(V, Q.identity(), SC.set(s + 1e-3, s * 0.55 + 1e-3, s + 1e-3)); bub.setMatrixAt(j, M4);
    });
    bub.instanceMatrix.needsUpdate = true;
    ebase.forEach(([ex, ez, ph, sp], j) => {
      const f = (T * 0.25 * sp + ph) % 1;
      epos[j * 3] = c[0] + ex * R + Math.sin(T * 1.3 + j) * 0.4; epos[j * 3 + 1] = y + f * 9; epos[j * 3 + 2] = c[2] + ez * R;
    });
    embG.attributes.position.needsUpdate = true;
  };
  // splashes when something lands in the lava
  const mkSplash = () => {
    const N = 26;
    const d = new THREE.InstancedMesh(geo('spl', () => new THREE.SphereGeometry(0.16, 8, 6)), new THREE.MeshStandardMaterial({ color: 0xffb040, emissive: new THREE.Color(0xff7a10), emissiveIntensity: 1.4 }), N);
    d.frustumCulled = false; d.visible = false; scene.add(d);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.7, 1.0, 32), new THREE.MeshBasicMaterial({ color: 0xffe080, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.visible = false; scene.add(ring);
    const r = rng(3), base = Array.from({ length: N }, () => { const a = r() * Math.PI * 2; return [Math.cos(a), Math.sin(a), 2 + r() * 3, 3 + r() * 4]; });
    return (pos, t, size = 1) => {
      const on = t >= 0 && t < 0.9;
      d.visible = on; ring.visible = on;
      if (!on) return;
      base.forEach(([cx, cz, sp, up], j) => {
        const y = pos[1] + up * t * size - 9.8 * t * t * size * 0.8;
        V.set(pos[0] + cx * sp * t * size, Math.max(pos[1] - 0.2, y), pos[2] + cz * sp * t * size);
        const s = (1 - t / 0.9) * size;
        M4.compose(V, Q.identity(), SC.set(s, s, s)); d.setMatrixAt(j, M4);
      });
      d.instanceMatrix.needsUpdate = true;
      ring.position.set(pos[0], LAVA_Y + 0.05, pos[2]); ring.scale.setScalar(0.6 + t * 3.5 * size); ring.material.opacity = 0.9 * (1 - t / 0.9);
    };
  };
  S.splash = mkSplash(); S.splash2 = mkSplash();

  // ---------- characters ----------
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.me = mk('me', ME); S.meSocks = mk('meSocks', ME_SOCKS); S.maya = mk('maya', MAYA); S.sam = mk('sam', SAM);
  S.mail = mk('mail', MAIL); S.baker = mk('baker', BAKER); S.peter = mk('peter', PETER); S.mrsP = mk('mrsP', MRS_P);
  S.jogger = mk('jogger', JOGGER); S.lady = mk('lady', LADY); S.newsman = mk('newsman', NEWSMAN); S.server = mk('server', SERVER); S.customer = mk('customer', CUSTOMER);
  S.kids = KIDS.map((l, i) => mk('k' + i, l));
  S.dog = new Pet({ kind: 'dog', fur: 0xf2f2f2, belly: 0xffffff, ear: 0x8a5a3a, scale: 0.55 }); S.dog.root.visible = false; scene.add(S.dog.root);
  // gnomes
  S.gMe = makeGnome(scene, ME, { s: 0.3 });
  S.gPeter = makeGnome(scene, PETER, { s: 0.36, beard: true, hat: 0x2f8fd6 });
  S.gJog = makeGnome(scene, JOGGER, { s: 0.36, hat: 0xd9303d });
  S.gMan = makeGnome(scene, NEWSMAN, { s: 0.36, beard: true, hat: 0x3ecf8e });
  S.gMan.case = holdIn(S.gMan.c, briefcase(), 'R', [0, -1.9, 0.3]);
  S.gnomes = [S.gMe, S.gPeter, S.gJog, S.gMan];
  S.gPeter.can = holdIn(S.gPeter.c, wateringCan(), 'R', [0, -2.3, 0.3]);
  S.gPeter.can.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.roughness = 0.22; } });
  S.gnome = (g, x, y, z, ry = 0, face = 'neutral', pop = 1) => {
    const k = pop >= 1 ? 1 : 1 + Math.sin(pop * Math.PI * 1.5) * Math.exp(-pop * 3) * 0.7 - Math.pow(1 - clamp(pop), 3);
    g.G.visible = k > 0.01; g.G.position.set(x, y, z); g.G.rotation.set(0, ry, 0); g.G.scale.setScalar(Math.max(0.001, k)); g.c.setFace(face);
    return g;
  };
  // the "BACK AT 4" sign Mrs. Peterson hangs on him
  S.backAt4 = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.7), new THREE.MeshStandardMaterial({ map: backAt4Tex(), roughness: 0.8, side: THREE.DoubleSide }));
  S.backAt4.position.set(0, 1.1, 0.62); S.gPeter.c.torso.add(S.backAt4);
  // held props
  S.bpBack = backpack(); S.bpBack.position.set(0, 1.0, -0.88); S.me.torso.add(S.bpBack);
  S.skBack = skateboard(); S.skBack.position.set(0, 0.95, -1.36); S.skBack.rotation.set(Math.PI / 2, 0, 0.25); S.me.torso.add(S.skBack);
  S.lunchHeld = holdIn(S.me, lunchbox(), 'L', [0, -2.55, 0.1]);
  S.bpHand = holdIn(S.me, backpack(), 'R', [0, -2.4, 0.2]);
  S.skHand = holdIn(S.me, skateboard(), 'R', [0, -2.2, 0.4], [Math.PI / 2, 0, Math.PI / 2]);
  S.shoeHand = holdIn(S.meSocks, shoe(), 'R', [0, -2.15, 0.3]);
  S.mayaBp = backpack(0xff6f91); S.mayaBp.position.set(0, 1.0, -0.88); S.maya.torso.add(S.mayaBp);
  S.samBp = backpack(0x3ecf8e); S.samBp.position.set(0, 1.0, -0.88); S.samBp.scale.setScalar(0.85); S.sam.torso.add(S.samBp);
  S.pogo = pogo(); S.pogo.visible = false; scene.add(S.pogo);
  S.mailBag = box(S.mail.torso, 0.5, 1.3, 1.4, 0x8a5a3a, 1.25, 0.6, 0.2, { r: 0.15 });
  S.letter = holdIn(S.mail, (() => { const g = new THREE.Group(); box(g, 1.0, 0.65, 0.06, 0xffffff, 0, 0, 0, { r: 0.02 }); return g; })(), 'R', [0, -2.0, 0.4], [0, 0, 0]);
  S.cake = holdIn(S.baker, cakeBox(), 'R', [0, -2.1, 0.75], [1.3, 0, 0]);
  S.cakeHead = cakeBox(); S.cakeHead.position.set(0, 3.1, 0); S.baker.head.add(S.cakeHead);
  S.custCake = holdIn(S.customer, cakeBox(), 'R', [0, -2.1, 0.75], [1.3, 0, 0]);
  S.can = holdIn(S.peter, wateringCan(), 'R', [0, -2.3, 0.3]);
  S.paper = holdIn(S.newsman, newspaper(), 'R', [-1.4, -1.9, 0.9], [1.3, 0, 0]);
  S.bag = holdIn(S.lady, shoppingBag(), 'L', [0, -2.3, 0.1]);
  S.cMaya = holdIn(S.maya, cone([0xff9ac0, 0x8a5a3a]), 'R', [0, -2.35, 0.2], [1.25, 0, 0]);    // the double scoop
  S.cMaya2 = holdIn(S.maya, cone([0x7fd69a]), 'R', [0, -2.35, 0.2], [1.25, 0, 0]);
  S.cMe = holdIn(S.meSocks, cone([0xff9ac0, 0x8a5a3a]), 'R', [0, -2.35, 0.2], [1.25, 0, 0]);
  S.cSam = holdIn(S.sam, cone([0xfff3d6]), 'R', [0, -2.35, 0.2], [1.25, 0, 0]);
  S.cones3 = holdIn(S.me, (() => { const g = new THREE.Group(); [[0xff9ac0, 0x8a5a3a], [0x7fd69a], [0xfff3d6]].forEach((sc, k) => { const c = cone(sc, 0.9); c.position.set(-0.55 + k * 0.55, 0, k === 1 ? 0.25 : 0); c.rotation.z = (k - 1) * 0.18; g.add(c); }); return g; })(), 'R', [0, -2.35, 0.2], [1.25, 0, 0]);
  S.wallet = holdIn(S.me, (() => { const g = new THREE.Group(); box(g, 0.9, 0.7, 0.2, 0x7a4a26, 0, 0, 0, { r: 0.08 }); return g; })(), 'L', [0, -2.1, 0.35], [1.2, 0, 0]);
  // the double scoop waiting on the bench (in a little cup)
  S.benchCone = new THREE.Group(); scene.add(S.benchCone);
  { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.35, 0.6, 14), mat(0xffffff)); cup.position.y = 0.3; S.benchCone.add(cup); const c = cone([0xff9ac0, 0x8a5a3a], 1.0); c.position.y = 1.1; S.benchCone.add(c); }
  S.benchCone.position.set(PBENCH[0] + 1.6, 1.8, PBENCH[1]);
  // flying + floating copies of the stepping stones
  S.stones = [backpack(), lunchbox(), skateboard(), shoe(), shoe()];
  S.stones.forEach((s) => { s.visible = false; scene.add(s); });
  // where each one floats (lying flat on the lava)
  S.stoneRest = [
    { p: [PBENCH[0] - 0.2, LAVA_Y + 0.2, STONES[0]], r: [-Math.PI / 2, 0, 0.2] },
    { p: [PBENCH[0] + 0.3, LAVA_Y + 0.15, STONES[1]], r: [-Math.PI / 2, 0, -0.3] },
    { p: [PBENCH[0] - 0.1, LAVA_Y + 0.2, STONES[2]], r: [0, Math.PI / 2 + 0.15, 0] },
    { p: [PBENCH[0] + 0.45, LAVA_Y + 0.1, STONES[3]], r: [0, 0.4, 0] },
    { p: [PBENCH[0] - 0.4, LAVA_Y + 0.1, STONES[4]], r: [0, -0.3, 0] },
  ];
  S.placeStone = (i, k = 1, from = null, arc = 4, spin = 0) => {
    const s = S.stones[i], R = S.stoneRest[i];
    s.visible = k > 0;
    if (k >= 1 || !from) { s.position.set(...R.p); s.rotation.set(...R.r); s.position.y += Math.sin(i * 2 + (S._T || 0) * 2.2) * 0.04; return s; }
    const e = k;
    s.position.set(from[0] + (R.p[0] - from[0]) * e, from[1] + (R.p[1] - from[1]) * e + Math.sin(Math.PI * e) * arc, from[2] + (R.p[2] - from[2]) * e);
    s.rotation.set(R.r[0] + spin * (1 - e), R.r[1] + spin * 0.6 * (1 - e), R.r[2]);
    return s;
  };

  S.duck = new THREE.Group(); S.duck.visible = false; scene.add(S.duck);
  { const y = mat(0xffd34d, { roughness: 0.3 });
    const b = new THREE.Mesh(geo('duckB', () => new THREE.SphereGeometry(1, 20, 14)), y); b.scale.set(1.0, 0.7, 1.3); S.duck.add(b);
    const h = new THREE.Mesh(geo('duckB', () => new THREE.SphereGeometry(1, 20, 14)), y); h.scale.setScalar(0.62); h.position.set(0, 0.9, 0.62); S.duck.add(h);
    box(S.duck, 0.55, 0.2, 0.5, 0xff8a1f, 0, 0.82, 1.28, { r: 0.08 });
    for (const sx of [-0.3, 0.3]) box(S.duck, 0.13, 0.17, 0.06, 0x1c1a24, sx, 1.05, 1.18, { r: 0.05 });
    const tl = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.8, 10), y); tl.position.set(0, 0.35, -1.25); tl.rotation.x = -2.2; S.duck.add(tl);
    S.duck.traverse((m) => { if (m.isMesh) m.castShadow = true; }); }

  // ---------- effects ----------
  S.burst = K.sparkle(scene); S.burst2 = K.sparkle(scene, 0xffd9a0); S.heart = K.sparkle(scene, 0xff7aa8);
  const puffs = (n, color) => Array.from({ length: n }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: K.puffTex(), color, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; scene.add(s); return s; });
  S.smoke = puffs(14, 0xffffff); S.smoke2 = puffs(14, 0xfff2e0);
  S.puffAt = (arr, c, t, { size = 2.2, spread = 2.2, rise = 1.6, dur = 1.0, seed = 1 } = {}) => {
    const r = rng(seed);
    arr.forEach((s) => {
      const a = r() * Math.PI * 2, sp = (0.4 + r() * 0.8) * spread, up = r() * rise, k = clamp(t / dur);
      s.visible = t >= 0 && t < dur;
      if (!s.visible) return;
      const e = 1 - Math.pow(1 - k, 2);
      s.position.set(c[0] + Math.cos(a) * sp * e, c[1] + up * e + r() * 1.2 * e, c[2] + Math.sin(a) * sp * e);
      const z = size * (0.6 + r() * 0.8) * (0.6 + e * 0.9); s.scale.set(z, z, 1);
      s.material.opacity = (1 - k) * 0.95;
    });
  };
  // POOF: a person becomes a gnome (t = seconds since the touch)
  S.poof = (pos, t, seed = 1, which = 1) => {
    S.puffAt(which === 1 ? S.smoke : S.smoke2, [pos[0], pos[1] + 1.0, pos[2]], t, { seed, size: 1.25, spread: 1.4, rise: 1.0, dur: 0.6 });
    (which === 1 ? S.burst : S.burst2)([pos[0], pos[1] + 1.5, pos[2]], 3.6, t >= 0 ? 0.85 * (1 - clamp(t * 3.5)) : 0, t);
  };

  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  S.ride = (T) => S.trolley;
  // light moods: 0 day, 1 lava (warm), 2 golden (four o'clock, the end)
  S.setMood = (k) => {
    const lv = k === 1, gold = k === 2;
    S.sun.color.setHex(lv ? 0xffe2c0 : gold ? 0xffd2a0 : 0xfff0d6); S.sun.intensity = lv ? 2.7 : gold ? 2.7 : 3.0;
    S.hemi.color.setHex(lv ? 0xffe6d0 : gold ? 0xffe0c8 : 0xdcefff); S.hemi.groundColor.setHex(lv ? 0xff6a1a : 0x7fae5a); S.hemi.intensity = lv ? 1.35 : gold ? 1.15 : 1.25;
    S.sky.material.uniforms.bottom.value.setHex(lv ? 0xffd0a8 : gold ? 0xffd8b0 : 0xcfe8ff);
    S.sky.material.uniforms.top.value.setHex(lv ? 0x3f80d8 : gold ? 0x5a86d8 : 0x2f86e0);
    scene.fog.color.setHex(lv ? 0xffd8bc : gold ? 0xf8dcc0 : 0xcfe6fb);
  };
  S.reset = (T = 0) => {
    S._T = T;
    S.setMood(0); S.lava(0, T); S.setClock(2, 59);
    for (const b of [S.burst, S.burst2, S.heart]) b([0, 0, 0], 1, 0);
    S.puffAt(S.smoke, [0, 0, 0], -1); S.puffAt(S.smoke2, [0, 0, 0], -1);
    S.splash([0, 0, 0], -1); S.splash2([0, 0, 0], -1);
    S.gnomes.forEach((g) => { g.G.visible = false; g.G.scale.setScalar(1); g.hat.scale.set(1, 1, 1); });
    S.backAt4.visible = false;
    S.dog.root.visible = false; S.pogo.visible = false; S.trolley.position.copy(S.zip.A).add(new THREE.Vector3(0, -0.4, 0));
    S.stones.forEach((s) => { s.visible = false; });
    S.bpBack.visible = true; S.skBack.visible = true; S.lunchHeld.visible = false; S.bpHand.visible = false; S.skHand.visible = false; S.shoeHand.visible = false;
    S.mayaBp.visible = true; S.samBp.visible = true;
    S.letter.visible = false; S.cake.visible = false; S.cakeHead.visible = false; S.custCake.visible = false; S.duck.visible = false; S.can.visible = false; S.paper.visible = false; S.bag.visible = false;
    S.cMaya.visible = false; S.cMaya2.visible = false; S.cMe.visible = false; S.cSam.visible = false; S.cones3.visible = false; S.wallet.visible = false;
    S.benchCone.visible = false; S.tally41.visible = true; S.tally42.visible = false;
  };
  return S;
}
