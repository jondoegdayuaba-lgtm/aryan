// Sets for "Pepper's 30-Day Glow-Up: Day 3" (the haircut). Day 1's house and vote stage (imported), plus:
//  - the loop clue: a white washing machine by Pepper's bed (S.washer: it hums and wobbles, its drum of clothes turns,
//    a green light when it runs). Pepper is asleep on top of it in the very first shot;
//  - Pepper's lilac paw-print blanket (in her bed, then on top of the washing machine);
//  - the giant fluffy cloud: Day 2's fluff plus a second, bigger layer and a fringe over her eyes (S.cloud), trimmed
//    away puff by puff (S.trim) down to a neat, tidy coat (S.fluffy small) with sparkles;
//  - the dog clippers in Dad's right hand (S.clip: they buzz/shake when on);
//  - a clump of fluff that flies (S.clump), falling tufts (S.tufts), and the fluff wig on Max's head (S.wig);
//  - floating Zzz over a sleeping head (S.zzz); a spare red kitchen chair (CHAIR) that Pepper bonks into;
//  - the Day 4 vote: TEETH on the blue half (a giant toothbrush and a toothpaste tube) and SIT on the orange half
//    (Day 1's bone treat).
import * as THREE from 'three';
import { box, mat, canvasTex, rng, clamp, lerp, glowSprite } from '/src/lib.js';
import { makeHome as makeHome1, TABLE, TTOP, SEATS, DADP, DOGP, HEAD, SHOW, VOTE, PODIUM_TOP } from '../glowup1/sets.js';
export { TABLE, TTOP, SEATS, DADP, DOGP, HEAD, SHOW, VOTE, PODIUM_TOP };

export const WASH = [11.5, 8.0];   // the washing machine (its door faces +z, the camera side)
export const WASH_TOP = 3.42;      // the top of it (where Pepper sleeps)
export const CHAIR = [8.3, 12.5];  // a spare red kitchen chair in front of Pepper's bed (faces +z)
const GLOW = glowSprite();
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const FUR = 0xb07a48;

const pawTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#c9a8ff'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#b48cf5'; for (let i = 0; i < 8; i++) g.fillRect(i * 32, 0, 14, h);
  g.font = '44px Noto Color Emoji'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { g.globalAlpha = 0.55; g.fillText('🐾', 42 + i * 86 + (j % 2) * 20, 42 + j * 86); }
  g.globalAlpha = 1; g.strokeStyle = '#ffffff'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
});
const zTex = canvasTex(128, 128, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.font = '900 96px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = '#2a2a5a'; g.strokeText('Z', w / 2, h / 2 + 4); g.fillStyle = '#ffffff'; g.fillText('Z', w / 2, h / 2 + 4);
});

export function makeHome() {
  const S = makeHome1();
  const scene = S.scene;
  const chrome = mat(0xe6edf5, { metalness: 0.9, roughness: 0.15 });

  // ---- the washing machine ----
  const WG = new THREE.Group(); WG.position.set(WASH[0], 0, WASH[1]); scene.add(WG);
  const WB = new THREE.Group(); WG.add(WB); S.washBody = WB;
  box(WB, 3.0, 3.2, 2.8, 0xf7f9fb, 0, 1.76, 0, { r: 0.22, matOpts: { roughness: 0.35 } });
  box(WB, 3.04, 0.1, 2.84, 0xe4eaf0, 0, 3.37, 0, { r: 0.05, matOpts: { roughness: 0.3 } });
  box(WB, 2.86, 0.66, 0.1, 0xdfe6ee, 0, 2.92, 1.4, { r: 0.05 });                                      // the control panel
  { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.14, 24), mat(0xb8c2cc, { metalness: 0.6, roughness: 0.25 })); d.rotation.x = Math.PI / 2; d.position.set(0.9, 2.92, 1.5); WB.add(d);
    box(WB, 0.06, 0.2, 0.05, 0x5a6470, 0.9, 3.0, 1.58); }
  box(WB, 0.8, 0.32, 0.04, 0x1a2a3a, -0.2, 2.92, 1.47, { r: 0.03 });                                  // the little display
  const LIGHT = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), new THREE.MeshStandardMaterial({ color: 0x2a4a2a, emissive: new THREE.Color(0x3aff6a), emissiveIntensity: 0 }));
  LIGHT.position.set(-0.95, 2.92, 1.47); WB.add(LIGHT);
  for (const x of [0.25, 0.48]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.08, 12), mat(0x7ad8ff)); b.rotation.x = Math.PI / 2; b.position.set(x, 2.92, 1.48); WB.add(b); }
  { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.17, 12, 40), chrome); ring.position.set(0, 1.5, 1.42); WB.add(ring);
    const back = new THREE.Mesh(new THREE.CircleGeometry(0.88, 40), mat(0x34414e, { roughness: 0.6 })); back.position.set(0, 1.5, 1.3); WB.add(back);
    const gl = new THREE.Mesh(new THREE.CircleGeometry(0.88, 40), new THREE.MeshPhysicalMaterial({ color: 0xa8dcff, roughness: 0.05, transparent: true, opacity: 0.32, clearcoat: 1, depthWrite: false })); gl.position.set(0, 1.5, 1.47); WB.add(gl);
    const hl = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.68, 24, 1, 2.2, 0.9), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, depthWrite: false })); hl.position.set(0, 1.5, 1.48); WB.add(hl); }
  const DRUM = new THREE.Group(); DRUM.position.set(0, 1.5, 1.36); WB.add(DRUM);
  [0xff5fa8, 0x7a5cff, 0xffd34d, 0x3ecf8e, 0x2f8fd6, 0xff7a2f, 0xffffff].forEach((c, i) => {
    const a = i * 0.9, r = 0.3 + (i % 3) * 0.17; const m = new THREE.Mesh(new THREE.SphereGeometry(0.2 + (i % 2) * 0.1, 12, 10), mat(c, { roughness: 0.9 }));
    m.scale.set(1.3, 0.8, 0.5); m.position.set(Math.cos(a) * r, Math.sin(a) * r, 0); m.rotation.z = a; DRUM.add(m); });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(WB, 0.4, 0.16, 0.4, 0x8a929c, sx * 1.2, 0.08, sz * 1.1, { r: 0.05 });
  WB.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  // run: 0 = off, 1 = running (hum, wobble, the drum turns); returns the wobble offset (to move whoever sleeps on it)
  S.washer = (T, run = 1) => {
    const dx = 0.022 * run * Math.sin(T * 41) + 0.012 * run * Math.sin(T * 17.3), rz = 0.007 * run * Math.sin(T * 29 + 1.1);
    WB.position.set(dx, 0.01 * run * Math.abs(Math.sin(T * 23)), 0); WB.rotation.z = rz;
    DRUM.rotation.z = -T * 3.2 * run;
    LIGHT.material.emissiveIntensity = run > 0.5 ? 1.6 : 0; LIGHT.material.color.setHex(run > 0.5 ? 0x6aff8a : 0x2a4a2a);
    return [dx, WB.position.y];
  };

  // ---- a spare red kitchen chair (faces +z) ----
  { const g = new THREE.Group(); g.position.set(CHAIR[0], 0, CHAIR[1]); scene.add(g); S.chair = g;
    box(g, 2.1, 0.3, 2.0, 0xe0453a, 0, 2.05, 0, { r: 0.06 }); box(g, 2.1, 1.9, 0.3, 0xe0453a, 0, 3.05, -0.85, { r: 0.06 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.28, 2.05, 0.28, 0xb8352c, sx * 0.85, 1.02, sz * 0.82, { r: 0.04 });
    g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); }

  // ---- Pepper's blanket: crumpled in her bed, or spread on top of the washing machine ----
  const BM = new THREE.MeshStandardMaterial({ map: pawTex(), roughness: 0.95 });
  const BL = new THREE.Group(); scene.add(BL);
  { const top = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.14, 2.5), BM); BL.add(top);
    for (const sx of [-1, 1]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.8, 2.5), BM); f.position.set(sx * 1.4, -0.36, 0); f.rotation.z = sx * 0.12; BL.add(f); }
    BL.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); }
  const BB = new THREE.Group(); scene.add(BB);   // the crumpled one in the bed
  { for (const [x, z, s, ry] of [[-0.4, 0.2, 1.0, 0.3], [0.5, -0.3, 0.8, -0.5], [0.1, 0.55, 0.7, 1.2]]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(1.6 * s, 0.35, 1.2 * s), BM); m.position.set(DOGP[0] + x, 0.5, DOGP[1] + z); m.rotation.set(0.1, ry, 0.08); BB.add(m); m.castShadow = true; } }
  // where: 'bed' | 'washer' | 'hand' (held up by a character) | null; drop: 0..1 how far it has come down onto the washer
  S.blanket = (where, drop = 1, wob = [0, 0], c = null) => {
    BB.visible = where === 'bed'; BL.visible = where === 'washer' || where === 'hand';
    if (where === 'washer') { BL.position.set(WASH[0] + wob[0], WASH_TOP + 0.07 + (1 - drop) * 1.4 + wob[1], WASH[1]); BL.rotation.set(0, 0, (1 - drop) * 0.25); BL.scale.setScalar(1); }
    if (where === 'hand' && c) { const v = S.hand(c, true, 1.95); BL.position.copy(v); BL.position.y += 0.2; BL.rotation.set(0.3, c.root.rotation.y, 0.5); BL.scale.setScalar(0.7); }
  };

  // ---- Pepper's coat: Day 2's fluff, a second bigger layer, a fringe over her eyes ----
  const addPuffs = (pet, color, n, seed, rad, parts0 = null) => {
    const out = []; const rr = rng(seed);
    const parts = parts0 || [[pet.body, [0.95, 0.85, 1.4], 0.1], [pet.head, [0.95, 0.95, 0.85], 0.1]];
    for (let i = 0; i < n; i++) {
      const onHead = i % 3 === 2, [p, ext, yo] = parts[onHead ? 1 : 0];
      const d = onHead ? V((rr() - 0.5) * 1.4, 0.8 + rr() * 0.4, -0.2 - rr() * 0.6).normalize() : V(rr() - 0.5, rr() * 0.8 + 0.2, rr() - 0.5).normalize();
      const m = new THREE.Mesh(new THREE.SphereGeometry(rad * (0.7 + rr() * 0.6), 14, 10), mat(color, { roughness: 1 }));
      m.position.set(d.x * ext[0], d.y * ext[1] + yo, d.z * ext[2]); m.castShadow = true; m.visible = false; p.add(m); out.push(m);
    }
    for (const l of pet.legs) { const m = new THREE.Mesh(new THREE.SphereGeometry(rad * 0.9, 12, 10), mat(color, { roughness: 1 })); m.position.set(0, -0.6, 0.05); m.visible = false; l.add(m); out.push(m); }
    { const m = new THREE.Mesh(new THREE.SphereGeometry(rad * 1.1, 12, 10), mat(color, { roughness: 1 })); m.position.set(0, 0.75, -0.75); m.visible = false; pet.tail.add(m); out.push(m); }
    return out;
  };
  const FLUFF = addPuffs(S.dog, FUR, 30, 9, 0.55), FLUFF2 = addPuffs(S.dog2, FUR, 30, 9, 0.55);
  const BIG = addPuffs(S.dog, FUR, 28, 17, 0.72);
  // the big layer also puffs out the cheeks and the sides of the head (a round cloud of a face)
  { const rr = rng(23); const H = S.dog.head;
    for (const [x, y, z, r] of [[-1.05, -0.1, 0.25, 0.55], [1.05, -0.1, 0.25, 0.55], [-0.95, 0.55, -0.1, 0.55], [0.95, 0.55, -0.1, 0.55], [0, 1.0, -0.2, 0.7], [-0.6, 1.0, 0.2, 0.5], [0.6, 1.0, 0.2, 0.5]]) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r * (0.9 + rr() * 0.2), 14, 10), mat(FUR, { roughness: 1 })); m.position.set(x, y, z); m.castShadow = true; m.visible = false; H.add(m); BIG.push(m); } }
  // the fringe: soft puffs hanging over the top half of her eyes
  const FRINGE = [];
  for (const [x, y, r] of [[-0.62, 0.66, 0.3], [-0.22, 0.7, 0.33], [0.2, 0.7, 0.33], [0.6, 0.66, 0.3], [-0.42, 0.86, 0.3], [0.42, 0.86, 0.3], [0, 0.92, 0.32]]) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat(0xc08a56, { roughness: 1 })); m.position.set(x, y, 0.88); m.scale.set(1, 0.85, 0.6); m.visible = false; S.dog.head.add(m); FRINGE.push(m); }
  S.fringeLift = 0;
  // k: how much of the cloud is left (1 = all, 0 = trimmed); lift: the fringe flies up (shock)
  S.cloud = (k, lift = 0) => {
    BIG.forEach((m, i) => { const kk = clamp(k * BIG.length - i); m.visible = kk > 0.02; m.scale.setScalar(Math.max(0.01, kk)); });
    FRINGE.forEach((m, i) => { const kk = clamp(k * 3 - 2 + (i % 3) * 0.15); m.visible = kk > 0.02; m.scale.set(kk, 0.85 * kk, 0.6 * kk); m.position.y = [0.66, 0.7, 0.7, 0.66, 0.86, 0.86, 0.92][i] + lift * 0.42; });
  };
  const SPK = Array.from({ length: 10 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xfff6c0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 })); scene.add(s); return s; });
  // the first coat (Day 2's fluff): k = its size (1 = the big fluffy cloud's base, 0.62 = neat and tidy)
  S.fluffy = (k, k2 = null) => {
    FLUFF.forEach((m) => { m.visible = k > 0.01; m.scale.setScalar(Math.max(0.01, k)); });
    const b = k2 ?? k; FLUFF2.forEach((m) => { m.visible = b > 0.01; m.scale.setScalar(Math.max(0.01, b)); });
  };
  S.sparkle = (k, T = 0, pet = S.dog) => {
    if (k <= 0.01) { SPK.forEach((s) => { s.visible = false; }); return; }
    pet.root.updateMatrixWorld(true); const c = new THREE.Vector3(0, 0.6, 0); pet.body.localToWorld(c);
    SPK.forEach((s, i) => { const ph = (T * 0.8 + i / SPK.length) % 1, a = i * 2.3 + T * 0.5; s.visible = true; s.position.set(c.x + Math.cos(a) * 1.3, c.y + ph * 2.0 - 0.2, c.z + Math.sin(a) * 1.0); const q = Math.sin(ph * Math.PI); s.scale.setScalar(0.5 * q + 0.01); s.material.opacity = 0.8 * q * k; });
  };

  // ---- the dog clippers (in Dad's right hand: a child of his arm, the blade pointing out of his fist) ----
  const CL = new THREE.Group(); S.dad.shR.add(CL); CL.position.set(0, -1.98, 0.12); S.clipG = CL;
  const CLI = new THREE.Group(); CL.add(CLI);
  box(CLI, 0.42, 1.15, 0.38, 0x2fbfa8, 0, -0.35, 0, { r: 0.16 });
  box(CLI, 0.44, 0.5, 0.4, 0xffffff, 0, -0.1, 0, { r: 0.12 });
  box(CLI, 0.5, 0.16, 0.36, 0xd8dde6, 0, -0.98, 0, { r: 0.04, matOpts: { metalness: 0.85, roughness: 0.2 } });
  for (let i = 0; i < 7; i++) box(CLI, 0.04, 0.12, 0.3, 0xb0bac4, -0.21 + i * 0.07, -1.1, 0, { r: 0.01, matOpts: { metalness: 0.9, roughness: 0.2 } });
  const CLED = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshStandardMaterial({ color: 0x2a4a2a, emissive: new THREE.Color(0x3aff6a), emissiveIntensity: 0 })); CLED.position.set(0, -0.05, 0.2); CLI.add(CLED);
  box(CLI, 0.14, 0.24, 0.06, 0x1a2a3a, 0, -0.45, 0.2, { r: 0.03 });
  CLI.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  S.clip = (on, buzz = 0, T = 0, tilt = 0) => {
    CL.visible = on; if (!on) return; CL.rotation.set(tilt, 0, 0);
    CLI.position.set(buzz * 0.035 * Math.sin(T * 97), 0, buzz * 0.03 * Math.sin(T * 83 + 1)); CLI.rotation.y = buzz * 0.05 * Math.sin(T * 71);
    CLED.material.emissiveIntensity = buzz > 0.5 ? 1.6 : 0; CLED.material.color.setHex(buzz > 0.5 ? 0x6aff8a : 0x2a4a2a);
  };
  S.clipTip = () => { CL.updateMatrixWorld(true); const v = new THREE.Vector3(0, -1.1, 0); CLI.localToWorld(v); return v; };

  // ---- a clump of fluff (flies), tufts (fall), the fluff wig (on Max's head) ----
  const CG = new THREE.Group(); scene.add(CG); S.clumpG = CG;
  { const rr = rng(41); for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.28 + rr() * 0.14, 12, 10), mat(FUR, { roughness: 1 })); m.position.set((rr() - 0.5) * 0.6, (rr() - 0.5) * 0.35, (rr() - 0.5) * 0.6); m.castShadow = true; CG.add(m); } }
  S.clump = (at, s = 1, spin = 0) => { CG.visible = !!at; if (!at) return; CG.position.copy(at); CG.scale.setScalar(s); CG.rotation.set(spin * 0.7, spin, spin * 0.4); };
  const TU = Array.from({ length: 12 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.13 + (i % 3) * 0.04, 10, 8), mat(FUR, { roughness: 1 })); m.visible = false; scene.add(m); return m; });
  // tufts drifting down from `at` (a Vector3), age in seconds since they were cut
  S.tufts = (at, age, n = 12) => TU.forEach((m, i) => {
    const t = age - (i % 4) * 0.08;
    if (!at || i >= n || t < 0 || t > 1.6) { m.visible = false; return; }
    const a = i * 2.39, sp = 0.6 + (i % 5) * 0.25;
    m.visible = true; m.position.set(at.x + Math.cos(a) * sp * t + Math.sin(t * 6 + i) * 0.08, Math.max(0.1, at.y + 1.2 * t - 2.6 * t * t), at.z + Math.sin(a) * sp * t * 0.6 + 0.2);
  });
  const WIG = new THREE.Group(); S.max.head.add(WIG); S.wigG = WIG;
  for (const [x, y, z, r] of [[0, 1.42, 0, 0.5], [-0.42, 1.36, 0.18, 0.4], [0.42, 1.36, 0.18, 0.4], [-0.45, 1.3, -0.35, 0.42], [0.45, 1.3, -0.35, 0.42], [0, 1.5, -0.4, 0.45], [-0.68, 1.0, 0, 0.34], [0.68, 1.0, 0, 0.34], [-0.25, 1.32, 0.52, 0.3], [0.22, 1.36, 0.55, 0.28], [0, 1.72, 0.05, 0.36], [-0.6, 0.75, -0.3, 0.33], [0.6, 0.75, -0.3, 0.33], [0, 1.05, -0.62, 0.45], [-0.5, 1.6, 0.25, 0.3], [0.5, 1.6, 0.25, 0.3]]) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat(FUR, { roughness: 1 })); m.position.set(x, y, z); m.castShadow = true; WIG.add(m); }
  S.wig = (on, k = 1) => { WIG.visible = on && k > 0.01; WIG.scale.setScalar(Math.max(0.01, 1.22 * k)); WIG.position.y = -0.22; };

  // ---- Zzz over a sleeping head ----
  const ZS = Array.from({ length: 3 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: zTex, transparent: true, depthWrite: false, opacity: 0 })); s.renderOrder = 9; scene.add(s); return s; });
  S.zzz = (at, T, k = 1, size = 0.55) => ZS.forEach((s, i) => {
    if (!at || k <= 0) { s.visible = false; return; }
    const f = (T * 0.45 + i / 3) % 1; s.visible = true;
    s.position.set(at.x + 0.25 + f * 0.9 + Math.sin(T * 2 + i) * 0.08, at.y + 0.5 + f * 1.4, at.z + 0.2);
    const sc = size * (0.6 + 0.7 * f) * k; s.scale.set(sc, sc, 1); s.material.opacity = k * Math.sin(f * Math.PI);
  });

  // ---- the Day 4 vote: TEETH (the blue half: a giant toothbrush and a tube) and SIT (the orange half: the bone) ----
  const VG = S.places.vote;
  S.duck.parent.visible = false;   // Day 1's tub
  const TB = new THREE.Group(); TB.position.set(-3.5, 2.2, 3.2); TB.rotation.z = -0.55; VG.add(TB); S.brush = TB;
  box(TB, 0.42, 3.6, 0.3, 0x3a8aff, 0, 0, 0, { r: 0.14 }); box(TB, 0.46, 1.1, 0.34, 0xffffff, 0, -0.9, 0, { r: 0.14 });
  box(TB, 0.5, 0.9, 0.22, 0x3a8aff, 0, 1.95, 0.05, { r: 0.1 });
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) box(TB, 0.16, 0.18, 0.42, i % 2 ? 0x9ae0ff : 0xffffff, -0.12 + j * 0.24, 1.65 + i * 0.2, 0.32, { r: 0.05 });
  { const pz = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 10), mat(0xffffff, { roughness: 0.6 })); pz.scale.set(1.6, 0.7, 0.9); pz.position.set(0, 1.95, 0.62); TB.add(pz);
    const st = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), mat(0x6ad8ff, { roughness: 0.6 })); st.scale.set(1.8, 0.5, 0.8); st.position.set(0, 2.05, 0.66); TB.add(st); }
  TB.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  const TP = new THREE.Group(); TP.position.set(-1.7, 0.45, 4.6); TP.rotation.set(0, 0.4, Math.PI / 2 - 0.15); VG.add(TP); S.paste = TP;
  box(TP, 0.7, 1.8, 0.5, 0xffffff, 0, 0, 0, { r: 0.2 }); box(TP, 0.72, 0.6, 0.52, 0xff4a5a, 0, 0.3, 0, { r: 0.18 });
  { const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.35, 14), mat(0x3a8aff)); cap.position.y = 1.05; TP.add(cap); }
  TP.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  { const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xbfe8ff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.4 })); gl.scale.setScalar(3.2); gl.position.set(0, 1.9, 0.4); TB.add(gl); }

  const reset1 = S.reset;
  S.reset = () => {
    reset1(); S.mess(S.dog, false); S.mess(S.dog2, false); S.stink(null, 0, 0);
    S.cloud(0); S.fluffy(0); S.sparkle(0); S.clip(false); S.clump(null); S.tufts(null, 0); S.wig(false); S.zzz(null, 0, 0);
    S.blanket('bed'); S.washer(0, 0); S.chair.visible = true;
    S.dog.root.scale.setScalar(0.52); S.dog2.root.scale.setScalar(0.52);
  };
  S.reset();
  return S;
}
