// Sets (each its own THREE.Scene): street (day/night), hallway, bedroom, parents' room,
// living room (flashback), kitchen (morning), void (behind the grey door).
import * as THREE from 'three';
import { box, mat, rbox, geo, canvasTex, particles, skyDome, stars, rng, glowSprite } from './lib.js';
import { Character, LOOKS } from './char.js';

const GREY = 0x8e939b;
const texCache = {};
function tex(name, make) { if (!texCache[name]) texCache[name] = make(); return texCache[name]; }
const matT = (() => {
  const c = new Map();
  return (key, opts) => { if (!c.has(key)) c.set(key, new THREE.MeshStandardMaterial({ roughness: 0.7, metalness: 0, ...opts })); return c.get(key); };
})();

function sidingTex() {
  return tex('siding', () => canvasTex(64, 256, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) { g.fillStyle = 'rgba(0,0,0,0.13)'; g.fillRect(0, y + 28, w, 4); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(0, y, w, 3); }
  }, { repeat: [1, 1] }));
}
function plankTex() {
  return tex('planks', () => canvasTex(512, 512, (g, w, h) => {
    const r = rng(11);
    for (let i = 0; i < 8; i++) {
      const v = 150 + Math.floor(r() * 40);
      g.fillStyle = `rgb(${v},${Math.floor(v * 0.62)},${Math.floor(v * 0.38)})`;
      g.fillRect(0, i * 64, w, 64);
      g.fillStyle = 'rgba(40,20,10,0.5)'; g.fillRect(0, i * 64, w, 3);
      const off = r() * w; g.fillRect(off, i * 64, 3, 64);
      g.fillStyle = 'rgba(255,230,200,0.06)';
      for (let k = 0; k < 6; k++) g.fillRect(0, i * 64 + 8 + k * 9, w, 2);
    }
  }, { repeat: [3, 3] }));
}
function slabTex() {
  return tex('slab', () => canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#e3e6ec'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(60,70,90,0.28)'; g.fillRect(0, 0, w, 5); g.fillRect(0, 0, 5, h);
  }, { repeat: [100, 2] }));
}

// ---------- outdoor props ----------
export function tree(p, x, z, s = 1, seed = 1) {
  const r = rng(seed);
  const t = new THREE.Group(); t.position.set(x, 0, z); t.scale.setScalar(s); p.add(t);
  box(t, 1.3, 8, 1.3, 0x7a5236, 0, 4, 0, { r: 0.2 });
  const sg = geo('treeSphere', () => new THREE.SphereGeometry(1, 28, 20));
  const greens = [0x5dbb4f, 0x4fae45, 0x68c457];
  const blobs = [[0, 10.2, 0, 4.2], [-2.6, 8.8, 0.6, 3.0], [2.6, 9.0, -0.4, 3.2], [0.4, 8.4, 2.4, 2.9], [-0.6, 8.6, -2.4, 3.0]];
  for (const [bx, by, bz, br] of blobs) {
    const m = new THREE.Mesh(sg, mat(greens[Math.floor(r() * 3)], { roughness: 0.85 }));
    m.position.set(bx, by, bz); m.scale.setScalar(br * (0.9 + r() * 0.2)); m.castShadow = true; m.receiveShadow = true; t.add(m);
  }
  return t;
}
export function bush(p, x, z, s = 1, color = 0x4fae45) {
  const m = new THREE.Mesh(geo('bush', () => new THREE.SphereGeometry(1, 20, 14)), mat(color, { roughness: 0.85 }));
  m.position.set(x, 0.9 * s, z); m.scale.set(1.6 * s, 1.1 * s, 1.3 * s); m.castShadow = true; m.receiveShadow = true; p.add(m);
  return m;
}
function lampPost(p, x, z, night) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const pole = new THREE.Mesh(geo('pole', () => new THREE.CylinderGeometry(0.28, 0.36, 13, 12)), mat(0x262a35, { roughness: 0.4 }));
  pole.position.y = 6.5; pole.castShadow = true; g.add(pole);
  box(g, 1.6, 0.4, 1.6, 0x262a35, 0, 13.2, 0, { r: 0.1 });
  box(g, 1.2, 1.5, 1.2, 0xfff1c2, 0, 12.2, 0, { r: 0.12, matOpts: night ? { emissive: 0xffc56b, emissiveIntensity: 3.2 } : { roughness: 0.2 } });
  box(g, 1.5, 0.3, 1.5, 0x262a35, 0, 11.35, 0, { r: 0.08 });
  return g;
}
function car(p, x, z, color, ry, night) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  box(g, 9.4, 2.2, 4.4, color, 0, 1.75, 0, { r: 0.45, matOpts: { roughness: 0.35 } });
  box(g, 5.2, 1.9, 4.0, 0x1d2a3d, -0.4, 3.6, 0, { r: 0.4, matOpts: { roughness: 0.15, metalness: 0.2 } });
  box(g, 5.0, 0.3, 4.1, color, -0.4, 4.55, 0, { r: 0.12, matOpts: { roughness: 0.35 } });
  const wg = geo('wheel', () => { const c = new THREE.CylinderGeometry(1, 1, 0.8, 20); c.rotateX(Math.PI / 2); return c; });
  for (const [wx, wz] of [[-3, 2.1], [3, 2.1], [-3, -2.1], [3, -2.1]]) {
    const w = new THREE.Mesh(wg, mat(0x16181d, { roughness: 0.9 })); w.position.set(wx, 1, wz); w.castShadow = true; g.add(w);
  }
  const hl = night ? { emissive: 0xfff3d0, emissiveIntensity: 3 } : {};
  box(g, 0.2, 0.55, 1.0, 0xfff7dd, 4.72, 2.0, 1.4, { r: 0.05, matOpts: hl });
  box(g, 0.2, 0.55, 1.0, 0xfff7dd, 4.72, 2.0, -1.4, { r: 0.05, matOpts: hl });
  const tl = { emissive: 0xff2a2a, emissiveIntensity: night ? 2.5 : 0.4 };
  box(g, 0.2, 0.5, 1.0, 0xff3333, -4.72, 2.1, 1.4, { r: 0.05, matOpts: tl });
  box(g, 0.2, 0.5, 1.0, 0xff3333, -4.72, 2.1, -1.4, { r: 0.05, matOpts: tl });
  return g;
}

// ---------- doors ----------
// A door that swings on a hinge at its left edge. Returns { pivot, slab, glow }.
export function makeDoor(parent, x, y0, z, { color, grey = false, withGlow = false, night = false, hollow = false }) {
  const frameC = 0xf4f1ea;
  if (hollow) {
    // open frame (two jambs + header) so the doorway can be seen through when the slab swings away
    for (const s of [-1, 1]) box(parent, 0.32, 7.0, 0.5, frameC, x + s * 2.0, y0 + 3.45, z + 0.05, { r: 0.06 });
    box(parent, 4.3, 0.42, 0.5, frameC, x, y0 + 6.74, z + 0.05, { r: 0.06 });
  } else {
    box(parent, 4.3, 7.0, 0.5, frameC, x, y0 + 3.45, z + 0.05, { r: 0.08 });
    box(parent, 3.7, 6.55, 0.3, 0x15131a, x, y0 + 3.27, z + 0.22, { r: 0.02, cast: false });
  }
  const pivot = new THREE.Group(); pivot.position.set(x - 1.8, y0, z + 0.36); parent.add(pivot);
  const slab = new THREE.Group(); slab.position.set(1.8, 0, 0); pivot.add(slab);
  const c = grey ? GREY : color;
  box(slab, 3.6, 6.45, 0.32, c, 0, 3.24, 0, { r: 0.06, matOpts: { roughness: grey ? 0.92 : 0.5 } });
  const inset = grey ? 0x878c94 : new THREE.Color(color).multiplyScalar(0.82).getHex();
  box(slab, 2.6, 2.3, 0.12, inset, 0, 1.75, 0.18, { r: 0.05, matOpts: { roughness: grey ? 0.95 : 0.5 } });
  if (grey) box(slab, 2.6, 2.3, 0.12, inset, 0, 4.6, 0.18, { r: 0.05, matOpts: { roughness: 0.95 } });
  else {
    box(slab, 2.4, 1.5, 0.12, 0xbfe0f2, 0, 4.9, 0.18, { r: 0.05, matOpts: night ? { emissive: 0xffb35c, emissiveIntensity: 0.6, roughness: 0.2 } : { roughness: 0.15 } });
    const knob = new THREE.Mesh(geo('knob', () => new THREE.SphereGeometry(0.24, 16, 12)), mat(0xe8b830, { roughness: 0.25, metalness: 0.8 }));
    knob.position.set(1.32, 3.2, 0.3); knob.castShadow = true; slab.add(knob);
    box(slab, 0.5, 0.7, 0.08, 0xe8b830, 1.32, 3.2, 0.18, { r: 0.05, matOpts: { metalness: 0.8, roughness: 0.3 } });
  }
  let glow = null;
  if (withGlow) {
    const gm = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: new THREE.Color(0xbff6ff), emissiveIntensity: 0 });
    glow = gm;
    const thick = 0.14;
    const parts = [[3.9, thick, 0, 6.55 + 0.02], [3.9, thick, 0, -0.02], [thick, 6.6, -1.88, 3.27], [thick, 6.6, 1.88, 3.27]];
    for (const [w, h, gx, gy] of parts) {
      const m = new THREE.Mesh(rbox(w, h, 0.1, 0.02), gm); m.position.set(x + gx, y0 + gy, z + 0.3); parent.add(m);
    }
  }
  return { pivot, slab, glow };
}

// ---------- house ----------
function windowUnit(p, x, y, w, h, { night, lit, shutter }) {
  box(p, w + 0.6, h + 0.6, 0.4, 0xf6f3ec, x, y, 0.15, { r: 0.08 });
  const glass = night
    ? (lit ? { emissive: 0xffbf66, emissiveIntensity: 1.6, roughness: 0.3 } : { roughness: 0.25 })
    : { roughness: 0.12, metalness: 0.1 };
  box(p, w, h, 0.2, night ? (lit ? 0x553311 : 0x1b2546) : 0x9ccfee, x, y, 0.3, { r: 0.03, matOpts: glass, cast: false });
  box(p, 0.18, h, 0.14, 0xf6f3ec, x, y, 0.42, { r: 0.02, cast: false });
  box(p, w, 0.18, 0.14, 0xf6f3ec, x, y, 0.42, { r: 0.02, cast: false });
  if (shutter) {
    box(p, w * 0.42, h + 0.4, 0.2, shutter, x - w / 2 - w * 0.21 - 0.35, y, 0.2, { r: 0.05 });
    box(p, w * 0.42, h + 0.4, 0.2, shutter, x + w / 2 + w * 0.21 + 0.35, y, 0.2, { r: 0.05 });
  }
}

export function house(p, { x, z, ry = 0, siding, roof, door, shutter, night, lit = [], seed = 1, hero = false }) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  const r = rng(seed);
  const W = 26, D = 18, H = 15;
  box(g, W + 0.8, 1.0, D + 0.8, 0x9b9189, 0, 0.5, -D / 2, { r: 0.1 });
  const walls = new THREE.Mesh(new THREE.BoxGeometry(W, H - 1, D),
    matT(`siding:${siding}`, { color: siding, map: sidingTex(), roughness: 0.75 }));
  walls.position.set(0, 1 + (H - 1) / 2, -D / 2); walls.castShadow = walls.receiveShadow = true; g.add(walls);
  // gable + roof slabs
  const tri = new THREE.Shape(); tri.moveTo(-W / 2, 0); tri.lineTo(W / 2, 0); tri.lineTo(0, 7.2); tri.lineTo(-W / 2, 0);
  const gable = new THREE.Mesh(geo('gable', () => new THREE.ExtrudeGeometry(tri, { depth: D, bevelEnabled: false })),
    matT(`siding:${siding}`, { color: siding, map: sidingTex(), roughness: 0.75 }));
  gable.position.set(0, H, -D); gable.castShadow = gable.receiveShadow = true; g.add(gable);
  const ang = Math.atan2(7.2, W / 2), len = Math.hypot(W / 2, 7.2) + 1.6;
  for (const s of [-1, 1]) {
    const slab = new THREE.Mesh(rbox(len, 0.7, D + 2.2, 0.12), mat(roof, { roughness: 0.8 }));
    slab.position.set(s * (W / 4 + 0.1), H + 3.6 + 0.5, -D / 2);
    slab.rotation.z = -s * ang; slab.castShadow = slab.receiveShadow = true; g.add(slab);
  }
  // attic window
  windowUnit(g, 0, H + 2.6, 2.4, 2.0, { night, lit: lit.includes('attic') });
  // windows
  windowUnit(g, -8.6, 5.0, 3.6, 4.0, { night, lit: lit.includes('gl'), shutter });
  windowUnit(g, 8.6, 5.0, 3.6, 4.0, { night, lit: lit.includes('gr'), shutter });
  windowUnit(g, -8.0, 11.2, 3.4, 3.4, { night, lit: lit.includes('ul'), shutter });
  windowUnit(g, 0, 11.2, 3.4, 3.4, { night, lit: lit.includes('um'), shutter });
  windowUnit(g, 8.0, 11.2, 3.4, 3.4, { night, lit: lit.includes('ur'), shutter });
  // flower boxes
  for (const fx of [-8.6, 8.6]) {
    box(g, 4.4, 0.6, 0.9, 0x8a5a3a, fx, 2.6, 0.5, { r: 0.08 });
    const cols = [0xff6b8a, 0xffd34d, 0xff8c42, 0xf4f4f4];
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(geo('flower', () => new THREE.SphereGeometry(0.28, 10, 8)), mat(cols[Math.floor(r() * 4)]));
      m.position.set(fx - 1.8 + i * 0.72, 3.1, 0.5); g.add(m);
    }
  }
  // porch
  box(g, 13.5, 0.6, 5, 0xc9b9a6, 0, 0.7, 2.4, { r: 0.08 });
  box(g, 6, 0.5, 1.4, 0xc9b9a6, 0, 0.25, 5.4, { r: 0.08 });
  box(g, 14.2, 0.55, 5.6, roof, 0, 8.9, 2.3, { r: 0.1 });
  box(g, 14.0, 0.5, 0.4, 0xf6f3ec, 0, 8.45, 5.0, { r: 0.05 });
  for (const cx of [-6.4, 6.4]) box(g, 0.6, 7.6, 0.6, 0xf6f3ec, cx, 4.8, 4.6, { r: 0.1 });
  // doors: normal on the left, grey on the right
  const normal = makeDoor(g, -2.6, 1.0, 0, { color: door, night });
  const greyD = makeDoor(g, 2.6, 1.0, 0, { grey: true, withGlow: hero, night });
  // porch lamp
  box(g, 0.75, 1.1, 0.5, 0x22252c, 0, 6.6, 0.45, { r: 0.08 });
  const lampMat = new THREE.MeshStandardMaterial({ color: 0xfff1c2, emissive: new THREE.Color(0xffb85c),
    emissiveIntensity: night ? 2.2 : 0, roughness: 0.3 });
  const lampGlass = new THREE.Mesh(rbox(0.55, 0.8, 0.3, 0.06), lampMat); lampGlass.position.set(0, 6.6, 0.68); g.add(lampGlass);
  // path + mailbox
  box(g, 4.6, 0.15, 10.5, 0xd8d2c6, 0, 0.08, 11.4, { r: 0.05, cast: false });
  bush(g, -9, 1.6, 1.3); bush(g, 9, 1.6, 1.3); bush(g, -12.2, 1.8, 1.0, 0x5dbb4f); bush(g, 12.2, 1.8, 1.0, 0x5dbb4f);
  return { g, normal, grey: greyD, lampMat };
}

// ---------- street ----------
export function makeStreet(night) {
  const scene = new THREE.Scene();
  const S = { scene, night, chars: {} };
  if (night) {
    skyDome(scene, 0x050a24, 0x1a2c6b);
    stars(scene);
    scene.fog = new THREE.Fog(0x14234f, 45, 260);
    const moon = new THREE.Mesh(new THREE.SphereGeometry(18, 24, 16), new THREE.MeshBasicMaterial({ color: 0xf4f6ff, fog: false }));
    moon.position.set(-260, 330, -520); scene.add(moon);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0x8fa8ff, transparent: true, opacity: 0.25, fog: false }));
    halo.scale.set(120, 120, 1); halo.position.copy(moon.position); scene.add(halo);
    scene.add(new THREE.HemisphereLight(0x5d74c9, 0x1a1f33, 0.9));
    const ml = new THREE.DirectionalLight(0x9db4ff, 1.1); ml.position.set(-60, 120, 40);
    S.sun = ml;
  } else {
    skyDome(scene, 0x5aa9ec, 0xd9efff);
    scene.fog = new THREE.Fog(0xcfe6fb, 120, 420);
    scene.add(new THREE.HemisphereLight(0xcfe9ff, 0x7bbf5a, 1.25));
    const sun = new THREE.DirectionalLight(0xfff0d8, 2.6); sun.position.set(-70, 110, 80);
    S.sun = sun;
  }
  const sun = S.sun;
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -55, right: 55, top: 55, bottom: -55, near: 1, far: 400 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  scene.add(sun); scene.add(sun.target);

  // ground, lawns, road, sidewalks, curbs
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), mat(night ? 0x2f6a3a : 0x5fae4b, { roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(900, 20), mat(night ? 0x283a66 : 0x3a5288, { roughness: 0.8 }));
  road.rotation.x = -Math.PI / 2; road.position.y = 0.03; road.receiveShadow = true; scene.add(road);
  const dashG = rbox(4, 0.06, 0.45, 0.02);
  const dashes = new THREE.InstancedMesh(dashG, mat(0xf5f1dc), 100);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < 100; i++) { m4.makeTranslation(-400 + i * 8, 0.06, 0); dashes.setMatrixAt(i, m4); }
  dashes.receiveShadow = true; scene.add(dashes);
  for (const s of [-1, 1]) {
    const walk = new THREE.Mesh(rbox(900, 0.4, 6, 0.05), matT('slab', { color: 0xffffff, map: slabTex(), roughness: 0.85 }));
    walk.position.set(0, 0.2, s * 13); walk.receiveShadow = true; scene.add(walk);
    box(scene, 900, 0.5, 0.6, 0xb8bcc6, 0, 0.25, s * 10.1, { r: 0.05, cast: false });
  }
  // houses
  const sidings = [0xf3dcae, 0xf5b9c6, 0xb9e2b2, 0xe7e1f4, 0xf7e384, 0xa9d3ef, 0xf0c7a0];
  const roofs = [0xb5473a, 0x4a4e69, 0x7a4b3a, 0x3d6b8f];
  const doors = [0xd94a3d, 0x2a9d8f, 0x3b6fd1, 0x2e8b57, 0xf28c28, 0x8e44ad];
  const shutters = [0x2f5d8a, 0x9b2f2f, 0x2e6b48, 0x5a4a8a, null];
  const litSets = [['gl', 'um'], ['ur'], ['gr', 'ul', 'attic'], [], ['gl'], ['um', 'gr']];
  S.houses = [];
  let k = 0;
  for (const row of [-1, 1]) {
    for (let i = -3; i <= 3; i++) {
      const hero = row === -1 && i === 0;
      const h = house(scene, {
        x: i * 35, z: row * 30, ry: row === -1 ? 0 : Math.PI,
        siding: hero ? 0xa9d3ef : sidings[(k * 3 + 1) % sidings.length],
        roof: hero ? 0x4a4e69 : roofs[k % roofs.length],
        door: hero ? 0xd94a3d : doors[(k * 5 + 2) % doors.length],
        shutter: hero ? 0x2f5d8a : shutters[k % shutters.length],
        night, lit: hero ? ['ul'] : litSets[k % litSets.length], seed: 10 + k, hero,
      });
      h.row = row; h.i = i; S.houses.push(h);
      if (hero) S.hero = h;
      k++;
    }
  }
  // trees, lamp posts, cars
  for (const row of [-1, 1]) {
    for (let i = -4; i <= 3; i++) {
      tree(scene, i * 35 + 17.5, row * 20, 1.0 + ((i + 4) % 3) * 0.12, 30 + i * 3 + (row + 1));
      tree(scene, i * 35 + 17.5 + 4, row * 62, 1.25, 60 + i);
      lampPost(scene, i * 35 + 17.5, row * 10.9, night);
    }
  }
  S.cars = [car(scene, -27, -7, 0x3b82c4, 0, night), car(scene, 44, 7, 0xd94a3d, Math.PI, night),
    car(scene, -62, 7, 0xf2c94c, Math.PI, night), car(scene, 85, -7, 0x2e8b57, 0, night)];
  // night lights near the hero house
  if (night) {
    for (const lx of [-17.5, 17.5, -52.5, 52.5]) {
      const pl = new THREE.PointLight(0xffc27a, 120, 45, 1.6); pl.position.set(lx, 12, -10.9); scene.add(pl);
    }
    const porch = new THREE.PointLight(0xffb066, 45, 22, 1.6); porch.position.set(0, 6.4, -28.6); scene.add(porch);
    S.porchLight = porch;
    // cold light in front of the hero grey door (used for the final shots)
    S.doorFill = new THREE.PointLight(0x9fd8ff, 0, 16, 1.5); S.doorFill.position.set(2.6, 5.5, -24.5); scene.add(S.doorFill);
    for (const lx of [-35, 35]) { const p2 = new THREE.PointLight(0xffb066, 40, 18, 1.6); p2.position.set(lx, 6.4, -28.6); scene.add(p2); }
    S.flies = particles(scene, { count: 160, box: [90, 14, 40], center: [0, 7, -12], color: 0x9ff0ff, size: 0.45, seed: 5 });
  }
  if (!night) {
    // soft bounce light under the hero porch so the doors are not in murky shade
    S.porchFill = new THREE.PointLight(0xfff2dd, 40, 20, 1.4); S.porchFill.position.set(0, 6.0, -22.5); scene.add(S.porchFill);
  }
  // characters
  for (const name of ['girl', 'neighborA', 'neighborB', 'mom']) {
    const c = new Character(LOOKS[name]); c.root.visible = false; scene.add(c.root); S.chars[name] = c;
  }
  return S;
}

// ---------- interiors ----------
export function room(scene, { w = 32, d = 26, h = 15, wall = 0xeadbb3, wainscot = 0x8a5a3a, floor = true, frontHoleX = null }) {
  const floorM = new THREE.Mesh(new THREE.PlaneGeometry(w, d), matT('planks', { color: 0xffffff, map: plankTex(), roughness: 0.6 }));
  floorM.rotation.x = -Math.PI / 2; floorM.position.set(0, 0, d / 2); floorM.receiveShadow = true; scene.add(floorM);
  const wallM = mat(wall, { roughness: 0.9 });
  const add = (bw, bh, bd, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), wallM); m.position.set(x, y, z); m.receiveShadow = true; m.castShadow = true; scene.add(m); return m; };
  // front wall (z=0), optionally with a door hole at frontHoleX (3.7 wide, 6.55 tall)
  if (frontHoleX === null) add(w, h, 0.6, 0, h / 2, -0.3);
  else {
    const hw = 3.7 / 2, hh = 6.55;
    const lw = frontHoleX - hw + w / 2; add(lw, h, 0.6, -w / 2 + lw / 2, h / 2, -0.3);
    const rw = w / 2 - (frontHoleX + hw); add(rw, h, 0.6, w / 2 - rw / 2, h / 2, -0.3);
    add(3.7, h - hh, 0.6, frontHoleX, hh + (h - hh) / 2, -0.3);
  }
  add(0.6, h, d, -w / 2 - 0.3, h / 2, d / 2);
  add(0.6, h, d, w / 2 + 0.3, h / 2, d / 2);
  add(w, h, 0.6, 0, h / 2, d + 0.3);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat(0xf2eadb)); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, h, d / 2); scene.add(ceil);
  // wainscot + skirting
  if (wainscot) {
    const wm = mat(wainscot, { roughness: 0.55 });
    const wb = (bw, bd, x, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(bw, 3.2, bd), wm); m.position.set(x, 1.6, z); m.receiveShadow = true; scene.add(m); };
    wb(0.3, d, -w / 2 + 0.15, d / 2); wb(0.3, d, w / 2 - 0.15, d / 2); wb(w, 0.3, 0, d - 0.15);
    if (frontHoleX === null) wb(w, 0.3, 0, 0.15);
    box(scene, w, 0.3, 0.4, 0xf6f3ec, 0, 3.3, 0.2, { r: 0.05, cast: false });
  }
}

function lamp(p, x, z, on, y = 0, color = 0xffc98a) {
  box(p, 3, 3, 2.4, 0x7a4f32, x, y + 1.5, z, { r: 0.1 });
  box(p, 0.25, 2.2, 0.25, 0xd9c7a8, x, y + 4.1, z, { r: 0.05 });
  const shade = new THREE.Mesh(geo('shade', () => new THREE.CylinderGeometry(0.9, 1.4, 1.6, 18, 1, true)),
    new THREE.MeshStandardMaterial({ color: 0xfff1d8, emissive: new THREE.Color(color), emissiveIntensity: on ? 1.8 : 0, side: THREE.DoubleSide, roughness: 0.6 }));
  shade.position.set(x, y + 5.6, z); p.add(shade);
  let light = null;
  if (on) { light = new THREE.PointLight(color, 70, 30, 1.6); light.position.set(x, y + 5.4, z + 0.6); light.castShadow = false; p.add(light); }
  return { shade, light };
}

function frameArt(p, x, y, z, w, h, colors, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g);
  box(g, w + 0.4, h + 0.4, 0.2, 0x5a3a22, 0, 0, 0, { r: 0.05 });
  const t = canvasTex(128, 96, (c, W, H) => {
    c.fillStyle = colors[0]; c.fillRect(0, 0, W, H);
    c.fillStyle = colors[1]; c.fillRect(0, H * 0.6, W, H * 0.4);
    c.fillStyle = colors[2]; c.beginPath(); c.arc(W * 0.7, H * 0.32, 12, 0, 7); c.fill();
    c.fillStyle = colors[3]; c.beginPath(); c.moveTo(10, H * 0.6); c.lineTo(50, H * 0.25); c.lineTo(90, H * 0.6); c.fill();
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }));
  m.position.z = 0.11; g.add(m);
  return g;
}

export function windowWall(p, x, y, z, w, h, ry, glassOpts) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g);
  box(g, w + 0.6, h + 0.6, 0.3, 0xf6f3ec, 0, 0, 0, { r: 0.06 });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial(glassOpts));
  glass.position.z = 0.16; g.add(glass);
  box(g, 0.16, h, 0.1, 0xf6f3ec, 0, 0, 0.22, { r: 0.02 });
  box(g, w, 0.16, 0.1, 0xf6f3ec, 0, 0, 0.22, { r: 0.02 });
  return g;
}

// Entry hall: front wall with the red door (x=-4.5) and the grey door (x=+4.5, real opening),
// a portal room behind the grey door, stairs on the left.
export function makeHall() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.background = new THREE.Color(0x0b0f1e);
  scene.fog = new THREE.Fog(0x0b0f1e, 40, 90);
  room(scene, { frontHoleX: 4.5, wall: 0xe4d2a4 });
  S.amb = new THREE.HemisphereLight(0x7184cc, 0x2a1d14, 0.95); scene.add(S.amb);
  // cool "moonlight through the windows" key: no shadows so the room walls don't black it out
  const moon = new THREE.DirectionalLight(0x9fb4ff, 1.15); moon.position.set(14, 30, 34); moon.target.position.set(0, 0, 5);
  scene.add(moon); scene.add(moon.target); S.moon = moon;
  const ceil = new THREE.PointLight(0xffd9a8, 22, 40, 1.4); ceil.position.set(-2, 13.5, 10); scene.add(ceil); S.ceil = ceil;
  windowWall(scene, 15.95, 7.5, 13, 4, 5, -Math.PI / 2, { color: 0x101a3a, emissive: new THREE.Color(0x5d7ad6), emissiveIntensity: 0.8 });
  // doors
  S.red = makeDoor(scene, -4.5, 0, 0.0, { color: 0xd94a3d });
  S.grey = makeDoor(scene, 4.5, 0, 0.0, { grey: true, withGlow: true, hollow: true });
  // portal behind the grey door: an open-fronted tunnel that brightens toward a glowing back wall
  const portal = new THREE.Group(); portal.position.set(4.5, 0, -0.6); scene.add(portal);
  const backTex = canvasTex(256, 256, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h * 0.45, 4, w / 2, h * 0.45, w * 0.62);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.25, '#c9f6ff'); gr.addColorStop(0.6, '#4fa9d6'); gr.addColorStop(1, '#0d2a4a');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  const pm = new THREE.MeshBasicMaterial({ color: 0xffffff, map: backTex, fog: false });
  S.portalMat = pm;
  const back = new THREE.Mesh(new THREE.PlaneGeometry(9, 11), pm); back.position.set(0, 4.5, -9.2); portal.add(back);
  const wallTex = canvasTex(256, 64, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0);
    gr.addColorStop(0, '#9fe6ff'); gr.addColorStop(0.5, '#2c6f9c'); gr.addColorStop(1, '#06121f');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  const tunnelM = new THREE.MeshBasicMaterial({ color: 0xffffff, map: wallTex, side: THREE.DoubleSide, fog: false });
  S.tunnelMat = tunnelM;
  const TD = 9.2;
  // side walls / floor / ceiling: texture u runs from the far end (bright) toward the doorway (dark)
  const plane = (w, h, c, n) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), tunnelM);
    const X = new THREE.Vector3(0, 0, 1), Z = new THREE.Vector3(...n), Y = new THREE.Vector3().crossVectors(Z, X);
    m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
    m.position.set(c[0], c[1], c[2]); portal.add(m); return m;
  };
  plane(TD, 9, [-2.4, 4.3, -TD / 2], [1, 0, 0]);
  plane(TD, 9, [2.4, 4.3, -TD / 2], [-1, 0, 0]);
  plane(TD, 4.8, [0, 8.6, -TD / 2], [0, -1, 0]);
  plane(TD, 4.8, [0, 0.02, -TD / 2], [0, 1, 0]);
  S.portalSpot = new THREE.SpotLight(0xc8f4ff, 0, 60, 0.75, 0.7, 1.2);
  S.portalSpot.position.set(4.5, 4.6, -3.5); S.portalSpot.target.position.set(4.5, 1, 14);
  S.portalSpot.castShadow = true; S.portalSpot.shadow.mapSize.set(1024, 1024);
  scene.add(S.portalSpot); scene.add(S.portalSpot.target);
  // cold light that leaks from under / around the closed grey door
  S.under = new THREE.PointLight(0xa8ecff, 0, 14, 1.6); S.under.position.set(4.5, 1.0, 1.1); scene.add(S.under);
  // movable fill for faces
  S.fill = new THREE.PointLight(0xa9c0ff, 0, 30, 1.5); scene.add(S.fill);
  S.mist = particles(scene, { count: 120, box: [7, 7, 9], center: [4.5, 3.5, 2.5], color: 0xc8f4ff, size: 0.22, seed: 9, opacity: 0 });
  // rug, lamp, coat rack, art, stairs
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), new THREE.MeshStandardMaterial({ roughness: 0.95,
    map: canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#d2a93a'; g.fillRect(0, 0, w, h); g.fillStyle = '#b8332f'; g.fillRect(10, 10, w - 20, h - 20);
      g.strokeStyle = '#d2a93a'; g.lineWidth = 4; g.strokeRect(24, 24, w - 48, h - 48); }) }));
  rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.03, 5); rug.receiveShadow = true; scene.add(rug);
  S.lamp = lamp(scene, 12.2, 3, true);
  S.lamp.light.intensity = 55;
  frameArt(scene, -10.5, 8.5, 0.15, 4, 3, ['#86c5e8', '#5fae4b', '#ffd34d', '#4a7a3a']);
  frameArt(scene, 0, 9.6, 0.15, 2.2, 2.6, ['#f3dcae', '#b5473a', '#fff', '#7a4b3a']);
  box(scene, 0.3, 8.5, 0.3, 0x5a3a22, -10, 4.25, 3, { r: 0.05 });
  // stairs up along the left wall, rising toward the back
  for (let i = 0; i < 12; i++) {
    const hgt = 1.05 * (i + 1);
    box(scene, 5.4, hgt, 1.6, 0x8a5a3a, -13.2, hgt / 2, 8 + i * 1.6, { r: 0.04, matOpts: { roughness: 0.55 } });
    box(scene, 5.4, 0.12, 1.66, 0xa8714a, -13.2, hgt + 0.06, 8 + i * 1.6, { r: 0.03 });
    box(scene, 0.25, 3.0, 0.25, 0xf6f3ec, -10.7, hgt + 1.5, 8 + i * 1.6, { r: 0.04 });
  }
  const rail = new THREE.Mesh(rbox(0.45, 0.4, 21, 0.1), mat(0x5a3a22));
  rail.position.set(-10.7, 3.0 + 1.05 * 6.5, 8 + 5.5 * 1.6); rail.rotation.x = -Math.atan2(1.05, 1.6); scene.add(rail);
  for (const name of ['girl', 'copy']) {
    const c = new Character({ ...LOOKS.girl }); c.root.visible = false; scene.add(c.root); S.chars[name] = c;
  }
  return S;
}

export function makeBedroom({ parents = false } = {}) {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.background = new THREE.Color(0x0b0f1e);
  room(scene, { w: 26, d: 22, h: 14, wall: parents ? 0x9fb7c9 : 0xc7b6e0, wainscot: parents ? 0x6b4a33 : 0xf0eaf6 });
  scene.add(new THREE.HemisphereLight(0x5568b8, 0x1d1626, 0.7));
  const moon = new THREE.DirectionalLight(0x9fb2ff, 1.6); moon.position.set(14, 18, 16); moon.target.position.set(-2, 0, 4);
  moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); Object.assign(moon.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20 });
  scene.add(moon); scene.add(moon.target);
  windowWall(scene, 7.5, 8, 0.2, 4.5, 5, 0, { color: 0x0c1430, emissive: new THREE.Color(0x4f6fd6), emissiveIntensity: 0.9 });
  const moonDisc = new THREE.Mesh(new THREE.CircleGeometry(0.9, 24), new THREE.MeshBasicMaterial({ color: 0xf4f6ff }));
  moonDisc.position.set(8.6, 9.3, 0.45); scene.add(moonDisc);
  for (const cx of [4.6, 10.4]) box(scene, 1.4, 6.5, 0.4, parents ? 0x7a5a8a : 0xe8738f, cx, 7.8, 0.5, { r: 0.1 });
  // bed
  const bw = parents ? 11 : 7.2, bx = parents ? -3 : -4;
  box(scene, bw + 0.4, 5.4, 0.7, 0x7a4f32, bx, 2.7, 0.4, { r: 0.12 });
  box(scene, bw, 1.3, 10.5, 0x7a4f32, bx, 0.65, 5.7, { r: 0.1 });
  box(scene, bw - 0.4, 1.1, 10.2, 0xf4f1ea, bx, 1.85, 5.7, { r: 0.2 });
  const blanketTex = canvasTex(128, 128, (g, w, h) => { g.fillStyle = parents ? '#5b6fa8' : '#3f7fd6'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.22)'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2 === 0) g.fillRect(i * 16, j * 16, 16, 16); });
  // parents lie under a thick duvet with their heads on flat pillows
  S.blanket = new THREE.Mesh(rbox(bw + 0.2, parents ? 1.9 : 0.9, 7.4, 0.3), new THREE.MeshStandardMaterial({ map: blanketTex, roughness: 0.9 }));
  S.blanket.position.set(bx, 2.6, 7.2); S.blanket.castShadow = S.blanket.receiveShadow = true; scene.add(S.blanket);
  const pillows = parents ? [bx - 2.6, bx + 2.6] : [bx];
  for (const px of pillows) box(scene, 4, parents ? 0.55 : 0.9, 2.4, 0xffffff, px, parents ? 2.66 : 2.75, 1.9, { r: parents ? 0.22 : 0.35 });
  if (parents) {
    // floating "z" letters
    const zt = canvasTex(128, 128, (g) => { g.font = '900 104px Montserrat, Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = 14; g.strokeStyle = '#1b2a5a'; g.strokeText('z', 64, 68); g.fillStyle = '#ffffff'; g.fillText('z', 64, 68); });
    S.zzz = [];
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: zt, transparent: true, depthWrite: false }));
      scene.add(sp); S.zzz.push(sp);
    }
  }
  // nightstand + lamp(off) + clock above the bed
  lamp(scene, bx + bw / 2 + 2.4, 1.8, false);
  const clock = new THREE.Group(); clock.position.set(bx, 9.6, 0.35); scene.add(clock);
  const face = canvasTex(256, 256, (g, w) => {
    g.fillStyle = '#fbf7ee'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill();
    g.fillStyle = '#222'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.save(); g.translate(128, 128); g.rotate(a); g.fillRect(-4, -112, 8, i % 3 ? 14 : 26); g.restore(); }
  });
  const rim = new THREE.Mesh(geo('clockRim', () => { const c = new THREE.CylinderGeometry(1.75, 1.75, 0.4, 40); c.rotateX(Math.PI / 2); return c; }), mat(0xd94a3d, { roughness: 0.4 }));
  clock.add(rim);
  const cf = new THREE.Mesh(new THREE.CircleGeometry(1.5, 40), new THREE.MeshStandardMaterial({ map: face, roughness: 0.6 })); cf.position.z = 0.21; clock.add(cf);
  const hand = (len, wdt, color, z) => { const pv = new THREE.Group(); pv.position.z = z; clock.add(pv);
    const m = new THREE.Mesh(rbox(wdt, len, 0.05, 0.02), mat(color)); m.position.y = len / 2 - 0.12; pv.add(m); return pv; };
  S.hourHand = hand(0.85, 0.14, 0x1d1d1d, 0.25); S.minHand = hand(1.25, 0.1, 0x1d1d1d, 0.28); S.secHand = hand(1.3, 0.04, 0xd94a3d, 0.31);
  S.hourHand.rotation.z = -Math.PI / 2;
  S.clock = clock;
  if (!parents) {
    frameArt(scene, -10.8, 8, 0.15, 3, 4, ['#ffd1e8', '#a7e3a1', '#ffd34d', '#8e44ad']);
    box(scene, 5, 0.3, 1.4, 0xf6f3ec, 9.5, 4.2, 0.8, { r: 0.05 });
    const toys = [0xd94a3d, 0x3b6fd1, 0xf2c94c, 0x2e8b57];
    toys.forEach((c, i) => box(scene, 0.8, 0.8, 0.8, c, 8 + i * 1.0, 4.8, 0.8, { r: 0.1 }));
  } else {
    frameArt(scene, 7.5, 8, 0.15, 4.5, 3.2, ['#f3dcae', '#5fae4b', '#ffd34d', '#4a7a3a']);
  }
  const rug = new THREE.Mesh(new THREE.CircleGeometry(4, 32), mat(parents ? 0x8a6a4a : 0xf3a3c0, { roughness: 1 }));
  rug.rotation.x = -Math.PI / 2; rug.position.set(5, 0.03, 12); scene.add(rug);
  const names = parents ? ['mom', 'dad'] : ['girl'];
  for (const n of names) { const c = new Character(LOOKS[n]); c.root.visible = false; scene.add(c.root); S.chars[n] = c; }
  S.bx = bx;
  return S;
}

export function makeLiving() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.background = new THREE.Color(0xf3e3c3);
  room(scene, { w: 30, d: 24, h: 14, wall: 0xf2d9a0, wainscot: 0xffffff });
  scene.add(new THREE.HemisphereLight(0xfff1d8, 0x8a6a4a, 1.4));
  const sun = new THREE.DirectionalLight(0xffe2b0, 2.4); sun.position.set(18, 22, 18); sun.target.position.set(0, 0, 6);
  sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25 });
  scene.add(sun); scene.add(sun.target);
  windowWall(scene, 6, 7.5, 0.2, 6, 5, 0, { color: 0xbfe6ff, emissive: new THREE.Color(0xd8f1ff), emissiveIntensity: 1.0 });
  box(scene, 12, 2.2, 4, 0x4a7fb0, -6, 1.6, 3, { r: 0.4 });
  box(scene, 12, 3.4, 1.2, 0x4a7fb0, -6, 3.3, 1.3, { r: 0.4 });
  box(scene, 1.4, 3, 4, 0x4a7fb0, -12.3, 2.2, 3, { r: 0.4 }); box(scene, 1.4, 3, 4, 0x4a7fb0, 0.3, 2.2, 3, { r: 0.4 });
  box(scene, 3, 2, 0.8, 0xf2c94c, -9, 3.8, 2.1, { r: 0.3 }); box(scene, 3, 2, 0.8, 0xe8738f, -3, 3.8, 2.1, { r: 0.3 });
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(16, 10), mat(0xd96f4a, { roughness: 1 }));
  rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.03, 11); scene.add(rug);
  bush(scene, 12, 2, 1.2); box(scene, 2, 1.6, 2, 0xb5653a, 12, 0.8, 2, { r: 0.2 });
  frameArt(scene, 6, 12.2, 0.15, 3, 2, ['#86c5e8', '#5fae4b', '#ffd34d', '#4a7a3a']);
  for (const n of ['girl', 'mom', 'dad']) { const c = new Character(LOOKS[n]); c.root.visible = false; scene.add(c.root); S.chars[n] = c; }
  return S;
}

export function makeKitchen() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.background = new THREE.Color(0xe9f4ff);
  room(scene, { w: 30, d: 24, h: 14, wall: 0xbfe3d0, wainscot: 0xffffff });
  scene.add(new THREE.HemisphereLight(0xf4fbff, 0x9a7a5a, 1.5));
  const sun = new THREE.DirectionalLight(0xfff0d0, 2.6); sun.position.set(-16, 22, 20); sun.target.position.set(0, 0, 8);
  sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25 });
  scene.add(sun); scene.add(sun.target);
  // counters + cabinets on the back wall
  box(scene, 22, 4, 3.4, 0xf6f3ec, -2, 2, 1.8, { r: 0.08 });
  box(scene, 22.4, 0.5, 3.8, 0x8a8f99, -2, 4.25, 1.9, { r: 0.08, matOpts: { roughness: 0.35 } });
  for (let i = 0; i < 5; i++) {
    box(scene, 4, 3.2, 0.2, 0xffffff, -11 + i * 4.4, 2, 3.55, { r: 0.08 });
    box(scene, 0.8, 0.2, 0.2, 0x555555, -11 + i * 4.4, 3.1, 3.7, { r: 0.05 });
    box(scene, 4, 3.4, 2, 0xf6f3ec, -11 + i * 4.4, 10.5, 1.0, { r: 0.08 });
  }
  box(scene, 4.6, 11, 3.6, 0xe9eef5, 12, 5.5, 1.9, { r: 0.3, matOpts: { roughness: 0.3 } });
  box(scene, 0.25, 3.5, 0.25, 0xb0b6c0, 10, 7.8, 3.8, { r: 0.05 });
  windowWall(scene, -2, 8.2, 0.2, 5.5, 3.6, 0, { color: 0xbfe6ff, emissive: new THREE.Color(0xe6f6ff), emissiveIntensity: 1.1 });
  // table + chairs + breakfast
  box(scene, 10, 0.5, 6, 0xa8714a, 0, 4.0, 12, { r: 0.12 });
  for (const [lx, lz] of [[-4.4, 9.6], [4.4, 9.6], [-4.4, 14.4], [4.4, 14.4]]) box(scene, 0.5, 3.8, 0.5, 0x7a4f32, lx, 1.9, lz, { r: 0.08 });
  S.chair = new THREE.Group(); S.chair.position.set(0, 0, 16.2); scene.add(S.chair);
  box(S.chair, 3.2, 0.4, 3.0, 0x7a4f32, 0, 2.6, 0, { r: 0.08 });
  box(S.chair, 3.2, 4.2, 0.4, 0x7a4f32, 0, 4.6, 1.4, { r: 0.08 });
  for (const [lx, lz] of [[-1.3, -1.2], [1.3, -1.2], [-1.3, 1.2], [1.3, 1.2]]) box(S.chair, 0.35, 2.6, 0.35, 0x7a4f32, lx, 1.3, lz, { r: 0.05 });
  const plate = (x, z) => { const m = new THREE.Mesh(geo('plate', () => new THREE.CylinderGeometry(1.3, 1.1, 0.15, 28)), mat(0xffffff, { roughness: 0.3 })); m.position.set(x, 4.33, z); m.castShadow = true; scene.add(m); return m; };
  plate(0, 13.6);
  S.pancakes = new THREE.Group(); scene.add(S.pancakes);
  for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(geo('pancake', () => new THREE.CylinderGeometry(0.95, 0.95, 0.22, 24)), mat(0xd99a4e, { roughness: 0.7 })); p.position.y = 0.11 + i * 0.22; p.castShadow = true; S.pancakes.add(p); }
  const syrup = new THREE.Mesh(geo('syrup', () => new THREE.CylinderGeometry(0.75, 0.8, 0.06, 24)), mat(0x8a3b12, { roughness: 0.2 })); syrup.position.y = 0.92; S.pancakes.add(syrup);
  box(S.pancakes, 0.45, 0.3, 0.45, 0xffe680, 0, 1.08, 0, { r: 0.06 });
  const glass = new THREE.Mesh(geo('glass', () => new THREE.CylinderGeometry(0.35, 0.3, 1.1, 18)), mat(0xffa83a, { roughness: 0.2 })); glass.position.set(1.9, 4.8, 13.2); scene.add(glass);
  for (const n of ['mom', 'copy']) { const c = new Character(n === 'copy' ? LOOKS.girl : LOOKS[n]); c.root.visible = false; scene.add(c.root); S.chars[n] = c; }
  return S;
}

export function makeVoid() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.background = new THREE.Color(0x02040c);
  scene.fog = new THREE.FogExp2(0x061033, 0.035);
  scene.add(new THREE.HemisphereLight(0x3a5bb8, 0x02040c, 0.6));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), mat(0x0a1130, { roughness: 0.25, metalness: 0.4 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  // the door seen from behind: plain grey slab in a frame, cold light leaking from its edges
  const d = new THREE.Group(); scene.add(d); S.door = d;
  box(d, 4.4, 7.1, 0.6, 0x6d727a, 0, 3.55, 0, { r: 0.06 });
  box(d, 3.6, 6.45, 0.4, 0x7b8088, 0, 3.24, 0.3, { r: 0.05, matOpts: { roughness: 0.95 } });
  const gm = new THREE.MeshStandardMaterial({ color: 0, emissive: new THREE.Color(0xbff6ff), emissiveIntensity: 1.4 });
  S.leakMat = gm;
  for (const [w, h, x, y] of [[3.9, 0.12, 0, 6.52], [0.12, 6.5, -1.86, 3.25], [0.12, 6.5, 1.86, 3.25]]) {
    const m = new THREE.Mesh(rbox(w, h, 0.12, 0.02), gm); m.position.set(x, y, 0.52); d.add(m);
  }
  const key = new THREE.SpotLight(0x8fb4ff, 220, 80, 0.5, 0.7, 1.3); key.position.set(-8, 22, 18); key.target.position.set(0, 2, 0);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); scene.add(key); scene.add(key.target);
  const rim = new THREE.PointLight(0xbff6ff, 22, 14, 1.6); rim.position.set(0, 3.5, 1.2); scene.add(rim);
  S.faceFill = new THREE.PointLight(0x9fb8ff, 0, 20, 1.5); S.faceFill.position.set(2.5, 5.5, 7.5); scene.add(S.faceFill);
  // other grey doors far away in the fog
  const r = rng(77);
  for (let i = 0; i < 14; i++) {
    const g = new THREE.Group(); const ang = r() * Math.PI * 2, dist = 20 + r() * 45;
    g.position.set(Math.cos(ang) * dist, 0, Math.sin(ang) * dist - 12); g.rotation.y = r() * 6.28; scene.add(g);
    box(g, 4.4, 7.1, 0.6, 0x6d727a, 0, 3.55, 0, { r: 0.06 });
  }
  S.dust = particles(scene, { count: 220, box: [40, 14, 40], center: [0, 6, 0], color: 0x9fc8ff, size: 0.28, seed: 13, opacity: 0.7 });
  const c = new Character(LOOKS.girl); c.root.visible = false; scene.add(c.root); S.chars.girl = c;
  return S;
}
