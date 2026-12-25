// Sets for "Pepper's 30-Day Glow-Up: Day 2" (the bath). Day 1's house, show stage and vote stage (imported), plus:
//  - the loop clue: a yellow rubber duck tucked in Pepper's bed from the first shot (S.bedDuck), the one Lily squeaks;
//    a copy for Lily's hand (S.handDuck) and one that floats in the tub (S.tubDuck);
//  - the bathroom (BATH): blue and white tiles, a white tub with gold feet and a tap, a shelf of shampoo bottles, a
//    towel rack, a round mirror, a window, a door frame on the right and a bath mat;
//  - water: the tap's stream, a spray when Pepper shakes (S.wspray), drips off a character (S.drips), the tub's water
//    level and its bubbles (S.tubFill), foam on Pepper (S.foam), a skinny wet Pepper (S.wet) and the clean fluffy
//    Pepper (S.fluffy, with sparkles);
//  - the Day 3 vote: HAIRCUT on the blue half (a big pair of scissors and a comb) and SIT on the orange half (Day 1's
//    bone treat).
import * as THREE from 'three';
import { box, mat, canvasTex, rng, clamp, lerp, glowSprite } from '/src/lib.js';
import { makeHome as makeHome1, TABLE, TTOP, SEATS, DADP, DOGP, HEAD, SHOW, VOTE, PODIUM_TOP } from '../glowup1/sets.js';
export { TABLE, TTOP, SEATS, DADP, DOGP, HEAD, SHOW, VOTE, PODIUM_TOP };

export const BATH = [-1400, -1400];   // the bathroom: back wall at z -6, the tub in front of it centred at x 0; a door on the right wall, a front wall at z +16
export const TUBP = [BATH[0], BATH[1] - 1.6];   // the middle of the tub (out from the wall, so there's room to shoot from behind it)
export const TUB_RIM = 2.45;                    // the top of the tub's rim
const GLOW = glowSprite();
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// a rubber duck about 1 unit long, facing +z
function rubberDuck(parent, s = 1) {
  const d = new THREE.Group(); d.scale.setScalar(s); parent.add(d);
  const y = mat(0xffd21f, { roughness: 0.35 });
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 14), y); b.scale.set(1.0, 0.72, 1.25); d.add(b);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.32, 10), y); tail.position.set(0, 0.2, -0.52); tail.rotation.x = -2.2; d.add(tail);
  const hd = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 12), y); hd.position.set(0, 0.42, 0.28); d.add(hd);
  const bk = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.08, 0.24), mat(0xff7a1a, { roughness: 0.4 })); bk.position.set(0, 0.38, 0.6); d.add(bk);
  const bk2 = bk.clone(); bk2.position.y = 0.33; bk2.scale.set(0.9, 0.7, 0.9); d.add(bk2);
  for (const sx of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), mat(0x111111)); e.position.set(sx * 0.12, 0.5, 0.5); d.add(e);
    const w = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), y); w.scale.set(0.4, 0.6, 1); w.position.set(sx * 0.4, 0.05, -0.05); d.add(w);
  }
  d.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return d;
}
const tileTex = (a, b) => canvasTex(256, 256, (g, w, h) => {
  const n = 4; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * w / n, j * h / n, w / n, h / n); }
  g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 5; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * w / n, 0); g.lineTo(i * w / n, h); g.stroke(); g.beginPath(); g.moveTo(0, i * h / n); g.lineTo(w, i * h / n); g.stroke(); }
});
const labelTex = (t, bg, fg) => canvasTex(128, 192, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = '900 34px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, h / 2); });

export function makeHome() {
  const S = makeHome1();
  const scene = S.scene;

  // ---- the loop clue: the duck in Pepper's bed ----
  S.bedDuck = rubberDuck(scene, 0.75); S.bedDuck.position.set(DOGP[0] - 1.2, 1.12, DOGP[1] + 0.6); S.bedDuck.rotation.set(0.05, 0.3, 0.08);
  S.handDuck = rubberDuck(scene, 0.75); S.handDuck.visible = false;
  // put a duck in a character's right hand
  S.duckIn = (c, on = true) => {
    S.handDuck.visible = on; if (!on) return;
    const v = S.hand(c, true, 1.95); S.handDuck.position.copy(v); S.handDuck.position.y += 0.1; S.handDuck.rotation.set(0, c.root.rotation.y, 0);
  };

  // ---- the bathroom ----
  const G = new THREE.Group(); G.position.set(BATH[0], 0, BATH[1]); scene.add(G);
  { const fl = new THREE.Mesh(new THREE.BoxGeometry(40, 0.4, 30), new THREE.MeshStandardMaterial({ map: tileTex('#e8f4ff', '#ffffff'), roughness: 0.35 }));
    fl.material.map.wrapS = fl.material.map.wrapT = THREE.RepeatWrapping; fl.material.map.repeat.set(8, 6); fl.position.set(0, -0.2, 6); fl.receiveShadow = true; G.add(fl); }
  const wallM = () => { const m = new THREE.MeshStandardMaterial({ map: tileTex('#7ec8f0', '#a8dcf8'), roughness: 0.4 }); m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping; return m; };
  { const m = wallM(); m.map.repeat.set(8, 3.6); const wb = new THREE.Mesh(new THREE.BoxGeometry(40, 18, 0.6), m); wb.position.set(0, 9, -6.3); wb.receiveShadow = true; G.add(wb); }
  { const m = wallM(); m.map.repeat.set(6, 3.6); const wl = new THREE.Mesh(new THREE.BoxGeometry(0.6, 18, 30), m); wl.position.set(-11, 9, 8); wl.receiveShadow = true; G.add(wl); }
  { const m = wallM(); m.map.repeat.set(6, 3.6); const wr = new THREE.Mesh(new THREE.BoxGeometry(0.6, 18, 30), m); wr.position.set(13, 9, 8); G.add(wr); }
  box(G, 40, 0.5, 0.7, 0xffffff, 0, 6.2, -5.9, { r: 0.1 });                       // a white tile trim
  { const m = wallM(); m.map.repeat.set(8, 3.6); const wf = new THREE.Mesh(new THREE.BoxGeometry(40, 18, 0.6), m); wf.position.set(0, 9, 16.3); G.add(wf);
    box(G, 40, 0.5, 0.7, 0xffffff, 0, 6.2, 15.9, { r: 0.1 });
    box(G, 3.6, 4.4, 0.3, 0xffffff, -4.0, 9.8, 15.85, { r: 0.08 }); const pic = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 3.8), new THREE.MeshStandardMaterial({ map: canvasTex(256, 320, (g, w, h) => { g.fillStyle = '#ffe7a8'; g.fillRect(0, 0, w, h); g.font = '200px Noto Color Emoji'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🐾', w / 2, h / 2); }) }));
    pic.position.set(-4.0, 9.8, 15.68); pic.rotation.y = Math.PI; G.add(pic);
    for (let i = 0; i < 3; i++) { const hk = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), mat(0xffd23a, { metalness: 0.7, roughness: 0.3 })); hk.position.set(4 + i * 1.6, 8.2, 15.9); G.add(hk); }
    box(G, 1.2, 3.0, 0.3, 0x7ad8ff, 4.0, 6.6, 15.8, { r: 0.12 }); box(G, 1.2, 2.6, 0.3, 0xffd34d, 5.6, 6.8, 15.8, { r: 0.12 }); }
  // the door on the right wall (an open doorway with a frame)
  box(G, 0.9, 9, 0.5, 0xffffff, 12.6, 4.5, 4.0, { r: 0.08 }); box(G, 0.9, 9, 0.5, 0xffffff, 12.6, 4.5, 9.4, { r: 0.08 }); box(G, 0.9, 0.6, 5.9, 0xffffff, 12.6, 9.0, 6.7, { r: 0.08 });
  box(G, 0.4, 8.6, 5.0, 0xf6e3c4, 12.75, 4.3, 6.7, { r: 0.02 });                   // the hall seen through it
  // the tub: white, gold feet, a chrome tap with a stream
  const T = new THREE.Group(); T.position.set(0, 0, -1.6); G.add(T);
  box(T, 9.6, 0.5, 4.6, 0xffffff, 0, 0.7, 0, { r: 0.25, matOpts: { roughness: 0.18 } });           // the bottom
  for (const sz of [-1, 1]) box(T, 9.6, 2.0, 0.5, 0xffffff, 0, 1.45, sz * 2.05, { r: 0.24, matOpts: { roughness: 0.18 } });
  for (const sx of [-1, 1]) box(T, 0.5, 2.0, 4.6, 0xffffff, sx * 4.55, 1.45, 0, { r: 0.24, matOpts: { roughness: 0.18 } });
  box(T, 8.6, 0.06, 3.6, 0xdff0fa, 0, 0.97, 0, { r: 0.02, matOpts: { roughness: 0.2 } });        // the inside floor
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), mat(0xffd23a, { metalness: 0.7, roughness: 0.3 })); f.position.set(sx * 4.0, 0.36, sz * 1.8); T.add(f); }
  const chrome = mat(0xe6edf5, { metalness: 0.9, roughness: 0.15 });
  { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 2.2, 14), chrome); p.position.set(-4.2, 3.4, -2.0); T.add(p);
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.3, 14), chrome); sp.rotation.x = Math.PI / 2; sp.position.set(-4.2, 4.4, -1.45); T.add(sp);
    for (const sx of [-0.8, 0.8]) { const k = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.2, 12), mat(sx < 0 ? 0xff5a4a : 0x2f8fd6, { roughness: 0.3 })); k.position.set(-4.2 + sx, 3.6, -2.1); T.add(k); } }
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 2.0, 12, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xbfe8ff, roughness: 0.05, transparent: true, opacity: 0.75, transmission: 0.3 }));
  stream.position.set(-4.2, 3.3, -0.85); T.add(stream); S.stream = stream;
  const water = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.12, 3.4), new THREE.MeshPhysicalMaterial({ color: 0x8ad0ff, roughness: 0.05, transparent: true, opacity: 0.85, clearcoat: 1 }));
  water.position.set(0, 1.6, 0); T.add(water);
  const r = rng(21); const BUB = [];
  for (let i = 0; i < 34; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.32 + r() * 0.42, 14, 10), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.15, transparent: true, opacity: 0.94, clearcoat: 1 })); b.position.set((r() - 0.5) * 8.0, 0, (r() - 0.5) * 3.0); T.add(b); BUB.push([b, r() * 6, 0.7 + r() * 0.6]); }
  S.tubDuck = rubberDuck(T, 0.8); S.tubDuck.visible = false;
  // k: water level 0..1; bub: bubbles 0..1
  S.tubFill = (k, bub, Tm = 0) => {
    water.visible = k > 0.02; water.position.y = 1.0 + 1.35 * k;
    BUB.forEach(([b, ph, sc]) => { b.visible = bub > 0.02; b.position.y = water.position.y + 0.15 + 0.08 * Math.sin(Tm * 2.2 + ph); b.scale.setScalar(sc * clamp(bub * 1.4 - ph / 12)); });
    S.tubDuck.position.y = water.position.y + 0.3;
  };
  S.tubWaterY = () => BATH && (water.position.y);
  T.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  // a shelf with shampoo bottles, a towel rack, a round mirror, a window, a bath mat, a plant
  box(G, 5, 0.3, 1.2, 0xffffff, -7.4, 6.8, -5.5, { r: 0.08 });
  [['#ff7ab0', 'DOG\nWASH'], ['#7a5cff', ''], ['#3ecf8e', ''], ['#ffd34d', '']].forEach(([c, t], i) => {
    const h = 1.5 - (i % 2) * 0.4; const b = box(G, 0.75, h, 0.6, c, -9.0 + i * 1.1, 6.95 + h / 2, -5.4, { r: 0.2 });
    if (i === 0) { const lb = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.9), new THREE.MeshStandardMaterial({ map: labelTex('🐶', '#ffffff', '#ff7ab0') })); lb.position.set(-9.0, 7.7, -5.08); G.add(lb); }
    const cap = box(G, 0.4, 0.25, 0.4, 0xffffff, -9.0 + i * 1.1, 6.95 + h + 0.12, -5.4, { r: 0.1 });
  });
  box(G, 0.3, 0.3, 4.4, 0xd8dde6, -10.4, 7.0, 3.0, { r: 0.12, matOpts: { metalness: 0.7, roughness: 0.25 } });
  { const tw = box(G, 0.4, 3.6, 3.6, 0xff8ab8, -10.35, 5.3, 3.0, { r: 0.18 }); S.towel = tw;
    for (let i = 0; i < 3; i++) box(G, 0.45, 0.25, 3.62, 0xffffff, -10.33, 4.2 + i * 0.35, 3.0, { r: 0.08 }); }
  { const m = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.0, 0.3, 40), mat(0xffd23a, { metalness: 0.6, roughness: 0.3 })); m.rotation.x = Math.PI / 2; m.position.set(6.0, 10.5, -5.95); G.add(m);
    const gl = new THREE.Mesh(new THREE.CircleGeometry(1.75, 40), new THREE.MeshStandardMaterial({ color: 0xcfe8f8, metalness: 0.9, roughness: 0.05 })); gl.position.set(6.0, 10.5, -5.78); G.add(gl); }
  { box(G, 4.6, 4.2, 0.4, 0xffffff, -2.0, 11.5, -5.95, { r: 0.08 }); const sky = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 3.6), new THREE.MeshBasicMaterial({ color: 0xa8e0ff })); sky.position.set(-2.0, 11.5, -5.72); G.add(sky);
    box(G, 0.15, 3.6, 0.1, 0xffffff, -2.0, 11.5, -5.68); box(G, 4.0, 0.15, 0.1, 0xffffff, -2.0, 11.5, -5.68); }
  box(G, 6, 0.08, 3.4, 0x6ad0a8, 0.5, 0.04, 3.4, { r: 0.04 });                       // the bath mat
  { const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.55, 1.2, 14), mat(0xffffff)); pot.position.set(-9.6, 0.6, -4.5); G.add(pot);
    for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.6, 10, 8), mat(0x3ecf6e)); l.scale.set(0.45, 1.4, 0.45); l.position.set(-9.6 + Math.cos(i) * 0.35, 1.9 + (i % 2) * 0.4, -4.5 + Math.sin(i) * 0.35); l.rotation.z = Math.cos(i) * 0.4; G.add(l); } }
  const bl = new THREE.PointLight(0xfff4e6, 95, 70, 1.4); bl.position.set(2, 15, 12); G.add(bl);
  const bl2 = new THREE.PointLight(0xc8e8ff, 60, 50, 1.6); bl2.position.set(-8, 9, 6); G.add(bl2);
  G.traverse((o) => { if (o.isMesh && !o.castShadow) o.receiveShadow = true; });
  S.places.bath = G;

  // ---- water spray (Pepper shakes) ----
  const WM = new THREE.MeshPhysicalMaterial({ color: 0x9ad8ff, roughness: 0.05, transparent: true, opacity: 0.85, clearcoat: 1 });
  const WD = Array.from({ length: 56 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), WM); m.visible = false; scene.add(m); return m; });
  const wr = rng(91); const WV = WD.map(() => { const a = wr() * Math.PI * 2; const sp = 3 + wr() * 6; return [Math.cos(a) * sp, 1.5 + wr() * 4.5, Math.sin(a) * sp, 0.6 + wr() * 1.0]; });
  S.wspray = (at, age, bias = null) => WD.forEach((m, i) => {
    let [vx, vy, vz, sc] = WV[i]; if (bias && i % 2) { vx = bias[0] * (3 + (i % 5)); vz = bias[1] * (3 + (i % 5)); }
    const t = age - (i % 7) * 0.035;
    if (!at || t < 0 || t > 1.1) { m.visible = false; return; }
    const y = at.y + vy * t - 9.8 * t * t; if (y < 0.05) { m.visible = false; return; }
    m.visible = true; m.position.set(at.x + vx * t, y, at.z + vz * t); m.scale.setScalar(sc);
  });
  // drips falling off a character, and a few beads stuck on them
  const DR = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), WM); m.scale.set(1, 1.5, 1); m.visible = false; scene.add(m); return m; });
  S.drips = (c, Tm, on = true) => DR.forEach((m, i) => {
    if (!c || !on) { m.visible = false; return; }
    c.root.updateMatrixWorld(true);
    const v = new THREE.Vector3(((i * 37) % 10) / 10 - 0.5, 0, ((i * 53) % 10) / 10 - 0.5);
    const hp = new THREE.Vector3(); c.head.getWorldPosition(hp);
    const f = (Tm * 0.9 + i / DR.length) % 1;
    m.visible = true; m.position.set(hp.x + v.x * 1.6, hp.y - 0.2 - f * (hp.y - 0.2), hp.z + v.z * 1.0 + 0.4);
  });
  const BEADS = [];
  const bead = (p, x, y, z) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), WM); m.position.set(x, y, z); m.visible = false; p.add(m); BEADS.push(m); };
  { const mx = S.max; bead(mx.head, 0.5, 1.2, 0.62); bead(mx.head, -0.45, 0.6, 0.62); bead(mx.head, 0.1, 1.6, 0.5); bead(mx.torso, -0.4, 1.1, 0.52); bead(mx.torso, 0.45, 0.5, 0.52); bead(mx.torso, 0, 1.4, 0.52); }
  S.maxWet = (on) => BEADS.forEach((m) => { m.visible = on; });

  // ---- Pepper: foam, wet-and-skinny, clean-and-fluffy ----
  const addPuffs = (pet, color, n, seed, rad) => {
    const out = []; const rr = rng(seed);
    const parts = [[pet.body, [0.95, 0.85, 1.4], 0.1], [pet.head, [0.95, 0.95, 0.85], 0.1]];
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
  const FOAM = addPuffs(S.dog, 0xffffff, 26, 4, 0.42);
  const FLUFF = addPuffs(S.dog, 0xb07a48, 30, 9, 0.55), FLUFF2 = addPuffs(S.dog2, 0xb07a48, 30, 9, 0.55);
  S.foam = (k) => FOAM.forEach((m, i) => { m.visible = k > i / FOAM.length; m.scale.setScalar(clamp(k * FOAM.length - i) * 1.0); });
  S.wet = (k) => { const b = S.dog.body; b.scale.set(1 - 0.28 * k, 1 - 0.12 * k, 1); S.dog.head.scale.set(1 - 0.12 * k, 1, 1); };
  const SPK = Array.from({ length: 9 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xfff6c0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 })); scene.add(s); return s; });
  S.fluffy = (k, Tm = 0) => {
    FLUFF.forEach((m) => { m.visible = k > 0.01; m.scale.setScalar(k); }); FLUFF2.forEach((m) => { m.visible = k > 0.01; m.scale.setScalar(k); });
    if (k <= 0.01) { SPK.forEach((s) => { s.visible = false; }); return; }
    S.dog.root.updateMatrixWorld(true); const c = new THREE.Vector3(0, 0.6, 0); S.dog.body.localToWorld(c);
    SPK.forEach((s, i) => { const ph = (Tm * 0.8 + i / 9) % 1, a = i * 2.3 + Tm * 0.5; s.visible = true; s.position.set(c.x + Math.cos(a) * 1.3, c.y + ph * 1.8 - 0.2, c.z + Math.sin(a) * 1.0); const q = Math.sin(ph * Math.PI); s.scale.setScalar(0.45 * q + 0.01); s.material.opacity = 0.75 * q * k; });
  };

  // ---- the Day 3 vote: HAIRCUT (blue half) and SIT (orange half) ----
  const VG = S.places.vote;
  S.duck.parent.visible = false;   // Day 1's tub
  const SC = new THREE.Group(); SC.position.set(-3.75, 1.9, 3.4); SC.rotation.z = -0.35; SC.scale.setScalar(0.9); VG.add(SC); S.scissors = SC;
  { const steel = mat(0xe6edf5, { metalness: 0.9, roughness: 0.15 }), red = mat(0xff4a5a, { roughness: 0.4 });
    for (const s of [-1, 1]) {
      const arm = new THREE.Group(); arm.rotation.z = s * 0.28; SC.add(arm); arm.userData.s = s;
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.4, 0.08), steel); bl.position.set(0, 1.25, 0.05 * s); arm.add(bl);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.4, 4), steel); tip.position.set(0, 2.6, 0.05 * s); arm.add(tip);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.12, 10, 24), red); ring.position.set(s * 0.32, -0.55, 0); arm.add(ring);
    }
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.3, 10), mat(0xffd23a, { metalness: 0.8, roughness: 0.2 })); pin.rotation.x = Math.PI / 2; SC.add(pin);
    SC.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  }
  S.snip = (Tm) => SC.children.forEach((a) => { if (a.userData.s) a.rotation.z = a.userData.s * (0.08 + 0.22 * Math.abs(Math.sin(Tm * 5))); });
  const CB = new THREE.Group(); CB.position.set(-1.6, 0.3, 4.6); CB.rotation.set(-Math.PI / 2, 0, 0.35); VG.add(CB); S.comb = CB;
  box(CB, 2.2, 0.35, 0.12, 0x7a5cff, 0, 0.3, 0, { r: 0.06 }); for (let i = 0; i < 12; i++) box(CB, 0.07, 0.5, 0.1, 0x7a5cff, -1.0 + i * 0.18, -0.05, 0);

  const reset1 = S.reset;
  S.reset = () => {
    reset1(); S.wspray(null, 0); S.drips(null, 0, false); S.maxWet(false); S.foam(0); S.wet(0); S.fluffy(0); S.handDuck.visible = false;
    S.bedDuck.visible = true; S.tubDuck.visible = false; S.tubFill(0, 0); S.stream.visible = false;
  };
  S.reset();
  return S;
}
