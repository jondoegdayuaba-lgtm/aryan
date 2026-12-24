// Sets for "Zoom Quiz #1" (a new series: guess what it is from a super zoomed-in picture).
// The family's house from the Explained series is the base (lights, sky, Pepper's model); far away, five little photo
// studios in a row, each a bright backdrop with one thing in the middle:
//  1. a big pink-iced donut with sprinkles (the zoom starts on the sprinkles);
//  2. Pepper, sitting (the zoom starts on her shiny nose);
//  3. a pepperoni pizza on a wooden board (the zoom starts on a pepperoni);
//  4. a game controller with a d-pad, two sticks and four coloured buttons (the zoom starts on the buttons);
//  5. a rubber duck (the zoom starts on its eye).
// ITEMS[k] = { c: the object's centre, d: the detail the zoom starts on, view: the full-view distance }.
import * as THREE from 'three';
import { box, mat, canvasTex, rng } from '/src/lib.js';
import { Pet } from '/src/animals.js';
import { makeHome as makeHome17 } from '../explain17/sets.js';

export const Z0 = [-3200, -2600];
export const GAP = 80;
export const ITEMS = [];

const bgTex = (top, bot) => canvasTex(256, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.13)'; for (let y = 10; y < h; y += 32) for (let x = ((y / 32) % 2) * 16 + 8; x < w; x += 32) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
});

export function makeHome() {
  const S = makeHome17();
  const scene = S.scene;
  const G = new THREE.Group(); scene.add(G);
  const BGS = [['#ff9ad8', '#b04ad8'], ['#7ae08a', '#2aa05a'], ['#ffc04a', '#ff6a2a'], ['#5ac8ff', '#2a5ae0'], ['#4ae0d0', '#1a8aa0']];
  const studio = (k) => {
    const g = new THREE.Group(); g.position.set(Z0[0] + k * GAP, 0, Z0[1]); G.add(g);
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(120, 200), new THREE.MeshBasicMaterial({ map: bgTex(...BGS[k]), toneMapped: false }));
    bg.position.set(0, 10, -12); g.add(bg);
    const kl = new THREE.PointLight(0xffffff, 150, 90, 1.3); kl.position.set(-7, 18, 22); g.add(kl);
    const fl = new THREE.PointLight(0xfff0e0, 60, 90, 1.3); fl.position.set(9, 4, 18); g.add(fl);
    return g;
  };
  const W = (g, x, y, z) => new THREE.Vector3(x, y, z).add(g.position);

  // 1. the donut, standing up, facing the camera
  { const g = studio(0); const d = new THREE.Group(); d.position.set(0, 10, 0); d.scale.setScalar(4.2); g.add(d);
    const doughM = mat(0xe0a05a, { roughness: 0.7 }), iceM = mat(0xff7ac8, { roughness: 0.32 });
    d.add(new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.36, 28, 56), doughM));
    const ic = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.3, 24, 56), iceM); ic.position.z = 0.16; ic.scale.z = 0.9; d.add(ic);
    const r = rng(5), C = [0xffffff, 0xffe11f, 0x4ac8ff, 0x7aff8a, 0xff4a4a, 0x8a5aff];
    for (let k = 0; k < 60; k++) { const a = r() * Math.PI * 2, rr = 0.62 + (r() - 0.5) * 0.42;
      const s = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.1, 4, 8), mat(C[k % C.length], { roughness: 0.35 }));
      const zz = 0.16 + Math.sqrt(Math.max(0, 0.3 * 0.3 - (rr - 0.62) ** 2)) * 0.9;
      s.position.set(Math.cos(a) * rr, Math.sin(a) * rr, zz + 0.01); s.rotation.set(Math.PI / 2 + (r() - 0.5) * 0.5, 0, r() * 3); d.add(s); }
    ITEMS.push({ c: W(g, 0, 10, 0), d: W(g, Math.cos(2.1) * 0.62 * 4.2, 10 + Math.sin(2.1) * 0.62 * 4.2, 0.48 * 4.2), view: 17 }); }

  // 2. Pepper sitting (her own model), with a shiny 3D nose for the close-up
  { const g = studio(1);
    const p = new Pet({ kind: 'dog', fur: 0x9a6a3e, belly: 0xf4e2c8, ear: 0x5a3a24, collar: 0x2f8fd6, tag: 0xf5c542, scale: 1.6 });
    g.add(p.root); p.at(0, 3.6, 0, 0); p.pose({ sit: true, ears: 0.6, head: [0.05, 0, 0] }); p.setFace('happy');
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16), mat(0x1a1210, { roughness: 0.15, metalness: 0.1 }));
    nose.scale.set(1.25, 0.85, 0.75); nose.position.set(0, 0.17, 0.4); p.muzzle.add(nose);
    S.zdog = p; S.znose = nose; ITEMS.push({ c: W(g, 0, 9.5, 0), d: null, view: 19, g }); }

  // 3. a pepperoni pizza on a board, tilted toward the camera
  { const g = studio(2); const z = new THREE.Group(); z.position.set(0, 10, 0); z.rotation.x = 1.05; g.add(z);
    const board = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.6, 0.35, 64), mat(0xc08a54, { roughness: 0.8 })); board.position.y = -0.3; z.add(board);
    const crust = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.42, 20, 72), mat(0xe0a050, { roughness: 0.75 })); crust.rotation.x = Math.PI / 2; z.add(crust);
    const sauce = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.6, 0.12, 64), mat(0xd8401a, { roughness: 0.6 })); z.add(sauce);
    const cheese = new THREE.Mesh(new THREE.CylinderGeometry(4.35, 4.35, 0.14, 64), mat(0xffd860, { roughness: 0.55 })); cheese.position.y = 0.06; z.add(cheese);
    const r = rng(9); const pm = mat(0xb02418, { roughness: 0.5 });
    const spots = [[1.6, 0.7], [-1.4, 1.8], [-2.2, -1.2], [0.6, -2.4], [2.4, -1.4], [-0.4, 0.2], [0.2, 3.0], [-3.0, 0.6], [3.2, 1.6], [1.4, 2.2]];
    spots.forEach(([x, q], k) => { const pp = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.12, 32), pm); pp.position.set(x, 0.16, q); z.add(pp);
      for (let j = 0; j < 4; j++) { const dot = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), mat(0xe8d0b0)); const a = r() * 6.28, rr = r() * 0.5; dot.position.set(x + Math.cos(a) * rr, 0.23, q + Math.sin(a) * rr); z.add(dot); } });
    for (let j = 0; j < 26; j++) { const h = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 0.08), mat(0x3a8a2a)); const a = r() * 6.28, rr = r() * 3.8; h.position.set(Math.cos(a) * rr, 0.2, Math.sin(a) * rr); h.rotation.y = r() * 3; z.add(h); }
    z.updateMatrixWorld(true);
    const dp = new THREE.Vector3(-0.4, 0.22, 0.2); z.localToWorld(dp);
    ITEMS.push({ c: W(g, 0, 10, 0), d: dp.clone(), view: 21 }); }

  // 4. a game controller (original design: a rounded body, two grips, a d-pad, two sticks, four buttons)
  { const g = studio(3); const c = new THREE.Group(); c.position.set(0, 10, 0); c.rotation.x = 0.35; g.add(c);
    const bodyM = mat(0x2a2f3a, { roughness: 0.4 }), dark = mat(0x16181e, { roughness: 0.5 });
    box(c, 8.4, 3.6, 1.4, 0x2a2f3a, 0, 0, 0, { r: 0.6, matOpts: { roughness: 0.4 } });
    for (const s of [-1, 1]) { const gr = new THREE.Mesh(new THREE.CapsuleGeometry(1.35, 2.2, 8, 20), bodyM); gr.position.set(s * 3.3, -1.7, -0.1); gr.rotation.z = s * 0.45; gr.scale.z = 0.62; c.add(gr); }
    box(c, 0.6, 1.8, 0.4, 0x16181e, -2.8, 0.45, 0.72, { r: 0.12 }); box(c, 1.8, 0.6, 0.4, 0x16181e, -2.8, 0.45, 0.72, { r: 0.12 });
    for (const [x, y] of [[-1.3, -1.0], [1.3, -1.0]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.3, 28), dark); b.rotation.x = Math.PI / 2; b.position.set(x, y, 0.7); c.add(b);
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.42, 0.5, 28), mat(0x3a404c, { roughness: 0.6 })); t.rotation.x = Math.PI / 2; t.position.set(x, y, 0.95); c.add(t); }
    const BC = [[0, 0.62, 0x3ad86a], [0.62, 0, 0xff4a4a], [-0.62, 0, 0x4a8aff], [0, -0.62, 0xffd21f]];
    for (const [x, y, col] of BC) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.3, 28), mat(col, { roughness: 0.2, emissive: col, emissiveIntensity: 0.12 })); b.rotation.x = Math.PI / 2; b.position.set(2.8 + x, 0.45 + y, 0.78); c.add(b); }
    box(c, 0.5, 0.22, 0.2, 0x5a606c, -0.55, 1.05, 0.72, { r: 0.08 }); box(c, 0.5, 0.22, 0.2, 0x5a606c, 0.55, 1.05, 0.72, { r: 0.08 });
    c.updateMatrixWorld(true);
    const dp = new THREE.Vector3(2.8 + 0.31, 0.45 + 0.31, 0.95); c.localToWorld(dp);
    ITEMS.push({ c: W(g, 0, 9.4, 0), d: dp.clone(), view: 18 }); }

  // 5. a rubber duck, side-on, facing right
  { const g = studio(4); const d = new THREE.Group(); d.position.set(0, 9, 0); d.scale.setScalar(4.2); d.rotation.y = -0.35; g.add(d);
    const yel = mat(0xffd21f, { roughness: 0.3 }), ora = mat(0xff7a1a, { roughness: 0.4 }), blk = mat(0x111111, { roughness: 0.15 });
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.55, 36, 24), yel); b.scale.set(1.25, 0.82, 1); d.add(b);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.4, 20), yel); tail.rotation.z = Math.PI / 2 + 0.6; tail.position.set(-0.68, 0.22, 0); d.add(tail);
    const hd = new THREE.Mesh(new THREE.SphereGeometry(0.36, 32, 20), yel); hd.position.set(0.32, 0.6, 0); d.add(hd);
    const bk = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.34, 20), ora); bk.rotation.z = -Math.PI / 2; bk.position.set(0.74, 0.56, 0); bk.scale.set(1, 1, 0.7); d.add(bk);
    // the eyes sit on the head's surface (a little out of it), a white glint on each
    const eyeP = new THREE.Vector3(0.485, 0.728, 0.293);
    for (const sz of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.07, 24, 16), blk); e.position.set(0.485, 0.728, sz * 0.293); d.add(e);
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })); hl.position.set(0.51, 0.765, sz * 0.35); d.add(hl); }
    d.updateMatrixWorld(true);
    const dp = eyeP.clone(); d.localToWorld(dp);
    ITEMS.push({ c: W(g, 0, 10.2, 0), d: dp.clone(), view: 17 }); }

  // Pepper's nose position is known only once she is posed: work it out now
  S.zdog.root.updateMatrixWorld(true);
  const np = new THREE.Vector3(); S.znose.getWorldPosition(np); ITEMS[1].d = np.clone();
  S.places.zoom = G;
  const reset0 = S.reset;
  S.reset = () => { reset0(); S.zdog.root.visible = true; };
  S.reset();
  return S;
}
