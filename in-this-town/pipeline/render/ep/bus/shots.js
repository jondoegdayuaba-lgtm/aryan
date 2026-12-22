// Shot list for "The Saturday Bus".
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeBusStreet, makeRoom7, makeClass } from './sets.js';

export { captionStyle, style } from '/src/restyle.js';
export const makers = {
  busStreet: () => makeBusStreet(),
  room7: () => makeRoom7(),
  classroom: () => makeClass(),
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

  const GREY = { exposure: 1.0, bloom: [0.3, 0.5, 0.9], vignette: 0.5, sat: 0.92 };
  const TENSE = { exposure: 1.0, bloom: [0.32, 0.5, 0.88], vignette: 0.62, sat: 0.9 };
  const ROOM = { exposure: 1.25, bloom: [0.4, 0.5, 0.85], vignette: 0.62, sat: 0.95 };
  const CLASS = { exposure: 1.0, bloom: [0.3, 0.5, 0.9], vignette: 0.42, sat: 1.05 };

  const BX = 8.6, BZ = -5.4;                    // parked in front of our house
  const NX = 43.6;                              // parked at the neighbours' (the rule)
  const WIN = [-8.0, 12.3, -31.3];
  const winWX = (i) => BX - (-11.3 + i * 2.55);  // world x of house-side window i
  const WZ = -9.22, WY = 7.4;
  const CATCH = w('l08', 3);
  const RUN0 = w('l07', 2) + 0.06;   // (was 19.4 s in the first cut)
  const broZ = (T) => lerp(-27, -10.6, clamp((T - RUN0) / (CATCH - RUN0), 0, 1));
  const yOf = (z) => (z < -25.1 ? 1.0 : z < -24.1 ? 0.5 : z < -16 ? 0.15 : z <= -10 ? 0.4 : 0.05);

  const streetReset = (S, T) => {
    for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.rotation.set(0, 0, 0); }
    S.setBay(0); S.setInside(false); S.fill.intensity = 0; S.sign.visible = false;
    const B = S.bus;
    B.g.visible = true; B.drive(BX); B.g.position.z = BZ; B.setDoor(0); B.setFog(0.95); B.setRun(0);
    B.seatKids(1); B.kids.forEach((c) => { c.root.visible = true; c.setFace('worried'); }); B.lily.root.visible = true; B.lily.setFace('worried');
    B.driver.root.visible = true; B.driver.setFace('smile'); B.driver.pose({ sit: true, armL: [-1.2, 0, 0.1], armR: [-1.2, 0, -0.1] });
    B.headMats.forEach((m) => { m.emissiveIntensity = 0.25; });
    B.flashMats.forEach((m) => { m.emissiveIntensity = 0.15; });
    S.mistAt(T);
  };
  const flashers = (S, T, on = 1) => S.bus.flashMats.forEach((m, i) => { const side = (i % 4) < 2 ? 0 : 1; m.emissiveIntensity = 0.15 + on * 2.4 * ((Math.floor(T * 2.4) + side) % 2); });
  const runner = (c, x, z, ry, T, face, speed = 9, amp = 0.75) => { show(c); c.at(x, yOf(z), z, ry).pose({ walk: T * speed, walkAmp: amp, lean: 0.12 }); c.setFace(face); return c; };

  const roomReset = (S) => {
    for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.rotation.set(0, 0, 0); }
    S.blanket.position.set(S.bx, 2.6, 7.2); S.blanket.scale.set(1, 1, 1); S.fill.intensity = 0; S.setView('dawn', 0.8);
  };
  const lying = (S, face) => {
    const g = show(S.chars.girl); g.at(-4, 3.3, 7.4, 0).pose({}); g.root.rotation.set(-Math.PI / 2, 0, 0); g.setFace(face);
    S.blanket.position.y = 3.5; return g;
  };
  const classReset = (S) => {
    for (const c of Object.values(S.chars)) c.root.visible = false;
    S.kids.forEach((c) => { S.seat(c, c.home[0], c.home[1]); c.setFace('smile'); });
    S.seat(S.girl, -3.5, S.ROWS[1]); S.girl.setFace('worried');
  };

  const shots = [
    // 1. grey Saturday street, a bus coming out of the fog
    { start: 0, set: 'busStreet', fx: GREY, run(T, t, u, S, C) {
      streetReset(S, T); S.bus.drive(lerp(120, 85, u)); S.bus.headMats.forEach((m) => { m.emissiveIntensity = 2.2; });
      cam(C, T, u, [-14, 15, 10], [-12, 10, 7], [26, 4, -8], [30, 3.5, -7], 46, 0.02);
    } },
    // 2. if a school bus...
    { start: w('l01', 5), set: 'busStreet', fx: GREY, run(T, t, u, S, C) {
      streetReset(S, T); S.bus.drive(lerp(78, 58, easeOut(u))); S.bus.headMats.forEach((m) => { m.emissiveIntensity = 2.2; });
      cam(C, T, u, [30, 1.3, -11.6], [30.5, 1.4, -11.8], [58, 4.5, -5], [52, 4.5, -5], 30, 0.012);
    } },
    // 3. ...stops at your house on a Saturday
    { start: w('l01', 13), set: 'busStreet', fx: GREY, run(T, t, u, S, C) {
      streetReset(S, T); S.bus.drive(lerp(56, NX, easeOut(clamp(u * 1.4, 0, 1)))); flashers(S, T);
      cam(C, T, u, [29.5, 4.2, -21.5], [30.5, 4.2, -20.6], [42, 4.6, -6], null, 44, 0.015);
    } },
    // 4. you don't get on
    { start: w('l01', 14), set: 'busStreet', fx: TENSE, run(T, t, u, S, C) {
      streetReset(S, T); S.bus.drive(NX); flashers(S, T);
      cam(C, T, u, [NX - 7.6, 3.8, -19.0], [NX - 7.8, 3.9, -17.6], [NX - 8.6, 4.8, -9.2], null, 44, 0.008);
    } },
    // 5. you don't even look at it
    { start: ls('l02'), set: 'busStreet', fx: TENSE, run(T, t, u, S, C) {
      streetReset(S, T); S.bus.drive(NX); flashers(S, T);
      const m = show(S.walker); m.at(lerp(41, 34.5, u), 0.4, -13.4, -Math.PI / 2).pose({ walk: T * 6, walkAmp: 0.45, head: [0.1, 0.5, 0], armR: [-0.3, 0, -0.2] }); m.setFace('shut');
      cam(C, T, u, [29.5, 4.6, -19.5], [30.2, 4.5, -19.0], [37, 4.2, -12.5], [35.5, 4.2, -12.5], 42, 0.012);
    } },
    // 6. last Saturday, I woke up...
    { start: ls('l03'), set: 'room7', fx: ROOM, run(T, t, u, S, C) {
      roomReset(S); const g = lying(S, T < w('l03', 3) ? 'sleep' : 'scared');
      cam(C, T, u, [-2.2, 8.6, 6.8], [-2.6, 8.2, 6.0], [-4, 4.9, 1.9], null, 44, 0.008);
    } },
    // 7. ...to brakes squealing outside
    { start: w('l03', 6), set: 'busStreet', fx: TENSE, run(T, t, u, S, C) {
      streetReset(S, T); const k = clamp((T - w('l03', 6)) / 1.35, 0, 1);
      S.bus.drive(lerp(24, BX, 1 - (1 - k) * (1 - k))); if (k >= 1) flashers(S, T);
      cam(C, T, u, [-6.4, 1.7, -14.6], [-6.6, 1.7, -14.8], [-0.5, 2.7, -8.0], null, 38, 0.01 + (k > 0.85 && k < 1 ? 0.05 : 0));
    } },
    // 8. a yellow school bus (from my window)
    { start: ls('l04'), set: 'busStreet', fx: TENSE, run(T, t, u, S, C) {
      streetReset(S, T); S.setInside(true); flashers(S, T);
      cam(C, T, u, WIN, [-7.95, 12.25, -31.1], [5, 4.0, -7], null, lerp(48, 42, u), 0.008);
    } },
    // 9. ...was parked in front of our house
    { start: w('l04', 5), set: 'busStreet', fx: TENSE, run(T, t, u, S, C) {
      streetReset(S, T); flashers(S, T);
      cam(C, T, u, [-13, 11, 17], [-11, 10.5, 15], [4, 6, -16], null, 44, 0.012);
    } },
    // 10. it had no number
    { start: ls('l05'), set: 'busStreet', fx: TENSE, run(T, t, u, S, C) {
      streetReset(S, T); flashers(S, T, 0.6);
      cam(C, T, u, [-9.8, 5.3, -5.6], [-8.8, 5.2, -5.5], [-4.93, 5.0, -5.4], null, 34, 0.006);
    } },
    // 11. and every window was fogged up
    { start: w('l05', 4), set: 'busStreet', fx: TENSE, run(T, t, u, S, C) {
      streetReset(S, T); flashers(S, T, 0.6);
      const x = lerp(21, 7, u);
      cam(C, T, u, [x, 7.4, -14.2], null, [x - 3.2, 7.2, -9.2], null, 40, 0.008, (v) => v);
    } },
    // 12. the door folded open
    { start: ls('l06'), set: 'busStreet', fx: TENSE, run(T, t, u, S, C) {
      streetReset(S, T); flashers(S, T, 0.6); S.bus.setDoor(smooth(w('l06', 2), w('l06', 4) - 0.1, T));
      cam(C, T, u, [0.3, 4.6, -15.6], [0.2, 4.6, -14.6], [0, 5.0, -9.2], null, 40, 0.008);
    } },
    // 13. all by itself (the driver, smiling)
    { start: w('l06', 4), set: 'busStreet', fx: TENSE, run(T, t, u, S, C) {
      streetReset(S, T); S.bus.setDoor(1);
      cam(C, T, u, [0.9, 3.4, -12.6], [0.8, 3.8, -11.8], [-0.1, 6.6, -3.4], null, 40, 0.008);
    } },
    // 14. my little brother...
    { start: ls('l07'), set: 'busStreet', fx: TENSE, run(T, t, u, S, C) {
      streetReset(S, T); S.bus.setDoor(1); S.hero.normal.pivot.rotation.y = -1.3;
      const g = show(S.girlS); g.at(-2.4, 1.0, -26.6, 0.15).pose({ armR: [-1.4, 0, -0.2] }); g.setFace('shock');
      runner(S.bro, 0.8, broZ(T), 0, T, 'happy');
      cam(C, T, u, [-5.2, 4.4, -16.5], [-4.7, 4.2, -17.4], [-1.0, 3.3, -25.5], null, 44, 0.012);
    } },
    // 15. ...was already running down the driveway
    { start: w('l07', 5), set: 'busStreet', fx: TENSE, run(T, t, u, S, C) {
      streetReset(S, T); S.bus.setDoor(1);
      const z = broZ(T); runner(S.bro, 0.6, z, 0, T, 'happy');
      cam(C, T, u, [3.6, 4.0, Math.max(z - 6.6, -29.4)], null, [0.3, 2.8, z + 5], null, 44, 0.015, (v) => v);   // keep out of the house
    } },
    // 16. in his pajamas
    { start: w('l07', 9), set: 'busStreet', fx: TENSE, run(T, t, u, S, C) {
      streetReset(S, T); S.bus.setDoor(1);
      const z = broZ(T); runner(S.bro, 0.4, z, 0, T, 'happy');
      cam(C, T, u, [1.4, 3.8, Math.min(z + 4.4, -10.2)], null, [0.4, 3.0, z], null, 46, 0.02, (v) => v);
    } },
    // 17. Mom caught his hood
    { start: ls('l08'), set: 'busStreet', fx: TENSE, run(T, t, u, S, C) {
      streetReset(S, T); S.bus.setDoor(1);
      const z = broZ(T), caught = T >= CATCH, pull = smooth(CATCH, CATCH + 0.25, T);
      const b = show(S.bro); b.at(0.4, yOf(z), z - 0.4 * pull, 0).pose(caught ? { lean: -0.25 * pull, armL: [-0.8, 0, 0.4], armR: [-0.8, 0, -0.4] } : { walk: T * 9, walkAmp: 0.75, lean: 0.12 });
      b.setFace(caught ? 'shock' : 'happy');
      const mz = caught ? z - 1.9 : z - 2.4;
      const m = show(S.momS); m.at(0.1, yOf(mz), mz, 0).pose(caught ? { armR: [-1.7, 0, 0.15], armL: [-0.6, 0, 0.3], lean: -0.1 } : { walk: T * 8, walkAmp: 0.7, lean: 0.15, armR: [-1.4, 0, 0.1] });
      m.setFace('scared');
      cam(C, T, u, [-10.5, 5.0, -15.8], [-10.0, 5.0, -15.4], [0.2, 3.6, -12.4], null, 46, 0.015);
    } },
    // 18. right before the first step (from inside the bus)
    { start: w('l08', 4), set: 'busStreet', fx: TENSE, run(T, t, u, S, C) {
      streetReset(S, T); S.bus.setDoor(1);
      const b = show(S.bro); b.at(0.4, 0.4, -11.0, 0).pose({ lean: -0.22, armL: [-1.1, 0, 0.3], armR: [-1.4, 0, -0.3] }); b.setFace('shock');
      const m = show(S.momS); m.at(0.1, 0.4, -12.9, 0).pose({ armR: [-1.7, 0, 0.15], armL: [-0.6, 0, 0.3], lean: -0.1 }); m.setFace('scared');
      cam(C, T, u, [0.2, 5.4, -7.2], [0.2, 5.2, -7.5], [0.3, 2.6, -12.6], null, 50, 0.008);
    } },
    // 19. the driver stopped smiling
    { start: ls('l09'), set: 'busStreet', fx: { ...TENSE, vignette: 0.7 }, run(T, t, u, S, C) {
      streetReset(S, T); S.bus.setDoor(1);
      S.bus.driver.setFace(T < w('l09', 2) ? 'smile' : T < w('l09', 3) + 0.4 ? 'serious' : 'evilCalm');
      cam(C, T, u, [1.6, 7.0, -8.2], [1.3, 7.0, -7.4], [-0.1, 6.95, -3.4], null, 36, 0.006);
    } },
    // 20. then I saw them
    { start: w('l10', 0), set: 'busStreet', fx: TENSE, run(T, t, u, S, C) {
      streetReset(S, T); S.bus.setDoor(1);
      const g = show(S.girlS); g.at(-2.2, 0.15, -17.5, 0.35).pose({ head: [-0.12, 0, 0] }); g.setFace(T < w('l10', 2) ? 'worried' : 'shock');
      cam(C, T, u, [-0.6, 4.8, -13.0], [-0.8, 4.7, -13.6], [-2.2, 4.6, -17.5], null, 40, 0.008);
    } },
    // 21. kids. pressed against the foggy windows
    { start: w('l11', 0), set: 'busStreet', fx: TENSE, run(T, t, u, S, C) {
      streetReset(S, T); S.bus.setDoor(1);
      S.bus.setFog(lerp(0.95, 0.5, smooth(w('l11', 0), w('l11', 1) + 0.3, T)));
      const x = lerp(18.5, 8.5, u);
      cam(C, T, u, [x, 6.9, -15.4], null, [x - 1.2, 7.2, -9.2], null, 42, 0.008, (v) => v);
    } },
    // 22. kids I knew
    { start: w('l12', 0), set: 'busStreet', fx: TENSE, run(T, t, u, S, C) {
      streetReset(S, T); S.bus.setDoor(1); S.bus.setFog(0.48);
      const x = winWX(3);
      cam(C, T, u, [x, 7.3, -12.8], [x, 7.3, -12.2], [x, 7.05, -8.5], null, 38, 0.006);
    } },
    // 23. kids who moved away
    { start: w('l12', 3), set: 'busStreet', fx: TENSE, run(T, t, u, S, C) {
      streetReset(S, T); S.bus.setDoor(1); S.bus.setFog(0.42);
      const x = winWX(5);
      cam(C, T, u, [x, 7.2, -14.6], [x, 7.2, -14.0], [x, 7.1, -9.0], null, 40, 0.006);
    } },
    // 24. one of them was my best friend...
    { start: ls('l13'), set: 'busStreet', fx: TENSE, run(T, t, u, S, C) {
      streetReset(S, T); S.bus.setDoor(1); S.bus.setFog(0.48);
      const x = winWX(4);
      cam(C, T, u, [x, 6.4, -18.5], [x, 6.9, -14.2], [x, 7.3, -9.2], null, 40, 0.008);
    } },
    // 25. Lily
    { start: w('l13', 6), set: 'busStreet', fx: { ...TENSE, vignette: 0.68 }, run(T, t, u, S, C) {
      streetReset(S, T); S.bus.setDoor(1); S.bus.setFog(0.4);
      const x = winWX(4);
      S.bus.lily.pose({ sit: true, armL: [-2.3, 0, 0.25], armR: [-2.3, 0, -0.25], head: [0.05, 0, 0.08] });
      cam(C, T, u, [x, 7.35, -11.6], [x, 7.3, -11.2], [x, 7.15, -8.2], null, 34, 0.004);
    } },
    // 26. she wrote one word in the fog
    { start: ls('l14'), set: 'busStreet', fx: TENSE, run(T, t, u, S, C) {
      streetReset(S, T); S.bus.setDoor(1); S.bus.setFog(0.48);
      S.bus.setRun(T < w('l14', 1) + 0.1 ? 0 : T < w('l14', 3) + 0.035 ? 1 : T < w('l14', 6) + 0.165 ? 2 : 3);
      S.bus.lily.pose({ sit: true, armL: [-0.4, 0, 0.15], armR: [-2.2 + 0.15 * Math.sin(T * 9), 0, -0.25 + 0.2 * Math.sin(T * 6)] });
      const x = winWX(4);
      cam(C, T, u, [x, 7.3, -13.4], [x, 7.3, -13.0], [x, 7.3, -9.2], null, 40, 0.006);
    } },
    // 27. RUN.
    { start: w('l15', 0), set: 'busStreet', fx: { ...TENSE, vignette: 0.72 }, run(T, t, u, S, C, fx) {
      streetReset(S, T); S.bus.setDoor(1); S.bus.setFog(0.62); S.bus.setRun(3);
      S.bus.lily.pose({ sit: true, armL: [-0.4, 0, 0.15], armR: [-0.5, 0, -0.15] }); S.bus.lily.setFace('scared');
      const x = winWX(4);
      cam(C, T, u, [x, 7.5, -14.6], [x, 7.5, -13.6], [x, 7.45, -9.2], null, 46, 0.004);
      fx.flash = 0.5 * (1 - smooth(w('l15', 0), w('l15', 0) + 0.35, T));
    } },
    // 28. the bus honked once
    { start: ls('l16'), set: 'busStreet', fx: TENSE, run(T, t, u, S, C) {
      streetReset(S, T); S.bus.setDoor(1 - smooth(w('l16', 3), w('l16', 4), T)); S.bus.setFog(0.62); S.bus.setRun(3); flashers(S, T);
      const hk = w('l16', 2);
      S.bus.headMats.forEach((m) => { m.emissiveIntensity = T > hk && T < hk + 0.5 ? 4 : 0.6; });
      cam(C, T, u, [-15.5, 3.4, -9.5], [-15.0, 3.4, -9.2], [-5.0, 4.6, -5.4], null, 40, 0.01 + (T > hk && T < hk + 0.3 ? 0.05 : 0));
    } },
    // 29. then it drove away
    { start: w('l16', 4), set: 'busStreet', fx: GREY, run(T, t, u, S, C) {
      streetReset(S, T); S.bus.setFog(0.62); S.bus.setRun(3);
      const dt = Math.max(0, T - w('l16', 4) - 0.2);
      S.bus.drive(BX - 3.2 * dt * dt); S.bus.headMats.forEach((m) => { m.emissiveIntensity = 2.0; });
      const b = show(S.bro); b.at(1.0, 0.4, -12.6, 0.2).pose({ head: [0, 0, 0] }); b.setFace('worried');
      const m = show(S.momS); m.at(2.2, 0.4, -14.2, 0.1).pose({ armL: [-0.9, 0, 0.4] }); m.setFace('worried');
      const g = show(S.girlS); g.at(-1.2, 0.4, -14.6, 0.25).pose({}); g.setFace('scared');
      cam(C, T, u, [1.5, 8.5, -27.5], [1.0, 8.6, -27.8], [-5, 3.0, -7], [-8, 3.0, -7], 46, 0.01);
    } },
    // 30. on Monday
    { start: ls('l17'), set: 'classroom', fx: CLASS, run(T, t, u, S, C) {
      classReset(S);
      cam(C, T, u, [12, 10, 26.5], [10.5, 9.5, 25.5], [-2, 4.0, 10], null, 46, 0.012);
    } },
    // 31. Lily's desk was gone
    { start: w('l17', 2), set: 'classroom', fx: { ...CLASS, vignette: 0.58 }, run(T, t, u, S, C) {
      classReset(S); S.girl.pose({ sit: true, armL: [-1.25, 0, 0.15], armR: [-1.25, 0, -0.15], head: [0.25, -0.7, 0] });
      cam(C, T, u, [7.5, 10.5, 9.0], [7.0, 10.0, 9.8], [0.5, 2.5, 17.5], null, 42, 0.01);
    } },
    // 32. nobody in my class...
    { start: ls('l18'), set: 'classroom', fx: CLASS, run(T, t, u, S, C) {
      classReset(S);
      cam(C, T, u, [0.2, 9.0, 8.0], [0.4, 8.6, 9.0], [-2.0, 4.4, 17.5], null, 48, 0.01);
    } },
    // 33. ...remembers her
    { start: w('l18', 4), set: 'classroom', fx: { ...CLASS, vignette: 0.6 }, run(T, t, u, S, C) {
      classReset(S); S.girl.pose({ sit: true, armL: [-1.25, 0, 0.15], armR: [-1.25, 0, -0.15], head: [0.1, -0.5, 0] });
      cam(C, T, u, [-3.0, 5.4, 12.6], [-3.1, 5.4, 13.2], [-3.5, 5.0, 17.8], null, 40, 0.006);
    } },
    // 34. and today is Saturday
    { start: ls('l19'), set: 'room7', fx: ROOM, run(T, t, u, S, C) {
      roomReset(S); lying(S, 'scared');
      cam(C, T, u, [-2.0, 8.8, 7.2], [-2.5, 8.2, 6.0], [-4, 4.9, 1.9], null, 44, 0.008);
    } },
    // 35. I can hear the brakes
    { start: ls('l20'), set: 'room7', fx: { ...ROOM, vignette: 0.72 }, run(T, t, u, S, C) {
      roomReset(S); lying(S, T < w('l20', 4) ? 'scared' : 'shock');
      S.fill.position.set(-2.6, 7.0, 4.6); S.fill.intensity = 2.5;
      cam(C, T, u, [-3.5, 7.5, 4.7], [-3.6, 7.1, 4.4], [-4.0, 3.8, 2.9], null, 40, 0.01);
    } },
    // 36. it's back (POV), the door folds open, fade
    { start: le('l20') - 0.1, set: 'busStreet', fx: { ...TENSE, vignette: 0.7 }, run(T, t, u, S, C, fx) {
      streetReset(S, T); S.setInside(true);
      const t0 = le('l20') - 0.1, k = clamp((T - t0) / 1.3, 0, 1);
      S.bus.drive(lerp(30, BX, 1 - (1 - k) * (1 - k))); if (k >= 1) flashers(S, T);
      S.bus.setDoor(smooth(t0 + 1.5, t0 + 2.3, T)); S.bus.driver.setFace('grin');
      cam(C, T, u, WIN, [-7.95, 12.25, -31.1], [3, 4.5, -7], [1, 5, -8], lerp(40, 26, ease(u)), 0.006);
      fx.fade = smooth(D - 1.0, D - 0.1, T);
    } },
  ];

  shots.sort((a, b) => a.start - b.start);
  return { shots };
}
