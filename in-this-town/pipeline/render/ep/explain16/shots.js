// Shot list for "Explained #16: Why do you get dizzy after spinning?".
// The hook: Max spins and stops: the room keeps spinning... "but it's not the room. It's your EARS" (the inner ear lights up
// in the giant head). The story: a spinning contest. Lily: "Ready... set... SPIN!" Max: "I'm the spinning CHAMPION!" Then
// they stop. Max's POV: the kitchen keeps going round. "Whoa... whoa! Why is the kitchen MOVING?" The science, in the giant
// head: three tiny loops of liquid; in the magnifier, one loop, big: when you turn, the liquid lags and bends tiny hairs;
// spin long enough and the liquid spins with you (the hairs straighten); stop, and the liquid keeps going (the hairs bend
// the other way), just like water in a glass (a turntable, a rubber duck that keeps going round). Your ears say spinning,
// your eyes say stopped, and your brain goes WHAT?! That's dizzy. "I'm fine! Totally fine!" He was not fine (he topples
// over). Then Pepper wanted a turn: she chases her tail... and flops. Lily: "Pepper WINS!"
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeHome, TABLE, TTOP, SEATS, DADP, DOGP, HEAD, CUP, MAG, EARP } from './sets.js';

export const makers = { home: () => makeHome() };
export const captionStyle = { size: 96, weight: 900, stroke: 0.16, shadow: 0.5, y: 0.73, color: '#ffffff', voiceColor: '#ffe11f', voiceScale: 1.2 };
export const style = { roblox: true };

const EXTRA = [];
let END = 0;
const PI = Math.PI, TAU = Math.PI * 2;

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s, le = (id) => line(id).e, w = (id, i) => line(id).words[i].s;
  const shots = [];
  const add = (start, fx, run, x2 = null) => { EXTRA[shots.length] = x2; shots.push({ start, set: 'home', fx, run }); };
  const cam = (C, T, u, a, b, la, lb, fov = 42, shake = 0.02, e = ease) => {
    const k = e(clamp(u)); const p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    C.position.set(p[0] + noise1(T * 0.9, 1) * shake, p[1] + noise1(T * 0.8, 2) * shake, p[2] + noise1(T * 0.7, 3) * shake);
    C.up.set(0, 1, 0); C.lookAt(l[0] + noise1(T * 0.6, 4) * shake * 0.6, l[1] + noise1(T * 0.5, 5) * shake * 0.6, l[2]);
    C.fov = fov; C.near = 0.1; C.far = 6000; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
  };
  const HOME = { exposure: 1.02, bloom: [0.3, 0.5, 0.86], vignette: 0.3, sat: 1.12 };
  const DIO = { exposure: 1.0, bloom: [0.45, 0.5, 0.82], vignette: 0.42, sat: 1.12 };
  const H = (x, y, z) => [HEAD[0] + x, y, HEAD[1] + z];
  const talk = (T, id, open = 'yell', shut = 'smile') => { const l = line(id); if (T < l.s || T > l.e) return shut; return l.words.some((q) => T >= q.s && T <= q.e + 0.04) && Math.sin(T * 26) > -0.3 ? open : shut; };
  const home = (S, where = null) => { S.reset(); S.cat.root.scale.setScalar(0.5); S.show(where); };
  const head = (S) => { home(S, 'head'); S.light('dio'); };

  // ----- the kitchen floor -----
  const MX = [5.5, 8.6], LX = [9.7, 8.6];       // Max and Lily stand on the kitchen floor, facing +z
  const SPINP = { armL: [0, 0, -1.45], armR: [0, 0, 1.45] };          // arms out, spinning
  const put = (S, c, at, ry, pose, face, tip = 0, dy = 0) => { S.put(c, at[0], at[1], ry, pose, face, dy); c.root.rotation.z = tip; return c; };
  const dogBed = (S, pose = {}, face = 'happy', ry = 0) => S.pet(S.dog, DOGP[0], DOGP[1], ry, { lie: true, ...pose }, face, 0.22);
  // the spin: starts at "SPIN!", winds up to 9 rad/s, stops at "stopped" (settling to face the camera)
  const tSpin = w('l1', 2) - 0.05, tStop = w('n03', 2) + 0.05;
  const spinRaw = (T) => { const t = T - tSpin; if (t <= 0) return 0; const r = 1.4, wmax = 9; return t < r ? wmax * t * t / (2 * r) : wmax * (r / 2 + (t - r)); };
  const A0 = spinRaw(tStop), AEND = Math.ceil(A0 / TAU) * TAU;
  const spin = (T, off = 0) => (T < tStop ? spinRaw(T) : lerp(A0, AEND, easeOut(clamp((T - tStop) / 0.45)))) + off;
  const wob = (T, t0, k = 1) => k * Math.exp(-Math.max(0, T - t0) / 4) * (T > t0 ? 1 : 0);
  const DIZZYP = (T, k = 1) => ({ armL: [-0.2, 0, -1.1 - 0.25 * Math.sin(T * 3.1)], armR: [-0.2, 0, 1.1 + 0.25 * Math.sin(T * 2.7 + 1)], head: [0, 0.15 * Math.sin(T * 2.3) * k, 0.18 * Math.sin(T * 2.9) * k], lean: 0.05 * Math.sin(T * 2.1) });
  const closeOn = (S, C, T, u, c, d = 6.6, dx = 0.3, shake = 0.006, up = 0) => { const h = S.headPos(c, 0); cam(C, T, u, [h.x + dx, h.y + 0.3 + up, h.z + d], [h.x + dx * 0.8, h.y + 0.25 + up, h.z + d - 0.6], [h.x, h.y - 0.5, h.z], null, 42, shake); };
  const WIDE = (C, T, u, z0 = 21.0, z1 = 20.0) => cam(C, T, u, [7.6, 4.8, z0 + 5.5], [7.6, 4.7, z1 + 5.5], [7.6, 3.5, 8.6], null, 42, 0.008);

  // ===== 1. THE HOOK: Max spins... and stops; the room keeps going =====
  const tH1 = w('n01', 5) - 0.1;                  // "stop"
  const hookA = (T) => (T < tH1 ? 8 * T : 8 * tH1 + 0.0);
  add(0, HOME, (T, t, u, S, C) => {
    home(S); dogBed(S, { ears: 0.6 }, 'happy', -0.3);
    const ry = T < tH1 ? hookA(T) : Math.ceil(hookA(tH1) / TAU) * TAU;
    const d = smooth(tH1, tH1 + 0.3, T);
    put(S, S.max, MX, ry, d < 0.5 ? SPINP : DIZZYP(T), d < 0.5 ? 'hugeGrin' : 'dizzy', 0.1 * Math.sin(T * 2.4) * d);
    S.stars(S.max, T, smooth(tH1 + 0.3, tH1 + 0.6, T));
    const h = S.headPos(S.max, 0);
    // after the stop the camera itself keeps drifting round (that's what it feels like)
    const drift = d * 0.5 * Math.sin((T - tH1) * 1.6);
    cam(C, T, u, [h.x + 7.2 * Math.sin(drift), h.y + 0.2, h.z + 7.2 * Math.cos(drift)], null, [h.x, h.y - 0.7, h.z], null, 42, 0.01);
    C.up.set(Math.sin(0.12 * d * Math.sin((T - tH1) * 2.2)), 1, 0); C.lookAt(h.x, h.y - 0.7, h.z); C.updateMatrixWorld(true);
  }, { chip: 'EXPLAINED #16', labels: [{ text: '🌀 THE ROOM KEEPS SPINNING?!', x: 0.5, y: 0.14, t0: w('n01', 7), color: '#ffe11f' }] });
  // "It's your EARS.": the giant head, the inner ear lights up
  const tEars = w('n01', 17);
  add(w('n01', 10) - 0.1, DIO, (T, t, u, S, C) => {
    head(S); S.brain(T, { face: 'calm' });
    S.ear3(T, { show: 1, flow: 0.6, glow: smooth(tEars - 0.2, tEars + 0.2, T) });
    S.etag(0, "👂 IT'S YOUR EARS", [EARP[0], EARP[1] + 3.2, EARP[2] + 1], clamp((T - tEars) / 0.2), '#7ad8ff', 6.0);
    cam(C, T, u, H(18, 22, 26), H(14, 21, 19), H(4, 19.5, 0), H(5, 19.5, 0.3), 42, 0.01);
  }, { chip: 'EXPLAINED #16' });

  // ===== THE STORY =====
  // 3. "Max and Lily were having a spinning contest.": both ready, arms out; Pepper watches
  add(ls('n02') - 0.1, HOME, (T, t, u, S, C) => {
    home(S); dogBed(S, { ears: 0.8, head: [0, 0.2, 0] }, 'happy', -0.3);
    put(S, S.max, MX, 0, { ...SPINP, head: [0, -0.15, 0] }, 'determined');
    put(S, S.lily, LX, 0, { ...SPINP, head: [0, 0.15, 0] }, 'smirk');
    WIDE(C, T, u, 22.5, 21.0);
  }, { labels: [{ text: '🌀 SPINNING CONTEST!', x: 0.5, y: 0.14, t0: w('n02', 6), color: '#ffe11f' }] });
  // 4. "Ready... set... SPIN!": Lily, close; at SPIN they go
  add(ls('l1') - 0.1, HOME, (T, t, u, S, C) => {
    home(S); dogBed(S, { ears: 1, head: [0, 0.2, 0] }, 'happy', -0.3);
    put(S, S.lily, LX, spin(T), { ...SPINP, head: [0, 0.1, 0] }, talk(T, 'l1', 'hugeGrin', 'grin'));
    put(S, S.max, MX, spin(T, 0.4), SPINP, 'determined');
    const h = S.headPos(S.lily, 0);
    cam(C, T, u, [h.x - 0.9, h.y + 0.4, h.z + 8.6], [h.x - 1.2, h.y + 0.35, h.z + 9.6], [h.x - 1.0, h.y - 0.4, h.z], null, 42, 0.006);
  });
  // 5. the spin, wide; Pepper's head follows
  add(w('l1', 2) + 0.45, HOME, (T, t, u, S, C) => {
    home(S); dogBed(S, { ears: 1, head: [0, 0.4 * Math.sin(T * 5), 0] }, 'happy', -0.3);
    put(S, S.max, MX, spin(T, 0.4), SPINP, 'hugeGrin');
    put(S, S.lily, LX, spin(T), SPINP, 'hugeGrin');
    WIDE(C, T, u, 20.5, 19.0);
  }, { labels: [{ text: '🌀🌀🌀', x: 0.5, y: 0.14, t0: w('l1', 2) + 0.5, color: '#ffffff' }] });
  // 6. "I'm the spinning CHAMPION!": close on Max, spinning
  add(ls('m1') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    put(S, S.max, MX, spin(T, 0.4), SPINP, talk(T, 'm1', 'laugh', 'hugeGrin'));
    put(S, S.lily, LX, spin(T), SPINP, 'hugeGrin');
    closeOn(S, C, T, u, S.max, 7.0, 0.6, 0.012);
  }, { labels: [{ text: '🏆 SPINNING CHAMPION?', x: 0.5, y: 0.14, t0: w('m1', 3), color: '#ffe11f' }] });
  // 7. "Then they stopped.": they stop dead and wobble
  add(ls('n03') - 0.1, HOME, (T, t, u, S, C) => {
    home(S); dogBed(S, { ears: 0.6, head: [0, 0, 0.3] }, 'happy', -0.3);
    const d = smooth(tStop, tStop + 0.4, T);
    put(S, S.max, MX, spin(T, 0.4 * (1 - d)), d < 0.5 ? SPINP : DIZZYP(T), d < 0.5 ? 'hugeGrin' : 'dizzy', 0.12 * Math.sin(T * 2.4) * d);
    put(S, S.lily, LX, spin(T), d < 0.5 ? SPINP : DIZZYP(T + 1), d < 0.5 ? 'hugeGrin' : 'dizzy', -0.1 * Math.sin(T * 2.1) * d);
    S.stars(S.max, T, smooth(tStop + 0.3, tStop + 0.6, T));
    WIDE(C, T, u, 19.5, 19.5);
  }, { labels: [{ text: '✋ STOP!', x: 0.5, y: 0.14, t0: tStop, color: '#ff6a5a' }] });
  // 8. "Whoa... whoa!": Max's POV, the kitchen keeps going round
  const tPOV1 = w('m2', 2) - 0.1;
  add(ls('m2') - 0.15, HOME, (T, t, u, S, C) => {
    home(S); S.cup(false);
    put(S, S.lily, LX, 0, DIZZYP(T + 1), 'dizzy', -0.1 * Math.sin(T * 2.1));
    dogBed(S, { ears: 0.6 }, 'happy', -0.3);
    S.max.root.visible = false;
    const t0 = ls('m2') - 0.15, k = T - t0;
    const yaw = 0.75 * Math.sin(k * 2.0) * Math.exp(-k / 3) + 0.1 * Math.sin(k * 3.1);
    const roll = 0.16 * Math.sin(k * 2.3) * Math.exp(-k / 3), pitch = -0.12 + 0.06 * Math.sin(k * 1.7);
    C.position.set(MX[0], 4.3 + 0.08 * Math.sin(k * 2.9), MX[1]);
    C.rotation.set(pitch, yaw, roll, 'YXZ');
    C.fov = 52; C.near = 0.1; C.far = 6000; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
  }, { labels: [{ text: '😵‍💫 MAX\'S EYES', x: 0.5, y: 0.14, t0: ls('m2'), color: '#ffffff' }], blur: true });
  // 9. "Why is the kitchen MOVING?": Max wobbling, stars
  add(tPOV1, HOME, (T, t, u, S, C) => {
    home(S);
    put(S, S.max, MX, 0, DIZZYP(T), talk(T, 'm2', 'scream', 'dizzy'), 0.12 * Math.sin(T * 2.4));
    put(S, S.lily, LX, 0, DIZZYP(T + 1), 'dizzy', -0.1 * Math.sin(T * 2.1));
    S.stars(S.max, T, 1);
    closeOn(S, C, T, u, S.max, 7.0, 0.8, 0.01);
  });
  // 10. "Here's why.": push into his head; a flash
  const tPush = w('n04', 1), tIn = w('n04', 3) + 0.1;
  add(ls('n04') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    put(S, S.max, MX, 0, DIZZYP(T, 0.5), 'dizzy', 0.06 * Math.sin(T * 2.4));
    S.stars(S.max, T, 1 - smooth(tPush, tIn, T));
    const h = S.headPos(S.max, 0), p = easeIn(smooth(tPush, tIn, T));
    cam(C, T, u, [lerp(h.x + 0.6, h.x, p), lerp(h.y + 0.3, h.y + 0.1, p), lerp(h.z + 6.8, h.z + 0.9, p)], null, [h.x, h.y - 0.5 * (1 - p), h.z], null, lerp(42, 30, p), 0.008);
  }, { flash: tIn });

  // ===== INSIDE THE GIANT HEAD =====
  // 11. "Deep inside each ear are three tiny loops, filled with liquid."
  add(tIn, DIO, (T, t, u, S, C) => {
    head(S); S.brain(T, { face: 'calm' });
    S.ear3(T, { show: 1, flow: 0.5, glow: 0.6 });
    cam(C, T, u, H(20, 23, 30), H(12, 20.5, 13), H(4, 20, 0), H(6, 19.4, 0.4), 42, 0.01, easeOut);
  }, { labels: [{ text: '➰ 3 TINY LOOPS', x: 0.5, y: 0.14, t0: w('n04', 9), color: '#ffffff' }, { text: '💧 FILLED WITH LIQUID', x: 0.5, y: 0.21, t0: w('n04', 12), color: '#7ad8ff' }] });
  // the magnifier: one loop, big. A continuous little simulation: the head turns at hW; the liquid follows lazily
  const tTurn = w('n05', 2) - 0.1, tHalt = w('n07', 3) - 0.05, TAUF = 2.2, HW = 2.2;
  const hW = (T) => HW * smooth(tTurn, tTurn + 0.5, T) * (1 - smooth(tHalt, tHalt + 0.15, T));
  const SIM0 = tTurn - 0.5;
  const sim = (T) => { let hA = 0, fA = 0, fW = 0; const dt = 1 / 120; for (let t = SIM0; t < T; t += dt) { const h = hW(t); fW += (h - fW) / TAUF * dt; hA += h * dt; fA += fW * dt; } return { hA, fA, bend: (hW(T) - fW) / HW }; };
  const MAGC = (x, y, z) => H(MAG[0] + x, MAG[1] + y, MAG[2] + z);
  const magShot = (T, S) => { head(S); S.brain(T, { face: 'calm' }); S.ear3(T, { show: 1, flow: 0.5, glow: 0.4 }); const s = sim(T); S.mag(T, { show: 1, hA: s.hA, fA: s.fA, bend: s.bend, fire: Math.min(1, Math.abs(s.bend) * 1.4) }); return s; };
  // 12. "When you turn, the liquid sloshes and bends tiny hairs. That's how your brain knows you're spinning."
  add(ls('n05') - 0.1, DIO, (T, t, u, S, C) => {
    magShot(T, S);
    S.etag(0, '〰️ TINY HAIRS', [MAG[0] + 1.2, MAG[1] + 3.6, MAG[2]], clamp((T - w('n05', 8)) / 0.2), '#ffe11f', 4.6);
    cam(C, T, u, MAGC(0.5, 9, 16.5), MAGC(0.3, 8.2, 14.5), MAGC(0.5, -0.8, 0), null, 42, 0.01);
  }, { status: tHalt, labels: [{ text: '🧠 "WE\'RE SPINNING!"', x: 0.5, y: 0.62, t0: w('n05', 13), color: '#ffe11f' }] });
  // 13. "But spin for long enough, and the liquid starts spinning WITH you.": wider, with the head
  add(ls('n06') - 0.1, DIO, (T, t, u, S, C) => {
    magShot(T, S);
    S.etag(0, '💧 = 🔄 SAME SPEED', [MAG[0], MAG[1] + 6.4, MAG[2]], clamp((T - w('n06', 9)) / 0.2), '#7ad8ff', 6.0);
    cam(C, T, u, MAGC(-2.5, 10, 20), MAGC(-2.0, 9.5, 18.5), MAGC(-1.5, -0.2, 0), null, 42, 0.01);
  }, { status: tHalt, labels: [{ text: '😌 HAIRS STRAIGHT', x: 0.5, y: 0.62, t0: w('n06', 10), color: '#ffffff' }] });
  // 14. "So when you stop... the liquid keeps going.": close on the hairs (bent the other way)
  const tCup = w('n07', 8) - 0.1;
  add(ls('n07') - 0.1, DIO, (T, t, u, S, C) => {
    magShot(T, S);
    S.etag(0, '💧 STILL GOING!', [MAG[0] + 1.6, MAG[1] + 3.4, MAG[2]], clamp((T - w('n07', 6)) / 0.2), '#7ad8ff', 3.8);
    cam(C, T, u, MAGC(5.5, 6.5, 13), MAGC(5.0, 5.8, 11.5), MAGC(2.5, 0, 0), null, 42, 0.01);
  }, { status: tHalt });
  // 15. "Just like water in a cup.": the glass on its turntable: stop the glass... the water (and the duck) keep going
  const tGlass = tCup + 0.45;
  const cupA = (T) => 6 * Math.min(T, tGlass);
  const watA = (T) => T < tGlass ? 6 * T : 6 * tGlass + 6 * 1.3 * (1 - Math.exp(-(T - tGlass) / 1.3));
  add(tCup, HOME, (T, t, u, S, C) => {
    home(S); S.cup(true, cupA(T), watA(T));
    put(S, S.max, [SEATS.max[0], SEATS.max[1] - 5], 0, {}, 'neutral'); S.max.root.visible = false;
    cam(C, T, u, [CUP[0] + 0.1, TTOP + 4.3, CUP[1] + 6.0], [CUP[0] + 0.05, TTOP + 3.9, CUP[1] + 5.2], [CUP[0], TTOP + 0.8, CUP[1]], null, 42, 0.004);
  }, { labels: [{ text: '🥤 STOP THE GLASS...', x: 0.5, y: 0.14, t0: tGlass, color: '#ff6a5a' }, { text: '🦆 ...THE WATER KEEPS GOING!', x: 0.5, y: 0.21, t0: tGlass + 0.6, color: '#7ad8ff' }] });
  // 16. "Your ears tell your brain you're still spinning. Your eyes say you've stopped. And your brain goes... WHAT?"
  const tWhat = w('n08', 17) - 0.05;
  add(w('n08', 4) - 0.1, DIO, (T, t, u, S, C) => {
    head(S);
    S.brain(T, { face: T > tWhat ? 'shock' : 'confused', shake: T > tWhat ? 0.25 * Math.exp(-(T - tWhat) / 0.5) : 0, jaw: T > tWhat ? 0.4 : 0 });
    S.ear3(T, { show: 1, flow: 0.9, glow: 0.8 });
    cam(C, T, u, H(16, 22, 27), H(14, 21.5, 23), H(1, 20.5, -1), null, 42, 0.01);
  }, { labels: [{ text: '👂 EARS: "STILL SPINNING!" 🌀', x: 0.5, y: 0.14, t0: w('n08', 4), color: '#7ad8ff' }, { text: '👀 EYES: "WE STOPPED!" ✋', x: 0.5, y: 0.21, t0: w('n08', 9), color: '#ffe11f' }],
    stamp: { t0: tWhat, text: 'WHAT?!', color: '#ff6a5a', y: 0.36, hold: 0.8 } });

  // ===== BACK IN THE KITCHEN =====
  // 17. "That's the dizzy feeling.": Max, stars
  add(ls('n09') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    put(S, S.max, MX, 0, DIZZYP(T), 'dizzy', 0.12 * Math.sin(T * 2.4));
    S.stars(S.max, T, 1);
    closeOn(S, C, T, u, S.max, 6.6, 0.5, 0.01);
  }, { labels: [{ text: '😵‍💫 DIZZY!', x: 0.5, y: 0.14, t0: w('n09', 2), color: '#ffe11f' }] });
  // 18. "I'm fine! Totally fine!": thumbs up, wobbling
  add(ls('m3') - 0.1, HOME, (T, t, u, S, C) => {
    home(S); dogBed(S, { ears: 0.6 }, 'happy', -0.3);
    put(S, S.max, MX, 0.15 * Math.sin(T * 2), { ...DIZZYP(T), armR: [-0.2, 0, 2.4 + 0.15 * Math.sin(T * 5)] }, talk(T, 'm3', 'hugeGrin', 'nervousGrin'), 0.14 * Math.sin(T * 2.4));
    S.stars(S.max, T, 1);
    put(S, S.lily, LX, -0.3, DIZZYP(T + 1, 0.4), 'smirk');
    closeOn(S, C, T, u, S.max, 7.6, 0.9, 0.01);
  });
  // 19. "He was not fine.": he staggers sideways... and topples over
  const tFall = w('n10', 2) - 0.05;
  add(ls('n10') - 0.1, HOME, (T, t, u, S, C) => {
    home(S); dogBed(S, { ears: 1, head: [0, -0.3, 0] }, 'happy', -0.3);
    const k = smooth(ls('n10') - 0.1, tFall, T), f = easeIn(smooth(tFall, tFall + 0.45, T));
    const at = [MX[0] - 1.2 * k + 0.25 * Math.sin(k * 6), MX[1] + 2.2 * k];
    put(S, S.max, at, 0.4 * Math.sin(k * 5), f > 0 ? { armL: [0, 0, -2.6], armR: [0, 0, 2.6] } : { ...DIZZYP(T), walk: T * 9, walkAmp: 0.6 }, f > 0.5 ? 'dizzy' : 'nervousGrin', (1 - f) * 0.15 * Math.sin(T * 5)); S.max.root.rotation.x = -f * 1.45;
    S.stars(S.max, T, 1 - f * 0.5, f > 0.5 ? 0.4 : 1.25);
    put(S, S.lily, LX, -0.4, { armL: [-1.4, 0, 0.6], armR: [-1.4, 0, -0.6] }, f > 0.5 ? 'laugh' : 'smirk');
    WIDE(C, T, u, 19.0, 18.2);
  }, { labels: [{ text: 'HE WAS NOT FINE 🫠', x: 0.5, y: 0.14, t0: w('n10', 2), color: '#ffffff' }] });
  // 20. "Then Pepper wanted a turn.": she chases her tail... round and round... and flops
  const tDog = w('n11', 1), tFlop = ls('l2') - 0.45;
  const fallenMax = (S, T) => { put(S, S.max, [MX[0] - 1.2, MX[1] + 2.2], 0.4 * Math.sin(5), { armL: [0, 0, -2.6], armR: [0, 0, 2.6] }, 'dizzy', 0); S.max.root.rotation.x = -1.45; };
  add(ls('n11') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    fallenMax(S, T);
    const a = T < tDog ? 0 : 8 * (T - tDog) * Math.min(1, (T - tDog) / 0.8);
    const fl = easeIn(smooth(tFlop, tFlop + 0.35, T));
    S.pet(S.dog, DOGP[0] + 0.3 * Math.sin(a), DOGP[1] + 0.3 * Math.cos(a), T < tFlop ? a + PI / 2 : Math.ceil((8 * (tFlop - tDog)) / TAU) * TAU + PI / 2,
      fl > 0 ? { lie: true } : { walk: T * 14, run: true, wag: T * 20, head: [0, 0.4, 0] }, 'happy', 0.0);
    S.dog.root.rotation.z = fl * 1.35;
    S.stars(S.dog, T, smooth(tFlop + 0.2, tFlop + 0.5, T), 0.6, 0.6);
    put(S, S.lily, LX, -0.4, { armL: [-1.4, 0, 0.6], armR: [-1.4, 0, -0.6] }, 'grin');
    cam(C, T, u, [DOGP[0] + 0.3, 3.8, DOGP[1] + 9.0], [DOGP[0] + 0.3, 3.4, DOGP[1] + 8.0], [DOGP[0], 1.0, DOGP[1] + 0.6], null, 42, 0.008);
  }, { labels: [{ text: '🐶 PEPPER\'S TURN!', x: 0.5, y: 0.14, t0: w('n11', 1), color: '#ffe11f' }] });
  // 21. "Pepper WINS!": Lily cheers; Max on the floor; Pepper flopped, stars; the end card
  END = le('l2') + 0.25;
  add(ls('l2') - 0.1, HOME, (T, t, u, S, C, fx) => {
    home(S);
    fallenMax(S, T);
    S.pet(S.dog, DOGP[0], DOGP[1] + 0.3, PI / 2, { lie: true, wag: T * 12 }, 'happy', 0); S.dog.root.rotation.z = 1.35;
    S.stars(S.dog, T, 1, 0.6, 0.6);
    put(S, S.lily, LX, -0.25, { armL: [0.1, 0, -2.5 + 0.15 * Math.sin(T * 9)], armR: [0.1, 0, 2.5 - 0.15 * Math.sin(T * 9)], head: [-0.15, 0, 0] }, talk(T, 'l2', 'laugh', 'hugeGrin'), 0, 0.25 * Math.abs(Math.sin(T * 7)));
    fx.fade = 0.45 * smooth(END, END + 0.6, T);
    cam(C, T, u, [7.2, 4.4, 25.0], [7.2, 4.6, 26.2], [7.2, 3.2, 8.8], null, 42, 0.008);
  }, { labels: [{ text: '🏆 PEPPER WINS!', x: 0.5, y: 0.14, t0: w('l2', 1), color: '#ffe11f', until: END - 0.1 }], card: true });
  return { shots };
}

// ================= 2D: labels, the status chips, stamps, the end card =================
const FONT = (px) => `900 ${px}px Montserrat, 'Noto Color Emoji'`;
function pill(ctx, text, cx, cy, size, color, age) {
  const s = age < 0.08 ? 0.6 + 0.6 * (age / 0.08) : age < 0.18 ? 1.2 - 0.2 * ((age - 0.08) / 0.1) : 1;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.font = FONT(size); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let tw = ctx.measureText(text).width;
  const maxW = 920; if (tw + size * 1.2 > maxW) { size = Math.floor(size * (maxW - size * 1.2) / tw); ctx.font = FONT(size); tw = ctx.measureText(text).width; }
  const ph = size * 1.5, pw = tw + size * 1.2;
  ctx.fillStyle = 'rgba(10,18,36,0.8)';
  ctx.beginPath(); ctx.roundRect(-pw / 2, -ph / 2, pw, ph, ph / 2); ctx.fill();
  ctx.lineWidth = size * 0.08; ctx.strokeStyle = color; ctx.stroke();
  ctx.fillStyle = color; ctx.fillText(text, 0, size * 0.05);
  ctx.restore();
}
function bigText(ctx, text, x, y, px, color, maxW) {
  ctx.font = FONT(px);
  const tw = ctx.measureText(text).width;
  if (tw > maxW) { px = Math.floor(px * maxW / tw); ctx.font = FONT(px); }
  ctx.lineJoin = 'round'; ctx.lineWidth = px * 0.2; ctx.strokeStyle = '#000'; ctx.strokeText(text, x, y);
  ctx.fillStyle = color; ctx.fillText(text, x, y);
}
export function overlay(ctx, T, W, H, i) {
  const x = EXTRA[i];
  if (!x) return;
  if (x.flash !== undefined) { const a = 1 - Math.abs(T - x.flash) / 0.25; if (a > 0) { ctx.save(); ctx.globalAlpha = clamp(a) * 0.9; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H); ctx.restore(); } }
  if (x.blur) { ctx.save(); const g = ctx.createRadialGradient(W / 2, H / 2, W * 0.25, W / 2, H / 2, W * 0.95); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,0,60,0.55)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  if (x.chip) pill(ctx, '🌀 ' + x.chip, W / 2, H * 0.06, 50, '#7ad8ff', T);
  if (x.status) { const stopped = T > x.status; pill(ctx, stopped ? '⏹️ HEAD: STOPPED' : '🔄 HEAD: SPINNING', W / 2, H * 0.07, 50, stopped ? '#ff6a5a' : '#7aff8a', 1); }
  if (x.labels) for (const l of x.labels) {
    if (T < l.t0 || (l.until && T > l.until)) continue;
    pill(ctx, l.text, W * l.x, H * l.y, 58, l.color || '#ffffff', T - l.t0);
  }
  if (x.stamp && T >= x.stamp.t0) {
    const a = T - x.stamp.t0, hold = x.stamp.hold ?? 1.2, s = a < 0.1 ? 2.2 - 1.2 * (a / 0.1) : 1, op = 1 - clamp((a - hold) / 0.3);
    if (op > 0) {
      ctx.save(); ctx.globalAlpha = op; ctx.translate(W / 2, H * x.stamp.y); ctx.rotate(-0.06); ctx.scale(s, s);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      bigText(ctx, x.stamp.text, 0, 0, 170, x.stamp.color, W * 0.9);
      ctx.restore();
    }
  }
  if (x.card) {
    const a = clamp((T - END) / 0.35);
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    bigText(ctx, '🌀 EXPLAINED #16', W / 2, H * 0.3, 84, '#7ad8ff', W * 0.86);
    bigText(ctx, 'WHY DO YOU GET DIZZY', W / 2, H * 0.39, 82, '#ffffff', W * 0.88);
    bigText(ctx, 'AFTER SPINNING?', W / 2, H * 0.47, 100, '#ffe11f', W * 0.9);
    pill(ctx, 'FOLLOW FOR #17 👆', W / 2, H * 0.58, 60, '#ffffff', 1);
    ctx.restore();
  }
}
