// Shot list for "In This Town - Ruby's Drawings" (Part 31). Bright Roblox style, cuts every 1–3 s, label chips and a
// location pin (📍) in the "EVERY X = Y" format. Everything you draw comes to life, until sunset. Tyler draws perfect;
// Ruby (six) draws a cat that's a circle with legs. Tyler's perfect T-rex eats the Art Fair; Ruby's terrible pink
// mommy T-rex, with arms way too long, hugs it still.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeTown, makeHome, OUR, WALKZ, WALKY, CANVAS, TS, MS, CANDY, CASTLE, MCAR, REXZ, RPAPER, LADDER, KIT, ATABLE, ATABLE_H, BED, BEDTOP } from './sets.js';

export const makers = { town: () => makeTown(), home: () => makeHome() };
export const captionStyle = { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.35,
  emoji: { draw: '🖍️', drew: '🖍️', drawings: '🖍️', drawing: '🖍️', life: '✨', sunset: '🌇', artist: '🎨', skateboard: '🛹', rockets: '🚀', losers: '😜',
    ruby: '👧', six: '6️⃣', cat: '🐱', circle: '⭕', rolls: '🌀', dog: '🐶', five: '🖐️', legs: '🦵', bird: '🐦', scribble: '〰️', laughs: '😂', me: '😬',
    fair: '🎡', masterpiece: '🖼️', trex: '🦖', giant: '🦖', roared: '🦖', stomped: '👣', cotton: '🍭', candy: '🍭', bouncy: '🏰', castle: '🏰', popped: '💥',
    "mayor's": '🎩', car: '🚗', cage: '🔒', bigger: '🔒', pencil: '✏️', crayon: '🖍️', mommy: '🦖', pink: '🩷', lumpy: '🥔', eye: '👁️', arms: '💪', long: '📏',
    hug: '🤗', stopped: '✋', mom: '❤️', genius: '🤯', paper: '📄', night: '🌙', noodle: '🍜', head: '🗿', crown: '👑', brother: '👑', terrible: '😅',
    forever: '❤️' } };
export const chipStyle = { y: 0.155 };
export const style = { roblox: true };

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s;
  const le = (id) => line(id).e;
  const w = (id, i) => line(id).words[i].s;
  const we = (id, i) => { const L = line(id); return L.words[i].e ?? (i + 1 < L.words.length ? L.words[i + 1].s : L.e); };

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
  const shake = (T, t0, amp, dur = 0.6) => { const a = T - t0; return a < 0 || a > dur ? 0 : amp * (1 - a / dur) ** 2; };
  const shots = [];
  const add = (start, set, fx, run, extra = {}) => shots.push({ start, set, fx, run, ...extra });
  const DAY = { exposure: 1.02, bloom: [0.35, 0.5, 0.86], vignette: 0.2, sat: 1.2 };
  const HOME = { exposure: 1.02, bloom: [0.4, 0.5, 0.84], vignette: 0.3, sat: 1.15 };
  const SUNSET = { exposure: 1.04, bloom: [0.5, 0.55, 0.8], vignette: 0.32, sat: 1.18 };
  const NIGHT = { exposure: 1.06, bloom: [0.55, 0.5, 0.78], vignette: 0.4, sat: 1.1 };

  // ---------- helpers ----------
  const E = Math.PI / 2, W = -Math.PI / 2, N = Math.PI;    // facing east (+x) / west (-x) / north (-z); 0 = south (+z)
  const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const walkP = (T, rate = 8, amp = 0.55, x = {}) => ({ walk: T * rate, walkAmp: amp, ...x });
  const SIT = (x = {}) => ({ sit: true, armL: [-0.55, 0, 0.12], armR: [-0.55, 0, -0.12], ...x });
  const seatY = (top, s) => top - 1.36 * s;
  const talk = (T, id, open = 'happy', closed = 'smile') => {
    const L = line(id); if (T < L.s || T > L.e) return closed;
    for (let i = 0; i < L.words.length; i++) { const s = L.words[i].s, e = we(id, i); if (T >= s && T < e) return (T - s) / Math.max(0.08, e - s) < 0.6 ? open : closed; }
    return closed;
  };
  const pin = (text, t0 = null) => (T) => ({ icon: '📍', text, pop: t0 != null && T >= t0 && T - t0 < 1 ? T - t0 : null });
  const tip = (c, fwd = 0, side = 0) => { c.root.rotation.order = 'YXZ'; c.root.rotation.x = fwd; c.root.rotation.z = side; };
  const DOWN = (x = {}) => ({ armR: [0.05, 0, -0.06], armL: [0.05, 0, 0.06], ...x });
  const BOTH = (k = 1, x = {}) => ({ armR: [-1.35 * k, 0, 0.25], armL: [-1.35 * k, 0, -0.25], ...x });
  const CHEER = (T, ph = 0, x = {}) => ({ armR: [-2.7 + Math.sin(T * 9 + ph) * 0.2, 0, -0.35], armL: [-2.7 + Math.sin(T * 9 + ph + 1) * 0.2, 0, 0.35], bob: Math.abs(Math.sin(T * 7 + ph)) * 0.3, ...x });
  const CLAP = (T, ph = 0, x = {}) => { const c = Math.abs(Math.sin(T * 9 + ph)); return { armR: [-1.4, 0, 0.1 + 0.45 * c], armL: [-1.4, 0, -0.1 - 0.45 * c], ...x }; };
  const RUNAWAY = (T, ph = 0, x = {}) => ({ ...walkP(T + ph, 14, 1.0), armR: [-2.9 + Math.sin(T * 14 + ph) * 0.3, 0, -0.4], armL: [-2.9 - Math.sin(T * 14 + ph) * 0.3, 0, 0.4], lean: 0.15, ...x });
  const POINT = (x = {}) => ({ armR: [-1.55, 0, 0.0], ...x });
  const HIPS = (x = {}) => ({ armR: [-0.35, 0, -0.75], armL: [-0.35, 0, 0.75], ...x });
  const SURF = (T, x = {}) => ({ armR: [-0.25, 0, -1.15 + 0.1 * Math.sin(T * 3)], armL: [-0.25, 0, 1.15 - 0.1 * Math.sin(T * 3)], legL: [0.12, 0, 0.1], legR: [-0.12, 0, -0.1], ...x });
  const rot = (ry, ox, oz) => [ox * Math.cos(ry) + oz * Math.sin(ry), -ox * Math.sin(ry) + oz * Math.cos(ry)];
  const at = (base, ry, ox, oz) => { const [a, b] = rot(ry, ox, oz); return [base[0] + a, base[1] + b]; };
  const head = (S, c, dy = 0) => { const h = S.headAt(c); return [h[0], h[1] + dy, h[2]]; };
  // a camera at distance d from point h, at angle a off the facing direction ry (0 = straight in front), dy above
  const orb = (h, ry, d, a = 0, dy = 0) => [h[0] + Math.sin(ry + a) * d, h[1] + dy, h[2] + Math.cos(ry + a) * d];

  // ---------- the T-rex ----------
  // where its mouth is (world), for a root at x on REXZ, with the body lean and head tilt
  const rexMouth = (x, y, lean = 0, tilt = 0) => {
    const hx = 3.6, hy = 12.7 - 6.6, mx = 9.0 - 3.6, my = 12.2 - 12.7;
    const c = Math.cos(lean), s = Math.sin(lean), c2 = Math.cos(lean + tilt), s2 = Math.sin(lean + tilt);
    const px = hx * c - hy * s + mx * c2 - my * s2, py = hx * s + hy * c + mx * s2 + my * c2;
    return [x + px * TS, y + (6.6 + py) * TS, REXZ];
  };
  const rexHead = (x, y, lean = 0, tilt = 0) => {
    const hx = 3.6, hy = 12.7 - 6.6, ex = 5.6 - 3.6, ey = 14.3 - 12.7;
    const c = Math.cos(lean), s = Math.sin(lean), c2 = Math.cos(lean + tilt), s2 = Math.sin(lean + tilt);
    return [x + (hx * c - hy * s + ex * c2 - ey * s2) * TS, y + (6.6 + hx * s + hy * c + ex * s2 + ey * c2) * TS, REXZ];
  };
  const rex = (S, T, x, opts = {}, y = 0) => { S.rexAt(x, y, REXZ); S.rex.pose(opts); };
  // a stomp: dust at the foot and a little shake
  const stomp = (S, T, t0, x) => S.puff([x, 0.6, REXZ + 1.2], T, t0, { cnt: 9, dur: 0.9, rise: 0.8, size: 2.6, spread: 3.4, color: 0xe6d8bc, op: 0.85, seed: Math.round(x * 3) });
  // the crowd at the fair: [char, x, z, ry, mood] -> poses; mood: 'look' (admiring), 'cheer', 'run' (away from x0), 'scared'
  const crowd = (S, T, list) => list.forEach(([c, x, z, ry, mood, ph = 0], k) => {
    if (mood === 'cheer') S.put(c, x, z, ry, CHEER(T, ph + k), k % 2 ? 'laugh' : 'hugeGrin');
    else if (mood === 'clap') S.put(c, x, z, ry, CLAP(T, ph + k), k % 2 ? 'happy' : 'starry');
    else if (mood === 'look') S.put(c, x, z, ry, DOWN({ head: [-0.3, 0, 0] }), k % 3 ? 'starry' : 'gasp');
    else if (mood === 'scared') S.put(c, x, z, ry, { armR: [-2.6, 0, -0.5], armL: [-2.6, 0, 0.5], bob: Math.abs(Math.sin(T * 12 + k)) * 0.2 }, k % 2 ? 'scream' : 'panic');
    else if (mood === 'gasp') S.put(c, x, z, ry, { armR: [-2.2, 0, 0.55], armL: [-2.2, 0, -0.55] }, k % 2 ? 'gasp' : 'shock');
    else if (mood === 'aww') S.put(c, x, z, ry, { armR: [-2.1, 0, 0.7], armL: [-2.1, 0, -0.7], head: [0, 0, 0.15 * Math.sin(T * 2 + k)] }, k % 2 ? 'gladCry' : 'sweet');
    else if (mood === 'laugh') S.put(c, x, z, ry, { armR: [-0.6, 0, 0.6], armL: [-0.6, 0, -0.6], lean: 0.25 + 0.08 * Math.sin(T * 14 + k), bob: Math.abs(Math.sin(T * 12 + k)) * 0.15 }, 'laugh');
    else if (mood === 'cringe') S.put(c, x, z, ry, { armR: [-1.6, 0, 0.9], armL: [-0.3, 0, 0.2] }, k % 2 ? 'nervousGrin' : 'nervous');
    else S.put(c, x, z, ry, DOWN(), 'smile');
  });
  // a crowd running away from the T-rex: they start at x,z and run off along (dx,dz)
  const flee = (S, T, t0, list) => list.forEach(([c, x, z, dx, dz, ph = 0], k) => {
    const a = Math.max(0, T - t0 - (k % 3) * 0.08), L = Math.hypot(dx, dz), v = 7.5;
    S.put(c, x + dx / L * v * a, z + dz / L * v * a, Math.atan2(dx, dz), RUNAWAY(T, ph + k * 0.7), k % 2 ? 'scream' : 'panic');
  });

  // ======================= THE RULE =======================
  // 1. "In this town, everything you draw comes to life.": a crayon butterfly on a sheet on the sidewalk... peels up and flies
  const tLife = w('l01', 6) - 0.05;
  const HB = [2, WALKZ - 0.4];
  add(0, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(HB[0], HB[1]); S.boilAll(T);
    S.hookSheet.visible = true; S.hookSheet.position.set(HB[0], WALKY + 0.03, HB[1]); S.hookSheet.rotation.set(-Math.PI / 2, 0, 0.12);
    S.crayon2.visible = true; S.crayon2.position.set(HB[0] + 2.4, WALKY + 0.17, HB[1] + 0.9); S.crayon2.rotation.set(Math.PI / 2, 0, 0.9);
    const b = S.bflies[0]; b.visible = true;
    const k = easeOut(smooth(tLife, tLife + 1.2, T)), ph = (T - tLife) * 15;
    b.position.set(HB[0] - 0.2 * k, WALKY + 0.06 + 2.6 * k, HB[1] + 1.2 * k + 0.3 * Math.sin(T * 3) * k);
    b.rotation.set(lerp(-Math.PI / 2, -0.35, k), 0, 0.12 * (1 - k) + 0.15 * Math.sin(T * 2.4) * k);
    b.scale.set(1.9 * (T > tLife ? 0.3 + 0.7 * Math.abs(Math.cos(ph)) : 1), 1.9, 1.9);
    // a kid's hand: the drawing kid, sitting by the sheet
    S.put(S.k3, HB[0] - 2.5, HB[1] - 0.3, E - 0.35, SIT({ armR: [-1.2 + (T < tLife ? 0.15 * Math.sin(T * 22) : -0.6 * k), 0, 0.1], armL: [-0.6, 0, -0.2] }), T > tLife ? 'starry' : 'determined', seatY(WALKY, 0.56));
    if (T > tLife) { S.stars([b.position.x, b.position.y, b.position.z], T, tLife, { cnt: 12, spread: 2.0, size: 0.5, dur: 0.9, seed: 3 }); S.burst([b.position.x, b.position.y, b.position.z], 3.6 * smooth(tLife, tLife + 0.15, T), 0.8 * (1 - smooth(tLife + 0.1, tLife + 0.6, T))); }
    const bp = [b.position.x, b.position.y, b.position.z];
    cam(C, T, u, [HB[0] + 1.2, WALKY + 4.6, HB[1] + 6.4], [HB[0] + 0.8, WALKY + 3.8, HB[1] + 8.2], [HB[0] - 0.7, WALKY + 0.9, HB[1]], [bp[0] - 0.4, bp[1] - 0.6, bp[2]], 46, 0.01, (x) => x < 0.5 ? 0 : ease((x - 0.5) * 2));
  }, { chip: 'EVERYTHING YOU DRAW = COMES TO LIFE 🖍️' });
  // 2. "...Until sunset.": the street full of drawings (butterflies, flowers, a kite)... the sky goes orange and POOF: paper
  const tSun = w('l01', 9) - 0.05, tPoof0 = w('l01', 10) + 0.45;
  add(w('l01', 7) - 0.1, 'town', DAY, (T, t, u, S, C, fx) => {
    S.reset();
    const sk = smooth(tSun, tPoof0 - 0.1, T); S.sunset(sk); fx.sat = lerp(1.2, 1.25, sk); S.light(4, -12);
    S.boilAll(T);
    const pf = T > tPoof0;
    S.bflies.forEach((b, k) => {
      if (k === 0 || pf) { b.visible = false; return; }
      b.visible = true; const ph = T * 13 + k * 1.7;
      b.position.set(-9 + k * 3.0 + 1.2 * Math.sin(T * 1.3 + k), 3.6 + (k % 3) * 1.5 + 0.6 * Math.sin(T * 2.1 + k * 2), -9.5 + (k % 2) * 3.2);
      b.rotation.set(-0.2, 0.3 * Math.sin(T + k), 0.15 * Math.sin(T * 2 + k)); b.scale.set(1.5 * (0.3 + 0.7 * Math.abs(Math.cos(ph))), 1.5, 1.5);
    });
    S.flowers.forEach((f, k) => { f.rotation.set(pf ? -Math.PI / 2 * smooth(tPoof0, tPoof0 + 0.4, T) : 0, 0, 0.08 * Math.sin(T * 2.4 + k)); if (pf && T - tPoof0 > 0.6) f.visible = false; });
    S.kite.visible = !pf; S.kite.position.set(10 + 0.8 * Math.sin(T * 1.6), 15 + 0.5 * Math.sin(T * 2.2), -16); S.kite.scale.setScalar(2.4); S.kite.rotation.set(0, 0, 0.15 * Math.sin(T * 1.6));
    S.put(S.k1, 8, WALKZ + 0.3, 0.35, { armR: [-2.4, 0, -0.2], armL: [-0.4, 0, 0.2] }, sk > 0.5 ? (pf ? 'shock' : 'worried') : 'laugh', WALKY);
    S.put(S.k2, -6, WALKZ - 1.0, face(-6, WALKZ - 1, -4, -12), { armR: [-2.6, 0, -0.3], armL: [-2.6, 0, 0.3], bob: Math.abs(Math.sin(T * 9)) * 0.3 }, pf ? 'gasp' : 'hugeGrin', WALKY);
    S.put(S.k0, -1.6, WALKZ + 0.6, 0.2, SIT({ armR: [-1.3, 0, 0.1] }), pf ? 'shock' : 'happy', seatY(WALKY, 0.62));
    if (pf) {
      for (let k = 1; k < 8; k++) S.puff([-9 + k * 3.0, 3.8 + (k % 3) * 1.5, -9.5 + (k % 2) * 3.2], T, tPoof0, { cnt: 4, dur: 0.6, size: 1.6, spread: 0.8, color: 0xffffff, seed: k });
      S.puff([10, 15, -16], T, tPoof0, { cnt: 6, dur: 0.6, size: 2.2, spread: 1.2, color: 0xffffff, seed: 21 });
      S.flutter([0, 6.5, -12.5], T, tPoof0, { cnt: 16, spread: 13, up: 4, fall: 2.6, size: 1.2, seed: 5 });
      S.word('POOF!', [2, 9, -10], T, tPoof0, { size: 1.0, dur: 0.8, rise: 0.4 });
    }
    cam(C, T, u, [4.0, 5.0, 12.5], [3.0, 5.6, 10.5], [2.0, 5.4, -11], [2.0, 6.0, -11], 50, 0.01);
  }, { chip: (T) => T < tSun ? 'EVERYTHING YOU DRAW = COMES TO LIFE 🖍️' : '...UNTIL SUNSET 🌇', hud: pin('MY STREET', 2.2) });

  // ======================= TYLER =======================
  // 3. "So Tyler, the best artist in my school,": Tyler with his sketchbook, the kids around him going wow
  const TY = [24, WALKZ + 0.2];
  add(ls('l02') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(TY[0], TY[1]); S.boilAll(T);
    S.put(S.tyler, TY[0], TY[1], 0.25, { armR: [-1.15 + 0.12 * Math.sin(T * 18), 0, 0.35], armL: [-1.25, 0, -0.1] }, T > w('l02', 3) ? 'smug' : 'determined', WALKY);
    S.pencilT.visible = true; S.sketch.visible = true;
    S.put(S.k1, TY[0] - 3.0, TY[1] + 1.6, face(TY[0] - 3, TY[1] + 1.6, TY[0], TY[1]), DOWN({ armR: [-2.1, 0, 0.5], armL: [-2.1, 0, -0.5] }), 'starry', WALKY);
    S.put(S.k4, TY[0] + 3.0, TY[1] + 1.4, face(TY[0] + 3, TY[1] + 1.4, TY[0], TY[1]), CLAP(T), 'starry', WALKY);
    const hd = head(S, S.tyler);
    if (T > w('l02', 3)) S.stars([hd[0] + 0.6, hd[1] + 0.6, hd[2] + 0.4], T, w('l02', 3), { cnt: 8, spread: 1.4, size: 0.4, dur: 0.7, seed: 6 });
    cam(C, T, u, orb(hd, 0.25, 11.0, 0.12, -1.2), orb(hd, 0.25, 9.8, 0.08, -1.3), [hd[0], hd[1] - 2.0, hd[2]], [hd[0], hd[1] - 1.9, hd[2]], 46, 0.01);
  }, { chip: 'TYLER = BEST ARTIST IN SCHOOL 🎨' });
  // 4. "...rides a skateboard with rockets on it.": the drawn rocket board, flames, ZOOM down the street
  const tIgn = w('l02', 12) - 0.1;
  const tyBoard = (T, t0, x0, v) => x0 + (T < t0 ? 0 : v * (T - t0) + 0.5 * 8 * (T - t0) ** 2);
  const ride = (S, T, x, z, ry = 0.22, faceN = 'smug', flame = 1) => {
    S.board.visible = true; S.board.position.set(x, 0.42, z); S.board.rotation.set(0, 0, 0.02 * Math.sin(T * 9));
    S.flame.visible = flame > 0.02; S.flame.scale.set(flame * (1 + 0.15 * Math.sin(T * 40)), flame * (0.85 + 0.3 * Math.abs(Math.sin(T * 31))), 1);
    S.put(S.tyler, x - 0.1, z, ry, SURF(T), faceN, 0.42 + 0.82 * 1.3);
  };
  add(w('l02', 8) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(40, 2); S.boilAll(T);
    const x = tyBoard(T, tIgn, 30, 6), fl = smooth(tIgn, tIgn + 0.2, T);
    ride(S, T, x, 2.5, 0.22, T > tIgn ? 'hugeGrin' : 'smug', fl);
    if (T > tIgn) { S.puff([x - 7.5, 0.9, 2.5], T, tIgn, { cnt: 8, dur: 0.9, rise: 0.4, size: 1.4, spread: 1.6, color: 0xdddddd, seed: 4 }); S.word('ZOOM!', [x - 4, 4.5, 3.5], T, tIgn + 0.2, { size: 1.0, dur: 0.9, rise: 0.4 }); }
    crowd(S, T, [[S.k0, 26, WALKZ + 0.4, 0.6, 'cheer'], [S.k2, 21.5, WALKZ + 0.8, 0.4, 'cheer'], [S.k5, 36, WALKZ + 0.6, -0.3, 'clap']]);
    for (const c of [S.k0, S.k2, S.k5]) c.root.position.y = WALKY;
    cam(C, T, u, [x - 3.0, 4.4, 19.5], [x + 0.5, 4.2, 18.0], [x - 1.6, 3.6, 2.5], [x - 0.4, 3.6, 2.5], 46, 0.012);
  }, { chip: 'HIS SKATEBOARD = ROCKETS 🚀🛹' });
  // 5. "Later, losers!": he zooms past me and Ruby on the sidewalk and throws it over his shoulder
  add(ls('t0') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(60, 0); S.boilAll(T);
    const x = 50 + 9.0 * (T - ls('t0'));
    ride(S, T, x, 3.0, 0.55, talk(T, 't0', 'yell', 'smug'), 1);
    S.put(S.me, 56, WALKZ + 0.4, face(56, WALKZ, x, 3), { armR: [-0.4, 0, -0.5], armL: [-1.9, 0, 0.6] }, T > ls('t0') + 0.4 ? 'annoyed' : 'shock', WALKY);
    S.put(S.ruby, 58.6, WALKZ + 0.6, face(58.6, WALKZ, x, 3), { armR: [-2.2, 0, 0.4], armL: [-2.2, 0, -0.4] }, 'shock', WALKY);
    S.puff([x - 7.5, 0.9, 3.0], T, ls('t0'), { cnt: 8, dur: 1.2, rise: 0.4, size: 1.6, spread: 2.0, color: 0xdddddd, seed: 8 });
    const hd = head(S, S.tyler);
    cam(C, T, u, [x + 3.0, 5.0, 14.5], [x + 4.0, 4.9, 14.0], [hd[0] - 0.2, hd[1] - 2.0, hd[2]], [hd[0], hd[1] - 2.0, hd[2]], 46, 0.014);
  }, { chip: 'LATER, LOSERS! 😜' });

  // ======================= RUBY =======================
  const RS = [ATABLE[0], ATABLE[1] - 3.2], RSY = seatY(1.15, 0.52);      // Ruby on her stool, facing the camera across her art table
  const CATW = [ATABLE[0] + 0.2, ATABLE[1] - 0.6];                         // the cat's sheet on the table (world x, z)
  const scribble = (T, k = 1) => ({ armR: [-1.15 + 0.16 * Math.sin(T * 26) * k, 0, 0.12 * Math.sin(T * 19) * k], armL: [-1.0, 0, -0.15], lean: 0.25 });
  // 6. "My little sister Ruby is six.": coloring as hard as she can, tongue out
  add(ls('l03') - 0.25, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(KIT[0], KIT[1]); S.boilAll(T);
    S.put(S.ruby, RS[0], RS[1], 0, SIT(scribble(T)), T < w('l03', 5) ? 'lick' : 'proud', RSY);
    S.crayonR.visible = true;
    S.catP.reveal(clamp(0.35 + 0.65 * (T - ls('l03')) / 1.3));
    const hd = head(S, S.ruby);
    cam(C, T, u, orb(hd, 0, 9.4, -0.3, 1.4), orb(hd, 0, 8.4, -0.24, 1.2), [hd[0], hd[1] - 0.45, hd[2] + 1.6], [hd[0], hd[1] - 0.4, hd[2] + 1.4], 46, 0.008);
  }, { chip: 'MY LITTLE SISTER RUBY (6) 👧', hud: pin('OUR KITCHEN', ls('l03')) });
  // 7. "Her drawings look like...": she runs over to show me (the camera is me)
  const RV = [-4.0, 3.2];
  const holdSheet = (S, c, sheet, up = 0.55, s = 0.5) => {
    const hR = S.hand(c, 'R', 2.0), hL = S.hand(c, 'L', 2.0);
    sheet.visible = true; sheet.scale.setScalar(s);
    sheet.position.set((hR[0] + hL[0]) / 2 - 0.225 * s, (hR[1] + hL[1]) / 2 + up, (hR[2] + hL[2]) / 2 + 0.12); sheet.rotation.set(0, 0, 0.04 * Math.sin(3));
  };
  add(w('l03', 6) - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(KIT[0], KIT[1]); S.boilAll(T);
    S.put(S.ruby, RV[0], RV[1], 0, { armR: [-0.9, 0, 0.35], armL: [-0.9, 0, -0.35], bob: Math.abs(Math.sin(T * 8)) * 0.12 }, 'proud');
    holdSheet(S, S.ruby, S.catSheet, -0.55, 0.5); S.catSheet.rotation.x = -1.2;
    const hd = head(S, S.ruby);
    cam(C, T, u, orb(hd, 0, 7.6, 0.1, -0.5), orb(hd, 0, 6.8, 0.08, -0.55), [hd[0], hd[1] - 1.0, hd[2]], null, 46, 0.006);
  }, { chip: 'HER DRAWINGS LOOK LIKE... 🖍️' });
  // 8. "...this.": the drawing, right in my face. A circle. With legs.
  add(w('l03', 10) - 0.1, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(KIT[0], KIT[1]); S.boilAll(T);
    S.put(S.ruby, RV[0], RV[1], 0, { armR: [-1.55, 0, 0.42], armL: [-1.55, 0, -0.42] }, 'proud');
    holdSheet(S, S.ruby, S.catSheet, 0.75, 0.62);
    const sp = S.catSheet.position;
    if (T > w('l03', 10)) S.word('TA-DA!', [sp.x + 0.2, sp.y + 1.9, sp.z + 0.3], T, w('l03', 10), { size: 0.55, dur: 1.0, rise: 0.15 });
    cam(C, T, u, [sp.x + 0.15, sp.y + 0.1, sp.z + 4.2], [sp.x + 0.12, sp.y + 0.05, sp.z + 3.8], [sp.x + 0.12, sp.y + 0.2, sp.z], null, 46, 0.006);
  }, { chip: '...THIS. 🐱' });
  // 9. "Her cat is a circle with legs,": it peels up off the paper, stands up on the table, blinks at us
  const tCat = w('l04', 1) - 0.05;
  const catAt = (S, x, y, z, rz = 0, s = 0.62) => { S.catP.hinge.position.set(x - ATABLE[0], y - ATABLE_H, z - ATABLE[1]); S.catP.hinge.rotation.set(0, 0, 0); S.cat.rotation.z = rz; S.cat.scale.set(s, s, s); };
  add(ls('l04') - 0.12, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(KIT[0], KIT[1]); S.boilAll(T);
    const k = easeOut(smooth(tCat, tCat + 0.55, T)), hop = Math.abs(Math.sin(clamp((T - tCat - 0.6) / 0.35) * Math.PI)) * 0.4;
    S.catP.peel(k, 1.85 * 0.62 * k + hop);
    S.put(S.ruby, RS[0], RS[1], 0, SIT({ armR: [-1.6, 0, 0.3 + 0.3 * Math.abs(Math.sin(T * 9))], armL: [-1.6, 0, -0.3 - 0.3 * Math.abs(Math.sin(T * 9))] }), T > tCat + 0.3 ? 'hugeGrin' : 'happy', RSY);
    const cp = [CATW[0], ATABLE_H + 1.2, CATW[1]];
    if (T > tCat + 0.2) S.stars(cp, T, tCat + 0.2, { cnt: 10, spread: 1.4, size: 0.35, dur: 0.8, seed: 4 });
    cam(C, T, u, [cp[0] + 0.9, cp[1] + 1.5, cp[2] + 5.4], [cp[0] + 0.6, cp[1] + 1.1, cp[2] + 4.6], [cp[0] - 0.2, cp[1] - 0.1, cp[2] - 0.6], null, 46, 0.006);
  }, { chip: 'HER CAT = A CIRCLE WITH LEGS 🐱' });
  // 10. "...so it just rolls everywhere.": off the table, across the kitchen like a wheel, BOING off Dad's foot, and back
  const tRoll = w('l04', 7), tBonk = w('l04', 11) + 0.05;
  add(w('l04', 7) - 0.3, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(KIT[0], KIT[1]); S.boilAll(T);
    const R = 1.62 * 0.62, z = 1.0;
    let x, y;
    if (T < tRoll + 0.3) { const a = clamp((T - tRoll + 0.3) / 0.6); x = lerp(CATW[0], CATW[0] + 2.4, a); y = lerp(ATABLE_H + 1.15, R, a) + 1.6 * a * (1 - a) * 2; }
    else if (T < tBonk) { x = CATW[0] + 2.4 + 8.0 * (T - tRoll - 0.3); y = R; }
    else { x = CATW[0] + 2.4 + 8.0 * (tBonk - tRoll - 0.3) - 6.5 * (T - tBonk); y = R + 1.4 * Math.abs(Math.sin(clamp((T - tBonk) / 0.5) * Math.PI)); }
    const zz = T < tRoll + 0.3 ? lerp(CATW[1], z, clamp((T - tRoll + 0.3) / 0.6)) : z;
    catAt(S, x, y, zz, -(x - CATW[0]) / R);
    const xb = CATW[0] + 2.4 + 8.0 * (tBonk - tRoll - 0.3);
    S.put(S.dad, xb + 2.2, z - 0.4, W + 0.3, { armR: [-2.4 * smooth(tBonk, tBonk + 0.15, T), 0, -0.4], armL: [-1.8, 0, 0.4], legL: [-0.6 * Math.max(0, Math.sin(clamp((T - tBonk) / 0.5) * Math.PI)), 0, 0] }, T > tBonk ? 'shock' : 'smile');
    S.mug.visible = true;
    S.put(S.ruby, RS[0], RS[1], 0.4, SIT({ armR: [-2.4, 0, -0.3], armL: [-2.4, 0, 0.3] }), 'laugh', RSY);
    if (T > tBonk) S.word('BOING!', [xb + 0.4, 3.0, z + 0.6], T, tBonk, { size: 0.7, dur: 0.8, rise: 0.4 });
    const cx = clamp(x, -4, 4);
    cam(C, T, u, [cx + 0.8, 4.4, z + 12.4], [cx + 1.1, 4.2, z + 12.0], [cx + 0.6, 2.8, z - 0.5], null, 52, 0.012);
  }, { chip: 'IT JUST ROLLS EVERYWHERE 🌀' });
  // 11. "Her dog has five legs,": one, two, three, four... five?!
  const DG = [-1.5, 3.0];
  const dogAt = (S, T, x, z, s = 1.0, legs = null, rz = 0, y = 0) => {
    S.dog.visible = true; S.dog.position.set(x, y, z); S.dog.scale.setScalar(s); S.dog.rotation.set(0, 0, rz);
    S.dog.legs.forEach((l, k) => (l.rotation.z = legs ? legs[k] : 0.06 * Math.sin(T * 3 + k)));
  };
  add(ls('l05') - 0.12, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(KIT[0], KIT[1]); S.boilAll(T);
    dogAt(S, T, DG[0], DG[1], 1.0);
    S.dog.body.position.y = 0.05 * Math.abs(Math.sin(T * 6));
    S.put(S.ruby, DG[0] + 4.6, DG[1] - 0.6, W + 0.5, { armR: [-1.4, 0, -0.2] }, 'proud');
    const hips = [-1.4, -0.75, -0.1, 0.55, 1.15];
    hips.forEach((hx, k) => { const t0 = w('l05', 3) + k * 0.13; if (T > t0) S.word(k < 4 ? String(k + 1) : '5?!', [DG[0] + hx, k < 4 ? 0.55 : 0.75, DG[1] + 0.9], T, t0, { size: k < 4 ? 0.42 : 0.55, dur: 1.4, rise: 0.25 }); });
    cam(C, T, u, [DG[0] + 1.4, 2.8, DG[1] + 12.5], [DG[0] + 1.2, 2.6, DG[1] + 11.6], [DG[0] + 1.2, 1.8, DG[1]], null, 46, 0.006);
  }, { chip: 'HER DOG = FIVE LEGS 🐶' });
  // 12. "...and it can never decide which one to use.": every leg goes its own way; it tips over on its nose
  const tFall = w('l05', 11) - 0.05;
  add(w('l05', 5) - 0.12, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(KIT[0], KIT[1]); S.boilAll(T);
    const fall = easeIn(smooth(tFall, tFall + 0.3, T));
    const legs = [0, 1, 2, 3, 4].map((k) => 0.75 * Math.sin(T * (7 + k * 2.3) + k * 1.9) * (Math.sin(T * 3.1 + k) > -0.2 ? 1 : 0.2) + fall * 0.5 * Math.sin(T * 16 + k));
    const x = DG[0] + 0.35 * Math.sin(T * 2.2);
    dogAt(S, T, x, DG[1], 1.0, legs, -0.55 * fall + 0.12 * Math.sin(T * 9) * (1 - fall), 0.4 * fall);
    S.put(S.ruby, DG[0] + 4.6, DG[1] - 0.6, W + 0.5, { armR: [-1.9, 0, 0.6], armL: [-1.9, 0, -0.6] }, T > tFall ? 'nervousGrin' : 'nervous');
    if (T > tFall + 0.3) S.word('BONK!', [x + 2.2, 1.6, DG[1] + 0.8], T, tFall + 0.3, { size: 0.6, dur: 0.8, rise: 0.3 });
    cam(C, T, u, [DG[0] + 1.6, 2.6, DG[1] + 11.0], [DG[0] + 1.4, 2.4, DG[1] + 10.0], [DG[0] + 1.2, 1.6, DG[1]], null, 46, 0.008);
  }, { chip: 'WHICH LEG?! 🦵🦵🦵🦵🦵' });
  // 13. "And her bird is just a scribble.": it buzzes round and round Dad's head
  const DD = [7.5, -8.6];
  add(ls('l06') - 0.2, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(KIT[0], KIT[1]); S.boilAll(T);
    S.put(S.dad, DD[0], DD[1], 0.3, { armR: [-2.3 + 0.6 * Math.sin(T * 11), 0, -0.4 + 0.3 * Math.sin(T * 7)], armL: [-1.7, 0, 0.3], head: [0, 0.3 * Math.sin(T * 7), 0] }, T > w('l06', 2) ? 'annoyed' : 'shock');
    S.mug.visible = true;
    const hd = head(S, S.dad), a = T * 7.5;
    S.bird.visible = true; S.bird.scale.set(0.95 * (Math.cos(a) > 0 ? -1 : 1), 0.95, 0.95);
    S.bird.position.set(hd[0] + 1.9 * Math.sin(a), hd[1] + 0.9 + 0.6 * Math.sin(a * 1.7), hd[2] + 1.4 * Math.cos(a));
    S.bird.rotation.set(0, 0, 0.3 * Math.sin(a * 2));
    for (let k = 0; k < 3; k++) { const t0 = ls('l06') + k * 0.6; if (T > t0) S.word('BZZZ!', [hd[0] + (k - 1) * 1.6, hd[1] + 2.4, hd[2] + 0.8], T, t0, { size: 0.5, dur: 0.6, rise: 0.3 }); }
    cam(C, T, u, orb(hd, 0.3, 12.5, 0.12, -1.0), orb(hd, 0.3, 11.2, 0.1, -1.0), [hd[0], hd[1] - 0.6, hd[2]], null, 46, 0.012);
  }, { chip: 'HER BIRD = A SCRIBBLE 〰️' });
  // 14. "It's a bird!": Ruby, hands on hips, very offended. The bird lands on her head.
  add(ls('ru1') - 0.15, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(KIT[0], KIT[1]); S.boilAll(T);
    S.put(S.ruby, 1.0, 1.5, -0.15, HIPS({ lean: -0.05 + 0.08 * (talk(T, 'ru1', 1, 0)), bob: 0.08 * Math.abs(Math.sin(T * 6)) }), talk(T, 'ru1', 'yell', 'annoyed'));
    const hd = head(S, S.ruby), land = smooth(ls('ru1') + 0.15, ls('ru1') + 0.6, T);
    S.bird.visible = true; S.bird.scale.setScalar(0.62);
    S.bird.position.set(lerp(hd[0] + 3, hd[0] + 0.05, land), lerp(hd[1] + 2.5, hd[1] + 1.45, land) + 0.08 * Math.sin(T * 9), lerp(hd[2] + 1, hd[2] + 0.05, land));
    cam(C, T, u, orb(hd, -0.15, 7.4, 0.12, -0.4), orb(hd, -0.15, 6.6, 0.1, -0.35), [hd[0], hd[1] - 0.2, hd[2]], null, 46, 0.006);
  }, { chip: "IT'S A BIRD! 😤" });
  // 15. "Everybody laughs at Ruby's drawings.": the sidewalk; she walks her dog and her cat; the kids point and laugh
  const LX = 44;
  add(ls('l07') - 0.15, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(LX, -8); S.boilAll(T);
    const a = T - ls('l07') + 0.15, rx = LX - 1.5 + 1.1 * a;
    S.put(S.ruby, rx, WALKZ + 0.6, E - 0.5, walkP(T, 7, 0.45, { armR: [-1.2, 0, 0.1] }), a > 0.7 ? 'teary' : 'worried', WALKY);
    S.dogT.visible = true; S.dogT.position.set(rx + 2.4, WALKY, WALKZ + 1.0); S.dogT.scale.setScalar(0.78); S.dogT.rotation.set(0, 0, 0.12 * Math.sin(T * 6));
    S.dogT.legs.forEach((l, k) => (l.rotation.z = 0.7 * Math.sin(T * (7 + k * 2.3) + k)));
    const cx = rx + 4.6 + 0.6 * a, R = 1.62 * 0.5;
    S.catT.visible = true; S.catT.position.set(cx, WALKY + R + 0.4 * Math.abs(Math.sin(T * 5)), WALKZ + 1.6); S.catT.scale.setScalar(0.5); S.catT.rotation.set(0, 0, -cx / R);
    crowd(S, T, [[S.k0, LX + 5, WALKZ - 3.2, face(LX + 5, WALKZ - 3.2, rx, WALKZ), 'laugh'], [S.k2, LX + 8.2, WALKZ - 1.6, face(LX + 8.2, WALKZ - 1.6, rx, WALKZ), 'laugh'],
      [S.k4, LX - 5, WALKZ - 3.0, face(LX - 5, WALKZ - 3, rx, WALKZ), 'laugh'], [S.k5, LX + 1.5, WALKZ - 3.6, 0.2, 'laugh']]);
    for (const c of [S.k0, S.k2]) c.pose({ ...POINT(), lean: 0.2 + 0.08 * Math.sin(T * 14) });
    S.k2.root.position.y = WALKY;
    for (let k = 0; k < 4; k++) S.emo('😂', [LX - 4 + k * 4.2, 5.2, WALKZ - 2.4], T, ls('l07') + k * 0.32, { size: 0.9, rise: 1.6, seed: k });
    cam(C, T, u, [LX + 1.5, 4.6, 6.2], [LX + 2.5, 4.4, 5.4], [LX + 1.0, 2.4, WALKZ - 1.0], [LX + 2.0, 2.4, WALKZ - 1.0], 46, 0.01);
  }, { chip: 'EVERYBODY LAUGHS AT RUBY 😂', hud: pin('MY STREET', ls('l07')) });
  // 16. "Even me.": I laugh the loudest... then she looks at me.
  const tLook = w('l08', 1) + 0.15;
  add(ls('l08') - 0.12, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(LX + 4, -8); S.boilAll(T);
    const MX = [LX + 5.0, WALKZ - 0.2], RX = [LX + 2.2, WALKZ + 1.0];
    const stop = smooth(tLook + 0.35, tLook + 0.6, T);
    S.put(S.me, MX[0], MX[1], -0.35, { armR: [-0.6 - 0.8 * stop, 0, 0.6 - 0.2 * stop], armL: [-0.6, 0, -0.6], lean: (0.3 + 0.1 * Math.sin(T * 14)) * (1 - stop), head: [0.2 * (1 - stop), 0, 0] }, stop > 0.5 ? 'nervous' : 'laugh', WALKY);
    S.put(S.ruby, RX[0], RX[1], lerp(0.3, face(RX[0], RX[1], MX[0], MX[1]), smooth(tLook - 0.1, tLook + 0.2, T)), DOWN({ armR: [-0.3, 0, 0.25], armL: [-0.3, 0, -0.25] }), 'teary', WALKY);
    const hm = head(S, S.me);
    cam(C, T, u, orb(hm, -0.35, 10.5, -0.35, -1.4), orb(hm, -0.35, 9.4, -0.32, -1.45), [hm[0] - 1.3, hm[1] - 1.8, hm[2]], null, 46, 0.008);
  }, { chip: 'EVEN ME 😬' });

  // ======================= THE ART FAIR =======================
  const TY_L = [LADDER[0], LADDER[1]], TY_LY = 9.18, TY_RY = face(LADDER[0], LADDER[1], 289, CANVAS[1]);
  // the crowd at the fair, admiring the canvas (keys into S, x, z, facing)
  const FAIRC = [['me', 286.5, 3.4, N + 0.15], ['ruby', 284.0, 4.0, N - 0.05], ['dad', 289.5, 8.2, N + 0.3], ['mom', 286.8, 8.8, N + 0.1], ['k0', 276, 2.5, N - 0.45],
    ['k1', 292.0, 5.6, N + 0.5], ['k2', 299, 2.2, N + 0.85], ['k3', 272.5, 6.5, N - 0.6], ['k4', 304.5, 6.0, N + 0.95], ['k5', 280.5, 9.4, N - 0.2],
    ['a0', 278.5, 7.2, N - 0.25], ['a1', 295.5, 9.6, N + 0.6], ['a2', 309, 3.0, N + 1.1], ['a3', 268.5, 3.6, N - 0.8]];
  const fairCrowd = (S, T, mood = 'look', skip = []) => crowd(S, T, FAIRC.filter(([k]) => !skip.includes(k)).map(([k, x, z, ry], i) => [S[k], x, z, ry, typeof mood === 'function' ? mood(k, i) : mood, i * 0.7]));
  const fairBits = (S, T) => { S.fw.userData.update(T); };
  // 17. "Then came the Town Art Fair,": the whole fair, from above; the banner, the ferris wheel; a blank canvas, Tyler on his ladder
  add(w('l09', 0) - 0.05, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(300, -10, 1.3); S.boilAll(T); fairBits(S, T);
    fairCrowd(S, T, (k, i) => (i % 3 === 0 ? 'clap' : 'look'));
    S.put(S.tyler, TY_L[0], TY_L[1], TY_RY, { armR: [-1.6 + 0.15 * Math.sin(T * 20), 0, 0.2] }, 'determined', TY_LY); S.pencilT.visible = true;
    S.put(S.vendor, CANDY[0] + 4.4, CANDY[1] + 3.2, -0.4, { armR: [-1.2, 0, 0.3] }, 'happy');
    S.put(S.mayor, MCAR[0] - 5.0, MCAR[1] + 6.0, N + 0.7, CLAP(T), 'happy');
    S.bflies.forEach((b, k) => { if (k > 5) return; b.visible = true; const ph = T * 12 + k * 1.7; b.position.set(286 + k * 6 + 2 * Math.sin(T * 1.2 + k), 14 + (k % 3) * 2.2 + Math.sin(T * 2 + k), -3 + (k % 2) * 6); b.rotation.set(-0.2, 0, 0.2 * Math.sin(T + k)); b.scale.set(1.8 * (0.3 + 0.7 * Math.abs(Math.cos(ph))), 1.8, 1.8); });
    cam(C, T, u, [302, 34, 66], [299, 19, 46], [300, 12, -24], [295, 10, -14], 50, 0.01);
  }, { chip: 'THE TOWN ART FAIR 🎨🎡', hud: pin('TOWN ART FAIR', w('l09', 3)) });
  // 18. "...and Tyler drew his masterpiece.": from the canvas: Tyler on the ladder, drawing like a machine
  add(w('l09', 6) - 0.12, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(295, -8); S.boilAll(T); fairBits(S, T);
    const sw = Math.sin(T * 17), sw2 = Math.sin(T * 23);
    S.put(S.tyler, TY_L[0], TY_L[1], TY_RY, { armR: [-1.75 + 0.35 * sw, 0, 0.25 + 0.3 * sw2], armL: [-0.6, 0, 0.4], lean: 0.12, head: [0.1 * sw2, 0.1 * sw, 0] }, 'determined', TY_LY);
    S.pencilT.visible = true;
    const p = S.hand(S.tyler, 'R', 3.4);
    S.stars(p, T, T - ((T * 3) % 1) / 3, { cnt: 5, spread: 1.0, size: 0.35, dur: 0.33, seed: Math.floor(T * 3) });
    for (const [k, x, z] of [['k1', 294.5, -4.5], ['k2', 297.5, -3.2], ['k4', 300.5, -4.2]]) S.put(S[k], x, z, face(x, z, TY_L[0], TY_L[1]), DOWN({ head: [-0.5, 0, 0] }), 'starry');
    const hd = head(S, S.tyler);
    cam(C, T, u, [286.5, hd[1] - 1.6, CANVAS[1] + 1.1], [287.5, hd[1] - 1.4, CANVAS[1] + 1.15], [hd[0], hd[1] - 2.0, hd[2]], null, 50, 0.012);
  }, { chip: "TYLER'S MASTERPIECE 🖼️" });
  // 19. "A T-rex.": the canvas. From its eye, all the way back.
  const inCanvas = (S) => S.rexAt(CANVAS[0], 1.0, CANVAS[1] + 0.28, { inCanvas: true });
  const EYE = [CANVAS[0] + 7.0, 1.0 + 17.9, CANVAS[1] + 0.3];
  add(ls('l10') - 0.08, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(281, -10, 1.3); S.boilAll(T); fairBits(S, T);
    inCanvas(S); S.rex.pose();
    S.put(S.tyler, TY_L[0], TY_L[1], 0.2, { armR: [-2.6, 0, -0.5], armL: [-0.4, 0, 0.6] }, 'proud', TY_LY);
    fairCrowd(S, T, 'look', ['dad', 'mom']);
    cam(C, T, u, [EYE[0] + 0.6, EYE[1] + 0.2, EYE[2] + 4.8], [281.5, 12.2, 34], EYE, [281, 11.2, CANVAS[1]], 46, 0.006, (x) => 1 - (1 - x) ** 3);
  }, { chip: 'A T-REX 🦖' });
  // 20. "A giant, perfect T-rex.": the crowd goes wild; Tyler takes a bow up on his ladder
  add(w('l10', 2) + 0.75, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(285, -6, 1.3); S.boilAll(T); fairBits(S, T);
    inCanvas(S); S.rex.pose();
    const bow = Math.max(0, Math.sin(clamp((T - w('l10', 4)) / 0.9) * Math.PI));
    S.put(S.tyler, TY_L[0], TY_L[1], 0.3, { armR: [-0.2 - 1.2 * bow, 0, 0.3], armL: [-2.8 * (1 - bow), 0, 0.5], lean: 0.7 * bow }, bow > 0.3 ? 'smug' : 'proud', TY_LY);
    S.pencilT.visible = true;
    fairCrowd(S, T, (k, i) => (k === 'ruby' ? 'clap' : i % 2 ? 'cheer' : 'clap'));
    cam(C, T, u, [301.5, 11.5, 4.5], [301.0, 11.7, 3.6], [295.2, 13.0, -10], [295.2, 13.2, -10], 52, 0.01);
  }, { chip: 'A GIANT, PERFECT T-REX 🦖' });

  // ======================= IT ROARED =======================
  const tRoar = w('l11', 2), tOut = tRoar + 0.05;
  const popOut = (S, T) => {
    const k = easeOut(smooth(tOut, tOut + 0.35, T));
    S.rexAt(CANVAS[0] + 0.0 * k, lerp(1.0, 0, k), lerp(CANVAS[1] + 0.28, REXZ, k));
    S.rex.scale.z = TS * lerp(0.03, 1, k); S.rex.parts.forEach((q) => (q.mesh.castShadow = k > 0.3));
    return k;
  };
  // 21. "Then it roared...": the eye on the canvas... moves. The head comes out of the paper: ROAR
  add(ls('l11') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(285, -10); S.boilAll(T); fairBits(S, T);
    const k = popOut(S, T);
    const op = smooth(tRoar - 0.05, tRoar + 0.15, T) * (1 - smooth(tRoar + 0.7, tRoar + 0.9, T) * 0.3);
    S.rex.pose({ open: op, tilt: 0.18 * op + 0.05 * Math.sin(T * 30) * op, lean: -0.04 * op });
    if (T > tRoar) { S.word('ROAR!', [EYE[0] + 0.8, EYE[1] + 1.4, -4.5], T, tRoar, { size: 1.3, dur: 0.75, rise: 0.3 }); S.bits([EYE[0], EYE[1] - 2, CANVAS[1] + 0.5], T, tOut, { cnt: 14, dur: 0.6, speed: 5, up: 3, g: 6, size: 1.2, seed: 2, spin: 8 }); }
    const sh = shake(T, tRoar, 0.35, 0.8);
    cam(C, T, u, [EYE[0] + 2.8, EYE[1] - 1.0, 4.5], [EYE[0] + 3.2, EYE[1] - 1.2, 6.0], [EYE[0] + 0.5, EYE[1] - 1.5, CANVAS[1]], null, 48, 0.01 + sh);
  }, { chip: 'THEN IT ROARED... 🦖' });
  // 22. "...and stomped right into the fair.": out of the canvas and into the crowd; everybody runs
  const tWalk = w('l11', 4) - 0.1, RATE = 5.2, SPD = 3.4;
  const rexWalkX = (T) => CANVAS[0] + Math.max(0, T - tWalk) * SPD;
  const stepT = (k) => tWalk + (Math.PI / 2 + k * Math.PI) / RATE;
  add(w('l11', 4) - 0.12, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(288, -8); S.boilAll(T); fairBits(S, T);
    const x = rexWalkX(T);
    rex(S, T, x, { walk: Math.max(0, T - tWalk) * RATE, amp: 0.42, open: 0.35 + 0.25 * Math.sin(T * 3), tilt: 0.1 });
    let sh = 0;
    for (let k = 0; k < 6; k++) { const ts = stepT(k); if (T > ts) { stomp(S, T, ts, x + (k % 2 ? -1 : 2)); sh += shake(T, ts, 0.25, 0.4); if (T - ts < 0.5) S.word('STOMP!', [x + 3, 2.5, REXZ + 2], T, ts, { size: 0.9, dur: 0.45, rise: 0.2 }); } }
    flee(S, T, tWalk, [[S.k1, 292, 5.6, 1, 0.4], [S.k2, 299, 2.2, 1, 0.8], [S.me, 286.5, 3.4, 0.3, 1], [S.ruby, 284, 4.0, -0.2, 1], [S.a1, 295.5, 9.6, 0.6, 1], [S.k4, 304.5, 6, 1, 0.3],
      [S.k0, 276, 2.5, -1, 0.7], [S.a0, 278.5, 7.2, -0.6, 1], [S.dad, 289.5, 8.2, 0.2, 1], [S.mom, 286.8, 8.8, -0.1, 1]]);
    S.put(S.tyler, TY_L[0], TY_L[1], W + 0.3, { armR: [-2.6, 0, 0.6], armL: [-2.6, 0, -0.6], bob: 0.1 * Math.abs(Math.sin(T * 14)) }, 'panic', TY_LY);
    cam(C, T, u, [303, 7.5, 31], [303.5, 7.3, 30], [290, 9.0, -6], [292, 9.0, -6], 54, 0.01 + sh);
  }, { chip: 'IT STOMPED INTO THE FAIR 👣' });

  // ======================= THE RAMPAGE =======================
  // 23. "It ate the cotton candy.": it leans down over the cart... CHOMP
  const tCC = w('l12', 3), RXC = 285.5;
  add(ls('l12') - 0.05, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(292, -8); S.boilAll(T); fairBits(S, T);
    const lean = -0.62 * easeOut(smooth(ls('l12') - 0.05, tCC - 0.15, T)), tilt = -0.25 * smooth(ls('l12'), tCC - 0.1, T);
    const op = T < tCC ? smooth(ls('l12') + 0.1, tCC - 0.1, T) : 0.25 * Math.abs(Math.sin((T - tCC) * 13));
    rex(S, T, RXC, { open: op, lean: lean + (T > tCC ? 0.05 * Math.sin((T - tCC) * 13) : 0), tilt });
    if (T > tCC) { S.cart.puffs.forEach((p) => (p.visible = false)); const m = rexMouth(RXC, 0, lean, tilt); S.candyBits([m[0], m[1], CANDY[1] + 0.3], T, tCC, { cnt: 18, dur: 0.9, speed: 4, up: 4, g: 12, size: 1.0, seed: 5 }); S.word('CHOMP!', [m[0] + 1.5, m[1] + 3.0, REXZ + 2], T, tCC, { size: 1.2, dur: 0.8, rise: 0.3 }); }
    S.put(S.vendor, CANDY[0] + 4.6, CANDY[1] + 4.2, -0.5, T > tCC ? { armR: [-2.7, 0, -0.5], armL: [-2.7, 0, 0.5] } : { armR: [-1.6, 0, 0.3], armL: [-1.6, 0, -0.3] }, T > tCC ? 'scream' : 'shock');
    flee(S, T, ls('l12') - 0.6, [[S.k1, 297, 6, 1, 0.4], [S.k2, 303, 4, 1, 0.6], [S.a1, 300, 9, 1, 0.3]]);
    cam(C, T, u, [296.5, 8.4, 14.5], [296.2, 8.0, 13.5], [295.5, 7.6, -8], null, 48, 0.012 + shake(T, tCC, 0.12, 0.4));
  }, { chip: 'IT ATE THE COTTON CANDY 🍭' });
  // 24. "It popped the bouncy castle.": a bite out of a tower: POP. The castle sighs flat; two kids fly off it.
  const tPop = w('l12', 6) + 0.02, RXB = 295.0;
  add(w('l12', 5) - 0.12, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(310, -10); S.boilAll(T); fairBits(S, T);
    S.cart.puffs.forEach((p) => (p.visible = false));
    const lean = -0.4 * smooth(w('l12', 5) - 0.12, tPop - 0.1, T), tilt = -0.15;
    const op = T < tPop ? smooth(w('l12', 5) - 0.1, tPop - 0.08, T) : 0.2 * Math.abs(Math.sin((T - tPop) * 12));
    rex(S, T, RXB, { open: op, lean, tilt, happy: T > tPop + 0.4 });
    const pk = easeOut(smooth(tPop, tPop + 0.5, T)); S.castle.pop(pk, T);
    if (T > tPop) {
      S.word('POP!', [CASTLE[0] - 4, 11, REXZ + 2.5], T, tPop, { size: 1.5, dur: 0.8, rise: 0.4 });
      for (let k = 0; k < 4; k++) S.puff([CASTLE[0] - 6 + k * 4, 3 + (k % 2) * 2, CASTLE[1] + 6], T, tPop + k * 0.08, { cnt: 5, dur: 0.9, rise: 2.5, size: 2.2, spread: 2.5, color: 0xffffff, op: 0.6, seed: k + 3 });
    }
    // two kids bouncing on it... and then flying off it
    [[S.k3, CASTLE[0] - 2.5, CASTLE[1] + 1.5, 0], [S.k0, CASTLE[0] + 2.5, CASTLE[1] + 2.5, 1.5]].forEach(([c, x, z, ph], k) => {
      const a = T - tPop - 0.05;
      if (a < 0) S.put(c, x, z, 0.3 - k * 0.6, CHEER(T, ph), 'laugh', 2.6 + 2.2 * Math.abs(Math.sin(T * 5 + ph)));
      else { S.put(c, x + (k ? 3 : -3) * a, z + 7 * a, 0.3, { armR: [-2.8, 0, -0.6], armL: [-2.8, 0, 0.6], legL: [0.6, 0, 0], legR: [-0.4, 0, 0] }, 'scream', Math.max(0, 2.6 + 11 * a - 12 * a * a)); tip(c, -a * 4, k ? 0.6 : -0.6); }
    });
    cam(C, T, u, [313, 9.5, 23], [312.5, 9.0, 21.5], [309.5, 6.8, -10], null, 50, 0.012 + shake(T, tPop, 0.2, 0.5));
  }, { chip: 'IT POPPED THE BOUNCY CASTLE 💥' });
  // 25. "It sat on the mayor's car.": plop. CRUNCH. The mayor holds on to his hat.
  const tSat = w('l12', 11), RXS = 329.5;
  add(w('l12', 10) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(330, -8); S.boilAll(T); fairBits(S, T); S.castle.pop(1, T); S.cart.puffs.forEach((p) => (p.visible = false));
    const sk = easeIn(smooth(tSat, tSat + 0.3, T)), crush = easeOut(smooth(tSat + 0.22, tSat + 0.42, T));
    rex(S, T, RXS - 2.0 * (1 - smooth(w('l12', 10) - 0.1, tSat, T)), { sit: sk, lean: 0.12 * sk, happy: T > tSat + 0.6, tilt: 0.12 * sk, open: T > tSat + 0.6 ? 0 : 0.2 }, -3.3 * sk + 0.25 * crush);
    S.mcar.scale.set(1 + 0.12 * crush, 1 - 0.62 * crush, 1 + 0.05 * crush);
    if (T > tSat + 0.22) { S.carBits([MCAR[0], 2.0, MCAR[1] + 1.5], T, tSat + 0.22, { cnt: 14, dur: 1.0, speed: 6, up: 6, g: 20, size: 1.2, seed: 7, floor: 0.1 }); S.word('CRUNCH!', [MCAR[0] + 3, 6.5, REXZ + 3], T, tSat + 0.22, { size: 1.3, dur: 0.9, rise: 0.4 }); S.puff([MCAR[0], 1, MCAR[1] + 2], T, tSat + 0.22, { cnt: 10, dur: 0.9, size: 2.4, spread: 4, color: 0xe6d8bc, seed: 6 }); }
    S.put(S.mayor, MCAR[0] + 8.5, MCAR[1] + 6.5, face(MCAR[0] + 8.5, MCAR[1] + 6.5, MCAR[0], MCAR[1]), T > tSat + 0.22 ? { armR: [-2.9, 0, -0.2], armL: [-2.9, 0, 0.2] } : { armR: [-1.2, 0, 0.3] }, T > tSat + 0.22 ? 'scream' : 'shock');
    cam(C, T, u, [334.5, 6.5, 17], [334.0, 6.2, 16.0], [330.5, 5.8, -8], null, 50, 0.01 + shake(T, tSat + 0.22, 0.3, 0.6));
  }, { chip: "IT SAT ON THE MAYOR'S CAR 🚗" });

  // ======================= THE CAGES =======================
  const RXG = 329.0, CP1 = [300, 24], CP2 = [300, 27];
  const rexIdle = (S, T, x, x2 = {}) => rex(S, T, x, { open: 0.2 + 0.2 * Math.sin(T * 2.6), tilt: 0.06 * Math.sin(T * 1.7), ...x2 });
  // the squashed car stays squashed
  const squashed = (S, T) => { S.mcar.scale.set(1.12, 0.38, 1.05); S.castle.pop(1, T); S.cart.puffs.forEach((p) => (p.visible = false)); };
  // a cage standing over the T-rex (dropped from the sky at t0)
  const cageOver = (S, P, T, t0, cx, s = 1) => {
    P.show(true); P.sheet.visible = false; P.cover.visible = false; P.peel(1);
    const a = T - t0, y = a < 0 ? 40 : Math.max(0, 40 - 0.5 * 90 * a * a);
    const b = a - Math.sqrt(80 / 90), bounce = b > 0 ? 0.6 * Math.abs(Math.sin(b * 9)) * Math.exp(-b * 5) : 0;
    P.hinge.position.set(cx, y + bounce, REXZ + 1.3); P.hinge.rotation.set(0, 0, 0); P.root.scale.setScalar(P.s * s);
    return { landed: b > 0, tLand: t0 + Math.sqrt(80 / 90) };
  };
  // 26. "The grown-ups drew a cage.": two grown-ups sitting on a giant sheet, drawing bars as fast as they can
  add(ls('l13') - 0.08, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(CP1[0], CP1[1] - 10); S.boilAll(T); fairBits(S, T); squashed(S, T);
    S.cageP1.place(CP1[0], CP1[1]); S.cageP1.show(true); S.cageP1.peel(0); S.cageP1.reveal(clamp(0.4 + 0.6 * (T - ls('l13') + 0.08) / 1.15));
    const AZ = CP1[1] - 22.8 * 0.78;
    S.put(S.a1, CP1[0] - 2.3, AZ, 0.3, SIT({ armR: [-1.0 + 0.3 * Math.sin(T * 24), 0, 0.2 * Math.sin(T * 17)], armL: [-0.9 + 0.3 * Math.sin(T * 22 + 1), 0, -0.2], lean: 0.5 }), 'determined', 0.15);
    S.put(S.a0, CP1[0] + 2.3, AZ + 0.5, -0.3, SIT({ armR: [-1.0 + 0.3 * Math.sin(T * 21 + 1), 0, 0.2 * Math.sin(T * 15)], armL: [-0.9 + 0.3 * Math.sin(T * 25), 0, -0.2], lean: 0.5 }), 'panic', 0.15);
    S.markerA.visible = true; S.markerB.visible = true;
    rexIdle(S, T, RXG);
    cam(C, T, u, [CP1[0] + 0.8, 8.4, AZ + 14.5], [CP1[0] + 0.6, 8.0, AZ + 13.4], [CP1[0], 2.0, AZ + 0.6], null, 52, 0.01);
  }, { chip: 'THE GROWN-UPS DREW A CAGE 🔒' });
  // 27. "It ate the cage.": CLANG, it lands round the T-rex. It looks at it. CHOMP. It eats it like a cracker.
  const tEat1 = w('l13', 6) + 0.02, tDrop1 = tEat1 - 0.3 - Math.sqrt(80 / 90);   // CLANG on "It", CHOMP on "ate"
  add(w('l13', 5) - 0.25, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(330, -8); S.boilAll(T); fairBits(S, T); squashed(S, T);
    const { tLand } = cageOver(S, S.cageP1, T, tDrop1, RXG - 0.6);
    const op = T < tEat1 - 0.15 ? 0.15 : T < tEat1 + 0.1 ? smooth(tEat1 - 0.15, tEat1, T) : 0.3 * Math.abs(Math.sin((T - tEat1) * 12));
    const lean = -0.18 * smooth(tEat1 - 0.3, tEat1, T);
    rex(S, T, RXG, { open: op, lean, tilt: -0.1 * smooth(tEat1 - 0.3, tEat1, T), happy: T > tEat1 + 0.7 });
    // eaten: the cage crumples into its mouth
    const ek = easeIn(smooth(tEat1 + 0.05, tEat1 + 0.45, T));
    if (ek > 0) { const m = rexMouth(RXG, 0, lean, -0.1); const P = S.cageP1; P.hinge.position.set(lerp(RXG - 0.6, m[0], ek), lerp(0, m[1] - 8 * (1 - ek), ek), REXZ + 1.3); P.root.scale.set(P.s * (1 - ek * 0.97), P.s * (1 - ek * 0.97), P.s); if (ek > 0.98) P.show(false); }
    if (T > tLand) { S.word('CLANG!', [RXG + 6, 4, REXZ + 3], T, tLand, { size: 1.0, dur: 0.6, rise: 0.3 }); S.puff([RXG, 0.6, REXZ + 2], T, tLand, { cnt: 10, dur: 0.8, size: 2.4, spread: 6, color: 0xe6d8bc, seed: 9 }); }
    if (T > tEat1 + 0.1) { const m = rexMouth(RXG, 0, lean, -0.1); S.bits(m, T, tEat1 + 0.1, { cnt: 16, dur: 0.9, speed: 4, up: 4, g: 10, size: 1.0, seed: 8 }); S.word('CHOMP!', [m[0] + 1, m[1] + 3, REXZ + 2], T, tEat1 + 0.1, { size: 1.2, dur: 0.7, rise: 0.3 }); }
    if (T > tEat1 + 0.75) S.word('GULP!', [RXG + 9, 16, REXZ + 2], T, tEat1 + 0.75, { size: 1.0, dur: 0.6, rise: 0.3 });
    crowd(S, T, [[S.a1, CP1[0] + 22, 9, face(CP1[0] + 22, 9, RXG, REXZ), 'gasp'], [S.a0, CP1[0] + 25, 11, face(CP1[0] + 25, 11, RXG, REXZ), 'gasp']]);
    cam(C, T, u, [333.5, 10.5, 36], [333.0, 10.8, 34.5], [329, 11, -8], null, 52, 0.01 + shake(T, tLand, 0.3, 0.5));
  }, { chip: 'IT ATE THE CAGE 😋' });
  // 28. "Tyler drew a bigger cage.": thick black bars, a padlock, his signature. Fast.
  add(ls('l14') - 0.08, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(CP2[0], CP2[1] - 10); S.boilAll(T); fairBits(S, T); squashed(S, T);
    S.cageP2.place(CP2[0], CP2[1]); S.cageP2.show(true); S.cageP2.peel(0); S.cageP2.reveal(clamp(0.35 + 0.65 * (T - ls('l14') + 0.08) / 1.25));
    const TZ = CP2[1] - 30.2 * 0.74;
    S.put(S.tyler, CP2[0] + 0.5, TZ, 0.1, SIT({ armR: [-1.0 + 0.4 * Math.sin(T * 28), 0, 0.3 * Math.sin(T * 19)], armL: [-0.5, 0, -0.3], lean: 0.55 }), 'determined', 0.12);
    S.pencilT.visible = true;
    const p = S.hand(S.tyler, 'R', 3.6); S.stars(p, T, T - ((T * 4) % 1) / 4, { cnt: 4, spread: 0.8, size: 0.3, dur: 0.25, seed: Math.floor(T * 4) });
    cam(C, T, u, [CP2[0] + 2.0, 5.6, TZ + 8.6], [CP2[0] + 1.6, 5.3, TZ + 7.8], [CP2[0] + 0.5, 1.8, TZ + 0.4], null, 50, 0.012);
  }, { chip: 'TYLER DREW A BIGGER CAGE 🔒🔒' });
  // 29. "It ate Tyler's pencil.": CLANG. Tyler turns his back on it to show off, pencil held high. Bad idea.
  const tDrop2 = w('l14', 5) - Math.sqrt(80 / 90), tPen = w('l14', 8) - 0.04, RXP = 333;   // CLANG on "It", the snatch on "pencil"
  const TYP = [344.2, -5.9];
  add(w('l14', 5) - 0.15, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(336, -8); S.boilAll(T); fairBits(S, T); squashed(S, T);
    const { tLand } = cageOver(S, S.cageP2, T, tDrop2, 330.5);
    const reach = easeOut(smooth(tPen - 0.4, tPen, T)) * (1 - smooth(tPen + 0.25, tPen + 0.7, T));
    const lean = -0.7 * reach, tilt = -0.3 * reach;
    rex(S, T, RXP - 3.0 * (1 - smooth(tDrop2 - 0.5, tDrop2, T)), { open: T < tPen ? 0.9 * smooth(tPen - 0.35, tPen - 0.1, T) : 0.25 * Math.abs(Math.sin((T - tPen) * 12)), lean, tilt });
    const got = T > tPen;
    S.put(S.tyler, TYP[0], TYP[1], 0.3, got ? { armR: [-2.7 + 0.6 * smooth(tPen + 0.1, tPen + 0.4, T), 0, -0.2], armL: [-0.4, 0, 0.3], head: [-0.4 * smooth(tPen + 0.1, tPen + 0.4, T), 0.4, 0] } : { armR: [-2.75, 0, -0.2], armL: [-0.35, 0, 0.7] }, got ? 'shock' : 'smug');
    S.pencilT.visible = !got;
    if (got) { const m = rexMouth(RXP, 0, -0.7, -0.3); S.bits([m[0], m[1], -5.6], T, tPen, { cnt: 10, dur: 0.6, speed: 3, up: 3, g: 10, size: 0.6, seed: 12 }); S.word('CHOMP!', [m[0] - 2.2, m[1] + 2.6, -4.5], T, tPen, { size: 0.9, dur: 0.7, rise: 0.3 }); }
    if (T > tLand) S.word('CLANG!', [336, 5, REXZ + 3], T, tLand, { size: 1.0, dur: 0.5, rise: 0.3 });
    const ht = head(S, S.tyler);
    cam(C, T, u, [ht[0] - 3.6, 9.8, ht[2] + 21.5], [ht[0] - 3.9, 9.6, ht[2] + 20.0], [ht[0] - 3.4, 9.8, ht[2] - 1.0], null, 50, 0.01 + shake(T, tLand, 0.25, 0.4));
  }, { chip: "IT ATE TYLER'S PENCIL ✏️" });
  // 30. "My pencil!": Tyler on his knees. Behind him, the T-rex munches the bigger cage like a cracker too.
  add(ls('t1') - 0.12, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(338, -6); S.boilAll(T); fairBits(S, T); squashed(S, T);
    const ek = easeIn(smooth(ls('t1') + 0.35, ls('t1') + 1.0, T));
    if (ek < 0.98) { cageOver(S, S.cageP2, T, -10, 330.5); const m = rexMouth(RXP, 0, 0, 0.1); const P = S.cageP2; P.hinge.position.set(lerp(330.5, m[0], ek), lerp(0, m[1] - 8 * (1 - ek), ek), REXZ + 1.3); P.root.scale.set(P.s * (1 - ek * 0.97), P.s * (1 - ek * 0.97), P.s); }
    rex(S, T, RXP, { open: 0.15 + 0.3 * Math.abs(Math.sin(T * 10)), tilt: 0.1, happy: true });
    S.put(S.tyler, TYP[0] + 1.0, TYP[1] + 4.2, 0.25, SIT({ armR: [-0.5 + 0.15 * Math.sin(T * 9), 0, -0.7], armL: [-0.5 + 0.15 * Math.sin(T * 9 + 2), 0, 0.7], lean: -0.15, head: [-0.3, 0, 0] }), talk(T, 't1', 'sob', 'cry'), -1.36 * 0.74 + 0.25);
    const ht = head(S, S.tyler);
    cam(C, T, u, orb(ht, 0.25, 9.5, -0.3, 0.2), orb(ht, 0.25, 8.6, -0.27, 0.1), [ht[0] - 0.4, ht[1] + 0.8, ht[2]], null, 48, 0.008);
  }, { chip: 'MY PENCIL! 😭' });

  // ======================= RUBY'S MOMMY T-REX =======================
  const RXR = 333, MX = RPAPER[0];
  const momArms = (S, T, { ang = -1.25, len = 1, wig = 0, angF = null } = {}) => {
    S.mommy.pose({ arms: ang, armsF: angF ?? ang, wig, T });
    S.mommy.armN.scale.set(len, 1, 1); S.mommy.armF.scale.set(len, 1, 1);
  };
  const momUp = (S, T, x = {}) => { S.momP.reveal(1); S.momP.peel(1); S.mommy.body.rotation.z = 0.04 * Math.sin(T * 1.6); momArms(S, T, x); };
  // 31. "Then Ruby picked up a crayon.": everyone runs. Ruby walks the other way. She bends down... a pink crayon.
  const RP = [352.5, -3.4], tPick = w('l15', 2) + 0.1;
  add(ls('l15') - 0.22, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(350, -6); S.boilAll(T); fairBits(S, T); squashed(S, T);
    rexIdle(S, T, RXR, { open: 0.5 + 0.3 * Math.sin(T * 4), tilt: 0.15 });
    const bend = Math.sin(clamp((T - tPick + 0.35) / 0.7) * Math.PI), got = T > tPick;
    S.put(S.ruby, RP[0], RP[1], N + 0.35, { armR: got ? [-1.5 - 0.5 * smooth(tPick, tPick + 0.4, T), 0, 0.15] : [0.1 - 0.4 * bend, 0, 0.1], armL: [-0.2, 0, 0.3], lean: 0.75 * bend }, T > tPick + 0.2 ? 'determined' : 'serious');
    S.crayon2.visible = !got; S.crayon2.position.set(RP[0] - 0.3, 0.17, RP[1] - 1.2); S.crayon2.rotation.set(Math.PI / 2, 0, 0.6);
    S.crayonR.visible = got;
    flee(S, T, ls('l15') - 1.0, [[S.k1, 340, 2, 1, 1.0], [S.a2, 337, 4, 0.6, 1], [S.k4, 344, 0, 1, 0.6]]);
    const hr = head(S, S.ruby);
    cam(C, T, u, [RP[0] + 2.0, 2.4, RP[1] + 7.6], [RP[0] + 1.7, 2.8, RP[1] + 6.8], [RP[0] - 0.2, 1.4, RP[1] - 0.6], [hr[0], hr[1] - 0.6, hr[2]], 48, 0.008);
  }, { chip: 'RUBY PICKED UP A CRAYON 🖍️' });
  // 32. "Not you! You can't even draw!": Tyler, no pencil, losing it. Ruby doesn't even look at him.
  const TT = [346.2, -1.2];
  add(ls('t2') - 0.15, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(350, -6); S.boilAll(T); fairBits(S, T); squashed(S, T);
    rexIdle(S, T, RXR, { open: 0.4 + 0.3 * Math.sin(T * 4), tilt: 0.15 });
    const a = T - ls('t2') + 0.15, rx = [RP[0] + 0.6 * a, RP[1] - 1.1 * a];
    S.put(S.ruby, rx[0], rx[1], N - 0.2, walkP(T, 7, 0.5, { armR: [-1.3, 0, 0.1] }), 'determined');
    S.crayonR.visible = true;
    const ty = face(TT[0], TT[1], rx[0], rx[1]);
    S.put(S.tyler, TT[0], TT[1], ty - 0.55, { armR: [-1.5 + 0.2 * Math.sin(T * 9), 0, 0.35], armL: [-0.4, 0, 0.7], lean: -0.1, bob: 0.06 * Math.abs(Math.sin(T * 10)) }, talk(T, 't2', 'yell', 'panic'));
    const ht = head(S, S.tyler);
    cam(C, T, u, orb(ht, ty - 0.55, 10.0, -0.45, -1.0), orb(ht, ty - 0.55, 9.0, -0.42, -1.05), [ht[0] + 1.4, ht[1] - 1.4, ht[2]], null, 48, 0.01);
  }, { chip: "NOT YOU! YOU CAN'T EVEN DRAW! 😱" });
  // 33. "And she drew...": from above: Ruby runs all over the long paper, scribbling pink
  const tD0 = ls('l16') - 0.2, tD1 = w('l16', 4) + 0.15;
  add(ls('l16') - 0.24, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(356, -16); S.boilAll(T); fairBits(S, T); squashed(S, T);
    const k = smooth(tD0, tD1, T); S.momP.reveal(k);
    const zf = RPAPER[1] + 0.6 - k * 22.6, rx = MX - 4.5 + 2.6 * Math.sin(T * 7.5);
    S.put(S.ruby, rx, zf + 0.6, Math.cos(T * 7.5) > 0 ? E + 0.4 : W - 0.4, walkP(T, 14, 0.8, { armR: [-1.4 + 0.3 * Math.sin(T * 30), 0, 0.2], lean: 0.4 }), 'determined');
    S.crayonR.visible = true;
    S.stars([rx, 0.6, zf], T, T - ((T * 5) % 1) / 5, { cnt: 4, spread: 1.0, size: 0.6, dur: 0.2, seed: Math.floor(T * 5), colors: [0xff8fc0, 0xffffff, 0xff5ca8] });
    rexIdle(S, T, RXR);
    cam(C, T, u, [MX - 4.5, 15, zf + 9.5], [MX - 4.5, 14, zf + 8.5], [MX - 4.5, 0, zf - 1.0], null, 52, 0.01);
  }, { chip: 'AND SHE DREW... 🖍️' });
  // 34. "...a mommy T-rex.": it peels up off the paper. Big. Pink.
  const tUp = w('l16', 5) - 0.05;
  add(w('l16', 4) - 0.2, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(352, -8); S.boilAll(T); fairBits(S, T); squashed(S, T);
    const k0 = smooth(tUp, tUp + 0.7, T), k = k0 < 1 ? 1 - (1 - k0) ** 3 * (1 + 2.2 * k0) : 1;
    S.momP.reveal(1); S.momP.peel(clamp(k, 0, 1.08));
    momArms(S, T, { ang: lerp(0, -1.25, smooth(tUp + 0.4, tUp + 0.9, T)) });
    if (T > tUp) { S.stars([MX - 4, 12, REXZ + 1], T, tUp + 0.3, { cnt: 16, spread: 9, size: 1.1, dur: 0.9, seed: 7, colors: [0xff8fc0, 0xffe066, 0xffffff] }); S.puff([MX - 4, 1, REXZ + 2], T, tUp + 0.2, { cnt: 12, dur: 0.9, size: 3.0, spread: 8, color: 0xffffff, seed: 3 }); }
    rexIdle(S, T, RXR, { open: T > tUp + 0.4 ? 0.05 : 0.4, tilt: T > tUp + 0.4 ? 0.12 : 0 });
    S.put(S.ruby, MX - 21, RPAPER[1] + 3.2, N + 0.6, { armR: [-2.6, 0, -0.4], armL: [-0.4, 0, 0.3] }, 'proud');
    S.crayonR.visible = true;
    cam(C, T, u, [MX - 9, 4.5, 26], [MX - 9.5, 5.5, 24.5], [MX - 7, 10, -8], [MX - 7, 11, -8], 54, 0.01);
  }, { chip: 'A MOMMY T-REX 🦖🩷' });
  // 35. "A really bad one.": all of her, crooked and wobbly. The crowd: oh no.
  add(ls('l17') - 0.02, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(352, -8); S.boilAll(T); fairBits(S, T); squashed(S, T);
    momUp(S, T, { ang: -1.25, wig: 0.06 });
    rexIdle(S, T, RXR, { open: 0.05, tilt: 0.15 });
    crowd(S, T, [[S.ruby, MX - 16, 2.0, N + 0.5, 'clap'], [S.tyler, MX - 19.5, 3.4, N + 0.3, 'cringe'], [S.me, MX - 12.5, 4.0, N - 0.1, 'cringe'], [S.k2, MX - 8, 5.6, N - 0.4, 'cringe'], [S.a3, MX - 4, 7.2, N - 0.6, 'cringe']]);
    S.crayonR.visible = true;
    cam(C, T, u, [MX - 9, 7.4, 30], [MX - 9, 7.6, 28.5], [MX - 6, 10.5, -8], null, 50, 0.008);
  }, { chip: 'A REALLY BAD ONE 😬' });
  // 36. "Pink. Lumpy.": up along her
  add(w('l17', 4) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(356, -8); S.boilAll(T); fairBits(S, T);
    momUp(S, T, { ang: -1.25 });
    if (T > w('l17', 4)) S.word('PINK', [MX - 8.5, 7.5, -3], T, w('l17', 4), { size: 1.1, dur: 0.9, rise: 0.2 });
    if (T > w('l17', 5)) S.word('LUMPY', [MX - 2.0, 10.5, -3], T, w('l17', 5), { size: 1.1, dur: 0.6, rise: 0.2 });
    cam(C, T, u, [MX - 5.0, 6.0, 15.5], [MX - 5.2, 11.5, 15.0], [MX - 5.0, 7.0, -8], [MX - 5.2, 13.0, -8], 48, 0.006, (x) => x);
  }, { chip: 'PINK. LUMPY. 🩷' });
  // 37. "One eye bigger than the other.": her face
  add(w('l17', 6) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(356, -8); S.boilAll(T); fairBits(S, T);
    momUp(S, T, { ang: -1.25 });
    const fy = 16.5;
    cam(C, T, u, [MX - 5.6, fy + 0.2, 4.8], [MX - 5.4, fy + 0.1, 3.9], [MX - 5.6, fy - 0.3, -8], null, 44, 0.006);
  }, { chip: 'ONE EYE BIGGER THAN THE OTHER 👁️' });
  // 38. "And arms that were way too long.": they keep going... and going... all the way to the T-rex
  const tArm = w('l17', 13) - 0.1;
  add(w('l17', 12) - 0.12, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(345, -8); S.boilAll(T); fairBits(S, T); squashed(S, T);
    const k = easeOut(smooth(tArm, le('l17') + 0.1, T));
    momUp(S, T, { ang: lerp(-1.25, 0.02, smooth(tArm, tArm + 0.6, T)), len: lerp(0.45, 1.0, k), wig: 0.05 });
    rexIdle(S, T, RXR, { open: 0.5 + 0.3 * Math.sin(T * 4), tilt: 0.12 + 0.05 * Math.sin(T * 3) });
    const hx = lerp(MX - 3 - 0.45 * 18.6, MX - 3 - 18.6, k);
    cam(C, T, u, [MX - 6, 10.5, 13], [hx + 2.5, 11.0, 15.5], [MX - 6, 10, -8], [hx + 1.5, 10.5, -8], 50, 0.008);
  }, { chip: 'ARMS WAY TOO LONG 💪📏' });
  // 39. "Long enough for a hug.": she wraps them right around it
  const tHug = w('l18', 4) - 0.1, RXH = 336.5;
  const hugK = (T) => easeOut(smooth(ls('l18') - 0.05, tHug + 0.2, T));
  add(ls('l18') - 0.05, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(348, -8); S.boilAll(T); fairBits(S, T); squashed(S, T);
    const k = hugK(T);
    momUp(S, T, { ang: lerp(0.02, 0.14, k), angF: lerp(0.02, 0.2, k) });
    rex(S, T, lerp(RXR, RXH, k), { open: lerp(0.6, 0.15, k), tilt: 0.12 * (1 - k), walk: k < 1 ? k * 6 : null, amp: 0.3 });
    if (T > tHug) { S.word('AWW!', [MX - 14, 22, REXZ + 2], T, tHug, { size: 1.3, dur: 1.2, rise: 0.4 }); for (let j = 0; j < 4; j++) S.emo('💕', [MX - 16 + j * 2.4, 17, REXZ + 2], T, tHug + j * 0.15, { size: 1.6, rise: 4, seed: j }); }
    crowd(S, T, [[S.ruby, MX - 16, 4.0, N + 0.3, 'clap'], [S.me, MX - 12.5, 5.5, N - 0.1, 'gasp'], [S.k2, MX - 7.5, 7.0, N - 0.3, 'gasp'], [S.tyler, MX - 19.5, 5.4, N + 0.3, 'gasp']]);
    S.crayonR.visible = true;
    cam(C, T, u, [MX - 12, 12.5, 40], [MX - 12, 12.0, 38], [MX - 12, 11.5, -8], null, 50, 0.008);
  }, { chip: 'LONG ENOUGH FOR A HUG 🤗' });
  // 40. "The T-rex stopped.": its face. The roar just... stops.
  const tStop = w('l19', 2);
  add(ls('l19') - 0.05, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(345, -8); S.boilAll(T); fairBits(S, T);
    momUp(S, T, { ang: 0.14, angF: 0.2 });
    const op = lerp(0.55 + 0.1 * Math.sin(T * 20), 0, smooth(tStop - 0.1, tStop + 0.15, T));
    rex(S, T, RXH, { open: op, tilt: lerp(0.1, -0.05, smooth(tStop, tStop + 0.5, T)) });
    const hd = rexHead(RXH, 0, 0, 0);
    cam(C, T, u, [hd[0] + 0.5, hd[1] - 0.8, 7.5], [hd[0] + 0.4, hd[1] - 0.8, 6.2], [hd[0] + 1.0, hd[1] - 1.2, REXZ], null, 46, 0.006);
  }, { chip: 'THE T-REX STOPPED ✋' });
  // 41. "It didn't want to eat anything.": it spits Tyler's pencil back out... BONK
  const tSpit = w('l19', 6), tBonk2 = tSpit + 0.7;
  add(w('l19', 3) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(345, -6); S.boilAll(T); fairBits(S, T); squashed(S, T);
    momUp(S, T, { ang: 0.14, angF: 0.2 });
    const op = Math.max(0, Math.sin(clamp((T - tSpit + 0.2) / 0.45) * Math.PI)) * 0.7;
    rex(S, T, RXH, { open: op, tilt: 0.05 });
    const m = rexMouth(RXH, 0, 0, 0.05), TP = [345.6, 0.6];
    S.put(S.tyler, TP[0], TP[1], -0.75, T > tBonk2 ? { armR: [-2.6, 0, -0.2], armL: [-0.3, 0, 0.3] } : DOWN(), T > tBonk2 ? 'dizzy' : 'shock');
    const ht = head(S, S.tyler, 1.0);
    if (T > tSpit) {
      const a = clamp((T - tSpit) / (tBonk2 - tSpit));
      S.pencil2.visible = T < tBonk2 + 0.4;
      if (T < tBonk2) S.pencil2.position.set(lerp(m[0], ht[0], a), lerp(m[1], ht[1], a) + 4 * a * (1 - a), lerp(m[2], ht[2], a));
      else S.pencil2.position.set(ht[0] + 0.5, ht[1] + 0.2 + 1.2 * (T - tBonk2) - 6 * (T - tBonk2) ** 2, ht[2] + 0.5);
      S.pencil2.rotation.set(T * 14, 0, T * 9);
      if (T > tBonk2) { S.word('BONK!', [ht[0] - 1, ht[1] + 1.4, ht[2] + 0.5], T, tBonk2, { size: 0.8, dur: 0.7, rise: 0.3 }); S.stars(ht, T, tBonk2, { cnt: 6, spread: 1.0, size: 0.35, dur: 0.6, seed: 4 }); }
    }
    cam(C, T, u, [343.5, 8.5, 17], [343.6, 8.0, 15.8], [344, 8.0, -4], null, 50, 0.008);
  }, { chip: "IT DIDN'T WANT TO EAT ANYTHING 🚫🍭" });
  // 42. "It just wanted its mom.": it snuggles into her. Little arms. Happy eyes.
  const RXN = 339.0;
  add(w('l19', 9) - 0.12, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(350, -8); S.boilAll(T); fairBits(S, T);
    const k = easeOut(smooth(w('l19', 9) - 0.1, w('l19', 13), T));
    momUp(S, T, { ang: lerp(0.14, 0.22, k), angF: lerp(0.2, 0.3, k) });
    S.mommy.body.rotation.z = 0.04 * Math.sin(T * 1.6) - 0.05 * k;
    rex(S, T, lerp(RXH, RXN, k), { lean: -0.16 * k, tilt: -0.32 * k + 0.03 * Math.sin(T * 3), happy: k > 0.5, armUp: 0.7 * k, bob: 0.1 * Math.sin(T * 2.5) });
    for (let j = 0; j < 6; j++) S.emo(j % 2 ? '❤️' : '💕', [349 + (j % 3) * 1.5, 17.5, REXZ + 2], T, w('l19', 11) + j * 0.22, { size: 1.3, rise: 3.5, seed: j });
    cam(C, T, u, [350.5, 15.5, 15], [350.2, 15.2, 13.5], [350, 14.5, -8], null, 48, 0.006);
  }, { chip: 'IT JUST WANTED ITS MOM 🦖❤️' });
  // 43. "That's... actually genius.": Tyler, his slimy pencil back. Ruby, her crayon. He means it.
  add(ls('t3') - 0.15, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(348, 0); S.boilAll(T); fairBits(S, T); squashed(S, T);
    momUp(S, T, { ang: 0.22, angF: 0.3 });
    rex(S, T, RXN, { lean: -0.16, tilt: -0.32, happy: true, armUp: 0.7 });
    S.put(S.tyler, 347.0, 2.2, E - 0.75, { armR: [-1.0, 0, 0.2], armL: [-0.3, 0, 0.2], head: [0.1, 0, 0] }, T < w('t3', 1) ? 'shock' : talk(T, 't3', 'softTalk', 'starry'));
    S.pencilT.visible = true;
    S.put(S.ruby, 350.4, 2.6, W + 0.75, { armR: [-1.3, 0, 0.2], armL: [-0.3, 0, 0.4] }, T > w('t3', 2) + 0.2 ? 'proud' : 'smile');
    S.crayonR.visible = true;
    cam(C, T, u, [348.7, 4.6, 15.6], [348.7, 4.4, 14.6], [348.7, 3.4, 2.2], null, 46, 0.006);
  }, { chip: "THAT'S... ACTUALLY GENIUS 🤯" });

  // ======================= SUNSET =======================
  const tTurn = w('l20', 6) - 0.02;
  const FINALC = [['me', 349.2, 8.0, N + 0.05], ['ruby', 351.0, 8.4, N - 0.05], ['tyler', 346.5, 7.0, N + 0.25], ['dad', 353.8, 11.0, N - 0.2], ['mom', 345.2, 11.2, N + 0.2],
    ['k0', 341, 10, N + 0.35], ['k1', 356.5, 9.5, N - 0.35], ['k2', 337.5, 6.0, N + 0.5], ['k3', 360.5, 7.5, N - 0.5], ['a2', 342.0, 14.0, N + 0.25], ['a3', 358.0, 13.5, N - 0.25], ['mayor', 334.5, 9.0, N + 0.5]];
  const sunDisc = (S, k) => S.sunDisc([349, 70, -520], 190, 0.95 * k, 0, 0xffa050);
  // 44. "At sunset,": everything goes gold, then orange. The two of them, still hugging.
  add(ls('l20') - 0.15, 'town', SUNSET, (T, t, u, S, C, fx) => {
    S.reset();
    const sk = lerp(0.35, 0.95, smooth(ls('l20') - 0.15, tTurn, T)); S.sunset(sk); S.light(349, -8); sunDisc(S, sk);
    S.boilAll(T); fairBits(S, T); squashed(S, T);
    momUp(S, T, { ang: 0.22, angF: 0.3 });
    rex(S, T, RXN, { lean: -0.16, tilt: -0.32, happy: true, armUp: 0.7, bob: 0.1 * Math.sin(T * 2.5) });
    crowd(S, T, FINALC.map(([k, x, z, ry], i) => [S[k], x, z, ry, 'aww']));
    S.put(S.ruby, 351.0, 8.4, N - 0.05, { armR: [-0.4, 0, 0.1], armL: [-0.9, 0, -0.5] }, 'sweet');
    S.put(S.me, 349.2, 8.0, N + 0.05, { armR: [-0.9, 0, 0.5], armL: [-0.3, 0, 0.1] }, 'sweet');
    cam(C, T, u, [349, 5.0, 44], [349, 5.6, 41], [350, 13.5, -10], [350, 14.0, -10], 50, 0.006);
  }, { chip: 'AT SUNSET... 🌇', hud: pin('SUNSET', ls('l20')) });
  // 45. "...every drawing in town turned back into paper.": POOF. Two giant sheets of paper float down. And a hundred little ones.
  add(w('l20', 5) - 0.1, 'town', SUNSET, (T, t, u, S, C, fx) => {
    S.reset(); S.sunset(0.97); S.light(349, -8); sunDisc(S, 0.97);
    S.boilAll(T); fairBits(S, T); squashed(S, T);
    const pf = T > tTurn;
    if (!pf) { momUp(S, T, { ang: 0.22, angF: 0.3 }); rex(S, T, RXN, { lean: -0.16, tilt: -0.32, happy: true, armUp: 0.7 }); }
    else {
      S.momP.show(false); S.momP.sheet.visible = false;
      const a = T - tTurn, fall = (x0) => { const k = smooth(0.15, 1.9, a); return -Math.PI / 2 * (k * k * (3 - 2 * k)) + 0.12 * Math.sin(a * 5) * (1 - k); };
      S.rexSheet.visible = true; S.rexSheet.position.set(RXN, 1.6 + 2.0 * Math.sin(clamp(a / 1.9) * Math.PI) * 0.6, REXZ); S.rexSheet.rotation.set(fall(0), 0, 0.06 * Math.sin(a * 3));
      S.momSheet.visible = true; S.momSheet.position.set(MX, 1.6 + 2.0 * Math.sin(clamp(a / 2.1) * Math.PI) * 0.6, REXZ - 0.3); S.momSheet.rotation.set(fall(0) * 0.98, 0, -0.05 * Math.sin(a * 3 + 1));
      if (a > 1.9) { S.rexSheet.position.y = 0.08; S.momSheet.position.y = 0.1; }
      S.puff([RXN + 2, 10, REXZ + 1], T, tTurn, { cnt: 14, dur: 0.8, size: 5, spread: 9, color: 0xfff4e0, seed: 2 });
      S.puff([MX - 3, 10, REXZ + 1], T, tTurn + 0.05, { cnt: 14, dur: 0.8, size: 5, spread: 9, color: 0xfff4e0, seed: 3 });
      S.word('POOF!', [349, 23, REXZ + 3], T, tTurn, { size: 2.0, dur: 0.9, rise: 0.5 });
      S.flutter([349, 26, -4], T, tTurn + 0.15, { cnt: 40, spread: 28, up: 10, fall: 5.5, size: 1.8, seed: 11, sway: 2.0 });
    }
    crowd(S, T, FINALC.map(([k, x, z, ry], i) => [S[k], x, z, ry, pf ? 'gasp' : 'aww']));
    cam(C, T, u, [349, 6.5, 42], [349, 7.5, 38], [350, 12.5, -10], [350, 11.0, -10], 50, 0.006);
  }, { chip: (T) => (T < tTurn ? 'AT SUNSET... 🌇' : 'EVERY DRAWING = BACK TO PAPER 📄') });

  // ======================= THAT NIGHT =======================
  const BX = BED[0] - 3, MEZ = -7.4, MEY = seatY(BEDTOP, 0.72), BTZ = -3.6, BTY = 2.95;
  const RB = [BED[0] + 1.8, -4.6];
  const meInBed = (S, T, f = 'smile', pose = {}) => S.put(S.mePJ, BX, MEZ, 0, SIT({ armR: [-0.9, 0, 0.1], armL: [-0.9, 0, -0.1], ...pose }), f, MEY);
  // 46. "That night, Ruby drew me.": my room; Ruby in her PJs at the side of my bed, holding a drawing
  add(ls('l21') - 0.18, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); S.light(BED[0], BED[1], true); S.boilAll(T);
    meInBed(S, T, T > w('l21', 3) ? 'gasp' : 'smile');
    S.put(S.rubyPJ, RB[0], RB[1], W + 0.55, { armR: [-0.8, 0, 0.32], armL: [-0.8, 0, -0.32], bob: 0.05 * Math.abs(Math.sin(T * 5)) }, T > w('l21', 3) ? 'proud' : 'shy');
    holdSheet(S, S.rubyPJ, S.meSheetH, -0.75, 0.2);
    cam(C, T, u, [BED[0] + 5.2, 6.6, 9.5], [BED[0] + 4.6, 6.4, 8.4], [BED[0] - 0.5, 3.9, -5.6], null, 48, 0.006);
  }, { chip: 'THAT NIGHT, RUBY DREW ME 🌙', hud: pin('MY ROOM', ls('l21')) });
  // 47. "Noodle arms.": on my blanket, the drawing of me peels up and waves its noodle arms around
  const tMe = w('l21', 5) - 0.3;
  add(w('l21', 4) - 0.12, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); S.light(BED[0], BED[1], true); S.boilAll(T);
    meInBed(S, T, T > tMe + 0.3 ? 'laugh' : 'shock');
    S.put(S.rubyPJ, RB[0], RB[1] + 0.4, W + 0.6, { armR: [-2.0, 0, 0.5], armL: [-2.0, 0, -0.5] }, 'hugeGrin');
    S.meP.show(true);
    const k = easeOut(smooth(tMe, tMe + 0.4, T)); S.meP.peel(k);
    const fl = smooth(tMe + 0.3, tMe + 0.6, T);
    S.meD.pose({ r: lerp(0, -0.6, fl), l: lerp(0, -0.4, fl), T, wig: 0.55 * fl });
    if (T > tMe + 0.2) S.stars([BX, BTY + 2.5, BTZ + 0.2], T, tMe + 0.2, { cnt: 10, spread: 1.8, size: 0.3, dur: 0.7, seed: 6 });
    cam(C, T, u, [BX + 1.5, 4.9, BTZ + 6.4], [BX + 1.3, 4.8, BTZ + 5.8], [BX, 4.3, BTZ], null, 46, 0.006);
  }, { chip: 'NOODLE ARMS 🍜' });
  // 48. "Giant head.": that head
  add(w('l21', 7) - 0.12, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); S.light(BED[0], BED[1], true); S.boilAll(T);
    meInBed(S, T, 'laugh');
    S.meP.show(true); S.meP.peel(1); S.meD.pose({ r: -0.6, l: -0.4, T, wig: 0.3, bob: 0.06 * Math.sin(T * 6) });
    S.meD.body.rotation.z = 0.06 * Math.sin(T * 4);
    cam(C, T, u, [BX + 0.4, 4.9, BTZ + 3.2], [BX + 0.35, 4.85, BTZ + 2.8], [BX, 4.75, BTZ], null, 44, 0.005);
  }, { chip: 'GIANT HEAD 🗿' });
  // 49. "And a crown that says: best brother.": in, on the crown
  const tBest = w('l21', 14);
  add(w('l21', 9) - 0.12, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); S.light(BED[0], BED[1], true); S.boilAll(T);
    meInBed(S, T, 'sweet');
    S.meP.show(true); S.meP.peel(1); S.meD.pose({ r: -0.9, l: -0.9, T, wig: 0.15 });
    if (T > tBest) { S.stars([BX, BTY + 2.75, BTZ + 0.3], T, tBest, { cnt: 12, spread: 1.4, size: 0.22, dur: 0.9, seed: 9 }); S.glow([BX, BTY + 2.65, BTZ - 0.1], 2.4 * smooth(tBest, tBest + 0.3, T), 0.4, 0, 0xffe58a); }
    cam(C, T, u, [BX + 0.25, BTY + 2.55, BTZ + 3.4], [BX + 0.05, BTY + 2.55, BTZ + 2.15], [BX, BTY + 2.55, BTZ], null, 42, 0.004);
  }, { chip: 'A CROWN THAT SAYS: BEST BROTHER 👑' });
  // 50. "It's a terrible drawing.": it stands up next to me on the bed and leans its giant head on my shoulder; I put my arm round it
  add(ls('l22') - 0.5, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); S.light(BED[0], BED[1], true); S.boilAll(T);
    const lean = smooth(ls('l22') - 0.4, ls('l22') + 0.2, T);
    meInBed(S, T, T > w('l22', 2) ? 'laugh' : 'gladCry', { armR: [-0.5, 0, -0.1], armL: [-0.6 - 0.4 * lean, 0, 0.5 + 0.5 * lean], head: [0, 0, -0.12 * lean] });
    S.put(S.rubyPJ, RB[0] + 0.6, RB[1] + 0.8, W + 0.9, { armR: [-1.9, 0, 0.6], armL: [-1.9, 0, -0.6] }, 'laugh');
    S.meP.show(true); S.meP.peel(1);
    S.meP.hinge.position.set(BX + 1.75 - BTZ * 0 - S.btop.position.x, 0.02, MEZ + 0.8 - BTZ);
    S.meD.rotation.z = 0.22 * lean;
    S.meD.pose({ r: 0.7 + 0.35 * Math.sin(T * 5), l: lerp(-0.6, 0.15, lean), T, wig: 0.04 });
    if (T > ls('l22')) for (let j = 0; j < 4; j++) S.emo('💛', [BX + 1.0, 6.6, MEZ + 1.4], T, ls('l22') + j * 0.35, { size: 0.45, rise: 1.6, seed: j });
    cam(C, T, u, [BX + 1.3, 5.6, MEZ + 11.0], [BX + 1.2, 5.4, MEZ + 9.8], [BX + 1.0, 4.6, MEZ], null, 46, 0.005);
  }, { chip: "IT'S A TERRIBLE DRAWING... 😅" });
  // 51. "I'm keeping it forever.": up on my wall with all her others. Still waving. We fall asleep.
  add(w('l22', 4) - 0.12, 'home', NIGHT, (T, t, u, S, C) => {
    S.reset(); S.light(BED[0], BED[1], true); S.boilAll(T);
    const sl = smooth(w('l22', 6), w('l22', 7) + 1.2, T);
    meInBed(S, T, sl > 0.5 ? 'sleep' : 'sweet', { armR: [-0.3, 0, 0.1], armL: [-0.3, 0, -0.1], head: [0, 0, 0.25 * sl] });
    S.put(S.rubyPJ, BX + 1.7, MEZ + 0.4, -0.3, SIT({ head: [0.1, 0, 0.35] }), 'sleep', MEY);
    S.meP.show(true); S.meP.peel(1); S.meP.sheet.visible = false;
    S.meP.hinge.position.set(0, 6.4 - BTY, S.wallZ + 0.07 - BTZ);
    S.meD.pose({ r: 0.7 + 0.45 * Math.sin(T * 5), l: -1.0, T, wig: 0.08 });
    const hz = S.wallZ;
    cam(C, T, u, [BX + 1.4, 8.2, hz + 6.2], [BED[0] + 4.0, 7.4, 7.0], [BX, 8.2, hz], [BX + 0.3, 6.0, hz + 2.0], 46, 0.004, (x) => ease(clamp(x * 1.3)));
  }, { chip: "I'M KEEPING IT FOREVER ❤️" });

  return { shots };
}
