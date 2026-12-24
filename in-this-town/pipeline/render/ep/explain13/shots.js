// Shot list for "Explained #13: What happens when you crack your knuckles?".
// The hook: CRACK! Max's knuckles, and inside the giant knuckle a bubble pops into being. The story: Max cracks his knuckles
// at the table ("Listen to this!": CRACK CRACK CRACK); Lily: "Ew! Stop! Your fingers are gonna fall off!". The science,
// inside the giant knuckle: two bones meet inside a bag of slippery juice; the juice hides gas (like the fizz in a soda);
// bend the finger back, the bones pull apart, the space gets bigger... and the gas turns into a bubble: POP! Max: "Again!"
// (nothing). It takes about twenty minutes for the gas to soak back in (the bubble melts away, a clock spins). It won't wreck
// your fingers: one doctor cracked only one hand every day for sixty years (his hair turns white, the calendar counts the
// years) and both hands were fine. If it hurts, tell a grown-up. The end: Max waits exactly twenty minutes (a time-lapse)...
// pop. "Worth it." Lily: "You waited twenty minutes for THAT?"
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeHome, TABLE, TTOP, SEATS, DADP, DOGP, JOINT, FY, DOC } from './sets.js';

export const makers = { home: () => makeHome() };
export const captionStyle = { size: 96, weight: 900, stroke: 0.16, shadow: 0.5, y: 0.73, color: '#ffffff', voiceColor: '#ffe11f', voiceScale: 1.2 };
export const style = { roblox: true };

const EXTRA = [];
let END = 0;
const PI = Math.PI;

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
  const HOME = { exposure: 1.02, bloom: [0.3, 0.5, 0.86], vignette: 0.3, sat: 1.12 };
  const DIO = { exposure: 0.98, bloom: [0.3, 0.45, 0.88], vignette: 0.42, sat: 1.12 };
  const OFF = { exposure: 1.02, bloom: [0.3, 0.5, 0.86], vignette: 0.34, sat: 1.05 };
  const J = (x, y, z) => [JOINT[0] + x, FY + y, JOINT[1] + z];      // in the giant knuckle (y relative to the finger's axis)
  const Dc = (x, y, z) => [DOC[0] + x, y, DOC[1] + z];             // in the doctor's office
  const talk = (T, id, open = 'yell', shut = 'smile') => { const l = line(id); if (T < l.s || T > l.e) return shut; return l.words.some((q) => T >= q.s && T <= q.e + 0.04) && Math.sin(T * 26) > -0.3 ? open : shut; };
  const home = (S, where = null) => { S.reset(); S.cat.root.scale.setScalar(0.5); S.show(where); };
  const knuckle = (S) => { home(S, 'joint'); S.light('dio'); };
  const office = (S) => { home(S, 'doc'); S.sunAt(DOC[0], DOC[1] + 8, 0.6); };

  // ----- the kitchen table -----
  const SITY = (sc) => 2.475 - 2 * sc + 0.1;
  const REST = { armL: [-1.2, 0, 0.12], armR: [-1.2, 0, -0.12] };
  // Max cracking: arms straight out over the table, hands together; jolt (0..1) pushes them out
  const CRACKP = (j = 0) => ({ armL: [-1.5 - 0.22 * j, 0, 0.32], armR: [-1.5 - 0.22 * j, 0, -0.32], lean: 0.08 + 0.1 * j });
  const maxSeat = (S, pose = {}, face = 'smile') => S.put(S.max, SEATS.max[0], SEATS.max[1], 0, { sit: true, ...REST, ...pose }, face, SITY(0.62) + 0.6);
  const lilySeat = (S, pose = {}, face = 'smile') => S.put(S.lily, SEATS.lily[0], SEATS.lily[1], 0, { sit: true, ...REST, ...pose }, face, SITY(0.74) + 0.6);
  const DREST = { armL: [-0.25, 0, 0.12], armR: [-0.25, 0, -0.12] };
  const dadAt = (S, pose = {}, face = 'smile', at = DADP, ry = 0) => S.put(S.dad, at[0], at[1], ry, { ...DREST, ...pose }, face);
  const dogBed = (S, pose = {}, face = 'happy', ry = 0) => S.pet(S.dog, DOGP[0], DOGP[1], ry, { lie: true, ...pose }, face, 0.22);
  const hands = (S, c = S.max) => { const a = S.hand(c, true, 1.85), b = S.hand(c, false, 1.85); return a.add(b).multiplyScalar(0.5); };
  const jolt = (T, times, d = 0.12) => { let j = 0; for (const t of times) { const a = T - t; if (a > -0.05 && a < d + 0.15) j = Math.max(j, a < 0 ? 1 + a / 0.05 : a < d ? 1 : 1 - (a - d) / 0.15); } return clamp(j); };
  const cracks = (S, T, times, i0 = 0, size = 1.3, label = 'CRACK!') => times.forEach((t, k) => {
    const a = T - t; if (a < 0 || a > 0.6) return; const h = hands(S); S.say4(i0 + (k % 3), label, h.add(new THREE.Vector3((k % 2 ? 0.2 : -0.2), 1.1 + 0.2 * (k % 3), 0.5)), clamp(a / 0.08), size, 1 - clamp((a - 0.4) / 0.2), (k % 2 ? 0.2 : -0.2)); });

  // ===== 1. THE HOOK: CRACK! (Max's knuckles), then inside the giant knuckle a bubble pops into being =====
  const HC = [w('n01', 2) - 0.02, w('n01', 4) - 0.02];
  const tIn = w('n01', 6) - 0.12, tPop0 = w('n01', 6) + 0.02;
  add(0, HOME, (T, t, u, S, C) => {
    home(S); const j = jolt(T, HC);
    maxSeat(S, CRACKP(j), T > HC[0] ? 'hugeGrin' : 'grin');
    lilySeat(S, { head: [0, -0.45, 0] }, T > HC[0] + 0.2 ? 'worried' : 'neutral');
    cracks(S, T, HC, 0, 0.95);
    const h = hands(S);
    cam(C, T, u, [h.x + 1.6, h.y + 1.2, h.z + 4.6], [h.x + 1.0, h.y + 1.0, h.z + 3.4], [h.x - 0.3, h.y + 0.4, h.z - 0.6], null, 42, 0.01 + 0.06 * j);
  }, { chip: 'EXPLAINED #13' });
  add(tIn, DIO, (T, t, u, S, C) => {
    knuckle(S); const pk = smooth(tIn, tPop0, T); S.pull(pk);
    const a = T - tPop0, sz = a < 0 ? 0 : a < 0.12 ? easeOut(a / 0.12) * 1.15 : 1 + 0.15 * Math.exp(-(a - 0.12) * 6) * Math.cos((a - 0.12) * 18);
    S.gas(T, 0.3, a < 0 ? clamp((T - tIn) / 0.2) * 0.6 : 1, a > 0.05 ? 1 : 0); S.bubble(sz, a > 0 ? clamp(a / 0.45) : 0, T);
    const sh = a > 0 && a < 0.3 ? 0.12 * (1 - a / 0.3) : 0.01;
    S.tag(0, '🫧 A BUBBLE!', [1.2, 3.6, 2.6], clamp((T - w('n01', 9)) / 0.2), '#bff4ff', 4.2);
    S.tag(1, '👆 INSIDE YOUR FINGER', [1.0, -3.9, 2.6], clamp((T - w('n01', 14)) / 0.2), '#ffd0a0', 5.4);
    cam(C, T, u, J(1.8, 0.8, 7.5), J(2.6, 1.8, 19.5), J(0.6, 0, 0), J(0.6, 0, 0), 42, sh, (k) => smooth(0.45, 1, k));
  }, { chip: 'EXPLAINED #13', stamp: { t0: tPop0, text: 'POP!', color: '#7ad8ff', y: 0.2, hold: 0.9 } });

  // ===== THE STORY =====
  // 3. "Max was cracking his knuckles at the table.": crack after crack; Lily glares; Dad reads
  const C3 = [ls('n02') + 0.2, w('n02', 2) + 0.1, w('n02', 4) + 0.1, w('n02', 7) + 0.05];
  add(ls('n02') - 0.25, HOME, (T, t, u, S, C) => {
    home(S); const j = jolt(T, C3);
    maxSeat(S, { ...CRACKP(j), head: [0.05, 0.1 * Math.sin(T * 2), 0] }, j > 0.3 ? 'hugeGrin' : 'grin');
    lilySeat(S, { head: [0.05, -0.4, 0] }, T > C3[1] ? 'stare' : 'neutral');
    dadAt(S, { armL: [-1.3, 0, 0.3], armR: [-1.3, 0, -0.3], head: [0.25, 0, 0] }, 'neutral');
    dogBed(S, { ears: 0.5 }, 'bored', -0.3);
    cracks(S, T, C3, 0, 1.0);
    cam(C, T, u, [TABLE[0] - 0.6, 6.2, TABLE[1] + 11.5], [TABLE[0] - 0.4, 5.6, TABLE[1] + 9.8], [TABLE[0] - 0.2, 3.6, SEATS.max[1] + 0.6], null, 42, 0.008);
  });
  // 4. "Listen to this!": close on Max; CRACK! CRACK! CRACK!
  const C4 = [le('m1') + 0.22, le('m1') + 0.55, le('m1') + 0.88];
  add(ls('m1') - 0.1, HOME, (T, t, u, S, C) => {
    home(S); const j = jolt(T, C4);
    const pre = T < le('m1') + 0.1;
    maxSeat(S, pre ? { armL: [-1.4, 0, 0.32], armR: [-1.4, 0, -0.32], lean: 0.12, head: [-0.1, 0.15, 0] } : CRACKP(j), pre ? talk(T, 'm1', 'hugeGrin', 'grin') : (j > 0.3 ? 'shut' : 'hugeGrin'));
    lilySeat(S, { head: [0.05, -0.45, 0] }, 'stare');
    cracks(S, T, C4, 0, 1.5);
    const h = S.headPos(S.max, 0);
    cam(C, T, u, [h.x + 2.2, h.y + 1.0, h.z + 8.0], [h.x + 1.8, h.y + 0.8, h.z + 7.0], [h.x + 0.1, h.y - 0.7, h.z + 0.6], null, 42, 0.008 + 0.07 * j);
  });
  // 5. "Ew! Stop! Your fingers are gonna fall off!": Lily, grossed out; then Max staring at his hands
  const tMaxLook = w('l1', 2) - 0.1;
  add(ls('l1') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    lilySeat(S, { head: [0.1, -0.55, 0.05 * Math.sin(T * 20) * (T < w('l1', 1) ? 1 : 0)], armL: [-1.45, 0, 0.55], armR: [-1.45, 0, -0.55], lean: -0.15 }, talk(T, 'l1', 'yell', 'worried'));
    maxSeat(S, { armL: [-1.4, 0, 0.32], armR: [-1.4, 0, -0.32] }, 'grin');
    S.say4(0, 'EWW!', S.headPos(S.lily, 1.4).add(new THREE.Vector3(-0.7, 0.5, 0.3)), clamp((T - w('l1', 0)) / 0.15), 1.4, 1 - clamp((T - w('l1', 1) + 0.1) / 0.15));
    S.say4(1, 'STOP!', S.headPos(S.lily, 1.4).add(new THREE.Vector3(-0.7, 0.5, 0.3)), clamp((T - w('l1', 1)) / 0.15), 1.4);
    const h = S.headPos(S.lily, 0);
    cam(C, T, u, [h.x - 0.4, h.y + 1.0, h.z + 7.6], [h.x - 0.4, h.y + 0.9, h.z + 6.8], [h.x - 0.4, h.y - 0.3, h.z], null, 42, 0.012);
  });
  add(tMaxLook, HOME, (T, t, u, S, C) => {
    home(S);
    const look = smooth(tMaxLook, tMaxLook + 0.4, T);
    maxSeat(S, { armL: [-1.55, 0, 0.3], armR: [-1.55, 0, -0.3], head: [0.4 * look, 0, 0], lean: 0.05 }, T > w('l1', 6) ? 'shock' : 'worried');
    lilySeat(S, { head: [0.05, -0.5, 0], armL: [-1.6, 0, 0.3], armR: [-0.4, 0, -0.1] }, 'yell');
    S.say4(0, '!', S.headPos(S.max, 1.5).add(new THREE.Vector3(-0.3, 0.3, 0.3)), clamp((T - w('l1', 6)) / 0.15), 1.0);
    const h = S.headPos(S.max, 0);
    cam(C, T, u, [h.x + 2.0, h.y + 1.4, h.z + 6.6], [h.x + 1.7, h.y + 1.2, h.z + 5.8], [h.x + 0.2, h.y - 0.8, h.z + 0.8], null, 42, 0.008);
  });
  // 6. "They won't. Let's zoom in.": a fast push into his hands, then a flash
  const tZoom = w('n03', 3);
  add(ls('n03') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    maxSeat(S, { armL: [-1.5, 0, 0.32], armR: [-1.5, 0, -0.32], head: [0.3, 0, 0] }, 'stare');
    lilySeat(S, { head: [0.05, -0.4, 0] }, 'worried');
    const h = hands(S), k = easeIn(smooth(tZoom - 0.1, tZoom + 0.45, T));
    cam(C, T, u, [lerp(h.x + 1.8, h.x + 0.1, k), lerp(h.y + 2.2, h.y + 0.25, k), lerp(h.z + 5.4, h.z + 0.7, k)], null, [h.x, h.y, h.z], null, lerp(42, 30, k), 0.008);
  }, { flash: tZoom + 0.4 });

  // ===== INSIDE THE GIANT KNUCKLE =====
  // 7. "Your knuckle is where two bones meet, inside a little bag of slippery juice."
  const t7 = tZoom + 0.4;
  add(t7, DIO, (T, t, u, S, C) => {
    knuckle(S); S.gas(T, 0, 0, 0);
    S.tag(0, '🦴 BONE', [-7.0, 3.0, 1.5], clamp((T - w('n04', 5)) / 0.2), '#fff6dc', 3.0);
    S.tag(1, '🦴 BONE', [7.6, 3.0, 1.5], clamp((T - w('n04', 5) - 0.15) / 0.2), '#fff6dc', 3.0);
    S.tag(2, '👜 JOINT BAG', [0.4, 4.6, 2.0], clamp((T - w('n04', 10)) / 0.2), '#ff8ab0', 4.2);
    S.tag(3, '💧 SLIPPERY JUICE', [0.4, -4.4, 2.0], clamp((T - w('n04', 13)) / 0.2), '#ffe48a', 5.0);
    cam(C, T, u, J(-3.0, 3.5, 24), J(2.0, 1.5, 21), J(0.0, 0, 0), J(0.4, 0, 0), 42, 0.008);
  });
  // 8. "And that juice has gas hiding in it, like the fizz in a soda.": the specks light up
  add(ls('n05') - 0.1, DIO, (T, t, u, S, C) => {
    knuckle(S); S.gas(T, smooth(w('n05', 4) - 0.1, w('n05', 4) + 0.4, T), 0, 0);
    S.tag(0, '🫧 GAS', [0.6, 3.6, 2.4], clamp((T - w('n05', 4)) / 0.2), '#bff4ff', 2.8);
    cam(C, T, u, J(3.6, 1.6, 10.5), J(2.4, 0.8, 8.6), J(0.4, 0, 0), J(0.6, 0, 0), 40, 0.008);
  }, { soda: { t0: w('n05', 10) - 0.15 } });
  // 9. "Bend your finger back, the bones pull apart, the space gets bigger...": the right bone slides out, the bag stretches
  const tPull0 = w('n06', 5) - 0.1, tPull1 = w('n06', 11) + 0.2;
  add(ls('n06') - 0.1, DIO, (T, t, u, S, C) => {
    knuckle(S); const pk = smooth(tPull0, tPull1, T); S.pull(pk);
    S.gas(T, 0.5, 0.15 * smooth(w('n06', 9), tPull1, T), 0);
    S.tag(0, '↔️ PULL APART', [1.0, 3.8, 2.4], clamp((T - w('n06', 7)) / 0.2), '#ffe11f', 4.0);
    S.tag(1, '⬅️ MORE SPACE ➡️', [1.0, -3.8, 2.4], clamp((T - w('n06', 11)) / 0.2), '#7aff8a', 4.6);
    cam(C, T, u, J(0.8, 1.8, 18), J(0.9, 1.1, 15.5), J(0.8, 0, 0), null, 42, 0.008);
  });
  // 10. "...and the gas suddenly turns into a bubble. POP!"
  const tPop = w('n07', 8) - 0.04;
  add(ls('n07') - 0.1, DIO, (T, t, u, S, C) => {
    knuckle(S); S.pull(1);
    const a = T - tPop, sz = a < 0 ? 0 : a < 0.12 ? easeOut(a / 0.12) * 1.15 : 1 + 0.15 * Math.exp(-(a - 0.12) * 6) * Math.cos((a - 0.12) * 18);
    S.gas(T, 0.5 + 0.5 * smooth(w('n07', 2), tPop, T), 0.15 + 0.85 * smooth(w('n07', 3), tPop, T), a > 0.05 ? 1 : 0);
    S.bubble(sz, a > 0 ? clamp(a / 0.45) : 0, T);
    const sh = a > 0 && a < 0.35 ? 0.14 * (1 - a / 0.35) : 0.006 + 0.02 * smooth(w('n07', 3), tPop, T);
    cam(C, T, u, J(1.6, 0.9, 10.5), J(1.5, 0.6, 7.6), J(1.1, 0, 0), null, 40, sh, (k) => k);
  }, { stamp: { t0: tPop, text: 'POP!', color: '#7ad8ff', y: 0.22, hold: 1.0 } });

  // ===== "Again!": nothing =====
  const tAgain = w('m2', 0) + 0.15;
  add(ls('m2') - 0.1, HOME, (T, t, u, S, C) => {
    home(S); const j = jolt(T, [tAgain], 0.2);
    maxSeat(S, T < w('m2', 1) ? CRACKP(j) : { armL: [-1.7, 0, 0.1], armR: [-1.7, 0, -0.1], head: [0.3, 0.2, 0.15] }, T < w('m2', 1) ? (j > 0.3 ? 'shut' : 'grin') : 'worried');
    lilySeat(S, { head: [0.05, -0.45, 0] }, T > w('m2', 2) ? 'smirk' : 'stare');
    const h = hands(S);
    S.say4(0, 'nothing', h.clone().add(new THREE.Vector3(0.3, 1.1, 0.5)), clamp((T - tAgain - 0.15) / 0.15), 1.0, 1 - clamp((T - w('m2', 2)) / 0.2));
    S.say4(1, '?', S.headPos(S.max, 1.5).add(new THREE.Vector3(0.2, 0.4, 0.3)), clamp((T - w('m2', 2)) / 0.15), 1.0);
    const hp = S.headPos(S.max, 0);
    cam(C, T, u, [hp.x + 2.2, hp.y + 1.0, hp.z + 8.0], [hp.x + 1.9, hp.y + 0.9, hp.z + 7.2], [hp.x + 0.1, hp.y - 0.4, hp.z + 0.4], null, 42, 0.008);
  });
  // ===== "It takes about twenty minutes for the gas to soak back into the juice.": the bubble melts back into specks =====
  const tMelt0 = ls('n08'), tMelt1 = le('n08') + 0.2;
  add(ls('n08') - 0.1, DIO, (T, t, u, S, C) => {
    knuckle(S); const m = smooth(tMelt0, tMelt1, T); S.pull(1 - 0.85 * m);
    S.gas(T, 0.4, 1 - m, m > 0.25 ? 0 : 1); S.bubble(1 - 0.92 * m, 0, T);
    cam(C, T, u, J(2.4, 1.6, 12), J(1.8, 1.0, 10.5), J(0.9, -0.6, 0), null, 42, 0.006);
  }, { clock: { t0: w('n08', 2), t1: le('n08') + 0.1, label: '⏱️ ~20 MINUTES' } });

  // ===== "And no, it won't wreck your fingers.": Max holds up his hands, all there =====
  const tDoc = w('n09', 7) - 0.1;
  add(ls('n09') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    const up = smooth(ls('n09'), ls('n09') + 0.3, T);
    maxSeat(S, { armL: [lerp(-1.2, -0.3, up), 0, lerp(0.12, -2.5, up)], armR: [lerp(-1.2, -0.3, up), 0, lerp(-0.12, 2.5, up)], head: [0, 0.1 * Math.sin(T * 4), 0] }, 'hugeGrin');
    lilySeat(S, { head: [0.1, -0.5, 0] }, 'stare');
    const h = S.headPos(S.max, 0);
    cam(C, T, u, [h.x + 1.0, h.y + 0.4, h.z + 7.2], [h.x + 0.8, h.y + 0.3, h.z + 6.4], [h.x + 0.4, h.y + 0.2, h.z], null, 44, 0.008);
  }, { labels: [{ text: '✋ STILL ATTACHED!', x: 0.5, y: 0.14, t0: w('n09', 6), color: '#7aff8a' }] });

  // ===== THE DOCTOR: one hand, every day, for sixty years =====
  const DY0 = w('n09', 9) - 0.1, DY1 = w('n09', 20) + 0.2;
  const CD = []; for (let t_ = w('n09', 9) - 0.05; t_ < le('n09') - 0.1; t_ += 0.34) CD.push(t_);
  const docAt = (S, T, pose, face) => S.put(S.doc, DOC[0], DOC[1] + 0.5, 0, pose, face);
  add(tDoc, OFF, (T, t, u, S, C) => {
    office(S);
    const age = smooth(DY0, DY1, T); S.docAge(age); S.calendar(lerp(1, 60, age));
    const j = jolt(T, CD, 0.08);
    docAt(S, T, { armR: [-2.0 - 0.3 * j, 0, -0.35], armL: [-0.15, 0, 0.12], head: [0.05, -0.12, 0], lean: -0.02 }, j > 0.3 ? 'shut' : 'smile');
    CD.forEach((t_, k) => { const a = T - t_; if (a < 0 || a > 0.45) return; const h = S.hand(S.doc, true, 1.9); S.say4(k % 3, 'CRACK!', h.add(new THREE.Vector3(k % 2 ? -0.9 : 0.9, 0.9, 0.4)), clamp(a / 0.06), 1.4, 1 - clamp((a - 0.3) / 0.15), k % 2 ? 0.2 : -0.2); });
    cam(C, T, u, Dc(1.6, 5.4, 18.5), Dc(1.6, 5.2, 16.8), Dc(1.4, 5.6, -1.0), Dc(1.4, 5.4, -1.0), 42, 0.006);
  }, { years: { t0: DY0, t1: DY1 }, labels: [{ text: '👨‍⚕️ ONE DOCTOR', x: 0.5, y: 0.14, t0: tDoc + 0.1, until: w('n09', 13) - 0.05, color: '#ffffff' },
    { text: '☝️ JUST ONE HAND', x: 0.5, y: 0.14, t0: w('n09', 13) - 0.05, until: w('n09', 16) - 0.05, color: '#ffe11f' },
    { text: '📅 EVERY DAY · 60 YEARS', x: 0.5, y: 0.14, t0: w('n09', 16) - 0.05, color: '#ff8ab0' }] });
  // "Both hands ended up totally fine.": both hands up, a check mark over each
  add(ls('n10') - 0.1, OFF, (T, t, u, S, C) => {
    office(S); S.docAge(1); S.calendar(60);
    const up = easeOut(smooth(ls('n10'), ls('n10') + 0.35, T));
    docAt(S, T, { armR: [lerp(-0.2, -0.3, up), 0, lerp(-0.12, 2.5, up)], armL: [lerp(-0.2, -0.3, up), 0, lerp(0.12, -2.5, up)], head: [-0.05, 0.1 * Math.sin(T * 3), 0] }, 'hugeGrin');
    for (const [i, rt] of [[0, true], [1, false]]) { const h = S.hand(S.doc, rt, 1.9); S.say4(i, 'OK', h.add(new THREE.Vector3(0, 1.2, 0.3)), clamp((T - w('n10', 1) - 0.12 * i) / 0.15), 1.2); }
    cam(C, T, u, Dc(0.6, 5.6, 17.5), Dc(0.6, 5.6, 16.0), Dc(0.3, 5.6, 0), null, 42, 0.006);
  }, { labels: [{ text: '✅ BOTH HANDS FINE!', x: 0.5, y: 0.14, t0: w('n10', 4), color: '#7aff8a' }] });

  // ===== "But if it ever hurts, tell a grown-up.": Max shows Dad his hand; Dad nods =====
  const DP2 = [SEATS.max[0] - 2.6, SEATS.max[1] - 0.6];
  add(ls('n11') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    maxSeat(S, { armR: [-1.6, -0.4, -0.5], head: [0.1, -0.5, 0] }, 'worried');
    dadAt(S, { armL: [-0.3, 0, 0.2], armR: [-1.3, 0, -0.3], head: [0.3 + 0.12 * Math.sin(T * 8) * smooth(w('n11', 5), w('n11', 6), T), 0.2, 0] }, 'smile', DP2, 1.1);
    const h = S.headPos(S.max, 0);
    cam(C, T, u, [h.x - 1.0, h.y + 1.6, h.z + 14.0], [h.x - 1.1, h.y + 1.4, h.z + 12.8], [h.x - 1.3, h.y - 0.3, h.z], null, 42, 0.008);
  }, { labels: [{ text: '🤕 HURTS? TELL A GROWN-UP', x: 0.5, y: 0.14, t0: w('n11', 4), color: '#ffffff' }] });

  // ===== THE END: Max waits exactly twenty minutes (a time-lapse)... pop. =====
  const tTL0 = w('n12', 2), tTL1 = le('n12') + 0.15, tP = le('n12') + 0.45;
  add(ls('n12') - 0.15, HOME, (T, t, u, S, C) => {
    home(S); const tl = smooth(tTL0, tTL1, T), step = Math.floor(tl * 9);
    maxSeat(S, { armL: [-1.5, 0, 0.32], armR: [-1.5, 0, -0.32], head: [0.15, 0, 0] }, 'stare');
    // Lily and Dad zip around (time-lapse), Pepper falls asleep
    const LP = [[SEATS.lily[0], SEATS.lily[1]], [TABLE[0] + 4.5, TABLE[1] + 2], [TABLE[0] - 5, TABLE[1] + 3], [SEATS.lily[0], SEATS.lily[1]], [TABLE[0] + 3, TABLE[1] - 3]];
    if (tl > 0 && tl < 1 && step % 2) S.put(S.lily, LP[step % 5][0], LP[step % 5][1], step, { armL: [-0.4, 0, 0.2], armR: [-0.4, 0, -0.2] }, 'smile');
    else lilySeat(S, { head: [0.05, -0.4, 0] }, tl >= 1 ? 'stare' : 'smile');
    dadAt(S, {}, 'smile', [[DADP[0], DADP[1]], [TABLE[0] - 6, TABLE[1] - 1], [TABLE[0] + 5, TABLE[1] - 5]][step % 3], step * 0.8);
    dogBed(S, { ears: 0.3 }, tl > 0.4 ? 'sleep' : 'bored', -0.3);
    cam(C, T, u, [SEATS.max[0] + 1.8, 5.4, SEATS.max[1] + 10.0], [SEATS.max[0] + 1.6, 5.2, SEATS.max[1] + 9.0], [SEATS.max[0] + 1.2, 3.4, SEATS.max[1] + 0.6], null, 44, 0.006);
  }, { clock: { t0: tTL0, t1: tTL1, label: '⏱️ EXACTLY 20:00', exact: true, cx: 0.5, cy: 0.2, R: 0.13 } });
  // pop. "Worth it."
  add(tTL1 + 0.15, HOME, (T, t, u, S, C) => {
    home(S); const j = jolt(T, [tP], 0.15);
    const bliss = T > tP + 0.15;
    maxSeat(S, bliss ? { armL: [-1.0, 0, 0.6], armR: [-1.0, 0, -0.6], lean: -0.12, head: [-0.2, 0, 0.1] } : CRACKP(j), bliss ? 'shut' : 'stare');
    S.maxFur && S.maxFur(0, 0);
    lilySeat(S, { head: [0.05, -0.45, 0] }, 'stare');
    const h = hands(S);
    S.say4(0, 'pop.', h.clone().add(new THREE.Vector3(0.4, 0.9, 0.6)), clamp((T - tP) / 0.08), 0.9, 1 - clamp((T - tP - 0.7) / 0.2));
    const hp = S.headPos(S.max, 0);
    cam(C, T, u, [hp.x + 1.6, hp.y + 1.0, hp.z + 7.6], [hp.x + 1.3, hp.y + 0.8, hp.z + 6.8], [hp.x + 0.1, hp.y - 0.5, hp.z + 0.3], null, 42, 0.006);
  }, { sparkle: tP + 0.2 });
  // "You waited twenty minutes for THAT?": Lily, unimpressed; Max, blissful; the end card
  END = le('l2') + 0.25;
  add(ls('l2') - 0.1, HOME, (T, t, u, S, C, fx) => {
    home(S);
    lilySeat(S, { head: [0.05, -0.5, 0], armL: [-1.4, 0, 0.3], armR: [-1.4, 0, -0.3] }, talk(T, 'l2', 'yell', 'stare'));
    maxSeat(S, { armL: [-1.0, 0, 0.6], armR: [-1.0, 0, -0.6], lean: -0.12, head: [-0.2, 0.1, 0.1] }, 'shut');
    fx.fade = 0.45 * smooth(END, END + 0.6, T);
    cam(C, T, u, [SEATS.lily[0] - 0.6, 4.9, SEATS.lily[1] + 7.6], [SEATS.lily[0] - 0.7, 5.3, SEATS.lily[1] + 9.4], [SEATS.lily[0] - 0.7, 3.9, SEATS.lily[1] + 0.4], null, 42, 0.008);
  }, { card: true });
  return { shots };
}

// ================= 2D: labels, stamps, the soda inset, the clock, the year counter, the end card =================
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
const inset = (ctx, cx, cy, R, a) => { ctx.fillStyle = 'rgba(12,18,40,0.88)'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = '#ffe11f'; ctx.stroke(); };
// a soda bottle with fizz rising (the gas hiding in the juice)
function soda(ctx, W, H, T, e) {
  const a = clamp((T - e.t0) / 0.25); if (a <= 0) return;
  const cx = W * 0.5, cy = H * 0.3, R = W * 0.19, s = a < 1 ? 0.7 + 0.3 * easeOut(a) : 1;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(cx, cy); ctx.scale(s, s);
  inset(ctx, 0, 0, R);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R - 6, 0, Math.PI * 2); ctx.clip();
  // the bottle
  ctx.fillStyle = 'rgba(90,200,120,0.85)'; ctx.beginPath(); ctx.roundRect(-R * 0.3, -R * 0.35, R * 0.6, R * 1.2, R * 0.12); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-R * 0.12, -R * 0.75, R * 0.24, R * 0.45, R * 0.05); ctx.fill();
  ctx.fillStyle = '#d94a3d'; ctx.fillRect(-R * 0.14, -R * 0.8, R * 0.28, R * 0.1);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(-R * 0.3, R * 0.05, R * 0.6, R * 0.25);
  ctx.fillStyle = '#d94a3d'; ctx.font = `900 ${R * 0.16}px Montserrat`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('FIZZ', 0, R * 0.18);
  // the fizz: bubbles rising
  for (let i = 0; i < 18; i++) { const f = (T * (0.5 + (i % 5) * 0.12) + i * 0.137) % 1, x = -R * 0.22 + ((i * 37) % 44) / 44 * R * 0.44, y = R * 0.8 - f * R * 1.5;
    ctx.globalAlpha = a * (y > -R * 0.35 ? 0.9 : 0.9 * (1 - f)); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 3 + (i % 3) * 2, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore();
  ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  bigText(ctx, '🥤 LIKE SODA FIZZ', 0, -R - 50, 54, '#ffe11f', W * 0.8);
  ctx.restore();
}
// a clock face whose minute hand sweeps 20 minutes
function clock(ctx, W, H, T, e) {
  const a = clamp((T - e.t0 + 0.2) / 0.25); if (a <= 0) return;
  const k = smooth(e.t0, e.t1, T), cx = W * (e.cx ?? 0.5), cy = H * (e.cy ?? 0.3), R = W * (e.R ?? 0.17);
  ctx.save(); ctx.globalAlpha = a; ctx.translate(cx, cy);
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = '#1a1a2a'; ctx.stroke();
  // the 20 minutes, filled in as a wedge
  ctx.fillStyle = 'rgba(122,216,255,0.55)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R - 8, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2 / 3); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#1a1a2a'; for (let i = 0; i < 12; i++) { const an = i / 12 * Math.PI * 2; ctx.lineWidth = i % 3 ? 4 : 8; ctx.beginPath(); ctx.moveTo(Math.sin(an) * R * 0.8, -Math.cos(an) * R * 0.8); ctx.lineTo(Math.sin(an) * R * 0.92, -Math.cos(an) * R * 0.92); ctx.stroke(); }
  const mn = -Math.PI / 2 + k * Math.PI * 2 / 3, hr = -Math.PI / 2 + Math.PI * 2 * (3 / 12) + k * Math.PI * 2 / 36;
  ctx.lineCap = 'round'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(hr) * R * 0.45, Math.sin(hr) * R * 0.45); ctx.stroke();
  ctx.lineWidth = 7; ctx.strokeStyle = '#e0453a'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(mn) * R * 0.75, Math.sin(mn) * R * 0.75); ctx.stroke();
  ctx.fillStyle = '#1a1a2a'; ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const mins = Math.floor(k * 20), secs_ = Math.floor((k * 20 - mins) * 60);
  bigText(ctx, `${String(mins).padStart(2, '0')}:${String(e.exact ? secs_ : 0).padStart(2, '0')}`, 0, R + 62, 72, '#ffffff', W * 0.6);
  if (k >= 0.999 || !e.exact) bigText(ctx, e.label, 0, -R - 52, 56, '#7ad8ff', W * 0.86);
  ctx.restore();
}
export function overlay(ctx, T, W, H, i) {
  const x = EXTRA[i];
  if (!x) return;
  if (x.flash !== undefined) { const a = 1 - Math.abs(T - x.flash) / 0.25; if (a > 0) { ctx.save(); ctx.globalAlpha = clamp(a) * 0.9; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H); ctx.restore(); } }
  if (x.chip) pill(ctx, '🫰 ' + x.chip, W / 2, H * 0.06, 50, '#ffb050', T);
  if (x.soda) soda(ctx, W, H, T, x.soda);
  if (x.clock) clock(ctx, W, H, T, x.clock);
  if (false && x.years && T >= x.years.t0 - 0.1) {
    const n = Math.max(1, Math.round(lerp(1, 60, smooth(x.years.t0, x.years.t1, T))));
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; bigText(ctx, `YEAR ${n}`, W / 2, H * 0.24, 110, n >= 60 ? '#7aff8a' : '#ffe11f', W * 0.8); ctx.restore();
  }
  if (x.labels) for (const l of x.labels) {
    if (T < l.t0 || (l.until && T > l.until)) continue;
    pill(ctx, l.text, W * l.x, H * l.y, 58, l.color || '#ffffff', T - l.t0);
  }
  if (x.stamp && T >= x.stamp.t0) {
    const a = T - x.stamp.t0, hold = x.stamp.hold ?? 1.2, s = a < 0.1 ? 2.2 - 1.2 * (a / 0.1) : 1, op = 1 - clamp((a - hold) / 0.3);
    if (op > 0) {
      ctx.save(); ctx.globalAlpha = op; ctx.translate(W / 2, H * x.stamp.y); ctx.rotate(-0.06); ctx.scale(s, s);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      bigText(ctx, x.stamp.text, 0, 0, 160, x.stamp.color, W * 0.9);
      ctx.restore();
    }
  }
  if (x.sparkle !== undefined && T > x.sparkle) {
    const a = T - x.sparkle; ctx.save(); ctx.globalAlpha = clamp(1 - (a - 1.2) / 0.4); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let k = 0; k < 5; k++) { const an = k * 1.26 + a * 0.8; bigText(ctx, '✨', W / 2 + Math.cos(an) * W * 0.3, H * 0.36 + Math.sin(an) * H * 0.1, 64, '#ffffff', W); }
    ctx.restore();
  }
  if (x.card) {
    const a = clamp((T - END) / 0.35);
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    bigText(ctx, '🫰 EXPLAINED #13', W / 2, H * 0.3, 84, '#ffb050', W * 0.86);
    bigText(ctx, 'WHAT HAPPENS WHEN YOU', W / 2, H * 0.39, 80, '#ffffff', W * 0.88);
    bigText(ctx, 'CRACK YOUR KNUCKLES?', W / 2, H * 0.47, 100, '#ffe11f', W * 0.9);
    pill(ctx, 'FOLLOW FOR #14 👆', W / 2, H * 0.58, 60, '#ffffff', 1);
    ctx.restore();
  }
}
