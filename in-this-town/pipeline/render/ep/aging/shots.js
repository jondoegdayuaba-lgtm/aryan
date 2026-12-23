// Shot list for "In This Town - Screen Time" (Part 25). Bright Roblox style, cuts every 1–3 s, label chips and an age
// counter (⏳) in the "EVERY X = Y" rule format. Checking your phone: a puff and an orange "+1 YEAR". Looking up at
// something real: a sparkle and a green "-1 YEAR".
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeTown, makeHome, NWALK, SWALK, MY_H, SCHOOL, LUNCH, FIELD, PARK, PATH_Z, HILL, KITES, ROSE_H, LAWN,
  TABLE, TOP, ARM, FRIDGE, FDOOR, WIN, RX, BED, BED_TOP } from './sets.js';

export const makers = { town: () => makeTown(), home: () => makeHome() };
export const captionStyle = { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.35,
  emoji: { phone: '📱', phones: '📱', older: '👴', freezer: '🧊', max: '👦', brother: '👦', breakfast: '🥞', '62': '👴', prunes: '🍇', cane: '🦯',
    principal: '🏫', grade: '📚', lunch: '🥪', again: '📱', '89': '👴', asleep: '😴', gym: '🏀', nap: '😴', grandma: '👵', '91': '👵',
    cartwheel: '🤸', young: '✨', up: '☝️', clouds: '☁️', back: '✨', birds: '🐦', kites: '🪁', wheelie: '🚲', younger: '✨', sunset: '🌅',
    '15': '👦', orange: '🧡', emails: '📧', few: '😅', video: '📱', likes: '❤️', score: '⚽', school: '🏫', dad: '👨', work: '💼' } };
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
  // orbit: around a target; yaw = direction from the target to the camera (0 = +z, pi/2 = +x), d = distance, h = height above the target
  const orbit = (C, T, u, tg, [y0, y1], [d0, d1], [h0, h1], fov = 45, shake = 0.012, tg1 = null, e = ease) => {
    const k = e(clamp(u)), yw = lerp(y0, y1 ?? y0, k), d = lerp(d0, d1 ?? d0, k), h = lerp(h0, h1 ?? h0, k), t = tg1 ? lerpV(tg, tg1, k) : tg;
    cam(C, T, 1, [t[0] + Math.sin(yw) * d, t[1] + h, t[2] + Math.cos(yw) * d], null, t, null, fov, shake);
  };
  const shots = [];
  const sm = (x) => smooth(0, 1, x);
  // the kitchen's front wall shows only when the camera is inside the room
  const add = (start, set, fx, run, extra = {}) => shots.push({ start, set, fx, run: (T, t, u, S, C, f) => { run(T, t, u, S, C, f); if (S.front) S.front.visible = C.position.z < 10.4; }, ...extra });
  const DAY = { exposure: 1.02, bloom: [0.4, 0.5, 0.85], vignette: 0.2, sat: 1.18 };
  const HOME = { exposure: 1.0, bloom: [0.4, 0.5, 0.85], vignette: 0.28, sat: 1.15 };
  const ROOM = { exposure: 0.98, bloom: [0.55, 0.5, 0.8], vignette: 0.34, sat: 1.12 };
  const EVE = { exposure: 0.98, bloom: [0.5, 0.5, 0.82], vignette: 0.32, sat: 1.18 };
  const SUN = { exposure: 1.02, bloom: [0.7, 0.55, 0.78], vignette: 0.3, sat: 1.25 };
  const COLD = { exposure: 1.02, bloom: [0.6, 0.5, 0.8], vignette: 0.32, sat: 1.1 };

  // ---------- helpers ----------
  const E = Math.PI / 2, W = -Math.PI / 2, N = Math.PI;    // facing east (+x) / west (-x) / north (-z)
  const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const street = (S, x, z, k = 1, y = 0) => { S.reset(); S.light(x, z, k, y); };
  const walkP = (T, rate = 8, amp = 0.55, x = {}) => ({ walk: T * rate, walkAmp: amp, ...x });
  const SIT = (x = {}) => ({ sit: true, armL: [-0.55, 0, 0.12], armR: [-0.55, 0, -0.12], ...x });
  const CROSS = (x = {}) => ({ armR: [-1.45, 0, 1.15], armL: [-1.45, 0, -1.15], ...x });
  const UPV = (x = {}) => ({ armR: [-2.75, 0, 0.55], armL: [-2.75, 0, -0.55], ...x });
  const WOW = (x = {}) => ({ armR: [-2.05, 0, 0.8], armL: [-2.05, 0, -0.8], ...x });
  const SHRUG = (x = {}) => ({ armR: [-0.5, 0, 0.75], armL: [-0.5, 0, -0.75], ...x });
  const HIPS = (x = {}) => ({ armR: [0.2, 0, 0.62], armL: [0.2, 0, -0.62], ...x });
  const PH = (x = {}) => ({ armR: [-1.25, 0, 0.2], head: [0.35, 0, 0], ...x });            // looking at the phone
  const LAUGH = (T, k = 1, x = {}) => ({ armR: [-0.4, 0, 0.5], armL: [-0.4, 0, -0.5], lean: 0.25 * k + Math.sin(T * 17) * 0.05 * k, bob: Math.abs(Math.sin(T * 17)) * 0.12 * k, head: [-0.25 * k, 0, Math.sin(T * 8.5) * 0.08 * k], ...x });
  const UP = { head: [-0.55, 0, 0] };
  const seatY = (top, s) => top - 1.36 * s;
  const talk = (T, id, open = 'yell', closed = 'annoyed') => {
    const L = line(id); if (T < L.s || T > L.e) return closed;
    for (let i = 0; i < L.words.length; i++) { const s = L.words[i].s, e = we(id, i); if (T >= s && T < e) return (T - s) / Math.max(0.08, e - s) < 0.6 ? open : closed; }
    return closed;
  };
  const shake = (T, a = 0.05) => Math.sin(T * 27) * a + Math.sin(T * 41) * a * 0.5;
  const at = (c, x, y, z) => [x, y, z];
  // effects: older (a grey puff and an orange tag) / younger (a green sparkle and a green tag)
  const olderFx = (S, c, T, t0, { tag = 1, seed = 1, dx = 0 } = {}) => {
    const s = c.root.scale.y, h = S.headTop(c, 2.3);
    S.puff([h[0], h[1] - 0.5 * s, h[2]], T, t0, { cnt: 5, dur: 0.55, size: 1.1 * s, spread: 1.0 * s, rise: 0.7 * s, seed, color: 0xe4e0da, op: 0.6 });
    S.tag('+1 YEAR', h, T, t0 + 0.04, { size: tag, rise: 1.0 * tag, dx });
  };
  const youngerFx = (S, c, T, t0, { tag = 1, dx = 0 } = {}) => {
    const s = c.root.scale.y, p = c.root.position, h = S.headTop(c, 2.3);
    const k = (T - t0) / 0.6; if (k >= 0 && k < 1) S.burst2([p.x, p.y + 3.0 * s, p.z], 7 * s * (0.6 + k), (1 - k) * 0.95, k * 2);
    S.tag('-1 YEAR', h, T, t0 + 0.04, { size: tag, rise: 1.0 * tag, young: true, dx });
  };

  // ---------- Max's age through the story ----------
  const MEV = [];
  const pop = (t, v) => MEV.push({ t, v, d: 0 });
  const spin = (t, v, d) => MEV.push({ t, v, d });
  const t47 = w('l04', 3);
  spin(t47, 62, ls('l05') - 0.2 - t47);
  const tL = [w('l07', 5), w('l07', 7), w('l07', 9)].map((x) => x + 0.06);
  pop(tL[0], 63); pop(tL[1], 64); pop(tL[2], 65);
  spin(w('l08', 0), 89, w('l08', 5) - w('l08', 0));
  const tBack = w('l13', 5) + 0.03; pop(tBack, 88);
  const tBird = w('l14', 5) + 0.06, tKite = w('l14', 8) + 0.06, tWheel = w('l14', 13) + 0.08;
  pop(tBird, 87); pop(tKite, 86); pop(tWheel, 85);
  spin(ls('l15') - 0.02, 40, le('l15') - ls('l15') + 0.25);
  spin(ls('l16'), 15, w('l16', 4) - ls('l16'));
  { let v = 15; for (const e of MEV) { e.from = v; v = e.v; } }
  const mAge = (T) => { let v = 15; for (const e of MEV) { if (T < e.t) break; v = e.d ? lerp(e.from, e.v, sm(clamp((T - e.t) / e.d))) : e.v; } return v; };
  const mPop = (T) => { let t = -9; for (const e of MEV) { if (T < e.t) break; if (!e.d) t = e.t; } return t; };
  const mYoung = (T) => { let g = false; for (const e of MEV) { if (T < e.t) break; g = e.v < e.from; } return g; };
  const mSpin = (T) => { for (const e of MEV) if (e.d && T >= e.t && T < e.t + e.d) return e; return null; };
  const maxS = (age) => 0.97 * (1 - 0.06 * clamp((age - 60) / 30));
  const oldLean = (age) => 0.34 * clamp((age - 50) / 40);
  // put Max at his age for time T
  const max = (S, T, x, z, ry, pose, f, y = 0, o = {}) => {
    const a = o.age ?? mAge(T); S.max.setAge(Math.round(a));
    const p = { lean: (pose.lean ?? 0) + (pose.sit ? oldLean(a) * 0.5 : oldLean(a)), ...pose };
    if (pose.lean === undefined) p.lean = pose.sit ? oldLean(a) * 0.5 : oldLean(a);
    S.put(S.max, x, z, ry, p, f, y); S.max.root.scale.setScalar(maxS(a));
    S.max.hang.rotation.x = -(p.lean + (p.head?.[0] ?? 0)) * 0.9;
    return S.max;
  };
  // the tags on Max: pops, and a stream while his age spins
  const maxFx = (S, T, o = {}) => {
    const t = mPop(T); if (T - t < 1.4) (mYoung(T) ? youngerFx : olderFx)(S, S.max, T, t, o);
    const e = mSpin(T);
    if (e) { const gap = 0.3, k0 = Math.floor((T - e.t) / gap); for (let k = Math.max(0, k0 - 3); k <= k0; k++) { const t0 = e.t + k * gap, dx = ((k * 37) % 5 - 2) * 0.5 * (o.tag ?? 1); (e.v < e.from ? youngerFx : olderFx)(S, S.max, T, t0, { tag: (o.tag ?? 1) * 0.85, dx }); } }
  };
  const hudMax = (T) => { const t = mPop(T), e = mSpin(T); return { icon: '⏳', text: `MAX: AGE ${Math.round(mAge(T))}`, pop: T - t < 1.0 ? T - t : e ? (T - e.t) % 0.3 : null }; };
  const hudRose = (t0) => (T) => ({ icon: '👵', text: 'ROSE: AGE 91', pop: T >= t0 && T - t0 < 1 ? T - t0 : null });
  const tDad = w('d1', 0) + 0.1;
  const hudDad = (T) => ({ icon: '📧', text: T < tDad ? 'DAD: AGE ???' : 'DAD: AGE 97', pop: T >= tDad && T - tDad < 1 ? T - tDad : null });

  // walkers on the sidewalks
  const lanes = [NWALK - 1.2, NWALK + 1.0, SWALK - 1.0, SWALK + 1.2];
  const walkFn = (x0, t0, spread = 70, only = [0, 1, 2, 3], speed = 2.4) => (p, T) => {
    const lane = only[p.i % only.length], dir = lane % 2 ? -1 : 1;
    const x = x0 - spread / 2 + ((p.i * 37) % spread) + dir * speed * (T - t0) + Math.sin(p.ph * 9) * 1.2;
    return [x, lanes[lane] + Math.sin(p.ph * 5) * 0.4, dir > 0 ? E : W];
  };
  const walkers = (S, T, n, fn, { offset = 0 } = {}) => {
    for (const p of S.fol.people) if (p.i >= offset && p.i < offset + n) p.s = (p.s0 ??= p.s) * (0.82 + (p.i % 5) * 0.06);
    S.fol.update(T, { mode: 'walk', walk: fn, keep: (p) => p.i >= offset && p.i < offset + n });
  };
  // the room's morning light: 0 night .. 1 morning
  const morning = (S, k) => { S.roomSky.color.setRGB(lerp(0.1, 1.0, k), lerp(0.14, 0.86, k), lerp(0.32, 0.62, k)); S.roomLamp.intensity = lerp(10, 30, k); S.hemi.intensity = lerp(0.55, 1.2, k); S.sun.intensity = lerp(0.4, 1.8, k); S.fill.intensity = lerp(12, 40, k); };
  const glowAt = (S, c, k = 1) => { const h = S.hand(c, 'R', 2.4); S.glow.position.set(h[0], h[1] + 0.5, h[2]); S.glow.intensity = 9 * k; };

  // ===== THE RULE =====
  // 1. "In this town, every time you": high over the street, people walking, phones out; tags pop over them
  add(0, 'town', DAY, (T, t, u, S, C) => {
    street(S, 10, 0, 1.6);
    const fn = walkFn(10, 0, 84, [0, 1, 2, 3]);
    walkers(S, T, 48, fn);
    for (const [k, t0] of [[3, 0.25], [14, 0.55], [21, 0.8], [30, 1.05], [9, 1.25], [40, 1.4]]) { const p = S.fol.people[k]; const q = fn(p, T); S.tag('+1 YEAR', [q[0], 7.2, q[1]], T, t0, { size: 1.7, rise: 1.4 }); }
    cam(C, T, u, [-2, 28, 36], [2, 25, 32], [10, 0, -2], [12, 0.5, -2], 50, 0.02);
  }, { chip: 'EVERY PHONE CHECK = 1 YEAR OLDER' });

  // 2. "check your phone, you get one year older.": a man walking, eyes on his phone: +1 YEAR, and one white hair springs up
  const tH = w('l01', 8) + 0.12, tN = w('l01', 13) - 0.05;
  add(w('l01', 5) - 0.04, 'town', DAY, (T, t, u, S, C) => {
    const x = 16 + 0.8 * (T - 1.4);
    street(S, x, NWALK, 0.8);
    walkers(S, T, 16, walkFn(x, 0, 60, [2, 3]));
    const pose = T < tN ? PH(walkP(T, 5.5, 0.3, { armR: [-1.25, 0, 0.2] })) : { armR: [-1.25, 0, 0.2], armL: [-2.75, 0, 0.6], head: [-0.2, 0.25, 0] };
    S.put(S.man, T < tN ? x : x + 0.8 * (tN - T) * 0, NWALK + 0.4, E, pose, T < tH ? 'neutral' : T < tN ? 'smile' : 'shock');
    S.manPhone.visible = true;
    const a = T - tH; S.hair1.visible = a > 0;
    if (a > 0) { const k = clamp(a / 0.1); S.hair1.scale.set(1, k * (1 + 0.4 * Math.exp(-a * 5) * Math.sin(a * 30)), 1); S.hair1.rotation.z = 0.3 * Math.exp(-a * 4) * Math.sin(a * 24); }
    S.tag('+1 YEAR', S.headTop(S.man, 2.7), T, tH, { size: 0.95, rise: 0.7 });
    S.puff(S.headTop(S.man, 1.4), T, tH, { cnt: 5, dur: 0.5, size: 1.2, spread: 0.8, rise: 0.4, color: 0xdedad4 });
    orbit(C, T, u, [x, 5.2, NWALK + 0.4], [1.2, 1.3], [9.5, 8.6], [0.4, 0.3], 42);
  }, { chip: 'ONE YEAR OLDER' });

  // 3. "Just one more video...": a teenager on a park bench, scrolling: +1, +1, +1, +1, a mustache
  add(ls('c1') - 0.17, 'town', DAY, (T, t, u, S, C) => {
    street(S, -30, 26, 0.6);
    const ts = [w('c1', 1), w('c1', 2) + 0.05, w('c1', 3), le('c1') - 0.08];
    let age = 17; ts.forEach((t0, i) => { if (T >= t0) age = [22, 25, 28, 32][i]; });
    S.teen.setAge(age);
    S.put(S.teen, -30, 26.3, 0, SIT({ armR: [-1.3, 0, 0.2], head: [0.28, 0, 0] }), T > ts[3] ? 'shock' : talk(T, 'c1', 'happy', 'smile'), seatY(1.8, 0.92));
    S.teenPhone.visible = true;
    ts.forEach((t0, i) => olderFx(S, S.teen, T, t0, { tag: 0.8, seed: i + 1, dx: (i % 2 ? 0.6 : -0.6) }));
    orbit(C, T, u, [-30, 3.8, 26.3], [0.18, 0.12], [9.6, 8.8], [0.6, 0.5], 42);
  }, { chip: 'JUST ONE MORE VIDEO...' });

  // 4. "Ooh! Three new likes!": a lady by a lamp post: +1, +1, +1 and her glasses pop on
  add(ls('c2') - 0.16, 'town', DAY, (T, t, u, S, C) => {
    street(S, 31, SWALK, 0.6);
    const ts = [w('c2', 1), w('c2', 2), w('c2', 3)].map((x) => x + 0.05);
    let age = 38; ts.forEach((t0, i) => { if (T >= t0) age = 39 + i; });
    S.lady.setAge(age);
    S.put(S.lady, 31.6, SWALK + 0.6, face(31.6, SWALK + 0.6, 33, 3.4), PH({ armR: [-1.25, 0, 0.2], armL: [-0.4, 0, -0.5], head: [0.26, 0, 0] }), talk(T, 'c2', 'happy', 'smile'));
    S.ladyPhone.visible = true;
    ts.forEach((t0, i) => olderFx(S, S.lady, T, t0, { tag: 0.8, seed: i + 4, dx: (i - 1) * 0.6 }));
    if (T > ts[1]) S.burst(S.headAt(S.lady), 2.2 * (1 + (T - ts[1])), clamp(1 - (T - ts[1]) / 0.4) * 0.9, 0);
    orbit(C, T, u, [31.6, 4.7, SWALK + 0.6], [2.9, 2.95], [9.8, 9.0], [0.4, 0.3], 42);
  }, { chip: 'OOH! 3 NEW LIKES!' });

  // 5. "Let me just check the score.": a sports fan in front of his house; +1 YEAR and his hair goes poof
  const tBald = w('c3', 5) + 0.32;
  add(ls('c3') - 0.18, 'town', DAY, (T, t, u, S, C) => {
    street(S, 38, NWALK, 0.6);
    S.fan.setAge(36); S.fan.setBald(T > tBald);
    S.put(S.fan, 38, NWALK - 0.6, 0.15, T > tBald + 0.15 ? { armR: [-1.25, 0, 0.2], armL: [-2.8, 0, 0.4], head: [-0.15, 0, 0] } : PH({ head: [0.3, 0, 0] }), T > tBald ? 'shock' : talk(T, 'c3', 'happy', 'neutral'));
    S.fanPhone.visible = true;
    olderFx(S, S.fan, T, tBald, { tag: 0.85 });
    S.puff(S.headTop(S.fan, 1.3), T, tBald, { cnt: 8, dur: 0.7, size: 1.6, spread: 1.4, rise: 0.8, color: 0x8a5a2a, seed: 7 });
    orbit(C, T, u, [38, 4.6, NWALK - 0.6], [0.12, 0.16], [10.4, 9.6], [0.6, 0.5], 42);
  }, { chip: 'LET ME JUST CHECK THE SCORE' });

  // 6. "That's why most people keep their phones in the freezer.": our freezer opens: phones, frost
  const tFo = w('l02', 0) + 0.05, tFp = w('l02', 6), tFc = w('l02', 9) + 0.5;
  add(ls('l02') - 0.12, 'home', COLD, (T, t, u, S, C) => {
    S.reset(); S.setTime(0);
    S.fridge.open(sm(clamp((T - tFo) / 0.45)) * (1 - sm(clamp((T - tFc) / 0.3))));
    const reach = sm(clamp((T - (tFp - 0.45)) / 0.35)) * (1 - sm(clamp((T - (tFp + 0.4)) / 0.35)));
    S.put(S.mom, 7.2, -5.8, E - 0.35, { armR: [lerp(-0.6, -2.25, reach), 0, lerp(0.1, 0.2, reach)], head: [-0.15, 0, 0] }, 'smile');
    S.momPhone.visible = T < tFp + 0.15;
    S.puff([FRIDGE[0], 6.4, FRIDGE[1] + 2.0], T, tFo + 0.1, { cnt: 8, dur: 1.1, size: 1.6, spread: 1.4, rise: -0.6, color: 0xeaf6ff, op: 0.7 });
    orbit(C, T, u, [9.6, 5.2, -6.8], [-0.04, 0.0], [14.2, 13.0], [1.2, 1.0], 46);
  }, { chip: 'THE FREEZER' });

  // ===== MAX =====
  // 7. "Not my big brother Max.": his room: Max in bed, phone over his face, glowing blue; me in the doorway
  add(ls('l03') - 0.14, 'home', ROOM, (T, t, u, S, C) => {
    S.reset(); morning(S, 0.1);
    max(S, T, BED[0], -3.2, 0, { armR: [-1.5, 0, -0.1], armL: [-1.2, 0, 0.35], head: [0, 0, 0], lean: 0 }, 'smile', BED_TOP + 0.5 * 0.97);
    S.max.root.rotation.set(-Math.PI / 2, 0, 0);
    S.maxPhone.visible = true; glowAt(S, S.max, 1.2);
    S.put(S.me, RX + 4.2, 4.2, face(RX + 4.2, 4.2, BED[0], -5), CROSS(), 'annoyed');
    orbit(C, T, u, [BED[0], 3.0, -6.4], [0.62, 0.56], [7.2, 6.4], [7.0, 6.6], 50);
  }, { chip: 'MY BIG BROTHER MAX', hud: hudMax });

  // 8. "Max was 15.": sitting up in bed in the dark, his face lit by the phone
  const sitMax = (S, T, pose = {}, f = 'smile') => { const a = mAge(T), s = maxS(a); max(S, T, BED[0], -7.5, 0, SIT({ armR: [-1.25, 0, 0.2], armL: [-0.7, 0, 0.3], head: [0.3, 0, 0], ...pose }), f, seatY(BED_TOP + 0.05, s)); S.maxPhone.visible = true; glowAt(S, S.max, 1); };
  add(ls('l04') - 0.05, 'home', ROOM, (T, t, u, S, C) => {
    S.reset(); morning(S, 0.15);
    sitMax(S, T);
    orbit(C, T, u, [BED[0], 4.5, -7.4], [0.3, 0.24], [8.2, 7.4], [0.3, 0.3], 42, 0.01);
  }, { chip: 'AGE 15', hud: hudMax });

  // 9. "He checked his phone 47 times": time-lapse: the window gets light, the tags fly, the counter spins
  const flick = (T) => Math.sin(T * 22) > 0.3;                // eyes up off the phone, back down, over and over
  add(w('l04', 3) - 0.04, 'home', ROOM, (T, t, u, S, C) => {
    S.reset(); morning(S, lerp(0.15, 0.55, u));
    sitMax(S, T, { head: [flick(T) ? 0.05 : 0.35, 0, 0], armR: [flick(T) ? -1.0 : -1.3, 0, 0.2] }, flick(T) ? 'smile' : 'happy');
    maxFx(S, T, { tag: 0.9 });
    orbit(C, T, u, [BED[0] - 0.2, 4.0, -7.0], [-0.55, -0.5], [11.4, 10.2], [2.4, 2.0], 46, 0.014);
  }, { chip: '47 TIMES', hud: hudMax });
  // 10. "before breakfast.": closer: grey, a beard, glasses, wrinkles
  add(w('l04', 9) - 0.06, 'home', ROOM, (T, t, u, S, C) => {
    S.reset(); morning(S, lerp(0.55, 1, u));
    sitMax(S, T, { head: [flick(T) ? 0.05 : 0.35, 0, 0], armR: [flick(T) ? -1.0 : -1.3, 0, 0.2] }, flick(T) ? 'neutral' : 'smile');
    maxFx(S, T, { tag: 0.75 });
    orbit(C, T, u, [BED[0], 4.5, -7.4], [-0.32, -0.26], [8.8, 7.8], [0.5, 0.4], 42);
  }, { chip: 'BEFORE BREAKFAST', hud: hudMax });

  // 11. "By breakfast, he was 62.": the kitchen: Max at the table, grey and hunched, still on the phone; me staring
  const brk = (S) => { S.reset(); S.setTime(0); S.bfast.visible = true; };
  const maxAtTable = (S, T, pose = {}, f = 'neutral') => { const a = mAge(T), s = maxS(a); max(S, T, TABLE[0] - 2.2, TABLE[1] - 3.6, 0, SIT(pose), f, seatY(2.475, s)); };
  add(ls('l05') - 0.05, 'home', HOME, (T, t, u, S, C) => {
    brk(S);
    maxAtTable(S, T, PH({ armR: [-1.25, 0, 0.2], head: [0.3, 0, 0] }), 'neutral'); S.maxPhone.visible = true;
    S.put(S.me, TABLE[0] - 2.2, TABLE[1] + 3.6, N, SIT({ armL: [-1.1, 0, 0.1] }), 'shock', seatY(2.475, 0.86));
    S.put(S.mom, TABLE[0] - 4.6, -7.4, 0.3, { armR: [-1.2, 0, -0.2] }, T > w('l05', 4) ? 'shock' : 'smile');
    const k = sm(clamp((T - w('l05', 4) + 0.1) / 0.35));
    orbit(C, T, k, [TABLE[0] - 2.2, 4.4, TABLE[1] - 3.6], [0.36, 0.3], [12.6, 8.6], [2.4, 1.2], 44, 0.01);
  }, { chip: 'BY BREAKFAST...', hud: hudMax });

  // 12. "Pass the prunes, please.": a shaky hand out; Mom slides the jar over
  const tJar = w('m1', 2);
  add(ls('m1') - 0.1, 'home', HOME, (T, t, u, S, C) => {
    brk(S);
    maxAtTable(S, T, { armR: [-1.0, 0, 0.2], armL: [-1.25 + shake(T, 0.06), 0, 0.15], head: [0.05, 0, 0] }, talk(T, 'm1', 'happy', 'smile')); S.maxPhone.visible = true;
    const k = sm(clamp((T - tJar + 0.2) / 0.55));
    S.prunes.visible = true; S.prunes.position.set(lerp(TABLE[0] + 1.6, TABLE[0] - 1.3, k), TOP + 0.02, lerp(TABLE[1] - 0.4, TABLE[1] - 1.5, k));
    S.put(S.mom, TABLE[0] + 3.6, TABLE[1] - 1.2, W, { armR: [lerp(-1.1, -1.45, k), 0, 0.1] }, 'smile');
    orbit(C, T, u, [TABLE[0] - 1.8, 4.2, TABLE[1] - 2.8], [-0.95, -0.85], [10.4, 9.6], [1.4, 1.2], 44);
  }, { chip: 'PASS THE PRUNES, PLEASE', hud: hudMax });

  // 13. "He walked to school with a cane.": slow, hunched, a backpack; me walking beside him
  const caneWalk = (T, rate = 4.5, x = {}) => ({ walk: T * rate, walkAmp: 0.22, armR: [-0.42 + Math.sin(T * rate) * 0.12, 0, -0.08], ...x });
  add(ls('l06') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    const x = 10 + 1.1 * (T - ls('l06'));
    street(S, x, NWALK, 0.7);
    walkers(S, T, 14, walkFn(x + 10, 0, 50, [2, 3]));
    max(S, T, x, NWALK + 0.6, E, caneWalk(T), 'neutral'); S.cane.visible = true; S.pack.visible = true;
    S.put(S.me, x + 0.3, NWALK - 1.7, E - 0.15, walkP(T, 4.5, 0.3, { head: [0, 0.45, 0] }), 'worried');
    orbit(C, T, u, [x + 0.4, 3.6, NWALK - 0.6], [1.75, 1.65], [13.5, 12.5], [1.4, 1.2], 44);
  }, { chip: 'WITH A CANE', hud: hudMax });

  // 14. "Are you the new principal?": a little kid at the school door looks way up at him
  const MX = [61.2, 35.8], KX = [61.8, 39.2];
  add(ls('k1') - 0.12, 'town', DAY, (T, t, u, S, C) => {
    street(S, 61, 38, 0.6);
    max(S, T, MX[0], MX[1], face(MX[0], MX[1], KX[0], KX[1]), { armR: [-0.42, 0, -0.08] }, 'neutral'); S.cane.visible = true; S.pack.visible = true;
    S.put(S.kid, KX[0], KX[1], face(KX[0], KX[1], MX[0], MX[1]), { head: [-0.45, 0, 0], armR: [-0.3, 0, 0.1] }, talk(T, 'k1', 'happy', 'smile'));
    orbit(C, T, u, [KX[0] - 0.4, 3.6, KX[1] - 0.6], [2.56, 2.5], [9.4, 8.6], [1.4, 1.2], 44);
  }, { chip: 'ARE YOU THE NEW PRINCIPAL?', hud: hudMax });
  // 15. "I'm in the ninth grade!": Max, insulted, shakes his cane
  add(ls('m2') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, 61, 38, 0.6);
    max(S, T, MX[0], MX[1], face(MX[0], MX[1], KX[0], KX[1]), { armR: [-2.5 + Math.sin(T * 13) * 0.25, 0, 0.3], head: [0.15, 0, 0] }, talk(T, 'm2', 'yell', 'angry')); S.cane.visible = true; S.pack.visible = true;
    S.put(S.kid, KX[0], KX[1], face(KX[0], KX[1], MX[0], MX[1]), { head: [-0.45, 0, 0] }, 'shock');
    orbit(C, T, u, [MX[0], 4.6, MX[1]], [0.98, 0.94], [7.4, 6.8], [-1.6, -1.4], 48);
  }, { chip: 'I\'M IN THE NINTH GRADE!', hud: hudMax });

  // 16-18. "At lunch, he checked it again. And again. And again.": the picnic table; each check: +1 YEAR, closer
  const lunch = (S, T, k) => {
    street(S, LUNCH[0], LUNCH[1], 0.6);
    const a = mAge(T), s = maxS(a), chk = [0, 1, 2].some((i) => T > tL[i] - 0.4 && T < tL[i] + 0.25);
    max(S, T, LUNCH[0] - 1.0, LUNCH[1] - 2.7, 0, SIT(PH({ armR: [chk ? -1.35 : -0.9, 0, 0.2], head: [chk ? 0.35 : 0.05, 0, 0] })), chk ? 'happy' : 'neutral', seatY(2.075, s)); S.maxPhone.visible = true;
    S.put(S.gym[0], LUNCH[0] + 2.4, LUNCH[1] - 2.7, 0, SIT({ armR: [-1.1, 0, 0.1], head: [0, -0.5, 0] }), T > tL[0] ? 'shock' : 'smile', seatY(2.075, 0.86));
    S.put(S.gym[1], LUNCH[0] + 2.8, LUNCH[1] + 2.7, N, SIT({ head: [0, 0.4, 0] }), T > tL[1] ? 'shock' : 'smile', seatY(2.075, 0.88));
    maxFx(S, T, { tag: 0.9 });
  };
  add(ls('l07') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    lunch(S, T);
    orbit(C, T, u, [LUNCH[0] - 1.0, 4.2, LUNCH[1] - 2.7], [0.16, 0.12], [13, 12], [1.8, 1.6], 42);
  }, { chip: 'AT LUNCH', hud: hudMax });
  add(w('l07', 6) - 0.05, 'town', DAY, (T, t, u, S, C) => {
    lunch(S, T);
    orbit(C, T, u, [LUNCH[0] - 1.0, 4.5, LUNCH[1] - 2.7], [-0.12, -0.14], [9.2, 8.8], [1.0, 0.9], 42);
  }, { chip: 'AGAIN', hud: hudMax });
  add(w('l07', 8) - 0.05, 'town', DAY, (T, t, u, S, C) => {
    lunch(S, T);
    orbit(C, T, u, [LUNCH[0] - 1.0, 4.7, LUNCH[1] - 2.7], [0.08, 0.06], [7.0, 6.4], [0.5, 0.4], 40);
  }, { chip: 'AND AGAIN', hud: hudMax });

  // 19. "By three o'clock,": the school clock ticks to 3:00
  const tClk = w('l08', 2);
  add(ls('l08') - 0.05, 'town', DAY, (T, t, u, S, C) => {
    street(S, SCHOOL[0], SCHOOL[1], 1);
    S.setClock(T < tClk ? 2 : 3, T < tClk ? 59 : 0);
    cam(C, T, u, [SCHOOL[0] + 1.2, 17.0, SCHOOL[1] - 13], [SCHOOL[0] + 0.6, 18.0, SCHOOL[1] - 10.5], [SCHOOL[0], 20.4, SCHOOL[1] + 1], null, 38, 0.01);
  }, { chip: '3:00', hud: hudMax });
  // 20. "he was 89.": on the bench at gym class: white, bald, a long beard, the cane
  const benchMax = (S, T, pose, f) => { const a = mAge(T), s = maxS(a); max(S, T, FIELD[0], FIELD[1] + 0.25, 0, SIT(pose), f, seatY(1.8, s)); S.cane.visible = true; };
  add(w('l08', 3) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, FIELD[0], FIELD[1] + 4, 0.7);
    benchMax(S, T, { armR: [-0.55, 0, -0.15], armL: [-0.5, 0, 0.1] }, 'neutral');
    maxFx(S, T, { tag: 0.9 });
    orbit(C, T, u, [FIELD[0], 3.4, FIELD[1] + 0.3], [0.16, 0.12], [11.2, 10.0], [1.0, 0.8], 44);
  }, { chip: 'AGE 89', hud: hudMax });
  // 21. "He fell asleep in gym class.": the game goes on; Zs; a ball bounces off his head; he sleeps right through it
  const tBall = w('l08', 10) + 0.15;
  add(w('l08', 6) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    street(S, FIELD[0] + 4, FIELD[1] + 6, 0.8);
    const dz = sm(clamp((T - w('l08', 7)) / 0.5));
    benchMax(S, T, { armR: [-0.55, 0, -0.15], armL: [-0.3, 0, 0.1], head: [lerp(0, 0.45, dz), 0, lerp(0, 0.15, dz)] }, dz > 0.5 ? 'sleep' : 'neutral');
    if (dz > 0.5) S.zz(S.headTop(S.max, 1.6), T, 1.0);
    S.put(S.coach, FIELD[0] - 7, FIELD[1] + 8, face(FIELD[0] - 7, FIELD[1] + 8, FIELD[0] + 6, FIELD[1] + 12), { armR: [-2.0, 0, -0.4] }, 'happy');
    S.put(S.gym[0], FIELD[0] + 5, FIELD[1] + 5, face(FIELD[0] + 5, FIELD[1] + 5, FIELD[0], FIELD[1]), T < tBall - 0.6 ? { armR: [-2.6, 0, 0.2] } : T < tBall + 0.2 ? { armR: [-1.2, 0, 0.1], lean: 0.2 } : WOW(), T > tBall ? 'shock' : 'determined');
    // the ball: thrown, hits his head, bounces away
    S.ball.visible = T > tBall - 0.6;
    const hp = S.headTop(S.max, 1.2), p0 = [FIELD[0] + 4.6, 4.6, FIELD[1] + 4.6];
    if (T < tBall) { const k = clamp((T - (tBall - 0.6)) / 0.6); S.ball.position.set(lerp(p0[0], hp[0], k), lerp(p0[1], hp[1], k) + Math.sin(k * Math.PI) * 1.6, lerp(p0[2], hp[2], k)); }
    else { const a = T - tBall; S.ball.position.set(hp[0] - 3.2 * a, Math.max(0.62, hp[1] + 7 * a - 14 * a * a), hp[2] + 4.5 * a); }
    S.ball.rotation.set(T * 9, T * 5, 0);
    cam(C, T, u, [FIELD[0] - 1.4, 6.0, FIELD[1] + 17.4], [FIELD[0] - 0.8, 5.8, FIELD[1] + 16.2], [FIELD[0] + 2.8, 3.4, FIELD[1] + 2.0], null, 50, 0.012);
  }, { chip: 'ASLEEP IN GYM CLASS', hud: hudMax });

  // ===== MOM =====
  // 22. "So Mom took his phone.": home, the armchair; Mom swipes it
  const tTook = w('l09', 2) + 0.05;
  const chairMax = (S, T, pose, f) => { const a = mAge(T), s = maxS(a); max(S, T, ARM[0] + 0.5, ARM[1], W, SIT(pose), f, seatY(S.armSeat, s)); };
  add(ls('l09') - 0.05, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.setTime(1);
    const had = T < tTook;
    chairMax(S, T, had ? PH({ head: [0.3, 0, 0] }) : { armR: [-1.4, 0, 0.1], head: [0.05, -0.3, 0] }, had ? 'happy' : 'shock'); S.maxPhone.visible = had;
    const mz = lerp(-1.6, 2.0, sm(clamp((T - ls('l09') + 0.1) / 0.45)));
    S.put(S.mom, 9.6, mz, face(9.6, mz, 9.6, 4.6), had ? { armR: [-1.4, 0, 0.1], walk: T * 6, walkAmp: 0.3 } : { armR: [-2.5, 0, 0.1] }, had ? 'determined' : 'smug');
    S.momPhone.visible = !had;
    cam(C, T, u, [2.6, 6.6, 8.8], [3.2, 6.4, 8.4], [9.4, 4.8, 3.4], null, 48, 0.012);
  }, { chip: 'MOM TOOK HIS PHONE', hud: hudMax });
  // 23. "Hey! I need that!": Max reaches, shaky and cross
  add(ls('m3') - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.setTime(1);
    chairMax(S, T, { armR: [-1.75 + shake(T, 0.08), 0, 0.05], armL: [-1.0, 0, 0.2], head: [-0.15, -0.35, 0] }, talk(T, 'm3', 'yell', 'angry'));
    orbit(C, T, u, [ARM[0] + 0.2, 6.0, ARM[1]], [-1.3, -1.26], [8.4, 7.6], [0.6, 0.5], 44);
  }, { chip: 'HEY! I NEED THAT!', hud: hudMax });
  // 24. "What you need is a nap.": Mom puts it in the freezer
  const tMo = ls('mo1');
  add(ls('mo1') - 0.1, 'home', COLD, (T, t, u, S, C) => {
    S.reset(); S.setTime(1);
    const op = sm(clamp((T - tMo - 0.05) / 0.4)) * (1 - sm(clamp((T - (le('mo1') - 0.2)) / 0.3)));
    S.fridge.open(op);
    const put = w('mo1', 4);
    const reach = sm(clamp((T - (put - 0.45)) / 0.35)) * (1 - sm(clamp((T - (put + 0.3)) / 0.3)));
    S.put(S.mom, 7.2, -5.8, E - 0.35, { armR: [lerp(-0.9, -2.2, reach), 0, 0.25], head: [0, lerp(-0.6, 0, reach), 0] }, talk(T, 'mo1', 'happy', 'smug'));
    S.momPhone.visible = T < put + 0.1;
    S.puff([FRIDGE[0], 6.4, FRIDGE[1] + 2.0], T, tMo + 0.1, { cnt: 8, dur: 1.0, size: 1.5, spread: 1.4, rise: -0.6, color: 0xeaf6ff, op: 0.7 });
    orbit(C, T, u, [9.6, 5.2, -6.8], [0.02, 0.05], [13.6, 12.6], [1.2, 1.0], 46);
  }, { chip: 'WHAT YOU NEED IS A NAP', hud: hudMax });

  // ===== GRANDMA ROSE =====
  // 25. "So Max went to see Grandma Rose.": he shuffles along to her pink cottage
  add(ls('l10') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    const x = -79 - 1.0 * (T - ls('l10'));
    street(S, x - 8, NWALK - 6, 1);
    max(S, T, x, NWALK - 0.6, W, caneWalk(T, 3.6), 'neutral'); S.cane.visible = true;
    orbit(C, T, u, [x - 4, 4.2, NWALK - 3], [0.95, 0.9], [16, 15], [2.4, 2.4], 50);
  }, { chip: 'GRANDMA ROSE\'S HOUSE', hud: hudMax });
  // 26. "Grandma Rose never had a phone. She was 91...": watering her flowers by the fence
  const RW = [ROSE_H[0] - 8, -17.4];
  const water = (S, T, on = true) => {
    const h = S.hand(S.rose, 'R', 2.2); S.can.visible = true; S.can.position.set(h[0], h[1] - 0.2, h[2]); S.can.rotation.set(on ? 0.55 : 0, S.rose.root.rotation.y, 0);
    if (on) for (let k = 0; k < 3; k++) S.puff([h[0], h[1] - 0.6, h[2] + 1.3], T, Math.floor(T / 0.25) * 0.25 - k * 0.25, { cnt: 4, dur: 0.75, size: 0.45, spread: 0.3, rise: -1.4, color: 0x8fd0ff, op: 0.8, seed: Math.floor(T / 0.25) + k });
  };
  add(ls('l11') - 0.06, 'town', DAY, (T, t, u, S, C) => {
    street(S, RW[0], RW[1], 0.6);
    S.put(S.rose, RW[0], RW[1], 0.15, { armR: [-0.9, 0, 0.1], head: [0.25, 0, 0] }, 'sweet');
    water(S, T);
    orbit(C, T, u, [RW[0], 3.8, RW[1]], [0.3, 0.24], [11.4, 10.4], [3.0, 2.6], 44);
  }, { chip: 'GRANDMA ROSE', hud: hudRose(w('l11', 8)) });
  // 27. "...and she could still do a cartwheel.": a full cartwheel across her lawn; Max's jaw drops
  const tCw = w('l11', 14) - 0.15, dCw = 1.05;
  const cartwheel = (S, T, x0, z, x1) => {
    const u = clamp((T - tCw) / dCw), s = 0.86, hc = 2.9 * s;
    const th = -Math.PI * 2 * sm(u), cx = lerp(x0, x1, sm(u));
    const spread = Math.sin(Math.PI * u);
    S.put(S.rose, cx + hc * Math.sin(th), z, 0, u > 0 && u < 1 ? { armR: [-2.9, 0, 0.35], armL: [-2.9, 0, -0.35], legL: [0, 0, -0.55 * spread], legR: [0, 0, 0.55 * spread] } : u >= 1 ? UPV() : { armR: [-2.6, 0, 0.3], armL: [-2.6, 0, -0.3] }, u >= 1 ? 'laugh' : 'happy', hc - hc * Math.cos(th));
    S.rose.root.rotation.set(0, 0, th);
  };
  add(w('l11', 9) - 0.12, 'town', DAY, (T, t, u, S, C) => {
    street(S, LAWN[0], LAWN[1], 0.7);
    cartwheel(S, T, LAWN[0] - 4.6, LAWN[1] - 1, LAWN[0] + 2.2);
    max(S, T, LAWN[0] + 3.4, LAWN[1] + 4.8, face(LAWN[0] + 3.4, LAWN[1] + 4.8, LAWN[0] - 1, LAWN[1] - 1), { armR: [-0.42, 0, -0.08], armL: [-1.2, 0, -0.2] }, T > tCw + 0.3 ? 'shock' : 'neutral'); S.cane.visible = true;
    orbit(C, T, u, [LAWN[0] - 0.6, 3.4, LAWN[1] - 0.5], [0.16, 0.12], [17, 16], [1.6, 1.6], 48);
  }, { chip: 'AGE 91. A CARTWHEEL.', hud: hudRose(-9) });

  // 28. "Grandma, how do I get young again?": over her shoulder onto Max
  const RP = [LAWN[0] - 1.6, LAWN[1] - 1.0], MP = [LAWN[0] + 2.2, LAWN[1] + 1.6];
  const rDir = (() => { const dx = MP[0] - RP[0], dz = MP[1] - RP[1], L = Math.hypot(dx, dz); return [dx / L, dz / L]; })();
  const perp = [-rDir[1], rDir[0]];
  const pair = (S, T, maxPose, maxFace, rosePose, roseFace) => {
    max(S, T, MP[0], MP[1], face(MP[0], MP[1], RP[0], RP[1]), maxPose, maxFace); S.cane.visible = true;
    S.put(S.rose, RP[0], RP[1], face(RP[0], RP[1], MP[0], MP[1]), rosePose, roseFace);
  };
  add(ls('m4') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, LAWN[0], LAWN[1], 0.6);
    pair(S, T, { armR: [-0.42, 0, -0.08], armL: [-0.9, 0, 0.3], head: [-0.1, 0, 0] }, talk(T, 'm4', 'gasp', 'worried'), { head: [0.2, 0, 0] }, 'sweet');
    const c0 = [RP[0] - rDir[0] * 4.8 + perp[0] * 2.2, 5.6, RP[1] - rDir[1] * 4.8 + perp[1] * 2.2];
    cam(C, T, u, c0, [c0[0] + rDir[0] * 0.5, 4.9, c0[2] + rDir[1] * 0.5], [MP[0], 4.4, MP[1]], null, 44, 0.012);
  }, { chip: 'HOW DO I GET YOUNG AGAIN?', hud: hudMax });
  // 29. "Easy, sweetie. Look up.": she smiles and points at the sky
  const tLook = w('gr1', 2);
  add(ls('gr1') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, LAWN[0], LAWN[1], 0.6);
    const pt = T > tLook - 0.1;
    pair(S, T, { armR: [-0.42, 0, -0.08], head: [0.05, 0, 0] }, 'worried', pt ? { armR: [-2.95, 0, 0.15], head: [-0.4, 0, 0] } : { armR: [-0.4, 0, 0.3], armL: [-0.4, 0, -0.3] }, talk(T, 'gr1', 'happy', 'sweet'));
    const c0 = [MP[0] + rDir[0] * 4.2 - perp[0] * 4.2, 5.6, MP[1] + rDir[1] * 4.2 - perp[1] * 4.2];
    cam(C, T, u, c0, [c0[0] - rDir[0] * 0.5, 4.8, c0[2] - rDir[1] * 0.5], [RP[0], 4.0, RP[1]], [RP[0], 4.4, RP[1]], 44, 0.012);
  }, { chip: 'LOOK UP.', hud: hudMax });

  // ===== LOOKING UP =====
  // 30. "So he looked up.": low angle; his head tips back
  const tUp = w('l12', 3);
  add(ls('l12') - 0.08, 'town', DAY, (T, t, u, S, C) => {
    street(S, LAWN[0], LAWN[1], 0.6);
    const k = sm(clamp((T - tUp + 0.25) / 0.4));
    max(S, T, MP[0], MP[1], face(MP[0], MP[1], RP[0], RP[1]), { armR: [-0.42, 0, -0.08], head: [lerp(0.1, -0.75, k), 0, 0] }, k > 0.5 ? 'gasp' : 'neutral'); S.cane.visible = true;
    const c0 = [MP[0] - rDir[0] * 5.6 + perp[0] * 1.4, 1.2, MP[1] - rDir[1] * 5.6 + perp[1] * 1.4];
    cam(C, T, u, c0, null, [MP[0], 4.6, MP[1]], [MP[0], 5.0, MP[1]], 50, 0.01);
  }, { chip: 'HE LOOKED UP', hud: hudMax });
  // 31. "At the clouds.": what he sees: a heart-shaped cloud in a blue sky
  add(w('l12', 4) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, LAWN[0], LAWN[1], 0.6);
    const base = [MP[0] - rDir[0] * 30, 0, MP[1] - rDir[1] * 30];
    S.cloudH.visible = true; S.cloudH.position.set(base[0] + perp[0] * 2 + T * 0.6, 58, base[2] + perp[1] * 2); S.cloudH.scale.set(30, 30, 1);
    S.cloudR.forEach((c, i) => { c.visible = true; c.position.set(base[0] + perp[0] * (i - 1) * 34 + T * 0.6, 52 + i * 9, base[2] + perp[1] * (i - 1) * 34 - 10); c.scale.set(28, 28, 1); });
    cam(C, T, u, [MP[0], 4.8, MP[1]], null, [base[0] + T * 0.6, 50, base[2]], [base[0] + T * 0.6, 56, base[2]], 62, 0.01);
  }, { chip: 'THE CLOUDS', hud: hudMax });
  // 32. "And he got one year back.": a sparkle, -1 YEAR; he can't believe it
  add(ls('l13') - 0.06, 'town', DAY, (T, t, u, S, C) => {
    street(S, LAWN[0], LAWN[1], 0.6);
    max(S, T, MP[0], MP[1], face(MP[0], MP[1], RP[0], RP[1]), T > tBack ? { armR: [-0.42, 0, -0.08], armL: [-2.0, 0, 0.4], head: [-0.1, 0, 0] } : { armR: [-0.42, 0, -0.08], head: [-0.6, 0, 0] }, T > tBack + 0.1 ? 'starry' : 'gasp'); S.cane.visible = true;
    maxFx(S, T, { tag: 0.95 });
    const c0 = [MP[0] - rDir[0] * 4.4 + perp[0] * 1.6, 5.0, MP[1] - rDir[1] * 4.4 + perp[1] * 1.6];
    const cd = [-rDir[0] + perp[0] * 0.9, -rDir[1] + perp[1] * 0.9], cl = Math.hypot(...cd);
    cam(C, T, u, [MP[0] + cd[0] / cl * 9.6, 5.4, MP[1] + cd[1] / cl * 9.6], [MP[0] + cd[0] / cl * 8.6, 5.2, MP[1] + cd[1] / cl * 8.6], [MP[0], 4.4, MP[1]], null, 44, 0.012);
  }, { chip: 'ONE YEAR BACK', hud: hudMax });
  // 33. "He looked up at the birds.": a V of birds flies over him
  add(ls('l14') - 0.05, 'town', DAY, (T, t, u, S, C) => {
    street(S, LAWN[0], LAWN[1], 0.6);
    max(S, T, MP[0], MP[1], face(MP[0], MP[1], RP[0], RP[1]), { armR: [-0.42, 0, -0.08], head: [-0.7, 0, 0] }, T > tBird ? 'happy' : 'gasp'); S.cane.visible = true;
    const c = [MP[0] - rDir[0] * 15 - perp[0] * 7, 17, MP[1] - rDir[1] * 15 - perp[1] * 7];
    S.flyBirds(T - ls('l14'), c, [perp[0], 0, perp[1]], 6);
    maxFx(S, T, { tag: 0.95 });
    const c0 = [MP[0] + rDir[0] * 5.2 + perp[0] * 1.2, 2.6, MP[1] + rDir[1] * 5.2 + perp[1] * 1.2];
    cam(C, T, u, c0, null, [MP[0] - rDir[0] * 9, 12, MP[1] - rDir[1] * 9], [MP[0] - rDir[0] * 9, 13, MP[1] - rDir[1] * 9], 60, 0.01);
  }, { chip: 'THE BIRDS', hud: hudMax });
  // 34. "At the kites.": the park: two kites up high; Max with his head back
  const KM = [-48, 38];
  add(w('l14', 6) - 0.06, 'town', DAY, (T, t, u, S, C) => {
    street(S, KM[0], KM[1] - 4, 0.9);
    S.flyKites(T);
    max(S, T, KM[0], KM[1], face(KM[0], KM[1], -52, 30), { armR: [-0.42, 0, -0.08], head: [-0.75, 0, 0] }, T > tKite ? 'happy' : 'gasp'); S.cane.visible = true;
    maxFx(S, T, { tag: 0.95 });
    cam(C, T, u, [KM[0] + 3.0, 2.2, KM[1] + 6.4], [KM[0] + 2.8, 2.2, KM[1] + 6.0], [-50.5, 13, 31], [-50.5, 14.5, 31], 62, 0.01);
  }, { chip: 'THE KITES', hud: hudMax });
  // 35. "At me, doing a wheelie.": me on my bike, front wheel up; Max laughs
  const tW0 = w('l14', 9) + 0.15;
  const MW = [-35.5, PATH_Z - 4.6];
  add(w('l14', 9) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    street(S, -40, PATH_Z, 0.8);
    max(S, T, MW[0], MW[1], 0.1, T > tWheel - 0.4 ? LAUGH(T, 0.7, { armR: [-0.42, 0, -0.08] }) : { armR: [-0.42, 0, -0.08] }, T > tWheel - 0.4 ? 'laugh' : 'smile'); S.cane.visible = true;
    maxFx(S, T, { tag: 0.95 });
    // the bike: rolls along the path; the front comes up
    const rx = -49 + 6.2 * (T - w('l14', 9)), ph = 0.5 * sm(clamp((T - tW0) / 0.35)) * (1 - sm(clamp((T - (le('l14') + 0.1)) / 0.3)));
    const BS = 1.35, b = S.myBike; b.visible = true; b.scale.setScalar(BS); b.rotation.set(0, 0, ph); b.position.set(rx + 1.6 * BS * Math.cos(ph), 1.6 * BS * Math.sin(ph), PATH_Z + 0.4);
    b.userData.wheels.forEach((wh) => { wh.rotation.z = -T * 8; });
    b.updateMatrixWorld(true);
    const hip = b.localToWorld(new THREE.Vector3(-0.6, 2.62 - 1.36 * 0.86 / BS, 0));
    const pd = T * 8;
    S.put(S.me, hip.x, hip.z, E, { sit: true, armR: [-1.35, 0, -0.05], armL: [-1.35, 0, 0.05], head: [-0.1, 0, 0] }, ph > 0.2 ? 'hugeGrin' : 'happy', hip.y);
    S.me.pose({ armR: [-1.3 + ph, 0, -0.05], armL: [-1.3 + ph, 0, 0.05], legL: [-1.0 + Math.sin(pd) * 0.5, 0, 0], legR: [-1.0 - Math.sin(pd) * 0.5, 0, 0], head: [-0.15, 0, 0] });
    S.me.root.rotation.order = 'ZYX'; S.me.root.rotation.set(0, E, ph * 0.6);
    orbit(C, T, u, [-39.4, 4.0, PATH_Z - 1.8], [0.14, 0.1], [23, 21.5], [1.2, 1.0], 46);
  }, { chip: 'ME DOING A WHEELIE', hud: hudMax });
  // 36. "Every time he looked up,": a walk through the park, head up, tags green
  add(ls('l15') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    const x = -54 + 1.7 * (T - ls('l15'));
    street(S, x, 34, 0.8);
    max(S, T, x, 34, E, caneWalk(T, 4.6, { head: [-0.5 + Math.sin(T * 3) * 0.1, Math.sin(T * 1.7) * 0.3, 0] }), 'happy'); S.cane.visible = true;
    S.flyKites(T);
    maxFx(S, T, { tag: 0.85 });
    orbit(C, T, u, [x + 0.3, 4.2, 34], [0.95, 0.9], [10.4, 9.8], [0.8, 0.6], 46);
  }, { chip: 'EVERY TIME HE LOOKED UP', hud: hudMax });
  // 37. "he got younger.": standing straighter, he tosses the cane
  const tToss = w('l15', 7) + 0.05;
  add(w('l15', 5) - 0.05, 'town', DAY, (T, t, u, S, C) => {
    const x = -52 + 1.7 * (T - ls('l15'));
    street(S, x, 34, 0.8);
    const tossed = T > tToss;
    max(S, T, x, 34, E, tossed ? UPV({ walk: T * 6, walkAmp: 0.4 }) : caneWalk(T, 5.2, { armR: [lerp(-0.4, -2.4, sm(clamp((T - tToss + 0.3) / 0.3))), 0, 0.1], head: [-0.3, 0, 0] }), tossed ? 'hugeGrin' : 'happy');
    S.cane.visible = !tossed;
    if (tossed) { const a = T - tToss, h = S.headTop(S.max, -0.5); S.flyCane.visible = true; S.flyCane.position.set(h[0] + 3 * a, h[1] + 1.2 + 6 * a - 9 * a * a, h[2] - 4 * a); S.flyCane.rotation.set(a * 9, 0, a * 12); }
    maxFx(S, T, { tag: 0.85 });
    orbit(C, T, u, [x + 0.3, 4.6, 34], [1.05, 1.0], [10.0, 9.4], [-1.0, -0.8], 48);
  }, { chip: 'HE GOT YOUNGER', hud: hudMax });

  // ===== SUNSET =====
  // 38. "By sunset, he was 15 again.": the hilltop, the sun going down; the counter lands on 15
  const t15 = w('l16', 4);
  const hillY = (x, z) => { const dx = (x - HILL[0]) / 22, dz = (z - HILL[1]) / 16, r = dx * dx + dz * dz; return r >= 1 ? 0 : -0.6 + 4.2 * Math.sqrt(1 - r); };
  const sunset = (S, x, z, k = 1) => { S.reset(); S.setMood(k); S.light(x, z, 0.8); S.sunDisk.visible = true; S.sunDisk.position.set(x - 520, 70, z + 40); S.sunDisk.scale.set(190, 190, 1); };
  add(ls('l16') - 0.06, 'town', SUN, (T, t, u, S, C) => {
    sunset(S, HILL[0], HILL[1]);
    max(S, T, HILL[0], HILL[1], E, T > t15 ? UPV() : { head: [-0.1, 0, 0] }, T > t15 ? 'hugeGrin' : 'happy', hillY(HILL[0], HILL[1]) - 0.1);
    maxFx(S, T, { tag: 1.0 });
    if (T > t15) { const k = (T - t15) / 0.8; if (k < 1) S.burst(S.headAt(S.max), 9 * (0.5 + k), (1 - k) * 0.95, k); }
    orbit(C, T, u, [HILL[0], 6.4, HILL[1]], [1.42, 1.5], [21, 15], [-0.6, -1.0], 46);
  }, { chip: 'BY SUNSET...', hud: hudMax });
  // 39. "Whoa. The sky is so... orange.": Max and me sitting on the hill, faces in the sunset light
  add(ls('m5') - 0.06, 'town', SUN, (T, t, u, S, C) => {
    sunset(S, HILL[0], HILL[1]);
    const gy = hillY(HILL[0], HILL[1]);
    max(S, T, HILL[0], HILL[1] - 1.3, W, SIT({ armR: [-0.2, 0, -0.5], armL: [-0.2, 0, 0.5], head: [-0.3, 0, 0], lean: -0.2 }), talk(T, 'm5', 'gasp', 'starry'), seatY(gy, 0.97));
    S.put(S.me, HILL[0] + 0.2, HILL[1] + 1.4, W, SIT({ armR: [-0.2, 0, -0.5], armL: [-0.2, 0, 0.5], head: [-0.25, 0.2, 0], lean: -0.2 }), 'proud', seatY(gy, 0.86));
    orbit(C, T, u, [HILL[0], 5.4, HILL[1] + 0.05], [-1.64, -1.56], [12.6, 11.4], [0.6, 0.5], 46, 0.01);
  }, { chip: 'THE SKY IS SO... ORANGE', hud: hudMax });
  // 40. "He didn't even miss his phone.": in the freezer: his phone in a block of ice, buzzing, 99+
  add(ls('l17') - 0.06, 'home', COLD, (T, t, u, S, C) => {
    S.reset(); S.setTime(2);
    S.fridge.open(1); S.fridge.ice.visible = true;
    const bz = Math.sin(T * 2.6) > 0.2; S.fridge.ice.userData.phone.rotation.z = bz ? Math.sin(T * 70) * 0.04 : 0;
    S.puff([FRIDGE[0] + 0.3, 6.6, FRIDGE[1] + 1.6], T, ls('l17'), { cnt: 6, dur: 1.4, size: 1.2, spread: 1.0, rise: -0.3, color: 0xeaf6ff, op: 0.5 });
    cam(C, T, u, [FRIDGE[0] - 0.9, 7.1, FRIDGE[1] + 6.8], [FRIDGE[0] - 0.6, 7.0, FRIDGE[1] + 5.6], [FRIDGE[0] + 0.3, 6.6, FRIDGE[1] + 0.6], null, 40, 0.008);
  }, { chip: 'HE DIDN\'T EVEN MISS IT' });

  // ===== DAD =====
  const DD = [FDOOR[0], 9.2];
  const dad = (S, T, x, z, pose = {}, f = 'nervousGrin') => {
    S.dad.setAge(97, { beard: 3.1 });
    const p = { lean: 0.42, head: [-0.25, 0, 0], armR: [-1.2, 0, 0.2], ...pose };
    S.put(S.dad, x, z, N, p, f); S.dad.hang.rotation.x = -(p.lean + p.head[0]) * 0.95; S.dadPhone.visible = true; S.case.visible = true;
  };
  // 41. "Then Dad came home from work.": the front door opens: a hunched shape in the doorway
  const tDoor = w('l18', 2) - 0.1;
  add(ls('l18') - 0.08, 'home', EVE, (T, t, u, S, C) => {
    S.reset(); S.setTime(2); S.porchLight.intensity = 25;
    S.door.rotation.y = 2.2 * sm(clamp((T - tDoor) / 0.7));
    dad(S, T, DD[0], lerp(13.6, 11.2, sm(clamp((T - tDoor - 0.4) / 0.9))), { walk: T * 3, walkAmp: 0.15 }, 'neutral');
    cam(C, T, u, [FDOOR[0] + 3.2, 4.4, 3.4], [FDOOR[0] + 3.0, 4.3, 4.2], [FDOOR[0] - 0.4, 4.2, 11], null, 56, 0.01);
  }, { chip: 'DAD CAME HOME', hud: hudDad });
  // 42. "Dad... how many emails?": the three of us stare
  add(ls('me1') - 0.12, 'home', EVE, (T, t, u, S, C) => {
    S.reset(); S.setTime(2);
    S.put(S.me, -3.0, 6.2, 0.0, { armR: [-0.3, 0, 0.3] }, talk(T, 'me1', 'gasp', 'stare'));
    max(S, T, -5.0, 4.2, 0.3, {}, 'shock', 0, { age: 15 });
    S.put(S.mom, -1.0, 4.0, -0.3, { armR: [-2.4, 0, -0.6], armL: [-2.4, 0, 0.6] }, 'hush');
    cam(C, T, u, [-3.0, 5.2, 10.3], [-3.0, 5.1, 10.0], [-3.0, 4.0, 3.8], null, 66, 0.01);
  }, { chip: 'HOW MANY EMAILS?' });
  // 43. "Just a few.": Dad in full: white hair, a beard to his knees, the briefcase, the inbox glowing
  add(ls('d1') - 0.1, 'home', EVE, (T, t, u, S, C) => {
    S.reset(); S.setTime(2); S.porchLight.intensity = 25; S.door.rotation.y = 2.2;
    dad(S, T, DD[0], DD[1], { armR: [-1.2, 0, 0.2] }, talk(T, 'd1', 'nervousGrin', 'smile'));
    cam(C, T, u, [FDOOR[0] + 4.4, 4.6, 1.2], [FDOOR[0] + 4.2, 4.5, 1.9], [FDOOR[0] - 0.1, 3.4, DD[1]], null, 56, 0.01);
  }, { chip: 'JUST A FEW.', hud: hudDad });
  // 44. "We put Dad's phone in the freezer.": I toss it in; slam
  const tToss2 = w('l19', 2), tLand = w('l19', 4), tSlam = le('l19') - 0.1;
  add(ls('l19') - 0.1, 'home', COLD, (T, t, u, S, C) => {
    S.reset(); S.setTime(2);
    S.fridge.open(1 - sm(clamp((T - tSlam) / 0.2)));
    S.put(S.me, 9.6, -3.2, face(9.6, -3.2, 11.2, -8.6), T < tToss2 ? { armR: [-0.9, 0, 0.1] } : { armR: [-2.3, 0, 0.1] }, T > tSlam ? 'proud' : 'determined');
    dad(S, T, 6.0, -1.4, { armR: [-0.5, 0, 0.75], armL: [-0.5, 0, -0.75] }, 'sob'); S.dadPhone.visible = false; S.case.visible = false;
    S.dad.root.rotation.y = face(6.0, -1.4, 11.2, -8.6);
    if (T > tToss2 - 0.1 && T < tLand + 0.1) { const k = clamp((T - tToss2 + 0.1) / (tLand - tToss2 + 0.1)); const h = [10.0, 5.4, -4.2], e = [FRIDGE[0] - 0.3, 5.5, FRIDGE[1] + 0.2]; S.dropPhone.visible = true; S.dropPhone.position.set(lerp(h[0], e[0], k), lerp(h[1], e[1], k) + Math.sin(k * Math.PI) * 1.4, lerp(h[2], e[2], k)); S.dropPhone.rotation.set(-0.3 + 0.3 * Math.sin(k * 7), Math.PI, k * 1.6); }
    S.puff([FRIDGE[0], 6.4, FRIDGE[1] + 2.0], T, tSlam + 0.1, { cnt: 9, dur: 0.8, size: 1.6, spread: 1.6, rise: 0.2, color: 0xeaf6ff, op: 0.8 });
    for (const m of S.fridge.shelf) m.visible = false;
    cam(C, T, u, [FRIDGE[0] - 0.3, 7.15, FRIDGE[1] - 1.2], [FRIDGE[0] - 0.3, 7.1, FRIDGE[1] - 1.0], [8.0, 5.4, -1.6], null, 60, 0.006);
  }, { chip: 'INTO THE FREEZER', hud: hudDad });
  // 45. the end: dinner, no phones; everyone laughing, Dad's long white beard, Grandma Rose over too
  add(le('l19') + 0.2, 'home', EVE, (T, t, u, S, C) => {
    S.reset(); S.setTime(2); S.dinner.visible = true;
    S.dad.setAge(97, { beard: 2.0 });
    S.put(S.dad, TABLE[0] + 2.2, TABLE[1] - 3.6, 0, SIT({ ...LAUGH(T, 0.8), sit: true }), 'laugh', seatY(2.475, 1.04)); S.dad.hang.rotation.x = -0.15;
    max(S, T, TABLE[0] - 2.2, TABLE[1] - 3.6, 0, SIT({ ...LAUGH(T + 0.3, 0.8), sit: true }), 'laugh', seatY(2.475, 0.97), { age: 15 });
    S.put(S.rose, TABLE[0], TABLE[1] - 7.6, 0, LAUGH(T + 0.2, 0.7), 'laugh');
    S.put(S.mom, TABLE[0] + 4.8, TABLE[1] - 6.6, -0.2, LAUGH(T + 0.6, 0.6), 'laugh');
    S.put(S.me, TABLE[0] - 4.8, TABLE[1] - 6.6, 0.2, LAUGH(T + 0.9, 0.6), 'hugeGrin');
    cam(C, T, u, [TABLE[0] + 0.3, 10.6, 10.2], [TABLE[0] + 0.3, 11.2, 10.2], [TABLE[0], 5.4, -4.8], [TABLE[0], 5.6, -5.0], 54, 0.01, sm);
  }, { chip: 'THE END' });

  return { shots };
}
