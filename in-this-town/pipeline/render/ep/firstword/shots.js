// Shot list for "In This Town - Poppy's First Word" (Part 30). Bright Roblox style, cuts every 1–3 s, label chips and a
// location pin (📍) in the "EVERY X = Y" rule format. The first word you ever say becomes your superpower. Poppy's is NO!:
// when she says it, the whole world stops (it fades to a cold blue-gray) except whoever is holding her hand.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeTown, makeHome, makeNursery, OUR, DRIVE, NEXT, BALLW, PK, GATE_Z, TRUCK_TOP, SAND, SWING, SLIDE, SPRING, KIT, HCHAIR, HC_SEAT,
  BED, BATH, TUB, NURS, CRIB, CRIB_TOP, STROLLER_SEAT, hillH } from './sets.js';

export const makers = { town: () => makeTown(), home: () => makeHome(), nursery: () => makeNursery() };
export const captionStyle = { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.35,
  emoji: { superpower: '⚡', car: '🚗', lift: '💪', hot: '🔥', pizza: '🍕', oven: '🔥', hands: '🙌', loud: '📢', morning: '☀️', alarm: '⏰', clock: '⏰',
    burp: '🤢', baby: '👶', poppy: '👶', strong: '💪', fly: '🕊️', money: '💰', name: '💛', raspberry: '😛', park: '🌳', ice: '🍦', cream: '🍦',
    "truck's": '🚚', truck: '🚚', trucks: '🚚', brakes: '🛑', broke: '💥', hill: '⛰️', playground: '🛝', jumped: '🦘', missed: '❌', pointed: '👉',
    no: '🛑', stopped: '⏸️', birds: '🐦', finger: '🤏', kids: '🧒', rock: '🪨', wheel: '🛞', pillow: '🛏️', giggled: '😆', anything: '✋',
    bath: '🛁', night: '🌙', second: '✌️', sam: '💛', favorite: '❤️' } };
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
  const shake = (T, t0, amp, dur = 0.6) => { const a = T - t0; return a < 0 || a > dur ? 0 : amp * (1 - a / dur) ** 2; };
  const shots = [];
  const add = (start, set, fx, run, extra = {}) => shots.push({ start, set, fx, run, ...extra });
  const DAY = { exposure: 1.02, bloom: [0.35, 0.5, 0.86], vignette: 0.2, sat: 1.2 };
  const HOME = { exposure: 1.02, bloom: [0.4, 0.5, 0.84], vignette: 0.3, sat: 1.15 };
  const FROZEN = { exposure: 1.0, bloom: [0.3, 0.5, 0.86], vignette: 0.32, sat: 1.0 };
  const NIGHT = { exposure: 1.06, bloom: [0.55, 0.5, 0.78], vignette: 0.4, sat: 1.1 };

  // ---------- helpers ----------
  const E = Math.PI / 2, W = -Math.PI / 2, N = Math.PI;    // facing east (+x) / west (-x) / north (-z); 0 = south (+z)
  const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const walkP = (T, rate = 8, amp = 0.55, x = {}) => ({ walk: T * rate, walkAmp: amp, ...x });
  const SIT = (x = {}) => ({ sit: true, armL: [-0.55, 0, 0.12], armR: [-0.55, 0, -0.12], ...x });
  const seatY = (top, s) => top - 1.36 * s;
  const talk = (T, id, open = 'happy', closed = 'smile') => {
    const L = line(id); if (T < L.s || T > L.e) return closed;
    for (let i = 0; i < L.words.length; i++) { const s = L.words[i].s, e = we(id, i); if (T >= s && T < e) return (T - s) / Math.max(0.08, e - s) < 0.6 ? open : closed; }
    return closed;
  };
  const pin = (text, t0 = null) => (T) => ({ icon: '📍', text, pop: t0 != null && T >= t0 && T - t0 < 1 ? T - t0 : null });
  const tip = (c, fwd = 0, side = 0) => { c.root.rotation.order = 'YXZ'; c.root.rotation.x = fwd; c.root.rotation.z = side; };
  const WALK = 0.5;
  const DOWN = (x = {}) => ({ armR: [0.05, 0, -0.06], armL: [0.05, 0, 0.06], ...x });
  const BOTH = (k = 1, x = {}) => ({ armR: [-1.35 * k, 0, 0.25], armL: [-1.35 * k, 0, -0.25], ...x });
  const CHEER = (T, ph = 0, x = {}) => ({ armR: [-2.7 + Math.sin(T * 9 + ph) * 0.2, 0, -0.35], armL: [-2.7 + Math.sin(T * 9 + ph + 1) * 0.2, 0, 0.35], bob: Math.abs(Math.sin(T * 7 + ph)) * 0.3, ...x });
  const rot = (ry, ox, oz) => [ox * Math.cos(ry) + oz * Math.sin(ry), -ox * Math.sin(ry) + oz * Math.cos(ry)];
  const at = (base, ry, ox, oz) => { const [a, b] = rot(ry, ox, oz); return [base[0] + a, base[1] + b]; };
  const head = (S, c, dy = 0) => { const h = S.headAt(c); return [h[0], h[1] + dy, h[2]]; };
  const [px] = PK;

  // ---------- the world clock: it stops at NO! and starts again at the giggle ----------
  const tBroke = w('l11', 11) + 0.1;           // the brakes snap, the truck starts to roll
  const tNo = w('r1', 0);
  const tFz = tNo + 0.1;                       // the world stops
  const tGig = w('l18', 2);
  const tGo = w('l18', 5) - 0.05;              // ...and starts again
  const Tw = (T) => (T < tFz ? T : T < tGo ? tFz : T - (tGo - tFz));
  const frz = (T) => (T < tFz - 0.25 ? 0 : T < tGo ? smooth(tFz - 0.25, tFz + 0.12, T) : 1 - smooth(tGo, tGo + 0.35, T));
  const ZF = -2.8, ZSTOP = -2.0;
  const RF = (u) => 0.7 * u + 0.3 * u * u;
  const VEND = (ZF - TRUCK_TOP) * 1.3 / (tFz - tBroke);
  const truckZ = (tw) => {
    if (tw < tBroke) return TRUCK_TOP;
    if (tw <= tFz) { const u = (tw - tBroke) / (tFz - tBroke); return TRUCK_TOP + (ZF - TRUCK_TOP) * RF(u) * smooth(0, 0.05, u); }
    return Math.min(ZSTOP, ZF + VEND * (tw - tFz));
  };
  const twClonk = tFz + (ZSTOP - ZF) / VEND, tClonk = twClonk + (tGo - tFz);
  const truck = (S, T) => {
    const tw = Tw(T), z = truckZ(tw);
    let bump = tw > twClonk ? 0.06 * Math.exp(-(tw - twClonk) * 4) * Math.sin((tw - twClonk) * 22) : 0;
    if (Math.abs(tw - tBroke + 0.08) < 0.35) bump += 0.03 * Math.sin((tw - tBroke) * 40) * Math.exp(-Math.abs(tw - tBroke) * 6);
    S.truck.at(px, z, z - TRUCK_TOP, bump); return z;
  };
  // Dad's super-leap: over the truck, way too high, down toward the trash can at the bottom
  const tJ = w('l13', 1);
  const D0 = [293.2, -41.0], D1 = [313.0, 3.75, -9.5], TA = 6.26, DH = 16;
  const DRY = face(D0[0], D0[1], D1[0], D1[2]);
  const dadAir = (tw) => {
    const s = clamp((tw - tJ) / TA), s2 = Math.pow(s, 0.7), y0 = hillH(D0[1]);
    return { s, p: [lerp(D0[0], D1[0], s), lerp(y0, D1[1], s) + DH * 4 * s2 * (1 - s2), lerp(D0[1], D1[2], s)] };
  };
  const tLand = tJ + TA + (tGo - tFz);
  const dadFly = (S, T, faceOverride = null) => {
    const tw = Tw(T), { s, p } = dadAir(tw);
    if (s >= 1) {
      const a = T - tLand, sq = a < 0.25 ? 1 - 0.25 * Math.sin(a / 0.25 * Math.PI) : 1;
      S.put(S.dad, D1[0], D1[2] - 3.0, N, { armR: [-3.0, 0, -0.5], armL: [-3.0, 0, 0.5], legL: [0.2, 0, 0], legR: [0.1, 0, 0], head: [-0.4 * smooth(tLand + 0.4, tLand + 0.8, T), 0, 0] },
        faceOverride ?? (T > tLand + 0.4 ? 'dizzy' : 'shut'), D1[1] + 0.55);
      tip(S.dad, -1.45); S.dad.root.scale.y = (S.dad.o.scale) * sq;
      return p;
    }
    const fl = s > 0.22, ph = tw * 14;
    S.put(S.dad, p[0], p[2], DRY, fl ? { armR: [-2.6 + Math.sin(ph) * 0.9, 0, -0.7], armL: [-2.6 + Math.sin(ph + 2) * 0.9, 0, 0.7], legL: [Math.sin(ph) * 0.7, 0, 0], legR: [-Math.sin(ph) * 0.7, 0, 0] }
      : { armR: [-3.0, 0, -0.15], armL: [-3.0, 0, 0.15], legL: [0.35, 0, 0], legR: [0.15, 0, 0] }, faceOverride ?? (fl ? 'panic' : 'determined'), p[1]);
    tip(S.dad, fl ? 0.55 : 1.2);
    return p;
  };
  // the ice cream man: serving at the top, then chasing the truck down the hill
  const tChase = tBroke + 0.4;
  const iceman = (S, T) => {
    const tw = Tw(T);
    if (tw < tChase) { S.put(S.iceman, px + 4.0, -65.2, E, { armR: [-1.4, 0, 0.1] }, tw > tBroke ? 'shock' : 'happy', hillH(-65.2)); S.coneI.visible = tw < tBroke; return; }
    const z = Math.min(-9, -65.2 + 4.6 * (tw - tChase)), run = z > -9.5 ? 0 : 1;
    S.put(S.iceman, px + 5.4, z, 0, walkP(tw, 13, 0.9 * run, { armR: [-2.8, 0, -0.4], armL: [-2.8, 0, 0.4], lean: 0.2 }), 'panic', hillH(z));
  };
  // the playground: kids in the sandbox, on the spring rider, on the swing, a kid with a ball
  const tSee = 50.7;
  const kids = (S, T, { only = null } = {}) => {
    const tw = Tw(T), sc = smooth(tSee, tSee + 0.6, tw);
    const on = (k) => !only || only.includes(k);
    if (on(0)) S.put(S.k0, SAND[0] - 1.2, SAND[1] - 1.2, N + 0.2, SIT({ armR: [-1.0 - 0.5 * Math.sin(tw * 6) * (1 - sc) - 1.8 * sc, 0, 0.35 * sc], armL: [-0.5 - 2.2 * sc, 0, -0.35 * sc], head: [-0.25 * sc, 0, 0] }), sc > 0.5 ? 'scream' : 'happy', -0.15);
    if (on(1)) S.put(S.k1, SAND[0] + 1.6, SAND[1] - 0.2, N - 0.3, SIT({ armR: [-0.7 - 2.1 * sc, 0, 0.3 * sc], armL: [-0.9 + 0.3 * Math.sin(tw * 5) * (1 - sc) - 1.7 * sc, 0, -0.3 * sc], head: [-0.25 * sc, 0, 0] }), sc > 0.5 ? 'panic' : 'laugh', -0.15);
    if (on(2)) { const rk = 0.22 * Math.sin(tw * 5) * (1 - sc * 0.8); S.spring.rotation.y = N; S.spring.horse.rotation.x = rk;
      S.put(S.k2, SPRING[0], SPRING[1] + 0.2, N, SIT({ armR: [-1.3 - 1.4 * sc, 0, 0.2], armL: [-1.3 - 1.4 * sc, 0, -0.2] }), sc > 0.5 ? 'scream' : 'laugh', 3.45 - 0.68 + rk * 0.3); }
    if (on(3)) {
      const th = 0.85 * Math.sin(2.1 * (tw - tFz) + Math.PI / 2) * (1 - 0.2 * sc), sw = S.swing.swings[1]; sw.rotation.x = th; S.swing.swings[0].rotation.x = 0.06 * Math.sin(tw * 2.1);
      const sy = 7.8 - 5.6 * Math.cos(th) + 0.13, sz = SWING[1] - 5.6 * Math.sin(th);
      S.put(S.k3, SWING[0] + 2.4, sz + 0.25, N, SIT({ armR: [-2.6 - th * 0.3, 0, -0.1], armL: [-2.6 - th * 0.3, 0, 0.1] }), sc > 0.5 ? 'shock' : 'laugh', sy - 0.68);
      tip(S.k3, -th, 0);
    }
    if (on(4)) {
      const bx = SAND[0] + 6.2, bz = SAND[1] - 1.8;
      S.put(S.k4, bx, bz, W + 0.5, { armR: [-2.2 - 0.6 * sc, 0, 0.3], armL: [-2.2 - 0.6 * sc, 0, -0.3] }, sc > 0.5 ? 'panic' : 'happy');
      const by = 3.6 + 4.2 * Math.abs(Math.sin(1.45 * (tw - tFz) + Math.PI / 2));
      S.ball.visible = true; S.ball.position.set(bx - 0.9, by, bz + 0.6);
    }
  };
  const birds = (S, T, { n = 9 } = {}) => {
    const tw = Tw(T);
    S.birds.forEach((b, k) => {
      if (k >= n) { b.visible = false; return; }
      b.visible = true;
      b.position.set(352 - 3.4 * (tw - 40) - k * 2.4 - (k % 2) * 1.3, 15.5 + (k % 3) * 1.6 + 0.5 * Math.sin(tw * 2 + k), -1.5 + (k % 4) * 1.8);
      b.rotation.set(0, W + 0.1 * Math.sin(k), 0.1 * Math.sin(tw * 3 + k)); b.flap(tw * 17 + k * 1.3); b.scale.setScalar(1.3);
    });
  };
  // Sam and Poppy (in the stroller) by the playground fence, watching
  const STR = [287.0, 0.8], SRY = 2.55;
  const pop0 = STROLLER_SEAT + 0.1 - 1.36 * 0.34;
  const stroll = (S, x, z, ry, face = 'smile', pose = {}, y = 0) => {
    S.stroller.visible = true; S.stroller.position.set(x, y, z); S.stroller.rotation.set(0, ry, 0);
    const [qx, qz] = at([x, z], ry, 0, -0.3);
    S.put(S.poppy, qx, qz, ry, SIT({ armR: [-0.4, 0, -0.2], armL: [-0.4, 0, 0.2], ...pose }), face, pop0 + y);
  };
  const holdFinger = { armR: [-1.0, 0, -0.95] };                    // Poppy's hand up to Sam's (he stands at her right)
  const samBy = (S, T, face = 'smile', pose = {}, x = STR[0], z = STR[1], ry = SRY) => {
    const [sx, sz] = at([x, z], ry, 1.55, -0.55);
    S.put(S.sam, sx, sz, ry, { armL: [-0.7, 0, 0.75], ...pose }, face);
  };

  // ======================= THE RULE =======================
  // a camera at distance d from point h, at angle a off the facing direction ry (0 = straight in front), dy above
  const orb = (h, ry, d, a = 0, dy = 0) => [h[0] + Math.sin(ry + a) * d, h[1] + dy, h[2] + Math.cos(ry + a) * d];
  // 1. "In this town, the first word you ever say...": a baby in a stroller points: BALL!
  const tBall = 1.32, tPow = w('l01', 9) - 0.05, tB1 = 2.15;
  const BX0 = BALLW - 3, BZ = -9.4;
  add(0, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(BALLW, -10);
    const x = BX0 + 0.9 * Math.min(T, 1.2);
    S.stroller2.visible = true; S.stroller2.hood.visible = false; S.stroller2.position.set(x, WALK, BZ); S.stroller2.rotation.set(0, E, 0);
    const pt = smooth(0.9, 1.2, T), pw = smooth(tPow, tPow + 0.3, T);
    const [bx, bz] = at([x, BZ], E, 0, -0.3);
    S.put(S.baby, bx, bz, E, SIT({ armR: [-0.4 - 1.9 * pt, 0, -0.15], armL: [-0.4 - 2.2 * pw, 0, 0.3 * pw], head: [0, 0.35 * pt * (1 - pw), 0] }), T > tBall - 0.05 ? (T > tPow ? 'starry' : 'gasp') : 'happy', pop0 + WALK);
    S.put(S.bmom, x - 3.4, BZ, E, walkP(T, 6, 0.4 * (1 - pt), { armR: [-1.2, 0, 0.15], armL: [-1.2, 0, -0.15] }), T > tPow ? 'shock' : 'smile', WALK);
    const hb = head(S, S.baby);
    if (T > tBall) S.word('BALL!', [hb[0] + 0.2, hb[1] + 1.0, hb[2]], T, tBall, { size: 0.7, dur: 0.9, rise: 0.2 });
    if (T > tPow) { S.glow([hb[0], hb[1] - 0.5, hb[2]], 3.2 * smooth(tPow, tPow + 0.2, T), 0.7, 0, 0x8fe0ff); S.stars(hb, T, tPow, { cnt: 12, spread: 1.6, size: 0.45, dur: 0.8, seed: 3 }); }
    cam(C, T, u, orb(hb, E, 7.6, -0.35, 1.2), orb(hb, E, 6.6, -0.3, 1.0), [hb[0] - 0.6, hb[1] - 0.2, hb[2]], [hb[0] - 0.5, hb[1] - 0.1, hb[2]], 46, 0.01);
  }, { chip: 'YOUR FIRST WORD = YOUR SUPERPOWER ⚡' });
  // 2. "...becomes your superpower.": BOING: the baby bounces off down the sidewalk like a ball; his mom runs after him
  add(tB1 - 0.1, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(BALLW + 6, -10);
    const x0 = BX0 + 0.9 * 1.2;
    S.stroller2.visible = true; S.stroller2.hood.visible = false; S.stroller2.position.set(x0, WALK, BZ); S.stroller2.rotation.set(0, E, 0);
    const a = Math.max(0, T - tB1), HOP = 0.6, k = Math.floor(a / HOP), f = (a % HOP) / HOP;
    const hx = x0 + (k + f) * 3.2, hy = WALK + pop0 + 0.4 + (k === 0 ? 3.4 : 2.8) * 4 * f * (1 - f);
    const sq = f < 0.14 && k > 0 ? 1 - 0.35 * Math.sin(f / 0.14 * Math.PI) : 1;
    S.put(S.baby, hx, BZ, E, SIT({ armL: [-2.4, 0, 0.4], armR: [-2.4, 0, -0.4] }), 'laugh', hy);
    tip(S.baby, -a * 9, 0); S.baby.root.scale.set(0.34 * (2 - sq), 0.34 * sq, 0.34 * (2 - sq));
    for (let j = 1; j <= 4; j++) if (T > tB1 + j * HOP) S.word('BOING!', [x0 + j * 3.2, WALK + 2.2, BZ + 0.8], T, tB1 + j * HOP, { size: 0.6, dur: 0.5, rise: 0.6 });
    const mx = Math.min(hx - 2.6, x0 - 3.4 + Math.max(0, T - tB1 - 0.15) * 4.6);
    S.put(S.bmom, mx, BZ, E, walkP(T, 12, 0.9, { armR: [-2.0, 0, 0.3], armL: [-2.0, 0, -0.3], lean: 0.15 }), 'panic', WALK);
    const cx = lerp(mx, hx, 0.5);
    cam(C, T, u, [cx, 4.4, BZ + 15.5], [cx + 0.4, 4.4, BZ + 15.0], [cx, 4.2, BZ], [cx + 0.4, 4.2, BZ], 46, 0.01);
  }, { chip: 'YOUR FIRST WORD = YOUR SUPERPOWER ⚡' });
  // 3. "My dad's first word was car. So now he can lift one.": Dad, coffee in one hand, the car in the other
  const tL0 = w('l02', 10) - 0.4, tL1 = tL0 + 0.55;
  add(ls('l02') - 0.15, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(DRIVE[0], DRIVE[1]);
    const lk = easeOut(smooth(tL0, tL1, T)), turn = smooth(tL1 + 0.1, tL1 + 0.6, T);
    const sip = Math.max(0, Math.sin(clamp((T - 4.3) / 1.0) * Math.PI));
    const dx = 12.0, dz = -16.6, ry = lerp(E, 0.5, turn);
    const crouch = Math.sin(clamp((T - tL0 + 0.25) / 0.6) * Math.PI) * 0.35;
    S.put(S.dad, dx, dz, ry, { armR: [lerp(-0.6, -3.1, lk), 0, lerp(-0.3, -0.12, lk)], armL: [-1.9 * sip - 0.2 - 1.4 * smooth(tL1 + 0.3, tL1 + 0.7, T), 0, 0.5], bob: -crouch, lean: crouch * 0.4 }, T > tL1 ? (T > tL1 + 0.5 ? 'winkGrin' : 'proud') : 'smile');
    S.mugD.visible = true;
    const hR = S.hand(S.dad, 'R', 2.2);
    const lift = [lerp(DRIVE[0], hR[0], lk), lerp(0, hR[1] - 0.6, lk), lerp(DRIVE[1], hR[2], lk)];
    S.car.position.set(...lift); S.car.rotation.set(0, lerp(0, ry - E + 0.3, lk), 0.04 * Math.sin(T * 3) * lk);
    if (T > tL0 + 0.1) S.puff([DRIVE[0], 0.4, DRIVE[1]], T, tL0 + 0.1, { cnt: 9, dur: 0.8, size: 1.8, spread: 2.6, color: 0xeee6d8, seed: 5 });
    cam(C, T, u, [24.0, 3.2, 2.6], [23.4, 3.0, 1.6], [13.4, 6.8, -16.6], [13.2, 7.2, -16.6], 46, 0.012);
  }, { chip: "DAD'S FIRST WORD = CAR 🚗", hud: pin('OUR HOUSE', ls('l02')) });
  // 4. "Mom's first word was hot.": she opens the oven and reaches right in
  const tOv = w('l03', 4) - 0.1, tReach = w('l03', 7) - 0.15;
  const MO = [9.2, -9.4];
  add(ls('l03') - 0.12, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(KIT[0], KIT[1]);
    const op = easeOut(smooth(tOv, tOv + 0.4, T)), rc = smooth(tReach, tReach + 0.45, T);
    S.oven.door.rotation.x = op * 1.5; S.oven.glow.material.opacity = op * 0.55; S.ovenL.intensity = op * 14;
    S.put(S.mom, MO[0], MO[1], W + 0.35, { armR: [-1.3 * rc - 0.1, 0, 0.2 * rc], armL: [-1.3 * rc - 0.1, 0, -0.2 * rc], lean: 0.3 * rc }, rc > 0.5 ? 'smile' : 'happy');
    S.put(S.sam, 1.8, -5.6, face(1.8, -5.6, 5.4, -11), DOWN(), T > tReach + 0.2 ? 'shock' : 'smile');
    if (op > 0.2) S.puff([5.4, 4.6, -10.4], T, tOv + 0.2, { cnt: 8, dur: 1.4, rise: 3.5, size: 1.4, spread: 1.4, color: 0xffffff, op: 0.5, seed: 7 });
    cam(C, T, u, [0.4, 6.0, 0.6], [0.9, 5.8, -0.2], [6.2, 4.0, -10.4], null, 46, 0.01);
  }, { chip: "MOM'S FIRST WORD = HOT 🔥" });
  // 5. "She takes pizza out of the oven with her bare hands.": she turns around with the tray, no mitts, all smiles
  const MP = [8.0, -6.6];
  add(w('l03', 10) - 0.08, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(KIT[0], KIT[1]);
    S.oven.door.rotation.x = 1.5; S.oven.glow.material.opacity = 0.5; S.ovenL.intensity = 12;
    S.put(S.mom, MP[0], MP[1], 0.3, { armR: [-1.2, 0, 0.45], armL: [-1.2, 0, -0.45] }, T > w('l03', 14) ? 'proud' : 'happy');
    const hR = S.hand(S.mom, 'R', 2.0), hL = S.hand(S.mom, 'L', 2.0);
    S.pizzaT.visible = true; S.pizzaT.position.set((hR[0] + hL[0]) / 2, (hR[1] + hL[1]) / 2 + 0.05, (hR[2] + hL[2]) / 2); S.pizzaT.rotation.set(0, T * 0.2, 0);
    const pp = S.pizzaT.position;
    for (let k = 0; k < 6; k++) { const a = k * 1.05; S.puff([pp.x + Math.cos(a) * 1.0, pp.y + 0.3, pp.z + Math.sin(a) * 0.6], T, w('l03', 10) - 0.2 + k * 0.25, { cnt: 3, dur: 1.2, rise: 1.4, size: 0.6, spread: 0.3, color: 0xffffff, op: 0.35, seed: 10 + k }); }
    const hd = head(S, S.mom);
    cam(C, T, u, orb(hd, 0.3, 8.6, 0.15, -0.4), orb(hd, 0.3, 7.6, 0.12, -0.6), [hd[0], hd[1] - 1.3, hd[2]], [hd[0], hd[1] - 1.2, hd[2]], 46, 0.01);
  }, { chip: 'PIZZA, STRAIGHT OUT OF THE OVEN 🍕🙌' });
  // 6. "Grandpa's first word was loud.": Grandpa on the porch, coffee, a long breath in. Birds on the porch roof.
  const GP = [1.6, -18.7];
  const porchBirds = (S, T, t0) => S.birds.forEach((b, k) => {
    if (k > 5) { b.visible = false; return; }
    b.visible = true; const a = t0 == null ? 0 : Math.max(0, T - t0 - k * 0.04), sgn = k % 2 ? 1 : -1;
    b.position.set(-5.0 + k * 2.2 + a * 4 * sgn, 9.0 + a * 10 + a * a * 4, -16.8 - a * 6);
    b.rotation.set(-0.6 * Math.min(1, a * 3), (a > 0 ? N : 0.3 * Math.sin(k * 2.3)), 0); b.flap(a > 0 ? T * 22 + k : 0); b.scale.setScalar(1.0);
  });
  add(ls('l04') - 0.12, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(OUR[0], OUR[1] + 10);
    const br = smooth(ls('l04') + 0.6, ls('gp1') - 0.05, T);
    S.put(S.grandpa, GP[0], GP[1], 0.15, { armR: [-0.9 + 0.5 * br, 0, -0.1], armL: [-0.3, 0, 0.6 * br], lean: -0.25 * br, head: [-0.3 * br, 0, 0] }, br > 0.4 ? 'shut' : 'smile', 1.25);
    S.mugG.visible = true;
    porchBirds(S, T, null);
    cam(C, T, u, [4.6, 4.2, -7.4], [4.2, 4.6, -9.2], [1.4, 5.6, -18.6], [1.4, 6.2, -18.6], 46, 0.01);
  }, { chip: "GRANDPA'S FIRST WORD = LOUD 📢" });
  // 7. "GOOD MORNING!": the shout: rings, the birds blown off the roof, the car bounces
  const tGM = w('gp1', 0) - 0.05;
  add(ls('gp1') - 0.15, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(OUR[0], OUR[1] + 10);
    S.put(S.grandpa, GP[0], GP[1], 0.15, { armR: [-0.4, 0, -1.2], armL: [-0.4, 0, 1.2], lean: 0.2, head: [0.1, 0, 0] }, T > tGM ? 'yell' : 'shut', 1.25);
    S.mugG.visible = true;
    const hd = head(S, S.grandpa);
    for (let k = 0; k < 5; k++) { const a = T - tGM - k * 0.2; if (a > 0 && a < 0.9) (k % 2 ? S.ringB : S.ringA)([hd[0], hd[1] - 0.4, hd[2] + 1.0], 2 + a * 30, (1 - a / 0.9) * 0.6, 0, 0xfff1c0); }
    if (T > tGM) S.word('GOOD MORNING!', [hd[0], hd[1] + 2.0, hd[2] + 1.0], T, tGM, { size: 0.8, dur: 1.2, rise: 0.2 });
    porchBirds(S, T, tGM + 0.05);
    const sh = shake(T, tGM, 0.3, 1.0);
    if (T > tGM) S.leaves([16, 12, -40], T, tGM + 0.15, { cnt: 30, dur: 1.2, speed: 6, up: 3, g: 4, size: 1.2, seed: 6, dir: [0, 0, -1], drag: 1.2 });
    cam(C, T, u, [3.4, 4.0, -6.2], [3.1, 4.2, -7.0], [1.2, 6.6, -18.6], null, 46, 0.01 + sh, ease, sh * 0.3 * Math.sin(T * 40));
  }, { chip: 'GOOD MORNING!!! 📢', hud: pin('6:30 AM', ls('gp1')) });
  // 8. "That's why we don't need an alarm clock.": Sam, launched out of bed by the shout, lands sitting up, eyes wide
  const tUp = ls('l05') - 0.05;
  add(ls('l05') - 0.12, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(BED[0], BED[1]);
    const k = clamp((T - tUp) / 0.8);
    const p0 = [BED[0] - 4, 3.2, -4.4], p1 = [BED[0] - 4, seatY(2.6, 0.72), -6.4];
    const y = lerp(p0[1], p1[1], k) + 4.0 * 4 * k * (1 - k);
    const r = -Math.PI / 2 * (1 - smooth(0.0, 0.75, k));
    S.put(S.samPJ, lerp(p0[0], p1[0], k), lerp(p0[2], p1[2], k), 0, k > 0.7 ? SIT({ armR: [-0.3, 0, -0.5], armL: [-0.3, 0, 0.5] }) : { armR: [-0.5 - 2.2 * k, 0, -0.6 * k], armL: [-0.5 - 2.2 * k, 0, 0.6 * k], legL: [-0.4 * k, 0, 0], legR: [-0.2 * k, 0, 0] }, k <= 0 ? 'sleep' : k < 1 ? 'scream' : (T > tUp + 1.4 ? 'dizzy' : 'stare'), y);
    tip(S.samPJ, r, 0);
    const bk = clamp((T - tUp) / 0.5);
    S.blanket.position.set(-0.4 * bk, Math.min(11.0, 2.7 + 16 * bk), 1.4 - bk * 0.8); S.blanket.rotation.set(0.25 * bk, 0.3 * bk, 0.15 * bk);
    if (T > tUp) S.word('WHOA!', [BED[0] - 3.2, 7.2, -5.0], T, tUp + 0.1, { size: 0.7, dur: 0.8, rise: 0.2 });
    cam(C, T, u, [BED[0] + 2.2, 5.8, 4.0], [BED[0] + 1.6, 5.4, 3.0], [BED[0] - 3.0, 4.6, -6.0], [BED[0] - 3.0, 4.2, -6.2], 46, 0.01 + shake(T, tUp, 0.12, 0.5));
  }, { chip: "THAT'S WHY WE DON'T NEED AN ALARM ⏰", hud: pin('MY ROOM', ls('l05')) });
  // 9. "And the kid next door? His first word was burp.": he finishes his soda... BUUURP
  const tBurp = w('l06', 9) + 0.08, KX = [NEXT[0] - 3.5, -14.6];
  add(ls('l06') - 0.06, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(NEXT[0], NEXT[1] + 8);
    const dr = smooth(ls('l06') + 0.3, ls('l06') + 0.6, T) * (1 - smooth(tBurp - 0.5, tBurp - 0.25, T)), b = smooth(tBurp - 0.05, tBurp + 0.1, T) * (1 - smooth(tBurp + 0.8, tBurp + 1.1, T));
    S.put(S.burp, KX[0], KX[1], 0.1, { armR: [-0.5 - 1.8 * dr, 0, 0.55 * dr], armL: [-0.2 - 0.5 * b, 0, 0.3 * b], lean: -0.35 * b, head: [-0.35 * dr - 0.4 * b, 0, 0] }, b > 0.2 ? 'yell' : T > tBurp + 1.0 ? 'proud' : dr > 0.3 ? 'shut' : 'smile');
    S.soda.visible = true;
    const hd = head(S, S.burp);
    if (T < tBurp) { S.capH.visible = true; } else {
      const a = T - tBurp; S.cap.visible = true; S.cap.position.set(hd[0] - 1.4 * a, Math.max(0.1, hd[1] + 0.9 + 8 * a - 9 * a * a), hd[2] - 1.6 * a); S.cap.rotation.set(a * 9, a * 4, a * 6);
      for (let k = 0; k < 3; k++) { const q = a - k * 0.15; if (q > 0 && q < 0.8) (k % 2 ? S.ringB : S.ringA)([hd[0], hd[1] - 0.3, hd[2] + 0.8], 1.5 + q * 24, (1 - q / 0.8) * 0.4, 0, 0xb8f07a); }
      S.word('BUUURP!', [hd[0] + 0.2, hd[1] + 1.2, hd[2] + 0.6], T, tBurp, { size: 0.75, dur: 1.2, rise: 0.2 });
      S.leaves([NEXT[0] - 6.5, 8.5, -16], T, tBurp + 0.1, { cnt: 40, dur: 1.4, speed: 7, up: 4, g: 5, size: 1.3, seed: 8, dir: [-1, 0, -0.3], drag: 1.0 });
      S.nextTree.rotation.z = 0.12 * Math.sin(a * 30) * Math.exp(-a * 3);
    }
    cam(C, T, u, orb(hd, 0.1, 10.0, 0.25, -0.8), orb(hd, 0.1, 9.2, 0.22, -0.9), [hd[0] - 0.3, hd[1] - 1.0, hd[2]], null, 46, 0.01 + shake(T, tBurp, 0.18, 0.8));
  }, { chip: 'THE KID NEXT DOOR = BURP 🤢', hud: pin('NEXT DOOR', ls('l06')) });

  // ======================= POPPY =======================
  const CRY = 0.5;
  const CL = (ox, oz) => at(HCHAIR, CRY, ox, oz);
  const PY = HC_SEAT + 0.1 - 1.36 * 0.34;
  const poppyChair = (S, T, face = 'happy', pose = {}) => { const [x, z] = CL(0, -0.25); S.put(S.poppy, x, z, CRY, SIT({ armR: [-0.9, 0, -0.2], armL: [-0.9, 0, 0.2], ...pose }), face, PY); S.bib.visible = true; };
  const SPOT = { dad: [-2.8, 3.2], mom: [2.8, 3.1], grandpa: [0.1, 4.5], sam: [4.0, 0.4] };
  const famPut = (S, who, pose, f, spot = SPOT[who]) => {
    const [cx, cz] = CL(...spot), [tx, tz] = CL(0, 0);
    S.put(S[who], cx, cz, face(cx, cz, tx, tz), pose, f);
  };
  // 10. "My baby sister Poppy is eleven months old...": Poppy in her high chair, banging her spoon
  add(ls('l07') - 0.25, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(KIT[0], KIT[1]);
    const bang = Math.max(0, Math.sin(T * 7)) * smooth(ls('l07'), ls('l07') + 0.3, T);
    poppyChair(S, T, Math.sin(T * 3) > 0.3 ? 'laugh' : 'happy', { armR: [-1.3 - bang * 0.6, 0, -0.2], armL: [-0.9, 0, 0.3] });
    const hd = head(S, S.poppy);
    cam(C, T, u, orb(hd, CRY, 5.4, -0.25, 1.0), orb(hd, CRY, 4.4, -0.2, 0.7), [hd[0], hd[1] - 0.7, hd[2]], [hd[0], hd[1] - 0.6, hd[2]], 46, 0.008);
  }, { chip: 'MY BABY SISTER POPPY 👶', hud: pin('OUR KITCHEN', ls('l07')) });
  // 11. "...and she hasn't said a single word.": close: she just blinks at us
  add(w('l07', 8) - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(KIT[0], KIT[1]);
    poppyChair(S, T, (T % 1.7) < 0.12 ? 'shut' : 'sweet', { head: [0, 0, 0.25 * Math.sin(T * 1.5)] });
    const hd = head(S, S.poppy);
    cam(C, T, u, orb(hd, CRY, 3.0, 0.1, 0.25), orb(hd, CRY, 2.6, 0.08, 0.2), [hd[0], hd[1] - 0.25, hd[2]], null, 46, 0.006);
  }, { chip: "SHE HASN'T SAID A SINGLE WORD 🤐" });
  // 12. "So everybody's trying to get her to say a good one.": over Poppy's head: the whole family leaning in
  add(ls('l08') - 0.15, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(KIT[0], KIT[1]);
    poppyChair(S, T, 'stare');
    const bob = (ph) => Math.sin(T * 5 + ph) * 0.06;
    famPut(S, 'dad', { lean: 0.45 + bob(0), armR: [-0.7, 0, -0.2], armL: [-0.7, 0, 0.2] }, 'grin', [-2.1, 3.5]);
    famPut(S, 'mom', { lean: 0.4 + bob(1), armR: [-0.9, 0, -0.3], armL: [-0.9, 0, 0.3] }, 'happy', [2.1, 3.5]);
    famPut(S, 'grandpa', { lean: 0.45 + bob(2), armR: [-0.5, 0, -0.2] }, 'grin', [0.0, 4.6]);
    famPut(S, 'sam', { lean: 0.25, armL: [-0.6, 0, 0.2] }, 'smile', [1.15, 2.2]);
    const [lx, lz] = CL(0.0, 3.6), [c0x, c0z] = CL(0.9, -5.4), [c1x, c1z] = CL(0.8, -4.9);
    cam(C, T, u, [c0x, 8.0, c0z], [c1x, 7.9, c1z], [lx, 4.7, lz], [lx, 4.9, lz], 50, 0.008);
  }, { chip: 'EVERYBODY WANTS A GOOD ONE 🙏' });
  // Poppy's point of view: from her eyes, at whoever is performing for her (they step back a little to do it)
  const PERF = [0, 10.0];
  const povAt = (S, C, T, u, who) => {
    const hp = head(S, S.poppy), hw = head(S, S[who]);
    const [px0, pz0] = rot(CRY, 0, 0.45);
    cam(C, T, u, [hp[0] + px0, hp[1] - 0.05, hp[2] + pz0], [hp[0] + px0 * 1.3, hp[1] - 0.05, hp[2] + pz0 * 1.3], [hw[0], hw[1] - 2.2, hw[2]], [hw[0], hw[1] - 2.1, hw[2]], 55, 0.008);
  };
  // 13. "Say strong, Poppy! Strong!": Dad flexes
  add(ls('d1') - 0.12, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(KIT[0], KIT[1]);
    poppyChair(S, T, 'stare');
    const fl = Math.abs(Math.sin(T * 6)) * 0.35;
    famPut(S, 'dad', { lean: 0.1, armR: [-0.2, 0, -2.2 - fl], armL: [-0.2, 0, 2.2 + fl] }, talk(T, 'd1', 'grin', 'determined'), PERF);
    if (T > w('d1', 3)) S.word('STRONG!', S.headTop(S.dad, 1.6), T, w('d1', 3), { size: 0.7, dur: 0.8, rise: 0.3 });
    povAt(S, C, T, u, 'dad');
  }, { chip: 'DAD: "SAY STRONG!" 💪' });
  // 14. "Say fly! You could fly!": Mom flaps
  add(ls('m1') - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(KIT[0], KIT[1]);
    poppyChair(S, T, 'stare');
    const fl = Math.sin(T * 13) * 0.55;
    famPut(S, 'mom', { lean: 0.15, armR: [0, 0, -1.1 - fl], armL: [0, 0, 1.1 + fl], bob: Math.abs(Math.sin(T * 6.5)) * 0.25 }, talk(T, 'm1', 'happy', 'smile'), PERF);
    if (T > w('m1', 1)) S.word('FLY!', S.headTop(S.mom, 1.6), T, w('m1', 1), { size: 0.7, dur: 0.8, rise: 0.3 });
    povAt(S, C, T, u, 'mom');
  }, { chip: 'MOM: "SAY FLY!" 🕊️' });
  // 15. "Say MONEY!": Grandpa waves a dollar
  add(ls('g1') - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(KIT[0], KIT[1]);
    poppyChair(S, T, 'stare');
    famPut(S, 'grandpa', { lean: 0.3, armR: [-1.6 + Math.sin(T * 16) * 0.25, 0, -0.3 + Math.sin(T * 16) * 0.2] }, talk(T, 'g1', 'grin', 'grin'), PERF);
    S.bill.visible = true;
    if (T > w('g1', 1)) S.word('MONEY!', S.headTop(S.grandpa, 1.6), T, w('g1', 1), { size: 0.7, dur: 0.8, rise: 0.3 });
    povAt(S, C, T, u, 'grandpa');
  }, { chip: 'GRANDPA: "SAY MONEY!" 💰' });
  // 16. "I just wanted her to say my name.": Sam, quiet, at the side
  add(ls('l09') - 0.15, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(KIT[0], KIT[1]);
    poppyChair(S, T, 'stare');
    famPut(S, 'sam', { lean: 0.1, armL: [-0.9, 0, 0.3], armR: [-0.2, 0, -0.1], head: [0.15, 0, 0.1] }, 'shy', [3.6, 1.2]);
    const hs = head(S, S.sam), ry = S.sam.root.rotation.y;
    cam(C, T, u, orb(hs, ry, 8.0, 0.75, 0.6), orb(hs, ry, 7.2, 0.7, 0.5), [hs[0], hs[1] - 1.0, hs[2]], null, 46, 0.006);
  }, { chip: 'I JUST WANTED HER TO SAY MY NAME 💛' });
  // 17. "But Poppy just looked at everybody...": she looks left, right... at us
  add(ls('l10') - 0.12, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(KIT[0], KIT[1]);
    const a = T - ls('l10'), look = a < 0.7 ? 0.7 * smooth(0, 0.3, a) : a < 1.4 ? 0.7 - 1.4 * smooth(0.7, 1.0, a) : -0.7 + 0.7 * smooth(1.4, 1.7, a);
    poppyChair(S, T, 'stare', { head: [0, look, 0] });
    const hd = head(S, S.poppy);
    cam(C, T, u, orb(hd, CRY, 3.1, 0, 0.2), orb(hd, CRY, 2.6, 0, 0.15), [hd[0], hd[1] - 0.2, hd[2]], null, 46, 0.006);
  }, { chip: 'SHE LOOKED AT EVERYBODY... 👀' });
  // 18. "...and blew a raspberry.": PFFFBT! everybody gets sprayed
  const tRas = w('l10', 9) - 0.05;
  add(w('l10', 7) - 0.12, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(KIT[0], KIT[1]);
    const r = T > tRas && T < tRas + 0.9;
    poppyChair(S, T, r ? 'kiss' : T > tRas ? 'laugh' : 'stare', { head: [r ? Math.sin(T * 40) * 0.05 : 0, 0, 0] });
    const hit = smooth(tRas + 0.1, tRas + 0.3, T);
    famPut(S, 'dad', { lean: 0.4 - 0.5 * hit, armR: [-2.4 * hit, 0, 0.6 * hit], armL: [-0.5, 0, 0.2] }, hit > 0.3 ? 'shut' : 'grin');
    famPut(S, 'mom', { lean: 0.35 - 0.45 * hit, armR: [-0.6, 0, -0.2], armL: [-2.3 * hit, 0, -0.6 * hit] }, hit > 0.3 ? 'shut' : 'happy');
    famPut(S, 'grandpa', { lean: 0.4 - 0.5 * hit, armR: [-2.3 * hit, 0, 0.5 * hit] }, hit > 0.3 ? 'nervous' : 'grin');
    const hp = head(S, S.poppy, -0.35), [fx, fz] = rot(CRY, 0, 1);
    if (T > tRas) {
      for (let k = 0; k < 3; k++) S.spit([hp[0] + fx * 0.45, hp[1] - 0.25, hp[2] + fz * 0.45], T, tRas + k * 0.12, { cnt: 9, dur: 0.55, speed: 6, up: 2.0, g: 6, size: 0.42, seed: 3 + k, dir: [fx, 0, fz] });
      { const [sx2, sz2] = rot(CRY, 1, 0); S.word('PFFFBT!', [hp[0] + fx * 0.8 - sx2 * 0.55, hp[1] + 0.4, hp[2] + fz * 0.8 - sz2 * 0.55], T, tRas, { size: 0.3, dur: 1.0, rise: 0.12 }); }
    }
    const [lx, lz] = CL(0.4, 2.2);
    cam(C, T, u, orb(hp, CRY, 3.9, -0.32, 0.55), orb(hp, CRY, 3.5, -0.3, 0.5), [hp[0], hp[1] - 0.35, hp[2]], null, 50, 0.008 + shake(T, tRas, 0.05, 0.4));
  }, { chip: '...AND BLEW A RASPBERRY 😛' });

  // ======================= THE PARK =======================
  const park = (S, T, { noKids = false, noBirds = false } = {}) => {
    S.light(px, -10);
    S.frz(frz(T));
    truck(S, T);
    if (!noKids) kids(S, T);
    if (!noBirds) birds(S, T);
  };
  // 19. "Then, at the park on Sunday,": the playground in front; the hill; the ice cream truck way up at the top
  add(ls('l11') - 0.12, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); park(S, T);
    iceman(S, T);
    cam(C, T, u, [px - 8.0, 11.5, 31], [px - 7.0, 10.8, 28.5], [px + 1.5, 7.6, -30], [px + 1.0, 8.2, -34], 46, 0.01);
  }, { chip: 'THE PARK, ON SUNDAY 🌳', hud: pin('THE PARK', ls('l11')) });
  // 20. "the ice cream truck's...": at the top: cones for everybody
  add(w('l11', 7) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); park(S, T, { noKids: true });
    iceman(S, T); S.coneI.visible = true;
    S.put(S.p0, px + 7.4, -64.0, W + 0.2, { armR: [-1.3, 0, 0.1] }, 'happy', hillH(-64));
    S.put(S.p1, px + 8.4, -66.8, W - 0.3, DOWN(), 'smile', hillH(-66.8));
    const y = hillH(-64);
    cam(C, T, u, [px + 6.2, y + 4.2, -51.0], [px + 6.0, y + 4.0, -52.0], [px + 5.0, y + 3.2, -65.5], null, 46, 0.01);
  }, { chip: 'THE ICE CREAM TRUCK 🍦🚚' });
  // 21. "...brakes broke.": SNAP! and it starts to roll
  const tSnap = w('l11', 11) - 0.02;
  add(w('l11', 10) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); park(S, T, { noKids: true, noBirds: true });
    iceman(S, T);
    S.put(S.p0, px + 7.4, -64.0, W + 0.2, { armR: [-1.3, 0, 0.1] }, T > tSnap ? 'shock' : 'happy', hillH(-64));
    const z = truckZ(Tw(T)), y = hillH(z - 3.6);
    const wp = [px - 2.6, y + 1.1, z - 3.6];
    if (T > tSnap) {
      S.word('SNAP!', [wp[0] - 0.4, wp[1] + 2.4, wp[2] + 0.6], T, tSnap, { size: 0.9, dur: 0.8, rise: 0.3 });
      S.bolts([wp[0] - 0.4, wp[1], wp[2]], T, tSnap, { cnt: 6, dur: 1.0, speed: 5, up: 6, g: 16, size: 1.4, seed: 4, dir: [-1, 0, 0.4] });
      S.puff([wp[0] - 0.5, wp[1] - 0.6, wp[2]], T, tSnap, { cnt: 7, dur: 0.6, size: 1.0, spread: 1.0, color: 0xd8d2c6, seed: 2 });
    }
    const cy = hillH(-55);
    cam(C, T, u, [px - 13.0, cy + 5.0, -49.5], [px - 12.4, cy + 4.8, -50.2], [px - 1.2, hillH(-64) + 3.0, -63.5], null, 46, 0.01 + shake(T, tSnap, 0.12, 0.5));
  }, { chip: 'THE BRAKES BROKE 💥' });
  // 22. "It rolled down the hill,": cones flying out of the window, the ice cream man running after it
  add(ls('l12') - 0.05, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); park(S, T, { noKids: true });
    iceman(S, T);
    const z = truckZ(Tw(T)), y = hillH(z);
    for (let k = 0; k < 6; k++) { const a = T - (ls('l12') - 0.1 + k * 0.2); const c = S.cones[k]; if (a < 0) continue; c.visible = true;
      const cz = z - 1.0 - a * 2.0, gy = hillH(cz) + 0.4;
      c.position.set(px + 2.8 + a * (2.6 + k * 0.5), Math.max(gy, y + 4.6 + 5 * a - 9 * a * a), cz); c.rotation.set(a * 7, a * 3, a * 5); }
    if (T > ls('l12') + 0.4) S.word('COME BACK!', S.headTop(S.iceman, 1.6), T, ls('l12') + 0.4, { size: 0.65, dur: 1.2, rise: 0.3 });
    const cz = z + 17, cy = hillH(cz) + 3.0;
    cam(C, T, u, [px - 1.8, cy, cz], [px - 1.6, cy - 0.2, cz - 0.8], [px + 1.6, y + 3.6, z - 3], null, 46, 0.03);
  }, { chip: 'IT ROLLED DOWN THE HILL 😱' });
  // 23. "...right toward the playground.": from the sandbox: the kids are still playing; the truck is coming
  add(w('l12', 5) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); park(S, T);
    cam(C, T, u, [px + 2.4, 2.5, 17.5], [px + 2.2, 2.4, 16.9], [px, 7.2, -40], [px, 6.8, -36], 36, 0.01);
  }, { chip: 'RIGHT TOWARD THE PLAYGROUND 🛝' });
  // 24. "I got it!": Dad, by the road, crouched, heroic, facing the truck
  const DRY0 = face(D0[0], D0[1], px, D0[1] - 14);
  add(ls('d2') - 0.12, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); park(S, T, { noKids: true });
    const y = hillH(D0[1]);
    S.put(S.dad, D0[0], D0[1], DRY0, { armR: [-0.9, 0, -0.5], armL: [-0.9, 0, 0.5], bob: -0.45, lean: 0.35 }, talk(T, 'd2', 'yell', 'determined'), y);
    const hd = head(S, S.dad);
    if (T > w('d2', 0)) S.word('I GOT IT!', [hd[0], hd[1] + 1.6, hd[2]], T, w('d2', 0), { size: 0.7, dur: 1.0, rise: 0.3 });
    cam(C, T, u, orb(hd, DRY0, 8.0, 0.4, -1.6), orb(hd, DRY0, 7.2, 0.35, -1.7), [hd[0], hd[1] - 1.6, hd[2]], null, 46, 0.012);
  }, { chip: 'DAD: "I GOT IT!" 💪' });
  // 25. "Dad jumped.": up he goes, superhero-style
  add(w('l13', 0) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); park(S, T, { noKids: true });
    const y0 = hillH(D0[1]);
    let p = [D0[0], y0, D0[1]];
    if (Tw(T) < tJ) S.put(S.dad, D0[0], D0[1], DRY0, { armR: [-0.6, 0, -0.5], armL: [-0.6, 0, 0.5], bob: -0.55, lean: 0.5 }, 'determined', y0);
    else p = dadFly(S, T, 'yell');
    if (T > tJ) S.puff([D0[0], y0 + 0.2, D0[1]], T, tJ, { cnt: 9, dur: 0.6, size: 1.6, spread: 2.0, color: 0xe8e0c8, seed: 4 });
    const k = smooth(tJ, tJ + 0.25, T);
    const hd = head(S, S.dad), m = [(p[0] + hd[0]) / 2, (p[1] + hd[1]) / 2, (p[2] + hd[2]) / 2];
    cam(C, T, u, [D0[0] - 10.5, y0 + 2.4 + 0.6 * (m[1] - y0 - 3.4) * k, D0[1] + 10.0], null, [lerp(D0[0] + 0.5, m[0], k), lerp(y0 + 3.4, m[1], k), lerp(D0[1], m[2], k)], null, 50, 0.012, (x) => x);
  }, { chip: 'DAD JUMPED... 🦘' });
  // 26. "Dad missed.": way too high: the truck rolls on underneath him
  add(w('l13', 2) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); park(S, T, { noKids: true });
    const p = dadFly(S, T), hd = head(S, S.dad), m = [(p[0] + hd[0]) / 2, (p[1] + hd[1]) / 2, (p[2] + hd[2]) / 2];
    cam(C, T, u, [m[0] - 11.0, m[1] - 2.2, m[2] + 12.0], null, [m[0], m[1] - 1.6, m[2]], null, 50, 0.012);
  }, { chip: '...DAD MISSED ❌' });
  // 27. "And then Poppy pointed at the truck,": Poppy, holding Sam's finger, points
  const tPt = w('l14', 3) - 0.1;
  add(ls('l14') - 0.08, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); park(S, T, { noBirds: true });
    const pt = easeOut(smooth(tPt, tPt + 0.35, T));
    stroll(S, STR[0], STR[1], SRY, pt > 0.5 ? 'determined' : 'stare', { armL: [-0.4 - 1.1 * pt, 0.0, 0.1 + 0.8 * pt], ...holdFinger });
    samBy(S, T, 'scared', {});
    const hp = head(S, S.poppy), hs = head(S, S.sam), mid = [lerp(hp[0], hs[0], 0.4), lerp(hp[1], hs[1], 0.5), lerp(hp[2], hs[2], 0.4)];
    cam(C, T, u, orb(mid, SRY, 12.5, -0.3, 1.2), orb(mid, SRY, 11.4, -0.28, 1.1), [mid[0], mid[1] - 0.9, mid[2]], null, 46, 0.008);
  }, { chip: 'POPPY POINTED AT THE TRUCK 👉' });
  // 28. "...and said her very...": the truck, huge now, right behind the kids; they scream
  add(w('l14', 7) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); park(S, T);
    if (T > tSee + 0.3) S.word('AAAH!', S.headTop(S.k1, 1.6), T, tSee + 0.3, { size: 0.6, dur: 1.4, rise: 0.3 });
    cam(C, T, u, [px + 0.8, 4.6, SAND[1] + 10.5], [px + 0.7, 4.5, SAND[1] + 9.9], [px, 4.0, -16], [px, 4.4, -12], 30, 0.03);
  }, { chip: 'IT WAS COMING RIGHT AT THEM 😱' });
  // 29. "...first word.": Poppy, close: a breath in
  add(w('l14', 11) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); park(S, T, { noKids: true, noBirds: true });
    stroll(S, STR[0], STR[1], SRY, 'determined', { armL: [-1.4, 0, 0.6], ...holdFinger, head: [-0.1, -0.2, 0] });
    samBy(S, T, 'scared');
    const hp = head(S, S.poppy);
    cam(C, T, u, orb(hp, SRY, 5.0, -0.9, 0.3), orb(hp, SRY, 4.3, -0.85, 0.25), [hp[0], hp[1] - 0.15, hp[2]], null, 46, 0.006);
  }, { chip: 'HER VERY FIRST WORD... 🤫' });
  // 30. "NO!": the word, the wave, and the whole world stops
  add(tNo - 0.12, 'town', FROZEN, (T, t, u, S, C, fx) => {
    S.reset(); park(S, T, { noBirds: true, noKids: true });
    stroll(S, STR[0], STR[1], SRY, T < tNo + 0.6 ? 'yell' : 'determined', { armL: [-1.45, 0, 0.55], ...holdFinger, head: [-0.15, -0.2, 0] });
    samBy(S, T, T < tNo + 0.3 ? 'scared' : 'gasp');
    const hp = head(S, S.poppy), [ffx, ffz] = rot(SRY, 0, 1), [lx, lz] = rot(SRY, -1, 0);
    S.word('NO!', [hp[0] + ffx * 0.3, hp[1] + 1.15, hp[2] + ffz * 0.3], T, tNo, { size: 0.75, dur: 1.0, rise: 0.15 });
    for (let k = 0; k < 3; k++) { const a = T - tNo - k * 0.12; if (a > 0 && a < 0.8) (k % 2 ? S.ringB : S.ringA)([hp[0], hp[1] - 0.2, hp[2]], 1 + a * 50, (1 - a / 0.8) * 0.9, 0, 0xcfe8ff); }
    fx.flash = 0.45 * Math.exp(-Math.max(0, T - tNo) * 7) * (T > tNo ? 1 : 0);
    fx.sat = lerp(1.2, 0.85, frz(T));
    cam(C, T, u, orb(hp, SRY, 4.4, -0.9, 0.3), orb(hp, SRY, 6.2, -0.9, 0.5), [hp[0], hp[1] + 0.3, hp[2]], null, 50, 0.01 + shake(T, tNo, 0.15, 0.6));
  }, { chip: 'HER FIRST WORD... 🛑' });
  // 31. "Everything stopped.": the whole park, frozen: the kids, the truck at the gate, Dad in the sky
  add(ls('l15') - 0.06, 'town', FROZEN, (T, t, u, S, C, fx) => {
    S.reset(); park(S, T);
    iceman(S, T); dadFly(S, T);
    fx.sat = 0.85;
    cam(C, T, u, [px - 13.0, 17.0, 26], [px - 12.0, 16.4, 24.5], [px + 4.0, 3.5, -4], null, 46, 0.006);
  }, { chip: 'EVERYTHING STOPPED ⏸️' });
  // 32. "The truck.": nose to nose with the kids
  add(w('l15', 2) - 0.08, 'town', FROZEN, (T, t, u, S, C, fx) => {
    S.reset(); park(S, T);
    fx.sat = 0.85;
    cam(C, T, u, [px + 4.2, 5.6, 18.0], [px + 3.8, 5.5, 17.2], [px - 0.2, 2.8, 3.0], null, 46, 0.004);
  }, { chip: 'THE TRUCK ⏸️' });
  // 33. "The birds.": stuck in the sky, mid-flap
  add(w('l15', 4) - 0.06, 'town', FROZEN, (T, t, u, S, C, fx) => {
    S.reset(); park(S, T, { noKids: true });
    fx.sat = 0.85;
    const b = S.birds[3].position;
    cam(C, T, u, [b.x - 2.0, b.y - 1.4, b.z + 8.5], [b.x - 1.2, b.y - 1.2, b.z + 8.0], [b.x + 0.4, b.y + 0.2, b.z], null, 46, 0.004);
  }, { chip: 'THE BIRDS ⏸️' });
  // 34. "Even Dad, in the middle of the air.": we drift around him
  add(w('l15', 6) - 0.08, 'town', FROZEN, (T, t, u, S, C, fx) => {
    S.reset(); park(S, T, { noKids: true });
    const p = dadFly(S, T);
    fx.sat = 0.85;
    const hd = head(S, S.dad), m = [(p[0] + hd[0]) / 2, (p[1] + hd[1]) / 2, (p[2] + hd[2]) / 2];
    const a = lerp(0.7, 0.0, ease(u)), r = 13.5;
    cam(C, T, u, [m[0] + Math.sin(a) * r, m[1] - 1.0, m[2] + Math.cos(a) * r], null, m, null, 46, 0.004);
  }, { chip: 'EVEN DAD. IN THE AIR. ⏸️' });
  // 35. "Everything except me.": Sam, in colour, looks around: the whole park is a statue
  add(ls('l16') - 0.06, 'town', FROZEN, (T, t, u, S, C, fx) => {
    S.reset(); park(S, T);
    fx.sat = 0.9;
    stroll(S, STR[0], STR[1], SRY, 'proud', { armL: [-0.6, 0, 0.2], ...holdFinger });
    const lk = Math.sin((T - ls('l16')) * 2.2) * 0.6;
    samBy(S, T, 'starry', { head: [0, lk, 0], armL: [-0.7, 0, 0.75] });
    const hs = head(S, S.sam), hp = head(S, S.poppy), mid = [lerp(hs[0], hp[0], 0.35), lerp(hs[1], hp[1], 0.4), lerp(hs[2], hp[2], 0.35)];
    cam(C, T, u, orb(mid, SRY, 8.6, 0.3, 0.8), orb(mid, SRY, 7.6, 0.25, 0.6), [mid[0], mid[1] - 0.9, mid[2]], null, 46, 0.006);
  }, { chip: 'EVERYTHING... EXCEPT ME 😳' });
  // 36. "Because Poppy was holding my finger.": her tiny hand around his finger; then up to her face
  add(w('l16', 3) - 0.1, 'town', FROZEN, (T, t, u, S, C, fx) => {
    S.reset(); park(S, T, { noKids: true, noBirds: true });
    fx.sat = 0.9;
    stroll(S, STR[0], STR[1], SRY, 'happy', { armL: [-0.5, 0, 0.2], ...holdFinger, head: [-0.2, 0.35, 0] });
    samBy(S, T, 'happy', { head: [0.45, -0.3, 0], armL: [-0.7, 0, 0.75] });
    const hR = S.hand(S.poppy, 'R', 0.7), hp = head(S, S.poppy);
    S.glow(hR, 1.4 + 0.2 * Math.sin(T * 5), 0.55, 0, 0xffe7a0);
    const k = smooth(0.3, 0.85, u);
    const tgt = lerpV(hR, [hp[0], hp[1] - 0.15, hp[2]], k);
    cam(C, T, u, orb(hR, SRY, 5.4, 0.35, 0.6), orb(hp, SRY, 4.6, 0.3, 0.5), tgt, tgt, 44, 0.004, (x) => smooth(0.25, 0.9, x));
  }, { chip: 'SHE WAS HOLDING MY FINGER 🤏' });
  // the kids, moved: k0 and k1 sit frozen on the grass by the left fence
  const SAFE = [[284.5, 10.5], [286.4, 12.6]];
  const movedKids = (S, T, n) => {
    if (n > 0) { S.put(S.k0, SAFE[0][0], SAFE[0][1], N + 0.2, SIT({ armR: [-2.8, 0, 0.35], armL: [-2.7, 0, -0.35] }), 'scream', 0.45); }
    if (n > 1) { S.put(S.k1, SAFE[1][0], SAFE[1][1], N - 0.3, SIT({ armR: [-2.8, 0, 0.3], armL: [-2.6, 0, -0.3] }), 'panic', 0.45); }
  };
  // 37. "So I moved the little kids out of the way,": he carries one under his arm, pushing the stroller with the other
  add(ls('l17') - 0.1, 'town', FROZEN, (T, t, u, S, C, fx) => {
    S.reset(); park(S, T, { noBirds: true });
    fx.sat = 0.9;
    kids(S, T, { only: [2, 3, 4] }); movedKids(S, T, 1);
    const k = clamp((T - ls('l17') + 0.1) / 1.9), x = lerp(296.0, 289.5, k), z = lerp(7.4, 10.0, k), ry = face(296, 7.4, 289.5, 10.0);
    S.stroller.visible = true; const [qx, qz] = at([x, z], ry, -0.4, 2.4); S.stroller.position.set(qx, 0, qz); S.stroller.rotation.set(0, ry, 0);
    const [ppx, ppz] = at([qx, qz], ry, 0, -0.3); S.put(S.poppy, ppx, ppz, ry, SIT({ armL: [-0.4, 0, 0.2], armR: [-3.3, 0, -0.2] }), 'laugh', pop0);
    S.put(S.sam, x, z, ry, walkP(T, 9, 0.5, { armL: [-1.25, 0, 0.1], armR: [-0.2, 0, -0.35] }), 'determined');
    const hR = S.hand(S.sam, 'R', 1.5);
    S.put(S.k1, hR[0], hR[2], ry + E, SIT({ armR: [-2.8, 0, 0.3], armL: [-2.6, 0, -0.3] }), 'panic', hR[1] - 0.3);
    tip(S.k1, 0, -1.45);
    cam(C, T, u, orb([x, 2.4, z], ry, 9.0, -0.75, 2.4), orb([x, 2.4, z], ry, 8.2, -0.7, 2.2), [x, 2.0, z], null, 46, 0.006);
  }, { chip: 'SO I MOVED THE LITTLE KIDS 🧒' });
  // 38. "...put a rock under the wheel,"
  const tRock = w('l17', 13);
  add(w('l17', 10) - 0.1, 'town', FROZEN, (T, t, u, S, C, fx) => {
    S.reset(); park(S, T, { noBirds: true });
    fx.sat = 0.9;
    kids(S, T, { only: [2, 3, 4] }); movedKids(S, T, 2);
    const set = T > tRock + 0.1;
    stroll(S, px - 9.0, 0.6, E - 0.3, 'happy', { armR: [-1.4, 0, -0.6] });
    S.put(S.sam, px - 4.4, 2.8, E + 0.25, { armR: [-1.1 - 0.3 * (1 - smooth(tRock - 0.3, tRock + 0.1, T)), 0, -0.1], armL: [-0.8, 0, 0.5], bob: -0.9, lean: 0.55 }, 'determined');
    S.rockS.visible = !set;
    if (set) { S.rock.visible = true; S.rock.position.set(px - 2.4, 0, 3.4); S.rock.rotation.set(0, 0.4, 0); }
    cam(C, T, u, [px - 9.5, 3.6, -6.5], [px - 9.0, 3.4, -6.0], [px - 3.0, 1.6, 2.6], null, 46, 0.006);
  }, { chip: 'A ROCK UNDER THE WHEEL 🪨' });
  // 39. "...and gave Dad a pillow.": a pillow on the trash can, right where he's going to land
  const tPil = w('l17', 20);
  add(w('l17', 16) - 0.1, 'town', FROZEN, (T, t, u, S, C, fx) => {
    S.reset(); park(S, T, { noKids: true, noBirds: true });
    fx.sat = 0.9;
    dadFly(S, T);
    const set = T > tPil + 0.15;
    stroll(S, D1[0] - 6.0, D1[2] + 4.2, face(D1[0] - 6.0, D1[2] + 4.2, D1[0], D1[2]), 'laugh', { armR: [-1.4, 0, -0.6] });
    S.put(S.sam, D1[0] - 2.0, D1[2] + 1.8, face(D1[0] - 2.0, D1[2] + 1.8, D1[0], D1[2]), set ? { armR: [-1.5 + Math.abs(Math.sin(T * 9)) * 0.3, 0, 0.2], armL: [-0.7, 0, 0.4] } : { armR: [-2.4, 0, 0.2], armL: [-2.4, 0, -0.2] }, set ? 'proud' : 'determined');
    S.pillowS.visible = !set;
    if (set) { S.pillow.visible = true; S.pillow.position.set(D1[0], 2.85, D1[2]); }
    cam(C, T, u, [D1[0] - 10.5, 5.6, D1[2] + 13.5], [D1[0] - 9.8, 5.8, D1[2] + 12.6], [D1[0] - 0.6, 4.6, D1[2] - 1.0], [D1[0] - 0.4, 5.0, D1[2] - 1.0], 46, 0.006);
  }, { chip: 'AND GAVE DAD A PILLOW 🛏️' });
  // 40. "Then Poppy giggled,": HEE HEE!
  const GSP = [px - 11.5, 0.6], GRY = face(GSP[0], GSP[1], px, -6);
  add(ls('l18') - 0.1, 'town', FROZEN, (T, t, u, S, C, fx) => {
    S.reset(); park(S, T, { noKids: true, noBirds: true });
    fx.sat = 0.9;
    const gg = T > tGig - 0.05;
    stroll(S, GSP[0], GSP[1], GRY, gg ? 'laugh' : 'smile', { armL: [gg ? -1.8 + Math.sin(T * 14) * 0.3 : -0.5, 0, 0.3], ...holdFinger, bob: gg ? Math.abs(Math.sin(T * 12)) * 0.12 : 0 });
    samBy(S, T, 'happy', { armL: [-0.7, 0, 0.75] }, GSP[0], GSP[1], GRY);
    const hp = head(S, S.poppy), [fx2, fz2] = rot(GRY, 0, 1);
    if (gg) { S.word('HEE HEE!', [hp[0] + fx2 * 0.8, hp[1] + 1.0, hp[2] + fz2 * 0.8], T, tGig, { size: 0.5, dur: 1.2, rise: 0.3 }); for (let k = 0; k < 4; k++) S.emo('💛', [hp[0] + fx2 * 0.5, hp[1] + 0.6, hp[2] + fz2 * 0.5], T, tGig + k * 0.25, { size: 0.45, rise: 1.4, seed: k }); }
    cam(C, T, u, orb(hp, GRY, 4.8, -0.45, 0.4), orb(hp, GRY, 4.2, -0.4, 0.3), [hp[0], hp[1] - 0.3, hp[2]], null, 46, 0.006);
  }, { chip: 'THEN POPPY GIGGLED 😆' });
  // 41. "...and everything started...": the colour floods back; the truck hits the rock: CLONK
  add(tGo - 0.08, 'town', DAY, (T, t, u, S, C, fx) => {
    S.reset(); park(S, T, { noKids: true });
    kids(S, T, { only: [2, 3, 4] }); movedKids(S, T, 2);
    for (const k of [S.k0, S.k1]) k.setFace(T > tGo + 0.3 ? 'shock' : 'scream');
    S.rock.visible = true; S.rock.position.set(px - 2.4, 0, 3.4); S.rock.rotation.set(0, 0.4, 0);
    stroll(S, GSP[0], GSP[1], GRY, 'laugh', {});
    fx.flash = 0.25 * Math.exp(-Math.max(0, T - tGo) * 6) * (T > tGo ? 1 : 0);
    fx.sat = lerp(0.9, 1.2, 1 - frz(T));
    if (T > tClonk) { S.word('CLONK!', [px - 2.0, 4.6, 4.0], T, tClonk, { size: 0.8, dur: 0.8, rise: 0.3 }); S.puff([px - 2.4, 0.6, 3.2], T, tClonk, { cnt: 6, dur: 0.5, size: 1.0, spread: 1.2, color: 0xd8d2c6, seed: 9 }); }
    cam(C, T, u, [px - 14.5, 5.6, -9.0], [px - 13.8, 5.4, -8.4], [px - 2.0, 2.6, 2.2], null, 46, 0.01 + shake(T, tClonk, 0.15, 0.5));
  }, { chip: 'AND EVERYTHING STARTED AGAIN ▶️' });
  // 42. "...again.": Dad drops the last few feet: POOF, right onto the pillow
  add(tLand - 0.16, 'town', DAY, (T, t, u, S, C, fx) => {
    S.reset(); park(S, T, { noKids: true, noBirds: true });
    S.pillow.visible = true; S.pillow.position.set(D1[0], 2.85, D1[2]);
    dadFly(S, T);
    if (T > tLand) { S.word('POOF!', [D1[0], 6.2, D1[2]], T, tLand, { size: 0.7, dur: 0.8, rise: 0.2 }); S.feathers([D1[0], 4.4, D1[2]], T, tLand, { cnt: 30, dur: 1.4, speed: 4, up: 5, g: 2.5, size: 1.4, seed: 5, drag: 1.5 }); }
    cam(C, T, u, [D1[0] + 11.0, 7.2, D1[2] + 9.5], [D1[0] + 10.2, 6.9, D1[2] + 8.8], [D1[0], 3.9, D1[2] + 0.6], null, 46, 0.01 + shake(T, tLand, 0.1, 0.4));
  }, { chip: 'POOF 🛏️' });
  // 43. "Her first word was no. She can stop anything.": Poppy, the hero of the park
  // (Dad's pillow landing plays under "Her first word was..."; the cut to Poppy lands on "no")
  add(w('l19', 4) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(px, 0); truck(S, T);
    const sx = px - 3.5, sz = 23.0, ry = 0.15;
    stroll(S, sx, sz, ry, 'proud', { armL: [-2.6, 0, 0.4], armR: [-2.6, 0, -0.4] });
    S.put(S.sam, sx + 1.9, sz - 0.6, ry, { armL: [-0.6, 0, 0.62], armR: [-2.6, 0, -0.3] }, 'laugh');
    S.kids.forEach((k, i) => { const a = Math.PI - 1.1 + i * 0.55, r = 5.0 + (i % 2) * 0.9, kx = sx + Math.sin(a) * r, kz = sz + Math.cos(a) * r; S.put(k, kx, kz, face(kx, kz, sx, sz), CHEER(T, i), i % 2 ? 'laugh' : 'happy'); });
    S.put(S.dad, sx - 4.8, sz - 2.4, face(sx - 4.8, sz - 2.4, sx, sz), { armR: [-2.9, 0, -0.2], armL: [-0.4, 0, 0.3] }, 'dizzy');
    const hp = head(S, S.poppy);
    S.glow([hp[0], hp[1] - 0.3, hp[2]], 2.6, 0.4 + 0.1 * Math.sin(T * 6), 0, 0xfff1b0);
    if (T > ls('l19') + 0.2) S.stars(hp, T, ls('l19') + 0.2, { cnt: 10, spread: 2.0, size: 0.45, dur: 1.0, seed: 6 });
    cam(C, T, u, [sx + 1.0, 2.2, sz + 10.0], [sx + 0.6, 2.4, sz + 8.8], [sx + 0.3, 3.2, sz - 1.0], null, 50, 0.008);
  }, { chip: 'HER FIRST WORD = NO 🛑' });
  // 44. "Which is great for runaway ice cream trucks.": free ice cream for everybody
  add(ls('l20') - 0.12, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(px, 0); truck(S, T);
    S.put(S.iceman, px + 4.4, -1.2, E - 0.3, { armR: [-1.4, 0, 0.1], armL: [-2.6 + Math.sin(T * 8) * 0.2, 0, 0.4] }, 'laugh');
    S.coneI.visible = true;
    const sx = px + 6.2, sz = 1.4;
    stroll(S, sx, sz, W + 0.7, 'chew', { armR: [-1.6, 0, -0.1] }); S.coneP.visible = true;
    S.put(S.sam, sx - 2.3, sz + 0.5, W + 0.9, { armL: [-0.6, 0, 0.6] }, 'laugh');
    S.put(S.k1, sx + 2.0, sz - 0.3, W + 0.6, { armR: [-1.6, 0, 0.1] }, 'chew'); S.coneK.visible = true;
    S.put(S.k3, sx + 3.9, sz + 1.3, W + 0.8, CHEER(T, 2), 'laugh');
    S.put(S.dad, sx + 3.2, sz - 2.2, W + 0.6, { armR: [-1.15, 0, 0.15], armL: [-0.3, 0, 0.3] }, 'laugh'); S.coneD.visible = true;
    cam(C, T, u, [sx - 1.6, 5.0, sz + 12.6], [sx - 1.2, 4.8, sz + 11.8], [sx + 0.9, 3.1, sz + 0.0], null, 46, 0.008);
  }, { chip: 'GREAT FOR RUNAWAY ICE CREAM TRUCKS 🍦' });
  // 45. "And terrible for bath time.": the tub, the bubbles; Mom comes with the rinse cup
  const tCup = w('l20', 10);
  const PB = [TUB[0] + 0.6, TUB[1] - 0.2], MB = [TUB[0] - 2.8, TUB[1] + 3.1];
  const bathPut = (S, T, momK, pf) => {
    S.put(S.poppy, PB[0], PB[1], 0.4, SIT({ armR: [-0.9, 0, -0.5], armL: [-0.9, 0, 0.5] }), pf, 1.25);
    S.put(S.mom, MB[0], MB[1], face(MB[0], MB[1], PB[0], PB[1]), { armR: [-2.0 - 0.5 * momK, 0, 0.15 + 0.15 * momK], armL: [-0.6, 0, 0.3], lean: 0.3 * momK, bob: -1.6 }, 'happy');
    S.cupM.visible = true;
  };
  add(w('l20', 8) - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(BATH[0], BATH[1]);
    const mk = smooth(tCup - 0.2, tCup + 0.5, T);
    bathPut(S, T, mk, T > tCup + 0.2 ? 'annoyed' : 'laugh');
    S.duck.position.y = 2.15 + Math.sin(T * 3) * 0.05;
    cam(C, T, u, [TUB[0] + 8.6, 6.0, TUB[1] + 4.6], [TUB[0] + 8.0, 5.8, TUB[1] + 4.3], [TUB[0] - 1.0, 3.2, TUB[1] + 1.3], null, 52, 0.008);
  }, { chip: 'TERRIBLE FOR BATH TIME 🛁', hud: pin('BATH TIME', w('l20', 8)) });
  // 46. "No.": everything stops: Mom, the water from the cup, the bubbles in the air. Poppy: smug.
  const tNo2 = w('r1b', 0);
  add(ls('r1b') - 0.1, 'home', HOME, (T, t, u, S, C, fx) => {
    S.reset(); S.light(BATH[0], BATH[1]);
    const fz = smooth(tNo2 + 0.05, tNo2 + 0.3, T);
    S.frz(fz); fx.sat = lerp(1.15, 0.9, fz);
    const tw = Math.min(T, tNo2 + 0.1);
    bathPut(S, T, 1, T > tNo2 - 0.05 ? (T < tNo2 + 0.5 ? 'annoyed' : 'smug') : 'annoyed');
    const c = S.hand(S.mom, 'R', 2.4), hp = head(S, S.poppy);
    const flow = smooth(ls('r1b') - 0.1, tNo2 - 0.1, tw);
    S.pour([c[0] - 0.2, c[1] - 0.1, c[2] - 0.2], [lerp(c[0], hp[0], flow), lerp(c[1], hp[1] + 0.8, flow), lerp(c[2], hp[2], flow)]);
    S.floatBubs.forEach((b, k) => { b.visible = true; b.position.set(TUB[0] - 1.0 + (k % 5) * 1.2, 3.0 + (tw * 0.6 + k * 0.37) % 3.4, TUB[1] + 0.6 + (k % 3) * 0.7); });
    S.word('NO.', [hp[0] + 0.6, hp[1] + 1.0, hp[2] + 0.6], T, tNo2, { size: 0.6, dur: 1.0, rise: 0.15 });
    const a = T - tNo2; if (a > 0 && a < 0.7) S.ringA([hp[0], hp[1], hp[2]], 1 + a * 40, (1 - a / 0.7) * 0.8, 0, 0xcfe8ff);
    cam(C, T, u, [TUB[0] + 4.8, 4.6, TUB[1] + 6.0], [TUB[0] + 4.4, 4.4, TUB[1] + 5.4], [TUB[0] - 0.2, 3.4, TUB[1] + 0.4], null, 46, 0.006);
  }, { chip: 'NO. 🛁⏸️' });

  // ======================= THE SECOND WORD =======================
  const nurs = (S, T, pf, sf, { hold = false, cheat = 0.7 } = {}) => {
    S.put(S.poppy, CRIB[0] + 0.7, CRIB[1] + 1.15, cheat, { armR: [-2.4, 0, -0.15], armL: [-2.4, 0, 0.15], bob: Math.sin(T * 3) * 0.03 }, pf, CRIB_TOP);
    S.put(S.samPJ, CRIB[0] + 1.0, CRIB[1] + 3.3, N - cheat, { armR: [hold ? -1.6 : -1.5, 0, hold ? 0.45 : 0.25], armL: [-1.5, 0, -0.25], lean: 0.2 }, sf, 1.0);
  };
  // 47. "But last night, she said her second word.": the nursery, the moon; Sam on the step stool at the crib
  add(ls('l21') - 0.12, 'nursery', NIGHT, (T, t, u, S, C) => {
    S.reset();
    nurs(S, T, 'sweet', 'sweet');
    S.mobile.rotation.y = T * 0.4;
    cam(C, T, u, [CRIB[0] + 11.5, 7.2, CRIB[1] + 2.4], [CRIB[0] + 10.6, 7.0, CRIB[1] + 2.3], [CRIB[0] + 0.7, 4.1, CRIB[1] + 2.2], null, 46, 0.006);
  }, { chip: 'LAST NIGHT, HER SECOND WORD 🌙', hud: pin('LAST NIGHT', ls('l21')) });
  // 48. "Sam.": through Sam's eyes: Poppy, through the bars
  const tSam = w('r2', 0);
  add(ls('r2') - 0.1, 'nursery', NIGHT, (T, t, u, S, C) => {
    S.reset();
    nurs(S, T, T > tSam - 0.02 && T < tSam + 0.35 ? 'softTalk' : T > tSam ? 'proud' : 'sweet', 'sweet', { cheat: 0.15 });
    S.mobile.rotation.y = T * 0.4;
    const hp = head(S, S.poppy, -0.3), hs = head(S, S.samPJ, -0.4);
    if (T > tSam + 0.1) for (let k = 0; k < 5; k++) S.emo('💛', [hp[0] + 0.3, hp[1] + 0.5, hp[2] + 0.3], T, tSam + 0.1 + k * 0.28, { size: 0.35, rise: 1.2, seed: k });
    cam(C, T, u, [hs[0] + 0.15, hs[1], hs[2] - 0.2], [hs[0] + 0.1, hs[1] - 0.05, hs[2] - 0.5], hp, null, 46, 0.004);
  }, { chip: 'HER SECOND WORD... 💛' });
  // 49. "It's not a superpower.": Sam's face, from inside the crib, over Poppy's shoulder
  add(ls('l22') - 0.25, 'nursery', NIGHT, (T, t, u, S, C) => {
    S.reset();
    nurs(S, T, 'proud', T < ls('l22') + 0.3 ? 'gasp' : 'gladCry');
    const hs = head(S, S.samPJ, -0.4), hp = head(S, S.poppy, -0.3);
    cam(C, T, u, [CRIB[0] + 4.8, 6.1, CRIB[1] - 0.3], [CRIB[0] + 4.5, 6.0, CRIB[1] - 0.1], [hs[0], hs[1] - 0.25, hs[2]], null, 46, 0.004);
  }, { chip: "IT'S NOT A SUPERPOWER... 🥹" });
  // 50. "But it's my favorite one.": Poppy holds his finger through the bars; hearts; we drift back to the moon
  add(w('l22', 4) - 0.1, 'nursery', NIGHT, (T, t, u, S, C) => {
    S.reset();
    nurs(S, T, 'proud', 'gladCry', { hold: true });
    S.mobile.rotation.y = T * 0.4;
    const hp = head(S, S.poppy), hs = head(S, S.samPJ);
    for (let k = 0; k < 7; k++) S.emo(k % 2 ? '❤️' : '💛', [lerp(hp[0], hs[0], 0.5), hp[1] + 0.4, lerp(hp[2], hs[2], 0.5)], T, w('l22', 4) + k * 0.45, { size: 0.45, rise: 2.2, seed: k });
    cam(C, T, u, [CRIB[0] + 8.4, 6.4, CRIB[1] + 2.0], [CRIB[0] + 13.5, 8.6, CRIB[1] + 3.2], [CRIB[0] + 0.8, 4.4, CRIB[1] + 2.2], [CRIB[0] - 0.4, 5.4, CRIB[1] + 1.6], 46, 0.004, (x) => ease(x));
  }, { chip: 'BUT IT\'S MY FAVORITE ONE ❤️' });

  return { shots };
}
