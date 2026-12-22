// Shot list for "One Second Late" (the mirror episode).
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import * as SETS from '/src/sets.js';
import { makeBathroom, makeMomRoom, kitchenExtras } from './sets.js';

export { captionStyle, style } from '/src/restyle.js';
export const makers = {
  bathDay: () => makeBathroom(false),
  bathNight: () => makeBathroom(true),
  momRoom: () => makeMomRoom(),
};

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s;
  const w = (id, i) => line(id).words[i].s;
  const D = TL.duration;

  const cam = (C, T, u, a, b, la, lb, fov = 45, shake = 0.03, e = ease, roll = 0) => {
    const k = e(u);
    const p = lerpV(a, b, k), l = lerpV(la, lb ?? la, k);
    const s = shake;
    C.position.set(p[0] + noise1(T * 0.9, 1) * s, p[1] + noise1(T * 0.8, 2) * s, p[2] + noise1(T * 0.7, 3) * s);
    C.up.set(0, 1, 0);
    C.lookAt(l[0] + noise1(T * 0.6, 4) * s * 0.6, l[1] + noise1(T * 0.5, 5) * s * 0.6, l[2]);
    if (roll) C.rotateZ(roll);
    C.fov = fov; C.updateProjectionMatrix();
  };
  const kick = (T, times, amp = 0.35, len = 0.25) => {
    let v = 0;
    for (const t of times) { const d = T - t; if (d >= 0 && d < len) v += amp * (1 - d / len) * Math.sin(d * 70); }
    return v;
  };
  const show = (c) => { c.root.visible = true; return c; };

  const BDAY = { exposure: 1.0, bloom: [0.22, 0.45, 0.9], vignette: 0.4, sat: 1.12 };
  const BNIGHT = { exposure: 1.12, bloom: [0.42, 0.5, 0.82], vignette: 0.62, sat: 1.08 };
  const MOMFX = { exposure: 1.32, bloom: [0.45, 0.5, 0.8], vignette: 0.62, sat: 1.1 };
  const KDAY = { exposure: 1.0, bloom: [0.2, 0.4, 0.92], vignette: 0.38, sat: 1.12 };

  const G = [0, 0, 3.7];        // girl at the bathroom sink, facing the mirror
  const MOM_AT = [0, 0, 3.2];   // mom in front of her mirror

  // --- poses (functions of time, so a reflection can run late) ---
  const waveP = (t, t0, dur) => {
    const a = smooth(t0, t0 + 0.25, t) * (1 - smooth(t0 + dur, t0 + dur + 0.3, t));
    return { armR: [0, 0, -0.06 + a * (2.55 + 0.35 * Math.sin((t - t0) * 10))], head: [0, 0, 0.05 * a] };
  };
  const brushP = (t, on = 1, head = 0.1) => ({ armR: [-2.0 * on, 0, -0.06 - 0.44 * on + 0.08 * on * Math.sin(t * 20)], head: [head, 0, 0] });

  const bathReset = (S) => {
    for (const c of Object.values(S.chars)) c.root.visible = false;
    for (const c of Object.values(S.refl)) c.root.visible = false;
    for (const b of Object.values(S.brush)) b.visible = false;
    S.cover.visible = false; S.heap.visible = false; S.dropBrush.visible = false;
    S.glassMat.emissiveIntensity = 0; S.fill.intensity = 0;
    S.chars.mom.root.scale.setScalar(1.1); S.refl.mom.root.scale.setScalar(1.1);
  };
  const momReset = (S) => {
    for (const c of Object.values(S.chars)) c.root.visible = false;
    for (const c of Object.values(S.refl)) c.root.visible = false;
    S.cover.visible = false; S.fill.intensity = 0;
    S.chars.mom.root.scale.setScalar(1.1); S.refl.mom.root.scale.setScalar(1.1);
  };
  // place a character and its reflection; poseFn(t) gives the pose, the reflection runs `lag` seconds late
  const pair = (S, n, at, ry, T, poseFn, lag = 1.0, face = 'neutral', rface = null) => {
    const r = show(S.chars[n]).at(at[0], at[1], at[2], ry).pose(poseFn(T)); r.setFace(face);
    const m = show(S.refl[n]).at(at[0], at[1], at[2], ry).pose(poseFn(T - lag)); m.setFace(rface || face);
    return [r, m];
  };

  const shots = [
    // 1. the town
    { start: 0, set: 'streetDay', fx: { ...KDAY, exposure: 1.0 }, run(T, t, u, S, C) {
      cam(C, T, u, [-118, 36, 0], [-92, 31, 0], [20, 4, -8], [24, 4, -6], 55, 0.05, (x) => x);
      S.sun.target.position.set(-40, 0, 0); S.sun.position.set(-110, 110, 80);
    } },
    // 2. every mirror is one second late: she waves, the reflection waves a second later
    { start: w('l01', 3), set: 'bathDay', fx: BDAY, run(T, t, u, S, C) {
      bathReset(S);
      pair(S, 'girl', G, Math.PI, T, (x) => waveP(x, w('l01', 3) + 0.25, 1.1), 1.0, 'happy');
      cam(C, T, u, [3.4, 5.7, 10.6], [2.9, 5.5, 9.2], [-0.5, 5.0, 0], [-0.4, 4.9, 0], 42);
    } },
    // 3. you wave...
    { start: ls('l02'), set: 'bathDay', fx: BDAY, run(T, t, u, S, C) {
      bathReset(S);
      pair(S, 'girl', G, Math.PI, T, (x) => waveP(x, w('l02', 1) - 0.1, 1.2), 1.0, 'smile');
      cam(C, T, u, [2.7, 5.3, 7.4], [2.4, 5.2, 6.6], [-0.6, 4.9, -1.2], null, 40);
    } },
    // 4. ...one second later (her hand is already down, the reflection is still waving)
    { start: w('l02', 7), set: 'bathDay', fx: BDAY, run(T, t, u, S, C) {
      bathReset(S);
      pair(S, 'girl', G, Math.PI, T, (x) => waveP(x, w('l02', 7) - 1.1, 1.15), 1.0, 'smile');
      cam(C, T, u, [2.2, 5.1, 6.0], [2.0, 5.05, 5.5], [-1.0, 4.9, -3.0], null, 36);
    } },
    // 5. nobody thinks it's weird: mom and the girl brushing, reflections lagging
    { start: ls('l03'), set: 'bathDay', fx: BDAY, run(T, t, u, S, C) {
      bathReset(S);
      const [g, gr] = pair(S, 'girl', [1.8, 0, 3.7], Math.PI, T, (x) => brushP(x), 1.0, 'smile');
      const [m, mr] = pair(S, 'mom', [-1.9, 0, 3.9], Math.PI, T, (x) => brushP(x + 0.4), 1.0, 'smile');
      S.brush.girl.visible = S.brush.girlR.visible = S.brush.mom.visible = S.brush.momR.visible = true;
      cam(C, T, u, [0.1, 7.7, 13.4], [0.1, 7.5, 12.4], [0, 5.2, 0], null, 44);
    } },
    // 6. one rule: the sticky note by the mirror
    { start: ls('l04'), set: 'bathDay', fx: { ...BDAY, vignette: 0.55 }, run(T, t, u, S, C) {
      bathReset(S);
      cam(C, T, u, [4.8, 7.7, 6.0], [4.6, 7.75, 5.1], [4.4, 7.75, 0.34], null, 36, 0.015);
    } },
    // 7. if your reflection ever moves first...
    { start: ls('l05'), set: 'bathDay', fx: { ...BDAY, sat: 1.0, vignette: 0.6 }, run(T, t, u, S, C) {
      bathReset(S);
      const [g, r] = pair(S, 'girl', G, Math.PI, T, () => ({}), 0, 'neutral', 'neutral');
      const tilt = smooth(w('l05', 4) - 0.1, w('l05', 5) + 0.2, T);
      r.pose({ head: [0, 0.15 * tilt, 0.32 * tilt] });
      if (tilt > 0.6) r.setFace('smirk');
      cam(C, T, u, [2.0, 5.3, 6.6], [1.7, 5.2, 5.8], [-0.4, 4.85, -3.7], null, 38, 0.02);
    } },
    // 8. ...cover the mirror and walk away
    { start: w('l05', 6), set: 'bathDay', fx: BDAY, run(T, t, u, S, C) {
      bathReset(S);
      const drop = easeOut(clamp(u / 0.3));
      S.cover.visible = true; S.cover.position.y = lerp(13.5, 6.35, drop);
      S.cover.rotation.z = 0.05 * (1 - drop);
      const turn = smooth(0.35, 0.55, u), walk = smooth(0.5, 1.0, u);
      const g = show(S.chars.girl);
      g.at(lerp(0, 1.6, walk), 0, lerp(3.7, 8.5, walk), Math.PI - turn * Math.PI).pose(walk > 0 ? { walk: t * 9, walkAmp: 0.6 * Math.min(1, walk * 5) } : { armR: [-2.4 * (1 - drop), 0, 0], armL: [-2.4 * (1 - drop), 0, 0] });
      g.setFace('worried');
      cam(C, T, u, [3.0, 6.4, 13.0], [2.6, 6.2, 12.2], [0, 5.4, 0], [0.6, 5.0, 2.0], 44);
    } },
    // 9. last night, brushing my teeth
    { start: ls('l06'), set: 'bathNight', fx: BNIGHT, run(T, t, u, S, C) {
      bathReset(S);
      pair(S, 'girl', G, Math.PI, T, (x) => brushP(x), 1.0, 'neutral');
      S.brush.girl.visible = S.brush.girlR.visible = true;
      cam(C, T, u, [3.0, 5.7, 10.0], [2.5, 5.45, 8.4], [-0.4, 4.8, 0], null, 42);
    } },
    // 10. I looked up...
    { start: ls('l07'), set: 'bathNight', fx: BNIGHT, run(T, t, u, S, C) {
      bathReset(S);
      const up = smooth(0, 0.6, u);
      const [g, r] = pair(S, 'girl', G, Math.PI, T, (x) => brushP(x, 1, 0.12 - 0.24 * up), 0, 'neutral', 'grin');
      g.pose({ ...brushP(0, 1, 0.12 - 0.24 * up) });
      r.pose({ armR: [-2.0, 0, -0.5], head: [-0.12, 0, 0] });
      S.brush.girl.visible = S.brush.girlR.visible = true;
      cam(C, T, u, [2.1, 5.3, 6.6], [1.9, 5.2, 6.0], [-0.3, 4.8, -3.7], null, 40, 0.02);
    } },
    // 11. ...my reflection was already smiling
    { start: w('l07', 4), set: 'bathNight', fx: { ...BNIGHT, vignette: 0.75 }, run(T, t, u, S, C) {
      bathReset(S);
      const [g, r] = pair(S, 'girl', G, Math.PI, T, () => ({}), 0, 'neutral', 'grin');
      g.pose({ armR: [-2.0, 0, -0.5], head: [-0.12, 0, 0] });
      r.pose({ armR: [-2.0, 0, -0.5], head: [-0.12, 0, 0.06 * Math.sin(T * 1.3)] });
      if (u > 0.55) r.setFace('hugeGrin');
      S.brush.girl.visible = S.brush.girlR.visible = true;
      cam(C, T, u, [1.45, 5.0, 5.0], [1.25, 4.95, 4.4], [-0.15, 4.75, -3.7], null, 32, 0.015);
    } },
    // 12. I wasn't. (seen from inside the mirror)
    { start: ls('l08'), set: 'bathNight', fx: { ...BNIGHT, vignette: 0.7 }, run(T, t, u, S, C) {
      bathReset(S);
      const g = show(S.chars.girl).at(...G, Math.PI).pose({ armR: [-2.0, 0, -0.5], head: [-0.12, 0, 0], bob: Math.sin(T * 40) * 0.01 });
      g.setFace('scared'); S.brush.girl.visible = true;
      S.fill.position.set(0.8, 6.4, 0.9); S.fill.intensity = 14;
      cam(C, T, u, [0.35, 4.85, -0.9], [0.3, 4.8, -0.5], [0, 4.7, 3.7], null, 36, 0.015);
    } },
    // 13. it put the toothbrush down
    { start: ls('l09'), set: 'bathNight', fx: { ...BNIGHT, vignette: 0.7 }, run(T, t, u, S, C) {
      bathReset(S);
      const [g, r] = pair(S, 'girl', G, Math.PI, T, () => ({}), 0, 'scared', 'grin');
      g.pose({ armR: [-2.0, 0, -0.5], head: [-0.12, 0, 0], bob: Math.sin(T * 40) * 0.008 });
      const d = smooth(0.15, 0.75, u);
      r.pose({ armR: [-2.0 * (1 - d), 0, -0.5 * (1 - d) - 0.06 * d], head: [-0.12 + 0.12 * d, 0, 0] });
      S.brush.girl.visible = S.brush.girlR.visible = true;
      cam(C, T, u, [2.3, 5.4, 7.4], [2.0, 5.3, 6.6], [-0.4, 4.6, -3.7], null, 40, 0.02);
    } },
    // 14. and leaned closer to the glass
    { start: w('l09', 5), set: 'bathNight', fx: { ...BNIGHT, vignette: 0.75 }, run(T, t, u, S, C) {
      bathReset(S);
      const g = show(S.chars.girl).at(...G, Math.PI).pose({ armR: [-2.0, 0, -0.5], lean: -0.12 * u, bob: Math.sin(T * 40) * 0.008 }); g.setFace('scared');
      S.brush.girl.visible = true;
      const k = ease(u);
      const r = show(S.refl.girl).at(0, 0, lerp(3.7, 3.1, k), Math.PI).pose({ lean: 0.55 * k, head: [-0.45 * k, 0, 0] }); r.setFace('hugeGrin');
      cam(C, T, u, [1.9, 5.3, 6.8], [1.5, 5.15, 5.6], [-0.3, 4.6, -3.2], [-0.2, 4.4, -2.0], 38, 0.02);
    } },
    // 15. then it knocked
    { start: ls('l10'), set: 'bathNight', fx: { ...BNIGHT, vignette: 0.78 }, run(T, t, u, S, C, fx) {
      bathReset(S);
      const g = show(S.chars.girl).at(...G, Math.PI).pose({ armR: [-2.0, 0, -0.5], lean: -0.12 }); g.setFace('scared');
      S.brush.girl.visible = true;
      const hits = [w('l10', 2), w('l10', 2) + 0.36, w('l10', 2) + 0.72];
      let a = 0, fl = 0;
      for (const h of hits) { const d = T - h; if (d > -0.18 && d < 0.18) a = Math.max(a, 1 - Math.abs(d) / 0.18); if (d >= 0 && d < 0.2) fl = Math.max(fl, 1 - d / 0.2); }
      const r = show(S.refl.girl).at(0, 0, 3.1, Math.PI).pose({ lean: 0.55, head: [-0.45, 0, 0], armR: [-1.75 - 0.35 * a, 0, -0.35] }); r.setFace('hugeGrin');
      S.glassMat.emissiveIntensity = fl * 0.35;
      S.fill.position.set(1.5, 6.0, 2.2); S.fill.intensity = 6;
      fx.flash = fl * 0.06;
      cam(C, T, u, [1.7, 5.6, 4.4], [1.6, 5.5, 4.1], [-0.3, 4.9, -1.2], null, 40, 0.02 + Math.abs(kick(T, hits, 0.15)));
    } },
    // 16. from the inside: she stumbles back and drops the toothbrush
    { start: ls('l11'), set: 'bathNight', fx: BNIGHT, run(T, t, u, S, C) {
      bathReset(S);
      const back = easeOut(clamp(u / 0.45));
      const g = show(S.chars.girl).at(0.3 * back, 0, lerp(3.7, 6.6, back), Math.PI).pose({ walk: back < 1 ? t * 10 : null, walkAmp: 0.4, armL: [-1.0, 0, 0.3], armR: [-1.2, 0, -0.3], lean: -0.15 }); g.setFace('scream');
      const r = show(S.refl.girl).at(0, 0, 3.1, Math.PI).pose({ lean: 0.55, head: [-0.45, 0, 0], armR: [-1.75, 0, -0.35] }); r.setFace('hugeGrin');
      const db = S.dropBrush; db.visible = true;
      const fall = clamp(u / 0.3);
      db.position.set(-0.6, lerp(4.4, 0.1, easeIn(fall)), lerp(3.0, 4.4, fall)); db.rotation.set(fall * 6, 0, fall * 2 + (fall >= 1 ? Math.PI / 2 : 0));
      cam(C, T, u, [6.4, 6.6, 13.6], [6.0, 6.4, 12.8], [0.5, 4.4, 4.4], null, 46);
    } },
    // 17. I ran to my mom's room
    { start: ls('l12'), set: 'momRoom', fx: MOMFX, run(T, t, u, S, C) {
      momReset(S);
      const k = smooth(0, 0.7, u);
      const g = show(S.chars.girl).at(5.0, 0, lerp(23, 16.4, k), Math.PI).pose({ walk: k < 1 ? t * 13 : null, walkAmp: 0.9, lean: 0.2 * (1 - k) }); g.setFace('scared');
      const r = show(S.refl.girl).at(5.0, 0, lerp(23, 16.4, k), Math.PI).pose({ walk: k < 1 ? t * 13 : null, walkAmp: 0.9, lean: 0.2 * (1 - k) }); r.setFace('scared');
      show(S.chars.mom).at(...MOM_AT, Math.PI).pose({}); S.chars.mom.setFace('copyNeutral');
      show(S.refl.mom).at(...MOM_AT, Math.PI).pose({}); S.refl.mom.setFace('copyNeutral');
      S.fill.position.set(4.5, 7, 13); S.fill.intensity = 10;
      cam(C, T, u, [1.2, 5.6, 7.2], [1.6, 5.4, 8.0], [5.0, 4.4, 18], null, 42, 0.03);
    } },
    // 18. she was standing in front of her mirror, not moving
    { start: ls('l13'), set: 'momRoom', fx: MOMFX, run(T, t, u, S, C) {
      momReset(S);
      pair(S, 'mom', MOM_AT, Math.PI, T, () => ({}), 0, 'copyNeutral');
      pair(S, 'girl', [5.0, 0, 16.4], Math.PI + 0.25, T, () => ({ armL: [-0.4, 0, 0.2] }), 0, 'scared');
      S.fill.position.set(2.5, 8.0, 9.0); S.fill.intensity = 12;
      cam(C, T, u, [7.2, 6.4, 15.6], [6.6, 6.1, 14.2], [0, 5.2, 1], [0, 5.0, 0], 40, 0.02);
    } },
    // 19. her reflection turned its head
    { start: ls('l14'), set: 'momRoom', fx: { ...MOMFX, vignette: 0.7 }, run(T, t, u, S, C) {
      momReset(S);
      const [m, r] = pair(S, 'mom', MOM_AT, Math.PI, T, () => ({}), 0, 'copyNeutral');
      const turn = smooth(w('l14', 2) - 0.1, w('l14', 4) + 0.3, T);
      r.pose({ head: [0, -0.55 * turn, 0] });
      pair(S, 'girl', [5.0, 0, 16.4], Math.PI + 0.25, T, () => ({}), 0, 'scared');
      S.fill.position.set(1.4, 6.2, -1.0); S.fill.intensity = 10;
      cam(C, T, u, [2.6, 6.1, 9.0], [2.3, 6.0, 8.2], [-0.4, 5.2, -3.2], null, 38, 0.02);
    } },
    // 20. ...and looked right at me
    { start: w('l14', 5), set: 'momRoom', fx: { ...MOMFX, vignette: 0.8 }, run(T, t, u, S, C) {
      momReset(S);
      const [m, r] = pair(S, 'mom', MOM_AT, Math.PI, T, () => ({}), 0, 'copyNeutral', 'evilCalm');
      r.pose({ head: [0.05, -0.55, 0] }); r.setFace('evilCalm', 1.8);
      S.fill.position.set(1.4, 5.6, -0.8); S.fill.intensity = 10;
      cam(C, T, u, [1.5, 5.0, 1.6], [1.2, 4.95, 1.0], [-0.3, 5.05, -3.2], null, 34, 0.015);
    } },
    // 21. Mom didn't.
    { start: ls('l15'), set: 'momRoom', fx: { ...MOMFX, vignette: 0.7 }, run(T, t, u, S, C) {
      momReset(S);
      const [m, r] = pair(S, 'mom', MOM_AT, Math.PI, T, () => ({}), 0, 'copyNeutral', 'evilCalm');
      r.pose({ head: [0.05, -0.55, 0] }); r.setFace('evilCalm', 1.8);
      S.fill.position.set(2.6, 6.2, 1.2); S.fill.intensity = 10;
      cam(C, T, u, [3.9, 5.3, 1.5], [3.6, 5.25, 1.3], [0, 5.0, 3.0], null, 38, 0.015);
    } },
    // 22. it whispered: it's your turn next
    { start: ls('l16'), set: 'momRoom', fx: { ...MOMFX, vignette: 0.88, sat: 1.2 }, run(T, t, u, S, C) {
      momReset(S);
      const [m, r] = pair(S, 'mom', MOM_AT, Math.PI, T, () => ({}), 0, 'copyNeutral', 'evil');
      r.pose({ head: [0.05, -0.55, 0], lean: 0.1 * u }); r.setFace(T > w('l16', 2) ? 'evil' : 'evilCalm', 2.2);
      S.fill.position.set(1.0, 5.4, -0.6); S.fill.intensity = 12;
      cam(C, T, u, [1.0, 5.0, 1.0], [0.75, 4.95, 0.4], [-0.2, 5.0, -3.2], null, 30, 0.012);
    } },
    // 23a. so I covered every mirror in the house: the bathroom...
    { start: ls('l17'), set: 'bathNight', fx: BNIGHT, run(T, t, u, S, C) {
      bathReset(S);
      const drop = easeOut(clamp(u / 0.55));
      S.cover.visible = true; S.cover.position.y = lerp(12.5, 6.35, drop);
      const g = show(S.chars.girl).at(1.2, 0, 4.6, Math.PI).pose({ armL: [-2.6 * (1 - drop), 0, 0.2], armR: [-2.6 * (1 - drop), 0, -0.2] }); g.setFace('scared');
      const r = show(S.refl.girl).at(1.2, 0, 4.6, Math.PI).pose({ armL: [-2.6 * (1 - drop), 0, 0.2], armR: [-2.6 * (1 - drop), 0, -0.2] }); r.setFace('hugeGrin');
      cam(C, T, u, [3.6, 6.6, 12.4], [3.2, 6.4, 11.4], [0, 5.6, 0], null, 44);
    } },
    // 23b. ...and mom's
    { start: w('l17', 4), set: 'momRoom', fx: MOMFX, run(T, t, u, S, C) {
      momReset(S);
      const drop = easeOut(clamp(u / 0.4));
      S.cover.visible = true; S.cover.position.y = lerp(16, 5.3, drop);
      S.fill.position.set(2.5, 7.5, 7.0); S.fill.intensity = 16;
      cam(C, T, u, [5.6, 7.6, 16.4], [5.1, 7.3, 15.2], [0, 5.2, 0], null, 46);
    } },
    // 24. this morning, the blankets were all on the floor
    { start: ls('l18'), set: 'bathDay', fx: { ...BDAY, sat: 1.0, vignette: 0.55 }, run(T, t, u, S, C) {
      bathReset(S);
      S.heap.visible = true;
      cam(C, T, u, [2.2, 1.6, 8.6], [2.0, 3.4, 8.0], [0, 0.6, 3.7], [0, 5.8, 0], 44, 0.02);
    } },
    // 25. mom was in the kitchen, making pancakes
    { start: ls('l19'), set: 'kitchen', fx: KDAY, run(T, t, u, S, C) {
      kitchenExtras(S);
      S.chars.copy.root.visible = false;
      const m = show(S.chars.mom).at(-6.6, 0, 5.0, Math.PI);
      const flipT = clamp((u - 0.35) / 0.35);
      m.pose({ armR: [-1.1 - 0.5 * Math.sin(flipT * Math.PI), 0, -0.25], armL: [-0.9, 0, 0.3], head: [0.25, 0, 0] }); m.setFace('smile');
      S.pan.position.set(-6.0, 4.75, 2.4);
      const a = Math.sin(flipT * Math.PI);
      S.flip.position.set(-6.0, 4.98 + a * 2.2, 2.4); S.flip.rotation.set(flipT * Math.PI, 0, 0);
      cam(C, T, u, [-0.6, 7.2, 0.4], [-1.1, 7.0, 0.6], [-6.2, 5.0, 3.8], null, 46);
    } },
    // 26. but when I said good morning
    { start: ls('l20'), set: 'kitchen', fx: KDAY, run(T, t, u, S, C) {
      kitchenExtras(S);
      const m = show(S.chars.mom).at(-6.6, 0, 5.0, Math.PI).pose({ armR: [-1.1, 0, -0.25], armL: [-0.9, 0, 0.3], head: [0.25, 0, 0] }); m.setFace('copyNeutral');
      S.pan.position.set(-6.0, 4.75, 2.4); S.flip.position.set(-6.0, 4.98, 2.4); S.flip.rotation.set(0, 0, 0);
      const g = show(S.chars.copy).at(5.2, 0, 9.0, -2.0).pose(waveP(T, ls('l20') + 0.15, 1.3)); g.setFace('happy');
      cam(C, T, u, [0.6, 5.4, 4.2], [1.0, 5.3, 4.6], [5.2, 4.8, 9.0], null, 40, 0.02);
    } },
    // 27. she smiled... (she turns, blank)
    { start: w('l20', 6), set: 'kitchen', fx: KDAY, run(T, t, u, S, C) {
      kitchenExtras(S);
      S.chars.copy.root.visible = false;
      const turn = smooth(0, 0.5, u);
      const m = show(S.chars.mom).at(-6.6, 0, 5.0, Math.PI - 1.2 * turn).pose({ armR: [-1.1 * (1 - turn), 0, -0.25], armL: [-0.9 * (1 - turn), 0, 0.3], head: [0.1, -1.0 * turn, 0] });
      m.setFace('copyNeutral');
      S.pan.position.set(-6.0, 4.75, 2.4); S.flip.position.set(-6.0, 4.98, 2.4);
      cam(C, T, u, [-3.3, 5.6, 10.6], [-3.6, 5.5, 9.8], [-6.4, 4.9, 5.0], null, 36, 0.015);
    } },
    // 28. one second late (the smile pops on)
    { start: ls('l21'), set: 'kitchen', fx: { ...KDAY, vignette: 0.6 }, run(T, t, u, S, C, fx) {
      kitchenExtras(S);
      S.chars.copy.root.visible = false;
      const m = show(S.chars.mom).at(-6.6, 0, 5.0, Math.PI - 1.2).pose({ head: [0.1, -1.0, 0] });
      const pop = T > w('l21', 2) - 0.05;
      m.setFace(pop ? 'hugeGrin' : 'copyNeutral');
      fx.flash = pop ? 0.08 * Math.max(0, 1 - (T - w('l21', 2)) / 0.25) : 0;
      S.pan.position.set(-6.0, 4.75, 2.4); S.flip.position.set(-6.0, 4.98, 2.4);
      cam(C, T, u, [-4.5, 5.1, 8.6], [-4.9, 5.0, 7.9], [-6.5, 4.85, 5.0], null, 32, pop ? 0.03 : 0.012);
    } },
    // 29. then I went to brush my teeth (looking out from the sink)
    { start: ls('l22'), set: 'bathDay', fx: BDAY, run(T, t, u, S, C) {
      bathReset(S);
      const k = smooth(0, 0.9, u);
      const g = show(S.chars.girl).at(lerp(3.0, 0.6, k), 0, lerp(13.5, 5.2, k), Math.PI - 0.2 * (1 - k)).pose({ walk: t * 8, walkAmp: 0.55 * (1 - smooth(0.85, 1, u)) }); g.setFace('worried');
      cam(C, T, u, [-1.6, 6.2, 1.3], [-1.5, 6.0, 1.5], [2.2, 4.4, 12.5], [1.0, 4.6, 6], 44, 0.02);
    } },
    // 30. my mirror was empty
    { start: ls('l23'), set: 'bathDay', fx: { ...BDAY, sat: 0.95, vignette: 0.6 }, run(T, t, u, S, C) {
      bathReset(S);
      const g = show(S.chars.girl).at(...G, Math.PI).pose({ armR: [-0.5, 0, -0.1], head: [-0.05, 0, 0] }); g.setFace('scared');
      cam(C, T, u, [2.9, 5.5, 9.4], [2.1, 5.2, 7.0], [-0.4, 5.0, 0], [-0.4, 4.8, -1], 40, 0.02);
    } },
    // 31. so whatever was in there... (from inside the mirror)
    { start: ls('l24'), set: 'bathDay', fx: { ...BDAY, sat: 0.95, vignette: 0.7 }, run(T, t, u, S, C) {
      bathReset(S);
      const g = show(S.chars.girl).at(...G, Math.PI).pose({ head: [-0.05, 0, 0], bob: Math.sin(T * 40) * 0.008 }); g.setFace('shock');
      S.fill.position.set(0.9, 6.4, 0.9); S.fill.intensity = 10;
      cam(C, T, u, [0.35, 4.85, -1.0], [0.3, 4.8, -0.55], [0, 4.7, 3.7], null, 36, 0.012);
    } },
    // 32. ...is out here now: the copy stands in the doorway behind her
    { start: w('l24', 5), set: 'bathDay', fx: { ...BDAY, sat: 1.0, vignette: 0.8 }, run(T, t, u, S, C, fx) {
      bathReset(S);
      const turn = smooth(0.25, 0.7, u);
      const g = show(S.chars.girl).at(-0.4, 0, 3.7, Math.PI).pose({ head: [0, 0.5 * turn, 0], bob: Math.sin(T * 40) * 0.008 }); g.setFace('scared');
      const c = show(S.chars.copy).at(3.4, 0, lerp(15.2, 14.2, smooth(0.1, 0.6, u)), Math.PI + 0.15).pose({}); c.setFace('evil', 2.2);
      S.fill.position.set(0.6, 6.5, 0.9); S.fill.intensity = 10;
      cam(C, T, u, [-1.3, 7.1, -1.0], [-1.25, 7.0, -0.7], [1.0, 4.9, 8.0], null, 40, 0.012);
      fx.fade = smooth(D - 1.1, D - 0.1, T);
    } },
  ];

  shots.sort((a, b) => a.start - b.start);
  return { shots };
}
