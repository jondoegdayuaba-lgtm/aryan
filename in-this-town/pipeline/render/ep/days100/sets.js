// Sets for "I Survived 100 Days on a Floating Island" (long-form, landscape). One scene: the backyard on the ground
// (Mom's cottage, the picnic table with the birthday cake), the cloud deck at CLOUD_Y and, high above it at IY, the
// island in all its stages (blocks of size B; a block (gx, gy, gz) has its top at gy * B, so gy 0 is the ground layer):
//   one:   Day 1-2, ONE grass block and a little apple tree (two apples)
//   box:   Day 5-10, 3x3 blocks, the "house" (an open plank box with a leaf for a door), the storm cloud, the rainbow
//   isl2:  the second island (Day 20): Cotton the sheep, Nugget the chicken, the carrot patch; the plank bridge
//   duel:  Day 20-33, 8x7 blocks split by a rope at x 0 into my half (x < 0: a tower, a farm, a pool with frogs) and Mia's
//          (x > 0: a tower with a slide, a farm with a scarecrow that looks like me, a waterfall into my pool); the crack,
//          and the two halves as their own groups, so mine can float away
//   mega:  Day 60-100, the big island: the castle with its moat (Cotton's tower), the treehouse, the waterfall slide (two
//          turns round the island), the farm, the HI MOM flower sign, Nugget's throne (she wears a crown)
import * as THREE from 'three';
import { box, mat, geo, canvasTex, rng, clamp, lerp } from '/src/lib.js';
import { Character } from '/src/char.js';
import * as K from '/src/kit.js';
import { ME } from '../shelly44/sets.js';

export const B = 4;
export const IY = 200;             // the island's ground, in the sky
export const CLOUD_Y = 150;        // the cloud deck (one-sided: it hides the ground from above, not the sky from below)
export const ISL2 = [44, -20];     // the second island, from the island's centre (its ground is 2 lower)
export const SPLIT = -58;          // how far my half drifts away (x)
export const TABLE = [0, 6];       // the picnic table in the backyard
export { ME };
export const MIA = { roblox: true, skin: 0xf3c9a2, hair: 0x3a2414, hairStyle: 'pigtails', shirt: 0xff5c8a, hoodie: true, pants: 0x2a2f3a,
  jeans: true, sneakers: 0xffffff, sole: 0xff5c8a, scale: 0.86 };
const MOM = { roblox: true, skin: 0xf3c9a2, hair: 0x5a3018, hairStyle: 'long', shirt: 0x7fc6f0, jacket: 0xffffff, pants: 0x3c3a5c,
  shoes: 0xd94a3d, sole: 0xffffff, scale: 0.98 };

// ---------- block textures (soft cartoon blocks, not pixel art) ----------
const T64 = (draw, seed) => canvasTex(128, 128, (g, w, h) => { draw(g, w, h, rng(seed)); K.grain(g, w, h, seed, 10); });
const speck = (g, w, h, r, n, cols, s0 = 3, s1 = 9) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; const s = s0 + r() * (s1 - s0); g.beginPath(); g.roundRect(r() * w, r() * h, s, s, s * 0.35); g.fill(); } };
const TEX = {
  grassTop: T64((g, w, h, r) => { g.fillStyle = '#6ccf4f'; g.fillRect(0, 0, w, h); speck(g, w, h, r, 70, ['#5cbf43', '#82dd62', '#57b23f']); }, 1),
  grassSide: T64((g, w, h, r) => { g.fillStyle = '#9a6a42'; g.fillRect(0, 0, w, h); speck(g, w, h, r, 40, ['#86593a', '#a9784c', '#7a5034']);
    g.fillStyle = '#6ccf4f'; g.fillRect(0, 0, w, 30); for (let x = 0; x < w; x += 16) { g.beginPath(); g.roundRect(x + r() * 4, 22, 12, 10 + r() * 16, 6); g.fill(); } }, 2),
  dirt: T64((g, w, h, r) => { g.fillStyle = '#9a6a42'; g.fillRect(0, 0, w, h); speck(g, w, h, r, 50, ['#86593a', '#a9784c', '#7a5034']); }, 3),
  stone: T64((g, w, h, r) => { g.fillStyle = '#a3a8b2'; g.fillRect(0, 0, w, h); speck(g, w, h, r, 40, ['#8f95a0', '#b6bbc4', '#7f8590'], 6, 16); }, 4),
  plank: T64((g, w, h, r) => { g.fillStyle = '#d29a5c'; g.fillRect(0, 0, w, h); g.fillStyle = '#b57d45'; for (let y = 0; y < h; y += 32) g.fillRect(0, y, w, 4);
    for (let y = 0; y < h; y += 32) { g.fillRect((r() * 0.6 + 0.2) * w, y, 4, 32); } speck(g, w, h, r, 20, ['#c48c50', '#dea86a'], 2, 5); }, 5),
  log: T64((g, w, h, r) => { g.fillStyle = '#7a5236'; g.fillRect(0, 0, w, h); g.fillStyle = '#674430'; for (let x = 0; x < w; x += 14) g.fillRect(x + r() * 4, 0, 4, h); }, 6),
  logTop: T64((g, w, h) => { g.fillStyle = '#d6a96a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b5874f'; g.lineWidth = 5; for (let k = 1; k < 5; k++) { g.beginPath(); g.arc(w / 2, h / 2, k * 13, 0, 7); g.stroke(); } g.strokeStyle = '#7a5236'; g.lineWidth = 10; g.strokeRect(0, 0, w, h); }, 7),
  leaves: T64((g, w, h, r) => { g.fillStyle = '#3fae4a'; g.fillRect(0, 0, w, h); speck(g, w, h, r, 60, ['#349a3e', '#55c45c', '#2e8a38'], 8, 20); }, 8),
  brick: T64((g, w, h, r) => { g.fillStyle = '#c9ccd4'; g.fillRect(0, 0, w, h); g.fillStyle = '#9aa0ab';
    for (let y = 0; y < h; y += 32) { g.fillRect(0, y, w, 5); for (let x = (y / 32) % 2 ? 32 : 0; x < w; x += 64) g.fillRect(x, y, 5, 32); } speck(g, w, h, r, 20, ['#b9bdc6', '#d6d9e0'], 3, 8); }, 9),
  farm: T64((g, w, h, r) => { g.fillStyle = '#7a4f30'; g.fillRect(0, 0, w, h); g.fillStyle = '#653f25'; for (let x = 8; x < w; x += 32) g.fillRect(x, 0, 12, h); }, 10),
  sand: T64((g, w, h, r) => { g.fillStyle = '#f2dca0'; g.fillRect(0, 0, w, h); speck(g, w, h, r, 40, ['#e8cf8c', '#f8e6b6']); }, 11),
  gold: T64((g, w, h, r) => { g.fillStyle = '#ffd34d'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffe58a'; g.fillRect(10, 10, w - 20, 16); g.strokeStyle = '#e0a82a'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); }, 12),
};
const sm = (t, o = {}) => new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, ...o });
const M6 = (side, top, bottom) => [side, side, top, bottom, side, side];
const MATS = {
  grass: M6(sm(TEX.grassSide), sm(TEX.grassTop), sm(TEX.dirt)),
  dirt: M6(sm(TEX.dirt), sm(TEX.dirt), sm(TEX.dirt)),
  stone: M6(sm(TEX.stone), sm(TEX.stone), sm(TEX.stone)),
  plank: M6(sm(TEX.plank), sm(TEX.plank), sm(TEX.plank)),
  log: M6(sm(TEX.log), sm(TEX.logTop), sm(TEX.logTop)),
  leaves: M6(sm(TEX.leaves), sm(TEX.leaves), sm(TEX.leaves)),
  brick: M6(sm(TEX.brick), sm(TEX.brick), sm(TEX.brick)),
  farm: M6(sm(TEX.grassSide), sm(TEX.farm), sm(TEX.dirt)),
  sand: M6(sm(TEX.sand), sm(TEX.sand), sm(TEX.sand)),
  gold: M6(sm(TEX.gold, { metalness: 0.3, roughness: 0.4 }), sm(TEX.gold, { metalness: 0.3, roughness: 0.4 }), sm(TEX.gold)),
  water: new THREE.MeshStandardMaterial({ color: 0x3f9ff0, transparent: true, opacity: 0.72, roughness: 0.15, metalness: 0.05 }),
};
const BOXG = new THREE.BoxGeometry(B, B, B);
const M4 = new THREE.Matrix4();

// A block builder: add() blocks by grid position, build() makes one instanced mesh per kind (shadows on).
function voxels() {
  const L = {};
  const V = {
    cells: new Set(),
    add(kind, x, y, z) { (L[kind] ||= []).push([x, y, z]); if (y === 0) V.cells.add(`${x},${z}`); return V; },
    fill(kind, x0, x1, y0, y1, z0, z1) { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) V.add(kind, x, y, z); return V; },
    // the rocky underside: each layer down keeps the cells nearer the middle (dirt, then stone), a floating island's cone
    under(depth, cx = 0, cz = 0, seed = 1) {
      const r = rng(seed); const cells = [...V.cells].map((s) => s.split(',').map(Number));
      const rad = Math.max(1, ...cells.map(([x, z]) => Math.hypot(x - cx, z - cz)));
      for (let d = 1; d <= depth; d++) {
        const keep = rad * (1 - d / (depth + 0.6)) + 0.6;
        for (const [x, z] of cells) if (Math.hypot(x - cx, z - cz) <= keep + (r() - 0.5) * 0.9) V.add(d <= 1 ? 'dirt' : 'stone', x, -d, z);
      }
      return V;
    },
    build(parent) {
      const g = new THREE.Group(); parent.add(g);
      for (const [kind, list] of Object.entries(L)) {
        const im = new THREE.InstancedMesh(BOXG, MATS[kind], list.length);
        list.forEach(([x, y, z], i) => { M4.makeTranslation(x * B, y * B - B / 2, z * B); im.setMatrixAt(i, M4); });
        im.castShadow = kind !== 'water'; im.receiveShadow = true; g.add(im);
      }
      return g;
    },
  };
  return V;
}

// ---------- animals and props ----------
const eyeTex = (white = true) => canvasTex(128, 128, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  for (const x of [34, 94]) { if (white) { g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, 56, 20, 24, 0, 0, 7); g.fill(); }
    g.fillStyle = '#1b1530'; g.beginPath(); g.ellipse(x + 3, 60, 11, 14, 0, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x + 7, 53, 4.5, 0, 7); g.fill(); }
});
function faceDecal(parent, w, h, x, y, z, tex) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  m.position.set(x, y, z); parent.add(m); return m;
}
function sheep() {
  const g = new THREE.Group();
  const wool = mat(0xfbfbf6, { roughness: 1 }), dark = mat(0x4a4450);
  const body = box(g, 3.0, 2.3, 4.0, 0, 0, 2.55, 0, { r: 0.7, material: wool });
  for (const [x, z] of [[-0.9, -1.3], [0.9, -1.3], [-0.9, 1.3], [0.9, 1.3]]) box(g, 0.62, 1.5, 0.62, 0, x, 0.75, z, { r: 0.18, material: dark });
  const head = new THREE.Group(); head.position.set(0, 3.25, 2.3); g.add(head);
  box(head, 1.5, 1.45, 1.25, 0, 0, 0, 0.1, { r: 0.35, material: dark });
  box(head, 1.9, 0.7, 1.0, 0, 0, 0.75, -0.25, { r: 0.35, material: wool });   // the woolly fringe
  for (const s of [-1, 1]) { const e = box(head, 0.7, 0.28, 0.4, 0, s * 0.95, 0.25, 0, { r: 0.12, material: dark }); e.rotation.z = s * -0.35; }
  faceDecal(head, 1.2, 1.2, 0, 0.05, 0.76, eyeTex());
  const tail = box(g, 0.7, 0.7, 0.6, 0, 0, 2.9, -2.1, { r: 0.3, material: wool });
  g.userData = { head, body, tail };
  return g;
}
function chicken() {
  const g = new THREE.Group();
  const white = mat(0xffffff, { roughness: 0.85 }), red = mat(0xe0303a), yel = mat(0xffb020), ora = mat(0xff9a2a);
  const body = new THREE.Group(); body.position.y = 1.15; g.add(body);
  box(body, 1.3, 1.25, 1.7, 0, 0, 0, 0, { r: 0.35, material: white });
  const wings = [-1, 1].map((s) => { const w = new THREE.Group(); w.position.set(s * 0.68, 0.25, 0); body.add(w); box(w, 0.2, 0.8, 1.2, 0, 0, -0.35, 0, { r: 0.08, material: white }); return w; });
  box(body, 0.9, 0.7, 0.4, 0, 0, 0.45, -0.95, { r: 0.15, material: white });   // the tail
  const head = new THREE.Group(); head.position.set(0, 1.0, 0.75); body.add(head);
  box(head, 0.85, 0.95, 0.8, 0, 0, 0, 0, { r: 0.25, material: white });
  box(head, 0.4, 0.45, 0.6, 0, 0, 0.62, 0, { r: 0.1, material: red });                       // the comb
  box(head, 0.45, 0.28, 0.45, 0, 0, -0.08, 0.55, { r: 0.08, material: yel });                 // the beak
  box(head, 0.24, 0.36, 0.2, 0, 0, -0.38, 0.47, { r: 0.08, material: red });                  // the wattle
  faceDecal(head, 0.78, 0.78, 0, 0.13, 0.41, eyeTex());
  for (const s of [-0.32, 0.32]) { box(g, 0.14, 0.75, 0.14, 0, s, 0.38, 0, { r: 0.04, material: ora }); box(g, 0.4, 0.08, 0.5, 0, s, 0.04, 0.12, { r: 0.03, material: ora }); }
  // her crown (Day 90: she runs the place)
  const crown = new THREE.Group(); crown.position.set(0, 0.98, -0.05); head.add(crown); crown.visible = false;
  const gold = mat(0xffd34d, { metalness: 0.5, roughness: 0.3, emissive: 0x5a3a00, emissiveIntensity: 0.25 });
  box(crown, 0.62, 0.2, 0.62, 0, 0, 0, 0, { r: 0.04, material: gold });
  for (const [x, z] of [[-0.24, -0.24], [0.24, -0.24], [-0.24, 0.24], [0.24, 0.24]]) { const c = new THREE.Mesh(geo('crownpt', () => new THREE.ConeGeometry(0.11, 0.32, 5)), gold); c.position.set(x, 0.24, z); crown.add(c); }
  g.userData = { body, head, wings, crown };
  return g;
}
function frog() {
  const g = new THREE.Group(), gr = mat(0x4fc35a), lt = mat(0xbff07a);
  box(g, 0.9, 0.55, 1.0, 0, 0, 0.3, 0, { r: 0.22, material: gr });
  box(g, 0.7, 0.2, 0.6, 0, 0, 0.1, 0.15, { r: 0.08, material: lt });
  for (const s of [-0.24, 0.24]) { const e = new THREE.Mesh(geo('frogeye', () => new THREE.SphereGeometry(0.2, 10, 8)), mat(0xffffff)); e.position.set(s, 0.66, 0.3); g.add(e);
    const p = new THREE.Mesh(geo('frogpup', () => new THREE.SphereGeometry(0.1, 8, 6)), mat(0x1b1530)); p.position.set(s, 0.7, 0.47); g.add(p); }
  return g;
}
function carrot(parent, x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
  const c = new THREE.Mesh(geo('carrot', () => new THREE.ConeGeometry(0.32, 1.0, 7)), mat(0xff8a2a)); c.rotation.x = Math.PI; c.position.y = 0.25; g.add(c);
  for (let k = 0; k < 3; k++) { const l = box(g, 0.14, 0.9, 0.3, 0x3ecf5e, (k - 1) * 0.14, 1.15, 0, { r: 0.06 }); l.rotation.z = (k - 1) * 0.35; }
  return g;
}
function angryCloudTex() {
  return canvasTex(512, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.strokeStyle = '#2a2436'; g.lineWidth = 22; g.lineCap = 'round';
    g.beginPath(); g.moveTo(120, 70); g.lineTo(220, 112); g.stroke(); g.beginPath(); g.moveTo(392, 70); g.lineTo(292, 112); g.stroke();
    for (const x of [178, 334]) { g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, 140, 34, 30, 0, 0, 7); g.fill(); g.fillStyle = '#1b1530'; g.beginPath(); g.arc(x, 146, 16, 0, 7); g.fill(); }
    g.beginPath(); g.moveTo(206, 218); g.quadraticCurveTo(256, 188, 306, 218); g.stroke();
  });
}
function leafDoor() {
  const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(1.8, 1.2, 2.0, 4.0, 0, 5.4); s.bezierCurveTo(-2.0, 4.0, -1.8, 1.2, 0, 0);
  const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 16), new THREE.MeshStandardMaterial({ color: 0x4cc24f, side: THREE.DoubleSide, roughness: 0.7 }));
  const vein = box(m, 0.08, 4.8, 0.05, 0x2e8a38, 0, 2.6, 0.02, { r: 0.02, cast: false }); vein.userData.v = true;
  return m;
}
// a 3x5 letter font for the flower sign
const FONT = { H: ['101', '101', '111', '101', '101'], I: ['111', '010', '010', '010', '111'], M: ['101', '111', '111', '101', '101'], O: ['111', '101', '101', '101', '111'] };

export function makeIsland() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {}, T: 0 };
  Object.assign(S, K.daylight(scene, { top: 0x2f7fe6, bottom: 0xd6ecff, fog: 0xdcecff, near: 220, far: 1500, sun: 2.9, hemi: 1.35, shadow: 40 }));
  S.light = (x, y, z, k = 1) => {
    S.sun.position.set(x + 30 * k, y + 110 * k, z + 50 * k); S.sun.target.position.set(x, y, z);
    const c = S.sun.shadow.camera; c.left = c.bottom = -40 * k; c.right = c.top = 40 * k; c.near = 1; c.far = 400 * k; c.updateProjectionMatrix();
  };
  S.light(0, IY, 0);

  // ---------- the cloud deck and the sky's far islands ----------
  { const deckTex = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#f4f8ff'; g.fillRect(0, 0, w, h); const r = rng(5);
      for (let i = 0; i < 900; i++) { const x = r() * w, y = r() * h, s = 20 + r() * 70; const gr = g.createRadialGradient(x, y, 0, x, y, s); const c = r() < 0.5 ? '255,255,255' : '214,228,248';
        gr.addColorStop(0, `rgba(${c},0.55)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - s, y - s, s * 2, s * 2); } }, { repeat: [8, 8] });
    const deck = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), new THREE.MeshStandardMaterial({ map: deckTex, color: 0xc4d2ea, roughness: 1 }));
    deck.rotation.x = -Math.PI / 2; deck.position.set(0, CLOUD_Y, 0); deck.receiveShadow = true; scene.add(deck); S.deck = deck;
    const r = rng(21); S.puffClouds = [];
    for (let i = 0; i < 150; i++) { const a = r() * Math.PI * 2, rr = 60 + r() * 600;
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: K.cloudTex(), color: 0xffffff, transparent: true, depthWrite: false, opacity: 0.95 }));
      s.position.set(Math.cos(a) * rr, CLOUD_Y + 2 + r() * 10, Math.sin(a) * rr); const k = 40 + r() * 50; s.scale.set(k, k * 0.42, 1); scene.add(s); S.puffClouds.push(s); }
    for (let i = 0; i < 30; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: K.cloudTex(), color: 0xffffff, transparent: true, depthWrite: false, opacity: 0.9 }));
      const a = r() * Math.PI * 2, rr = 220 + r() * 260; s.position.set(Math.cos(a) * rr, IY - 10 + r() * 70, Math.sin(a) * rr); const k = 50 + r() * 50; s.scale.set(k, k * 0.45, 1); scene.add(s); }
    const far = (x, y, z, s, seed) => { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); scene.add(g);
      const top = new THREE.Mesh(geo('d1top', () => new THREE.CylinderGeometry(10, 10, 2.4, 7)), mat(0x5cc65a, { roughness: 0.9 })); g.add(top);
      const rock = new THREE.Mesh(geo('d1rock', () => new THREE.ConeGeometry(9.6, 14, 7)), mat(0x9a7a5a, { roughness: 1 })); rock.rotation.x = Math.PI; rock.position.y = -8.2; g.add(rock);
      const rr = rng(seed); for (let k = 0; k < 4; k++) K.leafyTree(g, (rr() - 0.5) * 12, (rr() - 0.5) * 12, 0.35 + rr() * 0.2, seed + k); };
    [[-160, IY + 10, -260, 1.6], [210, IY - 6, -300, 2.2], [330, IY + 20, 60, 1.8], [-300, IY - 4, 90, 1.5], [60, IY + 30, -420, 2.6], [-90, IY + 24, 330, 1.7]]
      .forEach(([x, y, z, s], i) => far(x, y, z, s, 40 + i * 7));
  }

  const ISL = new THREE.Group(); ISL.position.set(0, IY, 0); scene.add(ISL); S.isl = ISL;
  const stage = {}; S.stages = stage;
  const grp = (name, parent = ISL) => { const g = new THREE.Group(); parent.add(g); stage[name] = g; return g; };

  // ---------- Day 1: one block, one little apple tree ----------
  { const g = grp('one');
    voxels().add('grass', 0, 0, 0).add('dirt', 0, -1, 0).add('stone', 0, -2, 0).build(g);
    { const st = new THREE.Mesh(geo('d1stal', () => new THREE.ConeGeometry(1.2, 3.4, 6)), mat(0x8f95a0, { roughness: 1, flatShading: true })); st.rotation.x = Math.PI; st.position.y = -2 * B - 1.7; g.add(st); }
    S.tree1 = new THREE.Group(); S.tree1.position.set(1.3, 0, -1.3); S.tree1.scale.setScalar(0.6); g.add(S.tree1);
    g.scale.setScalar(1.6);   // the first block is a big one (two of us have to fit on it)
    K.leafyTree(S.tree1, 0, 0, 0.42, 12);
    S.apples = [[-0.9, 5.2, 1.3], [1.2, 4.8, 0.9]].map((p) => { const a = new THREE.Mesh(geo('apple', () => new THREE.SphereGeometry(0.42, 12, 10)), mat(0xe8303a, { roughness: 0.35 })); a.position.set(...p); a.castShadow = true; S.tree1.add(a); return a; });
    S.branch = box(S.tree1, 0.35, 0.35, 2.4, 0x7a5236, -0.2, 3.2, 1.0, { r: 0.12 }); S.branch.rotation.x = -0.5;
  }
  // ---------- Day 5-10: 3x3, the box house, the storm cloud, the rainbow ----------
  { const g = grp('box');
    const V = voxels(); V.fill('grass', -1, 1, 0, 0, -1, 1); V.under(3, 0, 0, 7); V.build(g);
    S.tree5 = new THREE.Group(); S.tree5.position.set(-4.4, 0, -4.4); g.add(S.tree5); K.leafyTree(S.tree5, 0, 0, 0.5, 12);
    // the "house": an open plank box, 8 x 8, walls 4.4 high, the door hole on the front (+z) with a leaf
    const H = new THREE.Group(); H.position.set(-1.6, 0, 1.4); g.add(H); S.house = H;
    const pm = MATS.plank[0];
    box(H, 8, 4.4, 0.6, 0, 0, 2.2, -3.7, { r: 0.05, material: pm }); box(H, 0.6, 4.4, 8, 0, -3.7, 2.2, 0, { r: 0.05, material: pm });
    box(H, 0.6, 4.4, 8, 0, 3.7, 2.2, 0, { r: 0.05, material: pm });
    box(H, 2.6, 4.4, 0.6, 0, -2.7, 2.2, 3.7, { r: 0.05, material: pm }); box(H, 2.6, 4.4, 0.6, 0, 2.7, 2.2, 3.7, { r: 0.05, material: pm });
    box(H, 8, 0.25, 8, 0, 0, 0.13, 0, { r: 0.02, material: pm });
    S.leaf = leafDoor(); S.leaf.position.set(0, 0.0, 3.9); H.add(S.leaf);
    S.boxWater = box(H, 6.8, 1, 6.8, 0, 0, 0.5, 0, { r: 0.02, material: MATS.water, cast: false }); S.boxWater.visible = false;
    S.setBoxWater = (k) => { S.boxWater.visible = k > 0.01; S.boxWater.scale.y = Math.max(0.01, k * 3.0); S.boxWater.position.y = 0.25 + k * 1.5; };
    S.buckets = [0, 1].map(() => { const b = new THREE.Group(); const m = new THREE.Mesh(geo('bucket', () => new THREE.CylinderGeometry(0.55, 0.42, 0.8, 12, 1, true)), mat(0x9aa4b2, { metalness: 0.4, roughness: 0.4, side: THREE.DoubleSide })); m.position.y = -0.4; b.add(m); b.visible = false; scene.add(b); return b; });
  }
  // the storm cloud (grumpy, not scary), its rain and its splash
  { const g = new THREE.Group(); g.position.set(0, IY + 24, 0); scene.add(g); S.storm = g; g.visible = false;
    const cm = mat(0x8a90a6, { roughness: 1 }), cm2 = mat(0x9da3b8, { roughness: 1 });
    [[0, 0, 0, 5.5], [-6, -1, 0.5, 4.2], [6, -1, 0.4, 4.4], [-3, 2.4, -0.6, 4.0], [3.4, 2.2, -0.3, 4.2], [-9.5, -2.2, 0, 3.0], [9.8, -2.2, 0, 3.0]].forEach(([x, y, z, r], i) => {
      const m = new THREE.Mesh(geo('stormball', () => new THREE.SphereGeometry(1, 18, 14)), i % 2 ? cm2 : cm); m.position.set(x, y, z); m.scale.set(r, r * 0.82, r); m.castShadow = true; g.add(m); });
    S.stormFace = faceDecal(g, 12, 6, 0, -0.6, 5.6, angryCloudTex());
    const n = 220, r = rng(4); const rg = geo('rain', () => new THREE.BoxGeometry(0.07, 2.2, 0.07)); const rmat = new THREE.MeshBasicMaterial({ color: 0xbfe0ff, transparent: true, opacity: 0.7 });
    S.rain = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(rg, rmat); m.userData = { x: (r() - 0.5) * 22, z: (r() - 0.5) * 12, ph: r() }; scene.add(m); m.visible = false; S.rain.push(m); }
    S.rainAt = (T, on, c = [0, IY, 0]) => S.rain.forEach((m) => { const u = m.userData; m.visible = on;
      if (on) m.position.set(c[0] + u.x, c[1] + 20 - ((T * 1.6 + u.ph) % 1) * 22, c[2] + u.z); });
    S.bolt = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 18), new THREE.MeshBasicMaterial({ map: canvasTex(64, 512, (g2, w, h) => { g2.clearRect(0, 0, w, h); g2.strokeStyle = '#fff6a0'; g2.lineWidth = 10; g2.lineJoin = 'round'; g2.beginPath(); g2.moveTo(36, 0); g2.lineTo(18, 180); g2.lineTo(46, 200); g2.lineTo(14, 512); g2.stroke(); }), transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    S.bolt.position.set(8, -9, 0); g.add(S.bolt); S.bolt.visible = false;
  }
  // the rainbow: from the island to the second island
  { const g = new THREE.Group(); scene.add(g); S.rainbow = g; g.visible = false;
    const cols = [0xff4a4a, 0xff9a2a, 0xffe14a, 0x4fd65a, 0x4aa0ff, 0x9a6cf0];
    const a = [6, IY, -2], b = [ISL2[0] - 6, IY - 2, ISL2[1] + 2];
    const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], span = Math.hypot(b[0] - a[0], b[2] - a[2]) / 2;
    g.position.set(...mid); g.rotation.y = -Math.atan2(b[2] - a[2], b[0] - a[0]);
    S.bowMats = cols.map((c, i) => { const m = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false });
      const t = new THREE.Mesh(new THREE.TorusGeometry(span - i * 0.9, 0.48, 8, 80, Math.PI), m); g.add(t); return m; });
    S.bow = (k) => { g.visible = k > 0.01; S.bowMats.forEach((m) => { m.opacity = 0.82 * k; }); };
  }
  // ---------- the second island (Day 20) and the plank bridge ----------
  { const g = grp('isl2'); g.position.set(ISL2[0], -2, ISL2[1]);
    const V = voxels(); V.fill('grass', -1, 1, 0, 0, -1, 1); V.add('farm', 1, 0, 1).add('farm', 0, 0, 1).add('farm', 1, 0, 0); V.under(3, 0, 0, 11);
    // the farm blocks are on the ground layer too; drop the grass under them
    V.build(g);
    S.carrots2 = []; for (const [x, z] of [[4, 4], [2.6, 4.4], [5.4, 4.2], [4.2, 2.6], [4.6, 1.0], [3.0, 2.8], [-0.4, 4.4], [1.0, 3.2]]) S.carrots2.push(carrot(g, x, z, 0.9));
    K.bush(g, -4.4, -4.0, 0.6);
  }
  { const g = new THREE.Group(); ISL.add(g); S.bridge2 = g; g.visible = false;
    const a = new THREE.Vector3(6.2, -0.1, -2.5), b = new THREE.Vector3(ISL2[0] - 6.2, -2.1, ISL2[1] + 2.0);
    const n = 26; S.planks2 = [];
    const dir = b.clone().sub(a); const len = dir.length(); const ry = -Math.atan2(dir.z, dir.x);
    for (let i = 0; i < n; i++) { const p = a.clone().lerp(b, (i + 0.5) / n); p.y -= Math.sin(((i + 0.5) / n) * Math.PI) * 1.2;
      const m = box(g, len / n * 0.82, 0.3, 3.0, 0, p.x, p.y, p.z, { r: 0.05, material: MATS.plank[0] }); m.rotation.y = ry; S.planks2.push(m); }
    S.bridge2At = (k) => { g.visible = k > 0.001; S.planks2.forEach((m, i) => { m.visible = i < k * n; }); };
  }

  // ---------- Day 20-33: the duel island (two halves, split by the rope at x 0) ----------
  { const g = grp('duel');
    const half = (side) => { const h = new THREE.Group(); g.add(h); const V = voxels();
      const xs = side < 0 ? [-4, -1] : [0, 3];
      for (let x = xs[0]; x <= xs[1]; x++) for (let z = -3; z <= 3; z++) {
        const farmCell = side < 0 ? (x >= -4 && x <= -3 && z >= 1 && z <= 2) : (x >= 2 && x <= 3 && z >= 1 && z <= 2);
        const pool = side < 0 && x === -1 && (z === 0 || z === 1);
        if (pool) { V.add('dirt', x, -1, z); V.cells.add(`${x},${z}`); } else V.add(farmCell ? 'farm' : 'grass', x, 0, z);
      }
      V.under(4, side < 0 ? -2.5 : 1.5, 0, side < 0 ? 17 : 19);
      V.build(h);
      // the builds, each its own group (they appear one by one in the build-off)
      const sub = (fill) => { const gg = new THREE.Group(); h.add(gg); const W2 = voxels(); fill(W2); W2.build(gg); return gg; };
      if (side < 0) { h.userData.tower = sub((W2) => { W2.fill('stone', -3, -3, 1, 4, -2, -2); W2.add('plank', -3, 5, -2); });
        h.userData.pool = sub((W2) => { W2.add('water', -1, 0, 0); W2.add('water', -1, 0, 1); }); }
      else { h.userData.tower = sub((W2) => { W2.fill('stone', 3, 3, 1, 4, -2, -2); W2.add('gold', 3, 5, -2); });
        h.userData.pillar = sub((W2) => { W2.fill('stone', 1, 1, 1, 2, 0, 0); W2.add('water', 1, 3, 0); }); }
      h.position.x = B / 2;   // the grid is offset half a block so the rope sits on x 0
      return h;
    };
    S.mine = half(-1); S.hers = half(1);
    // the flags on the towers
    const flag = (p, x, y, z, c) => { const f = new THREE.Group(); f.position.set(x, y, z); p.add(f); box(f, 0.22, 4.2, 0.22, 0xffffff, 0, 2.1, 0, { r: 0.06 });
      const cloth = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.4), new THREE.MeshStandardMaterial({ color: c, side: THREE.DoubleSide })); cloth.position.set(1.2, 3.4, 0); f.add(cloth); return f; };
    S.myTower = S.mine.userData.tower; S.herTower = S.hers.userData.tower; S.myPool = S.mine.userData.pool; S.herPillar = S.hers.userData.pillar;
    flag(S.myTower, -3 * B, 5 * B, -2 * B, 0x2f8fd6); flag(S.herTower, 3 * B, 5 * B, -2 * B, 0xff5c8a);
    // Mia's slide: from her tower top down to the ground (pink chute)
    { const s = new THREE.Group(); S.herTower.add(s); S.slide = s;
      const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(3 * B - 2.2, 4 * B, -2 * B), new THREE.Vector3(2 * B, 3.0 * B, -1.2 * B), new THREE.Vector3(1.6 * B, 1.6 * B, 0.2 * B), new THREE.Vector3(1.9 * B, 0.3, 1.6 * B)]);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.9, 10, false), new THREE.MeshStandardMaterial({ color: 0xff7aa8, roughness: 0.35, side: THREE.DoubleSide }));
      tube.castShadow = true; s.add(tube); S.slideCurve = curve; }
    // Mia's waterfall: from her little pillar (x 1) west, over the rope, into my pool
    { const wf = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1, 1, 12), new THREE.MeshStandardMaterial({ color: 0x7cc8ff, transparent: true, opacity: 0.78, roughness: 0.1, side: THREE.DoubleSide, emissive: 0x2a6fe0, emissiveIntensity: 0.15 }));
      const pos = wf.geometry.attributes.position; for (let i = 0; i < pos.count; i++) { const v = (pos.getY(i) + 0.5); const x = lerp(1 * B - 2.0, -0.8 * B, v), y = lerp(2.75 * B, 0.1, v * v); pos.setXYZ(i, x, y, pos.getX(i) * 0.9 + 0.5 * B); }
      wf.geometry.computeVertexNormals(); S.herPillar.add(wf); S.waterfall = wf;
      wf.position.x = 0; }
    // my scarecrow on Mia's farm (it looks exactly like me): a still Character in my clothes with a straw hat
    S.scareG = new THREE.Group(); S.hers.add(S.scareG); S.scare = new Character({ ...ME, hat: 'cap', hatColor: 0xe8c66a }); S.scareG.add(S.scare.root); S.scare.at(2.5 * B, 0.8, 1.5 * B, 0); S.scare.pose({ armL: [0, 0, 1.5], armR: [0, 0, -1.5] }); S.scare.setFace('grin');
    box(S.scareG, 0.3, 1.2, 0.3, 0x9a6a43, 2.5 * B, 0.6, 1.5 * B, { r: 0.05 });
    // farms
    S.duelCarrots = [];
    for (const [x0, z0] of [[-4, 1], [2, 1]]) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (const [dx, dz] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) {
      const p = x0 < 0 ? S.mine : S.hers; S.duelCarrots.push(carrot(p, (x0 + i) * B + dx, (z0 + j) * B + dz, 0.75)); }
    // frogs in my pool
    S.frogs = [[-1 * B - 0.8, 0.0, 0.2 * B], [-1 * B + 0.9, 0.0, 0.9 * B], [-1 * B - 0.4, 0.0, 1.4 * B], [-1 * B + 1.2, 0, -0.2 * B]].map((p) => { const f = frog(); f.position.set(...p); S.mine.add(f); return f; });
    // the rope down the middle, on little posts
    { const r = new THREE.Group(); g.add(r); S.rope = r;
      for (let z = -14; z <= 14; z += 7) box(r, 0.3, 1.6, 0.3, 0x9a6a43, 0, 0.8, z, { r: 0.06 });
      const rp = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 28, 6), mat(0xe8d3a0)); rp.rotation.x = Math.PI / 2; rp.position.set(0, 1.35, 0); r.add(rp); }
    // the crack: a dark jagged line along the rope that glows a little
    { const crk = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 28), new THREE.MeshBasicMaterial({ map: canvasTex(64, 512, (g2, w, h) => { g2.clearRect(0, 0, w, h); g2.strokeStyle = '#1b1020'; g2.lineWidth = 16; g2.beginPath(); g2.moveTo(32, 0);
      const r = rng(3); for (let y = 0; y <= h; y += 24) g2.lineTo(18 + r() * 28, y); g2.stroke(); }), transparent: true, depthWrite: false }));
      crk.rotation.x = -Math.PI / 2; crk.position.set(0, 0.04, 0); g.add(crk); S.crackLine = crk; }
    S.hole = box(g, 3.9, 0.06, 3.9, 0x1b1020, 0, 0.03, 2, { r: 0.02, cast: false }); S.hole.visible = false;
    S.crack = (k) => { S.crackLine.visible = k > 0.01; S.crackLine.scale.set(1 + k * 2, Math.min(1, k * 1.4), 1); };
    // my half drifts away: x shift, a little lower and tilted
    S.drift = (k) => { S.mine.position.set(B / 2 + SPLIT * k, -6 * k, 4 * k); S.mine.rotation.set(0.03 * k, 0.12 * k, -0.04 * k); };
    // Mia's bridge (Day 47): every block of her half, laid from her edge (x 0) to mine
    { const bg = new THREE.Group(); g.add(bg); S.bigBridge = bg; const n = 15; S.bridgeBlocks = [];
      for (let i = 0; i < n; i++) { const m = new THREE.Mesh(BOXG, i % 3 === 2 ? MATS.stone : MATS.plank); m.castShadow = m.receiveShadow = true; m.scale.set(1, 0.5, 0.9);
        m.position.set(-(i + 0.5) * (Math.abs(SPLIT) - 2) / n - 0.2, -1 - (6 * (i + 0.5) / n), 4 * (i + 0.5) / n); bg.add(m); S.bridgeBlocks.push(m); }
      S.bigBridgeAt = (k) => { bg.visible = k > 0.001; S.bridgeBlocks.forEach((m, i) => { m.visible = i < k * n; }); };
    }
    // her half, bare: the tower, the slide, the waterfall and the pillar all went into the bridge
    // what is built so far: { myTower, herTower, carrots, scare, pool, frogs, pillar } (true = there)
    S.built = (o = {}) => { S.myTower.visible = !!o.myTower; S.herTower.visible = !!o.herTower; S.myPool.visible = !!o.pool; S.herPillar.visible = !!o.pillar;
      S.scareG.visible = !!o.scare; S.duelCarrots.forEach((c) => { c.visible = !!o.carrots; }); S.frogs.forEach((f) => { f.visible = !!o.frogs; }); };
    S.ALL = { myTower: true, herTower: true, carrots: true, scare: true, pool: true, frogs: true, pillar: true };
    S.herStuff = (on) => { S.herTower.visible = on; S.herPillar.visible = on; };
  }

  // ---------- Day 60-100: the big island ----------
  { const g = grp('mega');
    const V = voxels(); const R = 7.4, cells = [];
    for (let x = -8; x <= 8; x++) for (let z = -8; z <= 8; z++) if (Math.hypot(x * 1.0, z * 1.12) <= R + (((x * 7 + z * 13) % 5) - 2) * 0.12) cells.push([x, z]);
    const castle = (x, z) => x >= -4 && x <= 0 && z >= -4 && z <= 0, moat = (x, z) => (x >= -5 && x <= 1 && z >= -5 && z <= 1) && !castle(x, z);
    const farm = (x, z) => x >= 3 && x <= 5 && z >= 2 && z <= 4;
    for (const [x, z] of cells) { if (moat(x, z) && !(x === -2 && z === 1)) { V.add('water', x, 0, z); V.add('dirt', x, -1, z); V.cells.add(`${x},${z}`); } else V.add(farm(x, z) ? 'farm' : (castle(x, z) ? 'brick' : 'grass'), x, 0, z); }
    V.add('plank', -2, 0, 1);   // the drawbridge
    // the castle walls (two high, with gaps on top for the crenellations) and four corner towers (four high)
    for (let x = -4; x <= 0; x++) for (let z = -4; z <= 0; z++) {
      const edge = x === -4 || x === 0 || z === -4 || z === 0; if (!edge) continue;
      const corner = (x === -4 || x === 0) && (z === -4 || z === 0); const gate = z === 0 && x === -2;
      if (corner) { V.fill('brick', x, x, 1, 4, z, z); V.add('brick', x, 5, z); }
      else if (!gate) { V.fill('brick', x, x, 1, 2, z, z); if ((x + z) % 2 === 0) V.add('brick', x, 3, z); }
      else V.add('brick', x, 3, z);
    }
    V.fill('gold', -2, -2, 1, 1, -2, -2);   // the treasure in the courtyard (a gold block)
    // the treehouse tree: a big log, leaves on top, a plank house above them
    V.fill('log', 5, 5, 1, 9, -4, -4);
    for (let x = 3; x <= 7; x++) for (let z = -6; z <= -2; z++) for (let y = 8; y <= 10; y++) if (Math.hypot(x - 5, (y - 9) * 1.4, z + 4) < 2.6) V.add('leaves', x, y, z);
    V.fill('plank', 4, 6, 11, 11, -5, -3); V.fill('plank', 4, 4, 12, 12, -5, -3); V.fill('plank', 6, 6, 12, 12, -5, -3); V.add('plank', 5, 12, -5);
    V.fill('plank', 4, 6, 13, 13, -5, -3);
    V.under(6, 0, 0, 23);
    V.build(g);
    // Cotton's tower flag (the north-east corner) and the other flags
    S.megaFlags = [];
    for (const [x, z, c] of [[0, -4, 0xffffff], [-4, -4, 0x2f8fd6], [-4, 0, 0xff5c8a], [0, 0, 0xffd34d]]) { const f = new THREE.Group(); f.position.set(x * B + (x < -2 ? -1.5 : 1.5), 5 * B, z * B + (z < -2 ? -1.5 : 1.5)); g.add(f);
      box(f, 0.25, 4.5, 0.25, 0xffffff, 0, 2.25, 0, { r: 0.06 }); const cl = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.5), new THREE.MeshStandardMaterial({ color: c, side: THREE.DoubleSide })); cl.position.set(1.3, 3.7, 0); f.add(cl); S.megaFlags.push(cl); }
    // the waterfall slide: a clear tube, two turns round the island, from the treehouse down to the farm
    { const pts = [new THREE.Vector3(5 * B, 45, -3 * B + 0.5)]; const turns = 2, n = 160, r0 = 31.5;
      for (let i = 0; i <= n; i++) { const u = i / n, a = -0.62 + u * turns * Math.PI * 2; const r = r0 + Math.sin(u * 9) * 1.0; pts.push(new THREE.Vector3(Math.cos(a) * r, lerp(43, 3.0, u), Math.sin(a) * r * 0.92)); }
      pts.push(new THREE.Vector3(5.2 * B, 1.6, 4.4 * B)); pts.push(new THREE.Vector3(4.6 * B, 0.8, 3.6 * B));
      const curve = new THREE.CatmullRomCurve3(pts); S.megaSlide = curve;
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 600, 1.6, 12, false), new THREE.MeshStandardMaterial({ color: 0x9fdcff, transparent: true, opacity: 0.38, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false }));
      g.add(tube);
      const water = new THREE.Mesh(new THREE.TubeGeometry(curve, 600, 0.75, 8, false), new THREE.MeshStandardMaterial({ color: 0x3f9ff0, transparent: true, opacity: 0.6, roughness: 0.1, emissive: 0x2a6fe0, emissiveIntensity: 0.2 }));
      water.position.y = -0.7; g.add(water);
      // the support posts down to the ground (or into the clouds below the rim)
      for (let i = 6; i < n; i += 14) { const p = pts[i]; const h = p.y + 6; box(g, 0.5, h, 0.5, 0xffffff, p.x, p.y - h / 2, p.z, { r: 0.12 }); }
    }
    // the farm's carrots (forty seven of them)
    S.megaCarrots = []; for (let i = 0; i < 47; i++) { const x = 3 * B - 1.6 + (i % 8) * 1.62, z = 2 * B - 1.6 + Math.floor(i / 8) * 1.75; S.megaCarrots.push(carrot(g, x, z, 0.62)); }
    // the HI MOM flower sign on the meadow at the front (south-west), flowers on little tiles
    { const sg = new THREE.Group(); sg.position.set(-20, 0.06, 12.5); g.add(sg); S.flowerSign = sg;
      const word = 'HI MOM'; let cx = 0; const T = 1.3; const red = mat(0xff3a5a, { roughness: 0.6 }), yel = mat(0xffd34d), lg = mat(0x3fae4a);
      for (const ch of word) { if (ch === ' ') { cx += 2; continue; } const rows = FONT[ch];
        rows.forEach((row, ry) => [...row].forEach((bit, rx) => { if (bit !== '1') return; const x = (cx + rx) * T, z = ry * T;
          const st = box(sg, 0.12, 0.7, 0.12, 0, x, 0.35, z, { r: 0.03, material: lg, cast: false });
          const f = new THREE.Mesh(geo('flowerhead', () => new THREE.SphereGeometry(0.62, 8, 6)), red); f.scale.y = 0.6; f.position.set(x, 0.8, z); sg.add(f);
          const c = new THREE.Mesh(geo('flowerc', () => new THREE.SphereGeometry(0.2, 6, 5)), yel); c.position.set(x, 1.0, z); sg.add(c); }));
        cx += 4; }
    }
    // Nugget's throne by the drawbridge (a gold block with a red cushion)
    S.throne = new THREE.Group(); S.throne.position.set(-0.6 * B, 0, 2.6 * B); g.add(S.throne);
    box(S.throne, 1.8, 1.4, 1.8, 0, 0, 0.7, 0, { r: 0.12, material: MATS.gold[0] }); box(S.throne, 1.8, 2.2, 0.4, 0, 0, 2.2, -0.75, { r: 0.12, material: MATS.gold[0] });
    box(S.throne, 1.5, 0.3, 1.4, 0xd9303d, 0, 1.55, 0.1, { r: 0.12 });
    // bushes, flowers and lanterns
    for (const [x, z, s] of [[6.6, 1.0, 0.7], [-6.4, -1.8, 0.8], [2.0, 6.4, 0.6], [-1.0, -6.4, 0.7], [6.0, -6.0, 0.5]]) K.bush(g, x * B, z * B, s, 0x4fae45, [0xff5c8a, 0xffd34d]);
  }

  // ---------- the backyard (on the ground, under the island) ----------
  { const y = new THREE.Group(); scene.add(y); S.yard = y;
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshStandardMaterial({ map: TEX.grassTop, color: 0xffffff, roughness: 1 }));
    TEX.grassTop.repeat?.set?.(1, 1); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; y.add(ground);
    K.cottage(y, { x: 0, z: -18, ry: 0, siding: 0xf3dcae, roof: 0xb5473a, door: 0x2f8fd6, seed: 3, fence: false, porch: true });
    K.cottage(y, { x: -46, z: -22, ry: 0.2, siding: 0xcfe6f6, roof: 0x3a6fb0, seed: 5, fence: false });
    K.cottage(y, { x: 46, z: -24, ry: -0.2, siding: 0xf6d3d8, roof: 0x6a4a9a, seed: 7, fence: false });
    // the fence round the yard
    for (let x = -28; x <= 28; x += 2.4) { box(y, 0.5, 3.0, 0.3, 0xffffff, x, 1.5, 30, { r: 0.08 }); }
    box(y, 57, 0.4, 0.25, 0xffffff, 0, 2.3, 30, { r: 0.08 });
    for (let z = -18; z <= 30; z += 2.4) { box(y, 0.3, 3.0, 0.5, 0xffffff, -28, 1.5, z, { r: 0.08 }); box(y, 0.3, 3.0, 0.5, 0xffffff, 28, 1.5, z, { r: 0.08 }); }
    K.leafyTree(y, -18, 14, 1.0, 31); K.leafyTree(y, 20, 18, 0.9, 33);
    K.flowerBed(y, -14, -10, 8, 2.4); K.flowerBed(y, 14, -10, 8, 2.4);
    // the picnic table, the cake (ten candles), the birthday balloons
    S.picnic = new THREE.Group(); S.picnic.position.set(TABLE[0], 0, TABLE[1]); y.add(S.picnic);
    K.table(S.picnic, 0, 0, { W: 10, D: 5.4, H: 2.5, color: 0xb5784a, cloth: 0xff8fb0 });
    S.cake = new THREE.Group(); S.cake.position.set(0, 2.8, 0); S.picnic.add(S.cake);
    { const sp = mat(0x6a3a1e, { roughness: 0.75 }), ic = mat(0xfff0f6, { roughness: 0.4 }), pk = mat(0xff8fb8, { roughness: 0.4 });
      const pl = new THREE.Mesh(geo('cplate', () => new THREE.CylinderGeometry(1.75, 1.6, 0.14, 28)), mat(0xffffff, { roughness: 0.3 })); pl.position.y = 0.07; S.cake.add(pl);
      const c = new THREE.Mesh(geo('cake1', () => new THREE.CylinderGeometry(1.35, 1.35, 1.1, 32)), sp); c.position.y = 0.69; c.castShadow = true; S.cake.add(c);
      const t = new THREE.Mesh(geo('cake1t', () => new THREE.CylinderGeometry(1.42, 1.42, 0.2, 32)), ic); t.position.y = 1.2; S.cake.add(t);
      for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; const d = new THREE.Mesh(geo('cdrip', () => new THREE.CapsuleGeometry(0.11, 0.3, 4, 8)), ic); d.position.set(Math.cos(a) * 1.4, 1.0 - (k % 3) * 0.06, Math.sin(a) * 1.4); S.cake.add(d); }
      for (let k = 0; k < 8; k++) { const a = (k + 0.5) / 8 * Math.PI * 2; const b = new THREE.Mesh(geo('cdot', () => new THREE.SphereGeometry(0.13, 8, 6)), pk); b.position.set(Math.cos(a) * 1.0, 1.33, Math.sin(a) * 1.0); S.cake.add(b); } }
    S.flames = []; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; const cx = Math.cos(a) * 0.72, cz = Math.sin(a) * 0.72;
      box(S.cake, 0.11, 0.62, 0.11, i % 2 ? 0xff5c8a : 0x4aa0ff, cx, 1.6, cz, { r: 0.03 });
      const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: K.puffTex(), color: 0xffb030, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); f.position.set(cx, 2.08, cz); f.scale.set(0.3, 0.5, 1); S.cake.add(f); S.flames.push(f); }
    S.candles = (on) => S.flames.forEach((f) => { f.visible = on; });
    for (const [x, c] of [[-5.6, 0xff5c8a], [5.6, 0x4aa0ff], [-5.2, 0xffd34d]]) K.balloon(S.picnic, x, 7, -2.2, c, 1);
    // the wish smoke: two trails that curl together into one little cloud island (the loop clue)
    S.smoke = []; for (let i = 0; i < 2; i++) for (let k = 0; k < 14; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: K.puffTex(), color: 0xc9d0dc, transparent: true, depthWrite: false })); s.visible = false; scene.add(s); S.smoke.push({ s, i, k }); }
    S.smokeAt = (u) => S.smoke.forEach(({ s, i, k }) => { const kk = k / 13; const t = clamp(u * 1.4 - kk * 0.4); s.visible = t > 0 && u < 1.2;
      if (!s.visible) return; const side = i ? 1 : -1; const h = t * 9;
      const sw = Math.sin(t * 6 + i * Math.PI) * (1 - join0(t)) * 0.9; const join = smoothJoin(t);
      s.position.set(TABLE[0] + side * (0.7 + t * 2.4) * (1 - join) + sw, 4.9 + h, TABLE[1] + Math.cos(t * 4 + i) * 0.3 * (1 - join));
      s.scale.setScalar(0.35 + t * 1.3); s.material.opacity = 0.8 * (1 - Math.max(0, u - 0.9) * 3); });
  }
  const smoothJoin = (t) => { const k = clamp((t - 0.5) / 0.4); return k * k * (3 - 2 * k); };
  const join0 = (t) => clamp((t - 0.5) / 0.4);

  // ---------- people and animals ----------
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.sam = mk('sam', ME); S.mia = mk('mia', MIA); S.mom = mk('mom', MOM);
  S.cotton = sheep(); scene.add(S.cotton); S.nugget = chicken(); scene.add(S.nugget);
  S.put = (c, x, y, z, ry, pose = {}, face = 'neutral') => { c.root.visible = true; c.at(x, y, z, ry); c.root.rotation.x = 0; c.root.rotation.z = 0; c.pose(pose); if (face) c.setFace(face); return c; };
  // a local (island) point to world
  S.W = (x, y, z, g = ISL) => { const v = new THREE.Vector3(x, y, z); g.updateMatrixWorld(true); return g.localToWorld(v); };
  S.animal = (a, p, ry, T, { walk = 0, peck = 0, flap = 0, hop = 0 } = {}) => {
    a.visible = true; a.position.copy(p); a.rotation.set(0, ry, 0); const u = a.userData;
    if (u.wings) { u.body.position.y = 1.15 + Math.abs(Math.sin(T * 9)) * 0.12 * walk + hop * Math.abs(Math.sin(T * 7)) * 0.8;
      u.head.rotation.x = peck * Math.max(0, Math.sin(T * 10)) * 0.9; u.wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * flap * (0.4 + Math.sin(T * 26) * 0.5); }); }
    else { u.head.rotation.x = Math.sin(T * 1.7) * 0.08 + peck * 0.5; u.body.position.y = 2.55 + Math.abs(Math.sin(T * 6)) * 0.12 * walk; u.tail.rotation.y = Math.sin(T * 8) * 0.3; }
  };
  // the rope ladder (every summer, we go back up)
  { const g = new THREE.Group(); scene.add(g); S.ladder = g; const L = 40, rm = mat(0xe8d3a0);
    for (const x of [-0.9, 0.9]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, L, 6), rm); r.position.set(x, L / 2, 0); g.add(r); }
    for (let y = 0.8; y < L; y += 1.2) box(g, 1.9, 0.18, 0.3, 0x9a6a43, 0, y, 0, { r: 0.05 }); }
  S.stages = stage;
  // the sky for the time of day
  const MOODS = { day: [0x2f7fe6, 0xd6ecff, 0xdcecff], sunset: [0x5560c8, 0xffa874, 0xffc9a0], storm: [0x55607a, 0xa4acbd, 0xaab2c2], night: [0x0c1440, 0x34437e, 0x2a3566] };
  S.mood = (m = 'day') => { const [t, b, f] = MOODS[m]; S.sky.material.uniforms.top.value.setHex(t); S.sky.material.uniforms.bottom.value.setHex(b); scene.fog.color.setHex(f);
    const c = { day: 0xffffff, sunset: 0xffd2b8, storm: 0xb8bfcc, night: 0x5a6590 }[m]; S.puffClouds.forEach((p) => p.material.color.setHex(c)); S.deck.material.color.setHex({ day: 0xc4d2ea, sunset: 0xe8c0b0, storm: 0x9aa2b2, night: 0x4a5684 }[m]); };
  // the toothbrush balloon (Day 1 night)
  { const g = new THREE.Group(); scene.add(g); S.tbBalloon = g; g.visible = false;
    K.balloon(g, 0, 0, 0, 0xff5c8a, 1.1);
    const basket = box(g, 1.4, 0.9, 1.0, 0xd6a96a, 0, -0.2, 0, { r: 0.12 });
    for (const [x, c] of [[-0.3, 0x4aa0ff], [0.3, 0xff5c8a]]) { const b = box(g, 0.16, 1.3, 0.16, c, x, 0.7, 0, { r: 0.05 }); b.rotation.z = x * 0.6; }
    S.tbNote = K.signBoard(g, ['BRUSH!', '♥ MOM'], 0, 0.1, 0.52, 1.3, 0.8, { bg: '#ffffff', fg: '#d9303d', size: 70 }, 0);
  }
  // small props
  const hold = (c, obj, side = 'R', off = [0, -2.1, 0.25], rot = [0, 0, 0]) => { (side === 'R' ? c.shR : c.shL).add(obj); obj.position.set(...off); obj.rotation.set(...rot); obj.visible = true; return obj; };
  S.hold = hold;
  const prop = (make) => { const g = new THREE.Group(); make(g); g.visible = false; scene.add(g); return g; };
  S.cookie = prop((g) => { const c = new THREE.Mesh(geo('cookie', () => new THREE.CylinderGeometry(0.7, 0.7, 0.22, 16)), mat(0xc98a4a, { roughness: 0.9 })); g.add(c);
    for (let k = 0; k < 6; k++) { const ch = box(g, 0.16, 0.08, 0.16, 0x4a2a14, Math.cos(k * 1.1) * 0.4, 0.12, Math.sin(k * 1.7) * 0.4, { r: 0.03 }); } });
  S.plate = new THREE.Mesh(geo('plate', () => new THREE.CylinderGeometry(1.1, 0.9, 0.12, 20)), mat(0xffffff)); S.plate.position.set(TABLE[0] + 3.0, 2.86, TABLE[1] - 1.3); S.yard.add(S.plate);
  S.woodBlock = prop((g) => { box(g, 1.5, 1.5, 1.5, 0, 0, 0, 0, { r: 0.08, material: MATS.plank[0] }); });
  S.midBlock = prop((g) => { const m = new THREE.Mesh(BOXG, MATS.grass); m.scale.setScalar(0.5); g.add(m); });
  S.planks = prop((g) => { for (let k = 0; k < 10; k++) { const b = box(g, 2.6, 0.32, 0.9, 0, 0, k * 0.34, 0, { r: 0.04, material: MATS.plank[0] }); b.rotation.y = (k % 3 - 1) * 0.08; } });
  S.brushes = [0x4aa0ff, 0xff5c8a].map((c) => prop((g) => { box(g, 0.14, 1.3, 0.14, c, 0, 0, 0, { r: 0.05 }); box(g, 0.2, 0.32, 0.18, 0xffffff, 0, 0.62, 0.08, { r: 0.05 }); }));
  S.carrotHeld = prop((g) => carrot(g, 0, 0, 0.8));
  S.bucketsHeld = [0, 1].map(() => prop((g) => { const m = new THREE.Mesh(geo('bucket', () => new THREE.CylinderGeometry(0.55, 0.42, 0.8, 12, 1, true)), mat(0x9aa4b2, { metalness: 0.4, roughness: 0.4, side: THREE.DoubleSide })); g.add(m);
    const w = new THREE.Mesh(geo('bucketw', () => new THREE.CylinderGeometry(0.5, 0.5, 0.05, 12)), MATS.water); w.position.y = 0.2; g.add(w); }));
  S.ropeHeld = prop((g) => { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 6, 6), mat(0xe8d3a0)); r.rotation.z = Math.PI / 2; g.add(r); });
  S.telescope = new THREE.Group(); S.yard.add(S.telescope); S.telescope.position.set(-6, 0, 12);
  for (const a of [0, 2.1, 4.2]) { const l = box(S.telescope, 0.14, 3.4, 0.14, 0x3a3a48, Math.sin(a) * 0.6, 1.6, Math.cos(a) * 0.6, { r: 0.04 }); l.rotation.set(Math.cos(a) * 0.2, 0, -Math.sin(a) * 0.2); }
  { const tube = new THREE.Mesh(geo('scope', () => new THREE.CylinderGeometry(0.32, 0.22, 3.0, 12)), mat(0xd9303d, { metalness: 0.3, roughness: 0.4 })); tube.position.set(0, 3.6, 0); tube.rotation.set(-0.9, 0, 0); S.telescope.add(tube); }
  // the little cloud island the two smoke trails make (the loop clue)
  S.wishCloud = prop((g) => { const c = new THREE.Sprite(new THREE.SpriteMaterial({ map: K.cloudTex(), color: 0xffffff, transparent: true, depthWrite: false })); c.scale.set(4.2, 1.8, 1); g.add(c);
    const m = new THREE.Mesh(BOXG, MATS.grass); m.scale.setScalar(0.22); m.position.y = 0.7; g.add(m);
    const t = new THREE.Group(); t.position.set(0.25, 1.1, 0); t.scale.setScalar(0.09); g.add(t); K.leafyTree(t, 0, 0, 1, 12); });
  // the first block, on the big island (Day 99), with its little sign
  { const fb = new THREE.Group(); fb.position.set(7 * B, 0, 1 * B); stage.mega.add(fb); S.firstBlock = fb;
    const m = new THREE.Mesh(BOXG, MATS.grass); m.position.y = B / 2; m.castShadow = m.receiveShadow = true; fb.add(m);
    K.signBoard(fb, ['DAY 1'], 0, B + 1.4, -1.0, 2.2, 0.9, { bg: '#ffffff', fg: '#2f7fe6', size: 120, border: '#2f7fe6' }, Math.PI / 2);
    box(fb, 0.2, 1.6, 0.2, 0xffffff, 0, B + 0.6, -1.0, { r: 0.05 }); }
  // a waterfall off the big island's east edge, into the clouds
  { const wf = new THREE.Mesh(new THREE.PlaneGeometry(6, 70, 1, 20), new THREE.MeshStandardMaterial({ color: 0x8fd0ff, transparent: true, opacity: 0.7, roughness: 0.1, side: THREE.DoubleSide, emissive: 0x2a6fe0, emissiveIntensity: 0.2, depthWrite: false }));
    const pos = wf.geometry.attributes.position; for (let i = 0; i < pos.count; i++) { const v = (35 - pos.getY(i)) / 70; pos.setXYZ(i, pos.getX(i) * (1 + v * 0.6), -v * 70, Math.pow(v, 0.5) * 10); }
    wf.geometry.computeVertexNormals(); wf.position.set(-2 * B, 0.2, 6.0 * B); stage.mega.add(wf); S.edgeFall = wf; }
  // effects
  S.burst = K.sparkle(scene, 0xfff1b0);
  S.conf = []; { const n = 220, r = rng(31); const cols = [0xff5c8a, 0xffd34d, 0x3ecf8e, 0x4aa0ff, 0xb68cf0, 0xff8a3d, 0xffffff]; const g = geo('d1conf', () => new THREE.PlaneGeometry(0.32, 0.18));
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: cols[i % cols.length], side: THREE.DoubleSide })); m.visible = false; scene.add(m); m.userData = { a: r() * 6.283, v: 6 + r() * 10, up: 8 + r() * 10, sp: r() * 8, ph: r() * 6 }; S.conf.push(m); } }
  S.confetti = (c, t) => S.conf.forEach((m) => { const u = m.userData; m.visible = t > 0 && t < 6; if (!m.visible) return; const tt = Math.min(t, 6), drag = 1 - Math.exp(-tt * 1.6);
    m.position.set(c[0] + Math.cos(u.a) * u.v * drag * 0.6, c[1] + u.up * drag - 2.2 * tt, c[2] + Math.sin(u.a) * u.v * drag); m.rotation.set(tt * u.sp + u.ph, tt * 3 + u.ph, tt * 2); });
  // a wood chip that pops off the tree when I punch it
  S.chips = []; for (let i = 0; i < 8; i++) { const m = box(scene, 0.4, 0.4, 0.4, 0xb5874f, 0, 0, 0, { r: 0.06 }); m.visible = false; S.chips.push(m); }
  S.chipAt = (c, t) => S.chips.forEach((m, i) => { m.visible = t > 0 && t < 0.8; if (!m.visible) return; const a = i * 0.8; m.position.set(c[0] + Math.cos(a) * t * 4, c[1] + t * 4 - t * t * 9, c[2] + Math.sin(a) * t * 4); m.rotation.set(t * 9, t * 7, 0); });

  // ---------- the stages ----------
  // name: one | box | duel | mega; extra: isl2 (the second island), plus the props each scene turns on itself
  S.stage = (name, { isl2 = false } = {}) => {
    for (const [k, g] of Object.entries(stage)) g.visible = k === name || (k === 'isl2' && isl2);
  };
  S.reset = () => {
    for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.rotation.set(0, 0, 0); c.root.scale.setScalar(1); }
    S.cotton.visible = false; S.nugget.visible = false; S.nugget.userData.crown.visible = false;
    S.storm.visible = false; S.rainAt(0, false); S.bolt.visible = false; S.bow(0); S.bridge2At(0); S.setBoxWater(0); S.buckets.forEach((b) => { b.visible = false; });
    S.leaf.position.set(0, 0, 3.9); S.leaf.rotation.set(0, 0, 0); S.leaf.visible = true;
    S.apples.forEach((a) => { a.visible = true; }); S.branch.visible = true; S.tree1.rotation.set(0, 0, 0);
    S.crack(0); S.drift(0); S.bigBridgeAt(0); S.built(S.ALL); S.rope.visible = true; S.mine.visible = true; S.hers.visible = true;
    S.tbBalloon.visible = false; S.candles(true); S.smokeAt(-1); S.hole.visible = false; S.edgeFall.visible = true; S.mood('day'); S.ladder.visible = false; S.yard.visible = true;
    for (const o of [S.cookie, S.woodBlock, S.midBlock, S.planks, ...S.brushes, S.carrotHeld, ...S.bucketsHeld, S.ropeHeld, S.wishCloud]) { if (o.parent !== scene) scene.add(o); o.visible = false; }
    S.plate.visible = true; S.telescope.visible = false;
    S.burst([0, 0, 0], 1, 0); S.confetti([0, 0, 0], 0); S.chipAt([0, 0, 0], -1);
    ISL.position.set(0, IY, 0); ISL.rotation.set(0, 0, 0);
    S.stage('one');
  };
  S.reset();
  return S;
}
