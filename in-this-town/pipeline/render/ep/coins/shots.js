// Shot list for "In This Town - The Worst Joke" (Part 22). Bright Roblox style, cuts every 1–3 s,
// with label chips and a gold-coin counter (🪙), like the "EVERY LIKE = A GOLD COIN" reference clip.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeTown, makeKitchen, NWALK, SWALK, MY_H, JAR, JAR_R, JAR_HT, STONE_H, CLOWN_H, POOL, POOL_W, POOL_D, POOL_Y, STAGE, STAGE_H, MIC, PRIZE,
  PODIUM, SEAT, TABLE, SHELF } from './sets.js';

export const makers = { town: () => makeTown(), kitchen: () => makeKitchen() };
export const captionStyle = { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.35,
  emoji: { coin: '🪙', coins: '🪙', laughs: '😂', laugh: '😂', laughed: '😂', joke: '🃏', jokes: '🃏', dad: '👨', 'dad\'s': '👨', rich: '💰', richest: '💰',
    clown: '🤡', pool: '🏊', cookie: '🍪', doctor: '🩺', crummy: '🍪', nothing: '🦗', lily: '👧', dinosaur: '🦖', snore: '😴', jar: '🫙', stone: '🗿',
    grumpiest: '😠', mayor: '🎩', million: '🤑', pie: '🥧', dog: '🐶', tutu: '🩰', scarecrow: '🌾', field: '🌾', silence: '🦗', milk: '🥛', nose: '👃',
    skeletons: '💀', guts: '💀' } };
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
    C.fov = fov; C.near = 0.25; C.far = 5000; C.updateProjectionMatrix();
  };
  const shots = [];
  const add = (start, set, fx, run, extra = {}) => shots.push({ start, set, fx, run, ...extra });

  const DAY = { exposure: 1.02, bloom: [0.4, 0.5, 0.85], vignette: 0.2, sat: 1.18 };
  const GOLD = { exposure: 1.03, bloom: [0.55, 0.5, 0.8], vignette: 0.24, sat: 1.24 };
  const GREY = { exposure: 0.98, bloom: [0.3, 0.5, 0.9], vignette: 0.36, sat: 0.55 };
  const HOME = { exposure: 1.0, bloom: [0.4, 0.5, 0.85], vignette: 0.28, sat: 1.15 };
  const SUN = { exposure: 1.02, bloom: [0.5, 0.55, 0.82], vignette: 0.3, sat: 1.25 };

  // ---------- helpers ----------
  const E = Math.PI / 2, W = -Math.PI / 2, N = Math.PI;    // facing east (+x) / west (-x) / north (-z)
  const street = (S, x, z, k = 1, mood = 0, y = 0) => { S.reset(); S.setMood(mood); S.light(x, z, k, y); };
  const walkP = (T, rate = 8, amp = 0.55, x = {}) => ({ walk: T * rate, walkAmp: amp, ...x });
  const SIT = (x = {}) => ({ sit: true, armL: [-0.55, 0, 0.12], armR: [-0.55, 0, -0.12], ...x });
  const CROSS = (x = {}) => ({ armR: [-1.45, 0, 1.15], armL: [-1.45, 0, -1.15], ...x });    // arms folded
  const GUNS = (T, x = {}) => ({ armR: [-1.5, 0.2, -0.35 + Math.sin(T * 9) * 0.04], armL: [-1.5, -0.2, 0.35], lean: -0.08, ...x });   // finger guns
  const OPEN = (x = {}) => ({ armR: [-0.6, 0, -1.0], armL: [-0.6, 0, 1.0], ...x });       // ta-da
  const LAUGH = (T, k = 1, x = {}) => ({ armR: [-0.4, 0, 0.5], armL: [-0.4, 0, -0.5], lean: 0.25 * k + Math.sin(T * 17) * 0.05 * k, bob: Math.abs(Math.sin(T * 17)) * 0.12 * k, head: [-0.25 * k, 0, Math.sin(T * 8.5) * 0.08 * k], ...x });
  const fmt = (n) => Math.round(n).toLocaleString('en-US');
  const count = (T, t0, t1, a, b) => lerp(a, b, easeOut(clamp((T - t0) / (t1 - t0))));
  const hud = (txt, pop = false) => ({ icon: '🪙', text: String(txt), pop });
  const spark = (S, p, T, t0, size = 3, b = S.burst) => { const k = (T - t0) / 0.45; if (k >= 0 && k < 1) b(p, size * (0.6 + k), (1 - k) * 0.95, k * 2); };
  // talking: an open-mouth face during the first part of each word of a line, else the closed one
  const talk = (T, id, open = 'laugh', closed = 'grin') => {
    const L = line(id); if (T < L.s || T > L.e) return closed;
    for (let i = 0; i < L.words.length; i++) { const s = L.words[i].s, e = we(id, i); if (T >= s && T < e) return (T - s) / Math.max(0.08, e - s) < 0.6 ? open : closed; }
    return closed;
  };
  // the lanes on both sidewalks
  const lanes = [NWALK - 1.2, NWALK + 1.0, SWALK - 1.0, SWALK + 1.2];
  const walkFn = (x0, t0, spread = 70, only = [0, 1, 2, 3]) => (p, T) => {
    const lane = only[p.i % only.length], dir = lane % 2 ? -1 : 1;
    const x = x0 - spread / 2 + ((p.i * 37) % spread) + dir * 2.4 * (T - t0) + Math.sin(p.ph * 9) * 1.2;
    return [x, lanes[lane] + Math.sin(p.ph * 5) * 0.4, dir > 0 ? E : W];
  };
  const walkers = (S, T, n, fn, { offset = 0 } = {}) => {
    for (const p of S.fol.people) if (p.i >= offset && p.i < offset + n) p.s = (p.s0 ??= p.s) * (0.82 + (p.i % 5) * 0.06);
    S.fol.update(T, { mode: 'walk', walk: fn, keep: (p) => p.i >= offset && p.i < offset + n });
  };
  // the audience in the square: rows facing the stage (+z), leaving the front row (z > 16) to us and Mister Stone
  const ROWS = [];
  { let i = 0; for (let r = 0; r < 6; r++) for (let k = 0; k < 15; k++) { const x = 85 + k * 2.6 + (r % 2) * 1.3 + Math.sin(i * 7.1) * 0.5, z = 15.2 - r * 2.5 + Math.sin(i * 3.3) * 0.35; ROWS.push([x, z]); i++; } }
  const audience = (S, T, mode = 'idle', face = null, { n = 90, look = null, faceMix = null, scale = 1 } = {}) => {
    S.place(S.fol, T, n, (p) => { const [x, z] = ROWS[p.i]; const lk = look ?? [MIC[0], MIC[1]]; return [x, z, Math.atan2(lk[0] - x, lk[1] - z) + Math.sin(p.ph * 3) * 0.12]; }, { mode, face, faceMix, scale });
  };
  // the square: stage lights etc.
  const square = (S, k = 1.3) => { street(S, STAGE[0], 22, k); };
  // Mister Stone in his armchair (front row, facing the stage)
  const STONE_Y = 0.92;
  const stoneSit = (S, T, face = 'annoyed', pose = {}) => S.put(S.stone, SEAT[0], SEAT[1] + 0.35, 0, SIT(CROSS({ ...pose })), face, STONE_Y);
  const LS = [107.6, 19.8];   // Lily, in the front row beside his chair
  const MES = [110.4, 18.4], MOMS = [113.2, 18.0];
  const onStage = (x, z) => [x, STAGE_H, z];
  // a coin dropping into someone's hand / onto a spot, with a sparkle when it lands
  const coinTo = (S, p, tl, T, opts = {}) => { const st = S.coin.fall(p, tl, T, opts); spark(S, [p[0], p[1] + 0.3, p[2]], T, tl, opts.spark ?? 2.4, opts.b ?? S.burst); return st; };

  // the coin counts
  const DAD_N = 47;          // Dad's jar, before the contest
  const MILLION = 1000000;

  // ===== THE RULE =====
  // 1. "In this town, every time someone laughs at your joke,": coins falling out of a blue sky, down to the street
  add(0, 'town', DAY, (T, t, u, S, C) => {
    street(S, 10, -4, 1.6);
    walkers(S, T, 70, walkFn(10, 0, 80));
    S.coin.rain([12, 0], 22, 220, -1.0, ls('l01') + 4.5, T, { seed: 3, ground: () => 0, h: 40, fd: 1.6, s: 1.3, life: 1.2 });
    cam(C, T, u, [17, 34, 15], [15, 6.2, 14], [8, 30, -14], [6, 4.0, -8], 50, 0.02, (x) => easeOut(x));
  }, { chip: '1 LAUGH = 1 GOLD COIN' });
  // 2. "...a gold coin falls from the sky.": a kid tells a joke, his friend laughs: clink, a coin in his hand
  const K1 = [62, NWALK - 0.4];
  const tC1 = w('l01', 12) - 0.05, tC2 = w('l01', 15);
  add(w('l01', 6) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    street(S, K1[0], K1[1], 0.8);
    S.put(S.pal1, K1[0], K1[1], E - 0.4, { armR: [-1.0, 0, -0.1], armL: [-0.4, 0, 0.3], lean: -0.05 }, T > tC1 ? 'starry' : talk(T, 'l01', 'grin', 'smile'));
    S.put(S.pal2, K1[0] + 3.2, K1[1] + 0.6, W + 0.5, LAUGH(T), 'laugh');
    S.put(S.nb1, K1[0] + 4.4, K1[1] - 1.8, W + 0.9, LAUGH(T + 0.4, 0.7), 'laugh');
    const h = S.hand(S.pal1, 'R');
    coinTo(S, [h[0], h[1] + 0.12, h[2]], tC1, T, { seed: 11, h: 14, fd: 0.55, s: 1.1 });
    coinTo(S, [h[0] + 0.05, h[1] + 0.25, h[2] + 0.05], tC2, T, { seed: 12, h: 14, fd: 0.55, s: 1.1, b: S.burst2 });
    walkers(S, T, 18, walkFn(K1[0], ls('l01'), 50, [2, 3]), { offset: 100 });
    cam(C, T, u, [K1[0] + 1.6, 4.0, K1[1] + 12.5], [K1[0] + 1.6, 4.4, K1[1] + 11.2], [K1[0] + 1.4, 4.2, K1[1]], null, 42, 0.012);
  }, { chip: 'LAUGH = COIN', hud: (T) => hud(T > tC2 ? 2 : T > tC1 ? 1 : 0, T > tC1) });
  // 3. "Funny people are rich.": a street comedian, a crowd in stitches, coins pouring down round him
  const KC = [-30, 6];
  add(ls('l02') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, KC[0], KC[1], 1.0);
    S.put(S.nb2, KC[0], KC[1] - 3.2, 0.1, { armR: [-2.4 + Math.sin(T * 7) * 0.3, 0, -0.3], armL: [-0.5, 0, 0.6], bob: Math.abs(Math.sin(T * 7)) * 0.2 }, talk(T, 'l02', 'laugh', 'grin'));
    S.place(S.fol, T, 22, (p) => { const a = Math.PI / 2 + 0.35 + (p.i / 21) * (Math.PI - 0.7), r = 5.2 + (p.i % 3) * 2.0; const x = KC[0] + Math.sin(a) * r, z = KC[1] - 3.2 + Math.cos(a) * r; return [x, z, Math.atan2(KC[0] - x, KC[1] - 3.2 - z)]; }, { mode: 'laugh', face: 'laugh' });
    S.coin.rain([KC[0], KC[1] - 3.2], 3.2, 60, ls('l02') - 1.2, ls('l02') + 2.2, T, { seed: 21, h: 26, fd: 0.9, s: 1.15 });
    S.coin.scatter(KC[0], 0, KC[1] - 3.2, 3.6, 0.6 * clamp((T - ls('l02') + 0.6) / 2.4), 60, { seed: 4, s: 1.1 });
    cam(C, T, u, [KC[0] + 1.5, 5.0, KC[1] + 9.5], [KC[0] + 1.0, 4.6, KC[1] + 7.5], [KC[0], 3.8, KC[1] - 4.5], null, 48, 0.014);
  }, { chip: 'FUNNY = RICH', hud: (T) => hud(fmt(count(T, ls('l02') - 0.2, w('l02', 4), 1830, 1910))) });
  // 4. "The class clown has a swimming pool full of them.": he runs off the board and dives in; coins splash up
  const tDive = w('l02', 9) + 0.15;
  add(w('l02', 4) - 0.06, 'town', GOLD, (T, t, u, S, C) => {
    street(S, POOL[0], POOL[1], 1.0);
    const bx = POOL[0] - POOL_W / 2 - 3.2, k = clamp((T - (tDive - 0.9)) / 0.9);
    if (T < tDive) {
      const x = lerp(bx, POOL[0] - POOL_W / 2 + 0.8, k), y = 2.15 + Math.sin(k * Math.PI) * 0.25 + (k > 0.85 ? (k - 0.85) * 12 : 0);
      S.put(S.clown, x, POOL[1], E, k > 0 ? walkP(T, 14, 0.9, { armR: [-2.9, 0, 0.2], armL: [-2.9, 0, -0.2] }) : { armR: [-2.9, 0, 0.2], armL: [-2.9, 0, -0.2] }, 'hugeGrin', y);
    } else {
      const d = T - tDive, x = POOL[0] - POOL_W / 2 + 0.8 + d * 6, y = 4.0 + 7 * d - 18 * d * d;
      const lie = clamp(d / 0.35);
      if (y > POOL_Y - 0.6) { S.put(S.clown, x, POOL[1], E, { armR: [-3.1, 0, 0.1], armL: [-3.1, 0, -0.1], lean: 1.4 * lie }, 'starry', y); S.clown.root.rotation.z = -lie * 1.2; }
      else { S.put(S.clown, x, POOL[1], E, { armR: [-3.0, 0, 0.6], armL: [-3.0, 0, -0.6] }, 'laugh', POOL_Y - 3.2); }
      if (y <= POOL_Y - 0.6) { const ts = tDive + 0.55; S.coin.splash([POOL[0] - POOL_W / 2 + 4.1, POOL_Y + 0.4, POOL[1]], T, ts, 90, { seed: 9, up: 13, out: 4, ground: POOL_Y + 0.2 }); spark(S, [POOL[0] - POOL_W / 2 + 4.1, POOL_Y + 1.6, POOL[1]], T, ts, 6); }
    }
    S.coin.scatter(POOL[0], POOL_Y + 0.1, POOL[1], 4.5, 0.5, 70, { seed: 8, s: 1.0 });
    S.coin.scatter(POOL[0] + 4.5, POOL_Y + 0.1, POOL[1] + 0.4, 3.2, 0.6, 40, { seed: 18, s: 1.0 });
    cam(C, T, u, [POOL[0] + 13, 8.6, POOL[1] + 3.5], [POOL[0] + 11.5, 8.0, POOL[1] + 3.0], [POOL[0] - 5.5, 2.6, POOL[1]], null, 46, 0.014);
  }, { chip: 'THE CLASS CLOWN', hud: () => hud('1,000,000+') });

  // ===== DAD =====
  // 5. "And then there's my dad.": Dad on the front path, beaming, finger guns at the street
  const DH = [0.5, NWALK - 0.5];
  add(ls('l03') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, DH[0], DH[1], 0.9);
    S.put(S.dad, DH[0], DH[1], 0.25, T > w('l03', 3) ? GUNS(T) : { armR: [-2.6 + Math.sin(T * 8) * 0.3, 0, -0.3] }, T > w('l03', 3) ? 'winkGrin' : 'grin');
    cam(C, T, u, [DH[0] + 0.8, 5.0, DH[1] + 12], [DH[0] + 0.6, 4.8, DH[1] + 8.8], [DH[0], 4.6, DH[1]], null, 42, 0.012);
  }, { chip: 'MY DAD', hud: () => hud(0) });
  // 6. d1 "Why did the cookie go to the doctor?": two neighbours stop on the sidewalk
  const NB = [[4.8, NWALK + 0.2], [7.0, NWALK + 1.1]];
  const nbs = (S, T, face1, face2, pose = {}) => {
    S.put(S.nb1, NB[0][0], NB[0][1], W + 0.55, { armL: [-0.9, 0, 0.1], ...pose }, face1);
    S.put(S.nb2, NB[1][0], NB[1][1], W + 0.7, { armR: [-0.2, 0, -0.2], ...pose }, face2);
  };
  add(ls('d1') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, DH[0] + 3, DH[1] + 2, 0.9);
    S.put(S.dad, DH[0], DH[1], E - 0.55, { armR: [-1.2 + Math.sin(T * 5) * 0.2, 0, -0.4], armL: [-0.3, 0, 0.2], lean: -0.05 }, talk(T, 'd1', 'laugh', 'grin'));
    nbs(S, T, 'neutral', 'neutral');
    cam(C, T, u, [DH[0] + 2.6, 4.8, DH[1] + 16], [DH[0] + 2.6, 4.8, DH[1] + 14.6], [DH[0] + 2.8, 4.1, DH[1] + 0.3], null, 46, 0.012);
  }, { chip: 'DAD JOKE', hud: () => hud(0) });
  // 7. "Because it felt crummy!": Dad's big finish, close; a wink
  add(w('d1', 8) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    street(S, DH[0], DH[1], 0.8);
    const done = T > w('d1', 11) + 0.3;
    S.put(S.dad, DH[0], DH[1], 0.45, done ? GUNS(T) : OPEN(), done ? 'winkGrin' : talk(T, 'd1', 'laugh', 'grin'));
    cam(C, T, u, [DH[0] + 2.6, 5.0, DH[1] + 7.2], [DH[0] + 2.3, 4.9, DH[1] + 6.2], [DH[0] + 0.2, 4.7, DH[1]], null, 40, 0.01);
  }, { chip: 'CRUMMY!', hud: () => hud(0) });
  // 8. "Nothing.": the neighbours, blank
  add(ls('l04') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, NB[0][0], NB[0][1], 0.8);
    nbs(S, T, 'stare', 'stare');
    cam(C, T, u, [NB[0][0] - 3.6, 5.0, NB[0][1] + 7.6], [NB[0][0] - 3.3, 5.0, NB[0][1] + 7.0], [NB[0][0] + 1.0, 4.6, NB[0][1] + 0.4], null, 44, 0.01);
  }, { chip: '…', hud: () => hud(0) });
  // 9. "Not one coin.": up at the empty sky over Dad's head; he looks up, hopeful, holds out a hand
  add(w('l04', 1) - 0.06, 'town', DAY, (T, t, u, S, C) => {
    street(S, DH[0], DH[1], 0.8);
    S.put(S.dad, DH[0], DH[1], 0.4, { armR: [-1.0, 0, -0.1], head: [-0.5, 0, 0] }, 'nervous');
    cam(C, T, u, [DH[0] + 1.2, 2.4, DH[1] + 5.0], [DH[0] + 1.0, 2.2, DH[1] + 4.6], [DH[0] - 0.4, 12, DH[1] - 4], [DH[0] - 0.4, 16, DH[1] - 6], 50, 0.01);
  }, { chip: '0 COINS', hud: () => hud(0) });
  // 10. "My dad tells the worst jokes in town.": the neighbours walk off; a tumbleweed rolls past; Dad still grinning
  add(w('l04', 4) - 0.06, 'town', DAY, (T, t, u, S, C) => {
    street(S, DH[0] + 3, DH[1] + 2, 0.9);
    const t0 = w('l04', 4);
    S.put(S.dad, DH[0], DH[1], 0.3, GUNS(T, { armR: [-1.3, 0.2, -0.3] }), 'grin');
    S.put(S.nb1, NB[0][0] + (T - t0) * 2.6, NB[0][1], E, walkP(T), 'annoyed');
    S.put(S.nb2, NB[1][0] + (T - t0) * 2.6, NB[1][1], E, walkP(T + 0.3), 'neutral');
    const tx = lerp(DH[0] - 9, DH[0] + 9, clamp((T - t0) / 2.6));
    S.tumble.visible = true; S.tumble.position.set(tx, 1.1 + Math.abs(Math.sin(T * 5)) * 0.6, DH[1] + 3.2); S.tumble.rotation.set(0, 0, -tx * 0.9);
    cam(C, T, u, [DH[0] + 1.8, 4.2, DH[1] + 13], [DH[0] + 1.6, 4.2, DH[1] + 12], [DH[0] + 1.2, 3.6, DH[1] + 0.5], null, 44, 0.012);
  }, { chip: 'WORST JOKES IN TOWN', hud: () => hud(0) });
  // 11. "Well. Almost nothing.": Lily peeks out from behind Dad's leg, giggling
  add(ls('l05') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, DH[0], DH[1], 0.8);
    const k = easeOut(clamp((T - ls('l05') - 0.2) / 0.6));
    S.put(S.dad, DH[0], DH[1], 0.2, { armR: [-0.2, 0, -0.15], armL: [-0.2, 0, 0.15] }, 'worried');
    S.put(S.lily, DH[0] - 0.5 + lerp(-0.4, -1.9, k), DH[1] - 1.3 + k * 1.4, 0.35, { armL: [-1.2, 0, 0.2], armR: [-0.4, 0, -0.1], head: [0, 0, -0.2 * k] }, T > w('l05', 1) ? 'laugh' : 'smile');
    cam(C, T, u, [DH[0] - 2.4, 2.8, DH[1] + 7.6], [DH[0] - 2.3, 2.7, DH[1] + 6.6], [DH[0] - 1.8, 2.9, DH[1]], null, 42, 0.01);
  }, { chip: 'ALMOST NOTHING', hud: () => hud(0) });
  // 12. ly1 "Ha ha ha ha ha!": Lily in stitches; one coin drops into Dad's hand: clink. Dad lights up
  const tL1 = ls('ly1') + 0.55;
  add(ls('ly1') - 0.08, 'town', GOLD, (T, t, u, S, C) => {
    street(S, DH[0], DH[1], 0.8);
    S.put(S.lily, DH[0] + 1.9, DH[1] + 0.6, -0.3, LAUGH(T, 1.2, { armL: [-0.9, 0, -0.4], armR: [-0.9, 0, 0.4] }), 'laugh');
    S.put(S.dad, DH[0], DH[1], 0.55, { armR: [-1.15, 0, -0.1] }, T > tL1 ? 'starry' : 'smile');
    const h = S.hand(S.dad, 'R');
    coinTo(S, [h[0], h[1] + 0.1, h[2]], tL1, T, { seed: 31, h: 12, fd: 0.55, s: 1.15, spark: 3 });
    cam(C, T, u, [DH[0] + 3.6, 3.8, DH[1] + 8.4], [DH[0] + 3.3, 3.9, DH[1] + 7.6], [DH[0] + 1.3, 3.2, DH[1] + 0.3], null, 44, 0.01);
  }, { chip: '+1', hud: (T) => hud(T > tL1 ? 1 : 0, T > tL1) });
  // 13. "That's my little sister, Lily. She's four.": Lily, close, still giggling, holding up four fingers
  add(ls('l06') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, DH[0], DH[1], 0.8);
    S.put(S.lily, DH[0] + 1.9, DH[1] + 0.6, 0.0, T > w('l06', 5) ? { armR: [-2.4, 0, -0.2], head: [0, 0, 0.15] } : LAUGH(T, 0.5), T > w('l06', 5) ? 'happy' : 'laugh');
    S.put(S.dad, DH[0], DH[1], 0.55, { armR: [-0.3, 0, -0.1] }, 'happy');
    cam(C, T, u, [DH[0] + 2.2, 2.6, DH[1] + 5.2], [DH[0] + 2.1, 2.5, DH[1] + 4.6], [DH[0] + 1.9, 2.6, DH[1] + 0.6], null, 40, 0.008);
  }, { chip: 'LILY, 4', hud: () => hud(1) });

  // ===== DINNER =====
  // seats: Mom, me and Lily (on her booster) along the far side, facing us; Dad stands behind, between me and Lily
  const MOM_Y = 0.43, ME_Y = 0.62, LILY_Y = 2.02;   // seat 1.78 (Lily's booster 2.78) minus 1.35 x scale
  const MOM_K = [TABLE[0] - 3.6, TABLE[1] - 4.9], ME_K = [TABLE[0], TABLE[1] - 4.9], LILY_K = [TABLE[0] + 3.6, TABLE[1] - 4.9], DAD_K = [TABLE[0] + 1.8, TABLE[1] - 7.4];
  const family = (S, T, { mom = 'smile', lily = 'happy', me = 'smile', lilyPose = null, momPose = {}, mePose = {} } = {}) => {
    S.put(S.mom, MOM_K[0], MOM_K[1], 0, SIT({ armL: [-1.0, 0, 0.1], armR: [-1.0, 0, -0.1], ...momPose }), mom, MOM_Y);
    S.put(S.lily, LILY_K[0], LILY_K[1], 0, lilyPose ?? SIT({ armL: [-1.1, 0, 0.1], armR: [-1.1, 0, -0.1] }), lily, LILY_Y);
    S.put(S.me, ME_K[0], ME_K[1], 0, SIT({ armL: [-1.0, 0, 0.1], armR: [-1.0, 0, -0.1], ...mePose }), me, ME_Y);
  };
  // 14. "And she laughs at every single one.": dinner. Dad stands up behind us with his fork
  add(w('l06', 7) - 0.06, 'kitchen', HOME, (T, t, u, S, C) => {
    S.reset(); S.jar.setFill(0.33);
    family(S, T, { mom: 'smile', lily: 'happy', me: 'neutral' });
    S.put(S.dad, DAD_K[0], DAD_K[1], 0, { armR: [-1.6, 0, -0.2] }, 'grin');
    cam(C, T, u, [TABLE[0] + 0.6, 6.8, TABLE[1] + 12], [TABLE[0] + 0.6, 6.2, TABLE[1] + 10.2], [TABLE[0] + 0.6, 3.8, TABLE[1] - 5.5], null, 50, 0.01);
  }, { chip: 'EVERY SINGLE ONE', hud: () => hud(DAD_N - 2) });
  // 15. d2 "What do you call a sleeping dinosaur?": Dad leans in over us; Mom and I already know
  add(ls('d2') - 0.1, 'kitchen', HOME, (T, t, u, S, C) => {
    S.reset(); S.jar.setFill(0.33);
    family(S, T, { mom: 'annoyed', lily: 'starry', me: 'annoyed', momPose: { armR: [-2.5, 0, -0.65], head: [0.1, 0, 0.2] } });
    S.put(S.dad, DAD_K[0], DAD_K[1], -0.15, { armR: [-1.3 + Math.sin(T * 6) * 0.15, 0, -0.5], armL: [-0.7, 0, 0.3], lean: 0.2 }, talk(T, 'd2', 'laugh', 'grin'));
    cam(C, T, u, [TABLE[0] + 0.4, 5.8, TABLE[1] + 8.2], [TABLE[0] + 0.5, 5.6, TABLE[1] + 7.2], [TABLE[0] + 0.7, 4.3, TABLE[1] - 6.0], null, 48, 0.01);
  }, { chip: 'DAD JOKE #2', hud: () => hud(DAD_N - 2) });
  // 16. "A dino snore!": Dad, arms wide, close
  add(w('d2', 7) - 0.06, 'kitchen', HOME, (T, t, u, S, C) => {
    S.reset(); S.jar.setFill(0.33);
    family(S, T, { mom: 'annoyed', lily: 'starry', me: 'annoyed' });
    S.put(S.dad, DAD_K[0], DAD_K[1], 0, OPEN({ head: [-0.15, 0, 0] }), talk(T, 'd2', 'laugh', 'grin'));
    cam(C, T, u, [DAD_K[0] + 0.8, 5.4, DAD_K[1] + 7.4], [DAD_K[0] + 0.7, 5.4, DAD_K[1] + 6.6], [DAD_K[0], 4.9, DAD_K[1]], null, 42, 0.01);
  }, { chip: 'DINO SNORE', hud: () => hud(DAD_N - 2) });
  // 17. ly2 "Ha ha ha ha!": Lily laughs so hard she nearly falls off her seat; a coin plinks into Dad's hand
  const tL2 = ls('ly2') + 0.45;
  add(ls('ly2') - 0.06, 'kitchen', GOLD, (T, t, u, S, C) => {
    S.reset(); S.jar.setFill(0.33);
    family(S, T, { mom: 'smile', lily: 'laugh', me: 'smile', lilyPose: SIT(LAUGH(T, 1.1, { sit: true, armL: [-1.6, 0, -0.5], armR: [-1.6, 0, 0.5] })) });
    S.put(S.dad, DAD_K[0] + 0.3, DAD_K[1], 0.25, { armR: [-1.3, 0, -0.1] }, T > tL2 ? 'starry' : 'grin');
    const h = S.hand(S.dad, 'R');
    coinTo(S, [h[0], h[1] + 0.1, h[2]], tL2, T, { seed: 41, h: 7, fd: 0.45, s: 1.0, spark: 2.6 });
    cam(C, T, u, [LILY_K[0] - 0.8, 4.8, LILY_K[1] + 8.0], [LILY_K[0] - 0.7, 4.7, LILY_K[1] + 7.0], [LILY_K[0] - 0.8, 4.2, LILY_K[1] - 1.0], null, 44, 0.01);
  }, { chip: '+1', hud: (T) => hud(T > tL2 ? DAD_N - 1 : DAD_N - 2, T > tL2) });
  // 18. l07 "Every coin in Dad's jar came from Lily.": the little jar on the shelf; plink, another one in
  const tJ = w('l07', 4) + 0.1;
  add(ls('l07') - 0.1, 'kitchen', HOME, (T, t, u, S, C) => {
    S.reset();
    S.jar.setFill(0.34 + (T > tJ ? 0.01 : 0));
    const top = [SHELF[0], SHELF[1] + S.jar.userData.top, SHELF[2] + 0.5];
    coinTo(S, top, tJ, T, { seed: 51, h: 3.5, fd: 0.35, s: 0.55, spark: 1.6, stay: T < tJ + 0.25 });
    cam(C, T, u, [SHELF[0] + 0.6, SHELF[1] + 1.6, SHELF[2] + 7.0], [SHELF[0] + 0.4, SHELF[1] + 1.4, SHELF[2] + 5.4], [SHELF[0], SHELF[1] + 1.1, SHELF[2] + 0.5], null, 40, 0.006);
  }, { chip: "DAD'S JAR", hud: (T) => hud(T > tJ ? DAD_N : DAD_N - 1, T > tJ) });
  // 19. "He says one laugh is enough. As long as it's hers.": Dad holds Lily on his hip, her arms round his neck
  add(w('l07', 8) - 0.08, 'kitchen', HOME, (T, t, u, S, C) => {
    S.reset(); S.jar.setFill(0.35);
    S.put(S.mom, MOM_K[0], MOM_K[1], 0, SIT(), 'sweet', MOM_Y);
    S.put(S.me, ME_K[0], ME_K[1], 0, SIT(), 'smile', ME_Y);
    const hx = TABLE[0] + 7.6, hz = TABLE[1] - 4.0;
    S.put(S.dad, hx, hz, -0.15, { armR: [0.15, 0, 0.75], armL: [-0.3, 0, 0.1], head: [0.1, 0, -0.22] }, 'sweet');
    S.put(S.lily, hx + 1.55, hz + 0.6, -0.3, { armL: [-1.35, 0, 0.55], armR: [-0.5, 0, -0.2], legL: [-0.6, 0, 0], legR: [-0.3, 0, 0], head: [0, 0, 0.3] }, 'sweetGlow', 1.95);
    cam(C, T, u, [hx + 0.3, 5.0, hz + 8.0], [hx + 0.4, 5.0, hz + 7.0], [hx + 0.7, 4.5, hz + 0.3], null, 40, 0.008);
  }, { chip: 'AS LONG AS IT’S HERS', hud: () => hud(DAD_N) });

  // ===== MISTER STONE =====
  // 20. l08 "Then the whole town got a problem.": a grey house under its own grey cloud; the street goes quiet
  add(ls('l08') - 0.1, 'town', GREY, (T, t, u, S, C) => {
    street(S, STONE_H[0], STONE_H[1] + 6, 1.1);
    walkers(S, T, 12, walkFn(STONE_H[0], ls('l08'), 40, [2, 3]));
    cam(C, T, u, [STONE_H[0] - 4, 6.0, 16], [STONE_H[0] - 2, 5.6, 12], [STONE_H[0], 7.4, STONE_H[1]], null, 48, 0.012);
  }, { chip: 'A PROBLEM' });
  // 21. "Mister Stone.": he opens his door and glares
  add(w('l08', 7) - 0.08, 'town', GREY, (T, t, u, S, C) => {
    street(S, STONE_H[0], STONE_H[1] + 3, 0.8);
    S.put(S.stone, STONE_H[0] + 0.0, STONE_H[1] + 1.6, 0, CROSS(), 'annoyed');
    cam(C, T, u, [STONE_H[0] + 0.6, 4.6, STONE_H[1] + 10.5], [STONE_H[0] + 0.5, 4.8, STONE_H[1] + 8.8], [STONE_H[0], 4.8, STONE_H[1] + 1.6], null, 42, 0.008);
  }, { chip: 'MISTER STONE', hud: () => ({ icon: '😠', text: '0 LAUGHS', pop: false }) });
  // 22. l09 "The grumpiest man in town.": a ball rolls up to him; he stares at it; the kids back away
  add(ls('l09') - 0.1, 'town', GREY, (T, t, u, S, C) => {
    street(S, STONE_H[0], -8, 0.9);
    const t0 = ls('l09');
    S.put(S.stone, STONE_H[0] - 1, NWALK - 0.6, 0.6, CROSS({ head: [0.35, 0, 0] }), 'angry');
    const bk = clamp((T - t0) / 0.9);
    S.ball.visible = true; S.ball.position.set(lerp(STONE_H[0] + 4.5, STONE_H[0] + 0.2, easeOut(bk)), 0.55, lerp(NWALK + 2.6, NWALK + 0.6, easeOut(bk))); S.ball.rotation.set(0, 0, bk * 6);
    S.put(S.pal1, STONE_H[0] + 5.2 + clamp(T - t0 - 0.9) * 1.6, NWALK + 3.4, W + 0.3, { armR: [-1.0, 0, -0.2] }, T > t0 + 0.9 ? 'scared' : 'nervous');
    S.put(S.pal2, STONE_H[0] + 7.0 + clamp(T - t0 - 0.9) * 1.6, NWALK + 4.4, W + 0.5, {}, T > t0 + 0.9 ? 'scared' : 'nervous');
    cam(C, T, u, [STONE_H[0] + 3.4, 4.0, NWALK + 10], [STONE_H[0] + 3.2, 4.0, NWALK + 9], [STONE_H[0] + 1.6, 3.4, NWALK + 0.4], null, 46, 0.01);
  }, { chip: 'THE GRUMPIEST MAN IN TOWN', hud: () => ({ icon: '😠', text: '0 LAUGHS', pop: false }) });
  // 23. "He hasn't laughed in forty years.": close on the frown
  add(w('l09', 5) - 0.08, 'town', GREY, (T, t, u, S, C) => {
    street(S, STONE_H[0], -8, 0.8);
    S.put(S.stone, STONE_H[0] - 1, NWALK - 0.6, 0.15, CROSS(), 'stare');
    cam(C, T, u, [STONE_H[0] - 0.4, 5.3, NWALK + 4.6], [STONE_H[0] - 0.5, 5.3, NWALK + 3.8], [STONE_H[0] - 0.9, 5.2, NWALK - 0.6], null, 40, 0.006);
  }, { chip: '40 YEARS', hud: () => ({ icon: '😠', text: '0 LAUGHS', pop: false }) });

  // ===== THE CONTEST =====
  // 24. l10 "So the mayor made a deal.": the mayor at his podium, the whole town in the square
  add(ls('l10') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    square(S);
    S.podium.visible = true;
    S.put(S.mayor, PODIUM[0], PODIUM[1] + 1.8, N, { armR: [-2.5 + Math.sin(T * 4) * 0.2, 0, -0.3] }, 'proud', STAGE_H);
    audience(S, T, 'idle', null, { look: [PODIUM[0], PODIUM[1]] });
    stoneSit(S, T, 'annoyed');
    cam(C, T, u, [STAGE[0] - 3, 11, 9], [STAGE[0] - 5, 9.6, 13], [PODIUM[0], 6.6, PODIUM[1]], null, 46, 0.012);
  }, { chip: 'THE DEAL' });
  // 25. "Whoever makes Mister Stone laugh": Stone in his armchair, arms folded
  add(w('l10', 6) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    square(S);
    audience(S, T, 'idle', null);
    stoneSit(S, T, 'annoyed');
    cam(C, T, u, [SEAT[0] + 1.0, 5.4, SEAT[1] + 9.5], [SEAT[0] + 0.8, 5.2, SEAT[1] + 8.4], [SEAT[0], 4.0, SEAT[1]], null, 42, 0.008);
  }, { chip: 'MAKE HIM LAUGH' });
  // 26. "wins one million coins.": the prize on the stage; the crowd goes starry-eyed
  add(w('l10', 11) - 0.08, 'town', GOLD, (T, t, u, S, C) => {
    square(S);
    S.podium.visible = true;
    S.put(S.mayor, PODIUM[0], PODIUM[1] + 1.8, N - 0.6, { armR: [-1.6, 0, -0.9] }, 'proud', STAGE_H);
    audience(S, T, 'cheer', 'starry', { look: [PRIZE[0], PRIZE[1]] });
    spark(S, [PRIZE[0] - 1.6, STAGE_H + 6.4, PRIZE[1] - 1], T, w('l10', 13), 4);
    spark(S, [PRIZE[0] + 1.8, STAGE_H + 3.6, PRIZE[1] - 1], T, w('l10', 14), 3, S.burst2);
    cam(C, T, u, [PRIZE[0] - 0.7, 6.6, PRIZE[1] - 23], [PRIZE[0] - 0.4, 6.8, PRIZE[1] - 20], [PRIZE[0] + 0.95, 6.2, PRIZE[1]], null, 46, 0.01);
  }, { chip: 'THE PRIZE', hud: () => hud('1,000,000') });
  // 27. l11 "Everybody tried.": wide, the square from behind the crowd
  add(ls('l11') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    square(S);
    audience(S, T, 'idle', null);
    stoneSit(S, T, 'annoyed');
    S.put(S.nb2, STAGE[0] - 5, 33, N, OPEN(), 'grin', STAGE_H);
    cam(C, T, u, [STAGE[0] - 7, 15, -2], [STAGE[0] - 5, 13.5, 2], [STAGE[0], 4.5, 28], null, 48, 0.012);
  }, { chip: 'EVERYBODY TRIED', hud: () => hud('1,000,000') });
  // 28. "The class clown.": he juggles, grinning, at the front of the stage
  add(w('l11', 2) - 0.06, 'town', DAY, (T, t, u, S, C) => {
    square(S);
    const cx = STAGE[0] - 4, cz = 32.6, ph = T * 7;
    S.put(S.clown, cx, cz, N, { armR: [-1.3 + Math.sin(ph) * 0.35, 0, -0.25], armL: [-1.3 - Math.sin(ph) * 0.35, 0, 0.25], bob: Math.abs(Math.sin(ph)) * 0.08 }, 'hugeGrin', STAGE_H);
    S.balls.forEach((b, i) => { const a = ph + i * (Math.PI * 2 / 3); b.visible = true; b.position.set(cx - Math.cos(a) * 1.2, STAGE_H + 3.7 + Math.abs(Math.sin(a)) * 2.4, cz - 1.1); });
    stoneSit(S, T, 'annoyed');
    cam(C, T, u, [cx - 2.2, 6.4, cz - 11.5], [cx - 1.8, 6.6, cz - 10.2], [cx, 6.6, cz], null, 44, 0.01);
  }, { chip: 'THE CLASS CLOWN' });
  // 29. "A cream pie.": splat, right in his face
  const tPie = w('l11', 7) + 0.05;
  add(w('l11', 5) - 0.06, 'town', DAY, (T, t, u, S, C) => {
    square(S);
    const cx = STAGE[0] + 1.5, cz = 33;
    S.put(S.clown, cx, cz, N, T > tPie ? { armR: [-0.6, 0, -0.9], armL: [-0.6, 0, 0.9] } : { armR: [-0.5, 0, -0.2] }, 'hugeGrin', STAGE_H);
    S.cream.visible = T > tPie;
    if (T < tPie) { const k = clamp((T - (tPie - 0.6)) / 0.6); const f = S.nose(S.clown); S.pie.visible = true; S.pie.position.set(lerp(cx + 14, f[0], k), lerp(f[1] + 1.5, f[1], k) + Math.sin(k * Math.PI) * 1.2, lerp(cz - 3, f[2] - 0.6, k)); S.pie.rotation.set(-Math.PI / 2 + 0.2, 0, -k * 6); }
    spark(S, S.nose(S.clown), T, tPie, 3.6);
    cam(C, T, u, [cx - 0.6, 6.6, cz - 8.4], [cx - 0.5, 6.7, cz - 7.2], [cx, 6.6, cz], null, 42, 0.01);
  }, { chip: 'A CREAM PIE' });
  // 30. "A dog in a tutu.": it dances on its back legs
  add(w('l11', 8) - 0.06, 'town', DAY, (T, t, u, S, C) => {
    square(S);
    const d = S.dog; d.root.visible = true; d.at(STAGE[0] - 4.5, STAGE_H, 32.4, N + Math.sin(T * 3) * 0.5); d.pose({ beg: true, wag: T * 14, head: [0, 0, Math.sin(T * 5) * 0.2], ears: 1, jump: Math.abs(Math.sin(T * 6)) * 0.35 }); d.setFace('happy');
    cam(C, T, u, [STAGE[0] - 5.4, 5.6, 22.0], [STAGE[0] - 5.2, 5.4, 23.0], [STAGE[0] - 4.5, 5.0, 32.4], null, 42, 0.01);
  }, { chip: 'A DOG IN A TUTU' });
  // 31. st1 "No.": Mister Stone, deadpan
  add(ls('st1') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    square(S);
    audience(S, T, 'idle', null);
    stoneSit(S, T, 'stare');
    cam(C, T, u, [SEAT[0] + 0.3, 4.8, SEAT[1] + 5.2], [SEAT[0] + 0.3, 4.8, SEAT[1] + 4.6], [SEAT[0], 4.8, SEAT[1] + 0.35], null, 40, 0.004);
  }, { chip: 'NO.', hud: () => ({ icon: '😠', text: '0 LAUGHS', pop: false }) });

  // ===== DAD STEPS UP =====
  const DADS = onStage(MIC[0], MIC[1] + 1.35);
  // 32. l12 "Then my dad stepped up.": he climbs the steps to the mic, waving
  add(ls('l12') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    square(S);
    const t0 = ls('l12'), k = clamp((T - t0) / 1.0);
    const x = lerp(STAGE[0] - 6, DADS[0], easeOut(k)), z = lerp(31.5, DADS[2], k);
    S.put(S.dad, x, z, N + 0.4 - k * 0.4, k < 1 ? walkP(T, 9, 0.55, { armR: [-2.6 + Math.sin(T * 8) * 0.3, 0, -0.3] }) : { armR: [-2.6 + Math.sin(T * 8) * 0.3, 0, -0.3] }, 'grin', STAGE_H);
    audience(S, T, 'idle', 'nervous');
    stoneSit(S, T, 'annoyed');
    cam(C, T, u, [STAGE[0] + 3.5, 6.6, 17], [STAGE[0] + 2.5, 6.4, 19], [STAGE[0] - 1, 6.0, 32], null, 44, 0.01);
  }, { chip: 'DAD' });
  // 33. l13 "Dad, no.": me in the front row, a facepalm; Lily cheering
  add(ls('l13') - 0.08, 'town', DAY, (T, t, u, S, C) => {
    square(S);
    S.put(S.me, MES[0], MES[1], -0.1, { armR: [-2.45, 0.0, -0.85], head: [0.3, 0, 0] }, 'shut');
    S.put(S.lily, LS[0], LS[1], 0.2, { armR: [-2.9 + Math.sin(T * 9) * 0.2, 0, -0.3], armL: [-2.9 - Math.sin(T * 9) * 0.2, 0, 0.3] }, 'starry');
    stoneSit(S, T, 'annoyed');
    cam(C, T, u, [MES[0] - 1.0, 4.0, MES[1] + 8.4], [MES[0] - 0.9, 4.0, MES[1] + 7.6], [MES[0] - 1.4, 3.4, MES[1] + 0.4], null, 44, 0.008);
  }, { chip: 'DAD, NO.' });
  // 34. d3 "Why did the scarecrow win an award?": Dad at the mic
  add(ls('d3') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    square(S);
    S.put(S.dad, DADS[0], DADS[2], N, { armR: [-1.2 + Math.sin(T * 6) * 0.15, 0, -0.4], armL: [-1.4, 0.4, 0.2] }, talk(T, 'd3', 'laugh', 'grin'), STAGE_H);
    cam(C, T, u, [DADS[0] - 4.6, 6.2, DADS[2] - 7.6], [DADS[0] - 4.0, 6.3, DADS[2] - 6.6], [DADS[0], 6.5, DADS[2]], null, 42, 0.01);
  }, { chip: 'DAD JOKE #3' });
  // 35. "Because he was outstanding in his field!": arms wide, wink
  add(w('d3', 7) - 0.06, 'town', DAY, (T, t, u, S, C) => {
    square(S);
    const done = T > w('d3', 13) + 0.35;
    S.put(S.dad, DADS[0], DADS[2], N, done ? GUNS(T) : OPEN(), done ? 'winkGrin' : talk(T, 'd3', 'laugh', 'grin'), STAGE_H);
    audience(S, T, 'idle', 'stare');
    cam(C, T, u, [DADS[0] + 6.0, 5.6, DADS[2] - 12.5], [DADS[0] + 5.2, 5.8, DADS[2] - 11], [DADS[0], 6.0, DADS[2]], null, 44, 0.01);
  }, { chip: 'OUTSTANDING IN HIS FIELD' });
  // 36. l14 "Silence.": the whole square, staring; a tumbleweed rolls across the stage
  add(ls('l14') - 0.1, 'town', GREY, (T, t, u, S, C) => {
    square(S);
    const t0 = ls('l14');
    S.put(S.dad, DADS[0], DADS[2], N, GUNS(T, { armR: [-1.45, 0.2, -0.35] }), 'grin', STAGE_H);
    audience(S, T, 'idle', 'stare');
    stoneSit(S, T, 'stare');
    const tx = lerp(STAGE[0] - 9, STAGE[0] + 9, clamp((T - t0 + 0.1) / (w('l14', 1) - t0 + 0.1)));
    S.tumble.visible = true; S.tumble.position.set(tx, STAGE_H + 1.1 + Math.abs(Math.sin(T * 5)) * 0.6, 31.2); S.tumble.rotation.set(0, 0, -tx * 0.9);
    cam(C, T, u, [STAGE[0] + 2, 9.5, 0], [STAGE[0] + 1, 9, 2], [STAGE[0], 4.5, 26], null, 48, 0.01);
  }, { chip: 'SILENCE', hud: () => hud(0) });
  // 37. "The worst silence in history.": Dad, still grinning, sweating; a single cricket
  add(w('l14', 1) - 0.06, 'town', GREY, (T, t, u, S, C) => {
    square(S);
    S.put(S.dad, DADS[0], DADS[2], N, { armR: [-0.35, 0, -0.15], armL: [-0.35, 0, 0.15], head: [0.05, 0, 0] }, 'nervous', STAGE_H);
    cam(C, T, u, [DADS[0] + 1.6, 7.6, DADS[2] - 5.4], [DADS[0] + 1.4, 7.6, DADS[2] - 4.6], [DADS[0], 7.0, DADS[2]], null, 40, 0.004);
  }, { chip: 'THE WORST SILENCE IN HISTORY', hud: () => hud(0) });

  // ===== LILY =====
  // 38. l15 "Then Lily laughed so hard,": she bursts; "milk came out of her nose": a spray of milk
  const tMilk = w('l15', 5) - 0.02;
  add(ls('l15') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    square(S);
    const tb = w('l15', 1) + 0.2;
    S.carton.visible = true;
    S.put(S.lily, LS[0], LS[1], 0.0, T > tb ? LAUGH(T, 1.2, { armL: [-1.3, 0, -0.2], armR: [-0.6, 0, 0.5] }) : { armL: [-2.3, 0, -0.35] }, T > tb ? 'laugh' : 'chew');
    const n = S.nose(S.lily);
    S.spray(n, [0.15, 0.35, 0.95], T, tMilk, 1.6, { speed: 7, seed: 5 });
    S.put(S.me, MES[0], MES[1], 0.1, {}, T > tMilk + 0.2 ? 'shock' : 'neutral');
    stoneSit(S, T, 'stare');
    audience(S, T, 'idle', 'stare', { look: [LS[0], LS[1]] });
    cam(C, T, u, [LS[0] - 2.4, 3.8, LS[1] + 6.6], [LS[0] - 2.0, 3.6, LS[1] + 5.8], [LS[0] - 0.2, 3.0, LS[1]], null, 44, 0.008);
  }, { chip: 'LILY', hud: () => hud(0) });
  // 39. ly3 "Ha ha ha ha ha!": Lily in stitches; everybody turns to look
  add(ls('ly3') - 0.06, 'town', DAY, (T, t, u, S, C) => {
    square(S);
    S.carton.visible = true;
    S.put(S.lily, LS[0], LS[1], -0.2, LAUGH(T, 1.4, { armL: [-1.3, 0, -0.2], armR: [-0.6, 0, 0.5] }), 'laugh');
    S.spray(S.nose(S.lily), [0.1, 0.3, 0.95], T, ls('ly3') - 0.6, 1.0, { speed: 6, seed: 6 });
    S.put(S.me, MES[0], MES[1], -0.4, {}, 'shock');
    S.put(S.mom, MOMS[0], MOMS[1], -0.5, { armR: [-2.0, 0, 0.4] }, 'gasp');
    stoneSit(S, T, 'stare');
    audience(S, T, 'gasp', 'shock', { look: [LS[0], LS[1]] });
    cam(C, T, u, [LS[0] + 1.5, 3.4, LS[1] + 9], [LS[0] + 1.0, 3.6, LS[1] + 7.6], [LS[0] + 0.5, 3.2, LS[1]], null, 46, 0.01);
  }, { chip: 'HA HA HA HA HA', hud: () => hud(0) });
  // 40. l16 "And Mister Stone...": a slow push in; his moustache twitches
  add(ls('l16') - 0.08, 'town', DAY, (T, t, u, S, C) => {
    square(S);
    const tw = Math.sin(T * 26) * 0.04 * clamp((T - ls('l16') - 0.4) / 0.6);
    stoneSit(S, T, T > w('l16', 2) + 0.15 ? 'smirk' : 'stare', { head: [0, tw * 2, tw] });
    cam(C, T, u, [SEAT[0] + 0.4, 4.9, SEAT[1] + 6.4], [SEAT[0] + 0.3, 4.85, SEAT[1] + 4.6], [SEAT[0], 4.8, SEAT[1] + 0.35], null, 40, 0.003);
  }, { chip: 'MISTER STONE…' });
  // 41. st2 "Heh. Heh heh.": a little shake; "Ha ha ha ha ha!": he throws his head back and roars
  const tRoar = w('st2', 3) - 0.05;
  add(ls('st2') - 0.08, 'town', GOLD, (T, t, u, S, C) => {
    square(S);
    const roar = T > tRoar;
    const kk = roar ? 1.3 : 0.35;
    S.put(S.stone, SEAT[0], SEAT[1] + 0.35, 0, SIT({ armL: roar ? [-0.6, 0, -0.8] : [-1.45, 0, -1.15], armR: roar ? [-1.2, 0, 0.6] : [-1.45, 0, 1.15], lean: roar ? -0.3 + Math.sin(T * 16) * 0.08 : Math.sin(T * 14) * 0.03, head: [roar ? -0.35 : -0.05, 0, Math.sin(T * 9) * 0.06 * kk] }), roar ? 'laugh' : 'smile', STONE_Y + Math.abs(Math.sin(T * 16)) * 0.1 * kk);
    S.put(S.lily, LS[0], LS[1], -0.3, LAUGH(T, 1.0), 'laugh');
    audience(S, T, roar ? 'gasp' : 'idle', roar ? 'shock' : 'stare', { look: [SEAT[0], SEAT[1]] });
    spark(S, [SEAT[0], 6.6, SEAT[1] + 1], T, tRoar, 5);
    cam(C, T, u, [SEAT[0] + 0.8, 5.8, SEAT[1] + 11.5], [SEAT[0] + 0.6, 6.0, SEAT[1] + 10.2], [SEAT[0] + 0.3, 4.6, SEAT[1] + 0.4], null, 46, roar ? 0.03 : 0.008);
  }, { chip: 'HE LAUGHED!', hud: (T) => (T > tRoar ? { icon: '😂', text: '1 LAUGH', pop: true } : { icon: '😠', text: '0 LAUGHS', pop: false }) });
  // 42. l17 "laughed for the first time in forty years.": the whole square cheers
  add(ls('l17') - 0.1, 'town', GOLD, (T, t, u, S, C) => {
    square(S);
    S.put(S.stone, SEAT[0], SEAT[1] + 0.35, 0, SIT(LAUGH(T, 1.0, { sit: true })), 'laugh', STONE_Y);
    S.put(S.lily, LS[0], LS[1], -0.3, LAUGH(T + 0.3, 1.0), 'laugh');
    S.put(S.me, MES[0], MES[1], 0, { armR: [-2.9, 0, -0.3], armL: [-2.9, 0, 0.3] }, 'starry');
    S.put(S.mom, MOMS[0], MOMS[1], 0, { armR: [-2.9, 0, -0.3], armL: [-2.9, 0, 0.3] }, 'happy');
    audience(S, T, 'cheer', 'happy');
    cam(C, T, u, [STAGE[0] + 1, 8, 31], [STAGE[0] + 0.5, 8.5, 29.5], [STAGE[0] + 2, 3.0, 14], null, 50, 0.012);
  }, { chip: 'FIRST TIME IN 40 YEARS' });
  // 43. "Not at Dad's joke.": Dad on stage, finger guns, frozen
  add(w('l17', 8) - 0.06, 'town', DAY, (T, t, u, S, C) => {
    square(S);
    S.put(S.dad, DADS[0], DADS[2], N, { armR: [-0.9, 0, -0.1], armL: [-0.9, 0, 0.1], head: [0.1, 0, 0] }, 'nervous', STAGE_H);
    audience(S, T, 'point', 'laugh', { look: [LS[0], LS[1]] });
    cam(C, T, u, [DADS[0] + 6.5, 6.2, DADS[2] - 10.5], [DADS[0] + 5.8, 6.2, DADS[2] - 9.5], [DADS[0] + 0.8, 5.2, DADS[2] - 1], null, 46, 0.004);
  }, { chip: 'NOT AT DAD', hud: () => hud(0) });
  // 44. "At Lily.": Stone points at Lily; both of them laughing
  add(w('l17', 12) - 0.06, 'town', GOLD, (T, t, u, S, C) => {
    square(S);
    S.put(S.stone, SEAT[0], SEAT[1] + 0.35, 0.5, SIT({ armR: [-1.6, 0, -0.1], armL: [-0.5, 0, -0.5], lean: -0.1 + Math.sin(T * 15) * 0.05 }), 'laugh', STONE_Y);
    S.put(S.lily, LS[0], LS[1], -0.6, LAUGH(T, 1.0), 'laugh');
    cam(C, T, u, [SEAT[0] + 1.8, 5.0, SEAT[1] + 12.5], [SEAT[0] + 1.8, 4.8, SEAT[1] + 11.5], [SEAT[0] + 1.8, 3.4, SEAT[1] + 0.6], null, 44, 0.008);
  }, { chip: 'AT LILY' });

  // ===== A MILLION COINS =====
  const t18 = ls('l18'), tFall = w('l18', 4) - 0.25, tEnd = le('l18') + 0.2;
  const heapK = (T) => easeOut(clamp((T - tFall) / (tEnd - tFall + 0.6)));
  const HEAP = [LS[0], LS[1] + 0.5];
  const heap = (S, T) => { const k = heapK(T); S.setHeap(HEAP[0], HEAP[1], 0.5 + k * 10, 0.2 + k * 6.2); return k; };
  // 45. "So the million coins": the sky over the square turns to gold
  add(t18 - 0.1, 'town', GOLD, (T, t, u, S, C) => {
    square(S);
    S.coin.rain([HEAP[0], HEAP[1]], 6, 420, t18 - 0.4, t18 + 3.2, T, { seed: 61, h: 60, fd: 1.5, s: 1.3, ground: () => 0 });
    cam(C, T, u, [LS[0] - 3, 3.0, LS[1] + 10], [LS[0] - 2.6, 3.0, LS[1] + 9.5], [LS[0] - 1, 26, LS[1] - 4], [LS[0] - 1, 34, LS[1] - 6], 58, 0.02);
  }, { chip: '1,000,000 COINS', hud: (T) => hud(fmt(count(T, t18, t18 + 1.6, 0, 120000)), true) });
  // 46. "fell on Lily.": a mountain of coins grows under her; she rides it up, laughing; Stone gets buried to his chest
  add(w('l18', 4) - 0.08, 'town', GOLD, (T, t, u, S, C) => {
    square(S);
    const k = heap(S, T);
    S.put(S.lily, HEAP[0], HEAP[1], -0.2, LAUGH(T, 1.0, { armR: [-2.9, 0, -0.4], armL: [-2.9, 0, 0.4] }), 'laugh', S.heapY(HEAP[0], HEAP[1]) - 0.05);
    S.put(S.stone, SEAT[0], SEAT[1] + 0.35, 0.4, SIT(LAUGH(T, 0.8, { sit: true })), 'laugh', STONE_Y + Math.max(0, S.heapY(SEAT[0], SEAT[1]) - 1.6) * 0.3);
    S.put(S.me, MES[0] + 1.5, MES[1] - 0.5, -0.3, { armR: [-2.9, 0, -0.3], armL: [-2.9, 0, 0.3] }, 'starry', Math.max(0, S.heapY(MES[0] + 1.5, MES[1] - 0.5) - 1.0));
    audience(S, T, 'cheer', 'starry', { look: [HEAP[0], HEAP[1]] });
    S.coin.rain([HEAP[0], HEAP[1]], 9, 700, tFall - 0.4, tEnd + 1.6, T, { seed: 62, h: 40, fd: 1.1, s: 1.3, ground: (x, z) => S.heapY(x, z), stay: true, life: 0.5 });
    S.coin.scatter(HEAP[0], 0, HEAP[1], 0.5 + k * 10, 0.2 + k * 6.2, 220, { seed: 63, s: 1.25 });
    spark(S, [HEAP[0], S.heapY(HEAP[0], HEAP[1]) + 3.4, HEAP[1]], T, w('l18', 6), 6);
    cam(C, T, u, [HEAP[0] - 2.4, 8.5, HEAP[1] + 12.5], [HEAP[0] - 3.0, 13.5, HEAP[1] + 15], [HEAP[0], 3.4 + k * 4.5, HEAP[1]], null, 52, 0.014);
  }, { chip: 'ALL ON LILY', hud: (T) => hud(fmt(count(T, ls('l18') + 0.2, le('l18'), 120000, MILLION)), true) });
  // 47. l19 "And do you know what she did with them?": Lily on top of her mountain, a wink at us
  add(ls('l19') - 0.1, 'town', GOLD, (T, t, u, S, C) => {
    square(S);
    S.setHeap(HEAP[0], HEAP[1], 10.5, 6.4);
    S.coin.scatter(HEAP[0], 0, HEAP[1], 10.5, 6.4, 260, { seed: 63, s: 1.25 });
    const ty = S.heapY(HEAP[0], HEAP[1]);
    S.put(S.lily, HEAP[0], HEAP[1], 0.1, { armR: [-2.3, 0, -0.1], armL: [-0.4, 0, 0.3] }, T > w('l19', 3) ? 'winkGrin' : 'happy', ty - 0.05);
    audience(S, T, 'cheer', 'happy', { look: [HEAP[0], HEAP[1]] });
    cam(C, T, u, [HEAP[0] + 1.5, ty + 3.6, HEAP[1] + 8.5], [HEAP[0] + 1.2, ty + 3.2, HEAP[1] + 7.4], [HEAP[0], ty + 2.0, HEAP[1]], null, 44, 0.008);
  }, { chip: 'LILY: 1,000,000', hud: () => hud('1,000,000') });
  // 48. "She put every single one in Dad's jar.": back home, his little jar on the sidewalk; she drops them in, handful after handful; it overflows
  const tDrop0 = w('l19', 9);
  add(w('l19', 9) - 0.08, 'town', GOLD, (T, t, u, S, C) => {
    street(S, DH[0], DH[1], 0.8);
    const jx = DH[0] + 1.6, jz = DH[1] + 1.4, k = clamp((T - tDrop0) / 1.6);
    S.jarSmall.visible = true; S.jarSmall.position.set(jx, 0, jz); S.jarSmall.setFill(lerp(0.35, 1.0, k));
    const over = clamp((T - tDrop0 - 1.5) / 1.4);
    S.setHeap(jx, jz, 0.9 + over * 1.6, over * 0.9);
    S.put(S.dad, DH[0] - 0.4, DH[1] - 0.6, 0.5, over > 0 ? { armR: [-0.7, 0, 1.25], armL: [-0.7, 0, -1.25] } : { armR: [-0.4, 0, -0.2] }, over > 0.2 ? 'shock' : 'happy');
    S.put(S.lily, jx + 1.25, jz + 0.5, W + 0.85, { armR: [-2.0 + Math.sin(T * 12) * 0.35, 0, 0.35], armL: [-2.0 - Math.sin(T * 12) * 0.35, 0, -0.35] }, 'happy');
    const top = S.jarSmall.userData.top;
    for (let i = 0; i < 34; i++) { const tl = tDrop0 + 0.1 + i * 0.075; S.coin.fall([jx + Math.sin(i * 2.3) * 0.35, top, jz + Math.cos(i * 1.7) * 0.3], tl, T, { h: 1.4, fd: 0.22, seed: 700 + i, s: 0.55, stay: false, drift: 0.9 }); }
    if (over > 0) { S.coin.splash([jx, 2.3, jz], T, tDrop0 + 1.5, 40, { seed: 72, up: 3, out: 2.4, g: 18, s: 0.6, ground: 0 }); S.coin.scatter(jx, 0, jz, 0.9 + over * 1.6, over * 0.9, Math.floor(over * 40), { seed: 73, s: 0.6 }); }
    cam(C, T, u, [jx - 0.3, 4.6, jz + 12.5], [jx - 0.2, 4.5, jz + 11.5], [jx - 0.4, 3.4, jz - 0.4], null, 48, 0.01);
  }, { chip: "INTO DAD'S JAR", hud: (T) => hud(fmt(count(T, tDrop0, le('l19'), DAD_N, DAD_N + 400)), true) });
  // 49. l20 "Well.": Dad, buried to the waist in coins; "Dad's new jar.": the camera rises: a jar as big as a house
  add(ls('l20') - 0.1, 'town', GOLD, (T, t, u, S, C) => {
    street(S, JAR[0] - 8, JAR[1] + 10, 1.4);
    S.bigJar.visible = true; S.bigJar.setFill(0.97);
    S.put(S.dad, JAR[0] - 9.5, JAR[1] + 12.0, 0.5, { armR: [-2.9, 0, -0.2], head: [-0.4, 0, 0] }, 'starry');
    S.put(S.lily, JAR[0] - 7.4, JAR[1] + 12.6, 0.2, { armR: [-2.9, 0, -0.3], armL: [-2.9, 0, 0.3] }, 'laugh');
    S.coin.scatter(JAR[0], JAR_HT * 0.97, JAR[1], JAR_R * 0.92, 1.8, 120, { seed: 81, s: 1.2 });
    cam(C, T, u, [JAR[0] - 12, 3.0, JAR[1] + 24], [JAR[0] - 14, 7.5, JAR[1] + 34], [JAR[0] - 8, 4.4, JAR[1] + 12], [JAR[0] - 2, 10, JAR[1]], 50, 0.012);
  }, { chip: "DAD'S NEW JAR", hud: () => hud('1,000,047') });

  // ===== EVER SINCE =====
  // 50. l21 "Dad is still the worst comedian in town.": sunset; he tells a joke to a passer-by, who just walks on
  add(ls('l21') - 0.1, 'town', SUN, (T, t, u, S, C) => {
    street(S, DH[0] + 6, DH[1] + 4, 1.4, 0.8);
    S.bigJar.visible = true; S.bigJar.setFill(0.97);
    const t0 = ls('l21');
    S.put(S.dad, DH[0], DH[1] + 1.5, 0.9, { armR: [-1.3 + Math.sin(T * 6) * 0.2, 0, -0.4] }, talk(T, 'l21', 'grin', 'grin'));
    S.put(S.nb1, DH[0] + 3.2 + (T - t0) * 2.4, NWALK - 1.6, E, walkP(T), 'annoyed');
    cam(C, T, u, [DH[0] + 1.4, 4.8, DH[1] + 12.5], [DH[0] + 1.5, 4.8, DH[1] + 11.5], [DH[0] + 0.8, 4.2, DH[1] + 1], null, 46, 0.01);
  }, { chip: 'STILL THE WORST', hud: () => hud('1,000,047') });
  // 51. "But he's the richest.": Dad leaning on the giant jar like a car he just bought
  add(w('l21', 8) - 0.08, 'town', SUN, (T, t, u, S, C) => {
    street(S, JAR[0], JAR[1] + 6, 1.0, 0.8);
    S.bigJar.visible = true; S.bigJar.setFill(0.97);
    S.put(S.dad, JAR[0] - 5.2, JAR[1] + 4.6, -0.4, CROSS({ lean: -0.08 }), 'proud');
    cam(C, T, u, [JAR[0] - 10.5, 4.6, JAR[1] + 16.5], [JAR[0] - 10.8, 4.7, JAR[1] + 15.5], [JAR[0] - 4.8, 6.6, JAR[1] + 4], null, 54, 0.01);
  }, { chip: 'THE RICHEST', hud: () => hud('1,000,047') });
  // 52. d4 "Why don't skeletons ever fight?": the family on the lawn at sunset; Mom and I groan; Mister Stone stops on the sidewalk
  const famLawn = (S, T, { dad = null, lily = null, me = 'annoyed', mom = 'annoyed', stone = 'smile' } = {}) => {
    S.put(S.mom, DH[0] - 3.4, DH[1] + 0.6, 0.35, { armR: [-2.4, 0, -0.6], head: [0, 0, 0.15] }, mom);
    S.put(S.me, DH[0] + 4.4, DH[1] + 0.6, -0.5, {}, me);
    S.put(S.stone, DH[0] + 8.8, NWALK - 0.2, -1.0, CROSS(), stone);
  };
  add(ls('d4') - 0.1, 'town', SUN, (T, t, u, S, C) => {
    street(S, DH[0], DH[1] + 3, 1.2, 0.85);
    S.bigJar.visible = true; S.bigJar.setFill(0.97);
    S.put(S.dad, DH[0], DH[1], 0.15, { armR: [-1.3 + Math.sin(T * 6) * 0.2, 0, -0.4], armL: [-0.4, 0, 0.2] }, talk(T, 'd4', 'laugh', 'grin'));
    S.put(S.lily, DH[0] + 1.8, DH[1] + 1.6, -0.6, {}, 'starry');
    famLawn(S, T, { stone: 'neutral' });
    cam(C, T, u, [DH[0] + 1.0, 5.0, DH[1] + 17], [DH[0] + 0.9, 4.8, DH[1] + 15.6], [DH[0] + 1.4, 3.6, DH[1] + 0.8], null, 46, 0.01);
  }, { chip: 'DAD JOKE #4', hud: () => hud('1,000,047') });
  // 53. "They don't have the guts!": Dad's arms out
  add(w('d4', 5) - 0.06, 'town', SUN, (T, t, u, S, C) => {
    street(S, DH[0], DH[1] + 3, 1.0, 0.85);
    S.bigJar.visible = true; S.bigJar.setFill(0.97);
    S.put(S.dad, DH[0], DH[1], 0.4, OPEN(), talk(T, 'd4', 'laugh', 'grin'));
    cam(C, T, u, [DH[0] + 2.8, 5.0, DH[1] + 6.6], [DH[0] + 2.5, 5.0, DH[1] + 5.8], [DH[0], 4.6, DH[1]], null, 42, 0.008);
  }, { chip: 'NO GUTS', hud: () => hud('1,000,047') });
  // 54. l22 "And Lily still laughs at every single one.": Lily laughing; Mister Stone chuckles too; a coin drops from the sunset into the giant jar
  const tLast = w('l22', 5);
  add(ls('l22') - 0.1, 'town', SUN, (T, t, u, S, C) => {
    street(S, DH[0], DH[1] + 3, 1.3, 0.9);
    S.bigJar.visible = true; S.bigJar.setFill(0.97);
    S.put(S.dad, DH[0], DH[1], 0.3, { armR: [-0.5, 0, -0.6], armL: [-0.5, 0, 0.6] }, 'happy');
    S.put(S.lily, DH[0] + 1.8, DH[1] + 1.6, -0.3, LAUGH(T, 1.2), 'laugh');
    famLawn(S, T, { me: 'smile', mom: 'smile', stone: T > tLast ? 'laugh' : 'smile' });
    const tp = [JAR[0] + 1, JAR_HT * 0.97 + 1.6, JAR[1] + 1];
    coinTo(S, tp, tLast, T, { seed: 91, h: 24, fd: 0.9, s: 1.4, spark: 4 });
    S.coin.scatter(JAR[0], JAR_HT * 0.97, JAR[1], JAR_R * 0.92, 1.8, 120, { seed: 81, s: 1.2 });
    cam(C, T, u, [DH[0] - 2.5, 4.4, DH[1] + 17], [DH[0] - 3.0, 4.6, DH[1] + 18.5], [DH[0] + 10, 9.5, DH[1] - 14], [DH[0] + 10.5, 10, DH[1] - 15], 52, 0.01);
  }, { chip: 'EVERY SINGLE ONE', hud: (T) => hud(T > tLast ? '1,000,048' : '1,000,047', T > tLast) });
  // 55. ly4 "Ha ha ha ha!": Lily up on Dad's shoulders, laughing; Dad laughing; end
  add(ls('ly4') - 0.06, 'town', SUN, (T, t, u, S, C) => {
    street(S, DH[0], DH[1] + 3, 1.0, 0.9);
    S.bigJar.visible = true; S.bigJar.setFill(0.97);
    S.put(S.dad, DH[0], DH[1], 0.25, { armR: [-1.6, 0, 0.35], armL: [-1.6, 0, -0.35], head: [-0.1, 0, 0] }, 'laugh');
    const ht = S.headTop(S.dad);
    S.put(S.lily, ht[0] - Math.sin(0.25) * 0.75, ht[2] - Math.cos(0.25) * 0.75, 0.25, LAUGH(T, 0.8, { armR: [-2.75, 0, 0.55], armL: [-2.75, 0, -0.55], legL: [-1.45, 0, -0.55], legR: [-1.45, 0, 0.55] }), 'laugh', ht[1] - 1.14);
    S.coin.rain([DH[0] + 0.5, DH[1] + 1.5], 2.8, 10, ls('ly4') + 0.2, D - 0.6, T, { seed: 99, h: 20, fd: 0.8, s: 1.2 });
    cam(C, T, u, [DH[0] + 1.6, 6.2, DH[1] + 13.5], [DH[0] + 1.4, 6.8, DH[1] + 15.5], [DH[0] + 0.3, 6.4, DH[1]], null, 46, 0.01);
  }, { chip: '1 LAUGH IS ENOUGH', hud: () => hud('1,000,048') });

  shots.sort((a, b) => a.start - b.start);
  return { shots };
}
