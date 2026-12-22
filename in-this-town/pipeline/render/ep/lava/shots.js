// Shot list for "In This Town - The Floor Is Lava" (Part 18). Bright Roblox style, cuts every 1–3 s.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeTown, SCHOOL, STOOP_Y, BENCH_X, BENCH_Z, BENCH_Y, CAR_X, CAR_Z, FENCE_Z, FENCE_X, FENCE_Y, PLAY, SLIDE, DECK_Y, LIP_Z, LIP_Y,
  PBENCH, STONES, GAP_Z, ICE, ICE_Y, FINISH_X, BAKERY, CUST_H, PETER_H, READY, LAVA_Y } from './sets.js';

export const makers = { town: () => makeTown() };
// white one-word captions; the characters' own words are big and yellow
export const captionStyle = { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.35 };
export const style = { roblox: true };

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s;
  const le = (id) => line(id).e;
  const w = (id, i) => line(id).words[i].s;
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
  // frame a target: yaw = direction the camera sits (0 = +z side), h = world height visible at the target
  const orbit = (C, T, u, tgt, yaw, pitch, h0, h1 = h0, fov = 40, shake = 0.01, e = ease, dyaw = 0, tgt2 = null) => {
    const k = e(clamp(u)), h = lerp(h0, h1, k), yw = yaw + dyaw * k;
    const d = h / 2 / Math.tan(fov * Math.PI / 360);
    const t = tgt2 ? lerpV(tgt, tgt2, k) : tgt;
    cam(C, T, 0, [t[0] + Math.sin(yw) * Math.cos(pitch) * d, t[1] + Math.sin(pitch) * d, t[2] + Math.cos(yw) * Math.cos(pitch) * d], null, t, null, fov, shake);
  };
  const wp = (obj, off = [0, 0, 0]) => { obj.updateWorldMatrix(true, false); const v = new THREE.Vector3(...off); obj.localToWorld(v); return [v.x, v.y, v.z]; };
  const face = (ax, az, bx, bz) => Math.atan2(bx - ax, bz - az);
  const flashIn = (fx, t, d = 0.18, a = 0.8) => { if (t >= 0) fx.flash = Math.max(fx.flash || 0, a * (1 - clamp(t / d))); };
  const shakeAmt = (T, t0, a = 0.35, d = 0.6) => (T >= t0 && T < t0 + d ? a * (1 - (T - t0) / d) : 0);
  const shots = [];
  const add = (start, set, fx, run) => shots.push({ start, set, fx, run });

  const LAVA = { exposure: 0.97, bloom: [0.38, 0.5, 0.88], vignette: 0.26, sat: 1.15 };
  const SUNNY = { exposure: 1.03, bloom: [0.42, 0.5, 0.85], vignette: 0.2, sat: 1.18 };
  const GOLD = { exposure: 1.0, bloom: [0.36, 0.48, 0.86], vignette: 0.28, sat: 1.14 };

  // ---------- staging helpers ----------
  // town(S, T, [sun x, z], mood, lava level, bubble centre, bubble spread)
  const town = (S, T, sun = [0, -10], mood = 1, lv = 1, c = null, R = 12) => { S.reset(T); S.sunAt(sun[0], sun[1], 1); S.setMood(mood); S.lava(lv, T, c, R); };
  const run = (T, rate = 13, amp = 1.0, x = {}) => ({ walk: T * rate, walkAmp: amp, lean: 0.24, ...x });
  const JUMP = { legL: [-1.05, 0, 0], legR: [0.55, 0, 0], armL: [-2.6, 0, 0.4], armR: [-2.6, 0, -0.4], lean: 0.12 };
  const ARMS_OUT = { armL: [0, 0, 1.35], armR: [0, 0, -1.35] };
  // the race route, west to east: school steps, benches, cars, the fence, the ice cream deck
  const hop = (y0, y1, f, H) => lerp(y0, y1, f) + Math.sin(Math.PI * clamp(f)) * H;
  const carProfile = (rel) => 2.6 + 1.45 * (smooth(-3.7, -2.9, rel) - smooth(1.9, 2.7, rel));
  const route = (x) => {   // returns [y, z, airborne]
    const B0 = BENCH_X[0] - 3, B1 = BENCH_X[BENCH_X.length - 1] + 3, C0 = CAR_X[0] - 4.7, C1 = CAR_X[CAR_X.length - 1] + 4.7;
    if (x < SCHOOL[0] + 6) return [STOOP_Y, -14.0, false];
    if (x < B0) { const f = (x - (SCHOOL[0] + 6)) / (B0 - SCHOOL[0] - 6); return [hop(STOOP_Y, BENCH_Y, f, 2.2), lerp(-14.0, BENCH_Z, f), true]; }
    if (x <= B1) {
      for (let k = 0; k < BENCH_X.length - 1; k++) {
        const e = BENCH_X[k] + 3, s = BENCH_X[k + 1] - 3;
        if (x > e && x < s) return [hop(BENCH_Y, BENCH_Y, (x - e) / (s - e), 1.5), BENCH_Z, true];
      }
      return [BENCH_Y, BENCH_Z, false];
    }
    if (x < C0) { const f = (x - B1) / (C0 - B1); return [hop(BENCH_Y, 2.6, f, 2.0), lerp(BENCH_Z, CAR_Z, f), true]; }
    if (x <= C1) {
      for (const c of CAR_X) if (Math.abs(x - c) <= 4.7) return [carProfile(x - c), CAR_Z, false];
      for (let k = 0; k < CAR_X.length - 1; k++) { const e = CAR_X[k] + 4.7, s = CAR_X[k + 1] - 4.7; if (x > e && x < s) return [hop(2.6, 2.6, (x - e) / (s - e), 1.0), CAR_Z, true]; }
    }
    if (x < FENCE_X[0] + 0.5) { const f = (x - C1) / (FENCE_X[0] + 0.5 - C1); return [hop(2.6, FENCE_Y, f, 1.8), lerp(CAR_Z, FENCE_Z, f), true]; }
    if (x <= FENCE_X[1]) return [FENCE_Y, FENCE_Z, false];
    if (x < 93) { const f = (x - FENCE_X[1]) / (93 - FENCE_X[1]); return [hop(FENCE_Y, ICE_Y, f, 1.6), lerp(FENCE_Z, -14.0, f), true]; }
    return [ICE_Y, -14.0, false];
  };
  // put a runner on the route, facing east; dz = sideways offset
  const runner = (S, c, x, T, dz = 0, faceName = 'determined', rate = 13, extra = {}) => {
    const [y, z, air] = route(x);
    const onFence = x >= FENCE_X[0] && x <= FENCE_X[1];
    const pose = air ? { ...JUMP, ...extra } : run(T, rate, onFence ? 0.75 : 1.0, extra);
    S.put(c, x, z + (onFence ? 0 : dz), Math.PI / 2, pose, faceName, y);
    return [x, y, z + (onFence ? 0 : dz)];
  };
  const [scx, scz] = SCHOOL;
  const CLK = [scx, 23.5, scz];

  // ===== THE RULE =====
  // 1. "In this town, every Friday at three o'clock,": the school clock ticks to three; pull back to the street
  add(0, 'town', SUNNY, (T, t, u, S, C) => {
    town(S, T, [scx, -10], 0, 0);
    const m = 58 + (T > 0.95 ? 1 : 0) + (T > 1.9 ? 1 : 0);
    S.setClock(m >= 60 ? 3 : 2, m % 60 + (T > 1.9 && T < 2.05 ? Math.sin((T - 1.9) * 40) * 0.3 : 0));
    for (let k = 0; k < 5; k++) S.put(S.kids[k], scx - 16 + k * 2.6, scz + 3.2 + (k % 2) * 1.2, 0.2 * (k - 2), { armL: [-0.3, 0, 0.2], armR: [-0.3, 0, -0.2] }, 'happy', STOOP_Y);
    S.put(S.me, scx - 2.5, scz + 3.6, 0.3, {}, 'neutral', STOOP_Y); S.put(S.maya, scx - 5, scz + 3.4, 0.2, {}, 'smile', STOOP_Y);
    cam(C, T, u, [scx + 1.2, 23.6, scz + 10.5], [scx + 18, 13, scz + 38], [scx, 23.4, scz], [scx - 4, 9, scz], 42, 0.01, (x) => easeIn(clamp(x * 1.1)) * 0.25 + ease(x) * 0.75);
  });
  // 2. "the floor is lava.": the street floods orange; everybody jumps up onto something
  add(w('l01', 8), 'town', LAVA, (T, t, u, S, C) => {
    const lv = smooth(w('l01', 9), w('l01', 11) + 0.4, T);
    town(S, T, [-110, -8], lv > 0.3 ? 1 : 0, lv, [-112, 0, -2], 22);
    S.setClock(3, 0);
    for (let k = 0; k < 3; k++) S.put(S.kids[k], scx + 2 + k * 2.4, scz + 3.6, 0.6, { armL: [-2.8, 0, 0.3], armR: [-2.8, 0, -0.3] }, 'laugh', STOOP_Y);
    // two kids hop up onto benches as the lava comes
    [[3, BENCH_X[1], 2.45], [4, BENCH_X[2], 2.6]].forEach(([k, bx, t0]) => {
      const f = clamp((T - t0) / 0.45), y = f >= 1 ? BENCH_Y : hop(0.5, BENCH_Y, f, 1.6);
      S.put(S.kids[k], bx, BENCH_Z + 1.6 * (1 - f) - 0.2, 0.3, f > 0 && f < 1 ? JUMP : { armL: [-2.6, 0, 0.5], armR: [-0.4, 0, -0.2] }, f >= 1 ? 'grin' : 'gasp', y);
    });
    S.put(S.lady, -96, 9.8, Math.PI, { armR: [-0.3, 0, -0.2] }, 'smug', BENCH_Y); S.bag.visible = true;
    cam(C, T, u, [-92, 22, 26], [-96, 18, 21], [-118, 1, -6], [-118, 1.5, -6], 46, 0.02);
  });
  // 3. "For one whole hour.": the whole town glows
  add(ls('l02'), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [-20, 0], 1, 1);
    cam(C, T, u, [70, 120, 170], [52, 105, 150], [-30, 0, -10], [-34, 0, -12], 40, 0.03);
  });
  // 4. "Not real lava.": a rubber duck floats by, perfectly fine
  const DUCK = [-66, -1.5];
  add(ls('l03'), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [DUCK[0], DUCK[1]], 1, 1, [DUCK[0], 0, DUCK[1]], 5);
    S.duck.visible = true; S.duck.position.set(DUCK[0] + t * 0.6, LAVA_Y + 0.45 + Math.sin(T * 3) * 0.08, DUCK[1]); S.duck.rotation.set(Math.sin(T * 2.2) * 0.08, 0.9 + Math.sin(T) * 0.2, Math.sin(T * 2.7) * 0.06);
    cam(C, T, u, [DUCK[0] + 4.6, 2.6, DUCK[1] + 7.2], [DUCK[0] + 4.4, 2.4, DUCK[1] + 6.2], [DUCK[0] + 0.5, 1.0, DUCK[1]], null, 40, 0.01);
  });
  // 5. "If you touch it,": a jogger jumps from the bench for the car ... and comes up short
  const JL = [-90.2, 7.4];
  const jogT = w('l03', 3) + 0.05, landT = w('l03', 5) + 0.1;
  add(w('l03', 3), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [-90, 6], 1, 1, [-90, 0, 7], 6);
    S.put(S.newsman, -81.5, 4.3, -0.3, { armR: [-1.3, 0, -0.3], armL: [-1.3, 0, 0.3], head: [0.2, 0, 0] }, 'neutral', 4.05); S.paper.visible = true;
    const f = clamp((T - jogT) / (landT - jogT));
    if (T < landT) {
      const x = lerp(-95.0, JL[0], f), z = lerp(9.7, JL[1], f), y = hop(BENCH_Y, LAVA_Y, f, 1.6);
      S.put(S.jogger, x, z, face(-95, 9.7, JL[0], JL[1]), f > 0 ? JUMP : run(T, 14), f > 0.6 ? 'panic' : 'determined', y);
    } else S.gnome(S.gJog, JL[0], LAVA_Y, JL[1], 1.3, 'shock', clamp((T - landT - 0.05) / 0.4));
    S.poof([JL[0], LAVA_Y, JL[1]], T - landT, 3);
    S.splash([JL[0], LAVA_Y, JL[1]], T - landT, 0.8);
    cam(C, T, u, [-86.5, 3.6, -3.5], [-87.2, 3.3, -2.4], [-91.5, 2.0, 7.6], null, 44, 0.015);
  });
  // 6. "you turn into a garden gnome.": a shiny little gnome, still mid-jog
  add(w('l03', 7), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [JL[0], JL[1]], 1, 1, [JL[0], 0, JL[1]], 5);
    S.gnome(S.gJog, JL[0], LAVA_Y, JL[1], 1.3, T > w('l03', 12) ? 'annoyed' : 'shock');
    S.gJog.c.pose({ walk: 0.9, walkAmp: 0.8, lean: 0.15 });
    S.poof([JL[0], LAVA_Y, JL[1]], T - landT, 3);
    orbit(C, T, u, [JL[0], 1.7, JL[1]], 1.3, 0.12, 4.6, 3.6, 40, 0.008);
  });
  // 7. "Until four.": the gnome in front, the school clock far behind (three o'clock)
  add(w('l03', 13), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [JL[0], JL[1]], 1, 1, [JL[0], 0, JL[1]], 6);
    S.setClock(3, 1);
    S.gnome(S.gJog, JL[0], LAVA_Y, JL[1], 1.3, 'annoyed');
    S.gJog.c.pose({ walk: 0.9, walkAmp: 0.8, lean: 0.15 });
    const cp = [JL[0] + 9.2, 2.2, JL[1] + 4.1];
    cam(C, T, u, cp, [cp[0] - 0.8, 2.3, cp[2] - 0.4], [JL[0] - 20, 6.2, JL[1] - 9], null, 36, 0.008);
  });

  // ===== EVERYBODY'S READY =====
  // 8. "So everybody's ready.": the lady on the bench, the man on his car, the dog on the hydrant, one unlucky gnome
  const ready = (S, T) => {
    S.put(S.lady, -96, 9.8, Math.PI - 0.3, { armR: [-0.3, 0, -0.2], armL: [-0.2, 0, 0.2] }, 'smug', BENCH_Y); S.bag.visible = true;
    S.put(S.newsman, -81.5, 4.3, -0.3, { armR: [-1.3, 0, -0.3], armL: [-1.3, 0, 0.3], head: [0.2, 0, 0] }, 'neutral', 4.05); S.paper.visible = true;
    S.dog.root.visible = true; S.dog.at(-70, 2.45, 9.4, -0.6); S.dog.pose({ sit: true, wag: T * 9, head: [0, Math.sin(T * 1.5) * 0.3, 0] }); S.dog.setFace('happy');
    S.gnome(S.gMan, -76, LAVA_Y, 9.8, Math.PI + 0.2, 'annoyed');
    S.gnome(S.gJog, JL[0], LAVA_Y, JL[1], 1.3, 'annoyed'); S.gJog.c.pose({ walk: 0.9, walkAmp: 0.8, lean: 0.15 });
  };
  add(ls('l04'), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [-84, 6], 1, 1, [-84, 0, 6], 12);
    ready(S, T);
    cam(C, T, u, [-113, 8.4, 5.8], [-110.5, 8.0, 5.9], [-82, 3.0, 9.6], [-82, 3.0, 9.4], 44, 0.012);
  });
  // the mailman on his pogo stick: base point of the pogo at time T (he bounces west along the south sidewalk)
  const POGO_T0 = w('l04', 3), MZ = 9.6;
  const pogoAt = (T) => { const x = -30.5 - 2.4 * (T - POGO_T0), y = LAVA_Y + 3.0 * Math.abs(Math.sin(Math.PI * 1.55 * (T - POGO_T0))); return [x, y, MZ]; };
  const mailman = (S, T, faceName = 'proud', extra = {}) => {
    const [x, y, z] = pogoAt(T);
    S.pogo.visible = true; S.pogo.position.set(x, y, z); S.pogo.rotation.set(0, 0, Math.sin(T * 9.7) * 0.03);
    const air = y > LAVA_Y + 0.4;
    S.put(S.mail, x + 1.7, z, -Math.PI / 2, { armL: [-1.2, 0, 0.05], armR: [-1.2, 0, -0.05], legL: [air ? -0.15 : 0.1, 0, 0], legR: [air ? -0.15 : 0.1, 0, 0], ...extra }, faceName, y + 1.25);
    return [x, y, z];
  };
  // 9. "Our mailman hasn't touched the ground": he bounces in and out of a waist-high frame
  add(w('l04', 3), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [-34, 8], 1, 1);
    mailman(S, T, 'proud'); S.letter.visible = true;
    const x = pogoAt(T)[0];
    cam(C, T, u, [x - 6.5, 8.2, MZ - 3.4], [x - 5.8, 8.2, MZ - 3.1], [x + 1.3, 8.0, MZ], null, 40, 0.008);
  });
  // 10. "...in eleven years.": closer; a little salute at the top of the bounce
  add(w('l04', 7), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [-36, 8], 1, 1);
    const p = mailman(S, T, T > w('l04', 10) ? 'wink' : 'proud', T > w('l04', 9) ? { armR: [-2.9, 0, -0.5] } : {});
    S.letter.visible = T < w('l04', 9);
    const hy = p[1] + 1.25 + 4.4;
    cam(C, T, u, [p[0] - 5.0, lerp(hy, 8.6, 0.55), MZ - 2.2], null, [p[0] + 1.6, lerp(hy, 8.6, 0.4), MZ], null, 40, 0.006);
  });
  // 11. "He has a pogo stick.": the low wide reveal; a letter into Mr. Peterson's mailbox mid-bounce
  add(ls('l05'), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [-42, 8], 1, 1, [-40, 0, 9], 7);
    const p = mailman(S, T, 'proud', T > w('l05', 3) && T < w('l05', 4) + 0.3 ? { armR: [-1.7, 0, -0.6] } : {});
    S.letter.visible = T < w('l05', 4) + 0.1;
    // a ring on the lava each time the pogo lands
    const ph = (Math.PI * 1.55 * (T - POGO_T0)) % Math.PI, tl = ph / (Math.PI * 1.55);
    S.splash([p[0], LAVA_Y, p[2]], tl, 0.45);
    cam(C, T, u, [-30.5, 2.8, -6.5], [-31.5, 3.0, -5.8], [-40, 5.6, 9.5], [-41.5, 5.8, 9.5], 48, 0.012);
  });
  // 12. "The bakery delivers": the baker leaps off the roof on the zipline (cake box balanced on his hat)
  const [bkx, bkz] = BAKERY;
  const ZIP0 = w('l06', 1) + 0.25, ZIP1 = w('l06', 4) + 0.75;
  const baker = (S, T) => {
    const f = ease(clamp((T - ZIP0) / (ZIP1 - ZIP0))) * 0.94 + 0.03 * clamp((T - ZIP0) / 0.2) + 0.03 * clamp((T - ZIP1 + 0.2) / 0.2);
    const A = S.zip.A, B = S.zip.B;
    const P = [lerp(A.x, B.x, f), lerp(A.y, B.y, f), lerp(A.z, B.z, f)];
    S.trolley.position.set(P[0], P[1] - 0.35, P[2]); S.trolley.rotation.set(0, Math.atan2(B.x - A.x, B.z - A.z), 0);
    const ry = Math.atan2(B.x - A.x, B.z - A.z);
    const swing = Math.sin(T * 5) * 0.12 * (f > 0.03 && f < 0.97 ? 1 : 0);
    const legs = f > 0.97 ? [0, 0, 0] : [-0.6 + swing, 0, 0];
    S.put(S.baker, P[0], P[2], ry, { armL: [-3.05, 0, 0.12], armR: [-3.05, 0, -0.12], legL: legs, legR: [legs[0] + 0.25, 0, 0], lean: -0.05 }, f > 0.97 ? 'proud' : 'laugh', P[1] - 1.35 - 5.8);
    return P;
  };
  add(ls('l06'), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [bkx, 18], 1, 1);
    baker(S, T); S.cakeHead.visible = true;
    cam(C, T, u, [bkx - 6, 6.5, 6.5], [bkx - 5, 7.0, 7.2], [bkx + 3, 15.5, 22], [bkx + 3.5, 14, 18], 46, 0.012);
  });
  // 13. "...by zipline.": he zooms over the road to the landing pad and hands over the cake
  add(w('l06', 4), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [CUST_H[0], -12], 1, 1);
    const P = baker(S, T);
    const handed = T > ZIP1 + 0.25;
    S.cakeHead.visible = !handed && T < ZIP1 - 0.05; S.cake.visible = !handed && T >= ZIP1 - 0.05; S.custCake.visible = handed;
    if (T >= ZIP1 - 0.05) S.baker.pose({ armL: [-3.05, 0, 0.12], armR: [-1.4, 0, -0.1] });
    const pad = S.padAt;
    S.put(S.customer, pad[0] - 0.6, pad[2] - 3.5, 0.1, handed ? { armR: [-1.3, 0, -0.1], armL: [-1.3, 0, 0.1] } : { armR: [-1.6, 0, -0.3], armL: [-0.2, 0, 0.1] }, handed ? 'happy' : 'smile', 1.25);
    const fk = smooth(ZIP1 - 0.3, ZIP1 + 0.2, T), lk = [lerp(P[0], pad[0], fk), lerp(P[1] - 4.0, 4.6, fk), lerp(P[2], pad[2] - 1.6, fk)];
    cam(C, T, 0, [14, 6.5, -7.5], null, lk, null, 44, 0.01);
  });
  // 14. "And Mr. Peterson forgets.": out the door, watering can, humming ... off the porch. POOF.
  const [pex, pez] = PETER_H;
  const PT0 = ls('l07') + 0.1, PSTEP = w('l07', 3) + 0.15;
  add(ls('l07'), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [pex, 14], 1, 1, [pex, 0, 14], 6);
    S.peterHome.door.rotation.y = -1.4 * smooth(PT0 - 0.1, PT0 + 0.3, T);
    if (T < PSTEP) {
      const f = clamp((T - PT0) / (PSTEP - 0.25 - PT0));
      const z = lerp(21.2, 17.2, f), stepping = T > PSTEP - 0.25;
      const zz = stepping ? lerp(17.2, 16.2, (T - (PSTEP - 0.25)) / 0.25) : z;
      const y = stepping ? lerp(1.25, LAVA_Y, smooth(PSTEP - 0.25, PSTEP, T)) : 1.25;
      S.put(S.peter, pex - 0.6, zz, Math.PI, { walk: T * 8, walkAmp: 0.45, armR: [-0.5, 0, -0.15] }, 'sweet', y);
      S.can.visible = true;
    } else { S.gnome(S.gPeter, pex - 0.6, LAVA_Y, 16.0, Math.PI, 'shock', clamp((T - PSTEP - 0.05) / 0.4)); }
    S.poof([pex - 0.6, LAVA_Y, 16.0], T - PSTEP, 5);
    S.splash([pex - 0.6, LAVA_Y, 16.0], T - PSTEP, 0.7);
    cam(C, T, u, [pex + 4.5, 6.2, 4.5], [pex + 3.5, 5.8, 5.6], [pex - 0.5, 3.4, 18.0], null, 46, 0.012);
  });
  // 15. "Every single Friday.": Mrs. Peterson sighs and hangs a sign on him: BACK AT 4
  add(w('l07', 4), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [pex, 14], 1, 1, [pex, 0, 15], 5);
    S.gnome(S.gPeter, pex - 0.6, LAVA_Y, 16.0, Math.PI, 'annoyed');
    S.peterHome.door.rotation.y = -1.4;
    const hang = w('l07', 6);
    S.backAt4.visible = T > hang + 0.15;
    S.put(S.mrsP, pex - 0.4, 17.6, Math.PI, T < hang - 0.3 ? { armL: [-0.4, 0, 0.9], armR: [-0.4, 0, -0.9], head: [0, Math.sin(T * 6) * 0.25, 0] } : { armR: [-1.5, 0, -0.1], armL: [-0.3, 0, 0.1], lean: 0.45 * smooth(hang - 0.3, hang, T) * (1 - smooth(hang + 0.4, hang + 0.8, T)) }, T < hang - 0.3 ? 'annoyed' : 'smile', 1.25);
    orbit(C, T, u, [pex - 0.5, 3.4, 16.9], Math.PI + 0.3, 0.12, 9.5, 8.4, 40, 0.008);
  });

  // ===== THE RACE =====
  // 16. "Every Friday, my best friend Maya and I race home.": side by side at the edge of the school steps
  const START = [scx + 5.0, -14.0];
  add(ls('l08'), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [scx, -10], 1, 1, [scx + 10, 0, -8], 10);
    S.setClock(3, 0);
    for (let k = 0; k < 5; k++) S.put(S.kids[k], scx - 12 + k * 2.6, scz + 2.2 + (k % 2) * 1.3, 0.9, { armL: [-2.7 + Math.sin(T * 8 + k) * 0.3, 0, 0.4], armR: [-2.7 - Math.sin(T * 8 + k) * 0.3, 0, -0.4] }, k % 2 ? 'laugh' : 'happy', STOOP_Y);
    const crouch = { lean: 0.55, armL: [0.6, 0, 0.1], armR: [0.6, 0, -0.1], legL: [-0.5, 0, 0], legR: [0.3, 0, 0] };
    S.put(S.me, START[0], START[1] + 1.3, Math.PI / 2, crouch, 'determined', STOOP_Y - 0.15);
    S.put(S.maya, START[0], START[1] - 1.3, Math.PI / 2, crouch, T > w('l08', 5) ? 'dare' : 'smirk', STOOP_Y - 0.15);
    cam(C, T, u, [START[0] + 13, 6.4, START[1] + 3.5], [START[0] + 9.5, 4.4, START[1] + 1.2], [START[0] - 2, 3.6, START[1]], [START[0], 3.0, START[1]], 44, 0.01);
  });
  // 17. "home.": GO! they launch off the steps
  const GO = w('l08', 8);
  const raceX = (T, t0, x0, v) => x0 + v * (T - t0);
  add(w('l08', 9), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [scx + 10, -10], 1, 1, [scx + 14, 0, -11], 8);
    const xm = raceX(T, GO, START[0], 10.5), xy = raceX(T, GO, START[0], 11.0);
    runner(S, S.me, xm, T, 1.1, 'determined'); runner(S, S.maya, xy, T + 0.3, -1.1, 'laugh');
    { const mx = (xm + xy) / 2; cam(C, T, 0, [mx + 3, 6.0, 8.5], null, [mx + 1, 3.2, -11.5], null, 44, 0.015); }
  });
  // 18. "Over the benches,": tracking along the bench tops
  add(w('l08', 10), 'town', LAVA, (T, t, u, S, C) => {
    const xm = raceX(T, w('l08', 10), BENCH_X[0] - 1.5, 10.5), xy = xm + 1.8;
    town(S, T, [xm, -8], 1, 1, [xm, 0, -6], 10);
    runner(S, S.me, xm, T, 0.5, 'determined'); runner(S, S.maya, xy, T + 0.4, -0.5, 'grin');
    cam(C, T, 0, [xm + 6, 5.4, 8.5], null, [xm + 1.5, 3.2, BENCH_Z], null, 44, 0.02);
  });
  // 19. "across the cars,": over the roofs, toward the camera
  add(w('l08', 13), 'town', LAVA, (T, t, u, S, C) => {
    const xm = raceX(T, w('l08', 13), CAR_X[0] - 3, 10.0), xy = xm + 2.4;
    town(S, T, [xm, -4], 1, 1, [xm + 4, 0, -2], 10);
    runner(S, S.me, xm, T, -1.0, 'determined'); runner(S, S.maya, xy, T + 0.25, 1.1, 'laugh');
    cam(C, T, 0, [xm + 15, 7.2, CAR_Z + 7.5], null, [xm + 1.5, 5.0, CAR_Z], null, 44, 0.02);
  });
  // 20. "along the fences.": balancing along the top rail, arms out
  add(w('l08', 16), 'town', LAVA, (T, t, u, S, C) => {
    const xy = raceX(T, w('l08', 16), -22, 8.0), xm = xy - 3.0;
    town(S, T, [xy, -12], 1, 1, [xy, 0, -10], 10);
    runner(S, S.maya, xy, T + 0.2, 0, 'grin', 11, ARMS_OUT); runner(S, S.me, xm, T, 0, 'determined', 11, ARMS_OUT);
    cam(C, T, 0, [xy + 9, 7.0, FENCE_Z + 7], null, [xy - 1.5, 5.0, FENCE_Z], null, 44, 0.02);
  });
  // 21. "Loser buys the ice cream.": Maya through the finish, arms up; me, a beat behind
  const [ix, iz] = ICE;
  const FIN = w('l09', 1);
  add(ls('l09'), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [ix, -14], 1, 1, [88, 0, -6], 10);
    const xy = raceX(T, FIN, FINISH_X, 9.0), xm = raceX(T, FIN + 0.75, FINISH_X, 8.0);
    if (xy < 93) runner(S, S.maya, xy, T, 0, 'laugh');
    else S.put(S.maya, Math.min(xy, 104), -14.8, Math.PI / 2, xy > 104 ? { armL: [-2.9, 0, 0.3], armR: [-2.9, 0, -0.3] } : run(T, 12, 0.9, { armL: [-2.9, 0, 0.3], armR: [-2.9, 0, -0.3] }), 'laugh', ICE_Y);
    if (xm < 93) runner(S, S.me, xm, T, 0, 'determined');
    else S.put(S.me, Math.min(xm, 100), -12.9, Math.PI / 2 + 0.2, xm > 100 ? { lean: 0.35, armL: [-0.3, 0, 0.1], armR: [-0.3, 0, -0.1] } : run(T, 12, 0.8), xm > 99 ? 'annoyed' : 'determined', ICE_Y);
    for (let k = 0; k < 3; k++) S.put(S.kids[k], 104 + k * 2.6, -18.2 + k * 0.4, -1.2, { armL: [-2.6 + Math.sin(T * 9 + k) * 0.3, 0, 0.4], armR: [-2.6, 0, -0.4] }, 'laugh', ICE_Y);
    cam(C, T, u, [110, 5.0, -8.5], [109, 4.8, -9.0], [94, 4.5, -14.5], [96, 4.2, -14.5], 44, 0.012);
  });
  // 22. "I have bought the ice cream": me at the stand with my wallet; Maya licking hers
  const BOOTH = [ix + 7, iz - 2.2];
  const atStand = (S, T, meFace = 'annoyed', meWallet = true) => {
    S.put(S.server, BOOTH[0], BOOTH[1] - 3.4, 0, { armR: [-1.3, 0, -0.2], armL: [-0.3, 0, 0.1] }, 'smile', ICE_Y);
    S.put(S.me, BOOTH[0] + 1.7, BOOTH[1] + 4.2, Math.PI + 0.1, { armL: [-1.45, 0, 0.1], armR: [-0.3, 0, -0.1] }, meFace, ICE_Y);
    S.wallet.visible = meWallet;
    S.put(S.maya, BOOTH[0] + 4.6, BOOTH[1] + 8.4, Math.PI + 0.6, { armR: [-1.9, 0, -0.5] }, 'lick', ICE_Y); S.cMaya2.visible = true;
  };
  add(ls('l10'), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [ix, -14], 1, 1, [ix, 0, -4], 10);
    atStand(S, T, 'annoyed');
    cam(C, T, u, [BOOTH[0] + 1.9, 6.5, BOOTH[1] - 1.6], [BOOTH[0] + 1.9, 6.3, BOOTH[1] - 1.0], [BOOTH[0] + 2.6, 4.8, BOOTH[1] + 5.5], null, 48, 0.01);
  });
  // 23. "...forty one Fridays in a row.": the chalkboard
  add(w('l10', 6), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [ix, -10], 1, 1);
    const [tx, ty, tz] = S.tallyAt, nx = Math.sin(-0.25), nz = Math.cos(-0.25);
    cam(C, T, u, [tx + nx * 9.5, ty + 0.4, tz + nz * 9.5], [tx + nx * 7.6, ty + 0.2, tz + nz * 7.6], [tx, ty - 0.1, tz], null, 40, 0.008);
  });
  // 24. "But last Friday, I was finally winning.": me out in front over the cars
  const LF = ls('l11');
  add(ls('l11'), 'town', LAVA, (T, t, u, S, C) => {
    const xm = raceX(T, LF, CAR_X[0] - 6, 10.5);
    town(S, T, [xm, -4], 1, 1, [xm + 4, 0, -2], 10);
    runner(S, S.me, xm, T, 0, T > w('l11', 6) ? 'grin' : 'determined');
    runner(S, S.maya, xm - 22, T + 0.3, 0, 'shock');
    cam(C, T, 0, [xm + 8.5, 5.4, CAR_Z - 3.5], null, [xm, 4.8, CAR_Z], null, 42, 0.02);
  });
  // 25. "I was two whole cars ahead.": from behind Maya, me way out in front
  add(w('l11', 7), 'town', LAVA, (T, t, u, S, C) => {
    const xm = raceX(T, LF, CAR_X[0] - 6, 10.5), xy = xm - 22;
    town(S, T, [xm - 10, -4], 1, 1, [xy + 6, 0, -2], 10);
    runner(S, S.me, xm, T, 0, 'grin'); runner(S, S.maya, xy, T + 0.3, 0, 'stare');
    cam(C, T, 0, [xy - 6, 10.5, CAR_Z + 5.5], null, [xy + 13, 4.4, CAR_Z], null, 40, 0.02);
  });
  // 26. "No way!": Maya, shocked
  add(ls('m1'), 'town', LAVA, (T, t, u, S, C) => {
    const xy = raceX(T, LF, CAR_X[0] - 6, 10.5) - 22;
    town(S, T, [xy, -4], 1, 1, [xy, 0, -3], 8);
    const p = runner(S, S.maya, xy, T + 0.3, 0, 'stareYell');
    orbit(C, T, u, [p[0], p[1] + 3.9, p[2]], Math.PI / 2 - 0.35, 0.02, 4.4, 4.0, 40, 0.02);
  });
  // 27. "And then I heard somebody crying.": me on the fence top, slowing, turning
  const ME_F = [PLAY[0], FENCE_Z];
  add(ls('l12'), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [ME_F[0], -14], 1, 1, [ME_F[0], 0, -18], 10);
    const f = smooth(ls('l12'), w('l12', 3), T);
    const x = ME_F[0] - 4 * (1 - f) * (1 - f);
    const turn = smooth(w('l12', 3), w('l12', 4) + 0.2, T);
    S.put(S.me, x, ME_F[1], Math.PI / 2, f < 0.95 ? run(T, 11, 0.6 * (1 - f)) : { twist: 0.5 * turn, head: [0, 0.9 * turn, 0], ...ARMS_OUT, armL: [0, 0, 1.1], armR: [0, 0, -1.1] }, turn > 0.4 ? 'worried' : 'determined', FENCE_Y);
    orbit(C, T, u, [ME_F[0] + 0.3, FENCE_Y + 3.6, ME_F[1]], Math.PI * 0.62, 0.05, 5.6, 4.6, 40, 0.01);
  });
  // 28. "It was a little kid, all alone on top of the slide.": my view over the fence
  const [sx, sz] = SLIDE;
  const SAM_TOP = [sx + 0.4, sz + 1.0];
  const samTop = (S, T, faceName = 'cry', extra = {}) => S.put(S.sam, SAM_TOP[0], SAM_TOP[1], 0, { sit: true, armL: [-0.9, 0, 0.2], armR: [-1.3, 0, -0.55], head: [0.15 + Math.sin(T * 9) * 0.04, 0, 0], ...extra }, faceName, DECK_Y - 0.82);
  add(ls('l13'), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [sx, -24], 1, 1, [sx, 0, -26], 12);
    samTop(S, T);
    cam(C, T, u, [sx - 0.5, FENCE_Y + 4.4, FENCE_Z + 0.4], null, [sx + 0.3, DECK_Y + 1.6, sz + 1], null, 40, 0.012, ease);
    C.fov = lerp(40, 20, ease(u)); C.updateProjectionMatrix();
  });
  // 29. "And the whole playground was lava.": up high
  add(w('l13', 12), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [sx, -24], 1, 1, [sx - 2, 0, -27], 16);
    samTop(S, T);
    cam(C, T, u, [sx - 24, 13, -3], [sx - 30, 22, 4], [sx + 1, 2.5, -28], [sx, 1.5, -28], 46, 0.015);
  });
  // 30. "I just moved here! Nobody told me!": Sam, close
  add(ls('s1'), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [sx, -30], 1, 1, [sx, 0, -30], 8);
    samTop(S, T, T > w('s1', 4) ? 'cry' : 'sob', { armL: [-0.25, 0, 0.12], armR: [-0.25, 0, -0.12] });
    orbit(C, T, u, wp(S.sam.head, [0, 0.5, 0]), 0.15, -0.05, 3.4, 2.9, 40, 0.01);
  });
  // 31. "Maya flew right past me.": she hurdles right over me on the fence
  const HURDLE = w('l14', 3);
  add(ls('l14'), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [ME_F[0], -14], 1, 1, [ME_F[0], 0, -18], 10);
    S.put(S.me, ME_F[0], ME_F[1], Math.PI, { armL: [0, 0, 0.8], armR: [0, 0, -0.8], head: [T > HURDLE ? -0.35 : 0, T > HURDLE ? -0.6 : 0, 0] }, T > HURDLE ? 'shock' : 'worried', FENCE_Y);
    const x = ME_F[0] + (T - HURDLE) * 9;
    const f = clamp((x - (ME_F[0] - 3.2)) / 6.4);
    S.put(S.maya, x, ME_F[1], Math.PI / 2, f > 0 && f < 1 ? { ...JUMP, legL: [-1.4, 0, 0], legR: [0.9, 0, 0] } : run(T, 13, 0.75, ARMS_OUT), 'laugh', FENCE_Y + Math.sin(Math.PI * f) * 5.6);
    cam(C, T, u, [ME_F[0] - 11, 7.0, ME_F[1] + 13], [ME_F[0] - 9, 7.6, ME_F[1] + 13], [ME_F[0] + 0.5, 6.6, ME_F[1]], [ME_F[0] + 3.5, 6.4, ME_F[1]], 44, 0.012);
  });
  // 32. "What are you doing? Go!": she turns back, yelling, then she's gone
  add(ls('m2'), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [ME_F[0] + 6, -14], 1, 1, [ME_F[0] + 4, 0, -16], 10);
    S.put(S.me, ME_F[0], ME_F[1], Math.PI - 0.5, { armL: [-0.1, 0, 0.6], armR: [-0.1, 0, -0.6] }, 'worried', FENCE_Y);
    const go = w('m2', 4);
    if (T < go + 0.15) S.put(S.maya, ME_F[0] + 6.5, ME_F[1], -Math.PI / 2, { armR: [-2.7 + Math.sin(T * 10) * 0.3, 0, -0.4], armL: [-0.6, 0, 0.6], lean: -0.05 }, T > go - 0.05 ? 'yell' : 'furious', FENCE_Y);
    else S.put(S.maya, ME_F[0] + 6.5 + (T - go - 0.15) * 11, ME_F[1], Math.PI / 2, run(T, 13, 0.75, ARMS_OUT), 'determined', FENCE_Y);
    cam(C, T, u, [ME_F[0] - 3.4, 7.4, ME_F[1] + 2.6], [ME_F[0] - 3.0, 7.2, ME_F[1] + 2.2], [ME_F[0] + 6.5, 6.6, ME_F[1]], null, 40, 0.01);
  });
  // 33. "I looked at the finish line.": far along the fence, the FINISH banner
  add(ls('l15'), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [80, -14], 1, 1);
    S.put(S.maya, ME_F[0] + 16 + (T - ls('l15')) * 11, ME_F[1], Math.PI / 2, run(T, 13, 0.75, ARMS_OUT), 'determined', FENCE_Y);
    cam(C, T, u, [ME_F[0] - 1, FENCE_Y + 4.3, ME_F[1] + 0.3], null, [FINISH_X, ICE_Y + 6.5, -14.5], null, 22, 0.01);
    C.fov = lerp(22, 15, ease(u)); C.updateProjectionMatrix();
  });
  // 34. "Then I looked at the kid.": my face turns from the race to the slide
  add(w('l15', 6), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [ME_F[0], -16], 1, 1, [ME_F[0], 0, -18], 10);
    const k = smooth(w('l15', 6) + 0.1, w('l15', 11), T);
    S.put(S.me, ME_F[0], ME_F[1], lerp(Math.PI / 2, Math.PI, k), { armL: [0, 0, 0.7], armR: [0, 0, -0.7] }, T > w('l15', 11) + 0.35 ? 'determined' : 'worried', FENCE_Y);
    orbit(C, T, u, wp(S.me.head, [0, 0.55, 0]), Math.PI * 0.72, 0.02, 3.6, 3.2, 40, 0.008);
  });
  // ----- the stepping stones: I stand on the playground bench and throw everything I've got -----
  const ME_B = [PBENCH[0], PBENCH[1] - 0.3];
  const throwArm = (T, tr) => {   // overhand throw, release at tr
    const k = clamp((T - (tr - 0.35)) / 0.35), k2 = clamp((T - tr) / 0.25);
    return [lerp(-1.0, -3.4, smooth(0, 0.6, k)) + 2.0 * k2, 0, -0.25];
  };
  const fly = (S, i, T, tr, land, from, arc = 3.5, spin = 5) => {
    if (T < tr) return;
    S.placeStone(i, clamp((T - tr) / (land - tr)), from, arc, spin);
  };
  const handPos = (S) => wp(S.me.shR, [0, -2.3, 0.3]);
  const R0 = w('l16', 3) - 0.05, L0 = w('l16', 6);
  const R1 = w('l16', 9) - 0.15, L1 = w('l16', 9) + 0.3;
  const R2 = w('l16', 11) - 0.05, L2 = w('l16', 11) + 0.4;
  const R3 = w('l16', 13), L3 = w('l16', 15) + 0.05, R4 = w('l16', 15) + 0.15, L4 = R4 + 0.45;
  const stonesUpTo = (S, T) => { [[L0, 0], [L1, 1], [L2, 2], [L3, 3], [L4, 4]].forEach(([tl, i]) => { if (T >= tl) S.placeStone(i); }); };
  const splashes = (S, T) => {
    const rs = [[L0, 0], [L1, 1], [L2, 2], [L3, 3], [L4, 4]];
    let n = 0;
    for (const [tl, i] of rs) if (T >= tl && T < tl + 0.9) { (n++ ? S.splash2 : S.splash)([...S.stoneRest[i].p.slice(0, 1), LAVA_Y, S.stoneRest[i].p[2]], T - tl, 0.8); }
  };
  // 35. "I threw my backpack onto the lava."
  add(ls('l16'), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [sx, -18], 1, 1, [sx, 0, -21], 8);
    S.bpBack.visible = false; S.skBack.visible = true;
    S.put(S.me, ME_B[0], ME_B[1], Math.PI, { armR: throwArm(T, R0), armL: [-0.6, 0, 0.3], lean: 0.2 * smooth(R0 - 0.1, R0 + 0.1, T) }, 'determined', BENCH_Y);
    S.bpHand.visible = T < R0;
    if (T >= R0) { S.me.root.updateWorldMatrix(true, true); fly(S, 0, T, R0, L0, [ME_B[0], 5.0, ME_B[1] - 1], 3.0, 4); }
    splashes(S, T);
    samTop(S, T, 'sob');
    cam(C, T, u, [ME_B[0] - 3.6, 8.4, ME_B[1] + 7.5], [ME_B[0] - 3.0, 8.0, ME_B[1] + 6.6], [ME_B[0] + 0.3, 2.0, ME_B[1] - 6], null, 46, 0.012);
  });
  // 36. "Then my lunchbox."
  add(w('l16', 7), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [sx, -18], 1, 1, [sx, 0, -20], 7);
    S.bpBack.visible = false;
    S.put(S.me, ME_B[0], ME_B[1], Math.PI, { armR: throwArm(T, R1), armL: [-0.3, 0, 0.2] }, 'determined', BENCH_Y);
    S.lunchHeld.visible = false; const lh = S.me.shR; void lh;
    if (T < R1) { S.lunchHeld.visible = true; S.me.pose({ armR: throwArm(T, R1), armL: [-1.0, 0, 0.2] }); }
    stonesUpTo(S, T); fly(S, 1, T, R1, L1, [ME_B[0] + 0.5, 5.0, ME_B[1] - 1], 2.8, 6); splashes(S, T);
    cam(C, T, u, [ME_B[0] + 9.5, 4.6, ME_B[1] - 5.0], [ME_B[0] + 9.0, 4.4, ME_B[1] - 5.2], [ME_B[0], 3.0, ME_B[1] - 1.8], null, 44, 0.012);
  });
  // 37. "My skateboard."
  add(w('l16', 10), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [sx, -18], 1, 1, [sx, 0, -21], 7);
    S.bpBack.visible = false; S.skBack.visible = false; S.skHand.visible = T < R2;
    S.put(S.me, ME_B[0], ME_B[1], Math.PI, { armR: throwArm(T, R2), armL: [-0.4, 0, 0.2] }, 'determined', BENCH_Y);
    stonesUpTo(S, T); fly(S, 2, T, R2, L2, [ME_B[0], 5.0, ME_B[1] - 1], 2.5, 3); splashes(S, T);
    cam(C, T, u, [ME_B[0] + 3.4, 2.4, -24.0], [ME_B[0] + 3.2, 2.4, -23.6], [ME_B[0] - 0.2, 3.4, ME_B[1]], null, 46, 0.012);
  });
  // 38. "Both of my shoes.": socks!
  add(w('l16', 12), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [sx, -18], 1, 1, [sx, 0, -21], 7);
    const c = S.meSocks;
    const tr = T < R4 - 0.1 ? R3 : R4;
    S.put(c, ME_B[0], ME_B[1], Math.PI, { armR: throwArm(T, tr), armL: [-0.4, 0, 0.2] }, T > R4 + 0.2 ? 'grin' : 'determined', BENCH_Y);
    S.shoeHand.visible = (T < R3) || (T > R3 + 0.2 && T < R4);
    stonesUpTo(S, T); fly(S, 3, T, R3, L3, [ME_B[0], 5.0, ME_B[1] - 1], 2.0, 8); fly(S, 4, T, R4, L4, [ME_B[0], 5.0, ME_B[1] - 1], 2.2, 8); splashes(S, T);
    cam(C, T, u, [ME_B[0] + 3.0, 2.6, ME_B[1] - 7.2], [ME_B[0] + 2.8, 3.0, ME_B[1] - 7.6], [ME_B[0], 3.0, ME_B[1]], [ME_B[0], 3.6, ME_B[1]], 46, 0.01);
  });
  // 39. "It made a path, almost all the way to the slide.": from above
  add(ls('l17'), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [sx, -20], 1, 1, [sx, 0, -21], 7);
    stonesUpTo(S, T);
    S.put(S.meSocks, ME_B[0], ME_B[1], Math.PI, { armL: [-0.2, 0, 0.3], armR: [-0.2, 0, -0.3] }, 'determined', BENCH_Y);
    samTop(S, T, 'sob');
    cam(C, T, u, [sx + 3.5, 17, -5], [sx + 3.0, 18.5, -6], [sx, 1.6, -25], null, 44, 0.012);
  });
  // 40. "Almost.": the gap
  add(ls('l18'), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [sx, -22], 1, 1, [sx, 0, GAP_Z - 0.3], 1.2);
    stonesUpTo(S, T);
    S.put(S.sam, sx, LIP_Z - 0.4, 0, { armL: [-0.4, 0, 0.3], armR: [-0.4, 0, -0.3] }, 'scared', LIP_Y + 0.11);
    cam(C, T, u, [sx + 1.4, 3.4, -18.6], [sx + 1.2, 3.2, -19.2], [sx, 1.7, -25], null, 54, 0.008);
  });
  // 41. "The last gap was way too big for his little legs.": he stretches; I reach; no good
  add(ls('l19'), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [sx, -22], 1, 1, [sx, 0, GAP_Z], 3);
    stonesUpTo(S, T);
    const st = Math.sin(clamp((T - ls('l19') - 0.3) / 2.0) * Math.PI);
    S.put(S.sam, sx, LIP_Z - 0.4, 0, { legR: [-1.2 * st, 0, 0], legL: [0.2 * st, 0, 0], ...ARMS_OUT, armL: [0, 0, 1.2 + Math.sin(T * 10) * 0.2], armR: [0, 0, -1.2 - Math.sin(T * 10) * 0.2], lean: -0.1 * st }, st > 0.6 ? 'scared' : 'worried', LIP_Y + 0.11);
    S.put(S.meSocks, sx, -20.6, Math.PI, { armR: [-1.6, 0, -0.1], armL: [-0.4, 0, 0.3], lean: 0.25 }, 'worried', LAVA_Y + 0.36);
    cam(C, T, u, [sx + 17, 5.0, -23.1], [sx + 16, 4.8, -23.1], [sx, 2.4, -23.1], null, 40, 0.01);
  });
  // 42. "So I stepped down.": a step forward ... into the lava. POOF.
  const STEP = w('l20', 3) + 0.2;
  add(ls('l20'), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [sx, -22], 1, 1, [sx, 0, GAP_Z], 3);
    stonesUpTo(S, T);
    S.put(S.sam, sx, LIP_Z - 0.4, 0, { armL: [-0.5, 0, 0.3], armR: [-0.5, 0, -0.3] }, T > STEP ? 'shock' : 'worried', LIP_Y + 0.11);
    if (T < STEP) {
      const f = smooth(ls('l20') + 0.15, STEP - 0.05, T);
      S.put(S.meSocks, sx, lerp(-21.6, GAP_Z + 0.2, f), Math.PI, { walk: f * 3.2, walkAmp: 0.5, armL: [-0.2, 0, 0.4], armR: [-0.2, 0, -0.4] }, 'determined', lerp(LAVA_Y + 0.36, LAVA_Y, smooth(0.6, 1, f)));
    } else S.gnome(S.gMe, sx, LAVA_Y, GAP_Z, Math.PI, 'shut', clamp((T - STEP - 0.05) / 0.45));
    S.poof([sx, LAVA_Y, GAP_Z], T - STEP, 7);
    S.splash([sx, LAVA_Y, GAP_Z], T - STEP, 0.6);
    cam(C, T, u, [sx + 8.0, 2.6, -21.4], [sx + 7.4, 2.6, -21.6], [sx, 2.2, GAP_Z + 0.4], null, 42, 0.008);
  });
  // 43. "And he used me as the last stepping stone.": across my head, and all the way back to the bench
  const SAMGO = w('l21', 2);
  const samHop = (T) => {
    const pts = [[LIP_Z - 0.4, LIP_Y + 0.11], [GAP_Z, LAVA_Y + 0.3 + 1.58], [STONES[4], LAVA_Y + 0.55], [STONES[2], LAVA_Y + 0.42], [STONES[1], LAVA_Y + 0.65], [STONES[0], LAVA_Y + 0.62], [PBENCH[1] - 0.2, BENCH_Y]];
    const k = (T - SAMGO) / 0.36;
    if (k <= 0) return [pts[0][0], pts[0][1], false];
    const i = Math.min(Math.floor(k), pts.length - 2), f = Math.min(1, k - i);
    if (k >= pts.length - 1) return [pts[pts.length - 1][0], pts[pts.length - 1][1], false];
    return [lerp(pts[i][0], pts[i + 1][0], f), hop(pts[i][1], pts[i + 1][1], f, 0.9), f > 0.05 && f < 0.95, i];
  };
  add(ls('l21'), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [sx, -20], 1, 1, [sx, 0, -20], 4);
    stonesUpTo(S, T);
    const [z, y, air, i] = samHop(T);
    S.put(S.sam, sx, z, 0, air ? { ...JUMP, armL: [0, 0, 1.2], armR: [0, 0, -1.2] } : { armL: [0, 0, 1.0], armR: [0, 0, -1.0] }, T > SAMGO + 0.5 ? 'gasp' : 'worried', y);
    const squish = T > SAMGO + 0.3 && T < SAMGO + 0.6 ? 0.45 : 1;
    S.gnome(S.gMe, sx, LAVA_Y, GAP_Z, Math.PI, squish < 1 ? 'shut' : 'smile'); S.gMe.hat.scale.set(1, squish, 1);
    void i;
    { const fz = lerp(GAP_Z, z, 0.6); cam(C, T, 0, [sx + 12, 4.6, fz + 1.5], null, [sx, 2.4, fz], null, 42, 0.012); }
  });
  // 44. "...stone.": me, a gnome, quite proud of it
  add(w('l21', 8), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [sx, -22], 1, 1, [sx, 0, GAP_Z], 3);
    stonesUpTo(S, T);
    S.gnome(S.gMe, sx, LAVA_Y, GAP_Z, Math.PI, T > w('l21', 8) + 0.5 ? 'proud' : 'shut');
    orbit(C, T, u, [sx, 1.8, GAP_Z], Math.PI + 0.25, 0.08, 3.2, 2.7, 40, 0.008);
  });
  // 45. "Maya won, of course.": arms up under the FINISH banner
  add(ls('l22'), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [ix, -14], 1, 1, [88, 0, -6], 10);
    const xy = raceX(T, ls('l22') + 0.2, FINISH_X - 1.5, 8.0);
    S.put(S.maya, Math.min(xy, 101), -14.5, Math.PI / 2 + 0.4, xy < 101 ? run(T, 12, 0.9, { armL: [-2.9, 0, 0.3], armR: [-2.9, 0, -0.3] }) : { armL: [-2.9, 0, 0.4], armR: [-2.9, 0, -0.4] }, 'laugh', ICE_Y);
    for (let k = 0; k < 3; k++) S.put(S.kids[k], 104 + k * 2.6, -18.2 + k * 0.4, -1.2, { armL: [-2.6 + Math.sin(T * 9 + k) * 0.3, 0, 0.4], armR: [-2.6, 0, -0.4] }, 'laugh', ICE_Y);
    cam(C, T, u, [107.5, 4.4, -9.2], [106.5, 4.6, -9.6], [96, 5.2, -14.5], null, 46, 0.012);
  });
  // 46. "Forty two in a row.": she chalks it up
  add(w('l22', 4), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [ix, -10], 1, 1);
    const tw = w('l22', 5) + 0.1;
    S.tally41.visible = T < tw; S.tally42.visible = T >= tw;
    const [tx, ty, tz] = S.tallyAt, nx = Math.sin(-0.25), nz = Math.cos(-0.25);
    S.put(S.maya, tx + 3.4, tz + 1.2, -0.6, { armR: T > tw ? [-3.0, 0, -0.3] : [-1.6 + Math.sin(T * 14) * 0.15, 0, -0.1], armL: [-0.3, 0, 0.1] }, T > tw ? 'smug' : 'grin', ICE_Y);
    S.burst2([tx + 0.8, ty - 0.2, tz + 0.2], 1.6, T > tw ? 1 - clamp((T - tw) * 3) : 0);
    cam(C, T, u, [tx + nx * 13 + 0.6, ty + 0.4, tz + nz * 13], [tx + nx * 11.5 + 0.6, ty + 0.2, tz + nz * 11.5], [tx + 0.7, ty - 0.8, tz], null, 42, 0.008);
  });

  // ===== FOUR O'CLOCK =====
  // 47. "But at four o'clock,": tick
  const FOUR = w('l23', 3) + 0.05;
  add(ls('l23') - 0.06, 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [scx, -10], 1, 1);
    S.setClock(T >= FOUR ? 4 : 3, T >= FOUR ? Math.sin(clamp((T - FOUR) * 6) * Math.PI) * 0.4 * (1 - clamp((T - FOUR) * 4)) : 59);
    cam(C, T, u, [scx + 2.0, 22.6, scz + 12.5], [scx + 1.6, 22.8, scz + 10.5], [scx, 23.4, scz], null, 40, 0.006);
  });
  // 48. "when I turned back into me,": the lava drains away; POOF, gnome to me
  const BACK = w('l23', 6) + 0.1;
  add(w('l23', 4), 'town', GOLD, (T, t, u, S, C) => {
    const lv = 1 - smooth(w('l23', 4), BACK, T);
    town(S, T, [sx, -22], lv > 0.4 ? 1 : 2, lv, [sx, 0, GAP_Z], 4);
    if (lv > 0.05) stonesUpTo(S, T);
    if (T < BACK) S.gnome(S.gMe, sx, lerp(0.1, LAVA_Y, lv), GAP_Z, Math.PI, 'proud');
    else S.put(S.meSocks, sx, GAP_Z, Math.PI, T < BACK + 0.6 ? { head: [0, Math.sin(T * 9) * 0.2, 0] } : { armL: [-0.4, 0, 0.5], armR: [-0.4, 0, -0.5] }, T < BACK + 0.6 ? 'dizzy' : 'gasp', 0.1);
    S.poof([sx, 0.1, GAP_Z], T - BACK, 9);
    cam(C, T, u, [sx + 6.4, 3.8, GAP_Z - 5.0], [sx + 5.8, 3.8, GAP_Z - 4.6], [sx, 2.4, GAP_Z], null, 42, 0.008);
  });
  // 49. "there was a double scoop waiting on the bench.": golden light, a little sparkle
  add(w('l23', 10), 'town', GOLD, (T, t, u, S, C) => {
    town(S, T, [sx, -16], 2, 0);
    S.benchCone.visible = true;
    const cp = S.benchCone.position;
    S.burst([cp.x, cp.y + 2.1, cp.z], 3.2, 0.55 + Math.sin(T * 5) * 0.2, T * 0.4);
    cam(C, T, u, [cp.x - 1.2, 4.6, cp.z - 6.8], [cp.x - 0.4, 3.6, cp.z - 3.6], [cp.x, 2.6, cp.z], [cp.x, 2.8, cp.z], 42, 0.008);
  });
  // 50. "Maya bought it.": she's sitting there, holding it out; Sam beside her
  const MB = [PBENCH[0] + 1.1, PBENCH[1] + 0.15], SB = [PBENCH[0] - 1.4, PBENCH[1] + 0.15];
  add(ls('l24'), 'town', GOLD, (T, t, u, S, C) => {
    town(S, T, [sx, -16], 2, 0);
    S.mayaBp.visible = false; S.samBp.visible = false;
    S.put(S.maya, MB[0], MB[1], Math.PI, { sit: true, armR: [-1.5, 0, -0.1], armL: [-0.6, 0, 0.2] }, 'smile', BENCH_Y - 1.2); S.cMaya.visible = true;
    S.put(S.sam, SB[0], SB[1], Math.PI + 0.25, { sit: true, armR: [-1.2, 0, -0.3], armL: [-0.6, 0, 0.2] }, 'happy', BENCH_Y - 0.82); S.cSam.visible = true;
    cam(C, T, u, [PBENCH[0] - 0.2, 4.6, PBENCH[1] - 9.0], [PBENCH[0], 4.4, PBENCH[1] - 8.2], [PBENCH[0] - 0.1, 3.0, PBENCH[1]], null, 42, 0.008);
  });
  // 51. "For the first time ever.": I take it
  const TAKE = w('l24', 4);
  add(w('l24', 3), 'town', GOLD, (T, t, u, S, C) => {
    town(S, T, [sx, -16], 2, 0);
    S.mayaBp.visible = false; S.samBp.visible = false;
    S.put(S.maya, MB[0], MB[1], Math.PI, { sit: true, armR: T < TAKE ? [-1.5, 0, -0.1] : [-0.5, 0, -0.1], armL: [-0.6, 0, 0.2] }, 'smile', BENCH_Y - 1.2); S.cMaya.visible = T < TAKE;
    S.put(S.sam, SB[0], SB[1], Math.PI + 0.25, { sit: true, armR: [-1.9, 0, -0.3] }, 'happy', BENCH_Y - 0.82); S.cSam.visible = true;
    S.put(S.meSocks, PBENCH[0] + 0.9, PBENCH[1] - 3.3, 0.1, { armR: T < TAKE ? [-1.3, 0, 0.1] : [-1.9, 0, -0.2] }, T > TAKE + 0.2 ? 'starry' : 'gasp', 0.1); S.cMe.visible = T >= TAKE;
    cam(C, T, u, [PBENCH[0] + 14.5, 5.4, PBENCH[1] - 2.2], [PBENCH[0] + 13.5, 5.2, PBENCH[1] - 2.1], [PBENCH[0] + 0.8, 3.7, PBENCH[1] - 1.8], null, 42, 0.008);
  });
  // 52. "The kid's name is Sam.": he waves with his cone
  add(ls('l25') - 0.05, 'town', GOLD, (T, t, u, S, C) => {
    town(S, T, [sx, -16], 2, 0);
    S.samBp.visible = false;
    S.put(S.sam, SB[0], SB[1], Math.PI + 0.25, { sit: true, armR: [-1.0, 0, -0.35], armL: [-2.6 + Math.sin(T * 9) * 0.25, 0, 0.5] }, 'laugh', BENCH_Y - 0.82); S.cSam.visible = true;
    orbit(C, T, u, wp(S.sam.head, [0, 0.4, 0]), Math.PI + 0.3, 0.02, 3.6, 3.1, 40, 0.008);
  });
  // 53. "Now he races with us every Friday.": the three of us, over the cars, Sam in the middle
  const NF = w('l25', 5);
  add(NF, 'town', LAVA, (T, t, u, S, C) => {
    const xs = raceX(T, NF, CAR_X[1] - 4, 9.0);
    town(S, T, [xs, -4], 1, 1, [xs + 4, 0, -3], 10);
    runner(S, S.maya, xs + 0.8, T + 0.2, 1.5, 'laugh'); runner(S, S.sam, xs + 0.3, T * 1.2, 0, 'laugh', 16); runner(S, S.me, xs - 0.6, T, -1.5, 'grin');
    cam(C, T, 0, [xs + 15, 7.6, CAR_Z + 3.0], null, [xs + 0.5, 4.8, CAR_Z], null, 44, 0.02);
  });
  // 54. "And guess who's still buying the ice cream.": me. Three cones. An empty wallet.
  add(ls('l26'), 'town', LAVA, (T, t, u, S, C) => {
    town(S, T, [ix, -14], 1, 1, [ix, 0, -4], 10);
    const shrug = T > le('l26') + 0.1;
    S.put(S.server, BOOTH[0], BOOTH[1] - 3.4, 0, { armR: [-0.4, 0, -0.2], armL: [-0.3, 0, 0.1] }, 'smile', ICE_Y);
    S.put(S.me, BOOTH[0] + 0.4, BOOTH[1] + 4.8, 0.05, shrug ? { armL: [-0.9, 0, 0.9], armR: [-1.6, 0, -0.2] } : { armL: [-1.45, 0, 0.1], armR: [-1.6, 0, -0.2] }, shrug ? 'nervousGrin' : 'annoyed', ICE_Y);
    S.wallet.visible = true; S.cones3.visible = true;
    S.put(S.maya, BOOTH[0] - 2.8, BOOTH[1] + 5.6, 0.35, { armR: [-1.9, 0, -0.5] }, 'lick', ICE_Y); S.cMaya2.visible = true;
    S.put(S.sam, BOOTH[0] + 3.1, BOOTH[1] + 5.9, -0.35, { armR: [-1.9, 0, -0.4] }, 'lick', ICE_Y); S.cSam.visible = true;
    cam(C, T, u, [BOOTH[0] + 0.2, 6.4, BOOTH[1] + 22.5], [BOOTH[0] + 0.2, 5.8, BOOTH[1] + 19.5], [BOOTH[0] + 0.2, 4.8, BOOTH[1] + 4.5], null, 44, 0.01);
  });

  // ---------- timing ----------
  shots.sort((a, b) => a.start - b.start);
  for (let i = 0; i < shots.length; i++) shots[i].end = i + 1 < shots.length ? shots[i + 1].start : D;
  return { shots };
}
