// Shot list for "The Snowman".
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeSnowStreet, makeRoom6, makeKitchen6 } from './sets.js';

export { captionStyle, style } from '/src/restyle.js';
export const makers = {
  snowDay: () => makeSnowStreet(false),
  snowNight: () => makeSnowStreet(true),
  room6: () => makeRoom6(),
  kitchen6: () => makeKitchen6(),
};

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s;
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

  const DAY = { exposure: 1.0, bloom: [0.3, 0.5, 0.9], vignette: 0.42, sat: 1.05 };
  const COLD = { exposure: 1.02, bloom: [0.32, 0.5, 0.88], vignette: 0.55, sat: 0.95 };
  const NIGHT = { exposure: 1.22, bloom: [0.55, 0.5, 0.8], vignette: 0.66, sat: 1.05 };
  const ROOM = { exposure: 1.3, bloom: [0.5, 0.5, 0.8], vignette: 0.66, sat: 1.05 };
  const DARK = { exposure: 1.35, bloom: [0.6, 0.5, 0.72], vignette: 0.78, sat: 1.0 };

  // snowman spots
  const P1 = [-10.5, 0, -17.5], R1 = 0.25;         // first morning, facing the street
  const P2 = [-10.6, 0, -22.3];                    // closer, facing the house
  const P3 = [-9.6, 0, -26.8];                     // under my window
  const PN = [-10.2, 0, -21.0];                    // the new one
  const WIN = [-9.0, 12.3, -31.3];                 // my window, from inside
  const WIN2 = [-9.05, 12.25, -31.1];
  const KICK = w('l08', 5) + 0.1;

  const v = new THREE.Vector3();
  const smWorld = (sm, x, y, z) => { sm.g.updateMatrixWorld(); return sm.g.localToWorld(v.set(x, y, z)).toArray(); };

  const streetReset = (S) => {
    for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.rotation.set(0, 0, 0); }
    S.setBay(0); S.setInside(false); S.fill.intensity = 0; S.sign.visible = false;
    S.sm.reset(); S.sm2.reset(); S.sm.g.visible = S.sm2.g.visible = false;
    S.dent.visible = false; S.setPrints(0); S.puff.forEach((p) => { p.visible = false; });
    S.hero.normal.pivot.rotation.y = 0;
  };
  const place = (sm, p, ry, headUp = 0, grin = 0) => {
    sm.g.visible = true; sm.g.position.set(...p); sm.g.rotation.set(0, ry, 0);
    sm.head.rotation.x = -headUp; sm.setGrin(grin);
  };
  // kicked-apart state, 0..1
  const broken = (S, k) => {
    const sm = S.sm;
    const e = easeOut(clamp(k, 0, 1));
    sm.head.position.set(lerp(0, 2.3, e), lerp(5.75, 0.85, e) + 1.4 * Math.sin(Math.PI * e), lerp(0, 2.7, e));
    sm.head.rotation.set(2.6 * e, 0.6 * e, 0.8 * e);
    sm.mid.position.set(lerp(0, 1.3, e), lerp(3.9, 1.15, e), lerp(0, 1.5, e)); sm.mid.rotation.set(0.9 * e, 0, -1.3 * e);
    sm.base.scale.set(1 + 0.25 * e, 1 - 0.5 * e, 1 + 0.25 * e);
    sm.arms.forEach((a) => { a.rotation.z = a.userData.s * 0.8 * e; });
  };
  const puffAt = (S, T, t0, c) => {
    const k = (T - t0) / 0.7;
    S.puff.forEach((p, i) => {
      if (k < 0 || k > 1) { p.visible = false; return; }
      const a = i * 2.4, el = (i % 4) * 0.35;
      const r = 0.6 + 2.4 * easeOut(k);
      p.visible = true; p.position.set(c[0] + Math.cos(a) * r, c[1] + 2.0 + el * 2 * r * 0.5 - 1.2 * k * k, c[2] + Math.sin(a) * r);
      p.scale.setScalar((0.25 + 0.35 * (i % 3) / 2) * (1 - k * 0.85));
    });
  };

  // room helpers
  const roomReset = (S, night = true) => {
    for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.rotation.set(0, 0, 0); }
    S.blanket.position.y = 2.6; S.blanket.scale.set(1, 1, 1); S.blanket.visible = true;
    S.fill.intensity = 0; S.setView(night ? 'night' : 'day', night ? 0.85 : 1.0);
    S.winLight.intensity = night ? 6 : 10; S.winLight.color.setHex(night ? 0x9fb4ff : 0xe8f2ff);
    S.dayLight.intensity = night ? 0 : 1.1;
  };
  const lying = (S, face) => {
    const g = show(S.chars.girl); g.at(-4, 3.3, 7.4, 0).pose({}); g.root.rotation.set(-Math.PI / 2, 0, 0); g.setFace(face);
    S.blanket.position.y = 3.5; return g;
  };

  const shots = [
    // 1. a snowy street
    { start: 0, set: 'snowDay', fx: COLD, run(T, t, u, S, C) {
      streetReset(S); place(S.sm, P1, R1);
      S.snow.at(T, [12, 10, -10]);
      cam(C, T, u, [16, 4.0, 4], [12, 7.0, 2], [-8, 5.0, -21], [-8.5, 4.6, -21], 48, 0.02);
    } },
    // 2. if a snowman shows up in your yard overnight
    { start: w('l01', 3), set: 'snowDay', fx: COLD, run(T, t, u, S, C) {
      streetReset(S); place(S.sm, P1, R1);
      S.snow.at(T, [-5, 8, -12]);
      cam(C, T, u, smWorld(S.sm, 1.2, 4.2, 11.5), smWorld(S.sm, 0.9, 4.5, 8.6), smWorld(S.sm, 0, 4.1, 0), null, 40, 0.012);
    } },
    // 3. you leave it alone
    { start: w('l01', 12), set: 'snowDay', fx: COLD, run(T, t, u, S, C) {
      streetReset(S); place(S.sm, P1, R1);
      const g = show(S.girlS); g.at(lerp(-14.5, -8.0, u), 0.4, -12.6, Math.PI / 2).pose({ walk: T * 7, walkAmp: 0.5, head: [0, -0.75, 0] }); g.setFace('worried');
      S.snow.at(T, [-10, 8, -8]);
      cam(C, T, u, [-11.2, 4.2, 3.0], [-10.6, 4.2, 2.4], [-10.6, 3.6, -15], null, 42, 0.012);
    } },
    // 4. you don't touch it
    { start: ls('l02'), set: 'snowDay', fx: COLD, run(T, t, u, S, C) {
      streetReset(S); place(S.sm, P1, R1);
      S.snow.at(T, [-5, 6, -14]);
      cam(C, T, u, smWorld(S.sm, 0.2, 5.9, 4.2), smWorld(S.sm, 0.1, 5.85, 3.6), smWorld(S.sm, 0, 5.7, 0), null, 40, 0.008);
    } },
    // 5. you never knock it down
    { start: w('l02', 4), set: 'snowDay', fx: COLD, run(T, t, u, S, C) {
      streetReset(S); place(S.sm, P1, R1);
      S.snow.at(T, [-5, 6, -14]);
      cam(C, T, u, smWorld(S.sm, -0.8, 0.7, 4.2), smWorld(S.sm, -0.6, 0.9, 3.6), smWorld(S.sm, 0, 5.0, 0), smWorld(S.sm, 0, 5.6, 0), 52, 0.01);
    } },
    // 6. last winter, one showed up in ours
    { start: ls('l03'), set: 'snowDay', fx: COLD, run(T, t, u, S, C) {
      streetReset(S); S.setInside(true); place(S.sm, P1, R1);
      S.snow.at(T, [-7, 8, -22]);
      cam(C, T, u, WIN, WIN2, [P1[0], 2.5, P1[2]], null, lerp(34, 30, u), 0.008);
    } },
    // 7. nobody built it
    { start: w('l03', 7), set: 'snowDay', fx: COLD, run(T, t, u, S, C) {
      streetReset(S); place(S.sm, P1, R1);
      const d = show(S.dad); d.at(-2.0, 1.0, -26.8, -0.45).pose({ armR: [-0.3, 0, -0.5], head: [0.1, 0, 0.12] }); d.setFace('serious');
      const m = show(S.mom); m.at(1.6, 1.0, -27.0, -0.55).pose({ armL: [-0.5, 0, 0.35] }); m.setFace('worried');
      const g = show(S.girlS); g.at(-0.1, 1.0, -25.9, -0.5).pose({}); g.setFace('worried');
      S.snow.at(T, [-2, 7, -18]);
      cam(C, T, u, [-1.4, 5.0, -14.2], [-1.2, 5.2, -15.4], [-0.2, 4.4, -26.6], null, 42, 0.012);
    } },
    // 8. coal eyes
    { start: ls('l04'), set: 'snowDay', fx: COLD, run(T, t, u, S, C) {
      streetReset(S); place(S.sm, P1, R1);
      S.snow.at(T, [-5, 6, -14]);
      cam(C, T, u, smWorld(S.sm, 0, 6.2, 3.7), smWorld(S.sm, 0, 6.15, 3.2), smWorld(S.sm, 0, 5.98, 0.8), null, 34, 0.004);
    } },
    // 9. a carrot nose
    { start: w('l04', 4), set: 'snowDay', fx: COLD, run(T, t, u, S, C) {
      streetReset(S); place(S.sm, P1, R1);
      S.snow.at(T, [-5, 6, -14]);
      cam(C, T, u, smWorld(S.sm, 1.0, 6.2, 3.1), smWorld(S.sm, 0.85, 6.15, 2.8), smWorld(S.sm, 0, 5.8, 1.35), null, 38, 0.004);
    } },
    // 10. and a smile made of little black stones
    { start: w('l04', 7), set: 'snowDay', fx: { ...COLD, vignette: 0.62 }, run(T, t, u, S, C) {
      streetReset(S); place(S.sm, P1, R1, 0, smooth(w('l04', 9), w('l04', 14) + 0.4, T));
      S.snow.at(T, [-5, 6, -14]);
      cam(C, T, u, smWorld(S.sm, 0, 5.35, 3.4), smWorld(S.sm, 0, 5.4, 3.0), smWorld(S.sm, 0, 5.5, 0.8), null, 40, 0.004);
    } },
    // 11. the next morning...
    { start: ls('l05'), set: 'snowDay', fx: COLD, run(T, t, u, S, C) {
      streetReset(S); S.setInside(true); place(S.sm, P2, Math.PI, 0.2, 0.3);
      S.dent.visible = true; S.dent.position.set(P1[0], 0.04, P1[2]);
      S.snow.at(T, [-7, 8, -22]);
      cam(C, T, u, WIN, WIN2, [P2[0], 2.5, P2[2]], null, lerp(36, 32, u), 0.008);
    } },
    // 12. ...it was closer to the house
    { start: w('l05', 5), set: 'snowDay', fx: COLD, run(T, t, u, S, C) {
      streetReset(S); place(S.sm, P2, Math.PI, 0.1, 0.3);
      S.dent.visible = true; S.dent.position.set(P1[0], 0.04, P1[2]);
      S.snow.at(T, [-8, 8, -20]);
      cam(C, T, u, [-9.4, 5.2, -6.0], [-9.6, 5.2, -7.2], [-10.5, 2.0, -20.0], null, 44, 0.012);
    } },
    // 13. the morning after that
    { start: ls('l06'), set: 'room6', fx: ROOM, run(T, t, u, S, C) {
      roomReset(S, false);
      const g = show(S.chars.girl); g.at(-4, 0.9, 4.6, 0).pose({ sit: true, armL: [-0.4, 0, 0.15], armR: [-0.4, 0, -0.15], head: [0, 0.9 * smooth(w('l06', 3), w('l06', 3) + 0.4, T), 0] }); g.setFace('worried');
      S.blanket.position.y = 3.3;
      cam(C, T, u, [-2.2, 6.8, 12.5], [-2.4, 6.5, 11.5], [-3.4, 5.0, 4.6], null, 40, 0.012);
    } },
    // 14. it was right under my window
    { start: w('l06', 6), set: 'snowDay', fx: { ...COLD, vignette: 0.62 }, run(T, t, u, S, C) {
      streetReset(S); S.setInside(true); place(S.sm, P3, Math.PI, 0.5, 0.5 + 0.2 * u);
      S.snow.at(T, [-8, 6, -27]);
      cam(C, T, u, WIN, WIN2, [P3[0], 4.8, P3[2]], null, lerp(40, 30, ease(u)), 0.006);
    } },
    // 15. Dad said it was just the neighbor kids
    { start: ls('l07'), set: 'kitchen6', fx: DAY, run(T, t, u, S, C) {
      for (const c of Object.values(S.chars)) c.root.visible = false;
      const d = show(S.chars.dad); d.at(-7.5, 0, 6.5, 0.6).pose({ armR: [-1.0, 0, -0.35 + 0.15 * Math.sin(T * 6)], head: [0.05 * Math.sin(T * 4), 0, 0.06] });
      d.setFace('smile');
      S.mug.visible = false;
      cam(C, T, u, [-3.2, 5.8, 12.2], [-3.6, 5.6, 11.4], [-7.5, 4.5, 6.5], null, 38, 0.012);
    } },
    // 16. playing a prank
    { start: w('l07', 8), set: 'kitchen6', fx: DAY, run(T, t, u, S, C) {
      for (const c of Object.values(S.chars)) c.root.visible = false;
      const g = show(S.chars.copy); g.at(0, 0.95, 16.0, Math.PI).pose({ sit: true, armL: [-1.0, 0, 0.2], armR: [-1.0, 0, -0.2], head: [0.05, -0.25, 0] }); g.setFace('worried');
      S.mug.visible = false;
      cam(C, T, u, [0.9, 7.0, 10.6], [0.6, 6.8, 11.2], [0, 5.6, 16], null, 40, 0.01);
    } },
    // 17. so he went outside
    { start: ls('l08'), set: 'snowDay', fx: COLD, run(T, t, u, S, C) {
      streetReset(S); place(S.sm, P3, Math.PI, 0.5, 0.5);
      S.hero.normal.pivot.rotation.y = -1.25;
      const k = clamp(u * 1.1, 0, 1);
      const d = show(S.dad); d.at(lerp(-2.6, -5.6, k), 1.0, lerp(-29.0, -25.6, k), -0.72).pose({ walk: T * 6.5, walkAmp: 0.55 }); d.setFace('smile');
      S.snow.at(T, [-5, 7, -24]);
      cam(C, T, u, [2.6, 5.0, -15.5], [1.8, 5.0, -16.5], [-4.6, 3.6, -27.0], [-6.0, 3.4, -26.0], 42, 0.012);
    } },
    // 18. and kicked it down
    { start: w('l08', 5), set: 'snowDay', fx: COLD, run(T, t, u, S, C) {
      streetReset(S); place(S.sm, P3, Math.PI, 0.5 * (1 - smooth(KICK, KICK + 0.3, T)), 0.5);
      const kk = smooth(KICK - 0.25, KICK, T) * (1 - smooth(KICK + 0.15, KICK + 0.5, T));
      const d = show(S.dad); d.at(-7.6, 0, -24.0, -2.52).pose({ legR: [-1.35 * kk, 0, 0], legL: [0.25 * kk, 0, 0], armL: [-0.6 * kk, 0, 0.3], armR: [0.5 * kk, 0, -0.3], lean: -0.15 * kk }); d.setFace('serious');
      broken(S, (T - KICK) / 0.7);
      puffAt(S, T, KICK, P3);
      S.snow.at(T, [-6, 7, -24]);
      cam(C, T, u, [-14.5, 4.2, -12.5], [-14.0, 4.0, -13.2], [-8.7, 2.6, -25.4], null, 46, 0.015 + (T > KICK && T < KICK + 0.3 ? 0.08 : 0));
    } },
    // 19. that night
    { start: ls('l09'), set: 'snowNight', fx: NIGHT, run(T, t, u, S, C) {
      streetReset(S); place(S.sm, P3, Math.PI); broken(S, 1);
      S.snow.at(T, [-6, 8, -20]);
      cam(C, T, u, [4.0, 4.6, -7.0], [3.0, 5.2, -8.5], [-6.5, 7.0, -28.0], null, 46, 0.012);
    } },
    // 20. I heard crunching in the snow
    { start: w('l09', 4), set: 'room6', fx: DARK, run(T, t, u, S, C) {
      roomReset(S, true); lying(S, 'scared');
      S.fill.position.set(-2.6, 7.0, 4.6); S.fill.intensity = 3;
      cam(C, T, u, [-3.5, 7.6, 4.8], [-3.6, 7.2, 4.4], [-4.0, 3.8, 2.9], null, 40, 0.008);
    } },
    // 21. footsteps
    { start: ls('l10'), set: 'snowNight', fx: NIGHT, run(T, t, u, S, C) {
      streetReset(S); place(S.sm, P3, Math.PI); broken(S, 1);
      S.setPrints(lerp(0, 0.1, u));
      S.fill.position.set(-8, 7, -20); S.fill.intensity = 12;
      S.snow.at(T, [-8, 6, -20]);
      cam(C, T, u, [-3.4, 2.2, -19.6], [-3.8, 2.0, -20.2], [-11.5, 0.0, -27.5], null, 46, 0.008);
    } },
    // 22. slowly circling the house
    { start: w('l10', 1), set: 'snowNight', fx: NIGHT, run(T, t, u, S, C) {
      streetReset(S); place(S.sm, P3, Math.PI); broken(S, 1);
      S.setPrints(lerp(0.08, 0.46, u));
      S.fill.position.set(-16, 9, -37); S.fill.intensity = 16;
      S.snow.at(T, [-17, 8, -34]);
      cam(C, T, u, [-22.5, 13, -30], [-22.8, 13.4, -32], [-15.5, 0, -39], [-15.0, 0, -42], 46, 0.01);
    } },
    // 23. then something...
    { start: ls('l11'), set: 'room6', fx: DARK, run(T, t, u, S, C) {
      roomReset(S, true); lying(S, 'scared');
      cam(C, T, u, [-1.0, 6.2, 7.8], [-0.4, 6.4, 7.2], [7.5, 7.8, 0.3], null, 40, 0.01);
    } },
    // 24. ...tapped on my window
    { start: w('l11', 2), set: 'room6', fx: DARK, run(T, t, u, S, C) {
      roomReset(S, true);
      S.setView(Math.sin(T * 14) > 0 ? 'twig1' : 'twig0', 0.85);
      cam(C, T, u, [4.6, 7.6, 5.6], [5.0, 7.7, 4.8], [7.5, 7.8, 0.3], null, 38, 0.008);
    } },
    // 25a. tap
    { start: w('l12', 0), set: 'room6', fx: DARK, run(T, t, u, S, C) {
      roomReset(S, true); S.setView(T - w('l12', 0) < 0.12 ? 'twig1' : 'twig0', 0.85);
      cam(C, T, u, [6.4, 8.0, 3.2], null, [7.6, 7.6, 0.3], null, 36, 0.01);
    } },
    // 25b. tap (she hides)
    { start: w('l12', 1), set: 'room6', fx: DARK, run(T, t, u, S, C) {
      roomReset(S, true); const g = lying(S, 'shut'); g.root.position.x = -4 + 0.03 * Math.sin(T * 45);
      S.fill.position.set(-2.6, 7.0, 4.6); S.fill.intensity = 3;
      cam(C, T, u, [-3.5, 7.4, 4.6], [-3.6, 7.0, 4.3], [-4.0, 3.8, 2.9], null, 40, 0.012);
    } },
    // 25c. tap
    { start: w('l12', 2), set: 'room6', fx: DARK, run(T, t, u, S, C) {
      roomReset(S, true); S.setView(T - w('l12', 2) < 0.12 ? 'twig1' : 'twig0', 0.85);
      S.blanket.position.x = -4;
      cam(C, T, u, [5.9, 8.2, 3.8], [6.1, 8.1, 3.4], [7.4, 7.5, 0.3], null, 34, 0.006);
    } },
    // 26. I didn't look (but it was there)
    { start: ls('l13'), set: 'room6', fx: { ...DARK, vignette: 0.84 }, run(T, t, u, S, C) {
      roomReset(S, true); lying(S, 'shut'); S.blanket.position.x = -4;
      S.setView('face', 0.9);
      cam(C, T, u, [3.0, 7.4, 7.6], [4.8, 7.6, 4.6], [7.5, 7.5, 0.3], null, 40, 0.004, ease);
    } },
    // 27. in the morning, a new snowman
    { start: ls('l14'), set: 'snowDay', fx: COLD, run(T, t, u, S, C) {
      streetReset(S); S.setInside(true); place(S.sm2, PN, Math.PI, 0.35, 0.4);
      S.snow.at(T, [-6, 6, -22]);
      cam(C, T, u, WIN, WIN2, [PN[0], 2.8, PN[2]], null, lerp(36, 32, u), 0.008);
    } },
    // 28. in the yard
    { start: w('l14', 7), set: 'snowDay', fx: COLD, run(T, t, u, S, C) {
      streetReset(S); place(S.sm2, PN, Math.PI, 0.1, 0.4);
      S.snow.at(T, [-5, 6, -22]);
      cam(C, T, u, smWorld(S.sm2, -2.6, 3.2, 7.4), smWorld(S.sm2, -2.2, 3.4, 6.4), smWorld(S.sm2, 0, 4.6, 0), null, 44, 0.01);
    } },
    // 29. it was wearing...
    { start: ls('l15'), set: 'snowDay', fx: COLD, run(T, t, u, S, C) {
      streetReset(S); place(S.sm2, PN, Math.PI, 0.05, 0.45);
      S.snow.at(T, [-5, 6, -22]);
      cam(C, T, u, smWorld(S.sm2, 0.5, 5.4, 5.0), smWorld(S.sm2, 0.3, 5.6, 3.8), smWorld(S.sm2, 0, 5.3, 0), null, 38, 0.006);
    } },
    // 30. Dad's glasses
    { start: w('l15', 4), set: 'snowDay', fx: { ...COLD, vignette: 0.66 }, run(T, t, u, S, C) {
      streetReset(S); place(S.sm2, PN, Math.PI, 0.05, 0.45 + 0.3 * smooth(w('l15', 4), le15 + 0.5, T));
      S.snow.at(T, [-5, 6, -22]);
      cam(C, T, u, smWorld(S.sm2, 0, 6.3, 3.3), smWorld(S.sm2, 0, 6.25, 2.9), smWorld(S.sm2, 0, 5.95, 0.8), null, 42, 0.004);
    } },
    // 31. Mom says Dad left early for work
    { start: ls('l16'), set: 'kitchen6', fx: DAY, run(T, t, u, S, C) {
      for (const c of Object.values(S.chars)) c.root.visible = false;
      const m = show(S.chars.mom); m.at(-7.5, 0, 6.5, 0.6).pose({ armR: [-1.2, 0, -0.1], head: [0.04 * Math.sin(T * 5), 0, 0] }); m.setFace('smile');
      S.mug.position.set(-5.73, 3.1, 7.13); S.mug.rotation.y = 0.6; S.mug.visible = true;
      cam(C, T, u, [-3.2, 5.8, 12.2], [-3.6, 5.6, 11.4], [-7.5, 4.5, 6.5], null, 38, 0.012);
    } },
    // 32. but his car...
    { start: ls('l17'), set: 'snowDay', fx: COLD, run(T, t, u, S, C) {
      streetReset(S); place(S.sm2, PN, Math.PI, 0.1, 0.5);
      S.snow.at(T, [18, 6, -16]);
      cam(C, T, u, [13.0, 4.5, -7.0], [14.0, 4.4, -8.5], [23.5, 2.6, -22], null, 40, 0.01);
    } },
    // 33. ...is still in the driveway
    { start: w('l17', 2), set: 'snowDay', fx: COLD, run(T, t, u, S, C) {
      streetReset(S); place(S.sm2, PN, Math.PI, 0.1, 0.5);
      S.snow.at(T, [18, 6, -16]);
      cam(C, T, u, [30.5, 5.0, -8.5], [29.8, 4.8, -10.2], [23.5, 2.4, -22], null, 42, 0.008);
    } },
    // 34. and this morning...
    { start: ls('l18'), set: 'room6', fx: { ...ROOM, exposure: 1.0, bloom: [0.25, 0.5, 0.92] }, run(T, t, u, S, C) {
      roomReset(S, false); S.setView('smDay', 0.62); S.winLight.intensity = 5;
      const g = show(S.chars.girl); g.at(7.3, 1.15, 2.0, Math.PI).pose({ sit: true, armL: [-1.1, 0, 0.1], armR: [-1.1, 0, -0.1] }); g.setFace('scared');
      S.fill.position.set(5.5, 8.4, 0.9); S.fill.intensity = 2.5;
      cam(C, T, u, [6.0, 7.6, 6.0], [6.3, 7.5, 5.3], [7.5, 7.1, 0.3], null, 40, 0.006);
    } },
    // 35. ...the snowman was closer to the house
    { start: w('l18', 4), set: 'snowDay', fx: { ...COLD, vignette: 0.7 }, run(T, t, u, S, C, fx) {
      streetReset(S); S.setInside(true); place(S.sm2, P3, Math.PI, 0.55, lerp(0.5, 1.0, smooth(w('l18', 6), le18 + 0.4, T)));
      S.sm2.coal.emissiveIntensity = 1.2 * smooth(le18, le18 + 0.8, T);
      S.snow.at(T, [-8, 6, -27]);
      cam(C, T, u, WIN, WIN2, [P3[0], 4.9, P3[2]], null, lerp(38, 20, ease(u)), 0.006);
      fx.fade = smooth(D - 1.1, D - 0.1, T);
    } },
  ];
  // (helpers that need line ends)
  var le15 = line('l15').e, le18 = line('l18').e;

  shots.sort((a, b) => a.start - b.start);
  return { shots };
}
