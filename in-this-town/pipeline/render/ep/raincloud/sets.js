// Sets for "In This Town - The Rain Cloud" (Part 17).
// 'town': our street (our house with Grandma's porch, Leo's house next door, the cookie kid's house, the fish stall,
//         the weatherman's spot), the town square with the mayor's tent, and the school yard with the spelling bee stage.
// 'rooms': our dining room (Tuesday: meatloaf).
import * as THREE from 'three';
import { box, mat, rbox, geo, canvasTex, rng, clamp, glowSprite } from '/src/lib.js';
import { Character } from '/src/char.js';
import { Crowd, rows } from '/src/crowd.js';
import * as K from '/src/kit.js';

// ---------- looks ----------
export const ME = { roblox: true, skin: 0xf3c9a2, hair: 0x5a3018, hairStyle: 'messy', shirt: 0xe0453a, hoodie: true, pants: 0x2f4f86, jeans: true,
  sneakers: 0xf4f4f4, sole: 0xffffff, scale: 0.88 };
export const GRANDMA = { roblox: true, skin: 0xf3cfb0, hair: 0xe6e6ea, hairStyle: 'bun', glasses: true, shirt: 0x9b7fd0, cardigan: true, jacket: 0xb8a0e8,
  pants: 0x5a4a7a, shoes: 0x6b4630, sole: 0x3a2a1e, scale: 0.95 };
export const MOM = { roblox: true, skin: 0xf6d2b0, hair: 0x7a4a2a, hairStyle: 'long', shirt: 0xff8fa8, pants: 0x34405e, jeans: true, shoes: 0xffffff, sole: 0xffffff };
export const DAD = { roblox: true, skin: 0xf0c8a0, hair: 0x4a2c1d, hairStyle: 'short', mustache: 0x4a2c1d, shirt: 0x5aa0d8, pants: 0x5a4a3a, shoes: 0x3a2a1e, sole: 0x2a1a10 };
export const LEO = { roblox: true, skin: 0xe8b48a, hair: 0x2b1d14, hairStyle: 'short', shirt: 0x4a5a78, hoodie: true, pants: 0x2a2f3a, jeans: true,
  sneakers: 0x7a8aa8, sole: 0xffffff, scale: 0.86 };
export const LEO_CUT = { ...LEO, hairStyle: 'bald', shirt: 0x3ecf8e };
export const LEO_SUN = { ...LEO, shirt: 0x3ecf8e };
const COOKIE_KID = { roblox: true, tee: true, skin: 0xf6d2b0, hair: 0xd8692a, hairStyle: 'spiky', shirt: 0xffd34d, pants: 0x2f4f86, sneakers: 0xe0453a, sole: 0xffffff, scale: 0.82 };
const COOKIE_MOM = { roblox: true, skin: 0xf6d2b0, hair: 0xd8692a, hairStyle: 'ponytail', shirt: 0x3ecf8e, pants: 0x2a2f3a, shoes: 0xffffff, sole: 0xffffff };
const FISHER = { roblox: true, skin: 0xe3b48b, hair: 0x6b6b6b, hairStyle: 'short', mustache: 0x6b6b6b, shirt: 0xf2f2f2, overalls: true, pants: 0xf28c28,
  hat: 'beanie', hatColor: 0x2f5d8a, shoes: 0xf2c14e, sole: 0x3a2a1e };
const WEATHER = { roblox: true, skin: 0xf0c8a0, hair: 0xf2c75c, hairStyle: 'short', shirt: 0xffffff, jacket: 0x2f8fd6, tie: 0xffd34d, pants: 0x2f8fd6,
  shoes: 0x1a1a1e, sole: 0x1a1a1e };
const MAYOR = { roblox: true, skin: 0xf0c8a0, hair: 0x9a9a9a, hairStyle: 'short', mustache: 0x8a8a8a, shirt: 0xffffff, jacket: 0x2b3a67, tie: 0xd9303d,
  sash: 0xe0b030, pants: 0x2b3a67, shoes: 0x1a1a1e, sole: 0x1a1a1e, belly: true, hat: 'tophat', scale: 1.1 };
const KIDS = [
  { roblox: true, tee: true, skin: 0xe8b48a, hair: 0x1c1712, hairStyle: 'spiky', shirt: 0xff6f91, pants: 0x2b3a67, jeans: true, sneakers: 0xffffff, scale: 0.84 },
  { roblox: true, tee: true, skin: 0x9c6a45, hair: 0x1f1a18, hairStyle: 'afro', shirt: 0xffd34d, pants: 0x2f3550, sneakers: 0xffffff, scale: 0.85 },
  { roblox: true, skin: 0xf0c8a0, hair: 0x8a5a3a, hairStyle: 'ponytail', shirt: 0xffffff, jacket: 0xb68cf0, pants: 0x34405e, jeans: true, sneakers: 0xb68cf0, scale: 0.82 },
  { roblox: true, tee: true, skin: 0x7a4f33, hair: 0x15110e, hairStyle: 'pigtails', shirt: 0x58c4f0, pants: 0x2a4fb0, sneakers: 0xffffff, scale: 0.8 },
  { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0xf2c75c, hairStyle: 'short', hat: 'cap', hatColor: 0xe0453a, shirt: 0x3ecf8e, pants: 0x23262e, sneakers: 0xe0453a, scale: 0.84 },
];

// ---------- layout ----------
export const HOME = [0, -22];          // our house (Grandma's porch) front at z = -22, facing +z
export const LEO_H = [32, -22];        // Leo's house, next door
export const COOKIE_H = [-64, -22];    // the cookie kid's house
export const FISH = [-32, -14];        // the fish stall in the gap between houses
export const WEATHER_AT = [72, 10];    // the weatherman's spot on the south sidewalk (he faces -z, across the road)
export const SQUARE = [-200, 0];       // town square: the mayor's tent at the back (z = -16), the crowd in front
export const SCHOOL = [215, 0];        // school yard; the school building at z = -34, the spelling bee stage at the yard's west side
export const BEE = [191, -12];         // the spelling bee stage front centre (faces +z)
export const LUNCH = [225, 12];        // the picnic tables

// ---------- textures ----------
const potatoHorseTex = () => canvasTex(512, 384, (g) => {
  g.fillStyle = '#fbfaf2'; g.fillRect(0, 0, 512, 384);
  g.lineCap = 'round'; g.lineJoin = 'round';
  // a lumpy brown body ... with legs
  g.fillStyle = '#a8743f'; g.strokeStyle = '#5a3a1a'; g.lineWidth = 7;
  g.beginPath(); g.moveTo(130, 190); g.bezierCurveTo(120, 120, 230, 100, 300, 130); g.bezierCurveTo(380, 110, 410, 190, 370, 230);
  g.bezierCurveTo(350, 280, 190, 290, 150, 255); g.bezierCurveTo(110, 240, 135, 215, 130, 190); g.fill(); g.stroke();
  g.fillStyle = '#8a5a2a'; for (const [x, y] of [[200, 170], [280, 200], [330, 160], [240, 230]]) { g.beginPath(); g.arc(x, y, 9, 0, 6.3); g.fill(); }   // potato eyes
  g.strokeStyle = '#5a3a1a'; g.lineWidth = 9;
  for (const x of [180, 215, 300, 335]) { g.beginPath(); g.moveTo(x, 262); g.lineTo(x + 4, 340); g.stroke(); }
  g.beginPath(); g.moveTo(375, 190); g.quadraticCurveTo(430, 170, 440, 230); g.stroke();   // tail
  g.fillStyle = '#222'; g.beginPath(); g.arc(165, 175, 8, 0, 6.3); g.fill();          // eye
  g.fillStyle = '#e0453a'; g.font = '900 52px Comic Sans MS, sans-serif'; g.fillText('MY HORSE', 120, 70);
  g.fillStyle = '#3a9a3a'; g.fillRect(0, 344, 512, 40);
  g.fillStyle = '#ffd34d'; g.beginPath(); g.arc(462, 52, 30, 0, 6.3); g.fill();
});
const sunnyBoardTex = () => canvasTex(512, 384, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, '#3f9ef0'); gr.addColorStop(1, '#a8dcff'); g.fillStyle = gr; g.fillRect(0, 0, 512, 384);
  g.fillStyle = '#ffffff'; g.font = '900 54px sans-serif'; g.textAlign = 'center'; g.fillText('TOMORROW', 256, 72);
  g.fillStyle = '#ffd34d'; g.beginPath(); g.arc(256, 200, 70, 0, 6.3); g.fill();
  g.strokeStyle = '#ffd34d'; g.lineWidth = 12; g.lineCap = 'round';
  for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; g.beginPath(); g.moveTo(256 + Math.cos(a) * 92, 200 + Math.sin(a) * 92); g.lineTo(256 + Math.cos(a) * 122, 200 + Math.sin(a) * 122); g.stroke(); }
  g.fillStyle = '#ffffff'; g.font = '900 64px sans-serif'; g.fillText('SUNNY!', 256, 365);
});
const beeBoardTex = () => canvasTex(512, 320, (g) => {
  g.fillStyle = '#1f4a3a'; g.fillRect(0, 0, 512, 320); g.strokeStyle = '#8a5a3a'; g.lineWidth = 18; g.strokeRect(0, 0, 512, 320);
  g.fillStyle = '#ffffff'; g.font = '900 150px sans-serif'; g.textAlign = 'center'; g.fillText('KAT', 256, 215);
  g.strokeStyle = '#ff3b3b'; g.lineWidth = 26; g.lineCap = 'round';
  g.beginPath(); g.moveTo(110, 60); g.lineTo(402, 270); g.stroke(); g.beginPath(); g.moveTo(402, 60); g.lineTo(110, 270); g.stroke();
});
const calendarTex = () => canvasTex(384, 448, (g) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 384, 448);
  g.fillStyle = '#e0453a'; g.fillRect(0, 0, 384, 110);
  g.fillStyle = '#ffffff'; g.font = '900 64px sans-serif'; g.textAlign = 'center'; g.fillText('TUESDAY', 192, 80);
  g.fillStyle = '#222'; g.font = '900 150px sans-serif'; g.fillText('14', 192, 270);
  g.fillStyle = '#c0303a'; g.font = '700 48px Comic Sans MS, sans-serif'; g.fillText('MEATLOAF ♥', 192, 360);
  g.strokeStyle = '#2f5d8a'; g.lineWidth = 6; g.beginPath(); g.arc(150, 410, 16, 0, 6.3); g.stroke(); g.beginPath(); g.arc(234, 410, 16, 0, 6.3); g.stroke();
  g.font = '700 30px sans-serif'; g.fillStyle = '#2f5d8a'; g.fillText('☂ DAD', 192, 438);
});
const priceTex = () => canvasTex(128, 96, (g) => {
  g.fillStyle = '#ffd34d'; g.fillRect(0, 0, 128, 96); g.fillStyle = '#c0303a'; g.font = '900 34px sans-serif'; g.textAlign = 'center';
  g.fillText('$9.99', 64, 44); g.font = '700 20px sans-serif'; g.fillText('FISH SHOP', 64, 78);
});

// ---------- props ----------
function holdIn(c, obj, side = 'R', off = [0, -2.1, 0.25], rot = [0, 0, 0]) {
  const sh = side === 'R' ? c.shR : c.shL;
  obj.position.set(...off); obj.rotation.set(...rot); sh.add(obj); return obj;
}
// an umbrella, canopy up (+y), handle at the origin
export function umbrella(color = 0xe0453a, s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s);
  const can = new THREE.Group(); can.position.y = 3.2; g.add(can);
  const m = mat(color, { roughness: 0.6, side: THREE.DoubleSide });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.1, 8, 1, true), m); cone.position.y = 0.4; cone.castShadow = true; can.add(cone);
  const m2 = mat(0xffffff, { roughness: 0.6, side: THREE.DoubleSide });
  for (let k = 0; k < 8; k += 2) { const seg = new THREE.Mesh(new THREE.ConeGeometry(2.62, 1.12, 8, 1, true, k / 8 * Math.PI * 2, Math.PI * 2 / 8), m2); seg.position.y = 0.4; can.add(seg); }
  box(can, 0.18, 0.4, 0.18, 0x333333, 0, 1.05, 0, { r: 0.05 });
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.4, 6), mat(0x333333)); sh.position.y = 1.7; g.add(sh);
  const hk = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.07, 6, 12, Math.PI), mat(0x6b4630)); hk.rotation.z = Math.PI; hk.position.set(0.25, 0, 0); g.add(hk);
  g.userData.canopy = can;
  return g;
}
function cookie(s = 1) {
  const g = new THREE.Group();
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.55 * s, 0.55 * s, 0.16 * s, 18), mat(0xc8904a, { roughness: 0.8 })); c.rotation.x = Math.PI / 2; g.add(c);
  for (let k = 0; k < 5; k++) { const ch = box(g, 0.12 * s, 0.12 * s, 0.1 * s, 0x4a2a14, Math.cos(k * 1.3) * 0.3 * s, Math.sin(k * 1.3) * 0.3 * s, 0.08 * s, { r: 0.03 }); void ch; }
  return g;
}
function fish() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), mat(0x8fb8c8, { roughness: 0.35, metalness: 0.25 })); body.scale.set(2.4, 0.95, 0.55); g.add(body);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), mat(0xe8f0f2, { roughness: 0.4 })); belly.scale.set(2.0, 0.6, 0.5); belly.position.y = -0.3; g.add(belly);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.3, 4), mat(0x6f98a8)); tail.rotation.z = Math.PI / 2; tail.position.x = -2.8; tail.scale.z = 0.35; g.add(tail);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), mat(0xffffff)); e.position.set(1.8, 0.25, s * 0.42); g.add(e); const p = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), mat(0x111111)); p.position.set(1.88, 0.25, s * 0.55); g.add(p); }
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.82), new THREE.MeshStandardMaterial({ map: priceTex(), roughness: 0.6 })); tag.position.set(0.1, 0.05, 0.57); g.add(tag);
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return g;
}
function drawingSheet() {
  const g = new THREE.Group();
  const p = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.1), new THREE.MeshStandardMaterial({ map: potatoHorseTex(), roughness: 0.9, side: THREE.DoubleSide })); g.add(p);
  return g;
}
function movingTruck(p, x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  box(g, 5.4, 7.2, 13, 0xf4f4f4, 0, 4.6, -1.5, { r: 0.25, matOpts: { roughness: 0.5 } });
  box(g, 5.0, 4.6, 4.2, 0xf28c28, 0, 3.1, 7.3, { r: 0.4, matOpts: { roughness: 0.35 } });
  box(g, 4.6, 1.6, 0.2, 0, 0, 4.2, 9.42, { r: 0.05, material: mat(0x23344d, { roughness: 0.1 }) });
  for (const sx of [-1, 1]) {
    const L = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.6), new THREE.MeshStandardMaterial({ map: K.signTex('MOVERS', { bg: '#f28c28', fg: '#ffffff', w: 512, h: 148 }), roughness: 0.6 }));
    L.position.set(sx * 2.72, 5.4, -1.5); L.rotation.y = sx * Math.PI / 2; g.add(L);
    for (const sz of [-5.5, 6.8]) { const w = new THREE.Mesh(geo('mtwheel', () => new THREE.CylinderGeometry(1.2, 1.2, 0.9, 18)), mat(0x1a1a1e, { roughness: 0.8 })); w.rotation.z = Math.PI / 2; w.position.set(sx * 2.55, 1.2, sz); g.add(w); }
  }
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return g;
}
function cardboard(p, x, y, z, s = 1, ry = 0, label = null) {
  const b = box(p, 2.2 * s, 1.7 * s, 1.8 * s, 0xc89a68, x, y + 0.85 * s, z, { r: 0.05 }); b.rotation.y = ry;
  box(b, 0.5 * s, 1.72 * s, 1.82 * s, 0xd8b080, 0, 0, 0, { r: 0.02 });
  if (label) { const L = new THREE.Mesh(new THREE.PlaneGeometry(1.4 * s, 0.6 * s), new THREE.MeshStandardMaterial({ map: K.signTex(label, { bg: '#c89a68', fg: '#3a2a1a', w: 256, h: 110 }) })); L.position.set(0, 0.2 * s, 0.91 * s); b.add(L); }
  return b;
}
function rockingChair(p, x, y, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g);
  const c = 0x8a5a3a;
  box(g, 2.8, 0.35, 2.6, c, 0, 2.3, 0, { r: 0.06 });
  box(g, 2.8, 3.8, 0.35, c, 0, 4.2, -1.2, { r: 0.06 });
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) box(g, 0.28, 2.2, 0.28, 0x6b4630, sx * 1.15, 1.25, sz * 1.0, { r: 0.04 });
    const r = new THREE.Mesh(new THREE.TorusGeometry(3.0, 0.16, 6, 24, 1.1), mat(0x6b4630)); r.rotation.set(0, Math.PI / 2, 0); r.position.set(sx * 1.15, 3.2, 0); r.rotation.z = 0; r.rotation.x = Math.PI + 0.0; g.add(r);
    r.rotation.order = 'YXZ'; r.rotation.set(-Math.PI / 2 - 0.55, Math.PI / 2, 0);
    box(g, 0.25, 0.25, 2.4, c, sx * 1.35, 3.3, 0.1, { r: 0.06 });
  }
  box(g, 2.2, 0.4, 2.0, 0xe86a7a, 0, 2.6, 0.1, { r: 0.18 });   // cushion
  return g;
}
function pottedFlowers(p, x, y, z, color = 0xff5c8a) {
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.5, 1.1, 12), mat(0xc8643a)); pot.position.set(x, y + 0.55, z); pot.castShadow = true; p.add(pot);
  K.bush(p, x, z, 0.45, 0x5dbb4f, color).position.y = y + 0.9;
}
function picnicTable(p, x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  const wm = new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xe8b070, roughness: 0.6 });
  box(g, 9, 0.35, 3.4, 0, 0, 3.3, 0, { r: 0.06, material: wm });
  for (const sz of [-1, 1]) box(g, 9, 0.3, 1.3, 0, 0, 1.75, sz * 2.9, { r: 0.05, material: wm });
  for (const sx of [-3.4, 3.4]) { box(g, 0.35, 3.3, 0.35, 0x8a5a3a, sx, 1.65, 0, { r: 0.04 }); box(g, 0.35, 0.3, 6.6, 0x8a5a3a, sx, 1.45, 0, { r: 0.04 }); }
  g.userData.top = 3.5;
  return g;
}

// ---------- the street ----------
function street(p, S) {
  K.roadX(p, -170, 170, 0, { w: 14, walk: 5 });
  const sid = [0xf5b9c6, 0xb9e2b2, 0xe7e1f4, 0xa9d3ef, 0xf0c7a0, 0xffffff, 0xd9c4f0];
  const roofs = [0xb5473a, 0x4a4e69, 0x7a4b3a, 0x3d6b8f, 0x5a7a3a];
  const doors = [0xd94a3d, 0x2a9d8f, 0x3b6fd1, 0x2e8b57, 0xf28c28, 0x8e44ad];
  const sh = [0x2f5d8a, 0x9b2f2f, 0x2e6b48, null, 0x5a4a8a];
  let i = 0;
  for (const x of [-128, -96, COOKIE_H[0], HOME[0], LEO_H[0], 64, 96, 128]) {
    const o = { x, z: -22, siding: sid[i % sid.length], roof: roofs[(i * 3) % roofs.length], door: doors[(i * 5) % doors.length], shutter: sh[i % sh.length], seed: 40 + i };
    if (x === HOME[0]) Object.assign(o, { siding: 0xf7e384, roof: 0xb5473a, door: 0x2a9d8f, shutter: 0x2e6b48, porch: true, seed: 3 });
    if (x === LEO_H[0]) Object.assign(o, { siding: 0xb8c4d0, roof: 0x4a4e69, door: 0x3b6fd1, shutter: 0x4a5a78, porch: true, seed: 9 });
    if (x === COOKIE_H[0]) Object.assign(o, { siding: 0xf5b9c6, roof: 0x7a4b3a, door: 0xd94a3d, shutter: 0x9b2f2f, seed: 5 });
    const h = K.cottage(p, o);
    if (x === HOME[0]) S.home = h; if (x === LEO_H[0]) S.leoHome = h;
    i++;
  }
  for (const x of [-112, -80, -48, -16, 16, 48, 80, 112]) K.cottage(p, { x, z: 22, ry: Math.PI, siding: sid[(i + 2) % sid.length], roof: roofs[(i * 2) % roofs.length], door: doors[(i * 3) % doors.length], shutter: sh[(i + 1) % sh.length], seed: 60 + i++ });
  // Grandma's porch: rocking chair, flower pots, a little table with lemonade
  const [hx, hz] = HOME;
  S.rocker = rockingChair(p, hx - 3.6, 1.25, hz + 2.4, 0.25);
  pottedFlowers(p, hx + 5.0, 1.25, hz + 4.2, 0xff5c8a); pottedFlowers(p, hx - 5.0, 1.25, hz + 4.2, 0xffd34d);
  { const t = new THREE.Group(); t.position.set(hx - 0.6, 1.25, hz + 3.0); p.add(t); box(t, 1.6, 0.2, 1.6, 0xffffff, 0, 2.2, 0, { r: 0.05 }); box(t, 0.3, 2.2, 0.3, 0xffffff, 0, 1.1, 0, { r: 0.04 });
    const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.8, 12), mat(0xfff08a, { roughness: 0.1, transparent: true, opacity: 0.85 })); gl.position.y = 2.7; t.add(gl); }
  // a sunflower bed along our fence
  K.flowerBed(p, hx + 7, hz + 8.2, 5, 1.4); K.flowerBed(p, hx - 7, hz + 8.2, 5, 1.4);
  // Leo's house: the moving truck and boxes
  const [lx, lz] = LEO_H;
  S.moveDay = new THREE.Group(); p.add(S.moveDay);
  S.truck = movingTruck(S.moveDay, lx + 9, -3.6, -Math.PI / 2);
  cardboard(S.moveDay, lx + 2.6, 0.5, -9.6, 1, 0.2, 'BOOKS'); cardboard(S.moveDay, lx + 5.0, 0.5, -10.0, 1.1, -0.15); cardboard(S.moveDay, lx + 3.8, 2.37, -9.8, 0.9, 0.4, 'LEO');
  cardboard(p, lx - 4.4, 1.25, lz + 3.8, 0.9, 0.3); cardboard(p, lx + 4.6, 1.25, lz + 3.6, 0.8, -0.3, 'TOYS');
  // the cookie kid's front yard
  const [cx, cz] = COOKIE_H;
  S.cookieJar = new THREE.Group(); S.cookieJar.position.set(cx + 4.6, 0.5, -10.6); p.add(S.cookieJar);
  { const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.5, 16), mat(0xdff3ff, { roughness: 0.05, transparent: true, opacity: 0.6 })); jar.position.y = 4.15; S.cookieJar.add(jar);
    box(S.cookieJar, 1.7, 0.25, 1.7, 0xe0453a, 0, 5.0, 0, { r: 0.1 });
    const st = K.table(S.cookieJar, 0, 0, { W: 3, D: 2.4, H: 3.2, color: 0xffffff }); void st; }
  // the fish stall
  K.booth(p, FISH[0], FISH[1], 0, { color: 0x2f8fd6, sign: 'FISH SHOP', signBg: '#ffffff', signFg: '#2f5d8a' });
  for (let k = 0; k < 4; k++) { const f = fish(); f.scale.setScalar(0.55); f.position.set(FISH[0] - 2.4 + k * 1.6, 3.9, FISH[1] + 1.6); f.rotation.y = 0.2 * (k % 2 ? 1 : -1); p.add(f); }
  // the weatherman's spot: news van + camera across the road, a sign on an easel
  const [wx, wz] = WEATHER_AT;
  K.newsVan(p, wx + 14, 3.6, -Math.PI / 2, { logo: 'WEATHER 7', logoBg: '#2f8fd6' });
  S.tvCam = K.tvCamera(p, wx - 1, wz - 9.5, 0);
  S.sunBoard = new THREE.Group(); S.sunBoard.position.set(wx + 4.2, 0.5, wz - 0.4); S.sunBoard.rotation.y = Math.PI + 0.25; p.add(S.sunBoard);
  for (const sx of [-1, 1]) { const l = box(S.sunBoard, 0.2, 6.2, 0.2, 0x8a5a3a, sx * 1.6, 3.0, 0.4, { r: 0.04 }); l.rotation.x = -0.12; }
  { const b = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.3), new THREE.MeshStandardMaterial({ map: sunnyBoardTex(), roughness: 0.6, side: THREE.DoubleSide })); b.position.set(0, 4.6, 0.62); b.rotation.x = -0.12; S.sunBoard.add(b); }
  // lamp posts, trees, cars, hydrants, mailboxes
  for (const x of [-150, -112, -80, -48, -16, 48, 80, 112, 150]) K.lampPost(p, x, -8.8);
  for (const x of [-136, -104, -72, -40, -8, 24, 56, 88, 120, 152]) K.lampPost(p, x, 8.8);
  for (const [x, s, k] of [[-145, 1.2, 1], [-112, 1.0, 2], [-80, 1.1, 3], [-48, 1.0, 1], [52, 1.1, 3], [80, 1.0, 1], [112, 1.2, 2], [145, 1.1, 3]]) K.leafyTree(p, x, -12.5, s, k);
  for (const [x, s] of [[-130, 1.1], [-96, 1.0], [-64, 1.2], [-30, 1.0], [0, 1.1], [32, 1.0], [96, 1.1], [130, 1.0]]) K.leafyTree(p, x, 12.6, s, 4);
  K.car(p, -100, -4.2, Math.PI / 2, 0xe0453a); K.car(p, 110, 4.0, -Math.PI / 2, 0x3ecf8e); K.car(p, -86, 4.0, -Math.PI / 2, 0xffd34d);
  K.hydrant(p, -22, -9.2); K.hydrant(p, 58, 9.4);
  K.mailbox(p, hx + 4.2, -11.2); K.mailbox(p, lx - 4.2, -11.2, 0, 0xe0453a);
}

// ---------- the town square ----------
function square(p, S) {
  const [sx, sz] = SQUARE;
  const pl = new THREE.Mesh(new THREE.CylinderGeometry(40, 40, 0.3, 48), new THREE.MeshStandardMaterial({ map: K.tileTex(10), color: 0xf2e8d8, roughness: 0.85 }));
  pl.position.set(sx, 0.15, sz); pl.receiveShadow = true; p.add(pl);
  // the mayor's striped tent: open at the front
  const tent = new THREE.Group(); tent.position.set(sx, 0.3, sz - 16); p.add(tent); S.tent = tent;
  const R = 9, H = 8;
  const segs = 16;
  for (let k = 0; k < segs; k++) {
    const a0 = 0.75 + k / segs * (Math.PI * 2 - 1.5);
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 2, 1, true, a0, (Math.PI * 2 - 1.5) / segs), mat(k % 2 ? 0xffffff : 0xe0453a, { roughness: 0.75, side: THREE.DoubleSide }));
    wall.position.y = H / 2; wall.castShadow = wall.receiveShadow = true; tent.add(wall);
  }
  for (let k = 0; k < 16; k++) {
    const roof = new THREE.Mesh(new THREE.ConeGeometry(R + 1.2, 6, 16, 1, true, k / 16 * Math.PI * 2, Math.PI * 2 / 16), mat(k % 2 ? 0xffffff : 0xe0453a, { roughness: 0.75, side: THREE.DoubleSide }));
    roof.position.y = H + 3; roof.castShadow = true; tent.add(roof);
  }
  for (const s of [-1, 1]) { const flap = box(tent, 0.3, H, 4.6, 0xe0453a, s * 7.6, H / 2, 6.0, { r: 0.05 }); flap.rotation.y = s * 0.9; }
  box(tent, 0.25, 4, 0.25, 0x6b4630, 0, H + 7.5, 0, { r: 0.04 });
  K.signBoard(tent, 'MAYOR', 0, H + 9.2, 0, 3.6, 1.3, { bg: '#ffd34d', fg: '#2b3a67' });
  const floor = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.2, R - 0.2, 0.6, 32), mat(0x8a5a3a, { roughness: 0.7 })); floor.position.y = 0.3; tent.add(floor);
  S.tentPodium = K.podium(tent, 0, 2.2, 0);
  S.tentPodium.position.y = 0.6;
  K.bunting(p, [sx - 34, 9, sz - 10], [sx - 9, 10.5, sz - 16]); K.bunting(p, [sx + 9, 10.5, sz - 16], [sx + 34, 9, sz - 10]);
  for (const a of [0.5, 1.2, 1.9, 2.6]) K.lampPost(p, sx + Math.cos(a) * 38, sz + Math.sin(a) * 38);
  // the crowd in front of the tent
  S.squareSpots = rows({ cx: sx, cz: sz + 2, cols: 9, nrows: 4, dx: 3.6, dz: 3.8, jitter: 0.9, seed: 12 });
}

// ---------- the school yard ----------
function school(p, S) {
  const [sx, sz] = SCHOOL;
  const yard = new THREE.Mesh(new THREE.BoxGeometry(70, 0.3, 50), new THREE.MeshStandardMaterial({ map: K.asphaltTex(), color: 0xd8d4cc, roughness: 0.9 }));
  yard.position.set(sx, 0.15, sz - 4); yard.receiveShadow = true; p.add(yard);
  // hopscotch + a four-square court
  for (let k = 0; k < 6; k++) box(p, 2, 0.05, 2, [0xffd34d, 0xff6f91, 0x58c4f0][k % 3], sx + 12, 0.32, sz - 10 + k * 2.2, { r: 0.02, cast: false });
  // the school building
  const b = new THREE.Group(); b.position.set(sx, 0, sz - 34); p.add(b);
  box(b, 60, 18, 14, 0xd8694a, 0, 9, -7, { r: 0.1, material: new THREE.MeshStandardMaterial({ color: 0xe8b48a, map: K.brickTex(), roughness: 0.85 }) });
  box(b, 62, 1.2, 15, 0xf4f1ea, 0, 18.4, -7, { r: 0.1 });
  for (let k = -3; k <= 3; k++) if (k !== 0) { box(b, 5, 5, 0.3, 0x9fd3f2, k * 8, 10, 0.1, { r: 0.04, matOpts: { roughness: 0.1 } }); box(b, 5.6, 0.4, 0.6, 0xffffff, k * 8, 7.3, 0.3, { r: 0.03 }); }
  box(b, 8, 8, 0.4, 0x2f8fd6, 0, 4, 0.15, { r: 0.05 });
  K.signBoard(b, 'SCHOOL', 0, 14.4, 0.3, 16, 3.2, { bg: '#ffd34d', fg: '#2f5d8a', border: '#ffffff' });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 22, 8), mat(0xdddddd, { metalness: 0.5, roughness: 0.3 })); pole.position.set(sx + 34, 11, sz - 22); p.add(pole);
  box(p, 4, 2.4, 0.08, 0x2f8fd6, sx + 32, 20.4, sz - 22, { r: 0.02 });
  // the spelling bee stage
  const [bx, bz] = BEE;
  K.stage(p, bx, bz - 7, { W: 22, D: 12, H: 2.6, back: 0x2f8fd6, banner: 'SPELLING BEE', bannerBg: '#ffd34d', bannerFg: '#2f5d8a' });
  const mic = new THREE.Group(); mic.position.set(bx, 2.6, bz - 4.5); p.add(mic);
  { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 4.2, 8), mat(0x222222)); st.position.y = 2.1; mic.add(st); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), mat(0x333333)); hd.position.y = 4.35; mic.add(hd);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.8, 0.15, 16), mat(0x222222)); base.position.y = 0.08; mic.add(base); }
  S.beeMic = [bx, 2.6, bz - 4.5];
  S.beeBoard = new THREE.Group(); S.beeBoard.position.set(bx + 4.0, 2.6, bz - 7.4); p.add(S.beeBoard);
  for (const s of [-1, 1]) box(S.beeBoard, 0.25, 7, 0.25, 0x8a5a3a, s * 2.4, 3.5, 0, { r: 0.04 });
  { const bb = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.25), new THREE.MeshStandardMaterial({ map: beeBoardTex(), roughness: 0.7 })); bb.position.set(0, 5.4, 0.2); S.beeBoard.add(bb); }
  for (let k = 0; k < 4; k++) K.chair(p, bx - 7 + k * 2.8, bz - 9.5, 0, [0xe0453a, 0x2f8fd6, 0x3ecf8e, 0xffd34d][k]).position.y = 2.6;
  // folding chairs for the audience
  for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) K.chair(p, bx - 8 + k * 3.2, bz + 8 + r * 3.6, Math.PI, 0x7a7f88);
  // picnic tables
  const [lx, lz] = LUNCH;
  S.lunchTables = [picnicTable(p, lx, lz, 0), picnicTable(p, lx + 14, lz + 2, 0.1), picnicTable(p, lx + 15.5, lz + 17, -0.1)];
  // a soggy lunch tray at the far table
  S.tray = new THREE.Group(); S.tray.position.set(lx + 14, 3.62, lz + 2.8); p.add(S.tray);
  box(S.tray, 2.4, 0.12, 1.6, 0x7a9ab8, 0, 0, 0, { r: 0.04 });
  box(S.tray, 1.1, 0.35, 0.9, 0xf2d8a0, -0.4, 0.22, 0, { r: 0.12 }); box(S.tray, 1.0, 0.1, 0.8, 0x8fd06a, -0.4, 0.12, 0, { r: 0.04 });
  box(S.tray, 0.5, 0.7, 0.5, 0xffffff, 0.7, 0.4, -0.2, { r: 0.05 });
  K.leafyTree(p, sx + 30, sz + 16, 1.2, 2); K.leafyTree(p, sx - 30, sz + 18, 1.1, 3);
  // the yard fence
  for (let x = sx - 34; x <= sx + 34; x += 1.2) if (Math.abs(x - sx) > 4) box(p, 0.15, 3, 0.15, 0x8a9aa8, x, 1.5, sz + 20.5, { r: 0.02, cast: false });
  box(p, 68, 0.15, 0.15, 0x8a9aa8, sx, 2.9, sz + 20.5, { r: 0.02, cast: false });
}

// ---------- the rain cloud kit ----------
function cloudKit(scene, S) {
  const DROP = new THREE.BoxGeometry(0.07, 0.85, 0.07);
  const dropMat = new THREE.MeshBasicMaterial({ color: 0x9cc8ff, transparent: true, opacity: 0.8, depthWrite: false });
  const ND = 140;
  const puffs = [[0, 0, 0, 1.0], [0.95, -0.18, 0.05, 0.72], [-0.95, -0.16, 0.0, 0.75], [0.42, 0.48, 0.08, 0.72], [-0.38, 0.42, -0.08, 0.66], [0.1, -0.1, 0.55, 0.66], [-0.1, -0.12, -0.55, 0.64], [1.55, -0.32, 0, 0.45], [-1.55, -0.3, 0, 0.48]];
  const make = (seed) => {
    const g = new THREE.Group(); g.visible = false; scene.add(g);
    const body = new THREE.Group(); g.add(body);
    const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, emissive: new THREE.Color(0xffffff), emissiveIntensity: 0.18 });
    for (const [x, y, z, r] of puffs) { const s = new THREE.Mesh(geo('cpuff', () => new THREE.SphereGeometry(1, 20, 14)), m); s.position.set(x, y, z); s.scale.set(r, r * 0.86, r); s.castShadow = true; body.add(s); }
    const flat = box(body, 3.2, 0.3, 1.4, 0xffffff, 0, -0.52, 0, { r: 0.14, material: m });
    void flat;
    const drops = new THREE.InstancedMesh(DROP, dropMat, ND); drops.frustumCulled = false; scene.add(drops); drops.visible = false;
    const r = rng(seed), base = Array.from({ length: ND }, () => { const a = r() * Math.PI * 2, d = Math.sqrt(r()); return [Math.cos(a) * d, Math.sin(a) * d, r(), 0.8 + r() * 0.4]; });
    // a zig-zag lightning bolt under the cloud
    const bolt = new THREE.Group(); g.add(bolt); bolt.visible = false;
    const bm = new THREE.MeshBasicMaterial({ color: 0xfff7a8, toneMapped: false });
    const pts = [[0, -0.6], [-0.35, -1.6], [0.2, -1.8], [-0.25, -3.0], [0.25, -3.2], [-0.1, -4.6]];
    for (let k = 0; k < pts.length - 1; k++) {
      const [x0, y0] = pts[k], [x1, y1] = pts[k + 1], L = Math.hypot(x1 - x0, y1 - y0);
      const sgm = new THREE.Mesh(new THREE.BoxGeometry(0.22, L, 0.1), bm); sgm.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0.3); sgm.rotation.z = Math.atan2(x1 - x0, -(y1 - y0)) * -1; bolt.add(sgm);
    }
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xfff2a0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.8 })); glow.scale.set(4, 6, 1); glow.position.set(0, -2.4, 0.2); bolt.add(glow);
    const puddle = new THREE.Mesh(geo('puddle', () => new THREE.CircleGeometry(1, 28)), new THREE.MeshStandardMaterial({ color: 0x8ab8e8, roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.55, depthWrite: false }));
    puddle.rotation.x = -Math.PI / 2; puddle.visible = false; scene.add(puddle);
    return { g, body, m, drops, base, bolt, puddle };
  };
  S.cloudObjs = [make(1), make(2), make(3), make(4)];
  const white = new THREE.Color(0xffffff), grey = new THREE.Color(0x6a7080), black = new THREE.Color(0x3a3e4a);
  const M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  // pos: cloud centre; s: size; pop: 0..1 grow-in (springy); dark: 0 white .. 1 storm; rain: 0..1; floor: where drops stop;
  // rx: rain radius; wind: slant; bolt: 0/1 lightning; puddle: puddle radius (0 = none); face: cloud y-rotation
  S.cloud = (i, pos, T, { s = 1, pop = 1, dark = 0, rain = 0.8, floor = 0, rx = null, wind = 0, bolt = 0, puddle = 0, puddleY = 0.08, face = 0, speed = 14 } = {}) => {
    const c = S.cloudObjs[i];
    const k = pop >= 1 ? 1 : pop <= 0 ? 0 : 1 + Math.sin(pop * Math.PI * 1.5) * Math.exp(-pop * 3) * 0.9 - Math.pow(1 - pop, 3) * 1.0;
    const sz = s * Math.max(0, k);
    c.g.visible = sz > 0.01;
    c.g.position.set(pos[0], pos[1] + Math.sin(T * 1.3 + i) * 0.08 * s, pos[2]); c.g.scale.setScalar(Math.max(sz, 0.001)); c.g.rotation.y = face;
    c.body.rotation.z = Math.sin(T * 0.9 + i * 2) * 0.03;
    c.m.color.copy(white).lerp(dark > 0.5 ? black : grey, dark > 0.5 ? (dark - 0.5) * 2 : dark * 2);
    if (dark > 0.5) c.m.color.copy(grey).lerp(black, (dark - 0.5) * 2);
    c.m.emissiveIntensity = 0.18 * (1 - dark);
    c.bolt.visible = bolt > 0.5;
    const n = Math.round(ND * clamp(rain) * clamp(pop * 1.5));
    c.drops.visible = c.g.visible && n > 0;
    if (c.drops.visible) {
      const R = (rx ?? 1.25) * s, top = pos[1] - 0.55 * s, H = top - floor;
      c.base.forEach(([bx, bz, ph, sp], j) => {
        if (j >= n || H <= 0) { M4.makeScale(0, 0, 0); c.drops.setMatrixAt(j, M4); return; }
        const f = (ph + T * speed * sp / Math.max(4, H)) % 1, y = top - f * H;
        v.set(pos[0] + bx * R + wind * f * 1.5, y, pos[2] + bz * R);
        M4.compose(v, q.identity(), sc.set(1, 0.7 + dark * 0.6, 1)); c.drops.setMatrixAt(j, M4);
      });
      c.drops.instanceMatrix.needsUpdate = true;
    }
    c.puddle.visible = puddle > 0.05 && c.g.visible;
    if (c.puddle.visible) { c.puddle.position.set(pos[0], puddleY, pos[2]); c.puddle.scale.setScalar(puddle); }
  };
  // a sunbeam: a soft column of light from above
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.6, 1, 28, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff0a0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  beam.visible = false; scene.add(beam);
  S.sunbeam = (pos, h = 14, r = 2.2, op = 0.3) => {
    beam.visible = op > 0.01; beam.material.opacity = op;
    beam.position.set(pos[0], pos[1] + h / 2, pos[2]); beam.scale.set(r, h, r);
  };
  S.cloudsOff = () => { S.cloudObjs.forEach((c) => { c.g.visible = false; c.drops.visible = false; c.puddle.visible = false; }); beam.visible = false; };
}

// ---------- the town ----------
export function makeTown() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { shadow: 70 }));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ map: K.grassTex(), roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  K.mountains(scene, { r0: 1000, r1: 1250, n: 30 });
  street(scene, S);
  square(scene, S);
  school(scene, S);
  const fr = rng(31), spots = [];
  while (spots.length < 380) {
    const x = (fr() - 0.5) * 900, z = (fr() - 0.5) * 900;
    if (Math.abs(z) < 50 && x > -250 && x < 270) continue;
    if (Math.hypot(x - SQUARE[0], z - SQUARE[1]) < 60) continue;
    spots.push([x, z, 0.9 + fr() * 0.7]);
  }
  K.forest(scene, spots, { seed: 12 });

  // ---------- characters ----------
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.me = mk('me', ME); S.grandma = mk('grandma', GRANDMA); S.leo = mk('leo', LEO); S.leoSun = mk('leoSun', LEO_SUN); S.leoCut = mk('leoCut', LEO_CUT);
  S.mom = mk('mom', MOM); S.dad = mk('dad', DAD);
  S.cookieKid = mk('cookieKid', COOKIE_KID); S.cookieMom = mk('cookieMom', COOKIE_MOM); S.fisher = mk('fisher', FISHER);
  S.weather = mk('weather', WEATHER); S.mayor = mk('mayor', MAYOR);
  S.kids = KIDS.map((l, i) => mk('k' + i, l));
  // Leo's bad haircut: a crooked bowl with a bite out of it, and one cowlick
  { const h = S.leoCut.head, c = 0x2b1d14;
    const bowl = box(h, 1.5, 0.46, 1.46, c, 0.08, 1.34, -0.02, { r: 0.14 }); bowl.rotation.z = 0.2;
    const stripe = box(h, 0.36, 0.5, 1.5, LEO.skin, -0.12, 1.36, -0.02, { r: 0.1 }); stripe.rotation.z = 0.2;
    const bang = box(h, 0.34, 0.9, 0.2, c, -0.36, 0.88, 0.66, { r: 0.08 }); bang.rotation.z = -0.35;
    box(h, 0.24, 0.16, 0.2, c, 0.18, 1.12, 0.66, { r: 0.05 }); box(h, 0.24, 0.12, 0.2, c, 0.44, 1.2, 0.66, { r: 0.05 });
    const tuft = box(h, 0.7, 0.2, 0.36, c, 0.98, 1.0, 0.0, { r: 0.06 }); tuft.rotation.z = 0.35;
    box(h, 0.22, 0.7, 1.0, c, -0.7, 0.95, -0.1, { r: 0.06 });
    const cow = box(h, 0.18, 0.95, 0.18, c, 0.32, 1.95, 0.1, { r: 0.06 }); cow.rotation.z = -0.45;
    const cow2 = box(h, 0.18, 0.6, 0.18, c, 0.62, 2.45, 0.1, { r: 0.06 }); cow2.rotation.z = 0.9;
    const cow3 = box(h, 0.18, 0.45, 0.18, c, 0.42, 2.82, 0.1, { r: 0.06 }); cow3.rotation.z = -0.8;
    box(h, 1.4, 0.5, 0.26, c, 0, 1.05, -0.62, { r: 0.08 }); }
  // props
  S.cookie = holdIn(S.cookieKid, cookie(), 'R', [0, -2.15, 0.45], [0, 0, 0]);
  S.crumbs = new THREE.Group(); S.cookieKid.head.add(S.crumbs);
  for (const [x, y] of [[-0.3, 0.38], [0.2, 0.3], [0.35, 0.45], [-0.1, 0.25], [0.05, 0.42]]) box(S.crumbs, 0.1, 0.1, 0.06, 0x8a5a2a, x, y, 0.66, { r: 0.02, cast: false });
  S.bigFish = holdIn(S.fisher, fish(), 'R', [0.4, -2.2, 0.9], [0, -Math.PI / 2, 0]);
  S.bigFish.scale.setScalar(0.9);
  S.drawing = holdIn(S.me, drawingSheet(), 'R', [0.3, -2.75, -0.5], [Math.PI / 2, 0, 0]);
  S.drawingG = holdIn(S.grandma, drawingSheet(), 'R', [0.3, -2.6, 0.75], [Math.PI / 2, 0, 0]); S.drawingG.scale.setScalar(0.8);
  S.umbMe = holdIn(S.me, umbrella(0x2f8fd6, 0.75), 'R', [0, -2.2, 0.25], [0, 0, 0]);
  S.umbG = holdIn(S.grandma, umbrella(0xff6f91, 0.8), 'R', [0, -2.2, 0.25], [0, 0, 0]);
  S.box = cardboard(S.leo.shR, 0, -2.6, 1.2, 0.7, 0, 'LEO'); S.box.rotation.set(0, 0, 0);
  // crowd umbrellas in the square
  S.crowdUmbs = S.squareSpots.filter((_, k) => k % 3 !== 1).map((sp, k) => { const u = umbrella([0x2f8fd6, 0xffd34d, 0x3ecf8e, 0xff6f91, 0xe0453a, 0xb68cf0][k % 6], 0.95); u.position.set(sp.x + 0.6, 2.8, sp.z); u.rotation.z = (k % 2 ? 0.12 : -0.12); scene.add(u); return u; });
  S.crowd = new Crowd(scene, S.squareSpots, { seed: 4, faces: ['annoyed', 'neutral', 'worried', 'shock', 'smile'], look: [SQUARE[0], SQUARE[1] - 14] });
  S.crowds = [S.crowd];

  // ---------- effects ----------
  cloudKit(scene, S);
  S.burst = K.sparkle(scene); S.burst2 = K.sparkle(scene, 0xffd9a0); S.heart = K.sparkle(scene, 0xff7aa8);
  // a lawn sprinkler (summer): droplets in arcs
  const NS = 160;
  S.sprinkler = new THREE.Group(); S.sprinkler.visible = false; scene.add(S.sprinkler);
  box(S.sprinkler, 1.2, 0.4, 1.2, 0xffd34d, 0, 0.2, 0, { r: 0.15 }); box(S.sprinkler, 0.2, 0.8, 0.2, 0x2f8fd6, 0, 0.7, 0, { r: 0.05 });
  const sprDrops = new THREE.InstancedMesh(geo('sdrop', () => new THREE.SphereGeometry(0.11, 6, 4)), new THREE.MeshBasicMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.85 }), NS);
  sprDrops.frustumCulled = false; scene.add(sprDrops); sprDrops.visible = false;
  const sr = rng(77), sbase = Array.from({ length: NS }, () => [sr(), sr(), sr()]);
  S.setSprinkler = (pos, T, on = true) => {
    S.sprinkler.visible = on; sprDrops.visible = on; if (!on) return;
    S.sprinkler.position.set(pos[0], 0.06, pos[2]);
    const M4 = new THREE.Matrix4(), v = new THREE.Vector3();
    const sweep = Math.sin(T * 1.6) * 1.0;
    sbase.forEach(([a, ph, j], i) => {
      const f = (ph + T * 0.9) % 1, ang = sweep + (a - 0.5) * 0.5 + (i % 2 ? Math.PI : 0), d = f * 7.5;
      v.set(pos[0] + Math.sin(ang) * d, 1.0 + f * 9 * (1 - f) * (0.8 + j * 0.4), pos[2] + Math.cos(ang) * d);
      M4.makeTranslation(v.x, v.y, v.z); sprDrops.setMatrixAt(i, M4);
    });
    sprDrops.instanceMatrix.needsUpdate = true;
  };

  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  // light moods: 0 day, 1 golden evening, 2 grey (overcast)
  S.setMood = (k) => {
    const gold = k === 1, grey = k === 2;
    S.sun.color.setHex(gold ? 0xffc890 : grey ? 0xdfe6f0 : 0xfff0d6); S.sun.intensity = gold ? 2.5 : grey ? 1.6 : 3.0;
    S.hemi.color.setHex(gold ? 0xffd8b8 : grey ? 0xc8d0dc : 0xdcefff); S.hemi.intensity = gold ? 1.05 : grey ? 1.15 : 1.25;
    S.sky.material.uniforms.bottom.value.setHex(gold ? 0xffc8a0 : grey ? 0xc8ced8 : 0xcfe8ff);
    S.sky.material.uniforms.top.value.setHex(gold ? 0x6a7ad8 : grey ? 0x8a94a8 : 0x2f86e0);
    scene.fog.color.setHex(gold ? 0xf6d2b8 : grey ? 0xd0d6de : 0xcfe6fb);
  };
  S.reset = () => {
    S.setMood(0);
    for (const cw of S.crowds) cw.visible = false;
    S.crowdUmbs.forEach((u) => { u.visible = false; });
    S.cloudsOff();
    for (const b of [S.burst, S.burst2, S.heart]) b([0, 0, 0], 1, 0);
    S.setSprinkler([0, 0, 0], 0, false);
    S.cookie.visible = false; S.crumbs.visible = false; S.bigFish.visible = false; S.drawing.visible = false; S.drawingG.visible = false;
    S.umbMe.visible = false; S.umbG.visible = false; S.box.visible = false; S.moveDay.visible = false;
  };
  return S;
}

// ---------- the dining room ----------
export const DINING = [0, 0];
function meatloaf() {
  const g = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.7, 0.16, 28), mat(0xffffff, { roughness: 0.25 })); plate.position.y = 0.08; g.add(plate);
  box(g, 2.6, 1.0, 1.4, 0x7a5a48, 0, 0.66, 0, { r: 0.35, matOpts: { roughness: 0.9 } });
  box(g, 2.5, 0.12, 1.3, 0xb0402a, 0, 1.16, 0, { r: 0.05 });
  for (let k = 0; k < 5; k++) box(g, 0.25, 0.1, 0.25, 0x6a8a3a, -0.9 + k * 0.45, 1.24, (k % 2 ? 0.3 : -0.2), { r: 0.04 });   // mystery green bits
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return g;
}
export function makeRooms() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.background = new THREE.Color(0xf6efe2);
  S.hemi = new THREE.HemisphereLight(0xfff6ea, 0xb89a7a, 1.35); scene.add(S.hemi);
  S.sun = new THREE.DirectionalLight(0xfff0d6, 2.4); S.sun.castShadow = true; S.sun.shadow.mapSize.set(2048, 2048);
  Object.assign(S.sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 200 });
  S.sun.shadow.bias = -0.0004; S.sun.shadow.normalBias = 0.03;
  scene.add(S.sun); scene.add(S.sun.target);
  S.fill = new THREE.PointLight(0xfff0dd, 30, 60, 1.2); scene.add(S.fill);
  S.lamp = new THREE.PointLight(0xffc878, 40, 40, 1.4); scene.add(S.lamp);
  S.light = (x, z) => { S.sun.position.set(x + 20, 50, z + 40); S.sun.target.position.set(x, 0, z); S.fill.position.set(x, 12, z + 8); S.lamp.position.set(x, 11, z - 2); };
  const [dx, dz] = DINING;
  K.room(scene, dx, dz, { W: 32, D: 22, H: 15, wall: 0xf4dca8, floor: 'wood', wallpaper: true });
  S.table = K.table(scene, dx, dz - 3, { W: 12, D: 6, H: 3.4, color: 0x9a6a43, cloth: 0xfdf6ea });
  const top = S.table.userData.top;
  K.chair(scene, dx - 3, dz - 7.6, 0); K.chair(scene, dx + 3, dz - 7.6, 0); K.chair(scene, dx - 7.6, dz - 3, Math.PI / 2);
  S.loaf = meatloaf(); S.loaf.position.set(dx, top, dz - 2.6); scene.add(S.loaf);
  for (const [x, z] of [[-3, -4.6], [3, -4.6], [-5.2, -3]]) {
    const pl = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 0.9, 0.12, 24), mat(0xffffff, { roughness: 0.25 })); pl.position.set(dx + x, top + 0.06, dz + z); scene.add(pl);
    box(scene, 0.9, 0.35, 0.6, 0x7a5a48, dx + x, top + 0.3, dz + z, { r: 0.12 });
    const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.26, 0.9, 12), mat(0xdff3ff, { roughness: 0.05, transparent: true, opacity: 0.55 })); gl.position.set(dx + x + 1.3, top + 0.45, dz + z - 0.3); scene.add(gl);
  }
  const lampShade = new THREE.Mesh(new THREE.ConeGeometry(2.0, 1.4, 20, 1, true), mat(0xffe0a0, { side: THREE.DoubleSide, emissive: 0xffc060, emissiveIntensity: 0.5 })); lampShade.position.set(dx, 12.0, dz - 3); scene.add(lampShade);
  box(scene, 0.06, 3, 0.06, 0x333333, dx, 13.8, dz - 3, { r: 0.01 });
  K.frame(scene, dx - 8, 9, dz - 10.6, 4, 3, 0x8a5a3a, '#7fc6f0'); K.frame(scene, dx + 0.5, 9.5, dz - 10.6, 3, 4, 0x8a5a3a, '#ffd0a0');
  S.calendar = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.0), new THREE.MeshStandardMaterial({ map: calendarTex(), roughness: 0.8 }));
  S.calendar.position.set(dx - 12, 7.8, dz - 10.65); scene.add(S.calendar);
  box(scene, 0.2, 0.2, 0.1, 0xd9303d, dx - 12, 9.4, dz - 10.55, { r: 0.08 });
  K.shelf(scene, dx - 11, 5.0, dz - 10.2, 6, 7, 5);
  // umbrella stand by the door
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.7, 2.6, 16), mat(0x2f5d8a)); stand.position.set(dx + 13.5, 1.3, dz - 8); scene.add(stand);
  for (const [c, a] of [[0x2f8fd6, 0.1], [0xffd34d, -0.15], [0xe0453a, 0.25]]) { const u = umbrella(c, 0.8); u.userData.canopy.scale.set(0.25, 1.6, 0.25); u.position.set(dx + 13.5 + a * 2, 0.6, dz - 8); u.rotation.z = a; scene.add(u); }

  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.me = mk('me', ME); S.dad = mk('dad', DAD); S.mom = mk('mom', MOM);
  S.umbDad = holdIn(S.dad, umbrella(0x2f8fd6, 0.85), 'L', [0, -2.25, 0], [2.6, 0, 0]);
  S.fork = holdIn(S.dad, (() => { const g = new THREE.Group(); box(g, 0.12, 1.4, 0.06, 0xcfd3da, 0, 0, 0, { r: 0.02 }); box(g, 0.9, 0.12, 0.3, 0x7a5a48, 0, 0.8, 0, { r: 0.05 }); return g; })(), 'R', [0, -2.2, 0.4], [-1.2, 0, 0]);
  S.momLoaf = meatloaf(); S.momLoaf.scale.setScalar(0.7); holdIn(S.mom, S.momLoaf, 'R', [0.6, -2.5, 0.2], [1.45, 0, 0]);
  cloudKit(scene, S);
  S.burst = K.sparkle(scene); S.heart = K.sparkle(scene, 0xff7aa8);
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  S.reset = () => { S.cloudsOff(); S.burst([0, 0, 0], 1, 0); S.heart([0, 0, 0], 1, 0); S.umbDad.visible = false; S.momLoaf.visible = false; S.fork.visible = false; S.loaf.visible = true; };
  return S;
}
