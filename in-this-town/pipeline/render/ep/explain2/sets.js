// Sets for "Explained #2: Why ice cream gives you brain freeze".
// One set: a sunny summer park (an ice-cream truck, a picnic bench, leafy trees, cottages, flower beds) with the boy, his
// little sister and their mom, and far away the "zoom inside" diorama: the roof of the mouth seen from below, with its
// blood vessels (they squeeze shut, then swell open), the blood flowing in them, a cold scoop that touches it, the
// big nerve that lights up and runs away toward the face, and the warm tongue that presses up to fix it.
import * as THREE from 'three';
import { box, mat, geo, canvasTex, rng, clamp, lerp, glowSprite, rbox } from '/src/lib.js';
import { Character } from '/src/char.js';
import * as K from '/src/kit.js';

export const TRUCK = [-10, -7];    // the ice-cream truck (its service window faces +z)
export const BENCH = [13, -4];     // the picnic bench where Mom sits (faces +z)
export const LAB = [0, -2600];     // the diorama, far beyond the ground and the mountains

const KID = { roblox: true, skin: 0xf3c9a2, hair: 0x6b3a1e, hairStyle: 'messy', shirt: 0x2f8fd6, tee: true, pants: 0x3a4660, jeans: true,
  sneakers: 0xffffff, sole: 0x2a2a2a, hat: 'cap', hatColor: 0xe0453a, scale: 0.86 };
const SIS = { roblox: true, skin: 0xf3c9a2, hair: 0x6b3a1e, hairStyle: 'pigtails', shirt: 0xff6f91, tee: true, pants: 0xffd34d,
  sneakers: 0xb68cf0, sole: 0xffffff, scale: 0.74 };
const MOM = { roblox: true, skin: 0xf3c9a2, hair: 0x4a2a14, hairStyle: 'ponytail', shirt: 0x3ecf8e, pants: 0x2f3a5a, jeans: true,
  sneakers: 0xffffff, sole: 0x2a2a2a, glasses: 0x2a2a2a, scale: 1.0 };

const grassTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#6cc04a'; g.fillRect(0, 0, w, h);
  const r = rng(5);
  for (let i = 0; i < 1400; i++) { g.fillStyle = r() < 0.5 ? 'rgba(40,110,30,0.22)' : 'rgba(170,230,110,0.25)'; g.fillRect(r() * w, r() * h, 1 + r() * 2, 2 + r() * 4); }
}, { repeat: [80, 80] });
const waffleTex = () => canvasTex(128, 128, (g, w, h) => {
  g.fillStyle = '#d99a4e'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#a8692c'; g.lineWidth = 6;
  for (let i = -w; i < w * 2; i += 22) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); g.beginPath(); g.moveTo(i, h); g.lineTo(i + h, 0); g.stroke(); }
}, { repeat: [2, 2] });
const billTex = (v) => canvasTex(256, 128, (g, w, h) => {
  g.fillStyle = '#9fd08a'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#2f6b3a'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16);
  g.fillStyle = '#cfe8bf'; g.beginPath(); g.ellipse(w / 2, h / 2, 34, 40, 0, 0, 7); g.fill();
  g.fillStyle = '#2f6b3a'; g.font = '900 64px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(v, w / 2, h / 2 + 4);
  g.font = '900 34px Montserrat'; g.fillText(v, 34, 32); g.fillText(v, w - 34, h - 30);
});
const fleshTex = (base, seed = 3) => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  const r = rng(seed);
  for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,200,210' : '160,40,70'},${0.05 + r() * 0.08})`; g.beginPath(); g.arc(r() * w, r() * h, 2 + r() * 10, 0, 7); g.fill(); }
});

function iceCreamTruck(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const W = 15, H = 7.5, Dp = 7;
  box(g, W, H, Dp, 0xfdf7f2, 0, 1.4 + H / 2, 0, { r: 0.5 });
  box(g, W + 0.05, 1.0, Dp + 0.05, 0xff6f91, 0, 2.2, 0, { r: 0.3 });                     // the pink stripe
  box(g, 4.2, 4.2, Dp + 0.02, 0xfdf7f2, W / 2 + 1.6, 1.4 + 2.1, 0, { r: 0.6 });          // the cab
  box(g, 2.6, 1.8, Dp + 0.06, 0x8fd0ff, W / 2 + 2.2, 4.4, 0, { r: 0.2 });                // windscreen
  // the service window on the +z side with a counter and a striped awning
  box(g, 7.5, 3.6, 0.2, 0x2b2b38, -1.0, 5.6, Dp / 2 + 0.02, { r: 0.1 });
  box(g, 8.2, 0.35, 1.2, 0xffffff, -1.0, 3.7, Dp / 2 + 0.5, { r: 0.1 });
  for (let i = 0; i < 6; i++) box(g, 1.45, 0.25, 2.2, i % 2 ? 0xffffff : 0xff6f91, -4.65 + i * 1.46, 7.9, Dp / 2 + 1.0, { r: 0.05 }).rotation.x = 0.35;
  // the tubs of ice cream in the window
  [0xff9ab0, 0xfff3d6, 0x8a5a3a, 0x9fe0b0].forEach((c, i) => { const s = new THREE.Mesh(geo('tub', () => new THREE.SphereGeometry(0.5, 14, 10)), mat(c, { roughness: 0.5 })); s.position.set(-3.6 + i * 1.7, 4.1, Dp / 2 + 0.4); s.scale.y = 0.7; g.add(s); });
  K.signBoard(g, ['SCOOPS'], -1.0, 1.4 + H + 1.0, 0, 9, 2.0, { bg: '#ff6f91', fg: '#ffffff', size: 120 });
  // a giant cone on the roof
  const cone = new THREE.Mesh(new THREE.ConeGeometry(1.0, 3.2, 18), new THREE.MeshStandardMaterial({ map: waffleTex(), roughness: 0.7 })); cone.rotation.x = Math.PI; cone.position.set(4.6, 1.4 + H + 1.7, 0); g.add(cone);
  const top = new THREE.Mesh(new THREE.SphereGeometry(1.15, 18, 14), mat(0xff9ab0, { roughness: 0.45 })); top.position.set(4.6, 1.4 + H + 3.6, 0); g.add(top);
  for (const [wx, wz] of [[-W / 2 + 2.4, Dp / 2], [-W / 2 + 2.4, -Dp / 2], [W / 2 + 1.4, Dp / 2], [W / 2 + 1.4, -Dp / 2]]) {
    const wh = new THREE.Mesh(geo('twheel', () => new THREE.CylinderGeometry(1.25, 1.25, 0.9, 20)), mat(0x22222a, { roughness: 0.7 })); wh.rotation.x = Math.PI / 2; wh.position.set(wx, 1.25, wz); g.add(wh);
    const hub = new THREE.Mesh(geo('thub', () => new THREE.CylinderGeometry(0.5, 0.5, 0.95, 14)), mat(0xd8dde4, { metalness: 0.5, roughness: 0.3 })); hub.rotation.x = Math.PI / 2; hub.position.set(wx, 1.25, wz); g.add(hub);
  }
  return g;
}

function picnicBench(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const wd = 0xb57a48;
  box(g, 8, 0.4, 3.2, wd, 0, 3.4, -1.8, { r: 0.08 });         // the table top (behind the seat)
  for (const sx of [-3.2, 3.2]) box(g, 0.4, 3.4, 0.4, wd, sx, 1.7, -1.8, { r: 0.05 });
  box(g, 8, 0.35, 1.3, wd, 0, 2.0, 0.6, { r: 0.08 });         // the seat (faces +z)
  for (const sx of [-3.2, 3.2]) box(g, 0.35, 2.0, 0.35, wd, sx, 1.0, 0.6, { r: 0.05 });
  // a cooler and a basket on the table
  box(g, 1.8, 1.2, 1.2, 0x2f8fd6, -2, 4.2, -1.9, { r: 0.12 }); box(g, 1.85, 0.3, 1.25, 0xffffff, -2, 4.85, -1.9, { r: 0.1 });
  box(g, 1.6, 1.0, 1.1, 0xc8925a, 2.2, 4.1, -1.9, { r: 0.1 });
  return g;
}

export function makePark() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { top: 0x3f8fe0, bottom: 0xcfe8ff, fog: 0xd6ebfb, near: 160, far: 1000, sun: 2.8, hemi: 1.3, shadow: 50 }));
  S.sun.color.setHex(0xfff2dc);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ map: grassTex(), roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  K.mountains(scene, { r0: 700, r1: 950, n: 26 });
  const path = new THREE.Mesh(new THREE.PlaneGeometry(240, 7), mat(0xe8d6a8, { roughness: 0.9 })); path.rotation.x = -Math.PI / 2; path.position.set(0, 0.02, 3.6); path.receiveShadow = true; scene.add(path);

  iceCreamTruck(scene, TRUCK[0], TRUCK[1]);
  picnicBench(scene, BENCH[0], BENCH[1]);
  K.flowerBed(scene, 26, -6, 10, 3); K.flowerBed(scene, -32, -4, 8, 3);
  for (const [x, z, s, k] of [[-28, -16, 1.1, 'round'], [30, -18, 1.2, 'round'], [-46, 14, 1.0, 'round'], [46, 16, 1.1, 'round'], [22, 22, 0.9, 'round'], [-22, 26, 1.0, 'round'], [4, -26, 1.2, 'round']]) K.leafyTree(scene, x, z, s, x | 0, k);
  for (const [x, z] of [[-14, -18], [18, -14], [36, 6], [-38, 6]]) K.bush(scene, x, z, 1.1, 0x4fae45, [0xff5c8a, 0xffffff]);
  const cot = [[-64, -48, 0xf3dcae, 0x2f5d8a], [-32, -52, 0xbfe0f0, 0xd94a3d], [0, -54, 0xf6c8d8, 0x2f8f5a], [32, -52, 0xfff1b0, 0x2f5d8a], [64, -48, 0xd8c8f0, 0xd94a3d]];
  for (const [x, z, siding, door] of cot) K.cottage(scene, { x, z, siding, door, seed: x, fence: true });
  for (const x of [-48, 48, -96, 96]) K.lampPost(scene, x, 0.6);
  K.bunting(scene, [TRUCK[0] - 7, 9.6, TRUCK[1] + 3.6], [TRUCK[0] - 22, 7, TRUCK[1] + 1]);

  // ---------- the family ----------
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.kid = mk('kid', KID); S.sis = mk('sis', SIS); S.mom = mk('mom', MOM);
  box(S.sis.head, 0.5, 0.36, 0.3, 0xffd34d, 0.62, 1.2, 0, { r: 0.1 });   // a hair bow

  // the giant ice cream: a waffle cone with three scoops and a cherry (S.eat(k): 0 = full, 1 = all gone)
  S.cone = new THREE.Group(); scene.add(S.cone);
  { const c = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.6, 16), new THREE.MeshStandardMaterial({ map: waffleTex(), roughness: 0.7 })); c.rotation.x = Math.PI; c.position.y = -0.8; c.castShadow = true; S.cone.add(c); S.coneShell = c; }
  S.scoops = [[0xff9ab0, 0.0], [0xfff3d6, 0.66], [0x8a5a3a, 1.26]].map(([col, y], i) => {
    const s = new THREE.Mesh(geo('scoop', () => new THREE.SphereGeometry(0.62, 18, 14)), mat(col, { roughness: 0.45 })); s.position.y = 0.2 + y; s.scale.set(1, 0.85, 1); s.castShadow = true; S.cone.add(s);
    for (let k = 0; k < 6; k++) { const d = new THREE.Mesh(geo('drip', () => new THREE.SphereGeometry(0.16, 8, 6)), mat(col, { roughness: 0.45 })); const a = k * 1.05 + i; d.position.set(Math.cos(a) * 0.55, -0.32, Math.sin(a) * 0.55); s.add(d); }
    return s;
  });
  S.cherry = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), mat(0xd9303d, { roughness: 0.25 })); S.cherry.position.y = 2.15; S.cone.add(S.cherry);
  S.eat = (k) => {
    S.scoops.forEach((s, i) => { const v = clamp(3 - i - k * 3.2); s.visible = v > 0.02; s.scale.set(v, v * 0.85, v); });
    S.cherry.visible = k < 0.6; S.cherry.position.y = 2.15 - clamp(k * 3.2 - 0) * 0.7;
    S.coneShell.scale.set(1, 1 - 0.75 * clamp((k - 0.88) / 0.12), 1); S.coneShell.position.y = -0.8 * S.coneShell.scale.y;
  };
  // the bills
  const bill = (v) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.55), new THREE.MeshStandardMaterial({ map: billTex(v), roughness: 0.7, side: THREE.DoubleSide })); m.visible = false; scene.add(m); return m; };
  S.bill1 = bill('$1'); S.bill5 = bill('$5');
  // brain freeze: an icy shell over his head, with frosty sparkles
  S.frost = new THREE.Mesh(rbox(1.46, 1.4, 1.4, 0.36, 3), new THREE.MeshStandardMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0, roughness: 0.1, metalness: 0.1, emissive: new THREE.Color(0x6fc8ff), emissiveIntensity: 0.25, depthWrite: false }));
  S.frost.position.set(0, 0.68, 0); S.frost.renderOrder = 3; S.kid.head.add(S.frost);
  // the pain glow on his forehead
  S.ouch = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xff3a3a, transparent: true, opacity: 0, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
  S.ouch.position.set(0, 1.0, 0.75); S.ouch.scale.set(1.3, 0.8, 1); S.ouch.renderOrder = 12; S.kid.head.add(S.ouch);
  // a mug of warm water, with steam
  S.mug = new THREE.Group();
  { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.3, 0.75, 18), mat(0xffd34d, { roughness: 0.4 })); S.mug.add(m);
    const hd = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.06, 8, 14), mat(0xffd34d)); hd.position.x = 0.4; S.mug.add(hd); }
  scene.add(S.mug); S.mug.visible = false;
  const puffMat = new THREE.SpriteMaterial({ map: K.puffTex ? K.puffTex() : glowSprite(), color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
  S.steam = Array.from({ length: 6 }, () => { const s = new THREE.Sprite(puffMat.clone()); s.visible = false; scene.add(s); return s; });
  S.steamAt = (p, T, on = true) => S.steam.forEach((s, i) => {
    s.visible = on; if (!on) return;
    const f = (T * 0.7 + i / 6) % 1; s.position.set(p[0] + Math.sin(i * 2.1 + T) * 0.15, p[1] + f * 1.0, p[2]); s.scale.setScalar(0.2 + f * 0.5); s.material.opacity = 0.35 * (1 - f);
  });
  S.burst = K.sparkle(scene, 0xdff4ff); S.burst2 = K.sparkle(scene, 0xfff1b0);

  makeLab(scene, S);

  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  S.hand = (c, right = true, along = 1.85) => { c.root.updateMatrixWorld(true); const v = new THREE.Vector3(0, -along, 0.12); (right ? c.shR : c.shL).localToWorld(v); return v; };
  S.reset = () => {
    for (const c of Object.values(S.chars)) c.root.visible = false;
    S.cone.visible = false; S.eat(0); S.bill1.visible = false; S.bill5.visible = false; S.mug.visible = false;
    S.frost.material.opacity = 0; S.ouch.material.opacity = 0;
    S.steamAt(null, 0, false); S.burst([0, 0, 0], 1, 0); S.burst2([0, 0, 0], 1, 0); S.lab.reset();
  };
  S.reset();
  return S;
}

// ---------- the diorama: the roof of the mouth, seen from below ----------
function makeLab(scene, S) {
  const g = new THREE.Group(); g.position.set(LAB[0], 0, LAB[1]); scene.add(g);
  const bg = new THREE.Mesh(new THREE.SphereGeometry(120, 32, 16), new THREE.MeshBasicMaterial({ color: 0x2a0a14, side: THREE.BackSide, fog: false }));
  bg.position.y = 10; g.add(bg);
  const key = new THREE.PointLight(0xfff0e8, 300, 160, 1.6); key.position.set(16, -2, 30); g.add(key);
  const rim = new THREE.PointLight(0xff8aa0, 160, 160, 1.6); rim.position.set(26, 20, -24); g.add(rim);
  const fill = new THREE.PointLight(0xffffff, 140, 120, 1.6); fill.position.set(-14, 0, 24); g.add(fill);
  // the palate: a thick pink slab overhead (its underside at y = PY), with ridges
  const PY = 7.5;
  const palMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: fleshTex('#e9798a', 4), roughness: 0.42 });
  const pal = new THREE.Mesh(rbox(20, 4, 13, 1.5, 3), palMat); pal.position.y = PY + 2; g.add(pal);
  for (let k = 0; k < 5; k++) { const rg = box(g, 2.2 + k * 0.4, 0.35, 11.5, 0xf08c9c, -7 + k * 3.4, PY - 0.08, 0, { r: 0.17 }); rg.material = palMat; }
  // blood vessels: red tubes along x just under the palate; their radius squeezes and swells
  const vesMat = new THREE.MeshStandardMaterial({ color: 0xc81e3a, roughness: 0.3, emissive: new THREE.Color(0x600010), emissiveIntensity: 0.3 });
  const VZ = [-4.4, -2.2, 0, 2.2, 4.4];
  const vessels = VZ.map((z, i) => { const v = new THREE.Mesh(geo('vessel', () => new THREE.CylinderGeometry(0.42, 0.42, 18, 16)), vesMat); v.rotation.z = Math.PI / 2; v.position.set(0, PY - 0.55, z); g.add(v); return v; });
  // little branches between them
  const r = rng(19);
  for (let k = 0; k < 10; k++) { const b = new THREE.Mesh(geo('vbranch', () => new THREE.CylinderGeometry(0.16, 0.16, 2.4, 8)), vesMat); b.rotation.x = Math.PI / 2; b.position.set(-8 + r() * 16, PY - 0.45, VZ[k % 4] + 1.1); g.add(b); }
  // blood cells flowing along the vessels (+x)
  const NC = 150, cells = new THREE.InstancedMesh(geo('cell', () => { const c = new THREE.CylinderGeometry(0.3, 0.3, 0.12, 12); c.rotateZ(Math.PI / 2); return c; }), new THREE.MeshStandardMaterial({ color: 0xff3a52, roughness: 0.35, emissive: new THREE.Color(0x801020), emissiveIntensity: 0.4 }), NC);
  cells.frustumCulled = false; g.add(cells);
  const cb = Array.from({ length: NC }, (_, i) => [i % VZ.length, r(), r()]);
  // the scoop of ice cream that comes up and touches, and its cold
  const scoop = new THREE.Mesh(new THREE.SphereGeometry(3.6, 36, 24), mat(0xff9ab0, { roughness: 0.5 })); scoop.scale.y = 0.85; g.add(scoop);
  const NK = 120, cold = new THREE.InstancedMesh(geo('coldDot', () => new THREE.OctahedronGeometry(0.22)), new THREE.MeshBasicMaterial({ color: 0x9fe0ff, transparent: true, opacity: 0.95, depthTest: false, depthWrite: false }), NK);
  cold.frustumCulled = false; cold.renderOrder = 10; g.add(cold);
  const kb = Array.from({ length: NK }, () => [r(), r(), r(), r()]);
  const frostMat = new THREE.MeshStandardMaterial({ color: 0xe6f6ff, transparent: true, opacity: 0, roughness: 0.15, depthWrite: false, emissive: new THREE.Color(0x8fd0ff), emissiveIntensity: 0.25 });
  const frost = new THREE.Mesh(rbox(19, 0.3, 12.5, 0.14), frostMat); frost.position.y = PY - 0.95; frost.renderOrder = 4; g.add(frost);
  // the big nerve: from the middle of the palate up and away toward the face
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(2, PY + 0.4, 0), new THREE.Vector3(0, PY + 5, -1), new THREE.Vector3(-5, PY + 12, -4), new THREE.Vector3(-12, PY + 20, -9), new THREE.Vector3(-18, PY + 30, -14)]);
  const nerveMat = new THREE.MeshStandardMaterial({ color: 0xffe08a, roughness: 0.3, emissive: new THREE.Color(0xffc23a), emissiveIntensity: 0.1 });
  const nerve = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.55, 12), nerveMat); g.add(nerve);
  // where it leaves the palate, it shows through: a short stub under the slab
  const stub = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.2, 12), nerveMat); stub.position.set(2, PY - 0.3, 0); g.add(stub);
  const NP = 14, pulses = new THREE.InstancedMesh(geo('npulse', () => new THREE.SphereGeometry(0.7, 12, 10)), new THREE.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: 0.75, depthWrite: false }), NP);
  pulses.frustumCulled = false; g.add(pulses);
  // the tongue: a pink slab that rises to press flat against the palate, and its warmth
  const tongue = new THREE.Mesh(rbox(18, 4.5, 11, 2.0, 3), new THREE.MeshStandardMaterial({ color: 0xffffff, map: fleshTex('#f06a7e', 8), roughness: 0.35 })); g.add(tongue);
  const NW = 110, warm = new THREE.InstancedMesh(geo('warmDot', () => new THREE.SphereGeometry(0.24, 10, 8)), new THREE.MeshBasicMaterial({ color: 0xff8a2a, transparent: true, opacity: 0.95, depthTest: false, depthWrite: false }), NW);
  warm.frustumCulled = false; warm.renderOrder = 10; g.add(warm);
  const wb = Array.from({ length: NW }, () => [r(), r(), r(), r()]);
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), Sc = new THREE.Vector3();

  const lab = { g, PY, curve };
  // scoop: 0 = far below, 1 = touching; cold: cold dots rising (0..1); frost: icy film (0..1); vsize: vessel radius (1 = normal);
  // flow: blood speed (0 = stopped); nerve: the nerve glowing with pulses (0..1); tongue: 0 = below, 1 = pressed; warm: warmth (0..1)
  lab.set = (T, { scoop: sc = 0, cold: ck = 0, frost: fz = 0, vsize = 1, flow = 1, nerve: nv = 0, tongue: tg = 0, warm: wm = 0 } = {}) => {
    g.visible = true;
    scoop.visible = sc > 0.01; scoop.position.set(-1, lerp(-12, PY - 0.95 - 3.06, sc), 1);
    tongue.visible = tg > 0.01; tongue.position.set(0, lerp(-12, PY - 0.95 - 2.25, tg), 0);
    vessels.forEach((v, i) => { const s = vsize * (1 + 0.06 * Math.sin(T * 7 + i)); v.scale.set(s, 1, s); });
    vesMat.emissiveIntensity = 0.3 + 0.5 * clamp(vsize - 1);
    // blood cells: fewer and slower when the vessels squeeze; a rush when they swell
    const nc = Math.round(NC * clamp(0.15 + 0.85 * Math.min(vsize, 1.2) / 1.2));
    cb.forEach(([vi, a, b], i) => {
      if (i >= nc) { M4.makeScale(0, 0, 0); cells.setMatrixAt(i, M4); return; }
      const f = ((a + T * 0.16 * flow) % 1), x = lerp(-9, 9, f);
      const rr = 0.42 * vsize * 0.4;
      V.set(x, PY - 0.55 + Math.sin(b * 20 + T * 3) * rr, VZ[vi] + Math.cos(b * 20 + T * 3) * rr); Sc.setScalar(Math.min(1, vsize) * 0.9 + 0.1);
      M4.compose(V, Q, Sc); cells.setMatrixAt(i, M4);
    });
    cells.instanceMatrix.needsUpdate = true;
    // cold dots rising from the scoop into the palate
    const nk = Math.round(NK * clamp(ck));
    kb.forEach(([a, b, c, ph], i) => {
      if (i >= nk) { M4.makeScale(0, 0, 0); cold.setMatrixAt(i, M4); return; }
      const f = (ph + T * 0.5) % 1;
      V.set((a - 0.5) * 14, lerp(PY - 3.5, PY + 1.2, f), (b - 0.5) * 9); Sc.setScalar(0.6 + 0.7 * Math.sin(Math.PI * f));
      M4.compose(V, Q, Sc); cold.setMatrixAt(i, M4);
    });
    cold.instanceMatrix.needsUpdate = true; cold.visible = nk > 0;
    frostMat.opacity = 0.75 * clamp(fz); frost.visible = fz > 0.01;
    palMat.color.setHex(0xffffff).lerp(new THREE.Color(0xcfe8ff), 0.45 * clamp(fz));
    // warmth from the tongue
    const nw = Math.round(NW * clamp(wm));
    wb.forEach(([a, b, c, ph], i) => {
      if (i >= nw) { M4.makeScale(0, 0, 0); warm.setMatrixAt(i, M4); return; }
      const f = (ph + T * 0.45) % 1;
      V.set((a - 0.5) * 15, lerp(PY - 3.2, PY + 1.4, f), (b - 0.5) * 9); Sc.setScalar(0.6 + 0.7 * Math.sin(Math.PI * f));
      M4.compose(V, Q, Sc); warm.setMatrixAt(i, M4);
    });
    warm.instanceMatrix.needsUpdate = true; warm.visible = nw > 0;
    // the nerve
    nerveMat.emissiveIntensity = 0.1 + 0.8 * clamp(nv);
    const np = Math.round(NP * clamp(nv * 1.5));
    for (let i = 0; i < NP; i++) {
      if (i >= np) { M4.makeScale(0, 0, 0); pulses.setMatrixAt(i, M4); continue; }
      const f = (i / NP + T * 0.9) % 1; curve.getPointAt(f, V); Sc.setScalar(0.7 + 0.5 * Math.sin(Math.PI * f));
      M4.compose(V, Q, Sc); pulses.setMatrixAt(i, M4);
    }
    pulses.instanceMatrix.needsUpdate = true; pulses.visible = np > 0;
  };
  lab.reset = () => { g.visible = false; };
  S.lab = lab;
}
