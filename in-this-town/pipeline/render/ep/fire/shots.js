// Shot list for "In This Town - Pants on Fire" (Part 23). Bright Roblox style, cuts every 1–3 s,
// with label chips and a lie counter (🔥), in the "EVERY X = Y" rule format of the reference clips.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeTown, makeHome, NWALK, SWALK, MY_H, GARAGE, POOLK, HEDGE_Z, PARTY_CAKE, FOUNT, FOUNT_R, FOUNT_Y, BAKERY, STATION, BAY, WIN, DRAW } from './sets.js';

export const makers = { town: () => makeTown(), home: () => makeHome() };
export const captionStyle = { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.35,
  emoji: { lie: '🔥', lies: '🔥', lied: '🔥', fire: '🔥', pants: '👖', cookies: '🍪', embarrassing: '😳', station: '🚒', ben: '👦', five: '🖐️',
    wall: '🖍️', dinosaur: '🦖', surprise: '🎉', party: '🎉', birthday: '🎂', secret: '🤫', cake: '🎂', garage: '🏠', nowhere: '😅', baker: '👨‍🍳',
    cat: '🐱', mayor: '🎩', balloons: '🎈', chief: '🚒', water: '💧', breath: '😮', warm: '🥶', jumped: '🎉', idea: '😲', knew: '😏',
    card: '💌', world: '🌍', spark: '✨', mommy: '❤️' } };
export const chipStyle = { y: 0.155 };
export const style = { roblox: true };

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s;
  const le = (id) => line(id).e;
  const w = (id, i) => line(id).words[i].s;
  const we = (id, i) => { const L = line(id); return L.words[i].e ?? (i + 1 < L.words.length ? L.words[i + 1].s : L.e); };
  const D = TL.duration;

  const cam = (C, T, u, a, b, la, lb, fov = 45, shake = 0.02, e = ease, roll = 0) => {
    const k = e(clamp(u));
    const p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    const s = shake;
    C.position.set(p[0] + noise1(T * 0.9, 1) * s, p[1] + noise1(T * 0.8, 2) * s, p[2] + noise1(T * 0.7, 3) * s);
    C.up.set(0, 1, 0);
    C.lookAt(l[0] + noise1(T * 0.6, 4) * s * 0.6, l[1] + noise1(T * 0.5, 5) * s * 0.6, l[2]);
    if (roll) C.rotateZ(roll);
    C.fov = fov; C.near = 0.25; C.far = 5000; C.updateProjectionMatrix();
  };
  const shots = [];
  const sm = (x) => smooth(0, 1, x);
  const add = (start, set, fx, run, extra = {}) => shots.push({ start, set, fx, run, ...extra });

  const DAY = { exposure: 1.02, bloom: [0.4, 0.5, 0.85], vignette: 0.2, sat: 1.18 };
  const FIRE = { exposure: 1.02, bloom: [0.6, 0.5, 0.78], vignette: 0.24, sat: 1.24 };
  const HOME = { exposure: 1.0, bloom: [0.4, 0.5, 0.85], vignette: 0.28, sat: 1.15 };
  const TENSE = { exposure: 0.98, bloom: [0.35, 0.5, 0.85], vignette: 0.4, sat: 1.0 };
  const NIGHT = { exposure: 1.06, bloom: [0.75, 0.55, 0.7], vignette: 0.32, sat: 1.22 };

  // ---------- helpers ----------
  const E = Math.PI / 2, W = -Math.PI / 2, N = Math.PI;    // facing east (+x) / west (-x) / north (-z)
  const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const street = (S, x, z, k = 1, mood = 0, y = 0) => { S.reset(); S.setMood(mood); S.light(x, z, k, y); };
  const walkP = (T, rate = 8, amp = 0.55, x = {}) => ({ walk: T * rate, walkAmp: amp, ...x });
  const SIT = (x = {}) => ({ sit: true, armL: [-0.55, 0, 0.12], armR: [-0.55, 0, -0.12], ...x });
  const CROSS = (x = {}) => ({ armR: [-1.45, 0, 1.15], armL: [-1.45, 0, -1.15], ...x });     // arms folded
  const OPEN = (x = {}) => ({ armR: [-0.6, 0, -1.0], armL: [-0.6, 0, 1.0], ...x });         // ta-da
  const WIDE = (x = {}) => ({ armR: [-0.7, 0, 1.25], armL: [-0.7, 0, -1.25], ...x });       // arms out wide (blocking)
  const UPV = (x = {}) => ({ armR: [-2.75, 0, 0.55], armL: [-2.75, 0, -0.55], ...x });      // arms up in a V
  const SHH = (x = {}) => ({ armR: [-2.2, 0, -0.82], armL: [-0.2, 0, 0.1], ...x });         // a finger to the lips
  const CHEEKS = (x = {}) => ({ armR: [-2.45, 0, -0.62], armL: [-2.45, 0, 0.62], ...x });   // hands on the cheeks
  const WOW = (x = {}) => ({ armR: [-2.05, 0, 0.8], armL: [-2.05, 0, -0.8], ...x });          // hands up beside the shoulders: surprised
  const PALMS = (x = {}) => ({ armR: [-2.45, 0, -0.85], armL: [-2.45, 0, 0.85], head: [0.3, 0, 0], ...x });   // face in both hands
  const SHRUG = (x = {}) => ({ armR: [-0.5, 0, 0.75], armL: [-0.5, 0, -0.75], ...x });
  const POINT = (x = {}) => ({ armR: [-1.55, 0, -0.05], ...x });
  const BEHIND = (x = {}) => ({ armR: [0.75, 0, -0.12], armL: [0.75, 0, 0.12], ...x });    // hiding something behind the back
  const HOLD = (x = {}) => ({ armR: [-1.15, 0, -0.32], armL: [-1.15, 0, 0.32], ...x });     // holding something out in front
  const HOLDLOW = (x = {}) => ({ armR: [-0.8, 0, -0.3], armL: [-0.8, 0, 0.3], ...x });
  const SALUTE = (x = {}) => ({ armR: [-2.65, 0, -0.95], ...x });
  const PANIC = (T, x = {}) => ({ armR: [-2.5 + Math.sin(T * 15) * 0.5, 0, 0.45], armL: [-2.5 + Math.sin(T * 15 + 2.1) * 0.5, 0, -0.45], bob: Math.abs(Math.sin(T * 15)) * 0.18, ...x });
  const LAUGH = (T, k = 1, x = {}) => ({ armR: [-0.4, 0, 0.5], armL: [-0.4, 0, -0.5], lean: 0.25 * k + Math.sin(T * 17) * 0.05 * k, bob: Math.abs(Math.sin(T * 17)) * 0.12 * k, head: [-0.25 * k, 0, Math.sin(T * 8.5) * 0.08 * k], ...x });
  const DOWN = { head: [0.42, 0, 0] };
  const KNEEL = (s, x = {}) => ({ legL: [1.45, 0, 0], legR: [1.45, 0, 0], ...x });   // put at y = -1.5 * scale
  const kneelY = (s) => -1.5 * s;
  const groundY = (s) => -1.36 * s;          // sitting on the ground
  const poolY = (s) => 0.82 - 1.85 * s;      // sitting in the kiddie pool
  const fountY = (s) => 1.05 - 1.85 * s;     // sitting in the fountain's basin
  const hud = (n, t0 = null, T = 0, txt = null) => ({ icon: '🔥', text: txt ?? `${n} ${n === 1 ? 'LIE' : 'LIES'}`, pop: t0 != null && T >= t0 ? T - t0 : null });
  const spark = (S, p, T, t0, size = 3, b = S.burst) => { const k = (T - t0) / 0.45; if (k >= 0 && k < 1) b(p, size * (0.6 + k), (1 - k) * 0.95, k * 2); };
  // talking: an open-mouth face during the first part of each word of a line, else the closed one
  const talk = (T, id, open = 'laugh', closed = 'smile') => {
    const L = line(id); if (T < L.s || T > L.e) return closed;
    for (let i = 0; i < L.words.length; i++) { const s = L.words[i].s, e = we(id, i); if (T >= s && T < e) return (T - s) / Math.max(0.08, e - s) < 0.6 ? open : closed; }
    return closed;
  };
  // pants on fire: FWOOSH at t0 (with a flash), out at t1 (smoke)
  const burn = (S, c, T, t0, t1 = 1e9, o = {}) => { const s = S.fire(c, T, t0, t1, o); if (T >= t0 && T < t0 + 0.5) spark(S, S.hips(c), T, t0, 5.5 * (c.o.scale ?? 1), S.burst2); return s; };
  const burning = (S, c, T, t1 = 1e9) => S.fire(c, T, -100, t1);
  // the lanes on both sidewalks; walkers
  const lanes = [NWALK - 1.2, NWALK + 1.0, SWALK - 1.0, SWALK + 1.2];
  const walkFn = (x0, t0, spread = 70, only = [0, 1, 2, 3]) => (p, T) => {
    const lane = only[p.i % only.length], dir = lane % 2 ? -1 : 1;
    const x = x0 - spread / 2 + ((p.i * 37) % spread) + dir * 2.4 * (T - t0) + Math.sin(p.ph * 9) * 1.2;
    return [x, lanes[lane] + Math.sin(p.ph * 5) * 0.4, dir > 0 ? E : W];
  };
  const walkers = (S, T, n, fn, { offset = 0 } = {}) => {
    for (const p of S.fol.people) if (p.i >= offset && p.i < offset + n) p.s = (p.s0 ??= p.s) * (0.82 + (p.i % 5) * 0.06);
    S.fol.update(T, { mode: 'walk', walk: fn, keep: (p) => p.i >= offset && p.i < offset + n });
  };
  // the fountain's water, running in every plaza shot
  const fountainOn = (S, T, k = 1) => {
    S.jet2([FOUNT[0], 5.95, FOUNT[1]], [0, 1, 0], T, -10, 1e9, { rate: 140 * k, speed: 6.4, life: 1.15, g: 14, spread: 0.2, seed: 5, floor: 4.7 });
  };
  // a hose spraying from FF1's nozzle at a target point
  const V = new THREE.Vector3();
  const nozzleTip = (S) => { S.ff1.root.updateMatrixWorld(true); const v = S.nozzle.localToWorld(V.set(0, 0, 1.2)); return [v.x, v.y, v.z]; };
  const hose = (S, T, t0, target, { dur = 1e9, rate = 260, speed = 14, seed = 3, jet = S.jet1 } = {}) => {
    const o = nozzleTip(S), d = [target[0] - o[0], target[1] - o[1], target[2] - o[2]], L = Math.hypot(...d);
    jet(o, [d[0] / L, d[1] / L + L * 0.032, d[2] / L], T, t0, dur, { rate, speed, life: L / speed * 1.15, g: 9, spread: 0.06, seed, floor: 0.05 });
  };
  const steamAt = (S, p, T, t0, k = 1, seed = 1) => S.steam(p, T, t0, { cnt: Math.max(2, Math.round(3 * k)), every: 0.35, dur: 1.5, rise: 3.6 * k, size: 1.25 * k, spread: 0.7 * k, color: 0xffffff, op: 0.6, seed });

  // the lie counter (lies told to Mom)
  const tFd = le('d1') + 0.08, tFme = le('me1') + 0.06, tFbk = le('bk') + 0.06, tFmy = le('my') + 0.06, tFfc = le('fc') + 0.06;
  const lies = (T) => (T >= tFfc ? 5 : T >= tFmy ? 4 : T >= tFbk ? 3 : T >= tFme ? 2 : T >= tFd ? 1 : 0);
  const lieHud = (T) => { const n = lies(T), t0 = [0, tFd, tFme, tFbk, tFmy, tFfc][n]; return hud(n, n > 0 ? t0 : null, T); };

  // ===== THE RULE =====
  // 1. "In this town, every time you tell a lie,": a fire truck tears down the street, lights and siren
  add(0, 'town', DAY, (T, t, u, S, C) => {
    street(S, 0, 0, 1.6);
    const xT = -46 + 27 * T;
    S.truck.g.position.set(xT, 0, 3.5); S.truck.g.rotation.y = 0; S.truck.flash(T, true);
    walkers(S, T, 70, walkFn(0, 0, 90, [0, 1]));
    cam(C, T, u, [16, 2.0, 6.6], [16.4, 1.9, 6.4], [xT + 2, 3.4, 3.5], [xT + 4, 3.6, 3.5], 52, 0.03, (x) => x);
  }, { chip: 'EVERY LIE = PANTS ON FIRE' });
  // 2. "your pants catch on fire.": low on a man on the sidewalk; FWOOSH
  const P2 = [-42.6, NWALK - 0.2], tF2 = w('l01', 13) - 0.02;
  add(w('l01', 9) - 0.1, 'town', FIRE, (T, t, u, S, C) => {
    street(S, P2[0], P2[1], 0.8);
    const on = T >= tF2;
    S.put(S.nb2, P2[0], P2[1], 0.35, on ? PANIC(T, DOWN) : { armR: [-0.3, 0, -0.1], armL: [-0.9, 0, 0.3] }, on ? 'shock' : 'smile');
    S.put(S.q1, P2[0] - 3.0, P2[1] - 0.4, E + 0.45, on ? CHEEKS() : { armL: [-1.0, 0, 0.2] }, on ? 'shock' : 'happy');
    burn(S, S.nb2, T, tF2);
    walkers(S, T, 20, walkFn(P2[0], 0, 50, [2, 3]), { offset: 90 });
    cam(C, T, u, [P2[0] + 1.2, 1.6, P2[1] + 11.0], [P2[0] + 1.0, 2.0, P2[1] + 9.6], [P2[0] - 0.9, 3.0, P2[1]], [P2[0] - 0.9, 3.4, P2[1]], 48, 0.012);
  }, { chip: 'PANTS ON FIRE' });
  // 3. k1 "I didn't eat the cookies!": a kid with crumbs all over his face, to his mom (arms folded); FWOOSH
  const P3 = [34.5, 28.5], tFk = le('k1') + 0.08;
  const kidMom = (S, T, f = 'annoyed', pose = CROSS()) => S.put(S.nb1, P3[0] + 1.3, P3[1] + 2.4, N + 0.3, pose, f);
  add(ls('k1') - 0.1, 'town', FIRE, (T, t, u, S, C) => {
    street(S, P3[0], P3[1], 0.8);
    const on = T >= tFk;
    S.put(S.kid, P3[0], P3[1], N - 0.25, on ? PANIC(T, DOWN) : SHRUG({ armR: [-0.3, 0, 0.5], armL: [-0.3, 0, -0.5] }), on ? 'shock' : talk(T, 'k1', 'laugh', 'smile'));
    kidMom(S, T, on ? 'smirk' : 'annoyed');
    burn(S, S.kid, T, tFk);
    fountainOn(S, T);
    cam(C, T, u, [P3[0] - 1.4, 4.0, P3[1] - 9.4], [P3[0] - 1.0, 3.7, P3[1] - 8.2], [P3[0] + 0.9, 2.7, P3[1]], null, 46, 0.012);
  }, { chip: 'I DIDN\'T EAT THE COOKIES' });
  // 4a. "It doesn't hurt.": the kid, flames up to his belt, shrugs; it's fine
  add(ls('l02') - 0.1, 'town', FIRE, (T, t, u, S, C) => {
    street(S, P3[0], P3[1], 0.8);
    S.put(S.kid, P3[0], P3[1], N, SHRUG(), 'nervous');
    burning(S, S.kid, T);
    fountainOn(S, T);
    cam(C, T, u, [P3[0] - 0.4, 3.0, P3[1] - 7.4], [P3[0] - 0.3, 2.9, P3[1] - 6.6], [P3[0], 2.6, P3[1]], null, 46, 0.01);
  }, { chip: 'IT DOESN\'T HURT' });
  // 4b. "It's just really, really embarrassing.": people stop, point and laugh; the kid hides his face; his mom too
  add(w('l02', 3) - 0.05, 'town', FIRE, (T, t, u, S, C) => {
    street(S, P3[0], P3[1] + 2, 1.0);
    S.put(S.kid, P3[0], P3[1], N, PALMS(), 'shut');
    burning(S, S.kid, T);
    kidMom(S, T, 'shut', PALMS({ armR: [-2.45, 0, -0.85], armL: [-0.2, 0, 0.1] }));
    S.place(S.fol, T, 22, (p) => { const a = -1.25 + (p.i / 21) * 2.5, r = 5.2 + (p.i % 3) * 1.9; const x = P3[0] + Math.sin(a) * r, z = P3[1] + 0.8 + Math.cos(a) * r * 0.6; return [x, z, face(x, z, P3[0], P3[1])]; },
      { mode: (p) => (p.i % 2 ? 'point' : 'laugh'), face: 'laugh' });
    fountainOn(S, T);
    cam(C, T, u, [P3[0] - 1.0, 5.0, P3[1] - 11.5], [P3[0] - 1.0, 6.4, P3[1] - 14.5], [P3[0], 3.0, P3[1] + 1.5], null, 46, 0.012);
  }, { chip: 'SO EMBARRASSING' });
  // 5a. "That's why the fire station": the station, a queue of people with flaming pants; a firefighter hoses the first
  const QX = [78.4, 81.4, 84.0], QZ = 35.6, FFP = [73.4, 35.8];
  const queue = (S, T, out1, out2 = 1e9) => {
    S.put(S.q2, QX[0], QZ, W + 0.1, T < out1 ? PANIC(T) : SHRUG(), T < out1 ? 'shock' : 'happy'); burning(S, S.q2, T, out1);
    S.put(S.nb2, QX[1], QZ + 0.3, W + 0.1, T < out2 ? CROSS() : SHRUG(), T < out2 ? 'nervous' : 'happy'); burning(S, S.nb2, T, out2);
    S.put(S.kid, QX[2], QZ + 0.1, W + 0.2, CROSS(), 'nervous'); burning(S, S.kid, T);
  };
  const tOut1 = w('l03', 3) + 0.25, tOut2 = w('l03', 9) + 0.1;
  add(ls('l03') - 0.1, 'town', FIRE, (T, t, u, S, C) => {
    street(S, 79, 34, 1.2);
    S.truck.flash(T, true);
    queue(S, T, tOut1);
    S.put(S.ff1, FFP[0], FFP[1], E + 0.05, { armR: [-1.25, 0, -0.1], armL: [-1.1, 0, 0.3] }, 'serious'); S.nozzle.visible = true;
    hose(S, T, ls('l03') - 0.4, [QX[0] - 0.2, 1.6, QZ]);
    steamAt(S, [QX[0], 1.6, QZ], T, tOut1 - 0.2, 1, 3);
    S.put(S.chief, 76.4, 38.2, -0.35, CROSS(), 'proud');
    cam(C, T, u, [72.4, 8.6, 15.5], [73.0, 7.8, 17.5], [79.5, 5.4, 37], [79.5, 5.0, 37], 50, 0.012);
  }, { chip: 'THE FIRE STATION', hud: () => null });
  // 5b. "is the busiest place in town.": closer: the next one up, hosed out; relief
  add(w('l03', 7) - 0.06, 'town', FIRE, (T, t, u, S, C) => {
    street(S, 79, 34, 0.9);
    S.truck.flash(T, true);
    S.put(S.nb2, QX[0], QZ + 0.2, W + 0.1, T < tOut2 ? PANIC(T) : SHRUG(), T < tOut2 ? 'shock' : 'happy'); burning(S, S.nb2, T, tOut2);
    S.put(S.kid, QX[1] + 0.2, QZ + 0.2, W + 0.15, CROSS(), 'nervous'); burning(S, S.kid, T);
    S.put(S.ff1, FFP[0], FFP[1], E + 0.05, { armR: [-1.25, 0, -0.1], armL: [-1.1, 0, 0.3] }, 'serious'); S.nozzle.visible = true;
    hose(S, T, w('l03', 7) - 0.6, [QX[0] - 0.2, 1.6, QZ + 0.2]);
    steamAt(S, [QX[0], 1.6, QZ + 0.2], T, tOut2 - 0.2, 1, 4);
    cam(C, T, u, [76.2, 5.4, 22.6], [76.5, 5.3, 23.8], [79.8, 3.4, 35.8], null, 50, 0.01);
  }, { chip: 'BUSIEST PLACE IN TOWN' });

  // ===== BEN =====
  // 6. "Everybody lies a little.": high above the street: FWOOSH, FWOOSH, puffs of smoke here and there
  const P6 = [[6, NWALK - 0.8], [26, SWALK + 0.6]], tF6 = [w('l04', 1) - 0.02, w('l04', 3) + 0.05];
  add(ls('l04') - 0.1, 'town', FIRE, (T, t, u, S, C) => {
    street(S, 16, 0, 1.6);
    walkers(S, T, 80, walkFn(16, 0, 90));
    S.put(S.q1, P6[0][0] + (T - 12) * 1.2, P6[0][1], E, walkP(T, 7), T > tF6[0] ? 'shock' : 'smile'); burn(S, S.q1, T, tF6[0]);
    S.put(S.nb1, P6[1][0] - (T - 12) * 1.2, P6[1][1], W, walkP(T, 7), T > tF6[1] ? 'shock' : 'smile'); burn(S, S.nb1, T, tF6[1]);
    for (const [k, p] of [[0, [-14, 2, -16]], [1, [40, 2, 16]], [2, [-4, 2, 14]]]) S.smoke(p, T, ls('l04') + k * 0.3, { cnt: 5, every: 0.4, dur: 2.0, rise: 7, size: 3, spread: 1.0, color: 0x8a8a90, op: 0.7, seed: 20 + k });
    cam(C, T, u, [17, 17, 24], [15, 15, 22], [14, 1, -2], [13, 1, -3], 48, 0.02);
  }, { chip: 'EVERYBODY LIES' });
  // 7. "Except my little brother, Ben.": Ben splashing in the kiddie pool, laughing; the rubber duck
  const POOL_W = [POOLK[0], 1.05, POOLK[1]];
  add(w('l04', 4) - 0.06, 'town', DAY, (T, t, u, S, C) => {
    street(S, POOLK[0], POOLK[1], 0.8);
    S.put(S.ben, POOLK[0] + 0.3, POOLK[1] - 0.4, 1.0, SIT({ armR: [-1.3 + Math.sin(T * 11) * 0.5, 0, 0.35], armL: [-1.3 + Math.sin(T * 11 + 2) * 0.5, 0, -0.35] }), 'laugh', poolY(0.6));
    for (let k = 0; k < 4; k++) S.splash([POOLK[0] + 0.3 + (k % 2 ? 0.9 : -0.9), 1.1, POOLK[1] + 0.6], T, ls('l04') + 1.0 + k * 0.45, 14, { up: 4.5, out: 1.6, seed: 30 + k, floor: 1.0, s: 0.8 });
    cam(C, T, u, [1.0, 4.8, POOLK[1] + 3.6], [0.2, 4.3, POOLK[1] + 3.0], [POOLK[0] - 0.4, 1.9, POOLK[1] - 0.6], null, 44, 0.01);
  }, { chip: 'MY LITTLE BROTHER BEN' });
  // 8. "He's five. And he has never told a lie. Not once.": Ben stands up in the pool and holds up a hand; a sparkle
  const tNot = w('l05', 9);
  add(ls('l05') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, POOLK[0], POOLK[1], 0.8);
    const five = T > w('l05', 1) - 0.1 && T < w('l05', 2);
    S.put(S.ben, POOLK[0] + 0.3, POOLK[1] - 0.3, 1.15, five ? { armR: [-2.95, 0, 0.25] } : T > tNot ? UPV() : { armR: [-0.4, 0, 0.6], armL: [-0.4, 0, -0.6] }, T > tNot ? 'starry' : 'happy', 0.12);
    const h = S.headTop(S.ben); spark(S, [h[0], h[1] + 0.4, h[2]], T, tNot, 3.2);
    cam(C, T, u, [POOLK[0] + 7.4, 3.1, POOLK[1] + 2.6], [POOLK[0] + 4.6, 2.7, POOLK[1] + 1.4], [POOLK[0] + 0.3, 2.1, POOLK[1] - 0.3], null, 42, 0.01);
  }, { chip: 'BEN, 5', hud: (T) => (T > tNot ? hud(0, tNot, T) : null) });
  // 9. m1 "Ben, who drew on the wall?": Mom points at a crayon dinosaur on the living-room wall; Ben beside it with a crayon
  const BENW = [-2.9, -9.1], MOMW = [-0.4, -5.4];
  add(ls('m1') - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset();
    S.put(S.mom, MOMW[0], MOMW[1], face(MOMW[0], MOMW[1], DRAW[0], DRAW[2]), POINT({ armL: [-0.2, 0, 0.1] }), talk(T, 'm1', 'shock', 'serious'));
    S.put(S.ben, BENW[0], BENW[1], 0.45, { armR: [-0.9, 0, -0.2] }, 'happy'); S.crayon.visible = true;
    cam(C, T, u, [-4.6, 5.6, 4.4], [-4.3, 5.3, 3.4], [-4.2, 3.0, -9.0], null, 48, 0.01);
  }, { chip: 'WHO DREW ON THE WALL?' });
  // 10. b1 "Me! It's a dinosaur!": Ben, proud, arms up; then a dinosaur roar
  const tDino = w('b1', 3);
  add(ls('b1') - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset();
    S.put(S.ben, BENW[0], BENW[1], 0.35, T < w('b1', 1) - 0.05 ? UPV() : T < tDino ? OPEN() : { armR: [-1.5, 0, -0.12], armL: [-1.5, 0, 0.12], lean: -0.12 }, T < w('b1', 1) ? 'starry' : 'laugh');
    S.crayon.visible = true;
    cam(C, T, u, [-0.6, 2.9, -2.8], [-0.9, 2.8, -3.8], [-3.2, 2.5, -9.4], null, 44, 0.01);
  }, { chip: 'HONEST BEN' });

  // ===== THE PARTY PLAN =====
  // 11. "So when Dad planned a surprise party for Mom's birthday,": the garage: Dad unveils a giant cake; me and Ben, wide-eyed
  const CK = [GARAGE[0], GARAGE[1] - 7.2], DADG = [GARAGE[0] - 3.0, GARAGE[1] - 2.4];
  const garage = (S, T) => { S.garageLight.intensity = 9; S.cakeG.rotation.y = Math.PI; };
  add(ls('l06') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, GARAGE[0], GARAGE[1] - 4, 1.0);
    garage(S, T);
    S.put(S.dad, DADG[0], DADG[1], 0.35, OPEN(), 'grin');
    S.put(S.me, GARAGE[0] + 2.8, GARAGE[1] - 1.2, N + 0.5, {}, 'starry');
    S.put(S.ben, GARAGE[0] + 0.4, GARAGE[1] + 1.2, N - 0.3, UPV(), 'starry');
    cam(C, T, u, [GARAGE[0] - 0.4, 6.8, GARAGE[1] + 19.5], [GARAGE[0] - 0.3, 6.2, GARAGE[1] + 17.0], [GARAGE[0] - 0.2, 3.6, CK[1]], null, 48, 0.01);
  }, { chip: 'A SURPRISE PARTY' });
  // 12. "there was one problem.": Dad, close, the grin slipping
  add(w('l06', 10) - 0.06, 'town', DAY, (T, t, u, S, C) => {
    street(S, GARAGE[0], GARAGE[1] - 4, 0.8);
    garage(S, T);
    S.put(S.dad, DADG[0], DADG[1], 0.25, { armR: [-0.3, 0, -0.2], armL: [-0.3, 0, 0.2], head: [0, Math.sin(clamp((T - w('l06', 12)) / 0.3) * 1.57) * 0.25, 0] }, T > w('l06', 12) ? 'nervous' : 'smile');
    cam(C, T, u, [DADG[0] + 1.4, 5.2, DADG[1] + 6.6], [DADG[0] + 1.2, 5.1, DADG[1] + 5.4], [DADG[0], 4.8, DADG[1]], null, 42, 0.008);
  }, { chip: 'ONE PROBLEM' });
  // 13. "To keep a secret, sometimes you have to lie.": Dad: shh... and a wisp of smoke from his pants
  add(ls('l07') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, GARAGE[0], GARAGE[1] - 4, 0.8);
    garage(S, T);
    S.put(S.dad, DADG[0], DADG[1], 0.2, T < w('l07', 4) ? SHH() : { armR: [-0.3, 0, -0.2], armL: [-0.3, 0, 0.2] }, T < w('l07', 4) ? 'wink' : 'nervous');
    const h = S.hips(S.dad); S.smoke([h[0] + 0.3, h[1], h[2] + 0.5], T, w('l07', 8) + 0.05, { cnt: 3, dur: 1.4, rise: 2.6, size: 0.9, spread: 0.3, color: 0xb0b0b4, op: 0.7, seed: 7 });
    cam(C, T, u, [DADG[0] + 1.0, 5.0, DADG[1] + 8.0], [DADG[0] + 0.8, 4.6, DADG[1] + 7.2], [DADG[0], 4.4, DADG[1]], [DADG[0], 3.4, DADG[1]], 46, 0.008);
  }, { chip: 'A SECRET = A LIE' });

  // ===== THE LIES =====
  // 14. m2 "Honey, why is there a giant cake in the garage?": Mom on the driveway; Dad spread out in front of the cake
  const MOMD = [GARAGE[0] - 1.6, GARAGE[1] + 8.6], DADB = [GARAGE[0], GARAGE[1] + 1.0];
  add(ls('m2') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, GARAGE[0], GARAGE[1], 1.0);
    garage(S, T);
    S.put(S.mom, MOMD[0], MOMD[1], N + 0.06, T > w('m2', 5) ? POINT() : { armR: [-0.4, 0, 0.6], armL: [-0.4, 0, -0.6] }, talk(T, 'm2', 'shock', 'serious'));
    S.put(S.dad, DADB[0], DADB[1], 0, WIDE(), 'nervous');
    cam(C, T, u, [GARAGE[0] + 2.6, 6.6, MOMD[1] + 6.4], [GARAGE[0] + 2.2, 6.3, MOMD[1] + 5.2], [GARAGE[0] - 0.2, 4.2, GARAGE[1] - 3], null, 46, 0.01);
  }, { chip: 'A GIANT CAKE', hud: lieHud });
  // 15. d1 "What cake?": Dad, close; FWOOSH
  add(ls('d1') - 0.1, 'town', FIRE, (T, t, u, S, C) => {
    street(S, GARAGE[0], GARAGE[1], 0.9);
    garage(S, T);
    S.put(S.dad, DADB[0], DADB[1], 0, T < tFd ? WIDE() : PANIC(T, DOWN), T < tFd ? talk(T, 'd1', 'laugh', 'nervous') : 'shock');
    burn(S, S.dad, T, tFd);
    cam(C, T, u, [DADB[0] + 0.5, 4.0, DADB[1] + 8.4], [DADB[0] + 0.4, 3.8, DADB[1] + 7.6], [DADB[0], 3.4, DADB[1]], null, 46, 0.012);
  }, { chip: 'WHAT CAKE?', hud: lieHud });
  // 16. "Dad was out.": Dad sitting in the kiddie pool, steaming, arms folded
  const tSitD = ls('l08') - 0.3;
  add(ls('l08') - 0.06, 'town', FIRE, (T, t, u, S, C) => {
    street(S, POOLK[0], POOLK[1], 0.8);
    S.put(S.dad, POOLK[0] - 0.3, POOLK[1] - 0.4, 1.15, SIT(CROSS()), 'shut', poolY(1));
    S.scorch(S.dad, true);
    steamAt(S, [POOLK[0], 1.4, POOLK[1]], T, tSitD, 1.3, 5);
    S.splash([POOLK[0], 1.2, POOLK[1]], T, tSitD + 0.2, 40, { up: 7, out: 3.5, seed: 8, floor: 0.1 });
    cam(C, T, u, [POOLK[0] + 7.0, 4.3, POOLK[1] + 2.8], [POOLK[0] + 6.4, 4.1, POOLK[1] + 2.5], [POOLK[0] - 0.2, 2.3, POOLK[1] - 0.2], null, 44, 0.01);
  }, { chip: 'DAD: OUT', hud: lieHud });
  // 17. m3 "Where is everybody going?": Mom on the porch; me and Ben tiptoeing down the path with balloons
  const MOMP = [0.8, MY_H[1] + 4.0];
  add(ls('m3') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, 0, MY_H[1] + 8, 1.0);
    S.put(S.mom, MOMP[0], MOMP[1], 0.1, { armR: [-0.35, 0, 0.85], armL: [-0.35, 0, -0.85] }, talk(T, 'm3', 'shock', 'serious'), 1.25);
    const k = (T - ls('m3') + 0.1);
    S.put(S.me, -0.8, -18.4 + k * 0.8, 0, walkP(T, 5, 0.35, { armR: [-0.35, 0, 0.1], lean: 0.15 }), 'nervous');
    S.bunch.visible = true; const h = S.hand(S.me, 'R'); S.bunch.position.set(h[0], h[1], h[2]);
    S.put(S.ben, 1.0, -19.6 + k * 0.8, 0, walkP(T + 0.3, 5, 0.35, { lean: 0.15 }), 'nervous');
    cam(C, T, u, [-3.0, 6.6, -9.6], [-2.8, 6.4, -10.4], [0.4, 4.0, -22.0], null, 46, 0.01);
  }, { chip: 'WHERE IS EVERYBODY GOING?', hud: lieHud });
  // 18. me1 "Uh... nowhere!": me, frozen mid-step with the balloons; FWOOSH; Ben looks up at my pants
  add(ls('me1') - 0.1, 'town', FIRE, (T, t, u, S, C) => {
    street(S, 0, -14, 0.8);
    S.put(S.me, -0.3, -13.4, 0.25, T < tFme ? { armR: [-0.35, 0, 0.1], armL: [-0.5, 0, -0.5] } : PANIC(T, { armR: [-0.35, 0, 0.1] }), T < tFme ? talk(T, 'me1', 'laugh', 'nervous') : 'shock');
    S.bunch.visible = true; const h = S.hand(S.me, 'R'); S.bunch.position.set(h[0], h[1], h[2]);
    burn(S, S.me, T, tFme);
    S.put(S.ben, 1.0, -15.2, -0.5, { head: [-0.2, 0, 0] }, T < tFme ? 'nervous' : 'shock');
    cam(C, T, u, [0.7, 3.8, -6.2], [0.6, 3.7, -6.9], [0.2, 3.1, -13.6], null, 48, 0.01);
  }, { chip: 'NOWHERE!', hud: lieHud });
  // 19. "So was I.": me and Dad in the kiddie pool together, steaming
  add(ls('l09') - 0.1, 'town', FIRE, (T, t, u, S, C) => {
    street(S, POOLK[0], POOLK[1], 0.8);
    S.put(S.dad, POOLK[0] - 0.5, POOLK[1] - 1.2, 1.35, SIT(CROSS()), 'annoyed', poolY(1));
    S.put(S.me, POOLK[0] - 0.3, POOLK[1] + 1.15, 1.35, SIT({ armR: [-0.3, 0, 0.3], armL: [-0.3, 0, -0.3] }), 'shut', poolY(0.86));
    S.scorch(S.dad, true); S.scorch(S.me, true);
    steamAt(S, [POOLK[0], 1.4, POOLK[1]], T, ls('l09') - 0.5, 1.4, 6);
    cam(C, T, u, [POOLK[0] + 7.8, 4.2, POOLK[1] + 0.6], [POOLK[0] + 7.2, 4.1, POOLK[1] + 0.5], [POOLK[0] - 0.2, 2.2, POOLK[1]], null, 46, 0.008);
  }, { chip: 'ME: OUT', hud: lieHud });
  // 20. "By lunch, the whole town had lied to Mom.": Mom walks into town; everyone on the sidewalk smiles at her a little too hard
  const M20 = [20, SWALK - 0.6];
  add(w('l09', 3) - 0.06, 'town', DAY, (T, t, u, S, C) => {
    street(S, M20[0] + 10, M20[1] + 6, 1.4);
    const x = M20[0] + (T - w('l09', 3)) * 2.2;
    S.put(S.mom, x, M20[1], E, walkP(T, 7, 0.5), 'worried');
    S.place(S.fol, T, 30, (p) => { const k = p.i, xx = M20[0] - 6 + (k >> 1) * 2.1 + (k % 2) * 0.9, z = k % 2 ? SWALK + 2.5 : SWALK - 3.4; return [xx, z, face(xx, z, x, M20[1]) + Math.sin(p.ph * 3) * 0.1]; },
      { mode: (p) => (p.i % 3 ? 'idle' : 'clap'), face: 'grin' });
    fountainOn(S, T);
    cam(C, T, u, [M20[0] + 12.4, 4.6, M20[1] + 0.2], [M20[0] + 13.0, 4.6, M20[1] + 0.2], [x, 3.6, M20[1]], null, 48, 0.012);
  }, { chip: 'THE WHOLE TOWN', hud: lieHud });
  // 21. "The baker.": the baker steps out of the bakery with a cake: HAPPY BIRTHDAY MOM!
  const BK = [BAKERY[0] + 1.0, BAKERY[1] - 2.6], MOMB = [BAKERY[0] - 3.4, BAKERY[1] - 7.2];
  const bakerCake = (S, ry) => { S.cake2.visible = true; S.cake2.rotation.y = 0; const a = S.hand(S.baker, 'R'), b = S.hand(S.baker, 'L'); S.cake2.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.2, (a[2] + b[2]) / 2 - 1.1); };
  add(ls('l10') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, BAKERY[0], BAKERY[1] - 6, 1.0);
    fountainOn(S, T);
    S.put(S.baker, BK[0], BK[1], N, HOLDLOW(), 'shock'); bakerCake(S);
    S.put(S.mom, MOMB[0], MOMB[1], face(MOMB[0], MOMB[1], BK[0], BK[1]), {}, 'serious');
    cam(C, T, u, [BAKERY[0] + 4.4, 5.2, BAKERY[1] - 16], [BAKERY[0] + 3.8, 5.0, BAKERY[1] - 14.5], [BAKERY[0] - 0.2, 3.8, BAKERY[1] - 3.6], null, 46, 0.01);
  }, { chip: 'THE BAKER', hud: lieHud });
  // 22. bk "It's for my cat!": the baker, close, with the cake; FWOOSH
  add(ls('bk') - 0.1, 'town', FIRE, (T, t, u, S, C) => {
    street(S, BAKERY[0], BAKERY[1] - 6, 0.9);
    S.put(S.baker, BK[0], BK[1], N, HOLDLOW(T > tFbk ? { bob: Math.abs(Math.sin(T * 15)) * 0.16 } : {}), T < tFbk ? talk(T, 'bk', 'laugh', 'nervous') : 'shock'); bakerCake(S);
    burn(S, S.baker, T, tFbk);
    cam(C, T, u, [BK[0] - 0.4, 5.4, BK[1] - 8.8], [BK[0] - 0.3, 5.3, BK[1] - 8.0], [BK[0], 4.0, BK[1]], null, 48, 0.01);
  }, { chip: 'FOR MY CAT!', hud: lieHud });
  // 23. "The mayor.": the mayor by the fountain, a huge bunch of balloons behind his back
  const MY = [FOUNT[0] - 5.0, FOUNT[1] - 8.2];
  const mayorBunch = (S) => { S.bunch.visible = true; const a = S.hand(S.mayor, 'R'), b = S.hand(S.mayor, 'L'); S.bunch.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); S.bunch.scale.setScalar(1.25); };
  add(ls('l11') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, MY[0], MY[1], 1.0);
    fountainOn(S, T);
    S.put(S.mayor, MY[0], MY[1], N + 0.1, BEHIND(), 'smile'); mayorBunch(S);
    S.put(S.mom, MY[0] + 3.4, MY[1] - 3.4, face(MY[0] + 3.4, MY[1] - 3.4, MY[0], MY[1]), CROSS(), 'serious');
    cam(C, T, u, [MY[0] - 3.6, 5.4, MY[1] - 10.5], [MY[0] - 3.0, 5.2, MY[1] - 9.4], [MY[0] + 0.6, 4.9, MY[1]], null, 48, 0.01);
  }, { chip: 'THE MAYOR', hud: lieHud });
  // 24. my "Balloons? What balloons?": the mayor, close, balloons bobbing over his head; FWOOSH
  add(ls('my') - 0.1, 'town', FIRE, (T, t, u, S, C) => {
    street(S, MY[0], MY[1], 0.9);
    fountainOn(S, T);
    S.put(S.mayor, MY[0], MY[1], N + 0.1, BEHIND(T > tFmy ? { bob: Math.abs(Math.sin(T * 15)) * 0.16 } : {}), T < tFmy ? talk(T, 'my', 'laugh', 'nervous') : 'shock'); mayorBunch(S);
    burn(S, S.mayor, T, tFmy);
    cam(C, T, u, [MY[0] - 0.6, 4.4, MY[1] - 8.8], [MY[0] - 0.5, 4.3, MY[1] - 8.0], [MY[0], 4.4, MY[1]], null, 48, 0.01);
  }, { chip: 'WHAT BALLOONS?', hud: lieHud });
  // 25. "Even the fire chief.": the chief at the station, saluting Mom
  const CH = [76.2, 34.6];
  add(ls('l12') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, CH[0], CH[1], 1.0);
    S.put(S.chief, CH[0], CH[1], N + 0.05, { armR: [-0.15, 0, 0.45], armL: [-0.15, 0, -0.45], lean: -0.06 }, 'proud');
    S.put(S.mom, CH[0] + 3.4, CH[1] - 3.6, face(CH[0] + 3.4, CH[1] - 3.6, CH[0], CH[1]), {}, 'serious');
    cam(C, T, u, [CH[0] - 3.8, 5.2, CH[1] - 11.5], [CH[0] - 3.2, 5.0, CH[1] - 10.4], [CH[0] + 0.6, 4.7, CH[1]], null, 48, 0.01);
  }, { chip: 'THE FIRE CHIEF', hud: lieHud });
  // 26. fc "There is no party!": the chief, arms folded, firm; FWOOSH
  add(ls('fc') - 0.1, 'town', FIRE, (T, t, u, S, C) => {
    street(S, CH[0], CH[1], 0.9);
    S.put(S.chief, CH[0], CH[1], N + 0.05, T < tFfc ? CROSS() : PANIC(T, DOWN), T < tFfc ? talk(T, 'fc', 'shock', 'serious') : 'shock');
    burn(S, S.chief, T, tFfc);
    cam(C, T, u, [CH[0] - 0.4, 4.8, CH[1] - 9.4], [CH[0] - 0.3, 4.7, CH[1] - 8.6], [CH[0], 4.2, CH[1]], null, 48, 0.01);
  }, { chip: 'NO PARTY!', hud: lieHud });
  // 27. "The fire trucks ran out of water.": the hose sputters dry; the baker, the mayor and the chief sit in the fountain, steaming
  const tDry = w('l13', 4);
  add(ls('l13') - 0.1, 'town', FIRE, (T, t, u, S, C) => {
    street(S, FOUNT[0], FOUNT[1], 1.2);
    fountainOn(S, T, 0.6);
    S.truck.g.position.set(FOUNT[0] + 9.5, 0, FOUNT[1] + 9.5); S.truck.g.rotation.y = Math.PI; S.truck.flash(T, true);
    S.put(S.ff1, FOUNT[0] + 8.6, FOUNT[1] - 2.6, W + 0.15, { armR: [-1.25 + (T > tDry ? Math.sin(T * 16) * 0.25 : 0), 0, -0.1], armL: [-1.1, 0, 0.3] }, T > tDry ? 'worried' : 'serious'); S.nozzle.visible = true;
    hose(S, T, ls('l13') - 0.6, [FOUNT[0] + 3.5, 1.8, FOUNT[1] - 3.0], { dur: tDry - ls('l13') + 0.5, rate: 220 });
    if (T > tDry) hose(S, T, tDry, [FOUNT[0] + 6.4, 0.2, FOUNT[1] - 4.2], { rate: 6, speed: 2.5, seed: 9, jet: S.jet3 });
    const sitters = [[S.baker, FOUNT[0] - 3.4, FOUNT[1] - 2.8, N + 0.4, 1.04], [S.mayor, FOUNT[0] + 0.1, FOUNT[1] - 3.9, N, 1.05], [S.chief, FOUNT[0] + 3.4, FOUNT[1] - 2.6, N - 0.4, 1.04]];
    for (const [c, x, z, ry, s] of sitters) { S.put(c, x, z, ry, SIT(CROSS()), 'annoyed', fountY(s)); S.scorch(c, true); steamAt(S, [x, 1.8, z], T, ls('l13') - 1, 0.8, 40 + Math.round(x)); }
    cam(C, T, u, [FOUNT[0] + 3.0, 10.4, FOUNT[1] - 24.0], [FOUNT[0] + 2.6, 9.6, FOUNT[1] - 22.4], [FOUNT[0] + 3.0, 2.6, FOUNT[1] - 0.5], null, 50, 0.01);
  }, { chip: 'OUT OF WATER', hud: lieHud });

  // ===== MOM AND BEN =====
  // the living room: Ben in front of the window; Mom kneels to him; the town crams into the window behind
  const BEN2 = [5.0, -6.6], MOM2 = [3.1, -3.7];
  const momKneel = (S, f, pose = {}, at = MOM2) => S.put(S.mom, at[0], at[1], face(at[0], at[1], BEN2[0], BEN2[1]), KNEEL(0.98, { armR: [-0.7, 0, -0.3], armL: [-0.7, 0, 0.3], lean: 0.12, ...pose }), f, kneelY(0.98));
  const benStand = (S, f, pose = {}) => S.put(S.ben, BEN2[0], BEN2[1], face(BEN2[0], BEN2[1], MOM2[0], MOM2[1]), pose, f);
  const WZ = WIN[1] - 1.3;
  const windowFaces = (S, T, f = 'nervous', up = false) => {
    const bob = (k) => Math.sin(T * 2.2 + k) * 0.06;
    const hop = (k) => (up ? Math.abs(Math.sin(T * 7 + k)) * 0.25 : 0);
    S.put(S.dad, WIN[0] - 1.45, WZ, 0.06, {}, f, 3.4 + bob(0) + hop(0));
    S.put(S.mayor, WIN[0] + 1.45, WZ - 0.1, -0.06, {}, f, 3.16 + bob(1) + hop(1));
    S.put(S.me, WIN[0] - 1.45, WZ + 0.1, 0.05, {}, f, 0.87 + bob(3) + hop(3));
    S.put(S.baker, WIN[0] + 1.45, WZ + 0.1, -0.05, {}, f, -0.35 + bob(4) + hop(4));
    S.put(S.chief, WIN[0] + 3.7, WZ - 0.4, -0.25, { head: [0, 0, 0.3] }, f, 1.6 + bob(2) + hop(2));
  };
  // 28. "Then Mom found Ben.": Ben drawing on the rug; Mom walks in
  add(ls('l14') - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset();
    S.put(S.ben, BEN2[0], BEN2[1] + 0.4, 0.15, SIT({ armR: [-1.2 + Math.sin(T * 9) * 0.12, 0, -0.1] }), 'happy', groundY(0.6)); S.crayon.visible = true;
    const k = clamp((T - ls('l14') + 0.1) / 1.2);
    S.put(S.mom, lerp(-3.5, MOM2[0], easeOut(k)), lerp(1.4, MOM2[1], easeOut(k)), face(-3.5, 1.4, BEN2[0], BEN2[1]), k < 1 ? walkP(T, 7, 0.5) : {}, 'sweet');
    cam(C, T, u, [12.8, 6.8, 6.0], [12.0, 6.4, 5.2], [3.8, 3.0, -5.0], null, 50, 0.01);
  }, { chip: 'MOM FOUND BEN' });
  // 29. m4 "Ben, sweetie. Is something going on?": over Ben's shoulder, Mom kneeling, gentle
  add(ls('m4') - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset();
    momKneel(S, talk(T, 'm4', 'happy', 'sweet'));
    benStand(S, 'nervous');
    cam(C, T, u, [8.8, 4.4, -8.0], [8.6, 4.3, -7.7], [MOM2[0], 3.2, MOM2[1]], null, 44, 0.008);
  }, { chip: 'IS SOMETHING GOING ON?' });
  // 30. "Ben can't lie.": Ben, close, worried
  add(ls('l15') - 0.1, 'home', TENSE, (T, t, u, S, C) => {
    S.reset();
    benStand(S, 'worried');
    momKneel(S, 'sweet');
    cam(C, T, u, [4.6, 3.2, -2.8], [4.65, 3.15, -3.2], [BEN2[0], 2.8, BEN2[1]], null, 42, 0.006);
  }, { chip: 'BEN CAN\'T LIE' });
  // 31. "But if he tells the truth, the surprise is ruined.": the whole gang crammed into the window, sweating
  add(w('l15', 3) - 0.06, 'home', TENSE, (T, t, u, S, C) => {
    S.reset();
    windowFaces(S, T, 'nervous');
    benStand(S, 'worried');
    cam(C, T, u, [WIN[0], 6.6, WIN[1] + 8.6], [WIN[0], 6.6, WIN[1] + 7.8], [WIN[0], 6.6, WIN[1] - 1.3], null, 46, 0.008);
  }, { chip: 'DON\'T SAY IT…' });
  // 32. "The whole town held its breath.": wide: Mom, Ben, the window full of faces; a slow push
  add(ls('l16') - 0.1, 'home', TENSE, (T, t, u, S, C) => {
    S.reset();
    windowFaces(S, T, 'shut');
    momKneel(S, 'sweet');
    benStand(S, 'worried');
    cam(C, T, u, [9.8, 6.4, 7.8], [9.0, 6.0, 6.0], [5.0, 4.4, -8.0], null, 46, 0.006);
  }, { chip: '…' });
  // 33. b2 "Mom... I'm not allowed to tell you.": Ben, close, honest
  add(ls('b2') - 0.1, 'home', TENSE, (T, t, u, S, C) => {
    S.reset();
    benStand(S, talk(T, 'b2', 'happy', 'sweet'), { armR: [-0.3, 0, -0.25], armL: [-0.3, 0, 0.25] });
    momKneel(S, 'sweet');
    windowFaces(S, T, 'shut');
    cam(C, T, u, [4.7, 3.1, -3.6], [4.8, 3.05, -4.2], [BEN2[0], 2.8, BEN2[1]], null, 42, 0.006);
  }, { chip: 'NOT ALLOWED TO TELL' });
  // 34. "That's not a lie.": the window: relief, arms up
  add(ls('l17') - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset();
    windowFaces(S, T, 'laugh', true);
    benStand(S, 'sweet');
    cam(C, T, u, [WIN[0], 6.6, WIN[1] + 8.0], [WIN[0], 6.6, WIN[1] + 7.4], [WIN[0], 6.6, WIN[1] - 1.3], null, 46, 0.008);
  }, { chip: 'NOT A LIE!' });
  // 35. "His pants didn't even get warm.": low on Ben's legs: nothing; up to his face; Mom hugs him
  add(w('l17', 4) - 0.06, 'home', HOME, (T, t, u, S, C) => {
    S.reset();
    benStand(S, 'happy');
    momKneel(S, 'happy');
    windowFaces(S, T, 'happy');
    cam(C, T, u, [6.4, 1.0, -3.4], [6.2, 2.9, -3.2], [BEN2[0], 0.9, BEN2[1]], [BEN2[0], 2.8, BEN2[1]], 44, 0.006, sm);
  }, { chip: 'NOT EVEN WARM' });

  // ===== THE PARTY =====
  const DOOR = [0, MY_H[1] + 1.2], MOMN = [0, -18.4];
  // the people hiding behind the hedge: crouched (sunk out of sight) until tJump, then up
  const tJump = w('l18', 5) + 0.02;
  const jumpY = (T, i = 0) => { const k = T - tJump - (i % 5) * 0.03; return k < 0 ? -3.4 : k < 0.55 ? lerp(-3.4, 0, easeOut(k / 0.25)) + Math.max(0, Math.sin(clamp((k - 0.1) / 0.45) * Math.PI)) * 1.2 : 0; };
  const HID = [];
  { let i = 0; for (let r = 0; r < 3; r++) for (let k = 0; k < 13; k++) { if (Math.abs(-9.6 + k * 1.6 + (r % 2) * 0.8) < 2.4) continue; HID.push([-9.6 + k * 1.6 + (r % 2) * 0.8 + Math.sin(i * 5.1) * 0.25, HEDGE_Z + 1.5 + r * 1.5 + Math.sin(i * 2.3) * 0.3]); i++; } }
  const hiders = (S, T, mode = 'cheer', face = null, { n = HID.length, y = null } = {}) =>
    S.place(S.fol, T, n, (p) => { const [x, z] = HID[p.i]; return [x, z, N + Math.sin(p.ph * 4) * 0.2, y ?? jumpY(T, p.i)]; }, { mode, face });
  const MAIN = { dad: [-3.0, HEDGE_Z + 1.0], me: [-5.4, HEDGE_Z + 1.2], ben: [3.0, HEDGE_Z + 1.0], baker: [5.4, HEDGE_Z + 1.2], mayor: [7.8, HEDGE_Z + 1.1], chief: [-8.4, HEDGE_Z + 1.1] };
  const night = (S, x = 0, z = -16, k = 1.2) => { street(S, x, z, k, 2); S.cakeG.position.set(PARTY_CAKE[0], 0.05, PARTY_CAKE[1]); S.cakeG.scale.setScalar(0.9); S.cakeG.rotation.y = Math.PI - 0.35; };
  // 36. "That night,": our house at night; dark yard; Mom steps out of the front door
  add(ls('l18') - 0.1, 'town', NIGHT, (T, t, u, S, C) => {
    night(S);
    S.partyOn(0);
    const k = clamp((T - ls('l18') + 0.1) / 1.0);
    S.put(S.mom, DOOR[0], DOOR[1] + k * 2.4, 0, walkP(T, 6, 0.4), 'smile', 1.25);
    hiders(S, T, 'idle', 'shut', { y: -3.4 });
    cam(C, T, u, [7.5, 5.8, 4.0], [6.8, 5.8, 2.6], [0, 5.0, -23], null, 48, 0.01);
  }, { chip: 'THAT NIGHT…' });
  // 37. "the whole town jumped out": over Mom's shoulder from the porch: the hedge erupts with people; lights on
  add(w('l18', 5) - 0.06, 'town', NIGHT, (T, t, u, S, C) => {
    night(S);
    S.partyOn(clamp((T - tJump) / 0.12));
    S.put(S.mom, 0.4, MY_H[1] + 4.8, 0, T < tJump + 0.1 ? {} : CHEEKS(), T < tJump + 0.1 ? 'smile' : 'shock', 1.25);
    hiders(S, T, T > tJump ? 'cheer' : 'idle', T > tJump ? 'laugh' : 'shut');
    for (const [k, c] of Object.entries(MAIN)) S.put(S[k], c[0], c[1], N, UPV(), 'laugh', jumpY(T, 3));
    cam(C, T, u, [0.8, 4.4, -24.5], [0.7, 4.6, -23.6], [0, 3.8, HEDGE_Z], null, 60, 0.012);
  }, { chip: 'THE WHOLE TOWN' });
  // 38. sp "Surprise!": from the yard: Dad front and centre, everyone cheering, confetti
  add(ls('sp') - 0.1, 'town', NIGHT, (T, t, u, S, C) => {
    night(S);
    hiders(S, T, 'cheer', 'laugh', { y: 0 });
    S.put(S.dad, 0.2, HEDGE_Z + 0.4, N, UPV({ bob: Math.abs(Math.sin(T * 7)) * 0.2 }), talk(T, 'sp', 'laugh', 'laugh'));
    S.put(S.me, -2.6, HEDGE_Z + 0.9, N + 0.2, UPV(), 'laugh'); S.put(S.ben, 2.4, HEDGE_Z + 0.6, N - 0.2, UPV(), 'laugh');
    S.put(S.baker, 4.8, HEDGE_Z + 1.4, N - 0.3, UPV(), 'laugh'); S.put(S.mayor, -5.2, HEDGE_Z + 1.5, N + 0.3, UPV(), 'laugh');
    for (const [k, p] of [[0, [-4, 6, -12]], [1, [4, 6, -12]], [2, [0, 7, -11]], [3, [-8, 6, -11]], [4, [8, 6, -11]]]) S.confetti(p, T, ls('sp') + k * 0.06, 70, { up: 7, out: 5, seed: 50 + k });
    cam(C, T, u, [0.8, 4.4, -21.4], [0.6, 4.6, -22.6], [0, 4.6, HEDGE_Z], null, 50, 0.014);
  }, { chip: 'SURPRISE!' });
  // 39. m5 "Oh my goodness! I had no idea!": Mom, close, hands on her cheeks; FWOOSH — Mom's pants!
  const tFm = le('m5') + 0.05;
  add(ls('m5') - 0.1, 'town', NIGHT, (T, t, u, S, C) => {
    night(S, 0, MOMN[1]);
    S.put(S.mom, MOMN[0], MOMN[1], 0, T < tFm ? WOW() : PANIC(T, DOWN), T < tFm ? talk(T, 'm5', 'shock', 'starry') : 'shock');
    burn(S, S.mom, T, tFm);
    for (const [k, p] of [[0, [-3, 7, -21]], [1, [3, 7, -21]]]) S.confetti(p, T, ls('m5') - 1.0 + k * 0.1, 50, { up: 3, out: 4, seed: 60 + k });
    cam(C, T, u, [0.5, 3.9, MOMN[1] + 7.6], [0.4, 3.8, MOMN[1] + 6.8], [0, 3.5, MOMN[1]], null, 46, 0.01);
  }, { chip: 'NO IDEA?', hud: (T) => (T >= tFm ? hud(1, tFm, T, 'MOM: 1 LIE') : null) });
  // 40. "Mom knew. The whole time.": everyone turns to Mom; she grins, busted
  const ring = (S, T, mode = 'laugh', f = 'laugh') => S.place(S.fol, T, HID.length, (p) => { const [x, z] = HID[p.i]; return [x, z, face(x, z, MOMN[0], MOMN[1]) + Math.sin(p.ph * 4) * 0.15, 0]; }, { mode, face: f });
  add(ls('l19') - 0.1, 'town', NIGHT, (T, t, u, S, C) => {
    night(S, 0, MOMN[1]);
    S.put(S.mom, MOMN[0], MOMN[1], N - 0.12, SHRUG(), 'winkGrin'); burning(S, S.mom, T);
    ring(S, T, T < w('l19', 2) ? 'gasp' : 'laugh', T < w('l19', 2) ? 'shock' : 'laugh');
    S.put(S.dad, 2.6, -16.6, face(2.6, -16.6, MOMN[0], MOMN[1]), WOW(), 'shock');
    S.put(S.ben, -2.2, -16.8, face(-2.2, -16.8, MOMN[0], MOMN[1]), {}, 'shock');
    cam(C, T, u, [1.2, 4.6, -25.0], [0.9, 4.5, -24.4], [0, 3.6, -17.0], null, 56, 0.01);
  }, { chip: 'MOM KNEW', hud: () => hud(1, null, 0, 'MOM: 1 LIE') });
  // 41. d2 "Who told you?": Dad, close, arms out
  add(ls('d2') - 0.1, 'town', NIGHT, (T, t, u, S, C) => {
    night(S, 3, MOMN[1] + 2);
    S.put(S.dad, 2.6, -16.6, face(2.6, -16.6, MOMN[0], MOMN[1]), SHRUG(), talk(T, 'd2', 'shock', 'worried'));
    S.scorch(S.dad, true);
    S.put(S.mom, MOMN[0], MOMN[1], face(MOMN[0], MOMN[1], 2.6, -16.6), SHRUG(), 'smirk'); burning(S, S.mom, T);
    cam(C, T, u, [0.8, 4.8, -20.6], [0.9, 4.75, -20.2], [2.6, 4.5, -16.6], null, 44, 0.01);
  }, { chip: 'WHO TOLD YOU?' });
  // 42. "Nobody.": Mom, sitting in the kiddie pool, steaming, very pleased with herself
  add(ls('m6') - 0.1, 'town', NIGHT, (T, t, u, S, C) => {
    night(S, POOLK[0], POOLK[1], 0.9);
    S.put(S.mom, POOLK[0] - 0.3, POOLK[1] - 0.4, 1.15, SIT(CROSS()), talk(T, 'm6', 'smirk', 'smirk'), poolY(0.98));
    S.scorch(S.mom, true);
    steamAt(S, [POOLK[0] - 0.3, 1.3, POOLK[1] - 2.2], T, ls('m6') - 1.2, 0.7, 9);
    cam(C, T, u, [POOLK[0] + 6.8, 4.1, POOLK[1] + 2.6], [POOLK[0] + 6.2, 4.0, POOLK[1] + 2.3], [POOLK[0] - 0.2, 2.5, POOLK[1] - 0.2], null, 44, 0.008);
  }, { chip: 'NOBODY' });
  // 43. "Your pants did.": a low slide along a row of burnt pants: Dad, me, the baker, the mayor, the chief; heads hang
  const ROW = [['chief', -5.6], ['mayor', -3.6], ['baker', -1.6], ['dad', 0.4], ['me', 2.4]];
  add(w('m6', 1) - 0.06, 'town', NIGHT, (T, t, u, S, C) => {
    night(S, -1.6, -20);
    for (const [k, x] of ROW) { const h0 = S.put(S[k], x, -22.2, 0.05, { armR: [-0.2, 0, -0.1], armL: [-0.2, 0, 0.1], ...(T > w('m6', 3) ? DOWN : {}) }, T > w('m6', 3) ? 'nervous' : 'shock'); S.scorch(S[k], true); void h0;
      const h = S.hips(S[k]); S.smoke([h[0], h[1] - 0.2, h[2] + 0.4], T, w('m6', 1) - 1.0 + x * 0.07, { cnt: 2, every: 0.5, dur: 1.4, rise: 2.4, size: 0.7, spread: 0.25, color: 0xa0a0a6, op: 0.55, seed: 80 + Math.round(x * 3) }); }
    cam(C, T, u, [3.0, 1.6, -14.8], [-5.2, 3.0, -14.8], [2.4, 1.8, -22.2], [-5.6, 3.8, -22.2], 54, 0.006, (x) => x);
  }, { chip: 'BURNT PANTS' });
  // 44. "Then Ben gave her his card.": Ben walks up with a card held high; Mom kneels
  const BEN3 = [0, -20.6], MOM3 = [0, -18.6];
  const card = (S) => { S.card.visible = true; const a = S.hand(S.ben, 'R'), b = S.hand(S.ben, 'L'); S.card.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.2, (a[2] + b[2]) / 2 + 0.3); S.card.rotation.set(-0.12, S.ben.root.rotation.y, 0); };
  add(ls('l20') - 0.1, 'town', NIGHT, (T, t, u, S, C) => {
    night(S, 0, -16.5);
    const k = clamp((T - ls('l20') + 0.1) / 1.1);
    S.put(S.ben, BEN3[0], BEN3[1] - 2.6 * (1 - easeOut(k)), face(BEN3[0], BEN3[1], MOM3[0], MOM3[1]) - 0.5, k < 1 ? walkP(T, 7, 0.4, HOLDLOW()) : HOLDLOW(), 'sweet'); card(S);
    S.put(S.mom, MOM3[0], MOM3[1], N, KNEEL(0.98, { armR: [-0.4, 0, 0.3], armL: [-0.4, 0, -0.3] }), 'sweet', kneelY(0.98)); S.scorch(S.mom, true);
    ring(S, T, 'idle', 'sweet');
    cam(C, T, u, [-6.6, 4.0, -20.0], [-6.2, 3.9, -20.0], [0, 2.8, -19.6], null, 50, 0.008);
  }, { chip: 'A CARD FROM BEN' });
  // 45. "It said, you're the best mom in the whole world.": the card, close
  add(w('l20', 6) - 0.06, 'town', NIGHT, (T, t, u, S, C) => {
    night(S, 0, -16.5);
    S.put(S.ben, BEN3[0], BEN3[1], 0, HOLDLOW(), 'sweet'); card(S);
    const c = S.card.position;
    cam(C, T, u, [c.x + 0.3, c.y + 0.9, c.z + 5.2], [c.x + 0.15, c.y + 0.8, c.z + 4.5], [c.x, c.y + 0.55, c.z], null, 42, 0.004);
  }, { chip: 'BEST MOM IN THE WHOLE WORLD' });
  // 46. "Not even a spark.": Ben's pants: nothing. Mom hugs him; the crowd melts
  add(ls('l21') - 0.1, 'town', NIGHT, (T, t, u, S, C) => {
    night(S, 0, -16.5);
    S.put(S.ben, 0, -19.2, 0, { armR: [-0.35, 0, 0.2], armL: [-0.35, 0, -0.2] }, 'happy');
    S.put(S.mom, 0, -20.1, 0, { armR: [-0.32, 0, -0.5], armL: [-0.32, 0, 0.5], lean: 0.08, head: [0.12, 0, 0.1] }, 'sweet'); S.scorch(S.mom, true);
    ring(S, T, 'idle', 'sweet');
    cam(C, T, u, [0.3, 1.1, -14.2], [0.3, 4.3, -14.4], [0, 1.1, -19.2], [0, 4.0, -19.8], 46, 0.008, sm);
  }, { chip: 'NOT EVEN A SPARK' });
  const PARTY = [];
  for (let r = 0; r < 2; r++) for (let k = 0; k < 9; k++) PARTY.push([-8.4 + k * 2.1 + r * 1.05 + Math.sin(k * 3.1 + r) * 0.2, -26.2 - r * 1.6, 1.25]);
  for (const x of [-9.2, -7.2, -5.2, 5.2, 7.2, 9.2]) PARTY.push([x, -24.0 + Math.sin(x) * 0.3, 0]);
  const party = (S, T) => S.place(S.fol, T, PARTY.length, (p) => { const [x, z, y] = PARTY[p.i]; return [x, z, face(x, z, 0, -17.4) + Math.sin(p.ph * 4) * 0.15, y]; }, { mode: 'cheer', face: 'laugh' });
  // 47. b3 "Happy birthday, Mommy!": Mom lifts Ben up; the whole town cheers; candles on the giant cake; confetti; crane up
  add(ls('b3') - 0.1, 'town', NIGHT, (T, t, u, S, C) => {
    night(S, 2, -16, 1.4);
    S.cakeG.userData.light(T, true);
    S.put(S.mom, 0, -17.4, 0.1, { armR: [-2.75, 0, 0.5], armL: [-0.95, 0, 0.2] }, 'laugh'); S.scorch(S.mom, true);
    S.mom.root.updateMatrixWorld(true);
    { const v = S.mom.torso.localToWorld(V.set(1.1, 0.4, 0.45)); S.put(S.ben, v.x, v.z, 0.3, UPV({ legL: [-1.2, 0, 0], legR: [-1.2, 0, 0] }), talk(T, 'b3', 'laugh', 'laugh'), v.y - 1.25); }
    S.put(S.dad, 2.6, -19.4, -0.3, UPV(), 'laugh'); S.put(S.me, -2.6, -19.2, 0.3, UPV(), 'laugh');
    S.put(S.baker, 1.4, -21.6, -0.15, UPV(), 'laugh'); S.put(S.mayor, -1.6, -21.8, 0.15, UPV(), 'laugh'); S.put(S.chief, -3.4, -22.8, 0.3, UPV(), 'laugh');
    for (const k of ['dad', 'me', 'baker', 'mayor', 'chief']) S.scorch(S[k], true);
    party(S, T);
    for (const [k, p] of [[0, [-4, 9, -21]], [1, [4, 9, -21]], [2, [0, 10, -22]], [3, [-7, 8, -19]], [4, [7, 8, -19]]]) S.confetti(p, T, ls('b3') + 0.25 + k * 0.15, 80, { up: 6, out: 6, seed: 70 + k });
    cam(C, T, u, [0.5, 4.6, -11.0], [0.6, 7.6, -5.6], [0.5, 4.6, -17.6], [0.3, 5.4, -19.6], 50, 0.01, sm);
  }, { chip: 'HAPPY BIRTHDAY, MOM!' });

  shots.sort((a, b) => a.start - b.start);
  return { shots };
}
