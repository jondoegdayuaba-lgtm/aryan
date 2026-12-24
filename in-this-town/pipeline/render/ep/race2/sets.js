// Sets for "Pick Your Racer #2: Candy Obby" (the same six racers as #1, a new course made of sweets over a chocolate river).
// The course runs east (+x) at y 0, on frosted cake platforms held up by candy-cane pillars standing in the river:
// the start (gate at x 12), two lollipop spinners (x 50 and 68), four wobbly jelly blocks with gaps between (x 84..105),
// the donut run (x 108..136: giant donuts roll down it), the gumball cannon (a giant gumball machine on its own island at
// x 148, z +17, firing across the course), the candy-cane bridge (x 160..176, it cracks and breaks in the middle), and the
// finish platform (the line at x 180, the podium and the golden crown at x 194). Far off: candy hills, lollipop trees,
// candy canes and gumdrops on the river banks.
import * as THREE from 'three';
import { box, mat, geo, canvasTex, rng, clamp, lerp, smooth, glowSprite } from '/src/lib.js';
import { Character } from '/src/char.js';
import * as K from '/src/kit.js';
import { COLORS, NAMES, ORDER } from '../race1/sets.js';
export { COLORS, NAMES, ORDER };

export const LANES = [-6.5, -3.9, -1.3, 1.3, 3.9, 6.5];
export const START = 12, SPIN1 = 50, SPIN2 = 68, SPIN_R = 8.5, JX = [84, 91, 98, 105], JTOP = 1.0, DON0 = 108, DON1 = 136,
  CAN = [148, 17], BR0 = 160, BRM = 168, BR1 = 176, FIN0 = 176, FINISH = 180, POD = 194, RIVER = -8;

const dk = (c, k) => K.shadeHex(c, k);
const LOOK = {
  blaze: { roblox: true, skin: 0xf0c09a, hair: 0x2a1a12, hairStyle: 'messy', shirt: COLORS.blaze, pants: dk(COLORS.blaze, 0.45), sneakers: 0xffffff, sole: COLORS.blaze,
    hat: 'headband', hatColor: 0xffffff, scale: 0.72 },
  pickle: { roblox: true, skin: 0xc68a5e, hair: 0x1f1a18, hairStyle: 'short', shirt: COLORS.pickle, pants: dk(COLORS.pickle, 0.45), sneakers: 0xffffff, sole: COLORS.pickle,
    hat: 'beanie', hatColor: dk(COLORS.pickle, 0.75), scale: 0.7 },
  splash: { roblox: true, skin: 0x9c6a45, hair: 0x1a1412, hairStyle: 'short', shirt: COLORS.splash, pants: dk(COLORS.splash, 0.45), sneakers: 0xffffff, sole: COLORS.splash,
    hat: 'cap', hatColor: 0x1d4fb0, scale: 0.72 },
  sunny: { roblox: true, skin: 0xf3c9a2, hair: 0x8a4a22, hairStyle: 'pigtails', shirt: COLORS.sunny, pants: dk(COLORS.sunny, 0.5), sneakers: 0xffffff, sole: 0xff5c8a,
    hat: 'bow', hatColor: 0xff5c8a, scale: 0.68 },
  grape: { roblox: true, skin: 0xe8b894, hair: 0x3a2416, hairStyle: 'messy', shirt: COLORS.grape, pants: dk(COLORS.grape, 0.45), sneakers: 0xffffff, sole: COLORS.grape,
    hat: 'tophat', hatColor: 0x4a1f8a, scale: 0.7 },
  tango: { roblox: true, skin: 0xf0c8a8, hair: 0xc85a1a, hairStyle: 'messy', shirt: COLORS.tango, pants: dk(COLORS.tango, 0.45), sneakers: 0xffffff, sole: COLORS.tango,
    hat: 'helmet', hatColor: 0xffb020, scale: 0.7 },
};

// the course height at x (where there is floor), or null over a gap
export const floorY = (x, z = 0) => {
  if (x >= BR0 && x < BR1) return Math.abs(z) < 2.2 ? 0 : null;
  if (Math.abs(z) > 9.2) return null;
  if (x < 81) return 0;
  if (x < DON0) { for (const j of JX) if (Math.abs(x - j) < 2.5) return JTOP; return null; }
  if (x < BR0) return 0;
  if (x >= FIN0) return 0;
  return null;
};

const stripeTex = (a, b, n = 8, diag = false) => canvasTex(256, 64, (g, w, h) => {
  g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b;
  for (let i = -2; i < n + 2; i++) { const x = i * w / n; g.beginPath(); if (diag) { g.moveTo(x, 0); g.lineTo(x + w / n / 2, 0); g.lineTo(x + w / n / 2 + h * 0.8, h); g.lineTo(x + h * 0.8, h); } else { g.rect(x, 0, w / n / 2, h); } g.fill(); }
});
const frostTex = (base = '#ffb3d6', seed = 4) => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  const r = rng(seed), cols = ['#ffffff', '#ffe14a', '#4ad8ff', '#7aff8a', '#ff5a5a', '#b77aff'];
  for (let i = 0; i < 420; i++) { g.save(); g.translate(r() * w, r() * h); g.rotate(r() * Math.PI); g.fillStyle = cols[i % cols.length]; g.beginPath(); g.roundRect(-7, -2.5, 14, 5, 2.5); g.fill(); g.restore(); }
  g.fillStyle = 'rgba(255,255,255,0.55)'; for (let k = 1; k < 6; k++) g.fillRect(0, k * h / 6 - 2, w, 4);
}, { repeat: [6, 1] });
const checkTex = (n = 8, m = 2) => canvasTex(256, 64, (g, w, h) => { for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { g.fillStyle = (i + j) % 2 ? '#111' : '#fafafa'; g.fillRect(i * w / n, j * h / m, w / n + 1, h / m + 1); } });
const swirlTex = (a, b) => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = a; g.beginPath(); g.arc(128, 128, 126, 0, 6.3); g.fill();
  g.strokeStyle = b; g.lineWidth = 22; g.lineCap = 'round'; g.beginPath();
  for (let t = 0; t < 26; t += 0.05) { const r = t * 4.6; const x = 128 + Math.cos(t) * r, y = 128 + Math.sin(t) * r; if (t === 0) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 10; g.beginPath(); g.arc(128, 128, 118, 3.6, 4.6); g.stroke();
});
const choco = () => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#6a3a1c'; g.fillRect(0, 0, w, h);
  const r = rng(7);
  for (let i = 0; i < 46; i++) { g.strokeStyle = r() < 0.5 ? 'rgba(150,90,48,0.35)' : 'rgba(70,36,14,0.35)'; g.lineWidth = 10 + r() * 16; g.lineCap = 'round'; g.beginPath();
    const x = r() * w, y = r() * h, R = 20 + r() * 50; g.arc(x, y, R, r() * 6, r() * 6 + 2.5 + r() * 2); g.stroke(); }
  g.strokeStyle = 'rgba(255,220,180,0.18)'; g.lineWidth = 4; for (let i = 0; i < 18; i++) { const x = r() * w, y = r() * h; g.beginPath(); g.arc(x, y, 30 + r() * 40, 3.6, 4.8); g.stroke(); }
}, { repeat: [60, 6] });
const signT = (text, bg, fg, w = 1024, h = 220, px = 150) => canvasTex(w, h, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 14; g.strokeRect(10, 10, w - 20, h - 20);
  g.font = `900 ${px}px Montserrat`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fg; g.fillText(text, w / 2, h / 2 + 6);
});
const crackTex = () => canvasTex(256, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.strokeStyle = '#2a1408'; g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(128, 0); g.lineTo(110, 50); g.lineTo(150, 95); g.lineTo(112, 140); g.lineTo(146, 190); g.lineTo(124, 256); g.stroke();
  g.lineWidth = 5; g.beginPath(); g.moveTo(150, 95); g.lineTo(196, 80); g.moveTo(112, 140); g.lineTo(66, 160); g.stroke();
});

// a cake platform: frosting on top, chocolate cake sides with a cream layer, a white rim, candy-cane pillars into the river
function slab(p, x0, x1, z0 = -9.2, z1 = 9.2, top = '#ffb3d6', seed = 4) {
  const g = new THREE.Group(); p.add(g);
  const w = x1 - x0, d = z1 - z0, cake = mat(0x7a4424, { roughness: 0.8 });
  const fm = new THREE.MeshStandardMaterial({ map: frostTex(top, seed), roughness: 0.6 }); fm.map.repeat.set(Math.max(1, w / 9), 1);
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, 2.4, d), [cake, cake, fm, cake, cake, cake]);
  m.position.set((x0 + x1) / 2, -1.2, (z0 + z1) / 2); m.receiveShadow = true; m.castShadow = true; g.add(m);
  box(g, w + 0.05, 0.4, d + 0.05, 0xfff3e0, (x0 + x1) / 2, -1.25, (z0 + z1) / 2, { r: 0.05 });
  for (const z of [z0, z1]) box(g, w, 0.4, 0.4, 0xffffff, (x0 + x1) / 2, -0.05, z, { r: 0.12 });
  // drips of frosting over the sides
  const r = rng(seed + 9), dm = mat(new THREE.Color(top).getHex(), { roughness: 0.5 });
  for (let i = 0; i < Math.floor(w / 2.4); i++) for (const z of [z0, z1]) { const L = 0.4 + r() * 0.9; box(g, 0.7, L, 0.25, 0, x0 + 1 + i * 2.4 + r() * 0.8, -L / 2, z + (z > 0 ? 0.1 : -0.1), { r: 0.12, material: dm }); }
  // pillars down into the chocolate
  const pm = new THREE.MeshStandardMaterial({ map: stripeTex('#ffffff', '#e8323a', 6, true), roughness: 0.4 }); pm.map.repeat.set(1, 4);
  for (let x = x0 + 3; x < x1 - 1; x += 9) for (const z of [z0 + 2.5, z1 - 2.5]) {
    const c = new THREE.Mesh(geo('r2pil', () => new THREE.CylinderGeometry(0.8, 0.8, 7, 14)), pm); c.position.set(x, -2.4 - 3.4, z); g.add(c); }
  return g;
}

export function makeCandy() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { top: 0x4fa8ff, bottom: 0xffe2f3, fog: 0xffe6f4, near: 200, far: 1300, sun: 2.8, hemi: 1.4, shadow: 46 }));

  // ---- the chocolate river and its candy banks ----
  { const tex = choco();
    S.riverM = new THREE.MeshStandardMaterial({ map: tex, color: 0xffffff, roughness: 0.18, metalness: 0.1, emissive: new THREE.Color(0x2a1206), emissiveIntensity: 0.3 });
    const riv = new THREE.Mesh(new THREE.PlaneGeometry(1400, 140), S.riverM); riv.rotation.x = -Math.PI / 2; riv.position.set(100, RIVER, 0); riv.receiveShadow = true; scene.add(riv);
    S.riverFlow = (T) => { tex.offset.set(T * 0.05, 0); };
    // the banks: mint-green candy ground with hills, lollipop trees, candy canes, gumdrops
    for (const side of [-1, 1]) {
      const bank = new THREE.Mesh(new THREE.PlaneGeometry(1400, 600), mat(side > 0 ? 0x9cf0c4 : 0xbdf2a8, { roughness: 0.9 })); bank.rotation.x = -Math.PI / 2; bank.position.set(100, RIVER + 0.3, side * 370); scene.add(bank);
      const lip = box(scene, 1400, 1.4, 3, 0xffffff, 100, RIVER + 0.5, side * 70, { r: 0.6 }); lip.receiveShadow = false;
    }
    const r = rng(17), hillC = [0xffb3d6, 0xffe680, 0xb3f0ff, 0xd6b3ff, 0xffc7a0];
    for (let i = 0; i < 26; i++) { const side = i % 2 ? 1 : -1, s = 18 + r() * 30;
      const h = new THREE.Mesh(geo('r2hill', () => new THREE.SphereGeometry(1, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2)), mat(hillC[i % hillC.length], { roughness: 0.7 }));
      h.scale.set(s, s * (0.5 + r() * 0.4), s); h.position.set(-120 + r() * 460, RIVER, side * (110 + r() * 130)); scene.add(h); }
    const lolly = (x, z, s, c1, c2) => { const g = new THREE.Group(); g.position.set(x, RIVER, z); g.scale.setScalar(s); scene.add(g);
      const st = new THREE.Mesh(geo('r2stick', () => new THREE.CylinderGeometry(0.35, 0.35, 10, 10)), mat(0xffffff)); st.position.y = 5; g.add(st);
      const d = new THREE.Mesh(geo('r2disc', () => new THREE.CylinderGeometry(3.2, 3.2, 0.9, 32)), [mat(c1), new THREE.MeshStandardMaterial({ map: swirlTex(HEXs(c1), HEXs(c2)), roughness: 0.3 }), new THREE.MeshStandardMaterial({ map: swirlTex(HEXs(c1), HEXs(c2)), roughness: 0.3 })]);
      d.rotation.x = Math.PI / 2; d.position.y = 12.5; g.add(d); return g; };
    const cane = (x, z, s) => { const g = new THREE.Group(); g.position.set(x, RIVER, z); g.scale.setScalar(s); scene.add(g);
      const cm = new THREE.MeshStandardMaterial({ map: stripeTex('#ffffff', '#e8323a', 6, true), roughness: 0.35 }); cm.map.repeat.set(1, 5);
      const st = new THREE.Mesh(geo('r2cane', () => new THREE.CylinderGeometry(0.7, 0.7, 14, 14)), cm); st.position.y = 7; g.add(st);
      const hk = new THREE.Mesh(geo('r2hook', () => new THREE.TorusGeometry(2, 0.7, 12, 24, Math.PI)), cm); hk.position.set(2, 14, 0); g.add(hk); return g; };
    const gum = (x, z, s, c) => { const m = new THREE.Mesh(geo('r2gum', () => new THREE.SphereGeometry(1, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2)), mat(c, { roughness: 0.25 })); m.scale.set(s, s * 1.2, s); m.position.set(x, RIVER, z); scene.add(m); };
    const lc = [[0xff5a8a, 0xffffff], [0x4ad8ff, 0xffffff], [0xffe14a, 0xff7a2a], [0x9a5aff, 0xffb3f0], [0x5aff8a, 0xffffff]];
    for (let i = 0; i < 34; i++) { const side = i % 2 ? 1 : -1, x = -60 + i * 9 + r() * 6, z = side * (76 + r() * 50);
      const k = i % 3; if (k === 0) lolly(x, z, 0.9 + r() * 0.7, ...lc[i % lc.length]); else if (k === 1) cane(x, z, 0.8 + r() * 0.6); else gum(x, z, 3 + r() * 3, hillC[(i * 3) % hillC.length]); }
    // puffy clouds
    for (let i = 0; i < 22; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: K.cloudTex(), color: 0xffffff, transparent: true, depthWrite: false, opacity: 0.9 }));
      const a = r() * Math.PI * 2, rr = 160 + r() * 180; s.position.set(100 + Math.cos(a) * rr, 30 + r() * 50, Math.sin(a) * rr); const k = 50 + r() * 40; s.scale.set(k, k * 0.5, 1); scene.add(s); }
  }

  // ---- the course ----
  const course = new THREE.Group(); scene.add(course);
  slab(course, -10, 81, -9.2, 9.2, '#ffb3d6', 4);
  // the start line and gate (three red lights, then green; a barrier lifts at GO)
  { const ln = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 18.4), new THREE.MeshStandardMaterial({ map: checkTex(2, 16), roughness: 0.6 })); ln.rotation.set(-Math.PI / 2, 0, 0); ln.position.set(START, 0.03, 0); course.add(ln);
    const g = new THREE.Group(); g.position.set(START + 1.6, 0, 0); course.add(g);
    const cm = new THREE.MeshStandardMaterial({ map: stripeTex('#ffffff', '#e8323a', 6, true), roughness: 0.35 }); cm.map.repeat.set(1, 3);
    for (const z of [-9.8, 9.8]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 9, 14), cm); c.position.set(0, 4.5, z); g.add(c); }
    box(g, 1.4, 1.6, 21, 0xff5a9a, 0, 9.4, 0, { r: 0.4 });
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(10, 2.15), new THREE.MeshBasicMaterial({ map: signT('START', '#ff5a9a', '#ffffff') })); sg.position.set(-0.72, 9.4, 0); sg.rotation.y = -Math.PI / 2; g.add(sg);
    S.gateLights = [];
    for (let k = 0; k < 4; k++) {
      const lm = new THREE.MeshStandardMaterial({ color: 0x331111, emissive: new THREE.Color(k < 3 ? 0xff2a2a : 0x2aff5a), emissiveIntensity: 0 });
      const l = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 10), lm); l.position.set(-0.8, 7.6, -4.5 + k * 3); g.add(l); S.gateLights.push(lm); box(g, 0.3, 1.4, 1.4, 0x1e1e2a, -0.55, 7.6, -4.5 + k * 3, { r: 0.1 });
    }
    S.barrier = new THREE.Group(); S.barrier.position.set(0, 1.2, 0); g.add(S.barrier);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 19.4, 12), cm); bar.rotation.x = Math.PI / 2; S.barrier.add(bar);
  }
  // the lollipop spinners: a giant lollipop on a stick at the centre; a striped arm with a lollipop at each end sweeps the course
  S.spin = [];
  for (const [sx, c1, c2] of [[SPIN1, 0xff4a8a, 0xffffff], [SPIN2, 0x4ac8ff, 0xffffff]]) {
    const g = new THREE.Group(); g.position.set(sx, 0, 0); course.add(g);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.8, 0.5, 24), mat(0xffffff)); disc.position.y = 0.25; g.add(disc);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 7, 14), mat(0xffffff, { roughness: 0.4 })); st.position.y = 3.5; st.castShadow = true; g.add(st);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.8, 36), [mat(c1), new THREE.MeshStandardMaterial({ map: swirlTex(HEXs(c1), HEXs(c2)), roughness: 0.3 }), new THREE.MeshStandardMaterial({ map: swirlTex(HEXs(c1), HEXs(c2)), roughness: 0.3 })]);
    head.rotation.z = Math.PI / 2; head.position.y = 8.6; head.castShadow = true; g.add(head);
    const arm = new THREE.Group(); arm.position.y = 1.25; g.add(arm);
    const am = new THREE.MeshStandardMaterial({ map: stripeTex('#ffffff', HEXs(c1), 14, true), roughness: 0.35 }); am.map.repeat.set(3, 1);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, SPIN_R * 2, 16), am); rod.rotation.z = Math.PI / 2; rod.castShadow = true; arm.add(rod);
    for (const e of [-1, 1]) { const lp = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.5, 28), [mat(c1), new THREE.MeshStandardMaterial({ map: swirlTex(HEXs(c1), HEXs(c2)), roughness: 0.3 }), new THREE.MeshStandardMaterial({ map: swirlTex(HEXs(c1), HEXs(c2)), roughness: 0.3 })]);
      lp.rotation.x = Math.PI / 2; lp.position.set(e * (SPIN_R - 0.3), 0.3, 0); lp.castShadow = true; arm.add(lp); }
    S.spin.push(arm);
  }
  S.spinAngle = (k, a) => { S.spin[k].rotation.y = -a; };
  // the wobbly jelly blocks
  S.jelly = [];
  { const cols = [0xff3a5a, 0x3adf6a, 0xffa020, 0xa05aff];
    JX.forEach((x, i) => {
      const g = new THREE.Group(); g.position.set(x, 0, 0); course.add(g);
      const m = new THREE.MeshStandardMaterial({ color: cols[i], transparent: true, opacity: 0.82, roughness: 0.12, emissive: new THREE.Color(cols[i]), emissiveIntensity: 0.25 });
      const j = new THREE.Mesh(new THREE.BoxGeometry(5, 4, 18.4), m); j.position.y = JTOP - 2; j.castShadow = true; j.receiveShadow = true;
      const piv = new THREE.Group(); piv.position.y = -3; g.add(piv); j.position.y = JTOP - 2 + 3; piv.add(j);
      box(piv, 4.2, 0.1, 17, 0xffffff, 0, JTOP + 3 + 0.02, 0, { r: 0.05, material: new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.25 }) });
      const pl = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.4, 6, 14), mat(0xfff0f6)); pl.position.y = -6; g.add(pl);
      S.jelly.push(piv);
    });
    // a jelly's wobble: k = squash amount (+ squashes down and spreads)
    S.jellyAt = (i, k, T) => { const s = 1 - 0.28 * k; S.jelly[i].scale.set(1 + 0.12 * k, s, 1 + 0.04 * k); S.jelly[i].rotation.z = 0.02 * Math.sin(T * 9 + i); };
  }
  slab(course, DON0, BR0, -9.2, 9.2, '#bdf0ff', 6);
  // a ramp-like sign: DONUT RUN
  { const sg = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.9), new THREE.MeshBasicMaterial({ map: signT('DONUT RUN', '#ff8ac8', '#ffffff') })); sg.position.set(DON1 + 2, 6.2, -10); sg.rotation.y = -0.3; course.add(sg);
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 6, 10), mat(0xffffff)); p1.position.set(DON1 + 2, 3, -10); course.add(p1); }
  // the giant donuts (upright, rolling along x)
  S.donuts = [];
  { const icings = [0xff7ab8, 0x7a4424, 0xfff3d6];
    for (let i = 0; i < 3; i++) {
      const g = new THREE.Group(); scene.add(g); const sp = new THREE.Group(); g.add(sp);
      const dough = new THREE.Mesh(geo('r2dough', () => new THREE.TorusGeometry(3.3, 1.35, 20, 40)), mat(0xe0a05a, { roughness: 0.7 })); dough.castShadow = true; sp.add(dough);
      const ic = new THREE.Mesh(geo('r2icing', () => new THREE.TorusGeometry(3.3, 1.38, 16, 40)), mat(icings[i], { roughness: 0.35 })); ic.scale.set(1, 1, 0.55); ic.position.z = 0.55; sp.add(ic);
      const r = rng(40 + i), cols = [0xffffff, 0xffe14a, 0x4ad8ff, 0x7aff8a, 0xff5a5a, 0xb77aff];
      for (let k = 0; k < 34; k++) { const a = r() * Math.PI * 2, rr = 3.3 + (r() - 0.5) * 2.2; const s = new THREE.Mesh(geo('r2spr', () => new THREE.BoxGeometry(0.42, 0.13, 0.13)), mat(cols[k % cols.length]));
        s.position.set(Math.cos(a) * rr, Math.sin(a) * rr, 1.32); s.rotation.z = r() * Math.PI; sp.add(s); }
      g.userData.sp = sp; g.visible = false; S.donuts.push(g);
    }
    // a donut at (x, y, z), rolled by angle a (y is the bottom of the donut)
    S.donutAt = (i, x, y, z, a, tilt = 0) => { const g = S.donuts[i]; g.visible = true; g.position.set(x, y + 4.65, z); g.userData.sp.rotation.set(0, 0, a); g.rotation.set(tilt, 0, 0); };
  }
  // the gumball cannon: a giant gumball machine on its own island, its barrel pointing across the course (-z)
  { const g = new THREE.Group(); g.position.set(CAN[0], 0, CAN[1]); course.add(g); S.cannonG = g;
    const isl = new THREE.Mesh(new THREE.CylinderGeometry(6, 5.4, 2.4, 28), [mat(0x7a4424), new THREE.MeshStandardMaterial({ map: frostTex('#ffe680', 8), roughness: 0.6 }), mat(0x7a4424)]); isl.position.y = -1.2; g.add(isl);
    const pl = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 7, 14), new THREE.MeshStandardMaterial({ map: stripeTex('#ffffff', '#e8323a', 6, true), roughness: 0.4 })); pl.position.y = -5.8; g.add(pl);
    box(g, 4.6, 3.2, 4.6, 0xe8323a, 0, 1.6, 0, { r: 0.4 });
    box(g, 1.4, 1.0, 0.3, 0xffd34d, 0, 1.8, -2.35, { r: 0.2 });
    const glass = new THREE.Mesh(new THREE.SphereGeometry(3.4, 32, 22), new THREE.MeshStandardMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0.1, depthWrite: false })); glass.position.y = 6.2; g.add(glass);
    const r = rng(9), gc = [0xff3a5a, 0x3adf6a, 0xffd02a, 0x2f8bff, 0xff8a1c, 0xb05aff, 0xffffff];
    for (let k = 0; k < 40; k++) { const b = new THREE.Mesh(geo('r2gb', () => new THREE.SphereGeometry(0.62, 12, 10)), mat(gc[k % gc.length], { roughness: 0.2 }));
      const a = r() * Math.PI * 2, rr = r() * 2.5, y = 3.6 + r() * 3.4; b.position.set(Math.cos(a) * rr, y, Math.sin(a) * rr); if (b.position.distanceTo(new THREE.Vector3(0, 6.2, 0)) < 2.8) g.add(b); }
    box(g, 2.0, 0.6, 2.0, 0xe8323a, 0, 9.7, 0, { r: 0.25 });
    // the barrel
    S.barrel = new THREE.Group(); S.barrel.position.set(0, 2.6, -2.2); g.add(S.barrel);
    const bm = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.6, 4.6, 24, 1, true), mat(0xffd34d, { metalness: 0.5, roughness: 0.3, side: THREE.DoubleSide })); bm.rotation.x = Math.PI / 2; bm.position.z = -2.0; S.barrel.add(bm);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.28, 10, 24), mat(0xe8323a)); rim.position.z = -4.3; S.barrel.add(rim);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.4), new THREE.MeshBasicMaterial({ map: signT('GUMBALL CANNON', '#1e1e2a', '#ffd34d', 1024, 220, 110) })); sg.position.set(0, 10.8, 0); sg.rotation.y = Math.PI * 0.75; g.add(sg);
  }
  // flying gumballs
  S.gumballs = [];
  { const gc = [0xff3a5a, 0x2f8bff, 0xffd02a, 0x3adf6a];
    for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(1.25, 24, 16), mat(gc[k], { roughness: 0.15, metalness: 0.05 })); b.castShadow = true; b.visible = false; scene.add(b); S.gumballs.push(b); } }
  S.gumAt = (k, p) => { const b = S.gumballs[k]; b.visible = !!p; if (p) b.position.set(p[0], p[1], p[2]); };
  S.recoil = (k) => { S.barrel.position.z = -2.2 + 0.9 * k; S.barrel.scale.set(1 + 0.12 * k, 1 + 0.12 * k, 1); };
  // the candy-cane bridge: two halves, each hinged at its outer end; a crack in the middle
  { const bm = new THREE.MeshStandardMaterial({ map: stripeTex('#ffffff', '#e8323a', 10, true), roughness: 0.35 }); bm.map.repeat.set(2, 1);
    S.halves = [];
    for (const [x0, x1, piv] of [[BR0, BRM, BR0], [BRM, BR1, BR1]]) {
      const g = new THREE.Group(); g.position.set(piv, 0, 0); course.add(g);
      const L = x1 - x0, cx = (x0 + x1) / 2 - piv;
      const beam = new THREE.Mesh(new THREE.BoxGeometry(L, 0.9, 4.4), bm); beam.position.set(cx, -0.45, 0); beam.castShadow = true; beam.receiveShadow = true; g.add(beam);
      for (const z of [-2.3, 2.3]) { const rl = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, L, 8), bm); rl.rotation.z = Math.PI / 2; rl.position.set(cx, 1.5, z); g.add(rl);
        for (let k = 0; k <= 2; k++) { const po = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.5, 8), mat(0xffffff)); po.position.set(cx - L / 2 + 0.4 + k * (L - 0.8) / 2, 0.75, z); g.add(po); } }
      S.halves.push(g);
    }
    const cr = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 4.4), new THREE.MeshBasicMaterial({ map: crackTex(), transparent: true, depthWrite: false })); cr.rotation.x = -Math.PI / 2; cr.position.set(BRM - BR0, 0.02, 0); S.halves[0].add(cr); S.crack = cr;
    // the cane hooks at both ends
    const cm = new THREE.MeshStandardMaterial({ map: stripeTex('#ffffff', '#e8323a', 6, true), roughness: 0.35 }); cm.map.repeat.set(1, 3);
    for (const x of [BR0 - 0.5, BR1 + 0.5]) for (const z of [-2.6, 2.6]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 5, 12), cm); c.position.set(x, 2.5, z); course.add(c);
      const hk = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.4, 10, 18, Math.PI), cm); hk.position.set(x + (x < BRM ? 0.9 : -0.9), 5, z); if (x > BRM) hk.rotation.y = Math.PI; course.add(hk); }
    S.bridge = (crack, drop0, drop1) => { S.crack.material.opacity = crack; S.crack.visible = crack > 0.01; S.halves[0].rotation.z = -drop0; S.halves[1].rotation.z = drop1; };
  }
  // the finish platform: the line, the arch, the podium and the crown
  slab(course, FIN0, 214, -9.2, 9.2, '#fff0a8', 12);
  { const ln = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 18.4), new THREE.MeshStandardMaterial({ map: checkTex(2, 16), roughness: 0.6 })); ln.rotation.set(-Math.PI / 2, 0, 0); ln.position.set(FINISH, 0.03, 0); course.add(ln);
    const g = new THREE.Group(); g.position.set(FINISH, 0, 0); course.add(g); S.arch = g;
    const cm = new THREE.MeshStandardMaterial({ map: stripeTex('#ffffff', '#e8323a', 6, true), roughness: 0.35 }); cm.map.repeat.set(1, 3);
    for (const z of [-9.8, 9.8]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 10, 14), cm); c.position.set(0, 5, z); g.add(c); }
    box(g, 1.4, 2.0, 21, 0xffd34d, 0, 10.4, 0, { r: 0.5 });
    for (const sy of [-1, 1]) { const sg = new THREE.Mesh(new THREE.PlaneGeometry(10.4, 1.9), new THREE.MeshBasicMaterial({ map: signT('FINISH', '#ff5a9a', '#ffffff') })); sg.position.set(sy * 0.72, 10.4, 0); sg.rotation.y = sy * Math.PI / 2; g.add(sg); }
    [[-10.4, 0xff5c8a], [-10.4, 0x4aa0ff], [10.4, 0xffd34d], [10.4, 0x3ecf8e]].forEach(([z, c], i) => K.balloon(g, (i % 2 ? 0.8 : -0.8), 11.5, z, c, 1.4));
    const pg = new THREE.Group(); pg.position.set(POD, 0, 0); course.add(pg); S.podium = pg;
    const pod = [[0, 3.0, 0xffd34d, '1'], [-4.2, 2.0, 0xd8dde8, '2'], [4.2, 1.3, 0xe09a5a, '3']];
    pod.forEach(([z, h, c, n]) => { box(pg, 4, h, 4, c, 0, h / 2, z, { r: 0.12 });
      const nm = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.4), new THREE.MeshBasicMaterial({ map: signT(n, '#ffffff', '#1e1e2a', 256, 160, 120), transparent: true })); nm.position.set(-2.02, h / 2, z); nm.rotation.y = -Math.PI / 2; pg.add(nm); });
    S.podTop = { 1: [POD, 3.0, 0], 2: [POD, 2.0, -4.2], 3: [POD, 1.3, 4.2] };
    const gold = mat(0xffc81e, { metalness: 0.85, roughness: 0.22, emissive: 0x5a3a00 });
    const mkCrown = () => { const cr = new THREE.Group(); scene.add(cr);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.5, 28, 1, true), gold); band.material.side = THREE.DoubleSide; cr.add(band);
      for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; const sp = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.55, 4), gold); sp.position.set(Math.sin(a) * 0.86, 0.5, Math.cos(a) * 0.86); cr.add(sp);
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), gold); b.position.set(Math.sin(a) * 0.86, 0.8, Math.cos(a) * 0.86); cr.add(b); }
      [0xe0304a, 0x2f8bff, 0x3ecf8e].forEach((c, i) => { const gm = new THREE.Mesh(new THREE.OctahedronGeometry(0.16), mat(c, { roughness: 0.15, metalness: 0.2 })); const a = (i - 1) * 0.8; gm.position.set(Math.sin(a) * 0.92, 0, Math.cos(a) * 0.92); cr.add(gm); });
      return cr; };
    S.crown = mkCrown(); S.crownS = mkCrown(); S.crownS.scale.setScalar(0.7);   // the podium's crown, and Sunny's from last time
    S.cushion = box(pg, 2.2, 0.6, 2.2, 0xd9303d, 0, 3.3, 0, { r: 0.25 });
    S.crownGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xffe08a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.8 })); S.crownGlow.scale.set(5, 5, 1); S.crown.add(S.crownGlow);
  }
  // confetti
  { const n = 260, r = rng(31); S.conf = [];
    const cols = [0xff5c8a, 0xffd34d, 0x3ecf8e, 0x4aa0ff, 0xb68cf0, 0xff8a3d, 0xffffff];
    const g = geo('rc_conf', () => new THREE.PlaneGeometry(0.32, 0.18));
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: cols[i % cols.length], side: THREE.DoubleSide })); m.visible = false; scene.add(m);
      m.userData = { a: r() * Math.PI * 2, v: 6 + r() * 10, up: 8 + r() * 10, sp: r() * 8, ph: r() * 6 }; S.conf.push(m); }
    S.confetti = (c, t) => S.conf.forEach((m) => { const u = m.userData; m.visible = t > 0 && t < 6;
      if (!m.visible) return; const tt = Math.min(t, 6), drag = 1 - Math.exp(-tt * 1.6);
      m.position.set(c[0] + Math.cos(u.a) * u.v * drag * 0.6, c[1] + u.up * drag - 2.2 * tt, c[2] + Math.sin(u.a) * u.v * drag);
      m.rotation.set(tt * u.sp + u.ph, tt * 3 + u.ph, tt * 2); });
  }
  // chocolate splashes (two can play at once): a crown of brown blobs and a ring on the surface
  { const cm = mat(0x6a3a1c, { roughness: 0.25 });
    S.splats = [0, 1].map(() => { const bl = []; for (let i = 0; i < 16; i++) { const b = new THREE.Mesh(geo('r2blob', () => new THREE.SphereGeometry(0.5, 10, 8)), cm); b.visible = false; scene.add(b); bl.push(b); }
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.25, 8, 32), cm); ring.rotation.x = Math.PI / 2; ring.visible = false; scene.add(ring); return { bl, ring }; });
    S.choc = (n, c, k, size = 1) => { const s = S.splats[n]; s.bl.forEach((b, i) => { b.visible = k > 0 && k < 1.3; if (!b.visible) return; const a = i / 16 * Math.PI * 2, r0 = (0.6 + 4.5 * k) * size;
      b.position.set(c[0] + Math.cos(a) * r0, RIVER + (10 * k - 10 * k * k) * size * (0.7 + 0.3 * (i % 3)), c[2] + Math.sin(a) * r0); b.scale.setScalar((1.3 - 0.6 * k) * size); });
      s.ring.visible = k > 0 && k < 2.2; if (s.ring.visible) { s.ring.position.set(c[0], RIVER + 0.05, c[2]); s.ring.scale.setScalar((1 + 5 * k) * size); } };
  }
  // bursts, a star, puffs
  S.burst = K.sparkle(scene, 0xfff1b0);
  S.star = new THREE.Sprite(new THREE.SpriteMaterial({ map: K.burstTex(), color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); S.star.visible = false; scene.add(S.star);
  S.starAt = (p, s, a = 1, rot = 0) => { S.star.visible = s > 0.01; S.star.position.set(p[0], p[1], p[2]); S.star.scale.set(s, s, 1); S.star.material.opacity = a; S.star.material.rotation = rot; };
  S.puffs = []; for (let i = 0; i < 12; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: K.puffTex(), color: 0xffffff, transparent: true, depthWrite: false })); s.visible = false; scene.add(s); S.puffs.push(s); }
  S.puff = (c, k, size = 1) => S.puffs.forEach((s, i) => { s.visible = k > 0 && k < 1; if (!s.visible) return; const a = i / 12 * Math.PI * 2, r0 = (0.5 + 2.5 * k) * size;
    s.position.set(c[0] + Math.cos(a) * r0, c[1] + 0.4 + k * 0.8, c[2] + Math.sin(a) * r0); s.scale.setScalar((1 + 1.5 * k) * size); s.material.opacity = 0.8 * (1 - k); });

  // the racers
  for (const n of ORDER) { S.chars[n] = new Character(LOOK[n]); scene.add(S.chars[n].root); }
  S.put = (c, x, y, z, ry, pose = {}, face = 'neutral') => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  S.reset = () => {
    for (const c of Object.values(S.chars)) c.root.visible = false;
    S.burst([0, 0, 0], 1, 0); S.starAt([0, 0, 0], 0); S.puff([0, 0, 0], 0); S.choc(0, [0, 0, 0], 0); S.choc(1, [0, 0, 0], 0); S.confetti([0, 0, 0], 0);
    S.crown.visible = true; S.crown.position.set(POD, 4.2, 0); S.crown.rotation.set(0, 0, 0); S.crownS.visible = false; S.cushion.visible = true; S.arch.visible = true;
    S.donuts.forEach((d) => { d.visible = false; }); S.gumballs.forEach((b) => { b.visible = false; }); S.recoil(0);
    S.jelly.forEach((j, i) => S.jellyAt(i, 0, 0)); S.bridge(0, 0, 0);
    S.gateLights.forEach((m) => { m.emissiveIntensity = 0; }); S.barrier.position.y = 1.2;
  };
  S.reset();
  return S;
}
function HEXs(c) { return '#' + c.toString(16).padStart(6, '0'); }
