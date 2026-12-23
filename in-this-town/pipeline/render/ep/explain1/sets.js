// Sets for "Explained #1: Why you should never lick a frozen pole".
// One set: a snowy park (the metal lamp post, a wooden bench, cottages and snowy pines, falling snow) with two kids,
// and far away the "zoom inside" diorama: a slab of tongue, a film of spit and a metal block, with heat that flows
// out of the tongue into the metal, ice crystals that grow in the spit, warm water that melts them, and a wood block.
import * as THREE from 'three';
import { box, mat, geo, canvasTex, rng, clamp, lerp, glowSprite, rbox } from '/src/lib.js';
import { Character } from '/src/char.js';
import * as K from '/src/kit.js';

export const POLE = [0, 0];        // the metal lamp post
export const POLE_R = 0.36;
export const BENCH = [17, -7];     // the wooden bench (faces +z)
export const LAB = [0, -2600];     // the diorama, far beyond the ground and the mountains

const KID = { roblox: true, skin: 0xf3c9a2, hair: 0x6b3a1e, hairStyle: 'messy', shirt: 0xe0453a, jacket: 0x2f8fd6, pants: 0x2a2f3a, jeans: true,
  sneakers: 0xffffff, sole: 0x2a2a2a, hat: 'beanie', hatColor: 0xe0453a, scale: 0.86 };
const FRIEND = { roblox: true, skin: 0x9c6a45, hair: 0x1f1a18, hairStyle: 'short', shirt: 0xffd34d, jacket: 0x3ecf8e, pants: 0x34405e,
  sneakers: 0xff6f91, sole: 0xffffff, hat: 'beanie', hatColor: 0xffd34d, scale: 0.84 };

const snowTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#f4f8ff'; g.fillRect(0, 0, w, h);
  const r = rng(5);
  for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.5 ? 'rgba(170,190,225,0.18)' : 'rgba(255,255,255,0.7)'; g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); }
}, { repeat: [60, 60] });
const frostTex = () => canvasTex(128, 512, (g, w, h) => {
  g.fillStyle = '#8a95a4'; g.fillRect(0, 0, w, h);
  const r = rng(9);
  for (let i = 0; i < 260; i++) {   // white frost, thicker toward the bottom
    const y = r() * h, a = 0.15 + 0.55 * (y / h) * r();
    g.strokeStyle = `rgba(235,245,255,${a})`; g.lineWidth = 1 + r() * 2;
    g.beginPath(); const x = r() * w; g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 14, y + 4 + r() * 10); g.stroke();
  }
});
const brushedTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#9aa4b0'; g.fillRect(0, 0, w, h);
  const r = rng(3);
  for (let i = 0; i < 300; i++) { g.strokeStyle = `rgba(${r() < 0.5 ? '255,255,255' : '40,48,60'},${0.025 + r() * 0.045})`; g.lineWidth = 1; const y = r() * h; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + (r() - 0.5) * 3); g.stroke(); }
});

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
function snowman(p, x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  const sm = mat(0xf6f9ff, { roughness: 0.8 });
  [[1.7, 1.5], [1.25, 3.9], [0.9, 5.7]].forEach(([r, y]) => { const b = new THREE.Mesh(geo('smb' + r, () => new THREE.SphereGeometry(r, 24, 18)), sm); b.position.y = y; b.castShadow = true; g.add(b); });
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.8, 10), mat(0xf28c28)); nose.rotation.x = Math.PI / 2; nose.position.set(0, 5.7, 1.2); g.add(nose);
  for (const sx of [-0.32, 0.32]) box(g, 0.14, 0.14, 0.1, 0x1a1a1e, sx, 5.95, 0.85, { r: 0.04 });
  box(g, 1.2, 0.12, 1.2, 0x1a1a1e, 0, 6.5, 0, { r: 0.03 }); box(g, 0.8, 0.8, 0.8, 0x1a1a1e, 0, 6.95, 0, { r: 0.04 });
  const sc = box(g, 1.9, 0.35, 1.9, 0xe0453a, 0, 4.9, 0, { r: 0.12 }); void sc;
  return g;
}

export function makePark() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { top: 0x6f9fd8, bottom: 0xe6eefa, fog: 0xdde7f4, near: 120, far: 900, sun: 2.3, hemi: 1.35, shadow: 50 }));
  S.sun.color.setHex(0xfff4e6); S.hemi.color.setHex(0xe8f0ff); S.hemi.groundColor.setHex(0xb8c4d8);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ map: snowTex(), roughness: 0.92 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  K.mountains(scene, { r0: 700, r1: 950, n: 26 });

  // a cleared path along x with a little snow at its edges
  const path = new THREE.Mesh(new THREE.PlaneGeometry(220, 7), mat(0xb9c2cf, { roughness: 0.75 })); path.rotation.x = -Math.PI / 2; path.position.set(0, 0.02, 4.2); path.receiveShadow = true; scene.add(path);
  const r = rng(17);
  for (let i = 0; i < 90; i++) { const m = new THREE.Mesh(geo('mound', () => new THREE.SphereGeometry(1, 14, 10)), mat(0xf6f9ff, { roughness: 0.9 })); const sx = 1 + r() * 2.2; m.scale.set(sx, 0.35 + r() * 0.3, 1 + r() * 1.5); m.position.set(-110 + i * 2.45, 0, i % 2 ? 0.4 : 8.0); m.receiveShadow = true; scene.add(m); }

  // THE POLE: a dark metal lamp post, frosted, with a lamp on top
  const pg = new THREE.Group(); pg.position.set(POLE[0], 0, POLE[1]); scene.add(pg);
  const pm = new THREE.MeshStandardMaterial({ color: 0xdfe6ef, map: frostTex(), metalness: 0.35, roughness: 0.38 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(POLE_R, POLE_R * 1.15, 13, 24), pm); pole.position.y = 6.5; pole.castShadow = true; pg.add(pole);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.85, 1.2, 20), mat(0x2a3038, { metalness: 0.6, roughness: 0.4 })); base.position.y = 0.6; pg.add(base);
  for (const y of [1.4, 12.6]) { const rg = new THREE.Mesh(new THREE.CylinderGeometry(POLE_R * 1.5, POLE_R * 1.5, 0.3, 20), mat(0x2a3038, { metalness: 0.6, roughness: 0.4 })); rg.position.y = y; pg.add(rg); }
  const lampMat = new THREE.MeshStandardMaterial({ color: 0xfff3d6, emissive: new THREE.Color(0xffd27a), emissiveIntensity: 0.4, roughness: 0.3 });
  box(pg, 1.5, 1.7, 1.5, 0, 0, 14.0, 0, { r: 0.05, material: lampMat }); box(pg, 2.0, 0.35, 2.0, 0x2a3038, 0, 15.05, 0, { r: 0.05 }); box(pg, 1.8, 0.4, 1.8, 0xf6f9ff, 0, 15.4, 0, { r: 0.12 });
  // icicles on the lamp
  for (let k = 0; k < 7; k++) { const ic = new THREE.Mesh(geo('ic', () => new THREE.ConeGeometry(0.09, 0.8, 6)), mat(0xdff2ff, { roughness: 0.1, transparent: true, opacity: 0.85 })); ic.rotation.x = Math.PI; ic.position.set(-0.85 + k * 0.28, 12.6, 0.9); pg.add(ic); }
  S.pole = pole;

  // the wooden bench, with snow on it
  { const b = K.bench(scene, BENCH[0], BENCH[1], 0, 0x9a6a43); box(b, 5.8, 0.4, 1.6, 0xf6f9ff, 0, 2.0, 0.05, { r: 0.15 }); box(b, 5.8, 0.3, 0.4, 0xf6f9ff, 0, 3.45, -0.8, { r: 0.12 }); }
  snowman(scene, -16, -9, 0.35);

  // cottages behind the park and pines all around
  const cot = [[-60, -46, 0xf3dcae, 0x2f5d8a], [-30, -50, 0xbfe0f0, 0xd94a3d], [2, -48, 0xf6c8d8, 0x2f8f5a], [34, -50, 0xfff1b0, 0x2f5d8a], [64, -46, 0xd8c8f0, 0xd94a3d]];
  for (const [x, z, siding, door] of cot) K.cottage(scene, { x, z, siding, roof: 0xf4f8ff, door, seed: x, fence: false });
  const tr = rng(23);
  for (let i = 0; i < 70; i++) {
    const x = (tr() - 0.5) * 420, z = -30 - tr() * 160;
    if (z > -62 && Math.abs(x) < 80) continue;
    snowyPine(scene, x, z, 0.8 + tr() * 0.6);
  }
  for (const [x, z, s] of [[-34, -14, 1.1], [38, -16, 1.0], [-52, 18, 1.2], [56, 20, 1.1], [-26, 30, 0.9], [30, 34, 1.0]]) snowyPine(scene, x, z, s);
  // a few lamp posts along the path in the distance
  for (const x of [-48, 48, -96, 96]) K.lampPost(scene, x, 0.6);

  // falling snow: instanced flakes in a box that follows the camera's target
  const NF = 900, flakes = new THREE.InstancedMesh(geo('flake', () => new THREE.SphereGeometry(0.07, 6, 4)), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }), NF);
  flakes.frustumCulled = false; scene.add(flakes);
  const fr = rng(31), fb = Array.from({ length: NF }, () => [fr(), fr(), fr(), fr()]);
  const M4 = new THREE.Matrix4();
  S.snowfall = (c, T, size = [40, 22, 40], on = true) => {
    flakes.visible = on; if (!on) return;
    fb.forEach(([a, b, d, ph], i) => {
      const y = ((b - T * (0.06 + ph * 0.05)) % 1 + 1) % 1;
      M4.makeTranslation(c[0] + (a - 0.5) * size[0] + Math.sin(T * 0.8 + ph * 9) * 0.6, c[1] + (y - 0.15) * size[1], c[2] + (d - 0.5) * size[2]);
      flakes.setMatrixAt(i, M4);
    });
    flakes.instanceMatrix.needsUpdate = true;
  };

  // ---------- the kids ----------
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.kid = mk('kid', KID); S.friend = mk('friend', FRIEND);
  for (const [c, col] of [[S.kid, 0xffd34d], [S.friend, 0xe0453a]]) {   // scarves
    box(c.torso, 2.25, 0.42, 1.25, col, 0, 2.02, 0, { r: 0.14 });
    const tail = box(c.torso, 0.42, 1.2, 0.16, col, 0.5, 1.4, 0.62, { r: 0.06 }); tail.rotation.z = 0.12;
  }
  // the kid's tongue: a pink rounded bar out of his mouth (scale.z = how far it reaches)
  S.tongue = new THREE.Mesh(geo('tongue', () => { const g = rbox(0.42, 0.14, 1, 0.06); g.translate(0, 0, 0.5); return g; }), mat(0xf06a7e, { roughness: 0.3 }));
  S.tongue.position.set(0, 0.34, 0.6); S.tongue.visible = false; S.kid.head.add(S.tongue);
  // frost ring where the tongue meets the pole
  S.frostRing = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.09, 8, 20), mat(0xe8f6ff, { roughness: 0.2, emissive: new THREE.Color(0x9fd8ff), emissiveIntensity: 0.25 }));
  S.frostRing.rotation.y = Math.PI / 2; S.frostRing.visible = false; scene.add(S.frostRing);
  // the friend's mug of warm water, the stream and steam
  S.mug = new THREE.Group();
  { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 0.9, 18), mat(0xe0453a, { roughness: 0.4 })); S.mug.add(m);
    const hd = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.07, 8, 14), mat(0xe0453a)); hd.position.x = 0.48; S.mug.add(hd); }
  S.friend.shR.add(S.mug); S.mug.position.set(0, -2.25, 0.45); S.mug.visible = false;
  S.stream = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 1, 10), new THREE.MeshStandardMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.7, roughness: 0.05 }));
  S.stream.visible = false; scene.add(S.stream);
  const puffMat = new THREE.SpriteMaterial({ map: K.puffTex ? K.puffTex() : glowSprite(), color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
  S.steam = Array.from({ length: 6 }, () => { const s = new THREE.Sprite(puffMat.clone()); s.visible = false; scene.add(s); return s; });
  S.steamAt = (p, T, on = true) => S.steam.forEach((s, i) => {
    s.visible = on; if (!on) return;
    const f = (T * 0.7 + i / 6) % 1; s.position.set(p[0] + Math.sin(i * 2.1 + T) * 0.2, p[1] + f * 1.1, p[2] - 0.3); s.scale.setScalar(0.25 + f * 0.55); s.material.opacity = 0.3 * (1 - f);
  });
  // breath puffs (cold air) from a mouth
  S.breath = Array.from({ length: 4 }, () => { const s = new THREE.Sprite(puffMat.clone()); s.visible = false; scene.add(s); return s; });
  S.breathAt = (p, dir, T, on = true) => S.breath.forEach((s, i) => {
    s.visible = on; if (!on) return;
    const f = (T * 0.55 + i / 4) % 1; s.position.set(p[0] + dir[0] * f * 1.2, p[1] + f * 0.25, p[2] + dir[2] * f * 1.2); s.scale.setScalar(0.25 + f * 0.6); s.material.opacity = 0.4 * Math.sin(Math.PI * f);
  });
  S.burst = K.sparkle(scene, 0xdff4ff); S.burst2 = K.sparkle(scene, 0xffffff);

  makeLab(scene, S);

  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  S.light = (x, z, k = 1) => S.sunAt(x, z, k);
  S.reset = () => {
    for (const c of Object.values(S.chars)) c.root.visible = false;
    S.tongue.visible = false; S.tongue.scale.set(1, 1, 1); S.frostRing.visible = false; S.mug.visible = false; S.stream.visible = false;
    S.steamAt(null, 0, false); S.breathAt(null, null, 0, false); S.burst([0, 0, 0], 1, 0); S.burst2([0, 0, 0], 1, 0);
    S.snowfall(null, 0, null, false); S.lab.reset();
  };
  S.reset();
  return S;
}

// ---------- the diorama: a slice of tongue, the spit on it, and what touches it ----------
function makeLab(scene, S) {
  const g = new THREE.Group(); g.position.set(LAB[0], 0, LAB[1]); scene.add(g);
  // backdrop: a deep blue room, softly lit
  const bg = new THREE.Mesh(new THREE.SphereGeometry(110, 32, 16), new THREE.MeshBasicMaterial({ color: 0x14213d, side: THREE.BackSide, fog: false }));
  bg.position.y = 10; g.add(bg);
  const key = new THREE.PointLight(0xfff0e0, 260, 160, 1.6); key.position.set(-22, 34, 40); g.add(key);
  const rim = new THREE.PointLight(0x7fb8ff, 220, 160, 1.6); rim.position.set(30, 22, -30); g.add(rim);
  const fill = new THREE.PointLight(0xffffff, 80, 120, 1.6); fill.position.set(10, 6, 50); g.add(fill);
  // the tongue: a thick pink slab with bumps on top (its top is y = 0)
  const T0 = new THREE.Mesh(rbox(14, 10, 10, 1.4, 3), mat(0xe8707e, { roughness: 0.42 })); T0.position.y = -5; g.add(T0);
  const r = rng(12), NB = 110;
  const bumps = new THREE.InstancedMesh(geo('pap', () => new THREE.SphereGeometry(0.55, 10, 8)), mat(0xf28c9a, { roughness: 0.35 }), NB);
  const M4 = new THREE.Matrix4();
  for (let i = 0; i < NB; i++) { M4.compose(new THREE.Vector3((r() - 0.5) * 12.6, 0.05, (r() - 0.5) * 8.6), new THREE.Quaternion(), new THREE.Vector3(1, 0.55 + r() * 0.4, 1)); bumps.setMatrixAt(i, M4); }
  g.add(bumps);
  // the spit: a glossy, see-through film over the bumps (y 0 .. 0.9)
  const SP = 2.2;   // the spit layer, magnified (y 0 .. SP)
  const spitMat = new THREE.MeshStandardMaterial({ color: 0x8fd6ff, transparent: true, opacity: 0.55, roughness: 0.04, metalness: 0.1, depthWrite: false });
  const spit = new THREE.Mesh(rbox(13.6, SP, 9.6, 0.5), spitMat); spit.position.y = SP / 2; spit.renderOrder = 2; g.add(spit);
  // the metal block above (its bottom face at y = drop), and the wood block (swapped in for the last fact)
  const metal = new THREE.Mesh(rbox(14, 9, 10, 0.6), new THREE.MeshStandardMaterial({ color: 0xa8b4c4, map: brushedTex(), metalness: 0.45, roughness: 0.42 }));
  g.add(metal);
  const wood = new THREE.Mesh(rbox(14, 9, 10, 0.6), new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xc8925a, roughness: 0.8 }));
  g.add(wood);
  // heat: glowing orange dots that travel from the tongue up into the block
  const NH = 120, heat = new THREE.InstancedMesh(geo('heat', () => new THREE.SphereGeometry(0.24, 10, 8)), new THREE.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: 0.95, depthTest: false, depthWrite: false }), NH);
  heat.frustumCulled = false; heat.renderOrder = 10; g.add(heat);
  const hb = Array.from({ length: NH }, () => [r(), r(), r(), r()]);
  const glowMat = new THREE.SpriteMaterial({ map: glowSprite(), color: 0xff9a4a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const glow = new THREE.Sprite(glowMat); glow.scale.set(18, 6, 1); glow.position.y = -1; g.add(glow);
  // ice: hexagonal crystals that grow in the spit and reach up into the block
  const NI = 110, ice = new THREE.InstancedMesh(geo('hex', () => new THREE.CylinderGeometry(0.5, 0.5, 1, 6)), new THREE.MeshStandardMaterial({ color: 0xe6f6ff, roughness: 0.12, metalness: 0.05, emissive: new THREE.Color(0x6fb8ff), emissiveIntensity: 0.15, transparent: true, opacity: 0.92 }), NI);
  ice.frustumCulled = false; g.add(ice);
  const ib = Array.from({ length: NI }, () => [(r() - 0.5) * 12.6, (r() - 0.5) * 8.6, r(), r(), r() * Math.PI]);
  // warm water: blue-gold drops that sweep across
  const NW = 80, water = new THREE.InstancedMesh(geo('wdrop', () => new THREE.SphereGeometry(0.4, 10, 8)), new THREE.MeshStandardMaterial({ color: 0x8fd0ff, emissive: new THREE.Color(0xffb060), emissiveIntensity: 0.35, transparent: true, opacity: 0.8, roughness: 0.05 }), NW);
  water.frustumCulled = false; g.add(water);
  const wb = Array.from({ length: NW }, () => [r(), r(), r()]);

  const lab = { g, metal, wood, spit, spitMat };
  // state: drop = how far the block's bottom sits above the spit (0 = touching); block = 'metal' | 'wood';
  // flow = heat leaving the tongue (0..1) and speed (how fast it goes); freeze = ice growth (0..1, then glues);
  // melt = warm water washing through (0..1, shrinks the ice); T = time
  lab.set = (T, { drop = 0, block = 'metal', flow = 0, speed = 1, freeze = 0, melt = 0, spitShine = 0 } = {}) => {
    g.visible = true;
    metal.visible = block === 'metal'; wood.visible = block === 'wood';
    const blk = block === 'metal' ? metal : wood; blk.position.y = SP + drop + 4.5;
    // heat dots: rise from inside the tongue (y -4) to the block (y 2 .. 7), fanning out; few and slow for wood
    const n = Math.round(NH * clamp(flow));
    hb.forEach(([a, b, c, ph], i) => {
      if (i >= n) { M4.makeScale(0, 0, 0); heat.setMatrixAt(i, M4); return; }
      const f = ((ph + T * 0.45 * speed) % 1);
      const x = (a - 0.5) * 12, z = (b - 0.5) * 8;
      const y = lerp(-3.5, SP + drop + 1 + c * 5.5, f);
      const s = 0.6 + 0.6 * Math.sin(Math.PI * f);
      M4.compose(new THREE.Vector3(x + Math.sin(f * 6 + ph * 9) * 0.6, y, z), new THREE.Quaternion(), new THREE.Vector3(s, s, s)); heat.setMatrixAt(i, M4);
    });
    heat.instanceMatrix.needsUpdate = true; heat.visible = n > 0;
    glowMat.opacity = 0;
    // the spit cools: clear blue -> frosty white as it freezes, and back as it melts
    const fz = clamp(freeze) * (1 - clamp(melt));
    spitMat.color.setHex(0x8fd6ff).lerp(new THREE.Color(0xeaf8ff), fz); spitMat.opacity = 0.55 + 0.3 * fz; spitMat.emissive = spitMat.emissive || new THREE.Color(); spitMat.emissiveIntensity = 0;
    spitMat.roughness = 0.04 + 0.3 * fz;
    // crystals
    ib.forEach(([x, z, s0, h0, rot], i) => {
      const born = h0 * 0.6, k = clamp((freeze - born) / 0.4) * (1 - clamp(melt * 1.4 - s0 * 0.4));
      const hgt = k * SP * (0.55 + 0.45 * h0);
      const w = (0.45 + s0 * 0.7) * k;
      M4.compose(new THREE.Vector3(x, hgt / 2, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rot, 0)), new THREE.Vector3(w, k > 0 ? hgt : 0, w)); ice.setMatrixAt(i, M4);
    });
    ice.instanceMatrix.needsUpdate = true; ice.visible = freeze > 0;
    // warm water
    const nw = melt > 0 && melt < 1.05 ? NW : 0;
    wb.forEach(([a, b, c], i) => {
      if (i >= nw) { M4.makeScale(0, 0, 0); water.setMatrixAt(i, M4); return; }
      const f = (c + T * 0.8) % 1, x = lerp(-8, 8, f), z = (a - 0.5) * 8, y = 0.3 + b * (SP - 0.6) + Math.sin(f * 12 + a * 9) * 0.2;
      M4.makeTranslation(x, y, z); water.setMatrixAt(i, M4);
    });
    water.instanceMatrix.needsUpdate = true; water.visible = nw > 0;
    spit.visible = true;
    void spitShine;
  };
  lab.reset = () => { g.visible = false; };
  S.lab = lab;
}
