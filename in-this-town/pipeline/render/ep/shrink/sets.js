// Sets for "In This Town - One Inch Shorter" (Part 24).
// 'town': our street (our house, a bus stop, the school with its flag, a picnic table in the park), traffic, a yellow
//         school bus. People shrink when they complain (a squash, a puff and a red "-1 INCH" tag) and grow when they
//         say thank you (a sparkle and a green "+1 INCH").
// 'home': our kitchen: the counter under a big window (rain outside, flowers in the yard), the dining table, Grandpa
//         Joe's huge armchair, a rug with a toy brick on it, the doorway with everyone's height marks, Biscuit's bed.
import * as THREE from 'three';
import { box, mat, rng, clamp, lerp, canvasTex } from '/src/lib.js';
import { Character } from '/src/char.js';
import { Crowd } from '/src/crowd.js';
import { Pet } from '/src/animals.js';
import { makeBus } from '/ep/bus/sets.js';
import * as K from '/src/kit.js';

// ---------- looks ----------
export const ME = { roblox: true, skin: 0xf3c9a2, hair: 0x4a2a17, hairStyle: 'spiky', shirt: 0x3ecf8e, hoodie: true, pants: 0x2a2f3a, jeans: true,
  sneakers: 0x2f8fd6, sole: 0xffffff, scale: 0.86 };
export const ZOE = { roblox: true, skin: 0xf3c9a2, hair: 0xe0a040, hairStyle: 'ponytail', hat: 'bow', hatColor: 0xff6f9a, shirt: 0xb68cf0, hoodie: true,
  pants: 0x3c4a7a, jeans: true, sneakers: 0xff6f9a, sole: 0xffffff, scale: 0.83 };
const MOM = { roblox: true, skin: 0xf6d2b0, hair: 0x7a3a1a, hairStyle: 'long', shirt: 0x5fb8e8, pants: 0x3c3a5c, shoes: 0xd94a3d, sole: 0xffffff, scale: 0.98 };
export const GRANDPA = { roblox: true, skin: 0xf0c8a0, hair: 0xeeeeee, hairStyle: 'short', mustache: 0xf4f4f4, glasses: true, shirt: 0xfff6e0, jacket: 0x6a8a5a,
  buttons: 0xd8b060, pants: 0x6b5b44, shoes: 0x5a3a24, sole: 0x2a1c14, scale: 1.75 };
const TRAFFIC = { roblox: true, skin: 0xf0c8a0, hair: 0x2d2119, hairStyle: 'short', shirt: 0xffffff, jacket: 0x3a4a6a, tie: 0xd94a3d, pants: 0x3a4a6a,
  shoes: 0x1a1a1e, sole: 0x111111 };
const LADY = { roblox: true, skin: 0xe3b48b, hair: 0x2d2119, hairStyle: 'bun', glasses: true, shirt: 0xffd34d, pants: 0xff8fb0, shoes: 0xffffff, sole: 0xdddddd };
const KID = { roblox: true, tee: true, skin: 0xc68e62, hair: 0x15110e, hairStyle: 'spiky', shirt: 0xff9a3d, pants: 0x2a2f3a, sneakers: 0xffffff, sole: 0xe0453a, scale: 0.8 };
const KIDDAD = { roblox: true, skin: 0xc68e62, hair: 0x15110e, hairStyle: 'short', glasses: true, shirt: 0x3ecf8e, pants: 0x3a3a44, shoes: 0x3a2a1e, sole: 0x1a1a1e };
const POST = { roblox: true, skin: 0xe3b48b, hair: 0x6a4a2a, hairStyle: 'short', shirt: 0x5f8fd6, pants: 0x2b3a67, hat: 'cap', hatColor: 0x2b3a67,
  shoes: 0x1a1a1e, sole: 0x111111 };

// ---------- layout ----------
export const NWALK = -9.6, SWALK = 9.6;
export const MY_H = [0, -30];            // our house (north side, faces +z)
export const STOP = [30, SWALK + 2.2];    // the bus stop: shelter on the south sidewalk, facing the street (-z)
export const SCHOOL = [74, 42];           // the school's front (faces -z)
export const PICNIC = [-34, 26];          // a picnic table in the little park (south side)
// the kitchen: 30 wide (x -15..15), 22 deep (z -11..11), 15 high
export const WIN = [6, -11];              // the window (8 wide, 6 high, centre y 7); the counter under it, top at y 3.6
export const SILL = [6, 3.6, -9.6];       // where Zoe stands on the counter, at the window
export const TABLE = [-4, 2];             // the dining table (9 x 5.5, top at y 3.6)
export const TOP = 3.6;
export const ARM = [9.5, 5.0];            // Grandpa's armchair (faces -x, toward the table)
export const DOOR = [-15, 4.5];           // the doorway in the left wall (4.4 wide, 9.2 high), the height marks on its frame
export const BRICK = [3.2, -1.0];         // the toy brick on the rug
export const DOGBED = [11.6, -4.6];

// ---------- textures ----------
const TXC = {};
const once = (k, f) => (TXC[k] ??= f());
const tagTex = (text, fill, stroke) => once('tag' + text, () => canvasTex(512, 160, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.font = '900 96px Montserrat, Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = 22; g.strokeStyle = '#ffffff'; g.strokeText(text, w / 2, h / 2 + 4);
  g.lineWidth = 10; g.strokeStyle = stroke; g.strokeText(text, w / 2, h / 2 + 4);
  g.fillStyle = fill; g.fillText(text, w / 2, h / 2 + 4);
}));
const puffT = () => once('puff', () => canvasTex(128, 128, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  for (const [x, y, r] of [[64, 70, 40], [40, 76, 28], [88, 76, 30], [56, 50, 30], [78, 52, 26]]) {
    const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.75, 'rgba(235,238,242,0.95)'); gr.addColorStop(1, 'rgba(220,224,230,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
}));
const marksTex = () => once('marks', () => canvasTex(160, 1024, (g, w, h) => {
  // the doorframe's inside face: pencil lines with names and ages (1 unit of height = 1 foot = 1024/9.2 px)
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
  const px = (ft) => h - (ft / 9.2) * h;
  g.font = '700 26px Comic Sans MS, Montserrat'; g.textAlign = 'left';
  const mark = (ft, label, col) => { g.strokeStyle = col; g.lineWidth = 4; g.beginPath(); g.moveTo(6, px(ft)); g.lineTo(150, px(ft)); g.stroke(); g.fillStyle = col; g.fillText(label, 14, px(ft) - 6); };
  mark(2.6, 'ZOE 2', '#ff6f9a'); mark(3.2, 'ME 4', '#2f8fd6'); mark(3.7, 'ZOE 6', '#ff6f9a'); mark(4.2, 'ME 8', '#2f8fd6'); mark(4.6, 'ZOE 10', '#ff6f9a');
  mark(4.35, 'ZOE 12?!', '#e0453a'); mark(8.9, 'GRANDPA', '#3a7a3a');
}));
const calTex = () => once('cal', () => canvasTex(256, 320, (g, w, h) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#e0453a'; g.fillRect(0, 0, w, 90);
  g.fillStyle = '#ffffff'; g.font = '900 52px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MONDAY', w / 2, 48);
  g.fillStyle = '#1b1c20'; g.font = '900 150px Montserrat'; g.fillText('13', w / 2, 200);
  g.fillStyle = '#888'; for (let k = 0; k < 4; k++) g.fillRect(28 + k * 58, 290, 30, 8);
}));
const busStopTex = () => once('busstop', () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#2f8fd6'; g.beginPath(); g.arc(128, 128, 124, 0, 6.3); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128, 128, 104, 0, 6.3); g.fill();
  g.fillStyle = '#2f8fd6'; g.font = '900 54px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BUS', 128, 100); g.fillText('STOP', 128, 156);
}));

// ---------- effects ----------
// puffs: a small pool of soft puff sprites (shrink poofs)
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
// a tag that pops up over someone's head and floats away: "-1 INCH" / "+1 INCH"
function tags(scene, cap = 6) {
  const pool = [];
  for (let i = 0; i < cap; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false })); s.renderOrder = 20; s.visible = false; scene.add(s); pool.push(s); }
  let n = 0;
  const f = (text, p, T, t0, { size = 1.4, dur = 1.3, grow = false, rise = 1.4 } = {}) => {
    const a = T - t0; if (a < 0 || a > dur || n >= cap) return;
    const s = pool[n++];
    const tex = grow ? tagTex(text, '#33c35a', '#1c7a35') : tagTex(text, '#ff4a4a', '#a8201c');
    if (s.material.map !== tex) { s.material.map = tex; s.material.needsUpdate = true; }
    const pop = a < 0.16 ? 0.4 + 0.75 * (a / 0.16) : a < 0.3 ? 1.15 - 0.15 * ((a - 0.16) / 0.14) : 1;
    s.visible = true; s.position.set(p[0], p[1] + rise * Math.min(1, a / dur) ** 0.7, p[2]);
    s.scale.set(size * 3.2 * pop, size * pop, 1); s.material.opacity = a > dur - 0.35 ? (dur - a) / 0.35 : 1;
  };
  f.clear = () => { n = 0; for (const s of pool) s.visible = false; };
  return f;
}
// rain: streaks falling in a box (outside the kitchen window, or over the street)
function rain(scene, [x0, x1], [z0, z1], top = 22, n = 700) {
  const g = new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 0.9, 0.035), new THREE.MeshBasicMaterial({ color: 0xcfe4ff, transparent: true, opacity: 0.55, depthWrite: false }), n);
  g.frustumCulled = false; scene.add(g);
  const r = rng(77), seeds = Array.from({ length: n }, () => [x0 + r() * (x1 - x0), z0 + r() * (z1 - z0), r()]);
  const M = new THREE.Matrix4();
  const f = (T, k = 1) => {
    g.visible = k > 0.01; if (!g.visible) return;
    g.count = Math.floor(n * k);
    for (let i = 0; i < g.count; i++) { const [x, z, ph] = seeds[i]; const y = top - ((T * 24 + ph * top) % top); M.makeTranslation(x + y * 0.04, y, z); g.setMatrixAt(i, M); }
    g.instanceMatrix.needsUpdate = true;
  };
  f(0, 0);
  return f;
}

// ---------- props ----------
function toyBrick(p, s = 1, color = 0xe0453a) {
  const g = new THREE.Group(); p.add(g);
  box(g, 1.2 * s, 0.55 * s, 0.6 * s, color, 0, 0.275 * s, 0, { r: 0.04 * s, matOpts: { roughness: 0.25 } });
  for (const x of [-0.45, -0.15, 0.15, 0.45]) for (const z of [-0.15, 0.15]) {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.1 * s, 0.1 * s, 0.12 * s, 14), mat(color, { roughness: 0.25 }));
    st.position.set(x * s, 0.61 * s, z * s); st.castShadow = true; g.add(st);
  }
  return g;
}
function bowl(p, food = 0xffe2a0) {
  const g = new THREE.Group(); p.add(g);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.45, 0.55, 20, 1, true), mat(0x5fb8e8, { side: THREE.DoubleSide, roughness: 0.35 })); b.position.y = 0.28; b.castShadow = true; g.add(b);
  const m = new THREE.Mesh(new THREE.CircleGeometry(0.68, 20), mat(0xfff8ee)); m.rotation.x = -Math.PI / 2; m.position.y = 0.42; g.add(m);
  const r = rng(4); for (let k = 0; k < 14; k++) { const c = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.04, 6, 10), mat(food)); c.rotation.x = -Math.PI / 2 + r() * 0.5; c.position.set((r() - 0.5) * 0.9, 0.45, (r() - 0.5) * 0.9); g.add(c); }
  box(g, 0.14, 0.06, 1.2, 0xd8d8d8, 0.35, 0.6, 0.2, { r: 0.03 }).rotation.x = -0.5;
  return g;
}
function plateOf(p, kind) {
  const g = new THREE.Group(); p.add(g);
  const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.75, 0.1, 24), mat(0xffffff, { roughness: 0.3 })); pl.position.y = 0.05; pl.castShadow = true; g.add(pl);
  if (kind === 'broccoli') for (const [x, z] of [[-0.3, -0.1], [0.25, -0.2], [0.0, 0.3], [0.35, 0.25]]) {
    box(g, 0.14, 0.3, 0.14, 0x8fcf5a, x, 0.25, z, { r: 0.04 });
    const top = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), mat(0x3c9a3c, { roughness: 0.9 })); top.position.set(x, 0.48, z); top.scale.y = 0.8; top.castShadow = true; g.add(top);
  } else { box(g, 0.8, 0.25, 0.5, 0xb5652b, -0.15, 0.22, 0, { r: 0.12 }); for (const [x, z] of [[0.4, 0.2], [0.35, -0.25]]) { const pe = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), mat(0xffd34d)); pe.position.set(x, 0.2, z); g.add(pe); } }
  return g;
}
function magnifier(p) {
  const g = new THREE.Group(); p.add(g);
  box(g, 0.22, 1.3, 0.22, 0x8a5a3a, 0, -0.65, 0, { r: 0.08 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.09, 10, 28), mat(0x2a2a30, { metalness: 0.5, roughness: 0.3 })); ring.position.y = 0.62; g.add(ring);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(0.6, 28), new THREE.MeshStandardMaterial({ color: 0xcfeaff, transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0.2, side: THREE.DoubleSide, depthWrite: false }));
  gl.position.y = 0.62; g.add(gl);
  return g;
}
function backpack(c) {
  const g = new THREE.Group(); c.torso.add(g);
  box(g, 1.5, 1.6, 0.7, 0xffd34d, 0, 0.9, -0.85, { r: 0.25 });
  box(g, 1.1, 0.7, 0.3, 0xff9a3d, 0, 0.55, -1.25, { r: 0.12 });
  g.visible = false;
  return g;
}

// ---------- the cast ----------
const V0 = new THREE.Vector3();
function cast(scene, S, town = true) {
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.me = mk('me', ME); S.zoe = mk('zoe', ZOE); S.mom = mk('mom', MOM); S.gpa = mk('gpa', GRANDPA);
  if (town) { S.traffic = mk('traffic', TRAFFIC); S.lady = mk('lady', LADY); S.kid = mk('kid', KID); S.kidDad = mk('kidDad', KIDDAD); S.post = mk('post', POST); }
  S.pack = backpack(S.zoe);
  S.dog = new Pet({ kind: 'dog', fur: 0xe9b04a, belly: 0xfff6e6, ear: 0xc98a2e, collar: 0x2f8fd6, scale: 0.78 }); S.dog.root.visible = false; scene.add(S.dog.root);
  S.cat = new Pet({ kind: 'cat', fur: 0x9a9aa6, belly: 0xffffff, ear: 0x9a9aa6, collar: 0xe0453a, scale: 0.5 }); S.cat.root.visible = false; scene.add(S.cat.root);
  S.brick = toyBrick(scene, 1); S.brick.visible = false;
  S.mag = magnifier(scene); S.mag.visible = false;
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  S.size = (c, s) => { c.root.scale.setScalar(s); return c; };
  S.pet = (a, x, y, z, ry, pose = {}, face = 'happy') => { a.root.visible = true; a.at(x, y, z, ry); a.pose(pose); a.setFace(face); return a; };
  S.hand = (c, side = 'R', off = 2.05) => { c.root.updateMatrixWorld(true); const v = (side === 'R' ? c.shR : c.shL).localToWorld(V0.set(0, -off, 0)); return [v.x, v.y, v.z]; };
  S.headTop = (c, up = 1.6) => { c.root.updateMatrixWorld(true); const v = c.head.localToWorld(V0.set(0, up, 0)); return [v.x, v.y, v.z]; };
  S.headAt = (c) => { c.root.updateMatrixWorld(true); const v = c.head.localToWorld(V0.set(0, 0.6, 0)); return [v.x, v.y, v.z]; };
  S.hideCast = () => {
    for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.scale.setScalar(c.o.scale ?? 1); }
    S.dog.root.visible = false; S.cat.root.visible = false; S.brick.visible = false; S.mag.visible = false; S.pack.visible = false;
  };
}

// ---------- the town ----------
function street(p, S) {
  K.roadX(p, -400, 400, 0, { w: 14, walk: 5 });
  S.house = K.cottage(p, { x: MY_H[0], z: MY_H[1], siding: 0xfff1c4, roof: 0xb5473a, door: 0x2f8fd6, shutter: 0x3a7a3a, seed: 3, porch: true, fence: true });
  K.mailbox(p, 3.4, -11.6, 0, 0x2f8fd6);
  // the neighbours
  for (const [x, sd, rf, dr, sh, sdd] of [[-36, 0xffc8d8, 0xb5473a, 0x8e44ad, 0xffffff, 8], [36, 0xa8d8f0, 0x3a5a8a, 0xffd34d, 0xffffff, 13], [-70, 0xe8d8f8, 0x6a4a9a, 0xffd34d, 0xffffff, 21], [70, 0xc8f0d0, 0x3a7a5a, 0xe0453a, 0xffffff, 24]])
    K.cottage(p, { x, z: -22, siding: sd, roof: rf, door: dr, shutter: sh, seed: sdd, porch: true });
  // the bus stop: a glass shelter with a bench, a round sign on a pole
  { const [x, z] = STOP, g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
    const metal = mat(0x2a3a5a, { roughness: 0.4, metalness: 0.4 });
    for (const sx of [-3.6, 3.6]) box(g, 0.25, 7.2, 0.25, 0, sx, 3.6, 1.6, { material: metal });
    for (const sx of [-3.6, 3.6]) box(g, 0.25, 7.2, 0.25, 0, sx, 3.6, -1.0, { material: metal });
    box(g, 8.0, 0.4, 3.4, 0x2f8fd6, 0, 7.3, 0.3, { r: 0.08 });
    const glass = new THREE.MeshStandardMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.32, roughness: 0.05, depthWrite: false });
    const back = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 5.8), glass); back.position.set(0, 3.8, 1.62); g.add(back);
    K.bench(g, 0, 0.9, Math.PI, 0x2f8fd6);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 9, 8), metal); pole.position.set(5.2, 4.5, -1.4); g.add(pole);
    const sg = new THREE.Mesh(new THREE.CircleGeometry(1.1, 32), new THREE.MeshStandardMaterial({ map: busStopTex(), roughness: 0.5, side: THREE.DoubleSide })); sg.position.set(5.2, 8.4, -1.55); sg.rotation.y = Math.PI; g.add(sg); }
  // the school, with a flag
  K.shop(p, { x: SCHOOL[0], z: SCHOOL[1], ry: Math.PI, W: 30, H: 17, D: 16, wall: 0xf2b07a, trim: 0xffffff, awning: [0x2f8fd6, 0xffffff], sign: 'SCHOOL', signBg: '#2f8fd6', signFg: '#ffffff' });
  { const fx = SCHOOL[0] - 19, fz = SCHOOL[1] - 4; const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 18, 10), mat(0xdddddd, { metalness: 0.6, roughness: 0.3 })); pole.position.set(fx, 9, fz); pole.castShadow = true; p.add(pole);
    S.flag = box(p, 3.6, 2.2, 0.08, 0xe0453a, fx - 1.9, 16.4, fz, { r: 0.02 }); }
  K.flowerBed(p, SCHOOL[0] - 8, SCHOOL[1] - 9.5, 8, 1.6); K.flowerBed(p, SCHOOL[0] + 8, SCHOOL[1] - 9.5, 8, 1.6);
  // the park: a picnic table
  { const [x, z] = PICNIC, g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
    box(g, 8, 0.4, 3.4, 0xc0703a, 0, 3.2, 0, { r: 0.06 });
    for (const sz of [-2.6, 2.6]) box(g, 8, 0.35, 1.2, 0xc0703a, 0, 1.9, sz, { r: 0.05 });
    for (const sx of [-3.2, 3.2]) { box(g, 0.4, 3.2, 0.4, 0x8a4a2a, sx, 1.6, 0, { r: 0.04 }); box(g, 0.4, 0.4, 6.4, 0x8a4a2a, sx, 1.2, 0, { r: 0.04 }); }
    S.broc = plateOf(g, 'broccoli'); S.broc.position.set(-0.6, 3.42, 1.0); }
  // trees, lamps, flowers, parked cars
  for (const [x, s, k] of [[-50, 1.1, 1], [-22, 1.0, 2], [22, 1.0, 3], [56, 1.1, 1], [96, 1.0, 2], [-90, 1.2, 4]]) K.leafyTree(p, x, -13.2, s, k);
  for (const [x, s] of [[-46, 1.1], [-20, 1.0], [104, 1.0], [140, 1.1]]) K.leafyTree(p, x, 14.0, s, 4);
  for (const x of [-96, -64, -26, 26, 60, 92, 126]) K.lampPost(p, x, -8.8);
  for (const x of [-90, -50, -10, 44, 108, 150]) K.lampPost(p, x, 8.8);
  K.hydrant(p, 18, 9.6);
  // the traffic jam (east-bound lane, x -80..-30) and a few cars going the other way
  S.jam = [];
  for (const [x, c] of [[-80, 0xffd34d], [-68, 0x2f8fd6], [-56, 0xb68cf0], [-44, 0xe0453a], [-32, 0x3ecf8e]]) S.jam.push(K.car(p, x, -3.6, Math.PI / 2, c));
  K.car(p, 130, 4.0, -Math.PI / 2, 0xffd34d);
  S.bus = makeBus(p); S.bus.setFog(0); S.bus.kids.forEach((c) => c.setFace('happy')); S.bus.lily.root.visible = false;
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
  cast(scene, S, true);
  S.puff = puffs(scene); S.tag = tags(scene); S.burst = K.sparkle(scene); S.burst2 = K.sparkle(scene, 0xb0ffb8);
  S.fol = new Crowd(scene, Array.from({ length: 110 }, () => ({ x: 0, z: 0 })), { seed: 9, faces: ['annoyed', 'worried', 'serious', 'smile', 'nervous', 'yell', 'angry', 'neutral'] });
  S.crowds = [S.fol];
  S.place = (cw, T, n, fn, { mode = 'idle', face = null, look = null, offset = 0, faceMix = null, scale = 1 } = {}) => {
    for (const p of cw.people) if (p.i >= offset && p.i < offset + n) { p.s0 ??= p.s; p.s = p.s0 * (typeof scale === 'function' ? scale(p) : scale); const q = fn(p); p.x = q[0]; p.z = q[1]; p.ry = q[2] ?? p.ry; p.y = q[3] ?? 0; }
    cw.update(T, { mode, face, look, faceMix, keep: (p) => p.i >= offset && p.i < offset + n });
  };
  S.light = (x, z, k = 1, y = 0) => { S.sunAt(x, z, k); S.sun.position.set(x + 55 * k, y + 107 * k, z + 75 * k); S.sun.target.position.set(x, y, z); };
  S.reset = () => {
    S.hideCast();
    S.puff.clear(); S.tag.clear();
    for (const cw of S.crowds) cw.visible = false;
    for (const b of [S.burst, S.burst2]) b([0, 0, 0], 1, 0);
    S.bus.g.visible = false; S.bus.setDoor(0);
    for (const p of S.fol.people) { p.y = 0; if (p.s0) p.s = p.s0; }
  };
  S.reset();
  return S;
}

// ---------- our kitchen ----------
export function makeHome() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.background = new THREE.Color(0xbfe4ff);
  S.hemi = new THREE.HemisphereLight(0xfff4e0, 0x8a6a4a, 1.3); scene.add(S.hemi);
  S.sun = new THREE.DirectionalLight(0xfff0d6, 2.0); S.sun.position.set(14, 26, 22); S.sun.castShadow = true; S.sun.shadow.mapSize.set(2048, 2048);
  Object.assign(S.sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 90 }); scene.add(S.sun);
  S.fill = new THREE.PointLight(0xffe8c8, 40, 40, 1.4); S.fill.position.set(0, 11, 6); scene.add(S.fill);
  const W = 30, D = 22, H = 15;
  const wall = new THREE.MeshStandardMaterial({ color: 0xfff1d6, roughness: 0.9 });
  const add = (w, h, d, x, y, z, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; scene.add(b); return b; };
  const fl = new THREE.Mesh(new THREE.BoxGeometry(W, 0.4, D), new THREE.MeshStandardMaterial({ map: K.tileTex(10), color: 0xfff8ee, roughness: 0.6 })); fl.position.y = -0.2; fl.receiveShadow = true; scene.add(fl);
  add(0.6, H, D, W / 2, H / 2, 0, wall);
  // the left wall, with the doorway (z 2.3..6.7, 9.2 high) onto the hall
  { const [, dz] = DOOR, dw = 4.4, dh = 9.2, x = -W / 2;
    add(0.6, H, dz - dw / 2 + D / 2, x, H / 2, (-D / 2 + dz - dw / 2) / 2, wall);
    add(0.6, H, D / 2 - dz - dw / 2, x, H / 2, (dz + dw / 2 + D / 2) / 2, wall);
    add(0.6, H - dh, dw, x, (H + dh) / 2, dz, wall);
    for (const s of [-1, 1]) box(scene, 0.9, dh, 0.35, 0xffffff, x + 0.1, dh / 2, dz + s * (dw / 2 + 0.1), { r: 0.04 });
    box(scene, 0.9, 0.4, dw + 0.9, 0xffffff, x + 0.1, dh + 0.2, dz, { r: 0.04 });
    const mk = new THREE.Mesh(new THREE.PlaneGeometry(1.3, dh), new THREE.MeshStandardMaterial({ map: marksTex(), roughness: 0.8 }));
    mk.position.set(x + 0.32, dh / 2, dz + dw / 2 + 1.0); mk.rotation.y = Math.PI / 2; scene.add(mk);
    // the hall beyond: a darker wall
    add(0.6, H, 8, x - 6, H / 2, dz, mat(0xf2dcc0));
    const hf = new THREE.Mesh(new THREE.PlaneGeometry(6, 8), mat(0xc8a070)); hf.rotation.x = -Math.PI / 2; hf.position.set(x - 3, 0.01, dz); scene.add(hf);
    add(6, H, 0.6, x - 3, H / 2, dz - 4, mat(0xf2dcc0)); add(6, H, 0.6, x - 3, H / 2, dz + 4, mat(0xf2dcc0)); }
  add(W, 0.6, D, 0, H + 0.3, 0, mat(0xfbfbf8));
  { const f = (S.front = new THREE.Group()); scene.add(f); const fz = D / 2;
    const fw = (w, h, x, y) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.6), wall); b.position.set(x, y, fz); b.receiveShadow = true; f.add(b); };
    fw(10, H, -10, H / 2); fw(6, H, 7, H / 2); fw(5, H, 12.5, H / 2); fw(6, 5.6, 2, H - 2.8); fw(6, 4, 2, 2);     // a door (x -5..-1) and a window (x -1..5, y 4..9.4)
    fw(4, 5.4, -3, H - 2.7);
    box(f, 4.2, 9.6, 0.4, 0xff9cc0, -3, 4.8, fz - 0.35, { r: 0.06 });
    box(f, 0.3, 0.3, 0.3, 0xf2c14e, -1.6, 4.6, fz - 0.6, { r: 0.1 });
    for (const [w, h, x, y] of [[5.4, 0.4, 2, 9.6], [5.4, 0.4, 2, 4.0], [0.35, 5.6, -0.85, 6.8], [0.35, 5.6, 4.85, 6.8], [0.18, 5.6, 2, 6.8]]) box(f, w, h, 0.5, 0xffffff, x, y, fz - 0.05, { r: 0.03 });
    K.frame(f, -10, 8.0, fz - 0.4, 3.0, 2.2, 0x8a5a3a, '#7fc6f0'); K.shelf(f, 10, 6.5, fz - 0.8, 5, 6, 8); }
  // the back wall with the window (8 x 6, centre at x 6, y 7)
  const wx = WIN[0], ww = 8, wh = 6, wy = 7, bz = -D / 2;
  add(wx - ww / 2 + W / 2, H, 0.6, (-W / 2 + wx - ww / 2) / 2, H / 2, bz, wall);
  add(W / 2 - wx - ww / 2, H, 0.6, (wx + ww / 2 + W / 2) / 2, H / 2, bz, wall);
  add(ww, wy - wh / 2, 0.6, wx, (wy - wh / 2) / 2, bz, wall);
  add(ww, H - wy - wh / 2, 0.6, wx, (H + wy + wh / 2) / 2, bz, wall);
  for (const [w, h, x, y] of [[ww + 0.6, 0.4, wx, wy + wh / 2], [ww + 0.6, 0.4, wx, wy - wh / 2], [0.35, wh, wx - ww / 2, wy], [0.35, wh, wx + ww / 2, wy], [0.18, wh, wx, wy], [ww, 0.18, wx, wy]])
    box(scene, w, h, 0.5, 0xffffff, x, y, bz + 0.05, { r: 0.03 });
  for (const s of [-1, 1]) box(scene, 1.6, 7.6, 0.3, 0xff9cc0, wx + s * (ww / 2 + 1.1), wy + 0.4, bz + 0.5, { r: 0.12 });
  // the counter along the back wall (x -14..11), cupboards over the left part, the fridge, a sink under the window
  { const cz = bz + 1.85;
    add(25, 3.3, 3.1, -1.5, 1.65, cz, mat(0x7fc6c0, { roughness: 0.6 }));
    add(25.4, 0.3, 3.5, -1.5, 3.45, cz + 0.1, mat(0xf4f4f0, { roughness: 0.35 }));
    for (let x = -13; x <= 10; x += 3.1) box(scene, 0.12, 0.6, 0.12, 0xd8d8d8, x, 2.6, cz + 1.6, { r: 0.03 });
    add(10, 3.8, 1.6, -9, 10.2, bz + 1.1, mat(0x7fc6c0, { roughness: 0.6 }));
    for (const x of [-12.5, -9, -5.5]) box(scene, 0.1, 0.8, 0.12, 0xd8d8d8, x + 1.2, 9.0, bz + 1.95, { r: 0.03 });
    const sink = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.2, 2.0), mat(0xb8c0c8, { metalness: 0.5, roughness: 0.25 })); sink.position.set(wx - 2.6, 3.55, cz); scene.add(sink);
    box(scene, 0.25, 1.6, 0.25, 0xc8ccd2, wx - 2.6, 4.3, cz - 1.0, { r: 0.08, matOpts: { metalness: 0.6, roughness: 0.25 } });
    box(scene, 0.22, 0.22, 1.0, 0xc8ccd2, wx - 2.6, 5.0, cz - 0.6, { r: 0.08, matOpts: { metalness: 0.6, roughness: 0.25 } });
    add(4.2, 11.5, 3.6, 12.6, 5.75, bz + 2.0, mat(0xf4f4f4, { roughness: 0.4 }));
    box(scene, 0.2, 3.0, 0.2, 0xc8ccd2, 10.6, 8.5, bz + 3.9, { r: 0.06 }); box(scene, 0.2, 2.0, 0.2, 0xc8ccd2, 10.6, 3.6, bz + 3.9, { r: 0.06 });
    // a fruit bowl, a toaster, a plant on the counter
    const fb = bowl(scene, 0xff6f4a); fb.position.set(-6, 3.6, cz); fb.scale.setScalar(1.2);
    box(scene, 1.6, 1.2, 1.0, 0xe0453a, -11.5, 4.2, cz, { r: 0.25 });
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.4, 0.8, 14), mat(0xd8692a)); pot.position.set(wx + 2.8, 4.0, cz - 0.3); scene.add(pot);
    for (const [x, z] of [[0, 0], [0.3, 0.2], [-0.3, 0.1]]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), mat(0x4fae45)); l.position.set(wx + 2.8 + x, 4.7 + z, cz - 0.3 + z); scene.add(l); } }
  // outside the window: the yard, flowers, the hedge, a grey or blue sky; rain
  { const og = mat(0x6cc04a, { roughness: 1 }); const o = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), og); o.rotation.x = -Math.PI / 2; o.position.set(0, -0.05, bz - 20); scene.add(o);
    K.flowerBed(scene, wx - 4, bz - 3.6, 10, 2.2); K.flowerBed(scene, wx + 6, bz - 3.6, 6, 2.2, [0xff5c8a, 0xffd34d, 0xff9a3d]);
    for (let x = -12; x <= 24; x += 1.6) K.bush(scene, x, bz - 10, 1.0, 0x3f9e3c);
    S.skyMat = new THREE.MeshBasicMaterial({ color: 0x9fd4ff }); const sky = new THREE.Mesh(new THREE.PlaneGeometry(140, 60), S.skyMat); sky.position.set(0, 20, bz - 40); scene.add(sky);
    K.leafyTree(scene, -6, bz - 18, 1.0, 2); K.leafyTree(scene, 20, bz - 20, 1.1, 3); }
  S.rain = rain(scene, [wx - 9, wx + 9], [bz - 12, bz - 1.2], 22, 650);
  // the dining table and four chairs; the cereal bowl
  { const t = K.table(scene, TABLE[0], TABLE[1], { W: 9, D: 5.5, H: 3.4, color: 0x9a6a43, cloth: 0xfff4e0 });
    for (const [x, z, ry] of [[-2.2, -3.6, 0], [2.2, -3.6, 0], [-2.2, 3.6, Math.PI], [2.2, 3.6, Math.PI]]) K.chair(scene, TABLE[0] + x, TABLE[1] + z, ry, 0xc0703a);
    S.cereal = bowl(scene); S.cereal.position.set(TABLE[0] - 2.2, TOP + 0.05, TABLE[1] - 1.2);
    S.dinner = new THREE.Group(); scene.add(S.dinner);
    for (const [x, z] of [[-2.4, -1.6], [2.4, -1.6], [-2.4, 1.6], [2.4, 1.6]]) { const pl = plateOf(S.dinner, 'dinner'); pl.position.set(TABLE[0] + x, TOP + 0.05, TABLE[1] + z); }
    const ch = new THREE.Mesh(new THREE.SphereGeometry(0.9, 16, 12), mat(0xc0702a, { roughness: 0.5 })); ch.scale.set(1.2, 0.8, 1); ch.position.set(TABLE[0], TOP + 0.7, TABLE[1]); S.dinner.add(ch);
    for (const x of [-1.2, 1.2]) { const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.22, 0.8, 12), new THREE.MeshStandardMaterial({ color: 0xffe08a, transparent: true, opacity: 0.8 })); gl.position.set(TABLE[0] + x, TOP + 0.45, TABLE[1] + 0.1); S.dinner.add(gl); } }
  // Grandpa's armchair (big), a reading lamp, the rug, the toy brick
  { const [x, z] = ARM, g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = -Math.PI / 2; scene.add(g); g.scale.setScalar(1.45);
    const c = 0xb5473a; box(g, 5, 1.6, 4.2, c, 0, 1.6, 0, { r: 0.45 }); box(g, 5, 4.6, 1.1, c, 0, 3.6, -1.7, { r: 0.45 });
    for (const s of [-1, 1]) box(g, 0.9, 2.8, 4.2, c, s * 2.45, 2.3, 0, { r: 0.4 });
    box(g, 3.9, 0.7, 3.2, 0xd8604a, 0, 2.6, 0.3, { r: 0.3 });
    for (const sx of [-2, 2]) for (const sz of [-1.6, 1.6]) box(g, 0.4, 0.8, 0.4, 0x5a3a24, sx, 0.4, sz, { r: 0.08 });
    S.armSeat = 2.6 * 1.45 + 0.35;
    const lamp = new THREE.Group(); lamp.position.set(x + 2.5, 0, z + 5.5); scene.add(lamp); box(lamp, 0.25, 9, 0.25, 0x3a3a3a, 0, 4.5, 0, { r: 0.05 });
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.5, 1.8, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0xfff1c8, emissive: 0xffd890, emissiveIntensity: 0.5, side: THREE.DoubleSide })); sh.position.y = 9.4; lamp.add(sh); }
  K.rug(scene, 3, 0, 12, 8, 0x5fb8e8);
  S.brick2 = toyBrick(scene, 1); S.brick2.position.set(BRICK[0], 0.08, BRICK[1]); S.brick2.rotation.y = 0.4;
  for (const [x, z, c, r] of [[5.4, 1.8, 0x2f8fd6, 1.2], [0.6, -2.4, 0xffd34d, 2.1], [6.2, -1.6, 0x3ecf8e, 0.3]]) { const b = toyBrick(scene, 1, c); b.position.set(x, 0.08, z); b.rotation.y = r; }
  // Biscuit's bed, a calendar (MONDAY), family photos, a clock
  { const bd = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.6, 0.8, 24), mat(0xff9cc0, { roughness: 0.9 })); bd.position.set(DOGBED[0], 0.4, DOGBED[1]); bd.castShadow = bd.receiveShadow = true; scene.add(bd);
    const cu = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.0, 0.3, 24), mat(0xffe0ea)); cu.position.set(DOGBED[0], 0.85, DOGBED[1]); scene.add(cu); }
  { const cal = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.0), new THREE.MeshStandardMaterial({ map: calTex(), roughness: 0.8 })); cal.position.set(W / 2 - 0.32, 8.4, -3.6); cal.rotation.y = -Math.PI / 2; scene.add(cal); }
  K.frame(scene, -3, 9.0, bz + 0.4, 3.0, 2.2, 0x8a5a3a, '#ff9cc0');
  cast(scene, S, false);
  S.puff = puffs(scene); S.tag = tags(scene); S.burst = K.sparkle(scene); S.burst2 = K.sparkle(scene, 0xb0ffb8);
  S.light = () => {};
  S.setRain = (k) => { S.skyMat.color.setHex(k > 0.5 ? 0x8a9aae : 0x9fd4ff); S.hemi.intensity = k > 0.5 ? 1.15 : 1.3; S.sun.intensity = k > 0.5 ? 1.4 : 2.0; };
  S.reset = () => { S.hideCast(); S.puff.clear(); S.tag.clear(); for (const b of [S.burst, S.burst2]) b([0, 0, 0], 1, 0); S.rain(0, 0); S.setRain(0); S.dinner.visible = false; S.cereal.visible = true; S.brick2.visible = true; };
  S.reset();
  return S;
}
