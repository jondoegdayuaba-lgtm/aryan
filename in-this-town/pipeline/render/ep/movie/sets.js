// Sets for "In This Town: The Movie" (the new scenes). The town of Part 44 (Main Street, Grandpa and Grandma's porch,
// the square with the stage, the bakery, the park with the duck pond, the bench and the willow), plus what the new
// chapter needs: eighty blue balloons behind the stage, the baker's note, Grandma's watering can, Sergeant Sniffles'
// disguise, the mayor's cat, the plan on a chalkboard, party hats, the birthday party on the lawn by the willow (banner,
// tables, lanterns, balloon bunches, the chocolate cake with extra cherries on a cart), confetti, and Sunny Hill (a home
// for old folks, east along Main Street) with its garden and six residents.
import * as THREE from 'three';
import { box, mat, geo, canvasTex, rng, clamp, lerp } from '/src/lib.js';
import { Character } from '/src/char.js';
import { Pet } from '/src/animals.js';
import * as K from '/src/kit.js';
import { makeTown, STAGE, BAKERY, POND, WILLOW, BENCH, SQ, HOME, SHELLY_UW } from '../shelly44/sets.js';

export * from '../shelly44/sets.js';
export const PARTY = [96, -30];           // the party lawn: south-west of the pond, beside the willow
export const SUNNY = [205, -22];          // Sunny Hill's front (faces +z, the street)
export const CART0 = [97.5, -27.0];       // where the cake cart stands at the party
export const PLAN = [-133, -47];          // the plan's chalkboard, in the square
const holdIn = (c, obj, side = 'R', off = [0, -2.1, 0.25], rot = [0, 0, 0]) => { (side === 'R' ? c.shR : c.shL).add(obj); obj.position.set(...off); obj.rotation.set(...rot); return obj; };

// ---------- props ----------
const BLUES = [0x3f8cff, 0x58b4ff, 0x2a6fe0, 0x7cc8ff, 0x4a9df0];
function balloon(col, len = 3.2, seed = 0) {
  const g = new THREE.Group(), r = rng(seed + 3);
  const b = new THREE.Mesh(geo('balloon', () => new THREE.SphereGeometry(0.75, 16, 12)), mat(col, { roughness: 0.25, metalness: 0.05 }));
  b.scale.set(1, 1.18, 1); b.position.y = len; b.castShadow = true; g.add(b);
  const knot = new THREE.Mesh(geo('bknot', () => new THREE.ConeGeometry(0.14, 0.22, 8)), mat(col)); knot.position.y = len - 0.92; knot.rotation.x = Math.PI; g.add(knot);
  const s = new THREE.Mesh(geo('bstring' + Math.round(len * 10), () => new THREE.CylinderGeometry(0.018, 0.018, len - 1, 4)), mat(0xf4f4f4)); s.position.y = (len - 1) / 2; g.add(s);
  g.userData = { ph: r() * 6.283, sw: 0.6 + r() * 0.6, ball: b };
  return g;
}
// a bunch of n balloons tied at one point (blue, a few white)
function bunch(n, seed = 0, spread = 1.0, h = 3.6) {
  const g = new THREE.Group(), r = rng(seed);
  for (let k = 0; k < n; k++) {
    const bl = balloon(k % 5 === 4 ? 0xffffff : BLUES[k % BLUES.length], h + r() * 1.4, seed * 13 + k);
    bl.rotation.set((r() - 0.5) * 0.5 * spread, r() * 6.283, (r() - 0.5) * 0.5 * spread); g.add(bl);
  }
  g.userData.sway = (T) => g.children.forEach((bl) => { const u = bl.userData; bl.rotation.z = Math.sin(T * u.sw + u.ph) * 0.12 + (bl.userData.z0 ??= bl.rotation.z) * 1; });
  return g;
}
function partyHat(c1 = '#ff5c8a', c2 = '#ffd34d') {
  const g = new THREE.Group();
  const tex = canvasTex(128, 128, (x) => { for (let k = 0; k < 8; k++) { x.fillStyle = k % 2 ? c1 : c2; x.fillRect(k * 16, 0, 16, 128); } });
  const cone = new THREE.Mesh(geo('phat', () => new THREE.ConeGeometry(0.55, 1.3, 18)), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }));
  cone.position.y = 0.65; g.add(cone);
  const pom = new THREE.Mesh(geo('ppom', () => new THREE.SphereGeometry(0.2, 10, 8)), mat(0xffffff, { roughness: 0.9 })); pom.position.y = 1.35; g.add(pom);
  return g;
}
function wateringCan() {
  const g = new THREE.Group(), m = mat(0x3ecf8e, { roughness: 0.35, metalness: 0.2 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 0.95, 16), m); g.add(body);
  const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 1.3, 8), m); sp.position.set(0, 0.25, 0.85); sp.rotation.x = 1.0; g.add(sp);
  const rose = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.1, 0.18, 10), m); rose.position.set(0, 0.62, 1.38); rose.rotation.x = 1.0; g.add(rose);
  const hd = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.06, 6, 14, Math.PI), m); hd.position.set(0, 0.5, -0.1); hd.rotation.y = Math.PI / 2; g.add(hd);
  return g;
}
function noteTex() {
  return canvasTex(256, 192, (c) => {
    c.fillStyle = '#fff8d8'; c.fillRect(0, 0, 256, 192);
    c.fillStyle = '#e8d890'; c.fillRect(0, 0, 256, 14);
    c.fillStyle = '#2a3a8a'; c.font = 'italic 700 34px Georgia, serif'; c.textAlign = 'center';
    c.fillText('Extra cherries,', 128, 70); c.fillText('please!', 128, 112);
    c.font = 'italic 700 30px Georgia, serif'; c.fillStyle = '#d9303d'; c.fillText('\u2665 R.', 160, 160);
    c.fillStyle = '#d9303d'; for (const [x, y] of [[52, 150], [76, 160]]) { c.beginPath(); c.arc(x, y, 11, 0, 6.283); c.fill(); }
    c.strokeStyle = '#2e7a4a'; c.lineWidth = 3; c.beginPath(); c.moveTo(52, 140); c.quadraticCurveTo(62, 122, 70, 118); c.moveTo(76, 150); c.quadraticCurveTo(72, 130, 70, 118); c.stroke();
  });
}
function planTex() {
  return canvasTex(512, 384, (c) => {
    c.fillStyle = '#1f4a34'; c.fillRect(0, 0, 512, 384);
    c.strokeStyle = 'rgba(255,255,255,0.12)'; c.lineWidth = 2; for (let k = 0; k < 9; k++) { c.beginPath(); c.moveTo(0, 40 + k * 40 + Math.sin(k) * 6); c.lineTo(512, 46 + k * 40); c.stroke(); }
    c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.font = '900 50px Montserrat, sans-serif'; c.fillText('THE PLAN', 256, 62);
    c.fillRect(150, 74, 212, 4);
    c.textAlign = 'left'; c.font = '800 34px Montserrat, sans-serif';
    c.fillStyle = '#ffd34d'; c.fillText('1. GRANDMA HIDES', 42, 140);
    c.fillStyle = '#7cc8ff'; c.fillText('2. GRANDPA SEEKS', 42, 206);
    c.fillStyle = '#ff8fb8'; c.fillText('3. PARTY AT THE POND', 42, 272);
    c.fillStyle = '#ffffff'; c.font = '700 24px Montserrat, sans-serif'; c.fillText('(SHHH! DON\u2019T TELL GRANDMA)', 70, 336);
    c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.beginPath(); c.arc(452, 150, 22, 0, 6.283); c.stroke(); c.beginPath(); c.moveTo(452, 172); c.lineTo(448, 210); c.stroke();
  });
}
function bannerTex() {
  return canvasTex(1024, 192, (c) => {
    const cols = ['#ff5c8a', '#ffd34d', '#3ecf8e', '#4aa0ff', '#b68cf0'];
    c.fillStyle = '#fffdf6'; c.fillRect(0, 0, 1024, 192);
    for (let k = 0; k < 32; k++) { c.fillStyle = cols[k % 5]; c.beginPath(); c.moveTo(k * 32, 0); c.lineTo(k * 32 + 16, 26); c.lineTo(k * 32 + 32, 0); c.fill(); }
    c.font = '900 88px Montserrat, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineWidth = 12; c.strokeStyle = '#2a2a3a'; c.strokeText('HAPPY 80th, RUTHIE!', 512, 112); c.fillStyle = '#ff5c8a'; c.fillText('HAPPY 80th, RUTHIE!', 512, 112);
  });
}
function cherryTop(p, r, y, n, seed) {
  const g = new THREE.Group(), rr = rng(seed);
  for (let k = 0; k < n; k++) {
    const a = k / n * 6.283 + rr() * 0.2;
    const ch = new THREE.Mesh(geo('cherry', () => new THREE.SphereGeometry(0.32, 12, 10)), mat(0xd9102a, { roughness: 0.15, metalness: 0.1 }));
    ch.position.set(Math.cos(a) * r, y + 0.28, Math.sin(a) * r); ch.castShadow = true; g.add(ch);
    const st = new THREE.Mesh(geo('cstem', () => new THREE.CylinderGeometry(0.03, 0.03, 0.5, 4)), mat(0x2e7a4a)); st.position.set(Math.cos(a) * r + 0.06, y + 0.72, Math.sin(a) * r); st.rotation.z = -0.35; g.add(st);
  }
  p.add(g); return g;
}
function cart() {
  const g = new THREE.Group();
  box(g, 7.4, 0.5, 7.4, 0xf4f4f4, 0, 1.55, 0, { r: 0.08 });
  box(g, 7.6, 0.9, 7.6, 0xff8fb8, 0, 1.0, 0, { r: 0.08 });
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const w = new THREE.Mesh(geo('cwheel', () => new THREE.CylinderGeometry(0.55, 0.55, 0.35, 16)), mat(0x2a2a30, { roughness: 0.5 })); w.rotation.z = Math.PI / 2; w.position.set(sx * 3.2, 0.55, sz * 3.0); g.add(w); }
  box(g, 0.2, 2.2, 0.2, 0xc0c0c8, -3.6, 2.6, 0, { r: 0.05 }); box(g, 0.2, 0.2, 3.0, 0xc0c0c8, -3.6, 3.7, 0, { r: 0.05 });
  return g;
}
function wagon() {
  const g = new THREE.Group();
  box(g, 7.6, 1.4, 6.0, 0xd9303d, 0, 1.6, 0, { r: 0.12 });
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const w = new THREE.Mesh(geo('wwheel', () => new THREE.CylinderGeometry(0.8, 0.8, 0.4, 16)), mat(0x2a2a30)); w.rotation.x = Math.PI / 2; w.position.set(sx * 2.8, 0.8, sz * 3.1); g.add(w); }
  const h = box(g, 3.4, 0.18, 0.18, 0x2a2a30, 5.3, 1.2, 0, { r: 0.05 }); h.rotation.z = 0.3;
  return g;
}
function lanternString(p, a, b, n, sag = 1.2) {
  const cols = [0xffd34d, 0xff8fb8, 0x7cc8ff, 0x9fe07a, 0xffb05a];
  const ms = [];
  for (let k = 0; k <= n; k++) {
    const f = k / n, x = lerp(a[0], b[0], f), z = lerp(a[2], b[2], f), y = lerp(a[1], b[1], f) - Math.sin(f * Math.PI) * sag;
    if (k > 0 && k < n) {
      const m = new THREE.MeshStandardMaterial({ color: cols[k % 5], emissive: cols[k % 5], emissiveIntensity: 0.25, roughness: 0.6 });
      const l = new THREE.Mesh(geo('lantern', () => new THREE.SphereGeometry(0.42, 12, 10)), m); l.scale.set(1, 1.2, 1); l.position.set(x, y - 0.5, z); p.add(l); ms.push(m);
    }
    if (k < n) { const f2 = (k + 1) / n, x2 = lerp(a[0], b[0], f2), z2 = lerp(a[2], b[2], f2), y2 = lerp(a[1], b[1], f2) - Math.sin(f2 * Math.PI) * sag;
      const d = Math.hypot(x2 - x, y2 - y, z2 - z), w = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, d, 4), mat(0x2a2a30));
      w.position.set((x + x2) / 2, (y + y2) / 2, (z + z2) / 2); w.lookAt(x2, y2, z2); w.rotateX(Math.PI / 2); p.add(w); }
  }
  return ms;
}
function partyTable(p, x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  box(g, 6.0, 0.25, 3.0, 0xffffff, 0, 2.7, 0, { r: 0.05 });
  box(g, 6.2, 2.5, 3.2, 0xffe3ef, 0, 1.4, 0, { r: 0.05 });   // the cloth reaches the grass (people hide behind it)
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(g, 0.2, 2.6, 0.2, 0xd8d8de, sx * 2.7, 1.3, sz * 1.3, { r: 0.04 });
  const cc = [0xff5c8a, 0x4aa0ff, 0xffd34d, 0x3ecf8e];
  for (let k = 0; k < 6; k++) { const c = new THREE.Mesh(geo('pcup', () => new THREE.CylinderGeometry(0.22, 0.17, 0.5, 10)), mat(cc[k % 4])); c.position.set(-2.3 + k * 0.9, 3.08, (k % 2 ? 0.7 : -0.7)); g.add(c); }
  for (let k = 0; k < 3; k++) { const pl = new THREE.Mesh(geo('pplate', () => new THREE.CylinderGeometry(0.5, 0.42, 0.08, 14)), mat(0xffffff)); pl.position.set(-1.8 + k * 1.8, 2.88, 0); g.add(pl); }
  return g;
}
const ELDERS = [
  { roblox: true, skin: 0xf0c8a0, hair: 0xe8e8e8, hairStyle: 'bun', glasses: true, shirt: 0x8ab8e8, jacket: 0xd8e8f8, buttons: 0xffffff, pants: 0x5a6a8a, slippers: 0xb0c8f0, scale: 0.92 },
  { roblox: true, skin: 0xc8946a, hair: 0xdedede, hairStyle: 'short', mustache: 0xdedede, glasses: true, shirt: 0xf2ead8, jacket: 0x6a8a5a, pants: 0x5a5a62, shoes: 0x4a3020, sole: 0x2a1a10, scale: 0.95 },
  { roblox: true, skin: 0xf3d2b0, hair: 0xc8c8d0, hairStyle: 'bob', shirt: 0xf6c86a, jacket: 0xe89a5a, pants: 0x6a5a4a, slippers: 0xffb08a, scale: 0.9 },
  { roblox: true, skin: 0x8a5a3a, hair: 0xd8d8d8, hairStyle: 'short', glasses: true, shirt: 0xffffff, jacket: 0x8a4a6a, pants: 0x3a3a42, shoes: 0x2a1a10, sole: 0x1a1a1a, hat: 'cap', hatColor: 0x3a5a8a, scale: 0.96 },
  { roblox: true, skin: 0xe8b48a, hair: 0xf0f0f0, hairStyle: 'bun', shirt: 0xc89ad8, jacket: 0xf4e0f8, buttons: 0xb06fb0, pants: 0x7a6a9a, slippers: 0xd8a8f0, scale: 0.9 },
  { roblox: true, skin: 0xf0c8a0, hair: 0xbdbdbd, hairStyle: 'short', mustache: 0xbdbdbd, shirt: 0xe8e0c8, jacket: 0x9a7a5a, pants: 0x6a6a72, shoes: 0x5a3a24, sole: 0x2a1a10, scale: 0.94 },
];

export function makeMovie() {
  const S = makeTown();
  const scene = S.scene;
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };

  // ---------- eighty blue balloons behind the stage (they bulge over its back wall and out at the sides) ----------
  S.stageBalloons = new THREE.Group(); scene.add(S.stageBalloons);
  { const r = rng(80);
    for (let k = 0; k < 80; k++) {
      const b = new THREE.Mesh(geo('balloon', () => new THREE.SphereGeometry(0.75, 16, 12)), mat(k % 9 === 8 ? 0xffffff : BLUES[k % 5], { roughness: 0.25 }));
      const sx = (r() - 0.5) * 20, sy = 6 + r() * 9, sz = -4.5 - r() * 3.0;
      b.position.set(STAGE[0] + sx, sy, STAGE[1] + sz); b.scale.set(1.15, 1.35, 1.15).multiplyScalar(0.9 + r() * 0.35); b.castShadow = true; b.userData = { y0: sy, ph: r() * 6.283 };
      S.stageBalloons.add(b);
    }
    S.stageBalloons.visible = false; }
  S.stageBob = (T, k = 1) => S.stageBalloons.children.forEach((b) => { b.position.y = b.userData.y0 + Math.sin(T * 1.3 + b.userData.ph) * 0.18 * k; });

  // ---------- the baker's note on the bakery door ----------
  S.note = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.28), new THREE.MeshStandardMaterial({ map: noteTex(), roughness: 0.8 }));
  S.note.position.set(BAKERY[0] + 11 - 2.2, 4.4, BAKERY[1] + 0.62); scene.add(S.note); S.note.visible = false;

  // ---------- Grandma's watering can and its water ----------
  S.gmCan = holdIn(S.grandma, wateringCan(), 'R', [0, -2.3, 0.6], [0, 0, 0]); S.gmCan.visible = false;
  S.drops = Array.from({ length: 14 }, (_, k) => { const d = new THREE.Mesh(geo('drop', () => new THREE.SphereGeometry(0.11, 8, 6)), new THREE.MeshStandardMaterial({ color: 0x8fd0ff, roughness: 0.05, transparent: true, opacity: 0.85 })); d.scale.set(1, 1.8, 1); d.visible = false; scene.add(d); return d; });
  S.water = (from, to, T, on = true) => S.drops.forEach((d, k) => { d.visible = on; if (!on) return; const f = ((T * 1.6 + k / S.drops.length) % 1); const h = Math.sin(f * Math.PI) * 0.9;
    d.position.set(lerp(from[0], to[0], f) + Math.sin(k * 7.1) * 0.12, lerp(from[1], to[1], f) + h, lerp(from[2], to[2], f) + Math.cos(k * 5.3) * 0.12); });
  // water dripping off Mr. Ortiz (the wet tree)
  S.drips = Array.from({ length: 8 }, () => { const d = new THREE.Mesh(geo('drop', () => new THREE.SphereGeometry(0.11, 8, 6)), new THREE.MeshStandardMaterial({ color: 0x8fd0ff, roughness: 0.05, transparent: true, opacity: 0.85 })); d.scale.set(1, 1.8, 1); d.visible = false; scene.add(d); return d; });
  S.drip = (c, T, on = true) => S.drips.forEach((d, k) => { d.visible = on; if (!on) return; const f = (T * 0.9 + k * 0.137) % 1; const a = k * 0.8;
    d.position.set(c[0] + Math.cos(a) * (0.8 + (k % 3) * 0.3), c[1] - f * 3.2, c[2] + Math.sin(a) * 0.6); });

  // ---------- Sergeant Sniffles' disguise: round glasses, a big mustache, a hat ----------
  S.disguise = new THREE.Group(); S.sniff.head.add(S.disguise);
  { const g = S.disguise, bk = mat(0x1a1a1e, { roughness: 0.4 });
    for (const sx of [-1, 1]) { const r = new THREE.Mesh(geo('dgl', () => new THREE.TorusGeometry(0.24, 0.05, 6, 16)), bk); r.position.set(sx * 0.3, 0.32, 0.95); g.add(r); }
    box(g, 0.2, 0.05, 0.05, 0x1a1a1e, 0, 0.32, 0.95, { r: 0.02 });
    const mu = box(g, 0.9, 0.22, 0.2, 0x2a1a10, 0, -0.1, 1.42, { r: 0.08 }); mu.rotation.z = 0;
    for (const sx of [-1, 1]) { const t = box(g, 0.35, 0.18, 0.18, 0x2a1a10, sx * 0.55, -0.02, 1.36, { r: 0.07 }); t.rotation.z = sx * 0.45; }
    const hat = new THREE.Group(); hat.position.set(0, 0.85, -0.05); g.add(hat);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.08, 20), mat(0x6a5a48)); hat.add(brim);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 0.6, 18), mat(0x6a5a48)); crown.position.y = 0.32; hat.add(crown);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.63, 0.63, 0.14, 18), mat(0x2a2a30)); band.position.y = 0.1; hat.add(band); }
  S.disguise.visible = false;

  // ---------- the mayor's cat ----------
  S.cat = new Pet({ kind: 'cat', fur: 0xf2f2f2, belly: 0xffffff, ear: 0xbdbdbd, collar: 0x2b3a67, tag: 0xe0b030, scale: 0.55 }); S.cat.root.visible = false; scene.add(S.cat.root);
  // the mayor's binoculars (held up to his eyes)
  S.mBino = new THREE.Group(); S.mayor.head.add(S.mBino); S.mBino.position.set(0, 0.62, 0.95);
  for (const sx of [-1, 1]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.6, 12), mat(0x2a2a30, { roughness: 0.4 })); t.rotation.x = Math.PI / 2; t.position.set(sx * 0.26, 0, 0.1); S.mBino.add(t);
    const l = new THREE.Mesh(new THREE.CircleGeometry(0.17, 12), mat(0x7fc8ff, { metalness: 0.3, roughness: 0.1 })); l.position.set(sx * 0.26, 0, 0.41); S.mBino.add(l); }
  S.mBino.visible = false;

  // ---------- the plan, in chalk ----------
  S.plan = new THREE.Group(); S.plan.position.set(PLAN[0], 0, PLAN[1]); S.plan.rotation.y = 0.35; scene.add(S.plan);
  { const bd = new THREE.Mesh(new THREE.PlaneGeometry(8, 6), new THREE.MeshStandardMaterial({ map: planTex(), roughness: 0.9 })); bd.position.set(0, 6.2, 0.16); S.plan.add(bd);
    box(S.plan, 8.6, 6.6, 0.3, 0x8a5a3a, 0, 6.2, 0, { r: 0.06 });
    for (const sx of [-1, 1]) { const l = box(S.plan, 0.3, 9.4, 0.3, 0x7a4a2a, sx * 3.4, 4.5, -0.6, { r: 0.05 }); l.rotation.x = -0.12; } }
  S.plan.visible = false;

  // ---------- party hats ----------
  S.hats = {};
  for (const [k, c, c1, c2, y, s] of [['grandma', S.grandma, '#ff5c8a', '#ffd34d', 1.25, 1], ['grandpa', S.grandpa, '#4aa0ff', '#ffffff', 1.65, 0.9], ['me', S.me, '#3ecf8e', '#ffd34d', 1.25, 1], ['mayor', S.mayor, '#b68cf0', '#ffd34d', 2.6, 0.9]]) {
    const h = partyHat(c1, c2); h.position.y = y; h.scale.setScalar(s); c.head.add(h); h.visible = false; S.hats[k] = h;
  }
  S.hats.shelly = partyHat('#ffd34d', '#4aa0ff'); S.shelly.head.add(S.hats.shelly); S.hats.shelly.position.set(0, 0.55, -0.1); S.hats.shelly.scale.setScalar(0.6); S.hats.shelly.visible = false;
  S.hats.pickles = partyHat('#ff8a3d', '#ffffff'); S.pickles.head.add(S.hats.pickles); S.hats.pickles.position.set(0.25, 0.85, 0); S.hats.pickles.rotation.z = -0.3; S.hats.pickles.scale.setScalar(0.75); S.hats.pickles.visible = false;

  // ---------- chocolate on Grandma's slippers ----------
  S.slipperChoc = [];
  for (const m of S.grandma.slipperMeshes || []) {
    const g = new THREE.Group(); m.add(g); const cr = rng(3);
    for (let k = 0; k < 6; k++) { const b = new THREE.Mesh(geo('chocBlob', () => new THREE.SphereGeometry(0.2, 8, 6)), mat(0x4a2614, { roughness: 0.3 })); const a = cr() * Math.PI - Math.PI / 2; b.position.set(Math.sin(a) * 0.55, 0.35 + cr() * 0.3, Math.cos(a) * 0.55 + 0.1); b.scale.set(1.4, 0.6, 1.4); g.add(b); }
    S.slipperChoc.push(g);
  }
  S.chocSlip = (on) => S.slipperChoc.forEach((g) => { g.visible = on; });

  // ---------- the party on the lawn by the willow ----------
  S.party = new THREE.Group(); scene.add(S.party);
  { const p = S.party, [px, pz] = PARTY;
    // the banner on two poles near the path, readable from both sides (from the willow and from the lawn)
    const bz = pz + 4.2;
    for (const sx of [-1, 1]) { box(p, 0.35, 11.6, 0.35, 0xffffff, px + sx * 6.6, 5.8, bz, { r: 0.06 }); }
    const bm = new THREE.MeshStandardMaterial({ map: bannerTex(), roughness: 0.8 });
    for (const ry of [0, Math.PI]) { const bn = new THREE.Mesh(new THREE.PlaneGeometry(12.4, 2.3), bm); bn.position.set(px, 8.3, bz + (ry ? -0.02 : 0.02)); bn.rotation.y = ry; p.add(bn); }
    // two long tables either side of the lawn, three big bushes in between (where the town hides)
    S.tables = [partyTable(p, px - 6.5, pz - 2.0, 0.25), partyTable(p, px + 8.0, pz - 1.0, -0.25)];
    S.hideBush = [[px - 0.5, pz + 1.0], [px + 3.2, pz + 1.6], [px - 3.8, pz + 1.8]].map(([x, z]) => K.bush(p, x, z, 1.7));
    S.lanterns = [
      ...lanternString(p, [px - 6.6, 11.5, bz], [px + 6.6, 11.5, bz], 9, 0.5),
      ...lanternString(p, [px + 6.6, 11.5, bz], [px + 15, 8.8, pz - 8], 8, 1.1),
      ...lanternString(p, [px - 6.6, 11.5, bz], [px - 11, 8.8, pz - 7], 7, 1.0),
    ];
    box(p, 0.3, 8.8, 0.3, 0xffffff, px - 11, 4.4, pz - 7, { r: 0.05 }); box(p, 0.3, 8.8, 0.3, 0xffffff, px + 15, 4.4, pz - 8, { r: 0.05 });
    S.bunches = [[px - 6.6, bz + 0.6], [px + 6.6, bz + 0.6], [px - 10.4, pz - 2.5], [px + 11.6, pz - 1.5], [px - 11, pz - 7], [px + 15, pz - 8]].map(([x, z], k) => { const b = bunch(7, 20 + k, 1.0, 3.8); b.position.set(x, 0.2, z); p.add(b); return b; });
    S.lanternLight = new THREE.PointLight(0xffc27a, 0, 40, 1.6); S.lanternLight.position.set(px, 8, pz - 2); p.add(S.lanternLight);
  }
  S.party.visible = false;
  S.lanternsOn = (k) => { S.lanterns.forEach((m) => { m.emissiveIntensity = 0.25 + 1.1 * k; }); S.lanternLight.intensity = 30 * k; };
  // the cake (two hundred pounds of chocolate, extra cherries) on its cart
  S.cart = cart(); scene.add(S.cart);
  S.bday = K.chocolateCake(S.cart, 0, 1.8, 0, 0.55);
  S.cherries = [cherryTop(S.cart, 0.66, 1.8 + 7.3 * 0.55 + 0.05, 6, 1), cherryTop(S.cart, 1.27, 1.8 + 5.3 * 0.55 + 0.05, 10, 2), cherryTop(S.cart, 1.87, 1.8 + 3.0 * 0.55 + 0.05, 14, 3)];
  S.cart.visible = false;
  // last summer's fair cake, on Grandma's wagon (the flashback)
  S.wagon = wagon(); scene.add(S.wagon); S.wagon.visible = false;
  S.wagonCake = K.chocolateCake(S.wagon, 0, 2.3, 0, 0.42);
  // the cat on the mayor's top hat (parented to his head while it rides there)
  S.catOnHat = (on) => { if (on) { S.mayor.head.add(S.cat.root); S.cat.root.visible = true; S.cat.at(0, 2.58, 0.05, 0); } else { scene.add(S.cat.root); S.cat.root.visible = false; } };
  // balloon bunches that fly away after SURPRISE
  S.flyers = Array.from({ length: 5 }, (_, k) => { const b = bunch(6, 50 + k, 1.2, 3.4); b.visible = false; scene.add(b); return b; });
  // a big blue balloon in Grandma's hand
  S.gmBalloon = holdIn(S.grandma, balloon(0x3f8cff, 3.0, 9), 'L', [0, -2.4, 0.4], [0, 0, 0]); S.gmBalloon.visible = false;

  // a mossy stump under the willow, right beside Sir Shelly's spot (where Grandma sits)
  S.stump = new THREE.Group(); scene.add(S.stump);
  { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, 1.4, 14), mat(0x7a5236, { roughness: 0.95, flatShading: true })); st.position.y = 0.7; st.castShadow = st.receiveShadow = true; S.stump.add(st);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.97, 0.97, 0.12, 14), mat(0xd8b080, { roughness: 0.9 })); top.position.y = 1.42; S.stump.add(top);
    for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(geo('moss', () => new THREE.SphereGeometry(0.35, 8, 6)), mat(0x5dbb4f, { roughness: 1, flatShading: true })); const a = k * 1.7; m.position.set(Math.cos(a) * 1.0, 0.25, Math.sin(a) * 1.0); m.scale.set(1.3, 0.6, 1.1); S.stump.add(m); } }
  S.stump.position.set(SHELLY_UW[0] - 2.4, 0, SHELLY_UW[1] + 0.2);
  // ---------- confetti ----------
  { const n = 260, r = rng(31); S.conf = [];
    const cols = [0xff5c8a, 0xffd34d, 0x3ecf8e, 0x4aa0ff, 0xb68cf0, 0xff8a3d, 0xffffff];
    const g = geo('mvconf', () => new THREE.PlaneGeometry(0.32, 0.18));
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: cols[i % cols.length], side: THREE.DoubleSide })); m.visible = false; scene.add(m);
      m.userData = { a: r() * Math.PI * 2, v: 6 + r() * 10, up: 8 + r() * 10, sp: r() * 8, ph: r() * 6 }; S.conf.push(m); }
    S.confetti = (c, t) => S.conf.forEach((m) => { const u = m.userData; m.visible = t > 0 && t < 7;
      if (!m.visible) return; const tt = Math.min(t, 7), drag = 1 - Math.exp(-tt * 1.6);
      m.position.set(c[0] + Math.cos(u.a) * u.v * drag * 0.8, Math.max(0.05, c[1] + u.up * drag - 1.6 * tt), c[2] + Math.sin(u.a) * u.v * drag);
      m.rotation.set(tt * u.sp + u.ph, tt * 3 + u.ph, tt * 2); }); }

  // ---------- Sunny Hill, east along Main Street ----------
  K.shop(scene, { x: SUNNY[0], z: SUNNY[1], W: 28, H: 15, D: 18, wall: 0xfff1d6, awning: [0xffc94d, 0xffffff], sign: 'SUNNY HILL', signBg: '#ff9f43', signFg: '#ffffff' });
  { const [sx, sz] = SUNNY;
    K.signBoard(scene, 'HOME FOR GRANDPARENTS', sx - 1, 12.2, sz + 0.4, 10, 1.1, { bg: '#ffffff', fg: '#ff7a1a', border: '#ff9f43' });
    for (let k = 0; k < 9; k++) { const sun = box(scene, 0.25, 1.6, 0.1, 0xffc94d, sx + 9 + Math.cos(k / 9 * 6.283) * 2.2, 16.8 + Math.sin(k / 9 * 6.283) * 2.2, sz - 0.5, { r: 0.04 }); sun.rotation.z = k / 9 * 6.283 + Math.PI / 2; }
    const disc = new THREE.Mesh(new THREE.CircleGeometry(1.5, 24), mat(0xffc94d, { emissive: 0xffa000, emissiveIntensity: 0.3 })); disc.position.set(sx + 9, 16.8, sz - 0.4); scene.add(disc);
    // the garden: a lawn with flowers, a long table
    const lawn = new THREE.Mesh(new THREE.PlaneGeometry(30, 9), mat(0x6fd05a, { roughness: 0.95 })); lawn.rotation.x = -Math.PI / 2; lawn.position.set(sx, 0.03, sz + 5.2); lawn.receiveShadow = true; scene.add(lawn);
    for (let k = 0; k < 12; k++) K.bush(scene, sx - 14 + k * 2.55, sz + 9.2, 0.6);
    S.sunTable = partyTable(scene, sx, sz + 5.0, 0); S.sunTable.scale.set(1.5, 1, 1.1);
    S.elders = ELDERS.map((l, i) => mk('elder' + i, l));
  }
  // a slice of cake (on a plate), for the folks at Sunny Hill
  S.slices = Array.from({ length: 6 }, () => { const g = new THREE.Group();
    const pl = new THREE.Mesh(geo('pplate', () => new THREE.CylinderGeometry(0.5, 0.42, 0.08, 14)), mat(0xffffff)); g.add(pl);
    const sl = new THREE.Mesh(geo('slice', () => new THREE.CylinderGeometry(0.42, 0.42, 0.55, 12, 1, false, 0, 1.1)), mat(0x5a2e16, { roughness: 0.5 })); sl.position.y = 0.32; g.add(sl);
    const ch = new THREE.Mesh(geo('cherry', () => new THREE.SphereGeometry(0.32, 12, 10)), mat(0xd9102a, { roughness: 0.15 })); ch.scale.setScalar(0.45); ch.position.set(0.18, 0.72, 0.15); g.add(ch);
    g.visible = false; scene.add(g); return g; });

  // the trail of crumbs: from where the cart stood, out of the park, up Main Street to Sunny Hill's gate
  { const route = [[CART0[0], CART0[1]], [CART0[0] + 3, -24.0], [106, -13.0], [109, -5.0], [SUNNY[0] - 2, -5.0], [SUNNY[0] - 1, -13.5]];
    const pts = []; const r = rng(77);
    for (let i = 0; i < route.length - 1; i++) { const [ax, az] = route[i], [bx, bz] = route[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.round(L * 3.2);
      for (let k = 0; k < n; k++) { const f = (k + r()) / n; pts.push([lerp(ax, bx, f) + (r() - 0.5) * 1.1, lerp(az, bz, f) + (r() - 0.5) * 1.1, r()]); } }
    const im = new THREE.InstancedMesh(geo('crumb2', () => new THREE.BoxGeometry(0.2, 0.14, 0.2)), mat(0x5a2e16, { roughness: 0.7 }), pts.length);
    const M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), v = new THREE.Vector3();
    pts.forEach(([x, z, k], i) => { const az = Math.abs(z), y = az > 7 && az < 12 ? 0.57 : 0.08; e.set(k * 3, k * 7, k * 2); q.setFromEuler(e); const ss = 0.7 + k * 0.9; M4.compose(v.set(x, y, z), q, sc.set(ss, ss, ss)); im.setMatrixAt(i, M4);
      if (k > 0.93) im.setColorAt(i, new THREE.Color(0xd9102a)); else im.setColorAt(i, new THREE.Color(k > 0.5 ? 0x5a2e16 : 0x7a4422)); });
    im.frustumCulled = false; scene.add(im); S.trail = im; im.visible = false; }

  // ---------- reset ----------
  const base = S.reset;
  S.reset = () => {
    base();
    S.stageBalloons.visible = false; S.note.visible = false; S.gmCan.visible = false; S.water(null, null, 0, false); S.drip(null, 0, false);
    S.disguise.visible = false; S.cap.visible = true; S.catOnHat(false); S.mBino.visible = false; S.plan.visible = false;
    S.board.visible = false; S.banNow.visible = false; S.cake.g.visible = false; S.bunches.forEach((b) => { b.scale.setScalar(1); });
    for (const h of Object.values(S.hats)) h.visible = false;
    S.chocSlip(false); S.party.visible = false; S.lanternsOn(0); S.cart.visible = false; S.wagon.visible = false; S.gmBalloon.visible = false;
    S.flyers.forEach((b) => { b.visible = false; }); S.confetti([0, 0, 0], 0); S.slices.forEach((s) => { s.visible = false; });
    S.elders.forEach((c) => { c.root.visible = false; }); S.trail.visible = false;
    S.bday.g.visible = true; S.cherries.forEach((c) => { c.visible = true; });
  };
  return S;
}
