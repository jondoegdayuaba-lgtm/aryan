// Shot list for "In This Town - The Laundry Basket Kart" (Part 34). Bright Roblox style, cuts every 1-2.5 s, label chips
// and a location pin. Whoever wins the big hill race becomes mayor for a day. Last year Chad won (rockets) and banned
// recess. I built a kart out of a laundry basket, a skateboard and a pizza box. Chad blasted off; I rolled... and then the
// hill took over. At the bottom his rockets died and he flipped into the mud, right before the finish. I stopped, pulled
// him out, and we rolled over the line together. A tie. Two mayors: recess is back (twice as long), and free ice cream.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, clamp, noise1 } from '/src/lib.js';
import { makeRace, COURSE, hAt, RW, HH, S_START, S_CREST, S_BAKERY, S_MAIL, S_COW, S_TURN, S_MUD, S_FINISH, FIN_X, FIN_Z, MUD, STAND, POD,
  PLAY, HOME, DRIVE, TRUCK } from './sets.js';

export const makers = { race: () => makeRace() };
export const captionStyle = { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.35,
  emoji: { race: '🏁', hill: '⛰️', mayor: '👑', mayors: '👑', chad: '😎', "chad's": '😎', won: '🏆', law: '📜', recess: '🛝', forever: '😭', beat: '😤',
    kart: '🏎️', problem: '😬', built: '🔨', "mom's": '👩', laundry: '🧺', basket: '🧺', skateboard: '🛹', pizza: '🍕', spoiler: '🍕', rockets: '🚀',
    loser: '😏', three: '3️⃣', two: '2️⃣', one: '1️⃣', go: '🏁', blasted: '🚀', rolled: '🐢', steep: '⛰️', light: '🪶', flew: '💨', bakery: '🍩',
    mailman: '✉️', confused: '❓', cow: '🐄', turn: '↪️', caught: '😤', sputtered: '💨', flipped: '🙃', mud: '💩', finish: '🏁', screaming: '📣',
    stopped: '✋', stuck: '😣', crying: '😭', pulled: '🤝', together: '🤝', tie: '🤯', back: '🎉', twice: '✌️', ice: '🍦', cream: '🍦', free: '🍦',
    seats: '💺', building: '🔨' } };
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
    C.fov = fov; C.near = 0.3; C.far = 6000; C.updateProjectionMatrix();
  };
  const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const kick = (T, t0, amp, dur = 0.5) => { const a = T - t0; return a < 0 || a > dur ? 0 : amp * (1 - a / dur) ** 2; };
  const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const walkP = (T, rate = 8, amp = 0.55, x = {}) => ({ walk: T * rate, walkAmp: amp, ...x });
  const pin = (text, t0 = null) => (T) => ({ icon: '📍', text, pop: t0 != null && T >= t0 && T - t0 < 1 ? T - t0 : null });
  const CHEER = (T, ph = 0, x = {}) => ({ armR: [-2.7 + Math.sin(T * 9 + ph) * 0.2, 0, 0.42], armL: [-2.7 + Math.sin(T * 9 + ph + 1) * 0.2, 0, -0.42], bob: Math.abs(Math.sin(T * 7 + ph)) * 0.3, ...x });
  const DRV = (x = {}) => ({ armR: [-1.15, 0, 0.14], armL: [-1.15, 0, -0.14], ...x });       // hands on the rim / the wheel
  const SAD = (x = {}) => ({ armR: [0.1, 0, -0.05], armL: [0.1, 0, 0.05], head: [0.3, 0, 0], ...x });
  const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const up = (p, d) => [p[0], p[1] + d, p[2]];
  const side = (s, lane, h = 0) => { const p = COURSE.side(s, lane); return [p[0], p[1] + h, p[2]]; };
  const R = (S, T, mood = 0) => { S.reset(); S.setMood(mood); S.tick(T); };
  const shots = [];
  const add = (start, set, fx, run, extra = {}) => shots.push({ start, set, fx, run, ...extra });
  const DAY = { exposure: 1.02, bloom: [0.35, 0.5, 0.86], vignette: 0.2, sat: 1.2 };
  const HOT = { exposure: 1.04, bloom: [0.5, 0.55, 0.8], vignette: 0.28, sat: 1.25 };
  const GOLD = { exposure: 1.04, bloom: [0.5, 0.55, 0.8], vignette: 0.3, sat: 1.22 };
  const RULE = 'WIN THE RACE = MAYOR FOR A DAY 🏁';
  const [PX, PZ] = POD;
  const CRATE_Y = 2.2;

  // ======================= THE RULE =======================
  // 1. "In this town, whoever wins": last year's race, from above and behind: three karts plunge down the hill, the town below
  add(0, 'race', DAY, (T, t, u, S, C) => {
    R(S, T); const s0 = S_CREST + 70 + 24 * T; S.light(COURSE.at(s0).x, COURSE.at(s0).z, 2);
    [[0, 0.6], [-6, -3.0], [-11, 3.2]].forEach(([ds, lane], i) => { const k = S.kOld[i]; S.kart(k, s0 + ds, lane); S.ride(S.racers[i], k, DRV({ lean: 0.3 }), ['determined', 'grin', 'yell'][i], 'seat'); S.puff(side(s0 + ds - 2.6, lane, 0.4), T, T - 0.3 - i * 0.1, { cnt: 2, dur: 0.6, size: 1.2, color: 0xe8dcc0, op: 0.6 }); });
    S.crowdLook(T, 'cheer', [COURSE.at(s0).x, COURSE.at(s0).z], (p) => p.zone === 'hill');
    cam(C, T, u, side(s0 - 18, 5, 11), side(s0 - 12, 4, 9.5), side(s0 + 45, 0, -14), side(s0 + 50, 0, -16), 52, 0.05);
  }, { chip: RULE });
  // 2. "the big hill race": the finish line: number 4 crosses it; the flag, the grandstand, confetti
  const tWin = 2.05;
  add(w('l01', 6) - 0.1, 'race', HOT, (T, t, u, S, C) => {
    R(S, T); S.light(FIN_X, FIN_Z, 2);
    const s = S_FINISH + 28 * (T - tWin);
    [[0, 0.5], [-8, -2.8], [-13, 3.0]].forEach(([ds, lane], i) => { const k = S.kOld[i]; S.kart(k, s + ds, lane); S.ride(S.racers[i], k, i === 0 && T > tWin ? CHEER(T, 0, { bob: 0 }) : DRV({ lean: 0.3 }), i === 0 ? (T > tWin ? 'hugeGrin' : 'determined') : 'yell', 'seat'); });
    S.crowdLook(T, 'cheer', [FIN_X, FIN_Z], (p) => p.zone !== 'start' && p.zone !== 'hill');
    S.confetti([FIN_X, 11, FIN_Z], T, tWin, { cnt: 80, dur: 1.6, speed: 7, up: 4, g: 4, drag: 1.4, size: 1.2, seed: 3 });
    cam(C, T, u, side(S_FINISH + 6, -RW - 4, 1.6), side(S_FINISH + 5, -RW - 4, 1.9), side(S_FINISH - 6, 0, 1.8), side(S_FINISH - 2, 0, 2.2), 50, 0.02);
  }, { chip: RULE });
  // 3. "becomes mayor for a day.": the winner on the town hall steps behind the podium: a sash, confetti, the crowd
  add(w('l01', 10) - 0.1, 'race', HOT, (T, t, u, S, C) => {
    R(S, T); S.light(PX, PZ, 1.4);
    S.put(S.kids[0], PX, PZ - 1.4, 0, { armR: [-2.6 + Math.sin(T * 9) * 0.15, 0, 0.55], armL: [-0.2, 0, -0.1], bob: 0.1 * Math.abs(Math.sin(T * 7)) }, 'starry', CRATE_Y); S.sashKid.visible = true;
    S.put(S.ann, PX - 3.6, PZ - 0.2, 0.4, { armR: [-2.6, 0, -0.3], armL: [-0.3, 0, 0.2] }, 'happy');
    S.town.visible = true; S.town.update(T, { mode: 'cheer', look: [PX, PZ] });
    S.confetti([PX, 14, PZ + 2], T, w('l01', 10), { cnt: 80, dur: 2.0, speed: 6, up: 2, g: 3, drag: 1.4, size: 1.1, seed: 7 });
    cam(C, T, u, [PX + 3.0, 4.8, PZ + 13.5], [PX + 2.0, 5.0, PZ + 10.5], [PX, 5.0, PZ], null, 46, 0.015);
  }, { chip: RULE, hud: pin('TOWN HALL', w('l01', 10)) });

  // ======================= LAST YEAR =======================
  // 4. "Last year, Chad won.": the golden kart, rockets roaring, over the line; Chad, one arm up, sunglasses
  add(ls('l02') - 0.12, 'race', HOT, (T, t, u, S, C) => {
    R(S, T); S.light(FIN_X, FIN_Z, 2);
    const s = S_FINISH - 12 + 26 * t;
    S.kart(S.kChad, s, 0.5); S.flame(S.kChad, 1.2, T); S.ride(S.chadH, S.kChad, { armR: [-2.8, 0, -0.3], armL: [-1.15, 0, -0.14], lean: -0.1 }, 'smug'); S.shadesChad.visible = true;
    S.smoke(side(s - 6, 0.5, 1.8), T, T - 0.4, { cnt: 5, dur: 0.8, size: 2.4, color: 0xd8d8de, op: 0.7 });
    S.crowdLook(T, 'cheer', [FIN_X, FIN_Z], (p) => p.zone === 'stand' || p.zone === 'far');
    S.confetti([FIN_X, 11, FIN_Z], T, ls('l02') + 0.3, { cnt: 60, dur: 1.4, speed: 6, up: 3, g: 4, drag: 1.4, seed: 5 });
    const P = COURSE.at(s);
    cam(C, T, u, side(s - 7, -15, 3.0), side(s + 1, -14, 3.0), [P.x, P.y + 2.4, P.z], null, 48, 0.03);
  }, { chip: 'LAST YEAR: CHAD WON 🏆' });
  // 5. "And his first law?": Mayor Chad (crown, sash) behind the podium; a finger up; push in
  add(w('l02', 4) - 0.1, 'race', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(PX, PZ, 1.4);
    S.put(S.chadCrown, PX, PZ - 1.4, 0, { armR: [-2.5, 0, -0.15], armL: [-1.0, 0, -0.1], lean: 0.1 }, 'smug', CRATE_Y); S.sashChad.visible = true;
    S.town.visible = true; S.town.update(T, { mode: 'idle', look: [PX, PZ] });
    cam(C, T, u, [PX - 1.0, 4.4, PZ + 11], [PX - 0.6, 5.4, PZ + 8.0], [PX, 5.2, PZ - 1.4], [PX, 5.8, PZ - 1.4], 46, 0.012);
  }, { chip: 'MAYOR CHAD 👑' });
  // 6. "No more recess. Forever!": he slams the podium and points; the crowd gasps
  add(ls('c0') - 0.12, 'race', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(PX, PZ, 1.4);
    const slam = w('c0', 2), up_ = T > slam - 0.15 && T < slam + 0.1;
    S.put(S.chadCrown, PX, PZ - 1.4, 0, T < w('c0', 3) - 0.05 ? { armR: up_ ? [-2.6, 0, -0.1] : [-1.3, 0, -0.1], armL: [-1.3, 0, 0.1], lean: 0.25 } : { armR: [-1.6, 0, 0.05], armL: [-2.7, 0, 0.3], lean: 0.15 },
      talk(T, 'c0', 'yell', 'evil'), CRATE_Y + kick(T, slam, 0.15, 0.25)); S.sashChad.visible = true;
    S.word('BONK!', [PX + 1.7, 5.4, PZ + 0.8], T, slam, { size: 0.6, dur: 0.5, rise: 0.3 });
    cam(C, T, u, [PX + 1.4, 6.0, PZ + 6.4], [PX + 1.1, 6.0, PZ + 5.6], [PX, 5.8, PZ - 1.4], null, 46, 0.012 + kick(T, slam, 0.15, 0.3));
  }, { chip: 'MAYOR CHAD 👑' });
  // 7. "Forever!": the school gate: NO RECESS; sad kids, an empty playground
  add(w('c0', 3) - 0.1, 'race', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(PLAY[0], PLAY[1] + 6, 1.4);
    const fz = PLAY[1] + 7.5;
    [[56.6, 1.4, 'sob', 0.35], [58.2, 2.4, 'teary', 0.15], [61.9, 2.3, 'worried', -0.15], [63.5, 1.3, 'sob', -0.35]].forEach(([x, dz, f, ry], i) =>
      S.put(S.kids[i], x, fz + dz, ry + Math.sin(T * 1.3 + i) * 0.05, SAD({ armR: i % 2 ? [-1.2, 0, 0.3] : [0.1, 0, -0.05], head: [0.35, 0, 0] }), f));
    S.emo('😭', [56.6, 4.2, fz + 1.6], T, w('c0', 3) + 0.1, { size: 0.8, dur: 1.2, rise: 1.2 });
    S.emo('😭', [63.5, 4.2, fz + 1.6], T, w('c0', 3) + 0.4, { size: 0.8, dur: 1.2, rise: 1.2, seed: 3 });
    cam(C, T, u, [60, 3.3, fz + 18], [60, 3.2, fz + 16], [60, 2.5, fz + 1], null, 50, 0.012);
  }, { chip: 'NO RECESS. FOREVER. 😭' });

  // ======================= THIS YEAR =======================
  const [GX, GZ] = [HOME[0] + 17, HOME[1] - 2];
  // 8. "So this year, I was going to beat him.": me by the race poster on our garage; I punch my palm
  add(ls('l03') - 0.12, 'race', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(GX, GZ, 1.4);
    const tb = w('l03', 7), punch = T > tb - 0.05 && T < tb + 0.25;
    S.put(S.me, GX + 7.6, GZ - 1.6, Math.PI / 2 - 0.25, punch ? { armR: [-1.6, 0, 0.55], armL: [-1.5, 0, -0.55] } : { armR: [-1.0, 0, 0.3], armL: [-1.4, 0, -0.6] }, T < tb - 0.3 ? 'serious' : 'determined');
    S.word('BONK!', [GX + 8.2, 3.6, GZ - 0.6], T, tb, { size: 0.5, dur: 0.45, rise: 0.2 });
    cam(C, T, u, [GX + 17.5, 3.0, GZ - 0.2], [GX + 15.0, 3.1, GZ - 0.5], [GX + 6.8, 3.3, GZ - 2.0], null, 46, 0.012 + kick(T, tb, 0.08, 0.3));
  }, { chip: 'THIS YEAR: BEAT CHAD 😤', hud: pin('MY HOUSE', ls('l03')) });
  // 9. "Only problem? I didn't have a kart.": the empty driveway; a shrug; a tumbleweed rolls by
  add(w('l03', 9) - 0.12, 'race', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(DRIVE[0], DRIVE[1], 1.4);
    const shrug = T > w('l03', 9) + 0.1;
    S.put(S.me, DRIVE[0], DRIVE[1] + 2, 0, shrug ? { armR: [-0.35, 0, 0.75], armL: [-0.35, 0, -0.75], head: [0, 0, 0.16] } : {}, T < w('l03', 11) ? 'nervousGrin' : 'annoyed');
    const tw = w('l03', 13) - 0.15, k = clamp((T - tw) / 1.7);
    if (k > 0 && k < 1) { S.tumble.visible = true; const x = lerp(DRIVE[0] - 5, DRIVE[0] + 5, k); S.tumble.position.set(x, 0.9 + Math.abs(Math.sin(k * 9)) * 0.5, DRIVE[1] - 2.5); S.tumble.rotation.set(0, 0, -k * 12); }
    cam(C, T, u, [DRIVE[0] + 0.6, 3.2, DRIVE[1] + 13], [DRIVE[0] + 0.4, 3.0, DRIVE[1] + 11.5], [DRIVE[0], 2.3, DRIVE[1] + 2], null, 48, 0.01);
  }, { chip: 'PROBLEM: NO KART 😬' });
  // 10. "So I built one.": a cartoon fight-cloud of building: dust, flying tools, sparks
  add(ls('l04') - 0.12, 'race', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(DRIVE[0], DRIVE[1], 1.4);
    const c0 = [DRIVE[0], 1.8, DRIVE[1] + 1];
    S.put(S.me, DRIVE[0] + 0.4, DRIVE[1] + 1, -0.3, { armR: [-2.4 + Math.abs(Math.sin(T * 18)) * 1.6, 0, 0.2], lean: 0.3, legL: [-0.4, 0, 0], legR: [0.3, 0, 0] }, 'determined'); S.hammer.visible = true;
    for (let k = 0; k < 7; k++) S.puff(add3(c0, [Math.sin(k * 2.1) * 0.6, 0, 0]), T, ls('l04') - 0.3 + k * 0.14, { cnt: 8, dur: 0.6, size: 3.2, spread: 2.0, rise: 0.6, color: 0xf0eadc, seed: k + 1 });
    for (let k = 0; k < 3; k++) S.tools(add3(c0, [0, 1, 0]), T, ls('l04') + k * 0.25, { cnt: 4, dur: 0.8, speed: 7, up: 7, g: 16, size: 1.4, seed: k + 3 });
    S.sparks(add3(c0, [0.5, 0.6, 0.4]), T, ls('l04') + 0.2, { cnt: 14, dur: 0.5, speed: 6, up: 4, g: 10, seed: 2 });
    S.word('BONK!', add3(c0, [-1.4, 2.6, 0.5]), T, w('l04', 2), { size: 0.8, dur: 0.5 });
    cam(C, T, u, [DRIVE[0] + 1.5, 3.0, DRIVE[1] + 11], [DRIVE[0] + 1.2, 3.0, DRIVE[1] + 9.5], add3(c0, [0, 0.6, 0]), null, 50, 0.04);
  }, { chip: 'BUILDING A KART 🔨' });
  // 11. "Mom's laundry basket,": the basket drops onto the driveway, THUNK; Mom, in the doorway, gasps
  add(w('l04', 4) - 0.1, 'race', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(DRIVE[0] - 6, DRIVE[1] - 4, 1.4);
    const tl = w('l04', 5) - 0.05, k = clamp((T - (tl - 0.45)) / 0.45);
    S.partBasket.visible = true; S.partBasket.position.set(DRIVE[0], lerp(9, 0, k * k) + kick(T, tl, 0.25, 0.3), DRIVE[1] + 1); S.partBasket.rotation.set(0, 0.3 + (1 - k) * 1.2, 0);
    S.put(S.mom, HOME[0], HOME[1] + 1.6, 0.35, T > tl - 0.1 ? { armR: [-2.0, 0, 0.9], armL: [-2.0, 0, -0.9] } : { armR: [-0.4, 0, -0.1] }, T > tl - 0.1 ? 'shock' : 'neutral', 0.95);
    S.put(S.me, DRIVE[0] + 3.0, DRIVE[1] + 1.8, -0.9, T > tl ? { armR: [-2.6, 0, -0.3], armL: [-2.6, 0, 0.3] } : {}, T > tl ? 'hugeGrin' : 'gasp');
    S.word('THUNK!', [DRIVE[0] - 0.6, 2.6, DRIVE[1] + 2], T, tl, { size: 0.9, dur: 0.6 });
    S.dust([DRIVE[0], 0.4, DRIVE[1] + 1], T, tl, { cnt: 8, dur: 0.6, size: 1.4, spread: 2.2 });
    cam(C, T, u, [DRIVE[0] + 4.5, 3.4, DRIVE[1] + 14], [DRIVE[0] + 4, 3.2, DRIVE[1] + 13], [DRIVE[0] - 5, 2.6, DRIVE[1] - 3], null, 50, 0.012 + kick(T, tl, 0.08, 0.3));
  }, { chip: 'BUILDING A KART 🔨' });
  // 12. "my skateboard,": the board rolls in; the basket drops onto it
  add(w('l04', 7) - 0.1, 'race', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(DRIVE[0], DRIVE[1], 1.4);
    const tin = w('l04', 8), k = clamp((T - (tin - 0.4)) / 0.45), xb = lerp(DRIVE[0] + 9, DRIVE[0], easeOut(k));
    S.partBoard.visible = true; S.partBoard.position.set(xb, 0, DRIVE[1] + 1); S.partBoard.rotation.set(0, Math.PI / 2 + 0.3 - 0.3 * k + Math.PI / 2 * 0, 0); S.partBoard.rotation.y = 0.3; S.partBoard.userData.wheels.forEach((wl) => { wl.rotation.x = xb * 2.2; });
    const td = tin + 0.25, kd = clamp((T - (td - 0.25)) / 0.25);
    S.partBasket.visible = true; S.partBasket.position.set(DRIVE[0], lerp(2.6, 0.95, kd * kd) + kick(T, td, 0.15, 0.25), DRIVE[1] + 1); S.partBasket.rotation.set(0, 0.3, 0);
    S.word('THUNK!', [DRIVE[0] + 0.5, 2.6, DRIVE[1] + 2], T, td, { size: 0.6, dur: 0.45 });
    cam(C, T, u, [DRIVE[0] - 1.2, 1.5, DRIVE[1] + 8.5], [DRIVE[0] - 1.0, 1.6, DRIVE[1] + 8.0], [DRIVE[0] + 0.5, 1.1, DRIVE[1] + 1], null, 50, 0.012);
  }, { chip: 'BUILDING A KART 🔨' });
  // 13. "and a pizza box for a spoiler.": the pizza box lands on the back... and there it is. TURBO. Me in it, thumbs up.
  add(w('l04', 9) - 0.1, 'race', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(DRIVE[0], DRIVE[1], 1.4);
    const tp = w('l04', 12), tdone = w('l04', 15);
    if (T < tdone) {
      S.partBoard.visible = true; S.partBoard.position.set(DRIVE[0], 0, DRIVE[1] + 1); S.partBoard.rotation.set(0, 0.3, 0);
      S.partBasket.visible = true; S.partBasket.position.set(DRIVE[0], 0.95, DRIVE[1] + 1); S.partBasket.rotation.set(0, 0.3, 0);
      const k = clamp((T - (tp - 0.35)) / 0.35); S.partPizza.visible = true;
      const bp = new THREE.Vector3(0, 3.5, -2.2).applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.3);
      S.partPizza.position.set(DRIVE[0] + bp.x, lerp(8, bp.y, k * k), DRIVE[1] + 1 + bp.z); S.partPizza.rotation.set(-0.18 + (1 - k) * 3, 0.3, 0);
      S.word('THUNK!', [DRIVE[0] - 1.5, 4.4, DRIVE[1]], T, tp, { size: 0.6, dur: 0.45 });
    } else {
      S.place(S.kMe, DRIVE[0], DRIVE[1] + 1, 0.3);
      S.ride(S.me, S.kMe, { armR: [-2.3, 0, 0.6], armL: [-1.15, 0, -0.14] }, 'proud');
      S.burst([DRIVE[0], 2.6, DRIVE[1] + 2], 6, T < tdone + 0.5 ? 1 - (T - tdone) / 0.5 : 0, T);
      S.stars([DRIVE[0], 2.6, DRIVE[1] + 1.5], T, tdone, { cnt: 14, dur: 0.9, spread: 3.4, size: 0.7, seed: 4 });
    }
    cam(C, T, u, [DRIVE[0] + 4.4, 3.6, DRIVE[1] + 10.5], [DRIVE[0] + 2.8, 3.1, DRIVE[1] + 9.0], [DRIVE[0], 1.8, DRIVE[1] + 0.5], null, 50, 0.012);
  }, { chip: (T) => (T < w('l04', 15) ? 'BUILDING A KART 🔨' : 'MY KART: TURBO 🧺') });

  // ======================= RACE DAY =======================
  const ME_L = 3.2, CH_L = -3.2;
  const startScene = (S, T, opts = {}) => {
    S.kart(S.kMe, opts.sMe ?? S_START, ME_L); S.ride(S.meH, S.kMe, DRV(opts.mePose ?? {}), opts.meFace ?? 'determined');
    S.kart(S.kChad, opts.sChad ?? S_START, CH_L); S.ride(S.chadH, S.kChad, DRV(opts.chadPose ?? {}), opts.chadFace ?? 'smug'); S.shadesChad.visible = true;
    S.crowdLook(T, opts.crowd ?? 'cheer', [COURSE.at(S_START).x, COURSE.at(S_START).z], (p) => p.zone === 'start');
  };
  // 14. "Chad's kart had rockets.": the start line; the golden kart; the rockets light up
  add(ls('l05') - 0.12, 'race', HOT, (T, t, u, S, C) => {
    R(S, T); const P = COURSE.at(S_START); S.light(P.x, P.z, 1.6);
    const tr = w('l05', 3) - 0.05;
    startScene(S, T, { chadFace: T > tr ? 'smug' : 'smirk', crowd: T > tr ? 'gasp' : 'cheer' });
    S.flame(S.kChad, clamp((T - tr) / 0.25) * 1.1, T);
    const nz = side(S_START - 4.2, CH_L, 1.9); S.smoke(nz, T, tr, { cnt: 10, dur: 0.9, size: 2.4, spread: 2.2, color: 0xd8d8de, op: 0.8 });
    S.word('WHOOSH!', side(S_START - 5, CH_L - 1, 3.4), T, tr + 0.05, { size: 0.7, dur: 0.6 });
    cam(C, T, u, side(S_START - 12, CH_L - 2.6, 4.2), side(S_START - 11, CH_L - 2.4, 4.0), side(S_START - 0.8, CH_L + 0.6, 1.9), null, 48, 0.012 + kick(T, tr, 0.06, 0.4));
  }, { chip: "CHAD'S KART = ROCKETS 🚀", hud: pin('THE BIG HILL', ls('l05')) });
  // 15. "Nice basket, loser.": Chad, close: sunglasses, a smirk, a thumb at my kart
  add(ls('c1') - 0.1, 'race', HOT, (T, t, u, S, C) => {
    R(S, T); const P = COURSE.at(S_START); S.light(P.x, P.z, 1.6);
    startScene(S, T, { chadPose: { armL: [-1.4, 0, 0.75], head: [0, 0.35, 0] }, chadFace: talk(T, 'c1', 'grin', 'smug') }); S.flame(S.kChad, 0.7, T);
    const h = S.headAt(S.chadH, 0);
    cam(C, T, u, side(S_START + 6.8, CH_L + 2.4, 3.9), side(S_START + 6.0, CH_L + 2.1, 3.8), [h[0], h[1] - 0.35, h[2]], null, 44, 0.01);
  }, { chip: "CHAD'S KART = ROCKETS 🚀" });
  // 16. (me, glaring back)
  add(w('c1', 2) + 0.25, 'race', HOT, (T, t, u, S, C) => {
    R(S, T); const P = COURSE.at(S_START); S.light(P.x, P.z, 1.6);
    startScene(S, T, { mePose: { head: [0.05, -0.45, 0] }, meFace: 'annoyed' }); S.flame(S.kChad, 0.7, T);
    const h = S.headAt(S.meH, 0);
    cam(C, T, u, side(S_START + 6.4, ME_L - 2.6, 3.8), null, [h[0], h[1] - 0.35, h[2]], null, 44, 0.01);
  }, { chip: "CHAD'S KART = ROCKETS 🚀" });
  // 17. "Three! Two! One! GO!": the announcer on his stand, the flag high... down
  add(ls('a0') - 0.12, 'race', HOT, (T, t, u, S, C) => {
    R(S, T); const P = COURSE.at(S_START); S.light(P.x, P.z, 1.6);
    startScene(S, T, { crowd: 'idle' }); S.flame(S.kChad, 0.8, T);
    const go = w('a0', 3), st = S.annStand;
    const fl = T < go - 0.05 ? [-2.9, 0, 0.25] : [lerp(-2.9, -0.6, easeOut(clamp((T - go + 0.05) / 0.18))), 0, 0.25];
    S.put(S.ann, st[0], st[2], Math.PI / 2 + 0.2, { armL: fl, armR: [-2.0, 0, 0.35], lean: T > go ? 0.2 : 0 }, talk(T, 'a0', 'yell', 'serious'), st[1]);
    S.micAnn.visible = true; S.flagGreen.visible = true;
    ['3', '2', '1', 'GO!'].forEach((x, i) => S.word(x, [st[0] - 0.9, st[1] + 5.6, st[2] - 1.6], T, w('a0', i), { size: i === 3 ? 1.5 : 1.25, dur: i === 3 ? 0.8 : 0.34, rise: 0.2 }));
    cam(C, T, u, [st[0] + 11, st[1] + 1.2, st[2] - 6.5], [st[0] + 10, st[1] + 1.3, st[2] - 6.0], [st[0] + 0.3, st[1] + 4.4, st[2]], null, 48, 0.012 + kick(T, go, 0.1, 0.3));
  }, { chip: 'THE BIG HILL RACE 🏁' });
  // 18. "Chad blasted off.": rockets at full blast; he's gone; I'm in his dust
  const tGo = w('a0', 3);
  const tBlast = w('l06', 1) - 0.25;
  add(ls('l06') - 0.3, 'race', HOT, (T, t, u, S, C) => {
    R(S, T); const P = COURSE.at(S_START); S.light(P.x, P.z - 10, 2);
    const a = Math.max(0, T - tBlast);
    startScene(S, T, { sChad: S_START + 22 * a * a, meFace: a > 0.45 ? 'tired+dirt' : a > 0 ? 'gasp' : 'determined', chadFace: 'laugh', crowd: 'cheer' });
    S.flame(S.kChad, a > 0 ? 1.5 : 0.9, T);
    for (let k = 0; k < 6; k++) S.dust(side(S_START - 1, ME_L - 1.5, 1.2), T, tBlast + 0.15 + k * 0.18, { cnt: 7, dur: 0.9, size: 3.4, spread: 2.6, rise: 0.5, seed: k + 2 });
    if (a > 0) S.smoke(side(S_START + 22 * a * a - 5, CH_L, 1.6), T, T - 0.3, { cnt: 4, dur: 0.6, size: 2.2, color: 0xe8e0d0 });
    S.word('WHOOSH!', side(S_START + 8, CH_L, 4.2), T, tBlast + 0.35, { size: 0.9, dur: 0.6 });
    cam(C, T, u, side(S_START + 13, 6.5, 1.9), side(S_START + 13, 6.2, 2.0), side(S_START + 1, -0.5, 1.8), side(S_START + 3, -1.0, 1.7), 52, 0.03 + kick(T, tBlast + 0.5, 0.15, 0.5));
  }, { chip: 'THE BIG HILL RACE 🏁' });
  // 19. "I... rolled.": the dust clears; my basket creeps over the line; the crowd laughs
  add(w('l06', 3) - 0.1, 'race', HOT, (T, t, u, S, C) => {
    R(S, T); const P = COURSE.at(S_START); S.light(P.x, P.z - 6, 1.6);
    const s = S_START + 0.55 * t * t;
    S.kart(S.kMe, s, ME_L); S.ride(S.meH, S.kMe, DRV({ lean: -0.05 }), 'annoyed+dirt');
    S.crowdLook(T, 'laugh', [P.x, P.z], (p) => p.zone === 'start');
    S.dust(side(S_START, ME_L, 1.4), T, w('l06', 3) - 0.5, { cnt: 8, dur: 1.4, size: 3.6, spread: 3.2, rise: 0.5, op: 0.5, seed: 9 });
    cam(C, T, u, side(S_START + 11.5, ME_L - 1.8, 2.8), side(S_START + 10.8, ME_L - 1.6, 2.7), side(s, ME_L, 1.9), null, 46, 0.01);
  }, { chip: 'THE BIG HILL RACE 🏁' });
  // 20. "But the hill is really steep.": over the crest: the road drops away to the town far below
  add(ls('l07') - 0.1, 'race', DAY, (T, t, u, S, C) => {
    R(S, T); const s = S_CREST + 2 + 3 * t + 3.2 * t * t; const P = COURSE.at(s); S.light(P.x, P.z - 20, 2.4);
    S.kart(S.kMe, s, ME_L * 0.3); S.ride(S.meH, S.kMe, DRV({ lean: -0.15, head: [0.25, 0, 0] }), t > 0.6 ? 'scared' : 'gasp');
    cam(C, T, u, side(s - 8.5, ME_L * 0.3 + 0.4, 8.6), side(s - 7.4, ME_L * 0.3 + 0.3, 8.0), side(s + 70, 0, 0), side(s + 70, 0, -4), 56, 0.015);
  }, { chip: 'THE HILL = REALLY STEEP ⛰️' });
  // 21. "And laundry baskets are really light.": flat out down the hill, from the front: screaming... then loving it
  add(w('l07', 6) - 0.1, 'race', HOT, (T, t, u, S, C) => {
    R(S, T); const s = S_CREST + 40 + 14 * t + 7 * t * t; const P = COURSE.at(s); S.light(P.x, P.z, 2);
    const fun = T > w('l07', 11) - 0.15;
    S.kart(S.kMe, s, 0.4, { roll: Math.sin(T * 13) * 0.04 }); S.ride(S.meH, S.kMe, fun ? CHEER(T, 0, { bob: 0, lean: -0.1 }) : DRV({ lean: -0.25, head: [-0.15, 0, 0] }), fun ? 'hugeGrin' : 'yell');
    S.dust(side(s - 3, 0.4, 0.5), T, T - 0.25, { cnt: 3, dur: 0.5, size: 1.6, op: 0.5 });
    cam(C, T, u, side(s + 9.5, 1.8, 2.9), side(s + 8.2, 1.4, 2.7), side(s, 0.4, 2.2), null, 50, 0.06);
  }, { chip: 'BASKET = SUPER LIGHT 💨' });
  // 22. "I flew past the bakery.": the baker spins; the donuts fly
  add(ls('l08') - 0.1, 'race', DAY, (T, t, u, S, C) => {
    R(S, T); const P = COURSE.at(S_BAKERY); S.light(P.x, P.z, 1.6);
    const tp = w('l08', 4) - 0.1, s = S_BAKERY + 36 * (T - tp);
    S.kart(S.kMe, s, -1.2); S.ride(S.meH, S.kMe, CHEER(T, 0, { bob: 0 }), 'hugeGrin');
    S.bakery.updateMatrixWorld(true); const bp = S.bakery.localToWorld(new THREE.Vector3(-2, 0, 3.0)); const bry = S.bakeryAt[3];
    const spin = T > tp ? easeOut(clamp((T - tp) / 0.7)) * Math.PI * 4 : 0;
    S.put(S.baker, bp.x, bp.z, bry + spin, T > tp ? { armR: [-2.6, 0, -0.8], armL: [-2.6, 0, 0.8] } : { armR: [-1.4, 0, 0.3] }, T > tp ? 'dizzy' : 'happy', bp.y);
    if (T < tp) S.donutTray.visible = true;
    S.donuts(up([bp.x, bp.y, bp.z], 3.2), T, tp, { cnt: 8, dur: 1.2, speed: 4, up: 6, g: 12, seed: 4 });
    S.puff(up([bp.x, bp.y, bp.z], 2.0), T, tp + 0.05, { cnt: 10, dur: 0.8, size: 2.2, spread: 2.4, color: 0xffffff, op: 0.9 });
    S.word('WHOOSH!', side(S_BAKERY + 2, 0, 4.5), T, tp, { size: 0.8, dur: 0.5 });
    cam(C, T, u, side(S_BAKERY - 4, RW + 7, 3.4), side(S_BAKERY - 3, RW + 6.5, 3.4), side(S_BAKERY + 1, -RW - 9, 3.2), null, 50, 0.015);
  }, { chip: 'BASKET = SUPER LIGHT 💨', hud: pin('THE BAKERY', ls('l08')) });
  // 23. "The mailman.": letters everywhere
  add(w('l08', 5) - 0.08, 'race', DAY, (T, t, u, S, C) => {
    R(S, T); const P = COURSE.at(S_MAIL); S.light(P.x, P.z, 1.4);
    const tp = w('l08', 6) - 0.05, s = S_MAIL + 1 + 38 * (T - tp);
    S.kart(S.kMe, s, 1.2); S.ride(S.meH, S.kMe, CHEER(T, 0, { bob: 0 }), 'hugeGrin');
    const mp = side(S_MAIL + 1.5, RW + 3.0), spin = T > tp ? easeOut(clamp((T - tp) / 0.6)) * Math.PI * 3 : 0;
    S.put(S.mail, mp[0], mp[2], P.ry + Math.PI / 2 * 0 - Math.PI / 2 + spin, T > tp ? { armR: [-2.7, 0, -0.5], armL: [-2.7, 0, 0.5] } : {}, T > tp ? 'shock' : 'neutral', mp[1]); S.mailBag.visible = true;
    S.letters(up(mp, 3.0), T, tp, { cnt: 14, dur: 1.2, speed: 5, up: 6, g: 6, drag: 1.5, size: 2.4, seed: 6 });
    cam(C, T, u, side(S_MAIL - 2, -RW - 4, 2.8), side(S_MAIL - 1.5, -RW - 4, 2.8), side(S_MAIL + 1.5, RW + 2.5, 2.4), null, 48, 0.015);
  }, { chip: 'BASKET = SUPER LIGHT 💨' });
  // 24. "A very confused cow.": its head follows me all the way past. MOO?
  add(w('l08', 7) - 0.08, 'race', DAY, (T, t, u, S, C) => {
    R(S, T); const P = COURSE.at(S_COW); S.light(P.x, P.z, 1.6);
    const tp = w('l08', 9), s = S_COW + 30 * (T - tp);
    S.kart(S.kMe, s, -0.5); S.ride(S.meH, S.kMe, CHEER(T, 0, { bob: 0 }), 'laugh');
    const cp = S.cowAt; S.cow.visible = true; const cry = face(cp[0], cp[2], P.x, P.z); S.cow.position.set(cp[0], cp[1], cp[2]); S.cow.rotation.set(0, cry, 0);
    const kp = COURSE.at(s); const ang = Math.atan2(kp.x - cp[0], kp.z - cp[2]) - cry;
    S.cow.userData.head.rotation.set(Math.sin(T * 9) * 0.03, clamp(ang, -1.2, 1.2), 0.25 * Math.sin(Math.min(1, Math.max(0, T - tp)) * 3));
    S.word('MOO?', up(cp, 7.6), T, w('l08', 10) + 0.05, { size: 0.9, dur: 0.9, rise: 0.4 });
    S.emo('❓', up(cp, 6.2), T, w('l08', 9) + 0.2, { size: 0.9, dur: 1.2, rise: 1.4 });
    cam(C, T, u, side(S_COW + 2.5, -RW - 4, 2.2), side(S_COW + 2.0, -RW - 3.6, 2.2), up(cp, 3.2), null, 46, 0.012);
  }, { chip: 'BASKET = SUPER LIGHT 💨' });
  // 25. "And at the last turn,": from above: Chad in front, me on the inside line, drifting
  add(ls('l09') - 0.12, 'race', HOT, (T, t, u, S, C) => {
    R(S, T); const P = COURSE.at(S_TURN); S.light(P.x, P.z, 2.2);
    const sc = S_TURN - 6 + 30 * t, sm_ = S_TURN - 17 + 34 * t;
    S.kart(S.kChad, sc, 2.4); S.flame(S.kChad, 1.1, T); S.ride(S.chadH, S.kChad, DRV(), 'smug'); S.shadesChad.visible = true;
    S.kart(S.kMe, sm_, -2.4, { yaw: -0.3 }); S.ride(S.meH, S.kMe, DRV({ lean: 0.2 }), 'determined');
    S.dust(side(sm_ - 2.5, -1.6, 0.5), T, T - 0.3, { cnt: 4, dur: 0.6, size: 1.8, op: 0.6 });
    const mid = side((sc + sm_) / 2, 0, 0.8);
    cam(C, T, u, side(S_TURN - 2, -RW - 11, 8.5), side(S_TURN + 5, -RW - 10, 7.5), mid, null, 50, 0.02);
  }, { chip: 'THE LAST TURN ↪️' });
  // 26. "I caught up with Chad.": side by side; he looks over: what?!
  add(w('l09', 5) - 0.1, 'race', HOT, (T, t, u, S, C) => {
    R(S, T); const sc = S_TURN + 30 + 28 * t, sm_ = sc - 3.2 + 2.6 * t; const P = COURSE.at(sc); S.light(P.x, P.z, 2);
    const look = T > w('l09', 9) - 0.1;
    S.kart(S.kChad, sc, 2.6); S.flame(S.kChad, 1.1, T); S.ride(S.chadH, S.kChad, DRV({ head: look ? [0, -0.6, 0] : [0, 0, 0] }), look ? 'shock' : 'smug'); S.shadesChad.visible = !look;
    S.kart(S.kMe, sm_, -2.6, { roll: Math.sin(T * 13) * 0.03 }); S.ride(S.meH, S.kMe, DRV({ lean: 0.3, head: [0, 0.25, 0] }), 'determined');
    cam(C, T, u, side(sc + 10, -7.5, 3.4), side(sc + 9, -7.0, 3.3), side(sc - 1.5, 0.6, 1.9), null, 50, 0.05);
  }, { chip: 'THE LAST TURN ↪️' });
  // 27. "Then his rockets sputtered,": close behind him: the flames cough and die; black smoke; PFFT!
  add(ls('l10') - 0.12, 'race', HOT, (T, t, u, S, C) => {
    R(S, T); const sc = S_MUD - 30 + 22 * t; const P = COURSE.at(sc); S.light(P.x, P.z, 1.6);
    const sp = clamp((T - w('l10', 2)) / 0.6);
    S.kart(S.kChad, sc, 2.6, { roll: Math.sin(T * 20) * 0.03 * sp }); S.flame(S.kChad, 1.0 * (1 - sp * 0.85), T, 0.3 + sp * 0.7); S.ride(S.chadH, S.kChad, DRV({ head: [0, sp * 0.9, 0] }), sp > 0.3 ? 'panic' : 'shock'); S.shadesChad.visible = true;
    for (let k = 0; k < 4; k++) S.smoke(side(sc - 4.4, 2.6, 2.0), T, w('l10', 2) + k * 0.22, { cnt: 4, dur: 0.7, size: 1.8, spread: 1.0, rise: 1.6, seed: k + 5 });
    S.word('PFFT!', side(sc - 3.5, 2.2, 4.4), T, w('l10', 3), { size: 0.8, dur: 0.6 });
    cam(C, T, u, side(sc - 10.5, 6.5, 3.6), side(sc - 9.8, 6.3, 3.5), side(sc - 0.5, 2.6, 1.9), null, 48, 0.03);
  }, { chip: 'THE LAST TURN ↪️' });
  // 28. "and his kart flipped right into the mud.": he swerves, flips, lands upside down in the mud. SPLAT!
  const tFlip = w('l10', 6) - 0.05, tLand = w('l10', 11);
  add(w('l10', 4) - 0.1, 'race', HOT, (T, t, u, S, C) => {
    R(S, T); S.light(MUD[0], MUD[1] + 6, 1.6);
    const s0 = S_MUD - 16, a = T - (w('l10', 4) - 0.1);
    const sm_ = S_MUD - 20 + 17 * a; S.kart(S.kMe, sm_, -2.6); S.ride(S.meH, S.kMe, DRV({ head: [0, 0.5, 0] }), T > tLand ? 'gasp' : 'shock');
    if (T < tFlip) {
      const sc = s0 + 14 * a; S.kart(S.kChad, sc, 2.6 + 2.5 * a, { yaw: 0.35 * Math.sin(T * 14), roll: 0.08 * Math.sin(T * 17) }); S.flame(S.kChad, 0.2, T, 1);
      S.ride(S.chadH, S.kChad, DRV({ armR: [-2.5, 0, -0.5], armL: [-2.5, 0, 0.5] }), 'panic'); S.shadesChad.visible = true;
    } else {
      const k = clamp((T - tFlip) / (tLand - tFlip)), P0 = COURSE.at(s0 + 14 * (tFlip - (w('l10', 4) - 0.1)));
      const from = [P0.x + P0.n[0] * 4.5, 0.08, P0.z + P0.n[1] * 4.5], to = [MUD[0] - 1, 0.35, MUD[1]];
      S.kChad.visible = true; S.kChad.position.set(lerp(from[0], to[0], k), lerp(from[1], to[1], k) + Math.sin(Math.PI * Math.min(1, k)) * 6, lerp(from[2], to[2], k));
      S.kChad.rotation.set(0.2 * k, P0.ry + 0.7 * k, Math.PI * easeOut(k) * (k < 1 ? 1 : 1), 'YXZ'); S.flame(S.kChad, 0, T);
      if (T < tLand) { S.ride(S.chadH, S.kChad, DRV({ armR: [-2.8, 0, -0.6], armL: [-2.8, 0, 0.6] }), 'yell'); S.shadesChad.visible = true; }
      else { S.put(S.chadH, MUD[0] + 2.2, MUD[1] + 1.2, 0.5, { armR: [-2.6, 0, -0.6], armL: [-2.4, 0, 0.6] }, 'dizzy+dirt', -1.1); S.chadH.root.rotation.set(0, 0.5, 0.2, 'YXZ'); }
    }
    S.mud([MUD[0], 0.6, MUD[1]], T, tLand, { cnt: 40, dur: 1.2, speed: 7, up: 9, g: 20, size: 1.6, seed: 8 });
    S.puff([MUD[0], 1.0, MUD[1]], T, tLand, { cnt: 10, dur: 0.8, size: 3.0, spread: 4.0, color: 0x8a5a30, op: 0.9 });
    S.word('SPLAT!', [MUD[0] + 1, 6.5, MUD[1] + 2], T, tLand, { size: 1.3, dur: 0.9 });
    S.crowdLook(T, T > tLand ? 'gasp' : 'cheer', [MUD[0], MUD[1]], (p) => p.zone === 'stand' || p.zone === 'far');
    cam(C, T, u, [MUD[0] - 9, 4.8, MUD[1] + 21], [MUD[0] - 7, 4.4, MUD[1] + 19], [MUD[0] - 1.5, 2.4, MUD[1] + 4], [MUD[0], 1.8, MUD[1] + 1], 52, 0.015 + kick(T, tLand, 0.2, 0.5));
  }, { chip: "CHAD'S ROCKETS = DEAD 💨" });

  // ======================= THE FINISH =======================
  const S_STOP = S_FINISH - 13;
  // 29. "The finish line was right there.": behind me: the FINISH arch, right there
  add(ls('l11') - 0.12, 'race', HOT, (T, t, u, S, C) => {
    R(S, T); const s = S_MUD + 4 + 6.5 * t; const P = COURSE.at(s); S.light(P.x + 20, P.z, 2);
    S.kart(S.kMe, s, -2.6); S.ride(S.meH, S.kMe, DRV({ lean: 0.2 }), 'determined');
    S.crowdLook(T, 'cheer', [FIN_X, FIN_Z], (p) => p.zone === 'stand' || p.zone === 'far');
    cam(C, T, u, side(s - 7.5, -2.1, 5.0), side(s - 6.4, -2.1, 4.8), side(S_FINISH + 6, -2, 4.0), null, 48, 0.02);
  }, { chip: 'THE FINISH LINE 🏁' });
  // 30. "Everyone was screaming.": the grandstand on its feet
  add(w('l11', 6) - 0.1, 'race', HOT, (T, t, u, S, C) => {
    R(S, T); S.light(STAND[0], STAND[1], 1.8);
    S.crowdLook(T, 'cheer', [STAND[0] + 4, FIN_Z], (p) => p.zone === 'stand' || p.zone === 'far');
    cam(C, T, u, [STAND[0] + 2, 2.4, FIN_Z - 1], [STAND[0] + 6, 2.8, FIN_Z - 1], [STAND[0] + 9, 5.4, STAND[1] + 3], [STAND[0] + 12, 5.8, STAND[1] + 3], 50, 0.025);
  }, { chip: 'THE FINISH LINE 🏁' });
  // 31. "And I stopped.": SKRRT. My feet down, sparks; I look back. Everyone goes quiet.
  const tStop = w('l12', 2);
  add(ls('l12') - 0.12, 'race', HOT, (T, t, u, S, C) => {
    R(S, T); S.light(FIN_X - 10, FIN_Z, 1.6);
    const k = clamp((T - (tStop - 0.45)) / 0.55), s = S_STOP - 7 + 7 * (1 - (1 - k) * (1 - k));
    const P = S.kart(S.kMe, s, -2.6, { yaw: 0.45 * Math.sin(Math.PI * k) * (k < 1 ? 1 : 0) + (k >= 1 ? 0.12 : 0) });
    S.ride(S.meH, S.kMe, DRV({ legL: [-0.6, 0, 0], legR: [-0.6, 0, 0], head: T > tStop + 0.1 ? [0, 1.1, 0] : [0, 0, 0] }), T > tStop + 0.1 ? 'worried' : 'determined');
    if (k < 1) { S.sparks(side(s, -1.6, 0.3), T, tStop - 0.35, { cnt: 18, dur: 0.6, speed: 5, up: 3, g: 10, dir: [-P.d[0], 0, -P.d[1]], seed: 3 }); S.dust(side(s - 1, -2.6, 0.4), T, tStop - 0.35, { cnt: 10, dur: 0.9, size: 2.4, spread: 2.6 }); }
    S.word('SKRRT!', side(s + 1, -1, 4.2), T, tStop - 0.2, { size: 0.9, dur: 0.6 });
    S.crowdLook(T, T > tStop ? 'gasp' : 'cheer', [FIN_X - 10, FIN_Z], (p) => p.zone === 'stand' || p.zone === 'far');
    cam(C, T, u, side(S_STOP + 9.0, -4.2, 3.6), side(S_STOP + 8.4, -4.4, 3.5), side(S_STOP, -2.6, 2.0), null, 46, 0.015 + kick(T, tStop, 0.12, 0.4));
  }, { chip: 'THE FINISH LINE 🏁' });
  // 32. "Chad was stuck in the mud.": upside-down kart, wheels still turning; Chad stuck to his waist
  const chadInMud = (S, T, pose, f) => {
    S.kChad.visible = true; S.kChad.position.set(MUD[0] - 1, 0.35, MUD[1]); S.kChad.rotation.set(0.2, COURSE.at(S_MUD).ry + 0.7, Math.PI, 'YXZ');
    S.kChad.userData.wheels.forEach((wl) => { wl.rotation.x = T * 2.5; });
    S.put(S.chadH, MUD[0] + 2.2, MUD[1] + 1.2, 0.4, pose, f, -1.45);
  };
  add(ls('l13') - 0.12, 'race', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(MUD[0], MUD[1], 1.4);
    chadInMud(S, T, { armR: [-1.2 + Math.sin(T * 8) * 0.5, 0, 0.9], armL: [-1.2 + Math.sin(T * 8 + 2) * 0.5, 0, -0.9] }, 'sob+dirt');
    S.puff([MUD[0] + 2.2, 0.3, MUD[1] + 1.2], T, ls('l13'), { cnt: 3, dur: 1.0, size: 0.8, color: 0x6a4424, rise: 0.3 });
    cam(C, T, u, [MUD[0] + 5.5, 4.6, MUD[1] + 13], [MUD[0] + 4.6, 4.2, MUD[1] + 11.5], [MUD[0] + 0.8, 1.2, MUD[1] + 0.6], null, 48, 0.012);
  }, { chip: 'CHAD = STUCK 😣' });
  // 33. "And he was crying.": close: tears, mud, a wobbling chin
  add(w('l13', 6) - 0.1, 'race', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(MUD[0], MUD[1], 1.2);
    chadInMud(S, T, { armR: [-0.9, 0, 0.6], armL: [-0.9, 0, -0.6], head: [0.15, 0, 0], bob: Math.abs(Math.sin(T * 11)) * 0.06 }, 'cry+dirt');
    const h = S.headAt(S.chadH, 0);
    cam(C, T, u, [h[0] + 1.6, h[1] + 0.4, h[2] + 4.8], [h[0] + 1.2, h[1] + 0.3, h[2] + 4.0], h, null, 44, 0.01);
  }, { chip: 'CHAD = STUCK 😣' });
  // 34. "So I pulled him out,": my hand; his hand; SHLOOP!
  const tOut = w('l14', 4);
  add(ls('l14') - 0.12, 'race', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(MUD[0], MUD[1], 1.2);
    S.kChad.visible = true; S.kChad.position.set(MUD[0] - 1, 0.35, MUD[1]); S.kChad.rotation.set(0.2, COURSE.at(S_MUD).ry + 0.7, Math.PI, 'YXZ');
    const k = easeOut(clamp((T - (tOut - 0.2)) / 0.3));
    S.put(S.chadH, MUD[0] + 2.2, MUD[1] + 1.4 + 1.4 * k, 0.0, { armR: [-1.6, 0, 0.1], armL: [-1.6, 0, -0.1], lean: 0.25 * (1 - k) }, k > 0.5 ? 'teary+dirt' : 'sob+dirt', lerp(-1.45, 0.1, k));
    S.put(S.meH, MUD[0] + 2.2, MUD[1] + 5.0 + 0.6 * k, Math.PI, { armR: [-1.45, 0, 0.1], armL: [-1.45, 0, -0.1], lean: -0.35 + 0.2 * k }, 'determined');
    S.mud([MUD[0] + 2.2, 0.4, MUD[1] + 1.8], T, tOut, { cnt: 16, dur: 0.8, speed: 3, up: 6, g: 18, size: 1.2, seed: 2 });
    S.word('SHLOOP!', [MUD[0] + 2.2, 5.0, MUD[1] + 1.6], T, tOut, { size: 0.8, dur: 0.6 });
    cam(C, T, u, [MUD[0] + 14.5, 3.6, MUD[1] + 3.9], [MUD[0] + 13.5, 3.5, MUD[1] + 3.9], [MUD[0] + 2.2, 2.2, MUD[1] + 3.6], null, 46, 0.012);
  }, { chip: 'PULLING CHAD OUT 🤝' });
  // 35. "put him in my basket,": both of us squeezed in; Chad sniffs... and smiles
  const twoIn = (S, T, s, cheer = false) => {
    S.kart(S.kMe, s, -2.6);
    S.rideAt(S.meH, S.kMe, [-0.6, 1.07 - 1.36 * 0.72 + 0.3, -0.6], cheer ? CHEER(T, 0, { bob: 0 }) : DRV(), cheer ? 'laugh' : 'smile');
    S.rideAt(S.chadH, S.kMe, [0.6, 1.07 - 1.36 * 0.74, 0.3], cheer ? CHEER(T, 1, { bob: 0 }) : { armR: [-0.9, 0, 0.3], armL: [-0.9, 0, -0.3] }, cheer ? 'gladCry+dirt' : (T > w('l14', 9) ? 'gladCry+dirt' : 'teary+dirt'));
  };
  add(w('l14', 5) - 0.1, 'race', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(FIN_X - 10, FIN_Z, 1.4);
    twoIn(S, T, S_STOP);
    S.crowdLook(T, 'gasp', [FIN_X - 13, FIN_Z], (p) => p.zone === 'stand' || p.zone === 'far');
    const P = COURSE.at(S_STOP);
    cam(C, T, u, side(S_STOP + 8.0, -8.0, 4.6), side(S_STOP + 7.2, -7.4, 4.4), [P.x + P.n[0] * -2.6, P.y + 2.4, P.z + P.n[1] * -2.6], null, 46, 0.01);
  }, { chip: 'PULLING CHAD OUT 🤝' });
  // 36. "and we rolled over the line together.": slowly, both arms up; confetti; the flag
  const tCross = w('l14', 15);
  add(w('l14', 10) - 0.1, 'race', HOT, (T, t, u, S, C) => {
    R(S, T); S.light(FIN_X, FIN_Z, 1.8);
    const s = S_FINISH + 4 * (T - tCross);
    twoIn(S, T, s, T > tCross - 0.2);
    const ap = side(S_FINISH + 3, -RW - 2.6); S.put(S.ann, ap[0], ap[2], Math.PI, { armL: [-2.7 + Math.sin(T * 12) * 0.3, 0, 0.3], armR: [-0.2, 0, -0.1] }, 'gasp'); S.flagChk.visible = true;
    S.confetti([FIN_X, 12, FIN_Z], T, tCross, { cnt: 90, dur: 1.8, speed: 7, up: 4, g: 4, drag: 1.4, size: 1.2, seed: 11 });
    S.crowdLook(T, 'cheer', [FIN_X, FIN_Z], (p) => p.zone === 'stand' || p.zone === 'far');
    cam(C, T, u, side(S_FINISH + 14, -0.8, 3.2), side(S_FINISH + 14.5, -1.0, 3.2), side(S_FINISH - 2, -2.4, 2.8), side(S_FINISH + 3, -2.4, 2.6), 44, 0.015);
  }, { chip: 'TOGETHER 🤝' });
  // 37. "It's a... tie?!": the announcer and the photo finish: two faces, one line
  add(ls('a1') - 0.12, 'race', HOT, (T, t, u, S, C) => {
    R(S, T); const ap = side(S_FINISH + 3, -RW - 2.6); S.light(ap[0], ap[2], 1.2);
    const tt = w('a1', 2);
    S.put(S.ann, ap[0], ap[2], Math.PI, { armR: [-1.75, 0, 0.1], armL: T > tt ? [-2.7, 0, -0.55] : [-0.3, 0, 0.1], head: T > tt ? [-0.1, 0, 0.15] : [0.15, 0, 0] }, T > tt ? 'shock' : talk(T, 'a1', 'gasp', 'stare')); S.photo.visible = true;
    S.word('TIE?!', [ap[0] - 1.2, 7.6, ap[2] - 1.5], T, tt, { size: 1.0, dur: 0.9 });
    cam(C, T, u, [ap[0] - 2.8, 4.6, ap[2] - 8.4], [ap[0] - 2.5, 4.5, ap[2] - 7.4], [ap[0] - 0.9, 3.8, ap[2]], null, 46, 0.012);
  }, { chip: 'PHOTO FINISH 📸' });

  // ======================= TWO MAYORS =======================
  // 38. "So this year, the town got two mayors.": both of us in crowns and sashes; the square cheers; confetti
  add(ls('l15') - 0.12, 'race', HOT, (T, t, u, S, C) => {
    R(S, T); S.light(PX, PZ, 1.4);
    S.put(S.meCrown, PX - 1.5, PZ + 2.6, -0.1, CHEER(T, 0), 'laugh'); S.sashMe.visible = true;
    S.put(S.chadCrown, PX + 1.5, PZ + 2.6, 0.1, CHEER(T, 1.4), 'hugeGrin'); S.sashChad.visible = true;
    S.town.visible = true; S.town.update(T, { mode: 'cheer', look: [PX, PZ] });
    S.confetti([PX, 14, PZ + 4], T, ls('l15'), { cnt: 90, dur: 2.0, speed: 6, up: 2, g: 3, drag: 1.4, size: 1.1, seed: 9 });
    cam(C, T, u, [PX, 3.4, PZ + 14], [PX, 3.6, PZ + 12], [PX, 3.0, PZ + 2.6], null, 48, 0.015);
  }, { chip: 'THIS YEAR: TWO MAYORS 👑👑' });
  // 39. "Recess is back!": Chad at the mic, arms up
  add(ls('c2') - 0.12, 'race', HOT, (T, t, u, S, C) => {
    R(S, T); S.light(PX, PZ, 1.4);
    const tb = w('c2', 2);
    S.put(S.chadCrown, PX, PZ - 1.4, 0, T > tb - 0.1 ? CHEER(T, 0, { bob: 0 }) : { armR: [-1.3, 0, -0.1], armL: [-1.3, 0, 0.1], lean: 0.2 }, talk(T, 'c2', 'hugeGrin', 'grin'), CRATE_Y); S.sashChad.visible = true;
    S.put(S.meCrown, PX + 2.8, PZ - 0.2, -0.3, { armR: [-2.0, 0, -0.4] }, 'happy'); S.sashMe.visible = true;
    cam(C, T, u, [PX + 1.2, 5.8, PZ + 6.6], [PX + 1.0, 5.8, PZ + 5.8], [PX + 0.5, 5.4, PZ - 1.2], null, 48, 0.012);
  }, { chip: 'THIS YEAR: TWO MAYORS 👑👑' });
  // 40. "And it's twice as long!": the gate swings open, the sign falls; everybody runs in
  add(w('c2', 3) - 0.1, 'race', HOT, (T, t, u, S, C) => {
    R(S, T); S.light(PLAY[0], PLAY[1], 1.6);
    const fz = PLAY[1] + 7.5, to = w('c2', 3) + 0.05, k = easeOut(clamp((T - to) / 0.4));
    S.gate.rotation.y = -1.7 * k; S.recessSign.visible = k < 0.3;
    S.kids.forEach((c, i) => { const a = Math.max(0, T - to - 0.15 - i * 0.07); const x = 60 + (i - 2.5) * 1.3, z = fz + 4 + (i % 2) * 1.6 - 7.5 * a;
      S.put(c, x, z, Math.PI + Math.sin(i) * 0.2, walkP(T + i, 14, 0.9, CHEER(T, i, { bob: 0 })), ['laugh', 'hugeGrin', 'starry', 'laugh', 'grin', 'hugeGrin'][i]); });
    cam(C, T, u, [60, 3.4, fz - 13], [60, 3.6, fz - 14], [60, 2.4, fz + 1], null, 52, 0.015);
  }, { chip: 'RECESS = BACK (x2) 🎉' });
  // 41. "My law?": me at the mic, one finger up
  add(ls('l16') - 0.12, 'race', HOT, (T, t, u, S, C) => {
    R(S, T); S.light(PX, PZ, 1.4);
    S.put(S.meCrown, PX, PZ - 1.4, 0, { armR: [-2.7, 0, -0.1], armL: [-1.2, 0, 0.1], lean: 0.15 }, 'proud', CRATE_Y + 0.4); S.sashMe.visible = true;
    cam(C, T, u, [PX - 0.8, 6.1, PZ + 7.0], [PX - 0.6, 6.1, PZ + 6.2], [PX, 5.7, PZ - 1.4], null, 48, 0.012);
  }, { chip: 'MY LAW? 🤔' });
  // 42. "Free ice cream.": the ice cream truck, everybody with a cone
  add(w('l16', 2) - 0.1, 'race', HOT, (T, t, u, S, C) => {
    R(S, T); S.light(TRUCK[0], TRUCK[1], 1.6);
    const tx = TRUCK[0] + 6.5, tz = TRUCK[1];
    S.kids.forEach((c, i) => { const x = tx + 1.2 + (i % 3) * 2.2, z = tz - 3.5 + Math.floor(i / 3) * 3.4 + (i % 3) * 0.6; S.put(c, x, z, face(x, z, tx + 9, tz + 9), { armR: [-1.6, 0, 0.3], armL: i % 2 ? [-2.6 + Math.sin(T * 8 + i) * 0.2, 0, -0.3] : [0, 0, 0] }, i % 2 ? 'chew' : 'hugeGrin'); S.cones[i].visible = true; });
    S.put(S.meCrown, tx + 2.2, tz + 4.2, 0.2, { armR: [-1.8, 0, 0.4], armL: [-2.6, 0, 0.3] }, 'chew'); S.coneMe.visible = true; S.sashMe.visible = true;
    S.put(S.chadCrown, tx + 4.4, tz + 4.0, -0.2, { armL: [-1.8, 0, -0.4], armR: [-2.6, 0, -0.3] }, 'laugh'); S.coneChad.visible = true; S.sashChad.visible = true;
    S.word('NOM!', [tx + 3, 5.6, tz + 4], T, w('l16', 4), { size: 0.8, dur: 0.6 });
    cam(C, T, u, [tx + 12.5, 4.4, tz + 15], [tx + 11.6, 4.2, tz + 14], [TRUCK[0] + 5.0, 3.6, tz + 1.0], null, 52, 0.012);
  }, { chip: 'MY LAW: FREE ICE CREAM 🍦' });

  // ======================= NEXT YEAR =======================
  // 43. "And next year, we're building a kart together.": sunset on our driveway: two baskets, one plank, one rocket
  add(ls('l17') - 0.15, 'race', GOLD, (T, t, u, S, C) => {
    R(S, T, 1); S.light(DRIVE[0], DRIVE[1], 1.4);
    S.place(S.k2, DRIVE[0], DRIVE[1] + 1, 1.25);
    S.put(S.me, DRIVE[0] - 2.2, DRIVE[1] - 1.6, 0.3, { armR: [-2.4 + Math.abs(Math.sin(T * 9)) * 1.4, 0, 0.2], lean: 0.35 }, 'happy'); S.hammer.visible = true;
    S.put(S.chad, DRIVE[0] + 3.0, DRIVE[1] - 0.6, -0.45, { armR: [-1.5 + Math.sin(T * 7) * 0.3, 0, 0.4], lean: 0.3 }, 'grin'); S.wrench.visible = true;
    S.sparks([DRIVE[0] - 1.6, 1.6, DRIVE[1] - 0.4], T, ls('l17') + 0.4, { cnt: 10, dur: 0.5, speed: 4, up: 4, g: 10, seed: 6 });
    S.sparks([DRIVE[0] - 1.6, 1.6, DRIVE[1] - 0.4], T, ls('l17') + 1.2, { cnt: 10, dur: 0.5, speed: 4, up: 4, g: 10, seed: 7 });
    cam(C, T, u, [DRIVE[0] + 4.5, 4.2, DRIVE[1] + 14], [DRIVE[0] + 3.5, 3.6, DRIVE[1] + 12], [DRIVE[0], 1.8, DRIVE[1] + 1], null, 50, 0.012);
  }, { chip: 'NEXT YEAR 🔨' });
  // 44. "With two seats.": the two of us in the two-seater, thumbs up; the camera rises over the town and the hill at sunset
  add(w('l17', 8) - 0.1, 'race', GOLD, (T, t, u, S, C) => {
    R(S, T, 1); S.light(DRIVE[0] + 20, DRIVE[1] + 20, 3);
    S.place(S.k2, DRIVE[0], DRIVE[1] + 1, 1.25);
    S.ride(S.me, S.k2, { armR: [-2.7, 0, -0.3], armL: [-1.15, 0, -0.14] }, 'laugh', 'seatA');
    S.ride(S.chad, S.k2, { armL: [-2.7, 0, 0.3], armR: [-1.15, 0, 0.14] }, 'hugeGrin', 'seatB');
    const kq = (q) => ease(clamp((q - 0.25) / 0.75)) ** 1.6;
    cam(C, T, u, [DRIVE[0] + 2.5, 3.2, DRIVE[1] + 12], [DRIVE[0] + 26, 15, DRIVE[1] + 36], [DRIVE[0], 2.2, DRIVE[1] + 1], [DRIVE[0] - 6, 5, DRIVE[1] - 8], 50, 0.015, kq);
  }, { chip: 'NEXT YEAR: TWO SEATS 🧺🧺' });

  return { shots };
}
