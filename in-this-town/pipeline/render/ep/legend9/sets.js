// Sets for "Town Legends #9: The Paper Stars" (a longest-night legend, on the same snowy street as Town Legends #2).
// The street: Sam's house (the new kid; his bedroom window looks out over it), Mr. Gruber's house with its window box of
// roses, the neighbours, Mrs. Hollis's number nine, and at the east end, the last house on the street: Lucy's, with a big
// window, an armchair, a blanket and a table covered in paper stars. To the west, the square and the bakery. Paper stars
// for every doorstep (and hundreds for Lucy's), a little remote-control car with a star taped to its roof, its tracks in
// the snow, the remote, moving boxes, a lunchbox, a broom. Moods: snowy day, the longest night, a golden morning.
import * as THREE from 'three';
import { box, mat, geo, canvasTex, rng, clamp, lerp, rbox, glowSprite } from '/src/lib.js';
import { Character } from '/src/char.js';
import * as K from '/src/kit.js';

export const TOMH = [0, -14];       // Tom's house (centre); its front wall is at z = -8, the bedroom window in the middle
export const TOM_WIN = [0, -8];     // the bedroom window (x, z of the glass); sill at y 3, top at y 8
export const NINE = [8, 16];        // Mrs. Hollis's house, number nine (centre); front wall at z = 10, facing the street
export const NINE_DOOR = [10.5, 10];
export const SQUARE = [-90, 0];     // the town square
export const TREE = [-90, -6];
export const BAKERY = [-112, -14], FIRE = [-70, -14], BUSSTOP = [-90, 12];
export const SAMH = TOMH, SAM_WIN = TOM_WIN, SAM_DOOR = [5.6, -8];
export const GRUBER = [26, -14], GRUBER_DOOR = [30, -8], GRUBER_WIN = [24, -8];
export const LUCYH = [56, 16], LUCY_DOOR = [60, 10], LUCY_WIN = [53, 10];   // the last house on the street (south side)
export const BAKERY_DOOR = [BAKERY[0] + 5.8, BAKERY[1]];   // the shop's front is at z = BAKERY[1]
// every front door on the street: [x, z of the door, +1 = it faces +z (north side) / -1 = faces -z (south side)]
export const DOORS = [[-44, -8, 1], [-22, -8, 1], [5.6, -8, 1], [30, -8, 1], [-48, 10, -1], [-24, 10, -1], [10.5, 10, -1], [28, 10, -1], [60, 10, -1]];

const LOOK = {
  tom: { roblox: true, skin: 0xf3c9a2, hair: 0x8a5a2a, hairStyle: 'messy', shirt: 0x3a7bd5, jacket: 0x3ecf8e, pants: 0x34405e, jeans: true,
    sneakers: 0xffffff, sole: 0x2a2a2a, hat: 'beanie', hatColor: 0xd9303d, scale: 0.8 },
  hollis: { roblox: true, skin: 0xf0c8a8, hair: 0xd8d8dc, hairStyle: 'bun', shirt: 0xf4efe2, jacket: 0x7a4a8a, pants: 0x3a2f45, glasses: true,
    shoes: 0x3a2418, scale: 0.92 },
  man: { roblox: true, skin: 0xc68a5e, hair: 0x2a1c14, hairStyle: 'short', shirt: 0xf4efe2, jacket: 0x2f5d8a, pants: 0x2e2e38, hat: 'beanie', hatColor: 0xffd34d, shoes: 0x1e1e22, scale: 1.0 },
  woman: { roblox: true, skin: 0xf3c9a2, hair: 0x7a3e1e, hairStyle: 'long', shirt: 0xf4efe2, jacket: 0xd94a3d, pants: 0x3a2f45, shoes: 0x2a1c14, scale: 0.96 },
  sam: { roblox: true, skin: 0xe8b894, hair: 0x5a3a24, hairStyle: 'messy', shirt: 0xffd34d, jacket: 0xff8a3d, pants: 0x34405e, jeans: true,
    sneakers: 0x3a7bd5, sole: 0xffffff, hat: 'beanie', hatColor: 0x3ecf8e, scale: 0.78 },
  samPJ: { roblox: true, skin: 0xe8b894, hair: 0x5a3a24, hairStyle: 'messy', shirt: 0x6ac8ff, pants: 0x3a7bd5, slippers: 0x9a6a43, scale: 0.78 },
  lucy: { roblox: true, skin: 0xf3c9a2, hair: 0x6b3a1e, hairStyle: 'long', shirt: 0xffb6d0, jacket: 0xb68cf0, pants: 0x8a6ad0, slippers: 0xffffff,
    hat: 'headband', hatColor: 0xffd34d, scale: 0.76 },
  mom: { roblox: true, skin: 0xe8b894, hair: 0x5a3a24, hairStyle: 'ponytail', shirt: 0x3ecf8e, jacket: 0x2f5d8a, pants: 0x3a2f45, shoes: 0x2a1c14, scale: 0.96 },
  gruber: { roblox: true, skin: 0xf0c8a8, hair: 0xe4e4ec, hairStyle: 'bald', beard: 0xe4e4ec, glasses: true, shirt: 0xf4efe2, jacket: 0x6b4a2a,
    pants: 0x3a3a48, shoes: 0x2a1c14, scale: 0.98 },
  baker: { roblox: true, skin: 0x9c6a45, hair: 0x1f1a18, hairStyle: 'bun', shirt: 0xffffff, apron: 0xffb6d0, hat: 'chef', hatColor: 0xffffff,
    pants: 0x3a3a48, shoes: 0x2a1c14, scale: 0.96 },
  girl: { roblox: true, skin: 0x9c6a45, hair: 0x1f1a18, hairStyle: 'pigtails', shirt: 0xff6f91, jacket: 0xffd34d, pants: 0x34405e, sneakers: 0xb68cf0, scale: 0.74 },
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
const photoTex = () => canvasTex(256, 320, (g, w, h) => {
  g.fillStyle = '#7fb8e8'; g.fillRect(0, 0, w, h); g.fillStyle = '#f4f8ff'; g.fillRect(0, h * 0.7, w, h * 0.3);
  const fig = (x, s, shirt, hat) => {
    g.fillStyle = shirt; g.fillRect(x - 30 * s, h * 0.7 - 120 * s, 60 * s, 80 * s);
    g.fillStyle = '#f3c9a2'; g.fillRect(x - 24 * s, h * 0.7 - 172 * s, 48 * s, 48 * s);
    g.fillStyle = hat; g.fillRect(x - 26 * s, h * 0.7 - 184 * s, 52 * s, 18 * s);
    g.fillStyle = '#1c1a24'; g.fillRect(x - 12 * s, h * 0.7 - 156 * s, 6 * s, 8 * s); g.fillRect(x + 6 * s, h * 0.7 - 156 * s, 6 * s, 8 * s);
    g.lineWidth = 3 * s; g.strokeStyle = '#1c1a24'; g.beginPath(); g.arc(x, h * 0.7 - 140 * s, 10 * s, 0.2, Math.PI - 0.2); g.stroke();
    g.fillStyle = '#34405e'; g.fillRect(x - 28 * s, h * 0.7 - 40 * s, 24 * s, 40 * s); g.fillRect(x + 4 * s, h * 0.7 - 40 * s, 24 * s, 40 * s);
  };
  fig(90, 1.3, '#2f5d8a', '#6b3a1e'); fig(180, 0.9, '#3ecf8e', '#d9303d');
  g.fillStyle = '#ffffff'; g.font = '900 30px Montserrat'; g.textAlign = 'center'; g.fillText('ME + DAD', w / 2, 40);
});
const plaqueTex = (t) => canvasTex(128, 128, (g, w, h) => {
  g.fillStyle = '#2f3a5a'; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = '#e8c86a'; g.stroke();
  g.fillStyle = '#e8c86a'; g.font = '900 72px "DejaVu Serif"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 64, 68);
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
// a snowman with stick arms (userData.armR waves) and a scarf; lumpy = the one a kid built
export function makeSnowman(p, { scarf = 0x2f8fd6, hat = true, lumpy = false, s = 1 } = {}) {
  const g = new THREE.Group(); g.scale.setScalar(s); p.add(g);
  const sm = mat(0xf6f9ff, { roughness: 0.8 });
  const balls = lumpy ? [[1.45, 1.3, 1.08], [1.05, 3.3, 0.94], [0.8, 4.85, 1.1]] : [[1.7, 1.5, 1], [1.25, 3.9, 1], [0.9, 5.7, 1]];
  balls.forEach(([r, y, sq], i) => { const b = new THREE.Mesh(geo('smb' + r, () => new THREE.SphereGeometry(r, 24, 18)), sm); b.position.set(lumpy ? (i - 1) * 0.12 : 0, y, 0); b.scale.set(sq, 1 / sq, 1); b.castShadow = true; g.add(b); });
  const hy = balls[2][1];
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.75, 10), mat(0xf28c28)); nose.rotation.x = Math.PI / 2; nose.position.set(lumpy ? 0.12 : 0, hy, balls[2][0] + 0.3); if (lumpy) nose.rotation.z = 0.3; g.add(nose);
  for (const sx of [-0.3, 0.3]) box(g, 0.14, 0.14, 0.1, 0x1a1a1e, sx + (lumpy ? 0.1 : 0), hy + (lumpy && sx > 0 ? 0.32 : 0.25), balls[2][0] * 0.94, { r: 0.04 });
  for (let k = 0; k < 5; k++) { const a = -0.6 + k * 0.3; box(g, 0.1, 0.1, 0.08, 0x1a1a1e, Math.sin(a) * 0.45 + (lumpy ? 0.1 : 0), hy - 0.3 - Math.cos(a) * 0.12 + (lumpy ? k * 0.03 : 0), balls[2][0] * 0.9, { r: 0.03 }); }
  if (hat) { box(g, 1.2, 0.12, 1.2, 0x1a1a1e, 0, hy + balls[2][0] * 0.85, 0, { r: 0.03 }); box(g, 0.8, 0.8, 0.8, 0x1a1a1e, 0, hy + balls[2][0] * 0.85 + 0.45, 0, { r: 0.04 }); }
  else { const bb = box(g, 0.9, 0.5, 0.9, 0xd9303d, 0, hy + balls[2][0] * 0.8, 0, { r: 0.2 }); bb.rotation.z = 0.25; }
  box(g, balls[1][0] * 1.55, 0.35, balls[1][0] * 1.55, scarf, 0, balls[1][1] + balls[1][0] * 0.82, 0, { r: 0.12 });
  const tail = box(g, 0.4, 1.2, 0.16, scarf, 0.45, balls[1][1] + balls[1][0] * 0.3, balls[1][0] * 0.85, { r: 0.06 }); tail.rotation.z = 0.12;
  for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(geo('coal', () => new THREE.SphereGeometry(0.12, 8, 6)), mat(0x1a1a1e)); b.position.set(0, balls[1][1] + 0.5 - k * 0.5, balls[1][0] * 0.98); g.add(b); }
  const stick = mat(0x5a3a24, { roughness: 0.9 });
  const arm = (side) => {
    const pv = new THREE.Group(); pv.position.set(side * balls[1][0] * 0.9, balls[1][1] + 0.2, 0); g.add(pv);
    const st = new THREE.Mesh(geo('stick', () => { const c = new THREE.CylinderGeometry(0.06, 0.08, 2.2, 6); c.translate(0, 1.1, 0); return c; }), stick); st.rotation.z = -side * 1.0; pv.add(st);
    const tw = new THREE.Mesh(geo('twig', () => { const c = new THREE.CylinderGeometry(0.04, 0.05, 0.6, 5); c.translate(0, 0.3, 0); return c; }), stick); tw.position.set(side * 1.35, 1.6, 0); tw.rotation.z = -side * 0.2; pv.add(tw);
    return pv;
  };
  g.userData.armR = arm(1); g.userData.armL = arm(-1);
  return g;
}
function sledge(p) {
  const g = new THREE.Group(); p.add(g);
  const wd = 0xb5602a;
  for (const sz of [-1.2, 1.2]) { box(g, 5.2, 0.22, 0.22, 0x8a8f98, 0, 0.15, sz, { r: 0.08 }); const tip = box(g, 0.22, 0.9, 0.22, 0x8a8f98, 2.65, 0.5, sz, { r: 0.08 }); tip.rotation.z = 0.6; box(g, 0.25, 0.6, 0.25, wd, -1.6, 0.5, sz, { r: 0.05 }); box(g, 0.25, 0.6, 0.25, wd, 1.4, 0.5, sz, { r: 0.05 }); }
  for (let k = 0; k < 6; k++) box(g, 0.7, 0.16, 3.0, wd, -2 + k * 0.8, 0.85, 0, { r: 0.05 });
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
// a snowy house with a pitched roof; its front wall (facing +z in local space) has a door and a big window with a
// see-through pane; the room behind is lit warm; opt. curtains (userData.curtains) that slide open
function house(p, { x, z, ry = 0, W = 18, D = 12, H = 10, wall = 0xd9b48a, roof = 0xf6f9ff, door = 0x8a1f2a, num = null, winX = 0, doorX = 5.5, curtains = false, room = 0xf3d9a8, store, glow = null }) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  const fz = D / 2, wm = mat(wall, { roughness: 0.85 });
  // front wall, built around the window hole (window: x winX±2.6, y 3..8) and the door (doorX±1.4, 0..6.4)
  const wx0 = winX - 2.6, wx1 = winX + 2.6, dx0 = doorX - 1.4, dx1 = doorX + 1.4;
  const seg = (a, b, y0, y1) => { if (b - a > 0.01 && y1 - y0 > 0.01) box(g, b - a, y1 - y0, 0.5, wall, (a + b) / 2, (y0 + y1) / 2, fz, { r: 0.02, material: wm }); };
  { let cx = -W / 2;
    for (const [a, b, y0, y1] of [[wx0, wx1, 2.2, 7.2], [dx0, dx1, 0, 6.4]].sort((m, n) => m[0] - n[0])) { seg(cx, a, 0, H); seg(a, b, 0, y0); seg(a, b, y1, H); cx = b; }
    seg(cx, W / 2, 0, H); }
  // the other walls, the floor and the ceiling
  box(g, W, H, 0.5, wall, 0, H / 2, -fz, { material: wm }); box(g, 0.5, H, D, wall, -W / 2, H / 2, 0, { material: wm }); box(g, 0.5, H, D, wall, W / 2, H / 2, 0, { material: wm });
  const inner = mat(room, { roughness: 0.9 });
  box(g, W - 0.6, 0.2, D - 0.6, 0x9a6a43, 0, 0.1, 0); box(g, W - 0.6, 0.3, D - 0.6, room, 0, H - 0.15, 0, { material: inner });
  box(g, W - 1, H - 0.6, 0.1, room, 0, H / 2, -fz + 0.32, { material: inner });
  // the roof: a snowy prism, and a chimney
  // a triangular prism along x, apex up: the cylinder's axis (y) goes to x, its +z apex to +y
  const RQ = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0)));
  const r1 = (D / 2 + 1.2) / 0.866, r2 = (D / 2 + 1.4) / 0.866;
  const rf = new THREE.Mesh(new THREE.CylinderGeometry(r1, r1, W + 1.6, 3, 1), mat(0x8a3a2a, { roughness: 0.8, flatShading: true }));
  rf.quaternion.copy(RQ); rf.scale.set(1, 1, 0.5); rf.position.set(0, H + 0.25 * r1, 0); rf.castShadow = true; g.add(rf);
  const sn = new THREE.Mesh(new THREE.CylinderGeometry(r2, r2, W + 1.8, 3, 1), mat(roof, { roughness: 0.85, flatShading: true }));
  sn.quaternion.copy(RQ); sn.scale.set(1, 1, 0.5); sn.position.set(0, H + 0.25 * r2 + 0.35, 0); sn.castShadow = true; g.add(sn);
  box(g, 1.6, 5, 1.6, 0x8a4a3a, -W / 2 + 3.5, H + 4.5, -1.5, { r: 0.05 }); box(g, 1.9, 0.5, 1.9, 0xf6f9ff, -W / 2 + 3.5, H + 7.1, -1.5, { r: 0.15 });
  // the window: frame, sill with snow, the glass; the door with a wreath; the number
  const fr = 0xf6f0e4;
  box(g, 5.6, 0.3, 0.7, fr, winX, 2.2, fz + 0.1); box(g, 5.6, 0.3, 0.7, fr, winX, 7.2, fz + 0.1); box(g, 0.3, 5.3, 0.7, fr, wx0, 4.7, fz + 0.1); box(g, 0.3, 5.3, 0.7, fr, wx1, 4.7, fz + 0.1);
  box(g, 6.2, 0.35, 1.2, 0xf6f9ff, winX, 1.95, fz + 0.5, { r: 0.12 });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5), new THREE.MeshStandardMaterial({ color: 0xcfe4ff, transparent: true, opacity: 0.12, roughness: 0.05, metalness: 0.2, depthWrite: false }));
  glass.position.set(winX, 4.7, fz + 0.02); glass.renderOrder = 5; g.add(glass);
  box(g, 2.8, 6.4, 0.3, door, doorX, 3.2, fz + 0.05, { r: 0.05 });
  box(g, 0.25, 0.25, 0.3, 0xe8c86a, doorX + 0.9, 3.2, fz + 0.25, { r: 0.1 });
  const wr = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.22, 8, 18), mat(0x2f6b3a, { roughness: 0.8 })); wr.position.set(doorX, 4.9, fz + 0.3); g.add(wr);
  box(g, 0.4, 0.3, 0.1, 0xd9303d, doorX, 4.35, fz + 0.5, { r: 0.05 });
  if (num) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshStandardMaterial({ map: plaqueTex(num), roughness: 0.5 })); pl.position.set(doorX, 7.0, fz + 0.32); g.add(pl); }
  // a warm light inside, lit at night
  const lamp = new THREE.PointLight(0xffc880, 0, 26, 1.5); lamp.position.set(winX, 7, 0); g.add(lamp);
  // fairy lights along the eaves
  fairyLights(g, [-W / 2, H + 0.2, fz + 0.4], [W / 2, H + 0.2, fz + 0.4], 26, store, 0.45, Math.abs(x) | 0);
  const out = { g, lamp, glass, fz, winX, doorX };
  if (glow) {   // neighbours: a warm card behind the glass instead of a real light
    const gm = new THREE.MeshStandardMaterial({ color: 0x3a3040, emissive: new THREE.Color(0xffc878), emissiveIntensity: 0 });
    const gp = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5), gm); gp.position.set(winX, 4.7, fz - 0.4); g.add(gp); glow.push(gm);
  }
  if (curtains) {
    const cm = mat(0xb04050, { roughness: 0.9, side: THREE.DoubleSide });
    out.curtains = [-1, 1].map((sd) => { const c = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 5.1), cm); c.position.set(winX + sd * 1.3, 4.7, fz - 0.15); g.add(c); return c; });
    out.setCurtains = (k) => out.curtains.forEach((c, i) => { const sd = i ? 1 : -1; c.scale.x = lerp(1, 0.28, k); c.position.x = winX + sd * lerp(1.3, 2.25, k); });
  }
  return out;
}

// ---------- the paper stars ----------
const STAR_COLS = [0xfff1a8, 0xffc8dc, 0xc8e2ff, 0xfdf8e8, 0xd4f0c0, 0xffd8a8];
const starGeo = () => geo('pstar', () => {
  const s = new THREE.Shape();
  for (let k = 0; k < 10; k++) { const r = k % 2 ? 0.21 : 0.5, a = Math.PI / 2 + k * Math.PI / 5; (k ? s.lineTo : s.moveTo).call(s, Math.cos(a) * r, Math.sin(a) * r); }
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1 });
  g.translate(0, 0, -0.025); return g;
});
// the little remote-control car: red body, a blue cabin, fat wheels, an antenna with a blinking light, headlights
function rcCar(p) {
  const g = new THREE.Group(); p.add(g);
  box(g, 1.5, 0.42, 0.95, 0xd9303d, 0, 0.5, 0, { r: 0.12 });
  box(g, 0.8, 0.38, 0.8, 0x2f5d8a, -0.15, 0.88, 0, { r: 0.1 });
  box(g, 0.05, 0.28, 0.66, 0xcfe4ff, 0.26, 0.88, 0, { r: 0.02 });
  for (const [x, z] of [[0.48, 0.5], [0.48, -0.5], [-0.5, 0.5], [-0.5, -0.5]]) {
    const wl = new THREE.Mesh(geo('rcw', () => new THREE.CylinderGeometry(0.27, 0.27, 0.24, 14)), mat(0x1e1e24, { roughness: 0.8 }));
    wl.rotation.x = Math.PI / 2; wl.position.set(x, 0.27, z); g.add(wl);
    const hub = new THREE.Mesh(geo('rch', () => new THREE.CylinderGeometry(0.12, 0.12, 0.26, 10)), mat(0xd8d8e0)); hub.rotation.x = Math.PI / 2; hub.position.set(x, 0.27, z); g.add(hub);
  }
  const ant = new THREE.Mesh(geo('rca', () => new THREE.CylinderGeometry(0.02, 0.02, 1.1, 6)), mat(0x2a2a30)); ant.position.set(-0.6, 1.2, 0.3); g.add(ant);
  const bulbM = new THREE.MeshStandardMaterial({ color: 0xff3030, emissive: new THREE.Color(0xff2020), emissiveIntensity: 2 });
  const bulb = new THREE.Mesh(geo('rcb', () => new THREE.SphereGeometry(0.08, 8, 6)), bulbM); bulb.position.set(-0.6, 1.78, 0.3); g.add(bulb);
  const glowM = new THREE.SpriteMaterial({ map: glowSprite(), color: 0xff3030, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const glow = new THREE.Sprite(glowM); glow.position.copy(bulb.position); glow.scale.set(1.1, 1.1, 1); g.add(glow);
  const hlM = new THREE.SpriteMaterial({ map: glowSprite(), color: 0xfff0b0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  for (const z of [0.3, -0.3]) {
    box(g, 0.06, 0.14, 0.18, 0xfff6c8, 0.76, 0.55, z, { r: 0.03, matOpts: { emissive: new THREE.Color(0xfff0b0), emissiveIntensity: 1.5 } });
    const hl = new THREE.Sprite(hlM); hl.position.set(0.85, 0.55, z); hl.scale.set(0.8, 0.8, 1); g.add(hl);
  }
  const beam = new THREE.SpotLight(0xfff0c0, 0, 14, 0.5, 0.6, 1.2); beam.position.set(0.8, 0.6, 0); g.add(beam); g.add(beam.target); beam.target.position.set(6, 0, 0);
  const star = new THREE.Mesh(starGeo(), new THREE.MeshStandardMaterial({ color: 0xfff1a8, emissive: new THREE.Color(0xffe070), emissiveIntensity: 0.35, roughness: 0.85 }));
  star.scale.setScalar(1.2); star.position.set(-0.15, 1.62, 0); star.rotation.y = Math.PI / 2; g.add(star);
  box(g, 0.32, 0.06, 0.04, 0xf4efe2, -0.15, 1.12, 0.05, { r: 0.01 });   // the tape
  g.userData = { bulbM, glowM, beam, star, hlM };
  return g;
}

export function makeTown() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { top: 0x9fb6d0, bottom: 0xe6eefa, fog: 0xdfe7f2, near: 90, far: 520, sun: 2.0, hemi: 1.3, shadow: 50 }));
  S.sky.visible = false;
  const skyM = new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), skyM));
  const SKY = { day: skyTex('#8fa8c8', '#c8d6e6', '#eef2f8'), night: skyTex('#060a1c', '#101a3a', '#24305a'), morning: skyTex('#5a8fd8', '#a8c8ee', '#ffd8a8') };
  // stars and a moon for the night sky
  const starM = new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false });
  { const r = rng(8), n = 600, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, e = 0.12 + r() * 1.2; pos[i * 3] = Math.cos(a) * Math.cos(e) * 1400; pos[i * 3 + 1] = Math.sin(e) * 1400; pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * 1400; }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); scene.add(new THREE.Points(gg, starM)); }
  const moon = new THREE.Mesh(new THREE.SphereGeometry(30, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff6dc, fog: false })); moon.position.set(-300, 520, 1100); scene.add(moon);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ map: snowTex(), roughness: 0.92 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  // the street: packed snow with tyre tracks, and snowbanks
  const road = new THREE.Mesh(new THREE.PlaneGeometry(400, 10), mat(0xd6dde8, { roughness: 0.8 })); road.rotation.x = -Math.PI / 2; road.position.set(-60, 0.02, 0); road.receiveShadow = true; scene.add(road);
  for (const tz of [-2.2, 2.2]) { const tr = new THREE.Mesh(new THREE.PlaneGeometry(400, 0.9), mat(0xb8c2d0, { roughness: 0.8 })); tr.rotation.x = -Math.PI / 2; tr.position.set(-60, 0.03, tz); scene.add(tr); }
  const br = rng(17);
  for (let i = 0; i < 70; i++) { const m = new THREE.Mesh(geo('mound', () => new THREE.SphereGeometry(1, 14, 10)), mat(0xf6f9ff, { roughness: 0.9 })); const sx = 1.2 + br() * 2; m.scale.set(sx, 0.4 + br() * 0.35, 0.8 + br() * 0.6); m.position.set(-200 + i * 5.6, 0, i % 2 ? -5.8 : 5.8); if (Math.abs(m.position.x) < 4 && m.position.z < 0) continue; m.receiveShadow = true; scene.add(m); }

  S.fairy = []; S.winGlow = [];
  S.noSnow = [[-9, 9, -20, -8], [-1, 17, 10, 22], [-34, -18, -20, -8], [18, 34, -20, -8], [-28, -12, 10, 22], [24, 40, 10, 22], [-56, -40, -20, -8], [-52, -36, 10, 22]];
  // Tom's house and number nine across the road
  S.tomH = house(scene, { x: TOMH[0], z: TOMH[1], W: 18, D: 12, H: 10, wall: 0xd9b48a, door: 0x2f5d8a, winX: 0, doorX: 5.6, room: 0xbcd8f0, store: S.fairy });
  S.nine = house(scene, { x: NINE[0], z: NINE[1], ry: Math.PI, W: 18, D: 12, H: 10, wall: 0xe8c8c8, door: 0x2f6b3a, num: '9', winX: 2.5, doorX: -2.5, curtains: true, room: 0xf3d9a8, store: S.fairy });
  // neighbours along the street
  for (const [x, z, ry, wall, door] of [[-26, -14, 0, 0xbfe0f0, 0xd94a3d], [26, -14, 0, 0xf6e0b0, 0x2f8f5a], [-20, 16, Math.PI, 0xd8c8f0, 0x2f5d8a], [32, 16, Math.PI, 0xc8e8c8, 0x8a1f2a], [-48, -14, 0, 0xf0d0b0, 0x2f5d8a], [-44, 16, Math.PI, 0xe0e8f6, 0xd94a3d]])
    house(scene, { x, z, ry, W: 16, D: 12, H: 9, wall, door, winX: -2, doorX: 4, store: S.fairy, glow: S.winGlow });
  for (const x of [-12, 14, -36, 40]) K.lampPost(scene, x, -6.4);
  S.lampLights = [-12, 14, -36].map((x) => { const l = new THREE.PointLight(0xffc070, 0, 30, 1.4); l.position.set(x, 9, -5.8); scene.add(l); return l; });
  for (const [x, z, s] of [[-58, -28, 1.1], [52, -26, 1.2], [-30, -32, 1.0], [12, -34, 1.3], [44, 30, 1.0], [-6, 34, 1.2], [-60, 32, 1.1], [24, 36, 0.9]]) snowyPine(scene, x, z, s);
  K.mountains(scene, { r0: 700, r1: 950, n: 26 });

  // the square: the big tree with lights and a star, the bakery, the fire station, the bus stop
  { const t = snowyPine(scene, TREE[0], TREE[1], 1.5);
    const tr = rng(41);
    for (let k = 0; k < 70; k++) { const c = LIGHT_COLS[k % LIGHT_COLS.length]; const m = new THREE.MeshStandardMaterial({ color: c, emissive: new THREE.Color(c), emissiveIntensity: 0.3 }); S.fairy.push(m);
      const y = 3 + tr() * 16, rr = (1 - (y - 3) / 18) * 5.6 + 0.3, a = tr() * Math.PI * 2;
      const b = new THREE.Mesh(geo('treeLight', () => new THREE.SphereGeometry(0.3, 8, 6)), m); b.position.set(Math.cos(a) * rr, y, Math.sin(a) * rr); t.add(b); }
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(1.0), new THREE.MeshStandardMaterial({ color: 0xffe080, emissive: new THREE.Color(0xffd040), emissiveIntensity: 0.6 })); star.position.y = 21.5; star.scale.set(1, 1.3, 0.4); t.add(star); S.fairy.push(star.material); }
  K.shop(scene, { x: BAKERY[0], z: BAKERY[1], W: 16, H: 15, D: 14, wall: 0xf0dcc0, awning: [0x8a5a2a, 0xf4efe2], sign: 'BAKERY', signBg: '#8a5a2a', signFg: '#f4efe2' });
  K.shop(scene, { x: FIRE[0], z: FIRE[1], W: 18, H: 16, D: 14, wall: 0xc4362e, awning: [0xf4efe2, 0xc4362e], sign: 'FIRE STATION', signBg: '#f4efe2', signFg: '#c4362e' });
  box(scene, 7, 6.2, 0.3, 0xe8e0d0, FIRE[0] - 3, 3.1, FIRE[1] + 0.2);   // the big garage door
  for (let k = 0; k < 5; k++) box(scene, 7, 0.12, 0.35, 0xb8b0a0, FIRE[0] - 3, 0.8 + k * 1.2, FIRE[1] + 0.3);
  { const g = new THREE.Group(); g.position.set(BUSSTOP[0], 0, BUSSTOP[1]); g.rotation.y = Math.PI; scene.add(g);
    for (const sx of [-3.4, 3.4]) box(g, 0.25, 6, 0.25, 0x5a6270, sx, 3, -1.2);
    box(g, 7.4, 4.5, 0.15, 0xcfe4ff, 0, 3.6, -1.3, { matOpts: { transparent: true, opacity: 0.35 } });
    box(g, 8, 0.35, 3.2, 0x5a6270, 0, 6.1, 0, { r: 0.05 }); box(g, 8.2, 0.4, 3.4, 0xf6f9ff, 0, 6.45, 0, { r: 0.15 });
    box(g, 6, 0.3, 1.0, 0x9a6a43, 0, 1.8, -0.6); K.signBoard(g, ['BUS'], 3.0, 7.6, 0, 1.6, 1.0, { bg: '#2f5d8a', fg: '#ffffff' }); }
  for (const x of [-100, -80]) K.bench(scene, x, -3.5, 0, 0x9a6a43);
  for (const x of [-104, -76]) K.lampPost(scene, x, 6);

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
      const near = (x - cp.x) ** 2 + (yy - cp.y) ** 2 + (z - cp.z) ** 2 < 6.0;
      const inside = S.noSnow.some(([x0, x1, z0, z1]) => x > x0 && x < x1 && z > z0 && z < z1);
      M4.makeTranslation(x, near || inside ? -200 : yy, z);
      flakes.setMatrixAt(i, M4);
    });
    flakes.instanceMatrix.needsUpdate = true;
  };

  // the snowmen, the sledge and its rope, Tom's blanket, the photo of Dad, the note
  S.snowman = makeSnowman(scene, { scarf: 0x2f8fd6 });
  S.snowman2 = makeSnowman(scene, { scarf: 0xd9303d, hat: false, lumpy: true, s: 0.78 });
  S.sledge = sledge(scene);
  S.rope = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 6), mat(0xc8a060)); scene.add(S.rope);
  S.ropeTo = (a, b) => { S.rope.visible = true; const d = new THREE.Vector3().subVectors(b, a); S.rope.position.copy(a).addScaledVector(d, 0.5); S.rope.scale.set(1, d.length(), 1); S.rope.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); };
  S.note = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.7), mat(0xfdf8e8, { side: THREE.DoubleSide })); S.snowman2.add(S.note); S.note.position.set(0, 3.25, 1.1); S.note.rotation.x = -0.12;
  S.noteTex = canvasTex(256, 200, (g, w, h) => { g.fillStyle = '#fdf8e8'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a3a8a'; g.font = '700 30px "DejaVu Sans"'; g.textAlign = 'center';
    ['NOW YOU', 'HAVE SOMEONE', 'TO WAVE TO', '♥ TOM'].forEach((t, i) => { g.save(); g.translate(w / 2, 46 + i * 44); g.rotate((i % 2 ? 1 : -1) * 0.05); g.fillText(t, 0, 0); g.restore(); }); });
  S.note.material.map = S.noteTex; S.note.material.needsUpdate = true;
  // in Tom's room: his bed, the windowsill photo of Dad, a clock
  { const g = S.tomH.g;
    box(g, 6, 1.6, 9, 0x2f5d8a, -5.5, 0.8, -1.5, { r: 0.2 }); box(g, 5.8, 0.6, 8.6, 0xf4f8ff, -5.5, 1.85, -1.5, { r: 0.25 }); box(g, 2.4, 0.6, 1.6, 0xffffff, -5.5, 2.3, -5.0, { r: 0.25 });
    S.duvet = box(g, 5.9, 0.4, 5.6, 0xd9303d, -5.5, 2.25, 0.2, { r: 0.18 });
    const ph = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.5), new THREE.MeshStandardMaterial({ map: photoTex(), roughness: 0.6 }));
    box(g, 1.45, 1.75, 0.12, 0x8a5a3a, -1.7, 3.25, 5.2, { r: 0.04 }); ph.position.set(-1.7, 3.25, 5.13); ph.rotation.y = Math.PI; g.add(ph);
    box(g, 6, 0.3, 1.0, 0xf6f0e4, 0, 2.2, 5.3);   // the inside sill
    box(g, 1.8, 0.8, 1.5, 0x9a6a43, 0.3, 0.6, 4.6, { r: 0.08 });   // the stool Tom stands on at the window
    S.photo = ph; }
  S.blanket = box(scene, 2.6, 2.6, 1.6, 0xffd34d, 0, 0, 0, { r: 0.5 }); S.blanket.visible = false;
  S.spot = new THREE.Mesh(new THREE.RingGeometry(1.2, 1.9, 32), mat(0x8fa2c0, { roughness: 0.9 })); S.spot.rotation.x = -Math.PI / 2; scene.add(S.spot); S.spot.visible = false;
  S.ball = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), mat(0xf6f9ff, { roughness: 0.85 })); S.ball.castShadow = true; scene.add(S.ball); S.ball.visible = false;

  // ---------- people ----------
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.tom = mk('tom', LOOK.tom); S.hollis = mk('hollis', LOOK.hollis); S.man = mk('man', LOOK.man); S.woman = mk('woman', LOOK.woman); S.girl = mk('girl', LOOK.girl);
  // Mrs. Hollis's shawl and long skirt
  box(S.hollis.torso, 2.5, 0.5, 1.4, 0xd8c0a0, 0, 1.95, 0, { r: 0.18 });
  { const sk = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.5, 1.5, 16), mat(0x5a3a6a, { roughness: 0.9 })); sk.position.y = 1.75; S.hollis.body.add(sk); }
  for (const c of [S.tom, S.man, S.woman, S.girl]) { box(c.torso, 2.25, 0.42, 1.25, c === S.tom ? 0xd9303d : 0xf4efe2, 0, 2.02, 0, { r: 0.14 }); }
  S.burst = K.sparkle(scene, 0xfff1b0);

  // ---------- Legend #9 ----------
  S.sam = mk('sam', LOOK.sam); S.samPJ = mk('samPJ', LOOK.samPJ); S.lucy = mk('lucy', LOOK.lucy); S.mom = mk('mom', LOOK.mom);
  S.gruber = mk('gruber', LOOK.gruber); S.baker = mk('baker', LOOK.baker);
  box(S.sam.torso, 2.25, 0.42, 1.25, 0x3ecf8e, 0, 2.02, 0, { r: 0.14 });   // Sam's scarf
  box(S.gruber.torso, 2.25, 0.42, 1.25, 0x8a1f2a, 0, 2.02, 0, { r: 0.14 });
  // Lucy's house, the last one on the street: a big window with curtains, the warm room
  S.lucyH = house(scene, { x: LUCYH[0], z: LUCYH[1], ry: Math.PI, W: 18, D: 12, H: 10, wall: 0xf6d6e4, door: 0x6b3a8a, winX: 3, doorX: -4, curtains: true, room: 0xffe2c4, store: S.fairy });
  S.noSnow.push([46, 66, 10, 22]);
  { const g = S.lucyH.g;
    // the armchair facing the window, the blanket, the side table covered in stars, a lamp, a mug, a box of tissues
    box(g, 3.2, 1.3, 2.8, 0xd9706a, 4.4, 0.85, 3.4, { r: 0.25 }); box(g, 3.2, 2.6, 0.8, 0xd9706a, 4.4, 2.4, 2.1, { r: 0.25 });
    box(g, 0.7, 1.9, 2.8, 0xc85a56, 2.8, 1.3, 3.4, { r: 0.22 }); box(g, 0.7, 1.9, 2.8, 0xc85a56, 6.0, 1.3, 3.4, { r: 0.22 });
    S.blanketL = box(g, 2.6, 0.5, 2.2, 0xfff1a8, 4.4, 2.2, 4.3, { r: 0.24 }); box(g, 2.6, 1.4, 0.4, 0xfff1a8, 4.4, 1.4, 5.3, { r: 0.18, material: S.blanketL.material });
    const tg = new THREE.Group(); tg.position.x = 1.3; g.add(tg);
    box(tg, 2.2, 0.18, 1.8, 0x9a6a43, 0.0, 2.4, 4.4, { r: 0.05 }); for (const [x, z] of [[-0.95, 3.7], [0.95, 3.7], [-0.95, 5.1], [0.95, 5.1]]) box(tg, 0.16, 2.3, 0.16, 0x7a4a2a, x, 1.15, z);
    const lp = box(tg, 0.7, 0.12, 0.7, 0x5a5a68, -0.9, 2.55, 3.9, { r: 0.05 }); box(tg, 0.1, 1.2, 0.1, 0x5a5a68, -0.9, 3.15, 3.9);
    box(tg, 1.0, 0.7, 1.0, 0xfff1d0, -0.9, 3.9, 3.9, { r: 0.1, matOpts: { emissive: new THREE.Color(0xffd890), emissiveIntensity: 0.9 } });
    box(tg, 0.4, 0.5, 0.4, 0x6ac8ff, 0.95, 2.75, 3.85, { r: 0.08 });
    box(tg, 0.8, 0.45, 0.5, 0xf4efe2, -0.2, 2.72, 5.0, { r: 0.05 });   // paper
    for (const [x, c] of [[0.3, 0xd9303d], [0.45, 0x3a7bd5], [0.6, 0x3ecf8e]]) box(tg, 0.06, 0.06, 0.6, c, x, 2.53, 4.9);
    S.tableStars = [];
    const tr = rng(23);
    for (let k = 0; k < 26; k++) {
      const m = new THREE.Mesh(starGeo(), mat(STAR_COLS[k % STAR_COLS.length], { roughness: 0.85 }));
      m.scale.setScalar(0.55 + tr() * 0.2); m.position.set(-0.85 + tr() * 1.7, 2.54 + (k > 16 ? 0.06 : 0.03), 3.7 + tr() * 1.4);
      m.rotation.set(-Math.PI / 2, 0, tr() * 6.3); tg.add(m); S.tableStars.push(m);
    }
    // a little calendar with the days crossed off, a get-well card
    const cal = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.9), new THREE.MeshStandardMaterial({ map: canvasTex(128, 152, (c, w, h) => {
      c.fillStyle = '#fdf8e8'; c.fillRect(0, 0, w, h); c.fillStyle = '#d9303d'; c.fillRect(0, 0, w, 30); c.fillStyle = '#fff'; c.font = '900 20px Montserrat'; c.textAlign = 'center'; c.fillText('DECEMBER', w / 2, 22);
      c.strokeStyle = '#d9303d'; c.lineWidth = 3;
      for (let i = 0; i < 28; i++) { const x = 10 + (i % 7) * 16.5, y = 40 + Math.floor(i / 7) * 26; c.strokeRect(x, y, 14, 20); if (i < 20) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 14, y + 20); c.moveTo(x + 14, y); c.lineTo(x, y + 20); c.stroke(); } }
    }), roughness: 0.8 }));
    cal.position.set(1.0, 5.8, -5.5); g.add(cal);
  }
  S.lucyFill = new THREE.PointLight(0xffd8a8, 0, 14, 2); S.lucyFill.position.set(52.6, 6.6, 10.6); scene.add(S.lucyFill);
  S.lucyPorch = new THREE.PointLight(0xffd090, 0, 14, 1.6); S.lucyPorch.position.set(60, 7.4, 8.6); scene.add(S.lucyPorch);
  K.lampPost(scene, 63.5, 6.2);
  for (const [x, z] of [[63.5, 6.6], [40, -5.8]]) { const l = new THREE.PointLight(0xffc070, 0, 30, 1.4); l.position.set(x, 9, z); scene.add(l); S.lampLights.push(l); }
  // Mr. Gruber's window box of roses
  { const [wx, wz] = GRUBER_WIN;
    box(scene, 5.4, 0.8, 1.0, 0x8a5a3a, wx, 2.2, wz + 0.7, { r: 0.08 });
    const rr = rng(4);
    for (let k = 0; k < 11; k++) {
      const x = wx - 2.3 + k * 0.46 + (rr() - 0.5) * 0.1;
      box(scene, 0.5, 0.5, 0.5, 0x2f6b3a, x, 2.75 + rr() * 0.15, wz + 0.7 + (rr() - 0.5) * 0.3, { r: 0.2 });
      if (k % 2 === 0) { const b = new THREE.Mesh(geo('rose', () => new THREE.SphereGeometry(0.26, 10, 8)), mat(0xd9303d, { roughness: 0.6 })); b.position.set(x, 3.15 + rr() * 0.2, wz + 0.75); b.scale.y = 0.8; scene.add(b); }
    }
  }
  // the paper stars: a pool, placed shot by shot
  S.starM = STAR_COLS.map((c) => new THREE.MeshStandardMaterial({ color: c, emissive: new THREE.Color(c), emissiveIntensity: 0.0, roughness: 0.85 }));
  S.stars = Array.from({ length: 360 }, (_, i) => { const m = new THREE.Mesh(starGeo(), S.starM[i % S.starM.length]); m.visible = false; m.castShadow = true; scene.add(m); return m; });
  S.starsOff = () => S.stars.forEach((m) => { m.visible = false; });
  S.placeStar = (i, x, y, z, ry = 0, s = 1, rx = 0, rz = 0) => { const m = S.stars[i]; m.visible = s > 0.01; m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.scale.setScalar(Math.max(0.001, s)); return m; };
  // a star leaning on every doorstep (dir +1: the door faces +z)
  S.doorStars = (n = DOORS.length, s = 1, skip = [8]) => DOORS.slice(0, n).forEach(([x, z, d], k) => { if (!skip.includes(k)) S.placeStar(k, x + 0.6, 0.62 * s, z + d * 0.55, d > 0 ? 0 : Math.PI, s * 1.25, d * -0.18); });
  // the hundreds for Lucy: on her doorstep, the path, the snowbanks, the sill and all over her front wall
  { const r = rng(91); S.lucySpots = [];
    for (let k = 0; k < 330; k++) {
      const f = r();
      if (f < 0.42) S.lucySpots.push([46 + r() * 20, 0.12, 2.6 + r() * 6.8, r() * 6.3, 0.8 + r() * 0.5, -Math.PI / 2 + (r() - 0.5) * 0.6, r() * 6.3]);   // lying in the snow
      else if (f < 0.55) S.lucySpots.push([46 + r() * 20, 0.55, 3 + r() * 6, Math.PI + (r() - 0.5) * 0.8, 0.9 + r() * 0.5, -0.25, (r() - 0.5) * 0.5]);   // standing up in the snow
      else S.lucySpots.push([47.5 + r() * 17, 0.8 + r() * 8.6, 9.68 - r() * 0.04, Math.PI, 0.8 + r() * 0.45, 0, r() * 6.3]);   // taped to the wall
    }
    // keep the window and the door clear
    S.lucySpots = S.lucySpots.filter(([x, y, z]) => !(z > 9.5 && ((Math.abs(x - LUCY_WIN[0]) < 3.0 && y > 2.0 && y < 7.4) || (Math.abs(x - LUCY_DOOR[0]) < 1.6 && y < 6.6)))); }
  S.lucyStars = (n, T = 0, t0 = 0) => S.lucySpots.slice(0, n).forEach(([x, y, z, ry, s, rx, rz], k) => S.placeStar(20 + k, x, y, z, ry, s, rx, rz));
  // the car, its tracks, the remote
  S.car = rcCar(scene); S.car.visible = false;
  S.carAt = (x, z, ry, T, on = true) => {
    S.car.visible = true; S.car.position.set(x, 0, z); S.car.rotation.set(0, ry, 0);
    const b = (Math.sin(T * 9) > 0 ? 1 : 0.15) * (on ? 1 : 0);
    S.car.userData.bulbM.emissiveIntensity = 0.3 + b * 2.5; S.car.userData.glowM.opacity = b * 0.9;
    S.car.userData.beam.intensity = on ? 30 : 0; S.car.userData.hlM.opacity = on ? 0.9 : 0;
  };
  const trM = mat(0xaeb8c8, { roughness: 0.9 });
  S.tracks = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.22), trM); m.rotation.x = -Math.PI / 2; m.visible = false; scene.add(m); return m; });
  S.trackLine = (x0, x1, z) => S.tracks.forEach((m, i) => { m.visible = Math.abs(x1 - x0) > 0.05; m.position.set((x0 + x1) / 2, 0.035, z + (i ? 0.5 : -0.5)); m.scale.set(Math.abs(x1 - x0), 1, 1); m.rotation.z = 0; });
  S.remote = new THREE.Group(); scene.add(S.remote); S.remote.visible = false;
  box(S.remote, 0.9, 0.22, 0.55, 0x3a3a48, 0, 0, 0, { r: 0.08 }); box(S.remote, 0.14, 0.2, 0.14, 0xd9303d, -0.22, 0.18, 0, { r: 0.05 }); box(S.remote, 0.14, 0.2, 0.14, 0x3a7bd5, 0.22, 0.18, 0, { r: 0.05 });
  { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 6), mat(0x2a2a30)); a.position.set(-0.38, 0.5, -0.2); S.remote.add(a); }
  S.holdRemote = (c, fwd = 0.25) => { const a = S.hand(c, true), b = S.hand(c, false); S.remote.visible = true; S.remote.position.copy(a).add(b).multiplyScalar(0.5); S.remote.position.y += 0.1; S.remote.rotation.set(0, c.root.rotation.y, 0); S.remote.translateZ(fwd); };
  // moving boxes outside Sam's house; Mom's lunchbox; the baker's broom; the last star (Lucy's, for Sam)
  S.boxes = new THREE.Group(); scene.add(S.boxes); S.boxes.visible = false;
  for (const [x, y, z, w, h, d, ry] of [[8.6, 0.8, -5.6, 1.8, 1.6, 1.6, 0.2], [10.6, 0.7, -5.2, 1.6, 1.4, 1.4, -0.3], [9.4, 2.2, -5.5, 1.4, 1.2, 1.3, 0.5], [12.2, 0.6, -6.4, 1.3, 1.2, 1.2, 0.1]]) {
    const b = box(S.boxes, w, h, d, 0xc8a070, x, y, z, { r: 0.04 }); b.rotation.y = ry; box(b, w * 1.01, 0.12, 0.3, 0xe8d8b0, 0, h / 2, 0); }
  S.lunch = new THREE.Group(); scene.add(S.lunch); S.lunch.visible = false;
  box(S.lunch, 1.0, 0.75, 0.45, 0xd9303d, 0, 0, 0, { r: 0.1 }); box(S.lunch, 0.5, 0.12, 0.12, 0x2a2a30, 0, 0.46, 0, { r: 0.04 });
  S.broom = new THREE.Group(); scene.add(S.broom); S.broom.visible = false;
  { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 4.2, 8), mat(0xc8a060)); st.position.y = 2.1; S.broom.add(st); box(S.broom, 1.1, 0.8, 0.35, 0xd8b050, 0, 0.1, 0, { r: 0.08 }); }
  S.giftStar = new THREE.Mesh(starGeo(), new THREE.MeshStandardMaterial({ color: 0xfff1a8, emissive: new THREE.Color(0xffe070), emissiveIntensity: 0.25, roughness: 0.85 })); scene.add(S.giftStar); S.giftStar.visible = false;

  S.mode = (m) => {
    skyM.map = SKY[m]; skyM.needsUpdate = true;
    const fogC = { day: 0xdfe7f2, night: 0x1a2440, morning: 0xf2e2d0 }[m];
    scene.fog.color.setHex(fogC); scene.fog.near = m === 'night' ? 60 : 90; scene.fog.far = m === 'night' ? 300 : 520;
    S.sun.intensity = { day: 1.9, night: 0.55, morning: 1.9 }[m];
    flakeM.color.setHex(m === 'night' ? 0xa8b4cc : 0xffffff);
    S.sun.color.setHex({ day: 0xf4f6fa, night: 0x8fa4e0, morning: 0xffd8a8 }[m]);
    S.hemi.intensity = { day: 1.5, night: 0.85, morning: 1.15 }[m];
    S.hemi.color.setHex({ day: 0xe8f0ff, night: 0x5a6aa8, morning: 0xfff0dc }[m]);
    S.hemi.groundColor.setHex({ day: 0xb8c4d8, night: 0x2a3050, morning: 0xd8c0a8 }[m]);
    starM.opacity = m === 'night' ? 0.9 : 0; moon.visible = m === 'night';
    const night = m === 'night';
    S.lampLights.forEach((l) => { l.intensity = night ? 60 : 0; });
    S.fairy.forEach((f) => { f.emissiveIntensity = night ? 1.6 : m === 'morning' ? 0.6 : 0.25; });
    S.winGlow.forEach((m_) => { m_.emissiveIntensity = night ? 1.1 : 0; m_.color.setHex(night ? 0x3a3040 : 0x8fa8c8); });
    S.tomH.lamp.intensity = night ? 40 : 6; S.nine.lamp.intensity = night ? 30 : m === 'morning' ? 20 : 4;
    S.lucyH.lamp.intensity = night ? 46 : 14;
    S.lucyFill.intensity = night ? 9 : 3; S.lucyPorch.intensity = night ? 7 : 0;
    S.starM.forEach((sm) => { sm.emissiveIntensity = night ? 0.32 : 0.04; });
  };
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  S.hand = (c, right = true) => { c.root.updateMatrixWorld(true); const v = new THREE.Vector3(0, -1.85, 0.12); (right ? c.shR : c.shL).localToWorld(v); return v; };
  S.reset = (m = 'day') => {
    for (const c of Object.values(S.chars)) c.root.visible = false;
    S.snowman.visible = false; S.snowman2.visible = false; S.ball.visible = false; S.spot.visible = false; S.sledge.visible = false; S.rope.visible = false; S.blanket.visible = false;
    S.snowman.userData.armR.rotation.z = 0; S.snowman2.userData.armR.rotation.z = 0;
    S.nine.setCurtains(0); S.burst([0, 0, 0], 1, 0); S.snowfall(null, 0, null, false);
    S.lucyH.setCurtains(1); S.starsOff(); S.car.visible = false; S.tracks.forEach((m) => { m.visible = false; }); S.remote.visible = false;
    S.boxes.visible = false; S.lunch.visible = false; S.broom.visible = false; S.giftStar.visible = false;
    for (const c of Object.values(S.chars)) { c.hipL.visible = true; c.hipR.visible = true; }
    S.mode(m);
  };
  S.placeSnowman = (sm, x, y, z, ry = 0) => { sm.visible = true; sm.position.set(x, y, z); sm.rotation.set(0, ry, 0); };
  S.reset('day');
  return S;
}
