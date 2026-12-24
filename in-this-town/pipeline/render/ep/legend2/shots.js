// Shot list for "Town Legends #2: The Snowman Who Walked": a storyteller's Christmas legend. A white snowy day in the
// square (the snowman turning up somewhere new each morning), Christmas Eve at midnight from Tom's window (warm room,
// fairy lights, falling snow, the crunch of boots), and a golden Christmas morning across the road at number nine.
// Filmic grade, film grain, name chips, the note insert, an end card.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1, rng } from '/src/lib.js';
import { makeTown, TOMH, TOM_WIN, NINE, NINE_DOOR, SQUARE, TREE, BAKERY, FIRE, BUSSTOP } from './sets.js';

export const makers = { town: () => makeTown() };
export const captionStyle = { size: 88, weight: 900, stroke: 0.16, shadow: 0.55, y: 0.73, color: '#ffffff', voiceColor: '#ffd780', voiceScale: 1.15 };
export const style = { roblox: true };

const EXTRA = [];
let END = 0, NOTE0 = 0;

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s, le = (id) => line(id).e, w = (id, i) => line(id).words[i].s;
  const D = TL.duration;
  const shots = [];
  const add = (start, fx, run, x2 = null) => { EXTRA[shots.length] = x2; shots.push({ start, set: 'town', fx, run: (T, t, u, S, C, f) => { run(T, t, u, S, C, f); S.snowLayout(C); } }); };
  const cam = (C, T, u, a, b, la, lb, fov = 42, shake = 0.02, e = ease) => {
    const k = e(clamp(u)); const p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    C.position.set(p[0] + noise1(T * 0.9, 1) * shake, p[1] + noise1(T * 0.8, 2) * shake, p[2] + noise1(T * 0.7, 3) * shake);
    C.up.set(0, 1, 0); C.lookAt(l[0] + noise1(T * 0.6, 4) * shake * 0.6, l[1] + noise1(T * 0.5, 5) * shake * 0.6, l[2]);
    C.fov = fov; C.near = 0.1; C.far = 5000; C.updateProjectionMatrix();
  };
  const face = (from, to) => Math.atan2(to[0] - from[0], to[1] - from[1]);
  const DAY = { exposure: 0.98, bloom: [0.25, 0.5, 0.9], vignette: 0.42, sat: 0.95, sepia: 0.06 };
  const NIGHT = { exposure: 1.12, bloom: [0.55, 0.5, 0.8], vignette: 0.55, sat: 1.0, sepia: 0.0 };
  const ROOM = { exposure: 1.08, bloom: [0.45, 0.5, 0.82], vignette: 0.5, sat: 1.0, sepia: 0.04 };
  const MORN = { exposure: 1.0, bloom: [0.35, 0.5, 0.86], vignette: 0.38, sat: 1.05, sepia: 0.08 };
  const town = (S, T, m, c, snow = true, size = [40, 24, 40]) => { S.reset(m); S.sunAt(c[0], c[2], 0.6); S.snowfall(c, T, size, snow); };

  // ----- places -----
  const SM_SQ = [TREE[0] + 6.5, TREE[1] + 6.5];           // the snowman's spot in the square
  const SM_BAK = [BAKERY[0] + 4.2, BAKERY[1] + 3.0];       // outside the bakery door
  const SM_FIRE = [FIRE[0] + 3.4, FIRE[1] + 3.4];          // by the fire station
  const TOMIN = [0.3, -9.4];                              // Tom at his window, inside
  const SM_TOM = [-0.6, -3.4];                            // the snowman left outside Tom's window
  const HOL = [3.4, -1.2];                                // where Mrs. Hollis stops
  const NINEW = [NINE[0] - 2.5, NINE[1] - 6];             // number nine's window (x, z of the glass) = [5.5, 10]
  const HOLIN = [NINEW[0], NINEW[1] + 1.3];               // Mrs. Hollis inside at her window
  const SM_NINE = [7.4, 4.4];                             // Tom's lumpy snowman, facing her window
  // Mrs. Hollis's walk down the street with the sledge
  const tW0 = w('n08', 4) - 0.35, tW1 = le('n09') + 0.2;
  const hx = (T) => lerp(-24, HOL[0], easeOut(clamp((T - tW0) / (tW1 - tW0)), 1.4));
  const walking = (T) => T < tW1 - 0.1;
  const sledgeAt = (S, T, x, z, load = true) => {
    S.sledge.visible = true; S.sledge.position.set(x, 0, z); S.sledge.rotation.set(0, 0, 0);
    if (load) S.placeSnowman(S.snowman, x - 0.3, 0.95, z, Math.PI / 2 - 0.25);
  };
  const hollisPull = (S, T, face_ = 'determined', z = HOL[1]) => {
    const x = hx(T), mv = walking(T);
    S.put(S.hollis, x, z, Math.PI / 2, mv ? { walk: T * 5.2, walkAmp: 0.32, lean: 0.22, armR: [0.55, 0, -0.1], armL: [-0.3 + Math.sin(T * 5.2) * 0.3, 0, 0.12] } : { lean: 0.08, armR: [0.4, 0, -0.1] }, face_);
    sledgeAt(S, T, x - 4.4, z);
    const h = S.hand(S.hollis, true); S.ropeTo(h, new THREE.Vector3(x - 4.4 + 2.75, 0.95, z));
    return x;
  };
  const tomWin = (S, pose = {}, fc = 'neutral', ry = 0) => S.put(S.tom, TOMIN[0], TOMIN[1], ry, { armL: [-0.55, 0, 0.14], armR: [-0.55, 0, -0.14], ...pose }, fc, 1.0);

  // ===== THE LEGEND: a white day in the square =====
  // 1. "Every winter in this town, the snowman in the square went for a walk.": crane down over the square
  add(0, DAY, (T, t, u, S, C) => {
    town(S, T, 'day', [-88, 0, 0]);
    S.placeSnowman(S.snowman, SM_SQ[0], 0, SM_SQ[1], 0.35);
    S.put(S.woman, lerp(-104, -96, t / 4), 3.2, Math.PI / 2, { walk: T * 6, walkAmp: 0.45 }, 'smile');
    S.put(S.girl, lerp(-76, -82, t / 4), 4.6, -Math.PI / 2, { walk: T * 7, walkAmp: 0.5 }, 'happy');
    cam(C, T, u, [-70, 17, 30], [-79, 7.2, 17.5], [-92, 8, -8], [-84.5, 4.0, 0.2], 44, 0.02);
  }, { chip: true });
  // 2. "...went for a walk": the snowman, close and low; something about him looks ready to go
  add(w('n01', 10) - 0.1, DAY, (T, t, u, S, C) => {
    town(S, T, 'day', [SM_SQ[0], 0, SM_SQ[1]], true, [24, 16, 24]);
    S.placeSnowman(S.snowman, SM_SQ[0], 0, SM_SQ[1], 0.35);
    cam(C, T, u, [SM_SQ[0] + 3.6, 3.2, SM_SQ[1] + 7.8], [SM_SQ[0] + 3.0, 3.6, SM_SQ[1] + 6.8], [SM_SQ[0], 4.6, SM_SQ[1]], null, 40, 0.012);
  });
  // 3. "Every morning, he was standing somewhere new.": his spot is empty; the girl and a man stare at it
  add(ls('n02') - 0.1, DAY, (T, t, u, S, C) => {
    town(S, T, 'day', [SM_SQ[0], 0, SM_SQ[1]]);
    S.spot.visible = true; S.spot.position.set(SM_SQ[0], 0.04, SM_SQ[1]);
    S.put(S.girl, SM_SQ[0] + 2.6, SM_SQ[1] + 2.4, -2.2, { head: [0.3, 0, 0.2], armR: [-0.4, 0, 0.5] }, 'shock');
    S.put(S.man, SM_SQ[0] - 2.8, SM_SQ[1] + 2.0, 2.3, { head: [0.35, 0, -0.15], armL: [-2.6, 0, 0.3] }, 'gasp');
    cam(C, T, u, [SM_SQ[0] + 1.2, 11.0, SM_SQ[1] + 17], [SM_SQ[0] + 0.8, 10.2, SM_SQ[1] + 15.5], [SM_SQ[0], 1.2, SM_SQ[1] + 0.6], null, 42, 0.012);
  });
  // 4. "Outside the bakery.": there he is, at the bakery door; the baker steps out and jumps
  add(ls('n03') - 0.05, DAY, (T, t, u, S, C) => {
    town(S, T, 'day', [SM_BAK[0], 0, SM_BAK[1]]);
    S.placeSnowman(S.snowman, SM_BAK[0], 0, SM_BAK[1], 0.25);
    S.put(S.woman, BAKERY[0] + 5.8, BAKERY[1] + 1.4, 0.9, { armL: [-2.2, 0, 0.4], armR: [-2.2, 0, -0.4] }, 'shock', Math.max(0, Math.sin(clamp(t / 0.35) * Math.PI)) * 0.5);
    cam(C, T, u, [SM_BAK[0] + 5.5, 5.0, SM_BAK[1] + 11], [SM_BAK[0] + 4.8, 4.8, SM_BAK[1] + 10], [SM_BAK[0] + 0.8, 4.2, SM_BAK[1] - 1], null, 42, 0.012);
  });
  // 5. "By the fire station.": by the big red garage door; a fireman with a mug stops dead
  add(w('n03', 3) - 0.05, DAY, (T, t, u, S, C) => {
    town(S, T, 'day', [SM_FIRE[0], 0, SM_FIRE[1]]);
    S.placeSnowman(S.snowman, SM_FIRE[0], 0, SM_FIRE[1], -0.3);
    S.put(S.man, SM_FIRE[0] + 4.4, SM_FIRE[1] + 2.0, -1.1, { armR: [-1.4, 0, -0.1], head: [0.1, 0, 0] }, 'shock');
    cam(C, T, u, [SM_FIRE[0] + 1.5, 5.0, SM_FIRE[1] + 12.5], [SM_FIRE[0] + 1.8, 4.8, SM_FIRE[1] + 11.4], [SM_FIRE[0] + 2.0, 4.4, SM_FIRE[1] - 0.5], null, 42, 0.012);
  });
  // 6. "Once, on top of the bus stop.": low, looking up: the snowman on the bus-stop roof, the man waiting below
  add(w('n03', 7) - 0.05, DAY, (T, t, u, S, C) => {
    town(S, T, 'day', [BUSSTOP[0], 0, BUSSTOP[1]]);
    S.placeSnowman(S.snowman, BUSSTOP[0] - 0.5, 6.5, BUSSTOP[1] - 0.2, Math.PI + 0.2);
    S.put(S.man, BUSSTOP[0] + 1.6, BUSSTOP[1] - 2.6, Math.PI + 0.3, { head: [-0.55, 0, 0], armL: [-0.6, 0, 0.5], armR: [-0.6, 0, -0.5] }, 'shock');
    cam(C, T, u, [BUSSTOP[0] + 5.5, 2.6, BUSSTOP[1] - 19], [BUSSTOP[0] + 5.0, 2.4, BUSSTOP[1] - 17.6], [BUSSTOP[0] - 0.3, 7.6, BUSSTOP[1]], null, 46, 0.012);
  });
  // 7. "People said it was magic.": a little crowd looks up at the bus stop, starry-eyed; a sparkle
  add(ls('n04') - 0.1, DAY, (T, t, u, S, C) => {
    town(S, T, 'day', [BUSSTOP[0], 0, BUSSTOP[1]]);
    S.placeSnowman(S.snowman, BUSSTOP[0] - 0.5, 6.5, BUSSTOP[1] - 0.2, Math.PI + 0.2);
    S.put(S.man, BUSSTOP[0] + 2.6, BUSSTOP[1] - 4.4, Math.PI + 0.35, { head: [-0.5, 0, 0] }, 'starry');
    S.put(S.woman, BUSSTOP[0] - 2.4, BUSSTOP[1] - 5.0, Math.PI - 0.3, { head: [-0.5, 0, 0], armL: [-2.4, 0, 0.3], armR: [-2.4, 0, -0.3] }, 'starry');
    S.put(S.girl, BUSSTOP[0] + 0.2, BUSSTOP[1] - 6.2, Math.PI, { head: [-0.6, 0, 0], bob: Math.abs(Math.sin(T * 9)) * 0.3 }, 'starry');
    const k = clamp((T - w('n04', 4)) / 0.5);
    S.burst([BUSSTOP[0] - 0.5, 12.2, BUSSTOP[1] - 0.6], 4 + k * 4, k > 0 ? Math.sin(k * Math.PI) * 0.9 : 0, T);
    cam(C, T, u, [BUSSTOP[0] + 15, 5.0, BUSSTOP[1] - 14], [BUSSTOP[0] + 13.6, 4.8, BUSSTOP[1] - 13], [BUSSTOP[0] - 0.2, 8.0, BUSSTOP[1] - 2], null, 46, 0.012);
  });
  // 8. "Tom, who was eight, decided to find out.": Tom, in his red beanie, squints up at it, then at us
  add(ls('n05') - 0.1, DAY, (T, t, u, S, C) => {
    town(S, T, 'day', [BUSSTOP[0], 0, BUSSTOP[1] - 4], true, [24, 16, 24]);
    S.placeSnowman(S.snowman, BUSSTOP[0] - 0.5, 6.5, BUSSTOP[1] - 0.2, Math.PI + 0.2);
    const turn = smooth(w('n05', 4) - 0.2, w('n05', 4) + 0.25, T);
    S.put(S.tom, BUSSTOP[0] + 0.6, BUSSTOP[1] - 5.2, lerp(0, Math.PI + 0.15, turn), { head: [lerp(-0.45, 0.05, turn), 0, 0], armR: T > w('n05', 6) ? [-1.9, 0, 0.35] : [-0.2, 0, -0.1] }, turn > 0.5 ? 'determined' : 'stare');
    cam(C, T, u, [BUSSTOP[0] + 1.6, 4.0, BUSSTOP[1] - 12.2], [BUSSTOP[0] + 1.3, 3.8, BUSSTOP[1] - 11.0], [BUSSTOP[0] + 0.6, 3.6, BUSSTOP[1] - 5.2], null, 38, 0.012);
  }, { name: { t0: ls('n05'), text: 'TOM · AGE 8', y: 0.18 } });

  // ===== CHRISTMAS EVE, MIDNIGHT =====
  // 9. "On Christmas Eve,": the street at night, fairy lights, snow, the moon; Tom's window glowing
  add(ls('n06') - 0.1, NIGHT, (T, t, u, S, C, fx) => {
    town(S, T, 'night', [0, 0, -2]);
    tomWin(S, {}, 'stare');
    fx.fade = 1 - smooth(0, 0.35, t);
    cam(C, T, u, [-16, 10, 6], [-11, 7.6, 4], [0, 6.5, -8], [0.5, 5.2, -8], 44, 0.015);
  }, { time: { t0: ls('n06'), text: '🎄 CHRISTMAS EVE · 11:59 PM' } });
  // 10. "...he crept to his window at midnight,": inside his room, tiptoeing from the bed to the window
  add(w('n06', 3) - 0.1, ROOM, (T, t, u, S, C) => {
    town(S, T, 'night', [0, 0, -6], true, [24, 16, 24]);
    const k = smooth(w('n06', 3), w('n06', 9) + 0.2, T);
    const p = [lerp(-4.2, TOMIN[0], k), lerp(-13.5, TOMIN[1] - 1.1, k)];
    S.put(S.tom, p[0], p[1], k < 0.98 ? face([-4.2, -13.5], [TOMIN[0], TOMIN[1] - 1.1]) : 0, k < 0.98 ? { walk: T * 5, walkAmp: 0.25, lean: 0.25, armL: [-0.9, 0, 0.35], armR: [-0.9, 0, -0.35], bob: 0.12 } : { armL: [-1.45, 0, 0.42], armR: [-1.45, 0, -0.42] }, 'smirk');
    cam(C, T, u, [7.2, 6.6, -17.8], [6.6, 6.2, -17.0], [-1.4, 3.4, -11.4], [0, 3.6, -10.4], 44, 0.01);
  });
  // 11. "...and watched the street.": from outside: his face at the glass, chin on his hands, lights above
  add(w('n06', 10) - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [0, 0, -5], true, [20, 14, 16]);
    tomWin(S, { head: [0.12, 0, 0] }, 'determined');
    cam(C, T, u, [1.0, 5.2, -2.2], [0.7, 5.0, -3.4], [0.2, 4.6, -8.6], null, 40, 0.01);
  });
  // 12. "At first, nothing.": over his shoulder, out of the window: the empty street, the lamp, the snow
  add(ls('n07') - 0.1, ROOM, (T, t, u, S, C) => {
    town(S, T, 'night', [0, 0, 0], true, [30, 20, 30]);
    tomWin(S, {}, 'stare');
    cam(C, T, u, [0.6, 7.0, -12.6], [0.5, 6.9, -12.1], [0.0, 3.2, 2], null, 46, 0.01);
  });
  // 13. "Just snow.": a big yawn; his eyes droop; his head nods
  add(w('n07', 3) - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [0, 0, -5], true, [20, 14, 16]);
    const nod = smooth(w('n07', 4) + 0.3, le('n07') + 0.3, T);
    tomWin(S, { head: [0.1 + nod * 0.35, 0, nod * 0.15] }, T < w('n07', 4) + 0.3 ? 'yawn' : 'sleepy');
    cam(C, T, u, [0.8, 5.0, -3.6], [0.6, 4.9, -4.4], [0.2, 4.6, -8.6], null, 38, 0.008);
  });
  // 14. "Then he heard it.": eyes snap open
  add(ls('n08') - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [0, 0, -5], true, [20, 14, 16]);
    const up = smooth(w('n08', 2) - 0.1, w('n08', 2) + 0.1, T);
    tomWin(S, { head: [0.45 * (1 - up), 0, 0.15 * (1 - up)] }, up > 0.5 ? 'shock' : 'sleepy');
    cam(C, T, u, [0.6, 4.9, -5.0], [0.5, 4.8, -5.6], [0.2, 4.6, -8.6], null, 38, up > 0.5 ? 0.03 : 0.008);
  });
  // 15. "Crunch. Crunch. Crunch.": low on the street: boots in the snow, the runners of a sledge, coming closer
  add(w('n08', 4) - 0.05, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [hx(T), 0, HOL[1]], true, [16, 10, 16]);
    const x = hollisPull(S, T, 'determined');
    cam(C, T, u, [x + 1.4, 0.9, HOL[1] + 6.2], [x + 1.2, 0.9, HOL[1] + 6.0], [x - 1.6, 1.1, HOL[1]], null, 40, 0.01);
  });
  // 16. "Old Mrs. Hollis from number nine...": her, puffing along, in a shawl
  add(ls('n09') - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [hx(T), 0, HOL[1]], true, [20, 14, 20]);
    const x = hollisPull(S, T, 'determined');
    cam(C, T, u, [x + 6.6, 5.2, HOL[1] + 6.4], [x + 6.2, 5.0, HOL[1] + 5.8], [x + 0.4, 3.6, HOL[1]], null, 42, 0.012);
  }, { name: { t0: ls('n09') + 0.2, text: 'MRS. HOLLIS · No. 9', y: 0.18 } });
  // 17. "...was pulling the snowman down the street on a sledge.": pull back: the snowman, riding behind her
  add(w('n09', 6) - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [hx(T) - 3, 0, HOL[1]], true, [30, 20, 30]);
    const x = hollisPull(S, T, 'determined');
    cam(C, T, u, [x + 5.0, 5.2, HOL[1] + 7.0], [x + 2.5, 8.0, HOL[1] + 8.6], [x - 2.4, 3.8, HOL[1]], [x - 2.6, 4.0, HOL[1]], 46, 0.012);
  });
  // 18. "Mrs. Hollis?": Tom at the glass, whispering
  add(ls('t1') - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [0, 0, -5], true, [20, 14, 16]);
    tomWin(S, { armR: [-2.4, 0, -0.15], head: [-0.05, 0, 0] }, T < w('t1', 1) ? 'gasp' : 'softTalk');
    cam(C, T, u, [1.6, 5.0, -2.0], [1.3, 4.9, -3.0], [0.2, 4.7, -8.6], null, 40, 0.01);
  });
  // 19. "She jumped. Then she smiled, and put a finger to her lips.": from Tom's window
  add(ls('n10') - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [HOL[0], 0, HOL[1]], true, [20, 14, 20]);
    sledgeAt(S, T, HOL[0] - 4.4, HOL[1]);
    const j = T - w('n10', 1), jump = j > 0 && j < 0.45 ? Math.sin(j / 0.45 * Math.PI) * 1.0 : 0;
    const turn = smooth(w('n10', 2) - 0.1, w('n10', 2) + 0.35, T);
    const shh = smooth(w('n10', 6) - 0.1, w('n10', 6) + 0.25, T);
    S.put(S.hollis, HOL[0], HOL[1], lerp(Math.PI / 2, face(HOL, TOMIN), turn),
      { armL: jump > 0 ? [-2.6, 0, 0.5] : [-0.2, 0, 0.1], armR: shh > 0 ? [lerp(-0.2, -1.65, shh), 0, lerp(-0.1, -0.68, shh)] : (jump > 0 ? [-2.6, 0, -0.5] : [0.3, 0, -0.1]) },
      T < w('n10', 2) ? 'shock' : (shh > 0.5 ? 'sweet' : 'smile'), jump);
    cam(C, T, u, [-0.8, 5.0, -7.4], [-0.5, 4.9, -6.9], [HOL[0] - 0.6, 3.4, HOL[1]], [HOL[0] - 0.3, 3.7, HOL[1]], 42, 0.01);
  });
  // 20. "Every winter, I take him to someone who might be lonely.": Mrs. Hollis, close, whispering to the window
  add(ls('h1') - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [HOL[0], 0, HOL[1]], true, [16, 12, 16]);
    sledgeAt(S, T, HOL[0] - 4.4, HOL[1]);
    S.put(S.hollis, HOL[0], HOL[1], face(HOL, TOMIN), { armL: [-0.5, 0, 0.15], armR: [-0.5, 0, -0.15], head: [0.08, 0, 0] }, 'softTalk');
    cam(C, T, u, [1.0, 5.1, -6.8], [1.3, 5.0, -6.2], [HOL[0] - 0.2, 4.1, HOL[1]], null, 40, 0.01);
  });
  // 21. "So they have somebody to wave to in the morning.": the snowman on the sledge... and its stick arm lifts and waves
  add(w('h1', 11) - 0.1, ROOM, (T, t, u, S, C) => {
    town(S, T, 'night', [HOL[0] - 4.4, 0, HOL[1]], true, [14, 12, 14]);
    sledgeAt(S, T, HOL[0] - 4.4, HOL[1]);
    S.snowman.rotation.y = face([HOL[0] - 4.7, HOL[1]], TOMIN);
    const wv = smooth(w('h1', 16) - 0.2, w('h1', 16) + 0.3, T);
    S.snowman.userData.armR.rotation.z = wv * (0.9 + Math.sin((T - w('h1', 16)) * 9) * 0.35);
    S.put(S.hollis, HOL[0], HOL[1], face(HOL, TOMIN), { armL: [-0.3, 0, 0.1] }, 'sweet');
    cam(C, T, u, [-0.8, 5.0, -10.8], [-0.9, 5.1, -10.2], [HOL[0] - 4.7, 4.8, HOL[1]], null, 46, 0.006);
  });
  // 22. "Then she left him, right outside Tom's window.": wide from across the road
  add(ls('n11') - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [0, 0, -2], true, [30, 20, 30]);
    S.placeSnowman(S.snowman, SM_TOM[0], 0, SM_TOM[1], Math.PI);
    const k = smooth(w('n11', 2), le('n11') + 0.5, T);
    const hp = [lerp(HOL[0] + 0.6, 6.6, k), lerp(HOL[1], 3.0, k)];
    S.put(S.hollis, hp[0], hp[1], face([HOL[0], HOL[1]], [6.6, 3.0]), { walk: T * 5, walkAmp: 0.3, lean: 0.15, armR: [0.55, 0, -0.1] }, 'sweet');
    S.sledge.visible = true; S.sledge.position.set(hp[0] - 4.2 * Math.sin(face(HOL, [6.6, 3.0])), 0, hp[1] - 4.2 * Math.cos(face(HOL, [6.6, 3.0]))); S.sledge.rotation.set(0, face(HOL, [6.6, 3.0]) - Math.PI / 2, 0);
    S.ropeTo(S.hand(S.hollis, true), new THREE.Vector3(hp[0] - 1.6 * Math.sin(face(HOL, [6.6, 3.0])), 0.95, hp[1] - 1.6 * Math.cos(face(HOL, [6.6, 3.0]))));
    tomWin(S, {}, 'stare');
    cam(C, T, u, [3.8, 6.0, 4.6], [3.4, 5.8, 3.8], [0.3, 4.6, -8], null, 44, 0.012);
  });
  // 23. "Tom's dad had been working far away all winter.": inside: the photo on the sill, ME + DAD
  add(ls('n12') - 0.1, ROOM, (T, t, u, S, C) => {
    town(S, T, 'night', [0, 0, -4], true, [20, 14, 20]);
    S.placeSnowman(S.snowman, SM_TOM[0], 0, SM_TOM[1], Math.PI);
    cam(C, T, u, [-2.2, 3.8, -12.6], [-2.0, 3.6, -11.8], [-1.7, 3.25, -8.8], null, 36, 0.006);
  });
  // 24. "...all winter.": Tom looking down at the photo
  add(w('n12', 4) - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [0, 0, -4], true, [20, 14, 20]);
    S.put(S.tom, TOMIN[0], TOMIN[1], -0.3, { head: [0.12, 0, 0], armL: [-0.5, 0, 0.1], armR: [-0.7, 0, -0.1] }, 'worried', 1.0);
    cam(C, T, u, [0.6, 4.9, -4.2], [0.5, 4.8, -4.8], [0.1, 4.6, -9.2], null, 38, 0.006);
  });
  // 25. "Tom didn't sleep much that night.": high and wide: a small figure in the snow under the lamp, rolling a huge snowball
  add(ls('n13') - 0.1, NIGHT, (T, t, u, S, C, fx) => {
    town(S, T, 'night', [6, 0, 4], true, [40, 24, 40]);
    S.placeSnowman(S.snowman, SM_TOM[0], 0, SM_TOM[1], Math.PI);
    const k = clamp(t / 2.4), bx = lerp(2.0, 6.4, k), r = lerp(0.7, 1.15, k);
    S.ball.visible = true; S.ball.scale.setScalar(r); S.ball.position.set(bx, r, 4.4); S.ball.rotation.z = -bx / r;
    S.put(S.tom, bx - r - 1.0, 4.4, Math.PI / 2, { walk: T * 5, walkAmp: 0.35, lean: 0.4, armL: [-1.5, 0, 0.1], armR: [-1.5, 0, -0.1] }, 'determined');
    fx.fade = smooth(le('n13') + 0.1, ls('n14') - 0.05, T);
    cam(C, T, u, [11.5, 4.4, -0.6], [11.0, 4.2, -0.2], [3.4, 2.2, 4.4], null, 44, 0.01);
  });

  // ===== CHRISTMAS MORNING =====
  // 26. "And on Christmas morning,": golden, still; the snowman outside Tom's window
  add(ls('n14') - 0.1, MORN, (T, t, u, S, C, fx) => {
    town(S, T, 'morning', [2, 0, 0], false);
    S.placeSnowman(S.snowman, SM_TOM[0], 0, SM_TOM[1], Math.PI);
    S.placeSnowman(S.snowman2, SM_NINE[0], 0, SM_NINE[1], 0);
    fx.fade = 1 - smooth(0, 0.4, t);
    cam(C, T, u, [40, 10, 0.5], [34, 8, 0.5], [2, 4.4, 0.5], null, 46, 0.01);
  }, { time: { t0: ls('n14'), text: '☀️ CHRISTMAS MORNING' } });
  // 27. "Mrs. Hollis opened her curtains,": at her window, the curtains slide apart; a sleepy smile
  add(w('n14', 4) - 0.1, MORN, (T, t, u, S, C) => {
    town(S, T, 'morning', [NINEW[0], 0, NINEW[1]], false);
    S.placeSnowman(S.snowman2, SM_NINE[0], 0, SM_NINE[1], 0);
    S.nine.setCurtains(smooth(w('n14', 6) - 0.2, w('n14', 8) + 0.3, T));
    S.put(S.hollis, HOLIN[0], HOLIN[1], Math.PI, { armL: [-1.3, 0, -0.75], armR: [-1.3, 0, 0.75] }, T < w('n14', 8) + 0.2 ? 'sleepy' : 'smile');
    cam(C, T, u, [NINEW[0] + 0.6, 4.6, NINEW[1] - 6.2], [NINEW[0] + 0.5, 4.5, NINEW[1] - 5.2], [NINEW[0], 4.4, NINEW[1] + 1], null, 40, 0.008);
  });
  // 28. "...and found a brand new snowman": over her shoulder, through the glass: a lumpy little snowman with a red scarf
  add(w('n14', 9) - 0.1, MORN, (T, t, u, S, C) => {
    town(S, T, 'morning', [SM_NINE[0], 0, SM_NINE[1]], false);
    S.placeSnowman(S.snowman2, SM_NINE[0], 0, SM_NINE[1], 0);
    S.nine.setCurtains(1);
    S.put(S.hollis, HOLIN[0] - 0.9, HOLIN[1] + 0.2, Math.PI + 0.3, { armL: [-0.5, 0, 0.1], armR: [-0.5, 0, -0.1] }, 'gasp');
    cam(C, T, u, [HOLIN[0] + 1.0, 6.6, HOLIN[1] + 5.0], [HOLIN[0] + 0.9, 6.4, HOLIN[1] + 4.4], [SM_NINE[0], 2.4, SM_NINE[1]], null, 42, 0.008);
  });
  // 29. "...outside her door, waving.": the lumpy snowman, its stick arm waving
  add(w('n14', 15) - 0.1, MORN, (T, t, u, S, C) => {
    town(S, T, 'morning', [SM_NINE[0], 0, SM_NINE[1]], false);
    S.placeSnowman(S.snowman2, SM_NINE[0], 0, SM_NINE[1], 0);
    S.snowman2.userData.armR.rotation.z = 0.9 + Math.sin(T * 8) * 0.35;
    cam(C, T, u, [SM_NINE[0] + 5.2, 3.4, SM_NINE[1] + 4.6], [SM_NINE[0] + 4.6, 3.3, SM_NINE[1] + 4.2], [SM_NINE[0], 2.5, SM_NINE[1]], null, 42, 0.008);
  });
  // 30. "Around its neck was a note,": close on the note; then the note itself, in wobbly writing (2D)
  NOTE0 = w('n15', 6) - 0.1;
  add(ls('n15') - 0.1, MORN, (T, t, u, S, C) => {
    town(S, T, 'morning', [SM_NINE[0], 0, SM_NINE[1]], false);
    S.placeSnowman(S.snowman2, SM_NINE[0], 0, SM_NINE[1], 0);
    S.snowman2.userData.armR.rotation.z = 0.9 + Math.sin(T * 8) * 0.35;
    cam(C, T, u, [SM_NINE[0] + 1.4, 2.9, SM_NINE[1] + 3.6], [SM_NINE[0] + 1.0, 2.8, SM_NINE[1] + 3.0], [SM_NINE[0], 2.55, SM_NINE[1] + 0.8], null, 38, 0.006);
  }, { note: true });
  // 31. "Now you have someone to wave to.": Mrs. Hollis at her window, waving back, happy tears
  add(w('t2', 4) - 0.1, MORN, (T, t, u, S, C) => {
    town(S, T, 'morning', [NINEW[0], 0, NINEW[1]], false);
    S.placeSnowman(S.snowman2, SM_NINE[0], 0, SM_NINE[1], 0);
    S.snowman2.userData.armR.rotation.z = 0.9 + Math.sin(T * 8) * 0.35;
    S.nine.setCurtains(1);
    S.put(S.hollis, HOLIN[0], HOLIN[1], Math.PI, { armR: [-2.7, 0, 0.35 + Math.sin(T * 8) * 0.3], armL: [-0.4, 0, 0.1] }, 'gladCry');
    cam(C, T, u, [SM_NINE[0] + 2.6, 5.6, SM_NINE[1] - 3.6], [SM_NINE[0] + 2.4, 5.7, SM_NINE[1] - 4.4], [NINEW[0], 4.6, NINEW[1] + 1], null, 42, 0.008);
  });
  // 32. end card: high over the street, two windows, two snowmen, both waving
  END = le('t2') + 0.3;
  add(END, MORN, (T, t, u, S, C, fx) => {
    town(S, T, 'morning', [3, 0, 0], false);
    S.placeSnowman(S.snowman, SM_TOM[0], 0, SM_TOM[1], Math.PI);
    S.placeSnowman(S.snowman2, SM_NINE[0], 0, SM_NINE[1], 0);
    S.snowman2.userData.armR.rotation.z = 0.9 + Math.sin(T * 8) * 0.35;
    S.nine.setCurtains(1);
    S.put(S.hollis, HOLIN[0], HOLIN[1], Math.PI, { armR: [-2.7, 0, 0.35 + Math.sin(T * 8) * 0.3] }, 'happy');
    tomWin(S, { armR: [-2.7, 0, 0.35 + Math.sin(T * 8 + 1) * 0.3] }, 'hugeGrin');
    fx.fade = 0.5 * smooth(0, 0.4, t);
    cam(C, T, u, [34, 9, 0.5], [38, 12, 0.5], [2, 5, 0.5], null, 46, 0.008);
  }, { card: true });
  return { shots };
}

// ================= 2D: grain, chips, the note, end card =================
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
// the note in a child's wobbly writing: each letter rocks and sits a little off the line
function wobbly(ctx, text, x, y, px, seed) {
  const r = rng(seed); ctx.font = FONT(700, px, '"DejaVu Sans"');
  const ws = [...text].map((ch) => ctx.measureText(ch).width * 1.04), tot = ws.reduce((a, b) => a + b, 0);
  let cx = x - tot / 2;
  [...text].forEach((ch, i) => { ctx.save(); ctx.translate(cx + ws[i] / 2, y + (r() - 0.5) * px * 0.16); ctx.rotate((r() - 0.5) * 0.22); ctx.fillText(ch, 0, 0); ctx.restore(); cx += ws[i]; });
}
function noteCard(ctx, W, H, a) {
  if (a <= 0) return;
  ctx.save();
  ctx.fillStyle = `rgba(10,14,24,${0.55 * clamp(a / 0.25)})`; ctx.fillRect(0, 0, W, H);
  const s = lerp(0.85, 1.0, easeOut(clamp(a / 0.4)));
  ctx.translate(W / 2, H * 0.42); ctx.rotate(-0.05); ctx.scale(s, s);
  const pw = W * 0.78, ph = H * 0.4, x = -pw / 2, y = -ph / 2;
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 40; ctx.fillStyle = '#fdf8e8'; ctx.fillRect(x, y, pw, ph); ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(80,120,190,0.35)'; ctx.lineWidth = 3;
  for (let ly = y + 130; ly < y + ph - 30; ly += 120) { ctx.beginPath(); ctx.moveTo(x + 30, ly + 40); ctx.lineTo(x + pw - 30, ly + 40); ctx.stroke(); }
  ctx.fillStyle = '#8a5a3a'; ctx.beginPath(); ctx.arc(0, y + 36, 14, 0, 7); ctx.fill();          // the hole for the string
  ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, y + 36); ctx.lineTo(-90, y - 120); ctx.moveTo(0, y + 36); ctx.lineTo(90, y - 120); ctx.stroke();
  ctx.fillStyle = '#2a3a8a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const L = ['NOW YOU', 'HAVE SOMEONE', 'TO WAVE TO!'];
  L.forEach((t, i) => wobbly(ctx, t, 0, y + 150 + i * 120, 96, 11 + i * 7));
  ctx.fillStyle = '#d9303d'; wobbly(ctx, '♥ TOM', pw * 0.18, y + ph - 70, 72, 3);
  ctx.restore();
}

export function overlay(ctx, T, W, H, i) {
  const x = EXTRA[i];
  if (x && x.chip) chip(ctx, W, H, '📜 TOWN LEGENDS #2', clamp(T / 0.3) * (1 - clamp((T - 3.2) / 0.4)));
  if (x && x.time) chip(ctx, W, H, x.time.text, clamp((T - x.time.t0) / 0.3) * (1 - clamp((T - x.time.t0 - 2.6) / 0.4)), 0.14, '#ffffff');
  if (x && x.name) chip(ctx, W, H, x.name.text, clamp((T - x.name.t0) / 0.3) * (1 - clamp((T - x.name.t0 - 2.2) / 0.4)), x.name.y, '#ffd780');
  if (x && x.note) noteCard(ctx, W, H, T - NOTE0);
  if (x && x.card) {
    const a = clamp((T - END) / 0.4);
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    outlined(ctx, '📜 TOWN LEGENDS #2', W / 2, H * 0.33, 70, '#ffd780', W * 0.86);
    outlined(ctx, 'THE SNOWMAN', W / 2, H * 0.415, 110, '#ffffff', W * 0.9, '"DejaVu Serif"');
    outlined(ctx, 'WHO WALKED', W / 2, H * 0.48, 110, '#ffffff', W * 0.9, '"DejaVu Serif"');
    outlined(ctx, 'FOLLOW FOR THE NEXT LEGEND 👆', W / 2, H * 0.56, 52, '#ffffff', W * 0.86);
    ctx.restore();
  }
  grain(ctx, W, H, T);
}
