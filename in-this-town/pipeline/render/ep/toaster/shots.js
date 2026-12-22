// Shot list for "In This Town - The Toaster Robot" (Part 16). Bright Roblox style, cuts every 1–3 s.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeTown, makeRooms, racePos, HOME, GARAGE, EMMA_H, MANSION, BIKE, RACE, JUNK, ARENA, STAGE_Z, CANDY, GARAGE_R, BEDROOM, KITCHEN } from './sets.js';

export const makers = { town: () => makeTown(), rooms: () => makeRooms() };
// white one-word captions; Bolt's words are big and yellow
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
  const pop = (T, t0, d = 0.25) => easeOut(clamp((T - t0) / d));
  const flashIn = (fx, t, d = 0.18) => { fx.flash = Math.max(fx.flash || 0, 0.8 * (1 - clamp(t / d))); };
  const shakeAmt = (T, t0, a = 0.35, d = 0.6) => (T >= t0 && T < t0 + d ? a * (1 - (T - t0) / d) : 0);

  const DAY = { exposure: 1.0, bloom: [0.32, 0.45, 0.88], vignette: 0.2, sat: 1.14 };
  const GOLD = { exposure: 1.02, bloom: [0.45, 0.5, 0.82], vignette: 0.32, sat: 1.12 };
  const ROOM = { exposure: 1.05, bloom: [0.3, 0.45, 0.9], vignette: 0.24, sat: 1.12 };
  const NIGHT = { exposure: 1.15, bloom: [0.6, 0.55, 0.7], vignette: 0.5, sat: 1.0 };
  const HOT = { ...DAY, bloom: [0.55, 0.5, 0.8] };

  // ---------- reusable staging ----------
  const town = (S, T, sun = [0, -10], k = 1) => { S.reset(T); S.sunAt(sun[0], sun[1], k); };
  const room = (S, at) => { S.reset(); S.light(at[0], at[1]); };
  // toast popping out of Bolt: returns the pose's pop value; flies a loose slice from his slots to `land` (or straight up and back)
  const toastFly = (S, bolt, T, t0, land = null, { h = 4, d = 0.9, slot = 0, spin = 6 } = {}) => {
    const k = T - t0;
    if (k < 0) return { pop: 0, inSlot: true };
    if (k < 0.1) return { pop: k / 0.1, inSlot: true };
    const t = S.toasts[slot]; t.visible = true;
    const p0 = wp(bolt.shell, [0, 3.4, 0]);
    const p1 = land || [p0[0], p0[1] + 0.2, p0[2]];
    const u = clamp((k - 0.1) / d);
    t.position.set(lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u) + 4 * h * u * (1 - u), lerp(p0[2], p1[2], u));
    t.rotation.set(u < 1 ? (k - 0.1) * spin : -Math.PI / 2, u < 1 ? (k - 0.1) * spin * 0.4 : 0.3, 0);
    return { pop: Math.max(0, 1 - (k - 0.1) * 3), inSlot: false, u, t };
  };
  const boltPose = (o = {}) => o;
  // kids with their robots walking along the sidewalk (hook)
  const sidewalkLife = (S, T) => {
    const a = (T * 2.2) % 40;
    S.put(S.kids[1], -46 + a, 9.4, Math.PI / 2, { walk: T * 7 }, 'happy', 0.5);
    S.put(S.kidBots[1], -43 + a, 9.6, Math.PI / 2, { roll: T * 6, write: null }, 'happy', 0.5);
    S.put(S.kids[2], 30 - a, -9.4, -Math.PI / 2, { walk: T * 7 }, 'smile', 0.5);
    S.put(S.kidBots[0], 27 - a, -9.2, -Math.PI / 2, { walk: T * 7, flame: 0 }, 'happy', 0.5);
  };
  const arenaCrowd = (S, T, mode = 'cheer', face = null, look = null, keep = null) => { S.crowdArena.visible = true; S.crowdArena.update(T, { mode, face, keep, look: look ?? [ARENA[0], ARENA[1] - 8] }); };
  // the giant: where it stands in the arena over time
  const TITAN_IN = [ARENA[0] + 30, ARENA[1] - 20], TITAN_MID = [ARENA[0] + 2, ARENA[1] - 12];
  const TITAN_STOP = [ARENA[0] - 2, ARENA[1] + 2];    // where Bolt turns it off
  const BOLT_A = [ARENA[0] - 1, ARENA[1] + 16];       // Bolt's launch spot

  const shots = [];
  const add = (start, set, fx, run) => shots.push({ start, set, fx, run });

  // ===== HOOK =====
  // 1. "In this town, every kid gets a robot": over the rooftops, a robot zips past
  add(0, 'town', DAY, (T, t, u, S, C) => {
    town(S, T, [0, -10], 2);
    sidewalkLife(S, T);
    const x = -50 + t * 14;
    S.put(S.racers[0], x, -4, Math.PI / 2, { fly: 0.8, flame: 1, t: T }, 'happy', 15 + Math.sin(T * 3) * 0.5);
    S.put(S.racers[4], x - 9, -14, Math.PI / 2, { fly: 0.8, flame: 1, t: T }, 'happy', 19 + Math.sin(T * 2.4) * 0.5);
    cam(C, T, u, [-41, 3.2, 12.5], [-38, 3.6, 12.5], [-40, 10, -6], [-33, 13, -8], 52, 0.02, easeOut);
  });
  // 2. "...on their tenth birthday.": a kid opens a giant gift; a robot pops out
  add(w('l01', 5), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, [-98, -14]);
    const bx = -98, bz = -9.6, open = pop(T, w('l01', 10), 0.4);
    S.gift.visible = true; S.gift.position.set(bx, 0.5, bz); S.gift.userData.lid.rotation.x = -2.1 * open;
    S.balloon10.visible = true; S.balloon10.position.set(bx - 4.2, 0.5, bz - 1.4);
    S.put(S.kids[0], bx + 3.6, bz + 0.4, -1.35, open > 0.5 ? { armL: [-2.8, 0, -0.4], armR: [-2.8, 0, 0.4] } : { armR: [-1.2, 0, 0], armL: [-1.2, 0, 0] }, open > 0.5 ? 'starry' : 'happy', 0.5);
    const b = S.kidBots[0]; b.root.visible = open > 0.05;
    if (open > 0.05) S.put(b, bx, bz, 0.3, { armL: [-2.6, 0, -0.3], armR: [-2.6, 0, 0.3] }, 'happy', 0.5 + 0.5 + open * 3.0 - Math.max(0, (T - w('l01', 10) - 0.4)) * 1.5 * 0);
    S.burst([bx, 5.5, bz], 6 + open * 4, open > 0 ? (1 - open) * 0.9 + 0.1 : 0);
    orbit(C, T, u, [bx + 1.4, 4.4, bz + 0.4], 0.2, 0.12, 11.5, 10.5, 42, 0.012);
  });
  // 3. "Jake's robot can fly.": Jake hangs on as his robot flies over the roofs
  add(ls('l02'), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, [-60, -10]);
    const x = -88 + t * 9, y = 24 + Math.sin(t * 2.2) * 0.8;
    S.put(S.jakeBot, x, -18, Math.PI / 2, { fly: 0.85, flame: 1, t: T, armL: [-3.0, 0, 0.15], armR: [-3.0, 0, -0.15] }, 'happy', y);
    const hand = wp(S.jakeBot.arms[1], [0, -2.0, 0]);
    S.put(S.jake, hand[0] + 0.4, hand[2], Math.PI / 2 - 0.2, { armL: [-3.1, 0, 0.2], armR: [-3.1, 0, -0.2], legL: [0.4, 0, 0], legR: [-0.3, 0, 0] }, 'starry', hand[1] - 5.6);
    cam(C, T, 0, [x - 3 + 9, y - 2, -18 + 16], null, [x + 1.4, y - 1.5, -18], null, 44, 0.03);
  });
  // 4. "Emma's robot does all of her homework.": the robot scribbles, Emma sips lemonade
  add(ls('l03'), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, EMMA_H);
    const [ex, ez] = EMMA_H;
    S.put(S.emmaBot, ex + 4.5, ez + 4.6, 0, { write: T * 2.2, lean: 0.25 }, 'talk', 0);
    S.put(S.emma, ex - 1.0, ez + 7.0, 0.15, { sit: true, armR: [-1.6 + Math.sin(T * 2) * 0.1, 0, -0.5], armL: [-0.3, 0, 0.2] }, 'proud', 0.45);
    S.lemonade.position.set(...wp(S.emma.shR, [0, -2.0, 0.5]));
    orbit(C, T, u, [ex + 1.75, 3.8, ez + 6.2], 0.0, 0.12, 16.5, 15.5, 42, 0.012, ease, 0.1);
  });
  // 5. "And Brad, the mayor's son,": smug, in front of the mansion
  const TITAN_HOME = [MANSION[0] + 24, MANSION[1] + 14];
  add(ls('l04'), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, MANSION);
    S.put(S.brad, MANSION[0] + 8, MANSION[1] + 16, -0.3, { armL: [-0.3, 0, 0.9], armR: [-0.3, 0, -0.9] }, 'smug', 0.5);
    S.put(S.titan, TITAN_HOME[0], TITAN_HOME[1], -0.5, {}, null, 0);
    const hd = wp(S.brad.head, [0, 0.6, 0]);
    orbit(C, T, u, [hd[0], hd[1] - 1.0, hd[2]], -0.25, 0.08, 6.4, 5.6, 40, 0.01);
  });
  // 6. "...got a robot the size of a house.": tilt up the giant next to the mansion
  add(w('l04', 5), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, MANSION, 1.4);
    S.put(S.brad, MANSION[0] + 8, MANSION[1] + 16, -0.3, { armR: [-2.6, 0, 0.3] }, 'grin', 0.5);
    S.put(S.titan, TITAN_HOME[0], TITAN_HOME[1], -0.5, { head: [0.1, -0.2] }, null, 0);
    cam(C, T, u, [MANSION[0] + 16, 2.4, 4.5], [MANSION[0] + 15, 2.6, 5.5], [MANSION[0] + 20, 6, MANSION[1] + 14], [MANSION[0] + 22, 17, MANSION[1] + 14], 62, 0.012);
  });
  // 7. "But my family's broke.": our little house, me on the steps
  add(ls('l05'), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, HOME);
    S.put(S.me, 0, HOME[1] + 2.0, 0, { sit: true, armL: [-0.9, 0, 0.3], armR: [-0.9, 0, -0.3] }, 'worried', 0.35);
    cam(C, T, u, [3, 6, 14], [2, 5.4, 9], [0, 4.2, -18], [0, 3.6, -19], 44, 0.012);
  });
  // 8. "So for my birthday, Grandpa built me one. In his garage.": sparks in the garage
  add(w('l05', 4), 'rooms', ROOM, (T, t, u, S, C) => {
    const [gx, gz] = GARAGE_R;
    room(S, GARAGE_R);
    S.lamp.position.set(gx + 1, 11, gz - 1); S.lamp.intensity = 40;
    S.sheet.visible = false;
    S.put(S.bolt, S.sparksPos[0], S.sparksPos[2] - 0.6, 0.2, { lean: 0.0, toastVisible: false }, 'sleep', 0);
    const hm = Math.sin(T * 9);
    S.put(S.grandpa, S.sparksPos[0] + 2.8, S.sparksPos[2] + 0.6, -1.3, { armR: [-1.6 + hm * 0.35, 0, 0], armL: [-1.0, 0, 0.3], lean: 0.15 }, 'determined', 0);
    S.setSparks([S.sparksPos[0] + 1.3, 2.6, S.sparksPos[2] - 0.1], T, hm > -0.2);
    S.put(S.me, S.sparksPos[0] - 3.6, S.sparksPos[2] + 2.2, 0.9, { armL: [-0.6, 0, 0.3], armR: [-0.6, 0, -0.3] }, 'starry', 0);
    orbit(C, T, u, [S.sparksPos[0] - 0.4, 3.4, S.sparksPos[2]], 0.12, 0.18, 14.5, 13.5, 42, 0.012);
  });
  // 9. "He was an old toaster,": Grandpa whips the sheet off
  add(ls('l06'), 'rooms', ROOM, (T, t, u, S, C) => {
    const [gx, gz] = GARAGE_R;
    room(S, GARAGE_R);
    S.lamp.position.set(gx + 1, 11, gz - 1); S.lamp.intensity = 40;
    const off = pop(T, ls('l06') + 0.15, 0.45);
    S.sheet.visible = off < 0.99; S.sheet.position.set(S.sparksPos[0] + off * 5, off * 6, S.sparksPos[2] - 0.6 - off * 2); S.sheet.rotation.set(0, 0, -off * 1.2);
    S.put(S.bolt, S.sparksPos[0], S.sparksPos[2] - 0.6, 0.0, { toastVisible: true, look: [0, 0.2] }, off > 0.6 ? 'happy' : 'sleep', 0);
    S.put(S.grandpa, S.sparksPos[0] + 3.6, S.sparksPos[2] + 0.4, -0.9, { armR: [-2.4 * (1 - off) - 0.6, 0, -0.6], armL: [-0.4, 0, 0.3] }, 'proud', 0);
    S.burst([S.sparksPos[0], 3.4, S.sparksPos[2] - 0.2], 8, off > 0.7 ? (1 - off) * 3 : 0);
    orbit(C, T, u, [S.sparksPos[0], 2.6, S.sparksPos[2] - 0.6], 0.0, 0.12, 6.2, 5.4, 42, 0.01);
  });
  // 10. "...with two mops for arms,": the mops wave hello
  add(w('l06', 5), 'rooms', ROOM, (T, t, u, S, C) => {
    room(S, GARAGE_R); S.lamp.position.set(1, 11, -1); S.lamp.intensity = 40;
    const wv = Math.sin(T * 7) * 0.4;
    S.put(S.bolt, S.sparksPos[0], S.sparksPos[2] - 0.6, 0.0, { armR: [-0.3, 0, 2.3 + wv], armL: [-0.3, 0, -2.3 - wv], look: [0.3, 0] }, 'grin', 0);
    const sh = wp(S.bolt.shell, [0, 2.6, 0]);
    orbit(C, T, u, sh, 0.25, 0.05, 8.6, 7.8, 40, 0.012);
  });
  // 11. "...and tennis balls for eyes.": eyes boing on their springs
  add(w('l06', 10), 'rooms', ROOM, (T, t, u, S, C) => {
    room(S, GARAGE_R); S.lamp.position.set(1, 11, -1); S.lamp.intensity = 40;
    S.put(S.bolt, S.sparksPos[0], S.sparksPos[2] - 0.6, 0.0, { look: [Math.sin(T * 3) * 0.5, 0.1], wobble: T * 9, eyeSpread: 0.08 + Math.sin(T * 8) * 0.05 }, 'happy', 0);
    const e = wp(S.bolt.shell, [0, 2.6, 0.5]);
    orbit(C, T, u, e, -0.12, 0.08, 4.6, 4.0, 40, 0.008);
  });
  // 12. "His name was Bolt.": the name on his side, his happy face
  add(ls('l07'), 'rooms', ROOM, (T, t, u, S, C) => {
    room(S, GARAGE_R); S.lamp.position.set(1, 11, -1); S.lamp.intensity = 40;
    S.put(S.bolt, S.sparksPos[0], S.sparksPos[2] - 0.6, -0.55, { look: [0.4, 0] }, 'happy', 0);
    S.put(S.me, S.sparksPos[0] - 3.6, S.sparksPos[2] + 2.2, 0.9, { armL: [-2.6, 0, -0.5], armR: [-2.6, 0, 0.5] }, 'starry', 0);
    const c = wp(S.bolt.shell, [0, 1.6, 0]);
    orbit(C, T, u, [c[0], c[1] + 0.4, c[2]], 0.95, 0.1, 7.2, 6.4, 42, 0.01);
  });
  // 13. "And he could only do one thing.": me, so hopeful
  add(w('l07', 4), 'rooms', ROOM, (T, t, u, S, C) => {
    room(S, GARAGE_R); S.lamp.position.set(1, 11, -1); S.lamp.intensity = 40;
    S.put(S.bolt, S.sparksPos[0], S.sparksPos[2] - 0.6, -0.55, { look: [0.4, 0] }, 'happy', 0);
    S.put(S.me, S.sparksPos[0] - 3.6, S.sparksPos[2] + 2.2, 0.9, { armL: [-1.2, 0, 0.3], armR: [-1.2, 0, -0.3], lean: 0.15 }, 'starry', 0);
    const hd = wp(S.me.head, [0, 0.6, 0]);
    orbit(C, T, u, [hd[0], hd[1] - 0.5, hd[2]], 0.75, 0.05, 4.2, 3.6, 40, 0.008, easeIn);
  });
  // 14. "Toast.": POP
  add(w('b1', 0) - 0.12, 'rooms', HOT, (T, t, u, S, C, fx) => {
    room(S, GARAGE_R); S.lamp.position.set(1, 11, -1); S.lamp.intensity = 40;
    const tf = toastFly(S, S.bolt, T, w('b1', 0), null, { h: 3.2, d: 0.85 });
    S.put(S.bolt, S.sparksPos[0], S.sparksPos[2] - 0.6, 0, { pop: tf.pop, toastVisible: tf.inSlot, squash: tf.inSlot ? 0.25 * tf.pop : 0 }, 'grin', 0);
    if (T > w('b1', 0)) flashIn(fx, T - w('b1', 0), 0.15);
    S.burst(wp(S.bolt.shell, [0, 2.4, 0]), 5, T > w('b1', 0) ? 1 - clamp((T - w('b1', 0)) * 3) : 0);
    orbit(C, T, u, wp(S.bolt.shell, [0, 2.6, 0]), 0.1, 0.1, 6.0, 7.0, 40, 0.015 + shakeAmt(T, w('b1', 0), 0.1, 0.3));
  });

  // ===== TOAST, TOAST, TOAST =====
  const ME_W = [-2.4, -9.6], BOLT_W = [1.6, -9.4];
  // 15. "I asked him to carry my backpack."
  add(ls('l08'), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, HOME);
    S.backpack.visible = true;
    S.put(S.me, ME_W[0], ME_W[1], 1.2, { armR: [-1.5, 0, 0.2], armL: [-0.2, 0, 0.1] }, 'smile', 0.5);
    S.put(S.bolt, BOLT_W[0], BOLT_W[1], -1.4, { look: [0, 0.1], armR: [-1.1, 0, 0.15] }, 'happy', 0.5);
    orbit(C, T, u, [-0.4, 3.0, -9.5], 0.05, 0.12, 8.6, 7.8, 42, 0.012);
  });
  // 16. "Toast.": ...it lands on my head
  add(w('b2', 0) - 0.12, 'town', DAY, (T, t, u, S, C, fx) => {
    town(S, T, HOME);
    const hd = wp(S.me.head, [0, 1.35, 0]);
    S.put(S.me, ME_W[0], ME_W[1], 1.2, { armR: [-1.5, 0, 0.2], armL: [-0.2, 0, 0.1] }, T > w('b2', 0) + 0.8 ? 'annoyed' : 'smile', 0.5);
    S.backpack.visible = true;
    const tf = toastFly(S, S.bolt, T, w('b2', 0), [hd[0], hd[1], hd[2]], { h: 2.6, d: 0.75 });
    if (tf.u >= 1) tf.t.rotation.set(-Math.PI / 2, 0, 0.3);
    S.put(S.bolt, BOLT_W[0], BOLT_W[1], -1.4, { pop: tf.pop, toastVisible: tf.inSlot, look: [0, 0.2] }, 'grin', 0.5);
    if (T > w('b2', 0)) flashIn(fx, T - w('b2', 0), 0.12);
    orbit(C, T, u, [-0.6, 3.6, -9.5], 0.0, 0.1, 7.6, 7.0, 42, 0.012);
  });
  // 17. "I asked him to help with my math homework."
  add(ls('l09'), 'rooms', ROOM, (T, t, u, S, C) => {
    const [bx, bz] = BEDROOM;
    room(S, BEDROOM);
    S.put(S.me, bx + 7.5, bz - 8.9, 0, { sit: true, armL: [-1.3, 0, 0.1], armR: [-1.4, 0, -0.1], lean: 0.2 }, 'worried', 0.9);
    S.put(S.bolt, bx + 2.0, bz - 6.0, 1.3, { look: [0.4, -0.3] }, 'happy', 0);
    cam(C, T, u, [bx + 4.8, 6.6, bz + 10], [bx + 4.8, 6.2, bz + 8.4], [bx + 4.8, 3.8, bz - 6.0], null, 42, 0.01);
  });
  // 18. "Toast.": on the homework
  add(w('b3', 0) - 0.12, 'rooms', ROOM, (T, t, u, S, C, fx) => {
    const [bx, bz] = BEDROOM;
    room(S, BEDROOM);
    S.put(S.me, bx + 7.5, bz - 8.9, 0, { sit: true, armL: [-1.3, 0, 0.1], armR: [-1.4, 0, -0.1], lean: 0.1 }, T > w('b3', 0) + 0.7 ? 'shock' : 'worried', 0.9);
    const hw = S.homework.position;
    const tf = toastFly(S, S.bolt, T, w('b3', 0), [hw.x, hw.y + 0.15, hw.z], { h: 2.2, d: 0.6 });
    S.put(S.bolt, bx + 2.0, bz - 6.0, 1.3, { pop: tf.pop, toastVisible: tf.inSlot }, 'grin', 0);
    if (T > w('b3', 0) + 0.7) { S.homework.material = S.homeworkBurn; S.toasts[0].visible = T < w('b3', 0) + 0.9; }
    S.burst([hw.x, hw.y + 0.4, hw.z], 3, T > w('b3', 0) + 0.7 ? 1 - clamp((T - w('b3', 0) - 0.7) * 3) : 0);
    if (T < w('b3', 0) + 0.7) cam(C, T, u, [bx + 5.0, 6.4, bz + 5.0], [bx + 5.0, 6.2, bz + 4.2], [bx + 5.0, 4.0, bz - 6.0], null, 42, 0.01);
    else cam(C, T, 0, [hw.x + 0.2, hw.y + 3.6, hw.z + 1.6], null, [hw.x, hw.y, hw.z - 0.1], null, 40, 0.006);
  });

  // ===== THE BIKE =====
  // 19. "When Brad's robot stepped on my bike,": the giant foot comes down
  const TITAN_BIKE = [BIKE[0] + 3.2, BIKE[1] - 6];
  add(ls('l10'), 'town', DAY, (T, t, u, S, C, fx) => {
    town(S, T, [BIKE[0], BIKE[1]], 1.4);
    const stomp = w('l10', 5);
    const k = clamp((T - (stomp - 0.55)) / 0.55);
    S.put(S.titan, TITAN_BIKE[0] + (1 - k) * 3, TITAN_BIKE[1] - (1 - k) * 8, -0.05, { walk: k < 1 ? Math.PI / 2 + k * Math.PI * 0.5 : Math.PI, head: [0.2, 0] }, null, 0);
    const down = T > stomp;
    S.bike.visible = !down; S.bikeFlat.visible = down;
    S.puffAt(S.dust, [BIKE[0], 0.3, BIKE[1]], T - stomp, { size: 4, spread: 7, rise: 1.5, flat: true });
    const sh = shakeAmt(T, stomp, 0.6, 0.7);
    cam(C, T, u, [BIKE[0] - 9, 2.0, BIKE[1] + 10], [BIKE[0] - 10, 2.4, BIKE[1] + 11], [BIKE[0] + 0.6, 2.2, BIKE[1] - 1.5], [BIKE[0] + 0.6, 4.0, BIKE[1] - 2], 44, 0.01 + sh);
  });
  // 20. "...Bolt rolled right up to it,": tiny toaster, giant leg
  add(w('l10', 7), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, [BIKE[0], BIKE[1]], 1.4);
    S.put(S.titan, TITAN_BIKE[0], TITAN_BIKE[1], -0.05, { head: [0.3, 0] }, null, 0);
    S.bike.visible = false; S.bikeFlat.visible = true;
    const bz = lerp(BIKE[1] + 14, BIKE[1] + 4.4, ease(clamp(u * 1.3)));
    S.put(S.bolt, BIKE[0] - 1.0, bz, Math.PI, { roll: T * 8, look: [0, 0.6], lean: -0.05 }, 'determined', 0);
    cam(C, T, u, [BIKE[0] - 17, 4.2, BIKE[1] + 22], [BIKE[0] - 15, 4.6, BIKE[1] + 20], [BIKE[0], 8, BIKE[1]], [BIKE[0], 10, BIKE[1]], 50, 0.01);
  });
  // 21. "...and said,": looking up the giant from behind Bolt
  add(w('l10', 13), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, [BIKE[0], BIKE[1]], 1.4);
    S.put(S.titan, TITAN_BIKE[0], TITAN_BIKE[1], -0.05, { head: [0.45, 0] }, null, 0);
    S.bike.visible = false; S.bikeFlat.visible = true;
    S.put(S.bolt, BIKE[0] - 1.0, BIKE[1] + 4.4, Math.PI, { look: [0, 0.8], lean: -0.15 }, 'determined', 0);
    const b = wp(S.bolt.shell, [0, 2.2, 0]);
    cam(C, T, u, [b[0] + 1.3, b[1] - 0.6, b[2] + 3.4], [b[0] + 1.0, b[1] - 0.7, b[2] + 3.0], [TITAN_BIKE[0] - 0.5, 13, TITAN_BIKE[1]], null, 62, 0.006);
  });
  // 22. "Toast.": the toast bonks off its shin
  add(w('b4', 0) - 0.12, 'town', DAY, (T, t, u, S, C, fx) => {
    town(S, T, [BIKE[0], BIKE[1]], 1.4);
    S.put(S.titan, TITAN_BIKE[0], TITAN_BIKE[1], -0.05, { head: [0.55, 0] }, null, 0);
    S.bike.visible = false; S.bikeFlat.visible = true;
    const shin = [TITAN_BIKE[0] - 2.4, 6.5, TITAN_BIKE[1] + 1.8];
    const t0 = w('b4', 0);
    const tf = toastFly(S, S.bolt, T, t0, shin, { h: 1.5, d: 0.35 });
    if (tf.u >= 1) { const k = T - t0 - 0.45; tf.t.position.set(shin[0] - 0.6 - k * 1.5, Math.max(0.2, shin[1] + 3 * k - 9 * k * k), shin[2] + 1 + k * 3); tf.t.rotation.set(k * 9, k * 3, 0); }
    S.put(S.bolt, BIKE[0] - 1.0, BIKE[1] + 4.4, Math.PI, { pop: tf.pop, toastVisible: tf.inSlot, look: [0, 0.8] }, 'determined', 0);
    if (T > t0) flashIn(fx, T - t0, 0.12);
    S.burst(shin, 3, tf.u >= 1 && T - t0 < 0.7 ? 1 - (T - t0 - 0.45) * 4 : 0);
    cam(C, T, u, [BIKE[0] - 8, 3.0, BIKE[1] + 11], [BIKE[0] - 8.6, 3.2, BIKE[1] + 11.6], [BIKE[0] - 0.4, 5.2, BIKE[1] + 0.5], null, 48, 0.012);
  });
  // 23. "Everyone laughed.": kids and Brad crack up
  const KID_SPOTS = [[-12, -9.0], [-14.6, -10.2], [-9.6, -10.8], [-17, -9.2], [-7.2, -9.4]];
  add(ls('l11'), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, [-10, -9]);
    S.bike.visible = false; S.bikeFlat.visible = true;
    KID_SPOTS.forEach(([x, z], i) => S.put(S.kids[i], x, z, 0.4 - i * 0.15, { lean: -0.25 + Math.sin(T * 9 + i) * 0.08, armL: [-0.6, 0, 0.6], armR: [-0.6, 0, -0.6] }, 'laugh', 0.5));
    S.put(S.brad, -11, -7.6, 0.2, { lean: -0.3 + Math.sin(T * 10) * 0.06, armL: [-0.8, 0, 0.9], armR: [-0.8, 0, -0.9] }, 'laugh', 0.5);
    orbit(C, T, u, [-11.5, 3.6, -9], 0.15, 0.1, 9.2, 8.4, 42, 0.02);
  });
  // 24. "Brad called him Junkbot.": Brad points
  add(w('l11', 2), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, [-10, -9]);
    S.bike.visible = false; S.bikeFlat.visible = true;
    S.put(S.brad, -11, -7.6, 1.1, { armR: [-1.6, 0, -0.1], lean: -0.1 }, 'smirk', 0.5);
    S.put(S.bolt, -5.2, -7.0, -1.6, { look: [0, -0.2] }, 'sad', 0.5);
    const hd = wp(S.brad.head, [0, 0.6, 0]);
    orbit(C, T, u, [hd[0] + 0.6, hd[1] - 1.0, hd[2]], 0.75, 0.05, 6.6, 5.8, 40, 0.01);
  });
  // 25. "And the name stuck.": chalk on the sidewalk, Bolt sad at the end of the arrow
  add(w('l11', 6), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, [-10, -9]);
    S.chalk.visible = true;
    S.put(S.bolt, -7.0, -9.4, -1.3, { look: [-0.3, -0.5], lean: 0.12 }, 'sad', 0.5);
    cam(C, T, u, [-10.0, 20, -0.5], [-9.9, 18.5, -1.5], [-10.0, 0.5, -9.4], [-9.9, 0.8, -9.2], 50, 0.01);
  });

  // ===== THE RACE =====
  const RS = (t) => -22 + t * 30;            // the leaders' distance along the lane
  // 26. "At the robot race,": they zoom past
  add(ls('l12'), 'town', { ...DAY, bloom: [0.4, 0.5, 0.85] }, (T, t, u, S, C) => {
    town(S, T, RACE, 1.5);
    S.crowdRace.visible = true; S.crowdRace.update(T, { mode: 'cheer' });
    S.racers.forEach((b, i) => {
      const p = racePos(RS(t) - i * 4.5, 16 + (i % 3) * 3.2);
      if (b instanceof Object && b.flames) S.put(b, p[0], p[1], p[2], { fly: 0.9, flame: 1, t: T }, 'happy', 1.4 + (i % 2) * 0.8);
      else S.put(b, p[0], p[1], p[2], { roll: T * 12, lean: 0.3 }, 'happy', 0.05);
    });
    const p = racePos(RS(t) - 5, 20);
    cam(C, T, 0, [RACE[0] - 6, 2.4, RACE[1] + 11.5], null, [lerp(RACE[0] - 6, p[0], 0.6), 2.6, p[1]], null, 50, 0.02);
  });
  // 27. "Bolt came last.": the pack disappears, Bolt wobbles off the start
  add(w('l12', 4), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, RACE, 1.5);
    S.crowdRace.visible = true; S.crowdRace.update(T, { mode: 'laugh' });
    S.racers.forEach((b, i) => {
      const p = racePos(RS(t + 1.2) + 60 - i * 4.5, 16 + (i % 3) * 3.2);
      if (b.flames) S.put(b, p[0], p[1], p[2], { fly: 0.9, flame: 1, t: T }, 'happy', 1.4); else S.put(b, p[0], p[1], p[2], { roll: T * 12, lean: 0.3 }, 'happy', 0.05);
    });
    const p = racePos(2 + t * 1.2, 20);
    S.put(S.bolt, p[0], p[1], p[2] + Math.sin(T * 6) * 0.15, { roll: T * 3, tilt: Math.sin(T * 6) * 0.08, look: [0, 0] }, 'determined', 0.05);
    orbit(C, T, u, [p[0], 2.2, p[1]], -0.9, 0.08, 7.0, 6.2, 42, 0.012);
  });
  // 28. "By forty minutes.": sunset, empty stands, Bolt crosses the line, I clap
  add(w('l12', 7), 'town', GOLD, (T, t, u, S, C) => {
    town(S, T, RACE, 1.5); S.setGolden(1);
    const p = racePos(-1.6 + t * 1.0, 20);
    S.put(S.bolt, p[0], p[1], p[2], { roll: T * 3, look: [0, 0], armL: [-2.6, 0, -0.4], armR: [-2.6, 0, 0.4] }, 'happy', 0.05);
    const cl = Math.sin(T * 12) > 0;
    S.put(S.me, RACE[0] + 4, RACE[1] + 30.4, Math.PI, { armL: [-1.4, 0, cl ? 0.7 : 0.2], armR: [-1.4, 0, cl ? -0.7 : -0.2] }, 'proud', 1.2);
    cam(C, T, u, [RACE[0] - 8, 4.2, RACE[1] + 8], [RACE[0] - 9, 4.6, RACE[1] + 7], [RACE[0] + 1, 2.6, RACE[1] + 24], null, 44, 0.01);
  });

  // ===== THE WISH =====
  // 29. "So one night, I said it.": my room at night, arms crossed
  add(ls('l13'), 'rooms', NIGHT, (T, t, u, S, C) => {
    const [bx, bz] = BEDROOM;
    room(S, BEDROOM); S.setNight(true);
    S.lamp.position.set(...S.deskLampPos); S.lamp.intensity = 35;
    S.put(S.me, S.bedPos[0] + 2.6, S.bedPos[1] + 3.0, 0.6, { sit: true, armL: [-1.4, 0, 1.2], armR: [-1.4, 0, -1.2] }, 'annoyed', 1.7);
    S.put(S.bolt, S.boltSpot[0], S.boltSpot[1], -0.3, { look: [-0.3, 0] }, 'happy', 0);
    orbit(C, T, u, [bx - 4.0, 3.8, bz - 3.6], 0.12, 0.15, 14, 13, 42, 0.008);
  });
  // 30. "I wish I just had a normal robot.": slow push on Bolt; his face falls
  add(w('l13', 6), 'rooms', NIGHT, (T, t, u, S, C) => {
    room(S, BEDROOM); S.setNight(true);
    S.lamp.position.set(...S.deskLampPos); S.lamp.intensity = 35;
    const sad = T > w('l13', 12);
    S.put(S.me, S.bedPos[0] + 2.6, S.bedPos[1] + 3.0, 0.6, { sit: true, armL: [-1.4, 0, 1.2], armR: [-1.4, 0, -1.2] }, 'annoyed', 1.7);
    S.put(S.bolt, S.boltSpot[0], S.boltSpot[1], -0.3, { look: sad ? [0, -0.5] : [-0.3, 0], lean: sad ? 0.12 : 0 }, sad ? 'sad' : 'happy', 0);
    orbit(C, T, u, wp(S.bolt.shell, [0, 1.8, 0]), -0.2, 0.08, 6.4, 4.6, 40, 0.006, easeIn);
  });
  // 31. "The next morning, Bolt was gone.": his empty spot
  add(ls('l14'), 'rooms', ROOM, (T, t, u, S, C) => {
    const [bx, bz] = BEDROOM;
    room(S, BEDROOM);
    S.sorryToast.visible = true;
    S.put(S.me, S.bedPos[0] + 1.4, S.bedPos[1] + 1.0, 0.8, { sit: true, armL: [-0.4, 0, 0.3], armR: [-0.4, 0, -0.3] }, 'shock', 2.4);
    orbit(C, T, u, [bx - 4.6, 3.4, bz - 4.6], 0.25, 0.18, 13.5, 12.5, 44, 0.008);
  });
  // 32. "He left me one piece of toast. It said, sorry kid.": the note
  add(w('l14', 6), 'rooms', ROOM, (T, t, u, S, C) => {
    room(S, BEDROOM);
    S.sorryToast.visible = true;
    const p = S.sorryToast.position;
    cam(C, T, u, [p.x + 0.4, 3.6, p.z + 2.0], [p.x + 0.2, 2.6, p.z + 1.2], [p.x, 0.2, p.z - 0.05], null, 40, 0.004);
  });

  // ===== THE SEARCH =====
  // 33. "I searched the whole town.": running down the street, calling
  add(ls('l15'), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, [-40, -10]);
    const x = -30 - t * 8;
    S.put(S.me, x, -9.4, -Math.PI / 2, { walk: T * 11, walkAmp: 0.9, armR: [-2.4, 0, -0.8], lean: 0.15 }, 'worried', 0.5);
    cam(C, T, 0, [x - 9, 4, -2], null, [x, 3.4, -9.4], null, 44, 0.02);
  });
  // 34. "And I found him at the junkyard,": wide, the little toaster in the scrap
  add(w('l15', 5), 'town', GOLD, (T, t, u, S, C) => {
    town(S, T, JUNK, 1.6); S.setGolden(1);
    S.put(S.bolt, JUNK[0] + 2, JUNK[1] - 6, Math.PI + 0.3, { extras: true, armR: [-1.6, 0, 0.3], armL: [-0.2, 0, -2.2], fan: T * 20 }, 'sad', 0);
    S.put(S.me, JUNK[0] - 1, JUNK[1] - 47, 0, { armL: [-0.4, 0, 0.3], armR: [-0.4, 0, -0.3] }, 'shock', 0);
    cam(C, T, u, [JUNK[0] - 4, 9, JUNK[1] - 62], [JUNK[0] - 3, 8, JUNK[1] - 57], [JUNK[0] + 2, 3, JUNK[1] - 6], null, 40, 0.01);
  });
  // 35. "taping a fan, an umbrella and a car horn to himself.": close, the tape goes round
  add(ls('l16'), 'town', GOLD, (T, t, u, S, C) => {
    town(S, T, JUNK, 1.6); S.setGolden(1);
    S.put(S.bolt, JUNK[0] + 2, JUNK[1] - 6, Math.PI + 0.3, { extras: true, armR: [-1.4 + Math.sin(T * 5) * 0.5, 0, -1.2], armL: [-0.2, 0, -2.2], fan: T * 18, look: [0, -0.3] }, 'determined', 0);
    const c = wp(S.bolt.shell, [0, 1.8, 0]);
    orbit(C, T, u, [c[0], c[1] + 0.8, c[2]], Math.PI + 0.3 + 0.35, 0.12, 9.0, 8.0, 42, 0.01, ease, -0.3);
  });
  // 36. "Trying to be a normal robot.": honk ... flap ... flop
  add(w('l16', 11), 'town', GOLD, (T, t, u, S, C) => {
    town(S, T, JUNK, 1.6); S.setGolden(1);
    const hop = Math.max(0, Math.sin(clamp((T - w('l16', 13)) / 0.6) * Math.PI)) * 1.2;
    S.put(S.bolt, JUNK[0] + 2, JUNK[1] - 6, Math.PI + 0.3, { extras: true, fan: T * 40, jump: hop, armL: [-0.4, 0, -2.0 - Math.sin(T * 14) * 0.4], armR: [-0.4, 0, 2.0 + Math.sin(T * 14) * 0.4], look: [0, 0.4] }, 'grin', 0);
    const c = wp(S.bolt.shell, [0, 1.4, 0]);
    orbit(C, T, u, [c[0], c[1] + 1.0 - hop * 0.6, c[2]], Math.PI + 0.3, 0.06, 9.4, 8.8, 42, 0.01);
  });
  // 37. "For me.": sad little face
  add(w('l16', 17), 'town', GOLD, (T, t, u, S, C) => {
    town(S, T, JUNK, 1.6); S.setGolden(1);
    S.put(S.bolt, JUNK[0] + 2, JUNK[1] - 6, Math.PI + 0.3, { extras: true, fan: T * 3, look: [0, -0.5], lean: 0.15, armL: [-0.2, 0, -2.2] }, 'sad', 0);
    const c = wp(S.bolt.shell, [0, 2.0, 0.6]);
    orbit(C, T, u, c, Math.PI + 0.3, 0.05, 5.4, 4.8, 40, 0.006);
  });
  // 38. "I told him I didn't want a normal robot.": I kneel beside him
  add(ls('l17'), 'town', GOLD, (T, t, u, S, C) => {
    town(S, T, JUNK, 1.6); S.setGolden(1);
    const bx = JUNK[0] + 2, bz = JUNK[1] - 6;
    const fy = Math.PI + 0.3, mx = bx + Math.sin(fy) * 2.8, mz = bz + Math.cos(fy) * 2.8;
    S.put(S.bolt, bx, bz, fy, { extras: true, look: [0, 0.1], fan: T * 3, armL: [-0.2, 0, -2.2] }, 'sad', 0);
    S.put(S.me, mx, mz, fy - Math.PI, { legL: [-1.4, 0, 0], legR: [0.2, 0, 0], armR: [-1.3, 0, 0.1] }, 'sweet', -1.1);
    orbit(C, T, u, [(bx + mx) / 2, 2.8, (bz + mz) / 2], fy - Math.PI / 2 - 0.6, 0.08, 8.4, 7.6, 42, 0.008);
  });
  // 39. "I wanted him.": hug; his face turns to a heart
  add(w('l17', 9), 'town', GOLD, (T, t, u, S, C) => {
    town(S, T, JUNK, 1.6); S.setGolden(1);
    const bx = JUNK[0] + 2, bz = JUNK[1] - 6;
    const love = T > w('l17', 10) + 0.25;
    const fy = Math.PI + 0.3, sx = -Math.cos(fy), sz = Math.sin(fy);   // Bolt's left side
    const mx = bx + sx * 2.35, mz = bz + sz * 2.35;
    S.put(S.bolt, bx, bz, fy, { extras: true, look: [0.3, 0.2], armL: love ? [-0.5, 0, -1.3] : [-0.2, 0, -2.2], armR: [0.1, 0, 0.2] }, love ? 'love' : 'shock', 0);
    S.put(S.me, mx, mz, fy + 0.15, { legL: [-1.4, 0, 0], legR: [0.2, 0, 0], armR: [-0.25, 0, 1.3], armL: [0.1, 0, -0.15], tilt: 0.1 }, love ? 'sweet' : 'happy', -1.1);
    S.heart(wp(S.bolt.shell, [0, 3.8, 0.4]), 4, love ? 0.6 + 0.3 * Math.sin(T * 6) : 0);
    orbit(C, T, u, [(bx + mx) / 2, 3.2, (bz + mz) / 2], fy + 0.2, 0.1, 10.6, 9.4, 42, 0.006);
  });

  // ===== THE CHAMPIONSHIP =====
  // 40. "Then came the Robot Championship.": aerial, confetti
  add(ls('l18'), 'town', HOT, (T, t, u, S, C) => {
    town(S, T, ARENA, 1.8);
    arenaCrowd(S, T, 'cheer');
    S.setConfetti([ARENA[0], 6, ARENA[1] - 10], T, 60, 30);
    S.put(S.titan, TITAN_IN[0] + 20, TITAN_IN[1] - 20, -1.0, {}, null, 0); S.titan.root.visible = false;
    cam(C, T, u, [ARENA[0] + 100, 74, ARENA[1] + 14], [ARENA[0] + 74, 50, ARENA[1] + 8], [ARENA[0] - 4, 0, ARENA[1] - 4], null, 46, 0.02, easeOut);
  });
  // 41. "The whole town was there.": the stands, cheering
  add(w('l18', 5), 'town', HOT, (T, t, u, S, C) => {
    town(S, T, ARENA, 1.8);
    const a = 1.25, r0 = [ARENA[0] + Math.cos(a) * 43, ARENA[1] + Math.sin(a) * 43];
    arenaCrowd(S, T, 'cheer', null, null, (p) => p.y > 1.5 || Math.hypot(p.x - r0[0], p.z - r0[1]) > 5);
    S.put(S.mayor, ARENA[0] + Math.cos(a) * 43, ARENA[1] + Math.sin(a) * 43, a + Math.PI, { armL: [-2.6, 0, -0.3], armR: [-2.6, 0, 0.3] }, 'happy', 1.4);
    S.put(S.jake, ARENA[0] + Math.cos(a - 0.08) * 43, ARENA[1] + Math.sin(a - 0.08) * 43, a + Math.PI, { armL: [-2.8, 0, -0.4], armR: [-2.8, 0, 0.4] }, 'starry', 1.4);
    S.put(S.emma, ARENA[0] + Math.cos(a + 0.07) * 43, ARENA[1] + Math.sin(a + 0.07) * 43, a + Math.PI, { armL: [-2.8, 0, -0.4], armR: [-2.8, 0, 0.4] }, 'happy', 1.4);
    const c = [ARENA[0] + Math.cos(a) * 44, 5.6, ARENA[1] + Math.sin(a) * 44];
    orbit(C, T, u, c, Math.atan2(-Math.cos(a), -Math.sin(a)), 0.14, 16, 14, 44, 0.015);
  });
  // the giant's path into the arena
  const titanWalk = (T, t0, t1, a, b) => { const k = clamp((T - t0) / (t1 - t0)); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), k]; };
  // 42. "But when Brad's giant robot stepped into the arena,": stomp, stomp
  add(ls('l19'), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, ARENA, 1.8);
    arenaCrowd(S, T, 'gasp', 'shock', TITAN_IN);
    const [x, z] = titanWalk(T, ls('l19'), w('l19', 9), [TITAN_IN[0] + 14, TITAN_IN[1] - 4], TITAN_IN);
    S.put(S.titan, x, z, face(x, z, ARENA[0], ARENA[1]), { walk: T * 2.6 }, null, 0);
    const step = Math.abs(Math.sin(T * 2.6));
    S.put(S.brad, ARENA[0] + 22, ARENA[1] + 2, -2.2, { armR: [-1.4, 0, -0.1] }, 'smug', 0); S.remote.visible = true;
    cam(C, T, u, [ARENA[0] + 2, 3.2, ARENA[1] + 18], [ARENA[0] + 4, 3.4, ARENA[1] + 16], [x, 14, z], null, 54, 0.02 + (step < 0.15 ? 0.15 : 0));
  });
  // 43. "...its eyes turned red.": close on the visor, red flash
  add(w('l19', 9), 'town', HOT, (T, t, u, S, C, fx) => {
    town(S, T, ARENA, 1.8);
    const red = smooth(w('l19', 11), w('l19', 12) + 0.1, T);
    S.put(S.titan, TITAN_IN[0], TITAN_IN[1], face(TITAN_IN[0], TITAN_IN[1], ARENA[0], ARENA[1]), { head: [0.05, 0] }, null, 0);
    S.titan.setEyes(red);
    const e = wp(S.titan.head, [0, 2.3, 2.4]);
    S.eyeGlow.visible = red > 0.05; S.eyeGlow.material.opacity = red * 0.8; S.eyeGlow.position.set(e[0], e[1], e[2]); S.eyeGlow.scale.set(9, 4, 1);
    if (red > 0.5) fx.flash = Math.max(fx.flash || 0, 0.25 * (1 - clamp((T - w('l19', 12)) / 0.3)));
    orbit(C, T, u, e, face(TITAN_IN[0], TITAN_IN[1], ARENA[0], ARENA[1]), -0.05, 7.5, 6.0, 40, 0.01 + red * 0.03);
  });
  // 44. "It smashed the stage.": fist down, planks fly
  add(ls('l20'), 'town', HOT, (T, t, u, S, C) => {
    town(S, T, ARENA, 1.8);
    arenaCrowd(S, T, 'gasp', 'scared', [ARENA[0], STAGE_Z]);
    const hit = w('l20', 3) - 0.1;
    const sm = clamp((T - (hit - 0.45)) / 0.45);
    const tx = ARENA[0] + 9, tz = STAGE_Z + 14;
    S.titan.setEyes(1);
    S.put(S.titan, tx, tz, Math.PI + 0.25, { smashR: easeIn(sm), head: [0.3, 0] }, null, 0);
    if (T > hit) { const k = clamp((T - hit) / 0.3); S.stageParts.forEach(({ m, x }, i) => { if (i === 2 || i === 1) { m.position.y = 1.3 - k * 1.1; m.rotation.z = (i === 1 ? 0.25 : -0.3) * k; m.rotation.x = 0.15 * k; } }); }
    S.setDebris([ARENA[0] + 5, 3, STAGE_Z + 2], T - hit, { v: 16 });
    S.puffAt(S.dust, [ARENA[0] + 5, 1, STAGE_Z + 3], T - hit, { size: 6, spread: 10, rise: 4 });
    cam(C, T, u, [ARENA[0] - 8, 7, STAGE_Z + 44], [ARENA[0] - 7, 7.4, STAGE_Z + 42], [ARENA[0] + 6, 10, STAGE_Z + 8], null, 52, 0.02 + shakeAmt(T, hit, 0.5, 0.6));
  });
  // 45. "It smashed the cotton candy stand.": pink everywhere
  add(w('l20', 4), 'town', HOT, (T, t, u, S, C) => {
    town(S, T, ARENA, 1.8);
    S.stageParts.forEach(({ m }, i) => { if (i > 0) { m.position.y = 0.2; m.rotation.z = i === 1 ? 0.25 : -0.3; m.rotation.x = 0.15; } });
    const hit = w('l20', 9) - 0.1;
    const sm = clamp((T - (hit - 0.4)) / 0.4);
    S.titan.setEyes(1);
    S.put(S.titan, CANDY[0] + 9, CANDY[1] + 4, -1.4, { smashL: easeIn(sm), head: [0.3, 0] }, null, 0);
    S.candy.visible = T < hit;
    S.puffAt(S.pink, [CANDY[0], 4, CANDY[1]], T - hit, { size: 7, spread: 12, rise: 8, dur: 2.2, seed: 3 });
    S.setDebris([CANDY[0], 3, CANDY[1]], T - hit, { v: 14, seed: 2 });
    cam(C, T, u, [CANDY[0] + 2, 5, CANDY[1] + 28], [CANDY[0] + 1, 5.4, CANDY[1] + 26], [CANDY[0] + 3, 6, CANDY[1]], null, 50, 0.02 + shakeAmt(T, hit, 0.5, 0.6));
  });
  // 46. "And it was heading for the crowd.": low, it walks at the stands; screams
  add(w('l20', 10), 'town', HOT, (T, t, u, S, C) => {
    town(S, T, ARENA, 1.8);
    arenaCrowd(S, T, 'gasp', 'scream', [TITAN_MID[0], TITAN_MID[1]]);
    const [x, z] = titanWalk(T, w('l20', 10), le('l20') + 1.0, TITAN_MID, [TITAN_MID[0] - 1, TITAN_MID[1] + 6]);
    S.titan.setEyes(1);
    S.put(S.titan, x, z, 0.05, { walk: T * 2.4, head: [0.15, 0] }, null, 0);
    cam(C, T, u, [ARENA[0] + 4, 2.4, ARENA[1] + 34], [ARENA[0] + 4, 2.6, ARENA[1] + 33], [x, 14, z], null, 54, 0.03);
  });
  // 47. "Jake's robot got swatted like a fly.": zips at its head ... SWAT
  add(ls('l21'), 'town', HOT, (T, t, u, S, C, fx) => {
    town(S, T, ARENA, 1.8);
    arenaCrowd(S, T, 'gasp', 'shock', TITAN_MID);
    S.titan.setEyes(1);
    const swat = w('l21', 3);
    const sw = clamp((T - (swat - 0.35)) / 0.35);
    S.put(S.titan, TITAN_MID[0] - 1, TITAN_MID[1] + 6, 0.05, { swat: easeIn(sw), head: [0.0, -0.3] }, null, 0);
    const hd = wp(S.titan.head, [0, 2, 0]);
    let p, face2 = 'neutral', spin = 0;
    if (T < swat) { const k = clamp((T - ls('l21')) / (swat - ls('l21'))); p = [hd[0] + 14 - k * 9, hd[1] - 6 + k * 5, hd[2] + 8 - k * 4]; }
    else { const k = T - swat; p = [hd[0] + 5 - k * 9, hd[1] - 1 + 4 * k - 14 * k * k, hd[2] + 4 + k * 18]; face2 = 'dizzy'; spin = k * 14; }
    S.put(S.jakeBot, p[0], p[2], -1.2, { fly: 0.9, flame: T < swat ? 1 : 0.3, t: T, spin }, face2, p[1]);
    if (T > swat) flashIn(fx, T - swat, 0.12);
    S.burst([hd[0] + 4.5, hd[1] - 1, hd[2] + 4], 6, T > swat ? 1 - clamp((T - swat) * 4) : 0);
    cam(C, T, u, [hd[0] + 5, hd[1] - 9, hd[2] + 30], [hd[0] + 3, hd[1] - 9, hd[2] + 30], [hd[0] + 2, hd[1] - 2, hd[2]], null, 50, 0.02 + shakeAmt(T, swat, 0.3, 0.4));
  });
  // 48. "Emma's robot tried to talk to it.": tiny screen, big feet
  add(w('l21', 7), 'town', HOT, (T, t, u, S, C) => {
    town(S, T, ARENA, 1.8);
    S.titan.setEyes(1);
    const tz = TITAN_MID[1] + 6;
    S.put(S.titan, TITAN_MID[0] - 1, tz, 0.05, { head: [0.5, 0] }, null, 0);
    S.podium.visible = false; S.trophy.visible = false;   // keep the podium out of this low angle
    const err = T > w('l21', 14);
    S.put(S.emmaBot, TITAN_MID[0] - 1, tz + 5, Math.PI - 0.5, err ? { lean: -0.7, tilt: 0.4 } : { wave: T * 6 }, err ? 'error' : 'talk', 0);
    cam(C, T, u, [TITAN_MID[0] + 10.5, 2.4, tz + 2.2], [TITAN_MID[0] + 10.0, 2.5, tz + 2.5], [TITAN_MID[0] - 1, 5.5, tz + 3.0], null, 60, 0.015);
  });
  // 49. "It did not work.": ERROR, knocked over
  add(w('l21', 14), 'town', HOT, (T, t, u, S, C) => {
    town(S, T, ARENA, 1.8);
    S.titan.setEyes(1);
    const tz = TITAN_MID[1] + 6;
    S.put(S.titan, TITAN_MID[0] - 1, tz, 0.05, { head: [0.5, 0], walk: Math.PI / 2 + t * 1.5 }, null, 0);
    const k = clamp(t / 0.35);
    S.put(S.emmaBot, TITAN_MID[0] - 1, tz + 5 + k * 2.4, Math.PI - 0.5, { lean: -1.5 * easeOut(k), tilt: 0.3 }, 'error', 0);
    const c = wp(S.emmaBot.head, [0, 0.65, 0.5]);
    orbit(C, T, u, c, Math.PI + 0.4, 0.5, 4.6, 4.0, 40, 0.02);
  });
  // 50. "Its off switch was on top of its head.": crane up its body to the button
  add(ls('l22'), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, ARENA, 1.8);
    S.titan.setEyes(1);
    S.put(S.titan, TITAN_STOP[0], TITAN_STOP[1], 0.05, { walk: T * 2.0, head: [0.1, 0] }, null, 0);
    const sw = wp(S.titan.switchG, [0, 1, 0]);
    cam(C, T, u, [sw[0] + 5, 6, sw[2] + 18], [sw[0] + 3, sw[1] + 6, sw[2] + 9], [sw[0], 10, sw[2]], [sw[0], sw[1], sw[2]], 50, 0.015, (x) => ease(clamp(x * 1.45)));
  });
  // 51. "Forty feet up.": from above the button, everyone tiny below
  add(w('l22', 9), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, ARENA, 1.8);
    arenaCrowd(S, T, 'gasp', 'scared', TITAN_STOP);
    S.titan.setEyes(1);
    S.put(S.titan, TITAN_STOP[0], TITAN_STOP[1], 0.05, { head: [0.1, 0] }, null, 0);
    S.put(S.bolt, BOLT_A[0], BOLT_A[1], Math.PI, { look: [0, 0.8] }, 'determined', 0);
    S.put(S.me, BOLT_A[0] - 4, BOLT_A[1] + 8, Math.PI, { armL: [-0.4, 0, 0.3], armR: [-0.4, 0, -0.3] }, 'scared', 0);
    const sw = wp(S.titan.switchG, [0, 1, 0]);
    cam(C, T, u, [sw[0] + 2.5, sw[1] + 4, sw[2] - 1.5], [sw[0] + 2.2, sw[1] + 5, sw[2] - 2.0], [BOLT_A[0] - 2, 0, BOLT_A[1] + 4], null, 54, 0.02);
  });
  // 52. "Then Bolt rolled forward.": alone on the sand
  add(ls('l23'), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, ARENA, 1.8);
    arenaCrowd(S, T, 'idle', 'shock', BOLT_A);
    S.titan.setEyes(1);
    S.put(S.titan, TITAN_STOP[0], TITAN_STOP[1], 0.05, { head: [0.35, 0] }, null, 0);
    const z = lerp(BOLT_A[1] + 7, BOLT_A[1], ease(clamp(u * 1.4)));
    S.put(S.bolt, BOLT_A[0], z, Math.PI, { roll: T * 6, look: [0, 0.6] }, 'determined', 0);
    S.put(S.me, BOLT_A[0] - 4, BOLT_A[1] + 9, Math.PI, { armR: [-1.6, 0, -0.2] }, 'worried', 0);
    cam(C, T, u, [BOLT_A[0] + 5, 2.0, BOLT_A[1] + 16], [BOLT_A[0] + 4, 2.2, BOLT_A[1] + 14], [BOLT_A[0], 8, BOLT_A[1] - 8], null, 52, 0.01);
  });
  // 53. "He turned his toast dial all the way up to ten,": the knob goes round
  add(w('l23', 4), 'town', HOT, (T, t, u, S, C) => {
    town(S, T, ARENA, 1.8);
    const k = smooth(w('l23', 5), w('l23', 14) + 0.2, T);
    S.put(S.bolt, BOLT_A[0], BOLT_A[1], Math.PI, { dial: 0.3 + 0.7 * k, armR: [-1.0, 0, -0.9], look: [0, 0.6], squash: 0.18 * k, tilt: Math.sin(T * 40) * 0.01 * k }, 'determined', 0);
    const d = wp(S.bolt.dial, [0, 0, 0]);
    const e = wp(S.bolt.shell, [0, 1.9, 0.6]);
    if (T < w('l23', 9)) orbit(C, T, 0, d, Math.PI + 0.25, 0.1, 2.2, 2.2, 40, 0.004);
    else orbit(C, T, (T - w('l23', 9)) / 1.2, e, Math.PI - 0.1, 0.05, 5.0, 3.8, 40, 0.006 + k * 0.03, easeIn);
  });
  // 54. "and popped.": BOOM
  add(ls('l24') - 0.1, 'town', HOT, (T, t, u, S, C, fx) => {
    town(S, T, ARENA, 1.8);
    arenaCrowd(S, T, 'gasp', 'shock', BOLT_A);
    const p = w('l24', 1);
    const sq = T < p ? smooth(ls('l24'), p, T) : 0;
    const up = T > p ? (T - p) * 20 : 0;
    S.put(S.bolt, BOLT_A[0], BOLT_A[1], Math.PI, { squash: 0.5 * sq, jump: up, withBase: true, pop: T > p ? 1 : 0, dial: 1, armL: T > p ? [-2.9, 0, 0.3] : undefined, armR: T > p ? [-2.9, 0, -0.3] : undefined }, T > p ? 'grin' : 'determined', 0);
    S.puffAt(S.smoke, [BOLT_A[0], 0.6, BOLT_A[1]], T - p, { size: 5, spread: 6, rise: 1.2, flat: true });
    if (T > p) flashIn(fx, T - p, 0.22);
    S.burst([BOLT_A[0], 1.5, BOLT_A[1]], 14, T > p ? 1 - clamp((T - p) * 2) : 0);
    cam(C, T, u, [BOLT_A[0] + 2, 1.4 + up * 0.45, BOLT_A[1] - 10], null, [BOLT_A[0], 2.6 + up * 0.9, BOLT_A[1]], null, 50, 0.02 + shakeAmt(T, p, 0.5, 0.5));
  });
  // 55. "He flew higher than any toast in history,": up through the sky, slow spin
  add(ls('l25'), 'town', { ...HOT, bloom: [0.6, 0.6, 0.75] }, (T, t, u, S, C) => {
    town(S, T, ARENA, 1.8);
    const y = 34 + t * 2.5;
    S.put(S.bolt, ARENA[0], ARENA[1] + 4, Math.PI + t * 0.7, { jump: 0, withBase: true, armL: [-2.9, 0, -0.6], armR: [-2.9, 0, 0.6], look: [0, 0.5], pop: 1, tilt: Math.sin(t * 2) * 0.2 }, 'grin', y);
    for (let k = 0; k < 2; k++) { const tt = S.toasts[k]; tt.visible = true; tt.position.set(ARENA[0] + (k ? 2.4 : -2.2) + Math.sin(t * 2 + k) * 0.4, y + 6 + k * 1.6 + t * 1.1, ARENA[1] + 4 + (k ? -1 : 1)); tt.rotation.set(t * 3 + k, t * 2, 0); }
    S.setConfetti([ARENA[0], 6, ARENA[1]], T, 60, 30);
    cam(C, T, u, [ARENA[0] + 10, y - 4, ARENA[1] + 18], [ARENA[0] + 8, y + 1, ARENA[1] + 15], [ARENA[0], y + 2, ARENA[1] + 4], [ARENA[0], y + 3, ARENA[1] + 4], 48, 0.02);
  });
  // 56. "and landed right on the switch.": CLICK
  add(w('l25', 8), 'town', HOT, (T, t, u, S, C, fx) => {
    town(S, T, ARENA, 1.8);
    arenaCrowd(S, T, 'gasp', 'shock', TITAN_STOP);
    const land = w('l25', 13);
    S.put(S.titan, TITAN_STOP[0], TITAN_STOP[1], 0.05, { head: [0.1, 0], press: T > land ? 1 : 0 }, null, 0);
    S.titan.setEyes(T > land + 0.15 ? -1 : 1);
    const sw = wp(S.titan.switchG, [0, 0, 0]);
    const k = clamp((T - (land - 1.0)) / 1.0);
    const y = lerp(sw[1] + 16, sw[1] + 1.2, easeIn(k));
    S.put(S.bolt, sw[0], sw[2], Math.PI + (1 - k) * 2, { look: [0, -0.5], squash: T > land ? 0.3 * (1 - clamp((T - land) / 0.3)) : 0, armL: [-2.6, 0, -0.6], armR: [-2.6, 0, 0.6] }, T > land ? 'grin' : 'shock', y);
    if (T > land) flashIn(fx, T - land, 0.15);
    S.burst([sw[0], sw[1] + 1.5, sw[2]], 9, T > land ? 1 - clamp((T - land) * 3) : 0);
    cam(C, T, u, [sw[0] + 7, sw[1] + 3, sw[2] + 9], [sw[0] + 6.5, sw[1] + 2.6, sw[2] + 8.5], [sw[0], sw[1] + 2, sw[2]], null, 46, 0.01 + shakeAmt(T, land, 0.2, 0.4));
  });
  // 57. (beat) the giant powers down and sits with a THUD
  add(le('l25') + 0.05, 'town', DAY, (T, t, u, S, C) => {
    town(S, T, ARENA, 1.8);
    arenaCrowd(S, T, 'idle', 'shock', TITAN_STOP);
    S.titan.setEyes(-1);
    const sl = easeIn(clamp(t / 0.7));
    S.put(S.titan, TITAN_STOP[0], TITAN_STOP[1], 0.05, { slump: sl, press: 1 }, null, 0);
    const sw = wp(S.titan.switchG, [0, 0, 0]);
    S.put(S.bolt, sw[0], sw[2], Math.PI, { look: [0, 0], armL: [-2.6, 0, -0.6], armR: [-2.6, 0, 0.6] }, 'grin', sw[1] + 1.2);
    S.puffAt(S.dust, [TITAN_STOP[0], 0.5, TITAN_STOP[1]], t - 0.7, { size: 8, spread: 16, rise: 3, flat: true });
    cam(C, T, u, [TITAN_STOP[0] + 18, 8, TITAN_STOP[1] + 44], [TITAN_STOP[0] + 16, 9, TITAN_STOP[1] + 42], [TITAN_STOP[0], 13, TITAN_STOP[1]], null, 48, 0.01 + shakeAmt(T, le('l25') + 0.75, 0.5, 0.6));
  });
  // 58. "The whole town went crazy.": confetti, kids lift Bolt up
  add(ls('l26') - 0.15, 'town', HOT, (T, t, u, S, C) => {
    town(S, T, ARENA, 1.8);
    arenaCrowd(S, T, 'cheer', null, BOLT_A);
    S.setConfetti([BOLT_A[0], 4, BOLT_A[1]], T, 30, 20);
    S.put(S.titan, TITAN_STOP[0], TITAN_STOP[1], 0.05, { slump: 1, press: 1 }, null, 0); S.titan.setEyes(-1);
    const bob = Math.abs(Math.sin(T * 6)) * 0.6;
    S.put(S.bolt, BOLT_A[0], BOLT_A[1] + 4, Math.PI * 0.95, { armL: [-2.8, 0, -0.5], armR: [-2.8, 0, 0.5], look: [0, 0.2] }, 'grin', 4.6 + bob);
    [[-2, 2.4], [2, 2.6], [-1.6, 5.8], [1.8, 5.6]].forEach(([dx, dz], i) => S.put(S.kids[i], BOLT_A[0] + dx, BOLT_A[1] + 4 + dz - 2, Math.PI, { armL: [-3.0, 0, 0.3], armR: [-3.0, 0, -0.3], bob: bob * 0.5 }, 'laugh', 0));
    S.put(S.me, BOLT_A[0] + 4.6, BOLT_A[1] + 1.2, Math.PI + 0.5, { armL: [-2.8, 0, -0.5], armR: [-2.8, 0, 0.5], bob }, 'starry', 0);
    orbit(C, T, u, [BOLT_A[0] + 1, 5, BOLT_A[1] + 4], Math.PI + 0.25, 0.12, 13, 12, 46, 0.02);
  });
  // 59. "Bolt won the championship.": top of the podium, medal on
  add(ls('l27'), 'town', HOT, (T, t, u, S, C) => {
    town(S, T, ARENA, 1.8);
    arenaCrowd(S, T, 'clap', 'happy', [ARENA[0], ARENA[1] - 4]);
    S.medal.visible = true;
    S.setConfetti([ARENA[0], 4, ARENA[1] - 4], T, 26, 16);
    S.put(S.bolt, ARENA[0], ARENA[1] - 4, 0, { armL: [-2.8, 0, -0.4], armR: [-2.8, 0, 0.4], look: [0, 0.1] }, 'grin', 3.0);
    S.put(S.mayor, ARENA[0] + 4.6, ARENA[1] - 2.2, -0.5, { armL: [-0.6, 0, 0.3], armR: [-0.6, 0, -0.3] }, 'happy', 0);
    S.put(S.me, ARENA[0] - 4.6, ARENA[1] - 2.0, 0.5, { armL: [-2.8, 0, -0.4], armR: [-2.8, 0, 0.4] }, 'starry', 0);
    S.trophy.position.set(ARENA[0] - 3.8, 2.0, ARENA[1] - 4);
    orbit(C, T, u, [ARENA[0], 4.6, ARENA[1] - 3], 0.0, 0.08, 12, 10.5, 44, 0.01);
  });
  // 60. "Brad even asked if Bolt could teach his robot to make toast.": sheepish Brad, the giant sits behind him
  add(w('l27', 4), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, ARENA, 1.8);
    S.medal.visible = true;
    S.put(S.titan, ARENA[0] - 4, ARENA[1] - 20, 0.3, { slump: 0.6, head: [-0.1, 0.2] }, null, 0); S.titan.setEyes(0);
    S.put(S.bolt, ARENA[0] + 1.6, ARENA[1] + 4, -1.2, { look: [0, 0.1] }, 'neutral', 0);
    S.put(S.brad, ARENA[0] - 2.2, ARENA[1] + 4.6, 1.3, { armL: [-0.7, 0, 0.6], armR: [-0.7, 0, -0.6], lean: 0.12 }, 'shy', 0);
    orbit(C, T, u, [ARENA[0] - 0.3, 4.4, ARENA[1] + 4.3], 0.0, 0.1, 14.5, 13.5, 44, 0.01);
  });
  // 61. "And for the first time ever, Bolt said a different word.": the hush, he thinks
  add(ls('l28'), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, ARENA, 1.8);
    arenaCrowd(S, T, 'idle', 'shock', [ARENA[0], ARENA[1] + 4]);
    S.medal.visible = true;
    S.put(S.bolt, ARENA[0] + 1.6, ARENA[1] + 4, -1.2, { look: [0.2, 0.6], tilt: 0.12 }, 'neutral', 0);
    S.put(S.brad, ARENA[0] - 2.2, ARENA[1] + 4.6, 1.3, { armL: [-0.7, 0, 0.6], armR: [-0.7, 0, -0.6], lean: 0.2 }, 'hush', 0);
    const c = wp(S.bolt.shell, [0, 2.0, 0.6]);
    orbit(C, T, u, c, -0.6, 0.05, 6.0, 4.8, 40, 0.006, easeIn);
  });
  // 62. "No.": flat. Then Brad's face
  add(w('b5', 0) - 0.12, 'town', DAY, (T, t, u, S, C) => {
    town(S, T, ARENA, 1.8);
    S.medal.visible = true;
    const after = T > le('b5') + 0.1;
    S.put(S.bolt, ARENA[0] + 1.6, ARENA[1] + 4, -1.2, { look: [-0.3, 0] }, after ? 'happy' : 'determined', 0);
    S.put(S.brad, ARENA[0] - 2.2, ARENA[1] + 4.6, 1.3, { armL: [-0.7, 0, 0.6], armR: [-0.7, 0, -0.6], lean: -0.1 }, after ? 'shock' : 'hush', 0);
    if (!after) { const c = wp(S.bolt.shell, [0, 1.9, 0.6]); orbit(C, T, 0, c, -0.9, 0.0, 4.4, 4.4, 40, 0.004); }
    else { arenaCrowd(S, T, 'laugh', 'laugh', [ARENA[0], ARENA[1] + 4]); const hd = wp(S.brad.head, [0, 0.6, 0]); orbit(C, T, (T - le('b5')) / 1.2, [hd[0], hd[1] - 0.6, hd[2]], 1.0, 0.05, 4.4, 3.8, 40, 0.01); }
  });

  // ===== THE TWIST =====
  // 63. "Now every kid wants a toaster robot.": kids hugging toasters on the street
  add(ls('l29'), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, [-20, -9]);
    [-29.4, -25.5, -21.6].forEach((x, i) => {
      const wave = i === 1 ? { armR: [-2.7, 0, 0.5 + Math.sin(T * 8) * 0.3] } : {};
      S.put(S.kids[i], x, -10.8, 0.1 - (i - 1) * 0.2, wave, i === 1 ? 'laugh' : 'happy', 0.5);
      if (i !== 1) S.put(S.kidBolts[i], x + (i ? 0.4 : -0.4), -8.4, 0.1 - (i - 1) * 0.2, { look: [0, 0.1], armL: [-0.2, 0, -0.5], armR: [-0.2, 0, 0.5], wobble: T * 6 }, 'grin', 0.5);
    });
    S.put(S.kidBolts[1], -25.5, -7.8, 0.05, { armL: [-2.6, 0, -0.6], armR: [-2.6, 0, 0.6], look: [0, 0.2] }, 'happy', 0.5);
    S.put(S.bolt, -30.4, -6.2, 0.45, { look: [0.5, 0], armR: [-0.3, 0, 0.6] }, 'grin', 0.5);
    S.medal.visible = true;
    orbit(C, T, u, [-26.2, 3.0, -8.8], 0.12, 0.12, 14, 13, 44, 0.015);
  });
  // 64. "But last night, I caught Bolt in the kitchen,": me in pyjamas, peeking
  add(w('l29', 7), 'rooms', NIGHT, (T, t, u, S, C) => {
    const [kx, kz] = KITCHEN;
    room(S, KITCHEN); S.setNight(true);
    S.lamp.position.set(kx + 1, 9, kz + 3); S.lamp.intensity = 45;
    S.put(S.mePJ, kx + 5.6, kz + 1.6, -1.25, { armL: [-1.2, 0, 0.3], armR: [-0.3, 0, 0.1], lean: 0.12 }, 'shock', 0);
    S.put(S.bolt, kx - 1.0, kz - 1.2, 1.0, { armL: [-1.8, 0, -0.5], armR: [-1.2, 0, 0.4] }, 'grin', 0);
    S.put(S.micro, kx + 1.4, kz - 0.4, -1.3, { tilt: 0.1 }, 'shock', 0);
    cam(C, T, u, [kx + 2.8, 5.4, kz + 21], [kx + 2.6, 5.0, kz + 19.4], [kx + 2.3, 3.0, kz - 0.4], null, 42, 0.01);
  });
  // 65. "...teaching our microwave to walk.": wobble, wobble, step
  add(w('l29', 16), 'rooms', NIGHT, (T, t, u, S, C) => {
    const [kx, kz] = KITCHEN;
    room(S, KITCHEN); S.setNight(true);
    S.lamp.position.set(kx + 1, 9, kz + 3); S.lamp.intensity = 45;
    const st = Math.max(0, t - 0.3);
    S.put(S.micro, kx - 0.4 + st * 0.9, kz + 0.5, 1.1, { walk: st * 5 }, 'happy', 0);
    S.put(S.bolt, kx - 4.2 + st * 0.6, kz - 1.0, 1.1, { armL: [-2.6, 0, -0.5 - Math.sin(T * 6) * 0.3], armR: [-2.6, 0, 0.5 + Math.sin(T * 6) * 0.3], roll: st * 2 }, 'grin', 0);
    orbit(C, T, u, [kx - 1.6 + st * 0.75, 2.8, kz], 0.3, 0.1, 11.5, 10, 42, 0.01);
  });

  shots.sort((a, b) => a.start - b.start);
  return { shots };
}
