// Shot list for "Town Legends #9: The Paper Stars": a storyteller's longest-night legend on the snowy street from
// Town Legends #2. A paper star on every door at night, the notes inside them by day; Sam, the new kid, alone with his
// moving boxes; midnight from his window; the little toy car with a star on its roof; its tracks to the last house;
// Lucy in her window with a table covered in stars; her cutaways of the street (Mr. Gruber's roses, the humming baker,
// Sam's mom yelling about his lunch); the last star ("want to be friends?"); the next night: hundreds of stars on her
// house; Sam driving, Lucy writing; two kinds of handwriting. Filmic grade, film grain, chips, note inserts, end card.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1, rng } from '/src/lib.js';
import { makeTown, SAM_WIN, SAM_DOOR, GRUBER_DOOR, GRUBER_WIN, LUCY_DOOR, LUCY_WIN, LUCYH, BAKERY, BAKERY_DOOR, NINE, DOORS } from './sets.js';

export const makers = { town: () => makeTown() };
export const captionStyle = { size: 88, weight: 900, stroke: 0.16, shadow: 0.55, y: 0.73, color: '#ffffff', voiceColor: '#ffd780', voiceScale: 1.15 };
export const style = { roblox: true };

const EXTRA = [];
const N = {};   // note / overlay start times

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s, le = (id) => line(id).e, w = (id, i) => line(id).words[i].s;
  const shots = [];
  const add = (start, fx, run, x2 = null) => { EXTRA[shots.length] = x2; shots.push({ start, set: 'town', fx, run: (T, t, u, S, C, f) => { run(T, t, u, S, C, f); S.snowLayout(C); } }); };
  const cam = (C, T, u, a, b, la, lb, fov = 42, shake = 0.02, e = ease) => {
    const k = e(clamp(u)); const p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    C.position.set(p[0] + noise1(T * 0.9, 1) * shake, p[1] + noise1(T * 0.8, 2) * shake, p[2] + noise1(T * 0.7, 3) * shake);
    C.up.set(0, 1, 0); C.lookAt(l[0] + noise1(T * 0.6, 4) * shake * 0.6, l[1] + noise1(T * 0.5, 5) * shake * 0.6, l[2]);
    C.fov = fov; C.near = 0.1; C.far = 5000; C.updateProjectionMatrix();
  };
  const talk = (T, id, open, shut) => { const L = line(id); if (!L || T < L.s || T > L.e + 0.05) return shut; const on = L.words.some((x) => T >= x.s && T <= x.e + 0.03); return on && Math.sin(T * 26) > -0.35 ? open : shut; };
  const face = (from, to) => Math.atan2(to[0] - from[0], to[1] - from[1]);
  const pop = (T, t0, d = 0.32) => { const k = clamp((T - t0) / d); return k <= 0 ? 0 : k >= 1 ? 1 : 1 + 0.35 * Math.sin(k * Math.PI) * (1 - k) + (easeOut(k) - 1); };
  const DAY = { exposure: 0.98, bloom: [0.25, 0.5, 0.9], vignette: 0.42, sat: 0.98, sepia: 0.05 };
  const NIGHT = { exposure: 1.14, bloom: [0.6, 0.5, 0.78], vignette: 0.55, sat: 1.02, sepia: 0.0 };
  const ROOM = { exposure: 1.1, bloom: [0.5, 0.5, 0.8], vignette: 0.5, sat: 1.02, sepia: 0.04 };
  const MORN = { exposure: 1.0, bloom: [0.35, 0.5, 0.86], vignette: 0.38, sat: 1.06, sepia: 0.08 };
  const MEMO = { exposure: 1.02, bloom: [0.35, 0.5, 0.86], vignette: 0.6, sat: 1.0, sepia: 0.2 };   // Lucy's view of the street
  const town = (S, T, m, c, snow = true, size = [40, 24, 40]) => { S.reset(m); S.sunAt(c[0], c[2], 0.6); S.snowfall(c, T, size, snow); };
  const doors = (S, skip = [8]) => S.doorStars(DOORS.length, 1.3, skip);
  const HOLD = { armL: [-1.15, 0, -0.3], armR: [-1.15, 0, 0.3] };
  const holdStar = (S, c, s = 1.1, fwd = 0.35, up = 0.35) => {
    const a = S.hand(c, true), b = S.hand(c, false), m = S.giftStar;
    m.visible = true; m.position.copy(a).add(b).multiplyScalar(0.5); m.position.y += up; m.rotation.set(0, c.root.rotation.y, 0); m.translateZ(fwd); m.scale.setScalar(s);
  };
  const SIT = (x = {}) => ({ sit: true, armL: [-0.55, 0, 0.12], armR: [-0.55, 0, -0.12], ...x });
  const WALK = (T, sp = 5.2, x = {}) => ({ walk: T * sp, walkAmp: 0.32, ...x });
  const RUN = (T, x = {}) => ({ walk: T * 9, walkAmp: 0.55, lean: 0.16, ...x });

  // ----- places -----
  const SAMIN = [0.3, -9.4];                    // Sam at his window, inside (on the stool, y 1)
  const LUCY = [51.6, 13.0], LUCY_Y = 0.45;      // Lucy in her armchair, facing the window (-z)
  const SAMW = [52.4, 7.6];                     // Sam outside Lucy's window
  const lucySit = (S, pose = {}, fc = 'neutral', at = LUCY) => S.put(S.lucy, at[0], at[1], Math.PI, SIT(pose), fc, LUCY_Y);
  const samWin = (S, pose = {}, fc = 'neutral') => S.put(S.samPJ, SAMIN[0], SAMIN[1], 0, { armL: [-0.55, 0, 0.14], armR: [-0.55, 0, -0.14], ...pose }, fc, 1.0);
  const DSTAR = (k, s = 1.3) => { const [x, z, d] = DOORS[k]; return [x + 0.6, 0.62 * s, z + d * 0.55]; };

  // ===== THE LEGEND =====
  // 1. 0: close on a glowing paper star on number nine's doorstep, snow falling; crane up and back over the street
  add(0, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [12, 0, 4], true, [44, 24, 40]);
    doors(S);
    const p = DSTAR(6);
    cam(C, T, u, [p[0] + 1.3, 1.25, p[2] - 3.0], [p[0] + 6.5, 9.5, p[2] - 16], [p[0], 0.9, p[2]], [p[0] - 3, 2.5, p[2] + 1], 44, 0.01, (k) => ease(k) * 0.9 + k * 0.1);
  }, { chip: true });
  // 2. "...appears on every front door.": Mr. Gruber's door; a star pops in with a sparkle
  N.pop2 = w('n01', 12) + 0.15;
  add(w('n01', 12), NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [GRUBER_DOOR[0], 0, GRUBER_DOOR[1] + 4]);
    doors(S, [3, 8]);
    const p = DSTAR(3), k = pop(T, N.pop2);
    S.placeStar(3, p[0], p[1], p[2], 0, 1.625 * k, -0.18);
    S.burst([p[0], p[1] + 0.2, p[2] + 0.4], 4.2, k > 0 ? (1 - clamp((T - N.pop2) / 0.6)) * 0.9 : 0, T);
    cam(C, T, u, [p[0] + 2.4, 2.2, p[2] + 5.2], [p[0] + 1.6, 1.8, p[2] + 4.0], [p[0] - 0.3, 1.6, p[2]], null, 42, 0.008);
  });
  // 3. "Inside each one is a note, written just for whoever lives there.": morning; a neighbour at her door, reading hers
  add(ls('n02') - 0.1, MORN, (T, t, u, S, C) => {
    town(S, T, 'morning', [-22, 0, -4], false);
    doors(S, [1, 8]);
    S.put(S.woman, -22, -6.6, 0, HOLD, t < 1.2 ? 'neutral' : 'happy');
    holdStar(S, S.woman, 1.2, 0.45, 0.45);
    cam(C, T, u, [-21.5, 3.9, 1.0], [-21.7, 3.8, 0.0], [-22, 3.2, -6.6], null, 40, 0.008);
  });
  // 4. "Mr. Gruber's said: best roses on the street.": Mr. Gruber at his door, by his window box of roses, proud
  N.note4 = w('n03', 2) + 0.05;
  add(ls('n03') - 0.05, MORN, (T, t, u, S, C) => {
    town(S, T, 'morning', [27, 0, -4], false);
    doors(S, [3, 8]);
    S.put(S.gruber, GRUBER_DOOR[0] - 0.8, -6.4, -0.35, HOLD, t < 0.5 ? 'neutral' : 'proud');
    holdStar(S, S.gruber, 1.2, 0.45, 0.45);
    cam(C, T, u, [30.0, 4.0, 0.6], [29.8, 3.9, -0.4], [29.1, 3.3, -6.4], null, 40, 0.008);
  }, { note: { t0: () => N.note4, t1: () => w('n03', 8) - 0.12, lines: ['BEST ROSES', 'ON THE STREET!'], sign: '♥', hand: 'neat' } });
  // 5. "The baker's said: your cinnamon rolls make Mondays better.": the baker outside the bakery, starry-eyed
  N.note5 = w('n03', 10) + 0.05;
  add(w('n03', 8) - 0.05, MORN, (T, t, u, S, C) => {
    town(S, T, 'morning', [BAKERY_DOOR[0], 0, BAKERY_DOOR[1] + 4], false);
    S.put(S.baker, BAKERY_DOOR[0] - 1.6, BAKERY_DOOR[1] + 2.6, 0.2, HOLD, t < 0.4 ? 'smile' : 'starry');
    holdStar(S, S.baker, 1.2, 0.45, 0.45);
    cam(C, T, u, [BAKERY_DOOR[0] - 0.8, 4.4, BAKERY_DOOR[1] + 11.2], [BAKERY_DOOR[0] - 1.0, 4.2, BAKERY_DOOR[1] + 10.0], [BAKERY_DOOR[0] - 1.6, 3.4, BAKERY_DOOR[1] + 2.6], null, 42, 0.008);
  }, { note: { t0: () => N.note5, t1: () => le('n03') + 0.3, lines: ['YOUR CINNAMON ROLLS', 'MAKE MONDAYS', 'BETTER!'], sign: '♥', hand: 'neat' } });
  // 6. "And nobody has ever seen who leaves them.": night; Mrs. Hollis peeks out between her curtains; nobody there
  add(ls('n04') - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [7, 0, 5]);
    doors(S);
    S.nine.setCurtains(0.55);
    S.put(S.hollis, 5.5, 11.3, Math.PI + 0.15 * Math.sin(T * 1.3), { head: [0, 0.25 * Math.sin(T * 1.6), 0] }, 'stare');
    cam(C, T, u, [6.4, 3.8, 3.6], [6.0, 3.9, 5.0], [5.5, 3.9, 10.6], null, 38, 0.01);
  });
  // 6b. "Until this year.": a fast push in on a lit window across the street: a kid, wide awake, watching
  add(w('n04', 8) - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [1, 0, -3]);
    doors(S, [0, 1, 2, 3, 4, 5, 6, 7, 8]);
    samWin(S, { head: [0.05, -0.15 + 0.1 * Math.sin(T * 1.2), 0] }, 'determined');
    cam(C, T, u, [1.6, 4.0, 4.6], [0.5, 4.5, -4.9], [0.3, 4.5, -8.6], null, 40, 0.008, easeOut);
  });
  // ===== SAM =====
  // 7. "Sam, who was nine, had just moved to town.": a snowy day; Sam by his moving boxes waves at a man who walks past
  add(ls('n05') - 0.1, DAY, (T, t, u, S, C) => {
    town(S, T, 'day', [8, 0, -2], true, [36, 22, 36]);
    S.boxes.visible = true;
    const wv = t > 0.4 && t < 2.2;
    S.put(S.sam, 7.4, -3.4, 0.55, wv ? { armR: [-2.7, 0, 0.35 + Math.sin(T * 9) * 0.3] } : {}, wv ? 'happy' : t > 2.2 ? 'worried' : 'smile');
    const mx = lerp(20, 0, t / 3.2);
    S.put(S.man, mx, 2.6, -Math.PI / 2, WALK(T), 'neutral');
    cam(C, T, u, [13.2, 3.6, 7.6], [12.4, 3.5, 6.6], [7.8, 2.6, -2.8], null, 42, 0.01);
  }, { name: { text: 'SAM, 9 · NEW IN TOWN', t0: () => ls('n05') + 0.2, y: 0.14 } });
  // 8. "He didn't think anyone here even knew his name.": Sam sitting on a box, alone, the snow coming down
  add(w('n05', 9) - 0.1, DAY, (T, t, u, S, C) => {
    town(S, T, 'day', [12, 0, -4], true, [30, 20, 30]);
    S.boxes.visible = true;
    S.put(S.sam, 12.2, -6.4, 0, SIT({ head: [0.28, 0, 0], armL: [-0.45, 0, -0.1], armR: [-0.45, 0, 0.1] }), 'worried', 0.14);
    cam(C, T, u, [18.4, 3.4, 2.0], [17.6, 3.2, 1.0], [12.0, 2.0, -6.0], null, 40, 0.006);
  });
  // 9. "So on the longest night, he watched the street from his window.": outside his window at night, pushing in
  add(ls('n06') - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [1, 0, -3]);
    doors(S, [0, 1, 2, 3, 4, 5, 6, 7, 8]);
    samWin(S, { head: [0, 0.2 * Math.sin(T * 0.8), 0] }, T > w('n06', 9) ? 'determined' : 'neutral');
    cam(C, T, u, [2.4, 4.8, 3.2], [0.9, 4.6, -3.0], [0.3, 4.5, -8.4], null, 42, 0.008);
  }, { time: { text: '🌙 THE LONGEST NIGHT', t0: () => ls('n06') } });
  // 10. "At midnight, something came buzzing...": close on Sam at the glass; sleepy, then his head snaps round
  add(ls('n07') - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [0, 0, -5]);
    const look = smooth(w('n07', 2), w('n07', 2) + 0.25, T);
    samWin(S, { head: [0, lerp(0, 0.45, look), 0], armL: [-0.95, 0, 0.1], armR: [-0.95, 0, -0.1] }, look < 0.5 ? 'sleepy' : 'stare');
    cam(C, T, u, [0.6, 4.5, -5.4], [0.5, 4.5, -5.9], [0.3, 4.4, -9.4], null, 38, 0.006);
  }, { time: { text: '🕛 12:00 AM', t0: () => ls('n07') } });
  // 11. "...buzzing down the snow.": low on the snowy road; two little headlights and a blinking red light come closer
  add(w('n07', 4) - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [4, 0, -2], true, [36, 20, 30]);
    doors(S, [0, 1, 2, 3, 4, 5, 6, 7, 8]);
    const x = lerp(-16, 8.4, easeOut(clamp(t / 1.6), 1.6));
    S.carAt(x, -2.6, 0, T);
    cam(C, T, u, [12.6, 0.55, -0.8], [12.4, 0.5, -0.9], [x - 2, 0.8, -2.6], null, 40, 0.006);
  });
  // 12. "A little toy car, with a paper star taped to its roof.": tracking alongside; push in to the star
  add(ls('n08') - 0.05, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [10, 0, -2]);
    const x = 8.4 + t * 1.3;
    S.carAt(x, -2.6, 0, T);
    S.trackLine(-10, x - 0.8, -2.6);
    const k = smooth(w('n08', 6) - 0.3, w('n08', 8), T);
    cam(C, T, u, [x + 0.5, lerp(1.6, 1.9, k), -2.6 + lerp(4.6, 3.0, k)], null, [x - 0.1, lerp(1.1, 1.55, k), -2.6], null, lerp(40, 34, k), 0.006, (q) => q);
  });
  // 13a. "It zipped from door to door,": racing along the street; a star pops onto each door as it passes
  const tZ0 = ls('n09') - 0.05, tZ1 = w('n09', 6) - 0.1, ZX0 = -30, ZX1 = 9;
  const zx = (T) => lerp(ZX0, ZX1, clamp((T - tZ0) / (tZ1 - tZ0 + 0.1)));
  add(tZ0, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [zx(T), 0, 0], true, [40, 22, 34]);
    const x = zx(T);
    S.carAt(x, 1.0, 0, T);
    S.trackLine(-40, x - 0.8, 1.0);
    DOORS.forEach(([dx, dz, d], k) => { if (k === 6 || k === 8) return;
      const tp = tZ0 + (dx - ZX0) / (ZX1 - ZX0) * (tZ1 - tZ0 + 0.1), pk = dx < ZX0 ? 1 : pop(T, tp, 0.28);
      if (pk > 0) S.placeStar(k, dx + 0.6, 0.62 * 1.3, dz + d * 0.55, d > 0 ? 0 : Math.PI, 1.3 * 1.25 * pk, d * -0.18); });
    cam(C, T, u, [x - 6.5, 4.4, 9.0], null, [x + 3.5, 1.4, -4.5], null, 46, 0.04, (q) => q);
  });
  // 13b. "...leaving a star at each one.": up the path at number nine; a star hops off the back onto the step
  N.hop = w('n09', 8) - 0.1;
  add(tZ1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [10, 0, 5]);
    doors(S, [6, 7, 8]);
    const z = lerp(3.0, 8.0, easeOut(clamp(t / 0.5)));
    S.carAt(10.5, z, -Math.PI / 2, T);
    S.trackLine(-10, 10.5, -2.6);
    const p = DSTAR(6), k = clamp((T - N.hop) / 0.4);
    if (k > 0) { const a = [10.5, 1.3, z - 0.6]; S.placeStar(6, lerp(a[0], p[0], k), lerp(a[1], p[1], k) + Math.sin(k * Math.PI) * 1.2, lerp(a[2], p[2], k), 0, 1.625, -0.18 * k, (1 - k) * 4); }
    S.burst([p[0], p[1], p[2] + 0.2], 3.4, k >= 1 ? (1 - clamp((T - N.hop - 0.4) / 0.5)) * 0.8 : 0, T);
    cam(C, T, u, [5.0, 3.2, 2.4], [5.4, 3.0, 3.0], [10.6, 1.4, 8.8], null, 42, 0.008);
  });
  // 13c. "Then it spotted Sam,": the car whips round on the path; its headlights swing straight at us (at Sam's window)
  const tSpot = w('n09', 12) - 0.1, tGasp = w('n09', 15) - 0.05;
  add(tSpot, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [8, 0, 2]);
    doors(S, [7, 8]);
    S.trackLine(-10, 10.5, -2.6);
    const k = easeOut(clamp(t / 0.35)), ry = lerp(-Math.PI / 2, -Math.PI / 2 - 2.62, k);
    S.carAt(10.5, 7.0 - 1.2 * k, ry, T * 2.2);
    cam(C, T, u, [5.2, 1.5, -2.4], [5.6, 1.4, -1.6], [10.4, 0.9, 6.6], null, 40, 0.02);
  });
  // 13d. "...Sam,": Sam at his window, caught in the light
  add(tGasp, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [0, 0, -5]);
    samWin(S, { head: [-0.1, 0, 0], armL: [-0.95, 0, 0.3], armR: [-0.95, 0, -0.3] }, 'shock');
    S.burst([1.4, 4.2, -7.2], 5.5, 0.55 + 0.2 * Math.sin(T * 30), T);
    cam(C, T, u, [0.6, 4.5, -5.6], [0.55, 4.5, -6.0], [0.3, 4.45, -9.4], null, 38, 0.03);
  });
  // 14. "...and zoomed away!": high and wide; the car zooms east leaving its tracks
  add(w('n09', 16) - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [30, 0, 2], true, [60, 26, 40]);
    doors(S, [8]);
    const d = le('n09') - w('n09', 16) + 0.3, k = clamp(t / d), x = lerp(12, 51, easeIn(k, 1.5));
    S.carAt(x, 1.0, 0, T);
    S.trackLine(12, x - 0.8, 1.0);
    cam(C, T, u, [-2, 10, -3.4], [16, 8.6, -3.6], [x, 0.8, 1.0], null, 44, 0.008, (q) => q);
  });
  // 15. "Sam pulled on his boots...": out of his front door, hopping into a boot, then running
  add(ls('n10') - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [7, 0, -4]);
    doors(S);
    S.trackLine(-10, 51, 1.0); S.carAt(0, 0, 0, T); S.car.visible = false;
    const hop = t < 0.75, k = clamp((t - 0.75) / 0.9);
    if (hop) S.put(S.sam, SAM_DOOR[0], -6.9, 0.3, { legL: [-1.2, 0, 0], armL: [-1.4, 0, 0.1], armR: [-1.4, 0, -0.1], lean: 0.35, bob: Math.abs(Math.sin(T * 12)) * 0.35 }, 'determined');
    else { const p = [lerp(SAM_DOOR[0], 10.5, k), lerp(-6.9, -1.0, k)]; S.put(S.sam, p[0], p[1], face([SAM_DOOR[0], -6.9], [10.5, -1.0]), RUN(T), 'determined'); }
    cam(C, T, u, [11.6, 3.0, 0.6], [12.1, 2.9, 1.3], [6.8, 2.2, -5.6], null, 42, 0.012);
  });
  // 16. "...and chased it,": racing alongside Sam down the tracks, snow flying
  const tCh = w('n10', 5) - 0.1, tLast = w('n10', 12) - 0.1;
  add(tCh, NIGHT, (T, t, u, S, C) => {
    const x = 22 + t * 7.0;
    town(S, T, 'night', [x, 0, 2], true, [40, 20, 30]);
    doors(S);
    S.trackLine(12, 51, 1.0);
    S.put(S.sam, x, 1.6, Math.PI / 2, RUN(T, { walk: T * 11, walkAmp: 0.65, lean: 0.24 }), 'determined');
    cam(C, T, u, [x + 3.4, 2.7, -5.0], null, [x - 0.5, 2.2, 1.6], null, 48, 0.05, (q) => q);
  });
  // 16b. "...all the way to the last house on the street.": the tracks run up to the last house; the car parked under a warm window
  add(tLast, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [52, 0, 5]);
    doors(S);
    S.trackLine(12, 51, 1.0);
    S.carAt(55.4, 8.6, Math.PI * 0.75, T, false);
    const x = Math.min(50.8, 44 + t * 5.2);
    S.put(S.sam, x, 3.4 + (x - 44) * 0.25, Math.PI / 2 - 0.4, x < 50.8 ? RUN(T) : { head: [0.1, 0, 0] }, 'stare');
    cam(C, T, u, [40.5, 5.6, -5.0], [41.5, 5.2, -4.2], [53.0, 3.0, 9.0], null, 44, 0.01);
  });
  // ===== LUCY =====
  // 17. "In the window sat Lucy.": over Sam's shoulder; the car parked under the warm window; Lucy in her armchair
  add(ls('n11') - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [54, 0, 6]);
    doors(S);
    S.trackLine(12, 51, 1.0);
    S.carAt(55.4, 8.6, Math.PI * 0.75, T, false);
    S.put(S.sam, 54.6, 6.4, -0.2, {}, 'stare');
    lucySit(S, { head: [0.1, 0, 0] }, 'tired');
    cam(C, T, u, [56.4, 6.4, 0.8], [56.0, 6.2, 1.8], [52.4, 4.0, 10.6], null, 40, 0.008);
  }, { name: { text: 'LUCY, 9', t0: () => w('n11', 4), y: 0.14 } });
  // 18. "She'd been too sick to go to school all winter.": close through the glass; blanket, tissues, crossed-off days
  add(w('n11', 5) - 0.1, ROOM, (T, t, u, S, C) => {
    town(S, T, 'night', [53, 0, 8], true, [20, 16, 16]);
    lucySit(S, { head: [0.12, 0.1, 0], armL: [-0.7, 0, -0.05], armR: [-0.7, 0, 0.05] }, 'tiredSmile');
    cam(C, T, u, [52.0, 4.4, 7.3], [51.8, 4.3, 8.3], [51.6, 4.0, 13.0], null, 36, 0.005);
  });
  // 19. "And her table was covered in paper stars.": down onto the table, pushing in
  add(w('n11', 15) - 0.1, ROOM, (T, t, u, S, C) => {
    town(S, T, 'night', [54, 0, 8], true, [20, 16, 16]);
    lucySit(S, {}, 'tiredSmile');
    cam(C, T, u, [54.3, 5.0, 8.4], [54.5, 4.4, 9.3], [54.7, 2.5, 11.8], null, 40, 0.004);
  });
  // 20. "You made all of them?": the window open; from inside, over Lucy's shoulder; Sam at the sill, amazed
  add(ls('s1') - 0.1, ROOM, (T, t, u, S, C) => {
    town(S, T, 'night', [53, 0, 8], true, [20, 16, 16]);
    S.lucyH.glass.visible = false;
    lucySit(S, {}, 'shy');
    S.put(S.sam, SAMW[0], SAMW[1], 0, { armL: [-0.8, 0, -0.1], armR: [-0.8, 0, 0.1] }, talk(T, 's1', 'gasp', 'starry'));
    cam(C, T, u, [50.4, 5.3, 15.2], [50.6, 5.1, 14.6], [52.4, 3.6, 7.6], null, 40, 0.006);
  });
  // 21. "I can't go outside. So I watch.": Lucy, shy
  add(ls('l1') - 0.1, ROOM, (T, t, u, S, C) => {
    town(S, T, 'night', [53, 0, 8], true, [20, 16, 16]);
    S.lucyH.glass.visible = false;
    lucySit(S, { head: [0.1, 0, -0.08] }, talk(T, 'l1', 'softTalk', 'shy'));
    cam(C, T, u, [51.9, 4.3, 8.4], [51.8, 4.25, 8.9], [51.6, 3.9, 13.0], null, 36, 0.005);
  });
  // 22. "Mr. Gruber talks to his roses.": what she sees from her window: Mr. Gruber bent over his window box, chatting
  add(ls('l2') - 0.1, MEMO, (T, t, u, S, C) => {
    town(S, T, 'day', [24, 0, -4], false);
    S.put(S.gruber, GRUBER_WIN[0] + 0.6, -5.4, Math.PI + 0.55, { lean: 0.25, armR: [-0.9, 0, 0.2 + Math.sin(T * 5) * 0.15], armL: [-0.4, 0, 0.1] }, Math.sin(T * 13) > 0 ? 'softTalk' : 'smile');
    cam(C, T, u, [13.6, 3.8, -4.2], [14.2, 3.7, -4.4], [24.4, 2.9, -6.2], null, 40, 0.006);
  });
  // 23. "The baker hums when she sweeps.": the baker sweeping the snow outside the bakery, eyes closed, swaying
  add(w('l2', 6) - 0.1, MEMO, (T, t, u, S, C) => {
    town(S, T, 'day', [BAKERY_DOOR[0], 0, BAKERY_DOOR[1] + 4], false);
    const bx = BAKERY_DOOR[0] - 2, bz = BAKERY_DOOR[1] + 3, sw = Math.sin(T * 4);
    S.put(S.baker, bx, bz, 0.15 * sw, { armR: [-0.85, 0, 0.3], armL: [-0.65, 0, -0.25], tilt: 0.08 * sw, bob: Math.abs(sw) * 0.08 }, 'sweet');
    S.broom.visible = true; S.broom.position.set(bx + sw * 0.6, 0, bz + 1.5); S.broom.rotation.set(-0.38, 0, sw * 0.2);
    cam(C, T, u, [bx + 2.6, 3.8, bz + 7.4], [bx + 2.2, 3.7, bz + 6.8], [bx, 3.0, bz], null, 42, 0.006);
  }, { music: { t0: () => w('l2', 6) } });
  // 24. "And you forget your lunch every single morning.": Sam bolting out of his door; Mom behind him with his lunchbox
  add(w('l2', 12) - 0.1, MEMO, (T, t, u, S, C) => {
    town(S, T, 'morning', [6, 0, -4], false);
    const k = clamp(t / 1.8), sp = [lerp(SAM_DOOR[0], 16, k), lerp(-6.6, -0.5, k)];
    S.put(S.sam, sp[0], sp[1], face([SAM_DOOR[0], -6.6], [16, -0.5]), RUN(T), 'hugeGrin');
    const up = t > 1.0;
    S.put(S.mom, SAM_DOOR[0] - 0.4, -6.8, 0.4, up ? { armR: [-2.6, 0, 0.1] } : { armR: [-0.9, 0, 0.1] }, up ? 'annoyed' : 'neutral');
    S.lunch.visible = true; const h = S.hand(S.mom, true); S.lunch.position.copy(h); S.lunch.position.y -= 0.2; S.lunch.rotation.set(0, 0.4, 0);
    cam(C, T, u, [11.5, 3.6, 4.2], [12.0, 3.5, 4.6], [7.0, 2.8, -5.0], null, 42, 0.01);
  });
  // 25. "How do you know that?!": Sam at the open window, from inside
  add(ls('s2') - 0.1, ROOM, (T, t, u, S, C) => {
    town(S, T, 'night', [53, 0, 8], true, [20, 16, 16]);
    S.lucyH.glass.visible = false;
    S.put(S.sam, SAMW[0], SAMW[1], 0, { armL: [-1.3, 0, 0.3], armR: [-1.3, 0, -0.3] }, talk(T, 's2', 'yell', 'shock'));
    cam(C, T, u, [52.1, 4.3, 11.3], [52.2, 4.2, 11.0], [52.4, 3.6, 7.6], null, 38, 0.006);
  });
  // 26. "Your mom yells it down the whole street!": Mom on the step, lunchbox high, yelling; Mr. Gruber turns round
  add(ls('l3') - 0.1, MEMO, (T, t, u, S, C) => {
    town(S, T, 'morning', [10, 0, -4], false);
    const yl = Math.sin(T * 24) > -0.3;
    S.put(S.mom, SAM_DOOR[0] - 0.2, -6.6, 0.7, { armR: [-2.7, 0, 0.1], armL: [-2.2, 0, -0.5], lean: -0.1 }, yl ? 'yell' : 'stareYell');
    S.lunch.visible = true; const h = S.hand(S.mom, true); S.lunch.position.copy(h); S.lunch.position.y += 0.2;
    S.put(S.gruber, GRUBER_WIN[0] + 0.4, -5.3, lerp(Math.PI, Math.PI + 1.1, smooth(0.6, 1.1, t)), { lean: 0.1 }, t < 0.8 ? 'smile' : 'shock');
    cam(C, T, u, [18.5, 4.4, 4.6], [18.0, 4.2, 4.0], [7.0, 3.6, -5.2], null, 44, 0.012);
  }, { yell: { t0: () => w('l3', 0) } });
  // 27. "Then Lucy handed him one last star.": the window open; she leans out with it; he takes it
  N.give = w('n12', 2) + 0.2;
  add(ls('n12') - 0.1, ROOM, (T, t, u, S, C) => {
    town(S, T, 'night', [53, 0, 8], true, [20, 16, 16]);
    S.lucyH.glass.visible = false;
    const k = smooth(N.give, N.give + 0.7, T);
    lucySit(S, { lean: lerp(0.1, 0.4, k), armL: [lerp(-0.8, -1.45, k), 0, -0.3], armR: [lerp(-0.8, -1.45, k), 0, 0.3] }, k < 0.5 ? 'shy' : 'smile', [51.9, 12.4]);
    const sk = smooth(N.give + 0.45, N.give + 1.0, T);
    S.put(S.sam, 52.3, 8.3, 0, { armL: [lerp(-0.3, -1.4, sk), 0, -0.3], armR: [lerp(-0.3, -1.4, sk), 0, 0.3] }, k > 0.7 ? 'starry' : 'stare');
    const a = (() => { const x = S.hand(S.lucy, true), y = S.hand(S.lucy, false); return x.add(y).multiplyScalar(0.5); })();
    const b = (() => { const x = S.hand(S.sam, true), y = S.hand(S.sam, false); return x.add(y).multiplyScalar(0.5); })();
    const m = S.giftStar; m.visible = true; m.position.copy(a).lerp(b, smooth(N.give + 0.6, N.give + 1.1, T)); m.position.y += 0.3; m.rotation.set(0, Math.PI, 0); m.scale.setScalar(1.1);
    cam(C, T, u, [48.8, 5.2, 14.4], [49.1, 5.0, 14.0], [52.2, 3.7, 9.4], null, 42, 0.006);
  });
  // 28. "It said: want to be friends?": Sam holding it up to read; the note
  N.note28 = w('n12', 8);
  add(w('n12', 7) - 0.1, ROOM, (T, t, u, S, C) => {
    town(S, T, 'night', [54, 0, 6], true, [20, 16, 16]);
    S.lucyH.glass.visible = false;
    S.put(S.sam, 52.4, 7.4, Math.PI - 0.5, { armL: [-1.5, 0, -0.32], armR: [-1.5, 0, 0.32] }, t > 1.6 ? 'hugeGrin' : 'stare');
    holdStar(S, S.sam, 1.1, 0.5, 0.55); S.giftStar.rotation.y += Math.PI;
    lucySit(S, {}, 'smile');
    cam(C, T, u, [55.0, 3.7, 3.9], [54.6, 3.6, 4.5], [52.4, 3.5, 7.6], null, 40, 0.006);
  }, { note: { t0: () => N.note28, t1: () => le('n12') + 0.35, lines: ['WANT TO BE', 'FRIENDS?'], boxes: true, sign: '♥ LUCY', hand: 'neat' } });
  // ===== THE NEXT DAY =====
  // 29. "The next morning, Sam told the whole street.": Sam, arms everywhere, telling a crowd of neighbours
  add(ls('n13') - 0.1, MORN, (T, t, u, S, C) => {
    town(S, T, 'morning', [0, 0, 1], false);
    doors(S);
    const sp = [3.2, 1.0];
    S.put(S.sam, sp[0], sp[1], -Math.PI / 2 - 0.2, { armR: [-2.4, 0, 0.3 + Math.sin(T * 7) * 0.4], armL: [-2.0, 0, -0.3 - Math.sin(T * 7 + 1) * 0.4], bob: Math.abs(Math.sin(T * 7)) * 0.15 }, talk(T, 'n13', 'yell', 'hugeGrin'));
    for (const [c, x, z, fc] of [[S.gruber, -2, 3.6, 'shock'], [S.baker, -3.4, 0.4, 'gasp'], [S.woman, -1.2, -2.2, 'happy'], [S.man, -4.6, -1.6, 'shock'], [S.girl, -5.0, 2.4, 'starry']])
      S.put(c, x, z, face([x, z], sp), {}, fc);
    cam(C, T, u, [-7.6, 7.4, 3.8], [-7.0, 7.0, 3.2], [3.0, 2.8, 0.8], null, 40, 0.01);
  }, { time: { text: '☀️ THE NEXT MORNING', t0: () => ls('n13') } });
  // 30. "And that night, a paper star appeared on Lucy's door.": her door, at night; one star pops in
  N.pop30 = w('n14', 6);
  add(ls('n14') - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [59, 0, 6]);
    doors(S);
    const p = DSTAR(8), k = pop(T, N.pop30);
    S.placeStar(8, p[0], p[1], p[2], Math.PI, 1.625 * k, 0.18);
    S.burst([p[0], p[1] + 0.2, p[2] - 0.4], 4.2, k > 0 ? (1 - clamp((T - N.pop30) / 0.6)) * 0.9 : 0, T);
    cam(C, T, u, [56.8, 2.6, 3.6], [57.2, 2.4, 4.4], [60.4, 1.6, 9.4], null, 40, 0.008);
  });
  // 31. "Then another. And another.": more pop in, on the wall and in the snow
  N.p31 = [w('n14', 11), w('n14', 13)];
  add(w('n14', 10) - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [56, 0, 5]);
    doors(S, []);
    const spots = [[56.9, 5.8, 9.62, Math.PI, 1.35, 0, 0.3], [53.8, 8.1, 9.62, Math.PI, 1.35, 0, -0.2]];
    spots.forEach(([x, y, z, ry, s, rx, rz], i) => { const k = pop(T, N.p31[i]); S.placeStar(20 + i, x, y, z, ry, s * k, rx, rz); S.burst([x, y, z - 0.4], 3.6, k > 0 && T - N.p31[i] < 0.6 ? 0.8 * (1 - (T - N.p31[i]) / 0.6) : 0, T); });
    lucySit(S, {}, 'shock');
    cam(C, T, u, [54.6, 4.2, -0.8], [54.5, 4.3, 0.2], [54.6, 4.6, 10], null, 50, 0.008);
  });
  // 32. "Hundreds of them.": a wave of stars covers her whole house; the street standing in the snow; Lucy, hands to face
  N.wave = w('n14', 14) - 0.05;
  add(w('n14', 14) - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [56, 0, 4], true, [44, 24, 36]);
    doors(S, []);
    const n = Math.floor(S.lucySpots.length * easeOut(clamp((T - N.wave) / 0.9)));
    S.lucyStars(n);
    S.burst([56, 5, 8], 16, 0.5 * (1 - clamp((T - N.wave) / 1.0)), T);
    S.nine.setCurtains(1);
    lucySit(S, { armL: [-2.3, 0, -0.55], armR: [-2.3, 0, 0.55], head: [-0.1, 0, 0] }, 'gladCry');
    const crowd = [[S.sam, 53.2, 5.2], [S.mom, 50.0, 4.0], [S.gruber, 58.4, 4.4], [S.baker, 61.4, 3.4], [S.hollis, 47.4, 2.8], [S.man, 64.2, 2.6], [S.woman, 44.8, 4.2], [S.girl, 55.8, 3.0], [S.tom, 60.2, 6.0]];
    for (const [c, x, z] of crowd) S.put(c, x, z, Math.sin(x) * 0.15, c === S.sam ? { armR: [-2.7, 0, 0.35 + Math.sin(T * 8) * 0.3] } : {}, 'happy');
    cam(C, T, u, [56.4, 3.2, -1.6], [60.5, 11.5, -10.5], [56, 4.2, 9.5], [56, 4.6, 9.5], 46, 0.008);
  });
  // ===== NOW =====
  // 33. "Now Sam drives the car, and Lucy writes the notes.": Sam in the snow with the remote, the car looping; Lucy at the window
  add(ls('n15') - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [53, 0, 5]);
    doors(S, []);
    S.lucyStars(S.lucySpots.length);
    S.lucyH.glass.visible = false;
    const a = T * 1.9, cp = [52.4 + 1.5 * Math.cos(a), 6.4 + 1.0 * Math.sin(a)];
    S.carAt(cp[0], cp[1], -Math.atan2(1.0 * Math.cos(a), -1.5 * Math.sin(a)), T);
    S.put(S.sam, 50.0, 4.6, Math.PI / 2 - 0.3 + 0.15 * Math.sin(T * 1.9), { armL: [-1.2, 0, -0.3], armR: [-1.2, 0, 0.3] }, 'hugeGrin');
    S.holdRemote(S.sam, 0.3);
    const wr = t < 1.4;
    lucySit(S, { lean: wr ? 0.3 : 0.05, head: [wr ? 0.35 : 0, 0, 0], armR: [wr ? -1.0 : -0.6, 0, 0.35] }, wr ? 'smile' : 'laugh', [51.9, 12.5]);
    cam(C, T, u, [52.0, 3.6, -2.6], [52.2, 3.5, -1.6], [52.2, 2.8, 7.6], null, 50, 0.01);
  });
  // 34. "Which is why the stars come in two kinds of handwriting.": two stars on a step, and their two notes
  N.two = w('n15', 11);
  add(w('n15', 10) - 0.1, DAY, (T, t, u, S, C) => {
    town(S, T, 'day', [GRUBER_DOOR[0], 0, -4], false);
    const p = DSTAR(3);
    S.placeStar(3, p[0] - 0.7, p[1], p[2], 0, 1.6, -0.18, 0.08); S.placeStar(4, p[0] + 0.9, p[1], p[2] + 0.1, 0, 1.6, -0.18, -0.1);
    cam(C, T, u, [p[0] + 0.3, 2.0, p[2] + 4.4], [p[0] + 0.2, 1.7, p[2] + 3.4], [p[0] + 0.1, 0.9, p[2]], null, 40, 0.006);
  }, { two: { t0: () => N.two } });
  // 35. end card: high over the street at night; every door with a star, Lucy's house covered; Sam and Lucy waving
  N.END = le('n15') + 0.3;
  add(N.END, NIGHT, (T, t, u, S, C, fx) => {
    town(S, T, 'night', [40, 0, 4], true, [60, 26, 40]);
    doors(S, []);
    S.lucyStars(S.lucySpots.length);
    S.lucyH.glass.visible = false;
    lucySit(S, { armR: [-2.7, 0, 0.35 + Math.sin(T * 8) * 0.3] }, 'hugeGrin');
    S.put(S.sam, 54.0, 6.2, Math.PI, { armR: [-2.7, 0, 0.35 + Math.sin(T * 8 + 1) * 0.3] }, 'hugeGrin');
    S.carAt(55.6, 5.6, Math.PI / 2, T);
    fx.fade = 0.5 * smooth(0, 0.4, t);
    cam(C, T, u, [64, 14, -5], [66, 16, -7], [42, 2.5, 5], null, 46, 0.008);
  }, { card: true });
  return { shots };
}

// ================= 2D: grain, chips, notes, end card =================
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
  if (r() < 0.2) { ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(r() * W, 0, 1.5, H); }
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
// handwriting: 'neat' = Lucy's careful slanted hand; 'kid' = Sam's wobbly capitals
function hand(ctx, text, x, y, px, kind, seed) {
  if (kind === 'neat') { ctx.font = `italic 700 ${px}px "DejaVu Serif", 'Noto Color Emoji'`; ctx.fillText(text, x, y); return; }
  const r = rng(seed); ctx.font = FONT(700, px, '"DejaVu Sans"');
  const ws = [...text].map((ch) => ctx.measureText(ch).width * 1.06), tot = ws.reduce((a, b) => a + b, 0);
  let cx = x - tot / 2;
  [...text].forEach((ch, i) => { ctx.save(); ctx.translate(cx + ws[i] / 2, y + (r() - 0.5) * px * 0.2); ctx.rotate((r() - 0.5) * 0.3); ctx.fillText(ch, 0, 0); ctx.restore(); cx += ws[i]; });
}
// a little paper star sticker
function starShape(ctx, x, y, r, col) {
  ctx.save(); ctx.translate(x, y); ctx.beginPath();
  for (let k = 0; k < 10; k++) { const rr = k % 2 ? r * 0.42 : r, a = -Math.PI / 2 + k * Math.PI / 5; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(120,90,20,0.6)'; ctx.stroke(); ctx.restore();
}
function paper(ctx, x, y, pw, ph, lines, kind, px, sign, seed, boxes) {
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 40; ctx.fillStyle = '#fdf8e8'; ctx.fillRect(x, y, pw, ph); ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(0,0,0,0.08)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y + ph / 2); ctx.lineTo(x + pw, y + ph / 2); ctx.stroke();   // the fold
  ctx.strokeStyle = 'rgba(80,120,190,0.3)'; ctx.lineWidth = 3;
  for (const t of lines) {   // shrink the writing until every line fits the paper
    ctx.font = kind === 'neat' ? `italic 700 ${px}px "DejaVu Serif"` : FONT(700, px, '"DejaVu Sans"');
    const tw = ctx.measureText(t).width * (kind === 'neat' ? 1 : 1.06);
    if (tw > pw * 0.84) px = Math.floor(px * pw * 0.84 / tw);
  }
  const gap = px * 1.3, top = y + 0.2 * ph;
  lines.forEach((_, i) => { const ly = top + i * gap + px * 0.45; ctx.beginPath(); ctx.moveTo(x + 30, ly); ctx.lineTo(x + pw - 30, ly); ctx.stroke(); });
  starShape(ctx, x + pw / 2, y + 8, 44, '#ffe070');
  ctx.fillStyle = kind === 'neat' ? '#3a2a7a' : '#1a3aa8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((t, i) => hand(ctx, t, x + pw / 2, top + i * gap, px, kind, seed + i * 7));
  let yy = top + lines.length * gap;
  if (boxes) {
    ctx.lineWidth = 6; ctx.strokeStyle = ctx.fillStyle;
    [['YES', -0.24], ['NO', 0.14]].forEach(([t, dx]) => { const bx = x + pw * (0.5 + dx) - 40; ctx.strokeRect(bx - 26, yy - 26, 52, 52); ctx.textAlign = 'left'; hand(ctx, t, bx + 44, yy + 2, px * 0.8, kind, 5); ctx.textAlign = 'center'; });
    yy += gap;
  }
  if (sign) { ctx.fillStyle = '#d9303d'; hand(ctx, sign, x + pw * 0.68, Math.min(yy, y + ph - px * 0.7), px * 0.75, kind, 3); }
}
function noteCard(ctx, W, H, a, o) {
  if (a <= 0) return;
  ctx.save();
  ctx.fillStyle = `rgba(10,14,24,${0.55 * clamp(a / 0.25)})`; ctx.fillRect(0, 0, W, H);
  const s = lerp(0.85, 1.0, easeOut(clamp(a / 0.4)));
  ctx.globalAlpha = clamp(a / 0.15);
  ctx.translate(W / 2, H * 0.42); ctx.rotate(-0.04); ctx.scale(s, s);
  const px = o.lines.some((t) => t.length > 14) ? 70 : 92;
  const pw = W * 0.82, ph = H * 0.12 + (o.lines.length + (o.boxes ? 1 : 0) + 1) * px * 1.3;
  paper(ctx, -pw / 2, -ph / 2, pw, ph, o.lines, o.hand, px, o.sign, 11, o.boxes);
  ctx.restore();
}
function twoNotes(ctx, W, H, a) {
  if (a <= 0) return;
  ctx.save();
  ctx.fillStyle = `rgba(10,14,24,${0.5 * clamp(a / 0.25)})`; ctx.fillRect(0, 0, W, H);
  const pw = W * 0.44, ph = H * 0.3;
  const L = [[-1, ['Thank you for', 'shoveling', "everyone's path."], 'neat', '♥ L', 52, 'LUCY'], [1, ['UR DOG', 'IS SO', 'FLUFY!!'], 'kid', '- SAM', 62, 'SAM']];
  L.forEach(([sd, lines, kind, sign, px, who], i) => {
    const k = easeOut(clamp((a - i * 0.25) / 0.35)); if (k <= 0) return;
    ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2 + sd * W * 0.235, H * 0.4 + (1 - k) * 60); ctx.rotate(sd * 0.05);
    paper(ctx, -pw / 2, -ph / 2, pw, ph, lines, kind, px, sign, 21 + i * 13, false);
    ctx.textAlign = 'center'; outlined(ctx, who === 'LUCY' ? "LUCY'S" : "SAM'S", 0, ph / 2 + 60, 54, who === 'LUCY' ? '#ffb6d0' : '#8fd0ff', pw);
    ctx.restore();
  });
  ctx.restore();
}
function yell(ctx, W, H, a) {
  if (a <= 0) return;
  const k = easeOut(clamp(a / 0.25)), wob = Math.sin(a * 30) * 0.02;
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.globalAlpha = clamp(a / 0.1);
  ctx.translate(W * 0.5, H * 0.2); ctx.rotate(-0.06 + wob); ctx.scale(lerp(0.6, 1, k), lerp(0.6, 1, k));
  outlined(ctx, 'SAAAM!!', 0, 0, 150, '#ffd34d', W * 0.86);
  outlined(ctx, 'YOUR LUNCH!! 🥪', 0, 140, 80, '#ffffff', W * 0.86);
  ctx.restore();
}
function music(ctx, W, H, a) {
  if (a <= 0) return;
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let i = 0; i < 4; i++) {
    const p = ((a * 0.55 + i * 0.25) % 1), x = W * (0.56 + 0.1 * Math.sin(i * 2.1 + a * 2)), y = H * (0.42 - p * 0.24);
    ctx.globalAlpha = Math.sin(p * Math.PI) * 0.95; outlined(ctx, i % 2 ? '🎵' : '🎶', x, y, 70, '#ffffff', 200);
  }
  ctx.restore();
}

export function overlay(ctx, T, W, H, i) {
  const x = EXTRA[i];
  if (x && x.chip) chip(ctx, W, H, '📜 TOWN LEGENDS #9', clamp(T / 0.3) * (1 - clamp((T - 3.2) / 0.4)));
  if (x && x.time) { const t0 = x.time.t0(); chip(ctx, W, H, x.time.text, clamp((T - t0) / 0.3) * (1 - clamp((T - t0 - 2.4) / 0.4)), 0.14, '#ffffff'); }
  if (x && x.name) { const t0 = x.name.t0(); chip(ctx, W, H, x.name.text, clamp((T - t0) / 0.3) * (1 - clamp((T - t0 - 2.2) / 0.4)), x.name.y, '#ffd780'); }
  if (x && x.note) { const t0 = x.note.t0(), t1 = x.note.t1(); if (T >= t0 && T < t1 + 0.25) { ctx.save(); ctx.globalAlpha = 1 - clamp((T - t1) / 0.25); noteCard(ctx, W, H, T - t0, x.note); ctx.restore(); } }
  if (x && x.two) twoNotes(ctx, W, H, T - x.two.t0());
  if (x && x.yell) yell(ctx, W, H, T - x.yell.t0());
  if (x && x.music) music(ctx, W, H, T - x.music.t0());
  if (x && x.card) {
    const a = clamp((T - N.END) / 0.4);
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    outlined(ctx, '📜 TOWN LEGENDS #9', W / 2, H * 0.33, 70, '#ffd780', W * 0.86);
    outlined(ctx, 'THE PAPER', W / 2, H * 0.415, 116, '#ffffff', W * 0.9, '"DejaVu Serif"');
    outlined(ctx, 'STARS ⭐', W / 2, H * 0.48, 116, '#ffffff', W * 0.9, '"DejaVu Serif"');
    outlined(ctx, 'FOLLOW FOR THE NEXT LEGEND 👆', W / 2, H * 0.56, 52, '#ffffff', W * 0.86);
    ctx.restore();
  }
  grain(ctx, W, H, T);
}
