// Sets for "In This Town - The Worst Joke" (Part 22).
// 'town': our street (our house; Dad's giant jar beside it, shown only at the end), the class clown's gold-roofed mansion
//         with a swimming pool full of coins, Mister Stone's grey house, and the town square: a stage, a mic, the mayor's
//         million-coin prize and Mister Stone's armchair in the front row; day to sunset.
// 'kitchen': our kitchen at dinner time; Dad's little coin jar on the shelf.
// Coins: one instanced mesh (up to 3000) that shots fill every frame, a mound mesh for heaps, and coin-texture fills.
import * as THREE from 'three';
import { box, mat, geo, rng, clamp, lerp, canvasTex } from '/src/lib.js';
import { Character } from '/src/char.js';
import { Crowd } from '/src/crowd.js';
import { Pet } from '/src/animals.js';
import * as K from '/src/kit.js';

// ---------- looks ----------
export const ME = { roblox: true, skin: 0xf3c9a2, hair: 0x4a2a17, hairStyle: 'spiky', shirt: 0x3ecf8e, hoodie: true, pants: 0x2a2f3a, jeans: true,
  sneakers: 0x2f8fd6, sole: 0xffffff, scale: 0.86 };
export const DAD = { roblox: true, skin: 0xf0c8a0, hair: 0x3a2414, hairStyle: 'short', mustache: 0x3a2414, shirt: 0x4fa3e0, bowtie: 0xd9303d,
  pants: 0xc8a878, shoes: 0x6b4630, sole: 0x3a2a1e, scale: 1.0 };
export const LILY = { roblox: true, tee: true, skin: 0xf6d2b0, hair: 0xf2c25a, hairStyle: 'pigtails', shirt: 0xff8fc0, pants: 0xb68cf0,
  sneakers: 0xffffff, sole: 0xff6fb0, hat: 'bow', hatColor: 0xff3d8a, scale: 0.56 };
const MOM = { roblox: true, skin: 0xf3c9a2, hair: 0x5a3018, hairStyle: 'long', shirt: 0x7fc6f0, jacket: 0xffffff, pants: 0x3c3a5c,
  shoes: 0xd94a3d, sole: 0xffffff };
const STONE = { roblox: true, skin: 0xe8cdb4, hair: 0xc8c8c8, hairStyle: 'bald', mustache: 0xd0d0d0, glasses: true, shirt: 0xb8b8c0, jacket: 0x5a5a64,
  buttons: 0x2a2a30, tie: 0x3a3a44, pants: 0x4a4a54, shoes: 0x1e1e22, sole: 0x111111, scale: 1.02 };
const MAYOR = { roblox: true, skin: 0xf0c8a0, hair: 0x9a9a9a, hairStyle: 'short', mustache: 0x8a8a8a, shirt: 0xffffff, jacket: 0x2b3a67, buttons: 0xf2c14e,
  tie: 0xd94a3d, pants: 0x2b3a67, shoes: 0x1a1a1e, sole: 0x111111, hat: 'tophat', hatColor: 0x1e1e24, scale: 1.05 };
const CLOWN = { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0xe0453a, hairStyle: 'afro', shirt: 0xffd34d, pants: 0x2f8fd6, sneakers: 0xe0453a, sole: 0xffffff,
  scale: 0.84 };
const PAL1 = { roblox: true, tee: true, skin: 0xc68e62, hair: 0x15110e, hairStyle: 'buzz', shirt: 0x9b5cff, pants: 0x1f1f24, sneakers: 0x3ecf8e, sole: 0xffffff, scale: 0.84 };
const PAL2 = { roblox: true, tee: true, skin: 0xe8b48a, hair: 0x15110e, hairStyle: 'ponytail', shirt: 0x58c4f0, pants: 0xffffff, sneakers: 0xff6fb0, sole: 0xffffff, scale: 0.82 };
const NB1 = { roblox: true, skin: 0xe3b48b, hair: 0x2d2119, hairStyle: 'bob', shirt: 0xff8fb0, jacket: 0xffd34d, pants: 0x34405e, shoes: 0xffffff, sole: 0xdddddd };
const NB2 = { roblox: true, skin: 0xc68e62, hair: 0x15110e, hairStyle: 'short', glasses: true, shirt: 0x3ecf8e, pants: 0x3a3a44, shoes: 0x3a2a1e, sole: 0x1a1a1e };

// ---------- layout ----------
export const NWALK = -9.6, SWALK = 9.6;
export const MY_H = [0, -22];            // our house (north side, faces +z), with a porch
export const JAR = [22, -31];            // Dad's giant jar (beside our house)
export const JAR_R = 6.2, JAR_HT = 17;
export const STONE_H = [42, -22];        // Mister Stone's grey house
export const CLOWN_H = [-86, -26];       // the class clown's mansion
export const POOL = [-86, -14.2];        // its swimming pool full of coins (an above-ground pool, 16 x 6.4)
export const POOL_W = 16, POOL_D = 6.4, POOL_Y = 1.55;
export const STAGE = [104, 37];          // the town-square stage (faces -z, towards the street); its front edge is at z = 30
export const STAGE_H = 2.6;
export const MIC = [104, 31.6];          // the mic stand, at the front of the stage
export const PRIZE = [113.5, 36];        // the million-coin prize, standing on the stage
export const PODIUM = [96.5, 33.2];      // the mayor's podium
export const SEAT = [104, 18.5];         // Mister Stone's armchair, in the front row (faces +z, at the stage)
export const LILY_SPOT = [109.2, 18.6];  // me, with Lily on my shoulders, beside him
// the kitchen scene
export const KITCHEN = [0, 0];           // 30 wide, 22 deep, 15 high
export const TABLE = [0, -1.5];
export const SHELF = [5.5, 9.2, -10.4];  // Dad's little jar, on a shelf on the back wall

// ---------- textures ----------
function drawCoin(g, x, y, r, squash = 1, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(1, squash);
  const gr = g.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
  gr.addColorStop(0, '#fff3b0'); gr.addColorStop(0.5, '#ffcc3a'); gr.addColorStop(1, '#d48a0a');
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#a8650a'; g.lineWidth = r * 0.12; g.stroke();
  g.strokeStyle = 'rgba(160,96,0,0.55)'; g.lineWidth = r * 0.07; g.beginPath(); g.arc(0, 0, r * 0.7, 0, Math.PI * 2); g.stroke();
  g.restore();
}
const coinFaceTex = () => canvasTex(256, 256, (g) => {
  const gr = g.createRadialGradient(96, 86, 10, 128, 128, 128);
  gr.addColorStop(0, '#fff6c0'); gr.addColorStop(0.5, '#ffc93a'); gr.addColorStop(1, '#d98a00');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#b06a00'; g.lineWidth = 16; g.beginPath(); g.arc(128, 128, 110, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = 'rgba(255,245,190,0.8)'; g.lineWidth = 5; g.beginPath(); g.arc(128, 128, 92, Math.PI * 0.95, Math.PI * 1.6); g.stroke();
  g.fillStyle = '#e39a12'; g.strokeStyle = '#b06a00'; g.lineWidth = 5; g.beginPath();
  for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 26 : 60; g.lineTo(128 + Math.cos(a) * rr, 132 + Math.sin(a) * rr); }
  g.closePath(); g.fill(); g.stroke();
});
let _coinFace = null, _pile = null;
const coinFace = () => (_coinFace ??= coinFaceTex());
// a tile of heaped coins (wraps), for the pool, the jar fill and the big heap
const pileTile = () => (_pile ??= canvasTex(512, 512, (g) => {
  g.fillStyle = '#c4820c'; g.fillRect(0, 0, 512, 512);
  const r = rng(7);
  for (let k = 0; k < 330; k++) {
    const x = r() * 512, y = r() * 512, rad = 17 + r() * 9, sq = 0.45 + r() * 0.55, rot = r() * Math.PI;
    for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) if (x + dx > -40 && x + dx < 552 && y + dy > -40 && y + dy < 552) drawCoin(g, x + dx, y + dy, rad, sq, rot);
  }
}));
const tiled = (rx, ry) => { const t = pileTile().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.needsUpdate = true; return t; };
const pileMat = (rx, ry) => { const t = tiled(rx, ry); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.38, metalness: 0.15, emissive: 0x8a5a00, emissiveIntensity: 0.32, emissiveMap: t }); };
// a soft mound (radius 1, height 1, base at y 0)
const moundGeo = () => geo('mound', () => {
  const pts = [[0, 1], [0.22, 0.98], [0.42, 0.9], [0.6, 0.76], [0.76, 0.56], [0.88, 0.34], [0.96, 0.14], [1.0, 0.0]].map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.LatheGeometry(pts.reverse(), 40);
});

// ---------- coins: one instanced system ----------
function coinSystem(scene, cap = 3000) {
  const side = new THREE.MeshStandardMaterial({ color: 0xe8a826, metalness: 0.25, roughness: 0.32, emissive: 0x6a4400, emissiveIntensity: 0.35 });
  const face = new THREE.MeshStandardMaterial({ map: coinFace(), metalness: 0.2, roughness: 0.3, emissive: 0x7a5000, emissiveIntensity: 0.38, emissiveMap: coinFace() });
  const g = new THREE.CylinderGeometry(0.5, 0.5, 0.11, 24);
  const mesh = new THREE.InstancedMesh(g, [side, face, face], cap); mesh.castShadow = true; mesh.frustumCulled = false; scene.add(mesh);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), Sc = new THREE.Vector3();
  let n = 0;
  const C = {
    clear() { n = 0; mesh.count = 0; mesh.instanceMatrix.needsUpdate = true; },
    // a coin at p: rx/rz tilt (0 = lying flat, PI/2 = standing up), ry heading
    put(p, rx = 0, ry = 0, rz = 0, s = 1) {
      if (n >= cap) return;
      E.set(rx, ry, rz, 'YXZ'); Q.setFromEuler(E); M.compose(V.set(p[0], p[1], p[2]), Q, Sc.set(s, s, s)); mesh.setMatrixAt(n++, M);
      mesh.count = n; mesh.instanceMatrix.needsUpdate = true;
    },
    // one coin dropping out of the sky onto `land`, touching down at tl. 0: not yet, 1: falling, 2: landed (and stays), 3: landed (gone)
    fall(land, tl, T, { h = 26, fd = 0.8, seed = 0, s = 1, stay = true, drift = 1.6, flip = 1 } = {}) {
      const t0 = tl - fd; if (T < t0) return 0;
      const r = rng(seed * 7 + 3); const a = r() * 6.283, sp = (10 + r() * 8) * flip, ph = r() * 6;
      if (T < tl) {
        const k = (T - t0) / fd, q = 1 - k;
        C.put([land[0] + Math.cos(a) * drift * q, land[1] + 0.06 * s + h * (1 - k * k), land[2] + Math.sin(a) * drift * q], ph + T * sp, a, 0.35, s);
        return 1;
      }
      if (!stay) return 3;
      const k = T - tl, b = Math.abs(Math.sin(k * 13)) * Math.exp(-k * 8) * 0.45 * s, wob = Math.exp(-k * 5) * 0.45;
      C.put([land[0], land[1] + 0.06 * s + b, land[2]], wob * Math.sin(k * 22), a, wob * Math.cos(k * 22) * 0.6, s);
      return 2;
    },
    // a shower of n coins over a disc (centre c, radius r) touching down between t0 and t1; ground(x, z) gives the landing height
    rain(c, r, nn, t0, t1, T, { seed = 1, ground = () => 0, stay = true, h = 30, fd = 0.9, s = 1, life = 1e9 } = {}) {
      const R = rng(seed);
      for (let i = 0; i < nn; i++) {
        const a = R() * 6.283, d = Math.sqrt(R()) * r, x = c[0] + Math.cos(a) * d, z = c[1] + Math.sin(a) * d, tl = lerp(t0, t1, R());
        if (T > tl + life) continue;
        C.fall([x, ground(x, z), z], tl, T, { h: h * (0.8 + R() * 0.4), fd, seed: seed * 1000 + i, s: s * (0.9 + R() * 0.2), stay });
      }
    },
    // coins scattered over a mound (centre x,z, radius r, height h, base y): the visible top layer of a heap
    scatter(x, y, z, r, h, nn, { seed = 2, s = 1 } = {}) {
      const R = rng(seed);
      for (let i = 0; i < nn; i++) {
        const a = R() * 6.283, d = Math.sqrt(R()) * r * 0.97, u = d / r;
        const hy = y + h * (1 - Math.pow(u, 1.8)) * 0.98;
        C.put([x + Math.cos(a) * d, hy + 0.05, z + Math.sin(a) * d], (R() - 0.5) * 1.2 + u * 0.6 * Math.cos(a), R() * 6.28, (R() - 0.5) * 1.2, s * (0.85 + R() * 0.3));
      }
    },
    // coins flying up and out of a splash point (a dive, a jump into the heap): ballistic arcs
    splash(c, T, t0, nn, { seed = 5, up = 12, out = 5, g = 30, s = 1, ground = 0 } = {}) {
      const k = T - t0; if (k < 0) return;
      const R = rng(seed);
      for (let i = 0; i < nn; i++) {
        const a = R() * 6.283, vo = out * (0.4 + R() * 0.8), vu = up * (0.5 + R() * 0.7), dl = R() * 0.12, kk = k - dl;
        if (kk < 0) continue;
        const y = c[1] + vu * kk - 0.5 * g * kk * kk; if (y < ground - 0.5) continue;
        C.put([c[0] + Math.cos(a) * vo * kk, Math.max(y, ground + 0.06), c[2] + Math.sin(a) * vo * kk], kk * 14 + i, a, kk * 9, s * (0.9 + R() * 0.25));
      }
    },
  };
  C.clear();
  return C;
}

// ---------- props ----------
function holdIn(c, obj, side = 'R', off = [0, -2.1, 0.25], rot = [0, 0, 0]) {
  const sh = side === 'R' ? c.shR : c.shL;
  obj.position.set(...off); obj.rotation.set(...rot); sh.add(obj); return obj;
}
// a glass jar (radius r, height h, base at y 0) with a coin fill; label text on the front; returns the group with setFill(0..1)
function coinJar(r, h, { label = null, lid = false, tile = 10 } = {}) {
  const g = new THREE.Group();
  const glassM = new THREE.MeshStandardMaterial({ color: 0xd8f2ff, transparent: true, opacity: 0.2, roughness: 0.05, metalness: 0.1, side: THREE.DoubleSide, depthWrite: false });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 48, 1, true), glassM); body.position.y = h / 2; body.renderOrder = 3; g.add(body);
  const bottom = new THREE.Mesh(new THREE.CylinderGeometry(r, r, r * 0.06, 48), new THREE.MeshStandardMaterial({ color: 0xbfe4f4, transparent: true, opacity: 0.5, roughness: 0.1 }));
  bottom.position.y = r * 0.03; g.add(bottom);
  const rimM = mat(0xe8f6ff, { roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.75 });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 0.98, r * 0.06, 8, 48), rimM); rim.rotation.x = Math.PI / 2; rim.position.y = h; g.add(rim);
  const rim2 = new THREE.Mesh(new THREE.TorusGeometry(r * 0.98, r * 0.045, 8, 48), rimM); rim2.rotation.x = Math.PI / 2; rim2.position.y = h - r * 0.16; g.add(rim2);
  // two long white reflections on the glass
  const refl = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.32, depthWrite: false, toneMapped: false });
  for (const [a, w] of [[-0.62, 0.11], [-0.4, 0.04]]) {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.004, r * 1.004, h * 0.8, 6, 1, true, a, w), refl); s.position.y = h * 0.52; s.renderOrder = 4; g.add(s);
  }
  if (lid) { const l = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.04, r * 1.04, r * 0.22, 40), mat(0xd9303d, { roughness: 0.45 })); l.position.y = h + r * 0.1; g.add(l); }
  if (label) {
    const t = K.signTex(label, { bg: '#fff3d6', fg: '#c0303a', w: 768, h: 300, border: '#c0303a' });
    const lb = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.01, r * 1.01, h * 0.24, 40, 1, true, -0.62, 1.24), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }));
    lb.position.y = h * 0.62; lb.renderOrder = 5; g.add(lb);
  }
  // the coins inside: a cylinder with a heaped top
  const rx = Math.max(1, Math.round(2 * Math.PI * r * 0.95 / tile));   // whole tiles round the jar, so it wraps without a seam
  const fm = pileMat(rx, 1);
  const fill = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.95, r * 0.95, 1, 40), fm); g.add(fill);
  const top = new THREE.Mesh(moundGeo(), pileMat(rx, Math.max(0.3, r / tile))); g.add(top);
  g.setFill = (k) => {
    const hh = Math.max(0.001, k * (h - r * 0.3));
    fill.visible = top.visible = k > 0.001;
    fill.scale.y = hh; fill.position.y = hh / 2 + r * 0.06; fm.map.repeat.y = Math.max(0.05, hh * rx / (2 * Math.PI * r * 0.95));
    top.scale.set(r * 0.95, r * 0.28 * Math.min(1, k * 5), r * 0.95); top.position.y = hh + r * 0.06 - 0.01;
    g.userData.top = hh + r * 0.06 + r * 0.28 * Math.min(1, k * 5);
  };
  g.setFill(0);
  g.traverse((m) => { if (m.isMesh && !m.material.transparent) { m.castShadow = true; m.receiveShadow = true; } });
  return g;
}
function micStand(p, x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); p.add(g);
  const blk = mat(0x22242a, { roughness: 0.35, metalness: 0.4 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.0, 0.18, 20), blk); base.position.y = 0.09; g.add(base);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.0, 8), blk); pole.position.y = 1.55; g.add(pole);
  const arm = new THREE.Group(); arm.position.y = 3.05; arm.rotation.x = 0.55; g.add(arm);
  const clip = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.8, 10), blk); clip.position.y = 0.4; arm.add(clip);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 10), mat(0x9aa0aa, { roughness: 0.35, metalness: 0.55 })); head.position.y = 0.95; arm.add(head);
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return g;
}
function bigCoin(p, x, y, z, r = 3.2) {
  const g = new THREE.Group(); g.position.set(x, y, z); p.add(g);
  const t = canvasTex(512, 512, (c) => {
    const gr = c.createRadialGradient(190, 170, 20, 256, 256, 256);
    gr.addColorStop(0, '#fff6c0'); gr.addColorStop(0.55, '#ffc93a'); gr.addColorStop(1, '#d98a00');
    c.fillStyle = gr; c.fillRect(0, 0, 512, 512);
    c.strokeStyle = '#b06a00'; c.lineWidth = 30; c.beginPath(); c.arc(256, 256, 222, 0, Math.PI * 2); c.stroke();
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#9a5200';
    c.font = '900 92px Montserrat'; c.fillText('1,000,000', 256, 236);
    c.font = '900 58px Montserrat'; c.fillText('COINS', 256, 320);
  });
  const fm = new THREE.MeshStandardMaterial({ map: t, roughness: 0.3, metalness: 0.2, emissive: 0x7a5000, emissiveIntensity: 0.35, emissiveMap: t });
  const sm = new THREE.MeshStandardMaterial({ color: 0xe8a826, metalness: 0.25, roughness: 0.32, emissive: 0x6a4400, emissiveIntensity: 0.35 });
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.6, 48), [sm, fm, fm]); c.rotation.set(-Math.PI / 2, -Math.PI / 2, 0);   // the top face looks at -z (the street); spun so the text reads level
  c.position.y = r + 1.4; g.add(c);
  box(g, 2.6, 1.4, 1.6, 0xd9303d, 0, 0.7, 0, { r: 0.12 });
  box(g, 2.8, 0.25, 1.8, 0xffd34d, 0, 1.45, 0, { r: 0.05 });
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return g;
}
function armchair(p, x, z, ry = 0, color = 0x6f7f6a) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  const m = mat(color, { roughness: 0.85 });
  box(g, 4.2, 1.6, 3.6, 0, 0, 0.8, 0, { r: 0.25, material: m });
  box(g, 3.4, 0.7, 3.0, 0, 0, 1.95, 0.2, { r: 0.3, material: mat(0x7f8f7a, { roughness: 0.9 }) });   // cushion: top at y 2.3
  box(g, 4.2, 4.4, 0.9, 0, 0, 3.0, -1.4, { r: 0.35, material: m });
  for (const s of [-1, 1]) box(g, 0.8, 1.6, 3.6, 0, s * 1.75, 2.1, 0, { r: 0.3, material: m });
  for (const s of [-1, 1]) for (const zz of [-1.4, 1.4]) box(g, 0.35, 0.5, 0.35, 0x3a2a1e, s * 1.7, 0.0, zz, { r: 0.06 });
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}
function creamPie() {
  const g = new THREE.Group();
  const tin = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.75, 0.35, 24), mat(0xd8a868, { roughness: 0.7 })); g.add(tin);
  const cr = new THREE.Mesh(new THREE.SphereGeometry(0.92, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xfffaf0, { roughness: 0.55 })); cr.scale.y = 0.55; cr.position.y = 0.15; g.add(cr);
  const ch = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), mat(0xd0102a, { roughness: 0.2 })); ch.position.y = 0.66; g.add(ch);
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return g;
}
function tumbleweed() {
  const g = new THREE.Group(); const m = mat(0xa8804e, { roughness: 0.9 }); const r = rng(4);
  for (let k = 0; k < 9; k++) { const t = new THREE.Mesh(new THREE.TorusGeometry(1.1 + r() * 0.3, 0.06, 4, 18), m); t.rotation.set(r() * 6, r() * 6, r() * 6); g.add(t); }
  for (let k = 0; k < 14; k++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.6, 4), m); s.rotation.set(r() * 6, r() * 6, r() * 6); g.add(s); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}
function milkCarton() {
  const g = new THREE.Group();
  box(g, 0.6, 0.85, 0.6, 0xffffff, 0, 0, 0, { r: 0.05 });
  box(g, 0.62, 0.25, 0.62, 0x3a8fe0, 0, 0.15, 0, { r: 0.04 });
  const roof = box(g, 0.6, 0.22, 0.42, 0xffffff, 0, 0.5, 0, { r: 0.03 }); roof.rotation.x = 0.0;
  return g;
}
function puffCloud(p, x, y, z, s = 1, seed = 1, color = 0xffffff) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); p.add(g);
  const r = rng(seed), m = mat(color, { roughness: 0.95 });
  for (let k = 0; k < 9; k++) {
    const sp = new THREE.Mesh(geo('cloudpuff', () => new THREE.SphereGeometry(1, 18, 12)), m);
    const a = (k / 9) * Math.PI * 2, rr = k === 0 ? 0 : 1.6 + r() * 1.0;
    sp.position.set(Math.cos(a) * rr * 1.5, (r() - 0.3) * 0.8, Math.sin(a) * rr * 0.8); sp.scale.setScalar(1.6 + r() * 1.1); sp.scale.y *= 0.8; g.add(sp);
  }
  return g;
}
function bareTree(p, x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); p.add(g);
  const m = mat(0x5a4a40, { roughness: 0.95 });
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.6, 7, 7), m); tr.position.y = 3.5; g.add(tr);
  for (const [a, y, l, t] of [[0.6, 5.5, 3.4, 0.8], [-0.9, 6.2, 3.0, -0.7], [2.4, 4.8, 2.6, 0.9], [3.6, 6.6, 2.2, -0.6]]) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.25, l, 5), m); b.position.set(Math.cos(a) * l * 0.35, y + l * 0.3, Math.sin(a) * l * 0.35);
    b.rotation.set(Math.sin(a) * t, 0, -Math.cos(a) * t); g.add(b);
  }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}
// milk spray (Lily's nose): a pool of little white drops
function sprayPool(scene, cap = 70) {
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, emissive: 0x404040 }), cap);
  m.frustumCulled = false; m.count = 0; scene.add(m);
  const M = new THREE.Matrix4(), V = new THREE.Vector3(), Q = new THREE.Quaternion(), Sc = new THREE.Vector3();
  return (o, dir, T, t0, dur = 1.6, { rate = 40, speed = 6, seed = 3, g = 14 } = {}) => {
    let n = 0; const R = rng(seed);
    for (let i = 0; i < cap; i++) {
      const born = t0 + (i / cap) * dur, k = T - born, sp = speed * (0.7 + R() * 0.6), jx = (R() - 0.5) * 0.5, jy = (R() - 0.5) * 0.4, jz = (R() - 0.5) * 0.5;
      if (k < 0 || k > 0.55) continue;
      const x = o[0] + (dir[0] + jx) * sp * k, y = o[1] + (dir[1] + jy) * sp * k - 0.5 * g * k * k, z = o[2] + (dir[2] + jz) * sp * k;
      const sc = 1 - k / 0.7;
      M.compose(V.set(x, y, z), Q, Sc.set(sc, sc, sc)); m.setMatrixAt(n++, M);
    }
    m.count = n; m.instanceMatrix.needsUpdate = true;
    void rate;
  };
}

// ---------- the cast ----------
const V0 = new THREE.Vector3();
function cast(scene, S, town = true) {
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.me = mk('me', ME); S.dad = mk('dad', DAD); S.lily = mk('lily', LILY); S.mom = mk('mom', MOM);
  if (town) {
    S.stone = mk('stone', STONE); S.mayor = mk('mayor', MAYOR); S.clown = mk('clown', CLOWN); S.pal1 = mk('pal1', PAL1); S.pal2 = mk('pal2', PAL2);
    S.nb1 = mk('nb1', NB1); S.nb2 = mk('nb2', NB2);
    // the clown's red nose, and the cream on his face after the pie
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), mat(0xe0102a, { roughness: 0.25 })); nose.position.set(0, 0.66, 0.66); S.clown.head.add(nose);
    S.cream = new THREE.Group(); S.clown.head.add(S.cream);
    { const cm = mat(0xfffaf0, { roughness: 0.55 });
      box(S.cream, 1.36, 1.0, 0.34, 0, 0, 0.72, 0.6, { r: 0.16, material: cm });
      for (const [x, y, r] of [[-0.45, 1.25, 0.28], [0.3, 1.3, 0.32], [0.62, 0.55, 0.24], [-0.6, 0.3, 0.22], [0.05, 0.18, 0.26]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), cm); b.position.set(x, y, 0.72); S.cream.add(b); }
      const ch = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), mat(0xd0102a, { roughness: 0.2 })); ch.position.set(0.25, 1.05, 0.95); S.cream.add(ch); }
    S.dog = new Pet({ kind: 'dog', fur: 0xf4f4f4, belly: 0xffffff, ear: 0xc8a080, collar: 0xff3d8a, tag: 0xf5c542, scale: 0.95 }); S.dog.root.visible = false; scene.add(S.dog.root);
    { const tt = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 2.1, 0.8, 22, 2, true), new THREE.MeshStandardMaterial({ color: 0xff8fc0, roughness: 0.7, side: THREE.DoubleSide }));
      tt.rotation.x = Math.PI / 2; tt.position.set(0, -0.15, -0.55); S.dog.body.add(tt);
      const t2 = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.75, 0.6, 22, 1, true), new THREE.MeshStandardMaterial({ color: 0xffc0dc, roughness: 0.7, side: THREE.DoubleSide }));
      t2.rotation.x = Math.PI / 2; t2.position.set(0, -0.15, -0.15); S.dog.body.add(t2); }
    S.pie = creamPie(); S.pie.visible = false; scene.add(S.pie);
    S.tumble = tumbleweed(); S.tumble.visible = false; scene.add(S.tumble);
  }
  S.carton = holdIn(S.lily, milkCarton(), 'L', [0, -2.15, 0.3], [0, 0, 0]); S.carton.visible = false;
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  S.hand = (c, side = 'R', off = 2.05) => { c.root.updateMatrixWorld(true); const v = (side === 'R' ? c.shR : c.shL).localToWorld(V0.set(0, -off, 0)); return [v.x, v.y, v.z]; };
  S.headTop = (c) => { c.root.updateMatrixWorld(true); const v = c.head.localToWorld(V0.set(0, 1.6, 0)); return [v.x, v.y, v.z]; };
  S.nose = (c) => { c.root.updateMatrixWorld(true); const v = c.head.localToWorld(V0.set(0, 0.62, 0.7)); return [v.x, v.y, v.z]; };
  S.hideCast = () => {
    for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.scale.setScalar(c.o.scale ?? 1); }
    S.carton.visible = false;
    if (town) { S.cream.visible = false; S.dog.root.visible = false; S.pie.visible = false; S.tumble.visible = false; }
  };
}

// ---------- the town ----------
function street(p, S) {
  K.roadX(p, -400, 400, 0, { w: 14, walk: 5 });
  // our house: blue, with a porch
  S.myHouse = K.cottage(p, { x: MY_H[0], z: MY_H[1], siding: 0xa8d8f0, roof: 0x3a5a8a, door: 0xffd34d, shutter: 0xffffff, seed: 3, porch: true });
  K.mailbox(p, 5.6, -11.2, 0, 0xe0453a);
  // Dad's giant jar (hidden until the end)
  S.bigJar = coinJar(JAR_R, JAR_HT, { label: ["DAD'S", 'JAR'], tile: 13 }); S.bigJar.position.set(JAR[0], 0, JAR[1]); p.add(S.bigJar);
  // Mister Stone's grey house: grey lawn, a bare tree, a NO sign, a little grey cloud of his own
  K.cottage(p, { x: STONE_H[0], z: STONE_H[1], siding: 0x9a9aa4, roof: 0x4a4a54, door: 0x3a3a42, shutter: 0x5a5a64, seed: 12 });
  { const lawn = new THREE.Mesh(new THREE.PlaneGeometry(21, 10), mat(0x9a9a86, { roughness: 1 })); lawn.rotation.x = -Math.PI / 2; lawn.position.set(STONE_H[0], 0.04, -16.6); lawn.receiveShadow = true; p.add(lawn); }
  bareTree(p, STONE_H[0] + 7, -15.5, 1.1);
  K.signBoard(p, ['KEEP', 'OUT'], STONE_H[0] - 6.5, 3.2, -12.6, 3.2, 2.2, { bg: '#e8e8e8', fg: '#3a3a44', border: '#3a3a44' });
  box(p, 0.25, 2.4, 0.25, 0x5a4a40, STONE_H[0] - 6.5, 1.2, -12.75, { r: 0.04 });
  puffCloud(p, STONE_H[0], 28, STONE_H[1] - 4, 1.6, 9, 0x8a8a96);
  // the class clown's mansion: gold roof, and a swimming pool full of coins in front
  K.cottage(p, { x: CLOWN_H[0], z: CLOWN_H[1], siding: 0xfff4d6, roof: 0xffc531, door: 0xd94a3d, shutter: 0xff5c8a, seed: 15, W: 30, D: 16, H: 18, fence: false });
  { const [px, pz] = POOL, tile = mat(0x8fd8f0, { roughness: 0.35 }), white = mat(0xffffff, { roughness: 0.4 });
    box(p, POOL_W + 1.6, POOL_Y, POOL_D + 1.6, 0, px, POOL_Y / 2, pz, { r: 0.12, material: tile });
    box(p, POOL_W + 1.9, 0.3, POOL_D + 1.9, 0, px, POOL_Y + 0.05, pz, { r: 0.1, material: white });
    const surf = new THREE.Mesh(new THREE.BoxGeometry(POOL_W, 0.3, POOL_D), pileMat(1.6, 0.65)); surf.position.set(px, POOL_Y + 0.08, pz); surf.receiveShadow = true; p.add(surf);
    for (const [dx, dz, r, h] of [[-4, 0.6, 3.0, 0.45], [3.5, -0.8, 3.4, 0.55], [0, 1.4, 2.4, 0.35], [6.2, 1.2, 1.8, 0.3], [-6.4, -1.4, 1.6, 0.3]]) {
      const m = new THREE.Mesh(moundGeo(), pileMat(Math.max(1, Math.round(r * 0.6)), 0.4)); m.position.set(px + dx, POOL_Y + 0.2, pz + dz); m.scale.set(r, h, r * 0.8); m.receiveShadow = true; p.add(m);
    }
    // a diving board on the west end, and a little ladder
    box(p, 1.4, 1.8, 1.4, 0xffffff, px - POOL_W / 2 - 2.6, 0.9, pz, { r: 0.1 });
    S.board = box(p, 5.4, 0.25, 1.3, 0x3a8fe0, px - POOL_W / 2 - 0.9, 2.0, pz, { r: 0.06 });
    for (const s of [-1, 1]) { const rl = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.07, 6, 12, Math.PI), mat(0xd8dde4, { metalness: 0.6, roughness: 0.3 })); rl.position.set(px + POOL_W / 2 - 1.5 + s * 0.6, POOL_Y + 0.3, pz + POOL_D / 2 + 0.6); rl.rotation.y = Math.PI / 2; p.add(rl); }
    K.signBoard(p, ['CLASS CLOWN'], px + 8.5, 3.4, -11.6, 4.6, 1.4, { bg: '#ffd34d', fg: '#d94a3d', border: '#ffffff' });
    box(p, 0.25, 2.8, 0.25, 0xffffff, px + 8.5, 1.4, -11.75, { r: 0.04 });
  }
  // the other neighbours
  K.cottage(p, { x: -40, z: -22, siding: 0xffc8d8, roof: 0xb5473a, door: 0x8e44ad, shutter: 0xffffff, seed: 8, porch: true });
  K.cottage(p, { x: 74, z: -22, siding: 0xfff1c4, roof: 0xb5473a, door: 0x3ecf8e, shutter: 0x8e44ad, seed: 13 });
  for (const [x, sd, rf, dr, sd2] of [[-60, 0xe8d8f8, 0x6a4a9a, 0xffd34d, 21], [-20, 0xfff1c4, 0xb5473a, 0x2f8fd6, 22], [20, 0xffe0c8, 0x7c3e2e, 0x3ecf8e, 23], [56, 0xc8e8f8, 0x3a5a8a, 0xe0453a, 24]])
    K.cottage(p, { x, z: 22, ry: Math.PI, siding: sd, roof: rf, door: dr, shutter: 0xffffff, seed: sd2 });
  // the town square: the stage (faces the street), bunting, the prize, the mic; the mayor's podium; Mister Stone's armchair
  { const st = K.stage(p, STAGE[0], STAGE[1], { W: 26, D: 14, H: STAGE_H, back: 0x2f5d8a, banner: ['MAKE MR. STONE LAUGH!'], bannerBg: '#ffd34d', bannerFg: '#c0303a' });
    st.rotation.y = Math.PI; }
  K.bunting(p, [STAGE[0] - 13, 21.5, STAGE[1] + 6.4], [STAGE[0] + 13, 21.5, STAGE[1] + 6.4], { n: 26, sag: 2.0 });
  K.bunting(p, [STAGE[0] - 22, 11, 12], [STAGE[0] - 13, 13, 30], { n: 12, sag: 1.4 });
  K.bunting(p, [STAGE[0] + 22, 11, 12], [STAGE[0] + 13, 13, 30], { n: 12, sag: 1.4 });
  for (const s of [-1, 1]) K.lampPost(p, STAGE[0] + s * 22, 12);
  S.prize = bigCoin(p, PRIZE[0], STAGE_H, PRIZE[1]);
  S.mic = micStand(p, MIC[0], STAGE_H, MIC[1]);
  S.podium = K.podium(p, PODIUM[0], PODIUM[1], Math.PI) ?? null;
  if (S.podium) S.podium.position.y = STAGE_H;
  S.chairS = armchair(p, SEAT[0], SEAT[1], 0);
  // trees, lamps, the odd car
  for (const [x, s, k] of [[-58, 1.1, 1], [-20, 1.0, 2], [28, 1.0, 3], [58, 1.1, 1], [88, 1.0, 2], [-110, 1.2, 4]]) K.leafyTree(p, x, -13.2, s, k);
  for (const [x, s] of [[-78, 1.0], [-40, 1.1], [0, 1.0], [38, 1.1], [70, 1.0], [140, 1.1]]) K.leafyTree(p, x, 13.0, s, 4);
  for (const x of [-96, -64, -24, 24, 60, 92, 126]) K.lampPost(p, x, -8.8);
  for (const x of [-90, -50, -10, 30, 66, 150]) K.lampPost(p, x, 8.8);
  K.car(p, -150, -4.2, Math.PI / 2, 0x3ecf8e); K.car(p, 190, 4.0, -Math.PI / 2, 0xffd34d);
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
  for (const [x, y, z, s, sd] of [[-30, 60, -90, 2.6, 1], [40, 64, -120, 3.0, 2], [120, 58, -80, 2.4, 3], [-110, 62, -110, 2.8, 4], [180, 66, 120, 3.0, 5], [60, 62, 140, 2.6, 6]])
    puffCloud(scene, x, y, z, s, sd);
  cast(scene, S, true);
  S.coin = coinSystem(scene, 3000);
  S.heap = new THREE.Mesh(moundGeo(), pileMat(6, 3)); S.heap.castShadow = true; S.heap.receiveShadow = true; S.heap.visible = false; scene.add(S.heap);
  S.setHeap = (x, z, r, h, y = 0) => { S.heap.visible = r > 0.01; S.heap.position.set(x, y, z); S.heap.scale.set(r, h, r); };
  S.heapY = (x, z) => { if (!S.heap.visible) return 0; const r = S.heap.scale.x, u = Math.hypot(x - S.heap.position.x, z - S.heap.position.z) / r; return u >= 1 ? 0 : S.heap.position.y + S.heap.scale.y * (1 - Math.pow(u, 1.8)); };
  S.spray = sprayPool(scene);
  S.jarSmall = coinJar(0.85, 2.1, { label: ['DAD'], tile: 6 }); S.jarSmall.visible = false; scene.add(S.jarSmall);
  S.ball = new THREE.Mesh(new THREE.SphereGeometry(0.55, 18, 12), mat(0xe0453a, { roughness: 0.4 })); S.ball.castShadow = true; S.ball.visible = false; scene.add(S.ball);
  S.balls = [0xffd34d, 0x2f8fd6, 0x3ecf8e].map((c) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 10), mat(c, { roughness: 0.35 })); b.castShadow = true; b.visible = false; scene.add(b); return b; });
  S.fol = new Crowd(scene, Array.from({ length: 220 }, () => ({ x: 0, z: 0 })), { seed: 9, faces: ['happy', 'smile', 'laugh', 'starry', 'sweet', 'neutral', 'stare', 'annoyed', 'shock', 'nervous'] });
  S.crowds = [S.fol];
  S.burst = K.sparkle(scene); S.burst2 = K.sparkle(scene); S.burst3 = K.sparkle(scene);
  S.place = (cw, T, n, fn, { mode = 'idle', face = null, look = null, offset = 0, faceMix = null, scale = 1 } = {}) => {
    for (const p of cw.people) if (p.i >= offset && p.i < offset + n) { p.s0 ??= p.s; p.s = p.s0 * scale; const q = fn(p); p.x = q[0]; p.z = q[1]; p.ry = q[2] ?? p.ry; p.y = q[3] ?? 0; }
    cw.update(T, { mode, face, look, faceMix, keep: (p) => p.i >= offset && p.i < offset + n });
  };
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
    S.hideCast(); S.coin.clear(); S.heap.visible = false; S.spray([0, -99, 0], [0, 1, 0], 0, 1e9);
    for (const cw of S.crowds) cw.visible = false;
    for (const b of [S.burst, S.burst2, S.burst3]) b([0, 0, 0], 1, 0);
    S.bigJar.visible = false; S.bigJar.setFill(0); S.jarSmall.visible = false; S.ball.visible = false; for (const b of S.balls) b.visible = false;
    if (S.podium) S.podium.visible = false;
    for (const p of S.fol.people) { p.y = 0; if (p.s0) p.s = p.s0; }
  };
  S.reset();
  return S;
}

// ---------- our kitchen, at dinner ----------
export function makeKitchen() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.background = new THREE.Color(0xfff1c4);
  S.hemi = new THREE.HemisphereLight(0xfff4e0, 0x8a6a4a, 1.25); scene.add(S.hemi);
  S.sun = new THREE.DirectionalLight(0xffe2b0, 1.6); S.sun.position.set(-14, 26, 22); S.sun.castShadow = true; S.sun.shadow.mapSize.set(2048, 2048);
  Object.assign(S.sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 100 }); S.sun.shadow.bias = -0.0004; scene.add(S.sun);
  S.lamp = new THREE.PointLight(0xffd8a0, 60, 36, 1.4); S.lamp.position.set(TABLE[0], 11, TABLE[1]); scene.add(S.lamp);
  S.light = () => {};
  const [rx, rz] = KITCHEN;
  K.room(scene, rx, rz, { W: 30, D: 22, H: 15, wall: 0xfff1c4, floor: 'wood', window: false, wallpaper: 'stripe' });
  // a window with the evening street in it
  { const t = canvasTex(256, 200, (g) => { const gr = g.createLinearGradient(0, 0, 0, 200); gr.addColorStop(0, '#6a8ae0'); gr.addColorStop(0.7, '#ffb080'); gr.addColorStop(1, '#ffd8a0'); g.fillStyle = gr; g.fillRect(0, 0, 256, 200);
      g.fillStyle = '#4a7a4a'; for (let k = 0; k < 7; k++) { g.beginPath(); g.arc(20 + k * 40, 190, 26, 0, Math.PI * 2); g.fill(); } });
    const w = new THREE.Mesh(new THREE.PlaneGeometry(7, 5.4), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); w.position.set(rx - 6, 8.6, rz - 10.65); scene.add(w);
    box(scene, 7.8, 6.2, 0.3, 0xffffff, rx - 6, 8.6, rz - 10.8, { r: 0.04 });
    box(scene, 0.22, 5.4, 0.2, 0xffffff, rx - 6, 8.6, rz - 10.5, { r: 0.02 }); box(scene, 7, 0.22, 0.2, 0xffffff, rx - 6, 8.6, rz - 10.5, { r: 0.02 });
    for (const s of [-1, 1]) box(scene, 1.4, 7.4, 0.3, 0xe0453a, rx - 6 + s * 4.4, 8.6, rz - 10.5, { r: 0.1 }); }
  // counters and cupboards along the back wall (right), a fridge (left)
  { const cab = mat(0x7fc6a8, { roughness: 0.6 }), top = mat(0xf4f4f4, { roughness: 0.3 });
    box(scene, 9, 3.6, 2.6, 0, rx + 8.5, 1.8, rz - 9.4, { r: 0.08, material: cab });
    box(scene, 9.3, 0.3, 2.8, 0, rx + 8.5, 3.75, rz - 9.4, { r: 0.05, material: top });
    box(scene, 9, 3.0, 1.6, 0, rx + 8.5, 12.2, rz - 10.0, { r: 0.08, material: cab });
    for (let k = 0; k < 3; k++) box(scene, 0.6, 0.18, 0.1, 0xffd34d, rx + 5.5 + k * 3, 2.9, rz - 8.05, { r: 0.04 });
    box(scene, 4.2, 9.5, 3.4, 0xf2f2f2, rx - 12.2, 4.75, rz - 9.0, { r: 0.3 });
    box(scene, 0.25, 2.2, 0.2, 0xb0b0b8, rx - 10.6, 6.6, rz - 7.25, { r: 0.05 });
    // the shelf for Dad's jar, and a couple of mugs and a plant
    box(scene, 6.5, 0.3, 1.5, 0xc89060, SHELF[0], SHELF[1] - 0.15, SHELF[2] + 0.5, { r: 0.05 });
    for (const [dx, c] of [[-2.4, 0xd9303d], [2.4, 0x2f8fd6]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.32, 0.7, 14), mat(c)); m.position.set(SHELF[0] + dx, SHELF[1] + 0.35, SHELF[2] + 0.5); scene.add(m); } }
  S.jar = coinJar(0.85, 2.1, { label: ['DAD'] }); S.jar.position.set(SHELF[0], SHELF[1], SHELF[2] + 0.5); scene.add(S.jar);
  // the dinner table: a checked cloth, plates of spaghetti, Lily's booster seat
  S.table = K.table(scene, TABLE[0], TABLE[1], { W: 13, D: 6.4, H: 2.6 });   // Roblox-sized: legs are short, so tables and chairs are low
  { const ck = canvasTex(256, 256, (g) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(220,60,60,0.75)'; for (let i = 0; i < 8; i++) { g.fillRect(i * 32, 0, 16, 256); g.fillRect(0, i * 32, 256, 16); } }, { repeat: [3, 1.5] });
    const cl = new THREE.Mesh(new THREE.BoxGeometry(13.3, 0.12, 6.7), new THREE.MeshStandardMaterial({ map: ck, roughness: 0.85 })); cl.position.set(TABLE[0], 2.86, TABLE[1]); cl.receiveShadow = true; scene.add(cl);
    const ty = 2.94;
    for (const [dx, dz] of [[-3.6, -1.8], [0, -1.8], [3.6, -1.8], [-5.0, 1.0], [5.2, 1.0]]) {
      const pl = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 0.8, 0.12, 22), mat(0xffffff, { roughness: 0.25 })); pl.position.set(TABLE[0] + dx, ty, TABLE[1] + dz); pl.receiveShadow = true; scene.add(pl);
      const sp = new THREE.Mesh(new THREE.SphereGeometry(0.62, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xf2c86a, { roughness: 0.6 })); sp.scale.y = 0.55; sp.position.set(TABLE[0] + dx, ty + 0.05, TABLE[1] + dz); scene.add(sp);
      const sc = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 8), mat(0xd0302a, { roughness: 0.5 })); sc.scale.y = 0.5; sc.position.set(TABLE[0] + dx, ty + 0.36, TABLE[1] + dz); scene.add(sc);
    }
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.9, 14), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })); glass.position.set(TABLE[0] + 4.9, ty + 0.45, TABLE[1] - 2.0); scene.add(glass);
    const bowl = new THREE.Mesh(new THREE.SphereGeometry(1.1, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat(0xffd34d)); bowl.position.set(TABLE[0] - 1.6, ty + 0.9, TABLE[1] + 1.4); scene.add(bowl);
    const salad = new THREE.Mesh(new THREE.SphereGeometry(1.0, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x5dbb4f, { roughness: 0.8 })); salad.scale.y = 0.4; salad.position.set(TABLE[0] - 1.6, ty + 0.85, TABLE[1] + 1.4); scene.add(salad); }
  S.chairs = [];
  for (const [x, z, ry, c] of [[-3.6, -5.6, 0, 0xc89060], [0, -5.6, 0, 0xc89060], [3.6, -5.6, 0, 0xff8fc0]]) { const ch = K.chair(scene, TABLE[0] + x, TABLE[1] + z, ry, c); ch.scale.y = 0.72; S.chairs.push(ch); }   // seat top at y 1.78
  box(scene, 2.2, 1.0, 2.2, 0xff8fc0, TABLE[0] + 3.6, 2.28, TABLE[1] - 5.5, { r: 0.2 });   // Lily's booster cushion: top at y 2.78
  K.rug(scene, rx, rz + 6.5, 12, 4, 0xe86a7a);
  K.frame(scene, rx + 1.5, 9.2, rz - 10.65, 3.4, 2.6, 0xffffff, '#ffd34d');
  // a hanging lamp over the table
  { const sh = new THREE.Mesh(new THREE.ConeGeometry(1.8, 1.3, 20, 1, true), new THREE.MeshStandardMaterial({ color: 0xffd34d, emissive: 0xffb050, emissiveIntensity: 0.35, side: THREE.DoubleSide }));
    sh.position.set(TABLE[0], 12.0, TABLE[1]); scene.add(sh); box(scene, 0.08, 2.6, 0.08, 0x3a3a3a, TABLE[0], 13.9, TABLE[1], { r: 0.02 }); }
  cast(scene, S, false);
  S.coin = coinSystem(scene, 400);
  S.burst = K.sparkle(scene); S.burst2 = K.sparkle(scene);
  S.reset = () => { S.hideCast(); S.coin.clear(); for (const b of [S.burst, S.burst2]) b([0, 0, 0], 1, 0); S.jar.setFill(0); };
  S.reset();
  return S;
}
