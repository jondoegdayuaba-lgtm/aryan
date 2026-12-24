// Shot list for "Explained #17: Why do you see stars when you stand up too fast?".
// The hook: Max on his feet in the kitchen, wobbling, the picture full of twinkling stars: "Stand up too fast and you see
// stars... That's your blood, falling DOWN" (the giant head: the blood drains down the neck). The story: Max has been
// gaming for three hours; Lily: "Max! PIZZA'S here!"; Max: "PIZZA!", he leaps up. "Big mistake." The picture goes grey and
// sparkly (his point of view); "Whoa... why is everything... sparkly?" The science: in the giant head the blood flows up
// the neck; gravity pulls it down; about half a litre drops into the legs: the ketchup bottle is stood up and the ketchup
// slides to the bottom (its little face goes dizzy); less blood for the brain, and the eyes glitch first (stars round the
// giant head's eyes); the pressure sensors on the neck flash and YELL at the heart; the heart beats faster, the vessels
// squeeze, the blood rushes back up: stars gone. "So next time, stand up slowly." Max stands up... very... slowly. By the
// time he gets there, Pepper has eaten the pizza.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeHome, TABLE, TTOP, SEATS, DOGP, HEAD, BOT, GS } from './sets.js';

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
  const DIO = { exposure: 1.0, bloom: [0.45, 0.5, 0.82], vignette: 0.42, sat: 1.12 };
  const H = (x, y, z) => [HEAD[0] + x, y, HEAD[1] + z];
  const talk = (T, id, open = 'yell', shut = 'smile') => { const l = line(id); if (T < l.s || T > l.e) return shut; return l.words.some((q) => T >= q.s && T <= q.e + 0.04) && Math.sin(T * 26) > -0.3 ? open : shut; };
  const home = (S, where = null) => { S.reset(); S.cat.root.scale.setScalar(0.5); S.show(where); };
  const head = (S) => { home(S, 'head'); S.light('dio'); };
  const SITY = (sc) => 2.475 - 2 * sc + 0.1;
  const GAMEP = { armL: [-1.25, 0, 0.32], armR: [-1.25, 0, -0.32], head: [0.28, 0, 0] };
  const SEATY = SITY(0.62) + 0.6 - (3.075 - 1.6);
  const maxSeat = (S, pose = {}, face = 'stare') => S.put(S.max, GS[0], GS[1], 0.15, { sit: true, ...GAMEP, ...pose }, face, SEATY);
  const put = (S, c, at, ry, pose, face, dy = 0) => S.put(c, at[0], at[1], ry, pose, face, dy);
  const MXS = [3.0, 9.3];                         // where Max lands, beside his chair
  const LP = [11.2, 10.4];                         // Lily with the pizza
  const DIZZYP = (T, k = 1) => ({ armL: [-0.2, 0, -1.0 - 0.25 * Math.sin(T * 3.1)], armR: [-0.2, 0, 1.0 + 0.25 * Math.sin(T * 2.7 + 1)], head: [0, 0.15 * Math.sin(T * 2.3) * k, 0.18 * Math.sin(T * 2.9) * k], lean: 0.05 * Math.sin(T * 2.1) * k });
  const dogBed = (S, pose = {}, face = 'happy', ry = 0) => S.pet(S.dog, DOGP[0], DOGP[1], ry, { lie: true, ...pose }, face, 0.22);
  const lilyPizza = (S, T, face = 'smile', pose = {}) => {
    S.put(S.lily, LP[0], LP[1], -1.25, { armL: [-1.4, 0, 0.25], armR: [-1.4, 0, -0.25], ...pose }, face);
    const a = S.hand(S.lily, true), b = S.hand(S.lily, false); const p = a.add(b).multiplyScalar(0.5); p.y -= 0.25;
    S.pizza(true, p, { ry: -1.25, scale: 0.62 });
  };
  const closeOn = (S, C, T, u, c, d = 6.6, dx = 0.3, shake = 0.006, up = 0) => { const h = S.headPos(c, 0); cam(C, T, u, [h.x + dx, h.y + 0.3 + up, h.z + d], [h.x + dx * 0.8, h.y + 0.25 + up, h.z + d - 0.6], [h.x, h.y - 0.5, h.z], null, 42, shake); };
  const GREY = (k) => ({ exposure: lerp(1.02, 0.82, k), bloom: [0.3 + 0.25 * k, 0.5, 0.86], vignette: lerp(0.3, 0.95, k), sat: lerp(1.12, 0.25, k) });

  // ===== 1. THE HOOK: Max on his feet, wobbling, seeing stars =====
  add(0, GREY(0.55), (T, t, u, S, C) => {
    home(S); dogBed(S, { ears: 0.6 }, 'happy', -0.3);
    put(S, S.max, MXS, 0.25, DIZZYP(T), 'dizzy');
    S.stars(S.max, T, 1);
    const h = S.headPos(S.max, 0);
    const sw = 0.35 * Math.sin(T * 1.3);
    cam(C, T, u, [h.x + 1.0 + sw, h.y + 0.4, h.z + 7.6], [h.x + 0.6 + sw, h.y + 0.3, h.z + 6.2], [h.x, h.y - 0.6, h.z], null, 42, 0.012);
    C.up.set(0.08 * Math.sin(T * 1.7), 1, 0); C.lookAt(h.x, h.y - 0.6, h.z); C.updateMatrixWorld(true);
  }, { chip: 'EXPLAINED #17', sparkle: { k: () => 1 }, labels: [{ text: '⭐ SEEING STARS?!', x: 0.5, y: 0.14, t0: w('n01', 7), color: '#ffe11f' }] });
  // "That's your blood... falling DOWN.": the giant head, the blood drains down the neck
  const tDown = w('n01', 15);
  add(w('n01', 11) - 0.12, DIO, (T, t, u, S, C) => {
    head(S); S.brain(T, { face: T > tDown ? 'confused' : 'calm' });
    const f = T < tDown - 0.1 ? 0.25 : -0.9;
    S.blood(T, { flow: f, amount: T < tDown ? 1 : lerp(1, 0.35, smooth(tDown, tDown + 0.6, T)) });
    S.btag(0, '🩸 YOUR BLOOD', [2.6, 8.6, 5.5], clamp((T - w('n01', 13)) / 0.2), '#ff6a7a', 6.0);
    cam(C, T, u, H(6, 16, 40), H(4, 14, 34), H(-1, 14, 0), H(-1, 12, 0), 42, 0.01);
  }, { chip: 'EXPLAINED #17', labels: [{ text: '⬇️ FALLING DOWN', x: 0.5, y: 0.14, t0: tDown, color: '#ff6a7a' }] });

  // ===== THE STORY =====
  // 2. "Max had been gaming for three hours."
  add(ls('n02') - 0.15, HOME, (T, t, u, S, C) => {
    home(S); dogBed(S, { ears: 0.5 }, 'sleep', -0.3);
    maxSeat(S, { armL: [-1.25 + 0.06 * Math.sin(T * 17), 0, 0.32], armR: [-1.25 + 0.06 * Math.sin(T * 19 + 1), 0, -0.32] }, 'stare');
    S.game(S.max, true);
    const h = S.headPos(S.max, 0);
    cam(C, T, u, [h.x + 1.6, h.y + 1.4, h.z + 9.5], [h.x + 0.9, h.y + 0.7, h.z + 6.4], [h.x, h.y - 1.0, h.z + 0.4], [h.x, h.y - 0.9, h.z + 0.4], 42, 0.006);
  }, { labels: [{ text: '🎮 3 HOURS', x: 0.5, y: 0.17, t0: w('n02', 5), color: '#7af0ff' }] });
  // 3. Lily: "Max! PIZZA'S here!"
  add(ls('l1') - 0.1, HOME, (T, t, u, S, C) => {
    home(S); dogBed(S, { ears: 1, head: [-0.2, 0, 0] }, T > w('l1', 1) ? 'happy' : 'sleep', -0.6);
    maxSeat(S, {}, 'stare'); S.game(S.max, true);
    lilyPizza(S, T, talk(T, 'l1', 'yell', 'grin'));
    const h = S.headPos(S.lily, 0);
    cam(C, T, u, [h.x - 3.6, h.y + 0.4, h.z + 6.6], [h.x - 3.1, h.y + 0.3, h.z + 5.6], [h.x - 0.2, h.y - 1.1, h.z], null, 42, 0.008);
  });
  // 4. "PIZZA!": Max leaps up (the console flies); "Big mistake." the picture starts to grey
  const tJ = w('m1', 0) + 0.05, tLand = tJ + 0.62;
  const leap = (S, T) => {
    const k = clamp((T - tJ) / (tLand - tJ));
    if (T < tJ) { maxSeat(S, {}, 'shock'); S.game(S.max, true); return; }
    const p = lerpV([GS[0], SEATY, GS[1]], [MXS[0], 0, MXS[1]], easeOut(k));
    const y = p[1] + 2.0 * Math.sin(k * PI);
    put(S, S.max, [p[0], p[2]], 0.15 * k, k < 1 ? { armL: [0, 0, -2.6], armR: [0, 0, 2.6], legL: [-0.4, 0, 0], legR: [0.3, 0, 0] } : { armL: [0, 0, -2.4], armR: [0, 0, 2.4] }, 'hugeGrin', y);
    // the console flies up and lands on the chair
    const g = clamp((T - tJ) / 0.9); const gp = new THREE.Vector3(lerp(GS[0], GS[0] + 0.3, g), 2.4 + 3.2 * Math.sin(g * PI) - 0.7 * g, lerp(GS[1] + 0.6, GS[1], g));
    S.game(null, true, gp, g * 7);
  };
  add(ls('m1') - 0.05, HOME, (T, t, u, S, C) => {
    home(S); dogBed(S, { ears: 1 }, 'happy', -0.6);
    leap(S, T);
    lilyPizza(S, T, 'grin');
    cam(C, T, u, [4.6, 4.2, 20.5], [4.2, 4.0, 19.2], [3.6, 2.9, 8.6], [3.3, 2.7, 8.8], 42, T > tLand && T < tLand + 0.3 ? 0.05 : 0.008);
  }, { stamp: { t0: w('m1', 0), text: 'PIZZA!! 🍕', color: '#ffe11f', y: 0.56, hold: 0.8 } });
  const greyK = (T) => smooth(ls('n03'), ls('m2') + 0.3, T);
  add(ls('n03') - 0.1, HOME, (T, t, u, S, C, fx) => {
    home(S); dogBed(S, { ears: 1 }, 'happy', -0.6);
    const k = greyK(T); Object.assign(fx, GREY(k));
    put(S, S.max, MXS, 0.15, k < 0.4 ? { armL: [0, 0, -2.4], armR: [0, 0, 2.4] } : DIZZYP(T, k), k < 0.4 ? 'hugeGrin' : 'dizzy');
    S.game(null, true, new THREE.Vector3(GS[0] + 0.3, 1.72, GS[1]), 7);
    closeOn(S, C, T, u, S.max, 7.2, 0.4, 0.008);
  }, { sparkle: { k: (T) => greyK(T) } });

  // 5. Max's point of view: Lily and the pizza through a grey, sparkly tunnel
  const tSp = w('m2', 4);
  add(ls('m2') + 0.25, GREY(1), (T, t, u, S, C) => {
    home(S); dogBed(S, { ears: 1 }, 'happy', -0.6);
    lilyPizza(S, T, 'neutral');
    S.max.root.visible = false;
    const sw = Math.sin(T * 1.4), sw2 = Math.sin(T * 1.1 + 1);
    cam(C, T, u, [MXS[0] + 0.3 * sw, 3.9 + 0.15 * sw2, MXS[1] - 0.3], null, [LP[0] - 0.5 + 1.2 * sw2, 3.2 + 0.5 * sw, LP[1] - 0.2], null, 42, 0.02);
    C.up.set(0.12 * Math.sin(T * 1.2), 1, 0); C.lookAt(LP[0] - 0.5 + 1.2 * sw2, 3.2 + 0.5 * sw, LP[1] - 0.2); C.updateMatrixWorld(true);
  }, { sparkle: { k: () => 1, big: 1 }, labels: [{ text: '👀 MAX\'S EYES', x: 0.5, y: 0.14, t0: ls('m2') + 0.3, color: '#ffffff' }] });
  add(tSp - 0.55, GREY(0.85), (T, t, u, S, C) => {
    home(S); dogBed(S, { ears: 1 }, 'happy', -0.6);
    put(S, S.max, MXS, 0.15, { ...DIZZYP(T), armR: [-1.0, 0, 0.4], armL: [-0.2, 0, -1.2] }, talk(T, 'm2', 'dizzy', 'dizzy'));
    S.stars(S.max, T, smooth(tSp - 0.5, tSp, T));
    closeOn(S, C, T, u, S.max, 6.2, -0.4, 0.01);
  }, { sparkle: { k: () => 0.9 } });

  // ===== THE SCIENCE =====
  // 6. "Here's why. Your blood is heavy... and gravity pulls it DOWN."
  const tGrav = w('n04', 7), tDn = w('n04', 10);
  add(ls('n04') - 0.1, DIO, (T, t, u, S, C) => {
    head(S); S.brain(T, { face: T > tDn ? 'confused' : 'calm' });
    const f = T < tGrav ? 0.28 : T < tDn ? lerp(0.28, -0.4, smooth(tGrav, tDn, T)) : -0.75;
    S.blood(T, { flow: f, amount: T < tDn ? 1 : lerp(1, 0.4, smooth(tDn, tDn + 0.8, T)) });
    S.btag(0, '🩸 BLOOD: HEAVY', [2.4, 7.4, 5.5], clamp((T - w('n04', 5)) / 0.2), '#ff6a7a', 6.0);
    cam(C, T, u, H(-4, 18, 40), H(-3, 15, 35), H(-1, 15, 0), H(-1, 13, 0), 42, 0.01);
  }, { chip: 'EXPLAINED #17', labels: [{ text: '⬇️ GRAVITY', x: 0.5, y: 0.14, t0: tGrav, color: '#ffe11f' }] });
  // 7. "Stand up fast, and about half a litre drops into your legs.": the blood drains out the bottom of the neck
  add(ls('n05') - 0.05, DIO, (T, t, u, S, C) => {
    head(S); S.brain(T, { face: 'confused' });
    S.blood(T, { flow: -1.0, amount: lerp(0.4, 0.25, smooth(ls('n05'), w('n05', 11), T)) });
    cam(C, T, u, H(3, 11, 30), H(2, 9, 26), H(-1, 10, 0), H(-1, 8, 0), 42, 0.01);
  }, { labels: [{ text: '🩸 ~½ LITRE', x: 0.5, y: 0.14, t0: w('n05', 5), color: '#ff6a7a' }, { text: '⬇️ INTO YOUR LEGS 🦵', x: 0.5, y: 0.2, t0: w('n05', 11), color: '#7ad8ff' }] });
  // 8. "Like ketchup in a bottle.": the bottle is stood up; the ketchup slides to the bottom; its little face goes dizzy
  const tUp = w('n05', 13) - 0.05;
  const botUp = (T) => easeOut(smooth(tUp, tUp + 0.45, T)), botSet = (T) => ease(smooth(tUp + 0.25, tUp + 1.5, T));
  add(w('n05', 11) + 0.15, HOME, (T, t, u, S, C) => {
    home(S);
    maxSeat(S, { armL: [0, 0, -0.2], armR: [0, 0, 0.2] }, 'smile'); S.max.root.visible = false;
    const st = botSet(T);
    S.ketchup(true, { up: botUp(T), set: st, tags: clamp((T - tUp - 0.6) / 0.3), faceK: st > 0.6 ? 'dizzy' : 'happy' });
    cam(C, T, u, [BOT[0] + 0.8, TTOP + 3.0, BOT[1] + 10.5], [BOT[0] + 0.6, TTOP + 2.6, BOT[1] + 9.4], [BOT[0], TTOP + 1.4, BOT[1]], [BOT[0], TTOP + 1.5, BOT[1]], 42, 0.006);
  }, { labels: [{ text: '🥫 KETCHUP TEST', x: 0.5, y: 0.14, t0: w('n05', 13), color: '#ff6a5a' }] });
  // 9. "So for a second... your brain gets less blood. And the first thing to glitch... is your EYES."
  const tEyes = w('n06', 17) - 0.05;
  add(ls('n06') - 0.05, DIO, (T, t, u, S, C) => {
    head(S); S.brain(T, { face: T > w('n06', 7) ? 'confused' : 'calm', shake: T > tEyes ? 0.12 : 0 });
    S.blood(T, { flow: -0.15, amount: 0.25 });
    S.eyeStars(T, smooth(tEyes - 0.2, tEyes + 0.3, T));
    S.btag(1, '🧠 LOW ON BLOOD', [0, 30.0, 2], clamp((T - w('n06', 7)) / 0.2), '#ff8ad8', 7.0);
    const z = smooth(w('n06', 9), tEyes, T);
    cam(C, T, u, lerpV(H(6, 22, 34), H(1.5, 19.5, 21), easeOut(z)), null, lerpV(H(0, 19, 0), H(0, 19.2, 6), z), null, 42, 0.01);
  }, { labels: [{ text: '👀 EYES GLITCH FIRST', x: 0.5, y: 0.14, t0: tEyes, color: '#ffe11f' }], sparkle: { k: (T) => 0.8 * smooth(tEyes - 0.2, tEyes + 0.3, T) } });
  // 10. "But your neck has tiny pressure sensors. They spot the drop... and YELL at your heart."
  const tSen = w('n07', 5) - 0.05, tYell = w('n07', 12) - 0.05;
  add(ls('n07') - 0.05, DIO, (T, t, u, S, C) => {
    head(S); S.brain(T, { face: 'confused' });
    const al = T > w('n07', 8) ? 1 : 0;
    S.blood(T, { flow: -0.15, amount: 0.25, alert: al, beat: T > tYell ? 0.5 : 0, rate: 1.4 });
    S.eyeStars(T, 0.6);
    S.btag(0, '📡 PRESSURE SENSORS', [0, 15.2, 4.5], T > tYell - 0.1 ? 0 : clamp((T - tSen) / 0.2), '#ffe11f', 7.0);
    S.btag(2, '❤️ BEAT FASTER!!', [-4.2, 8.6, 5.5], clamp((T - tYell) / 0.2), '#ff6a7a', 6.5);
    const k = smooth(tYell - 0.15, tYell + 0.35, T);
    cam(C, T, u, lerpV(H(2, 13.5, 27), H(-3, 10, 27), k), lerpV(H(1.5, 13, 25), H(-3, 9.5, 26), k), lerpV(H(-0.5, 11.5, 1), H(-2.5, 8.5, 2), k), null, 42, T > tYell && T < tYell + 0.5 ? 0.06 : 0.01, (x) => x);
  }, { stamp: { t0: w('n07', 12), text: 'YELL!! 📢', color: '#ffe11f', y: 0.3, hold: 0.7 } });
  // 11. "Your heart beats faster, your blood vessels squeeze... and in a few seconds, the blood is back. Stars gone."
  const tFast = w('n08', 2), tSq = w('n08', 7), tBack = w('n08', 16), tGone = w('n08', 17);
  add(ls('n08') - 0.05, DIO, (T, t, u, S, C) => {
    head(S);
    const back = smooth(tSq, tBack, T);
    S.brain(T, { face: T > tBack ? 'laugh' : 'confused', blast: T > tBack ? 0.6 * Math.exp(-(T - tBack) / 0.6) : 0 });
    S.blood(T, { flow: lerp(0.3, 1.1, smooth(tFast, tSq, T)), amount: lerp(0.25, 1, back), squeeze: smooth(tSq - 0.1, tSq + 0.3, T) * (1 - smooth(tGone, tGone + 0.8, T)), beat: 1, rate: T > tFast ? 2.6 : 1.4, alert: 1 - smooth(tBack - 0.3, tBack, T) });
    S.eyeStars(T, 0.6 * (1 - smooth(tGone - 0.2, tGone + 0.25, T)));
    cam(C, T, u, H(-1.5, 15, 41), H(-1.2, 16, 37), H(-1.5, 13, 0), H(-1.2, 14, 0), 42, 0.01);
  }, { labels: [{ text: '❤️ FASTER', x: 0.3, y: 0.14, t0: tFast, color: '#ff6a7a' }, { text: '💪 SQUEEZE', x: 0.7, y: 0.14, t0: tSq, color: '#ffe11f' }, { text: '🩸 BLOOD IS BACK', x: 0.5, y: 0.2, t0: tBack, color: '#7aff8a' }],
    stamp: { t0: tGone, text: 'STARS GONE ✅', color: '#7aff8a', y: 0.34, hold: 1.0 } });

  // ===== THE ENDING =====
  // 12. "So next time... stand up slowly." / "Got it.": Max, VERY slowly
  const tSlow = w('n09', 5) - 0.1;
  const slowK = (T) => clamp((T - tSlow) / 6.5);
  const slowMax = (S, T, face) => {
    const k = slowK(T);
    const y = lerp(SEATY, 0, k), x = lerp(GS[0], MXS[0], k), z = lerp(GS[1], MXS[1], k);
    put(S, S.max, [x, z], 0.1 * k, k < 0.35 ? { sit: true, armL: [-0.3, 0, -0.5], armR: [-0.3, 0, 0.5] } : { armL: [-0.2, 0, -0.6], armR: [-0.2, 0, 0.6], lean: 0.25 * (1 - k), legL: [-0.5 * (1 - k), 0, 0], legR: [-0.5 * (1 - k), 0, 0] }, face, y);
  };
  add(ls('n09') - 0.1, HOME, (T, t, u, S, C) => {
    home(S); dogBed(S, { ears: 0.8 }, 'happy', -0.6);
    slowMax(S, T, T > ls('m3') ? talk(T, 'm3', 'determined', 'determined') : 'smile');
    const h = S.headPos(S.max, 0);
    cam(C, T, u, [h.x + 0.5, h.y + 0.6, h.z + 8.6], [h.x + 0.3, h.y + 0.5, h.z + 7.4], [h.x, h.y - 0.9, h.z], null, 42, 0.006);
  }, { labels: [{ text: '🐢 STAND UP SLOWLY', x: 0.5, y: 0.14, t0: w('n09', 3), color: '#7aff8a' }], slowmo: { t0: tSlow } });
  // 13. "By the time he got there... Pepper had eaten the pizza."
  const tPep = w('n10', 6) - 0.1;
  END = le('n10') + 0.3;
  add(ls('n10') - 0.2, HOME, (T, t, u, S, C) => {
    home(S);
    const PZP = new THREE.Vector3(DOGP[0] + 1.2, 0.02, DOGP[1] + 2.2);
    S.pizza(true, PZP, { ry: 0.3, open: 1, n: 0, scale: 0.7 });
    S.pet(S.dog, DOGP[0] - 0.1, DOGP[1] + 0.2, 0.5, { lie: true, wag: T * 14, head: [-0.1, 0.1 * Math.sin(T * 2), 0], ears: 0.8 }, T > tPep ? 'smug' : 'happy', 0.22);
    S.sliceInMouth(S.dog, true);
    // Max arrives (still slowly) and stops, shocked
    const k = smooth(ls('n10'), tPep, T);
    put(S, S.max, [lerp(DOGP[0] - 5.6, DOGP[0] - 2.9, k), DOGP[1] + 1.0], 0.9, T > tPep ? { armL: [-0.3, 0, -2.4], armR: [-0.3, 0, 2.4] } : { walk: T * 2.2, lean: 0.12 }, T > tPep ? 'shock' : 'determined');
    const pz = smooth(tPep - 0.1, tPep + 0.5, T);
    cam(C, T, u, lerpV([DOGP[0] - 2.4, 4.2, DOGP[1] + 12.5], [DOGP[0] - 0.4, 2.8, DOGP[1] + 7.6], easeOut(pz)), null, lerpV([DOGP[0] - 2.6, 1.8, DOGP[1]], [DOGP[0] - 0.4, 1.3, DOGP[1] + 0.3], pz), null, 42, 0.008);
  }, { card: true });
  return { shots };
}

// ================= 2D: labels, the chip, stamps, the sparkles, the end card =================
const FONT = (px) => `900 ${px}px Montserrat, 'Noto Color Emoji'`;
function pill(ctx, text, cx, cy, size, color, age) {
  const s = age < 0.08 ? 0.6 + 0.6 * (age / 0.08) : age < 0.18 ? 1.2 - 0.2 * ((age - 0.08) / 0.1) : 1;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.font = FONT(size); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let tw = ctx.measureText(text).width;
  const maxW = 940; if (tw + size * 1.2 > maxW) { size = Math.floor(size * (maxW - size * 1.2) / tw); ctx.font = FONT(size); tw = ctx.measureText(text).width; }
  const ph = size * 1.5, pw = tw + size * 1.2;
  ctx.fillStyle = 'rgba(10,18,36,0.82)';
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
// twinkling 4-point stars over the picture, thicker at the edges (seeing stars)
function sparkles(ctx, T, W, H, k, big = 0) {
  if (k <= 0.01) return;
  ctx.save();
  const g = ctx.createRadialGradient(W / 2, H * 0.45, W * 0.2, W / 2, H * 0.45, W * 1.0);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(20,10,40,${0.55 * k})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const n = 34 + 20 * big;
  for (let i = 0; i < n; i++) {
    const a = (i * 2.39996) % (PI * 2), rr = 0.25 + 0.75 * (((i * 0.618) % 1) ** 0.6);
    const x = W / 2 + Math.cos(a) * rr * W * 0.62 + Math.sin(T * 0.7 + i) * 14, y = H * 0.45 + Math.sin(a) * rr * H * 0.5 + Math.cos(T * 0.6 + i) * 14;
    const tw = Math.max(0, Math.sin(T * (4 + (i % 5)) + i * 1.3)); if (tw < 0.05) continue;
    const r = (10 + 22 * tw) * (0.6 + 0.6 * rr) * k;
    ctx.globalAlpha = k * tw;
    ctx.fillStyle = i % 3 === 0 ? '#fff3a0' : i % 3 === 1 ? '#ffffff' : '#bfe8ff';
    ctx.beginPath(); for (let j = 0; j < 8; j++) { const b = j * PI / 4 + T * 0.5, q = j % 2 ? r * 0.18 : r; ctx.lineTo(x + Math.cos(b) * q, y + Math.sin(b) * q); } ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
export function overlay(ctx, T, W, H, i) {
  const x = EXTRA[i];
  if (!x) return;
  if (x.sparkle) sparkles(ctx, T, W, H, x.sparkle.k(T), x.sparkle.big || 0);
  if (x.chip) pill(ctx, '⭐ ' + x.chip, W / 2, H * 0.06, 50, '#7ad8ff', T);
  if (x.slowmo && T > x.slowmo.t0) pill(ctx, '🐌 0.1× SPEED', W * 0.78, H * 0.06, 42, '#ffffff', T - x.slowmo.t0);
  if (x.labels) for (const l of x.labels) {
    if (T < l.t0 || (l.until && T > l.until)) continue;
    pill(ctx, l.text, W * l.x, H * l.y, 58, l.color || '#ffffff', T - l.t0);
  }
  if (x.stamp && T >= x.stamp.t0) {
    const a = T - x.stamp.t0, hold = x.stamp.hold ?? 1.2, s = a < 0.1 ? 2.2 - 1.2 * (a / 0.1) : 1, op = 1 - clamp((a - hold) / 0.3);
    if (op > 0) {
      ctx.save(); ctx.globalAlpha = op; ctx.translate(W / 2, H * x.stamp.y); ctx.rotate(-0.06); ctx.scale(s, s);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      bigText(ctx, x.stamp.text, 0, 0, 170, x.stamp.color, W * 0.9);
      ctx.restore();
    }
  }
  if (x.card) {
    const a = clamp((T - END) / 0.35);
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    bigText(ctx, '⭐ EXPLAINED #17', W / 2, H * 0.3, 84, '#7ad8ff', W * 0.86);
    bigText(ctx, 'WHY DO YOU SEE STARS', W / 2, H * 0.39, 82, '#ffffff', W * 0.88);
    bigText(ctx, 'WHEN YOU STAND UP?', W / 2, H * 0.47, 96, '#ffe11f', W * 0.9);
    pill(ctx, 'FOLLOW FOR #18 👆', W / 2, H * 0.58, 60, '#ffffff', 1);
    ctx.restore();
  }
}
