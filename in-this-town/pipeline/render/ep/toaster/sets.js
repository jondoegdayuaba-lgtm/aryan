// Sets for "In This Town - The Toaster Robot" (Part 16).
// 'town': our street (our small house + Grandpa's garage, Emma's house, the mayor's mansion), the park race track,
//         the junkyard and the Robot Championship arena, ringed by forest and mountains.
// 'rooms': Grandpa's garage (inside), my bedroom (day / night), our kitchen (night).
import * as THREE from 'three';
import { box, mat, rbox, geo, canvasTex, rng, clamp, glowSprite } from '/src/lib.js';
import { Character } from '/src/char.js';
import { Crowd, rows, blob } from '/src/crowd.js';
import { Bolt, SkyBot, DeskBot, Titan, Microwave, toastSlice } from '/src/robots.js';
import * as K from '/src/kit.js';

// ---------- looks ----------
export const ME = { roblox: true, skin: 0xf3c9a2, hair: 0x5a3018, hairStyle: 'messy', shirt: 0xe0453a, hoodie: true, pants: 0x2f4f86, jeans: true,
  sneakers: 0xf4f4f4, sole: 0xffffff, scale: 0.88 };
export const ME_PJ = { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0x5a3018, hairStyle: 'messy', shirt: 0x7fb8e8, print: { text: '★', size: 150, color: '#ffffff', y: 230 },
  pants: 0x7fb8e8, slippers: 0x2f5d8a, scale: 0.88 };
export const GRANDPA = { roblox: true, skin: 0xf0c8a0, hair: 0xe8e8e8, hairStyle: 'buzz', mustache: 0xf2f2f2, glasses: true, shirt: 0x8fb0d0, apron: 0x7a4a2a,
  pants: 0x4a4a55, shoes: 0x3a2a1e, sole: 0x2a1a10 };
export const BRAD = { roblox: true, skin: 0xf6d2b0, hair: 0xf2c75c, hairStyle: 'spiky', shirt: 0xffffff, jacket: 0xf2b632, jacketStripe: 0xffffff,
  pants: 0xf4f4f4, sneakers: 0xd9303d, sole: 0xffffff, scale: 0.88 };
export const JAKE = { roblox: true, tee: true, skin: 0xc68e62, hair: 0x15110e, hairStyle: 'short', hat: 'cap', hatColor: 0x2f8fd6, shirt: 0x58c4f0,
  pants: 0x23262e, sneakers: 0xffffff, scale: 0.86 };
export const EMMA = { roblox: true, tee: true, skin: 0xf6d2b0, hair: 0x8a5a3a, hairStyle: 'ponytail', glasses: true, shirt: 0xb68cf0,
  pants: 0x2a4fb0, jeans: true, sneakers: 0xb68cf0, scale: 0.84 };
export const MAYOR = { roblox: true, skin: 0xf0c8a0, hair: 0x9a9a9a, hairStyle: 'short', mustache: 0x8a8a8a, shirt: 0xffffff, jacket: 0x2b3a67, tie: 0xd9303d,
  sash: 0xe0b030, pants: 0x2b3a67, shoes: 0x1a1a1e, sole: 0x1a1a1e, belly: true, hat: 'tophat', scale: 1.1 };
const KIDS = [
  { roblox: true, tee: true, skin: 0xe8b48a, hair: 0x1c1712, hairStyle: 'spiky', shirt: 0x3ecf8e, pants: 0x2b3a67, jeans: true, sneakers: 0xffffff, scale: 0.84 },
  { roblox: true, tee: true, skin: 0x9c6a45, hair: 0x1f1a18, hairStyle: 'afro', shirt: 0xffd34d, pants: 0x2f3550, sneakers: 0xffffff, scale: 0.85 },
  { roblox: true, skin: 0xf0c8a0, hair: 0xd8692a, hairStyle: 'short', hat: 'beanie', hatColor: 0xff6f91, shirt: 0xffffff, jacket: 0xf28c28, pants: 0x34405e, jeans: true, sneakers: 0xf28c28, scale: 0.84 },
  { roblox: true, tee: true, skin: 0x7a4f33, hair: 0x15110e, hairStyle: 'pigtails', shirt: 0xff8fb0, pants: 0x2a4fb0, sneakers: 0xffffff, scale: 0.8 },
  { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0x2d2119, hairStyle: 'bangs', shirt: 0x8e44ad, pants: 0x23262e, sneakers: 0xe0453a, scale: 0.82 },
];

// ---------- layout ----------
export const HOME = [0, -22];            // our house front at z = -22 (yard to the fence at z = -12.4)
export const GARAGE = [21, -18];         // Grandpa's garage: front face centre (faces +z)
export const EMMA_H = [-34, -22];
export const MANSION = [72, -26];
export const BIKE = [-4.2, -3.4];        // where my bike lies on the road
export const RACE = [250, -40];          // race track centre (front straight at z = RACE1 + 20, finish line at x = RACE0)
export const JUNK = [60, 150];           // junkyard centre
export const ARENA = [-240, -30];          // championship arena centre
export const STAGE_Z = ARENA[1] - 30;    // the arena stage (front edge faces +z)
export const CANDY = [ARENA[0] - 24, ARENA[1] - 14];

// ---------- small props ----------
function bike(color = 0x2f8fd6) {
  const g = new THREE.Group();
  const tyre = mat(0x1d1d1d, { roughness: 0.8 });
  for (const x of [-1.6, 1.6]) {
    const w = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.13, 8, 28), tyre); w.position.set(x, 1.1, 0); g.add(w);
    for (let k = 0; k < 6; k++) { const s = box(g, 0.05, 1.9, 0.05, 0xdddddd, x, 1.1, 0, { r: 0.01 }); s.rotation.z = k * Math.PI / 6; }
  }
  const bar = (x0, y0, x1, y1) => { const L = Math.hypot(x1 - x0, y1 - y0); const b = box(g, L, 0.16, 0.16, color, (x0 + x1) / 2, (y0 + y1) / 2, 0, { r: 0.05 }); b.rotation.z = Math.atan2(y1 - y0, x1 - x0); };
  bar(-1.6, 1.1, -0.2, 1.1); bar(-0.2, 1.1, 0.9, 2.3); bar(-1.6, 1.1, -0.5, 2.3); bar(-0.5, 2.3, 0.9, 2.3); bar(0.9, 2.3, 1.6, 1.1); bar(-0.2, 1.1, -0.5, 2.3);
  box(g, 0.9, 0.2, 0.4, 0x222222, -0.6, 2.5, 0, { r: 0.08 });
  box(g, 0.12, 0.12, 1.4, 0x333333, 1.1, 2.75, 0, { r: 0.04 });
  return g;
}
function backpack() {
  const g = new THREE.Group();
  box(g, 1.3, 1.6, 0.7, 0x2e8b57, 0, 0, 0, { r: 0.25 });
  box(g, 1.0, 0.7, 0.25, 0x3ecf8e, 0, -0.3, 0.42, { r: 0.12 });
  box(g, 0.2, 0.08, 0.2, 0xffd34d, 0, 0.1, 0.56, { r: 0.04 });
  return g;
}
function homeworkTex(burn = false) {
  return canvasTex(512, 640, (g) => {
    g.fillStyle = '#fbfbf4'; g.fillRect(0, 0, 512, 640);
    g.strokeStyle = 'rgba(80,130,220,0.35)'; g.lineWidth = 3; for (let y = 90; y < 640; y += 48) { g.beginPath(); g.moveTo(20, y); g.lineTo(492, y); g.stroke(); }
    g.strokeStyle = 'rgba(220,80,80,0.5)'; g.beginPath(); g.moveTo(70, 0); g.lineTo(70, 640); g.stroke();
    g.fillStyle = '#2a2a6a'; g.font = '700 46px sans-serif'; g.fillText('MATH', 90, 66);
    g.font = '600 40px sans-serif';
    ['12 x 7 = ?', '45 + 38 = ?', '81 / 9 = ?', '6 x 13 = ?', '100 - 37 = ?'].forEach((s, i) => g.fillText(s, 100, 150 + i * 96));
    if (burn) {
      const gr = g.createRadialGradient(256, 340, 20, 256, 340, 220); gr.addColorStop(0, 'rgba(70,30,10,0.95)'); gr.addColorStop(0.55, 'rgba(120,60,20,0.8)'); gr.addColorStop(1, 'rgba(160,90,40,0)');
      g.fillStyle = gr; g.beginPath(); g.roundRect(70, 140, 372, 400, [120, 120, 30, 30]); g.fill();
    }
  });
}
function trophy() {
  const g = new THREE.Group();
  const gold = mat(0xf2c14e, { metalness: 0.75, roughness: 0.22 });
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 0.45, 1.6, 24, 1, true), gold); cup.position.y = 2.2; cup.material.side = THREE.DoubleSide; g.add(cup);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 1.0, 12), gold); stem.position.y = 1.0; g.add(stem);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.8, 0.5, 20), gold); base.position.y = 0.25; g.add(base);
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.09, 8, 16, Math.PI * 1.2), gold); h.position.set(s * 1.05, 2.3, 0); h.rotation.z = s > 0 ? -Math.PI * 0.6 : Math.PI * 1.6; g.add(h); }
  return g;
}
function remote() {
  const g = new THREE.Group();
  box(g, 0.5, 0.9, 0.25, 0x23262e, 0, 0, 0, { r: 0.08 });
  box(g, 0.2, 0.2, 0.1, 0xd9303d, 0, 0.15, 0.15, { r: 0.06 });
  box(g, 0.05, 0.6, 0.05, 0xaaaaaa, 0.15, 0.7, 0, { r: 0.02 });
  return g;
}
function holdIn(c, obj, side = 'R', off = [0, -2.1, 0.25], rot = [0, 0, 0]) {
  const sh = side === 'R' ? c.shR : c.shL;
  obj.position.set(...off); obj.rotation.set(...rot); sh.add(obj); return obj;
}
function bigBalloon10() {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ map: K.signTex('10', { bg: null, fg: '#ffd34d', w: 256, h: 256, stroke: '#c08a10' }), transparent: true, alphaTest: 0.1, side: THREE.DoubleSide, metalness: 0.3, roughness: 0.3 });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), m); p.position.y = 6.5; g.add(p);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 5, 4), mat(0xeeeeee)); st.position.y = 2.6; g.add(st);
  return g;
}
function giftBox() {
  const g = new THREE.Group();
  box(g, 3.4, 2.8, 3.4, 0x2f8fd6, 0, 1.4, 0, { r: 0.06 });
  box(g, 0.5, 2.84, 3.44, 0xffd34d, 0, 1.4, 0, { r: 0.02 }); box(g, 3.44, 2.84, 0.5, 0xffd34d, 0, 1.4, 0, { r: 0.02 });
  const lid = new THREE.Group(); lid.position.set(0, 2.8, -1.7); g.add(lid);
  box(lid, 3.6, 0.5, 3.6, 0x2f8fd6, 0, 0.25, 1.7, { r: 0.06 }); box(lid, 0.52, 0.54, 3.64, 0xffd34d, 0, 0.25, 1.7, { r: 0.02 });
  g.userData.lid = lid;
  return g;
}
const chainTex = () => canvasTex(128, 128, (g) => {
  g.clearRect(0, 0, 128, 128); g.strokeStyle = 'rgba(200,205,210,0.9)'; g.lineWidth = 5;
  for (let k = -128; k < 256; k += 32) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 128, 128); g.stroke(); g.beginPath(); g.moveTo(k + 128, 0); g.lineTo(k, 128); g.stroke(); }
}, { repeat: [1, 1] });

// ---------- our street ----------
function street(p, S) {
  K.roadX(p, -170, 160, 0, { w: 14, walk: 5 });
  const sid = [0xf5b9c6, 0xb9e2b2, 0xe7e1f4, 0xf7e384, 0xa9d3ef, 0xf0c7a0, 0xffffff, 0xd9c4f0];
  const roofs = [0xb5473a, 0x4a4e69, 0x7a4b3a, 0x3d6b8f, 0x5a7a3a];
  const doors = [0xd94a3d, 0x2a9d8f, 0x3b6fd1, 0x2e8b57, 0xf28c28, 0x8e44ad];
  const sh = [0x2f5d8a, 0x9b2f2f, 0x2e6b48, null, 0x5a4a8a];
  let i = 0;
  for (const x of [-130, -98, -66, EMMA_H[0], HOME[0], 100, 132]) {
    const home = x === HOME[0];
    const h = K.cottage(p, home
      ? { x, z: -22, siding: 0xd9cdb8, roof: 0x6b5a4a, door: 0x8a5a3a, shutter: null, seed: 3, W: 18, D: 13, H: 12 }
      : { x, z: -22, siding: sid[i % sid.length], roof: roofs[(i * 3) % roofs.length], door: doors[(i * 5) % doors.length], shutter: sh[i % sh.length], seed: 40 + i });
    if (home) S.home = h;
    i++;
  }
  for (const x of [-112, -80, -48, -16, 16, 48, 80, 112]) K.cottage(p, { x, z: 22, ry: Math.PI, siding: sid[(i + 2) % sid.length], roof: roofs[(i * 2) % roofs.length], door: doors[(i * 3) % doors.length], shutter: sh[(i + 1) % sh.length], seed: 60 + i++ });
  // Grandpa's garage, next to our house: roll-up door half open, warm light inside
  const gx = GARAGE[0], gz = GARAGE[1];
  const gw = new THREE.MeshStandardMaterial({ color: 0xc9b8a0, map: K.brickTex(), roughness: 0.85 });
  const walls = new THREE.Group(); walls.position.set(gx, 0, gz); p.add(walls);
  for (const [w, h, d, x, y, z] of [[11, 9, 0.6, 0, 4.5, -12], [0.6, 9, 12, -5.5, 4.5, -6], [0.6, 9, 12, 5.5, 4.5, -6], [11, 2.2, 0.6, 0, 7.9, 0], [1.6, 9, 0.6, -4.7, 4.5, 0], [1.6, 9, 0.6, 4.7, 4.5, 0]]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), gw); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; walls.add(m);
  }
  box(walls, 12.4, 0.8, 13.4, 0x6b5a4a, 0, 9.3, -6, { r: 0.05 });
  const inside = new THREE.Mesh(new THREE.PlaneGeometry(7.8, 6.8), new THREE.MeshBasicMaterial({ color: 0x2a1f16 })); inside.position.set(0, 3.4, -11.6); walls.add(inside);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xffb060, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.7 }));
  glow.position.set(0, 4.2, -9); glow.scale.set(10, 8, 1); walls.add(glow);
  for (let k = 0; k < 5; k++) box(walls, 7.8, 0.5, 0.15, 0xe9e4da, 0, 6.6 - k * 0.52, 0.1, { r: 0.04 });   // the rolled-up door
  K.signBoard(walls, "GRANDPA'S GARAGE", 0, 9.9, 0.4, 9, 1.6, { bg: '#2f5d8a', fg: '#ffffff', border: '#ffffff' });
  box(p, 8, 0.1, 10, 0xcfcac0, gx, 0.06, gz + 5, { r: 0.02, cast: false });   // driveway
  // Emma's front yard: a little table for the homework robot
  S.emmaTable = K.table(p, EMMA_H[0] + 4.5, EMMA_H[1] + 6.5, { W: 5, D: 3.4, H: 3.0, color: 0xffffff });
  S.emmaChair = new THREE.Group(); S.emmaChair.position.set(EMMA_H[0] - 1.0, 0, EMMA_H[1] + 6.8); p.add(S.emmaChair);
  box(S.emmaChair, 3.2, 0.5, 2.6, 0x58c4f0, 0, 1.3, 0, { r: 0.2 }); box(S.emmaChair, 3.2, 2.4, 0.5, 0x58c4f0, 0, 2.6, -1.1, { r: 0.2 });
  const umb = new THREE.Mesh(new THREE.ConeGeometry(4.5, 1.6, 10, 1, true), mat(0xff8fb0, { side: THREE.DoubleSide })); umb.position.set(EMMA_H[0] - 6.5, 9.2, EMMA_H[1] + 5.8); p.add(umb);
  box(p, 0.2, 9, 0.2, 0xffffff, EMMA_H[0] - 6.5, 4.5, EMMA_H[1] + 5.8, { r: 0.04 });
  const lem = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.3, 1.1, 14), mat(0xffe066, { roughness: 0.2 })); lem.position.set(EMMA_H[0] + 0.4, 1.9, EMMA_H[1] + 7.6); p.add(lem); S.lemonade = lem;
  S.paper = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.0), new THREE.MeshStandardMaterial({ map: homeworkTex(false) })); S.paper.rotation.x = -Math.PI / 2; S.paper.position.set(EMMA_H[0] + 4.5, S.emmaTable.userData.top + 0.03, EMMA_H[1] + 6.9); p.add(S.paper);
  // the mayor's mansion
  const mz = MANSION;
  const big = K.cottage(p, { x: mz[0], z: mz[1], siding: 0xffffff, roof: 0x2b3a67, door: 0xf2b632, shutter: 0x2b3a67, seed: 9, W: 30, D: 18, H: 18 });
  void big;
  for (const sx of [-12, -4, 4, 12]) box(p, 1.2, 17, 1.2, 0xffffff, mz[0] + sx, 8.5, mz[1] + 2.4, { r: 0.2 });
  box(p, 30, 1.2, 4, 0xffffff, mz[0], 17.4, mz[1] + 2.0, { r: 0.1 });
  K.signBoard(p, 'B', mz[0], 21.2, mz[1] + 0.6, 2.6, 2.6, { bg: '#f2b632', fg: '#ffffff' });
  // trees, lamps, mailboxes, cars
  for (const x of [-114, -82, -50, -18, 46, 116]) K.leafyTree(p, x, -27, 0.95, 100 + x, x === -50 ? 'blossom' : 'round');
  for (const x of [-96, -64, -32, 0, 32, 64]) K.leafyTree(p, x, 27, 0.9, 200 + x, x === -32 ? 'blossom' : 'round');
  for (let x = -144; x <= 150; x += 32) { if (Math.abs(x) > 6) K.lampPost(p, x, -10.8, 0); K.lampPost(p, x + 16, 10.8, Math.PI); }
  K.mailbox(p, -6, -13.6, 0, 0x8a8a8a);
  K.hydrant(p, 30, -11); K.hydrant(p, -70, 11);
  K.car(p, -60, 3.8, Math.PI / 2, 0xe0453a); K.car(p, 140, -3.8, -Math.PI / 2, 0x3ecf8e); K.car(p, -120, -3.8, -Math.PI / 2, 0xffd34d);
  K.flowerBed(p, -6.5, -14.2, 5, 1.4); K.flowerBed(p, 6.5, -14.2, 5, 1.4);
  // my bike (fine) and my bike (flat)
  S.bike = bike(0x2f8fd6); S.bike.position.set(BIKE[0], 0.05, BIKE[1]); S.bike.rotation.y = 0.15; p.add(S.bike);
  S.bikeFlat = bike(0x2f8fd6); S.bikeFlat.position.set(BIKE[0], 0.08, BIKE[1]); S.bikeFlat.rotation.set(-Math.PI / 2, 0, 0.15); S.bikeFlat.scale.set(1.15, 1.1, 0.12); p.add(S.bikeFlat);
  // chalk on the sidewalk: JUNKBOT with an arrow
  const ch = new THREE.Mesh(new THREE.PlaneGeometry(6, 2), new THREE.MeshStandardMaterial({ transparent: true, map: canvasTex(768, 256, (g) => {
    g.clearRect(0, 0, 768, 256); g.fillStyle = 'rgba(255,255,255,0.9)'; g.strokeStyle = 'rgba(255,120,170,0.95)'; g.lineWidth = 10;
    g.font = '900 150px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('JUNKBOT', 330, 128);
    g.beginPath(); g.moveTo(640, 128); g.lineTo(740, 128); g.moveTo(700, 90); g.lineTo(740, 128); g.lineTo(700, 166); g.stroke();
  }) }));
  ch.rotation.x = -Math.PI / 2; ch.position.set(-11.4, 0.52, -9.4); p.add(ch); S.chalk = ch;
}

// ---------- the race track in the park ----------
function stadiumShape(L, R, hole = false) {
  const s = hole ? new THREE.Path() : new THREE.Shape();
  s.moveTo(-L, -R); s.lineTo(L, -R); s.absarc(L, 0, R, -Math.PI / 2, Math.PI / 2, false); s.lineTo(-L, R); s.absarc(-L, 0, R, Math.PI / 2, Math.PI * 1.5, false);
  return s;
}
function raceTrack(p, S) {
  const [rx, rz] = RACE;
  const g = new THREE.Group(); g.position.set(rx, 0, rz); p.add(g);
  const ring = (L, r0, r1, color, y) => { const sh = stadiumShape(L, r1); sh.holes.push(stadiumShape(L, r0, true)); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh, 48), mat(color, { roughness: 0.9 })); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; g.add(m); return m; };
  ring(34, 14, 26, 0xc8553d, 0.05);
  for (const r of [14.1, 17, 20, 23, 25.9]) ring(34, r - 0.14, r + 0.14, 0xffffff, 0.07);
  // the finish line + arch on the front straight (z = +20)
  const fin = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 12), new THREE.MeshStandardMaterial({ map: canvasTex(64, 512, (c) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 2; x++) { c.fillStyle = (x + y) % 2 ? '#111' : '#fff'; c.fillRect(x * 32, y * 32, 32, 32); } }) }));
  fin.rotation.x = -Math.PI / 2; fin.position.set(0, 0.08, 20); g.add(fin);
  for (const z of [13.2, 26.8]) box(g, 0.8, 10, 0.8, 0xffffff, 0, 5, z, { r: 0.1 });
  K.signBoard(g, 'FINISH', 0, 10.4, 20, 15, 2.6, { bg: '#111111', fg: '#ffffff', border: '#ffd34d' }).rotation.y = Math.PI / 2;
  // bleachers along the outside of the front straight, facing the track (-z)
  S.raceSeats = [];
  for (let k = 0; k < 4; k++) box(g, 64, 1.2 + k * 1.3, 2.6, k % 2 ? 0x2f8fd6 : 0x58c4f0, 0, (1.2 + k * 1.3) / 2, 30 + k * 2.6, { r: 0.05 });
  for (let k = 0; k < 4; k++) for (let x = -30; x <= 30; x += 2.8) S.raceSeats.push({ x: rx + x + (k % 2) * 1.2, z: rz + 30 + k * 2.6, y: 1.2 + k * 1.3, ry: Math.PI });
  // flags and a start gantry
  for (let x = -30; x <= 30; x += 10) { box(g, 0.2, 7, 0.2, 0xdddddd, x, 3.5, 13.4, { r: 0.04 }); const f = box(g, 2.2, 1.3, 0.05, [0xe0453a, 0xffd34d, 0x3ecf8e, 0x2f8fd6][(x / 10 + 3) % 4], x + 1.1, 6.3, 13.4, { r: 0.02 }); void f; }
  K.signBoard(g, 'ROBOT RACE', -18, 9.5, 39.6, 16, 3, { bg: '#ffd34d', fg: '#c0303a', border: '#ffffff' }).rotation.y = Math.PI;
  S.raceSweeper = null;
}
// a point on the race line (lane radius r around the stadium), s = distance along it from the finish line, going -x on the front straight
export function racePos(s, r = 20) {
  const L = 34, per = 4 * L + 2 * Math.PI * r;
  s = ((s % per) + per) % per;
  const [rx, rz] = RACE;
  if (s < L) return [rx - s, rz + r, -Math.PI / 2];
  s -= L;
  if (s < Math.PI * r) { const a = Math.PI / 2 + s / r; return [rx - L + Math.cos(a) * r, rz + Math.sin(a) * r, -Math.PI / 2 - s / r]; }
  s -= Math.PI * r;
  if (s < 2 * L) return [rx - L + s, rz - r, Math.PI / 2];
  s -= 2 * L;
  if (s < Math.PI * r) { const a = -Math.PI / 2 + s / r; return [rx + L + Math.cos(a) * r, rz + Math.sin(a) * r, Math.PI / 2 - s / r]; }
  s -= Math.PI * r;
  return [rx + L - s, rz + r, -Math.PI / 2];
}

// ---------- the junkyard ----------
function junkyard(p, S) {
  const [jx, jz] = JUNK;
  const g = new THREE.Group(); g.position.set(jx, 0, jz); p.add(g);
  const dirt = new THREE.Mesh(new THREE.CircleGeometry(52, 60), new THREE.MeshStandardMaterial({ color: 0xb39a74, map: K.tileTex(16), roughness: 1 }));
  dirt.rotation.x = -Math.PI / 2; dirt.position.y = 0.04; dirt.receiveShadow = true; g.add(dirt);
  // chain-link fence with a gate towards town (-z)
  const fm = new THREE.MeshStandardMaterial({ map: chainTex(), transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.5, metalness: 0.4 });
  const N = 40;
  for (let k = 0; k < N; k++) {
    const a0 = k / N * Math.PI * 2, a1 = (k + 1) / N * Math.PI * 2, am = (a0 + a1) / 2;
    if (Math.sin(am) < -0.985) continue;   // the gate gap towards town
    const x0 = Math.cos(a0) * 50, z0 = Math.sin(a0) * 50, x1 = Math.cos(a1) * 50, z1 = Math.sin(a1) * 50;
    box(g, 0.3, 7, 0.3, 0x9a9a9a, x0, 3.5, z0, { r: 0.05 });
    const L = Math.hypot(x1 - x0, z1 - z0);
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(L, 6.6), fm.clone()); pl.material.map = fm.map.clone(); pl.material.map.needsUpdate = true; pl.material.map.repeat.set(L / 2, 3.3);
    pl.position.set((x0 + x1) / 2, 3.4, (z0 + z1) / 2); pl.rotation.y = -Math.atan2(z1 - z0, x1 - x0); g.add(pl);
  }
  K.signBoard(g, 'JUNKYARD', 0, 9.2, -50.5, 12, 2.6, { bg: '#5a4a3a', fg: '#ffd34d', border: '#ffd34d' });
  for (const sx of [-6.5, 6.5]) box(g, 0.5, 10, 0.5, 0x7a7a7a, sx, 5, -50, { r: 0.05 });
  // scrap mounds (instanced boxes)
  const r = rng(5);
  const mounds = [[-26, -14, 9], [-18, 18, 11], [22, 20, 12], [28, -16, 8], [-4, 34, 10], [36, 4, 7], [-34, 6, 8]];
  const cols = [0x8a4a2a, 0x7a7f88, 0x4a8a8a, 0xc8a040, 0xdddddd, 0xa03030, 0x5a6a3a, 0x3a5a8a];
  let n = 0; for (const [, , h] of mounds) n += Math.floor(h * h * 1.4);
  const im = new THREE.InstancedMesh(rbox(1, 1, 1, 0.08), mat(0xffffff, { roughness: 0.7, metalness: 0.2 }), n);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(), col = new THREE.Color();
  let i = 0;
  for (const [mx, mz, h] of mounds) {
    const cnt = Math.floor(h * h * 1.4);
    for (let k = 0; k < cnt; k++) {
      const rr = Math.sqrt(r()) * h * 1.25, a = r() * Math.PI * 2;
      const y = Math.max(0.4, (1 - rr / (h * 1.25)) * h * 0.9 + r() * 0.6);
      M.compose(v.set(mx + Math.cos(a) * rr, y, mz + Math.sin(a) * rr), q.setFromEuler(e.set(r() * 3, r() * 3, r() * 3)), sc.set(0.8 + r() * 2.2, 0.5 + r() * 1.4, 0.8 + r() * 1.8));
      im.setMatrixAt(i, M); im.setColorAt(i, col.setHex(cols[Math.floor(r() * cols.length)])); i++;
    }
  }
  im.castShadow = im.receiveShadow = true; g.add(im);
  // tyre stacks
  const tyre = mat(0x222222, { roughness: 0.85 });
  for (const [tx, tz, k] of [[-12, -30, 5], [-9, -31, 3], [14, -28, 4], [-40, -18, 6], [40, 26, 4], [10, 40, 3]]) for (let j = 0; j < k; j++) { const t = new THREE.Mesh(geo('tyre', () => new THREE.TorusGeometry(1.2, 0.5, 10, 20)), tyre); t.rotation.x = Math.PI / 2; t.position.set(tx + (j % 2) * 0.2, 0.5 + j * 0.95, tz); t.castShadow = true; g.add(t); }
  // old cars, a fridge, washing machines
  K.car(g, -30, 30, 0.6, 0x8a6a4a); K.car(g, 34, -30, 2.2, 0x6a7a8a); K.car(g, -38, -30, -0.9, 0x9a4a3a);
  for (const [fx, fz, ry, c] of [[16, -6, 0.4, 0xf2f2f2], [-14, 6, -0.3, 0xe8e0c8], [6, 14, 2.6, 0xdde6ee]]) {
    const w = new THREE.Group(); w.position.set(fx, 0, fz); w.rotation.y = ry; g.add(w);
    box(w, 2.6, 3.2, 2.6, c, 0, 1.6, 0, { r: 0.15 });
    const d = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.2, 20), mat(0x5a7a9a, { roughness: 0.2, metalness: 0.3 })); d.rotation.x = Math.PI / 2; d.position.set(0, 1.4, 1.32); w.add(d);
  }
  const fr = box(g, 3, 7, 2.6, 0xdde6ee, -20, 2.6, -2, { r: 0.2 }); fr.rotation.z = 0.35;
  // a crane with a magnet
  const cr = new THREE.Group(); cr.position.set(30, 0, 38); g.add(cr);
  box(cr, 6, 3, 8, 0xf2b632, 0, 2.4, 0, { r: 0.3 }); box(cr, 3, 3, 3, 0x2f5d8a, 0, 5.4, -1.5, { r: 0.2 });
  const arm = box(cr, 1.4, 30, 1.4, 0xf2b632, 0, 16, 4, { r: 0.1 }); arm.rotation.x = 0.45;
  box(cr, 0.12, 10, 0.12, 0x333333, 0, 22, 16.5, { r: 0.02 });
  const mag = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 0.8, 24), mat(0x333333, { metalness: 0.6 })); mag.position.set(0, 16.8, 16.5); cr.add(mag);
  // Bolt's spot: a clearing near the middle, an old street lamp
  K.lampPost(g, 6, -2, Math.PI);
}

// ---------- the championship arena ----------
function arena(p, S) {
  const [ax, az] = ARENA;
  const g = new THREE.Group(); g.position.set(ax, 0, az); p.add(g);
  const sand = new THREE.Mesh(new THREE.CircleGeometry(40, 72), new THREE.MeshStandardMaterial({ color: 0xead6a2, map: K.tileTex(20), roughness: 1 }));
  sand.rotation.x = -Math.PI / 2; sand.position.y = 0.05; sand.receiveShadow = true; g.add(sand);
  const centre = new THREE.Mesh(new THREE.RingGeometry(9.5, 10.2, 60), mat(0xffffff)); centre.rotation.x = -Math.PI / 2; centre.position.y = 0.07; g.add(centre);
  // low wall, red and white
  const WN = 56;
  for (let k = 0; k < WN; k++) { const a = k / WN * Math.PI * 2; const b = box(g, 4.6, 2.4, 0.8, k % 2 ? 0xffffff : 0xd9303d, Math.cos(a) * 40.5, 1.2, Math.sin(a) * 40.5, { r: 0.05 }); b.rotation.y = -a + Math.PI / 2; }
  // bleachers on the near (+z) half and the sides: 5 steps
  S.arenaSeats = [];
  const A0 = -Math.PI / 2 + 0.62, A1 = Math.PI * 1.5 - 0.62;
  const gap = (a) => { const b = Math.atan2(Math.sin(a), Math.cos(a)); return b > -0.86 && b < -0.22; };
  for (let s = 0; s < 5; s++) {
    const rad = 43 + s * 2.8, top = 1.4 + s * 1.5, n = Math.floor((A1 - A0) * rad / 2.4);
    for (let k = 0; k < n; k++) {
      const a = A0 + (k + 0.5) / n * (A1 - A0);
      if (gap(a)) continue;
      const b = box(g, 2.6, top, 2.9, s % 2 ? 0x58c4f0 : 0x2f8fd6, Math.cos(a) * rad, top / 2, Math.sin(a) * rad, { r: 0.03, cast: false }); b.rotation.y = -a + Math.PI / 2;
    }
    const pn = Math.floor((A1 - A0) * rad / 2.7);
    for (let k = 0; k < pn; k++) { const a = A0 + (k + 0.5 + (s % 2) * 0.5) / pn * (A1 - A0); if (a > A1 || gap(a)) continue; S.arenaSeats.push({ x: ax + Math.cos(a) * rad, z: az + Math.sin(a) * rad, y: top }); }
  }
  // the stage at the back with the banner, a winner's podium
  const st = (S.stage = new THREE.Group()); st.position.set(ax, 0, STAGE_Z); p.add(st);
  const wood = new THREE.MeshStandardMaterial({ map: K.woodTex(), roughness: 0.75 });
  S.stageParts = [];
  for (const [w, x] of [[10, -10], [10, 0], [10, 10]]) { const m = box(st, w, 2.6, 12, 0xffffff, x, 1.3, 0, { r: 0.05, material: wood }); S.stageParts.push({ m, x }); }
  box(st, 30, 16, 0.8, 0x2b3a67, 0, 10.6, -6, { r: 0.05 });
  for (let k = 0; k < 13; k++) box(st, 1.0, 15.6, 0.3, 0x3a4a80, -14.4 + k * 2.4, 10.6, -5.5, { r: 0.05 });
  K.signBoard(st, ['ROBOT', 'CHAMPIONSHIP'], 0, 14.2, -5.2, 22, 6.4, { bg: '#ffd34d', fg: '#c0303a', border: '#ffffff' });
  for (const sx of [-1, 1]) box(st, 1.2, 22, 1.2, 0xf2f2f2, sx * 15, 11, -5.4, { r: 0.1 });
  S.podium = new THREE.Group(); S.podium.position.set(ax, 0, ARENA[1] - 4); p.add(S.podium);
  for (const [x, h, c, n] of [[0, 3.0, 0xf2c14e, '1'], [-4.2, 2.0, 0xc9ced6, '2'], [4.2, 1.4, 0xcd7f32, '3']]) {
    box(S.podium, 4.2, h, 3.6, 0xffffff, x, h / 2, 0, { r: 0.08 });
    K.signBoard(S.podium, n, x, h / 2, 1.82, 1.6, 1.6, { bg: '#' + new THREE.Color(c).getHexString(), fg: '#ffffff' });
  }
  S.trophy = trophy(); S.trophy.position.set(ax + 1.8, 3.0, ARENA[1] - 4); p.add(S.trophy);
  // the cotton candy stand (it gets smashed)
  S.candy = K.booth(p, CANDY[0], CANDY[1], 0.5, { color: 0xff8fc8, sign: 'COTTON CANDY', signBg: '#e0408a', signFg: '#ffffff' });
  S.candyFluff = new THREE.Group(); S.candy.add(S.candyFluff);
  for (let k = 0; k < 7; k++) { const f = new THREE.Mesh(geo('fluff', () => new THREE.SphereGeometry(0.8, 12, 10)), mat([0xff9ad5, 0x9ad8ff, 0xffffff][k % 3], { roughness: 1 })); f.position.set(-3 + k, 4.4, 1.6); f.scale.set(1, 1.2, 1); S.candyFluff.add(f); box(S.candyFluff, 0.08, 1.2, 0.08, 0xffffff, -3 + k, 3.4, 1.6, { r: 0.02 }); }
  // banners round the wall
  for (const [a, txt, bg] of [[0.6, 'GO BOTS!', '#3ecf8e'], [1.57, 'BEEP BOOP', '#2f8fd6'], [2.55, 'ROBOTS RULE', '#ff6f91']]) {
    const b = K.signBoard(g, txt, Math.cos(a) * 39.9, 1.5, Math.sin(a) * 39.9, 8, 1.6, { bg, fg: '#ffffff' }); b.rotation.y = -a - Math.PI / 2;
  }
  // a big gate on the right for the giant robot
  for (const dz of [-9, 9]) box(p, 2.4, 30, 2.4, 0x3a3f4a, ax + 41 + 2, 15, az - 26 + dz, { r: 0.2 });
  box(p, 2.4, 3, 21, 0x3a3f4a, ax + 43, 30, az - 26, { r: 0.2 });
  K.signBoard(p, 'ROBOT GATE', ax + 41.6, 27, az - 26, 12, 2.2, { bg: '#d9303d', fg: '#ffffff' }).rotation.y = -Math.PI / 2;
  // string lights / flags
  for (let k = 0; k < 12; k++) { const a = A0 + k / 11 * (A1 - A0); if (!gap(a)) K.lampPost(g, Math.cos(a) * 60, Math.sin(a) * 60); }
}

// ---------- the town ----------
export function makeTown() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {}, bots: {} };
  Object.assign(S, K.daylight(scene, { shadow: 70 }));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ map: K.grassTex(), roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  K.mountains(scene, { r0: 1000, r1: 1250, n: 30 });
  street(scene, S);
  raceTrack(scene, S);
  junkyard(scene, S);
  arena(scene, S);
  // a footpath from the street to the junkyard gate
  box(scene, 6, 0.1, 100, 0xcbb894, JUNK[0], 0.05, 72, { r: 0.02, cast: false });
  // forest everywhere else
  const fr = rng(31), spots = [];
  while (spots.length < 420) {
    const x = (fr() - 0.5) * 900, z = (fr() - 0.5) * 900;
    if (Math.abs(z) < 50 && x > -180 && x < 170) continue;
    if (Math.hypot(x - RACE[0], z - RACE[1]) < 85) continue;
    if (Math.hypot(x - JUNK[0], z - JUNK[1]) < 70) continue;
    if (Math.abs(x - JUNK[0]) < 12 && z > 0 && z < 110) continue;
    if (Math.hypot(x - ARENA[0], z - ARENA[1]) < 92) continue;
    spots.push([x, z, 0.9 + fr() * 0.7]);
  }
  K.forest(scene, spots, { seed: 12 });
  for (let k = 0; k < 40; k++) { const a = fr() * Math.PI * 2, d = 480 + fr() * 300; K.pine(scene, Math.cos(a) * d, Math.sin(a) * d, 2 + fr() * 1.5); }

  // ---------- characters + robots ----------
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  const bot = (k, b) => { b.root.visible = false; scene.add(b.root); S.chars[k] = b; S.bots[k] = b; return b; };
  S.me = mk('me', ME); S.grandpa = mk('grandpa', GRANDPA); S.brad = mk('brad', BRAD); S.jake = mk('jake', JAKE); S.emma = mk('emma', EMMA); S.mayor = mk('mayor', MAYOR);
  S.kids = KIDS.map((l, i) => mk('k' + i, l));
  S.bolt = bot('bolt', new Bolt({ scale: 1.0 }));
  S.jakeBot = bot('jakeBot', new SkyBot({ scale: 1.0 }));
  S.emmaBot = bot('emmaBot', new DeskBot({ scale: 1.0 }));
  S.titan = bot('titan', new Titan({ scale: 1.0 }));
  S.racers = [bot('r0', new SkyBot({ shell: 0xffffff, accent: 0xe0453a })), bot('r1', new DeskBot({ shell: 0x3ecf8e, accent: 0xffd34d })), bot('r2', new SkyBot({ shell: 0x2a2a35, accent: 0xffd34d })), bot('r3', new DeskBot({ shell: 0xf28c28, accent: 0xffffff })), bot('r4', new SkyBot({ shell: 0xf6f8fb, accent: 0x8e44ad }))];
  S.kidBolts = [0xff9ad5, 0xffd34d, 0xb68cf0].map((c, i) => bot('kbolt' + i, new Bolt({ body: c, scale: 0.78 })));
  S.kidBots = [bot('kb0', new SkyBot({ shell: 0xffffff, accent: 0x3ecf8e, scale: 0.8 })), bot('kb1', new DeskBot({ shell: 0xffd34d, accent: 0x2f8fd6, scale: 0.8 }))];
  // props in hands / around
  S.backpack = holdIn(S.me, backpack(), 'R', [0, -2.2, 0.6], [0, 0, 0]);
  S.remote = holdIn(S.brad, remote(), 'R', [0, -2.15, 0.35], [-1.3, 0, 0]);
  S.gift = giftBox(); scene.add(S.gift);
  S.balloon10 = bigBalloon10(); scene.add(S.balloon10);
  S.toasts = Array.from({ length: 6 }, () => { const t = toastSlice(null, 1.0); t.visible = false; scene.add(t); return t; });
  S.toastMe = holdIn(S.me, toastSlice(null, 0.7), 'R', [0, -2.15, 0.5], [0.2, 0, 0]);
  S.medal = new THREE.Group(); { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.08, 20), mat(0xf2c14e, { metalness: 0.7, roughness: 0.25 })); d.rotation.x = Math.PI / 2; S.medal.add(d); const rib = box(S.medal, 0.24, 0.5, 0.04, 0xd9303d, 0, 0.42, -0.02, { r: 0.02 }); void rib; }
  S.bolt.shell.add(S.medal); S.medal.position.set(-0.3, 1.5, 0.93);
  // crowds
  S.crowdArena = new Crowd(scene, S.arenaSeats, { seed: 4, faces: ['happy', 'smile', 'starry', 'shock', 'scared', 'laugh', 'gasp'], look: [ARENA[0], ARENA[1] - 8] });
  S.crowdRace = new Crowd(scene, S.raceSeats, { seed: 8, faces: ['happy', 'smile', 'neutral', 'laugh'], look: [RACE[0], RACE[1] + 18] });
  S.crowds = [S.crowdArena, S.crowdRace];

  // ---------- effects ----------
  S.burst = K.sparkle(scene); S.burst2 = K.sparkle(scene, 0xffd9a0); S.heart = K.sparkle(scene, 0xff7aa8); S.redFlash = K.sparkle(scene, 0xff3030);
  const puffs = (n, color) => Array.from({ length: n }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: K.puffTex(), color, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; scene.add(s); return s; });
  S.dust = puffs(16, 0xd8c8a8); S.pink = puffs(16, 0xff9ad5); S.smoke = puffs(10, 0xffffff);
  // a puff burst: centre c, time t since it started (s), radius growth, rising
  S.puffAt = (arr, c, t, { size = 3, spread = 6, rise = 2, dur = 1.6, seed = 1, flat = false } = {}) => {
    const r = rng(seed);
    arr.forEach((s) => {
      const a = r() * Math.PI * 2, sp = (0.4 + r() * 0.8) * spread, up = r() * rise, k = clamp(t / dur);
      s.visible = t >= 0 && t < dur;
      if (!s.visible) return;
      const e = 1 - Math.pow(1 - k, 2);
      s.position.set(c[0] + Math.cos(a) * sp * e, c[1] + (flat ? 0.3 : 0) + up * e + (flat ? 0 : r() * 1.5 * e), c[2] + Math.sin(a) * sp * e);
      const z = size * (0.6 + r() * 0.8) * (0.6 + e * 0.9); s.scale.set(z, z, 1);
      s.material.opacity = (1 - k) * 0.9;
    });
  };
  // debris: chunks of wood / metal thrown from a point
  const NDB = 30;
  S.debris = new THREE.InstancedMesh(rbox(1, 1, 1, 0.05), new THREE.MeshStandardMaterial({ roughness: 0.7 }), NDB); S.debris.frustumCulled = false; S.debris.visible = false; scene.add(S.debris);
  { const c = new THREE.Color(); for (let k = 0; k < NDB; k++) S.debris.setColorAt(k, c.setHex([0xb08060, 0xc89a68, 0xff8fc8, 0xffffff, 0x2b3a67][k % 5])); }
  const db = rng(44), dbase = Array.from({ length: NDB }, () => [db() - 0.5, 0.6 + db(), db() - 0.5, db(), 0.5 + db() * 1.6]);
  S.setDebris = (c, t, { v = 14, seed = 0 } = {}) => {
    S.debris.visible = t >= 0 && t < 3;
    if (!S.debris.visible) return;
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), sc = new THREE.Vector3();
    dbase.forEach(([dx, dy, dz, rr, s], i) => {
      const vx = dx * v, vy = dy * v * 0.9, vz = dz * v;
      const y = Math.max(0.3, c[1] + vy * t - 14 * t * t);
      p.set(c[0] + vx * t, y, c[2] + vz * t);
      M.compose(p, q.setFromEuler(e.set(t * 6 * rr + seed, t * 4, t * 5 * rr)), sc.set(s, s * 0.6, s * 1.4));
      S.debris.setMatrixAt(i, M);
    });
    S.debris.instanceMatrix.needsUpdate = true;
  };
  // confetti
  const NC = 260;
  S.confetti = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.5, 0.3), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.6 }), NC);
  S.confetti.frustumCulled = false; S.confetti.visible = false; scene.add(S.confetti);
  { const c = new THREE.Color(); const cc = [0xe0453a, 0xffd34d, 0x2f8fd6, 0x3ecf8e, 0xff6f91, 0xffffff, 0x8e44ad]; for (let k = 0; k < NC; k++) S.confetti.setColorAt(k, c.setHex(cc[k % cc.length])); }
  const cb = rng(66), cbase = Array.from({ length: NC }, () => [cb() - 0.5, cb(), cb() - 0.5, cb() * 6, cb() * 6]);
  S.setConfetti = (c, t, size = 30, h = 22) => {
    S.confetti.visible = t >= 0;
    if (t < 0) return;
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(1, 1, 1);
    cbase.forEach(([bx, by, bz, r1, r2], i) => {
      const y = c[1] + h - ((by * h + t * 3.5) % h);
      M.compose(v.set(c[0] + bx * size + Math.sin(t * 2 + r1) * 0.8, y, c[2] + bz * size), q.setFromEuler(e.set(t * 3 + r1, r2 + t * 2, Math.sin(t * 3 + r2))), sc);
      S.confetti.setMatrixAt(i, M);
    });
    S.confetti.instanceMatrix.needsUpdate = true;
  };
  // a red alarm light glow for the giant robot's eyes
  S.eyeGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xff2020, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); S.eyeGlow.visible = false; scene.add(S.eyeGlow);

  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  // light moods: 0 day, 1 golden evening
  S.setGolden = (k) => {
    S.sun.color.setHex(k ? 0xffc890 : 0xfff0d6); S.sun.intensity = k ? 2.5 : 3.0;
    S.hemi.color.setHex(k ? 0xffd8b8 : 0xdcefff); S.hemi.intensity = k ? 1.05 : 1.25;
    S.sky.material.uniforms.bottom.value.setHex(k ? 0xffc8a0 : 0xcfe8ff);
    S.sky.material.uniforms.top.value.setHex(k ? 0x6a7ad8 : 0x2f86e0);
    scene.fog.color.setHex(k ? 0xf6d2b8 : 0xcfe6fb);
  };
  S.reset = () => {
    S.setGolden(0);
    for (const cw of S.crowds) cw.visible = false;
    for (const b of [S.burst, S.burst2, S.heart, S.redFlash]) b([0, 0, 0], 1, 0);
    for (const arr of [S.dust, S.pink, S.smoke]) arr.forEach((s) => { s.visible = false; });
    S.setDebris([0, 0, 0], -1); S.setConfetti([0, 0, 0], -1); S.eyeGlow.visible = false;
    S.toasts.forEach((t) => { t.visible = false; });
    S.backpack.visible = false; S.remote.visible = false; S.toastMe.visible = false; S.medal.visible = false;
    S.gift.visible = false; S.balloon10.visible = false;
    S.bike.visible = true; S.bikeFlat.visible = false; S.chalk.visible = false;
    S.candy.visible = true; S.stageParts.forEach(({ m, x }) => { m.position.set(x, 1.3, 0); m.rotation.set(0, 0, 0); });
    S.trophy.visible = true; S.podium.visible = true;
    S.titan.setEyes(0);
  };
  S.reset();
  return S;
}

// ---------- interiors ----------
export const GARAGE_R = [0, 0], BEDROOM = [120, 0], KITCHEN = [240, 0];
const nightView = () => canvasTex(256, 220, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0d1a3a'); gr.addColorStop(1, '#2a3f73'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff8d8'; g.beginPath(); g.arc(190, 52, 22, 0, 6.3); g.fill();
  g.fillStyle = '#0d1a3a'; g.beginPath(); g.arc(180, 46, 20, 0, 6.3); g.fill();
  g.fillStyle = '#ffffff'; for (let k = 0; k < 40; k++) g.fillRect(Math.random() * w, Math.random() * 120, 2, 2);
  g.fillStyle = '#16264a'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, 160); g.quadraticCurveTo(80, 120, 140, 170); g.quadraticCurveTo(200, 140, 256, 165); g.lineTo(256, h); g.fill();
});
export function makeRooms() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {}, bots: {} };
  scene.background = new THREE.Color(0xf6efe2);
  S.hemi = new THREE.HemisphereLight(0xfff6ea, 0xb89a7a, 1.35); scene.add(S.hemi);
  S.sun = new THREE.DirectionalLight(0xfff0d6, 2.4); S.sun.castShadow = true; S.sun.shadow.mapSize.set(2048, 2048);
  Object.assign(S.sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 200 });
  S.sun.shadow.bias = -0.0004; S.sun.shadow.normalBias = 0.03;
  scene.add(S.sun); scene.add(S.sun.target);
  S.sunAt = (x, z) => { S.sun.position.set(x + 20, 50, z + 40); S.sun.target.position.set(x, 0, z); };
  S.fill = new THREE.PointLight(0xfff0dd, 30, 60, 1.2); scene.add(S.fill);
  S.lamp = new THREE.PointLight(0xffb868, 0, 40, 1.4); scene.add(S.lamp);
  S.moon = new THREE.DirectionalLight(0x8fb0ff, 0); scene.add(S.moon); scene.add(S.moon.target);
  S.light = (x, z) => { S.sunAt(x, z); S.fill.position.set(x, 12, z + 8); S.moon.position.set(x + 10, 30, z - 30); S.moon.target.position.set(x, 0, z); };
  const nightWins = [];

  // Grandpa's garage (inside)
  const [gx, gz] = GARAGE_R;
  K.room(scene, gx, gz, { W: 30, D: 22, H: 15, wall: 0x9fb0c0, floor: '#9a9a96', window: true });
  // pegboard with tools
  box(scene, 14, 6.4, 0.2, 0xc8a878, gx - 5, 8.6, gz - 10.6, { r: 0.03 });
  const tools = [[0xd9303d, 0.5, 2.4], [0x7a7f88, 0.3, 2.8], [0x2f5d8a, 0.4, 2.0], [0xf2b632, 0.6, 1.6], [0x7a7f88, 1.6, 0.3], [0x3ecf8e, 0.4, 2.2]];
  tools.forEach(([c, w, h], k) => box(scene, w, h, 0.2, c, gx - 10.5 + k * 2.1, 8.8, gz - 10.4, { r: 0.05 }));
  const bench = K.table(scene, gx - 5, gz - 8, { W: 14, D: 4.2, H: 3.6, color: 0x6b4630 });
  box(scene, 1.6, 1.0, 1.2, 0x5a6270, gx - 10, bench.userData.top + 0.5, gz - 8, { r: 0.1 });
  box(scene, 3.0, 1.4, 1.6, 0xd9303d, gx - 1, bench.userData.top + 0.7, gz - 8.2, { r: 0.1 });
  box(scene, 2.2, 1.5, 1.4, 0xd9dee4, gx - 5, bench.userData.top + 0.75, gz - 8, { r: 0.35, matOpts: { metalness: 0.5, roughness: 0.3 } });   // a spare toaster
  for (let k = 0; k < 6; k++) { const c = new THREE.Mesh(geo('can', () => new THREE.CylinderGeometry(0.6, 0.6, 1.3, 16)), mat([0xe0453a, 0x2f8fd6, 0xffd34d, 0x3ecf8e, 0xffffff, 0xff8fb0][k])); c.position.set(gx + 7 + (k % 3) * 1.5, 7.2 + Math.floor(k / 3) * 1.9, gz - 10.2); scene.add(c); }
  box(scene, 6, 0.3, 1.6, 0x6b4630, gx + 8.5, 6.4, gz - 10.2, { r: 0.04 }); box(scene, 6, 0.3, 1.6, 0x6b4630, gx + 8.5, 8.3, gz - 10.2, { r: 0.04 });
  const chest = new THREE.Group(); chest.position.set(gx + 11, 0, gz - 4); scene.add(chest);
  box(chest, 4, 6, 3, 0xd9303d, 0, 3.2, 0, { r: 0.12 }); for (let k = 0; k < 5; k++) box(chest, 3.6, 0.1, 0.1, 0x222222, 0, 1.4 + k * 1.1, 1.52, { r: 0.02 });
  for (const [x, z] of [[gx - 12, gz + 2], [gx - 12.4, gz + 4.2]]) for (let j = 0; j < 3; j++) { const t = new THREE.Mesh(geo('tyre2', () => new THREE.TorusGeometry(1.0, 0.42, 10, 20)), mat(0x222222)); t.rotation.x = Math.PI / 2; t.position.set(x, 0.42 + j * 0.85, z); scene.add(t); }
  for (const [x, z, s] of [[gx + 9, gz + 5, 2.2], [gx + 10.5, gz + 7, 1.6]]) box(scene, s * 1.4, s, s, 0xc8a070, x, s / 2, z, { r: 0.05 });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), mat(0xfff1c2, { emissive: 0xffc060, emissiveIntensity: 1.2 })); bulb.position.set(gx + 1, 12.2, gz - 1); scene.add(bulb);
  box(scene, 0.06, 2.6, 0.06, 0x333333, gx + 1, 13.7, gz - 1, { r: 0.01 });
  // the sheet over Bolt
  S.sheet = new THREE.Group(); scene.add(S.sheet);
  const sm = mat(0xf2ede0, { roughness: 1 });
  const sb = new THREE.Mesh(rbox(3.6, 5.2, 2.6, 0.8, 4), sm); sb.position.y = 2.6; sb.castShadow = true; S.sheet.add(sb);
  for (let k = 0; k < 8; k++) { const f = box(S.sheet, 0.6, 2.2, 0.3, 0xf2ede0, Math.cos(k / 8 * 6.28) * 1.7, 1.0, Math.sin(k / 8 * 6.28) * 1.2, { r: 0.12, matOpts: { roughness: 1 } }); f.rotation.y = -k / 8 * 6.28; }
  S.sparksPos = [gx + 2, 2.2, gz + 1];

  // my bedroom
  const [bx, bz] = BEDROOM;
  const broom = K.room(scene, bx, bz, { W: 30, D: 22, H: 15, wall: 0xa9d3ef, floor: 'wood' });
  void broom;
  { const nw = new THREE.Mesh(new THREE.PlaneGeometry(7, 6), new THREE.MeshBasicMaterial({ map: nightView(), toneMapped: false })); nw.position.set(bx + 30 * 0.22, 15 * 0.55, bz - 11 + 0.54); nw.visible = false; scene.add(nw); nightWins.push(nw); }
  const bed = new THREE.Group(); bed.position.set(bx - 8.5, 0, bz - 4); scene.add(bed);
  box(bed, 8, 1.8, 12, 0xffffff, 0, 1.6, 0, { r: 0.1 }); box(bed, 8.2, 1.2, 11, 0x2f8fd6, 0, 2.7, 0.6, { r: 0.3 });
  box(bed, 8.4, 5, 0.6, 0x6b4630, 0, 2.5, -6, { r: 0.1 }); box(bed, 3.4, 1, 2, 0xffffff, 0, 3.6, -4.4, { r: 0.4 });
  S.bedTop = 3.3; S.bedPos = [bx - 8.5, bz - 4];
  S.desk = K.table(scene, bx + 7.5, bz - 5.0, { W: 9, D: 4.4, H: 3.6, color: 0xffffff });
  K.chair(scene, bx + 7.5, bz - 9.0, 0, 0xe0453a);
  S.homework = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.5), new THREE.MeshStandardMaterial({ map: homeworkTex(false) })); S.homework.rotation.x = -Math.PI / 2; S.homework.position.set(bx + 7.5, S.desk.userData.top + 0.02, bz - 4.6); scene.add(S.homework);
  S.homeworkBurn = new THREE.MeshStandardMaterial({ map: homeworkTex(true) }); S.homeworkClean = S.homework.material;
  const dl = new THREE.Group(); dl.position.set(bx + 11.1, S.desk.userData.top, bz - 6.4); scene.add(dl);
  box(dl, 1.2, 0.2, 1.2, 0x333333, 0, 0.1, 0, { r: 0.05 }); box(dl, 0.15, 2.6, 0.15, 0x333333, 0, 1.4, 0, { r: 0.03 });
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.0, 16, 1, true), mat(0xffd34d, { side: THREE.DoubleSide, emissive: 0xffb040, emissiveIntensity: 0.5 })); shade.position.set(-0.4, 2.8, 0.2); dl.add(shade);
  S.deskLampPos = [bx + 10.7, S.desk.userData.top + 2.6, bz - 6.2];
  K.rug(scene, bx + 1, bz + 3, 12, 8, 0xffd34d);
  K.shelf(scene, bx - 2, 10, bz - 10.2, 7, 9, 5);
  // robot poster
  const poster = new THREE.Mesh(new THREE.PlaneGeometry(4, 5.2), new THREE.MeshStandardMaterial({ map: canvasTex(256, 332, (g) => {
    g.fillStyle = '#1d3a8a'; g.fillRect(0, 0, 256, 332); g.fillStyle = '#ffd34d'; g.font = '900 44px sans-serif'; g.textAlign = 'center'; g.fillText('ROBOTS', 128, 54);
    g.fillStyle = '#dfe6ee'; g.fillRect(78, 110, 100, 90); g.fillRect(98, 200, 60, 70); g.fillStyle = '#5ff2ff'; g.fillRect(96, 140, 22, 18); g.fillRect(138, 140, 22, 18);
    g.fillStyle = '#dfe6ee'; g.fillRect(52, 205, 40, 14); g.fillRect(164, 205, 40, 14); g.fillRect(124, 86, 8, 24);
  }) })); poster.position.set(bx - 3, 7.5, bz - 10.62); scene.add(poster);
  // Bolt's spot: a mat with his name
  const bm = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), new THREE.MeshStandardMaterial({ map: K.signTex("BOLT'S SPOT", { bg: '#ff8fb0', fg: '#ffffff', w: 256, h: 192 }) })); bm.rotation.x = -Math.PI / 2; bm.position.set(bx - 2.2, 0.06, bz - 7.0); scene.add(bm);
  S.boltSpot = [bx - 2.2, bz - 7.0];
  box(scene, 0.8, 1.1, 0.1, 0xffffff, bx + 1.6, 1.4, bz - 10.65, { r: 0.05 });
  S.sorryToast = toastSlice('SORRY\nKID', 1.0); S.sorryToast.position.set(bx - 2.2, 0.2, bz - 6.9); S.sorryToast.rotation.x = -Math.PI / 2 + 0.05; scene.add(S.sorryToast);

  // our kitchen
  const [kx, kz] = KITCHEN;
  K.room(scene, kx, kz, { W: 30, D: 22, H: 15, wall: 0xfff3d6 });
  { const nw = new THREE.Mesh(new THREE.PlaneGeometry(7, 6), new THREE.MeshBasicMaterial({ map: nightView(), toneMapped: false })); nw.position.set(kx + 30 * 0.22, 15 * 0.55, kz - 11 + 0.54); nw.visible = false; scene.add(nw); nightWins.push(nw); }
  box(scene, 16, 4.6, 4, 0xffffff, kx - 5, 2.3, kz - 9, { r: 0.08 }); box(scene, 16.2, 0.4, 4.2, 0x6b4630, kx - 5, 4.7, kz - 9, { r: 0.05 });
  for (let k = 0; k < 4; k++) { box(scene, 3.6, 4, 0.1, 0xe8eef4, kx - 11 + k * 4, 2.4, kz - 6.95, { r: 0.04 }); box(scene, 0.8, 0.2, 0.2, 0x9aa0aa, kx - 11 + k * 4, 3.6, kz - 6.85, { r: 0.05 }); }
  box(scene, 16, 4, 2.4, 0xffffff, kx - 5, 10.4, kz - 9.8, { r: 0.08 });
  box(scene, 5, 11, 4, 0xe8eef4, kx + 10, 5.5, kz - 9, { r: 0.2, matOpts: { roughness: 0.3 } }); box(scene, 0.3, 3, 0.3, 0x9aa0aa, kx + 8.2, 7.6, kz - 6.9, { r: 0.05 });
  const kt = K.table(scene, kx - 9, kz + 3.5, { W: 7, D: 4.6, H: 3.4, cloth: 0xa9d3ef }); void kt;
  K.chair(scene, kx - 9, kz - 0.4, 0, 0x9a6a43);
  S.kitchenToaster = null;

  // characters
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  const bot = (k, b) => { b.root.visible = false; scene.add(b.root); S.chars[k] = b; S.bots[k] = b; return b; };
  S.me = mk('me', ME); S.mePJ = mk('mePJ', ME_PJ); S.grandpa = mk('grandpa', GRANDPA);
  S.bolt = bot('bolt', new Bolt({ scale: 1.0 }));
  S.micro = bot('micro', new Microwave({ scale: 1.0 }));
  S.toasts = Array.from({ length: 4 }, () => { const t = toastSlice(null, 1.0); t.visible = false; scene.add(t); return t; });
  S.burst = K.sparkle(scene); S.heart = K.sparkle(scene, 0xff7aa8);
  S.sparks = Array.from({ length: 18 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xffc040, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.visible = false; scene.add(s); return s; });
  S.setSparks = (c, T, on = true) => {
    const r = rng(Math.floor(T * 12));
    S.sparks.forEach((s) => {
      s.visible = on; if (!on) return;
      const a = r() * Math.PI * 2, u = r(), d = u * 2.2;
      s.position.set(c[0] + Math.cos(a) * d, c[1] + Math.sin(u * 3) * 1.2 - u * u * 1.4, c[2] + Math.sin(a) * d * 0.6);
      const z = 0.15 + r() * 0.35; s.scale.set(z, z, 1);
    });
  };
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  S.setNight = (k) => {
    nightWins.forEach((w) => { w.visible = !!k; });
    S.hemi.color.setHex(k ? 0x5a6a9a : 0xfff6ea); S.hemi.groundColor.setHex(k ? 0x2a2a3a : 0xb89a7a); S.hemi.intensity = k ? 0.55 : 1.35;
    S.sun.intensity = k ? 0.15 : 2.4; S.fill.intensity = k ? 4 : 30; S.fill.color.setHex(k ? 0x8fa8ff : 0xfff0dd);
    S.moon.intensity = k ? 1.1 : 0;
    scene.background.setHex(k ? 0x1a2238 : 0xf6efe2);
  };
  S.reset = () => {
    S.setNight(false); S.lamp.intensity = 0;
    S.burst([0, 0, 0], 1, 0); S.heart([0, 0, 0], 1, 0); S.setSparks([0, 0, 0], 0, false);
    S.toasts.forEach((t) => { t.visible = false; });
    S.sheet.visible = false; S.sorryToast.visible = false;
    S.homework.material = S.homeworkClean;
  };
  S.reset();
  return S;
}
