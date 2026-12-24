// Shot list for "Town Legends #6: The Cat Who Rides the Bus": a sunny storyteller legend. Marmalade the ginger cat
// waits at the Maple Street stop, rides the number 9 (front seat, window side) to the end of the line every morning
// and back at five; Leo, 8, rides along one Saturday, follows her past the bakery, under the fence and across the
// garden of the Sunny Hill care home to Mrs. June's window (three taps); June's story and her old photo; the town
// renames the stop, Marmalade gets her bus pass, and the 9 waits one extra minute every evening. Chips, taps, end card.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1, rng } from '/src/lib.js';
import { makeTown, LANE, SW, MAPLE, END, BAKERY, FENCE_Z, GAP_X, HOMEF, WIN, SILL, CHAIR, FL, DOOR_LX, SEAT_Y } from './sets.js';

export const makers = { town: () => makeTown() };
export const captionStyle = { size: 88, weight: 900, stroke: 0.16, shadow: 0.55, y: 0.73, color: '#ffffff', voiceColor: '#ffd780', voiceScale: 1.15 };
export const style = { roblox: true };

const EXTRA = [];
let END_T = 0;

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s, le = (id) => line(id).e, w = (id, i) => line(id).words[i].s;
  const talk = (T, id, open, shut) => { const L = line(id); if (!L || T < L.s || T > L.e + 0.05) return shut; const on = L.words.some((x) => T >= x.s && T <= x.e + 0.03); return on && Math.sin(T * 26) > -0.35 ? open : shut; };
  const shots = [];
  const add = (start, fx, run, x2 = null) => { EXTRA[shots.length] = x2; shots.push({ start, set: 'town', fx, run: (T, t, u, S, C, f) => { run(T, t, u, S, C, f); S.layout(C); } }); };
  const setCam = (C, T, p, l, fov, shake) => {
    C.position.set(p[0] + noise1(T * 0.9, 1) * shake, p[1] + noise1(T * 0.8, 2) * shake, p[2] + noise1(T * 0.7, 3) * shake);
    C.up.set(0, 1, 0); C.lookAt(l[0] + noise1(T * 0.6, 4) * shake * 0.6, l[1] + noise1(T * 0.5, 5) * shake * 0.6, l[2]);
    C.fov = fov; C.near = 0.1; C.far = 5000; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
  };
  const cam = (C, T, u, a, b, la, lb, fov = 44, shake = 0.02, e = ease) => { const k = e(clamp(u)); setCam(C, T, lerpV(a, b ?? a, k), lerpV(la, lb ?? la, k), fov, shake); };
  // the same, in the bus's own frame (it may be moving)
  const camB = (S, C, T, u, a, b, la, lb, fov = 44, shake = 0.012, e = ease) => {
    const k = e(clamp(u)); const p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    const P = S.bus.pt(...p), L = S.bus.pt(...l); setCam(C, T, [P.x, P.y, P.z], [L.x, L.y, L.z], fov, shake);
  };
  const face = (from, to) => Math.atan2(to[0] - from[0], to[1] - from[1]);
  const headOf = (c) => { c.root.updateMatrixWorld(true); const m = new THREE.Vector3(); c.head.getWorldPosition(m); m.y += 0.6 * c.root.scale.y; return m; };
  const catHead = (S) => { S.cat.root.updateMatrixWorld(true); const m = new THREE.Vector3(); S.cat.head.getWorldPosition(m); return m; };
  const DAY = { exposure: 1.0, bloom: [0.28, 0.5, 0.88], vignette: 0.42, sat: 1.08, sepia: 0.05 };
  const BUS = { exposure: 1.06, bloom: [0.3, 0.5, 0.86], vignette: 0.45, sat: 1.08, sepia: 0.05 };
  const EVE = { exposure: 1.04, bloom: [0.42, 0.55, 0.8], vignette: 0.5, sat: 1.14, sepia: 0.14 };
  const ROOM = { exposure: 1.06, bloom: [0.34, 0.5, 0.84], vignette: 0.48, sat: 1.08, sepia: 0.08 };
  const MEM = { exposure: 1.1, bloom: [0.4, 0.5, 0.84], vignette: 0.68, sat: 0.72, sepia: 0.55 };
  const town = (S, m, c, k = 0.6) => { S.reset(m); S.sunOn(c[0], c[2], k); };
  const MD = MAPLE[0] + 7, BXM = MD - DOOR_LX;   // the bus at the Maple stop (door at x = 7)
  const DX = END[0] + 4, BXE = DX - DOOR_LX; // the bus at the last stop (door at x = 704)
  // the bus: pull in to x1 (decelerating), pull away from x0 (accelerating)
  const arrive = (T, x1, t0, t1, d) => x1 - d * (1 - clamp((T - t0) / (t1 - t0))) ** 2;
  const depart = (T, x0, t0, t1, d) => x0 + d * clamp((T - t0) / (t1 - t0)) ** 2;
  const driverSeat = (S, pose = {}, f = 'smile') => S.inBus(S.driver, 11.0, -2.6, Math.PI / 2, { sit: true, armL: [-1.05, 0, 0.12], armR: [-1.05, 0, -0.12], ...pose }, f, 1.45);
  // passengers on the morning bus
  const riders = (S, T, f = ['smile', 'happy', 'sweet']) => {
    S.sitBus(S.crowd[1], 3.6, -1.5, { head: [0.1, 0, 0] }, f[0]);
    S.sitBus(S.crowd[6], -0.6, 3.2, { head: [0.05, -0.4, 0] }, f[1]);
    S.sitBus(S.crowd[9], -3.2, -3.2, { head: [0.25, 0, 0] }, f[2]);
  };
  // Marmalade on a path of keys [t, x, y, z, ry, opts] (opts.jump: the arc to this key; opts.run; opts.lie; opts.sit: sit at it)
  const catGo = (T, keys) => {
    let i = 0; while (i < keys.length - 1 && T >= keys[i + 1][0]) i++;
    const a = keys[i], b = keys[i + 1] || a;
    const k = b === a ? 1 : clamp((T - a[0]) / (b[0] - a[0]));
    const o = (b !== a ? b[5] : null) || {};
    const dx = b[1] - a[1], dz = b[3] - a[3];
    const moving = b !== a && T >= a[0] && T < b[0];
    let x = lerp(a[1], b[1], k), z = lerp(a[3], b[3], k), y = lerp(a[2], b[2], k);
    let ry = a[4], pose = { sit: !!(a[5] && a[5].sit), lie: !!(a[5] && a[5].lie) };
    if (moving) {
      if (Math.hypot(dx, dz) > 0.05) ry = o.ry ?? Math.atan2(dx, dz);
      if (o.jump) { y += 4 * o.jump * k * (1 - k); pose = { leap: k }; }
      else if (o.lie) pose = { lie: true, walk: T * 12 };
      else if (Math.hypot(dx, dz) > 0.05) pose = { walk: T * (o.run ? 19 : 15), run: !!o.run };
    }
    return { x, y, z, ry, pose };
  };
  const catPut = (S, g, extra = {}, inBus = false) => {
    const p = { ...g.pose, ...extra };
    if (inBus) S.catInBus(g.x, g.y, g.z, g.ry, p); else S.catAt(g.x, g.y, g.z, g.ry, p);
    if (p.leap !== undefined) { const L = S.cat.legs; L[0].rotation.x = L[1].rotation.x = -1.0; L[2].rotation.x = L[3].rotation.x = 0.9; S.cat.body.rotation.x = lerp(-0.35, 0.3, p.leap); }
    if (p.lie && p.walk !== undefined) { const L = S.cat.legs; const s = Math.sin(p.walk); L[0].rotation.x = -1.4 + s * 0.4; L[1].rotation.x = -1.4 - s * 0.4; }
  };
  // a blink every few seconds (eyes 'sleep' for a moment)
  const blink = (S, T, eyes = 'neutral', mouth = 'neutral', seed = 0) => { const ph = (T * 0.8 + seed) % 3.4; S.cat.setFace2(ph < 0.13 ? 'sleep' : eyes, mouth); };
  const tap = (T, t0) => { const d = T - t0; return d < 0 || d > 0.4 ? 0 : Math.sin((d / 0.4) * Math.PI); };

  // ===== THE LEGEND =====
  // 1. "In this town, a ginger cat...": the Maple Street stop on a sunny morning; a ginger cat on the bench, waiting
  add(0, DAY, (T, t, u, S, C) => {
    town(S, 'morning', [0, 0, 6], 0.5);
    S.catAt(1.6, 2.3, 10.4, Math.PI, { sit: true, wag: Math.sin(T * 2.2) * 0.6, head: [0.05, Math.sin(T * 0.8) * 0.3, 0] });
    blink(S, T, T > 1.5 ? 'happy' : 'neutral', 'neutral');
    { const k = clamp(T / 3); S.put(S.crowd[8], lerp(-16, -7, k), 9.4, Math.PI / 2, { walk: T * 6, walkAmp: 0.5 }, 'smile', SW); }
    S.put(S.leo, -14, -24.0, 0.2, { armR: [-0.2, 0, -0.1] }, 'smile', 0);
    cam(C, T, u, [7.2, 6.4, -7.0], [3.2, 3.5, 3.4], [0.4, 3.2, 9.6], [1.5, 2.9, 10.3], 46, 0.02);
  }, { chip: true });
  // 2. "...rides the number nine bus.": over her shoulder, the teal 9 pulls in; the doors hiss open
  const tDoor1 = w('n01', 10) + 0.4;
  add(w('n01', 8) - 0.12, DAY, (T, t, u, S, C) => {
    town(S, 'morning', [-6, 0, 6], 0.6);
    S.bus.at(arrive(T, BXM, w('n01', 8) - 0.12, tDoor1 - 0.05, 46), 1); S.bus.door(smooth(tDoor1, tDoor1 + 0.35, T));
    driverSeat(S, {}, 'smile');
    S.catAt(1.6, 2.3, 10.4, Math.PI, { sit: true, wag: Math.sin(T * 3) * 0.7, head: [0.1, -0.9, 0], ears: 1 });
    blink(S, T, 'happy', 'neutral', 1);
    cam(C, T, u, [21.0, 2.4, 1.0], [20.0, 2.6, 1.2], [-4, 5.6, 3.6], [0, 5.4, 3.4], 46, 0.012);
  });
  // 3. "Every single morning.": she hops down, trots to the door and hops in; the driver nods
  const t3 = w('n01', 11) - 0.05;
  const K3 = [[t3, 1.6, 2.3, 10.4, Math.PI, { sit: true }], [t3 + 0.32, 2.8, SW, 9.2, Math.PI, { jump: 0.5 }], [t3 + 0.8, 6.2, SW, 7.8, Math.PI], [t3 + 1.0, 6.9, 1.15, 6.4, Math.PI, { jump: 0.6 }],
    [t3 + 1.25, 6.8, 1.8, 5.1, Math.PI, { jump: 0.5 }], [t3 + 1.7, 6.2, 1.8, 4.2, -Math.PI / 2]];
  add(t3, DAY, (T, t, u, S, C) => {
    town(S, 'morning', [0, 0, 6], 0.5);
    S.bus.at(BXM, 1); S.bus.door(1); S.bus.lights(0.6);
    driverSeat(S, { head: [lerp(0, 0.25, Math.sin(clamp((T - t3 - 1.0) / 0.5) * Math.PI)), -0.7, 0], twist: -0.25 }, T > t3 + 0.9 ? 'happy' : 'smile');
    catPut(S, catGo(T, K3), { wag: Math.sin(T * 4) * 0.5 });
    blink(S, T, 'happy', 'neutral', 2);
    riders(S, T);
    cam(C, T, u, [5.2, 3.4, 13.6], [5.5, 3.1, 12.8], [5.0, 2.4, 8.2], [6.8, 2.6, 6.0], 46, 0.014);
  });
  // 4. "She gets on at Maple Street...": the stop sign, MAPLE ST, the bus beside it
  add(ls('n02') - 0.06, DAY, (T, t, u, S, C) => {
    town(S, 'morning', [-6, 0, 6], 0.5);
    S.bus.at(BXM, 1); S.bus.door(1 - smooth(ls('n02') + 0.6, ls('n02') + 1.0, T)); S.bus.lights(0.6);
    driverSeat(S); riders(S, T);
    cam(C, T, u, [3.6, 7.8, 12.8], [5.2, 8.8, 11.8], [11.8, 9.3, 8.2], [11.8, 9.6, 8.2], 44, 0.012);
  });
  // 5. "...at eight o'clock sharp.": the street clock ticks over to eight
  add(w('n02', 7) - 0.05, DAY, (T, t, u, S, C) => {
    town(S, 'morning', [14, 0, 6], 0.5);
    S.bus.at(BXM, 1); S.bus.lights(0.6);
    S.setClock(7, 59 + smooth(w('n02', 9) - 0.12, w('n02', 9) + 0.02, T));
    cam(C, T, u, [15.7, 10.6, 4.2], [16.0, 10.9, 5.3], [16.5, 11.1, 8.6], null, 42, 0.01);
  }, { time: { text: '🕗 8:00 SHARP', t0: w('n02', 7) } });
  // 6. "Front seat. Window side.": from the shelter, through the bus window: she hops onto the front seat and settles by the glass
  const t6 = w('n02', 10) - 0.08;
  const K6 = [[t6, 9.4, 1.8, 2.8, -Math.PI / 2], [t6 + 0.32, 7.9, 1.8, 1.5, -Math.PI / 2], [t6 + 0.62, 6.8, SEAT_Y, 1.7, Math.PI / 2, { jump: 0.9 }], [t6 + 1.05, 6.5, SEAT_Y, 3.1, 0.25],
    [t6 + 1.2, 6.5, SEAT_Y, 3.1, 0.25, { sit: true }]];
  add(t6, BUS, (T, t, u, S, C) => {
    town(S, 'morning', [2, 0, 6], 0.5);
    S.bus.at(BXM, 1); S.bus.lights(1);
    driverSeat(S); riders(S, T, ['stare', 'shock', 'smile']);
    const g = catGo(T, K6); catPut(S, g, { wag: Math.sin(T * 3) * 0.5, head: T > t6 + 1.1 ? [0.05, 0.1, 0.1] : [0, 0, 0] }, true);
    blink(S, T, T > t6 + 1.1 ? 'happy' : 'neutral', 'neutral', 3);
    const c = S.bus.pt(6.5, 4.2, 3.0);
    cam(C, T, u, [c.x + 0.6, 7.3, 9.6], [c.x + 0.4, 7.1, 9.2], [c.x + 0.5, 4.0, c.z], [c.x + 0.1, 4.1, c.z], 50, 0.01);
  });
  // 7. "She rides all the way to the very last stop.": the 9 sweeps through the town centre, the cat in the front window
  const t7 = ls('n03') - 0.06;
  add(t7, DAY, (T, t, u, S, C) => {
    town(S, 'morning', [300, 0, 6], 0.7);
    const bx = lerp(262, 304, clamp((T - t7) / 1.6)); S.bus.at(bx, 1); S.bus.lights(0.5);
    driverSeat(S); riders(S, T);
    S.catInBus(6.5, SEAT_Y, 3.1, 0.25, { sit: true, head: [0.05, 0, 0], wag: Math.sin(T * 2) * 0.4 }); blink(S, T, 'happy', 'neutral', 4);
    for (const [i, x, z] of [[2, 342, 10.2], [3, 322, -9.8], [7, 308, -10.4]]) S.put(S.crowd[i], x, z, i === 2 ? -Math.PI / 2 : Math.PI / 2, { walk: T * 6, walkAmp: 0.45 }, 'smile', SW);
    cam(C, T, u, [320, 4.6, 11.2], [319, 4.4, 11.0], [bx + 6, 5.2, 4.2], [bx + 6, 5.0, 4.2], 48, 0.012, (k) => k);
  });
  // 8. "...the very last stop.": the end of the line; the bus pulls up to the SUNNY HILL sign
  const t8 = w('n03', 8) - 0.12;
  add(t8, DAY, (T, t, u, S, C) => {
    town(S, 'morning', [700, 0, 8], 0.6);
    S.bus.at(arrive(T, BXE, t8, t8 + 0.95, 40), 1); S.bus.lights(0.5); driverSeat(S);
    S.catInBus(6.5, SEAT_Y, 3.1, 0.25, { sit: true, head: [0.05, 0.1, 0] });
    cam(C, T, u, [686.5, 6.6, 14.2], [688.0, 7.0, 13.8], [700, 8.8, 9.4], [700, 9.2, 9.4], 46, 0.012);
  }, { time: { text: '🏁 THE VERY LAST STOP', t0: w('n03', 8) } });
  // 9. "And at five o'clock, she rides all the way back.": golden evening, the 9 heading home along Maple Street
  const t9 = w('n03', 10) - 0.1;
  add(t9, EVE, (T, t, u, S, C) => {
    town(S, 'evening', [-20, 0, -4], 0.7);
    const bx = lerp(14, -30, clamp((T - t9) / 2.9)); S.bus.at(bx, -1); S.bus.lights(1);
    driverSeat(S, {}, 'sweet');
    S.catInBus(6.5, SEAT_Y, 3.1, 0.25, { sit: true, head: [0.05, 0, 0], wag: Math.sin(T * 2) * 0.4 }); blink(S, T, 'happy', 'neutral', 5);
    S.setClock(5, 0);
    cam(C, T, u, [-44, 4.4, -11.4], [-43, 4.6, -11.2], [bx - 6, 5.2, -4.4], [bx - 6, 5.0, -4.4], 48, 0.012, (k) => k);
  }, { time: { text: '🕔 5:00', t0: w('n03', 12) } });
  // 10. "Nobody knew whose cat she was.": through the window, the passengers stare at her and shrug
  const t10 = ls('n04') - 0.1;
  add(t10, BUS, (T, t, u, S, C) => {
    const BX = 118;
    town(S, 'morning', [BX + 4, 0, 6], 0.5);
    S.bus.at(BX, 1); S.bus.lights(1); driverSeat(S);
    S.catInBus(6.5, SEAT_Y, 3.1, 0.25, { sit: true, head: [0.05, 0.1, 0], wag: Math.sin(T * 2) * 0.5 }); blink(S, T, 'neutral', 'neutral', 6);
    const sh = Math.sin(clamp((T - t10 - 0.9) / 0.6) * Math.PI);
    S.sitBus(S.crowd[0], 7.0, -1.5, { twist: -0.5, head: [0.1, -0.7, 0], armL: [lerp(-0.4, -0.9, sh), 0, lerp(0.2, 1.0, sh)], armR: [lerp(-0.4, -0.9, sh), 0, lerp(-0.2, -1.0, sh)] }, sh > 0.3 ? 'nervous' : 'stare');
    S.sitBus(S.crowd[7], 3.0, 2.6, { head: [-0.1, 0.0, 0.15] }, 'starry');
    S.sitBus(S.crowd[2], 3.6, -1.5, { twist: -0.3, head: [0.05, -0.6, 0], armR: [-2.9, 0, -0.3] }, 'nervous');
    cam(C, T, u, [BX + 7.2, 6.6, 9.4], [BX + 7.0, 6.5, 9.2], [BX + 6.9, 3.6, 1.0], null, 50, 0.01);
  }, { time: { text: '❓ WHOSE CAT?', t0: ls('n04') + 0.3 } });
  // 11. "The driver just called her Marmalade.": he glances back over his shoulder with a grin
  const t11 = w('n04', 6) - 0.1;
  add(t11, BUS, (T, t, u, S, C) => {
    town(S, 'morning', [140, 0, 4], 0.5);
    S.bus.at(lerp(140, 150, clamp((T - t11) / 2.3)), 1); S.bus.lights(1);
    const turn = smooth(t11 + 0.3, t11 + 0.8, T);
    driverSeat(S, { twist: -0.45 * turn, head: [0.05, -1.0 * turn, 0] }, turn > 0.5 ? 'grin' : 'smile');
    S.catInBus(6.5, SEAT_Y, 3.1, 0.25, { sit: true, head: [0.05, 0.2, 0] });
    const h = headOf(S.driver), k = ease(clamp(u)), o = lerpV([2.7, 0.3, 4.4], [2.3, 0.2, 3.8], k);
    setCam(C, T, [h.x + o[0], h.y + o[1], h.z + o[2]], [h.x, h.y - 0.4, h.z], 44, 0.008);
  }, { name: { text: '🐈 MARMALADE', t0: w('n04', 11) - 0.05, y: 0.2 } });
  // 12. "Morning, Marmalade.": over his shoulder, he tips his cap to her
  add(ls('d1') - 0.08, BUS, (T, t, u, S, C) => {
    town(S, 'morning', [150, 0, 4], 0.5);
    S.bus.at(150, 1); S.bus.lights(1);
    const tip = Math.sin(clamp((T - ls('d1') - 0.05) / 0.7) * Math.PI);
    driverSeat(S, { twist: -0.45, head: [0.05 - tip * 0.15, -1.0, 0], armR: [lerp(-1.05, -2.6, tip), 0, lerp(-0.12, 0.5, tip)] }, talk(T, 'd1', 'laugh', 'grin'));
    const k12 = ease(clamp(u)), P = S.bus.pt(lerp(8.0, 8.2, k12), 5.3, lerp(3.9, 3.7, k12)), h = headOf(S.driver);
    setCam(C, T, [P.x, P.y, P.z], [h.x, h.y - 0.6, h.z], 36, 0.008);
  });
  // 13. "The usual?": her slow cat blink, and a little "mrrp"
  const t13 = w('d1', 2) - 0.08;
  add(t13, BUS, (T, t, u, S, C) => {
    town(S, 'morning', [150, 0, 4], 0.5);
    S.bus.at(150, 1); S.bus.lights(1); driverSeat(S, { twist: -0.45, head: [0.05, -1.0, 0] }, 'grin');
    S.catInBus(6.5, SEAT_Y, 3.1, Math.PI / 2, { sit: true, head: [0.1, 0.35, 0.1], wag: Math.sin(T * 3) * 0.6, ears: 1 });
    const d = T - t13;
    S.cat.setFace2(d > 0.35 && d < 0.75 ? 'sleep' : 'happy', d > 0.85 && d < 1.1 ? 'talk' : 'happy');
    camB(S, C, T, u, [8.7, 5.0, 2.2], [8.4, 4.9, 2.4], [6.8, 4.5, 3.0], null, 40, 0.006);
  });
  // 14. "Leo, who was eight,": across the road, a boy watches the 9 pull away
  const t14 = ls('n05') - 0.05;
  add(t14, DAY, (T, t, u, S, C) => {
    town(S, 'morning', [-6, 0, -8], 0.5);
    S.put(S.leo, -6, -8.8, 0.15, { head: [0, lerp(-0.2, 0.55, smooth(t14, t14 + 1.2, T)), 0], armL: [-0.1, 0, 0.1] }, 'stare', SW);
    S.bus.at(depart(T, BXM, t14 - 0.3, t14 + 1.3, 18), 1); driverSeat(S); S.catInBus(6.5, SEAT_Y, 3.1, 0.25, { sit: true, head: [0.05, 0.1, 0] });
    cam(C, T, u, [-4.6, 3.6, -3.4], [-4.9, 3.5, -4.0], [-6, 2.6, -8.8], [-6, 2.8, -8.8], 44, 0.014);
  }, { name: { text: '🧒 LEO, 8', t0: w('n05', 0), y: 0.2 } });
  // 15. "...decided to find out where she was going.": out comes the notepad
  const t15 = w('n05', 4) - 0.06;
  add(t15, DAY, (T, t, u, S, C) => {
    town(S, 'morning', [-6, 0, -8], 0.5);
    const up = easeOut(clamp((T - t15) / 0.35)), wr = T > t15 + 0.5 ? Math.sin(T * 22) * 0.12 : 0;
    S.put(S.leo, -6, -8.8, 0.15, { armL: [lerp(-0.1, -1.35, up), 0, lerp(0.1, -0.35, up)], armR: [lerp(-0.1, -1.25, up) + wr, 0, lerp(-0.1, 0.3, up)], head: [lerp(0, 0.35, smooth(t15 + 0.5, t15 + 0.8, T)) * (T > t15 + 1.6 ? 0 : 1), 0, 0] }, T > t15 + 1.6 ? 'smug' : 'determined', SW);
    S.notepad.visible = S.pencil.visible = true;
    cam(C, T, u, [-5.4, 3.5, -4.6], [-5.6, 3.3, -5.3], [-6, 2.7, -8.8], [-6, 2.7, -8.8], 44, 0.012);
  }, { time: { text: '🔎 WHERE DOES SHE GO?', t0: w('n05', 4) + 0.3 } });
  // 16. "So one Saturday,": the cat hops in, and Leo climbs aboard right behind her
  const t16 = ls('n06') - 0.05;
  const K16 = [[t16, 8.0, SW, 9.0, Math.PI], [t16 + 0.3, 7.2, SW, 7.6, Math.PI], [t16 + 0.5, 7.1, 1.15, 6.4, Math.PI, { jump: 0.5 }], [t16 + 0.75, 6.9, 1.8, 5.1, Math.PI, { jump: 0.45 }], [t16 + 1.3, 6.5, 1.8, 4.2, -Math.PI / 2]];
  add(t16, DAY, (T, t, u, S, C) => {
    town(S, 'morning', [6, 0, 6], 0.5);
    S.bus.at(BXM, 1); S.bus.door(1); S.bus.lights(0.8); driverSeat(S, { head: [0, -0.6, 0], twist: -0.2 }, 'grin');
    catPut(S, catGo(T, K16)); blink(S, T, 'happy', 'neutral', 8);
    const k = clamp((T - t16 - 0.2) / 0.85);
    const ly = k < 0.45 ? SW : k < 0.75 ? lerp(SW, 1.15, clamp((k - 0.45) / 0.1)) : lerp(1.15, 1.8, clamp((k - 0.75) / 0.12));
    const back = smooth(t16 + 0.8, t16 + 1.0, T);
    S.put(S.leo, lerp(7.9, 7.2, k), lerp(9.9, 5.8, k), Math.PI, { walk: k < 1 ? T * 8 : null, walkAmp: 0.5, armL: [-0.3, 0, 0.2], head: [0, -1.0 * back, 0], twist: -0.3 * back }, back > 0.5 ? 'smirk' : 'grin', ly);
    cam(C, T, u, [12.2, 4.0, 16.6], [11.6, 3.8, 15.8], [7.4, 2.7, 7.0], [7.2, 3.0, 6.4], 46, 0.012);
  }, { time: { text: '📅 ONE SATURDAY', t0: ls('n06') } });
  // 17. "...he paid his fare,": the coin drops into the fare box; the driver raises an eyebrow
  const t17 = w('n06', 4) - 0.08, tCoin = w('n06', 6) - 0.08;
  add(t17, BUS, (T, t, u, S, C) => {
    town(S, 'morning', [-6, 0, 6], 0.5);
    S.bus.at(BXM, 1); S.bus.door(1); S.bus.lights(1); driverSeat(S, { head: [0.1, -1.2, 0], twist: -0.35 }, T > tCoin + 0.2 ? 'smirk' : 'smile');
    S.inBus(S.leo, 10.3, 1.75, Math.PI, { armR: [-2.0, 0, -0.05], armL: [-0.2, 0, 0.1] }, 'proud');
    const h = S.hand(S.leo, true), sl = S.bus.pt(10.3, 4.95, 0.4);
    S.coin.visible = T < tCoin + 0.2; const f = clamp((T - tCoin) / 0.18);
    S.coin.position.set(lerp(h.x, sl.x, f), lerp(h.y + 0.15, sl.y, f), lerp(h.z, sl.z, f)); S.coin.rotation.set(Math.PI / 2, 0, 0.4);
    S.glint([sl.x, sl.y + 0.2, sl.z], 1.1, Math.sin(clamp((T - tCoin - 0.12) / 0.4) * Math.PI) * 0.8, T * 3);
    camB(S, C, T, u, [12.2, 6.6, -2.0], [12.0, 6.4, -1.7], [10.3, 4.4, 1.0], [10.3, 4.5, 0.9], 50, 0.008);
  });
  // 18. "...sat down right next to her,": he plops into the aisle seat; she looks at him; he grins; she looks back out
  const t18 = w('n06', 7) - 0.08;
  add(t18, BUS, (T, t, u, S, C) => {
    town(S, 'morning', [-6, 0, 6], 0.5);
    S.bus.at(BXM, 1); S.bus.lights(1);
    const drop = easeOut(clamp((T - t18) / 0.3));
    S.inBus(S.leo, 6.5, 1.45, Math.PI / 2, { sit: true, head: [0, lerp(0, -0.6, smooth(t18 + 0.3, t18 + 0.5, T)), 0], armL: [-0.25, 0, 0.1], armR: [-0.25, 0, -0.1] }, T > t18 + 0.5 ? 'nervousGrin' : 'grin', SEAT_Y - 2 * 0.68 + 0.05 + (1 - drop) * 0.8);
    const look = smooth(t18 + 0.35, t18 + 0.55, T) * (1 - smooth(t18 + 1.0, t18 + 1.25, T));
    S.catInBus(6.5, SEAT_Y, 3.1, Math.PI / 2, { sit: true, head: [0.05, lerp(-0.9, 0.9, look), 0], ears: 1 }); blink(S, T, look > 0.5 ? 'side' : 'happy', 'neutral', 9);
    camB(S, C, T, u, [10.8, 5.0, 2.3], [10.5, 4.9, 2.3], [6.5, 4.0, 2.3], null, 54, 0.008);
  });
  // 19. "...and rode all the way...": a time-lapse chase over the town
  const t19 = w('n06', 13) - 0.08;
  add(t19, DAY, (T, t, u, S, C) => {
    const bx = lerp(330, 520, clamp((T - t19) / 1.45));
    town(S, 'morning', [bx, 0, 4], 0.8);
    S.bus.at(bx, 1); driverSeat(S);
    S.catInBus(6.5, SEAT_Y, 3.1, 0.25, { sit: true, head: [0.05, 0.1, 0] }); S.inBus(S.leo, 6.5, 1.45, Math.PI / 2, { sit: true }, 'happy', SEAT_Y - 2 * 0.68 + 0.05);
    cam(C, T, u, [bx - 24, 24, -24], [bx - 18, 20, -22], [bx + 8, 2, 4], [bx + 8, 2, 4], 50, 0.01, (k) => k);
  });
  // 20. "...to the end of the line.": the 9 brakes at the last stop
  const t20 = w('n06', 21) - 0.15;
  add(t20, DAY, (T, t, u, S, C) => {
    town(S, 'morning', [700, 0, 6], 0.6);
    const bx = arrive(T, BXE, t20, t20 + 0.85, 26); S.bus.at(bx, 1); driverSeat(S);
    cam(C, T, u, [714.5, 7.4, -6.8], [714.0, 7.8, -6.0], [bx + 13, 8.6, 2.5], [bx + 13, 9.0, 2.5], 46, 0.014);
  }, { time: { text: '🏁 END OF THE LINE', t0: w('n06', 21) } });
  // 21. "At the last stop, Marmalade hopped off,": the doors open, she hops down; Leo peeks out after her
  const t21 = ls('n07') - 0.05, tHop = w('n07', 5) - 0.05;
  const K21 = [[t21, BXE + 9.0, 1.8, LANE + 2.2, Math.PI / 2], [tHop - 0.35, BXE + 10.8, 1.8, LANE + 3.0, 0.3], [tHop, BXE + 11.0, 1.15, LANE + 3.9, 0, { jump: 0.3 }], [tHop + 0.3, DX + 0.4, SW, 8.6, 0, { jump: 0.6 }],
    [tHop + 0.9, DX + 2.6, SW, 9.6, Math.PI / 2, { run: true }]];
  add(t21, DAY, (T, t, u, S, C) => {
    town(S, 'morning', [704, 0, 8], 0.5);
    S.bus.at(BXE, 1); S.bus.door(smooth(t21 + 0.1, t21 + 0.45, T)); S.bus.lights(0.8); driverSeat(S);
    catPut(S, catGo(T, K21), { wag: Math.sin(T * 4) * 0.6 }); blink(S, T, 'happy', 'neutral', 10);
    const pk = smooth(tHop + 0.2, tHop + 0.6, T);
    S.inBus(S.leo, 10.8, lerp(1.6, 3.4, pk), Math.PI / 2 - lerp(0, 1.2, pk), { lean: 0.25 * pk, head: [0.2, 0.5 * pk, 0], armL: [-1.4 * pk, 0, 0.2] }, pk > 0.5 ? 'nervous' : 'stare', 1.8);
    cam(C, T, u, [709.4, 3.6, 13.6], [708.8, 3.4, 13.0], [704.2, 2.6, 7.4], [705.0, 2.4, 7.8], 46, 0.012);
  });
  // 22. "...trotted past the bakery,": low beside her as she trots past the bakery; the baker waves from the door
  const t22 = w('n07', 7) - 0.08;
  add(t22, DAY, (T, t, u, S, C) => {
    town(S, 'morning', [724, 0, 10], 0.5);
    const k = clamp((T - t22) / 1.3), cx = lerp(716, 733, k);
    S.catAt(cx, SW, 10.2, Math.PI / 2, { walk: T * 19, run: true, wag: Math.sin(T * 6) * 0.5 }); blink(S, T, 'happy', 'happy', 11);
    S.put(S.baker, 729.6, 14.6, Math.PI + 0.35, { armR: [-2.6 + Math.sin(T * 9) * 0.25, 0, 0.3] }, 'happy', SW);
    S.put(S.leo, cx - 5.5, 9.8, Math.PI / 2, { walk: T * 7, walkAmp: 0.4, lean: 0.3, armL: [-0.9, 0, 0.5], armR: [-0.9, 0, -0.5] }, 'determined', SW);
    cam(C, T, u, [cx - 3.4, 2.1, 5.4], null, [cx + 1.2, 2.6, 11.8], null, 50, 0.01, (q) => q);
  });
  // 23. "...squeezed under a fence,": flat as a pancake, under the white picket fence
  const t23 = w('n07', 11) - 0.08;
  const K23 = [[t23, GAP_X - 2.6, SW, 10.4, 0.6], [t23 + 0.3, GAP_X - 0.2, 0, 12.6, 0.3, { run: true }], [t23 + 0.75, GAP_X, 0, 14.4, 0, { lie: true }], [t23 + 1.25, GAP_X + 1.0, 0.06, 16.6, 0.4, { run: true }]];
  add(t23, DAY, (T, t, u, S, C) => {
    town(S, 'morning', [748, 0, 16], 0.4);
    catPut(S, catGo(T, K23), { wag: Math.sin(T * 5) * 0.4, head: catGo(T, K23).pose.lie ? [0.5, 0, 0] : [0, 0, 0] }); blink(S, T, catGo(T, K23).pose.lie ? 'determined' : 'happy', 'neutral', 12);
    cam(C, T, u, [GAP_X + 1.8, 1.3, 20.4], [GAP_X + 1.5, 1.2, 19.8], [GAP_X, 0.7, 13.4], [GAP_X, 0.6, 14.4], 48, 0.008);
  });
  // 24. "...and crossed the garden of the Sunny Hill care home.": over the fence, the cat crosses the lawn; Leo sneaks after
  const t24 = w('n07', 15) - 0.05;
  add(t24, DAY, (T, t, u, S, C) => {
    town(S, 'morning', [766, 0, 24], 0.6);
    S.gate.rotation.y = 1.4;
    const k = clamp((T - t24) / 2.7);
    S.catAt(lerp(747.5, 771.6, k), 0.06, lerp(17.0, 30.6, k), Math.atan2(771.6 - 747.5, 30.6 - 17.0), { walk: T * 15, wag: Math.sin(T * 4) * 0.5 });
    const lk = clamp((T - t24 - 0.3) / 2.2);
    S.put(S.leo, lerp(752.6, 758.6, lk), lerp(12.0, 21.8, lk), 0.5, { walk: lk < 1 ? T * 6 : null, walkAmp: 0.35, lean: 0.35, armL: [-0.9, 0, 0.5], armR: [-0.9, 0, -0.5] }, 'determined', 0.06);
    cam(C, T, u, [750.5, 11.0, 2.0], [752.0, 10.2, 4.0], [764, 3.4, 26], [765, 3.4, 27], 46, 0.012);
  });
  // 25. "She jumped up onto one windowsill.": one leap onto the sill of a ground-floor window
  const t25 = ls('n08') - 0.06;
  const K25 = [[t25, 771.6, 0.06, 30.6, 0], [t25 + 0.18, 772.0, 0.06, 31.4, 0], [t25 + 0.6, 772.2, SILL, 33.1, 0, { jump: 1.4 }], [t25 + 0.75, 772.2, SILL, 33.1, 0, { sit: true }]];
  add(t25, DAY, (T, t, u, S, C) => {
    town(S, 'morning', [770, 0, 30], 0.4);
    catPut(S, catGo(T, K25), { wag: Math.sin(T * 3) * 0.5 }); blink(S, T, 'neutral', 'neutral', 13);
    S.put(S.june, CHAIR[0], CHAIR[1] - 0.2, Math.PI, { sit: true, head: [0.45, 0, 0.1], armL: [-0.7, 0, 0.2], armR: [-0.7, 0, -0.2] }, 'sleepy', S.chairSeat - 2 * 0.88 + 0.1);
    S.blanket.visible = true; S.blanket.position.set(CHAIR[0], S.chairSeat + 0.55, CHAIR[1] - 1.1); S.blanket.rotation.set(0.15, 0, 0);
    S.roomLamp.intensity = 14; S.roomFill.intensity = 10;
    cam(C, T, u, [766.6, 3.0, 24.0], [767.4, 3.4, 25.0], [772.0, 3.8, 33.0], [772.0, 4.0, 33.2], 46, 0.01);
  });
  // 26. "And tapped the glass. Three times.": tap... tap... tap. Inside, Mrs. June wakes up
  const t26 = w('n08', 6) - 0.1, TAPS = [w('n08', 7) + 0.05, w('n08', 9) + 0.0, w('n08', 9) + 0.5];
  add(t26, DAY, (T, t, u, S, C) => {
    town(S, 'morning', [772, 0, 32], 0.3);
    const p = Math.max(...TAPS.map((x) => tap(T, x)));
    const up = smooth(TAPS[0] - 0.25, TAPS[0] - 0.05, T);
    S.catAt(772.2, SILL, 33.1, 0, { sit: true, wag: Math.sin(T * 3) * 0.5, head: [-0.15, 0, 0] });
    S.cat.legs[0].rotation.x = lerp(0.5, -1.6, up) - p * 0.25;
    S.cat.setFace2('determined', 'neutral');
    const wake = smooth(TAPS[1], TAPS[2] + 0.2, T);
    S.put(S.june, CHAIR[0], CHAIR[1] - 0.2, Math.PI, { sit: true, head: [lerp(0.45, -0.1, wake), 0, lerp(0.1, 0, wake)], armL: [-0.7, 0, 0.2], armR: [-0.7, 0, -0.2] }, wake > 0.6 ? 'shock' : wake > 0.2 ? 'tired' : 'sleepy', S.chairSeat - 2 * 0.88 + 0.1);
    S.blanket.visible = true; S.blanket.position.set(CHAIR[0], S.chairSeat + 0.55, CHAIR[1] - 1.1); S.blanket.rotation.set(0.15, 0, 0);
    S.roomLamp.intensity = 14; S.roomFill.intensity = 10;
    cam(C, T, u, [767.4, 5.0, 29.4], [767.7, 4.9, 29.8], [771.6, 4.3, 33.8], null, 46, 0.008);
  }, { taps: TAPS });
  // 27. "The window opened.": the two sashes swing in; Mrs. June stands there
  const t27 = ls('n09') - 0.06, tOpen = w('n09', 2) - 0.25;
  add(t27, ROOM, (T, t, u, S, C) => {
    town(S, 'morning', [772, 0, 32], 0.4);
    const k = smooth(tOpen, tOpen + 0.5, T); S.openWin(k);
    S.catAt(772.2, SILL, 33.0 - 0.3 * k, 0, { sit: true, wag: Math.sin(T * 4) * 0.7, head: [-0.25, 0, 0], ears: 1 }); blink(S, T, 'happy', 'neutral', 14);
    S.put(S.june, 772.2, 35.7 + 0.2 * k, Math.PI, { armL: [lerp(-1.4, -0.5, k), 0, lerp(0.2, 0.5, k)], armR: [lerp(-1.4, -0.5, k), 0, lerp(-0.2, -0.5, k)], head: [0.1, 0, 0] }, k > 0.5 ? 'gasp' : 'stare', FL);
    S.roomLamp.intensity = 14; S.roomFill.intensity = 12;
    cam(C, T, u, [773.8, 6.4, 26.6], [773.5, 6.3, 27.4], [772.2, 4.6, 34.5], null, 46, 0.01);
  });
  // 28. "And an old lady smiled like it was her birthday.": Mrs. June's whole face lights up
  const t28 = w('n09', 3) - 0.06;
  add(t28, ROOM, (T, t, u, S, C) => {
    town(S, 'morning', [772, 0, 32], 0.4); S.openWin(1);
    S.catAt(770.9, SILL, 32.9, 0.3, { sit: true, wag: Math.sin(T * 4) * 0.7, head: [-0.35, 0, 0], ears: 1 }); blink(S, T, 'happy', 'neutral', 15);
    const sm = smooth(w('n09', 7) - 0.1, w('n09', 7) + 0.2, T);
    S.put(S.june, 772.2, 35.9, Math.PI, { armL: [lerp(-0.5, -1.0, sm), 0, lerp(0.5, 0.7, sm)], armR: [lerp(-0.5, -1.0, sm), 0, lerp(-0.5, -0.7, sm)], head: [0.1, 0, Math.sin(T * 3) * 0.05 * sm] }, sm > 0.5 ? (T > w('n09', 12) - 0.1 ? 'starry' : 'hugeGrin') : 'gasp', FL);
    S.roomLamp.intensity = lerp(14, 30, sm); S.roomFill.intensity = 12;
    const hj = headOf(S.june);
    S.glint([hj.x - 1.1, hj.y + 0.4, hj.z - 0.6], 1.4, Math.sin(clamp((T - w('n09', 12) + 0.15) / 0.6) * Math.PI) * 0.9, T * 2);
    cam(C, T, u, [773.0, 5.0, 29.8], [772.8, 4.9, 30.6], [772.2, 4.6, 35.9], null, 42, 0.008);
  }, { name: { text: '👵 MRS. JUNE', t0: w('n09', 5) - 0.05, y: 0.2 } });
  // 29. "There's my girl. Right on time.": she scoops the cat up and they nuzzle
  const t29 = ls('j1') - 0.08;
  add(t29, ROOM, (T, t, u, S, C) => {
    town(S, 'morning', [772, 0, 32], 0.4); S.openWin(1);
    const lift = ease(clamp((T - t29 - 0.05) / 0.45)), nz = smooth(w('j1', 3) - 0.5, w('j1', 3) - 0.1, T);
    S.catAt(lerp(770.9, 772.2, lift), lerp(SILL, 2.6, lift) + Math.sin(lift * Math.PI) * 0.6, lerp(32.9, 35.0, lift), lerp(0.3, Math.PI, lift), { sit: true, head: [0.05, lerp(0, 0.5, nz), lerp(0, -0.3, nz)], wag: Math.sin(T * 4) * 0.5 });
    S.cat.setFace2(nz > 0.5 ? 'love' : 'happy', nz > 0.5 ? 'love' : 'happy');
    S.put(S.june, 772.2, 35.9, Math.PI, { armL: [lerp(-1.6, -1.15, lift), 0, lerp(0.5, 0.5, lift)], armR: [lerp(-1.6, -1.15, lift), 0, lerp(-0.5, -0.5, lift)], head: [0.15, -0.25 * nz, 0.25 * nz] }, talk(T, 'j1', 'laugh', 'hugeGrin'), FL);
    S.roomLamp.intensity = 30; S.roomFill.intensity = 12;
    cam(C, T, u, [771.4, 6.0, 29.0], [771.5, 5.9, 29.6], [772.2, 4.4, 35.6], null, 46, 0.008);
  });
  // 30. "Is she... your cat?": from inside, Leo pops up over the sill
  const t30 = ls('l1') - 0.12;
  add(t30, ROOM, (T, t, u, S, C) => {
    town(S, 'morning', [772, 0, 34], 0.4); S.openWin(1);
    S.catAt(772.2, 2.6, 35.0, Math.PI, { sit: true, head: [0.05, 0.3, 0], wag: Math.sin(T * 4) * 0.5 }); blink(S, T, 'happy', 'neutral', 16);
    const turn = smooth(t30 + 0.35, t30 + 0.7, T);
    S.put(S.june, 772.2, 35.9, Math.PI, { armL: [-1.15, 0, 0.5], armR: [-1.15, 0, -0.5], head: [0.2, 0.55 * turn, 0] }, turn > 0.5 ? 'shock' : 'hugeGrin', FL);
    const pop = easeOut(clamp((T - t30 - 0.1) / 0.3));
    S.put(S.leo, 770.4, 32.1, 0.2, { armL: [-1.7, 0, 0.1], armR: [-1.7, 0, -0.1], head: [-0.1, 0, 0] }, talk(T, 'l1', 'gasp', 'shy'), lerp(-1.2, 0.25, pop));
    S.roomLamp.intensity = 30; S.roomFill.intensity = 12;
    cam(C, T, u, [769.3, 5.6, 37.8], [769.4, 5.4, 37.4], [771.0, 4.0, 33.4], null, 46, 0.008);
  });
  // 31. "She was.": over Leo's shoulder, Mrs. June, softly
  const t31 = ls('j2') - 0.08;
  add(t31, ROOM, (T, t, u, S, C) => {
    town(S, 'morning', [772, 0, 34], 0.4); S.openWin(1);
    S.catAt(772.2, 2.6, 35.0, Math.PI, { sit: true, head: [0.05, -0.2, 0], wag: Math.sin(T * 2) * 0.4 }); blink(S, T, 'happy', 'neutral', 17);
    S.put(S.june, 772.2, 35.9, Math.PI, { armL: [-1.15, 0, 0.5], armR: [-1.15, 0, -0.5], head: [0.25, 0.4, 0.08] }, talk(T, 'j2', 'softTalk', 'sweet'), FL);
    S.put(S.leo, 770.4, 32.1, 0.2, { armL: [-1.7, 0, 0.1], armR: [-1.7, 0, -0.1] }, 'stare', 0.25);
    S.roomLamp.intensity = 30; S.roomFill.intensity = 12;
    cam(C, T, u, [769.4, 4.6, 29.6], [769.6, 4.6, 30.0], [772.2, 4.6, 35.9], null, 42, 0.008);
  });
  // 32. "When I moved in here, she had to stay with my neighbour.": the old photo by her chair (her house, her cat)
  const t32 = w('j2', 2) - 0.1;
  add(t32, MEM, (T, t, u, S, C) => {
    town(S, 'morning', [775, 0, 37], 0.3); S.openWin(1);
    S.roomLamp.intensity = 30; S.roomFill.intensity = 14;
    S.photo.updateMatrixWorld(true);
    const c = S.photo.localToWorld(new THREE.Vector3(0, 0.75, 0.07)), n = new THREE.Vector3(Math.sin(S.photo.rotation.y), 0, Math.cos(S.photo.rotation.y));
    const a = c.clone().addScaledVector(n, 2.6).add(new THREE.Vector3(0, 0.12, 0)), b = c.clone().addScaledVector(n, 2.0).add(new THREE.Vector3(0, 0.04, 0));
    cam(C, T, u, [a.x, a.y, a.z], [b.x, b.y, b.z], [c.x, c.y, c.z], null, 36, 0.006);
  });
  // 33. "So now she comes to see me.": Mrs. June in her armchair with the cat on her lap, Leo at the window
  const t33 = w('j2', 14) - 0.1;
  add(t33, ROOM, (T, t, u, S, C) => {
    town(S, 'morning', [772, 0, 34], 0.4); S.openWin(1);
    S.put(S.june, CHAIR[0], CHAIR[1] - 0.2, Math.PI, { sit: true, armL: [-0.75, 0, 0.3], armR: [-0.75 + Math.sin(T * 3) * 0.12, 0, -0.3], head: [0.15, 0.25, 0.05] }, talk(T, 'j2', 'softTalk', 'sweet'), S.chairSeat - 2 * 0.88 + 0.1);
    S.blanket.visible = true; S.blanket.position.set(CHAIR[0], S.chairSeat + 0.55, CHAIR[1] - 1.1); S.blanket.rotation.set(0.15, 0, 0);
    S.catAt(CHAIR[0] + 0.1, S.chairSeat + 0.75, CHAIR[1] - 1.1, Math.PI / 2, { lie: true, head: [0.1, 0.6, 0], wag: Math.sin(T * 2) * 0.3 }); S.cat.setFace2('sleep', 'happy');
    S.put(S.leo, 770.2, 32.0, 0.1, { armL: [-1.6, 0, 0.3], armR: [-1.6, 0, -0.3], lean: 0.12, head: [0.15, 0, 0.1] }, 'sweet', 0.25);
    S.roomLamp.intensity = 30; S.roomFill.intensity = 12;
    cam(C, T, u, [771.3, 5.3, 29.4], [771.4, 5.2, 29.9], [772.0, 3.6, 36.4], null, 46, 0.008);
  });
  // 34. "Every day. By bus.": Leo's face, from inside
  const t34 = w('j2', 21) - 0.1;
  add(t34, ROOM, (T, t, u, S, C) => {
    town(S, 'morning', [772, 0, 34], 0.4); S.openWin(1);
    S.put(S.leo, 770.4, 32.0, 0.1, { armL: [-1.6, 0, 0.3], armR: [-1.6, 0, -0.3], lean: 0.05, head: [-0.12, 0, 0] }, T > w('j2', 23) ? 'hugeGrin' : 'starry', 0.5);
    S.roomLamp.intensity = 30; S.roomFill.intensity = 12;
    cam(C, T, u, [771.0, 6.1, 37.5], [770.95, 6.0, 37.2], [770.4, 3.3, 32.0], null, 46, 0.008);
  }, { time: { text: '🚌 EVERY DAY. BY BUS.', t0: w('j2', 21) } });
  // 35. "Leo told the driver.": the 5 o'clock bus; Leo tells it all with big arms; the driver's jaw drops
  const t35 = ls('n10') - 0.08;
  add(t35, EVE, (T, t, u, S, C) => {
    town(S, 'evening', [704, 0, 8], 0.5);
    S.bus.at(BXE, 1); S.bus.door(1); S.bus.lights(1);
    const dj = smooth(t35 + 0.6, t35 + 0.8, T);
    S.inBus(S.driver, 11.2, 3.5, 0.45, { lean: 0.22, armR: [-0.6, 0, -0.2], armL: [lerp(-0.1, -1.4, dj), 0, 0.3], head: [0.3, 0, 0] }, dj > 0.5 ? 'shock' : 'smile', 1.8);
    const g = Math.sin(T * 9);
    S.put(S.leo, DX + 2.0, 8.8, face([DX + 2.0, 8.8], [DX + 0.2, 6.2]), { armL: [-2.2 + g * 0.5, 0, 0.9], armR: [-2.2 - g * 0.5, 0, -0.9], bob: Math.abs(Math.sin(T * 7)) * 0.12, head: [-0.3, 0, 0] }, Math.sin(T * 13) > 0 ? 'yell' : 'hugeGrin', SW);
    S.catAt(DX + 3.6, SW, 9.6, -2.4, { sit: true, wag: Math.sin(T * 3) * 0.5, head: [-0.2, 0, 0] }); blink(S, T, 'happy', 'neutral', 18);
    cam(C, T, u, [698.6, 5.2, 15.4], [699.0, 5.0, 14.8], [704.8, 4.8, 7.8], null, 46, 0.012);
  });
  // 36. "The driver told the whole town.": the morning paper on the Maple Street bench
  const t36 = w('n10', 4) - 0.06;
  add(t36, DAY, (T, t, u, S, C) => {
    town(S, 'morning', [0, 0, 8], 0.4);
    const m = S.crowd[5];
    S.put(m, 0.4, 10.4, Math.PI, { sit: true, armL: [-1.5, 0, 0.35], armR: [-1.5, 0, -0.35], head: [0.25, 0, 0] }, 'shock', SW + 1.8 - 2 + 0.1);
    S.put(S.crowd[0], -2.6, 11.3, Math.PI + 0.45, { head: [0.45, 0.2, 0], armR: [-0.8, 0, -0.4] }, 'gasp', SW);
    S.put(S.crowd[4], 3.2, 10.6, Math.PI - 0.5, { head: [0.35, -0.2, 0], armL: [-2.5, 0, 0.2], armR: [-2.5, 0, -0.2] }, 'starry', SW);
    S.paper.visible = true; S.paper.position.set(0.4, 4.75, 9.0); S.paper.rotation.set(-0.12, Math.PI, 0);
    cam(C, T, u, [0.6, 5.0, 1.2], [0.5, 4.85, 4.0], [0.4, 4.65, 9.0], [0.4, 4.75, 9.0], 46, 0.01);
  });
  // 37. "And the next Monday,": the whole town at the last stop, bunting up, the new sign under a red cloth
  const t37 = ls('n11') - 0.08;
  const CR = [[693.6, 9.4], [695.2, 11.0], [692.0, 11.6], [696.4, 8.6], [706.4, 9.2], [708.2, 10.8], [710.0, 9.0], [705.6, 11.4], [697.0, 10.4], [709.6, 12.0]];
  const monday = (S, T, cheer = 0) => {
    S.bunting.visible = true; S.stopSign.visible = false; S.newSign.visible = true; S.newSignBack.visible = true;
    S.crowd.forEach((c, i) => {
      const [x, z] = CR[i]; const ry = face([x, z], [END[0] + 0.2, 6.0]) + Math.sin(T * 0.6 + i) * 0.05;
      const up = cheer * (0.75 + 0.25 * Math.sin(T * 7 + i * 1.7));
      S.put(c, x, z, ry, { armR: [lerp(-0.1, -2.8, up), 0, lerp(-0.06, 0.35, up)], armL: [lerp(-0.1, -2.8, up), 0, lerp(0.06, -0.35, up)], bob: cheer * Math.abs(Math.sin(T * 6 + i)) * 0.25, head: [-0.25, 0, 0] },
        cheer > 0.5 ? (i % 3 ? 'hugeGrin' : 'laugh') : (i % 2 ? 'smile' : 'happy'), SW);
    });
    S.put(S.june, 703.4, 10.2, Math.PI + 0.25, { armL: [lerp(-0.2, -1.6, cheer), 0, 0.6 * cheer], armR: [lerp(-0.2, -1.6, cheer), 0, -0.6 * cheer], head: [-0.25, 0, 0] }, cheer > 0.5 ? 'gladCry' : 'sweet', SW);
    S.put(S.leo, 701.8, 8.4, Math.PI + 0.1, { armL: [lerp(-0.3, -2.9, cheer), 0, 0.2], armR: [lerp(-0.3, -2.9, cheer), 0, -0.2], bob: cheer * Math.abs(Math.sin(T * 7)) * 0.3, head: [-0.3, 0, 0] }, cheer > 0.5 ? 'laugh' : 'starry', SW);
    S.put(S.baker, 711.4, 11.4, Math.PI - 0.6, { armL: [-0.4 - cheer * 2, 0, 0.3], armR: [-0.4 - cheer * 2, 0, -0.3] }, 'happy', SW);
    S.bus.at(BXE - 20, 1); S.bus.door(0);
  };
  add(t37, DAY, (T, t, u, S, C) => {
    town(S, 'morning', [702, 0, 8], 0.6);
    monday(S, T, 0);
    S.put(S.driver, 698.0, 8.2, Math.PI - 0.6, { armR: [-1.9, 0, -0.3], armL: [-0.2, 0, 0.1], head: [-0.2, 0, 0] }, 'proud', SW);
    S.catAt(700.0, SW, 7.8, Math.PI, { sit: true, wag: Math.sin(T * 3) * 0.6, head: [-0.3, 0, 0] }); blink(S, T, 'happy', 'neutral', 19);
    S.cloth.visible = true; S.cloth.position.set(END[0] + 0.2, 8.6 + SW, END[1] - 0.6); S.cloth.rotation.set(0, 0, 0);
    cam(C, T, u, [690.0, 11.0, -10.0], [692.0, 10.0, -7.0], [702.0, 5.5, 10.0], null, 48, 0.014);
  }, { time: { text: '📅 THE NEXT MONDAY', t0: ls('n11') + 0.2 } });
  // 38. "...the last stop had a brand new name.": the cloth flies off: MARMALADE'S STOP. Confetti, cheering
  const t38 = w('n11', 9) - 0.15, tPull = w('n11', 9) - 0.05;
  add(t38, DAY, (T, t, u, S, C) => {
    town(S, 'morning', [702, 0, 8], 0.6);
    const ch = smooth(tPull + 0.3, tPull + 0.6, T);
    monday(S, T, ch);
    S.put(S.driver, 698.0, 8.2, Math.PI - 0.6, { armR: [lerp(-1.9, -2.9, smooth(tPull, tPull + 0.2, T)), 0, -0.3], armL: [-0.2 - ch * 2.4, 0, 0.2] }, ch > 0.5 ? 'laugh' : 'proud', SW);
    const k = clamp((T - tPull) / 0.6);
    S.cloth.visible = k < 1; S.cloth.position.set(END[0] + 0.2 - 3 * k, 8.6 + SW + 7 * k * k, END[1] - 0.6 - 1.5 * k); S.cloth.rotation.set(-0.6 * k, 0, 1.4 * k);
    S.confetti(T, tPull + 0.15, [END[0] + 0.2, 7.5, END[1] - 1.5]);
    cam(C, T, u, [700.2, 8.6, -4.6], [700.2, 8.9, -3.6], [700.2, 8.8, 9.4], [700.2, 9.1, 9.4], 46, 0.012);
  });
  // 39. "And Marmalade had her very own bus pass.": the driver kneels and clips it to her collar
  const t39 = ls('n12') - 0.06, tClip = w('n12', 6) - 0.45;
  add(t39, DAY, (T, t, u, S, C) => {
    town(S, 'morning', [702, 0, 8], 0.5);
    monday(S, T, 0.25);
    S.put(S.leo, 703.4, 11.8, Math.PI, { head: [0.3, 0, 0], armL: [-0.4, 0, 0.2], armR: [-0.4, 0, -0.2] }, 'starry', SW);
    S.put(S.june, 704.6, 12.6, Math.PI + 0.5, { head: [0.3, 0, 0], armL: [-1.4, 0, 0.6], armR: [-1.4, 0, -0.6] }, 'gladCry', SW);
    const r = easeOut(clamp((T - t39) / 0.9));
    S.put(S.driver, 701.0, 9.5, Math.PI / 2, { legL: [Math.PI / 2, 0, 0], legR: [Math.PI / 2, 0, 0], armR: [lerp(-1.0, -1.45, r), 0, -0.05], armL: [-1.2, 0, 0.3], head: [0.45, 0, 0], lean: 0.15 }, 'sweet', SW - 1.9);
    S.catAt(702.9, SW, 9.9, Math.PI + 0.3, { sit: true, head: [-0.35, 0, 0], wag: Math.sin(T * 3) * 0.6 }); S.cat.setFace2(T > tClip ? 'smug' : 'happy', 'happy');
    S.pass.visible = T > tClip;
    if (T <= tClip) { const h = S.hand(S.driver, true); S.handPass.visible = true; S.handPass.position.set(h.x, h.y + 0.1, h.z + 0.25); S.handPass.rotation.set(0, Math.PI, 0); S.handPass.scale.setScalar(0.42); }
    S.glint([702.75, 1.4, 9.4], 0.8, Math.sin(clamp((T - tClip) / 0.5) * Math.PI) * 0.9, T * 2);
    cam(C, T, u, [704.6, 4.4, -3.2], [704.4, 4.2, -2.4], [702.0, 2.3, 10.0], null, 46, 0.01);
  });
  // 40. "...bus pass.": the pass on her collar, and her very smug face
  const t40 = w('n12', 6) - 0.05;
  add(t40, DAY, (T, t, u, S, C) => {
    town(S, 'morning', [702, 0, 8], 0.4);
    monday(S, T, 0.6);
    S.catAt(702.8, SW, 10.2, Math.PI, { sit: true, head: [-0.3, 0, 0], wag: Math.sin(T * 3) * 0.6 }); S.cat.setFace2('smug', 'smug');
    S.pass.visible = true; S.pass.rotation.set(-0.2, 0, 0);
    S.cat.root.updateMatrixWorld(true); const pp = new THREE.Vector3(); S.pass.getWorldPosition(pp);
    S.glint([pp.x - 0.42, pp.y - 0.22, pp.z - 0.15], 0.45, 0.5 + 0.4 * Math.sin(T * 5), T * 3);
    cam(C, T, u, [pp.x + 0.2, pp.y + 0.55, pp.z - 2.4], [pp.x + 0.1, pp.y + 0.5, pp.z - 2.0], [pp.x, pp.y + 0.35, pp.z], null, 40, 0.006);
  });
  // 41. "Now the number nine always waits...": the golden 5 o'clock bus at Marmalade's Stop, doors open
  const t41 = ls('n13') - 0.06;
  add(t41, EVE, (T, t, u, S, C) => {
    town(S, 'evening', [704, 0, 6], 0.6);
    S.stopSign.visible = false; S.newSign.visible = S.newSignBack.visible = true;
    S.bus.at(685, 1); S.bus.door(1); S.bus.lights(1);
    S.inBus(S.driver, 10.8, 3.0, 0.4, { armR: [-0.5, 0, -0.2], head: [0.1, 0.4, 0] }, 'sweet', 1.8);
    S.setClock(5, 0);
    cam(C, T, u, [713.4, 4.4, -3.6], [711.8, 4.8, -2.8], [699.4, 7.0, 6.4], [699.8, 7.4, 6.8], 50, 0.012);
  });
  // 42. "...one extra minute...": the stop's clock ticks over to 5:01
  const t42 = w('n13', 5) - 0.36;
  add(t42, EVE, (T, t, u, S, C) => {
    town(S, 'evening', [708, 0, 8], 0.4);
    S.stopSign.visible = false; S.newSign.visible = S.newSignBack.visible = true;
    S.bus.at(BXE, 1); S.bus.door(1); S.bus.lights(1);
    S.setClock(5, smooth(w('n13', 8) - 0.1, w('n13', 8) + 0.05, T));
    cam(C, T, u, [709.4, 10.6, 4.4], [709.6, 10.9, 5.4], [710, 11.1, 8.6], null, 42, 0.008);
  }, { time: { text: '⏱️ ONE EXTRA MINUTE', t0: w('n13', 5) } });
  // 42b. "...at the end of the line.": the driver checks his watch, and keeps waiting, with a soft smile
  const t42b = w('n13', 8) + 0.45;
  add(t42b, EVE, (T, t, u, S, C) => {
    town(S, 'evening', [706, 0, 8], 0.5);
    S.stopSign.visible = false; S.newSign.visible = S.newSignBack.visible = true;
    S.bus.at(BXE, 1); S.bus.door(1); S.bus.lights(1); S.setClock(5, 1);
    const wt = smooth(t42b, t42b + 0.25, T) * (1 - smooth(t42b + 0.7, t42b + 0.95, T));
    S.inBus(S.driver, 11.0, 3.4, 0.5, { armL: [lerp(-0.2, -1.5, wt), 0, lerp(0.1, -0.7, wt)], armR: [-0.5, 0, -0.2], head: [lerp(0.05, 0.5, wt), 0.3 * (1 - wt), 0] }, wt > 0.5 ? 'stare' : 'sweet', 1.8);
    const h = headOf(S.driver);
    cam(C, T, u, [h.x + 3.4, h.y - 0.6, h.z + 6.0], [h.x + 3.0, h.y - 0.6, h.z + 5.4], [h.x, h.y - 0.6, h.z], null, 44, 0.01);
  });
  // 43. "Just in case somebody is still saying goodbye.": the window, the golden light, one last nuzzle; she hops down
  const t43 = w('n13', 15) - 0.1;
  add(t43, EVE, (T, t, u, S, C) => {
    town(S, 'evening', [772, 0, 32], 0.4); S.openWin(1);
    S.roomLamp.intensity = 34; S.roomFill.intensity = 10;
    const tDown = t43 + 1.35, dn = clamp((T - tDown) / 0.4);
    const nz = smooth(t43, t43 + 0.4, T) * (1 - smooth(tDown - 0.4, tDown - 0.1, T));
    if (T < tDown) S.catAt(771.5, 2.6, 35.1, Math.PI, { sit: true, head: [0.05, 0.5 * nz, -0.3 * nz] });
    else S.catAt(771.5, lerp(2.6, SILL, dn) + 4 * 0.6 * dn * (1 - dn), lerp(35.1, 32.9, dn), Math.PI, { leap: dn });
    if (T >= tDown) { const L = S.cat.legs; L[0].rotation.x = L[1].rotation.x = -1.0; L[2].rotation.x = L[3].rotation.x = 0.9; }
    S.cat.setFace2(nz > 0.5 ? 'love' : 'happy', nz > 0.5 ? 'love' : 'happy'); S.pass.visible = true;
    const wave = smooth(tDown, tDown + 0.3, T);
    S.put(S.june, 772.2, 35.9, Math.PI, { armL: [-1.15 + wave * 0.6, 0, 0.5], armR: [lerp(-1.15, -2.7, wave) + Math.sin(T * 8) * 0.2 * wave, 0, lerp(-0.5, -0.3, wave)], head: [0.15, -0.25 * nz, 0.25 * nz] }, wave > 0.5 ? 'gladCry' : 'sweet', FL);
    cam(C, T, u, [773.0, 5.9, 29.2], [772.8, 5.8, 29.8], [772.0, 4.5, 35.5], null, 46, 0.008);
  });
  // 44. the end: she races across the golden garden to the waiting bus; Mrs. June waves; the end card
  END_T = le('n13') + 0.25;
  const t44 = w('n13', 20) - 0.05;
  add(t44, EVE, (T, t, u, S, C, fx) => {
    town(S, 'evening', [740, 0, 18], 0.9);
    S.stopSign.visible = false; S.newSign.visible = S.newSignBack.visible = true;
    S.bus.at(BXE, 1); S.bus.door(1); S.bus.lights(1); S.openWin(1); S.roomLamp.intensity = 34; S.roomFill.intensity = 10;
    S.inBus(S.driver, 10.8, 3.0, 0.6, { armR: [-0.5, 0, -0.2], armL: [-2.4 + Math.sin(T * 6) * 0.2, 0, 0.3] }, 'happy', 1.8);
    S.put(S.june, 772.2, 35.9, Math.PI, { armR: [-2.7 + Math.sin(T * 7) * 0.25, 0, -0.3], armL: [-0.4, 0, 0.3] }, 'gladCry', FL);
    const k = clamp((T - t44) / 3.2);
    const P = k < 0.5 ? [lerp(770.5, GAP_X + 0.6, k * 2), 0.06, lerp(31.0, 15.0, k * 2)] : [lerp(GAP_X + 0.6, DX + 2, (k - 0.5) * 2), SW * clamp((k - 0.52) * 20), lerp(15.0, 9.0, (k - 0.5) * 2)];
    S.catAt(P[0], P[1], P[2], k < 0.5 ? Math.atan2(GAP_X - 770, 15 - 31) : Math.atan2(DX - GAP_X, 9 - 15), { walk: T * 20, run: true, wag: Math.sin(T * 6) * 0.5 }); S.cat.setFace2('happy', 'happy'); S.pass.visible = true;
    fx.fade = 0.45 * smooth(END_T, END_T + 0.6, T);
    cam(C, T, u, [716, 12.0, -9.0], [714, 13.5, -11.0], [746, 3.0, 22], [744, 3.0, 22], 50, 0.012);
  }, { card: true });
  return { shots };
}

// ================= 2D: grain, chips, taps, end card =================
const FONT = (w, px, fam = 'Montserrat') => `${w} ${px}px ${fam}, 'Noto Color Emoji'`;
function fit(ctx, text, px, maxW, wgt = 900, fam = 'Montserrat') { ctx.font = FONT(wgt, px, fam); const tw = ctx.measureText(text).width; if (tw > maxW) { px = Math.floor(px * maxW / tw); ctx.font = FONT(wgt, px, fam); } return px; }
function outlined(ctx, text, x, y, px, color, maxW, fam = 'Montserrat') {
  px = fit(ctx, text, px, maxW, 900, fam);
  ctx.lineJoin = 'round'; ctx.lineWidth = px * 0.18; ctx.strokeStyle = '#000'; ctx.strokeText(text, x, y); ctx.fillStyle = color; ctx.fillText(text, x, y);
}
function grain(ctx, W, H, T, k = 1) {
  const r = rng(Math.floor(T * 30) + 7);
  ctx.save();
  for (let i = 0; i < 1000 * k; i++) { const v = r() < 0.5 ? 0 : 255; ctx.fillStyle = `rgba(${v},${v},${v},${0.035 + r() * 0.045})`; ctx.fillRect(r() * W, r() * H, 1 + r() * 2.2, 1 + r() * 2.2); }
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
function stamp(ctx, text, x, y, a, s, rot, color = '#ffffff') {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = FONT(900, 92); ctx.lineJoin = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = '#1e1a18'; ctx.strokeText(text, 0, 0); ctx.fillStyle = color; ctx.fillText(text, 0, 0); ctx.restore();
}
export function overlay(ctx, T, W, H, i) {
  const x = EXTRA[i];
  if (x && x.chip) chip(ctx, W, H, '📜 TOWN LEGENDS #6', clamp(T / 0.3) * (1 - clamp((T - 3.0) / 0.4)));
  if (x && x.time) chip(ctx, W, H, x.time.text, clamp((T - x.time.t0) / 0.3) * (1 - clamp((T - x.time.t0 - 2.2) / 0.4)), 0.14, '#ffffff');
  if (x && x.name) chip(ctx, W, H, x.name.text, clamp((T - x.name.t0) / 0.3) * (1 - clamp((T - x.name.t0 - 2.2) / 0.4)), x.name.y, '#ffd780');
  if (x && x.taps) x.taps.forEach((t0, k) => {
    const d = T - t0; if (d < 0 || d > 0.7) return;
    const a = 1 - clamp((d - 0.45) / 0.25), s = 0.6 + 0.5 * easeOut(clamp(d / 0.15));
    stamp(ctx, 'TAP!', W * [0.66, 0.74, 0.7][k], H * [0.4, 0.33, 0.26][k], a, s, [-0.15, 0.12, -0.05][k], ['#ffffff', '#ffd780', '#ffffff'][k]);
  });
  if (x && x.card) {
    const a = clamp((T - END_T) / 0.4);
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    outlined(ctx, '📜 TOWN LEGENDS #6', W / 2, H * 0.33, 70, '#ffd780', W * 0.86);
    outlined(ctx, 'THE CAT WHO', W / 2, H * 0.415, 112, '#ffffff', W * 0.9, '"DejaVu Serif"');
    outlined(ctx, 'RIDES THE BUS', W / 2, H * 0.48, 112, '#ffffff', W * 0.9, '"DejaVu Serif"');
    outlined(ctx, 'FOLLOW FOR THE NEXT LEGEND 👆', W / 2, H * 0.56, 52, '#ffffff', W * 0.86);
    ctx.restore();
  }
  grain(ctx, W, H, T);
}
