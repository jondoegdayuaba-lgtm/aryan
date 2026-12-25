// Shot list for "I Survived 100 Days on a Floating Island" (long-form, landscape 1920x1080).
// The style: the end result and the stakes first, a DAY X/100 counter and an ISLAND blocks counter on screen the whole way,
// +WOOD pop-ups, achievement toasts, big challenge and warning banners, a cliffhanger before every big moment.
// Checklist: script first; the real feeling (you fight with your twin every day and still can't lose them); the signature
// "In this town" line right after the title; faces held; the camera always moves; the loop clue (two candle smoke trails
// curling into one little cloud island, and Mia's eyes squeezed shut, wishing too) pays off in the twist; the last shot
// is the first shot.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeIsland, B, IY, CLOUD_Y, ISL2, SPLIT, TABLE } from './sets.js';

export const makers = { sky: () => makeIsland() };
export const captionStyle = { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.3,
  emoji: { island: '🏝️', castle: '🏰', waterfall: '🌊', carrots: '🥕', carrot: '🥕', chicken: '🐔', sheep: '🐑', wood: '🪵', tree: '🌳',
    storm: '⛈️', rainbow: '🌈', bathtub: '🛁', frogs: '🐸', bridge: '🌉', treehouse: '🌳', flowers: '🌸', cake: '🎂', wish: '✨', toothbrushes: '🪥',
    apples: '🍎', cookie: '🍪', slide: '🛝', scarecrow: '🧑‍🌾', crack: '💥', bedroom: '🛏️' } };
export const chipStyle = { y: 0.155 };
export const style = { roblox: true };

// what the overlay draws: filled in by buildShots
let HUD = { day: () => null, blocks: () => null, banners: [], pops: [], title: [0, 0], rewind: [0, 0] };

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s;
  const le = (id) => line(id).e;
  const w = (id, i) => line(id).words[i].s;
  const we = (id, i) => line(id).words[i].e;

  // ---------- camera ----------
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
  const up = (p) => (p ? [p[0], p[1] + IY, p[2]] : p);
  const ci = (C, T, u, a, b, la, lb, fov, shake, e, roll) => cam(C, T, u, up(a), up(b), up(la), up(lb), fov, shake, e, roll);   // island coordinates
  const orbit = (C, T, u, c, r, h, a0, a1, ly = 0, fov = 45, shake = 0.01) => {   // c in island coordinates
    const a = lerp(a0, a1, ease(clamp(u)));
    cam(C, T, u, up([c[0] + Math.sin(a) * r, c[1] + h, c[2] + Math.cos(a) * r]), null, up([c[0], c[1] + ly, c[2]]), null, fov, shake, (x) => x);
  };
  const flashIn = (fx, t, d = 0.18, a = 0.8) => { if (t >= 0) fx.flash = Math.max(fx.flash || 0, a * (1 - clamp(t / d))); };
  const V = new THREE.Vector3();
  const headOf = (c) => { c.root.updateMatrixWorld(true); c.head.getWorldPosition(V); const k = c.root.scale.x; return [V.x, V.y + 0.6 * k, V.z]; };
  const faceCam = (C, T, u, c, { d0 = 6.6, d1 = 5.6, side = 0.25, dy = 0.2, ly = 0, ox = 0, fov = 40, shake = 0.006 } = {}) => {
    const h = headOf(c), a = c.root.rotation.y + side;
    const p = (d) => [h[0] + Math.sin(a) * d + ox, h[1] + dy, h[2] + Math.cos(a) * d];
    cam(C, T, u, p(d0), p(d1), [h[0] + ox, h[1] + ly, h[2]], null, fov, shake);
  };
  // two faces: the camera on the middle of the two heads
  const twoCam = (C, T, u, a, b, { d0 = 10, d1 = 8.6, side = 0, dy = 0.4, ly = -0.2, fov = 40, shake = 0.008 } = {}) => {
    const ha = headOf(a), hb = headOf(b); const m = [(ha[0] + hb[0]) / 2, (ha[1] + hb[1]) / 2, (ha[2] + hb[2]) / 2];
    const dir = Math.atan2(hb[0] - ha[0], hb[2] - ha[2]) - Math.PI / 2 + side;
    const p = (d) => [m[0] + Math.sin(dir) * d, m[1] + dy, m[2] + Math.cos(dir) * d];
    cam(C, T, u, p(d0), p(d1), [m[0], m[1] + ly, m[2]], null, fov, shake);
  };
  const animCam = (C, T, u, a, p, { d0 = 7, d1 = 5.6, side = 0, dy = 1.2, ly = 1.6, fov = 40, shake = 0.006 } = {}) => {   // an animal at world p
    const r = a.rotation.y + side; const pp = (d) => [p.x + Math.sin(r) * d, p.y + ly + dy, p.z + Math.cos(r) * d];
    cam(C, T, u, pp(d0), pp(d1), [p.x, p.y + ly, p.z], null, fov, shake);
  };
  const blink = (T, f, every = 3.1, ph = 0) => (((T + ph) % every) < 0.13 ? 'blink' : f);
  const talk = (T, id, open = 'happy', closed = 'smile') => {
    const L = line(id); if (T < L.s || T > L.e) return closed;
    for (let i = 0; i < L.words.length; i++) { const s = L.words[i].s, e = we(id, i); if (T >= s && T < e) return (T - s) / Math.max(0.08, e - s) < 0.6 ? open : closed; }
    return closed;
  };
  const shots = [];
  let NOW = 0;
  const add = (start, set, fx, run, extra = {}) => shots.push({ start, set, fx, run: (T, ...r) => { NOW = T; return run(T, ...r); }, ...extra });

  const DAY = { exposure: 1.02, bloom: [0.42, 0.5, 0.85], vignette: 0.2, sat: 1.18 };
  const GOLD = { exposure: 1.04, bloom: [0.5, 0.55, 0.82], vignette: 0.26, sat: 1.22 };
  const WARM = { exposure: 1.0, bloom: [0.55, 0.55, 0.8], vignette: 0.3, sat: 1.14 };
  const SUNSET = { exposure: 0.98, bloom: [0.6, 0.55, 0.78], vignette: 0.32, sat: 1.2 };
  const STORM = { exposure: 0.86, bloom: [0.35, 0.5, 0.85], vignette: 0.4, sat: 0.72 };
  const NIGHT = { exposure: 0.9, bloom: [0.7, 0.5, 0.75], vignette: 0.4, sat: 0.9 };
  const SAD = { exposure: 0.95, bloom: [0.4, 0.5, 0.85], vignette: 0.38, sat: 0.78 };
  const FLASH = { exposure: 1.06, bloom: [0.5, 0.5, 0.85], vignette: 0.42, sat: 0.75, sepia: 0.38 };
  const RED = { exposure: 0.96, bloom: [0.45, 0.5, 0.85], vignette: 0.5, sat: 1.0 };

  // ---------- staging ----------
  const sky = (S, name, { x = 0, y = 0, z = 0, k = 1, isl2 = false, mood = 'day' } = {}) => {
    S.reset(); S.stage(name, { isl2 }); S.light(x, IY + y, z, k); S.mood(mood);
    S.flowerSign.visible = NOW < 14 || NOW > SIGN_T;   // HI MOM is only planted on Day 90 (the cold open is Day 100)
    S.hemi.intensity = { day: 1.35, sunset: 1.15, storm: 0.95, night: 0.75 }[mood];
    S.sun.intensity = { day: 2.9, sunset: 2.3, storm: 0.9, night: 0.6 }[mood];
    S.sun.color.setHex({ day: 0xfff0d6, sunset: 0xffb070, storm: 0xc8d0e8, night: 0x9fb0ff }[mood]);
  };
  const yard = (S, { mood = 'day', k = 1 } = {}) => {
    S.reset(); S.stage('none'); S.light(0, 0, 0, k); S.yard.visible = true; S.edgeFall.visible = false; S.mood(mood === 'sunset' ? 'sunset' : 'day');
    S.hemi.intensity = mood === 'sunset' ? 1.1 : 1.35; S.sun.intensity = mood === 'sunset' ? 2.2 : 2.9; S.sun.color.setHex(mood === 'sunset' ? 0xffb070 : 0xfff0d6);
  };
  const P = (S, c, x, z, ry, pose = {}, face = 'neutral', y = 0) => S.put(c, x, IY + y, z, ry, pose, face);   // island coordinates
  const PB = (S, c, x, z, ry, pose = {}, face = 'neutral', y = 0) => S.put(c, x * 1.6, IY + y, z * 1.6, ry, pose, face);   // on the first (big) block
  const G = (S, c, x, z, ry, pose = {}, face = 'neutral', y = 0) => S.put(c, x, y, z, ry, pose, face);        // the backyard
  const toward = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
  const walkP = (T, rate = 8, amp = 0.55, x = {}) => ({ walk: T * rate, walkAmp: amp, ...x });
  const runP = (T, rate = 13, amp = 1.0, x = {}) => ({ walk: T * rate, walkAmp: amp, lean: 0.22, ...x });
  const CHEER = (T, k = 1) => ({ armL: [-2.7 + Math.sin(T * 12) * 0.2 * k, 0, 0.35], armR: [-2.7 - Math.sin(T * 12) * 0.2 * k, 0, -0.35] });
  const POINT = { armR: [-1.55, 0, -0.1] };
  const CROSS = { armL: [-1.25, 0.9, 0.5], armR: [-1.25, -0.9, -0.5] };
  const HIPS = { armL: [0.2, 0, 0.75], armR: [0.2, 0, -0.75] };
  const REACH = { armL: [-1.5, 0, 0.12], armR: [-1.5, 0, -0.12] };
  const SHRUG = { armL: [-0.4, 0, 1.1], armR: [-0.4, 0, -1.1] };
  const count = (T, t0, t1, a, b) => Math.round(lerp(a, b, easeOut(clamp((T - t0) / Math.max(0.01, t1 - t0)))));
  const pop = (T, t0) => T - t0;
  const nugget = (S, p, ry, T, o = {}, crown = false) => { S.animal(S.nugget, p, ry, T, o); S.nugget.userData.crown.visible = crown; return p; };
  const cotton = (S, p, ry, T, o = {}) => { S.animal(S.cotton, p, ry, T, o); return p; };
  const vI = (x, y, z) => new THREE.Vector3(x, y + IY, z);
  const mineW = (S, x, y, z) => S.W(x - B / 2, y, z, S.mine);   // a point on my half, wherever it has drifted to
  const putMine = (S, c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { const p = mineW(S, x, y, z); return S.put(c, p.x, p.y, p.z, ry + S.mine.rotation.y, pose, face); };

  // the mega island's spots
  const CASTLE = [-8, 0, -8], TREEH = [20, 52, -16], FARM = [16, 0, 12], THRONE = [-3, 0, 8.5], SIGN = [-17, 0, 13], FIRST = [28, 4, 4];

  // ===================== COLD OPEN =====================
  // 1. "This is my island on Day one hundred.": the fly-in to the big island; us on the castle wall
  const megaAll = (S, T) => {
    P(S, S.sam, -9, -1, 0.3, CHEER(T), 'hugeGrin', 3 * B); P(S, S.mia, -5, -1, -0.2, CHEER(T + 0.3), 'hugeGrin', 3 * B);
    nugget(S, vI(THRONE[0], 1.7, THRONE[2]), 0.3, T, {}, true);
    cotton(S, vI(0, 5 * B, -16), 0.6, T);
  };
  add(0, 'sky', GOLD, (T, t, u, S, C) => {
    sky(S, 'mega', { k: 1.4 }); megaAll(S, T);
    ci(C, T, u, [95, 52, 120], [52, 30, 66], [0, 10, 0], [-4, 12, -2], 44, 0.02);
  });
  // 2. "A castle!"
  add(w('n002', 3) - 0.08, 'sky', GOLD, (T, t, u, S, C) => {
    sky(S, 'mega', { k: 1.2 }); megaAll(S, T);
    ci(C, T, u, [-34, 26, 30], [-26, 22, 22], [-8, 10, -8], null, 44, 0.01);
  }, { hud: (T) => ({ icon: '🏰', text: 'CASTLE', pop: T - w('n002', 3) }) });
  // 3. "A waterfall!": the slide and the waterfall off the edge
  add(w('n002', 5) - 0.08, 'sky', GOLD, (T, t, u, S, C) => {
    sky(S, 'mega', { k: 1.3 }); megaAll(S, T);
    ci(C, T, u, [18, 14, 62], [6, 8, 54], [-8, -6, 30], [-8, -12, 30], 46, 0.01);
  }, { hud: (T) => ({ icon: '🌊', text: 'WATERFALL', pop: T - w('n002', 5) }) });
  // 4. "A farm with forty seven carrots!"
  add(w('n002', 6) - 0.08, 'sky', GOLD, (T, t, u, S, C) => {
    sky(S, 'mega', { x: 16, z: 12, k: 0.8 }); megaAll(S, T);
    ci(C, T, u, [30, 7, 30], [22, 5, 24], [16, 0.5, 12], null, 42, 0.008);
  }, { hud: (T) => ({ icon: '🥕', text: String(count(T, w('n002', 8), we('n002', 10), 0, 47)), pop: T - w('n002', 8) }) });
  // 5. "And a chicken named Nugget... who thinks she's the boss.": Nugget on her throne, crown on
  add(ls('n003') - 0.05, 'sky', GOLD, (T, t, u, S, C) => {
    sky(S, 'mega', { x: THRONE[0], z: THRONE[2], k: 0.6 }); megaAll(S, T);
    const p = nugget(S, vI(THRONE[0], 1.7, THRONE[2]), 0.3, T, { flap: T > w('n003', 6) ? 0.6 : 0 }, true);
    animCam(C, T, u, S.nugget, p, { d0: 6.4, d1: 4.6, side: 0.1, dy: 0.3, ly: 2.0 });
  }, { hud: (T) => (T > w('n003', 6) ? { icon: '👑', text: 'THE BOSS', pop: T - w('n003', 6) } : null) });
  // 6. "But on Day one... it looked like this.": the rewind
  add(ls('n004') - 0.05, 'sky', GOLD, (T, t, u, S, C, fx) => {
    sky(S, 'mega', { k: 1.4 }); megaAll(S, T);
    const r = lerp(70, 110, ease(u)), a = lerp(0.6, -0.4, u);
    ci(C, T, u, [Math.sin(a) * r, 60, Math.cos(a) * r], null, [0, 8, 0], null, 44, 0.03);
    fx.sat = lerp(1.2, 0.6, u);
  });
  // 7. "One block.": the reveal: one tiny block of grass in a huge sky (pull back)
  add(ls('n005') - 1.0, 'sky', DAY, (T, t, u, S, C, fx) => {
    sky(S, 'one', { k: 0.5 });
    flashIn(fx, t, 0.25, 0.9);
    ci(C, T, u, [5, 3.5, 9], [34, 20, 70], [0, -1, 0], [0, -2, 0], 42, 0.01, easeOut);
  }, { hud: (T) => (T > w('n005', 0) ? { icon: '🧱', text: '1 BLOCK', pop: T - w('n005', 0) } : null) });
  // 8. "One tree.": the little apple tree
  add(w('n005', 2) - 0.08, 'sky', DAY, (T, t, u, S, C) => {
    sky(S, 'one', { k: 0.5 });
    ci(C, T, u, [11, 5.4, 10], [8.6, 5.8, 8.0], [1.8, 3.4, -1.8], null, 42, 0.008);
  }, { hud: (T) => ({ icon: '🌳', text: '1 TREE', pop: T - w('n005', 2) }) });
  const SIGN_T = ls('n058') - 0.1;
  // 9. "And one really big problem.": we're both on it, back to back, glaring
  add(w('n005', 4) - 0.1, 'sky', DAY, (T, t, u, S, C) => {
    sky(S, 'one', { k: 0.5 });
    PB(S, S.sam, -0.9, 0.9, -0.6, CROSS, T > w('n005', 6) ? 'annoyed' : 'neutral'); PB(S, S.mia, 0.9, 1.0, 0.6, CROSS, 'annoyed');
    ci(C, T, u, [2.0, 5.2, 18], [0.6, 4.6, 14.5], [0, 2.6, 0.8], null, 40, 0.008);
  }, { hud: (T) => (T > w('n005', 6) ? { icon: '⚠️', text: '1 BIG PROBLEM', pop: T - w('n005', 6) } : null) });
  // 10. "SAM! You're on MY side!": Mia, close, shoving
  add(ls('m01') - 0.05, 'sky', DAY, (T, t, u, S, C) => {
    sky(S, 'one', { k: 0.5 });
    PB(S, S.sam, -1.0, 0.8, 0.9, { armL: [-0.4, 0, 0.4] }, 'shock'); const m = PB(S, S.mia, 1.0, 1.0, -0.9, { armR: [-1.4, 0, -0.1], armL: [-1.4, 0, 0.1], lean: 0.1 }, talk(T, 'm01', 'yell', 'angry'));
    faceCam(C, T, u, m, { d0: 7.6, d1: 6.4, side: 1.25, dy: 0.25 });
  });
  // 11. "My twin sister.": me, deadpan, straight at us
  add(ls('n006') - 0.05, 'sky', DAY, (T, t, u, S, C) => {
    sky(S, 'one', { k: 0.5 });
    const s = PB(S, S.sam, -1.0, 0.8, 0.5, CROSS, 'annoyed'); PB(S, S.mia, 1.0, 1.0, -0.9, CROSS, 'angry');
    faceCam(C, T, u, s, { d0: 7.2, d1: 6.2, side: -0.55, dy: 0.2 });
  });
  // 12. the announcer: the sky dims, the rule booms out
  add(ls('a01') - 0.5, 'sky', RED, (T, t, u, S, C, fx) => {
    sky(S, 'one', { k: 0.5, mood: 'storm' });
    PB(S, S.sam, -0.9, 0.9, 0.2, { head: [-0.5, 0, 0] }, 'gasp'); PB(S, S.mia, 0.9, 1.0, -0.2, { head: [-0.5, 0, 0] }, 'gasp');
    flashIn(fx, t, 0.3, 0.6);
    ci(C, T, u, [0, -6, 16], [0, -3, 12], [0, 6, 0], [0, 7, 0], 50, 0.03);
  });
  add(w('a01', 3) - 0.1, 'sky', RED, (T, t, u, S, C) => {
    sky(S, 'one', { k: 0.5, mood: 'storm' });
    const s = PB(S, S.sam, -0.9, 0.9, 0.3, { armL: [-0.5, 0, 0.5], armR: [-0.5, 0, -0.5] }, T > w('a01', 9) ? 'scared' : 'worried');
    const m = PB(S, S.mia, 0.9, 1.0, -0.3, { armL: [-0.5, 0, 0.5], armR: [-0.5, 0, -0.5] }, T > w('a01', 9) ? 'scared' : 'worried');
    twoCam(C, T, u, s, m, { d0: 8.4, d1: 6.8, dy: 0.2 });
  });
  // 13. the title: swooping over the clouds to the one little block
  const TITLE0 = le('a01') + 0.25, TITLE1 = ls('n010') - 0.1;
  add(TITLE0, 'sky', DAY, (T, t, u, S, C) => {
    sky(S, 'one', { k: 0.6 });
    PB(S, S.sam, -0.9, 0.9, -0.4, { head: [0.3, 0, 0] }, 'worried'); PB(S, S.mia, 0.9, 1.0, 0.4, { head: [0.3, 0, 0] }, 'worried');
    ci(C, T, u, [-160, -30, 260], [-40, 6, 70], [0, -2, 0], [0, 0, 0], 46, 0.02, (x) => 1 - Math.pow(1 - x, 2));
  });

  // ===================== THE WISH (the birthday, a year... well, a summer ago) =====================
  const party = (S, T, f = {}) => {
    const tx = TABLE[0], tz = TABLE[1];
    const s = G(S, S.sam, tx - 1.5, tz - 3.3, 0, f.samP || {}, f.sam || 'happy');
    const m = G(S, S.mia, tx + 1.5, tz - 3.3, 0, f.miaP || {}, f.mia || 'happy');
    G(S, S.mom, tx + 5.8, tz - 2.2, -0.9, f.momP || { armL: [-0.6, 0, 0.3], armR: [-0.6, 0, -0.3] }, f.mom || 'sweet');
    return { s, m };
  };
  const cake = (S) => { S.cake.updateMatrixWorld(true); const v = new THREE.Vector3(); S.cake.getWorldPosition(v); return [v.x, v.y, v.z]; };
  // 14. "In this town, on your tenth birthday, you get one wish.": the cake, ten candles
  add(ls('n010') - 0.1, 'sky', WARM, (T, t, u, S, C) => {
    yard(S, { mood: 'sunset', k: 0.5 }); party(S, T);
    const c = cake(S);
    cam(C, T, u, [c[0] + 3.0, c[1] + 3.6, c[2] + 6.0], [c[0] + 1.6, c[1] + 3.0, c[2] + 4.0], [c[0], c[1] + 2.0, c[2]], null, 40, 0.006);
  }, { chip: 'IN THIS TOWN...' });
  // 15. "Any wish you want!": our two faces in the candlelight
  add(w('n010', 9) - 0.1, 'sky', WARM, (T, t, u, S, C) => {
    yard(S, { mood: 'sunset', k: 0.5 }); const { s, m } = party(S, T, { sam: 'starry', mia: 'starry' });
    twoCam(C, T, u, s, m, { d0: 8.0, d1: 6.8, dy: 1.4, ly: -0.5 });
  }, { hud: (T) => ({ icon: '✨', text: '1 WISH', pop: T - w('n010', 9) }) });
  // 16. "My sister Mia and I are twins. So we share everything."
  add(ls('n011') - 0.05, 'sky', WARM, (T, t, u, S, C) => {
    yard(S, { mood: 'sunset', k: 0.6 }); const { s, m } = party(S, T, { sam: 'smile', mia: 'smile' });
    twoCam(C, T, u, s, m, { d0: 11, d1: 9.6, side: -0.35, dy: 1.2, ly: -0.6 });
  }, { hud: (T) => (T > w('n011', 4) ? { icon: '👯', text: 'TWINS', pop: T - w('n011', 4) } : null) });
  // 17. "A room. A bike. A birthday. Even the last cookie.": the cookie on the plate between us
  add(ls('n012') - 0.05, 'sky', WARM, (T, t, u, S, C) => {
    yard(S, { mood: 'sunset', k: 0.6 }); const { s, m } = party(S, T, { sam: 'smirk', mia: 'smirk' });
    twoCam(C, T, u, s, m, { d0: 9.6, d1: 8.6, side: 0.3, dy: 1.0, ly: -0.5 });
  }, { hud: (T) => { const k = [0, 2, 4].filter((i) => T >= w('n012', i)).length; const it = [['🛏️', 'ROOM'], ['🚲', 'BIKE'], ['🎂', 'BIRTHDAY']][k - 1];
    return k ? { icon: it[0], text: it[1] + ' x2', pop: T - w('n012', [0, 2, 4][k - 1]) } : null; } });
  add(w('n012', 6) - 0.08, 'sky', WARM, (T, t, u, S, C) => {
    yard(S, { mood: 'sunset', k: 0.5 }); party(S, T, { samP: { armL: [-1.45, 0.5, 0.1] }, miaP: { armR: [-1.45, -0.3, -0.1] }, sam: 'determined', mia: 'determined' });
    S.cookie.visible = true; S.cookie.position.set(TABLE[0] + 3.0, 3.02, TABLE[1] - 1.3);
    cam(C, T, u, [TABLE[0] + 4.6, 6.6, TABLE[1] + 4.2], [TABLE[0] + 3.9, 5.6, TABLE[1] + 2.6], [TABLE[0] + 2.4, 3.3, TABLE[1] - 1.6], null, 42, 0.006);
  }, { hud: (T) => ({ icon: '🍪', text: 'LAST COOKIE', pop: T - w('n012', 6) }) });
  // 18. "Mine.": Mia's got it
  add(ls('m02') - 0.05, 'sky', WARM, (T, t, u, S, C) => {
    yard(S, { mood: 'sunset', k: 0.5 }); const { m } = party(S, T, { sam: 'shock', mia: 'smug', miaP: { armR: [-2.0, 0, -0.2] } });
    S.hold(m, S.cookie, 'R', [0, -2.15, 0.3]);
    faceCam(C, T, u, m, { d0: 5.6, d1: 4.8, side: 0.75, dy: 0.5 });
  });
  // 19. "So when I blew out my candles...": my face, eyes squeezed, blowing
  add(ls('n013') - 0.05, 'sky', WARM, (T, t, u, S, C) => {
    yard(S, { mood: 'sunset', k: 0.5 }); const out = T > w('n013', 6) + 0.15;
    const { s } = party(S, T, { sam: out ? 'sleepSmile' : 'kiss', mia: 'sleepSmile', samP: { lean: 0.25 } });
    S.candles(!out);
    faceCam(C, T, u, s, { d0: 5.4, d1: 4.6, side: -0.45, dy: 0.5 });
  });
  // 20. "I wished for my own island. Far, far away from Mia.": both of us, eyes shut (Mia too: the clue); two smoke trails curl into one little cloud island
  const SMOKE0 = w('n013', 7) - 0.1;
  add(SMOKE0, 'sky', WARM, (T, t, u, S, C) => {
    yard(S, { mood: 'sunset', k: 0.5 }); party(S, T, { sam: 'sleepSmile', mia: 'sleepSmile', samP: { lean: 0.15 }, miaP: { lean: 0.15 } });
    S.candles(false); const k = clamp((T - SMOKE0) / 3.6); S.smokeAt(k);
    S.wishCloud.visible = k > 0.75; S.wishCloud.position.set(TABLE[0], 5.6 + 9.2, TABLE[1]); S.wishCloud.scale.setScalar(smooth(0.75, 1.0, k));
    cam(C, T, u, [TABLE[0] + 0.6, 6.4, TABLE[1] + 5.2], [TABLE[0] + 0.4, 7.6, TABLE[1] + 9.5], [TABLE[0], 4.2, TABLE[1] - 3.2], [TABLE[0], 12.8, TABLE[1]], 46, 0.006, (x) => smooth(0.4, 1, x));
  });
  // 21. "The next morning, I woke up in the sky.": down out of the clouds onto the one block; we're asleep, back to back
  const DOZE = { sit: true, head: [0.45, 0, 0.15], armL: [-0.2, 0, 0.3], armR: [-0.2, 0, -0.3] };
  add(ls('n014') - 0.6, 'sky', DAY, (T, t, u, S, C) => {
    sky(S, 'one', { k: 0.5 });
    PB(S, S.sam, -0.3, 0.9, 0.3, DOZE, 'sleep', -1.3); PB(S, S.mia, 0.6, -0.6, Math.PI + 0.3, { ...DOZE, head: [0.4, 0, -0.2] }, 'sleepSmile', -1.3);
    ci(C, T, u, [5, 70, 14], [3.5, 7, 9], [0, 0, 0], [0, 1.4, 0], 44, 0.01, easeOut);
  });
  // 22. "...in the sky.": I wake up and look over the edge: nothing but clouds
  add(w('n014', 4) + 0.1, 'sky', DAY, (T, t, u, S, C) => {
    sky(S, 'one', { k: 0.5 });
    const s = PB(S, S.sam, -0.3, 0.9, 0.3, { sit: true, armL: [-0.3, 0, 0.6], armR: [-0.3, 0, -0.6], head: [0.35, 0, 0] }, 'shock', -1.3);
    PB(S, S.mia, 0.6, -0.6, Math.PI + 0.3, { ...DOZE, head: [0.4, 0, -0.2] }, 'sleepSmile', -1.3);
    const h = headOf(s);
    cam(C, T, u, [h[0] + 2.0, h[1] - 0.6, h[2] + 4.4], [h[0] + 1.4, h[1] - 0.2, h[2] + 3.6], [h[0], h[1] - 0.1, h[2]], null, 42, 0.008);
  });
  // 23. "And Mia was sleeping right next to me.": her, snoring on my back; me, horrified
  add(ls('n015') - 0.05, 'sky', DAY, (T, t, u, S, C) => {
    sky(S, 'one', { k: 0.5 });
    const s = PB(S, S.sam, -0.3, 0.9, 0.3, { sit: true, armL: [-0.3, 0, 0.6], armR: [-0.3, 0, -0.6], head: [0, 0.9, 0] }, 'panic', -1.3);
    const m = PB(S, S.mia, 0.6, -0.6, Math.PI + 0.3, { ...DOZE, head: [0.4, 0, -0.2 + Math.sin(T * 2) * 0.08] }, T % 2 < 1 ? 'sleepSmile' : 'sleepyYawn', -1.3);
    ci(C, T, u, [8.4, 3.4, 5.4], [7.2, 3.2, 4.6], [0.2, 1.4, 0.2], null, 42, 0.008);
  });
  // 24. "SAM! What did you DO?!"
  add(ls('m03') - 0.05, 'sky', DAY, (T, t, u, S, C) => {
    sky(S, 'one', { k: 0.5 });
    PB(S, S.sam, -1.0, 0.7, 0.6, SHRUG, 'nervousGrin');
    const m = PB(S, S.mia, 1.0, 0.9, -0.7, { ...HIPS, lean: 0.12 }, talk(T, 'm03', 'yell', 'furious'));
    faceCam(C, T, u, m, { d0: 6.0, d1: 4.8, side: 0.25, dy: 0.2 });
  });

  // ===================== DAY 1 =====================
  const one = (S, mood = 'day') => sky(S, 'one', { k: 0.5, mood });
  // 25. "DAY ONE": sunrise over the block
  add(ls('a02') - 0.7, 'sky', GOLD, (T, t, u, S, C) => {
    one(S);
    PB(S, S.sam, -1.0, 0.8, 0.2, HIPS, 'determined'); PB(S, S.mia, 1.0, 1.0, -0.2, CROSS, 'annoyed');
    ci(C, T, u, [-18, 2, 22], [-12, 6, 16], [0, 1, 0], [0, 2.5, 0], 44, 0.012);
  });
  // 26. "Rule number one: everything you need, you have to build yourself."
  add(ls('n020') - 0.05, 'sky', DAY, (T, t, u, S, C) => {
    one(S);
    const s = PB(S, S.sam, -1.0, 0.8, -0.2, { armL: [-1.2 - Math.sin(T * 6) * 0.15, 0, 0.5] }, talk(T, 'n020', 'determined', 'serious'));
    PB(S, S.mia, 1.0, 1.0, -0.4, CROSS, 'annoyed');
    faceCam(C, T, u, s, { d0: 7.0, d1: 5.8, side: -0.35, dy: 0.3 });
  }, { hud: (T) => (T > w('n020', 3) ? { icon: '📜', text: 'RULE #1: BUILD IT YOURSELF', pop: T - w('n020', 3) } : null) });
  // 27. "So I punched the tree. Forty two punches.": the punch counter
  const P0 = ls('n021') - 0.05, P1 = w('n021', 6) - 0.1;
  const punch = (T) => { const k = (T * 7) % 1; return { armR: [-1.55 + (k < 0.4 ? 0 : 0.9), 0, -0.1], armL: [-1.2, 0, 0.3], lean: k < 0.4 ? 0.12 : 0 }; };
  add(P0, 'sky', DAY, (T, t, u, S, C) => {
    one(S);
    S.tree1.rotation.z = Math.sin(T * 44) * 0.02;
    const s = PB(S, S.sam, -0.4, 0.2, toward([-0.4, 0.2], [1.3, -1.3]), punch(T), T > w('n021', 3) ? 'tired' : 'determined');
    PB(S, S.mia, 1.2, 1.4, -0.5, CROSS, 'annoyed');
    S.chipAt([1.0, IY + 3.0, -1.0], ((T * 7) % 1) * 0.8);
    ci(C, T, u, [-9.0, 4.6, 8.6], [-7.0, 4.2, 6.6], [0.4, 2.8, -0.6], null, 40, 0.02);
  }, { hud: (T) => ({ icon: '👊', text: 'x' + count(T, P0 + 0.2, P1, 1, 42), pop: T - P0 - 0.2 }) });
  // 28. "For one block of wood.": one little block pops out; I'm wrecked
  add(P1, 'sky', DAY, (T, t, u, S, C) => {
    one(S);
    const s = PB(S, S.sam, -0.4, 0.4, 0.4, { armL: [-1.4, 0, 0.3], armR: [-1.4, 0, -0.3] }, 'tiredSmile');
    S.woodBlock.visible = true; const hb = headOf(s); S.woodBlock.position.set(hb[0] + Math.sin(0.4) * 1.2, hb[1] - 2.2 + Math.abs(Math.sin(T * 3)) * 0.1, hb[2] + Math.cos(0.4) * 1.2);
    S.burst([S.woodBlock.position.x, S.woodBlock.position.y, S.woodBlock.position.z], 1, T - P1);
    PB(S, S.mia, -1.5, -0.8, 0.5, CROSS, 'smirk');
    faceCam(C, T, u, s, { d0: 6.8, d1: 5.8, side: 0.2, dy: 0.0, ly: -0.6 });
  }, { hud: (T) => ({ icon: '🪵', text: '+1 WOOD', pop: T - P1 - 0.2, color: '#ffd23f' }) });
  // 29. "Or, you could just pull the branch.": she does
  add(ls('m04') - 0.05, 'sky', DAY, (T, t, u, S, C) => {
    one(S);
    const k = smooth(w('m04', 5) - 0.1, w('m04', 5) + 0.3, T);
    S.branch.visible = k < 0.5;
    const m = PB(S, S.mia, 0.8, 0.6, toward([0.8, 0.6], [1.3, -1.3]) - 0.4, { armR: [lerp(-2.4, -1.2, k), 0, -0.2], lean: -0.1 * k }, talk(T, 'm04', 'smirk', 'smug'));
    PB(S, S.sam, -1.2, 1.0, 0.6, {}, 'tired');
    if (k >= 0.5) { S.planks.visible = true; S.hold(m, S.planks, 'R', [0.3, -2.3, 0.5], [0, 0, 1.4]); S.planks.scale.setScalar(0.5); }
    ci(C, T, u, [-3.6, 4.4, 11.5], [-2.6, 4.2, 9.6], [0.6, 3.0, 0.2], null, 42, 0.008);
  });
  // 30. "She got ten.": ten planks in her arms; my face
  add(ls('n022') - 0.4, 'sky', DAY, (T, t, u, S, C) => {
    one(S);
    const m = PB(S, S.mia, 0.8, 0.8, -0.3, { armL: [-1.3, 0, 0.3], armR: [-1.3, 0, -0.3] }, 'smug');
    S.planks.visible = true; S.planks.scale.setScalar(0.8); S.hold(m, S.planks, 'R', [0.9, -2.7, 0.9], [0, 0, 1.5]);
    const s = PB(S, S.sam, -1.2, 1.0, 0.5, {}, 'stare');
    S.woodBlock.visible = true; S.hold(s, S.woodBlock, 'R', [0, -2.2, 0.3]); S.woodBlock.scale.setScalar(0.6);
    twoCam(C, T, u, s, m, { d0: 8.6, d1: 7.6, dy: 0.2 });
  }, { hud: (T) => ({ icon: '🪵', text: '+10 WOOD', pop: T - ls('n022'), color: '#ffd23f' }) });
  // 31. "Don't worry. In this town, wishes are totally normal.": sitting on the edge, legs over the clouds
  add(ls('n023') - 0.05, 'sky', SUNSET, (T, t, u, S, C) => {
    one(S, 'sunset');
    PB(S, S.sam, -0.8, 1.9, 0, { sit: true }, 'smile', -1.3); PB(S, S.mia, 0.8, 1.9, 0, { sit: true }, 'smile', -1.3);
    ci(C, T, u, [-3.4, 2.8, 13.5], [3.0, 3.2, 12], [0, 1.6, 2.0], null, 42, 0.008);
  });
  // 32. "That night, Mom sent up our toothbrushes.": the balloon rises out of the clouds
  add(w('n023', 8) - 0.1, 'sky', NIGHT, (T, t, u, S, C) => {
    one(S, 'night');
    PB(S, S.sam, -0.8, 1.9, 0, { sit: true, head: [0.5, 0, 0] }, 'starry', -1.3); PB(S, S.mia, 0.8, 1.9, 0, { sit: true, head: [0.5, 0, 0] }, 'starry', -1.3);
    const by = lerp(-30, 4.5, easeOut(clamp(t / 2.6))); S.tbBalloon.visible = true; S.tbBalloon.position.set(1.0, IY + by, 6.4);
    ci(C, T, u, [9.5, 1.4, 13.5], [8.0, 3.2, 12.0], [0.6, Math.max(by - 1, -6) * 0.6 + 1.0, 4.4], null, 44, 0.01);
  });
  // 33. "Brush your teeth! I love you!": Mom's note
  add(ls('mo1') - 0.4, 'sky', NIGHT, (T, t, u, S, C) => {
    one(S, 'night');
    S.tbBalloon.visible = true; S.tbBalloon.position.set(4.6, IY + 4.8 + Math.sin(T * 1.5) * 0.15, 1.6);
    const s = PB(S, S.sam, -0.9, 1.0, 0, { armR: [-1.3, 0, -0.1] }, 'gladCry'); const m = PB(S, S.mia, 0.9, 1.0, 0, { armL: [-1.3, 0, 0.1] }, 'gladCry');
    S.brushes[0].visible = true; S.hold(s, S.brushes[0], 'R', [0, -2.1, 0.3], [0.4, 0, 0]); S.brushes[1].visible = true; S.hold(m, S.brushes[1], 'L', [0, -2.1, 0.3], [0.4, 0, 0]);
    twoCam(C, T, u, s, m, { d0: 11, d1: 9.6, side: 0.3, dy: 0.8 });
  });

  // ===================== DAY 2 =====================
  // 34. "The tree had exactly two apples. Mia ate both of them."
  add(ls('a03') - 0.4, 'sky', DAY, (T, t, u, S, C) => {
    one(S);
    const gone = T > w('n024', 5);
    S.apples.forEach((a) => { a.visible = !gone; });
    if (!gone) ci(C, T, u, [0.6, 4.6, 12.5], [1.0, 5.0, 10.5], [1.4, 3.8, -0.6], null, 42, 0.006);
    const m = PB(S, S.mia, 0.6, 0.8, 0.2, { armR: [-1.6, 0, -0.2] }, 'chew');
    const s = PB(S, S.sam, -1.2, 1.0, 0.3, { armL: [-0.9, 0, 0.3], armR: [-0.9, 0, -0.3] }, 'shock');
    if (gone) twoCam(C, T, u, s, m, { d0: 8.4, d1: 7.4, dy: 0.2 });
  }, { hud: (T) => (T < w('n024', 5) ? { icon: '🍎', text: 'x2', pop: T - w('n024', 2) } : { icon: '🍎', text: 'x0', pop: T - w('n024', 5), color: '#ff6b6b' }) });
  // 35. "You snooze, you lose."
  add(ls('m05') - 0.05, 'sky', DAY, (T, t, u, S, C) => {
    one(S);
    const m = PB(S, S.mia, 0.6, 0.8, -0.4, {}, T > w('m05', 3) ? 'winkGrin' : talk(T, 'm05', 'grin', 'smug'));
    PB(S, S.sam, -1.2, 1.0, 0.3, {}, 'annoyed');
    faceCam(C, T, u, m, { d0: 5.6, d1: 4.6, side: 0.1, dy: 0.1 });
  });

  // ===================== DAY 5 =====================
  const boxI = (S, mood = 'day') => sky(S, 'box', { k: 0.6, mood });
  // 36. "We built our first house.": the reveal; us, proud
  add(ls('a04') - 0.4, 'sky', DAY, (T, t, u, S, C) => {
    boxI(S);
    P(S, S.sam, -3.6, 7.2, 0.2, CHEER(T), 'hugeGrin'); P(S, S.mia, 0.4, 7.2, -0.2, CHEER(T + 0.2), 'hugeGrin');
    ci(C, T, u, [14, 10, 30], [8, 7, 24], [-1.6, 2.5, 1.4], null, 42, 0.01);
  }, { hud: (T) => (T > w('n025', 2) ? { icon: '🏠', text: 'FIRST HOUSE!', pop: T - w('n025', 2) } : null) });
  // 37. "Okay, it was a box. With a leaf for a door.": snap zoom
  add(w('n025', 5) - 0.08, 'sky', DAY, (T, t, u, S, C) => {
    boxI(S);
    ci(C, T, u, [-0.5, 4.5, 15], [-1.2, 3.8, 11], [-1.6, 2.4, 4.4], null, 40, 0.01, easeOut);
  });
  // 38. "It's perfect.": Mia, hugging the wall
  add(ls('m06') - 0.05, 'sky', DAY, (T, t, u, S, C) => {
    boxI(S);
    const m = P(S, S.mia, 1.6, 5.8, -0.5, { armL: [-1.6, 0, 0.5], armR: [-1.6, 0, -0.5] }, talk(T, 'm06', 'happy', 'sweet'));
    P(S, S.sam, -3.4, 7.4, 0.3, HIPS, 'proud');
    faceCam(C, T, u, m, { d0: 6.0, d1: 5.0, side: 0.3, dy: 0.2 });
  });
  // 39. "Then the wind blew the door away.": the leaf goes spinning off into the sky; us, frozen
  const LEAF0 = ls('n026') + 0.2;
  add(ls('n026') - 0.05, 'sky', DAY, (T, t, u, S, C) => {
    boxI(S);
    const k = clamp((T - LEAF0) / 2.4);
    S.leaf.position.set(lerp(0, 26, easeIn(k)) + Math.sin(T * 3) * k, lerp(0, 14, k), 3.9 + lerp(0, 30, k * k));
    S.leaf.rotation.set(T * 4 * k, T * 3 * k, T * 5 * k);
    P(S, S.sam, -3.4, 8.0, 0.4, {}, k > 0.05 ? 'shock' : 'proud'); P(S, S.mia, 0.6, 8.0, -0.2, {}, k > 0.05 ? 'shock' : 'sweet');
    ci(C, T, u, [-12, 6, 26], [-9, 9, 24], [-1, 3, 4], [6, 8, 14], 46, 0.01);
  }, { hud: (T) => (T > LEAF0 + 0.5 ? { icon: '❌', text: 'DOOR LOST', pop: T - LEAF0 - 0.5, color: '#ff6b6b' } : null) });
  add(le('n026') + 0.1, 'sky', DAY, (T, t, u, S, C) => {
    boxI(S); S.leaf.visible = false;
    S.leaf.visible = false;
    const s = P(S, S.sam, -3.4, 8.0, 0.4, {}, 'stare'); const m = P(S, S.mia, 0.6, 8.0, -0.2, {}, 'stare');
    twoCam(C, T, u, s, m, { d0: 9, d1: 8.2, dy: 0.3 });
  });

  // ===================== DAY 10: the storm =====================
  // 40. the storm cloud rolls in (grumpy, not scary)
  add(ls('a05') - 0.9, 'sky', STORM, (T, t, u, S, C) => {
    boxI(S, 'storm'); S.leaf.visible = false;
    S.storm.visible = true; S.storm.position.set(lerp(-60, 0, easeOut(clamp(t / 2.2))), IY + 24, -4);
    const s = P(S, S.sam, -3.0, 8.0, 0.6, { head: [-0.4, 0, 0] }, 'worried'); P(S, S.mia, 1.0, 8.0, -0.4, { head: [-0.4, 0, 0] }, 'worried');
    ci(C, T, u, [10, 4, 30], [6, 2, 26], [-10, 18, -4], [0, 20, -4], 50, 0.01);
  });
  // 41. "That's when the storm cloud came.": its face
  add(ls('n027') - 0.05, 'sky', STORM, (T, t, u, S, C) => {
    boxI(S, 'storm'); S.leaf.visible = false;
    S.storm.visible = true; S.storm.position.set(0, IY + 24 + Math.sin(T) * 0.3, -4); S.storm.rotation.z = Math.sin(T * 1.3) * 0.03;
    ci(C, T, u, [2, 22, 26], [1, 23, 20], [0, 23.5, -4], null, 44, 0.012);
  }, { hud: (T) => (T > w('n027', 3) ? { icon: '⛈️', text: 'STORM', pop: T - w('n027', 3), color: '#9fb0ff' } : null) });
  // 42. the thunder; "It rained for three days straight."
  const BOOM = ls('n028') - 0.75;
  add(BOOM, 'sky', STORM, (T, t, u, S, C, fx) => {
    boxI(S, 'storm'); S.leaf.visible = false;
    S.storm.visible = true; S.storm.position.set(0, IY + 24, -4); S.bolt.visible = t < 0.35;
    flashIn(fx, t, 0.3, 1.0); S.rainAt(T, t > 0.2, [0, IY, 0]);
    P(S, S.sam, -3.0, 8.0, 0.6, { armL: [-2.6, 0, 0.5], armR: [-2.6, 0, -0.5] }, 'scream'); P(S, S.mia, 1.0, 8.0, -0.4, { armL: [-2.6, 0, 0.5], armR: [-2.6, 0, -0.5] }, 'scream');
    ci(C, T, u, [16, 10, 28], [12, 8, 22], [0, 6, 0], null, 46, 0.05);
  }, { hud: (T) => (T > w('n028', 3) ? { icon: '🌧️', text: 'DAY ' + count(T, w('n028', 3), we('n028', 5), 1, 3) + ' OF RAIN', pop: T - w('n028', 3) } : null) });
  // 43. "Our house turned into a bathtub.": us, up to our chests, glum
  add(w('n028', 6) - 0.1, 'sky', STORM, (T, t, u, S, C) => {
    boxI(S, 'storm'); S.leaf.visible = false; S.rainAt(T, true, [0, IY, 0]);
    S.storm.visible = true; S.storm.position.set(0, IY + 24, -4);
    S.setBoxWater(0.85);
    const s = P(S, S.sam, -3.4, 0.0, 0.3, { sit: true, armL: [-0.4, 0, 0.5], armR: [-0.4, 0, -0.5] }, 'stare', 0.4);
    const m = P(S, S.mia, -0.2, 0.6, -0.3, { sit: true, armL: [-0.4, 0, 0.5], armR: [-0.4, 0, -0.5] }, 'stare', 0.4);
    twoCam(C, T, u, s, m, { d0: 9.6, d1: 8.2, dy: 1.6, ly: -0.6 });
  }, { hud: (T) => ({ icon: '🛁', text: 'BATHTUB', pop: T - w('n028', 6) }) });
  // 44. "Sam! Bail! Bail!": buckets, splashing, frantic
  add(ls('m07') - 0.05, 'sky', STORM, (T, t, u, S, C) => {
    boxI(S, 'storm'); S.leaf.visible = false; S.rainAt(T, true, [0, IY, 0]);
    S.setBoxWater(0.7 - 0.1 * u);
    const bail = (k) => ({ armL: [-1.2 - Math.sin(T * 11 + k) * 1.2, 0, 0.3], armR: [-1.2 - Math.sin(T * 11 + k) * 1.2, 0, -0.3] });
    const s = P(S, S.sam, -3.2, 0.2, 0.2, bail(0), 'panic', 0.6); const m = P(S, S.mia, -0.2, 0.6, -0.2, bail(1.5), talk(T, 'm07', 'yell', 'panic'), 0.6);
    S.bucketsHeld[0].visible = true; S.hold(s, S.bucketsHeld[0], 'R', [0, -2.2, 0.4]); S.bucketsHeld[1].visible = true; S.hold(m, S.bucketsHeld[1], 'R', [0, -2.2, 0.4]);
    faceCam(C, T, u, m, { d0: 7.2, d1: 6.0, side: 0.4, dy: 0.6, shake: 0.03 });
  });
  // 45. "But when the storm finally left, it left us a present.": it drifts off; the sun comes back; us, soaked
  add(ls('n029') - 0.05, 'sky', DAY, (T, t, u, S, C) => {
    boxI(S); S.leaf.visible = false;
    S.storm.visible = true; S.storm.position.set(lerp(0, 70, easeIn(u)), IY + 24 + u * 10, -4);
    S.setBoxWater(0.1);
    P(S, S.sam, -3.0, 7.6, 0.4, { head: [-0.3, 0, 0] }, T > w('n029', 6) ? 'gasp' : 'tired'); P(S, S.mia, 1.0, 7.6, -0.4, { head: [-0.3, 0, 0] }, T > w('n029', 6) ? 'gasp' : 'tired');
    ci(C, T, u, [-14, 5, 24], [-10, 7, 22], [0, 10, -4], [20, 16, -4], 46, 0.01);
  });
  // 46. "A rainbow. And at the end of the rainbow... another island.": follow the rainbow across
  const BOW0 = ls('n030') - 0.6;
  add(BOW0, 'sky', DAY, (T, t, u, S, C) => {
    boxI(S); S.stage('box', { isl2: true }); S.leaf.visible = false;
    S.bow(smooth(BOW0, BOW0 + 1.2, T));
    P(S, S.sam, 3.0, 2.0, 1.9, { armR: [-2.0, 0, -0.1] }, 'starry'); P(S, S.mia, 4.0, 4.2, 1.9, {}, 'starry');
    if (T < w('n030', 2)) ci(C, T, u * 3, [-14, 4, 16], [-12, 6, 14], [6, 6, -2], [10, 10, -6], 46, 0.01);
    else ci(C, T, (T - w('n030', 2)) / (le('n030') - w('n030', 2) + 0.6), [-6, 16, 22], [18, 20, 30], [10, 10, -6], [ISL2[0], -2, ISL2[1]], 48, 0.01);
  }, { hud: (T) => (T > w('n030', 6) ? { icon: '🏝️', text: 'NEW ISLAND FOUND!', pop: T - w('n030', 6) } : null) });

  // ===================== DAY 20: the second island =====================
  const day20 = (S, mood = 'day') => { sky(S, 'box', { k: 1.0, isl2: true, x: 22, z: -10, mood }); S.leaf.visible = false; };
  const I2 = (x, z) => [ISL2[0] + x, ISL2[1] + z];
  const animals2 = (S, T) => { cotton(S, vI(...[I2(2.5, -2.5)].map(([x, z]) => [x, -2, z])[0]), -0.6, T); nugget(S, vI(I2(-2, -3.5)[0], -2, I2(-2, -3.5)[1]), 0.5, T, { peck: 1 }); };
  // 47. "The new island had a sheep, a chicken, and a whole field of carrots."
  add(ls('a06') - 0.6, 'sky', DAY, (T, t, u, S, C) => {
    day20(S); animals2(S, T);
    P(S, S.sam, ...I2(-3.2, 2.4), 2.4, CHEER(T), 'hugeGrin', -2); P(S, S.mia, ...I2(-0.6, 3.6), 2.8, CHEER(T + 0.4), 'hugeGrin', -2);
    orbit(C, T, u, [ISL2[0], -2, ISL2[1]], 24, 8, 0.15, 0.75, 1.5, 44);
  }, { hud: (T) => { const k = [5, 7, 13].filter((i) => T >= w('n031', i)).length; const it = [['🐑', '+1 SHEEP'], ['🐔', '+1 CHICKEN'], ['🥕', '+8 CARROTS']][k - 1];
    return k ? { icon: it[0], text: it[1], pop: T - w('n031', [5, 7, 13][k - 1]) } : null; } });
  // 48. "We named the sheep Cotton."
  add(ls('n032') - 0.05, 'sky', DAY, (T, t, u, S, C) => {
    day20(S); animals2(S, T);
    const p = vI(I2(2.5, -2.5)[0], -2, I2(2.5, -2.5)[1]);
    animCam(C, T, u, S.cotton, p, { d0: 9, d1: 7.4, side: 0.2, dy: 0.6, ly: 3.0 });
  }, { hud: (T) => (T > w('n032', 4) ? { icon: '🐑', text: 'COTTON', pop: T - w('n032', 4) } : null) });
  // 49. "The chicken named herself Nugget.": she puffs up
  add(w('n032', 5) - 0.08, 'sky', DAY, (T, t, u, S, C) => {
    day20(S); animals2(S, T);
    const p = vI(I2(-2, -3.5)[0], -2, I2(-2, -3.5)[1]); nugget(S, p, 0.5, T, { flap: T > w('n032', 8) ? 1 : 0 });
    S.nugget.userData.body.scale.setScalar(T > w('n032', 9) ? 1.15 : 1);
    animCam(C, T, u, S.nugget, p, { d0: 6.0, d1: 4.8, side: 0.1, dy: 0.2, ly: 2.0 });
  }, { hud: (T) => (T > w('n032', 9) ? { icon: '🐔', text: 'NUGGET', pop: T - w('n032', 9) } : null) });
  // 50. "We only had enough wood for one bridge. And we both wanted to build it.": the gap; each of us with planks
  add(ls('n033') - 0.05, 'sky', DAY, (T, t, u, S, C) => {
    day20(S); animals2(S, T);
    const glare = T > w('n033', 8);
    const s = P(S, S.sam, 4.6, -3.4, glare ? 1.3 : 2.3, { armL: [-1.2, 0, 0.3], armR: [-1.2, 0, -0.3] }, glare ? 'angry' : 'determined');
    const m = P(S, S.mia, 4.6, 0.6, glare ? Math.PI - 1.3 + 0.5 : 2.3, { armL: [-1.2, 0, 0.3], armR: [-1.2, 0, -0.3] }, glare ? 'angry' : 'determined');
    S.planks.visible = true; S.planks.scale.setScalar(0.6); S.hold(m, S.planks, 'R', [0.8, -2.0, 0.9], [0, 0, 1.5]);
    S.woodBlock.visible = true; S.woodBlock.scale.setScalar(0.9); S.hold(s, S.woodBlock, 'R', [0.6, -2.2, 0.8]);
    if (!glare) ci(C, T, u, [26, 9, 14], [21, 8, 11], [6, 2.6, -1.0], null, 44, 0.01);
    else ci(C, T, u, [12.5, 5.0, -1.4], [11.0, 4.8, -1.2], [4.6, 3.1, -1.2], null, 40, 0.012);
  });
  // 51. "I'll build it!" / "No, I'll build it!"
  add(ls('m08') - 0.05, 'sky', DAY, (T, t, u, S, C) => {
    day20(S);
    P(S, S.sam, 4.6, -3.0, 0.2, {}, 'angry'); const m = P(S, S.mia, 4.6, 0.6, Math.PI - 0.3, { ...HIPS, lean: 0.12 }, talk(T, 'm08', 'yell', 'angry'));
    ci(C, T, u, [11.5, 4.8, -4.6], [10.2, 4.6, -3.8], [4.6, 3.2, 0.3], null, 40, 0.02);
  });
  add(ls('n034') - 0.05, 'sky', DAY, (T, t, u, S, C) => {
    day20(S);
    const s = P(S, S.sam, 4.6, -3.0, 0.2, { ...HIPS, lean: 0.12 }, talk(T, 'n034', 'yell', 'angry')); P(S, S.mia, 4.6, 0.6, Math.PI - 0.3, {}, 'angry');
    ci(C, T, u, [11.5, 4.8, 4.2], [10.2, 4.6, 3.4], [4.6, 3.2, -2.7], null, 40, 0.02);
  });
  // 52. "NEW CHALLENGE!": the island, all grown up, still empty
  const duel = (S, built = {}, mood = 'day', k = 1.1) => { sky(S, 'duel', { k, mood }); S.built(built); };
  add(ls('a07') - 0.6, 'sky', DAY, (T, t, u, S, C, fx) => {
    duel(S, {});
    P(S, S.sam, -3, 3, 0.4, { head: [-0.3, 0, 0] }, 'gasp'); P(S, S.mia, 3, 3, -0.4, { head: [-0.3, 0, 0] }, 'gasp');
    flashIn(fx, t, 0.25, 0.7);
    orbit(C, T, u, [0, 0, 0], 46, 22, -0.5, 0.4, 0, 46, 0.02);
  });
  // 53. "...wins the bigger bedroom back home.": home: the window seat, sparkling
  add(w('a07', 13) - 0.08, 'sky', WARM, (T, t, u, S, C) => {
    yard(S, { k: 1.2 });
    S.burst([4.5, 11.5, -17.2], 1.6, (T - w('a07', 13)) % 1.6);
    cam(C, T, u, [8, 7, 18], [5.5, 10, 2], [3, 10, -18], [4, 11, -18], 42, 0.006);
  }, { hud: (T) => ({ icon: '🛏️', text: 'PRIZE: THE BIGGER BEDROOM', pop: T - w('a07', 15) }) });
  // 54. "The bigger bedroom. The one with the window seat.": our faces
  add(ls('n035') - 0.05, 'sky', DAY, (T, t, u, S, C) => {
    duel(S, {});
    const s = P(S, S.sam, -1.6, 3, 0.25, {}, 'starry'); const m = P(S, S.mia, 1.6, 3, -0.25, {}, 'starry');
    twoCam(C, T, u, s, m, { d0: 9.2, d1: 7.8, dy: 0.3 });
  }, { hud: (T) => (T > w('n035', 5) ? { icon: '🪟', text: 'WINDOW SEAT', pop: T - w('n035', 5) } : null) });
  // 55. "So we tied a rope down the middle of the island. My side. Her side.": from right above
  add(ls('n036') - 0.05, 'sky', DAY, (T, t, u, S, C) => {
    duel(S, {});
    const my = T > w('n036', 11), her = T > w('n036', 13);
    P(S, S.sam, -4, 2, -Math.PI / 2 + 0.4, my ? POINT : CROSS, my ? 'determined' : 'annoyed'); P(S, S.mia, 4, 2, Math.PI / 2 - 0.4, her ? { armL: [-1.55, 0, 0.1] } : CROSS, her ? 'determined' : 'annoyed');
    ci(C, T, u, [0, 62, 12], [0, 44, 8], [0, 0, 1], null, 44, 0.008);
  }, { hud: (T) => (T > w('n036', 13) ? { icon: '👉', text: 'HER SIDE', pop: T - w('n036', 13), color: '#ff8fb8' } : T > w('n036', 11) ? { icon: '👈', text: 'MY SIDE', pop: T - w('n036', 11), color: '#7cc8ff' } : null) });
  // 56. "Don't. Touch. My. Side.": closer on every word
  add(ls('m09') - 0.3, 'sky', DAY, (T, t, u, S, C) => {
    duel(S, {});
    P(S, S.sam, -1.4, 2, Math.PI / 2, {}, 'nervous');
    const m = P(S, S.mia, 1.4, 2, -Math.PI / 2, { armR: [-1.5, 0, -0.1], lean: 0.08 }, talk(T, 'm09', 'stareYell', 'stare'));
    const k = [0, 1, 2, 3].filter((i) => T >= w('m09', i)).length;
    const h = headOf(m); const d = [6.4, 5.6, 4.8, 4.0, 3.2][k];
    cam(C, T, u, [h[0] - d * 0.72, h[1] + 0.2, h[2] + d * 0.7], null, [h[0], h[1] - 0.05, h[2]], null, 40 - k * 2, 0.004 + k * 0.004);
  }, { hud: (T) => { const k = [0, 1, 2, 3].filter((i) => T >= w('m09', i)).length; return k ? { text: ["DON'T.", 'TOUCH.', 'MY.', 'SIDE.'][k - 1], pop: T - w('m09', k - 1), color: '#ff8fb8', size: 64 } : null; } });

  // ===================== THE BUILD-OFF =====================
  // 57. "I built a tower.": up it comes; me on top
  add(ls('n037') - 0.05, 'sky', DAY, (T, t, u, S, C) => {
    duel(S, { myTower: true });
    const k = easeOut(clamp((T - ls('n037')) / 0.5)); S.myTower.scale.y = Math.max(0.02, k);
    P(S, S.sam, -10, -8, 0.5, CHEER(T), 'proud', 20 * k);
    P(S, S.mia, 4, 2, -0.8, CROSS, 'annoyed');
    ci(C, T, u, [-26, 5, 18], [-22, 8, 12], [-10, 14, -8], [-10, 17, -8], 46, 0.01);
  }, { hud: (T) => ({ icon: '🗼', text: 'TOWER', pop: T - ls('n037') - 0.2, color: '#7cc8ff' }) });
  // 58. "She built a tower... with a slide.": hers comes up, gold on top; down the slide she goes
  const SL0 = w('n037', 4) + 0.3;
  add(w('n037', 4) - 0.08, 'sky', DAY, (T, t, u, S, C) => {
    duel(S, { myTower: true, herTower: true });
    const k = easeOut(clamp((T - w('n037', 4)) / 0.5)); S.herTower.scale.y = Math.max(0.02, k);
    const sl = clamp((T - SL0) / 1.6); const pt = S.slideCurve.getPointAt(easeIn(sl)); const p = S.W(pt.x, pt.y + 0.7, pt.z, S.herTower);
    S.put(S.mia, p.x, p.y, p.z, -2.3, { sit: true, ...CHEER(T) }, 'hugeGrin');
    P(S, S.sam, -10, -8, 0.9, CROSS, 'annoyed', 20);
    ci(C, T, u, [26, 6, 22], [20, 8, 20], [10, 10, -2], [9, 6, 3], 48, 0.01);
  }, { hud: (T) => (T > w('n037', 7) ? { icon: '🛝', text: 'TOWER + SLIDE', pop: T - w('n037', 7), color: '#ff8fb8' } : null) });
  // 59. "I built a farm.": mine
  const B1 = { myTower: true, herTower: true };
  add(ls('n038') - 0.05, 'sky', DAY, (T, t, u, S, C) => {
    duel(S, { ...B1, carrots: true });
    S.duelCarrots.forEach((c, i) => { c.scale.setScalar((i < 16 ? 0.75 : 0.75) * easeOut(clamp((T - ls('n038') - i * 0.02) / 0.3))); });
    P(S, S.sam, -12, 3, 0.6, HIPS, 'proud');
    ci(C, T, u, [-24, 6, 20], [-20, 5, 16], [-12, 1.5, 5], null, 44, 0.008);
  }, { hud: (T) => ({ icon: '🥕', text: 'FARM', pop: T - ls('n038') - 0.2, color: '#7cc8ff' }) });
  // 60. "She built a farm with a scarecrow...": hers
  add(w('n038', 4) - 0.08, 'sky', DAY, (T, t, u, S, C) => {
    duel(S, { ...B1, carrots: true, scare: true });
    P(S, S.mia, 9, 9, -0.4, HIPS, 'smug');
    ci(C, T, u, [24, 6, 24], [20, 5.5, 19], [12, 2.6, 6], null, 44, 0.008);
  });
  // 61. "...that looks exactly like me.": the two of us, side by side; same face
  add(w('n038', 11) - 0.08, 'sky', DAY, (T, t, u, S, C) => {
    duel(S, { ...B1, carrots: true, scare: true });
    const s = P(S, S.sam, 9.0, 6.4, 0, { armL: [0, 0, 1.5], armR: [0, 0, -1.5] }, T > we('n038', 13) ? 'annoyed' : 'grin', 0);
    S.scare.setFace('grin');
    const h = headOf(s);
    cam(C, T, u, [h[0] + 1.6, h[1] - 0.6, h[2] + 9.0], [h[0] + 1.5, h[1] - 0.4, h[2] + 7.8], [h[0] + 1.5, h[1] - 0.4, h[2]], null, 40, 0.006);
  });
  // 62. "It's a really good likeness."
  add(ls('m10') - 0.05, 'sky', DAY, (T, t, u, S, C) => {
    duel(S, { ...B1, carrots: true, scare: true });
    P(S, S.sam, 9.0, 6.4, 0, {}, 'annoyed');
    const m = P(S, S.mia, 15.0, 7.6, -0.9, CROSS, talk(T, 'm10', 'smirk', 'smug'));
    faceCam(C, T, u, m, { d0: 6.2, d1: 5.2, side: 0.2, dy: 0.2 });
  });
  // 63. "I built a pool.": me, relaxing
  const B2 = { ...B1, carrots: true, scare: true, pool: true };
  add(ls('n039') - 0.05, 'sky', DAY, (T, t, u, S, C) => {
    duel(S, B2);
    P(S, S.sam, -2, 2.4, 0.3, { sit: true, armL: [-0.3, 0, 1.0], armR: [-0.3, 0, -1.0] }, 'sleepSmile', -2.7);
    ci(C, T, u, [-12, 5, 14], [-9, 4, 11], [-2, 0.5, 2.4], null, 42, 0.006);
  }, { hud: (T) => ({ icon: '🏊', text: 'POOL', pop: T - ls('n039') - 0.2, color: '#7cc8ff' }) });
  // 64. "She built a waterfall right into my pool.": splash
  add(w('n039', 4) - 0.08, 'sky', DAY, (T, t, u, S, C) => {
    duel(S, { ...B2, pillar: true });
    const k = easeOut(clamp((T - w('n039', 4)) / 0.45)); S.herPillar.scale.y = Math.max(0.02, k);
    P(S, S.sam, -2, 2.4, 0.3, { sit: true, armL: [-0.3, 0, 1.0], armR: [-0.3, 0, -1.0] }, T > w('n039', 7) ? 'shock' : 'sleepSmile', -2.7);
    P(S, S.mia, 7, 4, -1.2, CHEER(T), 'laugh', 0);
    S.burst([-1.2, IY + 0.4, 2.2], 1.2, (T - w('n039', 7)) % 0.8);
    ci(C, T, u, [-8, 7, 22], [-4, 6, 18], [1, 4, 2], null, 46, 0.01);
  });
  // 65. "Full of frogs.": one on my head
  add(w('n039', 12) - 0.08, 'sky', DAY, (T, t, u, S, C) => {
    duel(S, { ...B2, pillar: true, frogs: true });
    const s = P(S, S.sam, -2, 2.4, 0.3, { sit: true, armL: [-0.5, 0, 0.6], armR: [-0.5, 0, -0.5] }, 'stare', -2.7);
    S.frogs.forEach((f, i) => { f.scale.setScalar(easeOut(clamp((T - w('n039', 12) - i * 0.12) / 0.25)) * 1.4); });
    const h = headOf(s); S.frogs[0].parent.updateMatrixWorld(true);
    const fp = S.frogs[0].parent.worldToLocal(new THREE.Vector3(h[0], h[1] + 0.45, h[2])); S.frogs[0].position.copy(fp); S.frogs[0].rotation.y = 0.3;
    faceCam(C, T, u, s, { d0: 6.4, d1: 5.4, side: 0.2, dy: 0.4, ly: 0.2 });
  }, { hud: (T) => ({ icon: '🐸', text: 'x4', pop: T - w('n039', 13) }) });
  // 66. "By Day thirty, the island had five thousand blocks.": the whole thing
  const B3 = { ...S_ALL() };
  function S_ALL() { return { myTower: true, herTower: true, carrots: true, scare: true, pool: true, frogs: true, pillar: true }; }
  add(ls('n040') - 0.35, 'sky', GOLD, (T, t, u, S, C) => {
    duel(S, B3, 'day', 1.2);
    P(S, S.sam, -6, 4, 0.5, CROSS, 'annoyed'); P(S, S.mia, 6, 4, -0.5, CROSS, 'annoyed');
    orbit(C, T, u, [0, 2, 0], 52, 26, 0.9, 0.1, 4, 46, 0.01);
  });
  // 67. "And we hadn't said one nice word to each other in ten days.": back to back at the rope
  add(w('n040', 9) - 0.08, 'sky', DAY, (T, t, u, S, C) => {
    duel(S, B3);
    const s = P(S, S.sam, -1.2, 3.5, -Math.PI / 2 + 0.75, CROSS, 'annoyed'); const m = P(S, S.mia, 1.2, 3.5, Math.PI / 2 - 0.75, CROSS, 'annoyed');
    twoCam(C, T, u, s, m, { d0: 9.4, d1: 8.4, dy: 0.4 });
  }, { hud: (T) => (T > w('n040', 14) ? { icon: '💬', text: 'NICE WORDS: 0', pop: T - w('n040', 14), color: '#ff6b6b' } : null) });

  // ===================== DAY 33: the crack =====================
  // 68. the last carrot (in my mouth)
  add(ls('a08') - 0.7, 'sky', DAY, (T, t, u, S, C) => {
    duel(S, B3);
    const s = P(S, S.sam, -1.4, 2.5, 0.4, { armR: [-1.9, 0, -0.2] }, 'chew');
    S.carrotHeld.visible = true; S.hold(s, S.carrotHeld, 'R', [0, -2.2, 0.3], [0.6, 0, 0]);
    P(S, S.mia, 6, 6, -0.9, walkP(T), 'angry');
    faceCam(C, T, u, s, { d0: 7.2, d1: 6.0, side: 0.5, dy: 0.3 });
  });
  // 69. "You ate my last carrot!"
  add(ls('m11') - 0.05, 'sky', DAY, (T, t, u, S, C) => {
    duel(S, B3);
    const s = P(S, S.sam, -1.4, 2.5, Math.PI / 2 - 0.3, { armR: [-1.9, 0, -0.2] }, 'chew');
    S.carrotHeld.visible = true; S.hold(s, S.carrotHeld, 'R', [0, -2.2, 0.3], [0.6, 0, 0]);
    const m = P(S, S.mia, 1.4, 2.5, -Math.PI / 2 + 0.3, { armR: [-1.5, 0, -0.1], lean: 0.1 }, talk(T, 'm11', 'yell', 'furious'));
    faceCam(C, T, u, m, { d0: 6.6, d1: 5.4, side: 1.45, dy: 0.2, shake: 0.02 });
  });
  // 70. "It was on my side!"
  add(ls('n041') - 0.05, 'sky', DAY, (T, t, u, S, C) => {
    duel(S, B3);
    const s = P(S, S.sam, -1.4, 2.5, Math.PI / 2 - 0.3, { ...HIPS, lean: 0.12 }, talk(T, 'n041', 'yell', 'angry'));
    P(S, S.mia, 1.4, 2.5, -Math.PI / 2 + 0.3, HIPS, 'furious');
    faceCam(C, T, u, s, { d0: 6.6, d1: 5.4, side: -0.7, dy: 0.2, shake: 0.02 });
  });
  // 71. "So I did something really, really dumb.": the middle block, under the rope
  add(ls('n042') - 0.05, 'sky', DAY, (T, t, u, S, C) => {
    duel(S, B3);
    const s = P(S, S.sam, -2.4, 2, Math.PI / 2, { head: [0.5, 0, 0] }, 'evilCalm');
    P(S, S.mia, 3.6, 2.5, -Math.PI / 2, CROSS, 'angry');
    faceCam(C, T, u, s, { d0: 6.8, d1: 5.6, side: -0.7, dy: 0.6, ly: -0.3 });
  });
  // 72. "I pulled out the middle block.": up it comes
  add(w('n042', 7) - 0.08, 'sky', DAY, (T, t, u, S, C) => {
    duel(S, B3); S.hole.visible = T > w('n042', 8);
    const lift = smooth(w('n042', 8), w('n042', 8) + 0.35, T);
    const s = P(S, S.sam, -2.4, 2, Math.PI / 2, { armL: [lerp(-0.8, -2.8, lift), 0, 0.3], armR: [lerp(-0.8, -2.8, lift), 0, -0.3] }, lift > 0.5 ? 'nervousGrin' : 'determined');
    S.midBlock.visible = true; const h = headOf(s); S.midBlock.position.set(lerp(0, h[0] + 0.4, lift), lerp(IY - 1, h[1] + 1.6, lift), 2);
    P(S, S.mia, 3.6, 2.5, -Math.PI / 2, {}, lift > 0.5 ? 'gasp' : 'angry');
    ci(C, T, u, [3, 4.5, 12], [2.2, 5.4, 10], [-0.8, 3, 2], null, 44, 0.008);
  });
  // 73. "Warning.": the whole island shakes
  add(ls('a09') - 0.6, 'sky', RED, (T, t, u, S, C, fx) => {
    duel(S, B3, 'storm'); S.hole.visible = true;
    S.isl.position.x = Math.sin(T * 50) * 0.15;
    flashIn(fx, t, 0.35, 0.8);
    P(S, S.sam, -2.4, 2, 0.5, { armL: [-2.5, 0, 0.4], armR: [-2.5, 0, -0.4] }, 'scared'); P(S, S.mia, 3.6, 2.5, -0.5, { armL: [-2.5, 0, 0.4], armR: [-2.5, 0, -0.4] }, 'scared');
    S.midBlock.visible = true; S.hold(S.sam, S.midBlock, 'R', [0.6, -2.4, 0.4]);
    ci(C, T, u, [24, 14, 34], [20, 12, 30], [0, 2, 0], null, 46, 0.06);
  });
  // 74. "The whole island started to crack. Right down the rope.": from above, the crack runs
  add(ls('n043') - 0.5, 'sky', RED, (T, t, u, S, C) => {
    duel(S, B3, 'storm'); S.hole.visible = true;
    S.isl.position.x = Math.sin(T * 50) * 0.1; S.crack(smooth(ls('n043'), le('n043'), T));
    P(S, S.sam, -3.4, 2, -0.4, {}, 'panic'); P(S, S.mia, 3.6, 2.5, 0.4, {}, 'panic');
    ci(C, T, u, [3, 58, 20], [1, 44, 14], [0, 0, 2], null, 46, 0.05);
  }, { hud: (T) => (T > w('n043', 4) ? { icon: '💥', text: 'CRACK!', pop: T - w('n043', 4), color: '#ff6b6b' } : null) });
  // 75. "Her half stayed. And my half started floating away.": the gap opens
  const DR0 = w('n044', 3), DR_END = ls('a10') + 1.0;
  const driftK = (T) => (T < DR0 ? 0 : T < DR_END ? lerp(0, 1, easeInOutC((T - DR0) / (DR_END - DR0))) : 1);
  add(ls('n044') - 0.05, 'sky', SAD, (T, t, u, S, C) => {
    duel(S, B3); S.crack(1); S.rope.visible = false; S.drift(driftK(T));
    putMine(S, S.sam, -4, 3, Math.PI / 2, { armL: [-1.3, 0, 0.2], armR: [-1.3, 0, -0.2] }, 'scared');
    nugget(S, mineW(S, -7, 0, 6), 1.2, T, { flap: 1 });
    P(S, S.mia, 3, 3, -Math.PI / 2, REACH, 'scared');
    ci(C, T, u, [4, 16, 40], [-6, 14, 40], [-6, 0, 2], [-14, -1, 2], 48, 0.012);
  });
  // 76. "Sam!": Mia at the edge, reaching
  add(ls('m12') - 0.4, 'sky', SAD, (T, t, u, S, C) => {
    duel(S, B3); S.crack(1); S.rope.visible = false; S.drift(driftK(T));
    const m = P(S, S.mia, 1.4, 3, -Math.PI / 2, { armR: [-1.6, 0, -0.1], armL: [-1.0, 0, 0.3], lean: 0.12 }, talk(T, 'm12', 'scream', 'teary'));
    putMine(S, S.sam, -4, 3, Math.PI / 2, REACH, 'scared');
    faceCam(C, T, u, m, { d0: 6.6, d1: 5.6, side: 1.3, dy: 0.3 });
  });
  // 77. the gap, wide (no words)
  add(le('m12') + 0.15, 'sky', SAD, (T, t, u, S, C) => {
    duel(S, B3); S.crack(1); S.rope.visible = false; S.drift(driftK(T));
    putMine(S, S.sam, -4, 3, Math.PI / 2, { armL: [-0.4, 0, 0.3], armR: [-0.4, 0, -0.3] }, 'teary');
    nugget(S, mineW(S, -6, 0, 5), 1.2, T);
    P(S, S.mia, 1.4, 3, -Math.PI / 2, { armL: [-0.4, 0, 0.3], armR: [-0.4, 0, -0.3] }, 'teary');
    ci(C, T, u, [-20, 40, 70], [-28, 34, 80], [-24, 0, 0], null, 50, 0.01);
  });

  // ===================== DAYS 40-47: alone =====================
  const alone = (S, mood = 'day') => { duel(S, B3, mood); S.crack(1); S.rope.visible = false; S.drift(1); S.hers.visible = false; };
  // 78. "Day forty.": my half, alone in the sky
  add(ls('a10') - 0.2, 'sky', SAD, (T, t, u, S, C) => {
    alone(S);
    putMine(S, S.sam, -3, 6, 0.2, { sit: true }, 'teary', -1.3); nugget(S, mineW(S, -5.5, 0, 7), 0.4, T, { peck: 1 });
    const c = mineW(S, -8, 0, 0); cam(C, T, u, [c.x + 40, c.y + 18, c.z + 46], [c.x + 30, c.y + 14, c.z + 38], [c.x, c.y + 2, c.z], null, 46, 0.008);
  });
  // 79. "For a whole week I floated all alone. Just me and Nugget.": on the edge, legs over the clouds
  add(ls('n045') - 0.05, 'sky', SAD, (T, t, u, S, C) => {
    alone(S);
    const s = putMine(S, S.sam, -9, 13.2, 0, { sit: true }, 'tired', -1.3); nugget(S, mineW(S, -11, 0, 12.6), 0.2, T, { peck: T > w('n045', 8) ? 1 : 0 });
    faceCam(C, T, u, s, { d0: 9.0, d1: 7.6, side: -0.35, dy: -0.4, ly: -1.0 });
  }, { hud: (T) => (T > w('n045', 8) ? { icon: '🐔', text: '+ NUGGET', pop: T - w('n045', 8) } : null) });
  // 80. "No Mia. No fighting. Nobody eating my apples.": on my back, looking up
  add(ls('n046') - 0.05, 'sky', SAD, (T, t, u, S, C) => {
    alone(S);
    const s = putMine(S, S.sam, -9, 4, 0, { armL: [-3.0, 0, 0.3], armR: [-3.0, 0, -0.3] }, 'stare', 0.4); s.root.rotation.x = -Math.PI / 2;
    nugget(S, mineW(S, -6.4, 0, 6.5), -0.6, T);
    const h = headOf(s);
    if (T < w('n046', 8)) cam(C, T, u * 1.6, [h[0] + 0.3, h[1] + 7, h[2] + 1.2], [h[0] + 0.2, h[1] + 5.6, h[2] + 1.0], [h[0], h[1], h[2]], null, 40, 0.004);
    else cam(C, T, (T - w('n046', 8)) / (le('n046') + 0.6 - w('n046', 8)), [h[0] + 0.3, h[1] + 8, h[2] + 1.2], [h[0] + 4, h[1] + 70, h[2] + 10], [h[0], h[1], h[2]], null, 40, 0.004, easeIn);
  }, { hud: (T) => (T > w('n046', 8) ? { icon: '✅', text: 'EVERYTHING I WISHED FOR', pop: T - w('n046', 8) } : null) });
  // 81. "And it was the worst week of my whole life."
  add(ls('n047') - 0.5, 'sky', SAD, (T, t, u, S, C) => {
    alone(S);
    const s = putMine(S, S.sam, -9, 13.2, 0.1, { sit: true, head: [0.25, 0, 0] }, T > ls('n047') ? 'tearyTalk' : 'teary', -1.3);
    if (T > le('n047')) s.setFace('cry');
    nugget(S, mineW(S, -10.6, 0, 12.4), 0.9, T);
    faceCam(C, T, u, s, { d0: 6.0, d1: 4.8, side: 0.3, dy: -0.2 });
  });
  // 82. "Then on Day forty seven, I heard something.": my head comes up
  add(ls('n048') - 0.8, 'sky', DAY, (T, t, u, S, C) => {
    alone(S);
    const turn = smooth(w('n048', 5), w('n048', 5) + 0.4, T);
    const s = putMine(S, S.sam, -9, 13.2, lerp(0.1, 1.4, turn), { sit: true, head: [lerp(0.25, -0.1, turn), 0, 0] }, turn > 0.3 ? 'gasp' : 'teary', -1.3);
    faceCam(C, T, u, s, { d0: 6.2, d1: 5.4, side: 0.0, dy: 0.0 });
  });
  // 83. "Sam! Hold on!": Mia, running, laying the bridge in front of her
  const BR0 = ls('m13') - 0.3, BR1 = ls('n049') - 0.2;
  add(ls('m13') - 0.05, 'sky', DAY, (T, t, u, S, C) => {
    duel(S, { carrots: true, pool: true, myTower: true, scare: true, frogs: true }); S.crack(1); S.rope.visible = false; S.drift(1);
    const k = clamp((T - BR0) / (BR1 - BR0)); S.bigBridgeAt(lerp(0.3, 1, k));
    const bx = -lerp(0.3, 1, k) * 54 + 3, by = -1 - 6 * lerp(0.3, 1, k) + 1, bz = 4 * lerp(0.3, 1, k);
    const m = P(S, S.mia, bx, bz, -Math.PI / 2, runP(T), talk(T, 'm13', 'yell', 'determined'), by);
    faceCam(C, T, u, m, { d0: 8, d1: 7, side: 0.5, dy: 0.5 });
  });
  // 84. the reveal: the bridge, every block of her half
  add(ls('n049') - 1.2, 'sky', GOLD, (T, t, u, S, C) => {
    duel(S, { carrots: true, pool: true, myTower: true, scare: true, frogs: true }); S.crack(1); S.rope.visible = false; S.drift(1); S.bigBridgeAt(1);
    P(S, S.mia, -50, 4, -Math.PI / 2, {}, 'gladCry', -6); putMine(S, S.sam, -2, 4, Math.PI / 2, {}, 'shock');
    ci(C, T, u, [-28, 30, 70], [-28, 24, 56], [-26, -3, 2], null, 52, 0.01, easeOut);
  }, { hud: (T) => (T > w('n049', 4) ? { icon: '🌉', text: 'A GIANT BRIDGE', pop: T - w('n049', 4) } : null) });
  // 85. "Even her tower. Even her slide.": her half, bare
  add(w('n049', 16) - 0.08, 'sky', SAD, (T, t, u, S, C) => {
    duel(S, { carrots: true, pool: true, myTower: true, scare: true, frogs: true }); S.crack(1); S.rope.visible = false; S.drift(1); S.bigBridgeAt(1);
    ci(C, T, u, [26, 10, 18], [22, 9, 12], [12, 4, -6], null, 46, 0.008);
  }, { hud: (T) => (T > w('n049', 21) ? { icon: '🛝', text: 'SLIDE: GONE', pop: T - w('n049', 21), color: '#ff6b6b' } : T > w('n049', 18) ? { icon: '🗼', text: 'TOWER: GONE', pop: T - w('n049', 18), color: '#ff6b6b' } : null) });
  // 86. "You can't float away. Who else am I going to fight with?": at the end of the bridge, her hand out
  const MEET = (S) => { duel(S, { carrots: true, pool: true, myTower: true, scare: true, frogs: true }); S.crack(1); S.rope.visible = false; S.drift(1); S.bigBridgeAt(1); };
  add(ls('m14') - 0.3, 'sky', WARM, (T, t, u, S, C) => {
    MEET(S);
    const m = putMine(S, S.mia, -1.0, 4, -Math.PI / 2, { armR: [-1.4, 0, -0.1] }, talk(T, 'm14', 'tearyTalk', 'gladCry'));
    putMine(S, S.sam, -4.4, 4, Math.PI / 2, {}, 'teary');
    faceCam(C, T, u, m, { d0: 3.4, d1: 2.9, side: -0.4, dy: 0.15, fov: 46 });
  });
  // 87. "She gave up her whole half. For me.": I take her hand; then the hug
  add(ls('n050') - 0.4, 'sky', WARM, (T, t, u, S, C) => {
    MEET(S);
    const hug = smooth(le('n050') + 0.1, le('n050') + 0.5, T);
    const s = putMine(S, S.sam, lerp(-4.4, -2.9, hug), 4, Math.PI / 2, hug > 0 ? { armL: [-1.4, 0, -0.5], armR: [-1.4, 0, 0.5] } : { armR: [-1.4, 0, -0.1] }, hug > 0.5 ? 'gladCry' : 'teary');
    const m = putMine(S, S.mia, lerp(-1.0, -1.7, hug), 4, -Math.PI / 2, hug > 0 ? { armL: [-1.4, 0, -0.5], armR: [-1.4, 0, 0.5] } : { armR: [-1.4, 0, -0.1] }, 'gladCry');
    if (T < le('n050') + 0.1) twoCam(C, T, u * 2, s, m, { d0: 8.6, d1: 7.6, dy: 0.3 });
    else { const c = mineW(S, -2.3, 0, 4); cam(C, T, (T - le('n050')) / 2.4, [c.x - 6, c.y + 4, c.z + 14], [c.x - 14, c.y + 10, c.z + 26], [c.x, c.y + 3.5, c.z], null, 44, 0.006); }
  });

  // ===================== DAY 50: the judging =====================
  // 88. "Day fifty. The judging.": one island again; the judge (with a crown, of course)
  const J = (S, mood = 'day') => { duel(S, B3, mood); S.rope.visible = true; };
  add(ls('a11') - 1.2, 'sky', GOLD, (T, t, u, S, C) => {
    J(S);
    P(S, S.sam, -1.4, 3, 0.15, {}, 'nervous'); P(S, S.mia, 1.4, 3, -0.15, {}, 'nervous');
    nugget(S, vI(0, 0, 8), Math.PI, T, {}, true);
    orbit(C, T, u, [0, 2, 4], 26, 9, -0.9, 0.1, 1, 46, 0.01);
  });
  // 89. "So who won the bigger bedroom? Nobody."
  add(ls('n051') - 0.05, 'sky', DAY, (T, t, u, S, C) => {
    J(S);
    const p = nugget(S, vI(0, 0, 8), Math.PI, T, { flap: T > w('n051', 6) ? 0.8 : 0 }, true);
    if (T < w('n051', 6)) animCam(C, T, u * 1.4, S.nugget, p, { d0: 6.0, d1: 4.8, dy: 0.3, ly: 2.0 });
    else { const s = P(S, S.sam, -1.4, 3, 0.15, {}, 'laugh'); const m = P(S, S.mia, 1.4, 3, -0.15, {}, 'laugh'); twoCam(C, T, (T - w('n051', 6)) / 1.6, s, m, { d0: 9, d1: 8, dy: 0.3 }); }
  }, { hud: (T) => (T > w('n051', 6) ? { icon: '🏆', text: 'WINNER: NOBODY', pop: T - w('n051', 6) } : null) });
  // 90. "Because we didn't have two halves any more. We had one island.": we pull the rope out, together
  add(ls('n052') - 0.05, 'sky', DAY, (T, t, u, S, C) => {
    J(S); const out = T > w('n052', 8); S.rope.visible = !out;
    const s = P(S, S.sam, -1.2, 2, Math.PI / 2, { armL: [-1.4, 0, 0.3], armR: [-1.4, 0, -0.3], lean: out ? -0.15 : 0 }, out ? 'laugh' : 'smile');
    const m = P(S, S.mia, 1.2, 2, -Math.PI / 2, { armL: [-1.4, 0, 0.3], armR: [-1.4, 0, -0.3], lean: out ? -0.15 : 0 }, out ? 'laugh' : 'smile');
    if (out) { S.ropeHeld.visible = true; S.hold(s, S.ropeHeld, 'R', [0, -2.2, 0.6], [0, 1.57, 0]); }
    if (T < w('n052', 12)) twoCam(C, T, u * 1.5, s, m, { d0: 9.4, d1: 8.2, dy: 0.6 });
    else orbit(C, T, (T - w('n052', 12)) / 2.2, [0, 2, 2], 30, 12, 0.3, 0.9, 1, 46);
  }, { hud: (T) => (T > w('n052', 10) ? { icon: '🏝️', text: 'ONE ISLAND', pop: T - w('n052', 10) } : null) });
  // 91. "Turns out Mia and I are really good at fighting. But we're even better at building.": high five
  add(ls('n053') - 0.05, 'sky', DAY, (T, t, u, S, C, fx) => {
    J(S); S.rope.visible = false;
    const hi = smooth(w('n053', 13) - 0.2, w('n053', 13), T);
    const s = P(S, S.sam, -1.2, 2, Math.PI / 2 - 0.3, { armR: [lerp(-1.0, -2.6, hi), 0, -0.1] }, T > w('n053', 9) ? 'hugeGrin' : 'smirk');
    const m = P(S, S.mia, 1.2, 2, -Math.PI / 2 + 0.3, { armL: [lerp(-1.0, -2.6, hi), 0, 0.1] }, T > w('n053', 9) ? 'hugeGrin' : 'smirk');
    if (hi >= 1) S.burst([0, IY + 6.2, 2], 1.0, T - w('n053', 13));
    twoCam(C, T, u, s, m, { d0: 9.6, d1: 8.4, dy: 0.9, ly: 0.3 });
  });

  // ===================== DAYS 60-90: the big island =====================
  const mega = (S, mood = 'day', k = 1.4, x = 0, z = 0) => sky(S, 'mega', { k, mood, x, z });
  // 92. "Day sixty. A treehouse taller than the clouds.": up the trunk
  add(ls('a12') - 0.6, 'sky', DAY, (T, t, u, S, C) => {
    mega(S, 'day', 1.0, 20, -16);
    P(S, S.sam, 18.6, -16, 0.6, CHEER(T), 'hugeGrin', 52); P(S, S.mia, 21.4, -15, 0.2, CHEER(T + 0.4), 'hugeGrin', 52);
    ci(C, T, u, [40, 6, 6], [29, 62, -3], [20, 10, -16], [20, 53, -15.5], 46, 0.01);
  }, { hud: (T) => (T > ls('n054') ? { icon: '🌳', text: 'TREEHOUSE', pop: T - ls('n054') } : null) });
  // 93. "Day seventy. A castle with a moat.": "Cotton got her very own tower."
  add(ls('a13') - 0.6, 'sky', DAY, (T, t, u, S, C) => {
    mega(S, 'day', 1.0, -8, -8);
    const ct = T > w('n055', 5);
    cotton(S, vI(0, 20, -16), 0.7, T);
    P(S, S.sam, -9, 8, 0.2, CHEER(T), 'proud'); P(S, S.mia, -6, 8, -0.2, CHEER(T + 0.3), 'proud');
    if (!ct) ci(C, T, u * 1.4, [-36, 18, 34], [-28, 14, 28], [-8, 6, -8], null, 46, 0.01);
    else animCam(C, T, (T - w('n055', 5)) / 1.8, S.cotton, vI(0, 20, -16), { d0: 11, d1: 8.6, side: 0.2, dy: 1.0, ly: 3.0 });
  }, { hud: (T) => (T > w('n055', 5) ? { icon: '🐑', text: "COTTON'S TOWER", pop: T - w('n055', 5) } : T > ls('n055') ? { icon: '🏰', text: 'CASTLE + MOAT', pop: T - ls('n055') } : null) });
  // 94. "Day eighty. A waterfall slide that goes all the way around the island. Twice."
  add(ls('a14') - 0.6, 'sky', GOLD, (T, t, u, S, C) => {
    mega(S, 'day', 1.4);
    orbit(C, T, u, [0, 18, 0], 80, 26, -0.4, 0.6, -2, 46, 0.01);
  }, { hud: (T) => (T > w('n056', 10) ? { icon: '🌊', text: 'TWICE!', pop: T - w('n056', 10) } : T > ls('n056') ? { icon: '🌊', text: 'WATERFALL SLIDE', pop: T - ls('n056') } : null) });
  // 95. the ride (no words), then "Again! Again!" at the bottom
  const R0 = ls('m15') - 1.6, R1 = ls('m15') + 0.05;
  add(R0, 'sky', DAY, (T, t, u, S, C) => {
    mega(S, 'day', 1.4);
    const k = clamp((T - R0) / (R1 - R0 + 0.15));
    const at = (q) => { const p = S.megaSlide.getPointAt(clamp(q)); return S.W(p.x, p.y, p.z, S.stages.mega); };
    const pm = at(k), ps = at(k - 0.012), ahead = at(k + 0.02);
    const ry = Math.atan2(ahead.x - pm.x, ahead.z - pm.z);
    S.put(S.mia, pm.x, pm.y - 0.7, pm.z, ry, { sit: true, ...CHEER(T) }, 'hugeGrin'); S.put(S.sam, ps.x, ps.y - 0.7, ps.z, ry, { sit: true, ...CHEER(T + 0.5) }, 'hugeGrin');
    const back = at(k - 0.035);
    cam(C, T, u, [back.x, back.y + 3.2, back.z], null, [pm.x, pm.y + 1.2, pm.z], null, 62, 0.04, (x) => x);
  });
  add(R1, 'sky', DAY, (T, t, u, S, C) => {
    mega(S, 'day', 1.0, 18, 14);
    S.burst([18.4, IY + 1, 14.4], 1.4, T - R1);
    const m = P(S, S.mia, 17.0, 13.4, 0.6, { ...CHEER(T), bob: Math.abs(Math.sin(T * 8)) * 0.6 }, talk(T, 'm15', 'hugeGrin', 'laugh'));
    P(S, S.sam, 13.6, 16.0, 0.9, { sit: true }, 'dizzy', -1.3);
    faceCam(C, T, u, m, { d0: 7.4, d1: 6.2, side: 0.4, dy: 0.5 });
  });
  // 96. "Day ninety. Ten thousand blocks. Forty seven carrots. And one chicken who thinks she runs the place."
  add(ls('a15') - 0.6, 'sky', GOLD, (T, t, u, S, C) => {
    mega(S, 'day', 1.4);
    P(S, S.sam, -9, -1, 0.3, CHEER(T), 'hugeGrin', 3 * B); P(S, S.mia, -5, -1, -0.2, CHEER(T + 0.3), 'hugeGrin', 3 * B);
    nugget(S, vI(THRONE[0], 1.7, THRONE[2]), 0.3, T, {}, true);
    orbit(C, T, u, [0, 6, 0], 90, 46, 2.2, 2.9, 0, 44, 0.01);
  });
  add(w('n057', 3) - 0.08, 'sky', GOLD, (T, t, u, S, C) => {
    mega(S, 'day', 0.8, 16, 12);
    P(S, S.sam, 12, 18, 0.4, HIPS, 'proud');
    ci(C, T, u, [32, 8, 30], [26, 6, 26], [16, 0.5, 12], null, 42, 0.008);
  }, { hud: (T) => ({ icon: '🥕', text: '47', pop: T - w('n057', 3) }) });
  add(w('n057', 6) - 0.08, 'sky', GOLD, (T, t, u, S, C) => {
    mega(S, 'day', 0.6, THRONE[0], THRONE[2]);
    const p = nugget(S, vI(THRONE[0], 1.7, THRONE[2]), 0.3, T, { flap: T > w('n057', 12) ? 0.6 : 0 }, true);
    animCam(C, T, u, S.nugget, p, { d0: 6.6, d1: 5.0, side: -0.2, dy: 0.4, ly: 2.0 });
  }, { hud: (T) => (T > w('n057', 10) ? { icon: '👑', text: 'THE BOSS', pop: T - w('n057', 10) } : null) });
  // 97. "And then we built the most important thing of all.": planting flowers
  add(ls('n058') - 0.05, 'sky', DAY, (T, t, u, S, C) => {
    mega(S, 'day', 0.8, -6, 16);
    const plant = (k) => ({ lean: 0.6, armL: [-1.1 + Math.sin(T * 6 + k) * 0.2, 0, 0.2], armR: [-1.1 - Math.sin(T * 6 + k) * 0.2, 0, -0.2] });
    const s = P(S, S.sam, -11, 21, Math.PI - 0.2, plant(0), 'happy'); const m = P(S, S.mia, -4, 21, Math.PI + 0.2, plant(1.5), 'happy');
    if (T < w('n058', 10)) twoCam(C, T, u * 2.2, s, m, { d0: 11, d1: 9.4, dy: 1.8, ly: -0.8 });
    else ci(C, T, (T - w('n058', 10)) / (le('n058') - w('n058', 10) + 0.3), [-6.4, 22, 36], [-6.4, 62, 19], [-6.4, 0, 15.7], null, 44, 0.006);
  }, { hud: (T) => (T > w('n058', 12) ? { icon: '🌸', text: 'HI MOM', pop: T - w('n058', 12) } : null) });
  // 98. "Hi, sweethearts! Dinner's at six!": Mom, on the lawn, at her telescope
  add(ls('mo2') - 0.5, 'sky', DAY, (T, t, u, S, C) => {
    yard(S, { k: 0.8 }); S.telescope.visible = true; S.telescope.position.set(-12.5, 0, 17.2);
    const mo = G(S, S.mom, -10.6, 19.4, Math.PI - 0.4, { armR: [-2.9 + Math.sin(T * 9) * 0.25, 0, -0.4], head: [-0.6, 0, 0] }, talk(T, 'mo2', 'hugeGrin', 'happy'));
    const h = headOf(mo);
    cam(C, T, u, [h[0] + 5.2, h[1] - 1.4, h[2] - 3.6], [h[0] + 4.4, h[1] - 1.2, h[2] - 3.0], [h[0], h[1] + 0.4, h[2]], null, 46, 0.006);
  });

  // ===================== DAY 99 =====================
  // 99. "On the last night we sat on the very first block. The one where it all started."
  add(ls('a16') - 1.0, 'sky', SUNSET, (T, t, u, S, C) => {
    mega(S, 'sunset', 1.4);
    P(S, S.sam, FIRST[0] + 1.7, FIRST[2] - 1.0, Math.PI / 2, { sit: true }, 'sweet', 2.7); P(S, S.mia, FIRST[0] + 1.7, FIRST[2] + 1.0, Math.PI / 2, { sit: true }, 'sweet', 2.7);
    orbit(C, T, u, [0, 4, 0], 96, 30, -2.0, -1.4, 0, 44, 0.008);
  }, { hud: (T) => (T > w('n059', 9) ? { icon: '🧱', text: 'BLOCK #1', pop: T - w('n059', 9) } : null) });
  add(w('n059', 5) - 0.08, 'sky', SUNSET, (T, t, u, S, C) => {
    mega(S, 'sunset', 0.8, FIRST[0], FIRST[2]);
    P(S, S.sam, FIRST[0] + 1.7, FIRST[2] - 1.0, Math.PI / 2, { sit: true }, 'sweet', 2.7); P(S, S.mia, FIRST[0] + 1.7, FIRST[2] + 1.0, Math.PI / 2, { sit: true }, 'sweet', 2.7);
    ci(C, T, u, [FIRST[0] - 5, 7.4, FIRST[2] + 14], [FIRST[0] - 1.5, 6.8, FIRST[2] + 10.5], [FIRST[0] + 2.2, 4.9, FIRST[2]], null, 42, 0.006);
  });
  // 100. "And I realized something. I didn't want to go home."
  add(ls('n060') - 0.05, 'sky', SUNSET, (T, t, u, S, C) => {
    mega(S, 'sunset', 0.8, FIRST[0], FIRST[2]);
    const s = P(S, S.sam, FIRST[0] + 1.7, FIRST[2] - 1.0, Math.PI / 2, { sit: true }, T > w('n060', 3) ? 'teary' : 'sweet', 2.7);
    P(S, S.mia, FIRST[0] + 1.7, FIRST[2] + 1.0, Math.PI / 2, { sit: true }, 'sweet', 2.7);
    faceCam(C, T, u, s, { d0: 6.0, d1: 5.0, side: -0.5, dy: 0.1 });
  });
  // 101. "Me neither.": her head on my shoulder
  add(ls('m16') - 0.6, 'sky', SUNSET, (T, t, u, S, C) => {
    mega(S, 'sunset', 0.8, FIRST[0], FIRST[2]);
    const lean = smooth(le('m16'), le('m16') + 0.6, T);
    const s = P(S, S.sam, FIRST[0] + 1.7, FIRST[2] - 1.0, Math.PI / 2, { sit: true }, 'gladCry', 2.7);
    const m = P(S, S.mia, FIRST[0] + 1.7, FIRST[2] + 1.0, Math.PI / 2, { sit: true, tilt: lerp(0, 0.28, lean), head: [0, 0, lerp(0, 0.3, lean)] }, T > ls('m16') - 0.05 && T < le('m16') ? 'tearyTalk' : 'gladCry', 2.7);
    twoCam(C, T, u, s, m, { d0: 7.6, d1: 6.6, side: Math.PI, dy: 0.2 });
  });

  // ===================== DAY 100 =====================
  // 102. "DAY ONE HUNDRED!": confetti; us on the castle wall
  add(ls('a17') - 1.0, 'sky', GOLD, (T, t, u, S, C, fx) => {
    mega(S, 'day', 1.4);
    P(S, S.sam, -9, -1, 0.3, { ...CHEER(T), bob: Math.abs(Math.sin(T * 8)) * 0.8 }, 'hugeGrin', 3 * B); P(S, S.mia, -5, -1, -0.2, { ...CHEER(T + 0.3), bob: Math.abs(Math.sin(T * 8 + 1)) * 0.8 }, 'hugeGrin', 3 * B);
    nugget(S, vI(-7, 3 * B, 2), 0.3, T, { flap: 1, hop: 1 }, true);
    S.confetti([-7, IY + 22, -1], T - ls('a17'));
    flashIn(fx, T - ls('a17'), 0.3, 0.8);
    ci(C, T, u, [-22, 30, 38], [-16, 26, 28], [-7, 13, -1], null, 46, 0.02);
  });
  // 103. "We did it!" then "the whole island started floating down. Through the clouds."
  const DN0 = w('n061', 3) - 0.1, DN1 = w('n061', 13) - 0.1;
  add(ls('n061') - 0.05, 'sky', GOLD, (T, t, u, S, C) => {
    mega(S, 'day', 1.4);
    const k = clamp((T - DN0) / (DN1 - DN0)); S.isl.position.y = lerp(IY, CLOUD_Y - 26, easeInOutC(k));
    const dy = S.isl.position.y - IY;
    P(S, S.sam, -9, -1, 0.3, CHEER(T), T > DN0 ? 'gasp' : 'hugeGrin', 3 * B + dy); P(S, S.mia, -5, -1, -0.2, CHEER(T + 0.3), T > DN0 ? 'gasp' : 'hugeGrin', 3 * B + dy);
    cam(C, T, u, [70, CLOUD_Y + 30, 110], [60, CLOUD_Y + 6, 96], [0, IY - 10, 0], [0, CLOUD_Y - 6, 0], 46, 0.02);
  }, { hud: (T) => (T > DN0 ? { icon: '⬇️', text: 'GOING DOWN!', pop: T - DN0 } : null) });
  // 104. "All the way down to our backyard.": under the clouds; the island comes down over the house
  const DN2 = DN1 + 3.0;
  const lowY = (T) => lerp(CLOUD_Y - 10, 46, easeOutQ2(clamp((T - DN1) / (DN2 - DN1)))) + Math.sin(T * 0.8) * 0.6;
  add(DN1, 'sky', DAY, (T, t, u, S, C) => {
    yard(S, { k: 2.2 }); S.stage('mega'); S.isl.position.y = lowY(T);
    G(S, S.mom, 2, 12, Math.PI, { armR: [-2.9 + Math.sin(T * 9) * 0.25, 0, -0.4], head: [-0.6, 0, 0] }, 'hugeGrin');
    cam(C, T, u, [14, 3, 52], [10, 4, 44], [2, 40, -4], [0, 34, -4], 52, 0.008);
  });
  // 105. (no words) it hovers over the yard; then "Welcome home! Who wants cake?"
  add(ls('mo3') - 1.6, 'sky', DAY, (T, t, u, S, C) => {
    yard(S, { k: 2.2 }); S.stage('mega'); S.isl.position.y = 46 + Math.sin(T * 0.8) * 0.6;
    S.ladder.visible = true; S.ladder.position.set(14, 0, 18);
    const run = smooth(ls('mo3') - 1.4, ls('mo3') + 0.6, T);
    G(S, S.sam, lerp(14, 4, run), lerp(18, 10, run), toward([14, 18], [4, 10]), runP(T), 'hugeGrin'); G(S, S.mia, lerp(16.4, 6.4, run), lerp(19, 11, run), toward([14, 18], [4, 10]), runP(T + 0.3), 'hugeGrin');
    const mo = G(S, S.mom, TABLE[0] + 2, TABLE[1] + 3.6, 0.7, { armL: [-2.2, 0, 0.6], armR: [-2.2, 0, -0.6] }, talk(T, 'mo3', 'hugeGrin', 'happy'));
    if (T < ls('mo3') - 0.05) cam(C, T, u * 2, [-20, 6, 46], [-16, 5, 40], [6, 14, 6], null, 50, 0.008);
    else faceCam(C, T, (T - ls('mo3')) / 2.5, mo, { d0: 7.4, d1: 6.2, side: -0.9, dy: 0.2 });
  });
  // 106. "And that's when Mia told me her secret.": cake at the picnic table
  const cakeTable = (S, f = {}) => { const s = G(S, S.sam, TABLE[0] - 1.5, TABLE[1] - 3.3, 0, f.samP || {}, f.sam || 'happy'); const m = G(S, S.mia, TABLE[0] + 1.5, TABLE[1] - 3.3, 0, f.miaP || {}, f.mia || 'happy'); return { s, m }; };
  add(ls('n062') - 0.8, 'sky', WARM, (T, t, u, S, C) => {
    yard(S, { k: 0.6 }); S.stage('mega'); S.isl.position.y = 46; S.candles(false);
    const lean = smooth(w('n062', 5), w('n062', 5) + 0.4, T);
    const { s, m } = cakeTable(S, { sam: 'chew', mia: lean > 0.5 ? 'smirk' : 'chew', miaP: { tilt: lerp(0, 0.3, lean), head: [0, 0, lerp(0, 0.25, lean)] } });
    twoCam(C, T, u, s, m, { d0: 8.4, d1: 7.2, dy: 1.2, ly: -0.4 });
  });
  // 107. "On our birthday, I made a wish too."
  add(ls('m17') - 0.05, 'sky', WARM, (T, t, u, S, C) => {
    yard(S, { k: 0.6 }); S.stage('mega'); S.isl.position.y = 46; S.candles(false);
    const { m } = cakeTable(S, { sam: 'gasp', mia: talk(T, 'm17', 'softTalk', 'smirk'), miaP: { tilt: 0.3, head: [0, 0, 0.25] } });
    faceCam(C, T, u, m, { d0: 5.4, d1: 4.6, side: 0.6, dy: 0.5 });
  });
  // 108. "She wished for her own island. Far, far away from her BROTHER!": the birthday again: Mia, eyes squeezed shut
  add(ls('n063') - 0.05, 'sky', FLASH, (T, t, u, S, C) => {
    yard(S, { mood: 'sunset', k: 0.5 }); const { m } = party(S, T, { sam: 'sleepSmile', mia: 'sleepSmile', miaP: { lean: 0.15 } });
    S.candles(T < w('n063', 3));
    faceCam(C, T, u, m, { d0: 5.6, d1: 4.4, side: 0.5, dy: 0.5 });
  }, { hud: (T) => (T > w('n063', 8) ? { icon: '🤯', text: 'SAME WISH', pop: T - w('n063', 8) } : null) });
  // 109. "We made the exact same wish.": the two smoke trails, curling into one little cloud island
  const SM2 = ls('n064') - 0.05;
  add(SM2, 'sky', FLASH, (T, t, u, S, C) => {
    yard(S, { mood: 'sunset', k: 0.5 }); party(S, T, { sam: 'sleepSmile', mia: 'sleepSmile' });
    S.candles(false); const k = clamp((T - SM2 + 0.6) / 3.2); S.smokeAt(k);
    S.wishCloud.visible = k > 0.75; S.wishCloud.position.set(TABLE[0], 4.9 + 9.2, TABLE[1]); S.wishCloud.scale.setScalar(smooth(0.75, 1.0, k));
    cam(C, T, u, [TABLE[0] + 0.5, 8.5, TABLE[1] + 7], [TABLE[0] + 0.3, 12.5, TABLE[1] + 8], [TABLE[0], 8.6, TABLE[1]], [TABLE[0], 13.8, TABLE[1]], 44, 0.006);
  });
  // 110. "...one island. Together.": now
  add(w('n064', 11) - 0.08, 'sky', WARM, (T, t, u, S, C) => {
    yard(S, { k: 0.6 }); S.stage('mega'); S.isl.position.y = 46; S.candles(false);
    const { s, m } = cakeTable(S, { sam: 'laugh', mia: 'laugh', samP: { tilt: -0.15 }, miaP: { tilt: 0.15 } });
    twoCam(C, T, u, s, m, { d0: 8.2, d1: 7.2, dy: 1.0, ly: -0.3 });
  }, { hud: (T) => (T > w('n064', 13) ? { icon: '🏝️', text: 'ONE ISLAND. TOGETHER.', pop: T - w('n064', 13) } : null) });
  // 111. "Now it floats right over our backyard. And every summer, we go back up.": the ladder
  add(ls('n065') - 0.8, 'sky', DAY, (T, t, u, S, C) => {
    yard(S, { k: 2.2 }); S.stage('mega'); S.isl.position.y = 46 + Math.sin(T * 0.8) * 0.6;
    S.ladder.visible = true; S.ladder.position.set(14, 0, 18);
    const cl = clamp((T - w('n065', 7)) / 3.0);
    const climb = (k) => ({ armL: [-2.8 + Math.sin(T * 8 + k) * 0.3, 0, 0.2], armR: [-2.8 - Math.sin(T * 8 + k) * 0.3, 0, -0.2], legL: [-0.6 - Math.sin(T * 8 + k) * 0.4, 0, 0], legR: [-0.6 + Math.sin(T * 8 + k) * 0.4, 0, 0] });
    if (T > w('n065', 7)) { G(S, S.mia, 14, 17.4, Math.PI, climb(0), 'hugeGrin', lerp(2, 20, cl)); G(S, S.sam, 14, 17.4, Math.PI, climb(1.5), 'hugeGrin', lerp(0, 14, cl)); }
    cam(C, T, u, [-30, 5, 60], [-22, 12, 52], [4, 30, 0], [8, 32, 8], 52, 0.008);
  });
  // 112. "And this year, on our birthday, we made the same wish again. On purpose.": eyes shut... then one eye open each
  add(ls('n066') - 0.05, 'sky', WARM, (T, t, u, S, C) => {
    yard(S, { mood: 'sunset', k: 0.5 }); S.stage('mega'); S.isl.position.y = 46;
    const peek = T > w('n066', 12);
    const { s, m } = party(S, T, { sam: peek ? 'wink' : 'sleepSmile', mia: peek ? 'wink' : 'sleepSmile', samP: { lean: 0.15, head: [0, peek ? -0.35 : 0, 0] }, miaP: { lean: 0.15, head: [0, peek ? 0.35 : 0, 0] } });
    twoCam(C, T, u, s, m, { d0: 8.0, d1: 6.6, dy: 1.3, ly: -0.4 });
  });
  // 113. "A BIGGER island.": Mia, whispering, grinning; the candles go out
  add(ls('m18') - 0.5, 'sky', WARM, (T, t, u, S, C) => {
    yard(S, { mood: 'sunset', k: 0.5 }); S.stage('mega'); S.isl.position.y = 46;
    S.candles(T < le('m18') + 0.1);
    const { m } = party(S, T, { sam: 'winkGrin', mia: talk(T, 'm18', 'evilCalm', 'winkGrin'), miaP: { lean: 0.15 } });
    faceCam(C, T, u, m, { d0: 5.8, d1: 4.8, side: -0.45, dy: 1.3, ly: -0.25 });
  });
  // 114. the last shot is the first shot (it loops): the island, Day 100
  add(le('m18') + 0.5, 'sky', GOLD, (T, t, u, S, C) => {
    sky(S, 'mega', { k: 1.4 }); megaAll(S, T);
    const k = clamp(t / 4.5); ci(C, T, k, [95 + 40, 52 + 20, 120 + 50], [95, 52, 120], [0, 10, 0], null, 44, 0.02, (x) => x);
  });

  // ---------- the counters ----------
  const DAYS = [[0, 100], [ls('n004') + 0.5, -1], [ls('a02'), 1], [ls('a03'), 2], [ls('a04'), 5], [ls('a05'), 10], [ls('a06'), 20], [w('n040', 2), 30],
    [ls('a08'), 33], [ls('a10'), 40], [w('n048', 3), 47], [ls('a11'), 50], [ls('a12'), 60], [ls('a13'), 70], [ls('a14'), 80], [ls('a15'), 90], [ls('a16'), 99], [ls('a17'), 100]];
  const dayAt = (T) => { let d = null, t0 = 0; for (const [t, v] of DAYS) if (T >= t) { d = v; t0 = t; } return { d, t0 }; };
  const OFF = [[TITLE0 - 0.2, ls('a02') - 0.7], [ls('n004') + 0.2, ls('n004') + 0.5], [w('a07', 13) - 0.08, ls('n035') - 0.05], [ls('mo2') - 0.5, ls('a16') - 1.0], [DN1, le('m18') + 0.5]];
  const off = (T) => OFF.some(([a, b]) => T >= a && T < b);
  HUD.day = (T) => {
    if (off(T)) return null;
    const { d, t0 } = dayAt(T);
    if (d === -1) return { day: Math.max(1, Math.round(lerp(100, 1, clamp((T - t0) / 1.0)))), age: 9, rewind: T - t0 < 1.05 };
    return d == null ? null : { day: d, age: T - t0 };
  };
  const BLK = [[0, 10000], [ls('n005') - 1.0, 1], [ls('a04'), 9], [ls('a06'), 18], [ls('a07'), 56], [ls('n037'), 120], [w('n037', 4), 260], [ls('n038'), 640], [ls('n039'), 1500],
    [w('n040', 6), 5000], [w('n044', 4), 2500], [ls('a11'), 5000], [ls('a12'), 6500], [ls('a13'), 8000], [ls('a14'), 9200], [w('n057', 0), 10000]];
  HUD.blocks = (T) => {
    if (off(T)) return null;
    let v = null, t0 = 0, prev = null; for (const [t, n] of BLK) if (T >= t) { prev = v; v = n; t0 = t; }
    return v == null ? null : { n: v, from: prev, age: T - t0 };
  };
  HUD.banners = [
    [ls('a01') - 0.3, w('a01', 3) - 0.1, '#ffd23f', '100 DAYS', 'SURVIVE'],
    [w('a01', 3), le('a01') + 0.2, '#ff5c5c', 'LEAVE EARLY', 'THE WISH IS GONE. FOREVER.'],
    [ls('a07') - 0.1, w('a07', 12), '#ffd23f', 'NEW CHALLENGE!', 'BEST HALF BY DAY 50 WINS'],
    [ls('a09') - 0.5, le('a09') + 0.5, '#ff5c5c', '⚠️ WARNING', ''],
    [ls('a11') - 0.2, le('a11') + 0.3, '#ffd23f', 'DAY 50', 'THE JUDGING'],
    [ls('a17') - 0.1, le('a17') + 0.6, '#ffd23f', 'DAY 100!', 'WE SURVIVED!'],
  ];
  HUD.title = [TITLE0 + 0.15, TITLE1];
  HUD.rewind = [ls('n004') + 0.4, ls('n005') - 1.0];
  // ---------- thumbnail layers (?thumb=...): picture-only plates for the YouTube thumbnail ----------
  const TP = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
  if (TP && TP.get('thumb')) {
    shots.length = 0;
    const FX0 = { exposure: 1.06, bloom: [0, 0.5, 0.95], vignette: 0, sat: 1.22 };
    const num = (k, d) => (TP.get(k) != null ? +TP.get(k) : d);
    if (TP.get('thumb') === 'plate') {   // the Day 100 island, big, on the right; open sky on the left
      add(0, 'sky', { exposure: 1.0, bloom: [0.12, 0.4, 0.92], vignette: 0, sat: 1.38 }, (T, t, u, S, C) => {
        sky(S, 'mega', { k: 1.4 }); megaAll(S, T); S.sam.root.visible = false; S.mia.root.visible = false; S.flowerSign.visible = false;
        S.sky.material.uniforms.top.value.setHex(0x0f5fe0); S.sky.material.uniforms.bottom.value.setHex(0x86c4ff); S.scene.fog.color.setHex(0x9fd0ff);
        S.scene.fog.near = num('fn', 300); S.scene.fog.far = num('ff', 1400);
        ci(C, T, 0, [num('cx', 70), num('cy', 40), num('cz', 95)], null, [num('lx', -30), num('ly', 8), num('lz', 0)], null, num('fov', 44), 0);
      });
    } else {   // the kids, shocked, on the one block: a flat background, no fog (matted later: black and white backgrounds)
      add(0, 'sky', FX0, (T, t, u, S, C) => {
        sky(S, 'one', { k: 1.25 });
        const hd = [num('hp', -0.42), 0, 0];
        const arm = (k, d) => (TP.get(k) ? TP.get(k).split(',').map(Number) : d);
        PB(S, S.sam, -0.75, 0.35, 0.28, { head: [hd[0], 0, 0.08], armL: arm('sl', [-0.2, 0, 2.1]), armR: arm('sr', [-0.2, 0, -2.1]) }, TP.get('fs') || 'shock');
        PB(S, S.mia, 0.75, 0.35, -0.28, { head: [hd[0], 0, -0.08], armL: arm('ml', [-0.2, 0, 2.1]), armR: arm('mr', [-0.2, 0, -2.1]) }, TP.get('fm') || 'gasp');
        const hs = num('hs', 1); S.sam.head.scale.setScalar(hs); S.mia.head.scale.setScalar(hs);   // bigger heads read better small
        const keep = new Set();
        [S.stages.one, S.sam.root, S.mia.root].forEach((g) => g.traverse((o) => keep.add(o)));
        S.scene.traverse((o) => { if ((o.isMesh || o.isPoints || o.isSprite || o.isLine) && !keep.has(o)) o.visible = false; });
        S.scene.fog = null; S.scene.background = new THREE.Color('#' + (TP.get('bg') || '000000'));
        ci(C, T, 0, [num('cx', 0), num('cy', 9.5), num('cz', 9)], null, [num('lx', 0), num('ly', 2.0), num('lz', 0.2)], null, num('fov', 50), 0);
      });
    }
    return { shots };
  }
  return { shots };
}

// ---------- the overlay: the DAY counter, the ISLAND counter, banners, the title ----------
const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
const popS = (age) => { if (age < 0) return 0; if (age > 0.5) return 1; const k = age / 0.5; return 1 + Math.sin(k * Math.PI) * 0.35 * (1 - k) + (k < 0.2 ? (k / 0.2 - 1) * 0.6 : 0); };
function blockIcon(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#6ccf4f'; ctx.beginPath(); ctx.moveTo(0, -s * 0.5); ctx.lineTo(s * 0.5, -s * 0.25); ctx.lineTo(0, 0); ctx.lineTo(-s * 0.5, -s * 0.25); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#9a6a42'; ctx.beginPath(); ctx.moveTo(-s * 0.5, -s * 0.25); ctx.lineTo(0, 0); ctx.lineTo(0, s * 0.55); ctx.lineTo(-s * 0.5, s * 0.3); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7a5034'; ctx.beginPath(); ctx.moveTo(s * 0.5, -s * 0.25); ctx.lineTo(0, 0); ctx.lineTo(0, s * 0.55); ctx.lineTo(s * 0.5, s * 0.3); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5cbf43'; ctx.fillRect(-s * 0.5, -s * 0.27, s * 0.5, s * 0.12);
  ctx.restore();
}
export function overlay(ctx, T, W, H) {
  const u = H / 1080;
  ctx.save();
  // the rewind: scan lines and a big ⏪
  const [r0, r1] = HUD.rewind;
  if (T > r0 && T < r1) {
    const a = Math.min(1, (T - r0) / 0.15, (r1 - T) / 0.15);
    ctx.globalAlpha = a * 0.25; ctx.fillStyle = '#ffffff'; for (let y = (T * 900) % 12; y < H; y += 12) ctx.fillRect(0, y, W, 2);
    ctx.globalAlpha = a; ctx.font = `900 ${Math.round(150 * u)}px Montserrat, 'Noto Color Emoji'`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('⏪', W / 2, H * 0.42);
    ctx.globalAlpha = 1;
  }
  // the DAY counter (top left)
  const d = HUD.day(T);
  if (d) {
    const s = popS(d.age);
    const x = 40 * u, y = 34 * u, w = 330 * u, h = 132 * u;
    ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(s, s); ctx.translate(-w / 2, -h / 2);
    ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 22 * u; ctx.shadowOffsetY = 6 * u;
    ctx.fillStyle = d.rewind ? 'rgba(120,20,30,0.9)' : 'rgba(18,20,34,0.88)'; rr(ctx, 0, 0, w, h, 26 * u); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.lineWidth = 6 * u; ctx.strokeStyle = d.day === 100 ? '#ffd23f' : '#ffffff'; rr(ctx, 0, 0, w, h, 26 * u); ctx.stroke();
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    ctx.font = `900 ${Math.round(34 * u)}px Montserrat`; ctx.fillStyle = '#ffd23f'; ctx.fillText('DAY', 26 * u, 52 * u);
    ctx.font = `900 ${Math.round(78 * u)}px Montserrat`; ctx.fillStyle = '#ffffff'; ctx.fillText(String(d.day), 24 * u, 112 * u);
    const nw = ctx.measureText(String(d.day)).width;
    ctx.font = `800 ${Math.round(36 * u)}px Montserrat`; ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillText('/100', 30 * u + nw, 110 * u);
    // the progress bar
    const bx = 120 * u, by = 28 * u, bw = w - bx - 22 * u, bh = 22 * u;
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; rr(ctx, bx, by, bw, bh, bh / 2); ctx.fill();
    ctx.fillStyle = d.day === 100 ? '#ffd23f' : '#3ecf8e'; rr(ctx, bx, by, Math.max(bh, bw * d.day / 100), bh, bh / 2); ctx.fill();
    ctx.restore();
  }
  // the ISLAND counter (top right)
  const b = HUD.blocks(T);
  if (b) {
    const k = b.from != null ? easeOutQ(Math.min(1, b.age / 1.2)) : 1;
    const n = Math.round(b.from != null ? b.from + (b.n - b.from) * k : b.n);
    const s = b.from != null ? popS(b.age) : 1;
    const txt = n.toLocaleString('en-US');
    ctx.font = `900 ${Math.round(64 * u)}px Montserrat`;
    const tw = ctx.measureText(txt).width, w = tw + 170 * u, h = 132 * u, x = W - 40 * u - w, y = 34 * u;
    ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(s, s); ctx.translate(-w / 2, -h / 2);
    ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 22 * u; ctx.shadowOffsetY = 6 * u;
    ctx.fillStyle = 'rgba(18,20,34,0.88)'; rr(ctx, 0, 0, w, h, 26 * u); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.lineWidth = 6 * u; ctx.strokeStyle = '#6ccf4f'; rr(ctx, 0, 0, w, h, 26 * u); ctx.stroke();
    blockIcon(ctx, 66 * u, 70 * u, 74 * u);
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    ctx.font = `900 ${Math.round(26 * u)}px Montserrat`; ctx.fillStyle = '#6ccf4f'; ctx.fillText('ISLAND', 126 * u, 44 * u);
    ctx.font = `900 ${Math.round(64 * u)}px Montserrat`; ctx.fillStyle = '#ffffff'; ctx.fillText(txt, 124 * u, 108 * u);
    ctx.restore();
  }
  // banners: a big plate in the middle
  for (const [t0, t1, col, big, small] of HUD.banners) {
    if (T < t0 || T > t1) continue;
    const a = Math.min(1, (T - t0) / 0.12, (t1 - T) / 0.2), s = popS(T - t0);
    ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, H * 0.36); ctx.scale(s, s); ctx.rotate(-0.03);
    ctx.font = `900 ${Math.round(124 * u)}px Montserrat, 'Noto Color Emoji'`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const tw = ctx.measureText(big).width;
    ctx.fillStyle = 'rgba(18,20,34,0.9)'; rr(ctx, -tw / 2 - 50 * u, -100 * u, tw + 100 * u, small ? 250 * u : 200 * u, 30 * u); ctx.fill();
    ctx.lineWidth = 8 * u; ctx.strokeStyle = col; rr(ctx, -tw / 2 - 50 * u, -100 * u, tw + 100 * u, small ? 250 * u : 200 * u, 30 * u); ctx.stroke();
    ctx.lineJoin = 'round'; ctx.lineWidth = 16 * u; ctx.strokeStyle = '#1b1530'; ctx.strokeText(big, 0, 0); ctx.fillStyle = col; ctx.fillText(big, 0, 0);
    if (small) { ctx.font = `900 ${Math.round(44 * u)}px Montserrat`; ctx.fillStyle = '#ffffff'; ctx.fillText(small, 0, 98 * u); }
    ctx.restore();
  }
  // the title
  const [ti0, ti1] = HUD.title;
  if (T > ti0 - 0.05 && T < ti1 + 0.05) {
    const a = Math.min(1, (T - ti0) / 0.3, (ti1 - T) / 0.25);
    ctx.save(); ctx.globalAlpha = Math.max(0, a);
    const g = ctx.createLinearGradient(0, H * 0.2, 0, H * 0.8); g.addColorStop(0, 'rgba(10,12,30,0)'); g.addColorStop(0.5, 'rgba(10,12,30,0.55)'); g.addColorStop(1, 'rgba(10,12,30,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const k = Math.min(1, (T - ti0) / 0.45), s = 0.86 + 0.14 * (1 - Math.pow(1 - k, 3));
    ctx.translate(W / 2, H * 0.47); ctx.scale(s, s); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `800 ${Math.round(46 * u)}px Montserrat`; ctx.fillStyle = '#ffd23f'; ctx.fillText('IN THIS TOWN', 0, -150 * u);
    ctx.lineJoin = 'round';
    const l1 = 'I SURVIVED 100 DAYS', l2 = 'ON A FLOATING ISLAND';
    ctx.font = `900 ${Math.round(128 * u)}px Montserrat`; ctx.lineWidth = 20 * u; ctx.strokeStyle = '#1b1530';
    ctx.strokeText(l1, 0, -40 * u); ctx.fillStyle = '#ffffff'; ctx.fillText(l1, 0, -40 * u);
    ctx.font = `900 ${Math.round(96 * u)}px Montserrat`; ctx.lineWidth = 16 * u;
    ctx.strokeText(l2, 0, 80 * u); ctx.fillStyle = '#6ccf4f'; ctx.fillText(l2, 0, 80 * u);
    ctx.restore();
  }
  ctx.restore();
}
const easeOutQ = (k) => 1 - Math.pow(1 - k, 3);
const easeOutQ2 = (k) => 1 - Math.pow(1 - k, 2);
const easeInOutC = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
