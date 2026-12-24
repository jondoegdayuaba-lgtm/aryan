// Sets for "Explained #11: Why do you get goosebumps?".
// The family's house from #9 and #10 (imported from #9's sets: the kitchen, Max, his big sister Lily, their dad and Pepper
// the dog), plus:
//  - the snowy back yard (YARD): the back of the house with its door, snow, snowy pines, a fence, falling snow, and Ginger
//    the neighbour's cat (her fur can fluff up, with a glow of warm air trapped in it);
//  - far away, the "zoom in" diorama on a glowing grid (SKIN): a giant block of skin cut open at the front. Hairs grow out
//    of its top; at the cut you can see each front hair's pocket (the follicle) and its tiny muscle; a nerve runs along
//    the cut. When the muscles squeeze, the hairs stand up and the skin around each one bumps up.
//  - Max's goosebumps (little bumps on his bare arms) and his "much, much hairier" fur coat.
import * as THREE from 'three';
import { box, mat, canvasTex, rng, clamp, lerp, smooth, easeOut, glowSprite } from '/src/lib.js';
import * as K from '/src/kit.js';
import { Pet } from '/src/animals.js';
import { makeHome as makeHome9, TABLE, TTOP, SEATS, DADP, DOGP } from '../explain9/sets.js';
export { TABLE, TTOP, SEATS, DADP, DOGP };

export const SKIN = [1400, -2600];   // the giant skin block (its top at y TOPY, the cut face at z FRONT)
export const TOPY = 10, FRONT = 12;
export const HX = [-10, -5, 0, 5, 10];   // the hairs' columns
export const HZ = [FRONT, 5, -2, -9];        // and rows (the first row is at the cut)
export const YARD = [-900, 700];             // the back door of the house (the yard is in front of it, +z)
export const CATP = [-893, 709];             // where Ginger sits on the fence post... (see the fence below)

const GLOW = glowSprite();
const sprite = (parent, map, color = 0xffffff, additive = false, opacity = 0) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, opacity, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
  parent.add(s); return s;
};
const gradTex = (top, bottom) => canvasTex(16, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(1, bottom); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const gridTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#0d1d3a'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(90,200,255,0.35)'; g.lineWidth = 2;
  for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); }
}, { repeat: [14, 14] });
const bubbleTex = (text, bg = '#ffffff', fg = '#1a1a2a', px = 92, W = 320) => { const t = canvasTex(W, 220, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.fillStyle = bg; g.strokeStyle = '#1a1a2a'; g.lineWidth = 10;
  g.beginPath(); g.roundRect(14, 14, w - 28, h - 70, 46); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(w * 0.42, h - 60); g.lineTo(w * 0.36, h - 14); g.lineTo(w * 0.56, h - 60); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(w * 0.42, h - 58); g.lineTo(w * 0.36, h - 14); g.lineTo(w * 0.56, h - 58); g.stroke();
  g.fillStyle = bg; g.fillRect(w * 0.4, h - 66, w * 0.18, 12);
  g.fillStyle = fg; g.font = `900 ${px}px Montserrat, 'Noto Color Emoji'`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, (h - 56) / 2 + 10);
}); t.userData = { aspect: 220 / W, wide: W / 320 }; return t; };
const easeBack = (k) => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const tagTex = (text, color) => canvasTex(512, 140, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.font = "900 70px Montserrat, 'Noto Color Emoji'"; const tw = g.measureText(text).width, pw = tw + 70;
  g.fillStyle = 'rgba(10,18,36,0.85)'; g.strokeStyle = color; g.lineWidth = 8;
  g.beginPath(); g.roundRect((w - pw) / 2, 16, pw, h - 32, (h - 32) / 2); g.fill(); g.stroke();
  g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 3);
});
const flakeTex = () => canvasTex(64, 64, (g) => {
  g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.lineCap = 'round';
  for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; g.beginPath(); g.moveTo(32 - Math.cos(a) * 26, 32 - Math.sin(a) * 26); g.lineTo(32 + Math.cos(a) * 26, 32 + Math.sin(a) * 26); g.stroke(); }
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(32, 32, 6, 0, 6.3); g.fill();
});
const noteTex = (ch, color) => canvasTex(128, 128, (g) => {
  g.font = "900 110px 'DejaVu Sans', 'Noto Color Emoji'"; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 10; g.strokeStyle = '#1a1a2a'; g.strokeText(ch, 64, 70); g.fillStyle = color; g.fillText(ch, 64, 70);
});
// the cut face of the skin: the thin top layer, the thick pink layer with little blood vessels, and the fat at the bottom
const layersTex = () => canvasTex(1024, 256, (g, w, h) => {
  g.fillStyle = '#ffe9b0'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#f7a3a8'; g.fillRect(0, 0, w, h * 0.68);
  g.fillStyle = '#f0b48e'; g.fillRect(0, 0, w, h * 0.12);
  g.fillStyle = '#d98a6e'; g.fillRect(0, h * 0.12 - 3, w, 6);
  const r = rng(5);
  g.lineCap = 'round';
  for (let k = 0; k < 22; k++) { g.strokeStyle = k % 2 ? 'rgba(200,40,60,0.55)' : 'rgba(70,90,200,0.45)'; g.lineWidth = 5; let x = r() * w, y = h * (0.2 + r() * 0.42);
    g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 4; j++) { const nx = x + 20 + r() * 40, ny = y + (r() - 0.5) * 22; g.quadraticCurveTo(x + 15, y + (r() - 0.5) * 30, nx, ny); x = nx; y = ny; } g.stroke(); }
  for (let k = 0; k < 70; k++) { g.strokeStyle = 'rgba(220,170,80,0.6)'; g.lineWidth = 3; g.beginPath(); g.arc(r() * w, h * (0.72 + r() * 0.26), 8 + r() * 10, 0, 6.3); g.stroke(); }
});
const poreTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#eeac86'; g.fillRect(0, 0, w, h);
  const r = rng(9); for (let k = 0; k < 260; k++) { g.fillStyle = `rgba(190,120,90,${0.12 + r() * 0.15})`; g.beginPath(); g.arc(r() * w, r() * h, 1.5 + r() * 2.5, 0, 6.3); g.fill(); }
  g.strokeStyle = 'rgba(200,130,100,0.18)'; g.lineWidth = 2; for (let k = 0; k < 18; k++) { g.beginPath(); g.moveTo(r() * w, r() * h); g.lineTo(r() * w, r() * h); g.stroke(); }
}, { repeat: [3, 2] });

// a coat of little fur spikes over the boxes of some body parts (direct mesh children only). Returns set(k) (0 = none).
function furCoat(parts, color, { n = 28, len = 0.5, rad = 0.1, seed = 3, spread = 1 } = {}) {
  const r = rng(seed), all = [];
  const m = mat(color, { roughness: 0.85 });
  const cone = new THREE.ConeGeometry(rad, len, 5); cone.translate(0, len / 2, 0);
  const up = new THREE.Vector3(0, 1, 0);
  for (const part of parts) {
    const [g, po] = Array.isArray(part) ? part : [part, {}];
    g.updateMatrixWorld(true);
    const inv = g.matrixWorld.clone().invert(), bb = new THREE.Box3(), tmp = new THREE.Box3();
    for (const c of g.children) { if (!c.isMesh || c.userData.fur) continue; c.geometry.computeBoundingBox(); tmp.copy(c.geometry.boundingBox).applyMatrix4(c.matrixWorld).applyMatrix4(inv); bb.union(tmp); }
    if (bb.isEmpty()) continue;
    const sz = bb.getSize(new THREE.Vector3()), area = [sz.y * sz.z, sz.y * sz.z, sz.x * sz.z, sz.x * sz.z, sz.x * sz.y, sz.x * sz.y], tot = area.reduce((a, b) => a + b, 0);
    const cnt = Math.max(6, Math.round(n * Math.sqrt(tot) / 3));
    for (let i = 0; i < cnt; i++) {
      let q = r() * tot, f = 0; while (q > area[f]) { q -= area[f]; f++; }
      const ax = f >> 1, sgn = f % 2 ? 1 : -1, p = new THREE.Vector3(lerp(bb.min.x, bb.max.x, r()), lerp(bb.min.y, bb.max.y, r()), lerp(bb.min.z, bb.max.z, r()));
      const nrm = new THREE.Vector3(); nrm.setComponent(ax, sgn); p.setComponent(ax, sgn > 0 ? bb.max.getComponent(ax) : bb.min.getComponent(ax));
      if (ax === 1 && sgn < 0) continue;   // none underneath
      if (po.front === false && ax === 2 && sgn > 0) continue;   // keep the face clear
      nrm.x += (r() - 0.5) * 0.7 * spread; nrm.y += (r() - 0.5) * 0.7 * spread + 0.15; nrm.z += (r() - 0.5) * 0.7 * spread; nrm.normalize();
      const s = new THREE.Mesh(cone, m); s.position.copy(p); s.quaternion.setFromUnitVectors(up, nrm); s.userData.fur = true; s.userData.s = 0.7 + r() * 0.6; s.castShadow = false;
      g.add(s); all.push(s);
    }
  }
  return (k, op = 1) => { m.transparent = op < 0.999; m.opacity = op; m.depthWrite = op >= 0.999; for (const s of all) { s.visible = k > 0.01; if (s.visible) s.scale.set(1, Math.max(0.01, k * s.userData.s), 1); } };
}

export function makeHome() {
  const S = makeHome9();
  const scene = S.scene;

  // ---- speech bubbles of our own ----
  const BT = { 'BRRR!': bubbleTex('BRRR!', '#e6f6ff', '#2a6ad9', 84, 360), '?': bubbleTex('?', '#ffffff', '#3a5aff', 130), 'WOOF!': bubbleTex('WOOF!', '#ffe11f', '#1a1a2a', 84, 360),
    'HISS!': bubbleTex('HISS!', '#ffffff', '#e0453a', 84, 340), 'EWW!': bubbleTex('EWW!', '#c8f07a', '#2a5a10', 90, 320), '!': bubbleTex('!', '#ffe11f', '#e0453a', 130),
    'brrr...': bubbleTex('brrr...', '#e6f6ff', '#5a7aa9', 72, 360), 'POP!': bubbleTex('POP!', '#ffe11f', '#e0453a', 90, 320) };
  const bubs = Array.from({ length: 4 }, () => { const s = sprite(scene, BT['?'], 0xd8d8d8, false, 0); s.renderOrder = 9; s.material.depthTest = false; return s; });
  S.say2 = (i, text, pos, k, size = 1.6, op = 1) => {
    const s = bubs[i]; s.visible = k > 0.01 && op > 0.01; if (!s.visible) return;
    if (s.material.map !== BT[text]) { s.material.map = BT[text]; s.material.needsUpdate = true; }
    const pop = k < 1 ? easeBack(k) : 1, ud = BT[text].userData; s.scale.set(size * pop * ud.wide, size * pop * ud.wide * ud.aspect, 1); s.position.copy(pos); s.material.opacity = clamp(k * 3) * op;
  };
  S.say2Off = () => { for (const s of bubs) s.visible = false; };

  // ---- Max's goosebumps (little bumps on both bare arms) and his "much, much hairier" fur ----
  { const bm = mat(0xeab48e, { roughness: 0.55 }), sph = new THREE.SphereGeometry(0.065, 8, 6), r = rng(14), bumps = [];
    for (const sh of [S.max.shL, S.max.shR]) {
      const side = sh === S.max.shL ? -1 : 1;
      for (let i = 0; i < 34; i++) {
        const b = new THREE.Mesh(sph, bm), face = i % 3;
        const y = -0.68 - r() * 1.26;
        if (face === 0) b.position.set(side * 0.475, y, (r() - 0.5) * 0.8);
        else if (face === 1) b.position.set((r() - 0.5) * 0.8, y, 0.475);
        else b.position.set((r() - 0.5) * 0.8, y, -0.475);
        b.userData.fur = true; b.visible = false; sh.add(b); bumps.push(b);
      }
    }
    S.maxBumps = (k) => bumps.forEach((b, i) => { const kk = clamp(k * 1.6 - (i % 7) * 0.08); b.visible = kk > 0.01; if (b.visible) b.scale.set(1, 1, 1).multiplyScalar(kk); });
  }
  S.maxFur = furCoat([S.max.torso, S.max.shL, S.max.shR, [S.max.head, { front: false }], S.max.hipL, S.max.hipR], 0xe0662e, { n: 46, len: 0.46, rad: 0.12, seed: 5 });

  // ---- music notes (from the kitchen speaker) ----
  const NT = [noteTex('♪', '#ffe11f'), noteTex('♫', '#7ad8ff'), noteTex('♪', '#ff8ab0')];
  const notes = Array.from({ length: 6 }, (_, i) => { const s = sprite(scene, NT[i % 3], 0xffffff, false, 0); s.renderOrder = 8; return s; });
  S.notes = (k, T = 0, at = null) => notes.forEach((s, i) => {
    if (!k || !at) { s.visible = false; return; }
    const f = (T * 0.5 + i / notes.length) % 1; s.visible = true;
    s.position.set(at[0] + Math.sin(T * 2 + i * 1.7) * 0.6 + (i % 2 ? 0.5 : -0.5) * f * 2, at[1] + f * 2.4, at[2] + 0.2);
    const sc = 0.55 + 0.2 * (i % 3); s.scale.set(sc, sc, 1); s.material.opacity = k * Math.sin(f * Math.PI);
  });
  // the little speaker on the counter
  S.speaker = new THREE.Group(); scene.add(S.speaker);
  box(S.speaker, 0.9, 1.3, 0.8, 0x2a2a34, 0, 0.65, 0, { r: 0.12 });
  { const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 20), mat(0x55556a)); cone.rotation.x = Math.PI / 2; cone.position.set(0, 0.85, 0.41); S.speaker.add(cone);
    const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.06, 16), mat(0x55556a)); tw.rotation.x = Math.PI / 2; tw.position.set(0, 0.35, 0.41); S.speaker.add(tw); }
  S.speaker.position.set(DADP[0] + 1.6, 3.45, DADP[1] - 0.6);

  // ================= the snowy back yard =================
  const Y = new THREE.Group(); Y.position.set(YARD[0], 0, YARD[1]); scene.add(Y);
  { const m = new THREE.Mesh(new THREE.SphereGeometry(190, 48, 24), new THREE.MeshBasicMaterial({ map: gradTex('#8fb4dc', '#e8f1fb'), side: THREE.BackSide, fog: false })); m.position.y = -20; Y.add(m); }
  { const snow = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshStandardMaterial({ color: 0xf4f8ff, roughness: 0.9, emissive: new THREE.Color(0x8aa4c4), emissiveIntensity: 0.35 })); snow.rotation.x = -Math.PI / 2; snow.position.y = 0.02; snow.receiveShadow = true; Y.add(snow);
    // the back of the house: a wall with the back door (open), a step, a lamp
    box(Y, 30, 11, 1.2, 0xf6d9a8, 0, 5.5, -0.6, { r: 0.05 });
    for (let k = 0; k < 6; k++) box(Y, 30.2, 0.12, 1.25, 0xe8c48e, 0, 1.6 + k * 1.6, -0.58);   // siding lines
    { const roof = box(Y, 33, 0.7, 9, 0xb24a3a, 0, 13.0, -3.4, { r: 0.1 }); roof.rotation.x = 0.5;
      const sn = box(Y, 33.4, 0.8, 9.2, 0xffffff, 0, 13.55, -3.6, { r: 0.35 }); sn.rotation.x = 0.5;
      box(Y, 33.6, 1.0, 1.4, 0xffffff, 0, 11.3, 0.6, { r: 0.4 });                                  // snow along the gutter
      for (let k = 0; k < 12; k++) { const ic = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.6 + (k % 3) * 0.35, 6), mat(0xdff4ff, { roughness: 0.2 })); ic.rotation.x = Math.PI; ic.position.set(-15 + k * 2.7, 10.5, 1.0); Y.add(ic); }
      box(Y, 2.4, 5, 2.4, 0x9a4a3a, 9, 16.5, -5, { r: 0.05 }); box(Y, 2.8, 0.8, 2.8, 0xffffff, 9, 19.2, -5, { r: 0.3 }); }
    box(Y, 5.0, 8.6, 0.4, 0x8a5a3a, 0, 4.3, 0.1, { r: 0.05 });        // the door frame
    box(Y, 4.2, 8.0, 0.2, 0x3a2a24, 0, 4.0, 0.2);                       // the dark doorway
    const door = new THREE.Group(); door.position.set(-2.1, 0, 0.3); Y.add(door);
    box(door, 4.2, 8.0, 0.3, 0x2f8a5a, 2.1, 4.0, 0, { r: 0.05 }); box(door, 0.3, 0.3, 0.4, 0xf5c542, 3.7, 4.0, 0.2, { r: 0.1 });
    { const wr = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.3, 8, 18), mat(0x2f7a3a)); wr.position.set(2.1, 5.2, 0.3); door.add(wr); }
    door.rotation.y = -1.6; S.yardDoor = door;
    box(Y, 6.4, 0.6, 2.6, 0xb8b8c4, 0, 0.3, 1.4, { r: 0.08 });
    for (const x of [-9.5, 9.5]) { box(Y, 4.2, 3.6, 0.3, 0x8a5a3a, x, 6.2, 0.02, { r: 0.05 }); box(Y, 3.6, 3.0, 0.32, 0xffe9a8, x, 6.2, 0.06, { r: 0.05 }); box(Y, 0.2, 3.0, 0.4, 0x8a5a3a, x, 6.2, 0.1); box(Y, 3.6, 0.2, 0.4, 0x8a5a3a, x, 6.2, 0.1); box(Y, 4.6, 0.5, 0.9, 0xffffff, x, 4.25, 0.35, { r: 0.2 }); }
    // snowy pines, a fence, a snowman, a few snow drifts
    const r = rng(8);
    for (const [x, z, s] of [[-21, 5, 1.25], [22, 7, 1.4], [-31, -6, 1.8], [33, -5, 1.7], [-27, 20, 1.1], [29, 22, 1.3], [-46, 4, 2.0], [47, 9, 1.9], [-14, 52, 1.4], [8, 64, 1.8], [-36, 46, 1.5]]) {
      K.pine(Y, x, z, s);
      for (let k = 0; k < 3; k++) box(Y, (4.2 - k * 1.2) * s, 0.5 * s, (4.2 - k * 1.2) * s, 0xffffff, x, (4.2 + k * 2.3) * s, z, { r: 0.2 });
    }
    for (let i = 0; i <= 7; i++) for (const sx of [-1, 1]) { box(Y, 0.5, 3.4, 0.5, 0xc89a6a, sx * (16 + i * 3.2), 1.7, 1, { r: 0.08 }); box(Y, 0.7, 0.35, 0.7, 0xffffff, sx * (16 + i * 3.2), 3.55, 1, { r: 0.12 }); }
    for (const sx of [-1, 1]) { box(Y, 23, 0.35, 0.25, 0xc89a6a, sx * 27, 2.6, 1); box(Y, 23, 0.35, 0.25, 0xc89a6a, sx * 27, 1.2, 1); }
    { const sm = new THREE.Group(); sm.position.set(-12.5, 0, 4.5); sm.rotation.y = 0.5; Y.add(sm);
      const w = mat(0xffffff, { roughness: 0.8 });
      [[1.9, 1.7], [1.4, 4.6], [1.0, 6.8]].forEach(([rr, y]) => { const b = new THREE.Mesh(new THREE.SphereGeometry(rr, 20, 14), w); b.position.y = y; b.castShadow = true; sm.add(b); });
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.0, 10), mat(0xff8a1f)); nose.rotation.x = Math.PI / 2; nose.position.set(0, 6.8, 1.3); sm.add(nose);
      for (const x of [-0.35, 0.35]) box(sm, 0.18, 0.18, 0.1, 0x1a1a1a, x, 7.15, 0.95);
      box(sm, 2.4, 0.35, 0.7, 0xd94a3d, 0, 5.75, 0, { r: 0.12 }); }
    for (let k = 0; k < 9; k++) { const d = new THREE.Mesh(new THREE.SphereGeometry(2 + r() * 3, 16, 10), mat(0xffffff, { roughness: 0.9 })); d.scale.y = 0.25; d.position.set(-40 + r() * 80, 0, 6 + r() * 60); Y.add(d); }
  }
  // falling snow around the camera (follows a centre point): S.snow(k, T, c)
  const FL = flakeTex();
  const flakes = Array.from({ length: 70 }, (_, i) => { const s = sprite(scene, FL, 0xffffff, false, 0); s.userData = { x: rng(i + 1)(), z: rng(i + 7)(), ph: rng(i + 13)() }; s.renderOrder = 7; return s; });
  S.snow = (k, T = 0, c = null, rad = 14, hgt = 14, size = 0.32) => flakes.forEach((s, i) => {
    if (!k || !c) { s.visible = false; return; }
    const u = s.userData, f = (T * 0.09 + u.ph) % 1; s.visible = true;
    s.position.set(c[0] + (u.x - 0.5) * 2 * rad + Math.sin(T * 1.3 + i) * 0.4, c[1] + hgt * (0.5 - f), c[2] + (u.z - 0.5) * 2 * rad);
    const sc = size * (0.7 + 0.6 * ((i * 7) % 5) / 4); s.scale.set(sc, sc, 1); s.material.opacity = k * 0.95; s.material.rotation = T + i;
  });
  // Ginger the neighbour's cat: her fur can fluff up; a glow of warm air sits in it
  S.cat = new Pet({ kind: 'cat', fur: 0xf08a2e, belly: 0xffe8c8, ear: 0xd06a1e, collar: 0x7a3ad9, tag: 0xf5c542, scale: 0.5 });
  S.cat.root.visible = false; scene.add(S.cat.root);
  for (let k = 0; k < 3; k++) box(S.cat.body, 1.74, 0.2, 0.28, 0xc96a1c, 0, 0.62, 0.7 - k * 0.7, { r: 0.08 });
  const catFur = furCoat([S.cat.body, S.cat.tail, [S.cat.head, { front: false }]], 0xf08a2e, { n: 64, len: 0.55, rad: 0.2, seed: 11 });
  const warm = Array.from({ length: 5 }, () => { const s = sprite(scene, GLOW, 0xffa040, true, 0); return s; });
  // S.catFluff(k, warmK, T): k 0..1 fur up (the body puffs too), warmK 0..1 the warm-air glow
  S.catFluff = (k, warmK = 0, T = 0) => {
    catFur(k); S.cat.body.scale.set(1 + 0.32 * k, 1 + 0.18 * k, 1 + 0.12 * k); S.cat.tail.scale.setScalar(1 + 0.8 * k);
    S.cat.root.updateMatrixWorld(true); const c = new THREE.Vector3(0, 1.6, 0); S.cat.root.localToWorld(c);
    const sc = S.cat.root.scale.x;
    warm.forEach((s, i) => { s.visible = warmK > 0.01; if (!s.visible) return; const a = i / warm.length * Math.PI * 2 + T * 0.6;
      s.position.set(c.x + Math.cos(a) * 0.5 * sc, c.y + Math.sin(T * 2 + i) * 0.2 * sc, c.z + Math.sin(a) * 0.6 * sc); const z = (3.2 + 0.6 * Math.sin(T * 3 + i)) * sc * (1 + k * 0.6); s.scale.set(z, z * 0.8, 1); s.material.opacity = 0.5 * warmK; });
  };

  // ================= the skin diorama =================
  const X = new THREE.Group(); X.position.set(SKIN[0], 0, SKIN[1]); scene.add(X);
  { const m = new THREE.Mesh(new THREE.SphereGeometry(240, 48, 24), new THREE.MeshBasicMaterial({ map: gradTex('#0b1530', '#14365a'), side: THREE.BackSide, fog: false })); X.add(m); }
  { const floor = new THREE.Mesh(new THREE.CircleGeometry(170, 64), new THREE.MeshStandardMaterial({ map: gridTex(), roughness: 0.8, emissive: new THREE.Color(0x0a2a4a), emissiveIntensity: 0.6 }));
    floor.rotation.x = -Math.PI / 2; X.add(floor); }
  { const key = new THREE.PointLight(0xbfe0ff, 110, 190, 1.0); key.position.set(-20, 46, 52); X.add(key);
    const rim = new THREE.PointLight(0x7a9aff, 70, 170, 1.0); rim.position.set(30, 46, -30); X.add(rim);
    const front = new THREE.PointLight(0xffe0e8, 26, 70, 1.0); front.position.set(4, 12, 34); X.add(front);
    S.coldLight = new THREE.PointLight(0x9fd8ff, 0, 80, 1.0); S.coldLight.position.set(0, 34, 20); X.add(S.coldLight); }
  // the block: the top with pores, the cut face with the layers
  const W0 = -13, W1 = 13, D0 = -14;
  { const g = new THREE.BoxGeometry(W1 - W0, TOPY, FRONT - D0);
    const side = mat(0xe9a890, { roughness: 0.7 });
    const blk = new THREE.Mesh(g, [side, side, new THREE.MeshStandardMaterial({ map: poreTex(), roughness: 0.65 }), side, new THREE.MeshStandardMaterial({ map: layersTex(), roughness: 0.7 }), side]);
    blk.position.set(0, TOPY / 2, (FRONT + D0) / 2); blk.receiveShadow = true; X.add(blk); }
  // the hairs: a pivot at the skin's top; the hair goes up, (front row) the pocket and its muscle go down in front of the cut
  const hairM = mat(0x5a3a22, { roughness: 0.5 }), bumpM = mat(0xeeac86, { roughness: 0.6 });
  const folM = new THREE.MeshStandardMaterial({ color: 0xd98a7e, roughness: 0.5, transparent: true, opacity: 0.85, depthWrite: false });
  const bulbM = mat(0xb8524e, { roughness: 0.5 });
  const musM = new THREE.MeshStandardMaterial({ color: 0xe0403e, roughness: 0.45, emissive: new THREE.Color(0x6a0a0a), emissiveIntensity: 0.3 });
  const HL = 5.5, HR = 0.27, FOL = 3.4, MUSA = [2.5, -1.1], MUSF = 2.3;
  const hairs = [];
  // the centre front hair and its pocket can light up (when the narrator names them)
  const hairHi = new THREE.MeshStandardMaterial({ color: 0x5a3a22, roughness: 0.5, emissive: new THREE.Color(0xffc040), emissiveIntensity: 0 });
  const folHi = new THREE.MeshStandardMaterial({ color: 0xd98a7e, roughness: 0.5, transparent: true, opacity: 0.85, depthWrite: false, emissive: new THREE.Color(0xff6a8a), emissiveIntensity: 0 });
  const mus1 = new THREE.CylinderGeometry(1, 1, 1, 14), cap = new THREE.SphereGeometry(1, 14, 10);
  for (const z of HZ) for (const x of HX) {
    const front = z === FRONT, zz = front ? FRONT + 0.75 : z;
    const p = new THREE.Group(); p.position.set(x, TOPY, zz); X.add(p);
    const rod = new THREE.Group(); p.add(rod);
    const hi = front && x === 0;
    const hair = new THREE.Mesh(new THREE.CylinderGeometry(HR * 0.7, HR, HL + (front ? FOL : 0), 8), hi ? hairHi : hairM); hair.position.y = (HL - (front ? FOL : 0)) / 2; hair.castShadow = true; rod.add(hair);
    const bump = new THREE.Mesh(new THREE.SphereGeometry(1.5, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), bumpM); bump.position.z = front ? -0.75 : 0; p.add(bump);
    const h = { p, rod, bump, front, x, z };
    if (front) {
      const fol = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.5, FOL, 16, 1, true), hi ? folHi : folM); fol.position.y = -FOL / 2; fol.renderOrder = 3; rod.add(fol);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.72, 16, 12), bulbM); bulb.position.y = -FOL; rod.add(bulb);
      const mus = new THREE.Group(); p.add(mus);
      const mc = new THREE.Mesh(mus1, musM); mus.add(mc); const c1 = new THREE.Mesh(cap, musM), c2 = new THREE.Mesh(cap, musM); p.add(c1); p.add(c2);
      Object.assign(h, { mus, mc, c1, c2 });
    }
    hairs.push(h);
  }
  // the nerve along the cut, with a branch up to each muscle's anchor
  const nM = new THREE.MeshStandardMaterial({ color: 0xffe14a, emissive: new THREE.Color(0xffc81a), emissiveIntensity: 0.15, roughness: 0.4 });
  const NY = TOPY - 5.4;
  { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, W1 - W0 + 4, 10), nM); t.rotation.z = Math.PI / 2; t.position.set(0, NY, FRONT + 0.6); X.add(t);
    for (const x of HX) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, TOPY + MUSA[1] - NY, 8), nM); b.position.set(x + MUSA[0], (NY + TOPY + MUSA[1]) / 2, FRONT + 0.6); X.add(b); } }
  const sig = sprite(X, GLOW, 0xfff08a, true, 0); sig.renderOrder = 6;
  // tags
  const tags = { hair: sprite(X, tagTex('HAIR', '#ffd08a'), 0xffffff, false, 0), pocket: sprite(X, tagTex('POCKET', '#ffb0b8'), 0xffffff, false, 0),
    muscle: sprite(X, tagTex('MUSCLE 💪', '#ff8a8a'), 0xffffff, false, 0), bump: sprite(X, tagTex('GOOSEBUMP', '#ffe11f'), 0xffffff, false, 0), nerve: sprite(X, tagTex('NERVE ⚡', '#ffe14a'), 0xffffff, false, 0) };
  for (const t of Object.values(tags)) { t.renderOrder = 11; t.material.depthTest = false; }
  // falling snow in the diorama (it lands on the skin and melts)
  const dflakes = Array.from({ length: 40 }, (_, i) => { const s = sprite(X, FL, 0xe6f6ff, false, 0); s.userData = { x: rng(i + 3)(), z: rng(i + 9)(), ph: rng(i + 17)() }; s.renderOrder = 7; return s; });
  const W = new THREE.Vector3();
  // S.skin.set(T, o): o.up (0..1 the hairs stand up; a number or a function of the hair's index), o.cold, o.signal (0..1 along
  // the nerve, or null), o.nerve (glow), o.tags {hair, pocket, muscle, bump, nerve} (0..1), o.focus (the column for tags)
  S.skin = {
    X, hairs,
    at: (x, y, z) => [SKIN[0] + x, y, SKIN[1] + z],
    set(T, o = {}) {
      X.visible = true;
      const upF = typeof o.up === 'function' ? o.up : () => (o.up ?? 0);
      hairs.forEach((h, i) => {
        const k = clamp(upF(i, h)), a = lerp(1.08, 0.06, easeOut(k)) + 0.03 * Math.sin(T * 2 + i) * (1 - k);
        h.rod.rotation.set(0, 0, -a);
        h.bump.scale.set(1 + 0.25 * k, Math.max(0.02, 0.85 * k), 1 + 0.25 * k);
        if (h.front) {
          // the muscle from a point on the pocket (MUSF down the rod) to its anchor under the top
          const fx = -MUSF * Math.sin(a), fy = -MUSF * Math.cos(a), ax = MUSA[0], ay = MUSA[1];
          const dx = ax - fx, dy = ay - fy, L = Math.hypot(dx, dy), rr = 0.34 * Math.pow(3.5 / L, 1.1);
          h.mus.position.set((fx + ax) / 2, (fy + ay) / 2, 0); h.mus.rotation.set(0, 0, Math.atan2(dy, dx) - Math.PI / 2);
          h.mc.scale.set(rr, L, rr); h.c1.position.set(fx, fy, 0); h.c2.position.set(ax, ay, 0); h.c1.scale.setScalar(rr); h.c2.scale.setScalar(rr);
        }
      });
      musM.emissiveIntensity = 0.3 + 0.9 * (o.flex ?? 0);
      hairHi.emissiveIntensity = 0.9 * (o.hairGlow ?? 0); folHi.emissiveIntensity = 0.8 * (o.pocketGlow ?? 0);
      nM.emissiveIntensity = 0.15 + 1.6 * (o.nerve ?? 0);
      sig.visible = o.signal !== undefined && o.signal !== null && o.signal >= 0 && o.signal <= 1;
      if (sig.visible) { sig.position.set(lerp(W0 - 2, W1 + 2, o.signal), NY, FRONT + 1.0); sig.scale.set(5, 5, 1); sig.material.opacity = 1; }
      S.coldLight.intensity = 22 * (o.cold ?? 0);
      dflakes.forEach((s, i) => { const ck = o.cold ?? 0; s.visible = ck > 0.01; if (!s.visible) return;
        const u = s.userData, f = (T * 0.12 + u.ph) % 1; s.position.set(lerp(W0, W1, u.x), TOPY + 0.4 + 22 * (1 - f), lerp(D0 + 2, FRONT + 4, u.z)); const sc = 0.45 + 0.3 * ((i * 3) % 4) / 3; s.scale.set(sc, sc, 1); s.material.opacity = 0.8 * ck * Math.min(1, (1 - f) * 8); });
      const fc = o.focus ?? 2, fh = hairs[fc];
      const tg = o.tags ?? {};
      const put = (t, v, x, y, z, s = 6) => { t.visible = v > 0.01; if (!t.visible) return; const pop = v < 1 ? easeBack(v) : 1; t.position.set(x, y, z); t.scale.set(s * pop, s * pop * 140 / 512, 1); t.material.opacity = clamp(v * 3); };
      const a = fh.rod.rotation.z;
      const ts = o.tagSize ?? 5;
      put(tags.hair, tg.hair ?? 0, fh.x + 1.2 + Math.sin(-a) * 1.2, TOPY + Math.cos(a) * HL * 0.95 + 1.3, FRONT + 1.5, ts);
      put(tags.pocket, tg.pocket ?? 0, fh.x - 1.6, TOPY - FOL - 1.5, FRONT + 1.6, ts);
      put(tags.muscle, tg.muscle ?? 0, fh.x + 2.0, TOPY + MUSA[1] - 2.6, FRONT + 1.8, ts);
      put(tags.bump, tg.bump ?? 0, fh.x, TOPY + HL + 1.6, FRONT + 1.6, ts);
      put(tags.nerve, tg.nerve ?? 0, fh.x, NY - 1.6, FRONT + 1.6, ts);
    },
    reset() { this.set(0, {}); X.visible = false; },
  };

  S.places.skin = X; S.places.yard = Y;
  const reset0 = S.reset;
  S.reset = () => { reset0(); S.say2Off(); S.maxBumps(0); S.maxFur(0); S.notes(0); S.snow(0); S.cat.root.visible = false; S.catFluff(0, 0); S.skin.reset(); S.speaker.visible = false; };
  S.reset();
  return S;
}
