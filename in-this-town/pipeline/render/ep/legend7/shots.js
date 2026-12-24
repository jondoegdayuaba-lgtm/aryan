// Shot list for "Town Legends #7: The Kite That Flies at Four": a bright storyteller legend. A yellow kite flies over
// the rooftops every afternoon at four, rain or shine, even with no wind; nobody knows who holds the string. Nora, 9,
// follows it across the park, over the creek, past the water tower and up Hill Street to the very last house; she
// knocks, the cat bolts, and inside sits old Mr. Odell with the string on a fishing reel and a big fan blowing out of
// the window. His granddaughter lives across the valley: when she sees his kite she flies a red one back. Nora tells
// her class, the class tells the town, and now at four the valley sky is full of kites, the yellow and the little
// red one side by side in the middle. Chips, knocks, the end card.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, smooth, clamp, noise1, rng } from '/src/lib.js';
import { makeValley, makeSchool, G, WH, EH, OX, OD, FL, DOORZ, WINZ, SILL, WTOP, CHAIR, FAN, WP, TOWER, CREEK, STONES, HALL, FLAG, KY, KR, GD, GDY, DESKS } from './sets.js';

export const makers = { valley: () => makeValley(), school: () => makeSchool() };
export const captionStyle = { size: 88, weight: 900, stroke: 0.16, shadow: 0.55, y: 0.73, color: '#ffffff', voiceColor: '#ffd780', voiceScale: 1.15 };
export const style = { roblox: true };

const EXTRA = [];
let END_T = 0;

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s, le = (id) => line(id).e, w = (id, i) => line(id).words[i].s;
  const talk = (T, id, open, shut) => { const L = line(id); if (!L || T < L.s || T > L.e + 0.05) return shut; const on = L.words.some((x) => T >= x.s && T <= x.e + 0.03); return on && Math.sin(T * 26) > -0.35 ? open : shut; };
  const shots = [];
  const add = (start, set, fx, run, x2 = null) => { EXTRA[shots.length] = x2; shots.push({ start, set, fx, run: (T, t, u, S, C, f) => { run(T, t, u, S, C, f); S.layout(C); } }); };
  const setCam = (C, T, p, l, fov, shake) => {
    C.position.set(p[0] + noise1(T * 0.9, 1) * shake, p[1] + noise1(T * 0.8, 2) * shake, p[2] + noise1(T * 0.7, 3) * shake);
    C.up.set(0, 1, 0); C.lookAt(l[0] + noise1(T * 0.6, 4) * shake * 0.6, l[1] + noise1(T * 0.5, 5) * shake * 0.6, l[2]);
    C.fov = fov; C.near = 0.1; C.far = 6000; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
  };
  const cam = (C, T, u, a, b, la, lb, fov = 44, shake = 0.02, e = ease) => { const k = e(clamp(u)); setCam(C, T, lerpV(a, b ?? a, k), lerpV(la, lb ?? la, k), fov, shake); };
  const face = (from, to) => Math.atan2(to[0] - from[0], to[1] - from[1]);
  const GOLD = { exposure: 1.02, bloom: [0.3, 0.5, 0.86], vignette: 0.42, sat: 1.1, sepia: 0.06 };
  const SKYF = { exposure: 1.04, bloom: [0.36, 0.55, 0.82], vignette: 0.4, sat: 1.12, sepia: 0.05 };
  const RAIN = { exposure: 1.08, bloom: [0.3, 0.5, 0.86], vignette: 0.5, sat: 0.82, sepia: 0.02 };
  const ROOM = { exposure: 1.08, bloom: [0.34, 0.5, 0.84], vignette: 0.46, sat: 1.08, sepia: 0.08 };
  const LATE = { exposure: 1.04, bloom: [0.42, 0.55, 0.8], vignette: 0.48, sat: 1.16, sepia: 0.12 };
  const CLASS = { exposure: 1.04, bloom: [0.3, 0.5, 0.88], vignette: 0.42, sat: 1.08, sepia: 0.04 };
  const valley = (S, m, c, k = 0.7) => { S.reset(m); S.sunOn(c[0], c[2], k); };
  const SW = 0.5;   // the main street's sidewalk top
  // walking along a straight line between two times
  const walk = (S, c, T, t0, t1, a, b, pose = {}, f = 'neutral', y = null, rate = 8) => {
    const k = clamp((T - t0) / (t1 - t0)), x = lerp(a[0], b[0], k), z = lerp(a[1], b[1], k), moving = T > t0 && T < t1;
    return S.put(c, x, z, face(a, b), moving ? { walk: T * rate, walkAmp: 0.6, ...pose } : pose, f, y === null ? null : (typeof y === 'function' ? y(x) : y));
  };
  // the room
  const RY = WH + FL;
  const ROD_AIM = [OX + 1.0, RY + 7.8, WINZ - 0.7];
  const odellSit = (S, T, pose = {}, f = 'smile') => {
    S.put(S.odell, CHAIR[0] + 0.3, CHAIR[1], Math.PI / 2, { sit: true, armR: [-1.25, 0, -0.05], armL: [-1.0, 0, 0.25], ...pose }, f, RY + 0.1);
    S.holdRod(S.odell, ROD_AIM); S.crank.rotation.x = T * 4;
  };
  const room = (S, T, kp = KY, lamp = 1) => {
    valley(S, 'gold', [OX, 0, 0], 0.5);
    S.openWin(1); S.blow(T, 1); S.fanSpin(T, 1); S.wind(T, 1);
    S.roomLamp.intensity = 30 * lamp; S.roomFill.intensity = 16 * lamp;
    return kp;
  };
  const kiteRod = (S, T, kp = KY, o = {}) => S.ky.set(T, kp, S.reelPt(), { via: [S.rodTip(), WP], ...o });
  // the cat on a path of keys [t, x, y, z, ry, opts]
  const catGo = (T, keys) => {
    let i = 0; while (i < keys.length - 1 && T >= keys[i + 1][0]) i++;
    const a = keys[i], b = keys[i + 1] || a;
    const k = b === a ? 1 : clamp((T - a[0]) / (b[0] - a[0]));
    const o = (b !== a ? b[5] : null) || {};
    const dx = b[1] - a[1], dz = b[3] - a[3], moving = b !== a && T >= a[0] && T < b[0];
    let ry = a[4], pose = {};
    if (moving) { if (Math.hypot(dx, dz) > 0.05) ry = Math.atan2(dx, dz); pose = o.jump ? { leap: k } : { walk: T * (o.run ? 20 : 15), run: !!o.run }; }
    return { x: lerp(a[1], b[1], k), y: lerp(a[2], b[2], k) + (moving && o.jump ? 3 * o.jump * k * (1 - k) : 0), z: lerp(a[3], b[3], k), ry, pose };
  };

  // ===== THE LEGEND =====
  // 1. "In this town, a yellow kite...": up in the gold sky, beside the yellow kite; it bobs and its tail waves
  add(0, 'valley', SKYF, (T, t, u, S, C) => {
    valley(S, 'gold', [KY[0], 0, KY[2]], 1.0);
    S.ky.set(T, KY, WP, { sway: 0.8 });
    cam(C, T, u, [KY[0] - 14, KY[1] - 2.6, KY[2] + 10], [KY[0] - 19, KY[1] - 4.6, KY[2] + 13], [KY[0] + 0.6, KY[1] - 1.8, KY[2]], [KY[0] + 0.6, KY[1] - 3.4, KY[2]], 46, 0.03);
  }, { chip: true });
  // 2. "...flies over the rooftops every afternoon": over the rooftops of the main street, the kite above the town
  add(w('n01', 6) - 0.1, 'valley', GOLD, (T, t, u, S, C) => {
    valley(S, 'gold', [80, 0, 10], 1.3);
    S.ky.set(T, [88, 60, -10], WP);
    walk(S, S.crowd[0], T, 1.8, 4.2, [60, 9.6], [70, 9.6], {}, 'smile', SW);
    walk(S, S.crowd[8], T, 1.8, 4.2, [96, -9.6], [86, -9.6], {}, 'smile', SW);
    cam(C, T, u, [40, 22, 52], [45, 23.5, 49], [80, 36, -4], [86, 40, -4], 50, 0.02);
  });
  // 3. "...at four o'clock.": the clock tower: the minute hand clicks up to twelve, the bell swings
  const tFour = w('n01', 13) - 0.04;
  add(w('n01', 12) - 0.1, 'valley', GOLD, (T, t, u, S, C) => {
    valley(S, 'gold', [150, 0, -30], 0.9);
    S.setClock(3, 59 + smooth(tFour - 0.06, tFour + 0.04, T));
    S.bell.rotation.z = Math.sin((T - tFour) * 9) * 0.35 * clamp((T - tFour) * 4) * Math.exp(-Math.max(0, T - tFour) * 0.8);
    S.ky.set(T, [178, 66, -92], WP);
    cam(C, T, u, [142, 19.5, 6], [143, 21, 1], [150, 28.5, -30], [150, 29.5, -30], 44, 0.012);
  }, { time: { text: '🕓 4:00', t0: tFour } });
  // 4. "Rain... or shine.": the same kite over the rooftops in the pouring rain (an umbrella goes by), then the sun
  const tShine = w('n02', 2) - 0.06;
  add(ls('n02') - 0.05, 'valley', RAIN, (T, t, u, S, C, fx) => {
    const rain = T < tShine;
    valley(S, rain ? 'rain' : 'gold', [80, 0, -14], 1.0);
    Object.assign(fx, rain ? RAIN : GOLD);
    fx.flash = 0.35 * (1 - clamp((T - tShine) / 0.25)) * (T >= tShine ? 1 : 0);
    S.ky.set(T, [104, 48, -34], WP, { sway: rain ? 1.6 : 1 });
    walk(S, S.crowd[1], T, 5.3, 6.7, [69, -9.6], [73, -9.6], { armR: [-1.35, 0, 0.15] }, rain ? 'neutral' : 'shock', SW);
    S.holdUmb(S.crowd[1]);
    cam(C, T, u, [60, 4.2, 4.5], [61, 4.3, 4.1], [80, 13, -22], [81, 13.5, -22], 50, 0.015);
    S.rain(T, C, rain);
  });
  // 5. "Even when there's no wind at all.": the flag hangs limp, the weathervane is still, the smoke goes straight up;
  //    and the kite flies anyway
  add(w('n02', 3) - 0.1, 'valley', GOLD, (T, t, u, S, C) => {
    valley(S, 'gold', [130, 0, -24], 1.0);
    S.setFlag(T, 1);
    S.smoke(T, [S.chimneyOf(S.houses[11]), S.chimneyOf(S.houses[10])], 0);
    S.ky.set(T, [96, 70, -48], WP, { sway: 0.9 });
    cam(C, T, u, [146, 3.0, -10], [145.4, 3.3, -10.4], [128, 22, -22], [128, 23, -22], 46, 0.012);
  }, { time: { text: '🍃 NO WIND', t0: w('n02', 6) } });
  // 6. "And nobody had ever seen...": people on the sidewalk staring up, puzzled; one shrugs
  const tShrug = w('n03', 4);
  add(w('n03', 0) - 0.1, 'valley', GOLD, (T, t, u, S, C) => {
    valley(S, 'gold', [76, 0, 9], 0.6);
    S.ky.set(T, KY, WP);
    const sh = smooth(tShrug, tShrug + 0.25, T);
    S.put(S.crowd[0], 72.6, 9.8, Math.PI + 0.25, { head: [-0.75, 0.25, 0] }, 'stare', SW);
    S.put(S.crowd[5], 76.0, 10.2, Math.PI - 0.1, { head: [-0.7, 0.35, 0.05], armL: [lerp(0, -0.6, sh), 0, lerp(0, -0.8, sh)], armR: [lerp(0, -0.6, sh), 0, lerp(0, 0.8, sh)] }, sh > 0.5 ? 'worried' : 'stare', SW);
    S.put(S.crowd[7], 79.0, 9.4, Math.PI - 0.35, { head: [-0.8, 0.3, 0], armR: [-2.6, 0, -0.2] }, 'shock', SW);
    S.say(0, '?', S.headPos(S.crowd[0], 2.6), clamp((T - w('n03', 1)) / 0.2), 1.3);
    S.say(1, '??', S.headPos(S.crowd[5], 2.6), clamp((T - tShrug) / 0.2), 1.4);
    cam(C, T, u, [75.8, 4.0, -7.0], [75.6, 4.1, -6.2], [75.6, 5.4, 9.5], null, 46, 0.01);
  });
  // 7. "...who was holding the string.": along the string, from the kite away over the town toward the far hill
  add(w('n03', 5) - 0.1, 'valley', SKYF, (T, t, u, S, C) => {
    valley(S, 'gold', [-60, 0, 0], 2.0);
    S.ky.set(T, KY, WP, { sway: 0.6 });
    cam(C, T, u, [KY[0] - 4, KY[1] - 5, KY[2] + 14], [KY[0] - 60, KY[1] - 14, KY[2] + 12], [KY[0] - 2, KY[1] - 1, KY[2]], [-250, 46, 3], 44, 0.02, (k) => ease(k));
  }, { time: { text: "🧵 WHO'S HOLDING IT?", t0: w('n03', 5) } });
  // 8. "Nora, who was nine,": on the sidewalk outside her house, shading her eyes, staring up at it
  add(le('n03') + 0.3, 'valley', GOLD, (T, t, u, S, C) => {
    valley(S, 'gold', [60, 0, 10], 0.6);
    S.ky.set(T, KY, WP);
    S.put(S.nora, 58.4, 9.8, Math.PI / 2 - 0.3, { head: [-0.55, 0.15, 0], armR: [-2.95, 0, -0.22], armL: [-0.1, 0, 0.1] }, 'stare', SW);
    cam(C, T, u, [66.5, 3.4, 3.0], [65.8, 3.3, 3.6], [58.6, 3.8, 9.8], null, 44, 0.012);
  }, { name: { text: 'NORA, 9', t0: w('n04', 0), y: 0.14 } });
  // 9. "...decided to find out.": up come the binoculars; then down, and a determined grin
  const tBino = w('n04', 4) - 0.15, tDown = w('n04', 7) - 0.05;
  add(w('n04', 4) - 0.1, 'valley', GOLD, (T, t, u, S, C) => {
    valley(S, 'gold', [60, 0, 10], 0.6);
    S.ky.set(T, KY, WP);
    const up = smooth(tBino, tBino + 0.3, T) * (1 - smooth(tDown, tDown + 0.25, T));
    S.put(S.nora, 58.4, 9.8, Math.PI / 2 - 0.3, { head: [lerp(-0.1, -0.25, up), 0.1, 0], armL: [lerp(-0.1, -1.75, up), 0, lerp(0.1, 0.62, up)], armR: [lerp(-0.1, -1.75, up), 0, lerp(-0.1, -0.62, up)] }, up > 0.5 ? 'determined' : T > tDown ? 'determined' : 'stare', SW);
    S.binos.visible = up > 0.3;
    const h = S.headPos(S.nora, 0);
    cam(C, T, u, [h[0] + 4.2, h[1] - 0.2, h[2] + 1.7], [h[0] + 3.8, h[1] - 0.2, h[2] + 1.5], [h[0], h[1] + 0.1, h[2]], null, 40, 0.01);
  });
  // 10. "One Tuesday, she followed the string.": a low hero shot: Nora marching under it, the kite high above
  add(ls('n05') + 0.02, 'valley', GOLD, (T, t, u, S, C) => {
    valley(S, 'gold', [26, 0, 4], 0.7);
    const kp = [128, 72, 8]; S.ky.set(T, kp, WP);
    walk(S, S.nora, T, ls('n05'), w('n05', 6), [36, 4.2], [27.5, 4.0], { head: [-0.45, 0, 0] }, 'determined', 0.04);
    cam(C, T, u, [15.5, 1.2, 1.6], [17.0, 1.3, 2.0], [30, 6.5, 4], [30, 7.0, 4], 56, 0.012);
  }, { time: { text: '📅 TUESDAY', t0: w('n05', 1) } });
  // 11. "Across the park,": along the park path, under the trees; the string leads off toward the hill
  add(w('n05', 6) - 0.1, 'valley', GOLD, (T, t, u, S, C) => {
    valley(S, 'gold', [-10, 0, 4], 0.7);
    S.ky.set(T, KY, WP);
    walk(S, S.nora, T, w('n05', 6) - 0.1, w('n05', 9) - 0.1, [0, 4.0], [-5, 4.0], { head: [-0.3, 0, 0] }, 'determined', null, 9);
    S.put(S.crowd[5], -14, -1.0 + 0.9, 0, { sit: true, head: [-0.2, -0.6, 0] }, 'smile', 0.25);
    cam(C, T, u, [13, 1.4, 12], [11, 1.5, 11.4], [-30, 14, -2], [-32, 14, -2], 50, 0.012);
  });
  // 12. "over the creek,": hop, hop, hop across the stepping stones
  const tC = w('n05', 9) - 0.1;
  const HOPS = [[tC - 0.2, -73.0, 0.0], [tC + 0.0, STONES[3], 0.7], [tC + 0.2, STONES[2], 0.7], [tC + 0.4, STONES[1], 0.7], [tC + 0.6, STONES[0], 0.7], [tC + 0.82, -87.2, 0.0]];
  add(tC, 'valley', GOLD, (T, t, u, S, C) => {
    valley(S, 'gold', [CREEK, 0, 4], 0.6);
    S.waterMap.offset.y = -T * 0.5;
    S.ky.set(T, KY, WP);
    let i = 0; while (i < HOPS.length - 2 && T >= HOPS[i + 1][0]) i++;
    const a = HOPS[i], b = HOPS[i + 1], k = clamp((T - a[0]) / (b[0] - a[0]));
    const x = lerp(a[1], b[1], k), y = lerp(a[2], b[2], k) + 1.3 * Math.sin(Math.PI * k);
    S.put(S.nora, x, 4.0, -Math.PI / 2, { armL: [-0.5 - 0.6 * Math.sin(Math.PI * k), 0, -0.6], armR: [-0.5 - 0.6 * Math.sin(Math.PI * k), 0, 0.6], legL: [-0.5 * Math.sin(Math.PI * k), 0, 0], legR: [0.3 * Math.sin(Math.PI * k), 0, 0] }, 'happy', y);
    cam(C, T, u, [-78.0, 1.5, 17.5], [-80.5, 1.5, 17.5], [-79.0, 2.6, 4], [-81.5, 2.6, 4], 46, 0.012);
  });
  // 13. "past the old water tower,": the tower looms, the string passes just over it; Nora trudges by below
  add(w('n05', 12) - 0.1, 'valley', GOLD, (T, t, u, S, C) => {
    valley(S, 'gold', [-130, 0, -6], 0.9);
    S.ky.set(T, KY, WP);
    walk(S, S.nora, T, w('n05', 12) - 0.1, ls('n06') + 0.1, [-115, 3.6], [-123, 3.6], { head: [-0.4, -0.5, 0] }, 'stare', 0.09);
    cam(C, T, u, [-102, 1.6, 13], [-103, 1.8, 12.4], [-140, 18, -10], [-141, 19, -10], 50, 0.012);
  });
  // 14. "all the way up Hill Street,": the steep street stepping up the ridge; she leans into the climb
  add(ls('n06') + 0.1, 'valley', GOLD, (T, t, u, S, C) => {
    valley(S, 'gold', [-260, 0, 0], 1.0);
    S.ky.set(T, KY, WP);
    walk(S, S.nora, T, ls('n06') + 0.1, w('n06', 6) - 0.1, [-240, 3.4], [-245, 3.4], { lean: 0.28, head: [-0.2, 0, 0] }, 'determined', (x) => G(x) + 0.08, 7);
    cam(C, T, u, [-227, G(-227) + 3.0, 5.0], [-229, G(-229) + 3.2, 4.8], [-300, G(-300) + 9, 0], [-300, G(-300) + 10, 0], 50, 0.012);
  });
  // 15. "...to the very last house.": the little blue house at the top; the string runs down into its window
  add(w('n06', 6) - 0.1, 'valley', GOLD, (T, t, u, S, C) => {
    valley(S, 'gold', [-326, 0, 0], 0.7);
    S.ky.set(T, KY, WP);
    S.openWin(1); S.blow(T, 1);
    walk(S, S.nora, T, w('n06', 6) - 0.1, w('n06', 10), [-312, 3.0], [-320, 0.4], { lean: 0.15, head: [-0.3, 0, 0] }, T > w('n06', 10) ? 'stare' : 'determined', (x) => G(x) + 0.08, 7);
    cam(C, T, u, [-298, G(-298) + 6, 11.5], [-301, G(-301) + 5.6, 10.6], [-332, WH + 5.5, 0], [-332, WH + 6, 0], 44, 0.012);
  });
  // 16. "The string went in through an open window.": at the window: the string in, curtains streaming out, the fan
  add(ls('n07') - 0.05, 'valley', GOLD, (T, t, u, S, C) => {
    room(S, T, KY, 0.8);
    S.ky.set(T, KY, [OX - 1.6, RY + 7.0, WINZ - 0.5], { via: WP });
    cam(C, T, u, [OX + 12, RY + 9.0, WINZ - 9], [OX + 10, RY + 8.4, WINZ - 7.5], [OX, RY + 5.8, WINZ + 0.5], null, 44, 0.01);
  });
  // 17. "So Nora knocked.": knock, knock, knock
  const KN = [w('n07', 10) + 0.05, w('n07', 10) + 0.22, w('n07', 10) + 0.39];
  add(w('n07', 8) - 0.1, 'valley', GOLD, (T, t, u, S, C) => {
    room(S, T, KY, 0.6);
    S.ky.set(T, KY, [OX - 1.6, RY + 7.0, WINZ - 0.5], { via: WP });
    const kn = KN.reduce((m, t0) => Math.max(m, (T > t0 - 0.08 && T < t0 + 0.08) ? 1 - Math.abs(T - t0) / 0.08 : 0), 0);
    S.put(S.nora, OX + 1.7, DOORZ + 0.4, -Math.PI / 2, { armR: [-1.55 - 0.3 * kn, 0, 0.1], armL: [-0.1, 0, 0.1], head: [-0.05, 0, 0] }, 'determined', WH + 0.5);
    cam(C, T, u, [OX + 8.5, WH + 4.6, DOORZ + 7.5], [OX + 8.0, WH + 4.5, DOORZ + 7.0], [OX + 0.6, WH + 4.0, DOORZ - 0.5], null, 44, 0.01);
  }, { knocks: KN });
  // 18. "Come in, come in!": the door swings open onto the warm room; Mr. Odell waves from his armchair by the window
  const tOpen = w('o1', 0) + 0.05;
  add(ls('o1') - 0.05, 'valley', ROOM, (T, t, u, S, C) => {
    room(S, T, KY, 1);
    S.openDoor(easeOut(clamp((T - tOpen) / 0.7)));
    odellSit(S, T, { armL: [-2.5 + Math.sin(T * 8) * 0.25, 0, -0.3], head: [0, 0.8, 0] }, talk(T, 'o1', 'laugh', 'grin'));
    kiteRod(S, T);
    S.photo.visible = false;
    cam(C, T, u, [OX + 1.0, WH + 5.0, -6.2], [OX - 0.9, WH + 4.9, -5.5], [OX - 4.8, RY + 3.8, 3.8], null, 48, 0.01);
  });
  // 19. "Mind the cat.": a grey cat bolts out between her feet; she hops
  const tCat = w('o1', 4) - 0.05;
  const CATK = [[tCat - 0.4, OX - 3.0, RY, DOORZ + 0.2, Math.PI / 2], [tCat + 0.15, OX + 0.4, RY, DOORZ + 0.2, Math.PI / 2, { run: true }], [tCat + 0.45, OX + 3.2, WH + 0.5, DOORZ - 0.4, Math.PI / 2, { run: true }],
    [tCat + 0.9, OX + 10, WH, DOORZ - 2.6, Math.PI / 2, { run: true }], [tCat + 2.0, OX + 22, G(OX + 22), DOORZ - 4, Math.PI / 2, { run: true }]];
  add(w('o1', 4) - 0.15, 'valley', ROOM, (T, t, u, S, C) => {
    room(S, T, KY, 1);
    S.openDoor(1);
    odellSit(S, T, { head: [0, -0.9, 0] }, 'grin'); kiteRod(S, T);
    const g = catGo(T, CATK); S.catAt(g.x, g.y, g.z, g.ry, g.pose, 'happy');
    const hop = Math.sin(Math.PI * clamp((T - tCat - 0.2) / 0.4));
    S.put(S.nora, OX + 2.0, DOORZ + 0.3, -Math.PI / 2 - 0.3, { armL: [-1.2 * hop, 0, -0.6 * hop], armR: [-1.2 * hop, 0, 0.6 * hop], legL: [-0.6 * hop, 0, 0], head: [0.4 * hop, 0, 0] }, hop > 0.1 ? 'shock' : 'happy', WH + 0.5 + 1.1 * hop);
    cam(C, T, u, [OX + 9.0, WH + 1.6, DOORZ - 6.5], [OX + 9.4, WH + 1.6, DOORZ - 7.0], [OX + 1.5, WH + 2.0, DOORZ + 0.4], [OX + 2.4, WH + 1.9, DOORZ - 0.4], 46, 0.012);
  });
  // 20. "Inside sat old Mr. Odell,": inside: the armchair by the window, the rod in his hands, the fan whirring
  add(ls('n08') - 0.05, 'valley', ROOM, (T, t, u, S, C) => {
    room(S, T, KY, 1);
    S.openDoor(1);
    S.openDoor(0);
    odellSit(S, T, { armL: [-2.4 + Math.sin(T * 7) * 0.2, 0, -0.35], head: [0, -1.0, 0] }, 'grin'); kiteRod(S, T);
    cam(C, T, u, [OX - 1.6, RY + 8.0, -9.6], [OX - 2.0, RY + 7.6, -8.8], [OX - 6.2, RY + 3.6, 4.2], null, 50, 0.01);
  }, { name: { text: 'MR. ODELL', t0: w('n08', 3), y: 0.14 } });
  // 21. "...with the string on a fishing reel": the reel cranks; the string runs up the rod and out of the window
  add(w('n08', 5) - 0.1, 'valley', ROOM, (T, t, u, S, C) => {
    room(S, T, KY, 1);
    odellSit(S, T, { head: [0.2, 0, 0] }, 'smile'); kiteRod(S, T);
    const r = S.reelPt();
    cam(C, T, u, [r[0] + 2.2, r[1] + 1.5, r[2] - 3.4], [r[0] + 1.8, r[1] + 1.2, r[2] - 2.8], [r[0] + 0.8, r[1] + 0.3, r[2]], [r[0] + 0.7, r[1] + 0.2, r[2]], 44, 0.006);
  }, { time: { text: '🎣 A FISHING REEL', t0: w('n08', 10) } });
  // 22. "...and a big electric fan pointed out of the window.": behind the fan: it blows out over the valley, to the kite
  add(w('n08', 12) - 0.1, 'valley', ROOM, (T, t, u, S, C) => {
    room(S, T, KY, 1);
    odellSit(S, T, { head: [0.1, 0, 0] }, 'smile'); kiteRod(S, T);
    cam(C, T, u, [OX - 10.5, RY + 7.4, 9.6], [OX - 9.6, RY + 7.1, 9.3], [OX + 3, RY + 4.4, 4.6], [OX + 3, RY + 4.6, 4.4], 46, 0.008);
  }, { time: { text: '🌀 A BIG FAN', t0: w('n08', 14) } });
  // 23. "Why do you fly it every day?": Nora at his side, curious
  const NZ = [OX - 2.6, 2.4];
  add(ls('r1') - 0.1, 'valley', ROOM, (T, t, u, S, C) => {
    room(S, T, KY, 1);
    odellSit(S, T, { head: [0, -0.7, 0] }, 'smile'); kiteRod(S, T);
    S.put(S.nora, NZ[0], NZ[1], face(NZ, CHAIR) - 0.25, { armL: [-0.3, 0, 0.3], armR: [-0.3, 0, -0.3], head: [0.1, -0.2, 0.1] }, talk(T, 'r1', 'softTalk', 'shy'), RY);
    const hn = S.headPos(S.nora, 0);
    cam(C, T, u, [OX - 8.0, RY + 4.8, -3.6], [OX - 7.5, RY + 4.7, -3.2], [hn[0], hn[1] - 0.3, hn[2]], null, 40, 0.008);
  });
  // 24. "My granddaughter lives...": through the window, his face, tender; then over his shoulder, out to the far ridge
  const t24b = w('o2', 6) - 0.1;
  add(ls('o2') - 0.1, 'valley', ROOM, (T, t, u, S, C) => {
    room(S, T, KY, 1);
    odellSit(S, T, { head: [-0.05, 0.1, 0] }, talk(T, 'o2', 'softTalk', 'sweet')); kiteRod(S, T);
    cam(C, T, u, [CHAIR[0] + 3.6, RY + 4.9, CHAIR[1] - 2.4], [CHAIR[0] + 3.2, RY + 4.8, CHAIR[1] - 2.0], [CHAIR[0] + 0.3, RY + 4.5, CHAIR[1]], null, 42, 0.008);
  });
  add(t24b, 'valley', ROOM, (T, t, u, S, C) => {
    room(S, T, KY, 1);
    odellSit(S, T, { head: [-0.05, 0.05, 0] }, talk(T, 'o2', 'softTalk', 'sweet')); kiteRod(S, T);
    cam(C, T, u, [CHAIR[0] - 1.4, RY + 6.4, 3.3], [CHAIR[0] - 1.1, RY + 6.3, 3.3], [GD, EH + 10, -2], [GD, EH + 8, -2], 34, 0.006);
  });
  // 25. "When she sees my kite...": the photo on the table (her, the red kite); then his face
  const t25b = w('o2', 15) - 0.1;
  add(w('o2', 10) - 0.1, 'valley', ROOM, (T, t, u, S, C) => {
    room(S, T, KY, 1);
    odellSit(S, T, {}, 'sweet'); kiteRod(S, T);
    const p = S.photo.position, d = [Math.sin(0.95), 0, Math.cos(0.95)];
    cam(C, T, u, [p.x + d[0] * 3.0, p.y + 1.3, p.z + d[2] * 3.0], [p.x + d[0] * 2.2, p.y + 1.1, p.z + d[2] * 2.2], [p.x, p.y + 0.75, p.z], null, 40, 0.005);
  });
  add(t25b, 'valley', ROOM, (T, t, u, S, C) => {
    room(S, T, KY, 1);
    odellSit(S, T, { head: [0, -0.35, 0.06] }, talk(T, 'o2', 'softTalk', 'sweet')); kiteRod(S, T);
    const h = S.headPos(S.odell, 0.3);
    cam(C, T, u, [h[0] + 3.6, h[1] + 0.5, h[2] + 1.4], [h[0] + 3.0, h[1] + 0.4, h[2] + 1.2], h, null, 42, 0.005);
  });
  // 26. "Then he pointed out of the window.": he points; Nora leans in to look
  add(ls('n09') - 0.1, 'valley', ROOM, (T, t, u, S, C) => {
    room(S, T, KY, 1);
    const pt = smooth(w('n09', 2) - 0.1, w('n09', 2) + 0.25, T);
    odellSit(S, T, { armL: [lerp(-1.0, -2.15, pt), 0, lerp(0.25, -0.15, pt)], head: [-0.08, 0.35 * (1 - pt), 0] }, pt > 0.5 ? 'happy' : 'smile'); kiteRod(S, T);
    cam(C, T, u, [OX - 1.6, RY + 5.2, 0.2], [OX - 1.9, RY + 5.1, 0.6], [OX - 5.0, RY + 4.4, 3.8], null, 46, 0.008);
  });
  // 27. "Far away, over the valley,": out of the window and over the town, toward the east ridge
  add(w('n09', 7) - 0.1, 'valley', GOLD, (T, t, u, S, C) => {
    room(S, T, KY, 1);
    odellSit(S, T, {}, 'smile'); kiteRod(S, T);
    cam(C, T, u, [OX - 1.2, RY + 6.4, WINZ - 0.9], [OX + 3.5, RY + 7.2, WINZ - 0.9], [GD, EH + 2, -2], [GD, EH + 6, -2], 40, 0.01);
  });
  // 28. "...a little red kite went up.": in her garden on the far ridge: up goes the red kite; she waves across
  const tUp = w('n09', 12) - 0.2;
  add(w('n09', 12) - 0.1, 'valley', GOLD, (T, t, u, S, C) => {
    valley(S, 'gold', [GDY[0], 0, GDY[1]], 0.6);
    S.ky.set(T, KY, WP);
    const k = easeOut(clamp((T - tUp) / 1.7));
    S.put(S.gd, GDY[0], GDY[1], -Math.PI / 2, { armR: [-1.6 - 0.5 * k, 0, -0.1], armL: [lerp(-0.2, -2.8, smooth(tUp + 1.0, tUp + 1.3, T)) + Math.sin(T * 9) * 0.25 * smooth(tUp + 1.0, tUp + 1.3, T), 0, 0.3], head: [-0.35 * k, 0, 0] }, 'happy');
    S.kr.set(T, [lerp(GDY[0] - 5, GDY[0] - 30, k), lerp(G(GDY[0]) + 6, G(GDY[0]) + 30, k), lerp(GDY[1] - 1, GDY[1] - 6, k)], S.hand(S.gd), { sway: 0.7, sag: 0.03 });
    cam(C, T, u, [GDY[0] + 8, G(GDY[0]) + 1.8, GDY[1] - 1.2], [GDY[0] + 8.6, G(GDY[0]) + 1.7, GDY[1] - 1.4], [GDY[0] - 6, G(GDY[0]) + 4.0, GDY[1] + 0.6], [GDY[0] - 16, G(GDY[0]) + 13, GDY[1] - 1.5], 52, 0.01);
  });
  // 29. "She flies one back.": he beams; Nora's eyes go starry
  add(ls('o3') - 0.1, 'valley', ROOM, (T, t, u, S, C) => {
    room(S, T, KY, 1);
    odellSit(S, T, { head: [0, 0.5, 0], armL: [-0.8, 0, 0.4] }, talk(T, 'o3', 'laugh', 'proud')); kiteRod(S, T);
    S.put(S.nora, OX - 3.0, 2.6, Math.PI / 2 + 0.25, { head: [-0.2, 0, 0.1], armL: [-0.4, 0, 0.3], armR: [-0.4, 0, -0.3] }, 'starry', RY);
    cam(C, T, u, [OX - 0.6, RY + 4.9, -1.9], [OX - 0.8, RY + 4.85, -1.6], [OX - 4.1, RY + 3.9, 3.1], null, 48, 0.006);
  });
  // 30. "Nora told her class.": at the board with her drawing; the class gasps
  add(ls('n10') - 0.1, 'school', CLASS, (T, t, u, S, C) => {
    S.reset();
    S.put(S.nora, -6.5, -10.4, 0.55, { armR: [-2.3, 0, 0.6], armL: [-0.3, 0, 0.2], head: [0, 0.3, 0] }, talk(T, 'n10', 'softTalk', 'grin'));
    S.put(S.teacher, 12.5, -6.0, -0.5, { armL: [-0.9, 0, 0.5], armR: [-0.9, 0, -0.5] }, 'smile');
    const F = ['shock', 'starry', 'happy', 'shock', 'starry', 'happy'];
    S.kids.forEach((c, i) => { const [x, z] = DESKS[i]; S.put(c, x, z + 2.3, Math.PI, { sit: true, armL: [-1.2, 0, 0.1], armR: [-1.2, 0, -0.1], head: [-0.1, (i % 3 - 1) * 0.2, 0] }, F[i], 2.475 - 2 * c.o.scale + 0.1); });
    cam(C, T, u, [4.5, 7.2, -1.0], [3.8, 7.0, -1.6], [-5.5, 4.6, -10.5], null, 46, 0.01);
  });
  // 31. "Her class told the whole town.": the news hops down the sidewalk, person to person
  const tTell = w('n10', 4);
  const ROW = [[S_ => S_.crowd[10], 62], [S_ => S_.crowd[0], 64.6], [S_ => S_.crowd[1], 67.2], [S_ => S_.crowd[5], 69.8], [S_ => S_.crowd[3], 72.4]];
  add(w('n10', 4) - 0.1, 'valley', GOLD, (T, t, u, S, C) => {
    valley(S, 'gold', [68, 0, 10], 0.6);
    S.ky.set(T, KY, WP);
    ROW.forEach(([get, x], i) => {
      const c = get(S), told = tTell + i * 0.32, tells = tTell + (i + 1) * 0.32 - 0.12;
      const heard = T > told, telling = T > tells && T < tells + 0.35 && i < ROW.length - 1;
      S.put(c, x, 9.8, Math.PI / 2 + (heard ? -0.15 : -0.6), { head: [telling ? 0.05 : 0, telling ? 0.3 : 0, 0], armR: telling ? [-1.2, 0, -0.5] : [0, 0, 0] }, telling ? 'softTalk' : heard ? 'starry' : 'neutral', SW);
      if (i > 0) S.say(i - 1, '🪁!', S.headPos(c, 2.4), clamp((T - told) / 0.15), 1.2);
    });
    cam(C, T, u, [66.6, 3.6, -13], [67.8, 3.6, -12.6], [67.2, 4.4, 9.8], [67.6, 4.4, 9.8], 50, 0.01);
  });
  // 32. "Now, at four o'clock,": the clock tower again at four (the late gold light); kites already in the sky
  const tFour2 = w('n11', 2) - 0.04;
  add(ls('n11') - 0.1, 'valley', LATE, (T, t, u, S, C) => {
    valley(S, 'late', [150, 0, -30], 0.9);
    S.setClock(3, 59 + smooth(tFour2 - 0.06, tFour2 + 0.04, T));
    S.bell.rotation.z = Math.sin((T - tFour2) * 9) * 0.35 * clamp((T - tFour2) * 4) * Math.exp(-Math.max(0, T - tFour2) * 0.8);
    S.ky.set(T, [178, 66, -92], WP);
    S.kites.slice(0, 8).forEach((k, i) => { const s = S.kiteSpots[i]; k.set(T, [150 + (i % 4 - 1.5) * 22, 48 + (i % 3) * 9 + i, -70 - i * 9], s.A, { seed: s.seed }); });
    cam(C, T, u, [156, 20.5, 4], [155, 21.5, 0], [150, 30, -30], [150, 31, -30], 46, 0.012);
  }, { time: { text: '🕓 4:00', t0: tFour2 } });
  // 33. "...the sky over the valley is full of kites.": from the park: kites everywhere, everyone flying one
  const FLY = [[-36, 2], [-26, -8], [-14, 6], [-4, -4], [-46, -14], [-20, 16], [-56, 4], [-8, 18], [-30, 22], [-50, 20]];
  const fullSky = (S, T, { all = true, face = null } = {}) => {
    FLY.forEach(([x, z], i) => {
      const c = S.crowd[i]; S.put(c, x, z, -0.6 + (i % 3) * 0.3, { armR: [-2.1, 0, -0.1], armL: [-1.6, 0, 0.3], head: [-0.6, 0, 0] }, ['happy', 'smile', 'grin'][i % 3]);
      const s = S.kiteSpots[i]; S.kites[i].set(T, [x + 34 + (i % 4) * 16, 44 + (i % 5) * 9, z - 36 - (i % 3) * 12], S.hand(c), { seed: s.seed, sag: 0.04 });
    });
    if (all) S.kites.slice(FLY.length).forEach((k, j) => { const s = S.kiteSpots[FLY.length + j]; k.set(T, s.P, s.A, { seed: s.seed, face }); });
    S.put(S.gd, GDY[0], GDY[1], -Math.PI / 2, { armR: [-2.1, 0, -0.1] }, 'happy');
    S.ky.set(T, KY, WP, { face }); S.kr.set(T, KR, S.hand(S.gd), { face, sag: 0.04 });
  };
  add(w('n11', 4) - 0.1, 'valley', LATE, (T, t, u, S, C) => {
    valley(S, 'late', [-20, 0, 6], 1.1);
    fullSky(S, T);
    cam(C, T, u, [-64, 2.6, 30], [-62, 6, 26], [20, 30, -10], [30, 42, -8], 56, 0.015);
  });
  // 34. "And right in the middle, there's always...": up through the kites, toward the middle of the sky
  const MID = [(KY[0] + KR[0]) / 2, (KY[1] + KR[1]) / 2, (KY[2] + KR[2]) / 2];
  add(ls('n12') - 0.1, 'valley', LATE, (T, t, u, S, C) => {
    valley(S, 'late', [MID[0], 0, MID[2]], 1.4);
    fullSky(S, T, { face: [MID[0], MID[1] - 10, MID[2] + 60] });
    cam(C, T, u, [MID[0] - 28, MID[1] - 24, MID[2] + 66], [MID[0] - 10, MID[1] - 8, MID[2] + 46], MID, MID, 46, 0.02);
  });
  // 35. "...one yellow one and one little red one, flying side by side.": the two of them, together; the end card
  END_T = le('n12') + 0.25;
  add(w('n12', 7) - 0.1, 'valley', LATE, (T, t, u, S, C, fx) => {
    valley(S, 'late', [MID[0], 0, MID[2]], 1.4);
    const camP = lerpV([MID[0] + 40, MID[1] - 4, MID[2] + 40], [MID[0] + 35, MID[1] - 3.2, MID[2] + 35], ease(clamp(u)));
    fullSky(S, T, { face: [camP[0], camP[1] - 4, camP[2] + 8] });
    S.glint([MID[0], MID[1] + 1.0, MID[2]], 1.6, clamp((T - w('n12', 16)) / 0.3) * (1 - clamp((T - w('n12', 16) - 0.9) / 0.4)));
    fx.fade = 0.45 * smooth(END_T, END_T + 0.6, T);
    cam(C, T, u, [MID[0] + 40, MID[1] - 4, MID[2] + 40], [MID[0] + 35, MID[1] - 3.2, MID[2] + 35], [MID[0], MID[1] - 13, MID[2]], [MID[0], MID[1] - 11, MID[2]], 44, 0.015);
  }, { card: true });
  return { shots };
}

// ================= 2D: grain, chips, knocks, end card =================
const FONT = (w, px, fam = 'Montserrat') => `${w} ${px}px ${fam}, 'Noto Color Emoji'`;
function fit(ctx, text, px, maxW, wgt = 900, fam = 'Montserrat') { ctx.font = FONT(wgt, px, fam); const tw = ctx.measureText(text).width; if (tw > maxW) { px = Math.floor(px * maxW / tw); ctx.font = FONT(wgt, px, fam); } return px; }
function outlined(ctx, text, x, y, px, color, maxW, fam = 'Montserrat') {
  px = fit(ctx, text, px, maxW, 900, fam);
  ctx.lineJoin = 'round'; ctx.lineWidth = px * 0.18; ctx.strokeStyle = '#000'; ctx.strokeText(text, x, y); ctx.fillStyle = color; ctx.fillText(text, x, y);
}
function grain(ctx, W, H, T, k = 1) {
  const r = rng(Math.floor(T * 30) + 7);
  ctx.save();
  for (let i = 0; i < 1000 * k; i++) { const v = r() < 0.5 ? 0 : 255; ctx.fillStyle = `rgba(${v},${v},${v},${0.035 + r() * 0.045})`; ctx.fillRect(r() * W, r() * H, 1 + r() * 2.2, 1 + r() * 2.2); }
  ctx.restore();
}
function chip(ctx, W, H, text, a, y = 0.14, fg = '#ffd780') {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let px = 46; ctx.font = FONT(900, px); let tw = ctx.measureText(text).width;
  if (tw > W * 0.82) { px = Math.floor(px * W * 0.82 / tw); ctx.font = FONT(900, px); tw = ctx.measureText(text).width; }
  ctx.fillStyle = 'rgba(14,18,32,0.74)'; ctx.beginPath(); ctx.roundRect(W / 2 - tw / 2 - 34, H * y - 42, tw + 68, 84, 42); ctx.fill();
  ctx.strokeStyle = fg; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = fg; ctx.fillText(text, W / 2, H * y + 2); ctx.restore();
}
function stamp(ctx, text, x, y, a, s, rot, color = '#ffffff') {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = FONT(900, 92); ctx.lineJoin = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = '#1e1a18'; ctx.strokeText(text, 0, 0); ctx.fillStyle = color; ctx.fillText(text, 0, 0); ctx.restore();
}
export function overlay(ctx, T, W, H, i) {
  const x = EXTRA[i];
  if (x && x.chip) chip(ctx, W, H, '📜 TOWN LEGENDS #7', clamp(T / 0.3) * (1 - clamp((T - 3.0) / 0.4)));
  if (x && x.time) chip(ctx, W, H, x.time.text, clamp((T - x.time.t0) / 0.3) * (1 - clamp((T - x.time.t0 - 2.2) / 0.4)), 0.14, '#ffffff');
  if (x && x.name) chip(ctx, W, H, x.name.text, clamp((T - x.name.t0) / 0.3) * (1 - clamp((T - x.name.t0 - 2.2) / 0.4)), x.name.y, '#ffd780');
  if (x && x.knocks) x.knocks.forEach((t0, k) => {
    const d = T - t0; if (d < 0 || d > 0.7) return;
    const a = 1 - clamp((d - 0.45) / 0.25), s = 0.6 + 0.5 * easeOut(clamp(d / 0.15));
    stamp(ctx, 'KNOCK!', W * [0.3, 0.38, 0.33][k], H * [0.42, 0.35, 0.28][k], a, s, [-0.15, 0.12, -0.05][k], ['#ffffff', '#ffd780', '#ffffff'][k]);
  });
  if (x && x.card) {
    const a = clamp((T - END_T) / 0.4);
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    outlined(ctx, '📜 TOWN LEGENDS #7', W / 2, H * 0.33, 70, '#ffd780', W * 0.86);
    outlined(ctx, 'THE KITE THAT', W / 2, H * 0.415, 112, '#ffffff', W * 0.9, '"DejaVu Serif"');
    outlined(ctx, 'FLIES AT FOUR', W / 2, H * 0.48, 112, '#ffffff', W * 0.9, '"DejaVu Serif"');
    outlined(ctx, 'FOLLOW FOR THE NEXT LEGEND 👆', W / 2, H * 0.56, 52, '#ffffff', W * 0.86);
    ctx.restore();
  }
  grain(ctx, W, H, T);
}
