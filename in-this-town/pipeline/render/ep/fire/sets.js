// Sets for "In This Town - Pants on Fire" (Part 23).
// 'town': our street (our blue house with a garage, a giant birthday cake hidden inside it, a kiddie pool in the yard,
//         hedges along the front), the plaza across the road (a fountain, the bakery, the fire station with its truck);
//         day, sunset, and night for the surprise party (string lights, balloons, a banner, the cake out on a table).
// 'home': our living room: Ben's crayon dinosaur on the wall, a sofa, a big window onto the front yard.
// Effects: cartoon fire on a character's pants (sprites on the legs, embers, a glow light), smoke and steam puffs,
// scorched hems, water jets (fountain, fire hose), splashes and confetti.
import * as THREE from 'three';
import { box, mat, geo, rng, clamp, lerp, canvasTex } from '/src/lib.js';
import { Character } from '/src/char.js';
import { Crowd } from '/src/crowd.js';
import * as K from '/src/kit.js';

// ---------- looks ----------
export const ME = { roblox: true, skin: 0xf3c9a2, hair: 0x4a2a17, hairStyle: 'spiky', shirt: 0x3ecf8e, hoodie: true, pants: 0x2a2f3a, jeans: true,
  sneakers: 0x2f8fd6, sole: 0xffffff, scale: 0.86 };
export const BEN = { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0x8a5a2b, hairStyle: 'messy', shirt: 0x5fcf5a, print: { text: 'RAWR', size: 120, color: '#ffffff', y: 230 },
  pants: 0x2f6fd6, jeans: true, sneakers: 0xff8a3d, sole: 0xffffff, scale: 0.6 };
const MOM = { roblox: true, skin: 0xf6d2b0, hair: 0x7a3a1a, hairStyle: 'long', shirt: 0xb68cf0, pants: 0x3c3a5c, shoes: 0xd94a3d, sole: 0xffffff, scale: 0.98 };
const DAD = { roblox: true, skin: 0xf0c8a0, hair: 0x2d2119, hairStyle: 'short', mustache: 0x2d2119, shirt: 0xe0453a, collar: 0xffffff, pants: 0x34405e, jeans: true,
  shoes: 0x3a2a20, sole: 0x2a1c14 };
const KID = { roblox: true, tee: true, skin: 0xc68e62, hair: 0x15110e, hairStyle: 'spiky', shirt: 0xff9a3d, pants: 0x2a2f3a, sneakers: 0xffffff, sole: 0xe0453a, scale: 0.8 };
const BAKER = { roblox: true, skin: 0xf0c8a0, hair: 0x2d2119, hairStyle: 'short', mustache: 0x2d2119, shirt: 0xf4f4f4, apron: 0xff9cc0, pants: 0x3a3a44,
  shoes: 0x2a2a30, sole: 0x111111, hat: 'chef', scale: 1.04 };
const MAYOR = { roblox: true, skin: 0xf0c8a0, hair: 0x9a9a9a, hairStyle: 'short', mustache: 0x8a8a8a, shirt: 0xffffff, jacket: 0x2b3a67, buttons: 0xf2c14e,
  tie: 0xd94a3d, pants: 0x2b3a67, shoes: 0x1a1a1e, sole: 0x111111, hat: 'tophat', hatColor: 0x1e1e24, scale: 1.05 };
const CHIEF = { roblox: true, skin: 0xe3b48b, hair: 0x6a6a6a, hairStyle: 'short', mustache: 0x8a8a8a, shirt: 0x2b2b30, jacket: 0xe8b830, pants: 0xe8b830,
  shoes: 0x1a1a1e, sole: 0x111111, hat: 'helmet', hatColor: 0xd9262b, scale: 1.04 };
const FF = { roblox: true, skin: 0xc68e62, hair: 0x15110e, hairStyle: 'short', shirt: 0x2b2b30, jacket: 0xe8b830, pants: 0xe8b830,
  shoes: 0x1a1a1e, sole: 0x111111, hat: 'helmet', hatColor: 0xd9262b };
const NB1 = { roblox: true, skin: 0xe3b48b, hair: 0x2d2119, hairStyle: 'bob', shirt: 0xff8fb0, jacket: 0xffd34d, pants: 0x34405e, shoes: 0xffffff, sole: 0xdddddd };
const NB2 = { roblox: true, skin: 0xc68e62, hair: 0x15110e, hairStyle: 'short', glasses: true, shirt: 0x3ecf8e, pants: 0x3a3a44, shoes: 0x3a2a1e, sole: 0x1a1a1e };
const Q1 = { roblox: true, skin: 0xf6d2b0, hair: 0xd8d8d8, hairStyle: 'bob', glasses: true, shirt: 0x8fd0c8, jacket: 0xb68cf0, pants: 0x5a4a6a, shoes: 0x8a5a3a, sole: 0x3a2a1e };
const Q2 = { roblox: true, tee: true, skin: 0xe3b48b, hair: 0xd8692a, hairStyle: 'messy', hat: 'cap', hatColor: 0x2f8fd6, shirt: 0xffd34d, pants: 0x2a6a4a, jeans: true, sneakers: 0xffffff, sole: 0x2f8fd6, scale: 0.92 };

// ---------- layout ----------
export const NWALK = -9.6, SWALK = 9.6;
export const MY_H = [0, -30];             // our house (north side, faces +z), porch to z -20.4, path to the street
export const GARAGE = [15.6, -28];        // our garage: 10 wide, door open on the +z side, 12 deep
export const POOLK = [-6.2, -18.4];       // the kiddie pool in our front yard (outer radius 3.15, water at y 1.05)
export const HEDGE_Z = -12.8;             // the hedges along the front of our yard (x -9.6..9.6, gap for the path)
export const PARTY_CAKE = [7.2, -19.8];   // the giant cake on the lawn at the party (plate radius 4.2)
export const PLAZA = [52, 25];            // the plaza (south side)
export const FOUNT = [52, 24];            // the fountain: basin radius 6, water at y 1.3
export const FOUNT_R = 6.0, FOUNT_Y = 1.3;
export const BAKERY = [30, 40];           // the bakery's front (faces -z)
export const STATION = [80, 40];          // the fire station's front (faces -z); its left bay (from the street) is at x 85.5
export const BAY = [73.5, 40];           // the open bay (x 69..78)
// the living room
export const ROOM = [0, 0];               // 30 wide, 22 deep, 15 high; window on the back wall at x 6
export const WIN = [6, -11];
export const DRAW = [-7, 3.0, -10.65];    // Ben's crayon dinosaur on the back wall (6.4 x 4.8)
export const SOFA = [-8, 4.5];

// ---------- textures ----------
const TXC = {};
const once = (k, f) => (TXC[k] ??= f());
const flameTex = (inner) => once('flame' + inner, () => canvasTex(128, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  const path = () => { g.beginPath(); g.moveTo(64, 4); g.bezierCurveTo(74, 60, 120, 104, 118, 168); g.bezierCurveTo(116, 222, 92, 252, 64, 252); g.bezierCurveTo(36, 252, 12, 222, 10, 168);
    g.bezierCurveTo(8, 104, 54, 60, 64, 4); g.closePath(); };
  if (!inner) {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, 'rgba(255,70,20,0.0)'); gr.addColorStop(0.18, 'rgba(255,72,18,0.85)'); gr.addColorStop(0.55, 'rgba(255,120,24,1)'); gr.addColorStop(1, 'rgba(255,170,40,1)');
    g.fillStyle = gr; path(); g.fill();
    g.strokeStyle = 'rgba(200,40,10,0.55)'; g.lineWidth = 6; path(); g.stroke();
  } else {
    g.save(); g.translate(64, 252); g.scale(0.62, 0.66); g.translate(-64, -252);
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, 'rgba(255,230,90,0)'); gr.addColorStop(0.3, 'rgba(255,224,80,0.95)'); gr.addColorStop(1, 'rgba(255,252,210,1)');
    g.fillStyle = gr; path(); g.fill(); g.restore();
  }
}));
const puffT = () => once('puff', () => canvasTex(128, 128, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  for (const [x, y, r] of [[64, 70, 40], [40, 76, 28], [88, 76, 30], [56, 50, 30], [78, 52, 26]]) {
    const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.75, 'rgba(235,238,242,0.95)'); gr.addColorStop(1, 'rgba(220,224,230,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
}));
const scorchTex = () => once('scorch', () => canvasTex(128, 128, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  const r = rng(5);
  g.fillStyle = 'rgba(28,20,16,0.92)'; g.beginPath(); g.moveTo(0, h);
  for (let x = 0; x <= w; x += 8) g.lineTo(x, 52 + r() * 34 + Math.sin(x * 0.2) * 8);
  g.lineTo(w, h); g.closePath(); g.fill();
  g.fillStyle = 'rgba(60,40,30,0.6)'; for (let k = 0; k < 10; k++) { g.beginPath(); g.arc(r() * w, 40 + r() * 30, 3 + r() * 6, 0, 6.3); g.fill(); }
  g.fillStyle = 'rgba(255,120,40,0.55)'; for (let k = 0; k < 8; k++) { g.beginPath(); g.arc(r() * w, 60 + r() * 20, 1.5 + r() * 2, 0, 6.3); g.fill(); }
}));
const crayonTex = () => once('crayon', () => canvasTex(512, 384, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  const scrib = (pts, col, lw = 9) => { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
  const r = rng(3);
  // the sun
  g.fillStyle = 'rgba(255,205,40,0.9)'; g.beginPath(); g.arc(436, 70, 40, 0, 6.3); g.fill();
  for (let k = 0; k < 10; k++) { const a = k * 0.628; scrib([[436 + Math.cos(a) * 52, 70 + Math.sin(a) * 52], [436 + Math.cos(a) * 78, 70 + Math.sin(a) * 78]], '#ffb020', 7); }
  // grass
  for (let x = 10; x < 500; x += 14) scrib([[x, 370], [x + 6, 330 + r() * 14], [x + 12, 370]], '#3cae3c', 6);
  // the dinosaur: a big green body, a long neck, spikes, a smile
  g.fillStyle = 'rgba(80,190,80,0.92)'; g.strokeStyle = '#2b7d2b'; g.lineWidth = 8;
  g.beginPath(); g.ellipse(230, 250, 130, 70, 0, 0, 6.3); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(300, 210); g.quadraticCurveTo(350, 120, 330, 80); g.lineTo(380, 70); g.quadraticCurveTo(400, 100, 350, 130); g.quadraticCurveTo(345, 190, 330, 230); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(110, 250); g.quadraticCurveTo(40, 230, 20, 280); g.quadraticCurveTo(60, 270, 112, 280); g.fill(); g.stroke();
  for (const x of [150, 200, 250, 300]) { g.fillStyle = 'rgba(255,120,40,0.95)'; g.beginPath(); g.moveTo(x - 22, 188 + (x - 150) * 0.05); g.lineTo(x, 140); g.lineTo(x + 22, 186); g.fill(); }
  for (const x of [150, 210, 270, 310]) scrib([[x, 300], [x, 350]], '#2b7d2b', 14);
  g.fillStyle = '#111'; g.beginPath(); g.arc(360, 92, 7, 0, 6.3); g.fill();
  scrib([[345, 112], [362, 120], [380, 110]], '#111', 5);
  // a little stick boy beside it
  scrib([[455, 250], [455, 320]], '#2f6fd6', 7); scrib([[430, 270], [480, 270]], '#2f6fd6', 7); scrib([[455, 320], [440, 355]], '#2f6fd6', 7); scrib([[455, 320], [470, 355]], '#2f6fd6', 7);
  g.strokeStyle = '#2f6fd6'; g.lineWidth = 6; g.beginPath(); g.arc(455, 232, 18, 0, 6.3); g.stroke();
  // the signature
  g.fillStyle = '#e0453a'; g.font = '900 54px Comic Sans MS, Montserrat'; g.fillText('BEN', 30, 70);
  scrib([[40, 86], [150, 80]], '#e0453a', 5);
}));
const cardTex = () => once('card', () => canvasTex(512, 384, (g, w, h) => {
  g.fillStyle = '#fff6e8'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#ff7aa8'; g.lineWidth = 14; g.strokeRect(10, 10, w - 20, h - 20);
  g.fillStyle = '#e0453a'; g.beginPath(); const hx = 256, hy = 270; g.moveTo(hx, hy + 50);
  g.bezierCurveTo(hx - 90, hy - 10, hx - 50, hy - 70, hx, hy - 30); g.bezierCurveTo(hx + 50, hy - 70, hx + 90, hy - 10, hx, hy + 50); g.fill();
  g.textAlign = 'center'; g.fillStyle = '#2f6fd6'; g.font = '900 46px Comic Sans MS, Montserrat';
  g.fillText("YOU'RE THE BEST", 256, 78); g.fillText('MOM IN THE', 256, 128); g.fillStyle = '#8e44ad'; g.fillText('WHOLE WORLD', 256, 178);
  g.fillStyle = '#3cae3c'; g.font = '900 34px Comic Sans MS, Montserrat'; g.fillText('LOVE, BEN', 256, 352);
}));
const cakeBandTex = () => once('cakeband', () => canvasTex(1024, 128, (g, w, h) => {
  g.fillStyle = '#ffd6e6'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffffff'; for (let x = 0; x < w; x += 64) { g.beginPath(); g.arc(x + 32, 0, 30, 0, Math.PI); g.fill(); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 60px Montserrat';
  g.font = '900 54px Montserrat'; g.lineWidth = 10; g.strokeStyle = '#ffffff'; g.strokeText('HAPPY BIRTHDAY MOM!', 512, 80); g.fillStyle = '#e0457a'; g.fillText('HAPPY BIRTHDAY MOM!', 512, 80);
}));

// ---------- effects ----------
// a water jet pool: droplets born at `rate` per second from o along dir, falling under gravity
function jets(scene, cap = 420, color = 0xcfeeff, size = 0.13) {
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(size, 8, 6), new THREE.MeshStandardMaterial({ color, roughness: 0.15, metalness: 0.05, emissive: 0x2a5a7a, emissiveIntensity: 0.35, transparent: true, opacity: 0.88 }), cap);
  m.frustumCulled = false; m.count = 0; scene.add(m);
  const M = new THREE.Matrix4(), V = new THREE.Vector3(), Q = new THREE.Quaternion(), Sc = new THREE.Vector3();
  const f = (o, dir, T, t0, dur = 1e9, { rate = 220, speed = 12, life = 0.7, g = 16, seed = 3, spread = 0.12, grow = 1.0, floor = -1 } = {}) => {
    let n = 0;
    const a = Math.max(0, Math.floor((T - life - t0) * rate)), b = Math.min(Math.floor((T - t0) * rate), Math.floor(dur * rate));
    for (let i = a; i <= b && n < cap; i++) {
      const born = t0 + i / rate, k = T - born;
      if (k < 0 || k > life) continue;
      const h1 = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453, r1 = h1 - Math.floor(h1);
      const h2 = Math.sin(i * 39.346 + seed * 11.135) * 24634.6345, r2 = h2 - Math.floor(h2);
      const h3 = Math.sin(i * 73.156 + seed * 52.235) * 12345.6789, r3 = h3 - Math.floor(h3);
      const sp = speed * (0.85 + r1 * 0.3);
      const x = o[0] + (dir[0] + (r1 - 0.5) * spread * 2) * sp * k, y = o[1] + (dir[1] + (r2 - 0.5) * spread * 2) * sp * k - 0.5 * g * k * k, z = o[2] + (dir[2] + (r3 - 0.5) * spread * 2) * sp * k;
      if (y < floor) continue;
      const sc = (0.7 + r2 * 0.6) * (1 + k * grow);
      M.compose(V.set(x, y, z), Q, Sc.set(sc, sc, sc)); m.setMatrixAt(n++, M);
    }
    m.count = n; m.instanceMatrix.needsUpdate = true;
  };
  f.clear = () => { m.count = 0; };
  return f;
}
// a burst of droplets (a splash): n drops thrown up and out from c at t0
function splashes(scene, cap = 160) {
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.15, 8, 6), new THREE.MeshStandardMaterial({ color: 0xd8f2ff, roughness: 0.15, emissive: 0x2a5a7a, emissiveIntensity: 0.35, transparent: true, opacity: 0.9 }), cap);
  m.frustumCulled = false; m.count = 0; scene.add(m);
  const M = new THREE.Matrix4(), V = new THREE.Vector3(), Q = new THREE.Quaternion(), Sc = new THREE.Vector3();
  let n = 0;
  const f = (c, T, t0, cnt = 60, { up = 9, out = 4, g = 20, seed = 1, floor = 0, s = 1 } = {}) => {
    const k = T - t0; if (k < 0 || k > 1.6) return;
    const R = rng(seed);
    for (let i = 0; i < cnt && n < cap; i++) {
      const a = R() * 6.283, o = out * (0.3 + R() * 0.7), u = up * (0.5 + R() * 0.6);
      const y = c[1] + u * k - 0.5 * g * k * k; if (y < floor) continue;
      const sc = s * (0.6 + R() * 0.8);
      M.compose(V.set(c[0] + Math.cos(a) * o * k, y, c[2] + Math.sin(a) * o * k), Q, Sc.set(sc, sc, sc)); m.setMatrixAt(n++, M);
    }
    m.count = n; m.instanceMatrix.needsUpdate = true;
  };
  f.clear = () => { n = 0; m.count = 0; m.instanceMatrix.needsUpdate = true; };
  return f;
}
// puffs (steam, smoke): a pool of sprites
function puffs(scene, cap = 40) {
  const pool = [];
  for (let i = 0; i < cap; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT(), transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; scene.add(s); pool.push(s); }
  let n = 0;
  const f = (p, T, t0, { cnt = 6, dur = 1.8, rise = 3.5, size = 1.6, spread = 0.8, color = 0xffffff, op = 0.85, seed = 1, every = 0.0, until = null } = {}) => {
    const R = rng(seed);
    const waves = every > 0 ? Math.max(1, Math.floor(((until ?? T) - t0) / every) + 1) : 1;
    for (let wv = 0; wv < waves; wv++) {
      const tw = t0 + wv * every;
      for (let i = 0; i < cnt && n < cap; i++) {
        const delay = R() * 0.25, k = (T - tw - delay) / dur, ox = (R() - 0.5) * spread * 2, oz = (R() - 0.5) * spread * 2, sz = size * (0.7 + R() * 0.6);
        if (k < 0 || k > 1) continue;
        const s = pool[n++]; s.visible = true; s.material.color.setHex(color);
        s.position.set(p[0] + ox * (1 + k), p[1] + rise * (1 - (1 - k) * (1 - k)), p[2] + oz * (1 + k));
        const sc = sz * (0.5 + k * 1.1); s.scale.set(sc, sc, 1); s.material.opacity = op * Math.min(1, k * 6) * (1 - k); s.material.rotation = R() * 3 + k;
      }
    }
  };
  f.clear = () => { for (let i = 0; i < n; i++) pool[i].visible = false; n = 0; };
  return f;
}
// confetti: little paper rectangles bursting out of points and fluttering down
function confetti(scene, cap = 900) {
  const m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.34, 0.03, 0.22), new THREE.MeshStandardMaterial({ roughness: 0.6, emissive: 0x222222 }), cap);
  const cols = [0xff5c8a, 0xffd34d, 0x3ecf8e, 0x2f8fd6, 0xb68cf0, 0xff8a3d, 0xffffff].map((c) => new THREE.Color(c));
  for (let i = 0; i < cap; i++) m.setColorAt(i, cols[i % cols.length]);
  m.frustumCulled = false; m.count = 0; scene.add(m);
  const M = new THREE.Matrix4(), V = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), Sc = new THREE.Vector3(1, 1, 1);
  let n = 0;
  const f = (c, T, t0, cnt = 120, { up = 12, out = 6, seed = 1, floor = 0.05 } = {}) => {
    const k = T - t0; if (k < 0) return;
    const R = rng(seed);
    for (let i = 0; i < cnt && n < cap; i++) {
      const a = R() * 6.283, o = out * (0.3 + R() * 0.7), u = up * (0.6 + R() * 0.6), ph = R() * 6.28;
      const tUp = u / 14, kk = Math.min(k, tUp);   // rise, then drift down slowly
      let y = c[1] + u * kk - 7 * kk * kk; if (k > tUp) y -= (k - tUp) * (1.6 + R() * 0.8);
      const x = c[0] + Math.cos(a) * o * Math.min(k, 1.2) + Math.sin(k * 3 + ph) * 0.4, z = c[2] + Math.sin(a) * o * Math.min(k, 1.2) + Math.cos(k * 2.6 + ph) * 0.4;
      E.set(k * 7 + ph, k * 3 + ph, k * 5); Q.setFromEuler(E);
      M.compose(V.set(x, Math.max(floor, y), z), Q, Sc); m.setMatrixAt(n, M); m.setColorAt(n, cols[(i + seed) % cols.length]); n++;
    }
    m.count = n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  };
  f.clear = () => { n = 0; m.count = 0; };
  return f;
}
// pants on fire: flame sprites on both legs and round the waist, rising embers; burnt hems afterwards
function fireRig(c, seed) {
  const R = rng(seed);
  const mk = (tex, color = 0xffffff, blend = THREE.NormalBlending) => new THREE.SpriteMaterial({ map: tex, color, transparent: true, depthWrite: false, blending: blend, opacity: 1 });
  const mats = { outer: mk(flameTex(false)), inner: mk(flameTex(true)), ember: mk(flameTex(true), 0xffc060, THREE.AdditiveBlending) };
  const parts = [];
  const add = (parent, kind, x, y, z, w, h) => { const s = new THREE.Sprite(mats[kind]); s.center.set(0.5, 0.06); s.visible = false; parent.add(s); parts.push({ s, kind, x, y, z, w, h, ph: R() * 6.28, f: 9 + R() * 8 }); };
  for (const hip of [c.hipL, c.hipR]) {
    for (const [x, z] of [[0, 0.62], [-0.5, 0.2], [0.5, 0.2], [0, -0.6], [-0.4, -0.35], [0.4, -0.35]]) add(hip, 'outer', x, -1.75 + R() * 0.5, z, 1.1 + R() * 0.3, 1.9 + R() * 0.6);
    for (const [x, z] of [[0, 0.66], [-0.3, -0.5], [0.35, 0.3]]) add(hip, 'inner', x, -1.6 + R() * 0.4, z, 0.8, 1.3);
  }
  for (const [x, z] of [[-0.6, 0.6], [0.6, 0.6], [0, 0.7], [-0.7, -0.4], [0.7, -0.4]]) add(c.body, 'outer', x, 1.3, z, 1.1, 1.5);
  for (let i = 0; i < 8; i++) { const s = new THREE.Sprite(mats.ember); s.center.set(0.5, 0.5); s.visible = false; c.body.add(s); parts.push({ s, kind: 'ember', x: (R() - 0.5) * 1.8, y: 0.6, z: (R() - 0.5) * 1.4, w: 0.22, h: 0.3, ph: R(), f: 1.2 + R() * 0.8 }); }
  // the burnt hems: a scorched band round the bottom of each leg, and on the seat
  const sm = new THREE.MeshStandardMaterial({ map: scorchTex(), transparent: true, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const sc = [];
  for (const hip of [c.hipL, c.hipR]) for (const [ry, x, z] of [[0, 0, 0.5], [Math.PI, 0, -0.5], [Math.PI / 2, 0.5, 0], [-Math.PI / 2, -0.5, 0]]) {
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 1.3), sm); pl.position.set(x, -1.05, z); pl.rotation.y = ry; pl.visible = false; hip.add(pl); sc.push(pl);
  }
  return { parts, mats, sc };
}

// ---------- props ----------
function fireTruck(p) {
  // faces +x; 16 long, 5.4 wide; returns the group and its flashing lights
  const g = new THREE.Group(); p.add(g);
  const red = mat(0xd9262b, { roughness: 0.32, metalness: 0.15 }), white = mat(0xf4f4f4, { roughness: 0.4 }), dark = mat(0x1e1e22, { roughness: 0.8 });
  const chrome = mat(0xd8dde4, { metalness: 0.75, roughness: 0.22 }), glass = mat(0x22313f, { roughness: 0.08, metalness: 0.4 });
  box(g, 10.6, 4.4, 5.2, 0, -2.4, 3.3, 0, { r: 0.22, material: red });
  box(g, 4.6, 5.0, 5.2, 0, 5.3, 3.6, 0, { r: 0.35, material: red });
  box(g, 0.14, 1.9, 4.4, 0, 7.62, 4.9, 0, { r: 0.05, material: glass });
  for (const s of [-1, 1]) box(g, 3.0, 1.7, 0.1, 0, 5.4, 4.9, s * 2.62, { r: 0.04, material: glass });
  box(g, 15.4, 0.55, 5.32, 0, 0.6, 2.2, 0, { r: 0.05, material: white });
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) box(g, 2.6, 2.6, 0.08, 0, -6.2 + k * 3.1, 3.6, s * 2.64, { r: 0.04, material: chrome });
  box(g, 0.6, 0.8, 5.5, 0, 7.85, 1.3, 0, { r: 0.1, material: chrome });
  box(g, 0.1, 1.5, 2.8, 0, 7.72, 2.5, 0, { r: 0.04, material: chrome });
  for (const s of [-1, 1]) { const hl = box(g, 0.12, 0.6, 0.8, 0xffffff, 7.75, 2.5, s * 2.0, { r: 0.05 }); hl.material = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff6d0, emissiveIntensity: 1.2 }); }
  for (const x of [-5.6, -2.8, 5.0]) for (const s of [-1, 1]) {
    const w = new THREE.Mesh(geo('ftwheel', () => new THREE.CylinderGeometry(1.1, 1.1, 0.9, 22)), dark); w.rotation.x = Math.PI / 2; w.position.set(x, 1.1, s * 2.45); w.castShadow = true; g.add(w);
    const hcap = new THREE.Mesh(geo('fthub', () => new THREE.CylinderGeometry(0.5, 0.5, 0.95, 16)), chrome); hcap.rotation.x = Math.PI / 2; hcap.position.copy(w.position); g.add(hcap);
  }
  // the ladder on top
  for (const s of [-1, 1]) box(g, 11.4, 0.26, 0.26, 0, -1.8, 5.8, s * 1.1, { r: 0.05, material: chrome });
  for (let k = 0; k < 12; k++) box(g, 0.18, 0.18, 2.2, 0, -7 + k * 0.95, 5.8, 0, { r: 0.04, material: chrome });
  // the hose reel at the back
  const reel = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 1.6, 20), mat(0xf2c230, { roughness: 0.5 })); reel.rotation.x = Math.PI / 2; reel.position.set(-7.6, 3.4, 0); g.add(reel);
  // the light bar on the cab
  const lr = new THREE.MeshStandardMaterial({ color: 0xff2a2a, emissive: 0xff1010, emissiveIntensity: 0.3, roughness: 0.3 });
  const lb = new THREE.MeshStandardMaterial({ color: 0x3a7aff, emissive: 0x1050ff, emissiveIntensity: 0.3, roughness: 0.3 });
  box(g, 0.9, 0.5, 1.7, 0, 5.4, 6.35, -0.9, { r: 0.12, material: lr }); box(g, 0.9, 0.5, 1.7, 0, 5.4, 6.35, 0.9, { r: 0.12, material: lb });
  // FIRE DEPT on both sides
  const t = K.signTex(['FIRE DEPT'], { w: 512, h: 128, bg: 'rgba(0,0,0,0)', fg: '#ffffff', stroke: '#9a1010' });
  for (const s of [-1, 1]) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.6), new THREE.MeshStandardMaterial({ map: t, transparent: true })); pl.position.set(-2.4, 3.6, s * 2.68); pl.rotation.y = s > 0 ? 0 : Math.PI; g.add(pl); }
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  const flash = (T, on = true) => { const a = on ? (Math.sin(T * 14) > 0 ? 1 : 0) : 0; lr.emissiveIntensity = on ? 0.4 + 3.2 * a : 0.3; lb.emissiveIntensity = on ? 0.4 + 3.2 * (1 - a) : 0.3; };
  return { g, flash, nozzle: [-8.4, 3.4, 0] };
}
function fireStation(p, x, z) {
  // front faces -z (towards the street) at z; 26 wide, 16 high, 18 deep; two bays (the one at x + 5.6 is open)
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = Math.PI; p.add(g);
  const W = 26, H = 16, D = 18;
  const brick = new THREE.MeshStandardMaterial({ color: 0xe06a5a, map: K.brickTex(), roughness: 0.85 });
  const inside = mat(0x3a3a40, { roughness: 0.95 });
  const add = (w, h, d, x, y, z, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; g.add(b); return b; };
  add(W, H, 0.8, 0, H / 2, -D, brick);                                  // back
  for (const s of [-1, 1]) add(0.8, H, D, s * (W / 2 - 0.4), H / 2, -D / 2, brick);
  add(W, 0.8, D, 0, H, -D / 2, brick);                                  // roof slab
  box(g, W + 0.8, 0.9, D + 0.8, 0xffffff, 0, H + 0.4, -D / 2, { r: 0.05 });
  add(W - 1.6, 0.4, D, 0, 0.2, -D / 2, mat(0x9a9aa0, { roughness: 0.9 }));
  add(W - 1.6, 9.6, 0.4, 0, 4.8, -D + 0.9, inside);                       // the dark inside, behind the bays
  add(0.5, 9.6, D - 1.4, 0, 4.8, -D / 2 - 0.3, inside);
  // the front: pillars and the lintel
  for (const px of [-W / 2 + 0.9, 0, W / 2 - 0.9]) add(px === 0 ? 1.8 : 1.8, 10, 1.2, px, 5, -0.4, brick);
  add(W, H - 10, 1.2, 0, 10 + (H - 10) / 2, -0.4, brick);
  K.signBoard(g, ['FIRE STATION'], 0, 12.9, 0.3, 19, 2.8, { bg: '#ffffff', fg: '#d9262b', border: '#d9262b' });
  // the closed door on the left bay (local -x = the street's +x... seen from the street it is on the right)
  const door = box(g, 10.6, 9.6, 0.3, 0xd9262b, -6.35, 4.8, -0.3, { r: 0.04 });
  for (let k = 0; k < 6; k++) box(g, 10.4, 0.1, 0.1, 0xa81c20, -6.35, 1 + k * 1.55, -0.12, { r: 0.02 });
  for (let k = 0; k < 4; k++) box(g, 1.6, 1.0, 0.12, 0x22313f, -10.2 + k * 2.6, 7.6, -0.1, { r: 0.04, matOpts: { roughness: 0.1 } });
  void door;
  // a drying tower beside it
  add(5, 26, 5, W / 2 + 2.6, 13, -D + 3, brick); box(g, 5.8, 1.2, 5.8, 0xffffff, W / 2 + 2.6, 26.4, -D + 3, { r: 0.06 });
  // the concrete apron
  const ap = new THREE.Mesh(new THREE.PlaneGeometry(W, 10), mat(0xc8c8cc, { roughness: 0.95 })); ap.rotation.x = -Math.PI / 2; ap.position.set(0, 0.03, 5); ap.receiveShadow = true; g.add(ap);
  return g;
}
function fountain(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const stone = mat(0xe8e2d4, { roughness: 0.75 }), water = new THREE.MeshStandardMaterial({ color: 0x5cc4f0, roughness: 0.06, metalness: 0.1, emissive: 0x0a4a6a, emissiveIntensity: 0.35, transparent: true, opacity: 0.9 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(FOUNT_R + 0.2, FOUNT_R + 0.4, 1.2, 48), stone); base.position.y = 0.6; base.receiveShadow = base.castShadow = true; g.add(base);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(FOUNT_R, 0.42, 10, 56), stone); rim.rotation.x = Math.PI / 2; rim.position.y = 1.32; rim.castShadow = true; g.add(rim);
  const w = new THREE.Mesh(new THREE.CircleGeometry(FOUNT_R - 0.2, 48), water); w.rotation.x = -Math.PI / 2; w.position.y = FOUNT_Y; g.add(w);
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 1.0, 3.4, 20), stone); ped.position.y = 2.6; ped.castShadow = true; g.add(ped);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 1.1, 0.9, 32), stone); bowl.position.y = 4.4; bowl.castShadow = true; g.add(bowl);
  const bw = new THREE.Mesh(new THREE.CircleGeometry(2.35, 32), water); bw.rotation.x = -Math.PI / 2; bw.position.y = 4.86; g.add(bw);
  const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 1.2, 12), stone); sp.position.y = 5.4; g.add(sp);
  return g;
}
function kiddiePool(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  for (const [y, c] of [[0.5, 0x2f8fd6], [1.25, 0xffffff]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(2.7, 0.45, 12, 36), mat(c, { roughness: 0.3 })); t.rotation.x = Math.PI / 2; t.position.y = y; t.castShadow = true; g.add(t); }
  const w = new THREE.Mesh(new THREE.CircleGeometry(2.7, 36), new THREE.MeshStandardMaterial({ color: 0x6fd0f5, roughness: 0.06, emissive: 0x0a4a6a, emissiveIntensity: 0.3 })); w.rotation.x = -Math.PI / 2; w.position.y = 1.05; g.add(w);
  // a yellow rubber duck
  const duck = new THREE.Group(); duck.position.set(1.2, 1.15, -0.6); g.add(duck);
  const yb = mat(0xffd34d, { roughness: 0.35 });
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), yb); b.scale.set(1.2, 0.8, 1); duck.add(b);
  const hd = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), yb); hd.position.set(0.3, 0.38, 0); duck.add(hd);
  const bk = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.24, 8), mat(0xff8a3d)); bk.rotation.z = -Math.PI / 2; bk.position.set(0.6, 0.36, 0); duck.add(bk);
  return g;
}
// a pink birthday cake (bottom radius 3.2, about 6.6 tall with candles); lit candles when told
function bdayCake(p, s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s); p.add(g);
  const pink = mat(0xffb6d0, { roughness: 0.5 }), cream = mat(0xfffaf2, { roughness: 0.45 }), plate = mat(0xf4f4f4, { roughness: 0.2, metalness: 0.3 });
  const pl = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 3.6, 0.3, 40), plate); pl.position.y = 0.15; g.add(pl);
  let y = 0.3;
  const band = new THREE.MeshStandardMaterial({ map: cakeBandTex(), roughness: 0.5 });
  [[3.2, 2.0], [2.4, 1.7], [1.6, 1.4]].forEach(([r, h], i) => {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 40), i === 0 ? [band, cream, cream] : pink); t.position.y = y + h / 2; g.add(t);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.2, 8, 40), cream); rim.rotation.x = Math.PI / 2; rim.position.y = y + h; g.add(rim);
    for (let k = 0; k < 16 - i * 4; k++) { const a = k / (16 - i * 4) * 6.283; const d = new THREE.Mesh(geo('bdrip', () => new THREE.SphereGeometry(0.22, 8, 6)), cream); d.position.set(Math.cos(a) * r, y + h - 0.25, Math.sin(a) * r); d.scale.y = 1.6; g.add(d); }
    y += h;
  });
  const flames = [];
  for (let k = 0; k < 7; k++) {
    const a = k / 7 * 6.283, cx = Math.cos(a) * 1.0, cz = Math.sin(a) * 1.0;
    const c = new THREE.Mesh(geo('candle', () => new THREE.CylinderGeometry(0.1, 0.1, 0.9, 8)), mat([0x58c4f0, 0xffd34d, 0x3ecf8e, 0xff5c8a][k % 4], { roughness: 0.4 })); c.position.set(cx, y + 0.45, cz); g.add(c);
    const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex(true), color: 0xffd070, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); f.center.set(0.5, 0.1); f.scale.set(0.35, 0.6, 1); f.position.set(cx, y + 0.9, cz); f.visible = false; g.add(f); flames.push(f);
  }
  const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.4, 14, 10), mat(0xd0102a, { roughness: 0.2 })); cherry.position.y = y + 0.3; g.add(cherry);
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  g.userData.top = y * s;
  g.userData.light = (T, on) => { for (const [i, f] of flames.entries()) { f.visible = on; const k = 0.85 + 0.2 * Math.sin(T * 17 + i * 2.1); f.scale.set(0.35 * k, 0.62 * (2 - k), 1); } };
  return g;
}
function stringLights(p, a, b, n = 18, sag = 1.4) {
  const bulbs = [];
  const cols = [0xffe08a, 0xffb0c8, 0xa8e0ff, 0xffd08a, 0xc8ffb0];
  const wire = []; for (let k = 0; k <= 24; k++) { const u = k / 24; wire.push(new THREE.Vector3(lerp(a[0], b[0], u), lerp(a[1], b[1], u) - Math.sin(u * Math.PI) * sag, lerp(a[2], b[2], u))); }
  const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wire), 40, 0.04, 4), mat(0x2a2a2a)); p.add(tube);
  for (let k = 1; k < n; k++) {
    const u = k / n, m = new THREE.MeshStandardMaterial({ color: cols[k % cols.length], emissive: cols[k % cols.length], emissiveIntensity: 0.2, roughness: 0.3 });
    const s = new THREE.Mesh(geo('bulb', () => new THREE.SphereGeometry(0.2, 10, 8)), m);
    s.position.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u) - Math.sin(u * Math.PI) * sag - 0.25, lerp(a[2], b[2], u)); p.add(s); bulbs.push(m);
  }
  return bulbs;
}
function balloonBunch(p, x, y, z, n = 5, seed = 1, s = 1) {
  const R = rng(seed), g = new THREE.Group(); g.position.set(x, y, z); p.add(g);
  const cols = [0xff5c8a, 0xffd34d, 0x3ecf8e, 0x2f8fd6, 0xb68cf0, 0xff8a3d];
  for (let k = 0; k < n; k++) K.balloon(g, (R() - 0.5) * 1.8 * s, 3.6 * s + R() * 1.2 * s, (R() - 0.5) * 1.4 * s, cols[(k + seed) % cols.length], 0.7 * s);
  return g;
}

// ---------- the cast ----------
const V0 = new THREE.Vector3();
function cast(scene, S, town = true) {
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.me = mk('me', ME); S.ben = mk('ben', BEN); S.mom = mk('mom', MOM); S.dad = mk('dad', DAD);
  S.baker = mk('baker', BAKER); S.mayor = mk('mayor', MAYOR); S.chief = mk('chief', CHIEF);
  if (town) { S.kid = mk('kid', KID); S.ff1 = mk('ff1', FF); S.ff2 = mk('ff2', { ...FF, skin: 0xf0c8a0, hair: 0x8a5a2b, mustache: 0x8a5a2b }); S.nb1 = mk('nb1', NB1); S.nb2 = mk('nb2', NB2);
    S.q1 = mk('q1', Q1); S.q2 = mk('q2', Q2); }
  // reflective stripes on the firefighters' coats and pants, and a gold badge on the helmets
  for (const c of [S.chief, S.ff1, S.ff2].filter(Boolean)) {
    const ref = mat(0xe8eef2, { roughness: 0.3, emissive: 0x9aa0a6, emissiveIntensity: 0.35 });
    box(c.torso, 2.12, 0.18, 1.12, 0, 0, 0.55, 0, { r: 0.02, material: ref });
    for (const hip of [c.hipL, c.hipR]) box(hip, 1.04, 0.16, 1.04, 0, 0, -1.25, 0, { r: 0.02, material: ref });
    box(c.head, 0.5, 0.55, 0.12, 0xf2c14e, 0, 1.62, 0.78, { r: 0.05, matOpts: { metalness: 0.6, roughness: 0.3 } });
  }
  // crumbs on the cookie kid's face
  if (S.kid) for (const [x, y] of [[-0.3, 0.42], [0.25, 0.36], [0.05, 0.3], [0.38, 0.5]]) box(S.kid.head, 0.1, 0.1, 0.06, 0x8a5a2b, x, y, 0.64, { r: 0.02 });
  // Ben's crayon (R hand) and his card (both hands)
  S.crayon = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.8, 8), mat(0x3cae3c)); S.crayon.visible = false; S.ben.shR.add(S.crayon); S.crayon.position.set(0, -2.0, 0.25); S.crayon.rotation.x = Math.PI / 2;
  S.card = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.5, 0.05), [mat(0xffffff), mat(0xffffff), mat(0xffffff), mat(0xffffff), new THREE.MeshStandardMaterial({ map: cardTex(), roughness: 0.7 }), mat(0xff9cc0)]);
  S.card.visible = false; S.card.scale.setScalar(0.8); scene.add(S.card);
  // a balloon bunch to carry (its strings meet at the group's origin), the baker's cake, a hose nozzle (FF1's R hand)
  S.bunch = balloonBunch(scene, 0, 0, 0, 6, 7, 0.8); S.bunch.visible = false;
  S.cake2 = bdayCake(scene, 0.34); S.cake2.visible = false;
  if (S.ff1) { S.nozzle = new THREE.Group(); S.ff1.shR.add(S.nozzle); S.nozzle.position.set(0, -2.05, 0.2); S.nozzle.visible = false;
    const nz = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 1.3, 12), mat(0x9a9aa0, { metalness: 0.6, roughness: 0.3 })); nz.rotation.x = Math.PI / 2; nz.position.z = 0.5; S.nozzle.add(nz);
    const hose = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 2.6, 10), mat(0xd9262b, { roughness: 0.6 })); hose.position.set(0, -1.2, -0.2); hose.rotation.x = 0.25; S.nozzle.add(hose); }
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  S.hand = (c, side = 'R', off = 2.05) => { c.root.updateMatrixWorld(true); const v = (side === 'R' ? c.shR : c.shL).localToWorld(V0.set(0, -off, 0)); return [v.x, v.y, v.z]; };
  S.headTop = (c) => { c.root.updateMatrixWorld(true); const v = c.head.localToWorld(V0.set(0, 1.6, 0)); return [v.x, v.y, v.z]; };
  S.hips = (c) => { c.root.updateMatrixWorld(true); const v = c.body.localToWorld(V0.set(0, 1.2, 0)); return [v.x, v.y, v.z]; };
  // fire: S.fire(c, T, t0, t1) lights c's pants at t0 (a big FWOOSH), puts them out at t1 (smoke), and leaves them scorched
  let seed = 11;
  S.fireLights = [0, 1, 2].map(() => { const l = new THREE.PointLight(0xff8a30, 0, 14, 1.6); scene.add(l); return l; });
  let lightN = 0;
  S.fire = (c, T, t0, t1 = 1e9, { k = 1, smoke = true } = {}) => {
    const r = (c._fire ??= fireRig(c, seed++));
    const a = T - t0;
    let s = 0;
    if (a >= 0) s = T < t1 ? (a < 0.12 ? (a / 0.12) * 1.55 : a < 0.4 ? lerp(1.55, 1, (a - 0.12) / 0.28) : 1) : Math.max(0, 1 - (T - t1) / 0.25);
    s *= k;
    for (const q of r.parts) {
      if (q.kind === 'ember') {
        const u = (T * q.f + q.ph) % 1;
        q.s.visible = s > 0.05; q.s.position.set(q.x + Math.sin(T * 3 + q.ph * 9) * 0.3, q.y + u * 4.2, q.z); q.s.scale.set(q.w * s, q.h * s, 1);
        q.s.material.opacity = 1;
        continue;
      }
      q.s.visible = s > 0.01;
      if (!q.s.visible) continue;
      const fl = 0.82 + 0.26 * Math.sin(T * q.f + q.ph) + 0.12 * Math.sin(T * q.f * 2.3 + q.ph * 3);
      q.s.scale.set(q.w * s * (0.92 + 0.1 * Math.sin(T * 13 + q.ph)), q.h * s * fl, 1);
      q.s.position.set(q.x + Math.sin(T * 7 + q.ph) * 0.06, q.y, q.z);
    }
    for (const m of r.sc) m.visible = T > t1 + 0.1 || (S.scorched && S.scorched.has(c));
    if (s > 0.01 && lightN < S.fireLights.length) { const l = S.fireLights[lightN++]; const h = S.hips(c); l.position.set(h[0], h[1] + 0.4, h[2]); l.intensity = 7 * s * (0.85 + 0.2 * Math.sin(T * 23)); }
    if (smoke && T > t1 && T < t1 + 2.2) { const h = S.hips(c); S.smoke(h, T, t1, { cnt: 7, dur: 1.6, rise: 4, size: 1.4, spread: 0.6, color: 0x9a9aa0, op: 0.75, seed: seed }); }
    return s;
  };
  S.scorched = new Set();
  S.scorch = (c, on = true) => { const r = (c._fire ??= fireRig(c, seed++)); for (const m of r.sc) m.visible = on; };
  S.hideFire = () => { for (const c of Object.values(S.chars)) if (c._fire) { for (const q of c._fire.parts) q.s.visible = false; for (const m of c._fire.sc) m.visible = false; } lightN = 0; for (const l of S.fireLights) l.intensity = 0; };
  S.hideCast = () => {
    for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.scale.setScalar(c.o.scale ?? 1); }
    S.crayon.visible = false; S.card.visible = false; S.bunch.visible = false; S.cake2.visible = false; if (S.nozzle) S.nozzle.visible = false;
    S.hideFire();
  };
}

// ---------- the town ----------
function street(p, S) {
  K.roadX(p, -400, 400, 0, { w: 14, walk: 5 });
  // our house: blue, with a porch, a garage on the right, hedges along the front
  S.house = K.cottage(p, { x: MY_H[0], z: MY_H[1], siding: 0xa8d8f0, roof: 0x3a5a8a, door: 0xffd34d, shutter: 0xffffff, seed: 3, porch: true, fence: false });
  { const [gx, gz] = GARAGE, W = 10, H = 9.5, D = 12;
    const wall = mat(0xa8d8f0, { roughness: 0.85, map: K.sidingTex() }), dark = mat(0x2e2e34, { roughness: 0.95 });
    const add = (w, h, d, x, y, z, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; p.add(b); return b; };
    for (const s of [-1, 1]) add(0.6, H, D, gx + s * (W / 2 - 0.3), H / 2, gz - D / 2, wall);
    add(W, H, 0.6, gx, H / 2, gz - D + 0.3, dark);
    add(W + 0.8, 0.8, D + 0.8, gx, H + 0.2, gz - D / 2, mat(0x3a5a8a, { roughness: 0.7 }));
    add(W, 1.6, 0.6, gx, H - 0.8, gz - 0.3, wall);
    add(W - 1.2, 0.2, D - 1, gx, 0.1, gz - D / 2, mat(0x8a8a90, { roughness: 0.9 }));
    // the rolled-up door
    add(W - 1.0, 0.8, 0.9, gx, H - 2.0, gz - 0.9, mat(0xffffff, { roughness: 0.5 }));
    S.garageLight = new THREE.PointLight(0xfff0d0, 0, 16, 1.6); S.garageLight.position.set(gx, H - 2.4, gz - 5); p.add(S.garageLight);
    const dl = gz + 11.8; const drive = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.6, dl), mat(0xb8b8bc, { roughness: 0.95 })); drive.rotation.x = -Math.PI / 2; drive.position.set(gx, 0.03, gz - dl / 2 + 0.0); drive.receiveShadow = true; p.add(drive);
    // shelves, a bike and boxes inside
    K.shelf(p, gx - 3.6, 3.2, gz - 10.6, 3.2, 5, 4); K.shelf(p, gx + 3.4, 4.6, gz - 10.6, 3.2, 5, 6);
    box(p, 1.8, 1.4, 1.6, 0xc8a070, gx + 3.6, 0.7, gz - 9.4, { r: 0.06 }); box(p, 1.4, 1.1, 1.3, 0xc8a070, gx + 3.4, 2.0, gz - 9.3, { r: 0.06 });
  }
  S.cakeG = bdayCake(p, 1.1); S.cakeG.position.set(GARAGE[0], 0.2, GARAGE[1] - 7.2);
  K.mailbox(p, 3.4, -11.6, 0, 0xe0453a);
  for (const x of [4.3, 6.3, 8.3, 10.0]) for (const sx of [-1, 1]) K.bush(p, sx * x, HEDGE_Z, 1.3, 0x3f9e3c);   // a gap for the path (|x| < 1.7)
  S.pool = kiddiePool(p, POOLK[0], POOLK[1]);
  // the neighbours
  K.cottage(p, { x: -36, z: -22, siding: 0xffc8d8, roof: 0xb5473a, door: 0x8e44ad, shutter: 0xffffff, seed: 8, porch: true });
  K.cottage(p, { x: 44, z: -22, siding: 0xfff1c4, roof: 0xb5473a, door: 0x3ecf8e, shutter: 0x8e44ad, seed: 13 });
  K.cottage(p, { x: -70, z: -22, siding: 0xe8d8f8, roof: 0x6a4a9a, door: 0xffd34d, shutter: 0xffffff, seed: 21 });
  K.cottage(p, { x: 78, z: -22, siding: 0xc8e8f8, roof: 0x3a5a8a, door: 0xe0453a, shutter: 0xffffff, seed: 24 });
  for (const [x, sd, rf, dr, s2] of [[-20, 0xfff1c4, 0xb5473a, 0x2f8fd6, 22], [-56, 0xffe0c8, 0x7c3e2e, 0x3ecf8e, 23], [122, 0xe8d8f8, 0x6a4a9a, 0xffd34d, 25]])
    K.cottage(p, { x, z: 22, ry: Math.PI, siding: sd, roof: rf, door: dr, shutter: 0xffffff, seed: s2 });
  // the plaza: paving, the fountain, benches; the bakery and the fire station along its back
  { const pv = new THREE.Mesh(new THREE.PlaneGeometry(76, 28), new THREE.MeshStandardMaterial({ map: K.tileTex(9), roughness: 0.85, color: 0xf4ead8 })); pv.rotation.x = -Math.PI / 2; pv.position.set(PLAZA[0] + 6, 0.025, 26); pv.receiveShadow = true; p.add(pv); }
  fountain(p, FOUNT[0], FOUNT[1]);
  for (const [x, z, ry] of [[40, 22, Math.PI / 2], [64, 22, -Math.PI / 2], [52, 33.5, Math.PI]]) K.bench(p, x, z, ry);
  K.shop(p, { x: BAKERY[0], z: BAKERY[1], ry: Math.PI, W: 18, H: 15, D: 14, wall: 0xffe4ec, trim: 0xffffff, awning: [0xff8fb0, 0xffffff], sign: 'BAKERY', signBg: '#ff6f9a', signFg: '#ffffff' });
  S.station = fireStation(p, STATION[0], STATION[1]);
  S.truck = fireTruck(p);
  // flowers and trees round the plaza
  for (const [x, z] of [[30, 13.4], [42, 13.4], [62, 13.4], [72, 13.4]]) K.flowerBed(p, x, z, 6, 1.6);
  // trees, lamps, the odd car
  for (const [x, s, k] of [[-50, 1.1, 1], [-22, 1.0, 2], [26, 1.0, 3], [60, 1.1, 1], [96, 1.0, 2], [-90, 1.2, 4]]) K.leafyTree(p, x, -13.2, s, k);
  for (const [x, s] of [[-78, 1.0], [-38, 1.1], [-4, 1.0], [104, 1.0], [140, 1.1]]) K.leafyTree(p, x, 13.0, s, 4);
  for (const x of [-96, -64, -26, 26, 60, 92, 126]) K.lampPost(p, x, -8.8);
  for (const x of [-90, -50, -10, 34, 70, 108, 150]) K.lampPost(p, x, 8.8);
  K.car(p, -36, -4.2, Math.PI / 2, 0x3ecf8e); K.car(p, 130, 4.0, -Math.PI / 2, 0xffd34d); K.car(p, -14, 4.2, -Math.PI / 2, 0xb68cf0);
  K.hydrant(p, 36, 9.6);
  // the party (night): string lights from the porch to two poles, a banner, balloons, the cake on a table, lights
  const party = (S.party = new THREE.Group()); p.add(party);
  const PZ = HEDGE_Z - 1.0, HZ = MY_H[1] + 5.4;   // the two poles by the hedge, the porch roof's front edge
  for (const x of [-10.4, 10.4]) box(party, 0.3, 8.6, 0.3, 0xffffff, x, 4.3, PZ, { r: 0.05 });
  S.bulbs = [];
  for (const [a, b] of [[[-10.4, 8.4, PZ], [-6, 8.9, HZ]], [[10.4, 8.4, PZ], [6, 8.9, HZ]], [[-10.4, 8.4, PZ], [10.4, 8.4, PZ]], [[-6, 8.9, HZ], [6, 8.9, HZ]], [[-10.4, 8.4, PZ], [6, 8.9, HZ]], [[10.4, 8.4, PZ], [-6, 8.9, HZ]]])
    S.bulbs.push(...stringLights(party, a, b, 16, 1.1));
  K.signBoard(party, ['HAPPY BIRTHDAY MOM!'], 0, 11.0, MY_H[1] + 0.45, 14, 2.2, { bg: '#ff6f9a', fg: '#ffffff', border: '#ffffff' });
  for (const [x, z, n, sd] of [[-10.4, PZ, 5, 2], [10.4, PZ, 5, 3], [-5.6, MY_H[1] + 4.9, 4, 4], [5.6, MY_H[1] + 4.9, 4, 5]]) balloonBunch(party, x, 4.6, z, n, sd, 1.0);
  S.nightLights = [[-5, 8, -16], [5, 8, -16], [0, 9, -22], [12, 8, -17]].map(([x, y, z]) => { const l = new THREE.PointLight(0xffd8a0, 0, 26, 1.5); l.position.set(x, y, z); p.add(l); return l; });
}
export function makeTown() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { shadow: 60 }));
  S.clouds = scene.children.filter((o) => o.isSprite);   // the sky's clouds: dimmed at night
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
  S.jet1 = jets(scene); S.jet2 = jets(scene); S.jet3 = jets(scene, 300, 0xdff4ff, 0.11);
  S.splash = splashes(scene);
  S.steam = puffs(scene, 40); S.smoke = puffs(scene, 60);
  S.confetti = confetti(scene);
  S.fol = new Crowd(scene, Array.from({ length: 120 }, () => ({ x: 0, z: 0 })), { seed: 9, faces: ['happy', 'smile', 'laugh', 'starry', 'sweet', 'neutral', 'shock', 'nervous', 'grin'] });
  S.crowds = [S.fol];
  S.burst = K.sparkle(scene); S.burst2 = K.sparkle(scene, 0xffb060);
  S.place = (cw, T, n, fn, { mode = 'idle', face = null, look = null, offset = 0, faceMix = null, scale = 1 } = {}) => {
    for (const p of cw.people) if (p.i >= offset && p.i < offset + n) { p.s0 ??= p.s; p.s = p.s0 * scale; const q = fn(p); p.x = q[0]; p.z = q[1]; p.ry = q[2] ?? p.ry; p.y = q[3] ?? 0; }
    cw.update(T, { mode, face, look, faceMix, keep: (p) => p.i >= offset && p.i < offset + n });
  };
  const PAL = [
    { sun: 0xfff0d6, si: 3.0, hemi: 0xdcefff, hi: 1.25, top: 0x2f86e0, bot: 0xcfe8ff, fog: 0xcfe6fb },
    { sun: 0xff9a5a, si: 2.6, hemi: 0xffc8a8, hi: 1.0, top: 0x5a5ad0, bot: 0xffa070, fog: 0xf2b090 },
    { sun: 0x8aa8ff, si: 0.55, hemi: 0x5a6aa8, hi: 0.55, top: 0x0c1438, bot: 0x2a3a78, fog: 0x1c2650 },
  ];
  const cA = new THREE.Color(), cB = new THREE.Color();
  const mix = (a, b, k) => cA.setHex(a).lerp(cB.setHex(b), k).getHex();
  S.mood = 0;
  // 0 day, 1 sunset, 2 night (the party lights come on)
  S.setMood = (k) => {
    k = clamp(k, 0, 2); S.mood = k; const i = k < 1 ? 0 : 1, f = k - i, A = PAL[i], B = PAL[i + 1];
    S.sun.color.setHex(mix(A.sun, B.sun, f)); S.sun.intensity = lerp(A.si, B.si, f);
    S.hemi.color.setHex(mix(A.hemi, B.hemi, f)); S.hemi.intensity = lerp(A.hi, B.hi, f);
    S.sky.material.uniforms.top.value.setHex(mix(A.top, B.top, f)); S.sky.material.uniforms.bottom.value.setHex(mix(A.bot, B.bot, f));
    scene.fog.color.setHex(mix(A.fog, B.fog, f));
    const night = clamp(k - 1);
    S.party.visible = night > 0.5;
    S.partyOn(night);
    S.house.lampMat.emissiveIntensity = 2.2 * night; S.house.winMat.emissiveIntensity = 0.9 * night;
    for (const c of S.clouds) { c.material.color.setHex(mix(0xffffff, mix(0xffc8a0, 0x232a48, night), Math.min(1, k))); c.material.opacity = 1 - 0.55 * night; }
  };
  // the party lights (bulbs and the lights over the yard), 0..1
  S.partyOn = (k) => { for (const m of S.bulbs) m.emissiveIntensity = 0.15 + 1.1 * k; for (const l of S.nightLights) l.intensity = 9 * k; };
  S.light = (x, z, k = 1, y = 0) => {
    S.sunAt(x, z, k);
    const sy = lerp(1, 0.32, Math.min(1, S.mood));
    S.sun.position.set(x - 90 * k * (1 - sy) + 55 * k * sy, y + 95 * k * sy + 12, z + 75 * k);
    S.sun.target.position.set(x, y, z);
  };
  S.reset = () => {
    S.setMood(0);
    S.hideCast();
    for (const j of [S.jet1, S.jet2, S.jet3]) j.clear();
    S.splash.clear(); S.steam.clear(); S.smoke.clear(); S.confetti.clear();
    for (const cw of S.crowds) cw.visible = false;
    for (const b of [S.burst, S.burst2]) b([0, 0, 0], 1, 0);
    S.truck.g.position.set(BAY[0], 0, BAY[1] + 8.4); S.truck.g.rotation.y = Math.PI / 2; S.truck.flash(0, false);
    S.cakeG.position.set(GARAGE[0], 0.2, GARAGE[1] - 7.2); S.cakeG.scale.setScalar(1.1); S.cakeG.userData.light(0, false);
    S.garageLight.intensity = 0;
    S.scorched.clear();
    for (const p of S.fol.people) { p.y = 0; if (p.s0) p.s = p.s0; }
  };
  S.reset();
  return S;
}

// ---------- our living room ----------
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
  const fl = new THREE.Mesh(new THREE.BoxGeometry(W, 0.4, D), new THREE.MeshStandardMaterial({ map: K.woodTex(), roughness: 0.6 })); fl.position.y = -0.2; fl.receiveShadow = true; scene.add(fl);
  for (const s of [-1, 1]) add(0.6, H, D, s * W / 2, H / 2, 0, wall);
  add(W, 0.6, D, 0, H + 0.3, 0, mat(0xfbfbf8));
  // the back wall, with a real window (8 x 6.4, centre at x 6, y 6.6) onto the front yard
  const wx = WIN[0], ww = 8, wh = 6.4, wy = 6.6, bz = -D / 2;
  add(wx - ww / 2 + W / 2, H, 0.6, (-W / 2 + wx - ww / 2) / 2, H / 2, bz, wall);
  add(W / 2 - wx - ww / 2, H, 0.6, (wx + ww / 2 + W / 2) / 2, H / 2, bz, wall);
  add(ww, wy - wh / 2, 0.6, wx, (wy - wh / 2) / 2, bz, wall);
  add(ww, H - wy - wh / 2, 0.6, wx, (H + wy + wh / 2) / 2, bz, wall);
  for (const [w, h, x, y] of [[ww + 0.6, 0.4, wx, wy + wh / 2], [ww + 0.6, 0.5, wx, wy - wh / 2], [0.35, wh, wx - ww / 2, wy], [0.35, wh, wx + ww / 2, wy], [0.18, wh, wx, wy], [ww, 0.18, wx, wy]])
    box(scene, w, h, 0.5, 0xffffff, x, y, bz + 0.05, { r: 0.03 });
  for (const s of [-1, 1]) box(scene, 1.6, 8.6, 0.3, 0x7fb8e8, wx + s * (ww / 2 + 1.1), wy + 0.2, bz + 0.5, { r: 0.12 });
  box(scene, W, 0.8, 0.3, 0xffffff, 0, 0.4, bz + 0.4, { r: 0.03 });
  // outside the window: the yard, the hedge, the street, the sky
  { const og = mat(0x6cc04a, { roughness: 1 }); const o = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), og); o.rotation.x = -Math.PI / 2; o.position.set(0, -0.05, bz - 20); scene.add(o);
    for (let x = -12; x <= 24; x += 1.6) K.bush(scene, x, bz - 9, 1.0, 0x3f9e3c);
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(140, 60), new THREE.MeshBasicMaterial({ color: 0x9fd4ff })); sky.position.set(0, 20, bz - 40); scene.add(sky);
    K.leafyTree(scene, -6, bz - 18, 1.0, 2); K.leafyTree(scene, 20, bz - 20, 1.1, 3); }
  // Ben's crayon dinosaur on the wall, crayons on the floor
  { const pl = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 4.8), new THREE.MeshStandardMaterial({ map: crayonTex(), transparent: true, roughness: 0.9 })); pl.position.set(DRAW[0], DRAW[1], DRAW[2]); scene.add(pl); }
  for (const [x, z, c, r] of [[-8.6, -8.4, 0xe0453a, 0.4], [-7.8, -8.1, 0x2f6fd6, 1.2], [-6.9, -8.6, 0xffd34d, 2.3], [-9.4, -7.8, 0x8e44ad, 0.9]]) {
    const cr = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.8, 8), mat(c)); cr.rotation.set(Math.PI / 2, r, 0); cr.position.set(x, 0.1, z); scene.add(cr);
  }
  // the sofa, a rug, a lamp, family photos
  { const sc = 0x6f8fd6; box(scene, 9, 2.0, 3.6, sc, SOFA[0], 1.4, SOFA[1], { r: 0.4 }); box(scene, 9, 3.6, 1.2, sc, SOFA[0], 3.0, SOFA[1] + 1.8, { r: 0.4 });
    for (const s of [-1, 1]) box(scene, 1.2, 2.8, 3.6, sc, SOFA[0] + s * 4.6, 2.0, SOFA[1], { r: 0.4 });
    for (const s of [-1, 1]) box(scene, 2.2, 1.8, 0.6, 0xffd34d, SOFA[0] + s * 2.4, 3.3, SOFA[1] + 1.0, { r: 0.3 }); }
  K.rug(scene, -2, -2, 16, 9, 0xff9cc0);
  K.frame(scene, -13.0, 8.0, bz + 0.4, 3.2, 2.4, 0x8a5a3a, '#ffd34d');
  K.frame(scene, -13.0 + 0.0, 4.2, bz + 0.4, 2.2, 1.8, 0x8a5a3a, '#ff9cc0');
  { const lamp = new THREE.Group(); lamp.position.set(12, 0, -7); scene.add(lamp); box(lamp, 0.25, 7, 0.25, 0x3a3a3a, 0, 3.5, 0, { r: 0.05 }); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.4, 1.6, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0xfff0d0, emissive: 0xffe0a0, emissiveIntensity: 0.5, side: THREE.DoubleSide })); sh.position.y = 7.4; lamp.add(sh); }
  cast(scene, S, false);
  S.smoke = puffs(scene, 30); S.burst = K.sparkle(scene); S.burst2 = K.sparkle(scene, 0xffb060);
  S.light = () => {};
  S.reset = () => { S.hideCast(); S.smoke.clear(); for (const b of [S.burst, S.burst2]) b([0, 0, 0], 1, 0); };
  S.reset();
  return S;
}
