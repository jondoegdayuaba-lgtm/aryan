// Sets for "In This Town - One Word" (Part 15).
// 'town': one sunny town — our street (houses, our porch, the school), the town-hall square (speech, betting board)
// and the summer fair (stage, giant cake, booths, ferris wheel), ringed by forest and mountains.
// 'rooms': Mr. Henderson's dining room, Mia's bedroom, the classroom, our kitchen.
import * as THREE from 'three';
import { box, mat, rbox, geo, canvasTex, rng, clamp, glowSprite } from '/src/lib.js';
import { Character } from '/src/char.js';
import { Pet, Hamster, Goldfish } from '/src/animals.js';
import { Crowd, rows, blob } from '/src/crowd.js';
import * as K from '/src/kit.js';

// ---------- looks ----------
export const ME = { roblox: true, skin: 0xf3c9a2, hair: 0x4a2a17, hairStyle: 'messy', shirt: 0xffffff, jacket: 0x2f8fd6, jacketStripe: 0xffffff,
  pants: 0x2f4f86, jeans: true, sneakers: 0xf4f4f4, sole: 0xffffff };
export const GRANDMA = { roblox: true, skin: 0xf3d0b0, hair: 0xdedede, hairStyle: 'bun', glasses: true, shirt: 0xb06fb0, jacket: 0xf6b8cc, buttons: 0xffffff,
  pants: 0x6b5a8a, slippers: 0xff8fb8, scale: 0.94 };
export const MAYOR = { roblox: true, skin: 0xf0c8a0, hair: 0x9a9a9a, hairStyle: 'short', mustache: 0x8a8a8a, shirt: 0xffffff, jacket: 0x2b3a67, tie: 0xd9303d,
  sash: 0xe0b030, pants: 0x2b3a67, shoes: 0x1a1a1e, sole: 0x1a1a1e, belly: true, hat: 'tophat', scale: 1.1 };
export const HENDERSON = { roblox: true, skin: 0xe8b48a, hair: 0x5a4a3a, hairStyle: 'buzz', mustache: 0x4a3a2a, shirt: 0x7fb8e8, pants: 0x4a4a55,
  shoes: 0x3a2a1e, sole: 0x2a1a10, belly: true, tee: true, scale: 1.12 };
export const MIA = { roblox: true, tee: true, skin: 0xf6d2b0, hair: 0x5a3018, hairStyle: 'pigtails', hat: 'bow', hatColor: 0xff5c8a, shirt: 0xff8fb0,
  print: { text: '♥', size: 150, color: '#ffffff', y: 230 }, pants: 0x6fa8dc, jeans: true, sneakers: 0xff5c8a, scale: 0.86 };
export const TEACHER = { roblox: true, skin: 0xe3b48b, hair: 0x2d2119, hairStyle: 'bun', glasses: true, shirt: 0xffffff, jacket: 0x2a9d8f, pants: 0x34405e,
  shoes: 0x3a2a1e, sole: 0x2a1a10 };
export const REPORTER = { roblox: true, skin: 0xc68e62, hair: 0x15110e, hairStyle: 'bob', shirt: 0xffffff, jacket: 0xd9303d, pants: 0x23262e,
  shoes: 0x1a1a1e, sole: 0x1a1a1e };
export const CAMERAMAN = { roblox: true, tee: true, skin: 0xf0c8a0, hair: 0x6b3a1e, hairStyle: 'short', hat: 'cap', hatColor: 0x23262e, shirt: 0x5a6270,
  print: { text: 'NEWS 7', size: 90, color: '#ffffff', y: 210 }, pants: 0x34405e, jeans: true, sneakers: 0x23262e, beard: 0x6b3a1e };
export const LIBRARIAN = { roblox: true, skin: 0xf6d2b0, hair: 0xc8c8c8, hairStyle: 'bob', glasses: true, shirt: 0xf2e3c0, jacket: 0x5e8a4a, buttons: 0xf2c14e,
  pants: 0x5a4a3a, shoes: 0x3a2a1e, sole: 0x2a1a10, scale: 0.95 };
const KIDS = [
  { roblox: true, tee: true, skin: 0xe8b48a, hair: 0x1c1712, hairStyle: 'spiky', shirt: 0xe0453a, pants: 0x2b3a67, jeans: true, sneakers: 0xffffff, scale: 0.84 },
  { roblox: true, tee: true, skin: 0xf6d2b0, hair: 0xf2c75c, hairStyle: 'ponytail', shirt: 0xb68cf0, pants: 0x2a2a35, sneakers: 0xb68cf0, scale: 0.82 },
  { roblox: true, tee: true, skin: 0x9c6a45, hair: 0x1f1a18, hairStyle: 'afro', shirt: 0x3ecf8e, pants: 0x2f3550, sneakers: 0xffffff, scale: 0.85 },
  { roblox: true, skin: 0xf0c8a0, hair: 0xd8692a, hairStyle: 'short', hat: 'beanie', hatColor: 0xffd34d, shirt: 0xffffff, jacket: 0xf28c28, pants: 0x34405e, jeans: true, sneakers: 0xf28c28, scale: 0.84 },
  { roblox: true, tee: true, skin: 0x7a4f33, hair: 0x15110e, hairStyle: 'pigtails', shirt: 0xffd34d, pants: 0x2a4fb0, sneakers: 0xffffff, scale: 0.8 },
  { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0x8a5a3a, hairStyle: 'short', hat: 'cap', hatColor: 0x2f8fd6, shirt: 0x58c4f0, pants: 0x23262e, sneakers: 0xe0453a, scale: 0.83 },
];
const NEIGHBORS = [
  { roblox: true, skin: 0xe3b48b, hair: 0x2d2119, hairStyle: 'long', shirt: 0xff6f91, pants: 0x2a2a35, jeans: true, sneakers: 0xffffff },
  { roblox: true, tee: true, skin: 0xc68e62, hair: 0x15110e, hairStyle: 'buzz', shirt: 0xf28c28, pants: 0x1f1f24, sneakers: 0x1f1f24, beard: 0x15110e },
  { roblox: true, skin: 0xf6d2b0, hair: 0x8a5a3a, hairStyle: 'bangs', shirt: 0xffffff, jacket: 0x8e44ad, pants: 0x34405e, jeans: true, sneakers: 0xffffff },
  { roblox: true, tee: true, skin: 0xf0c8a0, hair: 0xf2c75c, hairStyle: 'short', shirt: 0x2a9d8f, pants: 0x4a3a2a, sneakers: 0xffffff, glasses: true },
];

// ---------- layout ----------
export const HOME = [0, -22];          // our house (front at z = -22, porch to z = -17, porch floor y = 1.25)
export const PORCH_Y = 1.25;
export const SQ = [200, -10];          // town-hall square
export const HALL_Z = -62;             // town-hall front wall z (faces +z)
export const PODIUM = [200, 3.2, HALL_Z + 4.6];
export const BOARD = [236, 4];         // betting board (faces +z)
export const FAIR = [-210, -10];
export const STAGE = [-210, -44];      // stage centre (front edge at z = -37)
export const STAGE_H = 2.6;
export const VAN = [17, -3.8];
export const SCHOOL = [128, 24];

// ---------- small props ----------
function microphone() {
  const g = new THREE.Group();
  const h = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 1.1, 10), mat(0x222428)); h.position.y = 0.2; g.add(h);
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), mat(0x8a8f99, { roughness: 0.4, metalness: 0.5 })); b.position.y = 0.85; g.add(b);
  const flag = box(g, 0.42, 0.34, 0.42, 0xd9303d, 0, 0.55, 0, { r: 0.04 });
  void flag;
  return g;
}
function shoulderCam() {
  const g = new THREE.Group();
  box(g, 0.9, 1.0, 2.2, 0x2a2d35, 0, 0, 0, { r: 0.1 });
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.8, 14), mat(0x111114)); lens.rotation.x = Math.PI / 2; lens.position.z = 1.4; g.add(lens);
  box(g, 0.24, 0.24, 0.24, 0xe02020, 0.3, 0.6, 0.7, { r: 0.05, matOpts: { emissive: 0xff2020, emissiveIntensity: 1.2 } });
  return g;
}
function bill(n = 1, color = 0x7fc47a) {
  const g = new THREE.Group();
  for (let k = 0; k < n; k++) { const b = box(g, 1.3, 0.04, 0.65, color, (k - (n - 1) / 2) * 0.18, k * 0.03, 0, { r: 0.01 }); b.rotation.y = (k - (n - 1) / 2) * 0.25; }
  return g;
}
function donut(choc = true) {
  const g = new THREE.Group();
  const d = new THREE.Mesh(geo('donut', () => new THREE.TorusGeometry(0.42, 0.22, 10, 20)), mat(0xd89a5a, { roughness: 0.6 })); g.add(d);
  if (choc) { const t = new THREE.Mesh(geo('donutTop', () => new THREE.TorusGeometry(0.42, 0.16, 8, 20)), mat(0x4a2614, { roughness: 0.3 })); t.position.z = 0.1; g.add(t); }
  return g;
}
function partyHat(a = '#ff5c8a', b = '#ffd34d') {
  const t = canvasTex(128, 128, (g) => { for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? a : b; g.fillRect(k * 16, 0, 16, 128); } });
  const g = new THREE.Group();
  const c = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.4, 20, 1, true), new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide })); c.position.y = 0.7; g.add(c);
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), mat(0xffffff)); pom.position.y = 1.45; g.add(pom);
  return g;
}
function fork() {
  const g = new THREE.Group();
  box(g, 0.1, 1.2, 0.06, 0xd8dbe2, 0, 0, 0, { r: 0.02, matOpts: { metalness: 0.7, roughness: 0.3 } });
  for (let k = -1; k <= 1; k++) box(g, 0.05, 0.4, 0.05, 0xd8dbe2, k * 0.08, 0.75, 0, { r: 0.01, matOpts: { metalness: 0.7, roughness: 0.3 } });
  return g;
}
// attach a prop to a character's right (or left) hand
function holdIn(c, obj, side = 'R', off = [0, -2.1, 0.25], rot = [0, 0, 0]) {
  (side === 'R' ? c.shR : c.shL).add(obj); obj.position.set(...off); obj.rotation.set(...rot); return obj;
}

// ---------- town hall ----------
function townHall(p) {
  const g = new THREE.Group(); g.position.set(SQ[0], 0, HALL_Z); p.add(g);
  const W = 46, D = 24, H = 22;
  const wm = new THREE.MeshStandardMaterial({ color: 0xf4ead8, map: K.brickTex(), roughness: 0.85 });
  const walls = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), wm); walls.position.set(0, H / 2 + 3.2, -D / 2); walls.castShadow = walls.receiveShadow = true; g.add(walls);
  // platform + steps
  box(g, W + 4, 3.2, 8, 0xe9e4da, 0, 1.6, 4, { r: 0.05 });
  for (let k = 0; k < 4; k++) box(g, 22, 0.8, 1.5, 0xf0ebe2, 0, 0.4 + k * 0.8, 8 + (3 - k) * 1.5 + 0.75, { r: 0.04 });
  // columns + pediment
  for (let k = 0; k < 8; k++) {
    const x = -W / 2 + 3 + k * ((W - 6) / 7);
    if (Math.abs(x) < 3) continue;
    const c = new THREE.Mesh(geo('col', () => new THREE.CylinderGeometry(0.9, 1.0, 16, 16)), mat(0xffffff, { roughness: 0.5 })); c.position.set(x, 3.2 + 8, 6.6); c.castShadow = true; g.add(c);
    box(g, 2.4, 0.6, 2.4, 0xffffff, x, 3.5, 6.6, { r: 0.05 }); box(g, 2.4, 0.6, 2.4, 0xffffff, x, 19, 6.6, { r: 0.05 });
  }
  box(g, W + 2, 1.6, 9, 0xffffff, 0, 20.2, 3.6, { r: 0.05 });
  const tri = new THREE.Shape(); tri.moveTo(-W / 2 - 1, 0); tri.lineTo(W / 2 + 1, 0); tri.lineTo(0, 7); tri.lineTo(-W / 2 - 1, 0);
  const ped = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: D + 9, bevelEnabled: false }), mat(0xffffff, { roughness: 0.5 })); ped.position.set(0, 21, -D); ped.castShadow = true; g.add(ped);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(W + 3, 0.8, D + 10), mat(0x3d6b8f, { roughness: 0.6 })); roof.position.set(0, 21, -D / 2 + 4.5); g.add(roof);
  // clock tower + dome
  box(g, 10, 12, 10, 0xf4ead8, 0, 33, -D / 2, { r: 0.05, material: wm });
  const clock = new THREE.Mesh(new THREE.CircleGeometry(3.2, 40), new THREE.MeshStandardMaterial({ map: clockTex(), roughness: 0.4 })); clock.position.set(0, 34, -D / 2 + 5.05); g.add(clock);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(5.6, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x3d8f6b, { roughness: 0.4, metalness: 0.2 })); dome.position.set(0, 39, -D / 2); g.add(dome);
  const flagPole = box(g, 0.3, 8, 0.3, 0xdddddd, 0, 48, -D / 2, { r: 0.05 }); void flagPole;
  box(g, 4, 2.4, 0.1, 0xe0453a, 2.1, 50.6, -D / 2, { r: 0.02 });
  // doors + windows + sign
  box(g, 7, 10, 0.5, 0x6b3a1e, 0, 8.2, 0.2, { r: 0.05, material: new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xb07a50 }) });
  for (const sx of [-1, 1]) for (const wx of [8, 15]) {
    box(g, 4, 7, 0.3, 0x9fd3f2, sx * wx, 11, 0.1, { r: 0.02, matOpts: { roughness: 0.1, metalness: 0.2 } });
    box(g, 4.8, 0.6, 0.6, 0xffffff, sx * wx, 7.2, 0.3, { r: 0.04 });
  }
  K.signBoard(g, 'TOWN HALL', 0, 17.4, 0.35, 18, 2.4, { bg: '#2f5d8a', fg: '#ffffff', border: '#f2c14e' });
  // banners on the columns
  for (const sx of [-1, 1]) { const b = box(g, 2.2, 7, 0.15, 0xd9303d, sx * 10.5, 12, 7.8, { r: 0.02 }); void b; box(g, 2.2, 0.8, 0.18, 0xf2c14e, sx * 10.5, 8.6, 7.82, { r: 0.02 }); }
  // flowers along the platform
  K.flowerBed(g, -17, 9.2, 9, 1.6); K.flowerBed(g, 17, 9.2, 9, 1.6);
  return g;
}
const clockTex = () => canvasTex(256, 256, (g) => {
  g.fillStyle = '#fffbe8'; g.beginPath(); g.arc(128, 128, 124, 0, 6.3); g.fill();
  g.strokeStyle = '#2a2a30'; g.lineWidth = 10; g.stroke();
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.fillStyle = '#2a2a30'; g.fillRect(128 + Math.cos(a) * 100 - 5, 128 + Math.sin(a) * 100 - 5, 10, 10); }
  g.lineCap = 'round'; g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 52); g.stroke();
  g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(186, 128); g.stroke();
});

// ---------- the betting board ----------
export const ROW_Y = (i) => 16.0 - i * 2.75;
const BETS = [['BALL', '2 - 1'], ['FOOD', '3 - 1'], ['SQUIRREL', '4 - 1'], ['BACON', '6 - 1'], ['I LOVE YOU', '20 - 1']];
function bettingBoard(p, S) {
  const g = new THREE.Group(); g.position.set(BOARD[0], 0, BOARD[1]); p.add(g);
  // tall board (reads well in a vertical frame)
  for (const sx of [-5.3, 5.3]) box(g, 0.6, 21.6, 0.6, 0x8a5a3a, sx, 10.8, -0.3, { r: 0.05 });
  box(g, 11, 15.2, 0.6, 0x8a5a3a, 0, 10.6, -0.2, { r: 0.08 });
  box(g, 10, 14.2, 0.2, 0x2f5d4a, 0, 10.6, 0.15, { r: 0.02 });
  K.signBoard(g, ['WHAT WILL', 'PICKLES SAY?'], 0, 20.2, 0.2, 12, 3.8, { bg: '#ffd34d', fg: '#c0303a', border: '#ffffff' });
  S.pinned = bill(); S.pinned.scale.setScalar(1.2); S.pinned.position.set(1.8, ROW_Y(4) + 0.1, 0.42); S.pinned.rotation.set(Math.PI / 2, 0, 0.25); g.add(S.pinned); S.pinned.visible = false;
  S.betRows = BETS.map(([w, o], i) => {
    const t = canvasTex(1024, 256, (c) => {
      c.clearRect(0, 0, 1024, 256); c.textBaseline = 'middle';
      let sz = 120; c.font = `900 ${sz}px Montserrat`; while (c.measureText(w).width > 640) { sz -= 4; c.font = `900 ${sz}px Montserrat`; }
      c.fillStyle = '#ffffff'; c.textAlign = 'left'; c.fillText(w, 26, 132);
      c.font = '800 92px Montserrat'; c.textAlign = 'right'; c.fillStyle = '#ffe680'; c.fillText(o, 1000, 132);
      c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 4; c.setLineDash([14, 12]); c.beginPath(); c.moveTo(26, 248); c.lineTo(1000, 248); c.stroke();
    });
    const m = new THREE.MeshStandardMaterial({ map: t, transparent: true, emissive: new THREE.Color(0xffe680), emissiveMap: t, emissiveIntensity: 0 });
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(9.2, 2.3), m); pl.position.set(0, ROW_Y(i), 0.27); g.add(pl);
    const hl = new THREE.Mesh(new THREE.PlaneGeometry(9.7, 2.4), new THREE.MeshBasicMaterial({ color: 0xffd34d, transparent: true, opacity: 0, depthWrite: false }));
    hl.position.set(0, ROW_Y(i), 0.26); g.add(hl);
    return { m, hl };
  });
  // a money jar + a ticket stand
  const jar = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 2.6, 20), new THREE.MeshStandardMaterial({ color: 0xcfefff, transparent: true, opacity: 0.45, roughness: 0.05 }));
  jar.position.set(-8.0, 4.3, 1.2); g.add(jar);
  box(g, 4.0, 3, 2.6, 0xd9303d, -8.0, 1.5, 1.2, { r: 0.08 });
  for (let k = 0; k < 9; k++) { const b = box(g, 1.0, 0.05, 0.5, 0x7fc47a, -8.0 + (k % 3 - 1) * 0.5, 3.1 + Math.floor(k / 3) * 0.4, 1.2 + (k % 2) * 0.3, { r: 0.01 }); b.rotation.y = k; }
  K.signBoard(g, 'BETS $1', -8.0, 6.6, 1.3, 3.6, 1.2, { bg: '#ffffff', fg: '#d9303d' });
  return g;
}

// ---------- the fair ----------
function fair(p, S) {
  const [fx, fz] = FAIR;
  // a sandy-grass fairground
  const ground = new THREE.Mesh(new THREE.CircleGeometry(62, 64), new THREE.MeshStandardMaterial({ color: 0xe9d9a8, roughness: 1, map: K.tileTex(18) }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(fx, 0.03, fz - 10); ground.receiveShadow = true; p.add(ground);
  K.stage(p, STAGE[0], STAGE[1], { W: 30, D: 14, H: STAGE_H, back: 0xd9303d, banner: 'SUMMER FAIR', bannerBg: '#ffd34d', bannerFg: '#c0303a' });
  // cake on a table, centre stage
  S.cakeTable = K.table(p, STAGE[0], STAGE[1] + 0.5, { W: 13, D: 9, H: 3.2, cloth: 0xffffff });
  S.cakeTable.position.y = STAGE_H;
  const cake = K.chocolateCake(p, STAGE[0], STAGE_H + S.cakeTable.userData.top, STAGE[1] + 0.5, 1.2);
  S.cake = cake.g;
  K.signBoard(p, ['200 LB', 'MAYOR\'S CAKE'], STAGE[0], STAGE_H + 1.7, STAGE[1] + 5.1, 7, 2.8, { bg: '#ffffff', fg: '#7a3a1a', border: '#d9303d' });
  // crumbs left on the empty plate
  S.plateCrumbs = new THREE.Group(); p.add(S.plateCrumbs);
  const cr = rng(9);
  for (let k = 0; k < 26; k++) { const c = box(S.plateCrumbs, 0.3 + cr() * 0.3, 0.2, 0.3 + cr() * 0.3, k % 3 ? 0x5a3218 : 0x3a1e0e, STAGE[0] + (cr() - 0.5) * 8, STAGE_H + S.cakeTable.userData.top + 0.5, STAGE[1] + 0.5 + (cr() - 0.5) * 7, { r: 0.05 }); c.rotation.y = cr() * 3; }
  S.emptyPlate = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 6.0, 0.45, 40), mat(0xf4f4f4, { roughness: 0.25, metalness: 0.3 }));
  S.emptyPlate.position.set(STAGE[0], STAGE_H + S.cakeTable.userData.top + 0.22, STAGE[1] + 0.5); p.add(S.emptyPlate);
  // booths
  const B = [[-252, -14, Math.PI / 2, 0xe0453a, 'GAMES'], [-252, 14, Math.PI / 2, 0x2f8fd6, 'POPCORN'], [-168, -14, -Math.PI / 2, 0x3ecf8e, 'LEMONADE'], [-168, 14, -Math.PI / 2, 0xff6f91, 'HOT DOGS'],
    [-236, 34, Math.PI, 0x8e44ad, 'PRIZES'], [-184, 34, Math.PI, 0xf28c28, 'PIES']];
  for (const [x, z, ry, c, s] of B) K.booth(p, x, z, ry, { color: c, sign: s });
  K.ferrisWheel(p, -262, -96, 1.15);
  // bunting from the stage posts out to the booths, and over the fairground
  const top = STAGE_H + 19;
  K.bunting(p, [STAGE[0] - 15, top, STAGE[1] - 6], [-252, 11, -14], { n: 18, sag: 2.6 });
  K.bunting(p, [STAGE[0] + 15, top, STAGE[1] - 6], [-168, 11, -14], { n: 18, sag: 2.6 });
  K.bunting(p, [-252, 11, -14], [-252, 11, 14], { n: 12, sag: 1.4 });
  K.bunting(p, [-168, 11, -14], [-168, 11, 14], { n: 12, sag: 1.4 });
  K.bunting(p, [-252, 11, 14], [-168, 11, 14], { n: 30, sag: 3.5 });
  // balloons on the stage corners and booths
  const bc = [0xe0453a, 0xffd34d, 0x2f8fd6, 0x3ecf8e, 0xff6f91, 0x8e44ad];
  let bi = 0;
  for (const [x, z] of [[STAGE[0] - 14, STAGE[1] + 6], [STAGE[0] + 14, STAGE[1] + 6], [-252, -10], [-168, -10]]) {
    for (let k = 0; k < 5; k++) K.balloon(p, x + Math.cos(k * 1.3) * 1.2, STAGE_H + 10 + k % 2 * 1.4, z + Math.sin(k * 1.3) * 1.2, bc[bi++ % bc.length], 0.9);
  }
  // string lights + lamp posts round the fairground
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; K.lampPost(p, fx + Math.cos(a) * 56, fz - 10 + Math.sin(a) * 56); }
  for (const [x, z] of [[-196, 20], [-224, 20], [-176, 40]]) K.bench(p, x, z, Math.PI);
}

// ---------- our street ----------
function street(p, S) {
  K.roadX(p, -170, 160, 0, { w: 14, walk: 5 });
  const sid = [0xf3dcae, 0xf5b9c6, 0xb9e2b2, 0xe7e1f4, 0xf7e384, 0xa9d3ef, 0xf0c7a0, 0xffffff, 0xd9c4f0];
  const roofs = [0xb5473a, 0x4a4e69, 0x7a4b3a, 0x3d6b8f, 0x5a7a3a];
  const doors = [0xd94a3d, 0x2a9d8f, 0x3b6fd1, 0x2e8b57, 0xf28c28, 0x8e44ad];
  const sh = [0x2f5d8a, 0x9b2f2f, 0x2e6b48, null, 0x5a4a8a];
  S.houses = [];
  let i = 0;
  for (const x of [-128, -96, -64, -32, 0, 32, 64, 96, 128]) {
    const home = x === HOME[0];
    const h = K.cottage(p, { x, z: -22, ry: 0, siding: home ? 0xf7e384 : sid[i % sid.length], roof: home ? 0x3d6b8f : roofs[(i * 3) % roofs.length], door: home ? 0xd94a3d : doors[(i * 5) % doors.length], shutter: home ? 0x2f5d8a : sh[i % sh.length], seed: 40 + i, porch: home });
    if (home) S.home = h;
    S.houses.push(h); i++;
  }
  for (const x of [-112, -80, -48, -16, 16, 48, 80]) {
    const h = K.cottage(p, { x, z: 22, ry: Math.PI, siding: sid[(i + 2) % sid.length], roof: roofs[(i * 2) % roofs.length], door: doors[(i * 3) % doors.length], shutter: sh[(i + 1) % sh.length], seed: 60 + i });
    S.houses.push(h); i++;
  }
  // the school at the end of the street
  K.shop(p, { x: SCHOOL[0], z: SCHOOL[1], ry: Math.PI, W: 30, H: 18, D: 18, wall: 0xf2b48a, awning: null, sign: 'SCHOOL', signBg: '#2f5d8a' });
  box(p, 0.4, 12, 0.4, 0xdddddd, SCHOOL[0] + 18, 6, 14, { r: 0.05 });
  box(p, 3.2, 2, 0.1, 0x2f8fd6, SCHOOL[0] + 19.7, 11, 14, { r: 0.02 });
  // a little park strip between our house and the next (trees, flower beds)
  for (const x of [-112, -80, -48, -16, 16, 48, 80, 112]) K.leafyTree(p, x, -27, 0.95 + (Math.abs(x) % 3) * 0.06, 100 + x, x === 16 || x === -80 ? 'blossom' : 'round');
  for (const x of [-96, -64, -32, 0, 32, 64]) K.leafyTree(p, x, 27, 0.9, 200 + x, x === -32 ? 'blossom' : 'round');
  for (let x = -144; x <= 150; x += 32) { K.lampPost(p, x, -10.8, 0); K.lampPost(p, x + 16, 10.8, Math.PI); }
  for (const x of [-112, -48, 48, 112]) K.mailbox(p, x - 6, -13.6, 0, [0x2f5d8a, 0xd9303d, 0x2e8b57, 0x8e44ad][(x / 16 + 8) % 4]);
  K.mailbox(p, -5.2, -11.6, 0, 0x2f5d8a);
  K.hydrant(p, 22, -11); K.hydrant(p, -70, 11);
  K.car(p, -60, 3.8, Math.PI / 2, 0xe0453a); K.car(p, 70, -3.8, -Math.PI / 2, 0x3ecf8e); K.car(p, -120, -3.8, -Math.PI / 2, 0xffd34d);
  S.van = K.newsVan(p, VAN[0], VAN[1], -Math.PI / 2);
  // our porch: rocking chair, the birthday table (party hat, cake with a 9)
  const rk = new THREE.Group(); rk.position.set(-4.2, PORCH_Y, HOME[1] + 2.6); rk.rotation.y = 0.35; p.add(rk);
  box(rk, 2.8, 0.3, 2.6, 0x9a6a43, 0, 2.0, 0, { r: 0.05 }); box(rk, 2.8, 3.4, 0.3, 0x9a6a43, 0, 3.6, -1.2, { r: 0.05 });
  for (const sx of [-1.3, 1.3]) { const rr = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.12, 6, 20, 1.2), mat(0x7a4a2a)); rr.rotation.set(0, Math.PI / 2, 2.0); rr.position.set(sx, 2.4, 0.1); rk.add(rr); box(rk, 0.25, 2, 0.25, 0x7a4a2a, sx, 1.0, 1.0, { r: 0.04 }); box(rk, 0.25, 2, 0.25, 0x7a4a2a, sx, 1.0, -1.0, { r: 0.04 }); }
  S.rocker = rk;
  S.bday = new THREE.Group(); S.bday.position.set(3.6, PORCH_Y, HOME[1] + 4.0); p.add(S.bday);
  K.table(S.bday, 0, 0, { W: 3.4, D: 2.4, H: 2.2, cloth: 0xff8fb0 });
  const bc = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.8, 20), mat(0xfff0f4)); bc.position.y = 2.9; S.bday.add(bc);
  const bct = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.18, 20), mat(0xff5c8a)); bct.position.y = 3.3; S.bday.add(bct);
  const nine = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshStandardMaterial({ map: K.signTex('9', { bg: null, fg: '#2f8fd6', w: 128, h: 128, stroke: '#ffffff' }), transparent: true, side: THREE.DoubleSide }));
  nine.position.set(0, 3.95, 0); S.bday.add(nine);
  S.candleFlame = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xffc040, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  S.candleFlame.position.set(0, 4.5, 0); S.candleFlame.scale.set(0.5, 0.7, 1); S.bday.add(S.candleFlame);
  S.pickHat = partyHat();
  // Pickles' food bowl on the porch
  S.bowl = new THREE.Group(); S.bowl.position.set(3.4, PORCH_Y, HOME[1] + 3.4); p.add(S.bowl);
  const bw = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.7, 0.55, 20), mat(0xd9303d, { roughness: 0.35 })); bw.position.y = 0.28; S.bowl.add(bw);
  const kib = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.1, 20), mat(0x8a5a2a)); kib.position.y = 0.5; S.bowl.add(kib);
  K.signBoard(S.bowl, 'PICKLES', 0, 0.3, 0.85, 1.3, 0.32, { bg: null, fg: '#ffffff' });
  // flower beds along our fence
  K.flowerBed(p, -7, -14.2, 6, 1.4); K.flowerBed(p, 7, -14.2, 6, 1.4);
}

// ---------- the crumb trail: stage -> fair -> sidewalk -> our path -> porch -> door ----------
function crumbTrail(p) {
  const pts = [[STAGE[0], STAGE[1] + 13], [-205, -24], [-188, -14], [-168, -9.6], [-140, -9.4], [-80, -9.6], [-20, -9.4], [-1, -10], [0.4, -13], [-0.3, -15.6], [0.2, -16.5], [0, -19.2], [0.2, -21.2]];
  const segs = []; let L = 0;
  for (let i = 0; i + 1 < pts.length; i++) { const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); segs.push([pts[i], pts[i + 1], L, d]); L += d; }
  const at = (s) => { for (const [a, b, s0, d] of segs) if (s <= s0 + d) { const u = (s - s0) / d; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; } return pts[pts.length - 1]; };
  const r = rng(77);
  const N = Math.floor(L / 0.55);
  const im = new THREE.InstancedMesh(rbox(0.36, 0.22, 0.36, 0.06), mat(0x5a3218, { roughness: 0.8 }), N);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(), col = new THREE.Color();
  for (let k = 0; k < N; k++) {
    const s = k * 0.55 + r() * 0.3;
    const [x, z] = at(s);
    let y = 0.12;
    if (z < -9.9 && z > -13.2 && Math.abs(x) < 2) y = 0.12;
    if (z <= -17 && Math.abs(x) < 6) y = PORCH_Y + 0.12;               // porch
    else if (z <= -15.6 && Math.abs(x) < 3) y = 0.62;                 // step
    else if (x > -170 && x < 160 && Math.abs(z) > 7 && Math.abs(z) < 12) y = 0.62; // sidewalk
    const k2 = 0.7 + r() * 0.9;
    M.compose(v.set(x + (r() - 0.5) * 1.1, y, z + (r() - 0.5) * 1.1), q.setFromEuler(e.set(0, r() * 3, 0)), sc.set(k2, k2, k2));
    im.setMatrixAt(k, M); im.setColorAt(k, col.setHex(r() < 0.3 ? 0x3a1e0e : 0x5a3218));
  }
  im.castShadow = true; im.receiveShadow = true; p.add(im);
  return { mesh: im, at, L };
}

// ---------- the town ----------
export function makeTown() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { shadow: 70 }));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ map: K.grassTex(), roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  K.mountains(scene, { r0: 1000, r1: 1250, n: 30 });
  // the square
  const plaza = new THREE.Mesh(new THREE.CircleGeometry(46, 72), new THREE.MeshStandardMaterial({ map: K.tileTex(9), roughness: 0.8 }));
  plaza.rotation.x = -Math.PI / 2; plaza.position.set(SQ[0], 0.04, SQ[1] - 6); plaza.receiveShadow = true; scene.add(plaza);
  townHall(scene);
  bettingBoard(scene, S);
  S.podium = K.podium(scene, PODIUM[0], PODIUM[2], 0, {}); S.podium.position.y = 3.2;
  S.tvCams = [K.tvCamera(scene, 193, -40, 0), K.tvCamera(scene, 208, -38, -0.25)];
  S.tvCams.forEach((c) => { const live = K.signBoard(c.userData.head, 'LIVE', 0, 1.5, 0, 1.4, 0.6, { bg: '#e02020', fg: '#ffffff' }); live.rotation.y = Math.PI; live.position.z = -1.25; });
  for (const a of [1.25, 2.5, 3.8, 5.6]) K.leafyTree(scene, SQ[0] + Math.cos(a) * 52, SQ[1] - 6 + Math.sin(a) * 52, 1.1, Math.floor(a * 10));
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + 0.3; K.lampPost(scene, SQ[0] + Math.cos(a) * 40, SQ[1] - 6 + Math.sin(a) * 40); }
  K.bench(scene, 176, 18, Math.PI * 0.8); K.bench(scene, 252, 20, -Math.PI * 0.8);
  // a fountain-ish flower bed in the middle of the square
  K.flowerBed(scene, SQ[0] - 22, SQ[1] + 6, 5, 5); K.flowerBed(scene, SQ[0] + 2, SQ[1] + 18, 5, 5);
  K.shop(scene, { x: 160, z: 44, ry: Math.PI * 0.85, sign: 'BAKERY', signBg: '#d9303d', awning: [0xd9303d, 0xffffff] });
  K.shop(scene, { x: 250, z: 44, ry: -Math.PI * 0.85, sign: 'LIBRARY', signBg: '#5e8a4a', awning: [0x5e8a4a, 0xf2e3c0], wall: 0xe9d6b8 });
  fair(scene, S);
  street(scene, S);
  S.crumbs = crumbTrail(scene);
  // forest everywhere else
  const fr = rng(31), spots = [];
  while (spots.length < 420) {
    const x = (fr() - 0.5) * 900, z = (fr() - 0.5) * 900;
    if (Math.abs(z) < 50 && x > -290 && x < 170) continue;              // street + houses
    if (Math.hypot(x - SQ[0], z - SQ[1]) < 95) continue;                 // square + hall
    if (Math.hypot(x - FAIR[0], z - FAIR[1] + 20) < 105) continue;       // fair + wheel
    spots.push([x, z, 0.9 + fr() * 0.7]);
  }
  K.forest(scene, spots, { seed: 12 });
  for (let k = 0; k < 40; k++) { const a = fr() * Math.PI * 2, d = 480 + fr() * 300; K.pine(scene, Math.cos(a) * d, Math.sin(a) * d, 2 + fr() * 1.5); }

  // ---------- characters ----------
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  const pet = (k, o) => { const c = new Pet(o); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.me = mk('me', ME); S.grandma = mk('grandma', GRANDMA); S.mayor = mk('mayor', MAYOR);
  S.reporter = mk('reporter', REPORTER); S.cameraman = mk('cameraman', CAMERAMAN); S.librarian = mk('librarian', LIBRARIAN);
  S.kids = KIDS.map((l, i) => mk('k' + i, l));
  S.neigh = NEIGHBORS.map((l, i) => mk('n' + i, l));
  S.pickles = pet('pickles', { fur: 0xd9a25a, belly: 0xfff6e6, ear: 0x8a5530, collar: 0xd9303d, tag: 0xf5c542, scale: 0.9 });
  S.mayorDog = pet('mayorDog', { fur: 0xffffff, belly: 0xf4f4f4, ear: 0xeeeeee, collar: 0x8e44ad, tag: 0xf5c542, scale: 0.9 });
  S.dogA = pet('dogA', { fur: 0x6b4a32, belly: 0xe8d8c8, ear: 0x3a2a1e, collar: 0x2f8fd6, scale: 0.85 });
  S.dogB = pet('dogB', { fur: 0x2a2a2e, belly: 0xffffff, ear: 0x2a2a2e, collar: 0x3ecf8e, scale: 0.95 });
  S.catA = pet('catA', { kind: 'cat', fur: 0x8a8f9a, belly: 0xf2f2f2, ear: 0x8a8f9a, collar: 0xff5c8a, scale: 0.8 });
  S.catB = pet('catB', { kind: 'cat', fur: 0x2a2a2e, belly: 0x2a2a2e, ear: 0x2a2a2e, collar: 0xffd34d, scale: 0.75 });
  // props in hands
  S.mic = holdIn(S.reporter, microphone(), 'R', [0, -2.15, 0.3], [-1.4, 0, 0]);
  S.shCam = holdIn(S.cameraman, shoulderCam(), 'R', [0, 0.2, 0.4], [0, 0, 0]);
  S.fifty = holdIn(S.librarian, bill(1), 'R', [0, -2.05, 0.35], [Math.PI / 2, 0, 0]);
  S.cash = holdIn(S.grandma, bill(6), 'R', [0, -2.05, 0.4], [Math.PI / 2, 0, 0]);
  S.ticket = holdIn(S.grandma, (() => { const t = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.8), new THREE.MeshStandardMaterial({ map: K.signTex(['DELICIOUS', '100 - 1'], { bg: '#fff3c4', fg: '#7a3a1a', border: '#d9303d', w: 256, h: 128 }), side: THREE.DoubleSide })); return t; })(), 'L', [0, -2.1, 0.45], [-1.2, 0, 0]);
  S.pickles.head.add(S.pickHat); S.pickHat.position.set(0.3, 0.85, 0); S.pickHat.rotation.z = -0.3;
  // chocolate on grandma's slippers
  S.slipperChoc = [];
  for (const m of S.grandma.slipperMeshes || []) {
    const g = new THREE.Group(); m.add(g);
    const cr2 = rng(3);
    for (let k = 0; k < 6; k++) { const b = new THREE.Mesh(geo('chocBlob', () => new THREE.SphereGeometry(0.2, 8, 6)), mat(0x4a2614, { roughness: 0.3 })); const a = cr2() * Math.PI - Math.PI / 2; b.position.set(Math.sin(a) * 0.55, 0.35 + cr2() * 0.3, Math.cos(a) * 0.55 + 0.1); b.scale.set(1.4, 0.6, 1.4); g.add(b); }
    S.slipperChoc.push(g);
  }
  // crowds (instanced): the speech crowd on the square, the fair crowd, the street crowd outside our house
  S.crowdSq = new Crowd(scene, rows({ cx: SQ[0], cz: HALL_Z + 30, cols: 13, nrows: 7, dx: 3.3, dz: 3.6, ry: 0, seed: 4 }), { seed: 4, faces: ['happy', 'neutral', 'smile', 'shock', 'laugh'], look: [PODIUM[0], PODIUM[2]] });
  S.crowdFair = new Crowd(scene, rows({ cx: STAGE[0], cz: STAGE[1] + 16, cols: 14, nrows: 7, dx: 3.3, dz: 3.6, ry: 0, seed: 8 }).concat(blob({ cx: FAIR[0], cz: FAIR[1] + 26, n: 50, rad: 22, minR: 4, seed: 9 })), { seed: 8, faces: ['happy', 'smile', 'starry', 'shock', 'angry'], look: [STAGE[0], STAGE[1]] });
  const offStreet = (x, z) => z < -11.2 || (Math.abs(x) < 3.2 && z < -5.5) || (x > 8 && x < 25 && z > -7.2 && z < -0.4);
  const walkY = (o) => ({ ...o, y: Math.abs(o.z) > 7 && Math.abs(o.z) < 12 ? 0.5 : 0 });
  S.crowdStreet = new Crowd(scene, blob({ cx: 0, cz: -4, n: 70, rad: 15, minR: 2.5, seed: 12, skip: offStreet }).concat(blob({ cx: -2, cz: 7, n: 40, rad: 11, seed: 13, skip: offStreet })).map(walkY), { seed: 13, faces: ['neutral', 'shock', 'angry', 'annoyed', 'laugh', 'happy', 'gasp'], look: [0, -18] });
  S.crowdBoard = new Crowd(scene, blob({ cx: BOARD[0] - 2, cz: BOARD[1] + 15, n: 46, rad: 16, minR: 5.5, seed: 21, skip: (x, z) => Math.abs(x - BOARD[0] + 1) < 7.5 && z < BOARD[1] + 34 }), { seed: 21, faces: ['happy', 'smile', 'neutral', 'shock', 'starry', 'laugh'], look: [BOARD[0], BOARD[1]] });
  S.streetCams = [K.tvCamera(scene, 6.5, -9.2, Math.PI + 0.3), K.tvCamera(scene, -7, -8.8, Math.PI - 0.35)];
  S.streetCams.forEach((c) => { c.position.y = 0.5; });
  S.crowds = [S.crowdSq, S.crowdFair, S.crowdStreet, S.crowdBoard];

  // ---------- effects ----------
  S.burst = K.sparkle(scene);
  S.burst2 = K.sparkle(scene, 0xffd9a0);
  S.heart = K.sparkle(scene, 0xff7aa8);
  // speech bubbles (sprites)
  S.bubbles = [0, 1].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false })); s.renderOrder = 9; s.visible = false; scene.add(s); return s; });
  S.bubble = (i, text, p, h, op = 1) => {
    const s = S.bubbles[i]; s.visible = op > 0.01; if (!s.visible) return;
    s.material.map = bubbleTex(text); s.material.opacity = op; s.material.needsUpdate = true;
    s.position.set(...p); s.scale.set(h * 2, h, 1);
  };
  // the chocolate burp: brown puffs
  S.puffs = [];
  for (let k = 0; k < 14; k++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: K.puffTex(), color: 0x7a4a26, transparent: true, depthWrite: false, opacity: 0 }));
    s.userData.v = [(Math.random() - 0.5) * 0.8, (Math.random() - 0.2) * 0.6, 1]; scene.add(s); S.puffs.push(s);
  }
  S.setBurp = (p, dir, t) => {
    const rr = rng(5);
    S.puffs.forEach((s, k) => {
      const d = t * (6 + rr() * 6), off = [(rr() - 0.5) * 2, (rr() - 0.3) * 1.6];
      s.visible = t > 0 && t < 2.2;
      s.position.set(p[0] + dir[0] * d + off[0] * t, p[1] + off[1] * t + 0.4 * t, p[2] + dir[2] * d + off[0] * t * 0.3);
      const k2 = 0.8 + t * 2.4 + rr(); s.scale.set(k2, k2, 1);
      s.material.opacity = clamp(1 - t / 2.2) * 0.85;
      void k;
    });
  };
  // money rain
  const NB = 160;
  S.money = new THREE.InstancedMesh(rbox(1.3, 0.04, 0.65, 0.01), new THREE.MeshStandardMaterial({ color: 0x8fd48a, roughness: 0.6, side: THREE.DoubleSide }), NB);
  S.money.frustumCulled = false; S.money.visible = false; scene.add(S.money);
  const mb = rng(66), mbase = Array.from({ length: NB }, () => [mb() - 0.5, mb(), mb() - 0.5, mb() * 6, mb() * 6]);
  S.setMoney = (c, t, size = 14, h = 16) => {
    S.money.visible = t >= 0;
    if (t < 0) return;
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(1, 1, 1);
    mbase.forEach(([bx, by, bz, r1, r2], i) => {
      const y = c[1] + h - ((by * h + t * 4.5) % h);
      M.compose(v.set(c[0] + bx * size + Math.sin(t * 2 + r1) * 0.8, y, c[2] + bz * size), q.setFromEuler(e.set(t * 2 + r1, r2 + t, Math.sin(t * 3 + r2) * 0.6)), sc);
      S.money.setMatrixAt(i, M);
    });
    S.money.instanceMatrix.needsUpdate = true;
  };

  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); c.setFace(face); return c; };
  S.setMorning = (k) => {
    S.sun.color.setHex(k ? 0xffd9a8 : 0xfff0d6); S.sun.intensity = k ? 2.6 : 3.0;
    S.hemi.color.setHex(k ? 0xffe6cc : 0xdcefff);
    S.sky.material.uniforms.bottom.value.setHex(k ? 0xffe0bc : 0xcfe8ff);
    scene.fog.color.setHex(k ? 0xf6e2cc : 0xcfe6fb);
  };
  S.reset = (T = 0) => {
    S.setMorning(false);
    S.pinned.visible = false;
    for (const cw of S.crowds) cw.visible = false;
    S.burst([0, 0, 0], 1, 0); S.burst2([0, 0, 0], 1, 0); S.heart([0, 0, 0], 1, 0); S.bubbles.forEach((b) => { b.visible = false; }); S.bowl.visible = true; S.setBurp([0, 0, 0], [0, 0, 1], -1); S.setMoney([0, 0, 0], -1);
    S.cake.visible = true; S.plateCrumbs.visible = false; S.emptyPlate.visible = false;
    S.crumbs.mesh.visible = false; S.bday.visible = false; S.pickHat.visible = false;
    S.slipperChoc.forEach((g) => { g.visible = false; });
    S.betRows.forEach((r) => { r.m.emissiveIntensity = 0; r.hl.material.opacity = 0; });
    S.mic.visible = S.shCam.visible = S.fifty.visible = true; S.cash.visible = S.ticket.visible = false;
    S.van.visible = false; S.streetCams.forEach((c) => { c.visible = false; c.userData.head.rotation.y = 0; });
    S.tvCams.forEach((c) => { c.userData.head.rotation.y = 0; });
    void T;
  };
  S.reset();
  return S;
}

// ---------- interiors ----------
export const DINING = [0, 0], BEDROOM = [120, 0], CLASS = [240, 0], KITCHEN = [360, 0];
export function makeRooms() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.background = new THREE.Color(0xf6efe2);
  S.hemi = new THREE.HemisphereLight(0xfff6ea, 0xb89a7a, 1.35); scene.add(S.hemi);
  S.sun = new THREE.DirectionalLight(0xfff0d6, 2.4); S.sun.castShadow = true; S.sun.shadow.mapSize.set(2048, 2048);
  Object.assign(S.sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 200 });
  S.sun.shadow.bias = -0.0004; S.sun.shadow.normalBias = 0.03;
  scene.add(S.sun); scene.add(S.sun.target);
  S.sunAt = (x, z) => { S.sun.position.set(x + 20, 50, z + 40); S.sun.target.position.set(x, 0, z); };
  S.fill = new THREE.PointLight(0xfff0dd, 30, 60, 1.2); scene.add(S.fill);
  S.light = (x, z) => { S.sunAt(x, z); S.fill.position.set(x, 12, z + 8); };

  // Mr. Henderson's dining room
  K.room(scene, DINING[0], DINING[1], { W: 30, D: 22, H: 15, wall: 0xcfe8c8, wallpaper: 'stripe' });
  S.dTable = K.table(scene, DINING[0], DINING[1] - 1, { W: 11, D: 6.5, H: 3.4, cloth: 0xffffff });
  K.chair(scene, DINING[0], DINING[1] - 6.2, 0, 0x9a6a43);
  K.chair(scene, DINING[0], DINING[1] + 4.2, Math.PI, 0x9a6a43);
  const tt = DINING[0], ty = S.dTable.userData.top, tz = DINING[1] - 1;
  // the giant dinner: burger tower, mountain of fries, a pizza, a milkshake
  const burger = new THREE.Group(); burger.position.set(tt - 2.4, ty, tz - 0.6); scene.add(burger);
  let by = 0;
  const layer = (h, r0, c, k = 1) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r0 * k, h, 24), mat(c, { roughness: 0.6 })); m.position.y = by + h / 2; burger.add(m); by += h; return m; };
  layer(0.4, 1.3, 0xd99a50); for (let k = 0; k < 4; k++) { layer(0.35, 1.35, 0x5a3218); layer(0.12, 1.45, 0xffd34d); layer(0.12, 1.4, 0x5dbb4f); layer(0.1, 1.3, 0xe0453a); }
  const bun = new THREE.Mesh(new THREE.SphereGeometry(1.3, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xd99a50, { roughness: 0.6 })); bun.position.y = by; burger.add(bun);
  const pick = box(burger, 0.08, 1.6, 0.08, 0xf2e3c0, 0, by + 1.4, 0, { r: 0.02 }); void pick;
  box(burger, 0.6, 0.4, 0.05, 0xe0453a, 0.3, by + 2.0, 0, { r: 0.02 });
  const fries = new THREE.Group(); fries.position.set(tt + 2.2, ty, tz - 0.8); scene.add(fries);
  box(fries, 2.0, 2.0, 1.4, 0xe0453a, 0, 1.0, 0, { r: 0.1 });
  const fr = rng(4);
  for (let k = 0; k < 40; k++) { const f = box(fries, 0.18, 1.6 + fr() * 1.2, 0.18, 0xffd34d, (fr() - 0.5) * 1.7, 2.0 + fr() * 0.6, (fr() - 0.5) * 1.1, { r: 0.03 }); f.rotation.set((fr() - 0.5) * 0.6, 0, (fr() - 0.5) * 0.6); }
  const pizza = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.2, 28), mat(0xf2b04a)); pizza.position.set(tt + 0.3, ty + 0.1, tz + 1.6); scene.add(pizza);
  const sauce = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.22, 28), mat(0xffd36a)); sauce.position.copy(pizza.position); sauce.position.y += 0.02; scene.add(sauce);
  for (let k = 0; k < 9; k++) { const pp = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.25, 12), mat(0xc0303a)); pp.position.set(pizza.position.x + Math.cos(k * 0.7) * (0.4 + (k % 3) * 0.35), ty + 0.16, pizza.position.z + Math.sin(k * 0.7) * (0.4 + (k % 3) * 0.35)); scene.add(pp); }
  const shake = new THREE.Group(); shake.position.set(tt + 4.4, ty, tz + 0.8); scene.add(shake);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.45, 2.4, 18), mat(0xff9ac4, { roughness: 0.3 })); glass.position.y = 1.2; shake.add(glass);
  const cream = new THREE.Mesh(new THREE.SphereGeometry(0.75, 14, 10), mat(0xffffff)); cream.position.y = 2.5; shake.add(cream);
  const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), mat(0xd0102a)); cherry.position.y = 3.25; shake.add(cherry);
  box(shake, 0.12, 2.2, 0.12, 0xff5c8a, 0.3, 3.0, 0, { r: 0.03 }).rotation.z = -0.25;
  K.frame(scene, DINING[0] - 7, 9, DINING[1] - 10.6, 5, 3.6, 0x8a5a3a, '#7fc6f0');
  K.frame(scene, DINING[0] + 9.5, 8.6, DINING[1] - 10.6, 3.2, 4, 0x8a5a3a, '#ffd0a0');
  K.shelf(scene, DINING[0] - 9, 6, DINING[1] - 10.2, 7, 9, 2);
  const lamp = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1.6, 20, 1, true), mat(0xffd34d, { side: THREE.DoubleSide, emissive: 0xffb040, emissiveIntensity: 0.4 })); lamp.position.set(DINING[0], 13.4, DINING[1] - 1); scene.add(lamp);

  // Mia's bedroom
  K.room(scene, BEDROOM[0], BEDROOM[1], { W: 30, D: 22, H: 15, wall: 0xf7c6d9, floor: '#c9a0dc' });
  const bed = new THREE.Group(); bed.position.set(BEDROOM[0] - 9, 0, BEDROOM[1] - 4); scene.add(bed);
  box(bed, 8, 1.8, 12, 0xffffff, 0, 1.6, 0, { r: 0.1 }); box(bed, 8.2, 1.2, 11, 0xb68cf0, 0, 2.7, 0.6, { r: 0.3 });
  box(bed, 8.4, 5, 0.6, 0xffffff, 0, 2.5, -6, { r: 0.1 }); box(bed, 3, 1, 2, 0xffffff, -1.8, 3.6, -4.4, { r: 0.4 }); box(bed, 3, 1, 2, 0xffffff, 1.8, 3.6, -4.4, { r: 0.4 });
  const desk = K.table(scene, BEDROOM[0] + 4.5, BEDROOM[1] - 5.5, { W: 12, D: 6, H: 3.6, color: 0xffffff });
  K.chair(scene, BEDROOM[0] + 4.5, BEDROOM[1] - 0.6, Math.PI, 0xff8fb0);
  K.rug(scene, BEDROOM[0] + 2, BEDROOM[1] + 3, 12, 8, 0xffd34d);
  K.shelf(scene, BEDROOM[0] + 9, 9, BEDROOM[1] - 10.2, 8, 10, 7);
  K.frame(scene, BEDROOM[0] - 3, 9.5, BEDROOM[1] - 10.6, 4, 4, 0xff5c8a, '#c9e7ff');
  // hamster cage with a wheel on the desk
  const cage = new THREE.Group(); cage.position.set(BEDROOM[0] + 4.5, desk.userData.top, BEDROOM[1] - 5.8); scene.add(cage);
  box(cage, 7.6, 0.6, 4.6, 0x3ecf8e, 0, 0.3, 0, { r: 0.1 });
  const barM = mat(0xdde2ea, { metalness: 0.6, roughness: 0.3 });
  for (let k = 0; k <= 18; k++) { const x = -3.7 + k * (7.4 / 18); for (const z of [-2.2, 2.2]) { const b = new THREE.Mesh(geo('bar', () => new THREE.CylinderGeometry(0.035, 0.035, 4.4, 4)), barM); b.position.set(x, 2.8, z); cage.add(b); } }
  for (let k = 0; k <= 10; k++) { const z = -2.2 + k * 0.44; for (const x of [-3.7, 3.7]) { const b = new THREE.Mesh(geo('bar', () => new THREE.CylinderGeometry(0.035, 0.035, 4.4, 4)), barM); b.position.set(x, 2.8, z); cage.add(b); } }
  box(cage, 7.6, 0.3, 4.6, 0x3ecf8e, 0, 5.1, 0, { r: 0.1 });
  const wheel = new THREE.Group(); wheel.position.set(-1.0, 2.5, 0); cage.add(wheel);
  const rungs = new THREE.Group(); wheel.add(rungs);
  for (const z of [-0.75, 0.75]) { const rim = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.1, 8, 40), mat(0xff8fb0, { roughness: 0.4 })); rim.position.z = z; rungs.add(rim); }
  for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2; box(rungs, 0.08, 0.08, 1.5, 0xffffff, Math.cos(a) * 1.88, Math.sin(a) * 1.88, 0, { r: 0.02 }); }
  for (let k = 0; k < 4; k++) { const sp = box(rungs, 3.8, 0.1, 0.1, 0xff8fb0, 0, 0, -0.75, { r: 0.02 }); sp.rotation.z = k * Math.PI / 4; }
  box(cage, 0.3, 2.4, 0.3, 0xdddddd, -1.0, 1.4, -0.95, { r: 0.05 });
  S.wheel = rungs; S.wheelPos = [cage.position.x - 1.0, cage.position.y + 2.5, cage.position.z];
  const wb = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.6, 16), mat(0x2f8fd6)); wb.position.set(2.2, 0.9, 0.8); cage.add(wb);
  // the classroom
  K.room(scene, CLASS[0], CLASS[1], { W: 36, D: 26, H: 16, wall: 0xfff1c9 });
  box(scene, 18, 7.4, 0.3, 0x2f5d4a, CLASS[0] - 4, 8.4, CLASS[1] - 12.6, { r: 0.05 });
  box(scene, 18.8, 8.2, 0.2, 0x8a5a3a, CLASS[0] - 4, 8.4, CLASS[1] - 12.75, { r: 0.05 });
  S.chalk = new THREE.Mesh(new THREE.PlaneGeometry(17, 7), new THREE.MeshStandardMaterial({ map: chalkTex(), transparent: true })); S.chalk.position.set(CLASS[0] - 4, 8.4, CLASS[1] - 12.43); scene.add(S.chalk);
  const tdesk = K.table(scene, CLASS[0] + 9, CLASS[1] - 6.5, { W: 9, D: 4.5, H: 3.6, color: 0x9a6a43 });
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(2.0, 28, 20), new THREE.MeshStandardMaterial({ color: 0xcfefff, transparent: true, opacity: 0.14, roughness: 0.04, metalness: 0.1, depthWrite: false }));
  bowl.position.set(CLASS[0] + 9, tdesk.userData.top + 1.9, CLASS[1] - 6.5); bowl.renderOrder = 3; scene.add(bowl);
  const water = new THREE.Mesh(new THREE.SphereGeometry(1.92, 28, 20, 0, Math.PI * 2, Math.PI * 0.3, Math.PI * 0.7), new THREE.MeshStandardMaterial({ color: 0x6ec6f0, transparent: true, opacity: 0.2, roughness: 0.1, depthWrite: false }));
  water.position.copy(bowl.position); scene.add(water);
  box(scene, 1.6, 0.4, 1.6, 0x3ecf8e, CLASS[0] + 9, tdesk.userData.top + 0.25, CLASS[1] - 6.5, { r: 0.1 });
  S.bowlPos = [bowl.position.x, bowl.position.y, bowl.position.z];
  S.bubbles = [];
  for (let k = 0; k < 6; k++) { const b = new THREE.Mesh(geo('bub', () => new THREE.SphereGeometry(0.12, 8, 6)), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, roughness: 0.1 })); scene.add(b); S.bubbles.push(b); }
  for (let k = 0; k < 6; k++) { const dx = (k % 3 - 1) * 9, dz = Math.floor(k / 3) * 7; K.table(scene, CLASS[0] - 4 + dx, CLASS[1] + dz, { W: 5, D: 3.4, H: 3.5, color: 0xf2c14e }); K.chair(scene, CLASS[0] - 4 + dx, CLASS[1] + dz + 2.6, Math.PI, 0x2f8fd6); }
  K.shelf(scene, CLASS[0] + 11, 10.5, CLASS[1] - 12.4, 8, 12, 9);
  K.frame(scene, CLASS[0] - 15, 9, CLASS[1] - 12.6, 3, 4, 0x2f8fd6, '#ffe9a8');
  // our kitchen
  K.room(scene, KITCHEN[0], KITCHEN[1], { W: 30, D: 22, H: 15, wall: 0xfff3d6 });
  const kt = K.table(scene, KITCHEN[0], KITCHEN[1] - 1, { W: 8, D: 5, H: 3.4, cloth: 0xa9d3ef });
  K.chair(scene, KITCHEN[0], KITCHEN[1] - 5.4, 0, 0x9a6a43);
  box(scene, 12, 4.6, 4, 0xffffff, KITCHEN[0] - 7, 2.3, KITCHEN[1] - 9, { r: 0.08 }); box(scene, 12.2, 0.4, 4.2, 0x6b4630, KITCHEN[0] - 7, 4.7, KITCHEN[1] - 9, { r: 0.05 });
  box(scene, 5, 11, 4, 0xe8eef4, KITCHEN[0] + 10, 5.5, KITCHEN[1] - 9, { r: 0.2, matOpts: { roughness: 0.3 } }); box(scene, 0.3, 3, 0.3, 0x9aa0aa, KITCHEN[0] + 8.2, 7.6, KITCHEN[1] - 6.9, { r: 0.05 });
  const dbox = new THREE.Group(); dbox.position.set(KITCHEN[0] + 1.8, kt.userData.top, KITCHEN[1] - 1.4); scene.add(dbox);
  box(dbox, 3.2, 0.9, 2.4, 0xff8fb0, 0, 0.45, 0, { r: 0.05 });
  for (let k = 0; k < 5; k++) { const d = donut(k % 2 === 0); d.rotation.x = -Math.PI / 2; d.position.set(-1.0 + (k % 3) * 1.0, 1.0, -0.4 + Math.floor(k / 3) * 0.9); dbox.add(d); }
  const lid = box(dbox, 3.2, 0.1, 2.4, 0xff8fb0, 0, 1.6, -1.2, { r: 0.02 }); lid.rotation.x = -1.2;
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.0, 0.12, 24), mat(0xffffff)); plate.position.set(KITCHEN[0] - 0.4, kt.userData.top + 0.06, KITCHEN[1] - 2.4); scene.add(plate);
  const juice = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.35, 1.3, 14), mat(0xffa52e, { roughness: 0.2 })); juice.position.set(KITCHEN[0] - 2.4, kt.userData.top + 0.65, KITCHEN[1] - 1.4); scene.add(juice);

  // characters
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.henderson = mk('henderson', HENDERSON); S.mia = mk('mia', MIA); S.teacher = mk('teacher', TEACHER); S.me = mk('me', ME);
  S.students = KIDS.map((l, i) => mk('s' + i, l));
  S.cat = new Pet({ kind: 'cat', fur: 0xf28c28, belly: 0xfff0dd, ear: 0xf28c28, collar: 0x2f8fd6, scale: 1.0 }); scene.add(S.cat.root); S.chars.cat = S.cat;
  S.hamster = new Hamster({ scale: 0.55 }); scene.add(S.hamster.root); S.chars.hamster = S.hamster;
  S.fish = new Goldfish({ scale: 0.55 }); scene.add(S.fish.root); S.chars.fish = S.fish;
  S.fork = holdIn(S.henderson, fork(), 'R', [0, -2.15, 0.3], [-1.2, 0, 0]);
  S.forkFall = fork(); scene.add(S.forkFall);
  S.donut = holdIn(S.me, donut(true), 'R', [0, -2.15, 0.45], [0, 0, 0]);
  S.burst = K.sparkle(scene);
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); c.setFace(face); return c; };
  S.reset = () => { S.forkFall.visible = false; S.fork.visible = true; S.burst([0, 0, 0], 1, 0); S.bubbles.forEach((b) => { b.visible = false; }); };
  S.reset();
  return S;
}
const bubbleCache = new Map();
function bubbleTex(text) {
  if (bubbleCache.has(text)) return bubbleCache.get(text);
  const t = canvasTex(512, 256, (g) => {
    g.clearRect(0, 0, 512, 256);
    g.fillStyle = '#ffffff'; g.strokeStyle = '#1a1418'; g.lineWidth = 10;
    const r = 60, x0 = 20, y0 = 14, w = 472, h = 176;
    g.beginPath(); g.moveTo(x0 + r, y0); g.arcTo(x0 + w, y0, x0 + w, y0 + h, r); g.arcTo(x0 + w, y0 + h, x0, y0 + h, r);
    g.lineTo(150, y0 + h); g.lineTo(110, 246); g.lineTo(120, y0 + h);
    g.arcTo(x0, y0 + h, x0, y0, r); g.arcTo(x0, y0, x0 + w, y0, r); g.closePath(); g.fill(); g.stroke();
    let size = 96; g.font = `900 ${size}px Montserrat`;
    while (g.measureText(text).width > 420) { size -= 4; g.font = `900 ${size}px Montserrat`; }
    g.fillStyle = '#1a1418'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, y0 + h / 2 + 4);
  });
  bubbleCache.set(text, t); return t;
}
const chalkTex = () => canvasTex(1024, 420, (g) => {
  g.clearRect(0, 0, 1024, 420);
  g.strokeStyle = 'rgba(255,255,255,0.9)'; g.fillStyle = 'rgba(255,255,255,0.92)'; g.lineWidth = 6; g.lineCap = 'round';
  g.font = '800 170px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('GLUB', 330, 140); g.fillText('= ?', 330, 300);
  g.font = '600 48px Montserrat'; g.textAlign = 'left';
  g.fillText('noun?', 640, 110); g.fillText('verb?', 640, 190); g.fillText('feeling?', 640, 270); g.fillText('hello??', 640, 350);
});
