// Shot list for "Explained #9: Why do we yawn?". Breakfast in the kitchen: Max yawns, then Lily, then Dad, then even the
// dog; why? The old idea (a lab where a man breathes extra oxygen from a green tank and still yawns just as much: MYTH);
// the new idea on a giant see-through head (a desk fan for the brain; the jaw drops open, cool air rushes in, blood rushes
// up the neck, the thermometer drops, the brain wakes up); when we yawn (tired in bed at night, bored at the table, right
// before a race); contagious (a family video call where the yawn spreads from tile to tile; seeing, hearing, reading the
// word); most from the people you love; dogs too; "did you yawn?" "Nope... hhaaahh." Told you.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeHome, TABLE, TTOP, SEATS, DADP, DOGP, LAB, HEAD, GRID, BED, RACE } from './sets.js';

export const makers = { home: () => makeHome() };
export const captionStyle = { size: 96, weight: 900, stroke: 0.16, shadow: 0.5, y: 0.73, color: '#ffffff', voiceColor: '#ffe11f', voiceScale: 1.2 };
export const style = { roblox: true };

const EXTRA = [];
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
  const HOME = { exposure: 1.02, bloom: [0.3, 0.5, 0.86], vignette: 0.3, sat: 1.12 };
  const LABFX = { exposure: 1.02, bloom: [0.3, 0.5, 0.86], vignette: 0.34, sat: 1.08 };
  const DIO = { exposure: 1.0, bloom: [0.55, 0.5, 0.78], vignette: 0.42, sat: 1.15 };
  const NIGHT = { exposure: 1.18, bloom: [0.5, 0.5, 0.8], vignette: 0.5, sat: 1.05 };
  const CALL = { exposure: 1.02, bloom: [0.25, 0.5, 0.9], vignette: 0.25, sat: 1.1 };
  const RACEFX = { exposure: 1.02, bloom: [0.3, 0.5, 0.86], vignette: 0.28, sat: 1.15 };
  const L = (x, y, z) => [LAB[0] + x, y, LAB[1] + z];
  const H = (x, y, z) => [HEAD[0] + x, y, HEAD[1] + z];
  const B = (x, y, z) => [BED[0] + x, y, BED[1] + z];
  const R = (x, y, z) => [RACE[0] + x, y, RACE[1] + z];
  const G = (x, y, z) => [GRID[0] + x, y, GRID[1] + z];
  const talk = (T, id, open = 'yell', shut = 'smile') => { const l = line(id); if (T < l.s || T > l.e) return shut; return l.words.some((q) => T >= q.s && T <= q.e + 0.04) && Math.sin(T * 26) > -0.3 ? open : shut; };
  // a yawn: rises over 0.35 s, holds, sinks over 0.45 s
  const yk = (T, t0, d = 1.3) => smooth(t0, t0 + 0.38, T) * (1 - smooth(t0 + d - 0.45, t0 + d, T));
  const home = (S, where = null) => { S.reset(); S.show(where); };

  // ----- the breakfast table -----
  const SITY = (sc) => 2.475 - 2 * sc + 0.1;
  const REST = { armL: [-1.2, 0, 0.12], armR: [-1.2, 0, -0.12] };
  const maxSeat = (S, pose = {}, face = 'smile') => S.put(S.max, SEATS.max[0], SEATS.max[1], 0, { sit: true, ...REST, ...pose }, face, SITY(0.62) + 0.6);
  const lilySeat = (S, pose = {}, face = 'smile') => S.put(S.lily, SEATS.lily[0], SEATS.lily[1], 0, { sit: true, ...REST, ...pose }, face, SITY(0.74) + 0.6);
  const DREST = { armL: [-0.25, 0, 0.12], armR: [-0.25, 0, -0.12] };
  const dadSeat = (S, pose = {}, face = 'smile') => S.put(S.dad, DADP[0], DADP[1], 0, { ...DREST, ...pose }, face);
  const dogBed = (S, pose = {}, face = 'happy', ry = 0) => S.pet(S.dog, DOGP[0], DOGP[1], ry, { lie: true, ...pose }, face, 0.22);
  // someone yawning: k from yk(); stretch = arms up
  const yawner = (k, base = {}, stretch = false) => ({ ...base, ...(k > 0 ? (() => {
    const p = { head: [-(0.42 * k), (base.head || [0, 0, 0])[1], 0], lean: (base.lean || 0) - 0.06 * k };
    if (stretch) { p.armL = [lerp((base.armL || [-0.2])[0], -2.95, k), 0, lerp((base.armL || [0, 0, 0.1])[2], -0.3, k)]; p.armR = [lerp((base.armR || [-0.2])[0], -2.95, k), 0, lerp((base.armR || [0, 0, -0.1])[2], 0.3, k)]; }
    return p; })() : {}) });
  const yface = (k, rest = 'smile') => (k > 0.4 ? 'yawn' : k > 0.1 ? 'sleepyYawn' : rest);
  const dogYawn = (k) => ({ head: [-0.55 * k, 0, 0], ears: 0.5 - 0.4 * k });
  const dface = (k, rest = 'happy') => (k > 0.3 ? 'yawn' : rest);
  const MAXH = [SEATS.max[0], 4.9, SEATS.max[1]], LILYH = [SEATS.lily[0], 4.65, SEATS.lily[1]], DADH = [DADP[0], 4.8, DADP[1]];
  const above = (S, c, up = 1.6) => S.headPos(c, up);

  // 1. "Try not to yawn while you watch this.": Max stares right into the lens across the breakfast table, smug
  add(0, HOME, (T, t, u, S, C) => {
    home(S);
    maxSeat(S, { head: [0.05, Math.sin(T * 1.6) * 0.06, 0.06], armL: [-1.35, 0, 0.35], armR: [-1.35, 0, -0.35] }, T < 0.9 ? 'dare' : 'smug');
    lilySeat(S, {}, 'smile');
    cam(C, T, u, [MAXH[0] + 0.3, 5.5, 7.4], [MAXH[0] + 0.15, 5.4, 6.1], [MAXH[0], 4.85, MAXH[2]], null, 38, 0.01);
  }, { chip: 'EXPLAINED #9', labels: [{ text: '⚠️ TRY NOT TO YAWN', x: 0.5, y: 0.14, t0: 0.15, color: '#ffe11f' }] });

  // 2. "Max yawned at breakfast.": the whole family at the table; Max starts to stretch
  const tY1 = w('m1', 0) - 0.25;
  add(w('n02', 0) - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    const k = yk(T, tY1, 2.0);
    maxSeat(S, yawner(k, { ...REST }, true), yface(k, 'smile'));
    lilySeat(S, { head: [0, -0.3, 0], armR: [-1.6 + 0.2 * Math.sin(T * 3), 0, -0.3] }, talk(T, 'n02', 'smile', 'smile'));
    dadSeat(S, { head: [0.1, 0, 0] }, 'smile');
    dogBed(S, {}, 'sleep');
    cam(C, T, u, [7.9, 7.2, 13.4], [7.8, 7.0, 12.6], [7.6, 4.6, -1.2], null, 44, 0.01);
  }, { labels: [{ text: '🥣 BREAKFAST', x: 0.5, y: 0.14, t0: w('n02', 0), color: '#ffffff' }] });

  // 3. "Hhaaaaahhh...": the big one, close, arms way up
  add(ls('m1') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    const k = yk(T, tY1, 2.0);
    maxSeat(S, yawner(k, { ...REST }, true), yface(k, 'smile'));
    lilySeat(S, { head: [0, -0.35, 0] }, 'smile');
    S.say(0, 'HHAAAH!', above(S, S.max, 2.1), clamp((T - w('m1', 0)) / 0.22), 1.5, 1 - smooth(le('m1') - 0.1, le('m1') + 0.2, T));
    cam(C, T, u, [MAXH[0] + 0.2, 5.7, 7.6], [MAXH[0] + 0.1, 5.65, 6.6], [MAXH[0], 5.2, MAXH[2]], [MAXH[0], 5.3, MAXH[2]], 42, 0.012);
  });

  // 4. "Two seconds later, Lily yawned.": on Lily; Max, done, back to his cereal
  const tYL = w('n03', 3) - 0.15, tYD = w('n03', 6) - 0.2, tYG = w('n03', 10) - 0.1;
  add(ls('n03') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    const k = yk(T, tYL, 1.15);
    lilySeat(S, yawner(k, { ...REST, head: [0, -0.1, 0] }, true), yface(k, 'smile'));
    maxSeat(S, { armR: [-1.5, 0, -0.1], head: [0.25, 0, 0] }, 'chew');
    cam(C, T, u, [LILYH[0] - 0.2, 5.4, 6.8], [LILYH[0] - 0.3, 5.3, 5.9], [LILYH[0], 4.75, LILYH[2]], null, 40, 0.01);
  }, { labels: [{ text: '⏱️ 2 SECONDS LATER', x: 0.5, y: 0.14, t0: ls('n03'), color: '#ffffff' }] });
  // 5. "Then Dad.": Dad at the end of the table, a huge stretch
  add(w('n03', 5) - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    const k = yk(T, tYD, 1.0);
    dadSeat(S, yawner(k, { ...DREST }, true), yface(k, 'smile'));
    lilySeat(S, { head: [0, 0.4, 0] }, 'sleepy');
    cam(C, T, u, [7.6, 5.9, 0.6], [7.6, 5.8, 0.1], [DADH[0], 4.9, DADH[2]], null, 42, 0.01);
  }, { labels: [{ text: '👨 DAD', x: 0.5, y: 0.14, t0: w('n03', 6) - 0.05, color: '#ffffff' }] });
  // 6. "Then even the dog.": Pepper lifts her head off the bed and yawns
  add(w('n03', 7) - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    const k = yk(T, tYG, 1.1);
    dogBed(S, dogYawn(k), dface(k, T < tYG - 0.2 ? 'sleep' : 'happy'), 0.25);
    cam(C, T, u, [DOGP[0] + 1.6, 2.6, DOGP[1] + 6.4], [DOGP[0] + 1.4, 2.5, DOGP[1] + 5.8], [DOGP[0], 1.0, DOGP[1]], null, 40, 0.008);
  }, { labels: [{ text: '🐶 EVEN THE DOG', x: 0.5, y: 0.14, t0: w('n03', 8) - 0.05, color: '#ffe11f' }] });

  // 7. "So... why do we yawn?": the three at the table look up, puzzled; question marks pop
  add(ls('n04') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    maxSeat(S, { head: [-0.15, 0.1, 0.12] }, 'worried');
    lilySeat(S, { head: [-0.15, -0.1, -0.12] }, 'worried');
    dadSeat(S, { head: [-0.1, 0.1, 0.1], armR: [-2.6, 0, -0.5] }, 'serious');
    const q = (i, c, t0) => S.say(i, '?', above(S, c, 1.9), clamp((T - t0) / 0.22), 1.3);
    q(0, S.max, w('n04', 1)); q(1, S.lily, w('n04', 2)); q(2, S.dad, w('n04', 4) - 0.05);
    cam(C, T, u, [7.4, 6.8, 12.2], [7.5, 6.6, 11.4], [7.6, 4.8, -1.0], null, 44, 0.01);
  }, { labels: [{ text: '🤔 WHY DO WE YAWN?', x: 0.5, y: 0.14, t0: w('n04', 1), color: '#ffe11f' }] });

  // ----- the lab -----
  const MAN = [1.0, -0.6], MANY = 0;
  const manOn = (S, pose = {}, face = 'neutral') => S.put(S.man, LAB[0] + MAN[0], LAB[1] + MAN[1], 0.4, { armL: [-0.2, 0, 0.15], armR: [-0.2, 0, -0.15], ...pose }, face, MANY);
  const docAt = (S, pose = {}, face = 'serious') => S.put(S.doc, LAB[0] - 3.4, LAB[1] + 0.6, 0.75, pose, face);
  const maskOn = (S) => { const p = S.headPos(S.man, 0.15); S.man.root.updateMatrixWorld(true); const v = new THREE.Vector3(0, 0.25, 0.85); S.man.head.localToWorld(v); S.mask.visible = true; S.mask.position.copy(v); S.mask.rotation.set(0, 0, 0); S.mask.scale.setScalar(1.0); S.hoseTo(v.clone().add(new THREE.Vector3(0.0, -0.3, -0.2))); return p; };
  // 8. "People used to think it was to get more oxygen.": the man on the stool yawns; O2 bubbles drift into his mouth
  const tYM = w('n05', 7) - 0.3;
  add(ls('n05') - 0.1, LABFX, (T, t, u, S, C) => {
    home(S, 'lab');
    const k = yk(T, tYM, 1.6);
    manOn(S, yawner(k, {}, true), yface(k, 'neutral'));
    docAt(S, { armR: [-1.4, 0, -0.2] }, 'serious');
    S.yawnCount(0);
    const m = S.headPos(S.man, 0.0); m.z += 0.6;
    S.o2(smooth(w('n05', 7) - 0.2, w('n05', 8), T), T, m, 2.8, 0.85);
    cam(C, T, u, L(-3.9, 6.9, 15.2), L(-3.66, 6.8, 14.56), L(-0.3, 4.2, 0.68), null, 44, 0.01);
  }, { labels: [{ text: '📜 OLD IDEA', x: 0.5, y: 0.14, t0: ls('n05'), until: w('n05', 7) - 0.1, color: '#ffffff' }, { text: '💨 MORE OXYGEN?', x: 0.5, y: 0.14, t0: w('n05', 7), color: '#9fe8ff' }] });
  // 9. "But when scientists gave people extra oxygen,": the scientist opens the tank; the mask goes on; O2 flows in
  add(ls('n06') - 0.1, LABFX, (T, t, u, S, C) => {
    home(S, 'lab');
    manOn(S, {}, 'nervous');
    const tv = w('n06', 3);
    docAt(S, { armR: [lerp(-1.4, -1.9, smooth(tv - 0.2, tv + 0.3, T)), 0, -0.4] }, 'happy');
    S.doc.at(LAB[0] - 2.4, 0, LAB[1] + 1.0, 0.9);
    S.yawnCount(0);
    const m = maskOn(S);
    S.o2(smooth(w('n06', 5) - 0.2, w('n06', 6), T), T, m, 2.2, 0.7);
    cam(C, T, u, L(-4.0, 6.9, 14.4), L(-3.75, 6.78, 13.78), L(1.41, 4.1, -2.82), null, 44, 0.01);
  }, { labels: [{ text: '🧪 EXTRA OXYGEN', x: 0.5, y: 0.14, t0: w('n06', 5) - 0.05, color: '#9fe8ff' }] });
  // 10. "...they yawned just as much.": he yawns anyway, again and again; the yawn counter clicks up; MYTH
  const tC1 = w('n06', 8) - 0.05, tC2 = w('n06', 10), tC3 = w('n06', 11) + 0.2;
  add(w('n06', 7) - 0.1, LABFX, (T, t, u, S, C) => {
    home(S, 'lab');
    const k = Math.max(yk(T, tC1 - 0.3, 0.7), yk(T, tC2 - 0.25, 0.6), yk(T, tC3 - 0.25, 0.9));
    manOn(S, yawner(k, {}, false), yface(k, 'tired'));
    S.yawnCount(T > tC3 ? 3 : T > tC2 ? 2 : T > tC1 ? 1 : 0);
    const m = maskOn(S); S.o2(1, T, m, 2.0, 0.6);
    docAt(S, { armR: [-2.6, 0, -0.5], head: [0.1, 0, 0.15] }, T > tC2 ? 'shock' : 'serious'); S.doc.at(LAB[0] - 2.4, 0, LAB[1] + 1.0, 0.9);
    cam(C, T, u, L(-3.8, 7.9, 14.2), L(-3.58, 7.85, 13.65), L(2.19, 4.03, -5.4), null, 46, 0.01);
  }, { stamp: { text: '❌ MYTH', t0: le('n06') - 0.3, y: 0.3, color: '#ff4a4a', hold: 0.9 } });

  // ----- the giant head -----
  const HC = [HEAD[0], 19, HEAD[1]];
  const tFan = w('n07', 9);
  // 11. "Now, many scientists think a yawn is like a...": fly in to the see-through head; the brain inside, sleepy
  add(ls('n07') - 0.1, DIO, (T, t, u, S, C) => {
    home(S, 'head'); S.light('dio');
    S.head.set(T, { face: 'sleepy', zzz: 1, rush: 0.15, glow: 0.4 });
    cam(C, T, u, H(14, 15, 74), H(7, 18, 52), H(0, 16, 0), H(0, 17.5, 0), 42, 0.02, easeOut);
  }, { labels: [{ text: '🔬 NEW IDEA', x: 0.5, y: 0.14, t0: ls('n07'), color: '#9fe8ff' }] });
  // 12. "...fan for your brain.": a desk fan pops up beside the brain and blows; the brain wakes
  add(tFan - 0.1, DIO, (T, t, u, S, C) => {
    home(S, 'head'); S.light('dio');
    const pop = easeOut(clamp((T - tFan) / 0.3));
    S.head.set(T, { face: T > w('n07', 12) ? 'awake' : 'sleepy', zzz: 1 - pop, rush: 0.3, glow: 0.4, showFan: pop > 0.01, fanOn: pop, cool: 0.4 * smooth(tFan, le('n07'), T) });
    S.head.fan.scale.setScalar(Math.max(0.01, pop));
    cam(C, T, u, H(-2, 23, 38), H(-3, 22.8, 34), H(-5.0, 21.0, 0), null, 42, 0.012);
  }, { labels: [{ text: '🌀 A FAN FOR YOUR BRAIN', x: 0.5, y: 0.14, t0: tFan, color: '#ffe11f' }] });
  // 13. "Your jaw stretches wide, you gulp in cool air,": the jaw drops open, the eyes squeeze shut, cool air pours in
  const tJaw = w('n08', 1), tAir = w('n08', 5), tBlood = w('n08', 10);
  const open = (T) => smooth(tJaw - 0.1, tJaw + 0.7, T) * (1 - smooth(ls('n09') - 0.6, ls('n09') + 0.1, T));
  add(ls('n08') - 0.1, DIO, (T, t, u, S, C) => {
    home(S, 'head'); S.light('dio');
    const o = open(T);
    S.head.set(T, { open: o, shut: o > 0.3, face: 'sleepy', air: smooth(tAir - 0.2, tAir + 0.3, T), rush: 0.2, glow: 0.3 });
    cam(C, T, u, H(30, 15, 42), H(27, 15.5, 39), H(0, 16.0, 0), null, 42, 0.012);
  }, { labels: [{ text: '😮 JAW STRETCH', x: 0.5, y: 0.14, t0: tJaw, until: tAir - 0.1, color: '#ffffff' }, { text: '❄️ COOL AIR IN', x: 0.5, y: 0.14, t0: tAir, color: '#9fe8ff' }] });
  // 14. "...and blood rushes through your head.": closer on the neck: the blood cells race up to the brain
  add(tBlood - 0.25, DIO, (T, t, u, S, C) => {
    home(S, 'head'); S.light('dio');
    const o = open(T);
    S.head.set(T, { open: o, shut: o > 0.3, face: 'sleepy', air: 0.6, rush: lerp(0.2, 1.6, smooth(tBlood - 0.1, tBlood + 0.4, T)), glow: 0.3 });
    cam(C, T, u, H(16, 12, 32), H(14, 14, 29), H(1.0, 13.5, 0), H(1.0, 15.5, 0), 44, 0.012);
  }, { labels: [{ text: '🩸 BLOOD RUSHES UP', x: 0.5, y: 0.14, t0: tBlood, color: '#ff8a8a' }] });
  // 15. "That may cool your brain down, and help it stay awake.": the thermometer drops from red to blue; the brain wakes
  const tCool = w('n09', 2), tAwake = w('n09', 10);
  add(ls('n09') - 0.1, DIO, (T, t, u, S, C) => {
    home(S, 'head'); S.light('dio');
    const cool = smooth(tCool - 0.1, tCool + 1.0, T);
    S.head.set(T, { open: open(T), face: T > tAwake ? 'awake' : 'sleepy', zzz: T > tAwake ? 0 : 0.6 * (1 - cool), rush: 0.6, cool, showTh: true, glow: 0.5 + 0.5 * smooth(tAwake, tAwake + 0.2, T) });
    if (T > tAwake) { const a = T - tAwake; S.burst([HEAD[0], 23, HEAD[1] + 5], 12 * easeOut(clamp(a / 0.25)), 0.9 * (1 - clamp((a - 0.2) / 0.4)), a); }
    cam(C, T, u, H(4.5, 18, 55), H(4.2, 18, 52), H(3.0, 16.5, 0), null, 42, 0.01);
  }, { labels: [{ text: '🌡️ COOLS IT DOWN', x: 0.5, y: 0.14, t0: tCool, until: tAwake - 0.1, color: '#9fe8ff' }, { text: '⚡ WIDE AWAKE', x: 0.5, y: 0.14, t0: tAwake, color: '#ffe11f' }] });

  // ----- when we yawn -----
  // 16. "That's why you yawn when you're tired,": Max in bed at night, under the duvet with a book, yawns
  const tYT = w('n10', 3) - 0.1;
  add(ls('n10') - 0.1, NIGHT, (T, t, u, S, C) => {
    home(S, 'bed'); S.light('night');
    const k = yk(T, tYT, 1.6);
    S.put(S.maxPJ, BED[0] + 2.5, BED[1] - 3.9, 0, yawner(k, { sit: true, armL: [-0.9, 0, 0.3], armR: [-0.9, 0, -0.3], lean: -0.15 }, true), yface(k, 'sleepy'), 2.4 - 1.24 + 0.1);
    cam(C, T, u, B(1.6, 4.9, 3.0), B(1.8, 4.8, 2.2), B(2.5, 4.0, -3.9), null, 42, 0.008);
  }, { labels: [{ text: '😴 TIRED', x: 0.5, y: 0.14, t0: w('n10', 6), color: '#c8b8ff' }] });
  // 17. "bored,": Max slumped at the table over his homework, chin on his fist, yawns
  const tYB = w('n10', 7) - 0.15;
  add(w('n10', 7) - 0.12, HOME, (T, t, u, S, C) => {
    home(S);
    const k = yk(T, tYB, 0.75);
    maxSeat(S, { lean: 0.2, armR: [-1.45, 0, -0.45], armL: [-1.45, 0, 0.45], head: [0.15 - 0.45 * k, 0, 0.3 * (1 - k)] }, yface(k, 'tired'));
    S.bookG.visible = true; S.book(null); S.bookG.position.set(SEATS.max[0], TTOP + 0.15, SEATS.max[1] + 1.4); S.bookG.rotation.set(-Math.PI / 2, 0, 0); S.bookG.scale.setScalar(0.9);
    cam(C, T, u, [MAXH[0] - 1.2, 6.0, 6.4], [MAXH[0] - 1.0, 5.9, 6.0], [MAXH[0], 4.6, MAXH[2]], null, 40, 0.008);
  }, { labels: [{ text: '🥱 BORED', x: 0.5, y: 0.14, t0: w('n10', 7), color: '#ffffff' }] });
  // 18. "or right before something big.": the start line of a race, the crowd in the stands; Max yawns
  const tYR = w('n10', 12) - 0.35;
  add(w('n10', 8) - 0.12, RACEFX, (T, t, u, S, C) => {
    home(S, 'race');
    const k = yk(T, tYR, 1.1);
    S.put(S.maxRun, RACE[0] + 2.2, RACE[1] - 0.4, 0, yawner(k, { armL: [-0.3, 0, 0.15], armR: [-0.3, 0, -0.15], lean: 0.08 }, true), yface(k, 'determined'));
    S.put(S.g1, RACE[0] - 2.2, RACE[1] - 0.4, 0, { lean: 0.3, armL: [0.5, 0, 0.1], armR: [-0.8, 0, -0.1], legL: [-0.5, 0, 0], legR: [0.3, 0, 0] }, 'determined');
    S.put(S.g3, RACE[0] + 6.6, RACE[1] - 0.4, 0, { lean: 0.3, armL: [-0.8, 0, 0.1], armR: [0.5, 0, -0.1], legL: [0.3, 0, 0], legR: [-0.5, 0, 0] }, 'determined');
    cam(C, T, u, R(3.6, 3.6, 10.5), R(3.2, 3.4, 9.2), R(2.0, 3.0, -2.0), null, 44, 0.01);
  }, { labels: [{ text: '🏁 RIGHT BEFORE A BIG MOMENT', x: 0.5, y: 0.14, t0: w('n10', 8), color: '#ffe11f' }] });

  // ----- contagious -----
  // 19. "But here's the weird part. Yawns are contagious.": a family video call; Lily (in the middle) yawns, and the yawn
  //     spreads out tile by tile
  const tYC = w('n11', 5) - 0.1;
  const callers = ['g1', 'g2', 'g3', 'g4', 'lily', 'g5', 'g6', 'dad', 'max'];
  const callAt = (S, T, t0) => callers.forEach((key, i) => {
    const r = Math.floor(i / 3), c = i % 3, ring = Math.max(Math.abs(r - 1), Math.abs(c - 1)) + (r !== 1 && c !== 1 ? 0.5 : 0);
    const k = t0 === null ? 0 : yk(T, t0 + ring * 0.42, 1.25);
    S.inTile(S[key], i, yawner(k, { armL: [-0.15, 0, 0.1], armR: [-0.15, 0, -0.1], head: [0, Math.sin(T * 0.8 + i) * 0.08, 0] }, i % 2 === 0), yface(k, ['smile', 'happy', 'smile', 'happy', 'smile', 'happy', 'smile', 'smile', 'grin'][i]));
  });
  add(ls('n11') - 0.1, CALL, (T, t, u, S, C) => {
    home(S, 'grid');
    callAt(S, T, tYC);
    cam(C, T, u, G(0, 13.6, 44), G(0, 13.6, 40), G(0, 13.6, 0), null, 40, 0.006);
  }, { labels: [{ text: '😳 THE WEIRD PART', x: 0.5, y: 0.1, t0: ls('n11'), until: w('n11', 7) - 0.1, color: '#ffffff' }, { text: '🦠 YAWNS ARE CONTAGIOUS', x: 0.5, y: 0.1, t0: w('n11', 7), color: '#ffe11f' }] });

  // 20. "Seeing a yawn,": Max yawns across the table; Lily sees it and catches it
  const tS1 = w('n12', 0) - 0.15, tS2 = w('n12', 2);
  add(ls('n12') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    const km = yk(T, tS1, 0.9), kl = yk(T, tS2, 0.9);
    maxSeat(S, yawner(km, { ...REST, head: [0, 0.3, 0] }, false), yface(km, 'smile'));
    lilySeat(S, yawner(kl, { ...REST, head: [0, -0.45, 0] }, false), kl > 0.05 ? yface(kl) : 'stare');
    cam(C, T, u, [7.6, 6.1, 9.6], [7.6, 6.0, 9.0], [7.6, 4.85, 0.9], null, 50, 0.008);
  }, { labels: [{ text: '👀 SEEING ONE', x: 0.5, y: 0.14, t0: w('n12', 0), color: '#ffffff' }] });
  // 21. "hearing one,": Lily yawns loudly behind Max's back; the sound rings reach him and he yawns without even looking
  const tH1 = w('n12', 3) - 0.3, tH2 = w('n12', 4);
  add(w('n12', 3) - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    const kl = yk(T, tH1, 0.9), km = yk(T, tH2, 0.9);
    S.put(S.lily, SEATS.max[0] - 2.4, SEATS.max[1] - 2.6, 0.5, yawner(kl, { armL: [-0.2, 0, 0.1], armR: [-0.2, 0, -0.1] }, true), yface(kl));
    maxSeat(S, yawner(km, { armL: [-0.35, 0, 0.1], armR: [-0.35, 0, -0.1] }, false), yface(km, 'neutral'));
    const lh = S.headPos(S.lily, 0.2); S.rings(smooth(tH1 + 0.1, tH1 + 0.3, T) * (1 - smooth(tH2 + 0.4, tH2 + 0.7, T)), T, lh, 0.9);
    cam(C, T, u, [8.2, 7.0, 8.0], [8.09, 6.95, 7.51], [4.57, 3.03, -2.01], null, 42, 0.008);
  }, { labels: [{ text: '👂 HEARING ONE', x: 0.5, y: 0.14, t0: w('n12', 3), color: '#ffffff' }] });
  // 22. "or even reading the word yawn": over Lily's book: the word YAWN on the page
  const tRd = w('n12', 10);
  add(w('n12', 5) - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    lilySeat(S, { armL: [-1.45, 0, 0.35], armR: [-1.45, 0, -0.35], head: [0.35, 0, 0] }, 'serious');
    S.holdBook(S.lily, 2.1, 3.45, -0.75); S.book(T > tRd - 0.6 ? 'YAWN' : null);
    // Lily's point of view: straight onto the right-hand page, where the word is (she is behind the camera)
    S.bookG.updateMatrixWorld(true);
    const p = S.bookG.localToWorld(new THREE.Vector3(0.6, -0.04, 0.01)), n = new THREE.Vector3(0, 0, 1).applyQuaternion(S.bookG.quaternion), d = lerp(3.5, 2.9, ease(u));
    S.lily.root.visible = false;
    cam(C, T, 0, [p.x + n.x * d, p.y + n.y * d, p.z + n.z * d], null, [p.x, p.y, p.z], null, 50, 0.004);
  }, { labels: [{ text: '📖 READING THE WORD', x: 0.5, y: 0.14, t0: w('n12', 7), color: '#ffffff' }] });
  // 23. "...can set you off.": Lily lowers the book, yawning
  const tYRd = w('n12', 11) - 0.15;
  add(w('n12', 11) - 0.35, HOME, (T, t, u, S, C) => {
    home(S);
    const k = yk(T, tYRd, 1.25);
    lilySeat(S, yawner(k, { armL: [-1.2, 0, 0.35], armR: [-1.2, 0, -0.35] }, false), yface(k, 'serious'));
    S.holdBook(S.lily, 2.0, 2.7, -1.0); S.book('YAWN');
    cam(C, T, u, [LILYH[0] + 0.3, 5.4, 6.6], [LILYH[0] + 0.2, 5.3, 5.9], [LILYH[0], 4.75, LILYH[2]], null, 40, 0.008);
  });

  // 24. "You catch them most from the people you love.": Dad, arm round Max, yawns; Max catches it straight away; then Lily;
  //     little hearts float up
  const tF1 = w('n13', 1) - 0.1, tF2 = w('n13', 4), tF3 = w('n13', 7);
  add(ls('n13') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    const kd = yk(T, tF1, 1.0), km = yk(T, tF2, 1.0), kl = yk(T, tF3, 1.0);
    S.put(S.dad, -4.0, 2.0, 0.0, yawner(kd, { armL: [-0.1, 0, -0.22], armR: [-0.1, 0, 0.22] }, false), yface(kd, 'sweet'));
    S.put(S.max, -6.0, 2.5, 0.2, yawner(km, { armL: [-0.2, 0, 0.1], armR: [-0.4, 0, 0.3] }, false), yface(km, 'happy'));
    S.put(S.lily, -2.0, 2.5, -0.2, yawner(kl, { armL: [-0.4, 0, -0.3], armR: [-0.2, 0, -0.1] }, false), yface(kl, 'happy'));
    const a = S.headPos(S.max, 1.6), b = S.headPos(S.lily, 1.6); S.hearts(smooth(tF2, tF2 + 0.4, T), T, a, b);
    cam(C, T, u, [-2.0, 4.4, 19.4], [-2.1, 4.34, 18.58], [-4.03, 3.09, 1.37], null, 40, 0.008);
  }, { labels: [{ text: '❤️ FROM THE PEOPLE YOU LOVE', x: 0.5, y: 0.14, t0: w('n13', 3), color: '#ff8aa8' }] });
  // 25. "And yes... dogs can catch a yawn from their humans.": Max sits on the floor by Pepper's bed and yawns; she watches,
  //     then yawns too
  const tDM = w('n14', 1) - 0.1, tDD = w('n14', 6) - 0.05;
  add(ls('n14') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    const km = yk(T, tDM, 1.3), kd = yk(T, tDD, 1.2);
    S.put(S.max, DOGP[0] - 2.4, DOGP[1] + 0.3, Math.PI / 2 - 0.7, yawner(km, { sit: true, armL: [-0.6, 0, 0.15], armR: [-0.6, 0, -0.15] }, true), yface(km, 'happy'), -0.94);
    dogBed(S, { ...dogYawn(kd), head: [-0.55 * kd, -0.25, 0] }, dface(kd, T > tDM + 0.3 ? 'love' : 'happy'), -Math.PI / 2 + 1.05);
    cam(C, T, u, [DOGP[0] + 2.8, 3.8, DOGP[1] + 9.8], [DOGP[0] + 2.6, 3.7, DOGP[1] + 9.2], [DOGP[0] - 1.2, 1.25, DOGP[1] + 0.1], null, 40, 0.008);
  }, { labels: [{ text: '🐶 DOGS CATCH THEM TOO', x: 0.5, y: 0.14, t0: w('n14', 2), color: '#ffe11f' }] });

  // 26. "So... did you yawn?": Max points right at you
  add(ls('n15') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    const pt = easeOut(clamp((T - w('n15', 2)) / 0.25));
    maxSeat(S, { armR: [lerp(-1.2, -1.75, pt), 0, lerp(-0.12, 0.25, pt)], head: [0, 0, 0.12 * Math.sin(T * 2)] }, 'smirk');
    cam(C, T, u, [MAXH[0] + 0.1, 5.4, 6.6], [MAXH[0], 5.3, 5.7], [MAXH[0], 4.9, MAXH[2]], null, 40, 0.006);
  }, { labels: [{ text: '🥱 DID YOU YAWN?', x: 0.5, y: 0.14, t0: w('n15', 1), color: '#ffe11f' }] });
  // 27. "Nope. Not even a little... hhaaahh.": arms folded, so proud... then the biggest yawn yet
  const tYF = w('m2', 5) - 0.25;
  add(ls('m2') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    const k = yk(T, tYF, 1.5);
    const fold = { armL: [-1.25, 0, 0.95], armR: [-1.25, 0, -0.95], head: [-0.1, 0.15, 0.1] };
    maxSeat(S, yawner(k, fold, true), k > 0.05 ? yface(k) : talk(T, 'm2', 'proud', 'smug'));
    S.say(0, 'NOPE.', above(S, S.max, 2.0), clamp((T - w('m2', 0)) / 0.2), 1.3, 1 - smooth(tYF - 0.3, tYF, T));
    S.say(1, 'haah...', above(S, S.max, 2.1), clamp((T - tYF - 0.2) / 0.2), 1.3);
    cam(C, T, u, [MAXH[0] + 0.2, 5.6, 7.4], [MAXH[0] + 0.1, 5.55, 6.5], [MAXH[0], 5.0, MAXH[2]], null, 42, 0.008);
  });
  // 28. "Told you.": wide: the whole family yawning, Pepper too; the end card
  END = le('n16') + 0.25;
  add(ls('n16') - 0.1, HOME, (T, t, u, S, C, fx) => {
    home(S);
    const t0 = ls('n16') - 0.1;
    const km = Math.max(yk(T, t0 - 1.0, 1.6), yk(T, t0 + 1.6, 1.4)), kl = yk(T, t0 + 0.1, 1.4), kd = yk(T, t0 + 0.45, 1.5), kg = yk(T, t0 + 0.8, 1.3);
    maxSeat(S, yawner(km, { ...REST }, true), yface(km, 'smile'));
    lilySeat(S, yawner(kl, { ...REST }, true), yface(kl, 'smile'));
    dadSeat(S, yawner(kd, { ...DREST }, true), yface(kd, 'smile'));
    dogBed(S, dogYawn(kg), dface(kg, 'happy'), 0);
    fx.fade = 0.45 * smooth(END, END + 0.6, T);
    cam(C, T, u, [7.6, 3.0, 15.6], [7.6, 3.3, 16.6], [7.6, 3.4, 2.0], null, 46, 0.008);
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
  if (x.chip) pill(ctx, '🥱 ' + x.chip, W / 2, H * 0.06, 50, '#ffe11f', T);
  if (x.labels) for (const l of x.labels) {
    if (T < l.t0 || (l.until && T > l.until)) continue;
    pill(ctx, l.text, W * l.x, H * l.y, 58, l.color || '#ffffff', T - l.t0);
  }
  if (x.stamp && T >= x.stamp.t0) {
    const a = T - x.stamp.t0, hold = x.stamp.hold ?? 1.2, s = a < 0.1 ? 2.2 - 1.2 * (a / 0.1) : 1, op = 1 - clamp((a - hold) / 0.3);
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
    bigText(ctx, '🥱 EXPLAINED #9', W / 2, H * 0.33, 84, '#9fe8ff', W * 0.86);
    bigText(ctx, 'WHY DO WE', W / 2, H * 0.42, 96, '#ffffff', W * 0.88);
    bigText(ctx, 'YAWN?', W / 2, H * 0.5, 150, '#ffe11f', W * 0.88);
    pill(ctx, 'FOLLOW FOR #10 👆', W / 2, H * 0.61, 60, '#ffffff', 1);
    ctx.restore();
  }
}
