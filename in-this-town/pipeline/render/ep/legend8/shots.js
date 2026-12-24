// Shot list for "Town Legends #8: The Mitten Tree": a storyteller's winter legend. A bright snowy morning in the park
// (the oak full of mittens, kids, the townsfolk puzzling), Theo and his one bare hand, a blue pre-dawn from his window
// (the alarm clock, the binoculars, the lantern bobbing through the pines), the run across the road, Mrs. Pell under the
// oak; warm flashbacks to her crosswalk and her cottage (the tub, the drying line, the knitting); the mismatched pair;
// the whole town's tree; and the new pair with the yellow star. Filmic grade, film grain, chips, binocular mask, end card.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1, rng } from '/src/lib.js';
import { makeTown, TH, OAK, GATE, SCHOOL, XW, CORNER, DADR, COT, MC } from './sets.js';

export const makers = { town: () => makeTown() };
export const captionStyle = { size: 88, weight: 900, stroke: 0.16, shadow: 0.55, y: 0.73, color: '#ffffff', voiceColor: '#ffd780', voiceScale: 1.15 };
export const style = { roblox: true };

const EXTRA = [];
let BINO = null;
let END = 0;

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s, le = (id) => line(id).e, w = (id, i) => line(id).words[i].s;
  const talk = (T, id, open, shut) => { const L = line(id); if (!L || T < L.s || T > L.e + 0.05) return shut; const on = L.words.some((x) => T >= x.s && T <= x.e + 0.03); return on && Math.sin(T * 26) > -0.35 ? open : shut; };
  const shots = [];
  const hideNear = (S, C) => { const cp = C.position; for (const q of S.items) if (q.it.visible) { const p = q.it.position; if ((p.x - cp.x) ** 2 + (p.y - 0.8 - cp.y) ** 2 + (p.z - cp.z) ** 2 < 6.2) q.it.visible = false; } };
  const add = (start, fx, run, x2 = null) => { EXTRA[shots.length] = x2; shots.push({ start, set: 'town', fx, run: (T, t, u, S, C, f) => { run(T, t, u, S, C, f); hideNear(S, C); S.snowLayout(C); } }); };
  const cam = (C, T, u, a, b, la, lb, fov = 42, shake = 0.02, e = ease) => {
    const k = e(clamp(u)); const p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    C.position.set(p[0] + noise1(T * 0.9, 1) * shake, p[1] + noise1(T * 0.8, 2) * shake, p[2] + noise1(T * 0.7, 3) * shake);
    C.up.set(0, 1, 0); C.lookAt(l[0] + noise1(T * 0.6, 4) * shake * 0.6, l[1] + noise1(T * 0.5, 5) * shake * 0.6, l[2]);
    C.fov = fov; C.near = 0.1; C.far = 5000; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
  };
  const face = (from, to) => Math.atan2(to[0] - from[0], to[1] - from[1]);
  const add3 = (p, d) => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
  const MORN = { exposure: 1.0, bloom: [0.3, 0.5, 0.88], vignette: 0.38, sat: 1.06, sepia: 0.05 };
  const DAWN = { exposure: 1.14, bloom: [0.6, 0.55, 0.78], vignette: 0.55, sat: 1.02, sepia: 0.0 };
  const ROOM = { exposure: 1.1, bloom: [0.5, 0.5, 0.8], vignette: 0.55, sat: 1.0, sepia: 0.03 };
  const FLASH = { exposure: 1.02, bloom: [0.35, 0.5, 0.85], vignette: 0.6, sat: 0.72, sepia: 0.32 };
  const HOME = { exposure: 1.06, bloom: [0.55, 0.55, 0.78], vignette: 0.5, sat: 1.05, sepia: 0.12 };
  const town = (S, T, m, c, snow = true, size = [40, 24, 40]) => { S.reset(m); S.sunAt(c[0], c[2], 0.6); S.snowfall(c, T, size, snow); };
  const inside = (S, m, c) => { S.reset(m); S.sunAt(c[0], c[2], 0.5); };
  const P = (S) => S.THEO_PT;                                   // Theo's pair's branch point
  const PELLP = (S) => [P(S)[0] + 0.5, P(S)[2] - 1.9];          // where Mrs. Pell stands to hang it
  const THEOP = (S) => [P(S)[0] - 2.2, P(S)[2] - 2.6];          // where Theo stops
  const DADP = (S) => [P(S)[0] - 5.0, P(S)[2] - 5.2];
  const TWINP = [0.3, -9.4];                                    // Theo at his window (on the stool), inside
  const near = (S, p, lv = 1, k = 0) => { const L = S.items.filter((q) => q.kind === 'pair' && q.lv <= lv).map((q) => ({ q, d: q.it.position.distanceTo(new THREE.Vector3(...p)) })).sort((a, b) => a.d - b.d); return L[k].q; };

  // ===== a bright snowy morning: the tree that grows mittens =====
  // 1. "In this town, there's a tree...": close on a pair of mittens swinging on a snowy branch
  const tGrow = w('n01', 7);
  add(0, MORN, (T, t, u, S, C) => {
    town(S, T, 'morning', [OAK[0], 4, OAK[1] - 6], true, [30, 20, 30]); S.tree(1, T);
    const it = near(S, P(S), 1, 0).it.position;
    cam(C, T, u, add3([it.x, it.y, it.z], [-1.4, -2.3, -3.5]), add3([it.x, it.y, it.z], [-1.6, -1.9, -4.2]), add3([it.x, it.y, it.z], [0, -0.6, 0]), null, 40, 0.01);
  }, { chip: true });
  // 2. "...that grows mittens.": pull back on the whole oak; a new pair pops onto a branch with a sparkle
  add(w('n01', 5) - 0.1, MORN, (T, t, u, S, C) => {
    town(S, T, 'morning', [OAK[0], 6, OAK[1] - 8], true, [40, 26, 40]); S.tree(1, T);
    const q = near(S, add3(P(S), [3, 1.5, 0]), 1, 2); const k = clamp((T - tGrow) / 0.3);
    q.it.scale.setScalar(k < 1 ? Math.max(0.001, easeOut(k) * (1 + 0.25 * Math.sin(k * Math.PI))) : 1);
    S.burst(add3([q.it.position.x, q.it.position.y, q.it.position.z], [0, -0.8, 0]), 3.2, k > 0 ? 1 - clamp((T - tGrow - 0.2) / 0.5) : 0, T);
    cam(C, T, u, [1.0, 3.6, 13], [1.8, 6.0, 9.2], [0, 6.0, 28], [0, 7.0, 29], 50, 0.012);
  });
  // 3. "Every winter morning, new ones appear on the old oak in the park.": kids run in through the gate to the tree
  add(ls('n02') - 0.1, MORN, (T, t, u, S, C) => {
    town(S, T, 'morning', [0, 4, 16]); S.tree(1, T);
    const k = clamp(t / 3.4);
    S.put(S.girl, lerp(-1.0, -1.6, k), lerp(3.5, 15.0, k), 0.05, { walk: T * 8.5, walkAmp: 0.6, lean: 0.12, armL: [-0.2, 0, 0.1], armR: [-0.2, 0, -0.1] }, 'hugeGrin');
    S.put(S.boy, lerp(1.2, 1.5, k), lerp(0.5, 13.0, k), -0.05, { walk: T * 8.5 + 1, walkAmp: 0.6, lean: 0.12, armR: [-2.6, 0, -0.3] }, 'laugh');
    cam(C, T, u, [2.0, 3.6, 21.5], [2.4, 3.2, 20.2], [0, 2.6, 8], [0, 2.8, 13], 46, 0.015);
  });
  // 4. "Always in pairs.": two pairs swinging side by side
  add(w('n02', 13) - 0.1, MORN, (T, t, u, S, C) => {
    town(S, T, 'morning', [OAK[0], 4, OAK[1] - 6], true, [24, 16, 24]); S.tree(1, T);
    const a = near(S, P(S), 1, 0).it.position, b = near(S, P(S), 0, 0).it.position, m = a.clone().add(b).multiplyScalar(0.5);
    cam(C, T, u, [m.x - 6.6, m.y - 1.2, m.z - 1.3], [m.x - 6.0, m.y - 1.1, m.z - 1.2], [m.x, m.y - 0.9, m.z], null, 42, 0.008);
  }, { chip2: { text: '🧤🧤 ALWAYS IN PAIRS', t0: w('n02', 13) - 0.05, dur: 0.85 } });
  // 5. "Always warm and dry.": the girl's new mittens, pressed to her cheeks
  add(w('n02', 16) - 0.1, MORN, (T, t, u, S, C) => {
    town(S, T, 'morning', [-2, 4, 22]); S.tree(1, T);
    const k = easeOut(clamp((T - w('n02', 17) + 0.2) / 0.35));
    S.mitts(S.girl, 'pink', 'pink');
    S.put(S.girl, -2.4, 23.6, Math.PI + 0.25, { armL: [lerp(-0.9, -1.3, k), 0, lerp(0.2, 0.95, k)], armR: [lerp(-0.9, -1.3, k), 0, lerp(-0.2, -0.95, k)], head: [0, 0, 0.12 * Math.sin(T * 3) * k], twist: 0.12 * Math.sin(T * 5) * k }, k > 0.5 ? 'sweet' : 'happy');
    { const h = S.hand(S.girl, true, 1.9); S.burst([h.x, h.y, h.z - 0.4], 1.6 * k, 0.45 * k * (1 - clamp((T - w('n02', 17) - 0.6) / 0.5)), T); }
    cam(C, T, u, [-1.5, 3.5, 17.4], [-1.7, 3.4, 18.2], [-2.4, 3.2, 23.6], null, 40, 0.01);
  });
  // 6. "And nobody has ever seen who hangs them there.": the townsfolk under the oak, looking up, shrugging
  add(ls('n03') - 0.1, MORN, (T, t, u, S, C) => {
    town(S, T, 'morning', [0, 4, 24]); S.tree(1, T);
    const sh = smooth(w('n03', 5) - 0.1, w('n03', 5) + 0.3, T);
    S.put(S.man, -1.6, 19.6, 0.15, { head: [-0.35, 0, 0], armL: [lerp(-0.1, -0.6, sh), 0, lerp(0.1, 0.9, sh)], armR: [lerp(-0.1, -0.6, sh), 0, lerp(-0.1, -0.9, sh)] }, 'worried');
    S.put(S.woman, 1.7, 19.9, -0.2, { head: [-0.4, 0, 0.1], armR: [-2.0, 0, -0.2] }, 'stare');
    S.put(S.boy, -0.7, 21.9, 0, { head: [-0.45, 0, 0], armL: [-0.4, 0, 0.2], armR: [-0.4, 0, -0.2] }, 'worried');
    S.put(S.kid3, 0.9, 21.3, 0.1, { head: [-0.4, 0, 0], armR: [-2.5, 0, -0.1] }, 'stare');
    cam(C, T, u, [0.4, 1.5, 27.0], [0.2, 1.7, 26.4], [0.1, 4.3, 20.4], [0.1, 4.1, 20.2], 54, 0.01);
  }, { chip2: { text: '🤔 WHO?', t0: w('n03', 5) - 0.05, dur: 1.2 } });

  // ===== Theo, and his one bare hand =====
  // 7. "Theo, who was eight, had lost his left mitten three times that winter.": a red mitten on one hand, the other bare
  const tL1 = w('n04', 8), tL2 = w('n04', 9), tL3 = w('n04', 10);
  add(ls('n04') - 0.1, MORN, (T, t, u, S, C) => {
    town(S, T, 'morning', [-1, 4, -4]);
    S.mitts(S.theo, null, 'red');
    const up = smooth(w('n04', 5) - 0.2, w('n04', 5) + 0.2, T), blow = smooth(w('n04', 11) - 0.1, w('n04', 11) + 0.2, T);
    S.put(S.theo, -1.4, -5.0, 0.15, { armL: [lerp(-0.3, lerp(-1.7, -2.15, blow), up), 0, lerp(0.1, lerp(0.35, 0.62, blow), up)], armR: [-0.3, 0, -0.1], head: [0.12 * up, 0, 0] },
      T < w('n02', 0) ? 'neutral' : blow > 0.5 ? 'kiss' : up > 0.5 ? 'worried' : 'neutral');
    cam(C, T, u, [-0.6, 3.6, 1.0], [-0.9, 3.6, 0.2], [-1.4, 3.6, -5.0], null, 40, 0.01);
  }, { counter: [tL1, tL2, tL3] });

  // ===== that night, at his window =====
  // 8. "So one night, he set his alarm for five o'clock": the alarm clock by his bed, the hands whizzing round to five
  const tSet = w('n05', 5), tFive = w('n05', 9);
  add(ls('n05') - 0.1, ROOM, (T, t, u, S, C) => {
    town(S, T, 'dawn', [0, 4, -2], true, [30, 20, 20]); S.nightLamp.intensity = 5; S.tree(0, T);
    const k = clamp((T - tSet) / (tFive - tSet)), mins = Math.round(lerp(21 * 60, 29 * 60, easeOut(k)) / 5) * 5;
    S.setClock(Math.floor(mins / 60) % 12, mins % 60);
    S.clock.rotation.z = T > tFive && T < tFive + 0.5 ? Math.sin(T * 60) * 0.05 : 0;
    S.put(S.theoPJ, 0.2, -16.8, -1.2, { armR: [-1.25, 0, 0.05 + Math.sin(T * 9) * 0.06 * (1 - k)], armL: [-0.3, 0, 0.1], head: [0.25, 0, 0], lean: 0.12 }, k >= 1 ? 'smirk' : 'determined');
    cam(C, T, u, [-0.6, 3.6, -14.6], [-0.9, 3.4, -15.2], [-1.6, 3.1, -17.6], null, 40, 0.008);
  }, { chip2: { text: '⏰ 5:00 AM', t0: tFive - 0.05, dur: 1.4, fg: '#ffffff' } });
  // 9. "...and watched the park from his window with his dad's binoculars.": at the window, from outside, in the falling snow
  const tBino = w('n05', 20) - 0.25;
  add(w('n05', 10) - 0.1, DAWN, (T, t, u, S, C) => {
    town(S, T, 'dawn', [0.3, 4, -4], true, [16, 14, 12]); S.nightLamp.intensity = 5; S.tree(0, T);
    const b = easeOut(clamp((T - tBino) / 0.3));
    S.put(S.theoPJ, TWINP[0], TWINP[1], 0, { armL: [lerp(-0.4, -2.35, b), 0, lerp(0.1, 0.58, b)], armR: [lerp(-0.4, -2.35, b), 0, lerp(-0.1, -0.58, b)] }, b > 0.5 ? 'stare' : 'determined', 1.0);
    const h = S.headPos(S.theoPJ, 0.45); S.binos.visible = true; S.binos.position.set(h.x, lerp(h.y - 1.6, h.y, b), h.z + 0.85); S.binos.rotation.set(0, 0, 0);
    cam(C, T, u, [1.2, 5.0, -2.8], [0.8, 5.1, -4.2], [0.3, 4.9, -9.4], null, 40, 0.01);
  });
  // 10. "At first, nothing. Just snow.": through the binoculars: the dark oak in the park, snow drifting
  add(ls('n06') - 0.1, DAWN, (T, t, u, S, C) => {
    town(S, T, 'dawn', [0, 6, 22], true, [30, 26, 30]); S.tree(0, T);
    cam(C, T, u, [0.3, 5.7, -7.9], [0.3, 5.7, -7.9], [-0.6, 6.0, 30], [0.4, 5.8, 30], 19, 0.06, (x) => x);
  }, { binoc: true });
  // 11. "Then a little light came bobbing through the trees.": a warm light bobbing between the pines towards the oak
  const tWalk0 = ls('n07') - 0.1;
  const pellWalk = (T) => { const k = clamp((T - tWalk0) / 5.5); return [lerp(-26, -4, k), lerp(46, 26.5, easeOut(k, 1.2))]; };
  add(ls('n07') - 0.1, DAWN, (T, t, u, S, C) => {
    town(S, T, 'dawn', [-10, 6, 36], true, [36, 26, 30]); S.tree(0, T);
    const [x, z] = pellWalk(T);
    S.put(S.pell, x, z, face([x, z], [0, 30]), { walk: T * 4.5, walkAmp: 0.3, armL: [-0.9, 0, 0.12] }, 'smile');
    S.carry(S.lantern, S.pell, false, -0.15 + Math.sin(T * 9) * 0.08); S.lanternOn(1, T);
    S.carry(S.basket, S.pell, true, 0.2);
    const lk = pellWalk(T - 0.25); cam(C, T, u, [0.3, 5.7, -7.9], null, [lk[0] + 1.2, 3.2, lk[1]], null, 13, 0.06);
  }, { binoc: true });
  // 12. "...through the trees.": Theo lowers the binoculars; his eyes go wide
  add(w('n07', 6) - 0.1, DAWN, (T, t, u, S, C) => {
    town(S, T, 'dawn', [0.3, 4, -4], true, [14, 12, 10]); S.nightLamp.intensity = 5;
    const d = easeOut(clamp(t / 0.3));
    S.put(S.theoPJ, TWINP[0], TWINP[1], 0, { armL: [lerp(-2.35, -0.9, d), 0, 0.4], armR: [lerp(-2.35, -0.9, d), 0, -0.4] }, d > 0.4 ? 'shock' : 'stare', 1.0);
    const h = S.headPos(S.theoPJ, 0.45); S.binos.visible = true; S.binos.position.set(h.x, lerp(h.y, h.y - 1.9, d), h.z + 0.9);
    cam(C, T, u, [0.5, 5.4, -5.6], [0.45, 5.4, -6.1], [0.3, 5.0, -9.4], null, 38, 0.01);
  });
  // 13. "Theo pulled on his boots,": coat on, hopping into the second boot
  add(ls('n08') - 0.1, ROOM, (T, t, u, S, C) => {
    town(S, T, 'dawn', [0, 4, -12], false); S.nightLamp.intensity = 14;
    const hop = Math.abs(Math.sin(T * 9));
    S.put(S.theoOut, -1.0, -13.2, 0.5, { legL: [-1.1, 0, 0], legR: [0.1, 0, 0], armL: [-0.7, 0, 0.3], armR: [-0.7, 0, -0.3], lean: 0.35, bob: hop * 0.5 }, 'determined');
    cam(C, T, u, [1.6, 3.1, -9.0], [1.8, 2.9, -9.4], [-1.0, 2.4, -13.2], null, 52, 0.02);
  });
  // 14. "...woke up his dad,": Dad's dark room; Theo shakes him; Dad sits up
  add(w('n08', 5) - 0.1, ROOM, (T, t, u, S, C) => {
    inside(S, 'home', DADR); S.dadLamp.intensity = 10; S.dadDoor.intensity = 22;
    const up = easeOut(clamp((T - w('n08', 7)) / 0.3));
    S.put(S.dad, DADR[0] - 0.4, -3.4, 0, { sit: true, legL: [-1.5, 0, 0], legR: [-1.5, 0, 0], lean: lerp(-0.9, 0.05, up), armL: [-0.3, 0, 0.1], armR: [-0.3, 0, -0.1] }, up > 0.5 ? 'shock' : 'sleep', lerp(0.6, 1.35, up));
    S.put(S.theoOut, DADR[0] + 2.8, -0.4, face([DADR[0] + 2.8, -0.4], [DADR[0] - 0.4, -3.4]), { armR: [-1.5, 0, 0.1 + Math.sin(T * 16) * 0.2], armL: [-1.3, 0, -0.1 + Math.sin(T * 16 + 1) * 0.2], lean: 0.15 }, 'yell');
    cam(C, T, u, [DADR[0] + 6.2, 6.0, 7.8], [DADR[0] + 5.84, 5.89, 7.31], [DADR[0] + 0.08, 1.8, -3.82], null, 46, 0.012);
  });
  // 15. "...and ran.": out of the front door and across the road, Dad in his dressing gown behind
  add(w('n08', 9) - 0.1, DAWN, (T, t, u, S, C) => {
    town(S, T, 'dawn', [2, 4, 0]); S.tree(0, T);
    const k = clamp(t / 1.15);
    S.put(S.theoOut, lerp(4.8, 1.2, k), lerp(-6.2, 6.0, k), face([4.8, -6.2], [1.2, 6]), { walk: T * 10, walkAmp: 0.8, lean: 0.25 }, 'determined');
    S.put(S.dad, lerp(7.4, 5.0, k), lerp(-7.6, 1.5, k), face([7.4, -7.6], [5.0, 1.5]), { walk: T * 8.5, walkAmp: 0.7, lean: 0.2, armR: [-1.0, 0, 0] }, 'shock');
    cam(C, T, u, [-2.6, 2.2, 13.5], [-2.2, 2.4, 12.5], [3.0, 3.0, -2.0], [2.4, 3.2, 0], 44, 0.02);
  });

  // ===== under the oak =====
  const pellHang = (S, T, f = 'smile', ry = null) => {
    const pp = PELLP(S), hang = clamp(1 - (T - (ls('n09') + 1.2)) / 0.5);
    S.put(S.pell, pp[0], pp[1], ry ?? face(pp, [P(S)[0], P(S)[2]]), { armR: [lerp(-0.4, -2.75, hang), 0, lerp(-0.1, 0.05, hang)], armL: [-0.95, 0, 0.12], head: [-0.25 * hang, 0, 0] }, f);
    S.carry(S.lantern, S.pell, false, -0.1); S.lanternOn(1, T);
    S.basket.visible = true; S.basket.position.set(pp[0] + 1.5, 2.4, pp[1] - 0.6); S.basket.rotation.set(0, 0.4, 0);
  };
  // 16. "Under the oak stood Mrs. Pell,": the lantern light, and the old crossing guard hanging a pair on the low branch
  add(ls('n09') - 0.1, DAWN, (T, t, u, S, C) => {
    town(S, T, 'dawn', [0, 4, 22], true, [30, 20, 30]); S.tree(0, T);
    pellHang(S, T, 'smile', lerp(face(PELLP(S), [P(S)[0], P(S)[2]]), -0.9, smooth(ls('n09') + 1.35, ls('n09') + 1.65, T)));
    S.hangPair(S.theoPair, P(S), face(PELLP(S), [P(S)[0], P(S)[2]]), T, 0.05);
    const tp = THEOP(S), dp = DADP(S), k = easeOut(clamp(t / 1.4));
    S.put(S.theoOut, lerp(tp[0] - 1.5, tp[0], k), lerp(tp[1] - 4, tp[1], k), face(tp, PELLP(S)), k < 1 ? { walk: T * 7, walkAmp: 0.5 * (1 - k) } : {}, 'gasp');
    S.put(S.dad, lerp(dp[0] - 1, dp[0], k), lerp(dp[1] - 4, dp[1], k), face(dp, PELLP(S)), k < 1 ? { walk: T * 6, walkAmp: 0.4 * (1 - k) } : {}, 'shock');
    const pp = PELLP(S);
    cam(C, T, u, [6.1, 2.8, 29.5], [5.79, 2.75, 29.0], [2.95, 3.02, 24.03], null, 46, 0.012);
  }, { name: { text: '👵 MRS. PELL', t0: w('n09', 5) - 0.1, y: 0.2 } });
  // 17. "...the school crossing guard,": a sunny-day flashback: her STOP sign up, kids crossing the road
  add(w('n09', 6) - 0.1, FLASH, (T, t, u, S, C) => {
    town(S, T, 'flash', [XW, 4, 2], false);
    S.put(S.pell, XW + 2.2, 0.5, face([XW + 2.2, 0.5], [-75.98, 2.37]), { armR: [-2.35, 0, -0.1], armL: [-1.2, 0, 0.5] }, 'smile');
    S.carry(S.stop, S.pell, true, 1.5);
    const k = clamp(t / 1.3);
    S.put(S.girl, XW - 0.8, lerp(5.5, -2.5, k), Math.PI, { walk: T * 7, walkAmp: 0.5 }, 'happy');
    S.put(S.boy, XW - 1.8, lerp(7.5, -0.5, k), Math.PI, { walk: T * 7 + 1, walkAmp: 0.5 }, 'smile');
    cam(C, T, u, [-75.4, 2.8, 2.6], [-75.98, 2.75, 2.37], [-88.36, 3.85, 0.54], null, 48, 0.01);
  }, { name: { text: '🦺 SCHOOL CROSSING GUARD', t0: w('n09', 6) - 0.05, y: 0.2 } });
  // 18. "...with a lantern, and a basket full of mittens.": the lantern held up; down to the basket
  add(w('n09', 10) - 0.1, DAWN, (T, t, u, S, C) => {
    town(S, T, 'dawn', [0, 4, 22], true, [24, 18, 24]); S.tree(0, T);
    const pp = PELLP(S), tp = THEOP(S), up = smooth(w('n09', 12) - 0.3, w('n09', 12), T), dn = smooth(w('n09', 15) - 0.3, w('n09', 15) + 0.2, T);
    S.put(S.pell, pp[0], pp[1], face(pp, tp) + 0.5, { armL: [lerp(-0.95, -2.2, up), 0, lerp(0.12, 0.3, up)], armR: [-0.4, 0, -0.1] }, 'smile');
    S.carry(S.lantern, S.pell, false, -0.1); S.lanternOn(1, T);
    S.basket.visible = true; S.basket.position.set(pp[0] + 1.5, 2.4, pp[1] - 0.6); S.basket.rotation.set(0, 0.4, 0);
    S.hangPair(S.theoPair, P(S), face(pp, [P(S)[0], P(S)[2]]), T, 0.05);
    const look = lerpV([pp[0], 5.2, pp[1]], [pp[0] + 1.5, 1.4, pp[1] - 0.6], dn);
    cam(C, T, u, [pp[0] + 2.4, 4.4, pp[1] - 5.6], [pp[0] + 2.8, 3.4, pp[1] - 4.6], look, null, 40, 0.01);
  });
  // 19. "Oh! You caught me.": she turns; surprise, then a laugh
  add(ls('p1') - 0.1, DAWN, (T, t, u, S, C) => {
    town(S, T, 'dawn', [0, 4, 22], true, [20, 16, 20]); S.tree(0, T);
    const pp = PELLP(S), tp = THEOP(S);
    const f = T < w('p1', 1) ? talk(T, 'p1', 'gasp', 'shock') : talk(T, 'p1', 'laugh', 'smile');
    S.put(S.pell, pp[0], pp[1], face(pp, tp), { armL: [-1.2, 0, 0.2], armR: [T < w('p1', 1) ? -1.9 : -0.5, 0, -0.5], head: [0, 0, Math.sin(T * 12) * 0.04 * (T > w('p1', 1) ? 1 : 0)] }, f);
    S.carry(S.lantern, S.pell, false, -0.1); S.lanternOn(1, T);
    S.hangPair(S.theoPair, P(S), 0, T, 0.05);
    const d = [tp[0] - pp[0], tp[1] - pp[1]], L = Math.hypot(d[0], d[1]), n = [d[0] / L, d[1] / L];
    cam(C, T, u, [pp[0] + n[0] * 5.4 + n[1] * 0.9, 4.5, pp[1] + n[1] * 5.4 - n[0] * 0.9], [pp[0] + n[0] * 4.9 + n[1] * 0.8, 4.5, pp[1] + n[1] * 4.9 - n[0] * 0.8], [pp[0], 4.0, pp[1]], null, 36, 0.008);
  });

  // ===== the flashbacks: her corner, her cottage =====
  // 20. "Every day on her corner, she picks up the mittens kids drop.": a blue mitten falls in the road; she picks it up
  const tDrop = ls('n10') + 0.5, tPick = w('n10', 6), tPocket = w('n10', 11) + 0.15;
  add(ls('n10') - 0.1, FLASH, (T, t, u, S, C) => {
    town(S, T, 'flash', [XW, 4, 4], false);
    const k = clamp(t / 3.0);
    S.put(S.boy, XW + 0.6, lerp(9.5, 0.5, k), Math.PI, { walk: T * 7, walkAmp: 0.5, armL: [-0.2 + Math.sin(T * 7) * 0.3, 0, 0.1] }, 'happy');
    S.put(S.kid3, XW - 1.4, lerp(8.2, -0.8, k), Math.PI, { walk: T * 7 + 2, walkAmp: 0.5 }, 'smile');
    const MP = [XW + 1.1, 0.12, 7.6];
    const bend = smooth(tPick - 0.35, tPick, T) * (1 - smooth(tPick + 0.5, tPick + 0.8, T));
    S.put(S.pell, XW + 2.6, 6.6, face([XW + 2.6, 6.6], [XW + 1.1, 7.6]), { lean: 0.65 * bend, armR: [lerp(-0.3, -0.85, bend) + (T > tPick + 0.8 ? -0.4 : 0), 0, -0.1], armL: [-0.3, 0, 0.1] }, T > tPick + 0.6 ? 'sweet' : 'smile');
    S.dropMit.visible = T > tDrop && T < tPocket;
    if (T < tPick + 0.1) { const f = easeIn(clamp((T - tDrop) / 0.45)); S.dropMit.position.set(MP[0], lerp(2.2, MP[1], f), MP[2]); S.dropMit.rotation.set(lerp(0, Math.PI / 2, f), 0, 0.4 * f); }
    else { const h = S.hand(S.pell, true, 1.9); S.dropMit.position.copy(h); S.dropMit.rotation.set(0.2, 0, 0); }
    cam(C, T, u, [-99.4, 5.0, 14.6], [-98.84, 4.83, 13.92], [-88.83, 2.97, 6.2], null, 42, 0.01);
  }, { name: { text: '📍 HER CORNER', t0: ls('n10'), y: 0.2 } });
  // 21. "She washes them": her cottage: the wash tub, soap bubbles
  add(w('n10', 12) - 0.1, HOME, (T, t, u, S, C) => {
    inside(S, 'home', COT); S.fire(T, 1); S.wash(T, 1);
    const tx = S.TUB[0], tz = S.TUB[2];
    S.put(S.pellHome, tx, tz + 2.5, Math.PI, { armL: [-1.05 + Math.sin(T * 9) * 0.12, 0, 0.32], armR: [-1.05 - Math.sin(T * 9) * 0.12, 0, -0.32], lean: 0.25 }, 'smile');
    const hl = S.hand(S.pellHome, false, 1.9), hr = S.hand(S.pellHome, true, 1.9);
    S.washMit.visible = true; S.washMit.position.set((hl.x + hr.x) / 2 - COT[0], Math.max(3.25, (hl.y + hr.y) / 2) + 0.35, (hl.z + hr.z) / 2 - COT[1]); S.washMit.rotation.set(1.3, Math.sin(T * 9) * 0.3, 0);
    cam(C, T, u, [tx - 1.8, 5.8, tz - 4.6], [tx - 1.5, 5.6, tz - 4.0], [tx, 3.9, tz + 1.0], null, 42, 0.01);
  });
  // 22. "...and dries them by her fire.": the drying line in front of the fire, steaming gently
  add(w('n10', 16) - 0.1, HOME, (T, t, u, S, C) => {
    inside(S, 'home', COT); S.fire(T, 0.55);
    cam(C, T, u, [COT[0] + 3.0, 6.0, COT[1] + 3.6], [COT[0] + 1.2, 6.3, COT[1] + 2.6], [COT[0] + 0.6, 6.0, COT[1] - 5.2], [COT[0] - 0.6, 6.2, COT[1] - 5.2], 44, 0.008);
  });
  // 23. "And if one has lost its partner,": the lonely red one on the arm of her chair
  const CH = (S) => { const g = S.pellChair; g.updateMatrixWorld(true); return g; };
  const chairPt = (S, x, y, z) => { const v = new THREE.Vector3(x, y, z); CH(S).localToWorld(v); return v; };
  add(ls('n11') - 0.1, HOME, (T, t, u, S, C) => {
    inside(S, 'home', COT); S.fire(T, 1);
    const a = chairPt(S, 1.75, 2.95, 0.6); S.lonely.visible = true; S.lonely.position.set(a.x - COT[0], a.y, a.z - COT[1]); S.lonely.rotation.set(-1.35, 0.6, 0);
    cam(C, T, u, [a.x + 1.2, a.y + 1.5, a.z + 3.4], [a.x + 1.0, a.y + 1.2, a.z + 2.8], [a.x, a.y + 0.1, a.z], null, 36, 0.006);
  });
  // 24. "...she knits it a new one.": in her armchair, needles clicking; the green mitten with a star grows beside it
  const tKnit0 = w('n11', 7) - 0.2, tKnit1 = w('n11', 12);
  add(w('n11', 7) - 0.1, HOME, (T, t, u, S, C) => {
    inside(S, 'home', COT); S.fire(T, 1);
    const g = CH(S), seat = chairPt(S, 0, 0, 0.3);
    S.put(S.pellHome, seat.x, seat.z, g.rotation.y, { sit: true, legL: [-1.45, 0, 0], legR: [-1.45, 0, 0], armL: [-0.95 + Math.sin(T * 14) * 0.08, 0, 0.42], armR: [-0.95 - Math.sin(T * 14) * 0.08, 0, -0.42], head: [0.3, 0, 0] }, 'smile', 1.1);
    const hl = S.hand(S.pellHome, false, 1.85), hr = S.hand(S.pellHome, true, 1.85), m = hl.clone().add(hr).multiplyScalar(0.5);
    S.needles.visible = true; S.needles.position.set(m.x - COT[0], m.y + 0.3, m.z - COT[1]); S.needles.rotation.set(0, g.rotation.y, 0);
    const k = clamp((T - tKnit0) / (tKnit1 - tKnit0));
    const fw = [Math.sin(g.rotation.y), Math.cos(g.rotation.y)]; S.knitMit.visible = true; S.knitMit.position.set(m.x - COT[0] + fw[0] * 0.45, m.y - 0.5, m.z - COT[1] + fw[1] * 0.45); S.knitMit.rotation.set(0, g.rotation.y, 0); S.knitMit.scale.set(1, Math.max(0.05, k), 1).multiplyScalar(0.8);
    const a = chairPt(S, 1.75, 2.95, 0.6); S.lonely.visible = true; S.lonely.position.set(a.x - COT[0], a.y, a.z - COT[1]); S.lonely.rotation.set(-1.35, 0.6, 0);
    const done = clamp((T - tKnit1) / 0.15);
    S.burst([m.x, m.y - 0.3, m.z + 0.3], 3.0, done * (1 - clamp((T - tKnit1 - 0.25) / 0.4)), T);
    cam(C, T, u, [seat.x + 3.3, 5.0, seat.z + 7.4], [seat.x + 2.8, 4.8, seat.z + 6.6], [seat.x + 0.3, 3.9, seat.z], null, 42, 0.008);
  });

  // ===== back under the oak =====
  // 25. "Is that my mitten?": Theo points up at the pair: a red one, and a green one with a star
  add(ls('t1') - 0.1, DAWN, (T, t, u, S, C) => {
    town(S, T, 'dawn', [0, 4, 22], true, [20, 16, 20]); S.tree(0, T); near(S, P(S), 0, 0).it.visible = false;
    const pp = PELLP(S), tp = THEOP(S);
    S.put(S.pell, pp[0], pp[1], lerp(face(pp, tp), 0.5, 0.5), { armL: [-0.3, 0, 0.12] }, 'smile');
    S.lantern.visible = true; S.lantern.position.set(pp[0] + 1.4, 1.62, pp[1] - 0.3); S.lantern.rotation.set(0, 0.3, 0); S.lanternOn(0.9, T);
    S.hangPair(S.theoPair, P(S), 0.4, T, 0.05);
    S.put(S.theoOut, tp[0], tp[1], face(tp, [P(S)[0], P(S)[2]]), { armR: [-2.35, 0, -0.15], head: [-0.35, 0, 0] }, talk(T, 't1', 'gasp', 'starry'));
    cam(C, T, u, [3.9, 2.2, 31.0], [3.64, 2.16, 30.56], [0.65, 2.71, 21.91], null, 42, 0.008);
  });
  // 26. "Your left one. I knitted it a brother.": she lifts the pair off the branch and holds it out to him
  const tTake = w('p2', 0) + 0.1;
  add(ls('p2') - 0.1, DAWN, (T, t, u, S, C) => {
    town(S, T, 'dawn', [0, 4, 22], true, [20, 16, 20]); S.tree(0, T);
    const pp = PELLP(S), tp = THEOP(S), off = smooth(tTake, tTake + 0.5, T), give = smooth(w('p2', 3) - 0.2, w('p2', 3) + 0.3, T);
    S.put(S.pell, pp[0], pp[1], lerp(lerp(face(pp, tp), 0.5, 0.55) + 0.9, lerp(face(pp, tp), 0.5, 0.55), off), { armR: [lerp(-2.7, -1.45, off), 0, lerp(0, -0.25, give)], armL: [-0.3, 0, 0.12] }, talk(T, 'p2', 'softTalk', 'smile'));
    S.lantern.visible = true; S.lantern.position.set(pp[0] + 1.4, 1.62, pp[1] - 0.3); S.lantern.rotation.set(0, 0.3, 0); S.lanternOn(0.9, T);
    if (T < tTake) S.hangPair(S.theoPair, P(S), face(pp, [P(S)[0], P(S)[2]]), T, 0.05);
    else { const h = S.hand(S.pell, true, 2.0); S.theoPair.visible = true; S.theoPair.position.set(h.x, h.y + 0.25, h.z); S.theoPair.rotation.set(0, face(pp, tp), 0); S.theoPair.swing(T, 0.1); }
    S.put(S.theoOut, tp[0], tp[1], face(tp, pp), { armR: [lerp(-0.4, -1.3, give), 0, -0.1], armL: [lerp(-0.4, -1.3, give), 0, 0.1] }, T > w('p2', 4) ? 'starry' : 'gasp');
    cam(C, T, u, [7.6, 4.3, 31.4], [7.32, 4.23, 30.9], [2.26, 3.42, 23.3], null, 42, 0.008);
  });
  // 27. "They didn't match at all. Theo loved them.": the mismatched pair on his hands; the biggest grin; hearts
  add(ls('n12') - 0.1, DAWN, (T, t, u, S, C) => {
    town(S, T, 'dawn', [0, 4, 20], true, [20, 16, 20]); S.tree(0, T);
    const tp = THEOP(S), pp = PELLP(S), up = easeOut(clamp((T - ls('n12') + 0.05) / 0.35));
    S.mitts(S.theoOut, 'red', 'green', true);
    S.put(S.theoOut, tp[0], tp[1], 0.1, { armL: [lerp(-0.4, -1.95, up), 0, lerp(0.1, 0.2, up)], armR: [lerp(-0.4, -1.95, up), 0, lerp(-0.1, -0.2, up)], bob: Math.abs(Math.sin(T * 8)) * 0.15 * up }, T > w('n12', 5) ? 'hugeGrin' : 'grin');
    S.put(S.pell, pp[0], pp[1], face(pp, tp), { armL: [-0.3, 0, 0.12] }, 'happy'); S.lantern.visible = true; S.lantern.position.set(pp[0] + 1.4, 1.62, pp[1] - 0.3); S.lantern.rotation.set(0, 0.3, 0); S.lanternOn(0.9, T);
    const dp = DADP(S); S.put(S.dad, dp[0] + 0.6, dp[1] + 2.2, face(dp, tp), {}, 'laugh');
    const h = S.headPos(S.theoOut, 1.0); S.heartsAt([h.x, h.y, h.z], T, w('n12', 5), 1);
    cam(C, T, u, [tp[0] + 0.4, 3.5, tp[1] + 7.2], [tp[0] + 0.3, 3.4, tp[1] + 6.4], [tp[0], 3.1, tp[1]], null, 44, 0.01);
  }, { chip2: { text: '🧤❌🧤 DIDN\'T MATCH', t0: w('n12', 2) - 0.1, dur: 1.0 } });

  // ===== now: the whole town's tree =====
  // 28. "Now the whole town hangs spare mittens, hats and scarves...": a bright morning; everyone hanging something up
  add(ls('n13') - 0.1, MORN, (T, t, u, S, C) => {
    town(S, T, 'morning', [0, 6, 24], true, [40, 26, 40]); S.tree(2, T);
    const r1 = Math.sin(T * 2) * 0.1;
    S.put(S.man, -3.6, 25.0, 0.4, { armR: [-2.75 + r1, 0, -0.1], armL: [-0.3, 0, 0.1], head: [-0.3, 0, 0] }, 'smile');
    S.put(S.woman, 3.8, 25.5, -0.6, { armL: [-2.7 - r1, 0, 0.1], head: [-0.3, 0, 0] }, 'happy');
    S.put(S.pell, -0.6, 22.8, 0.1, { armR: [-2.6, 0, -0.15] }, 'laugh');
    S.put(S.girl, 1.6, 21.0, 0.2, { armR: [-2.6, 0, -0.2], bob: Math.abs(Math.sin(T * 7)) * 0.3 }, 'hugeGrin');
    S.mitts(S.theo, 'red', 'green', true); S.put(S.theo, -2.0, 20.2, -0.1, { armL: [-2.6, 0, 0.3], armR: [-2.6, 0, -0.3] }, 'hugeGrin');
    cam(C, T, u, [7.5, 4.0, 11.5], [3.2, 4.8, 10.5], [0, 5.2, 26], [0, 5.8, 27], 52, 0.012);
  });
  // 29. "...for anyone who's cold.": a shivering kid without mittens; then a warm pair, and a smile
  const tWarm = w('n13', 16) + 0.05;
  add(w('n13', 14) - 0.1, MORN, (T, t, u, S, C) => {
    town(S, T, 'morning', [1, 4, 22], true, [20, 16, 20]); S.tree(2, T);
    const warm = T > tWarm;
    S.mitts(S.kid3, warm ? 'orange' : null, warm ? 'orange' : null);
    S.put(S.kid3, 1.4, 21.6, Math.PI - 0.2, warm ? { armL: [-1.55, 0, -0.15], armR: [-1.55, 0, 0.15], bob: Math.abs(Math.sin(T * 8)) * 0.2 } : { armL: [-1.0, 0, 0.95 + Math.sin(T * 40) * 0.05], armR: [-1.0, 0, -0.95 - Math.sin(T * 40) * 0.05], tilt: Math.sin(T * 40) * 0.03 }, warm ? 'hugeGrin' : 'worried');
    S.burst([1.4, 3.0, 20.8], 3.2, warm ? 1 - clamp((T - tWarm - 0.1) / 0.5) : 0, T);
    cam(C, T, u, [2.4, 3.3, 15.6], [2.2, 3.2, 16.4], [1.4, 2.9, 21.6], null, 42, 0.01);
  });

  // ===== and every morning... =====
  // 30. "And every morning, there's one new pair": blue dawn again; a fresh pair on the low branch; the lantern going away
  add(ls('n14') - 0.1, DAWN, (T, t, u, S, C) => {
    town(S, T, 'dawn', [0, 4, 22], true, [24, 18, 24]); S.tree(2, T);
    S.hangPair(S.starPair, P(S), -0.3, T, 0.06);
    const k = clamp(t / 4.5); const x = lerp(-6, -22, k), z = lerp(33, 45, k);
    S.put(S.pell, x, z, face([-6, 33], [-22, 45]), { walk: T * 4.5, walkAmp: 0.3, armL: [-0.9, 0, 0.12] }, 'smile');
    S.carry(S.lantern, S.pell, false, -0.15 + Math.sin(T * 9) * 0.08); S.lanternOn(1, T);
    const p = P(S);
    cam(C, T, u, [p[0] + 2.6, p[1] - 1.6, p[2] - 6.0], [p[0] + 1.4, p[1] - 1.2, p[2] - 3.0], [p[0], p[1] - 1.1, p[2]], [p[0] + 0.1, p[1] - 1.1, p[2]], 44, 0.008);
  });
  // 31. "...with a little yellow star on it.": closer and closer, to the star; it twinkles
  const tStar = w('n14', 11);
  add(w('n14', 7) - 0.1, DAWN, (T, t, u, S, C) => {
    town(S, T, 'dawn', [0, 4, 22], true, [16, 12, 16]); S.tree(2, T);
    S.hangPair(S.starPair, P(S), -0.3, T, 0.04);
    S.starPair.updateMatrixWorld(true);
    const v = new THREE.Vector3(0, -0.85, 0.3); S.starPair.userData.R.localToWorld(v);
    S.burst([v.x, v.y, v.z], 1.4, smooth(tStar - 0.1, tStar + 0.1, T) * (1 - smooth(tStar + 0.4, tStar + 0.9, T)), T * 2);
    const n = [Math.sin(-0.3), Math.cos(-0.3)];
    cam(C, T, u, [v.x - n[0] * 3.6 + 0.4, v.y + 0.3, v.z - n[1] * 3.6], [v.x - n[0] * 2.5 + 0.2, v.y + 0.15, v.z - n[1] * 2.5], [v.x, v.y, v.z], null, 40, 0.006);
  });
  // 32. end card: sunrise over the park; the whole tree full of mittens
  END = le('n14') + 0.3;
  add(END, MORN, (T, t, u, S, C, fx) => {
    town(S, T, 'morning', [0, 8, 26], true, [40, 30, 40]); S.tree(2, T);
    S.hangPair(S.starPair, P(S), -0.3, T, 0.06);
    fx.fade = 0.5 * smooth(0, 0.4, t);
    cam(C, T, u, [3, 3.5, 12], [5, 7.5, 6], [0, 7.5, 29], null, 50, 0.008);
  }, { card: true });
  return { shots };
}

// ================= 2D: grain, chips, the binoculars, the counter, end card =================
const FONT = (w, px, fam = 'Montserrat') => `${w} ${px}px ${fam}, 'Noto Color Emoji'`;
function fit(ctx, text, px, maxW, wgt = 900, fam = 'Montserrat') { ctx.font = FONT(wgt, px, fam); const tw = ctx.measureText(text).width; if (tw > maxW) { px = Math.floor(px * maxW / tw); ctx.font = FONT(wgt, px, fam); } return px; }
function outlined(ctx, text, x, y, px, color, maxW, fam = 'Montserrat') {
  px = fit(ctx, text, px, maxW, 900, fam);
  ctx.lineJoin = 'round'; ctx.lineWidth = px * 0.18; ctx.strokeStyle = '#000'; ctx.strokeText(text, x, y); ctx.fillStyle = color; ctx.fillText(text, x, y);
}
function grain(ctx, W, H, T) {
  const r = rng(Math.floor(T * 30) + 7);
  ctx.save();
  for (let i = 0; i < 1200; i++) { const v = r() < 0.5 ? 0 : 255; ctx.fillStyle = `rgba(${v},${v},${v},${0.04 + r() * 0.05})`; ctx.fillRect(r() * W, r() * H, 1 + r() * 2.2, 1 + r() * 2.2); }
  ctx.restore();
}
function chip(ctx, W, H, text, a, y = 0.14, fg = '#ffd780') {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let px = 46; ctx.font = FONT(900, px); let tw = ctx.measureText(text).width;
  if (tw > W * 0.8) { px = Math.floor(px * W * 0.8 / tw); ctx.font = FONT(900, px); tw = ctx.measureText(text).width; }
  ctx.fillStyle = 'rgba(14,18,32,0.74)'; ctx.beginPath(); ctx.roundRect(W / 2 - tw / 2 - 34, H * y - 42, tw + 68, 84, 42); ctx.fill();
  ctx.strokeStyle = fg; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = fg; ctx.fillText(text, W / 2, H * y + 2); ctx.restore();
}
function binoculars(ctx, W, H) {
  if (!BINO || BINO.width !== W) {
    BINO = new OffscreenCanvas(W, H); const b = BINO.getContext('2d');
    b.fillStyle = '#05070c'; b.fillRect(0, 0, W, H); b.globalCompositeOperation = 'destination-out';
    const r = W * 0.42, cy = H * 0.42;
    for (const cx of [W * 0.5 - r * 0.62, W * 0.5 + r * 0.62]) { const gg = b.createRadialGradient(cx, cy, r * 0.9, cx, cy, r); gg.addColorStop(0, 'rgba(0,0,0,1)'); gg.addColorStop(1, 'rgba(0,0,0,0)'); b.fillStyle = gg; b.beginPath(); b.arc(cx, cy, r, 0, Math.PI * 2); b.fill(); }
  }
  const r = W * 0.42, cy = H * 0.42;
  ctx.save(); ctx.drawImage(BINO, 0, 0);
  const g = ctx.createRadialGradient(W / 2, cy, r * 0.6, W / 2, cy, r * 1.5); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

export function overlay(ctx, T, W, H, i) {
  const x = EXTRA[i];
  if (x && x.binoc) binoculars(ctx, W, H);
  if (x && x.chip) chip(ctx, W, H, '📜 TOWN LEGENDS #8', clamp(T / 0.3) * (1 - clamp((T - 3.2) / 0.4)));
  if (x && x.chip2) chip(ctx, W, H, x.chip2.text, clamp((T - x.chip2.t0) / 0.2) * (1 - clamp((T - x.chip2.t0 - (x.chip2.dur ?? 1.2)) / 0.25)), x.chip2.y ?? 0.2, x.chip2.fg ?? '#ffd780');
  if (x && x.name) chip(ctx, W, H, x.name.text, clamp((T - x.name.t0) / 0.25) * (1 - clamp((T - x.name.t0 - 2.0) / 0.35)), x.name.y, '#ffd780');
  if (x && x.counter) {
    const n = x.counter.filter((t) => T >= t).length;
    if (n > 0) { const pop = 1 + 0.25 * Math.exp(-(T - x.counter[n - 1]) * 10);
      ctx.save(); ctx.translate(W / 2, H * 0.2); ctx.scale(pop, pop); ctx.translate(-W / 2, -H * 0.2); chip(ctx, W, H, `🧤 LOST: ${'❌'.repeat(n)}`, 1, 0.2, '#ff8a8a'); ctx.restore(); }
  }
  if (x && x.card) {
    const a = clamp((T - END) / 0.4);
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    outlined(ctx, '📜 TOWN LEGENDS #8', W / 2, H * 0.33, 70, '#ffd780', W * 0.86);
    outlined(ctx, 'THE MITTEN', W / 2, H * 0.415, 120, '#ffffff', W * 0.9, '"DejaVu Serif"');
    outlined(ctx, 'TREE', W / 2, H * 0.485, 120, '#ffffff', W * 0.9, '"DejaVu Serif"');
    outlined(ctx, 'FOLLOW FOR THE NEXT LEGEND 👆', W / 2, H * 0.56, 52, '#ffffff', W * 0.86);
    ctx.restore();
  }
  grain(ctx, W, H, T);
}
