// Shot list for "In This Town - Sleepy Leo" (Part 27). Bright Roblox style, cuts every 1–3 s, label chips and a
// location pin (📍) in the "EVERY X = Y" rule format. A yawn: arms stretch up, mouth wide, and a soft lavender ring
// rolls out; everyone it passes droops where they stand (Zzz). The yawner stays awake.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeTown, makeHome, makeNight, waveR, NWALK, SWALK, BUSG, WED, COFFEE, FIELD, KIT, TABLE, TOP, NURS, CRIB, CRIB_TOP, NDOOR, ROCK,
  CLASS, DESKS, LEO_DESK, DENT, CAFE, LTABLES, RADIO, RDESK, HOUSE, TOWER } from './sets.js';

export const makers = { town: () => makeTown(), home: () => makeHome(), night: () => makeNight() };
export const captionStyle = { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.35,
  emoji: { yawn: '🥱', yawned: '🥱', yawns: '🥱', yawning: '🥱', asleep: '😴', slept: '😴', snoring: '😴', bus: '🚌', driver: '🚌', wedding: '💒', bride: '👰',
    coffee: '☕', leo: '👦', sleepiest: '😴', math: '➕', class: '🏫', teacher: '👩‍🏫', soccer: '⚽', ref: '🟨', dentist: '🦷', mind: '😁',
    nobody: '😶', home: '🏠', problem: '😩', rosie: '👶', cried: '😭', crying: '😢', minutes: '⏰', month: '📅', tiptoed: '🤫', watch: '👀',
    biggest: '🥱', dad: '👨', dog: '🐶', street: '🏘️', town: '🌃', job: '🎙️', eight: '🕗', radio: '📻', goodnight: '🌙', now: '😏' } };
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
  const add = (start, set, fx, run, extra = {}) => shots.push({ start, set, fx, run, ...extra });
  const DAY = { exposure: 1.02, bloom: [0.4, 0.5, 0.85], vignette: 0.2, sat: 1.18 };
  const HOME = { exposure: 1.0, bloom: [0.4, 0.5, 0.85], vignette: 0.28, sat: 1.15 };
  const NIGHT = { exposure: 1.0, bloom: [0.5, 0.5, 0.82], vignette: 0.38, sat: 1.12 };
  const OUT = { exposure: 1.1, bloom: [0.85, 0.6, 0.7], vignette: 0.34, sat: 1.15 };
  const STUDIO = { exposure: 1.0, bloom: [0.6, 0.5, 0.78], vignette: 0.3, sat: 1.15 };

  // ---------- helpers ----------
  const E = Math.PI / 2, W = -Math.PI / 2, N = Math.PI;    // facing east (+x) / west (-x) / north (-z)
  const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const walkP = (T, rate = 8, amp = 0.55, x = {}) => ({ walk: T * rate, walkAmp: amp, ...x });
  const SIT = (x = {}) => ({ sit: true, armL: [-0.55, 0, 0.12], armR: [-0.55, 0, -0.12], ...x });
  const HOLD = (x = {}) => ({ armR: [-1.05, 0, 0.45], armL: [-1.05, 0, -0.45], ...x });
  const seatY = (top, s) => top - 1.36 * s;
  const talk = (T, id, open = 'happy', closed = 'smile') => {
    const L = line(id); if (T < L.s || T > L.e) return closed;
    for (let i = 0; i < L.words.length; i++) { const s = L.words[i].s, e = we(id, i); if (T >= s && T < e) return (T - s) / Math.max(0.08, e - s) < 0.6 ? open : closed; }
    return closed;
  };
  const jit = (T, a = 0.05) => Math.sin(T * 27) * a + Math.sin(T * 41) * a * 0.5;
  const pin = (text, t0 = null) => (T) => ({ icon: '📍', text, pop: t0 != null && T >= t0 && T - t0 < 1 ? T - t0 : null });
  // tip a character forward (toward where they face) or sideways, about their feet
  const tip = (c, fwd = 0, side = 0) => { c.root.rotation.order = 'YXZ'; c.root.rotation.x = fwd; c.root.rotation.z = side; };
  // ----- yawning -----
  // the yawn from t0 to t1: arms stretch up, head back, mouth wide
  const yawnK = (T, t0, t1) => (T < t0 || T > t1 ? 0 : Math.min(smooth(t0, t0 + 0.35, T), 1 - smooth(t1 - 0.4, t1, T)));
  const YAWN = (k, x = {}) => ({ armR: [-2.85 * k, 0, 0.32 * k - 0.06 * (1 - k)], armL: [-2.85 * k, 0, -0.32 * k + 0.06 * (1 - k)], head: [-0.42 * k, 0, 0], lean: -0.1 * k, ...x });
  const yFace = (T, t0, t1, before = 'tired', after = 'sleepy') => (T < t0 + 0.08 ? before : T < t1 - 0.2 ? 'yawn' : after);
  // the ring a yawn sends out (from p, starting at t0); when it reaches someone d away
  const ring = (S, p, T, t0, { r = 30, dur = 1.4, op = 0.7, floor = 0.12, tall = 1 } = {}) => {
    S.wave(p, T, t0, { r, dur, op, floor, tall });
    S.stars([p[0], p[1] + 0.4, p[2]], T, t0, { cnt: 7, spread: 2.6, size: 0.6, dur: 0.9, seed: 5 });
  };
  const hitT = (d, t0, r = 30, dur = 1.4) => (d >= r ? Infinity : t0 + (1 - Math.pow(1 - d / r, 1 / 2.2)) * dur);
  const hitC = (c, p0, t0, r, dur) => { const q = c.root.position; return hitT(Math.hypot(q.x - p0[0], q.z - p0[2]), t0, r, dur); };
  const sleepK = (T, th, d = 0.45) => (T < th ? 0 : easeOut(clamp((T - th) / d)));
  // asleep on your feet: head down, arms loose, a slow breathing sway
  const SNOOZE = (T, k, ph = 0, x = {}) => ({ head: [0.55 * k, 0, 0.16 * k * Math.sin(ph * 3 + 1)], lean: 0.1 * k, armR: [0.06 * k, 0, -0.05], armL: [0.06 * k, 0, 0.05],
    bob: (-0.06 + Math.sin(T * 1.7 + ph) * 0.03) * k, tilt: Math.sin(T * 1.3 + ph) * 0.03 * k, ...x });
  const SNOOZE_SIT = (T, k, ph = 0, x = {}) => SIT({ head: [0.6 * k, 0, 0.2 * k * Math.sin(ph * 3 + 1)], lean: 0.14 * k + Math.sin(T * 1.7 + ph) * 0.02 * k,
    armR: [-0.55 + 0.35 * k, 0, -0.12], armL: [-0.55 + 0.35 * k, 0, 0.12], ...x });
  const sFace = (T, th, awake = 'neutral') => (T < th ? awake : T < th + 0.22 ? 'sleepy' : 'sleep');
  const zz = (S, c, T, th, { cnt = 3, size = 0.8, up = 1.0, seed = 0 } = {}) => { if (T < th + 0.3) return; const h = S.headTop(c, up); S.zzz(h, T, th + 0.3, { cnt, size, seed }); };
  // a crowd that falls asleep as the ring (from c0 at t0) passes: walkers stop where they are
  const crowdNap = (S, cw, T, { n = 999, walk = null, c0 = null, t0 = 1e9, r = 30, dur = 1.4, sleepI = 3, idle = 'idle', zs = 0.5, zsize = 0.8, keep = null } = {}) => {
    const asleep = new Map();
    for (const p of cw.people) {
      if (p.i >= n || (keep && !keep(p)) || !c0) continue;
      const q = walk ? walk(p, Math.min(T, t0)) : [p.x, p.z, p.ry];
      const th = hitT(Math.hypot(q[0] - c0[0], q[1] - c0[1]), t0, r, dur);
      if (T >= th) { if (walk) { const f = walk(p, th); p.x = f[0]; p.z = f[1]; p.ry = f[2]; } asleep.set(p.i, th); }
    }
    cw.update(T, { mode: (p) => (asleep.has(p.i) ? 'sleep' : walk ? 'walk' : idle), walk, look: null, keep: (p) => p.i < n && (!keep || keep(p)), faceMix: (p) => (asleep.has(p.i) ? sleepI : null) });
    for (const [i, th] of asleep) { const p = cw.people[i]; if ((i * 7) % 10 < zs * 10 && T > th + 0.3) S.zzz([p.x + 0.4, p.y + 5.6 * p.s, p.z], T, th + 0.3, { cnt: 2, size: zsize, seed: i }); }
    return asleep;
  };
  const camSide = (C, p, r, up = 0) => { C.updateMatrixWorld(); const e = C.matrixWorld.elements; return [p[0] + e[0] * r, p[1] + e[1] * r + up, p[2] + e[2] * r]; };

  // ===================== THE RULE =====================
  // a man with a coffee on Main Street; walkers all around him
  const BX = 30, BZ = NWALK - 0.2;
  const tY = w('l01', 6) - 0.14, tY1 = tY + 1.0, tR = tY + 0.3;
  const walkFn = (x0, spread = 80, speed = 2.4) => (p, T) => {
    const lane = p.i % 4, dir = lane % 2 ? -1 : 1, lanes = [NWALK - 1.9, NWALK + 2.0, SWALK - 1.2, SWALK + 0.2];
    const x = x0 - spread / 2 + ((p.i * 37) % spread) + dir * speed * T + Math.sin(p.ph * 9) * 1.2;
    return [x, lanes[lane] + Math.sin(p.ph * 5) * 0.3, dir > 0 ? E : W];
  };
  const W1 = walkFn(BX - 3, 44, 2.0);
  const ruleTown = (S, T) => {
    crowdNap(S, S.fol, T, { n: 30, walk: W1, c0: [BX, BZ], t0: tR, r: 42, dur: 1.7, sleepI: 3 });
    // the man: a sip, then the yawn; he's the only one still awake
    const k = yawnK(T, tY, tY1), sip = T < tY ? Math.max(0, Math.sin((T + 0.3) * 2.2)) : 0;
    S.put(S.biz, BX, BZ, 0.15, k > 0 ? YAWN(k) : T > tY1 ? { armR: [-1.0, 0, 0.25], head: [0, Math.sin(T * 2.6) * 0.5, 0] } : { armR: [-1.0 - 1.0 * sip, 0, 0.25 + 0.3 * sip], head: [-0.2 * sip, 0, 0] },
      T < tY ? (sip > 0.5 ? 'sleepy' : 'tired') : T < tY1 - 0.2 ? 'yawn' : T < tY1 + 0.5 ? 'sleepy' : 'nervousGrin');
    S.bizCup.visible = true;
    ring(S, [BX, 4.6, BZ], T, tR, { r: 42, dur: 1.7, op: 0.75 });
    // a granny with her coffee and a jogger: both drop off
    const thG = hitT(6, tR, 42, 1.7), kG = sleepK(T, thG);
    S.put(S.granny, BX - 6, BZ - 0.6, 0.5, kG > 0 ? SNOOZE(T, kG, 1, { armR: [-0.6, 0, 0.2] }) : { armR: [-1.0, 0, 0.2] }, sFace(T, thG, 'smile')); S.grannyCup.visible = true;
    const jx = (t) => BX - 18 + 5.5 * t, jz = SWALK - 2.6, thJ = hitT(Math.hypot(jx(tR + 0.3) - BX, jz - BZ), tR, 42, 1.7), kJ = sleepK(T, thJ);
    S.put(S.jog, jx(Math.min(T, thJ)), jz, E, kJ > 0 ? SNOOZE(T, kJ, 2, { armR: [-0.9 * (1 - kJ), 0, 0], armL: [0.6 * (1 - kJ), 0, 0] }) : walkP(T, 11, 0.8, { lean: 0.1 }), sFace(T, thJ, 'happy'));
    if (T > thG) zz(S, S.granny, T, thG); if (T > thJ) zz(S, S.jog, T, thJ, { seed: 2 });
  };
  // 1. "In this town, every time you yawn,": high over Main Street, coming down on the man with the coffee
  add(0, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(BX, BZ, 1.4);
    ruleTown(S, T);
    cam(C, T, u, [BX + 7, 24, BZ + 36], [BX + 2.5, 6.8, BZ + 15], [BX, 1, BZ], [BX, 4.8, BZ], 44, 0.02, (k) => clamp(k) * (2 - clamp(k)));
  }, { chip: 'EVERY YAWN = EVERYONE SLEEPS' });
  // 2. "everyone around you falls asleep.": the ring rolls down the street; everybody droops where they stand
  add(tY + 0.6, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(BX, BZ, 1.4);
    ruleTown(S, T);
    orbit(C, T, u, [BX - 2, 3.6, BZ + 4], [0.62, 0.42], [30, 26], [8, 6.5], 46);
  }, { chip: 'EVERY YAWN = EVERYONE SLEEPS' });

  // ===================== THE BUS =====================
  const BZ0 = 3.4, busX = (T) => -112 + 7.5 * (T - 3.6);
  const winX = (i) => -11.3 + i * 2.55;
  const RSEAT = [[0, 2.0], [2, 2.0], [1, -2.0], [3, -2.0], [4, 2.0], [5, -2.0]];   // rider i: window index, side; rider 1 (the small kid) yawns
  const tB = w('l02', 1) - 0.1, tB1 = tB + 0.85, tBR = tB + 0.3;
  const kidSeat = () => RSEAT[1];
  const bus = (S, T, { drive = true } = {}) => {
    const bx = busX(T);
    S.bus.drive(bx); S.bus.g.position.z = BZ0; S.bus.setFog(0);
    if (!S.bus.ws) S.bus.ws = S.bus.g.children.find((m) => m.isMesh && m.geometry.type === 'PlaneGeometry' && Math.abs(m.position.x - 10.05) < 0.01);
    S.bus.ws.material.opacity = 0.55;
    // the riders: the kid by the window yawns; the ring fills the bus and everyone nods off
    const ks = kidSeat(), kidP = [winX(ks[0]) + 0.15, 0, ks[1]];
    S.riders.forEach((c, i) => {
      const [wi, z] = RSEAT[i], x = winX(wi) + 0.15;
      if (i === 1) {
        // kneeling up on the seat, looking out of the window
        const k = yawnK(T, tB, tB1);
        S.put(c, x, z + 0.3, 0.35, k > 0 ? YAWN(k, { armR: [-2.5 * k - 0.3, 0, 0.8 * k], armL: [-2.5 * k - 0.3, 0, -0.8 * k] }) : { armR: [-0.3, 0, 0.1], armL: [-0.3, 0, -0.1], head: [0, T > tB1 ? Math.sin(T * 2.5) * 0.6 : 0, 0] }, T < tB ? 'tired' : T < tB1 - 0.2 ? 'yawn' : 'nervousGrin', 3.5);
        return;
      }
      const th = hitT(Math.hypot(x - kidP[0], z - kidP[2]), tBR, 16, 0.8), k = sleepK(T, th);
      S.put(c, x, z, E, SNOOZE_SIT(T, k, i), sFace(T, th, ['smile', 'neutral', 'neutral', 'smile', 'happy', 'neutral'][i]), seatY(4.2, c.o.scale));
    });
    const thD = hitT(Math.hypot(8.45 - kidP[0], -2 - kidP[2]), tBR, 16, 0.8), kD = sleepK(T, thD);
    S.put(S.driver, 8.45, -2.0, E, SIT({ armR: [-1.25, 0, 0.14], armL: [-1.25, 0, -0.14], head: [0.5 * kD, 0, 0.15 * kD], lean: 0.32 * kD }), sFace(T, thD, 'smile'), seatY(4.2, 1.0));
    return bx;
  };
  // 3. "One yawn on the bus...": the yellow bus rolls down Main Street; in a window, a kid stretches and yawns
  add(ls('l02') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(busX(T), BZ0, 1.0);
    const bx = bus(S, T);
    const kx = bx + winX(kidSeat()[0]);
    S.bus.g.updateMatrixWorld(true);
    ring(S, [kx, 6.6, BZ0 + 2], T, tBR, { r: 14, dur: 0.9, op: 0.6, floor: 2.45 });
    cam(C, T, u, [kx + 6, 7.0, BZ0 + 17], [kx + 3, 7.4, BZ0 + 14.5], [kx + 0.2, 6.6, BZ0 + 2], [kx + 0.2, 7.0, BZ0 + 2], 42, 0.015);
  }, { chip: 'ONE YAWN ON THE BUS...', hud: pin('THE BUS', ls('l02')) });
  // 4. "and the whole bus was snoring.": inside, from the front: every head down, Zzz
  add(w('l02', 7) - 0.05, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(busX(T), BZ0, 1.0);
    const bx = bus(S, T);
    for (let i = 0; i < 6; i++) if (i !== 1) { const c = S.riders[i]; zz(S, c, T, tBR + 0.3, { cnt: 2, size: 0.6, seed: i, up: 0.8 }); }
    cam(C, T, u, [bx + 9.0, 7.2, BZ0 + 1.3], [bx + 8.6, 7.0, BZ0 + 1.2], [bx - 7, 5.4, BZ0 - 0.4], null, 50, 0.01);
  }, { chip: 'THE WHOLE BUS WAS SNORING' });
  // 5. "Even the driver.": head on the wheel. HONK.
  const tHonk = w('l02', 13) + 0.1;
  add(w('l02', 11) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(busX(T), BZ0, 1.0);
    const bx = bus(S, T);
    const hk = T > tHonk ? 1 : smooth(w('l02', 11), tHonk, T);
    S.put(S.driver, 8.45, -2.0, E, SIT({ armR: [-1.25, 0, 0.14], armL: [-1.25, 0, -0.14], head: [0.3 + 0.1 * hk, 0, 0.12], lean: 0.28 + 0.12 * hk }), 'sleep', seatY(4.2, 1.0));
    zz(S, S.driver, T, tHonk - 0.2, { cnt: 3, size: 0.7, up: 0.9 });
    S.bus.ws.material.opacity = 0.06;
    S.word('HONK!', [bx + 12.6, 9.6, BZ0 - 0.5], T, tHonk, { size: 1.2, dur: 0.9, rise: 0.4 });
    cam(C, T, u, [bx + 16.5, 5.6, BZ0 - 1.4], [bx + 15.2, 5.6, BZ0 - 1.7], [bx + 8.6, 6.6, BZ0 - 2.0], null, 40, 0.01);
  }, { chip: 'EVEN THE DRIVER' });

  // ===================== THE WEDDING =====================
  const [WX, WZ] = WED;
  const tW = w('l03', 1) - 0.12, tW1 = tW + 0.95, tWR = tW + 0.3;
  const GUESTS = [['uncle', -5.6, -8.8], ['g0', -2.8, -8.8], ['granny', 2.8, -8.8], ['g1', 5.6, -8.8], ['g2', -5.6, -12.2], ['g3', -2.8, -12.2], ['biz', 2.8, -12.2], ['jog', 5.6, -12.2]];
  const UNC = [WX - 5.6, WZ - 8.8];
  const guests = (S, T) => {
    for (const [k, gx, gz] of GUESTS) {
      const c = S[k], x = WX + gx, z = WZ + gz;
      if (k === 'uncle') { const yk = yawnK(T, tW, tW1); S.put(c, x, z, 0, SIT(yk > 0 ? YAWN(yk, { sit: true }) : {}), yFace(T, tW, tW1, 'tired', 'nervousGrin'), seatY(2.475, c.o.scale)); continue; }
      const th = hitT(Math.hypot(x - UNC[0], z - UNC[1]), tWR, 30, 1.4), kk = sleepK(T, th);
      S.put(c, x, z, 0, SNOOZE_SIT(T, kk, gx), sFace(T, th, 'happy'), seatY(2.475, c.o.scale));
      if (T > th) zz(S, c, T, th, { cnt: 2, size: 0.7, seed: gx });
    }
  };
  const BRX = WX - 1.6, GRX = WX + 1.6, CZ = WZ + 0.2;
  const tI = w('l03', 14), tFall = w('l03', 15) + 0.22;
  const couple = (S, T) => {
    const thG = hitT(Math.hypot(GRX - UNC[0], CZ - UNC[1]), tWR, 30, 1.4), kG = sleepK(T, thG);
    S.put(S.groom, GRX, CZ, W - 0.45, SNOOZE(T, kG, 1), sFace(T, thG, 'happy'));
    S.put(S.priest, WX, WZ + 2.2, N + 0.0, SNOOZE(T, sleepK(T, thG + 0.05), 3, { armR: [-0.9, 0, 0.3], armL: [-0.9, 0, -0.3] }), sFace(T, thG + 0.05, 'smile'));
    // the bride fights it: nods, catches herself, "I d—" ... and tips onto the groom
    const tN = Math.max(thG + 0.2, tI - 1.4);   // she starts nodding off a beat before "I d—"
    const nod = T < tFall ? Math.max(0, Math.sin((T - tN) * 4.2)) * smooth(tN + 0.1, tN + 0.7, T) : 0, kf = sleepK(T, tFall, 0.5);
    S.put(S.bride, BRX, CZ, E + 0.45, { armR: [-0.95, 0, 0.35], armL: [-0.95, 0, -0.35], head: [0.45 * nod + 0.5 * kf, 0, 0.1 * kf] }, T < tN + 0.3 ? 'happy' : T < tI - 0.05 ? (nod > 0.5 ? 'sleep' : 'sleepy') : T < tFall ? 'sleepyYawn' : 'sleep');
    tip(S.bride, 0.24 * kf, 0); S.bouquet.visible = true; S.veil.visible = true;
    if (T > tFall) zz(S, S.bride, T, tFall, { cnt: 3, size: 0.7 });
    if (T > thG) zz(S, S.groom, T, thG, { cnt: 2, size: 0.7, seed: 4 });
  };
  // 6. "One yawn at a wedding...": the guests in their white chairs; an uncle stretches, YAAAWN; they nod off one by one
  add(ls('l03') - 0.25, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(WX, WZ - 8, 1.0);
    guests(S, T); couple(S, T);
    ring(S, [UNC[0], 4.2, UNC[1]], T, tWR, { r: 30, dur: 1.4, op: 0.7 });
    cam(C, T, u, [WX - 17.5, 6.8, WZ + 0.4], [WX - 16.2, 6.4, WZ - 0.6], [WX - 2.6, 4.0, WZ - 10.4], [WX - 3.0, 4.0, WZ - 10.6], 44, 0.012);
  }, { chip: 'ONE YAWN AT A WEDDING...', hud: pin('A WEDDING', ls('l03')) });
  // 7. "and the bride fell asleep in the middle of I do.": at the arch; the priest and the groom already snoring; "I d—" ... thump
  add(w('l03', 6) - 0.05, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(WX, WZ, 0.8);
    guests(S, T); couple(S, T);
    S.word('I D-', [BRX + 0.3, 7.4, CZ - 0.6], T, tI, { size: 0.9, dur: 0.6, rise: 0.2 });
    cam(C, T, u, [WX - 0.6, 6.6, WZ - 19.0], [WX - 0.4, 6.2, WZ - 16.0], [WX - 0.1, 5.2, WZ + 0.6], null, 46, 0.012);
  }, { chip: 'IN THE MIDDLE OF "I DO"' });

  // ===================== COFFEE =====================
  const [CX, CZc] = COFFEE;
  const coffeeLine = (S, T) => {
    S.fol.people.forEach((p, i) => { if (i < 12) { p.x = CX + 10 + i * 2.6 + Math.sin(i * 3) * 0.3; p.z = NWALK + 0.6 + Math.sin(i * 1.7) * 0.4; p.ry = W; } });
    S.fol.update(T, { mode: (p) => (p.i % 3 === 0 ? 'coffee' : 'idle'), look: null, keep: (p) => p.i < 12, face: null, faceMix: (p) => (p.i % 3 === 1 ? 3 : null) });
    S.put(S.barista, CX + 0.4, CZc + 1.6, 0.4, { armR: [-1.4, 0, 0.2] }, 'happy');
  };
  // 8. "That's why everybody here drinks a lot of coffee.": the COFFEE shop, open 24/7, a line down the street
  add(ls('l04') - 0.2, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(CX + 10, CZc, 1.2);
    coffeeLine(S, T);
    const sip = Math.max(0, Math.sin(T * 2.0));
    S.put(S.biz, CX + 4.6, CZc + 5.2, 0.5, { armR: [-1.0 - 1.0 * sip, 0, 0.25 + 0.3 * sip], head: [-0.2 * sip, 0, 0] }, sip > 0.5 ? 'happy' : 'smile'); S.bizCup.visible = true;
    S.put(S.granny, CX + 7.2, CZc + 6.4, -0.3, { armR: [-1.0 - 0.9 * Math.max(0, Math.sin(T * 2 + 2)), 0, 0.2] }, 'smile'); S.grannyCup.visible = true;
    cam(C, T, u, [CX + 15, 7.6, 14], [CX + 12, 7.0, 10], [CX + 4, 7.5, CZc - 2], [CX + 4.5, 6.8, CZc], 46, 0.015);
  }, { chip: 'A LOT OF COFFEE ☕' });
  // 9. "coffee.": the jogger: three cups, chugging, wide awake (very)
  add(w('l04', 8) - 0.12, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(CX + 10, CZc, 0.8);
    coffeeLine(S, T);
    const jx = CX + 12, jz = NWALK + 3.6, gulp = smooth(w('l04', 8), w('l04', 8) + 0.3, T);
    S.put(S.jog, jx + jit(T, 0.04), jz, 0.1, { armR: [-2.4 * gulp - 1.0 * (1 - gulp), 0, 0.45], armL: [-1.1, 0, -0.3], head: [-0.45 * gulp, jit(T, 0.08), 0] }, gulp > 0.5 ? 'starry' : 'grin');
    S.jogCups.forEach((c) => { c.visible = true; });
    cam(C, T, u, [jx + 1.4, 5.6, jz + 7.6], [jx + 1.0, 5.4, jz + 6.6], [jx, 4.9, jz], null, 42, 0.02);
  }, { chip: 'A LOT OF COFFEE ☕' });

  // ===================== LEO =====================
  const [TX, TZ] = TABLE;
  const leoX = (T) => Math.min(TX - 2.4, -11 + 4.2 * (T - (ls('l05') - 0.1)));
  // 10. "But my little brother Leo": the kitchen, morning: Leo shuffles in, pajamas, dragging his blanket, eyes half shut
  add(ls('l05') - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(KIT[0], KIT[1]);
    S.put(S.me, TX + 2.4, TZ - 3.8, 0, SIT({ armR: [-1.1, 0, 0.15], head: [0, -0.6, 0] }), 'smile', seatY(2.475, 0.86));
    const x = leoX(T);
    S.put(S.leoPJ, x, TZ - 7.2, E, walkP(T, 4.6, 0.3, { lean: 0.14, armL: [0.1, 0, 0.06], armR: [Math.sin(T * 4.6) * 0.2, 0, -0.06], head: [0.32 + Math.sin(T * 2.3) * 0.08, 0, Math.sin(T * 1.6) * 0.1] }), 'sleepy');
    S.blanket.visible = true;
    cam(C, T, 1, [x + 6.4, 5.4, TZ - 9.4], null, [x + 0.2, 3.4, TZ - 6.8], null, 46, 0.012);
  }, { chip: 'MY LITTLE BROTHER LEO' });
  // 11. "was the sleepiest kid in the whole world.": he sits... nods... face-first into the cereal
  const tPlop = w('l05', 8) + 0.05;
  add(w('l05', 6) - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(KIT[0], KIT[1]);
    S.put(S.me, TX + 2.4, TZ - 3.8, 0, SIT({ armR: [-1.1, 0, 0.15], head: [0, -0.4, 0] }), T > tPlop + 0.2 ? 'laugh' : 'smile', seatY(2.475, 0.86));
    const nod = Math.max(0, Math.sin((T - 17.4) * 3.4)) * 0.3, kp = easeIn(clamp((T - tPlop) / 0.22));
    S.put(S.leoPJ, TX - 2.4, TZ - 3.8, 0, SIT({ armR: [-0.9, 0, 0.2], armL: [-0.9, 0, -0.2], head: [nod * (1 - kp) + 0.75 * kp, 0, 0], lean: 0.62 * kp }), T < tPlop ? 'sleepy' : 'sleep', seatY(2.475, 0.72));
    S.puff([TX - 2.4, TOP + 0.6, TZ - 1.6], T, tPlop + 0.18, { cnt: 7, dur: 0.5, size: 0.7, spread: 0.9, color: 0xfff8ee });
    zz(S, S.leoPJ, T, tPlop + 0.2, { cnt: 3, size: 0.6, up: 0.4 });
    cam(C, T, u, [TX - 7.4, 6.6, TZ + 4.4], [TX - 6.6, 6.2, TZ + 3.6], [TX - 2.0, 4.0, TZ - 2.6], null, 44, 0.012);
  }, { chip: 'THE SLEEPIEST KID IN THE WORLD' });

  // ===================== MATH CLASS =====================
  const [CLX] = CLASS;
  const LD = DESKS[LEO_DESK], LEOC = [LD[0], LD[1] + 2.4];
  const tC = ls('y1') + 0.02, tC1 = w('y1', 1) + 0.2, tCR = tC + 0.3;
  const OTH = [0, 1, 2, 3, 5];
  const classKids = (S, T, ringOn = true) => {
    OTH.forEach((di, i) => {
      const [x, z] = DESKS[di], c = S.kids[i];
      const th = ringOn ? hitT(Math.hypot(x - LEOC[0], z + 2.4 - LEOC[1]), tCR, 30, 1.2) : Infinity, k = sleepK(T, th, 0.4);
      S.put(c, x, z + 2.4, N, SIT({ armR: [-1.3 - 0.25 * k, 0, 0.1 + 0.5 * k], armL: [-1.3 - 0.25 * k, 0, -0.1 - 0.5 * k], head: [0.75 * k, 0, 0.2 * k * (i % 2 ? 1 : -1)], lean: 0.45 * k }), sFace(T, th, ['neutral', 'smile', 'neutral', 'happy', 'neutral'][i]), seatY(S.chairY + 0.15, c.o.scale));
      if (T > th) zz(S, c, T, th, { cnt: 2, size: 0.55, seed: i, up: 0.6 });
    });
  };
  const teacher = (S, T, th = Infinity) => {
    const k = sleepK(T, th, 1.2);
    if (th === Infinity) S.put(S.teacher, CLX - 0.4, -12.2, N + 0.15, { armR: [-2.55, 0, 0.3], armL: [0.05, 0, 0.06] }, 'smile');
    else S.put(S.teacher, CLX + 0.6, -13.2, 0.3, { armR: [-0.5 - 0.6 * (1 - k), 0, 0.5], armL: [0.08, 0, -0.08], head: [0.32 * k, 0, 0.38 * k], lean: -0.08 * k, bob: -0.25 * k }, T < th + 0.3 ? 'sleepy' : 'sleep');
    S.chalk.visible = true; S.chalkAt(k);
  };
  // 12. "He yawned in math class.": the class; Leo at the back, chin on his hand
  add(ls('l06') - 0.12, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(CLX, 0);
    classKids(S, T, false); teacher(S, T);
    S.put(S.leo, LEOC[0], LEOC[1], N, SIT({ armR: [-1.9, 0, 0.6], armL: [-1.2, 0, -0.1], head: [0.25 + Math.sin(T * 2) * 0.06, 0, 0.18] }), 'tired', seatY(S.chairY + 0.15, 0.72));
    cam(C, T, u, [CLX + 4.2, 8.6, -10.5], [CLX + 3.6, 8.0, -9.0], [CLX + 0.2, 3.8, 6.0], [CLX, 4.0, 7.0], 46, 0.012);
  }, { chip: 'MATH CLASS', hud: pin('SCHOOL', ls('l06')) });
  // 13. "Haaaah... mmm.": the yawn
  add(ls('y1') - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(CLX, 0);
    classKids(S, T); teacher(S, T);
    const k = yawnK(T, tC, tC1);
    S.put(S.leo, LEOC[0], LEOC[1], N, SIT(YAWN(k, { sit: true })), yFace(T, tC, tC1, 'tired', 'sleepy'), seatY(S.chairY + 0.15, 0.72));
    S.leo.root.updateMatrixWorld(true);
    ring(S, S.mouth(S.leo), T, tCR, { r: 30, dur: 1.2, op: 0.65, floor: 0.08 });
    orbit(C, T, u, [LEOC[0], 4.6, LEOC[1]], [N - 0.5, N - 0.38], [7.2, 9.4], [0.6, 1.4], 44);
  }, { chip: 'HAAAAH...' });
  // 14. "The whole class fell asleep.": everyone's head on their desk; Leo looks around
  add(ls('l07') - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(CLX, 0);
    classKids(S, T); teacher(S, T);
    S.put(S.leo, LEOC[0], LEOC[1], N, SIT({ armR: [-0.9, 0, 0.2], armL: [-0.9, 0, -0.2], head: [0, Math.sin(T * 3) * 0.55, 0] }), 'nervousGrin', seatY(S.chairY + 0.15, 0.72));
    cam(C, T, u, [CLX + 6.5, 12.5, -11.5], [CLX + 5.8, 12.0, -10.5], [CLX - 0.5, 2.4, 3.6], null, 58, 0.01);
  }, { chip: 'THE WHOLE CLASS FELL ASLEEP' });
  // 15. "Even the teacher.": forehead on the chalkboard, the chalk sliding down
  const tTeach = w('l07', 5) - 0.1;
  add(w('l07', 5) - 0.12, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(CLX, -6);
    classKids(S, T); teacher(S, T, tTeach);
    zz(S, S.teacher, T, tTeach + 0.4, { cnt: 3, size: 0.8 });
    cam(C, T, u, [CLX + 3.4, 5.4, -5.4], [CLX + 3.0, 5.2, -6.4], [CLX + 0.2, 5.6, -13.4], null, 44, 0.01);
  }, { chip: 'EVEN THE TEACHER' });

  // ===================== SOCCER =====================
  const [FX, FZ] = FIELD;
  const LEOF = [FX - 0.2, 51.2], LEO_TOP = 1.1;
  const tS = w('l08', 1) - 0.06, tS1 = tS + 0.85, tSR = tS1 - 0.15;
  const PL = [[-2, 66, 0.4], [6, 80, 2.4], [14, 62, -0.6], [-10, 74, 1.4], [20, 70, -1.8], [28, 60, -2.6], [12, 84, 3.0], [2, 74, 1.2]];
  const REFP = [FX + 6, 76];
  const soccer = (S, T) => {
    S.fans.visible = true;
    const asleep = crowdNap(S, S.fans, T, { c0: [LEOF[0], LEOF[1]], t0: tSR - 0.25, r: 40, dur: 1.0, sleepI: 2, idle: 'cheer', keep: (p) => p.i !== 4, zs: 0.4, zsize: 0.7 });
    void asleep;
    const k = yawnK(T, tS, tS1);
    S.put(S.leo, LEOF[0], LEOF[1], 0, k > 0 ? YAWN(k) : T < tS ? { armR: [-2.6, 0, 0.4], armL: [-2.6, 0, -0.4] } : { head: [0, Math.sin(T * 3) * 0.5, 0] }, yFace(T, tS, tS1, 'tired', 'nervousGrin'), LEO_TOP);
    // the players: running... then face-down on the grass as the ring rolls over them
    PL.forEach(([px, pz, ry], i) => {
      const c = S.players[i], d = Math.hypot(FX + px - LEOF[0], pz - LEOF[1]), th = hitT(d, tSR, 80, 2.6);
      const run = Math.min(T, th), x = FX + px + Math.sin(ry) * 3.5 * (run - 27), z = pz + Math.cos(ry) * 3.5 * (run - 27);
      const kf = easeIn(clamp((T - th - 0.2) / 0.45));
      S.put(c, x, z, ry, T < th ? walkP(T, 10, 0.75, { lean: 0.12 }) : { armR: [-0.4 - 2.2 * kf, 0, -0.06], armL: [-0.4 - 2.2 * kf, 0, 0.06], legL: [0.2, 0, 0], legR: [-0.2, 0, 0] }, sFace(T, th, i % 2 ? 'determined' : 'happy'));
      tip(c, 1.45 * kf, 0);
      if (T > th + 0.6 && i % 2 === 0) S.zzz([x + Math.sin(ry) * 4.2, 1.6, z + Math.cos(ry) * 4.2], T, th + 0.6, { cnt: 2, size: 0.8, seed: i });
    });
    const thR = hitT(Math.hypot(REFP[0] - LEOF[0], REFP[1] - LEOF[1]), tSR, 80, 2.6), kR = sleepK(T, thR);
    S.put(S.ref, REFP[0], REFP[1], N + 0.3, kR > 0 ? SNOOZE(T, kR, 2, { armR: [-2.15, 0, 0.5], head: [0.35 * kR, 0, 0.1] }) : { armR: [-2.15, 0, 0.5] }, sFace(T, thR, 'serious'));
    S.whistle.visible = true;
    // the ball rolls on by itself, slowly
    const bt = Math.max(0, T - w('l08', 8));   // from "And the ref..."
    S.ball.position.set(FX + 2 + bt * 2.6, 0.75, 70 + bt * 1.1); S.ball.rotation.z = -bt * 3.4;
    return thR;
  };
  // 16. "He yawned at the soccer game.": the bleachers, everyone cheering; Leo stretches
  add(ls('l08') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(FX, 60, 1.2);
    soccer(S, T);
    S.leo.root.updateMatrixWorld(true);
    ring(S, S.mouth(S.leo), T, tSR, { r: 80, dur: 2.6, op: 0.6, floor: 0.12 });
    cam(C, T, u, [LEOF[0] + 3.0, 4.4, LEOF[1] + 15], [LEOF[0] + 2.2, 4.2, LEOF[1] + 12.5], [LEOF[0], 4.6, LEOF[1] - 2.0], null, 44, 0.015);
  }, { chip: 'THE SOCCER GAME', hud: pin('SOCCER FIELD', ls('l08')) });
  // 17. "Both teams.": the field: players go down like dominoes; the ball rolls on
  add(w('l08', 6) - 0.05, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(FX, 72, 1.4);
    soccer(S, T);
    S.leo.root.updateMatrixWorld(true);
    ring(S, S.mouth(S.leo), T, tSR, { r: 80, dur: 2.6, op: 0.6, floor: 0.12 });
    cam(C, T, u, [FX + 30, 15, 104], [FX + 26, 13, 100], [FX + 4, 1, 70], [FX + 5, 1, 71], 46, 0.012);
  }, { chip: 'BOTH TEAMS' });
  // 18. "And the ref.": asleep on his feet, whistle in his mouth: every snore... TWEET
  add(w('l08', 8) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(REFP[0], REFP[1], 0.6);
    const thR = soccer(S, T);
    zz(S, S.ref, T, Math.min(T - 0.3, thR), { cnt: 3, size: 0.75 });
    S.word('TWEET!', [REFP[0] - 0.6, 6.4, REFP[1] - 1.0], T, w('l08', 10) + 0.15, { size: 0.9, dur: 0.7, rise: 0.3 });
    cam(C, T, u, [REFP[0] - 3.4, 5.2, REFP[1] - 11.0], [REFP[0] - 2.8, 5.0, REFP[1] - 9.6], [REFP[0], 4.2, REFP[1]], null, 42, 0.012);
  }, { chip: 'AND THE REF' });

  // ===================== THE DENTIST =====================
  const [DX, DZ] = DENT;
  const tD = w('l09', 1) - 0.1, tD1 = tD + 0.75, tDR = tD + 0.3, tDs = tDR + 0.12;
  const leoChair = (S, T, k = 0, f = 'nervous') => S.put(S.leo, DX, DZ - 2.6, 0, SIT(YAWN(k, { sit: true, lean: -0.62 - 0.1 * k, armR: [-0.5 - 2.3 * k, 0, 0.3], armL: [-0.5 - 2.3 * k, 0, -0.3] })), f, seatY(2.62, 0.72));
  const dentistAt = (S, T, slump = 0) => {
    S.put(S.dentist, DX + 3.0, DZ - 4.4, W + 0.55, { armR: [-1.5 + 1.1 * slump, 0, 0.25], armL: [-0.9 + 0.8 * slump, 0, -0.2], head: [0.15 + 0.45 * slump, 0, 0.35 * slump], lean: 0.12 + 0.08 * slump }, slump > 0 ? 'sleep' : 'happy');
    tip(S.dentist, 0.08 * slump, -0.12 * slump); S.drill.visible = true;
  };
  // 19. "He yawned at the dentist.": the big blue chair; the drill buzzing; Leo yawns... the dentist goes down
  add(ls('l09') - 0.08, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(DX, DZ);
    const k = yawnK(T, tD, tD1);
    leoChair(S, T, k, T < tD ? 'nervous' : T < tD1 - 0.15 ? 'yawn' : 'smirk');
    dentistAt(S, T, sleepK(T, tDs, 0.4));
    if (T < tDs) S.word('BZZZZ', [DX + 1.6, 7.8, DZ - 1.6], T, ls('l09') - 0.08, { size: 0.8, dur: 0.6, rise: 0.1, tilt: 0.3 });
    S.leo.root.updateMatrixWorld(true);
    ring(S, S.mouth(S.leo), T, tDR, { r: 18, dur: 0.9, op: 0.6, floor: 0.08 });
    zz(S, S.dentist, T, tDs + 0.1, { cnt: 2, size: 0.7 });
    cam(C, T, u, [DX - 1.8, 7.0, DZ + 7.6], [DX - 1.4, 6.8, DZ + 6.6], [DX + 1.5, 4.6, DZ - 3.6], null, 48, 0.012);
  }, { chip: 'THE DENTIST 🦷', hud: pin('THE DENTIST', ls('l09')) });
  // 20. "That one, he didn't mind.": Leo slides out from under, grins, gives a thumbs-up, tiptoes off
  add(w('l09', 5) - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(DX, DZ);
    dentistAt(S, T, 1);
    zz(S, S.dentist, T, T - 1, { cnt: 3, size: 0.75 });
    const off = smooth(w('l09', 5), w('l09', 5) + 0.5, T);
    if (off < 0.99) { leoChair(S, T, 0, 'grin'); S.leo.root.position.x -= off * 3.0; }
    else { const wk = clamp((T - w('l09', 5) - 0.5) / 1.1); S.put(S.leo, DX - 3.0 + wk * 1.4, DZ - 2.0 + wk * 4.6, 0.25, wk < 1 ? walkP(T, 7, 0.4, { armR: [-1.6, 0, 0.5], lean: 0.08 }) : { armR: [-1.7, 0, 0.5], armL: [0.1, 0, 0.05] }, 'winkGrin'); }
    cam(C, T, u, [DX - 0.6, 5.8, DZ + 11.2], [DX - 0.8, 5.6, DZ + 10.2], [DX - 0.4, 4.0, DZ - 0.6], null, 46, 0.012);
  }, { chip: "HE DIDN'T MIND 😁" });

  // ===================== NOBODY NEAR LEO =====================
  const [T0X, T0Z] = LTABLES[0], [T2X, T2Z] = LTABLES[2];
  const tFlee = w('l10', 3) - 0.05;
  const SEATS0 = [[-1.5, -3.0, 0], [2.0, -3.0, 0], [5.0, -3.0, 0], [0.5, 3.0, N], [3.5, 3.0, N]];   // around table 0 (bench at -3 faces +z, at +3 faces -z)
  const leoSit = (S, T, pose = {}, f = 'worried') => S.put(S.leo, T0X - 3.0, T0Z - 3.0, 0, SIT({ armR: [-1.0, 0, 0.2], armL: [-1.0, 0, -0.2], ...pose }), f, seatY(1.75, 0.72));
  // everybody else, squeezed onto the far bench of the next table, staring across at Leo
  const crammed = (S, T, mode = 'stare') => {
    for (let i = 0; i < 6; i++) {
      const x = T2X - 4.4 + i * 1.3, z = T2Z + 3.0 + (i % 2) * 0.25;
      S.put(S.kids[i], x, z, N - 0.18 + i * 0.04, SIT({ armR: [-1.1, 0, 0.3], armL: [-1.1, 0, -0.3], head: [0.05, 0, 0] }), mode === 'stare' ? ['worried', 'nervous', 'worried', 'scared', 'nervous', 'worried'][i] : 'gasp', seatY(1.75, 0.72));
    }
  };
  // 21. "But soon, nobody wanted to be anywhere near Leo.": the cafeteria; Leo walks up with his tray; they scream and scatter
  add(ls('l10') - 0.12, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(T0X, T0Z);
    const lx = Math.min(T0X - 4.6, T0X - 11 + 4.6 * (T - ls('l10')));
    S.put(S.leo, lx, T0Z + 0.4, E, lx < T0X - 4.7 ? walkP(T, 7, 0.45, HOLD()) : HOLD({ head: [0.1, 0, 0] }), T < tFlee + 0.3 ? 'smile' : 'worried');
    S.leoTray.visible = true;
    SEATS0.forEach(([dx, dz, ry], i) => {
      const c = S.kids[i], k = clamp((T - tFlee - i * 0.07) / 0.22);
      if (k <= 0) { S.put(c, T0X + dx, T0Z + dz, ry, SIT({ armR: [-1.1, 0, 0.2], armL: [-1.1, 0, -0.2] }), ['happy', 'smile', 'laugh', 'smile', 'happy'][i], seatY(1.75, 0.72)); return; }
      const run = Math.max(0, T - tFlee - 0.22 - i * 0.07);
      S.put(c, T0X + dx + run * 12, T0Z + dz + (dz < 0 ? -1.4 : 1.4) * Math.min(1, k * 2), E, run > 0 ? walkP(T, 13, 0.9, { lean: 0.2, armR: [-2.6, 0, 0.5], armL: [-2.6, 0, -0.5] }) : { armR: [-2.6, 0, 0.5], armL: [-2.6, 0, -0.5] }, 'scream');
    });
    cam(C, T, u, [T0X + 8.5, 6.4, T0Z + 7.5], [T0X + 7.8, 6.2, T0Z + 6.8], [T0X - 4.5, 3.4, T0Z - 0.5], [T0X - 3.5, 3.4, T0Z - 0.5], 46, 0.012);
  }, { chip: 'NOBODY WANTED TO BE NEAR LEO', hud: pin('CAFETERIA', ls('l10')) });
  // 22. "anywhere near Leo.": over Leo's shoulder: a whole empty table to himself; everybody squeezed at the next one, staring
  add(w('l10', 6) - 0.08, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(T0X, T0Z + 6);
    leoSit(S, T, { head: [0.25, 0, 0] });
    crammed(S, T);
    cam(C, T, u, [T0X - 4.2, 5.4, T0Z - 9.4], [T0X - 4.0, 5.3, T0Z - 8.6], [T0X - 1.6, 3.6, T2Z + 3], null, 46, 0.01);
  }, { chip: 'ALL ALONE' });
  // 23. "Don't let him yawn!": a girl jumps up on the bench and points
  add(ls('k1') - 0.12, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(T2X, T2Z);
    crammed(S, T, 'gasp');
    S.put(S.kids[1], T2X - 3.1, T2Z + 3.0, N - 0.2, { armR: [-1.6 + jit(T, 0.05), 0, 0.2], armL: [-0.3, 0, -0.3], lean: 0.06 }, talk(T, 'k1', 'yell', 'angry'), 1.75);
    for (const i of [0, 2, 3]) S.put(S.kids[i], T2X - 4.4 + i * 1.3, T2Z + 3.0, N - 0.1, SIT({ armR: [-2.25, 0, 0.62], armL: [-2.25, 0, -0.62] }), 'scared', seatY(1.75, 0.72));
    cam(C, T, u, [T2X - 1.6, 6.4, T2Z - 5.2], [T2X - 1.8, 6.2, T2Z - 4.6], [T2X - 2.8, 5.4, T2Z + 3.0], null, 46, 0.015);
  }, { chip: "DON'T LET HIM YAWN!" });
  // 24. "So Leo held in every single yawn.": cheeks puffed, hands clamped over his mouth, shaking
  add(ls('l11') - 0.12, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(T0X, T0Z);
    const tH = ls('l11') + 0.25;
    const sh = jit(T, 0.04) * smooth(tH, tH + 0.5, T);
    leoSit(S, T, { armR: [-2.2, 0, 0.72], armL: [-2.2, 0, -0.72], head: [-0.05 + sh, sh, 0] }, 'holdIn');
    S.leo.root.position.x += sh;
    S.leo.head.scale.set(1 + 0.08 * smooth(tH, tH + 1.2, T), 1, 1);
    cam(C, T, u, [T0X - 2.7, 5.0, T0Z + 1.6], [T0X - 2.8, 4.8, T0Z + 0.8], [T0X - 3.0, 4.5, T0Z - 3.0], null, 44, 0.012);
  }, { chip: 'HOLD IT IN... HOLD IT IN...' });

  // ===================== HOME, AT NIGHT =====================
  const [HX, HZ] = HOUSE;
  // 25. "Because at home, we had a bigger problem.": our house at night; from the upstairs window: WAAAH!
  add(ls('l12') - 0.15, 'night', NIGHT, (T, t, u, S, C) => {
    S.reset(); S.light(HX, HZ);
    S.word('WAAAH!', [HX + 6.4, 14.6, HZ + 1], T, w('l12', 6) - 0.1, { size: 2.2, dur: 1.2, rise: 0.6 });
    cam(C, T, u, [HX + 10, 5.5, 26], [HX + 8.4, 7.5, 12], [HX + 4, 10, -22], [HX + 5.2, 11, -22], 46, 0.012);
  }, { chip: 'A BIGGER PROBLEM' });
  // Rosie in her crib, crying
  const [KX, KZ] = CRIB;
  const rosieCrib = (S, T, f = 'cry', kick = 1) => {
    const c = S.rosie;
    S.put(c, KX - 0.4, KZ + 1.0, 0, { armR: [-1.6 + Math.sin(T * 9) * 0.6 * kick, 0, 0.4], armL: [-1.6 + Math.sin(T * 9 + 2) * 0.6 * kick, 0, -0.4], legL: [-0.5 + Math.sin(T * 11) * 0.5 * kick, 0, 0], legR: [-0.5 - Math.sin(T * 11) * 0.5 * kick, 0, 0], head: [0, Math.sin(T * 5) * 0.3 * kick, 0] }, f, CRIB_TOP + 0.42);
    c.root.rotation.order = 'YXZ'; c.root.rotation.x = -Math.PI / 2;
    S.cribBlanket.visible = true;
  };
  const nightRoom = (S) => { S.setNight(1); S.nursLamp.intensity = 7; S.moon.intensity = 12; S.light(NURS[0], NURS[1]); };
  const momRock = (S, T, f = 'tiredCry', pose = {}, rock = 0, ry = ROCK[2]) => {
    S.rocker.rotation.y = ry; S.rocker.rotation.x = Math.sin(T * 1.8) * 0.06 * rock;
    S.put(S.mom, ROCK[0] + Math.sin(ry) * 0.2, ROCK[1] + Math.cos(ry) * 0.2, ry, SIT(pose), f, seatY(3.05, 0.98));
  };
  // 26. "Our baby sister Rosie.": the nursery: Rosie in her crib, crying her head off
  add(ls('l13') - 0.1, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); nightRoom(S);
    rosieCrib(S, T, 'cry');
    S.mobile.rotation.y = T * 0.6;
    S.word('WAAAH!', [KX - 0.2, 6.6, KZ + 0.4], T, w('l13', 3) - 0.1, { size: 1.0, dur: 1.1, rise: 0.4 });
    cam(C, T, u, [KX + 1.4, 8.6, KZ + 4.0], [KX + 1.0, 8.0, KZ + 3.2], [KX - 0.4, 2.6, KZ - 0.3], null, 44, 0.012);
  }, { chip: 'BABY ROSIE 👶', hud: pin("ROSIE'S ROOM", ls('l13')) });
  // 27. "She cried all night long.": the clock spins through the night; she doesn't stop
  add(w('l13', 4) - 0.1, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); nightRoom(S);
    rosieCrib(S, T, T % 0.8 < 0.4 ? 'cry' : 'sob');
    const hrs = (T - 44.2) * 3.4; S.setNClock((10 + Math.floor(hrs)) % 12 || 12, (hrs % 1) * 60);
    S.mobile.rotation.y = T * 0.6;
    for (const [k, t0] of [[0, 44.4], [1, 45.0]]) S.word('WAAAH!', [KX - 1.4 + k * 2.4, 6.4 + k * 0.6, KZ + 0.4], T, t0, { size: 0.9, dur: 0.7, rise: 0.3 });
    cam(C, T, u, [NURS[0] + 4.8, 6.6, NURS[1] + 6.4], [NURS[0] + 4.4, 6.6, NURS[1] + 5.6], [NURS[0] + 1.4, 6.2, NURS[1] - 9.5], null, 50, 0.01);
  }, { chip: 'ALL. NIGHT. LONG.' });
  // Mom holding Rosie
  const MOMP = [NURS[0] - 4.2, NURS[1] - 0.6];
  const momHold = (S, T, f, rosieF) => {
    const sway = Math.sin(T * 2.4) * 0.08;
    S.put(S.mom, MOMP[0] + sway, MOMP[1], 0.15, HOLD({ armR: [-1.15, 0, 0.55], armL: [-1.15, 0, -0.55], tilt: sway, head: [0.15, 0, 0] }), f);
    S.mom.root.updateMatrixWorld(true);
    const a = S.hand(S.mom, 'R', 1.9), b = S.hand(S.mom, 'L', 1.9);
    S.put(S.rosie, (a[0] + b[0]) / 2, (a[2] + b[2]) / 2 + 0.25, 0.15, { armR: [-1.4 + Math.sin(T * 9) * 0.5, 0, 0.4], armL: [-1.4 + Math.sin(T * 9 + 2) * 0.5, 0, -0.4], legL: [-0.3 + Math.sin(T * 10) * 0.4, 0, 0], legR: [-0.3 - Math.sin(T * 10) * 0.4, 0, 0] }, rosieF, (a[1] + b[1]) / 2 - 0.85);
  };
  // 28. "Shh, shh... please, sweetie.": Mom bouncing her, eyes like a raccoon
  add(ls('mo1') - 0.12, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); nightRoom(S);
    momHold(S, T, talk(T, 'mo1', 'tiredTalk', 'tiredShh'), T % 0.9 < 0.5 ? 'cry' : 'sob');
    S.word('WAAAH!', [MOMP[0] + 1.4, 7.6, MOMP[1] + 1], T, 46.9, { size: 0.8, dur: 0.7, rise: 0.3 });
    cam(C, T, u, [MOMP[0] + 1.8, 6.4, MOMP[1] + 10.4], [MOMP[0] + 1.4, 6.0, MOMP[1] + 9.2], [MOMP[0], 4.8, MOMP[1]], null, 44, 0.012);
  }, { chip: 'SHH... PLEASE, SWEETIE...' });
  // 29. "Just ten minutes.": close on Mom, almost crying
  add(w('mo1', 4) - 0.1, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); nightRoom(S);
    momHold(S, T, T > w('mo1', 5) - 0.1 ? talk(T, 'mo1', 'tiredTalk', 'tiredCry') : talk(T, 'mo1', 'tiredTalk', 'tired'), 'cry');
    cam(C, T, u, [MOMP[0] - 1.6, 5.6, MOMP[1] + 6.4], [MOMP[0] - 1.3, 5.5, MOMP[1] + 5.4], [MOMP[0] + 0.1, 5.0, MOMP[1]], null, 42, 0.012);
  }, { chip: 'JUST TEN MINUTES...' });
  // 30. "Mom hadn't slept in a month.": the kitchen at night: coffee poured right into the cereal
  add(ls('l14') - 0.12, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); S.light(KIT[0], KIT[1]); S.setNight(1); S.kitLamp.intensity = 34;
    const MX = TX + 5.6, MZ = TZ - 4.6;
    S.momBowl.b.position.set(TX + 4.4, TOP, TZ - 1.2);
    S.put(S.mom, MX, MZ, -0.3, { armR: [-1.25, 0, 0.2], armL: [0.05, 0, 0.06], head: [0.35, 0, 0.12], lean: 0.08 }, 'tired');
    S.momPot.visible = true; S.momPot.rotation.z = 1.1;
    S.mom.root.updateMatrixWorld(true);
    const sp = new THREE.Vector3(); S.momPot.localToWorld(sp.set(0.9, 0.3, 0));
    const pouring = T > ls('l14') + 0.2;
    if (pouring) S.pourAt([sp.x, sp.y, sp.z], [TX + 4.4, TOP + 0.5, TZ - 1.2]);
    S.coffeeCereal(smooth(ls('l14') + 0.3, ls('l14') + 1.0, T));
    cam(C, T, u, [TX + 3.4, 6.8, TZ + 6.6], [TX + 3.6, 6.4, TZ + 5.6], [TX + 5.0, 4.6, TZ - 2.6], null, 46, 0.012);
  }, { chip: "MOM HADN'T SLEPT IN A MONTH" });
  // 31. "One night, Leo heard": the hallway; Leo in his pajamas, listening at Rosie's door
  const [DRX, DRZ] = NDOOR;
  add(ls('l15') - 0.15, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); nightRoom(S); S.hallLamp.intensity = 8;
    S.put(S.leoPJ, DRX + 2.4, DRZ + 0.8, W + 0.2, { armR: [-1.4, 0, 0.3], armL: [0.1, 0, 0.06], head: [0.05, 0.3, 0.15], lean: 0.05 }, T > w('l15', 5) - 0.15 ? 'worried' : 'sleepy');
    S.blanket.visible = true;
    cam(C, T, u, [DRX + 0.8, 5.2, DRZ + 5.8], [DRX + 0.9, 5.0, DRZ + 5.0], [DRX + 2.3, 4.0, DRZ + 0.8], null, 46, 0.012);
  }, { chip: 'ONE NIGHT...' });
  // 32. "Mom crying too.": in the rocking chair, face in her hands; Leo peeking in at the door
  add(w('l15', 4) - 0.1, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); nightRoom(S);
    momRock(S, T, 'tiredCry', { armR: [-2.35, 0, 0.62], armL: [-2.35, 0, -0.62], head: [0.45, 0, 0], lean: 0.25 + Math.abs(Math.sin(T * 7)) * 0.04 });
    rosieCrib(S, T, 'cry');
    S.put(S.leoPJ, DRX + 0.5, DRZ + 0.2, face(DRX + 0.5, DRZ + 0.2, ROCK[0], ROCK[1]), { armR: [-1.3, 0, 0.3], head: [0, 0, 0.15] }, 'worried');
    cam(C, T, u, [DRX + 3.4, 6.0, DRZ + 2.8], [DRX + 3.0, 5.8, DRZ + 2.4], [ROCK[0] - 0.4, 3.8, ROCK[1] - 0.8], null, 44, 0.012);
  }, { chip: 'MOM WAS CRYING TOO' });
  // 33. "So he tiptoed into Rosie's room.": big careful cartoon steps across the rug
  const tTip = ls('l16') - 0.15;
  const tipX = (T) => lerp(DRX - 2.0, CRIB[0] + 1.4, clamp((T - tTip) / 2.1)), tipZ = (T) => lerp(DRZ - 0.4, CRIB[1] + 4.2, clamp((T - tTip) / 2.1));
  add(tTip, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); nightRoom(S);
    momRock(S, T, 'tiredCry', { armR: [-2.35, 0, 0.62], armL: [-2.35, 0, -0.62], head: [0.45, 0, 0], lean: 0.25 });
    rosieCrib(S, T, 'cry');
    const s = Math.sin(T * 6.4), ry = face(DRX, DRZ, CRIB[0], CRIB[1] + 4);
    S.put(S.leoPJ, tipX(T), tipZ(T), ry, { legL: [-1.1 * Math.max(0, s), 0, 0], legR: [-1.1 * Math.max(0, -s), 0, 0], armR: [-1.5, 0, 0.75], armL: [-1.5, 0, -0.75], lean: 0.18, bob: 0.25 + Math.abs(s) * 0.25, head: [0.1, 0, 0] }, 'nervous');
    S.blanket.visible = false;
    cam(C, T, u, [NURS[0] + 9.5, 3.4, NURS[1] + 10.4], [NURS[0] + 6.5, 3.6, NURS[1] + 9.6], [tipX(T), 2.4, tipZ(T)], [tipX(T), 2.6, tipZ(T)], 46, 0.012);
  }, { chip: 'TIPTOE... TIPTOE...' });
  // Leo on the step stool at the crib
  const leoStool = (S, T, pose = {}, f = 'smile') => { S.put(S.leoPJ, S.STOOL[0], S.STOOL[1] - 0.2, N, { armR: [-1.6, 0, 0.3], armL: [-1.6, 0, -0.3], lean: 0.28, ...pose }, f, S.STOOL[2]); };
  // 34. "Hey, Rosie. Watch this.": over the crib rail; Rosie stops mid-cry
  add(ls('le1') - 0.12, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); nightRoom(S);
    momRock(S, T, 'tiredCry', { armR: [-2.35, 0, 0.62], armL: [-2.35, 0, -0.62], head: [0.45, 0, 0], lean: 0.25 });
    const calm = smooth(w('le1', 0) + 0.2, w('le1', 0) + 0.6, T);
    rosieCrib(S, T, calm > 0.5 ? (T > w('le1', 2) ? 'shock' : 'sob') : 'cry', 1 - calm * 0.85);
    leoStool(S, T, { head: [0.0, 0, 0], lean: 0.12 }, talk(T, 'le1', T > w('le1', 2) ? 'grin' : 'happy', T > w('le1', 2) ? 'smirk' : 'smile'));
    cam(C, T, u, [KX + 2.4, 5.6, KZ - 2.9], [KX + 2.2, 5.5, KZ - 2.6], [KX + 0.5, 4.2, KZ + 3.0], null, 48, 0.012);
  }, { chip: 'HEY, ROSIE. WATCH THIS.' });
  // 35. "And he did the biggest yawn of his life.": the deepest breath ever: he puffs up
  const tBig = ls('y2') + 0.05, tBig1 = ls('y2') + 1.9, tBigR = tBig + 0.3;
  add(ls('l17') - 0.15, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); nightRoom(S);
    momRock(S, T, 'tiredCry', { armR: [-2.35, 0, 0.62], armL: [-2.35, 0, -0.62], head: [0.45, 0, 0], lean: 0.25 });
    rosieCrib(S, T, 'shock', 0.1);
    const k = smooth(ls('l17') + 0.4, ls('y2') - 0.1, T);
    leoStool(S, T, { armR: [-1.6 + 0.4 * k, 0, 0.3 + 1.0 * k], armL: [-1.6 + 0.4 * k, 0, -0.3 - 1.0 * k], head: [-0.3 * k, 0, 0], lean: 0.28 - 0.4 * k }, k > 0.1 ? 'holdIn' : 'smirk');
    S.leoPJ.root.scale.set(0.72 * (1 + 0.14 * k), 0.72 * (1 + 0.05 * k), 0.72 * (1 + 0.14 * k));
    cam(C, T, u, [KX - 0.2, 6.3, KZ - 3.4], [KX + 0.0, 6.1, KZ - 2.8], [S.STOOL[0], 4.1, S.STOOL[1] - 0.2], null, 44, 0.012);
  }, { chip: 'THE BIGGEST YAWN OF HIS LIFE' });
  // 36. "Haaaaaaah...": the yawn: the ring bursts out of him, through the crib, through the walls
  const bigYawn = (S, T) => {
    const k = yawnK(T, tBig, tBig1);
    leoStool(S, T, YAWN(k, { lean: -0.12 * k + 0.28 * (1 - k) }), yFace(T, tBig, tBig1, 'holdIn', 'sleepy'));
    S.leoPJ.root.scale.setScalar(0.72 * (1 + 0.1 * k));
    S.leoPJ.root.updateMatrixWorld(true);
    const m = S.mouth(S.leoPJ);
    ring(S, m, T, tBigR, { r: 46, dur: 1.6, op: 0.8, floor: 0.08 });
    ring(S, m, T, tBigR + 0.45, { r: 46, dur: 1.6, op: 0.55, floor: 0.08 });
    const b = (T - tBigR) / 0.6; if (b > 0 && b < 1) S.burst(m, 8 * (0.5 + b), (1 - b) * 0.25, b * 2);
  };
  add(ls('y2') - 0.1, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); nightRoom(S);
    const thM = tBigR + 0.25, thR = tBigR + 0.05;
    momRock(S, T, sFace(T, thM, 'tiredCry'), T < thM ? { armR: [-2.35, 0, 0.62], armL: [-2.35, 0, -0.62], head: [0.45, 0, 0], lean: 0.25 } : { head: [0.3, 0, 0.35], armR: [-0.3, 0, 0.1], armL: [-0.3, 0, -0.1] });
    rosieCrib(S, T, sFace(T, thR, 'shock'), 0);
    bigYawn(S, T);
    cam(C, T, u, [KX - 0.6, 6.8, KZ - 3.6], [KX - 0.4, 6.6, KZ - 3.2], [KX + 0.5, 4.4, KZ + 3.8], null, 52, 0.015);
  }, { chip: 'HAAAAAAAAH...' });
  // 37. "...mmm.": it rolls out of the window into the night
  add(ls('y2') + 1.55, 'night', NIGHT, (T, t, u, S, C) => {
    S.reset(); S.light(HX, HZ);
    const wp = [HX + 6.4, 10.8, HZ + 0.4];
    S.wave(wp, T, tBigR + 0.9, { r: 30, dur: 1.5, op: 0.7, floor: 0.15 });
    S.wave(wp, T, tBigR + 1.35, { r: 30, dur: 1.5, op: 0.5, floor: 0.15 });
    cam(C, T, u, [HX + 14, 8, 24], [HX + 12, 9, 20], [HX + 4, 9.6, HZ], null, 46, 0.01);
  }, { chip: 'HAAAAAAAAH... MMM.' });
  // 38–41. "Rosie fell asleep. Then Mom. Then Dad. Then the dog.": quick cuts, all asleep
  add(ls('l18') - 0.08, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); nightRoom(S);
    rosieCrib(S, T, 'sleepSmile', 0);
    S.zzz([KX - 0.2, CRIB_TOP + 1.6, KZ - 0.6], T, T - 1.2, { cnt: 3, size: 0.45, rise: 1.4 });
    S.mobile.rotation.y = T * 0.3;
    cam(C, T, u, [KX + 0.8, 6.6, KZ + 3.2], [KX + 0.6, 6.0, KZ + 2.6], [KX - 0.4, CRIB_TOP + 0.3, KZ - 0.4], null, 42, 0.008);
  }, { chip: 'ROSIE 😴' });
  add(w('l18', 4) - 0.08, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); nightRoom(S);
    momRock(S, T, 'sleepBags', { head: [0.3, 0, 0.35], armR: [-0.3, 0, 0.1], armL: [-0.3, 0, -0.1] }, 1);
    zz(S, S.mom, T, T - 1, { cnt: 3, size: 0.75 });
    cam(C, T, u, [ROCK[0] - 8.4, 6.2, ROCK[1] + 7.2], [ROCK[0] - 7.8, 6.0, ROCK[1] + 6.6], [ROCK[0] - 0.4, 4.4, ROCK[1] + 0.2], null, 44, 0.008);
  }, { chip: 'MOM 😴' });
  add(w('l18', 6) - 0.08, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); nightRoom(S); S.hallLamp.intensity = 8;
    S.put(S.dad, DRX + 5.0, DRZ - 2.6, W + 0.6, SNOOZE(T, 1, 1, { armR: [-0.4, 0, 0.1] }), 'sleep');
    S.dadMouthBrush.visible = true;
    zz(S, S.dad, T, T - 1, { cnt: 3, size: 0.8 });
    cam(C, T, u, [DRX + 2.4, 4.0, DRZ + 6.6], [DRX + 2.6, 3.9, DRZ + 6.0], [DRX + 5.0, 4.8, DRZ - 2.6], null, 48, 0.008);
  }, { chip: 'DAD 😴' });
  add(w('l18', 7) - 0.08, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); nightRoom(S); S.hallLamp.intensity = 8;
    const [bx, bz] = S.DOGBED, d = S.dog;
    S.hallLamp.intensity = 16;
    d.root.visible = true; d.at(bx, 0.55, bz, -0.7).pose({ lie: true, head: [0.35, 0, 0.25] }).setFace('sleep');
    S.zzz([bx + 0.2, 1.9, bz + 0.2], T, T - 1, { cnt: 3, size: 0.5, rise: 1.6 });
    cam(C, T, u, [bx - 3.0, 2.4, bz + 2.5], [bx - 2.6, 2.2, bz + 2.2], [bx, 0.9, bz], null, 42, 0.008);
  }, { chip: 'THE DOG 😴' });
  // 42. "Then the whole street.": the windows go dark, house by house, as the ring rolls down the street
  const tSt = ls('l19') - 0.15;
  add(ls('l19') - 0.15, 'night', NIGHT, (T, t, u, S, C) => {
    S.reset(); S.light(HX, HZ);
    S.lightsOut(waveR(T, tSt, 110, 1.3) + 8);
    S.wave([HX + 6.4, 10, HZ], T, tSt, { r: 110, dur: 1.3, op: 0.7, floor: 0.15, tall: 0.5 });
    cam(C, T, u, [HX - 70, 9, 13], [HX - 64, 9, 12], [HX + 4, 6.5, -6], null, 44, 0.01);
  }, { chip: 'THE WHOLE STREET' });
  // 43. "Then the whole town.": up high: the town's lights go out in a widening ring
  const tTn = w('l19', 6) - 0.2;
  add(w('l19', 4) - 0.08, 'night', NIGHT, (T, t, u, S, C) => {
    S.reset(); S.light(HX, HZ);
    S.lightsOut(Math.max(130, waveR(T, tTn, 560, 1.4)));
    S.wave([HX, 30, HZ], T, tTn, { r: 560, dur: 1.4, op: 0.7, floor: 0.5, tall: 0.35 });
    cam(C, T, u, [HX + 120, 260, HZ + 380], [HX + 110, 280, HZ + 400], [HX, 0, HZ - 40], null, 46, 0.01);
  }, { chip: 'THE WHOLE TOWN' });
  // 44. "For the first time in a month,": moonlight; Leo tucks his blanket over Mom
  const tTuck = ls('l20') + 0.5;
  add(ls('l20') - 0.1, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); nightRoom(S); S.nursLamp.intensity = 4; S.moon.intensity = 18;
    const RY = 0.3, fx = Math.sin(RY), fz = Math.cos(RY), sx = Math.cos(RY), sz = -Math.sin(RY);
    momRock(S, T, 'sleepBags', { head: [0.3, 0, 0.35], armR: [-0.3, 0, 0.1], armL: [-0.3, 0, -0.1] }, 1, RY);
    rosieCrib(S, T, 'sleepSmile', 0);
    const k = smooth(tTuck - 0.4, tTuck + 0.5, T);
    const lx = ROCK[0] + 1.7 * sx + 0.7 * fx, lz = ROCK[1] + 1.7 * sz + 0.7 * fz;
    S.put(S.leoPJ, lx, lz, Math.atan2(-sx + fx, -sz + fz), { armR: [-1.5 + 0.4 * k, 0, 0.3], armL: [-1.5 + 0.4 * k, 0, -0.3], lean: 0.15 * k }, 'sleepSmile');
    S.momBlanket.visible = T > tTuck; S.momBlanket.position.set(ROCK[0] + 0.9 * fx, 3.7, ROCK[1] + 0.9 * fz); S.momBlanket.rotation.set(0.35, RY, 0);
    S.blanket.visible = T < tTuck;
    zz(S, S.mom, T, T - 1, { cnt: 2, size: 0.65 });
    cam(C, T, u, [ROCK[0] + 9.6 * fx + 2.4 * sx, 6.4, ROCK[1] + 9.6 * fz + 2.4 * sz], [ROCK[0] + 8.8 * fx + 2.2 * sx, 6.2, ROCK[1] + 8.8 * fz + 2.2 * sz], [ROCK[0] + 1.2 * sx + 0.4 * fx, 3.8, ROCK[1] + 1.2 * sz + 0.4 * fz], null, 50, 0.008);
  }, { chip: 'FOR THE FIRST TIME IN A MONTH...' });
  // 45. "everybody slept.": Leo curled up on the rug by the crib, asleep with a smile
  add(w('l20', 7) - 0.12, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); nightRoom(S); S.nursLamp.intensity = 4; S.moon.intensity = 18;
    momRock(S, T, 'sleepBags', { head: [0.3, 0, 0.35], armR: [-0.3, 0, 0.1], armL: [-0.3, 0, -0.1] }, 1);
    S.momBlanket.visible = true; S.momBlanket.position.set(ROCK[0] - 0.6, 3.6, ROCK[1] + 0.9); S.momBlanket.rotation.set(0.4, ROCK[2], 0);
    rosieCrib(S, T, 'sleepSmile', 0);
    const lx = NURS[0] + 2.6, lz = NURS[1] + 1.6;
    S.put(S.leoPJ, lx, lz, 0.5, { armR: [-0.4, 0, 0.5], armL: [-2.6, 0, -0.3], legL: [-0.3, 0, 0.1], legR: [0.15, 0, -0.1], head: [0, 0.3, 0] }, 'sleepSmile', 0.9);
    S.leoPJ.root.rotation.order = 'YXZ'; S.leoPJ.root.rotation.x = -Math.PI / 2;
    S.blanket.visible = false;
    const hd = S.headAt(S.leoPJ);
    S.zzz([hd[0], hd[1] + 0.8, hd[2]], T, T - 1, { cnt: 3, size: 0.55, rise: 1.6 });
    zz(S, S.mom, T, T - 1.4, { cnt: 2, size: 0.6 });
    cam(C, T, u, [hd[0] + 1.6, 8.6, hd[2] + 5.4], [hd[0] + 1.4, 7.6, hd[2] + 4.8], [hd[0] + 0.4, 0.6, hd[2] + 1.6], null, 44, 0.008);
  }, { chip: 'EVERYBODY SLEPT ❤️' });

  // ===================== THE JOB =====================
  const [RX, RZ] = RADIO, [MX0, MZ0] = [RDESK[0] - 2.6, RDESK[1] + 1.6], [MX1, MZ1] = [RDESK[0] + 3.6, RDESK[1] + 1.6];
  const studio = (S, T, { leo = {}, leoF = 'happy', dj = {}, djF = 'happy', ry = N } = {}) => {
    S.put(S.leo, MX0, MZ0 + 2.2, ry, SIT({ armR: [-1.2, 0, 0.2], armL: [-1.2, 0, -0.2], ...leo }), leoF, seatY(2.6, 0.72));
    S.phones.visible = true;
    S.put(S.dj, MX1, MZ1 + 2.2, N + 0.3, SIT({ armR: [-1.2, 0, 0.2], armL: [-1.3, 0, -0.1], ...dj }), djF, seatY(2.6, 1.0));
  };
  // 46. "Now Leo has a job.": the radio studio: headphones on, a mic of his own
  add(ls('l21') - 0.15, 'home', STUDIO, (T, t, u, S, C) => {
    S.reset(); S.light(RX, RZ); S.setClock(7, 59);
    studio(S, T, { leo: { armR: [-2.6 + Math.sin(T * 9) * 0.2, 0, 0.6] }, leoF: 'proud', dj: { armL: [-2.2, 0, -0.5] }, djF: 'happy' });
    cam(C, T, u, [MX0 - 2.8, 6.6, MZ0 - 6.0], [MX0 - 2.4, 6.4, MZ0 - 5.4], [MX0, 4.8, MZ0 + 2.2], null, 46, 0.01);
  }, { chip: 'NOW LEO HAS A JOB 🎙️', hud: pin('RADIO 8 STUDIO', ls('l21')) });
  // 47. "Every night at eight,": the clock ticks to 8:00; ON AIR lights up
  const tEight = w('l21', 8);
  add(w('l21', 5) - 0.1, 'home', { ...STUDIO, exposure: 0.92, bloom: [0.3, 0.4, 0.92] }, (T, t, u, S, C) => {
    S.reset(); S.light(RX, RZ);
    S.setClock(T < tEight ? 7 : 8, T < tEight ? 59 : 0); S.setOnAir(T > tEight + 0.05); S.clock.material.emissiveIntensity = 0.04;
    cam(C, T, u, [RX - 9, 9.7, RZ + 0.8], [RX - 9, 9.7, RZ - 0.6], [RX - 9, 9.7, RZ - 10], null, 42, 0.006);
  }, { chip: 'EVERY NIGHT AT 8:00 🕗' });
  // 48. "he yawns once. On the radio.": the tower on the hill sends it out over the whole town
  add(w('l21', 9) - 0.08, 'night', { ...NIGHT, bloom: [0.35, 0.4, 0.9] }, (T, t, u, S, C) => {
    S.reset(); S.light(TOWER[0], TOWER[1]);
    S.tower.blink(T);
    const tp = [TOWER[0], S.tower.top, TOWER[1]];
    for (let k = 0; k < 4; k++) S.wave(tp, T, w('l21', 9) - 0.2 + k * 0.45, { r: 70, dur: 1.8, op: 0.32, flat: false });
    cam(C, T, u, [TOWER[0] + 36, 34, TOWER[1] + 96], [TOWER[0] + 32, 38, TOWER[1] + 88], [TOWER[0], 58, TOWER[1]], null, 46, 0.01);
  }, { chip: 'ON THE RADIO 📻' });
  // 49. "Goodnight, everybody.": into the mic... a tiny yawn... and the DJ is out cold on the desk
  const tTiny = le('le2') + 0.05, tDJ = tTiny + 0.35;
  add(ls('le2') - 0.12, 'home', STUDIO, (T, t, u, S, C) => {
    S.reset(); S.light(RX, RZ); S.setClock(8, 0); S.setOnAir(true);
    const k = yawnK(T, tTiny, tTiny + 0.65) * 0.6, kd = sleepK(T, tDJ, 0.35);
    studio(S, T, { leo: k > 0 ? { armR: [-2.25, 0, 0.6], head: [-0.2 * k, 0, 0] } : {}, leoF: k > 0 ? 'yawn' : talk(T, 'le2', 'happy', 'smile'),
      dj: { head: [0.6 * kd, 0, 0.2 * kd], lean: 0.5 * kd, armR: [-1.2 - 0.4 * kd, 0, 0.2], armL: [-1.3 - 0.4 * kd, 0, -0.1] }, djF: sFace(T, tDJ, 'happy') });
    zz(S, S.dj, T, tDJ, { cnt: 3, size: 0.7 });
    cam(C, T, u, [RX - 8.6, 7.0, RZ - 4.8], [RX - 8.2, 6.8, RZ - 4.4], [RX + 1.0, 4.8, RZ - 0.7], null, 54, 0.01);
  }, { chip: 'GOODNIGHT, EVERYBODY 🌙' });
  // 50. "Wait... are you yawning right now?": he turns to us
  const tEnd = le('l22') + 0.25, tEnd1 = tEnd + 1.7;
  const lastShot = (S, T, C, u) => {
    S.reset(); S.light(RX, RZ); S.setClock(8, 0); S.setOnAir(true);
    const turn = smooth(ls('l22') - 0.1, ls('l22') + 0.3, T), k = yawnK(T, tEnd, tEnd1);
    const pointing = T > w('l22', 2) && T < tEnd;
    studio(S, T, { leo: k > 0 ? YAWN(k, { sit: true }) : { armR: pointing ? [-1.55, 0, 0.1] : [-1.2, 0, 0.2], head: [0, 0, pointing ? 0.12 : 0], lean: 0.12 * turn }, leoF: k > 0 ? yFace(T, tEnd, tEnd1, 'smirk', 'sleepy') : talk(T, 'l22', 'gasp', T > w('l22', 3) ? 'smirk' : 'stare'),
      ry: lerp(N, N + Math.PI / 2, turn), dj: { head: [0.6, 0, 0.2], lean: 0.5, armR: [-1.6, 0, 0.2], armL: [-1.7, 0, -0.1] }, djF: 'sleep' });
    zz(S, S.dj, T, T - 1, { cnt: 2, size: 0.6 });
    const pushIn = smooth(tEnd, tEnd1, T);
    cam(C, T, 1, [MX0 - 4.4 + 0.9 * pushIn, 5.4, MZ0 + 2.0], null, [MX0, 4.9, MZ0 + 2.2], null, 44 - 6 * pushIn, 0.01);
    S.leo.root.updateMatrixWorld(true);
    if (T > tEnd + 0.2) { const m = S.mouth(S.leo); S.wave(m, T, tEnd + 0.25, { r: 9, dur: 1.2, op: 0.7, flat: false }); }
    const lid = smooth(tEnd1 - 0.6, tEnd1 + 0.35, T) - 0.25 * Math.max(0, Math.sin((T - (tEnd1 - 0.6)) * 9)) * (T < tEnd1 ? 1 : 0) * (T > tEnd1 - 0.6 ? 1 : 0);
    S.lids(C, clamp(lid), T > tEnd1 + 0.3 ? T - tEnd1 - 0.3 : -1);
  };
  add(ls('l22') - 0.15, 'home', STUDIO, (T, t, u, S, C) => lastShot(S, T, C, u), { chip: 'WAIT...' });
  // 51. the end: he yawns right at you... and your eyes close
  add(tEnd - 0.05, 'home', STUDIO, (T, t, u, S, C) => lastShot(S, T, C, u), { chip: (T) => (T < tEnd1 + 0.2 ? 'ARE YOU YAWNING? 😏' : 'GOODNIGHT 😴') });

  return { shots };
}
