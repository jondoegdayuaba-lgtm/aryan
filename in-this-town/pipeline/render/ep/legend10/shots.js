// Shot list for "Town Legends #10: The Lantern Sled": a storyteller's New Year's Eve legend on Pine Hill. The lantern sled
// racing down in the dark; the rider nobody knows; nobody has ever beaten it; one wish (fireworks); Ava losing four years
// running (a spin-out into a snowbank, the tally); "Not this year."; the training montage (dragging the sled up, waxing,
// the stopwatch, push starts, mittens worn through); New Year's Eve: the town on the hill, the LED clock, the lantern lighting
// up beside her; the countdown race (10..1 on screen): the push-off, neck and neck past the old pine, the lantern pulling
// ahead, "come on!", the bump, the flight, the rider's hand dragging in the snow; the ribbon at midnight; fireworks; the
// scarf pulled down: Grandma; the old photo; the lantern handed over; "that somebody would finally beat me"; a year later.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1, rng } from '/src/lib.js';
import { makeHill, GY, prof, slopeAt, TOP, FIN, BUMP, PINE, CLOCK, LANE, H0 } from './sets.js';

export const makers = { hill: () => makeHill() };
export const captionStyle = { size: 88, weight: 900, stroke: 0.16, shadow: 0.55, y: 0.73, color: '#ffffff', voiceColor: '#ffd780', voiceScale: 1.15 };
export const style = { roblox: true };

const EXTRA = [];
const N = {};   // overlay times

// piecewise-linear keyframes -> value
const keys = (K, T) => { if (T <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (T <= K[i][0]) { const [t0, a] = K[i - 1], [t1, b] = K[i]; return lerp(a, b, (T - t0) / (t1 - t0)); } return K[K.length - 1][1]; };

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s, le = (id) => line(id).e, w = (id, i) => line(id).words[i].s;
  const shots = [];
  const add = (start, fx, run, x2 = null) => { EXTRA[shots.length] = x2; shots.push({ start, set: 'hill', fx, run: (T, t, u, S, C, f) => { run(T, t, u, S, C, f); S.snowLayout(C); } }); };
  const cam = (C, T, u, a, b, la, lb, fov = 42, shake = 0.02, e = ease) => {
    const k = e(clamp(u)); const p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    C.position.set(p[0] + noise1(T * 0.9, 1) * shake, p[1] + noise1(T * 0.8, 2) * shake, p[2] + noise1(T * 0.7, 3) * shake);
    C.up.set(0, 1, 0); C.lookAt(l[0] + noise1(T * 0.6, 4) * shake * 0.6, l[1] + noise1(T * 0.5, 5) * shake * 0.6, l[2]);
    C.fov = fov; C.near = 0.1; C.far = 5000; C.updateProjectionMatrix();
  };
  const talk = (T, id, open, shut) => { const L = line(id); if (!L || T < L.s || T > L.e + 0.05) return shut; const on = L.words.some((x) => T >= x.s && T <= x.e + 0.03); return on && Math.sin(T * 26) > -0.35 ? open : shut; };
  const DAY = { exposure: 1.0, bloom: [0.25, 0.5, 0.9], vignette: 0.4, sat: 1.04, sepia: 0.04 };
  const NIGHT = { exposure: 1.0, bloom: [0.55, 0.5, 0.8], vignette: 0.55, sat: 1.05, sepia: 0.0 };
  const HOT = { exposure: 0.97, bloom: [0.5, 0.5, 0.85], vignette: 0.55, sat: 1.1, sepia: 0.0 };   // fireworks
  const LAST = { exposure: 0.96, bloom: [0.5, 0.5, 0.8], vignette: 0.62, sat: 0.95, sepia: 0.12 };   // last year (memory)
  const hill = (S, T, m, c, snow = true, size = [44, 26, 44], wind = 0) => { S.reset(m); S.sunAt(c[0], c[2], 0.6); S.snowfall([c[0], c[1] ?? GY(c[0], c[2]), c[2]], T, size, snow, wind); };
  const crowd = (S, T, ex = 0.25, arms = 0, night = true) => S.crowd(T, ex, true, arms, night);
  const RIDE = (x = {}) => ({ armL: [-1.0, 0, 0.25], armR: [-1.0, 0, -0.25], ...x });
  const LOW = (x = {}) => ({ lean: 0.55, head: [-0.45, 0, 0], armL: [-1.4, 0, 0.3], armR: [-1.4, 0, -0.3], ...x });
  const AVA_AT = [-0.3, -0.62, 0], ROSE_AT = [-0.2, -0.7, 0];
  const avaRide = (S, pose, fc) => S.ride(S.ava, S.red, RIDE(pose), fc, AVA_AT);
  // the world position of a character's face (for close-ups that stay on the head whatever the pose)
  const headAt = (c) => { c.head.updateWorldMatrix(true, false); return c.head.localToWorld(new THREE.Vector3(0, 0.62, 0.2)); };
  const roseRide = (S, pose, fc, scarf = 0) => { S.ride(S.rose, S.lan, RIDE(pose), fc, ROSE_AT); S.scarf(S.rose, scarf); };
  const RUN = (T, x = {}) => ({ walk: T * 10, walkAmp: 0.6, lean: 0.2, ...x });
  const pop = (T, t0, d = 0.32) => { const k = clamp((T - t0) / d); return k <= 0 ? 0 : k >= 1 ? 1 : 1 + 0.35 * Math.sin(k * Math.PI) * (1 - k) + (easeOut(k) - 1); };

  // ---- the race: where each sled is (x along the run) ----
  const tPush = w('n08', 2) - 0.05, tPine = w('n09', 7), tAhead = w('n10', 4), tBump = w('n11', 7), tFly = w('n11', 9), tSlow = w('n12', 10), tLine = w('n13', 3);
  const tLand = tFly + 0.85;
  const AK = [[tPush, TOP + 3], [tPush + 0.9, TOP + 8], [tPush + 1.6, TOP + 18], [tPine, PINE[0]], [tAhead, 92], [tAhead + 2.2, 108], [tBump - 1.6, 120], [tBump, BUMP], [tLand, 141], [tSlow - 1.0, 151], [tLine - 0.9, 158.2], [tLine, FIN + 0.6], [tLine + 1.4, FIN + 7], [tLine + 3, FIN + 9]];
  const LK = [[tPush, TOP + 3], [tPush + 0.9, TOP + 8], [tPush + 1.6, TOP + 18.5], [tPine, PINE[0] + 0.4], [tAhead, 95], [tAhead + 2.2, 112], [tBump - 1.6, 124.5], [tBump, BUMP + 4], [tLand, 141.6], [tSlow - 1.0, 151.4], [tSlow, 154], [tLine - 0.9, 156.8], [tLine, FIN - 0.9], [tLine + 1.4, FIN + 4.5], [tLine + 3, FIN + 6]];
  const ax = (T) => keys(AK, T), lx = (T) => keys(LK, T);
  const air = (T) => { const k = (T - tBump) / (tLand - tBump); return k > 0 && k < 1 ? 4.6 * Math.sin(k * Math.PI) : 0; };
  const airPitch = (T) => { const k = (T - tBump) / (tLand - tBump); return k > 0 && k < 1 ? 0.5 * Math.cos(k * Math.PI) - 0.1 : 0; };
  // place both sleds (and riders) for race time T
  const race = (S, T, { ava = {}, rose = {}, af = 'determined', rf = 'serious', spray = 1 } = {}) => {
    const xa = ax(T), xl = lx(T);
    S.sledAt(S.red, xa, LANE.ava, 0, air(T), airPitch(T));
    S.sledAt(S.lan, xl, LANE.lan, 0, 0, 0, Math.sin(T * 11) * 0.02);
    avaRide(S, ava, af); roseRide(S, rose, rf);
    S.lantern(1, T);
    const sp = T > tPush + 0.3 && T < tLine + 1.6 ? spray : 0;
    S.sprayAt(0, xa, LANE.ava, T, air(T) > 0.3 ? 0 : sp, 24); S.sprayAt(1, xl, LANE.lan, T, sp, 24);
    return [xa, xl];
  };
  const clockAt = (S, T) => {
    // 11:59:49 until "Ten!", then a second per count, 12:00:00 when Ava crosses the line
    const CK = [[w('n08', 0) - 0.01, 49.9], [w('n08', 0), 50], [w('n09', 0), 53], [w('n10', 0), 56], [w('n11', 0), 58], [w('n12', 0), 59], [tLine, 60]];
    const s = T < w('n08', 0) ? 49 : keys(CK, T);
    S.clock(T > tLine + 1.2 ? 'hny' : Math.floor(s + 1e-6));
  };
  N.count = [[w('n08', 0), 10], [w('n09', 0), 7], [w('n10', 0), 4], [w('n11', 0), 2], [w('n12', 0), 1], [tLine, 0]];
  N.line = tLine; N.lineOut = w('n13', 5) + 0.6;

  // ===== THE LEGEND =====
  // 1. 0: from the bottom of Pine Hill at night: the crowd's lights all the way up, the LED clock, a lantern glowing at the top
  add(0, NIGHT, (T, t, u, S, C) => {
    hill(S, T, 'night', [150, null, 0], true, [50, 30, 50]);
    crowd(S, T, 0.1);
    S.clock(49);
    const go = smooth(1.9, 3.4, T), x = TOP + 3 + go * go * 9;
    S.sledAt(S.lan, x, LANE.lan); roseRide(S, { lean: 0.2 }, 'serious'); S.lantern(1, T);
    cam(C, T, u, [156, 7.0, 4.5], [150, 10.5, 3.5], [60, 22, -1], [40, 30, -1], 34, 0.01);
  }, { chip: true });
  // 2. "...a sled with a glowing lantern races down Pine Hill.": low beside the run; the lantern sled roars past; the old pine
  add(w('n01', 12) - 0.1, NIGHT, (T, t, u, S, C) => {
    const x = 44 + t * 14;
    hill(S, T, 'night', [x + 6, null, 0], true, [44, 26, 44], 6);
    crowd(S, T, 0.6, 0.4);
    S.sledAt(S.lan, x, LANE.lan, 0, 0, 0, Math.sin(T * 11) * 0.03); roseRide(S, { lean: 0.3 }, 'serious'); S.lantern(1, T);
    S.sprayAt(1, x, LANE.lan, T, 1, 18);
    cam(C, T, u, [x - 7 + t * 4, GY(x, 6) + 5.6, 6.8], null, [x + 1.5, GY(x, -2) + 1.4, -2.2], null, 54, 0.06, (q) => q);
  });
  // 3. "Nobody knows who rides it.": front-on, close: the rider, scarf up to the eyes, beanie, the lantern swinging
  add(ls('n02') - 0.1, NIGHT, (T, t, u, S, C) => {
    const x = 96 + t * 8;
    hill(S, T, 'night', [x, null, 0], true, [30, 20, 30], 6);
    crowd(S, T, 0.6, 0.3);
    S.sledAt(S.lan, x, LANE.lan, 0, 0, 0, Math.sin(T * 11) * 0.03); roseRide(S, { lean: 0.12, head: [0.12, 0, 0] }, 'serious'); S.lantern(1, T);
    S.sprayAt(1, x, LANE.lan, T, 1, 18);
    const hd = headAt(S.rose);
    cam(C, T, u, [hd.x + 8.8, hd.y + 0.9, hd.z + 8.0], [hd.x + 7.6, hd.y + 0.8, hd.z + 7.0], [hd.x + 0.3, hd.y - 0.6, hd.z], null, 40, 0.05, (q) => q);
  }, { hint: true });
  // 4. "And nobody has ever beaten it to the bottom.": the finish; the lantern sled crosses first; three kids behind it, one spins out
  add(w('n02', 5) - 0.1, NIGHT, (T, t, u, S, C) => {
    hill(S, T, 'night', [FIN, null, 0]);
    crowd(S, T, 0.7, 0.5);
    S.clock(49);
    const xl = 146 + t * 9, xa = 138 + t * 8.2;
    S.sledAt(S.lan, xl, LANE.lan); roseRide(S, { lean: 0.25 }, 'serious'); S.lantern(1, T);
    const spin = smooth(0.7, 1.6, t);
    S.sledAt(S.red, xa, LANE.ava + spin * 3, spin * 2.6, 0, 0, spin * 0.3); S.ride(S.boy, S.red, RIDE({ armL: [-2.2, 0, -0.6], armR: [-2.2, 0, 0.6] }), spin > 0.2 ? 'dizzy' : 'determined', AVA_AT);
    S.sprayAt(1, xl, LANE.lan, T, 1, 14); S.sprayAt(0, xa, LANE.ava + spin * 3, T, 1 - spin * 0.5, 12);
    cam(C, T, u, [FIN + 7, S.finY + 2.8, 5.2], [FIN + 6.4, S.finY + 2.6, 4.8], [FIN - 10, S.finY + 1.6, -0.5], null, 46, 0.02);
  });
  // 5. "They say if you do, you get one wish for the new year.": up from the finish banner to fireworks over the town; a wish star
  N.wish = w('n03', 8);
  add(ls('n03') - 0.1, HOT, (T, t, u, S, C) => {
    hill(S, T, 'night', [FIN + 30, null, 0], true, [60, 40, 60]);
    crowd(S, T, 0.5, 0.6);
    S.fireworks(T, ls('n03') - 0.3, true, [235, 52, -6], 34, 0.32);
    S.burst([214, 70, -2], 26 * pop(T, N.wish, 0.5), T > N.wish ? 0.95 * (1 - clamp((T - N.wish - 1.2) / 0.6)) : 0, T * 0.6);
    cam(C, T, u, [FIN - 22, S.finY + 8, 6], [FIN - 18, S.finY + 10, 4], [FIN + 10, S.finY + 9, 0], [214, 62, -2], 46, 0.01);
  }, { label: { text: '✨ ONE WISH ✨', t0: () => N.wish, color: '#ffe080' } });

  // ===== AVA, LAST YEAR (and the three before) =====
  // 6. "Ava had raced it four years in a row.": at the start line, on her red sled, beside the dark lantern sled; her name
  add(ls('n04') - 0.1, LAST, (T, t, u, S, C) => {
    hill(S, T, 'night', [TOP + 4, H0, 0], true, [30, 20, 30]);
    crowd(S, T, 0.15);
    S.sledAt(S.red, TOP + 3, LANE.ava); avaRide(S, { head: [0, -0.25 + 0.1 * Math.sin(T), 0], armL: [-0.7, 0, 0.3], armR: [-0.7, 0, -0.3] }, 'nervous');
    S.sledAt(S.lan, TOP + 3, LANE.lan); roseRide(S, {}, 'serious'); S.lantern(1, T);
    S.keyAt(TOP + 8, H0 + 4, 4, 18);
    cam(C, T, u, [TOP + 17, H0 + 4.4, 9.5], [TOP + 15, H0 + 4.0, 8.4], [TOP + 2.4, H0 + 2.0, 0.4], null, 40, 0.01);
  }, { name: { text: 'AVA, 10 🛷', t0: () => w('n04', 0), y: 0.14 } });
  // 7. "And lost.": the lantern sled zooms past; Ava spins out and flips into a snowbank (POOF)
  N.poof = w('n04', 10) + 0.15;
  add(w('n04', 9) - 0.1, LAST, (T, t, u, S, C) => {
    hill(S, T, 'night', [90, null, 4], true, [30, 20, 30]);
    crowd(S, T, 0.5, 0.3);
    const xl = 82 + t * 22; S.sledAt(S.lan, xl, LANE.lan); roseRide(S, { lean: 0.3 }, 'serious'); S.lantern(1, T); S.sprayAt(1, xl, LANE.lan, T, 1, 20);
    const sp = smooth(0.0, 0.45, t), flip = T > N.poof;
    const xa = 84 + t * 10;
    if (!flip) { S.sledAt(S.red, xa, LANE.ava + sp * 3.5, sp * 1.8, 0, 0, sp * 0.4); avaRide(S, { armL: [-2.4, 0, -0.7], armR: [-2.4, 0, 0.7] }, 'scared'); }
    else { S.sledAt(S.red, xa, 8.2, 2.4, 0.6, 0, 2.6); S.put(S.ava, xa + 0.6, 7.4, Math.PI, { lean: -1.3, armL: [-2.8, 0, 0], armR: [-2.8, 0, 0], legL: [-2.6, 0, 0], legR: [-2.4, 0, 0] }, 'dizzy', GY(xa, 7.4) - 1.2); }
    S.burst([xa + 0.6, GY(xa, 7.4) + 1.2, 7.4], 9 * pop(T, N.poof, 0.3), flip ? 0.9 * (1 - clamp((T - N.poof) / 0.5)) : 0, T);
    cam(C, T, u, [xa - 8, GY(xa, 0) + 5.4, -5.4], [xa - 7, GY(xa, 0) + 5.0, -5.0], [xa + 1.0, GY(xa, 6) + 0.8, 5.6], null, 50, 0.03 + (flip ? 0.08 * (1 - clamp(T - N.poof)) : 0));
  });
  // 8. "Four years in a row.": she sits up in the snowbank, snow on her head, grumpy; the tally of losses pops in
  add(w('n04', 11) - 0.1, LAST, (T, t, u, S, C) => {
    hill(S, T, 'night', [96, null, 6], true, [24, 16, 24]);
    const x = 96, z = 7.6, y = GY(x, z) - 0.55;
    S.put(S.ava, x, z, -Math.PI / 2 - 0.4, { sit: true, armL: [-0.3, 0, 0.5], armR: [-0.3, 0, -0.5], head: [0.1, 0, 0.1] }, 'annoyed', y);
    S.sledAt(S.red, x + 1.8, 9.2, 2.2, 0.2, 0, 2.8);
    S.keyAt(x - 3, y + 4, z - 2, 14);
    cam(C, T, u, [x - 8.6, y + 3.6, z - 3.0], [x - 7.6, y + 3.4, z - 2.6], [x, y + 2.2, z + 0.6], null, 40, 0.008);
  }, { tally: { t0: () => w('n04', 11) } });
  // 9. "Not this year.": a slow push in; she wipes the snow off her face; a glare; the lantern glows far below
  add(ls('a1') - 0.1, LAST, (T, t, u, S, C) => {
    hill(S, T, 'night', [96, null, 6], true, [24, 16, 24]);
    const x = 96, z = 7.6, y = GY(x, z) - 0.55;
    const wipe = smooth(ls('a1'), ls('a1') + 0.5, T) * (1 - smooth(ls('a1') + 0.6, ls('a1') + 0.9, T));
    S.put(S.ava, x, z, -Math.PI / 2 - 0.4, { sit: true, armL: [-0.3 - 1.8 * wipe, 0, 0.5 - 0.6 * wipe], armR: [-0.3, 0, -0.5], head: [-0.05, 0.12, 0] }, talk(T, 'a1', 'stareYell', 'serious'), y);
    S.sledAt(S.lan, FIN - 2, LANE.lan); S.lantern(1, T);
    S.keyAt(x - 3, y + 3.5, z - 2, 14);
    cam(C, T, u, [x - 6.4, y + 3.4, z - 2.4], [x - 4.2, y + 3.3, z - 1.6], [x, y + 2.95, z], null, 36, 0.006);
  });

  // ===== TRAINING (a snowy day) =====
  // 10. "So she trained all year.": dragging her sled up the hill in the sun, puffing
  add(ls('n05') - 0.1, DAY, (T, t, u, S, C) => {
    const x = 70 - t * 2.2, z = 0;
    hill(S, T, 'day', [x, null, z], true, [30, 20, 30]);
    S.put(S.ava, x, z, -Math.PI / 2, { walk: T * 5.6, walkAmp: 0.4, lean: 0.35, armR: [-2.6, 0, 0.2] }, 'determined');
    const h = S.hand(S.ava, true); S.sledAt(S.red, x + 3.4, z, 0, 0, 0);
    cam(C, T, u, [x - 7.0, GY(x, z) + 3.0, 8.0], [x - 6.4, GY(x, z) + 2.9, 7.4], [x + 1.0, GY(x, z) + 1.7, 0], null, 46, 0.01);
  }, { time: { text: '📅 ALL YEAR', t0: () => ls('n05') } });
  // 11. "She waxed her sled.": the sled upside down; she rubs a bar of wax along the bottom; a shine
  N.shine = w('n05', 8) + 0.1;
  add(w('n05', 5) - 0.1, DAY, (T, t, u, S, C) => {
    const x = TOP + 10, z = 14;
    hill(S, T, 'day', [x, null, z], false);
    S.sledAt(S.red, x, z, 0.4, 0.75, 0, Math.PI);
    const rub = Math.sin(T * 9) * 0.8;
    S.put(S.ava, x - 0.3, z - 2.3, 0, { sit: true, armR: [-1.3, rub * 0.4, -0.1], armL: [-0.6, 0, 0.2], lean: 0.25 }, 'determined', GY(x, z) - 0.9);
    const h = S.hand(S.ava, true); S.wax.visible = true; S.wax.position.copy(h); S.wax.rotation.set(0, 0.4, 0);
    S.burst([x + 0.8, GY(x, z) + 1.3, z + 0.4], 4 * pop(T, N.shine), T > N.shine ? 0.95 * (1 - clamp((T - N.shine) / 0.6)) : 0, T);
    cam(C, T, u, [x + 2.5, GY(x, z) + 5.5, z + 11], [x + 2.0, GY(x, z) + 5.0, z + 10], [x, GY(x, z) + 1.2, z + 1.2], null, 40, 0.008);
  });
  // 12. "She timed every run.": zooming past the camera; a stopwatch, faster every run
  add(w('n05', 9) - 0.1, DAY, (T, t, u, S, C) => {
    const x = 104 + t * 16;
    hill(S, T, 'day', [x, null, 2], true, [30, 20, 30], 6);
    S.sledAt(S.red, x, LANE.ava); avaRide(S, { lean: 0.35 }, 'determined'); S.sprayAt(0, x, LANE.ava, T, 1, 18);
    cam(C, T, u, [112, GY(112, 8) + 2.4, 9.5], null, [x + 1, GY(x, 2) + 1.4, 2], null, 56, 0.02, (q) => q);
  }, { watch: { t0: () => w('n05', 9), t1: () => w('n05', 13) - 0.1 } });
  // 13. "She practiced her start": run, run, belly-flop onto the sled; again, again (a counter)
  add(w('n05', 13) - 0.1, DAY, (T, t, u, S, C) => {
    hill(S, T, 'day', [TOP + 6, H0, 0], false);
    const per = 0.62, k = (t % per) / per, rep = Math.floor(t / per);
    const x = TOP + 1 + k * 6;
    if (k < 0.55) { S.put(S.ava, x - 1.2, LANE.ava, Math.PI / 2, RUN(T * 1.4, { lean: 0.45, armL: [-1.2, 0, 0.2], armR: [-1.2, 0, -0.2] }), 'determined', H0); S.sledAt(S.red, x + 0.6, LANE.ava); }
    else { S.sledAt(S.red, x, LANE.ava); S.ride(S.ava, S.red, { sit: false, lean: 1.45, armL: [-2.9, 0, 0.2], armR: [-2.9, 0, -0.2], legL: [0.1, 0, 0], legR: [0.1, 0, 0] }, 'grin', [-0.6, 0.55, 0]); }
    cam(C, T, u, [TOP + 3.4, H0 + 2.8, -6.6], [TOP + 3.6, H0 + 2.7, -6.2], [TOP + 3.4, H0 + 1.1, LANE.ava], null, 56, 0.008);
    N.rep = rep;
  }, { starts: { t0: () => w('n05', 13) - 0.1 } });
  // 14. "...until her mittens wore out!": a close-up: two mittens worn through, her fingers wiggling out of the holes
  add(w('n05', 17) - 0.1, DAY, (T, t, u, S, C) => {
    const x = TOP + 8, z = 18, y = GY(x, z) + 3;
    hill(S, T, 'day', [x, y, z], false);
    S.put(S.ava, x, z, 0, { armL: [-2.75, 0, -0.32], armR: [-2.75, 0, 0.32], head: [-0.1, 0, 0] }, 'nervousGrin', y - 5.2);
    const h1 = S.hand(S.ava, false), h2 = S.hand(S.ava, true);
    S.mitts.visible = true; S.mitts.position.copy(h1).add(h2).multiplyScalar(0.5); S.mitts.position.y += 0.25; S.mitts.position.z += 0.25; S.mitts.rotation.set(0, 0, 0); S.mitts.scale.setScalar(0.5 + 0.02 * Math.sin(T * 3)); S.wiggle(T);
    cam(C, T, u, [x + 0.3, y - 0.3, z + 7.6], [x + 0.2, y - 0.4, z + 6.8], [x, y - 0.9, z], null, 40, 0.006);
  });

  // ===== NEW YEAR'S EVE =====
  // 15. "On New Year's Eve, the whole town lined the hill.": a crane down the run: the crowd's lights, the fairy lights, the clock
  add(ls('n06') - 0.1, NIGHT, (T, t, u, S, C) => {
    hill(S, T, 'night', [90, null, 0], true, [80, 40, 60]);
    crowd(S, T, 0.4, 0.3);
    S.clock(48 + Math.floor(t));
    S.sledAt(S.red, TOP + 3, LANE.ava); avaRide(S, {}, 'determined');
    cam(C, T, u, [140, 40, 34], [118, 50, 30], [70, 18, 0], [50, 26, 0], 46, 0.01);
  }, { time: { text: "🎆 NEW YEAR'S EVE", t0: () => ls('n06') } });
  // 16. "Ten seconds to midnight,": the LED clock, ticking
  add(ls('n07') - 0.1, NIGHT, (T, t, u, S, C) => {
    hill(S, T, 'night', [CLOCK[0], null, CLOCK[1]], true, [30, 26, 30]);
    crowd(S, T, 0.2);
    S.clock(49);
    const gy = GY(CLOCK[0], CLOCK[1]);
    cam(C, T, u, [CLOCK[0] - 31, gy + 11.0, CLOCK[1] + 11.3], [CLOCK[0] - 28.2, gy + 11.2, CLOCK[1] + 10.3], [CLOCK[0], gy + 11.2, CLOCK[1]], null, 40, 0.008);
  });
  // 17. "...a lantern lit up at the top.": Ava on her sled at the start, waiting; beside her in the dark, the lantern flares on
  N.lit = w('n07', 6) - 0.05;
  add(w('n07', 4) - 0.1, NIGHT, (T, t, u, S, C) => {
    hill(S, T, 'night', [TOP + 4, H0, 0], true, [30, 20, 30]);
    crowd(S, T, 0.1);
    S.sledAt(S.red, TOP + 3, LANE.ava); avaRide(S, { head: [0, 0, 0] }, 'determined');
    S.sledAt(S.lan, TOP + 3, LANE.lan); roseRide(S, { head: [0, -0.2, 0] }, 'serious');
    const lit = smooth(N.lit, N.lit + 0.25, T); S.lantern(lit, T);
    S.burst([TOP + 2.2, H0 + 3.2, LANE.lan + 0.7], 5 * pop(T, N.lit, 0.25), lit > 0 ? 0.7 * (1 - clamp((T - N.lit) / 0.5)) : 0, T);
    S.keyAt(TOP + 9, H0 + 4, 6, 6);
    cam(C, T, u, [TOP + 15, GY(TOP + 15, 0.8) + 3.8, 0.8], [TOP + 14, GY(TOP + 14, 0.8) + 3.6, 0.7], [TOP + 3, H0 + 2.2, 0], null, 52, 0.008);
  });
  // 18. "Right beside her.": close on Ava; she turns her head slowly; behind her the rider turns too: a nod
  add(w('n07', 11) - 0.1, NIGHT, (T, t, u, S, C) => {
    hill(S, T, 'night', [TOP + 4, H0, 0], true, [24, 16, 24]);
    const turn = smooth(w('n07', 11), w('n07', 12) + 0.2, T), nod = smooth(le('n07') - 0.3, le('n07'), T) * (1 - smooth(le('n07'), le('n07') + 0.3, T));
    S.sledAt(S.red, TOP + 3, LANE.ava); avaRide(S, { head: [0, -0.9 * turn, 0] }, turn > 0.5 ? 'stare' : 'determined');
    S.sledAt(S.lan, TOP + 3, LANE.lan); roseRide(S, { head: [0.3 * nod, 0.8 * turn, 0] }, 'serious'); S.lantern(1, T);
    S.keyAt(TOP + 7, H0 + 3, 4, 8);
    cam(C, T, u, [TOP + 8.2, GY(TOP + 8.2, 6.5) + 3.4, 6.6], [TOP + 7.6, GY(TOP + 7.6, 6.3) + 3.35, 6.3], [TOP + 2.7, H0 + 2.9, 0.6], null, 50, 0.006);
  });

  // ===== THE RACE =====
  // 19. "Ten! They pushed off together!": from in front at the start: both run, push and jump on; the crowd erupts
  add(ls('n08') - 0.1, NIGHT, (T, t, u, S, C) => {
    hill(S, T, 'night', [TOP + 12, null, 0], true, [30, 20, 30]);
    crowd(S, T, 0.9, 0.7); clockAt(S, T);
    const run = clamp((T - (w('n08', 1) - 0.1)) / (tPush - w('n08', 1) + 0.1));
    if (T < tPush) {
      for (const [c, sl, z] of [[S.ava, S.red, LANE.ava], [S.rose, S.lan, LANE.lan]]) { const x = TOP + 1 + run * 2.2; S.put(c, x - 1.6, z, Math.PI / 2, RUN(T * 1.3, { lean: 0.5 }), c === S.ava ? 'yell' : 'serious', H0); S.sledAt(sl, x + 0.4, z); }
      S.scarf(S.rose, 0); S.lantern(1, T);
    } else race(S, T, { ava: { lean: 0.3 }, rose: { lean: 0.3 }, af: 'yell' });
    cam(C, T, u, [TOP + 18, GY(TOP + 18, 0) + 3.4, -0.6], [TOP + 19, GY(TOP + 19, 0) + 3.0, -0.4], [TOP + 4, H0 + 1.8, 0], [TOP + 9, GY(TOP + 9, 0) + 1.6, 0], 50, 0.03);
  }, { count: true });
  // 20. "Seven! Neck and neck, past the old pine!": tracking alongside both; the old pine whips past
  add(ls('n09') - 0.1, NIGHT, (T, t, u, S, C) => {
    const [xa] = race(S, T, { ava: { lean: 0.35 }, rose: { lean: 0.35 } });
    hill(S, T, 'night', [xa, null, 0], true, [40, 24, 40], 22); race(S, T, { ava: { lean: 0.35 }, rose: { lean: 0.35 } });
    crowd(S, T, 0.9, 0.6); clockAt(S, T);
    const gy = GY(xa, 0);
    cam(C, T, u, [xa + 6.5, gy + 2.6, 6.4], null, [xa - 0.5, gy + 2.0, -1.0], null, 50, 0.08, (q) => q);
  }, { count: true });
  // 21. "Four! The lantern sled pulled ahead!": low, in front: the lantern edging ahead of Ava
  add(ls('n10') - 0.1, NIGHT, (T, t, u, S, C) => {
    const [xa, xl] = race(S, T, { ava: { lean: 0.4 }, rose: { lean: 0.4 }, af: 'worried' });
    hill(S, T, 'night', [xl, null, 0], true, [40, 24, 40], 22); race(S, T, { ava: { lean: 0.4 }, rose: { lean: 0.4 }, af: 'worried' });
    crowd(S, T, 0.9, 0.6); clockAt(S, T);
    const gy = GY(xl + 6, 0);
    cam(C, T, u, [xl + 14, GY(xl + 14, 0) + 2.6, -1.0], null, [xl - 1.0, GY(xl, 0) + 2.2, 0.4], null, 50, 0.07, (q) => q);
  }, { count: true });
  // 22. "Come on, come on, come on!": close on Ava, gritting her teeth, snow spraying
  add(ls('a2') - 0.1, NIGHT, (T, t, u, S, C) => {
    const [xa] = race(S, T, { ava: { lean: 0.35, head: [0.1, 0, 0] }, af: talk(T, 'a2', 'stareYell', 'angry') });
    hill(S, T, 'night', [xa, null, 2], true, [24, 16, 24], 26); race(S, T, { ava: { lean: 0.35, head: [0.1, 0, 0] }, af: talk(T, 'a2', 'stareYell', 'angry') });
    crowd(S, T, 0.9, 0.6); clockAt(S, T);
    const hd = headAt(S.ava);
    S.keyAt(hd.x + 3, hd.y + 1.2, hd.z + 2, 8);
    cam(C, T, u, [hd.x + 4.4, hd.y - 0.25, hd.z + 1.6], null, [hd.x, hd.y - 0.15, hd.z], null, 40, 0.09, (q) => q);
  }, { count: true });
  // 23. "Two! Ava leaned low,": she flattens herself on the sled; the bump ahead
  add(ls('n11') - 0.1, NIGHT, (T, t, u, S, C) => {
    const low = smooth(w('n11', 2), w('n11', 3), T);
    const P = { ava: low > 0.5 ? LOW() : { lean: 0.5 } };
    const [xa] = race(S, T, P);
    hill(S, T, 'night', [xa, null, 2], true, [30, 20, 30], 26); race(S, T, P);
    crowd(S, T, 0.9, 0.7); clockAt(S, T);
    cam(C, T, u, [xa - 9.5, GY(xa, 0) + 4.6, 4.0], null, [xa + 6, GY(xa + 6, 0) + 0.8, 1.6], null, 50, 0.07, (q) => q);
  }, { count: true });
  // 24. "...hit the big bump,": from the side: the red sled hits the bump and lifts
  add(w('n11', 4) - 0.1, NIGHT, (T, t, u, S, C) => {
    const P = { ava: LOW() };
    race(S, T, P); hill(S, T, 'night', [BUMP, null, 2], true, [30, 20, 30], 26); race(S, T, P);
    crowd(S, T, 0.9, 0.8); clockAt(S, T);
    cam(C, T, u, [BUMP + 1, prof(BUMP) + 1.8, 13], [BUMP + 3, prof(BUMP) + 2.2, 13], [BUMP - 1, prof(BUMP) + 1.4, 0], [BUMP + 4, prof(BUMP) + 2.6, 0], 44, 0.05);
  }, { count: true });
  // 25. "...and flew!": slow motion: Ava in the air against the moon and the town lights; the crowd's arms go up
  add(w('n11', 8) - 0.1, NIGHT, (T, t, u, S, C) => {
    const tt = tBump + 0.55 + (T - (w('n11', 8) - 0.1)) * 0.3;   // slow motion
    const P = { ava: { lean: 0.1, armL: [-2.6, 0, -0.5], armR: [-2.6, 0, 0.5], legL: [-1.2, 0, 0], legR: [-1.9, 0, 0] }, af: 'starry' };
    race(S, tt, P); hill(S, tt, 'night', [ax(tt), null, 2], true, [30, 20, 30], 2); race(S, tt, P);
    crowd(S, tt, 0.4, 1.0); clockAt(S, T);
    const xa = ax(tt), y = GY(xa, LANE.ava) + air(tt);
    cam(C, T, u, [xa + 6.0, GY(xa + 6.0, 6.2) + 0.6, 6.2], null, [xa, y + 1.6, LANE.ava], null, 50, 0.01, (q) => q);
  }, { count: true });
  // 26. "One! And at the very last second,": both, side by side, the finish banner rushing up (from behind, low)
  add(ls('n12') - 0.1, NIGHT, (T, t, u, S, C) => {
    const P = { ava: { lean: 0.5 }, rose: { lean: 0.4 } };
    const [xa] = race(S, T, P); hill(S, T, 'night', [xa + 6, null, 0], true, [30, 20, 30], 10); race(S, T, P);
    crowd(S, T, 1.0, 0.9); clockAt(S, T);
    cam(C, T, u, [xa - 12, GY(xa, 0) + 4.2, 0.2], null, [xa + 8, GY(xa + 8, 0) + 2.4, 0], null, 50, 0.05, (q) => q);
  }, { count: true });
  // 27. "...the lantern sled slowed down. Just a little.": the rider's mitten drags in the snow; up to her eyes: a smile
  add(w('n12', 7) - 0.1, NIGHT, (T, t, u, S, C) => {
    const drag = smooth(tSlow - 0.25, tSlow + 0.1, T), smileT = w('n12', 12);
    const P = { ava: { lean: 0.5 }, rose: { armR: [-0.25 + 0.15 * drag, 0, 0.35 + 0.8 * drag], head: [-0.15, 0.3 * smooth(smileT - 0.3, smileT, T), 0] }, rf: T > smileT ? 'sweet' : 'serious' };
    const [, xl] = race(S, T, P); hill(S, T, 'night', [xl, null, -2], true, [24, 16, 24], 8); race(S, T, P);
    crowd(S, T, 1.0, 0.9); clockAt(S, T);
    const h = S.hand(S.rose, true);
    if (drag > 0.1) S.burst([h.x - 0.6, GY(h.x, h.z) + 0.3, h.z], 2.4, 0.5 * drag, T * 3);
    const up = smooth(smileT - 0.6, smileT - 0.1, T), hd = headAt(S.rose), gh = GY(h.x, h.z);
    cam(C, T, u, [lerp(h.x + 3.6, hd.x + 4.2, up), lerp(gh + 2.0, hd.y + 0.3, up), lerp(h.z - 2.6, hd.z - 1.6, up)], null, [lerp(h.x, hd.x, up), lerp(gh + 0.3, hd.y - 0.3, up), lerp(h.z, hd.z, up)], null, 42, 0.02, (q) => q);
  }, { count: true });
  // 28. "Ava crossed the line first.": she bursts through the ribbon; 12:00:00
  add(ls('n13') - 0.1, HOT, (T, t, u, S, C) => {
    const P = { ava: { lean: 0.2, armL: [-2.6, 0, -0.6], armR: [-2.6, 0, 0.6] }, af: T > tLine ? 'hugeGrin' : 'yell' };
    race(S, T, P); hill(S, T, 'night', [FIN, null, 0]); race(S, T, P);
    crowd(S, T, 1.0, 1.0); clockAt(S, T);
    S.ribbonAt(smooth(tLine - 0.05, tLine + 0.4, T), T);
    S.fireworks(T, tLine + 0.4, true, [230, 56, -4], 34, 0.3);
    cam(C, T, u, [FIN + 10, S.finY + 2.8, 4.5], [FIN + 11, S.finY + 3.0, 5.0], [FIN - 1, S.finY + 1.8, 1.2], null, 48, 0.03 + 0.08 * (1 - clamp(T - tLine)) * (T > tLine ? 1 : 0));
  }, { count: true });
  // 29. "And the sky exploded with fireworks.": wide: fireworks over the town, Ava standing on her sled, arms up
  add(w('n13', 5) - 0.1, HOT, (T, t, u, S, C) => {
    hill(S, T, 'night', [FIN + 10, null, 0], true, [50, 30, 50]);
    crowd(S, T, 1.0, 1.0); S.clock('hny');
    S.fireworks(T, w('n13', 5) - 0.5, true, [228, 48, -2], 40, 0.26);
    S.sledAt(S.red, FIN + 8, LANE.ava, 0.3); S.put(S.ava, FIN + 8, LANE.ava, -Math.PI / 2 + 0.3, { armL: [-2.8, 0, -0.5 + 0.2 * Math.sin(T * 8)], armR: [-2.8, 0, 0.5 - 0.2 * Math.sin(T * 8)], bob: Math.max(0, Math.sin(T * 9)) * 0.4 }, 'laugh', GY(FIN + 8, LANE.ava) + 0.45);
    S.sledAt(S.lan, FIN + 5, LANE.lan - 1.5, -0.4); S.lantern(1, T); S.put(S.rose, FIN + 4, LANE.lan - 3.2, -Math.PI / 2 - 0.6, {}, 'serious'); S.scarf(S.rose, 0);
    cam(C, T, u, [FIN - 12, S.finY + 4.2, 4.5], [FIN - 13, S.finY + 5.2, 5.0], [FIN + 30, S.finY + 18, -2], null, 50, 0.01);
  });

  // ===== THE RIDER =====
  // 30. "Wait. Who are you?": Ava walks up to the rider, who stands by the lantern sled; fireworks behind
  add(ls('a3') - 0.1, HOT, (T, t, u, S, C) => {
    hill(S, T, 'night', [FIN + 6, null, -3]);
    crowd(S, T, 0.6, 0.5); S.clock('hny');
    S.fireworks(T, ls('a3') - 1.8, true, [232, 50, -10], 40, 0.34);
    const ax_ = lerp(FIN + 4.5, FIN + 2.6, smooth(0, 1.2, t));
    S.put(S.ava, ax_, -2.6, -Math.PI / 2 + 0.25, t < 1.2 ? { walk: T * 5, walkAmp: 0.35 } : {}, talk(T, 'a3', 'gasp', 'stare'));
    S.sledAt(S.lan, FIN - 1.6, -5.4, 0.3); S.lantern(1, T);
    S.put(S.rose, FIN - 0.2, -4.0, Math.PI / 2 - 0.3, {}, 'serious'); S.scarf(S.rose, 0);
    S.keyAt(FIN + 2, S.finY + 4, -1, 6);
    cam(C, T, u, [FIN + 3.6, S.finY + 3.4, 4.6], [FIN + 3.3, S.finY + 3.3, 4.1], [FIN + 1.0, S.finY + 2.6, -3.4], null, 44, 0.008);
  });
  // 31. "The rider pulled down her scarf.": close: the mitten pulls the scarf down; it's Grandma, smiling
  add(ls('n14') - 0.1, HOT, (T, t, u, S, C) => {
    hill(S, T, 'night', [FIN, null, -4], true, [20, 14, 20]);
    S.fireworks(T, ls('n14') - 2.6, true, [210, 46, -36], 40, 0.36);
    const pull = smooth(w('n14', 2), w('n14', 5) + 0.1, T);
    S.put(S.rose, FIN - 0.2, -4.0, Math.PI / 2 - 0.3, { armR: [-2.4 + 0.8 * pull, 0, 0.35], head: [0.05, 0, 0] }, pull > 0.6 ? 'smile' : 'serious'); S.scarf(S.rose, pull);
    S.lantern(1, T); S.sledAt(S.lan, FIN - 1.6, -5.4, 0.3);
    const p = S.rose.root.position;
    S.keyAt(p.x + 3.0, p.y + 4.6, p.z + 1.6, 6, 0xffd0a0);
    const hd = headAt(S.rose);
    cam(C, T, u, [hd.x + 5.6, hd.y + 0.3, hd.z + 1.8], [hd.x + 4.8, hd.y + 0.25, hd.z + 1.5], [hd.x, hd.y - 0.35, hd.z], null, 40, 0.005);
  });
  // 32. "Grandma?!": Ava, close, shocked; a firework flash
  add(ls('a4') - 0.1, HOT, (T, t, u, S, C) => {
    hill(S, T, 'night', [FIN + 2, null, -3], true, [20, 14, 20]);
    S.fireworks(T, ls('a4') - 1.4, true, [150, 52, 40], 40, 0.3);
    S.put(S.ava, FIN + 2.6, -2.6, -Math.PI / 2 + 0.25, { head: [-0.12, 0, 0], armL: [-0.4, 0, 0.9], armR: [-0.4, 0, -0.9] }, T > w('a4', 0) - 0.1 ? 'shock' : 'gasp');
    const p = S.ava.root.position;
    S.keyAt(p.x - 2.6, p.y + 4.4, p.z + 0.6, 6);
    cam(C, T, u, [p.x - 3.8, p.y + 3.7, p.z - 0.9], [p.x - 3.3, p.y + 3.7, p.z - 0.8], [p.x, p.y + 3.45, p.z], null, 38, 0.02);
  });
  // 33. "Fifty years ago, I beat it too.": Grandma, warmly; an old photo: young Rose under the FINISH banner, 1976
  add(ls('g1') - 0.1, HOT, (T, t, u, S, C) => {
    hill(S, T, 'night', [FIN, null, -3], true, [24, 16, 24]);
    S.fireworks(T, ls('g1') - 2.2, true, [220, 50, 30], 40, 0.36);
    S.put(S.rose, FIN - 0.2, -4.0, Math.PI / 2 - 0.3, { armR: [-0.6, 0, -0.1] }, talk(T, 'g1', 'happy', 'smile')); S.scarf(S.rose, 1);
    S.put(S.ava, FIN + 2.6, -2.6, -Math.PI / 2 + 0.25, {}, 'stare');
    S.sledAt(S.lan, FIN - 1.6, -5.4, 0.3); S.lantern(1, T);
    const p = S.rose.root.position;
    S.keyAt(p.x + 3.0, p.y + 4.6, p.z + 1.6, 6, 0xffd0a0);
    cam(C, T, u, [p.x + 6.4, p.y + 4.0, p.z + 3.0], [p.x + 5.8, p.y + 3.9, p.z + 2.7], [p.x + 1.2, p.y + 3.4, p.z + 0.6], null, 40, 0.005);
  }, { photo: { t0: () => w('g1', 0), t1: () => w('g1', 7) - 0.15 } });
  // 34. "And whoever beats it... rides it next.": she unhooks the lantern and hands it to Ava; its light on Ava's face
  N.give = w('g1', 11) - 0.2;
  add(w('g1', 7) - 0.1, HOT, (T, t, u, S, C) => {
    hill(S, T, 'night', [FIN, null, -3], true, [24, 16, 24]);
    S.fireworks(T, ls('g1') - 0.4, true, [226, 48, -12], 40, 0.36);
    const give = smooth(N.give - 0.4, N.give + 0.3, T);
    S.put(S.rose, FIN + 0.2, -3.6, Math.PI / 2 - 0.25, { armR: [-1.3 - 0.2 * give, 0, -0.1], head: [0.1, 0, 0] }, talk(T, 'g1', 'happy', 'smile')); S.scarf(S.rose, 1);
    S.put(S.ava, FIN + 2.4, -2.6, -Math.PI / 2 + 0.25, { armL: [-1.2 * give, 0, 0.1], armR: [-1.2 * give, 0, -0.1] }, give > 0.5 ? 'starry' : 'stare');
    // the lantern itself, carried between them (the sled's lantern, moved)
    S.sledAt(S.lan, FIN - 2.0, -5.6, 0.3);
    const L = S.lan.userData.L, a = S.hand(S.rose, true), b = S.hand(S.ava, true), c = S.hand(S.ava, false);
    const hp = new THREE.Vector3().lerpVectors(a, b.clone().add(c).multiplyScalar(0.5), give); hp.y -= 0.45;
    S.lan.updateMatrixWorld(true); L.position.copy(S.lan.worldToLocal(hp.clone()));
    S.lantern(1, T);
    S.keyAt(hp.x + 1, hp.y + 1, hp.z + 1.5, 4, 0xffc070);
    cam(C, T, u, [FIN + 1.9, S.finY + 3.6, 5.0], [FIN + 1.7, S.finY + 3.5, 4.4], [FIN + 1.3, S.finY + 2.6, -3.1], null, 42, 0.005);
  });
  // 35. "So what did you wish for?": Ava, holding the lantern, looking up at her
  add(ls('a5') - 0.1, HOT, (T, t, u, S, C) => {
    hill(S, T, 'night', [FIN, null, -3], true, [24, 16, 24]);
    S.fireworks(T, ls('a5') - 1.0, true, [150, 56, 46], 40, 0.36);
    S.put(S.ava, FIN + 2.4, -2.6, -Math.PI / 2 + 0.25, { armL: [-1.1, 0, 0.12], armR: [-1.1, 0, -0.12], head: [0.18, 0, 0] }, talk(T, 'a5', 'happy', 'smile'));
    S.put(S.rose, FIN + 0.2, -3.6, Math.PI / 2 - 0.25, {}, 'smile'); S.scarf(S.rose, 1);
    S.sledAt(S.lan, FIN - 2.0, -5.6, 0.3);
    const L = S.lan.userData.L, b = S.hand(S.ava, true), c = S.hand(S.ava, false);
    const hp = b.clone().add(c).multiplyScalar(0.5); hp.y -= 0.45; S.lan.updateMatrixWorld(true); L.position.copy(S.lan.worldToLocal(hp.clone()));
    S.lantern(1, T); S.keyAt(hp.x + 1, hp.y + 1, hp.z + 1.5, 4, 0xffc070);
    const hd = headAt(S.ava);
    cam(C, T, u, [hd.x - 3.0, hd.y + 0.3, hd.z + 3.4], [hd.x - 2.7, hd.y + 0.28, hd.z + 3.0], [hd.x, hd.y - 0.3, hd.z], null, 40, 0.005);
  });
  // 36. "That somebody would finally beat me.": she chuckles and pulls Ava into a hug; fireworks
  add(ls('g2') - 0.1, HOT, (T, t, u, S, C) => {
    hill(S, T, 'night', [FIN, null, -3], true, [30, 20, 30]);
    S.fireworks(T, ls('g2') - 0.6, true, [226, 50, -6], 40, 0.3);
    const hug = smooth(w('g2', 4), w('g2', 5) + 0.4, T);
    S.put(S.rose, FIN + 0.4 + hug * 0.6, -3.5, Math.PI / 2 - 0.25, { armL: [-1.5 * hug, 0, 0.7 * hug], armR: [-1.5 * hug, 0, -0.7 * hug], head: [0.05, 0, 0.1 * Math.sin(T * 6) * (1 - hug)] }, talk(T, 'g2', 'laugh', 'tiredSmile')); S.scarf(S.rose, 1);
    S.put(S.ava, FIN + 2.4 - hug * 0.4, -2.7, -Math.PI / 2 + 0.25, { armL: [-1.5 * hug, 0, 0.6 * hug], armR: [-1.5 * hug, 0, -0.6 * hug] }, hug > 0.5 ? 'sweet' : 'laugh');
    S.sledAt(S.lan, FIN - 2.0, -5.6, 0.3); S.lantern(1, T);
    cam(C, T, u, [FIN + 1.8, S.finY + 3.6, 5.4], [FIN + 2.0, S.finY + 3.9, 6.6], [FIN + 1.4, S.finY + 2.7, -3.1], null, 42, 0.005);
  });

  // ===== A YEAR LATER =====
  // 37. "Now Ava rides the lantern sled.": the top of the hill, next New Year's Eve; Ava in the scarf, the lantern lit, beside a small kid
  add(ls('n15') - 0.1, NIGHT, (T, t, u, S, C) => {
    hill(S, T, 'night', [TOP + 4, H0, 0], true, [30, 20, 30]);
    crowd(S, T, 0.2);
    S.sledAt(S.lan, TOP + 3, LANE.lan); S.ride(S.ava, S.lan, RIDE({ head: [0, 0.5, 0] }), 'serious', [-0.2, -0.62, 0]); S.scarf(S.ava, 0); S.lantern(1, T);
    S.sledAt(S.red, TOP + 3, LANE.ava); S.ride(S.kid, S.red, RIDE({ head: [0, -0.3, 0] }), 'determined', [-0.2, -0.5, 0]);
    S.keyAt(TOP + 8, H0 + 3, 4, 8);
    cam(C, T, u, [TOP + 15, H0 + 4.0, 1.2], [TOP + 13.6, H0 + 3.8, 1.0], [TOP + 2.6, H0 + 2.0, 0], null, 44, 0.008);
  }, { time: { text: '🎆 ONE YEAR LATER', t0: () => ls('n15') } });
  // 38. "And every year, at the very last second,": the finish rushing up, the kid and the lantern side by side
  const tK = w('n15', 6) - 0.1, tKend = w('n15', 14) - 0.1;
  const kx = (T) => lerp(146, 156.5, (T - tK) / (tKend - tK + 1.8));
  add(tK, NIGHT, (T, t, u, S, C) => {
    const x = kx(T);
    hill(S, T, 'night', [x + 6, null, 0], true, [30, 20, 30], 10);
    crowd(S, T, 1.0, 0.9);
    S.sledAt(S.red, x + 0.2, LANE.ava); S.ride(S.kid, S.red, RIDE({ lean: 0.5 }), 'yell', [-0.2, -0.5, 0]);
    S.sledAt(S.lan, x, LANE.lan); S.ride(S.ava, S.lan, RIDE({ lean: 0.4 }), 'serious', [-0.2, -0.62, 0]); S.scarf(S.ava, 0); S.lantern(1, T);
    S.sprayAt(0, x + 0.2, LANE.ava, T, 1, 14); S.sprayAt(1, x, LANE.lan, T, 1, 14);
    cam(C, T, u, [x - 12, GY(x, 0) + 4.2, 0.2], null, [x + 8, GY(x + 8, 0) + 2.4, 0], null, 50, 0.05, (q) => q);
  });
  // 39. "...she slows down. Just a little.": her mitten in the snow; the kid shoots ahead through the ribbon; her eyes smile
  N.END = le('n15') + 0.3;
  add(tKend, NIGHT, (T, t, u, S, C, fx) => {
    const x = kx(T), drag = smooth(tKend + 0.2, tKend + 0.6, T), kidX = x + 0.2 + 2.4 * smooth(tKend + 0.5, tKend + 2.4, T);
    hill(S, T, 'night', [x, null, -2], true, [24, 16, 24], 8);
    crowd(S, T, 1.0, 1.0);
    S.sledAt(S.red, kidX, LANE.ava); S.ride(S.kid, S.red, RIDE({ lean: 0.4 }), kidX > FIN ? 'hugeGrin' : 'yell', [-0.2, -0.5, 0]);
    S.ribbonAt(smooth(FIN - 0.6, FIN + 1.0, kidX), T);
    S.sledAt(S.lan, x, LANE.lan); S.ride(S.ava, S.lan, RIDE({ armR: [-0.25 + 0.15 * drag, 0, 0.35 + 0.8 * drag], head: [-0.1, 0.35, 0] }), T > w('n15', 17) ? 'sweet' : 'serious', [-0.2, -0.62, 0]); S.scarf(S.ava, 0); S.lantern(1, T);
    S.sprayAt(0, kidX, LANE.ava, T, 1, 14);
    const h = S.hand(S.ava, true); if (drag > 0.1) S.burst([h.x - 0.6, GY(h.x, h.z) + 0.3, h.z], 2.2, 0.5 * drag, T * 3);
    if (T > N.END - 0.4) S.fireworks(T, N.END - 0.4, true, [226, 50, -4], 40, 0.3);
    const gy = GY(x, LANE.lan), up = smooth(w('n15', 17) - 0.5, w('n15', 17), T);
    cam(C, T, u, [x + lerp(5.4, 3.4, up), gy + lerp(2.4, 3.2, up), LANE.lan - lerp(6.0, 2.2, up)], null, [lerp(x + 2.5, x - 0.1, up), gy + lerp(1.2, 2.8, up), lerp(0.6, LANE.lan, up)], null, 42, 0.01, (q) => q);
    fx.fade = 0.45 * smooth(N.END, N.END + 0.5, T);
  }, { card: true });
  return { shots };
}

// ================= 2D: grain, chips, the countdown, the stopwatch, the tally, the old photo, end card =================
const FONT = (w, px, fam = 'Montserrat') => `${w} ${px}px ${fam}, 'Noto Color Emoji'`;
function fit(ctx, text, px, maxW, wgt = 900, fam = 'Montserrat') { ctx.font = FONT(wgt, px, fam); const tw = ctx.measureText(text).width; if (tw > maxW) { px = Math.floor(px * maxW / tw); ctx.font = FONT(wgt, px, fam); } return px; }
function outlined(ctx, text, x, y, px, color, maxW, fam = 'Montserrat') {
  px = fit(ctx, text, px, maxW, 900, fam);
  ctx.lineJoin = 'round'; ctx.lineWidth = px * 0.18; ctx.strokeStyle = '#000'; ctx.strokeText(text, x, y); ctx.fillStyle = color; ctx.fillText(text, x, y);
}
function grain(ctx, W, H, T) {
  const r = rng(Math.floor(T * 30) + 7);
  ctx.save();
  for (let i = 0; i < 1200; i++) { const v = r() < 0.5 ? 0 : 255; ctx.fillStyle = `rgba(${v},${v},${v},${0.04 + r() * 0.05})`; ctx.fillRect(r() * W, r() * H, 1 + r() * 2.2, 1 + r() * 2.2); }
  ctx.restore();
}
function chip(ctx, W, H, text, a, y = 0.14, fg = '#ffd780') {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = FONT(900, 46); const tw = ctx.measureText(text).width;
  ctx.fillStyle = 'rgba(14,18,32,0.74)'; ctx.beginPath(); ctx.roundRect(W / 2 - tw / 2 - 34, H * y - 42, tw + 68, 84, 42); ctx.fill();
  ctx.strokeStyle = fg; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = fg; ctx.fillText(text, W / 2, H * y + 2); ctx.restore();
}
// the big countdown number (and HAPPY NEW YEAR at zero)
function countdown(ctx, W, H, T) {
  const C = N.count; if (!C || T < C[0][0] || T > N.lineOut + 0.4) return;
  // whole seconds between the spoken anchors
  let n = 10, t0 = C[0][0];
  for (let i = 0; i < C.length - 1; i++) { const [ta, a] = C[i], [tb, b] = C[i + 1]; if (T >= ta && T < tb) { const k = (T - ta) / (tb - ta) * (a - b); n = a - Math.floor(k + 1e-6); t0 = ta + Math.floor(k + 1e-6) / (a - b) * (tb - ta); } }
  if (T >= N.line) { n = 0; t0 = N.line; }
  const age = T - t0, k = clamp(age / 0.22), s = 1 + 0.5 * (1 - easeOut(k)), out = clamp((T - N.lineOut) / 0.4);
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.globalAlpha = clamp(k * 1.5) * (1 - out);
  ctx.translate(W / 2, H * 0.2); ctx.scale(s, s);
  if (n > 0) { const col = n <= 3 ? '#ff5a4a' : '#ffd34d'; ctx.shadowColor = col; ctx.shadowBlur = 40; outlined(ctx, String(n), 0, 0, 260, col, W * 0.8); }
  else { ctx.shadowColor = '#ffd34d'; ctx.shadowBlur = 30; outlined(ctx, '🎆 HAPPY', 0, -60, 120, '#ffd34d', W * 0.9); outlined(ctx, 'NEW YEAR! 🎆', 0, 70, 120, '#ffffff', W * 0.9); }
  ctx.restore();
}
function stopwatch(ctx, W, H, T, t0, t1) {
  if (T < t0 || T > t1 + 0.3) return;
  const a = clamp((T - t0) / 0.2) * (1 - clamp((T - t1) / 0.3));
  const times = ['00:41.2', '00:38.7', '00:35.1', '00:31.9'], k = Math.min(3, Math.floor((T - t0) / ((t1 - t0) / 4)));
  ctx.save(); ctx.globalAlpha = a; ctx.translate(W * 0.5, H * 0.3);
  ctx.fillStyle = '#f4f4f4'; ctx.strokeStyle = '#1a1c24'; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.arc(0, 0, 150, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1a1c24'; ctx.fillRect(-26, -200, 52, 44); ctx.fillRect(-46, -214, 92, 22);
  const ang = (T - t0) * 9; ctx.strokeStyle = '#d9303d'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(ang) * 120, -Math.cos(ang) * 120); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; outlined(ctx, times[k], 0, 210, 84, k === 3 ? '#7dff8a' : '#ffffff', W * 0.7);
  ctx.restore();
}
function tally(ctx, W, H, T, t0) {
  const a = T - t0; if (a <= 0) return;
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let i = 0; i < 4; i++) { const k = clamp((a - i * 0.22) / 0.2); if (k <= 0) continue; const s = 1 + 0.6 * (1 - easeOut(k));
    ctx.save(); ctx.globalAlpha = k; ctx.translate(W * (0.2 + i * 0.2), H * 0.2); ctx.scale(s, s); outlined(ctx, '❌', 0, 0, 120, '#ff4a3a', 200); ctx.restore(); }
  const k = clamp((a - 0.9) / 0.25); if (k > 0) { ctx.globalAlpha = k; outlined(ctx, 'LOST: 4 YEARS IN A ROW', W / 2, H * 0.29, 62, '#ffffff', W * 0.86); }
  ctx.restore();
}
function starts(ctx, W, H, T, t0) {
  if (T < t0) return;
  const n = 309 + Math.floor((T - t0) / 0.62);
  chip(ctx, W, H, `🏁 START #${n}`, clamp((T - t0) / 0.2), 0.14, '#ffffff');
}
function photo(ctx, W, H, T, t0, t1) {
  if (T < t0 || T > t1 + 0.3) return;
  const a = clamp((T - t0) / 0.3) * (1 - clamp((T - t1) / 0.3)), k = easeOut(clamp((T - t0) / 0.4));
  ctx.save(); ctx.globalAlpha = a; ctx.translate(W * 0.5, H * 0.33); ctx.rotate(-0.06); ctx.scale(lerp(0.8, 1, k), lerp(0.8, 1, k));
  const pw = W * 0.62, ph = pw * 1.05;
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 40; ctx.fillStyle = '#f2e8d0'; ctx.fillRect(-pw / 2, -ph / 2, pw, ph); ctx.shadowBlur = 0;
  const ix = -pw / 2 + 24, iy = -ph / 2 + 24, iw = pw - 48, ih = ph * 0.78;
  const gr = ctx.createLinearGradient(0, iy, 0, iy + ih); gr.addColorStop(0, '#3a3024'); gr.addColorStop(1, '#8a7a60'); ctx.fillStyle = gr; ctx.fillRect(ix, iy, iw, ih);
  ctx.fillStyle = '#d8ccb0'; ctx.fillRect(ix, iy + ih * 0.72, iw, ih * 0.28);
  // the finish banner and its posts
  ctx.fillStyle = '#6a5a48'; ctx.fillRect(ix + iw * 0.1, iy + ih * 0.18, 12, ih * 0.56); ctx.fillRect(ix + iw * 0.9 - 12, iy + ih * 0.18, 12, ih * 0.56);
  ctx.fillStyle = '#a89070'; ctx.fillRect(ix + iw * 0.1, iy + ih * 0.16, iw * 0.8, ih * 0.11);
  ctx.fillStyle = '#3a3024'; ctx.font = FONT(900, 34); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('FINISH', 0, iy + ih * 0.215);
  // young Rose holding her sled up, grinning
  const cx = 0, gy = iy + ih * 0.8;
  ctx.fillStyle = '#7a6a54'; ctx.fillRect(cx - 34, gy - 120, 68, 80); ctx.fillStyle = '#c8b090'; ctx.fillRect(cx - 28, gy - 176, 56, 56);
  ctx.fillStyle = '#4a3a2a'; ctx.fillRect(cx - 30, gy - 188, 60, 18); ctx.fillRect(cx - 40, gy - 180, 14, 40); ctx.fillRect(cx + 26, gy - 180, 14, 40);
  ctx.fillStyle = '#2a2018'; ctx.fillRect(cx - 14, gy - 160, 7, 9); ctx.fillRect(cx + 7, gy - 160, 7, 9);
  ctx.lineWidth = 4; ctx.strokeStyle = '#2a2018'; ctx.beginPath(); ctx.arc(cx, gy - 142, 12, 0.1, Math.PI - 0.1); ctx.stroke();
  ctx.fillStyle = '#5a4a3a'; ctx.fillRect(cx - 30, gy - 40, 26, 40); ctx.fillRect(cx + 4, gy - 40, 26, 40);
  ctx.save(); ctx.translate(cx + 70, gy - 140); ctx.rotate(-0.5); ctx.fillStyle = '#6a5038'; ctx.fillRect(-14, -70, 28, 140); for (let i = 0; i < 5; i++) ctx.fillRect(-26, -60 + i * 28, 52, 8); ctx.restore();
  ctx.fillStyle = '#5a4a3a'; ctx.fillRect(cx + 26, gy - 118, 40, 14);
  // the handwritten caption
  ctx.fillStyle = '#3a2a1a'; ctx.font = `italic 700 ${Math.round(pw * 0.08)}px "DejaVu Serif"`; ctx.fillText('Rose, New Year 1976 ★', 0, iy + ih + (ph - ih - 24) / 2);
  // sepia wash, scratches
  ctx.fillStyle = 'rgba(160,120,60,0.18)'; ctx.fillRect(ix, iy, iw, ih);
  const r = rng(9); ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 2; for (let i = 0; i < 6; i++) { const x = ix + r() * iw; ctx.beginPath(); ctx.moveTo(x, iy); ctx.lineTo(x + (r() - 0.5) * 20, iy + ih); ctx.stroke(); }
  ctx.restore();
}

export function overlay(ctx, T, W, H, i) {
  const x = EXTRA[i];
  if (x && x.chip) chip(ctx, W, H, '📜 TOWN LEGENDS #10', clamp(T / 0.3) * (1 - clamp((T - 3.2) / 0.4)));
  if (x && x.time) { const t0 = x.time.t0(); chip(ctx, W, H, x.time.text, clamp((T - t0) / 0.3) * (1 - clamp((T - t0 - 2.4) / 0.4)), 0.14, '#ffffff'); }
  if (x && x.name) { const t0 = x.name.t0(); chip(ctx, W, H, x.name.text, clamp((T - t0) / 0.3) * (1 - clamp((T - t0 - 2.2) / 0.4)), x.name.y, '#ffd780'); }
  if (x && x.label) { const t0 = x.label.t0(); chip(ctx, W, H, x.label.text, clamp((T - t0) / 0.3), 0.14, x.label.color); }
  if (x && x.watch) stopwatch(ctx, W, H, T, x.watch.t0(), x.watch.t1());
  if (x && x.tally) tally(ctx, W, H, T, x.tally.t0());
  if (x && x.starts) starts(ctx, W, H, T, x.starts.t0());
  if (x && x.photo) photo(ctx, W, H, T, x.photo.t0(), x.photo.t1());
  if (x && x.count) countdown(ctx, W, H, T);
  if (x && x.card) {
    const a = clamp((T - N.END) / 0.4);
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    outlined(ctx, '📜 TOWN LEGENDS #10', W / 2, H * 0.33, 70, '#ffd780', W * 0.86);
    outlined(ctx, 'THE LANTERN', W / 2, H * 0.415, 116, '#ffffff', W * 0.9, '"DejaVu Serif"');
    outlined(ctx, 'SLED 🏮', W / 2, H * 0.48, 116, '#ffffff', W * 0.9, '"DejaVu Serif"');
    outlined(ctx, 'FOLLOW FOR THE NEXT LEGEND 👆', W / 2, H * 0.56, 52, '#ffffff', W * 0.86);
    ctx.restore();
  }
  grain(ctx, W, H, T);
}
