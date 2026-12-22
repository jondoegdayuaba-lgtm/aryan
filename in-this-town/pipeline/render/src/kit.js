// Shared world kit for the bright Roblox-style episodes (Part 15 on): lighting, sky, mountains, lush trees,
// houses, roads, street props, fair props, vehicles, interiors. Everything is plain three.js, built from boxes.
import * as THREE from 'three';
import { box, mat, rbox, geo, canvasTex, skyDome, rng, clamp, glowSprite } from './lib.js';

// ---------- textures ----------
const texCache = {};
const TX = (n, f) => texCache[n] || (texCache[n] = f());
export function grain(g, w, h, seed, amt) {
  const r = rng(seed); const im = g.getImageData(0, 0, w, h);
  for (let i = 0; i < im.data.length; i += 4) { const v = (r() - 0.5) * amt; im.data[i] += v; im.data[i + 1] += v; im.data[i + 2] += v; }
  g.putImageData(im, 0, 0);
}
export const sidingTex = () => TX('siding', () => canvasTex(128, 256, (g, w, h) => {
  g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 32) {
    const gr = g.createLinearGradient(0, y, 0, y + 32);
    gr.addColorStop(0, 'rgba(255,255,255,0.35)'); gr.addColorStop(0.75, 'rgba(0,0,0,0.02)'); gr.addColorStop(1, 'rgba(0,0,0,0.22)');
    g.fillStyle = gr; g.fillRect(0, y, w, 32);
    g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(0, y + 30, w, 2);
  }
  grain(g, w, h, 4, 16);
}, { repeat: [3, 2.2] }));
export const brickTex = () => TX('brick', () => canvasTex(256, 256, (g, w, h) => {
  const r = rng(17);
  g.fillStyle = '#e9e1d6'; g.fillRect(0, 0, w, h);
  for (let row = 0; row < 16; row++) for (let x = -32; x < w; x += 32) {
    const off = (row % 2) * 16, v = 0.85 + r() * 0.2;
    g.fillStyle = `rgb(${Math.floor(255 * v)},${Math.floor(250 * v)},${Math.floor(245 * v)})`;
    g.fillRect(x + off + 1, row * 16 + 1, 30, 14);
  }
  grain(g, w, h, 3, 14);
}, { repeat: [4, 4] }));
export const shingleTex = () => TX('shingle', () => canvasTex(256, 256, (g, w, h) => {
  const r = rng(9);
  g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, w, h);
  for (let row = 0; row < 8; row++) {
    const off = (row % 2) * 16;
    for (let x = -32; x < w; x += 32) {
      const v = 170 + Math.floor(r() * 70);
      g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x + off + 1, row * 32 + 1, 30, 30);
      g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x + off + 1, row * 32 + 26, 30, 5);
    }
  }
  grain(g, w, h, 5, 22);
}, { repeat: [3, 2] }));
export const tileTex = (rep = 7) => TX('tiles' + rep, () => canvasTex(512, 512, (g, w, h) => {
  const r = rng(13);
  g.fillStyle = '#8f8a80'; g.fillRect(0, 0, w, h);
  const n = 8, s = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const v = 205 + Math.floor(r() * 35);
    g.fillStyle = `rgb(${v},${v - 8},${v - 22})`; g.fillRect(i * s + 3, j * s + 3, s - 6, s - 6);
  }
  grain(g, w, h, 6, 20);
}, { repeat: [rep, rep] }));
export const grassTex = () => TX('grass', () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#74c751'; g.fillRect(0, 0, w, h);
  const r = rng(21);
  for (let i = 0; i < 1800; i++) { g.fillStyle = r() < 0.5 ? 'rgba(40,120,40,0.32)' : 'rgba(180,240,120,0.3)'; g.fillRect(r() * w, r() * h, 2, 5); }
  grain(g, w, h, 7, 16);
}, { repeat: [260, 260] }));
export const asphaltTex = () => TX('asphalt', () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#585d68'; g.fillRect(0, 0, w, h); grain(g, w, h, 8, 30);
}, { repeat: [1, 1] }));
export const woodTex = () => TX('wood', () => canvasTex(512, 512, (g, w, h) => {
  const r = rng(11);
  for (let i = 0; i < 8; i++) {
    const v = 175 + Math.floor(r() * 40);
    g.fillStyle = `rgb(${v},${Math.floor(v * 0.66)},${Math.floor(v * 0.42)})`; g.fillRect(0, i * 64, w, 64);
    g.fillStyle = 'rgba(60,30,10,0.45)'; g.fillRect(0, i * 64, w, 3);
    g.fillRect(r() * w, i * 64, 3, 64);
    g.fillStyle = 'rgba(255,230,200,0.07)'; for (let k = 0; k < 6; k++) g.fillRect(0, i * 64 + 8 + k * 9, w, 2);
  }
}, { repeat: [3, 3] }));
export const carpetTex = (color = '#d9a0c8') => TX('carpet' + color, () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = color; g.fillRect(0, 0, w, h); grain(g, w, h, 19, 26);
}, { repeat: [4, 4] }));
export const cloudTex = () => TX('cloud', () => canvasTex(256, 128, (g, w, h) => {
  const r = rng(31);
  for (let i = 0; i < 26; i++) {
    const x = 40 + r() * 176, y = 52 + r() * 40 - Math.abs(x - 128) * 0.15, rad = 18 + r() * 30;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.6, 'rgba(250,252,255,0.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
  const sh = g.createLinearGradient(0, 60, 0, 128); sh.addColorStop(0, 'rgba(150,170,200,0)'); sh.addColorStop(1, 'rgba(150,170,200,0.35)');
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = sh; g.fillRect(0, 0, w, h);
}));
export const puffTex = () => TX('puff', () => canvasTex(128, 128, (g, w, h) => {
  const r = rng(44);
  for (let i = 0; i < 9; i++) {
    const x = 34 + r() * 60, y = 34 + r() * 60, rad = 18 + r() * 18;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.7, 'rgba(255,255,255,0.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
}));
export const burstTex = () => TX('burst', () => canvasTex(256, 256, (g, w, h) => {
  const r = rng(41), cx = w / 2, cy = h / 2;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + r() * 0.2, len = (0.55 + r() * 0.45) * w * 0.5, wid = 0.1 + r() * 0.08;
    const gr = g.createLinearGradient(cx, cy, cx + Math.cos(a) * len, cy + Math.sin(a) * len);
    gr.addColorStop(0, 'rgba(255,255,240,1)'); gr.addColorStop(0.6, 'rgba(255,240,170,0.8)'); gr.addColorStop(1, 'rgba(255,220,120,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(cx + Math.cos(a - wid) * 14, cy + Math.sin(a - wid) * 14);
    g.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len); g.lineTo(cx + Math.cos(a + wid) * 14, cy + Math.sin(a + wid) * 14); g.fill();
  }
  const c = g.createRadialGradient(cx, cy, 0, cx, cy, w * 0.22);
  c.addColorStop(0, 'rgba(255,255,255,1)'); c.addColorStop(1, 'rgba(255,240,180,0)');
  g.fillStyle = c; g.fillRect(0, 0, w, h);
}));

// A flat sign: text on a coloured board (returns a texture). lines: string or [string...]
export function signTex(lines, { w = 512, h = 256, bg = '#ffffff', fg = '#222', font = 900, border = null, size = null, stroke = null } = {}) {
  const L = Array.isArray(lines) ? lines : [lines];
  return TX('sign:' + JSON.stringify([L, w, h, bg, fg, font, border, size, stroke]), () => canvasTex(w, h, (g) => {
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
    if (border) { g.strokeStyle = border; g.lineWidth = h * 0.06; g.strokeRect(h * 0.04, h * 0.04, w - h * 0.08, h - h * 0.08); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    let sz = size || Math.floor(h * 0.62 / L.length);
    for (const s of L) { g.font = `${font} ${sz}px Montserrat`; const tw = g.measureText(s).width; if (tw > w * 0.9) sz = Math.floor(sz * w * 0.9 / tw); }
    g.font = `${font} ${sz}px Montserrat`;
    L.forEach((s, i) => {
      const y = h / 2 + (i - (L.length - 1) / 2) * sz * 1.12;
      if (stroke) { g.lineWidth = sz * 0.16; g.strokeStyle = stroke; g.strokeText(s, w / 2, y); }
      g.fillStyle = fg; g.fillText(s, w / 2, y);
    });
  }));
}
export function signBoard(p, text, x, y, z, w, h, opts = {}, ry = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: signTex(text, { w: 512, h: Math.round(512 * h / w), ...opts }), roughness: 0.6, transparent: !opts.bg }));
  m.position.set(x, y, z); m.rotation.y = ry; p.add(m); return m;
}

// ---------- lighting + sky ----------
export function daylight(scene, { top = 0x2f86e0, bottom = 0xcfe8ff, fog = 0xcfe6fb, near = 260, far = 1750, sun = 3.0, hemi = 1.25, shadow = 80 } = {}) {
  const S = {};
  S.sky = skyDome(scene, top, bottom);
  S.sky.scale.setScalar(3.5);
  scene.fog = new THREE.Fog(fog, near, far);
  S.hemi = new THREE.HemisphereLight(0xdcefff, 0x7fae5a, hemi); scene.add(S.hemi);
  S.sun = new THREE.DirectionalLight(0xfff0d6, sun);
  S.sun.castShadow = true; S.sun.shadow.mapSize.set(2048, 2048);
  Object.assign(S.sun.shadow.camera, { left: -shadow, right: shadow, top: shadow, bottom: -shadow, near: 1, far: 500 });
  S.sun.shadow.bias = -0.0004; S.sun.shadow.normalBias = 0.03;
  scene.add(S.sun); scene.add(S.sun.target);
  // keep the shadow box on what the camera looks at
  S.sunAt = (x, z, k = 1) => {
    S.sun.position.set(x + 55 * k, 95 * k, z + 75 * k); S.sun.target.position.set(x, 0, z);
    S.sun.shadow.camera.left = S.sun.shadow.camera.bottom = -shadow * k; S.sun.shadow.camera.right = S.sun.shadow.camera.top = shadow * k;
    S.sun.shadow.camera.updateProjectionMatrix();
  };
  S.sunAt(0, 0);
  // clouds
  const cr = rng(88);
  for (let i = 0; i < 34; i++) {
    const a = cr() * Math.PI * 2, rr = 700 + cr() * 500;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex(), color: 0xffffff, transparent: true, depthWrite: false, fog: false }));
    s.position.set(Math.sin(a) * rr, 160 + cr() * 220, Math.cos(a) * rr);
    const k = 220 + cr() * 220; s.scale.set(k, k * 0.5, 1); scene.add(s);
  }
  return S;
}

// low-poly mountains in a ring far away, green slopes with snowy tops
export function mountains(scene, { r0 = 900, r1 = 1150, n = 26, seed = 61, gap = null } = {}) {
  const r = rng(seed);
  const g = new THREE.Group(); scene.add(g);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + r() * 0.15;
    if (gap && gap(a)) continue;
    const d = r0 + r() * (r1 - r0), H = 180 + r() * 240, R = 170 + r() * 160;
    const geo1 = new THREE.ConeGeometry(R, H, 7 + Math.floor(r() * 3), 3);
    const pos = geo1.attributes.position;
    for (let k = 0; k < pos.count; k++) { const y = pos.getY(k); if (y < H / 2 - 1) { pos.setX(k, pos.getX(k) * (0.85 + r() * 0.3)); pos.setZ(k, pos.getZ(k) * (0.85 + r() * 0.3)); pos.setY(k, y + (r() - 0.5) * 14); } }
    geo1.computeVertexNormals();
    const m = new THREE.Mesh(geo1, new THREE.MeshStandardMaterial({ color: [0x5f9b55, 0x6aa65a, 0x58904f][i % 3], roughness: 1, flatShading: true }));
    m.position.set(Math.sin(a) * d, H / 2 - 20, Math.cos(a) * d); m.rotation.y = r() * 3; g.add(m);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(R * 0.32, H * 0.3, 7), new THREE.MeshStandardMaterial({ color: 0xf4f8ff, roughness: 0.9, flatShading: true }));
    cap.position.set(m.position.x, H - 20 - H * 0.15 + 1, m.position.z); cap.rotation.y = m.rotation.y; g.add(cap);
  }
  return g;
}

// ---------- trees ----------
const leafGeo = () => geo('leafIco', () => new THREE.IcosahedronGeometry(1, 1));
const LEAF_GREENS = [0x4fae45, 0x5dbb4f, 0x68c457, 0x3f9b3c, 0x77cf5e];
// a lush roundish tree made of flat-shaded clumps; kind 'round' | 'tall' | 'blossom'
export function leafyTree(p, x, z, s = 1, seed = 1, kind = 'round') {
  const r = rng(seed);
  const t = new THREE.Group(); t.position.set(x, 0, z); t.scale.setScalar(s); t.rotation.y = r() * 6; p.add(t);
  const trunk = new THREE.Mesh(geo('trunk', () => new THREE.CylinderGeometry(0.55, 0.85, 8, 7)), mat(0x7a5236, { roughness: 0.95, flatShading: true }));
  trunk.position.y = 4; trunk.castShadow = true; t.add(trunk);
  for (let k = 0; k < 2; k++) { const b = new THREE.Mesh(geo('branch', () => new THREE.CylinderGeometry(0.22, 0.35, 3.4, 6)), trunk.material); b.position.set(k ? 1.1 : -1.0, 7.2, k ? 0.3 : -0.2); b.rotation.z = k ? -0.7 : 0.7; t.add(b); }
  const cols = kind === 'blossom' ? [0xffb3d1, 0xff9ac4, 0xffc7de, 0xf7a1c8] : LEAF_GREENS;
  const n = kind === 'tall' ? 9 : 11;
  for (let k = 0; k < n; k++) {
    const a = r() * Math.PI * 2, d = k === 0 ? 0 : 1.4 + r() * 2.2;
    const y = kind === 'tall' ? 8 + r() * 7 : 9 + r() * 3.4 - d * 0.35;
    const rad = (kind === 'tall' ? 2.0 : 2.4) + r() * 1.4;
    const m = new THREE.Mesh(leafGeo(), mat(cols[Math.floor(r() * cols.length)], { roughness: 0.88, flatShading: true }));
    m.position.set(Math.cos(a) * d, y, Math.sin(a) * d); m.scale.set(rad, rad * (0.85 + r() * 0.25), rad); m.rotation.set(r() * 3, r() * 3, 0);
    m.castShadow = true; m.receiveShadow = true; t.add(m);
  }
  return t;
}
export function pine(p, x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); p.add(g);
  box(g, 1.2, 5, 1.2, 0x6b4630, 0, 2.5, 0, { r: 0.1 });
  const cols = [0x2f6b3a, 0x377a43, 0x2c5f35];
  [[7.5, 5.5, 4], [6, 4.5, 8.2], [4.5, 3.4, 11.8], [3.2, 2.3, 14.6]].forEach(([r0, hgt, y], i) => {
    const m = new THREE.Mesh(geo('pc' + i, () => new THREE.ConeGeometry(r0 * 0.75, hgt * 1.25, 8)), mat(cols[i % 3], { roughness: 0.9, flatShading: true }));
    m.position.y = y; m.castShadow = true; m.receiveShadow = true; g.add(m);
  });
  return g;
}
// many background trees for two draw calls: instanced trunks + instanced clumps
export function forest(p, spots, { seed = 7, shadows = false } = {}) {
  const r = rng(seed);
  const nC = spots.length * 5;
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.6, 0.9, 8, 6), mat(0x7a5236, { roughness: 1, flatShading: true }), spots.length);
  const clumps = new THREE.InstancedMesh(leafGeo(), new THREE.MeshStandardMaterial({ roughness: 0.9, flatShading: true }), nC);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(), c = new THREE.Color();
  let ci = 0;
  spots.forEach(([x, z, s = 1], i) => {
    M.compose(v.set(x, 4 * s, z), q.identity(), sc.set(s, s, s)); trunks.setMatrixAt(i, M);
    for (let k = 0; k < 5; k++) {
      const a = r() * 6.28, d = k ? (1.6 + r() * 1.8) * s : 0, rad = (2.4 + r() * 1.5) * s;
      M.compose(v.set(x + Math.cos(a) * d, (9.5 + r() * 2.5) * s - d * 0.3, z + Math.sin(a) * d), q.setFromEuler(e.set(r() * 3, r() * 3, 0)), sc.set(rad, rad * 0.95, rad));
      clumps.setMatrixAt(ci, M); clumps.setColorAt(ci, c.setHex(LEAF_GREENS[Math.floor(r() * LEAF_GREENS.length)])); ci++;
    }
  });
  trunks.castShadow = clumps.castShadow = shadows; trunks.receiveShadow = clumps.receiveShadow = true;
  p.add(trunks); p.add(clumps);
  return { trunks, clumps };
}
export function bush(p, x, z, s = 1, color = 0x4fae45, flowers = null) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const r = rng(Math.floor(x * 7 + z * 13));
  for (let k = 0; k < 3; k++) {
    const m = new THREE.Mesh(leafGeo(), mat(k === 1 ? color : LEAF_GREENS[(k + 1) % 5], { roughness: 0.9, flatShading: true }));
    m.position.set((k - 1) * 0.9 * s, 0.9 * s, (r() - 0.5) * 0.6 * s); m.scale.setScalar(s * (1.05 + r() * 0.3)); m.castShadow = true; m.receiveShadow = true; g.add(m);
  }
  if (flowers) for (let k = 0; k < 7; k++) {
    const f = new THREE.Mesh(geo('flower', () => new THREE.SphereGeometry(0.2, 6, 5)), mat(flowers, { roughness: 0.5 }));
    const a = r() * 6.28; f.position.set(Math.cos(a) * 1.2 * s, (1.0 + r() * 0.9) * s, Math.sin(a) * 0.9 * s + 0.4 * s); g.add(f);
  }
  return g;
}
export function flowerBed(p, x, z, w, d, colors = [0xff5c8a, 0xffd34d, 0xffffff, 0xb68cf0]) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  box(g, w, 0.5, d, 0x7a4a2a, 0, 0.25, 0, { r: 0.05 });
  const r = rng(Math.floor(x * 3 + z));
  for (let k = 0; k < w * d * 1.4; k++) {
    const f = new THREE.Mesh(geo('flower', () => new THREE.SphereGeometry(0.2, 6, 5)), mat(colors[k % colors.length], { roughness: 0.5 }));
    f.position.set((r() - 0.5) * (w - 0.4), 0.65 + r() * 0.2, (r() - 0.5) * (d - 0.4)); f.scale.setScalar(1 + r() * 0.6); g.add(f);
    if (k % 2 === 0) { const l = new THREE.Mesh(leafGeo(), mat(0x4fae45, { flatShading: true })); l.position.set(f.position.x, 0.5, f.position.z); l.scale.setScalar(0.32); g.add(l); }
  }
  return g;
}

// ---------- houses ----------
export function cottage(p, { x, z, ry = 0, siding = 0xf3dcae, roof = 0xb5473a, door = 0xd94a3d, shutter = 0x2f5d8a, seed = 1, fence = true, porch = false, W = 20, D = 14, H = 14 }) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  const r = rng(seed);
  box(g, W + 0.8, 1.0, D + 0.8, 0x9b9189, 0, 0.5, -D / 2, { r: 0.08 });
  const wallMat = new THREE.MeshStandardMaterial({ color: siding, map: sidingTex(), roughness: 0.8 });
  const walls = new THREE.Mesh(new THREE.BoxGeometry(W, H - 1, D), wallMat);
  walls.position.set(0, 1 + (H - 1) / 2, -D / 2); walls.castShadow = walls.receiveShadow = true; g.add(walls);
  const tri = new THREE.Shape(); tri.moveTo(-W / 2, 0); tri.lineTo(W / 2, 0); tri.lineTo(0, 6.6); tri.lineTo(-W / 2, 0);
  const gable = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: D, bevelEnabled: false }), wallMat);
  gable.position.set(0, H, -D); gable.castShadow = gable.receiveShadow = true; g.add(gable);
  const roofMat = new THREE.MeshStandardMaterial({ color: roof, map: shingleTex(), roughness: 0.85 });
  const ang = Math.atan2(6.6, W / 2), len = Math.hypot(W / 2, 6.6) + 1.4;
  for (const s of [-1, 1]) {
    const slab = new THREE.Mesh(rbox(len, 0.6, D + 2.0, 0.06), roofMat);
    slab.position.set(s * (W / 4 + 0.05), H + 3.3 + 0.45, -D / 2); slab.rotation.z = -s * ang;
    slab.castShadow = slab.receiveShadow = true; g.add(slab);
  }
  box(g, 2.2, 6, 2.2, 0xa0523d, W / 2 - 4.5, H + 5.5, -D * 0.55, { r: 0.05 });
  box(g, 2.6, 0.5, 2.6, 0x7c3e2e, W / 2 - 4.5, H + 8.6, -D * 0.55, { r: 0.05 });
  const winMat = new THREE.MeshStandardMaterial({ color: 0x9fd3f2, roughness: 0.1, metalness: 0.15, emissive: new THREE.Color(0xffd27a), emissiveIntensity: 0 });
  const win = (wx, wy, ww, wh, sh = true) => {
    box(g, ww + 0.6, wh + 0.6, 0.35, 0xf7f5ef, wx, wy, 0.12, { r: 0.04 });
    box(g, ww, wh, 0.2, 0, wx, wy, 0.25, { r: 0.02, material: winMat, cast: false });
    box(g, 0.16, wh, 0.12, 0xf7f5ef, wx, wy, 0.38, { r: 0.02, cast: false });
    box(g, ww, 0.16, 0.12, 0xf7f5ef, wx, wy, 0.38, { r: 0.02, cast: false });
    if (sh && shutter) for (const sx of [-1, 1]) box(g, ww * 0.4, wh + 0.3, 0.18, shutter, wx + sx * (ww / 2 + ww * 0.2 + 0.35), wy, 0.18, { r: 0.03 });
    box(g, ww + 0.9, 0.3, 0.7, 0xf7f5ef, wx, wy - wh / 2 - 0.4, 0.4, { r: 0.04 });
  };
  win(-6.4, 5.2, 3.4, 3.8); win(6.4, 5.2, 3.4, 3.8);
  win(-6.4, 10.8, 3.0, 3.0); win(0, 10.8, 3.0, 3.0); win(6.4, 10.8, 3.0, 3.0);
  win(0, H + 2.3, 2.0, 1.7, false);
  // window boxes with flowers
  for (const wx of [-6.4, 6.4]) { box(g, 4, 0.7, 0.9, 0x8a5a3a, wx, 2.9, 0.7, { r: 0.05 }); for (let k = 0; k < 6; k++) { const f = new THREE.Mesh(geo('flower', () => new THREE.SphereGeometry(0.2, 6, 5)), mat([0xff5c8a, 0xffd34d, 0xffffff][k % 3])); f.position.set(wx - 1.6 + k * 0.64, 3.4, 0.75); f.scale.setScalar(1.4); g.add(f); } }
  box(g, 3.9, 7.0, 0.4, 0xf7f5ef, 0, 4.4, 0.1, { r: 0.04 });
  box(g, 3.2, 6.5, 0.1, 0x2a1d14, 0, 4.25, 0.08, { r: 0.01, cast: false });   // dark hall seen when the door opens
  const doorG = new THREE.Group(); doorG.position.set(-1.6, 0, 0.25); g.add(doorG);
  box(doorG, 3.2, 6.5, 0.3, door, 1.6, 4.25, 0, { r: 0.04 });
  box(doorG, 0.32, 0.32, 0.3, 0xf2c14e, 2.65, 4.1, 0.2, { r: 0.1, matOpts: { metalness: 0.6, roughness: 0.3 } });
  box(doorG, 1.6, 1.6, 0.1, 0x9fd3f2, 1.6, 6.2, 0.17, { r: 0.02, matOpts: { roughness: 0.1 } });
  box(g, 5.4, 0.5, 2.2, 0xb9b2a8, 0, 0.75, 1.1, { r: 0.05 });
  box(g, 5.4, 0.5, 1.4, 0xb9b2a8, 0, 0.25, 2.6, { r: 0.05 });
  if (porch) {
    box(g, 12, 0.5, 5, 0xb08060, 0, 1.0, 2.5, { r: 0.05, material: new THREE.MeshStandardMaterial({ map: woodTex(), roughness: 0.8 }) });
    for (const px of [-5.6, 5.6]) box(g, 0.5, 7.5, 0.5, 0xf7f5ef, px, 4.6, 4.7, { r: 0.05 });
    box(g, 12.6, 0.5, 5.6, 0xf7f5ef, 0, 8.5, 2.6, { r: 0.05 });
    box(g, 5.4, 0.5, 1.4, 0xb9b2a8, 0, 0.25, 5.7, { r: 0.05 });
  }
  const lampMat = new THREE.MeshStandardMaterial({ color: 0xfff1c2, emissive: new THREE.Color(0xffb85c), emissiveIntensity: 0, roughness: 0.3 });
  box(g, 0.6, 0.9, 0.4, 0, 2.7, 7.4, 0.4, { r: 0.06, material: lampMat });
  box(g, 3.4, 0.12, 6.6, 0xd8d2c6, 0, 0.06, 6.4 + (porch ? 2 : 0), { r: 0.03, cast: false });
  if (fence) {
    const pick = new THREE.Group(); pick.position.z = 9.6; g.add(pick);
    for (let fx = -W / 2 - 1.5; fx <= W / 2 + 1.5; fx += 1.05) {
      if (Math.abs(fx) < 2.2) continue;
      box(pick, 0.42, 2.6, 0.22, 0xfbfbf8, fx, 1.3, 0, { r: 0.04 });
    }
    for (const side of [-1, 1]) for (const ry2 of [0.7, 1.9]) box(pick, W / 2 - 0.7, 0.22, 0.16, 0xfbfbf8, side * (W / 4 + 1.9), ry2, -0.16, { r: 0.03 });
  }
  bush(g, -7.5, 2.0, 1.0, 0x5dbb4f, 0xff5c8a); bush(g, 7.5, 2.0, 1.0, 0x5dbb4f, 0xffd34d);
  if (r() < 0.6) bush(g, -10.5, 4.5, 0.9, 0x68c457);
  return { g, roofMat, winMat, lampMat, door: doorG };
}

// a shop with a striped awning and a sign
export function shop(p, { x, z, ry = 0, W = 18, H = 16, D = 14, wall = 0xf4e3c8, trim = 0xffffff, awning = [0xe0453a, 0xffffff], sign = 'SHOP', signBg = '#2f5d8a', signFg = '#ffffff' }) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  const wm = new THREE.MeshStandardMaterial({ color: wall, map: brickTex(), roughness: 0.85 });
  const walls = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), wm); walls.position.set(0, H / 2, -D / 2); walls.castShadow = walls.receiveShadow = true; g.add(walls);
  box(g, W + 0.8, 1.0, D + 0.8, trim, 0, H + 0.3, -D / 2, { r: 0.05 });
  box(g, W - 4, 6, 0.3, 0x9fd3f2, -1, 4.2, 0.1, { r: 0.02, matOpts: { roughness: 0.08, metalness: 0.2 } });
  box(g, W - 3.4, 0.4, 0.5, trim, -1, 7.3, 0.15, { r: 0.03 }); box(g, W - 3.4, 0.6, 0.6, trim, -1, 1.1, 0.2, { r: 0.03 });
  box(g, 3, 7, 0.4, 0x6b4630, W / 2 - 2.2, 3.5, 0.15, { r: 0.03 });
  const n = 9;
  if (awning) {
    for (let k = 0; k < n; k++) {
      const st = box(g, W / n, 0.2, 4.2, awning[k % 2], -W / 2 + (k + 0.5) * (W / n), 8.9, 1.9, { r: 0.02 });
      st.rotation.x = 0.38;
    }
    for (let k = 0; k < n; k++) box(g, W / n, 0.8, 0.12, awning[k % 2], -W / 2 + (k + 0.5) * (W / n), 7.9, 3.85, { r: 0.02 });
  }
  signBoard(g, sign, 0, H - 3.4, 0.32, W * 0.8, 3.2, { bg: signBg, fg: signFg, border: '#ffffff' });
  return g;
}

// ---------- streets ----------
// a straight road along x (from x0 to x1) at z, with sidewalks, centre dashes and curbs
export function roadX(p, x0, x1, z, { w = 14, walk = 5, dashes = true } = {}) {
  const L = x1 - x0, cx = (x0 + x1) / 2;
  const t = asphaltTex().clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(L / 20, w / 20);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(L, w), new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }));
  road.rotation.x = -Math.PI / 2; road.position.set(cx, 0.04, z); road.receiveShadow = true; p.add(road);
  const st = tileTex(1).clone(); st.needsUpdate = true; st.wrapS = st.wrapT = THREE.RepeatWrapping; st.repeat.set(L / 10, 1);
  const swMat = new THREE.MeshStandardMaterial({ map: st, color: 0xf2eee6, roughness: 0.85 });
  for (const s of [-1, 1]) {
    box(p, L, 0.5, walk, 0xd9d4ca, cx, 0.25, z + s * (w / 2 + walk / 2), { r: 0.04, cast: false, material: swMat });
    box(p, L, 0.56, 0.35, 0xf4f1ea, cx, 0.28, z + s * (w / 2 + 0.17), { r: 0.04, cast: false });
  }
  if (dashes) for (let x = x0 + 3; x < x1; x += 8) box(p, 4, 0.06, 0.45, 0xf8f3d8, x, 0.08, z, { r: 0.02, cast: false });
  return road;
}
export function roadZ(p, z0, z1, x, opts = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, (z0 + z1) / 2); g.rotation.y = Math.PI / 2; p.add(g);
  roadX(g, -(z1 - z0) / 2, (z1 - z0) / 2, 0, opts);
  return g;
}
export function lampPost(p, x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  const pole = new THREE.Mesh(geo('lpPole', () => new THREE.CylinderGeometry(0.22, 0.3, 11, 10)), mat(0x1d2027, { roughness: 0.45 }));
  pole.position.y = 5.5; pole.castShadow = true; g.add(pole);
  box(g, 1.1, 0.6, 1.1, 0x1d2027, 0, 0.3, 0, { r: 0.05 });
  const headMat = new THREE.MeshStandardMaterial({ color: 0xfff3d6, roughness: 0.3, emissive: new THREE.Color(0xffc56b), emissiveIntensity: 0 });
  box(g, 1.7, 0.35, 1.7, 0x1d2027, 0, 13.0, 0, { r: 0.05 });
  box(g, 1.25, 1.6, 1.25, 0, 0, 12.0, 0, { r: 0.04, material: headMat });
  box(g, 1.5, 0.3, 1.5, 0x1d2027, 0, 11.1, 0, { r: 0.05 });
  return headMat;
}
export function bench(p, x, z, ry = 0, color = 0x9a6a43) {
  const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = ry; p.add(b);
  box(b, 6, 0.4, 1.8, color, 0, 1.6, 0, { r: 0.05 }); box(b, 6, 1.4, 0.35, color, 0, 2.6, -0.8, { r: 0.05 });
  for (const sx of [-2.5, 2.5]) box(b, 0.3, 1.6, 1.6, 0x2a2d35, sx, 0.8, 0, { r: 0.03 });
  return b;
}
export function mailbox(p, x, z, ry = 0, color = 0x2f5d8a) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  box(g, 0.4, 3.2, 0.4, 0x6b4630, 0, 1.6, 0, { r: 0.05 }); box(g, 1.2, 1.1, 2.0, color, 0, 3.6, 0, { r: 0.4 });
  box(g, 0.1, 0.8, 0.3, 0xe0453a, 0.65, 4.0, -0.3, { r: 0.02 });
  return g;
}
export function hydrant(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const m = mat(0xe0453a, { roughness: 0.4 });
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 2.0, 12), m); c.position.y = 1.0; c.castShadow = true; g.add(c);
  const t = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), m); t.position.y = 2.0; g.add(t);
  box(g, 1.6, 0.35, 0.35, 0xe0453a, 0, 1.4, 0, { r: 0.1 });
  return g;
}

// ---------- vehicles ----------
export function car(p, x, z, ry, color) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  box(g, 4.6, 1.7, 9.4, color, 0, 1.75, 0, { r: 0.35, matOpts: { roughness: 0.3 } });
  box(g, 4.0, 1.5, 5.0, color, 0, 3.3, -0.5, { r: 0.35, matOpts: { roughness: 0.3 } });
  const glass = mat(0x23344d, { roughness: 0.1, metalness: 0.3 });
  box(g, 4.06, 1.1, 4.2, 0, 0, 3.35, -0.5, { r: 0.2, material: glass });
  box(g, 3.6, 1.05, 0.2, 0, 0, 3.3, 2.0, { r: 0.05, material: glass });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const wheel = new THREE.Mesh(geo('wheel', () => new THREE.CylinderGeometry(1.0, 1.0, 0.8, 18)), mat(0x1a1a1e, { roughness: 0.8 }));
    wheel.rotation.z = Math.PI / 2; wheel.position.set(sx * 2.2, 1.0, sz * 3.0); wheel.castShadow = true; g.add(wheel);
    box(g, 0.84, 0.9, 0.9, 0xcfd3da, sx * 2.24, 1.0, sz * 3.0, { r: 0.2 });
  }
  box(g, 1.0, 0.5, 0.2, 0xfff3c4, -1.5, 2.0, 4.72, { r: 0.08 }); box(g, 1.0, 0.5, 0.2, 0xfff3c4, 1.5, 2.0, 4.72, { r: 0.08 });
  box(g, 1.0, 0.45, 0.2, 0xd94a3d, -1.5, 2.0, -4.72, { r: 0.08 }); box(g, 1.0, 0.45, 0.2, 0xd94a3d, 1.5, 2.0, -4.72, { r: 0.08 });
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return g;
}
// news van with a satellite dish; faces +z
export function newsVan(p, x, z, ry = 0, { color = 0xffffff, logo = 'NEWS 7', logoBg = '#d9303d' } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  box(g, 5.2, 5.0, 12, color, 0, 3.4, -0.6, { r: 0.4, matOpts: { roughness: 0.35 } });
  box(g, 5.0, 2.4, 3.0, color, 0, 2.2, 6.6, { r: 0.4, matOpts: { roughness: 0.35 } });
  box(g, 4.6, 1.5, 0.2, 0, 0, 4.4, 5.05, { r: 0.05, material: mat(0x23344d, { roughness: 0.1 }) });
  box(g, 5.25, 1.4, 11, 0xd9303d, 0, 2.5, -0.6, { r: 0.05 });
  for (const sx of [-1, 1]) {
    const L = new THREE.Mesh(new THREE.PlaneGeometry(6, 2.2), new THREE.MeshStandardMaterial({ map: signTex(logo, { bg: logoBg, fg: '#ffffff', w: 512, h: 188 }), roughness: 0.5 }));
    L.position.set(sx * 2.62, 4.6, -1.2); L.rotation.y = sx * Math.PI / 2; g.add(L);
    for (const sz of [-4.2, 5.6]) {
      const wheel = new THREE.Mesh(geo('vwheel', () => new THREE.CylinderGeometry(1.15, 1.15, 0.9, 18)), mat(0x1a1a1e, { roughness: 0.8 }));
      wheel.rotation.z = Math.PI / 2; wheel.position.set(sx * 2.5, 1.15, sz); g.add(wheel);
    }
  }
  const mast = new THREE.Group(); mast.position.set(0, 5.9, -3); g.add(mast);
  box(mast, 0.4, 2.6, 0.4, 0xcfd3da, 0, 1.3, 0, { r: 0.05 });
  const dish = new THREE.Mesh(new THREE.SphereGeometry(2.0, 20, 10, 0, Math.PI * 2, 0, Math.PI / 3.2), mat(0xf4f4f4, { roughness: 0.4, side: THREE.DoubleSide }));
  dish.position.set(0, 3.2, 0); dish.rotation.x = -2.1; mast.add(dish);
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return g;
}

// ---------- event props ----------
export function tvCamera(p, x, z, ry = 0, h = 4.2) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  for (let k = 0; k < 3; k++) { const a = k * 2.09; const l = box(g, 0.16, h, 0.16, 0x222428, Math.cos(a) * 0.6, h / 2 - 0.1, Math.sin(a) * 0.6, { r: 0.03 }); l.rotation.set(Math.sin(a) * 0.18, 0, -Math.cos(a) * 0.18); }
  const head = new THREE.Group(); head.position.y = h + 0.2; g.add(head);
  box(head, 1.1, 1.2, 2.4, 0x2a2d35, 0, 0.5, 0, { r: 0.12 });
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.9, 16), mat(0x111114, { roughness: 0.2 })); lens.rotation.x = Math.PI / 2; lens.position.set(0, 0.5, 1.6); head.add(lens);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.38, 16), mat(0x5a7ab8, { roughness: 0.05, metalness: 0.6 })); glass.position.set(0, 0.5, 2.06); head.add(glass);
  box(head, 0.3, 0.3, 0.3, 0xe02020, 0.35, 1.25, 0.9, { r: 0.05, matOpts: { emissive: 0xff2020, emissiveIntensity: 1.2 } });
  g.userData.head = head;
  return g;
}
export function podium(p, x, z, ry = 0, { color = 0x6b3a1e, seal = '#2f5d8a' } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  box(g, 3.2, 4.0, 2.0, color, 0, 2.0, 0, { r: 0.08, material: new THREE.MeshStandardMaterial({ color, map: woodTex(), roughness: 0.6 }) });
  box(g, 3.6, 0.3, 2.4, shadeHex(color, 0.8), 0, 4.1, -0.1, { r: 0.05 });
  const s = new THREE.Mesh(new THREE.CircleGeometry(0.9, 24), new THREE.MeshStandardMaterial({ map: signTex('★', { bg: seal, fg: '#ffd84a', w: 128, h: 128 }), roughness: 0.5 }));
  s.position.set(0, 2.6, 1.01); g.add(s);
  for (const sx of [-0.5, 0.5]) {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.4, 6), mat(0x222222)); st.position.set(sx, 4.8, 0.6); st.rotation.x = 0.5; g.add(st);
    const mic = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), mat(0x333333)); mic.position.set(sx, 5.45, 0.95); g.add(mic);
  }
  return g;
}
export function bunting(p, a, b, { n = 16, sag = 2.2, colors = [0xe0453a, 0xffd34d, 0x2f8fd6, 0x3ecf8e, 0xff6f91] } = {}) {
  const g = new THREE.Group(); p.add(g);
  const tri = geo('flagTri', () => { const s = new THREE.Shape(); s.moveTo(-0.55, 0); s.lineTo(0.55, 0); s.lineTo(0, -1.3); s.lineTo(-0.55, 0); return new THREE.ShapeGeometry(s); });
  const pts = [];
  for (let k = 0; k <= n; k++) {
    const u = k / n;
    pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u));
  }
  const line = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.05, 4), mat(0x333333)); g.add(line);
  const dir = Math.atan2(b[0] - a[0], b[2] - a[2]);
  for (let k = 1; k < n; k++) {
    const f = new THREE.Mesh(tri, mat(colors[k % colors.length], { side: THREE.DoubleSide, roughness: 0.7 }));
    f.position.copy(pts[k]); f.rotation.y = dir + Math.PI / 2; g.add(f);
  }
  return g;
}
export function booth(p, x, z, ry = 0, { color = 0xe0453a, sign = 'GAMES', signBg = '#ffd34d', signFg = '#c0303a' } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  box(g, 8, 3.2, 5, 0xffffff, 0, 1.6, 0, { r: 0.05, matOpts: { map: woodTex() } });
  box(g, 8.4, 0.4, 5.4, color, 0, 3.4, 0, { r: 0.05 });
  for (const sx of [-3.8, 3.8]) for (const sz of [-2.3, 2.3]) box(g, 0.3, 5.6, 0.3, 0xffffff, sx, 6, sz, { r: 0.04 });
  for (let k = 0; k < 8; k++) {
    const st = box(g, 1.05, 0.18, 6.2, k % 2 ? 0xffffff : color, -3.68 + k * 1.05, 9.2, 0, { r: 0.02 });
    st.rotation.x = 0;
  }
  const roofTri = new THREE.Mesh(new THREE.ConeGeometry(5.8, 2.4, 4, 1), mat(color, { flatShading: true })); roofTri.position.y = 10.4; roofTri.rotation.y = Math.PI / 4; roofTri.scale.set(1.0, 1, 0.75); g.add(roofTri);
  signBoard(g, sign, 0, 7.6, 2.75, 6.6, 1.7, { bg: signBg, fg: signFg, border: '#ffffff' });
  return g;
}
export function ferrisWheel(p, x, z, s = 1, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); g.rotation.y = ry; p.add(g);
  const steel = mat(0xffffff, { roughness: 0.4 });
  for (const sz of [-2.5, 2.5]) for (const sx of [-1, 1]) { const l = box(g, 0.8, 34, 0.8, 0xffffff, sx * 8, 16, sz, { r: 0.1 }); l.rotation.z = sx * 0.25; }
  const wheel = new THREE.Group(); wheel.position.y = 32; g.add(wheel);
  for (const sz of [-1.8, 1.8]) {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(20, 0.45, 8, 64), steel); rim.position.z = sz; wheel.add(rim);
    for (let k = 0; k < 16; k++) { const sp = box(wheel, 0.25, 20, 0.25, 0xffffff, 0, 0, sz, { r: 0.02 }); sp.geometry = rbox(0.25, 40, 0.25, 0.02); sp.rotation.z = k / 16 * Math.PI; }
  }
  const cols = [0xe0453a, 0xffd34d, 0x2f8fd6, 0x3ecf8e, 0xff6f91, 0x8e44ad];
  const cars = [];
  for (let k = 0; k < 12; k++) {
    const c = new THREE.Group(); wheel.add(c);
    box(c, 3.2, 2.6, 3.0, cols[k % cols.length], 0, -2.6, 0, { r: 0.3 });
    box(c, 3.4, 0.3, 3.2, 0xffffff, 0, -1.0, 0, { r: 0.1 });
    cars.push({ c, a: k / 12 * Math.PI * 2 });
  }
  const bulbs = new THREE.MeshStandardMaterial({ color: 0xfff1c2, emissive: new THREE.Color(0xffd27a), emissiveIntensity: 0.6 });
  for (let k = 0; k < 32; k++) { const b = new THREE.Mesh(geo('bulb', () => new THREE.SphereGeometry(0.35, 6, 5)), bulbs); const a = k / 32 * Math.PI * 2; b.position.set(Math.cos(a) * 20, Math.sin(a) * 20, 2.3); wheel.add(b); }
  g.userData.update = (T) => {
    const rot = T * 0.12;
    wheel.rotation.z = rot;
    for (const { c, a } of cars) { c.position.set(Math.cos(a) * 20, Math.sin(a) * 20, 0); c.rotation.z = -rot; }
  };
  g.userData.update(0);
  return g;
}
export function balloon(p, x, y, z, color, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); p.add(g);
  const b = new THREE.Mesh(geo('balloon', () => new THREE.SphereGeometry(1, 16, 12)), mat(color, { roughness: 0.25 })); b.scale.set(1, 1.2, 1); g.add(b);
  const st = new THREE.Mesh(geo('bstring', () => new THREE.CylinderGeometry(0.03, 0.03, 5, 4)), mat(0xeeeeee)); st.position.y = -3.6; g.add(st);
  return g;
}
// a wooden stage facing +z with a backdrop and posts
export function stage(p, x, z, { W = 26, D = 14, H = 2.6, back = 0xd9303d, banner = null, bannerBg = '#ffd34d', bannerFg = '#c0303a' } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  box(g, W, H, D, 0xffffff, 0, H / 2, 0, { r: 0.05, material: new THREE.MeshStandardMaterial({ map: woodTex(), roughness: 0.75 }) });
  box(g, W + 0.4, 0.5, 0.6, 0xffffff, 0, H - 0.25, D / 2, { r: 0.05 });
  for (let k = 0; k < 4; k++) box(g, 6, H / 4, 1.4, 0xb08060, 0, (k + 0.5) * H / 4, D / 2 + 0.7 + (3 - k) * 1.4, { r: 0.03, material: new THREE.MeshStandardMaterial({ map: woodTex(), roughness: 0.75 }) });
  box(g, W, 16, 0.8, back, 0, H + 8, -D / 2 + 0.4, { r: 0.05, matOpts: { roughness: 0.8 } });
  for (let k = 0; k < 13; k++) box(g, W / 13 * 0.45, 15.6, 0.3, shadeHex(back, 0.82), -W / 2 + (k + 0.5) * W / 13, H + 8, -D / 2 + 0.85, { r: 0.05 });
  for (const sx of [-1, 1]) box(g, 1.2, 20, 1.2, 0xf2f2f2, sx * (W / 2 - 0.6), 10, -D / 2 + 0.6, { r: 0.1 });
  box(g, W + 1, 1.4, 1.4, 0xf2f2f2, 0, 20.2, -D / 2 + 0.6, { r: 0.1 });
  if (banner) signBoard(g, banner, 0, H + 13.6, -D / 2 + 1.1, W * 0.72, 3.6, { bg: bannerBg, fg: bannerFg, border: '#ffffff' });
  return g;
}
// a giant three-tier chocolate cake (radius ~4 at the bottom); returns { g, tiers }
export function chocolateCake(p, x, y, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); p.add(g);
  const sponge = mat(0x5a3218, { roughness: 0.75 }), icing = mat(0x3a1e0e, { roughness: 0.35 }), cream = mat(0xfff4e6, { roughness: 0.5 });
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(5.4, 5.0, 0.4, 40), mat(0xf4f4f4, { roughness: 0.25, metalness: 0.3 })); plate.position.y = 0.2; g.add(plate);
  const tiers = [];
  let yy = 0.4;
  [[4.4, 2.6], [3.3, 2.3], [2.2, 2.0]].forEach(([r0, h], i) => {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(r0, r0, h, 40), sponge); t.position.y = yy + h / 2; g.add(t);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(r0 + 0.08, r0 + 0.08, 0.35, 40), icing); top.position.y = yy + h - 0.1; g.add(top);
    for (let k = 0; k < 14 + i * -3; k++) { // drips
      const a = k / (14 - i * 3) * Math.PI * 2, len = 0.5 + ((k * 37) % 7) / 7 * 0.9;
      const d = new THREE.Mesh(geo('drip', () => new THREE.CapsuleGeometry(0.22, 1, 4, 8)), icing);
      d.position.set(Math.cos(a) * (r0 + 0.05), yy + h - 0.3 - len / 2, Math.sin(a) * (r0 + 0.05)); d.scale.y = len; g.add(d);
    }
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; const b = new THREE.Mesh(geo('cream', () => new THREE.SphereGeometry(0.32, 8, 6)), cream); b.position.set(Math.cos(a) * (r0 - 0.4), yy + h + 0.15, Math.sin(a) * (r0 - 0.4)); g.add(b); }
    tiers.push(t); yy += h;
  });
  for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; const c = new THREE.Mesh(geo('cherry', () => new THREE.SphereGeometry(0.34, 10, 8)), mat(0xd0102a, { roughness: 0.2 })); c.position.set(Math.cos(a) * 1.2, yy + 0.35, Math.sin(a) * 1.2); g.add(c); }
  const big = new THREE.Mesh(geo('cherryBig', () => new THREE.SphereGeometry(0.6, 14, 10)), mat(0xd0102a, { roughness: 0.2 })); big.position.y = yy + 0.6; g.add(big);
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  g.userData.top = yy;
  return { g, tiers };
}
export function shadeHex(c, k) { const C = new THREE.Color(c); C.multiplyScalar(k); return C.getHex(); }

// ---------- interiors ----------
// an open-front room facing +z (camera side), floor at y=0, centred on (x, z)
export function room(p, x, z, { W = 30, D = 22, H = 15, wall = 0xf6e7c8, floor = 'wood', floorColor = 0xffffff, trim = 0xffffff, window = true, wallpaper = null } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const fm = floor === 'wood' ? new THREE.MeshStandardMaterial({ map: woodTex(), color: floorColor, roughness: 0.6 }) : new THREE.MeshStandardMaterial({ map: carpetTex(floor), roughness: 0.95 });
  const fl = new THREE.Mesh(new THREE.BoxGeometry(W, 0.4, D), fm); fl.position.set(0, -0.2, 0); fl.receiveShadow = true; g.add(fl);
  const wm = new THREE.MeshStandardMaterial({ color: wall, roughness: 0.9, map: wallpaper ? wallpaperTex(wallpaper) : null });
  const back = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.6), wm); back.position.set(0, H / 2, -D / 2); back.receiveShadow = true; g.add(back);
  for (const sx of [-1, 1]) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.6, H, D), wm); s.position.set(sx * W / 2, H / 2, 0); s.receiveShadow = true; s.castShadow = true; g.add(s); }
  const ceil = new THREE.Mesh(new THREE.BoxGeometry(W, 0.6, D), mat(0xfbfbf8)); ceil.position.set(0, H + 0.3, 0); g.add(ceil);
  box(g, W, 0.8, 0.3, trim, 0, 0.4, -D / 2 + 0.4, { r: 0.03 });
  if (window) {
    const wx = W * 0.22;
    box(g, 7.6, 6.6, 0.3, trim, wx, H * 0.55, -D / 2 + 0.35, { r: 0.04 });
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(7, 6), new THREE.MeshBasicMaterial({ map: windowView(), toneMapped: false })); sky.position.set(wx, H * 0.55, -D / 2 + 0.52); g.add(sky);
    box(g, 0.2, 6, 0.2, trim, wx, H * 0.55, -D / 2 + 0.6, { r: 0.02 }); box(g, 7, 0.2, 0.2, trim, wx, H * 0.55, -D / 2 + 0.6, { r: 0.02 });
    for (const sx of [-1, 1]) box(g, 1.6, 8, 0.3, 0xe86a7a, wx + sx * 4.6, H * 0.55, -D / 2 + 0.7, { r: 0.1 });
  }
  return g;
}
const wallpaperTex = (c) => TX('wp' + c, () => canvasTex(128, 128, (g, w, h) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(0,0,0,0.06)'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 14, h);
}, { repeat: [10, 4] }));
const windowView = () => TX('winview', () => canvasTex(256, 220, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4a9ae8'); gr.addColorStop(1, '#cfe8ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffffff'; for (const [x, y, r] of [[60, 50, 22], [84, 44, 26], [108, 52, 20], [190, 80, 16], [208, 76, 20]]) { g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); }
  g.fillStyle = '#5dbb4f'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, 160); g.quadraticCurveTo(80, 120, 140, 170); g.quadraticCurveTo(200, 140, 256, 165); g.lineTo(256, h); g.fill();
  g.fillStyle = '#3f9b3c'; for (const x of [30, 210]) { g.beginPath(); g.arc(x, 150, 26, 0, 6.3); g.fill(); }
}));
export function table(p, x, z, { W = 9, D = 5.5, H = 3.4, color = 0x9a6a43, cloth = null } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  box(g, W, 0.4, D, color, 0, H, 0, { r: 0.08, material: new THREE.MeshStandardMaterial({ map: woodTex(), color: 0xffffff, roughness: 0.55 }) });
  if (cloth) box(g, W + 0.3, 0.1, D + 0.3, cloth, 0, H + 0.25, 0, { r: 0.04 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.45, H, 0.45, shadeHex(color, 0.8), sx * (W / 2 - 0.5), H / 2, sz * (D / 2 - 0.5), { r: 0.05 });
  g.userData.top = H + (cloth ? 0.3 : 0.2);
  return g;
}
export function chair(p, x, z, ry = 0, color = 0x9a6a43) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  box(g, 2.6, 0.35, 2.6, color, 0, 2.3, 0, { r: 0.06 });
  box(g, 2.6, 3.2, 0.35, color, 0, 3.9, -1.15, { r: 0.06 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.3, 2.3, 0.3, shadeHex(color, 0.8), sx * 1.05, 1.15, sz * 1.05, { r: 0.04 });
  return g;
}
export function frame(p, x, y, z, w, h, color = 0x8a5a3a, art = '#7fc6f0') {
  box(p, w + 0.5, h + 0.5, 0.2, color, x, y, z, { r: 0.04 });
  const t = TX('art' + art, () => canvasTex(128, 128, (g) => { g.fillStyle = art; g.fillRect(0, 0, 128, 128); g.fillStyle = '#5dbb4f'; g.beginPath(); g.moveTo(0, 128); g.quadraticCurveTo(50, 60, 128, 110); g.lineTo(128, 128); g.fill(); g.fillStyle = '#ffd34d'; g.beginPath(); g.arc(92, 36, 16, 0, 6.3); g.fill(); }));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t })); m.position.set(x, y, z + 0.11); p.add(m);
}
export function shelf(p, x, y, z, w = 6, items = 6, seed = 3) {
  const r = rng(seed);
  box(p, w, 0.3, 1.4, 0x9a6a43, x, y, z, { r: 0.04 });
  const cols = [0xe0453a, 0x2f8fd6, 0xffd34d, 0x3ecf8e, 0x8e44ad, 0xff6f91];
  let xx = x - w / 2 + 0.4;
  for (let k = 0; k < items && xx < x + w / 2 - 0.4; k++) { const bw = 0.35 + r() * 0.3, bh = 1.0 + r() * 0.6; box(p, bw, bh, 1.0, cols[k % cols.length], xx + bw / 2, y + 0.15 + bh / 2, z, { r: 0.03 }); xx += bw + 0.05; }
}
export function rug(p, x, z, w, d, color = 0xe86a7a) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.08, 40), new THREE.MeshStandardMaterial({ map: carpetTex('#' + new THREE.Color(color).getHexString()), roughness: 1 }));
  m.scale.set(w / 2, 1, d / 2); m.position.set(x, 0.05, z); m.receiveShadow = true; p.add(m); return m;
}
export function sparkle(scene, color = 0xfff1b0) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: burstTex(), color, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.visible = false; scene.add(s);
  return (p, size, op, rot = 0) => { s.visible = op > 0.001; s.position.set(...p); s.scale.set(size, size, 1); s.material.opacity = clamp(op); s.material.rotation = rot; };
}
export { glowSprite };
