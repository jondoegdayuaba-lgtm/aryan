// Shot list for "Explained #10: Why does your stomach growl?". A quiet afternoon in the kitchen: Max's stomach growls so
// loud that Pepper barks at it ("That wasn't me!"). What is that noise? Borborygmi ("Borbo-what?"). Inside a giant
// see-through Max: the stomach and the gut are stretchy tubes of muscle; squeeze waves push food, juice and air along,
// like toothpaste in a tube (a giant tube squeezed onto a giant toothbrush); after you eat, the food muffles the sound;
// when it's empty, every couple of hours a big cleaning wave sweeps through, and with only air and juice inside the
// squeeze echoes like a drum. It isn't asking for food: it's doing the dishes (a sponge, soap bubbles). But an empty
// stomach does text your brain: TIME TO EAT. Next time it growls in a quiet room... "It's just doing the dishes!"
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeHome, TABLE, TTOP, SEATS, DADP, DOGP, BODY, ST, TP } from './sets.js';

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
  const DIO = { exposure: 1.0, bloom: [0.55, 0.5, 0.78], vignette: 0.42, sat: 1.15 };
  const B = (x, y, z) => [BODY[0] + x, y, BODY[1] + z];
  const SB = (x, y, z) => B(ST[0] + x, ST[1] + y, ST[2] + z);   // near the stomach
  const talk = (T, id, open = 'yell', shut = 'smile') => { const l = line(id); if (T < l.s || T > l.e) return shut; return l.words.some((q) => T >= q.s && T <= q.e + 0.04) && Math.sin(T * 26) > -0.3 ? open : shut; };
  const home = (S, where = null) => { S.reset(); S.show(where); };
  const dio = (S) => { home(S, 'body'); S.light('dio'); };

  // ----- the kitchen table -----
  const SITY = (sc) => 2.475 - 2 * sc + 0.1;
  const REST = { armL: [-1.2, 0, 0.12], armR: [-1.2, 0, -0.12] };
  const TUMMY = { armL: [-0.6, 0, 0.6], armR: [-0.6, 0, -0.6] };
  const maxSeat = (S, pose = {}, face = 'smile') => S.put(S.max, SEATS.max[0], SEATS.max[1], 0, { sit: true, ...REST, ...pose }, face, SITY(0.62) + 0.6);
  const lilySeat = (S, pose = {}, face = 'smile') => S.put(S.lily, SEATS.lily[0], SEATS.lily[1], 0, { sit: true, ...REST, ...pose }, face, SITY(0.74) + 0.6);
  const DREST = { armL: [-0.25, 0, 0.12], armR: [-0.25, 0, -0.12] };
  const dadAt = (S, pose = {}, face = 'smile') => S.put(S.dad, DADP[0], DADP[1], 0, { ...DREST, ...pose }, face);
  const dogBed = (S, pose = {}, face = 'happy', ry = 0) => S.pet(S.dog, DOGP[0], DOGP[1], ry, { lie: true, ...pose }, face, 0.22);
  const MAXH = [SEATS.max[0], 4.9, SEATS.max[1]], LILYH = [SEATS.lily[0], 4.65, SEATS.lily[1]];
  const BELLY = [SEATS.max[0], 3.75, SEATS.max[1] + 0.9];
  const above = (S, c, up = 1.6) => S.headPos(c, up);
  const homework = (S) => { S.bookG.visible = true; S.book(null); S.bookG.position.set(SEATS.max[0], TTOP + 0.15, SEATS.max[1] + 1.5); S.bookG.rotation.set(-Math.PI / 2, 0, 0); S.bookG.scale.setScalar(0.9); };
  // a growl from Max's tummy: rings and a bubble
  const growlAt = (S, T, t0, d = 1.0, size = 1.6, word = 'GRRRR!', bsize = 1.5) => {
    const k = smooth(t0 - 0.05, t0 + 0.15, T) * (1 - smooth(t0 + d - 0.2, t0 + d + 0.1, T));
    S.growl(k, T, [BELLY[0], BELLY[1], BELLY[2] + 0.3], size, 2.0);
    if (word) S.say2(0, word, new THREE.Vector3(BELLY[0] - 1.6, BELLY[1] + 0.4, BELLY[2] + 1.2), clamp((T - t0) / 0.2), bsize, 1 - smooth(t0 + d - 0.2, t0 + d + 0.1, T));
    return k;
  };
  const rumble = (T, k) => ({ lean: 0.03 * k * Math.sin(T * 40) });

  // 1. "Your stomach isn't growling because it's hungry.": quiet homework; Max's tummy growls; he looks down at it
  const tG1 = w('n01', 3) - 0.05;
  add(0, HOME, (T, t, u, S, C) => {
    home(S); homework(S);
    const k = growlAt(S, T, tG1, 1.3, 1.5, 'GRRRR!', 1.3);
    const look = smooth(tG1, tG1 + 0.3, T);
    maxSeat(S, { ...(look > 0.5 ? TUMMY : { armL: [-1.45, 0, 0.45], armR: [-1.45, 0, -0.45] }), ...rumble(T, k), head: [0.15 + 0.35 * look, 0, 0] }, look > 0.4 ? 'shock' : 'tired');
    cam(C, T, u, [MAXH[0] + 0.6, 5.2, 7.6], [MAXH[0] + 0.4, 5.0, 6.8], [MAXH[0], 4.3, MAXH[2]], null, 42, 0.01);
  }, { chip: 'EXPLAINED #10', labels: [{ text: '🤯 IT\'S NOT HUNGER?!', x: 0.5, y: 0.14, t0: w('n01', 4), color: '#ffe11f' }] });

  // 2. "Max's stomach growled so loud,": the whole family; the growl; Lily and Dad turn to look
  const tG2 = w('n02', 2) - 0.05;
  add(w('n02', 0) - 0.1, HOME, (T, t, u, S, C) => {
    home(S); homework(S);
    const k = growlAt(S, T, tG2, 1.5, 2.6, 'GRRRR!', 1.8);
    const turn = smooth(tG2 + 0.25, tG2 + 0.55, T);
    maxSeat(S, { ...TUMMY, ...rumble(T, k), head: [0.35, 0, 0] }, 'nervous');
    lilySeat(S, { head: [0.1 * turn, -0.75 * turn, 0], armR: [-1.6, 0, -0.3] }, turn > 0.5 ? 'shock' : 'smile');
    dadAt(S, { head: [0.15 * turn, -0.35 * turn, 0] }, turn > 0.5 ? 'shock' : 'smile');
    dogBed(S, { ears: turn }, turn > 0.5 ? 'shock' : 'sleep', -0.2);
    cam(C, T, u, [7.9, 7.2, 13.4], [7.8, 7.0, 12.6], [7.6, 4.4, -1.0], null, 44, 0.01);
  }, { labels: [{ text: '🔊 SO LOUD', x: 0.5, y: 0.14, t0: w('n02', 4), color: '#ffffff' }] });
  // 3. "...the dog barked at it.": Pepper jumps up on her bed and barks at Max's tummy
  const tB1 = w('n02', 7), tB2 = w('n02', 9) - 0.05;
  add(w('n02', 6) - 0.12, HOME, (T, t, u, S, C) => {
    home(S); homework(S);
    const bark = Math.max(smooth(tB1 - 0.04, tB1 + 0.04, T) * (1 - smooth(tB1 + 0.16, tB1 + 0.24, T)), smooth(tB2 - 0.04, tB2 + 0.04, T) * (1 - smooth(tB2 + 0.16, tB2 + 0.24, T)));
    S.pet(S.dog, DOGP[0] - 0.3, DOGP[1] - 1.0, Math.PI + 0.12, { sit: true, head: [-0.25 - 0.25 * bark, 0, 0], ears: 1 }, bark > 0.3 ? 'yawn' : 'determined', 0.22);
    S.say2(1, 'WOOF!', new THREE.Vector3(DOGP[0] - 0.2, 2.75, DOGP[1] - 1.8), clamp((T - tB1) / 0.18), 1.0);
    maxSeat(S, { ...TUMMY, head: [0.25, 0, 0] }, 'nervous');
    S.growl(0.6, T, [BELLY[0], BELLY[1], BELLY[2] + 0.3], 1.4, 2.0);
    cam(C, T, u, [DOGP[0] + 1.3, 2.7, DOGP[1] - 5.6], [DOGP[0] + 1.1, 2.6, DOGP[1] - 5.2], [DOGP[0] - 0.4, 1.7, DOGP[1] - 1.0], null, 46, 0.01);
  });
  // 4. "That wasn't me!": Max, hands up; then his tummy rumbles again
  const tG4 = le('m1') - 0.15;
  add(ls('m1') - 0.1, HOME, (T, t, u, S, C) => {
    home(S); homework(S);
    const k = growlAt(S, T, tG4, 1.2, 1.2, 'grrr...', 1.1);
    const up = easeOut(clamp((T - ls('m1') + 0.05) / 0.2));
    maxSeat(S, { armL: [lerp(-0.6, -2.4, up), 0, lerp(0.5, -0.75, up)], armR: [lerp(-0.6, -2.4, up), 0, lerp(-0.5, 0.75, up)], head: [0, 0.15 * Math.sin(T * 9), 0], ...rumble(T, k) }, k > 0.3 ? 'nervousGrin' : talk(T, 'm1', 'panic', 'nervous'));
    cam(C, T, u, [MAXH[0] + 0.3, 5.3, 7.0], [MAXH[0] + 0.2, 5.2, 6.4], [MAXH[0], 4.6, MAXH[2]], null, 40, 0.01);
  });
  // 5. "So what is that noise?": all three stare at Max's tummy; question marks pop
  add(ls('n03') - 0.1, HOME, (T, t, u, S, C) => {
    home(S); homework(S);
    maxSeat(S, { ...TUMMY, head: [0.45, 0, 0] }, 'worried');
    lilySeat(S, { head: [0.3, -0.6, -0.12] }, 'worried');
    dadAt(S, { head: [0.25, -0.3, 0.1], armR: [-2.6, 0, -0.5] }, 'serious');
    dogBed(S, { head: [0, 0, 0.35], ears: 1 }, 'round', -0.3);
    const q = (i, c, t0) => S.say2(i, '?', above(S, c, 1.9), clamp((T - t0) / 0.22), 1.3);
    q(0, S.lily, w('n03', 1)); q(1, S.dad, w('n03', 3)); q(2, S.max, w('n03', 4) - 0.05);
    cam(C, T, u, [7.4, 6.8, 12.2], [7.5, 6.6, 11.4], [7.6, 4.6, -1.0], null, 44, 0.01);
  }, { labels: [{ text: '🤔 WHAT IS THAT NOISE?', x: 0.5, y: 0.14, t0: w('n03', 1), color: '#ffe11f' }] });

  // ----- inside -----
  // a slow churn of the stomach, for when nothing else is happening
  const churn = (T, sp = 0.45) => ({ ys: 1.2 - 2.4 * ((T * sp) % 1), amp: 0.12 });
  // 6. "It has a name. Borborygmi.": fly in on the giant see-through Max; the stomach rumbles
  const tBor = w('n04', 4);
  add(ls('n04') - 0.1, DIO, (T, t, u, S, C) => {
    dio(S);
    const g = smooth(tBor - 0.2, tBor + 0.1, T);
    S.body.set(T, { ...churn(T), amp: 0.12 + 0.2 * g, face: g > 0.5 ? 'roar' : 'happy', air: 0.4, juice: 0.4, head: 'smile' });
    S.growl(g, T, SB(0.5, 0, 3.4), 7, 1.8);
    cam(C, T, u, B(20, 24, 92), B(7, 20, 50), B(0, 19, 0), B(1, 17.5, 0), 42, 0.02, easeOut);
  }, { labels: [{ text: '🔬 INSIDE MAX', x: 0.5, y: 0.14, t0: ls('n04'), until: tBor - 0.1, color: '#9fe8ff' }], stamp: { text: 'BORBORYGMI', sub: '(bor-bo-RIG-mee)', t0: tBor, hold: 1.6, y: 0.24, color: '#ffe11f' } });
  // 7. "Borbo-what?": Lily, baffled
  add(ls('l1') - 0.1, HOME, (T, t, u, S, C) => {
    home(S); homework(S);
    const sh = easeOut(clamp((T - ls('l1')) / 0.3));
    lilySeat(S, { head: [0.05, 0.1, 0.28 * Math.sin(clamp((T - ls('l1')) / 0.5) * 1.57)], armL: [lerp(-1.2, -0.9, sh), 0, lerp(0.12, -0.7, sh)], armR: [lerp(-1.2, -0.9, sh), 0, lerp(-0.12, 0.7, sh)] }, talk(T, 'l1', 'gasp', 'worried'));
    S.say2(0, '?', above(S, S.lily, 1.8), clamp((T - le('l1') + 0.6) / 0.22), 1.2);
    cam(C, T, u, [LILYH[0] - 0.4, 5.4, 8.6], [LILYH[0] - 0.5, 5.3, 7.8], [LILYH[0], 4.4, LILYH[2]], null, 40, 0.008);
  });
  // 8. "Your stomach and your gut are long, stretchy tubes of muscle.": the tags; the stretch
  const tSt = w('n05', 1), tGut = w('n05', 4), tStr = w('n05', 7), tMus = w('n05', 10);
  add(ls('n05') - 0.1, DIO, (T, t, u, S, C) => {
    dio(S);
    const sk = smooth(tStr - 0.1, tStr + 0.25, T) * (1 - smooth(tStr + 0.5, tStr + 0.9, T));
    const spring = sk * Math.cos((T - tStr) * 11);
    S.body.set(T, { ...churn(T), face: T > tMus ? 'proud' : 'happy', air: 0.4, juice: 0.4, stretch: spring, gut: [{ u: (T * 0.18) % 1, amp: 0.6 }],
      tags: { st: smooth(tSt - 0.05, tSt + 0.25, T), gut: smooth(tGut - 0.05, tGut + 0.25, T) } });
    cam(C, T, u, B(1.6, 16.0, 32), B(1.4, 15.8, 29), B(0.8, 15.8, 0), null, 42, 0.012);
  }, { labels: [{ text: '💪 TUBES OF MUSCLE', x: 0.5, y: 0.14, t0: tMus - 0.3, color: '#ffe11f' }] });
  // 9. "All day, they squeeze food, juice and air along,": closer on the gut; three lumps ride the waves
  const tFood = w('n06', 4), tJuice = w('n06', 5), tAir = w('n06', 7);
  add(ls('n06') - 0.1, DIO, (T, t, u, S, C) => {
    dio(S);
    const v = 0.085, at = (t0, u0) => (T < t0 - 0.3 ? -1 : u0 + (T - t0) * v);
    S.body.set(T, { ys: 1.2 - 2.4 * clamp((T - ls('n06')) / 0.9), amp: 0.3, face: 'scrub', air: 0.4, juice: 0.4,
      gut: [{ u: at(tFood, 0.14), kind: 'food' }, { u: at(tJuice, 0.12), kind: 'juice' }, { u: at(tAir, 0.1), kind: 'air' }] });
    cam(C, T, u, B(-0.8, 13.6, 25), B(-0.3, 13.4, 23.5), B(0.0, 12.8, 0), null, 42, 0.012);
  }, { labels: [{ text: '🍞 FOOD', x: 0.5, y: 0.14, t0: tFood, until: tJuice - 0.05, color: '#ffd08a' }, { text: '💧 JUICE', x: 0.5, y: 0.14, t0: tJuice, until: tAir - 0.05, color: '#a8f07a' },
    { text: '💨 AIR', x: 0.5, y: 0.14, t0: tAir, color: '#bfe6ff' }] });
  // 10. "...like toothpaste in a tube.": the giant tube flattens from the top; the paste comes out onto the brush
  const tTP = w('n06', 9);
  add(tTP - 0.1, DIO, (T, t, u, S, C) => {
    dio(S);
    S.body.set(T, { ...churn(T), paste: clamp((T - tTP + 0.05) / 1.35) });
    cam(C, T, u, B(TP[0] + 4, 16.0, TP[2] + 34), B(TP[0] + 3, 15.6, TP[2] + 32), B(TP[0] + 0.6, 15.2, TP[2]), null, 42, 0.012);
  }, { labels: [{ text: '🪥 LIKE TOOTHPASTE', x: 0.5, y: 0.14, t0: tTP, color: '#9fe8ff' }] });

  // 11. "After you eat,": Max takes a big bite of a sandwich
  const tBite = w('n07', 2) - 0.1;
  add(ls('n07') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    const lift = smooth(ls('n07') - 0.1, tBite, T) * (1 - 0.85 * smooth(tBite + 0.12, tBite + 0.4, T)), bite = T > tBite + 0.1;
    maxSeat(S, { armR: [lerp(-1.3, -1.5, lift), 0, lerp(-0.1, -0.4, lift)], armL: [lerp(-1.3, -1.5, lift), 0, lerp(0.1, 0.4, lift)], head: [bite ? 0.22 : 0.05, 0, 0] }, bite ? 'chew' : 'hugeGrin');
    const h = S.hand(S.max, true), h2 = S.hand(S.max, false);
    S.sand.visible = true; S.sand.position.set((h.x + h2.x) / 2, (h.y + h2.y) / 2 + 0.1 - 0.45 * (1 - lift), (h.z + h2.z) / 2 + 0.1); S.sand.rotation.set(0.15, 0, 0); S.sand.scale.set(bite ? 0.42 : 0.55, 0.55, 0.55);
    cam(C, T, u, [MAXH[0] + 0.9, 5.9, 7.2], [MAXH[0] + 0.8, 5.8, 6.6], [MAXH[0], 4.4, MAXH[2]], null, 40, 0.008);
  }, { labels: [{ text: '🥪 AFTER YOU EAT', x: 0.5, y: 0.14, t0: w('n07', 0), color: '#ffffff' }] });
  // 12. "...the food muffles the sound.": the stomach full of food; the squeeze only makes a tiny muffled grr
  const tMuf = w('n07', 5);
  add(w('n07', 3) - 0.1, DIO, (T, t, u, S, C) => {
    dio(S);
    const t0 = w('n07', 3) - 0.1;
    S.body.set(T, { ys: 1.2 - 2.4 * clamp((T - t0 - 0.3) / 1.4), amp: 0.22, face: 'happy', food: 1, drop: clamp((T - t0) / 0.8), juice: 0.5, air: 0.1, jiggle: 0.3 });
    const g = smooth(tMuf - 0.1, tMuf + 0.1, T);
    S.growl(0.35 * g, T, SB(0.5, 0, 3.0), 3.2, 1.4, 0xc8c8d8);
    S.say2(0, 'mmf...', new THREE.Vector3(...SB(1.3, 1.8, 5)), clamp((T - tMuf) / 0.2), 1.7);
    cam(C, T, u, SB(0.8, 0.6, 15.5), SB(0.6, 0.4, 14), SB(0.2, -0.2, 0), null, 42, 0.01);
  }, { labels: [{ text: '🍽️ FULL = QUIET', x: 0.5, y: 0.14, t0: tMuf, color: '#ffffff' }] });

  // 13. "But when your stomach is empty, every couple of hours,": empty and sleepy; the clock
  const tEmp = w('n08', 5), tClk = w('n08', 6);
  add(ls('n08') - 0.1, DIO, (T, t, u, S, C) => {
    dio(S);
    S.body.set(T, { ys: 0, amp: 0, breathe: 0.02 * Math.sin(T * 2), face: T > tEmp ? 'sleepy' : 'happy', food: 0, juice: 0.25, air: 0.5 });
    cam(C, T, u, SB(0.4, 0.8, 17), SB(0.3, 0.6, 15.5), SB(0.2, 0.2, 0), null, 42, 0.01);
  }, { labels: [{ text: '🫙 EMPTY', x: 0.5, y: 0.14, t0: tEmp, until: tClk - 0.05, color: '#ffffff' }, { text: '⏰ EVERY COUPLE OF HOURS', x: 0.5, y: 0.14, t0: tClk, color: '#ffe11f' }] });
  // 14. "...a big cleaning wave sweeps through.": the glowing wave squeezes down the stomach and on through the gut
  const tWave = w('n08', 12);
  add(w('n08', 10) - 0.1, DIO, (T, t, u, S, C) => {
    dio(S);
    const p = clamp((T - tWave + 0.2) / 1.6);
    const ys = 1.15 - 2.4 * clamp(p / 0.45), gu = (p - 0.45) / 0.55;
    S.body.set(T, { ys, amp: p < 0.47 ? 0.42 : 0, hoop: p < 0.47 ? smooth(0, 0.08, p) : 0, face: p > 0.05 ? 'scrub' : 'sleepy', food: 0, juice: 0.25, air: 0.5,
      gut: gu > 0 ? [{ u: gu * 0.5, kind: 'glow', amp: 1.1 }] : [] });
    cam(C, T, u, B(2.2, 17.4, 29), B(1.8, 16.6, 27), B(1.0, 17.4, 0), B(0.4, 14.6, 0), 42, 0.012);
  }, { labels: [{ text: '🧹 CLEANING WAVE', x: 0.5, y: 0.14, t0: tWave, color: '#9fe8ff' }] });
  // 15. "With nothing inside but air and juice, the squeeze echoes. Like a drum.": the big squeeze; the GRRRWWL; BOOM
  const tSq = w('n09', 8), tDrum = w('n09', 10);
  add(ls('n09') - 0.1, DIO, (T, t, u, S, C, fx) => {
    dio(S);
    const sq = smooth(tSq - 0.15, tSq + 0.15, T) * (1 - smooth(tSq + 0.9, tSq + 1.2, T));
    const boom = smooth(tDrum + 0.1, tDrum + 0.25, T);
    S.body.set(T, { ys: lerp(0.9, -0.6, clamp((T - tSq + 0.15) / 1.0)), amp: 0.08 + 0.4 * sq, face: sq > 0.3 || boom > 0.3 ? 'roar' : 'happy', food: 0, juice: 0.3, air: 1, breathe: 0.04 * boom * Math.sin(T * 30) });
    S.growl(Math.max(sq, boom), T, SB(0.5, 0, 3.2), 6 + 4 * boom, 2.2);
    S.say2(0, 'GRRRWWL!', new THREE.Vector3(...SB(0.5, 2.3, 5)), clamp((T - tSq) / 0.2), 2.0, 1 - boom);
    S.say2(1, 'BOOM!', new THREE.Vector3(...SB(0.4, -2.6, 5)), clamp((T - tDrum - 0.15) / 0.2), 2.4);
    const sh = 0.012 + 0.12 * Math.max(sq, boom);
    cam(C, T, u, SB(0.6, 0.6, 18), SB(0.4, 0.4, 15), SB(0.2, 0.0, 0), null, 44, sh);
  }, { labels: [{ text: '💨 AIR + 💧 JUICE', x: 0.5, y: 0.14, t0: w('n09', 4), until: tSq - 0.05, color: '#bfe6ff' }, { text: '🔊 IT ECHOES', x: 0.5, y: 0.14, t0: tSq + 0.3, until: tDrum - 0.05, color: '#ffe11f' },
    { text: '🥁 LIKE A DRUM', x: 0.5, y: 0.14, t0: tDrum, color: '#ffe11f' }] });
  // 16. "So your stomach isn't asking for food.": it shakes its head
  const tNo = w('n10', 3);
  add(ls('n10') - 0.1, DIO, (T, t, u, S, C) => {
    dio(S);
    const sh = smooth(tNo - 0.1, tNo + 0.1, T) * (1 - smooth(w('n10', 6) + 0.2, w('n10', 6) + 0.4, T));
    S.body.set(T, { ...churn(T), face: sh > 0.2 ? 'no' : 'happy', shake: sh, food: 0, juice: 0.3, air: 0.6 });
    cam(C, T, u, SB(0.4, 0.6, 16), SB(0.3, 0.5, 14.5), SB(0.2, 0.1, 0), null, 42, 0.01);
  }, { labels: [{ text: '🙅 NOT ASKING FOR FOOD', x: 0.5, y: 0.14, t0: w('n10', 4), color: '#ffffff' }] });
  // 17. "It's doing the dishes.": a sponge, soap bubbles, a sparkle
  const tDish = w('n10', 7), tSpark = w('n10', 10);
  add(tDish - 0.15, DIO, (T, t, u, S, C) => {
    dio(S);
    const a = T - tSpark;
    S.body.set(T, { ...churn(T, 0.6), face: 'scrub', scrub: clamp((T - tDish + 0.15) / 0.5), food: 0, juice: 0.2, air: 0.3,
      shine: a > 0 ? { size: 5 * easeOut(clamp(a / 0.25)), op: 0.9 * (1 - clamp((a - 0.25) / 0.4)) } : null });
    cam(C, T, u, SB(0.8, 0.0, 12.5), SB(0.6, 0.0, 11.5), SB(0.3, -0.6, 0), null, 42, 0.01);
  }, { labels: [{ text: '🧽 IT\'S DOING THE DISHES', x: 0.5, y: 0.14, t0: tDish, color: '#ffe11f' }] });
  // 18. "But an empty stomach does text your brain: time to eat.": the nerve lights up; the message rides up; DING
  const tTxt = w('n11', 5), tArr = w('n11', 8) - 0.1;
  add(ls('n11') - 0.1, DIO, (T, t, u, S, C) => {
    dio(S);
    const ride = smooth(tTxt - 0.1, tArr, T), arr = smooth(tArr - 0.05, tArr + 0.1, T);
    S.body.set(T, { ...churn(T), face: T < tTxt ? 'sleepy' : 'happy', food: 0, juice: 0.25, air: 0.5, nerve: smooth(tTxt - 0.2, tTxt + 0.1, T),
      text: T > tTxt - 0.1 ? ride : null, textPop: clamp((T - tTxt + 0.1) / 0.25), brain: arr > 0.5 ? (T > tArr + 0.5 ? 'hungry' : 'ding') : 'happy', brainPop: arr * (1 - smooth(tArr + 0.2, tArr + 0.5, T)),
      head: 'smile' });
    if (arr > 0) S.say2(0, 'DING!', new THREE.Vector3(...B(-3.6, 30.4, 6)), clamp((T - tArr) / 0.2), 2.0);
    cam(C, T, u, B(1.8, 22.0, 33), B(1.4, 25.0, 34), B(1.0, 20.5, 0), B(0.6, 25.6, 0), 44, 0.012);
  }, { labels: [{ text: '📱 STOMACH ➜ BRAIN', x: 0.5, y: 0.14, t0: tTxt, color: '#a8f07a' }] });

  // ----- back in the kitchen -----
  // 19. "So next time it growls in a quiet room...": everyone quiet; the growl; every head turns
  const tG19 = w('n12', 4) - 0.05;
  add(ls('n12') - 0.1, HOME, (T, t, u, S, C) => {
    home(S); homework(S);
    const k = growlAt(S, T, tG19, 1.4, 2.6, 'GRRRR!', 1.8);
    const turn = smooth(tG19 + 0.2, tG19 + 0.5, T);
    maxSeat(S, { ...(k > 0.1 ? TUMMY : { armL: [-1.45, 0, 0.45], armR: [-1.45, 0, -0.45] }), ...rumble(T, k), head: [0.2, 0, 0] }, k > 0.1 ? 'nervousGrin' : 'tired');
    lilySeat(S, { head: [0.1 * turn + 0.25 * (1 - turn), -0.75 * turn, 0], armR: [-1.4, 0, -0.2] }, turn > 0.5 ? 'stare' : 'neutral');
    dadAt(S, { head: [0.15 * turn, -0.35 * turn, 0] }, turn > 0.5 ? 'stare' : 'neutral');
    dogBed(S, { ears: turn }, turn > 0.5 ? 'round' : 'sleep', -0.2);
    cam(C, T, u, [7.6, 6.4, 11.0], [7.4, 6.2, 10.0], [7.0, 4.4, -0.6], null, 44, 0.008);
  }, { labels: [{ text: '🤫 QUIET ROOM...', x: 0.5, y: 0.14, t0: w('n12', 7), color: '#ffffff' }] });
  // 20. "It's just doing the dishes!": Max, finger up, so proud; Lily cracks up; Dad laughs; the end card
  END = le('m2') + 0.25;
  add(ls('m2') - 0.1, HOME, (T, t, u, S, C, fx) => {
    home(S); homework(S);
    const up = easeOut(clamp((T - ls('m2')) / 0.25)), lt = T > w('m2', 4);
    maxSeat(S, { armR: [lerp(-1.2, -2.95, up), 0, lerp(-0.12, -0.1, up)], armL: [-1.2, 0, 0.12], head: [-0.05, 0.12 * Math.sin(T * 2), 0.08] }, talk(T, 'm2', 'grin', 'proud'));
    lilySeat(S, { head: [-0.12, -0.4, 0.05 * Math.sin(T * 18)], armR: [-1.6, 0, -0.2] }, lt ? 'laugh' : 'smile');
    dadAt(S, { head: [-0.1, -0.3, 0] }, lt ? 'laugh' : 'smile');
    dogBed(S, { ears: 0.6 }, 'happy', -0.2);
    if (T > END - 0.3) S.growl(0.6 * (1 - smooth(END + 0.6, END + 1.2, T)), T, [BELLY[0], BELLY[1], BELLY[2] + 0.3], 1.6, 2.0);
    fx.fade = 0.45 * smooth(END, END + 0.6, T);
    cam(C, T, u, [MAXH[0] + 0.9, 5.4, 8.4], [MAXH[0] + 1.3, 5.6, 10.4], [MAXH[0] + 0.6, 4.8, MAXH[2]], [7.2, 4.6, 0.6], 42, 0.008);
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
  if (x.chip) pill(ctx, '🍔 ' + x.chip, W / 2, H * 0.06, 50, '#ffe11f', T);
  if (x.labels) for (const l of x.labels) {
    if (T < l.t0 || (l.until && T > l.until)) continue;
    pill(ctx, l.text, W * l.x, H * l.y, 58, l.color || '#ffffff', T - l.t0);
  }
  if (x.stamp && T >= x.stamp.t0) {
    const a = T - x.stamp.t0, hold = x.stamp.hold ?? 1.2, s = a < 0.1 ? 2.2 - 1.2 * (a / 0.1) : 1, op = 1 - clamp((a - hold) / 0.3);
    if (op > 0) {
      ctx.save(); ctx.globalAlpha = op; ctx.translate(W / 2, H * x.stamp.y); ctx.rotate(-0.06); ctx.scale(s, s);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      bigText(ctx, x.stamp.text, 0, 0, 140, x.stamp.color, W * 0.9);
      if (x.stamp.sub) bigText(ctx, x.stamp.sub, 0, 120, 64, '#ffffff', W * 0.8);
      ctx.restore();
    }
  }
  if (x.card) {
    const a = clamp((T - END) / 0.35);
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    bigText(ctx, '🍔 EXPLAINED #10', W / 2, H * 0.33, 84, '#9fe8ff', W * 0.86);
    bigText(ctx, 'WHY DOES YOUR', W / 2, H * 0.42, 92, '#ffffff', W * 0.88);
    bigText(ctx, 'STOMACH GROWL?', W / 2, H * 0.5, 120, '#ffe11f', W * 0.9);
    pill(ctx, 'FOLLOW FOR #11 👆', W / 2, H * 0.61, 60, '#ffffff', 1);
    ctx.restore();
  }
}
