// Sets for "Pepper's 30-Day Glow-Up: Day 1" (our own daily vote series).
// The family's house from Explained (imported from #16's sets: the kitchen, Max, Lily, Dad, Pepper and her purple bed),
// plus:
//  - Pepper's mess (on Pepper and on her stand-in S.dog2): mud on her sides, back and paws, two burrs, a leaf, half a
//    sandwich stuck to her back, one of Lily's socks in her mouth, stink lines and three flies;
//  - the shake: a spray of mud, and the mud spots it leaves on Max;
//  - the sock collection: a heap of socks in Pepper's bed;
//  - the Town Dog Show (SHOW): a stage with a TOWN DOG SHOW banner, a winners' podium, spotlights, confetti, five trophies
//    and Duchess, the champion: a white show dog with pompoms, a pink bow and a little gold tiara;
//  - the vote stage (VOTE): a blue half (BATH: Pepper in a bubble bath) and an orange half (SIT: Pepper and a treat).
import * as THREE from 'three';
import { box, mat, canvasTex, rng, clamp, lerp, glowSprite } from '/src/lib.js';
import * as K from '/src/kit.js';
import { Pet } from '/src/animals.js';
import { makeHome as makeHome16, TABLE, TTOP, SEATS, DADP, DOGP, HEAD } from '../explain16/sets.js';
export { TABLE, TTOP, SEATS, DADP, DOGP, HEAD };

export const SHOW = [1400, 1400];    // the dog-show stage (stage front edge at z +7, top at y 2.6; the podium at its centre)
export const VOTE = [-1400, 1400];   // the vote stage (the divider at x 0; BATH on the left, SIT on the right; faces +z)
export const PODIUM_TOP = 2.6 + 3.0; // Duchess stands on the "1" block

const GLOW = glowSprite();
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const MUD = () => mat(0x5b3a1c, { roughness: 1 });
const stripeTex = (a, b, n = 6) => canvasTex(64, 128, (g, w, h) => { for (let i = 0; i < n * 2; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(0, i * h / (n * 2), w, h / (n * 2) + 1); } });
const stinkTex = canvasTex(64, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.strokeStyle = '#8fdc4a'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath();
  for (let y = h - 14; y >= 14; y -= 4) { const x = w / 2 + Math.sin(y / 26) * 16; if (y === h - 14 || y > h - 18) g.moveTo(x, y); else g.lineTo(x, y); }
  g.stroke();
});
const wingTex = canvasTex(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(230,245,255,0.85)'; g.beginPath(); g.ellipse(w / 2, h / 2, w * 0.42, h * 0.26, 0, 0, Math.PI * 2); g.fill(); });
const numTex = (n, bg, fg = '#ffffff') => canvasTex(256, 256, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.font = '900 190px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 14; g.strokeStyle = 'rgba(0,0,0,0.35)'; g.strokeText(n, w / 2, h / 2 + 10); g.fillStyle = fg; g.fillText(n, w / 2, h / 2 + 10); });

// a spiky burr
function burr(parent, x, y, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
  const m = mat(0x7a8a2a, { roughness: 0.9 });
  g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 0), m));
  const r = rng(Math.round(x * 100 + z * 7 + 3));
  for (let i = 0; i < 14; i++) {
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.2, 5), m);
    const d = V(r() - 0.5, r() - 0.5, r() - 0.5).normalize();
    c.position.copy(d.clone().multiplyScalar(0.24)); c.quaternion.setFromUnitVectors(V(0, 1, 0), d); g.add(c);
  }
  return g;
}
// half a sandwich (a triangle of bread, lettuce, cheese, bread)
function sandwich(parent, x, y, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.set(0.12, ry, 0.18); parent.add(g);
  const tri = (r, h, c, yy) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 3), mat(c, { roughness: 0.85 })); m.position.y = yy; m.castShadow = true; g.add(m); return m; };
  tri(0.55, 0.12, 0xe9c27e, 0); tri(0.6, 0.04, 0x5ec24a, 0.08); tri(0.56, 0.05, 0xffcf2a, 0.12); tri(0.55, 0.12, 0xe9c27e, 0.2);
  tri(0.5, 0.125, 0xf8ebcf, 0.2).scale.set(0.98, 1.01, 0.98);
  return g;
}
// a sock: the leg part hangs down, the foot points forward (+z); about 0.3 wide
function sock(parent, colors, s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g);
  const m = new THREE.MeshStandardMaterial({ map: stripeTex(colors[0], colors[1]), roughness: 0.95 });
  const leg = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.8, 0.22), m); leg.position.y = -0.4; g.add(leg);
  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.24, 0.5), new THREE.MeshStandardMaterial({ color: new THREE.Color(colors[0]), roughness: 0.95 })); foot.position.set(0, -0.82, 0.14); g.add(foot);
  const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.12, 0.25), mat(0xffffff)); cuff.position.y = 0.02; g.add(cuff);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}
const SOCKC = [['#ff5fa8', '#ffffff'], ['#7a5cff', '#ffd34d'], ['#3ecf8e', '#ffffff'], ['#ff7a2f', '#2f5d8a'], ['#2f8fd6', '#ffffff'], ['#ffd34d', '#e0453a'], ['#ffffff', '#ff5fa8'], ['#e0453a', '#ffffff']];

// Pepper's mess on a Pet (in its own, unscaled frame). Returns the meshes so it can be switched off later.
function addMess(S, pet, seed = 1) {
  const all = [];
  const B = pet.body, Hd = pet.head;
  const blob = (p, w, h, d, x, y, z, rot = [0, 0, 0]) => { const b = box(p, w, h, d, 0x5b3a1c, x, y, z, { r: Math.min(w, h, d) * 0.45, material: MUD() }); b.rotation.set(...rot); all.push(b); return b; };
  blob(B, 0.14, 0.72, 1.05, 0.83, -0.1, 0.25, [0, 0, 0.05]);
  blob(B, 0.14, 0.5, 0.7, -0.83, 0.18, -0.45);
  blob(B, 0.95, 0.14, 0.75, 0.15, 0.72, -0.55, [0.05, 0.3, 0]);
  blob(B, 0.6, 0.14, 0.45, -0.35, 0.72, 0.55, [0, -0.4, 0]);
  for (const leg of pet.legs) blob(leg, 0.66, 0.55, 0.7, 0, -0.95, 0.03);
  blob(Hd, 0.55, 0.42, 0.14, 0.62, 0.55, 0.78, [0, 0, 0.3]);
  blob(Hd, 0.14, 0.6, 0.7, 1.0, -0.2, 0.0);
  all.push(burr(B, 0.55, 0.86, 0.35, 1.1), burr(Hd, -0.62, 0.92, 0.15, 0.9));
  const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 8), mat(0xd9822b, { roughness: 0.7 })); leaf.scale.set(1, 0.12, 0.55); leaf.position.set(0.25, 0.92, -0.15); leaf.rotation.set(0.2, 0.6, 0.35); Hd.add(leaf); all.push(leaf);
  const vein = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.03, 0.03), mat(0x9a4a12)); vein.position.set(0, 0.05, 0); leaf.add(vein);
  all.push(sandwich(B, -0.25, 0.86, 0.45, 0.5));
  const sk = sock(pet.mouth, ['#ff5fa8', '#ffffff'], 0.9); sk.position.set(0.35, 0.1, 0.05); sk.rotation.set(0.25, 0.2, 0.5); all.push(sk);
  pet.mess = all;
  return all;
}

export function makeHome() {
  const S = makeHome16();
  const scene = S.scene;
  S.dog2.root.rotation.order = 'YXZ';
  addMess(S, S.dog, 1); addMess(S, S.dog2, 2);
  S.mess = (pet, on = true) => pet.mess.forEach((m) => { m.visible = on; });

  // ---- stink lines and flies around a dog ----
  const STINK = Array.from({ length: 3 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: stinkTex, transparent: true, depthWrite: false, opacity: 0 })); scene.add(s); return s; });
  const FLY = Array.from({ length: 3 }, () => {
    const g = new THREE.Group(); scene.add(g);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), mat(0x151515)); b.scale.set(1, 0.8, 1.3); g.add(b);
    const w = []; for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.1), new THREE.MeshBasicMaterial({ map: wingTex, transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.position.set(s * 0.09, 0.06, 0); g.add(m); w.push(m); }
    g.userData.w = w; return g;
  });
  S.stink = (pet, T, k = 1) => {
    if (!pet || k <= 0) { STINK.forEach((s) => { s.visible = false; }); FLY.forEach((f) => { f.visible = false; }); return; }
    pet.root.updateMatrixWorld(true);
    const h = new THREE.Vector3(0, 0.8, 0); pet.head.localToWorld(h);
    const c = new THREE.Vector3(0, 0.9, 0); pet.body.localToWorld(c);
    STINK.forEach((s, i) => {
      const ph = ((T * 0.55 + i / 3) % 1);
      s.visible = true; s.position.set(c.x + (i - 1) * 0.55, c.y + 0.4 + ph * 1.0, c.z + (i - 1) * 0.2);
      s.scale.set(0.32, 1.1, 1); s.material.opacity = k * Math.sin(ph * Math.PI) * 0.95;
    });
    FLY.forEach((f, i) => {
      const a = T * (3.1 + i * 0.7) + i * 2.1, r = 0.55 + 0.15 * Math.sin(T * 2 + i);
      f.visible = true; f.position.set(h.x + Math.cos(a) * r, h.y + 0.25 + 0.2 * Math.sin(T * 5.3 + i * 1.7), h.z + Math.sin(a) * r * 0.8);
      f.rotation.y = -a; f.scale.setScalar(k);
      f.userData.w.forEach((m, j) => { m.rotation.z = (j ? 1 : -1) * (0.3 + 0.5 * Math.abs(Math.sin(T * 60 + i))); });
    });
  };

  // ---- the shake: a spray of mud; then mud spots on Max ----
  const DROPS = Array.from({ length: 46 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), MUD()); m.visible = false; scene.add(m); return m; });
  const dr = rng(77); const DV = DROPS.map(() => { const a = dr() * Math.PI * 2; const sp = 3 + dr() * 5; return [Math.cos(a) * sp, 2 + dr() * 4, Math.sin(a) * sp, 0.6 + dr() * 0.9]; });
  S.spray = (at, age) => {
    DROPS.forEach((m, i) => {
      const [vx, vy, vz, sc] = DV[i]; const t = age - (i % 6) * 0.04;
      if (!at || t < 0 || t > 1.1) { m.visible = false; return; }
      const y = at.y + vy * t - 9.8 * t * t; if (y < 0.05) { m.visible = false; return; }
      m.visible = true; m.position.set(at.x + vx * t, y, at.z + vz * t); m.scale.setScalar(sc);
    });
  };
  const SPOTS = [];
  const spot = (p, x, y, z, r, rz = 0) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.9, 0.06, 14), MUD()); m.rotation.set(Math.PI / 2, 0, rz); m.position.set(x, y, z); m.scale.set(1, 1, 0.8 + rz * 0.1); p.add(m); m.visible = false; SPOTS.push(m); };
  const mx = S.max;
  spot(mx.torso, -0.45, 1.35, 0.52, 0.28); spot(mx.torso, 0.5, 0.6, 0.52, 0.22); spot(mx.torso, 0.1, 0.95, 0.52, 0.16); spot(mx.torso, -0.6, 0.35, 0.52, 0.14);
  spot(mx.hipL, 0, -0.6, 0.5, 0.22); spot(mx.hipR, 0.1, -1.1, 0.5, 0.18);
  { const hd = mx.head; spot(hd, 0.55, 0.9, 0.62, 0.16); spot(hd, -0.6, 1.35, 0.62, 0.12); }
  S.maxMud = (on) => SPOTS.forEach((m) => { m.visible = on; });

  // ---- the sock collection, in Pepper's bed ----
  const SK = new THREE.Group(); SK.position.set(DOGP[0], 0, DOGP[1]); scene.add(SK);
  { const r = rng(31); const items = [];
    for (let i = 0; i < 23; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 1.05;
      const s = sock(SK, SOCKC[i % SOCKC.length], 1.05 + r() * 0.2);
      const y = 0.55 + (1 - d / 1.05) * 1.1 + r() * 0.25;
      s.position.set(Math.cos(a) * d, y + 0.5, Math.sin(a) * d); s.rotation.set((r() - 0.5) * 3, r() * 6, Math.PI / 2 + (r() - 0.5) * 1.5);
      items.push([s, y + 0.5]);
    }
    S.socks = (k = 1, T = 0) => { SK.visible = k > 0; items.forEach(([s, y], i) => { const kk = clamp(k * 1.6 - i / 23 * 0.6); s.scale.setScalar(kk * 1.1); s.position.y = y * kk; }); };
  }

  // ---- the Town Dog Show ----
  const D = new THREE.Group(); D.position.set(SHOW[0], 0, SHOW[1]); scene.add(D);
  { const fl = new THREE.Mesh(new THREE.BoxGeometry(160, 0.4, 160), mat(0x3a2a5a, { roughness: 0.9 })); fl.position.y = -0.2; fl.receiveShadow = true; D.add(fl); }
  K.stage(D, 0, 0, { W: 30, D: 14, H: 2.6, back: 0x5a2fb0 });
  K.signBoard(D, '🏆 TOWN DOG SHOW', 0, 25.5, -5.7, 11.5, 2.5, { bg: '#ffd34d', fg: '#5a2fb0', border: '#ffffff' });
  { const sh = new THREE.Mesh(new THREE.BoxGeometry(300, 120, 2), mat(0x24163f, { roughness: 1 })); sh.position.set(0, 50, -30); D.add(sh); }
  K.bunting(D, [-15, 18.5, -6.2], [15, 18.5, -6.2], { n: 22, sag: 2.4 });
  const blk = (x, h, c, n, bg) => { box(D, 4.4, h, 3.4, c, x, 2.6 + h / 2, -0.5, { r: 0.08, matOpts: { metalness: 0.35, roughness: 0.4 } }); const f = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.0), new THREE.MeshStandardMaterial({ map: numTex(n, bg), roughness: 0.5 })); f.position.set(x, 2.6 + h - 1.25, 1.21); D.add(f); };
  blk(0, 3.0, 0xffc93a, '1', '#e0a400'); blk(-4.5, 2.0, 0xd8dde6, '2', '#9aa3b2'); blk(4.5, 1.4, 0xd08a4a, '3', '#a0602a');
  const trophy = (x, y, z, s = 1) => {
    const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); D.add(g);
    const gold = mat(0xffcc2a, { metalness: 0.85, roughness: 0.25 });
    box(g, 0.9, 0.35, 0.9, 0x3a2418, 0, 0.175, 0, { r: 0.04 });
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.5, 12), gold); st.position.y = 0.6; g.add(st);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.18, 0.75, 20), gold); cup.position.y = 1.2; g.add(cup);
    for (const sx of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.05, 8, 14, Math.PI), gold); h.position.set(sx * 0.5, 1.25, 0); h.rotation.z = sx * -Math.PI / 2; g.add(h); }
    g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    return g;
  };
  trophy(-5.3, 4.6, -0.5, 0.95); trophy(-3.7, 4.6, -0.5, 0.95); trophy(3.8, 4.0, -0.5, 0.95); trophy(5.2, 4.0, -0.5, 0.95); trophy(1.45, PODIUM_TOP, -1.1, 0.85);
  // spotlight beams and lights
  const beam = (x, c) => { const m = new THREE.Mesh(new THREE.ConeGeometry(4.2, 26, 24, 1, true), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.05, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); m.position.set(x, 16, 2); m.rotation.z = x * -0.025; D.add(m); return m; };
  S.beams = [beam(0, 0xfff2c0), beam(-9, 0xff9ad8), beam(9, 0x9ad8ff)];
  const sp = new THREE.SpotLight(0xfff0d0, 260, 80, 0.5, 0.5, 1.4); sp.position.set(0, 26, 16); sp.target.position.set(0, 4, -0.5); D.add(sp); D.add(sp.target);
  const fill = new THREE.PointLight(0xc8a0ff, 90, 60, 1.6); fill.position.set(-8, 10, 14); D.add(fill);
  const fill2 = new THREE.PointLight(0xffd0a0, 80, 60, 1.6); fill2.position.set(9, 9, 12); D.add(fill2);
  // confetti
  const CF = []; { const r = rng(5); const cols = [0xff5fa8, 0xffd34d, 0x3ecf8e, 0x2f8fd6, 0xffffff, 0xff7a2f];
    for (let i = 0; i < 90; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.16), new THREE.MeshBasicMaterial({ color: cols[i % cols.length], side: THREE.DoubleSide })); D.add(m); CF.push([m, (r() - 0.5) * 30, r() * 22, (r() - 0.5) * 10 + 2, r() * 6, 1.2 + r() * 1.6]); } }
  S.confetti = (T, k = 1) => CF.forEach(([m, x, y0, z, ph, sp]) => { m.visible = k > 0; const y = 22 - ((y0 + T * sp) % 22); m.position.set(x + Math.sin(T * 1.3 + ph) * 0.8, y, z); m.rotation.set(T * 3 + ph, T * 2.2 + ph, ph); });
  // Duchess
  S.duchess = new Pet({ kind: 'dog', fur: 0xfbf7f2, belly: 0xffffff, ear: 0xf3e6ee, collar: 0xff5fa8, tag: 0xf5c542, scale: 0.6 });
  { const du = S.duchess, puff = (p, r, x, y, z) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), mat(0xffffff, { roughness: 1 })); m.position.set(x, y, z); m.castShadow = true; p.add(m); return m; };
    puff(du.head, 0.72, 0, 1.0, -0.1); for (const e of du.ears) puff(e.g, 0.5, e.s * 0.15, -1.0, 0);
    puff(du.tail, 0.45, 0, 0.8, -0.7); for (const l of du.legs) puff(l, 0.45, 0, -0.8, 0); puff(du.body, 0.95, 0, 0.1, 0.9);
    const bow = new THREE.Group(); bow.position.set(0, 1.62, 0.05); du.head.add(bow);
    for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.5, 4), mat(0xff5fa8)); c.rotation.z = s * Math.PI / 2; c.position.x = s * 0.25; bow.add(c); }
    const tiara = new THREE.Group(); tiara.position.set(0, 1.55, 0.45); du.head.add(tiara);
    const gold = mat(0xffd23a, { metalness: 0.85, roughness: 0.2 });
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.05, 6, 20, Math.PI), gold); band.rotation.x = -0.2; tiara.add(band);
    for (const x of [-0.3, 0, 0.3]) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.08, x === 0 ? 0.36 : 0.24, 6), gold); c.position.set(x, 0.18 + (x === 0 ? 0.08 : 0), 0); tiara.add(c); }
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.07), mat(0xff3a8a, { metalness: 0.3, roughness: 0.1 })); gem.position.set(0, 0.36, 0.04); tiara.add(gem);
    du.root.visible = false; D.add(du.root); }
  const SPK = Array.from({ length: 8 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xfff6c0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 })); D.add(s); return s; });
  S.sparkles = (T, at, k = 1) => SPK.forEach((s, i) => { const ph = (T * 0.9 + i / 8) % 1; const a = i * 2.4 + T * 0.4; s.visible = k > 0; s.position.set(at[0] + Math.cos(a) * 1.6, at[1] + 0.4 + ph * 2.4, at[2] + Math.sin(a) * 0.9); const q = Math.sin(ph * Math.PI); s.scale.setScalar(0.4 * q * k + 0.01); s.material.opacity = 0.6 * q * k; });
  S.places.show = D;

  // ---- the vote stage ----
  const VG = new THREE.Group(); VG.position.set(VOTE[0], 0, VOTE[1]); scene.add(VG);
  box(VG, 30, 60, 1, 0x2f7fe0, -15, 20, -8, { r: 0.05, matOpts: { roughness: 0.9 } });
  box(VG, 30, 60, 1, 0xff8a1f, 15, 20, -8, { r: 0.05, matOpts: { roughness: 0.9 } });
  box(VG, 30, 0.4, 40, 0x2a6ac8, -15, -0.2, 10, { r: 0.02, matOpts: { roughness: 0.9 } });
  box(VG, 30, 0.4, 40, 0xe87410, 15, -0.2, 10, { r: 0.02, matOpts: { roughness: 0.9 } });
  box(VG, 0.5, 60, 1.2, 0xffe11f, 0, 20, -7.9, { r: 0.05 });
  box(VG, 0.5, 0.45, 40, 0xffe11f, 0, -0.18, 10, { r: 0.05 });
  // pattern: soft dots on the backdrops
  { const r = rng(12); for (let i = 0; i < 40; i++) { const side = i % 2 ? 1 : -1; const m = new THREE.Mesh(new THREE.CircleGeometry(0.6 + r() * 1.2, 20), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.12 })); m.position.set(side * (2 + r() * 26), r() * 40, -7.45); VG.add(m); } }
  // BATH: a tub of bubbles with a rubber duck
  const TUB = [-2.75, 2.0];
  { const t = new THREE.Group(); t.position.set(TUB[0], 0, TUB[1]); t.scale.setScalar(0.56); VG.add(t);
    box(t, 5.6, 2.2, 3.2, 0xffffff, 0, 1.3, 0, { r: 0.7, matOpts: { roughness: 0.25 } });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), mat(0xffd23a, { metalness: 0.6, roughness: 0.3 })); f.position.set(sx * 2.3, 0.2, sz * 1.2); t.add(f); }
    const wat = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.1, 2.6), mat(0x8ad0ff, { roughness: 0.1 })); wat.position.y = 2.25; t.add(wat);
    const r = rng(8); S.bubbles = [];
    for (let i = 0; i < 26; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.3 + r() * 0.35, 14, 10), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.15, transparent: true, opacity: 0.92, clearcoat: 1 })); b.position.set((r() - 0.5) * 4.8, 2.35 + r() * 0.5, (r() - 0.5) * 2.4); t.add(b); S.bubbles.push([b, b.position.y, r() * 6]); }
    const duck = new THREE.Group(); duck.position.set(1.7, 2.45, 0.9); duck.scale.setScalar(2.2); t.add(duck); S.duck = duck;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), mat(0xffd21f)); b.scale.set(1.25, 0.8, 1); duck.add(b);
    const hd = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), mat(0xffd21f)); hd.position.set(0, 0.17, 0.12); duck.add(hd);
    const bk = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 10), mat(0xff7a1a)); bk.rotation.x = Math.PI / 2; bk.position.set(0, 0.16, 0.25); duck.add(bk);
    for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), mat(0x111111)); e.position.set(sx * 0.05, 0.21, 0.21); duck.add(e); }
    t.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  }
  S.TUB = [VOTE[0] + TUB[0], TUB[1] + VOTE[1]];
  // SIT: a dog treat (a bone biscuit) floating with a glow
  { const bone = new THREE.Group(); bone.position.set(1.15, 0.75, 3.9); bone.scale.setScalar(0.7); VG.add(bone); S.bone = bone;
    const bm = mat(0xd9a05a, { roughness: 0.7 });
    box(bone, 1.6, 0.42, 0.3, 0xd9a05a, 0, 0, 0, { r: 0.15, material: bm });
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const k = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 10), bm); k.position.set(sx * 0.82, sy * 0.2, 0); bone.add(k); }
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xffe9a0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.45 })); gl.scale.setScalar(2.6); bone.add(gl);
  }
  const vk = new THREE.PointLight(0xffffff, 110, 70, 1.4); vk.position.set(0, 14, 18); VG.add(vk);
  S.places.vote = VG;

  const reset0 = S.reset;
  S.reset = () => { reset0(); S.stink(null, 0, 0); S.spray(null, 0); S.maxMud(false); S.socks(0); S.duchess.root.visible = false; S.confetti(0, 0); S.sparkles(0, [0, 0, 0], 0); S.mess(S.dog, true); S.mess(S.dog2, true); S.dog.root.rotation.set(0, 0, 0); S.dog2.root.rotation.set(0, 0, 0); };
  S.reset();
  return S;
}
