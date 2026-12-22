// Sets for "In This Town - The Night-Light" (Part 14).
// One world: a sunny Roblox-style town square around a golden wishing fountain, ringed by houses.
// Modes: 'day' (bright), 'night' (storm, blackout) and 'morning'; plus the glow that spreads over the town.
import * as THREE from 'three';
import { box, mat, rbox, canvasTex, particles, skyDome, stars, rng, glowSprite, clamp, smooth } from '/src/lib.js';
import { Character } from '/src/char.js';
import { tree, bush } from '/src/sets.js';

// ---------- looks: Roblox style (crisp blocks, bare arms, dark legs, no sneakers) ----------
const rb = (o) => ({ roblox: true, tee: true, shoes: o.pants, sole: o.pants, ...o });
export const ME = rb({ skin: 0xf3c9a2, hair: 0x4a2a17, hairStyle: 'short', shirt: 0x2f8fd6, pants: 0x23262e });
export const MAX = rb({ skin: 0xe8b48a, hair: 0x1c1712, hairStyle: 'spiky', shirt: 0xe0453a, pants: 0x2b3a67 });
export const LILY = rb({ skin: 0xf6d2b0, hair: 0xf2c75c, hairStyle: 'long', shirt: 0xb68cf0, pants: 0x2a2a35, scale: 0.96 });
export const BROCK = rb({ skin: 0xc68e62, hair: 0x15110e, hairStyle: 'short', shirt: 0xf28c28, pants: 0x1f1f24, scale: 1.32 });
const CROWD = [
  rb({ skin: 0x9c6a45, hair: 0x1f1a18, hairStyle: 'curly', shirt: 0x3ecf8e, pants: 0x2f3550 }),
  rb({ skin: 0xf0c8a0, hair: 0xd8692a, hairStyle: 'bob', shirt: 0xffd34d, pants: 0x34405e }),
  rb({ skin: 0xe3b48b, hair: 0x2d2119, hairStyle: 'bun', shirt: 0xff6f91, pants: 0x2a2a35 }),
  rb({ skin: 0x7a4f33, hair: 0x15110e, hairStyle: 'short', shirt: 0x8e44ad, pants: 0x23262e }),
  rb({ skin: 0xf6d2b0, hair: 0x8a5a3a, hairStyle: 'short', shirt: 0x2a9d8f, pants: 0x3c3a5c, hat: 'cap', hatColor: 0xf2f2f2 }),
];

// ---------- layout ----------
export const PLAZA_R = 28;           // tiled square
export const ROAD = [28, 38];        // ring road
export const HOUSE_R = 54;           // houses face the fountain from this radius
export const SPOT = [0, 10.5];       // where the birthday kid stands, facing the fountain (ry = PI)
export const CAR = [-15.5, 33, 0.35]; // parked car Brock lifts (x, z, ry)

// ---------- textures ----------
const texCache = {};
const TX = (n, f) => texCache[n] || (texCache[n] = f());
function grain(g, w, h, seed, amt) {
  const r = rng(seed); const im = g.getImageData(0, 0, w, h);
  for (let i = 0; i < im.data.length; i += 4) { const v = (r() - 0.5) * amt; im.data[i] += v; im.data[i + 1] += v; im.data[i + 2] += v; }
  g.putImageData(im, 0, 0);
}
const sidingTex = () => TX('siding', () => canvasTex(128, 256, (g, w, h) => {
  g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 32) {
    const gr = g.createLinearGradient(0, y, 0, y + 32);
    gr.addColorStop(0, 'rgba(255,255,255,0.35)'); gr.addColorStop(0.75, 'rgba(0,0,0,0.02)'); gr.addColorStop(1, 'rgba(0,0,0,0.22)');
    g.fillStyle = gr; g.fillRect(0, y, w, 32);
    g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(0, y + 30, w, 2);
  }
  grain(g, w, h, 4, 16);
}, { repeat: [3, 2.2] }));
const shingleTex = () => TX('shingle', () => canvasTex(256, 256, (g, w, h) => {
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
const tileTex = () => TX('tiles', () => canvasTex(512, 512, (g, w, h) => {
  const r = rng(13);
  g.fillStyle = '#8f8a80'; g.fillRect(0, 0, w, h);
  const n = 8, s = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const v = 200 + Math.floor(r() * 35);
    g.fillStyle = `rgb(${v},${v - 6},${v - 16})`; g.fillRect(i * s + 3, j * s + 3, s - 6, s - 6);
  }
  grain(g, w, h, 6, 20);
}, { repeat: [7, 7] }));
const grassTex = () => TX('grass', () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#6cbf4f'; g.fillRect(0, 0, w, h);
  const r = rng(21);
  for (let i = 0; i < 1600; i++) { g.fillStyle = r() < 0.5 ? 'rgba(40,110,40,0.35)' : 'rgba(170,230,120,0.3)'; g.fillRect(r() * w, r() * h, 2, 5); }
  grain(g, w, h, 7, 18);
}, { repeat: [90, 90] }));
const asphaltTex = () => TX('asphalt', () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#5a5f6b'; g.fillRect(0, 0, w, h); grain(g, w, h, 8, 34);
}, { repeat: [20, 2] }));
export const cloudTex = () => TX('cloud', () => canvasTex(256, 128, (g, w, h) => {
  const r = rng(31);
  for (let i = 0; i < 26; i++) {
    const x = 40 + r() * 176, y = 52 + r() * 40 - Math.abs(x - 128) * 0.15, rad = 18 + r() * 30;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.6, 'rgba(250,252,255,0.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
  // a little shade on the underside
  const sh = g.createLinearGradient(0, 60, 0, 128); sh.addColorStop(0, 'rgba(150,170,200,0)'); sh.addColorStop(1, 'rgba(150,170,200,0.35)');
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = sh; g.fillRect(0, 0, w, h);
}));
export const burstTex = () => TX('burst', () => canvasTex(256, 256, (g, w, h) => {
  const r = rng(41), cx = w / 2, cy = h / 2;
  const n = 16;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + r() * 0.2, len = (0.55 + r() * 0.45) * w * 0.5, wid = 0.1 + r() * 0.08;
    const gr = g.createLinearGradient(cx, cy, cx + Math.cos(a) * len, cy + Math.sin(a) * len);
    gr.addColorStop(0, 'rgba(255,255,240,1)'); gr.addColorStop(0.6, 'rgba(255,240,170,0.8)'); gr.addColorStop(1, 'rgba(255,220,120,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(cx + Math.cos(a - wid) * 14, cy + Math.sin(a - wid) * 14);
    g.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len); g.lineTo(cx + Math.cos(a + wid) * 14, cy + Math.sin(a + wid) * 14); g.fill();
  }
  const c = g.createRadialGradient(cx, cy, 0, cx, cy, w * 0.22);
  c.addColorStop(0, 'rgba(255,255,255,1)'); c.addColorStop(1, 'rgba(255,240,180,0)');
  g.fillStyle = c; g.fillRect(0, 0, w, h);
}));
const ringTex = () => TX('ring', () => canvasTex(256, 256, (g, w, h) => {
  const gr = g.createRadialGradient(w / 2, h / 2, w * 0.3, w / 2, h / 2, w * 0.5);
  gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}));
const nameTex = (text) => TX('name:' + text, () => canvasTex(512, 256, (g, w, h) => {
  g.font = '900 170px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = 'rgba(255,190,60,0.95)'; g.shadowBlur = 36;
  g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = '#5a3200'; g.strokeText(text, w / 2, h / 2);
  g.shadowBlur = 0;
  const gr = g.createLinearGradient(0, h * 0.25, 0, h * 0.75); gr.addColorStop(0, '#fff6c8'); gr.addColorStop(1, '#ffc23d');
  g.fillStyle = gr; g.fillText(text, w / 2, h / 2);
}));

// ---------- props ----------
function pine(p, x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); p.add(g);
  box(g, 1.2, 5, 1.2, 0x6b4630, 0, 2.5, 0, { r: 0.1 });
  const cols = [0x2f6b3a, 0x377a43, 0x2c5f35];
  [[7.5, 5.5, 4], [6, 4.5, 8.2], [4.5, 3.4, 11.8], [3.2, 2.3, 14.6]].forEach(([r0, hgt, y], i) => {
    const m = new THREE.Mesh(new THREE.ConeGeometry(r0 * 0.75, hgt * 1.25, 8), mat(cols[i % 3], { roughness: 0.9 }));
    m.position.y = y; m.castShadow = true; m.receiveShadow = true; g.add(m);
  });
  return g;
}

function lampPost(p, x, z, ry) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 11, 10), mat(0x1d2027, { roughness: 0.45 }));
  pole.position.y = 5.5; pole.castShadow = true; g.add(pole);
  box(g, 1.1, 0.6, 1.1, 0x1d2027, 0, 0.3, 0, { r: 0.05 });
  const headMat = new THREE.MeshStandardMaterial({ color: 0xfff3d6, roughness: 0.3, emissive: new THREE.Color(0xffc56b), emissiveIntensity: 0 });
  box(g, 1.7, 0.35, 1.7, 0x1d2027, 0, 13.0, 0, { r: 0.05 });
  box(g, 1.25, 1.6, 1.25, 0, 0, 12.0, 0, { r: 0.04, material: headMat });
  box(g, 1.5, 0.3, 1.5, 0x1d2027, 0, 11.1, 0, { r: 0.05 });
  return headMat;
}

function car(p, x, z, ry, color) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  box(g, 4.6, 1.7, 9.4, color, 0, 1.75, 0, { r: 0.35 });
  box(g, 4.0, 1.5, 5.0, color, 0, 3.3, -0.5, { r: 0.35 });
  const glass = mat(0x23344d, { roughness: 0.1, metalness: 0.3 });
  box(g, 4.06, 1.1, 4.2, 0, 0, 3.35, -0.5, { r: 0.2, material: glass });
  box(g, 3.6, 1.05, 0.2, 0, 0, 3.3, 2.0, { r: 0.05, material: glass });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.8, 18), mat(0x1a1a1e, { roughness: 0.8 }));
    wheel.rotation.z = Math.PI / 2; wheel.position.set(sx * 2.2, 1.0, sz * 3.0); wheel.castShadow = true; g.add(wheel);
    box(g, 0.84, 0.9, 0.9, 0xcfd3da, sx * 2.24, 1.0, sz * 3.0, { r: 0.2 });
  }
  box(g, 1.0, 0.5, 0.2, 0xfff3c4, -1.5, 2.0, 4.72, { r: 0.08 }); box(g, 1.0, 0.5, 0.2, 0xfff3c4, 1.5, 2.0, 4.72, { r: 0.08 });
  box(g, 1.0, 0.45, 0.2, 0xd94a3d, -1.5, 2.0, -4.72, { r: 0.08 }); box(g, 1.0, 0.45, 0.2, 0xd94a3d, 1.5, 2.0, -4.72, { r: 0.08 });
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return g;
}

function cottage(p, { x, z, ry, siding, roof, door, shutter, seed }) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  const r = rng(seed);
  const W = 20, D = 14, H = 14;
  box(g, W + 0.8, 1.0, D + 0.8, 0x9b9189, 0, 0.5, -D / 2, { r: 0.08 });
  const wallMat = new THREE.MeshStandardMaterial({ color: siding, map: sidingTex(), roughness: 0.8 });
  const walls = new THREE.Mesh(new THREE.BoxGeometry(W, H - 1, D), wallMat);
  walls.position.set(0, 1 + (H - 1) / 2, -D / 2); walls.castShadow = walls.receiveShadow = true; g.add(walls);
  const tri = new THREE.Shape(); tri.moveTo(-W / 2, 0); tri.lineTo(W / 2, 0); tri.lineTo(0, 6.6); tri.lineTo(-W / 2, 0);
  const gable = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: D, bevelEnabled: false }), wallMat);
  gable.position.set(0, H, -D); gable.castShadow = gable.receiveShadow = true; g.add(gable);
  const roofMat = new THREE.MeshStandardMaterial({ color: roof, map: shingleTex(), roughness: 0.85, emissive: new THREE.Color(0xffc861), emissiveIntensity: 0 });
  const ang = Math.atan2(6.6, W / 2), len = Math.hypot(W / 2, 6.6) + 1.4;
  for (const s of [-1, 1]) {
    const slab = new THREE.Mesh(rbox(len, 0.6, D + 2.0, 0.06), roofMat);
    slab.position.set(s * (W / 4 + 0.05), H + 3.3 + 0.45, -D / 2); slab.rotation.z = -s * ang;
    slab.castShadow = slab.receiveShadow = true; g.add(slab);
  }
  box(g, 2.2, 6, 2.2, 0xa0523d, W / 2 - 4.5, H + 5.5, -D * 0.55, { r: 0.05 });
  box(g, 2.6, 0.5, 2.6, 0x7c3e2e, W / 2 - 4.5, H + 8.6, -D * 0.55, { r: 0.05 });
  // windows share one glass material per house so the glow can light a house at a time
  const winMat = new THREE.MeshStandardMaterial({ color: 0x9fd3f2, roughness: 0.1, metalness: 0.15, emissive: new THREE.Color(0xffd27a), emissiveIntensity: 0 });
  const win = (wx, wy, ww, wh, sh = true) => {
    box(g, ww + 0.6, wh + 0.6, 0.35, 0xf7f5ef, wx, wy, 0.12, { r: 0.04 });
    box(g, ww, wh, 0.2, 0, wx, wy, 0.25, { r: 0.02, material: winMat, cast: false });
    box(g, 0.16, wh, 0.12, 0xf7f5ef, wx, wy, 0.38, { r: 0.02, cast: false });
    box(g, ww, 0.16, 0.12, 0xf7f5ef, wx, wy, 0.38, { r: 0.02, cast: false });
    if (sh && shutter) for (const sx of [-1, 1]) box(g, ww * 0.4, wh + 0.3, 0.18, shutter, wx + sx * (ww / 2 + ww * 0.2 + 0.35), wy, 0.18, { r: 0.03 });
  };
  win(-6.4, 5.2, 3.4, 3.8); win(6.4, 5.2, 3.4, 3.8);
  win(-6.4, 10.8, 3.0, 3.0); win(0, 10.8, 3.0, 3.0); win(6.4, 10.8, 3.0, 3.0);
  win(0, H + 2.3, 2.0, 1.7, false);
  // door + steps + porch light
  box(g, 3.9, 7.0, 0.4, 0xf7f5ef, 0, 4.4, 0.1, { r: 0.04 });
  box(g, 3.2, 6.5, 0.3, door, 0, 4.25, 0.25, { r: 0.04 });
  box(g, 0.32, 0.32, 0.3, 0xf2c14e, 1.05, 4.1, 0.45, { r: 0.1, matOpts: { metalness: 0.6, roughness: 0.3 } });
  box(g, 5.4, 0.5, 2.2, 0xb9b2a8, 0, 0.75, 1.1, { r: 0.05 });
  box(g, 5.4, 0.5, 1.4, 0xb9b2a8, 0, 0.25, 2.6, { r: 0.05 });
  const lampMat = new THREE.MeshStandardMaterial({ color: 0xfff1c2, emissive: new THREE.Color(0xffb85c), emissiveIntensity: 0, roughness: 0.3 });
  box(g, 0.6, 0.9, 0.4, 0, 2.7, 7.4, 0.4, { r: 0.06, material: lampMat });
  // path, picket fence, bushes
  box(g, 3.4, 0.12, 6.6, 0xd8d2c6, 0, 0.06, 6.4, { r: 0.03, cast: false });
  const pick = new THREE.Group(); pick.position.z = 9.6; g.add(pick);
  for (let fx = -W / 2 - 1.5; fx <= W / 2 + 1.5; fx += 1.05) {
    if (Math.abs(fx) < 2.2) continue;
    box(pick, 0.42, 2.6, 0.22, 0xfbfbf8, fx, 1.3, 0, { r: 0.04 });
  }
  for (const side of [-1, 1]) for (const ry2 of [0.7, 1.9]) box(pick, W / 2 - 0.7, 0.22, 0.16, 0xfbfbf8, side * (W / 4 + 1.9), ry2, -0.16, { r: 0.03 });
  bush(g, -7.5, 2.0, 1.15); bush(g, 7.5, 2.0, 1.15, 0x5dbb4f);
  if (r() < 0.6) bush(g, -10.5, 4.5, 0.9, 0x68c457);
  return { g, roofMat, winMat, lampMat };
}

function fountain(scene, S) {
  const g = new THREE.Group(); scene.add(g);
  const stone = new THREE.MeshStandardMaterial({ color: 0xd8d0c2, roughness: 0.55, map: sidingTex() });
  const stoneP = mat(0xd8d0c2, { roughness: 0.55 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xf5c542, metalness: 0.7, roughness: 0.28, emissive: new THREE.Color(0xffb52e), emissiveIntensity: 0.15 });
  S.goldMat = gold;
  const add = (geo, m, y, rx = 0) => { const o = new THREE.Mesh(geo, m); o.position.y = y; o.rotation.x = rx; o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  add(new THREE.CylinderGeometry(9.4, 9.6, 0.4, 56), stoneP, 0.2);
  add(new THREE.CylinderGeometry(7.4, 7.7, 1.8, 56, 1, true), stone, 0.9);
  add(new THREE.TorusGeometry(7.2, 0.42, 12, 64), stoneP, 1.8, -Math.PI / 2);
  add(new THREE.TorusGeometry(7.62, 0.11, 8, 64), gold, 1.15, -Math.PI / 2);
  S.waterMat = new THREE.MeshStandardMaterial({ color: 0x3aa7d8, roughness: 0.05, metalness: 0.1, emissive: new THREE.Color(0xffc23d), emissiveIntensity: 0 });
  add(new THREE.CircleGeometry(7.0, 56), S.waterMat, 1.5, -Math.PI / 2);
  add(new THREE.CylinderGeometry(1.0, 1.35, 4.6, 24), stoneP, 3.7);
  add(new THREE.CylinderGeometry(3.3, 1.2, 1.1, 40), stoneP, 6.4);
  add(new THREE.TorusGeometry(3.25, 0.12, 8, 48), gold, 6.92, -Math.PI / 2);
  add(new THREE.CircleGeometry(3.0, 40), S.waterMat, 6.96, -Math.PI / 2);
  add(new THREE.CylinderGeometry(0.55, 0.75, 2.6, 18), stoneP, 8.2);
  S.orbMat = new THREE.MeshStandardMaterial({ color: 0xffd65c, metalness: 0.4, roughness: 0.25, emissive: new THREE.Color(0xffb52e), emissiveIntensity: 0.6 });
  const orb = add(new THREE.SphereGeometry(1.15, 32, 20), S.orbMat, 10.5);
  S.orbPos = [0, 10.5, 0];
  for (let i = 0; i < 8; i++) { // little gold spikes round the orb, like a crown
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.9, 6), gold);
    const a = (i / 8) * Math.PI * 2; sp.position.set(Math.cos(a) * 0.95, 9.75, Math.sin(a) * 0.95); g.add(sp);
  }
  void orb;
  // falling streams from the upper bowl
  const streamMat = new THREE.MeshStandardMaterial({ color: 0xd8f2ff, transparent: true, opacity: 0.55, roughness: 0.1, emissive: new THREE.Color(0xffd27a), emissiveIntensity: 0 });
  S.streamMat = streamMat;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 5.3, 6), streamMat);
    s.position.set(Math.cos(a) * 3.15, 4.3, Math.sin(a) * 3.15); g.add(s);
  }
  // ripples + halo + sparkles
  S.ripples = [];
  for (let i = 0; i < 3; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: ringTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffe9a8, opacity: 0 }));
    m.rotation.x = -Math.PI / 2; m.position.y = 1.56; g.add(m); S.ripples.push(m);
  }
  S.orbHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xffcf5a, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }));
  S.orbHalo.position.set(0, 10.5, 0); S.orbHalo.scale.set(9, 9, 1); g.add(S.orbHalo);
  S.waterHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xffcf5a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  S.waterHalo.position.set(0, 3.5, 0); S.waterHalo.scale.set(26, 14, 1); g.add(S.waterHalo);
  S.sparkles = particles(scene, { count: 140, box: [18, 12, 18], center: [0, 6.5, 0], color: 0xffe08a, size: 0.38, seed: 12 });
  S.fountainLight = new THREE.PointLight(0xffc861, 0, 30, 1.4); S.fountainLight.position.set(0, 4, 4); scene.add(S.fountainLight);
  return g;
}

function wings(c) {
  const root = new THREE.Group(); root.position.set(0, 1.75, -0.6); c.torso.add(root);
  const wm = new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.5, emissive: new THREE.Color(0xffe6a8), emissiveIntensity: 0.15 });
  const sides = [];
  for (const s of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.x = s * 0.35; root.add(pivot);
    const feathers = [[3.6, 0.7, 0.0, 0.0], [3.1, 0.62, -0.6, -0.3], [2.4, 0.56, -1.15, -0.6], [1.7, 0.5, -1.6, -0.9]];
    for (const [len, w, y, rot] of feathers) {
      const f = new THREE.Mesh(rbox(len, w, 0.14, 0.06), wm);
      f.position.set(s * len / 2, y, 0); f.rotation.z = s * rot * 0.5;
      const holder = new THREE.Group(); holder.add(f); holder.rotation.z = -s * rot * 0.3; pivot.add(holder);
      f.castShadow = true;
    }
    sides.push({ pivot, s });
  }
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xfff0c0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  halo.scale.set(9, 6, 1); halo.position.set(0, 0, -0.3); root.add(halo);
  root.scale.setScalar(0.001);
  return { root, sides, halo, mat: wm };
}

export function makeTown() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  S.sky = skyDome(scene, 0x2f86e0, 0xcfe8ff);
  scene.fog = new THREE.Fog(0xcfe6fb, 140, 520);
  S.hemi = new THREE.HemisphereLight(0xdcefff, 0x7fae5a, 1.25); scene.add(S.hemi);
  S.sun = new THREE.DirectionalLight(0xfff0d6, 3.0); S.sun.position.set(55, 95, 75);
  S.sun.castShadow = true; S.sun.shadow.mapSize.set(2048, 2048);
  Object.assign(S.sun.shadow.camera, { left: -75, right: 75, top: 75, bottom: -75, near: 1, far: 400 });
  S.sun.shadow.bias = -0.0004; S.sun.shadow.normalBias = 0.03;
  scene.add(S.sun); scene.add(S.sun.target);
  S.bolt = new THREE.DirectionalLight(0xd6e4ff, 0); S.bolt.position.set(-40, 120, -60); scene.add(S.bolt);
  S.starPts = stars(scene, 600, 5);

  // ground: grass, tiled square, ring road with dashes and curbs
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), new THREE.MeshStandardMaterial({ color: 0xffffff, map: grassTex(), roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const plaza = new THREE.Mesh(new THREE.CircleGeometry(PLAZA_R, 72), new THREE.MeshStandardMaterial({ color: 0xffffff, map: tileTex(), roughness: 0.8 }));
  plaza.rotation.x = -Math.PI / 2; plaza.position.y = 0.04; plaza.receiveShadow = true; scene.add(plaza);
  const road = new THREE.Mesh(new THREE.RingGeometry(ROAD[0], ROAD[1], 96, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, map: asphaltTex(), roughness: 0.85 }));
  road.rotation.x = -Math.PI / 2; road.position.y = 0.03; road.receiveShadow = true; scene.add(road);
  S.streetMat = new THREE.MeshStandardMaterial({ color: 0xf5f1dc, roughness: 0.6, emissive: new THREE.Color(0xffd27a), emissiveIntensity: 0 });
  const rm = (ROAD[0] + ROAD[1]) / 2;
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    const d = box(scene, 0.45, 0.06, 2.6, 0, Math.cos(a) * rm, 0.07, Math.sin(a) * rm, { r: 0.02, material: S.streetMat, cast: false });
    d.rotation.y = -a;
  }
  for (const rr of [ROAD[0], ROAD[1]]) {
    const curb = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.28, 6, 128), S.streetMat);
    curb.rotation.x = -Math.PI / 2; curb.position.y = 0.12; curb.scale.z = 0.6; scene.add(curb);
  }
  // radial glow lines on the square (only show when lit)
  S.lineMat = new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const l = new THREE.Mesh(new THREE.PlaneGeometry(0.5, PLAZA_R - 10), S.lineMat);
    l.rotation.x = -Math.PI / 2; l.rotation.z = Math.atan2(-Math.cos(a), -Math.sin(a));
    l.position.set(Math.cos(a) * (10 + (PLAZA_R - 10) / 2), 0.09, Math.sin(a) * (10 + (PLAZA_R - 10) / 2)); scene.add(l);
  }

  fountain(scene, S);

  // lamp posts round the square, benches
  S.lampMats = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    S.lampMats.push({ m: lampPost(scene, Math.cos(a) * (PLAZA_R - 1.8), Math.sin(a) * (PLAZA_R - 1.8), 0), x: Math.cos(a) * 26, z: Math.sin(a) * 26 });
  }
  for (const a of [Math.PI * 0.75, Math.PI * 0.25, -Math.PI * 0.25, -Math.PI * 0.75]) {
    const bx = Math.cos(a) * 19, bz = Math.sin(a) * 19;
    const b = new THREE.Group(); b.position.set(bx, 0, bz); b.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a)); scene.add(b);
    box(b, 6, 0.4, 1.8, 0x9a6a43, 0, 1.6, 0, { r: 0.05 });
    box(b, 6, 1.4, 0.35, 0x9a6a43, 0, 2.6, -0.8, { r: 0.05 });
    for (const sx of [-2.5, 2.5]) box(b, 0.3, 1.6, 1.6, 0x2a2d35, sx, 0.8, 0, { r: 0.03 });
  }

  // houses facing the fountain
  const sidings = [0xf3dcae, 0xf5b9c6, 0xb9e2b2, 0xe7e1f4, 0xf7e384, 0xa9d3ef, 0xf0c7a0, 0xffffff];
  const roofs = [0xb5473a, 0x4a4e69, 0x7a4b3a, 0x3d6b8f, 0x5a7a3a];
  const doors = [0xd94a3d, 0x2a9d8f, 0x3b6fd1, 0x2e8b57, 0xf28c28, 0x8e44ad];
  const shutters = [0x2f5d8a, 0x9b2f2f, 0x2e6b48, null, 0x5a4a8a];
  S.houses = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + Math.PI / 12;
    const x = Math.sin(a) * HOUSE_R, z = Math.cos(a) * HOUSE_R;
    const h = cottage(scene, { x, z, ry: a + Math.PI, siding: sidings[i % sidings.length], roof: roofs[(i * 3) % roofs.length],
      door: doors[(i * 5) % doors.length], shutter: shutters[i % shutters.length], seed: 40 + i });
    h.x = x; h.z = z; S.houses.push(h);
  }
  // trees between houses, pines behind
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    tree(scene, Math.sin(a) * (HOUSE_R - 6), Math.cos(a) * (HOUSE_R - 6), 0.85 + (i % 3) * 0.1, 70 + i);
  }
  const pr = rng(77);
  for (let i = 0; i < 70; i++) {
    const a = pr() * Math.PI * 2, rr = 82 + pr() * 90;
    pine(scene, Math.sin(a) * rr, Math.cos(a) * rr, 1.1 + pr() * 0.9);
  }
  S.car = car(scene, CAR[0], CAR[1], CAR[2], 0x3b82c4);
  car(scene, 24, -27, -2.3, 0xf2c94c);

  // sky clouds (far) and a cloud layer high above the town (for Lily)
  S.cloudMats = [];
  const cr = rng(88);
  const cloudMat = () => { const m = new THREE.SpriteMaterial({ map: cloudTex(), color: 0xffffff, transparent: true, depthWrite: false, fog: false }); S.cloudMats.push(m); return m; };
  for (let i = 0; i < 26; i++) {
    const a = cr() * Math.PI * 2, rr = 380 + cr() * 220;
    const s = new THREE.Sprite(cloudMat()); s.position.set(Math.sin(a) * rr, 90 + cr() * 120, Math.cos(a) * rr);
    const k = 140 + cr() * 120; s.scale.set(k, k * 0.5, 1); scene.add(s);
  }
  S.cloudLayer = new THREE.Group(); scene.add(S.cloudLayer);
  S.layerMats = [];
  for (let i = 0; i < 90; i++) {
    const a = cr() * Math.PI * 2, rr = i < 50 ? Math.sqrt(cr()) * 55 : 55 + cr() * 110;
    const m = new THREE.SpriteMaterial({ map: cloudTex(), color: 0x6c7896, transparent: true, depthWrite: false, fog: false });
    S.layerMats.push(m);
    const s = new THREE.Sprite(m); s.position.set(Math.sin(a) * rr, 58 + cr() * 9, 20 + Math.cos(a) * rr);
    const k = 26 + cr() * 26; s.scale.set(k, k * 0.5, 1); S.cloudLayer.add(s);
  }

  // rain (night)
  const NR = 2200, rainPos = new Float32Array(NR * 6), rr2 = rng(91), rainBase = [];
  for (let i = 0; i < NR; i++) rainBase.push([rr2() - 0.5, rr2(), rr2() - 0.5, rr2()]);
  const rainGeo = new THREE.BufferGeometry(); rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  S.rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: 0x9fb6e0, transparent: true, opacity: 0.45, fog: false }));
  S.rain.frustumCulled = false; scene.add(S.rain);
  S.setRain = (T, on, c = [0, 0, 0], size = 60) => {
    S.rain.visible = on; if (!on) return;
    const a = rainPos;
    for (let i = 0; i < NR; i++) {
      const [bx, by, bz, ph] = rainBase[i];
      const y = c[1] + 40 - ((by * 50 + T * 38 + ph * 50) % 50);
      const x = c[0] + bx * size, z = c[2] + bz * size;
      a.set([x, y, z, x - 0.25, y - 2.0, z], i * 6);
    }
    rainGeo.attributes.position.needsUpdate = true;
  };

  // effects: starbursts, coin, splash drops, aura, trail ribbons, the name in the water
  S.bursts = [0, 1, 2].map(() => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: burstTex(), color: 0xfff1b0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    scene.add(s); return s;
  });
  S.burst = (i, p, size, op, rot = 0) => { const s = S.bursts[i]; s.visible = op > 0.001; s.position.set(...p); s.scale.set(size, size, 1); s.material.opacity = 0.7 * clamp(op); s.material.rotation = rot; };
  S.coin = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 24), new THREE.MeshStandardMaterial({ color: 0xf5c542, metalness: 0.8, roughness: 0.25, emissive: new THREE.Color(0xffb52e), emissiveIntensity: 0.4 }));
  scene.add(S.coin);
  S.drops = [];
  const dr = rng(55);
  for (let i = 0; i < 18; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshStandardMaterial({ color: 0xbfe8ff, roughness: 0.1, emissive: new THREE.Color(0xffd27a), emissiveIntensity: 0.6 }));
    d.userData.v = [(dr() - 0.5) * 6, 5 + dr() * 5, (dr() - 0.5) * 6]; scene.add(d); S.drops.push(d);
  }
  S.splash = (p, t) => {
    for (const d of S.drops) {
      const v = d.userData.v; d.visible = t > 0 && t < 1.0;
      d.position.set(p[0] + v[0] * t, p[1] + v[1] * t - 14 * t * t, p[2] + v[2] * t);
    }
  };
  S.aura = new THREE.Group(); scene.add(S.aura);
  S.auraSprites = [[7, 0.5], [15, 0.24], [34, 0.1]].map(([k, o]) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xffd98a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    s.scale.set(k, k, 1); s.userData.o = o; s.userData.k = k; S.aura.add(s); return s;
  });
  S.auraLight = new THREE.PointLight(0xffd27a, 0, 40, 1.3); S.aura.add(S.auraLight);
  S.setAura = (p, k, size = 1) => {
    S.aura.position.set(...p);
    for (const s of S.auraSprites) { s.material.opacity = s.userData.o * k; s.scale.setScalar(s.userData.k * size); s.visible = k > 0.002; }
    S.auraLight.intensity = 22 * k;
  };
  S.trail = [];
  for (let i = 0; i < 12; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xff8a7a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    scene.add(m); S.trail.push(m);
  }
  // pts: positions from newest to oldest; draws a fading ribbon between them
  S.setTrail = (pts, { h = 4.2, w = 1.4, color = 0xff8a7a, op = 0.55 } = {}) => {
    S.trail.forEach((m, i) => {
      const a = pts[i], b = pts[i + 1];
      if (!a || !b) { m.visible = false; return; }
      const dx = b[0] - a[0], dz = b[2] - a[2], len = Math.hypot(dx, dz);
      m.visible = true; m.material.color.setHex(color); m.material.opacity = op * (1 - i / S.trail.length);
      m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + h / 2, (a[2] + b[2]) / 2);
      m.scale.set(w * (1 - i / 16), h * (1 - i / 20), len + 0.3);
      m.rotation.set(0, Math.atan2(dx, dz), 0);
    });
  };
  S.nameSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: nameTex('ELI'), transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
  S.nameSprite.scale.set(6, 3, 1); S.nameSprite.renderOrder = 5; scene.add(S.nameSprite);

  // characters
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.me = mk('me', ME); S.max = mk('max', MAX); S.lily = mk('lily', LILY); S.brock = mk('brock', BROCK);
  S.crowd = CROWD.map((l, i) => mk('c' + i, l));
  S.lilyWings = wings(S.lily);
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); c.setFace(face); return c; };
  S.setWings = (open, flap = 0, glow = 0) => {
    const W = S.lilyWings; W.root.scale.setScalar(Math.max(0.001, open));
    for (const { pivot, s } of W.sides) { pivot.rotation.set(0, -s * (0.5 - 0.3 * open), s * (0.42 + 0.28 * Math.sin(flap))); }
    W.halo.material.opacity = 0.3 * glow; W.mat.emissiveIntensity = 0.15 + glow * 0.45;
  };

  // glow over the town: each part lights in a wave spreading from c = [x, z]
  S.setGlow = ({ roof = 0, win = 0, street = 0, lamp = 0, c = [0, 0], level = 1 } = {}) => {
    const wave = (p, d) => clamp((p * 90 - d) / 14) * level;
    for (const h of S.houses) {
      const d = Math.hypot(h.x - c[0], h.z - c[1]);
      h.roofMat.emissiveIntensity = 0.3 * wave(roof, d);
      h.winMat.emissiveIntensity = 1.5 * wave(win, d);
      h.lampMat.emissiveIntensity = 1.6 * wave(win, d);
    }
    S.streetMat.emissiveIntensity = 1.3 * wave(street, 33);
    S.lineMat.opacity = 0.55 * wave(street, 18);
    for (const L of S.lampMats) L.m.emissiveIntensity = 2.2 * wave(lamp, Math.hypot(L.x - c[0], L.z - c[1]));
  };
  S.fountainGlow = (k, T = 0) => {
    S.waterMat.emissiveIntensity = 0.42 * k;
    S.streamMat.emissiveIntensity = 0.35 * k;
    S.orbMat.emissiveIntensity = (S.dark ? 0.04 : 0.35) + 0.9 * k;
    S.goldMat.emissiveIntensity = (S.dark ? 0 : 0.08) + 0.22 * k;
    S.orbHalo.material.opacity = (S.dark ? 0 : 0.18) + 0.22 * k;
    S.waterHalo.material.opacity = 0.12 * k;
    S.fountainLight.intensity = 16 * k;
    S.ripples.forEach((m, i) => {
      const ph = (T * 0.45 + i / 3) % 1;
      m.scale.setScalar(2 + ph * 11); m.material.opacity = k * 0.3 * (1 - ph);
    });
  };

  S.setMode = (mode) => {
    const night = mode === 'night';
    const u = S.sky.material.uniforms;
    if (night) {
      u.top.value.setHex(0x03050c); u.bottom.value.setHex(0x161d30);
      scene.fog.color.setHex(0x0d1220); scene.fog.near = 60; scene.fog.far = 330;
      S.hemi.color.setHex(0x5a70b0); S.hemi.groundColor.setHex(0x1a2030); S.hemi.intensity = 1.0;
      S.sun.color.setHex(0x9fb4e6); S.sun.intensity = 0.7;
      S.cloudMats.forEach((m) => m.color.setHex(0x3c4560));
      S.houses.forEach((h) => h.winMat.color.setHex(0x161f38));
    } else {
      const morning = mode === 'morning';
      u.top.value.setHex(morning ? 0x3a8fe2 : 0x2f86e0); u.bottom.value.setHex(morning ? 0xffe6c4 : 0xcfe8ff);
      scene.fog.color.setHex(morning ? 0xf3e4d0 : 0xcfe6fb); scene.fog.near = 140; scene.fog.far = 520;
      S.hemi.color.setHex(0xdcefff); S.hemi.groundColor.setHex(0x7fae5a); S.hemi.intensity = 1.25;
      S.sun.color.setHex(morning ? 0xffe2b8 : 0xfff0d6); S.sun.intensity = morning ? 2.8 : 3.0;
      S.cloudMats.forEach((m) => m.color.setHex(morning ? 0xfff2e2 : 0xffffff));
      S.houses.forEach((h) => h.winMat.color.setHex(0x9fd3f2));
    }
    S.starPts.visible = night;
  };
  S.reset = (mode = 'day', T = 0) => {
    S.dark = mode === 'night';
    S.setMode(mode);
    S.setGlow({});
    S.fountainGlow(mode === 'night' ? 0 : 0.25, T);
    S.bursts.forEach((b) => { b.visible = false; });
    S.coin.visible = false; S.splash([0, 0, 0], -1); S.setAura([0, 0, 0], 0); S.setTrail([]);
    S.nameSprite.visible = false; S.cloudLayer.visible = false; S.setRain(T, false);
    S.bolt.intensity = 0; S.setWings(0);
    S.car.position.set(CAR[0], 0, CAR[1]); S.car.rotation.set(0, CAR[2], 0);
    S.sparkles.visible = mode !== 'night';
  };
  S.reset('day');
  return S;
}
