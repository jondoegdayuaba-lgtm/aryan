// Sets for "Town Legends #8: The Mitten Tree" (a snowy winter-dawn legend).
// One snowy street: Theo's house on the north side (his bedroom window looks across the road), and across the road the
// park with the big old oak that "grows mittens" (pairs of mittens hanging from its low limbs on bits of yarn), pines
// round it, lamp posts and a bench. West along the street: the school and its crosswalk, Mrs. Pell's corner. Far off:
// Dad's dark bedroom and Mrs. Pell's cosy cottage (the fire, the drying line full of mittens, the wash tub, her
// armchair and her knitting). Moods: a bright snowy morning, a blue pre-dawn (lamps, warm windows, the lantern), a
// white school day for the flashback, and golden sunrise for the end.
import * as THREE from 'three';
import { box, mat, geo, canvasTex, rng, clamp, lerp, glowSprite } from '/src/lib.js';
import { Character } from '/src/char.js';
import * as K from '/src/kit.js';

export const TH = [0, -14];            // Theo's house (centre); its front wall is at z = -8, the bedroom window in the middle
export const TWIN = [0, -8];           // his window (x, z of the glass); opening y 2.2..7.2
export const OAK = [0, 30];            // the old oak in the park
export const GATE = [0, 8];            // the park gate (a gap in the fence along z = 8)
export const SCHOOL = [-90, -16];      // the school (front at z = -9, facing the street)
export const XW = -90;                 // the crosswalk (across the road at x = XW)
export const CORNER = [-84.5, 6.8];    // Mrs. Pell's corner, on the park side of the crosswalk
export const DADR = [220, 0];          // Dad's bedroom (a dark room, far away)
export const COT = [420, 0];           // Mrs. Pell's cottage room (far away)
export const LIMB_PT = [];             // hang points on the oak (filled in makeTown), world space

const LOOK = {
  theo: { roblox: true, skin: 0xf0c8a8, hair: 0x5a3a22, hairStyle: 'messy', shirt: 0xffd34d, jacket: 0x2f8fd6, pants: 0x34405e, jeans: true,
    sneakers: 0xffffff, sole: 0x2a2a2a, hat: 'beanie', hatColor: 0xd9303d, scale: 0.78 },
  theoPJ: { roblox: true, skin: 0xf0c8a8, hair: 0x5a3a22, hairStyle: 'messy', shirt: 0x8fb8f0, pants: 0x8fb8f0, slippers: 0x5a7ab8, scale: 0.78 },
  theoOut: { roblox: true, skin: 0xf0c8a8, hair: 0x5a3a22, hairStyle: 'messy', shirt: 0x8fb8f0, jacket: 0x2f8fd6, pants: 0x8fb8f0, shoes: 0x6a3a1e,
    hat: 'beanie', hatColor: 0xd9303d, scale: 0.78 },
  dad: { roblox: true, skin: 0xf0c8a8, hair: 0x5a3a22, hairStyle: 'short', mustache: 0x5a3a22, shirt: 0xf4efe2, jacket: 0x8a5a3a, pants: 0x5a6a8a,
    shoes: 0x3a2418, scale: 1.0 },
  pell: { roblox: true, skin: 0xf0c8a8, hair: 0xe8e8ec, hairStyle: 'bun', glasses: true, shirt: 0xf4efe2, jacket: 0xd4f03a, jacketStripe: 0xe4eaee,
    pants: 0x34405e, shoes: 0x2a2a2a, hat: 'cap', hatColor: 0x24345a, scale: 0.9 },
  pellHome: { roblox: true, skin: 0xf0c8a8, hair: 0xe8e8ec, hairStyle: 'bun', glasses: true, shirt: 0xf4efe2, jacket: 0xb05a7a, buttons: 0xf4efe2,
    pants: 0x5a4a6a, slippers: 0xd9a0b8, scale: 0.9 },
  girl: { roblox: true, skin: 0x9c6a45, hair: 0x1f1a18, hairStyle: 'pigtails', shirt: 0xff6f91, jacket: 0xffd34d, pants: 0x34405e, sneakers: 0xb68cf0, scale: 0.74 },
  boy: { roblox: true, skin: 0xe8b48a, hair: 0x2a1c14, hairStyle: 'spiky', shirt: 0xffffff, jacket: 0x3ecf8e, pants: 0x2e2e38, sneakers: 0xd9303d,
    hat: 'cap', hatColor: 0xd9303d, scale: 0.76 },
  kid3: { roblox: true, skin: 0xc68a5e, hair: 0x2a1c14, hairStyle: 'short', shirt: 0xf4efe2, jacket: 0xb68cf0, pants: 0x34405e, sneakers: 0xffd34d,
    hat: 'beanie', hatColor: 0x3ecf8e, scale: 0.72 },
  man: { roblox: true, skin: 0xc68a5e, hair: 0x2a1c14, hairStyle: 'short', shirt: 0xf4efe2, jacket: 0x2f5d8a, pants: 0x2e2e38, hat: 'beanie', hatColor: 0xffd34d, shoes: 0x1e1e22, scale: 1.0 },
  woman: { roblox: true, skin: 0xf3c9a2, hair: 0x7a3e1e, hairStyle: 'long', shirt: 0xf4efe2, jacket: 0xd94a3d, pants: 0x3a2f45, shoes: 0x2a1c14, scale: 0.96 },
};

// the mitten colours: [main, cuff]
export const MC = {
  red: [0xd9303d, 0xf4efe2], green: [0x3a9a4a, 0xf4efe2], blue: [0x2f8fd6, 0xffffff], yellow: [0xffc43d, 0xd9303d], pink: [0xff7fae, 0xffffff],
  purple: [0x8e5ad0, 0xffd34d], orange: [0xf28c28, 0x2f5d8a], teal: [0x2ab8a8, 0xffffff], navy: [0x24345a, 0xffd34d], white: [0xf2f4f8, 0xd9303d],
};

const snowTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#f4f8ff'; g.fillRect(0, 0, w, h);
  const r = rng(5);
  for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.5 ? 'rgba(170,190,225,0.18)' : 'rgba(255,255,255,0.7)'; g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); }
}, { repeat: [80, 80] });
const skyTex = (top, mid, bot) => canvasTex(16, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(0.55, mid); gr.addColorStop(1, bot);
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});
const barkTex = () => canvasTex(128, 256, (g, w, h) => {
  g.fillStyle = '#6a5442'; g.fillRect(0, 0, w, h);
  const r = rng(12);
  for (let i = 0; i < 46; i++) { const x = r() * w; g.strokeStyle = `rgba(${40 + r() * 30},${30 + r() * 20},${20 + r() * 15},0.7)`; g.lineWidth = 2 + r() * 5;
    g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= h; y += 16) g.lineTo(x + Math.sin(y * 0.05 + i) * 4, y); g.stroke(); }
  for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(150,130,110,0.25)'; g.fillRect(r() * w, r() * h, 3 + r() * 8, 2); }
}, { repeat: [2, 2] });
const stopTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#d9303d'; g.beginPath();
  for (let k = 0; k < 8; k++) { const a = Math.PI / 8 + k * Math.PI / 4; g.lineTo(128 + Math.cos(a) * 124, 128 + Math.sin(a) * 124); } g.closePath(); g.fill();
  g.lineWidth = 9; g.strokeStyle = '#ffffff'; g.beginPath();
  for (let k = 0; k < 8; k++) { const a = Math.PI / 8 + k * Math.PI / 4; g.lineTo(128 + Math.cos(a) * 110, 128 + Math.sin(a) * 110); } g.closePath(); g.stroke();
  g.fillStyle = '#ffffff'; g.font = '900 78px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('STOP', 128, 134);
});
const starTex = () => canvasTex(64, 64, (g, w, h) => {
  g.fillStyle = '#ffd23a'; g.beginPath();
  for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 12 : 29; g.lineTo(32 + Math.cos(a) * rr, 33 + Math.sin(a) * rr); } g.closePath(); g.fill();
});
const knitTex = (c) => canvasTex(64, 64, (g, w, h) => {
  g.fillStyle = '#' + new THREE.Color(c).getHexString(); g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(0,0,0,0.13)'; g.lineWidth = 2;
  for (let x = 0; x < w; x += 8) for (let y = 0; y < h; y += 8) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 4, y + 7); g.lineTo(x + 8, y); g.stroke(); }
}, { repeat: [1.5, 1.5] });
export const clockTex = (h, m) => canvasTex(256, 256, (g, w, hh) => {
  g.fillStyle = '#fffdf6'; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fill();
  g.lineWidth = 12; g.strokeStyle = '#d9303d'; g.stroke();
  g.fillStyle = '#2a2a33'; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; g.fillRect(128 + Math.sin(a) * 92 - 4, 128 - Math.cos(a) * 92 - 4, 8, 8); }
  g.font = '900 44px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [n, a] of [[12, 0], [3, 1.5708], [6, 3.1416], [9, 4.7124]]) g.fillText(String(n), 128 + Math.sin(a) * 68, 130 - Math.cos(a) * 68);
  const hand = (a, len, wd) => { g.save(); g.translate(128, 128); g.rotate(a); g.fillStyle = '#2a2a33'; g.fillRect(-wd / 2, -len, wd, len + 10); g.restore(); };
  hand(((h % 12) + m / 60) * Math.PI / 6, 54, 12); hand(m * Math.PI / 30, 84, 8);
  g.fillStyle = '#d9303d'; g.beginPath(); g.arc(128, 128, 10, 0, 7); g.fill();
});

// ---------- props ----------
function snowyPine(p, x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); p.add(g);
  box(g, 1.1, 4.5, 1.1, 0x5a3a24, 0, 2.25, 0, { r: 0.1 });
  [[7, 5.2, 4], [5.6, 4.4, 7.8], [4.2, 3.4, 11.2], [2.9, 2.4, 14]].forEach(([r0, hh, y], i) => {
    const m = new THREE.Mesh(geo('spc' + i, () => new THREE.ConeGeometry(r0 * 0.75, hh * 1.25, 8)), mat([0x2f6b3a, 0x377a43, 0x2c5f35][i % 3], { roughness: 0.9, flatShading: true }));
    m.position.y = y; m.castShadow = true; g.add(m);
    const sn = new THREE.Mesh(geo('sps' + i, () => new THREE.ConeGeometry(r0 * 0.62, hh * 0.62, 8)), mat(0xf6f9ff, { roughness: 0.85, flatShading: true }));
    sn.position.y = y + hh * 0.36; g.add(sn);
  });
  return g;
}
const LIGHT_COLS = [0xff4040, 0x40ff70, 0xffd040, 0x4aa0ff, 0xff70e0];
function fairyLights(p, a, b, n, store, sag = 0.5, seed = 0) {
  for (let k = 0; k <= n; k++) {
    const u = k / n, c = LIGHT_COLS[(k + seed) % LIGHT_COLS.length];
    const m = new THREE.MeshStandardMaterial({ color: c, emissive: new THREE.Color(c), emissiveIntensity: 0.2 });
    const s = new THREE.Mesh(geo('fl', () => new THREE.SphereGeometry(0.16, 8, 6)), m);
    s.position.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u) - sag * 4 * u * (1 - u), lerp(a[2], b[2], u)); p.add(s); store.push(m);
  }
}
// a snowy house with a pitched roof; its front wall (facing +z in local space) has a door and a big see-through window
function house(p, { x, z, ry = 0, W = 18, D = 12, H = 10, wall = 0xd9b48a, roof = 0xf6f9ff, door = 0x8a1f2a, winX = 0, doorX = 5.5, room = 0xf3d9a8, store, glow = null }) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  const fz = D / 2, wm = mat(wall, { roughness: 0.85 });
  const wx0 = winX - 2.6, wx1 = winX + 2.6, dx0 = doorX - 1.4, dx1 = doorX + 1.4;
  const seg = (a, b, y0, y1) => { if (b - a > 0.01 && y1 - y0 > 0.01) box(g, b - a, y1 - y0, 0.5, wall, (a + b) / 2, (y0 + y1) / 2, fz, { r: 0.02, material: wm }); };
  { let cx = -W / 2;
    for (const [a, b, y0, y1] of [[wx0, wx1, 2.2, 7.2], [dx0, dx1, 0, 6.4]].sort((m, n) => m[0] - n[0])) { seg(cx, a, 0, H); seg(a, b, 0, y0); seg(a, b, y1, H); cx = b; }
    seg(cx, W / 2, 0, H); }
  box(g, W, H, 0.5, wall, 0, H / 2, -fz, { material: wm }); box(g, 0.5, H, D, wall, -W / 2, H / 2, 0, { material: wm }); box(g, 0.5, H, D, wall, W / 2, H / 2, 0, { material: wm });
  const inner = mat(room, { roughness: 0.9 });
  box(g, W - 0.6, 0.2, D - 0.6, 0x9a6a43, 0, 0.1, 0); box(g, W - 0.6, 0.3, D - 0.6, room, 0, H - 0.15, 0, { material: inner });
  box(g, W - 1, H - 0.6, 0.1, room, 0, H / 2, -fz + 0.32, { material: inner });
  const RQ = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0)));
  const r1 = (D / 2 + 1.2) / 0.866, r2 = (D / 2 + 1.4) / 0.866;
  const rf = new THREE.Mesh(new THREE.CylinderGeometry(r1, r1, W + 1.6, 3, 1), mat(0x8a3a2a, { roughness: 0.8, flatShading: true }));
  rf.quaternion.copy(RQ); rf.scale.set(1, 1, 0.5); rf.position.set(0, H + 0.25 * r1, 0); rf.castShadow = true; g.add(rf);
  const sn = new THREE.Mesh(new THREE.CylinderGeometry(r2, r2, W + 1.8, 3, 1), mat(roof, { roughness: 0.85, flatShading: true }));
  sn.quaternion.copy(RQ); sn.scale.set(1, 1, 0.5); sn.position.set(0, H + 0.25 * r2 + 0.35, 0); sn.castShadow = true; g.add(sn);
  box(g, 1.6, 5, 1.6, 0x8a4a3a, -W / 2 + 3.5, H + 4.5, -1.5, { r: 0.05 }); box(g, 1.9, 0.5, 1.9, 0xf6f9ff, -W / 2 + 3.5, H + 7.1, -1.5, { r: 0.15 });
  const fr = 0xf6f0e4;
  box(g, 5.6, 0.3, 0.7, fr, winX, 2.2, fz + 0.1); box(g, 5.6, 0.3, 0.7, fr, winX, 7.2, fz + 0.1); box(g, 0.3, 5.3, 0.7, fr, wx0, 4.7, fz + 0.1); box(g, 0.3, 5.3, 0.7, fr, wx1, 4.7, fz + 0.1);
  box(g, 6.2, 0.35, 1.2, 0xf6f9ff, winX, 1.95, fz + 0.5, { r: 0.12 });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5), new THREE.MeshStandardMaterial({ color: 0xcfe4ff, transparent: true, opacity: 0.1, roughness: 0.05, metalness: 0.2, depthWrite: false }));
  glass.position.set(winX, 4.7, fz + 0.02); glass.renderOrder = 5; g.add(glass);
  box(g, 2.8, 6.4, 0.3, door, doorX, 3.2, fz + 0.05, { r: 0.05 });
  box(g, 0.25, 0.25, 0.3, 0xe8c86a, doorX + 0.9, 3.2, fz + 0.25, { r: 0.1 });
  const wr = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.22, 8, 18), mat(0x2f6b3a, { roughness: 0.8 })); wr.position.set(doorX, 4.9, fz + 0.3); g.add(wr);
  box(g, 0.4, 0.3, 0.1, 0xd9303d, doorX, 4.35, fz + 0.5, { r: 0.05 });
  const lamp = new THREE.PointLight(0xffc880, 0, 26, 1.5); lamp.position.set(winX, 7, 0); g.add(lamp);
  fairyLights(g, [-W / 2, H + 0.2, fz + 0.4], [W / 2, H + 0.2, fz + 0.4], 26, store, 0.45, Math.abs(x) | 0);
  const out = { g, lamp, glass, fz, winX, doorX };
  if (glow) {
    const gm = new THREE.MeshStandardMaterial({ color: 0x3a3040, emissive: new THREE.Color(0xffc878), emissiveIntensity: 0 });
    const gp = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5), gm); gp.position.set(winX, 4.7, fz - 0.4); g.add(gp); glow.push(gm);
  }
  return out;
}
// one mitten (local origin at the top of its cuff; it hangs down -y; the thumb on +x for a right one)
const MIT_CACHE = {};
export function makeMitten(color, { star = false, side = 1, s = 1 } = {}) {
  const [c, cuff] = MC[color] || [color, 0xffffff];
  const key = c + ':' + cuff;
  if (!MIT_CACHE[key]) MIT_CACHE[key] = { k: new THREE.MeshStandardMaterial({ map: knitTex(c), roughness: 0.95 }), c: new THREE.MeshStandardMaterial({ color: cuff, roughness: 0.95 }) };
  const M = MIT_CACHE[key];
  const g = new THREE.Group(); g.scale.setScalar(s);
  box(g, 0.98, 0.34, 0.56, 0, 0, -0.17, 0, { r: 0.12, material: M.c });
  box(g, 0.94, 1.08, 0.52, 0, 0, -0.86, 0, { r: 0.3, material: M.k });
  const th = box(g, 0.34, 0.5, 0.4, 0, side * 0.5, -0.66, 0, { r: 0.15, material: M.k }); th.rotation.z = side * 0.45;
  if (star) { const sm = new THREE.Mesh(geo('mstar', () => new THREE.PlaneGeometry(0.5, 0.5)), new THREE.MeshBasicMaterial({ map: STAR, transparent: true, toneMapped: false }));
    sm.position.set(0, -0.86, 0.275); g.add(sm); const sb = sm.clone(); sb.position.z = -0.275; sb.rotation.y = Math.PI; g.add(sb); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}
let STAR = null;
// a pair of mittens joined by a bit of yarn, hung over a branch at its local origin; .swing(T) sways it
const yarnM = new THREE.MeshStandardMaterial({ color: 0xf4efe2, roughness: 1 });
function yarn(p, a, b) {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = new THREE.Mesh(geo('yarn', () => new THREE.CylinderGeometry(0.035, 0.035, 1, 5)), yarnM);
  m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.scale.set(1, d.length(), 1);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); p.add(m); return m;
}
export function makePair(cL, cR = cL, { starL = false, starR = false, s = 0.85, drop = 0.9 } = {}) {
  const g = new THREE.Group();
  const sw = new THREE.Group(); g.add(sw);
  const L = makeMitten(cL, { star: starL, side: -1, s }); L.position.set(-0.42 * s, -drop, 0); sw.add(L);
  const R = makeMitten(cR, { star: starR, side: 1, s }); R.position.set(0.42 * s, -drop + 0.08, 0); sw.add(R);
  yarn(sw, [0, 0, 0], [-0.42 * s, -drop, 0]); yarn(sw, [0, 0, 0], [0.42 * s, -drop + 0.08, 0]);
  g.userData = { sw, L, R, ph: Math.random() * 6 };
  g.swing = (T, amp = 0.08) => { sw.rotation.z = Math.sin(T * 1.3 + g.userData.ph) * amp; sw.rotation.x = Math.sin(T * 0.9 + g.userData.ph * 2) * amp * 0.5; };
  return g;
}
function makeHat(color, pom = 0xffffff) {
  const g = new THREE.Group(); const sw = new THREE.Group(); g.add(sw);
  const km = new THREE.MeshStandardMaterial({ map: knitTex(color), roughness: 0.95 });
  const dome = new THREE.Mesh(geo('hatdome', () => new THREE.SphereGeometry(0.75, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2)), km); dome.position.y = -1.35; sw.add(dome);
  box(sw, 1.56, 0.38, 1.56, 0, 0, -1.45, 0, { r: 0.18, material: new THREE.MeshStandardMaterial({ map: knitTex(color), color: 0xdddddd, roughness: 0.95 }) });
  const pm = new THREE.Mesh(geo('pom', () => new THREE.SphereGeometry(0.28, 10, 8)), mat(pom, { roughness: 1 })); pm.position.y = -0.55; sw.add(pm);
  yarn(sw, [0, 0, 0], [0, -0.5, 0]);
  g.userData = { sw, ph: Math.random() * 6 }; g.swing = (T, amp = 0.06) => { sw.rotation.z = Math.sin(T * 1.2 + g.userData.ph) * amp; };
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}
function makeScarf(c1, c2) {
  const g = new THREE.Group(); const sw = new THREE.Group(); g.add(sw);
  const tex = canvasTex(32, 128, (gg, w, h) => { for (let y = 0; y < h; y += 16) { gg.fillStyle = '#' + new THREE.Color((y / 16) % 2 ? c2 : c1).getHexString(); gg.fillRect(0, y, w, 16); } });
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 });
  box(sw, 0.62, 0.3, 0.32, 0, 0, 0.05, 0, { r: 0.1, material: m });
  const a = box(sw, 0.55, 2.4, 0.18, 0, -0.32, -1.15, 0, { r: 0.08, material: m }); a.rotation.z = 0.05;
  const b = box(sw, 0.55, 1.9, 0.18, 0, 0.34, -0.9, 0.05, { r: 0.08, material: m }); b.rotation.z = -0.05;
  g.userData = { sw, ph: Math.random() * 6 }; g.swing = (T, amp = 0.05) => { sw.rotation.z = Math.sin(T * 1.1 + g.userData.ph) * amp; };
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}

// the old oak: a thick trunk, low wide limbs (with snow along their tops) and twiggy branches; returns hang points
function makeOak(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const bm = new THREE.MeshStandardMaterial({ map: barkTex(), color: 0xb8a898, roughness: 0.95 });
  const sm = mat(0xf6f9ff, { roughness: 0.85 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.9, 9.5, 14), bm); trunk.position.y = 4.75; trunk.castShadow = true; trunk.receiveShadow = true; g.add(trunk);
  for (let k = 0; k < 6; k++) { const a = k * 1.05 + 0.3; const r = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.8, 2.6, 8), bm); r.position.set(Math.cos(a) * 1.7, 0.5, Math.sin(a) * 1.7); r.rotation.set(Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1); g.add(r); }
  const snowCap = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 0.4, 14), sm); snowCap.position.y = 9.6; g.add(snowCap);
  const pts = [];
  const limb = (a0, b0, r0, r1, snow = true) => {
    const A = new THREE.Vector3(...a0), B = new THREE.Vector3(...b0), d = new THREE.Vector3().subVectors(B, A);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, d.length(), 9), bm);
    m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); m.castShadow = true; g.add(m);
    const kn = new THREE.Mesh(geo('knot', () => new THREE.SphereGeometry(1, 10, 8)), bm); kn.scale.setScalar(r1 * 1.05); kn.position.copy(B); g.add(kn);
    if (snow && d.clone().normalize().y < 0.75) {
      const s = new THREE.Mesh(new THREE.CylinderGeometry(r1 * 0.85, r0 * 0.85, d.length() * 0.94, 8), sm);
      s.position.copy(m.position); s.position.y += (r0 + r1) * 0.42; s.quaternion.copy(m.quaternion); s.scale.set(1, 1, 0.55); g.add(s);
    }
    return { A, B, r0, r1 };
  };
  const R = rng(23);
  // [start y, azimuth (0 = +x, +pi/2 = +z), length, elevation, radius]
  const LIMBS = [[4.6, -1.35, 8.2, 0.15, 0.62], [5.2, -2.55, 8.6, 0.22, 0.6], [6.4, 0.15, 9.0, 0.3, 0.6], [6.9, 2.45, 8.4, 0.36, 0.56],
    [7.7, 1.45, 8.0, 0.44, 0.55], [8.1, -0.55, 8.0, 0.46, 0.52], [8.7, 3.35, 7.6, 0.52, 0.5], [9.2, -1.9, 6.8, 0.62, 0.45]];
  LIMBS.forEach(([y0, a, L, e, r], i) => {
    const dir = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
    const A = [dir.x * 0.6, y0, dir.z * 0.6];
    const B = [A[0] + dir.x * L * Math.cos(e), y0 + L * Math.sin(e), A[2] + dir.z * L * Math.cos(e)];
    const lb = limb(A, B, r, r * 0.38);
    for (const f of [0.42, 0.6, 0.78]) { const P = lb.A.clone().lerp(lb.B, f); pts.push({ p: [P.x + x, P.y - lerp(lb.r0, lb.r1, f) - 0.02, P.z + z], limb: i, f }); }
    // two sub-branches, and twigs
    for (const [f, da, de, ll] of [[0.55, 0.6, 0.35, 4.2], [0.8, -0.5, 0.25, 3.6]]) {
      const P = lb.A.clone().lerp(lb.B, f), a2 = a + da * (i % 2 ? 1 : -1), e2 = e + de;
      const Q = [P.x + Math.cos(a2) * ll * Math.cos(e2), P.y + ll * Math.sin(e2), P.z + Math.sin(a2) * ll * Math.cos(e2)];
      const sb = limb([P.x, P.y, P.z], Q, lerp(lb.r0, lb.r1, f) * 0.6, 0.08);
      const M = sb.A.clone().lerp(sb.B, 0.65); pts.push({ p: [M.x + x, M.y - 0.18, M.z + z], limb: i, f: 1 });
      for (let k = 0; k < 3; k++) { const a3 = a2 + (R() - 0.5) * 1.6, e3 = e2 + 0.3 + R() * 0.5, l3 = 1.2 + R() * 1.2;
        limb([Q[0], Q[1], Q[2]], [Q[0] + Math.cos(a3) * l3 * Math.cos(e3), Q[1] + l3 * Math.sin(e3), Q[2] + Math.sin(a3) * l3 * Math.cos(e3)], 0.08, 0.03, false); }
    }
  });
  // the crown: a few steep branches up top
  for (let k = 0; k < 6; k++) { const a = k * 1.1, e = 1.05 + (k % 2) * 0.15, L = 5.5 + (k % 3);
    limb([0, 9.3, 0], [Math.cos(a) * L * Math.cos(e), 9.3 + L * Math.sin(e), Math.sin(a) * L * Math.cos(e)], 0.5, 0.12); }
  return { g, pts };
}
function lantern(p) {
  const L = new THREE.Group(); p.add(L);
  const dark = 0x2a2420;
  box(L, 0.62, 0.12, 0.62, dark, 0, -1.2, 0, { r: 0.03 }); box(L, 0.62, 0.12, 0.62, dark, 0, -0.32, 0, { r: 0.03 });
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(L, 0.07, 0.86, 0.07, dark, sx * 0.27, -0.76, sz * 0.27);
  const gl = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.76, 0.46), new THREE.MeshBasicMaterial({ color: 0xffd080, toneMapped: false })); gl.position.y = -0.76; L.add(gl);
  const top = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.32, 4), mat(dark)); top.position.y = -0.12; top.rotation.y = Math.PI / 4; L.add(top);
  const hd = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 6, 12, Math.PI), mat(dark)); hd.position.y = 0.03; L.add(hd);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xffb860, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  halo.position.y = -0.76; halo.scale.set(3.2, 3.2, 1); L.add(halo);
  const light = new THREE.PointLight(0xffb060, 0, 18, 1.6); light.position.y = -0.76; L.add(light);
  L.userData = { light, halo, glass: gl };
  return L;
}
function basket(p) {
  const g = new THREE.Group(); p.add(g);
  const wick = canvasTex(64, 32, (gg, w, h) => { gg.fillStyle = '#b8864a'; gg.fillRect(0, 0, w, h); gg.strokeStyle = 'rgba(90,55,25,0.6)'; gg.lineWidth = 2;
    for (let y = 0; y < h; y += 6) { gg.beginPath(); gg.moveTo(0, y); gg.lineTo(w, y); gg.stroke(); } for (let x = 0; x < w; x += 8) { gg.beginPath(); gg.moveTo(x, 0); gg.lineTo(x, h); gg.stroke(); } }, { repeat: [3, 1] });
  const bm = new THREE.MeshStandardMaterial({ map: wick, roughness: 0.95, side: THREE.DoubleSide });
  const b = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.8, 1.0, 16, 1, true), bm); b.position.y = -1.9; g.add(b);
  const bt = new THREE.Mesh(new THREE.CircleGeometry(0.8, 16), bm); bt.rotation.x = -Math.PI / 2; bt.position.y = -2.4; g.add(bt);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.08, 6, 20), mat(0x8a5a2a)); rim.rotation.x = Math.PI / 2; rim.position.y = -1.4; g.add(rim);
  const hd = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.07, 6, 18, Math.PI), mat(0x8a5a2a)); hd.position.y = -1.4; g.add(hd);
  const cols = ['blue', 'pink', 'yellow', 'purple', 'orange', 'teal', 'white'];
  cols.forEach((c, i) => { const m = makeMitten(c, { side: i % 2 ? 1 : -1, s: 0.55 }); const a = i * 0.9; m.position.set(Math.cos(a) * 0.45, -1.15 + (i % 3) * 0.06, Math.sin(a) * 0.45); m.rotation.set(Math.PI / 2 * (0.6 + (i % 2) * 0.4), a, 0.3 * i); g.add(m); });
  return g;
}
function stopSign(p) {
  const g = new THREE.Group(); p.add(g);
  box(g, 0.14, 4.2, 0.14, 0xe8e8ec, 0, -2.0, 0, { r: 0.04 });
  const s = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.08, 8), new THREE.MeshStandardMaterial({ color: 0xd9303d, roughness: 0.6 }));
  s.rotation.set(Math.PI / 2, 0, Math.PI / 8); s.position.y = 0.6; g.add(s);
  for (const sd of [1, -1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 2.05), new THREE.MeshStandardMaterial({ map: stopTex(), transparent: true, roughness: 0.6 })); f.position.set(0, 0.6, sd * 0.05); if (sd < 0) f.rotation.y = Math.PI; g.add(f); }
  return g;
}
function armchair(p, x, z, ry = 0, color = 0x6f7f6a) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  const m = mat(color, { roughness: 0.85 });
  box(g, 4.2, 1.6, 3.6, 0, 0, 0.8, 0, { r: 0.25, material: m });
  box(g, 3.4, 0.7, 3.0, 0, 0, 1.95, 0.2, { r: 0.3, material: mat(0xc8a0a8, { roughness: 0.9 }) });
  box(g, 4.2, 4.4, 0.9, 0, 0, 3.0, -1.4, { r: 0.35, material: m });
  for (const s of [-1, 1]) box(g, 0.8, 1.6, 3.6, 0, s * 1.75, 2.1, 0, { r: 0.3, material: m });
  for (const s of [-1, 1]) for (const zz of [-1.4, 1.4]) box(g, 0.35, 0.5, 0.35, 0x3a2a1e, s * 1.7, 0.0, zz, { r: 0.06 });
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

export function makeTown() {
  STAR = starTex();
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { top: 0x9fb6d0, bottom: 0xe6eefa, fog: 0xdfe7f2, near: 90, far: 520, sun: 2.0, hemi: 1.3, shadow: 50 }));
  S.sky.visible = false;
  S.clouds = scene.children.filter((o) => o.isSprite);
  const skyM = new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), skyM));
  const SKY = { day: skyTex('#8fa8c8', '#c8d6e6', '#eef2f8'), dawn: skyTex('#0a1430', '#24366a', '#7a6a9a'), morning: skyTex('#4a88d8', '#9cc4ee', '#ffd6a0'),
    flash: skyTex('#9ab4d4', '#d0dcea', '#f2f4f8') };
  const starM = new THREE.PointsMaterial({ color: 0xffffff, size: 2.0, sizeAttenuation: false, transparent: true, opacity: 0, fog: false });
  { const r = rng(8), n = 500, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, e = 0.25 + r() * 1.2; pos[i * 3] = Math.cos(a) * Math.cos(e) * 1400; pos[i * 3 + 1] = Math.sin(e) * 1400; pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * 1400; }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); scene.add(new THREE.Points(gg, starM)); }

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ map: snowTex(), roughness: 0.92 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(400, 10), mat(0xd6dde8, { roughness: 0.8 })); road.rotation.x = -Math.PI / 2; road.position.set(-60, 0.02, 0); road.receiveShadow = true; scene.add(road);
  for (const tz of [-2.2, 2.2]) { const tr = new THREE.Mesh(new THREE.PlaneGeometry(400, 0.9), mat(0xb8c2d0, { roughness: 0.8 })); tr.rotation.x = -Math.PI / 2; tr.position.set(-60, 0.03, tz); scene.add(tr); }
  // the crosswalk: white stripes across the road at the school
  for (let k = 0; k < 6; k++) { const st = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.0), mat(0xffffff, { roughness: 0.7 })); st.rotation.x = -Math.PI / 2; st.position.set(XW, 0.04, -4.2 + k * 1.7); scene.add(st); }
  const br = rng(17);
  for (let i = 0; i < 70; i++) { const m = new THREE.Mesh(geo('mound', () => new THREE.SphereGeometry(1, 14, 10)), mat(0xf6f9ff, { roughness: 0.9 })); const sx = 1.2 + br() * 2; m.scale.set(sx, 0.4 + br() * 0.35, 0.8 + br() * 0.6);
    m.position.set(-200 + i * 5.6, 0, i % 2 ? -5.8 : 5.8); if (Math.abs(m.position.x) < 4 || Math.abs(m.position.x - XW) < 4) continue; m.receiveShadow = true; scene.add(m); }

  S.fairy = []; S.winGlow = [];
  S.noSnow = [[-9, 9, -20, -8]];
  S.th = house(scene, { x: TH[0], z: TH[1], W: 18, D: 12, H: 10, wall: 0xd9b48a, door: 0x2f5d8a, winX: 0, doorX: 5.6, room: 0xbcd8f0, store: S.fairy });
  for (const [x, wall, door] of [[-24, 0xbfe0f0, 0xd94a3d], [24, 0xf6e0b0, 0x2f8f5a], [-46, 0xd8c8f0, 0x2f5d8a], [46, 0xc8e8c8, 0x8a1f2a], [-118, 0xf0d0b0, 0x2f5d8a], [-64, 0xe0e8f6, 0xd94a3d]])
    house(scene, { x, z: -14, W: 16, D: 12, H: 9, wall, door, winX: -2, doorX: 4, store: S.fairy, glow: S.winGlow });
  S.lampLights = [];
  for (const [x, z] of [[-12, -6.4], [14, -6.4], [-36, -6.4]]) { K.lampPost(scene, x, z); const l = new THREE.PointLight(0xffc070, 0, 30, 1.4); l.position.set(x, 9, z + 0.6); scene.add(l); S.lampLights.push(l); }

  // ---- the park: a low picket fence with a gate, a path, lamp posts, a bench, pines, and the old oak ----
  const fm = mat(0xf4efe2, { roughness: 0.8 });
  for (let x = -40; x <= 40; x += 1.2) { if (Math.abs(x - GATE[0]) < 2.4) continue; box(scene, 0.32, 2.2, 0.18, 0, x, 1.1, GATE[1], { r: 0.05, material: fm }); box(scene, 0.34, 0.2, 0.2, 0xf6f9ff, x, 2.25, GATE[1], { r: 0.08 }); }
  for (const y of [0.7, 1.6]) for (const [a, b] of [[-40, GATE[0] - 2.4], [GATE[0] + 2.4, 40]]) box(scene, b - a, 0.18, 0.1, 0, (a + b) / 2, y, GATE[1] - 0.15, { material: fm });
  for (const sx of [-2.4, 2.4]) { box(scene, 0.55, 3.0, 0.55, 0xf4efe2, GATE[0] + sx, 1.5, GATE[1], { r: 0.08 }); box(scene, 0.75, 0.4, 0.75, 0xf6f9ff, GATE[0] + sx, 3.15, GATE[1], { r: 0.2 }); }
  { // a winding path of packed snow from the gate to the oak, and on past it
    const pm = mat(0xd2dae6, { roughness: 0.85 });
    const P = [[0, 8], [-0.8, 13], [0.6, 18], [-0.6, 23], [0, 26.5]];
    for (let k = 0; k < P.length - 1; k++) { const a = P[k], b = P[k + 1], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
      const s = new THREE.Mesh(new THREE.PlaneGeometry(3.2, L + 0.6), pm); s.rotation.x = -Math.PI / 2; s.rotation.z = Math.atan2(dx, dz); s.position.set((a[0] + b[0]) / 2, 0.025, (a[1] + b[1]) / 2); s.receiveShadow = true; scene.add(s); }
    const ring = new THREE.Mesh(new THREE.RingGeometry(2.6, 6.2, 32), pm); ring.rotation.x = -Math.PI / 2; ring.position.set(OAK[0], 0.022, OAK[1]); scene.add(ring);
  }
  for (const [x, z] of [[-5.2, 15], [5.2, 21], [-7.5, 38]]) { K.lampPost(scene, x, z); const l = new THREE.PointLight(0xffc070, 0, 26, 1.4); l.position.set(x, 9, z); scene.add(l); S.lampLights.push(l); }
  K.bench(scene, 7.6, 31.5, -Math.PI / 2, 0x9a6a43);
  box(scene, 4.6, 0.35, 1.2, 0xf6f9ff, 7.6, 2.05, 31.5, { r: 0.15 });
  const PINES = [[-20, 20, 1.0], [-27, 33, 1.15], [-19, 45, 1.05], [-8, 53, 1.2], [9, 51, 1.1], [21, 43, 1.0], [27, 29, 1.15], [21, 15, 0.9], [-34, 50, 1.0], [-40, 38, 1.1], [-31, 18, 0.95], [36, 50, 1.1], [33, 16, 0.85],
    [-14, 62, 1.2], [16, 64, 1.15], [0, 70, 1.3], [-46, 58, 1.2], [44, 62, 1.1]];
  for (const [x, z, s] of PINES) snowyPine(scene, x, z, s);
  for (const [x, z, s] of [[-58, -28, 1.1], [52, -26, 1.2], [-30, -32, 1.0], [12, -34, 1.3], [-80, 24, 1.0], [-100, 22, 1.1], [-70, 30, 1.2]]) snowyPine(scene, x, z, s);
  K.mountains(scene, { r0: 700, r1: 950, n: 26 });
  const oak = makeOak(scene, OAK[0], OAK[1]);
  LIMB_PT.push(...oak.pts);

  // the mittens, hats and scarves on the oak: every hang point gets an item; S.tree(level) shows some of them
  const IR = rng(91), COLS = Object.keys(MC);
  S.items = [];
  // the first few points are kept for the story's own pairs; pick a front, low point for Theo's
  const byFront = oak.pts.map((q, i) => ({ i, q })).filter(({ q }) => q.f < 1 && q.p[1] < 6.0);
  const theoIdx = byFront.reduce((b, c) => (c.q.p[2] < b.q.p[2] ? c : b), byFront[0]).i;
  S.THEO_PT = oak.pts[theoIdx].p;
  oak.pts.forEach((q, i) => {
    if (i === theoIdx) return;
    const r = IR(), kind = q.f === 1 ? (r < 0.3 ? 'hat' : r < 0.55 ? 'scarf' : 'pair') : 'pair';
    let it;
    if (kind === 'pair') { const c = COLS[Math.floor(IR() * COLS.length)]; it = makePair(c, c, { starL: IR() < 0.2, starR: false }); }
    else if (kind === 'hat') it = makeHat([0xd9303d, 0x2f8fd6, 0x3ecf8e, 0xffc43d, 0x8e5ad0][Math.floor(IR() * 5)]);
    else { const pal = [[0xd9303d, 0xffffff], [0x2f8fd6, 0xffd34d], [0x3ecf8e, 0xf4efe2], [0x8e5ad0, 0xff7fae]][Math.floor(IR() * 4)]; it = makeScarf(pal[0], pal[1]); }
    it.position.set(...q.p); it.rotation.y = IR() * Math.PI * 2; scene.add(it);
    // which levels show it: 'few' (dawn, before), 'morning' (the montage), 'full' (the whole town, the end)
    const lv = kind === 'pair' ? (IR() < 0.4 ? 0 : IR() < 0.6 ? 1 : 2) : 2;
    S.items.push({ it, lv, kind });
  });
  S.tree = (level = 1, T = 0) => S.items.forEach(({ it, lv }) => { it.visible = lv <= level; it.scale.setScalar(1); if (it.visible) it.swing(T); });
  // the story's pairs: Theo's (his red one + the green one with a yellow star), and the new one at the very end
  S.theoPair = makePair('red', 'green', { starR: true, s: 0.9 }); scene.add(S.theoPair);
  S.starPair = makePair('yellow', 'yellow', { starL: true, starR: true, s: 0.9 }); scene.add(S.starPair);
  S.hangPair = (pr, p, ry = 0, T = 0, amp = 0.08) => { pr.visible = true; pr.position.set(...p); pr.rotation.set(0, ry, 0); pr.swing(T, amp); };

  // ---- the school and its crosswalk ----
  K.shop(scene, { x: SCHOOL[0], z: SCHOOL[1], W: 26, H: 16, D: 14, wall: 0xe8a070, awning: [0xffd34d, 0x2f5d8a], sign: 'SCHOOL', signBg: '#2f5d8a', signFg: '#ffd34d' });
  { const fp = new THREE.Group(); fp.position.set(SCHOOL[0] + 15, 0, SCHOOL[1] + 9); scene.add(fp); box(fp, 0.25, 12, 0.25, 0xd8d8dc, 0, 6, 0, { r: 0.05 }); }
  for (const x of [XW - 8, XW + 8]) K.lampPost(scene, x, -6.4);
  { const sg = new THREE.Group(); sg.position.set(XW - 6.2, 0, 7.2); scene.add(sg); box(sg, 0.2, 5.6, 0.2, 0x8a8f98, 0, 2.8, 0);
    K.signBoard(sg, ['🚸 SCHOOL'], 0, 5.8, 0.15, 3.4, 1.7, { bg: '#ffd34d', fg: '#1e1e22' }); }
  S.stop = stopSign(scene); S.stop.visible = false;
  S.dropMit = makeMitten('blue', { side: -1, s: 0.75 }); scene.add(S.dropMit); S.dropMit.visible = false;

  // ---- Theo's bedroom (inside his house): bed, the inside sill, a stool, the alarm clock, the binoculars ----
  { const g = S.th.g;
    box(g, 6, 1.6, 9, 0x2f5d8a, -5.5, 0.8, -1.5, { r: 0.2 }); box(g, 5.8, 0.6, 8.6, 0xf4f8ff, -5.5, 1.85, -1.5, { r: 0.25 }); box(g, 2.4, 0.6, 1.6, 0xffffff, -5.5, 2.3, -5.0, { r: 0.25 });
    S.duvet = box(g, 5.9, 0.4, 5.6, 0x3ecf8e, -5.5, 2.25, 0.2, { r: 0.18 });
    box(g, 6, 0.3, 1.0, 0xf6f0e4, 0, 2.2, 5.3);
    box(g, 1.8, 0.8, 1.5, 0x9a6a43, 0.3, 0.6, 4.6, { r: 0.08 });
    box(g, 2.2, 2.4, 2.0, 0x9a6a43, -1.6, 1.2, -4.2, { r: 0.1 });   // the bedside table
    S.clock = new THREE.Group(); S.clock.position.set(-1.6, 2.4, -3.8); g.add(S.clock);
    box(S.clock, 1.3, 1.3, 0.55, 0xd9303d, 0, 0.75, 0, { r: 0.3 });
    for (const sx of [-0.42, 0.42]) { const b = new THREE.Mesh(geo('bell', () => new THREE.SphereGeometry(0.3, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2)), mat(0xe8c86a, { metalness: 0.4, roughness: 0.35 })); b.position.set(sx, 1.42, 0); b.rotation.z = -sx * 0.9; S.clock.add(b); }
    for (const sx of [-0.4, 0.4]) box(S.clock, 0.14, 0.2, 0.14, 0x2a2a33, sx, 0.05, 0.1);
    S.clockFace = new THREE.Mesh(new THREE.CircleGeometry(0.5, 32), new THREE.MeshBasicMaterial({ map: clockTex(9, 0), color: 0x9c968a })); S.clockFace.position.set(0, 0.75, 0.29); S.clock.add(S.clockFace);
    S.nightLamp = new THREE.PointLight(0xffd0a0, 0, 12, 1.6); S.nightLamp.position.set(-1.6, 4.2, -3.0); g.add(S.nightLamp);
    // star stickers on his wall, a poster
    K.frame(g, 5.0, 6.0, -5.65, 3.2, 2.4, 0x2f5d8a, '#9fd0ff');
  }
  S.setClock = (h, m) => { const k = h + ':' + m; if (S._ck === k) return; S._ck = k; S.clockFace.material.map = clockTex(h, m); S.clockFace.material.needsUpdate = true; };
  S.binos = new THREE.Group(); scene.add(S.binos);
  for (const sx of [-0.36, 0.36]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 1.1, 14), mat(0x2a2a33, { roughness: 0.5 })); c.rotation.x = Math.PI / 2; c.position.x = sx; S.binos.add(c);
    const ln = new THREE.Mesh(new THREE.CircleGeometry(0.27, 14), mat(0x6a8ab8, { metalness: 0.6, roughness: 0.15 })); ln.position.set(sx, 0, 0.56); S.binos.add(ln); }
  box(S.binos, 0.5, 0.2, 0.4, 0x3a3a44, 0, 0, 0, { r: 0.06 });
  S.binos.visible = false;

  // ---- Dad's bedroom (dark; moonlight through the curtains) ----
  { const g = K.room(scene, DADR[0], DADR[1], { W: 22, D: 16, H: 12, wall: 0x9aa8c8, window: false });
    box(g, 9, 1.4, 11, 0x6a4a3a, 0, 0.7, -2, { r: 0.2 }); box(g, 8.6, 0.8, 10.4, 0xf4f8ff, 0, 1.8, -2, { r: 0.3 });
    box(g, 9.4, 3.6, 0.6, 0x6a4a3a, 0, 1.8, -7.6, { r: 0.15 }); for (const sx of [-2.2, 2.2]) box(g, 3.0, 0.7, 1.7, 0xffffff, sx, 2.45, -6.2, { r: 0.3 });
    S.dadDuvet = box(g, 8.8, 0.5, 6.4, 0x5a7ab8, 0, 2.3, 0.2, { r: 0.22 });
    box(g, 2.4, 2.4, 2.2, 0x6a4a3a, 6.2, 1.2, -6.0, { r: 0.1 });
    S.dadLamp = new THREE.PointLight(0x8fa8e8, 0, 22, 1.4); S.dadLamp.position.set(-4, 8, 6); g.add(S.dadLamp);
    S.dadDoor = new THREE.PointLight(0xffd8a0, 0, 20, 1.5); S.dadDoor.position.set(7, 5, 5); g.add(S.dadDoor);
    S.dadRoom = g; }

  // ---- Mrs. Pell's cottage: the fireplace, the drying line, the wash tub, the armchair and her knitting ----
  { const g = K.room(scene, COT[0], COT[1], { W: 28, D: 18, H: 13, wall: 0xf3dcc0, window: false, wallpaper: 0xf3dcc0 });
    const st = 0x9a8a7a, std = 0x7a6a5a;
    // the stone surround: two pillars and a lintel round an open firebox; the hearth
    for (const sx of [-1, 1]) box(g, 2.4, 8.2, 1.8, st, sx * 3.8, 4.1, -8.2, { r: 0.1 });
    box(g, 5.4, 3.6, 1.8, st, 0, 6.4, -8.2, { r: 0.1 });
    box(g, 5.4, 4.8, 0.3, 0x1e1612, 0, 2.4, -8.95);
    box(g, 7.2, 0.35, 2.8, std, 0, 0.17, -7.2, { r: 0.08 });
    box(g, 11.2, 0.6, 2.4, 0x8a5a3a, 0, 8.4, -8.0, { r: 0.08 });
    for (let k = 0; k < 10; k++) box(g, 1.0 + (k % 3) * 0.25, 0.8, 0.2, std, (k % 2 ? 1 : -1) * (3.3 + (k % 3) * 0.4), 1.0 + Math.floor(k / 2) * 1.5, -7.28, { r: 0.08 });
    // logs and flames
    for (const [x, ry] of [[-0.8, 0.3], [0.8, -0.3]]) { const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 3.0, 10), mat(0x5a3a24)); lg.rotation.set(0, ry, Math.PI / 2); lg.position.set(x * 0.3, 0.75, -8.2); g.add(lg); }
    S.flames = [];
    for (let k = 0; k < 7; k++) { const c = [0xff7a20, 0xffb030, 0xffd860][k % 3];
      const f = new THREE.Mesh(geo('flame', () => new THREE.ConeGeometry(0.42, 1.6, 8)), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.88 }));
      f.position.set(-1.5 + k * 0.5, 1.5, -8.3 + (k % 2) * 0.25); g.add(f); S.flames.push(f); }
    S.fireGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xff9a40, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending }));
    S.fireGlow.position.set(0, 1.9, -7.6); S.fireGlow.scale.set(7, 5, 1); g.add(S.fireGlow);
    S.fireLight = new THREE.PointLight(0xff9040, 0, 34, 1.3); S.fireLight.position.set(0, 2.4, -5.5); g.add(S.fireLight);
    S.cotFill = new THREE.PointLight(0xffd8b0, 0, 40, 1.2); S.cotFill.position.set(4, 10, 5); g.add(S.cotFill);
    // the mantel: a clock, candles, a photo
    box(g, 1.2, 1.4, 0.6, 0x8a5a3a, -3.5, 9.4, -8.2, { r: 0.1 }); K.frame(g, 3.4, 9.6, -8.6, 1.4, 1.1, 0x8a5a3a, '#f0c8a0');
    // the drying line in front of the fire with mittens pegged on it
    const LY = 7.0, LZ = -5.2;
    yarn(g, [-6.5, LY, LZ], [6.5, LY, LZ]);
    for (const sx of [-6.5, 6.5]) box(g, 0.25, 0.25, 0.25, 0x8a5a3a, sx, LY, LZ, { r: 0.05 });
    S.lineMits = [];
    ['blue', 'pink', 'yellow', 'red', 'purple', 'teal', 'orange', 'white', 'navy'].forEach((c, i) => {
      const m = makeMitten(c, { side: i % 2 ? 1 : -1, s: 0.8 }); m.position.set(-5.6 + i * 1.4, LY - 0.05, LZ); m.rotation.y = (i % 3 - 1) * 0.2; g.add(m);
      box(g, 0.14, 0.45, 0.2, 0xc8a060, -5.6 + i * 1.4, LY - 0.05, LZ + 0.05, { r: 0.04 });
      S.lineMits.push(m); });
    // steam wisps off the line
    S.steam = Array.from({ length: 12 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); s.userData.x = -5.6 + (i % 9) * 1.4; g.add(s); return s; });
    // the wash tub on a stool (soapy water; bubbles)
    box(g, 2.6, 2.0, 2.6, 0x9a6a43, 7.5, 1.0, -2.0, { r: 0.08 });
    const tub = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.5, 1.4, 20, 1, true), mat(0xa8b0bc, { metalness: 0.5, roughness: 0.35, side: THREE.DoubleSide })); tub.position.set(7.5, 2.7, -2.0); g.add(tub);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.1, 6, 24), mat(0xc0c8d4, { metalness: 0.5, roughness: 0.3 })); rim.rotation.x = Math.PI / 2; rim.position.set(7.5, 3.4, -2.0); g.add(rim);
    const water = new THREE.Mesh(new THREE.CircleGeometry(1.75, 24), mat(0xe8f4ff, { roughness: 0.2 })); water.rotation.x = -Math.PI / 2; water.position.set(7.5, 3.2, -2.0); g.add(water);
    S.bubbles = Array.from({ length: 18 }, (_, i) => { const b = new THREE.Mesh(geo('bub', () => new THREE.SphereGeometry(0.22, 10, 8)), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, roughness: 0.05, metalness: 0.1 })); g.add(b); b.userData = { a: i * 2.4, r: 0.3 + (i % 5) * 0.28, ph: i * 0.37 }; return b; });
    S.washMit = makeMitten('pink', { side: 1, s: 0.8 }); g.add(S.washMit);
    S.TUB = [COT[0] + 7.5, 3.2, COT[1] - 2.0];
    // the armchair by the fire, the side table, yarn and needles; the knitting (the new green mitten) and the lonely red one
    S.pellChair = armchair(g, -6.6, -1.6, 0.6, 0x3f7a6e);
    box(g, 2.0, 2.4, 2.0, 0x8a5a3a, -9.6, 1.2, -3.2, { r: 0.1 });
    const yb = new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 10), new THREE.MeshStandardMaterial({ map: knitTex(0x3a9a4a), roughness: 1 })); yb.position.set(-9.4, 2.95, -3.0); g.add(yb);
    S.yarnBall = yb;
    S.lonely = makeMitten('red', { side: -1, s: 0.8 }); g.add(S.lonely);
    S.knitMit = makeMitten('green', { side: 1, star: true, s: 0.8 }); g.add(S.knitMit);
    S.needles = new THREE.Group(); g.add(S.needles);
    for (const sx of [-1, 1]) { const n = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.0, 6), mat(0xd8c8a0, { metalness: 0.3 })); n.rotation.z = sx * 0.9; n.position.x = sx * 0.3; S.needles.add(n); }
    K.rug(g, -2, 1, 10, 6, 0xc84a5a);
    K.shelf(g, 9.5, 8.0, -8.4, 6, 8, 5);
    S.cot = g; }
  S.lantern = lantern(scene); S.lantern.visible = false;
  S.basket = basket(scene); S.basket.visible = false;

  // falling snow, instanced, in a box around the camera's target
  const flakeM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 });
  const NF = 1400, flakes = new THREE.InstancedMesh(geo('flake', () => new THREE.SphereGeometry(0.07, 6, 4)), flakeM, NF);
  flakes.frustumCulled = false; scene.add(flakes);
  const fr = rng(31), fb = Array.from({ length: NF }, () => [fr(), fr(), fr(), fr()]);
  const M4 = new THREE.Matrix4();
  let SNOW = null;
  S.snowfall = (c, T, size = [40, 22, 40], on = true) => { flakes.visible = !!on; SNOW = on ? { c, T, size } : null; };
  S.snowLayout = (C) => {
    if (!SNOW) return;
    const { c, T, size } = SNOW, cp = C.position;
    fb.forEach(([a, b, d, ph], i) => {
      const y = ((b - T * (0.05 + ph * 0.04)) % 1 + 1) % 1;
      const x = c[0] + (a - 0.5) * size[0] + Math.sin(T * 0.7 + ph * 9) * 0.6, yy = c[1] + (y - 0.15) * size[1], z = c[2] + (d - 0.5) * size[2];
      const near = (x - cp.x) ** 2 + (yy - cp.y) ** 2 + (z - cp.z) ** 2 < 14.0;
      const inside = S.noSnow.some(([x0, x1, z0, z1]) => x > x0 && x < x1 && z > z0 && z < z1);
      M4.makeTranslation(x, near || inside ? -200 : yy, z);
      flakes.setMatrixAt(i, M4);
    });
    flakes.instanceMatrix.needsUpdate = true;
  };

  // ---------- people ----------
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  for (const k of Object.keys(LOOK)) S[k] = mk(k, LOOK[k]);
  // scarves (a knitted band round the neck), Mrs. Pell's long red scarf
  for (const [c, col] of [[S.theo, 0xffd34d], [S.theoOut, 0xd9303d], [S.girl, 0x3ecf8e], [S.boy, 0x2f8fd6], [S.kid3, 0xff7fae], [S.man, 0xf4efe2], [S.woman, 0xf4efe2], [S.pell, 0xd9303d]])
    box(c.torso, 2.25, 0.42, 1.25, col, 0, 2.02, 0, { r: 0.14 });
  { const t = box(S.pell.torso, 0.45, 1.5, 0.14, 0xd9303d, 0.55, 1.2, 0.6, { r: 0.05 }); t.rotation.z = 0.08; }
  // mittens on hands: S.mitts(c, left, right) with MC keys (or null = bare)
  S.handMits = new Map();
  S.mitts = (c, l = null, r = null, starR = false) => {
    if (!S.handMits.has(c)) S.handMits.set(c, {});
    const H = S.handMits.get(c);
    [[c.shL, l, -1, 'l'], [c.shR, r, 1, 'r']].forEach(([sh, col, sd, k]) => {
      const key = col ? col + (k === 'r' && starR ? '*' : '') : null;
      if (H[k] && H[k].key !== key) { sh.remove(H[k].m); H[k] = null; }
      if (key && !H[k]) { const m = makeMitten(col, { side: sd, s: 1, star: k === 'r' && starR }); m.position.set(0, -1.42, 0); m.scale.set(1.02, 0.64, 1.8); sh.add(m); H[k] = { m, key }; }
    });
  };
  S.burst = K.sparkle(scene, 0xfff1b0);
  S.hearts = Array.from({ length: 6 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: heartTex(), transparent: true, opacity: 0, depthWrite: false })); scene.add(s); return s; });

  S.mode = (m) => {
    skyM.map = SKY[m === 'home' ? 'dawn' : m]; skyM.needsUpdate = true;
    const dark = m === 'dawn' || m === 'home';
    const fogC = { day: 0xdfe7f2, dawn: 0x2a3660, morning: 0xf2e2d0, flash: 0xe6ecf4, home: 0x2a3660 }[m];
    scene.fog.color.setHex(fogC); scene.fog.near = dark ? 70 : 90; scene.fog.far = dark ? 330 : 520;
    S.sun.intensity = { day: 1.9, dawn: 0.5, morning: 2.0, flash: 1.9, home: 0.2 }[m];
    S.sun.color.setHex({ day: 0xf4f6fa, dawn: 0x8fa4e0, morning: 0xffd8a8, flash: 0xf4f6fa, home: 0x8fa4e0 }[m]);
    S.hemi.intensity = { day: 1.5, dawn: 0.9, morning: 1.2, flash: 1.5, home: 0.5 }[m];
    S.hemi.color.setHex({ day: 0xe8f0ff, dawn: 0x6a7ab8, morning: 0xfff0dc, flash: 0xeef2fa, home: 0x6a7ab8 }[m]);
    S.hemi.groundColor.setHex({ day: 0xb8c4d8, dawn: 0x2a3050, morning: 0xd8c0a8, flash: 0xc0c8d8, home: 0x2a3050 }[m]);
    flakeM.color.setHex(dark ? 0xb8c4dc : 0xffffff);
    starM.opacity = dark ? 0.75 : 0;
    S.clouds.forEach((c) => { c.material.color.setHex(dark ? 0x3a4670 : m === 'morning' ? 0xffe8d0 : 0xffffff); });
    S.lampLights.forEach((l) => { l.intensity = dark ? 55 : 0; });
    S.fairy.forEach((f) => { f.emissiveIntensity = dark ? 1.5 : m === 'morning' ? 0.6 : 0.25; });
    S.winGlow.forEach((m_) => { m_.emissiveIntensity = dark ? 1.0 : 0; m_.color.setHex(dark ? 0x3a3040 : 0x8fa8c8); });
    S.th.lamp.intensity = dark ? 0 : 6;
  };
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  S.hand = (c, right = true, along = 1.85) => { c.root.updateMatrixWorld(true); const v = new THREE.Vector3(0, -along, 0.12); (right ? c.shR : c.shL).localToWorld(v); return v; };
  S.headPos = (c, up = 1.4) => { c.root.updateMatrixWorld(true); const v = new THREE.Vector3(0, up, 0); c.head.localToWorld(v); return v; };
  // hang a prop from a hand (the prop's local origin is its handle)
  S.carry = (obj, c, right = true, dy = 0) => { const h = S.hand(c, right, 1.95); obj.visible = true; obj.position.set(h.x, h.y + dy, h.z); obj.rotation.set(0, c.root.rotation.y, 0); };
  S.lanternOn = (k, T = 0) => { const L = S.lantern.userData, f = 0.9 + 0.1 * Math.sin(T * 13) * Math.sin(T * 7.3); L.light.intensity = 20 * k * f; L.halo.material.opacity = 0.45 * k * f; L.glass.material.color.setHex(k > 0.1 ? 0xffd080 : 0x6a5a40); };
  S.fire = (T, k = 1) => {
    S.flames.forEach((f, i) => { const s = 0.7 + 0.35 * Math.sin(T * (7 + i) + i * 2) * Math.sin(T * 3.1 + i); f.scale.set(1, s * 1.1, 1); f.position.y = 1.2 + s * 0.6; f.material.opacity = 0.85 * k; });
    S.fireLight.intensity = 60 * k * (0.9 + 0.1 * Math.sin(T * 11) * Math.sin(T * 6.7)); S.fireGlow.material.opacity = 0.55 * k; S.cotFill.intensity = 14 * k;
    S.steam.forEach((s, i) => { const u = ((T * 0.35 + i * 0.37) % 1); s.position.set(s.userData.x + Math.sin(T + i) * 0.2, 6.4 + u * 3.5, -5.2); s.scale.setScalar(0.6 + u * 1.4); s.material.opacity = 0.22 * Math.sin(Math.PI * u) * k; });
  };
  S.wash = (T, k = 1) => S.bubbles.forEach((b, i) => { const u = ((T * 0.45 + b.userData.ph) % 1); b.visible = k > 0; b.position.set(S.TUB[0] - COT[0] + Math.cos(b.userData.a + T * 0.8) * b.userData.r * 1.6, 3.3 + u * 2.4 * (i % 3 === 0 ? 1 : 0.15), S.TUB[2] - COT[1] + Math.sin(b.userData.a + T * 0.8) * b.userData.r * 1.6); b.scale.setScalar((0.6 + (i % 4) * 0.25) * (i % 3 === 0 ? 1 - u : 1)); });
  S.heartsAt = (p, T, t0, k = 1) => S.hearts.forEach((s, i) => { const u = (T - t0) * 0.6 - i * 0.12; const on = k > 0 && u > 0 && u < 1; s.visible = on; if (!on) return;
    s.position.set(p[0] + Math.sin(i * 2.1) * 1.2 + Math.sin(T * 3 + i) * 0.2, p[1] + u * 2.6, p[2] + Math.cos(i * 2.1) * 0.6); s.scale.setScalar(0.55 + 0.25 * Math.sin(Math.PI * u)); s.material.opacity = Math.sin(Math.PI * u) * k; });
  S.reset = (m = 'day') => {
    for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.rotation.set(0, 0, 0); }
    S.theoPair.visible = false; S.starPair.visible = false; S.lantern.visible = false; S.basket.visible = false; S.binos.visible = false; S.stop.visible = false; S.dropMit.visible = false;
    S.lanternOn(0); S.burst([0, 0, 0], 1, 0); S.snowfall(null, 0, null, false); S.tree(1, 0);
    S.nightLamp.intensity = 0; S.dadLamp.intensity = 0; S.dadDoor.intensity = 0; S.fire(0, 0); S.wash(0, 0);
    S.knitMit.visible = false; S.lonely.visible = false; S.washMit.visible = false; S.needles.visible = false;
    S.hearts.forEach((s) => { s.visible = false; });
    S.setClock(9, 0);
    for (const c of S.handMits.keys()) S.mitts(c, null, null);
    S.mode(m);
  };
  S.reset('day');
  return S;
}
const heartTex = () => canvasTex(64, 64, (g) => {
  g.fillStyle = '#ff4a6a'; g.beginPath(); g.moveTo(32, 56); g.bezierCurveTo(4, 36, 6, 10, 22, 10); g.bezierCurveTo(28, 10, 32, 16, 32, 20);
  g.bezierCurveTo(32, 16, 36, 10, 42, 10); g.bezierCurveTo(58, 10, 60, 36, 32, 56); g.fill();
});
