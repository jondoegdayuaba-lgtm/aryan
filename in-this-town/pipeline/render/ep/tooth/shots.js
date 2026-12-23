// Shot list for "In This Town - The Tooth Garden" (Part 38). Bright Roblox style, cuts every 1-2.5 s, label chips, a
// location pin. You don't put your tooth under your pillow: you plant it, and by morning it grows into whatever you
// wished for. I wished for a dragon, a really big one. I got Sparky: the size of a hamster, can't fly, can't roar, and
// every hiccup sets something on fire. At show-and-tell everybody laughed. Then on Winter Lights night the power went
// out right before the countdown; Sparky looked at me, I looked at Sparky, and he hiccuped: the biggest hiccup of his
// life lit the whole giant tree. Nobody laughed after that. Last night I lost another tooth: a friend for Sparky.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, clamp, noise1 } from '/src/lib.js';
import { makeHome, makeSchool, makeTown, hopP, KT, KT_TOP, DADSEAT, MYSEAT, CHAIR_TOP, TOASTER, COUNTER_Y, SHOW, SHOW_Y, DESKS, SEATS,
  BELLA_SEAT, SEAT_TOP, PLOTS, SPROUT_Z, MYPLOT, FINNPLOT, TWINPLOT, SOIL_Y, TREE, TREE_H, STAGE, STAGE_Y, LEVER, MAYORP, MESPOT } from './sets.js';

export const makers = { home: () => makeHome(), school: () => makeSchool(), town: () => makeTown() };
export const captionStyle = { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.35,
  emoji: { tooth: '🦷', pillow: '🛏️', plant: '🌱', morning: '🌅', grows: '🌱', wished: '✨', puppy: '🐶', twins: '👯', trampoline: '🤸',
    first: '🦷', knew: '💡', wish: '✨', dragon: '🐉', big: '🐉', really: '🐉', next: '🌅', size: '📏', hamster: '🐹', fly: '🪽',
    roar: '🦁', hiccuped: '😮', fire: '🔥', caught: '🔥', laughed: '😂', lizard: '🦎', hiccups: '😮', named: '🏷️', sparky: '🐉',
    everywhere: '🌍', winter: '❄️', lights: '✨', town: '🏘️', giant: '🎄', tree: '🎄', countdown: '🔟', power: '⚡', went: '🌑',
    match: '🔥', looked: '👀', biggest: '🔥', hiccup: '🔥', life: '🔥', nobody: '😶', another: '🦷', friend: '💚', small: '🤏' } };
export const chipStyle = { y: 0.155 };
export const style = { roblox: true };

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s;
  const le = (id) => line(id).e;
  const w = (id, i) => line(id).words[i].s;
  const we = (id, i) => { const L = line(id); return L.words[i].e ?? (i + 1 < L.words.length ? L.words[i + 1].s : L.e); };
  const talk = (T, id, open = 'happy', closed = 'smile') => {
    const L = line(id); if (T < L.s || T > L.e) return closed;
    for (let i = 0; i < L.words.length; i++) { const s = L.words[i].s, e = we(id, i); if (T >= s && T < e) return (T - s) / Math.max(0.08, e - s) < 0.6 ? open : closed; }
    return closed;
  };
  const cam = (C, T, u, a, b, la, lb, fov = 45, shake = 0.02, e = ease, roll = 0) => {
    const k = e(clamp(u));
    const p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    const s = shake;
    C.position.set(p[0] + noise1(T * 0.9, 1) * s, p[1] + noise1(T * 0.8, 2) * s, p[2] + noise1(T * 0.7, 3) * s);
    C.up.set(0, 1, 0);
    C.lookAt(l[0] + noise1(T * 0.6, 4) * s * 0.6, l[1] + noise1(T * 0.5, 5) * s * 0.6, l[2]);
    if (roll) C.rotateZ(roll);
    C.fov = fov; C.near = 0.1; C.far = 6000; C.updateProjectionMatrix();
  };
  const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const walkP = (T, rate = 8, amp = 0.55, x = {}) => ({ walk: T * rate, walkAmp: amp, ...x });
  const RUN = (T, x = {}) => ({ walk: T * 17, walkAmp: 1.0, lean: 0.22, ...x });
  const pin = (text, t0 = null) => (T) => ({ icon: '📍', text, pop: t0 != null && T >= t0 && T - t0 < 1 ? T - t0 : null });
  const CHEER = (T, ph = 0, x = {}) => ({ armR: [-2.7 + Math.sin(T * 9 + ph) * 0.2, 0, 0.42], armL: [-2.7 + Math.sin(T * 9 + ph + 1) * 0.2, 0, -0.42], bob: Math.abs(Math.sin(T * 7 + ph)) * 0.3, ...x });
  const SIT = (x = {}) => ({ sit: true, armL: [-0.55, 0, 0.12], armR: [-0.55, 0, -0.12], ...x });
  const KNEEL = (x = {}) => ({ legL: [1.45, 0, 0], legR: [1.45, 0, 0], lean: 0.3, ...x });
  const KY = (sc) => -1.45 * sc;   // the root's y for a kneeling character (knees on the snow)
  const R = (S, T) => { S.reset(); S.tick(T); };
  const fore = (S, c, d, dy = 0, side = 0, up = 0.45) => { const h = S.headAt(c, up, 0), ry = c.root.rotation.y; return [h[0] + Math.sin(ry) * d + Math.cos(ry) * side, h[1] + dy, h[2] + Math.cos(ry) * d - Math.sin(ry) * side]; };
  const head = (S, c, up = 0.45) => S.headAt(c, up, 0);
  const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  // Sparky: place, face, pose
  const spk = (S, x, y, z, ry, pose = {}, fc = 'neutral', d = S.sparky) => { d.root.visible = true; d.at(x, y, z, ry); d.setFace(fc); d.pose(pose); return d; };
  const blink = (T, ph = 0) => (((T + ph) % 2.6) < 0.12 ? 1 : 0);
  // a hiccup: 0..1 jolt that peaks right at t0
  const hicK = (T, t0) => { const a = T - t0; return a < -0.12 || a > 0.35 ? 0 : a < 0 ? (a + 0.12) / 0.12 : Math.exp(-a * 9); };
  // the top of a character's shoulder (Sparky rides there)
  const shoulder = (S, c, side = 'L') => add3(S.hand(c, side, 0), [0, 0.03, 0]);
  // both hands of a character, cupped in front (arms forward)
  const cupped = (S, c) => mid(S.hand(c, 'R', 2.05), S.hand(c, 'L', 2.05));
  const plotP = (i, dy = 0) => [PLOTS[i][0], SOIL_Y + dy, PLOTS[i][1] + SPROUT_Z];
  const shots = [];
  const add = (start, set, fx, run, extra = {}) => shots.push({ start, set, fx, run, ...extra });
  const DAY = { exposure: 1.02, bloom: [0.35, 0.5, 0.86], vignette: 0.2, sat: 1.2 };
  const NIGHT = { exposure: 1.1, bloom: [0.55, 0.55, 0.78], vignette: 0.3, sat: 1.15 };
  const DAWN = { exposure: 1.05, bloom: [0.5, 0.55, 0.8], vignette: 0.24, sat: 1.2 };
  const DARK = { exposure: 1.15, bloom: [0.6, 0.55, 0.7], vignette: 0.36, sat: 1.05 };
  const INDOOR = { exposure: 1.02, bloom: [0.35, 0.5, 0.86], vignette: 0.2, sat: 1.2 };
  const RULE = 'TEETH 🦷 = WISHES ✨';
  const [MX, MZ] = PLOTS[MYPLOT], [FX, FZ] = PLOTS[FINNPLOT], [TX, TZ] = PLOTS[TWINPLOT];
  const [TRX, TRZ] = TREE;
  const [SX, SZ] = STAGE;
  const [EX, EZ] = MESPOT;
  const night = (S, x = 0, z = 0, ang = 0.15, el = 0.3) => { S.setTime('night'); S.sunAt(x, z, 1, -45, -60); S.moonAt(x, z, ang, el); };
  const day = (S, x = 0, z = 0) => { S.setTime('day'); S.sunAt(x, z, 1, 50, 70); };

  // ======================= THE RULE =======================
  // 1. "In this town, you don't put your tooth under your pillow.": the Tooth Garden at night under falling snow; the
  //    arch, the plots glowing, a sprout with a tooth on each
  add(0, 'town', NIGHT, (T, t, u, S, C) => {
    R(S, T); night(S, 0, -10, 0.1, 0.36);
    S.snow.at(T, [0, 8, 10]);
    S.plots.forEach((P, i) => P.set(i < 6 ? 'sprout' : 'none', 1, T));
    cam(C, T, u, [1.2, 3.6, 25.5], [0.6, 4.2, 22.5], [0, 5.6, 4], [0, 4.4, 0], 50, 0.015);
  }, { chip: RULE, hud: pin('THE TOOTH GARDEN', 0.2) });
  // 2. "You plant it.": Finn on his knees at his plot pushes his tooth into the warm soil; a sprout springs up with the
  //    tooth on top; sparkles
  const tPush = w('l01', 12), tSprout = w('l01', 13) + 0.05;
  add(w('l01', 10) - 0.1, 'town', NIGHT, (T, t, u, S, C) => {
    R(S, T); night(S, FX, FZ, -0.4, 0.3);
    S.snow.at(T, [FX, 6, FZ + 4]);
    const P = S.plots[FINNPLOT];
    const g = clamp((T - tSprout) / 0.35);
    P.set(g > 0 ? 'sprout' : 'none', easeOut(g) * (1 + 0.15 * Math.sin(clamp((T - tSprout) / 0.6) * Math.PI)), T);
    // just the tooth, pushed down into the warm soil (Finn's hand at the edge of the frame)
    const push = clamp((T - tPush + 0.45) / 0.45);
    const tp = [FX, lerp(1.7, SOIL_Y - 0.05, easeIn(push)), FZ + SPROUT_Z];
    if (T < tPush + 0.05) { S.tooth.visible = true; S.tooth.scale.setScalar(0.6); S.tooth.position.set(...tp); S.tooth.rotation.set(0, T * 0.8, 0); S.glow(add3(tp, [0, 0.25, 0]), 1.2, 0.7, 0, 0xfff0c0); }
    const sp = plotP(FINNPLOT, 1.0);
    S.stars(sp, T, tSprout, { cnt: 10, dur: 0.9, spread: 1.4, size: 0.35 });
    S.puff(plotP(FINNPLOT, 0.2), T, tSprout - 0.05, { cnt: 7, dur: 0.6, spread: 0.9, size: 0.7, color: 0x8a6a50, op: 0.7 });
    S.word('POP!', add3(sp, [0.2, 1.6, -0.6]), T, tSprout, { size: 0.5, dur: 0.8, rise: 0.3 });
    S.keyAt(plotP(FINNPLOT, 1.4), 5);
    cam(C, T, u, [FX + 2.4, 2.5, FZ + 5.6], [FX + 2.1, 2.3, FZ + 5.0], [FX, 1.5, FZ + SPROUT_Z], null, 46, 0.008);
  }, { chip: 'YOU PLANT IT 🌱' });
  // 3. "And by morning, it grows": time-lapse: the sky turns from night to dawn, the sprouts sink and the mounds swell
  const tDawn0 = ls('l02') - 0.1, tDawn1 = w('l02', 5);
  add(le('l01') + 0.05, 'town', DAWN, (T, t, u, S, C) => {
    R(S, T);
    const k = clamp((T - tDawn0) / (tDawn1 - tDawn0));
    S.setTime('night', 'dawn', ease(k)); S.sunAt(0, 0, 1, 70, -60 + 60 * k); S.moonAt(0, 0, -0.5 - k * 0.4, 0.3 - k * 0.25);
    S.plots.forEach((P, i) => { if (i >= 6) return; const m = clamp(k * 1.6 - i * 0.08); if (m < 0.35) P.set('sprout', 1 - m / 0.35, T); else P.set('mound', (m - 0.35) / 0.65, T); });
    cam(C, T, u, [9, 12.5, 11.5], [7.5, 11.5, 10.5], [-0.5, 0.6, -4.5], [-0.5, 0.6, -4], 48, 0.01);
  }, { chip: 'BY MORNING... 🌅' });
  // 4. "into whatever you wished for.": day: the mounds crack open one after another: a bike, a giant cupcake, a present,
  //    a teddy bear
  const tPops = [w('l02', 5), w('l02', 6) + 0.1, w('l02', 8), w('l02', 9) + 0.15];
  add(w('l02', 5) - 0.25, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.setTime('dawn', 'day', clamp(t / 0.8)); S.sunAt(0, 0, 1, 60, 60);
    const order = [[4, S.bear, 0], [1, S.cake, 0], [0, S.bike, 0.6], [2, S.gift, -0.4]];
    order.forEach(([i, o, ry], k) => {
      const t0 = tPops[k], a = clamp((T - t0) / 0.45);
      if (T < t0) S.plots[i].set('mound', 1, T); else S.plots[i].set('open', a, T);
      const p = plotP(i, -0.05);
      o.visible = T > t0; o.position.set(p[0], p[1] - 1.4 * (1 - easeOut(a)), p[2]); o.rotation.set(0, ry, 0);
      const s = T > t0 ? 1 + 0.18 * Math.sin(clamp((T - t0) / 0.5) * Math.PI) : 1; o.scale.setScalar(s);
      S.puff(add3(p, [0, 0.5, 0]), T, t0, { cnt: 8, dur: 0.6, spread: 1.4, size: 1.0, color: 0x8a6a50, op: 0.75, seed: k });
      S.stars(add3(p, [0, 1.6, 0]), T, t0, { cnt: 8, dur: 0.8, spread: 1.6, size: 0.4, seed: k + 3 });
      S.word('POP!', add3(p, [0.4, 2.8, 0.6]), T, t0, { size: 0.7, dur: 0.6, rise: 0.4 });
    });
    S.plots[3].set('mound', 1, T); S.plots[5].set('mound', 1, T);
    cam(C, T, u, [4.4, 5.2, 13.5], [3.6, 4.8, 12.0], [-0.6, 1.8, -3.6], null, 46, 0.012);
  }, { chip: 'WHATEVER YOU WISHED FOR ✨' });
  // 5. "My best friend got a puppy.": Finn on his knees by his open plot, the puppy jumping up to lick his face; hearts
  add(ls('l03') - 0.15, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); day(S, FX, FZ);
    S.plots[FINNPLOT].set('open', 1, T);
    const f = S.put(S.finn, FX + 0.2, FZ + 3.2, 0.15, KNEEL({ armR: [-1.1, 0, 0.42], armL: [-1.1, 0, -0.42], head: [0.15, 0, Math.sin(T * 6) * 0.1], lean: 0.15 }), T > w('l03', 5) ? 'laugh' : 'hugeGrin', KY(0.7));
    const cpp = cupped(S, f);
    S.putPet(S.puppy, cpp[0], cpp[2] + 0.1, 0.15 + Math.sin(T * 3) * 0.1, { sit: true, wag: T * 24, head: [-0.4, 0.55 + Math.sin(T * 9) * 0.15, 0.1] }, 'happy', cpp[1] - 0.55);
    for (let k = 0; k < 3; k++) S.emo('❤️', add3(head(S, f), [-0.6 + k * 0.6, 0.9, 0.6]), T, w('l03', 5) + k * 0.25, { dur: 1.3, size: 0.5, rise: 1.2, wob: 0.2, seed: k });
    S.word('WOOF!', add3(head(S, f), [0.9, 1.6, -0.6]), T, w('l03', 5) + 0.1, { size: 0.6, dur: 0.7, rise: 0.3 });
    const h = head(S, f);
    cam(C, T, u, [h[0] + 4.8, h[1] + 0.1, h[2] + 4.6], [h[0] + 4.2, h[1] + 0.0, h[2] + 4.0], [h[0] + 0.3, h[1] - 0.9, h[2] + 0.7], null, 44, 0.01);
  }, { chip: 'FINN GOT A PUPPY 🐶', hud: pin('THE TOOTH GARDEN') });
  // 6. "The twins got a trampoline.": the twins bounce on it, BOING
  add(w('l03', 6) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); day(S, TX, TZ);
    S.plots[TWINPLOT].set('open', 1, T);
    const tr = S.tramp; tr.visible = true; tr.position.set(TX, SOIL_Y - 0.1, TZ + 0.25);
    const bed = tr.position.y + 1.3;
    [[S.twinA, -0.8, 0], [S.twinB, 0.8, 0.5]].forEach(([c, dx, ph], k) => {
      const uu = ((T + ph) / 0.62) % 1, hgt = 2.6 * 4 * uu * (1 - uu);
      S.put(c, TX + dx, TZ + 0.25, 0.25 - k * 0.5, { armR: [-2.6, 0, 0.5], armL: [-2.6, 0, -0.5], legL: [-0.3 * (1 - hgt / 2.6), 0, 0], legR: [-0.3 * (1 - hgt / 2.6), 0, 0] }, 'hugeGrin', bed + hgt - 0.1);
      const land = Math.floor((T + ph) / 0.62) * 0.62 - ph;
      if (T > ls('l03') + 1.2) S.word(k ? 'BOING!!' : 'BOING!', [TX + dx * 2.6, bed + 3.6 + k * 0.6, TZ + 1.0], T, land, { size: 0.7, dur: 0.5, rise: 0.4 });
    });
    tr.userData.bed.position.y = 1.3 - 0.12 * Math.abs(Math.sin(T / 0.62 * Math.PI));
    cam(C, T, u, [TX - 6.2, 3.2, TZ + 11.5], [TX - 5.6, 2.8, TZ + 10.4], [TX, 4.6, TZ], [TX, 4.4, TZ], 46, 0.012);
  }, { chip: 'THE TWINS GOT A TRAMPOLINE 🤸' });

  // ======================= MY TOOTH =======================
  // 7. "So when my first tooth fell out,": breakfast: I bite my apple, and my tooth stays in it. POP
  const tBite = w('l04', 4), tOut = w('l04', 6) + 0.05;
  add(ls('l04') - 0.3, 'home', INDOOR, (T, t, u, S, C) => {
    R(S, T); S.light(0, 0, 40, 50, 1.1);
    const pull = clamp((T - tOut) / 0.25);
    const me = S.put(S.me, MYSEAT[0], MYSEAT[1], Math.PI / 2, SIT({ armR: [-1.7 + pull * 0.5, 0.0, 0.2], armL: [-0.3, 0, -0.1], head: [-0.05, 0, 0] }),
      T < tBite ? 'smile' : T < tOut ? 'chew' : T < tOut + 0.4 ? 'shock' : 'hugeGrin', CHAIR_TOP - 1.36 * 0.72);
    const h = head(S, me, 0.1);
    const ap = S.apple; ap.visible = true;
    const bitP = add3(h, [0.95 + pull * 0.4, -0.55 + pull * 0.05, 0.1 + pull * 0.2]);
    const ary = lerp(-Math.PI / 2, 0.75, ease(pull));
    ap.position.set(...bitP); ap.rotation.set(0, ary, 0); ap.userData.bite.visible = T > tBite + 0.15;
    // the tooth, stuck in the bite
    if (T > tOut) { S.tooth.visible = true; S.tooth.scale.setScalar(0.62); S.tooth.position.set(bitP[0] + Math.sin(ary) * 0.52, bitP[1] - 0.2, bitP[2] + Math.cos(ary) * 0.52); S.tooth.rotation.set(0, ary, 0); }
    S.word('CHOMP!', add3(h, [1.2, 0.8, -0.6]), T, tBite + 0.1, { size: 0.5, dur: 0.6, rise: 0.2 });
    S.word('POP!', add3(bitP, [0, 0.9, -0.3]), T, tOut, { size: 0.55, dur: 0.7, rise: 0.3 });
    S.stars(add3(bitP, [-0.4, 0.1, 0]), T, tOut, { cnt: 8, dur: 0.7, spread: 0.8, size: 0.2 });
    cam(C, T, u, [h[0] + 5.0, h[1] - 0.2, h[2] + 1.8], [h[0] + 4.3, h[1] - 0.25, h[2] + 1.6], [h[0] + 0.6, h[1] - 0.35, h[2] + 0.2], null, 44, 0.008);
  }, { chip: 'MY FIRST TOOTH 🦷', hud: pin('BREAKFAST', ls('l04')) });
  // 8. "I knew exactly what to wish for.": that night, on my knees at my plot, I push my tooth into the soil
  const tPlant = w('l04', 12);
  add(w('l04', 9) - 0.1, 'town', NIGHT, (T, t, u, S, C) => {
    R(S, T); night(S, MX, MZ, 0.25, 0.32);
    S.snow.at(T, [MX, 6, MZ + 4]);
    const push = clamp((T - tPlant + 0.35) / 0.35);
    const me = S.put(S.me, MX - 0.2, MZ + 3.0, Math.PI, KNEEL({ armR: [-0.9 - push * 0.6, 0, 0.1], armL: [-0.5, 0, -0.25], head: [0.35, 0, 0] }), T > w('l04', 9) ? 'determined' : 'smirk', KY(0.72));
    const hp = S.hand(me, 'R', 2.1);
    if (T < tPlant + 0.05) { S.tooth.visible = true; S.tooth.position.set(hp[0], hp[1] - 0.15, hp[2]); }
    else S.plots[MYPLOT].soilM.emissiveIntensity = 0.06 + 0.5 * Math.exp(-(T - tPlant) * 2);
    S.stars(plotP(MYPLOT, 0.3), T, tPlant + 0.05, { cnt: 8, dur: 0.8, spread: 1.0, size: 0.3 });
    const h = head(S, me);
    S.keyAt(plotP(MYPLOT, 1.2), 5);
    cam(C, T, u, [MX + 4.4, h[1] + 0.9, MZ - 3.4], [MX + 3.9, h[1] + 0.7, MZ - 2.8], [MX - 0.2, h[1] - 1.2, MZ + 2.0], null, 46, 0.01);
  }, { chip: 'MY TURN 🦷', hud: pin('THE TOOTH GARDEN') });
  // 9. "A dragon. A big one.": close: eyes squeezed shut, hands together, wishing hard; sparkles rise from the soil
  add(ls('m0') - 0.12, 'town', NIGHT, (T, t, u, S, C) => {
    R(S, T); night(S, MX, MZ, 0.25, 0.32);
    S.snow.at(T, [MX, 6, MZ + 4]);
    const me = S.put(S.me, MX - 0.2, MZ + 3.0, Math.PI, KNEEL({ armR: [-1.5, 0, 0.62], armL: [-1.5, 0, -0.62], head: [0.05, 0, 0] }), talk(T, 'm0', 'yell', 'shut'), KY(0.72));
    S.plots[MYPLOT].soilM.emissiveIntensity = 0.3 + 0.2 * Math.sin(T * 5);
    for (let k = 0; k < 3; k++) S.stars(plotP(MYPLOT, 0.3 + k * 0.5), T, ls('m0') + k * 0.35, { cnt: 6, dur: 0.9, spread: 1.2, size: 0.22, seed: k });
    const h = head(S, me);
    S.keyAt(plotP(MYPLOT, 1.2), 6);
    cam(C, T, u, fore(S, me, 5.4, -0.1, 0.5), fore(S, me, 4.6, -0.2, 0.4), [h[0], h[1] - 0.8, h[2]], null, 42, 0.008);
  }, { chip: 'A DRAGON. A BIG ONE. 🐉' });
  // 10. "A really, really big one!": my arms fly wide; behind me, over the rooftops, the dragon I'm imagining rises
  //     into the night sky and roars
  const tBig = w('m0', 6);
  add(w('m0', 5) - 0.1, 'town', NIGHT, (T, t, u, S, C) => {
    R(S, T); night(S, MX, MZ + 30, Math.PI - 0.25, 0.42);
    S.snow.at(T, [MX, 8, MZ]);
    const spread = easeOut(clamp((T - tBig) / 0.3));
    const me = S.put(S.me, MX - 0.2, MZ + 3.0, Math.PI, { armR: [-1.2 - spread * 1.4, 0, 0.3 + spread * 0.9], armL: [-1.2 - spread * 1.4, 0, -0.3 - spread * 0.9] }, 'yell');
    // the big dragon rises from behind the houses
    const r = easeOut(clamp((T - tBig + 0.1) / 0.9));
    const D = spk(S, MX + 5, -26 + 24 * r, 38, Math.PI + 0.2, { flap: 0.9 + Math.sin(T * 10) * 0.5, arms: 0.6, wag: Math.sin(T * 4) * 0.3 }, T > w('m0', 8) ? 'roar' : 'proud', S.dream);
    D.root.position.y = -20 + 20 * r; D.root.scale.setScalar(12);
    S.dreamGlow.visible = true; S.dreamGlow.position.set(MX + 5, 12 * r + 2, 44); S.dreamGlow.scale.setScalar(40); S.dreamGlow.material.opacity = 0.16 * r;
    S.dreamLight.position.set(MX + 4, 20, 24); S.dreamLight.intensity = 110 * r;
    S.word('ROAAAR!', [MX + 5, 22, 34], T, w('m0', 8), { size: 4, dur: 0.9, rise: 1.5 });
    S.stars([MX + 5, 16 * r + 2, 36], T, tBig + 0.4, { cnt: 14, dur: 1.2, spread: 16, size: 2.0 });
    const h = head(S, me);
    S.keyAt(plotP(MYPLOT, 1.2), 6);
    cam(C, T, u, [MX + 1.4, 1.0, MZ - 4.4], [MX + 1.2, 0.8, MZ - 5.2], [MX + 3.5, 9, 38], [MX + 3.5, 10, 38], 56, 0.015);
  }, { chip: 'A REALLY, REALLY BIG ONE! 🐉' });

  // ======================= SPARKY =======================
  // 11. "The next morning, there was a dragon.": I run in through the gate to my plot; the mound cracks open: light
  const tCrack = w('l05', 6) - 0.05;
  add(w('m0', 9) + 0.42, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); day(S, MX, MZ);
    const P = S.plots[MYPLOT];
    if (T < tCrack) P.set('mound', 0.75 + 0.25 * clamp((T - ls('l05')) / 0.8), T); else P.set('open', clamp((T - tCrack) / 0.4), T);
    const run = clamp(t / 1.0);
    const stop = T > ls('l05') + 0.95;
    const me = S.put(S.me, MX - 0.3, lerp(MZ + 12, MZ + 3.3, easeOut(run)), Math.PI, stop ? { armR: [-0.6, 0, 0.3], armL: [-0.6, 0, -0.3], lean: 0.3, head: [0.3, 0, 0] } : RUN(T), T > tCrack ? 'starry' : 'shock');
    const g = plotP(MYPLOT, 0.9);
    S.glow(g, 4.5 * clamp((T - tCrack) / 0.3), T > tCrack ? 0.85 * (1 - clamp((T - tCrack - 0.4) / 0.8)) : 0, 0, 0xffe8a0);
    S.stars(g, T, tCrack, { cnt: 12, dur: 0.9, spread: 2.0, size: 0.4 });
    S.word('CRACK!', add3(g, [0.6, 1.8, 0.5]), T, tCrack, { size: 0.7, dur: 0.6, rise: 0.3 });
    if (T > tCrack) { const ri = clamp((T - tCrack) / 0.4); spk(S, MX, SOIL_Y - 0.3 + 0.3 * ri, MZ + 0.25, 0, { flap: 0.4 }, 'curious').root.visible = ri > 0.3; }
    void me;
    cam(C, T, u, [MX + 2.6, 3.6, MZ - 5.4], [MX + 2.2, 3.2, MZ - 4.6], [MX - 0.2, 1.8, MZ + 4.5], [MX - 0.2, 1.4, MZ + 2.0], 46, 0.012);
  }, { chip: 'THE NEXT MORNING 🌅' });
  // 12. "He was the size of a hamster.": Sparky in my cupped hands, blinking up at me; me trying to smile
  add(le('l05') + 0.25, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); day(S, MX, MZ);
    S.plots[MYPLOT].set('open', 1, T);
    const me = S.put(S.me, MX - 0.3, MZ + 3.3, Math.PI + 0.2, { armR: [-1.25, 0, 0.42], armL: [-1.25, 0, -0.42], head: [0.4, 0, 0] }, T > w('l06', 6) ? 'nervousGrin' : 'stare');
    const cp = cupped(S, me);
    spk(S, cp[0], cp[1] + 0.05, cp[2], me.root.rotation.y, { blink: blink(T), wag: Math.sin(T * 6) * 0.4, tilt: Math.sin(T * 2) * 0.08, nod: -0.2 }, T > w('l06', 3) ? 'happy' : 'curious');
    S.emo('🐹', add3(cp, [0.8, 0.8, 0.2]), T, w('l06', 6), { dur: 1.0, size: 0.5, rise: 0.4 });
    const sp = S.sparky.point(0.6);
    const h = head(S, me);
    cam(C, T, u, add3(mid(sp, h), [Math.sin(me.root.rotation.y) * 4.0 + 0.6, 0.1, Math.cos(me.root.rotation.y) * 4.0]), add3(mid(sp, h), [Math.sin(me.root.rotation.y) * 3.3 + 0.5, 0.0, Math.cos(me.root.rotation.y) * 3.3]),
      add3(mid(sp, h), [0, -0.2, 0]), null, 42, 0.008);
  }, { chip: 'THE SIZE OF A HAMSTER 🐹' });
  // 13. "He couldn't fly.": on the edge of the plot he flaps as hard as he can, lifts off a tiny bit... PLOP into the snow
  const tFlop = w('l07', 2) + 0.35;
  add(ls('l07') - 0.2, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); day(S, MX, MZ);
    S.plots[MYPLOT].set('open', 1, T);
    const x0 = MX + 2.4, z0 = MZ + 2.3, y0 = SOIL_Y + 0.12;
    let y = y0, pose = { flap: Math.sin(T * 40) * 0.9 + 0.3, arms: 0.5 }, fc = 'determined', x = x0, z = z0, rx = 0;
    if (T > ls('l07') && T < tFlop) y = y0 + 0.25 * Math.sin(clamp((T - ls('l07')) / (tFlop - ls('l07'))) * Math.PI * 0.6);
    if (T >= tFlop) { const a = clamp((T - tFlop) / 0.25); x = x0 + 0.3 * a; z = z0 + 0.9 * a; y = lerp(y0 + 0.2, 0.05, easeIn(a)); rx = 1.4 * a; pose = { flap: 0.1, squash: a >= 1 ? 0.8 : 1 }; fc = 'shock'; }
    const d = spk(S, x, y, z, 0.3, pose, fc); d.root.rotation.x = rx;
    S.word('flap flap', [x0 + 0.3, y0 + 1.3, z0], T, ls('l07'), { size: 0.45, dur: tFlop - ls('l07'), rise: 0.1 });
    S.word('PLOP!', [x + 0.2, 0.9, z + 0.3], T, tFlop + 0.25, { size: 0.5, dur: 0.6, rise: 0.2 });
    S.puff([x, 0.2, z + 0.2], T, tFlop + 0.22, { cnt: 7, dur: 0.6, spread: 0.6, size: 0.5, color: 0xffffff });
    cam(C, T, u, [x0 + 1.5, 1.35, z0 + 3.6], [x0 + 1.3, 1.1, z0 + 3.2], [x0 + 0.1, y0 + 0.3, z0 + 0.4], null, 40, 0.008);
  }, { chip: 'COULDN\'T FLY 🪽' });
  // 14. "He couldn't roar.": he takes a deep breath, opens wide... "rawr?"
  add(w('l07', 3) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); day(S, MX, MZ);
    S.plots[MYPLOT].set('open', 1, T);
    const op = T > w('l07', 5) - 0.05;
    const d = spk(S, MX + 2.4, SOIL_Y + 0.12, MZ + 2.3, 0.5, { arms: op ? 1.1 : 0.3, lean: op ? -0.15 : 0.1, squash: op ? 1.08 : 0.95, flap: op ? 0.7 : 0 }, op ? 'roar' : 'determined');
    const m = d.mouthAt(0.2);
    S.word('rawr?', add3(m, [0.25, 0.45, 0.2]), T, w('l07', 5) + 0.05, { size: 0.26, dur: 0.7, rise: 0.1, tilt: 0.05 });
    const p = d.point(0.65);
    cam(C, T, u, add3(p, [1.0, 0.1, 1.7]), add3(p, [0.85, 0.05, 1.45]), add3(p, [0, -0.05, 0]), null, 40, 0.006);
  }, { chip: 'COULDN\'T ROAR 🦁' });
  // 15. "And every time he hiccuped...": the kitchen: Dad reading the paper; Sparky on the table. HIC! A puff of fire
  const tHic1 = w('l07', 10) + 0.2;
  add(w('l07', 6) - 0.05, 'home', INDOOR, (T, t, u, S, C) => {
    R(S, T); S.light(0, 0, 40, 50, 1.1);
    const dad = S.put(S.dad, DADSEAT[0], DADSEAT[1], 0, SIT({ armR: [-1.45, 0, 0.55], armL: [-1.45, 0, -0.55], head: [0.08, 0, 0] }), 'neutral', CHAIR_TOP - 1.36 * 0.98);
    const h = head(S, dad, 0.2);
    S.paper.visible = true; S.paper.position.set(h[0], h[1] - 0.3, h[2] + 1.55); S.paper.rotation.set(0, 0, 0);
    const hk = hicK(T, tHic1);
    const d = spk(S, KT[0] - 1.4, KT_TOP, KT[1] + 0.2, face(KT[0] - 1.4, KT[1] + 0.2, h[0], h[2] + 1.55), { hic: hk, blink: blink(T, 0.5), wag: Math.sin(T * 5) * 0.3 }, hk > 0.3 ? 'hic' : 'neutral');
    const m = d.mouthAt(0.05);
    S.fire(add3(m, [0.12, -0.05, -0.18]), T, tHic1, { size: 0.42, dur: 0.35, cnt: 2, seed: 3 });
    S.word('HIC!', add3(d.point(1), [-0.5, 0.75, 0.2]), T, tHic1, { size: 0.28, dur: 0.6, rise: 0.2 });
    cam(C, T, u, [KT[0] - 3.4, 4.5, KT[1] + 3.0], [KT[0] - 3.0, 4.4, KT[1] + 2.6], [KT[0] - 0.6, 4.7, KT[1] - 2.2], null, 46, 0.01);
  }, { chip: 'EVERY HICCUP... 😮', hud: pin('THE KITCHEN') });
  // 16. "something caught fire.": FWOOSH: the newspaper goes up; Dad lowers what's left: a burnt hole, and his face
  const tFire = ls('l08') + 0.05, tLower = w('l08', 2) + 0.15;
  add(ls('l08') - 0.08, 'home', INDOOR, (T, t, u, S, C) => {
    R(S, T); S.light(0, 0, 40, 50, 1.1);
    const holed = T > tLower;
    const dad = S.put(S.dad, DADSEAT[0], DADSEAT[1], 0, SIT({ armR: [-1.45, 0, 0.55], armL: [-1.45, 0, -0.55], head: [0.08, 0, 0] }), holed ? 'shock' : 'neutral', CHAIR_TOP - 1.36 * 0.98);
    const h = head(S, dad, 0.2);
    S.paper.visible = true; S.paper.setHoled(holed); S.paper.position.set(h[0], h[1] - 0.3 + (holed ? 0.12 : 0), h[2] + 1.55);
    const pp = S.paper.position;
    if (!holed) for (let k = 0; k < 4; k++) S.fire([pp.x - 1.3 + k * 0.85, pp.y - 1.3 + 0.9 * clamp((T - tFire) / 0.5), pp.z + 0.15], T, tFire + k * 0.06, { size: 1.1 + 0.4 * clamp((T - tFire) / 0.5), cnt: 2, seed: k + 1, out: tLower - 0.08 });
    S.puff([pp.x, pp.y + 1.2, pp.z + 0.2], T, tLower - 0.1, { cnt: 10, dur: 1.0, spread: 1.6, size: 1.4, color: 0x6a6670, op: 0.7, rise: 1.8 });
    S.word('FWOOSH!', [pp.x + 0.6, pp.y + 2.3, pp.z + 0.3], T, tFire, { size: 0.75, dur: 0.75, rise: 0.4 });
    // the toast pops out on fire behind him
    const tt = w('l08', 1);
    S.toasts.forEach((tb, k) => { const a = clamp((T - tt) / 0.2); tb.position.y = COUNTER_Y + 1.5 + 1.6 * Math.sin(a * Math.PI * 0.9) + 0.3 * a; if (T > tt) { tb.material.color.setHex(0x2a1a10); S.fire([tb.position.x, tb.position.y + 0.4, tb.position.z], T, tt, { size: 0.7, cnt: 1, seed: 7 + k }); } });
    cam(C, T, u, [h[0] + 0.6, h[1] + 0.4, h[2] + 7.6], [h[0] + 0.4, h[1] + 0.2, h[2] + 6.4], [h[0] - 0.2, h[1] - 0.2, h[2]], null, 46, 0.012);
  }, { chip: 'SOMETHING CAUGHT FIRE 🔥' });

  // ======================= SHOW-AND-TELL =======================
  // 17. "At show-and-tell, everybody laughed.": Sparky on the little table, me next to him; the class falls about
  const [SHX, SHZ] = SHOW;
  const seatKids = (S, T, fc = 'laugh', amp = 1) => {
    SEATS.forEach(([k, d], j) => { S.seat(S.kids[k], d, { bob: Math.abs(Math.sin(T * 9 + j)) * 0.12 * amp, armR: [-0.9, 0, 0.3], armL: [-0.55 - (j % 2) * 0.5, 0, -0.3], head: [-0.15 * amp, 0, Math.sin(T * 7 + j) * 0.1 * amp] }, fc); });
  };
  add(ls('l09') - 0.07, 'school', INDOOR, (T, t, u, S, C) => {
    R(S, T); S.light(0, -4, 60, 10);
    const lg = T > w('l09', 3);
    seatKids(S, T, lg ? 'laugh' : 'smile', lg ? 1 : 0.2);
    S.seat(S.bella, BELLA_SEAT, { bob: lg ? Math.abs(Math.sin(T * 9)) * 0.12 : 0 }, lg ? 'laugh' : 'smile');
    S.put(S.me, SHX + 2.4, SHZ - 0.4, -0.15, { armR: [-0.4, 0, 0.1], armL: [-1.3, 0, -0.6] }, lg ? 'worried' : 'proud');
    spk(S, SHX, SHOW_Y, SHZ, 0.1, { blink: blink(T), wag: Math.sin(T * 5) * 0.3, arms: 0.4 }, lg ? 'worried' : 'proud');
    S.put(S.park, 11.5, -12.6, -0.5, {}, lg ? 'nervousGrin' : 'smile');
    if (lg) for (let k = 0; k < 4; k++) S.emo('😂', [-12 + k * 7.5, 5.5, -3 + (k % 2) * 5], T, w('l09', 3) + k * 0.12, { dur: 1.0, size: 1.0, rise: 1.0, seed: k });
    S.word('HA HA HA!', [-2, 7.2, 1], T, w('l09', 3) + 0.05, { size: 1.0, dur: 0.8, rise: 0.4 });
    cam(C, T, u, [5.5, 8.0, 8.0], [4.8, 7.6, 6.8], [0.6, 3.2, -10], null, 50, 0.01);
  }, { chip: 'SHOW-AND-TELL 😂', hud: pin('SCHOOL', ls('l09')) });
  // 18. "That's not a dragon!": Bella jumps up and points
  add(ls('k0') - 0.1, 'school', INDOOR, (T, t, u, S, C) => {
    R(S, T); S.light(0, -4, 60, 10);
    seatKids(S, T, 'laugh', 0.6);
    const [bx, bz] = DESKS[BELLA_SEAT];
    const b = S.put(S.bella, bx - 2.2, bz + 1.6, face(bx - 2.2, bz + 1.6, SHX, SHZ), { armR: [-1.6, 0.1, 0.12], armL: [-0.4, 0, -0.5], head: [-0.05, 0, 0.15], bob: Math.abs(Math.sin(T * 8)) * 0.08 }, talk(T, 'k0', 'laugh', 'grin'));
    const h = head(S, b);
    cam(C, T, u, fore(S, b, 6.6, 0.1, -2.0), fore(S, b, 5.8, 0.0, -1.8), [h[0] - 0.3, h[1] - 0.9, h[2]], null, 44, 0.01);
  }, { chip: 'BELLA 😏' });
  // 19. "That's a lizard with hiccups!": Sparky hics a sad little puff of smoke; the class roars; I want to disappear
  const tHic2 = w('k0', 8) + 0.1;
  add(w('k0', 4) - 0.05, 'school', INDOOR, (T, t, u, S, C) => {
    R(S, T); S.light(0, -4, 60, 10);
    seatKids(S, T, 'laugh', 1);
    const me = S.put(S.me, SHX + 2.0, SHZ - 0.5, -0.5, { armR: [-0.3, 0, 0.1], armL: [-0.3, 0, -0.1], head: [0.25, 0, 0] }, 'sadTalk');
    const hk = hicK(T, tHic2);
    const d = spk(S, SHX + 0.4, SHOW_Y, SHZ + 0.2, 0.3, { hic: hk, blink: blink(T, 1), lean: 0.1, arms: 0.2 }, hk > 0.3 ? 'hic' : 'sad');
    const m = d.mouthAt(0.05);
    S.puff(add3(m, [0, 0.1, 0.1]), T, tHic2, { cnt: 3, dur: 0.9, spread: 0.12, size: 0.3, color: 0x8a8690, op: 0.8, rise: 0.8 });
    S.word('hic!', add3(d.point(1), [0.4, 0.4, 0.3]), T, tHic2, { size: 0.32, dur: 0.6, rise: 0.15 });
    const p = d.point(0.6), h = head(S, me);
    cam(C, T, u, add3(mid(p, h), [0.5, -0.4, 4.8]), add3(mid(p, h), [0.4, -0.5, 4.2]), add3(mid(p, h), [0, -0.45, 0]), null, 44, 0.008);
  }, { chip: '"A LIZARD WITH HICCUPS" 🦎' });

  // ======================= EVERYWHERE =======================
  // 20. "I named him Sparky.": on the snowy sidewalk, I hold him up in front of my face; SPARKY!
  add(le('k0') + 0.38, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); day(S, -20, 18);
    S.snow.at(T, [-20, 6, 18], 1.0);
    const me = S.put(S.me, -20, 18.4, 0.15, { armR: [-2.55, 0, 0.3], armL: [-2.55, 0, -0.3], head: [-0.2, 0, 0] }, 'hugeGrin');
    const cp = cupped(S, me);
    spk(S, cp[0], cp[1] + 0.05, cp[2], 0.15, { arms: 1.2, flap: 0.5 + Math.sin(T * 12) * 0.3, wag: Math.sin(T * 8) * 0.5, blink: blink(T) }, 'happy');
    S.word('SPARKY!', add3(cp, [0, 1.6, 0.5]), T, w('l10', 3), { size: 0.7, dur: 0.9, rise: 0.3 });
    S.stars(add3(cp, [0, 0.6, 0]), T, w('l10', 3), { cnt: 8, dur: 0.8, spread: 1.0, size: 0.25 });
    const h = head(S, me);
    cam(C, T, u, [h[0] + 1.2, h[1] - 0.4, h[2] + 6.4], [h[0] + 0.9, h[1] - 0.4, h[2] + 5.4], [h[0] + 0.1, h[1] + 0.5, h[2]], null, 44, 0.008);
  }, { chip: 'I NAMED HIM SPARKY 🐉' });
  // 21. "And I took him everywhere anyway.": walking down the street in the snow, Sparky riding on my shoulder
  add(w('l10', 4) - 0.05, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); day(S, -10, 18);
    const x = -30 + t * 4.2;
    S.snow.at(T, [x, 6, 18], 1.0);
    const me = S.put(S.me, x, 18.6, Math.PI / 2, walkP(T, 8, 0.5), 'happy');
    const sh = shoulder(S, me, 'L');
    spk(S, sh[0], sh[1], sh[2], Math.PI / 2, { wag: Math.sin(T * 6) * 0.5, flap: 0.2 + Math.sin(T * 8) * 0.15, look: Math.sin(T * 1.5) * 0.4, blink: blink(T) }, 'happy');
    const p = S.sparky.point(0.5);
    cam(C, T, u, [p[0] + 3.8, p[1] + 0.1, p[2] + 4.6], [p[0] + 3.6, p[1] + 0.0, p[2] + 4.0], [p[0] - 0.1, p[1] - 0.8, p[2] - 0.3], null, 46, 0.01);
  }, { chip: 'EVERYWHERE 🐉❄️' });

  // ======================= WINTER LIGHTS =======================
  const fest = (S) => { S.setTime('fest'); S.sunAt(TRX, 0, 1.2, -40, 60); S.moonAt(TRX, 0, 0.35, 0.42); };
  const atFront = (S, T, fcMe = 'smile', fcB = 'smile', meK = null) => {
    S.put(S.mom, EX - 2.7, EZ + 0.9, Math.PI + 0.1, {}, 'smile'); S.put(S.dad, EX - 5.1, EZ + 0.4, Math.PI + 0.15, {}, 'smile');
    S.put(S.bella, EX + 2.6, EZ + 0.4, Math.PI - 0.1, {}, fcB); S.put(S.finn, EX + 5.0, EZ + 1.2, Math.PI - 0.15, {}, 'smile');
    return S.put(S.me, EX, EZ, Math.PI, meK ?? {}, fcMe);
  };
  // 22. "Then came the Winter Lights.": the square at night: the giant tree, the strings of lights, the crowd gathering
  add(le('l10') + 0.2, 'town', NIGHT, (T, t, u, S, C) => {
    R(S, T); fest(S);
    S.snow.at(T, [TRX, 10, 6], 0.9);
    S.crowd.update(T, { mode: 'idle', faceMix: (q) => q.f % 3 });
    atFront(S, T);
    S.put(S.mayor, MAYORP[0], MAYORP[1], 0, { armR: [-0.3, 0, 0.2] }, 'smile', STAGE_Y);
    cam(C, T, u, [TRX - 3, TREE_H + 6, 30], [TRX - 2, 30, 34], [TRX, TREE_H - 6, TRZ + 4], [TRX, 8, -6], 50, 0.01);
  }, { chip: 'WINTER LIGHTS ✨', hud: pin('THE TOWN SQUARE', le('l10') + 0.3) });
  // 23. "The whole town, around one giant tree.": the whole tree from behind the crowd
  add(w('l11', 5) - 0.1, 'town', NIGHT, (T, t, u, S, C) => {
    R(S, T); fest(S);
    S.snow.at(T, [TRX, 10, 20], 0.9);
    S.crowd.update(T, { mode: 'idle', faceMix: (q) => q.f % 3 });
    atFront(S, T);
    S.put(S.mayor, MAYORP[0], MAYORP[1], 0, { armR: [-2.6, 0, 0.4] }, 'happy', STAGE_Y);
    cam(C, T, u, [TRX + 6, 9, 56], [TRX + 3, 10, 50], [TRX, 21, TRZ + 4], [TRX, 22, TRZ + 4], 52, 0.01);
  }, { chip: 'ONE GIANT TREE 🎄' });
  // 24. "And right before the countdown...": the Mayor, the big switch, the countdown at 10; he grabs the lever
  const tPull = w('l12', 4) + 0.15, tOff = w('l12', 7) + 0.05;
  add(le('l11') + 0.2, 'town', NIGHT, (T, t, u, S, C) => {
    R(S, T); fest(S);
    S.crowd.update(T, { mode: 'clap' });
    const pk = easeOut(clamp((T - tPull) / 0.35));
    S.setLever(pk);
    const mayor = S.put(S.mayor, MAYORP[0], MAYORP[1], -0.35, { armR: [-1.5 + pk * 0.9, 0, 0.2], armL: [-0.3, 0, -0.2], lean: pk * 0.1 }, T > tPull ? 'determined' : 'happy', STAGE_Y);
    S.setCount('10', true);
    const h = head(S, mayor);
    cam(C, T, u, [h[0] - 2.6, h[1] - 0.4, h[2] + 9.6], [h[0] - 2.2, h[1] - 0.5, h[2] + 8.4], [h[0] - 1.0, h[1] - 1.2, h[2]], null, 46, 0.01);
  }, { chip: 'THE COUNTDOWN 🔟' });
  // 25. "the power went out.": ZZT, sparks out of the switch box, everything flickers and dies. OHHH
  add(w('l12', 5) - 0.05, 'town', DARK, (T, t, u, S, C) => {
    R(S, T);
    const a = T - tOff;
    const fl = a < 0 ? 1 : a < 0.45 ? (Math.sin(a * 70) > 0.2 ? 0.6 : 0.05) * (1 - a / 0.45) : 0;
    S.setTime('fest', 'dark', clamp(a / 0.45)); S.power(fl); S.sunAt(TRX, 0, 1.2, -40, 60); S.moonAt(TRX, 0, 0.35, 0.42);
    S.setLever(1); S.setCount('10', a < 0.2);
    S.crowd.update(T, { mode: a > 0.3 ? 'gasp' : 'clap', face: a > 0.3 ? 'shock' : null });
    atFront(S, T, a > 0.3 ? 'shock' : 'smile', a > 0.3 ? 'shock' : 'smile');
    S.put(S.mayor, MAYORP[0], MAYORP[1], -0.35, { armR: [-0.6, 0, 0.2] }, a > 0.1 ? 'shock' : 'determined', STAGE_Y);
    const bx = [LEVER[0], STAGE_Y + 2.2, LEVER[1] + 0.7];
    S.stars(bx, T, tOff - 0.05, { cnt: 10, dur: 0.5, spread: 1.6, size: 0.4, colors: [0x8fd0ff, 0xffffff, 0xffe066] });
    S.word('ZZT!', add3(bx, [0, 1.8, 0]), T, tOff - 0.05, { size: 1.3, dur: 0.7, rise: 0.5 });
    S.word('OHHH!', [TRX - 6, 9, 14], T, tOff + 0.4, { size: 1.6, dur: 0.9, rise: 0.4 });
    cam(C, T, u, [TRX + 16, 14, 26], [TRX + 14, 13, 24], [TRX + 2, 5, -10], null, 50, 0.012);
  }, { chip: 'THE POWER WENT OUT 🌑' });
  // 26. "Uh... does anybody have a match?": the Mayor in the moonlight, holding the dead lever
  add(ls('y0') - 0.05, 'town', DARK, (T, t, u, S, C) => {
    R(S, T); S.setTime('dark'); S.power(0); S.sunAt(TRX, 0, 1.2, -40, 60); S.moonAt(TRX, 0, 0.35, 0.42);
    S.setLever(1); S.setCount('10', false);
    S.crowd.update(T, { mode: 'idle', face: 'neutral' });
    const mayor = S.put(S.mayor, MAYORP[0], MAYORP[1], -0.2, { armR: [-0.7, 0, 0.3], armL: [-1.9, 0, -0.55], head: [0, 0, 0.15] }, talk(T, 'y0', 'nervousGrin', 'nervous'), STAGE_Y);
    const h = head(S, mayor);
    S.keyAt(add3(h, [1.5, 2.0, 4.0]), 5, 0x9ab4ff);
    cam(C, T, u, fore(S, mayor, 10.5, -1.0, 1.2), fore(S, mayor, 9.4, -1.0, 1.0), [h[0], h[1] - 1.4, h[2]], null, 44, 0.008);
  }, { chip: '"ANYBODY HAVE A MATCH?" 🔥' });
  // 27. "Sparky looked at me.": close, in the dark: Sparky on my shoulder turns to look at me
  const darkFront = (S, T, fcMe, meK) => {
    S.setTime('dark'); S.power(0); S.sunAt(TRX, 0, 1.2, -40, 60); S.moonAt(TRX, 0, 0.35, 0.42); S.setLever(1); S.setCount('10', false);
    S.crowd.update(T, { mode: 'idle', face: 'neutral' });
    return atFront(S, T, fcMe, 'worried', meK);
  };
  add(ls('l13') - 0.25, 'town', DARK, (T, t, u, S, C) => {
    R(S, T);
    const me = darkFront(S, T, 'worried');
    const sh = shoulder(S, me, 'L');
    const turn = ease(clamp((T - ls('l13')) / 0.35));
    spk(S, sh[0], sh[1], sh[2], Math.PI, { look: turn * 1.15, blink: blink(T, 0.3), nod: -0.1 }, 'determined');
    const p = S.sparky.point(0.7);
    S.keyAt(add3(p, [-1.2, 1.2, -2.4]), 3.5, 0xa8bcff);
    cam(C, T, u, add3(p, [-0.9, 0.05, -2.6]), add3(p, [-0.75, 0.0, -2.15]), add3(p, [0.25, -0.1, 0]), null, 40, 0.006);
  }, { chip: 'SPARKY LOOKED AT ME 👀' });
  // 28. "I looked at Sparky.": me, turning to him; a little nod
  add(w('l13', 4) - 0.1, 'town', DARK, (T, t, u, S, C) => {
    R(S, T);
    const nod = T > w('l13', 7) + 0.2 ? Math.sin(clamp((T - w('l13', 7) - 0.2) / 0.5) * Math.PI) * 0.25 : 0;
    const me = darkFront(S, T, T > w('l13', 7) ? 'determined' : 'stare', { head: [nod, -0.5, 0.05] });
    const sh = shoulder(S, me, 'L');
    spk(S, sh[0], sh[1], sh[2], Math.PI, { look: 1.15, nod: nod * 1.2 }, 'determined');
    const h = head(S, me);
    S.keyAt(add3(h, [-1.6, 1.4, -3.0]), 4, 0xa8bcff);
    cam(C, T, u, add3(h, [-1.0, -0.1, -4.4]), add3(h, [-0.8, -0.15, -3.7]), add3(h, [-0.3, -0.3, 0]), null, 42, 0.006);
  }, { chip: 'I LOOKED AT SPARKY 👀' });
  // 29. "And then he hiccuped.": I lift him up toward the tree; he swells... HIC! A fireball flies at the tree
  const tBig1 = w('l14', 3) + 0.3, tSpin0 = tBig1 + 0.35, tSpin1 = w('l14', 9) + 0.45;
  const fbFrom = (S) => S.sparky.mouthAt(0.1);
  add(le('l13') + 0.35, 'town', DARK, (T, t, u, S, C) => {
    R(S, T);
    const lift = easeOut(clamp(t / 0.4));
    const me = darkFront(S, T, T > tBig1 ? 'shock' : 'determined', { armR: [-1.4 - lift * 1.3, 0, 0.3], armL: [-1.4 - lift * 1.3, 0, -0.3] });
    const cp = cupped(S, me);
    const sw = clamp((T - tBig1 + 0.5) / 0.5), hk = hicK(T, tBig1);
    spk(S, cp[0], cp[1] + 0.05, cp[2], Math.PI, { squash: 1 + sw * 0.25 * (T < tBig1 ? 1 : 0), hic: hk, arms: 0.6, flap: 0.3 }, T < tBig1 ? (sw > 0.2 ? 'hic' : 'determined') : 'roar');
    S.sparky.root.scale.setScalar(0.32 * (1 + (T < tBig1 ? sw * 0.15 : 0)));
    // the fireball: from his mouth to the bottom of the spiral
    const a = clamp((T - tBig1) / (tSpin0 - tBig1));
    if (T > tBig1) { const p = lerpV(fbFrom(S), S.spiral(0), easeIn(a)); S.fire(p, T, tBig1, { size: 0.6 + a * 1.4, cnt: 3, seed: 2, spread: 0.2 }); S.glow(p, 2.5 + a * 4, 0.6, 0, 0xffa040); }
    S.word('HIC!', add3(cp, [0.6, 1.4, -0.6]), T, tBig1, { size: 1.0, dur: 0.6, rise: 0.4 });
    S.tree.setLights(T > tSpin0 ? 0.03 : 0, T);
    const h = head(S, me);
    const sp0 = S.sparky.point(0.6);
    S.keyAt(add3(sp0, [0.5, 0.2, -2.0]), T > tBig1 ? 12 * (1 - clamp((T - tBig1) / 0.5)) + 3 : 4, T > tBig1 ? 0xffa040 : 0xa8bcff);
    cam(C, T, u, add3(h, [1.3, -0.3, -5.6]), add3(h, [1.5, -0.4, -6.4]), add3(sp0, [0.2, -0.7, 0]), null, 46, 0.015);
  }, { chip: 'AND THEN HE HICCUPED 🔥' });
  // 30. "The biggest hiccup of his life.": the fire races round and round up the tree; every bulb it passes lights up;
  //     it reaches the top: the star bursts into light. FWOOSH
  add(w('l14', 4) - 0.05, 'town', DARK, (T, t, u, S, C) => {
    R(S, T);
    darkFront(S, T, 'starry', { armR: [-2.6, 0, 0.35], armL: [-2.6, 0, -0.35] });
    const a = clamp((T - tSpin0) / (tSpin1 - tSpin0)), uh = easeIn(a) * 0.35 + a * 0.65;
    const star = clamp((T - tSpin1) / 0.25);
    S.tree.setLights(T > tSpin0 ? uh : 0, T, star);
    if (T > tSpin0 && T < tSpin1 + 0.1) for (let k = 0; k < 9; k++) { const uu = uh - k * 0.012; if (uu > 0) S.fire(S.spiral(uu, 0.6), T, tSpin0, { size: 2.6 - k * 0.22, cnt: 1, seed: k + 1 }); }
    if (T > tSpin0 && T < tSpin1 + 0.1) S.glow(S.spiral(uh, 0.8), 9, 0.9, 0, 0xffa040);
    S.power(0.25 * star);
    S.stars(S.starTop, T, tSpin1, { cnt: 18, dur: 1.2, spread: 10, size: 1.6 });
    S.burst(S.starTop, 4.0, clamp((T - tSpin1) / 0.5));
    S.word('FWOOSH!', add3(S.starTop, [0, -6, 6]), T, tSpin1, { size: 3.2, dur: 0.9, rise: 1 });
    // the camera climbs with the fire
    const cy = lerp(10, TREE_H - 2, ease(clamp((T - tSpin0) / (tSpin1 - tSpin0 + 0.2))));
    cam(C, T, u, [TRX + 8, cy - 4, 40], [TRX + 6, cy - 2, 36], [TRX, cy, TRZ], null, 52, 0.015, (x) => x);
  }, { chip: 'THE BIGGEST HICCUP OF HIS LIFE 🔥🎄' });
  // 31. "Nobody laughed after that.": the tree blazing with light, the crowd cheering, confetti; I hold Sparky up high;
  //     Bella's mouth falls open
  add(tSpin1 + 0.55, 'town', NIGHT, (T, t, u, S, C) => {
    R(S, T); S.setTime('dark', 'fest', clamp(t / 0.8)); S.sunAt(TRX, 0, 1.2, -40, 60); S.moonAt(TRX, 0, 0.35, 0.42);
    S.tree.setLights(1, T, 1); S.setLever(1); S.setCount('🎄', true);
    S.crowd.update(T, { mode: 'cheer', faceMix: (q) => 3 + (q.f % 3) });
    const me = atFront(S, T, 'hugeGrin', 'starry', { armR: [-2.9, 0, 0.3], armL: [-2.9, 0, -0.3], bob: Math.abs(Math.sin(T * 6)) * 0.15 });
    const cp = cupped(S, me);
    spk(S, cp[0], cp[1] + 0.08, cp[2], Math.PI * 0.25 - Math.PI, { arms: 1.2, flap: 0.6 + Math.sin(T * 14) * 0.4, wag: Math.sin(T * 9) * 0.5 }, 'proud');
    S.sparky.root.rotation.y = 0.3;
    S.confetti([EX, 14, EZ + 2], T, t > 0 ? T - t : T, { cnt: 80, dur: 3.5, speed: 7, up: 6, g: 3, size: 1.1, drag: 0.6, seed: 9 });
    S.word('YAY!', [EX + 7, 9, EZ + 4], T, ls('l15') + 0.1, { size: 1.3, dur: 0.8, rise: 0.4 });
    const h = head(S, me);
    cam(C, T, u, [h[0] + 4.0, h[1] - 1.0, h[2] - 5.6], [h[0] + 3.6, h[1] - 0.9, h[2] - 5.0], [h[0] + 0.6, h[1] + 0.6, h[2] + 0.5], null, 50, 0.012);
  }, { chip: 'NOBODY LAUGHED AFTER THAT 🎄✨' });

  // ======================= ANOTHER TOOTH =======================
  // 32. "Last night, I lost another tooth.": the garden at night, snow falling; I hold up my new tooth; Sparky on my shoulder
  add(le('l15') + 0.35, 'town', NIGHT, (T, t, u, S, C) => {
    R(S, T); night(S, MX, MZ, 0.25, 0.32);
    S.snow.at(T, [MX, 6, MZ + 4]);
    S.plots[MYPLOT].set('none');
    const me = S.put(S.me, MX - 0.3, MZ + 3.6, Math.PI + 0.25, { armR: [-2.55, 0, -0.3], armL: [-0.2, 0, -0.1] }, 'hugeGrin');
    const hp = S.hand(me, 'R', 2.2);
    S.tooth.visible = true; S.tooth.scale.setScalar(0.6); S.tooth.position.set(hp[0], hp[1] + 0.05, hp[2]); S.tooth.rotation.set(0, T, 0);
    S.glow(add3(hp, [0, 0.25, 0]), 1.2, 0.6 + 0.2 * Math.sin(T * 5), 0, 0xfff0c0);
    S.stars(add3(hp, [0, 0.3, 0]), T, w('l16', 5), { cnt: 6, dur: 0.8, spread: 0.6, size: 0.2 });
    const sh = shoulder(S, me, 'L');
    spk(S, sh[0], sh[1], sh[2], me.root.rotation.y, { look: 0.6, nod: -0.3, wag: Math.sin(T * 5) * 0.4, blink: blink(T) }, 'happy');
    const h = head(S, me);
    cam(C, T, u, fore(S, me, 7.0, 0.4, 1.0), fore(S, me, 6.2, 0.3, 0.9), [h[0] + 0.1, h[1] + 0.3, h[2]], null, 46, 0.01);
  }, { chip: 'LAST NIGHT 🌙', hud: pin('THE TOOTH GARDEN') });
  // 33. "I'm wishing for a friend for Sparky.": both of us at my plot, eyes shut, wishing; the soil starts to glow
  add(le('l16') + 0.25, 'town', NIGHT, (T, t, u, S, C) => {
    R(S, T); night(S, MX, MZ, 0.25, 0.32);
    S.snow.at(T, [MX, 6, MZ + 4]);
    S.plots[MYPLOT].set('none');
    S.plots[MYPLOT].soilM.emissiveIntensity = 0.1 + 0.6 * clamp((T - ls('l17')) / 1.2);
    const me = S.put(S.me, MX - 0.4, MZ + 3.0, Math.PI, KNEEL({ armR: [-1.5, 0, 0.62], armL: [-1.5, 0, -0.62], head: [0.05, 0, 0] }), 'shut', KY(0.72));
    spk(S, MX + 0.7, SOIL_Y + 0.12, MZ + 1.8, Math.PI + 0.3, { arms: 0.9, nod: 0.2 }, 'sleepy');
    S.stars(plotP(MYPLOT, 0.4), T, w('l17', 4), { cnt: 10, dur: 1.0, spread: 1.4, size: 0.25 });
    const h = head(S, me);
    cam(C, T, u, [MX + 3.0, h[1] + 0.2, MZ - 3.6], [MX + 2.5, h[1] + 0.1, MZ - 3.0], [MX + 0.1, h[1] - 1.1, MZ + 2.0], null, 44, 0.008);
  }, { chip: 'A FRIEND FOR SPARKY 💚' });
  // 34. "A small one.": Sparky's happy little hic: a tiny heart of fire; the plot sparkles; we pull back to the garden
  //     under the stars
  const tHeart = w('l17', 9) + 0.15;
  add(w('l17', 7) - 0.12, 'town', NIGHT, (T, t, u, S, C) => {
    R(S, T); night(S, MX, MZ + 10, Math.PI - 0.2, 0.3); S.keyAt(plotP(MYPLOT, 1.4), 6);
    S.snow.at(T, [MX, 8, MZ + 4]);
    S.plots[MYPLOT].set('none'); S.plots[MYPLOT].soilM.emissiveIntensity = 0.7 + 0.2 * Math.sin(T * 4);
    const me = S.put(S.me, MX - 0.4, MZ + 3.0, Math.PI, KNEEL({ armR: [-0.5, 0, 0.2], armL: [-0.5, 0, -0.2] }), T > tHeart ? 'laugh' : 'smile', KY(0.72));
    const hk = hicK(T, tHeart);
    const d = spk(S, MX + 0.7, SOIL_Y + 0.12, MZ + 1.8, Math.PI + 0.6, { hic: hk, arms: 0.5, wag: Math.sin(T * 5) * 0.4 }, hk > 0.3 ? 'hic' : 'happy');
    S.emo('❤️', add3(d.mouthAt(0.1), [0, 0.3, -0.2]), T, tHeart, { dur: 1.6, size: 0.45, rise: 1.4, wob: 0.1 });
    S.fire(add3(d.mouthAt(0.1), [0, 0, -0.1]), T, tHeart, { size: 0.3, dur: 0.3, cnt: 1, seed: 4 });
    S.word('hic!', add3(d.point(1), [0.3, 0.4, 0]), T, tHeart, { size: 0.3, dur: 0.6, rise: 0.15 });
    for (let k = 0; k < 4; k++) S.stars(plotP(MYPLOT, 0.4 + k * 0.3), T, ls('l17') + 1.6 + k * 0.6, { cnt: 6, dur: 1.0, spread: 1.4, size: 0.25, seed: k });
    void me;
    const pull = easeOut(clamp((T - tHeart - 0.2) / 2.6));
    cam(C, T, u, lerpV([MX + 2.4, 2.1, MZ - 2.6], [MX + 3, 11, MZ - 24], pull), null, lerpV([MX + 0.3, 1.2, MZ + 2.2], [MX, 2.5, MZ + 3], pull), null, 44, 0.008, () => 0);
  }, { chip: 'A SMALL ONE 🤏🐉' });

  return { shots };
}
