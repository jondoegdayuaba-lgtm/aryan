// Shot list for "The Fourth Sleeping Bag".
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeSleepover, makeBreakfast, BAGS, FOURTH_BAG, CLOCKP, LAMP, KSEATS } from './sets.js';

export { captionStyle, style } from '/src/restyle.js';
export const makers = { sleep: () => makeSleepover(), kitchen: () => makeBreakfast() };

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s;
  const le = (id) => line(id).e;
  const w = (id, i) => line(id).words[i].s;
  const D = TL.duration;

  const cam = (C, T, u, a, b, la, lb, fov = 45, shake = 0.03, e = ease, roll = 0) => {
    const k = e(u);
    const p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    const s = shake;
    C.position.set(p[0] + noise1(T * 0.9, 1) * s, p[1] + noise1(T * 0.8, 2) * s, p[2] + noise1(T * 0.7, 3) * s);
    C.up.set(0, 1, 0);
    C.lookAt(l[0] + noise1(T * 0.6, 4) * s * 0.6, l[1] + noise1(T * 0.5, 5) * s * 0.6, l[2]);
    if (roll) C.rotateZ(roll);
    C.fov = fov; C.updateProjectionMatrix();
  };
  const worldPos = (obj, off = [0, 0, 0]) => { obj.updateWorldMatrix(true, false); const v = new THREE.Vector3(...off); obj.localToWorld(v); return [v.x, v.y, v.z]; };

  const EVENING = { exposure: 1.0, bloom: [0.35, 0.5, 0.85], vignette: 0.5, sat: 1.05 };
  const NIGHT = { exposure: 1.55, bloom: [0.75, 0.5, 0.55], vignette: 0.82, sat: 0.85 };
  const MORNING = { exposure: 1.0, bloom: [0.3, 0.5, 0.9], vignette: 0.4, sat: 1.05 };
  const CREEPY = { exposure: 1.05, bloom: [0.7, 0.5, 0.6], vignette: 0.7, sat: 0.8 };

  const OFF = w('l04', 10);                       // the lamp goes off
  const SIT = ls('l06') + 0.35;                   // the girl sits up
  const PEEK = ls('l14');                         // the zipper starts to open
  const FOUR2 = ls('l15');                        // the whisper
  const GRIN = w('l18', 7);                       // "four": the fourth kid looks up

  // living room at night: Lily + Jay asleep, the fourth bag breathing
  const night = (S, T, { breath = 0.04 } = {}) => {
    S.reset('night', T, { fourth: true }); S.setClock(2, 4, (T * 1) % 60);
    S.inBag(S.lily, 'lily', { face: 'sleep', head: [0, 0.25 + 0.03 * Math.sin(T * 0.7), 0] });
    S.inBag(S.jay, 'jay', { face: 'sleep', head: [0, -0.2, 0.05] });
    S.breathe(T, breath);
  };
  // eye position of the girl sitting up in her bag
  const EYE = [BAGS.girl[0], 3.75, BAGS.girl[1] + 2.64 + 0.45];
  const SLIT = [FOURTH_BAG.x0 + 0.85, 1.15, FOURTH_BAG.z - 2.1];

  const shots = [
    // 1. the sleepover: three kids in sleeping bags, a cartoon on TV
    { start: 0, set: 'sleep', fx: EVENING, run(T, t, u, S, C) {
      S.reset('evening', T); S.setClock(9, 30 + t / 60, t % 60);
      S.inBag(S.girl, 'girl', { lie: 0, face: 'happy', head: [0.05, 0.25, 0] });
      S.inBag(S.lily, 'lily', { lie: 0, face: 'laugh', head: [-0.15 + 0.08 * Math.sin(T * 6), -0.2, 0.05] });
      S.inBag(S.jay, 'jay', { lie: 0, face: 'grin', head: [0.05, -0.3, 0], armR: [-1.6 + 0.3 * Math.sin(T * 3), 0, -0.2] });
      cam(C, T, u, [-10.6, 7.4, 21.6], [-9.4, 6.2, 20.4], [1.2, 2.6, 13.2], [0.8, 2.9, 13.6], 44, 0.03);
    } },
    // 2. "after midnight": the wall clock ticks over to twelve
    { start: w('l01', 12) - 0.12, set: 'sleep', fx: NIGHT, run(T, t, u, S, C) {
      S.reset('night', T); S.setTV('movie', 0.5);
      const s = 52 + t * 2.4; const sec = Math.min(60, s);
      S.setClock(s >= 60 ? 12 : 11, s >= 60 ? 0 : 59, sec % 60);
      cam(C, T, u, [0.6, 8.6, 21.0], [0.3, 9.2, 22.2], [CLOCKP[0], CLOCKP[1] - 0.2, CLOCKP[2]], null, 34, 0.02);
    } },
    // 3. Mom counts everyone before the lights go out
    { start: ls('l02'), set: 'sleep', fx: EVENING, run(T, t, u, S, C) {
      S.reset('evening', T); S.setClock(9, 41, t % 60);
      S.inBag(S.girl, 'girl', { face: 'smile', head: [0, 0, 0] });
      S.inBag(S.lily, 'lily', { face: 'happy' });
      S.inBag(S.jay, 'jay', { face: 'smile' });
      const M = S.mom; M.root.visible = true; M.at(0, 0, 19.6, Math.PI);
      // points at each kid in turn, then stops
      const targ = [[w('l02', 1), 'girl'], [w('l02', 2), 'lily'], [w('l02', 2) + 0.35, 'jay']];
      let yaw = 0; for (const [ts, k] of targ) if (T > ts - 0.1) yaw = Math.atan2(-BAGS[k][0], 6.2);
      const stop = smooth(w('l02', 8), w('l02', 10), T);
      M.pose({ armR: [lerp(-1.25, -0.05, stop), 0, -0.15], twist: yaw * 0.5 * (1 - stop), head: [0.25, yaw * 0.4 * (1 - stop), 0] }); M.setFace('smile');
      cam(C, T, u, [0.6, 11.0, 4.6], [0.3, 10.4, 5.4], [0, 3.4, 16.6], null, 48, 0.03);
    } },
    // 4. "Lily and Jay slept over"
    { start: ls('l03'), set: 'sleep', fx: EVENING, run(T, t, u, S, C) {
      S.reset('evening', T); S.setClock(9, 20, t % 60);
      const wl = smooth(w('l03', 2) - 0.1, w('l03', 2) + 0.2, T) * (1 - smooth(w('l03', 4), w('l03', 5), T));
      const wj = smooth(w('l03', 4) - 0.1, w('l03', 4) + 0.2, T);
      S.inBag(S.girl, 'girl', { lie: 0, face: 'happy', head: [0.05, 0.2, 0] });
      S.inBag(S.lily, 'lily', { lie: 0, face: wl > 0.2 ? 'laugh' : 'happy', armR: [lerp(-0.7, -2.7, wl), 0, lerp(-0.12, -0.35, wl) + 0.25 * Math.sin(T * 9) * wl], head: [0, 0.1, 0] });
      S.inBag(S.jay, 'jay', { lie: 0, face: wj > 0.2 ? 'grin' : 'smile', armL: [lerp(-0.7, -2.7, wj), 0, lerp(0.12, 0.35, wj) + 0.25 * Math.sin(T * 9) * wj], head: [0, -0.15, 0] });
      cam(C, T, u, [10.0, 5.2, 21.4], [9.0, 4.9, 20.4], [1.4, 3.1, 13.8], null, 50, 0.03);
    } },
    // 5. three kids, three sleeping bags (from above)
    { start: ls('l04'), set: 'sleep', fx: EVENING, run(T, t, u, S, C) {
      S.reset('evening', T); S.setClock(9, 45, t % 60);
      S.inBag(S.girl, 'girl', { face: 'smile' });
      S.inBag(S.lily, 'lily', { face: 'happy' });
      S.inBag(S.jay, 'jay', { face: 'smile' });
      cam(C, T, u, [0, 19.5, 14.25], [0, 17.0, 14.2], [0, 0, 14.2], [0, 0, 14.15], 46, 0.02, ease, Math.PI / 2 + lerp(0, 0.08, u));
    } },
    // 6. Mom turns off the lamp
    { start: w('l04', 5) - 0.05, set: 'sleep', fx: EVENING, run(T, t, u, S, C, fx) {
      const off = T >= OFF;
      S.reset(off ? 'night' : 'evening', T); S.setTV('movie', off ? 0.55 : 1); S.setClock(9, 50, t % 60);
      S.inBag(S.girl, 'girl', { face: 'smile' }); S.inBag(S.lily, 'lily', { face: 'sleep' }); S.inBag(S.jay, 'jay', { face: 'smile' });
      const M = S.mom; M.root.visible = true; M.at(LAMP[0] + 1.9, 0, LAMP[1] + 1.8, -0.64);
      const reach = smooth(w('l04', 8), w('l04', 10), T);
      M.pose({ armL: [lerp(0, -0.35, reach), 0, lerp(0.06, -0.8, reach)], head: [0.2, lerp(0, -0.45, reach), 0] }); M.setFace('smile');
      if (off) { fx.exposure = 1.5; fx.vignette = 0.8; fx.bloom = [0.7, 0.5, 0.6]; }
      cam(C, T, u, [5.6, 5.6, 18.6], [6.0, 5.4, 17.8], [9.4, 4.0, 9.8], null, 38, 0.025);
    } },
    // 7. two in the morning
    { start: ls('l05'), set: 'sleep', fx: NIGHT, run(T, t, u, S, C) {
      night(S, T); S.setClock(2, 0, (t * 1.0) % 60);
      cam(C, T, u, [-0.5, 8.4, 21.4], [-0.3, 8.8, 22.0], [CLOCKP[0], CLOCKP[1] - 0.3, CLOCKP[2]], null, 34, 0.02);
    } },
    // 8. I woke up
    { start: w('l05', 5) - 0.1, set: 'sleep', fx: NIGHT, run(T, t, u, S, C) {
      night(S, T);
      const wk = T >= w('l05', 6) + 0.05;
      S.inBag(S.girl, 'girl', { face: wk ? 'stare' : 'sleep', head: [0, wk ? 0.1 : 0, 0] });
      S.fill.color.set(0x7d98ff); S.fill.intensity = 14; S.fill.position.set(BAGS.girl[0] + 1, 4, BAGS.girl[1] + 3);
      cam(C, T, u, [BAGS.girl[0] + 0.2, 4.8, BAGS.girl[1] + 2.6], [BAGS.girl[0] + 0.1, 4.2, BAGS.girl[1] + 2.2], [BAGS.girl[0], 1.4, BAGS.girl[1] - 0.05], null, 40, 0.02);
    } },
    // 9. she sits up and, without thinking, counts
    { start: ls('l06'), set: 'sleep', fx: NIGHT, run(T, t, u, S, C) {
      night(S, T);
      const up = smooth(SIT, SIT + 0.75, T), turn = smooth(w('l06', 4) - 0.3, w('l06', 4) + 0.4, T);
      S.inBag(S.girl, 'girl', { lie: 1 - up, face: 'worried', head: [0.12, 0.55 * turn, 0] });
      S.fill.color.set(0x7d98ff); S.fill.intensity = 16; S.fill.position.set(BAGS.girl[0] + 1.5, 4.5, BAGS.girl[1] + 6);
      cam(C, T, u, [BAGS.girl[0] + 0.9, 3.0, BAGS.girl[1] + 8.4], [BAGS.girl[0] + 0.6, 3.2, BAGS.girl[1] + 7.6], [BAGS.girl[0], 2.4, BAGS.girl[1] + 1.8], [BAGS.girl[0], 3.0, BAGS.girl[1] + 2.4], 42, 0.02);
    } },
    // 10. POV: one, two, three ... four
    { start: ls('l07'), set: 'sleep', fx: NIGHT, run(T, t, u, S, C) {
      night(S, T);
      const L = [[BAGS.girl[0] + 0.3, 0.6, BAGS.girl[1] + 4.8], [BAGS.lily[0], 0.9, BAGS.lily[1] + 2.0], [BAGS.jay[0], 0.9, BAGS.jay[1] + 2.0], [FOURTH_BAG.x0 + 3.6, 1.2, FOURTH_BAG.z]];
      const k1 = smooth(w('l07', 1) - 0.22, w('l07', 1) + 0.05, T), k2 = smooth(w('l07', 2) - 0.22, w('l07', 2) + 0.05, T);
      const k3 = smooth(le('l07') + 0.05, ls('l08') - 0.02, T);
      let l = lerpV(L[0], L[1], k1); l = lerpV(l, L[2], k2); l = lerpV(l, L[3], easeOut(k3));
      const s = 0.02 + 0.03 * k3;
      S.fill.color.set(0x7d98ff); S.fill.intensity = 10 * k3; S.fill.position.set(-0.6, 3.4, 17.4);
      cam(C, T, 0, EYE, null, l, null, 50, s);
    } },
    // 11. a fourth sleeping bag, right by the TV
    { start: ls('l09'), set: 'sleep', fx: NIGHT, run(T, t, u, S, C) {
      night(S, T, { breath: 0.05 });
      S.fill.color.set(0x7d98ff); S.fill.intensity = 10; S.fill.position.set(0.2, 3.4, 17.6);
      cam(C, T, u, [0.9, 5.2, 14.9], [0.7, 4.9, 15.6], [0.3, 2.6, 22.4], [0.3, 2.5, 22.4], 60, 0.02);
    } },
    // 12. zipped all the way up, over its head
    { start: ls('l10'), set: 'sleep', fx: NIGHT, run(T, t, u, S, C) {
      night(S, T, { breath: 0.05 });
      S.fill.color.set(0x7d98ff); S.fill.intensity = 16; S.fill.position.set(-0.4, 3.4, 16.8);
      cam(C, T, u, [3.2, 3.4, 15.8], [-1.6, 3.2, 15.9], [2.2, 1.0, 18.8], [-2.8, 1.2, 18.8], 46, 0.015);
    } },
    // 13. and it was breathing
    { start: ls('l11'), set: 'sleep', fx: NIGHT, run(T, t, u, S, C) {
      night(S, T, { breath: 0.11 });
      S.fill.color.set(0x7d98ff); S.fill.intensity = 14; S.fill.position.set(-0.6, 3.2, 17.2);
      cam(C, T, u, [-0.8, 1.9, 17.2], [-0.6, 1.8, 17.6], [0.4, 1.1, 20.4], null, 50, 0.012);
    } },
    // 14. I shut my eyes and counted again
    { start: ls('l12'), set: 'sleep', fx: NIGHT, run(T, t, u, S, C) {
      night(S, T, { breath: 0.06 });
      const down = smooth(ls('l12') - 0.1, ls('l12') + 0.45, T);
      const shake = 0.04 * Math.sin(T * 31) * smooth(w('l12', 3), w('l12', 4), T);
      S.inBag(S.girl, 'girl', { lie: down, face: T > w('l12', 1) ? 'shut' : 'worried', head: [shake, 0.1, 0] });
      S.fill.color.set(0x7d98ff); S.fill.intensity = 14; S.fill.position.set(BAGS.girl[0] + 1, 4, BAGS.girl[1] + 3);
      cam(C, T, u, [BAGS.girl[0] - 0.2, 4.4, BAGS.girl[1] + 2.4], [BAGS.girl[0], 3.4, BAGS.girl[1] + 1.6], [BAGS.girl[0], 1.4, BAGS.girl[1] - 0.05], null, 40, 0.02, ease, lerp(0, 0.12, u));
    } },
    // 15. something in the dark whispered
    { start: ls('l14'), set: 'sleep', fx: NIGHT, run(T, t, u, S, C) {
      night(S, T, { breath: 0.03 });
      S.inBag(S.girl, 'girl', { face: 'shut', head: [0.03 * Math.sin(T * 29), 0.1, 0] });
      S.peek(lerp(0.05, 0.45, smooth(PEEK + 0.4, FOUR2, T)), 0);
      S.fill.color.set(0x7d98ff); S.fill.intensity = 12; S.fill.position.set(-1.2, 3.2, 17.2);
      cam(C, T, u, [-5.2, 6.0, 10.6], [-4.4, 4.6, 12.4], [-1.6, 1.4, 19.4], [-2.0, 1.3, 19.0], 42, 0.02);
    } },
    // 16. "Four."
    { start: ls('l15'), set: 'sleep', fx: { ...NIGHT, exposure: 1.25, bloom: [0.6, 0.4, 0.75] }, run(T, t, u, S, C) {
      night(S, T, { breath: 0 });
      const g = smooth(FOUR2, FOUR2 + 0.35, T);
      S.peek(lerp(0.5, 1, g), 1.1 * g); S.eyeL.intensity = 0.6 * g;
      S.fill.color.set(0x7d98ff); S.fill.intensity = 5; S.fill.position.set(SLIT[0], SLIT[1] + 1.4, SLIT[2] - 1.6);
      cam(C, T, u, [SLIT[0] + 0.15, SLIT[1] + 0.9, SLIT[2] - 4.6], [SLIT[0] + 0.1, SLIT[1] + 0.6, SLIT[2] - 3.8], SLIT, null, 30, 0.015);
    } },
    // 17. in the morning, it was gone
    { start: ls('l16'), set: 'sleep', fx: MORNING, run(T, t, u, S, C) {
      S.reset('morning', T); S.setClock(8, 10, t % 60);
      for (const b of Object.values(S.bags)) b.shell.scale.set(1.02, 0.42, 1);
      cam(C, T, u, [-2.4, 10.5, 6.4], [-0.6, 9.6, 7.0], [-1.0, 0.8, 15.0], [0.4, 0.6, 20.4], 46, 0.02);
    } },
    // 18. Mom made pancakes
    { start: ls('l17'), set: 'kitchen', fx: MORNING, run(T, t, u, S, C) {
      S.reset();
      const M = S.mom; M.root.visible = true; const z = lerp(19.4, 15.6, u);
      M.at(6.4, 0, z, Math.PI); M.pose({ walk: t * 7.5, walkAmp: 0.35, armL: [-1.25, 0, 0.25], armR: [-1.25, 0, -0.25], head: [0.15, 0, 0] }); M.setFace('happy');
      S.carry.visible = true;
      cam(C, T, u, [3.6, 6.0, 7.4], [3.9, 5.6, 8.2], [6.0, 4.2, 17.0], [6.1, 4.0, 15.6], 42, 0.03);
    } },
    // 19. ... and she set out four plates
    { start: w('l17', 3) - 0.05, set: 'kitchen', fx: MORNING, run(T, t, u, S, C) {
      S.reset();
      cam(C, T, u, [0.4, 17.5, 6.0], [0.2, 16.0, 7.6], [0, 4.2, 12.0], null, 44, 0.02, ease, lerp(-0.06, 0.06, u));
    } },
    // 20. she smiled ...
    { start: ls('l18'), set: 'kitchen', fx: MORNING, run(T, t, u, S, C) {
      S.reset();
      const M = S.mom; M.root.visible = true; M.at(7.6, 0, 12, -Math.PI / 2);
      M.pose({ armL: [-0.2, 0, 0.1], armR: [-0.2, 0, -0.1], head: [0.18, 0, 0.04] });
      M.setFace(T > w('l18', 1) - 0.1 ? 'smile' : 'happy');
      cam(C, T, u, [2.4, 6.2, 8.4], [3.0, 6.0, 8.9], [7.6, 4.6, 12.0], null, 42, 0.02);
    } },
    // 21. ... all four of you
    { start: w('l18', 6) - 0.05, set: 'kitchen', fx: MORNING, run(T, t, u, S, C, fx) {
      S.reset();
      S.seat(S.lily, 'lily', { head: [0.05, 0.12, 0] }); S.lily.setFace('happy');
      S.seat(S.jay, 'jay', { head: [0.1, 0.25, 0] }); S.jay.setFace('neutral');
      const g = smooth(GRIN - 0.1, GRIN + 0.3, T);
      S.seat(S.girl, 'girl', { head: [0.0, lerp(0.2, 0.75, g), 0] }); S.girl.setFace(g > 0.3 ? 'scared' : 'worried');
      S.seat(S.four, 'fourth', { head: [lerp(0.25, -0.05, g), 0, lerp(0, 0.18, g)], armL: [-1.3, 0, 0.12], armR: [-1.3, 0, -0.12] });
      S.four.setFace(g > 0.3 ? 'hugeGrin' : 'neutral', 1.6 * g);
      const hp = worldPos(S.four.head, [0, 0.62, 0.7]); S.eyeL.position.set(...hp); S.eyeL.intensity = 2.5 * g;
      const fo = smooth(D - 0.9, D, T); fx.fade = fo;
      fx.sat = lerp(1.05, 0.8, g); fx.vignette = lerp(0.4, 0.65, g);
      cam(C, T, u, [-1.4, 8.2, 2.6], [0.2, 7.1, 7.6], [0.6, 4.9, 15.4], [2.0, 5.2, 15.8], 46, 0.02);
    } },
  ];
  return { shots };
}
