// Shot list for "In This Town - One Word" (Part 15). Bright Roblox style, ~66 shots, cuts every 1–3 s.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeTown, makeRooms, ROW_Y, HOME, PORCH_Y, SQ, STAGE, STAGE_H, BOARD, PODIUM, VAN, SCHOOL, DINING, BEDROOM, CLASS, KITCHEN } from './sets.js';

export const makers = { town: () => makeTown(), rooms: () => makeRooms() };
// white one-word captions; the pets' words are big and yellow
export const captionStyle = { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.35 };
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
  // frame a target: yaw = direction the camera sits (0 = +z side), viewH = world height visible at the target
  const orbit = (C, T, u, tgt, yaw, pitch, h0, h1 = h0, fov = 40, shake = 0.01, e = ease, dyaw = 0, tgt2 = null) => {
    const k = e(clamp(u)), h = lerp(h0, h1, k), yw = yaw + dyaw * k;
    const d = h / 2 / Math.tan(fov * Math.PI / 360);
    const t = tgt2 ? lerpV(tgt, tgt2, k) : tgt;
    cam(C, T, 0, [t[0] + Math.sin(yw) * Math.cos(pitch) * d, t[1] + Math.sin(pitch) * d, t[2] + Math.cos(yw) * Math.cos(pitch) * d], null, t, null, fov, shake);
  };
  const wp = (obj, off = [0, 0, 0]) => { obj.updateWorldMatrix(true, false); const v = new THREE.Vector3(...off); obj.localToWorld(v); return [v.x, v.y, v.z]; };
  const face = (ax, az, bx, bz) => Math.atan2(bx - ax, bz - az);
  const pulse = (T, f = 2) => 0.5 + 0.5 * Math.sin(T * f * Math.PI * 2);
  const after = (T, t0) => T >= t0;
  const pop = (T, t0, d = 0.25) => easeOut(clamp((T - t0) / d));

  const DAY = { exposure: 1.0, bloom: [0.32, 0.45, 0.88], vignette: 0.2, sat: 1.14 };
  const ROOM = { exposure: 1.05, bloom: [0.3, 0.45, 0.9], vignette: 0.24, sat: 1.12 };
  const HOT = { ...DAY, bloom: [0.55, 0.5, 0.8] };
  const PAST = { exposure: 1.05, bloom: [0.4, 0.5, 0.8], vignette: 0.55, sat: 0.8, sepia: 0.45 };
  const flashIn = (fx, t, d = 0.18) => { fx.flash = Math.max(fx.flash || 0, 0.8 * (1 - clamp(t / d))); };

  // ---------- reusable staging ----------
  const town = (S, T, sun = [0, -20], k = 1) => { S.reset(T); S.sunAt(sun[0], sun[1], k); };
  const room = (S, at) => { S.reset(); S.light(at[0], at[1]); };
  // our porch: Pickles sits beside the door, me next to him
  const PK = [1.9, -18.3];                    // Pickles' porch spot
  const ME_P = [-1.7, -18.5];                 // my porch spot
  const END = [0.4, -16.1];                   // where Pickles stops in front of the mayor
  const MAYOR_G = [0.4, -12.4];               // the mayor, in our gateway
  const sidewalkY = (z) => (Math.abs(z) > 7 && Math.abs(z) < 12 ? 0.5 : 0);
  const norm = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const aim = (c, x, z) => norm(Math.atan2(x - c.position.x, z - c.position.z) - c.rotation.y);
  const camsAt = (S, x, z, k = 1, x0 = null, z0 = null) => S.streetCams.forEach((c) => {
    const a1 = aim(c, x, z), a0 = x0 === null ? a1 : aim(c, x0, z0);
    c.userData.head.rotation.y = a0 + norm(a1 - a0) * k;
  });
  const streetScene = (S, T, { crowd = 'neutral', mode = 'idle', lean = 0, cams = true, mayor = true, mface = 'angry', mpose = {}, faceMix = null } = {}) => {
    const turned = T > ls('l19') + 0.6;
    town(S, T, [0, -10]);
    S.van.visible = true; S.van.position.x = VAN[0];
    S.crumbs.mesh.visible = true;
    S.streetCams.forEach((c) => { c.visible = cams; });
    if (turned) camsAt(S, END[0], END[1]); else camsAt(S, MAYOR_G[0], MAYOR_G[1]);
    S.crowdStreet.visible = true; S.crowdStreet.update(T, { mode, face: crowd, lean, faceMix });
    if (mayor) S.put(S.mayor, MAYOR_G[0], MAYOR_G[1], Math.PI, mpose, mface, 0);
    S.crumbs.mesh.visible = T > ls('l13');
    S.put(S.reporter, 5.6, -9.4, Math.PI - 0.25, { armR: [-1.4, 0, -0.1] }, 'shock', 0.5);
    S.put(S.cameraman, 9.2, -8.6, Math.PI - 0.5, { armR: [-3.0, 0, 0.2], armL: [-1.2, 0, -0.3] }, 'serious', 0.5);
  };
  const squareBoard = (S, T, { mode = 'idle', face = null, keep = null } = {}) => {
    town(S, T, [BOARD[0], BOARD[1] + 6]);
    S.crowdBoard.visible = true; S.crowdBoard.update(T, { mode, face, keep });
  };
  const hl = (S, i, k) => { const r = S.betRows[i]; r.m.emissiveIntensity = 0.5 * k; r.hl.material.opacity = 0.35 * k; };

  const shots = [];
  const add = (start, set, fx, run) => shots.push({ start, set, fx, run });

  // ===== HOOK =====
  // 1. aerial over the town
  add(0, 'town', DAY, (T, t, u, S, C, fx) => {
    town(S, T, [0, -20], 3.2);
    walkers(S, T);
    cam(C, T, u, [95, 120, 175], [52, 62, 98], [-10, 0, -25], [0, 2, -12], 50, 0.05, easeOut);
  });
  // 2. "every pet can talk": the street, neighbours walking their pets
  add(w('l01', 3), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, [-60, -8]);
    walkers(S, T);
    cam(C, T, u, [-38, 4.2, 2.5], [-46, 4.0, 2.0], [-56, 2.6, -8], [-62, 2.4, -8.5], 44, 0.03);
  });
  // 3. "But only once in its whole life": a dog looks up at its owner, the 1 WORD bubble pops
  add(w('l01', 7), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, [-60, -8]);
    const x = -62;
    S.put(S.neigh[0], x - 1.4, -9.6, 1.3, { armR: [-0.5, 0, 0.2], head: [0.25, 0, 0] }, 'happy', 0.5);
    S.put(S.dogA, x + 1.8, -9.4, -1.5, { sit: true, head: [-0.4, 0, 0], wag: T * 9 }, 'happy', 0.5);
    const k = pop(T, w('l01', 9), 0.3);
    if (k > 0) S.bubble(0, '1 WORD ONLY!', [x + 0.9, 6.0 + 0.3 * k, -9.0], 1.5 * k);
    orbit(C, T, u, [x + 0.4, 3.6, -9.4], 0.08, 0.06, 9.5, 8.6, 40, 0.02);
  });
  // 4. "One word. That's it.": pets sitting in a row on the sidewalk
  add(ls('l02'), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, [-60, -8]);
    const row = [[S.catA, 'smug'], [S.dogB, 'neutral'], [S.dogA, 'happy'], [S.catB, 'bored']];
    row.forEach(([c, f], i) => S.put(c, -66 + i * 3.2, -9.8, 0.25, { sit: true, wag: T * 6 + i, head: [0, Math.sin(T * 1.4 + i) * 0.12, 0] }, f, 0.5));
    orbit(C, T, u, [-61.2, 2.2, -9.8], 0.8, 0.3, 10.5, 9.2, 40, 0.015, ease, -0.1);
  });
  // 5. "So they wait for the perfect moment.": a black cat on a mailbox, eyes narrowing
  add(w('l02', 4), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, [-115, -12]);
    S.put(S.catB, -118, -13.6, 0.3, { sit: true, head: [0.1, 0, 0] }, t > 0.9 ? 'smug' : 'neutral', 4.15);
    cam(C, T, u, [-112.5, 5.4, -4.6], [-115.6, 5.6, -8.6], [-118, 5.6, -13.4], [-118, 5.8, -13.5], 40, 0.015);
  });

  // ===== MR. HENDERSON'S CAT =====
  const HEN = [DINING[0], DINING[1] - 5.6], CATP = [DINING[0], DINING[1] + 4.2];
  const dining = (S, T, hface = 'happy', eat = true, catFace = 'bored', look = 0) => {
    room(S, DINING);
    const ch = eat ? Math.max(0, Math.sin(T * 5)) : 0;
    S.put(S.henderson, HEN[0], HEN[1], 0, { sit: true, armR: [-1.2 - ch * 0.8, 0, -0.1], armL: [-1.1, 0, 0.1] }, hface, 0.95);
    S.put(S.cat, CATP[0], CATP[1], Math.PI, { sit: true, head: [0, look, 0], wag: T * 2 }, catFace, 2.47);
  };
  // 6. "Mister Henderson's cat waited fifteen years.": Henderson behind a mountain of food, the cat watching
  add(ls('l03'), 'rooms', ROOM, (T, t, u, S, C) => {
    dining(S, T, 'happy', true, 'bored');
    cam(C, T, u, [DINING[0] + 1.2, 10.4, DINING[1] + 12], [DINING[0] + 0.8, 9.4, DINING[1] + 10], [DINING[0], 5.6, DINING[1] - 3], null, 44, 0.02);
  });
  // 7. "Then he looked at Mister Henderson's dinner": the cat's eyes slide to the food
  add(w('l03', 6), 'rooms', ROOM, (T, t, u, S, C) => {
    const look = T > w('l03', 8) - 0.1;
    dining(S, T, 'happy', true, look ? 'side' : 'bored', look ? -0.3 : 0);
    const hd = wp(S.cat.head, [0, 0.3, 0]);
    orbit(C, T, u, hd, Math.PI - 0.04, 0.05, 4.8, 4.2, 40, 0.01);
  });
  // 8. "dinner": the giant dinner, from the cat's point of view
  add(w('l03', 12) - 0.05, 'rooms', ROOM, (T, t, u, S, C) => {
    dining(S, T, 'lick', false, 'side');
    cam(C, T, u, [DINING[0] + 0.4, 6.8, DINING[1] + 1.6], [DINING[0] + 0.2, 6.6, DINING[1] + 0.8], [DINING[0] - 0.4, 5.2, DINING[1] - 3.5], null, 48, 0.015);
  });
  // 9. "Diet.": the cat speaks
  add(w('c1', 0) - 0.3, 'rooms', ROOM, (T, t, u, S, C) => {
    const talking = T > w('c1', 0) - 0.02 && T < le('c1') - 0.15;
    dining(S, T, 'happy', false, talking ? 'talk' : 'smug');
    const hd = wp(S.cat.head, [0, 0.3, 0]);
    orbit(C, T, u, hd, Math.PI + 0.12, 0.08, 4.6, 4.0, 38, 0.01);
  });
  // 10. Henderson freezes; the fork drops
  add(le('c1') - 0.2, 'rooms', ROOM, (T, t, u, S, C, fx) => {
    dining(S, T, 'shock', false, 'smug');
    S.henderson.pose({ sit: true, armR: [-1.6, 0, -0.1], armL: [-1.1, 0, 0.1] });
    const ft = t - 0.25;
    if (ft > 0) {
      S.fork.visible = false; S.forkFall.visible = true;
      const h = wp(S.henderson.shR, [0, -2.1, 0.3]);
      const y = Math.max(3.75, h[1] - 9 * ft * ft);
      S.forkFall.position.set(h[0], y, h[2] + ft * 0.5); S.forkFall.rotation.set(-1.2 - ft * 6, 0, ft * 3);
    }
    const hd = wp(S.henderson.head, [0, 0.4, 0]);
    orbit(C, T, u, [hd[0], hd[1] - 0.9, hd[2]], 0.15, 0.05, 5.0, 4.4, 40, 0.012);
  });

  // ===== MIA'S HAMSTER =====
  const CAGE = [BEDROOM[0] + 4.5, 0, BEDROOM[1] - 5.8];
  const bedroom = (S, T, spin, hface = 'happy', mface = 'happy') => {
    room(S, BEDROOM);
    S.wheel.rotation.z = -T * spin;
    const wpz = S.wheelPos;
    S.put(S.hamster, wpz[0], wpz[2], Math.PI / 2, { run: T * spin * 3.2 }, hface, wpz[1] - 1.8);
    S.put(S.mia, BEDROOM[0] + 9.8, BEDROOM[1] - 2.4, -0.45, { armR: [-1.3, 0, -0.9], armL: [-0.2, 0, 0.1] }, mface);
  };
  // 11. "Mia's hamster used his on the wheel.": over Mia's shoulder
  add(ls('l04'), 'rooms', ROOM, (T, t, u, S, C) => {
    bedroom(S, T, 2.2, 'neutral', 'happy');
    orbit(C, T, u, [BEDROOM[0] + 7.4, 5.6, BEDROOM[1] - 4.0], 0.05, 0.22, 10.5, 9.4, 44, 0.02);
  });
  // 12. "Wheee!": the wheel flying round
  add(w('c2', 0) - 0.1, 'rooms', ROOM, (T, t, u, S, C) => {
    bedroom(S, T, 9, 'happy', 'starry');
    const wpz = S.wheelPos;
    const b = pop(T, w('c2', 0), 0.25);
    if (b > 0) S.burst([wpz[0], wpz[1] + 0.4, wpz[2] + 1.2], 2 + b * 4, (1 - b) * 0.9, T);
    orbit(C, T, u, [wpz[0], wpz[1] - 0.3, wpz[2]], 0.12, 0.08, 5.2, 4.4, 44, 0.04);
  });
  // ===== THE TEACHER'S GOLDFISH =====
  const classroom = (S, T, sface = 'happy', tPose = 'desk') => {
    room(S, CLASS);
    S.students.forEach((c, i) => {
      const dx = (i % 3 - 1) * 9, dz = Math.floor(i / 3) * 7;
      S.put(c, CLASS[0] - 4 + dx, CLASS[1] + dz + 2.6, Math.PI, { sit: true, head: [0, Math.sin(T + i) * 0.1, 0] }, typeof sface === 'function' ? sface(i) : sface, 1.32);
    });
    const b = S.bowlPos;
    const a = T * 1.6;
    S.put(S.fish, b[0] + Math.cos(a) * 0.5, b[2] + Math.sin(a) * 0.4, -a, { swim: T * 9 }, 'neutral', b[1] - 0.1);
    S.bubbles.forEach((m, k) => { const ph = (T * 0.5 + k / 6) % 1; m.visible = true; m.position.set(b[0] + Math.sin(k * 2) * 0.5, b[1] - 1.2 + ph * 2.6, b[2] + Math.cos(k * 3) * 0.4); m.scale.setScalar(0.6 + ph); });
    if (tPose === 'desk') S.put(S.teacher, CLASS[0] + 5.2, CLASS[1] - 7.6, 0.5, { armR: [-1.0, 0, 0.5] }, 'happy');
  };
  // 13. "My teacher's goldfish said,": from the back of the class
  add(ls('l04b'), 'rooms', ROOM, (T, t, u, S, C) => {
    classroom(S, T, 'happy');
    cam(C, T, u, [CLASS[0] + 1, 11, CLASS[1] + 12], [CLASS[0] + 2.5, 10, CLASS[1] + 9], [CLASS[0] + 5, 5, CLASS[1] - 7], null, 46, 0.02);
  });
  // 14. "Glub.": the fish, side on
  add(w('c5', 0) - 0.12, 'rooms', ROOM, (T, t, u, S, C) => {
    classroom(S, T);
    const b = S.bowlPos;
    const talking = T > w('c5', 0) && T < le('c5') - 0.1;
    S.put(S.fish, b[0], b[2], Math.PI / 2 - 0.35, { swim: T * 6 }, talking ? 'talk' : 'neutral', b[1] - 0.3);
    orbit(C, T, u, [b[0], b[1] - 0.1, b[2]], 0.05, 0.05, 4.6, 3.8, 38, 0.015);
  });
  // 15. "We still don't know what it means.": GLUB = ? on the board ... then the class, baffled
  add(ls('l04c'), 'rooms', ROOM, (T, t, u, S, C) => {
    const board = T < w('l04c', 4);
    classroom(S, T, (i) => ['dizzy', 'nervous', 'shock', 'dizzy', 'nervous', 'annoyed'][i], 'board');
    S.put(S.teacher, CLASS[0] + 3.6, CLASS[1] - 10.6, -0.6, { armR: [-3.0, 0, 0.45 + 0.15 * Math.sin(T * 9)], armL: [-1.5, 0, -0.3] }, 'nervous');
    if (board) orbit(C, T, u * 2.2, [CLASS[0] - 1.2, 7.6, CLASS[1] - 12.4], 0.1, 0.02, 10.5, 9.8, 44, 0.015);
    else orbit(C, T, 0, [CLASS[0] - 4, 5.6, CLASS[1] + 4.2], Math.PI + 0.25, 0.22, 9.5, 9.5, 46, 0.02);
  });

  // ===== THE MAYOR'S DOG =====
  const speech = (S, T, { mface = 'happy', cmode = 'idle', cface = null, dface = 'bored', talkDog = false } = {}) => {
    town(S, T, [SQ[0], -40]);
    S.crowdSq.visible = true; S.crowdSq.update(T, { mode: cmode, face: cface });
    const g = Math.sin(T * 3);
    S.put(S.mayor, PODIUM[0], PODIUM[2] - 1.7, 0, { armR: [-1.5 + g * 0.4, 0, -0.3], armL: [-1.2 - g * 0.3, 0, 0.3], head: [0, g * 0.1, 0] }, mface, 3.2);
    S.put(S.mayorDog, PODIUM[0] + 3.4, PODIUM[2] - 0.2, -0.15, { sit: true }, talkDog ? 'talk' : dface, 3.2);
  };
  // 16. "And the mayor's dog waited for the big speech"
  add(ls('l05'), 'town', DAY, (T, t, u, S, C) => {
    speech(S, T);
    cam(C, T, u, [216, 22, -2], [210, 16, -10], [200, 7, -55], [200, 7, -56], 46, 0.03);
  });
  // 17. "on live TV": behind a TV camera with its LIVE light
  add(w('l05', 9) - 0.05, 'town', DAY, (T, t, u, S, C) => {
    speech(S, T);
    const c = S.tvCams[0];
    cam(C, T, u, [c.position.x + 2.2, 8.0, c.position.z + 8], [c.position.x + 1.8, 7.6, c.position.z + 6.6], [PODIUM[0], 6.4, PODIUM[2]], null, 30, 0.012);
  });
  // 18. "and said,": the poodle by the podium, unimpressed
  add(w('l05', 12) - 0.05, 'town', DAY, (T, t, u, S, C) => {
    speech(S, T);
    const hd = wp(S.mayorDog.head);
    orbit(C, T, u, [hd[0], hd[1] - 0.6, hd[2]], 0.2, 0.05, 6.4, 5.4, 40, 0.01);
  });
  // 19. "Boring."
  add(w('c3', 0) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    speech(S, T, { talkDog: T > w('c3', 0) && T < le('c3') - 0.2 });
    const hd = wp(S.mayorDog.head);
    orbit(C, T, u, hd, 0.1, 0.05, 4.4, 3.9, 38, 0.008);
  });
  // 20. the crowd laughs, the mayor sweats
  add(le('c3') - 0.15, 'town', DAY, (T, t, u, S, C) => {
    speech(S, T, { mface: 'nervousGrin', cmode: 'laugh', cface: 'laugh', dface: 'smug' });
    cam(C, T, u, [PODIUM[0] + 2, 6.4, -42], [PODIUM[0] + 1.6, 6.2, -41], [PODIUM[0] - 1, 3.4, -28], null, 46, 0.03);
  });

  // ===== PICKLES =====
  // 21. "But my dog Pickles?"
  add(ls('l06'), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, [0, -18]);
    S.put(S.pickles, PK[0], PK[1], -0.15, { sit: true, wag: T * 7 }, 'neutral', PORCH_Y);
    S.put(S.me, ME_P[0], ME_P[1], 0.15, { armR: [-0.3, 0, 0.2] }, 'happy', PORCH_Y);
    cam(C, T, u, [4, 4.2, -5], [2.8, 4.0, -10.4], [1.2, 3.4, -18.5], [1.6, 3.2, -18.4], 44, 0.02);
  });
  // 22. "Nine years old.": the birthday on the porch
  add(w('l06', 4), 'town', HOT, (T, t, u, S, C) => {
    town(S, T, [0, -18]);
    S.bday.visible = true; S.pickHat.visible = true;
    S.candleFlame.scale.set(0.5 + 0.08 * Math.sin(T * 30), 0.7 + 0.1 * Math.sin(T * 23), 1);
    S.bowl.visible = false;
    S.put(S.pickles, 1.2, -19.0, 0.35, { sit: true, wag: T * 9 }, 'neutral', PORCH_Y);
    const clap = Math.sin(T * 14) * 0.25;
    S.put(S.grandma, 6.0, -20.2, -0.5, { armL: [-1.3, 0, 0.6 - clap], armR: [-1.3, 0, -0.6 + clap] }, 'happy', PORCH_Y);
    S.put(S.me, -2.2, -20.0, 0.4, { armL: [-1.3, 0, 0.6 + clap], armR: [-1.3, 0, -0.6 - clap] }, 'happy', PORCH_Y);
    orbit(C, T, u, [2.2, 4.0, -19.2], 0.05, 0.12, 9.5, 8.6, 42, 0.015);
  });
  // 23. "Not one single word.": I lean in. He blinks.
  add(w('l06', 7), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, [0, -18]);
    const blink = (t % 1.1) > 1.0;
    S.put(S.pickles, PK[0], PK[1], -0.15, { sit: true }, blink ? 'sleep' : 'neutral', PORCH_Y);
    const lean = 0.35 * smooth(0, 0.6, t);
    S.put(S.me, PK[0] - 2.6, PK[1] + 0.2, 1.2, { lean, armL: [-0.6, 0, 0.2], armR: [-0.6, 0, -0.2] }, t > 1.2 ? 'annoyed' : 'starry', PORCH_Y);
    const hd = wp(S.pickles.head);
    cam(C, T, u, [hd[0] + 1.2, hd[1] + 0.2, hd[2] + 6.5], [hd[0] + 0.6, hd[1] + 0.1, hd[2] + 5.2], [hd[0] - 1.0, hd[1] + 0.1, hd[2]], null, 40, 0.012);
  });

  // ===== THE BETTING BOARD =====
  // 24. "So the whole town started betting on what it would be."
  add(ls('l07'), 'town', DAY, (T, t, u, S, C) => {
    squareBoard(S, T, { mode: 'idle' });
    S.put(S.neigh[1], BOARD[0] - 9.6, BOARD[1] + 4, Math.PI, { armR: [-1.8 + 0.2 * Math.sin(T * 8), 0, 0] }, 'happy');
    S.put(S.neigh[3], BOARD[0] - 6, BOARD[1] + 6.5, Math.PI + 0.4, { armR: [-1.4, 0, 0] }, 'smile');
    orbit(C, T, u, [BOARD[0] - 1, 8.6, BOARD[1]], 0.18, 0.12, 30, 25, 44, 0.03);
  });
  // 25–27. "Ball?" "Food?" "Squirrel?": each bet lights up
  const betShot = (id, row, yaw) => add(ls(id) - 0.05, 'town', DAY, (T, t, u, S, C) => {
    squareBoard(S, T);
    hl(S, row, pop(T, w(id, 0), 0.12));
    const y = ROW_Y(row);
    const b = pop(T, w(id, 0) + 0.02, 0.3);
    S.burst([BOARD[0] + 3.4, y + 0.4, BOARD[1] + 0.8], 2 + b * 4, (1 - b) * 0.9, T);
    orbit(C, T, u, [BOARD[0], y - 1.0, BOARD[1]], yaw, 0.0, 18, 16.5, 40, 0.01);
  });
  betShot('l08a', 0, -0.22); betShot('l08b', 1, 0.2); betShot('l08c', 2, -0.12);
  // 28. "The librarian put fifty dollars on I love you.": she marches up waving her $50 ... and pins it
  add(ls('l08'), 'town', DAY, (T, t, u, S, C) => {
    squareBoard(S, T, { keep: (p) => !(Math.abs(p.x - (BOARD[0] + 6.2)) < 3.8 && p.z > BOARD[1] + 1) });
    const slap = w('l08', 6);
    const k = smooth(ls('l08') + 0.1, slap - 0.25, T), hit = T > slap - 0.05;
    const wave = Math.sin(T * 12) * 0.25;
    S.put(S.librarian, BOARD[0] + 7.8 - k * 2.4, BOARD[1] + 4.2 - k * 2.0, hit ? -1.9 : -0.5, { walk: !hit && k < 1 ? T * 7 : null, armR: hit ? [-1.6, 0, 0.1] : [-2.7, 0, 0.55 + wave] }, hit ? 'kiss' : 'determined');
    S.fifty.visible = !hit;
    S.pinned.visible = hit;
    hl(S, 4, pop(T, slap, 0.15));
    if (!hit) {
      const hd = wp(S.librarian.head, [0, 0.6, 0]);
      orbit(C, T, u * 1.4, [hd[0] - 0.2, hd[1] - 0.7, hd[2]], 0.0, 0.3, 8.8, 8.0, 42, 0.015);
    } else {
      const b = pop(T, slap, 0.5);
      S.heart([BOARD[0] + 1.8, ROW_Y(4) + 0.8, BOARD[1] + 1.0], 2 + b * 5, (1 - b), T);
      orbit(C, T, 0, [BOARD[0] + 0.2, ROW_Y(4) + 2.4, BOARD[1]], 0.1, 0.0, 18.5 - b * 1.0, null, 40, 0.012);
    }
  });

  // ===== FAME =====
  // 29. "Kids followed him to school."
  add(ls('l09'), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, [95, 10]);
    const px = 84 + t * 4.2;
    S.put(S.pickles, px, 9.6, Math.PI / 2, { walk: T * 9, wag: T * 10 }, 'happy', 0.5);
    S.kids.forEach((k, i) => S.put(k, px - 4.4 - i * 3.0, 9.4 + (i % 2 ? 1.0 : -0.6), Math.PI / 2, { walk: T * 8 + i }, i % 2 ? 'starry' : 'happy', 0.5));
    cam(C, T, 0, [px + 8.5, 3.4, 5.2], null, [px - 4.5, 2.6, 9.8], null, 44, 0.03);
  });
  // 30. "A news van parked outside our house."
  add(w('l09', 5), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, [8, -10]);
    S.van.visible = true; S.van.position.x = lerp(60, VAN[0], easeOut(clamp(t / 1.4)));
    S.put(S.cameraman, 8.8, -9.6, Math.PI - 0.4, { armR: [-3.0, 0, 0.2], armL: [-1.2, 0, -0.3] }, 'serious', 0.5);
    S.put(S.pickles, PK[0], PK[1], 0.2, { sit: true }, 'shock', PORCH_Y);
    cam(C, T, u, [34, 7, 13], [30, 6.4, 11], [8, 4, -12], [6, 4.2, -13], 44, 0.02);
  });
  // 31. "A reporter followed him everywhere with a microphone."
  add(ls('l09b'), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, [-30, -9]);
    const px = -24 - t * 3.6;
    S.put(S.pickles, px, -8.4, -Math.PI / 2, { walk: T * 8, head: [0, 0.2, 0] }, 'annoyed', 0.5);
    S.put(S.reporter, px + 0.4, -10.6, -Math.PI / 2 + 0.55, { walk: T * 8, lean: 0.35, armR: [-1.4, 0, 0.3] }, 'happy', 0.5);
    S.put(S.cameraman, px + 6.5, -8.4, -Math.PI / 2, { walk: T * 8, armR: [-3.0, 0, 0.2], armL: [-1.2, 0, -0.3] }, 'serious', 0.5);
    orbit(C, T, 0, [px - 0.4, 3.0, -9.4], -0.2, 0.06, 7.6, 7.6, 42, 0.03);
  });
  // 32. ...even at his food bowl
  add(w('l09b', 4), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, [0, -18]);
    S.put(S.pickles, 3.4, -21.3, 0, { head: [0.55, 0, 0] }, 'annoyed', PORCH_Y);
    S.put(S.reporter, -0.2, -18.6, 1.75, { lean: 0.4, armR: [-1.4, 0, 0.1] }, 'happy', PORCH_Y);
    orbit(C, T, u, [2.8, 3.0, -19.6], 0.3, 0.12, 6.6, 5.8, 40, 0.015);
  });
  // 33. "And every time he opened his mouth,": everyone leans in
  const SPOT = [0.6, -15.2];
  const leaners = (S, lean, f = 'starry') => {
    S.put(S.reporter, 4.6, -12.9, -2.2, { lean: 0.3 + lean, armR: [-1.4, 0, 0.2] }, f === 'starry' ? 'shock' : f, 0);
    [[-3.2, -12.8, 2.6], [-4.6, -14.6, 2.0], [4.6, -15.6, -1.9]].forEach(([x, z, ry], i) => S.put(S.kids[i], x, z, ry, { lean: lean * 1.4 }, f, 0));
  };
  add(ls('l10'), 'town', DAY, (T, t, u, S, C) => {
    const lean = 0.35 * smooth(w('l10', 3), w('l10', 6), T);
    streetScene(S, T, { mayor: false, cams: false });
    S.crowdStreet.update(T, { face: 'shock', lean, look: SPOT });
    const open = T > w('l10', 4) + 0.1;
    S.put(S.pickles, SPOT[0], SPOT[1], 0, { sit: true }, open ? 'talk' : 'neutral', 0);
    leaners(S, lean);
    if (T < w('l10', 5)) orbit(C, T, u * 1.8, wp(S.pickles.head, [0, 0.2, 0]), 0.1, 0.06, 5.2, 4.4, 40, 0.01);
    else cam(C, T, 0, [SPOT[0] - 0.8, 4.4, SPOT[1] - 4.2], null, [SPOT[0] + 0.6, 2.4, SPOT[1] + 6], null, 46, 0.012);
  });
  // 34. "the whole street went silent.": frozen, from above
  add(w('l10', 7), 'town', DAY, (T, t, u, S, C) => {
    streetScene(S, T, { mayor: false, cams: false });
    S.crowdStreet.update(T * 0.05, { face: 'shock', lean: 0.35, look: SPOT });
    S.put(S.pickles, SPOT[0], SPOT[1], 0, { sit: true }, 'talk', 0);
    leaners(S, 0.35);
    S.put(S.cameraman, 9.2, -8.6, Math.PI - 0.5, { lean: 0.35, armR: [-3.0, 0, 0.2], armL: [-1.2, 0, -0.3] }, 'shock', 0.5);
    cam(C, T, u, [0.6, 27.0, -6.0], [0.6, 25.5, -6.8], [0.6, 1.0, -14.6], null, 38, 0.01, (v) => v);
  });
  // 35. "He yawned."
  add(ls('l11') - 0.05, 'town', DAY, (T, t, u, S, C) => {
    streetScene(S, T, { mayor: false, cams: false });
    S.crowdStreet.update(T * 0.05, { face: 'shock', lean: 0.35, look: SPOT });
    leaners(S, 0.35);
    S.put(S.pickles, SPOT[0], SPOT[1], 0, { sit: true, head: [-0.35, 0, 0] }, T > w('l11', 1) - 0.05 ? 'yawn' : 'neutral', 0);
    orbit(C, T, u, wp(S.pickles.head, [0, 0.2, 0]), 0.1, 0.04, 5.0, 4.6, 40, 0.01);
  });
  // 36. ...everyone groans
  add(le('l11') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    streetScene(S, T, { mayor: false, cams: false });
    S.crowdStreet.update(T, { face: 'annoyed', lean: -0.08, look: SPOT });
    leaners(S, -0.1, 'annoyed');
    S.put(S.pickles, SPOT[0], SPOT[1], 0.4, { lie: true }, 'sleep', 0);
    cam(C, T, u, [SPOT[0] - 1.4, 3.6, SPOT[1] - 4.4], [SPOT[0] - 1.2, 3.8, SPOT[1] - 4.8], [SPOT[0] + 0.8, 2.4, SPOT[1] + 9], null, 48, 0.015);
  });

  // ===== THE CAKE =====
  const fairScene = (S, T, { cface = 'starry', cmode = 'idle', mface = 'proud', cake = true, crowd = true, morning = false } = {}) => {
    town(S, T, [STAGE[0], STAGE[1] + 12]);
    if (morning) S.setMorning(true);
    S.crowdFair.visible = crowd; if (crowd) S.crowdFair.update(T, { mode: cmode, face: cface });
    S.cake.visible = cake; S.emptyPlate.visible = !cake; S.plateCrumbs.visible = !cake;
  };
  // 37. "Then the mayor baked the biggest chocolate"
  add(ls('l12'), 'town', HOT, (T, t, u, S, C) => {
    fairScene(S, T, { cmode: 'clap', cface: 'starry' });
    S.put(S.mayor, STAGE[0] + 9.5, STAGE[1] + 4.5, -0.4, { armL: [-2.3, 0, 0.5], armR: [-0.4, 0, -0.2] }, 'proud', STAGE_H);
    cam(C, T, u, [STAGE[0] + 3, 7.5, STAGE[1] + 24], [STAGE[0] + 2, 7.8, STAGE[1] + 19], [STAGE[0], 10, STAGE[1]], [STAGE[0], 11, STAGE[1]], 44, 0.02);
  });
  // 38. "cake in history": orbit the cake
  add(w('l12', 7) - 0.05, 'town', HOT, (T, t, u, S, C) => {
    fairScene(S, T, { crowd: false });
    const a = 0.5 + t * 0.35, c = [STAGE[0], STAGE_H + 3.4 + 4.2, STAGE[1] + 0.5];
    S.burst([c[0] + 2.5, c[1] + 5.5, c[2] + 3], 3 + pulse(T, 1.5) * 1.5, 0.5, T);
    cam(C, T, 0, [c[0] + Math.sin(a) * 26, c[1] + 3, c[2] + Math.cos(a) * 26], null, c, null, 42, 0.01);
  });
  // 39. "for the summer fair.": over the fair
  add(w('l12', 10) - 0.05, 'town', HOT, (T, t, u, S, C) => {
    fairScene(S, T, { cmode: 'idle', cface: 'happy' });
    S.sunAt(STAGE[0], STAGE[1] + 12, 1.6);
    cam(C, T, u, [STAGE[0] + 42, 40, STAGE[1] + 82], [STAGE[0] + 30, 34, STAGE[1] + 72], [STAGE[0] - 10, 8, STAGE[1] - 8], null, 48, 0.03);
  });
  // 40. "Two hundred pounds.": the sign, the table creaks
  add(w('l12', 14) - 0.05, 'town', HOT, (T, t, u, S, C) => {
    fairScene(S, T, { crowd: false });
    const sh = after(T, w('l12', 16)) ? 0.12 * Math.max(0, 1 - (T - w('l12', 16)) * 2) : 0;
    S.cake.position.y = STAGE_H + S.cakeTable.userData.top + Math.sin(T * 60) * sh * 0.3;
    cam(C, T, u, [STAGE[0] + 3, 7.5, STAGE[1] + 27], [STAGE[0] + 2.4, 7.5, STAGE[1] + 24], [STAGE[0], 6.0, STAGE[1] + 1], null, 44, 0.015 + sh);
  });
  // 41. "But the next morning, it was gone."
  add(ls('l13'), 'town', { ...DAY, sat: 1.05 }, (T, t, u, S, C, fx) => {
    fairScene(S, T, { cake: false, crowd: false, morning: true });
    S.cake.position.y = STAGE_H + S.cakeTable.userData.top;
    flashIn(fx, t, 0.3);
    const gone = after(T, w('l13', 6));
    S.put(S.mayor, STAGE[0] - 4.2, STAGE[1] + 5.6, 0.35, gone ? { armL: [-2.9, 0, -0.6], armR: [-2.9, 0, 0.6] } : {}, gone ? 'scream' : 'happy', STAGE_H);
    cam(C, T, u, [STAGE[0] + 1, 9.0, STAGE[1] + 30], [STAGE[0] + 0.5, 8.6, STAGE[1] + 25], [STAGE[0] - 1.5, 6.6, STAGE[1] + 1], null, 44, gone ? 0.05 : 0.02);
  });

  // ===== THE TRAIL =====
  // 42. "There was a trail of crumbs from the stage,"
  add(ls('l14'), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, [-195, -18]);
    S.cake.visible = false; S.emptyPlate.visible = true; S.plateCrumbs.visible = true;
    S.crumbs.mesh.visible = true;
    const s = 2 + t * 3.4, p = S.crumbs.at(s), p2 = S.crumbs.at(s + 9);
    cam(C, T, 0, [p[0] + 0.6, 1.3, p[1] - 0.6], null, [p2[0], 1.0, p2[1]], null, 52, 0.03);
  });
  // 43. "all the way to my front door.": up the path, the porch, our door
  add(w('l14', 9) - 0.05, 'town', DAY, (T, t, u, S, C) => {
    town(S, T, [0, -14]);
    S.crumbs.mesh.visible = true; S.van.visible = true;
    S.put(S.pickles, PK[0], PK[1], 0, { lie: true }, 'sleep', PORCH_Y);
    cam(C, T, u, [0.6, 1.4, -4.5], [0.4, 3.6, -11.5], [0, 1.0, -14], [0, 4.5, -22], 46, 0.02);
  });

  // ===== CAUGHT =====
  const door = (S, k) => { S.home.door.rotation.y = 1.4 * k; };
  // 44. "And I had chocolate all over my face."
  add(ls('l15'), 'town', DAY, (T, t, u, S, C) => {
    streetScene(S, T, { crowd: 'shock', mode: 'gasp', mface: 'shock', cams: true });
    door(S, 1);
    S.put(S.me, -0.2, -20.2, 0, { armL: [-0.3, 0, 0.2], armR: [-0.3, 0, -0.2] }, 'nervousGrin+choco', PORCH_Y);
    S.put(S.pickles, PK[0] + 0.6, PK[1], -0.2, { lie: true }, 'sleep', PORCH_Y);
    const hd = wp(S.me.head);
    cam(C, T, u, [hd[0] + 0.5, hd[1] + 0.2, hd[2] + 6.2], [hd[0] + 0.3, hd[1] + 0.2, hd[2] + 4.6], [hd[0], hd[1] + 0.1, hd[2]], null, 42, 0.015);
  });
  // 45. "From a donut!": panic
  add(ls('l16'), 'town', DAY, (T, t, u, S, C) => {
    streetScene(S, T, { crowd: 'angry', mface: 'angry' });
    door(S, 1);
    const wv = Math.sin(T * 16);
    S.put(S.me, -0.2, -19.4, 0, { armL: [-2.6 + wv * 0.4, 0, -0.5], armR: [-2.6 - wv * 0.4, 0, 0.5] }, 'panic+choco', PORCH_Y);
    const hd = wp(S.me.head);
    cam(C, T, u, [hd[0] - 1.0, hd[1] - 0.3, hd[2] + 6.0], null, [hd[0], hd[1] - 0.6, hd[2]], null, 48, 0.05);
  });
  // 46. "I had a donut for breakfast!": flashback, me happily eating it
  add(w('l16', 3) - 0.05, 'rooms', PAST, (T, t, u, S, C, fx) => {
    room(S, KITCHEN);
    flashIn(fx, t, 0.2);
    const bite = Math.max(0, Math.sin(T * 7));
    S.put(S.me, KITCHEN[0], KITCHEN[1] - 5.4, 0, { sit: true, armR: [-2.5 - bite * 0.2, 0, 0.42], armL: [-1.2, 0, 0.1] }, 'chew+choco', 1.1);
    orbit(C, T, u, wp(S.me.head, [0, 0.4, 0]), -0.6, 0.1, 5.4, 4.6, 40, 0.015);
  });
  // 47. "Nobody believed me."
  add(ls('l17'), 'town', DAY, (T, t, u, S, C) => {
    streetScene(S, T, { crowd: 'angry', mode: 'point', mface: 'angry', mpose: { armR: [-1.6, 0, 0] } });
    door(S, 1);
    S.put(S.me, -0.2, -19.4, 0, {}, 'nervous+choco', PORCH_Y);
    S.put(S.pickles, PK[0] + 0.6, PK[1], -0.2, { lie: true }, 'sleep', PORCH_Y);
    cam(C, T, u, [-2.9, 8.2, -21.5], [-2.7, 8.0, -21.2], [1, 3, -6], null, 46, 0.02);
  });
  // 48. "The mayor said I was banned from the fair."
  add(w('l17', 3), 'town', DAY, (T, t, u, S, C) => {
    const sh = Math.sin(T * 10) * 0.15;
    streetScene(S, T, { crowd: 'angry', mface: 'furious', mpose: { armR: [-1.7 + sh, 0, 0.05], head: [0.1, 0, 0] } });
    const hd = wp(S.mayor.head);
    cam(C, T, u, [hd[0] - 1.2, hd[1] - 1.6, hd[2] - 5.5], [hd[0] - 0.9, hd[1] - 1.4, hd[2] - 4.3], [hd[0], hd[1] - 0.3, hd[2]], null, 46, 0.02);
  });
  // 49. "Forever."
  add(w('l17', 12) - 0.05, 'town', { ...DAY, sat: 0.85, vignette: 0.45 }, (T, t, u, S, C) => {
    streetScene(S, T, { crowd: 'angry' });
    door(S, 1);
    S.put(S.me, -0.2, -19.4, 0, { head: [0.25, 0, 0] }, 'cry+choco', PORCH_Y);
    const hd = wp(S.me.head);
    cam(C, T, u, [hd[0] + 0.2, hd[1] + 0.9, hd[2] + 6.2], [hd[0] + 0.1, hd[1] + 0.7, hd[2] + 4.0], [hd[0], hd[1] + 0.5, hd[2]], null, 40, 0.01, easeIn);
  });

  // ===== PICKLES STANDS UP =====
  const PKS = [PK[0] + 0.6, PK[1] + 0.4];     // Pickles' spot on the porch for the climax
  // 50. "Then Pickles stood up.": low hero angle
  add(ls('l18'), 'town', { ...DAY, vignette: 0.32 }, (T, t, u, S, C) => {
    streetScene(S, T, { crowd: 'angry' });
    door(S, 1);
    S.put(S.me, -0.2, -19.4, 0, {}, 'cry+choco', PORCH_Y);
    const up = w('l18', 2);
    const st = T > up;
    S.put(S.pickles, PKS[0], PKS[1], -0.1, st ? { jump: 0.6 * Math.max(0, Math.sin(clamp((T - up) / 0.3) * Math.PI)), ears: 1 } : { lie: true }, st ? 'determined' : 'sleep', PORCH_Y);
    orbit(C, T, u, [PKS[0] - 1.15, 3.9, PKS[1] + 0.35], 0.3, -0.22, 6.0, 5.2, 55, 0.015);
  });
  // 51. "The cameras turned.": the TV camera swings round to us
  add(ls('l19'), 'town', DAY, (T, t, u, S, C) => {
    streetScene(S, T, { crowd: 'shock' });
    S.put(S.pickles, PKS[0], PKS[1], -0.1, { ears: 1 }, 'determined', PORCH_Y);
    const k = easeOut(clamp(t / 0.6));
    camsAt(S, PKS[0], PKS[1], k, MAYOR_G[0], MAYOR_G[1]);
    S.put(S.cameraman, 9.2, -8.6, Math.PI - 0.5 - 0.5 * k, { armR: [-3.0, 0, 0.2], armL: [-1.2, 0, -0.3] }, 'shock', 0.5);
    const c = S.streetCams[0].position;
    cam(C, T, u, [c.x - 3.2, 5.0, -16.6], [c.x - 2.9, 4.9, -16.0], [c.x, 4.2, c.z], null, 40, 0.015);
  });
  // 52. "The crowd went quiet.": from the porch, everyone frozen
  add(w('l19', 3) - 0.05, 'town', DAY, (T, t, u, S, C) => {
    streetScene(S, T, { crowd: 'shock', lean: 0.12, mface: 'shock' });
    S.crowdStreet.update(T * 0.1, { face: 'shock', lean: 0.12 });
    S.put(S.pickles, PKS[0], PKS[1], -0.1, { ears: 1 }, 'determined', PORCH_Y);
    S.put(S.me, -0.2, -19.4, 0, {}, 'shock+choco', PORCH_Y);
    cam(C, T, u, [PK[0] + 3.0, 7.4, PK[1] - 2.8], [PK[0] + 2.8, 7.2, PK[1] - 2.4], [-0.5, 2.6, -4], null, 46, 0.01);
  });
  // 53. "Nine years of silence.": down the steps, slow
  const pickPath = (s) => {           // s 0..1 from the porch to the mayor
    const P = [[PKS[0], PORCH_Y, PKS[1]], [0.7, PORCH_Y, -17.3], [0.5, 0.6, -16.5], [END[0], 0.02, END[1]]];
    const n = P.length - 1, f = clamp(s) * n, i = Math.min(n - 1, Math.floor(f)), k = f - i;
    return lerpV(P[i], P[i + 1], k);
  };
  add(w('l19', 7) - 0.05, 'town', { ...DAY, vignette: 0.3 }, (T, t, u, S, C) => {
    streetScene(S, T, { crowd: 'shock', lean: 0.1, mface: 'shock' });
    S.crowdStreet.update(T * 0.1, { face: 'shock', lean: 0.1 });
    S.put(S.me, -0.2, -19.4, 0, {}, 'shock+choco', PORCH_Y);
    const s = 0.5 * u;
    const p = pickPath(s), p2 = pickPath(s + 0.05);
    S.put(S.pickles, p[0], p[2], face(p[0], p[2], p2[0], p2[2]), { walk: T * 4.5, ears: 1 }, 'determined', p[1]);
    orbit(C, T, 0, [p[0], p[1] + 2.2, p[2]], -0.7, 0.05, 6.4, 6.4, 42, 0.012);
  });
  // 54. "He walked right up to the mayor,": over the mayor's shoulder
  add(ls('l20'), 'town', DAY, (T, t, u, S, C) => {
    streetScene(S, T, { crowd: 'shock', lean: 0.1, mface: 'nervous' });
    S.crowdStreet.update(T * 0.1, { face: 'shock', lean: 0.1 });
    S.put(S.me, -0.2, -19.4, 0, {}, 'shock+choco', PORCH_Y);
    const s = 0.5 + 0.5 * clamp(u * 1.2);
    const p = pickPath(s), p2 = pickPath(Math.min(1, s + 0.05));
    const moving = s < 0.999;
    S.put(S.pickles, p[0], p[2], moving ? face(p[0], p[2], p2[0], p2[2] + 0.001) : 0, { walk: moving ? T * 5 : null, ears: 1 }, 'determined', p[1]);
    cam(C, T, u, [2.8, 6.8, -20.6], [2.5, 6.5, -19.7], [0.6, 4.4, -12.4], null, 50, 0.015);
  });
  // 55. "looked him in the eye,": Pickles looks up ... the mayor looks down
  add(w('l20', 7) - 0.05, 'town', DAY, (T, t, u, S, C) => {
    streetScene(S, T, { crowd: 'shock', lean: 0.1, mface: 'nervous', mpose: { head: [0.35, 0, 0] } });
    S.put(S.pickles, END[0], END[1], 0, { head: [-0.45, 0, 0], ears: 1 }, 'determined', 0.02);
    const hd = wp(S.pickles.head, [0, 0.2, 0]), mh = wp(S.mayor.head, [0, 0.64, 0]);
    if (T < w('l20', 11)) orbit(C, T, u, hd, 1.2, 0.08, 3.6, 3.1, 36, 0.006);
    else orbit(C, T, u, [mh[0], mh[1], mh[2]], Math.PI + 0.25, -0.28, 3.2, 2.8, 36, 0.006);
  });
  // 56. "and said,": the beat before, side on
  const side = (C, T, u, shake = 0.006) => cam(C, T, u, [16.5, 4.4, -14.2], [15.6, 4.3, -14.2], [0.4, 3.6, -14.2], null, 42, shake);
  add(w('l20', 12) - 0.05, 'town', { ...DAY, vignette: 0.34 }, (T, t, u, S, C) => {
    streetScene(S, T, { crowd: 'shock', lean: 0.15, mface: 'nervous', mpose: { head: [0.35, 0, 0] } });
    S.crowdStreet.update(T * 0.05, { face: 'shock', lean: 0.15 });
    S.put(S.pickles, END[0], END[1], 0, { head: [-0.45, 0, 0], ears: 1 }, 'smug', 0.02);
    side(C, T, u);
  });
  // 57. "Delicious."
  add(w('c4', 0) - 0.12, 'town', DAY, (T, t, u, S, C) => {
    streetScene(S, T, { crowd: 'shock', lean: 0.15, mface: 'shock', mpose: { head: [0.35, 0, 0] } });
    const talking = T > w('c4', 0) && T < le('c4') - 0.15;
    S.put(S.pickles, END[0], END[1], 0, { head: [-0.45, 0, 0], ears: 1, wag: T * 8 }, talking ? 'talk' : T > le('c4') - 0.15 ? 'lick' : 'smug', 0.02);
    const hd = wp(S.pickles.head, [0, 0.2, 0]);
    const b = pop(T, w('c4', 0), 0.5);
    S.burst2([hd[0], hd[1] + 0.4, hd[2] - 0.5], 4 + b * 8, (1 - b) * 0.55, T * 0.3);
    S.mayor.root.visible = false;          // the mayor's point of view
    cam(C, T, u, [MAYOR_G[0], 5.1, MAYOR_G[1] - 0.1], [MAYOR_G[0], 4.9, MAYOR_G[1] - 0.4], [hd[0], hd[1] - 0.2, hd[2]], null, 60, 0.01);
  });

  // ===== THE BURP =====
  // 58. "Then he burped."
  add(ls('l21') - 0.05, 'town', DAY, (T, t, u, S, C) => {
    const bt = T - w('l21', 2);
    const hit = bt > 0.35;
    streetScene(S, T, { crowd: 'shock', lean: 0.1, mface: hit ? 'shock+choco' : 'nervous', mpose: { head: [hit ? -0.25 : 0.35, 0, 0], lean: hit ? -0.15 : 0 } });
    S.put(S.pickles, END[0], END[1], 0, { head: [-0.45, 0, 0], ears: 1 }, bt > 0 && bt < 0.6 ? 'bark' : 'happy', 0.02);
    const hd = wp(S.pickles.head);
    S.setBurp([hd[0], hd[1] - 0.2, hd[2] + 0.6], [0, 0.35, 1], bt);
    side(C, T, u, bt > 0 && bt < 0.4 ? 0.08 : 0.012);
  });
  // 59. "A big, chocolate burp.": the mayor's face; everyone laughs
  add(w('l21', 3) - 0.05, 'town', DAY, (T, t, u, S, C) => {
    streetScene(S, T, { crowd: 'laugh', mode: 'laugh', mface: 'shock+choco', mpose: { head: [-0.1, 0, 0] } });
    S.put(S.pickles, END[0], END[1], 0, { head: [-0.45, 0, 0], ears: 1, wag: T * 10 }, 'happy', 0.02);
    S.setBurp([END[0], 4.4, END[1] + 1.8], [0, 0.35, 1], 1.2 + t * 0.6);
    const mh = wp(S.mayor.head, [0, 0.5, 0]);
    orbit(C, T, u, [mh[0], mh[1] - 0.5, mh[2]], Math.PI + 0.3, 0.1, 5.2, 4.4, 42, 0.02);
  });

  // ===== GRANDMA =====
  const GM = [BOARD[0] - 3.2, BOARD[1] + 6.2];
  // 60. "Nobody had bet on delicious.": down the list — no DELICIOUS
  add(ls('l22') - 0.05, 'town', DAY, (T, t, u, S, C) => {
    squareBoard(S, T, { face: 'shock' });
    orbit(C, T, u, [BOARD[0], (ROW_Y(0) + ROW_Y(4)) / 2 - 0.6, BOARD[1]], 0.08, 0.0, 18.5, 16.5, 40, 0.01);
  });
  // 61. "Nobody, except my grandma.": she holds up her ticket
  add(w('l22', 5) - 0.05, 'town', HOT, (T, t, u, S, C) => {
    squareBoard(S, T, { face: 'shock' });
    const up = smooth(w('l22', 6), w('l22', 8) - 0.1, T);
    S.put(S.grandma, GM[0], GM[1], Math.PI * 0.05, { armL: [-0.4 - 2.2 * up, 0, -0.35 * up], armR: [-0.3, 0, 0.1] }, up > 0.5 ? 'proud' : 'smile');
    S.ticket.visible = true; S.ticket.rotation.x = 0.4 + 2.2 * up; S.ticket.position.y = -2.75;
    S.put(S.pickles, GM[0] + 3.4, GM[1] + 0.6, -0.3, { sit: true, wag: T * 8 }, 'happy');
    if (T < w('l22', 8)) orbit(C, T, u * 1.6, [GM[0] + 1.2, 4.2, GM[1]], 0.12, 0.06, 8.4, 7.4, 42, 0.015);
    else {
      const tk = wp(S.ticket);
      const b = pop(T, w('l22', 8), 0.4);
      S.burst([tk[0], tk[1], tk[2] + 0.3], 1.5 + b * 3, (1 - b) * 0.8, T);
      orbit(C, T, 0, [tk[0], tk[1] - 0.2, tk[2]], 0.05, 0.05, 3.6, 3.6, 40, 0.01);
    }
  });
  // 62. "She won six hundred dollars.": money rain
  add(ls('l23') - 0.05, 'town', HOT, (T, t, u, S, C) => {
    squareBoard(S, T, { mode: 'clap', face: 'starry' });
    const fan = Math.sin(T * 9) * 0.3;
    S.put(S.grandma, GM[0], GM[1], 0.1, { armR: [-2.4 + fan, 0, 0.4], armL: [-2.6 - fan, 0, -0.4], bob: Math.abs(Math.sin(T * 6)) * 0.3 }, 'winkGrin');
    S.cash.visible = true;
    S.put(S.pickles, GM[0] + 3.4, GM[1] + 0.6, -0.3, { jump: Math.abs(Math.sin(T * 6)) * 0.5, wag: T * 12 }, 'happy');
    S.setMoney([GM[0], 0, GM[1] - 4], t, 14, 14);
    orbit(C, T, u, [GM[0] + 1.4, 4.4, GM[1]], 0.1, 0.08, 11, 9.5, 44, 0.02);
  });
  // 63. "Which is weird. Because why were": me, thinking
  add(ls('l24'), 'town', DAY, (T, t, u, S, C) => {
    squareBoard(S, T, { mode: 'clap', face: 'happy' });
    S.setMoney([GM[0], 0, GM[1] - 4], 2.0 + t, 14, 14);
    S.put(S.me, GM[0] + 7.5, GM[1] + 4.5, -2.2, { armR: [-2.2, 0, 0.75], armL: [-0.9, 0, -0.4], head: [0.05, 0, 0.15] }, 'serious');
    const hd = wp(S.me.head);
    cam(C, T, u, [hd[0] - 1.2, hd[1] + 0.2, hd[2] - 4.8], [hd[0] - 1.0, hd[1] + 0.1, hd[2] - 3.8], hd, null, 40, 0.01);
  });
  // 64. "her slippers covered in chocolate?": tilt down to the slippers
  add(w('l24', 4) - 0.05, 'town', DAY, (T, t, u, S, C) => {
    squareBoard(S, T, { mode: 'clap', face: 'happy' });
    S.slipperChoc.forEach((g) => { g.visible = true; });
    S.put(S.grandma, GM[0], GM[1], 0.1, { armR: [-1.4, 0, 0.2] }, 'smile');
    S.cash.visible = true;
    const k = smooth(w('l24', 5) - 0.1, w('l24', 7) + 0.25, T);
    cam(C, T, 0, [GM[0] + 0.6, lerp(5.6, 1.4, k), GM[1] + lerp(6.5, 4.6, k)], null, [GM[0], lerp(5.2, 0.4, k), GM[1]], null, lerp(44, 34, k), 0.008);
  });
  // 65. "Grandma just winked."
  add(ls('l25'), 'town', DAY, (T, t, u, S, C) => {
    squareBoard(S, T, { face: 'happy' });
    S.slipperChoc.forEach((g) => { g.visible = true; });
    const wink = T > w('l25', 2) - 0.05 && T < w('l25', 3) - 0.05;
    S.put(S.grandma, GM[0], GM[1], 0.1, { armR: [-0.4, 0, 0.1] }, wink ? 'wink' : 'smile');
    S.cash.visible = true;
    const hd = wp(S.grandma.head);
    orbit(C, T, u, [hd[0], hd[1] + 0.4, hd[2]], 0.1, 0.04, 3.6, 3.2, 38, 0.008);
  });
  // 66. "And so did Pickles."
  add(w('l25', 3) - 0.05, 'town', DAY, (T, t, u, S, C) => {
    squareBoard(S, T, { face: 'happy' });
    const wink = T > w('l25', 6) - 0.05 && T < w('l25', 6) + 0.7;
    S.put(S.pickles, GM[0] + 3.4, GM[1] + 0.6, -0.3, { sit: true, wag: T * 8 }, wink ? 'wink' : 'smug');
    const hd = wp(S.pickles.head);
    orbit(C, T, u, [hd[0], hd[1] + 0.1, hd[2]], -0.2, 0.04, 4.6, 4.0, 38, 0.008);
  });
  // 67. the end: grandma and Pickles stroll towards us, rich, chocolate on her slippers
  add(le('l25') + 0.1, 'town', HOT, (T, t, u, S, C) => {
    town(S, T, [GM[0], GM[1] + 12]);
    S.slipperChoc.forEach((g) => { g.visible = true; });
    const z = GM[1] + 2 + t * 2.4;
    S.put(S.grandma, GM[0] - 1.2, z, 0, { walk: T * 6, armR: [-0.5, 0, 0.1] }, 'winkGrin');
    S.cash.visible = true;
    S.put(S.pickles, GM[0] + 2.2, z + 0.4, 0, { walk: T * 7, wag: T * 10 }, 'happy');
    cam(C, T, 0, [GM[0] + 0.2, 4.2 + t * 0.6, z + 15 + t * 0.6], null, [GM[0] + 0.2, 3.0, z], null, 44, 0.02);
  });

  // pets and owners out on the street (hook shots)
  function walkers(S, T) {
    const a = (T * 2.6) % 60;
    S.put(S.neigh[0], -52 - a * 0.2, -9.4, -Math.PI / 2, { walk: T * 7 }, 'happy', 0.5);
    S.put(S.dogA, -55 - a * 0.2, -8.2, -Math.PI / 2, { walk: T * 9, wag: T * 9 }, 'happy', 0.5);
    S.put(S.neigh[2], -70 + T * 1.6, 9.4, Math.PI / 2, { walk: T * 7 }, 'smile', 0.5);
    S.put(S.dogB, -67 + T * 1.6, 8.4, Math.PI / 2, { walk: T * 9, wag: T * 9 }, 'happy', 0.5);
    S.put(S.catA, -72, -12.4, 0.4, { sit: true }, 'smug', 2.6);
    S.put(S.neigh[3], -40, -10, 0.2, { armR: [-0.6, 0, 0] }, 'happy', 0.5);
    S.put(S.catB, -38, -9.0, -0.6, { walk: T * 5 }, 'neutral', 0.5);
  }

  shots.sort((a, b) => a.start - b.start);
  return { shots };
}
