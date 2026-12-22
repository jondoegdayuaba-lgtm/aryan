// Shot list for "In This Town - The First Follower" (Part 20). Bright Roblox style, cuts every 1–3 s,
// with label chips, a follower counter (👥) and phone close-ups, like the reference clips.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeTown, makeRooms, MY_H, BELLA_H, DENT, CHEESE, HOLE, SCHOOL, LEO_H, BOX, TREE, NWALK, SWALK,
  HALL_B, HALL_L, DROOM, CAFE, TABLES, LEO_T, SEAT_Y, DOOR_C } from './sets.js';

export const makers = { town: () => makeTown(), rooms: () => makeRooms() };
export const captionStyle = { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.35,
  emoji: { pigeon: '🐦', followers: '👥', follower: '👥', dentist: '🦷', cat: '🐱', mouse: '🐭', mailbox: '📬', tree: '🌳', lunch: '🍕', pee: '🚽', million: '🤯', me: '👋' } };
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
  const camAt = (C, T, p, l, fov = 45, shake = 0.02) => cam(C, T, 0, p, null, l, null, fov, shake);
  const face = (ax, az, bx, bz) => Math.atan2(bx - ax, bz - az);
  const shots = [];
  const add = (start, set, fx, run, extra = {}) => shots.push({ start, set, fx, run, ...extra });

  const DAY = { exposure: 1.02, bloom: [0.4, 0.5, 0.85], vignette: 0.2, sat: 1.16 };
  const MORN = { exposure: 1.05, bloom: [0.5, 0.55, 0.8], vignette: 0.24, sat: 1.2 };
  const IN = { exposure: 1.0, bloom: [0.35, 0.5, 0.88], vignette: 0.26, sat: 1.12 };
  const FLASH = { exposure: 1.06, bloom: [0.45, 0.5, 0.85], vignette: 0.42, sat: 0.7, sepia: 0.42 };

  // ---------- helpers ----------
  const street = (S, x, z, k = 1) => { S.reset(); S.light(x, z, k); };
  const inside = (S, x, z) => { S.reset(); S.light(x, z); };
  const walkP = (T, rate = 8, amp = 0.55, x = {}) => ({ walk: T * rate, walkAmp: amp, ...x });
  const SIT = (x = {}) => ({ sit: true, armL: [-0.55, 0, 0.12], armR: [-0.55, 0, -0.12], ...x });
  const fmt = (n) => Math.round(n).toLocaleString('en-US');
  const count = (T, t0, t1, a, b) => lerp(a, b, easeOut(clamp((T - t0) / (t1 - t0))));
  const E = Math.PI / 2, W = -Math.PI / 2;            // facing east (+x) / west (-x)
  const SELFIE = { armR: [-2.05, 0, 0.3] };
  const UP = { armL: [-2.95, 0, 0.35], armR: [-2.95, 0, -0.35] };
  const v3 = new THREE.Vector3();
  const headTop = (c) => { c.root.updateMatrixWorld(true); c.head.getWorldPosition(v3); return [v3.x, v3.y + 1.45 * c.root.scale.y, v3.z]; };
  // the phone close-up: the camera at base looking along yaw; the phone d ahead, sitting a bit above the middle of the frame
  const phoneShot = (S, C, T, base, yaw, { d = 7.2, follow = false, press = 0, followers = 0, push = 0 } = {}) => {
    const fw = [Math.sin(yaw), 0, Math.cos(yaw)], dd = d - push;
    const P = [base[0] + fw[0] * dd, base[1] + 0.1, base[2] + fw[2] * dd];
    S.bigPhone.visible = true; S.bigPhone.position.set(...P); S.bigPhone.lookAt(base[0], base[1] + 0.1, base[2]);
    S.myPhone.draw({ followers, following: follow, press });
    S.thumb.rotation.z = lerp(0.12, 0.62, smooth(0, 0.6, press)); S.thumb.position.z = lerp(0.34, 0.13, press);
    camAt(C, T, base, [base[0] + fw[0] * dd, base[1], base[2] + fw[2] * dd], 40, 0.01);
  };
  // the follow chain on the north sidewalk, walking east: Leo first, then me, Mom, Grandma, the pigeon (lead = Leo's x)
  const GAP = 5.2;
  const chain = (S, T, lead, n = 5, z = NWALK, faces = {}) => {
    S.put(S.leo, lead, z, E, walkP(T, 7.5, 0.5), faces.leo ?? 'neutral');
    if (n > 1) S.put(S.me, lead - GAP, z + 0.3, E, walkP(T + 0.3, 7.5, 0.5), faces.me ?? 'happy');
    if (n > 2) S.put(S.mom, lead - GAP * 2, z - 0.2, E, walkP(T + 0.6, 7.2, 0.45), faces.mom ?? 'smile');
    if (n > 3) S.put(S.grandma, lead - GAP * 3, z + 0.2, E, walkP(T + 0.9, 6.6, 0.4), faces.grandma ?? 'happy');
    if (n > 4) S.putPigeon(lead - GAP * 3.85, z, E, { walk: T * 2.6 });
  };
  const SP = 3.0;   // walking speed (units / s)

  // ===== THE RULE =====
  // 1. "In this town, every follower you get...": Bella walks straight at us, phone up, a crowd walking behind her
  const B0 = -96, bxAt = (T) => B0 + SP * 1.2 * T;
  add(0, 'town', DAY, (T, t, u, S, C) => {
    const bx = bxAt(T);
    street(S, bx - 10, -2, 1.1);
    S.put(S.bella, bx, -2.5, E, walkP(T, 8, 0.5, SELFIE), 'happy');
    S.trail(S.fol, T, bx, -2.5, E, 160, { cols: 6 });
    cam(C, T, u, [bx + 11, 5.4, -0.5], [bx + 9, 5.0, -1.0], [bx - 2, 4.2, -2.5], null, 44, 0.015);
  }, { chip: '1 FOLLOWER = 1 PERSON' });
  // 2. "...actually follows you.": up high, the line of followers goes all the way down the street
  add(w('l01', 7) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    const bx = bxAt(T);
    street(S, bx - 40, -2, 2.2);
    S.put(S.bella, bx, -2.5, E, walkP(T, 8, 0.5, SELFIE), 'happy');
    S.trail(S.fol, T, bx, -2.5, E, 360, { cols: 6 });
    cam(C, T, u, [bx + 24, 38, 12], [bx + 20, 46, 16], [bx - 30, 0, -2], [bx - 40, 0, -2], 46, 0.02);
  }, { chip: '1 FOLLOWER = 1 PERSON' });
  // 3. "In real life.": she stops and turns round. All of them stop, and wave.
  add(ls('l02') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    const bx = bxAt(ls('l02') - 0.1) + 1.5;
    street(S, bx - 8, -2, 1.1);
    const turn = smooth(ls('l02'), ls('l02') + 0.35, T);
    S.put(S.bella, bx, -2.5, lerp(E, E - Math.PI, turn), { armR: [-0.3, 0, -0.2], armL: [-0.3, 0, 0.2] }, turn > 0.5 ? 'annoyed' : 'neutral');
    S.trail(S.fol, T, bx, -2.5, E, 160, { cols: 6, walk: false, stand: 'cheer' });
    cam(C, T, u, [bx + 9.5, 7.6, 1.2], [bx + 9.0, 7.4, 0.9], [bx - 8, 3.6, -2.5], null, 46, 0.012);
  }, { chip: 'IN REAL LIFE' });
  // 4. "Everywhere.": straight down from the sky: the line snakes after her round the corner of the block
  add(w('l02', 3) - 0.06, 'town', DAY, (T, t, u, S, C) => {
    const bx = bxAt(T) + 30;
    street(S, bx - 40, -2, 2.6);
    S.put(S.bella, bx, -2.5, E, walkP(T, 8, 0.5, SELFIE), 'happy');
    S.trail(S.fol, T, bx, -2.5, E, 600, { cols: 6 });
    cam(C, T, u, [bx - 52, 96, -2], [bx - 58, 122, -2], [bx - 30, 0, -2], [bx - 34, 0, -2], 48, 0.02);
  }, { chip: 'EVERYWHERE' });

  // ===== BELLA =====
  // 5. "Bella has two million followers.": Bella poses on the road, a sea of people behind her to the end of the town
  add(ls('l03') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    const bx = -40;
    street(S, bx - 30, 0, 2.2);
    S.put(S.bella, bx, 0, E, { ...SELFIE, armL: [-0.2, 0, -0.5 - Math.sin(T * 3) * 0.05], head: [0.05, 0, 0.12] }, 'winkGrin');
    S.place(S.fol, T, 1300, (p) => { const r = Math.floor(p.i / 10), c = p.i % 10; return [bx - 5 - r * 2.5 + Math.sin(p.ph * 9) * 0.5, (c - 4.5) * 2.5 + Math.sin(p.ph * 7) * 0.4, E]; }, { mode: 'cheer' });
    cam(C, T, u, [bx + 13, 6.2, 3.0], [bx + 10.5, 6.4, 2.2], [bx - 3, 4.6, -0.4], [bx - 4, 4.4, -0.4], 46, 0.012);
  }, { chip: 'BELLA', hud: (T) => ({ icon: '👥', text: fmt(count(T, ls('l03'), w('l03', 4) + 0.3, 1999000, 2000000)) }) });
  // 6. "She hasn't been alone since second grade.": an old photo: little Bella walking to school, the line behind her
  add(w('l03', 5) - 0.08, 'town', FLASH, (T, t, u, S, C) => {
    const bx = 20 + SP * (T - ls('l03'));
    street(S, bx - 8, NWALK, 1);
    S.put(S.bella, bx, NWALK, E, walkP(T, 9, 0.6), 'happy'); S.bella.root.scale.setScalar(0.62); S.bellaPhone.visible = false;
    S.trail(S.fol, T, bx, NWALK, E, 140, { cols: 3, dx: 2.0, gap: 2.4, back: 2.6 });
    cam(C, T, u, [bx + 6.5, 3.0, NWALK + 2.2], [bx + 6.0, 3.0, NWALK + 2.0], [bx - 2, 2.4, NWALK], null, 46, 0.012);
  }, { chip: '2ND GRADE' });
  // 7. b1 "Guys! I just need to pee!": the bathroom door, and a hallway packed with followers
  const hallway = (S, T, H, skip = 0, faceAll = 'stare') => {
    inside(S, H[0], H[1] - 5);
    const ex = skip;
    S.place(S.crowd, T, 92, (p) => {
      const k = p.i + ex, r = Math.floor(k / 8), c = k % 8;
      return [H[0] + (c - 3.5) * 2.25 + Math.sin(p.ph * 9) * 0.3, H[1] - 7.8 + r * 2.0 + Math.sin(p.ph * 5) * 0.3, Math.PI + Math.sin(p.ph * 3) * 0.2];
    }, { mode: 'idle', face: faceAll, look: [H[0], H[1] - 12.5] });
  };
  add(ls('b1') - 0.12, 'rooms', IN, (T, t, u, S, C) => {
    hallway(S, T, HALL_B);
    const H = HALL_B;
    const stomp = Math.abs(Math.sin(T * 9)) * smooth(ls('b1'), ls('b1') + 0.3, T);
    S.put(S.bella, H[0], H[1] - 12.0, 0, { armL: [-0.5, 0, -0.9 - stomp * 0.2], armR: [-0.5, 0, 0.9 + stomp * 0.2], lean: 0.12 }, 'yell', stomp * 0.15);
    cam(C, T, u, [H[0] + 1.2, 12.2, H[1] - 2.6], [H[0] + 0.9, 11.8, H[1] - 3.4], [H[0], 2.4, H[1] - 12], null, 46, 0.015);
  }, { chip: 'BELLA', hud: () => ({ icon: '👥', text: '2,000,000' }) });

  // ===== DAD, MR. PICKLES =====
  // 8. "My dad has nine.": Dad walks down the street, nine people walking behind him
  add(ls('l04') - 0.12, 'town', DAY, (T, t, u, S, C) => {
    const dx = -60 - SP * (T - ls('l04'));
    street(S, dx + 6, SWALK, 1);
    S.put(S.dad, dx, SWALK, W, walkP(T, 7.5, 0.5), 'smile');
    S.trail(S.fol, T, dx, SWALK, W, 9, { cols: 3, dx: 2.1, gap: 2.6 });
    cam(C, T, u, [dx - 9, 4.8, SWALK - 3.4], [dx - 7.5, 4.7, SWALK - 3.0], [dx + 3, 3.8, SWALK], null, 44, 0.015);
  }, { chip: 'DAD', hud: () => ({ icon: '👥', text: '9' }) });
  // 9. "They follow him to the dentist.": Dad in the chair; nine faces round him, staring into his mouth
  add(w('l04', 4) - 0.08, 'rooms', IN, (T, t, u, S, C) => {
    const [rx, rz] = DROOM;
    inside(S, rx, rz);
    S.put(S.dad, rx, rz - 2.6, 0, { sit: true, lean: -0.55, armL: [-0.2, 0, 0.25], armR: [-0.2, 0, -0.25], head: [-0.15, 0, 0] }, 'gasp', 1.35);
    S.put(S.dentist, rx + 3.2, rz - 3.4, -1.2, { armR: [-1.5, 0, 0.2], lean: 0.25 }, 'smile');
    const ring = [[-3.4, -4.6], [-4.1, -2.0], [-3.8, 0.6], [-2.4, 2.8], [0.2, 3.6], [2.6, 2.4], [-1.4, -6.6], [1.6, -6.8], [4.4, -0.6]];
    S.place(S.crowd, T, 9, (p) => { const [ox, oz] = ring[p.i]; return [rx + ox, rz - 2 + oz, face(rx + ox, rz - 2 + oz, rx, rz - 4.4)]; }, { mode: 'gasp', face: 'stare' });
    cam(C, T, u, [rx + 0.6, 15.5, rz + 2.4], [rx + 0.4, 14.6, rz + 1.6], [rx, 2.0, rz - 3.6], null, 46, 0.012);
  }, { chip: 'DAD', hud: () => ({ icon: '👥', text: '9' }) });
  // 10. "Mr. Pickles the cat has forty thousand.": the cat strolls at us; behind him, a crowd to the end of the street
  add(ls('l05') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    const cx = 20 + 1.6 * (T - ls('l05'));
    street(S, cx - 20, -2, 1.6);
    S.putCat(cx, -2, E, { walk: T * 7 });
    S.trail(S.fol, T, cx, -2, E, 700, { cols: 8, back: 4.0, dx: 2.4 });
    cam(C, T, u, [cx + 7.5, 2.0, -0.8], [cx + 6.0, 2.2, -1.2], [cx - 2, 2.6, -2], [cx - 2, 3.4, -2], 50, 0.01);
  }, { chip: 'MR. PICKLES', hud: (T) => ({ icon: '👥', text: fmt(count(T, ls('l05'), w('l05', 6) + 0.4, 39000, 40000)) }) });
  // 11. "He has never caught a single mouse.": a mouse strolls out of the hole, takes some cheese, and walks back past his nose
  add(w('l05', 7) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    street(S, HOLE[0], HOLE[1] - 6, 0.8);
    const t0 = w('l05', 7);
    S.putCat(HOLE[0] - 2.4, HOLE[1] - 3.2, 2.95, { sit: true });
    const g = clamp((T - t0) / 1.9);
    const mx = g < 0.5 ? lerp(HOLE[0], HOLE[0] + 1.6, g * 2) : lerp(HOLE[0] + 1.6, HOLE[0], (g - 0.5) * 2);
    const mz = g < 0.5 ? lerp(HOLE[1] - 0.3, HOLE[1] - 3.0, smooth(0, 1, g * 2)) : lerp(HOLE[1] - 3.0, HOLE[1] - 0.3, smooth(0, 1, (g - 0.5) * 2));
    S.mouse.visible = T > t0 - 0.1; S.mouse.position.set(mx, Math.abs(Math.sin(T * 14)) * 0.06, mz); S.mouse.rotation.y = g < 0.5 ? 2.6 : -0.53;
    S.place(S.fol, T, 26, (p) => { const s = p.i % 2 ? 1 : -1, k = Math.floor(p.i / 2); return [HOLE[0] - 2 + s * (7 + (k % 4) * 2.2), HOLE[1] - 5 - Math.floor(k / 4) * 2.4, s > 0 ? W - 0.4 : E + 0.4]; }, { mode: 'gasp', look: [HOLE[0], HOLE[1] - 2] });
    cam(C, T, u, [HOLE[0] - 1.6, 3.4, HOLE[1] - 14], [HOLE[0] - 1.2, 3.2, HOLE[1] - 13], [HOLE[0] - 1.0, 1.0, HOLE[1] - 2], null, 48, 0.01);
  }, { chip: 'MR. PICKLES', hud: () => ({ icon: '🐭', text: '0' }) });

  // ===== ME =====
  // 12. "And me? I have three.": me walking toward us down my sidewalk, waving
  const MX0 = -10, mxAt = (T) => MX0 + SP * (T - ls('l06'));
  add(ls('l06') - 0.12, 'town', DAY, (T, t, u, S, C) => {
    const mx = mxAt(T);
    street(S, mx - 6, NWALK, 1);
    S.myPack.visible = true;
    S.put(S.me, mx, NWALK, E, walkP(T, 7.5, 0.5, { armR: [-2.7 + Math.sin(T * 10) * 0.15, 0, -0.3] }), 'happy');
    S.put(S.mom, mx - GAP, NWALK - 0.2, E, walkP(T + 0.6, 7.2, 0.45), 'smile');
    S.put(S.grandma, mx - GAP * 2, NWALK + 0.2, E, walkP(T + 0.9, 6.6, 0.4), 'happy');
    S.putPigeon(mx - GAP * 2.85, NWALK, E, { walk: T * 2.6 });
    cam(C, T, u, [mx + 9.5, 4.8, NWALK + 3.2], [mx + 8.5, 4.6, NWALK + 2.8], [mx, 4.0, NWALK], null, 44, 0.015);
  }, { chip: 'ME', hud: () => ({ icon: '👥', text: '3' }) });
  // 13. "My mom. My grandma. And a pigeon.": the camera slides down the line, one by one
  add(w('l06', 5) - 0.06, 'town', DAY, (T, t, u, S, C) => {
    const mx = mxAt(T);
    street(S, mx - 10, NWALK, 1.2);
    S.put(S.me, mx, NWALK, E, walkP(T, 7.5, 0.5), 'happy');
    const wave = (t0) => smooth(t0 - 0.1, t0 + 0.15, T) * (1 - smooth(t0 + 0.9, t0 + 1.2, T));
    S.put(S.mom, mx - GAP, NWALK - 0.2, E, walkP(T + 0.6, 7.2, 0.45, wave(w('l06', 6)) > 0.1 ? { armR: [-2.6 + Math.sin(T * 10) * 0.15, 0, -0.3] } : {}), 'happy');
    S.put(S.grandma, mx - GAP * 2, NWALK + 0.2, E, walkP(T + 0.9, 6.6, 0.4, wave(w('l06', 8)) > 0.1 ? { armL: [-2.6 + Math.sin(T * 10) * 0.15, 0, 0.3] } : {}), 'sweet');
    S.putPigeon(mx - GAP * 2.85, NWALK, E, { walk: T * 2.6, look: T > w('l06', 11) ? -0.9 : 0 });
    const k1 = smooth(w('l06', 6) - 0.15, w('l06', 6) + 0.25, T), k2 = smooth(w('l06', 8) - 0.15, w('l06', 8) + 0.25, T), k3 = smooth(w('l06', 11) - 0.2, w('l06', 11) + 0.2, T);
    const tx = mx - GAP * (k1 + k2 + k3 * 0.85) + k3 * 0.5, ty = lerp(4.0, 0.8, k3), dz = lerp(8.5, 6.4, k3);
    camAt(C, T, [tx + 1.2, lerp(4.8, 2.2, k3), NWALK + dz], [tx, ty, NWALK], 40, 0.012);
  }, { chip: 'MY FOLLOWERS', hud: (T) => ({ icon: '👥', text: String(1 + (T > w('l06', 8) ? 1 : 0) + (T > w('l06', 11) ? 1 : 0)) }) });
  // 14. "Nobody knows why the pigeon follows me.": the pigeon, close. I stop and look back; it stops and looks away.
  add(ls('l07') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    const ts = w('l07', 5);
    const go = (T < ts ? T : ts) - ls('l07');
    const px = 40 + 1.3 * go;
    street(S, px, NWALK, 0.8);
    const stop = T > ts;
    S.putPigeon(px, NWALK, E, { walk: stop ? null : T * 2.6, look: stop ? lerp(0, 1.4, smooth(ts + 0.15, ts + 0.4, T)) : 0 });
    S.put(S.me, px + 4.6, NWALK + 0.2, lerp(E, W, smooth(ts - 0.2, ts + 0.15, T)), stop ? { head: [0.25, 0, 0] } : walkP(T, 7.5, 0.5), stop ? 'stare' : 'neutral');
    cam(C, T, u, [px + 4.2, 1.7, NWALK + 2.8], [px + 3.6, 1.8, NWALK + 2.5], [px + 0.6, 1.0, NWALK], null, 48, 0.01);
  }, { chip: 'THE PIGEON' });

  // ===== LEO =====
  // 15. "Then a new kid moved here.": the moving boxes on the lawn; a kid with a backpack, looking round
  add(ls('l08') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    const [hx, hz] = LEO_H;
    street(S, hx, hz - 8, 1);
    S.put(S.leo, hx + 3.5, hz - 9.5, Math.PI + 0.25 + Math.sin(T * 1.2) * 0.25, { armL: [-0.3, 0, 0.12], armR: [-0.3, 0, -0.12], head: [0, Math.sin(T * 1.5) * 0.3, 0] }, 'neutral');
    cam(C, T, u, [hx + 7, 5.6, hz - 22], [hx + 5, 5.2, hz - 20.5], [hx + 2.0, 3.4, hz - 9], null, 46, 0.015);
  }, { chip: 'THE NEW KID' });
  // 16. "Leo.": closer; a small, shy wave
  add(w('l08', 6) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    const [hx, hz] = LEO_H;
    street(S, hx, hz - 8, 0.8);
    S.put(S.leo, hx + 3.5, hz - 9.5, Math.PI + 0.1, { armR: [-2.2 + Math.sin(T * 8) * 0.12, 0, -0.25], head: [0.1, 0, 0.08] }, 'shy');
    cam(C, T, u, [hx + 3.0, 4.7, hz - 17.5], [hx + 3.2, 4.5, hz - 16.5], [hx + 3.4, 3.8, hz - 9.5], null, 40, 0.01);
  }, { chip: 'LEO' });
  // 17. "Zero followers.": his profile on my phone. Zero.
  add(ls('l09') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, 10, NWALK, 0.8);
    phoneShot(S, C, T, [20, 4.6, NWALK - 0.6], E, { followers: 0, push: (T - ls('l09')) * 0.5 });
  }, { hud: () => ({ icon: '👥', text: '0' }) });
  // 18. "He walked to school on the emptiest sidewalk in town.": everyone else walks in little lines; his sidewalk is empty
  add(ls('l10') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    const lx = 60 + SP * (T - ls('l10'));
    street(S, lx + 6, -2, 1.6);
    S.put(S.leo, lx, NWALK, E, walkP(T, 7, 0.45, { head: [0.2, 0, 0] }), 'worried');
    S.fol.update(T, { mode: 'walk', walk: (p) => { const g = Math.floor(p.i / 9), k = p.i % 9; return [lx - 40 + g * 13 + SP * 0.5 * (T - ls('l10')) - k * 2.4, 4 + (g % 3) * 2.6 - 1.5 + (k % 2) * 1.2, E]; }, keep: (p) => p.i < 108 });
    const tw = clamp((T - ls('l10') - 0.5) / 2.6);
    S.tumble.visible = true; S.tumble.position.set(lx + 9 - tw * 2, 1.1 + Math.abs(Math.sin(tw * 9)) * 0.8, lerp(-16, -4, tw)); S.tumble.rotation.set(tw * 12, 0, tw * 6);
    cam(C, T, u, [lx + 15, 4.6, NWALK - 1.0], [lx + 14, 4.4, NWALK - 0.4], [lx, 3.4, NWALK + 1.0], [lx, 3.4, NWALK + 1.3], 50, 0.015);
  }, { chip: 'ZERO FOLLOWERS' });
  // 19. "At lunch, every table was packed.": the cafeteria, every table full
  const lunchCrowd = (S, T, { mode = 'idle' } = {}) => {
    const seats = [];
    TABLES.forEach(([x, z]) => { for (const sd of [-1, 1]) for (let j = 0; j < 4; j++) seats.push([x - 4.5 + j * 3, z + sd * 3.0, sd < 0 ? 0 : Math.PI, -0.15]); });
    S.place(S.crowd, T, seats.length, (p) => seats[p.i], { mode });
  };
  const leoSits = (S, face = 'neutral', extra = {}) => { S.leoPack.visible = false; return S.put(S.leo, LEO_T[0] - 1.5, LEO_T[1] - 3.0, 0, SIT({ armL: [-1.05, 0, 0.1], armR: [-1.05, 0, -0.1], ...extra }), face, SEAT_Y); };
  add(ls('l11') - 0.1, 'rooms', IN, (T, t, u, S, C) => {
    inside(S, CAFE[0], CAFE[1] - 4);
    lunchCrowd(S, T, { mode: 'laugh' });
    leoSits(S, 'neutral');
    cam(C, T, u, [CAFE[0] - 26, 15, CAFE[1] + 26], [CAFE[0] - 22, 14, CAFE[1] + 24], [CAFE[0] + 2, 2, CAFE[1] - 6], null, 50, 0.015);
  }, { chip: 'LUNCH' });
  // 20. "Leo's table was just... Leo.": the camera pushes in on the one empty table
  add(w('l11', 6) - 0.08, 'rooms', IN, (T, t, u, S, C) => {
    inside(S, LEO_T[0], LEO_T[1]);
    lunchCrowd(S, T, { mode: 'laugh' });
    leoSits(S, T > w('l11', 10) ? 'shy' : 'neutral', { head: [0.15, 0, 0] });
    cam(C, T, u, [LEO_T[0] - 1.5, 13, LEO_T[1] + 38], [LEO_T[0] - 1.5, 8.4, LEO_T[1] + 10.5], [LEO_T[0] - 1.5, 3.6, LEO_T[1] - 3], null, 44, 0.01);
  }, { chip: 'LUNCH' });
  // 21. "Not even a pigeon.": the empty seat next to him
  add(ls('l12') - 0.1, 'rooms', IN, (T, t, u, S, C) => {
    inside(S, LEO_T[0], LEO_T[1]);
    lunchCrowd(S, T, { mode: 'laugh' });
    leoSits(S, 'worried', { head: [0.2, lerp(0, 0.75, smooth(ls('l12'), ls('l12') + 0.5, T)), 0] });
    cam(C, T, u, [LEO_T[0] + 3.6, 5.0, LEO_T[1] + 6.4], [LEO_T[0] + 3.3, 4.8, LEO_T[1] + 6.0], [LEO_T[0] - 0.3, 3.4, LEO_T[1] - 3.0], null, 44, 0.008);
  }, { chip: '0 FRIENDS' });

  // ===== ONE MORNING =====
  // 22. "So one morning, I did something nobody had ever done.": me on my sidewalk; Leo walking alone up ahead
  add(ls('l13') - 0.1, 'town', MORN, (T, t, u, S, C) => {
    const lx = 26 + SP * 0.8 * (T - ls('l13'));
    street(S, lx - 10, NWALK, 1);
    S.put(S.leo, lx, NWALK, E, walkP(T, 7, 0.45), 'neutral');
    S.phone.visible = true;
    S.put(S.me, MY_H[0] + 4, NWALK + 0.6, E + 0.15, { armR: [-1.25, 0, 0.2], head: [0.18 - smooth(w('l13', 6), w('l13', 7), T) * 0.25, 0, 0] }, T > w('l13', 6) ? 'determined' : 'neutral');
    cam(C, T, u, [MY_H[0] + 0.2, 5.8, NWALK + 1.8], [MY_H[0] + 0.7, 5.7, NWALK + 1.6], [MY_H[0] + 16, 3.4, NWALK - 0.4], [MY_H[0] + 19, 3.4, NWALK - 0.4], 44, 0.012);
  }, { chip: 'ONE MORNING' });
  // 23. "I followed him.": the thumb presses FOLLOW. Following. 1 follower.
  add(w('l13', 10) - 0.08, 'town', MORN, (T, t, u, S, C) => {
    street(S, 10, NWALK, 0.8);
    const tp = w('l13', 11);
    const press = smooth(tp - 0.25, tp, T) * (1 - smooth(tp + 0.15, tp + 0.35, T));
    const done = T > tp + 0.05;
    phoneShot(S, C, T, [20, 4.6, NWALK - 0.6], E, { follow: done, press, followers: done ? 1 : 0, push: 0.6 });
    const bt = T - tp; S.heart([S.bigPhone.position.x - 0.3, S.bigPhone.position.y - 0.25, S.bigPhone.position.z], 0.6 + bt * 2.4, bt > 0 ? 0.9 * (1 - clamp(bt / 0.6)) : 0);
  }, { hud: (T) => ({ icon: '👥', text: T > w('l13', 11) + 0.05 ? '1' : '0', pop: T > w('l13', 11) + 0.05 }) });

  // ===== THE MAILBOX, THE TREE =====
  const LX1 = 44;   // where Leo turns the first time
  // 24. "He turned around.": Leo stops dead, and turns
  add(ls('l14') - 0.1, 'town', MORN, (T, t, u, S, C) => {
    street(S, LX1 - 6, NWALK, 1);
    const tt = w('l14', 1);
    const turn = smooth(tt - 0.1, tt + 0.3, T);
    S.put(S.leo, LX1, NWALK, lerp(E, W, turn), turn < 0.05 ? walkP(T, 7, 0.45) : { head: [0.1, 0, 0] }, turn > 0.5 ? 'stare' : 'neutral');
    S.put(S.me, BOX[0] - 2.4, NWALK - 0.6, E, walkP(T, 7.5, 0.5), 'neutral');
    cam(C, T, u, [LX1 - 8, 5.0, NWALK + 3.6], [LX1 - 7, 4.8, NWALK + 3.3], [LX1, 4.0, NWALK], null, 42, 0.01);
  });
  // 25. "I froze and pretended to be a mailbox.": what he sees: a mailbox, and me, being a mailbox
  add(w('l14', 3) - 0.08, 'town', MORN, (T, t, u, S, C) => {
    street(S, BOX[0], BOX[1], 0.8);
    S.flag.visible = true; S.flag.rotation.set(Math.PI / 2, 0, 0); S.flag.position.set(0, -2.15, 0.1);
    S.put(S.me, BOX[0] - 0.2, BOX[1] + 2.3, E, { armL: [-1.55, 0, 0.12], armR: [-1.55, 0, -0.12] }, 'shock');
    cam(C, T, u, [BOX[0] + 11, 4.4, BOX[1] + 1.7], [BOX[0] + 9.5, 4.2, BOX[1] + 1.6], [BOX[0], 3.0, BOX[1] + 1.4], null, 44, 0.012);
  }, { chip: '📬 MAILBOX?' });
  const LX2 = 62;
  // 26. "He turned around again.": farther on, he spins round again
  add(ls('l15') - 0.1, 'town', MORN, (T, t, u, S, C) => {
    street(S, LX2 - 6, NWALK, 1);
    const tt = w('l15', 1);
    const turn = smooth(tt - 0.1, tt + 0.25, T);
    S.put(S.leo, LX2, NWALK, lerp(E, W + 2 * Math.PI, turn), turn < 0.05 ? walkP(T, 7, 0.45) : { head: [0.1, 0, 0], lean: 0.1 }, turn > 0.5 ? 'stare' : 'neutral');
    cam(C, T, u, [LX2 - 6.5, 4.6, NWALK + 2.6], [LX2 - 5.8, 4.5, NWALK + 2.4], [LX2, 4.0, NWALK], null, 40, 0.01);
  });
  // 27. "I pretended to be a tree.": me beside the tree, two branches up, eyes shut tight
  const ME_T = [TREE[0] - 0.6, TREE[1] + 2.9];
  const beTree = (S, T, face = 'shut') => {
    S.branchL.visible = true; S.branchR.visible = true;
    return S.put(S.me, ME_T[0], ME_T[1], E, { armL: [-2.85 + Math.sin(T * 2) * 0.04, 0, -0.32], armR: [-2.85 + Math.sin(T * 2.2) * 0.04, 0, 0.32] }, face);
  };
  add(w('l15', 4) - 0.08, 'town', MORN, (T, t, u, S, C) => {
    street(S, TREE[0], TREE[1], 0.8);
    beTree(S, T);
    cam(C, T, u, [ME_T[0] + 14.5, 5.4, ME_T[1] + 1.4], [ME_T[0] + 13, 5.4, ME_T[1] + 1.2], [ME_T[0], 4.9, ME_T[1] - 0.2], null, 46, 0.012);
  }, { chip: '🌳 TREE?' });
  // 28. "A really good tree.": a pigeon flutters down and lands on my head. I don't move.
  add(w('l15', 10) - 0.08, 'town', MORN, (T, t, u, S, C) => {
    street(S, TREE[0], TREE[1], 0.8);
    const me = beTree(S, T);
    const h = headTop(me), t0 = w('l15', 10), g = clamp((T - t0) / 0.75);
    S.putPigeon(lerp(h[0] + 5, h[0], easeOut(g)), h[2] + lerp(-2, 0, g), E + lerp(0.5, 0, g), { y: lerp(h[1] + 5, h[1], easeOut(g)), flap: g < 1 ? 1 : 0, T, peck: g >= 1 ? Math.max(0, Math.sin((T - t0) * 6)) * 0.4 : 0 });
    cam(C, T, u, [ME_T[0] + 12, 5.8, ME_T[1] + 2.6], [ME_T[0] + 10.5, 5.9, ME_T[1] + 2.2], [ME_T[0], 5.4, ME_T[1] - 0.3], null, 44, 0.01);
  }, { chip: 'A REALLY GOOD TREE' });

  // ===== FOLLOWING =====
  const LX3 = ME_T[0] + 3.4;   // Leo walks back and stands right in front of me
  // 29. lo1 "Are you... following me?": Leo, up close, squinting (seen from where I stand)
  add(ls('lo1') - 0.1, 'town', MORN, (T, t, u, S, C) => {
    street(S, ME_T[0], ME_T[1], 0.8);
    S.put(S.leo, LX3, ME_T[1] - 0.2, W, { head: [0.1, Math.sin(T * 2) * 0.05, 0], lean: 0.12 + smooth(w('lo1', 2), w('lo1', 3), T) * 0.08 }, 'stare');
    cam(C, T, u, [ME_T[0] - 1.8, 4.3, ME_T[1] + 0.2], [ME_T[0] - 1.4, 4.3, ME_T[1] + 0.1], [LX3, 3.5, ME_T[1] - 0.2], null, 46, 0.01);
  });
  // 30. "Yeah.": the branches come down. The pigeon stays.
  add(ls('l16') - 0.1, 'town', MORN, (T, t, u, S, C) => {
    street(S, ME_T[0], ME_T[1], 0.8);
    const dn = smooth(ls('l16') - 0.1, ls('l16') + 0.35, T);
    S.branchL.visible = true; S.branchR.visible = true;
    const me = S.put(S.me, ME_T[0], ME_T[1], E, { armL: [lerp(-2.85, -0.4, dn), 0, lerp(-0.32, 0.1, dn)], armR: [lerp(-2.85, -0.4, dn), 0, lerp(0.32, -0.1, dn)] }, 'nervousGrin');
    const h = headTop(me); S.putPigeon(h[0], h[2], E, { y: h[1] });
    cam(C, T, u, [ME_T[0] + 6.8, 4.8, ME_T[1] - 0.3], [ME_T[0] + 6.4, 4.8, ME_T[1] - 0.3], [ME_T[0], 4.5, ME_T[1]], null, 46, 0.01);
  });
  // 31. lo2 "Why?"
  add(ls('lo2') - 0.1, 'town', MORN, (T, t, u, S, C) => {
    street(S, LX3, ME_T[1], 0.8);
    S.put(S.leo, LX3, ME_T[1] - 0.2, W, { head: [0.05, 0, 0.14] }, 'worried');
    cam(C, T, u, [ME_T[0] - 1.5, 4.3, ME_T[1] + 0.1], [ME_T[0] - 1.2, 4.3, ME_T[1] + 0.05], [LX3, 3.6, ME_T[1] - 0.2], null, 44, 0.008);
  });
  // 32. "Because nobody else was.": the two of us, side on; his face goes soft
  add(ls('l17') - 0.1, 'town', MORN, (T, t, u, S, C) => {
    street(S, (ME_T[0] + LX3) / 2, ME_T[1], 0.8);
    const sh = Math.sin(clamp((T - ls('l17')) / 0.5) * Math.PI);
    const me = S.put(S.me, ME_T[0], ME_T[1], E, { armL: [-0.4, 0, -0.6 * sh - 0.1], armR: [-0.4, 0, 0.6 * sh + 0.1], head: [0, 0, 0.1] }, 'smile');
    const h = headTop(me); S.putPigeon(h[0], h[2], E, { y: h[1] });
    S.put(S.leo, LX3, ME_T[1] - 0.2, W, {}, T > w('l17', 3) ? 'sweet' : 'shy');
    cam(C, T, u, [(ME_T[0] + LX3) / 2, 5.0, ME_T[1] + 19], [(ME_T[0] + LX3) / 2, 4.8, ME_T[1] + 17.5], [(ME_T[0] + LX3) / 2, 3.6, ME_T[1]], null, 38, 0.01);
  }, { chip: 'THE FIRST FOLLOWER' });

  // ===== THE CHAIN =====
  // 33. "But here's the thing. My followers follow me.": me, a finger up, and the three of them right behind me, waving
  add(ls('l18') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    const lx = 70 + SP * (T - ls('l18')), mx = lx - GAP;
    street(S, mx - 6, NWALK, 1.2);
    const wv = smooth(w('l18', 4) - 0.1, w('l18', 4) + 0.2, T), wave = (ph) => wv > 0.1 ? { armR: [-2.6 + Math.sin(T * 10 + ph) * 0.15, 0, -0.3] } : {};
    S.put(S.me, mx, NWALK + 0.3, E, walkP(T + 0.3, 7.5, 0.5, { armR: [-2.9, 0, -0.1] }), 'smug');
    S.put(S.mom, mx - GAP, NWALK - 0.2, E, walkP(T + 0.6, 7.2, 0.45, wave(0)), 'happy');
    S.put(S.grandma, mx - GAP * 2, NWALK + 0.2, E, walkP(T + 0.9, 6.6, 0.4, wave(1)), 'happy');
    S.putPigeon(mx - GAP * 2.85, NWALK, E, { walk: T * 2.6 });
    cam(C, T, u, [mx + 8.5, 4.8, NWALK + 4.8], [mx + 7.5, 4.9, NWALK + 5.4], [mx - 4.5, 3.4, NWALK], [mx - 5.5, 3.2, NWALK], 44, 0.012);
  }, { chip: 'FOLLOWING' });
  // 34. "So Mom followed me. Grandma followed Mom. And the pigeon followed Grandma.": the line, side on; Leo's count goes up
  add(ls('l19') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    const lx = 76 + SP * (T - ls('l19'));
    street(S, lx - 10, NWALK, 1.3);
    chain(S, T, lx, 5);
    const k1 = smooth(w('l19', 1) - 0.1, w('l19', 1) + 0.3, T), k2 = smooth(w('l19', 4) - 0.1, w('l19', 4) + 0.3, T), k3 = smooth(w('l19', 9) - 0.1, w('l19', 9) + 0.3, T);
    const tx = lx - GAP * (1 + k1 + k2 + k3 * 0.85) + k3 * 0.5;
    camAt(C, T, [tx + 0.8, lerp(4.4, 2.2, k3), NWALK + lerp(9, 6.6, k3)], [tx, lerp(3.8, 0.8, k3), NWALK], 42, 0.012);
  }, { chip: "LEO'S FOLLOWERS", hud: (T) => ({ icon: '👥', text: String(1 + (T > w('l19', 1) ? 1 : 0) + (T > w('l19', 4) ? 1 : 0) + (T > w('l19', 9) ? 1 : 0)), pop: true }) });
  // 35. "Then Bella saw a pigeon,": Bella and her two million turn the corner; she sees it and gasps
  const BLX = 130;
  add(ls('l20') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    const bx = 112;
    street(S, bx, 0, 1.5);
    const see = smooth(w('l20', 2) - 0.1, w('l20', 2) + 0.2, T);
    S.put(S.bella, bx, 2.5, lerp(E, 2.15, see), see < 0.5 ? walkP(T, 8, 0.5, SELFIE) : { armL: [-0.7, 0, -1.0], armR: [-0.7, 0, 1.0], head: [-0.1, 0, 0] }, see > 0.5 ? 'starry' : 'happy');
    if (see > 0.5) S.bellaPhone.visible = false;
    S.trail(S.fol, T, bx, 2.5, E, 500, { cols: 8, walk: see < 0.5, stand: 'gasp' });
    chain(S, T, BLX + 22, 5, NWALK);
    cam(C, T, u, [bx + 7.0, 5.0, -4.0], [bx + 6.4, 4.9, -3.6], [bx - 0.5, 4.5, 2.5], null, 42, 0.012);
  }, { chip: 'BELLA', hud: () => ({ icon: '👥', text: '2,000,000' }) });
  // 36. "following a grandma, following a mom, following me, following Leo.": the camera rides up the line, pigeon to Leo
  add(w('l20', 5) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    const lx = BLX + 22 + SP * 0.6 * (T - w('l20', 5));
    street(S, lx - 10, NWALK, 1.3);
    chain(S, T, lx, 5, NWALK, { leo: 'neutral', me: 'happy' });
    const ks = [w('l20', 7), w('l20', 10), w('l20', 12), w('l20', 14)].map((tw) => smooth(tw - 0.2, tw + 0.05, T));
    const back = 3.85 - ks[0] * 0.85 - ks[1] - ks[2] - ks[3];
    const tx = lx - GAP * back, low = clamp(back - 2.9);
    camAt(C, T, [tx + 0.4 + low * 0.5, lerp(4.6, 2.2, low), NWALK + lerp(10, 6.6, low)], [tx + low * 0.5, lerp(3.7, 0.8, low), NWALK], 40, 0.012);
  }, { chip: 'FOLLOWING' });
  // 37. "So she followed too.": Bella steps in line behind the pigeon. All two million turn with her.
  add(ls('l21') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    const lx = BLX + 26 + SP * 0.6 * (T - ls('l21'));
    street(S, lx - 20, NWALK, 1.6);
    chain(S, T, lx, 5);
    const pgx = lx - GAP * 3.85, bxx = pgx - 4.5;
    S.put(S.bella, bxx, NWALK + 0.2, E, walkP(T, 7, 0.45, { armL: [-0.3, 0, -0.5], armR: [-0.3, 0, 0.5] }), 'happy');
    S.trail(S.fol, T, bxx, NWALK + 4, E, 400, { cols: 8, back: 4.5 });
    cam(C, T, u, [pgx + 2, 6.2, NWALK + 15], [pgx + 1.5, 6.4, NWALK + 14], [pgx - 2.5, 2.6, NWALK + 1.5], null, 48, 0.012);
  }, { chip: 'BELLA FOLLOWED', hud: () => ({ icon: '👥', text: '5' }) });
  // 38. "Which means two million people did.": up into the sky: the whole town, in one line, behind one kid
  add(w('l21', 4) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    const lx = 150 + SP * (T - w('l21', 4));
    street(S, lx - 60, 0, 3.5);
    chain(S, T, lx, 5);
    const pgx = lx - GAP * 3.85, bxx = pgx - 4.5;
    S.put(S.bella, bxx, NWALK + 0.2, E, walkP(T, 7, 0.45), 'happy');
    S.trail(S.fol, T, bxx, -2, E, 1300, { cols: 10, back: 4.5, dx: 2.3 });
    cam(C, T, u, [lx + 12, 30, 4], [lx + 26, 82, 40], [lx - 10, 2, -4], [lx - 80, 0, -4], 48, 0.02);
  }, { chip: '2 MILLION FOLLOWERS', hud: (T) => ({ icon: '👥', text: fmt(count(T, w('l21', 6), le('l21'), 5, 2000005)) }) });

  // ===== MOST FOLLOWED =====
  // 39. "By lunch, Leo was the most followed kid in town.": Leo walks in the side door; a river of people pours in after him
  add(ls('l22') - 0.1, 'rooms', IN, (T, t, u, S, C) => {
    const t0 = ls('l22') - 0.1, lx = DOOR_C[0] + 6 + 3.4 * (T - t0), lz = DOOR_C[1];
    inside(S, lx + 4, lz);
    S.put(S.leo, lx, lz, E, walkP(T, 7, 0.45, { head: [-0.05, -0.3 + Math.sin(T * 2) * 0.3, 0] }), T > w('l22', 5) ? 'nervousGrin' : 'shock');
    S.put(S.me, lx - 3.4, lz + 0.5, E, walkP(T + 0.3, 7, 0.45), 'happy');
    S.crowd.update(T, { mode: 'walk', walk: (p) => { const r = Math.floor(p.i / 3), c = p.i % 3; return [lx - 6.5 - r * 1.9 + Math.sin(p.ph * 7) * 0.25, lz + (c - 1) * 2.1 + Math.sin(p.ph * 5) * 0.25, E]; }, keep: (p) => p.i < 150 });
    cam(C, T, u, [lx + 11, 7.2, lz + 9.5], [lx + 9.5, 7.0, lz + 9.0], [lx - 3.5, 3.4, lz - 1], null, 48, 0.015);
  }, { chip: 'MOST FOLLOWED', hud: () => ({ icon: '👥', text: '2,000,005' }) });
  // 40. lo3 "Guys! I just need to pee!": his hallway; the same door, a much bigger crowd. Up front: me, Mom, Grandma, Bella, the pigeon.
  add(ls('lo3') - 0.12, 'rooms', IN, (T, t, u, S, C) => {
    hallway(S, T, HALL_L, 8, 'starry');
    const H = HALL_L;
    const stomp = Math.abs(Math.sin(T * 9)) * smooth(ls('lo3'), ls('lo3') + 0.3, T);
    S.put(S.leo, H[0], H[1] - 12.0, 0, { armL: [-0.5, 0, -0.9 - stomp * 0.2], armR: [-0.5, 0, 0.9 + stomp * 0.2], lean: 0.12 }, 'yell', stomp * 0.15);
    S.put(S.me, H[0] - 2.4, H[1] - 8.4, Math.PI - 0.15, {}, 'nervousGrin');
    S.put(S.bella, H[0] + 2.4, H[1] - 8.4, Math.PI + 0.15, {}, 'happy');
    S.put(S.mom, H[0] - 6.4, H[1] - 8.2, Math.PI, {}, 'smile'); S.put(S.grandma, H[0] + 6.2, H[1] - 8.2, Math.PI, {}, 'sweet');
    S.putPigeon(H[0] + 0.1, H[1] - 9.2, Math.PI);
    cam(C, T, u, [H[0] + 1.2, 12.2, H[1] - 2.6], [H[0] + 0.9, 11.8, H[1] - 3.4], [H[0], 2.4, H[1] - 12], null, 46, 0.015);
  }, { chip: 'LEO', hud: () => ({ icon: '👥', text: '2,000,005' }) });
  // 41. "He still can't go anywhere alone.": the dentist's chair, with a LOT more than nine people round it
  add(ls('l23') - 0.1, 'rooms', IN, (T, t, u, S, C) => {
    const [rx, rz] = DROOM;
    inside(S, rx, rz);
    S.leoPack.visible = false;
    S.put(S.leo, rx, rz - 2.6, 0, { sit: true, lean: -0.55, armL: [-0.2, 0, 0.25], armR: [-0.2, 0, -0.25], head: [-0.15, 0, 0] }, 'gasp', 1.35);
    S.put(S.dentist, rx + 3.2, rz - 3.4, -1.2, { armR: [-1.5, 0, 0.2], lean: 0.25 }, 'shock');
    S.place(S.crowd, T, 160, (p) => {
      const a = p.i * 2.399, r = 3.6 + Math.sqrt(p.i) * 1.15;
      let x = rx + Math.cos(a) * r, z = rz - 2.2 + Math.sin(a) * r * 0.9;
      if (Math.abs(x - rx) < 2.4 && z > rz - 8.2 && z < rz + 5.6) x += Math.sign(x - rx || 1) * 3.0;
      if (Math.abs(x - rx - 3.2) < 1.6 && Math.abs(z - rz + 3.4) < 1.6) x += 3;
      return [x, z, face(x, z, rx, rz - 4.4)];
    }, { mode: 'gasp', face: 'stare' });
    cam(C, T, u, [rx + 1.2, 12.6, rz + 6.0], [rx + 0.8, 14.5, rz + 7.5], [rx, 4.0, rz - 3.2], null, 48, 0.012);
  }, { chip: 'THE DENTIST', hud: () => ({ icon: '👥', text: '2,000,005' }) });

  // ===== LUNCH =====
  // the crowd standing round Leo's table, rows deep, leaving the bench next to him
  const ringSpots = (() => {
    const o = [], [lx, lz] = LEO_T;
    for (let x = CAFE[0] - 36; x <= CAFE[0] + 36; x += 2.15) for (let z = CAFE[1] - 26.8; z <= lz + 20; z += 2.05) {
      if (Math.abs(x - lx) < 8.6 && z > lz - 5.4) continue;          // the table and benches, and the open front
      o.push([x, z, Math.hypot((x - lx) * 0.8, z - lz)]);
    }
    o.sort((a, b) => a[2] - b[2]);
    return o;
  })();
  const ringCrowd = (S, T, mode = 'idle') => {
    S.showTables(false);
    S.place(S.crowd, T, Math.min(400, ringSpots.length), (p) => { const [x, z] = ringSpots[p.i]; const j = Math.sin(p.ph * 9) * 0.35; return [x + j, z + Math.cos(p.ph * 7) * 0.3, 0]; }, { mode, look: [LEO_T[0], LEO_T[1] - 1] });
  };
  // 42. "But at lunch, out of two million people,": high and wide: the crowd all round one table
  add(ls('l24') - 0.1, 'rooms', IN, (T, t, u, S, C) => {
    inside(S, LEO_T[0], LEO_T[1] - 6);
    ringCrowd(S, T, 'idle');
    leoSits(S, 'smile');
    cam(C, T, u, [LEO_T[0] + 2, 21, LEO_T[1] + 27], [LEO_T[0] + 1, 18.5, LEO_T[1] + 23], [LEO_T[0], 2, LEO_T[1] - 6], null, 48, 0.015);
  }, { chip: 'LUNCH', hud: () => ({ icon: '👥', text: '2,000,005' }) });
  // 43. "there's only one he lets sit next to him.": he pats the bench beside him; everybody leans in, hoping
  add(w('l24', 8) - 0.08, 'rooms', IN, (T, t, u, S, C) => {
    inside(S, LEO_T[0], LEO_T[1]);
    ringCrowd(S, T, T > w('l24', 12) ? 'gasp' : 'idle');
    const pat = Math.max(0, Math.sin((T - w('l24', 12)) * 9)) * smooth(w('l24', 12) - 0.1, w('l24', 12) + 0.1, T);
    leoSits(S, 'smile', { armR: [-0.35 - pat * 0.25, 0, 0.8], head: [0.1, 0.35, 0] });
    cam(C, T, u, [LEO_T[0] + 0.2, 6.4, LEO_T[1] + 9.5], [LEO_T[0] + 0.3, 5.8, LEO_T[1] + 7.8], [LEO_T[0] + 0.2, 3.8, LEO_T[1] - 3], null, 44, 0.01);
  }, { chip: 'ONLY ONE SEAT' });
  // 44. "Me.": I sit down next to him
  add(ls('l25') - 0.1, 'rooms', IN, (T, t, u, S, C) => {
    inside(S, LEO_T[0], LEO_T[1]);
    ringCrowd(S, T, 'clap');
    leoSits(S, 'sweet');
    const sitK = smooth(ls('l25') - 0.15, ls('l25') + 0.3, T);
    S.myTray.visible = true;
    S.put(S.me, LEO_T[0] + 1.5, LEO_T[1] - 3.0, 0, sitK > 0.5 ? SIT({ armL: [-1.05, 0, 0.1], armR: [-1.05, 0, -0.1] }) : {}, 'sweet', lerp(0, SEAT_Y, sitK));
    cam(C, T, u, [LEO_T[0], 5.6, LEO_T[1] + 7.6], [LEO_T[0], 5.4, LEO_T[1] + 7.0], [LEO_T[0], 3.8, LEO_T[1] - 3], null, 42, 0.008);
  }, { chip: 'BEST FRIENDS' });
  // 45. "And the pigeon.": it flutters up onto the table between us; we laugh; up and away over the whole cafeteria
  add(ls('l26') - 0.1, 'rooms', IN, (T, t, u, S, C) => {
    inside(S, LEO_T[0], LEO_T[1] - 4);
    ringCrowd(S, T, T > le('l26') + 0.2 ? 'cheer' : 'laugh');
    leoSits(S, T > w('l26', 2) + 0.3 ? 'laugh' : 'sweet');
    S.myTray.visible = true;
    S.put(S.me, LEO_T[0] + 1.5, LEO_T[1] - 3.0, 0, SIT({ armL: [-1.05, 0, 0.1], armR: [-1.05, 0, -0.1] }), T > w('l26', 2) + 0.3 ? 'laugh' : 'sweet', SEAT_Y);
    const t0 = ls('l26'), g = clamp((T - t0) / 0.6);
    S.putPigeon(LEO_T[0] + lerp(5, 0, easeOut(g)), LEO_T[1] - 1.0 + lerp(3, 0, g), -0.35, { y: 3.0 + Math.sin(g * Math.PI) * 2.2, flap: g < 1 ? 1 : 0, T, peck: g >= 1 ? Math.max(0, Math.sin((T - t0) * 7)) * 0.6 : 0, look: g >= 1 ? Math.sin(T * 2) * 0.4 : 0 });
    const back = smooth(le('l26') + 0.1, D, T);
    camAt(C, T, [LEO_T[0], lerp(5.6, 19, back), LEO_T[1] + lerp(7.2, 30, back)], [LEO_T[0], lerp(3.8, 3, back), LEO_T[1] - lerp(1.5, 4, back)], lerp(42, 50, back), 0.01);
  }, { chip: 'BEST FRIENDS' });

  shots.sort((a, b) => a.start - b.start);
  shots[0].start = 0;
  return { shots };
}
