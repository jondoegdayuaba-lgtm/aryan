// Shot list for "In This Town - The Great Snowball War" (Part 41). Bright Roblox style, fast cuts, label chips,
// a location pin. First snow = war: our side of the street against the other side; the losers shovel every driveway
// all winter; twelve years of losing. My plan (forts, a catapult, three hundred snowballs) lasts four minutes. They come
// over their wall like an avalanche; Jake and Lily go down; just me behind a snowman with one snowball. Our front door
// opens: Grandma. "Stand back, sweetheart." 1962 (a black-and-white flashback). She rolls a snowball the size of a car,
// one push, their whole fort bursts. We win. Their captain crawls out of the snow: Grandpa. "Not bad, Margaret." They
// met in a snowball fight in 1962 (flashback). Grandpa shovels our driveway all winter. He says he let her win.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, clamp, noise1 } from '/src/lib.js';
import { makeTown, OUR_X, THEIR_X, DOOR, SNOWMAN, DRIVE } from './sets.js';

export const makers = { town: () => makeTown() };
export const captionStyle = { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.35,
  emoji: { snow: '❄️', war: '⚔️', street: '🏘️', shovel: '🪣', winter: '🥶', twelve: '1️⃣2️⃣', lost: '😭', plan: '🧠', forts: '🏰', catapult: '🪵',
    snowballs: '☃️', snowball: '⚪', minutes: '⏱️', avalanche: '🌨️', jake: '💥', lily: '💥', snowman: '☃️', door: '🚪', grandma: '👵',
    sweetheart: '💜', car: '🚗', bigger: '⬆️', push: '👐', fort: '💥', won: '🏆', captain: '🫡', grandpa: '👴', margaret: '😏', met: '💕', win: '🙄' } };
export const chipStyle = { y: 0.155 };
export const style = { roblox: true };

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s;
  const le = (id) => line(id).e;
  const w = (id, i) => line(id).words[i].s;
  const we = (id, i) => { const L = line(id); return L.words[i].e ?? (i + 1 < L.words.length ? L.words[i + 1].s : L.e); };
  const talk = (T, id, open = 'happy', closed = 'smile') => {
    const L = line(id); if (T < L.s || T > L.e) return closed;
    for (let i = 0; i < L.words.length; i++) { const s = L.words[i].s, e = we(id, i); if (T >= s && T < e) return (T - s) / Math.max(0.08, e - s) < 0.6 ? open : closed; }
    return closed;
  };
  const cam = (C, T, u, a, b, la, lb, fov = 45, shake = 0.02, e = ease) => {
    const k = e(clamp(u)), p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    C.position.set(p[0] + noise1(T * 0.9, 1) * shake, p[1] + noise1(T * 0.8, 2) * shake, p[2] + noise1(T * 0.7, 3) * shake);
    C.up.set(0, 1, 0); C.lookAt(l[0], l[1], l[2]); C.fov = fov; C.near = 0.1; C.far = 3000; C.updateProjectionMatrix();
  };
  // the centre of a character's face (world), and a close-up aimed at it from angle ang off their facing, at dist
  const faceP = (c) => { c.root.updateMatrixWorld(true); const v = new THREE.Vector3(0, 0.64, 0); c.head.localToWorld(v); return [v.x, v.y, v.z]; };
  const cu = (C, T, u, c, ang = 0, dist = 5.4, dy = 0.1, fov = 36, push = 0.08) => {
    const f = faceP(c), ry = c.root.rotation.y + ang, dx = Math.sin(ry), dz = Math.cos(ry);
    cam(C, T, u, [f[0] + dx * dist, f[1] + dy, f[2] + dz * dist], [f[0] + dx * dist * (1 - push), f[1] + dy, f[2] + dz * dist * (1 - push)], [f[0], f[1] - 0.25, f[2]], null, fov, 0.006);
  };
  const pin = (text, t0 = null) => (T) => ({ icon: '📍', text, pop: t0 != null && T >= t0 && T - t0 < 1 ? T - t0 : null });
  const shots = [];
  const add = (start, run, extra = {}, fx = DAY) => shots.push({ start, set: 'town', fx, run, ...extra });
  const DAY = { exposure: 1.0, bloom: [0.3, 0.5, 0.88], vignette: 0.2, sat: 1.15 };
  const OLD = { exposure: 1.05, bloom: [0.2, 0.5, 0.9], vignette: 0.45, sat: 0.0 };   // the 1962 flashbacks: black and white
  const R = (S, T, x = 0, z = 0) => { S.reset('day'); S.snowfall([x, 0, z], T, [60, 26, 60], true); };
  // poses
  const IDLE = (T, ph = 0) => ({ armL: [0.1, 0, -0.12], armR: [0.1, 0, 0.12], bob: Math.abs(Math.sin(T * 2 + ph)) * 0.03 });
  const THROW = (k) => { const a = k < 0.6 ? lerp(-0.2, -3.0, easeOut(k / 0.6)) : lerp(-3.0, -1.1, easeOut((k - 0.6) / 0.4));
    return { armR: [a, 0, 0.25], armL: [-0.6, 0, -0.3], twist: k < 0.6 ? -0.3 * (k / 0.6) : lerp(-0.3, 0.25, (k - 0.6) / 0.4), lean: k > 0.6 ? 0.15 : -0.05 }; };
  const CHEER = (T, ph = 0) => ({ armR: [-2.7 + Math.sin(T * 9 + ph) * 0.2, 0, 0.45], armL: [-2.7 + Math.sin(T * 9 + ph + 1) * 0.2, 0, -0.45], bob: Math.abs(Math.sin(T * 9 + ph)) * 0.25 });
  const RUN = (T, ph = 0) => ({ walk: T * 11 + ph, walkAmp: 1.0, lean: 0.2, armR: [-1.2 + Math.sin(T * 11 + ph) * 0.6, 0, 0.2], armL: [-1.2 - Math.sin(T * 11 + ph) * 0.6, 0, -0.2] });
  const HIPS = { armL: [0.2, 0, -0.62], armR: [0.2, 0, 0.62] };
  const fall = (c, k, dir = 1) => { c.root.rotation.x = dir * -1.45 * easeIn(clamp(k)); };   // dir 1: our side falls back (to -z)
  // the cast in their places: our side behind our fort (facing +x), their side behind theirs (facing -x)
  const E = Math.PI / 2, Wd = -Math.PI / 2;
  const OX = OUR_X - 1.4, TX = THEIR_X + 1.4;
  const OURS = (S) => [[S.me, 0], [S.jake, -2.6], [S.lily, 2.4]];
  const THEIRS = (S) => [[S.k1, -4.2], [S.k2, -1.4], [S.k3, 1.4], [S.k4, 4.2]];
  const sides = (S, T, { ours = true, theirs = true, oFace = 'determined', tFace = 'smirk', throwT = null } = {}) => {
    if (ours) OURS(S).forEach(([c, z], j) => S.put(c, OX, z, E, IDLE(T, j), oFace));
    if (theirs) THEIRS(S).forEach(([c, z], j) => S.put(c, TX, z, Wd, throwT != null ? THROW(((T - throwT + j * 0.23) % 0.9 + 0.9) % 0.9 / 0.9) : IDLE(T, j), tFace));
  };
  // a volley: n balls from their side to ours, staggered; puffs where they land
  const volley = (S, T, t0, n = 12, every = 0.12, dur = 0.7, base = 0) => {
    for (let i = 0; i < n; i++) {
      const s0 = t0 + i * every, k = (T - s0) / dur;
      const a = [TX, 3.0, -4.5 + (i * 3.7) % 9], b = [OUR_X + 0.2, 1.0 + (i % 3) * 0.6, -4.5 + (i * 5.3) % 9];
      if (!S.fly(base + i, a, b, k, 2.2)) S.puff(base + i, b, T - s0 - dur, 0.8);
    }
  };

  // ======================= THE RULE =======================
  // 1. "In this town, on the first snow of the year, there's a war.": high behind our fort, down the street to theirs
  add(0, (T, t, u, S, C) => {
    R(S, T); sides(S, T);
    const tw = w('l01', 12) - 0.8; S.fly(0, [TX, 3, -1.4], [OX + 0.2, 3.6, 0], (T - tw) / 0.8, 2.5); S.puff(0, [OX + 0.2, 3.6, 0], T - tw - 0.8);
    cam(C, T, u, [-15, 10, 1.6], [-13, 8.5, 1.2], [12, 1.2, 0], [12, 1.8, 0], 46, 0.02);
  }, { chip: 'FIRST SNOW = WAR ❄️⚔️', hud: pin('OUR STREET', 0.2) });
  // 2. "Our side of the street,": in front of our fort, me, Jake and Lily ready
  add(ls('l02') - 0.1, (T, t, u, S, C) => {
    R(S, T); sides(S, T);
    cam(C, T, u, [OX + 7.5, 4.8, 8.5], [OX + 6.8, 4.6, 7.8], [OX, 3.2, -0.4], null, 42, 0.015);
  }, { chip: 'OUR SIDE 💙' });
  // 3. "against the other side.": over our fort, long lens on theirs: four kids smirking, their flag
  add(w('l02', 5) - 0.1, (T, t, u, S, C) => {
    R(S, T); sides(S, T, { tFace: 'smirk' });
    cam(C, T, u, [OUR_X + 1, 4.2, -0.6], [OUR_X + 1.8, 4.1, -0.4], [TX, 3.3, 0], null, 26, 0.012);
  }, { chip: 'THE OTHER SIDE 😈' });
  // 4. "The losers shovel everybody's driveway. All winter.": last year: me shoveling, snowing hard, miserable
  const shovelMe = (S, T, c, face) => { const k = (T * 1.4) % 1, sw = Math.sin(k * Math.PI);
    S.put(c, DRIVE[0], DRIVE[1], 0, { lean: 0.5 - sw * 0.3, armR: [-0.9 - sw * 0.4, 0, 0.1], armL: [-0.7 - sw * 0.4, 0, -0.1] }, face); S.shovel(c); };
  add(ls('l03') - 0.1, (T, t, u, S, C) => {
    R(S, T, DRIVE[0], DRIVE[1]); S.snowfall([DRIVE[0], 0, DRIVE[1]], T * 1.6, [30, 20, 30], true);
    shovelMe(S, T, S.me, T > w('l03', 5) ? 'cry' : 'tired');
    cam(C, T, u, [DRIVE[0] - 3.9, 4.2, DRIVE[1] + 10.8], [DRIVE[0] - 3.6, 4.0, DRIVE[1] + 10.0], [DRIVE[0], 2.9, DRIVE[1]], null, 42, 0.01);
  }, { chip: 'LOSERS SHOVEL EVERY DRIVEWAY 🥶' });
  // 5. "And for twelve years in a row, we lost.": me, deadpan
  add(ls('l04') - 0.1, (T, t, u, S, C) => {
    R(S, T); sides(S, T, { theirs: false, oFace: 'tired' });
    S.put(S.me, OX, 0, E - 0.25, { armL: [0.1, 0, -0.1], armR: [0.1, 0, 0.1], head: [0.1, 0, 0] }, 'tired');
    cu(C, T, u, S.me, 0.25, 5.6);
  }, { chip: 'LOST 12 YEARS IN A ROW 😭' });

  // ======================= THE PLAN =======================
  // 6. "This year, I had a plan.": me, proud, hands on hips in front of our fort (low hero angle)
  add(ls('l05') - 0.1, (T, t, u, S, C) => {
    R(S, T); sides(S, T, { theirs: false });
    S.put(S.me, OUR_X + 1.4, 0, E, HIPS, talk(T, 'l05', 'proud', 'smug'));
    cam(C, T, u, [OUR_X + 10.4, 2.2, 1.4], [OUR_X + 9.4, 2.4, 1.2], [OUR_X + 1.4, 3.4, 0], null, 40, 0.01);
  }, { chip: 'THIS YEAR: A PLAN 🧠' });
  // 7. "Forts.": tracking along the front of our fort
  add(w('l05', 6) - 0.1, (T, t, u, S, C) => {
    R(S, T); sides(S, T, { theirs: false });
    cam(C, T, u, [OUR_X + 7.5, 2.6, -6], [OUR_X + 4.5, 2.6, 2], [OUR_X, 1.6, -3], [OUR_X, 1.8, 4], 44, 0.01, (x) => x);
  }, { chip: 'FORTS 🏰' });
  // 8. "A catapult.": the catapult fires
  add(w('l05', 7) - 0.1, (T, t, u, S, C) => {
    R(S, T); sides(S, T, { theirs: false });
    const tf = w('l05', 8) + 0.05, k = clamp((T - tf) / 0.18); S.catArm.rotation.x = 1.7 * easeOut(k);
    const kb = (T - tf - 0.15) / 1.0; S.fly(1, [-5.8, 4.4, 6.2], [THEIR_X, 2, 2], kb, 6);
    cam(C, T, u, [-0.4, 3.6, 9.4], [-0.8, 3.8, 9.3], [-6.4, 2.4, 5.6], null, 46, 0.012);
  }, { chip: 'A CATAPULT 🪵' });
  // 9. "Three hundred snowballs.": the pyramid, me and Jake grinning
  add(w('l05', 9) - 0.1, (T, t, u, S, C) => {
    R(S, T);
    S.put(S.me, -5.4, -2.6, -0.31, { armR: [-1.4, 0, 0.5] }, 'grin'); S.put(S.jake, -11.2, -2.4, 0.31, CHEER(T, 1), 'grin');
    cam(C, T, u, [-8.3, 5.6, 9.0], [-8.3, 5.4, 8.4], [-8.3, 2.0, -2.6], null, 46, 0.01);
  }, { chip: '300 SNOWBALLS ☃️' });
  // 10. "It lasted four minutes.": high wide over our fort: a barrage from their side lands all over it
  add(ls('l06') - 0.1, (T, t, u, S, C) => {
    R(S, T); OURS(S).forEach(([c, z], j) => S.put(c, OX, z, E, { lean: 0.35, armL: [-2.9, 0, -0.5], armR: [-2.9, 0, 0.5], bob: Math.abs(Math.sin(T * 9 + j)) * 0.08 }, 'panic'));
    volley(S, T, ls('l06') - 0.25, 24, 0.07, 0.75);
    cam(C, T, u, [OUR_X + 4.6, 5.6, 9.2], [OUR_X + 4.2, 5.4, 8.8], [OUR_X - 0.8, 1.8, -0.4], null, 46, 0.02);
  }, { chip: 'IT LASTED 4 MINUTES ⏱️' });

  // ======================= THE AVALANCHE =======================
  // 11. "They came over the fence like an avalanche.": low at our fort: their four vault their wall and charge
  add(ls('l07') - 0.1, (T, t, u, S, C) => {
    R(S, T);
    THEIRS(S).forEach(([c, z], j) => { const k = clamp((T - ls('l07') - j * 0.12) / 2.2);
      const x = lerp(TX, OUR_X + 6, k), hop = k < 0.2 ? Math.sin(k / 0.2 * Math.PI) * 2.6 : 0;
      S.put(c, x, z * 0.8, Wd, k < 0.2 ? { armR: [-2.8, 0, 0.4], armL: [-2.8, 0, -0.4] } : RUN(T, j), 'yell', hop); });
    volley(S, T, ls('l07') + 0.3, 14, 0.12, 0.6, 10);
    cam(C, T, u, [OUR_X - 0.4, 1.4, 0.5], [OUR_X - 0.2, 1.5, 0.5], [THEIR_X, 3.4, 0], null, 50, 0.05);
  }, { chip: 'THE AVALANCHE 🌨️' });
  // 12/13. "Jake went down." / "Lily went down.": hit, falling back into the snow
  const down = (S, T, c, z, th, face0, idx) => {
    S.put(c, OX, z, E, T < th ? { armR: [-1.0, 0, 0.3], armL: [-1.0, 0, -0.3] } : { armR: [-2.6, 0, 0.5], armL: [-2.6, 0, -0.5] }, T < th ? face0 : 'dizzy');
    fall(c, (T - th) / 0.5);
    S.fly(idx, [OX + 6, 3.4, z + 0.4], [OX + 0.4, 3.4, z], (T - th + 0.4) / 0.4, 0.5); S.puff(idx, [OX + 0.3, 3.6, z], T - th, 1.1);
  };
  add(w('l07', 8) - 0.1, (T, t, u, S, C) => {
    R(S, T); down(S, T, S.jake, -2.6, w('l07', 10) - 0.05, 'determined', 2);
    cam(C, T, u, [OX + 7.6, 4.4, 1.2], [OX + 7.2, 4.3, 0.9], [OX - 0.6, 2.6, -2.6], null, 42, 0.03);
  }, { chip: 'JAKE: DOWN 💥' });
  add(w('l07', 11) - 0.1, (T, t, u, S, C) => {
    R(S, T); down(S, T, S.lily, 2.4, w('l07', 13) - 0.05, 'scared', 3);
    cam(C, T, u, [OX + 7.4, 4.2, 5.6], [OX + 7.0, 4.1, 5.8], [OX - 0.6, 2.4, 2.4], null, 42, 0.03);
  }, { chip: 'LILY: DOWN 💥' });
  // 14. "It was just me. Behind a snowman.": me crouched behind the snowman, snowballs whizzing past
  const hide = (S, face, pose = {}) => { S.placeSnowman(S.snowman, SNOWMAN[0], 0, SNOWMAN[1], Wd);
    S.put(S.me, SNOWMAN[0] - 1.9, SNOWMAN[1] - 0.2, Wd + 0.35, { lean: -0.08, armL: [-0.3, 0, -0.25], armR: [-1.1, 0, 0.15], head: [0, 0.35, 0], ...pose }, face); };
  add(ls('l08') - 0.1, (T, t, u, S, C) => {
    R(S, T); hide(S, 'scared');
    for (let i = 0; i < 6; i++) { const s0 = ls('l08') + i * 0.5, k = (T - s0) / 0.45; S.fly(4 + i, [TX, 3.5, SNOWMAN[1] + (i % 2 ? 2.2 : -2.2)], [-14, 2.6 + (i % 3) * 0.6, SNOWMAN[1] + (i % 2 ? 2.0 : -2.4)], k, 0.3); }
    cam(C, T, u, [SNOWMAN[0] - 9.0, 5.0, SNOWMAN[1] + 3.0], [SNOWMAN[0] - 8.4, 4.9, SNOWMAN[1] + 2.8], [SNOWMAN[0] - 0.4, 3.2, SNOWMAN[1]], null, 46, 0.02);
  }, { chip: 'JUST ME 😰', hud: pin('BEHIND A SNOWMAN', ls('l08')) });
  // 15. "With one snowball left.": close on my hand, one snowball, my worried face behind
  add(w('l08', 7) - 0.1, (T, t, u, S, C) => {
    R(S, T); hide(S, 'worried', { armR: [-1.5, 0, 0.1], head: [0.35, 0, 0] });
    const f = faceP(S.me), ry = S.me.root.rotation.y, fx = Math.sin(ry), fz = Math.cos(ry);
    const b = [f[0] + fx * 1.05 - fz * 0.35, f[1] - 1.05, f[2] + fz * 1.05 + fx * 0.35]; S.balls[30].visible = true; S.balls[30].position.set(...b); S.balls[30].scale.setScalar(1.4);
    const m = [(b[0] + f[0]) / 2, (b[1] + f[1]) / 2, (b[2] + f[2]) / 2], a = ry - 0.45;
    cam(C, T, u, [m[0] + Math.sin(a) * 4.6, m[1] + 0.5, m[2] + Math.cos(a) * 4.6], [m[0] + Math.sin(a) * 4.1, m[1] + 0.45, m[2] + Math.cos(a) * 4.1], m, null, 38, 0.01);
  }, { chip: 'ONE SNOWBALL LEFT ⚪' });

  // ======================= GRANDMA =======================
  // 16. "Then our front door opened.": low on our front door, Grandma steps out
  add(ls('l09') - 0.1, (T, t, u, S, C) => {
    R(S, T, DOOR[0], DOOR[1]); S.tomH.lamp.intensity = 30;
    const k = clamp((T - ls('l09') - 0.3) / 1.6);
    S.put(S.grandma, DOOR[0], lerp(DOOR[1] - 0.6, DOOR[1] + 1.6, k), 0, { walk: k * 6, walkAmp: k < 1 ? 0.5 : 0 }, 'serious');
    cam(C, T, u, [DOOR[0] + 1.6, 1.0, DOOR[1] + 13.2], [DOOR[0] + 1.3, 1.0, DOOR[1] + 12.4], [DOOR[0], 4.6, DOOR[1]], null, 46, 0.01);
  }, { chip: 'THE FRONT DOOR OPENED 🚪' });
  // 17. "Grandma.": slow push-in, snow swirling
  add(ls('l10') - 0.1, (T, t, u, S, C) => {
    R(S, T, DOOR[0], DOOR[1]);
    S.put(S.grandma, DOOR[0], DOOR[1] + 1.6, 0.1, { armL: [0.1, 0, -0.1], armR: [0.1, 0, 0.1] }, 'serious');
    cu(C, T, u, S.grandma, 0.05, 8.0, 0.15, 34, 0.3);
  }, { chip: 'GRANDMA 👵' });
  // 18. "Stand back, sweetheart.": Grandma rolls up her sleeves, looking over at me
  add(ls('g0') - 0.1, (T, t, u, S, C) => {
    R(S, T); hide(S, 'shock');
    const roll = Math.sin(T * 7) * 0.25;
    S.put(S.grandma, 3.6, -4.2, -0.35, { armL: [-1.2 + roll, 0, -0.3], armR: [-1.2 - roll, 0, 0.3] }, talk(T, 'g0', 'smirk', 'smug'));
    cu(C, T, u, S.grandma, 0.15, 6.2);
  }, { chip: '"STAND BACK, SWEETHEART." 💜' });
  // 19. "She hasn't thrown a snowball since 1962.": black-and-white: young Grandma winds up and throws
  add(ls('l11') - 0.1, (T, t, u, S, C) => {
    R(S, T); const th = w('l11', 6);
    S.put(S.youngG, OUR_X + 1.2, 0, E, THROW(clamp((T - th) / 0.7)), 'determined');
    S.fly(5, [OUR_X + 1.8, 3.4, 0.4], [THEIR_X, 3.0, 0.6], (T - th - 0.45) / 0.7, 1.0);
    cam(C, T, u, [OUR_X + 9.5, 3.6, -3.5], [OUR_X + 8.9, 3.6, -3.2], [OUR_X + 1.2, 3.0, 0.4], null, 42, 0.01);
  }, { chip: '1962 🎞️' }, OLD);

  // ======================= THE GIANT SNOWBALL =======================
  const tRoll = ls('l12') - 0.1, tCar = w('l12', 15);
  const BZ = -1.2, X0 = -2.5, X1 = 6.5;
  const ballR = (T) => lerp(0.6, 3.6, easeIn(clamp((T - tRoll) / (tCar - tRoll + 0.4))));
  const tPush = w('l13', 1) - 0.1, tHit = w('l13', 6);
  const ballX = (T) => T < tPush ? lerp(X0, X1, clamp((T - tRoll) / (tCar - tRoll + 0.4))) : lerp(X1, THEIR_X - 3.2, easeIn(clamp((T - tPush) / (tHit - tPush))));
  const placeBall = (S, T) => { const r = ballR(T), x = ballX(T);
    S.ball.visible = T < tHit + 0.05; S.ball.scale.setScalar(r); S.ball.position.set(x, r, BZ); S.ball.rotation.set(0, 0, -(x - X0) / r); return [x, r, BZ]; };
  const gran = (S, T, x, z, face = 'determined') => S.put(S.grandma, x, z, E, { lean: 0.35, armL: [-1.3, 0, -0.15], armR: [-1.3, 0, 0.15], walk: T * 4, walkAmp: 0.4 }, face);
  // 20. "She rolled one.": close: a small snowball, her hands pushing
  add(tRoll, (T, t, u, S, C) => {
    R(S, T); const [x, r, z] = placeBall(S, T); gran(S, T, x - r - 1.5, z);
    cam(C, T, u, [x + 3.6, 2.6, z + 6.6], [x + 3.8, 2.7, z + 6.3], [x - 1.2, 2.0, z], null, 44, 0.012);
  }, { chip: 'SHE ROLLED ONE ⚪' });
  // 21. "And it got bigger. And bigger.": tracking alongside, the ball growing
  add(w('l12', 3) - 0.1, (T, t, u, S, C) => {
    R(S, T); const [x, r, z] = placeBall(S, T); gran(S, T, x - r - 1.5, z);
    cam(C, T, u, [x - 0.8, 3.4, 9.3], [x - 0.8, 4.2, 9.4], [x - 1.4, 2.4, z], null, 50, 0.012);
  }, { chip: 'BIGGER ⬆️' });
  // 22. "Until it was the size of a car.": wide and low from behind our fort: Grandma tiny beside the huge snowball, their side gaping
  add(w('l12', 9) - 0.1, (T, t, u, S, C) => {
    R(S, T); const [x, r, z] = placeBall(S, T); gran(S, T, x - r - 1.5, z);
    THEIRS(S).forEach(([c, zz]) => S.put(c, TX, zz, Wd, { armL: [0.1, 0, -0.2], armR: [0.1, 0, 0.2] }, 'shock'));
    cam(C, T, u, [x - 21, 3.0, 4.4], [x - 20, 3.1, 4.2], [x + 1.5, 3.0, z], null, 46, 0.012);
  }, { chip: 'THE SIZE OF A CAR 🚗' });
  // 23. "One push.": behind Grandma, low: one shove, the ball rolls off down the street at their fort
  add(ls('l13') - 0.1, (T, t, u, S, C) => {
    R(S, T); placeBall(S, T); const k = clamp((T - tPush + 0.2) / 0.4);
    S.put(S.grandma, X1 - 3.6 - 1.3, BZ, E, { lean: 0.3 * (1 - k) + 0.1, armL: [-1.5, 0, -0.3], armR: [-1.5, 0, 0.3] }, 'determined');
    sides(S, T, { ours: false, tFace: 'scream' });
    cam(C, T, u, [-6.5, 6.6, -6.4], [-5.8, 6.8, -6.2], [10, 2.0, 0], null, 46, 0.02);
  }, { chip: 'ONE PUSH 👐' });
  // 24. "It took out their whole fort.": the hit: blocks everywhere, the flag down, their kids flung
  add(tHit - 0.35, (T, t, u, S, C) => {
    R(S, T); placeBall(S, T); S.burstFort(T - tHit);
    THEIRS(S).forEach(([c, z], j) => { const k = T - tHit; S.put(c, TX + (k > 0 ? 7 * k : 0), z + (k > 0 ? z * 0.4 * k : 0), Wd, { armR: [-2.8, 0, 0.6], armL: [-2.8, 0, -0.6] }, 'scream', k > 0 ? Math.max(0, 7 * k - 9 * k * k) : 0); });
    for (let i = 0; i < 6; i++) S.puff(i, [THEIR_X, 1.5, -5 + i * 2], T - tHit - i * 0.04, 2.2);
    cam(C, T, u, [THEIR_X - 7, 5, 8.8], [THEIR_X - 8, 6, 9.2], [THEIR_X + 1, 2, -0.5], null, 54, T > tHit ? 0.12 : 0.02);
  }, { chip: 'THEIR WHOLE FORT 💥' });

  // ======================= WE WON =======================
  // 25. "We won. For the first time in twelve years.": me, Jake and Lily jumping; Grandma dusts off her hands
  add(ls('l14') - 0.1, (T, t, u, S, C) => {
    R(S, T); S.burstFort(4);
    S.put(S.me, 1.5, 0.3, E + 0.2, CHEER(T), 'starry', Math.abs(Math.sin(T * 6)) * 0.8);
    S.put(S.jake, 1.0, -2.3, E + 0.4, CHEER(T, 1), 'laugh', Math.abs(Math.sin(T * 6 + 1)) * 0.8);
    S.put(S.lily, 0.8, 2.7, E - 0.2, CHEER(T, 2), 'starry', Math.abs(Math.sin(T * 6 + 2)) * 0.6);
    S.put(S.grandma, 4.2, -4.0, E - 0.5, { armL: [-0.9, 0, 0.3 + Math.sin(T * 12) * 0.2], armR: [-0.9, 0, -0.3 - Math.sin(T * 12) * 0.2] }, 'smug');
    cam(C, T, u, [12.4, 4.0, 2.6], [11.6, 3.8, 2.3], [2.0, 3.2, -0.4], null, 50, 0.02);
  }, { chip: 'WE WON!!! 🏆' });
  // 26. "Then their captain crawled out of the snow.": the snow lump heaves; out comes a man in an aviator hat
  add(ls('l15') - 0.1, (T, t, u, S, C) => {
    R(S, T); S.burstFort(4); S.lump.visible = true; S.lump.position.set(THEIR_X + 1.2, 0.2, 0);
    const k = clamp((T - ls('l15') - 0.6) / 1.8);
    S.put(S.grandpa, THEIR_X + 1.2, 0, Wd, { lean: 0.6 * (1 - k), armL: [-2.2, 0, -0.3], armR: [-2.2, 0, 0.3] }, T > w('l15', 9) ? 'smile' : 'dizzy', lerp(-4.4, 0, easeOut(k)));
    cam(C, T, u, [THEIR_X - 8.5, 3.2, 3.6], [THEIR_X - 7.8, 3.4, 3.3], [THEIR_X + 1.2, 2.6, 0], null, 44, 0.015);
  }, { chip: 'THEIR CAPTAIN 🫡' });
  // 27. "It was Grandpa.": me, jaw dropped
  add(w('l15', 8) - 0.1, (T, t, u, S, C) => {
    R(S, T); S.burstFort(4);
    S.put(S.me, 1.5, 0.3, E, { armL: [0.2, 0, -0.3], armR: [0.2, 0, 0.3] }, 'shock');
    cu(C, T, u, S.me, 0.12, 5.4);
  }, { chip: 'IT WAS GRANDPA 👴' });
  // 28. "Not bad, Margaret.": Grandpa, snow on his hat, tipping it, impressed
  add(ls('p0') - 0.1, (T, t, u, S, C) => {
    R(S, T); S.burstFort(4);
    S.put(S.grandpa, THEIR_X - 1.5, 0, Wd, { armR: [-2.4, 0, 0.2], armL: [0.1, 0, -0.1] }, talk(T, 'p0', 'smile', 'smirk'));
    cu(C, T, u, S.grandpa, -0.15, 6.2);
  }, { chip: '"NOT BAD, MARGARET." 😏' });
  // 29. "Not bad at all.": Grandma's smug little smile
  add(w('p0', 3) - 0.1, (T, t, u, S, C) => {
    R(S, T); S.burstFort(4);
    S.put(S.grandma, 4.2, -2.0, E, { armL: [0.2, 0, -0.62], armR: [0.2, 0, 0.62] }, 'smug');
    cu(C, T, u, S.grandma, 0.12, 5.8);
  });
  // 30. "They've been on opposite sides since 1962.": black-and-white: young Grandma and young Grandpa face off
  add(ls('l16') - 0.1, (T, t, u, S, C) => {
    R(S, T); const th = w('l16', 5);
    S.put(S.youngG, 0.4, 0, E, THROW(clamp((T - th) / 0.7)), T > th + 1.0 ? 'laugh' : 'determined');
    S.put(S.youngP, 3.6, 0, Wd, THROW(clamp((T - th) / 0.7)), T > th + 1.0 ? 'laugh' : 'determined');
    S.fly(6, [0.9, 3.4, 0.3], [3.4, 3.6, 0], (T - th - 0.42) / 0.45, 0.6); S.puff(6, [3.4, 3.7, 0], T - th - 0.87, 0.8);
    S.fly(7, [3.1, 3.4, -0.3], [0.6, 3.5, 0], (T - th - 0.42) / 0.45, 0.6); S.puff(7, [0.6, 3.6, 0], T - th - 0.87, 0.8);
    cam(C, T, u, [2.0, 3.6, 9.3], [2.0, 3.5, 8.8], [2.0, 3.0, 0], null, 50, 0.008);
  }, { chip: '1962 🎞️' }, OLD);
  // 31. "That's how they met.": black-and-white: the two of them laughing in the snow
  add(w('l16', 9) - 0.1, (T, t, u, S, C) => {
    R(S, T);
    S.put(S.youngG, 1.35, 0, 0.3, { armL: [0.3, 0, -0.35], armR: [0.3, 0, 0.35], lean: -0.1, bob: Math.abs(Math.sin(T * 8)) * 0.1 }, 'laugh');
    S.put(S.youngP, 2.65, 0, -0.3, { armL: [0.3, 0, -0.35], armR: [0.3, 0, 0.35], lean: -0.1, bob: Math.abs(Math.sin(T * 8 + 1)) * 0.1 }, 'laugh');
    cam(C, T, u, [2.0, 3.4, 8.8], [2.0, 3.4, 8.0], [2.0, 3.1, 0], null, 40, 0.006);
  }, { chip: 'THAT\'S HOW THEY MET 💕' }, OLD);
  // 32. "Grandpa shoveled our driveway all winter.": Grandpa shoveling, grumpy; Grandma at the door with cocoa
  add(ls('l17') - 0.1, (T, t, u, S, C) => {
    R(S, T, DRIVE[0], DRIVE[1]);
    S.snowfall([DRIVE[0], 0, DRIVE[1]], T * 1.3, [30, 20, 30], true);
    shovelMe(S, T, S.grandpa, 'annoyed');
    cam(C, T, u, [DRIVE[0] - 3.9, 4.6, DRIVE[1] + 11.6], [DRIVE[0] - 3.6, 4.4, DRIVE[1] + 10.8], [DRIVE[0], 3.2, DRIVE[1]], null, 42, 0.01);
  }, { chip: 'GRANDPA SHOVELED ALL WINTER 🪣', hud: pin('OUR DRIVEWAY', ls('l17')) });
  // 33. "He says he let her win.": Grandpa stops and winks
  add(w('l17', 6) - 0.1, (T, t, u, S, C) => {
    R(S, T, DRIVE[0], DRIVE[1]);
    S.put(S.grandpa, DRIVE[0], DRIVE[1], 0.5, { armR: [-0.9, 0, 0.1], armL: [-0.7, 0, -0.1] }, 'wink'); S.shovel(S.grandpa);
    cu(C, T, u, S.grandpa, 0.35, 6.0);
  }, { chip: 'HE "LET HER WIN" 🙄' });
  // 34. "He did not.": Grandma, cocoa, a smug wink
  add(ls('l18') - 0.1, (T, t, u, S, C) => {
    R(S, T, DOOR[0], DOOR[1]);
    S.put(S.grandma, DOOR[0] + 1.5, DOOR[1] + 1.2, 0.3, HIPS, T > ls('l18') + 0.35 ? 'wink' : 'smug');
    cu(C, T, u, S.grandma, 0.2, 7.2, 0.25);
  }, { chip: 'HE DID NOT 😂' });
  return { shots };
}
