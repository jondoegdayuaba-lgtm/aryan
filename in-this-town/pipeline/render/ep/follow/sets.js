// Sets for "In This Town - The First Follower" (Part 20).
// 'town': Main Street (my house, Bella's pink house, the dentist with a giant tooth, the cheese shop with the mouse hole,
//         the school at the east end), sunny all day. One big instanced crowd plays everybody's followers.
// 'rooms': Bella's hallway (the bathroom door), Leo's hallway, the dentist's room, the school cafeteria.
import * as THREE from 'three';
import { box, mat, geo, canvasTex, rng, clamp, lerp } from '/src/lib.js';
import { Character } from '/src/char.js';
import { Pet } from '/src/animals.js';
import { Crowd, rows } from '/src/crowd.js';
import * as K from '/src/kit.js';

// ---------- looks ----------
export const ME = { roblox: true, skin: 0xf3c9a2, hair: 0x3a2414, hairStyle: 'messy', shirt: 0x2f8fd6, hoodie: true, pants: 0x2a2f3a, jeans: true,
  sneakers: 0xffd34d, sole: 0xffffff, scale: 0.86 };
export const LEO = { roblox: true, skin: 0xc68e62, hair: 0x15110e, hairStyle: 'bangs', shirt: 0x3ecf8e, hoodie: true, pants: 0x34405e, jeans: true,
  sneakers: 0xe0453a, sole: 0xffffff, scale: 0.84 };
const BELLA = { roblox: true, tee: true, skin: 0xf6d2b0, hair: 0xf2c75c, hairStyle: 'ponytail', shirt: 0xff6fb0, pants: 0xffffff,
  sneakers: 0xffffff, sole: 0xff6fb0, hat: 'bow', hatColor: 0xff3d8a, scale: 0.86 };
const MOM = { roblox: true, skin: 0xf3c9a2, hair: 0x5a3018, hairStyle: 'long', shirt: 0xff8fb0, jacket: 0xffffff, pants: 0x3c3a5c,
  shoes: 0xd94a3d, sole: 0xffffff };
const GRANDMA = { roblox: true, skin: 0xf3d0b0, hair: 0xdedede, hairStyle: 'bun', glasses: true, shirt: 0xb06fb0, jacket: 0xf6b8cc, buttons: 0xffffff,
  pants: 0x6a5a7a, shoes: 0x6b4630, sole: 0x3a2a1e, scale: 0.92 };
const DAD = { roblox: true, skin: 0xf0c8a0, hair: 0x3a2414, hairStyle: 'short', mustache: 0x3a2414, shirt: 0x4f9a5a, pants: 0x6b5b44,
  shoes: 0x3a2a1e, sole: 0x1a1a1e };
const DENTIST = { roblox: true, skin: 0xe3b48b, hair: 0x6b3a1e, hairStyle: 'bun', glasses: true, shirt: 0x7fd0e8, jacket: 0xffffff, buttons: 0x9adff0,
  pants: 0x7fd0e8, shoes: 0xffffff, sole: 0xdddddd };

// ---------- layout ----------
export const MY_H = [0, -22];        // my house (north side, faces +z)
export const BELLA_H = [-64, -22];   // Bella's pink house
export const DENT = [-120, -22];     // the dentist (a giant tooth on the roof)
export const CHEESE = [60, 22];      // the cheese shop (south side, faces -z); the mouse hole at HOLE
export const HOLE = [66, 21.9];
export const LEO_H = [98, 22];      // Leo's new house (south side, faces -z)
export const SCHOOL = [130, -22];    // the school at the east end (faces +z)
export const BOX = [36, -10.6];      // the mailbox I pretend to be (north sidewalk)
export const TREE = [52, -12.8];     // the tree I pretend to be next to
export const NWALK = -9.6, SWALK = 9.6;   // the sidewalks' middle lines
// rooms (in the 'rooms' scene)
export const HALL_B = [0, 0];        // Bella's hallway (bathroom door at the back, z = -14)
export const HALL_L = [60, 0];       // Leo's hallway
export const DROOM = [120, 0];       // the dentist's room
export const CAFE = [220, 0];        // the cafeteria (back wall z = -26)
export const TABLES = [[-22, -17], [22, -17], [-22, -3], [0, -3], [22, -3], [-22, 11], [0, 11], [22, 11]].map(([x, z]) => [CAFE[0] + x, CAFE[1] + z]);
export const LEO_T = [CAFE[0], CAFE[1] - 17];   // Leo's table: at the back, under the LUNCH sign
export const SEAT_Y = 0.85;          // root height for someone sitting on a cafeteria bench
export const DOOR_C = [220 - 37.6, 4];   // the cafeteria's side door (left wall)

// ---------- props ----------
function holdIn(c, obj, side = 'R', off = [0, -2.1, 0.25], rot = [0, 0, 0]) {
  const sh = side === 'R' ? c.shR : c.shL;
  obj.position.set(...off); obj.rotation.set(...rot); sh.add(obj); return obj;
}
function backpack(color = 0xffd34d) {
  const g = new THREE.Group();
  box(g, 1.6, 1.9, 0.75, color, 0, 0, 0, { r: 0.28 });
  box(g, 1.2, 0.8, 0.3, 0xe0453a, 0, -0.38, 0.46, { r: 0.12 });
  box(g, 1.64, 0.18, 0.78, 0x2b3a67, 0, 0.55, 0, { r: 0.06 });
  return g;
}
// the phone and its screen: a little social app profile (redrawn when the numbers change)
function phoneScreen() {
  const cv = document.createElement('canvas'); cv.width = 360; cv.height = 720;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  let last = '';
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const draw = ({ name = '@leo.newkid', followers = 0, following = false, press = 0 } = {}) => {
    const key = `${name}|${followers}|${following}|${press.toFixed(2)}`;
    if (key === last) return; last = key;
    const g = cv.getContext('2d'), W = cv.width, H = cv.height;
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
    // status bar + header
    g.fillStyle = '#111'; g.font = '600 22px Montserrat, sans-serif'; g.textAlign = 'left'; g.fillText('9:41', 24, 38);
    g.textAlign = 'right'; g.fillText('●●● ▮', W - 22, 38);
    g.fillStyle = '#f2f2f6'; g.fillRect(0, 56, W, 70);
    g.fillStyle = '#111'; g.textAlign = 'center'; g.font = '800 30px Montserrat, sans-serif'; g.fillText(name, W / 2, 102);
    // avatar
    g.fillStyle = '#3ecf8e'; g.beginPath(); g.arc(W / 2, 222, 74, 0, 6.3); g.fill();
    g.fillStyle = '#c68e62'; rr(g, W / 2 - 40, 178, 80, 78, 18); g.fill();
    g.fillStyle = '#15110e'; rr(g, W / 2 - 44, 170, 88, 30, 10); g.fill();
    g.fillStyle = '#15110e'; g.fillRect(W / 2 - 22, 214, 10, 12); g.fillRect(W / 2 + 12, 214, 10, 12);
    g.strokeStyle = '#15110e'; g.lineWidth = 4; g.beginPath(); g.arc(W / 2, 234, 12, 0.3, Math.PI - 0.3); g.stroke();
    // stats
    const stat = (x, n, l) => { g.fillStyle = '#111'; g.font = '900 44px Montserrat, sans-serif'; g.fillText(String(n), x, 368); g.fillStyle = '#777'; g.font = '600 22px Montserrat, sans-serif'; g.fillText(l, x, 400); };
    stat(W * 0.2, 0, 'Posts'); stat(W * 0.5, followers.toLocaleString('en-US'), 'Followers'); stat(W * 0.8, 0, 'Following');
    // the button
    const bw = 280, bh = 74, bx = W / 2 - bw / 2, by = 440, s = 1 - 0.08 * press;
    g.save(); g.translate(W / 2, by + bh / 2); g.scale(s, s); g.translate(-W / 2, -(by + bh / 2));
    g.fillStyle = following ? '#e8e8ee' : '#ff2d6f'; rr(g, bx, by, bw, bh, 18); g.fill();
    g.fillStyle = following ? '#111' : '#ffffff'; g.font = '900 34px Montserrat, sans-serif'; g.fillText(following ? 'Following ✓' : 'Follow', W / 2, by + 50);
    g.restore();
    // empty posts grid
    g.strokeStyle = '#e4e4ea'; g.lineWidth = 2;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { rr(g, 18 + i * 110, 548 + j * 84, 104, 78, 8); g.stroke(); }
    g.fillStyle = '#aaa'; g.font = '600 22px Montserrat, sans-serif'; g.fillText('No posts yet', W / 2, 600);
    tex.needsUpdate = true;
  };
  draw();
  return { tex, draw };
}
function phone(screen) {
  const g = new THREE.Group();
  box(g, 1.05, 2.0, 0.12, 0x1a1a22, 0, 0, 0, { r: 0.1 });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(0.94, 1.88), new THREE.MeshBasicMaterial({ map: screen.tex, color: 0xd2d2d2, toneMapped: false })); s.position.z = 0.065; g.add(s);
  return g;
}
// the pigeon: grey, a shiny green-purple neck, orange eyes; bobs its head when it walks
function pigeon() {
  const g = new THREE.Group();
  const grey = mat(0x9098a8, { roughness: 0.6 }), wingM = mat(0x767d8e, { roughness: 0.65 }), headM = mat(0xa2a9b8, { roughness: 0.55 });
  const b = new THREE.Mesh(geo('pgBody', () => new THREE.SphereGeometry(0.5, 18, 12)), grey); b.scale.set(0.82, 0.78, 1.2); b.position.y = 0.62; g.add(b);
  // tail: a short dark fan with a black tip
  const tail = new THREE.Mesh(geo('pgTail', () => new THREE.SphereGeometry(0.3, 12, 6)), wingM); tail.scale.set(1.0, 0.22, 1.2); tail.position.set(0, 0.72, -0.62); tail.rotation.x = -0.3; g.add(tail);
  const tip = new THREE.Mesh(geo('pgTip', () => new THREE.SphereGeometry(0.2, 10, 5)), mat(0x3a3c46)); tip.scale.set(1.25, 0.24, 0.55); tip.position.set(0, 0.8, -0.86); tip.rotation.x = -0.3; g.add(tip);
  // the shiny green-purple neck and breast
  const neck = new THREE.Group(); neck.position.set(0, 0.86, 0.34); g.add(neck);
  const nk = new THREE.Mesh(geo('pgNeck', () => new THREE.SphereGeometry(0.25, 14, 10)), mat(0x5f8f86, { roughness: 0.3, metalness: 0.35 })); nk.scale.set(1, 1.1, 1); neck.add(nk);
  const nk2 = new THREE.Mesh(geo('pgNeck2', () => new THREE.SphereGeometry(0.16, 12, 8)), mat(0x7e7096, { roughness: 0.3, metalness: 0.3 })); nk2.scale.set(1, 0.8, 0.7); nk2.position.set(0, -0.12, 0.15); neck.add(nk2);
  const head = new THREE.Group(); head.position.set(0, 0.26, 0.1); neck.add(head);
  const h = new THREE.Mesh(geo('pgHead', () => new THREE.SphereGeometry(0.25, 14, 10)), headM); head.add(h);
  const bk = new THREE.Mesh(geo('pgBeak', () => new THREE.ConeGeometry(0.06, 0.22, 8)), mat(0x3a3a40)); bk.rotation.x = Math.PI / 2; bk.position.set(0, -0.03, 0.28); head.add(bk);
  const cere = new THREE.Mesh(geo('pgCere', () => new THREE.SphereGeometry(0.055, 8, 6)), mat(0xf4f4f4)); cere.scale.set(1.2, 0.8, 1); cere.position.set(0, 0.03, 0.22); head.add(cere);
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(geo('pgEye', () => new THREE.SphereGeometry(0.075, 10, 8)), mat(0xff8a1a, { roughness: 0.3 })); e.position.set(s * 0.15, 0.06, 0.15); head.add(e);
    const pp = new THREE.Mesh(geo('pgPup', () => new THREE.SphereGeometry(0.045, 8, 6)), mat(0x111111)); pp.position.set(s * 0.185, 0.07, 0.19); head.add(pp);
    // wings: soft ovals hugging the body, with two dark bars; they pivot at the shoulder to flap
    const wp = new THREE.Group(); wp.position.set(s * 0.3, 0.88, -0.05); g.add(wp); (g.userData.wings ||= []).push(wp);
    const wg = new THREE.Mesh(geo('pgWing', () => new THREE.SphereGeometry(0.4, 14, 8)), wingM); wg.scale.set(0.22, 0.6, 1.05); wg.position.set(s * 0.06, -0.2, -0.08); wp.add(wg);
    const lg = box(g, 0.06, 0.3, 0.06, 0xe06a6a, s * 0.15, 0.15, 0.08, { r: 0.02 }); void lg;
    box(g, 0.14, 0.04, 0.22, 0xe06a6a, s * 0.15, 0.02, 0.14, { r: 0.02 });
  }
  g.userData.neck = neck; g.userData.head = head;
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return g;
}
function mouse() {
  const g = new THREE.Group();
  const grey = mat(0xb8b0b8, { roughness: 0.6 });
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 8), grey); b.scale.set(0.8, 0.7, 1.3); b.position.y = 0.3; g.add(b);
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), grey); h.position.set(0, 0.42, 0.42); h.scale.set(1, 0.9, 1.2); g.add(h);
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 12), mat(0xffb3c6)); e.rotation.x = Math.PI / 2; e.position.set(s * 0.17, 0.66, 0.36); g.add(e);
    const ey = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 5), mat(0x111111)); ey.position.set(s * 0.09, 0.5, 0.6); g.add(ey);
  }
  const n = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 5), mat(0xff6f91)); n.position.set(0, 0.42, 0.68); g.add(n);
  const tl = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.25, -0.4), new THREE.Vector3(0.1, 0.35, -0.8), new THREE.Vector3(-0.05, 0.6, -1.1)]), 10, 0.03, 5), mat(0xffb3c6)); g.add(tl);
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return g;
}
function cheeseWedge(s = 1) {
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(1.6, 0); sh.lineTo(0, 1.0); sh.lineTo(0, 0);
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.9, bevelEnabled: false }), mat(0xffcf3a, { roughness: 0.6 }));
  m.scale.setScalar(s); m.castShadow = true; return m;
}
function leafyBranch() {
  const g = new THREE.Group();
  box(g, 0.18, 1.8, 0.18, 0x7a5236, 0, 0.5, 0, { r: 0.04 });
  const lm = mat(0x4fae45, { roughness: 0.85, flatShading: true });
  for (const [x, y, s] of [[0, 1.6, 0.75], [-0.4, 1.2, 0.55], [0.42, 1.3, 0.6]]) { const m = new THREE.Mesh(geo('lfIco', () => new THREE.IcosahedronGeometry(1, 1)), lm); m.position.set(x, y, 0); m.scale.setScalar(s); m.castShadow = true; g.add(m); }
  return g;
}

// ---------- the street ----------
function mainStreet(p, S) {
  K.roadX(p, -240, 240, 0, { w: 14, walk: 5 });
  const sid = [0xb9e2b2, 0xe7e1f4, 0xa9d3ef, 0xf0c7a0, 0xffffff, 0xd9c4f0];
  const roofs = [0xb5473a, 0x4a4e69, 0x7a4b3a, 0x3d6b8f, 0x5a7a3a];
  const doors = [0xd94a3d, 0x2a9d8f, 0x3b6fd1, 0x2e8b57, 0xf28c28, 0x8e44ad];
  let i = 0;
  for (const x of [-220, -186, BELLA_H[0], -30, MY_H[0], 34, 70]) {
    const o = { x, z: -22, siding: sid[i % sid.length], roof: roofs[(i * 3) % roofs.length], door: doors[(i * 5) % doors.length], seed: 40 + i };
    if (x === MY_H[0]) Object.assign(o, { siding: 0xa9d3ef, roof: 0x7a4b3a, door: 0xd94a3d, porch: true, seed: 3 });
    if (x === BELLA_H[0]) Object.assign(o, { siding: 0xffb3d1, roof: 0xd94a8a, door: 0xffffff, shutter: 0xff6fb0, porch: true, seed: 7 });
    K.cottage(p, o); i++;
  }
  for (const x of [-222, -190, -158, -126, -94, -62, -30, 2, 30, 98, 130, 162]) K.cottage(p, { x, z: 22, ry: Math.PI, siding: sid[(i + 2) % sid.length], roof: roofs[(i * 2) % roofs.length], door: doors[(i * 3) % doors.length], seed: 60 + i++ });
  // Bella's house: a giant ring light and a heart sign on the lawn
  { const [bx, bz] = BELLA_H;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.35, 10, 32), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.6 })); ring.position.set(bx - 7, 7.2, bz + 7); p.add(ring);
    box(p, 0.3, 5.2, 0.3, 0x2a2a30, bx - 7, 2.6, bz + 7, { r: 0.05 });
    const sg = K.signBoard ? null : null; void sg;
    const hs = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.5), new THREE.MeshStandardMaterial({ map: K.signTex('♥ BELLA ♥', { bg: '#ff6fb0', fg: '#ffffff', w: 512, h: 160 }) })); hs.position.set(bx + 6.5, 3.4, bz + 7.2); p.add(hs);
    box(p, 0.25, 2.6, 0.25, 0xffffff, bx + 6.5, 1.3, bz + 7.1, { r: 0.04 }); }
  // the dentist: a giant tooth on the roof
  { const [dx, dz] = DENT;
    K.shop(p, { x: dx, z: dz, W: 20, H: 15, D: 14, wall: 0xe8f6fb, awning: [0x58c4f0, 0xffffff], sign: 'DENTIST', signBg: '#58c4f0', signFg: '#ffffff' });
    const t = new THREE.Group(); t.position.set(dx, 15, dz - 6); p.add(t);
    const wm = mat(0xffffff, { roughness: 0.35 });
    box(t, 5, 4.2, 3, 0, 0, 4.6, 0, { r: 1.2, material: wm });
    for (const s of [-1, 1]) { const r = box(t, 1.6, 3.4, 2.4, 0, s * 1.5, 2.2, 0, { r: 0.7, material: wm }); r.rotation.z = s * 0.12; }
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), mat(0x1a1a22)); eyeL.position.set(-0.8, 5.2, 1.52); t.add(eyeL);
    const eyeR = eyeL.clone(); eyeR.position.x = 0.8; t.add(eyeR);
    const sm = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.1, 6, 16, Math.PI), mat(0x1a1a22)); sm.rotation.z = Math.PI; sm.position.set(0, 4.5, 1.52); t.add(sm);
    t.traverse((m) => { if (m.isMesh) m.castShadow = true; }); }
  // the cheese shop, with a mouse hole by the door
  { const [cx, cz] = CHEESE;
    K.shop(p, { x: cx, z: cz, ry: Math.PI, W: 22, H: 15, D: 14, wall: 0xfff1c4, awning: [0xffcf3a, 0xffffff], sign: 'CHEESE', signBg: '#ffcf3a', signFg: '#6a4a1a' });
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.66, 24, 0, Math.PI), mat(0x0e0c10, { roughness: 1 })); hole.position.set(HOLE[0], 0.12, HOLE[1] - 0.06); hole.rotation.y = Math.PI; p.add(hole);
    const big = cheeseWedge(2.2); big.position.set(cx - 8, 15, cz + 3); big.rotation.y = Math.PI * 0.85; p.add(big);
    for (let k = 0; k < 3; k++) { const w = cheeseWedge(0.6); w.position.set(cx + 3.5 + k * 1.3, 0.1, cz - 1.6); w.rotation.y = k; p.add(w); } }
  // the school
  { const [x, z] = SCHOOL;
    K.shop(p, { x, z, W: 42, H: 17, D: 18, wall: 0xe8a07c, trim: 0xffffff, awning: null, sign: 'TOWN SCHOOL', signBg: '#2b3a67', signFg: '#ffffff' });
    box(p, 7.4, 7.6, 0.4, 0xffffff, x, 3.8, z + 0.15, { r: 0.04 });
    box(p, 3.3, 7.0, 0.3, 0xd94a3d, x - 1.75, 3.5, z + 0.3, { r: 0.04 }); box(p, 3.3, 7.0, 0.3, 0xd94a3d, x + 1.75, 3.5, z + 0.3, { r: 0.04 });
    box(p, 0.25, 9, 0.25, 0xdddddd, x + 16, 4.5, z + 6, { r: 0.04 });
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(3, 1.8), mat(0x2f8fd6, { side: THREE.DoubleSide })); fl.position.set(x + 17.5, 8.0, z + 6); p.add(fl); }
  // Leo's new house (south side, x 98): moving boxes on the lawn
  { const br = rng(77); for (let k = 0; k < 7; k++) { const bx = box(p, 2.2 + br() * 0.8, 1.8 + br() * 0.6, 2.0, 0xc89a5a, LEO_H[0] - 6 + (k % 4) * 2.6 + br() * 0.4, 0.95 + (k >= 4 ? 2.1 : 0), LEO_H[1] - 7 + (k % 2) * 0.4, { r: 0.05 }); bx.rotation.y = (br() - 0.5) * 0.4; box(p, 0.5, 0.06, 2.05, 0xe8d8b0, bx.position.x, bx.position.y + 0.95, bx.position.z, { r: 0.01 }); } }
  // my mailbox stop, and the tree I "become"
  K.mailbox(p, BOX[0], BOX[1], 0, 0x2f5d8a);
  K.leafyTree(p, TREE[0], TREE[1], 1.15, 2);
  // street furniture
  const lamps = [];
  for (const x of [-210, -176, -130, -96, -40, 14, 48, 84, 110]) lamps.push(K.lampPost(p, x, -8.8));
  for (const x of [-200, -160, -110, -70, -20, 20, 84, 120, 150]) lamps.push(K.lampPost(p, x, 8.8));
  for (const [x, s, k] of [[-200, 1.2, 1], [-150, 1.0, 2], [-86, 1.0, 1], [-44, 1.1, 3], [20, 1.0, 1], [92, 1.0, 3]]) K.leafyTree(p, x, -12.8, s, k);
  for (const [x, s] of [[-214, 1.1], [-178, 1.0], [-142, 1.2], [-110, 1.0], [-78, 1.1], [-46, 1.0], [-14, 1.1], [18, 1.0], [46, 1.1], [114, 1.1], [146, 1.0]]) K.leafyTree(p, x, 12.6, s, 4);
  K.car(p, -232, -4.2, Math.PI / 2, 0x3ecf8e); K.car(p, 200, 4.0, -Math.PI / 2, 0xffd34d);
  K.hydrant(p, -100, 9.4); K.hydrant(p, 90, -9.2);
}

// ---------- the cast (built into each scene) ----------
function cast(scene, S, extra = {}) {
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.me = mk('me', ME); S.leo = mk('leo', LEO); S.bella = mk('bella', BELLA); S.mom = mk('mom', MOM); S.grandma = mk('grandma', GRANDMA);
  S.dad = mk('dad', DAD);
  { const bp = backpack(0xffd34d); bp.position.set(0, 1.1, -0.95); S.leo.torso.add(bp); S.leoPack = bp; }
  { const bp = backpack(0xe0453a); bp.position.set(0, 1.1, -0.95); S.me.torso.add(bp); S.myPack = bp; }
  // Bella's selfie phone
  S.bellaPhone = holdIn(S.bella, (() => { const g = new THREE.Group(); box(g, 0.9, 1.7, 0.12, 0xff6fb0, 0, 0, 0, { r: 0.1 }); return g; })(), 'R', [0, -2.3, 0.35], [-1.2, 0, 0]);
  S.pigeon = pigeon(); S.pigeon.visible = false; scene.add(S.pigeon);
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  // the pigeon: walk = phase of its waddle (head bob); peck 0..1
  S.putPigeon = (x, z, ry, { walk = null, peck = 0, y = 0, s = 1.3, flap = 0, T = 0, look = 0 } = {}) => {
    const pg = S.pigeon; pg.visible = true; pg.position.set(x, y + (walk != null ? Math.abs(Math.sin(walk * Math.PI)) * 0.06 : 0), z); pg.rotation.set(0, ry, 0); pg.scale.setScalar(s);
    const bob = walk != null ? (Math.sin(walk * Math.PI * 2) > 0 ? 0.18 : -0.06) : 0;
    pg.userData.neck.position.z = 0.34 + bob; pg.userData.neck.rotation.x = peck * 1.0; pg.userData.neck.rotation.y = look;
    pg.userData.wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * flap * (0.6 + Math.sin(T * 38) * 0.9); });
  };
  S.hideCast = () => { for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.scale.setScalar(c.o.scale ?? 1); } S.pigeon.visible = false; S.leoPack.visible = true; S.bellaPhone.visible = true; };
  Object.assign(S, extra);
}

// ---------- the town scene ----------
export function makeTown() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { shadow: 60 }));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ map: K.grassTex(), roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  K.mountains(scene, { r0: 1000, r1: 1250, n: 30 });
  mainStreet(scene, S);
  const fr = rng(31);
  for (let k = 0; k < 220; k++) {
    const x = (fr() - 0.5) * 900, z = (fr() - 0.5) * 900;
    if (Math.abs(z) < 44 && x > -260 && x < 260) continue;
    K.leafyTree(scene, x, z, 0.9 + fr() * 0.7, Math.floor(fr() * 9));
  }
  cast(scene, S);
  S.dentist = null;
  S.cat = new Pet({ kind: 'cat', fur: 0xf28c28, belly: 0xfff0dc, ear: 0xf28c28, collar: 0x2f8fd6, scale: 0.9 }); S.cat.root.visible = false; scene.add(S.cat.root);
  S.mouse = mouse(); S.mouse.visible = false; scene.add(S.mouse);
  S.putCat = (x, z, ry, pose = {}, y = 0) => { S.cat.root.visible = true; S.cat.at(x, y, z, ry); S.cat.pose(pose); return S.cat; };
  S.myPhone = phoneScreen(); S.phone = holdIn(S.me, phone(S.myPhone), 'R', [0.2, -2.45, 0.55], [-1.35, 0, 0]); S.phone.visible = false;
  S.branchL = holdIn(S.me, leafyBranch(), 'L', [0, -2.15, 0], [Math.PI, 0, 0]); S.branchR = holdIn(S.me, leafyBranch(), 'R', [0, -2.15, 0], [Math.PI, 0, 0]);
  // the phone close-up: a big phone and a thumb, placed in front of the camera
  S.bigPhone = new THREE.Group(); scene.add(S.bigPhone); S.bigPhone.visible = false;
  S.bigPhone.add(phone(S.myPhone));
  { const hand = new THREE.Group(); S.bigPhone.add(hand); S.thumb = new THREE.Group(); hand.add(S.thumb);
    box(hand, 1.2, 1.5, 0.4, ME.skin, 0.12, -0.95, -0.3, { r: 0.2 });
    for (let k = 0; k < 3; k++) box(hand, 0.34, 0.3, 0.36, ME.skin, -0.56, -0.25 - k * 0.36, 0.02, { r: 0.12 });
    box(hand, 0.5, 0.7, 0.4, ME.skin, 0.45, -1.3, 0.0, { r: 0.16 });
    box(S.thumb, 0.32, 0.86, 0.3, ME.skin, 0, 0.43, 0, { r: 0.14 }); S.thumb.position.set(0.55, -1.15, 0.12); }
  S.tumble = new THREE.Group(); S.tumble.visible = false; scene.add(S.tumble);
  { const tm = mat(0xb08a4a, { roughness: 0.9 }), tr2 = rng(5); for (let k = 0; k < 9; k++) { const m = new THREE.Mesh(new THREE.TorusGeometry(0.7 + tr2() * 0.35, 0.05, 5, 18), tm); m.rotation.set(tr2() * 3, tr2() * 3, tr2() * 3); m.castShadow = true; S.tumble.add(m); } }
  S.flag = holdIn(S.me, (() => { const g = new THREE.Group(); box(g, 0.12, 1.6, 0.12, 0x9a9aa2, 0, 0.6, 0, { r: 0.03 }); box(g, 0.1, 0.7, 1.0, 0xe0453a, 0, 1.1, 0.5, { r: 0.03 }); return g; })(), 'R', [0, -2.3, 0.1], [0, 0, 0]);
  // followers: one big crowd; shots place them (mode 'walk' with a function, or 'place' via S.place)
  S.fol = new Crowd(scene, Array.from({ length: 1300 }, () => ({ x: 0, z: 0 })), { seed: 7, faces: ['happy', 'smile', 'starry', 'grin', 'stare', 'neutral'] });
  S.crowds = [S.fol];
  S.burst = K.sparkle(scene); S.heart = K.sparkle(scene, 0xff7aa8);
  // a wedge of followers behind a leader at (lx, lz) walking toward heading h (radians, 0 = +z); n people, `cols` wide
  const slots = []; for (let r = 0; slots.length < 1400; r++) { const w = Math.min(6, r + 1); for (let c = 0; c < w; c++) slots.push([r, c - (w - 1) / 2]); }
  const slotsW = (cols) => { const o = []; for (let r = 0; o.length < 1400; r++) { const w = Math.min(cols, r + 1); for (let c = 0; c < w; c++) o.push([r, c - (w - 1) / 2]); } return o; };
  const slotCache = { 6: slots };
  S.trail = (cw, T, lx, lz, h, n, { cols = 6, gap = 2.6, back = 3.2, dx = 2.3, walk = true, face = null, offset = 0, look = null, stand = 'idle' } = {}) => {
    const sl = slotCache[cols] || (slotCache[cols] = slotsW(cols));
    const sh = Math.sin(h), ch = Math.cos(h);
    const pos = (p) => {
      const [r, lc0] = sl[p.i - offset], lc = lc0 + Math.sin(p.ph * 7) * 0.22;
      const lb = back + r * gap + Math.sin(p.ph * 5) * 0.35;
      return [lx - sh * lb + ch * lc * dx, lz - ch * lb - sh * lc * dx, h];
    };
    const keep = (p) => p.i >= offset && p.i < offset + n;
    if (walk) cw.update(T, { mode: 'walk', walk: pos, face, keep, look: null });
    else { for (const p of cw.people) if (keep(p)) { const q = pos(p); p.x = q[0]; p.z = q[1]; p.ry = q[2]; } cw.update(T, { mode: stand, face, keep, look }); }
  };
  // place people with a function (p) => [x, z, ry]; mode 'idle' | 'cheer' | 'gasp' | 'clap' | 'point' | 'laugh'
  S.place = (cw, T, n, fn, { mode = 'idle', face = null, look = null, offset = 0 } = {}) => {
    for (const p of cw.people) if (p.i >= offset && p.i < offset + n) { const q = fn(p); p.x = q[0]; p.z = q[1]; p.ry = q[2] ?? p.ry; }
    cw.update(T, { mode, face, look, keep: (p) => p.i >= offset && p.i < offset + n });
  };
  S.light = (x, z, k = 1) => S.sunAt(x, z, k);
  S.reset = () => {
    S.hideCast(); S.cat.root.visible = false; S.mouse.visible = false;
    for (const cw of S.crowds) cw.visible = false;
    for (const b of [S.burst, S.heart]) b([0, 0, 0], 1, 0);
    S.phone.visible = false; S.branchL.visible = false; S.branchR.visible = false; S.flag.visible = false; S.myPack.visible = true;
    S.bigPhone.visible = false; S.tumble.visible = false; S.pigeon.scale.setScalar(1);
  };
  S.reset();
  return S;
}

// ---------- the rooms scene ----------
function bathroomDoor(p, x, z, color, label) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  box(g, 6.6, 9.6, 0.5, 0xffffff, 0, 4.8, -0.1, { r: 0.05 });
  const d = new THREE.Group(); d.position.set(-2.8, 0, 0.2); g.add(d);
  box(d, 5.6, 9.0, 0.35, color, 2.8, 4.5, 0, { r: 0.06 });
  for (const y of [2.6, 6.6]) box(d, 4.4, 2.8, 0.1, 0, 2.8, y, 0.2, { r: 0.08, material: mat(new THREE.Color(color).multiplyScalar(0.88).getHex()) });
  const kn = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), mat(0xf2c14e, { metalness: 0.7, roughness: 0.3 })); kn.position.set(5.0, 4.4, 0.35); d.add(kn);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.9), new THREE.MeshStandardMaterial({ map: K.signTex(label, { bg: '#ffffff', fg: '#2b3a67', w: 320, h: 110 }) })); sg.position.set(2.8, 7.9, 0.26); d.add(sg);
  return { g, door: d };
}
function dentistChair(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const blue = mat(0x58c4f0, { roughness: 0.45 });
  box(g, 1.6, 2.0, 1.6, 0xdfe3ea, 0, 1.0, 0, { r: 0.2 });
  box(g, 3.2, 0.6, 5.2, 0, 0, 2.3, 0.6, { r: 0.25, material: blue });               // seat
  const back = box(g, 3.2, 0.6, 4.6, 0, 0, 3.4, -3.4, { r: 0.25, material: blue }); back.rotation.x = 0.42;   // reclined back
  box(g, 2.0, 0.5, 1.4, 0, 0, 4.55, -5.6, { r: 0.2, material: blue });             // headrest
  const foot = box(g, 3.0, 0.5, 2.6, 0, 0, 1.9, 4.0, { r: 0.2, material: blue }); foot.rotation.x = 0.35;
  // the lamp arm and lamp
  box(g, 0.3, 9, 0.3, 0xdfe3ea, 3.6, 4.5, -5.2, { r: 0.05 });
  const arm = box(g, 0.25, 0.25, 4.2, 0xdfe3ea, 3.6, 9.0, -3.2, { r: 0.05 }); void arm;
  const lamp = box(g, 2.2, 0.6, 1.3, 0xffffff, 3.0, 8.8, -1.2, { r: 0.2 }); lamp.rotation.z = 0.5;
  const lg = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.9), new THREE.MeshBasicMaterial({ color: 0xfffbe0 })); lg.rotation.x = Math.PI / 2; lg.rotation.y = -0.5; lg.position.set(2.9, 8.45, -1.2); g.add(lg);
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return g;
}
function lunchTable(p, x, z, len = 12) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const top = mat(0x9ad0f0, { roughness: 0.5 }), seat = mat(0xffd34d, { roughness: 0.5 }), leg = mat(0x8a8a92, { metalness: 0.4, roughness: 0.4 });
  box(g, len, 0.35, 3.6, 0, 0, 2.8, 0, { r: 0.08, material: top });
  for (const s of [-1, 1]) {
    box(g, len, 0.3, 1.3, 0, 0, 1.6, s * 3.0, { r: 0.06, material: seat });
    for (const lx of [-len / 2 + 1, len / 2 - 1]) { box(g, 0.25, 1.6, 0.25, 0, lx, 0.8, s * 3.0, { r: 0.04, material: leg }); box(g, 0.25, 2.8, 0.25, 0, lx, 1.4, s * 1.1, { r: 0.04, material: leg }); }
  }
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return g;
}
function tray(p, x, y, z, seed = 0) {
  const r = rng(seed), g = new THREE.Group(); g.position.set(x, y, z); p.add(g);
  box(g, 1.9, 0.12, 1.3, [0xe0453a, 0x3ecf8e, 0xff9ac0, 0xf28c28][seed % 4], 0, 0.06, 0, { r: 0.04 });
  box(g, 0.6, 0.3, 0.5, [0xd99a50, 0xffd34d, 0x5dbb4f][Math.floor(r() * 3)], -0.45, 0.25, 0.1, { r: 0.12 });
  const ap = new THREE.Mesh(geo('apple', () => new THREE.SphereGeometry(0.24, 10, 8)), mat(0xe0453a)); ap.position.set(0.5, 0.3, -0.25); g.add(ap);
  box(g, 0.3, 0.55, 0.3, 0xffffff, 0.45, 0.38, 0.3, { r: 0.04 });
  return g;
}
export function makeRooms() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.background = new THREE.Color(0xf6efe2);
  S.hemi = new THREE.HemisphereLight(0xfff6ea, 0xb89a7a, 1.35); scene.add(S.hemi);
  S.sun = new THREE.DirectionalLight(0xfff0d6, 2.4); S.sun.castShadow = true; S.sun.shadow.mapSize.set(2048, 2048);
  Object.assign(S.sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 220 });
  S.sun.shadow.bias = -0.0004; S.sun.shadow.normalBias = 0.03;
  scene.add(S.sun); scene.add(S.sun.target);
  S.fill = new THREE.PointLight(0xfff0dd, 40, 80, 1.2); scene.add(S.fill);
  S.light = (x, z) => { S.sun.position.set(x + 20, 50, z + 40); S.sun.target.position.set(x, 0, z); S.fill.position.set(x, 12, z + 10); };

  // Bella's hallway (pink) and Leo's hallway (blue), each ending at the bathroom door
  K.room(scene, HALL_B[0], HALL_B[1], { W: 20, D: 30, H: 14, wall: 0xffd6e6, wallpaper: 'stripe', window: false });
  S.doorB = bathroomDoor(scene, HALL_B[0], HALL_B[1] - 14.5, 0xff6fb0, 'BATHROOM');
  K.frame(scene, HALL_B[0] - 6.5, 8.5, HALL_B[1] - 14.6, 3, 3.6, 0xffffff, '#ffb3d1');
  K.frame(scene, HALL_B[0] + 6.5, 8.5, HALL_B[1] - 14.6, 3, 3.6, 0xffffff, '#ffd34d');
  K.room(scene, HALL_L[0], HALL_L[1], { W: 20, D: 30, H: 14, wall: 0xcfe2f6, wallpaper: 'stripe', window: false });
  S.doorL = bathroomDoor(scene, HALL_L[0], HALL_L[1] - 14.5, 0x2f8fd6, 'BATHROOM');
  K.frame(scene, HALL_L[0] - 6.5, 8.5, HALL_L[1] - 14.6, 3, 3.6, 0xffffff, '#7fc6f0');
  // the dentist's room
  K.room(scene, DROOM[0], DROOM[1], { W: 34, D: 26, H: 18, wall: 0xdff4fb, window: true });
  S.dChair = dentistChair(scene, DROOM[0], DROOM[1] - 2);
  { const sg = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.4), new THREE.MeshStandardMaterial({ map: K.signTex('SAY AHHH!', { bg: '#58c4f0', fg: '#ffffff', w: 400, h: 110 }) })); sg.position.set(DROOM[0] - 9, 10, DROOM[1] - 12.6); scene.add(sg); }
  // the cafeteria: long tables, trays, a serving counter, a big LUNCH sign
  K.room(scene, CAFE[0], CAFE[1], { W: 76, D: 56, H: 24, wall: 0xfff1c4, window: true });
  { const [dx, dz] = DOOR_C;   // an open doorway in the left wall (dark inside) with a white frame
    const dm = new THREE.Mesh(new THREE.PlaneGeometry(8, 9.5), new THREE.MeshBasicMaterial({ color: 0x2a2630 })); dm.rotation.y = Math.PI / 2; dm.position.set(dx + 0.05, 4.75, dz); scene.add(dm);
    box(scene, 0.4, 0.6, 9.2, 0xffffff, dx + 0.15, 9.8, dz, { r: 0.04 }); for (const s of [-1, 1]) box(scene, 0.4, 10, 0.6, 0xffffff, dx + 0.15, 5, dz + s * 4.3, { r: 0.04 });
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.2), new THREE.MeshStandardMaterial({ map: K.signTex('CAFETERIA', { bg: '#2b3a67', fg: '#ffffff', w: 420, h: 100 }) })); sg.rotation.y = Math.PI / 2; sg.position.set(dx + 0.1, 11.3, dz); scene.add(sg); }
  S.tables = TABLES.map(([x, z]) => lunchTable(scene, x, z, 13));
  S.leoTable = lunchTable(scene, LEO_T[0], LEO_T[1], 13);
  { const sg = new THREE.Mesh(new THREE.PlaneGeometry(10, 2.4), new THREE.MeshStandardMaterial({ map: K.signTex('LUNCH', { bg: '#e0453a', fg: '#ffffff', w: 512, h: 120 }) })); sg.position.set(CAFE[0] - 14, 12, CAFE[1] - 27.6); scene.add(sg); }
  const tr = rng(12);
  S.tableTrays = TABLES.map(([x, z], k) => { const g = new THREE.Group(); scene.add(g); for (const s of [-1, 1]) for (let j = 0; j < 4; j++) tray(g, x - 4.5 + j * 3 + (tr() - 0.5), 3.0, z + s * 1.0, k * 8 + j); return g; });
  S.showTables = (on) => { S.tables.forEach((t) => { t.visible = on; }); S.tableTrays.forEach((t) => { t.visible = on; }); };
  S.leoTray = tray(scene, LEO_T[0] - 1.5, 3.0, LEO_T[1] - 1.0, 3);
  S.myTray = tray(scene, LEO_T[0] + 1.5, 3.0, LEO_T[1] - 1.0, 5);

  cast(scene, S);
  S.dentist = (() => { const c = new Character(DENTIST); c.root.visible = false; scene.add(c.root); S.chars.dentist = c; return c; })();
  // a little dentist mirror in her hand
  holdIn(S.dentist, (() => { const g = new THREE.Group(); box(g, 0.08, 1.0, 0.08, 0xdfe3ea, 0, 0, 0, { r: 0.02 }); const m = new THREE.Mesh(new THREE.CircleGeometry(0.18, 12), mat(0xffffff, { metalness: 0.9, roughness: 0.1 })); m.position.y = 0.55; g.add(m); return g; })(), 'R', [0, -2.4, 0.3], [-1.2, 0, 0]);
  S.crowd = new Crowd(scene, Array.from({ length: 420 }, () => ({ x: 0, z: 0 })), { seed: 21, faces: ['happy', 'smile', 'starry', 'stare', 'neutral', 'grin'] });
  S.crowds = [S.crowd];
  S.burst = K.sparkle(scene); S.heart = K.sparkle(scene, 0xff7aa8);
  S.place = (cw, T, n, fn, { mode = 'idle', face = null, look = null, offset = 0 } = {}) => {
    for (const p of cw.people) if (p.i >= offset && p.i < offset + n) { const q = fn(p); p.x = q[0]; p.z = q[1]; p.ry = q[2] ?? p.ry; p.y = q[3] ?? 0; }
    cw.update(T, { mode, face, look, keep: (p) => p.i >= offset && p.i < offset + n });
  };
  S.reset = () => {
    S.hideCast(); S.dentist.root.visible = false;
    for (const cw of S.crowds) cw.visible = false;
    for (const b of [S.burst, S.heart]) b([0, 0, 0], 1, 0);
    S.doorB.door.rotation.set(0, 0, 0); S.doorL.door.rotation.set(0, 0, 0); S.myPack.visible = false;
    S.myTray.visible = false; S.showTables(true);
    for (const p of S.crowd.people) p.y = 0;
  };
  S.reset();
  return S;
}
