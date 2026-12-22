// Sets for "In This Town - The Balloon Brother" (Part 21).
// 'town': our street (my house with the mailbox and the climbing tree, Grandma's pink house with her floating rocking chair,
//         the water tower behind our house, the school with the picture-day bleachers), day to sunset; clouds up high.
// 'room': Max's bedroom at night, the ceiling full of balloons.
// Balloons: one instanced mesh (up to 1800) + instanced strings + a pool of pop bursts. Shots call S.bal.bunch(...) every frame.
import * as THREE from 'three';
import { box, mat, geo, rng, clamp, lerp } from '/src/lib.js';
import { Character } from '/src/char.js';
import { Crowd } from '/src/crowd.js';
import * as K from '/src/kit.js';

// ---------- looks ----------
export const ME = { roblox: true, skin: 0xf3c9a2, hair: 0x4a2a17, hairStyle: 'spiky', shirt: 0x3ecf8e, hoodie: true, pants: 0x2a2f3a, jeans: true,
  sneakers: 0x2f8fd6, sole: 0xffffff, scale: 0.86 };
export const MAX = { roblox: true, tee: true, skin: 0xf6d2b0, hair: 0x6b3a1e, hairStyle: 'short', shirt: 0xffd34d, pants: 0x3a6ad8, jeans: true,
  sneakers: 0xe0453a, sole: 0xffffff, hat: 'beanie', hatColor: 0xff9ac0, scale: 0.58 };
const MOM = { roblox: true, skin: 0xf3c9a2, hair: 0x5a3018, hairStyle: 'long', shirt: 0x7fc6f0, jacket: 0xffffff, pants: 0x3c3a5c,
  shoes: 0xd94a3d, sole: 0xffffff };
const GRANDMA = { roblox: true, skin: 0xf3d0b0, hair: 0xdedede, hairStyle: 'bun', glasses: true, shirt: 0xb06fb0, jacket: 0xf6b8cc, buttons: 0xffffff,
  pants: 0x6a5a7a, shoes: 0x6b4630, sole: 0x3a2a1e, scale: 0.92 };
const MAYOR = { roblox: true, skin: 0xf0c8a0, hair: 0x9a9a9a, hairStyle: 'short', mustache: 0x8a8a8a, shirt: 0xffffff, jacket: 0x2b3a67, buttons: 0xf2c14e,
  tie: 0xd94a3d, pants: 0x2b3a67, shoes: 0x1a1a1e, sole: 0x111111, hat: 'tophat', hatColor: 0x1e1e24, scale: 1.05 };
const LADY = { roblox: true, skin: 0xe3b48b, hair: 0x2d2119, hairStyle: 'bob', shirt: 0xff8fb0, jacket: 0xffd34d, pants: 0x34405e, shoes: 0xffffff, sole: 0xdddddd };
const KID1 = { roblox: true, tee: true, skin: 0xc68e62, hair: 0x15110e, hairStyle: 'afro', shirt: 0xf28c28, pants: 0x1f1f24, sneakers: 0x3ecf8e, sole: 0xffffff, scale: 0.8 };
const MEAN = { roblox: true, tee: true, skin: 0xf0c8a0, hair: 0xd8692a, hairStyle: 'spiky', shirt: 0x5a5a66, pants: 0x23262e, sneakers: 0x111111, sole: 0xffffff,
  hat: 'cap', hatColor: 0x2a2a2a, scale: 0.82 };
const AUNTY = { roblox: true, skin: 0xf6d2b0, hair: 0xb5651d, hairStyle: 'curly', shirt: 0x8e44ad, jacket: 0xff6f91, pants: 0x3c3a5c, shoes: 0xd94a3d, sole: 0xffffff };
const GIRL = { roblox: true, tee: true, skin: 0xe8b48a, hair: 0x15110e, hairStyle: 'pigtails', shirt: 0x58c4f0, pants: 0xffffff, sneakers: 0xff6fb0, sole: 0xffffff,
  hat: 'bow', hatColor: 0xff3d8a, scale: 0.8 };
const PHOTOG = { roblox: true, skin: 0xe3b48b, hair: 0x3a2414, hairStyle: 'messy', glasses: true, shirt: 0x2a2a30, jacket: 0x6b5b44, pants: 0x3a3a44,
  shoes: 0x3a2a1e, sole: 0x1a1a1e };

// ---------- layout ----------
export const NWALK = -9.6, SWALK = 9.6;
export const MY_H = [0, -22];           // our house (north side, faces +z), with a porch
export const MAILBOX = [5.6, -11.2];    // our mailbox (Grandma ties Max to it)
export const TREE = [14.5, -15.5];      // the climbing tree beside our house
export const WT = [27, -48];            // the water tower behind our house
export const WT_TOP = 33.6;             // the top of the tank roof (where I stand)
export const WT_DECK = 26.2;            // the catwalk round the tank
export const GMA_H = [-40, -22];        // Grandma's pink house
export const CHAIR = [-35.5, -14.2];    // Grandma's rocking chair, on the lawn, tied to the porch
export const SCHOOL = [104, 46];        // the school (south side, faces -z); its front wall is at z = 46
export const BLEACH = [104, 34];        // the picture-day bleachers (kids face -z)
export const PHOTO = [104, 19];         // the photographer and his camera (faces +z)
// the room scene
export const ROOM = [0, 0];             // Max's bedroom: 26 wide, 22 deep, 14 high
export const ROOM_H = 14;
export const BED = [-6, -5];

// ---------- props ----------
function holdIn(c, obj, side = 'R', off = [0, -2.1, 0.25], rot = [0, 0, 0]) {
  const sh = side === 'R' ? c.shR : c.shL;
  obj.position.set(...off); obj.rotation.set(...rot); sh.add(obj); return obj;
}
const BAL_COLS = [0xff3b4e, 0xffd23a, 0x2f8fff, 0x3ed27a, 0xff6fc0, 0xff8a2a, 0x9b5cff, 0x2fd6d0];
// a balloon: a lathe with a pinched bottom and a little knot (radius 1, from y -1.3 to 1.15)
const balloonGeo = () => geo('balloonL', () => {
  const pts = [[0, 1.15], [0.34, 1.1], [0.62, 0.96], [0.85, 0.7], [0.98, 0.36], [1.0, 0.0], [0.93, -0.36], [0.74, -0.68], [0.47, -0.95], [0.2, -1.12],
    [0.09, -1.19], [0.15, -1.27], [0.0, -1.31]].map(([x, y]) => new THREE.Vector2(x, y));
  const g = new THREE.LatheGeometry(pts, 22); g.computeVertexNormals(); return g;
});
function rockingChair() {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xc89060, roughness: 0.7 });
  box(g, 3.0, 0.35, 2.6, 0, 0, 2.2, 0, { r: 0.08, material: wood });                       // seat
  box(g, 3.0, 0.4, 2.7, 0xe86a7a, 0, 2.45, 0.05, { r: 0.15 });                           // cushion
  const back = new THREE.Group(); back.position.set(0, 2.3, -1.2); back.rotation.x = -0.18; g.add(back);
  for (let k = 0; k < 5; k++) box(back, 0.32, 3.6, 0.25, 0, -1.2 + k * 0.6, 1.8, 0, { r: 0.06, material: wood });
  box(back, 3.2, 0.45, 0.35, 0, 0, 3.7, 0, { r: 0.1, material: wood });
  for (const s of [-1, 1]) {
    box(g, 0.3, 0.3, 2.6, 0, s * 1.45, 3.4, 0.1, { r: 0.08, material: wood });            // arm rests
    box(g, 0.25, 1.2, 0.25, 0, s * 1.45, 2.8, 1.1, { r: 0.05, material: wood });
    for (const z of [-1.0, 1.0]) box(g, 0.28, 2.0, 0.28, 0, s * 1.3, 1.2, z, { r: 0.05, material: wood });
    const rk = new THREE.Mesh(new THREE.TorusGeometry(6, 0.16, 6, 24, 0.62), wood); rk.position.set(s * 1.3, 6.15, 0);
    rk.rotation.set(0, Math.PI / 2, -Math.PI / 2 - 0.31); g.add(rk);
  }
  g.userData.top = new THREE.Object3D(); g.userData.top.position.set(0, 6.0, -1.85); g.add(g.userData.top);
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return g;
}
function waterTower(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const steel = mat(0x8fb0c8, { roughness: 0.5, metalness: 0.35 }), dark = mat(0x5a6a7a, { roughness: 0.6, metalness: 0.3 });
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 26.5, 8), dark); leg.position.set(sx * 4.0, 13.2, sz * 4.0); leg.rotation.set(sz * 0.05, 0, -sx * 0.05); g.add(leg);
  }
  for (const y of [8, 16]) for (const [a, b] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) {
    const ax = a[0] * (4.4 - y * 0.018), az = a[1] * (4.4 - y * 0.018), bx = b[0] * (4.4 - y * 0.018), bz = b[1] * (4.4 - y * 0.018);
    const m = box(g, Math.hypot(bx - ax, bz - az), 0.22, 0.22, 0, (ax + bx) / 2, y, (az + bz) / 2, { r: 0.04, material: dark }); m.rotation.y = -Math.atan2(bz - az, bx - ax);
  }
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 7.2, 32), steel); tank.position.y = 29.8; g.add(tank);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(6.08, 6.08, 0.5, 32), mat(0xffffff, { roughness: 0.5 })); band.position.y = 30.3; g.add(band);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(6.4, 2.6, 32), mat(0xd94a3d, { roughness: 0.6 })); roof.position.y = 34.6; g.add(roof);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 8), mat(0xd94a3d)); knob.position.y = 36.0; g.add(knob);
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(7.4, 7.4, 0.3, 32), dark); deck.position.y = WT_DECK - 0.15; g.add(deck);
  for (let k = 0; k < 28; k++) { const a = (k / 28) * Math.PI * 2; const r = box(g, 0.12, 1.6, 0.12, 0, Math.sin(a) * 7.3, WT_DECK + 0.8, Math.cos(a) * 7.3, { r: 0.02, material: dark }); void r; }
  const rail = new THREE.Mesh(new THREE.TorusGeometry(7.3, 0.08, 4, 48), dark); rail.rotation.x = Math.PI / 2; rail.position.y = WT_DECK + 1.6; g.add(rail);
  // the ladder up the front leg
  for (const s of [-1, 1]) box(g, 0.14, 26, 0.14, 0x3a4450, s * 0.6, 13, 7.6, { r: 0.03 });
  for (let y = 1; y < 26; y += 1.1) box(g, 1.3, 0.1, 0.1, 0x3a4450, 0, y, 7.6, { r: 0.02 });
  // TOWN written on the tank
  const sign = new THREE.Mesh(new THREE.CylinderGeometry(6.02, 6.02, 2.6, 32, 1, true, -0.75, 1.5), new THREE.MeshStandardMaterial({ map: K.signTex('TOWN', { bg: 'rgba(0,0,0,0)', fg: '#ffffff', w: 512, h: 160 }), transparent: true }));
  sign.position.y = 28.6; g.add(sign);
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return g;
}
function bleachers(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const plank = mat(0xd9dde4, { roughness: 0.5, metalness: 0.3 }), frame = mat(0x7a8290, { metalness: 0.4, roughness: 0.4 });
  for (let k = 0; k < 4; k++) {
    box(g, 26, 0.35, 1.6, 0, 0, 1.0 + k * 1.6, 1.6 - k * 2.4 + 0.0, { r: 0.06, material: plank });
    box(g, 26, 1.0 + k * 1.6, 0.25, 0, 0, (1.0 + k * 1.6) / 2, 2.4 - k * 2.4, { r: 0.03, material: frame });
  }
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return g;   // seat k: y = 1.18 + 1.6k, z = z + 1.6 - 2.4k
}
export const SEAT = (k) => [1.18 + k * 1.6, BLEACH[1] - 1.6 + k * 2.4];   // [standing height, z] on tier k
function camera3(p, x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  const blk = mat(0x1e1e24, { roughness: 0.4 });
  for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2; const l = box(g, 0.14, 5.2, 0.14, 0x3a3a44, Math.sin(a) * 0.9, 2.5, Math.cos(a) * 0.9, { r: 0.03 }); l.rotation.set(Math.cos(a) * 0.18, 0, -Math.sin(a) * 0.18); }
  box(g, 1.8, 1.3, 1.2, 0, 0, 5.4, 0, { r: 0.12, material: blk });
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 0.9, 16), blk); lens.rotation.x = Math.PI / 2; lens.position.set(0, 5.4, 1.0); g.add(lens);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.4, 16), mat(0x3a6ad8, { roughness: 0.05, metalness: 0.6 })); glass.position.set(0, 5.4, 1.46); g.add(glass);
  box(g, 0.9, 0.5, 0.5, 0xdddddd, 0, 6.3, -0.1, { r: 0.08 });
  const flash = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.4), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); flash.position.set(0, 6.3, 0.16); g.add(flash);
  g.userData.flash = flash;
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return g;
}
function megaphone() {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.25, 1.6, 16, 1, true), mat(0xf2f2f2, { side: THREE.DoubleSide }));
  m.rotation.x = Math.PI / 2; m.position.z = 0.8; g.add(m);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.25, 16, 1, true), mat(0xd94a3d, { side: THREE.DoubleSide })); band.rotation.x = Math.PI / 2; band.position.z = 1.5; g.add(band);
  box(g, 0.22, 0.6, 0.22, 0x2a2a30, 0, -0.3, 0.2, { r: 0.05 });
  return g;
}
function cookiePlate() {
  const g = new THREE.Group();
  const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.75, 0.1, 20), mat(0xffffff)); g.add(pl);
  for (let k = 0; k < 5; k++) { const c = new THREE.Mesh(geo('cookie', () => new THREE.CylinderGeometry(0.32, 0.32, 0.1, 14)), mat(0xc88a4a, { roughness: 0.9 }));
    c.position.set(Math.sin(k * 1.3) * 0.45, 0.1 + (k > 3 ? 0.1 : 0), Math.cos(k * 1.3) * 0.45); g.add(c);
    for (let j = 0; j < 3; j++) { const ch = new THREE.Mesh(geo('chip', () => new THREE.SphereGeometry(0.05, 5, 4)), mat(0x3a2414)); ch.position.set(c.position.x + Math.sin(j * 2.1) * 0.15, c.position.y + 0.06, c.position.z + Math.cos(j * 2.1) * 0.15); g.add(ch); } }
  return g;
}
function puffCloud(p, x, y, z, s = 1, seed = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); p.add(g);
  const r = rng(seed), m = mat(0xffffff, { roughness: 0.95 });
  for (let k = 0; k < 9; k++) {
    const sp = new THREE.Mesh(geo('cloudpuff', () => new THREE.SphereGeometry(1, 18, 12)), m);
    const a = (k / 9) * Math.PI * 2, rr = k === 0 ? 0 : 1.6 + r() * 1.0;
    sp.position.set(Math.cos(a) * rr * 1.5, (r() - 0.3) * 0.8, Math.sin(a) * rr * 0.8); sp.scale.setScalar(1.6 + r() * 1.1); sp.scale.y *= 0.8; g.add(sp);
  }
  return g;
}

// ---------- balloons: one instanced system ----------
function balloonSystem(scene, cap = 1800) {
  const bm = new THREE.MeshStandardMaterial({ roughness: 0.2, metalness: 0.05 });
  const mesh = new THREE.InstancedMesh(balloonGeo(), bm, cap); mesh.castShadow = true; mesh.frustumCulled = false;
  mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3); scene.add(mesh);
  const sg = new THREE.CylinderGeometry(1, 1, 1, 4, 1, true); sg.translate(0, 0.5, 0);
  const strings = new THREE.InstancedMesh(sg, new THREE.MeshStandardMaterial({ color: 0xc8c8c8, roughness: 0.85 }), cap); strings.frustumCulled = false; scene.add(strings);
  // special balloons (gold, and any single one we want shiny): their own meshes
  const gold = new THREE.Mesh(balloonGeo(), new THREE.MeshStandardMaterial({ color: 0xffc531, metalness: 0.2, roughness: 0.25, emissive: 0x8a5a00, emissiveIntensity: 0.45 }));
  gold.castShadow = true; scene.add(gold);
  const star = new THREE.Mesh(new THREE.CircleGeometry(0.42, 5), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true, opacity: 0.85 }));
  star.position.set(0, 0.15, 0.99); gold.add(star);
  // pops: a pool of bursts (tinted stars) with little shreds
  const pops = [];
  for (let k = 0; k < 90; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: K.burstTex(), transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; scene.add(s); pops.push(s); }
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), Sc = new THREE.Vector3(), U = new THREE.Vector3(0, -1, 0), D = new THREE.Vector3(), C = new THREE.Color();
  let n = 0, ns = 0, np = 0;
  const B = {
    count: 0,
    clear() { n = 0; ns = 0; np = 0; mesh.count = 0; strings.count = 0; gold.visible = false; for (const p of pops) p.visible = false; B.count = 0; },
    // one balloon at pos (world) whose string goes to anchor; s: size; color hex; T/at for the springy pop-in
    one(pos, anchor, color, s = 0.62, { appear = -1e9, pop = 1e9, T = 0, gold: isGold = false, str = true } = {}) {
      if (T < appear) return false;
      if (T >= pop) {
        const k = (T - pop) / 0.28;
        if (k < 1 && np < pops.length) { const sp = pops[np++]; sp.visible = true; sp.position.set(pos[0], pos[1], pos[2]); const z = s * (2.4 + k * 3.4); sp.scale.set(z, z, 1);
          sp.material.color.setHex(color === null ? 0xffc531 : color).lerp(C.setHex(0xffffff), 0.35); sp.material.opacity = (1 - k) * 0.95; sp.material.rotation = pos[0] * 3; }
        return false;
      }
      const k = (T - appear) / 0.36;
      const sc = k >= 1 ? 1 : Math.max(0.01, 1 + Math.sin(k * Math.PI * 1.25) * Math.exp(-k * 3.2) * 0.45 - (1 - Math.min(1, k * 3)) * 0.9);
      D.set(anchor[0] - pos[0], anchor[1] - pos[1], anchor[2] - pos[2]); const len = D.length(); D.normalize();
      Q.setFromUnitVectors(U, D);
      const r = s * sc;
      if (isGold) { gold.visible = true; gold.position.set(...pos); gold.quaternion.copy(Q); gold.scale.setScalar(r * 1.08); }
      else if (n < cap) {
        M.compose(V.set(pos[0], pos[1], pos[2]), Q, Sc.set(r, r * 1.08, r)); mesh.setMatrixAt(n, M); mesh.setColorAt(n, C.setHex(color)); n++;
      }
      if (str && ns < cap) {
        const kx = pos[0] + D.x * r * 1.32, ky = pos[1] + D.y * r * 1.32, kz = pos[2] + D.z * r * 1.32;   // the knot
        const L = Math.max(0.01, len - r * 1.32);
        Q.setFromUnitVectors(V.set(0, 1, 0), D.set(anchor[0] - kx, anchor[1] - ky, anchor[2] - kz).normalize());
        M.compose(V.set(kx, ky, kz), Q, Sc.set(0.013, L, 0.013)); strings.setMatrixAt(ns++, M);
      }
      mesh.count = n; strings.count = ns; mesh.instanceMatrix.needsUpdate = true; strings.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      B.count++;
      return true;
    },
    // a bunch of n balloons held at anchor A ([x,y,z]); returns the bunch's centre.
    // appear(i) / pop(i): times; len: string length; tilt: [dx, dz] lean of the whole bunch; gold: index drawn gold
    bunch(A, n0, T, { seed = 1, s = 0.62, len = 3.4, colors = BAL_COLS, appear = null, pop = null, sway = 1, tilt = [0, 0], gold = -1, color = null, squash = 1 } = {}) {
      if (n0 <= 0) return A;
      const r = rng(seed);
      const Rc = n0 <= 1 ? 0 : s * 1.2 * Math.cbrt(n0) * 1.02;
      const cx = A[0] + tilt[0] * len, cy = A[1] + len + Rc * squash + s, cz = A[2] + tilt[1] * len;
      const ga = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < n0; i++) {
        const ci = Math.floor(r() * colors.length), j1 = r(), j2 = r(), j3 = r();
        const rad = n0 <= 1 ? 0 : Rc * Math.cbrt((i + 0.5) / n0);
        const y = 1 - 2 * ((i * 7 % n0) + 0.5) / n0, rr = Math.sqrt(1 - y * y), th = i * ga;
        let px = cx + Math.cos(th) * rr * rad, py = cy + y * rad * squash, pz = cz + Math.sin(th) * rr * rad;
        py = Math.max(py, cy - Rc * 0.55 * squash);
        const w = sway * (0.3 + (Rc ? rad / Rc : 1));
        px += Math.sin(T * 1.1 + i * 1.7 + j1 * 6) * 0.14 * w; py += Math.sin(T * 0.9 + i + j2 * 6) * 0.07 * w; pz += Math.cos(T * 1.0 + i * 2.3 + j3 * 6) * 0.14 * w;
        const str = n0 <= 12 || i % (n0 > 120 ? 6 : n0 > 30 ? 3 : 2) === 0;   // big bunches: only some strings, or they read as a fan of light
        B.one([px, py, pz], A, color ?? colors[ci], s * (0.94 + j2 * 0.12), { appear: appear ? appear(i) : -1e9, pop: pop ? pop(i) : 1e9, T, gold: i === gold, str });
      }
      return [cx, cy, cz];
    },
  };
  B.clear();
  return B;
}

// a rope between two points (a few per scene), rebuilt each frame
function ropes(scene, n = 3) {
  const list = [];
  const m = mat(0xd8c49a, { roughness: 0.9 });
  for (let k = 0; k < n; k++) { const r = new THREE.Mesh(new THREE.BufferGeometry(), m); r.castShadow = true; r.visible = false; scene.add(r); list.push(r); }
  const f = (i, a, b, sag = 0.5, rad = 0.07) => {
    const r = list[i]; r.visible = true;
    const pts = []; for (let k = 0; k <= 10; k++) { const t = k / 10; pts.push(new THREE.Vector3(lerp(a[0], b[0], t), lerp(a[1], b[1], t) - Math.sin(t * Math.PI) * sag, lerp(a[2], b[2], t))); }
    r.geometry.dispose(); r.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, rad, 5, false);
  };
  f.hide = () => list.forEach((r) => { r.visible = false; });
  return f;
}

// ---------- the cast ----------
const V0 = new THREE.Vector3();
function cast(scene, S) {
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.me = mk('me', ME); S.max = mk('max', MAX); S.mom = mk('mom', MOM); S.grandma = mk('grandma', GRANDMA);
  S.mayor = mk('mayor', MAYOR); S.lady = mk('lady', LADY); S.kid1 = mk('kid1', KID1); S.mean = mk('mean', MEAN);
  S.aunty = mk('aunty', AUNTY); S.girl = mk('girl', GIRL); S.photog = mk('photog', PHOTOG);
  // Max's bear ears on his beanie
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 10), mat(0xff9ac0, { roughness: 0.8 })); e.position.set(s * 0.62, 1.78, -0.05); e.scale.set(1, 1, 0.6); S.max.head.add(e);
    const ei = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), mat(0xffd6e6, { roughness: 0.8 })); ei.position.set(s * 0.62, 1.78, 0.12); ei.scale.set(1, 1, 0.4); S.max.head.add(ei); }
  // rocks in Max's pockets
  S.rocks = new THREE.Group(); S.max.torso.add(S.rocks);
  for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), mat(0x8a8a92, { roughness: 0.9 })); r.position.set(s * 1.05, 0.25 + k * 0.4, 0.55 - k * 0.1); r.rotation.set(k, s, 0); S.rocks.add(r); }
  // the mayor's iron boots
  for (const hip of [S.mayor.hipL, S.mayor.hipR]) {
    box(hip, 1.5, 1.1, 1.9, 0x4a4f5a, 0, -1.55, 0.18, { r: 0.12, matOpts: { metalness: 0.6, roughness: 0.4 } });
    box(hip, 1.56, 0.22, 1.96, 0x2a2d34, 0, -2.05, 0.18, { r: 0.05, matOpts: { metalness: 0.6, roughness: 0.4 } });
    for (const x of [-0.5, 0.5]) { const rv = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 5), mat(0xc0c4cc, { metalness: 0.8, roughness: 0.3 })); rv.position.set(x, -1.2, 1.14); hip.add(rv); }
  }
  S.mega = holdIn(S.mayor, megaphone(), 'R', [0, -2.05, 0.3], [0, 0, 0]); S.mega.visible = false;
  S.plate = holdIn(S.grandma, cookiePlate(), 'R', [0, -2.15, 0.5], [0, 0, 0]); S.plate.visible = false;
  S.cookie = holdIn(S.grandma, (() => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.1, 14), mat(0xc88a4a, { roughness: 0.9 })); c.rotation.x = Math.PI / 2; return c; })(), 'L', [0, -2.2, 0.35], [0, 0, 0]); S.cookie.visible = false;
  S.sandwich = holdIn(S.max, (() => { const g = new THREE.Group(); box(g, 0.9, 0.2, 0.9, 0xf2d8a0, 0, 0, 0, { r: 0.05 }); box(g, 0.95, 0.1, 0.95, 0x5dbb4f, 0, 0.13, 0, { r: 0.03 }); box(g, 0.9, 0.2, 0.9, 0xf2d8a0, 0, 0.26, 0, { r: 0.05 }); return g; })(), 'L', [0, -2.15, 0.4], [-1.2, 0, 0]); S.sandwich.visible = false;
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  // where a character's hand is, in world space (R or L), after posing
  S.hand = (c, side = 'R', off = 2.05) => { c.root.updateMatrixWorld(true); const v = (side === 'R' ? c.shR : c.shL).localToWorld(V0.set(0, -off, 0)); return [v.x, v.y, v.z]; };
  S.footOf = (c, side = 'R') => { c.root.updateMatrixWorld(true); const v = (side === 'R' ? c.hipR : c.hipL).localToWorld(V0.set(0, -1.8, 0.1)); return [v.x, v.y, v.z]; };
  S.headTop = (c) => { c.root.updateMatrixWorld(true); const v = c.head.localToWorld(V0.set(0, 1.6, 0)); return [v.x, v.y, v.z]; };
  S.hideCast = () => { for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.scale.setScalar(c.o.scale ?? 1); }
    S.rocks.visible = false; S.mega.visible = false; S.plate.visible = false; S.cookie.visible = false; S.sandwich.visible = false; };
}

// ---------- the town ----------
function street(p, S) {
  K.roadX(p, -400, 400, 0, { w: 14, walk: 5 });
  // our house: a little yellow one with a porch
  S.myHouse = K.cottage(p, { x: MY_H[0], z: MY_H[1], siding: 0xa8d8f0, roof: 0x3a5a8a, door: 0xffd34d, shutter: 0xffffff, seed: 3, porch: true });
  K.mailbox(p, MAILBOX[0], MAILBOX[1], 0, 0xe0453a);
  K.leafyTree(p, TREE[0], TREE[1], 1.25, 5);
  // Grandma's house, pink, with a porch
  S.gmaHouse = K.cottage(p, { x: GMA_H[0], z: GMA_H[1], siding: 0xffc8d8, roof: 0xb5473a, door: 0x8e44ad, shutter: 0xffffff, seed: 8, porch: true });
  // the neighbours
  K.cottage(p, { x: -80, z: -22, siding: 0xf3dcae, roof: 0x7c3e2e, door: 0x2f8fd6, shutter: 0x2f5d8a, seed: 11 });
  K.cottage(p, { x: 40, z: -22, siding: 0xd8f0c8, roof: 0x5a7a3a, door: 0xe0453a, shutter: 0x2f5d8a, seed: 12 });
  K.cottage(p, { x: 72, z: -22, siding: 0xfff1c4, roof: 0xb5473a, door: 0x3ecf8e, shutter: 0x8e44ad, seed: 13 });
  for (const [x, sd, rf, dr, sd2] of [[-60, 0xe8d8f8, 0x6a4a9a, 0xffd34d, 21], [-20, 0xfff1c4, 0xb5473a, 0x2f8fd6, 22], [20, 0xffe0c8, 0x7c3e2e, 0x3ecf8e, 23], [56, 0xc8e8f8, 0x3a5a8a, 0xe0453a, 24]])
    K.cottage(p, { x, z: 22, ry: Math.PI, siding: sd, roof: rf, door: dr, shutter: 0xffffff, seed: sd2 });
  // the school (south side, x 104), its front lawn, the bleachers and the photographer's spot
  K.shop(p, { x: SCHOOL[0], z: SCHOOL[1], ry: Math.PI, W: 46, H: 18, D: 20, wall: 0xe8a07c, trim: 0xffffff, awning: null, sign: 'TOWN SCHOOL', signBg: '#2b3a67', signFg: '#ffffff' });
  { const b = new THREE.Mesh(new THREE.PlaneGeometry(22, 3.2), new THREE.MeshStandardMaterial({ map: K.signTex('PICTURE DAY!', { bg: '#ffd34d', fg: '#d94a3d', w: 1024, h: 150 }) }));
    b.rotation.y = Math.PI; b.position.set(SCHOOL[0], 14.5, SCHOOL[1] - 0.2); p.add(b); }
  K.bunting(p, [SCHOOL[0] - 20, 11, SCHOOL[1] - 0.4], [SCHOOL[0] + 20, 11, SCHOOL[1] - 0.4], { n: 22, sag: 1.6 });
  S.bleach = bleachers(p, BLEACH[0], BLEACH[1]); S.bleach.rotation.y = Math.PI;
  S.cam3 = camera3(p, PHOTO[0], PHOTO[1] + 2.2, 0);
  // the water tower behind our house
  waterTower(p, WT[0], WT[1]);
  // trees, lamps, the odd car
  for (const [x, s, k] of [[-58, 1.1, 1], [-20, 1.0, 2], [28, 1.0, 3], [56, 1.1, 1], [88, 1.0, 2], [-100, 1.2, 4]]) K.leafyTree(p, x, -13.2, s, k);
  for (const [x, s] of [[-78, 1.0], [-40, 1.1], [0, 1.0], [38, 1.1], [76, 1.0], [130, 1.1]]) K.leafyTree(p, x, 13.0, s, 4);
  for (const x of [-96, -64, -24, 24, 60, 92, 126]) K.lampPost(p, x, -8.8);
  for (const x of [-90, -50, -10, 30, 70, 140]) K.lampPost(p, x, 8.8);
  K.car(p, -150, -4.2, Math.PI / 2, 0x3ecf8e); K.car(p, 170, 4.0, -Math.PI / 2, 0xffd34d);
  K.hydrant(p, -26, 9.4);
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
    if (Math.abs(z) < 64 && x > -200 && x < 200) continue;
    K.leafyTree(scene, x, z, 0.9 + fr() * 0.7, Math.floor(fr() * 9));
  }
  // clouds up high (for the flying shots) — south-east of the tower, below where we float
  S.clouds = [];
  for (const [x, y, z, s, sd] of [[8, 47, -30, 2.4, 1], [52, 44, -36, 2.0, 2], [30, 41, -14, 1.7, 3], [-14, 45, -58, 2.6, 4], [64, 49, -70, 2.8, 5], [12, 39, -82, 2.2, 6], [-30, 50, -24, 2.0, 7], [44, 52, -96, 3.0, 8]])
    S.clouds.push(puffCloud(scene, x, y, z, s, sd));
  cast(scene, S);
  S.chair = rockingChair(); scene.add(S.chair);
  S.bal = balloonSystem(scene, 1800);
  S.rope = ropes(scene, 3);
  S.fol = new Crowd(scene, Array.from({ length: 220 }, () => ({ x: 0, z: 0 })), { seed: 9, faces: ['happy', 'smile', 'starry', 'grin', 'sweet', 'neutral', 'shock', 'angry', 'stare'] });
  S.crowds = [S.fol];
  S.burst = K.sparkle(scene); S.burst2 = K.sparkle(scene); S.heart = K.sparkle(scene, 0xff7aa8);
  S.place = (cw, T, n, fn, { mode = 'idle', face = null, look = null, offset = 0, faceMix = null, scale = 1 } = {}) => {
    for (const p of cw.people) if (p.i >= offset && p.i < offset + n) { p.s0 ??= p.s; p.s = p.s0 * scale; const q = fn(p); p.x = q[0]; p.z = q[1]; p.ry = q[2] ?? p.ry; p.y = q[3] ?? 0; }
    cw.update(T, { mode, face, look, faceMix, keep: (p) => p.i >= offset && p.i < offset + n });
  };
  // balloons for crowd people (1..maxN each), held in the right hand; walkFn(p) -> [x, z, ry] if they're walking
  S.crowdBalloons = (cw, T, n, { offset = 0, maxN = 3, look = null, walkFn = null, raise = 0 } = {}) => {
    for (const p of cw.people) {
      if (p.i < offset || p.i >= offset + n) continue;
      let x = p.x, z = p.z, ry = p.ry;
      if (walkFn) [x, z, ry] = walkFn(p, T);
      if (look) ry = Math.atan2(look[0] - x, look[1] - z) + Math.sin(p.ph * 3) * 0.12;
      const s = p.s, hx = 1.5 * s, hy = (1.9 + raise) * s + p.y;
      const A = [x + Math.cos(ry) * hx, hy, z - Math.sin(ry) * hx];
      const k = 1 + (p.i * 7) % maxN;
      S.bal.bunch(A, k, T, { seed: 100 + p.i, s: 0.55 * s, len: 3.0 * s });
    }
  };
  // light moods: 0 day .. 1 sunset
  const PAL = [
    { sun: 0xfff0d6, si: 3.0, hemi: 0xdcefff, hi: 1.25, top: 0x2f86e0, bot: 0xcfe8ff, fog: 0xcfe6fb },
    { sun: 0xff9a5a, si: 2.6, hemi: 0xffc8a8, hi: 1.0, top: 0x5a5ad0, bot: 0xffa070, fog: 0xf2b090 },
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
    const sy = lerp(1, 0.32, S.mood);
    S.sun.position.set(x - 90 * k * (1 - sy) + 55 * k * sy, y + 95 * k * sy + 12, z + 75 * k);
    S.sun.target.position.set(x, y, z);
  };
  S.reset = () => {
    S.setMood(0);
    S.hideCast(); S.bal.clear(); S.rope.hide();
    for (const cw of S.crowds) cw.visible = false;
    for (const b of [S.burst, S.burst2, S.heart]) b([0, 0, 0], 1, 0);
    S.chair.position.set(CHAIR[0], 0, CHAIR[1]); S.chair.rotation.set(0, 0, 0); S.chair.visible = true;
    S.cam3.userData.flash.material.color.setHex(0xffffff);
    for (const p of S.fol.people) { p.y = 0; if (p.s0) p.s = p.s0; }
    S.cam3.visible = true;
  };
  S.reset();
  return S;
}

// ---------- Max's bedroom, at night ----------
export function makeRoom() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.background = new THREE.Color(0x0b1028);
  S.hemi = new THREE.HemisphereLight(0x8aa0ff, 0x3a2a4a, 0.75); scene.add(S.hemi);
  S.sun = new THREE.DirectionalLight(0x9ab0ff, 0.9); S.sun.position.set(-20, 30, 30); S.sun.castShadow = true; S.sun.shadow.mapSize.set(2048, 2048);
  Object.assign(S.sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 120 }); S.sun.shadow.bias = -0.0004; scene.add(S.sun);
  S.lamp = new THREE.PointLight(0xffc070, 55, 40, 1.4); S.lamp.position.set(BED[0] + 6.5, 6.5, BED[1] - 5); S.lamp.castShadow = false; scene.add(S.lamp);
  S.light = () => {};
  const [rx, rz] = ROOM;
  K.room(scene, rx, rz, { W: 26, D: 22, H: ROOM_H, wall: 0x9ec4f0, floor: '#7a9ad8', window: false, wallpaper: 'stripe' });
  // a window with the night town in it
  { const t = K.signTex(' ', { bg: '#101a40', w: 256, h: 220 });
    const w = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 5.4), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); w.position.set(rx + 5.5, 8, rz - 10.65); scene.add(w);
    box(scene, 7.2, 6.2, 0.3, 0xffffff, rx + 5.5, 8, rz - 10.8, { r: 0.04 });
    box(scene, 0.2, 5.4, 0.2, 0xffffff, rx + 5.5, 8, rz - 10.5, { r: 0.02 }); box(scene, 6.4, 0.2, 0.2, 0xffffff, rx + 5.5, 8, rz - 10.5, { r: 0.02 });
    const moon = new THREE.Mesh(new THREE.CircleGeometry(0.7, 20), new THREE.MeshBasicMaterial({ color: 0xfff6d0, toneMapped: false })); moon.position.set(rx + 7, 9.4, rz - 10.6); scene.add(moon);
    for (let k = 0; k < 16; k++) { const st = new THREE.Mesh(new THREE.CircleGeometry(0.05, 5), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); st.position.set(rx + 2.7 + (k * 37 % 56) / 10, 6 + (k * 23 % 40) / 10, rz - 10.6); scene.add(st); }
    for (const s of [-1, 1]) box(scene, 1.4, 7.5, 0.3, 0x3a5ad8, rx + 5.5 + s * 4.1, 8, rz - 10.55, { r: 0.1 }); }
  // the bed (a little blue one), the nightstand and its lamp, a rug, a toy box
  { const [bx, bz] = BED, g = new THREE.Group(); g.position.set(bx, 0, bz); scene.add(g);
    const wood = new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xe0b080, roughness: 0.6 });
    box(g, 6.6, 1.4, 10.4, 0, 0, 1.2, 0, { r: 0.1, material: wood });
    box(g, 6.2, 1.0, 10.0, 0xffffff, 0, 2.3, 0, { r: 0.3 });                                     // mattress
    box(g, 6.4, 0.6, 6.4, 0xffd34d, 0, 2.95, 1.6, { r: 0.28 });                                  // blanket
    for (let k = 0; k < 5; k++) { const st = new THREE.Mesh(new THREE.CircleGeometry(0.3, 5), mat(0xffffff)); st.rotation.x = -Math.PI / 2; st.position.set(-2 + k * 1.0, 3.27, 0.6 + (k % 2) * 1.6); g.add(st); }
    box(g, 4.0, 0.9, 1.9, 0xffffff, 0, 3.1, -3.8, { r: 0.4 });                                   // pillow
    box(g, 6.6, 5.4, 0.5, 0, 0, 2.7, -5.1, { r: 0.12, material: wood });                          // headboard
    S.post = new THREE.Object3D(); S.post.position.set(3.1, 5.6, -5.1); g.add(S.post);
    box(g, 0.6, 1.0, 0.6, 0, 3.1, 5.6, -5.1, { r: 0.25, material: wood });                        // bed post knob
    g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); }
  box(scene, 2.6, 3.2, 2.6, 0xe0b080, BED[0] + 5.6, 1.6, BED[1] - 4.4, { r: 0.1 });
  { const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 1.0, 1.1, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0xfff0c0, emissive: 0xffb050, emissiveIntensity: 0.55, side: THREE.DoubleSide }));
    sh.position.set(BED[0] + 5.6, 4.6, BED[1] - 4.4); scene.add(sh); box(scene, 0.2, 1.2, 0.2, 0x8a6a4a, BED[0] + 5.6, 3.7, BED[1] - 4.4, { r: 0.05 }); }
  K.rug(scene, rx + 3, rz + 2, 9, 7, 0xff9ac0);
  box(scene, 4, 2.4, 2.4, 0xe0453a, rx + 9, 1.2, rz - 8.4, { r: 0.12 }); box(scene, 4.1, 0.4, 2.5, 0xffd34d, rx + 9, 2.5, rz - 8.4, { r: 0.08 });
  K.frame(scene, rx - 6, 9.6, rz - 10.65, 3.4, 2.6, 0xffffff, '#ffd34d');
  cast(scene, S);
  S.bal = balloonSystem(scene, 900);
  S.rope = ropes(scene, 1);
  S.burst = K.sparkle(scene); S.heart = K.sparkle(scene, 0xff7aa8);
  S.reset = () => { S.hideCast(); S.bal.clear(); S.rope.hide(); for (const b of [S.burst, S.heart]) b([0, 0, 0], 1, 0); };
  S.reset();
  return S;
}
