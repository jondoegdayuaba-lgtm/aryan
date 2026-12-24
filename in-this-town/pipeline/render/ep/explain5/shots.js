// Shot list for "Explained #5: Why do onions make you cry?". Story in the kitchen (Dad chopping one onion, Mom at the
// stove and Lily at the table all in tears; little brother Max in his swimming goggles at the end), the science in the
// dioramas (the wall of onion cells, the giant knife, the gas; the giant eye, its nerves and the flood of tears; the
// rabbit and the wild onion; dull knife against sharp), labels drawn over the picture, and an end card.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeHome, ISL, IY, BOARD, FRIDGE, TABLE, CELLS, EYE, WILD } from './sets.js';

export const makers = { home: () => makeHome() };
export const captionStyle = { size: 96, weight: 900, stroke: 0.16, shadow: 0.5, y: 0.73, color: '#ffffff', voiceColor: '#ffe11f', voiceScale: 1.2 };
export const style = { roblox: true };

const EXTRA = [];   // per-shot 2D extras
const SCR = {};     // screen positions written by the shots each frame
let END = 0;

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s, le = (id) => line(id).e, w = (id, i) => line(id).words[i].s;
  const shots = [];
  const add = (start, fx, run, x2 = null) => { EXTRA[shots.length] = x2; shots.push({ start, set: 'home', fx, run }); };
  const cam = (C, T, u, a, b, la, lb, fov = 42, shake = 0.02, e = ease) => {
    const k = e(clamp(u)); const p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    C.position.set(p[0] + noise1(T * 0.9, 1) * shake, p[1] + noise1(T * 0.8, 2) * shake, p[2] + noise1(T * 0.7, 3) * shake);
    C.up.set(0, 1, 0); C.lookAt(l[0] + noise1(T * 0.6, 4) * shake * 0.6, l[1] + noise1(T * 0.5, 5) * shake * 0.6, l[2]);
    C.fov = fov; C.near = 0.1; C.far = 6000; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
  };
  const camV = (C, T, p, l, fov = 50, shake = 0.02) => {
    C.position.set(p.x + noise1(T * 0.9, 1) * shake, p.y + noise1(T * 0.8, 2) * shake, p.z + noise1(T * 0.7, 3) * shake);
    C.up.set(0, 1, 0); C.lookAt(l); C.fov = fov; C.near = 0.05; C.far = 6000; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
  };
  const HOME = { exposure: 1.02, bloom: [0.28, 0.5, 0.88], vignette: 0.3, sat: 1.12 };
  const DIO = { exposure: 1.0, bloom: [0.4, 0.5, 0.82], vignette: 0.42, sat: 1.12 };
  const headOf = (c) => { c.root.updateMatrixWorld(true); const m = new THREE.Vector3(); c.head.getWorldPosition(m); m.y += 0.6 * c.root.scale.y; return m; };
  const faceOf = (c) => { const h = headOf(c), r = c.root.rotation.y, k = c.root.scale.y; return h.add(new THREE.Vector3(Math.sin(r) * 1.2 * k, -0.55 * k, Math.cos(r) * 1.2 * k)); };
  const aim = (C, T, u, c, a, b, lo = [0, -0.3, 0], fov = 40, shake = 0.012) => {
    const h = headOf(c); const k = ease(clamp(u)); const o = lerpV(a, b ?? a, k);
    camV(C, T, new THREE.Vector3(h.x + o[0], h.y + o[1], h.z + o[2]), new THREE.Vector3(h.x + lo[0], h.y + lo[1], h.z + lo[2]), fov, shake);
  };
  const toScr = (C, v) => { const p = v.clone().project(C); return [(p.x + 1) / 2, (1 - p.y) / 2]; };
  const Cl = (x, y, z) => [CELLS[0] + x, y, CELLS[1] + z];
  const Ey = (x, y, z) => [EYE[0] + x, y, EYE[1] + z];
  const Wl = (x, y, z) => [WILD[0] + x, y, WILD[1] + z];
  const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);
  const flash = (fx, t, k = 0.7) => { fx.flash = k * Math.max(0, 1 - t / 0.16); };

  // the family: Dad chopping behind the island, Mom stirring at the stove, Lily at the table
  const DZ = BOARD[1] - 2.3;
  const dad = (S, T, fc = 'cry', chop = true, extra = {}) => {
    const c = chop ? Math.abs(Math.sin(T * 7.5)) : 0.3;
    S.put(S.dad, BOARD[0] + 0.4, DZ, 0, { armR: [-1.05 - 0.45 * c, 0, -0.08], armL: [-0.95, 0, 0.32], head: [0.32, 0, 0], ...extra }, fc);
    const h = S.hand(S.dad, true, 1.75); S.knifeAt(h, new THREE.Vector3(0.15, -0.55 + c * 0.25, 1));
    return c;
  };
  const mom = (S, T, fc = 'sob') => S.put(S.mom, -3.0, -6.2, 0.55, { armR: [-1.3 + Math.sin(T * 5) * 0.15, 0, 0.2], armL: [-1.1, 0, -0.2], head: [0.05, 0, 0] }, fc);
  const lily = (S, T, fc = 'sob', pose = {}) => S.put(S.lily, TABLE[0] - 1.5, TABLE[1] - 2.9, 0, { sit: true, armL: [-1.3, 0, 0.25], armR: [-1.3, 0, -0.25], ...pose }, fc, 1.0);
  const onTop = (x, z, y = 0.6) => new THREE.Vector3(x, IY + y, z);
  const boardGas = () => onTop(BOARD[0] + 0.8, BOARD[1], 0.9);

  // 1. "This dad is chopping one onion.": the kitchen; push in on Dad at the island, chopping, in tears
  add(0, HOME, (T, t, u, S, C) => {
    S.reset(); const c = dad(S, T); S.pieces(Math.floor(T * 4));
    mom(S, T); lily(S, T);
    S.gas(0.4, T, boardGas(), faceOf(S.dad), { speed: 0.3, reach: 0.7, arc: 0.25, spread: 0.6, size: 0.8 });
    const b = BOARD;
    cam(C, T, u, [b[0] - 2.6, IY + 3.4, b[1] + 6.4], [b[0] - 1.8, IY + 3.0, b[1] + 4.6], [b[0] + 0.4, IY + 1.5, DZ + 0.6], null, 46, 0.01);
  }, { labels: [{ text: '🧅 ONE ONION', x: 0.5, y: 0.13, t0: w('n01', 5) - 0.05, color: '#ffe11f' }] });
  // 2. "And the whole family is crying.": Mom at the stove, Lily at the table
  add(ls('n02') - 0.1, HOME, (T, t, u, S, C) => {
    S.reset(); dad(S, T); S.pieces(10); mom(S, T, 'cry');
    aim(C, T, u, S.mom, [2.2, 0.3, 5.0], [1.8, 0.2, 4.2], [0, -0.6, 0], 42);
  });
  add(w('n02', 3) - 0.1, HOME, (T, t, u, S, C) => {
    S.reset(); dad(S, T); S.pieces(10); lily(S, T, 'cry');
    S.gas(0.5, T, boardGas(), faceOf(S.lily), { speed: 0.3, spread: 1.4 });
    aim(C, T, u, S.lily, [-1.0, 0.4, 4.8], [-0.7, 0.3, 4.0], [0, -0.6, 0], 42);
  });
  // 3. "Why is dinner so sad?!": Dad, close, knife in the air
  add(ls('d1') - 0.1, HOME, (T, t, u, S, C) => {
    S.reset(); S.pieces(12);
    S.put(S.dad, BOARD[0] + 0.4, DZ, 0, { armR: [-2.2 + Math.sin(T * 6) * 0.15, 0, -0.1], armL: [-1.6, 0, 0.6], head: [-0.1, 0, Math.sin(T * 4) * 0.08] }, T < w('d1', 3) ? 'tearyTalk' : 'cry');
    const h = S.hand(S.dad, true, 1.75); S.knifeAt(h, new THREE.Vector3(0, 1, 0.3), new THREE.Vector3(0, 0, -1));
    S.gas(0.4, T, boardGas(), faceOf(S.dad), { speed: 0.3, reach: 0.7, arc: 0.25, spread: 0.6, size: 0.8 });
    aim(C, T, u, S.dad, [1.4, 1.6, 7.4], [1.1, 1.4, 6.2], [0, -0.35, 0], 42);
  });
  // 4. "Nobody's sad. The onion is fighting back.": the onion, with a face; a puff of purple gas
  add(ls('n03') - 0.1, HOME, (T, t, u, S, C) => {
    S.reset(); S.pieces(14);
    const on = smooth(w('n03', 3) - 0.05, w('n03', 3) + 0.15, T);
    S.hero.face.visible = on > 0.5; S.hero.g.scale.setScalar(0.62 * (1 + 0.12 * Math.sin(clamp((T - w('n03', 3)) / 0.3) * Math.PI)));
    S.hero.g.rotation.z = on > 0.5 ? Math.sin(T * 14) * 0.04 * smooth(w('n03', 5), w('n03', 5) + 0.2, T) : 0;
    const o = S.hero.g.position;
    S.gas(smooth(w('n03', 5) - 0.1, w('n03', 5) + 0.4, T), T, o.clone().add(new THREE.Vector3(0, 1.2, 0)), o.clone().add(new THREE.Vector3(0.5, 4.6, 2)), { speed: 0.5, spread: 1.4 });
    cam(C, T, u, [o.x + 0.6, o.y + 1.4, o.z + 5.4], [o.x + 0.3, o.y + 1.1, o.z + 4.0], [o.x, o.y + 0.9, o.z], null, 40, 0.008);
  }, { labels: [{ text: '😤 FIGHTING BACK', x: 0.5, y: 0.14, t0: w('n03', 5) - 0.05, color: '#c9a2ff' }] });
  // 5. "An onion is made of...": down into the cut face, white flash...
  add(ls('n04') - 0.1, HOME, (T, t, u, S, C) => {
    S.reset(); S.pieces(14);
    const o = S.cutOnion.g.position;
    const cx = o.x - 0.36, cy = o.y + 0.52;
    cam(C, T, u, [cx + 0.6, cy + 4.0, o.z + 3.2], [cx, cy + 1.2, o.z + 0.45], [cx, cy, o.z], null, 42, 0.004, easeIn);
  });
  // ...millions of tiny cells, like little water balloons: the wall of cells
  add(w('n04', 4) - 0.1, DIO, (T, t, u, S, C, fx) => {
    S.reset(); flash(fx, t);
    const wob = smooth(w('n04', 10), w('n04', 12), T);
    S.cells.set(T * (1 + wob * 1.5));
    cam(C, T, u, Cl(1.0, 9.0, 9.0), Cl(1.6, 9.8, 30.0), Cl(0, 9.6, 0), Cl(0, 9.8, 0), 48, 0.01, easeOut);
  }, { labels: [{ text: '🔬 MILLIONS OF CELLS', x: 0.5, y: 0.13, t0: w('n04', 5) - 0.05, color: '#ffe11f' },
    { text: '🎈 LIKE WATER BALLOONS', x: 0.5, y: 0.2, t0: w('n04', 11) - 0.05, color: '#9fe3ff' }] });
  // 6. "Inside, it keeps two chemicals apart, like two kids who can't sit together.": the middle cell, close
  add(ls('n05') - 0.1, DIO, (T, t, u, S, C) => {
    S.reset(); S.cells.set(T);
    const h = S.cells.hero; const kids = smooth(w('n05', 7), w('n05', 8), T);
    h.bl.position.x = -0.5 - kids * 0.08 + Math.sin(T * 20) * 0.02 * kids; h.ye.position.x = 0.5 + kids * 0.08 - Math.sin(T * 20) * 0.02 * kids;
    const p = h.c.position, c0 = CELLS;
    cam(C, T, u, [c0[0] + p.x + 0.3, p.y + 0.5, c0[1] + 6.0], [c0[0] + p.x + 0.1, p.y + 0.2, c0[1] + 3.6], [c0[0] + p.x, p.y, c0[1] + 0.3], null, 42, 0.006);
    h.c.updateMatrixWorld(true);
    SCR.blue = toScr(C, h.bl.getWorldPosition(new THREE.Vector3())); SCR.yel = toScr(C, h.ye.getWorldPosition(new THREE.Vector3()));
  }, { labels: [{ text: '🔵 ENZYME', at: 'blue', dy: -0.14, t0: w('n05', 3) - 0.05, color: '#7fb8ff' },
    { text: '🟡 SULFUR', at: 'yel', dy: 0.14, t0: w('n05', 4) - 0.05, color: '#ffe11f' }] });
  // 7. "But when the knife slices the cells open, the two chemicals mix.": the giant blade comes down
  add(ls('n06') - 0.1, DIO, (T, t, u, S, C) => {
    S.reset();
    const top = S.cells.top;
    const k = smooth(w('n06', 3), w('n06', 11) + 0.2, T);
    const y = lerp(top + 14, S.cells.Y0 - 1.0, k);
    S.cells.set(T, { cuts: [{ x: 0, y, r: 2.6 }], mix: smooth(w('n06', 9), w('n06', 11) + 0.4, T) });
    cam(C, T, u, Cl(3.4, 12.0, 23.0), Cl(2.4, 9.6, 19.0), Cl(0, 10.0, 0), Cl(0, 8.5, 0), 48, 0.012);
  }, { stamp: { text: 'SLICE! 🔪', t0: w('n06', 4), y: 0.2, color: '#ffffff' } });
  // 8. "And they turn into a gas that floats up into the air.": purple gas rising from the burst cells...
  add(ls('n07') - 0.1, DIO, (T, t, u, S, C) => {
    S.reset();
    S.cells.set(T, { cuts: [{ x: 0, y: S.cells.Y0 - 1.0, r: 2.6, show: false }], mix: 1, gas: smooth(ls('n07'), w('n07', 5), T) });
    cam(C, T, u, Cl(2.0, 7.0, 14.0), Cl(1.0, 14.0, 13.0), Cl(0, 8.0, 0), Cl(0, 17.0, 0), 50, 0.01);
  }, { labels: [{ text: '💨 GAS!', x: 0.5, y: 0.14, t0: w('n07', 5) - 0.05, color: '#c9a2ff' }] });
  // ...and in the kitchen, up off the board and all the way across to Lily
  add(w('n07', 7) - 0.1, HOME, (T, t, u, S, C, fx) => {
    S.reset(); flash(fx, t, 0.5); dad(S, T, 'cry'); S.pieces(16); lily(S, T, 'teary', { head: [0.1, -0.3, 0] });
    const k = smooth(w('n07', 7), le('n07') + 0.3, T);
    const lh = faceOf(S.lily);
    S.gas(1, T, boardGas(), lh, { speed: 0.42, spread: 1.6, size: 1.2 });
    cam(C, T, u, [5.4, 5.6, 10.5], [5.2, 5.3, 9.2], [3.8, 4.5, -1.6], [4.4, 4.5, -1.0], 48, 0.01);
  });
  // 9. "I didn't even touch it!": Lily, the gas round her face
  add(ls('l1') - 0.1, HOME, (T, t, u, S, C) => {
    S.reset(); lily(S, T, T < w('l1', 3) ? 'tearyTalk' : 'cry', { armL: [-1.1 + Math.sin(T * 8) * 0.15, 0, -1.15], armR: [-1.1 - Math.sin(T * 8) * 0.15, 0, 1.15] });
    const lh = faceOf(S.lily);
    S.gas(1, T, boardGas(), lh.clone().add(new THREE.Vector3(0.3, 0.3, 0.2)), { speed: 0.42, spread: 1.2 });
    aim(C, T, u, S.lily, [-0.9, 0.2, 5.0], [-0.6, 0.1, 4.2], [0, -0.6, 0], 42);
  });
  // 10. "When that gas reaches your eyes, it bugs the nerves there.": the giant eye
  add(ls('n08') - 0.1, DIO, (T, t, u, S, C, fx) => {
    S.reset(); flash(fx, t);
    S.eye.set(T, { gas: 1, sting: smooth(w('n08', 6), w('n08', 9), T) });
    cam(C, T, u, Ey(-3.0, 10.0, 26.0), Ey(-1.0, 9.4, 19.0), Ey(-2.0, 9.0, 0), Ey(0, 9.0, 0), 46, 0.01);
  }, { labels: [{ text: '⚡ NERVES', x: 0.5, y: 0.14, t0: w('n08', 9) - 0.05, color: '#ffe066' }] });
  // 11. "So your eyes do the only thing they can. They flood with tears to wash it away."
  add(ls('n09') - 0.1, DIO, (T, t, u, S, C) => {
    S.reset();
    const tears = smooth(w('n09', 10) - 0.1, w('n09', 13), T);
    S.eye.set(T, { gas: 1, sting: 1 - smooth(w('n09', 14), le('n09'), T) * 0.7, tears, wash: smooth(w('n09', 14), le('n09') + 0.2, T) });
    cam(C, T, u, Ey(1.5, 9.5, 19.0), Ey(0.5, 6.5, 22.0), Ey(0, 9.0, 0), Ey(0, 5.5, 0), 48, 0.012);
  }, { labels: [{ text: '💧 TEARS TO WASH IT AWAY', x: 0.5, y: 0.14, t0: w('n09', 12) - 0.05, color: '#9fe3ff' }] });
  // 12. "It's the onion's secret weapon.": the onion, smug...
  add(ls('n10') - 0.1, HOME, (T, t, u, S, C) => {
    S.reset(); S.pieces(16); S.hero.face.visible = true;
    const o = S.hero.g.position;
    S.gas(0.6, T, o.clone().add(new THREE.Vector3(0, 1.2, 0)), o.clone().add(new THREE.Vector3(-0.5, 4.6, 2)), { speed: 0.4 });
    cam(C, T, u, [o.x - 1.4, o.y + 0.8, o.z + 4.2], [o.x - 0.8, o.y + 0.9, o.z + 3.4], [o.x, o.y + 0.9, o.z], null, 40, 0.008);
  }, { labels: [{ text: '🛡️ SECRET WEAPON', x: 0.5, y: 0.14, t0: w('n10', 3) - 0.05, color: '#c9a2ff' }] });
  // ...in the wild: a rabbit hops up to a wild onion, bites, and hops off in tears
  add(w('n10', 5) - 0.1, HOME, (T, t, u, S, C, fx) => {
    S.reset(); flash(fx, t, 0.4);
    const tB = w('n10', 9), tAway = w('n10', 13) + 0.05;
    const inK = smooth(w('n10', 5), tB - 0.2, T), out = smooth(tAway, tAway + 0.9, T);
    const bite = smooth(tB - 0.25, tB, T) * (1 - smooth(tB + 0.35, tB + 0.55, T));
    const cry = T > tB + 0.3;
    const x = lerp(7.5, 1.9, inK) + out * 6, z = 0.3 + out * 2.5;
    const ryC = lerp(-Math.PI / 2, -0.92, smooth(tB + 0.3, tB + 0.55, T)), ry = lerp(ryC, Math.PI / 2, smooth(tAway, tAway + 0.25, T));
    S.wild.set(T, { x, z, ry, hop: inK < 1 ? (T - w('n10', 5)) * 2.4 : out > 0 ? (T - tAway) * 2.6 : 0, bite, cry,
      puff: smooth(tB, tB + 0.3, T), at: [0.3, 0.7, 0.2] });
    cam(C, T, u, Wl(-4.0, 2.1, 4.8), Wl(-3.4, 2.0, 4.2), Wl(1.2, 1.3, 0.2), Wl(1.0, 1.2, 0.2), 44, 0.01);
  }, { labels: [{ text: '🐰 NOT TODAY', x: 0.5, y: 0.14, t0: w('n10', 10) - 0.05, color: '#ffffff' }] });
  // 13. "Want to cry less? Put the onion in the fridge first.": the fridge door opens, the onion goes in...
  add(ls('n11') - 0.1, HOME, (T, t, u, S, C) => {
    S.reset(); S.pieces(0);
    const op = smooth(w('n11', 4) - 0.3, w('n11', 6), T);
    S.fridgeOpen(op);
    const [fx0, fz0] = FRIDGE;
    S.put(S.dad, fx0 + 2.9, fz0 + 3.0, -Math.PI / 2 - 0.3, { armR: [-1.4 - op * 0.2, 0, -0.1], armL: [-0.4, 0, 0.1], head: [0.1, -0.3, 0] }, 'happy');
    const h = S.hand(S.dad, true, 1.95);
    const inF = smooth(w('n11', 8), w('n11', 10), T);
    const p = h.clone().add(new THREE.Vector3(0, -0.5, 0)).lerp(new THREE.Vector3(fx0 + 0.1, 4.68, fz0 + 0.5), inF);
    S.hero.g.position.copy(p); S.hero.g.scale.setScalar(0.62);
    S.frost(op, T, new THREE.Vector3(fx0, 4.0, fz0 + 2.2));
    cam(C, T, u, [fx0 + 1.0, 6.2, fz0 + 15.0], [fx0 + 1.0, 5.8, fz0 + 13.0], [fx0 + 1.2, 4.8, fz0 + 1.6], null, 50, 0.01);
  }, { labels: [{ text: '❄️ TIP 1: CHILL IT FIRST', x: 0.5, y: 0.13, t0: w('n11', 4) - 0.05, color: '#9fe3ff' }] });
  // ...cold slows the whole thing down: a frosty onion on the board; just a lazy wisp
  add(w('n11', 11) - 0.1, HOME, (T, t, u, S, C) => {
    S.reset(); S.cutOnion.g.visible = false; S.hero.g.visible = false;
    S.coldOnion.g.visible = true; S.coldOnion.whole.visible = false; S.coldOnion.halves.visible = true; S.coldOnion.g.position.set(BOARD[0] + 0.6, IY + 0.29, BOARD[1] - 0.1);
    S.pieces(4);
    const o = S.coldOnion.g.position;
    S.frost(1, T, o.clone().add(new THREE.Vector3(0, 0.3, 0.3)));
    S.gas(0.25, T, o.clone().add(new THREE.Vector3(0, 0.6, 0)), o.clone().add(new THREE.Vector3(0.2, 2.8, 1.5)), { speed: 0.12, spread: 0.5, size: 0.7 });
    cam(C, T, u, [o.x + 2.4, o.y + 2.2, o.z + 6.4], [o.x + 1.8, o.y + 2.6, o.z + 7.6], [o.x, o.y + 0.9, o.z], [o.x - 0.2, o.y + 1.6, o.z - 1.2], 44, 0.008);
  }, { labels: [{ text: '🐢 SLOWER', x: 0.5, y: 0.2, t0: w('n11', 12) - 0.05, color: '#9fe3ff' }] });
  // 14. "And use a sharp knife. It cuts the cells cleanly, so fewer of them burst.": dull against sharp
  add(ls('n12') - 0.1, DIO, (T, t, u, S, C, fx) => {
    S.reset(); flash(fx, t, 0.5);
    const top = S.cells.top, y0 = S.cells.Y0 - 1.0;
    const k = smooth(w('n12', 5), w('n12', 11), T);
    const y = lerp(top + 14, y0, k);
    S.cells.set(T, { cuts: [{ x: -5.2, y, r: 3.6, sharp: false }, { x: 5.2, y, r: 1.0, sharp: true }], mix: 1, gas: smooth(w('n12', 11), w('n12', 14), T), signsOn: true });
    cam(C, T, u, Cl(0, 12.8, 34.0), Cl(0, 12.4, 31.0), Cl(0, 12.6, 0), Cl(0, 12.2, 0), 50, 0.01);
  }, { labels: [{ text: '🔪 TIP 2: SHARP KNIFE', x: 0.5, y: 0.13, t0: w('n12', 3) - 0.05, color: '#ffe11f' }] });
  // 15. "Or you could do what her little brother does.": Max marches in, goggles and a snorkel
  const tMax = ls('n13') - 0.1;
  add(tMax, HOME, (T, t, u, S, C) => {
    S.reset(); dad(S, T, 'cry'); S.pieces(18); lily(S, T, 'sob'); S.goggles.visible = true;
    const k = smooth(w('n13', 3), le('n13') + 0.3, T);
    const p = lerpV([12.0, 0, 7.6], [3.0, 0, 7.6], k);
    S.put(S.max, p[0], p[2], -Math.PI / 2 + 0.5, { walk: k < 1 ? T * 9 : null, walkAmp: 0.9, armL: [-0.4 + Math.sin(T * 9) * 0.5, 0, 0], armR: [-0.4 - Math.sin(T * 9) * 0.5, 0, 0], lean: 0.05 }, 'hugeGrin');
    camV(C, T, new THREE.Vector3(p[0] + 1.2, 3.2, 13.2), new THREE.Vector3(p[0] - 0.6, 2.5, 7.6), 46, 0.01);
  });
  // 16. "Can't get me, onion!": nose to nose with the onion, the gas bouncing off his goggles
  add(ls('m1') - 0.1, HOME, (T, t, u, S, C) => {
    S.reset(); S.pieces(18); S.goggles.visible = true; S.hero.face.visible = true;
    const mx = BOARD[0] - 1.3, mz = BOARD[1] + 3.6;
    S.stool.visible = true; S.stool.position.set(mx, 0, mz);
    S.put(S.max, mx, mz, Math.PI, { armL: [-2.9 + Math.sin(T * 8) * 0.15, 0, 0.35], armR: [-1.35, 0, 0.15], lean: 0.2, bob: Math.abs(Math.sin(T * 6)) * 0.12 }, T < w('m1', 3) + 0.3 ? 'hugeGrin' : 'laugh', 1.6);
    const o = S.hero.g.position, mh = headOf(S.max);
    S.gas(0.7, T, o.clone().add(new THREE.Vector3(0, 1.0, 0)), mh.clone().add(new THREE.Vector3(0.4, 0.0, -0.9)), { speed: 0.5, spread: 0.8, size: 0.6 });
    cam(C, T, u, [o.x + 1.0, o.y + 2.0, o.z - 3.2], [o.x + 0.8, o.y + 1.9, o.z - 2.6], [mh.x, mh.y - 0.35, mh.z], null, 44, 0.01);
  }, { stamp: { text: '🥽 NOPE!', t0: w('m1', 3), y: 0.2, color: '#9fe3ff' } });
  // 17. "He's not even helping. He just likes wearing the goggles.": everyone in tears but him, eating at the table
  add(ls('n14') - 0.1, HOME, (T, t, u, S, C) => {
    S.reset(); dad(S, T, 'cry'); S.pieces(22); mom(S, T, 'cry'); S.goggles.visible = true;
    S.put(S.max, TABLE[0] + 1.5, TABLE[1] - 2.9, 0, { sit: true, armR: [-1.6 + Math.abs(Math.sin(T * 5)) * 0.5, 0, -0.2], armL: [-1.2, 0, 0.3] }, 'smug', 1.15);
    lily(S, T, 'cry');
    S.gas(0.6, T, boardGas(), faceOf(S.lily), { speed: 0.3, spread: 2.2 });
    cam(C, T, u, [7.6, 5.4, 11.2], [7.6, 5.0, 9.6], [7.6, 3.9, 0.7], null, 46, 0.01);
  }, { labels: [{ text: '🥽 NOT EVEN HELPING', x: 0.5, y: 0.13, t0: w('n14', 3) - 0.05, color: '#ffe11f' }] });
  // 18. end card
  END = le('n14') + 0.25;
  add(END, HOME, (T, t, u, S, C, fx) => {
    S.reset(); dad(S, T, 'cry'); S.pieces(22); S.goggles.visible = true;
    S.put(S.max, TABLE[0] + 1.5, TABLE[1] - 2.9, 0, { sit: true, armL: [-2.8, 0, 0.3], armR: [-2.8, 0, -0.3] }, 'laugh', 1.15);
    lily(S, T, 'cry');
    fx.fade = 0.5 * smooth(0, 0.4, t);
    cam(C, T, u, [7.6, 5.0, 9.6], [7.6, 6.0, 12.6], [7.6, 3.9, 0.7], null, 46, 0.008);
  }, { card: true });
  return { shots };
}

// ================= 2D: labels, stamps, the end card =================
const FONT = (px) => `900 ${px}px Montserrat, 'Noto Color Emoji'`;
function pill(ctx, text, cx, cy, size, color, age) {
  const s = age < 0.08 ? 0.6 + 0.6 * (age / 0.08) : age < 0.18 ? 1.2 - 0.2 * ((age - 0.08) / 0.1) : 1;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.font = FONT(size); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let tw = ctx.measureText(text).width;
  const maxW = 920; if (tw + size * 1.2 > maxW) { size = Math.floor(size * (maxW - size * 1.2) / tw); ctx.font = FONT(size); tw = ctx.measureText(text).width; }
  const ph = size * 1.5, pw = tw + size * 1.2;
  ctx.fillStyle = 'rgba(10,18,36,0.8)';
  ctx.beginPath(); ctx.roundRect(-pw / 2, -ph / 2, pw, ph, ph / 2); ctx.fill();
  ctx.lineWidth = size * 0.08; ctx.strokeStyle = color; ctx.stroke();
  ctx.fillStyle = color; ctx.fillText(text, 0, size * 0.05);
  ctx.restore();
}
function bigText(ctx, text, x, y, px, color, maxW) {
  ctx.font = FONT(px);
  const tw = ctx.measureText(text).width;
  if (tw > maxW) { px = Math.floor(px * maxW / tw); ctx.font = FONT(px); }
  ctx.lineJoin = 'round'; ctx.lineWidth = px * 0.2; ctx.strokeStyle = '#000'; ctx.strokeText(text, x, y);
  ctx.fillStyle = color; ctx.fillText(text, x, y);
}
export function overlay(ctx, T, W, H, i) {
  const x = EXTRA[i];
  if (!x) return;
  if (x.labels) for (const l of x.labels) {
    if (T < l.t0 || (l.until && T > l.until)) continue;
    let px = l.x, py = l.y;
    if (l.at && SCR[l.at]) { px = clamp(SCR[l.at][0], 0.3, 0.7); py = clamp(SCR[l.at][1] + (l.dy || 0), 0.1, 0.62); }
    pill(ctx, l.text, W * px, H * py, 58, l.color || '#ffffff', T - l.t0);
  }
  if (x.stamp && T >= x.stamp.t0) {
    const a = T - x.stamp.t0, s = a < 0.1 ? 2.2 - 1.2 * (a / 0.1) : 1, op = 1 - clamp((a - 1.2) / 0.3);
    if (op > 0) {
      ctx.save(); ctx.globalAlpha = op; ctx.translate(W / 2, H * x.stamp.y); ctx.rotate(-0.08); ctx.scale(s, s);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      bigText(ctx, x.stamp.text, 0, 0, 150, x.stamp.color, W * 0.86);
      ctx.restore();
    }
  }
  if (x.card) {
    const a = clamp((T - END) / 0.35);
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    bigText(ctx, '🧅 EXPLAINED #5', W / 2, H * 0.34, 84, '#c9a2ff', W * 0.86);
    bigText(ctx, 'WHY DO ONIONS', W / 2, H * 0.43, 96, '#ffffff', W * 0.88);
    bigText(ctx, 'MAKE YOU CRY?', W / 2, H * 0.5, 120, '#ffe11f', W * 0.88);
    pill(ctx, 'FOLLOW FOR #6 👆', W / 2, H * 0.61, 60, '#ffffff', 1);
    ctx.restore();
  }
}
