// Shot list for "In This Town - The Balloon Brother" (Part 21). Bright Roblox style, cuts every 1–3 s,
// with label chips and a balloon counter (🎈), like the "1 LIKE = 1 BALLOON" reference clip.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeTown, makeRoom, NWALK, SWALK, MY_H, MAILBOX, TREE, WT, WT_TOP, WT_DECK, GMA_H, CHAIR, SCHOOL, BLEACH, PHOTO, SEAT,
  ROOM, ROOM_H, BED } from './sets.js';

export const makers = { town: () => makeTown(), room: () => makeRoom() };
export const captionStyle = { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.35,
  emoji: { balloon: '🎈', balloons: '🎈', compliment: '💬', mayor: '🎩', boots: '🥾', grandma: '👵', cookies: '🍪', mom: '👩', max: '👶', hat: '🧢',
    shoes: '👟', kite: '🪁', mailbox: '📬', cheese: '📸', rocket: '🚀', tree: '🌳', roof: '🏠', stink: '🤢', pop: '💥', pops: '💥', mine: '💛', flying: '☁️' } };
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
  const shots = [];
  const add = (start, set, fx, run, extra = {}) => shots.push({ start, set, fx, run, ...extra });

  const DAY = { exposure: 1.02, bloom: [0.4, 0.5, 0.85], vignette: 0.2, sat: 1.18 };
  const GOLD = { exposure: 1.02, bloom: [0.45, 0.5, 0.84], vignette: 0.26, sat: 1.22 };
  const SUN = { exposure: 1.02, bloom: [0.5, 0.55, 0.82], vignette: 0.3, sat: 1.25 };
  const FLASH = { exposure: 1.06, bloom: [0.45, 0.5, 0.85], vignette: 0.42, sat: 0.7, sepia: 0.42 };
  const NIGHT = { exposure: 0.96, bloom: [0.45, 0.5, 0.86], vignette: 0.34, sat: 1.15 };

  // ---------- helpers ----------
  const E = Math.PI / 2, W = -Math.PI / 2, N = Math.PI;    // facing east (+x) / west (-x) / north (-z)
  const street = (S, x, z, k = 1, mood = 0, y = 0) => { S.reset(); S.setMood(mood); S.light(x, z, k, y); };
  const walkP = (T, rate = 8, amp = 0.55, x = {}) => ({ walk: T * rate, walkAmp: amp, ...x });
  const SIT = (x = {}) => ({ sit: true, armL: [-0.55, 0, 0.12], armR: [-0.55, 0, -0.12], ...x });
  const HOLD = { armR: [-0.95, 0, 0.12] };                  // holding a balloon string out in front
  const UPR = (x = {}) => ({ armR: [-2.9, 0, 0.12], ...x }); // holding the strings straight up
  const HANG = (T, x = {}) => ({ armR: [-3.0, 0, 0.05], armL: [-0.25, 0, -0.35 - Math.sin(T * 2.1) * 0.08], legL: [0.18 + Math.sin(T * 2.3) * 0.12, 0, 0], legR: [-0.08 - Math.sin(T * 2.3 + 1) * 0.12, 0, 0], ...x });
  const fmt = (n) => Math.round(n).toLocaleString('en-US');
  const count = (T, t0, t1, a, b) => lerp(a, b, easeOut(clamp((T - t0) / (t1 - t0))));
  const hud = (txt, pop = false) => ({ icon: '🎈', text: String(txt), pop });
  const spark = (S, p, T, t0, size = 3) => { const k = (T - t0) / 0.45; if (k >= 0 && k < 1) S.burst(p, size * (0.6 + k), (1 - k) * 0.95, k * 2); };
  // a person holding n balloons in the right hand (they appear at appear(i), pop at pop(i)); returns the bunch centre
  const holding = (S, c, n, T, opts = {}) => { const A = S.hand(c, 'R'); return S.bal.bunch(A, n, T, { seed: opts.seed ?? 3, s: 0.62 * (c.o.scale ?? 1) / 0.86, len: 3.3 * (c.o.scale ?? 1) / 0.86, ...opts }); };
  // Max floating, hanging from his balloons: root at (x, y, z)
  const maxFloat = (S, x, y, z, ry, n, T, face = 'happy', opts = {}, pose = {}) => {
    S.put(S.max, x, z, ry, HANG(T, pose), face, y);
    return holding(S, S.max, n, T, { s: 0.6, len: 3.0, ...opts });
  };
  // walkers on the street: lanes on both sidewalks and the road edges, moving east or west
  const lanes = [NWALK - 1.2, NWALK + 1.0, SWALK - 1.0, SWALK + 1.2];
  const walkFn = (x0, t0, spread = 70, only = [0, 1, 2, 3]) => (p, T) => {
    const lane = only[p.i % only.length], dir = lane % 2 ? -1 : 1;
    const x = x0 - spread / 2 + ((p.i * 37) % spread) + dir * 2.4 * (T - t0) + Math.sin(p.ph * 9) * 1.2;
    return [x, lanes[lane] + Math.sin(p.ph * 5) * 0.4, dir > 0 ? E : W];
  };
  const walkers = (S, T, n, fn, { offset = 0, maxN = 3 } = {}) => {
    for (const p of S.fol.people) if (p.i >= offset && p.i < offset + n) p.s = (p.s0 ??= p.s) * (0.82 + (p.i % 5) * 0.06);
    S.fol.update(T, { mode: 'walk', walk: fn, keep: (p) => p.i >= offset && p.i < offset + n });
    S.crowdBalloons(S.fol, T, n, { offset, maxN, walkFn: fn });
  };

  // Max's balloon count through the story
  const MAX0 = 6, LUNCH_N = 40, BIG = 300;

  // ===== THE RULE =====
  // 1. "In this town, every compliment you get turns into a real balloon.": down through the balloons to the street
  add(0, 'town', DAY, (T, t, u, S, C) => {
    street(S, 12, -4, 1.4);
    walkers(S, T, 84, walkFn(26, 0, 60));
    cam(C, T, u, [-10, 26, 0], [-6, 6.6, -2.0], [12, 18, -5], [14, 4.4, -8.0], 50, 0.02, (x) => easeOut(x));
  }, { chip: '1 COMPLIMENT = 1 BALLOON' });
  // 2. w1 "Nice shoes!": a lady points at a kid's sneakers; pop, a second balloon
  const K1 = [66, NWALK - 0.4];
  add(ls('w1') - 0.12, 'town', DAY, (T, t, u, S, C) => {
    street(S, K1[0], K1[1], 0.8);
    const tA = le('w1') - 0.05;
    S.put(S.kid1, K1[0], K1[1], E - 0.5, HOLD, T > tA ? 'starry' : 'happy');
    S.put(S.lady, K1[0] + 3.4, K1[1] + 0.4, W + 0.5, { armR: [-0.9 + Math.sin(T * 5) * 0.05, 0, 0.25], lean: 0.2, head: [0.35, 0, 0] }, 'smile');
    const c = holding(S, S.kid1, 2, T, { seed: 11, appear: (i) => (i === 1 ? tA : -1e9) });
    spark(S, c, T, tA, 3.4);
    walkers(S, T, 20, walkFn(K1[0], ls('w1'), 60), { offset: 100 });
    cam(C, T, u, [K1[0] + 1.9, 4.0, K1[1] + 14.5], [K1[0] + 1.7, 4.2, K1[1] + 13.6], [K1[0] + 1.7, 4.4, K1[1]], null, 42, 0.012);
  }, { chip: 'NICE SHOES!', hud: (T) => hud(T > le('w1') - 0.05 ? 2 : 1, T > le('w1') - 0.05) });
  // 3. "Say something mean, and one pops.": a mean kid sneers; pop
  add(ls('l02') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, K1[0], K1[1], 0.8);
    const tP = w('l02', 5) + 0.05;
    S.put(S.kid1, K1[0], K1[1], E - 0.45, HOLD, T > tP ? 'shock' : 'happy');
    S.put(S.mean, K1[0] + 3.2, K1[1] + 0.8, W + 0.6, { armR: [-1.45, 0, 0.1], head: [-0.05, 0, 0.1] }, T > w('l02', 1) ? 'smug' : 'smirk');
    const c = holding(S, S.kid1, 2, T, { seed: 11, pop: (i) => (i === 1 ? tP : 1e9) });
    spark(S, [c[0], c[1] + 0.6, c[2]], T, tP, 2.2);
    cam(C, T, u, [K1[0] + 1.8, 4.4, K1[1] + 14], [K1[0] + 1.6, 4.3, K1[1] + 12.8], [K1[0] + 1.6, 4.4, K1[1]], null, 42, 0.012);
  }, { chip: 'SAY SOMETHING MEAN…', hud: (T) => hud(T > w('l02', 5) + 0.05 ? 1 : 2, T > w('l02', 5) + 0.05) });
  // 4. "Most people have a few.": the street, everybody with a few balloons
  add(ls('l03') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, -16, -9, 1.1);
    walkers(S, T, 26, walkFn(-14, ls('l03'), 64, [0, 1]));
    cam(C, T, u, [-21, 5.0, 7], [-15, 5.0, 7], [-21, 5.6, -10], [-15, 5.6, -10], 44, 0.015);
  });
  // 5. "The mayor has forty,": the mayor strolls at us under his forty
  const MY_X = -20;
  add(w('l03', 5) - 0.06, 'town', DAY, (T, t, u, S, C) => {
    const mx = MY_X + 1.4 * (T - w('l03', 5));
    street(S, mx, NWALK, 0.9);
    const lift = Math.abs(Math.sin(T * 3.0)) * 0.5;
    S.put(S.mayor, mx, NWALK - 0.2, E - 0.35, walkP(T, 6, 0.35, HOLD), 'proud', lift);
    holding(S, S.mayor, 40, T, { seed: 41 });
    walkers(S, T, 24, walkFn(mx, w('l03', 5), 70, [2, 3]), { offset: 100 });
    cam(C, T, u, [mx + 13, 4.0, NWALK + 6.5], [mx + 11, 4.2, NWALK + 6.0], [mx, 6.4, NWALK], [mx + 0.5, 6.8, NWALK], 50, 0.012);
  }, { chip: 'THE MAYOR', hud: () => hud(40) });
  // 6. "so he wears really heavy boots.": down low, the iron boots clank; between steps he nearly floats off
  add(w('l03', 9) - 0.06, 'town', DAY, (T, t, u, S, C) => {
    const mx = MY_X + 4 + 1.4 * (T - w('l03', 9));
    street(S, mx, NWALK, 0.7);
    const ph = T * 6, lift = Math.max(0, Math.sin(T * 3.0)) * 0.55;
    S.put(S.mayor, mx, NWALK - 0.2, E, walkP(T, 6, 0.4, HOLD), 'proud', lift);
    holding(S, S.mayor, 40, T, { seed: 41 });
    void ph;
    cam(C, T, u, [mx + 8, 1.6, NWALK + 4.6], [mx + 7.4, 1.7, NWALK + 4.3], [mx, 3.6, NWALK], [mx + 0.4, 3.8, NWALK], 48, 0.012);
  }, { chip: 'HEAVY BOOTS', hud: () => hud(40) });
  // 7. "My grandma has two hundred,": from Grandma rocking, up to her cloud of balloons
  const gChair = (S, T, hover = 1.1, rock = true) => {
    const y = hover + Math.sin(T * 1.3) * 0.15;
    S.chair.position.set(CHAIR[0], y, CHAIR[1]); S.chair.rotation.set(rock ? Math.sin(T * 1.6) * 0.06 : 0, 0, 0);
    S.chair.updateMatrixWorld(true);
    const top = S.chair.userData.top.getWorldPosition(new THREE.Vector3());
    return { y, top: [top.x, top.y, top.z] };
  };
  const gmaSits = (S, y, face = 'happy', x = {}) => S.put(S.grandma, CHAIR[0], CHAIR[1] + 0.2, 0, SIT(x), face, y + 1.72);
  const gmaRope = (S, top) => S.rope(0, [GMA_H[0] + 5.6, 4.2, GMA_H[1] + 4.7], [CHAIR[0] + 1.4, top[1] - 4.4, CHAIR[1] - 0.6], 0.25);
  add(ls('l04') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, CHAIR[0], CHAIR[1], 1.0);
    const g = gChair(S, T);
    gmaSits(S, g.y, 'happy', { armR: [-0.8 - Math.sin(T * 3) * 0.1, 0, 0.3] });
    S.bal.bunch(g.top, 200, T, { seed: 7, len: 3.0 });
    gmaRope(S, g.top);
    cam(C, T, u, [CHAIR[0] + 3, 3.4, CHAIR[1] + 10], [CHAIR[0] + 3.5, 6.0, CHAIR[1] + 20], [CHAIR[0], 4.0, CHAIR[1]], [CHAIR[0], 11.5, CHAIR[1] - 2], 48, 0.012, (x) => smooth(0.15, 1, x));
  }, { chip: 'GRANDMA', hud: (T) => hud(200) });
  // 8. "because she bakes cookies for everyone.": she hands out cookies; every kid says thank you; +1, +1, +1
  add(w('l04', 5) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    street(S, CHAIR[0], CHAIR[1], 1.0);
    const g = gChair(S, T, 1.1);
    const hand = Math.sin(T * 4.5);
    gmaSits(S, g.y, 'sweet', { armR: [-1.25 + hand * 0.15, 0, 0.15] });
    S.plate.visible = true;
    const ts = [w('l04', 7), w('l04', 9), le('l04') - 0.1];
    S.bal.bunch(g.top, 203, T, { seed: 7, len: 3.0, appear: (i) => (i >= 200 ? ts[i - 200] : -1e9) });
    gmaRope(S, g.top);
    S.place(S.fol, T, 4, (p) => [CHAIR[0] + 2.9 + p.i * 1.3, CHAIR[1] + 2.4 + (p.i % 2) * 1.4, W + 0.35], { mode: 'idle', scale: 0.7, faceMix: (p) => (T > ts[Math.min(2, p.i)] ? 2 : 0) });
    for (const ti of ts) spark(S, [g.top[0], g.top[1] + 8, g.top[2]], T, ti, 3);
    cam(C, T, u, [CHAIR[0] - 2.0, 5.2, CHAIR[1] + 17.5], [CHAIR[0] - 1.6, 5.2, CHAIR[1] + 16.5], [CHAIR[0] + 1.6, 5.0, CHAIR[1] + 1.6], null, 46, 0.012);
  }, { chip: 'GRANDMA', hud: (T) => { const ts = [w('l04', 7), w('l04', 9), le('l04') - 0.1]; const n = 200 + ts.filter((x) => T > x).length; return hud(n, n > 200); } });

  // ===== ME AND MAX =====
  const ME_S = [2.5, NWALK - 0.6];   // me, on the sidewalk in front of our house
  // 9. "And me? I have one.": me, one blue balloon
  add(ls('l05') - 0.12, 'town', DAY, (T, t, u, S, C) => {
    street(S, ME_S[0], ME_S[1], 0.8);
    const shrug = smooth(w('l05', 2) - 0.1, w('l05', 2) + 0.2, T) * (1 - smooth(w('l05', 4) + 0.2, w('l05', 4) + 0.5, T));
    S.put(S.me, ME_S[0], ME_S[1], 0.1, { armR: [-0.95, 0, 0.12], armL: [-0.3 * shrug, 0, -0.6 * shrug], head: [0, 0, 0.12 * shrug] }, T > w('l05', 3) ? 'smile' : 'neutral');
    holding(S, S.me, 1, T, { color: 0x2f8fff });
    cam(C, T, u, [ME_S[0] + 0.2, 4.6, ME_S[1] + 11.5], [ME_S[0] + 0.4, 4.8, ME_S[1] + 10.2], [ME_S[0] + 1.0, 5.2, ME_S[1]], null, 44, 0.012);
  }, { chip: 'ME', hud: () => hud(1) });
  // 10. "It's from my mom. And she had to think about it.": a flashback on the porch. Mom thinks... and thinks... and points
  add(w('l05', 5) - 0.08, 'town', FLASH, (T, t, u, S, C) => {
    street(S, MY_H[0], MY_H[1] + 6, 0.8);
    const tA = le('l05') - 0.05, think = T < tA - 0.1;
    S.put(S.mom, MY_H[0] - 1.6, MY_H[1] + 3.6, 0.52, think ? { armR: [-2.2, 0, -0.9], armL: [-0.6, 0, 0.9], head: [-0.25, -0.2, 0.08] } : { armR: [-1.5, 0, 0.1] }, think ? 'serious' : 'smile', 1.25);
    S.put(S.me, MY_H[0] + 0.6, MY_H[1] + 7.4, N + 0.52, {}, think ? 'nervous' : 'happy');
    const c = holding(S, S.me, 1, T, { color: 0x2f8fff, appear: () => tA });
    spark(S, c, T, tA, 3);
    cam(C, T, u, [MY_H[0] - 13.5, 4.8, MY_H[1] + 13], [MY_H[0] - 12.6, 4.8, MY_H[1] + 12.5], [MY_H[0] - 0.5, 4.0, MY_H[1] + 5.6], null, 44, 0.01);
  }, { chip: 'MOM', hud: (T) => hud(T > le('l05') - 0.05 ? 1 : 0, T > le('l05') - 0.05) });
  // 11. "Then there's my little brother, Max.": the front door; he hops out with his balloons and waves
  add(ls('l06') - 0.12, 'town', DAY, (T, t, u, S, C) => {
    street(S, MY_H[0], MY_H[1] + 8, 0.8);
    const hop = clamp((T - ls('l06')) / 1.0), mz = lerp(MY_H[1] + 2.0, MY_H[1] + 6.8, easeOut(hop));
    S.put(S.max, MY_H[0], mz, 0, hop < 1 ? walkP(T, 9, 0.6, HOLD) : { ...HOLD, armL: [-2.7, 0, -0.4 + Math.sin(T * 9) * 0.25] }, 'hugeGrin', 1.25 - 1.25 * smooth(0.55, 0.85, hop) + Math.abs(Math.sin(hop * Math.PI * 2)) * 0.3);
    holding(S, S.max, MAX0, T, { seed: 5, s: 0.5, len: 2.6 });
    S.put(S.me, MY_H[0] + 3.4, MY_H[1] + 8.8, -0.5, { armR: [-0.95, 0, 0.12] }, 'smile');
    holding(S, S.me, 1, T, { color: 0x2f8fff });
    cam(C, T, u, [MY_H[0] - 1, 3.4, MY_H[1] + 19], [MY_H[0] - 0.5, 3.0, MY_H[1] + 17], [MY_H[0] + 0.6, 2.8, MY_H[1] + 5], null, 42, 0.012);
  }, { chip: 'MAX', hud: () => hud(MAX0) });
  // 12. "Max is five.": five fingers, very proud
  add(w('l06', 6) - 0.06, 'town', DAY, (T, t, u, S, C) => {
    street(S, MY_H[0], MY_H[1] + 8, 0.7);
    S.put(S.max, MY_H[0], MY_H[1] + 6.8, 0.15, { ...HOLD, armL: [-2.5, 0, -0.25] }, 'proud');
    holding(S, S.max, MAX0, T, { seed: 5, s: 0.5, len: 2.6 });
    cam(C, T, u, [MY_H[0] - 0.5, 2.6, MY_H[1] + 15.6], [MY_H[0] - 0.4, 2.6, MY_H[1] + 14.8], [MY_H[0] + 0.1, 2.5, MY_H[1] + 6.8], null, 40, 0.01);
  }, { chip: 'AGE 5', hud: () => hud(MAX0) });
  // 13. "And Max is the cutest kid in town.": a dreamy push-in, sparkles
  add(w('l06', 9) - 0.06, 'town', DAY, (T, t, u, S, C) => {
    street(S, MY_H[0], MY_H[1] + 8, 0.7);
    S.put(S.max, MY_H[0], MY_H[1] + 6.8, 0.1, { ...HOLD, head: [0.05, 0, 0.18 * Math.sin(T * 2.2)] }, 'sweetGlow');
    holding(S, S.max, MAX0, T, { seed: 5, s: 0.5, len: 2.6 });
    const h = S.headTop(S.max);
    S.burst([h[0] + 1.0, h[1] - 0.3, h[2] + 0.6], 1.2 + Math.sin(T * 7) * 0.3, 0.85, T); S.burst2([h[0] - 1.1, h[1] - 1.2, h[2] + 0.6], 0.9 + Math.sin(T * 6 + 1) * 0.3, 0.75, -T);
    cam(C, T, u, [MY_H[0] - 0.2, 2.6, MY_H[1] + 14.2], [MY_H[0] - 0.1, 2.6, MY_H[1] + 12.8], [MY_H[0], 2.7, MY_H[1] + 6.8], null, 40, 0.008);
  }, { chip: 'CUTEST KID IN TOWN', hud: () => hud(MAX0) });
  // 14. w2 "Aww! Cute hat!": a lady leans right down; pop, a balloon
  const MX_S = [-6, NWALK - 0.4];   // Max on the sidewalk
  add(ls('w2') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, MX_S[0], MX_S[1], 0.8);
    const tA = le('w2') - 0.05;
    S.put(S.max, MX_S[0], MX_S[1], E - 0.55, HOLD, T > tA ? 'starry' : 'happy');
    S.put(S.aunty, MX_S[0] + 3.4, MX_S[1] + 0.2, W + 0.5, { lean: 0.42, armL: [-1.4, 0, 0.55], armR: [-1.4, 0, -0.55] }, 'sweet');
    const c = holding(S, S.max, MAX0 + 1, T, { seed: 5, s: 0.5, len: 2.6, appear: (i) => (i === MAX0 ? tA : -1e9) });
    spark(S, c, T, tA, 3);
    cam(C, T, u, [MX_S[0] + 1.7, 3.4, MX_S[1] + 13.2], [MX_S[0] + 1.7, 3.5, MX_S[1] + 12.4], [MX_S[0] + 1.7, 3.4, MX_S[1]], null, 42, 0.012);
  }, { chip: 'CUTE HAT!', hud: (T) => hud(MAX0 + (T > le('w2') - 0.05 ? 1 : 0), T > le('w2') - 0.05) });
  // 15. w3 "Look at his little shoes!": low, the little red sneakers; a girl points; pop
  add(ls('w3') - 0.06, 'town', DAY, (T, t, u, S, C) => {
    street(S, MX_S[0], MX_S[1], 0.7);
    const tA = le('w3') - 0.05;
    S.put(S.max, MX_S[0], MX_S[1], -0.5, { ...HOLD, legR: [-0.35 + Math.sin(T * 7) * 0.15, 0, 0] }, T > tA ? 'starry' : 'proud');
    S.put(S.girl, MX_S[0] - 2.8, MX_S[1] + 0.4, E - 0.35, { armR: [-0.9, 0, 0.1], lean: 0.25 }, 'starry');
    const c = holding(S, S.max, MAX0 + 2, T, { seed: 5, s: 0.5, len: 2.6, appear: (i) => (i === MAX0 + 1 ? tA : -1e9) });
    spark(S, c, T, tA, 3);
    cam(C, T, u, [MX_S[0] - 0.6, 2.0, MX_S[1] + 11], [MX_S[0] - 0.6, 2.1, MX_S[1] + 10.3], [MX_S[0] - 1.0, 2.8, MX_S[1]], null, 44, 0.01);
  }, { chip: 'LITTLE SHOES!', hud: (T) => hud(MAX0 + 1 + (T > le('w3') - 0.05 ? 1 : 0), T > le('w3') - 0.05) });
  // 16. "Balloon. Balloon. Balloon.": each word, another one; the camera pushes in a step each time
  add(ls('l07') - 0.08, 'town', DAY, (T, t, u, S, C) => {
    street(S, MX_S[0], MX_S[1], 0.9);
    const ts = [w('l07', 0), w('l07', 1), w('l07', 2)], k = ts.filter((x) => T > x).length;
    S.put(S.max, MX_S[0], MX_S[1], 0.1, HOLD, k ? 'starry' : 'happy');
    const c = holding(S, S.max, MAX0 + 5, T, { seed: 5, s: 0.5, len: 2.6, appear: (i) => (i >= MAX0 + 2 ? ts[i - MAX0 - 2] : -1e9) });
    for (const ti of ts) spark(S, c, T, ti, 2.6);
    const z = [11, 9.6, 8.4, 7.4][k];
    camAt(C, T, [MX_S[0] + 0.2, 3.2, MX_S[1] + z], [MX_S[0], 3.6, MX_S[1]], 46, 0.01);
  }, { chip: 'MAX', hud: (T) => { const n = MAX0 + 2 + [w('l07', 0), w('l07', 1), w('l07', 2)].filter((x) => T > x).length; return hud(n, true); } });
  // 17. "Most days, by lunch, his feet don't even touch the ground.": a picnic on the lawn; Max eats, floating
  add(ls('l08') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, MY_H[0] - 5, MY_H[1] + 13, 0.8);
    const y = 1.4 + Math.sin(T * 1.6) * 0.25;
    S.put(S.max, MY_H[0] - 5, MY_H[1] + 12.6, 0.3, { ...UPR(), armL: [-1.3 + Math.sin(T * 3) * 0.2, 0, 0.3], legL: [0.25, 0, 0], legR: [-0.1, 0, 0] }, 'chew', y);
    S.sandwich.visible = true;
    holding(S, S.max, LUNCH_N, T, { seed: 5, s: 0.5, len: 2.4 });
    S.put(S.mom, MY_H[0] - 9.6, MY_H[1] + 12.0, 1.1, SIT(), 'smile', -0.35);
    cam(C, T, u, [MY_H[0] + 2.5, 1.2, MY_H[1] + 21], [MY_H[0] + 2.0, 1.4, MY_H[1] + 20], [MY_H[0] - 5.5, 3.8, MY_H[1] + 12.4], null, 46, 0.01);
  }, { chip: 'BY LUNCH', hud: () => hud(LUNCH_N) });
  // 18. "So we walk him like a kite.": me on the sidewalk with a rope; Max up in the air on the end of it
  add(ls('l09') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    const mx = 2 + 2.2 * (T - ls('l09'));
    street(S, mx + 4, NWALK, 1.1);
    S.put(S.me, mx, NWALK + 0.4, E, walkP(T, 7, 0.5, { armR: [-2.2, 0, 0.2] }), 'neutral');
    const hm = S.hand(S.me, 'R');
    const kx = mx - 4.5 + Math.sin(T * 1.2) * 0.8, ky = 10.5 + Math.sin(T * 1.7) * 0.6;
    maxFloat(S, kx, ky, NWALK + 0.4, E, LUNCH_N, T, 'happy', { seed: 5, s: 0.5, len: 2.4, tilt: [0.25, 0] });
    S.rope(0, hm, S.footOf(S.max, 'L'), 0.6, 0.045);
    cam(C, T, u, [mx + 2.5, 6.0, NWALK + 17], [mx + 3.5, 6.4, NWALK + 16.5], [mx - 2, 7.0, NWALK], [mx - 1, 7.2, NWALK], 52, 0.015);
  }, { chip: 'LIKE A KITE', hud: () => hud(LUNCH_N) });
  // 19. "Mom fills his pockets with rocks.": clunk, clunk; down he comes
  add(w('l09', 7) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    street(S, MY_H[0] - 4, MY_H[1] + 13, 0.8);
    const ts = [w('l09', 9), w('l09', 11), w('l09', 12) + 0.25];
    const k = ts.filter((x) => T > x).length, drop = [2.6, 1.8, 0.9, 0.0][k];
    S.rocks.visible = k > 0;
    maxFloat(S, MY_H[0] - 4, drop + Math.sin(T * 2) * 0.1, MY_H[1] + 12.4, 0.2, LUNCH_N, T, k < 3 ? 'annoyed' : 'shock', { seed: 5, s: 0.5, len: 2.4 }, k === 3 ? { legL: [0, 0, 0], legR: [0, 0, 0] } : {});
    S.put(S.mom, MY_H[0] - 1.0, MY_H[1] + 13.2, -1.2, { armR: [-1.4 + Math.sin(T * 6) * 0.2, 0, 0.1], armL: [-0.6, 0, -0.2] }, 'determined');
    cam(C, T, u, [MY_H[0] - 13, 4.4, MY_H[1] + 19.5], [MY_H[0] - 12.3, 4.4, MY_H[1] + 18.8], [MY_H[0] - 2.8, 3.6, MY_H[1] + 12.8], null, 46, 0.01);
  }, { chip: 'ROCKS', hud: () => hud(LUNCH_N) });
  // 20. "Grandma ties him to the mailbox.": a big knot; Max bobs on the end of the rope like a balloon
  add(w('l09', 13) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    street(S, MAILBOX[0], MAILBOX[1], 0.8);
    const k = smooth(w('l09', 13), w('l09', 16), T);
    const my = lerp(1.2, 3.0, k) + Math.sin(T * 1.5) * 0.25;
    maxFloat(S, MAILBOX[0] - 0.6 + Math.sin(T * 1.1) * 0.3, my, MAILBOX[1] + 1.8, 0.3, LUNCH_N, T, 'annoyed', { seed: 5, s: 0.5, len: 2.4 });
    S.put(S.grandma, MAILBOX[0] + 2.6, MAILBOX[1] + 1.4, -1.0, { armR: [-1.2 + Math.sin(T * 9) * 0.15, 0, 0.3], armL: [-1.2 - Math.sin(T * 9) * 0.15, 0, -0.3], lean: 0.25 }, 'determined');
    S.rope(0, [MAILBOX[0], 3.7, MAILBOX[1]], S.footOf(S.max, 'R'), 0.15, 0.05);
    cam(C, T, u, [MAILBOX[0] + 3.6, 4.4, MAILBOX[1] + 15.5], [MAILBOX[0] + 3.2, 4.6, MAILBOX[1] + 14.6], [MAILBOX[0] + 0.8, 5.0, MAILBOX[1] + 0.8], null, 50, 0.01);
  }, { chip: 'THE MAILBOX', hud: () => hud(LUNCH_N) });
  // 21. mx1 "Bro! You never say anything nice to me!": tied up, floating, arms crossed, pouting
  add(ls('mx1') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, MAILBOX[0], MAILBOX[1], 0.8);
    const my = 3.0 + Math.sin(T * 1.5) * 0.25;
    S.put(S.max, MAILBOX[0] - 0.6 + Math.sin(T * 1.1) * 0.3, MAILBOX[1] + 1.8, 0.5, { armR: [-1.45, 0, 1.15], armL: [-1.45, 0, -1.15], legL: [0.3 + Math.sin(T * 6) * 0.25, 0, 0], legR: [-0.1 - Math.sin(T * 6) * 0.25, 0, 0] }, T > w('mx1', 1) ? 'annoyed' : 'yell', my);
    const hm = [MAILBOX[0] - 0.6, my + 2.8, MAILBOX[1] + 2.0];
    S.bal.bunch(hm, LUNCH_N, T, { seed: 5, s: 0.5, len: 1.8 });
    S.rope(0, [MAILBOX[0], 3.7, MAILBOX[1]], S.footOf(S.max, 'R'), 0.1, 0.05);
    cam(C, T, u, [MAILBOX[0] + 1.8, 2.4, MAILBOX[1] + 9.5], [MAILBOX[0] + 1.6, 2.6, MAILBOX[1] + 8.8], [MAILBOX[0] - 0.4, my + 2.2, MAILBOX[1] + 1.8], null, 44, 0.01);
  }, { chip: 'MAX', hud: () => hud(LUNCH_N) });
  // 22. l10 "Because you'd float away, Max.": me on the porch steps, a shrug
  add(ls('l10') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, MY_H[0], MY_H[1] + 6, 0.8);
    S.put(S.me, MY_H[0] + 0.4, MY_H[1] + 5.8, 0.25, SIT({ armL: [-0.4, 0, -0.75], armR: [-0.95, 0, 0.12], head: [0, 0, 0.12] }), 'smirk', 0.1);
    holding(S, S.me, 1, T, { color: 0x2f8fff });
    cam(C, T, u, [MY_H[0] - 1.2, 4.2, MY_H[1] + 16], [MY_H[0] - 1.0, 4.0, MY_H[1] + 15], [MY_H[0] + 1.4, 4.8, MY_H[1] + 5.8], null, 44, 0.01);
  }, { chip: 'ME', hud: () => hud(1) });

  // ===== PICTURE DAY =====
  // the kids on the bleachers: 4 rows of 10, facing the street (-z); Max stands in front, in the middle
  const kidsOn = (S, T, mode = 'idle', face = null, look = null) => S.place(S.fol, T, 40, (p) => {
    const row = Math.floor(p.i / 10), col = p.i % 10, [y, z] = SEAT(row);
    return [BLEACH[0] - 10.8 + col * 2.4 + (row % 2) * 0.6, z, N, y];
  }, { mode, face, look, scale: 0.74 });
  const MAXP = [BLEACH[0], BLEACH[1] - 4.2];
  const tiedBunch = (S, T, n = LUNCH_N) => S.bal.bunch([BLEACH[0] + 0.5, 7.8, BLEACH[1] + 6.4], n, T, { seed: 5, s: 0.55, len: 2.6 });
  // 23. "Then came picture day.": the school, the banner, everybody lined up
  add(ls('l11') - 0.12, 'town', DAY, (T, t, u, S, C) => {
    street(S, BLEACH[0], BLEACH[1], 1.2);
    kidsOn(S, T, 'idle');
    S.put(S.max, MAXP[0], MAXP[1], N, {}, 'happy');
    tiedBunch(S, T);
    S.put(S.photog, PHOTO[0], PHOTO[1], 0, { armR: [-1.6, 0, 0.1] }, 'smile');
    cam(C, T, u, [BLEACH[0] + 17, 8.5, 5], [BLEACH[0] + 13, 7.6, 7.5], [BLEACH[0] - 1, 6.5, BLEACH[1]], null, 48, 0.015);
  }, { chip: 'PICTURE DAY 📸' });
  // 24. ph1 "Okay, everybody... say cheese!": over the photographer's shoulder
  add(ls('ph1') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, BLEACH[0], BLEACH[1], 1.0);
    kidsOn(S, T, 'idle', T > w('ph1', 2) ? 'happy' : null);
    S.put(S.max, MAXP[0], MAXP[1], N, {}, T > w('ph1', 3) ? 'grin' : 'happy');
    tiedBunch(S, T);
    S.put(S.photog, PHOTO[0] - 1.6, PHOTO[1] + 0.4, 0.25, { armL: [-2.6 + Math.sin(T * 5) * 0.15, 0, -0.3], armR: [-1.4, 0, 0.3] }, 'grin');
    cam(C, T, u, [PHOTO[0] - 3.2, 9.6, PHOTO[1] - 7], [PHOTO[0] - 2.8, 9.0, PHOTO[1] - 5.8], [BLEACH[0], 4.0, BLEACH[1] - 2], null, 46, 0.012);
  }, { chip: 'SAY CHEESE!' });
  // 25. l12 "Max smiled.": the biggest, cutest smile; the camera flashes
  add(ls('l12') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, MAXP[0], MAXP[1], 0.6);
    kidsOn(S, T, 'idle', 'happy');
    S.cam3.visible = false;
    S.put(S.max, MAXP[0], MAXP[1], N, { head: [0.05, 0, Math.sin(T * 3) * 0.06] }, w('l12', 1) < T ? 'sweet' : 'happy');
    tiedBunch(S, T);
    const h = S.headTop(S.max), ts = w('l12', 1);
    S.burst([h[0] + 0.9, h[1] - 0.4, h[2] - 0.8], 1.0 + Math.sin(T * 8) * 0.25, T > ts ? 0.9 : 0, T);
    S.heart([h[0] - 0.9, h[1] - 1.1, h[2] - 0.8], 0.9, T > ts ? 0.8 : 0, -T);
    cam(C, T, u, [MAXP[0] + 0.4, 2.5, MAXP[1] - 8.8], [MAXP[0] + 0.3, 2.5, MAXP[1] - 7.6], [MAXP[0], 2.6, MAXP[1]], null, 40, 0.008);
  }, { chip: 'CHEESE!' });
  // 26. "And the whole school went...": every head turns to Max
  add(w('l12', 2) - 0.06, 'town', DAY, (T, t, u, S, C) => {
    street(S, BLEACH[0], BLEACH[1], 1.0);
    kidsOn(S, T, 'idle', 'stare', [MAXP[0], MAXP[1]]); S.cam3.visible = false;
    S.put(S.max, MAXP[0], MAXP[1], N, {}, 'sweet');
    tiedBunch(S, T);
    cam(C, T, u, [BLEACH[0] - 6, 6.4, BLEACH[1] - 17], [BLEACH[0] - 5, 6.2, BLEACH[1] - 15.5], [BLEACH[0] - 1, 4.6, BLEACH[1]], null, 46, 0.012);
  });
  // 27. c1 "Awwwww!": hands on cheeks, hearts everywhere
  add(ls('c1') - 0.06, 'town', DAY, (T, t, u, S, C) => {
    street(S, BLEACH[0], BLEACH[1], 1.0);
    kidsOn(S, T, 'gasp', 'sweet', [MAXP[0], MAXP[1] - 2]); S.cam3.visible = false;
    S.put(S.max, MAXP[0], MAXP[1], N, {}, 'sweet');
    tiedBunch(S, T);
    for (let k = 0; k < 2; k++) (k ? S.heart : S.burst)([BLEACH[0] + (k ? 5 : -5), 7 + Math.sin(T * 3 + k) * 0.5, BLEACH[1] - 1], 2.4, 0.7, T * (k ? 1 : -1));
    cam(C, T, u, [BLEACH[0], 6.0, BLEACH[1] - 21], [BLEACH[0], 5.8, BLEACH[1] - 19], [BLEACH[0], 4.6, BLEACH[1]], null, 46, 0.012);
  }, { chip: 'AWWWWW!' });
  // 28. "Three hundred balloons. At once.": a burst of balloons all round him
  const tBig = () => w('l13', 0) - 0.05;
  add(ls('l13') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, MAXP[0], MAXP[1], 1.0);
    kidsOn(S, T, 'gasp', 'shock', [MAXP[0], MAXP[1]]); S.cam3.visible = false;
    const t0 = tBig();
    S.put(S.max, MAXP[0], MAXP[1], N, UPR(), T > t0 + 0.4 ? 'shock' : 'hugeGrin', smooth(t0 + 1.0, le('l13'), T) * 1.2);
    tiedBunch(S, T);
    const c = holding(S, S.max, BIG, T, { seed: 9, s: 0.55, len: 2.8, appear: (i) => t0 + ((i * 53) % BIG) / BIG * 0.55 });
    spark(S, c, T, t0, 9); spark(S, [c[0] + 2, c[1] + 2, c[2]], T, t0 + 0.2, 7);
    cam(C, T, u, [MAXP[0] + 1, 6.5, MAXP[1] - 21], [MAXP[0] + 1, 7.5, MAXP[1] - 22.5], [MAXP[0], 7.8, MAXP[1]], null, 48, 0.02);
  }, { chip: '+300', hud: (T) => { const k = clamp((T - tBig()) / 0.55); return hud(LUNCH_N + Math.round(BIG * k), T > tBig()); } });
  // 29. "He went up like a rocket.": whoosh, straight up, past the school roof
  add(ls('l14') - 0.08, 'town', DAY, (T, t, u, S, C) => {
    street(S, MAXP[0], MAXP[1], 1.6);
    kidsOn(S, T, 'gasp', 'shock', null); S.cam3.visible = false;
    const t0 = ls('l14') + 0.1, k = easeIn(clamp((T - t0) / 1.3)), y = 1.2 + k * 70;
    S.put(S.max, MAXP[0], MAXP[1], N, HANG(T), 'scream', y);
    tiedBunch(S, T);
    holding(S, S.max, BIG + LUNCH_N, T, { seed: 9, s: 0.55, len: 2.8 });
    cam(C, T, u, [MAXP[0] + 1.5, 1.6, MAXP[1] - 12], null, [MAXP[0], lerp(6, 40, k), MAXP[1]], null, 52, 0.04);
  }, { chip: '🚀', hud: () => hud(BIG + LUNCH_N) });

  // ===== UP IN THE SKY =====
  const SKY_MAX = [56, 18, -2];   // where Max hangs over the town
  // 30. "Everybody tried to say something mean, to bring him down.": the street looks up and points; he's a speck
  add(ls('l15') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, 52, 0, 1.6, 0.1);
    const nobody = T > w('l15', 10);
    S.place(S.fol, T, 70, (p) => [42 + (p.i % 14) * 2.0 + Math.sin(p.i * 3) * 0.7, -10 + Math.floor(p.i / 14) * 2.6 + Math.cos(p.i) * 0.5, N], { mode: nobody ? 'idle' : 'point', face: nobody ? 'sweet' : 'angry', look: [SKY_MAX[0], SKY_MAX[2]] });
    maxFloat(S, SKY_MAX[0], SKY_MAX[1], SKY_MAX[2], 0, BIG + LUNCH_N, T, 'worried', { seed: 9, s: 0.55, len: 2.8 });
    cam(C, T, u, [48, 5.6, 16], [48.5, 5.4, 15.3], [55, 13.5, -2], [55, 14.5, -2], 60, 0.015);
  }, { chip: (T) => (T > w('l15', 10) ? 'NOBODY COULD' : 'SAY SOMETHING MEAN!'), hud: () => hud(BIG + LUNCH_N) });
  // 31. my1 "Your shoelaces are... very nicely tied!": the mayor tries, through a megaphone
  add(ls('my1') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    street(S, 44, -4, 0.8, 0.15);
    const nice = T > w('my1', 3);
    S.put(S.mayor, 44, -4, 1.1, { armR: [-2.35, 0, 0.05], head: [-0.45, 0, 0] }, nice ? 'smile' : 'angry');
    S.mega.visible = true;
    holding(S, S.mayor, 40, T, { seed: 41 });
    maxFloat(S, SKY_MAX[0], SKY_MAX[1], SKY_MAX[2], 0, BIG + LUNCH_N, T, 'worried', { seed: 9, s: 0.55, len: 2.8 });
    cam(C, T, u, [47.4, 2.8, 2.6], [47.1, 2.8, 2.1], [44, 6.0, -4], null, 50, 0.012);
  }, { chip: 'THE MAYOR', hud: () => hud(40) });
  // 32. l16 "Balloon.": up by Max, another one pops on
  add(ls('l16') - 0.08, 'town', GOLD, (T, t, u, S, C) => {
    street(S, SKY_MAX[0], SKY_MAX[2], 1.0, 0.3, SKY_MAX[1]);
    const tA = ls('l16') + 0.1;
    S.put(S.max, SKY_MAX[0], SKY_MAX[2], 0.3, HANG(T, { armL: [-0.4, 0, -0.9] }), 'annoyed', SKY_MAX[1]);
    const c = holding(S, S.max, BIG + LUNCH_N + 1, T, { seed: 9, s: 0.55, len: 2.8, appear: (i) => (i === BIG + LUNCH_N ? tA : -1e9) });
    spark(S, c, T, tA, 5);
    cam(C, T, u, [SKY_MAX[0] + 3, SKY_MAX[1] + 1.0, SKY_MAX[2] + 12.5], [SKY_MAX[0] + 2.6, SKY_MAX[1] + 1.4, SKY_MAX[2] + 11.4], [SKY_MAX[0], SKY_MAX[1] + 3.6, SKY_MAX[2]], null, 52, 0.015);
  }, { chip: '+1', hud: (T) => hud(BIG + LUNCH_N + (T > ls('l16') + 0.1 ? 1 : 0), T > ls('l16') + 0.1) });

  // ===== THE CLIMB =====
  const N1 = BIG + LUNCH_N + 1, MXT = [WT[0] + 0.6, WT_TOP + 5.6, WT[1] + 1.0];   // Max, hovering over the water tower
  // 33. "So I climbed. The tree.": up the trunk
  add(ls('l17') - 0.1, 'town', GOLD, (T, t, u, S, C) => {
    street(S, TREE[0], TREE[1], 0.8, 0.35);
    const k = clamp((T - ls('l17')) / 1.6), y = 1.0 + k * 5.5, c = Math.sin(T * 9);
    S.put(S.me, TREE[0], TREE[1] + 1.35, N, { armL: [-2.6 + c * 0.25, 0, -0.35], armR: [-2.6 - c * 0.25, 0, 0.35], legL: [-0.9 + c * 0.4, 0, 0], legR: [-0.9 - c * 0.4, 0, 0] }, 'determined', y);
    cam(C, T, u, [TREE[0] + 7, 3.0, TREE[1] + 15], [TREE[0] + 6.5, 4.4, TREE[1] + 14], [TREE[0], 5.6, TREE[1]], [TREE[0], 7.6, TREE[1]], 50, 0.015);
  }, { chip: 'THE TREE 🌳' });
  // 34. "The roof.": along the ridge of our roof, arms out
  add(w('l17', 5) - 0.06, 'town', GOLD, (T, t, u, S, C) => {
    street(S, MY_H[0], MY_H[1], 0.9, 0.4);
    const x = lerp(-6, 6, (T - w('l17', 5)) / 1.6);
    S.put(S.me, x, MY_H[1] - 7, E, walkP(T, 10, 0.6, { armL: [-0.2, 0, -1.4], armR: [-0.2, 0, 1.4] }), 'determined', 21.05);
    cam(C, T, u, [x - 3, 25.5, MY_H[1] + 6], [x - 1, 25.0, MY_H[1] + 5], [x + 1, 22.4, MY_H[1] - 7], null, 48, 0.015);
  }, { chip: 'THE ROOF 🏠' });
  // 35. "The water tower.": up the ladder
  add(w('l17', 7) - 0.06, 'town', GOLD, (T, t, u, S, C) => {
    street(S, WT[0], WT[1], 1.0, 0.45);
    const k = clamp((T - w('l17', 7)) / 1.7), y = 10 + k * 12, c = Math.sin(T * 10);
    S.put(S.me, WT[0], WT[1] + 8.3, N, { armL: [-2.7 + c * 0.25, 0, -0.1], armR: [-2.7 - c * 0.25, 0, 0.1], legL: [-0.5 + c * 0.35, 0, 0], legR: [-0.5 - c * 0.35, 0, 0] }, 'determined', y);
    cam(C, T, u, [WT[0] - 4.5, y - 2, WT[1] + 19.5], [WT[0] - 4, y, WT[1] + 18.8], [WT[0], y + 2.5, WT[1] + 7.6], null, 50, 0.015);
  }, { chip: 'THE WATER TOWER' });
  // 36. "And I grabbed his foot.": on top of the tower, a jump, a grab
  const meTop = (S, T, face = 'determined', pose = {}) => S.put(S.me, WT[0], WT[1] + 0.6, N + 0.1, { armR: [-3.0, 0, 0.15], armL: [-0.4, 0, -0.8], ...pose }, face, WT_TOP + 1.6);
  add(w('l17', 10) - 0.06, 'town', GOLD, (T, t, u, S, C) => {
    street(S, WT[0], WT[1], 1.0, 0.5, WT_TOP);
    const tg = w('l17', 12), j = smooth(tg - 0.35, tg, T) * (1 - smooth(tg + 0.05, tg + 0.4, T));
    S.put(S.me, WT[0], WT[1] + 0.6, N + 0.1, { armR: [lerp(-1.6, -3.0, smooth(tg - 0.4, tg, T)), 0, 0.15], armL: [-0.4, 0, -0.8] }, 'determined', WT_TOP + 1.6 + j * 1.2);
    maxFloat(S, MXT[0], MXT[1] + Math.sin(T * 1.3) * 0.3, MXT[2], 0.2, N1, T, 'worried', { seed: 9, s: 0.55, len: 2.8 });
    cam(C, T, u, [WT[0] + 9, WT_TOP + 3.5, WT[1] + 17], [WT[0] + 8, WT_TOP + 4.0, WT[1] + 16], [WT[0], WT_TOP + 7, WT[1]], null, 50, 0.015);
  }, { chip: 'GOT HIM!', hud: () => hud(N1) });
  // 37. mx2 "Say it. Just once.": from below: Max looking down at me
  add(ls('mx2') - 0.1, 'town', GOLD, (T, t, u, S, C) => {
    street(S, WT[0], WT[1], 1.0, 0.55, WT_TOP);
    meTop(S, T, 'serious');
    maxFloat(S, MXT[0], MXT[1], MXT[2], 0.15, N1, T, 'shy', { seed: 9, s: 0.55, len: 2.8 }, { head: [0.5, 0, 0] });
    const h = S.headTop(S.max);
    cam(C, T, u, [h[0] + 1.6, h[1] - 6.5, h[2] + 4.6], [h[0] + 1.4, h[1] - 6.3, h[2] + 4.1], [h[0], h[1] - 0.6, h[2]], null, 42, 0.008);
  }, { chip: 'MAX', hud: () => hud(N1) });
  // 38. l18 "So I did. You're the best little brother in the whole world.": me, looking up, meaning it
  add(ls('l18') - 0.1, 'town', GOLD, (T, t, u, S, C) => {
    street(S, WT[0], WT[1], 1.0, 0.6, WT_TOP);
    meTop(S, T, T > w('l18', 3) ? 'sweet' : 'serious', { head: [-0.45, 0, 0] });
    maxFloat(S, MXT[0], MXT[1], MXT[2], 0.15, N1, T, 'shy', { seed: 9, s: 0.55, len: 2.8 });
    const h = S.headTop(S.me);
    cam(C, T, u, [h[0] + 3.6, h[1] - 2.0, h[2] - 9.6], [h[0] + 3.3, h[1] - 1.9, h[2] - 8.8], [h[0] + 0.4, h[1] + 0.4, h[2]], null, 44, 0.006);
  }, { chip: 'ME' });
  // the gold balloon (my compliment): bigger and shinier, beside Max's bunch, on its own string
  const goldBy = (S, c, T, appear = -1e9, s = 0.86) => {
    const h = S.hand(c, 'R');
    const p = [h[0] - 1.3 + Math.sin(T * 1.2) * 0.12, h[1] + 1.7 + Math.sin(T * 0.9) * 0.06, h[2] + 1.3];
    S.bal.one(p, h, null, s, { gold: true, appear, T });
    return p;
  };
  // 39. l19 "Balloon.": a gold one, the best one; "Now we were both flying.": up off the tower, the town below at sunset
  const tGold = () => ls('l19') + 0.05;
  add(ls('l19') - 0.1, 'town', SUN, (T, t, u, S, C) => {
    const t1 = w('l19', 1), lift = Math.max(0, T - t1) * 2.6;
    street(S, WT[0], WT[1], 1.4, 0.7, WT_TOP);
    maxFloat(S, MXT[0], MXT[1] + lift, MXT[2], 0.15, N1, T, T > tGold() ? 'starry' : 'shy', { seed: 9, s: 0.55, len: 2.8 });
    const gp = goldBy(S, S.max, T, tGold());
    const f = S.footOf(S.max, 'L');
    S.put(S.me, f[0] - 0.4, f[2] + 0.4, N + 0.1, T > t1 ? HANG(T + 1, { armR: [-3.0, 0, 0.05] }) : { armR: [-3.0, 0, 0.15], armL: [-0.4, 0, -0.8] }, T > t1 ? 'happy' : 'sweet', Math.max(WT_TOP + 1.6, f[1] - 4.4));
    spark(S, gp, T, tGold(), 4);
    cam(C, T, u, [WT[0] + 7, WT_TOP + 5, WT[1] + 14], [WT[0] + 22, WT_TOP + 12, WT[1] + 42], [WT[0] + 1, WT_TOP + 7.5, WT[1] + 1], [WT[0], WT_TOP + 12, WT[1]], 50, 0.015, (x) => smooth(0.4, 1, x));
  }, { chip: 'THE BEST ONE', hud: (T) => hud(N1 + (T > tGold() ? 1 : 0), T > tGold()) });

  // ===== ABOVE THE CLOUDS =====
  const HI = [20, 66, -40];
  const pair = (S, T, n, faces = ['happy', 'happy'], opts = {}, mp = {}, yy = 0) => {
    S.put(S.max, HI[0], HI[2], 0.4, HANG(T, mp), faces[0], HI[1] + yy);
    const f = S.footOf(S.max, 'L');
    S.put(S.me, f[0] - 0.4, f[2] + 0.3, 0.2, HANG(T + 1, { armR: [-3.0, 0, 0.05], armL: [-0.6, 0, -0.5] }), faces[1], f[1] - 4.4);
    const c = holding(S, S.max, n, T, { seed: 9, s: 0.55, len: 2.8, ...opts });
    goldBy(S, S.max, T);
    return c;
  };
  // 40. l20 "So I said the only other thing I knew was true.": sunset, above the clouds
  add(ls('l20') - 0.1, 'town', SUN, (T, t, u, S, C) => {
    street(S, HI[0], HI[2], 1.6, 0.85, HI[1]);
    pair(S, T, N1, ['happy', 'smirk'], {}, { head: [0.3, 0, 0] });
    cam(C, T, u, [HI[0] + 10, HI[1] - 1, HI[2] + 15], [HI[0] + 8.5, HI[1] - 0.5, HI[2] + 13], [HI[0], HI[1] + 1.0, HI[2]], null, 48, 0.015);
  }, { hud: () => hud(N1 + 1) });
  // 41. l21 "Your feet stink.": Max's face drops
  add(ls('l21') - 0.08, 'town', SUN, (T, t, u, S, C) => {
    street(S, HI[0], HI[2], 1.6, 0.88, HI[1]);
    pair(S, T, N1, [T > w('l21', 2) ? 'shock' : 'happy', 'smirk'], {}, { head: [0.45, 0, 0] });
    const h = S.headTop(S.max);
    cam(C, T, u, [h[0] + 6.8, h[1] - 2.6, h[2] + 6.4], [h[0] + 6.2, h[1] - 2.6, h[2] + 5.8], [h[0] + 0.2, h[1] - 2.2, h[2]], null, 46, 0.008);
  }, { chip: 'THE TRUTH', hud: () => hud(N1 + 1) });
  // 42. l22 "Pop. Pop. Pop. Every single one. Except one.": waves of pops; just the gold one left; then down we go
  const popT = (i) => {
    const P = [w('l22', 0), w('l22', 1), w('l22', 2), w('l22', 3)];
    const k = (i * 61) % N1, b = Math.floor(k / N1 * 4);
    return P[b] + ((k * 7) % 23) / 23 * (b < 3 ? 0.35 : 1.0);
  };
  add(ls('l22') - 0.1, 'town', SUN, (T, t, u, S, C) => {
    const tf = w('l22', 7) + 0.45, fall = Math.max(0, T - tf);
    street(S, HI[0], HI[2], 1.6, 0.9, HI[1]);
    const gone = T > w('l22', 6) - 0.1;
    pair(S, T, N1, [gone ? 'stare' : 'shock', gone ? 'stare' : 'shock'], { pop: popT }, {}, -fall * fall * 9);
    cam(C, T, u, [HI[0] + 10, HI[1] + 2, HI[2] + 20], [HI[0] + 9, HI[1] + 1, HI[2] + 18], [HI[0], HI[1] + 5, HI[2]], [HI[0], HI[1] + 1.5, HI[2]], 52, 0.02);
  }, { chip: (T) => (T > w('l22', 6) - 0.05 ? 'EXCEPT ONE' : 'POP!'), hud: (T) => { let n = 1; for (let i = 0; i < N1; i++) if (popT(i) > T) n++; return hud(n, true); } });
  // 43. l23 "We fell right into Grandma's chair.": falling, screaming; Grandma's chair rises to meet us
  const CH_UP = 13;
  add(ls('l23') - 0.1, 'town', SUN, (T, t, u, S, C) => {
    street(S, CHAIR[0], CHAIR[1], 1.2, 0.85, 8);
    const tl = w('l23', 4), k = clamp((T - ls('l23') + 0.1) / (tl - ls('l23') + 0.1));
    const cy = lerp(1.1, CH_UP, smooth(0, 0.7, k)) + Math.sin(T * 1.3) * 0.2;
    S.chair.position.set(CHAIR[0], cy, CHAIR[1]); S.chair.updateMatrixWorld(true);
    const top = S.chair.userData.top.getWorldPosition(new THREE.Vector3());
    gmaSits(S, cy, k > 0.95 ? 'laugh' : 'determined', { armL: [-2.6, 0, -0.5], armR: [-2.6, 0, 0.5] });
    S.bal.bunch([top.x, top.y, top.z], 200, T, { seed: 7, len: 3.0 });
    const fy = lerp(CH_UP + 28, CH_UP + 3.4, easeIn(k));
    S.put(S.max, CHAIR[0] - 0.6, CHAIR[1] + 0.8, 0.2, { armL: [-2.8, 0, -0.6], armR: [-2.8, 0, 0.6], legL: [-0.5, 0, 0], legR: [0.3, 0, 0] }, k < 1 ? 'scream' : 'laugh', fy + 1.2);
    S.put(S.me, CHAIR[0] + 0.9, CHAIR[1] + 0.6, -0.2, { armL: [-2.8, 0, -0.6], armR: [-2.8, 0, 0.6], legL: [0.4, 0, 0], legR: [-0.4, 0, 0] }, k < 1 ? 'scream' : 'laugh', fy);
    holding(S, S.max, 1, T, { gold: 0, len: 2.0, s: 0.8 });
    cam(C, T, u, [CHAIR[0] + 12, CH_UP + 1, CHAIR[1] + 24], [CHAIR[0] + 11, CH_UP + 3, CHAIR[1] + 22], [CHAIR[0], CH_UP + 7, CHAIR[1]], [CHAIR[0], CH_UP + 4, CHAIR[1]], 52, 0.02);
  }, { chip: "GRANDMA'S CHAIR", hud: () => hud(200) });
  // 44. "Two hundred balloons. A very soft landing.": the chair sinks slowly to the lawn at sunset; cookies
  add(w('l23', 6) - 0.08, 'town', SUN, (T, t, u, S, C) => {
    street(S, CHAIR[0], CHAIR[1], 1.2, 0.9, 6);
    const k = smooth(w('l23', 6), le('l23') + 0.4, T), cy = lerp(CH_UP, 1.1, k) + Math.sin(T * 1.3) * 0.2;
    S.chair.position.set(CHAIR[0], cy, CHAIR[1]); S.chair.rotation.set(Math.sin(T * 1.6) * 0.05, 0, 0); S.chair.updateMatrixWorld(true);
    const top = S.chair.userData.top.getWorldPosition(new THREE.Vector3());
    gmaSits(S, cy, 'happy', { armR: [-1.3, 0, 0.2] }); S.plate.visible = T > w('l23', 9);
    S.bal.bunch([top.x, top.y, top.z], 200, T, { seed: 7, len: 3.0 });
    S.put(S.max, CHAIR[0] - 0.7, CHAIR[1] + 1.6, 0.1, SIT({ armR: [-2.6, 0, 0.15] }), 'laugh', cy + 3.0);
    S.put(S.me, CHAIR[0] + 0.9, CHAIR[1] + 1.5, -0.1, SIT(), 'laugh', cy + 2.9);
    holding(S, S.max, 1, T, { gold: 0, len: 2.0, s: 0.8 });
    cam(C, T, u, [CHAIR[0] + 14, 9, CHAIR[1] + 30], [CHAIR[0] + 12, 6, CHAIR[1] + 26], [CHAIR[0], 11, CHAIR[1] - 2], [CHAIR[0], 6.5, CHAIR[1] - 2], 50, 0.015);
  }, { chip: 'SOFT LANDING', hud: () => hud(200) });

  // ===== THAT NIGHT =====
  // the ceiling of Max's room, packed with balloons; short strings hanging down
  const ceiling = (S, T, extra = -1e9) => {
    let i = 0;
    for (let gx = -11.6; gx <= 11.6; gx += 1.45) for (let gz = -9.6; gz <= 9.4; gz += 1.5) {
      const j = (i * 37) % 7, p = [ROOM[0] + gx + Math.sin(i * 1.7) * 0.3, ROOM_H - 1.05 - (i % 3) * 0.12 + Math.sin(T * 0.8 + i) * 0.04, ROOM[1] + gz + Math.cos(i * 2.3) * 0.3];
      S.bal.one(p, [p[0] + Math.sin(i) * 0.2, p[1] - 2.0 - (i % 4) * 0.35, p[2]], [0xff3b4e, 0xffd23a, 0x2f8fff, 0x3ed27a, 0xff6fc0, 0xff8a2a, 0x9b5cff][j], 0.6, { T, appear: i === 61 ? extra : -1e9 });
      i++;
    }
  };
  const goldOnBed = (S, T, tie = 1) => {
    S.post.updateMatrixWorld(true); const p = S.post.getWorldPosition(new THREE.Vector3());
    const h = S.hand(S.max, 'R'), a = tie >= 1 ? [p.x, p.y, p.z] : lerpV(h, [p.x, p.y, p.z], tie);
    S.bal.one([a[0] - 0.4 + Math.sin(T * 0.9) * 0.15, a[1] + 4.2, a[2] + 0.6], a, null, 0.8, { gold: true, T });
  };
  const maxBed = (S, T, face, pose = {}) => S.put(S.max, BED[0], BED[1] - 2.6, 0, SIT({ legL: [-1.5, 0, 0], legR: [-1.5, 0, 0], ...pose }), face, 2.3);
  const ME_R = [BED[0] + 4.6, BED[1] + 3.6];
  // 45. l24 "Max still gets a balloon every time he smiles.": he smiles in bed; pop, one more on the ceiling
  add(ls('l24') - 0.12, 'room', NIGHT, (T, t, u, S, C) => {
    S.reset();
    const tA = w('l24', 8) + 0.05;
    maxBed(S, T, T > w('l24', 7) ? 'hugeGrin' : 'sleep', { armR: [-0.4, 0, 0.3] });
    ceiling(S, T, tA);
    goldOnBed(S, T, 0);
    spark(S, [ROOM[0] - 1, ROOM_H - 1.4, ROOM[1] - 1], T, tA, 3);
    cam(C, T, u, [ROOM[0] + 5, 7.5, ROOM[1] + 9], [ROOM[0] + 4.2, 7.8, ROOM[1] + 8], [BED[0] + 0.5, 5.6, BED[1] - 3], [BED[0] + 0.5, 7.0, BED[1] - 3], 50, 0.01);
  }, { chip: 'EVERY SMILE' });
  // 46. "But the only one he ties to his bed... is mine.": he ties the gold one to the bed post; push in
  add(w('l24', 9) - 0.08, 'room', NIGHT, (T, t, u, S, C) => {
    S.reset();
    const tie = smooth(w('l24', 13), w('l24', 17), T);
    maxBed(S, T, 'sweet', { armR: [lerp(-1.6, -1.2, tie), 0, lerp(0.6, 1.1, tie)] });
    ceiling(S, T);
    goldOnBed(S, T, tie);
    cam(C, T, u, [BED[0] + 5.5, 6.8, BED[1] + 12], [BED[0] + 1.0, 6.8, BED[1] + 8.5], [BED[0] + 1.6, 5.8, BED[1] - 4], [BED[0] + 2.4, 6.8, BED[1] - 4.6], 46, 0.008);
  }, { chip: 'MINE 💛' });
  // 47. mx3 "Your feet stink too.": the cheekiest grin
  add(ls('mx3') - 0.1, 'room', NIGHT, (T, t, u, S, C) => {
    S.reset();
    maxBed(S, T, T > w('mx3', 1) ? 'winkGrin' : 'grin', { head: [0, 0.35, 0.1] });
    ceiling(S, T); goldOnBed(S, T, 1);
    const h = S.headTop(S.max);
    cam(C, T, u, [h[0] + 2.6, h[1] - 1.2, h[2] + 6], [h[0] + 2.3, h[1] - 1.2, h[2] + 5.4], [h[0], h[1] - 1.4, h[2]], null, 42, 0.006);
  });
  // 48. l25 "Pop.": my balloon pops; we both crack up; pull back out of the room
  add(ls('l25') - 0.1, 'room', NIGHT, (T, t, u, S, C) => {
    S.reset();
    const tp = ls('l25') + 0.02;
    maxBed(S, T, T > tp + 0.3 ? 'laugh' : 'winkGrin');
    ceiling(S, T); goldOnBed(S, T, 1);
    S.put(S.me, ME_R[0], ME_R[1], -0.6, T > tp ? { armR: [-0.4, 0, 0.3], armL: [-0.4, 0, -0.3], lean: -0.1 } : { armR: [-0.95, 0, 0.12] }, T > tp + 0.25 ? 'laugh' : T > tp ? 'shock' : 'smirk');
    holding(S, S.me, 1, T, { color: 0x2f8fff, len: 2.4, pop: () => tp });
    const b = smooth(tp + 0.6, D, T);
    cam(C, T, u, [BED[0] + 9.5, 6.4, BED[1] + 11], [BED[0] + 10, 8.0, BED[1] + 15], [BED[0] + 3.6, 5.0, BED[1] - 1.5], [BED[0] + 2.4, 7.0, BED[1] - 2], lerp(46, 52, b), 0.008);
  }, { chip: 'POP!', hud: (T) => hud(T > ls('l25') + 0.02 ? 0 : 1, T > ls('l25') + 0.02) });

  shots.sort((a, b) => a.start - b.start);
  return { shots };
}
