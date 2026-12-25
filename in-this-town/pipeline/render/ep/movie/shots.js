// Shot list for the new scenes of "In This Town: The Movie" (landscape, 1920x1080). The movie is five chapters (Parts 15,
// 19, 43, 44 and the new one, "The Surprise"); this timeline holds the cold open, the title, the bridges between the
// chapters with their chapter cards, and all of Chapter 5. The assembly cuts it at C1..C4 and drops the four chapters in.
// Checklist: a face close-up hook with the bell sting under "In this town"; faces held; a reaction after every reveal;
// the camera always moves; the loop clue (the willow) is in two early shots and is the big reveal; the last line loops
// to the first.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeMovie, SQ, CTREE, STAGE, BELL, BAKERY, HOME, ROCK, ROCK_SEAT, WILLOW, SHELLY_UW, POND, BENCH, BENCH_RY, SEAT_Y,
  SH_HOME, PARTY, SUNNY, CART0, PLAN } from './sets.js';

export const makers = { town: () => makeMovie() };
export const captionStyle = { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.35,
  emoji: { secret: '🤫', willow: '🌳', surprise: '🎉', surprised: '😲', balloons: '🎈', cake: '🎂', cherries: '🍒', chocolate: '🍫',
    pickles: '🐶', tortoise: '🐢', tree: '🌳', disguise: '🥸', gone: '😱', crumbs: '🍪' } };
export const chipStyle = { y: 0.155 };
export const style = { roblox: true };

let CARDS = [];   // [t0, t1, kicker, title, sub] for the overlay
export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s;
  const le = (id) => line(id).e;
  const w = (id, i) => line(id).words[i].s;
  const we = (id, i) => line(id).words[i].e;

  // where the assembly cuts in the four chapters, and the cards
  const C1 = ls('n10') - 0.6, C2 = ls('n20') - 0.6, C3 = ls('n30') - 0.6, C4 = ls('n40') - 3.9;
  const TITLE0 = le('n07') + 0.35, CH1 = C1 - 3.0;
  const K2 = le('n13') + 0.3, K3 = le('n23') + 0.3, K4 = le('n32') + 0.3, K5 = C4 + 0.25, K5e = ls('n40') - 0.3;
  const END0 = le('n70') + 0.7;
  CARDS = [
    [TITLE0, CH1 - 0.05, '', 'IN THIS TOWN', 'THE MOVIE'],
    [CH1, C1, 'CHAPTER 1', 'ONE WORD', ''],
    [K2, C2, 'CHAPTER 2', 'THE HIDE-AND-SEEK CHAMPION', ''],
    [K3, C3, 'CHAPTER 3', 'GRANDMA IS THE SEEKER', ''],
    [K4, C4, 'CHAPTER 4', "SIR SHELLY'S ONE WORD", ''],
    [K5, K5e, 'CHAPTER 5', 'THE SURPRISE', ''],
    [END0, 999, '', 'THE END', ''],
  ];

  const cam = (C, T, u, a, b, la, lb, fov = 45, shake = 0.02, e = ease, roll = 0) => {
    const k = e(clamp(u));
    const p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    const s = shake;
    C.position.set(p[0] + noise1(T * 0.9, 1) * s, p[1] + noise1(T * 0.8, 2) * s, p[2] + noise1(T * 0.7, 3) * s);
    C.up.set(0, 1, 0);
    C.lookAt(l[0] + noise1(T * 0.6, 4) * s * 0.6, l[1] + noise1(T * 0.5, 5) * s * 0.6, l[2]);
    if (roll) C.rotateZ(roll);
    C.fov = fov; C.near = 0.2; C.far = 5000; C.updateProjectionMatrix();
  };
  const flashIn = (fx, t, d = 0.18, a = 0.8) => { if (t >= 0) fx.flash = Math.max(fx.flash || 0, a * (1 - clamp(t / d))); };
  const talk = (T, id, open = 'happy', closed = 'smile') => {
    const L = line(id); if (T < L.s || T > L.e) return closed;
    for (let i = 0; i < L.words.length; i++) { const s = L.words[i].s, e = we(id, i); if (T >= s && T < e) return (T - s) / Math.max(0.08, e - s) < 0.6 ? open : closed; }
    return closed;
  };
  const V = new THREE.Vector3();
  const headOf = (c) => { c.root.updateMatrixWorld(true); c.head.getWorldPosition(V); const k = c.root.scale.x; return [V.x, V.y + 0.6 * k, V.z]; };
  const faceCam = (C, T, u, c, { d0 = 6.6, d1 = 5.9, side = 0.25, dy = 0.2, ly = 0, ox = 0, fov = 40, shake = 0.005 } = {}) => {
    const h = headOf(c), a = c.root.rotation.y + side;
    const p = (d) => [h[0] + Math.sin(a) * d + ox, h[1] + dy, h[2] + Math.cos(a) * d];
    cam(C, T, u, p(d0), p(d1), [h[0] + ox, h[1] + ly, h[2]], null, fov, shake);
  };
  const shel = (S, x, z, ry, p = {}, f = 'neutral', y = 0, t = S.shelly) => { t.root.visible = true; t.at(x, y, z, ry); t.pose(p); t.setFace(f); return t; };
  const headT = (t) => { t.root.updateMatrixWorld(true); t.head.getWorldPosition(V); return [V.x, V.y, V.z]; };
  const tCam = (C, T, u, t, { d0 = 4.6, d1 = 3.8, side = 0.3, dy = 0.35, ly = 0, fov = 40, shake = 0.004 } = {}) => {
    const h = headT(t), a = t.root.rotation.y + side;
    const p = (d) => [h[0] + Math.sin(a) * d, h[1] + dy, h[2] + Math.cos(a) * d];
    cam(C, T, u, p(d0), p(d1), [h[0], h[1] + ly, h[2]], null, fov, shake);
  };
  const dogHead = (d) => { d.root.updateMatrixWorld(true); d.head.getWorldPosition(V); return [V.x, V.y, V.z]; };
  const dogCam = (C, T, u, d, a, d0, d1, dy = 0.3, fov = 40) => { const h = dogHead(d); cam(C, T, u, [h[0] + Math.sin(a) * d0, h[1] + dy, h[2] + Math.cos(a) * d0], [h[0] + Math.sin(a) * d1, h[1] + dy * 0.7, h[2] + Math.cos(a) * d1], h, null, fov, 0.005); };
  const blink = (T, f, every = 3.1, ph = 0) => (((T + ph) % every) < 0.13 ? 'blink' : f);
  const shots = [];
  const add = (start, set, fx, run, extra = {}) => shots.push({ start, set, fx, run, ...extra });

  const DAY = { exposure: 1.02, bloom: [0.4, 0.5, 0.85], vignette: 0.2, sat: 1.16 };
  const WARM = { exposure: 1.02, bloom: [0.45, 0.5, 0.85], vignette: 0.28, sat: 1.12 };
  const SUNSET = { exposure: 1.0, bloom: [0.5, 0.55, 0.8], vignette: 0.3, sat: 1.18 };
  const NIGHT = { exposure: 1.1, bloom: [0.7, 0.5, 0.8], vignette: 0.36, sat: 1.1 };
  const FLASH = { exposure: 1.06, bloom: [0.45, 0.5, 0.85], vignette: 0.42, sat: 0.7, sepia: 0.42 };
  const LAST = { exposure: 1.06, bloom: [0.6, 0.5, 0.8], vignette: 0.42, sat: 0.95, sepia: 0.16 };   // last summer (a softer memory)
  const LASTN = { ...LAST, exposure: 1.12 };
  const CARD = { exposure: 0.98, bloom: [0.45, 0.5, 0.85], vignette: 0.45, sat: 1.1 };

  // ---------- staging helpers ----------
  const town = (S, x, z, mood = 0, k = 1, front = false) => { S.reset(); S.setMood(mood); S.light(x, z, k, front); };
  const run = (T, rate = 13, amp = 1.0, x = {}) => ({ walk: T * rate, walkAmp: amp, lean: 0.22, ...x });
  const walkP = (T, rate = 8, amp = 0.55, x = {}) => ({ walk: T * rate, walkAmp: amp, ...x });
  const toward = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
  const D = 1.25;   // the porch deck top
  const count = (T, t0, t1, a, b) => Math.round(lerp(a, b, easeOut(clamp((T - t0) / (t1 - t0)))));
  const knitArms = (T, x = {}) => ({ armL: [-0.95 + Math.sin(T * 9) * 0.08, 0, 0.32], armR: [-0.95 - Math.sin(T * 9) * 0.08, 0, -0.32], ...x });
  const LAP = { armL: [-0.75, 0, 0.18], armR: [-0.75, 0, -0.18] };
  const HUSH = { armL: [-2.25, 0, 0.55], armR: [-0.5, 0, -0.15] };
  const rocker = (S, T, fc, knit = true, x = {}) => {
    const rock = Math.sin(T * 1.7) * (knit ? 0.05 : 0.02);
    S.chair.rotation.x = rock;
    if (knit) { S.grandma.root.add(S.knit); S.knit.visible = true; S.knit.position.set(0, 2.5, 1.55); }
    S.put(S.grandma, ROCK[0], ROCK[1] + 0.15, 0.25, { sit: true, ...(knit ? knitArms(T) : LAP), ...x }, fc, ROCK_SEAT);
    S.grandma.root.rotation.x = rock;
    return S.grandma;
  };
  const porch = (S, T, mood = 0) => town(S, HOME[0], HOME[1] + 6, mood, 1.0);
  const home = (S, p = {}, f = 'neutral') => shel(S, SH_HOME[0], SH_HOME[1], 0, p, f, D);
  const porchWide = (C, T, u) => cam(C, T, u, [-0.2, 8.4, 1.8], [-0.4, 7.4, -1.4], [-0.3, 4.0, -19.8], [-0.3, 3.8, -19.8], 42, 0.008);
  const ME_YARD = [2.2, -12.6], ME_YARD_RY = toward([2.2, -12.6], [ROCK[0], ROCK[1]]);
  // the bench (Part 19/43): Grandpa on the right, the paper up
  const READ_Y = 2.75, HIDE_Y = 4.45;
  const paperArms = (y) => { const k = clamp((y - READ_Y) / (HIDE_Y - READ_Y)); return { armL: lerpV([-1.2, 0, 0.06], [-1.62, 0, 0.06], k), armR: lerpV([-1.2, 0, -0.06], [-1.62, 0, -0.06], k) }; };
  const GP_X = BENCH[0] + 2.1, GM_X = BENCH[0] - 2.1, SEAT_Z = BENCH[1] + 0.25;
  const gpBench = (S, paperY, fc, x = {}) => { S.paper.visible = paperY > 0; if (paperY > 0) S.paper.position.set(0, paperY, 2.0); return S.put(S.grandpa, GP_X, SEAT_Z, BENCH_RY, { sit: true, ...(paperY > 0 ? paperArms(paperY) : LAP), ...x }, fc, SEAT_Y); };
  const park = (S, mood = 0, x = BENCH[0], z = BENCH[1] - 4, k = 1, front = true) => { town(S, x, z, mood, k, front); S.duckSwim(S.T || 0); };
  // the willow (the loop clue, and the reveal)
  const UW = SHELLY_UW, OPEN = 1.75;
  const SEAT = [UW[0] - 2.4, UW[1] + 0.2];   // the stump where Grandma sits, Sir Shelly beside her
  const willowT = (S, T, mood, k = 1, front = true, open = OPEN) => { town(S, UW[0], UW[1] + 6, mood, k, front); S.willow.sway(T); S.willow.open(open); S.duckSwim(T); };
  const gmStump = (S, T, f, x = {}) => S.put(S.grandma, SEAT[0], SEAT[1], 0.35, { sit: true, ...knitArms(T), ...x }, f, 0.3);
  const shellyBy = (S, f = 'neutral', p = {}) => shel(S, UW[0], UW[1] + 0.6, -0.25, { out: 0.8, ...p }, f);
  const GP_IN = [UW[0] - 0.9, UW[1] + 4.6];   // Grandpa, just inside the curtain
  // the party lawn
  const [PX, PZ] = PARTY;
  const party = (S, T, mood, k = 1.4, lit = 0) => { willowT(S, T, mood, k, true, 0); S.party.visible = true; S.lanternsOn(lit); S.bunches.forEach((b) => b.userData.sway(T)); };
  const CART_HIDE = [PX + 13.5, PZ + 0.5];
  const cartAt = (S, x, z, ry = 0, full = true) => { S.cart.visible = true; S.cart.position.set(x, 0, z); S.cart.rotation.y = ry; S.bday.g.visible = full; S.cherries.forEach((c) => { c.visible = full; }); };
  // the town, hiding behind the two tables and the bushes (rise: 0 hidden .. 1 standing; jump on top)
  const HIDE = (() => {
    const out = [];
    for (let k = 0; k < 5; k++) out.push([PX - 6.5 - 2.4 + k * 1.2 + Math.sin(-0.25) * 0, PZ - 2.0 + 2.2 + k * 0.3]);
    for (let k = 0; k < 5; k++) out.push([PX + 8.0 - 2.4 + k * 1.2, PZ - 1.0 + 2.2 - k * 0.3]);
    for (const [bx, bz] of [[PX - 0.5, PZ + 1.0], [PX + 3.2, PZ + 1.6], [PX - 3.8, PZ + 1.8]]) { out.push([bx - 0.8, bz + 2.0]); out.push([bx + 0.8, bz + 2.2]); }
    return out;
  })();
  const hidden = (S, T, rise, face, mode = 'idle', look = [UW[0], UW[1]]) => {
    S.crowd44.people.forEach((p, k) => { const h = HIDE[k % HIDE.length]; p.x = h[0]; p.z = h[1]; p.y = lerp(-2.7, 0, rise) + (rise >= 1 && mode === 'cheer' ? 0 : 0); });
    S.crowd44.update(T, { mode, face, look, keep: (p) => p.i < HIDE.length });
  };
  const standUp = (S) => S.crowd44.people.forEach((p) => { p.y = 0; });

  // ===================== COLD OPEN =====================
  // 1. "In this town,": the hook: Grandma's face, close, her eyes come round to us (the bell sting under it)
  add(0, 'town', WARM, (T, t, u, S, C) => {
    porch(S, T);
    rocker(S, T, T < 0.55 ? 'sweet' : 'smug', true, { head: [0, lerp(0.35, 0, smooth(0.2, 0.7, T)), 0] });
    home(S, { out: 0.7 }, 'neutral');
    faceCam(C, T, u, S.grandma, { d0: 5.6, d1: 4.4, side: 0.1, dy: 0.15, ly: 0.05, fov: 38 });
  }, { chip: 'IN THIS TOWN...' });
  // 2. "my grandma knows everything.": the town hall bell swings (our signature)
  add(w('n01', 5) - 0.1, 'town', DAY, (T, t, u, S, C, fx) => {
    town(S, SQ[0], -80, 0, 1.2);
    const t0 = w('n01', 5) - 0.1;
    S.bell.rotation.z = Math.sin((T - t0) / 0.64 * Math.PI * 2) * 0.42 * Math.exp(-(T - t0) * 0.6);
    flashIn(fx, T - t0, 0.14, 0.2);
    cam(C, T, u, [BELL[0] + 3.4, 43.0, BELL[2] + 24], [BELL[0] + 1.8, 44.4, BELL[2] + 17], [BELL[0], 45.0, BELL[2]], null, 42, 0.02);
  });
  // 3. "Every secret.": chocolate on Grandma's slippers
  add(w('n02', 0) - 0.12, 'town', WARM, (T, t, u, S, C) => {
    porch(S, T);
    rocker(S, T, 'smug');
    S.chocSlip(true);
    const m = S.grandma.slipperMeshes[1]; m.updateMatrixWorld(true); m.getWorldPosition(V);
    cam(C, T, u, [V.x + 2.6, V.y + 1.0, V.z + 4.2], [V.x + 1.8, V.y + 0.7, V.z + 3.0], [V.x, V.y + 0.2, V.z], null, 40, 0.006);
  }, { hud: (T) => ({ icon: '🤫', text: 'EVERY SECRET', pop: T - w('n02', 0) }) });
  // 4. "Every hiding place.": the big willow by the duck pond (the clue)
  add(w('n02', 2) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    willowT(S, T, 0.1, 1.2, true, 0);
    cam(C, T, u, [WILLOW[0] + 14, 6.5, WILLOW[1] + 30], [WILLOW[0] + 10, 6.0, WILLOW[1] + 24], [WILLOW[0], 7, WILLOW[1]], [WILLOW[0], 6.6, WILLOW[1]], 44, 0.008);
  }, { hud: (T) => ({ icon: '🌳', text: 'EVERY HIDING PLACE', pop: T - w('n02', 2) }) });
  // 5. "Every single word.": Grandma, finger to her lips
  add(w('n02', 5) - 0.1, 'town', WARM, (T, t, u, S, C) => {
    porch(S, T);
    rocker(S, T, T < w('n02', 7) ? 'hush' : 'wink', false, HUSH);
    faceCam(C, T, u, S.grandma, { d0: 5.8, d1: 5.0, side: 0.85, dy: 0.15, ly: -0.1 });
  }, { hud: (T) => ({ icon: '💬', text: 'EVERY WORD', pop: T - w('n02', 5) }) });
  // 6. "A dog with one word,": Pickles, chocolate all over his face
  add(ls('n03') - 0.05, 'town', DAY, (T, t, u, S, C) => {
    town(S, 8, -13, 0, 1.0);
    S.putDog(S.pickles, 8, -13.2, 0.35, { sit: true, wag: T * 14, head: [0.1, 0, Math.sin(T * 3) * 0.15], ears: 0.3 }); S.pickles.setFace(T > w('n03', 3) ? 'lick' : 'smug');
    dogCam(C, T, u, S.pickles, 0.6, 5.4, 4.2, 0.4);
  }, { chip: 'PICKLES' });
  // 7. "a grandpa nobody could find,": the bench, the newspaper up
  add(ls('n04') - 0.05, 'town', DAY, (T, t, u, S, C) => {
    park(S, 0); S.duckSwim(T);
    gpBench(S, HIDE_Y, 'smug');
    cam(C, T, u, [BENCH[0] + 5.5, 4.4, BENCH[1] - 9.5], [BENCH[0] + 3.6, 4.0, BENCH[1] - 8.0], [GP_X, 3.6, SEAT_Z], null, 42, 0.008);
  }, { chip: 'GRANDPA' });
  // 8. "a tortoise who waited eighty years,": Sir Shelly, one slow blink
  add(ls('n05') - 0.05, 'town', WARM, (T, t, u, S, C) => {
    porch(S, T);
    rocker(S, T, 'sweet');
    const sh = home(S, { out: 0.85, up: 0.1 }, T > w('n05', 4) && T < w('n05', 4) + 0.4 ? 'blink' : 'neutral');
    tCam(C, T, u, sh, { d0: 4.6, d1: 3.5, side: 0.35, dy: 0.25 });
  }, { chip: 'SIR SHELLY', hud: (T) => (T > w('n05', 4) ? { icon: '🐢', text: '80 YEARS', pop: T - w('n05', 4) } : null) });
  // 9. "and a grandma who has never, ever been surprised.": the mayor pops up behind the porch rail with a party horn; she keeps knitting
  add(ls('n06') - 0.05, 'town', WARM, (T, t, u, S, C) => {
    porch(S, T);
    const pop = smooth(w('n06', 5) - 0.2, w('n06', 5) + 0.1, T);
    S.hats.mayor.visible = true;
    S.put(S.mayor, ROCK[0] + 4.4, ROCK[1] + 4.6, -1.55, { armL: [-2.6, 0, 0.4], armR: [-2.6, 0, -0.4] }, pop > 0.5 ? 'hugeGrin' : 'nervous', lerp(-4.4, 0.0, pop) + (pop >= 1 ? Math.abs(Math.sin(T * 8)) * 0.2 : 0));
    rocker(S, T, T > w('n06', 7) ? 'smug' : 'sweet');
    S.confetti([ROCK[0] + 4.0, 6.5, ROCK[1] + 4.0], pop > 0.9 ? T - (w('n06', 5) + 0.1) : 0);
    cam(C, T, u, [ROCK[0] - 5.0, 6.0, ROCK[1] + 12.0], [ROCK[0] - 4.0, 5.6, ROCK[1] + 10.2], [ROCK[0] + 1.8, 4.6, ROCK[1] + 1.6], null, 44, 0.008);
  }, { hud: (T) => (T > w('n06', 8) ? { icon: '😐', text: '0 SURPRISES', pop: T - w('n06', 8) } : null) });
  // 10. "Until now.": a flash forward: her face under the willow, at sunset, shocked
  add(ls('n07') - 0.04, 'town', SUNSET, (T, t, u, S, C, fx) => {
    willowT(S, T, 1.12, 1.0, true);
    S.hats.grandma.visible = true;
    gmStump(S, T, 'shock', { armL: [-1.5, 0, 0.5], armR: [-1.5, 0, -0.5] });
    flashIn(fx, t, 0.12, 0.5);
    faceCam(C, T, u * 1.6, S.grandma, { d0: 7.6, d1: 5.0, side: 0.05, dy: 0.3, ly: 0.15, shake: 0.02 });
  }, { chip: 'UNTIL NOW' });
  // ---- the title: over the town, golden hour
  add(TITLE0 - 0.2, 'town', CARD, (T, t, u, S, C) => {
    town(S, 0, -20, 0.7, 2.5);
    cam(C, T, u, [-40, 46, 90], [10, 40, 80], [-30, 4, -30], [0, 4, -30], 50, 0.01, (x) => x);
  });
  // ---- Chapter 1 card: the square, the stage of the summer fair
  add(CH1, 'town', CARD, (T, t, u, S, C) => {
    town(S, STAGE[0], STAGE[1] + 10, 0, 1.4);
    S.banNow.visible = false; S.banFair.visible = true; S.fairCake.g.visible = true;
    cam(C, T, u, [STAGE[0] + 18, 12, STAGE[1] + 40], [STAGE[0] + 10, 10, STAGE[1] + 34], [STAGE[0], 6, STAGE[1]], null, 44, 0.008, (x) => x);
  });

  // ===================== AFTER CHAPTER 1 =====================
  // 11. "I asked Grandma about those chocolate slippers.": me in the yard, pointing at her feet
  add(C1, 'town', WARM, (T, t, u, S, C) => {
    porch(S, T);
    rocker(S, T, 'sweet', true);
    S.chocSlip(true);
    S.put(S.me, ME_YARD[0], ME_YARD[1], ME_YARD_RY, { armR: [-1.0 - Math.sin(T * 6) * 0.08, 0.2, -0.15], armL: [-0.2, 0, 0.1] }, talk(T, 'n10', 'gasp', 'worried'));
    cam(C, T, u, [-7.6, 5.0, -7.4], [-6.6, 4.8, -8.8], [0.0, 3.4, -15.6], null, 42, 0.008);
  });
  // 12. "About a hundred times.": my face, the counter racing
  add(w('n10', 7) - 0.1, 'town', WARM, (T, t, u, S, C) => {
    porch(S, T);
    rocker(S, T, 'sweet', true);
    S.put(S.me, ME_YARD[0], ME_YARD[1], ME_YARD_RY, { armL: [-1.3, 0, 0.5], armR: [-1.3, 0, -0.5] }, 'annoyed');
    faceCam(C, T, u, S.me, { d0: 6.0, d1: 5.0, side: 0.2, dy: 0.2 });
  }, { hud: (T) => { const n = count(T, w('n10', 7), we('n10', 10), 1, 100); return { icon: '🙋', text: 'ASKED ×' + n, pop: n === 100 ? T - we('n10', 10) : null }; } });
  // 13. "Some secrets, sweetie, you have to wait for.": Grandma, sly; a wink on "wait for"
  add(ls('gm01') - 0.08, 'town', WARM, (T, t, u, S, C) => {
    porch(S, T);
    rocker(S, T, T > w('gm01', 6) ? 'wink' : talk(T, 'gm01', 'softTalk', 'smug'), true, { head: [0, 0.2, 0] });
    faceCam(C, T, u, S.grandma, { d0: 5.8, d1: 4.8, side: 0.45, dy: 0.2, ly: 0.05 });
  });
  // 14. "And that was all she would say.": me, arms crossed; Pickles licks the chocolate off her slipper
  add(ls('n11') - 0.05, 'town', WARM, (T, t, u, S, C) => {
    porch(S, T);
    rocker(S, T, 'smug', true);
    S.chocSlip(true);
    S.put(S.me, ME_YARD[0] - 0.6, ME_YARD[1] - 0.6, ME_YARD_RY + 0.4, { armL: [-1.25, 0, 0.75], armR: [-1.25, 0, -0.75], head: [0, -0.3, 0] }, 'annoyed');
    S.putDog(S.pickles, ROCK[0] + 1.4, ROCK[1] + 2.4, -2.6, { head: [0.55 + Math.sin(T * 10) * 0.1, 0, 0], wag: T * 12 }, D); S.pickles.setFace('lick'); S.pickChoc.visible = false;
    cam(C, T, u, [-6.8, 3.8, -8.4], [-6.0, 3.8, -9.6], [0.0, 2.6, -16.2], null, 44, 0.006);
  });
  // 15. "Then summer ended.": the sun races across the sky over Main Street
  add(ls('n12') - 0.05, 'town', DAY, (T, t, u, S, C) => {
    const k = clamp((T - ls('n12')) / 0.9);
    town(S, 20, -10, Math.sin(k * Math.PI) * 1.4, 1.4);
    cam(C, T, u, [60, 9, 6], [52, 10, 4], [0, 6, -14], [-6, 7, -14], 48, 0.01, (x) => x);
  });
  // 16. "And it was the biggest day of the whole year.": the square fills up
  add(w('n12', 3) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    town(S, SQ[0] + 8, SQ[1] - 6, 0, 1.6);
    S.banNow.visible = false;
    S.crowd.update(T, { mode: 'cheer', face: 'happy', look: [CTREE[0], CTREE[1]] });
    cam(C, T, u, [SQ[0] + 34, 28, SQ[1] + 34], [SQ[0] + 30, 18, SQ[1] + 26], [SQ[0], 4, SQ[1] - 6], [SQ[0] + 2, 5, SQ[1] - 6], 48, 0.02);
  }, { chip: 'THE BIGGEST DAY' });
  // 17. "Hide and seek day.": confetti over the counting tree
  add(ls('n13') - 0.08, 'town', DAY, (T, t, u, S, C) => {
    town(S, CTREE[0], CTREE[1] + 6, 0, 1.4);
    S.banNow.visible = false;
    S.crowd.update(T, { mode: 'cheer', face: 'laugh', look: [CTREE[0], CTREE[1]] });
    S.confetti([CTREE[0], 9, CTREE[1] + 3], T - ls('n13') + 0.3);
    cam(C, T, u, [CTREE[0] + 8, 7, CTREE[1] + 24], [CTREE[0] + 5, 8, CTREE[1] + 19], [CTREE[0], 7, CTREE[1]], null, 46, 0.012);
  }, { hud: (T) => ({ icon: '🙈', text: 'HIDE & SEEK DAY', pop: T - w('n13', 0) }) });
  // ---- Chapter 2 card: the bench, the paper up
  add(K2, 'town', CARD, (T, t, u, S, C) => {
    park(S, 0); S.duckSwim(T);
    gpBench(S, HIDE_Y, 'smug');
    cam(C, T, u, [BENCH[0] - 10, 6, BENCH[1] - 14], [BENCH[0] - 6, 5, BENCH[1] - 12], [BENCH[0], 3, BENCH[1]], null, 44, 0.006, (x) => x);
  });

  // ===================== AFTER CHAPTER 2 =====================
  // 18. "So Grandpa won again. Fifty years in a row.": his trophies, the big 50
  add(C2, 'town', WARM, (T, t, u, S, C) => {
    porch(S, T);
    S.trophies.visible = true; S.bigTrophy.visible = true;
    S.put(S.grandpa, 2.6, -16.4, 0.15, { armR: [-2.6 + Math.sin(T * 6) * 0.1, 0, -0.2], armL: [-0.3, 0, 0.2] }, 'hugeGrin', D);
    cam(C, T, u, [-2.2, 5.6, -7.6], [-1.2, 5.4, -9.4], [2.2, 5.0, -16.6], null, 44, 0.008);
  }, { hud: (T) => { const n = count(T, w('n20', 4) - 0.2, we('n20', 8), 1, 50); return T > w('n20', 4) - 0.2 ? { icon: '🏆', text: n + ' IN A ROW', pop: n === 50 ? T - we('n20', 8) : null } : null; } });
  // 19. "And the mayor did not take it well.": the mayor, red in the face
  add(ls('n21') - 0.06, 'town', DAY, (T, t, u, S, C) => {
    town(S, STAGE[0] + 4, STAGE[1] + 2, 0, 1.0);
    S.banNow.visible = false;
    S.put(S.mayor, STAGE[0] + 4, STAGE[1] - 3.4, 0.1, { armL: [-0.2, 0, 0.5 + Math.sin(T * 14) * 0.05], armR: [-0.2, 0, -0.5] }, T > w('n21', 4) ? 'furious' : 'angry', 2.4);
    faceCam(C, T, u, S.mayor, { d0: 8.0, d1: 6.6, side: -0.15, dy: 0.2, shake: 0.01 });
  });
  // 20. "Fifty years!": the mayor at the podium, megaphone up, the square below
  add(ls('m01') - 0.06, 'town', DAY, (T, t, u, S, C) => {
    town(S, STAGE[0] + 4, STAGE[1] + 8, 0, 1.4);
    S.banNow.visible = false; S.meggy.visible = true;
    S.put(S.mayor, STAGE[0] + 4, STAGE[1] - 5.2, 0, { armR: [-1.45, 0, -0.1], armL: [-2.6 + Math.sin(T * 9) * 0.2, 0, 0.4] }, talk(T, 'm01', 'yell', 'angry'), 2.4);
    S.crowd.update(T, { mode: 'idle', face: 'gasp', look: [STAGE[0] + 4, STAGE[1]] });
    cam(C, T, u, [STAGE[0] - 3, 6.4, STAGE[1] + 15], [STAGE[0], 6.6, STAGE[1] + 11.5], [STAGE[0] + 4, 6.8, STAGE[1] - 5], null, 44, 0.012);
  });
  // 21. "Next year, we find that man. Whatever it takes!": close, the megaphone shaking
  add(w('m01', 2) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    town(S, STAGE[0] + 4, STAGE[1] + 8, 0, 1.4);
    S.banNow.visible = false; S.meggy.visible = true;
    S.put(S.mayor, STAGE[0] + 4, STAGE[1] - 5.2, -0.2, { armR: [-1.1, 0, -0.35], armL: [-0.4, 0, 0.5 + Math.sin(T * 9) * 0.1] }, talk(T, 'm01', 'yell', 'furious'), 2.4);
    faceCam(C, T, u, S.mayor, { d0: 9.0, d1: 7.4, side: 0.85, dy: 0.3, shake: 0.04 });
  });
  // 22. "He practiced all year.": the mayor with binoculars, behind a bush
  const mayorSearch = (S, T, f) => {
    town(S, CTREE[0] + 10, CTREE[1] + 14, 0, 1.2);
    S.banNow.visible = false; S.mBino.visible = true;
    S.put(S.mayor, CTREE[0] + 9, CTREE[1] + 14, -0.6 + Math.sin(T * 1.6) * 0.5, { armL: [-2.2, 0, 0.35], armR: [-2.2, 0, -0.35], lean: 0.18 }, f);
  };
  add(ls('n22') - 0.06, 'town', DAY, (T, t, u, S, C) => {
    mayorSearch(S, T, 'determined');
    cam(C, T, u, [CTREE[0] + 1, 4.6, CTREE[1] + 24], [CTREE[0] + 3, 4.8, CTREE[1] + 22], [CTREE[0] + 9, 4.6, CTREE[1] + 14], null, 44, 0.01);
  }, { hud: (T) => ({ icon: '🔭', text: 'PRACTICE: DAY ' + count(T, ls('n22'), w('n22', 3) + 0.4, 1, 364), pop: null }) });
  // 23. "He even practiced on his own cat.": the cat is sitting right on his hat
  add(w('n22', 4) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    mayorSearch(S, T, 'determined');
    S.catOnHat(true); S.cat.pose({ sit: true, tail: Math.sin(T * 2) * 0.4 }); S.cat.setFace('smug');
    faceCam(C, T, u, S.mayor, { d0: 12.5, d1: 10.8, side: 0.3, dy: 1.6, ly: 1.7, fov: 42 });
  });
  // 24. "The cat won.": the cat, close, one slow blink
  add(ls('n23') - 0.06, 'town', DAY, (T, t, u, S, C) => {
    mayorSearch(S, T, 'annoyed');
    S.catOnHat(true); S.cat.pose({ sit: true, tail: Math.sin(T * 2) * 0.4 }); S.cat.setFace(T > w('n23', 2) + 0.2 && T < w('n23', 2) + 0.55 ? 'sleep' : 'smug');
    dogCam(C, T, u, S.cat, S.mayor.root.rotation.y + 0.35, 4.2, 3.4, 0.35);
  }, { hud: (T) => (T > w('n23', 2) ? { icon: '🐱', text: 'CAT: 1  MAYOR: 0', pop: T - w('n23', 2) } : null) });
  // ---- Chapter 3 card: the square, the counting tree
  add(K3, 'town', CARD, (T, t, u, S, C) => {
    town(S, CTREE[0], CTREE[1], 0, 1.6);
    S.banNow.visible = false;
    S.put(S.grandmaSeek, CTREE[0] + 1.5, CTREE[1] + 4, 0.3, { armL: [-0.3, 0, 0.2], armR: [-0.4, 0, -0.2] }, 'smug');
    cam(C, T, u, [CTREE[0] + 20, 14, CTREE[1] + 30], [CTREE[0] + 14, 11, CTREE[1] + 25], [CTREE[0], 5, CTREE[1]], null, 44, 0.008, (x) => x);
  });

  // ===================== AFTER CHAPTER 3 =====================
  // 25. "Fifty years. Grandma knew where Grandpa was hiding for fifty years,": the bench at sunset, the two of them
  add(C3, 'town', SUNSET, (T, t, u, S, C) => {
    park(S, 1.05); S.duckSwim(T);
    gpBench(S, READ_Y, 'smile');
    S.put(S.grandma, GM_X, SEAT_Z, BENCH_RY, { sit: true, ...knitArms(T) }, 'sweet', SEAT_Y);
    cam(C, T, u, [BENCH[0] - 1.0, 4.4, BENCH[1] - 11], [BENCH[0] - 0.6, 4.2, BENCH[1] - 8.6], [BENCH[0], 3.4, BENCH[1]], null, 44, 0.006);
  });
  // 26. "and she never said a word.": her face, a small knowing smile
  add(w('n30', 11) - 0.1, 'town', SUNSET, (T, t, u, S, C) => {
    park(S, 1.05); S.duckSwim(T);
    gpBench(S, READ_Y, 'smile');
    S.put(S.grandma, GM_X, SEAT_Z, BENCH_RY, { sit: true, ...knitArms(T), head: [0, 0.25, 0] }, ((T + 0.3) % 2.2) < 0.13 ? 'sleep' : 'smug', SEAT_Y);
    faceCam(C, T, u, S.grandma, { d0: 5.4, d1: 4.4, side: 0.35, dy: 0.05, ly: -0.2 });
  }, { hud: () => ({ icon: '🤐', text: '0 WORDS' }) });
  // 27. "Which made me wonder. What else does Grandma know?": me, at night, by the porch, eyes narrowed
  add(ls('n31') - 0.06, 'town', NIGHT, (T, t, u, S, C) => {
    town(S, HOME[0], HOME[1] + 6, 2, 1.0);
    S.lampLight.position.set(-1.0, 7.6, -16.4); S.lampLight.distance = 18; S.lampLight.intensity = 2.2;
    rocker(S, T, 'sleep', false, { head: [0.25, 0, 0.12] });
    S.put(S.me, ME_YARD[0], ME_YARD[1] + 0.5, ME_YARD_RY, { armL: [-0.3, 0, 0.1], armR: [-1.6, 0.4, -0.3], head: [0.1, 0, 0] }, T > w('n31', 4) ? 'stare' : 'serious');
    faceCam(C, T, u, S.me, { d0: 6.2, d1: 5.0, side: -0.3, dy: 0.25 });
  });
  // 28. "I found out sooner than I thought.": my face, an idea
  add(ls('n32') - 0.06, 'town', NIGHT, (T, t, u, S, C) => {
    town(S, HOME[0], HOME[1] + 6, 2, 1.0);
    S.lampLight.position.set(-1.0, 7.6, -16.4); S.lampLight.distance = 18; S.lampLight.intensity = 2.2;
    S.put(S.me, ME_YARD[0], ME_YARD[1] + 0.5, ME_YARD_RY + 0.3, { armL: [-0.3, 0, 0.1], armR: [-0.3, 0, -0.1] }, 'gasp');
    faceCam(C, T, u, S.me, { d0: 5.6, d1: 4.6, side: 0.4, dy: 0.15 });
  });
  // 29. "Because Sir Shelly's eightieth birthday was coming.": Sir Shelly in a party hat
  add(w('n32', 7) - 0.08, 'town', WARM, (T, t, u, S, C) => {
    porch(S, T);
    rocker(S, T, 'sweet');
    S.hats.shelly.visible = true;
    const sh = home(S, { out: 0.85, up: 0.15, yaw: Math.sin(T * 0.8) * 0.12 }, blink(T, 'smile', 2.6));
    tCam(C, T, u, sh, { d0: 5.0, d1: 3.8, side: -0.3, dy: 0.4 });
  }, { hud: (T) => (T > w('n32', 10) ? { icon: '🎂', text: '80', pop: T - w('n32', 10) } : null) });
  // ---- Chapter 4 card: the porch, Sir Shelly's basket
  add(K4, 'town', CARD, (T, t, u, S, C) => {
    porch(S, T);
    rocker(S, T, 'sweet');
    home(S, { out: 0.75, yaw: Math.sin(T * 0.8) * 0.15 }, blink(T, 'neutral'));
    cam(C, T, u, [12, 9, 4], [6, 8, 2], [-0.3, 4.0, -19.8], null, 44, 0.006, (x) => x);
  });
  // ---- Chapter 5 card: the duck pond and the willow, morning
  add(K5 - 0.25, 'town', CARD, (T, t, u, S, C) => {
    willowT(S, T, 0.15, 1.8, true, 0);
    cam(C, T, u, [POND[0] + 34, 30, POND[1] + 52], [POND[0] + 26, 24, POND[1] + 44], [POND[0] - 8, 2, POND[1]], [POND[0] - 12, 3, POND[1]], 46, 0.008, (x) => x);
  });

  // ===================== CHAPTER 5: THE SURPRISE =====================
  // 30. "A week later, Grandma turned eighty too.": Grandma in a party hat, on the porch
  add(K5e, 'town', WARM, (T, t, u, S, C) => {
    porch(S, T);
    S.hats.grandma.visible = true; S.hats.shelly.visible = true;
    rocker(S, T, 'happy');
    home(S, { out: 0.8, up: 0.1 }, 'smile');
    cam(C, T, u, [3.4, 6.4, -6.2], [2.4, 6.0, -8.4], [-1.8, 4.4, -18.8], null, 42, 0.008);
  }, { chip: 'GRANDMA', hud: (T) => (T > w('n40', 5) - 0.1 ? { icon: '🎂', text: String(count(T, w('n40', 5) - 0.1, we('n40', 5), 1, 80)), pop: T - we('n40', 5) } : null) });
  // 31. "Just like Sir Shelly.": the two of them, side by side, the same hat, the same blink
  add(w('n40', 7) - 0.08, 'town', WARM, (T, t, u, S, C) => {
    porch(S, T);
    S.hats.grandma.visible = true; S.hats.shelly.visible = true;
    const b = T > w('n40', 10) && T < w('n40', 10) + 0.25;
    rocker(S, T, b ? 'sleep' : 'sweet', false, { head: [0, 0.3, 0.15] });
    home(S, { out: 0.9, up: 0.25, yaw: -0.35 }, b ? 'blink' : 'smile');
    cam(C, T, u, [0.6, 6.8, -10.4], [0.2, 6.6, -11.6], [-1.8, 5.6, -18.6], null, 42, 0.005);
  }, { hud: () => ({ icon: '🎂', text: '80 + 80' }) });
  // 32. "And the whole town wanted to throw her a surprise party.": a huddle in the square, heads together
  const huddle = (S, T, face, mode = 'idle', faceMix = null) => {
    town(S, SQ[0] + 6, SQ[1] + 6, 0, 1.2);
    S.banNow.visible = false;
    S.crowd44.people.forEach((p, k) => { const a = k / 16 * Math.PI * 2, r = 4.8 + (k % 2) * 1.6; p.x = SQ[0] + Math.sin(a) * r; p.z = SQ[1] + 6 + Math.cos(a) * r; p.y = 0; });
    S.crowd44.update(T, { mode, face, faceMix, look: [SQ[0], SQ[1] + 6], keep: (p) => p.i < 16 });
  };
  add(ls('n41') - 0.06, 'town', DAY, (T, t, u, S, C) => {
    huddle(S, T, 'grin');
    S.put(S.me, SQ[0] - 0.8, SQ[1] + 6.4, 0.6, { armL: [-1.4, 0, 0.3], armR: [-1.4, 0, -0.3] }, 'hugeGrin');
    S.put(S.mayor, SQ[0] + 1.6, SQ[1] + 5.2, -0.9, { armL: [-0.6, 0, 0.4], armR: [-0.6, 0, -0.4] }, 'grin');
    cam(C, T, u, [SQ[0] + 3, 15, SQ[1] + 18], [SQ[0] + 2, 12.5, SQ[1] + 14.5], [SQ[0], 3.2, SQ[1] + 6], null, 46, 0.008);
  }, { chip: 'SECRET MEETING', hud: (T) => (T > w('n41', 9) ? { icon: '🎉', text: 'SURPRISE PARTY', pop: T - w('n41', 9) } : null) });
  // 33. "There was just one problem.": the grins drop
  add(ls('n42') - 0.06, 'town', DAY, (T, t, u, S, C) => {
    huddle(S, T, T > w('n42', 4) ? 'worried' : 'grin');
    S.put(S.me, SQ[0] - 0.8, SQ[1] + 6.4, 0.6, {}, T > w('n42', 4) ? 'worried' : 'grin');
    S.put(S.mayor, SQ[0] + 1.6, SQ[1] + 5.2, -0.9, {}, T > w('n42', 4) ? 'worried' : 'grin');
    faceCam(C, T, u, S.mayor, { d0: 7.5, d1: 6.6, side: 0.7, dy: 3.6, ly: -0.2, fov: 44 });
  });
  // 34. "Nobody has ever surprised my grandma. Not once in eighty years.": Grandma knitting, as if she can hear every word
  add(w('n42', 5) - 0.08, 'town', WARM, (T, t, u, S, C) => {
    porch(S, T);
    rocker(S, T, T > w('n42', 11) ? 'smug' : 'sweet', true, { head: [0, T > w('n42', 11) ? 0.35 : 0, 0] });
    faceCam(C, T, u, S.grandma, { d0: 6.6, d1: 5.4, side: 0.3, dy: 0.2, ly: -0.6 });
  }, { hud: (T) => (T > w('n42', 11) ? { icon: '😐', text: '0 SURPRISES / 80 YEARS', color: '#ff6b6b', pop: T - w('n42', 11) } : null) });
  // 35. "The mayor hid eighty balloons behind the stage.": they bulge over the top of it; he shushes us
  add(ls('n43') - 0.06, 'town', DAY, (T, t, u, S, C) => {
    town(S, STAGE[0], STAGE[1] + 6, 0, 1.4);
    S.banNow.visible = false; S.stageBalloons.visible = true; S.stageBob(T);
    S.put(S.mayor, STAGE[0] + 9.5, STAGE[1] + 3, -0.4, HUSH, 'hush');
    cam(C, T, u, [STAGE[0] + 16, 7, STAGE[1] + 26], [STAGE[0] + 13, 7.5, STAGE[1] + 21], [STAGE[0] + 3, 7.5, STAGE[1] - 4], null, 46, 0.01);
  }, { hud: (T) => (T > w('n43', 3) ? { icon: '🎈', text: String(count(T, w('n43', 3), we('n43', 4), 1, 80)), pop: T - we('n43', 4) } : null) });
  // 36. "Ooh, blue.": Grandma walks past, looks up at them
  add(ls('gm10') - 0.04, 'town', DAY, (T, t, u, S, C) => {
    town(S, STAGE[0], STAGE[1] + 8, 0, 1.4);
    S.banNow.visible = false; S.stageBalloons.visible = true; S.stageBob(T);
    const x = STAGE[0] - 6 + (T - ls('gm10')) * 1.6;
    S.put(S.grandma, x, STAGE[1] + 9, Math.PI / 2 - 0.9, { ...walkP(T, 6, 0.3), head: [-0.35, -0.2, 0] }, talk(T, 'gm10', 'softTalk', 'happy'));
    faceCam(C, T, u, S.grandma, { d0: 7.0, d1: 6.2, side: 0.2, dy: -0.6, ly: 0.6 });
  });
  // 37. "My favourite.": the mayor behind the stage, his face falls
  add(w('gm10', 2) - 0.06, 'town', DAY, (T, t, u, S, C) => {
    town(S, STAGE[0], STAGE[1] + 6, 0, 1.4);
    S.banNow.visible = false; S.stageBalloons.visible = true; S.stageBob(T);
    S.put(S.mayor, STAGE[0] + 9.5, STAGE[1] + 3, -0.4, { armL: [-0.1, 0, 0.1], armR: [-0.1, 0, -0.1], head: [0.2, 0, 0] }, T > w('gm10', 3) ? 'cry' : 'shock');
    faceCam(C, T, u, S.mayor, { d0: 8.4, d1: 7.4, side: 0.15, dy: 0.2 });
  });
  // 38. "The baker made her a cake in secret, at midnight.": the bakery at night, one window lit
  add(ls('n44') - 0.06, 'town', NIGHT, (T, t, u, S, C) => {
    town(S, BAKERY[0], BAKERY[1] + 10, 2, 1.0);
    S.lampLight.position.set(BAKERY[0] - 2, 6, BAKERY[1] + 4); S.lampLight.distance = 22; S.lampLight.intensity = 3;
    S.put(S.baker, BAKERY[0] - 2.2, BAKERY[1] + 2.6, 0.2, { armR: [-1.4, 0, -0.2], armL: [-1.4 + Math.sin(T * 12) * 0.2, 0, 0.3] }, 'determined');
    cam(C, T, u, [BAKERY[0] + 4, 4.4, BAKERY[1] + 17], [BAKERY[0] + 2, 4.2, BAKERY[1] + 13], [BAKERY[0] - 2, 4, BAKERY[1] + 2], null, 44, 0.008);
  }, { chip: 'MIDNIGHT' });
  // 39. "The next morning, there was a note on the bakery door.": push in to it
  add(w('n44', 10) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    town(S, BAKERY[0], BAKERY[1] + 10, 0.05, 1.0);
    S.note.visible = true;
    const n = S.note.position;
    cam(C, T, u, [n.x + 6, 5.2, n.z + 14], [n.x + 1.2, 4.6, n.z + 4.8], [n.x, 4.4, n.z], null, 42, 0.006);
  }, { chip: 'THE NEXT MORNING' });
  // 40. "Extra cherries, please.": the note, big
  add(ls('gm11') - 0.04, 'town', DAY, (T, t, u, S, C) => {
    town(S, BAKERY[0], BAKERY[1] + 10, 0.05, 1.0);
    S.note.visible = true;
    const n = S.note.position;
    cam(C, T, u, [n.x + 0.5, 4.5, n.z + 3.0], [n.x + 0.2, 4.45, n.z + 2.3], [n.x, 4.4, n.z], null, 40, 0.003);
  });
  // 41. ...the baker reads it, mouth open
  add(we('gm11', 2) - 0.15, 'town', DAY, (T, t, u, S, C) => {
    town(S, BAKERY[0], BAKERY[1] + 10, 0.05, 1.0);
    S.note.visible = true;
    S.put(S.baker, S.note.position.x + 3.0, S.note.position.z + 2.2, 0.55, { armL: [-0.2, 0, 0.6], armR: [-0.2, 0, -0.6], head: [0, -0.3, 0] }, 'shock');
    faceCam(C, T, u, S.baker, { d0: 7.0, d1: 6.0, side: -0.1, dy: 0.1 });
  });
  // 42. "Mr. Ortiz dressed up as a tree outside her window, to keep watch.": a tree with binoculars, by the porch
  const ORTIZ_W = [-8.4, -14.6];
  add(w('n45', 1) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    porch(S, T);
    for (const m of S.ortizTree) m.visible = true;
    S.binoEye.visible = T > w('n45', 10);
    S.put(S.ortiz, ORTIZ_W[0], ORTIZ_W[1], 0.6, { armL: [-0.3, 0, 0.8], armR: [-0.3, 0, -0.8] }, T > w('n45', 10) ? 'serious' : 'nervous');
    faceCam(C, T, u, S.ortiz, { d0: 9.5, d1: 8.2, side: 0.25, dy: 0.6, ly: 0.6 });
  }, { chip: 'MR. ORTIZ' });
  // 43. "Grandma watered him. Every morning.": the watering can
  add(ls('n46') - 0.06, 'town', DAY, (T, t, u, S, C) => {
    porch(S, T);
    for (const m of S.ortizTree) m.visible = true;
    const gx = ORTIZ_W[0] + 3.2, gz = ORTIZ_W[1] + 1.4, gry = toward([gx, gz], ORTIZ_W);
    S.put(S.grandma, gx, gz, gry, { armR: [-1.25, 0, -0.1], armL: [-0.3, 0, 0.2] }, 'happy');
    S.gmCan.visible = true; S.gmCan.rotation.set(0.6, 0, 0);
    S.put(S.ortiz, ORTIZ_W[0], ORTIZ_W[1], 0.6, { armL: [-0.3, 0, 0.8], armR: [-0.3, 0, -0.8] }, 'shut');
    const r = S.gmCan.children[2]; r.updateMatrixWorld(true); r.getWorldPosition(V);
    S.water([V.x, V.y, V.z], [ORTIZ_W[0] + 0.3, 8.0, ORTIZ_W[1] + 0.2], T);
    cam(C, T, u, [ORTIZ_W[0] + 6.4, 6.8, ORTIZ_W[1] + 9.6], [ORTIZ_W[0] + 5.6, 6.4, ORTIZ_W[1] + 8.2], [ORTIZ_W[0] + 1.6, 5.4, ORTIZ_W[1] + 0.6], null, 46, 0.008);
  }, { hud: (T) => (T > w('n46', 3) ? { icon: '💧', text: 'EVERY MORNING', pop: T - w('n46', 3) } : null) });
  // 44. "I am... a wet tree.": Mr. Ortiz, dripping, deadpan
  add(ls('o10') - 0.06, 'town', DAY, (T, t, u, S, C) => {
    porch(S, T);
    for (const m of S.ortizTree) m.visible = true;
    S.put(S.ortiz, ORTIZ_W[0], ORTIZ_W[1], 0.6, { armL: [-0.3, 0, 0.8], armR: [-0.3, 0, -0.8] }, talk(T, 'o10', 'grumpTalk', 'annoyed'));
    const h = headOf(S.ortiz); S.drip([h[0], h[1] + 2.0, h[2]], T);
    faceCam(C, T, u, S.ortiz, { d0: 7.2, d1: 6.2, side: 0.1, dy: 0.4, ly: 0.2 });
  });
  // 45. "Even Sergeant Sniffles tried. He wore a disguise.": along the porch rail, glasses, mustache and hat
  add(ls('n47') - 0.06, 'town', DAY, (T, t, u, S, C) => {
    porch(S, T);
    rocker(S, T, 'sweet');
    S.disguise.visible = T > w('n47', 4) - 0.1; S.cap.visible = !S.disguise.visible;
    const x = -2 - (T - ls('n47')) * 1.4;
    S.putDog(S.sniff, x, -14.6, -Math.PI / 2, { walk: T * 7, head: [0.1, 0.3, 0], ears: 0.2, wag: T * 4 }); S.sniff.setFace('determined');
    cam(C, T, u, [x - 1.5, 5.6, -5.4], [x - 2.5, 5.2, -6.0], [x - 0.5, 2.4, -14.6], null, 44, 0.008);
  }, { hud: (T) => (T > w('n47', 7) ? { icon: '🥸', text: 'DISGUISE', pop: T - w('n47', 7) } : null) });
  // 46. "Hello, Sniffles.": she doesn't even look up
  add(ls('gm12') - 0.04, 'town', WARM, (T, t, u, S, C) => {
    porch(S, T);
    rocker(S, T, talk(T, 'gm12', 'softTalk', 'smug'), true);
    faceCam(C, T, u, S.grandma, { d0: 6.0, d1: 5.0, side: -0.35, dy: 0.2, ly: -0.5 });
  });
  // 47. ...his ears droop
  add(we('gm12', 1) - 0.2, 'town', WARM, (T, t, u, S, C) => {
    porch(S, T);
    S.disguise.visible = true; S.cap.visible = false;
    const k = smooth(we('gm12', 1) - 0.1, we('gm12', 1) + 0.4, T);
    S.putDog(S.sniff, 2.6, -13.4, -2.4, { sit: true, head: [0.2 + k * 0.4, 0, 0], ears: 0.2 - k * 0.6 }); S.sniff.setFace(k > 0.5 ? 'sad' : 'shock');
    dogCam(C, T, u, S.sniff, -2.4 + 0.3, 5.4, 4.6, 0.2);
  });
  // 48. "It's impossible. Nobody can surprise that woman.": the mayor gives up, the town behind him
  add(w('m10', 1) - 0.05, 'town', DAY, (T, t, u, S, C) => {
    huddle(S, T, 'worried');
    S.put(S.mayor, SQ[0] + 1.6, SQ[1] + 5.2, -0.2, { armL: [-1.0 + Math.sin(T * 5) * 0.1, 0, 1.0], armR: [-1.0, 0, -1.0] }, talk(T, 'm10', 'yell', 'cry'));
    faceCam(C, T, u, S.mayor, { d0: 7.4, d1: 6.6, side: -0.3, dy: 3.4, ly: -0.2 });
  });
  // 49. "Then I remembered something.": my face lights up
  add(ls('n48') - 0.06, 'town', DAY, (T, t, u, S, C) => {
    huddle(S, T, 'worried');
    S.put(S.me, SQ[0] - 0.8, SQ[1] + 6.4, 0.6, T > w('n48', 2) ? { armR: [-2.9, 0, -0.1], armL: [-0.2, 0, 0.1] } : {}, T > w('n48', 2) ? 'starry' : 'serious');
    faceCam(C, T, u, S.me, { d0: 6.2, d1: 5.4, side: 0.2, dy: 3.0, ly: -0.2 });
  }, { hud: (T) => (T > w('n48', 2) ? { icon: '💡', text: 'IDEA', pop: T - w('n48', 2) } : null) });
  // 50. "Grandma has been the seeker.": sepia, last year: Grandma the seeker finds everyone
  add(w('n48', 4) - 0.08, 'town', FLASH, (T, t, u, S, C) => {
    town(S, CTREE[0], CTREE[1] + 6, 0, 1.4);
    S.banNow.visible = false;
    S.put(S.grandmaSeek, CTREE[0] + 2, CTREE[1] + 6, 0.5, { armR: [-1.6, 0.2, -0.2], armL: [-0.3, 0, 0.2] }, 'smug');
    S.found.people.forEach((p, k) => { p.x = CTREE[0] - 12 + (k % 8) * 2.2; p.z = CTREE[1] + 2 + Math.floor(k / 8) * 2.4; p.y = 0; });
    S.found.update(T, { mode: 'idle', face: 'annoyed', look: [CTREE[0] + 2, CTREE[1] + 6], keep: (p) => p.i < 16 });
    cam(C, T, u, [CTREE[0] + 14, 6, CTREE[1] + 20], [CTREE[0] + 11, 6, CTREE[1] + 17], [CTREE[0] + 1, 4.4, CTREE[1] + 7], null, 46, 0.008);
  }, { chip: 'LAST YEAR', hud: () => ({ icon: '🔎', text: 'FOUND: EVERYBODY' }) });
  // 51. "But Grandma has never, ever hidden.": back to now, my finger up
  add(w('n48', 9) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    huddle(S, T, 'gasp');
    S.put(S.me, SQ[0] - 0.8, SQ[1] + 6.4, 0.9, { armR: [-2.9, 0, -0.1], armL: [-0.2, 0, 0.1] }, talk(T, 'n48', 'happy', 'grin'));
    faceCam(C, T, u, S.me, { d0: 6.0, d1: 5.2, side: -0.3, dy: 2.8, ly: -0.2 });
  }, { hud: (T) => (T > w('n48', 14) ? { icon: '🙈', text: 'TIMES HIDDEN: 0', pop: T - w('n48', 14) } : null) });
  // 52. "And when you're hiding, you can't see what everybody else is doing.": the huddle leans in; the chalkboard
  add(ls('n49') - 0.06, 'town', DAY, (T, t, u, S, C) => {
    town(S, PLAN[0], PLAN[1] + 8, 0, 1.2);
    S.banNow.visible = false; S.plan.visible = true;
    const pl = S.plan.position, ry = S.plan.rotation.y, fx = Math.sin(ry), fz = Math.cos(ry);
    S.put(S.me, pl.x + fx * 3.2 - fz * 4.6, pl.z + fz * 3.2 + fx * 4.6, ry + 0.9, { armR: [-1.6, 0.3, -0.2], armL: [-0.2, 0, 0.1] }, talk(T, 'n49', 'happy', 'smile'));
    S.crowd44.people.forEach((p, k) => { p.x = pl.x + fx * (10 + (k % 3) * 2.4) + fz * ((k / 3 | 0) * 2.6 - 7); p.z = pl.z + fz * (10 + (k % 3) * 2.4) - fx * ((k / 3 | 0) * 2.6 - 7); p.y = 0; });
    S.crowd44.update(T, { mode: 'idle', face: 'gasp', look: [pl.x, pl.z], keep: (p) => p.i < 15 });
    cam(C, T, u, [pl.x + fx * 17 + fz * 6, 6.0, pl.z + fz * 17 - fx * 6], [pl.x + fx * 14 + fz * 4, 5.8, pl.z + fz * 14 - fx * 4], [pl.x - fz * 1.5, 5.2, pl.z + fx * 1.5], null, 46, 0.01);
  }, { chip: 'THE PLAN' });
  // 53. "So on her birthday, Grandma hides, Grandpa seeks...": down the board, one line at a time
  const planAt = (S, ly, lz) => { const pl = S.plan.position, ry = S.plan.rotation.y; return [pl.x + Math.sin(ry) * lz, ly, pl.z + Math.cos(ry) * lz]; };
  add(ls('n50') - 0.04, 'town', DAY, (T, t, u, S, C) => {
    town(S, PLAN[0], PLAN[1] + 8, 0, 1.2);
    S.banNow.visible = false; S.plan.visible = true;
    const y = T < w('n50', 4) - 0.1 ? 8.6 : T < w('n50', 6) - 0.1 ? 7.0 : T < w('n50', 8) - 0.1 ? 6.0 : 4.95;
    const yy = lerp(8.6, y, 1); const k = clamp((T - ls('n50')) / 3.4);
    const ly = S.planLy = lerp(S.planLy ?? yy, yy, 0.18);
    cam(C, T, k, planAt(S, ly + 0.3, 9.5), planAt(S, ly + 0.2, 8.0), planAt(S, ly, 0), null, 40, 0.004, (x) => x);
  }, { hud: (T) => (T > w('n50', 4) - 0.1 ? { icon: T < w('n50', 6) - 0.1 ? '🙈' : T < w('n50', 8) - 0.1 ? '🔎' : '🎉', text: T < w('n50', 6) - 0.1 ? 'GRANDMA HIDES' : T < w('n50', 8) - 0.1 ? 'GRANDPA SEEKS' : 'THE TOWN SETS UP', pop: T - (T < w('n50', 6) - 0.1 ? w('n50', 4) : T < w('n50', 8) - 0.1 ? w('n50', 6) : w('n50', 8)) } : null) });
  // 54. "...the whole town sets up the party by the duck pond.": the empty lawn by the willow
  add(w('n50', 14) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    willowT(S, T, 0.1, 1.4, true, 0);
    cam(C, T, u, [PX + 30, 16, PZ + 26], [PX + 22, 12, PZ + 20], [PX - 2, 3, PZ - 4], null, 46, 0.008);
  }, { hud: (T) => (T > w('n50', 23) - 0.1 ? { icon: '🦆', text: 'THE DUCK POND', pop: T - w('n50', 23) } : null) });
  // 55. "Grandma said yes.": she nods
  add(ls('n51') - 0.06, 'town', WARM, (T, t, u, S, C) => {
    porch(S, T);
    rocker(S, T, 'happy', false, { head: [Math.max(0, Math.sin((T - w('n51', 2)) * 9)) * 0.25, 0, 0] });
    S.put(S.me, ME_YARD[0], ME_YARD[1], ME_YARD_RY, { armL: [-1.4, 0, 0.3], armR: [-1.4, 0, -0.3] }, 'hugeGrin');
    cam(C, T, u, [-7.4, 4.6, -8.0], [-6.4, 4.6, -9.4], [0.0, 3.6, -16.0], null, 44, 0.006);
  });
  // 56. "And she smiled a little bit too much.": push in on the smile
  add(w('n51', 3) - 0.08, 'town', WARM, (T, t, u, S, C) => {
    porch(S, T);
    rocker(S, T, T > w('n51', 5) ? 'hugeGrin' : 'smile', false, { head: [0, 0.15, 0] });
    const k = clamp((T - (w('n51', 3) - 0.08)) / (le('n51') + 0.1 - w('n51', 3)));
    faceCam(C, T, k, S.grandma, { d0: 6.2, d1: 3.2, side: 0.05, dy: 0.05, ly: -0.15, shake: 0.002 });
  });
  // 57. "Nine hundred and ninety-nine...": Grandpa counting at the tree; the town waits; Grandma tiptoes off, a wave
  add(ls('g10') - 0.06, 'town', DAY, (T, t, u, S, C) => {
    town(S, CTREE[0], CTREE[1] + 8, 0, 1.4);
    S.banNow.visible = false;
    S.put(S.grandpa, CTREE[0], CTREE[1] + 2.4, Math.PI, { armL: [-2.4, 0, 0.3], armR: [-2.4, 0, -0.3], head: [0.2, 0, 0] }, talk(T, 'g10', 'happy', 'smile'));
    const k = clamp((T - ls('g10')) / 3.2);
    S.hats.grandma.visible = true;
    S.put(S.grandma, CTREE[0] + 4 + k * 12, CTREE[1] + 8 + k * 3, Math.PI / 2, { walk: T * 8, walkAmp: 0.35, armR: [-2.6, 0, -0.3 + Math.sin(T * 10) * 0.2] }, 'smug');
    S.crowd.update(T, { mode: 'idle', face: 'grin', look: [CTREE[0], CTREE[1]] });
    cam(C, T, u, [CTREE[0] - 4, 6, CTREE[1] + 26], [CTREE[0] - 1, 6, CTREE[1] + 22], [CTREE[0] + 4, 4, CTREE[1] + 4], null, 46, 0.01);
  }, { hud: (T) => { const n = T < w('g10', 5) ? 999 : 1000; return { icon: '🙈', text: String(n), pop: n === 1000 ? T - w('g10', 5) : null }; } });
  // 58. "One thousand! Ready or not!": he turns round, ready
  add(w('g10', 5) - 0.06, 'town', DAY, (T, t, u, S, C) => {
    town(S, CTREE[0], CTREE[1] + 8, 0, 1.4);
    S.banNow.visible = false; S.magni.visible = false;
    const k = smooth(w('g10', 5), w('g10', 5) + 0.5, T);
    S.put(S.grandpa, CTREE[0], CTREE[1] + 2.4, lerp(Math.PI, 0.1, k), k < 1 ? { armL: [-2.4, 0, 0.3], armR: [-2.4, 0, -0.3] } : { armL: [-0.4, 0, 0.4], armR: [-2.7 + Math.sin(T * 7) * 0.1, 0, -0.3] }, T > w('g10', 7) ? talk(T, 'g10', 'yell', 'determined') : 'happy');
    faceCam(C, T, u, S.grandpa, { d0: 7.6, d1: 6.2, side: -0.45, dy: 0.2 });
  }, { hud: (T) => ({ icon: '🔎', text: 'READY OR NOT!', pop: T - w('g10', 7) }) });
  // 59. "And the second he started looking...": he marches off one way, magnifying glass out
  add(ls('n52') - 0.06, 'town', DAY, (T, t, u, S, C) => {
    town(S, CTREE[0] + 4, CTREE[1] + 10, 0, 1.4);
    S.banNow.visible = false;
    const x = CTREE[0] + 3 - (T - ls('n52')) * 4.0;
    S.put(S.grandpa, x, CTREE[1] + 10, -Math.PI / 2, walkP(T, 9, 0.6, { armR: [-1.3, 0, -0.1] }), 'determined');
    S.crowd.update(T, { mode: 'idle', face: 'grin', look: [x, CTREE[1] + 10] });
    cam(C, T, u, [x + 3, 5, CTREE[1] + 22], [x - 2, 5, CTREE[1] + 21], [x, 4, CTREE[1] + 10], null, 46, 0.012);
  });
  // 60. "...the whole town ran to the duck pond.": a stampede down Main Street, the other way
  add(w('n52', 6) - 0.06, 'town', DAY, (T, t, u, S, C) => {
    const t0 = w('n52', 6) - 0.06, x0 = 60 + (T - t0) * 12;
    town(S, x0, -4, 0, 1.6);
    S.crowd44.update(T, { mode: 'walk', face: 'laugh', walk: (p) => [x0 - (p.i % 7) * 3.0 - Math.floor(p.i / 7) * 1.4, -7 + (p.i % 4) * 3.2 + Math.floor(p.i / 7) * 0.7, Math.PI / 2] });
    S.put(S.baker, x0 + 3, -3, Math.PI / 2, run(T, 14, 1.0, { armL: [-1.6, 0, 0.3], armR: [-1.6, 0, -0.3] }), 'laugh');
    S.put(S.mayor, x0 + 1, -0.5, Math.PI / 2, run(T, 13, 1.0), 'determined');
    cam(C, T, u, [x0 + 16, 3.4, 4], [x0 + 15, 3.2, 3], [x0 - 4, 3.0, -4], null, 50, 0.04);
  }, { hud: (T) => (T > w('n52', 12) ? { icon: '🦆', text: 'TO THE POND!', pop: T - w('n52', 12) } : null) });
  // 61. "Balloons.": bunches pop up all over the lawn
  add(ls('n53') - 0.06, 'town', DAY, (T, t, u, S, C) => {
    party(S, T, 0.25);
    S.bunches.forEach((b, k) => { b.scale.setScalar(easeOut(clamp((T - ls('n53') - k * 0.1) / 0.35))); });
    S.crowd44.update(T, { mode: 'walk', face: 'happy', walk: (p) => [PX - 12 + (p.i % 9) * 3.2 + Math.sin(T * 2 + p.i) * 1.5, PZ - 4 + Math.floor(p.i / 9) * 3.0, p.i * 1.3 + T], keep: (p) => p.i < 14 });
    cam(C, T, u, [PX + 4, 7, PZ + 22], [PX + 3, 7.5, PZ + 18], [PX + 1, 6.4, PZ - 2], null, 48, 0.01);
  }, { hud: (T) => ({ icon: '🎈', text: 'BALLOONS', pop: T - w('n53', 0) }) });
  // 62. "Lanterns.": strung up and lit
  add(w('n53', 1) - 0.06, 'town', DAY, (T, t, u, S, C) => {
    party(S, T, 0.3, 1.4, smooth(w('n53', 1), w('n53', 1) + 0.3, T) * 0.4);
    cam(C, T, u, [PX - 4, 6.5, PZ + 12], [PX - 2, 7.2, PZ + 10], [PX + 2, 9.2, PZ + 3], null, 46, 0.008);
  }, { hud: (T) => ({ icon: '🏮', text: 'LANTERNS', pop: T - w('n53', 1) }) });
  // 63. "The cake, with extra cherries.": the baker rolls it in
  add(w('n53', 2) - 0.06, 'town', DAY, (T, t, u, S, C) => {
    party(S, T, 0.35, 1.4, 0.4);
    const k = easeOut(clamp((T - w('n53', 2)) / 1.2));
    cartAt(S, lerp(CART_HIDE[0] + 8, CART_HIDE[0], k), CART_HIDE[1], 0);
    S.put(S.baker, S.cart.position.x + 5.2, CART_HIDE[1], -Math.PI / 2, walkP(T, 8, 0.5 * (1 - k), { armL: [-1.3, 0, 0.2], armR: [-1.3, 0, -0.2] }), 'proud');
    cam(C, T, u, [CART_HIDE[0] - 2, 6.4, CART_HIDE[1] + 12], [CART_HIDE[0] - 1, 6.0, CART_HIDE[1] + 9], [CART_HIDE[0] + 1, 4.6, CART_HIDE[1]], null, 44, 0.006);
  }, { hud: (T) => (T > w('n53', 5) - 0.05 ? { icon: '🍒', text: 'EXTRA CHERRIES', pop: T - w('n53', 5) } : { icon: '🎂', text: 'THE CAKE', pop: T - w('n53', 3) }) });
  // 64. "Then everybody hid.": the whole town ducks behind the tables and the bushes
  add(w('n53', 7) - 0.06, 'town', DAY, (T, t, u, S, C) => {
    party(S, T, 0.4, 1.4, 0.4);
    cartAt(S, CART_HIDE[0], CART_HIDE[1], 0);
    hidden(S, T, 1 - smooth(w('n53', 9) - 0.1, w('n53', 9) + 0.3, T), 'grin');
    cam(C, T, u, [PX + 2, 4.6, PZ - 13], [PX + 1.5, 5.0, PZ - 11.5], [PX + 1, 3.0, PZ + 1], null, 50, 0.006);
  });
  // 65. "All Grandpa had to do was find her, and bring her to the pond.": Grandpa on Main Street, magnifying glass up
  add(ls('n54') - 0.06, 'town', DAY, (T, t, u, S, C) => {
    town(S, 24, -10, 0.35, 1.2);
    S.magni.visible = true;
    S.put(S.grandpa, 26 - (T - ls('n54')) * 2, -9.4, -Math.PI / 2 + 0.5, walkP(T, 7, 0.45, { armR: [-1.5, 0.2, -0.2], lean: 0.12 }), 'determined');
    faceCam(C, T, u, S.grandpa, { d0: 7.6, d1: 6.8, side: -0.45, dy: 0.2 });
  }, { hud: (T) => ({ icon: '🎯', text: 'FIND GRANDMA', pop: T - w('n54', 6) }) });
  // 66. "But Grandpa couldn't find her.": he scratches his head
  add(ls('n55') - 0.04, 'town', DAY, (T, t, u, S, C) => {
    town(S, 20, -10, 0.45, 1.2);
    S.put(S.grandpa, 20, -9.4, 0.4, { armR: [-3.0, 0, -0.15 + Math.sin(T * 12) * 0.08], armL: [-0.2, 0, 0.1] }, 'worried');
    faceCam(C, T, u, S.grandpa, { d0: 6.8, d1: 6.0, side: -0.5, dy: 0.4 });
  });
  // 67. "Not on the porch.": the rocking chair, empty, still rocking
  add(w('n56', 0) - 0.12, 'town', WARM, (T, t, u, S, C) => {
    porch(S, T, 0.5);
    S.chair.rotation.x = Math.sin(T * 1.7) * 0.05;
    S.magni.visible = true;
    S.put(S.grandpa, 3.4, -13.6, -2.2, { armR: [-1.5, 0.2, -0.2] }, 'worried', 0);
    cam(C, T, u, [-8.4, 5.6, -7.4], [-7.4, 5.4, -8.8], [ROCK[0] + 1.6, 3.4, ROCK[1] + 1.2], null, 44, 0.01);
  }, { hud: () => ({ icon: '❌', text: 'PORCH', color: '#ff6b6b' }) });
  // 68. "Not at the bakery.": nobody there
  add(w('n56', 4) - 0.08, 'town', WARM, (T, t, u, S, C) => {
    town(S, BAKERY[0], BAKERY[1] + 10, 0.55, 1.0);
    S.note.visible = true; S.magni.visible = true;
    S.put(S.grandpa, BAKERY[0] - 6, BAKERY[1] + 4, 3.0, { armR: [-1.5, 0.2, -0.2], head: [-0.2, 0, 0] }, 'worried');
    cam(C, T, u, [BAKERY[0] - 2, 5, BAKERY[1] + 16], [BAKERY[0] - 3, 5, BAKERY[1] + 14], [BAKERY[0] - 6, 4, BAKERY[1] + 2], null, 44, 0.01);
  }, { hud: () => ({ icon: '❌', text: 'BAKERY', color: '#ff6b6b' }) });
  // 69. "Not even on our bench.": he lifts the paper on the bench: nobody
  add(w('n56', 8) - 0.08, 'town', WARM, (T, t, u, S, C) => {
    park(S, 0.62); S.duckSwim(T);
    S.folded.visible = true; S.folded.position.set(GM_X, SEAT_Y + 1.25, SEAT_Z); S.folded.rotation.set(0, 0.4, 0);
    S.put(S.grandpa, GM_X - 2.6, SEAT_Z - 1.6, toward([GM_X - 2.6, SEAT_Z - 1.6], [GM_X, SEAT_Z]), { armR: [-1.0, 0, -0.1], armL: [-1.0, 0, 0.1], lean: 0.25 }, 'worried');
    cam(C, T, u, [BENCH[0] + 1.5, 4.6, BENCH[1] - 8.5], [BENCH[0] + 1.0, 4.4, BENCH[1] - 7.2], [GM_X - 1.2, 2.6, SEAT_Z], null, 44, 0.01);
  }, { hud: () => ({ icon: '❌', text: 'OUR BENCH', color: '#ff6b6b' }) });
  // 70. "She found me in three seconds.": Grandpa on the bench, sad, late afternoon
  add(ls('g11') - 0.08, 'town', SUNSET, (T, t, u, S, C) => {
    park(S, 0.8); S.duckSwim(T);
    gpBench(S, 0, talk(T, 'g11', 'sadTalk', 'teary'), { lean: 0.2, head: [0.25, 0, 0] });
    cam(C, T, u, [BENCH[0] + 6, 4.0, BENCH[1] - 7.5], [BENCH[0] + 5, 4.0, BENCH[1] - 6.2], [GP_X, 3.6, SEAT_Z], null, 42, 0.006);
  }, { hud: (T) => (T > w('g11', 4) ? { icon: '⏱️', text: '3 SECONDS', pop: T - w('g11', 4) } : null) });
  // 71. "And I can't find her at all.": his face
  add(w('g11', 6) - 0.08, 'town', SUNSET, (T, t, u, S, C) => {
    park(S, 0.85); S.duckSwim(T);
    gpBench(S, 0, talk(T, 'g11', 'sadTalk', 'teary'), { lean: 0.2, head: [0.15, 0, 0] });
    faceCam(C, T, u, S.grandpa, { d0: 5.6, d1: 4.7, side: -0.3, dy: 0.0, ly: -0.2 });
  });
  // 72. "The sun was going down.": sunset over the town hall
  add(ls('n57') - 0.06, 'town', SUNSET, (T, t, u, S, C) => {
    town(S, SQ[0], -70, 1.15, 1.6); S.setClock(5.9);
    S.banNow.visible = false;
    cam(C, T, u, [SQ[0] + 40, 22, -10], [SQ[0] + 36, 26, -14], [SQ[0], 30, -82], null, 46, 0.006);
  });
  // 73. "If the bell rang, the game was over.": the clock, a minute to six
  add(w('n57', 5) - 0.08, 'town', SUNSET, (T, t, u, S, C) => {
    town(S, SQ[0], -70, 1.15, 1.6); S.setClock(5.983 + (T - w('n57', 5)) * 0.002);
    S.banNow.visible = false;
    cam(C, T, u, [SQ[0] + 4, 30, -64], [SQ[0] + 2.5, 31, -70], [SQ[0], 32, -79.8], null, 40, 0.004);
  }, { hud: () => ({ icon: '🔔', text: '5:59', color: '#ff6b6b' }) });
  // 74. "And so was the party.": the hidden town peeks over the tables, worried
  add(w('n57', 13) - 0.08, 'town', SUNSET, (T, t, u, S, C) => {
    party(S, T, 1.15);
    cartAt(S, CART_HIDE[0], CART_HIDE[1], 0);
    hidden(S, T, 0.62, 'worried');
    cam(C, T, u, [PX + 1, 3.6, PZ - 10.5], [PX + 1.2, 3.8, PZ - 9.5], [PX + 1, 3.0, PZ + 1], null, 50, 0.005);
  });
  // 75. "Then Grandpa looked up.": on the far shore of the pond, he lifts his head
  const GP_FAR = [POND[0] + POND_R2(), POND[1] + 2];
  function POND_R2() { return 18.5; }
  add(ls('n58') - 0.06, 'town', SUNSET, (T, t, u, S, C) => {
    park(S, 1.18, GP_FAR[0], GP_FAR[1]); S.duckSwim(T);
    const up = smooth(w('n58', 2), w('n58', 3) + 0.2, T);
    S.put(S.grandpa, GP_FAR[0], GP_FAR[1], -Math.PI / 2 - 0.15, { head: [0.45 - up * 0.6, 0, 0], armL: [-0.1, 0, 0.1], armR: [-0.1, 0, -0.1] }, up > 0.5 ? 'gasp' : 'teary');
    faceCam(C, T, u, S.grandpa, { d0: 6.4, d1: 5.4, side: 0.35, dy: -0.2, ly: 0 });
  });
  // 76. "At the big willow, on the other side of the duck pond.": over his shoulder, across the water (the clue)
  add(w('n58', 4) - 0.08, 'town', SUNSET, (T, t, u, S, C) => {
    park(S, 1.18, POND[0], POND[1]); S.duckSwim(T); S.willow.sway(T);
    S.put(S.grandpa, GP_FAR[0], GP_FAR[1], -Math.PI / 2 - 0.15, {}, 'gasp');
    cam(C, T, u, [GP_FAR[0] + 3.2, 6.2, GP_FAR[1] + 2.6], [GP_FAR[0] + 1.6, 6.0, GP_FAR[1] + 2.0], [WILLOW[0], 7, WILLOW[1]], [WILLOW[0], 7.4, WILLOW[1]], 34, 0.004);
  }, { hud: (T) => (T > w('n58', 7) ? { icon: '🌳', text: 'THE WILLOW', pop: T - w('n58', 7) } : null) });
  // 77. "Of course.": his face, the smile comes back
  add(ls('g12') - 0.08, 'town', SUNSET, (T, t, u, S, C) => {
    park(S, 1.18, GP_FAR[0], GP_FAR[1]); S.duckSwim(T);
    S.put(S.grandpa, GP_FAR[0], GP_FAR[1], -Math.PI / 2 - 0.15, {}, talk(T, 'g12', 'softTalk', 'smile'));
    faceCam(C, T, u, S.grandpa, { d0: 5.4, d1: 4.6, side: -0.25, dy: 0.05 });
  });
  // 78. "He walked all the way around the pond.": a long walk, the low sun behind him
  add(ls('n59') - 0.06, 'town', SUNSET, (T, t, u, S, C) => {
    park(S, 1.2, POND[0], POND[1] - 10, 1.6); S.duckSwim(T); S.willow.sway(T);
    const f = clamp((T - ls('n59')) / 2.4), a = lerp(0.05, 1.45, f), r = 19;
    const x = POND[0] + Math.cos(a) * r, z = POND[1] - Math.sin(a) * r;
    S.put(S.grandpa, x, z, Math.atan2(-Math.sin(a), -Math.cos(a)) + Math.PI, walkP(T, 7, 0.5), 'determined');
    cam(C, T, u, [x + Math.cos(a) * 9, 6.4, z - Math.sin(a) * 9 + 4], null, [x, 3.4, z], null, 46, 0.006);
  });
  // 79. "Pushed back the branches.": from inside the willow, his hands part the curtain
  add(w('n59', 8) - 0.08, 'town', SUNSET, (T, t, u, S, C) => {
    const o = smooth(w('n59', 8), w('n59', 11) + 0.3, T) * OPEN;
    willowT(S, T, 1.15, 1.0, true, o);
    S.put(S.grandpa, UW[0] - 0.9, UW[1] + 8.4 - o * 1.6, Math.PI, { armL: [-1.6, 0, 0.9 - o * 0.4], armR: [-1.6, 0, -0.9 + o * 0.4], lean: 0.1 }, 'determined');
    cam(C, T, u, [SEAT[0] + 0.6, 3.4, SEAT[1] - 1.6], [SEAT[0] + 0.5, 3.5, SEAT[1] - 1.2], [UW[0] - 0.9, 4.2, UW[1] + 8.4], null, 46, 0.006);
  });
  // 80. "And there she was.": Grandma on the stump, knitting, Sir Shelly beside her
  add(w('n59', 12) - 0.08, 'town', SUNSET, (T, t, u, S, C) => {
    willowT(S, T, 1.15, 1.0, true);
    S.hats.grandma.visible = true; S.hats.shelly.visible = true;
    gmStump(S, T, 'smug');
    shellyBy(S, blink(T, 'smile'));
    cam(C, T, u, [SEAT[0] + 3.0, 5.2, SEAT[1] + 9.4], [SEAT[0] + 2.4, 4.8, SEAT[1] + 7.6], [SEAT[0] + 0.8, 3.6, SEAT[1]], null, 42, 0.006);
  });
  // 81. "Right where she found Sir Shelly...": 1953, Ruthie and the baby tortoise, the same spot
  add(ls('n60') - 0.04, 'town', FLASH, (T, t, u, S, C) => {
    town(S, UW[0], UW[1], 0, 1.0, true); S.willow.sway(T); S.willow.open(OPEN); S.duckSwim(T);
    S.put(S.ruthie, SEAT[0] + 0.6, SEAT[1] + 1.4, 0.6, { lean: 0.4, armL: [-0.8, 0, 0.3], armR: [-0.8, 0, -0.3], head: [0.3, 0, 0] }, 'gasp');
    const b = shel(S, UW[0] - 0.3, UW[1] + 0.8, -0.6, { out: 0.9, up: 0.5 }, 'babyWide', 0, S.baby); b.root.scale.setScalar(0.34); b.rDec.visible = false;
    cam(C, T, u, [UW[0] + 3.7, 2.5, UW[1] + 3.4], [UW[0] + 3.3, 2.4, UW[1] + 3.0], [UW[0] - 1.0, 2.0, UW[1] + 1.4], null, 50, 0.005);
  }, { chip: 'SUMMER 1953' });
  // 82. "...seventy-three years ago.": now, the same frame
  add(w('n60', 6) - 0.08, 'town', SUNSET, (T, t, u, S, C) => {
    willowT(S, T, 1.15, 1.0, true);
    S.hats.grandma.visible = true; S.hats.shelly.visible = true;
    gmStump(S, T, 'sweet');
    shellyBy(S, 'smile');
    cam(C, T, u, [UW[0] + 4.8, 4.4, UW[1] + 6.4], [UW[0] + 4.4, 4.2, UW[1] + 5.8], [UW[0] - 1.4, 3.6, UW[1] + 0.4], null, 50, 0.005);
  }, { hud: (T) => (T > w('n60', 6) ? { icon: '🐢', text: '73 YEARS', pop: T - w('n60', 6) } : null) });
  // 83. "Took you long enough.": Grandma, not even looking up from her knitting
  add(ls('gm13') - 0.06, 'town', SUNSET, (T, t, u, S, C) => {
    willowT(S, T, 1.15, 1.0, true);
    S.hats.grandma.visible = true;
    gmStump(S, T, talk(T, 'gm13', 'softTalk', 'smug'));
    faceCam(C, T, u, S.grandma, { d0: 5.4, d1: 4.6, side: 0.4, dy: 0.0, ly: -0.2 });
  });
  // 84. "Found you.": Grandpa, a big warm grin
  add(ls('g13') - 0.04, 'town', SUNSET, (T, t, u, S, C) => {
    willowT(S, T, 1.15, 1.0, true);
    S.put(S.grandpa, GP_IN[0], GP_IN[1], toward(GP_IN, SEAT), { armL: [-0.2, 0, 0.2], armR: [-0.2, 0, -0.2] }, talk(T, 'g13', 'happy', 'grin'));
    faceCam(C, T, u, S.grandpa, { d0: 5.8, d1: 5.0, side: 0.3, dy: 0.0, ly: -0.1 });
  });
  // 85. "How long have you known?": she stops knitting, looks up
  add(ls('gm14') - 0.04, 'town', SUNSET, (T, t, u, S, C) => {
    willowT(S, T, 1.15, 1.0, true);
    S.hats.grandma.visible = true;
    gmStump(S, T, talk(T, 'gm14', 'softTalk', 'gasp'), { ...LAP, head: [-0.2, -0.25, 0] });
    faceCam(C, T, u, S.grandma, { d0: 5.2, d1: 4.4, side: 0.15, dy: -0.2, ly: 0 });
  });
  // 86. "Since the very first year, dear.": Grandpa, gently
  add(ls('g14') - 0.04, 'town', SUNSET, (T, t, u, S, C) => {
    willowT(S, T, 1.15, 1.0, true);
    S.put(S.grandpa, GP_IN[0], GP_IN[1], toward(GP_IN, SEAT), { armL: [-0.2, 0, 0.2], armR: [-0.2, 0, -0.2], head: [0.15, 0, 0] }, talk(T, 'g14', 'softTalk', 'sweet'));
    faceCam(C, T, u, S.grandpa, { d0: 5.6, d1: 4.8, side: -0.3, dy: 0.0, ly: -0.15 });
  });
  // 87. "Every hide and seek day, you sneak off to this willow.": sepia, years ago: young Grandma slips away;
  //     young Grandpa, behind his paper on the bench, sees her go
  add(w('g14', 6) - 0.08, 'town', FLASH, (T, t, u, S, C) => {
    town(S, BENCH[0] - 8, BENCH[1] - 4, 0, 1.2, true); S.duckSwim(T); S.willow.sway(T);
    const f = clamp((T - w('g14', 6)) / 2.6);
    S.put(S.gmYoung, lerp(BENCH[0] - 6, UW[0] + 3, f), lerp(BENCH[1] + 2, UW[1] + 9, f), toward([BENCH[0] - 6, BENCH[1] + 2], [UW[0] + 3, UW[1] + 9]), walkP(T, 7, 0.4, { lean: 0.15 }), 'smug');
    S.paperY.position.set(0, T > w('g14', 10) ? 3.9 : 4.45, 2.0);
    S.put(S.gpYoung, GP_X, SEAT_Z, BENCH_RY + 0.5, { sit: true, armL: [-1.55, 0, 0.06], armR: [-1.55, 0, -0.06], head: [0, T > w('g14', 10) ? 0.5 : 0, 0] }, 'smile', SEAT_Y);
    cam(C, T, u, [BENCH[0] + 6, 5.4, BENCH[1] - 6], [BENCH[0] + 4, 5.0, BENCH[1] - 5], [lerp(BENCH[0] - 4, UW[0] + 6, f), 3.4, lerp(BENCH[1], UW[1] + 8, f)], null, 46, 0.006);
  }, { chip: 'EVERY YEAR' });
  // 88. "Just for a minute.": young Grandma under the willow, where she found him
  add(w('g14', 17) - 0.08, 'town', FLASH, (T, t, u, S, C) => {
    town(S, UW[0], UW[1], 0, 1.0, true); S.willow.sway(T); S.willow.open(OPEN); S.duckSwim(T);
    S.put(S.gmYoung, SEAT[0], SEAT[1], 0.35, { sit: true, ...LAP, head: [0.2, 0.3, 0] }, 'sweet', 0.3);
    faceCam(C, T, u, S.gmYoung, { d0: 6.0, d1: 5.2, side: 0.5, dy: 0.2, ly: -0.3 });
  });
  // 89. "I never told a soul.": Grandpa, finger to his lips, a wink
  add(w('g14', 21) - 0.08, 'town', SUNSET, (T, t, u, S, C) => {
    willowT(S, T, 1.15, 1.0, true);
    S.put(S.grandpa, GP_IN[0], GP_IN[1], toward(GP_IN, SEAT), HUSH, T > we('g14', 25) ? 'wink' : talk(T, 'g14', 'softTalk', 'hush'));
    faceCam(C, T, u, S.grandpa, { d0: 5.4, d1: 4.6, side: 0.2, dy: 0.0, ly: -0.15 });
  });
  // 90. "And for the first time in eighty years, my grandma was surprised.": slowly into her face
  add(ls('n61') - 0.04, 'town', SUNSET, (T, t, u, S, C) => {
    willowT(S, T, 1.15, 1.0, true);
    S.hats.grandma.visible = true;
    const k = smooth(w('n61', 10), w('n61', 11) + 0.2, T);
    gmStump(S, T, k > 0.5 ? 'gladCry' : 'gasp', { armL: [-0.7 * (1 - k) - 0.4, 0, 0.45], armR: [-0.7 * (1 - k) - 0.4, 0, -0.45], head: [-0.15, -0.1, 0] });
    const u2 = clamp((T - ls('n61')) / (le('n61') - ls('n61') + 0.1));
    faceCam(C, T, u2, S.grandma, { d0: 6.4, d1: 3.6, side: 0.05, dy: 0.0, ly: -0.1, shake: 0.002 });
  }, { hud: (T) => (T > w('n61', 11) ? { icon: '😲', text: '1 SURPRISE', pop: T - w('n61', 11) } : null) });
  // 91. "SURPRISE!": from inside the willow, past the two of them: the whole town jumps up; confetti
  add(ls('m11') - 0.06, 'town', SUNSET, (T, t, u, S, C, fx) => {
    party(S, T, 1.15, 1.2, 0.6); S.willow.open(OPEN);
    const t0 = w('m11', 0) - 0.05;
    cartAt(S, CART_HIDE[0], CART_HIDE[1], 0);
    hidden(S, T, smooth(t0 - 0.1, t0 + 0.15, T), 'laugh', 'cheer');
    S.put(S.grandpa, UW[0] - 4.6, UW[1] + 5.4, 2.4, {}, 'laugh');
    S.hats.grandma.visible = true;
    S.put(S.grandma, UW[0] - 2.8, UW[1] + 3.4, 0.4, { armL: [-1.7, 0, 0.6], armR: [-1.7, 0, -0.6] }, 'shock');
    S.confetti([PX + 1, 5, PZ + 0.5], T - t0);
    flashIn(fx, T - t0, 0.15, 0.35);
    cam(C, T, u, [UW[0] + 2.6, 3.8, UW[1] + 0.6], [UW[0] + 2.8, 4.0, UW[1] + 1.8], [PX + 1.5, 4.4, PZ + 1], null, 54, 0.04);
  }, { hud: (T) => (T > w('m11', 0) ? { icon: '🎉', text: 'SURPRISE!', pop: T - w('m11', 0) } : null) });
  // 92. "Okay. That part she knew about.": she just waves, calm as anything
  add(ls('n62') - 0.04, 'town', SUNSET, (T, t, u, S, C) => {
    party(S, T, 1.15, 1.2, 0.6);
    cartAt(S, CART_HIDE[0], CART_HIDE[1], 0);
    hidden(S, T, 1, 'laugh', 'cheer');
    S.hats.grandma.visible = true;
    S.put(S.grandma, PX - 3.0, PZ - 6.8, 0, { armR: [-2.7 + Math.sin(T * 7) * 0.2, 0, -0.3], armL: [-0.2, 0, 0.1] }, 'smug');
    S.put(S.grandpa, PX - 5.4, PZ - 7.4, 0.2, {}, 'laugh');
    S.confetti([PX + 1, 5, PZ + 0.5], T - w('m11', 0) + 0.05);
    faceCam(C, T, u, S.grandma, { d0: 7.6, d1: 6.8, side: 0.0, dy: 4.4, ly: 0.2 });
  }, { hud: (T) => (T > w('n62', 1) ? { icon: '😏', text: 'STILL 1 SURPRISE', pop: T - w('n62', 1) } : null) });
  // 93. ...the mayor: but how?
  add(w('n62', 3) - 0.08, 'town', SUNSET, (T, t, u, S, C) => {
    party(S, T, 1.15, 1.2, 0.6);
    S.hats.mayor.visible = true;
    S.put(S.mayor, PX + 3.4, PZ + 2.6, Math.PI - 0.2, { armL: [-1.3, 0, 0.7], armR: [-1.3, 0, -0.7] }, 'annoyed');
    faceCam(C, T, u, S.mayor, { d0: 8.6, d1: 7.6, side: 0.2, dy: 0.2 });
  });
  // 94. "Blue balloons. My favourite.": Grandma with the biggest blue balloon
  add(ls('gm15') - 0.04, 'town', SUNSET, (T, t, u, S, C) => {
    party(S, T, 1.2, 1.2, 0.8);
    S.hats.grandma.visible = true; S.gmBalloon.visible = true; S.gmBalloon.rotation.z = Math.sin(T * 1.3) * 0.08;
    S.put(S.grandma, PX - 3.0, PZ - 6.8, 0.3, { armL: [-3.0, 0, 0.55], armR: [-0.3, 0, -0.1] }, talk(T, 'gm15', 'softTalk', 'laugh'));
    faceCam(C, T, u, S.grandma, { d0: 7.2, d1: 6.2, side: -0.45, dy: 0.8, ly: 0.5 });
  });
  // 95. "Then the baker rolled out the cake.": the cart comes across the lawn; everybody gasps
  add(ls('n63') - 0.06, 'town', SUNSET, (T, t, u, S, C) => {
    party(S, T, 1.25, 1.2, 0.9);
    const k = easeOut(clamp((T - ls('n63')) / 1.8));
    cartAt(S, lerp(CART_HIDE[0], CART0[0], k), lerp(CART_HIDE[1], CART0[1], k), 0);
    S.put(S.baker, S.cart.position.x + 5.0, S.cart.position.z, -Math.PI / 2, walkP(T, 8, 0.5 * (1 - k), { armL: [-1.3, 0, 0.2], armR: [-1.3, 0, -0.2] }), 'proud');
    S.crowd44.people.forEach((p, i) => { const a = (i / 16 - 0.5) * 2.6; p.x = CART0[0] + Math.sin(a) * 11; p.z = CART0[1] + 3 + Math.cos(a) * 9; p.y = 0; });
    S.crowd44.update(T, { mode: T > ls('n63') + 1.2 ? 'gasp' : 'idle', face: 'gasp', look: [S.cart.position.x, S.cart.position.z], keep: (p) => p.i < 16 });
    S.hats.grandma.visible = true;
    S.put(S.grandma, CART0[0] - 4.6, CART0[1] - 1.6, toward([CART0[0] - 4.6, CART0[1] - 1.6], CART0), {}, 'gasp');
    cam(C, T, u, [CART0[0] + 15, 9.0, CART0[1] - 9], [CART0[0] + 12, 8.2, CART0[1] - 7], [CART0[0] + 2, 4.0, CART0[1] + 1], null, 46, 0.008);
  }, { chip: 'THE CAKE' });
  // 96. "Two hundred pounds of chocolate.": low and close, it towers
  add(w('n63', 7) - 0.08, 'town', SUNSET, (T, t, u, S, C) => {
    party(S, T, 1.25, 1.2, 0.9);
    cartAt(S, CART0[0], CART0[1], 0);
    cam(C, T, u, [CART0[0] + 3.0, 1.4, CART0[1] + 7.6], [CART0[0] + 2.0, 1.5, CART0[1] + 6.2], [CART0[0], 4.8, CART0[1]], null, 46, 0.006);
  }, { hud: (T) => ({ icon: '🍫', text: count(T, w('n63', 7), we('n63', 9), 1, 200) + ' LBS', pop: T - we('n63', 9) }) });
  // 97. "With extra cherries.": the cherries, close, and Grandma's face over them
  add(w('n63', 12) - 0.08, 'town', SUNSET, (T, t, u, S, C) => {
    party(S, T, 1.25, 1.2, 0.9);
    cartAt(S, CART0[0], CART0[1], 0);
    S.hats.grandma.visible = true;
    S.put(S.grandma, CART0[0] - 3.4, CART0[1] - 1.2, toward([CART0[0] - 3.4, CART0[1] - 1.2], CART0), { armL: [-1.5, 0, 0.6], armR: [-1.5, 0, -0.6] }, 'starry');
    const top = 1.8 + 7.3 * 0.55;
    cam(C, T, u, [CART0[0] + 1.6, top + 1.8, CART0[1] + 3.6], [CART0[0] + 1.0, top + 1.5, CART0[1] + 2.8], [CART0[0] - 0.8, top + 0.3, CART0[1]], null, 42, 0.005);
  }, { hud: () => ({ icon: '🍒', text: 'EXTRA CHERRIES' }) });
  // 98. "And Grandma finally told me the secret of the chocolate slippers.": dusk, the lanterns on; she whispers to me
  add(ls('n64') - 0.06, 'town', NIGHT, (T, t, u, S, C) => {
    party(S, T, 1.6, 1.2, 1.0);
    cartAt(S, CART0[0], CART0[1], 0);
    S.hats.grandma.visible = true; S.hats.me.visible = true;
    S.put(S.grandma, PX - 2.0, PZ - 4.0, 1.2, { lean: 0.3, head: [0.35, 0.2, 0], armL: [-1.2, 0, 0.6], armR: [-0.3, 0, -0.1] }, 'smug');
    S.put(S.me, PX + 0.6, PZ - 3.3, -1.9, { head: [-0.1, 0, 0] }, T > w('n64', 6) ? 'gasp' : 'happy');
    cam(C, T, u, [PX + 6.0, 4.8, PZ - 8.0], [PX + 5.0, 4.6, PZ - 7.2], [PX - 0.7, 4.0, PZ - 3.7], null, 42, 0.005);
  });
  // 99. "Last summer,": the summer fair, the giant cake
  add(ls('gm16') - 0.06, 'town', LAST, (T, t, u, S, C) => {
    town(S, STAGE[0], STAGE[1] + 2, 0, 1.0);
    S.banNow.visible = false; S.banFair.visible = true; S.fairCake.g.visible = true;
    cam(C, T, u, [STAGE[0] + 1.5, 7.2, STAGE[1] + 14], [STAGE[0] + 0.5, 6.0, STAGE[1] + 10.5], [STAGE[0] - 3.0, 4.4, STAGE[1] - 2.5], null, 42, 0.008);
  }, { chip: 'LAST SUMMER' });
  // 100. "...the folks at Sunny Hill couldn't come to the fair.": Sunny Hill, the garden, six long faces
  const sunny = (S, T, mood, f, slices = false) => {
    town(S, SUNNY[0], SUNNY[1] + 10, mood, 1.4);
    S.elders.forEach((c, k) => {
      S.put(c, SUNNY[0] - 6.5 + k * 2.6, SUNNY[1] + 2.4, 0, slices ? { armR: [-1.1 + Math.max(0, Math.sin(T * 5 + k)) * -0.6, 0, -0.1], armL: [-0.3, 0, 0.1] } : { armL: [-0.1, 0, 0.1], armR: [-0.1, 0, -0.1] }, typeof f === 'function' ? f(k) : f);
      if (slices) { const s = S.slices[k]; s.visible = true; s.position.set(SUNNY[0] - 6.5 + k * 2.6, 2.88, SUNNY[1] + 4.4); }
    });
  };
  add(w('gm16', 3) - 0.08, 'town', LAST, (T, t, u, S, C) => {
    sunny(S, T, 0.6, (k) => (k % 2 ? 'worried' : 'teary'));
    cam(C, T, u, [SUNNY[0] + 10, 6.5, SUNNY[1] + 22], [SUNNY[0] + 6, 6.0, SUNNY[1] + 18], [SUNNY[0], 4.2, SUNNY[1] + 2], null, 46, 0.008);
  }, { chip: 'SUNNY HILL' });
  // 101. "So Pickles and I took the fair to them.": night, Grandma in her slippers pulls the wagon down Main Street, Pickles trotting
  add(w('gm16', 12) - 0.08, 'town', LASTN, (T, t, u, S, C) => {
    const t0 = w('gm16', 12) - 0.08, x = 120 + (T - t0) * 3.0;
    town(S, x, -4, 2, 1.0);
    S.lampLight.position.set(x + 2, 9, -3); S.lampLight.distance = 40; S.lampLight.intensity = 7;
    S.wagon.visible = true; S.wagon.position.set(x - 7.4, 0, -4.4); S.wagon.rotation.y = 0;
    S.chocSlip(true);
    S.put(S.grandma, x, -4.4, Math.PI / 2, walkP(T, 6, 0.45, { armL: [-0.6, 0, 0.6], lean: 0.2 }), 'determined');
    S.putDog(S.pickles, x - 1.0, -1.4, Math.PI / 2, { walk: T * 9, wag: T * 12, head: [0, 0, 0] }); S.pickles.setFace('happy');
    cam(C, T, u, [x + 9, 3.2, 6], [x + 7, 3.0, 5], [x - 4, 3.0, -3], null, 48, 0.012);
  }, { hud: () => ({ icon: '🌙', text: 'MIDNIGHT' }) });
  // 102. "The whole cake. Every last crumb.": Sunny Hill at night, the cake on the wagon, everyone eating; chocolate on her slippers
  add(ls('n65') - 0.06, 'town', LASTN, (T, t, u, S, C) => {
    sunny(S, T, 2, (k) => (k % 2 ? 'chew' : 'laugh'), true);
    S.lampLight.position.set(SUNNY[0], 9, SUNNY[1] + 8); S.lampLight.distance = 34; S.lampLight.intensity = 3;
    S.wagon.visible = true; S.wagon.position.set(SUNNY[0] - 12, 0, SUNNY[1] + 9); S.wagon.rotation.y = -0.3;
    S.chocSlip(true);
    S.put(S.grandma, SUNNY[0] - 6.0, SUNNY[1] + 8.8, 0.6, { armL: [-0.3, 0, 0.2], armR: [-0.3, 0, -0.2] }, 'laugh');
    cam(C, T, u, [SUNNY[0] - 8, 6.2, SUNNY[1] + 23], [SUNNY[0] - 5, 5.8, SUNNY[1] + 19], [SUNNY[0] - 3, 3.4, SUNNY[1] + 4], null, 48, 0.008);
  }, { hud: (T) => (T > w('n65', 3) ? { icon: '🍰', text: 'EVERY LAST CRUMB', pop: T - w('n65', 3) } : null) });
  // 103. "Pickles only had one slice.": Pickles, chocolate all over his face (just like the fair)
  add(w('n65', 6) - 0.08, 'town', LASTN, (T, t, u, S, C) => {
    town(S, SUNNY[0], SUNNY[1] + 10, 2, 1.4);
    S.lampLight.position.set(SUNNY[0], 9, SUNNY[1] + 8); S.lampLight.distance = 34; S.lampLight.intensity = 3;
    S.putDog(S.pickles, SUNNY[0] - 4, SUNNY[1] + 9.2, 0.3, { sit: true, wag: T * 12, head: [0.05, 0, Math.sin(T * 3) * 0.1] }); S.pickles.setFace(T > w('n65', 9) ? 'smug' : 'lick');
    dogCam(C, T, u, S.pickles, 0.5, 5.0, 4.0, 0.3);
  }, { hud: () => ({ icon: '🍰', text: '×1' }) });
  // 104. "Okay. Three.": still Pickles, the count corrected
  add(ls('n66') + 0.1, 'town', LASTN, (T, t, u, S, C) => {
    town(S, SUNNY[0], SUNNY[1] + 10, 2, 1.4);
    S.lampLight.position.set(SUNNY[0], 9, SUNNY[1] + 8); S.lampLight.distance = 34; S.lampLight.intensity = 3;
    S.putDog(S.pickles, SUNNY[0] - 4, SUNNY[1] + 9.2, 0.3, { sit: true, wag: T * 12, head: [0.15, 0.25, 0.2] }); S.pickles.setFace(T > w('n66', 1) ? 'wink' : 'smug');
    dogCam(C, T, u, S.pickles, 0.1, 4.2, 3.6, 0.2);
  }, { hud: (T) => ({ icon: '🍰', text: T > w('n66', 1) ? '×3' : '×1', color: T > w('n66', 1) ? '#ff6b6b' : '#ffffff', pop: T > w('n66', 1) ? T - w('n66', 1) : null }) });
  // 105. "So that's my grandma.": the party at night, lanterns, music; Grandma and Grandpa dance
  const dance = (S, T) => {
    S.hats.grandma.visible = true; S.hats.grandpa.visible = true;
    const a = T * 1.3, cx = PX - 1.5, cz = PZ - 6.5;
    S.put(S.grandma, cx + Math.sin(a) * 1.1, cz + Math.cos(a) * 1.1, a + Math.PI, { armL: [-1.4, 0, 0.3], armR: [-1.4, 0, -0.3], bob: Math.abs(Math.sin(T * 4)) * 0.15 }, 'laugh');
    S.put(S.grandpa, cx - Math.sin(a) * 1.1, cz - Math.cos(a) * 1.1, a, { armL: [-1.4, 0, 0.3], armR: [-1.4, 0, -0.3], bob: Math.abs(Math.sin(T * 4 + 1)) * 0.15 }, 'hugeGrin');
  };
  const partyNight = (S, T) => {
    party(S, T, 1.85, 1.2, 1.0);
    cartAt(S, CART0[0], CART0[1], 0);
    S.crowd44.people.forEach((p, i) => { const a = (i / 18) * Math.PI * 2; p.x = PX - 1.5 + Math.sin(a) * 9; p.z = PZ - 6.5 + Math.cos(a) * 7; p.y = 0; });
    S.crowd44.update(T, { mode: (p) => (p.i % 3 ? 'clap' : 'cheer'), face: 'laugh', look: [PX - 1.5, PZ - 6.5], keep: (p) => p.i < 18 });
  };
  add(ls('n67') - 0.06, 'town', NIGHT, (T, t, u, S, C) => {
    partyNight(S, T); dance(S, T);
    cam(C, T, u, [PX + 14, 11, PZ + 14], [PX + 10, 9, PZ + 10], [PX - 1.5, 3.4, PZ - 6.5], null, 46, 0.008);
  });
  // 106. "She knows every secret. Every hiding place.": her face, laughing
  add(w('n67', 4) - 0.08, 'town', NIGHT, (T, t, u, S, C) => {
    partyNight(S, T); dance(S, T);
    const cx = PX - 1.5, cz = PZ - 6.5, bb = (k) => Math.abs(Math.sin(T * 4 + k)) * 0.15;
    S.put(S.grandma, cx + 0.9, cz, 0.15, { armL: [-0.4, 0, 1.25 + Math.sin(T * 6) * 0.2], armR: [-0.4, 0, -1.25 - Math.sin(T * 6) * 0.2], bob: bb(0) }, 'laugh');
    S.put(S.grandpa, cx - 1.6, cz + 0.4, 0.5, { armL: [-1.4, 0, 0.3], armR: [-2.2, 0, -0.4], bob: bb(1) }, 'hugeGrin');
    faceCam(C, T, u, S.grandma, { d0: 5.4, d1: 4.6, side: 0.0, dy: 0.7, ly: 0.1, shake: 0.008 });
  });
  // 107. "Every single word.": Sir Shelly in his party hat, a slow blink (as in the opening)
  add(w('n67', 11) - 0.08, 'town', NIGHT, (T, t, u, S, C) => {
    partyNight(S, T);
    S.hats.shelly.visible = true;
    const sh = shel(S, PX - 3.6, PZ - 10.4, 0.5, { out: 0.85, up: 0.15 }, T > w('n67', 13) && T < w('n67', 13) + 0.4 ? 'blink' : 'smile');
    tCam(C, T, u, sh, { d0: 4.6, d1: 3.6, side: 0.3, dy: 0.35 });
  });
  // 108. "Well. Almost.": Grandma looks at Grandpa: the one surprise
  add(ls('n68') - 0.04, 'town', NIGHT, (T, t, u, S, C) => {
    partyNight(S, T);
    S.hats.grandma.visible = true; S.hats.grandpa.visible = true;
    S.put(S.grandma, PX - 2.6, PZ - 6.5, Math.PI / 2, { armL: [-0.4, 0, 0.2], armR: [-0.4, 0, -0.2], head: [0, 0, 0.12] }, 'sweet');
    S.put(S.grandpa, PX - 0.4, PZ - 6.5, -Math.PI / 2, {}, 'smile');
    faceCam(C, T, u, S.grandma, { d0: 5.8, d1: 5.0, side: -0.85, dy: 0.2 });
  });
  // 109. "Oh, and the next morning, the birthday cake was gone.": the lawn in the morning; crash in on where the cart stood
  add(ls('n69') - 0.06, 'town', DAY, (T, t, u, S, C, fx) => {
    party(S, T, 0.08, 1.4, 0);
    S.trail.visible = true;
    const t0 = w('n69', 9);
    flashIn(fx, T - t0, 0.15, 0.4);
    const k = T < t0 - 0.15 ? 0.15 * u : 0.15 + 0.85 * easeOut(clamp((T - t0 + 0.15) / 0.5));
    cam(C, T, k, [CART0[0] + 6, 7.0, CART0[1] + 14], [CART0[0] + 1.5, 4.0, CART0[1] + 5], [CART0[0], 0.6, CART0[1]], null, 44, T > t0 ? 0.03 : 0.008, (x) => x);
  }, { chip: 'THE NEXT MORNING', hud: (T) => (T > w('n69', 9) ? { icon: '😱', text: 'GONE', color: '#ff6b6b', pop: T - w('n69', 9) } : null) });
  // 110. "And there was a trail of crumbs...": low along the crumbs, out of the park and up Main Street
  add(w('n69', 10) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    const t0 = w('n69', 10) - 0.08, x = 128 + (T - t0) * 10;
    town(S, x, -6, 0.08, 1.4);
    S.trail.visible = true;
    cam(C, T, u, [x - 6, 1.1, -3.8], [x - 4, 1.0, -3.6], [x + 10, 0.7, -5.0], null, 46, 0.01);
  }, { hud: () => ({ icon: '🍪', text: 'CRUMBS' }) });
  // 111. "...all the way to Sunny Hill.": the garden, the cake on its cart, everyone with a slice, waving
  add(w('n69', 17) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    sunny(S, T, 0.08, (k) => (k % 2 ? 'chew' : 'laugh'), true);
    S.trail.visible = true;
    cartAt(S, SUNNY[0] + 11, SUNNY[1] + 7.5, -0.3);
    S.bday.tiers && 0;
    cam(C, T, u, [SUNNY[0] + 2, 5.2, SUNNY[1] + 28], [SUNNY[0] + 1, 6.6, SUNNY[1] + 22], [SUNNY[0] + 2, 4.6, SUNNY[1]], null, 46, 0.008);
  }, { hud: (T) => (T > w('n69', 21) ? { icon: '🌞', text: 'SUNNY HILL', pop: T - w('n69', 21) } : null) });
  // 112. "Grandma just winked.": the porch, back where we started
  add(ls('n70') - 0.06, 'town', WARM, (T, t, u, S, C) => {
    porch(S, T);
    rocker(S, T, T > w('n70', 2) - 0.05 && T < we('n70', 2) + 0.35 ? 'wink' : 'smug', true);
    S.chocSlip(true);
    faceCam(C, T, u, S.grandma, { d0: 5.0, d1: 4.2, side: 0.1, dy: 0.05, ly: -0.15, fov: 38 });
  });
  // 113. "And so did Pickles.": his chocolate face, a wink
  add(w('n70', 3) - 0.08, 'town', WARM, (T, t, u, S, C) => {
    porch(S, T);
    S.putDog(S.pickles, 3.0, -14.2, -0.3, { sit: true, wag: T * 12, head: [0.1, 0, 0.15] }); S.pickles.setFace(T > w('n70', 6) && T < we('n70', 6) + 0.6 ? 'wink' : 'happy');
    dogCam(C, T, u, S.pickles, -0.3, 4.6, 3.8, 0.3);
  });
  // 114. THE END: the porch, wide, as at the start (it loops)
  add(we('n70', 6) + 0.7, 'town', WARM, (T, t, u, S, C) => {
    porch(S, T);
    rocker(S, T, 'sweet');
    home(S, { out: 0.75, yaw: Math.sin(T * 0.8) * 0.15 }, blink(T, 'neutral'));
    S.putDog(S.pickles, 3.0, -14.2, -0.3, { sit: true, wag: T * 10 }); S.pickles.setFace('happy');
    porchWide(C, T, u * 0.7);
  });
  return { shots };
}

// ---------- the cards (the title, the chapters, the end) ----------
export function overlay(ctx, T, W, H) {
  for (const [t0, t1, kick, title, sub] of CARDS) {
    if (T < t0 - 0.05 || T > t1 + 0.05) continue;
    const a = Math.min(1, (T - t0) / 0.35, (t1 - T) / 0.3);
    if (a <= 0) continue;
    const big = title === 'IN THIS TOWN' || title === 'THE END';
    ctx.save();
    ctx.globalAlpha = a * (big ? 0.5 : 0.58);
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.1, W / 2, H / 2, W * 0.7);
    g.addColorStop(0, 'rgba(10,12,30,0.65)'); g.addColorStop(1, 'rgba(6,8,20,1)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = a;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const pop = Math.min(1, (T - t0) / 0.45), s = 0.86 + 0.14 * (1 - Math.pow(1 - pop, 3));
    ctx.translate(W / 2, H * (big ? 0.46 : 0.5)); ctx.scale(s, s);
    if (kick) {
      ctx.font = `800 ${Math.round(H * 0.045)}px Montserrat`;
      ctx.fillStyle = '#ffd23f';
      const sp = kick.split('').join(String.fromCharCode(8202) + String.fromCharCode(8202));
      ctx.fillText(sp, 0, -H * 0.11);
    }
    let size = Math.round(H * (big ? 0.15 : 0.1));
    ctx.font = `900 ${size}px Montserrat`;
    let tw = ctx.measureText(title).width;
    if (tw > W * 0.86) { size = Math.floor(size * W * 0.86 / tw); ctx.font = `900 ${size}px Montserrat`; tw = ctx.measureText(title).width; }
    ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.14; ctx.strokeStyle = '#1b1530';
    ctx.strokeText(title, 0, 0); ctx.fillStyle = '#ffffff'; ctx.fillText(title, 0, 0);
    const lw = Math.min(1, (T - t0) / 0.7) * tw * 0.5;
    ctx.fillStyle = '#ffd23f'; ctx.fillRect(-lw, size * 0.62, lw * 2, Math.max(4, size * 0.06));
    if (sub) {
      ctx.font = `900 ${Math.round(H * 0.075)}px Montserrat`;
      ctx.lineWidth = H * 0.012; ctx.strokeStyle = '#1b1530';
      ctx.strokeText(sub, 0, size * 1.15); ctx.fillStyle = '#ffd23f'; ctx.fillText(sub, 0, size * 1.15);
    }
    ctx.restore();
  }
}
