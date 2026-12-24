// Sets for "Guess the Shadow #1" (Christmas edition), a new series. A studio far from the family's house (the house
// is imported from Explained #17's sets so the usual lights and helpers are there): a big glowing backdrop (its colour
// changes each round) and five things that take turns in the middle of it:
//  1. a Christmas tree with coloured lights and a gold star, 2. a snowman (top hat, carrot nose, stick arms, a scarf),
//  3. Santa's hat (a bent red cone, a white brim, a pompom), 4. a striped candy cane, 5. Pepper, sitting, three-quarter.
// S.item(k, {shadow, spin, pop}) shows thing k: as a flat black shadow, or in full colour; ITEMS[k] = {cy, d, ry}.
import * as THREE from 'three';
import { box, mat, canvasTex } from '/src/lib.js';
import * as K from '/src/kit.js';
import { Pet } from '/src/animals.js';
import { makeHome as makeHome17 } from '../explain17/sets.js';

export const ST = [-3400, -2600];
// where to look (height of the middle), how far back the camera stands, the item's resting turn
export const ITEMS = [
  { cy: 8.6, d: 50, ry: 0 },
  { cy: 5.0, d: 27, ry: -0.75 },
  { cy: 3.2, d: 19, ry: 0.25 },
  { cy: 4.0, d: 22, ry: 0 },
  { cy: 3.6, d: 19, ry: 0.85 },
];
const BGS = [['#fff6c8', '#ffa21f'], ['#eafcff', '#3aa0ff'], ['#f2ffe8', '#2fbf5a'], ['#fff0f6', '#ff4a8a'], ['#fbf0ff', '#9a4aff']];

export function makeHome() {
  const S = makeHome17();
  const scene = S.scene;
  const G = new THREE.Group(); G.position.set(ST[0], 0, ST[1]); scene.add(G);
  // the backdrop: a soft glow in the middle, a few white snowflake dots
  const bgTex = ([c0, c1], seed) => canvasTex(512, 1024, (g, w, h) => {
    const r = g.createRadialGradient(w / 2, h * 0.46, 10, w / 2, h * 0.46, h * 0.62);
    r.addColorStop(0, c0); r.addColorStop(0.35, c0); r.addColorStop(1, c1); g.fillStyle = r; g.fillRect(0, 0, w, h);
    let s = seed; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    g.fillStyle = 'rgba(255,255,255,0.55)';
    for (let i = 0; i < 70; i++) { const x = rnd() * w, y = rnd() * h, rr = 2 + rnd() * 6; if (Math.hypot(x - w / 2, y - h * 0.46) < 260) continue; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); }
  });
  const BG = BGS.map((c, i) => bgTex(c, 7 + i * 13));
  const bgM = new THREE.MeshBasicMaterial({ map: BG[0], toneMapped: false, fog: false });
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(1, 2), bgM); G.add(bg);
  // lights for the reveal
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(8, 20, 30); G.add(key); key.target.position.set(0, 4, 0); G.add(key.target);
  const fill = new THREE.PointLight(0xfff2e0, 60, 80, 1.2); fill.position.set(-10, 8, 18); G.add(fill);
  const BLACK = new THREE.MeshBasicMaterial({ color: 0x0b0b16, fog: false });

  const items = [];
  // 1. the Christmas tree
  { const g = new THREE.Group(); K.pine(g, 0, 0, 1.0);
    const cols = [0xff4a4a, 0xffd21f, 0x4ac8ff, 0x7aff8a, 0xff8ad0];
    for (let i = 0; i < 40; i++) { const t = i / 40, y = 5.6 + t * 9.6, rad = (1 - t) * 4.4 + 0.6, a = i * 2.39996, c = cols[i % 5];
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.8, roughness: 0.3 }));
      b.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad); g.add(b); }
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(1.2, 0), new THREE.MeshStandardMaterial({ color: 0xffd21f, emissive: 0xffb000, emissiveIntensity: 1.0, metalness: 0.4, roughness: 0.3 }));
    star.position.set(0, 17.0, 0); star.scale.set(1, 1.3, 0.5); g.add(star);
    box(g, 4.2, 2.2, 4.2, 0xd9303d, 0, 1.1, 0, { r: 0.2 });
    items.push(g); }
  // 2. the snowman
  { const g = new THREE.Group(); const snow = mat(0xf6f9ff, { roughness: 0.8 });
    for (const [r, y] of [[2.2, 2.0], [1.6, 5.1], [1.15, 7.4]]) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), snow); m.position.y = y; g.add(m); }
    const hat = mat(0x1e1e26, { roughness: 0.5 });
    { const b = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.16, 24), hat); b.position.y = 8.35; g.add(b);
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 1.4, 24), hat); c.position.y = 9.1; g.add(c);
      const bd = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.84, 0.28, 24), mat(0xd9303d)); bd.position.y = 8.6; g.add(bd); }
    { const n = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.3, 14), mat(0xff8a1f)); n.rotation.x = Math.PI / 2; n.position.set(0, 7.35, 1.65); g.add(n); }
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), hat); e.position.set(s * 0.38, 7.75, 1.02); g.add(e); }
    for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), hat); b.position.set(0, 4.4 + k * 0.6, 1.55 - Math.abs(k - 1) * 0.08); g.add(b); }
    for (const s of [-1, 1]) { const a = box(g, 3.2, 0.2, 0.2, 0x6a4020, s * 2.9, 5.9, 0, { r: 0.06 }); a.rotation.z = s * 0.45;
      const f = box(g, 0.9, 0.14, 0.14, 0x6a4020, s * 4.1, 6.9, 0, { r: 0.05 }); f.rotation.z = s * 1.1; }
    { const sc = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.28, 10, 24), mat(0xd9303d)); sc.rotation.x = Math.PI / 2; sc.position.y = 6.55; g.add(sc);
      const tail = box(g, 0.5, 1.4, 0.2, 0xd9303d, 0.6, 5.8, 0.95, { r: 0.08 }); tail.rotation.z = 0.2; }
    items.push(g); }
  // 3. Santa's hat: a red cone bent over at the top, a fluffy brim, a pompom
  { const g = new THREE.Group(); const red = mat(0xd9202a, { roughness: 0.7 }), wht = mat(0xffffff, { roughness: 0.9 });
    const c1 = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 2.3, 3.2, 24), red); c1.position.y = 1.9; g.add(c1);
    const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.25, 3.4, 24), red); c2.geometry.translate(0, 1.7, 0); c2.position.set(0, 3.4, 0); c2.rotation.z = -1.15; g.add(c2);
    const br = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.62, 14, 32), wht); br.rotation.x = Math.PI / 2; br.position.y = 0.55; g.add(br);
    const pp = new THREE.Mesh(new THREE.SphereGeometry(0.75, 20, 16), wht); pp.position.set(3.05, 3.4 + 1.3, 0); g.add(pp);
    items.push(g); }
  // 4. the candy cane: a tube up, round the hook and down a little; diagonal red and white stripes
  { const g = new THREE.Group(); const pts = [];
    for (let i = 0; i <= 10; i++) pts.push(new THREE.Vector3(0, i * 0.6, 0));
    for (let i = 1; i <= 16; i++) { const a = Math.PI * i / 16; pts.push(new THREE.Vector3(1.5 - Math.cos(a) * 1.5, 6 + Math.sin(a) * 1.5, 0)); }
    for (let i = 1; i <= 3; i++) pts.push(new THREE.Vector3(3, 6 - i * 0.45, 0));
    const curve = new THREE.CatmullRomCurve3(pts);
    const tex = canvasTex(512, 64, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#e01a2a';
      for (let x = -h; x < w + h; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 14, 0); c.lineTo(x + 14 + h, h); c.lineTo(x + h, h); c.fill(); } }, { repeat: [3, 1] });
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 0.5, 18, false), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.25 }));
    g.add(tube); const cap = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), mat(0xffffff, { roughness: 0.25 })); g.add(cap); const cap2 = cap.clone(); cap2.position.set(3, 6 - 1.35, 0); g.add(cap2);
    g.position.x = -1.5; const w = new THREE.Group(); w.add(g); items.push(w); }
  // 5. Pepper, sitting
  { const g = new THREE.Group(); const p = new Pet({ kind: 'dog', fur: 0x9a6a3e, belly: 0xf4e2c8, ear: 0x5a3a24, collar: 0x2f8fd6, tag: 0xf5c542, scale: 1.25 });
    g.add(p.root); p.at(0, 0, 0, 0); p.pose({ sit: 1, ears: 0.3 }); p.setFace('happy'); S.pep = p; items.push(g); }

  for (const g of items) { g.visible = false; G.add(g);
    g.traverse((o) => { if (o.isMesh) { o.userData.mat0 = o.material; o.castShadow = false; } }); }
  S.places.shadow = G;
  let shown = -1, mode = null;
  S.item = (k, { shadow = true, spin = 0, pop = 1, ry = null } = {}) => {
    items.forEach((g, i) => { g.visible = i === k; });
    const g = items[k];
    if (shown !== k || mode !== shadow) {
      g.traverse((o) => { if (o.isMesh && o.userData.mat0) o.material = shadow ? BLACK : o.userData.mat0; });
      shown = k; mode = shadow;
    }
    bgM.map = BG[k];
    g.rotation.y = (ry ?? ITEMS[k].ry) + spin * Math.PI * 2; g.scale.setScalar(pop);
    bg.position.set(0, ITEMS[k].cy, -14); bg.scale.setScalar((ITEMS[k].d + 14) * 0.728 * 1.3 / 2);
    return g;
  };
  const reset0 = S.reset;
  S.reset = () => { reset0(); items.forEach((g) => { g.visible = false; }); };
  return S;
}
