// Shot list for "In This Town - Bless You" (Part 26). Bright Roblox style, cuts every 1–3 s, label chips and a
// location pin (📍) in the "EVERY X = Y" rule format. A sneeze: head back ("ahh..."), then CHOO: a big comic ACHOO!,
// a lavender poof with stars, and you're gone; a poof wherever you land.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeTown, makeHome, makeRoad, NWALK, SWALK, MAILBOX, TREE, WTOWER, WT_TOP, BUS, POOL, WATER_Y, HALL, PODIUM, WED, CAKE, CAKE_TOP,
  RULES, SCHOOL, ROOF_Y, ZOO, ROCK_TOP, ICE, KIT, TABLE, TOP, BEDR, BEDP, BED_TOP, CLASS, DESKS, OFFICE, PDESK, RIG, HWY_Z, MILE } from './sets.js';

export const makers = { town: () => makeTown(), home: () => makeHome(), road: () => makeRoad() };
export const captionStyle = { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.35,
  emoji: { sneeze: '🤧', sneezed: '🤧', achoo: '🤧', teleport: '✨', random: '🎲', mailman: '📬', tower: '💧', grandma: '👵', pool: '🏊', mayor: '🎩',
    cake: '🎂', wedding: '💒', pepper: '🌶️', flowers: '🌸', cats: '🐱', kitten: '🐱', mia: '👧', allergic: '🤧', backpack: '🎒', school: '🏫',
    math: '➕', roof: '🏫', chair: '🪑', lion: '🦁', zoo: '🦁', kitty: '🦁', hungry: '😋', cream: '🍦', truck: '🚚', sprinkles: '🍦',
    thinking: '💭', night: '🌙', tomorrow: '😢', cried: '😢', daddy: '👨', month: '📅', hugged: '🤗', hard: '💭', thousand: '🛣️', away: '🛣️',
    home: '🏠', spaghetti: '🍝', stay: '🐱', dinner: '🍝', wallet: '👛', case: '😉', pleeease: '🥺', tight: '🤗' } };
export const chipStyle = { y: 0.155 };
export const style = { roblox: true };

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s;
  const le = (id) => line(id).e;
  const w = (id, i) => line(id).words[i].s;
  const we = (id, i) => { const L = line(id); return L.words[i].e ?? (i + 1 < L.words.length ? L.words[i + 1].s : L.e); };
  const D = TL.duration;

  const cam = (C, T, u, a, b, la, lb, fov = 45, shake = 0.02, e = ease, roll = 0) => {
    const k = e(clamp(u));
    const p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    const s = shake;
    C.position.set(p[0] + noise1(T * 0.9, 1) * s, p[1] + noise1(T * 0.8, 2) * s, p[2] + noise1(T * 0.7, 3) * s);
    C.up.set(0, 1, 0);
    C.lookAt(l[0] + noise1(T * 0.6, 4) * s * 0.6, l[1] + noise1(T * 0.5, 5) * s * 0.6, l[2]);
    if (roll) C.rotateZ(roll);
    C.fov = fov; C.near = 0.05; C.far = 5000; C.updateProjectionMatrix();
  };
  // orbit: around a target; yaw = direction from the target to the camera (0 = +z, pi/2 = +x), d = distance, h = height above the target
  const orbit = (C, T, u, tg, [y0, y1], [d0, d1], [h0, h1], fov = 45, shake = 0.012, tg1 = null, e = ease) => {
    const k = e(clamp(u)), yw = lerp(y0, y1 ?? y0, k), d = lerp(d0, d1 ?? d0, k), h = lerp(h0, h1 ?? h0, k), t = tg1 ? lerpV(tg, tg1, k) : tg;
    cam(C, T, 1, [t[0] + Math.sin(yw) * d, t[1] + h, t[2] + Math.cos(yw) * d], null, t, null, fov, shake);
  };
  const shots = [];
  const sm = (x) => smooth(0, 1, x);
  const add = (start, set, fx, run, extra = {}) => shots.push({ start, set, fx, run, ...extra });
  const DAY = { exposure: 1.02, bloom: [0.4, 0.5, 0.85], vignette: 0.2, sat: 1.18 };
  const HOME = { exposure: 1.0, bloom: [0.4, 0.5, 0.85], vignette: 0.28, sat: 1.15 };
  const NIGHT = { exposure: 1.02, bloom: [0.5, 0.5, 0.82], vignette: 0.36, sat: 1.12 };
  const ROAD = { exposure: 1.08, bloom: [0.9, 0.6, 0.72], vignette: 0.34, sat: 1.15 };

  // ---------- helpers ----------
  const E = Math.PI / 2, W = -Math.PI / 2, N = Math.PI;    // facing east (+x) / west (-x) / north (-z)
  const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const walkP = (T, rate = 8, amp = 0.55, x = {}) => ({ walk: T * rate, walkAmp: amp, ...x });
  const SIT = (x = {}) => ({ sit: true, armL: [-0.55, 0, 0.12], armR: [-0.55, 0, -0.12], ...x });
  const UPV = (x = {}) => ({ armR: [-2.75, 0, 0.55], armL: [-2.75, 0, -0.55], ...x });
  const WOW = (x = {}) => ({ armR: [-2.05, 0, 0.8], armL: [-2.05, 0, -0.8], ...x });
  const HIPS = (x = {}) => ({ armR: [0.2, 0, 0.62], armL: [0.2, 0, -0.62], ...x });
  const CROSS = (x = {}) => ({ armR: [-1.45, 0, 1.15], armL: [-1.45, 0, -1.15], ...x });
  const PLEAD = (x = {}) => ({ armR: [-1.35, 0, 0.42], armL: [-1.35, 0, -0.42], ...x });       // hands together, please
  const HOLD = (x = {}) => ({ armR: [-0.95, 0, 0.5], armL: [-0.95, 0, -0.5], ...x });         // holding the kitten to her chest
  const HUG = (x = {}) => ({ armR: [-1.25, 0, 0.85], armL: [-1.25, 0, -0.85], ...x });
  const LAUGH = (T, k = 1, x = {}) => ({ armR: [-0.4, 0, 0.5], armL: [-0.4, 0, -0.5], lean: 0.25 * k + Math.sin(T * 17) * 0.05 * k, bob: Math.abs(Math.sin(T * 17)) * 0.12 * k, head: [-0.25 * k, 0, Math.sin(T * 8.5) * 0.08 * k], ...x });
  const seatY = (top, s) => top - 1.36 * s;
  const talk = (T, id, open = 'happy', closed = 'smile') => {
    const L = line(id); if (T < L.s || T > L.e) return closed;
    for (let i = 0; i < L.words.length; i++) { const s = L.words[i].s, e = we(id, i); if (T >= s && T < e) return (T - s) / Math.max(0.08, e - s) < 0.6 ? open : closed; }
    return closed;
  };
  const jit = (T, a = 0.05) => Math.sin(T * 27) * a + Math.sin(T * 41) * a * 0.5;
  // ----- sneezing and teleporting -----
  const choo = (id) => ls(id) + 0.26;                     // the CHOO in an "ACHOO!" line
  // the wind-up and the sneeze: from tA the head tips back (ahh...), at tC it snaps forward
  const snz = (T, tA, tC, base = {}) => {
    if (T < tA) return { pose: base, face: null };
    if (T < tC) { const k = smooth(tA, tC, T); return { pose: { ...base, head: [-0.55 * k, 0, 0.05 * k], lean: -0.2 * k }, face: 'yawn' }; }
    const k = Math.exp(-(T - tC) * 6);
    return { pose: { ...base, head: [0.5 * k, 0, 0], lean: 0.32 * k }, face: 'shut' };
  };
  const popK = (T, t0) => { const a = T - t0; if (a < 0) return 0; return a < 0.1 ? 0.3 + 0.95 * (a / 0.1) : a < 0.25 ? 1.25 - 0.25 * ((a - 0.1) / 0.15) : 1; };
  const scaleBy = (c, k) => c.root.scale.multiplyScalar(k);
  const mid = (c) => { const p = c.root.position, s = c.root.scale.y; return [p.x, p.y + 3.0 * s, p.z]; };
  // the poof: lavender puffs, little stars and a sparkle
  const teleFx = (S, p, T, t0, s = 1, seed = 1, op = 0.9) => {
    S.puff(p, T, t0, { cnt: 10, dur: 0.75, size: 2.0 * s, spread: 2.0 * s, rise: 0.6 * s, color: 0xeadcff, seed });
    S.stars(p, T, t0, { cnt: 9, spread: 3.2 * s, size: 0.8 * s, seed: seed + 3 });
    const k = (T - t0) / 0.45; if (k >= 0 && k < 1) S.burst(p, 9 * s * (0.5 + k), (1 - k) * op, k * 2);
  };
  // a sneeze that teleports c away at tC: the ACHOO word and the poof; true once c is gone
  const sneezeOut = (S, c, T, tC, { word = 1.4, s = 1, seed = 1 } = {}) => {
    const h = S.headTop(c, 1.5);
    S.word('ACHOO!', [h[0], h[1] + 0.25 * word, h[2]], T, tC, { size: word, dur: 0.85, rise: 0.4 });
    return T >= tC + 0.05;
  };
  // a point r units to the camera's right of p (and up): for thought bubbles and bulbs (call after the camera is set)
  const camSide = (C, p, r, up = 0) => { C.updateMatrixWorld(); const e = C.matrixWorld.elements; return [p[0] + e[0] * r, p[1] + e[1] * r + up, p[2] + e[2] * r]; };
  // ----- the location pin -----
  const pin = (text, t0 = null) => (T) => ({ icon: '📍', text, pop: t0 != null && T >= t0 && T - t0 < 1 ? T - t0 : null });

  // ===== THE RULE =====
  // the jogger: a runner on the south sidewalk
  const JX = 30, JZ = SWALK + 1.6, jx = (T) => JX + 4.2 * T;
  const tJ = w('l01', 6) + 0.42, tJa = w('l01', 4);              // he sneezes on "sneeze"
  // 1. "In this town, every time you": high over the street; a runner, people walking
  const walkFn = (x0, spread = 80, speed = 2.4) => (p, T) => {
    const lane = p.i % 4, dir = lane % 2 ? -1 : 1, lanes = [NWALK - 1.6, NWALK + 1.0, SWALK - 1.2, SWALK + 0.2];
    const x = x0 - spread / 2 + ((p.i * 37) % spread) + dir * speed * T + Math.sin(p.ph * 9) * 1.2;
    return [x, lanes[lane] + Math.sin(p.ph * 5) * 0.4, dir > 0 ? E : W];
  };
  const walkers = (S, T, n, fn) => { S.fol.update(T, { mode: 'walk', walk: fn, keep: (p) => p.i < n }); };
  add(0, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(36, 4, 1.4);
    walkers(S, T, 22, walkFn(34, 90));
    S.put(S.jog, jx(T), JZ, E, walkP(T, 11, 0.8, { lean: 0.12 }), 'happy');
    cam(C, T, u, [jx(0) + 6, 24, JZ - 30], [jx(1.4) + 5, 17, JZ - 23], [jx(0) + 3, 0, JZ - 3], [jx(1.4) + 2, 1.5, JZ - 2], 46, 0.02, (k) => clamp(k));
  }, { chip: 'EVERY SNEEZE = TELEPORT' });
  // 2. "sneeze,": close on the runner: ahh... ACHOO! poof, gone
  add(1.42, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(jx(T), JZ, 0.6);
    walkers(S, T, 6, walkFn(jx(1.4) - 20, 30));
    const x = T < tJ ? jx(T) : jx(tJ);
    const s = snz(T, tJa, tJ, walkP(T, 11, 0.8 * (T < tJa ? 1 : 0.4), { lean: 0.1 }));
    if (!sneezeOut(S, S.jog, T, tJ)) S.put(S.jog, x, JZ, E - 0.3, s.pose, s.face ?? 'happy');
    teleFx(S, [x, 3.2, JZ], T, tJ, 1.1);
    orbit(C, T, u, [jx(tJ) - 0.4, 4.6, JZ], [2.25, 2.35], [11, 10], [0.5, 0.3], 42);
  }, { chip: 'EVERY SNEEZE = TELEPORT' });
  // 3. "you teleport somewhere random.": POOF, he's up in a tree, hugging the branch
  const tJ2 = w('l01', 8) - 0.02;
  const BR = [TREE[0], 11.6, TREE[1] - 6.6];
  add(tJ + 0.36, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(TREE[0], TREE[1], 0.8, 8);
    walkers(S, T, 14, walkFn(TREE[0], 50));
    if (T >= tJ2) {
      S.put(S.jog, BR[0], BR[2], N, SIT({ armR: [-1.0, 0, 0.9], armL: [-1.0, 0, -0.9], legL: [-1.2, 0, -0.3], legR: [-1.2, 0, 0.3], head: [0.05, Math.sin(T * 3) * 0.4, 0] }), T < tJ2 + 0.5 ? 'shock' : 'scared', BR[1] - 1.36);
      scaleBy(S.jog, popK(T, tJ2));
      teleFx(S, mid(S.jog), T, tJ2, 1.1);
    }
    cam(C, T, u, [TREE[0] + 5, 7.5, TREE[1] - 24], [TREE[0] + 4, 8.5, TREE[1] - 21], [TREE[0], 12.6, BR[2]], [TREE[0], 13, BR[2]], 44, 0.02);
  }, { chip: 'SOMEWHERE RANDOM', hud: pin('A TREE', tJ2) });

  // ===== EXAMPLES =====
  // 4. "The mailman sneezed...": at the mailbox, letter in hand: ahh... ACHOO! letters everywhere
  const tM = w('l02', 3) - 0.08, tMa = w('l02', 1) + 0.1;
  const MX = MAILBOX[0] - 1.4, MZ = MAILBOX[1] + 0.6;
  add(ls('l02') - 0.12, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(MX, MZ, 0.6);
    walkers(S, T, 6, walkFn(MX + 40, 30));
    const s = snz(T, tMa, tM, { armR: [-1.4, 0, 0.1] });
    if (!sneezeOut(S, S.mail, T, tM)) { S.put(S.mail, MX, MZ, E - 0.35, s.pose, s.face ?? 'smile'); S.bag.visible = true; S.letter.visible = true; }
    teleFx(S, [MX, 3.6, MZ], T, tM, 1.1);
    S.letters([MX + 0.6, 4.6, MZ], T, tM, { cnt: 12, dur: 1.4, speed: 4, up: 7, g: 6, size: 1.2, spin: 4 });
    orbit(C, T, u, [MX + 0.6, 4.8, MZ], [0.55, 0.45], [11, 9.8], [0.6, 0.4], 42);
  }, { chip: 'THE MAILMAN' });
  // 5. "and landed on the water tower.": way up top, hanging onto the pole; letters flutter down
  const tM2 = w('l02', 3) + 0.06;
  add(w('l02', 3) - 0.02, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(WTOWER[0], WTOWER[1], 1.0, 20);
    const yaw = 0.7, mx = WTOWER[0] + Math.sin(yaw) * 1.25, mz = WTOWER[1] + Math.cos(yaw) * 1.25;
    S.put(S.mail, mx, mz, yaw, { armL: [-2.9, 0, 0.55], armR: [-1.6 + Math.sin(T * 9) * 0.5, 0, -0.9], legL: [Math.sin(T * 14) * 0.15, 0, 0], legR: [-Math.sin(T * 14) * 0.15, 0, 0], lean: -0.1 }, 'scared', WT_TOP - 0.85);
    scaleBy(S.mail, popK(T, tM2)); S.bag.visible = true;
    teleFx(S, mid(S.mail), T, tM2, 1.2);
    S.letters([mx, WT_TOP + 3, mz], T, tM2 - 0.1, { cnt: 12, dur: 2.4, speed: 2.4, up: 3, g: 2.6, size: 1.3, spin: 2.5 });
    cam(C, T, u, [WTOWER[0] + 15, WT_TOP + 0.5, WTOWER[1] + 19], [WTOWER[0] + 11, WT_TOP + 2, WTOWER[1] + 14], [WTOWER[0], WT_TOP - 1.0, WTOWER[1]], [WTOWER[0], WT_TOP, WTOWER[1]], 46, 0.02);
  }, { chip: 'THE MAILMAN', hud: pin('WATER TOWER', tM2) });
  // 6. "A grandma": at the bus stop, handbag on her lap: ahh... ACHOO!
  const tG = w('l03', 2) + 0.02, tGa = ls('l03') - 0.1;
  const GX = BUS[0], GZ = BUS[1] + 1.3;
  add(ls('l03') - 0.06, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(GX, GZ, 0.6);
    const s = snz(T, tGa, tG, SIT({ armL: [-0.7, 0, 0.1] }));
    if (!sneezeOut(S, S.granny, T, tG, { word: 1.2 })) { S.put(S.granny, GX, GZ, N, s.pose, s.face ?? 'smile', seatY(1.8, 0.86)); S.purse.visible = true; }
    teleFx(S, [GX, 3.0, GZ], T, tG, 1.0);
    orbit(C, T, u, [GX, 3.4, GZ], [N + 0.4, N + 0.32], [12.5, 11.5], [1.0, 0.8], 42);
  }, { chip: 'A GRANDMA' });
  // 7. "landed in the swimming pool.": SPLASH, glasses crooked, the kids in the pool stare
  const tG2 = w('l03', 2) + 0.36;
  const GPX = POOL[0] + 4, GPZ = POOL[1];
  add(w('l03', 2) + 0.3, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(POOL[0], POOL[1], 0.8);
    const dip = T < tG2 + 0.35 ? lerp(1.5, -0.4, smooth(tG2, tG2 + 0.25, T)) : -0.4 + Math.sin((T - tG2) * 9) * 0.12 * Math.exp(-(T - tG2) * 2);
    S.put(S.granny, GPX, GPZ, N + 0.2, WOW({ armR: [-2.4, 0, 0.9 + Math.sin(T * 10) * 0.3], armL: [-2.4, 0, -0.9 - Math.sin(T * 10) * 0.3] }), T < tG2 + 0.4 ? 'shock' : 'gasp', WATER_Y - 2.35 + dip);
    scaleBy(S.granny, popK(T, tG2)); S.purse.visible = true;
    S.put(S.sw0, POOL[0] - 4, POOL[1] - 2, face(POOL[0] - 4, POOL[1] - 2, GPX, GPZ), WOW({ head: [-0.1, 0.3, 0] }), T > tG2 + 0.2 ? 'shock' : 'happy', WATER_Y - 2.8 + Math.sin(T * 2) * 0.1);
    S.put(S.sw1, POOL[0] + 11, POOL[1] + 4, face(POOL[0] + 11, POOL[1] + 4, GPX, GPZ), { armR: [-1.0, 0, 0.6], armL: [-1.0, 0, -0.6] }, T > tG2 + 0.3 ? 'gasp' : 'smile', WATER_Y - 2.75 + Math.sin(T * 2 + 1) * 0.1);
    teleFx(S, [GPX, 5.5, GPZ], T, tG2 - 0.12, 1.0);
    S.drops([GPX, WATER_Y + 0.5, GPZ], T, tG2 + 0.08, { cnt: 30, dur: 1.2, speed: 5, up: 11, g: 24, size: 1.0, floor: WATER_Y - 0.3 });
    S.puff([GPX, WATER_Y + 1.0, GPZ], T, tG2 + 0.08, { cnt: 10, dur: 0.8, size: 2.4, spread: 2.8, rise: 2.4, color: 0xffffff, op: 0.85, seed: 5 });
    orbit(C, T, u, [GPX - 1.0, 2.0, GPZ], [N + 0.14, N + 0.08], [11, 10], [2.4, 2.0], 44);
  }, { chip: 'A GRANDMA', hud: pin('SWIMMING POOL', tG2) });
  // 8. "And the mayor": his big speech at the podium: ahh... ACHOO! (into the microphones)
  const tY = w('l04', 3) + 0.25, tYa = w('l04', 1);
  const YX = PODIUM[0], YZ = PODIUM[1] - 1.75;
  add(ls('l04') - 0.12, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(HALL[0], HALL[1], 0.7);
    const s = snz(T, tYa, tY, { armR: [-1.9 + Math.sin(T * 6) * 0.25, 0, 0.5], armL: [-0.6, 0, -0.2] });
    if (!sneezeOut(S, S.mayor, T, tY, { word: 1.5 })) S.put(S.mayor, YX, YZ, 0, s.pose, s.face ?? 'happy');
    teleFx(S, [YX, 4.6, YZ], T, tY, 1.1);
    orbit(C, T, u, [YX, 5.4, YZ], [0.5, 0.42], [14, 12.5], [1.2, 1.0], 42);
  }, { chip: 'THE MAYOR' });
  // 9. "landed in somebody's wedding cake.": the couple about to cut it: POOF, SPLAT; frosting on his hat
  const tY2 = w('l04', 5) + 0.05;
  const CX = CAKE[0], CZ = CAKE[1];
  add(w('l04', 4) - 0.06, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(CX, CZ, 0.8);
    const hit = T >= tY2 + 0.12;
    S.cake.visible = !hit; S.smash.visible = hit;
    S.put(S.bride, CX - 1.5, CZ + 2.4, N + 0.25, hit ? WOW({ head: [-0.1, 0, 0] }) : { armR: [-1.1, 0, 0.5], armL: [-1.1, 0, -0.2] }, hit ? 'shock' : 'sweet');
    S.put(S.groom, CX + 1.6, CZ + 2.4, N - 0.25, hit ? WOW() : { armR: [-1.2, 0, 0.3], armL: [-0.9, 0, -0.5] }, hit ? 'stare' : 'smile');
    S.knife.visible = true;
    if (T >= tY2) {
      const fall = clamp((T - tY2) / 0.12), y = lerp(CAKE_TOP + 4, CAKE_TOP - 0.9, fall * fall);
      S.put(S.mayor, CX, CZ - 0.2, N + 0.75, SIT(UPV({ legL: [-1.0, 0, -0.3], legR: [-1.0, 0, 0.3] })), hit ? 'dizzy' : 'shock', y);
      S.frost.visible = hit; scaleBy(S.mayor, popK(T, tY2));
      teleFx(S, [CX, CAKE_TOP + 4, CZ], T, tY2, 1.0);
    }
    S.word('SPLAT!', [CX - 1.6, CAKE_TOP + 5.4, CZ - 1.2], T, tY2 + 0.12, { size: 1.3, dur: 0.9, rise: 0.4 });
    S.cakeBits([CX, CAKE_TOP + 1.2, CZ], T, tY2 + 0.12, { cnt: 20, dur: 1.6, speed: 6, up: 8, g: 20, size: 0.65, floor: 0.3 });
    for (const p of S.fol.people) if (p.i < 9) { p.x = CX - 7 + (p.i % 5) * 3.2 + (p.i > 4 ? 1.6 : 0); p.z = CZ + 6.5 + (p.i > 4 ? 3.0 : 0); p.y = 0; }
    S.fol.update(T, { mode: hit ? 'gasp' : 'clap', keep: (p) => p.i < 9, look: [CX, CZ] });
    orbit(C, T, u, [CX, 6.2, CZ + 0.4], [N + 0.22, N + 0.16], [15, 13.6], [4.4, 3.8], 44);
  }, { chip: 'THE MAYOR', hud: pin('WEDDING CAKE', tY2) });

  // ===== NO PEPPER. NO FLOWERS. NO CATS. =====
  const tPep = w('l05', 5) - 0.1, tFl = w('l05', 6) - 0.06, tCat = w('l05', 8) - 0.06;
  const RX = RULES[0], RZ = RULES[1];
  add(ls('l05') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(RX, RZ, 0.7);
    walkers(S, T, 10, walkFn(RX, 40));
    const k = smooth(tPep - 0.5, tPep + 0.1, T);
    cam(C, T, 1, lerpV([RX, 9, 14], [RX - 8, 6.4, 3.2], k), null, lerpV([RX, 9, RZ], [RX - 8, 5.6, RZ], k), null, lerp(56, 40, k), 0.015);
  }, { chip: 'TOWN RULES' });
  add(tFl, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(RX, RZ, 0.7);
    cam(C, T, u, [RX + 1.2, 6.4, 3.6], [RX, 6.4, 2.8], [RX, 5.6, RZ], null, 40, 0.012);
  }, { chip: 'TOWN RULES' });
  add(tCat, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(RX, RZ, 0.7);
    cam(C, T, u, [RX + 8, 6.4, 3.6], [RX + 8, 6.3, 1.0], [RX + 8, 5.6, RZ], null, 40, 0.012);
  }, { chip: 'TOWN RULES' });

  // ===== MIA =====
  const BX = BEDP[0], BZ = BEDP[1];
  // 13. "But my little sister Mia": her room: cat drawings everywhere, cat ears on, drawing another cat
  add(ls('l06') - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(BEDR[0], BEDR[1]);
    S.put(S.mia, BEDR[0] - 1, -3.0, N + 0.4, { armR: [-1.3 + Math.sin(T * 9) * 0.15, 0, 0.2], head: [0.15, 0, 0] }, 'happy');
    S.plush.root.visible = true; S.plush.at(BX + 0.5, BED_TOP + 0.3, BZ + 1.0, 0.4).pose({ sit: true });
    S.kit.root.visible = false;
    cam(C, T, u, [BEDR[0] + 6, 6.6, 7], [BEDR[0] + 4.6, 6.2, 5.6], [BEDR[0] - 3, 4.6, -6], [BEDR[0] - 2.4, 4.4, -6], 50, 0.015);
  }, { chip: 'MY LITTLE SISTER MIA' });
  // 14. "wanted a kitten more than anything.": hugging her cat plush; hearts
  add(w('l06', 5) - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(BEDR[0], BEDR[1]);
    const mx = BEDR[0] - 1, mz = -3.0;
    S.put(S.mia, mx, mz, 0.2, HOLD({ head: [-0.1, 0, Math.sin(T * 3) * 0.1], twist: Math.sin(T * 3) * 0.12 }), 'sweet');
    const hL = S.hand(S.mia, 'L', 1.9), hR = S.hand(S.mia, 'R', 1.9);
    S.plush.root.visible = true; S.plush.at((hL[0] + hR[0]) / 2, (hL[1] + hR[1]) / 2 - 0.55, (hL[2] + hR[2]) / 2 + 0.15, 0.2).pose({ sit: true }).setFace('happy');
    const hp = S.headTop(S.mia, 2.0), a = ((T * 0.8) % 1);
    S.heart([hp[0] + 0.8 + Math.sin(T * 3) * 0.3, hp[1] + a * 1.6, hp[2]], 0.9, Math.sin(Math.PI * a));
    orbit(C, T, u, [mx, 3.2, mz], [0.35, 0.2], [7.2, 6.2], [0.6, 0.4], 42);
  }, { chip: 'MY LITTLE SISTER MIA' });
  // 15. "Pleeease? Just one tiny kitten?": in the kitchen, begging Mom (hands together, puppy eyes)
  const MOMK = [-9.5, 6.5], MIAK = [-5.2, 7.0];
  add(ls('mi1') - 0.12, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(KIT[0], KIT[1]);
    S.put(S.mom, MOMK[0], MOMK[1], face(MOMK[0], MOMK[1], MIAK[0], MIAK[1]), CROSS(), 'annoyed');
    S.put(S.mia, MIAK[0], MIAK[1], face(MIAK[0], MIAK[1], MOMK[0] - 3, MOMK[1] - 1.4), PLEAD({ head: [-0.25, 0, Math.sin(T * 5) * 0.12], bob: Math.abs(Math.sin(T * 6)) * 0.1 }), T < w('mi1', 1) ? 'shy' : talk(T, 'mi1', 'happy', 'shy'));
    // over Mom's shoulder, from the side, so her head sits at the frame edge and Mia fills the middle
    cam(C, T, u, [MOMK[0] - 2.4, 6.9, MOMK[1] - 2.4], [MOMK[0] - 1.9, 6.6, MOMK[1] - 2.1], [MIAK[0] + 0.3, 2.9, MIAK[1] + 0.2], null, 33, 0.012);
  }, { chip: 'PLEEEASE?' });
  // 16. "Mia, you're allergic!": Mom points; Mia pouts
  add(ls('mo1') - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(KIT[0], KIT[1]);
    S.put(S.mom, MOMK[0], MOMK[1], face(MOMK[0], MOMK[1], MIAK[0] + 2, MIAK[1] + 1.2), { armR: [-1.6, 0, 0.1], armL: [0.2, 0, -0.6] }, talk(T, 'mo1', 'yell', 'serious'));
    S.put(S.mia, MIAK[0], MIAK[1], face(MIAK[0], MIAK[1], MOMK[0], MOMK[1]), CROSS({ head: [0.1, 0, 0] }), 'annoyed');
    cam(C, T, u, [MIAK[0] + 2.6, 4.0, MIAK[1] + 1.6], [MIAK[0] + 2.2, 4.0, MIAK[1] + 1.3], [MOMK[0], 5.4, MOMK[1]], null, 40, 0.012);
  }, { chip: "YOU'RE ALLERGIC!" });

  // ===== THE KITTEN GOES TO SCHOOL =====
  const MW0 = SCHOOL[0] + 30, mwx = (T) => MW0 - 3.2 * (T - ls('l07'));
  // 17. "So Mia snuck a kitten to school.": walking along, sneaky grin, eyes left and right
  add(ls('l07') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); const x = mwx(T); S.light(x, NWALK, 0.7);
    walkers(S, T, 12, walkFn(x, 50));
    S.put(S.mia, x, NWALK - 1.4, W, walkP(T, 8, 0.5, { head: [0, Math.sin(T * 4) * 0.6, 0] }), 'smirk'); S.miaPack.visible = true;
    orbit(C, T, u, [x - 1, 3.0, NWALK - 1.4], [-1.1, -0.9], [10, 9], [0.8, 0.6], 42, 0.012, [x - 2, 3.0, NWALK - 1.4]);
  }, { chip: 'SNUCK A KITTEN TO SCHOOL' });
  // 18. "In her backpack.": behind her: the backpack's flap pops; the kitten peeks out: MEW!
  const tMew = w('l07', 9) + 0.12;
  add(w('l07', 7) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); const x = mwx(T); S.light(x, NWALK, 0.5);
    S.put(S.mia, x, NWALK - 1.4, W, walkP(T, 8, 0.45), 'smirk'); S.miaPack.visible = true;
    S.mia.root.updateMatrixWorld(true);
    const pp = S.miaPack.localToWorld(new THREE.Vector3(0, 0.9, 0));
    const up = smooth(tMew - 0.15, tMew + 0.1, T);
    S.kit.root.visible = true; S.kit.at(pp.x + 0.05, pp.y - 0.95 + up * 0.55, pp.z, E).pose({ sit: true, head: [0, Math.sin(T * 4) * 0.3, 0] }).setFace(T > tMew ? 'happy' : 'neutral');
    S.word('MEW!', [pp.x + 0.4, pp.y + 1.5, pp.z + 0.9], T, tMew, { size: 0.6, dur: 0.9, rise: 0.3 });
    orbit(C, T, u, [pp.x, pp.y + 0.5, pp.z], [E + 0.5, E + 0.4], [6.2, 5.6], [0.8, 0.6], 40, 0.01);
  }, { chip: 'IN HER BACKPACK' });

  // ===== MATH CLASS: ACHOO =====
  const [MDX, MDZ] = DESKS[1];
  const MIAC = [MDX, MDZ + 2.4];
  const kidSeat = (S, T, shy = 0) => {
    [0, 2, 3, 4, 5].forEach((d, i) => { const [x, z] = DESKS[d]; const lean = shy * (x < MDX ? -0.25 : x > MDX ? 0.25 : 0);
      S.put(S.kids[i], x, z + 2.4, N, SIT({ armR: [-1.3, 0, 0.1], armL: [-1.3, 0, -0.1], tilt: lean, head: [0, shy ? (x < MDX ? -0.6 : x > MDX ? 0.6 : 0) : 0, 0] }), shy ? 'scared' : ['neutral', 'smile', 'neutral', 'happy', 'neutral'][i], seatY(S.chairY + 0.15, S.kids[i].o.scale)); });
  };
  const packAt = (S, T, peek = 1) => {
    S.deskPack.visible = true; S.deskPack.position.set(MDX + 1.75, S.deskTop + 1.1, MDZ - 0.4); S.deskPack.rotation.set(0, -0.4, 0);
    S.kit.root.visible = true; S.kit.at(MDX + 1.75, S.deskTop + 0.95 + 0.38 * peek, MDZ - 0.3, -0.5).pose({ sit: true, head: [0.1, Math.sin(T * 2) * 0.3, 0] });
  };
  const tS1a = ls('s1a') - 0.05, tS1 = choo('s1');
  // 19. "In math class...": the teacher at the board (2 + 2 = ?); Mia's backpack on her desk, a kitten peeking out
  add(ls('l08') - 0.12, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(CLASS[0], CLASS[1]);
    S.put(S.teacher, CLASS[0] - 9, -11, N + 0.3, { armR: [-2.3 + Math.sin(T * 7) * 0.1, 0, 0.1] }, 'neutral'); S.chalk.visible = true;
    kidSeat(S, T);
    S.put(S.mia, MIAC[0], MIAC[1], N, SIT({ armR: [-1.3, 0, 0.1], armL: [-1.3, 0, -0.1] }), 'smile', seatY(S.chairY + 0.15, 0.7));
    packAt(S, T);
    S.kit.setFace('happy');
    cam(C, T, u, [CLASS[0] + 3, 9.5, 14], [CLASS[0] + 2.4, 8.8, 12.6], [CLASS[0] - 1, 4.4, -6], [CLASS[0] - 0.6, 4.4, -6], 50, 0.015);
  }, { chip: 'MATH CLASS' });
  // 20. "Ah... ahh...": from the board: her nose twitches, head goes back; the kids lean away
  add(tS1a, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(CLASS[0], CLASS[1]);
    const k1 = smooth(w('s1a', 0), w('s1a', 0) + 0.4, T) * 0.45 + smooth(w('s1a', 1), w('s1a', 1) + 0.5, T) * 0.55;
    kidSeat(S, T, T > w('s1a', 1) ? 1 : 0);
    S.put(S.mia, MIAC[0], MIAC[1], N, SIT({ armR: [-1.3, 0, 0.1], armL: [-1.3, 0, -0.1], head: [-0.6 * k1, 0, 0.05 * k1], lean: -0.2 * k1 }), k1 > 0.1 ? 'yawn' : 'worried', seatY(S.chairY + 0.15, 0.7));
    packAt(S, T); S.kit.setFace('shock');
    orbit(C, T, u, [MIAC[0], 3.6, MIAC[1]], [N + 0.32, N + 0.26], [8.6, 7.2], [0.7, 0.5], 44);
  }, { chip: 'AH... AHH...' });
  // 21. "ACHOO!": poof; the chair spins; the teacher's chalk drops
  add(ls('s1') - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(CLASS[0], CLASS[1]);
    kidSeat(S, T, 1);
    const s = snz(T, ls('s1') - 0.4, tS1, SIT({ armR: [-1.3, 0, 0.1], armL: [-1.3, 0, -0.1], head: [-0.6, 0, 0], lean: -0.2 }));
    if (!sneezeOut(S, S.mia, T, tS1, { word: 1.2 })) S.put(S.mia, MIAC[0], MIAC[1], N, s.pose, s.face ?? 'yawn', seatY(S.chairY + 0.15, 0.7));
    teleFx(S, [MIAC[0], 3.4, MIAC[1]], T, tS1, 1.0);
    packAt(S, T); S.kit.setFace('shock');
    S.put(S.teacher, CLASS[0] - 9, -11, N - 0.6 * smooth(tS1, tS1 + 0.3, T) + 0.3, T > tS1 + 0.1 ? WOW() : { armR: [-2.3, 0, 0.1] }, T > tS1 + 0.1 ? 'shock' : 'neutral');
    orbit(C, T, u, [MIAC[0], 3.4, MIAC[1] + 2.5], [N + 0.25, N + 0.3], [13, 12.4], [2.8, 2.6], 48);
  }, { chip: 'ACHOO!' });
  // 22. "She landed on the school roof.": high above the school: poof; Mia on the roof, dizzy
  const tR = ls('l09') + 0.02;
  const RFX = SCHOOL[0] + 4, RFZ = SCHOOL[1] - 9;
  add(ls('l09') - 0.04, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(RFX, RFZ, 1.0, ROOF_Y);
    walkers(S, T, 12, walkFn(SCHOOL[0], 60));
    S.put(S.mia, RFX, RFZ, 0.4, T < tR + 0.7 ? { armR: [-0.4, 0, 0.6], armL: [-0.4, 0, -0.6], head: [0, 0, Math.sin(T * 7) * 0.2] } : WOW({ head: [-0.1, Math.sin(T * 2) * 0.6, 0] }), T < tR + 0.7 ? 'dizzy' : 'shock', ROOF_Y);
    scaleBy(S.mia, popK(T, tR)); S.miaPack.visible = true;
    teleFx(S, mid(S.mia), T, tR, 0.9);
    cam(C, T, u, [RFX + 9, ROOF_Y + 9, RFZ + 15], [RFX + 6.5, ROOF_Y + 6.5, RFZ + 11], [RFX, ROOF_Y + 1.6, RFZ], [RFX, ROOF_Y + 2, RFZ], 46, 0.02);
  }, { chip: 'ACHOO!', hud: pin('SCHOOL ROOF', tR) });
  // 23. "ACHOO!": on the roof
  const tS2 = choo('s2');
  add(ls('s2') - 0.16, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(RFX, RFZ, 0.6, ROOF_Y);
    const s = snz(T, ls('s2') - 0.3, tS2, {});
    if (!sneezeOut(S, S.mia, T, tS2, { word: 1.1 })) { S.put(S.mia, RFX, RFZ, 0.4, s.pose, s.face ?? 'worried', ROOF_Y); S.miaPack.visible = true; }
    teleFx(S, [RFX, ROOF_Y + 2.4, RFZ], T, tS2, 0.9);
    orbit(C, T, u, [RFX, ROOF_Y + 3.0, RFZ], [0.45, 0.4], [8.5, 7.6], [0.8, 0.6], 42);
  }, { chip: 'ACHOO!', hud: pin('SCHOOL ROOF') });
  // 24. "The principal's chair.": the principal at his window with his coffee; behind him, POOF, his chair spins
  const tP = ls('l10') + 0.02;
  const PWX = OFFICE[0] - 5, PWZ = -9.2;
  const pchair = (S, T, t0) => { const a = T - t0; S.pchair.rotation.y = a < 0 ? 0 : Math.PI * 2 * (1 - Math.exp(-a * 3)); return S.pchair.rotation.y; };
  add(ls('l10') - 0.05, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(OFFICE[0], OFFICE[1]);
    const turn = smooth(w('l10', 2), w('l10', 2) + 0.5, T);
    S.put(S.principal, PWX, PWZ, lerp(N, face(PWX, PWZ, PDESK[0], PDESK[1] - 3.6), turn), { armR: [-1.4, 0, 0.2], head: [0, 0, 0] }, turn > 0.5 ? 'stare' : 'neutral'); S.mug.visible = true;
    const r = pchair(S, T, tP);
    S.put(S.mia, PDESK[0] + Math.sin(r) * 0.2, PDESK[1] - 3.6 + Math.cos(r) * 0.2, r, SIT({ armR: [-0.6, 0, 0.4], armL: [-0.6, 0, -0.4] }), T < tP + 0.6 ? 'dizzy' : 'nervousGrin', seatY(S.pseat, 0.7));
    scaleBy(S.mia, popK(T, tP));
    teleFx(S, [PDESK[0], 4.4, PDESK[1] - 3.6], T, tP, 0.9);
    cam(C, T, u, [OFFICE[0] + 6, 7.2, 8.5], [OFFICE[0] + 4.8, 6.8, 7.4], [OFFICE[0] - 1.5, 4.6, -6.5], null, 50, 0.015);
  }, { chip: "THE PRINCIPAL'S CHAIR", hud: pin("PRINCIPAL'S OFFICE", tP) });
  // 25. "Can I... help you?": he turns, deadpan, mug in hand; Mia grins
  add(ls('pr1') - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(OFFICE[0], OFFICE[1]);
    S.pchair.rotation.y = 0;
    S.put(S.principal, PDESK[0] - 3.5, PDESK[1] - 3.4, E - 0.35, { armR: [-1.4, 0, 0.2], armL: [-0.2, 0, -0.3], head: [0.1, 0, 0] }, talk(T, 'pr1', 'stareYell', 'stare')); S.mug.visible = true;
    S.put(S.mia, PDESK[0], PDESK[1] - 3.6, -0.15, SIT({ armR: [-0.6, 0, 0.4], armL: [-0.6, 0, -0.4] }), 'nervousGrin', seatY(S.pseat, 0.7));
    orbit(C, T, u, [PDESK[0] - 2.0, 5.4, PDESK[1] - 3.5], [0.34, 0.4], [12.5, 11.5], [1.0, 0.8], 42);
  }, { chip: 'CAN I... HELP YOU?' });
  // 26. "ACHOO!": in his chair; his coffee goes flying
  const tS3 = choo('s3');
  add(ls('s3') - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(OFFICE[0], OFFICE[1]);
    const s = snz(T, ls('s3') - 0.32, tS3, SIT({ armR: [-0.6, 0, 0.4], armL: [-0.6, 0, -0.4] }));
    if (!sneezeOut(S, S.mia, T, tS3, { word: 1.1 })) S.put(S.mia, PDESK[0], PDESK[1] - 3.6, -0.15, s.pose, s.face ?? 'nervousGrin', seatY(S.pseat, 0.7));
    teleFx(S, [PDESK[0], 4.4, PDESK[1] - 3.6], T, tS3, 0.9);
    const jolt = smooth(tS3, tS3 + 0.15, T);
    S.put(S.principal, PDESK[0] - 3.5, PDESK[1] - 3.4, E - 0.35, { armR: [-1.4 - jolt * 1.2, 0, 0.2], armL: [-0.2 - jolt * 1.6, 0, -0.5], lean: -0.15 * jolt }, jolt > 0.2 ? 'shock' : 'stare'); S.mug.visible = true;
    S.drops([PDESK[0] - 2.6, 6.2, PDESK[1] - 2.6], T, tS3 + 0.08, { cnt: 10, dur: 0.8, speed: 2, up: 6, g: 18, size: 1.0 });
    orbit(C, T, u, [PDESK[0] - 1.6, 5.4, PDESK[1] - 3.5], [0.14, 0.1], [11, 10.6], [1.2, 1.0], 44);
  }, { chip: 'ACHOO!' });
  // 27. "The lion cage at the zoo.": through the bars: POOF, Mia on the big rock; the lion, lying close by, lifts its head
  const tL = ls('l11') + 0.02;
  const LMX = ZOO[0] - 3, LMZ = ZOO[1] + 2, LX = ZOO[0] + 6, LZ = ZOO[1] + 4;      // Mia's rock; the lion's nap spot
  const LSX = LMX + 6.5, LSZ = LMZ - 1.4, NAPX = LMX + 2.6, NAPZ = LMZ - 5.4;     // where the lion sits (beside her rock), and naps (in front of it)
  const MIA_Z = N + 0.25;
  add(ls('l11') - 0.05, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(ZOO[0], ZOO[1], 0.6);
    S.put(S.mia, LMX, LMZ, MIA_Z, T < tL + 0.5 ? { armR: [-0.4, 0, 0.6], armL: [-0.4, 0, -0.6] } : WOW(), T < tL + 0.5 ? 'dizzy' : 'scared', ROCK_TOP + 0.1);
    scaleBy(S.mia, popK(T, tL)); S.miaPack.visible = true;
    teleFx(S, mid(S.mia), T, tL, 0.9);
    const lift = smooth(tL + 0.3, tL + 0.8, T);
    S.lion.root.visible = true; S.lion.at(LX, 0, LZ, W - 0.5).pose({ lie: true, head: [-0.3 * lift, -0.4 * lift, 0] }).setFace(lift > 0.5 ? 'side' : 'sleep');
    cam(C, T, u, [ZOO[0] + 1.5, 6.5, ZOO[1] - 22], [ZOO[0] + 1.2, 6.6, ZOO[1] - 18.5], [ZOO[0] + 0.8, 5.0, ZOO[1] + 2], null, 44, 0.015);
  }, { chip: 'ACHOO!', hud: pin('LION CAGE', tL) });
  // 28. "Nice... big... kitty.": the lion pads over and sits by her rock; Mia, frozen, holds out a shaky hand
  const lionCome = (S, T) => {
    const a = clamp((T - ls('mi2') + 0.1) / 1.1), lx = lerp(LX, LSX, ease(a)), lz = lerp(LZ, LSZ, ease(a));
    S.lion.root.visible = true;
    S.lion.at(lx, 0, lz, a < 1 ? face(LX, LZ, LSX, LSZ) : W + 0.15).pose(a < 1 ? { walk: T * 6, head: [-0.1, 0, 0] } : { sit: true, head: [-0.5, 0, 0.12 * Math.sin(T * 2)] }).setFace(a < 1 ? 'smug' : T > w('mi2', 2) - 0.05 ? 'lick' : 'side');
  };
  const miaFrozen = (S, T) => S.put(S.mia, LMX, LMZ, N - 0.55, { armR: [-1.45 + jit(T, 0.08), 0, 0.25], armL: [-0.3, 0, -0.3], lean: -0.12, head: [0.05, -0.35, 0], legL: [jit(T, 0.06), 0, 0] }, talk(T, 'mi2', 'nervousGrin', 'nervous'), ROCK_TOP + 0.1);
  add(ls('mi2') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(ZOO[0], ZOO[1], 0.5);
    miaFrozen(S, T); S.miaPack.visible = true;
    lionCome(S, T);
    orbit(C, T, u, [LMX + 0.6, 7.4, LMZ], [N - 0.32, N - 0.26], [10, 9], [0.6, 0.4], 42);
  }, { chip: 'NICE... BIG... KITTY.' });
  // her eye line: the lion, sitting right below her, licks its lips
  add(w('mi2', 2) - 0.2, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(ZOO[0], ZOO[1], 0.5);
    miaFrozen(S, T); S.miaPack.visible = true;
    lionCome(S, T);
    cam(C, T, u, [LMX - 0.4, 8.8, LMZ - 4.6], [LMX + 0.1, 8.4, LMZ - 4.2], [LSX - 1.4, 4.6, LSZ], null, 42, 0.01);
  }, { chip: 'NICE... BIG... KITTY.' });
  // 29. "Then she got hungry, and thought about ice cream.": the lion flops down for a nap by the rock; her tummy; a thought bubble: 🍦
  const tHun = w('l12', 3), tIce = w('l12', 7) - 0.05;
  const lionNap = (S, T, f = 'sleep', hd = 0.2) => { S.lion.root.visible = true; S.lion.at(NAPX, 0, NAPZ, W - 0.15).pose({ lie: true, head: [hd, 0.35, 0.25] }).setFace(f); };
  add(ls('l12') - 0.2, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(ZOO[0], ZOO[1], 0.5);
    S.put(S.mia, LMX, LMZ, MIA_Z, T < tHun ? { armR: [-0.3, 0, 0.3] } : { armR: [-0.7, 0, 0.9], armL: [-0.7, 0, -0.9], head: [T > tIce ? -0.35 : 0.15, 0, 0] }, T < tHun ? 'smile' : T < tIce ? 'worried' : 'starry', ROCK_TOP + 0.1);
    S.miaPack.visible = true;
    lionNap(S, T);
    orbit(C, T, u, [LMX + 0.4, 7.6, LMZ], [N + 0.2, N + 0.14], [12, 10.6], [0.8, 0.6], 44);
    const hp = S.headTop(S.mia, 1.0), bk = smooth(tIce - 0.1, tIce + 0.2, T);
    S.bub('ice', camSide(C, hp, -1.25, 1.7), 2.6 * (0.6 + 0.4 * bk), bk);
  }, { chip: 'SHE GOT HUNGRY...' });
  // 30. "ACHOO!": (the bubble pops; the lion wakes)
  const tS4 = choo('s4');
  add(ls('s4') - 0.12, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(ZOO[0], ZOO[1], 0.5);
    const s = snz(T, ls('s4') - 0.3, tS4, {});
    if (!sneezeOut(S, S.mia, T, tS4, { word: 1.0 })) { S.put(S.mia, LMX, LMZ, MIA_Z, s.pose, s.face ?? 'starry', ROCK_TOP + 0.1); S.miaPack.visible = true; }
    lionNap(S, T, T > tS4 + 0.1 ? 'shock' : 'sleep', T > tS4 + 0.1 ? -0.4 : 0.2);
    orbit(C, T, u, [LMX + 0.4, 7.6, LMZ], [N + 0.14, N + 0.1], [10.6, 10], [0.6, 0.5], 44);
    const hp = camSide(C, [LMX, ROCK_TOP + 4.3, LMZ], -1.25, 1.7);
    if (T < tS4) S.bub('ice', hp, 2.6, 1);
    S.puff(hp, T, tS4, { cnt: 7, dur: 0.4, size: 1.2, spread: 1.6, color: 0xffffff });
    teleFx(S, [LMX, ROCK_TOP + 2.2, LMZ], T, tS4, 0.9);
  }, { chip: 'ACHOO!' });
  // 31. "She landed in the ice cream truck.": at the serving window: POOF, Mia beside the ice cream man
  const tI = ls('l13') + 0.02;
  const IWX = ICE[0] - 2.5, IWZ = ICE[1] - 3.3;
  const iceStage = (S) => { S.iceLight.intensity = 15; };
  add(ls('l13') - 0.05, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(ICE[0], ICE[1], 0.6); iceStage(S);
    walkers(S, T, 10, walkFn(ICE[0], 50));
    S.put(S.iceman, ICE[0] - 0.6, ICE[1] + 0.2, N + 0.2, T < tI + 0.3 ? { armR: [-1.6, 0, 0.2] } : WOW(), T < tI + 0.3 ? 'happy' : 'shock', 2.4);
    S.put(S.mia, ICE[0] - 4.3, ICE[1] - 0.4, N - 0.2, T < tI + 0.5 ? { armR: [-0.4, 0, 0.6], armL: [-0.4, 0, -0.6] } : { armR: [-0.3, 0, 0.3] }, T < tI + 0.5 ? 'dizzy' : 'happy', 2.4);
    scaleBy(S.mia, popK(T, tI)); S.miaPack.visible = true;
    teleFx(S, mid(S.mia), T, tI, 0.85);
    cam(C, T, u, [IWX - 4, 7.0, IWZ - 13], [IWX - 2.5, 6.8, IWZ - 10.5], [IWX, 6.1, IWZ + 2], null, 44, 0.015);
  }, { chip: 'ACHOO!', hud: pin('ICE CREAM TRUCK', tI) });
  // 32. "Sprinkles?": he holds out a cone with sprinkles; her starry eyes
  add(ls('ic1') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(ICE[0], ICE[1], 0.5); iceStage(S);
    S.put(S.iceman, ICE[0] - 1.3, ICE[1] + 0.1, N - 0.75, { armR: [-1.05, 0, 0.1] }, talk(T, 'ic1', 'happy', 'smile'), 2.4); S.scoop.visible = true;
    S.put(S.mia, ICE[0] - 3.7, ICE[1] - 0.4, N + 0.55, { armR: [-0.3, 0, 0.3], armL: [-0.3, 0, -0.3] }, 'starry', 2.4); S.miaPack.visible = true;
    cam(C, T, u, [IWX - 0.2, 6.9, IWZ - 10], [IWX - 0.1, 6.8, IWZ - 9], [IWX, 6.2, IWZ + 2], null, 42, 0.012);
  }, { chip: 'SPRINKLES?' });
  // 33. "That's when Mia figured it out.": a lick of the cone; 💡
  const tBulb = w('l14', 3) + 0.05;
  add(ls('l14') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(ICE[0], ICE[1], 0.5); iceStage(S);
    S.put(S.iceman, ICE[0] - 0.6, ICE[1] + 0.3, N + 0.3, HIPS(), 'smile', 2.4);
    const lick = Math.max(0, Math.sin((T - ls('l14')) * 5)) * (T < tBulb ? 1 : 0);
    S.put(S.mia, ICE[0] - 3.8, ICE[1] - 0.6, N + 0.15, { armR: [-1.7 - 0.25 * lick, 0, 0.25], head: [T > tBulb ? -0.2 : 0.15, 0, 0] }, T < tBulb ? 'lick' : 'gasp', 2.4);
    S.miaCone.visible = true; S.miaPack.visible = true;
    cam(C, T, u, [IWX - 1.8, 6.8, IWZ - 7.5], [IWX - 1.6, 6.6, IWZ - 6.4], [IWX - 1.3, 6.4, IWZ + 2], null, 40, 0.012);
    const hp = S.headTop(S.mia, 1.6), bk = popK(T, tBulb);
    if (T > tBulb) S.bulb(camSide(C, hp, 0, 0.5), 1.8 * bk, 1);
  }, { chip: 'SHE FIGURED IT OUT' });
  // 34. "You land wherever you're thinking about.": the rule, with her: think 🍦, land 🍦
  add(w('l14', 6) - 0.12, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(ICE[0], ICE[1], 0.5); iceStage(S);
    S.put(S.iceman, ICE[0] - 0.6, ICE[1] + 0.3, N + 0.3, HIPS(), 'smile', 2.4);
    S.put(S.mia, ICE[0] - 3.8, ICE[1] - 0.6, N, { armR: [-1.7, 0, 0.25], armL: [-2.6, 0, -0.3] }, 'happy', 2.4);
    S.miaCone.visible = true; S.miaPack.visible = true;
    cam(C, T, u, [IWX - 1.2, 7.4, IWZ - 9.6], [IWX - 1.1, 7.3, IWZ - 8.8], [IWX - 1.6, 6.6, IWZ + 2], null, 42, 0.012);
    const hp = S.headTop(S.mia, 1.0), bk = smooth(w('l14', 8) - 0.2, w('l14', 8) + 0.2, T);
    S.bub('ice', camSide(C, hp, 1.2, 1.7), 2.4 * (0.6 + 0.4 * bk), bk);
  }, { chip: 'YOU LAND WHERE YOU THINK!' });

  // ===== THAT NIGHT =====
  const night = (S) => { S.setNight(1); S.bedLamp.intensity = 34; S.moon.intensity = 20; S.roomLamp.intensity = 0; };
  const inBed = (S, T, pose, f, sit = 0.9) => {
    S.put(S.mia, BX, BZ - 0.6, 0, { legL: [-Math.PI / 2, 0, 0], legR: [-Math.PI / 2, 0, 0], lean: -0.05, ...pose }, f, BED_TOP - 1.4 + 0.12);
  };
  const kitInArms = (S, face = 'happy', dy = 0) => {
    const hL = S.hand(S.mia, 'L', 1.9), hR = S.hand(S.mia, 'R', 1.9), ry = S.mia.root.rotation.y;
    S.kit.root.visible = true; S.kit.at((hL[0] + hR[0]) / 2 + Math.sin(ry) * 0.2, (hL[1] + hR[1]) / 2 - 0.5 + dy, (hL[2] + hR[2]) / 2 + Math.cos(ry) * 0.2, ry).pose({ sit: true }).setFace(face);
  };
  // 35. "That night, Mom found the kitten.": Mom lifts the blanket: a kitten
  const tFind = w('l15', 3);
  add(ls('l15') - 0.1, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); S.light(BEDR[0], BEDR[1]); night(S);
    inBed(S, T, { armR: [-0.4, 0, 0.3], armL: [-0.4, 0, -0.3] }, T < tFind + 0.2 ? 'nervous' : 'shock');
    const lift = smooth(tFind - 0.3, tFind + 0.1, T);
    S.blanket.position.y = BED_TOP + 0.1 + lift * 0.9; S.blanket.rotation.x = -lift * 0.5;
    S.kit.root.visible = true; S.kit.at(BX + 0.6, BED_TOP + 0.15, BZ + 2.6, 0.3).pose({ sit: true, head: [-0.2, 0, 0] }).setFace(T > tFind ? 'happy' : 'sleep');
    S.put(S.mom, BX + 4.4, BZ + 1.2, face(BX + 4.4, BZ + 1.2, BX + 0.6, BZ + 2.6), { armR: [-1.4 - lift * 0.6, 0, 0.3], armL: [-0.3, 0, -0.3], lean: 0.15 }, T < tFind + 0.1 ? 'neutral' : 'shock');
    cam(C, T, u, [BX + 3.4, 6.8, BZ + 12.5], [BX + 3.2, 6.4, BZ + 11.2], [BX + 2.6, 4.0, BZ - 0.5], null, 48, 0.012);
  }, { chip: 'THAT NIGHT...' });
  // 36. "It goes back tomorrow, sweetie.": Mom sits on the bed, gentle; Mia holds the kitten tight
  add(ls('mo2') - 0.12, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); S.light(BEDR[0], BEDR[1]); night(S);
    S.blanket.position.y = BED_TOP + 0.1; S.blanket.rotation.x = 0;
    inBed(S, T, HOLD({ head: [0.15, 0.2, 0] }), 'sob');
    kitInArms(S, 'sad');
    S.put(S.mom, BX + 2.6, BZ + 0.6, W + 0.95, SIT({ armR: [-0.9, 0, 0.2] }), talk(T, 'mo2', 'smile', 'worried'), BED_TOP - 1.36 * 0.98 - 0.1);
    cam(C, T, u, [BX + 2.0, 6.6, BZ + 10.6], [BX + 1.9, 6.3, BZ + 9.6], [BX + 1.2, 4.4, BZ - 1.4], null, 44, 0.012);
  }, { chip: 'IT GOES BACK TOMORROW' });
  // 37. "Mia cried. But not about the kitten.": alone, the lamp on; tears
  add(ls('l16') - 0.12, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); S.light(BEDR[0], BEDR[1]); night(S);
    inBed(S, T, HOLD({ head: [0.25, 0, Math.sin(T * 6) * 0.05], bob: Math.abs(Math.sin(T * 7)) * 0.05 }), T < w('l16', 2) ? 'cry' : 'sob');
    kitInArms(S, 'sad');
    cam(C, T, u, [BX + 6, 5.6, BZ + 9], [BX + 4.2, 5.0, BZ + 7], [BX, 3.4, BZ], null, 44, 0.012);
  }, { chip: 'NOT ABOUT THE KITTEN' });
  // 38. "I miss Daddy.": the photo on the nightstand: MY DAD ♥ (and his truck)
  add(ls('mi3') - 0.1, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); S.light(BEDR[0], BEDR[1]); night(S);
    inBed(S, T, HOLD({ head: [0.15, 0.6, 0] }), 'sob');
    kitInArms(S, 'sad');
    const ph = [BX + 3.9, 3.55, BEDR[1] - 11 + 1.6];
    cam(C, T, u, [ph[0] - 1.8, 4.6, ph[2] + 5.4], [ph[0] - 1.2, 4.3, ph[2] + 4.4], [ph[0] - 0.4, 3.6, ph[2]], null, 40, 0.01);
  }, { chip: 'I MISS DADDY' });
  // 39. "Dad drives a big truck.": a big rig on the highway at night, headlights on
  const tDrive = ls('l17');
  const rigX = (T) => -120 + 26 * (T - tDrive);
  add(ls('l17') - 0.12, 'road', ROAD, (T, t, u, S, C) => {
    S.reset(); const x = rigX(T); S.light(x, HWY_Z);
    S.rig.g.position.set(x, 0, HWY_Z - 4); S.rig.beam.intensity = 120; S.rig.dome.intensity = 3;
    for (const wl of S.rig.wheels) wl.rotation.z = -T * 12;
    S.put(S.dad, x + 3.6, HWY_Z - 4 - 1.9, E, SIT({ armR: [-1.3, 0, 0.1], armL: [-1.3, 0, -0.1] }), 'neutral', 6.0 - 1.36 * 1.04);
    cam(C, T, u, [x + 34, 5, HWY_Z + 16], [x + 26, 6, HWY_Z + 13], [x + 2, 6, HWY_Z - 4], null, 46, 0.02);
  }, { chip: 'DAD DRIVES A BIG TRUCK' });
  // 40. "He'd been gone for a whole month.": the calendar on her wall: thirty red Xs
  add(w('l17', 5) - 0.1, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); S.light(BEDR[0], BEDR[1]); night(S);
    inBed(S, T, HOLD(), 'sob'); kitInArms(S, 'sad');
    cam(C, T, u, [BEDR[0] + 6.5, 7.6, -1.6], [BEDR[0] + 8.4, 7.4, -2.4], [BEDR[0] + 13.7, 7.2, -3.0], null, 46, 0.01);
  }, { chip: 'A WHOLE MONTH' });
  // 41. "So she hugged the kitten, and thought about Dad.": eyes shut, cheek on the kitten; a thought bubble: Dad and his truck
  const tDadB = w('l18', 8) - 0.1;
  add(ls('l18') - 0.1, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); S.light(BEDR[0], BEDR[1]); night(S);
    inBed(S, T, HOLD({ head: [0.3, 0, 0.15] }), T < w('l18', 2) ? 'sob' : 'sweet');
    kitInArms(S, 'love', 0.15);
    orbit(C, T, u, [BX + 0.8, 4.6, BZ], [0.4, 0.3], [9.4, 8.0], [1.0, 0.8], 44);
    const hp = S.headTop(S.mia, 1.0), bk = smooth(tDadB - 0.15, tDadB + 0.25, T);
    S.bub('dad', camSide(C, hp, 1.35, 1.5), 2.6 * (0.6 + 0.4 * bk), bk);
  }, { chip: 'SHE THOUGHT ABOUT DAD' });
  // 42. "Really, really hard.": squeezing her eyes shut; the bubble grows and wobbles; the room glows
  add(w('l18', 9) - 0.12, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); S.light(BEDR[0], BEDR[1]); night(S);
    const k = smooth(w('l18', 9), le('l18'), T);
    inBed(S, T, HOLD({ head: [0.3 + jit(T, 0.03 * k), 0, 0.15], tilt: jit(T, 0.03 * k) }), 'determined');
    kitInArms(S, 'love', 0.15);
    orbit(C, T, u, [BX + 0.6, 5.0, BZ], [0.3, 0.25], [8.4, 6.6], [0.8, 0.6], 44);
    const hp = S.headTop(S.mia, 1.0);
    S.bub('dad', camSide(C, hp, 1.2 + jit(T, 0.05 * k), 1.4), 2.4 * (1 + 0.25 * k), 1);
    S.burst2([hp[0], hp[1] - 0.8, hp[2] + 0.4], 5 + 3 * k, 0.1 + 0.2 * k, T * 2);
    S.bedLamp.intensity = 34 + 14 * k * (0.7 + 0.3 * Math.sin(T * 30));
  }, { chip: 'REALLY, REALLY HARD' });
  // 43. "ACHOO!": the biggest poof yet; the blanket flops flat
  const tS5 = choo('s5');
  add(ls('s5') - 0.1, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); S.light(BEDR[0], BEDR[1]); night(S);
    const s = snz(T, ls('s5') - 0.3, tS5, HOLD({ head: [0.3, 0, 0.15] }));
    if (!sneezeOut(S, S.mia, T, tS5, { word: 1.5 })) { inBed(S, T, s.pose, s.face ?? 'determined'); kitInArms(S, 'shock', 0.15); }
    teleFx(S, [BX, BED_TOP + 2.4, BZ - 0.6], T, tS5, 1.1, 1, 0.45);
    orbit(C, T, u, [BX + 0.6, 4.2, BZ], [0.45, 0.5], [10, 11], [1.4, 1.6], 46);
  }, { chip: 'ACHOO!' });

  // ===== A THOUSAND MILES AWAY =====
  const RGX = RIG[0], RGZ = RIG[1];
  const DADP = [RGX + 3.6, RGZ - 1.9], MIAP = [RGX + 3.6, RGZ + 1.9];
  const cabDad = (S, T, pose, f) => S.put(S.dad, DADP[0], DADP[1], E, SIT(pose), f, 6.0 - 1.36 * 1.04);
  const cabMia = (S, T, pose, f, k = 1) => { S.put(S.mia, MIAP[0], MIAP[1], E, SIT(pose), f, 6.0 - 1.36 * 0.7); scaleBy(S.mia, k); };
  const tTruck = ls('l19') + 0.02;
  // 44. "She landed in Dad's truck.": through the windshield: Dad with his sandwich; POOF, Mia in the passenger seat
  add(ls('l19') - 0.06, 'road', ROAD, (T, t, u, S, C) => {
    S.reset(); S.light(RGX, RGZ);
    cabDad(S, T, { armR: [-1.6 + Math.sin(T * 3) * 0.1, 0, 0.3], armL: [-1.2, 0, -0.1], head: [0, T > tTruck + 0.3 ? -0.6 : 0, 0] }, T < tTruck + 0.3 ? 'chew' : 'stare'); S.sandwich.visible = true;
    cabMia(S, T, { armR: [-0.8, 0, 0.4], armL: [-0.8, 0, -0.4] }, T < tTruck + 0.5 ? 'dizzy' : 'nervousGrin', popK(T, tTruck));
    if (T > tTruck) kitInArms(S, 'happy');
    teleFx(S, [MIAP[0], 8.4, MIAP[1]], T, tTruck, 0.8);
    cam(C, T, u, [RGX + 17, 10.4, RGZ + 0.4], [RGX + 15, 10.2, RGZ + 0.2], [RGX + 3.6, 9.2, RGZ], null, 40, 0.012);
  }, { chip: "DAD'S TRUCK", hud: pin("DAD'S TRUCK", tTruck) });
  // 45. "A thousand miles away.": the truck stop, the neon, the sign: HOME 1,000 MI
  add(w('l19', 5) - 0.08, 'road', ROAD, (T, t, u, S, C) => {
    S.reset(); S.light(RGX, RGZ);
    cabDad(S, T, { armR: [-1.6, 0, 0.3] }, 'stare'); cabMia(S, T, { armR: [-0.8, 0, 0.4], armL: [-0.8, 0, -0.4] }, 'nervousGrin');
    cam(C, T, u, [MILE[0] + 26, 6.5, MILE[1] + 16], [MILE[0] + 20, 7.5, MILE[1] + 12], [MILE[0] - 16, 7.5, RGZ - 2], [MILE[0] - 18, 8, RGZ - 2], 54, 0.015);
  }, { chip: 'A THOUSAND MILES AWAY', hud: pin('1,000 MILES FROM HOME') });
  // 46. "Mia?!": inside the cab: Dad drops his sandwich
  add(ls('da1') - 0.1, 'road', ROAD, (T, t, u, S, C) => {
    S.reset(); S.light(RGX, RGZ); S.rig.door.visible = false;
    const k = smooth(ls('da1'), ls('da1') + 0.2, T);
    cabDad(S, T, k > 0.5 ? { armR: [-1.9, 0, 0.6], armL: [-1.9, 0, -0.6], head: [-0.1, -0.55, 0] } : { armR: [-1.6, 0, 0.3], head: [0, -0.4, 0] }, k > 0.5 ? 'gasp' : 'stare');
    S.sandwich.visible = k < 0.5;
    cabMia(S, T, HOLD({ head: [0, 0.35, 0] }), 'nervousGrin'); kitInArms(S, 'happy');
    cam(C, T, u, [RGX + 13, 10.4, RGZ - 0.2], [RGX + 12.2, 10.2, RGZ - 0.1], [RGX + 3.6, 8.8, RGZ], null, 44, 0.012);
  }, { chip: 'MIA?!' });
  // 47. "Dad hugged her so tight.": a big hug; hearts
  add(ls('l20') - 0.1, 'road', ROAD, (T, t, u, S, C) => {
    S.reset(); S.light(RGX, RGZ); S.rig.door.visible = false;
    S.put(S.dad, DADP[0], DADP[1] + 1.2, E - 0.75, SIT(HUG({ lean: 0.2 })), 'sweet', 6.0 - 1.36 * 1.04);
    S.put(S.mia, MIAP[0], MIAP[1] - 0.5, E + 0.75, SIT(HUG()), 'sweet', 6.0 - 1.36 * 0.7);
    S.kit.root.visible = true; S.kit.at(MIAP[0] + 0.4, 6.0, MIAP[1] + 0.9, E).pose({ sit: true }).setFace('love');
    const hp = S.headTop(S.dad, 1.0), a = ((T * 0.9) % 1);
    S.heart([hp[0] + 0.6, hp[1] + 0.2 + a * 1.2, hp[2] + 1.0], 0.9, Math.sin(Math.PI * a));
    cam(C, T, u, [RGX + 12.6, 10.2, RGZ - 0.2], [RGX + 11.6, 10.0, RGZ - 0.1], [RGX + 3.6, 8.8, RGZ], null, 44, 0.01);
  }, { chip: 'A BIG HUG' });
  // 48. "Then... Dad sneezed.": the kitten right under his nose: ahh... ACHOO! (both of them gone)
  const tDS = le('l20') + 0.08, tDSa = w('l20', 5);
  add(w('l20', 5) - 0.1, 'road', ROAD, (T, t, u, S, C) => {
    S.reset(); S.light(RGX, RGZ); S.rig.door.visible = false;
    const s = snz(T, tDSa, tDS, SIT({ armR: [-1.2, 0, 0.6], armL: [-1.0, 0, -0.3] }));
    const gone = sneezeOut(S, S.dad, T, tDS, { word: 1.4 });
    if (!gone) {
      S.put(S.dad, DADP[0], DADP[1] + 0.8, E - 0.35, s.pose, s.face ?? 'sweet', 6.0 - 1.36 * 1.04);
      S.put(S.mia, MIAP[0], MIAP[1] - 0.3, E + 0.45, SIT(HOLD({ head: [0, 0.4, 0] })), T < tDSa + 0.4 ? 'sweet' : 'worried', 6.0 - 1.36 * 0.7);
      S.kit.root.visible = true; S.kit.at(MIAP[0] + 0.3, 6.5, MIAP[1] - 1.6, -1.3).pose({ sit: true, head: [0, 0.5, 0] }).setFace('happy');
    }
    teleFx(S, [RGX + 3.6, 8.6, RGZ], T, tDS, 0.65, 1, 0.3);
    cam(C, T, u, [RGX + 12.4, 10.2, RGZ - 0.2], [RGX + 11.4, 10.0, RGZ - 0.1], [RGX + 3.6, 8.8, RGZ], null, 44, 0.012);
  }, { chip: 'THEN... DAD SNEEZED' });

  // ===== HOME =====
  const [TX, TZ] = TABLE;
  const momSeat = [TX + 2.4, TZ - 3.8];
  const tLand = w('l21', 6) + 0.05;
  // 49. "He was thinking about home.": our kitchen, evening: Mom alone at the table, spaghetti for one, Dad's empty chair
  add(ls('l21') - 0.1, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); S.light(KIT[0], KIT[1]); S.setNight(1); S.kitLamp.intensity = 40;
    S.put(S.mom, momSeat[0], momSeat[1], 0, SIT({ armR: [-1.0, 0, 0.2], armL: [-1.1, 0, -0.1], head: [0.2, -0.5, 0] }), 'worried', seatY(2.475, 0.98));
    cam(C, T, u, [TX + 1.6, 9.8, TZ + 9.8], [TX + 1.7, 9.4, TZ + 8.8], [momSeat[0], 5.0, momSeat[1]], null, 44, 0.012);
  }, { chip: 'HE THOUGHT ABOUT HOME' });
  // 50. "They landed right in Mom's spaghetti.": POOF over the table; SPLAT: noodles everywhere
  add(w('l21', 5) - 0.06, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); S.light(KIT[0], KIT[1]); S.setNight(1); S.kitLamp.intensity = 40;
    const hit = T >= tLand + 0.1;
    S.spag.visible = !hit; S.splat.visible = hit;
    if (hit) S.put(S.mom, TX + 4.6, TZ - 3.4, face(TX + 4.6, TZ - 3.4, TX, TZ) + 0.3, WOW({ lean: -0.2 }), 'shock');
    else S.put(S.mom, momSeat[0], momSeat[1], 0, SIT({ armR: [-1.0, 0, 0.2], head: [0.2, -0.3, 0] }), 'worried', seatY(2.475, 0.98));
    if (T >= tLand) {
      const fall = clamp((T - tLand) / 0.1), y = lerp(TOP + 5, TOP - 0.95, fall * fall);
      S.put(S.dad, TX - 2.3, TZ - 0.4, E - 0.55, SIT({ armR: [-2.2, 0, 0.6], armL: [-0.7, 0, -0.5] }), hit ? (T > tLand + 0.8 ? 'happy' : 'dizzy') : 'shock', y);
      S.dadNoodles.visible = hit; S.dadSauce.visible = hit; scaleBy(S.dad, popK(T, tLand));
      S.put(S.mia, TX + 2.5, TZ + 0.3, W + 0.55, SIT(HOLD()), hit ? (T > tLand + 0.8 ? 'laugh' : 'dizzy') : 'shock', TOP - 1.36 * 0.7 + 0.1 + (1 - fall) * 5);
      S.miaSauce.visible = hit; scaleBy(S.mia, popK(T, tLand)); kitInArms(S, 'shock');
      teleFx(S, [TX, TOP + 5, TZ], T, tLand - 0.04, 1.2, 1, 0.55);
    }
    S.word('SPLAT!', [TX + 3.2, TOP + 7.6, TZ], T, tLand + 0.1, { size: 1.7, dur: 1.0 });
    S.noodles([TX, TOP + 0.8, TZ], T, tLand + 0.1, { cnt: 26, dur: 1.6, speed: 7, up: 9, g: 22, size: 1.2, floor: 0.1 });
    S.sauceBits([TX, TOP + 1.0, TZ], T, tLand + 0.1, { cnt: 12, dur: 1.0, speed: 6, up: 7, g: 22, size: 1.0, floor: 0.1 });
    cam(C, T, u, [TX + 1.2, 11.5, TZ + 13.6], [TX + 1.0, 10.6, TZ + 12.4], [TX + 0.4, 5.2, TZ - 0.6], null, 48, 0.015);
  }, { chip: "MOM'S SPAGHETTI", hud: pin('HOME!', tLand) });
  // 51. "Okay. The kitten can stay.": Mom, noodles in her hair too, looks at them... and smiles
  const tStay = w('mo3', 3) - 0.15;
  add(ls('mo3') - 0.12, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); S.light(KIT[0], KIT[1]); S.setNight(1); S.kitLamp.intensity = 40;
    S.spag.visible = false; S.splat.visible = true;
    const sm1 = T > w('mo3', 1) - 0.1;
    S.put(S.mom, TX + 4.6, TZ - 3.4, face(TX + 4.6, TZ - 3.4, TX, TZ) + 0.3, sm1 ? { armR: [-0.4, 0, 0.5], armL: [-0.4, 0, -0.5], head: [0.05, 0, 0.12] } : HIPS(), sm1 ? talk(T, 'mo3', 'happy', 'smile') : talk(T, 'mo3', 'smile', 'annoyed'));
    cam(C, T, u, [TX - 0.2, 7.6, TZ + 2.8], [TX + 0.2, 7.4, TZ + 2.2], [TX + 4.6, 5.4, TZ - 3.4], null, 40, 0.01);
  }, { chip: 'OKAY...', hud: pin('HOME!') });
  // "...stay.": YES! Mia throws her arms up; Dad laughs, noodles on his cap; the kitten licks the tablecloth
  const dadMiaTable = (S, T, yes) => {
    S.put(S.dad, TX - 2.3, TZ - 0.4, E - 0.55, SIT(yes ? { armR: [-0.4, 0, 0.5], armL: [-0.4, 0, -0.5], head: [-0.2, 0, 0] } : { armR: [-0.6, 0, 0.6], armL: [-0.6, 0, -0.6] }), yes ? 'laugh' : 'nervousGrin', TOP - 0.95); S.dadNoodles.visible = true; S.dadSauce.visible = true;
    S.put(S.mia, TX + 2.5, TZ + 0.3, W + 0.55, SIT(yes ? UPV() : HOLD()), yes ? 'starry' : 'shy', TOP - 1.36 * 0.7 + 0.1); S.miaSauce.visible = true;
  };
  add(tStay, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); S.light(KIT[0], KIT[1]); S.setNight(1); S.kitLamp.intensity = 40;
    S.spag.visible = false; S.splat.visible = true;
    const yes = T > w('mo3', 4) - 0.05;
    dadMiaTable(S, T, yes);
    S.kit.root.visible = true; S.kit.at(TX + 0.2, TOP + 0.05, TZ + 2.2, 0.15).pose({ sit: true, wag: T * 8, head: [0.3, 0, 0] }).setFace('lick');
    if (yes) S.stars([TX + 2.5, TOP + 4.6, TZ + 0.3], T, w('mo3', 4), { cnt: 10, spread: 2.6, size: 0.8, dur: 0.9 });
    cam(C, T, u, [TX + 0.4, 10.4, TZ + 12.6], [TX + 0.3, 9.8, TZ + 11.4], [TX + 0.2, 5.6, TZ - 0.2], null, 46, 0.012);
  }, { chip: 'THE KITTEN CAN STAY', hud: pin('HOME!') });

  // ===== NOW =====
  const tDin = w('l22', 1) + 0.1;
  const dinner = (S, T, dadIn = true, f = {}) => {
    S.spag.visible = true; S.plates.visible = true;
    S.put(S.mom, momSeat[0], momSeat[1], 0, SIT({ armR: [-1.0, 0, 0.2] }), f.mom ?? 'happy', seatY(2.475, 0.98));
    S.put(S.me, TX + 6.6, TZ, W, SIT({ armR: [-1.0, 0, 0.1] }), f.me ?? 'happy', seatY(2.475, 0.86));
    S.put(S.mia, TX - 6.6, TZ, E, SIT({ armR: [-1.0, 0, 0.1] }), f.mia ?? 'happy', seatY(2.475 + 0.6, 0.7));
    if (dadIn) S.put(S.dad, TX - 2.4, TZ - 3.8, 0, SIT(f.dadPose ?? { armR: [-1.0, 0, 0.3] }), f.dad ?? 'happy', seatY(2.475, 1.04));
  };
  // 52. "Now Dad comes home for dinner every night.": dinner time: POOF, there he is, right on time
  add(ls('l22') - 0.1, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); S.light(KIT[0], KIT[1]); S.setNight(1); S.kitLamp.intensity = 40;
    dinner(S, T, T >= tDin, { dadPose: { armR: [-2.6, 0, 0.5] } });
    if (T >= tDin) { scaleBy(S.dad, popK(T, tDin)); teleFx(S, mid(S.dad), T, tDin, 1.0); }
    S.kit.root.visible = true; S.kit.at(TX - 4.4, TOP + 0.05, TZ + 1.8, 1.2).pose({ sit: true, wag: T * 6 }).setFace('happy');
    cam(C, T, u, [TX + 3, 11.4, TZ + 12.6], [TX + 2.4, 10.6, TZ + 11.6], [TX, 4.4, TZ - 1.4], null, 48, 0.012);
  }, { chip: 'EVERY NIGHT, FOR DINNER' });
  // 53. "He keeps a cat hair in his wallet.": the wallet, open: Mia's photo and one orange hair in a little bag: EMERGENCY
  add(w('l22', 8) - 0.1, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); S.light(KIT[0], KIT[1]); S.setNight(1); S.kitLamp.intensity = 40;
    dinner(S, T, true, { dadPose: { armR: [-1.45, 0, 0.15], head: [0.35, 0, 0] }, dad: 'smile' });
    S.wallet.visible = true;
    S.dad.root.updateMatrixWorld(true);
    const wp = S.wallet.getWorldPosition(new THREE.Vector3());
    cam(C, T, u, [wp.x + 0.3, wp.y + 1.4, wp.z + 4.6], [wp.x + 0.2, wp.y + 1.1, wp.z + 3.8], [wp.x, wp.y, wp.z], null, 40, 0.008);
    S.wallet.lookAt(C.position.x, C.position.y - 0.4, C.position.z);
  }, { chip: 'A CAT HAIR IN HIS WALLET' });
  // 54. "Just in case.": he winks
  add(w('l22', 16) - 0.1, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); S.light(KIT[0], KIT[1]); S.setNight(1); S.kitLamp.intensity = 40;
    dinner(S, T, true, { dadPose: { armR: [-1.45, 0, 0.15] }, dad: T > w('l22', 17) ? 'wink' : 'smile' });
    S.wallet.visible = true;
    orbit(C, T, u, [TX - 2.4, 6.4, TZ - 3.6], [0.05, 0.12], [8.6, 7.6], [0.5, 0.4], 42);
  }, { chip: 'JUST IN CASE' });
  // 55. (the end) the kitten on the table sniffs the pepper... ACHOO! poof: it lands on Dad's cap; everybody laughs
  const tK = le('l22') + 0.75, tK2 = tK + 0.75;
  add(le('l22') + 0.12, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); S.light(KIT[0], KIT[1]); S.setNight(1); S.kitLamp.intensity = 40;
    const laugh = T > tK2 + 0.2;
    dinner(S, T, true, { dad: laugh ? 'laugh' : T > tK ? 'shock' : 'smile', mom: laugh ? 'laugh' : T > tK ? 'gasp' : 'smile', me: laugh ? 'laugh' : 'happy', mia: laugh ? 'laugh' : T > tK ? 'gasp' : 'happy',
      dadPose: laugh ? { armR: [-0.4, 0, 0.5], armL: [-0.4, 0, -0.5], head: [-0.25, 0, 0] } : { armR: [-1.0, 0, 0.3] } });
    if (T < tK) { S.kit.root.visible = true; const k = smooth(tK - 0.6, tK, T); S.kit.at(TX - 1.9, TOP + 0.05, TZ + 1.9, 0.5).pose({ sit: true, head: [-0.5 * k, 0, 0] }).setFace(k > 0.1 ? 'yawn' : 'happy'); }
    if (T >= tK2) {
      S.dad.root.updateMatrixWorld(true); const hp = S.headTop(S.dad, 1.9);
      S.kit.root.visible = true; S.kit.at(hp[0], hp[1] - 0.2, hp[2], 0.3).pose({ sit: true }).setFace(laugh ? 'happy' : 'shock');
      S.kit.root.scale.setScalar(S.kit.o.scale * popK(T, tK2));
      teleFx(S, [hp[0], hp[1] + 0.6, hp[2]], T, tK2, 0.6);
    }
    S.word('ACHOO!', [TX - 1.9, TOP + 2.2, TZ + 1.9], T, tK, { size: 0.8, dur: 0.7, rise: 0.3 });
    teleFx(S, [TX - 1.9, TOP + 0.6, TZ + 1.9], T, tK, 0.6, 7, 0.5);
    orbit(C, T, u, [TX - 1.2, 5.4, TZ - 0.8], [0.1, 0.16], [14, 13], [2.6, 2.2], 46);
  }, { chip: 'THE END' });

  return { shots };
}
