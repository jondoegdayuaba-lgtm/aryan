// Sets for "In This Town - Sir Shelly's One Word" (Part 44), the sequel to Part 15 (every pet says one word in its whole
// life). Built from Part 43's town (Main Street, Grandpa and Grandma's porch, the square with the stage and the bell tower,
// the park with the duck pond). New: Sir Shelly, Grandma's 80-year-old tortoise (white eyebrows, a red bow tie, a faded R
// painted on his shell), baby Shelly and seven-year-old Ruthie for the flashbacks, the big willow on the west shore of the
// pond, the library with the librarian's bunny, the betting board, MISSING posters, Mr. Ortiz's lettuce costume, the
// drone's rock, Sergeant Sniffles' helmet and pineapple, and on the porch Shelly's basket bed, his lettuce bowl and the
// old photo from summer 1953. S.setMood(k): 0 day, 1 sunset, 2 night (continuous).
import * as THREE from 'three';
import { box, mat, geo, canvasTex, rng, clamp, lerp, glowSprite, stars } from '/src/lib.js';
import { Character } from '/src/char.js';
import { Pet } from '/src/animals.js';
import { Crowd, rows, blob } from '/src/crowd.js';
import * as K from '/src/kit.js';

// ---------- looks ----------
export const ME = { roblox: true, skin: 0xf3c9a2, hair: 0x3a2414, hairStyle: 'messy', shirt: 0x2f8fd6, hoodie: true, pants: 0x2a2f3a, jeans: true,
  sneakers: 0xffd34d, sole: 0xffffff, scale: 0.86 };
const ME_SEEK = { ...ME, sash: 0xffd34d };
export const GRANDPA = { roblox: true, skin: 0xf0c8a0, hair: 0xeeeeee, hairStyle: 'short', mustache: 0xf4f4f4, glasses: true, shirt: 0xf2ead8,
  jacket: 0x8a6a4a, pants: 0x6a6a72, shoes: 0x5a3a24, sole: 0x2a1a10, hat: 'cap', hatColor: 0x7a6a58, scale: 0.97 };
// Grandma: the same look as in Part 15 (One Word)
export const GRANDMA = { roblox: true, skin: 0xf3d0b0, hair: 0xdedede, hairStyle: 'bun', glasses: true, shirt: 0xb06fb0, jacket: 0xf6b8cc, buttons: 0xffffff,
  pants: 0x6b5a8a, slippers: 0xff8fb8, scale: 0.94 };
const MAYOR = { roblox: true, skin: 0xf0c8a0, hair: 0x9a9a9a, hairStyle: 'short', mustache: 0x8a8a8a, shirt: 0xffffff, jacket: 0x2b3a67, tie: 0xd9303d,
  sash: 0xe0b030, pants: 0x2b3a67, shoes: 0x1a1a1e, sole: 0x1a1a1e, belly: true, hat: 'tophat', scale: 1.1 };
const BAKER = { roblox: true, skin: 0xe8b48a, hair: 0x3a2a1a, hairStyle: 'short', mustache: 0x3a2a1a, shirt: 0xffffff, apron: 0xf6d6e2, pants: 0xd8d8de,
  shoes: 0xf4f4f4, sole: 0xdddddd, belly: true };
const LEE = { roblox: true, skin: 0xf3d2b0, hair: 0x9a9aa4, hairStyle: 'bun', glasses: true, shirt: 0xff8fa8, jacket: 0xd86a8a, pants: 0x5a4a7a,
  shoes: 0x6b4630, sole: 0x3a2a1e };
const ORTIZ = { roblox: true, skin: 0xc8946a, hair: 0x2a1d14, hairStyle: 'short', mustache: 0x2a1d14, shirt: 0x7a5236, pants: 0x6b4630,
  shoes: 0x4a3020, sole: 0x2a1a10 };
const FIRE = { roblox: true, skin: 0xe3b48b, hair: 0x2b1d14, hairStyle: 'short', shirt: 0x2a2a2e, jacket: 0xc89a3a, jacketStripe: 0xf2f2a0, pants: 0xc89a3a,
  shoes: 0x1a1a1e, sole: 0x1a1a1e, hat: 'helmet', hatColor: 0xd9303d };
const FIRE2 = { ...FIRE, skin: 0x8a5a3a, hair: 0x15110e, mustache: 0x15110e };
const LIBRARIAN44 = { roblox: true, skin: 0xf6d2b0, hair: 0xc8c8c8, hairStyle: 'bob', glasses: true, shirt: 0xf2e3c0, jacket: 0x5e8a4a, buttons: 0xf2c14e,
  pants: 0x5a4a3a, shoes: 0x6b4630, sole: 0x3a2a1e };
const KIDS44 = [
  { roblox: true, tee: true, skin: 0xe8b48a, hair: 0x1c1712, hairStyle: 'spiky', shirt: 0xe0453a, pants: 0x2b3a67, jeans: true, sneakers: 0xffffff, scale: 0.8 },
  { roblox: true, tee: true, skin: 0xf6d2b0, hair: 0xf2c75c, hairStyle: 'ponytail', shirt: 0xb68cf0, pants: 0x2a2a35, sneakers: 0xb68cf0, scale: 0.78 },
  { roblox: true, tee: true, skin: 0x9c6a45, hair: 0x1f1a18, hairStyle: 'afro', shirt: 0x3ecf8e, pants: 0x2f3550, sneakers: 0xffffff, scale: 0.8 },
];
export const RUTHIE = { roblox: true, tee: true, skin: 0xf3d0b0, hair: 0x6a3a1e, hairStyle: 'pigtails', shirt: 0xff8fb8, apron: 0xffffff, pants: 0xff8fb8,
  sneakers: 0xd9303d, sole: 0xffffff, scale: 0.7 };
const NEXT_KID = { roblox: true, tee: true, skin: 0x9c6a45, hair: 0x1f1a18, hairStyle: 'afro', shirt: 0xff6f91, pants: 0x2f3550, sneakers: 0xffffff, sash: 0xffd34d, scale: 0.82 };

// ---------- layout ----------
export const SQ = [-150, -42];          // the town square (plaza centre)
export const CTREE = [-150, -38];       // the counting tree in the middle of the square
export const STAGE = [-150, -62];       // the stage front centre (faces +z), the town hall behind it
export const HALL = [-150, -76];        // town hall front (faces +z); the bell tower rises from its middle
export const BELL = [-150, 47.6, -85];   // the bell (world position of its pivot); the belfry floor is at y 41.4
export const BAKERY = [-95, -22];       // bakery front (faces +z); the giant donut on its roof
export const DONUT = [-95, 25.5, -28];  // the donut's centre (it stands upright, facing +z)
export const CAKE = [-88, -13.5];       // the wedding cake on the sidewalk in front of the bakery
export const LEE_H = [-60, -22];        // Mrs. Lee's house
export const MAILBOX = [-52.5, -11.6];  // her giant mailbox at the curb (door faces +z, the street)
export const ORTIZ_AT = [-33, -12.6];   // Mr. Ortiz, a tree among the trees
export const HOME = [0, -22];           // Grandpa's house (porch, trophies)
export const DOGS = [36, -11];          // the dog in a bigger-dog costume
export const POND = [112, -48];         // the duck pond (radius POND_R)
export const POND_R = 16;
export const BENCH = [112, -29.6];      // THE bench: on the south shore, facing the pond (north, -z)
export const BENCH_RY = Math.PI;
export const SEAT_Y = 0.62;             // root height for someone sitting on it
export const PATH_Z = -24.5;            // the park path that runs behind the bench
export const BRIDGE = [152, -48];       // the little footbridge over the stream (the stream runs along x)
export const TRUCK = [-118, 4.2];       // the fire truck, parked on the street
export const ROCK = [-3.6, -18.6];      // Grandma's rocking chair on the porch (the deck top is y 1.25)
export const ROCK_SEAT = 2.5;          // root height for Grandma sitting in it (the cushion top is y 3.6)
export const LIB = [-198, -22];         // the library (front faces +z)
export const LIBT = [-193.5, -16.8];    // the little table of books by its door, where the bunny sits
export const WILLOW = [90, -46];        // the big willow on the west shore of the duck pond
export const SHELLY_UW = [90.5, -42.0]; // where Sir Shelly sits under it, facing the lawn (+z), inside the curtain
export const BOARD = [-127, -52];       // the betting board in the square
export const BOARD_RY = -0.6;
export const PHOTO_T = [2.5, -21.0];    // the little table right of the door with the old photo on it
export const BED = [4.2, -18.9];        // Sir Shelly's basket bed
export const BOWL = [1.9, -17.65];       // his lettuce bowl
export const PILE = [3.4, -19.6];
export const SH_HOME = [-0.3, -19.6];  // Sir Shelly's spot on the porch, facing the yard (+z)       // the lettuce pile at the end
export const ROCKP = [76, -43];         // the rock the drone finds
export const HELM = [44, -10.4];        // the helmet and the pineapple Sergeant Sniffles finds

// ---------- textures ----------
const paperTex = (flip = false) => canvasTex(512, 384, (g) => {
  g.fillStyle = '#f2efe4'; g.fillRect(0, 0, 512, 384);
  g.fillStyle = '#222'; g.textAlign = 'center';
  if (!flip) {
    g.font = '900 54px serif'; g.fillText('THE DAILY TOWN', 256, 60);
    g.fillRect(24, 76, 464, 5);
    g.font = '900 46px sans-serif'; g.fillText('HIDE & SEEK DAY!', 256, 132);
    g.fillStyle = '#9aa4b0'; g.fillRect(28, 156, 200, 140);
    g.fillStyle = '#5a6470'; g.beginPath(); g.arc(128, 220, 38, 0, 6.3); g.fill();
    g.fillStyle = '#222'; g.font = '700 20px sans-serif'; g.textAlign = 'left';
    g.fillText('Who will find', 250, 180); g.fillText('Grandpa?', 250, 206);
  } else {
    g.font = '900 40px sans-serif'; g.fillText('SPORTS', 256, 56); g.fillRect(24, 70, 464, 4);
    g.font = '900 30px sans-serif'; g.fillText('DUCKS WIN AGAIN', 256, 118);
    g.fillStyle = '#c8b070'; g.fillRect(290, 150, 190, 130);
  }
  g.fillStyle = '#6a6a6a';
  for (let k = 0; k < 9; k++) for (let c = 0; c < 2; c++) { const x = flip ? 28 + c * 132 : 250 + c * 0; if (!flip && c) continue; g.fillRect(flip ? x : 250, (flip ? 160 : 226) + k * 16, flip ? 120 : 230, 7); }
  for (let k = 0; k < 4; k++) g.fillRect(28, 316 + k * 16, 456, 7);
});
const clockTex = () => canvasTex(256, 256, (g) => {
  g.fillStyle = '#fbf6e8'; g.beginPath(); g.arc(128, 128, 120, 0, 6.3); g.fill();
  g.strokeStyle = '#2a2a30'; g.lineWidth = 10; g.stroke();
  g.fillStyle = '#2a2a30';
  for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; g.fillRect(128 + Math.sin(a) * 96 - 5, 128 - Math.cos(a) * 96 - 5, 10, 10); }
});
const bannerTex = () => K.signTex('HIDE & SEEK DAY', { bg: '#ffd34d', fg: '#c0303a', border: '#ffffff', w: 1024, h: 160 });

// ---------- props ----------
function holdIn(c, obj, side = 'R', off = [0, -2.1, 0.25], rot = [0, 0, 0]) {
  const sh = side === 'R' ? c.shR : c.shL;
  obj.position.set(...off); obj.rotation.set(...rot); sh.add(obj); return obj;
}
// an open newspaper (two pages), held in front of whoever it is attached to; returns the group (move its y to raise it)
function newspaper() {
  const g = new THREE.Group();
  for (const s of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 2.3), new THREE.MeshStandardMaterial({ map: paperTex(s > 0), roughness: 0.9, side: THREE.DoubleSide }));
    p.position.set(s * 0.86, 0, -s * 0.08); p.rotation.y = -s * 0.12; p.castShadow = true; g.add(p);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 2.3), new THREE.MeshStandardMaterial({ map: paperTex(s < 0), roughness: 0.9 }));
    back.position.copy(p.position); back.rotation.y = p.rotation.y + Math.PI; back.position.z -= 0.01; g.add(back);
  }
  return g;
}
function magnifier() {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.11, 8, 24), mat(0x2a2a30, { roughness: 0.4 })); ring.position.y = 0.75; g.add(ring);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.6, 24), new THREE.MeshStandardMaterial({ color: 0xcfeaff, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.45, side: THREE.DoubleSide })); lens.position.y = 0.75; g.add(lens);
  box(g, 0.18, 0.9, 0.18, 0x8a5a3a, 0, -0.1, 0, { r: 0.06 });
  return g;
}
function trophy(s = 1, num = null) {
  const g = new THREE.Group(); g.scale.setScalar(s);
  const gold = mat(0xf2c14e, { metalness: 0.75, roughness: 0.22 });
  const cup = new THREE.Mesh(geo('tcup', () => new THREE.CylinderGeometry(1.0, 0.45, 1.6, 20, 1, true)), gold); cup.position.y = 2.2; cup.material.side = THREE.DoubleSide; g.add(cup);
  const stem = new THREE.Mesh(geo('tstem', () => new THREE.CylinderGeometry(0.18, 0.25, 1.0, 10)), gold); stem.position.y = 1.0; g.add(stem);
  const base = new THREE.Mesh(geo('tbase', () => new THREE.CylinderGeometry(0.7, 0.8, 0.5, 16)), gold); base.position.y = 0.25; g.add(base);
  for (const sx of [-1, 1]) { const h = new THREE.Mesh(geo('thandle', () => new THREE.TorusGeometry(0.42, 0.09, 6, 12, Math.PI * 1.2)), gold); h.position.set(sx * 1.05, 2.3, 0); h.rotation.z = sx > 0 ? -Math.PI * 0.6 : Math.PI * 1.6; g.add(h); }
  if (num) { const L = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.7), new THREE.MeshStandardMaterial({ map: K.signTex(num, { bg: '#2b3a67', fg: '#ffd34d', w: 128, h: 90 }), roughness: 0.5 })); L.position.set(0, 2.1, 0.93); L.rotation.x = -0.25; g.add(L); }
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return g;
}
// the baker's WANTED cake: a sheet cake on a table, with an upright fondant plaque: WANTED, Grandpa's face, 50 YEARS
const wantedTex = () => canvasTex(512, 640, (g) => {
  g.fillStyle = '#fff4dc'; g.fillRect(0, 0, 512, 640);
  g.strokeStyle = '#ff7aa8'; g.lineWidth = 22; g.strokeRect(14, 14, 484, 612);
  g.fillStyle = '#c0303a'; g.font = '900 118px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('WANTED', 256, 98);
  // Grandpa, drawn in icing: a blocky head, white hair, the cap, round glasses, a big white mustache
  g.fillStyle = '#7a6a58'; g.fillRect(150, 160, 212, 44); g.fillRect(130, 192, 120, 20);
  g.fillStyle = '#f0c8a0'; g.fillRect(166, 204, 180, 196);
  g.fillStyle = '#eeeeee'; g.fillRect(156, 204, 22, 70); g.fillRect(334, 204, 22, 70);
  g.strokeStyle = '#2a2a30'; g.lineWidth = 9; for (const x of [216, 296]) { g.beginPath(); g.arc(x, 280, 30, 0, 6.283); g.stroke(); }
  g.beginPath(); g.moveTo(246, 280); g.lineTo(266, 280); g.stroke();
  g.fillStyle = '#2a2a30'; for (const x of [216, 296]) { g.beginPath(); g.arc(x, 282, 9, 0, 6.283); g.fill(); }
  g.fillStyle = '#f8f8f8'; g.beginPath(); g.ellipse(256, 344, 74, 26, 0, 0, 6.283); g.fill();
  g.fillStyle = '#c0303a'; g.font = '900 64px sans-serif'; g.fillText('50 YEARS', 256, 470);
  g.fillStyle = '#5a3a24'; g.font = '800 44px sans-serif'; g.fillText('HAVE YOU', 256, 540); g.fillText('SEEN HIM?', 256, 588);
});
function wantedCake(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const icing = mat(0xfffaf4, { roughness: 0.55 }), pink = mat(0xffa8c8, { roughness: 0.5 });
  box(g, 9, 0.4, 5.4, 0xf2f2f2, 0, 3.2, 0, { r: 0.05 }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.35, 3.0, 0.35, 0x9a6a43, sx * 4.1, 1.5, sz * 2.3, { r: 0.05 });
  box(g, 9.4, 2.2, 0.08, 0xffd1e0, 0, 2.3, 2.72, { r: 0.02, cast: false });   // the tablecloth hanging at the front
  box(g, 7.6, 1.6, 4.4, 0xfffaf4, 0, 4.2, 0, { r: 0.25, material: icing });
  for (let k = 0; k < 15; k++) { const d = new THREE.Mesh(geo('cdot', () => new THREE.SphereGeometry(0.16, 8, 6)), pink); d.position.set(-3.5 + k * 0.5, 5.0, 2.2); g.add(d); }
  for (let k = 0; k < 15; k++) { const d = new THREE.Mesh(geo('cdot', () => new THREE.SphereGeometry(0.16, 8, 6)), pink); d.position.set(-3.5 + k * 0.5, 3.45, 2.25); g.add(d); }
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(4.6, 5.75, 0.3), [icing, icing, icing, icing, new THREE.MeshStandardMaterial({ map: wantedTex(), roughness: 0.55 }), icing]);
  plaque.position.set(0, 7.85, 0.2); plaque.rotation.x = -0.12; g.add(plaque);
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return { g, plaque };
}
// the mayor's drone: a quadcopter with four spinning rotors, blinking lights, and a magnifying glass taped underneath
function drone() {
  const g = new THREE.Group();
  box(g, 1.7, 0.55, 1.7, 0xf4f4f4, 0, 0, 0, { r: 0.2 }); box(g, 1.0, 0.32, 1.0, 0x2a2a30, 0, 0.36, 0, { r: 0.12 });
  const cam = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), mat(0x2a2a30, { roughness: 0.3 })); cam.position.set(0, -0.3, 0.75); g.add(cam);
  g.userData.rotors = [];
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const arm = box(g, 1.7, 0.18, 0.24, 0x2a2a30, sx * 0.95, 0.12, sz * 0.95, { r: 0.05 }); arm.rotation.y = sx * sz > 0 ? -Math.PI / 4 : Math.PI / 4;
    box(g, 0.3, 0.4, 0.3, 0x2a2a30, sx * 1.6, 0.25, sz * 1.6, { r: 0.08 });
    const r = new THREE.Group(); r.position.set(sx * 1.6, 0.5, sz * 1.6); g.add(r);
    const blade = new THREE.Mesh(new THREE.CircleGeometry(0.95, 24), new THREE.MeshBasicMaterial({ color: 0xbfc6d0, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false }));
    blade.rotation.x = -Math.PI / 2; r.add(blade); box(r, 1.9, 0.05, 0.16, 0x3a3a42, 0, 0.02, 0, { r: 0.02, cast: false });
    g.userData.rotors.push(r);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshBasicMaterial({ color: sz > 0 ? 0x3ecf8e : 0xff4a4a })); led.position.set(sx * 1.6, 0.02, sz * 1.6); g.add(led);
  }
  const mg = magnifier(); mg.scale.setScalar(1.25); mg.rotation.x = 0.35; mg.position.set(0, -1.7, 0.25); g.add(mg);
  for (const sx of [-1, 1]) box(g, 0.5, 0.14, 0.06, 0xd9c9a0, sx * 0.08, -0.55, 0.15, { r: 0.01 }).rotation.z = sx * 0.6;   // tape
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return g;
}
// Sergeant Sniffles' police cap (sits on a Pet's head)
function policeCap() {
  const g = new THREE.Group();
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.7, 0.5, 20), mat(0x1f3166, { roughness: 0.6 })); crown.position.y = 0.25; g.add(crown);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.18, 20), mat(0x0f1a3a)); band.position.y = 0.06; g.add(band);
  box(g, 1.1, 0.08, 0.55, 0x0f1a3a, 0, -0.02, 0.75, { r: 0.04 });
  const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 6), mat(0xf2c14e, { metalness: 0.7, roughness: 0.25 })); badge.rotation.x = Math.PI / 2; badge.position.set(0, 0.25, 0.75); g.add(badge);
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return g;
}
// Grandma's rocking chair (seat top at y 2.15 + the floor it stands on)
function rockingChair(p, x, y, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g);
  const wood = 0x9a6a43;
  box(g, 2.8, 0.3, 2.6, wood, 0, 2.0, 0, { r: 0.06 });
  box(g, 2.6, 0.25, 2.4, 0xd86a8a, 0, 2.25, 0.05, { r: 0.1 });   // a knitted cushion
  for (let k = 0; k < 5; k++) box(g, 0.3, 3.6, 0.22, wood, -1.0 + k * 0.5, 3.9, -1.25, { r: 0.05 });
  box(g, 2.9, 0.3, 0.3, wood, 0, 5.8, -1.28, { r: 0.06 });
  for (const sx of [-1, 1]) {
    box(g, 0.25, 0.25, 2.4, wood, sx * 1.35, 3.2, -0.1, { r: 0.05 }); box(g, 0.22, 1.1, 0.22, wood, sx * 1.35, 2.65, 1.0, { r: 0.04 });
    for (const sz of [-1, 1]) box(g, 0.24, 1.6, 0.24, wood, sx * 1.2, 1.05, sz * 0.95, { r: 0.04 });
    // a curved runner: an arc of a big ring, centred at its bottom, turned into the chair's side plane
    const rock = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.13, 6, 24, 0.95), mat(wood)); rock.rotation.set(0, Math.PI / 2, -(Math.PI / 2 + 0.475)); rock.position.set(sx * 1.2, 4.42, 0); g.add(rock);
  }
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return g;
}
// one sandwich: two slices of bread, lettuce, cheese, cut into a triangle
function sandwich() {
  const g = new THREE.Group();
  const tri = new THREE.Shape(); tri.moveTo(-0.55, -0.45); tri.lineTo(0.55, -0.45); tri.lineTo(-0.55, 0.55); tri.lineTo(-0.55, -0.45);
  const slab = (h, col, y) => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: h, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.03, bevelSegments: 1 }), mat(col, { roughness: 0.8 })); m.rotation.x = -Math.PI / 2; m.position.y = y; m.castShadow = true; g.add(m); return m; };
  slab(0.16, 0xf2d7a0, 0); slab(0.06, 0x6cc24a, 0.17); slab(0.06, 0xffc83a, 0.24); slab(0.16, 0xf2d7a0, 0.31);
  return g;
}
// Grandma's knitting bag: a striped tote with handles
function knitBag() {
  const g = new THREE.Group();
  const stripes = canvasTex(128, 128, (c) => { for (let k = 0; k < 8; k++) { c.fillStyle = k % 2 ? '#ffd1e0' : '#b06fb0'; c.fillRect(0, k * 16, 128, 16); } });
  const bag = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.5, 0.9), new THREE.MeshStandardMaterial({ map: stripes, roughness: 0.9 })); bag.position.y = 0.75; g.add(bag);
  for (const sx of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.07, 6, 14, Math.PI), mat(0x8a5a3a)); h.position.set(sx * 0.0, 1.5, sx * 0.3); g.add(h); }
  const yarn = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), mat(0x58c4f0, { roughness: 1 })); yarn.position.set(0.45, 1.6, 0); g.add(yarn);
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return g;
}
// the giant wedding cake: { g, top } — top (tier 3 + topper) can lift off
function weddingCake(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const icing = mat(0xfffaf4, { roughness: 0.55 }), pink = mat(0xffa8c8, { roughness: 0.5 }), silver = mat(0xdfe3ea, { metalness: 0.6, roughness: 0.3 });
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(3.9, 3.6, 0.5, 40), silver); stand.position.y = 0.25; g.add(stand);
  const tier = (parent, r, h, y) => {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 40), icing); c.position.y = y + h / 2; parent.add(c);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.16, 8, 48), pink); rim.rotation.x = Math.PI / 2; rim.position.y = y + h; parent.add(rim);
    const rim2 = new THREE.Mesh(new THREE.TorusGeometry(r + 0.02, 0.13, 8, 48), pink); rim2.rotation.x = Math.PI / 2; rim2.position.y = y + 0.1; parent.add(rim2);
    for (let k = 0; k < Math.round(r * 6); k++) { const a = k / Math.round(r * 6) * Math.PI * 2; const d = new THREE.Mesh(geo('cdot', () => new THREE.SphereGeometry(0.16, 8, 6)), pink); d.position.set(Math.cos(a) * (r + 0.05), y + h * 0.55, Math.sin(a) * (r + 0.05)); parent.add(d); }
    return c;
  };
  tier(g, 3.4, 2.6, 0.5); tier(g, 2.55, 2.5, 3.1);
  const top = new THREE.Group(); top.position.y = 5.6; g.add(top);
  tier(top, 1.75, 1.7, 0);
  // the topper: a little couple under an arch
  const arch = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.08, 6, 20, Math.PI), pink); arch.position.y = 1.7; top.add(arch);
  box(top, 0.42, 0.9, 0.3, 0x1a1a1e, -0.3, 2.15, 0, { r: 0.08 }); box(top, 0.34, 0.34, 0.3, 0xf0c8a0, -0.3, 2.78, 0, { r: 0.1 });
  const dress = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.95, 12), icing); dress.position.set(0.3, 2.18, 0); top.add(dress); box(top, 0.32, 0.32, 0.3, 0xf0c8a0, 0.3, 2.8, 0, { r: 0.1 });
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return { g, top };
}
// Mrs. Lee's big blue mailbox on a brick pillar; { g, door } (door hinges at its bottom edge, opens toward +z)
function bigMailbox(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  box(g, 2.9, 3.4, 2.9, 0xffffff, 0, 1.7, 0, { r: 0.06, material: new THREE.MeshStandardMaterial({ map: K.brickTex(), color: 0xe89a7a, roughness: 0.85 }) });
  box(g, 3.2, 0.3, 3.2, 0xd8d2c6, 0, 3.5, 0, { r: 0.05 });
  const blue = mat(0x2f5d8a, { roughness: 0.4 });
  // an open-fronted shell (walls, floor, back, rounded roof) so you can see in when the door opens
  const blueD = mat(0x2f5d8a, { roughness: 0.4, side: THREE.DoubleSide });
  for (const sx of [-1, 1]) box(g, 0.12, 1.6, 4.6, 0, sx * 1.34, 4.45, 0, { r: 0.02, material: blue });
  box(g, 2.8, 0.12, 4.6, 0, 0, 3.71, 0, { r: 0.02, material: blue });
  box(g, 2.8, 3.0, 0.12, 0, 0, 5.0, -2.24, { r: 0.02, material: blue });
  const dg = new THREE.CylinderGeometry(1.4, 1.4, 4.6, 24, 1, true, Math.PI / 2, Math.PI); dg.rotateX(Math.PI / 2);
  const dome = new THREE.Mesh(dg, blueD); dome.position.set(0, 5.25, 0); dome.castShadow = true; g.add(dome);
  const backCap = new THREE.Mesh(new THREE.CircleGeometry(1.4, 24, 0, Math.PI), blue); backCap.position.set(0, 5.25, -2.25); backCap.rotation.y = Math.PI; g.add(backCap);
  // the dark inside
  box(g, 2.5, 2.8, 0.06, 0x14181e, 0, 5.0, -2.12, { r: 0.01, cast: false });
  const door = new THREE.Group(); door.position.set(0, 3.65, 2.33); g.add(door);
  box(door, 2.84, 1.6, 0.12, 0, 0, 0.8, 0, { r: 0.03, material: blue });
  const dt = new THREE.Mesh(new THREE.CircleGeometry(1.42, 24, 0, Math.PI), blue); dt.position.set(0, 1.6, 0.0); door.add(dt);
  box(door, 0.6, 0.25, 0.3, 0xdfe3ea, 0, 2.3, 0.15, { r: 0.08, matOpts: { metalness: 0.6, roughness: 0.3 } });
  const flag = new THREE.Group(); flag.position.set(1.5, 4.6, 0.6); g.add(flag);
  box(flag, 0.12, 1.8, 0.4, 0xe0453a, 0, 0.7, 0, { r: 0.03 }); box(flag, 0.12, 0.6, 1.0, 0xe0453a, 0, 1.4, 0.4, { r: 0.03 });
  const L = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.5), new THREE.MeshStandardMaterial({ map: K.signTex('LEE', { bg: '#2f5d8a', fg: '#ffffff', w: 256, h: 72 }) })); L.position.set(-1.42, 4.4, 0.6); L.rotation.y = -Math.PI / 2; g.add(L);
  return { g, door, flag };
}
// a duck (about 1.6 long, faces +z): mallard drake or a plain hen
function duck(kind = 0) {
  const g = new THREE.Group();
  const bodyC = kind === 2 ? 0xffffff : kind === 1 ? 0xa88a62 : 0xb8b8b0;
  const b = new THREE.Mesh(geo('dbody', () => new THREE.SphereGeometry(0.7, 16, 12)), mat(bodyC, { roughness: 0.7 })); b.scale.set(0.85, 0.62, 1.25); b.position.y = 0.32; g.add(b);
  const tail = new THREE.Mesh(geo('dtail', () => new THREE.ConeGeometry(0.28, 0.6, 8)), mat(kind === 0 ? 0x2a2a2a : bodyC)); tail.rotation.x = -2.1; tail.position.set(0, 0.55, -0.85); g.add(tail);
  const head = new THREE.Group(); head.position.set(0, 0.95, 0.62); g.add(head);
  const hc = kind === 0 ? 0x1f7a3a : kind === 2 ? 0xffffff : 0x9a7c56;
  const h = new THREE.Mesh(geo('dhead', () => new THREE.SphereGeometry(0.36, 14, 10)), mat(hc, { roughness: 0.4, metalness: kind === 0 ? 0.3 : 0 })); head.add(h);
  if (kind === 0) { const ring = new THREE.Mesh(geo('dring', () => new THREE.TorusGeometry(0.24, 0.06, 6, 16)), mat(0xffffff)); ring.rotation.x = Math.PI / 2; ring.position.y = -0.3; head.add(ring); }
  const beak = new THREE.Mesh(geo('dbeak', () => new THREE.BoxGeometry(0.3, 0.1, 0.42)), mat(0xf2a11f, { roughness: 0.5 })); beak.position.set(0, -0.06, 0.42); head.add(beak);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(geo('deye', () => new THREE.SphereGeometry(0.06, 6, 5)), mat(0x111111)); e.position.set(s * 0.25, 0.08, 0.22); head.add(e); }
  g.userData.head = head;
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return g;
}
function bird() {
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8), mat(0x3f8fe0, { roughness: 0.5 })); b.scale.set(0.9, 0.85, 1.2); g.add(b);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), mat(0xf6e8c8)); belly.position.set(0, -0.08, 0.12); g.add(belly);
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), mat(0x3f8fe0)); h.position.set(0, 0.28, 0.25); g.add(h);
  const bk = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.2, 6), mat(0xf2a11f)); bk.rotation.x = Math.PI / 2; bk.position.set(0, 0.26, 0.5); g.add(bk);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 5), mat(0x111111)); e.position.set(s * 0.13, 0.33, 0.4); g.add(e); }
  g.userData.wings = [-1, 1].map((s) => { const w = new THREE.Group(); w.position.set(s * 0.25, 0.05, 0); g.add(w); box(w, 0.5, 0.06, 0.42, 0x2f6fc0, s * 0.25, 0, 0, { r: 0.02 }); return w; });
  return g;
}
function fireTruck(p, x, z, ry = Math.PI / 2) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  const red = mat(0xd9303d, { roughness: 0.35, metalness: 0.15 });
  box(g, 5.6, 4.2, 15, 0, 0, 3.4, -1.5, { r: 0.25, material: red });
  box(g, 5.4, 4.4, 4.6, 0, 0, 3.6, 8.4, { r: 0.4, material: red });
  box(g, 5.0, 1.8, 0.2, 0, 0, 4.6, 10.72, { r: 0.05, material: mat(0x23344d, { roughness: 0.1 }) });
  box(g, 5.8, 0.6, 20, 0xdfe3ea, 0, 1.5, 0.6, { r: 0.1, matOpts: { metalness: 0.5, roughness: 0.3 } });
  for (const s of [-1, 1]) box(g, 0.2, 0.5, 14, 0xffffff, s * 2.85, 3.4, -1.5, { r: 0.05 });
  const lad = new THREE.Group(); lad.position.set(0, 5.75, -1.5); g.add(lad);
  for (const s of [-1, 1]) box(lad, 0.25, 0.25, 15, 0xdfe3ea, s * 1.1, 0, 0, { r: 0.05 });
  for (let k = 0; k < 14; k++) box(lad, 2.2, 0.15, 0.15, 0xdfe3ea, 0, 0, -6.8 + k * 1.05, { r: 0.03 });
  box(g, 1.6, 0.5, 0.7, 0xff3030, 0, 6.05, 8.0, { r: 0.15, matOpts: { emissive: new THREE.Color(0xff2020), emissiveIntensity: 0.4 } });
  for (const s of [-1, 1]) for (const sz of [-6.5, 7.6]) { const w = new THREE.Mesh(geo('ftwheel', () => new THREE.CylinderGeometry(1.3, 1.3, 0.9, 18)), mat(0x1a1a1e, { roughness: 0.8 })); w.rotation.z = Math.PI / 2; w.position.set(s * 2.75, 1.3, sz); g.add(w); }
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return g;
}
function bellTowerHall(p, S) {
  const [hx, hz] = HALL;
  const g = new THREE.Group(); g.position.set(hx, 0, hz); p.add(g);
  const wall = new THREE.MeshStandardMaterial({ color: 0xf2e6d0, map: K.sidingTex(), roughness: 0.8 });
  const trim = mat(0xffffff, { roughness: 0.5 });
  box(g, 46, 18, 18, 0, 0, 9, -9, { r: 0.1, material: wall });
  box(g, 48, 1.2, 19.5, 0, 0, 18.4, -9, { r: 0.1, material: trim });
  for (let k = -4; k <= 4; k++) if (Math.abs(k) > 0) { box(g, 3.2, 6.0, 0.3, 0x9fd3f2, k * 5, 9.5, 0.1, { r: 0.04, matOpts: { roughness: 0.1 } }); box(g, 3.8, 0.4, 0.6, 0xffffff, k * 5, 6.3, 0.3, { r: 0.03 }); }
  for (let k = -3; k <= 3; k++) { const c = new THREE.Mesh(geo('col', () => new THREE.CylinderGeometry(0.6, 0.7, 13, 14)), trim); c.position.set(k * 3.2, 6.6, 2.4); c.castShadow = true; g.add(c); }
  box(g, 26, 1.4, 6, 0, 0, 13.6, 1.4, { r: 0.08, material: trim });
  const ped = new THREE.Shape(); ped.moveTo(-13.5, 0); ped.lineTo(13.5, 0); ped.lineTo(0, 4.4); ped.lineTo(-13.5, 0);
  const pm = new THREE.Mesh(new THREE.ExtrudeGeometry(ped, { depth: 6, bevelEnabled: false }), trim); pm.position.set(0, 14.3, -1.6); pm.castShadow = true; g.add(pm);
  box(g, 6, 7, 0.4, 0x7a4a2a, 0, 3.5, 0.2, { r: 0.04 });
  K.signBoard(g, 'TOWN HALL', 0, 11.4, 4.45, 12, 1.8, { bg: '#2b3a67', fg: '#ffd34d' });
  // the tower
  const tw = new THREE.Group(); tw.position.set(0, 0, -9); g.add(tw);
  box(tw, 10, 22, 10, 0, 0, 29, 0, { r: 0.1, material: wall });
  box(tw, 11, 1, 11, 0, 0, 40.4, 0, { r: 0.05, material: trim });
  const cl = new THREE.Mesh(new THREE.CircleGeometry(3.0, 32), new THREE.MeshStandardMaterial({ map: clockTex(), roughness: 0.5 })); cl.position.set(0, 32, 5.06); tw.add(cl);
  S.handH = box(tw, 0.3, 1.8, 0.1, 0x2a2a30, 0, 32, 5.15, { r: 0.04 }); S.handM = box(tw, 0.22, 2.5, 0.1, 0x2a2a30, 0, 32, 5.2, { r: 0.04 });
  for (const h of [S.handH, S.handM]) h.geometry.translate(0, h === S.handH ? 0.75 : 1.1, 0);
  // the open belfry: four corner posts, the bell inside
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(tw, 1.6, 8, 1.6, 0, sx * 4.2, 45, sz * 4.2, { r: 0.05, material: trim });
  for (const s of [-1, 1]) { box(tw, 10, 0.8, 1.2, 0, 0, 41.3, s * 4.4, { r: 0.05, material: trim }); box(tw, 1.2, 0.8, 10, 0, s * 4.4, 41.3, 0, { r: 0.05, material: trim }); }
  box(tw, 11, 1, 11, 0, 0, 49.4, 0, { r: 0.05, material: trim });
  const roof = new THREE.Mesh(new THREE.ConeGeometry(8.2, 9, 4), mat(0x3d6b8f, { roughness: 0.7, flatShading: true })); roof.position.y = 54.4; roof.rotation.y = Math.PI / 4; roof.castShadow = true; tw.add(roof);
  box(tw, 0.3, 3, 0.3, 0xf2c14e, 0, 60, 0, { r: 0.05 });
  // floor of the belfry (where I stand to look out)
  box(tw, 9, 0.4, 9, 0x8a6a4a, 0, 41.2, 0, { r: 0.04 });
  const bellPivot = new THREE.Group(); bellPivot.position.set(0, 47.6, 0); tw.add(bellPivot);
  const prof = []; for (let k = 0; k <= 12; k++) { const t = k / 12; prof.push(new THREE.Vector2(0.6 + 1.9 * Math.pow(t, 1.8) + (t > 0.9 ? (t - 0.9) * 3 : 0), -t * 3.4)); }
  const bellM = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), new THREE.MeshStandardMaterial({ color: 0xd9a83a, metalness: 0.8, roughness: 0.25, side: THREE.DoubleSide })); bellM.position.y = -0.2; bellM.castShadow = true; bellPivot.add(bellM);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.62, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), bellM.material); cap.position.y = -0.2; bellPivot.add(cap);
  const clap = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 8), mat(0x6a5a3a, { metalness: 0.5 })); clap.position.y = -3.1; bellPivot.add(clap);
  box(bellPivot, 6, 0.5, 0.5, 0x5a3a24, 0, 0.3, 0, { r: 0.05 });
  S.bell = bellPivot;
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return g;
}

// ---------- the town ----------
function mainStreet(p, S) {
  K.roadX(p, -240, 240, 0, { w: 14, walk: 5 });
  const sid = [0xf5b9c6, 0xb9e2b2, 0xe7e1f4, 0xa9d3ef, 0xf0c7a0, 0xffffff, 0xd9c4f0];
  const roofs = [0xb5473a, 0x4a4e69, 0x7a4b3a, 0x3d6b8f, 0x5a7a3a];
  const doors = [0xd94a3d, 0x2a9d8f, 0x3b6fd1, 0x2e8b57, 0xf28c28, 0x8e44ad];
  const sh = [0x2f5d8a, 0x9b2f2f, 0x2e6b48, null, 0x5a4a8a];
  S.winMats = []; S.lampMats = [];
  const keep = (h) => { S.winMats.push(h.winMat); S.lampMats.push(h.lampMat); return h; };
  let i = 0;
  for (const x of [-230, LEE_H[0], -28, HOME[0], 32, 64]) {
    const o = { x, z: -22, siding: sid[i % sid.length], roof: roofs[(i * 3) % roofs.length], door: doors[(i * 5) % doors.length], shutter: sh[i % sh.length], seed: 40 + i };
    if (x === HOME[0]) Object.assign(o, { siding: 0xa9d3ef, roof: 0x7a4b3a, door: 0xd94a3d, shutter: 0x2f5d8a, porch: true, seed: 3 });
    if (x === LEE_H[0]) Object.assign(o, { siding: 0xf5b9c6, roof: 0x4a4e69, door: 0x2a9d8f, shutter: 0x9b2f2f, seed: 5 });
    const h = keep(K.cottage(p, o));
    if (x === HOME[0]) S.home = h;
    i++;
  }
  for (const x of [-222, -190, -158, -126, -94, -62, -30, 2, 34, 66, 98, 130, 162]) keep(K.cottage(p, { x, z: 22, ry: Math.PI, siding: sid[(i + 2) % sid.length], roof: roofs[(i * 2) % roofs.length], door: doors[(i * 3) % doors.length], shutter: sh[(i + 1) % sh.length], seed: 60 + i++ }));
  // the library
  K.shop(p, { x: LIB[0], z: LIB[1], W: 24, H: 17, D: 16, wall: 0xdce8f6, awning: [0x2f5d8a, 0xffffff], sign: 'LIBRARY', signBg: '#2f5d8a', signFg: '#ffffff' });
  K.signBoard(p, 'QUIET PLEASE', LIB[0] - 7.5, 9.2, LIB[1] + 0.35, 5.2, 1.1, { bg: '#ffffff', fg: '#2f5d8a', border: '#2f5d8a' });
  K.rug(p, LIB[0] - 1, LIB[1] + 7, 9, 6, 0xffd34d);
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
  S.cake = weddingCake(p, CAKE[0], CAKE[1]); S.cake.g.visible = false;   // (Part 19's wedding cake; this year: the WANTED cake)
  S.wanted = wantedCake(p, CAKE[0], CAKE[1]);
  // Mrs. Lee's mailbox
  S.mail = bigMailbox(p, MAILBOX[0], MAILBOX[1]);
  // Mr. Ortiz's row of trees (he stands in the gap at ORTIZ_AT)
  for (const [x, s, k] of [[-44, 1.05, 2], [-22, 1.0, 3], [-12, 0.95, 1]]) K.leafyTree(p, x, -12.8, s, k);
  // Grandpa's porch: 50 little trophies on three shelves, and Grandma's rocking chair
  const [hx, hz] = HOME;
  S.chair = rockingChair(p, ROCK[0], 1.25, ROCK[1], 0.25);
  S.trophies = new THREE.Group(); p.add(S.trophies);
  for (let r = 0; r < 3; r++) {
    box(S.trophies, 11, 0.3, 1.2, 0xf7f5ef, hx, 2.0 + r * 1.55, hz + 0.9 + r * 0.0, { r: 0.04 });
    for (let k = 0; k < (r === 2 ? 16 : 17); k++) { const t = trophy(0.22); t.position.set(hx - 5.1 + k * 0.64 + (r === 2 ? 0.32 : 0), 2.15 + r * 1.55, hz + 0.9); S.trophies.add(t); }
  }
  for (const sx of [-1, 1]) box(S.trophies, 0.3, 5, 0.3, 0xf7f5ef, hx + sx * 5.5, 3.6, hz + 0.9, { r: 0.04 });
  for (const x of [-12.2, -9.6, -7.0]) K.bush(p, hx + x, hz + 6.0, 1.25, 0x4fae45);
  porch44(p, S);
  // street furniture
  for (const x of [-210, -176, -130, -76, -40, 14, 48, 84]) S.lampMats.push(K.lampPost(p, x, -8.8));
  for (const x of [-200, -160, -110, -70, -20, 20, 60, 100, 140]) S.lampMats.push(K.lampPost(p, x, 8.8));
  for (const [x, s, k] of [[-216, 1.2, 1], [-180, 1.0, 2], [-120, 1.0, 1], [-72, 1.1, 3], [10, 1.0, 1], [50, 1.2, 2], [76, 1.0, 3]]) K.leafyTree(p, x, -12.8, s, k);
  for (const [x, s] of [[-214, 1.1], [-178, 1.0], [-142, 1.2], [-110, 1.0], [-78, 1.1], [-46, 1.0], [-14, 1.1], [18, 1.0], [50, 1.1], [82, 1.0], [114, 1.1], [146, 1.0]]) K.leafyTree(p, x, 12.6, s, 4);
  K.car(p, 70, -4.2, Math.PI / 2, 0x3ecf8e); K.car(p, -200, 4.0, -Math.PI / 2, 0xffd34d); K.car(p, 120, 4.0, -Math.PI / 2, 0xe0453a);
  K.hydrant(p, -112, 9.4); K.hydrant(p, 26, -9.2);
  S.truck = fireTruck(p, TRUCK[0], TRUCK[1], -Math.PI / 2);
  K.mailbox(p, hx + 4.2, -11.2, 0, 0xe0453a);
}
function townSquare(p, S) {
  const [sx, sz] = SQ;
  const pl = new THREE.Mesh(new THREE.CylinderGeometry(32, 32, 0.3, 64), new THREE.MeshStandardMaterial({ map: K.tileTex(10), color: 0xf2e8d8, roughness: 0.85 }));
  pl.position.set(sx, 0.15, sz); pl.receiveShadow = true; p.add(pl);
  const walk = new THREE.Mesh(new THREE.BoxGeometry(14, 0.3, 30), new THREE.MeshStandardMaterial({ map: K.tileTex(6), color: 0xf2e8d8, roughness: 0.85 }));
  walk.position.set(sx, 0.14, -14); walk.receiveShadow = true; p.add(walk);
  // the counting tree: a big old oak with a round bench
  const [tx, tz] = CTREE;
  S.oak = K.leafyTree(p, tx, tz, 1.75, 11);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 0.4, 24, 1, true), mat(0x9a6a43, { side: THREE.DoubleSide })); ring.position.set(tx, 1.7, tz); p.add(ring);
  const seat = new THREE.Mesh(new THREE.RingGeometry(1.9, 3.4, 24), mat(0x9a6a43, { side: THREE.DoubleSide })); seat.rotation.x = -Math.PI / 2; seat.position.set(tx, 1.9, tz); p.add(seat);
  // the stage in front of the town hall
  K.stage(p, STAGE[0], STAGE[1] - 5, { W: 22, D: 10, H: 2.4, back: 0x2f8fd6 });
  S.banNow = K.signBoard(p, 'HAPPY 80TH, SIR SHELLY!', STAGE[0], 2.4 + 13.6, STAGE[1] - 5 - 5 + 1.1, 22 * 0.78, 3.6, { bg: '#ffd34d', fg: '#2f6b2a', border: '#ffffff' });
  S.banFair = K.signBoard(p, 'SUMMER FAIR', STAGE[0], 2.4 + 13.6, STAGE[1] - 5 - 5 + 1.12, 22 * 0.72, 3.6, { bg: '#ffd34d', fg: '#c0303a', border: '#ffffff' });
  bettingBoard44(p, S);
  S.podium = K.podium(p, STAGE[0] + 4, STAGE[1] - 4, 0); S.podium.position.y = 2.4;
  bellTowerHall(p, S);
  K.bunting(p, [sx - 30, 10, sz + 8], [sx - 11, 11.5, sz - 20]); K.bunting(p, [sx + 11, 11.5, sz - 20], [sx + 30, 10, sz + 8]);
  K.bunting(p, [sx - 30, 10, sz + 8], [sx - 8, 9, sz + 26]); K.bunting(p, [sx + 8, 9, sz + 26], [sx + 30, 10, sz + 8]);
  for (const a of [0.4, 1.1, 2.0, 2.7, 3.5, 5.9]) S.lampMats.push(K.lampPost(p, sx + Math.cos(a) * 31, sz + Math.sin(a) * 31));
  for (const [x, z] of [[-188, -60], [-112, -60], [-190, -20], [-110, -22]]) K.leafyTree(p, x, z, 1.1, 5);
  S.squareSpots = rows({ cx: sx, cz: sz - 6, cols: 10, nrows: 4, dx: 3.4, dz: 3.6, jitter: 0.9, seed: 21, skip: (x, z) => Math.hypot(x - tx, z - tz) < 5 });
}
function park(p, S) {
  const [px, pz] = POND;
  // lawn a shade greener, the pond, its stone rim, reeds and lily pads
  const lawn = new THREE.Mesh(new THREE.CircleGeometry(58, 48), mat(0x6cc257, { roughness: 0.95 })); lawn.rotation.x = -Math.PI / 2; lawn.position.set(px + 10, 0.03, pz + 2); lawn.receiveShadow = true; p.add(lawn);
  S.waterMat = new THREE.MeshStandardMaterial({ color: 0x3aa0d8, roughness: 0.08, metalness: 0.15 });
  const water = new THREE.Mesh(new THREE.CircleGeometry(POND_R, 64), S.waterMat); water.rotation.x = -Math.PI / 2; water.position.set(px, 0.22, pz); water.receiveShadow = true; p.add(water);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(POND_R + 0.4, 0.7, 8, 64), mat(0xb8b0a4, { roughness: 0.9, flatShading: true })); rim.rotation.x = Math.PI / 2; rim.position.set(px, 0.25, pz); rim.scale.z = 0.5; rim.receiveShadow = true; p.add(rim);
  const r = rng(9);
  for (let k = 0; k < 14; k++) { const a = r() * 6.283, d = r() * (POND_R - 4); const lp = new THREE.Mesh(geo('lily', () => new THREE.CircleGeometry(0.9, 14, 0.3, 5.9)), mat(0x4fae45, { roughness: 0.7 })); lp.rotation.x = -Math.PI / 2; lp.position.set(px + Math.cos(a) * d, 0.27, pz + Math.sin(a) * d); p.add(lp); if (k % 4 === 0) { const f = new THREE.Mesh(geo('lilyF', () => new THREE.SphereGeometry(0.3, 8, 6)), mat(0xffb3d1)); f.position.set(lp.position.x, 0.4, lp.position.z); p.add(f); } }
  for (let k = 0; k < 40; k++) { const a = 3.6 + r() * 2.4, d = POND_R + 0.2 + r() * 1.2; const rd = box(p, 0.14, 1.6 + r() * 1.6, 0.14, 0x5a9a3a, px + Math.cos(a) * d, 1.0, pz + Math.sin(a) * d, { r: 0.03, cast: false }); rd.rotation.z = (r() - 0.5) * 0.3; }
  // the stream to the east and its little arched footbridge
  const st = new THREE.Mesh(new THREE.PlaneGeometry(52, 5.2), S.waterMat); st.rotation.x = -Math.PI / 2; st.position.set(px + POND_R + 24, 0.2, pz); p.add(st);
  for (const s of [-1, 1]) { const bank = box(p, 52, 0.8, 0.9, 0xb8b0a4, px + POND_R + 24, 0.3, pz + s * 2.9, { r: 0.2, cast: false }); void bank; }
  { const [bx, bz] = BRIDGE; const b = new THREE.Group(); b.position.set(bx, 0, bz); p.add(b); S.bridge = b;
    const wood = new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xd8a070, roughness: 0.7 });
    for (let k = 0; k < 13; k++) { const t = k / 12, y = 0.6 + Math.sin(Math.PI * t) * 2.2, zz = -6 + t * 12; const pl2 = box(b, 4.4, 0.3, 1.0, 0, 0, y, zz, { r: 0.04, material: wood }); pl2.rotation.x = -Math.cos(Math.PI * t) * 0.5; }
    for (const s of [-1, 1]) {
      const pts = []; for (let k = 0; k <= 12; k++) { const t = k / 12; pts.push(new THREE.Vector3(s * 2.2, 2.6 + Math.sin(Math.PI * t) * 2.2, -6 + t * 12)); }
      b.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.16, 6), mat(0xe0453a, { roughness: 0.5 })));
      for (let k = 0; k <= 4; k++) { const t = k / 4; box(b, 0.25, 2.0, 0.25, 0xe0453a, s * 2.2, 1.6 + Math.sin(Math.PI * t) * 2.2, -6 + t * 12, { r: 0.05 }); }
    }
    b.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); }
  // the path behind the bench, and THE bench
  const path = new THREE.Mesh(new THREE.BoxGeometry(110, 0.12, 4.2), new THREE.MeshStandardMaterial({ map: K.tileTex(8), color: 0xe8dcc6, roughness: 0.9 }));
  path.position.set(px + 4, 0.08, PATH_Z); path.receiveShadow = true; p.add(path);
  const lnk = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.12, 13), path.material); lnk.position.set(px - 40, 0.08, PATH_Z + 8); p.add(lnk);
  S.bench = K.bench(p, BENCH[0], BENCH[1], BENCH_RY, 0x2e7a4a);
  S.bench.scale.set(1.2, 1, 1);
  // a folded newspaper that lies on the bench after the reveal
  S.folded = new THREE.Group(); p.add(S.folded); S.folded.visible = false;
  { const f = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.14, 1.0), [mat(0xe8e4d8), mat(0xe8e4d8), new THREE.MeshStandardMaterial({ map: paperTex(false), roughness: 0.9 }), mat(0xe8e4d8), mat(0xe8e4d8), mat(0xe8e4d8)]); f.position.y = 0.07; f.castShadow = true; S.folded.add(f); }
  K.bench(p, POND[0] - 30, PATH_Z - 4.5, BENCH_RY + 0.5, 0x2e7a4a); K.bench(p, POND[0] + 30, PATH_Z - 4.5, BENCH_RY - 0.5, 0x2e7a4a);
  S.parkLamps = [];
  for (const [x, z] of [[px - 20, PATH_Z + 2.8], [px + 20, PATH_Z + 2.8], [px + 44, PATH_Z + 2.8], [px - 44, PATH_Z + 2.8], [px - 18, pz - 22], [px + 18, pz - 22]]) {
    S.lampMats.push(K.lampPost(p, x, z)); S.parkLamps.push([x, 12, z]);
  }
  for (const [x, z, s, k] of [[px - 26, pz - 30, 1.1, 2], [px + 2, pz - 30, 1.3, 3], [px + 30, pz - 22, 1.0, 1], [px + 46, pz + 14, 1.2, 2], [px - 46, pz + 10, 1.0, 3], [px + 60, pz - 8, 1.1, 1]]) K.leafyTree(p, x, z, s, k);
  S.willow = willow(p, WILLOW[0], WILLOW[1], 1.0, Math.PI / 2); K.leafyTree(p, px + 26, pz + 2, 1.0, 8, 'blossom');
  for (const [x, z] of [[px - 8, PATH_Z + 2.6], [px + 9, PATH_Z + 2.6]]) K.bush(p, x, z, 0.9, 0x5dbb4f, 0xff5c8a);
  K.flowerBed(p, px - 14, PATH_Z + 3.2, 6, 1.2); K.flowerBed(p, px + 15, PATH_Z + 3.2, 6, 1.2);
}

// ===================== new for Part 44 =====================
const TXC = new Map();
const TX44 = (k, f) => { if (!TXC.has(k)) TXC.set(k, f()); return TXC.get(k); };
const lm44 = (c, o = {}) => mat(c, { roughness: 0.85, ...o });

// ---------- Sir Shelly, Grandma's 80-year-old tortoise ----------
// the shell: rows of scutes (u goes round the dome, v from the top down to the rim)
const shellTex = (young) => TX44('shell' + young, () => canvasTex(1024, 512, (g) => {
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
// the faded R that Grandma painted when she was seven
const rTex = () => TX44('rdecal', () => canvasTex(256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  g.font = '900 210px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = 'rgba(246,234,196,0.86)'; g.fillText('R', 128, 136);
  g.globalCompositeOperation = 'destination-out'; const r = rng(11);   // worn paint: little gaps and streaks
  for (let k = 0; k < 140; k++) { g.globalAlpha = 0.3 + r() * 0.5; g.fillRect(r() * 256, r() * 256, 2 + r() * 10, 1 + r() * 4); }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}));
// the face on the front of his head: old sleepy eyes, a beak of a mouth
const TFACE = {
  neutral: { lid: 0.45, m: 'line' }, blink: { lid: 1, m: 'line' }, sleep: { lid: 1, m: 'smile' }, talk: { lid: 0.32, m: 'open' },
  smile: { lid: 0.38, m: 'smile', blush: true }, teary: { lid: 0.3, m: 'smile', tears: true, blush: true }, tearyTalk: { lid: 0.3, m: 'open', tears: true, blush: true },
  wide: { lid: 0, m: 'o' }, up: { lid: 0.22, m: 'line', py: -13 }, upSmile: { lid: 0.22, m: 'smile', py: -13, blush: true }, upTalk: { lid: 0.2, m: 'open', py: -13 },
  upTalkSoft: { lid: 0.35, m: 'small', py: -13, tears: true }, munch: { lid: 0.55, m: 'chew', blush: true }, yawn: { lid: 0.85, m: 'yawn' }, look: { lid: 0.4, m: 'line', px: 14 },
  baby: { lid: 0.05, m: 'smile', blush: true, big: true }, babyWide: { lid: 0, m: 'o', big: true },
};
const tortFace = (k) => TX44('tf' + k, () => canvasTex(256, 220, (g) => {
  const E = TFACE[k] || TFACE.neutral;
  g.fillStyle = '#a3bd6c'; g.fillRect(0, 0, 256, 220);
  g.strokeStyle = 'rgba(70,90,35,0.35)'; g.lineWidth = 4;
  if (!E.big) for (const [y, w] of [[34, 50], [46, 36]]) { g.beginPath(); g.moveTo(128 - w, y); g.quadraticCurveTo(128, y - 8, 128 + w, y); g.stroke(); }
  const R = E.big ? 40 : 33;
  for (const sx of [-1, 1]) {
    const cx = 128 + sx * 52, cy = 92;
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(cx, cy, R, R * 1.05, 0, 0, 6.3); g.fill();
    g.fillStyle = '#1b1b1b'; g.beginPath(); g.arc(cx + (E.px || 0) * 0.6, cy + 4 + (E.py || 0) * 0.6, R * 0.5, 0, 6.3); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(cx + (E.px || 0) * 0.6 - 6, cy - 4 + (E.py || 0) * 0.6, R * 0.17, 0, 6.3); g.fill();
    if (E.lid > 0) {   // a heavy old eyelid comes down from the top
      const h = E.lid * R * 2.1;
      g.save(); g.beginPath(); g.ellipse(cx, cy, R + 2, R * 1.05 + 2, 0, 0, 6.3); g.clip();
      g.fillStyle = '#8fa95a'; g.fillRect(cx - R - 4, cy - R * 1.1 - 4, 2 * R + 8, h + 4); g.restore();
      g.strokeStyle = '#4f6626'; g.lineWidth = 6; g.beginPath();
      if (E.lid >= 1) { g.moveTo(cx - R, cy + 2); g.quadraticCurveTo(cx, cy + 16, cx + R, cy + 2); }
      else { const y = cy - R * 1.05 + h; g.moveTo(cx - R + 3, y); g.quadraticCurveTo(cx, y + 5, cx + R - 3, y); }
      g.stroke();
    }
    if (E.tears) { g.fillStyle = '#8fd6ff'; g.beginPath(); g.moveTo(cx + sx * 14, cy + R); g.quadraticCurveTo(cx + sx * 26, cy + R + 34, cx + sx * 14, cy + R + 42); g.quadraticCurveTo(cx + sx * 2, cy + R + 34, cx + sx * 14, cy + R); g.fill(); }
  }
  if (E.blush) { g.fillStyle = 'rgba(255,120,120,0.35)'; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(128 + sx * 86, 150, 20, 12, 0, 0, 6.3); g.fill(); } }
  g.strokeStyle = '#3f5520'; g.fillStyle = '#5a2a2a'; g.lineWidth = 7; g.lineCap = 'round';
  const my = 168;
  if (E.m === 'line') { g.beginPath(); g.moveTo(70, my - 4); g.quadraticCurveTo(128, my + 10, 186, my - 4); g.stroke(); }
  else if (E.m === 'smile') { g.beginPath(); g.moveTo(66, my - 12); g.quadraticCurveTo(128, my + 26, 190, my - 12); g.stroke(); }
  else if (E.m === 'small') { g.beginPath(); g.ellipse(128, my + 2, 18, 13, 0, 0, 6.3); g.fill(); g.stroke(); }
  else if (E.m === 'open') { g.beginPath(); g.ellipse(128, my + 4, 34, 24, 0, 0, 6.3); g.fill(); g.stroke(); g.fillStyle = '#e8707a'; g.beginPath(); g.ellipse(128, my + 16, 18, 9, 0, 0, 6.3); g.fill(); }
  else if (E.m === 'o') { g.beginPath(); g.ellipse(128, my + 4, 16, 20, 0, 0, 6.3); g.fill(); g.stroke(); }
  else if (E.m === 'yawn') { g.beginPath(); g.ellipse(128, my + 6, 40, 30, 0, 0, 6.3); g.fill(); g.stroke(); }
  else if (E.m === 'chew') { g.beginPath(); g.moveTo(80, my); g.lineTo(104, my - 8); g.lineTo(128, my); g.lineTo(152, my - 8); g.lineTo(176, my); g.stroke(); g.fillStyle = '#7cc24a'; g.fillRect(150, my - 2, 34, 16); }
}));
function tortoise({ young = false, brows = !young, bow = !young } = {}) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const skin = lm44(young ? 0xb0cc72 : 0x9fb86a);
  const dome = new THREE.Group(); dome.position.y = 0.5; dome.scale.set(1.05, 0.78, 1.18); body.add(dome);
  const shell = new THREE.Mesh(new THREE.SphereGeometry(1.3, 40, 18, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ map: shellTex(young), roughness: 0.55 }));
  shell.castShadow = true; dome.add(shell);
  const rMat = new THREE.MeshStandardMaterial({ map: rTex(), transparent: true, depthWrite: false, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 });
  const rDec = new THREE.Mesh(new THREE.SphereGeometry(1.306, 20, 10, Math.PI / 2 - 0.62, 1.24, 0.28, 0.72), rMat); dome.add(rDec);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.32, 0.3, 40), lm44(young ? 0x6a8f34 : 0x55702c)); rim.scale.z = 1.18; rim.position.y = 0.5; rim.castShadow = true; body.add(rim);
  const belly = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.2, 0.14, 28), lm44(0xd9c27a)); belly.scale.z = 1.15; belly.position.y = 0.36; body.add(belly);
  const legs = [];
  for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const L = new THREE.Group(); L.position.set(sx * 0.88, 0.5, sz * 0.82); body.add(L);
    box(L, 0.52, 0.56, 0.52, 0, 0, -0.24, 0, { r: 0.12, material: skin });
    for (let k = -1; k <= 1; k++) box(L, 0.09, 0.08, 0.12, 0xf2ead8, k * 0.15, -0.48, 0.27, { r: 0.03, cast: false });
    legs.push(L);
  }
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.5, 8), skin); tail.rotation.x = -Math.PI / 2 - 0.3; tail.position.set(0, 0.45, -1.55); body.add(tail);
  const neck = new THREE.Group(); neck.position.set(0, 0.62, 1.1); body.add(neck);
  const nk = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.95, 14), skin); nk.rotation.x = Math.PI / 2; nk.position.z = 0.32; nk.castShadow = true; neck.add(nk);
  const head = new THREE.Group(); head.position.set(0, 0.22, 0.86); neck.add(head);
  box(head, 0.98, 0.84, 1.0, 0, 0, 0, 0, { r: 0.22, material: skin });
  const faceMat = new THREE.MeshStandardMaterial({ map: tortFace('neutral'), roughness: 0.7 });
  const fp = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.77), faceMat); fp.position.set(0, 0, 0.505); head.add(fp);
  if (brows) for (const sx of [-1, 1]) { const b = box(head, 0.36, 0.13, 0.2, 0xf6f6f2, sx * 0.22, 0.44, 0.38, { r: 0.05 }); b.rotation.z = -sx * 0.22; }
  if (bow) { const bw = new THREE.Group(); bw.position.set(0, -0.12, 0.58); neck.add(bw);
    for (const sx of [-1, 1]) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.34, 4), lm44(0xd9303d, { roughness: 0.5 })); c.rotation.z = sx * Math.PI / 2; c.position.x = sx * 0.17; bw.add(c); }
    box(bw, 0.12, 0.12, 0.12, 0xb02028, 0, 0, 0.02, { r: 0.03 }); }
  const T = {
    root, body, neck, head, legs, rDec, faceMat, _f: 'neutral',
    setFace(k) { if (this._f !== k) { this.faceMat.map = tortFace(k); this.faceMat.needsUpdate = true; this._f = k; } },
    at(x, y, z, ry = 0) { root.position.set(x, y, z); root.rotation.set(0, ry, 0); return this; },
    // walk: phase; out 0..1 (head in -> out); up: look up (rad); yaw: turn head; nod
    pose({ walk = null, out = 0.7, up = 0, yaw = 0, nod = 0, tilt = 0 } = {}) {
      neck.position.z = 0.75 + out * 0.45; neck.rotation.set(-up * 0.6 + nod, yaw, tilt); head.rotation.set(-up * 0.5, yaw * 0.3, 0);
      let bob = 0;
      legs.forEach((L, i) => { const s = walk === null ? 0 : Math.sin(walk + (i === 0 || i === 3 ? 0 : Math.PI)); L.rotation.set(s * 0.55, 0, 0); });
      if (walk !== null) bob = Math.abs(Math.sin(walk)) * 0.06;
      body.position.y = bob; body.rotation.z = walk === null ? 0 : Math.sin(walk) * 0.035;
      return this;
    },
  };
  root.visible = false; return T;
}

// ---------- the librarian's bunny ----------
const bunnyFace = (k) => TX44('bf' + k, () => canvasTex(256, 256, (g) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256);
  const shh = k === 'shh';
  for (const sx of [-1, 1]) {
    g.fillStyle = '#1b1b1b'; g.beginPath(); g.ellipse(128 + sx * 52, 104, 22, shh ? 16 : 28, 0, 0, 6.3); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128 + sx * 52 - 7, 96, 7, 0, 6.3); g.fill();
    if (shh) { g.strokeStyle = '#1b1b1b'; g.lineWidth = 9; g.beginPath(); g.moveTo(128 + sx * 30, 62 - 0); g.lineTo(128 + sx * 78, 72 - 14); g.stroke(); }
  }
  g.fillStyle = 'rgba(255,140,170,0.5)'; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(128 + sx * 84, 150, 20, 12, 0, 0, 6.3); g.fill(); }
  g.fillStyle = '#ff8fb0'; g.beginPath(); g.moveTo(112, 140); g.lineTo(144, 140); g.lineTo(128, 158); g.fill();
  g.strokeStyle = '#1b1b1b'; g.lineWidth = 6;
  if (shh) { g.fillStyle = '#5a2a2a'; g.beginPath(); g.ellipse(128, 188, 12, 14, 0, 0, 6.3); g.fill(); }
  else { g.beginPath(); g.moveTo(128, 158); g.lineTo(128, 174); g.moveTo(104, 180); g.quadraticCurveTo(116, 192, 128, 174); g.quadraticCurveTo(140, 192, 152, 180); g.stroke(); }
}));
function bunny() {
  const g = new THREE.Group(), white = lm44(0xffffff), pink = lm44(0xffb6c8);
  box(g, 1.1, 0.95, 1.25, 0, 0, 0.55, 0, { r: 0.3, material: white });
  const head = new THREE.Group(); head.position.set(0, 1.45, 0.25); g.add(head);
  box(head, 1.0, 0.92, 0.9, 0, 0, 0, 0, { r: 0.25, material: white });
  const fm = new THREE.MeshStandardMaterial({ map: bunnyFace('neutral'), roughness: 0.7 });
  const fp = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.86), fm); fp.position.z = 0.455; head.add(fp);
  for (const sx of [-1, 1]) { const e = new THREE.Group(); e.position.set(sx * 0.26, 0.42, -0.05); e.rotation.z = -sx * 0.12; head.add(e);
    box(e, 0.26, 1.15, 0.14, 0, 0, 0.55, 0, { r: 0.1, material: white }); box(e, 0.14, 0.9, 0.04, 0, 0, 0.55, 0.07, { r: 0.04, material: pink, cast: false }); }
  const paw = new THREE.Group(); paw.position.set(0.32, 1.0, 0.45); g.add(paw);
  box(paw, 0.24, 0.6, 0.24, 0, 0, 0.25, 0, { r: 0.1, material: white });
  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), white); tail.position.set(0, 0.55, -0.68); g.add(tail);
  g.userData = { head, paw, fm, shh: (on) => { fm.map = bunnyFace(on ? 'shh' : 'neutral'); fm.needsUpdate = true; paw.rotation.set(on ? 0.95 : 0, 0, on ? 0.25 : 0); paw.position.set(on ? 0.08 : 0.32, 1.0, 0.5); } };
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  g.visible = false; return g;
}

// ---------- a lettuce, a rock, a bike helmet, a pineapple ----------
function lettuce(s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s);
  const greens = [0x9ad65a, 0x86c84a, 0xb2e07a, 0x7cc24a];
  for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283, d = k ? 0.32 : 0; const m = new THREE.Mesh(geo('let', () => new THREE.IcosahedronGeometry(0.5, 1)), lm44(greens[k % 4], { flatShading: true }));
    m.position.set(Math.cos(a) * d, 0.42 + (k ? 0 : 0.1), Math.sin(a) * d); m.scale.set(1, k ? 0.8 : 0.9, 1); m.castShadow = true; g.add(m); }
  return g;
}
function rockLump() { const m = new THREE.Mesh(new THREE.SphereGeometry(1.3, 9, 6, 0, 6.283, 0, Math.PI / 2), lm44(0x8f8f92, { flatShading: true })); m.scale.set(1.05, 0.8, 1.15); m.castShadow = true; const g = new THREE.Group(); g.add(m); g.visible = false; return g; }
function helmet() {
  const g = new THREE.Group();
  const d = new THREE.Mesh(new THREE.SphereGeometry(1.1, 18, 10, 0, 6.283, 0, Math.PI / 2), lm44(0x3ecf8e, { roughness: 0.35 })); d.scale.set(1, 0.85, 1.25); d.castShadow = true; g.add(d);
  for (const x of [-0.45, 0, 0.45]) box(g, 0.18, 0.12, 1.6, 0x1f1f24, x, 0.92, 0, { r: 0.04, cast: false });
  const st = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.05, 6, 20, Math.PI), lm44(0x1f1f24)); st.rotation.z = Math.PI; st.position.y = 0.02; g.add(st);
  g.visible = false; return g;
}
const pineTex = () => TX44('pine', () => canvasTex(256, 256, (g) => { g.fillStyle = '#d8a93a'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#8a5a1a'; g.lineWidth = 5;
  for (let k = -8; k < 16; k++) { g.beginPath(); g.moveTo(k * 24, 0); g.lineTo(k * 24 + 256, 256); g.stroke(); g.beginPath(); g.moveTo(k * 24, 256); g.lineTo(k * 24 + 256, 0); g.stroke(); } }));
function pineapple() {
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.75, 16, 12), new THREE.MeshStandardMaterial({ map: pineTex(), roughness: 0.6 })); b.scale.set(1, 1.35, 1); b.position.y = 1.0; b.castShadow = true; g.add(b);
  for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283; const l = box(g, 0.16, 1.2, 0.06, 0x3f9b3c, Math.cos(a) * 0.12, 2.55, Math.sin(a) * 0.12, { r: 0.03 }); l.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); }
  g.visible = false; return g;
}
function partyHat(a = '#3ecf8e', b = '#ffd34d') {
  const t = canvasTex(128, 128, (c) => { c.fillStyle = a; c.fillRect(0, 0, 128, 128); c.fillStyle = b; for (let k = 0; k < 8; k++) c.fillRect(0, k * 16, 128, 7); });
  const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.0, 16), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); m.position.y = 0.5; g.add(m);
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), lm44(0xffffff)); pom.position.y = 1.02; g.add(pom); return g;
}

// ---------- the weeping willow by the duck pond ----------
const willowTex = () => TX44('willow', () => canvasTex(64, 512, (g) => {
  g.clearRect(0, 0, 64, 512); const r = rng(17);
  g.strokeStyle = '#6a8a3a'; g.lineWidth = 3; g.beginPath(); g.moveTo(32, 0); g.quadraticCurveTo(38, 256, 30, 512); g.stroke();
  for (let k = 0; k < 70; k++) { const y = k * 7.3, x = 32 + Math.sin(y * 0.02) * 4, s = r() < 0.5 ? -1 : 1;
    g.fillStyle = ['#8cc850', '#a2d662', '#7ab840', '#b4e078'][k % 4];
    g.beginPath(); g.ellipse(x + s * 9, y + 6, 6, 15, s * 0.35, 0, 6.3); g.fill(); }
}));
function willow(p, x, z, s = 1, gapAt = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); p.add(g);
  const bark = lm44(0x7a5a3a, { flatShading: true, roughness: 0.95 });
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.7, 10, 9), bark); tr.position.y = 5; tr.rotation.z = 0.05; tr.castShadow = true; g.add(tr);
  for (const [a, l] of [[0.6, 6], [2.4, 5.5], [4.2, 6.5], [5.5, 5]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.6, l, 6), bark); b.position.set(Math.cos(a) * l * 0.32, 9.6, Math.sin(a) * l * 0.32); b.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9); b.castShadow = true; g.add(b); }
  for (const a of [0.3, 1.9, 3.5, 5.0]) { const rt = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.6, 3.2, 6), bark); rt.position.set(Math.cos(a) * 1.7, 0.4, Math.sin(a) * 1.7); rt.rotation.set(Math.sin(a) * 1.25, 0, -Math.cos(a) * 1.25); g.add(rt); }
  const r = rng(23), greens = [0x8cc850, 0x9ccf5a, 0x7ab840, 0xa8d86a];
  for (let k = 0; k < 16; k++) { const a = r() * 6.283, d = r() * 5.0; const m = new THREE.Mesh(geo('leafIco', () => new THREE.IcosahedronGeometry(1, 1)), lm44(greens[k % 4], { flatShading: true }));
    m.position.set(Math.cos(a) * d, 11.2 + r() * 2.2 - d * 0.25, Math.sin(a) * d); m.scale.set(2.6 + r(), 1.5 + r() * 0.6, 2.6 + r()); m.castShadow = true; g.add(m); }
  const sm = new THREE.MeshStandardMaterial({ map: willowTex(), transparent: true, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.8 });
  const strands = [];
  for (let k = 0; k < 120; k++) {
    const a = k / 120 * 6.283 + r() * 0.05; let da = Math.atan2(Math.sin(a - gapAt), Math.cos(a - gapAt));
    if (Math.abs(da) < 0.42) continue;                  // an opening on one side (where the camera looks in)
    const rr = 5.2 + r() * 3.0, L = 7.5 + r() * 3.0;
    const sg = new THREE.Group(); sg.position.set(Math.cos(a) * rr, 11.6 - (rr - 5.2) * 0.35, Math.sin(a) * rr); g.add(sg);
    for (const ry of [0, Math.PI / 2]) { const pl = new THREE.Mesh(geo('wstrand', () => new THREE.PlaneGeometry(0.9, 1)), sm); pl.scale.y = L; pl.position.y = -L / 2; pl.rotation.y = ry + a; pl.castShadow = true; sg.add(pl); }
    strands.push({ sg, a, ph: r() * 6.28 });
  }
  const open = (w) => { for (const st of strands) { const da = Math.atan2(Math.sin(st.a - gapAt), Math.cos(st.a - gapAt)); st.sg.visible = Math.abs(da) > w; } };
  return { g, strands, open, sway: (T, k = 1) => { for (const st of strands) { st.sg.rotation.x = Math.sin(T * 0.9 + st.ph) * 0.05 * k; st.sg.rotation.z = Math.cos(T * 0.7 + st.ph) * 0.05 * k; } } };
}

// ---------- textures for signs, posters, the old photo, the betting tickets ----------
const posterTex = () => TX44('poster', () => canvasTex(512, 680, (g) => {
  g.fillStyle = '#fffdf4'; g.fillRect(0, 0, 512, 680);
  g.fillStyle = '#d9303d'; g.font = '900 104px Montserrat'; g.textAlign = 'center'; g.fillText('MISSING', 256, 112);
  g.fillStyle = '#6f8f3a'; g.beginPath(); g.ellipse(256, 340, 160, 110, 0, Math.PI, 0); g.fill();
  g.fillStyle = '#55702c'; g.fillRect(92, 336, 328, 22);
  g.fillStyle = '#9fb86a'; g.beginPath(); g.ellipse(440, 330, 44, 36, 0, 0, 6.3); g.fill();
  for (const x of [140, 360]) g.fillRect(x, 356, 36, 34);
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(452, 322, 10, 0, 6.3); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(454, 324, 5, 0, 6.3); g.fill();
  g.fillStyle = 'rgba(246,234,196,0.95)'; g.font = '900 120px Montserrat'; g.fillText('R', 256, 318);
  g.fillStyle = '#222'; g.font = '900 64px Montserrat'; g.fillText('SIR SHELLY', 256, 480);
  g.font = '800 40px Montserrat'; g.fillText('AGE 80 · VERY SLOW', 256, 540); g.fillStyle = '#d9303d'; g.fillText('PLEASE CALL GRANDMA', 256, 610);
}));
const photoTex = () => TX44('photo', () => canvasTex(512, 640, (g) => {
  g.fillStyle = '#f4ecdc'; g.fillRect(0, 0, 512, 640);
  const X = 30, Y = 30, W = 452, H = 500;
  const gr = g.createLinearGradient(0, Y, 0, Y + H); gr.addColorStop(0, '#ecd8b0'); gr.addColorStop(1, '#cdae7c'); g.fillStyle = gr; g.fillRect(X, Y, W, H);
  g.save(); g.beginPath(); g.rect(X, Y, W, H); g.clip();
  g.fillStyle = '#b8955f'; g.fillRect(X, Y + 360, W, 140);
  g.fillStyle = '#9c7c4c'; g.beginPath(); g.ellipse(X + 360, Y + 430, 190, 44, 0, 0, 6.3); g.fill();
  g.fillStyle = '#6b4d2e'; g.beginPath(); g.moveTo(X + 50, Y + 380); g.lineTo(X + 70, Y + 110); g.lineTo(X + 118, Y + 110); g.lineTo(X + 140, Y + 380); g.fill();
  g.fillStyle = '#8f7442'; for (const [cx, cy, rx, ry] of [[X + 110, Y + 70, 150, 70], [X + 250, Y + 60, 140, 60], [X + 30, Y + 90, 90, 60]]) { g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 6.3); g.fill(); }
  const r = rng(5); g.strokeStyle = '#7d6538'; g.lineWidth = 8; g.lineCap = 'round';
  for (let k = 0; k < 30; k++) { const x0 = X - 20 + k * 13 + r() * 6; if (x0 > X + 175 && x0 < X + 330) continue; g.beginPath(); g.moveTo(x0, Y + 90 + r() * 30); g.quadraticCurveTo(x0 + 8, Y + 200, x0 + 2, Y + 250 + r() * 80); g.stroke(); }
  // the girl: blocky, with pigtails, kneeling, holding the tiny tortoise up
  const bx = X + 250, by = Y + 220;
  g.fillStyle = '#5a3a22'; g.fillRect(bx - 52, by - 6, 22, 40); g.fillRect(bx + 30, by - 6, 22, 40);
  g.fillStyle = '#e8c9a0'; g.fillRect(bx - 32, by - 40, 64, 64);
  g.fillStyle = '#5a3a22'; g.fillRect(bx - 34, by - 46, 68, 20);
  g.fillStyle = '#1e1e1e'; g.fillRect(bx - 16, by - 12, 8, 10); g.fillRect(bx + 8, by - 12, 8, 10);
  g.strokeStyle = '#3a2a1a'; g.lineWidth = 4; g.beginPath(); g.arc(bx, by + 4, 12, 0.2, 2.9); g.stroke();
  g.fillStyle = '#c99a8a'; g.fillRect(bx - 40, by + 26, 80, 100);
  g.fillStyle = '#e8c9a0'; g.fillRect(bx - 56, by + 50, 20, 50); g.fillRect(bx + 36, by + 50, 20, 50);
  g.fillStyle = '#7a8a4a'; g.beginPath(); g.ellipse(bx, by + 92, 34, 20, 0, Math.PI, 0); g.fill(); g.fillStyle = '#9aa66a'; g.beginPath(); g.ellipse(bx + 38, by + 88, 10, 8, 0, 0, 6.3); g.fill();
  g.fillStyle = '#6a5a4a'; g.fillRect(bx - 34, by + 126, 26, 44); g.fillRect(bx + 8, by + 126, 26, 44);
  g.restore();
  g.globalAlpha = 0.16; for (let k = 0; k < 900; k++) { g.fillStyle = r() < 0.5 ? '#5a4024' : '#fff6e0'; g.fillRect(X + r() * W, Y + r() * H, 2, 2); } g.globalAlpha = 1;
  const v = g.createRadialGradient(X + W / 2, Y + H / 2, 120, X + W / 2, Y + H / 2, 330); v.addColorStop(0, 'rgba(60,40,20,0)'); v.addColorStop(1, 'rgba(60,40,20,0.45)'); g.fillStyle = v; g.fillRect(X, Y, W, H);
  g.fillStyle = '#4a3a2a'; g.font = 'italic 700 54px serif'; g.textAlign = 'center'; g.fillText('summer 1953', 256, 600);
}));
const ticketTex = (word) => TX44('tk' + word, () => K.signTex(['$1', word], { bg: '#fff3c4', fg: '#7a3a1a', border: '#d9303d', w: 256, h: 160 }));
const BETS44 = [['LETTUCE', '2 - 1'], ['SLOW', '3 - 1'], ['NAP', '4 - 1'], ['I LOVE YOU', '$50'], ['???', '$1']];
const ROW44 = (i) => 16.0 - i * 2.7;
const betRowTex = (w, o) => TX44('br' + w, () => canvasTex(1024, 256, (c) => {
  c.clearRect(0, 0, 1024, 256); c.textBaseline = 'middle';
  let sz = 120; c.font = `900 ${sz}px Montserrat`; while (c.measureText(w).width > 640) { sz -= 4; c.font = `900 ${sz}px Montserrat`; }
  c.fillStyle = '#ffffff'; c.textAlign = 'left'; c.fillText(w, 26, 132);
  c.font = '800 92px Montserrat'; c.textAlign = 'right'; c.fillStyle = '#ffe680'; c.fillText(o, 1000, 132);
  c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 4; c.setLineDash([14, 12]); c.beginPath(); c.moveTo(26, 248); c.lineTo(1000, 248); c.stroke();
}));
function bill44(n = 1, color = 0x7fc47a) {
  const g = new THREE.Group();
  for (let k = 0; k < n; k++) { const b = box(g, 1.3, 0.04, 0.65, color, (k - (n - 1) / 2) * 0.18, k * 0.03, 0, { r: 0.01 }); b.rotation.y = (k - (n - 1) / 2) * 0.25; }
  return g;
}
function bettingBoard44(p, S) {
  const g = new THREE.Group(); g.position.set(BOARD[0], 0, BOARD[1]); g.rotation.y = BOARD_RY; p.add(g);
  for (const sx of [-5.3, 5.3]) box(g, 0.6, 21.6, 0.6, 0x8a5a3a, sx, 10.8, -0.3, { r: 0.05 });
  box(g, 11, 15.2, 0.6, 0x8a5a3a, 0, 10.6, -0.2, { r: 0.08 });
  box(g, 10, 14.2, 0.2, 0x2f5d4a, 0, 10.6, 0.15, { r: 0.02 });
  K.signBoard(g, ['WHAT WILL', 'SIR SHELLY SAY?'], 0, 20.2, 0.2, 12, 3.8, { bg: '#ffd34d', fg: '#2f6b2a', border: '#ffffff' });
  S.betRows = BETS44.map(([w, o], i) => {
    const m = new THREE.MeshStandardMaterial({ map: betRowTex(w, o), transparent: true, emissive: new THREE.Color(0xffe680), emissiveMap: betRowTex(w, o), emissiveIntensity: 0 });
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(9.2, 2.3), m); pl.position.set(0, ROW44(i), 0.27); g.add(pl);
    const hl = new THREE.Mesh(new THREE.PlaneGeometry(9.7, 2.4), new THREE.MeshBasicMaterial({ color: 0xffd34d, transparent: true, opacity: 0, depthWrite: false }));
    hl.position.set(0, ROW44(i), 0.26); g.add(hl);
    return { m, hl };
  });
  S.betRuthie = () => { const r = S.betRows[4]; r.m.map = betRowTex('RUTHIE', '$1'); r.m.emissiveMap = r.m.map; r.m.needsUpdate = true; };
  S.betSecret = () => { const r = S.betRows[4]; r.m.map = betRowTex('???', '$1'); r.m.emissiveMap = r.m.map; r.m.needsUpdate = true; };
  S.pinned = bill44(); S.pinned.scale.setScalar(1.2); S.pinned.position.set(3.6, ROW44(3) + 0.1, 0.42); S.pinned.rotation.set(Math.PI / 2, 0, 0.25); g.add(S.pinned);
  const jar = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 2.6, 20), new THREE.MeshStandardMaterial({ color: 0xcfefff, transparent: true, opacity: 0.45, roughness: 0.05 }));
  jar.position.set(-8.0, 4.3, 1.2); g.add(jar);
  box(g, 4.0, 3, 2.6, 0x2f8f4a, -8.0, 1.5, 1.2, { r: 0.08 });
  for (let k = 0; k < 9; k++) { const b = box(g, 1.0, 0.05, 0.5, 0x7fc47a, -8.0 + (k % 3 - 1) * 0.5, 3.1 + Math.floor(k / 3) * 0.4, 1.2 + (k % 2) * 0.3, { r: 0.01 }); b.rotation.y = k; }
  K.signBoard(g, 'BETS $1', -8.0, 6.6, 1.3, 3.6, 1.2, { bg: '#ffffff', fg: '#2f8f4a' });
  S.board = g; return g;
}
// Grandma's porch, Part 44: Sir Shelly's basket bed, his lettuce bowl, a side table with the old photo
function porch44(p, S) {
  const D = 1.25;
  const bed = new THREE.Group(); bed.position.set(BED[0], D, BED[1]); bed.scale.set(0.8, 1, 0.8); p.add(bed); S.bed = bed;
  const wick = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.55, 0.8, 24, 1, true), new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xd8b070, roughness: 0.9, side: THREE.DoubleSide })); wick.position.y = 0.4; wick.scale.z = 1.25; bed.add(wick);
  const bot = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.55, 0.12, 24), lm44(0xc89a5a)); bot.position.y = 0.06; bot.scale.z = 1.25; bed.add(bot);
  const blank = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.1, 24), lm44(0x58a8e0)); blank.position.y = 0.2; blank.scale.z = 1.22; bed.add(blank);
  box(bed, 1.2, 0.32, 0.7, 0xffffff, 0, 0.35, -1.3, { r: 0.15 });
  K.signBoard(bed, 'SIR SHELLY', 0, 0.42, 1.98, 2.0, 0.42, { bg: '#ffffff', fg: '#2f6b2a', border: '#d9303d' });
  S.bedHat = partyHat(); S.bedHat.position.set(0.4, 0.25, 0.2); S.bedHat.rotation.set(0, 0, 1.35); bed.add(S.bedHat); S.bedHat.visible = false;
  const bowl = new THREE.Group(); bowl.position.set(BOWL[0], D, BOWL[1]); bowl.scale.setScalar(0.8); p.add(bowl); S.bowl = bowl;
  const bw = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.7, 0.55, 20), lm44(0xff6f91, { roughness: 0.4 })); bw.position.y = 0.28; bowl.add(bw);
  K.signBoard(bowl, 'SHELLY', 0, 0.3, 0.9, 1.2, 0.3, { bg: null, fg: '#ffffff' });
  S.bowlLettuce = lettuce(0.95); S.bowlLettuce.position.y = 0.3; bowl.add(S.bowlLettuce);
  // the old photo, framed, standing on a little round table right of the door
  const tb = new THREE.Group(); tb.position.set(PHOTO_T[0], D, PHOTO_T[1]); p.add(tb);
  { const top = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.14, 20), lm44(0x8a5a3a)); top.position.y = 1.55; top.castShadow = true; tb.add(top);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 1.5, 10), lm44(0x6a4228)); leg.position.y = 0.75; tb.add(leg);
    const ft = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.55, 0.1, 16), lm44(0x6a4228)); ft.position.y = 0.05; tb.add(ft); }
  const fr = new THREE.Group(); fr.position.set(PHOTO_T[0], D + 1.62, PHOTO_T[1] + 0.05); fr.rotation.y = -0.3; p.add(fr); S.photoFrame = fr;
  box(fr, 1.25, 1.55, 0.12, 0x7a4a2a, 0, 0.78, 0, { r: 0.03 });
  box(fr, 0.1, 1.2, 0.1, 0x5a3a22, 0, 0.55, -0.32, { r: 0.02 }).rotation.x = -0.45;
  const ph = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 1.34), new THREE.MeshStandardMaterial({ map: photoTex(), roughness: 0.55 })); ph.position.set(0, 0.78, 0.065); fr.add(ph);
  // a pile of lettuce on the porch (the twelve hundred dollars, at the end)
  S.pile = new THREE.Group(); p.add(S.pile); S.pile.visible = false;
  const pr = rng(19);
  for (let k = 0; k < 46; k++) { const l = lettuce(0.9 + pr() * 0.3); const a = pr() * 6.283, d = Math.sqrt(pr()) * 2.6, h = Math.max(0, 2.2 - d) * 0.9;
    l.position.set(PILE[0] + Math.cos(a) * d * 1.2, D + h * (0.6 + pr() * 0.5), PILE[1] + Math.sin(a) * d * 0.7); l.rotation.set(pr(), pr() * 6, pr()); S.pile.add(l); }
}

// ---------- the scene ----------
export function makeTown() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { shadow: 60 }));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ map: K.grassTex(), roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  K.mountains(scene, { r0: 1000, r1: 1250, n: 30 });
  mainStreet(scene, S);
  townSquare(scene, S);
  park(scene, S);
  const fr = rng(31), spots = [];
  while (spots.length < 360) {
    const x = (fr() - 0.5) * 900, z = (fr() - 0.5) * 900;
    if (Math.abs(z) < 40 && x > -260 && x < 260) continue;
    if (Math.hypot(x - SQ[0], z - SQ[1]) < 70) continue;
    if (Math.hypot(x - POND[0] - 10, z - POND[1]) < 64) continue;
    spots.push([x, z, 0.9 + fr() * 0.7]);
  }
  K.forest(scene, spots, { seed: 12 });
  S.stars = stars(scene, 700, 5); S.stars.material.opacity = 0;

  // ---------- characters ----------
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.me = mk('me', ME); S.meHide = mk('meHide', ME); S.grandpa = mk('grandpa', GRANDPA); S.mayor = mk('mayor', MAYOR);
  S.baker = mk('baker', BAKER); S.lee = mk('lee', LEE); S.ortiz = mk('ortiz', ORTIZ);
  S.fire1 = mk('fire1', FIRE); S.fire2 = mk('fire2', FIRE2); S.nextKid = mk('nextKid', NEXT_KID);
  S.grandma = mk('grandma', GRANDMA);                                   // knitting on the porch
  S.grandmaSeek = mk('grandmaSeek', { ...GRANDMA, sash: 0xffd34d });    // the seeker, her knitting bag on her arm
  // fifty years ago (the flashback): the same two, brown-haired
  S.gpYoung = mk('gpYoung', { ...GRANDPA, hair: 0x4a2e1a, mustache: 0x4a2e1a, glasses: false, hatColor: 0x5a6a8a });
  S.gmYoung = mk('gmYoung', { ...GRANDMA, hair: 0x6a3a1e, glasses: false });
  // Mr. Ortiz's tree costume: a big leafy crown on his head, a branch in each hand, bark on his body
  { const c = S.ortiz, lm = (col) => mat(col, { roughness: 0.88, flatShading: true });
    const cr = rng(4), crown = new THREE.Group(); crown.position.y = 1.15; c.head.add(crown); S.ortizTree = [crown];
    const greens = [0x4fae45, 0x5dbb4f, 0x68c457, 0x3f9b3c];
    for (let k = 0; k < 10; k++) { const a = k / 9 * 6.283 + cr() * 0.5, d = k ? 0.9 + cr() * 0.6 : 0; const m = new THREE.Mesh(geo('leafIco', () => new THREE.IcosahedronGeometry(1, 1)), lm(greens[k % 4])); m.position.set(Math.cos(a) * d, (k ? 0.75 + cr() * 0.6 : 1.5) - d * 0.15, Math.sin(a) * d * 0.75 - (k ? 0.15 : 0.3)); m.scale.setScalar(k ? 0.85 + cr() * 0.3 : 1.25); m.castShadow = true; crown.add(m); }
    S.ortizCrown = crown;
    for (const sh of [c.shL, c.shR]) {
      S.ortizTree.push(box(sh, 0.3, 2.6, 0.3, 0x7a5236, 0, -2.4, 0, { r: 0.06 }));
      for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(geo('leafIco', () => new THREE.IcosahedronGeometry(1, 1)), lm(greens[(k + 1) % 4])); m.position.set((k - 1) * 0.5, -3.5 - k * 0.2, 0); m.scale.setScalar(0.85); m.castShadow = true; sh.add(m); S.ortizTree.push(m); }
    }
    for (let k = 0; k < 6; k++) S.ortizTree.push(box(c.torso, 0.14, 2.1, 0.06, 0x5a3a24, -0.8 + k * 0.32, 1.0, 0.53, { r: 0.02, cast: false }));
    S.bird = bird(); scene.add(S.bird); S.bird.visible = false; }
  // Grandpa's newspaper (attached to his body: y 3.0 reading, 4.55 hiding his face) and mine (for next year)
  S.paper = newspaper(); S.grandpa.root.add(S.paper); S.paper.position.set(0, 3.1, 3.05);
  S.myPaper = newspaper(); S.meHide.root.add(S.myPaper); S.myPaper.position.set(0, 3.1, 2.5); S.myPaper.scale.setScalar(0.92);
  S.magni = holdIn(S.me, magnifier(), 'R', [0, -2.15, 0.35], [0, 0, 0]); S.magni.scale.setScalar(1.1);
  S.bigTrophy = holdIn(S.grandpa, trophy(0.75, '50'), 'R', [0.1, -2.3, 0.6], [Math.PI / 2, 0, 0]);
  S.meggy = new THREE.Group();   // the mayor's megaphone
  { const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.25, 1.8, 18, 1, true), mat(0xffffff, { roughness: 0.4, side: THREE.DoubleSide })); cone.rotation.x = Math.PI / 2; cone.position.z = 0.9; S.meggy.add(cone);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.25, 18, 1, true), mat(0xe0453a, { side: THREE.DoubleSide })); band.rotation.x = Math.PI / 2; band.position.z = 1.75; S.meggy.add(band);
    box(S.meggy, 0.25, 0.7, 0.3, 0x2a2a30, 0, -0.4, 0.2, { r: 0.05 }); }
  holdIn(S.mayor, S.meggy, 'R', [0, -2.2, 0.5], [0, 0, 0]);
  // Mr. Ortiz the seeker: binoculars round his neck, a magnifying glass of his own
  S.ortizMag = holdIn(S.ortiz, magnifier(), 'R', [0, -2.15, 0.35], [0, 0, 0]); S.ortizMag.scale.setScalar(1.1);
  const binoculars = () => { const g = new THREE.Group();
    for (const sx of [-1, 1]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.55, 12), mat(0x2a2a30, { roughness: 0.4 })); t.rotation.x = Math.PI / 2; t.position.set(sx * 0.24, 0, 0.1); g.add(t);
      const l = new THREE.Mesh(new THREE.CircleGeometry(0.15, 12), mat(0x7fc8ff, { metalness: 0.3, roughness: 0.1 })); l.position.set(sx * 0.24, 0, 0.385); g.add(l); }
    box(g, 0.3, 0.12, 0.2, 0x2a2a30, 0, 0, 0.1, { r: 0.03 }); return g; };
  S.bino = binoculars(); S.ortiz.torso.add(S.bino); S.bino.position.set(0, 1.25, 0.62);      // hanging round his neck
  S.binoEye = binoculars(); S.ortiz.head.add(S.binoEye); S.binoEye.position.set(0, 0.62, 0.95); S.binoEye.scale.setScalar(1.15); S.binoEye.visible = false;   // up to his eyes
  // Grandma's knitting (needles and a long striped scarf, in her hands) and her bag of sandwiches
  S.knit = new THREE.Group(); S.grandma.root.add(S.knit); S.knit.position.set(0, 2.5, 1.55);
  { for (const sx of [-1, 1]) { const n = box(S.knit, 0.07, 0.07, 1.6, 0xd9c9a0, sx * 0.25, 0.35, 0, { r: 0.02 }); n.rotation.set(0.5, sx * 0.5, 0); }
    const sc = canvasTex(64, 256, (c) => { for (let k = 0; k < 16; k++) { c.fillStyle = ['#58c4f0', '#ffffff', '#ff7aa8', '#ffd34d'][k % 4]; c.fillRect(0, k * 16, 64, 16); } });
    const scarf = new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.2, 0.12), new THREE.MeshStandardMaterial({ map: sc, roughness: 1 })); scarf.position.set(0, -0.8, 0.1); scarf.rotation.x = -0.3; S.knit.add(scarf); }
  S.bag = knitBag(); scene.add(S.bag); S.bag.visible = false;
  S.bag2 = holdIn(S.grandmaSeek, knitBag(), 'L', [0, -2.45, 0.3], [0, 0, 0]); S.bag2.scale.setScalar(0.8);
  S.gmTrophy = holdIn(S.grandmaSeek, trophy(0.75, '1'), 'R', [0.1, -2.3, 0.6], [Math.PI / 2, 0, 0]);
  S.paperY = newspaper(); S.gpYoung.root.add(S.paperY); S.paperY.position.set(0, 4.45, 2.0);
  S.sandwiches = [0, 1, 2].map(() => { const s = sandwich(); s.visible = false; scene.add(s); return s; });
  // the mayor's drone and its remote
  S.drone = drone(); scene.add(S.drone); S.drone.visible = false;
  S.droneAt = (x, y, z, T, ry = 0, tilt = 0) => { const d = S.drone; d.visible = true; d.position.set(x, y + Math.sin(T * 2.3) * 0.15, z); d.rotation.set(tilt, ry, Math.sin(T * 1.7) * 0.05); d.userData.rotors.forEach((r, i) => { r.rotation.y = T * 40 * (i % 2 ? 1 : -1); }); return d; };
  // frosting on the baker's face
  S.frost = new THREE.Group(); S.baker.head.add(S.frost);
  for (const [x, y, s] of [[-0.35, 1.0, 0.3], [0.28, 0.4, 0.22], [0.45, 0.95, 0.2], [-0.1, 1.28, 0.42], [0.2, 1.32, 0.35]]) { const b = new THREE.Mesh(geo('frost', () => new THREE.SphereGeometry(1, 10, 8)), mat(0xfffaf4, { roughness: 0.5 })); b.position.set(x, y, 0.62); b.scale.set(s, s * 0.7, s * 0.5); S.frost.add(b); }
  // dogs: three that play, and the big costume dog with a little dog inside
  S.dogs = [0xe9b04a, 0x2a2a2a, 0xf4f4f4].map((fur, k) => { const d = new Pet({ kind: 'dog', fur, ear: k === 2 ? 0x8a5a3a : 0xc98a2e, belly: 0xfff6e6, scale: 0.9 + k * 0.08 }); d.root.visible = false; scene.add(d.root); return d; });
  S.bigDog = new Pet({ kind: 'dog', fur: 0x8a5a3a, belly: 0xc8946a, ear: 0x5a3a24, collar: 0x2f8fd6, scale: 2.1 }); S.bigDog.root.visible = false; scene.add(S.bigDog.root);
  S.smallDog = new Pet({ kind: 'dog', fur: 0xf4e2c0, belly: 0xffffff, ear: 0xe0b070, collar: 0xff6f91, scale: 0.62 }); S.smallDog.root.visible = false; scene.add(S.smallDog.root);
  // Sergeant Sniffles: a droopy brown detective dog in a police cap, with a badge on his collar
  S.sniff = new Pet({ kind: 'dog', fur: 0xa8683a, belly: 0xe8c49a, ear: 0x6a3a1e, collar: 0x1f3166, tag: 0xf2c14e, scale: 1.15 }); S.sniff.root.visible = false; scene.add(S.sniff.root);
  S.cap = policeCap(); S.sniff.head.add(S.cap); S.cap.position.set(0, 0.86, -0.05);
  S.dogPaper = newspaper(); S.sniff.head.add(S.dogPaper); S.dogPaper.scale.setScalar(0.42); S.dogPaper.position.set(0, 0.25, 1.35); S.dogPaper.visible = false;
  // zipper line on the costume's chest
  // ducks
  S.ducks = Array.from({ length: 9 }, (_, k) => { const d = duck(k % 3 === 0 ? 0 : k % 3 === 1 ? 1 : 2); d.scale.setScalar(k === 4 ? 0.6 : 1.0); scene.add(d); return d; });
  // crowds: the square, and a long line of the people I found
  S.crowd = new Crowd(scene, S.squareSpots, { seed: 4, faces: ['happy', 'smile', 'grin', 'laugh', 'proud', 'determined', 'angry', 'gasp', 'shock', 'nervous'], look: [STAGE[0], STAGE[1]] });
  S.found = new Crowd(scene, Array.from({ length: 22 }, (_, k) => ({ x: 0, z: 0 })), { seed: 9, faces: ['happy', 'smile', 'grin', 'annoyed', 'proud', 'gasp', 'shock'] });
  S.walkers = new Crowd(scene, Array.from({ length: 6 }, (_, k) => ({ x: 0, z: 0 })), { seed: 13, faces: ['neutral', 'smile', 'happy'] });
  S.crowds = [S.crowd, S.found, S.walkers];

  // ---------- Part 44 ----------
  S.librarian = mk('librarian', LIBRARIAN44);
  S.libKids = KIDS44.map((l, i) => mk('lk' + i, l));
  S.ruthie = mk('ruthie', RUTHIE);                          // Grandma at seven (the photo, the flashbacks)
  S.shelly = tortoise(); scene.add(S.shelly.root);
  S.baby = tortoise({ young: true }); scene.add(S.baby.root);
  S.bunny = bunny(); scene.add(S.bunny);
  S.books = new THREE.Group(); scene.add(S.books);
  { const t = S.books; box(t, 3.2, 0.2, 2.0, 0x8a5a3a, 0, 2.6, 0, { r: 0.04 }); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(t, 0.18, 2.6, 0.18, 0x7a4a2a, sx * 1.4, 1.3, sz * 0.8, { r: 0.03 });
    const bc = [0xd9303d, 0x2f8fd6, 0xffd34d, 0x3ecf8e]; for (let k = 0; k < 4; k++) { const b = box(t, 1.5 - k * 0.1, 0.3, 1.1, bc[k], 0.5, 2.85 + k * 0.3, 0, { r: 0.03 }); b.rotation.y = k * 0.2 - 0.3; }
    t.position.set(LIBT[0], 0, LIBT[1]); }
  S.bunny.position.set(LIBT[0] + 0.5, 4.0, LIBT[1]);
  S.libBook = holdIn(S.librarian, (() => { const g = new THREE.Group(); box(g, 1.3, 0.12, 0.95, 0xffffff, 0, 0, 0, { r: 0.02 }); box(g, 1.36, 0.08, 1.0, 0x2f5d8a, 0, -0.08, 0, { r: 0.02 }); return g; })(), 'R', [0.35, -2.0, 0.5], [0.4, 0, 0]);
  S.pickles = new Pet({ kind: 'dog', fur: 0xd9a25a, belly: 0xfff6e6, ear: 0x8a5530, collar: 0xd9303d, tag: 0xf5c542, scale: 0.9 }); S.pickles.root.visible = false; scene.add(S.pickles.root);
  S.pickChoc = new THREE.Group(); S.pickles.head.add(S.pickChoc);
  for (const [x, y, z, s] of [[-0.32, -0.42, 1.46, 0.2], [0.28, -0.62, 1.48, 0.17], [0.05, -0.85, 1.36, 0.22], [0.42, -0.3, 1.3, 0.14]]) { const b = new THREE.Mesh(geo('choc', () => new THREE.SphereGeometry(1, 10, 8)), mat(0x3a1e0e, { roughness: 0.4 })); b.position.set(x, y, z); b.scale.set(s * 1.3, s, s * 0.5); S.pickChoc.add(b); }
  S.fairCake = K.chocolateCake(scene, STAGE[0] - 4.5, 2.4, STAGE[1] - 3.2, 0.5);
  // Mr. Ortiz as a giant lettuce: big leaves all round him, a leafy collar, a lettuce in his hand
  S.letSuit = new THREE.Group(); S.ortiz.torso.add(S.letSuit);
  { const greens = [0x9ad65a, 0x86c84a, 0xb2e07a, 0x7cc24a];
    for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; const m = new THREE.Mesh(geo('leafIco', () => new THREE.IcosahedronGeometry(1, 1)), lm44(greens[k % 4], { flatShading: true }));
      m.position.set(Math.sin(a) * 1.15, 0.0 + (k % 2) * 0.35, Math.cos(a) * 0.95); m.scale.set(1.0, 1.45, 0.45); m.rotation.set(Math.cos(a) * 0.3, a, -Math.sin(a) * 0.3); m.castShadow = true; S.letSuit.add(m); }
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; const m = new THREE.Mesh(geo('leafIco', () => new THREE.IcosahedronGeometry(1, 1)), lm44(greens[(k + 2) % 4], { flatShading: true }));
      m.position.set(Math.sin(a) * 1.0, 1.55, Math.cos(a) * 0.85); m.scale.set(0.7, 0.42, 0.7); m.castShadow = true; S.letSuit.add(m); } }
  S.letHat = new THREE.Group(); S.ortiz.head.add(S.letHat); S.letHat.position.y = 1.0;
  { const l = lettuce(0.95); l.position.y = 0.55; S.letHat.add(l); }
  S.ortizLet = holdIn(S.ortiz, lettuce(0.75), 'R', [0, -2.35, 0.55], [0, 0, 0]);
  S.rock = rockLump(); scene.add(S.rock); S.helmet = helmet(); scene.add(S.helmet); S.pine = pineapple(); scene.add(S.pine);
  // Grandpa's secret one-dollar ticket (it says ??? until the end)
  S.ticketMat = new THREE.MeshStandardMaterial({ map: ticketTex('???'), roughness: 0.7 });
  { const tk = new THREE.Group(), tg = new THREE.PlaneGeometry(1.7, 1.06);   // two faces back to back, so it reads the right way round from both sides
    const f = new THREE.Mesh(tg, S.ticketMat), b = new THREE.Mesh(tg, S.ticketMat); b.rotation.y = Math.PI; b.position.z = -0.01; tk.add(f, b);
    S.ticket = holdIn(S.grandpa, tk, 'R', [0.1, -2.35, 0.55], [-0.2, 0, 0]); }
  S.ticketWord = (w) => { S.ticketMat.map = ticketTex(w); S.ticketMat.needsUpdate = true; };
  S.oneBill = holdIn(S.grandpa, bill44(1), 'R', [0, -2.1, 0.4], [Math.PI / 2, 0, 0]);
  S.cash = holdIn(S.grandpa, bill44(9), 'R', [0, -2.1, 0.45], [Math.PI / 2, 0, 0]); S.cash.scale.setScalar(1.25);
  S.fifty = holdIn(S.librarian, bill44(1), 'R', [0, -2.05, 0.35], [Math.PI / 2, 0, 0]);
  // the mayor's donut and the crumbs in his mustache (Sergeant Sniffles' first case)
  S.mDonut = holdIn(S.mayor, (() => { const g = new THREE.Group(); const d = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.2, 10, 20, 4.6), mat(0xe0a060)); g.add(d); const ic = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.17, 10, 20, 4.6), mat(0xff8fb8)); ic.position.z = 0.06; g.add(ic); return g; })(), 'R', [0, -2.2, 0.4], [0, 0, 0]);
  S.mCrumbs = new THREE.Group(); S.mayor.head.add(S.mCrumbs);
  for (let k = 0; k < 9; k++) { const b = box(S.mCrumbs, 0.2, 0.15, 0.12, k % 3 ? 0xe8b070 : 0xff8fb8, -0.5 + k * 0.125, -0.1 - (k % 3) * 0.13, 0.63, { r: 0.04, cast: false }); void b; }
  // seven-year-old Ruthie's paintbrush and pot of cream paint
  S.brush = holdIn(S.ruthie, (() => { const g = new THREE.Group(); box(g, 0.12, 1.1, 0.12, 0xd8a070, 0, 0, 0, { r: 0.03 }); box(g, 0.16, 0.3, 0.16, 0xf6eac4, 0, -0.65, 0, { r: 0.05 }); return g; })(), 'R', [0, -2.0, 0.3], [0.9, 0, 0]);
  S.pot = new THREE.Group(); scene.add(S.pot); { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.5, 14), mat(0xb8b8c0, { metalness: 0.5, roughness: 0.4 })); c.position.y = 0.25; S.pot.add(c); const pt = new THREE.Mesh(new THREE.CircleGeometry(0.32, 14), mat(0xf6eac4)); pt.rotation.x = -Math.PI / 2; pt.position.y = 0.51; S.pot.add(pt); }
  // MISSING posters on the lamp posts
  S.posters = [];
  for (const [x, z, ry] of [[-40, -8.8, 0], [14, -8.8, 0], [48, -8.8, 0], [20, 8.8, Math.PI], [-20, 8.8, Math.PI], [84, -8.8, 0]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.5), new THREE.MeshStandardMaterial({ map: posterTex(), roughness: 0.8 }));
    m.position.set(x + Math.sin(ry) * 0.36, 5.4, z + Math.cos(ry) * 0.36); m.rotation.y = ry; scene.add(m); S.posters.push(m);
  }
  S.crowd44 = new Crowd(scene, Array.from({ length: 26 }, () => ({ x: 0, z: 0 })), { seed: 17, faces: ['smile', 'happy', 'grin', 'gasp', 'shock', 'worried', 'sweet', 'gladCry', 'teary', 'laugh', 'determined'] });
  S.crowds.push(S.crowd44);

  // ---------- effects ----------
  S.burst = K.sparkle(scene); S.burst2 = K.sparkle(scene, 0xffd9a0); S.heart = K.sparkle(scene, 0xff7aa8);
  // bread crumbs tossed to the ducks
  const NC = 40;
  S.crumbMesh = new THREE.InstancedMesh(geo('crumb', () => new THREE.BoxGeometry(0.16, 0.12, 0.16)), mat(0xe8c890, { roughness: 0.8 }), NC);
  S.crumbMesh.frustumCulled = false; S.crumbMesh.visible = false; scene.add(S.crumbMesh);
  const cr2 = rng(41), cbase = Array.from({ length: NC }, () => [cr2(), cr2(), cr2(), cr2()]);
  S.crumbs = (from, to, T, on = true) => {
    S.crumbMesh.visible = on; if (!on) return;
    const M4 = new THREE.Matrix4(), v = new THREE.Vector3();
    cbase.forEach(([ph, a, b, c], i) => {
      const f = (ph + T * 0.55) % 1;
      const tx = to[0] + (a - 0.5) * 7, tz = to[2] + (b - 0.5) * 5;
      if (f < 0.7) { const g = f / 0.7; v.set(lerp(from[0], tx, g), lerp(from[1], 0.3, g) + Math.sin(Math.PI * g) * 2.4, lerp(from[2], tz, g)); }
      else v.set(tx, 0.28, tz);
      M4.makeTranslation(v.x, v.y, v.z); S.crumbMesh.setMatrixAt(i, M4);
    });
    S.crumbMesh.instanceMatrix.needsUpdate = true;
  };
  // ripples under the ducks
  S.ripples = Array.from({ length: 9 }, () => { const m = new THREE.Mesh(geo('rip', () => new THREE.RingGeometry(0.85, 1.0, 28)), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, depthWrite: false })); m.rotation.x = -Math.PI / 2; scene.add(m); return m; });
  // lamp glows (night)
  S.glows = [];
  const gm = new THREE.SpriteMaterial({ map: glowSprite(), color: 0xffc56b, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  for (const [x, y, z] of S.parkLamps) { const s = new THREE.Sprite(gm); s.position.set(x, y, z); s.scale.set(7, 7, 1); scene.add(s); S.glows.push(s); }
  S.glowMat = gm;
  S.lampLight = new THREE.PointLight(0xffc27a, 0, 40, 1.6); S.lampLight.position.set(BENCH[0] - 1, 9, BENCH[1] + 3); scene.add(S.lampLight);
  // falling leaves around the tree (Ortiz rustles)
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  S.putDog = (d, x, z, ry, pose = {}, y = 0) => { d.root.visible = true; d.at(x, y, z, ry); d.pose(pose); return d; };

  // ---------- light moods: 0 day, 1 sunset, 2 night ----------
  const PAL = [
    { sun: 0xfff0d6, si: 3.0, hemi: 0xdcefff, hi: 1.25, top: 0x2f86e0, bot: 0xcfe8ff, fog: 0xcfe6fb, sy: 1.0 },
    { sun: 0xff9a5a, si: 2.5, hemi: 0xffc8a8, hi: 0.95, top: 0x5a5ad0, bot: 0xffa070, fog: 0xf2b090, sy: 0.32 },
    { sun: 0x8fa8ff, si: 0.55, hemi: 0x6a7ac8, hi: 0.42, top: 0x0b1440, bot: 0x2a3a7a, fog: 0x1c2858, sy: 1.0 },
  ];
  const cA = new THREE.Color(), cB = new THREE.Color();
  const mix = (a, b, k) => cA.setHex(a).lerp(cB.setHex(b), k).getHex();
  S.mood = 0;
  S.setMood = (k) => {
    k = clamp(k, 0, 2); S.mood = k;
    const i = Math.min(1, Math.floor(k)), f = k - i, A = PAL[i], B = PAL[i + 1];
    S.sun.color.setHex(mix(A.sun, B.sun, f)); S.sun.intensity = lerp(A.si, B.si, f);
    S.hemi.color.setHex(mix(A.hemi, B.hemi, f)); S.hemi.intensity = lerp(A.hi, B.hi, f);
    S.sky.material.uniforms.top.value.setHex(mix(A.top, B.top, f));
    S.sky.material.uniforms.bottom.value.setHex(mix(A.bot, B.bot, f));
    scene.fog.color.setHex(mix(A.fog, B.fog, f));
    const night = clamp(k - 1);
    S.stars.material.opacity = night * 0.9;
    for (const m of S.lampMats) m.emissiveIntensity = night * 2.2;
    for (const m of S.winMats) m.emissiveIntensity = night * 0.9;
    S.glowMat.opacity = night * 0.85;
    S.lampLight.intensity = night * 40;
    S.waterMat.color.setHex(mix(i === 0 ? 0x3aa0d8 : 0x7a8ac8, i === 0 ? 0x7a8ac8 : 0x1a2a5a, f));
  };
  // keep the shadow box where the camera looks; a low sun at sunset
  S.light = (x, z, k = 1, front = false) => {   // front: the sun comes from the north (lights faces on the bench)
    S.sunAt(x, z, k);
    const sy = S.mood <= 1 ? lerp(1, PAL[1].sy, S.mood) : lerp(PAL[1].sy, 1, S.mood - 1);
    S.sun.position.set(x - 90 * k * (1 - sy) + 55 * k * sy, 95 * k * sy + 12, z + (front ? -75 : 75) * k);
  };
  S.reset = () => {
    S.setMood(0);
    for (const cw of S.crowds) cw.visible = false;
    for (const b of [S.burst, S.burst2, S.heart]) b([0, 0, 0], 1, 0);
    S.crumbs(null, null, 0, false);
    S.ducks.forEach((d) => { d.visible = false; }); S.ripples.forEach((r) => { r.visible = false; });
    S.bird.visible = false; S.folded.visible = false; S.cake.top.position.y = 5.6; S.cake.top.rotation.set(0, 0, 0); S.mail.door.rotation.x = 0;
    S.paper.position.set(0, 3.1, 2.0); S.paper.visible = true; S.myPaper.position.set(0, 3.1, 2.0); S.myPaper.visible = true;
    S.magni.visible = true; S.bigTrophy.visible = false; S.frost.visible = false; S.bell.rotation.set(0, 0, 0);
    for (const d of [...S.dogs, S.bigDog, S.smallDog, S.sniff]) d.root.visible = false;
    S.drone.visible = false; S.bag.visible = false; S.sandwiches.forEach((x) => { x.visible = false; });
    S.knit.visible = true; S.grandma.root.add(S.knit); S.knit.position.set(0, 2.5, 1.55); S.gmTrophy.visible = false; S.dogPaper.visible = false; S.bag2.visible = true;
    S.paperY.position.set(0, 4.45, 2.0); S.ortizMag.visible = false; S.binoEye.visible = false; S.bino.visible = false; for (const m of S.ortizTree) m.visible = true;
    S.setClock(16.5);
    S.lampLight.position.set(BENCH[0] - 1, 9, BENCH[1] + 3); S.lampLight.distance = 40;
    // Part 44
    for (const t of [S.shelly, S.baby]) { t.root.visible = false; t.rDec.visible = true; t.setFace(t === S.baby ? 'baby' : 'neutral'); t.pose({}); t.root.scale.setScalar(t === S.baby ? 0.34 : 1); }
    S.bunny.visible = false; S.bunny.userData.shh(false); S.books.visible = false; S.pickles.root.visible = false; S.pickChoc.visible = true;
    S.fairCake.g.visible = false; S.letSuit.visible = false; S.letHat.visible = false; S.ortizLet.visible = false;
    S.rock.visible = false; S.helmet.visible = false; S.pine.visible = false; S.ticket.visible = false; S.ticketWord('???'); S.oneBill.visible = false; S.cash.visible = false; S.fifty.visible = false;
    S.mDonut.visible = false; S.mCrumbs.visible = false; S.brush.visible = false; S.pot.visible = false; S.libBook.visible = false;
    S.bedHat.visible = false; S.bowlLettuce.visible = true; S.pile.visible = false; S.betSecret(); S.pinned.visible = true; S.ticket.rotation.set(-0.2, 0, 0);
    for (const r of S.betRows) { r.m.emissiveIntensity = 0; r.hl.material.opacity = 0; }
    for (const m of S.posters) m.visible = false;
    S.banNow.visible = true; S.banFair.visible = false; S.wanted.g.visible = false;
    for (const m of S.ortizTree) m.visible = false;
    S.magni.visible = false; S.knit.visible = false; S.meggy.visible = false; S.paper.visible = false; S.myPaper.visible = false;
    S.willow.sway(0); S.willow.open(0); S.trophies.visible = false; S.bed.visible = true;
  };
  S.setClock = (h) => { S.handH.rotation.z = -h / 12 * Math.PI * 2; S.handM.rotation.z = -(h % 1) * Math.PI * 2; };
  // the ducks paddle in slow loops; c = centre to gather round (crumbs), g = how gathered
  S.duckSwim = (T, c = null, g = 0) => {
    S.ducks.forEach((d, i) => {
      d.visible = true;
      const a = T * (0.12 + (i % 3) * 0.03) * (i % 2 ? 1 : -1) + i * 0.7, rr = 4 + (i * 1.7) % 9;
      let x = POND[0] + Math.cos(a) * rr, z = POND[1] + Math.sin(a) * rr;
      if (c) { const k = clamp(g); x = lerp(x, c[0] + Math.cos(i * 2.4) * (1.6 + (i % 3)), k); z = lerp(z, c[2] + Math.sin(i * 2.4) * (1.2 + (i % 3) * 0.7), k); }
      d.position.set(x, 0.22 + Math.sin(T * 3 + i) * 0.04, z);
      d.rotation.y = c && g > 0.5 ? Math.atan2(c[0] - x, c[2] - z) + Math.sin(T * 2 + i) * 0.3 : a + (i % 2 ? Math.PI : 0);
      d.userData.head.rotation.x = c && g > 0.5 ? Math.max(0, Math.sin(T * 5 + i * 1.3)) * 0.8 : 0;
      const r = S.ripples[i]; r.visible = true; r.position.set(x, 0.25, z); const f = (T * 0.6 + i * 0.37) % 1; r.scale.setScalar(0.8 + f * 1.8); r.material.opacity = 0.35 * (1 - f);
    });
  };
  S.reset();
  return S;
}
