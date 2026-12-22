// Shot list for "The Extra Candle".
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeParty, CAKE, SEATS } from './sets.js';

export { captionStyle, style } from '/src/restyle.js';
export const makers = {
  party: () => makeParty(),
};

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
  const show = (c) => { c.root.visible = true; return c; };

  const LIT = { exposure: 1.05, bloom: [0.3, 0.5, 0.9], vignette: 0.45, sat: 1.05 };
  const CANDLE = { exposure: 1.15, bloom: [0.45, 0.45, 0.85], vignette: 0.68, sat: 1.0 };
  const DARK = { exposure: 1.8, bloom: [0.5, 0.5, 0.8], vignette: 0.75, sat: 0.85 };
  const DAY = { exposure: 1.0, bloom: [0.25, 0.5, 0.9], vignette: 0.42, sat: 1.0 };

  const CK = CAKE;
  const FLAME_Y = CK[1] + (1.59 + 0.98) * 0.85;
  const sing = (c, T, seed) => c.setFace(Math.floor(T * 3.4 + seed) % 2 ? 'laugh' : 'happy');
  const REST = { armL: [-1.2, 0, 0.12], armR: [-1.2, 0, -0.12] };

  // everyone at the table. opts: mode, tyler (seated), mom ('sit' | 'none'), shade
  const party = (S, T, o = {}) => {
    const { mode = 'candle', tyler = true, mom = 'sit', extra = false, cake = true, burn = 1 } = o;
    S.reset(mode, T);
    S.sit(S.girl, 'girl'); S.sit(S.grandma, 'grandma'); S.sit(S.dad, 'dad');
    if (tyler) S.sit(S.tyler, 'tyler');
    if (mom === 'sit') S.sit(S.mom, 'mom');
    S.chairs.extra.visible = extra;
    S.cake.g.visible = cake;
    S.cake.burn(T, burn, mode === 'candle' ? 14 : 0);
    S.girl.setFace('smile'); S.grandma.setFace('smile'); S.dad.setFace('smile'); S.mom.setFace('smile'); S.tyler.setFace('grin');
  };
  const singAll = (S, T) => { sing(S.mom, T, 0); sing(S.dad, T, 1); sing(S.grandma, T, 0.5); sing(S.tyler, T, 1.5); S.girl.setFace('happy'); };

  // blow-out order: ring candles from Tyler's side around, black candle last
  const T_BLOW = w('l09', 1), T_LAST = w('l09', 5);
  const outAt = (i) => (i === 11 ? T_LAST : T_BLOW + 0.12 + i * 0.075);
  const blowState = (S, T) => {
    const ks = [];
    for (let i = 0; i < 12; i++) {
      const t0 = outAt(i);
      ks[i] = T < t0 ? 1 : Math.max(0, 1 - (T - t0) / 0.12);
      S.cake.smokeAt(i, T - t0);
    }
    return ks;
  };
  const tylerUp = (S, T, face = 'grin') => {
    const k = smooth(w('l08', 4) - 0.15, w('l08', 4) + 0.35, T);
    const [x, z] = SEATS.tyler;
    S.tyler.at(x, lerp(2.8 - 1.85 * 0.92, 2.8, k), lerp(z, z + 0.3, k), 0);
    S.tyler.pose(k > 0.5 ? { lean: 0.55 * k, armL: [-1.1, 0, 0.25], armR: [-1.1, 0, -0.25], head: [-0.35, 0, 0] } : { sit: true, ...REST });
    S.tyler.setFace(face);
  };
  const mouthOf = (c) => { const p = new THREE.Vector3(); c.head.getWorldPosition(p); return [p.x, p.y + 0.5, p.z + 0.7]; };

  const shots = [
    // 1. hook: the cake in the dark, the girl behind it
    { start: 0, set: 'party', fx: CANDLE, run(T, t, u, S, C) {
      party(S, T, { tyler: false, mom: 'none' });
      S.chairs.tyler.visible = false;
      cam(C, T, u, [0, 8.6, 7.4], [0, 8.2, 8.6], [0, 6.0, 15.4], [0, 6.2, 15.4], 44, 0.01);
    } },
    // 2. one extra candle
    { start: w('l01', 9) - 0.1, set: 'party', fx: { ...CANDLE, vignette: 0.75 }, run(T, t, u, S, C) {
      party(S, T, { tyler: false, mom: 'none' }); S.chairs.tyler.visible = false; S.girl.setFace('neutral');
      cam(C, T, u, [1.3, 7.5, 10.6], [0.9, 7.35, 11.2], [0, 6.5, CK[2]], null, 34, 0.008);
    } },
    // 3. you just let it burn
    { start: ls('l02'), set: 'party', fx: { ...CANDLE, vignette: 0.8 }, run(T, t, u, S, C) {
      party(S, T, { tyler: false, mom: 'none' }); S.chairs.tyler.visible = false;
      cam(C, T, u, [0.4, 7.0, 12.0], [0.3, 6.95, 12.4], [0, 6.75, CK[2]], null, 30, 0.004);
    } },
    // 4. on my tenth birthday (lights on, everyone waiting)
    { start: ls('l03'), set: 'party', fx: LIT, run(T, t, u, S, C) {
      party(S, T, { mode: 'lit', mom: 'none', cake: false });
      S.girl.setFace('happy'); S.grandma.setFace('smile'); S.dad.setFace('happy'); S.tyler.setFace('hugeGrin');
      cam(C, T, u, [6.6, 10.6, 2.6], [5.8, 10.2, 3.4], [-1.5, 5.0, 16.5], null, 50, 0.01);
    } },
    // 5. Mom carries the cake in with the lights off
    { start: w('l03', 4), set: 'party', fx: CANDLE, run(T, t, u, S, C) {
      party(S, T, { mom: 'none' });
      const t0 = w('l03', 4), k = clamp((T - t0) / (ls('l04') - t0));
      const mx = lerp(9.0, 6.0, k), mz = lerp(-1.6, 6.4, k), ry = -0.36;
      show(S.mom).at(mx, 0, mz, ry).pose({ walk: T * 7, walkAmp: 0.45, armL: [-1.0, 0, 0.18], armR: [-1.0, 0, -0.18] });
      sing(S.mom, T, 0);
      S.cake.g.position.set(mx + Math.sin(ry) * 1.85, 2.75, mz + Math.cos(ry) * 1.85); S.cake.g.scale.setScalar(0.72); S.cake.burn(T, 1, 9);
      cam(C, T, u, [4.4, 7.4, 13.6], [3.8, 7.2, 14.2], [8.4, 4.6, 1.0], [5.8, 4.8, 7.4], 44, 0.02);
    } },
    // 6. everyone sang
    { start: ls('l04'), set: 'party', fx: CANDLE, run(T, t, u, S, C) {
      party(S, T); singAll(S, T);
      cam(C, T, u, [-1.0, 11.6, 5.0], [-0.8, 11.1, 6.0], [0, 5.4, 16.0], null, 50, 0.01);
    } },
    // 7. I counted the candles... eleven
    { start: w('l04', 3), set: 'party', fx: { ...CANDLE, vignette: 0.72 }, run(T, t, u, S, C) {
      party(S, T); singAll(S, T);
      const m = T < w('l05', 1) + 0.094 ? Math.min(10, Math.floor((T - (w('l04', 3) + 0.05)) / 0.13) + 1) : 11;
      S.cake.showNums(Math.max(0, m));
      const a = lerp(-0.25, 0.25, ease(u));
      cam(C, T, u, [Math.sin(a) * 2.2, 12.4, CK[2] - Math.cos(a) * 2.2], null, [0, CK[1] + 1.35, CK[2]], null, 36, 0.006);
    } },
    // 8. her face: eleven?
    { start: w('l05', 2) + 0.4, set: 'party', fx: { ...CANDLE, vignette: 0.72 }, run(T, t, u, S, C) {
      party(S, T); singAll(S, T); S.girl.setFace('worried');
      cam(C, T, u, [1.4, 8.7, 10.8], [1.2, 8.5, 11.3], [0, 5.7, 17.2], null, 36, 0.006);
    } },
    // 9. Grandma stopped singing
    { start: ls('l06'), set: 'party', fx: CANDLE, run(T, t, u, S, C) {
      party(S, T); singAll(S, T); S.girl.setFace('worried');
      if (T > w('l06', 1)) S.grandma.setFace(T < w('l06', 2) + 0.3 ? 'shock' : 'scared');
      cam(C, T, u, [-3.6, 7.6, 10.4], [-3.8, 7.4, 11.0], [-4.6, 5.9, 17.2], null, 38, 0.008);
    } },
    // 10. she grabbed my hand
    { start: w('l06', 3), set: 'party', fx: CANDLE, run(T, t, u, S, C) {
      party(S, T); singAll(S, T); S.girl.setFace('worried'); S.grandma.setFace('scared'); S.tyler.root.visible = false;
      const k = easeOut(clamp((T - w('l06', 4)) / 0.22));
      S.grandma.pose({ sit: true, armR: [-1.2, 0, -0.12], armL: [lerp(-1.2, -1.32, k), 0, lerp(0.12, -0.78, k)], tilt: 0.2 * k, head: [0, -0.35 * k, 0] });
      S.girl.pose({ sit: true, armL: [-1.2, 0, 0.12], armR: [-1.35, 0, 0.12], head: [0, 0.4 * k, 0] });
      if (k > 0.3) S.girl.setFace('shock');
      cam(C, T, u, [-2.0, 8.8, 9.0], [-2.0, 8.6, 9.6], [-2.1, 5.4, 17.0], null, 54, 0.01);
    } },
    // 11. not that one, she whispered
    { start: ls('l07'), set: 'party', fx: { ...CANDLE, vignette: 0.75 }, run(T, t, u, S, C) {
      party(S, T); singAll(S, T); S.girl.setFace('worried'); S.grandma.setFace('scared');
      S.grandma.pose({ sit: true, armR: [-1.2, 0, -0.12], armL: [-1.32, 0, -0.78], tilt: 0.18, head: [0, -0.45, 0] });
      cam(C, T, u, [-2.4, 7.4, 10.6], [-2.6, 7.3, 11.2], [-4.2, 5.6, 17.2], null, 42, 0.006);
    } },
    // 12. Tyler leaned over the table
    { start: ls('l08') - 0.05, set: 'party', fx: CANDLE, run(T, t, u, S, C) {
      party(S, T); singAll(S, T); S.girl.setFace('worried'); S.grandma.setFace('scared');
      tylerUp(S, T, 'grin');
      cam(C, T, u, [1.2, 9.6, 18.8], [1.0, 9.3, 18.4], [-2.4, 6.4, 9.4], [-2.5, 6.8, 9.6], 44, 0.01);
    } },
    // 13. ...and blew out every single candle
    { start: ls('l09'), set: 'party', fx: CANDLE, run(T, t, u, S, C) {
      party(S, T); singAll(S, T); S.girl.setFace('worried'); S.grandma.setFace('scared');
      tylerUp(S, T, T > T_BLOW - 0.1 && T < T_LAST + 0.3 ? 'shock' : 'grin');
      const ks = blowState(S, T);
      S.cake.burn(T, ks, 14);
      const m = mouthOf(S.tyler);
      S.blow(m, [CK[0], FLAME_Y, CK[2]], T < T_BLOW ? -1 : (T - T_BLOW) / 1.4);
      const dark = smooth(T_LAST, T_LAST + 0.25, T);
      S.moon.intensity = lerp(0.28, 1.3, dark); S.hemi.intensity = lerp(0.32, 0.65, dark);
      cam(C, T, u, [2.4, 8.6, 15.8], [2.2, 8.4, 15.4], [-1.6, 6.4, 11.0], null, 42, 0.01);
    } },
    // 14. dark: smoke curling off the candles
    { start: T_LAST + 0.35, set: 'party', fx: DARK, run(T, t, u, S, C) {
      party(S, T, { mode: 'dark' }); S.girl.setFace('scared'); S.grandma.setFace('scared'); S.tyler.setFace('laugh');
      tylerUp(S, T, 'laugh');
      blowState(S, T); S.cake.burn(T, 0, 0);
      cam(C, T, u, [0.7, 7.6, 10.8], [0.6, 7.4, 11.3], [0, 6.3, CK[2]], null, 36, 0.006);
    } },
    // 15. everyone laughed
    { start: ls('l10'), set: 'party', fx: DARK, run(T, t, u, S, C) {
      party(S, T, { mode: 'dark' }); blowState(S, T); S.cake.burn(T, 0, 0);
      sing(S.dad, T * 1.3, 1); sing(S.mom, T * 1.3, 0); S.tyler.setFace('laugh'); S.grandma.setFace('scared'); S.girl.setFace('worried');
      cam(C, T, u, [2.8, 9.0, 6.6], [2.6, 8.7, 7.4], [-1.2, 5.4, 17.2], null, 48, 0.01);
    } },
    // 16. the lights wouldn't turn back on (Dad at the switch)
    { start: w('l10', 2), set: 'party', fx: DARK, run(T, t, u, S, C) {
      party(S, T, { mode: 'dark' }); S.cake.burn(T, 0, 0);
      S.dad.root.visible = true; S.dad.at(7.4, 0, 2.0, Math.PI).pose({ armR: [-2.05, 0, -0.1], armL: [0, 0, 0.06] }); S.dad.setFace('worried');
      const flips = [w('l10', 4), w('l10', 5) + 0.1, w('l10', 7)];
      const n = flips.filter((f) => T > f).length;
      S.switchK.position.y = n % 2 ? 5.12 : 5.42;
      cam(C, T, u, [3.6, 6.6, 6.0], [3.9, 6.4, 5.4], [6.4, 5.0, 0.2], null, 38, 0.01);
    } },
    // 17. chandelier flickers and dies
    { start: w('l10', 7) + 0.1, set: 'party', fx: DARK, run(T, t, u, S, C) {
      party(S, T, { mode: 'dark' }); S.cake.burn(T, 0, 0); S.girl.setFace('scared');
      const t0 = w('l10', 7) + 0.1, dt = T - t0;
      const pulse = (a, b) => (dt > a && dt < b ? 1 : 0);
      const f = 0.9 * pulse(0.12, 0.2) + 0.5 * pulse(0.32, 0.36) + 1.2 * pulse(0.55, 0.62);
      S.bulbMat.emissiveIntensity = 0.02 + f; S.ceilL.intensity = f * 20;
      cam(C, T, u, [2.4, 6.2, 8.6], [2.2, 6.0, 8.8], [0, 11.4, 13], null, 48, 0.01);
    } },
    // 18. in the dark...
    { start: ls('l11'), set: 'party', fx: DARK, run(T, t, u, S, C) {
      party(S, T, { mode: 'dark', tyler: false }); S.cake.burn(T, 0, 0);
      S.girl.setFace('scared'); S.girl.pose({ sit: true, ...REST, head: [0, noise1(T * 0.8, 4) * 0.25, 0] });
      cam(C, T, u, [1.4, 8.7, 10.8], [1.2, 8.5, 11.3], [0, 5.7, 17.2], null, 36, 0.006);
    } },
    // 19. someone else breathing at the table (pan to the end of the table)
    { start: w('l11', 5), set: 'party', fx: DARK, run(T, t, u, S, C) {
      party(S, T, { mode: 'dark', tyler: false, extra: true }); S.cake.burn(T, 0, 0);
      S.girl.setFace('scared'); S.grandma.setFace('scared'); S.dad.setFace('worried'); S.mom.setFace('worried');
      S.sit(S.shade, 'extra', { bob: 0.05 * Math.sin(T * 3.2) }); S.shade.setFace('neutral', 0);
      cam(C, T, u, [-5.6, 8.2, 10.0], [-5.2, 8.0, 10.4], [-3.0, 6.0, 17.5], [8.6, 6.4, 13.2], 44, 0.008);
    } },
    // 20. someone who wasn't there before
    { start: ls('l12'), set: 'party', fx: { ...DARK, vignette: 0.8 }, run(T, t, u, S, C) {
      party(S, T, { mode: 'dark', tyler: false, extra: true }); S.cake.burn(T, 0, 0);
      S.sit(S.shade, 'extra', { bob: 0.05 * Math.sin(T * 3.2), head: [0, 0, noise1(T * 0.4, 2) * 0.06] });
      S.shade.setFace('evilCalm', 1.4 * smooth(w('l12', 1) - 0.1, w('l12', 1) + 0.5, T));
      cam(C, T, u, [1.8, 7.6, 12.3], [3.6, 7.45, 12.6], [10.2, 6.6, 13.0], null, lerp(40, 33, ease(u)), 0.006);
    } },
    // 21. the lights finally came on
    { start: w('l13', 2), set: 'party', fx: LIT, run(T, t, u, S, C, fx) {
      party(S, T, { mode: 'lit', tyler: false, extra: true }); S.cake.burn(T, 0, 0); blowState(S, T);
      S.tylerHatSeat.visible = true;
      S.girl.setFace('shock'); S.grandma.setFace('scared'); S.dad.setFace('worried'); S.mom.setFace('neutral');
      fx.flash = 1 - smooth(w('l13', 2), w('l13', 2) + 0.4, T);
      cam(C, T, u, [6.0, 11.5, 1.6], [5.4, 11.0, 2.4], [-1.2, 4.6, 14.6], null, 52, 0.01);
    } },
    // 22. Tyler's chair was empty
    { start: w('l13', 6), set: 'party', fx: LIT, run(T, t, u, S, C) {
      party(S, T, { mode: 'lit', tyler: false, extra: true }); S.cake.burn(T, 0, 0);
      S.tylerHatSeat.visible = true;
      cam(C, T, u, [1.4, 6.6, 12.6], [1.0, 6.2, 12.1], [-2.6, 3.4, 8.0], null, 40, 0.008);
    } },
    // 23. Mom asked who Tyler was
    { start: ls('l14'), set: 'party', fx: LIT, run(T, t, u, S, C) {
      party(S, T, { mode: 'lit', tyler: false, extra: true }); S.cake.burn(T, 0, 0);
      S.tylerHatSeat.visible = true;
      S.mom.setFace('smile'); S.mom.pose({ sit: true, ...REST, head: [0, 0, 0.22] });
      cam(C, T, u, [2.0, 7.8, 15.4], [2.2, 7.6, 14.8], [3.4, 5.4, 8.8], null, 38, 0.006);
    } },
    // 24. ...her face
    { start: w('l14', 4), set: 'party', fx: LIT, run(T, t, u, S, C) {
      party(S, T, { mode: 'lit', tyler: false, extra: true }); S.cake.burn(T, 0, 0);
      S.girl.setFace('shock');
      cam(C, T, u, [1.4, 8.7, 11.0], [1.3, 8.6, 11.3], [0, 5.7, 17.2], null, 34, 0.006);
    } },
    // 25. there's an extra chair at our table now (daytime)
    { start: ls('l15'), set: 'party', fx: DAY, run(T, t, u, S, C) {
      party(S, T, { mode: 'day', tyler: false, extra: true, cake: false });
      S.chairs.tyler.visible = false; S.tylerBalloon.visible = false;
      S.girl.setFace('worried'); S.girl.pose({ sit: true, ...REST, head: [0, -0.55, 0] });
      S.grandma.setFace('serious'); S.dad.setFace('smile'); S.mom.setFace('smile');
      cam(C, T, u, [-14.2, 11.5, 13.0], [-7.5, 8.6, 13.0], [8.0, 4.2, 13.0], [10.6, 5.4, 13.0], lerp(50, 44, ease(u)), 0.008);
    } },
    // 26. and this year...
    { start: ls('l16'), set: 'party', fx: CANDLE, run(T, t, u, S, C) {
      party(S, T, { tyler: false, extra: true }); S.chairs.tyler.visible = false; S.tylerBalloon.visible = false;
      S.cake.setCount(11); S.cake.burn(T, 1, 14);
      singAll(S, T); S.girl.setFace('worried');
      cam(C, T, u, [-1.0, 11.6, 5.0], [-0.8, 11.1, 6.0], [0, 5.4, 16.0], null, 50, 0.01);
    } },
    // 27. ...my cake has twelve candles
    { start: w('l16', 5), set: 'party', fx: { ...CANDLE, vignette: 0.74 }, run(T, t, u, S, C) {
      party(S, T, { tyler: false, extra: true }); S.chairs.tyler.visible = false; S.tylerBalloon.visible = false;
      S.cake.setCount(11); S.cake.burn(T, 1, 14); singAll(S, T);
      const t0 = w('l16', 6);
      S.cake.showNums(T < t0 ? 0 : T < w('l16', 7) ? Math.min(11, Math.floor((T - t0) / 0.028) + 1) : 12);
      const a = lerp(0.25, -0.2, ease(u));
      cam(C, T, u, [Math.sin(a) * 2.2, 12.4, CK[2] - Math.cos(a) * 2.2], null, [0, CK[1] + 1.35, CK[2]], null, 36, 0.006);
    } },
    // 28. the guest in the extra chair
    { start: le('l16') - 0.1, set: 'party', fx: { ...CANDLE, vignette: 0.78 }, run(T, t, u, S, C, fx) {
      party(S, T, { tyler: false, extra: true }); S.chairs.tyler.visible = false; S.tylerBalloon.visible = false;
      S.cake.setCount(11); S.cake.burn(T, 1, 14); singAll(S, T);
      S.sit(S.shade, 'extra', { head: [0, 0, 0.12 * smooth(D - 2.6, D - 1.2, T)], lean: 0.12 * smooth(D - 2.8, D - 1.0, T) });
      S.shadeHat.visible = true; S.shade.setFace('evilCalm', 1.5);
      cam(C, T, u, [-3.6, 8.1, 12.4], [2.2, 7.6, 12.7], [10.2, 6.7, 13.0], null, lerp(40, 32, ease(u)), 0.006);
      fx.fade = smooth(D - 1.1, D - 0.1, T);
    } },
  ];

  shots.sort((a, b) => a.start - b.start);
  return { shots };
}
