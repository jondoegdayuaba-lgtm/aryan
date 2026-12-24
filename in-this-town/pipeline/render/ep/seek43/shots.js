// Shot list for "In This Town - Grandma Is the Seeker" (Part 43), the sequel to Part 19. Bright Roblox style,
// cuts every 1-3 s, label chips and counters. Grandma is planted early (knitting on the porch behind Grandpa) so the
// twist, that she knew all along, has been sitting in plain sight.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeTown, SQ, CTREE, STAGE, HALL, BELL, CAKE, MAILBOX, ORTIZ_AT, HOME, BENCH, BENCH_RY, SEAT_Y,
  PATH_Z, ROCK, ROCK_SEAT } from './sets.js';

export const makers = { town: () => makeTown() };
export const captionStyle = { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.35,
  emoji: { grandpa: '👴', grandma: '👵', cake: '🎂', drone: '🚁', bench: '🪑', sandwiches: '🥪', sniffles: '🐶', knits: '🧶', wanted: '🚨' } };
export const chipStyle = { y: 0.155 };
export const style = { roblox: true };

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s;
  const le = (id) => line(id).e;
  const w = (id, i) => line(id).words[i].s;
  const we = (id, i) => line(id).words[i].e;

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
  const talk = (T, id, open = 'happy', closed = 'smile') => {
    const L = line(id); if (T < L.s || T > L.e) return closed;
    for (let i = 0; i < L.words.length; i++) { const s = L.words[i].s, e = we(id, i); if (T >= s && T < e) return (T - s) / Math.max(0.08, e - s) < 0.6 ? open : closed; }
    return closed;
  };
  const V = new THREE.Vector3();
  // the middle of someone's face, in the world
  const headOf = (c) => { c.root.updateMatrixWorld(true); c.head.getWorldPosition(V); const k = c.root.scale.x; return [V.x, V.y + 0.6 * k, V.z]; };
  // a close-up on a face: d0 -> d1 distance, side = angle off the way they face, dy = camera over the eyes, ly = aim offset
  const faceCam = (C, T, u, c, { d0 = 6.6, d1 = 5.9, side = 0.25, dy = 0.2, ly = 0, ox = 0, fov = 40, shake = 0.005 } = {}) => {
    const h = headOf(c), a = c.root.rotation.y + side;
    const p = (d) => [h[0] + Math.sin(a) * d + ox, h[1] + dy, h[2] + Math.cos(a) * d];
    cam(C, T, u, p(d0), p(d1), [h[0] + ox, h[1] + ly, h[2]], null, fov, shake);
  };
  const shots = [];
  const add = (start, set, fx, run, extra = {}) => shots.push({ start, set, fx, run, ...extra });

  const DAY = { exposure: 1.02, bloom: [0.4, 0.5, 0.85], vignette: 0.2, sat: 1.16 };
  const SUNSET = { exposure: 1.0, bloom: [0.5, 0.55, 0.8], vignette: 0.3, sat: 1.18 };
  const FLASH = { exposure: 1.06, bloom: [0.45, 0.5, 0.85], vignette: 0.42, sat: 0.7, sepia: 0.42 };
  const flash = (f) => ({ ...FLASH, ...f });

  // ---------- staging helpers ----------
  const town = (S, x, z, mood = 0, k = 1, front = false) => { S.reset(); S.setMood(mood); S.light(x, z, k, front); };
  const run = (T, rate = 13, amp = 1.0, x = {}) => ({ walk: T * rate, walkAmp: amp, lean: 0.22, ...x });
  const walkP = (T, rate = 8, amp = 0.55, x = {}) => ({ walk: T * rate, walkAmp: amp, ...x });
  const SIT = (x = {}) => ({ sit: true, armL: [-0.55, 0, 0.12], armR: [-0.55, 0, -0.12], ...x });
  const READ_Y = 2.75, HIDE_Y = 4.45, DOWN_Y = 2.4;
  const READ_ARMS = { armL: [-1.2, 0, 0.06], armR: [-1.2, 0, -0.06] }, HIDE_ARMS = { armL: [-1.62, 0, 0.06], armR: [-1.62, 0, -0.06] };
  const GP_X = BENCH[0] + 2.1, ME_X = BENCH[0] - 2.1, SEAT_Z = BENCH[1] + 0.25;
  const GM_STAND = [GP_X + 2.95, SEAT_Z - 1.75];       // where Grandma stands to find him, beside his newspaper
  const paperArms = (y) => { const k = clamp((y - READ_Y) / (HIDE_Y - READ_Y)); return { armL: lerpV(READ_ARMS.armL, HIDE_ARMS.armL, k), armR: lerpV(READ_ARMS.armR, HIDE_ARMS.armR, k) }; };
  const gpBench = (S, paperY, fc, x = {}, gx = GP_X) => { S.paper.position.y = paperY; return S.put(S.grandpa, gx, SEAT_Z, BENCH_RY, { sit: true, ...paperArms(paperY), ...x }, fc, SEAT_Y); };
  const meBench = (S, paperY, fc, x = {}, mx = ME_X) => { S.myPaper.position.y = paperY; return S.put(S.meHide, mx, SEAT_Z, BENCH_RY, { sit: true, ...paperArms(paperY), ...x }, fc, SEAT_Y); };
  const noPapers = (S) => { S.paper.visible = false; S.myPaper.visible = false; };
  const dropped = (S) => { S.folded.visible = true; S.folded.position.set(GP_X - 0.4, 0.1, SEAT_Z - 2.3); S.folded.rotation.set(0, 0.5, 0); };
  const count = (T, t0, t1, a, b) => Math.round(lerp(a, b, easeOut(clamp((T - t0) / (t1 - t0)))));
  // Grandma's hands knitting (needles click back and forth)
  const knitArms = (T, x = {}) => ({ armL: [-0.95 + Math.sin(T * 9) * 0.08, 0, 0.32], armR: [-0.95 - Math.sin(T * 9) * 0.08, 0, -0.32], ...x });
  const knitOn = (S, c, seated = true) => { c.root.add(S.knit); S.knit.visible = true; S.knit.position.set(0, seated ? 2.5 : 3.05, seated ? 1.55 : 1.2); };
  // Grandma in her rocking chair on the porch, knitting
  const rocker = (S, T, fc, c = S.grandma, x = {}) => {
    const rock = Math.sin(T * 1.7) * 0.05;
    S.chair.rotation.x = rock;
    knitOn(S, c, true);
    S.put(c, ROCK[0], ROCK[1] + 0.15, 0.25, { sit: true, ...knitArms(T), ...x }, fc, ROCK_SEAT);
    c.root.rotation.x = rock;
    return c;
  };
  // the town square crowd scattering away from the counting tree (t = seconds since "go")
  const scatter = (S, T, t, cx = CTREE[0], cz = CTREE[1]) => {
    S.crowd.update(T, { mode: 'walk', walk: (p) => {
      const a = Math.atan2(p.x - cx, p.z - cz) + Math.sin(p.ph) * 0.4, d = Math.max(0, t) * (7 + (p.i % 5));
      return [p.x + Math.sin(a) * d, p.z + Math.cos(a) * d, a];
    } });
  };
  // set the "found" crowd's spots in two rows along a line (for the whole town gathered at the bench)
  const lineUp = (cr, x0, x1, z0, z1) => cr.people.forEach((p, k) => { const n = cr.people.length, f = (k + 0.5) / n; p.x = lerp(x0, x1, f) + (k % 2 ? 0.9 : 0); p.z = (k % 2 ? z1 : z0) + Math.sin(k * 2.3) * 0.4; });
  const sniffle = (S, x, z, ry, T, x2 = {}) => S.putDog(S.sniff, x, z, ry, { walk: T * 9, head: [0.55 + Math.sin(T * 11) * 0.08, Math.sin(T * 3) * 0.35, 0], ears: 0.2, wag: T * 10, ...x2 });

  // ===== THE TOWN =====
  // 1. "In this town, once a year, the whole town plays hide and seek.": the square, everybody runs to hide
  add(0, 'town', DAY, (T, t, u, S, C) => {
    town(S, SQ[0], SQ[1], 0, 1.4);
    scatter(S, T, t - 0.6);
    S.meggy.visible = false;
    S.put(S.mayor, STAGE[0] + 4, STAGE[1] - 4.4, 0, { armR: [-2.4, 0, -0.3], armL: [-1.4, 0, 0.3] }, 'happy', 2.4);
    cam(C, T, u, [SQ[0] + 5, 78, SQ[1] + 52], [SQ[0] + 2, 50, SQ[1] + 34], [SQ[0], 0, SQ[1] + 2], [SQ[0], 2, SQ[1] - 2], 50, 0.05);
  }, { chip: 'HIDE & SEEK DAY' });
  // 2. "And for fifty years, nobody has ever found my grandpa.": Grandpa at his porch, the trophies behind him,
  //    and Grandma knitting in her rocking chair (in plain sight; nobody thinks about her yet)
  add(w('l01', 13) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    town(S, HOME[0], HOME[1] + 8, 0, 1.1);
    S.paper.visible = false;
    rocker(S, T, T > w('l01', 20) ? 'smile@0.5,0' : 'sweet');
    const hush = T > w('l01', 20) - 0.1;
    S.put(S.grandpa, HOME[0] - 0.6, -15.0, 0.1, { armR: hush ? [-2.3, 0, 0.55] : [0, 0, -0.06], head: [0, 0, hush ? 0.08 : 0] }, T < w('l01', 17) ? 'proud' : hush ? 'hush' : 'winkGrin');
    cam(C, T, u, [HOME[0] - 1.2, 6.0, -1.6], [HOME[0] - 1.5, 5.8, -3.2], [HOME[0] - 2.0, 5.0, -17], null, 42, 0.012);
  }, { chip: 'GRANDPA', hud: (T) => { const n = count(T, w('l01', 14), we('l01', 16) + 0.3, 1, 50); return { icon: '🏆', text: String(n), pop: n === 50 ? T - (we('l01', 16) + 0.3) : null }; } });
  // 3. "Last year, I learned his secret.": last year (Part 19), the newspaper came down
  add(ls('l02') - 0.12, 'town', flash({}), (T, t, u, S, C) => {
    town(S, BENCH[0], BENCH[1] - 4, 1, 0.9, true);
    const y = lerp(HIDE_Y, DOWN_Y, easeIn(smooth(ls('l02') + 0.2, ls('l02') + 0.9, T)));
    gpBench(S, y, y < 3 ? 'winkGrin' : 'neutral', y < 3 ? { head: [0, -0.3, 0] } : {});
    S.duckSwim(T);
    cam(C, T, u, [GP_X - 0.2, 5.0, SEAT_Z - 7.0], [GP_X - 0.1, 5.0, SEAT_Z - 5.8], [GP_X, 4.9, SEAT_Z], null, 40, 0.005);
  }, { chip: 'LAST YEAR' });
  // 4. "He hides on the bench by the duck pond.": from behind, people stroll past and never look
  add(ls('l03') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, BENCH[0], BENCH[1], 0, 1.1);
    gpBench(S, HIDE_Y, 'neutral');
    S.duckSwim(T);
    S.walkers.update(T, { mode: 'walk', walk: (p) => { const dir = p.i % 2 ? 1 : -1; return [BENCH[0] - dir * 30 + dir * ((T * 3.2 + p.i * 9) % 60), PATH_Z + (p.i % 2 ? 0.9 : -0.9), dir * Math.PI / 2]; } });
    cam(C, T, u, [BENCH[0] + 10, 7.5, PATH_Z + 16], [BENCH[0] + 6, 7.0, PATH_Z + 13], [BENCH[0], 2.6, BENCH[1]], null, 46, 0.01);
  }, { chip: 'THE BENCH' });
  // 5. "Right out in the open.": crane up; one bench, one newspaper, a whole open park
  add(w('l03', 9) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    town(S, BENCH[0], BENCH[1] - 10, 0, 1.8);
    gpBench(S, HIDE_Y, 'neutral');
    S.duckSwim(T);
    cam(C, T, u, [BENCH[0] + 4, 10, BENCH[1] + 22], [BENCH[0] + 6, 40, BENCH[1] + 44], [BENCH[0], 2, BENCH[1] - 2], [BENCH[0], 0, BENCH[1] - 8], 44, 0.01, easeOut);
  }, { chip: 'IN THE OPEN' });
  // 6. "Now I hide there with him.": two newspapers go up at once; I peek and wink
  add(w('l03', 14) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    town(S, BENCH[0], BENCH[1] - 6, 0, 1.2, true);
    const up = smooth(w('l03', 15), w('l03', 16) + 0.2, T);
    const peek = smooth(le('l03') + 0.05, le('l03') + 0.25, T);
    gpBench(S, lerp(READ_Y, HIDE_Y, up), 'happy');
    meBench(S, lerp(READ_Y, HIDE_Y, up) - peek * 1.3, peek > 0.3 ? 'winkGrin' : 'happy');
    S.duckSwim(T);
    cam(C, T, u, [BENCH[0], 4.9, SEAT_Z - 19], [BENCH[0], 5.6, SEAT_Z - 21.5], [BENCH[0], 4.2, SEAT_Z], [BENCH[0], 4.0, SEAT_Z], 42, 0.008);
  }, { chip: 'GRANDPA & ME' });

  // ===== THIS YEAR =====
  // 7. "But this year, the town wanted him found.": the square, every face set and determined, staring at us
  add(ls('l04') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, SQ[0], SQ[1] - 6, 0, 1.4);
    const camP = [SQ[0] + 2, 12, SQ[1] - 22];
    S.crowd.update(T, { mode: 'idle', face: 'determined', look: [camP[0], camP[2]] });
    S.meggy.visible = false;
    cam(C, T, u, [SQ[0] + 2.5, 15, SQ[1] - 25], [SQ[0] + 1.5, 12, SQ[1] - 20.5], [SQ[0], 4.5, SQ[1] - 6], null, 44, 0.012);
  }, { chip: 'THIS YEAR...' });
  // 8. "Badly.": fists in the air, and a crash zoom in
  add(w('l04', 8) - 0.06, 'town', DAY, (T, t, u, S, C, fx) => {
    town(S, SQ[0], SQ[1] - 6, 0, 1.4);
    S.crowd.update(T, { mode: 'cheer', face: 'angry', look: [SQ[0] + 0.8, SQ[1] - 18] });
    flashIn(fx, T - w('l04', 8), 0.16, 0.5);
    cam(C, T, u * 3, [SQ[0] + 1.2, 11, SQ[1] - 20], [SQ[0] + 0.6, 6.6, SQ[1] - 16.4], [SQ[0] + 0.3, 5.0, SQ[1] - 9], null, 44, 0.06, easeOut);
  }, { chip: 'BADLY' });
  // 9. "Fifty-one years? Not on my watch!": the mayor, megaphone up
  add(ls('m0') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, STAGE[0], STAGE[1], 0);
    S.meggy.visible = true;
    const fist = T > w('m0', 3);
    S.put(S.mayor, STAGE[0] - 4.0, STAGE[1] - 3.6, 0.3, { armR: [-1.55, 0.15, -0.05], armL: fist ? [-2.3, 0, 0.5 + Math.sin(T * 14) * 0.08] : [-0.2, 0, 0.3], lean: -0.05 }, talk(T, 'm0', 'yell', 'angry'), 2.4);
    faceCam(C, T, u, S.mayor, { d0: 7.6, d1: 6.6, side: -0.7, dy: 0.25, ly: -0.3, shake: 0.02 });
  }, { chip: 'THE MAYOR', hud: (T) => (T > ls('m0') ? { icon: '🏆', text: '51?', color: '#ff6b6b', pop: T - ls('m0') } : null) });
  // 10. "The mayor bought a drone.": it rises into frame beside him, lights blinking
  add(ls('l05') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, STAGE[0], STAGE[1], 0);
    S.meggy.visible = false;
    const rise = easeOut(smooth(w('l05', 4) - 0.25, w('l05', 4) + 0.5, T));
    S.put(S.mayor, STAGE[0] - 4.0, STAGE[1] - 3.6, 0.35, { armL: [-1.3, 0, 0.3], armR: [-1.3, 0, -0.3], head: [-0.25 * rise, -0.4 * rise, 0] }, rise > 0.3 ? 'proud' : 'smirk', 2.4);
    S.droneAt(STAGE[0] - 1.6, lerp(3.0, 9.2, rise), STAGE[1] - 2.2, T, 0.4);
    cam(C, T, u, [STAGE[0] - 3.0, 6.4, STAGE[1] + 9.8], [STAGE[0] - 2.8, 7.2, STAGE[1] + 8.4], [STAGE[0] - 2.9, 6.0, STAGE[1] - 3], [STAGE[0] - 2.9, 7.4, STAGE[1] - 3], 44, 0.012);
  }, { chip: 'THE DRONE' });
  // 11. "With a magnifying glass taped to it.": close on the drone, circling, the glass swinging under it
  add(w('l05', 5) - 0.06, 'town', DAY, (T, t, u, S, C) => {
    town(S, SQ[0], SQ[1], 0);
    S.droneAt(SQ[0], 9.5, SQ[1], T, T * 0.4, 0.08);
    const a = 0.6 + (T - w('l05', 5)) * 0.35;
    cam(C, T, u, [SQ[0] + Math.sin(a) * 7.4, 8.9, SQ[1] + Math.cos(a) * 7.4], null, [SQ[0], 8.4, SQ[1]], null, 44, 0.015);
  }, { chip: 'A MAGNIFYING GLASS' });
  // 12. "The police brought a detective dog.": Sergeant Sniffles, nose to the ground, sniffing his way up Main Street
  add(ls('l06') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, -78, 2, 0, 1.2);
    const x = -86 + (T - ls('l06')) * 3.4;
    sniffle(S, x, 2 + Math.sin(T * 2.4) * 0.8, Math.PI / 2 + Math.cos(T * 2.4) * 0.35, T);
    cam(C, T, u, [x + 9.5, 3.4, 11.5], [x + 8.5, 3.2, 10.5], [x + 1.2, 1.9, 2], null, 44, 0.012);
  }, { chip: 'A DETECTIVE DOG' });
  // 13. "Sergeant Sniffles.": he looks up into the lens; the cap, the badge, a head tilt
  add(w('l06', 6) - 0.06, 'town', DAY, (T, t, u, S, C) => {
    town(S, -78, 2, 0, 1.2);
    const tl = smooth(w('l06', 7), w('l06', 7) + 0.3, T);
    S.putDog(S.sniff, -78, 2, 0.15, { sit: true, head: [-0.2, 0, 0], tilt: 0.35 * tl, ears: 0.6, wag: T * 14 });
    S.sniff.root.updateMatrixWorld(true); S.sniff.head.getWorldPosition(V);
    cam(C, T, u, [V.x + 0.6, V.y + 0.6, V.z + 7.0], [V.x + 0.5, V.y + 0.5, V.z + 6.2], [V.x, V.y + 0.3, V.z], null, 40, 0.006);
  }, { chip: 'SERGEANT SNIFFLES' });
  // 14. "The baker made a cake with Grandpa's face on it.": the baker shows off her cake
  add(ls('l07') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, CAKE[0], CAKE[1] + 4, 0, 1.1);
    const ta = smooth(w('l07', 4) - 0.2, w('l07', 4) + 0.2, T);
    S.put(S.baker, CAKE[0] + 4.4, CAKE[1] + 2.2, -0.5, { armL: [-1.4 - ta * 0.6, 0, 0.4], armR: [-0.5, 0, -0.2] }, 'proud');
    cam(C, T, u, [CAKE[0] + 2.0, 7.0, CAKE[1] + 19.5], [CAKE[0] + 1.6, 7.0, CAKE[1] + 17.5], [CAKE[0] + 1.6, 5.8, CAKE[1] + 0.5], null, 44, 0.012);
  }, { chip: 'THE BAKER' });
  // 15. "It said, wanted.": push in on the icing poster
  add(w('l07', 10) - 0.06, 'town', DAY, (T, t, u, S, C) => {
    town(S, CAKE[0], CAKE[1] + 4, 0, 1.1);
    cam(C, T, u, [CAKE[0] + 0.3, 8.0, CAKE[1] + 15], [CAKE[0] + 0.1, 7.9, CAKE[1] + 12], [CAKE[0], 7.7, CAKE[1]], null, 42, 0.006);
  }, { chip: 'WANTED' });
  // 16. "And Mr. Ortiz quit being a tree.": poof, the costume is gone
  add(ls('l08') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, ORTIZ_AT[0], ORTIZ_AT[1], 0);
    const pf = w('l08', 3) + 0.05, off = T > pf;
    for (const m of S.ortizTree) m.visible = !off;
    S.put(S.ortiz, ORTIZ_AT[0], ORTIZ_AT[1], 0, off ? { armL: [-0.2, 0, 0.2], armR: [-0.2, 0, -0.2] } : { armL: [0, 0, 0.55], armR: [0, 0, -0.55] }, off ? 'proud' : 'shut');
    if (T > pf - 0.05) S.burst2([ORTIZ_AT[0], 4.4, ORTIZ_AT[1] + 0.6], 7 + (T - pf) * 8, 1 - clamp((T - pf) / 0.45));
    cam(C, T, u, [ORTIZ_AT[0] + 1.6, 5.4, ORTIZ_AT[1] + 12.5], [ORTIZ_AT[0] + 1.0, 5.2, ORTIZ_AT[1] + 10.5], [ORTIZ_AT[0], 4.4, ORTIZ_AT[1]], null, 44, 0.01);
  }, { chip: 'MR. ORTIZ' });
  // 17. "Now he's a seeker.": binoculars on, his own magnifying glass up
  add(w('l08', 7) - 0.06, 'town', DAY, (T, t, u, S, C) => {
    town(S, ORTIZ_AT[0], ORTIZ_AT[1], 0);
    for (const m of S.ortizTree) m.visible = false;
    S.ortizMag.visible = true; S.bino.visible = true;
    S.put(S.ortiz, ORTIZ_AT[0], ORTIZ_AT[1] + 1, -0.25, { armR: [-2.0, 0.2, 0.3], armL: [0, 0, 0.12], lean: 0.08 }, 'determined');
    cam(C, T, u, [ORTIZ_AT[0] - 2.8, 5.2, ORTIZ_AT[1] + 12.0], [ORTIZ_AT[0] - 2.3, 5.1, ORTIZ_AT[1] + 10.4], [ORTIZ_AT[0] - 0.4, 4.6, ORTIZ_AT[1] + 1], null, 42, 0.01);
  }, { chip: 'NOW A SEEKER' });
  // 18. "I see everything.": a whisper, the glass right up to his eye
  add(ls('o0') - 0.08, 'town', DAY, (T, t, u, S, C) => {
    town(S, ORTIZ_AT[0], ORTIZ_AT[1], 0);
    for (const m of S.ortizTree) m.visible = false;
    S.binoEye.visible = true;
    const sw = Math.sin((T - ls('o0')) * 2.2) * 0.35;
    S.put(S.ortiz, ORTIZ_AT[0], ORTIZ_AT[1] + 1, sw, { armR: [-2.2, 0, 0.5], armL: [-2.2, 0, -0.5], head: [0, 0, 0.05] }, 'serious');
    faceCam(C, T, u, S.ortiz, { d0: 6.0, d1: 5.2, side: -sw, dy: 0.1, ly: -0.2, shake: 0.004 });
  });

  // ===== THE SEEKER =====
  // 19. "Then the mayor picked this year's seeker.": his finger sweeps across the crowd... and stops
  add(ls('l09') - 0.12, 'town', DAY, (T, t, u, S, C) => {
    town(S, STAGE[0], STAGE[1] + 4, 0, 1.3);
    S.meggy.visible = false;
    const sw = Math.sin((T - ls('l09')) * 2.6) * 0.55 * (1 - smooth(le('l09') - 0.2, le('l09') + 0.3, T));
    S.put(S.mayor, STAGE[0] + 4, STAGE[1] - 4.4, sw, { armR: [-1.6, 0, -0.05], armL: [-0.2, 0, 0.3] }, 'smirk', 2.4);
    S.crowd.update(T, { mode: 'idle', face: 'nervous', look: [STAGE[0] + 4, STAGE[1] - 4] });
    cam(C, T, u, [STAGE[0] + 1.2, 7.0, STAGE[1] + 9.5], [STAGE[0] + 2.4, 6.8, STAGE[1] + 7.0], [STAGE[0] + 4, 6.2, STAGE[1] - 4.4], null, 42, 0.012);
  }, { chip: "THIS YEAR'S SEEKER...", hud: () => ({ icon: '🥁', text: '...' }) });
  // 20. "My grandma.": she looks up from her knitting, over her glasses; every head in the square turns
  const GM_SQ = [STAGE[0] + 4.5, STAGE[1] + 6.5];
  add(ls('l10') - 0.08, 'town', DAY, (T, t, u, S, C) => {
    town(S, GM_SQ[0], GM_SQ[1], 0, 1.1);
    knitOn(S, S.grandma, false);
    const lk = smooth(w('l10', 1), w('l10', 1) + 0.25, T);
    S.put(S.grandma, GM_SQ[0], GM_SQ[1], Math.PI + 0.1, knitArms(T * (1 - lk), { head: [-0.1 * lk, 0, 0] }), lk > 0.5 ? 'neutral@0,0.35' : 'sweet');
    S.crowd.update(T, { mode: 'idle', face: 'gasp', look: [GM_SQ[0], GM_SQ[1]] });
    S.burst([GM_SQ[0], 6.6, GM_SQ[1] - 0.6], 3.2, 0.4 * lk);
    faceCam(C, T, u, S.grandma, { d0: 7.4, d1: 6.4, side: -0.2, dy: 0.25, ly: -0.25 });
  }, { chip: 'MY GRANDMA' });
  // 21. "Uh oh.": Grandpa, in the crowd, gulps
  add(ls('g0') - 0.08, 'town', DAY, (T, t, u, S, C) => {
    town(S, GM_SQ[0] + 5, GM_SQ[1] + 3, 0, 1.1);
    S.paper.visible = false;
    S.put(S.grandpa, GM_SQ[0] + 5.5, GM_SQ[1] + 3.5, Math.PI - 0.55, { head: [0.1, 0.25, 0], armR: [-0.3, 0, -0.1] }, T > w('g0', 1) ? 'nervousGrin' : 'nervous');
    S.crowd.update(T, { mode: 'idle', face: 'gasp', look: [GM_SQ[0], GM_SQ[1]] });
    faceCam(C, T, u, S.grandpa, { d0: 6.8, d1: 5.8, side: 0.25, dy: 0.15, shake: 0.012 });
  }, { chip: 'GRANDPA' });
  // 22. "Grandma has never played. Not once in fifty years.": every year, the whole town races past her porch; she knits
  add(ls('l11') - 0.1, 'town', flash({}), (T, t, u, S, C) => {
    town(S, HOME[0], HOME[1] + 8, 0, 1.2);
    rocker(S, T, 'sweet');
    S.walkers.update(T, { mode: 'walk', walk: (p) => { const dir = p.i % 2 ? 1 : -1; return [-dir * 30 + dir * ((T * 9 + p.i * 11) % 60), -13 + (p.i % 3) * 1.3, dir * Math.PI / 2]; } });
    S.putDog(S.dogs[0], 24 - ((T * 13) % 48), -10.5, -Math.PI / 2, { walk: T * 16, run: true });
    cam(C, T, u, [ROCK[0] + 5.5, 8.5, ROCK[1] + 17], [ROCK[0] + 4.5, 8.0, ROCK[1] + 15], [ROCK[0] + 1, 4.2, ROCK[1]], null, 44, 0.012);
  }, { chip: 'NEVER PLAYED', hud: (T) => ({ icon: '📅', text: `${count(T, ls('l11') + 0.2, we('l11', 8), 1, 50)} YEARS` }) });
  // 23. "She just sits on the porch and knits.": close on her, rocking; her eyes slide sideways, toward the park
  add(w('l11', 9) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    town(S, HOME[0], HOME[1] + 6, 0, 1.0, true);
    rocker(S, T, T > le('l11') - 0.2 ? 'smile@0.6,0' : 'sweet');
    faceCam(C, T, u, S.grandma, { d0: 7.4, d1: 6.6, side: 0.3, dy: 0.1, ly: -0.6 });
  }, { chip: 'SHE KNITS' });
  // 24. "And she didn't count to one thousand.": at the tree, the sash on, facing everybody
  const GM_TREE = [CTREE[0], CTREE[1] - 2.8];
  add(ls('l12') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, CTREE[0], CTREE[1] - 8, 0, 1.3);
    S.put(S.grandmaSeek, GM_TREE[0], GM_TREE[1], Math.PI, { armR: [-0.2, 0, -0.1], armL: [-0.3, 0, 0.15] }, 'sweet');
    // nobody stands between the camera and Grandma
    S.crowd.update(T, { mode: 'idle', face: 'nervous', look: GM_TREE, keep: (p) => !(Math.abs(p.x - (GM_TREE[0] - 1.0)) < 3.4 && p.z < GM_TREE[1] - 0.5 && p.z > GM_TREE[1] - 20) });
    cam(C, T, u, [CTREE[0] - 2.5, 12.5, CTREE[1] - 22], [CTREE[0] - 1.8, 11.0, CTREE[1] - 19], [GM_TREE[0], 4.2, GM_TREE[1]], null, 40, 0.01);
  }, { chip: 'COUNT TO 1000?', hud: () => ({ icon: '🙈', text: '1000?' }) });
  // 25. "One.": close on Grandma, one hand up
  add(w('gm0', 0) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, CTREE[0], CTREE[1] - 8, 0, 1.1);
    S.put(S.grandmaSeek, GM_TREE[0], GM_TREE[1], Math.PI, { armR: [-2.5, 0, 0.15], armL: [-0.3, 0, 0.15] }, 'smile');
    faceCam(C, T, u, S.grandmaSeek, { d0: 8.0, d1: 7.2, side: 0.15, dy: 0.3, ly: 0.5, fov: 42 });
  }, { hud: (T) => ({ icon: '🙈', text: '1', pop: T - w('gm0', 0) }) });
  // 26. "Two.": everybody panics and runs
  add(w('gm0', 1) - 0.06, 'town', DAY, (T, t, u, S, C) => {
    town(S, CTREE[0], CTREE[1] - 8, 0, 1.4);
    S.put(S.grandmaSeek, GM_TREE[0], GM_TREE[1], Math.PI, { armR: [-2.5, 0, 0.15], armL: [-0.3, 0, 0.15] }, 'smile');
    scatter(S, T, T - w('gm0', 1) + 0.15, GM_TREE[0], GM_TREE[1]);
    cam(C, T, u, [CTREE[0] + 6, 16, CTREE[1] - 30], [CTREE[0] + 4, 18, CTREE[1] - 32], [CTREE[0], 2.5, CTREE[1] - 8], null, 48, 0.03);
  }, { hud: (T) => ({ icon: '🙈', text: '2', pop: T - w('gm0', 1) }) });
  // 27. "Three.": her eyes open; the glasses flash
  add(w('gm0', 2) - 0.06, 'town', DAY, (T, t, u, S, C) => {
    town(S, CTREE[0], CTREE[1] - 8, 0, 1.1);
    S.put(S.grandmaSeek, GM_TREE[0], GM_TREE[1], Math.PI, { armR: [-0.3, 0, -0.1], armL: [-0.3, 0, 0.15], head: [0.05, 0, 0] }, 'dare');
    const g = T - (w('gm0', 2) + 0.15), hd = headOf(S.grandmaSeek);
    if (g > 0) S.burst([hd[0] + 0.32, hd[1] + 0.05, hd[2] - 0.75], 0.9 + g * 1.6, 0.9 * (1 - clamp(g / 0.5)), g * 3);
    faceCam(C, T, u, S.grandmaSeek, { d0: 6.0, d1: 5.3, side: 0.0, dy: 0.1, shake: 0.004 });
  }, { hud: (T) => ({ icon: '🙈', text: '3', pop: T - w('gm0', 2) }) });

  // ===== STRAIGHT TO THE BENCH =====
  // 28. "She walked right past the drone.": it hovers over her head, glass pointed down; she doesn't look up
  const gmWalk = (S, T, x, z, ry = Math.PI / 2, fc = 'sweet') => S.put(S.grandmaSeek, x, z, ry, walkP(T, 7.5, 0.45, { armR: [Math.sin(T * 7.5) * 0.3, 0, -0.08] }), fc);
  add(ls('l13') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, -70, 2, 0, 1.2);
    const gx = -74 + (T - ls('l13')) * 3.0;
    gmWalk(S, T, gx, 2.5);
    S.droneAt(gx - 0.6 - Math.sin(T * 1.3) * 0.5, 8.9, 2.5 + Math.sin(T * 0.9) * 0.4, T, Math.PI / 2 + 0.3, 0.12);
    cam(C, T, u, [gx + 7.5, 3.6, 9.5], [gx + 6.2, 3.8, 8.6], [gx, 5.4, 2.5], null, 46, 0.012);
  }, { chip: 'PAST THE DRONE' });
  // 29. "Past Sergeant Sniffles.": he sniffs everything except her
  add(w('l13', 6) - 0.06, 'town', DAY, (T, t, u, S, C) => {
    town(S, -40, 2, 0, 1.2);
    const gx = -45 + (T - w('l13', 6)) * 3.0;
    gmWalk(S, T, gx, 1.8);
    S.putDog(S.sniff, -39.6, 5.0, -Math.PI / 2 + Math.sin(T * 3) * 0.3, { head: [0.65, Math.sin(T * 6) * 0.3, 0], ears: 0.1, wag: T * 6 });
    cam(C, T, u, [-35.5, 4.6, 16], [-35.8, 4.4, 15], [-41.4, 2.9, 3.0], null, 44, 0.01);
  }, { chip: 'PAST SNIFFLES' });
  // 30. "Past Mr. Ortiz.": nose deep in Mrs. Lee's mailbox, glass up; Grandma strolls right behind him
  add(w('l13', 9) - 0.06, 'town', DAY, (T, t, u, S, C) => {
    town(S, MAILBOX[0], MAILBOX[1] + 6, 0, 1.2);
    for (const m of S.ortizTree) m.visible = false;
    S.ortizMag.visible = true; S.bino.visible = true;
    S.mail.door.rotation.x = 0.7;
    S.put(S.ortiz, MAILBOX[0] + 0.2, MAILBOX[1] + 2.9, Math.PI, { lean: 0.42, armR: [-1.9, 0, 0.1], armL: [-0.6, 0, 0.2] }, 'stare');
    const gx = MAILBOX[0] - 5 + (T - w('l13', 9)) * 3.0;
    gmWalk(S, T, gx, MAILBOX[1] + 6.6);
    cam(C, T, u, [MAILBOX[0] + 8, 7.2, MAILBOX[1] + 21], [MAILBOX[0] + 7, 7.0, MAILBOX[1] + 19.5], [MAILBOX[0] + 0.5, 4.0, MAILBOX[1] + 4.5], null, 44, 0.01);
  }, { chip: 'PAST MR. ORTIZ' });
  // 31. "Straight to our bench.": down the park path, straight to the two newspapers
  const gmToBench = (T) => {
    const a = ls('l14') - 0.1, b = le('l14') + 0.35;
    const f = clamp((T - a) / (b - a));
    const p0 = [BENCH[0] + 16, PATH_Z], p1 = [GP_X + 4.2, PATH_Z], p2 = GM_STAND;
    if (f < 0.72) { const k = f / 0.72; return [lerp(p0[0], p1[0], k), lerp(p0[1], p1[1], k), -Math.PI / 2]; }
    const k = (f - 0.72) / 0.28; return [lerp(p1[0], p2[0], k), lerp(p1[1], p2[1], k), lerp(-Math.PI / 2 - 0.4, -Math.PI / 2, k) - 0.6 * Math.sin(Math.PI * k)];
  };
  add(ls('l14') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, BENCH[0] + 4, BENCH[1], 0, 1.3);
    gpBench(S, HIDE_Y, 'neutral'); meBench(S, HIDE_Y, 'neutral');
    const [gx, gz, ry] = gmToBench(T);
    gmWalk(S, T, gx, gz, ry);
    S.duckSwim(T);
    cam(C, T, u, [BENCH[0] - 5, 7.5, PATH_Z + 14], [BENCH[0] - 3.5, 7.0, PATH_Z + 12.5], [BENCH[0] + 6, 3.8, PATH_Z - 2], [BENCH[0] + 4, 3.8, PATH_Z - 3], 44, 0.012);
  }, { chip: 'OUR BENCH' });

  // ===== FOUND =====
  // 32. "Found you.": one finger hooks the top of his newspaper and pulls it down
  add(ls('gm1') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, BENCH[0] + 2, BENCH[1] - 4, 0, 1.0, true);
    const pull = easeOut(smooth(w('gm1', 0) - 0.05, w('gm1', 0) + 0.3, T));
    gpBench(S, lerp(HIDE_Y, DOWN_Y, pull), pull > 0.4 ? 'shock' : 'neutral', pull > 0.4 ? { head: [-0.12, -0.35, 0] } : {});
    meBench(S, HIDE_Y, 'neutral');
    S.put(S.grandmaSeek, GM_STAND[0], GM_STAND[1], -Math.PI / 2 - 0.25, { armR: lerpV([-1.95, 0, 0.35], [-1.25, 0, 0.3], pull), armL: [-0.2, 0, 0.12], lean: 0.08 }, talk(T, 'gm1', 'happy', 'sweet'));
    S.duckSwim(T);
    cam(C, T, u, [GP_X + 1.8, 5.3, SEAT_Z - 13.6], [GP_X + 1.8, 5.2, SEAT_Z - 12.4], [GP_X + 1.8, 4.9, SEAT_Z - 1.2], null, 42, 0.004);
  }, { chip: (T) => (T > w('gm1', 0) + 0.1 ? 'FOUND!' : null) });
  // 33. "Three seconds.": my newspaper sinks; my jaw drops
  add(ls('l15') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, BENCH[0], BENCH[1] - 4, 0, 1.0, true);
    const dn = smooth(ls('l15'), ls('l15') + 0.5, T);
    meBench(S, lerp(HIDE_Y, DOWN_Y - 0.3, dn), dn > 0.5 ? 'shock' : 'neutral', { head: [0, -0.5 * dn, 0] });
    gpBench(S, DOWN_Y, 'shock');
    faceCam(C, T, u, S.meHide, { d0: 6.6, d1: 5.9, side: 0.3, dy: 0.15, ly: -0.3 });
  }, { hud: (T) => ({ icon: '⏱️', text: '0:03', pop: T - ls('l15') }) });
  // 34. "Fifty years.": the fifty trophies on the porch
  add(w('l15', 2) - 0.06, 'town', DAY, (T, t, u, S, C) => {
    town(S, HOME[0], HOME[1] + 6, 0, 1.0);
    S.chair.rotation.x = 0;
    cam(C, T, u, [HOME[0] + 3, 4.4, -13.2], [HOME[0] + 1.5, 4.2, -14.2], [HOME[0] + 1.5, 3.6, -21], [HOME[0] + 0.5, 3.6, -21], 44, 0.008);
  }, { hud: (T) => ({ icon: '🏆', text: '50' }) });
  // 35. "Over.": the newspaper slides out of his hands and flops onto the grass
  add(w('l15', 4) - 0.06, 'town', DAY, (T, t, u, S, C) => {
    town(S, BENCH[0], BENCH[1] - 4, 0, 1.0, true);
    const f = easeIn(smooth(w('l15', 4), w('l15', 4) + 0.45, T));
    S.paper.position.set(0, lerp(DOWN_Y, -0.45, f), lerp(2.0, 1.6, f)); S.paper.rotation.set(-1.5 * f, 0, 0.4 * f);
    S.put(S.grandpa, GP_X, SEAT_Z, BENCH_RY, { sit: true, armL: lerpV(READ_ARMS.armL, [-0.4, 0, 0.15], f), armR: lerpV(READ_ARMS.armR, [-0.4, 0, -0.15], f), head: [-0.1, -0.3, 0] }, 'stare', SEAT_Y);
    S.put(S.grandmaSeek, GM_STAND[0], GM_STAND[1], -Math.PI / 2 - 0.25, { armR: [-0.3, 0, -0.1], armL: [-0.2, 0, 0.12] }, 'sweet');
    cam(C, T, u, [GP_X + 0.5, 5.8, SEAT_Z - 9.5], [GP_X + 0.5, 5.0, SEAT_Z - 8.8], [GP_X + 0.3, 4.9, SEAT_Z], [GP_X + 0.3, 3.2, SEAT_Z - 1.0], 42, 0.008);
  }, { chip: 'GAME OVER' });
  // 36. "The whole town gasped.": they have all come running, and they all see it
  add(ls('l16') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, BENCH[0], BENCH[1], 0, 1.6, true);
    noPapers(S); dropped(S);
    S.put(S.grandpa, GP_X, SEAT_Z, BENCH_RY, SIT({ head: [-0.1, -0.3, 0] }), 'shock', SEAT_Y);
    S.put(S.meHide, ME_X, SEAT_Z, BENCH_RY, SIT(), 'shock', SEAT_Y);
    S.put(S.grandmaSeek, GM_STAND[0], GM_STAND[1], -Math.PI / 2 - 0.25, {}, 'sweet');
    lineUp(S.found, BENCH[0] - 10, BENCH[0] + 12, PATH_Z + 0.8, PATH_Z + 3.2);
    S.found.update(T, { mode: 'gasp', face: 'gasp', look: [BENCH[0] + 1, SEAT_Z] });
    S.meggy.visible = false;
    S.put(S.mayor, BENCH[0] - 5, PATH_Z - 0.2, Math.PI, { armL: [-1.6, 0, 0.5], armR: [-1.6, 0, -0.5] }, 'gasp');
    S.put(S.baker, BENCH[0] + 7.5, PATH_Z + 0.2, Math.PI - 0.3, { armL: [-1.6, 0, 0.5], armR: [-1.6, 0, -0.5] }, 'gasp');
    for (const m of S.ortizTree) m.visible = false; S.bino.visible = true;
    S.put(S.ortiz, BENCH[0] + 1.4, PATH_Z + 0.4, Math.PI, { armL: [-2.6, 0, 0.4], armR: [-2.6, 0, -0.4] }, 'shock');
    S.putDog(S.sniff, BENCH[0] + 10.5, PATH_Z - 1.2, Math.PI + 0.4, { sit: true, ears: 1, head: [0, 0.3, 0] });
    S.droneAt(BENCH[0] - 1.5, 10.5, PATH_Z + 1, T, Math.PI);
    S.duckSwim(T);
    cam(C, T, u, [BENCH[0] + 1.5, 11.5, SEAT_Z - 22], [BENCH[0] + 1.2, 10.5, SEAT_Z - 19], [BENCH[0] + 1, 3.6, SEAT_Z + 3], null, 46, 0.012);
  }, { chip: 'THE WHOLE TOWN' });
  // 37. "Grandpa just stared at her.": close on him, looking up at her
  add(w('l16', 4) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    town(S, BENCH[0] + 2, BENCH[1] - 4, 0, 1.0, true);
    noPapers(S); dropped(S);
    S.put(S.grandpa, GP_X, SEAT_Z, BENCH_RY, SIT({ head: [-0.25, -0.55, 0] }), 'stare', SEAT_Y);
    S.put(S.grandmaSeek, GM_STAND[0], GM_STAND[1], -Math.PI / 2 - 0.25, {}, 'sweet');
    faceCam(C, T, u, S.grandpa, { d0: 6.8, d1: 6.0, side: -0.35, dy: 0.15, ly: -0.1, shake: 0.004 });
  });
  // 38. "How long have you known?": softly
  add(ls('g1') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, BENCH[0] + 2, BENCH[1] - 4, 0, 1.0, true);
    noPapers(S); dropped(S);
    S.put(S.grandpa, GP_X, SEAT_Z, BENCH_RY, SIT({ head: [-0.25, -0.55, 0] }), talk(T, 'g1', 'softTalk', 'shy'), SEAT_Y);
    S.put(S.grandmaSeek, GM_STAND[0], GM_STAND[1], -Math.PI / 2 - 0.25, {}, 'sweet');
    faceCam(C, T, u, S.grandpa, { d0: 6.8, d1: 6.2, side: -0.45, dy: 0.3, ly: -0.1, shake: 0.004 });
  });
  // 39. "Since the very first year, dear.": Grandma, warm as anything
  add(ls('gm2') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, BENCH[0] + 2, BENCH[1] - 4, 0, 1.0, true);
    noPapers(S); dropped(S);
    S.put(S.grandpa, GP_X, SEAT_Z, BENCH_RY, SIT({ head: [-0.25, -0.55, 0] }), 'stare', SEAT_Y);
    S.put(S.grandmaSeek, GM_STAND[0], GM_STAND[1], -Math.PI / 2 - 0.25, { head: [0.18, 0, 0.05] }, talk(T, 'gm2', 'happy', 'sweet'));
    const h = smooth(we('gm2', 5) - 0.1, le('gm2') + 0.3, T);
    const hh = headOf(S.grandmaSeek); S.heart([hh[0] - 0.9, hh[1] + 1.1 + h * 0.5, hh[2] - 0.9], 1.2 + h * 0.4, 0.8 * h);
    faceCam(C, T, u, S.grandmaSeek, { d0: 6.8, d1: 6.2, side: -0.45, dy: 0.1, ly: 0.15, shake: 0.004 });
  });

  // ===== SHE KNEW =====
  // 40. "Every single year, Grandma knew.": years ago, she strolls past the bench, glances at the newspaper, and winks
  add(ls('l17') - 0.1, 'town', flash({}), (T, t, u, S, C) => {
    town(S, BENCH[0], BENCH[1] - 4, 0, 1.1, true);
    S.paperY.visible = true;
    S.put(S.gpYoung, GP_X, SEAT_Z, BENCH_RY, { sit: true, ...HIDE_ARMS }, 'neutral', SEAT_Y);
    const gx = lerp(GP_X + 3.6, GP_X - 3.2, (T - ls('l17') + 0.1) / 2.3);
    const gl = smooth(w('l17', 1), w('l17', 2), T), wk = smooth(w('l17', 3), w('l17', 4), T);
    S.put(S.gmYoung, gx, SEAT_Z - 4.2, -Math.PI / 2, walkP(T, 7, 0.45, { head: [0, 0.7 * gl * (1 - wk) - 1.0 * wk, 0] }), wk > 0.5 ? 'wink' : 'smile');
    S.duckSwim(T);
    cam(C, T, u, [GP_X - 0.5, 5.4, SEAT_Z - 15], [GP_X - 0.3, 5.2, SEAT_Z - 13.5], [GP_X - 0.3, 4.4, SEAT_Z - 2.5], null, 44, 0.008);
  }, { chip: 'SHE KNEW', hud: (T) => ({ icon: '📅', text: `YEAR ${count(T, ls('l17'), w('l17', 4), 1, 50)}` }) });
  // 41. "And every single year, she let him win.": the stage, young Grandpa holds up his trophy; she claps hardest of all
  add(w('l17', 5) - 0.08, 'town', flash({}), (T, t, u, S, C) => {
    town(S, STAGE[0], STAGE[1] + 4, 1, 1.3);
    S.paperY.visible = false;
    S.put(S.gpYoung, STAGE[0] + 1.6, STAGE[1] - 3.0, -0.1, { armR: [-2.9 + Math.sin(T * 6) * 0.1, 0, -0.1], armL: [-2.6, 0, 0.3] }, 'laugh', 2.4);
    S.bigTrophy.visible = false;
    // clear the people between the camera and young Grandma, and right around her
    S.crowd.update(T, { mode: 'cheer', look: [STAGE[0], STAGE[1] - 3], keep: (p) => !(Math.abs(p.x - (STAGE[0] - 0.7)) < 4.2 && p.z > STAGE[1] + 4.5) });
    S.put(S.gmYoung, STAGE[0] - 0.9, STAGE[1] + 6.5, 0.1, { armL: [-1.25, 0, 0.75 + Math.sin(T * 14) * 0.2], armR: [-1.25, 0, -0.75 - Math.sin(T * 14) * 0.2], head: [0, 0.35, 0] }, T > w('l17', 10) ? 'wink' : 'sweet');
    S.burst2([STAGE[0] + 1.6, 9.0, STAGE[1] - 2.6], 5 + Math.sin(T * 7), 0.45);
    cam(C, T, u, [STAGE[0] - 1.0, 5.0, STAGE[1] + 15.6], [STAGE[0] - 0.9, 5.0, STAGE[1] + 14.6], [STAGE[0] - 0.2, 5.6, STAGE[1] + 1], null, 44, 0.01);
  }, { chip: 'SHE LET HIM WIN' });
  // 42. "You looked so happy on that bench.": back on the bench; Grandpa melts
  add(ls('gm3') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, BENCH[0] + 2, BENCH[1] - 4, 0, 1.0, true);
    noPapers(S); dropped(S);
    S.put(S.grandpa, GP_X, SEAT_Z, BENCH_RY, SIT({ head: [-0.25, -0.55, 0] }), T > w('gm3', 3) ? 'gladCry' : 'shy', SEAT_Y);
    S.put(S.meHide, ME_X, SEAT_Z, BENCH_RY, SIT({ head: [0, -0.4, 0] }), 'sweet', SEAT_Y);
    S.put(S.grandmaSeek, GM_STAND[0], GM_STAND[1], -Math.PI / 2 - 0.25, { head: [0.18, 0, 0.05] }, talk(T, 'gm3', 'happy', 'sweet'));
    S.duckSwim(T);
    cam(C, T, u, [GP_X + 2.0, 5.3, SEAT_Z - 13.5], [GP_X + 2.0, 5.2, SEAT_Z - 12.3], [GP_X + 2.0, 4.8, SEAT_Z - 1.2], null, 42, 0.005);
  });
  // 43. "Then she opened her knitting bag. Three sandwiches.": the bag on the bench; one, two, three
  add(ls('l18') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, BENCH[0], BENCH[1] - 4, 0, 1.0, true);
    noPapers(S); dropped(S);
    S.bag2.visible = false;
    S.bag.visible = true; S.bag.position.set(BENCH[0] + 0.1, 1.8, SEAT_Z - 0.1); S.bag.rotation.set(0, 0.2, 0);
    S.put(S.grandpa, GP_X, SEAT_Z, BENCH_RY, SIT({ head: [0.35, 0.5, 0], lean: 0.1 }), 'happy', SEAT_Y);
    S.put(S.meHide, ME_X, SEAT_Z, BENCH_RY, SIT({ head: [0.35, -0.5, 0], lean: 0.1 }), 'starry', SEAT_Y);
    S.sandwiches.forEach((s, k) => {
      const t0 = w('l18', 6) + k * 0.28, f = easeOut(smooth(t0, t0 + 0.3, T));
      s.visible = f > 0.01;
      s.position.set(BENCH[0] + 0.1 + (k - 1) * 1.35 * f, 3.25 + f * 1.6 + Math.sin(T * 3 + k) * 0.06, SEAT_Z - 0.3);
      s.rotation.set(0.9, 0.3 * (k - 1) + T * 0.6, 0); s.scale.setScalar(1.15);
      if (f > 0 && f < 1) S.burst([s.position.x, s.position.y, s.position.z - 0.3], 1.8, 0.7 * (1 - f));
    });
    cam(C, T, u, [BENCH[0] + 0.1, 5.4, SEAT_Z - 9.6], [BENCH[0] + 0.1, 5.2, SEAT_Z - 8.6], [BENCH[0] + 0.1, 4.3, SEAT_Z], null, 42, 0.005);
  }, { hud: (T) => (T > w('l18', 6) ? { icon: '🥪', text: String(Math.min(3, 1 + Math.floor((T - w('l18', 6)) / 0.28))), pop: (T - w('l18', 6)) % 0.28 } : null) });
  // 44. "Scoot over.": we slide apart and she sits down in the middle
  add(ls('gm4') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, BENCH[0], BENCH[1] - 6, 0, 1.1, true);
    noPapers(S); dropped(S);
    const sc = smooth(w('gm4', 1), le('gm4') + 0.35, T);
    S.put(S.grandpa, lerp(GP_X, GP_X + 0.35, sc), SEAT_Z, BENCH_RY, SIT(), 'happy', SEAT_Y + Math.sin(Math.PI * sc) * 0.12);
    S.put(S.meHide, lerp(ME_X, ME_X - 0.35, sc), SEAT_Z, BENCH_RY, SIT(), 'happy', SEAT_Y + Math.sin(Math.PI * sc) * 0.12);
    const sit = smooth(le('gm4') - 0.1, le('gm4') + 0.5, T);
    S.put(S.grandmaSeek, BENCH[0], lerp(SEAT_Z - 1.3, SEAT_Z, sit), BENCH_RY, sit < 0.99 ? { legL: [-1.57 * sit, 0, 0], legR: [-1.57 * sit, 0, 0], armL: [-0.3, 0, 0.1], armR: [-0.3, 0, -0.1] } : SIT(), talk(T, 'gm4', 'happy', 'sweet'), lerp(0, SEAT_Y, sit));
    S.duckSwim(T);
    if (sit > 0.5) S.bag2.visible = false;
    cam(C, T, u, [BENCH[0], 5.4, SEAT_Z - 18.5], [BENCH[0], 5.2, SEAT_Z - 17.5], [BENCH[0], 3.9, SEAT_Z], null, 42, 0.006);
  });

  // ===== THE WINNER =====
  // 45. "The winner, for the first time in fifty years...": the mayor, at sunset, megaphone up
  add(ls('m1') - 0.1, 'town', SUNSET, (T, t, u, S, C) => {
    town(S, STAGE[0], STAGE[1] + 4, 1, 1.3);
    S.meggy.visible = true;
    S.put(S.mayor, STAGE[0] - 4.0, STAGE[1] - 3.6, 0.3, { armR: [-1.55, 0.15, -0.05], armL: [-0.3, 0, 0.3] }, talk(T, 'm1', 'yell', 'happy'), 2.4);
    S.crowd.update(T, { mode: 'idle', face: 'nervous', look: [STAGE[0] - 4, STAGE[1] - 3] });
    faceCam(C, T, u, S.mayor, { d0: 7.8, d1: 6.8, side: -0.75, dy: 0.25, ly: -0.3, shake: 0.015 });
  }, { chip: 'THE WINNER IS...', hud: () => ({ icon: '🥁', text: '...' }) });
  // 46. "Grandma!": up goes her trophy; confetti; Grandpa claps loudest of all
  add(w('m1', 9) - 0.06, 'town', SUNSET, (T, t, u, S, C, fx) => {
    town(S, STAGE[0], STAGE[1] + 4, 1, 1.3);
    S.bag2.visible = false; S.gmTrophy.visible = true;
    S.paper.visible = false;
    S.put(S.grandmaSeek, STAGE[0] + 0.5, STAGE[1] - 3.0, 0, { armR: [-2.9 + Math.sin(T * 5) * 0.08, 0, -0.1], armL: [-0.2, 0, 0.2] }, 'laugh', 2.4 + Math.abs(Math.sin(T * 6)) * 0.12);
    S.put(S.grandpa, STAGE[0] + 4.0, STAGE[1] - 3.2, -0.35, { armL: [-1.25, 0, 0.75 + Math.sin(T * 14) * 0.2], armR: [-1.25, 0, -0.75 - Math.sin(T * 14) * 0.2] }, 'laugh', 2.4);
    S.meggy.visible = false;
    S.put(S.mayor, STAGE[0] - 1.6, STAGE[1] - 4.4, 0.4, { armL: [-2.8, 0, 0.4], armR: [-2.8, 0, -0.4] }, 'happy', 2.4);
    S.crowd.update(T, { mode: 'cheer', look: [STAGE[0], STAGE[1] - 3] });
    S.burst2([STAGE[0] + 0.5, 11.2, STAGE[1] - 2.4], 3.6 + Math.sin(T * 7) * 0.4, 0.55);
    flashIn(fx, T - w('m1', 9), 0.2, 0.45);
    cam(C, T, u, [STAGE[0] + 1.4, 7.0, STAGE[1] + 13], [STAGE[0] + 1.6, 6.8, STAGE[1] + 10.5], [STAGE[0] + 1.6, 6.6, STAGE[1] - 3.0], null, 46, 0.02);
  }, { chip: 'GRANDMA WINS!', hud: (T) => ({ icon: '🏆', text: '1', pop: T - w('m1', 9) }) });
  // 47. "Grandpa lost.": close on him; a beat
  add(ls('l19') - 0.08, 'town', SUNSET, (T, t, u, S, C) => {
    town(S, STAGE[0], STAGE[1] + 4, 1, 1.3);
    S.paper.visible = false;
    S.put(S.grandpa, STAGE[0] + 4.0, STAGE[1] - 3.2, -0.6, { armL: [-0.2, 0, 0.1], armR: [-0.2, 0, -0.1], head: [0, -0.3, 0] }, 'smile', 2.4);
    S.crowd.update(T, { mode: 'clap', look: [STAGE[0], STAGE[1] - 3] });
    faceCam(C, T, u, S.grandpa, { d0: 6.6, d1: 5.9, side: 0.3, dy: 0.15, shake: 0.005 });
  }, { chip: 'GRANDPA LOST' });
  // 48. "And he's never looked happier.": he scoops her into a hug, trophy and all
  add(w('l19', 2) - 0.06, 'town', SUNSET, (T, t, u, S, C) => {
    town(S, STAGE[0], STAGE[1] + 4, 1, 1.3);
    S.bag2.visible = false; S.gmTrophy.visible = true; S.paper.visible = false;
    const hug = smooth(w('l19', 2), w('l19', 2) + 0.4, T);
    S.put(S.grandmaSeek, STAGE[0] + 1.6, STAGE[1] - 3.0, 0.5, { armR: [-2.9, 0, -0.1], armL: [-0.5, 0, 0.4] }, 'laugh', 2.4);
    S.put(S.grandpa, STAGE[0] + 3.4, STAGE[1] - 3.2, -0.9, { armL: lerpV([-0.3, 0, 0.1], [-1.4, 0, -0.5], hug), armR: lerpV([-0.3, 0, -0.1], [-1.4, 0, 0.5], hug) }, 'gladCry', 2.4 + Math.abs(Math.sin(T * 6)) * 0.1 * hug);
    S.crowd.update(T, { mode: 'cheer', look: [STAGE[0], STAGE[1] - 3] });
    S.heart([STAGE[0] + 2.5, 9.4, STAGE[1] - 2.6], 1.6 + Math.sin(T * 6) * 0.15, 0.75 * hug);
    S.burst2([STAGE[0] + 1.4, 11.0, STAGE[1] - 3.0], 3.4, 0.35);
    cam(C, T, u, [STAGE[0] + 2.4, 7.4, STAGE[1] + 11.2], [STAGE[0] + 2.5, 7.2, STAGE[1] + 9.8], [STAGE[0] + 2.5, 6.8, STAGE[1] - 3.0], null, 42, 0.008);
  }, { chip: 'NEVER HAPPIER' });

  // ===== NOW =====
  // 49. "Now there are three of us on the bench.": two newspapers up, and Grandma knitting in the middle
  const KNIT_BENCH = (S, T) => { knitOn(S, S.grandma, true); S.put(S.grandma, BENCH[0], SEAT_Z, BENCH_RY, { sit: true, ...knitArms(T) }, 'sweet', SEAT_Y); };
  add(ls('l20') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, BENCH[0], BENCH[1] - 6, 0, 1.2, true);
    gpBench(S, HIDE_Y, 'neutral', {}, GP_X + 0.35); meBench(S, HIDE_Y, 'neutral', {}, ME_X - 0.35);
    KNIT_BENCH(S, T);
    S.duckSwim(T);
    cam(C, T, u, [BENCH[0], 4.9, SEAT_Z - 19], [BENCH[0], 5.2, SEAT_Z - 21], [BENCH[0], 4.1, SEAT_Z], null, 42, 0.006);
  }, { chip: 'THREE OF US', hud: () => ({ icon: '🪑', text: '3' }) });
  // 50. "Four, if you count Sergeant Sniffles.": the camera finds him at the end of the bench, behind his own little newspaper
  add(w('l20', 9) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    town(S, BENCH[0] + 3, BENCH[1] - 6, 0, 1.2, true);
    gpBench(S, HIDE_Y, 'neutral', {}, GP_X + 0.35); meBench(S, HIDE_Y, 'neutral', {}, ME_X - 0.35);
    KNIT_BENCH(S, T);
    S.dogPaper.visible = true;
    const peek = smooth(w('l20', 13), w('l20', 13) + 0.3, T);
    S.dogPaper.position.y = 0.25 - peek * 0.75;
    S.putDog(S.sniff, BENCH[0] + 5.2, SEAT_Z - 0.8, BENCH_RY - 0.25, { sit: true, ears: 0.4 + 0.5 * peek, tilt: 0.3 * peek, wag: T * 12 * peek });
    S.duckSwim(T);
    cam(C, T, u, [BENCH[0] + 1.2, 4.9, SEAT_Z - 19], [BENCH[0] + 6.2, 3.9, SEAT_Z - 10.4], [BENCH[0] + 1.5, 4.0, SEAT_Z], [BENCH[0] + 5.2, 2.7, SEAT_Z - 1.2], 42, 0.006);
  }, { chip: '+ SERGEANT SNIFFLES', hud: () => ({ icon: '🪑', text: '4' }) });
  // 51. tail: crane up and away; three newspapers' worth of hiding by the duck pond
  add(le('l20') + 0.9, 'town', DAY, (T, t, u, S, C) => {
    town(S, BENCH[0], BENCH[1] - 10, 0, 1.8);
    gpBench(S, HIDE_Y, 'neutral', {}, GP_X + 0.35); meBench(S, HIDE_Y, 'neutral', {}, ME_X - 0.35);
    KNIT_BENCH(S, T);
    S.dogPaper.visible = true;
    S.putDog(S.sniff, BENCH[0] + 5.2, SEAT_Z - 0.8, BENCH_RY - 0.25, { sit: true, wag: T * 8 });
    S.duckSwim(T);
    cam(C, T, u, [BENCH[0], 6, SEAT_Z - 14], [BENCH[0] - 4, 26, SEAT_Z - 36], [BENCH[0], 3.4, SEAT_Z], [BENCH[0], 1, SEAT_Z], 44, 0.008, easeOut);
  }, { chip: 'GRANDPA, GRANDMA & ME' });

  shots.sort((a, b) => a.start - b.start);
  shots[0].start = 0;
  return { shots };
}
