// Sets for "Odd One Out #1" (a new series: spot the different one, three levels).
// The family's house from the Explained series is the base (for the characters and Pepper), plus a quiz stage far away:
// a bright backdrop (yellow, pink, blue per level) with a soft dotted pattern, and three grids that stand facing the
// camera:
//  - level 1: twelve Peppers sitting (one is winking);
//  - level 2: twenty pink-iced donuts with sprinkles (one has no hole);
//  - level 3: thirty rubber ducks turned a little to the side (one has no beak).
// S.quiz(level, T, {pop, recap}) shows one grid; the odd one can bounce; in the recap the three odd ones stand in a row.
import * as THREE from 'three';
import { box, mat, canvasTex, rng, clamp, lerp, easeOut } from '/src/lib.js';
import { Pet } from '/src/animals.js';
import { makeHome as makeHome17 } from '../explain17/sets.js';

export const QUIZ = [-2600, -2600];
// the grids (in the quiz group's space): columns, rows, cell size, the odd one's index, the grid centre height
export const GRIDS = {
  1: { cols: 4, rows: 3, cw: 3.0, ch: 3.9, odd: 6, cy: 10.0, s: 0.8 },
  2: { cols: 4, rows: 5, cw: 2.9, ch: 2.5, odd: 13, cy: 10.0, s: 1.2 },
  3: { cols: 5, rows: 6, cw: 2.15, ch: 2.05, odd: 17, cy: 10.0, s: 1.25 },
};
export const cellPos = (lv, i) => { const g = GRIDS[lv]; const c = i % g.cols, r = Math.floor(i / g.cols);
  return [(c - (g.cols - 1) / 2) * g.cw, g.cy + ((g.rows - 1) / 2 - r) * g.ch, 0]; };

const bgTex = (top, bot) => canvasTex(256, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.14)'; for (let y = 10; y < h; y += 32) for (let x = ((y / 32) % 2) * 16 + 8; x < w; x += 32) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
});

export function makeHome() {
  const S = makeHome17();
  const scene = S.scene;
  const Q = new THREE.Group(); Q.position.set(QUIZ[0], 0, QUIZ[1]); scene.add(Q);
  const BG = { 1: bgTex('#ffe85a', '#ffae2a'), 2: bgTex('#ff8ad0', '#b04ad8'), 3: bgTex('#4ac8ff', '#2a5ae0') };
  const bgM = new THREE.MeshBasicMaterial({ map: BG[1], toneMapped: false });
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(90, 160), bgM); bg.position.set(0, 10, -6); Q.add(bg);
  const kl = new THREE.PointLight(0xffffff, 120, 90, 1.3); kl.position.set(-6, 20, 26); Q.add(kl);
  const fl = new THREE.PointLight(0xfff0e0, 70, 90, 1.3); fl.position.set(8, 2, 22); Q.add(fl);
  const GR = {}; const ITEMS = {};
  const R = rng(17);

  // ---- level 1: twelve Peppers ----
  { const g = new THREE.Group(); Q.add(g); GR[1] = g; ITEMS[1] = [];
    for (let i = 0; i < GRIDS[1].cols * GRIDS[1].rows; i++) {
      const p = new Pet({ kind: 'dog', fur: 0x9a6a3e, belly: 0xf4e2c8, ear: 0x5a3a24, collar: 0x2f8fd6, tag: 0xf5c542, scale: 0.6 });
      g.add(p.root); ITEMS[1].push({ o: p, pet: true, s0: GRIDS[1].s, ph: R() * 6, odd: i === GRIDS[1].odd }); } }

  // ---- level 2: twenty donuts (pink icing, sprinkles); the odd one has no hole ----
  const doughM = mat(0xe0a05a, { roughness: 0.7 }), iceM = mat(0xff7ac8, { roughness: 0.35 });
  const sprC = [0xffffff, 0xffe11f, 0x4ac8ff, 0x7aff8a, 0xff4a4a];
  const sprGeo = new THREE.BoxGeometry(0.06, 0.2, 0.06);
  const sprMs = sprC.map((c) => mat(c, { roughness: 0.4 }));
  const donut = (hole) => {
    const d = new THREE.Group();
    if (hole) {
      const t = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.36, 18, 36), doughM); d.add(t);
      const ic = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.3, 14, 36), iceM); ic.position.z = 0.16; ic.scale.z = 0.9; d.add(ic);
    } else {
      const t = new THREE.Mesh(new THREE.SphereGeometry(0.98, 28, 18), doughM); t.scale.set(1, 1, 0.42); d.add(t);
      const ic = new THREE.Mesh(new THREE.SphereGeometry(0.9, 28, 18), iceM); ic.scale.set(1, 1, 0.38); ic.position.z = 0.12; d.add(ic);
    }
    const r = rng(hole ? 5 : 5);
    for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2 + r() * 0.3, rr = hole ? 0.62 + (r() - 0.5) * 0.3 : 0.35 + r() * 0.45;
      const s = new THREE.Mesh(sprGeo, sprMs[k % sprMs.length]); s.position.set(Math.cos(a) * rr, Math.sin(a) * rr, 0.5); s.rotation.z = r() * 3; d.add(s); }
    return d;
  };
  { const g = new THREE.Group(); Q.add(g); GR[2] = g; ITEMS[2] = [];
    for (let i = 0; i < GRIDS[2].cols * GRIDS[2].rows; i++) { const odd = i === GRIDS[2].odd; const d = donut(!odd); g.add(d); ITEMS[2].push({ o: d, s0: GRIDS[2].s, ph: R() * 6, odd }); } }

  // ---- level 3: thirty rubber ducks (turned a little to the side); the odd one has no beak ----
  const yel = mat(0xffd21f, { roughness: 0.35 }), ora = mat(0xff7a1a, { roughness: 0.4 }), blk = mat(0x111111);
  const duck = (beak) => {
    const d = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.55, 20, 14), yel); b.scale.set(1.25, 0.82, 1); d.add(b);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.4, 12), yel); tail.rotation.z = Math.PI / 2 + 0.6; tail.position.set(-0.68, 0.22, 0); d.add(tail);
    const hd = new THREE.Mesh(new THREE.SphereGeometry(0.36, 18, 12), yel); hd.position.set(0.32, 0.6, 0); d.add(hd);
    if (beak) { const bk = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.34, 12), ora); bk.rotation.z = -Math.PI / 2; bk.position.set(0.74, 0.56, 0); bk.scale.set(1, 1, 0.7); d.add(bk); }
    for (const sz of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), blk); e.position.set(0.485, 0.728, sz * 0.293); d.add(e); }
    d.rotation.y = -0.5;
    return d;
  };
  { const g = new THREE.Group(); Q.add(g); GR[3] = g; ITEMS[3] = [];
    for (let i = 0; i < GRIDS[3].cols * GRIDS[3].rows; i++) { const odd = i === GRIDS[3].odd; const d = duck(!odd); g.add(d); ITEMS[3].push({ o: d, s0: GRIDS[3].s, ph: R() * 6, odd }); } }

  const place = (it, x, y, z, s = 1, wig = 0, T = 0) => {
    if (it.pet) {
      const p = it.o; p.root.visible = true; p.at(x, y - 1.75 * it.s0 * s, z, 0.12 * Math.sin(T * 1.3 + it.ph) * wig);
      p.pose({ sit: true, wag: T * 9 + it.ph, ears: 0.6, head: [0, 0.12 * Math.sin(T * 1.7 + it.ph) * wig, 0.1 * Math.sin(T * 1.1 + it.ph) * wig] });
      p.setFace(it.odd ? 'wink' : 'happy'); p.root.scale.setScalar(it.s0 * s);
    } else {
      it.o.visible = true; it.o.position.set(x, y + 0.05 * Math.sin(T * 2 + it.ph) * wig, z); it.o.scale.setScalar(s * it.s0);
      it.o.rotation.z = 0.06 * Math.sin(T * 1.6 + it.ph) * wig;
    }
  };
  const hideAll = () => { for (const lv of [1, 2, 3]) { GR[lv].visible = false; ITEMS[lv].forEach((it) => { if (it.pet) it.o.root.visible = false; else it.o.visible = false; }); } };
  // lv: 1..3; pop: 0..1 the odd one bounces up; recap: the three odd ones in a row; enter: 0..1 the grid pops in
  S.quiz = (lv, T, { pop = 0, enter = 1, recap = 0 } = {}) => {
    hideAll();
    if (recap) {
      bgM.map = BG[3]; bgM.needsUpdate = true;
      [1, 2, 3].forEach((l, k) => { GR[l].visible = true; const it = ITEMS[l][GRIDS[l].odd];
        const s = [1.0, 1.1, 1.3][k] * easeOut(clamp((recap - k * 0.15) / 0.3));
        if (s > 0.01) place(it, (k - 1) * 3.0, 10.6 + 0.15 * Math.sin(T * 3 + k), 0.5, s, 1, T); });
      return;
    }
    bgM.map = BG[lv]; bgM.needsUpdate = true; GR[lv].visible = true;
    ITEMS[lv].forEach((it, i) => {
      const [x, y, z] = cellPos(lv, i);
      const e = clamp((enter - (i % GRIDS[lv].cols) * 0.04 - Math.floor(i / GRIDS[lv].cols) * 0.03) / 0.5);
      const ee = e < 1 ? 1 - Math.pow(1 - e, 3) * (1 + 2.2 * e) : 1;
      let s = Math.max(0.001, ee), zz = z;
      if (it.odd && pop > 0) { s *= 1 + 0.45 * pop; zz += 2.0 * pop; }
      else if (pop > 0) s *= 1 - 0.12 * pop;
      place(it, x, y, zz, s, 1, T);
    });
  };
  // where an item is on screen (for the reveal ring): returns [x 0..1, y 0..1]
  // the centre of the odd one's tell (the dog's face, the donut, the duck) and a radius that encloses it, as fractions
  // of the frame width / height: [x, y, r]
  const ANCH = { 1: [[0, 3.25, 0.4], 1.25], 2: [[0, 0, 0], 1.12], 3: [[0.12, 0.3, 0], 1.0] };
  S.oddScreen = (lv, C) => {
    const it = ITEMS[lv][GRIDS[lv].odd];
    const o = it.pet ? it.o.root : it.o; o.updateMatrixWorld(true);
    const [lp, lr] = ANCH[lv];
    const v = new THREE.Vector3(...lp).applyMatrix4(o.matrixWorld);
    const sc = new THREE.Vector3(); o.matrixWorld.decompose(new THREE.Vector3(), new THREE.Quaternion(), sc);
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(C.quaternion).multiplyScalar(lr * sc.x);
    const e = v.clone().add(right).project(C); v.project(C);
    return [(v.x + 1) / 2, (1 - v.y) / 2, Math.abs(e.x - v.x) / 2];
  };
  S.places.quiz = Q;
  const reset0 = S.reset;
  S.reset = () => { reset0(); hideAll(); };
  S.reset();
  return S;
}
