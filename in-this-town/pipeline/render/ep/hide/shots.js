// Shot list for "In This Town - The Hide-and-Seek Champion" (Part 19). Bright Roblox style, cuts every 1–3 s,
// with the label chips and counters from the reference clips.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeTown, SQ, CTREE, STAGE, HALL, BELL, BAKERY, DONUT, CAKE, LEE_H, MAILBOX, ORTIZ_AT, HOME, DOGS, POND, POND_R, BENCH, BENCH_RY, SEAT_Y,
  PATH_Z, BRIDGE, TRUCK } from './sets.js';

export const makers = { town: () => makeTown() };
export const captionStyle = { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.35,
  emoji: { grandpa: '👴', cake: '🎂', mailbox: '📬', tree: '🌳', dog: '🐶', dogs: '🐶', bell: '🔔', ducks: '🦆', stars: '⭐', donut: '🍩', bench: '🪑', newspaper: '📰' } };
export const chipStyle = { y: 0.155 };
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
  const face = (ax, az, bx, bz) => Math.atan2(bx - ax, bz - az);
  const flashIn = (fx, t, d = 0.18, a = 0.8) => { if (t >= 0) fx.flash = Math.max(fx.flash || 0, a * (1 - clamp(t / d))); };
  const shots = [];
  const add = (start, set, fx, run, extra = {}) => shots.push({ start, set, fx, run, ...extra });

  const DAY = { exposure: 1.02, bloom: [0.4, 0.5, 0.85], vignette: 0.2, sat: 1.16 };
  const SUNSET = { exposure: 1.0, bloom: [0.5, 0.55, 0.8], vignette: 0.3, sat: 1.18 };
  const NIGHT = { exposure: 1.08, bloom: [0.5, 0.5, 0.8], vignette: 0.36, sat: 1.1 };
  const FLASH = { exposure: 1.06, bloom: [0.45, 0.5, 0.85], vignette: 0.42, sat: 0.7, sepia: 0.42 };

  // ---------- staging helpers ----------
  const town = (S, x, z, mood = 0, k = 1, front = false) => { S.reset(); S.setMood(mood); S.light(x, z, k, front); };
  const run = (T, rate = 13, amp = 1.0, x = {}) => ({ walk: T * rate, walkAmp: amp, lean: 0.22, ...x });
  const walkP = (T, rate = 8, amp = 0.55, x = {}) => ({ walk: T * rate, walkAmp: amp, ...x });
  const SIT = (x = {}) => ({ sit: true, armL: [-0.55, 0, 0.12], armR: [-0.55, 0, -0.12], ...x });
  const READ_Y = 2.75, HIDE_Y = 4.45;
  const READ_ARMS = { armL: [-1.2, 0, 0.06], armR: [-1.2, 0, -0.06] }, HIDE_ARMS = { armL: [-1.62, 0, 0.06], armR: [-1.62, 0, -0.06] };
  const GP_X = BENCH[0] + 2.1, ME_X = BENCH[0] - 2.1, ME_X2 = BENCH[0] - 1.65, SEAT_Z = BENCH[1] + 0.25;
  const paperArms = (y) => { const k = clamp((y - READ_Y) / (HIDE_Y - READ_Y)); return { armL: lerpV(READ_ARMS.armL, HIDE_ARMS.armL, k), armR: lerpV(READ_ARMS.armR, HIDE_ARMS.armR, k) }; };
  const gpBench = (S, paperY, face, x = {}) => { S.paper.position.y = paperY; return S.put(S.grandpa, GP_X, SEAT_Z, BENCH_RY, { sit: true, ...paperArms(paperY), ...x }, face, SEAT_Y); };
  const meBench = (S, face, x = {}, mx = ME_X) => S.put(S.me, mx, SEAT_Z, BENCH_RY, SIT(x), face, SEAT_Y);
  const folded = (S) => { S.paper.visible = false; S.folded.visible = true; S.folded.position.set(GP_X + 1.75, 1.8, SEAT_Z + 0.05); S.folded.rotation.y = 0.3; };
  const count = (T, t0, t1, a, b) => Math.round(lerp(a, b, easeOut(clamp((T - t0) / (t1 - t0)))));
  // the town square crowd scattering to hide (t = seconds since "go")
  const scatter = (S, T, t) => {
    S.crowd.update(T, { mode: 'walk', walk: (p) => {
      const a = Math.atan2(p.x - CTREE[0], p.z - CTREE[1]) + Math.sin(p.ph) * 0.4, d = Math.max(0, t) * (7 + (p.i % 5));
      return [p.x + Math.sin(a) * d, p.z + Math.cos(a) * d, a];
    } });
  };
  // the line of everybody I found, following me down Main Street (lead = my x; they walk toward +x)
  const conga = (S, T, lead, z = 3.2) => {
    const xs = (k) => lead - 5 - k * 3.2;
    S.put(S.baker, xs(0), z, Math.PI / 2, walkP(T, 7.5, 0.5), 'annoyed');
    S.frost.visible = true;
    S.put(S.lee, xs(1), z + 0.3, Math.PI / 2, walkP(T + 0.3, 7.5, 0.5), 'annoyed');
    S.put(S.ortiz, xs(2), z - 0.2, Math.PI / 2, walkP(T + 0.6, 7.0, 0.45), 'smile');
    S.put(S.fire1, xs(3), z, Math.PI / 2, walkP(T + 0.9, 7.5, 0.5), 'happy'); S.put(S.fire2, xs(4), z + 0.3, Math.PI / 2, walkP(T + 1.2, 7.5, 0.5), 'grin');
    S.put(S.mayor, xs(5), z, Math.PI / 2, walkP(T + 1.5, 7, 0.45), 'proud');
    S.putDog(S.bigDog, xs(6.4), z + 0.4, Math.PI / 2, { walk: T * 7 }); S.putDog(S.dogs[0], xs(7.4), z - 0.6, Math.PI / 2, { walk: T * 9 + 1 });
    S.found.update(T, { mode: 'walk', walk: (p) => [xs(8 + p.i), z + (p.i % 2 ? 0.5 : -0.4), Math.PI / 2] });
  };
  const bellSwing = (S, T, t0, amp = 0.55) => { const t = T - t0; S.bell.rotation.x = t > 0 ? Math.sin(t * 5.2) * amp * Math.min(1, t * 2) : 0; };

  // ===== THE TOWN =====
  // 1. "In this town, once a year, the whole town plays hide and seek.": the square, everybody runs to hide
  add(0, 'town', DAY, (T, t, u, S, C) => {
    town(S, SQ[0], SQ[1], 0, 1.4);
    scatter(S, T, t - 0.6);
    S.put(S.mayor, STAGE[0] + 4, STAGE[1] - 4.4, 0, { armR: [-2.4, 0, -0.3], armL: [-1.4, 0, 0.3] }, 'happy', 2.4);
    cam(C, T, u, [SQ[0] + 5, 78, SQ[1] + 52], [SQ[0] + 2, 50, SQ[1] + 34], [SQ[0], 0, SQ[1] + 2], [SQ[0], 2, SQ[1] - 2], 50, 0.05);
  }, { chip: 'HIDE & SEEK DAY' });
  // 2. "And nobody has ever found my grandpa.": Grandpa winks, shushes, and slips out of frame
  add(w('l01', 13) - 0.05, 'town', DAY, (T, t, u, S, C) => {
    town(S, HOME[0], HOME[1] + 8, 0);
    S.paper.visible = false;
    const go = w('l01', 19) + 0.35, gx = HOME[0] + (T > go ? easeIn((T - go) / 0.5) * 9 : 0);
    const hush = T > w('l01', 15) && T < go;
    S.put(S.grandpa, gx, -13.5, T > go ? Math.PI / 2 : 0.08, T > go ? run(T, 12, 0.9) : { armR: hush ? [-2.3, 0, 0.55] : [0, 0, -0.06], head: [0, 0, hush ? 0.08 : 0] }, T < w('l01', 15) ? 'smile' : hush ? 'hush' : 'winkGrin');
    cam(C, T, u, [HOME[0] + 1.4, 4.9, -5.2], [HOME[0] + 1.0, 4.8, -6.4], [HOME[0], 4.4, -13.5], null, 38, 0.02);
  }, { chip: 'GRANDPA' });
  // 3. "Forty nine years in a row.": the trophies on his porch, counted
  add(ls('l02') - 0.2, 'town', DAY, (T, t, u, S, C) => {
    town(S, HOME[0], HOME[1] + 6, 0);
    cam(C, T, u, [HOME[0] + 7, 4.4, -12.5], [HOME[0] - 4, 4.0, -12.8], [HOME[0] + 2, 3.6, -21], [HOME[0] - 2.5, 3.4, -21], 44, 0.012);
  }, { chip: '49 YEARS IN A ROW', hud: (T) => { const n = count(T, ls('l02'), le('l02') + 0.1, 1, 49); return { icon: '🏆', text: String(n), pop: T - ls('l02') < 0.3 ? T - ls('l02') : (n === 49 ? T - (le('l02') + 0.1) : null) }; } });
  // 4. "Everybody plays.": Main Street, people dashing every which way
  add(ls('l03') - 0.25, 'town', DAY, (T, t, u, S, C) => {
    town(S, -60, 0, 0, 1.2);
    S.walkers.update(T, { mode: 'walk', walk: (p) => { const dir = p.i % 2 ? 1 : -1; return [-80 + p.i * 7 + dir * (T - 8) * 9, -9 + (p.i % 3) * 7.5 + dir * (T - 8) * 3, Math.atan2(dir * 9, dir * 3)]; } });
    S.putDog(S.dogs[1], -64 + (T - 8) * 11, 4, Math.PI / 2, { walk: T * 16, run: true });
    cam(C, T, u, [-62, 9, 26], [-58, 8, 24], [-62, 2.5, 0], [-58, 2.5, 0], 50, 0.04);
  }, { chip: 'EVERYBODY PLAYS' });
  // 5. "The mayor.": crouched behind the podium, his top hat giving him away
  add(w('l03', 2) - 0.05, 'town', DAY, (T, t, u, S, C) => {
    town(S, STAGE[0], STAGE[1], 0);
    S.meggy.visible = false;
    S.put(S.mayor, STAGE[0] + 4, STAGE[1] - 5.6, 0, { legL: [-1.4, 0, 0], legR: [-1.4, 0, 0], lean: 0.5, armL: [-1.2, 0, 0.4], armR: [-1.2, 0, -0.4] }, 'nervous', 1.15);
    cam(C, T, u, [STAGE[0] + 5.5, 5.6, STAGE[1] + 6.5], [STAGE[0] + 5.0, 5.4, STAGE[1] + 5.5], [STAGE[0] + 4, 4.6, STAGE[1] - 4.5], null, 40, 0.01);
  }, { chip: 'THE MAYOR' });
  // 6. "The firefighters.": lying flat on top of their own truck
  add(w('l03', 4) - 0.05, 'town', DAY, (T, t, u, S, C) => {
    town(S, TRUCK[0], TRUCK[1], 0);
    const lie = { lean: 0, armL: [-3.0, 0, 0.1], armR: [-3.0, 0, -0.1] };
    for (const [c, dz, f] of [[S.fire1, -1.2, 'nervous'], [S.fire2, 1.2, 'shut']]) {
      S.put(c, TRUCK[0] + 3 + dz * 2, TRUCK[1] + dz * 0.9, 0, lie, f, 6.3);
      c.root.rotation.set(-Math.PI / 2, 0, 0); c.root.rotation.order = 'YXZ'; c.root.rotation.set(-Math.PI / 2, -Math.PI / 2, 0);
    }
    cam(C, T, u, [TRUCK[0] - 3, 17.5, TRUCK[1] - 11.5], [TRUCK[0] - 2, 16.8, TRUCK[1] - 10.5], [TRUCK[0] + 2.5, 6.0, TRUCK[1]], null, 46, 0.01);
  }, { chip: 'FIREFIGHTERS' });
  // 7. "Even the dogs.": three dogs behind a hedge; the tails give them away
  add(w('l03', 6) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, HOME[0] - 8, -10, 0);
    S.dogs.forEach((d, k) => S.putDog(d, HOME[0] - 12.2 + k * 2.6, -17.6, 0.15 - k * 0.15, { sit: true, wag: T * 14 + k * 2, ears: 1, tilt: Math.sin(T * 2.2 + k) * 0.25, head: [0.05, Math.sin(T * 1.6 + k * 2) * 0.3, 0] }));
    cam(C, T, u, [HOME[0] - 9.2, 3.6, -6.0], [HOME[0] - 9.4, 3.4, -7.0], [HOME[0] - 9.6, 2.2, -16.5], null, 40, 0.012);
  }, { chip: 'EVEN THE DOGS' });
  // 8. "The seeker counts to one thousand,": the counting tree
  add(ls('l04') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, CTREE[0], CTREE[1], 0);
    S.magni.visible = false;
    S.put(S.nextKid, CTREE[0], CTREE[1] + 2.3, Math.PI, { armL: [-2.6, 0, -0.5], armR: [-2.6, 0, 0.5], head: [0.25, 0, 0], lean: 0.12 }, 'shut');
    cam(C, T, u, [CTREE[0] + 6, 5.4, CTREE[1] + 9], [CTREE[0] + 4.5, 5.0, CTREE[1] + 7.5], [CTREE[0], 4.2, CTREE[1] + 2], null, 42, 0.012);
  }, { chip: 'COUNT TO 1000', hud: (T) => ({ icon: '🙈', text: String(count(T, ls('l04'), w('l04', 6), 1, 1000)) }) });
  // 9. "and the game ends when the sunset bell rings.": tilt up the town hall tower to the bell
  add(w('l04', 6) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, HALL[0], HALL[1], 0, 1.4);
    bellSwing(S, T, w('l04', 14));
    cam(C, T, u, [HALL[0] + 10, 16, HALL[1] + 30], [HALL[0] + 7, 34, HALL[1] + 16], [HALL[0], 24, HALL[1] - 9], [BELL[0], 45, BELL[2]], 46, 0.012);
  }, { chip: 'THE SUNSET BELL' });
  // 10. "People hide in some pretty crazy places.": a look down Main Street at the hiding spots
  add(ls('l05') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, -60, -14, 0, 1.6);
    S.put(S.ortiz, ORTIZ_AT[0], ORTIZ_AT[1], 0, {}, 'shut');
    S.putDog(S.bigDog, DOGS[0], DOGS[1], 0.3, { sit: true });
    cam(C, T, u, [-118, 30, 26], [-28, 27, 26], [-96, 2, -14], [-12, 2, -14], 46, 0.02);
  }, { chip: 'CRAZY PLACES' });
  // 11. "The baker hides inside a wedding cake.": the top tier lifts; two eyes
  add(ls('l06') - 0.05, 'town', DAY, (T, t, u, S, C) => {
    town(S, CAKE[0], CAKE[1], 0);
    const peek = smooth(w('l06', 3), w('l06', 3) + 0.25, T) * (1 - smooth(w('l06', 7) - 0.35, w('l06', 7) - 0.1, T));
    S.cake.top.position.y = 5.6 + peek * 1.25;
    S.put(S.baker, CAKE[0], CAKE[1], 0, { armL: [0, 0, 0.3], armR: [0, 0, -0.3] }, 'nervous@0.4,0', 0.4 + peek * 1.0);
    cam(C, T, u, [CAKE[0] + 1.5, 5.6, CAKE[1] + 12], [CAKE[0] + 1.0, 6.3, CAKE[1] + 9.5], [CAKE[0], 4.6, CAKE[1]], [CAKE[0], 6.1, CAKE[1]], 42, 0.012);
  }, { chip: 'THE BAKER' });
  // 12. "Mrs. Lee squeezes into her own mailbox.": the little door opens a crack
  add(w('l06', 7) - 0.05, 'town', DAY, (T, t, u, S, C) => {
    town(S, MAILBOX[0], MAILBOX[1], 0);
    const open = smooth(w('l06', 11), w('l06', 11) + 0.2, T) * (1 - smooth(le('l06') + 0.05, le('l06') + 0.2, T));
    S.mail.door.rotation.x = open * 0.78;
    S.put(S.lee, MAILBOX[0], MAILBOX[1] + 1.0, 0, { armL: [-0.3, 0, 0.1], armR: [-0.3, 0, -0.1] }, 'nervous@0,0.2', 3.3).root.scale.setScalar(0.62);
    cam(C, T, u, [MAILBOX[0] + 2.0, 6.4, MAILBOX[1] + 10], [MAILBOX[0] + 1.2, 6.3, MAILBOX[1] + 7.6], [MAILBOX[0], 5.3, MAILBOX[1]], [MAILBOX[0], 5.9, MAILBOX[1]], 42, 0.012);
  }, { chip: 'MRS. LEE' });
  // 13. "And Mr. Ortiz has been dressed as a tree for six years.": a row of trees... one of them has shoes
  add(ls('l07') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, ORTIZ_AT[0], ORTIZ_AT[1], 0);
    S.put(S.ortiz, ORTIZ_AT[0], ORTIZ_AT[1], 0, { armL: [0, 0, 0.55], armR: [0, 0, -0.55] }, T > w('l07', 8) ? 'stare' : 'shut');
    cam(C, T, u, [ORTIZ_AT[0] - 14, 6.5, 12], [ORTIZ_AT[0] + 1.2, 5.4, 2.5], [ORTIZ_AT[0] - 8, 6, -12.8], [ORTIZ_AT[0], 5.2, -12.6], 44, 0.01);
  }, { chip: (T) => (T < w('l07', 9) ? 'MR. ORTIZ' : '6 YEARS A TREE') });
  // 14. "He's a really good tree.": a bird lands on him; he doesn't move. Not even a blink.
  add(w('l07', 12) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, ORTIZ_AT[0], ORTIZ_AT[1], 0);
    S.put(S.ortiz, ORTIZ_AT[0], ORTIZ_AT[1], 0, { armL: [0, 0, 0.55], armR: [0, 0, -0.55] }, T > w('l07', 15) ? 'stare@0,-0.4' : 'serious');
    const land = clamp((T - (w('l07', 12) + 0.05)) / 0.8), by = ORTIZ_AT[1] + 0.2;
    S.bird.visible = true;
    S.bird.position.set(lerp(ORTIZ_AT[0] + 6, ORTIZ_AT[0] + 0.6, easeOut(land)), lerp(11, 7.75, easeOut(land)) + (land < 1 ? Math.sin(land * 9) * 0.25 : 0), lerp(by + 3, by, land));
    S.bird.rotation.y = land < 1 ? -1.8 : 0.4;
    S.bird.userData.wings.forEach((wg, k) => { wg.rotation.z = (k ? -1 : 1) * (land < 1 ? Math.sin(T * 40) * 0.9 : 0.05); });
    cam(C, T, u, [ORTIZ_AT[0] + 1.4, 5.8, ORTIZ_AT[1] + 10.5], [ORTIZ_AT[0] + 1.0, 6.0, ORTIZ_AT[1] + 9.4], [ORTIZ_AT[0], 5.6, ORTIZ_AT[1]], [ORTIZ_AT[0], 5.9, ORTIZ_AT[1]], 44, 0.01);
  }, { chip: 'A REALLY GOOD TREE' });

  // ===== THE SEEKER =====
  // 15. "This year, I got picked to be the seeker.": on the stage with the sash and the magnifying glass
  add(ls('l08') - 0.2, 'town', DAY, (T, t, u, S, C) => {
    town(S, STAGE[0], STAGE[1], 0);
    const up = T > w('l08', 6);
    S.put(S.me, STAGE[0] - 1.5, STAGE[1] - 3.2, 0, { armR: up ? [-2.9, 0, -0.2] : [-1.2, 0, -0.1], armL: [0, 0, 0.1] }, up ? 'proud' : 'happy', 2.4 + (up ? Math.abs(Math.sin(T * 7)) * 0.25 : 0));
    S.put(S.mayor, STAGE[0] + 4.2, STAGE[1] - 4.6, -0.4, { armL: [-1.2, 0, 0.75 + Math.sin(T * 14) * 0.2], armR: [-1.2, 0, -0.75 - Math.sin(T * 14) * 0.2] }, 'happy', 2.4);
    S.meggy.visible = false;
    S.crowd.update(T, { mode: 'clap', look: [STAGE[0], STAGE[1] - 3] });
    cam(C, T, u, [STAGE[0] + 3, 6.0, STAGE[1] + 21], [STAGE[0] + 1, 5.8, STAGE[1] + 15], [STAGE[0] + 0.5, 5.2, STAGE[1] - 3.5], null, 44, 0.015);
  }, { chip: 'THE SEEKER' });
  // 16. "Good luck, kiddo.": Grandpa ruffles my hair
  add(ls('g1') - 0.12, 'town', DAY, (T, t, u, S, C) => {
    town(S, CTREE[0], CTREE[1] + 8, 0);
    S.paper.visible = false;
    const pat = Math.sin(T * 9) * 0.12;
    S.put(S.me, CTREE[0] + 5.4, CTREE[1] + 6.2, -1.45, { head: [-0.2, 0, 0], armR: [-0.4, 0, -0.1] }, 'happy');
    S.put(S.grandpa, CTREE[0] + 2.1, CTREE[1] + 6.0, 1.55, { armR: [-2.3 + pat, 0, 0.2], lean: 0.12 }, T > w('g1', 2) ? 'winkGrin' : 'smile');
    cam(C, T, u, [CTREE[0] + 4.4, 5.0, CTREE[1] + 19.5], [CTREE[0] + 4.2, 5.0, CTREE[1] + 18.0], [CTREE[0] + 3.8, 4.4, CTREE[1] + 6.0], null, 40, 0.012);
  }, { chip: 'GRANDPA' });
  // 17. "Ready or not!": I spin round from the tree; the square is empty
  add(ls('l09') - 0.08, 'town', DAY, (T, t, u, S, C) => {
    town(S, CTREE[0], CTREE[1] + 6, 0);
    const spin = easeOut(clamp((T - ls('l09')) / 0.35));
    S.put(S.me, CTREE[0], CTREE[1] + 2.4, lerp(Math.PI, 0.15, spin), { armL: [-2.8, 0, 0.45], armR: [-2.8, 0, -0.45], legL: [-0.3, 0, 0], legR: [0.25, 0, 0] }, 'determined', Math.sin(Math.PI * clamp((T - ls('l09')) / 0.5)) * 0.8);
    cam(C, T, u, [CTREE[0] - 0.6, 2.4, CTREE[1] + 9.5], [CTREE[0] - 0.4, 2.2, CTREE[1] + 8.5], [CTREE[0], 4.6, CTREE[1] + 2.4], null, 50, 0.02);
  }, { hud: (T) => ({ icon: '🙈', text: '1000', pop: T - ls('l09') }) });
  // 18. "I found the cake first.": I tiptoe up with the magnifying glass
  add(ls('l10') - 0.05, 'town', DAY, (T, t, u, S, C) => {
    town(S, CAKE[0], CAKE[1], 0);
    S.put(S.baker, CAKE[0], CAKE[1], 0, {}, 'nervous', 0.4);
    const x = lerp(CAKE[0] - 9, CAKE[0] - 4.6, easeOut(u * 1.15));
    S.put(S.me, x, CAKE[1] + 1.4, Math.PI / 2 - 0.2, u < 0.85 ? walkP(T, 7, 0.35, { lean: 0.25, armR: [-1.6, 0, 0.2] }) : { armR: [-1.7, 0, 0.1], lean: 0.2 }, 'determined');
    cam(C, T, u, [CAKE[0] - 2, 4.6, CAKE[1] + 12], [CAKE[0] - 2.4, 4.8, CAKE[1] + 11], [CAKE[0] - 2.8, 4.0, CAKE[1]], null, 44, 0.012);
  }, { chip: 'THE CAKE', hud: (T) => ({ icon: '🔍', text: '0' }) });
  // 19. "Mmf! Don't cut me!": the baker pops up, wearing the top tier
  add(ls('b1') - 0.12, 'town', DAY, (T, t, u, S, C) => {
    town(S, CAKE[0], CAKE[1], 0);
    const pop = easeOut(clamp((T - ls('b1') + 0.05) / 0.25));
    S.cake.top.position.y = 5.6 + pop * 1.95; S.cake.top.rotation.z = Math.sin(T * 9) * 0.05 * pop;
    S.frost.visible = true;
    S.put(S.baker, CAKE[0], CAKE[1], 0, { armL: [-0.9 * pop, 0, 2.3 * pop], armR: [-0.9 * pop, 0, -2.3 * pop] }, T > w('b1', 1) ? 'panic' : 'scream', 0.4 + pop * 1.95);
    S.put(S.me, CAKE[0] - 4.6, CAKE[1] + 1.4, Math.PI / 2 - 0.2, { armR: [-1.7, 0, 0.1], lean: -0.15 * pop }, 'shock');
    S.burst([CAKE[0], 8.2, CAKE[1] + 1], 9 * pop, 0.9 * (1 - clamp((T - ls('b1')) / 0.5)));
    cam(C, T, u, [CAKE[0] + 1.2, 7.4, CAKE[1] + 10.5], [CAKE[0] + 0.8, 7.6, CAKE[1] + 9.5], [CAKE[0], 6.9, CAKE[1]], [CAKE[0], 7.2, CAKE[1]], 42, 0.012 + 0.2 * (1 - clamp((T - ls('b1')) / 0.4)));
  }, { chip: 'FOUND!', hud: (T) => ({ icon: '🔍', text: '1', pop: T - ls('b1') }) });
  // 20. "Then the mailbox.": I pull the little door open
  add(ls('l11') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, MAILBOX[0], MAILBOX[1], 0);
    const open = smooth(w('l11', 2), le('l11') + 0.1, T);
    S.mail.door.rotation.x = open * 1.3;
    S.put(S.lee, MAILBOX[0], MAILBOX[1] + 1.1, 0, {}, 'shock', 2.0).root.scale.setScalar(0.62);
    S.put(S.me, MAILBOX[0] + 2.2, MAILBOX[1] + 4.6, -2.5, { armR: [-1.9 + open * 0.6, 0, 0.2] }, 'determined');
    cam(C, T, u, [MAILBOX[0] - 4.5, 5.0, MAILBOX[1] + 9.5], [MAILBOX[0] - 4.0, 5.0, MAILBOX[1] + 9], [MAILBOX[0] + 0.6, 4.4, MAILBOX[1] + 1.5], null, 44, 0.012);
  }, { chip: 'THE MAILBOX', hud: (T) => ({ icon: '🔍', text: '1' }) });
  // 21. "Return to sender!": Mrs. Lee, furious, in the mailbox
  add(ls('e1') - 0.05, 'town', DAY, (T, t, u, S, C) => {
    town(S, MAILBOX[0], MAILBOX[1], 0);
    const shut = smooth(w('e1', 2) + 0.1, le('e1') + 0.05, T);
    S.mail.door.rotation.x = 1.3 * (1 - shut);
    S.put(S.lee, MAILBOX[0], MAILBOX[1] + 1.1, 0, { armR: [-1.3, 0, -0.3] }, 'angry', 2.0).root.scale.setScalar(0.62);
    // pull back as she slams the door, so the door shutting reads as a door (not a full-screen blue wall)
    const back = smooth(w('e1', 2) - 0.25, le('e1') - 0.1, T);
    cam(C, T, u, [MAILBOX[0] + 0.4, 5.0 - back * 0.5, MAILBOX[1] + 6.0 + back * 6.5], null, [MAILBOX[0], 4.85 - back * 0.55, MAILBOX[1] + 1.5], null, 40, 0.01);
  }, { chip: 'FOUND!', hud: (T) => ({ icon: '🔍', text: '2', pop: T - ls('e1') }) });
  // 22. "Then the tree.": I squint up at the tree with my glass
  add(ls('l12') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, ORTIZ_AT[0], ORTIZ_AT[1], 0);
    S.put(S.ortiz, ORTIZ_AT[0], ORTIZ_AT[1], 0, { armL: [0, 0, 0.55], armR: [0, 0, -0.55] }, 'shut');
    S.put(S.me, ORTIZ_AT[0] + 1.6, ORTIZ_AT[1] + 4.0, Math.PI - 0.35, { armR: [-2.4, 0, 0.2], head: [-0.35, 0, 0] }, 'stare');
    cam(C, T, u, [ORTIZ_AT[0] - 6.5, 3.0, ORTIZ_AT[1] + 9.5], [ORTIZ_AT[0] - 6.0, 2.8, ORTIZ_AT[1] + 8.8], [ORTIZ_AT[0] + 0.6, 5.6, ORTIZ_AT[1] + 1.2], null, 48, 0.012);
  }, { chip: 'THE TREE', hud: (T) => ({ icon: '🔍', text: '2' }) });
  // 23. "I am... a tree.": he whispers, eyes sliding sideways
  add(ls('o1') - 0.05, 'town', DAY, (T, t, u, S, C) => {
    town(S, ORTIZ_AT[0], ORTIZ_AT[1], 0);
    S.put(S.ortiz, ORTIZ_AT[0], ORTIZ_AT[1], 0, { armL: [0, 0, 0.55 + Math.sin(T * 30) * 0.02], armR: [0, 0, -0.55] }, T < w('o1', 2) ? 'nervous@-0.5,0' : 'nervous@0.5,0');
    S.bird.visible = true; S.bird.position.set(ORTIZ_AT[0] + 0.6, 7.75, ORTIZ_AT[1] + 0.2); S.bird.rotation.y = 0.4;
    S.bird.userData.wings.forEach((wg) => { wg.rotation.z = 0; });
    cam(C, T, u, [ORTIZ_AT[0] + 0.3, 4.6, ORTIZ_AT[1] + 5.4], [ORTIZ_AT[0] + 0.2, 4.6, ORTIZ_AT[1] + 4.8], [ORTIZ_AT[0], 4.2, ORTIZ_AT[1]], null, 42, 0.008);
  }, { chip: 'FOUND!', hud: (T) => ({ icon: '🔍', text: '3', pop: T - ls('o1') }) });
  // 24. "And a dog dressed up as a bigger dog.": the costume's head flips back
  add(ls('l13') - 0.05, 'town', DAY, (T, t, u, S, C) => {
    town(S, DOGS[0], DOGS[1], 0);
    const flip = easeOut(clamp((T - w('l13', 7)) / 0.3));
    S.putDog(S.bigDog, DOGS[0], DOGS[1], 0.35, { sit: true, head: [-2.3 * flip, 0, 0], ears: 0.2 });
    S.bigDog.root.updateMatrixWorld(true);
    const v = new THREE.Vector3(); S.bigDog.neck.getWorldPosition(v);
    S.putDog(S.smallDog, v.x - 0.1, v.z - 0.55, 0.35, { sit: true, wag: T * 16, ears: 1, tilt: Math.sin(T * 3) * 0.25 }, v.y - 1.15);
    S.smallDog.root.visible = flip > 0.05;
    S.put(S.me, DOGS[0] - 6, DOGS[1] + 4.5, 1.4, { armR: [-1.6, 0, 0.1] }, flip > 0.3 ? 'shock' : 'stare');
    cam(C, T, u, [DOGS[0] + 3.5, 5.6, DOGS[1] + 13], [DOGS[0] + 2.5, 5.4, DOGS[1] + 11.5], [DOGS[0] - 0.5, 4.0, DOGS[1]], null, 44, 0.012);
  }, { chip: (T) => (T < w('l13', 7) ? 'A BIG DOG?' : 'NICE TRY'), hud: (T) => ({ icon: '🔍', text: T < w('l13', 7) ? '3' : '4', pop: T - w('l13', 7) }) });
  // 25. "By lunch, I had found everybody.": I lead a long line of found hiders down Main Street
  add(ls('l14') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    const lead = -40 + (T - ls('l14')) * 3.0;
    town(S, lead - 18, 2, 0, 1.3);
    S.put(S.me, lead, 3.0, Math.PI / 2, walkP(T, 8, 0.6, { armR: [-1.0 + Math.sin(T * 8) * 0.2, 0, -0.1] }), 'proud');
    conga(S, T, lead);
    cam(C, T, u, [lead + 9, 6.5, 14], [lead + 7, 7.0, 16], [lead - 8, 3.2, 2], [lead - 14, 3.2, 2], 46, 0.015);
  }, { chip: 'BY LUNCH', hud: (T) => ({ icon: '🔍', text: `${count(T, ls('l14'), w('l14', 6), 4, 213)}/214` }) });
  // 26. "Everybody except Grandpa.": I stop. One missing.
  add(w('l14', 6) - 0.12, 'town', DAY, (T, t, u, S, C) => {
    town(S, -20, 2, 0);
    S.put(S.me, -20, 3.0, 0.3, { armR: [-0.4, 0, -0.1], head: [0.1, 0, 0] }, T > w('l14', 8) ? 'worried' : 'neutral');
    S.magni.visible = true;
    cam(C, T, u, [-18.6, 4.6, 9.0], [-18.9, 4.5, 8.0], [-20, 4.0, 3.0], null, 40, 0.01);
  }, { chip: 'EXCEPT GRANDPA', hud: (T) => ({ icon: '🔍', text: '213/214', color: '#ff6b6b' }) });

  // ===== THE SEARCH (Grandpa is on the bench in the background, if you look) =====
  // 27. "I looked under the bridge.": me crouched by the stream; the bench far behind me
  add(ls('l15') - 0.05, 'town', DAY, (T, t, u, S, C) => {
    town(S, BRIDGE[0] - 18, BRIDGE[1] + 8, 0, 1.4);
    gpBench(S, HIDE_Y, 'neutral');
    S.duckSwim(T);
    S.put(S.me, BRIDGE[0] - 4.4, BRIDGE[1] - 0.3, Math.PI / 2, { lean: 0.5, armR: [-1.75, 0, 0.12], armL: [-0.5, 0, 0.2], head: [-0.3, 0, 0] }, 'stare', -1.35);
    cam(C, T, u, [BRIDGE[0] + 4.2, 0.95, BRIDGE[1] + 0.5], [BRIDGE[0] + 3.6, 1.0, BRIDGE[1] + 0.4], [BRIDGE[0] - 4.4, 2.2, BRIDGE[1] - 0.2], null, 48, 0.01);
  }, { chip: 'UNDER THE BRIDGE' });
  // 28. "Up in the bell tower.": me in the belfry with the bell
  add(w('l15', 5) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    town(S, HALL[0], HALL[1], 0, 1.6);
    S.put(S.me, BELL[0] - 2.6, BELL[2] + 2.6, 0.35, { armR: [-2.0, 0, 0.1], head: [0.1, -0.3, 0] }, 'stare', 41.4);
    cam(C, T, u, [BELL[0] - 7, 44.5, BELL[2] + 15], [BELL[0] - 6, 44, BELL[2] + 13.5], [BELL[0] - 1.2, 44, BELL[2]], null, 46, 0.015);
  }, { chip: 'THE BELL TOWER' });
  // 29. "Inside the giant donut on the bakery roof.": sitting in the hole
  add(w('l15', 10) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    town(S, DONUT[0], DONUT[2], 0, 1.4);
    S.put(S.me, DONUT[0], DONUT[2], 0, { sit: true, armR: [-2.0 + Math.sin(T * 2) * 0.2, 0.3, 0.2], head: [0, Math.sin(T * 1.7) * 0.5, 0] }, 'stare', DONUT[1] - 4.4);
    cam(C, T, u, [DONUT[0] + 5, DONUT[1] + 2.0, DONUT[2] + 22], [DONUT[0] + 3.5, DONUT[1] + 1.0, DONUT[2] + 17], [DONUT[0], DONUT[1] - 1, DONUT[2]], null, 44, 0.015);
  }, { chip: 'THE GIANT DONUT' });
  // 30. "Nothing.": a lonely wide of me in the donut, high above Main Street
  add(ls('l16') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, DONUT[0], DONUT[2] + 10, 0, 1.6);
    S.put(S.me, DONUT[0], DONUT[2], 0, { sit: true, armL: [-0.3, 0, 0.1], armR: [-0.3, 0, -0.1], head: [0.3, 0, 0] }, 'worried', DONUT[1] - 4.4);
    cam(C, T, u, [DONUT[0] - 22, DONUT[1] + 9, DONUT[2] + 46], [DONUT[0] - 23, DONUT[1] + 10, DONUT[2] + 48], [DONUT[0], DONUT[1] - 4, DONUT[2]], null, 40, 0.008);
  }, { hud: () => ({ icon: '🔍', text: '213/214', color: '#ff6b6b' }) });

  // ===== SUNSET =====
  // 31. "Then the sun started going down.": the clock tower as the sky turns orange
  add(ls('l17') - 0.12, 'town', SUNSET, (T, t, u, S, C) => {
    const k = smooth(ls('l17'), w('l17', 6), T);
    town(S, HALL[0], HALL[1], k, 1.4);
    S.setClock(4.5 + 2.35 * easeOut(k));
    cam(C, T, u, [HALL[0] + 22, 20, HALL[1] + 58], [HALL[0] + 18, 22, HALL[1] + 50], [HALL[0], 33, HALL[1] - 9], null, 42, 0.008);
  }, { chip: 'SUNSET' });
  // 32. "If the bell rang, Grandpa would win.": the still bell, golden light, a slow push
  add(w('l17', 6) - 0.1, 'town', SUNSET, (T, t, u, S, C) => {
    town(S, HALL[0], HALL[1], 1, 1.4); S.setClock(6.85);
    cam(C, T, u, [BELL[0] + 4, 45.5, BELL[2] + 14], [BELL[0] + 2.4, 45.2, BELL[2] + 9], [BELL[0], 45, BELL[2]], null, 42, 0.006);
  });
  // 33. "Fifty years in a row.": me trudging along the park path
  add(w('l17', 13) - 0.1, 'town', SUNSET, (T, t, u, S, C) => {
    town(S, BENCH[0] - 20, BENCH[1], 1, 1.3);
    gpBench(S, HIDE_Y, 'neutral');
    S.duckSwim(T);
    const x = BENCH[0] - 22 + (T - w('l17', 13)) * 2.2;
    S.put(S.me, x, PATH_Z, Math.PI / 2, walkP(T, 5.5, 0.3, { head: [0.25, 0, 0], armL: [0, 0, 0.05], armR: [-0.2, 0, -0.05] }), 'worried');
    S.magni.visible = false;
    cam(C, T, u, [x + 7, 3.4, PATH_Z + 7], [x + 6, 3.6, PATH_Z + 6.5], [x, 3.4, PATH_Z], null, 44, 0.01);
  }, { chip: '50 IN A ROW?' });
  // 34. "I sat down on the bench by the duck pond.": the bench from the pond side
  add(ls('l18') - 0.1, 'town', SUNSET, (T, t, u, S, C) => {
    town(S, BENCH[0], BENCH[1] - 6, 1, 1.2, true);
    gpBench(S, HIDE_Y, 'neutral');
    S.duckSwim(T);
    S.magni.visible = false;
    const sit = smooth(w('l18', 1), w('l18', 2) + 0.2, T);
    S.put(S.me, ME_X, lerp(SEAT_Z + 1.4, SEAT_Z, sit), BENCH_RY, sit < 0.99 ? { legL: [-1.57 * sit, 0, 0], legR: [-1.57 * sit, 0, 0], armL: [-0.3, 0, 0.1], armR: [-0.3, 0, -0.1] } : SIT({ head: [0.2, 0, 0] }), 'worried', lerp(0, SEAT_Y, sit) + Math.sin(Math.PI * sit) * 0.2);
    cam(C, T, u, [BENCH[0] - 1.2, 5.6, BENCH[1] - 17.5], [BENCH[0] - 1.0, 5.2, BENCH[1] - 14.5], [BENCH[0] - 0.4, 3.9, BENCH[1]], null, 44, 0.01);
  }, { chip: 'THE DUCK POND' });
  // 35. "There was an old man at the other end, reading a newspaper.": pan along the bench to him
  add(w('l18', 10) - 0.1, 'town', SUNSET, (T, t, u, S, C) => {
    town(S, BENCH[0], BENCH[1] - 6, 1, 1.0, true);
    const flip = Math.floor((T - w('l18', 19)) / 0.6) % 2 === 0;
    gpBench(S, HIDE_Y, 'neutral', T > w('l18', 19) ? { armR: [flip ? -1.5 : -1.62, 0, -0.06] } : {});
    meBench(S, 'neutral', { head: [0, -0.45 * smooth(w('l18', 12), w('l18', 14), T), 0] });
    S.duckSwim(T); S.magni.visible = false;
    cam(C, T, u, [ME_X - 0.6, 4.8, SEAT_Z - 7.5], [GP_X + 0.6, 4.9, SEAT_Z - 6.8], [ME_X, 4.2, SEAT_Z], [GP_X, 4.4, SEAT_Z], 42, 0.008);
  }, { chip: 'AN OLD MAN' });
  // 36. "I had walked past him eleven times that day.": flashback — me zooming past the bench, again and again
  add(ls('l19') - 0.08, 'town', FLASH, (T, t, u, S, C) => {
    town(S, BENCH[0], BENCH[1], 0, 1.2);
    gpBench(S, HIDE_Y, 'neutral');
    S.duckSwim(T);
    const per = (le('l19') + 0.5 - ls('l19')) / 11, k = Math.floor(clamp((T - ls('l19')) / per, 0, 10.99)), f = ((T - ls('l19')) / per) % 1;
    const dir = k % 2 ? -1 : 1;
    const x = BENCH[0] + dir * lerp(-14, 14, f);
    S.magni.visible = k % 3 === 0;
    S.put(S.me, x, PATH_Z + (k % 3 - 1) * 0.6, dir > 0 ? Math.PI / 2 : -Math.PI / 2, run(T, 15, 1.0, k % 4 === 1 ? { armR: [-2.4, 0, 0.1] } : {}), ['determined', 'stare', 'happy', 'determined'][k % 4]);
    cam(C, T, u, [BENCH[0] + 1, 4.6, PATH_Z + 12], [BENCH[0] + 0.5, 4.4, PATH_Z + 11], [BENCH[0], 2.8, PATH_Z - 2], null, 50, 0.01);
  }, { chip: '11 TIMES', hud: (T) => { const per = (le('l19') + 0.5 - ls('l19')) / 11; const n = Math.min(11, 1 + Math.floor(Math.max(0, T - ls('l19')) / per)); return { icon: '👀', text: String(n), pop: (T - ls('l19')) % per }; } });
  // 37. "Then the newspaper came down.": slow, slow, slow
  add(ls('l20') - 0.1, 'town', SUNSET, (T, t, u, S, C) => {
    town(S, BENCH[0], BENCH[1] - 4, 1, 0.9, true);
    const y = lerp(HIDE_Y, 2.4, easeIn(smooth(w('l20', 3), le('l20') + 0.45, T)));
    gpBench(S, y, 'neutral');
    S.duckSwim(T);
    cam(C, T, u, [GP_X - 0.2, 4.9, SEAT_Z - 5.6], [GP_X - 0.1, 4.95, SEAT_Z - 4.4], [GP_X, 4.7, SEAT_Z], null, 40, 0.005);
  });
  // 38. "Took you long enough.": Grandpa
  add(ls('g2') - 0.1, 'town', SUNSET, (T, t, u, S, C) => {
    town(S, BENCH[0], BENCH[1] - 4, 1, 0.9, true);
    gpBench(S, 2.4, T > w('g2', 2) ? 'winkGrin' : 'smirk', { head: [0, -0.35, 0], armL: [-0.9, 0, 0.3], armR: [-0.9, 0, -0.3] });
    S.duckSwim(T);
    cam(C, T, u, [GP_X + 1.4, 5.0, SEAT_Z - 4.4], [GP_X + 1.2, 5.0, SEAT_Z - 3.9], [GP_X - 0.1, 4.9, SEAT_Z], null, 40, 0.005);
  }, { chip: 'GRANDPA' });
  // 39. "It was Grandpa.": I nearly fall off the bench
  add(ls('l21') - 0.05, 'town', SUNSET, (T, t, u, S, C) => {
    town(S, BENCH[0], BENCH[1] - 4, 1, 0.9, true);
    const jump = Math.sin(Math.PI * clamp((T - ls('l21')) / 0.4)) * 0.6;
    folded(S);
    meBench(S, 'gasp', { armL: [-2.6, 0, 0.5], armR: [-2.6, 0, -0.5], head: [0, 0.4, 0] });
    S.me.root.position.y = SEAT_Y + jump; S.magni.visible = false;
    cam(C, T, u, [ME_X - 1.0, 4.6, SEAT_Z - 5.0], [ME_X - 0.8, 4.6, SEAT_Z - 4.5], [ME_X, 4.4, SEAT_Z], null, 42, 0.01 + 0.1 * (1 - clamp((T - ls('l21')) / 0.4)));
  });
  // 40. "He hides on this bench every single year.": from behind, people stroll past and never look
  add(w('l21', 3) - 0.08, 'town', SUNSET, (T, t, u, S, C) => {
    town(S, BENCH[0], BENCH[1], 1, 1.1);
    gpBench(S, HIDE_Y, 'neutral');
    S.duckSwim(T);
    S.walkers.update(T, { mode: 'walk', walk: (p) => { const dir = p.i % 2 ? 1 : -1; return [BENCH[0] - dir * 30 + dir * ((T * 3.2 + p.i * 9) % 60), PATH_Z + (p.i % 2 ? 0.9 : -0.9), dir * Math.PI / 2]; } });
    cam(C, T, u, [BENCH[0] + 10, 7.5, PATH_Z + 16], [BENCH[0] + 6, 7.0, PATH_Z + 13], [BENCH[0], 2.6, BENCH[1]], null, 46, 0.01);
  }, { chip: 'EVERY YEAR' });
  // 41. "Right out in the open.": crane up; one bench, one newspaper, a whole open park
  add(w('l21', 11) - 0.08, 'town', SUNSET, (T, t, u, S, C) => {
    town(S, BENCH[0], BENCH[1] - 10, 1, 1.8);
    gpBench(S, HIDE_Y, 'neutral');
    S.duckSwim(T);
    cam(C, T, u, [BENCH[0] + 4, 10, BENCH[1] + 22], [BENCH[0] + 6, 40, BENCH[1] + 44], [BENCH[0], 2, BENCH[1] - 2], [BENCH[0], 0, BENCH[1] - 8], 44, 0.01, easeOut);
  }, { chip: 'IN THE OPEN' });
  // 42. "Nobody ever looks at an old man on a bench.": Grandpa watching the ducks; people pass behind
  add(ls('g3') - 0.1, 'town', SUNSET, (T, t, u, S, C) => {
    town(S, BENCH[0], BENCH[1] - 4, 1, 1.0, true);
    gpBench(S, 2.4, T > w('g3', 5) ? 'sweet' : 'smile', { ...SIT(), head: [0.05, -0.15 * smooth(w('g3', 4), w('g3', 7), T), 0] }); folded(S);
    S.duckSwim(T);
    S.walkers.update(T, { mode: 'walk', walk: (p) => { const dir = p.i % 2 ? 1 : -1; return [BENCH[0] - dir * 30 + dir * ((T * 3.2 + p.i * 9) % 60), PATH_Z + (p.i % 2 ? 1.2 : -0.6), dir * Math.PI / 2]; } });
    cam(C, T, u, [GP_X - 1.6, 4.8, SEAT_Z - 7.5], [GP_X - 1.0, 4.9, SEAT_Z - 5.6], [GP_X + 0.3, 4.4, SEAT_Z], null, 42, 0.006);
  });
  // 43. "And nobody had ever sat down next to him.": the two of us, golden light
  add(ls('l22') - 0.15, 'town', SUNSET, (T, t, u, S, C) => {
    town(S, BENCH[0], BENCH[1] - 6, 1, 1.0, true);
    gpBench(S, 2.4, T > w('l22', 6) ? 'shy' : 'sweet', { ...SIT(), head: [0.08, 0.25 * smooth(w('l22', 5), w('l22', 8), T), 0] }); folded(S);
    const sc = smooth(ls('l22') + 0.1, ls('l22') + 0.9, T);
    meBench(S, 'sweet', { head: [0, -0.4, 0] }, lerp(ME_X, ME_X2, sc)); S.me.root.position.y = SEAT_Y + Math.sin(Math.PI * sc) * 0.15; S.magni.visible = false;
    S.duckSwim(T);
    cam(C, T, u, [BENCH[0] + 0.2, 4.8, SEAT_Z - 16], [BENCH[0] + 0.2, 4.6, SEAT_Z - 13.5], [BENCH[0] + 0.2, 3.9, SEAT_Z], null, 42, 0.006);
  });
  // 44. "Then the bell started ringing.": the bell swings against the sunset
  add(ls('l23') - 0.1, 'town', SUNSET, (T, t, u, S, C) => {
    town(S, HALL[0], HALL[1], 1, 1.4); S.setClock(7.0);
    bellSwing(S, T, w('l23', 2) - 0.05, 0.6);
    cam(C, T, u, [BELL[0] - 6, 43, BELL[2] + 16], [BELL[0] - 5, 43.5, BELL[2] + 14], [BELL[0], 45, BELL[2]], null, 44, 0.012);
  }, { chip: 'DING DONG' });
  // 45. "All I had to do was say, found you.": my finger comes up; Grandpa waits
  add(w('l23', 5) - 0.1, 'town', SUNSET, (T, t, u, S, C) => {
    town(S, BENCH[0], BENCH[1] - 4, 1, 0.9, true);
    const pt = smooth(w('l23', 9), w('l23', 12), T);
    gpBench(S, 2.4, 'stare', { ...SIT(), head: [0, 0.45, 0] }); folded(S);
    meBench(S, pt > 0.5 ? 'determined' : 'neutral', { armR: lerpV([-0.55, 0, -0.12], [-1.55, 0.3, 0.5], pt), head: [0, -0.5, 0] }, ME_X2);
    S.magni.visible = false;
    cam(C, T, u, [GP_X + 1.2, 5.3, SEAT_Z - 4.2], [GP_X + 0.8, 5.2, SEAT_Z - 3.8], [ME_X2 + 0.2, 4.4, SEAT_Z], null, 42, 0.006);
  }, { hud: () => ({ icon: '🔍', text: '213/214', color: '#ff6b6b' }) });
  // 46. "I didn't.": my hand goes down. I smile.
  add(ls('l24') - 0.12, 'town', SUNSET, (T, t, u, S, C) => {
    town(S, BENCH[0], BENCH[1] - 4, 1, 0.9, true);
    const dn = smooth(ls('l24') - 0.05, ls('l24') + 0.5, T);
    gpBench(S, 2.4, dn > 0.6 ? 'happy' : 'stare', { ...SIT(), head: [0, 0.45, 0] }); folded(S);
    meBench(S, dn > 0.5 ? 'smile' : 'neutral', { armR: lerpV([-1.55, 0.3, 0.5], [-0.55, 0, -0.12], dn), head: [0, -0.5 + Math.sin(T * 9) * 0.12 * (1 - dn), 0] }, ME_X2);
    S.magni.visible = false;
    bellSwing(S, T, ls('l23'), 0.6);
    cam(C, T, u, [BENCH[0] + 0.2, 4.9, SEAT_Z - 12.5], [BENCH[0] + 0.2, 4.8, SEAT_Z - 11.2], [BENCH[0] + 0.2, 4.1, SEAT_Z], null, 42, 0.006);
  });
  // 47. "We just fed the ducks until the stars came out.": sunset to night, crumbs, stars, lamps
  add(ls('l25') - 0.12, 'town', NIGHT, (T, t, u, S, C) => {
    const k = 1 + smooth(ls('l25'), w('l25', 8), T);
    town(S, BENCH[0], BENCH[1] - 8, k, 1.2);
    const toss = Math.sin(T * 4) > 0.3;
    gpBench(S, 2.4, 'happy', { armL: [-0.55, 0, 0.12], armR: toss ? [-1.8, 0, -0.2] : [-1.0, 0, -0.15] }); S.paper.visible = false;
    meBench(S, 'happy', { armL: Math.sin(T * 4 + 1.6) > 0.3 ? [-1.8, 0, 0.2] : [-1.0, 0, 0.15] }, ME_X2); S.magni.visible = false; S.folded.visible = true; S.folded.position.set(GP_X + 1.75, 1.8, SEAT_Z + 0.05);
    const tgt = [BENCH[0], 0.3, BENCH[1] - 7];
    S.crumbs([BENCH[0], 3.6, SEAT_Z - 1.6], tgt, T);
    S.duckSwim(T, tgt, smooth(ls('l25'), ls('l25') + 1.4, T));
    cam(C, T, u, [BENCH[0] + 3, 7.5, SEAT_Z + 9], [BENCH[0] + 2, 8.5, SEAT_Z + 11], [BENCH[0], 2.5, BENCH[1] - 8], [BENCH[0], 4.5, BENCH[1] - 14], 46, 0.008);
  });
  // 48. "Fifty years in a row! Unbelievable!": the mayor, the stage, the crowd at night
  add(ls('m1') - 0.1, 'town', NIGHT, (T, t, u, S, C) => {
    town(S, STAGE[0], STAGE[1] + 4, 2, 1.3);
    S.lampLight.position.set(STAGE[0], 14, STAGE[1] + 6); S.lampLight.intensity = 45; S.lampLight.distance = 60;
    S.meggy.visible = true;
    S.put(S.mayor, STAGE[0] - 4.0, STAGE[1] - 3.6, 0.3, { armR: [-1.55, 0.15, -0.05], armL: [-2.6, 0, 0.4] }, 'yell', 2.4);
    S.paper.visible = false; S.bigTrophy.visible = true;
    S.put(S.grandpa, STAGE[0] + 1.6, STAGE[1] - 3.0, -0.1, { armR: [-2.8, 0, -0.1] }, 'laugh', 2.4);
    S.magni.visible = false;
    S.put(S.me, STAGE[0] + 4.6, STAGE[1] - 3.0, -0.25, { armL: [-2.8, 0, 0.4], armR: [-2.8, 0, -0.4] }, 'happy', 2.4 + Math.abs(Math.sin(T * 7)) * 0.3);
    S.crowd.update(T, { mode: 'cheer', look: [STAGE[0], STAGE[1] - 3] });
    S.burst2([STAGE[0] + 1.6, 9.0, STAGE[1] - 2.6], 6 + Math.sin(T * 7), 0.55);
    cam(C, T, u, [STAGE[0] - 2, 7.5, STAGE[1] + 19], [STAGE[0] - 1, 6.8, STAGE[1] + 15], [STAGE[0], 5.6, STAGE[1] - 3.5], null, 46, 0.02);
  }, { chip: '50 IN A ROW!', hud: (T) => ({ icon: '🏆', text: '50', pop: T - w('m1', 0) }) });
  // 49. "Grandpa won again.": the trophy goes up
  add(ls('l26') - 0.1, 'town', NIGHT, (T, t, u, S, C) => {
    town(S, STAGE[0], STAGE[1] + 4, 2, 1.3);
    S.lampLight.position.set(STAGE[0], 14, STAGE[1] + 6); S.lampLight.intensity = 45; S.lampLight.distance = 60;
    S.paper.visible = false; S.bigTrophy.visible = true;
    S.put(S.grandpa, STAGE[0] + 1.6, STAGE[1] - 3.0, -0.1, { armR: [-2.9 + Math.sin(T * 6) * 0.1, 0, -0.1] }, 'proud', 2.4);
    S.crowd.update(T, { mode: 'cheer', look: [STAGE[0], STAGE[1] - 3] });
    cam(C, T, u, [STAGE[0] + 3.5, 4.4, STAGE[1] + 6.0], [STAGE[0] + 3.0, 4.3, STAGE[1] + 5.0], [STAGE[0] + 1.4, 7.0, STAGE[1] - 3], null, 44, 0.012);
  }, { hud: () => ({ icon: '🏆', text: '50' }) });
  // 50. "But this year, he didn't have to hide alone.": back on the bench under the stars, his arm round me
  add(w('l26', 3) - 0.08, 'town', NIGHT, (T, t, u, S, C) => {
    town(S, BENCH[0], BENCH[1] - 6, 2, 1.1, true);
    S.lampLight.position.set(BENCH[0], 8, BENCH[1] - 6);
    S.paper.visible = false;
    S.put(S.grandpa, BENCH[0] + 0.9, SEAT_Z, BENCH_RY, { sit: true, armR: [-0.4, 0, 1.25], armL: [-0.5, 0, 0.12], head: [0.05, 0.3, 0.06] }, 'sweet', SEAT_Y);
    S.put(S.me, BENCH[0] - 0.9, SEAT_Z, BENCH_RY, SIT({ head: [0, -0.3, -0.08] }), 'sweet', SEAT_Y); S.magni.visible = false;
    S.duckSwim(T);
    cam(C, T, u, [BENCH[0], 4.6, SEAT_Z - 9.5], [BENCH[0], 6.0, SEAT_Z - 16], [BENCH[0], 4.0, SEAT_Z], [BENCH[0], 4.6, SEAT_Z], 42, 0.006);
  });

  // ===== NEXT YEAR =====
  // 51. "And now, every year, when the counting starts,": a new seeker at the tree, everybody scatters
  add(ls('l27') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, CTREE[0], CTREE[1] + 6, 0, 1.3);
    S.put(S.nextKid, CTREE[0], CTREE[1] + 2.3, Math.PI, { armL: [-2.6, 0, -0.5], armR: [-2.6, 0, 0.5], head: [0.25, 0, 0], lean: 0.12 }, 'shut');
    scatter(S, T, T - ls('l27') + 0.3);
    cam(C, T, u, [CTREE[0] + 10, 7, CTREE[1] + 18], [CTREE[0] + 8, 8, CTREE[1] + 20], [CTREE[0], 4, CTREE[1] + 2], null, 46, 0.015);
  }, { chip: 'NEXT YEAR', hud: (T) => ({ icon: '🙈', text: String(count(T, ls('l27'), w('l27', 8), 1, 120)) }) });
  // 52. "I know exactly where to hide.": the bench. Two newspapers go up at once.
  add(w('l27', 8) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, BENCH[0], BENCH[1] - 6, 0, 1.2, true);
    const up = smooth(w('l27', 11), w('l27', 13) + 0.2, T);
    const peek = smooth(le('l27') + 0.9, le('l27') + 1.2, T) * (1 - smooth(le('l27') + 2.0, le('l27') + 2.3, T));
    const gy = lerp(READ_Y, HIDE_Y, up), my = lerp(READ_Y, HIDE_Y, up) - peek * 1.4;
    gpBench(S, gy, 'happy');
    S.myPaper.position.y = my;
    S.put(S.meHide, ME_X, SEAT_Z, BENCH_RY, { sit: true, ...paperArms(my) }, peek > 0.3 ? 'winkGrin' : 'happy', SEAT_Y);
    S.duckSwim(T);
    cam(C, T, u, [BENCH[0], 4.8, SEAT_Z - 13], [BENCH[0], 10, SEAT_Z - 26], [BENCH[0], 4.2, SEAT_Z], [BENCH[0], 3.2, SEAT_Z], 42, 0.008);
  }, { chip: 'GRANDPA & ME' });

  shots.sort((a, b) => a.start - b.start);
  shots[0].start = 0;
  return { shots };
}
