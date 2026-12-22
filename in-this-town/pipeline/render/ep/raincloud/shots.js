// Shot list for "In This Town - The Rain Cloud" (Part 17). Bright Roblox style, cuts every 1–3 s.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeTown, makeRooms, HOME, LEO_H, COOKIE_H, FISH, WEATHER_AT, SQUARE, SCHOOL, BEE, LUNCH, DINING } from './sets.js';

export const makers = { town: () => makeTown(), rooms: () => makeRooms() };
// white one-word captions; the characters' own words are big and yellow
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
  // frame a target: yaw = direction the camera sits (0 = +z side), h = world height visible at the target
  const orbit = (C, T, u, tgt, yaw, pitch, h0, h1 = h0, fov = 40, shake = 0.01, e = ease, dyaw = 0, tgt2 = null) => {
    const k = e(clamp(u)), h = lerp(h0, h1, k), yw = yaw + dyaw * k;
    const d = h / 2 / Math.tan(fov * Math.PI / 360);
    const t = tgt2 ? lerpV(tgt, tgt2, k) : tgt;
    cam(C, T, 0, [t[0] + Math.sin(yw) * Math.cos(pitch) * d, t[1] + Math.sin(pitch) * d, t[2] + Math.cos(yw) * Math.cos(pitch) * d], null, t, null, fov, shake);
  };
  const wp = (obj, off = [0, 0, 0]) => { obj.updateWorldMatrix(true, false); const v = new THREE.Vector3(...off); obj.localToWorld(v); return [v.x, v.y, v.z]; };
  const face = (ax, az, bx, bz) => Math.atan2(bx - ax, bz - az);
  const pop = (T, t0, d = 0.5) => clamp((T - t0) / d);
  const flashIn = (fx, t, d = 0.18, a = 0.8) => { if (t >= 0) fx.flash = Math.max(fx.flash || 0, a * (1 - clamp(t / d))); };
  const shakeAmt = (T, t0, a = 0.35, d = 0.6) => (T >= t0 && T < t0 + d ? a * (1 - (T - t0) / d) : 0);
  const above = (c, h = 1.9) => wp(c.head, [0, 1.6 + h, 0]);
  const shots = [];
  const add = (start, set, fx, run) => shots.push({ start, set, fx, run });

  const DAY = { exposure: 1.0, bloom: [0.32, 0.45, 0.88], vignette: 0.2, sat: 1.14 };
  const SUNNY = { exposure: 1.04, bloom: [0.45, 0.5, 0.84], vignette: 0.2, sat: 1.18 };
  const GOLD = { exposure: 0.97, bloom: [0.34, 0.45, 0.87], vignette: 0.32, sat: 1.12 };
  const GREY = { exposure: 0.98, bloom: [0.3, 0.45, 0.9], vignette: 0.32, sat: 0.95 };
  const ROOM = { exposure: 0.96, bloom: [0.26, 0.42, 0.92], vignette: 0.26, sat: 1.14 };

  // ---------- reusable staging ----------
  const town = (S, T, sun = [0, -10], mood = 0) => { S.reset(T); S.sunAt(sun[0], sun[1], 1); S.setMood(mood); };
  const room = (S) => { S.reset(); S.light(DINING[0], DINING[1]); };
  const [hx, hz] = HOME, [lx, lz] = LEO_H, [cx] = COOKIE_H;
  // Grandma in her rocking chair on our porch
  const ROCK = [hx - 3.6, hz + 2.5];
  const grandmaRocks = (S, T, face = 'smile', pose = {}) => {
    const r = Math.sin(T * 1.6) * 0.06;
    S.rocker.rotation.x = r;
    S.put(S.grandma, ROCK[0], ROCK[1], 0.25, { sit: true, armL: [-0.7, 0, 0.15], armR: [-0.7, 0, -0.15], lean: -0.08 + r, ...pose }, face, 2.3);
  };
  const KX = cx - 1.0, KZ = -9.4;     // the cookie kid on the sidewalk
  const LEO_SEAT = [lx - 1.3, lz + 4.4], ME_SEAT = [lx + 1.5, lz + 4.4];

  // ===== THE RULE =====
  // 1. "In this town, every time you tell a lie,": down onto our sunny street
  add(0, 'town', SUNNY, (T, t, u, S, C) => {
    town(S, T, [cx, -10]);
    S.put(S.cookieKid, KX, KZ, 0.2, { armR: [0.4, 0, 0.1], armL: [0.2, 0, -0.1] }, 'nervousGrin', 0.5);
    S.put(S.cookieMom, KX + 3.4, KZ - 0.8, -1.3, { armL: [-0.3, 0, 0.9], armR: [-0.3, 0, -0.9] }, 'serious', 0.5);
    for (let k = 0; k < 3; k++) S.put(S.kids[k], -40 + k * 9 + t * 2.2, 9.6 - k * 0.6, Math.PI / 2, { walk: T * 7 + k }, 'happy', 0.5);
    S.put(S.fisher, FISH[0], FISH[1] + 4.6, 0, { armR: [-0.6, 0, 0.1] }, 'happy', 0.5);
    cam(C, T, u, [cx + 34, 34, 40], [cx + 16, 14, 18], [cx + 6, 2, -12], [cx + 2, 3.5, -10.5], 46, 0.02, easeOut);
  });
  // 2. "...a little rain cloud pops up over your head.": the cookie jar is empty; he shakes his head. POP.
  add(w('l01', 9), 'town', SUNNY, (T, t, u, S, C) => {
    town(S, T, [cx, -10]);
    const shake = Math.sin(T * 14) * 0.35 * smooth(2.4, 2.6, T) * (1 - smooth(3.2, 3.4, T));
    S.put(S.cookieKid, KX, KZ, 0.35, { armR: [0.5, 0, 0.1], armL: [0.3, 0, -0.1], head: [0, shake, 0] }, 'nervousGrin', 0.5);
    S.crumbs.visible = true; S.cookie.visible = true;
    S.put(S.cookieMom, KX + 3.4, KZ - 0.8, -1.3, { armR: [-1.6, 0, -0.5], armL: [-0.3, 0, 0.9] }, 'serious', 0.5);
    const tp = w('l01', 13);
    S.cloud(0, above(S.cookieKid, 1.5), T, { s: 0.85, pop: pop(T, tp, 0.55), rain: 0.25 * smooth(tp + 0.5, tp + 1.1, T), floor: 0.5, puddle: 0 });
    S.burst(above(S.cookieKid, 1.5), 4, T > tp ? 1 - clamp((T - tp) * 3) : 0);
    orbit(C, T, u, [KX + 1.6, 3.6, KZ - 0.4], 0.12, 0.1, 9.5, 8.4, 42, 0.01);
  });
  // 3. "I didn't eat the cookie!": close, crumbs on his face; the rain gets heavier
  add(ls('k1') - 0.1, 'town', SUNNY, (T, t, u, S, C) => {
    town(S, T, [cx, -10]);
    S.put(S.cookieKid, KX, KZ, 0.2, { armL: [-0.3, 0, 0.3], armR: [-0.3, 0, -0.3], head: [-0.1, 0, 0] }, T > w('k1', 4) ? 'nervousGrin' : 'yell', 0.5);
    S.crumbs.visible = true;
    S.cloud(0, above(S.cookieKid, 1.5), T, { s: 0.85, rain: lerp(0.3, 0.7, smooth(w('k1', 4), w('k1', 4) + 0.4, T)), floor: 0.5, dark: 0.15 });
    orbit(C, T, u, wp(S.cookieKid.head, [0, 1.0, 0]), 0.25, 0.02, 4.6, 4.0, 40, 0.012);
  });
  // 4. "Small lies get a drizzle.": soggy, his mom shakes her head
  add(ls('l02'), 'town', SUNNY, (T, t, u, S, C) => {
    town(S, T, [cx, -10]);
    S.put(S.cookieKid, KX, KZ, 0.2, { armL: [0.1, 0, 0.1], armR: [0.1, 0, -0.1], head: [0.25, 0, 0] }, 'annoyed', 0.5);
    S.crumbs.visible = true;
    S.put(S.cookieMom, KX + 3.4, KZ - 0.8, -1.3, { armL: [-0.3, 0, 0.9], armR: [-0.3, 0, -0.9], head: [0, Math.sin(T * 7) * 0.25, 0] }, 'serious', 0.5);
    S.cloud(0, above(S.cookieKid, 1.5), T, { s: 0.85, rain: 0.45, floor: 0.5, dark: 0.1, puddle: 1.4, puddleY: 0.53 });
    orbit(C, T, u, [KX + 1.7, 4.0, KZ - 0.4], -0.25, 0.12, 11, 10, 42, 0.01, ease, 0.12);
  });
  // 5. "Big lies get a thunderstorm.": "I caught it myself!" (the price tag says otherwise)
  add(w('l02', 5), 'town', GREY, (T, t, u, S, C, fx) => {
    town(S, T, [FISH[0], -10], 2);
    const fz = FISH[1] + 4.8;
    S.put(S.fisher, FISH[0], fz, 0.1, { armR: [-1.45, 0, -0.1], armL: [-2.6, 0, -0.5] }, 'nervousGrin', 0.5);
    S.bigFish.visible = true;
    const zap = w('l02', 9) + 0.1;
    S.cloud(1, [FISH[0] + 0.3, 12.5, fz], T, { s: 2.3, dark: 0.95, rain: 1, floor: 0.5, rx: 1.5, bolt: (T > zap && T < zap + 0.14) || (T > zap + 0.3 && T < zap + 0.42) ? 1 : 0, puddle: 2.2, puddleY: 0.53, speed: 20 });
    if (T > zap) { flashIn(fx, T - zap, 0.12, 0.9); flashIn(fx, T - zap - 0.3, 0.12, 0.7); }
    if (T > zap && T < zap + 0.5) S.fisher.setFace('panic');
    cam(C, T, u, [FISH[0] - 3.5, 2.2, fz + 13], [FISH[0] - 3.0, 2.4, fz + 11.5], [FISH[0], 6.5, fz], null, 50, 0.015 + shakeAmt(T, zap, 0.25, 0.4));
  });

  // ===== THE TOWN'S LIARS =====
  const [dx, dz] = DINING;
  const DAD_AT = [dx - 3, dz - 7.6], ME_AT = [dx + 3, dz - 7.6], MOM_SEAT = [dx - 7.6, dz - 3];
  // 6. "My dad tells my mom he loves her meatloaf.": thumbs up. POP.
  add(ls('l03'), 'rooms', ROOM, (T, t, u, S, C) => {
    room(S);
    const loves = w('l03', 6);
    S.put(S.dad, DAD_AT[0], DAD_AT[1], 0, { sit: true, armR: T > loves ? [-2.2, 0, -0.2] : [-1.2, 0, -0.1], armL: [-1.2, 0, 0.1] }, T > loves ? 'nervousGrin' : 'smile', 0.69);
    S.put(S.mom, dx + 0.9, dz - 6.9, -0.65, { armR: [-1.45, 0, -0.25], armL: [-0.3, 0, 0.1] }, 'proud', 0);
    S.momLoaf.visible = true; S.loaf.visible = false;
    const tp = w('l03', 8);
    S.cloud(0, above(S.dad, 1.4), T, { s: 0.85, pop: pop(T, tp, 0.5), rain: 0.4 * smooth(tp + 0.4, tp + 0.8, T), floor: 3.4 });
    S.burst(above(S.dad, 1.4), 3, T > tp ? 1 - clamp((T - tp) * 3) : 0);
    orbit(C, T, u, [dx - 1.1, 5.6, dz - 7.0], 0.1, 0.12, 11.5, 10.5, 42, 0.01);
  });
  // 7. "So he brings an umbrella to dinner.": umbrella up, chewing bravely
  add(w('l03', 9), 'rooms', ROOM, (T, t, u, S, C) => {
    room(S);
    S.put(S.dad, DAD_AT[0], DAD_AT[1], 0, { sit: true, armL: [-2.6, 0, 0], armR: [-1.6 + Math.abs(Math.sin(T * 5)) * 0.4, 0, -0.2] }, 'chew', 0.69);
    S.umbDad.visible = true; S.fork.visible = true;
    S.put(S.mom, MOM_SEAT[0], MOM_SEAT[1], Math.PI / 2, { sit: true, armL: [-1.0, 0, 0.3], armR: [-1.0, 0, -0.3] }, 'proud', 0.69);
    S.put(S.me, ME_AT[0], ME_AT[1], 0, { sit: true, armL: [-1.1, 0, 0.1], armR: [-1.1, 0, -0.1] }, 'nervous', 0.9);
    // the drops land on the canopy
    const ct = wp(S.umbDad.userData.canopy, [0, 1.0, 0]);
    S.cloud(0, [ct[0], ct[1] + 2.0, ct[2]], T, { s: 0.85, rain: 0.55, floor: ct[1] });
    orbit(C, T, u, [dx - 3.3, 7.0, dz - 7.0], 0.2, 0.1, 13, 12, 42, 0.01);
  });
  // 8. "Every Tuesday.": the calendar
  add(w('l03', 16), 'rooms', ROOM, (T, t, u, S, C) => {
    room(S);
    const c = S.calendar.position;
    cam(C, T, u, [c.x + 0.6, c.y + 0.2, c.z + 7.8], [c.x + 0.3, c.y + 0.1, c.z + 6.4], [c.x, c.y - 0.1, c.z], null, 40, 0.006);
  });
  // 9. "Our weatherman says it'll be sunny tomorrow.": big smile at the camera ... POP
  const [wx, wz] = WEATHER_AT;
  const weatherman = (S, T, pose, face) => S.put(S.weather, wx, wz, Math.PI + 0.15, pose, face, 0.5);
  add(ls('l04'), 'town', SUNNY, (T, t, u, S, C) => {
    town(S, T, [wx, 0]);
    weatherman(S, T, { armL: [-1.5, 0, 0.9 + Math.sin(T * 4) * 0.05], armR: [-0.5, 0, -0.2] }, 'hugeGrin');
    const tp = w('l04', 5) + 0.1;
    S.cloud(0, above(S.weather, 1.5), T, { s: 0.9, pop: pop(T, tp, 0.55), rain: 0.5 * smooth(tp + 0.3, tp + 0.8, T), floor: 0.5 });
    S.burst(above(S.weather, 1.5), 4, T > tp ? 1 - clamp((T - tp) * 3) : 0);
    cam(C, T, u, [wx - 4.6, 5.6, wz - 12.5], [wx - 3.9, 5.4, wz - 11], [wx + 0.7, 5.0, wz], null, 44, 0.01);
  });
  // 10. "Every single day.": still smiling, still raining
  add(w('l04', 7), 'town', SUNNY, (T, t, u, S, C) => {
    town(S, T, [wx, 0]);
    weatherman(S, T, { armL: [-2.4, 0, 0.3], armR: [-0.3, 0, -0.2] }, 'nervousGrin');
    S.cloud(0, above(S.weather, 1.5), T, { s: 0.9, rain: 0.7, floor: 0.5, dark: 0.2, puddle: 1.2, puddleY: 0.53 });
    orbit(C, T, u, wp(S.weather.head, [0, 0.8, 0]), Math.PI + 0.35, 0.04, 6.5, 5.5, 40, 0.01);
  });
  // 11. "He's always soaking wet.": a puddle, a sneeze, a thumbs up
  add(w('l04', 10), 'town', SUNNY, (T, t, u, S, C) => {
    town(S, T, [wx, 0]);
    const sneeze = le('l04') + 0.02, sn = T > sneeze && T < sneeze + 0.45;
    weatherman(S, T, { armR: [-1.05, 0, -0.3], armL: [0.1, 0, 0.1], lean: sn ? 0.35 : 0, head: [sn ? 0.3 : 0, 0, 0] }, sn ? 'shut' : 'nervousGrin');
    S.cloud(0, above(S.weather, 1.5), T, { s: 0.9, rain: 0.45, floor: 0.5, dark: 0.35, puddle: 2.4, puddleY: 0.53 });
    const hd = wp(S.weather.head, [0, 0.2, 0]);
    cam(C, T, u, [hd[0] - 2.4, hd[1] - 0.6, hd[2] - 8.2], [hd[0] - 2.0, hd[1] - 0.7, hd[2] - 7.2], [hd[0], hd[1] - 1.4, hd[2]], null, 44, 0.01);
  });
  // 12. "And the mayor gives all of his speeches": the square, umbrellas everywhere, thunder
  const [qx, qz] = SQUARE;
  add(ls('l05'), 'town', GREY, (T, t, u, S, C, fx) => {
    town(S, T, [qx, -10], 2);
    S.crowd.update(T, { mode: 'idle', look: [qx, qz - 14] }); S.crowd.visible = true;
    S.crowdUmbs.forEach((um) => { um.visible = true; });
    S.put(S.mayor, qx, qz - 15.4, 0, { armL: [-2.4, 0, -0.6], armR: [-2.2, 0, 0.6] }, 'proud', 0.9);
    const zap = w('l05', 7);
    S.cloud(1, [qx, 27, qz - 15], T, { s: 6.5, dark: 1, rain: 1, floor: 13.5, rx: 1.4, bolt: (T > zap && T < zap + 0.15) ? 1 : 0, speed: 24 });
    S.cloud(2, [qx - 18, 30, qz - 10], T, { s: 4, dark: 0.8, rain: 1, floor: 3.2, rx: 1.6, speed: 24 });
    S.cloud(3, [qx + 18, 29, qz - 12], T, { s: 4, dark: 0.8, rain: 1, floor: 3.2, rx: 1.6, speed: 24 });
    if (T > zap) flashIn(fx, T - zap, 0.15, 0.9);
    cam(C, T, u, [qx + 8, 16, qz + 46], [qx + 6, 12, qz + 38], [qx, 10, qz - 10], null, 50, 0.015 + shakeAmt(T, zap, 0.2, 0.4));
  });
  // 13. "...from inside a tent.": the mayor, dry, under the striped roof
  add(w('l05', 8), 'town', GREY, (T, t, u, S, C, fx) => {
    town(S, T, [qx, -10], 2);
    S.put(S.mayor, qx, qz - 15.6, 0, { armL: [-1.4, 0, 0.6 + Math.sin(T * 3) * 0.1], armR: [-2.4, 0, 0.3] }, 'proud', 0.9);
    S.cloud(1, [qx, 27, qz - 15], T, { s: 6.5, dark: 1, rain: 1, floor: 13.5, rx: 1.4, speed: 24 });
    S.cloud(2, [qx, 19, qz - 3], T, { s: 3, dark: 0.9, rain: 1, floor: 0.4, rx: 1.4, speed: 24 });
    cam(C, T, u, [qx + 3.5, 5.0, qz + 6], [qx + 2.5, 4.8, qz + 3], [qx, 5.6, qz - 15], null, 48, 0.01);
  });

  // ===== GRANDMA =====
  // 14. "But my grandma has never had a single cloud.": sunny porch, rocking
  add(ls('l06'), 'town', SUNNY, (T, t, u, S, C) => {
    town(S, T, [hx, -6]);
    grandmaRocks(S, T, 'sweet');
    S.put(S.me, hx + 2.2, hz + 6.4, -0.5, { armL: [0, 0, -0.1], armR: [0, 0, 0.1] }, 'happy', 0.25);
    cam(C, T, u, [hx + 3.5, 5.4, hz + 16], [hx + 2.6, 5.2, hz + 13.5], [hx - 1.6, 4.4, hz + 2.6], null, 44, 0.01);
  });
  // 15. "Not once, in seventy years.": tilt up over Grandma's house to a perfectly clear sky
  add(w('l06', 9), 'town', SUNNY, (T, t, u, S, C) => {
    town(S, T, [hx, -6]);
    grandmaRocks(S, T, 'sweet');
    S.burst([hx - 2, 21, hz - 3], 7, 0.55 + 0.25 * Math.sin(T * 4));
    cam(C, T, u, [hx + 1.5, 3.8, hz + 17], [hx + 1.5, 3.2, hz + 15], [hx - 1.5, 5.5, hz + 1], [hx - 1, 13, hz - 2], 50, 0.008);
  });
  // 16. "She just tells the truth.": close, warm
  add(w('l06', 14), 'town', SUNNY, (T, t, u, S, C) => {
    town(S, T, [hx, -6]);
    grandmaRocks(S, T, 'smile');
    orbit(C, T, u, wp(S.grandma.head, [0, 0.7, 0]), 0.55, 0.05, 4.6, 4.0, 40, 0.008);
  });
  // 17. "When I showed her my drawing of a horse,": from Grandma's chair: so proud
  add(ls('l07'), 'town', SUNNY, (T, t, u, S, C) => {
    town(S, T, [hx, -6]);
    grandmaRocks(S, T, 'smile');
    const M = [ROCK[0] + 1.6, ROCK[1] + 6.6];
    S.put(S.me, M[0], M[1], face(M[0], M[1], ROCK[0], ROCK[1]), { armR: [-1.5, 0, 0.0], armL: [-1.5, 0, 0.0] }, 'starry', 0.06);
    S.drawing.visible = true;
    const g = wp(S.grandma.head, [0, 0.4, 0]), d = wp(S.drawing), mh = wp(S.me.head, [0, 0.4, 0]);
    cam(C, T, u, [g[0] + 1.3, g[1] + 0.3, g[2] - 0.4], [g[0] + 1.2, g[1] + 0.1, g[2] + 0.3], [(d[0] + mh[0]) / 2, (d[1] + mh[1]) / 2, (d[2] + mh[2]) / 2], null, 48, 0.008);
  });
  // 18. "It looks like a potato.": she holds it up next to her face
  add(ls('g1') - 0.1, 'town', SUNNY, (T, t, u, S, C) => {
    town(S, T, [hx, -6]);
    grandmaRocks(S, T, 'neutral', { armR: [-1.7, 0, 0.12] });
    S.drawingG.visible = true;
    const g = wp(S.grandma.head, [0, 0.3, 0]), d = wp(S.drawingG);
    orbit(C, T, u, [(g[0] + d[0]) / 2, (g[1] + d[1]) / 2 + 0.2, (g[2] + d[2]) / 2], 0.3, 0.03, 6.8, 6.2, 40, 0.008);
  });
  // 19. "Sunny.": wide, a sparkle over her, I sulk
  add(ls('l08') - 0.05, 'town', SUNNY, (T, t, u, S, C) => {
    town(S, T, [hx, -6]);
    grandmaRocks(S, T, 'happy');
    const M = [ROCK[0] + 3.4, ROCK[1] + 2.2];
    S.put(S.me, M[0], M[1], face(M[0], M[1], ROCK[0], ROCK[1]) + 0.6, { armL: [-0.3, 0, 0.9], armR: [-0.3, 0, -0.9] }, 'annoyed', 1.25);
    S.burst(wp(S.grandma.head, [0, 2.4, 0]), 4, 0.5 + 0.3 * Math.sin(T * 8));
    orbit(C, T, u, [ROCK[0] + 1.7, 4.6, ROCK[1] + 1.4], 0.2, 0.12, 12, 11.4, 42, 0.008);
  });
  // 20. "When I lost the spelling bee, she said,": KAT
  const [bx, bz] = BEE;
  add(ls('l09'), 'town', SUNNY, (T, t, u, S, C) => {
    town(S, T, [bx, -10]);
    S.put(S.me, bx, bz - 5.6, 0, { armL: [0.1, 0, 0.1], armR: [0.1, 0, -0.1], head: [0.3, 0, 0] }, 'worried', 2.6);
    S.kids.slice(0, 3).forEach((k, i) => S.put(k, bx - 7 + i * 2.8, bz - 9.5, 0, { sit: true, armL: [-0.4, 0, 0.2], armR: [-0.4, 0, -0.2] }, ['smirk', 'happy', 'shock'][i], 2.6 + 0.9));
    orbit(C, T, u, [bx + 2.0, 5.8, bz - 6.2], -0.08, 0.1, 13.5, 12.5, 44, 0.01);
  });
  // 21. "You spelled cat with a K.": Grandma pats my head
  add(ls('g2') - 0.1, 'town', SUNNY, (T, t, u, S, C) => {
    town(S, T, [bx, -10]);
    const pat = Math.abs(Math.sin(T * 6)) * 0.15;
    S.put(S.me, bx - 3.4, bz - 1.6, 0, { sit: true, armL: [-0.6, 0, 0.2], armR: [-0.6, 0, -0.2], head: [0.25, 0, 0] }, 'worried', 1.03);
    S.put(S.grandma, bx - 5.6, bz + 0.2, face(bx - 5.6, bz + 0.2, bx - 3.4, bz - 1.6), { armR: [-2.4 + pat, 0, -0.15], armL: [0, 0, -0.1] }, 'neutral', 0);
    orbit(C, T, u, [bx - 4.4, 4.9, bz - 0.8], 0.15, 0.1, 8.2, 7.4, 42, 0.008);
  });
  // 22. "Also sunny.": her smile, sparkle; my face in my hands
  add(ls('l10') - 0.05, 'town', SUNNY, (T, t, u, S, C) => {
    town(S, T, [bx, -10]);
    S.put(S.me, bx - 3.4, bz - 1.6, 0, { sit: true, armL: [-2.6, 0, 0.55], armR: [-2.6, 0, -0.55], head: [0.35, 0, 0] }, 'shut', 1.03);
    S.put(S.grandma, bx - 5.6, bz + 0.2, 0.5, { armL: [-0.3, 0, 0.1], armR: [-0.3, 0, -0.1] }, 'happy', 0);
    S.burst(wp(S.grandma.head, [0.9, 1.6, 0.5]), 3, 0.7 + 0.3 * Math.sin(T * 9));
    S.sunbeam([bx - 5.6, 0, bz + 0.2], 18, 2.2, 0.1);
    orbit(C, T, u, [bx - 4.4, 4.6, bz - 0.8], 0.2, 0.08, 7.8, 7.2, 42, 0.008);
  });
  // ===== LEO =====
  // 23. "Then a new kid moved in next door.": the moving truck; I watch from our side
  add(ls('l11'), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, [lx, -10]); S.moveDay.visible = true;
    const L = [lx + 0.4, lz + 8.2];
    S.put(S.leo, L[0], L[1], Math.PI, { walk: 0, armL: [-1.3, 0, 0.25], armR: [-1.3, 0, -0.25], head: [0.35, 0, 0] }, 'worried', 0.06);
    S.box.visible = true;
    S.cloud(0, above(S.leo, 1.4), T, { s: 0.8, rain: 0.35, dark: 0.45, floor: 0.06 });
    cam(C, T, u, [lx - 5, 26, 15], [lx - 4, 21, 10], [lx + 3, 2.5, -9], [lx + 2, 3, -11], 46, 0.012);
  });
  // 24. "His name was Leo.": head down, carrying a box, drizzle
  add(w('l11', 8), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, [lx, -10]); S.moveDay.visible = true;
    const z = lerp(-11.6, -14.6, clamp(t / 1.6));
    S.put(S.leo, lx + 0.2, z, Math.PI, { walk: T * 5, walkAmp: 0.5, armL: [-1.3, 0, 0.25], armR: [-1.3, 0, -0.25], head: [0.3, 0, 0] }, 'worried', 0.06);
    S.box.visible = true;
    S.cloud(0, above(S.leo, 1.4), T, { s: 0.8, rain: 0.4, dark: 0.45, floor: 0.06 });
    orbit(C, T, u, wp(S.leo.head, [0, 0.6, 0]), Math.PI - 0.3, 0.06, 7.2, 6.4, 40, 0.01);
  });
  // 25. "And Leo had a cloud over his head.": crane up from his face to it
  add(ls('l12'), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, [lx, -10]);
    S.put(S.leo, lx + 0.2, lz + 7.2, 0.2, { armL: [0.1, 0, 0.05], armR: [0.1, 0, -0.05], head: [0.25, 0, 0] }, 'worried', 0.06);
    const c = above(S.leo, 1.4);
    S.cloud(0, c, T, { s: 0.8, rain: 0.45, dark: 0.5, floor: 0.06, puddle: 1.2 });
    const h = wp(S.leo.head, [0, 0.6, 0]);
    cam(C, T, u, [h[0] + 1.0, h[1] - 0.6, h[2] + 6.2], [h[0] + 1.0, h[1] + 0.8, h[2] + 6.6], h, [c[0], c[1] - 0.6, c[2]], 42, 0.008);
  });
  // 26. "All the time.": on the sidewalk past sunny neighbours
  add(w('l12', 8), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, [-10, -10]);
    const x = -28 + t * 3.2;
    S.put(S.leo, x, -9.6, Math.PI / 2, { walk: T * 6, walkAmp: 0.6, head: [0.3, 0, 0] }, 'worried', 0.5);
    S.cloud(0, above(S.leo, 1.4), T, { s: 0.8, rain: 0.45, dark: 0.5, floor: 0.5 });
    S.put(S.kids[0], x + 7, 9.6, -Math.PI / 2, { walk: T * 7 }, 'happy', 0.5);
    S.put(S.kids[1], x + 9.5, 10.4, -Math.PI / 2, { walk: T * 7 + 1 }, 'laugh', 0.5);
    S.put(S.cookieMom, x + 5.5 - t * 4, -10.4, -Math.PI / 2, { walk: T * 6 }, 'smile', 0.5);
    cam(C, T, u, [x + 1.5, 4.6, 1.5], [x + 2.2, 4.6, 1.5], [x + 0.6, 3.8, -9.6], [x + 1.4, 3.8, -9.6], 46, 0.01, (k) => k);
  });
  // 27. "Even when he wasn't talking.": lunch alone, the other kids laughing behind him
  const [ux, uz] = LUNCH;
  add(w('l12', 11), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, [ux, -10]);
    S.put(S.leo, ux + 14, uz + 2 + 2.9, Math.PI + 0.1, { sit: true, armL: [-1.2, 0, 0.2], armR: [-1.2, 0, -0.2], head: [0.12, 0, 0] }, 'worried', 0.3);
    S.cloud(0, above(S.leo, 1.3), T, { s: 0.8, rain: 0.35, dark: 0.5, floor: 3.6 });
    const KT = [ux + 19, uz + 17];
    S.kids.slice(0, 4).forEach((k, i) => S.put(k, KT[0] - 2.2 + (i % 2) * 4.4, KT[1] + (i < 2 ? -2.9 : 2.9), i < 2 ? 0 : Math.PI, { sit: true, armL: [-1.1, 0, 0.1], armR: [-1.1 + Math.sin(T * 5 + i) * 0.3, 0, -0.1] }, ['laugh', 'happy', 'smile', 'laugh'][i], 0.3));
    orbit(C, T, u, [ux + 14.8, 5.0, uz + 6], Math.PI + 0.06, 0.14, 10.0, 9.0, 42, 0.01);
  });
  // 28. "The kids at school called him Storm Boy.": pointing, laughing
  add(ls('l13'), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, [ux, -10]);
    const L = [ux - 8, uz - 10];
    S.put(S.leo, L[0], L[1], Math.PI + 0.15, { armL: [0.1, 0, 0.05], armR: [0.1, 0, -0.05], head: [0.4, 0, 0] }, 'worried', 0.3);
    S.cloud(0, above(S.leo, 1.4), T, { s: 0.8, rain: 0.5, dark: 0.55, floor: 0.3, puddle: 1.2, puddleY: 0.32 });
    const sp = [[-4.6, 5.2], [-1.2, 6.4], [2.4, 6.0], [5.4, 4.8], [-6.8, 2.6]];
    S.kids.forEach((k, i) => S.put(k, L[0] + sp[i][0], L[1] + sp[i][1], face(L[0] + sp[i][0], L[1] + sp[i][1], L[0], L[1]),
      i % 2 ? { armR: [-1.6 + Math.sin(T * 8 + i) * 0.1, 0, 0.0], armL: [-0.3, 0, 0.6] } : { armL: [-0.5, 0, 0.5], armR: [-0.5, 0, -0.5], lean: Math.abs(Math.sin(T * 9 + i)) * 0.15 }, 'laugh', 0.3));
    orbit(C, T, u, [L[0], 3.8, L[1] + 2.6], Math.PI - 0.2, 0.22, 15, 13.5, 44, 0.01);
  });
  // 29. "Everyone thought he was the biggest liar in town.": people pull away as he passes
  add(w('l13', 8), 'town', DAY, (T, t, u, S, C) => {
    town(S, T, [cx, -10]);
    const x = cx + 14 - t * 2.6;
    S.put(S.leo, x, -9.2, -Math.PI / 2, { walk: T * 5, walkAmp: 0.5, head: [0.35, 0, 0] }, 'worried', 0.5);
    S.cloud(0, above(S.leo, 1.4), T, { s: 0.8, rain: 0.45, dark: 0.5, floor: 0.5 });
    const k = smooth(1.0, 2.0, t);
    S.put(S.cookieMom, cx + 7.4, lerp(-10.2, -10.9, k), lerp(Math.PI / 2, Math.PI + 0.5, k), { armR: [-0.9, 0, -0.6] }, 'worried', 0.5);
    S.put(S.cookieKid, cx + 6.2, lerp(-10.4, -11.0, k), lerp(Math.PI / 2, Math.PI + 0.3, k), {}, 'shock', 0.5);
    cam(C, T, u, [x - 10, 4.4, -5.2], null, [x - 1.5, 3.6, -10], null, 46, 0.01);
  });
  // ===== GRANDMA'S ANSWER =====
  // 30. "I asked Grandma how someone could lie": evening on the porch
  add(ls('l14'), 'town', GOLD, (T, t, u, S, C) => {
    town(S, T, [hx + 40, -30], 1);
    grandmaRocks(S, T, 'smile');
    S.put(S.me, hx + 1.4, hz + 4.6, -0.9, { sit: true, armL: [-0.7, 0, 0.2], armR: [-0.7, 0, -0.2], head: [0, -0.3, 0] }, 'worried', -0.3);
    orbit(C, T, u, [hx - 1.2, 4.2, hz + 3.4], -0.85, 0.12, 9.6, 8.8, 42, 0.008);
  });
  // 30b. "...without saying anything.": next door, Leo alone in his rain
  add(w('l14', 7), 'town', GOLD, (T, t, u, S, C) => {
    town(S, T, [hx + 40, -30], 1);
    S.put(S.leo, LEO_SEAT[0], LEO_SEAT[1], 0, { sit: true, armL: [-0.7, 0, 0.3], armR: [-0.7, 0, -0.3], head: [0.4, 0, 0] }, 'worried', -0.3);
    S.cloud(0, above(S.leo, 1.3), T, { s: 0.8, rain: 0.45, dark: 0.5, floor: 1.25 });
    orbit(C, T, u, [LEO_SEAT[0], 4.6, LEO_SEAT[1]], 0.3, 0.18, 9.5, 8.5, 42, 0.008);
  });
  // 31. "Some lies, we only tell ourselves.": close on Grandma, golden
  add(ls('g3') - 0.1, 'town', GOLD, (T, t, u, S, C) => {
    town(S, T, [hx + 40, -30], 1);
    grandmaRocks(S, T, 'sweet', { head: [0.05, 0.25, 0] });
    S.put(S.me, hx + 1.4, hz + 4.6, 0.6, { sit: true, armL: [-0.7, 0, 0.2], armR: [-0.7, 0, -0.2] }, 'worried', -0.3);
    orbit(C, T, u, wp(S.grandma.head, [0, 0.6, 0]), 0.85, 0.04, 4.6, 4.0, 40, 0.008);
  });
  // 32. "So I went next door.": across the lawn
  add(ls('l15'), 'town', GOLD, (T, t, u, S, C) => {
    town(S, T, [hx + 40, -30], 1);
    const k = clamp(t / 1.25);
    S.put(S.me, lerp(hx + 8, lx - 7, k), lerp(hz + 7, lz + 6.8, k), Math.PI / 2 - 0.1, { walk: T * 7 }, 'determined', 0.06);
    S.put(S.leo, LEO_SEAT[0], LEO_SEAT[1], 0, { sit: true, armL: [-0.7, 0, 0.3], armR: [-0.7, 0, -0.3], head: [0.4, 0, 0] }, 'worried', -0.3);
    S.cloud(0, above(S.leo, 1.3), T, { s: 0.8, rain: 0.5, dark: 0.5, floor: 1.25 });
    cam(C, T, u, [hx + 7, 5.0, hz + 19], [hx + 13, 5.0, hz + 18.5], [hx + 12, 3.2, hz + 6.5], [lx - 2, 3.2, hz + 5.5], 48, 0.01);
  });
  // 33. "I sat down next to Leo, right in his rain,": I flinch, then stay
  add(w('l15', 5), 'town', GOLD, (T, t, u, S, C) => {
    town(S, T, [hx + 40, -30], 1);
    const sit = smooth(0, 0.5, t);
    S.put(S.leo, LEO_SEAT[0], LEO_SEAT[1], 0, { sit: true, armL: [-0.7, 0, 0.3], armR: [-0.7, 0, -0.3], head: [0.4, 0, 0] }, 'worried', -0.3);
    S.put(S.me, ME_SEAT[0], ME_SEAT[1] + (1 - sit) * 1.2, -0.15, sit > 0.5 ? { sit: true, armL: [-0.6, 0, 0.1], armR: [-0.6, 0, -0.1] } : {}, t > 0.5 && t < 1.4 ? 'shut' : 'serious', lerp(0.06, -0.3, sit));
    S.cloud(0, [lx + 0.1, above(S.leo, 1.3)[1], LEO_SEAT[1]], T, { s: 1.0, rain: 0.55, dark: 0.5, floor: 1.25, rx: 1.6 });
    orbit(C, T, u, [lx + 0.1, 3.6, LEO_SEAT[1]], 0.1, 0.08, 10.5, 9.6, 42, 0.008);
  });
  // 34. "and I asked him what lie he was telling.": two-shot, I look at him
  add(w('l15', 15), 'town', GOLD, (T, t, u, S, C) => {
    town(S, T, [hx + 40, -30], 1);
    S.put(S.leo, LEO_SEAT[0], LEO_SEAT[1], 0, { sit: true, armL: [-0.7, 0, 0.3], armR: [-0.7, 0, -0.3], head: [0.4, 0, 0] }, 'worried', -0.3);
    S.put(S.me, ME_SEAT[0], ME_SEAT[1], -0.5, { sit: true, armL: [-0.6, 0, 0.1], armR: [-0.6, 0, -0.1] }, 'worried', -0.3);
    S.cloud(0, [lx + 0.1, above(S.leo, 1.3)[1], LEO_SEAT[1]], T, { s: 1.0, rain: 0.55, dark: 0.5, floor: 1.25, rx: 1.6 });
    orbit(C, T, u, [lx + 0.1, 3.2, LEO_SEAT[1]], -0.45, 0.06, 7.0, 6.4, 42, 0.008);
  });
  // 35. "He didn't look up. He just said,": close on Leo
  add(ls('l16'), 'town', GOLD, (T, t, u, S, C) => {
    town(S, T, [hx + 40, -30], 1);
    S.put(S.leo, LEO_SEAT[0], LEO_SEAT[1], 0, { sit: true, armL: [-0.7, 0, 0.3], armR: [-0.7, 0, -0.3], head: [0.45, 0, 0] }, 'worried', -0.3);
    S.put(S.me, ME_SEAT[0], ME_SEAT[1], -0.5, { sit: true, armL: [-0.6, 0, 0.1], armR: [-0.6, 0, -0.1] }, 'worried', -0.3);
    S.cloud(0, [lx + 0.1, above(S.leo, 1.3)[1], LEO_SEAT[1]], T, { s: 1.0, rain: 0.55, dark: 0.5, floor: 1.25, rx: 1.6 });
    orbit(C, T, u, wp(S.leo.head, [0, 0.5, 0]), 0.35, 0.0, 4.8, 4.2, 40, 0.006);
  });
  // 36. "That nobody here is ever going to like me.": closer, a tear in the rain
  add(ls('k2') - 0.1, 'town', GOLD, (T, t, u, S, C) => {
    town(S, T, [hx + 40, -30], 1);
    S.put(S.leo, LEO_SEAT[0], LEO_SEAT[1], 0, { sit: true, armL: [-0.7, 0, 0.3], armR: [-0.7, 0, -0.3], head: [0.3, 0, 0] }, T > w('k2', 6) ? 'cry' : 'worried', -0.3);
    S.cloud(0, [lx + 0.1, above(S.leo, 1.3)[1], LEO_SEAT[1]], T, { s: 1.0, rain: 0.6, dark: 0.6, floor: 1.25, rx: 1.6 });
    orbit(C, T, u, wp(S.leo.head, [0, 0.6, 0]), 0.1, 0.02, 3.4, 3.0, 40, 0.005);
  });
  // 37. "I told him, I like you.": close on me
  add(ls('l17'), 'town', GOLD, (T, t, u, S, C) => {
    town(S, T, [hx + 40, -30], 1);
    S.put(S.leo, LEO_SEAT[0], LEO_SEAT[1], 0, { sit: true, armL: [-0.7, 0, 0.3], armR: [-0.7, 0, -0.3], head: [0.3, 0, 0] }, 'worried', -0.3);
    S.put(S.me, ME_SEAT[0], ME_SEAT[1], -0.55, { sit: true, armL: [-0.6, 0, 0.1], armR: [-0.6, 0, -0.1] }, T > w('l17', 3) ? 'smile' : 'serious', -0.3);
    S.cloud(0, [lx + 0.1, above(S.leo, 1.3)[1], LEO_SEAT[1]], T, { s: 1.0, rain: 0.55, dark: 0.55, floor: 1.25, rx: 1.6 });
    orbit(C, T, u, wp(S.me.head, [0, 0.6, 0]), -0.3, 0.02, 4.0, 3.6, 40, 0.005);
  });
  // 38. "And the sun came out. Just a little.": a beam breaks through, the cloud goes pale
  const sunK = (T) => smooth(w('l18', 2), w('l18', 4) + 0.3, T);
  add(ls('l18'), 'town', GOLD, (T, t, u, S, C) => {
    town(S, T, [hx + 40, -30], 1);
    const k = sunK(T);
    S.put(S.leo, LEO_SEAT[0], LEO_SEAT[1], 0, { sit: true, armL: [-0.7, 0, 0.3], armR: [-0.7, 0, -0.3], head: [lerp(0.3, -0.2, k), 0, 0] }, k > 0.5 ? 'gasp' : 'worried', -0.3);
    S.put(S.me, ME_SEAT[0], ME_SEAT[1], -0.5, { sit: true, armL: [-0.6, 0, 0.1], armR: [-0.6, 0, -0.1] }, 'smile', -0.3);
    S.cloud(0, [lx + 0.1, above(S.leo, 1.3)[1], LEO_SEAT[1]], T, { s: 1.0, rain: lerp(0.55, 0.15, k), dark: lerp(0.55, 0.15, k), floor: 1.25, rx: 1.6 });
    S.sunbeam([lx + 0.6, 1.25, LEO_SEAT[1] + 0.2], 22, lerp(0.4, 2.4, k), 0.12 * k);
    S.burst([lx + 0.4, above(S.leo, 1.3)[1] + 0.6, LEO_SEAT[1] + 1.2], 4.5, k * (0.6 + 0.3 * Math.sin(T * 7)));
    orbit(C, T, u, [lx + 0.1, 4.4, LEO_SEAT[1]], 0.15, 0.12, 11.5, 10.5, 42, 0.006);
  });
  // 39. "Leo looked at me.": he turns
  add(ls('l19'), 'town', GOLD, (T, t, u, S, C) => {
    town(S, T, [hx + 40, -30], 1);
    const tn = smooth(0, 0.4, t);
    S.put(S.leo, LEO_SEAT[0], LEO_SEAT[1], 0, { sit: true, armL: [-0.7, 0, 0.3], armR: [-0.7, 0, -0.3], head: [-0.05, 0.6 * tn, 0] }, 'gasp', -0.3);
    S.put(S.me, ME_SEAT[0], ME_SEAT[1], -0.5, { sit: true, armL: [-0.6, 0, 0.1], armR: [-0.6, 0, -0.1] }, 'smile', -0.3);
    S.cloud(0, [lx + 0.1, above(S.leo, 1.3)[1], LEO_SEAT[1]], T, { s: 0.95, rain: 0.15, dark: 0.15, floor: 1.25, rx: 1.6 });
    S.sunbeam([lx + 0.6, 1.25, LEO_SEAT[1] + 0.2], 22, 2.4, 0.11);
    orbit(C, T, u, [lx - 0.2, 3.9, LEO_SEAT[1]], 0.45, 0.03, 5.6, 5.2, 40, 0.006);
  });
  // 40. "Then he looked up at his cloud.": from below, past his face
  add(w('l19', 4), 'town', GOLD, (T, t, u, S, C) => {
    town(S, T, [hx + 40, -30], 1);
    S.put(S.leo, LEO_SEAT[0], LEO_SEAT[1], 0, { sit: true, armL: [-0.7, 0, 0.3], armR: [-0.7, 0, -0.3], head: [-0.55, 0, 0] }, 'gasp', -0.3);
    const cl = [lx + 0.1, above(S.leo, 1.3)[1], LEO_SEAT[1]];
    S.cloud(0, cl, T, { s: 0.95, rain: 0.12, dark: 0.12, floor: 1.25, rx: 1.6 });
    S.sunbeam([lx + 0.6, 1.25, LEO_SEAT[1] + 0.2], 22, 2.4, 0.11);
    S.burst([cl[0] + 1.2, cl[1] + 1.0, cl[2] + 0.4], 5, 0.7 + 0.2 * Math.sin(T * 6));
    const h = wp(S.leo.head, [0, 0.4, 0]);
    orbit(C, T, u, [h[0], (h[1] + cl[1]) / 2, h[2]], 0.25, -0.28, 6.4, 5.8, 42, 0.006);
  });
  // 41. "It was getting smaller.": it shrinks, the rain stops, he smiles
  add(w('l19', 11), 'town', GOLD, (T, t, u, S, C) => {
    town(S, T, [hx + 40, -30], 1);
    const k = smooth(0.1, 1.3, t);
    S.put(S.leo, LEO_SEAT[0], LEO_SEAT[1], 0, { sit: true, armL: [-0.7, 0, 0.3], armR: [-0.7, 0, -0.3], head: [-0.15, 0.25, 0] }, k > 0.5 ? 'happy' : 'gasp', -0.3);
    S.put(S.me, ME_SEAT[0], ME_SEAT[1], -0.5, { sit: true, armL: [-0.6, 0, 0.1], armR: [-0.6, 0, -0.1] }, 'happy', -0.3);
    S.cloud(0, [lx + 0.1, above(S.leo, 1.3)[1] - k * 0.5, LEO_SEAT[1]], T, { s: lerp(0.95, 0.28, k), rain: 0.1 * (1 - k), dark: 0.1, floor: 1.25, rx: 1.6 });
    S.sunbeam([lx + 0.6, 1.25, LEO_SEAT[1] + 0.2], 22, 2.6, 0.11);
    orbit(C, T, u, [lx + 0.1, 4.4, LEO_SEAT[1]], -0.15, 0.1, 9.0, 8.2, 42, 0.006);
  });

  // ===== SUMMER =====
  const SPR = [hx + 16, hz + 4];
  // 42. "By the end of summer, it was gone.": the sprinkler
  add(ls('l20'), 'town', SUNNY, (T, t, u, S, C) => {
    town(S, T, [SPR[0], -10]);
    S.setSprinkler([SPR[0], 0, SPR[1]], T, true);
    const a = -0.35 + t * 0.55;
    S.put(S.me, SPR[0] - Math.cos(a) * 3.2, SPR[1] + Math.sin(a) * 2.2, 0.4 + Math.sin(T * 9) * 0.3, { walk: T * 9, armL: [-2.6, 0, -0.4], armR: [-2.6, 0, 0.4] }, 'laugh', 0.06 + Math.abs(Math.sin(T * 7)) * 0.4);
    S.put(S.leoSun, SPR[0] + Math.cos(a) * 3.2, SPR[1] - Math.sin(a) * 2.2, -0.4 - Math.sin(T * 9) * 0.3, { walk: T * 9 + 1, armL: [-2.6, 0, -0.4], armR: [-2.6, 0, 0.4] }, 'hugeGrin', 0.06 + Math.abs(Math.sin(T * 7 + 1.4)) * 0.4);
    cam(C, T, u, [SPR[0] - 2, 5.0, SPR[1] + 17], [SPR[0] + 1, 4.6, SPR[1] + 15], [SPR[0], 3.0, SPR[1]], null, 46, 0.012);
  });
  // 43. "And Leo was my best friend.": high five, a burst
  add(w('l20', 8), 'town', SUNNY, (T, t, u, S, C) => {
    town(S, T, [hx + 16, -10]);
    const hf = w('l20', 12);
    const k = smooth(hf - 0.5, hf, T);
    S.put(S.me, hx + 14.4, -10.0, Math.PI / 2, { armR: [lerp(-3.0, -2.35, k), 0, 0.05] }, 'laugh', 0.5);
    S.put(S.leoSun, hx + 17.6, -10.0, -Math.PI / 2, { armL: [lerp(-3.0, -2.35, k), 0, -0.05] }, 'hugeGrin', 0.5);
    S.burst([hx + 16, 6.7, -10.0], 5, T > hf ? 1 - clamp((T - hf) * 2.5) : 0);
    orbit(C, T, u, [hx + 16, 4.2, -10.0], 0.0, 0.06, 9.5, 8.5, 42, 0.01);
  });
  // ===== THE HAIRCUT =====
  const WALK_Z = hz + 6.4;
  // 44. "Yesterday, he got a haircut.": he strolls up the walk; tilt up from his sneakers
  add(ls('l21'), 'town', SUNNY, (T, t, u, S, C) => {
    town(S, T, [hx, -6]);
    const z = lerp(-11.4, -13.4, clamp(t / 1.2));
    S.put(S.leoCut, hx + 0.3, z, Math.PI, { walk: T * 6, walkAmp: 0.6 }, 'proud', 0.06);
    const h = wp(S.leoCut.head, [0, 0.8, 0]);
    cam(C, T, u, [hx + 1.5, 2.4, z - 5.0], [hx + 1.4, 3.6, z - 4.8], [hx + 0.3, 1.0, z], h, 44, 0.008);
  });
  // 45. "A really bad one.": close-up
  add(w('l21', 5), 'town', SUNNY, (T, t, u, S, C) => {
    town(S, T, [hx, -6]);
    S.put(S.leoCut, hx + 0.3, -13.4, Math.PI, { armL: [-0.2, 0, 0.1], armR: [-0.2, 0, -0.1] }, 'proud', 0.06);
    orbit(C, T, u, wp(S.leoCut.head, [0, 1.2, 0]), Math.PI - 0.25, 0.12, 3.6, 3.0, 40, 0.006);
  });
  // 46. "He asked me if I liked it.": hopeful, over my shoulder
  add(w('l21', 9), 'town', SUNNY, (T, t, u, S, C) => {
    town(S, T, [hx, -6]);
    S.put(S.leoCut, hx + 1.4, -13.4, Math.PI - 0.15, { armR: [-2.8, 0, -0.5], armL: [-0.3, 0, 0.1] }, 'starry', 0.06);
    S.put(S.me, hx + 0.1, WALK_Z, 0, { armL: [0.1, 0, 0.1], armR: [0.1, 0, -0.1] }, 'shock', 0.06);
    orbit(C, T, u, wp(S.leoCut.head, [0, 0.9, 0]), Math.PI - 0.45, 0.05, 4.8, 4.3, 40, 0.006);
  });
  // 46b. me: frozen
  add(w('l21', 13), 'town', SUNNY, (T, t, u, S, C) => {
    town(S, T, [hx, -6]);
    S.put(S.leoCut, hx + 1.4, -13.4, Math.PI - 0.15, { armR: [-2.8, 0, -0.5], armL: [-0.3, 0, 0.1] }, 'starry', 0.06);
    S.put(S.me, hx + 0.1, WALK_Z, 0, { armL: [0.1, 0, 0.1], armR: [0.1, 0, -0.1] }, t < 0.5 ? 'shock' : 'nervous', 0.06);
    orbit(C, T, u, wp(S.me.head, [0, 0.6, 0]), -0.35, 0.03, 4.2, 3.6, 40, 0.006);
  });
  // 47. "I said yes.": the biggest grin, a thumbs up ... and a tiny cloud. Plip.
  add(ls('l22'), 'town', SUNNY, (T, t, u, S, C) => {
    town(S, T, [hx, -6]);
    const yes = w('l22', 2) + 0.15;
    S.put(S.me, hx + 0.1, WALK_Z, 0, { armR: [-1.4, 0, -0.5], armL: [0.1, 0, 0.1] }, 'nervousGrin', 0.06);
    S.cloud(0, above(S.me, 1.1), T, { s: 0.55, pop: pop(T, yes, 0.5), rain: 0.25 * smooth(yes + 0.3, yes + 0.6, T), floor: 0.06 });
    S.burst(above(S.me, 1.1), 3, T > yes ? 1 - clamp((T - yes) * 3) : 0);
    orbit(C, T, u, wp(S.me.head, [0, 1.0, 0]), 0.15, 0.04, 5.0, 4.4, 40, 0.008);
  });
  // 48. "Some lies are worth getting wet for.": Leo laughs; Grandma holds her umbrella over me; pull back
  add(ls('l23') - 0.1, 'town', SUNNY, (T, t, u, S, C) => {
    town(S, T, [hx, -6]);
    S.put(S.me, hx + 0.1, WALK_Z, 0.2, { armL: [0.1, 0, 0.1], armR: [0.1, 0, -0.1] }, 'happy', 0.06);
    S.put(S.leoCut, hx + 2.7, -13.4, -0.7, { armL: [-0.5, 0, 0.5], armR: [-0.5, 0, -0.5], lean: Math.abs(Math.sin(T * 8)) * 0.1 }, 'laugh', 0.06);
    grandmaRocks(S, T, T > w('l23', 5) ? 'wink' : 'smile');
    S.cloud(0, above(S.me, 1.1), T, { s: 0.55, rain: 0.3, floor: 0.06 });
    S.sunbeam([hx + 0.5, 0.06, WALK_Z + 2], 30, 9, 0.06);
    orbit(C, T, u, [hx - 0.1, 4.0, WALK_Z + 0.8], 0.1, 0.14, 12, 17, 44, 0.008, ease, 0, [hx - 0.6, 5.0, WALK_Z - 1.0]);
  });

  shots.sort((a, b) => a.start - b.start);
  return { shots };
}
