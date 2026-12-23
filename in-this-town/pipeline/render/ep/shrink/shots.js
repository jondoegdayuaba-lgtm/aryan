// Shot list for "In This Town - One Inch Shorter" (Part 24). Bright Roblox style, cuts every 1–3 s, with label chips and a
// height counter (📏) in the "EVERY X = Y" rule format of the reference clips. Complaining: a squash, a puff, "-1 INCH".
// Saying thank you: a sparkle, a stretch, "+1 INCH".
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeTown, makeHome, NWALK, SWALK, MY_H, STOP, SCHOOL, PICNIC, WIN, SILL, TABLE, ARM, DOOR, BRICK, DOGBED } from './sets.js';

export const makers = { town: () => makeTown(), home: () => makeHome() };
export const captionStyle = { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.35,
  emoji: { complain: '😤', complained: '😤', shrink: '📉', inch: '📏', traffic: '🚗', hot: '🥵', broccoli: '🥦', mondays: '📅', monday: '📅', tiny: '🤏',
    zoe: '👧', cereal: '🥣', soggy: '🤢', itchy: '😖', cat: '🐱', dog: '🐶', school: '🏫', grandpa: '👴', brick: '🧱', tallest: '🦒', bus: '🚌',
    sun: '☀️', disappear: '😱', rain: '🌧️', flowers: '🌷', grew: '📈', tall: '🦒', breakfast: '🥞', biscuit: '🐶', lunch: '🍎', dinner: '🍗',
    fair: '😤', thank: '🙏', thanks: '🙏' } };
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
    C.fov = fov; C.near = 0.05; C.far = 5000; C.updateProjectionMatrix();
  };
  const shots = [];
  const sm = (x) => smooth(0, 1, x);
  // the kitchen's front wall shows only when the camera is inside the room
  const add = (start, set, fx, run, extra = {}) => shots.push({ start, set, fx, run: (T, t, u, S, C, f) => { run(T, t, u, S, C, f); if (S.front) S.front.visible = C.position.z < 10.4; }, ...extra });
  const DAY = { exposure: 1.02, bloom: [0.4, 0.5, 0.85], vignette: 0.2, sat: 1.18 };
  const HOT = { exposure: 1.03, bloom: [0.6, 0.5, 0.8], vignette: 0.24, sat: 1.25 };
  const HOME = { exposure: 1.0, bloom: [0.4, 0.5, 0.85], vignette: 0.28, sat: 1.15 };
  const RAIN = { exposure: 0.96, bloom: [0.35, 0.5, 0.85], vignette: 0.36, sat: 0.95 };
  const WARM = { exposure: 1.04, bloom: [0.55, 0.5, 0.8], vignette: 0.3, sat: 1.22 };

  // ---------- helpers ----------
  const E = Math.PI / 2, W = -Math.PI / 2, N = Math.PI;    // facing east (+x) / west (-x) / north (-z)
  const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const street = (S, x, z, k = 1, y = 0) => { S.reset(); S.light(x, z, k, y); };
  const walkP = (T, rate = 8, amp = 0.55, x = {}) => ({ walk: T * rate, walkAmp: amp, ...x });
  const SIT = (x = {}) => ({ sit: true, armL: [-0.55, 0, 0.12], armR: [-0.55, 0, -0.12], ...x });
  const CROSS = (x = {}) => ({ armR: [-1.45, 0, 1.15], armL: [-1.45, 0, -1.15], ...x });     // arms folded
  const OPEN = (x = {}) => ({ armR: [-0.6, 0, -1.0], armL: [-0.6, 0, 1.0], ...x });
  const UPV = (x = {}) => ({ armR: [-2.75, 0, 0.55], armL: [-2.75, 0, -0.55], ...x });
  const WOW = (x = {}) => ({ armR: [-2.05, 0, 0.8], armL: [-2.05, 0, -0.8], ...x });
  const CHEEKS = (x = {}) => ({ armR: [-2.45, 0, -0.62], armL: [-2.45, 0, 0.62], ...x });
  const SHRUG = (x = {}) => ({ armR: [-0.5, 0, 0.75], armL: [-0.5, 0, -0.75], ...x });
  const POINT = (x = {}) => ({ armR: [-1.55, 0, -0.05], ...x });
  const HOLD = (x = {}) => ({ armR: [-1.15, 0, -0.32], armL: [-1.15, 0, 0.32], ...x });
  const FISTS = (T, x = {}) => ({ armR: [-0.25 + Math.sin(T * 14) * 0.12, 0, 0.42], armL: [-0.25 - Math.sin(T * 14) * 0.12, 0, -0.42], lean: -0.08, ...x });   // a stompy tantrum
  const STOMP = (T, x = {}) => { const s = Math.sin(T * 11); return { ...FISTS(T), legR: [s > 0 ? -s * 0.45 : 0, 0, 0], bob: Math.max(0, s) * 0.1, ...x }; };
  const SHAKE = (T, x = {}) => ({ armR: [-1.0 + Math.sin(T * 16) * 0.35, 0, 0.3], armL: [-1.0 - Math.sin(T * 16) * 0.35, 0, -0.3], lean: -0.1, ...x });   // shaking both fists
  const SCRATCH = (T, x = {}) => ({ armR: [-1.6 + Math.sin(T * 22) * 0.18, 0, -0.95], armL: [-1.4 - Math.sin(T * 22) * 0.18, 0, 0.95], twist: Math.sin(T * 11) * 0.12, ...x });
  const SHADE = (x = {}) => ({ armR: [-2.6, 0, -0.5], head: [-0.25, 0, 0], ...x });
  const FAN = (T, x = {}) => ({ armR: [-2.3 + Math.sin(T * 18) * 0.25, 0, 0.8], ...x });
  const WAVE = (T, x = {}) => ({ armR: [-2.75 + Math.sin(T * 12) * 0.22, 0, 0.4 + Math.sin(T * 12) * 0.25], ...x });
  const HIPS = (x = {}) => ({ armR: [0.2, 0, 0.62], armL: [0.2, 0, -0.62], ...x });
  const LAUGH = (T, k = 1, x = {}) => ({ armR: [-0.4, 0, 0.5], armL: [-0.4, 0, -0.5], lean: 0.25 * k + Math.sin(T * 17) * 0.05 * k, bob: Math.abs(Math.sin(T * 17)) * 0.12 * k, head: [-0.25 * k, 0, Math.sin(T * 8.5) * 0.08 * k], ...x });
  const DOWN = { head: [0.42, 0, 0] };
  const UP = { head: [-0.45, 0, 0] };
  const groundY = (s) => -1.36 * s;
  const seatY = (top, s) => top - 1.36 * s;
  const talk = (T, id, open = 'yell', closed = 'annoyed') => {
    const L = line(id); if (T < L.s || T > L.e) return closed;
    for (let i = 0; i < L.words.length; i++) { const s = L.words[i].s, e = we(id, i); if (T >= s && T < e) return (T - s) / Math.max(0.08, e - s) < 0.6 ? open : closed; }
    return closed;
  };
  // a pop at t0 (shrink or grow): the body squashes, wobbles and settles
  const squash = (T, t0, k = 1) => { const a = T - t0; if (a < 0 || a > 0.8) return 0; return 0.24 * k * Math.exp(-a * 6.5) * Math.cos(a * 24); };
  const sized = (c, s, q = 0) => c.root.scale.set(s * (1 + q * 0.55), s * (1 - q), s * (1 + q * 0.55));
  // effects at a character: a puff of dust and a red "-1 INCH" (shrink), or a sparkle and a green "+1 INCH" (grow)
  const shrinkFx = (S, c, T, t0, { tag = 1, seed = 1 } = {}) => {
    const s = c.root.scale.y, p = c.root.position, h = S.headTop(c, 2.2);
    S.puff([p.x, p.y + 0.9 * s, p.z], T, t0, { cnt: 8, dur: 0.75, size: 3.4 * s, spread: 2.2 * s, rise: 0.9 * s, seed, color: 0xf4f0ea });
    S.tag('-1 INCH', h, T, t0 + 0.05, { size: tag, rise: 1.0 * tag });
  };
  const growFx = (S, c, T, t0, { tag = 1, seed = 1 } = {}) => {
    const s = c.root.scale.y, p = c.root.position, h = S.headTop(c, 2.2);
    const k = (T - t0) / 0.6; if (k >= 0 && k < 1) S.burst2([p.x, p.y + 3.0 * s, p.z], 6.5 * s * (0.6 + k), (1 - k) * 0.95, k * 2);
    S.tag('+1 INCH', h, T, t0 + 0.05, { size: tag, rise: 1.0 * tag, grow: true });
  };

  // ---------- heights ----------
  const IN = 0.83 / 54;                     // character scale per inch (Zoe at 54 in = 0.83)
  const ME_IN = 56;
  const ftIn = (n) => { n = Math.round(n); return `${Math.floor(n / 12)}' ${n % 12}"`; };
  // Zoe's height (inches) through the story: pops (complaints/thanks), and spins (time passing)
  const ZEV = [];
  const pop = (t, v) => ZEV.push({ t, v, d: 0 });
  const spin = (t, v, d) => ZEV.push({ t, v, d });
  const tZ1 = le('z1') + 0.04, tZ2 = le('z2') + 0.04, tZ3 = le('z3') + 0.04;
  pop(tZ1, 49); pop(tZ2, 48); pop(tZ3, 47);
  spin(ls('l04') + 0.2, 22, w('l04', 8) - ls('l04') - 0.1);
  const tZ4 = ['z4a', 'z4b', 'z4c'].map((id) => le(id) + 0.03);
  pop(tZ4[0], 21); pop(tZ4[1], 20); pop(tZ4[2], 19);
  spin(ls('l10'), 4, w('l10', 5) - ls('l10'));
  const tGrow = w('l14', 2) + 0.05; pop(tGrow, 5);
  const tG16 = [ls('l16') + 0.35, ls('l16') + 0.85]; pop(tG16[0], 6); pop(tG16[1], 7);
  const tZ9 = le('z9') + 0.02, tZ10 = le('z10') + 0.02, tZ11 = le('z11') + 0.02;
  pop(tZ9, 8); pop(tZ10, 9); pop(tZ11, 10);
  spin(ls('l17') + 0.15, 54, w('l17', 6) - ls('l17') + 0.1);
  spin(ls('l18') + 0.15, 60, w('l18', 4) - ls('l18') + 0.2);
  const tZ12 = le('z12') + 0.04; pop(tZ12, 61);
  { let v = 50; for (const e of ZEV) { e.from = v; v = e.v; } }
  const zIn = (T) => { let v = 50; for (const e of ZEV) { if (T < e.t) break; v = e.d ? lerp(e.from, e.v, sm(clamp((T - e.t) / e.d))) : e.v; } return v; };
  const zPop = (T) => { let t = -9; for (const e of ZEV) { if (T < e.t) break; if (!e.d) t = e.t; } return t; };
  const zGrow = (T) => { let g = false; for (const e of ZEV) { if (T < e.t) break; g = e.v > e.from; } return g; };
  const zs = (T) => zIn(T) * IN;
  const tMe = le('me1') + 0.03;
  const meIn = (T) => (T >= tMe ? ME_IN - 1 : ME_IN);
  // put Zoe at her height for time T, with her squash
  const zoe = (S, T, x, z, ry, pose, f, y = 0, extra = 1) => { S.put(S.zoe, x, z, ry, pose, f, y); sized(S.zoe, zs(T) * extra, squash(T, zPop(T), zGrow(T) ? -0.8 : 1)); return S.zoe; };
  const zoeFx = (S, T, o = {}) => { const t = zPop(T); if (T - t < 1.4) (zGrow(T) ? growFx : shrinkFx)(S, S.zoe, T, t, o); };
  const hudZ = (T) => { const t = zPop(T); let sp = null; for (const e of ZEV) { if (T < e.t) break; if (e.d) sp = T < e.t + e.d ? e.t : sp; } return { icon: '📏', text: `ZOE: ${ftIn(zIn(T))}`, pop: T - t < 1.0 ? T - t : sp != null ? (T - sp) % 0.5 : null }; };
  const hudMe = (T) => ({ icon: '📏', text: `ME: ${ftIn(meIn(T))}`, pop: T >= tMe ? T - tMe : null });

  // the lanes on both sidewalks; walkers
  const lanes = [NWALK - 1.2, NWALK + 1.0, SWALK - 1.0, SWALK + 1.2];
  const walkFn = (x0, t0, spread = 70, only = [0, 1, 2, 3], speed = 2.4) => (p, T) => {
    const lane = only[p.i % only.length], dir = lane % 2 ? -1 : 1;
    const x = x0 - spread / 2 + ((p.i * 37) % spread) + dir * speed * (T - t0) + Math.sin(p.ph * 9) * 1.2;
    return [x, lanes[lane] + Math.sin(p.ph * 5) * 0.4, dir > 0 ? E : W];
  };
  const walkers = (S, T, n, fn, { offset = 0, scale = null } = {}) => {
    for (const p of S.fol.people) if (p.i >= offset && p.i < offset + n) p.s = (p.s0 ??= p.s) * (scale ? scale(p) : 0.82 + (p.i % 5) * 0.06);
    S.fol.update(T, { mode: 'walk', walk: fn, keep: (p) => p.i >= offset && p.i < offset + n });
  };
  const dogTrot = (S, T, x, z, ry, rate = 9) => S.pet(S.dog, x, 0, z, ry, { walk: T * rate, wag: T * 14, ears: 0.8, head: [0.05, 0, 0] }, 'happy');
  const dogBack = (S, T, rate = 9) => (2.3 + Math.abs(Math.cos(T * rate)) * 0.1) * S.dog.o.scale;

  // ===== THE RULE =====
  // 1. "In this town, every time you complain,": high over the street, people walking; here and there someone grumbles: puff, -1 INCH
  const P1 = [[-6, NWALK + 1.0, 'nb'], [10, SWALK - 1.0, 'nb']];
  add(0, 'town', DAY, (T, t, u, S, C) => {
    street(S, 0, 0, 1.6);
    walkers(S, T, 50, walkFn(0, 0, 90, [0, 1, 2]));
    const tA = w('l01', 6) - 0.1, tB = w('l01', 6) + 0.35;
    S.put(S.lady, -4 + 1.6 * T, NWALK - 0.4, E, T > tA - 0.6 ? FISTS(T) : walkP(T, 7), T > tA - 0.6 ? 'yell' : 'annoyed');
    sized(S.lady, 1.0 - (T > tA ? 0.03 : 0), squash(T, tA)); shrinkFx(S, S.lady, T, tA, { tag: 1.3 });
    S.put(S.traffic, 9 - 1.4 * T, SWALK - 0.6, W, T > tB - 0.6 ? SHAKE(T) : walkP(T, 7), T > tB - 0.6 ? 'angry' : 'annoyed');
    sized(S.traffic, 1.0 - (T > tB ? 0.03 : 0), squash(T, tB)); shrinkFx(S, S.traffic, T, tB, { tag: 1.3, seed: 2 });
    cam(C, T, u, [2, 20, 30], [1, 17, 26], [1, 1.5, -2], [1, 1.8, -2], 50, 0.03, (x) => x);
  }, { chip: 'EVERY COMPLAINT = 1 INCH SHORTER' });
  // 2. "you shrink. One inch.": close on the postman at our mailbox; he grumbles at a soggy letter: squash, puff, -1 INCH
  const tP2 = w('l01', 8) + 0.05;
  add(w('l01', 7) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, 4, -10, 0.8);
    S.put(S.post, 4.9, -10.0, 0.6, T < tP2 ? { armL: [-1.0, 0, -0.2], armR: [-0.2, 0, 0.3] } : { armL: [-0.7, 0, -0.2], armR: [-0.2, 0, 0.3] }, T < tP2 ? 'annoyed' : T < tP2 + 0.6 ? 'shock' : 'worried');
    sized(S.post, T < tP2 ? 1 : 0.97, squash(T, tP2));
    shrinkFx(S, S.post, T, tP2, { tag: 0.9 });
    cam(C, T, u, [11.4, 4.6, -1.2], [10.8, 4.4, -1.8], [4.8, 3.3, -10.2], null, 48, 0.012);
  }, { chip: 'ONE INCH' });
  // 3. c1 "Ugh! This traffic!": a man beside his car in a traffic jam, shaking his fists: -1 INCH
  const tC1 = le('c1') + 0.04;
  add(ls('c1') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, -34, -6, 0.9);
    S.put(S.traffic, -29.0, -0.4, 0.51, T < tC1 + 0.5 ? SHAKE(T) : SHRUG(), T < tC1 ? talk(T, 'c1', 'furious', 'angry') : T < tC1 + 0.6 ? 'shock' : 'worried');
    sized(S.traffic, T < tC1 ? 0.92 : 0.9, squash(T, tC1));
    shrinkFx(S, S.traffic, T, tC1, { tag: 1.0 });
    cam(C, T, u, [-24.6, 4.4, 7.6], [-24.9, 4.3, 7.0], [-30.6, 3.0, -2.4], null, 48, 0.012);
  }, { chip: 'UGH! THIS TRAFFIC!' });
  // 4. c2 "It's sooo hot!": a lady fanning herself on the sunny sidewalk: -1 INCH
  const tC2 = le('c2') + 0.04;
  add(ls('c2') - 0.1, 'town', HOT, (T, t, u, S, C) => {
    street(S, 14, 10, 0.8);
    S.put(S.lady, 14, SWALK + 0.6, N + 0.25, T < tC2 + 0.4 ? FAN(T, { armL: [-0.3, 0, 0.3], head: [-0.15, 0, 0] }) : SHRUG(), T < tC2 ? talk(T, 'c2', 'yell', 'annoyed') : T < tC2 + 0.6 ? 'shock' : 'worried');
    sized(S.lady, T < tC2 ? 0.86 : 0.84, squash(T, tC2));
    shrinkFx(S, S.lady, T, tC2, { tag: 0.95 });
    cam(C, T, u, [11.2, 3.0, 0.6], [11.5, 3.0, 1.2], [14, 3.2, 10.2], null, 46, 0.012);
  }, { chip: 'IT\'S SOOO HOT!' });
  // 5. c3 "Broccoli? Again?": a kid at a picnic table, chin barely over his plate; his dad, arms folded: -1 INCH
  const tC3 = le('c3') + 0.04;
  add(ls('c3') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, PICNIC[0], PICNIC[1], 0.8);
    const s = T < tC3 ? 0.6 : 0.585;
    S.put(S.kid, PICNIC[0] - 0.6, PICNIC[1] + 2.6, N, SIT({ armR: [-1.3, 0, 0.2], armL: [-1.3, 0, -0.2] }), T < tC3 ? talk(T, 'c3', 'yell', 'annoyed') : 'shock', seatY(2.08, s));
    sized(S.kid, s, squash(T, tC3));
    shrinkFx(S, S.kid, T, tC3, { tag: 0.8 });
    S.put(S.kidDad, PICNIC[0] - 2.9, PICNIC[1] + 2.9, N + 0.5, CROSS(), 'annoyed');
    cam(C, T, u, [PICNIC[0] - 1.4, 4.6, PICNIC[1] - 6.4], [PICNIC[0] - 1.2, 4.4, PICNIC[1] - 5.8], [PICNIC[0] - 1.6, 3.4, PICNIC[1] + 1.6], null, 50, 0.012);
  }, { chip: 'BROCCOLI? AGAIN?' });
  // 6. l02 "That's why on Mondays, everybody is tiny.": a low shot down the sidewalk: a crowd of tiny grumpy people and a cat strolling through
  add(ls('l02') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, 0, SWALK, 1.2);
    walkers(S, T, 60, walkFn(-14, ls('l02'), 22, [2, 3], 1.1), { scale: (p) => 0.3 + (p.i % 7) * 0.035 });
    S.pet(S.cat, 0.6 + 1.6 * (T - ls('l02')), 0, SWALK - 1.3, E, { walk: T * 7, wag: T * 4, ears: 0.6 }, 'smug');
    cam(C, T, u, [10.0, 1.2, SWALK - 3.2], [9.2, 1.2, SWALK - 3.0], [-6.0, 1.0, SWALK + 0.6], [-5.0, 1.0, SWALK + 0.6], 50, 0.015);
  }, { chip: 'MONDAYS' });

  // ===== ZOE =====
  const ZC = [-6.2, -1.6], MC = [-1.8, -1.6], CHAIR = 2.475, TOP = 3.7;
  // 7. l03 "My big sister Zoe complained about everything.": breakfast: Zoe slumped at the table, arms folded; me with my cereal
  add(ls('l03') - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset();
    zoe(S, T, ZC[0], ZC[1], 0, SIT(CROSS()), 'annoyed', seatY(CHAIR, zs(T)));
    S.put(S.me, MC[0], MC[1], -0.15, SIT({ armR: [-1.1, 0, -0.1] }), 'smile', seatY(CHAIR, 0.86));
    cam(C, T, u, [-12.4, 5.8, 0.6], [-12.0, 5.7, 0.4], [-4.0, 4.2, -2.4], null, 46, 0.012);
  }, { chip: 'MY BIG SISTER ZOE', hud: hudZ });
  // 8. z1 "My cereal is soggy!": close on Zoe over her bowl: -1 INCH
  add(ls('z1') - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset();
    zoe(S, T, ZC[0], ZC[1], 0, SIT(T < tZ1 ? SHAKE(T, { armL: [-1.0, 0, -0.3] }) : SHRUG()), T < tZ1 ? talk(T, 'z1') : T < tZ1 + 0.5 ? 'shock' : 'annoyed', seatY(CHAIR, zs(T)));
    zoeFx(S, T, { tag: 0.55 });
    cam(C, T, u, [-5.7, 5.6, 3.4], [-5.8, 5.5, 3.0], [-6.2, 4.7, -1.4], null, 42, 0.01);
  }, { chip: 'MY CEREAL IS SOGGY!', hud: hudZ });
  // 9. z2 "This shirt is itchy!": standing by the counter, scratching all over: -1 INCH
  add(ls('z2') - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset();
    zoe(S, T, -9.6, -5.6, 0.2, T < tZ2 ? SCRATCH(T) : SHRUG(), T < tZ2 ? talk(T, 'z2', 'yell', 'furious') : T < tZ2 + 0.5 ? 'shock' : 'annoyed');
    zoeFx(S, T, { tag: 0.45 });
    cam(C, T, u, [-12.0, 4.0, 0.2], [-11.8, 3.9, -0.3], [-9.8, 3.0, -5.6], null, 46, 0.01);
  }, { chip: 'THIS SHIRT IS ITCHY!', hud: hudZ });
  // 10. z3 "Why is it always Monday?": yelling up at the calendar: -1 INCH
  add(ls('z3') - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset();
    zoe(S, T, 12.0, -1.4, face(12.0, -1.4, 14.7, -3.6), T < tZ3 ? STOMP(T, UP) : SHRUG(UP), T < tZ3 ? talk(T, 'z3', 'yell', 'furious') : T < tZ3 + 0.5 ? 'shock' : 'annoyed');
    zoeFx(S, T, { tag: 0.8 });
    cam(C, T, u, [3.6, 4.0, 1.0], [4.0, 4.1, 0.8], [13.0, 5.6, -2.6], null, 50, 0.01);
  }, { chip: 'WHY IS IT ALWAYS MONDAY?', hud: hudZ });
  // 11. l04 "By spring, she was the size of a cat.": on the kitchen floor, nose to nose with the cat, who sniffs her
  add(ls('l04') - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset();
    const s = Math.max(zs(T), 22 * IN);
    zoe(S, T, 2.4, 2.6, E, CROSS(), 'annoyed');
    sized(S.zoe, s);
    S.pet(S.cat, 3.95, 0, 2.6, W, { head: [0.05 + Math.sin(T * 5) * 0.05, 0, 0], wag: T * 3, ears: 0.8 }, T > w('l04', 8) ? 'smug' : 'neutral');
    cam(C, T, u, [2.9, 1.5, 9.6], [3.0, 1.4, 8.4], [3.0, 1.2, 2.6], null, 44, 0.008);
  }, { chip: 'THE SIZE OF A CAT', hud: hudZ });
  // 12. l05 "She rode the dog to school.": Biscuit trots down the sidewalk with Zoe on his back, her backpack on
  add(ls('l05') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    const t0 = ls('l05') - 0.1, x = 36 + 3.4 * (T - t0);
    street(S, x, SWALK, 0.9);
    dogTrot(S, T, x, SWALK + 0.4, E);
    zoe(S, T, x, SWALK + 0.4, E, SIT({ armR: [-0.9, 0, -0.1], armL: [-0.9, 0, 0.1] }), 'smug', dogBack(S, T) + groundY(zs(T)) + 0.05);
    S.pack.visible = true;
    cam(C, T, u, [x - 2.6, 2.6, SWALK - 6.0], [x - 1.0, 2.4, SWALK - 5.6], [x + 0.6, 2.2, SWALK + 0.4], [x + 1.2, 2.2, SWALK + 0.4], 46, 0.015, (k) => k);
  }, { chip: 'SHE RODE THE DOG', hud: hudZ });

  // ===== GRANDPA =====
  const GS = 1.75;
  // 13. l06 "And then there was Grandpa Joe.": in through the doorway: he has to duck right down, then stands up tall
  add(ls('l06') - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset();
    const t0 = ls('l06') - 0.1, k = clamp((T - t0) / 1.7), x = lerp(-19.5, -11.2, sm(k));
    const duck = clamp(1 - Math.abs(x + 15) / 2.2);
    S.put(S.gpa, x, DOOR[1], E, walkP(T, 5, 0.4 * (1 - k * 0.6), { lean: 0.55 * duck, head: [0.3 * duck, 0, 0] }), T > w('l06', 4) ? 'happy' : 'smile');
    cam(C, T, u, [2.0, 6.4, 9.6], [1.4, 6.6, 9.2], [-13.5, 6.4, 4.6], [-12.4, 7.4, 4.6], 52, 0.01);
  }, { chip: 'GRANDPA JOE' });
  // 14. l07 "Grandpa Joe never complained. Not once.": he strolls across the kitchen with his tea, smiling, humming
  const BR = [BRICK[0], BRICK[1]];
  const tStep = w('l07', 14) - 0.05;
  add(ls('l07') - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset();
    const t0 = ls('l07') - 0.1, x = -11 + 2.4 * (T - t0);
    S.put(S.gpa, x, 8.2, E, walkP(T, 4.5, 0.4, { armR: [-1.0, 0, -0.2] }), 'sweet');
    dogTrot(S, T, x + 2.6, 9.8, E, 10);
    cam(C, T, u, [x + 6.0, 6.4, 23.0], [x + 5.0, 6.6, 22.0], [x + 0.5, 6.0, 8.2], null, 50, 0.012, (k) => k);
  }, { chip: 'NEVER COMPLAINED', hud: () => ({ icon: '😊', text: '0 COMPLAINTS', pop: null }) });
  // 15. "Not even when he stepped on a toy brick.": down on the floor: a giant shoe comes down... right on the brick
  const gpaFoot = (S, k) => S.put(S.gpa, BR[0] - 0.15, BR[1] + 0.875, E, { legR: [-0.75 * (1 - k), 0, 0], legL: [0.25, 0, 0], armR: [-0.4, 0, -0.1] }, 'sweet');
  add(w('l07', 6) - 0.06, 'home', HOME, (T, t, u, S, C) => {
    S.reset();
    const k = sm(clamp((T - (tStep - 0.45)) / 0.45));
    gpaFoot(S, k);
    cam(C, T, u, [BR[0] + 0.5, 0.5, BR[1] - 4.2], [BR[0] + 0.45, 0.48, BR[1] - 3.9], [BR[0] + 0.3, 1.0, BR[1]], null, 52, T > tStep && T < tStep + 0.3 ? 0.05 : 0.006);
  }, { chip: 'A TOY BRICK', hud: () => ({ icon: '😊', text: '0 COMPLAINTS', pop: null }) });
  // 16. g1 "Ow! ... Well. At least I found it.": hopping on one foot; then he holds up the brick and smiles
  const tFound = w('g1', 3) - 0.1;
  add(ls('g1') - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.brick2.visible = T < tFound;
    const hop = T < tFound ? Math.abs(Math.sin(T * 9)) * 0.5 : 0;
    const p = T < tFound ? { legR: [0.9, 0, 0], armR: [-0.6, 0, 0.6], armL: [-0.6, 0, -0.6], bob: hop, lean: 0.15 } : { armR: [-2.3, 0, -0.2], armL: [-0.3, 0, -0.2] };
    S.put(S.gpa, BR[0] - 0.4, BR[1] + 0.6, E - 0.9, p, T < w('g1', 0) + 0.5 ? 'scream' : T < tFound ? 'shut' : 'happy');
    if (T >= tFound) { const h = S.hand(S.gpa, 'R', 2.1); S.brick.visible = true; S.brick.scale.setScalar(1); S.brick.position.set(h[0], h[1], h[2]); S.brick.rotation.set(0, 0.6, 0.3); }
    cam(C, T, u, [BR[0] + 8.6, 7.4, BR[1] + 13.0], [BR[0] + 8.0, 7.6, BR[1] + 12.2], [BR[0] - 0.4, 6.4, BR[1] + 0.4], null, 50, 0.012);
  }, { chip: 'AT LEAST I FOUND IT!', hud: () => ({ icon: '😊', text: '0 COMPLAINTS', pop: null }) });
  // 17. l08 "He was the tallest man in town. By a lot.": on the sidewalk beside the postman and the lady: the camera tilts up... and up
  add(ls('l08') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    const t0 = ls('l08') - 0.1, x = -14 + 1.2 * (T - t0);
    street(S, x, NWALK, 1.0);
    S.put(S.gpa, x, NWALK + 0.3, E, walkP(T, 4, 0.35), 'sweet');
    S.put(S.post, x + 2.6, NWALK - 0.9, E, walkP(T, 7, 0.5), 'shock', 0); S.post.setFace('shock');
    S.put(S.lady, x - 2.2, NWALK + 1.3, E, walkP(T, 7, 0.5, UP), 'shock');
    walkers(S, T, 30, walkFn(x, t0, 60, [0, 1]), { offset: 40 });
    const k = sm(clamp((T - w('l08', 7) + 0.3) / 1.0));
    cam(C, T, u, [x + 8.6, 2.8, NWALK + 14.5], [x + 9.0, 3.2, NWALK + 15.5], [x + 1.6, 4.6, NWALK], [x + 1.2, 4.6 + 4.6 * k, NWALK], 46, 0.012, (q) => q);
  }, { chip: 'THE TALLEST MAN IN TOWN' });

  // ===== SHRINKING =====
  const BENCH = [STOP[0] - 0.6, STOP[1] + 0.8], BENCH_Y = 1.8;
  const busAt = (S, T, x) => { S.bus.g.visible = true; S.bus.g.position.set(x, 0, 2.8); S.bus.g.rotation.y = 0; S.bus.drive(x); S.bus.g.position.z = 2.8; };
  const tBus = ls('z4a') - 0.1;
  const busX = (T) => lerp(-6, STOP[0] - 6.6, easeOut(clamp((T - (ls('l09') - 0.3)) / 2.4)));
  const waiting = (S, T) => {
    S.put(S.post, STOP[0] + 2.6, STOP[1] + 0.2, N - 0.2, CROSS(), 'annoyed');
    S.put(S.kid, STOP[0] - 3.4, STOP[1] + 0.4, N + 0.3, { armR: [-0.3, 0, 0.3] }, 'neutral');
  };
  // 18. l09 "But Zoe kept shrinking.": at the bus stop, standing on the bench, arms folded; she's smaller than the backpack she wears
  add(ls('l09') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, STOP[0], STOP[1], 0.9);
    zoe(S, T, BENCH[0], BENCH[1], N + 0.15, CROSS(), 'annoyed', BENCH_Y); S.pack.visible = true;
    waiting(S, T);
    busAt(S, T, busX(T));
    cam(C, T, u, [STOP[0] + 3.4, 2.4, 7.4], [STOP[0] + 3.0, 2.4, 7.9], [BENCH[0], 2.8, BENCH[1]], null, 46, 0.012);
  }, { chip: 'STILL SHRINKING', hud: hudZ });
  // 19. z4a "The bus is too loud!": the bus pulls in, hissing; she shakes her fists at it: -1 INCH
  add(ls('z4a') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, STOP[0], STOP[1], 0.9);
    zoe(S, T, BENCH[0], BENCH[1], face(BENCH[0], BENCH[1], STOP[0] + 4.0, 9.6) + 0.3, T < tZ4[0] ? SHAKE(T) : SHRUG(), T < tZ4[0] ? talk(T, 'z4a', 'yell', 'furious') : 'shock', BENCH_Y); S.pack.visible = true;
    zoeFx(S, T, { tag: 0.4 });
    waiting(S, T);
    busAt(S, T, busX(T));
    cam(C, T, u, [STOP[0] + 4.0, 2.8, 9.6], [STOP[0] + 3.7, 2.7, 9.8], [BENCH[0], 2.7, BENCH[1]], null, 46, 0.012);
  }, { chip: 'THE BUS IS TOO LOUD!', hud: hudZ });
  // 20. z4b "The sun is too bright!": squinting up, a hand over her eyes: -1 INCH
  add(ls('z4b') - 0.1, 'town', HOT, (T, t, u, S, C) => {
    street(S, STOP[0], STOP[1], 0.9);
    zoe(S, T, BENCH[0], BENCH[1], N + 0.3, T < tZ4[1] ? SHADE({ armL: [-0.3 + Math.sin(T * 14) * 0.3, 0, 0.3] }) : SHRUG(UP), T < tZ4[1] ? talk(T, 'z4b', 'yell', 'shut') : 'shock', BENCH_Y); S.pack.visible = true;
    zoeFx(S, T, { tag: 0.3 });
    busAt(S, T, busX(T));
    cam(C, T, u, [BENCH[0] + 0.8, 2.2, BENCH[1] - 3.4], [BENCH[0] + 0.7, 2.1, BENCH[1] - 3.1], [BENCH[0], 2.9, BENCH[1]], null, 46, 0.01);
  }, { chip: 'THE SUN IS TOO BRIGHT!', hud: hudZ });
  // 21. z4c "Everything is too big!": down on the sidewalk among giant shoes: -1 INCH
  add(ls('z4c') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, STOP[0], STOP[1], 0.9);
    zoe(S, T, STOP[0] + 0.4, STOP[1] - 0.4, N, T < tZ4[2] ? STOMP(T, UP) : SHRUG(UP), T < tZ4[2] ? talk(T, 'z4c', 'yell', 'furious') : 'shock'); S.pack.visible = true;
    zoeFx(S, T, { tag: 0.3 });
    S.put(S.post, STOP[0] + 1.9, STOP[1] + 0.4, N - 0.4, { head: [0.3, 0, 0] }, 'neutral');
    S.put(S.lady, STOP[0] - 1.4, STOP[1] + 0.6, N + 0.4, { head: [0.3, 0, 0] }, 'neutral');
    busAt(S, T, STOP[0] - 6.6);
    cam(C, T, u, [STOP[0] + 0.2, 0.5, 7.2], [STOP[0] + 0.25, 0.45, 7.5], [STOP[0] + 0.4, 2.4, 11.8], null, 62, 0.01);
  }, { chip: 'EVERYTHING IS TOO BIG!', hud: hudZ });
  // 22. l10 "One morning, she was so small, I almost stepped on her.": I wander in with my cereal; my shoe swings forward... over a tiny Zoe
  const ZF = [4.6, -4.4];
  const tFoot = w('l10', 8) - 0.1;
  add(ls('l10') - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset();
    const k = sm(clamp((T - (tFoot - 0.6)) / 0.6));
    const mx = ZF[0] + 0.43, mz = lerp(ZF[1] + 4.2, ZF[1] + 1.15, sm(clamp((T - ls('l10')) / (tFoot - ls('l10')))));
    S.put(S.me, mx, mz, N, T < tFoot - 0.6 ? walkP(T, 7, 0.5, { armR: [-1.2, 0, -0.1], armL: [-1.2, 0, 0.1] }) : { legR: [-0.85 * k, 0, 0], armR: [-1.2, 0, -0.1], armL: [-1.2, 0, 0.1], head: [0.3 * k, 0, 0] }, 'smile');
    zoe(S, T, ZF[0], ZF[1], 0.25, CROSS(UP), 'annoyed');
    cam(C, T, u, [ZF[0] - 3.4, 2.4, ZF[1] - 2.0], [ZF[0] - 2.2, 1.2, ZF[1] - 1.2], [ZF[0] + 0.4, 1.6, ZF[1] + 2.0], [ZF[0] + 0.1, 0.35, ZF[1] + 0.1], 50, 0.012);
  }, { chip: 'SO SMALL', hud: hudZ });
  // 23. z5 "Hey! Watch it!": from the floor: Zoe yelling up at my shoe, hanging right over her; I freeze
  add(ls('z5') - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset();
    S.put(S.me, ZF[0] + 0.43, ZF[1] + 1.15, N, { legR: [-0.85, 0, 0], armR: [-1.2, 0, -0.1], armL: [-1.2, 0, 0.1], head: [0.45, 0, 0], lean: 0.1 }, 'shock');
    zoe(S, T, ZF[0], ZF[1], 0.9, SHAKE(T, UP), talk(T, 'z5', 'yell', 'furious'));
    cam(C, T, u, [ZF[0] + 1.6, 0.3, ZF[1] + 0.2], [ZF[0] + 1.5, 0.3, ZF[1] + 0.2], [ZF[0] - 0.1, 0.75, ZF[1] + 0.25], null, 62, 0.004);
  }, { chip: 'HEY! WATCH IT!', hud: hudZ });
  // 24. l11 "Mom said if Zoe shrank any more, she might disappear.": Mom bent over the table with a magnifying glass; Zoe by the cereal bowl
  const ZT = [TABLE[0] - 1.0, TABLE[1] + 0.2];
  add(ls('l11') - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset();
    zoe(S, T, ZT[0], ZT[1], N, CROSS(UP), 'worried', TOP);
    S.put(S.mom, ZT[0] + 0.6, ZT[1] + 3.4, N, { lean: 0.45, armR: [-1.25, 0, -0.2], armL: [-0.4, 0, 0.2], head: [0.15, 0, 0] }, 'worried');
    S.mag.visible = true; S.mag.position.set(ZT[0] - 0.13, TOP + 0.75 - 0.58, ZT[1] + 0.75 + 0.22); S.mag.rotation.set(-0.35, 0, -0.5);
    S.cereal.position.set(TABLE[0] - 2.2, TOP - 0.05, TABLE[1] - 0.6);
    cam(C, T, u, [ZT[0] - 0.3, 4.35, ZT[1] - 2.4], [ZT[0] - 0.25, 4.35, ZT[1] - 2.2], [ZT[0] + 0.3, 4.4, ZT[1] + 1.6], null, 46, 0.006);
  }, { chip: 'SHE MIGHT DISAPPEAR', hud: hudZ });

  // ===== THE SECRET =====
  const GC = [ARM[0] + 0.5, ARM[1]], GSEAT = 4.28;
  const gpaSit = (S, pose = {}, f = 'sweet') => S.put(S.gpa, GC[0], GC[1], W, SIT({ armR: [-1.15, 0, -0.25], armL: [-0.55, 0, 0.12], ...pose }), f, seatY(GSEAT, GS));
  const palm = (S) => { const h = S.hand(S.gpa, 'R', 1.5); return [h[0], h[1] + 0.86, h[2]]; };
  const PALM = { armR: [-1.6, 0, -0.3] };
  // 25. l12 "So Zoe went to Grandpa.": a tiny figure crossing the big kitchen floor toward his armchair
  add(ls('l12') - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset();
    gpaSit(S, { armR: [-0.55, 0, -0.12] }, 'neutral');
    const t0 = ls('l12') - 0.1, x = 1.6 + 0.55 * (T - t0);
    zoe(S, T, x, 4.6, E + 0.1, walkP(T, 9, 0.6), 'determined');
    cam(C, T, u, [x - 1.0, 0.35, 4.4], [x - 0.8, 0.36, 4.45], [9.0, 3.2, 5.2], [9.0, 3.5, 5.2], 78, 0.006, (k) => k);
  }, { chip: 'GRANDPA', hud: hudZ });
  // 26. z6 "Grandpa, how do you never complain?": on his palm, up by his face
  add(ls('z6') - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset();
    gpaSit(S, PALM, 'sweet');
    const p = palm(S);
    zoe(S, T, p[0], p[2], E, OPEN(), talk(T, 'z6', 'happy', 'neutral'), p[1]);
    const hd = S.headAt(S.gpa);
    cam(C, T, u, [p[0] + 1.15, p[1] + 0.32, p[2] + 0.35], [p[0] + 1.05, p[1] + 0.3, p[2] + 0.32], [p[0], p[1] + 0.2, p[2]], null, 44, 0.004);
  }, { chip: 'HOW DO YOU NEVER COMPLAIN?', hud: hudZ });
  // 27. g2 "Easy. Every time I want to complain, I find something to say thank you for.": close on Grandpa, from Zoe's height
  add(ls('g2') - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset();
    gpaSit(S, PALM, talk(T, 'g2', 'happy', 'sweet'));
    const p = palm(S);
    zoe(S, T, p[0], p[2], E, OPEN(), 'neutral', p[1]);
    const hd = S.headAt(S.gpa);
    cam(C, T, u, [p[0] - 2.6, p[1] + 1.25, p[2] + 0.9], [p[0] - 2.3, p[1] + 1.2, p[2] + 0.8], [hd[0] * 0.6 + p[0] * 0.4, hd[1] - 0.5, hd[2] * 0.6 + p[2] * 0.4], null, 60, 0.006);
  }, { chip: 'SAY THANK YOU', hud: hudZ });
  // 28. z7 "That's it?": Zoe, hands on hips, not convinced
  add(ls('z7') - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset();
    gpaSit(S, PALM, 'sweet');
    const p = palm(S);
    zoe(S, T, p[0], p[2], E, HIPS({ head: [-0.2, 0, 0.15] }), talk(T, 'z7', 'smirk', 'smug'), p[1]);
    cam(C, T, u, [p[0] + 1.0, p[1] + 0.3, p[2] - 0.45], [p[0] + 0.92, p[1] + 0.29, p[2] - 0.42], [p[0], p[1] + 0.2, p[2]], null, 44, 0.004);
  }, { chip: 'THAT\'S IT?', hud: hudZ });
  // 29. g3 "Try it.": he winks
  add(ls('g3') - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset();
    gpaSit(S, PALM, T > w('g3', 1) ? 'wink' : 'smile');
    const p = palm(S);
    zoe(S, T, p[0], p[2], E, HIPS(), 'neutral', p[1]);
    const hd = S.headAt(S.gpa);
    cam(C, T, u, [p[0] - 2.4, p[1] + 1.35, p[2] + 2.2], [p[0] - 2.2, p[1] + 1.3, p[2] + 2.0], [(p[0] + hd[0]) / 2, (p[1] + hd[1]) / 2, (p[2] + hd[2]) / 2], null, 50, 0.006);
  }, { chip: 'TRY IT', hud: hudZ });
  // 30. l13 "So she looked out the window, at the rain.": on the counter, tiny against the rainy window
  const rainy = (S, T, k = 1) => { S.setRain(k); S.rain(T, k); };
  add(ls('l13') - 0.1, 'home', RAIN, (T, t, u, S, C) => {
    S.reset(); rainy(S, T);
    zoe(S, T, SILL[0], SILL[2], N, CROSS(), 'annoyed', SILL[1]);
    cam(C, T, u, [SILL[0] + 1.6, 4.6, SILL[2] + 3.6], [SILL[0] + 1.2, 4.4, SILL[2] + 3.0], [SILL[0] - 0.2, 5.6, -12], null, 50, 0.008);
  }, { chip: 'RAIN AGAIN', hud: hudZ });
  // 31. z8 "Um... thank you, rain... for watering the flowers?": close, by the glass
  add(ls('z8') - 0.1, 'home', RAIN, (T, t, u, S, C) => {
    S.reset(); rainy(S, T);
    zoe(S, T, SILL[0], SILL[2], N + 0.5, T < w('z8', 5) ? { armR: [-0.4, 0, -0.2], armL: [-0.4, 0, 0.2], head: [0.1, 0, 0.12] } : OPEN({ armR: [-1.2, 0, -0.6] }), T < w('z8', 5) ? 'nervous' : 'shy', SILL[1]);
    cam(C, T, u, [SILL[0] - 0.75, 3.92, SILL[2] - 0.55], [SILL[0] - 0.7, 3.91, SILL[2] - 0.5], [SILL[0], 3.86, SILL[2]], null, 40, 0.002);
  }, { chip: 'THANK YOU, RAIN', hud: hudZ });
  // 32. l14 "And she grew. One inch.": a sparkle; she stretches up; she can't believe it
  add(ls('l14') - 0.1, 'home', RAIN, (T, t, u, S, C) => {
    S.reset(); rainy(S, T, T > tGrow ? 0.5 : 1);
    zoe(S, T, SILL[0], SILL[2], N + 0.8, T < tGrow ? { armR: [-0.3, 0, -0.2] } : WOW(), T < tGrow ? 'neutral' : T < tGrow + 0.5 ? 'shock' : 'starry', SILL[1]);
    zoeFx(S, T, { tag: 0.18 });
    cam(C, T, u, [SILL[0] - 1.6, 4.2, SILL[2] + 1.0], [SILL[0] - 1.45, 4.15, SILL[2] + 0.85], [SILL[0], 3.95, SILL[2]], null, 42, 0.004);
  }, { chip: '+1 INCH!', hud: hudZ });
  // 33. l15 "Nobody knew that. That's why Grandpa was so tall!": Mom drops the spoon; me, mouth open; Grandpa, behind us, winks
  add(ls('l15') - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset();
    S.put(S.mom, 0.0, 1.6, face(0.0, 1.6, SILL[0], SILL[2]), { armR: [-1.0, 0, -0.35], armL: [-1.0, 0, 0.35] }, 'shock');
    S.put(S.me, 3.4, 3.4, face(3.4, 3.4, SILL[0], SILL[2]), WOW(), 'shock');
    S.put(S.gpa, -1.4, 6.8, face(-1.4, 6.8, SILL[0], SILL[2]), T > w('l15', 5) ? { armR: [-0.4, 0, -0.1], armL: [-0.3, 0, 0.1], head: [0.1, 0, 0.1] } : { armR: [-0.4, 0, -0.1] }, T > w('l15', 5) ? 'wink' : 'smile');
    cam(C, T, u, [7.2, 5.2, -6.6], [7.0, 5.3, -6.0], [-1.0, 5.6, 6.0], null, 50, 0.01);
  }, { chip: 'THAT\'S WHY HE\'S SO TALL!' });
  // 34. l16 "So Zoe kept going.": thanking the cat for being soft: +1, +1
  add(ls('l16') - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset();
    S.pet(S.cat, 4.2, 0, 3.2, W + 0.4, { lie: true, wag: T * 3, ears: 0.6, head: [0.1, 0, 0.2] }, 'smug');
    zoe(S, T, 3.2, 4.4, E + 0.7, { armR: [-1.4 + Math.sin(T * 8) * 0.2, 0, -0.2] }, 'sweet');
    zoeFx(S, T, { tag: 0.25 });
    cam(C, T, u, [2.0, 0.9, 7.6], [2.2, 0.85, 7.2], [3.7, 0.55, 3.8], null, 44, 0.006);
  }, { chip: 'THANK YOU, KITTY', hud: hudZ });
  // 35. z9 "Thank you, Mom, for breakfast!": on the table, waving up at Mom: +1 INCH
  add(ls('z9') - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset();
    S.cereal.position.set(ZT[0] + 1.5, TOP - 0.05, ZT[1] + 1.1);
    zoe(S, T, ZT[0] - 0.45, ZT[1] + 0.3, N - 0.5, WAVE(T, UP), talk(T, 'z9', 'happy', 'sweet'), TOP);
    zoeFx(S, T, { tag: 0.25 });
    S.put(S.mom, ZT[0] + 0.6, ZT[1] + 3.4, N, { lean: 0.2, armR: [-0.3, 0, 0.1], armL: [-0.4, 0, 0.2], head: [0.12, 0, 0] }, T > tZ9 ? 'sweet' : 'happy');
    cam(C, T, u, [ZT[0] - 0.4, 4.3, ZT[1] - 2.6], [ZT[0] - 0.35, 4.3, ZT[1] - 2.35], [ZT[0] + 0.2, 4.55, ZT[1] + 1.6], null, 46, 0.006);
  }, { chip: 'THANK YOU, MOM', hud: hudZ });
  // 36. z10 "Thank you, bus driver!": on the bus's bottom step, waving at the driver: +1 INCH
  add(ls('z10') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, STOP[0], STOP[1], 0.9);
    const bx = STOP[0] - 6.6; busAt(S, T, bx); S.bus.setDoor(1);
    const d = S.bus.driver; d.at(8.7, 2.35, -2.0, 0.9); d.setFace(T > tZ10 ? 'sweet' : 'happy');
    zoe(S, T, bx + 8.6, 2.8 + 3.4, N - 0.2, WAVE(T, UP), talk(T, 'z10', 'happy', 'sweet'), 0.96);
    zoeFx(S, T, { tag: 0.12 });
    S.pack.visible = true;
    cam(C, T, u, [bx + 8.3, 2.8, 2.8 + 2.2], [bx + 8.3, 2.75, 2.8 + 2.35], [bx + 8.6, 1.3, 2.8 + 3.5], null, 52, 0.008);
  }, { chip: 'THANK YOU, BUS DRIVER', hud: hudZ });
  // 37. z11 "Thank you, Biscuit, for all the rides!": hugging Biscuit's nose in his bed; he licks her: +1 INCH
  add(ls('z11') - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset();
    S.pet(S.dog, DOGBED[0] + 0.6, 0.45, DOGBED[1], W, { lie: true, wag: T * 14, ears: 0.8, head: [0.15, 0, 0] }, T > tZ11 ? 'lick' : 'happy');
    zoe(S, T, DOGBED[0] - 1.5, DOGBED[1] + 0.3, E - 0.3, HOLD({ armR: [-1.6, 0, 0.3], armL: [-1.6, 0, -0.3] }), talk(T, 'z11', 'happy', 'sweet'), 1.0);
    zoeFx(S, T, { tag: 0.3 });
    cam(C, T, u, [DOGBED[0] - 3.8, 2.2, DOGBED[1] + 3.0], [DOGBED[0] - 3.6, 2.15, DOGBED[1] + 2.8], [DOGBED[0] - 1.0, 1.1, DOGBED[1] + 0.1], null, 48, 0.006);
  }, { chip: 'THANK YOU, BISCUIT', hud: hudZ });
  // 38. l17 "By lunch, she was back to normal.": out of school she comes, sparkling, growing with every thank-you, back to her own size
  add(ls('l17') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    const t0 = ls('l17') - 0.1, z = SCHOOL[1] - 8.6 - 1.2 * (T - t0);
    street(S, SCHOOL[0], SCHOOL[1] - 10, 1.0);
    zoe(S, T, SCHOOL[0], z, N, T > w('l17', 4) ? WAVE(T) : walkP(T, 7, 0.5), 'laugh'); S.pack.visible = true;
    const k = (T * 2.2) % 1; S.burst2([SCHOOL[0], 2.6 * zs(T) / 0.83, z], 7 * zs(T), (1 - k) * 0.8, k * 2);
    S.place(S.fol, T, 10, (p) => { const sd = p.i % 2 ? 1 : -1, k = Math.floor(p.i / 2); return [SCHOOL[0] + sd * (3.2 + k * 2.0), z + 1.6 + k * 0.6, N - sd * 0.4]; }, { mode: 'cheer', face: 'happy', offset: 0, scale: 0.86 });
    cam(C, T, u, [SCHOOL[0] + 1.2, 3.4, SCHOOL[1] - 20.5], [SCHOOL[0] + 1.0, 3.8, SCHOOL[1] - 19.4], [SCHOOL[0], 3.0, z], [SCHOOL[0], 3.6, z], 48, 0.012);
  }, { chip: 'BACK TO NORMAL', hud: hudZ });
  // 39. l18 "By dinner, she was taller than me.": back to the height marks by the door: her head goes up past mine; I look up
  const HM = [-13.9, 7.7];
  add(ls('l18') - 0.1, 'home', WARM, (T, t, u, S, C) => {
    S.reset(); S.dinner.visible = true; S.cereal.visible = false;
    zoe(S, T, HM[0], HM[1] - 0.9, E, { armR: [0.1, 0, 0.1], armL: [0.1, 0, -0.1] }, 'proud');
    S.put(S.me, HM[0], HM[1] + 0.9, E, T > w('l18', 4) ? { head: [-0.25, 0, 0.35] } : {}, T > w('l18', 4) + 0.2 ? 'shock' : 'smile');
    sized(S.me, 0.86);
    const k = (T * 2) % 1; if (T < w('l18', 4) + 0.4) S.burst2([HM[0], 3.0, HM[1] - 0.9], 4.5, (1 - k) * 0.7, k * 2);
    cam(C, T, u, [-4.4, 4.8, 9.0], [-4.9, 4.9, 8.8], [-13.9, 4.0, 7.7], null, 50, 0.008);
  }, { chip: 'TALLER THAN ME', hud: hudZ });
  // 40. z12 "Thank you, little brother.": she pats my head: +1 INCH
  add(ls('z12') - 0.1, 'home', WARM, (T, t, u, S, C) => {
    S.reset(); S.dinner.visible = true; S.cereal.visible = false;
    zoe(S, T, HM[0] + 0.5, HM[1] - 0.6, E + 0.6, { armR: [-2.4 + Math.sin(T * 9) * 0.12, 0, -0.75] }, talk(T, 'z12', 'happy', 'sweet'));
    zoeFx(S, T, { tag: 0.6 });
    S.put(S.me, HM[0] + 0.6, HM[1] + 1.1, E - 0.5, CROSS(UP), 'annoyed');
    cam(C, T, u, [-6.2, 4.8, 10.0], [-6.5, 4.8, 9.8], [-13.4, 4.4, 7.8], null, 48, 0.008);
  }, { chip: 'THANK YOU, LITTLE BROTHER', hud: hudZ });
  // 41. l19 "And I said the only thing I could think of.": me, arms folded, steaming
  add(ls('l19') - 0.1, 'home', WARM, (T, t, u, S, C) => {
    S.reset(); S.dinner.visible = true; S.cereal.visible = false;
    S.put(S.me, HM[0] + 0.6, HM[1] + 1.1, E - 0.3, CROSS(UP), 'annoyed');
    zoe(S, T, HM[0] + 0.5, HM[1] - 0.6, E + 0.6, {}, 'smug');
    cam(C, T, u, [-10.2, 3.9, 10.6], [-10.5, 3.9, 10.2], [-13.3, 4.0, 8.8], null, 44, 0.006);
  }, { chip: 'UH OH', hud: hudMe });
  // 42. me1 "That's not fair!": I stomp and yell... squash, puff, -1 INCH
  add(ls('me1') - 0.1, 'home', WARM, (T, t, u, S, C) => {
    S.reset(); S.dinner.visible = true; S.cereal.visible = false;
    S.put(S.me, HM[0] + 0.6, HM[1] + 1.1, E - 0.3, T < tMe ? STOMP(T, UP) : SHRUG(), T < tMe ? talk(T, 'me1', 'yell', 'furious') : 'shock');
    sized(S.me, meIn(T) * 0.86 / ME_IN, squash(T, tMe));
    shrinkFx(S, S.me, T, tMe, { tag: 0.6 });
    zoe(S, T, HM[0] + 0.5, HM[1] - 0.6, E + 0.6, T > tMe ? CHEEKS() : {}, T > tMe ? 'laugh' : 'smug');
    cam(C, T, u, [-10.0, 4.0, 10.8], [-9.8, 4.0, 11.4], [-13.3, 4.0, 8.6], null, 46, T > tMe && T < tMe + 0.3 ? 0.04 : 0.006);
  }, { chip: 'THAT\'S NOT FAIR!', hud: hudMe });
  // 43. l20 "Grandpa says I'll grow out of it.": dinner: everyone laughing; Grandpa pats my head; Biscuit and the cat; the camera pulls back
  const FIN = { exposure: 0.98, bloom: [0.32, 0.5, 0.92], vignette: 0.3, sat: 1.2 };
  add(ls('l20') - 0.1, 'home', FIN, (T, t, u, S, C) => {
    S.reset(); S.dinner.visible = true; S.cereal.visible = false;
    const pat = Math.max(0, Math.sin(T * 7)) * 0.12;
    S.put(S.gpa, TABLE[0] + 0.4, TABLE[1] - 6.8, 0, { armL: [-1.27 + pat, 0, 0.0], armR: [-0.3, 0, 0.1], head: [0.25, 0, 0], bob: Math.abs(Math.sin(T * 9)) * 0.06 }, T > w('l20', 3) ? 'laugh' : 'sweet');
    S.put(S.mom, TABLE[0] + 3.6, TABLE[1] - 6.6, -0.25, LAUGH(T, 0.5), 'laugh');
    zoe(S, T, TABLE[0] + 2.2, TABLE[1] - 3.6, -0.15, SIT(LAUGH(T, 0.5, { armR: [-0.4, 0, 0.5] })), 'laugh', seatY(2.475, zs(T)));
    S.put(S.me, TABLE[0] - 2.2, TABLE[1] - 3.6, 0.1, SIT(CROSS({ head: [0.1 - pat * 0.6, 0, 0] })), T > w('l20', 4) ? 'smirk' : 'annoyed', seatY(2.475, 0.845));
    sized(S.me, 0.845);
    S.pet(S.dog, TABLE[0] + 5.2, 0, TABLE[1] - 2.0, -0.9, { sit: true, wag: T * 14, ears: 0.8 }, 'happy');
    S.pet(S.cat, TABLE[0] - 4.8, 0, TABLE[1] - 1.0, 0.6, { sit: true, wag: T * 3 }, 'smug');
    cam(C, T, u, [TABLE[0] - 1.2, 6.8, TABLE[1] + 4.6], [TABLE[0] + 0.2, 7.8, TABLE[1] + 8.2], [TABLE[0] - 1.2, 6.8, TABLE[1] - 4.6], [TABLE[0] + 0.2, 5.8, TABLE[1] - 4.4], 50, 0.01, sm);
  }, { chip: 'I\'LL GROW OUT OF IT', hud: hudMe });

  shots.sort((a, b) => a.start - b.start);
  return { shots };
}
