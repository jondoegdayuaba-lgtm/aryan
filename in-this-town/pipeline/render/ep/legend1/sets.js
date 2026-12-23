// Sets for "Town Legends #1: The Umbrella Man". An old-town street of brick shops and cobbles (rainy day, stormy
// night, sunny morning) with a red umbrella on every bench, gas lamps, a red pillar post box, a clock tower and the
// umbrella cart; inside Bramble's empty umbrella shop; the TV weather studio.
import * as THREE from 'three';
import { box, mat, geo, canvasTex, rng, clamp, lerp, rbox } from '/src/lib.js';
import { Character } from '/src/char.js';
import * as K from '/src/kit.js';

export const BENCHES = [-36, -22, -8, 10, 24, 38];
export const BZ = -7.6;          // the benches' z (north sidewalk, facing +z)
export const POSTBOX = [-3.2, -7.4];
export const SHOP = [0, -10];    // Bramble's shop front (centre x, z of the front face)
export const TOWER = [-8, -62];

const LOOK = {
  bramble: { roblox: true, skin: 0xf0c8a0, hair: 0xa8a8a8, hairStyle: 'short', shirt: 0xf4efe2, jacket: 0x2f5a3e, pants: 0x34343e,
    mustache: 0x9a9a9a, glasses: true, tie: 0x8a1f2a, belly: true, shoes: 0x2a1c14, scale: 1.0 },
  weather: { roblox: true, skin: 0xe8b48a, hair: 0x4a3020, hairStyle: 'short', shirt: 0xf4f4f4, jacket: 0x80868f, pants: 0x4a4a55,
    bowtie: 0xd9303d, shoes: 0x1e1e22, scale: 1.0 },
  lady: { roblox: true, skin: 0xf3c9a2, hair: 0x7a3e1e, hairStyle: 'bun', shirt: 0xf4efe2, jacket: 0xb85a7a, pants: 0x3a2f45, shoes: 0x2a1c14, scale: 0.95 },
  gent: { roblox: true, skin: 0xc68a5e, hair: 0x2a1c14, hairStyle: 'short', shirt: 0xf4efe2, jacket: 0x5a4a8a, pants: 0x2e2e38, hat: 'cap', hatColor: 0x3a3a44, shoes: 0x1e1e22, scale: 0.98 },
  boy: { roblox: true, skin: 0xf3c9a2, hair: 0xd9a050, hairStyle: 'messy', shirt: 0xffd34d, jacket: 0x2f8fd6, pants: 0x34405e, sneakers: 0xffffff, scale: 0.8 },
};

// ---------- textures ----------
const cobbleTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#4a4640'; g.fillRect(0, 0, w, h);
  const r = rng(11);
  for (let y = 0; y < h; y += 21) for (let x = (y / 21) % 2 ? -13 : 0; x < w; x += 26) {
    const c = 110 + Math.floor(r() * 50);
    g.fillStyle = `rgb(${c},${c - 6},${c - 14})`;
    g.beginPath(); g.roundRect(x + 2, y + 2, 22 + r() * 2, 17, 6); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(x + 5, y + 4, 12, 3);
  }
}, { repeat: [40, 4] });
const flagTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#8f8a84'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(40,36,32,0.55)'; g.lineWidth = 3;
  for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); g.beginPath(); g.moveTo(i * 64 + (i % 2) * 20, 0); g.lineTo(i * 64 + (i % 2) * 20, h); g.stroke(); }
}, { repeat: [60, 2] });
const skyTex = (top, mid, bot) => canvasTex(16, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(0.55, mid); gr.addColorStop(1, bot);
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});
const clockTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#f6eed8'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill();
  g.lineWidth = 10; g.strokeStyle = '#2a2420'; g.stroke();
  g.fillStyle = '#2a2420'; g.font = '700 30px "DejaVu Serif"'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const R = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  R.forEach((s, i) => { const a = i / 12 * Math.PI * 2 - Math.PI / 2; g.fillText(s, 128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); });
  g.lineCap = 'round'; g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 52); g.stroke();   // minute hand at 12
  g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(186, 128); g.stroke();                        // hour hand at 3
  g.beginPath(); g.arc(128, 128, 10, 0, 7); g.fill();
});

// ---------- props ----------
export function umbrella(color = 0xd42a2a, s = 1, open = true) {
  const g = new THREE.Group(); g.scale.setScalar(s);
  const can = new THREE.Group(); can.position.y = 3.2; g.add(can);
  const m = mat(color, { roughness: 0.55, side: THREE.DoubleSide });
  const cone = new THREE.Mesh(geo('umbCone', () => new THREE.ConeGeometry(2.6, 1.1, 8, 1, true)), m); cone.position.y = 0.4; cone.castShadow = true; can.add(cone);
  for (let k = 0; k < 8; k++) { const rib = box(can, 0.06, 0.06, 2.75, 0x2a2420, 0, 0, 0, { r: 0.02 }); rib.rotation.set(-0.4, k / 8 * Math.PI * 2, 0, 'YXZ'); rib.position.set(Math.sin(k / 8 * Math.PI * 2) * 1.3, 0.4, Math.cos(k / 8 * Math.PI * 2) * 1.3); }
  box(can, 0.16, 0.4, 0.16, 0x2a2420, 0, 1.05, 0, { r: 0.05 });
  const sh = new THREE.Mesh(geo('umbShaft', () => new THREE.CylinderGeometry(0.06, 0.06, 3.4, 6)), mat(0x2a2420)); sh.position.y = 1.7; g.add(sh);
  const hk = new THREE.Mesh(geo('umbHook', () => new THREE.TorusGeometry(0.25, 0.07, 6, 12, Math.PI)), mat(0x6b4630)); hk.rotation.z = Math.PI; hk.position.set(0.25, 0, 0); g.add(hk);
  g.userData.canopy = can;
  if (!open) can.scale.set(0.16, 1.9, 0.16);
  return g;
}
function gasLamp(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const dk = mat(0x1d1f24, { roughness: 0.45, metalness: 0.3 });
  const pole = new THREE.Mesh(geo('glPole', () => new THREE.CylinderGeometry(0.18, 0.3, 10, 10)), dk); pole.position.y = 5; pole.castShadow = true; g.add(pole);
  box(g, 0.9, 0.9, 0.9, 0x1d1f24, 0, 0.45, 0, { r: 0.08 });
  box(g, 1.4, 0.14, 0.14, 0x1d1f24, 0, 9.2, 0, { r: 0.03 });
  const glass = new THREE.MeshStandardMaterial({ color: 0xfff1cc, emissive: new THREE.Color(0xffb84a), emissiveIntensity: 0.25, roughness: 0.2, transparent: true, opacity: 0.92 });
  const lan = new THREE.Mesh(geo('glLan', () => new THREE.CylinderGeometry(0.62, 0.42, 1.5, 6)), glass); lan.position.y = 10.6; g.add(lan);
  const cap = new THREE.Mesh(geo('glCap', () => new THREE.ConeGeometry(0.85, 0.7, 6)), dk); cap.position.y = 11.7; g.add(cap);
  box(g, 0.2, 0.4, 0.2, 0x1d1f24, 0, 12.15, 0, { r: 0.05 });
  return glass;
}
function postBox(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const red = mat(0xc4161c, { roughness: 0.35 });
  box(g, 2.1, 0.5, 2.1, 0x1d1f24, 0, 0.25, 0, { r: 0.08 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 3.4, 24), red); body.position.y = 2.2; body.castShadow = true; g.add(body);
  const capR = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.08, 0.3, 24), red); capR.position.y = 3.95; g.add(capR);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.0, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), red); dome.position.y = 4.1; dome.scale.y = 0.55; g.add(dome);
  box(g, 1.0, 0.16, 0.12, 0x111111, 0, 3.4, 0.94, { r: 0.03 });
  K.signBoard(g, ['POST'], 0, 2.7, 0.97, 0.9, 0.45, { bg: '#c4161c', fg: '#ffd34d', font: 900 });
  return g;
}
function handCart(p) {
  const g = new THREE.Group(); p.add(g);
  const wd = new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xb08050, roughness: 0.7 });
  box(g, 5.2, 0.35, 3.0, 0, 0, 2.2, 0, { r: 0.06, material: wd });
  for (const sz of [-1, 1]) box(g, 5.2, 1.4, 0.25, 0, 0, 2.95, sz * 1.4, { r: 0.05, material: wd });
  for (const sx of [-1, 1]) box(g, 0.25, 1.4, 3.0, 0, sx * 2.5, 2.95, 0, { r: 0.05, material: wd });
  const wheelM = mat(0x5a3a22, { roughness: 0.6 });
  g.userData.wheels = [];
  for (const sz of [-1, 1]) {
    const wh = new THREE.Group(); wh.position.set(0.6, 1.6, sz * 1.75); g.add(wh);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.14, 8, 24), wheelM); wh.add(rim);
    for (let k = 0; k < 6; k++) { const sp = box(wh, 0.12, 2.8, 0.12, 0x5a3a22, 0, 0, 0, { r: 0.03 }); sp.rotation.z = k / 6 * Math.PI; }
    g.userData.wheels.push(wh);
  }
  for (const sz of [-1, 1]) { const h = box(g, 3.4, 0.2, 0.2, 0x5a3a22, -4.0, 3.5, sz * 1.0, { r: 0.05 }); h.rotation.z = -0.25; }
  box(g, 0.25, 0.25, 2.3, 0x5a3a22, -5.6, 3.95, 0, { r: 0.08 });
  box(g, 0.3, 1.6, 0.3, 0x5a3a22, 2.2, 0.8, 0, { r: 0.05 });
  // a load of red umbrellas, most closed, a few open on top
  const r = rng(5);
  for (let k = 0; k < 26; k++) {
    const u = umbrella(r() < 0.85 ? 0xd42a2a : 0xb81c22, 0.62, false);
    u.position.set(-2.1 + (k % 7) * 0.7 + r() * 0.2, 2.1, -1.0 + Math.floor(k / 7) * 0.65);
    u.rotation.set((r() - 0.5) * 0.5, r() * 6, (r() - 0.5) * 0.5); g.add(u);
  }
  for (const [x, z, ry] of [[-1.2, 0.3, 0.3], [1.3, -0.4, 1.4]]) { const u = umbrella(0xd42a2a, 0.55, true); u.position.set(x, 3.1, z); u.rotation.set(0.25, ry, 0.15); g.add(u); }
  return g;
}
function bowler(c) {
  const g = new THREE.Group(); g.position.set(0, 1.22, 0); c.head.add(g);
  const blk = mat(0x1d1a18, { roughness: 0.45 });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.66, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), blk); dome.scale.y = 0.95; g.add(dome);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.98, 0.08, 28), blk); brim.position.y = 0.02; g.add(brim);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.67, 0.67, 0.14, 24), mat(0x6b1a1f)); band.position.y = 0.1; g.add(band);
  return g;
}
function fedora(c) {
  const g = new THREE.Group(); g.position.set(0, 1.2, 0); c.head.add(g);
  const gr = mat(0x6e7178, { roughness: 0.7 });
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.66, 0.62, 20), gr); crown.position.y = 0.36; g.add(crown);
  const dent = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.08, 20), mat(0x5a5d63)); dent.position.y = 0.67; g.add(dent);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.08, 0.07, 28), gr); brim.position.y = 0.06; brim.rotation.x = 0.06; g.add(brim);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.665, 0.665, 0.14, 20), mat(0x26262c)); band.position.y = 0.16; g.add(band);
  return g;
}
function addCoatSkirt(c, color) {
  const sk = box(c.torso, 2.2, 2.0, 1.2, color, 0, -0.78, 0, { r: 0.12 });
  sk.castShadow = true;
  box(c.torso, 0.08, 1.95, 0.05, 0x5a5d63, 0, -0.78, 0.61, { r: 0.02 });
  return sk;
}
function rainMesh(scene, n = 1700) {
  const m = new THREE.InstancedMesh(geo('rainDrop', () => new THREE.BoxGeometry(0.022, 1.0, 0.022)), new THREE.MeshBasicMaterial({ color: 0xe8eef6, transparent: true, opacity: 0.3, depthWrite: false }), n);
  m.frustumCulled = false; scene.add(m);
  const r = rng(77), b = Array.from({ length: n }, () => [r(), r(), r(), r()]);
  const M4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.08, 0, 0.1));
  const sc = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3();
  return (c, T, size = [36, 24, 36], on = true, heavy = 1) => {
    m.visible = on; if (!on) return;
    m.count = Math.round(n * clamp(heavy));
    b.forEach(([a, bb, d, ph], i) => {
      const y = ((bb - T * (1.1 + ph * 0.4)) % 1 + 1) % 1;
      v.set(c[0] + (a - 0.5) * size[0] + y * 1.5, c[1] + (y - 0.1) * size[1], c[2] + (d - 0.5) * size[2]);
      M4.compose(v, q, sc); m.setMatrixAt(i, M4);
    });
    m.instanceMatrix.needsUpdate = true;
  };
}
function addChar(S, k, look) { const c = new Character(look); c.root.visible = false; S.scene.add(c.root); S.chars[k] = c; return c; }

// ================= the street =================
export function makeTown() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { top: 0x7a8696, bottom: 0xc8ccd2, fog: 0xa7adb6, near: 60, far: 420, sun: 1.2, hemi: 1.1, shadow: 45 }));
  S.sky.visible = false;
  const skyM = new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), skyM); scene.add(sky);
  const SKY = { rain: skyTex('#5e6876', '#8b929c', '#b4b8be'), storm: skyTex('#0b1020', '#1b2338', '#2d3650'), morning: skyTex('#4a8fd8', '#9cc8ee', '#ffe2b8') };

  // street, sidewalks, curbs
  const road = new THREE.Mesh(new THREE.PlaneGeometry(400, 12), new THREE.MeshStandardMaterial({ map: cobbleTex(), roughness: 0.35, metalness: 0.15 }));
  road.rotation.x = -Math.PI / 2; road.receiveShadow = true; scene.add(road);
  const walkM = new THREE.MeshStandardMaterial({ map: flagTex(), roughness: 0.45 });
  for (const z of [-8, 8]) { const wk = new THREE.Mesh(new THREE.BoxGeometry(400, 0.3, 4), walkM); wk.position.set(0, 0.15, z); wk.receiveShadow = true; scene.add(wk); }
  for (const z of [-6, 6]) box(scene, 400, 0.34, 0.3, 0x6e6a64, 0, 0.17, z, { r: 0.04 });
  const far = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ map: flagTex(), color: 0xb0aaa2, roughness: 0.6 })); far.rotation.x = -Math.PI / 2; far.position.y = -0.05; scene.add(far);
  // puddles
  const pr = rng(4);
  S.puddles = [];
  for (let i = 0; i < 22; i++) { const pd = new THREE.Mesh(new THREE.CircleGeometry(1, 20), new THREE.MeshStandardMaterial({ color: 0x2a3038, roughness: 0.05, metalness: 0.6 })); pd.rotation.x = -Math.PI / 2; pd.scale.set(1.2 + pr() * 1.8, 0.6 + pr() * 0.8, 1); pd.position.set(-60 + i * 5.6 + pr() * 2, 0.02, (pr() - 0.5) * 9); scene.add(pd); S.puddles.push(pd); }

  // north row of shops, Bramble's in the middle
  const NAMES = [['TEA ROOM', 0xe9d8b8, [0x2f5a3e, 0xf4efe2], '#2f5a3e'], ['BOOKS', 0xd8b8a0, [0x6b1a1f, 0xf4efe2], '#6b1a1f'], ['BAKERY', 0xf0dcc0, [0x8a5a2a, 0xf4efe2], '#8a5a2a'],
    null, ['POST OFFICE', 0xd9c8b0, [0xc4161c, 0xf4efe2], '#c4161c'], ['HATS', 0xe0d0b8, [0x2a3a6a, 0xf4efe2], '#2a3a6a'], ['SWEETS', 0xf0d0d8, [0xb85a7a, 0xf4efe2], '#b85a7a']];
  NAMES.forEach((n, i) => {
    const x = -42 + i * 14;
    if (!n) return;
    K.shop(scene, { x, z: -10, W: 14, H: 14 + (i % 3) * 2.5, D: 14, wall: n[1], awning: n[2], sign: n[0], signBg: n[3], signFg: '#f4efe2' });
  });
  S.brambleShop = K.shop(scene, { x: SHOP[0], z: SHOP[1], W: 14, H: 17, D: 14, wall: 0xc8a888, awning: [0x1f4a32, 0xf4efe2], sign: "BRAMBLE'S UMBRELLAS", signBg: '#1f4a32', signFg: '#ffd780' });
  // umbrellas on display in Bramble's window
  for (let k = 0; k < 5; k++) { const u = umbrella([0xd42a2a, 0x2f5d8a, 0xffd34d, 0x1f4a32, 0x7a3e9a][k], 0.42, k % 2 === 0); u.position.set(-4.6 + k * 1.9, 1.2, -9.6); scene.add(u); }
  // the new sign (morning only): over the old one
  S.newSign = K.signBoard(scene, ['OFFICIAL UMBRELLA MAKER', 'TO THE WEATHERMAN ☂'], SHOP[0], 17 - 3.4, SHOP[1] + 0.4, 10.6, 3.6, { bg: '#ffd780', fg: '#1f4a32', border: '#1f4a32' });
  S.newSign.visible = false;
  // south row (behind the cameras, mostly seen in reverse shots)
  [['INN', 0xd8c0a0, [0x6b1a1f, 0xf4efe2], '#6b1a1f'], ['CHEMIST', 0xe0d8c8, [0x2f5a3e, 0xf4efe2], '#2f5a3e'], ['TOYS', 0xf0dcc0, [0x2f8fd6, 0xf4efe2], '#2f8fd6'], ['BANK', 0xd0c8c0, [0x3a3a44, 0xf4efe2], '#3a3a44'], ['FLOWERS', 0xf0d8d8, [0xb85a7a, 0xf4efe2], '#b85a7a']]
    .forEach((n, i) => K.shop(scene, { x: -28 + i * 14, z: 44, ry: Math.PI, W: 14, H: 15 + (i % 2) * 2, D: 14, wall: n[1], awning: n[2], sign: n[0], signBg: n[3], signFg: '#f4efe2' }));
  // roofs and chimneys behind the north row, the clock tower
  const rr = rng(9);
  for (let i = 0; i < 16; i++) { const x = -80 + i * 11; box(scene, 10, 12 + rr() * 10, 10, [0x8a6a5a, 0x9a7a6a, 0x7a6a62][i % 3], x, 6, -34 - rr() * 10, { r: 0.1 }); box(scene, 1.4, 3, 1.4, 0x6a4a3a, x + 2, 20 + rr() * 4, -32, { r: 0.05 }); }
  { const g = new THREE.Group(); g.position.set(TOWER[0], 0, TOWER[1]); scene.add(g);
    const tm = new THREE.MeshStandardMaterial({ color: 0xb8a088, map: K.brickTex(), roughness: 0.85 });
    const t = new THREE.Mesh(new THREE.BoxGeometry(10, 46, 10), tm); t.position.y = 23; g.add(t);
    box(g, 11.5, 1.2, 11.5, 0xd8c8b0, 0, 46.4, 0, { r: 0.1 });
    const roof = new THREE.Mesh(new THREE.ConeGeometry(8.4, 12, 4), mat(0x3a4a5a, { roughness: 0.6 })); roof.position.y = 53; roof.rotation.y = Math.PI / 4; g.add(roof);
    S.clockMat = new THREE.MeshStandardMaterial({ map: clockTex(), emissive: new THREE.Color(0xfff0c8), emissiveMap: clockTex(), emissiveIntensity: 0, roughness: 0.6 });
    const face = new THREE.Mesh(new THREE.CircleGeometry(3.6, 40), S.clockMat); face.position.set(0, 38, 5.06); g.add(face);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.7, 0.3, 8, 40), mat(0x2a2420)); ring.position.set(0, 38, 5.1); g.add(ring);
  }
  // benches with a red umbrella each; gas lamps; the post box
  S.benchUmb = [];
  for (const x of BENCHES) {
    const b = K.bench(scene, x, BZ, 0, 0x5a3a22);
    for (const sx of [-2.6, 2.6]) box(b, 0.25, 0.25, 1.9, 0x1d1f24, sx, 1.5, 0, { r: 0.05 });
    const u = umbrella(0xd42a2a, 0.75, true); u.position.set(x + 0.6, 1.8, BZ - 0.1); u.rotation.set(-0.55, 0.3, 0.12); scene.add(u);
    S.benchUmb.push(u);
  }
  S.lamps = [-29, -15, 2, 17, 31, -43, 45].map((x) => gasLamp(scene, x, -6.6));
  S.lampLights = [-29, -15, 2, 17, 31].map((x) => { const l = new THREE.PointLight(0xffb85a, 0, 30, 1.4); l.position.set(x, 10.2, -5.6); scene.add(l); return l; });
  postBox(scene, POSTBOX[0], POSTBOX[1]);
  S.cart = handCart(scene); S.cart.visible = false;

  // the people
  S.bramble = addChar(S, 'bramble', LOOK.bramble); S.bowler = bowler(S.bramble);
  S.weather = addChar(S, 'weather', LOOK.weather); S.fedora = fedora(S.weather); addCoatSkirt(S.weather, 0x80868f);
  S.lady = addChar(S, 'lady', LOOK.lady); S.gent = addChar(S, 'gent', LOOK.gent); S.boy = addChar(S, 'boy', LOOK.boy);
  S.hatInHand = fedora({ head: S.weather.shR }); S.hatInHand.position.set(0, -2.3, 0.5); S.hatInHand.rotation.x = Math.PI * 0.55; S.hatInHand.visible = false;
  // an umbrella someone carries (follows a hand)
  S.carry = umbrella(0xd42a2a, 0.75, true); S.carry.visible = false; scene.add(S.carry);

  S.rain = rainMesh(scene);
  S.bolt = new THREE.DirectionalLight(0xcfe0ff, 0); S.bolt.position.set(-30, 80, 40); scene.add(S.bolt);

  const roadMat = road.material;
  S.mode = (m) => {
    S._mode = m;
    skyM.map = SKY[m]; skyM.needsUpdate = true;
    const fogC = { rain: 0xa8aeb8, storm: 0x26304a, morning: 0xd8e4ee }[m];
    scene.fog.color.setHex(fogC); scene.fog.near = m === 'storm' ? 30 : 60; scene.fog.far = m === 'storm' ? 220 : 420;
    S.sun.intensity = { rain: 1.7, storm: 0.55, morning: 2.8 }[m];
    S.sun.color.setHex({ rain: 0xe4e8f0, storm: 0x8fa4e0, morning: 0xffe0b0 }[m]);
    S.hemi.intensity = { rain: 1.75, storm: 1.0, morning: 1.4 }[m];
    S.hemi.color.setHex({ rain: 0xd8dee8, storm: 0x6a7ac0, morning: 0xfff0dc }[m]);
    S.hemi.groundColor.setHex({ rain: 0x7a7672, storm: 0x2a2a3e, morning: 0x8a7a6a }[m]);
    roadMat.roughness = m === 'morning' ? 0.75 : 0.3;
    S.puddles.forEach((p) => { p.visible = m !== 'morning'; });
    S.lamps.forEach((g) => { g.emissiveIntensity = m === 'storm' ? 0.9 : m === 'rain' ? 0.4 : 0.1; });
    S.lampLights.forEach((l) => { l.intensity = m === 'storm' ? 55 : m === 'rain' ? 12 : 0; });
    S.clockMat.emissiveIntensity = m === 'storm' ? 0.55 : 0;
    S.newSign.visible = m === 'morning';
    S.benchUmb.forEach((u) => { u.visible = m !== 'morning'; });
  };
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  S.reset = (m = 'rain') => {
    for (const c of Object.values(S.chars)) c.root.visible = false;
    S.cart.visible = false; S.carry.visible = false; S.hatInHand.visible = false; S.fedora.visible = true; S.bolt.intensity = 0;
    if (S._mode !== m) S.mode(m);
  };
  S.mode('rain');
  return S;
}

// ================= inside the umbrella shop =================
export function makeShop() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { top: 0x7a8696, bottom: 0xc8ccd2, fog: 0x3a3430, near: 80, far: 300, sun: 0.4, hemi: 1.5, shadow: 30 }));
  K.room(scene, 0, 0, { W: 28, D: 20, H: 14, wall: 0x2f5a3e, floor: 'wood', floorColor: 0xc8a070, trim: 0xd8c8a0, window: false });
  // the window on the left wall: rain outside
  const rainView = canvasTex(256, 320, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5e6876'); gr.addColorStop(1, '#9aa1ab'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#7a6a62'; g.fillRect(0, h * 0.55, w, h * 0.45);
    g.strokeStyle = 'rgba(230,236,244,0.45)'; g.lineWidth = 2; const r = rng(3);
    for (let i = 0; i < 160; i++) { const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 3, y + 16); g.stroke(); }
  });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(6, 7.5), new THREE.MeshBasicMaterial({ map: rainView, toneMapped: false })); win.position.set(-13.65, 7, -2); win.rotation.y = Math.PI / 2; scene.add(win);
  box(scene, 0.3, 8.2, 6.8, 0xd8c8a0, -13.75, 7, -2, { r: 0.04 }); box(scene, 0.32, 0.2, 6.2, 0xd8c8a0, -13.6, 7, -2, { r: 0.02 }); box(scene, 0.32, 7.6, 0.2, 0xd8c8a0, -13.6, 7, -2, { r: 0.02 });
  // the counter and the till (with a cobweb)
  const wd = new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0x8a5a3a, roughness: 0.6 });
  box(scene, 12, 4.2, 3.2, 0, 2, 2.1, -3.5, { r: 0.08, material: wd });
  box(scene, 12.4, 0.3, 3.6, 0x5a3a22, 2, 4.35, -3.5, { r: 0.06 });
  const till = new THREE.Group(); till.position.set(5.5, 4.5, -3.6); scene.add(till);
  box(till, 2.4, 1.6, 1.8, 0xb8902a, 0, 0.8, 0, { r: 0.1, matOpts: { metalness: 0.6, roughness: 0.35 } });
  box(till, 2.2, 0.8, 0.3, 0x2a2420, 0, 1.9, -0.5, { r: 0.04 });
  K.signBoard(till, ['0.00'], 0, 1.9, -0.33, 1.8, 0.6, { bg: '#2a2420', fg: '#ffb84a' });
  const web = canvasTex(256, 256, (g, w, h) => {
    g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 2;
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI / 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 250, Math.sin(a) * 250); g.stroke(); }
    for (let r = 30; r < 250; r += 34) { g.beginPath(); for (let k = 0; k <= 8; k++) { const a = k / 8 * Math.PI / 2; const x = Math.cos(a) * r, y = Math.sin(a) * r; k ? g.quadraticCurveTo(Math.cos(a - 0.1) * r * 0.9, Math.sin(a - 0.1) * r * 0.9, x, y) : g.moveTo(x, y); } g.stroke(); }
  });
  const wb = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), new THREE.MeshBasicMaterial({ map: web, transparent: true, depthWrite: false })); wb.position.set(4.5, 6.15, -2.68); wb.rotation.z = -Math.PI / 2; scene.add(wb);
  // umbrellas everywhere: a stand of closed ones, open ones on the back wall, a few hanging
  const r = rng(8), COLS = [0xd42a2a, 0x2f5d8a, 0xffd34d, 0x1f4a32, 0x7a3e9a, 0xf4efe2, 0xe07a2a];
  for (let k = 0; k < 4; k++) { const u = umbrella(COLS[k % COLS.length], 0.8, true); u.position.set(-11 + k * 3.4, 9.4 - (k % 2) * 1.2, -9.4); u.rotation.x = Math.PI / 2; scene.add(u); }
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.0, 2.6, 16), mat(0x6b4630)); stand.position.set(-9.5, 1.3, -6.5); scene.add(stand);
  for (let k = 0; k < 9; k++) { const u = umbrella(COLS[(k * 3) % COLS.length], 0.7, false); u.position.set(-9.5 + (r() - 0.5) * 1.2, 0.6, -6.5 + (r() - 0.5) * 1.2); u.rotation.set((r() - 0.5) * 0.3, r() * 6, (r() - 0.5) * 0.3); scene.add(u); }
  // the chalkboard
  const cb = new THREE.Group(); cb.position.set(9.5, 9.0, -9.6); scene.add(cb);
  box(cb, 7.4, 4.6, 0.3, 0x6b4630, 0, 0, 0, { r: 0.08 });
  S.board = K.signBoard(cb, ['SOLD THIS YEAR:', '0'], 0, 0, 0.18, 6.8, 4.0, { bg: '#24382c', fg: '#f4f4ee', font: 700 });
  // warm lamps
  for (const x of [-6, 8]) { const l = new THREE.PointLight(0xffc880, 160, 34, 1.5); l.position.set(x, 12, 0); scene.add(l);
    const sh = new THREE.Mesh(new THREE.ConeGeometry(1.2, 1, 16, 1, true), mat(0x1f4a32, { side: THREE.DoubleSide })); sh.position.set(x, 12.8, 0); scene.add(sh);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 8), new THREE.MeshBasicMaterial({ color: 0xfff0c8 })); bulb.position.set(x, 12.3, 0); scene.add(bulb); }
  S.bramble = addChar(S, 'bramble', LOOK.bramble); S.bowler = bowler(S.bramble);
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  S.reset = () => { for (const c of Object.values(S.chars)) c.root.visible = false; };
  return S;
}

// ================= the TV weather studio =================
export function makeStudio() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { top: 0x203050, bottom: 0x203050, fog: 0x101828, near: 80, far: 300, sun: 0.8, hemi: 0.9, shadow: 30 }));
  S.sky.visible = false;
  scene.background = new THREE.Color(0x101828);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 60), mat(0x1c2433, { roughness: 0.4 })); floor.rotation.x = -Math.PI / 2; scene.add(floor);
  // the weather map: the town, a big sun and SUNNY
  const mapTex = (umbrella = false) => canvasTex(1024, 640, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2f7fd8'); gr.addColorStop(1, '#1d4fa0'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#5cb85c'; g.beginPath(); g.moveTo(120, 560); g.bezierCurveTo(80, 300, 300, 120, 520, 160); g.bezierCurveTo(760, 200, 940, 260, 900, 520); g.bezierCurveTo(700, 620, 300, 640, 120, 560); g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.stroke();
    g.fillStyle = '#ffffff'; g.font = '700 34px Montserrat'; g.textAlign = 'center'; g.fillText('THIS TOWN', 500, 470);
    g.beginPath(); g.arc(500, 430, 10, 0, 7); g.fill();
    // the sun
    g.fillStyle = '#ffd34d'; g.beginPath(); g.arc(640, 270, 92, 0, 7); g.fill();
    g.strokeStyle = '#ffd34d'; g.lineWidth = 16; g.lineCap = 'round';
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.beginPath(); g.moveTo(640 + Math.cos(a) * 118, 270 + Math.sin(a) * 118); g.lineTo(640 + Math.cos(a) * 160, 270 + Math.sin(a) * 160); g.stroke(); }
    g.fillStyle = '#ffffff'; g.font = '900 96px Montserrat'; g.lineWidth = 10; g.strokeStyle = '#1d4fa0';
    g.strokeText('SUNNY', 640, 120 - 20 + 470); g.fillText('SUNNY', 640, 570);
    g.font = '900 64px Montserrat'; g.fillStyle = '#ffd34d'; g.fillText('24°', 300, 300);
    if (umbrella) { g.font = '900 54px Montserrat'; g.fillStyle = '#ffffff'; g.fillText('(bring an umbrella ☂)', 640, 620 - 8); }
  });
  S.mapMat = new THREE.MeshBasicMaterial({ map: mapTex(false), toneMapped: false });
  S.mapTex = [mapTex(false), mapTex(true)];
  const map = new THREE.Mesh(new THREE.PlaneGeometry(12, 7.5), S.mapMat); map.position.set(0.6, 7.2, -6); scene.add(map);
  box(scene, 12.8, 8.3, 0.4, 0x0a0f18, 0.6, 7.2, -6.3, { r: 0.1 });
  // studio light glow behind
  const back = new THREE.Mesh(new THREE.PlaneGeometry(90, 40), new THREE.MeshBasicMaterial({ color: 0x14203a })); back.position.set(0, 18, -8); scene.add(back);
  const key = new THREE.PointLight(0xffffff, 200, 60, 1.6); key.position.set(-6, 12, 14); scene.add(key);
  S.weather = addChar(S, 'weather', { ...LOOK.weather }); addCoatSkirt(S.weather, 0x80868f);
  S.umb = umbrella(0xd42a2a, 0.75, true); S.umb.visible = false; scene.add(S.umb);
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  S.reset = (withUmb = false) => { for (const c of Object.values(S.chars)) c.root.visible = false; S.umb.visible = false; S.mapMat.map = S.mapTex[withUmb ? 1 : 0]; };
  return S;
}
