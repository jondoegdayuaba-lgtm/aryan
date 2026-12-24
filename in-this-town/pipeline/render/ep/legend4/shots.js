// Shot list for "Town Legends #4: The Clock That's Always Early": a storyteller's New Year's Eve legend. A white winter
// day in the square (the tower, the clock fixers), a blue dusk (the padlocked back door, Leo), New Year's Eve night (the
// crowd, the spiral stairs, the clock room behind the glowing face, Mrs. Hale), a sepia flashback (Arthur), the run down
// the stairs, the bells and the fireworks, and the clock now two minutes fast.
// Filmic grade, film grain, name chips, the step counter, the countdown, an end card.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1, rng } from '/src/lib.js';
import { makeTown, TW, TW_S, CY, CR, ROOM, RF, RFY, RFR, STAIRS, STEP_H } from './sets.js';

export const makers = { town: () => makeTown() };
export const captionStyle = { size: 88, weight: 900, stroke: 0.16, shadow: 0.55, y: 0.73, color: '#ffffff', voiceColor: '#ffd780', voiceScale: 1.15 };
export const style = { roblox: true };

const EXTRA = [];
let END = 0, STEPS = null, COUNT = null;

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s, le = (id) => line(id).e, w = (id, i) => line(id).words[i].s;
  const shots = [];
  const add = (start, fx, run, x2 = null) => { EXTRA[shots.length] = x2; shots.push({ start, set: 'town', fx, run: (T, t, u, S, C, f) => { run(T, t, u, S, C, f); S.snowLayout(C); } }); };
  const cam = (C, T, u, a, b, la, lb, fov = 42, shake = 0.02, e = ease) => {
    const k = e(clamp(u)); const p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    C.position.set(p[0] + noise1(T * 0.9, 1) * shake, p[1] + noise1(T * 0.8, 2) * shake, p[2] + noise1(T * 0.7, 3) * shake);
    C.up.set(0, 1, 0); C.lookAt(l[0] + noise1(T * 0.6, 4) * shake * 0.6, l[1] + noise1(T * 0.5, 5) * shake * 0.6, l[2]);
    C.fov = fov; C.near = 0.1; C.far = 5000; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
  };
  const face = (from, to) => Math.atan2(to[0] - from[0], to[1] - from[1]);
  const headOf = (c) => { c.root.updateMatrixWorld(true); const m = new THREE.Vector3(); c.head.getWorldPosition(m); m.y += 0.6 * c.root.scale.y; return m; };
  const aim = (C, T, c, off, lo = [0, -0.2, 0], fov = 40, shake = 0.012) => {
    const h = headOf(c);
    C.position.set(h.x + off[0] + noise1(T * 0.9, 1) * shake, h.y + off[1] + noise1(T * 0.8, 2) * shake, h.z + off[2]); C.up.set(0, 1, 0);
    C.lookAt(h.x + lo[0], h.y + lo[1], h.z + lo[2]); C.fov = fov; C.near = 0.1; C.far = 5000; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
  };
  // over the shoulder: the camera beyond the front head, on the line from the back head; look between them (mix 1 = the back head)
  const ots = (C, T, front, back, dist, side, up, mix, fov, shake = 0.01) => {
    const f = headOf(front), b = headOf(back); const d = f.clone().sub(b); d.y = 0; d.normalize();
    const pr = new THREE.Vector3(-d.z, 0, d.x);
    const p = f.clone().addScaledVector(d, dist).addScaledVector(pr, side); p.y += up;
    C.position.set(p.x + noise1(T * 0.9, 1) * shake, p.y + noise1(T * 0.8, 2) * shake, p.z); C.up.set(0, 1, 0); C.lookAt(f.clone().lerp(b, mix));
    C.fov = fov; C.near = 0.1; C.far = 5000; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
  };
  const DAY = { exposure: 1.0, bloom: [0.28, 0.5, 0.88], vignette: 0.4, sat: 1.05, sepia: 0.06 };
  const DUSK = { exposure: 1.15, bloom: [0.42, 0.5, 0.82], vignette: 0.45, sat: 1.08, sepia: 0.0 };
  const NIGHT = { exposure: 1.3, bloom: [0.55, 0.5, 0.78], vignette: 0.5, sat: 1.08, sepia: 0.0 };
  const ROOMFX = { exposure: 0.92, bloom: [0.4, 0.5, 0.85], vignette: 0.55, sat: 1.05, sepia: 0.04 };
  const PAST = { exposure: 0.86, bloom: [0.38, 0.5, 0.85], vignette: 0.7, sat: 0.55, sepia: 0.85 };
  const town = (S, T, m, c, snow = true, size = [44, 26, 44]) => { S.reset(m); S.sunAt(c[0], c[2], 0.6); S.snowfall(c, T, size, snow); };
  // inside the tower: the night set-up, the sun and sky light turned down (the walls and the ceiling are open planes)
  const inside = (S, T, where) => { S.reset('night'); S.chairG.visible = true; S.sun.intensity = 0.05; S.hemi.intensity = 0.35; S.sunAt(where[0], where[1], 0.6); };
  const R = (x, y, z) => [ROOM[0] + x, y, ROOM[1] + z];   // a point in the clock room
  const RV = (x, y, z) => new THREE.Vector3(ROOM[0] + x, y, ROOM[1] + z);
  const FZ = TW[1] + TW_S / 2;                             // the tower's front face
  // the crowd in the square, facing the tower (cheer 0..1 raises the arms), with a little life
  const CPOS = [[-9, 4], [-6.2, 7.5], [-3.4, 3.2], [3.2, 3.6], [6.0, 7.2], [9.2, 4.4], [-7.6, 12], [-2.6, 9.6], [2.2, 10.4], [7.2, 12.6], [-0.4, 14.5], [4.4, 15.6]];
  const crowd = (S, T, cheer = 0, skip = [], camXZ = null) => {
    S.crowd.forEach((c, i) => {
      if (skip.includes(i)) return;
      const [x, z] = CPOS[i];
      if (camXZ && Math.hypot(x - camXZ[0], z - camXZ[1]) < 6) return; const b = Math.sin(T * (2.2 + i * 0.13) + i) * 0.5 + 0.5;
      const up = cheer * (0.75 + 0.25 * Math.sin(T * 7 + i * 1.7));
      S.put(c, x + Math.sin(i * 3.1) * 0.3, z, face([x, z], [TW[0] * 0.3 + x * 0.6, FZ]) + Math.sin(T * 0.4 + i) * 0.12,
        { armL: [lerp(-0.1, -2.8, up), 0, lerp(0.05, -0.35, up)], armR: [lerp(-0.1 - b * 0.1, -2.8, up), 0, lerp(-0.05, 0.35, up)], head: [-0.25 - up * 0.15, 0, 0], bob: cheer * Math.abs(Math.sin(T * 6 + i)) * 0.25 },
        cheer > 0.5 ? (i % 3 ? 'hugeGrin' : 'laugh') : (i % 2 ? 'smile' : 'happy'));
    });
  };

  // ===== THE LEGEND =====
  // 1. "In this town, the clock tower is always...": up from the snowy square to the old clock tower
  add(0, DAY, (T, t, u, S, C) => {
    town(S, T, 'day', [0, 8, 6]);
    S.setTime(3, 14);
    for (const [i, x0, z0, d] of [[1, -16, 12, 1], [3, 14, 16, -1], [8, -4, 22, 1]]) { const x = x0 + d * T * 2.2; S.put(S.crowd[i], x, z0, d > 0 ? Math.PI / 2 : -Math.PI / 2, { walk: T * 6, walkAmp: 0.5 }, 'smile'); }
    cam(C, T, u, [5, 5, 68], [1.6, 15, 22], [0, 12, -8], [0, 22, -12], 42, 0.03);
  }, { chip: true });
  // 2. "...exactly one minute fast.": the face; the minute hand jumps on, a minute ahead
  const tTick1 = w('n01', 10);
  add(w('n01', 4) - 0.1, DAY, (T, t, u, S, C) => {
    town(S, T, 'day', [0, 24, -6]);
    const j = smooth(tTick1, tTick1 + 0.12, T); S.setTime(3, 14 + j + Math.sin(clamp((T - tTick1) / 0.4) * Math.PI) * 0.06 * (T > tTick1 ? 1 : 0));
    cam(C, T, u, [2.4, 22.5, 4], [1.0, 24.6, -1.5], [0, 25.2, FZ], [0, 25.5, FZ], 40, 0.012);
  }, { time: { text: '⏱ ALWAYS 1 MINUTE FAST', t0: w('n01', 9) - 0.05 } });
  // 3. "Clock fixers came from three different cities to fix it.": three fixers, a ladder up to the face
  add(ls('n02') - 0.1, DAY, (T, t, u, S, C) => {
    town(S, T, 'day', [0, 10, -6]);
    S.setTime(3, 15);
    S.ladder.visible = true; S.ladder.position.set(2.6, 0, FZ + 2.6); S.ladder.rotation.set(-0.12, 0, 0);
    S.put(S.fix[0], 2.6, FZ + 1.3, Math.PI, { armL: [-2.6, 0, 0.2], armR: [-2.3 + Math.sin(T * 8) * 0.2, 0, -0.2], legL: [-0.3, 0, 0] }, 'determined', 15.6);
    S.put(S.fix[1], -1.6, FZ + 5.2, face([-1.6, FZ + 5.2], [1, FZ]), { armL: [-0.6, 0, 0.1], armR: [-0.3, 0, -0.1], head: [-0.4, 0, 0] }, 'serious');
    S.put(S.fix[2], 5.4, FZ + 5.8, face([5.4, FZ + 5.8], [2, FZ]), { armL: [-1.2, 0, 0.6], armR: [-0.2, 0, -0.1], head: [-0.45, 0, 0] }, 'stare');
    S.toolbox[0].visible = true; S.toolbox[0].position.set(0.2, 0.35, FZ + 4.6);
    S.toolbox[1].visible = true; S.toolbox[1].position.set(4.2, 0.35, FZ + 5.0); S.toolbox[1].rotation.y = 0.4;
    S.toolbox[2].visible = true; { const h = S.hand(S.fix[1], true); S.toolbox[2].position.set(h.x, h.y - 0.4, h.z); S.toolbox[2].rotation.y = 0.3; }
    cam(C, T, u, [9.5, 3.0, FZ + 17], [7.5, 4.5, FZ + 14], [1.5, 9.5, FZ], [1.5, 12.5, FZ], 42, 0.012);
  }, { time: { text: '🔧 3 CLOCK FIXERS · 3 CITIES', t0: w('n02', 3) - 0.05 } });
  // 4. "And every next morning, it was fast again.": they look up; the hand jumps a minute on
  const tTick2 = w('n02', 16);
  add(w('n02', 10) - 0.1, DAY, (T, t, u, S, C) => {
    town(S, T, 'day', [0, 10, -4]);
    const j = smooth(tTick2, tTick2 + 0.12, T); S.setTime(8, 1 + j);
    const sh = T > tTick2 + 0.15;
    S.put(S.fix[0], -2.0, FZ + 6.5, Math.PI + 0.2, { armR: sh ? [-2.8, 0, -0.5] : [-0.3, 0, -0.1], armL: [-0.2, 0, 0.1], head: [-0.55, 0, 0.1] }, sh ? 'shock' : 'neutral');
    S.put(S.fix[1], 0.4, FZ + 7.4, Math.PI, { armL: sh ? [-2.2, 0, -0.9] : [-0.2, 0, 0.1], armR: [-0.2, 0, -0.1], head: [-0.6, 0, -0.1] }, sh ? 'annoyed' : 'neutral');
    S.put(S.fix[2], 2.8, FZ + 6.6, Math.PI - 0.2, { armL: [-0.3, 0, 0.1], armR: sh ? [-2.4, 0, 0.6] : [-0.3, 0, -0.1], head: [-0.55, 0, 0] }, sh ? 'gasp' : 'neutral');
    cam(C, T, u, [0.6, 4.6, FZ + 13.5], [0.5, 5.6, FZ + 12.6], [0.3, 14, FZ], [0.3, 15.5, FZ], 44, 0.01);
  }, { time: { text: '☀️ THE NEXT MORNING', t0: w('n02', 10) } });
  // 5. "The tower had been locked for years.": the back door, chained and padlocked, snow against it
  add(ls('n03') - 0.1, DUSK, (T, t, u, S, C) => {
    town(S, T, 'dusk', [0, 3, -24], true, [20, 14, 20]);
    S.setTime(5, 1);
    cam(C, T, u, [3.4, 3.6, TW[1] - 13], [1.2, 2.9, TW[1] - 8.2], [0, 2.6, TW[1] - 4.6], [0, 2.5, TW[1] - 4.6], 40, 0.012);
  }, { time: { text: '🔒 LOCKED FOR YEARS', t0: w('n03', 4) - 0.05 } });
  // 6. "So people said the clock was winding itself.": two kids whisper and point at the glowing face
  const tTick3 = w('n03', 13);
  add(w('n03', 7) - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [0, 10, 4]);
    const j = smooth(tTick3, tTick3 + 0.12, T); S.setTime(9, 33 + j);
    S.put(S.kidA, -1.3, 11.6, Math.PI + 0.25, { armR: [-0.9, 0, 0.35], armL: [-2.5, 0, -0.1], head: [-0.4, 0.4, 0] }, 'scared');
    S.put(S.kidB, 0.9, 12.0, Math.PI - 0.15, { armR: [-2.7, 0, -0.1], armL: [-0.2, 0, 0.1], head: [-0.5, -0.2, 0] }, T > tTick3 + 0.1 ? 'shock' : 'gasp');
    cam(C, T, u, [-0.6, 3.4, 19.5], [-0.5, 3.6, 18.6], [0, 11.0, FZ], [0, 12.0, FZ], 50, 0.012);
  });
  // 7. "Leo, who was ten, did not believe in clocks that wind themselves.": Leo, arms folded, unimpressed
  add(ls('n04') - 0.1, DUSK, (T, t, u, S, C) => {
    town(S, T, 'dusk', [0, 6, 8]);
    S.setTime(5, 41);
    const roll = smooth(w('n04', 8), w('n04', 8) + 0.4, T);
    S.put(S.leo, 0, 6.5, 0.15, { armL: [-1.57, 0, 1.15], armR: [-1.45, 0, -1.15], head: [lerp(0, -0.25, roll), lerp(0, 0.25, roll), lerp(0, 0.12, roll)] }, roll > 0.5 ? 'annoyed' : 'smug');
    aim(C, T, S.leo, lerpV([1.2, 0.3, 8.6], [1.0, 0.2, 7.2], ease(u)), [0, -1.3, 0], 40);
  }, { name: { text: 'LEO · AGE 10', t0: ls('n04') + 0.1, y: 0.14 } });
  // 8. "So on New Year's Eve, while the whole town was in the square,": the party: lights, the crowd, the glowing tower
  add(ls('n05') - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [0, 10, 6], true, [60, 30, 60]);
    S.setTime(11, 50);
    crowd(S, T, 0.15);
    cam(C, T, u, [0, 14, 52], [0, 11, 40], [0, 12, -6], [0, 13, -8], 42, 0.02);
  }, { time: { text: "🎆 NEW YEAR'S EVE · 11:50 PM", t0: ls('n05') + 0.05 } });
  // 9. "he climbed the back stairs.": round the back: the padlock hangs open; Leo slips in
  const tIn = w('n05', 14);
  add(w('n05', 13) - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [0, 3, -24], true, [22, 14, 22]);
    S.setTime(11, 51);
    S.chain.visible = false; S.lock.rotation.z = 0.5; S.lock.position.set(0.55, 2.2, 0.55); S.shackle.position.y = 0.48;
    const op = smooth(tIn + 0.1, tIn + 0.6, T); S.backDoorLeaf.rotation.y = -1.4 * op;
    const k = smooth(ls('n05') + 0.0, tIn + 0.9, T);
    const p = lerpV([-3.6, TW[1] - 9.5], [0.2, TW[1] - 4.2], k);
    S.put(S.leo, p[0], p[1], face(p, [0.2, TW[1]]), { walk: k < 1 ? T * 7 : null, walkAmp: 0.6 * (1 - k * 0.5), lean: 0.12 }, 'determined');
    cam(C, T, u, [-5.4, 3.6, TW[1] - 15], [-4.6, 3.8, TW[1] - 13.5], [-0.6, 3.2, TW[1] - 5], [0, 3.3, TW[1] - 5], 46, 0.012);
  });
  // 10. "All two hundred of them.": round and round, up the spiral stairs; the step counter runs up
  const tSt0 = w('n05', 18) - 0.1, tSt1 = ls('n06') - 0.1;
  STEPS = { t0: tSt0 + 0.15, t1: tSt1 };
  add(tSt0, NIGHT, (T, t, u, S, C) => {
    inside(S, T, STAIRS);
    const k = 20 + (T - tSt0) * 6.5;
    const p = S.stairAt(k);
    S.put(S.leo, p.x, p.z, S.stairFace(k), { walk: T * 9, walkAmp: 0.85, lean: 0.28, armL: [-0.6 + Math.sin(T * 9) * 0.5, 0, 0], armR: [-0.6 - Math.sin(T * 9) * 0.5, 0, 0] }, 'determined', p.y);
    const c = new THREE.Vector3(STAIRS[0] + 0.3, p.y - 5.5, STAIRS[1] - 0.2);
    S.stairFill.intensity = 40; S.stairFill.position.set(0, p.y + 1.5, 0);
    const h = headOf(S.leo);
    C.position.copy(c); C.up.set(0, 1, 0); C.lookAt(h.x * 0.55 + STAIRS[0] * 0.45, h.y + 3.0, h.z * 0.55 + STAIRS[1] * 0.45); C.fov = 64; C.near = 0.1; C.far = 5000; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
  }, { steps: true });
  // 11. "At the very top, behind the giant glowing clock face,": the clock room: gears, the pendulum, the glowing face
  add(ls('n06') - 0.1, ROOMFX, (T, t, u, S, C) => {
    inside(S, T, ROOM); S.tickRoom(T);
    S.setTime(11, 58);
    const k = smooth(ls('n06'), ls('n06') + 1.6, T);
    const p = lerpV([-4.3, 4.3], [-2.2, 1.0], k);
    S.put(S.leo, p[0] + ROOM[0], p[1] + ROOM[1], face(p, [0, RF]), { walk: k < 1 ? T * 6 : null, walkAmp: 0.4, head: [-0.3, 0, 0] }, 'starry', lerp(-1.2, 0, smooth(0, 0.4, k)));
    cam(C, T, u, R(1.6, 3.6, -6.6), R(1.2, 4.0, -6.2), R(-1.6, 4.4, 3.0), R(-1.3, 4.8, 3.4), 62, 0.01);
  });
  // 12. "...something went click.": the big iron setting hand jumps on a minute; something long pushes it
  const tClick = w('n06', 12);
  add(w('n06', 10) - 0.15, ROOMFX, (T, t, u, S, C) => {
    inside(S, T, ROOM); S.tickRoom(T);
    const j = smooth(tClick, tClick + 0.1, T); S.setTime(11, 58 + j);
    const tip = S.inTip(0.8); const from = RV(1.9, 6.2, 4.6);
    const push = smooth(tClick - 0.5, tClick, T) - smooth(tClick + 0.3, tClick + 0.8, T) * 0.6;
    const end = from.clone().lerp(tip, 0.55 + 0.45 * push);
    S.caneAt(end.clone().sub(end.clone().sub(from).normalize().multiplyScalar(4.2)).add(new THREE.Vector3(0, 0, 0)), end.clone().sub(from), 4.2);
    cam(C, T, u, R(-1.6, 7.6, 2.4), R(-1.3, 7.9, 2.9), R(0, 8.8, RF - 0.4), null, 38, 0.006);
  });
  // 13. "It was Mrs. Hale, the old clockmaker's wife, pushing the big hand forward with her cane.": in silhouette against the face
  add(ls('n07') - 0.1, ROOMFX, (T, t, u, S, C) => {
    inside(S, T, ROOM); S.tickRoom(T);
    const push = smooth(w('n07', 8), w('n07', 11), T);
    S.setTime(11, 59 + push * 0.0);
    const hp = [1.7, 3.6];
    S.put(S.hale, hp[0] + ROOM[0], hp[1] + ROOM[1], face(hp, [0.4, RF]), { armR: [-2.7, 0, 0.1], armL: [-0.4, 0, 0.15], head: [-0.4, 0, 0] }, 'determined');
    const h = S.hand(S.hale, true), tip = S.inTip(0.82);
    S.caneAt(h, tip.clone().sub(h), h.distanceTo(tip));
    S.put(S.leo, ROOM[0] - 2.2, ROOM[1] + 1.0, face([-2.2, 1.0], hp), { head: [-0.1, 0, 0] }, 'shock');
    cam(C, T, u, R(0.4, 3.6, -4.6), R(0.6, 3.7, -3.8), R(1.4, 5.0, 5.0), R(1.4, 5.2, 5.0), 50, 0.008);
  }, { name: { text: "MRS. HALE · THE CLOCKMAKER'S WIFE", t0: w('n07', 3), y: 0.14 } });
  // 14. "Mrs. Hale?!": Leo, lit by the glow of the face
  add(ls('l1') - 0.1, ROOMFX, (T, t, u, S, C) => {
    inside(S, T, ROOM); S.tickRoom(T); S.setTime(11, 59);
    S.put(S.leo, ROOM[0] - 2.2, ROOM[1] + 1.0, face([-2.2, 1.0], [1.7, 3.6]), { armL: [-1.4, 0, -0.5], armR: [-1.4, 0, 0.5], head: [0.05, 0, 0] }, 'shock');
    S.put(S.hale, ROOM[0] + 1.7, ROOM[1] + 3.6, face([1.7, 3.6], [-2.2, 1.0]), {}, 'neutral');
    const h = headOf(S.leo), d = headOf(S.hale).sub(h).setY(0).normalize();
    const p = h.clone().addScaledVector(d, 3.7).add(new THREE.Vector3(-d.z * 0.6, -0.1, d.x * 0.6));
    C.position.copy(p); C.up.set(0, 1, 0); C.lookAt(h.x, h.y - 0.3, h.z); C.fov = 40; C.near = 0.1; C.far = 5000; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
  });
  // 15. "She didn't even look surprised. Just like she'd been waiting for someone to ask.": she turns and smiles
  add(ls('n08') - 0.1, ROOMFX, (T, t, u, S, C) => {
    inside(S, T, ROOM); S.tickRoom(T); S.setTime(11, 59);
    const tr = smooth(ls('n08'), ls('n08') + 0.8, T);
    const hp = [1.7, 3.6];
    S.put(S.hale, hp[0] + ROOM[0], hp[1] + ROOM[1], lerp(face(hp, [0.4, RF]), face(hp, [-2.2, 1.0]), tr), { armR: [-0.35, 0, -0.1], armL: [-0.2, 0, 0.1], head: [0.05, 0, 0.08 * tr] }, tr > 0.6 ? 'smile' : 'neutral');
    { const h = S.hand(S.hale, true); S.caneAt(h.clone().add(new THREE.Vector3(0, 0.15, 0)), new THREE.Vector3(0.05, -1, 0.05), 3.6); }
    S.put(S.leo, ROOM[0] - 2.2, ROOM[1] + 1.0, face([-2.2, 1.0], hp), { armL: [-0.3, 0, 0.1], armR: [-0.3, 0, -0.1] }, 'stare');
    ots(C, T, S.leo, S.hale, 3.4, 2.3, 0.5, 0.85, 44);
  });
  // 16. "My Arthur was late for everything.": the photo by the window: the two of them, New Year's Eve, fireworks
  add(ls('h1') - 0.1, ROOMFX, (T, t, u, S, C) => {
    inside(S, T, ROOM); S.tickRoom(T); S.setTime(11, 59);
    cam(C, T, u, R(RF - 4.2, 6.0, -1.2), R(RF - 2.7, 6.15, -2.1), R(RF - 0.16, 6.2, -2.4), null, 40, 0.006);
  }, { name: { text: 'ARTHUR · THE CLOCKMAKER', t0: w('h1', 1), y: 0.14 } });
  // 17. "So he set this clock one minute fast,": long ago (sepia): Arthur on the stool pushes the big hand; she laughs
  add(w('h1', 6) - 0.1, PAST, (T, t, u, S, C) => {
    inside(S, T, ROOM); S.tickRoom(T);
    const push = smooth(w('h1', 10), w('h1', 13), T); S.setTime(11, 58 + push);
    S.stool.visible = true; S.stool.position.set(ROOM[0] + 0.6, 0, ROOM[1] + 5.0);
    S.put(S.arthur, ROOM[0] + 0.6, ROOM[1] + 5.0, Math.PI + 0.25, { armR: [-2.9, 0, 0.25], armL: [-2.6, 0, -0.1], head: [-0.35, 0, 0] }, 'grin', 1.4);
    S.put(S.hale, ROOM[0] + 2.6, ROOM[1] + 4.4, face([2.6, 4.4], [0.6, 5.0]), { armL: [-1.2, 0, 0.6], armR: [-1.3, 0, -0.5], head: [-0.15, 0.1, 0.08] }, 'laugh');
    cam(C, T, u, R(-2.8, 4.6, -2.6), R(-2.5, 4.9, -2.0), R(0.9, 6.4, 5.0), R(0.9, 6.7, 5.0), 50, 0.008);
  }, { time: { text: '📷 LONG AGO', t0: w('h1', 6) } });
  // 18. "so he'd never miss midnight with me.": long ago: the two of them dancing in the square at midnight, fireworks
  const tPast = w('h1', 14) - 0.1;
  add(tPast, PAST, (T, t, u, S, C) => {
    town(S, T, 'night', [0, 10, 4], true);
    S.setTime(12, 0);
    const ap = [0.85, 6.2], hp = [-0.75, 6.3];
    S.put(S.arthur, ap[0], ap[1], Math.PI - 0.08, { armR: [-0.3, 0, 0.1], armL: [-0.9, 0, -1.25], head: [-0.35, 0, -0.1] }, 'hugeGrin');
    S.put(S.hale, hp[0], hp[1], Math.PI + 0.1, { armR: [-0.7, 0, 0.9], armL: [-0.3, 0, 0.1], head: [-0.3, 0, 0.25] }, 'laugh');
    crowd(S, T, 0.8, [2, 3, 7, 8, 10, 11]);
    S.fireworks(T, tPast - 0.6, true);
    cam(C, T, u, [0.6, 3.6, 13.8], [0.4, 4.0, 12.4], [0, 5.6, -2], [0, 8.0, -6], 46, 0.012);
  });
  // 19. "I still keep it fast.": Mrs. Hale, a hand on the big gear, the dial's glow on her
  add(ls('h2') - 0.1, ROOMFX, (T, t, u, S, C) => {
    inside(S, T, ROOM); S.tickRoom(T); S.setTime(11, 59);
    const hp = [-3.4, -0.2];
    S.put(S.hale, hp[0] + ROOM[0], hp[1] + ROOM[1], 0.5, { armL: [-0.5, 0, -1.25], armR: [-0.3, 0, -0.1], head: [-0.05, -0.3, 0.08] }, 'sweet');
    { const h = S.hand(S.hale, true); S.caneAt(h.clone().add(new THREE.Vector3(0, 0.15, 0)), new THREE.Vector3(0.05, -1, 0), 3.6); }
    aim(C, T, S.hale, lerpV([2.6, 0.5, 6.4], [2.2, 0.4, 5.6], ease(u)), [-0.9, -1.1, -0.5], 46);
  });
  // 20. "So nobody in this town misses midnight with the people they love.": from the tower, down on the square
  add(w('h2', 5) - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [0, 8, 6], true, [50, 30, 50]);
    S.setTime(11, 59);
    crowd(S, T, 0.1, [0, 1, 2, 3, 4, 7, 8, 10, 11]);
    // families together: a mum with her boy, a couple arm in arm, a grandad and a girl
    const F = [[-2.2, 12.4], [0.9, 13.8]];
    S.put(S.crowd[0], F[0][0], F[0][1], Math.PI + 0.3, { armR: [-0.5, 0, 0.6], head: [0.1, -0.5, 0] }, 'sweet');
    S.put(S.crowd[4], F[0][0] + 1.4, F[0][1] + 0.3, Math.PI - 0.2, { armL: [-0.6, 0, -0.6], head: [0.0, 0.5, 0] }, 'hugeGrin');
    S.put(S.crowd[1], F[1][0], F[1][1], Math.PI + 0.25, { armR: [-0.4, 0, 0.9], head: [0.05, -0.4, 0] }, 'smile');
    S.put(S.crowd[3], F[1][0] + 1.5, F[1][1] - 0.2, Math.PI - 0.25, { armL: [-0.4, 0, -0.9], head: [0.05, 0.4, 0] }, 'sweet');
    S.put(S.crowd[5], -1.4, 9.4, Math.PI + 0.5, { armR: [-0.5, 0, 0.5] }, 'smile');
    S.put(S.crowd[10], -0.1, 9.8, Math.PI + 0.2, { armL: [-0.5, 0, -0.5], head: [-0.1, 0.4, 0] }, 'happy');
    cam(C, T, u, [-0.3, 5.0, -3.0], [-0.3, 5.0, -1.8], [-0.5, 3.8, 12.5], null, 48, 0.012);
  });
  // 21. "Leo looked down. The whole town was in the square.": at the little side window
  add(ls('n09') - 0.1, ROOMFX, (T, t, u, S, C) => {
    inside(S, T, ROOM); S.tickRoom(T); S.setTime(11, 59);
    S.put(S.leo, ROOM[0] + RF - 1.3, ROOM[1] + 3.6, Math.PI / 2, { armL: [-1.25, 0, 0.35], armR: [-1.25, 0, -0.35], head: [0.25, 0, 0] }, 'stare');
    S.chairG.visible = false;
    aim(C, T, S.leo, lerpV([-2.6, 0.8, -7.4], [-2.3, 0.7, -6.6], ease(u)), [0.9, -1.1, 0], 44, 0.006);
  });
  add(w('n09', 3) - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [0, 8, 6], true, [50, 30, 50]);
    S.setTime(11, 59);
    crowd(S, T, 0.15);
    cam(C, T, u, [0.5, 26, FZ + 2.0], [0.3, 25, FZ + 3.0], [0, 0, 6], [0, 0.5, 8], 46, 0.008);
  });
  // 22. "And Mrs. Hale was up here, all by herself.": in her chair, small against the huge glowing face
  add(w('n09', 10) - 0.1, ROOMFX, (T, t, u, S, C) => {
    inside(S, T, ROOM); S.tickRoom(T); S.setTime(11, 59);
    S.put(S.hale, ROOM[0] + 3.4, ROOM[1] + 1.0, -Math.PI / 2.3, { sit: true, armL: [-0.7, 0, 0.1], armR: [-0.7, 0, -0.1], head: [0.3, 0, 0] }, 'neutral', -0.25);
    { const h = S.hand(S.hale, true); S.caneAt(h.clone().add(new THREE.Vector3(0, 0.1, 0)), new THREE.Vector3(-0.3, -1, 0.1), 3.6); }
    cam(C, T, u, R(-2.2, 4.8, -5.6), R(-3.2, 5.4, -6.4), R(3.0, 3.4, 1.2), R(2.8, 3.8, 1.8), 48, 0.006);
  });
  // 23. "Come on! We've still got one minute!": Leo takes her hand
  add(ls('l2') - 0.1, ROOMFX, (T, t, u, S, C) => {
    inside(S, T, ROOM); S.tickRoom(T); S.setTime(11, 59);
    const st = smooth(w('l2', 2), w('l2', 5), T);
    S.put(S.hale, ROOM[0] + 3.4, ROOM[1] + 1.0, -Math.PI / 2.3, st < 0.5 ? { sit: true, armR: [-1.2 - st, 0, -0.2], head: [0.05, 0, 0] } : { armR: [-1.4, 0, -0.2], lean: 0.1 }, st > 0.5 ? 'laugh' : 'gasp', st < 0.5 ? -0.25 : 0);
    S.put(S.leo, ROOM[0] + 1.1, ROOM[1] + 0.2, face([1.1, 0.2], [3.4, 1.0]) - 0.3, { armL: [-1.5, 0, -0.2], armR: [-2.6, 0, 0.3], lean: -0.05 }, 'determined');
    cam(C, T, u, R(0.9, 4.3, 5.9), R(1.1, 4.4, 5.4), R(2.2, 3.4, 0.6), null, 54, 0.01);
  }, { count: { t0: ls('l2'), from: 59, to: 59 } });
  // 24. "They ran down all two hundred stairs,": down the spiral, hand in hand; the countdown runs
  const tDn0 = ls('n10') - 0.1, tDn1 = w('n10', 7) - 0.1;
  COUNT = { t0: ls('l2'), t1: w('n10', 15), from: 59, to: 1 };
  add(tDn0, NIGHT, (T, t, u, S, C) => {
    inside(S, T, STAIRS);
    const k = 128 - (T - tDn0) * 11;
    const pl = S.stairAt(k), ph = S.stairAt(k + 1.7);
    S.put(S.leo, pl.x, pl.z, S.stairFace(k, true), { walk: T * 12, walkAmp: 0.9, lean: 0.15, armR: [-1.6, 0, 0.2], armL: [-0.5 + Math.sin(T * 12) * 0.5, 0, 0] }, 'hugeGrin', pl.y);
    S.put(S.hale, ph.x, ph.z, S.stairFace(k + 1.7, true), { walk: T * 11, walkAmp: 0.7, lean: 0.1, armL: [-1.5, 0, -0.2], armR: [-0.6, 0, 0] }, 'laugh', ph.y);
    { const h = S.hand(S.hale, true); S.caneAt(h.clone().add(new THREE.Vector3(0, 0.1, 0)), new THREE.Vector3(0.2, -0.6, 0.6), 3.6); }
    const c = new THREE.Vector3(STAIRS[0] - 0.3, pl.y + 9.0, STAIRS[1] + 0.2);
    S.stairFill.intensity = 40; S.stairFill.position.set(0, pl.y + 2.5, 0);
    const h = headOf(S.leo).lerp(headOf(S.hale), 0.4);
    C.position.copy(c); C.up.set(0, 1, 0); C.lookAt(h.x * 0.6 + STAIRS[0] * 0.4, h.y - 3.5, h.z * 0.6 + STAIRS[1] * 0.4); C.fov = 64; C.near = 0.1; C.far = 5000; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
  }, { count: true });
  // 25. "and burst into the square": the tower door flies open; out they run into the crowd
  add(tDn1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [0, 8, 2], true);
    S.setTime(11, 59 + smooth(w('n10', 14), w('n10', 15), T));
    const op = smooth(w('n10', 8) - 0.1, w('n10', 8) + 0.15, T); S.frontLeaf.rotation.y = -1.7 * op;
    const k = smooth(w('n10', 8), w('n10', 8) + 1.2, T);
    const pl = lerpV([0.2, FZ + 0.6], [1.6, FZ + 6.2], k), ph = lerpV([-0.4, FZ - 0.4], [-0.6, FZ + 5.2], smooth(w('n10', 8) + 0.15, w('n10', 8) + 1.4, T));
    S.put(S.leo, pl[0], pl[1], face([0, FZ], [1.6, FZ + 8]), { walk: k < 1 ? T * 12 : null, walkAmp: 0.9, armR: [-2.4, 0, 0.3], armL: [-1.6, 0, -0.3] }, 'hugeGrin');
    S.put(S.hale, ph[0], ph[1], 0, { walk: T * 10, walkAmp: 0.5, armL: [-1.5, 0, -0.3] }, 'laugh');
    S.leo.root.visible = op > 0.3; S.hale.root.visible = op > 0.6;
    crowd(S, T, 0.3, [0, 1, 2, 3], [4, FZ + 14]);
    cam(C, T, u, [4.6, 3.2, FZ + 15], [3.6, 3.6, FZ + 13], [0, 3.6, FZ], [0.4, 4.2, FZ + 2], 42, 0.02);
  });
  // 26. "just as the bells rang.": up at the belfry: midnight, the bell swings, the first fireworks
  const tBell = w('n10', 15);
  add(w('n10', 14) - 0.15, NIGHT, (T, t, u, S, C, fx) => {
    town(S, T, 'night', [0, 26, -6], true);
    S.setTime(12, 0);
    S.bell.rotation.z = Math.sin(Math.max(0, T - tBell) * 4.5) * 0.55 * smooth(tBell - 0.05, tBell + 0.2, T);
    S.fireworks(T, tBell + 0.25, true);
    fx.flash = 0.25 * Math.max(0, 1 - Math.abs(T - tBell - 0.6) / 0.25);
    cam(C, T, u, [6, 9, FZ + 22], [4.5, 10.5, FZ + 19], [0, 28, FZ], [0, 33, FZ - 4], 44, 0.015);
  });
  // 27. "And for the first time in years, Mrs. Hale didn't watch midnight alone.": in the crowd, under the fireworks
  const tHug = ls('n11') - 0.1;
  add(tHug, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [0, 10, 6], true);
    S.setTime(12, 0);
    const hp = [0.6, 7.2];
    S.put(S.hale, hp[0], hp[1], 0.15, { armL: [-2.6, 0, -0.4], armR: [-1.0, 0, 0.6], head: [-0.2, 0, 0] }, T > w('n11', 9) ? 'gladCry' : 'laugh');
    S.put(S.leo, hp[0] - 1.45, hp[1] + 0.5, 0.45, { armL: [-2.7, 0, -0.5], armR: [-1.3, 0, -0.7], bob: Math.abs(Math.sin(T * 7)) * 0.3 }, 'hugeGrin');
    crowd(S, T, 0.9, [3, 4, 7, 8], [1.6, 15.5]);
    S.put(S.crowd[3], hp[0] + 1.7, hp[1] - 0.3, -0.9, { armR: [-1.4, 0, 0.9], armL: [-2.6, 0, -0.3] }, 'hugeGrin');
    S.put(S.crowd[7], hp[0] + 2.7, hp[1] - 1.2, -0.6, { armL: [-1.6, 0, -0.5], armR: [-1.6, 0, 0.5] }, 'laugh');
    S.put(S.crowd[8], hp[0] - 1.1, hp[1] - 2.0, 0.8, { armL: [-2.7, 0, -0.3], armR: [-2.7, 0, 0.3] }, 'hugeGrin');
    S.fireworks(T, tHug - 1.6, true);
    cam(C, T, u, [1.2, 5.6, hp[1] + 10.5], [0.9, 5.4, hp[1] + 9.0], [-0.2, 4.2, hp[1]], [-0.1, 4.5, hp[1]], 44, 0.012);
  });
  // 28. "Now Leo helps her wind it every New Year's Eve.": the two of them push the big hand together
  add(ls('n12') - 0.1, { ...ROOMFX, exposure: 0.82 }, (T, t, u, S, C) => {
    inside(S, T, ROOM); S.tickRoom(T);
    const push = smooth(w('n12', 2), w('n12', 6), T); S.setTime(11, 57 + push);
    S.stool.visible = true; S.stool.position.set(ROOM[0] - 0.2, 0, ROOM[1] + 5.4);
    S.put(S.leo, ROOM[0] - 0.2, ROOM[1] + 5.4, 0.1, { armR: [-2.95, 0, 0.2], armL: [-2.8, 0, -0.1], head: [-0.3, -0.6, 0] }, 'hugeGrin', 1.4);
    S.put(S.hale, ROOM[0] - 2.2, ROOM[1] + 4.0, face([-2.2, 4.0], [-0.4, RF]), { armR: [-2.6, 0, 0.1], head: [-0.3, 0.55, 0] }, 'laugh');
    const h = S.hand(S.hale, true), tip = S.inTip(0.7); S.caneAt(h, tip.clone().sub(h), h.distanceTo(tip));
    cam(C, T, u, R(0.2, 3.2, -3.8), R(-0.1, 3.4, -3.0), R(-1.0, 5.4, 6), R(-1.0, 5.6, 6), 54, 0.008);
  }, { time: { text: "🎆 EVERY NEW YEAR'S EVE", t0: w('n12', 6) } });
  // 29. "Which is why the clock is now two minutes fast.": the face; the hand jumps on again; the end card
  const tTick4 = w('n12', 17);
  END = le('n12') + 0.3;
  add(w('n12', 10) - 0.1, { ...NIGHT, exposure: 1.05, bloom: [0.4, 0.5, 0.85] }, (T, t, u, S, C, fx) => {
    town(S, T, 'night', [0, 24, -6], true);
    S.faceMats.forEach((f) => { f.emissiveIntensity = 0.26; }); S.faceLight.intensity = 6;
    const j = smooth(tTick4, tTick4 + 0.12, T); S.setTime(12, 1 + j);
    S.fireworks(T, w('n12', 10) - 1.2, true);
    const e = smooth(END - 0.2, END + 1.2, T);
    fx.fade = 0.4 * smooth(END, END + 0.6, T);
    cam(C, T, u, [1.6, 24, FZ + 7.5], [1.2, 24.6, FZ + 6.0], [0, 25.4, FZ], [0, 25.6, FZ], 40, 0.01);
    if (e > 0) cam(C, T, e, [1.2, 24.6, FZ + 6.0], [0, 20, FZ + 34], [0, 25.6, FZ], [0, 27, FZ - 4], 40, 0.01);
  }, { time: { text: '⏱ NOW 2 MINUTES FAST 😅', t0: tTick4 + 0.1 }, card: true });
  return { shots };
}

// ================= 2D: grain, chips, the step counter, the countdown, end card =================
const FONT = (w, px, fam = 'Montserrat') => `${w} ${px}px ${fam}, 'Noto Color Emoji'`;
function fit(ctx, text, px, maxW, wgt = 900, fam = 'Montserrat') { ctx.font = FONT(wgt, px, fam); const tw = ctx.measureText(text).width; if (tw > maxW) { px = Math.floor(px * maxW / tw); ctx.font = FONT(wgt, px, fam); } return px; }
function outlined(ctx, text, x, y, px, color, maxW, fam = 'Montserrat') {
  px = fit(ctx, text, px, maxW, 900, fam);
  ctx.lineJoin = 'round'; ctx.lineWidth = px * 0.18; ctx.strokeStyle = '#000'; ctx.strokeText(text, x, y); ctx.fillStyle = color; ctx.fillText(text, x, y);
}
function grain(ctx, W, H, T, k = 1) {
  const r = rng(Math.floor(T * 30) + 7);
  ctx.save();
  for (let i = 0; i < 1200 * k; i++) { const v = r() < 0.5 ? 0 : 255; ctx.fillStyle = `rgba(${v},${v},${v},${0.04 + r() * 0.05})`; ctx.fillRect(r() * W, r() * H, 1 + r() * 2.2, 1 + r() * 2.2); }
  if (r() < 0.2 * k) { ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(r() * W, 0, 1.5, H); }
  ctx.restore();
}
function chip(ctx, W, H, text, a, y = 0.14, fg = '#ffd780') {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let px = 46; ctx.font = FONT(900, px); let tw = ctx.measureText(text).width;
  if (tw > W * 0.82) { px = Math.floor(px * W * 0.82 / tw); ctx.font = FONT(900, px); tw = ctx.measureText(text).width; }
  ctx.fillStyle = 'rgba(14,18,32,0.74)'; ctx.beginPath(); ctx.roundRect(W / 2 - tw / 2 - 34, H * y - 42, tw + 68, 84, 42); ctx.fill();
  ctx.strokeStyle = fg; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = fg; ctx.fillText(text, W / 2, H * y + 2); ctx.restore();
}
// a big number in a pill (the step counter, the countdown)
function counter(ctx, W, H, label, num, a, color, pop = 0) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const cx = W / 2, cy = H * 0.15;
  ctx.fillStyle = 'rgba(14,18,32,0.78)'; ctx.beginPath(); ctx.roundRect(cx - 230, cy - 92, 460, 184, 40); ctx.fill(); ctx.strokeStyle = color; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = FONT(900, 34); ctx.fillText(label, cx, cy - 52);
  const s = 1 + pop * 0.12; ctx.translate(cx, cy + 26); ctx.scale(s, s);
  ctx.fillStyle = color; ctx.font = FONT(900, 100); ctx.fillText(num, 0, 0);
  ctx.restore();
}

export function overlay(ctx, T, W, H, i) {
  const x = EXTRA[i];
  if (x && x.chip) chip(ctx, W, H, '📜 TOWN LEGENDS #4', clamp(T / 0.3) * (1 - clamp((T - 3.0) / 0.4)));
  if (x && x.time) chip(ctx, W, H, x.time.text, clamp((T - x.time.t0) / 0.3) * (1 - clamp((T - x.time.t0 - 2.4) / 0.4)), 0.14, '#ffffff');
  if (x && x.name) chip(ctx, W, H, x.name.text, clamp((T - x.name.t0) / 0.3) * (1 - clamp((T - x.name.t0 - 2.2) / 0.4)), x.name.y, '#ffd780');
  if (x && x.steps && STEPS) {
    const k = clamp((T - STEPS.t0) / (STEPS.t1 - STEPS.t0 - 0.2)); const n = Math.max(1, Math.round(1 + easeIn(k) * 199));
    counter(ctx, W, H, 'STEP', String(n), clamp((T - STEPS.t0) / 0.2), n >= 200 ? '#7dffb0' : '#ffd780', n >= 200 ? 1 : 0);
  }
  if (x && x.count && COUNT) {
    const k = clamp((T - COUNT.t0 - 0.6) / (COUNT.t1 - COUNT.t0 - 0.6)); const n = Math.round(lerp(COUNT.from, COUNT.to, k));
    const frac = (T * 4) % 1;
    counter(ctx, W, H, 'UNTIL MIDNIGHT', `0:${String(n).padStart(2, '0')}`, clamp((T - COUNT.t0) / 0.2), n <= 10 ? '#ff8a8a' : '#ffd780', n <= 10 ? 1 - frac : 0);
  }
  if (x && x.card) {
    const a = clamp((T - END) / 0.4);
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    outlined(ctx, '📜 TOWN LEGENDS #4', W / 2, H * 0.33, 70, '#ffd780', W * 0.86);
    outlined(ctx, 'THE CLOCK THAT', W / 2, H * 0.415, 104, '#ffffff', W * 0.9, '"DejaVu Serif"');
    outlined(ctx, 'IS ALWAYS EARLY', W / 2, H * 0.48, 104, '#ffffff', W * 0.9, '"DejaVu Serif"');
    outlined(ctx, 'FOLLOW FOR THE NEXT LEGEND 👆', W / 2, H * 0.56, 52, '#ffffff', W * 0.86);
    ctx.restore();
  }
  grain(ctx, W, H, T);
}
