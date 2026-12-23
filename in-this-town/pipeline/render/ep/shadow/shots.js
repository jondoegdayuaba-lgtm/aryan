// Shot list for "In This Town - The Shadow Dance" (Part 32). Bright Roblox style, cuts every 1–3 s, label chips and a
// location pin (📍) in the "X = Y" format. In this town your shadow does whatever you secretly want to do: the smiling
// teacher's shadow screams into a pillow, Dad's shadow lives in the fridge, the dog-loving mailman's shadow climbs the
// wall. I'm the quiet kid who never dances, but my shadow never stops; it signs me up for the talent show, I freeze in
// the spotlight, and my giant shadow dances on the curtain until I finally dance with it.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeTown, makeSchool, makeHome, makeShow, WALLZ, WALKZ, WALKY, HOOK, GATE, CLASS, FRONTZ, BACKZ, DESK_TOP, SEAT_TOP, DESKS, MYDESK, TYDESK, PRATTP,
  CAF, LINEZ, HALL, BOARD, AUD, STAGEY, STAGEZ, CURTZ, SPOT, rowY, rowZ, SEATX, KIT, FRIDGE, DTABLE } from './sets.js';

export const makers = { town: () => makeTown(), school: () => makeSchool(), home: () => makeHome(), show: () => makeShow() };
export const captionStyle = { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.35,
  emoji: { shadow: '👤', "shadow's": '👤', secretly: '🤫', smiles: '😊', screams: '😱', screaming: '😤', pillow: '😤', diet: '🥗', fridge: '🍗',
    mailman: '📬', dogs: '🐶', quiet: '🤐', hand: '✋', dance: '🕺', danced: '🕺', ever: '😐', time: '🕺', class: '🏫', lunch: '🍕', spelling: '📝',
    test: '📝', worm: '🐛', dude: '😏', everybody: '👀', talent: '⭐', signed: '✍️', see: '😎', spotlight: '🔦', froze: '🥶', ready: '🎤',
    hundred: '👀', sound: '🦗', legs: '🦵', curtain: '🎭', big: '💥', wild: '🤪', ridiculous: '🤪', clapped: '👏', foot: '🦶', arm: '💪',
    "tyler's": '😏', notice: '🙄', win: '🎗️', rubber: '🐔', chickens: '🐔', won: '🏆', same: '🤝', "pratt's": '😊' } };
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
    C.fov = fov; C.near = 0.3; C.far = 3000; C.updateProjectionMatrix();
  };
  const kick = (T, t0, amp, dur = 0.5) => { const a = T - t0; return a < 0 || a > dur ? 0 : amp * (1 - a / dur) ** 2; };
  const shots = [];
  const add = (start, set, fx, run, extra = {}) => shots.push({ start, set, fx, run, ...extra });
  const DAY = { exposure: 1.02, bloom: [0.35, 0.5, 0.86], vignette: 0.2, sat: 1.2 };
  const SCHOOL = { exposure: 1.04, bloom: [0.32, 0.5, 0.86], vignette: 0.24, sat: 1.15 };
  const HOME = { exposure: 1.02, bloom: [0.4, 0.5, 0.84], vignette: 0.3, sat: 1.15 };
  const SHOW = { exposure: 1.02, bloom: [0.42, 0.5, 0.88], vignette: 0.38, sat: 1.18 };
  const DARK = { exposure: 1.0, bloom: [0.5, 0.5, 0.8], vignette: 0.45, sat: 1.1 };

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
  const DOWN = (x = {}) => ({ armR: [0.05, 0, -0.06], armL: [0.05, 0, 0.06], ...x });
  const CHEER = (T, ph = 0, x = {}) => ({ armR: [-2.7 + Math.sin(T * 9 + ph) * 0.2, 0, -0.35], armL: [-2.7 + Math.sin(T * 9 + ph + 1) * 0.2, 0, 0.35], bob: Math.abs(Math.sin(T * 7 + ph)) * 0.3, ...x });
  const CLAP = (T, ph = 0, x = {}) => { const c = Math.abs(Math.sin(T * 9 + ph)); return { armR: [-1.4, 0, 0.1 + 0.45 * c], armL: [-1.4, 0, -0.1 - 0.45 * c], ...x }; };
  const HIPS = (x = {}) => ({ armR: [-0.35, 0, -0.75], armL: [-0.35, 0, 0.75], ...x });
  const CROSS = (x = {}) => ({ armR: [-1.25, 0, 0.62], armL: [-1.25, 0, -0.62], ...x });
  const HANDUP = (T, k = 1, x = {}) => ({ armR: [lerp(0.05, -0.15, k), 0, lerp(-0.06, -2.85, k) + 0.12 * k * Math.sin(T * 10)], ...x });
  const head = (S, c, dy = 0) => { const h = S.headAt(c); return [h[0], h[1] + dy, h[2]]; };

  // ---------- the dance (120 bpm; the beat lines up with the music, which starts when my shadow starts on the curtain) ----------
  const tD0 = w('l13', 9);
  const beat = (T) => (T - tD0) * 2;
  const fr = (x) => x - Math.floor(x);
  const mod = (a, n) => ((a % n) + n) % n;
  const snap = (b, k = 0.14) => easeOut(clamp(fr(b) / k));
  const BOUNCE = (b, x = {}) => { const s = Math.sin(Math.PI * b); return { bob: 0.3 * Math.abs(s), armR: [0, 0, -0.35 - 0.25 * s], armL: [0, 0, 0.35 - 0.25 * s], tilt: 0.06 * s, ...x }; };
  const DISCO = (b, x = {}) => {
    const a = 0.5 + 0.5 * Math.cos(Math.PI * b), q = a * a * (3 - 2 * a);
    return { armR: [-0.15, 0, lerp(0.55, -2.55, q)], armL: [-0.3, 0, 0.8], tilt: 0.14 * (q - 0.5), bob: 0.25 * Math.abs(Math.sin(Math.PI * b)), legR: [0, 0, -0.18 * q], head: [0, 0, -0.18 * (q - 0.5)], ...x };
  };
  const ROBOT_P = [
    { armR: [0, 0, -1.57], armL: [0, 0, 1.57], head: [0, 0, 0] },
    { armR: [0, 0, -1.57], armL: [0, 0, 0.15], head: [0, 0, 0.35] },
    { armR: [0, 0, -2.9], armL: [0, 0, 1.57], head: [0, 0, -0.35] },
    { armR: [0, 0, -0.15], armL: [0, 0, 2.9], head: [0, 0, 0.2] },
  ];
  const ROBOT = (b, x = {}) => { const i = mod(Math.floor(b), 4), p = ROBOT_P[i], q = ROBOT_P[mod(i - 1, 4)], k = snap(b, 0.12);
    const L = (A, B) => A.map((v, j) => lerp(B[j], v, k));
    return { armR: L(p.armR, q.armR), armL: L(p.armL, q.armL), head: L(p.head, q.head), bob: 0.08 * (1 - k), ...x }; };
  const FLOSS = (b, x = {}) => { const s = Math.sin(Math.PI * b); return { armR: [0.2, 0, 0.85 * s], armL: [-0.2, 0, 0.85 * s], tilt: -0.2 * s, bob: 0.1 * Math.abs(s), ...x }; };
  const STAR = (k = 1, x = {}) => ({ armR: [0, 0, -2.5 * k], armL: [0, 0, 2.5 * k], legR: [0, 0, -0.5 * k], legL: [0, 0, 0.5 * k], bob: 0.9 * k, ...x });
  const VUP = (x = {}) => ({ armR: [0, 0, -2.75], armL: [0, 0, 2.75], legR: [0, 0, -0.32], legL: [0, 0, 0.05], tilt: 0.12, ...x });
  const CHICKEN = (T, x = {}) => { const f = Math.abs(Math.sin(T * 13)); return { armR: [-0.4, 0, -0.25 - 0.75 * f], armL: [-0.4, 0, 0.25 + 0.75 * f], lean: 0.25, bob: 0.2 * Math.abs(Math.sin(T * 6.5)), head: [0, 0, 0.2 * Math.sin(T * 13)], legR: [0, 0, -0.25], legL: [0, 0, 0.25], ...x }; };
  const SURF = (T, x = {}) => ({ armR: [-0.25, 0, -1.15 + 0.12 * Math.sin(T * 3)], armL: [-0.25, 0, 1.15 - 0.12 * Math.sin(T * 3)], legL: [0, 0, 0.32], legR: [0, 0, -0.32], tilt: 0.1 * Math.sin(T * 2.2), bob: -0.25, ...x });
  const GUITAR = (T, b, x = {}) => ({ armL: [-0.5, 0, 1.25], armR: [-0.4, 0, 0.3 + 0.42 * Math.abs(Math.sin(T * 14))], legL: [0, 0, 0.38], legR: [0, 0, -0.38], head: [0, 0, 0.3 * Math.sin(Math.PI * b * 2)], tilt: -0.12, bob: 0.15 * Math.abs(Math.sin(Math.PI * b)), ...x });
  const CLIMB = (T, x = {}) => { const s = Math.sin(T * 11); return { armR: [0, 0, -2.6 - 0.35 * s], armL: [0, 0, 2.6 - 0.35 * s], legR: [0, 0, -0.1 - 0.4 * Math.max(0, s)], legL: [0, 0, 0.1 + 0.4 * Math.max(0, -s)], head: [0, 0, 0.15 * s], ...x }; };
  const PILLOW = (T, k = 1, x = {}) => ({ armR: [-2.05, 0, 0.2], armL: [-2.05, 0, -0.2], lean: 0.35 + 0.07 * Math.sin(T * 31) * k, head: [0.25, 0, 0.05 * Math.sin(T * 27) * k], bob: 0.05 * Math.sin(T * 37) * k, ...x });
  const SHRUG = (x = {}) => ({ armR: [-0.5, 0, -0.95], armL: [-0.5, 0, 0.95], head: [0, 0, 0.18], ...x });
  // the worm: lying face down along the wall (head to +x), a wave running down the body
  const worm = (S, h, T, x, y, s, wallFn) => { const k = Math.sin(T * 9);
    wallFn(h, x, s, { face: Math.PI / 2, roll: -Math.PI / 2, lift: y + (0.55 + 0.35 * Math.max(0, k)) * s * 0.72, slide: 0 });
    h.pose({ lean: 0.45 * k, armR: [-2.6 + 0.4 * k, 0, 0], armL: [-2.6 + 0.4 * k, 0, 0], legR: [0.35 * k, 0, 0], legL: [0.35 * k, 0, 0] }); };
  // the headspin: upside down on the head, spinning; height H (in units) of the person
  const headspin = (S, h, T, x, s, H, wallFn) => { const a = Math.sin(T * 16);
    wallFn(h, x, s, { face: 0.55 * a, roll: Math.PI + 0.06 * a, lift: H * s * 0.97 });
    h.pose({ legL: [0, 0, 0.75 + 0.3 * a], legR: [0, 0, -0.75 + 0.3 * a], armR: [0, 0, -1.35], armL: [0, 0, 1.35] }); };

  // ---------- the classroom ----------
  const KIDDESK = [0, 1, 2, 3, 4, 5, 6, 7, 9, 10];        // which desks the ten kids sit at (8, 11 empty)
  const kidSeat = (j) => { const [x, z] = DESKS[KIDDESK[j]]; return [CLASS[0] + x, CLASS[1] + z + 1.9]; };
  const MYSEAT = [CLASS[0] + MYDESK[0], CLASS[1] + MYDESK[1] + 1.9], TYSEAT = [CLASS[0] + TYDESK[0], CLASS[1] + TYDESK[1] + 1.9];
  const KFACES = ['neutral', 'smile', 'neutral', 'tired', 'smile', 'neutral', 'happy', 'neutral', 'smile', 'tired'];
  // mood: 'write' | 'hands' (all hands up) | 'turn' (turned round to stare at the back wall) | 'look' (looking at the board)
  const classKids = (S, T, mood = 'look', only = null) => S.kids.forEach((c, j) => {
    if (only && !only.includes(j)) return;
    const [x, z] = kidSeat(j), y = seatY(SEAT_TOP, c.o.scale ?? 1);
    if (mood === 'write') S.put(c, x, z, N, SIT({ armR: [-1.15 + 0.06 * Math.sin(T * 20 + j), 0, 0.2], armL: [-1.1, 0, -0.15], head: [0.3, 0, 0] }), KFACES[j], y);
    else if (mood === 'hands') S.put(c, x, z, N, SIT(HANDUP(T + j, 1, { bob: 0.12 * Math.abs(Math.sin(T * 8 + j)) })), j % 3 ? 'happy' : 'determined', y);
    else if (mood === 'turn') S.put(c, x, z, face(x, z, MYSEAT[0], BACKZ) * 0.85 + N * 0.15, SIT({ armR: [-0.9, 0, 0.5], armL: [-0.9, 0, -0.5], head: [-0.15, 0, 0] }), ['gasp', 'shock', 'starry', 'gasp', 'laugh'][j % 5], y);
    else S.put(c, x, z, N, SIT(), KFACES[j], y);
  });
  const meAtDesk = (S, T, pose = {}, faceName = 'neutral') => S.put(S.me, MYSEAT[0], MYSEAT[1], N, SIT(pose), faceName, seatY(SEAT_TOP, 0.72));
  const tylerAtDesk = (S, T, pose = {}, faceName = 'smirk', ry = N) => S.put(S.tyler, TYSEAT[0], TYSEAT[1], ry, SIT(pose), faceName, seatY(SEAT_TOP, 0.74));
  const WRITE = (T, x = {}) => ({ armR: [-1.15 + 0.07 * Math.sin(T * 22), 0, 0.22], armL: [-1.1, 0, -0.15], head: [0.32, 0, 0], ...x });
  // my shadow on the back wall (it faces out of the wall, toward the room): s is its size against me
  const myBack = (S, x = MYSEAT[0] - 1.6, s = 1.15, o = {}) => S.onBack(S.shMe, x, s, o);
  const sitShade = (h, pose = {}) => h.pose(SIT(pose));

  // ======================= THE RULE =======================
  const RULE = 'YOUR SHADOW = WHAT YOU SECRETLY WANT 👤';
  // 1. "In this town, your shadow does whatever...": a man in a suit walks to work; at "shadow", his shadow pops onto a skateboard
  const tBoard = w('l01', 4);
  add(0, 'town', DAY, (T, t, u, S, C) => {
    S.reset();
    const bx = 20 - 2.1 * T; S.light(bx, -10);
    S.put(S.biz, bx, WALKZ, W, walkP(T, 7, 0.5, { armL: [0.05, 0, 0.1] }), 'serious', WALKY); S.brief.visible = true;
    if (T < tBoard) { S.onWall(S.shBiz, bx - 1.9, 1.05, { face: W }).pose(walkP(T, 7, 0.5, { armL: [0.05, 0, 0.1] })); S.shBrief.visible = true; }
    else {
      const a = T - tBoard, hop = kick(T, tBoard, 1, 0.35);
      S.shBoard.position.set(0, -0.62, 0); S.shBoard.rotation.set(0, 0, 0);
      S.onWall(S.shBiz, bx - 1.9 - 1.6 * a * a - 1.0 * a, 1.05, { lift: 0.62 * 1.05 + 1.6 * hop * (1 - hop) * 4 * 0.25 }).pose(SURF(T));
      S.shBoard.visible = true; S.shBrief.visible = true;
      S.puff([bx - 1.9, 1.0, WALLZ + 0.6], T, tBoard, { cnt: 7, dur: 0.5, size: 1.2, spread: 1.6, color: 0xffffff, op: 0.6, seed: 2 });
    }
    S.put(S.a0, bx + 9, WALKZ + 0.8, W, walkP(T, 7, 0.5), 'neutral', WALKY);
    cam(C, T, u, [bx + 0.6, 5.3, 5.5], [bx - 0.6, 5.3, 5.0], [bx - 1.2, 4.6, WALLZ], null, 46, 0.02);
  }, { chip: RULE });
  // 2. "...whatever you secretly...": a sweet granny with a cane; her shadow throws a karate high kick
  add(w('l01', 6) - 0.06, 'town', DAY, (T, t, u, S, C) => {
    S.reset();
    const gx = HOOK.granny + 1.0 - 0.7 * t; S.light(gx, -10);
    S.put(S.granny, gx, WALKZ, W, walkP(T, 4.5, 0.3, { armR: [-0.45, 0, 0.05], lean: 0.12 }), 'sweet', WALKY); S.cane.visible = true;
    const t0 = w('l01', 6) + 0.05, k = easeOut(clamp((T - t0) / 0.16));
    S.onWall(S.shGranny, gx - 2.9, 1.05, { face: W, lift: 0.25 * k }).pose({ legR: [-1.85 * k, 0, 0], legL: [0.25 * k, 0, 0], armR: [lerp(-0.3, -1.55, k), 0, 0], armL: [lerp(0.05, 0.7, k), 0, 0], lean: -0.15 * k });
    if (T > t0) S.word('HI-YAH!', [gx - 3.9, 7.9, WALLZ + 1], T, t0, { size: 1.2, dur: 0.8 });
    cam(C, T, u, [gx - 1.4, 5.0, 6.2], [gx - 1.9, 5.0, 5.4], [gx - 2.2, 4.3, WALLZ], null, 48, 0.02);
  }, { chip: RULE });
  // 3. "...want to do.": the crossing guard holds up his STOP sign, dead serious; his shadow shreds it like a guitar
  add(w('l01', 9) - 0.06, 'town', DAY, (T, t, u, S, C) => {
    S.reset();
    const gx = HOOK.guard; S.light(gx, -10);
    S.put(S.guard, gx, WALKZ + 1.6, 0, { armR: [-1.35, 0, -0.05], armL: [0.05, 0, 0.08] }, 'serious', WALKY); S.stop.visible = true;
    S.onWall(S.shGuard, gx - 2.4, 1.08).pose(GUITAR(T, beat(T))); S.shGuitar.visible = true;
    if (T > w('l01', 10)) S.word('STRUM!', [gx - 4.2, 7.8, WALLZ + 1], T, w('l01', 10), { size: 1.3, dur: 0.9 });
    S.put(S.k0, gx + 3.5, 2.2, W, walkP(T, 8, 0.5), 'happy', 0); S.put(S.k1, gx + 5.2, 3.4, W, walkP(T + 0.3, 8, 0.5), 'smile', 0);
    cam(C, T, u, [gx + 0.4, 5.2, 9.5], [gx + 0.1, 5.2, 8.4], [gx - 1.4, 4.8, WALLZ], null, 48, 0.02);
  }, { chip: RULE });

  // ======================= MRS. PRATT =======================
  // 4. "My teacher, Mrs. Pratt, smiles all day long.": all smiles at the front of the class; her shadow, for now, just smiles too
  const prattAt = (S, T, pose = {}, faceName = 'hugeGrin', ry = 0.35) => S.put(S.pratt, CLASS[0] + PRATTP[0], CLASS[1] + PRATTP[1], ry, pose, faceName);
  add(ls('l02') - 0.5, 'school', SCHOOL, (T, t, u, S, C) => {
    S.reset();
    const wave = { armR: [-0.3, 0, -2.5 + 0.35 * Math.sin(T * 9)], armL: [-0.2, 0, 0.1] };
    prattAt(S, T, wave, T > w('l02', 4) ? 'hugeGrin' : 'smile');
    S.onFront(S.shPratt, PRATTP[0] - 4.2, 1.06).pose(wave);
    classKids(S, T, 'look', [1, 4, 5]);
    cam(C, T, u, [-10.5, 6.9, 3.5], [-11.2, 6.9, 1.5], [-14.4, 5.8, FRONTZ], null, 48, 0.015);
  }, { chip: 'MRS. PRATT = ALWAYS SMILING 😊', hud: pin('MY SCHOOL', ls('l02')) });
  // 5. "Wonderful work, everyone!": close on her big smile
  add(ls('p1') - 0.2, 'school', SCHOOL, (T, t, u, S, C) => {
    S.reset();
    prattAt(S, T, { armR: [-1.25, 0, 0.55], armL: [-1.25, 0, -0.55], bob: 0.05 * Math.abs(Math.sin(T * 6)) }, talk(T, 'p1', 'laugh', 'hugeGrin'), 0.25);
    S.onFront(S.shPratt, PRATTP[0] - 4.2, 1.06).pose({ armR: [-1.25, 0, 0.55], armL: [-1.25, 0, -0.55] });
    const h = head(S, S.pratt);
    cam(C, T, u, [h[0] + 2.6, h[1] + 0.2, h[2] + 7.0], [h[0] + 2.2, h[1] + 0.1, h[2] + 6.0], [h[0] + 0.2, h[1] - 0.4, h[2]], null, 42, 0.01);
  }, { chip: 'MRS. PRATT 😊' });
  // 6. "Her shadow screams into a pillow.": wider; she smiles at the class while her shadow, beside her, screams into a pillow
  const prattScream = (S, T, t0) => {
    S.onFront(S.shPratt, PRATTP[0] - 4.6, 1.08, { face: Math.PI / 2 }).pose(PILLOW(T, T > t0 ? 1 : 0.3)); S.shPillow.visible = true;
  };
  add(ls('l03'), 'school', SCHOOL, (T, t, u, S, C) => {
    S.reset();
    prattAt(S, T, { armR: [-1.25, 0, 0.55], armL: [-1.25, 0, -0.55] }, 'hugeGrin', 0.3);
    prattScream(S, T, w('l03', 2));
    if (T > w('l03', 2)) { S.word('MMMRRGH!', [CLASS[0] + PRATTP[0] - 3.3, 9.6, FRONTZ + 0.8], T, w('l03', 2), { size: 1.4, dur: 0.7 });
      S.word('MMMMRRRGH!!', [CLASS[0] + PRATTP[0] - 5.0, 10.6, FRONTZ + 0.8], T, w('l03', 5), { size: 1.5, dur: 0.9 }); }
    classKids(S, T, 'look', [1, 4, 5]);
    cam(C, T, u, [-13.2, 6.9, 2.0], [-13.6, 7.0, 0.4], [-15.0, 5.7, FRONTZ], null, 50, 0.015);
  }, { chip: 'HER SHADOW = SCREAMING INTO A PILLOW 😤' });

  // ======================= DAD =======================
  // 7. "My dad says he's on a diet.": sad salad, one carrot
  const DADSEAT = [KIT[0] + DTABLE[0], KIT[1] + DTABLE[1] - 3.6];
  add(ls('l04') - 0.25, 'home', HOME, (T, t, u, S, C) => {
    S.reset();
    const poke = Math.sin(T * 5);
    S.put(S.dad, DADSEAT[0], DADSEAT[1], 0, SIT({ armR: [-1.0 + 0.15 * poke, 0, 0.05], armL: [-0.7, 0, -0.1], head: [0.15, 0, 0] }), T > w('l04', 6) ? 'tired' : 'tiredTalk', seatY(2.05, 1.04));
    S.fork.visible = true; S.carrot.visible = true;
    const h = head(S, S.dad);
    cam(C, T, u, [h[0] + 2.4, h[1] + 2.4, h[2] + 11.5], [h[0] + 1.8, h[1] + 2.0, h[2] + 10.0], [h[0], h[1] - 1.4, h[2] + 1.2], null, 44, 0.01);
  }, { chip: 'DAD = ON A DIET 🥗', hud: pin('MY HOUSE', ls('l04')) });
  // 8. "His shadow lives in the fridge.": the fridge opens by itself; inside, on the back wall, his little shadow is having a feast
  add(w('l04', 7) - 0.1, 'home', { ...HOME, bloom: [0.22, 0.4, 0.93], exposure: 0.98 }, (T, t, u, S, C) => {
    S.reset();
    const tOpen = w('l04', 8), k = easeOut(smooth(tOpen, tOpen + 0.5, T));
    S.fridge.open(k);
    const tLook = w('l04', 12) + 0.05, look = T > tLook && T < tLook + 0.7;
    const bite = look ? 0 : Math.max(0, Math.sin(T * 9));
    S.inFridge(S.shDad, 0.1, 5.92, 0.4, { face: look ? 0.25 : Math.PI / 2 }).pose(SIT({ armR: [-1.2 - 0.9 * bite, 0, 0.1], armL: [-0.9 - 0.6 * Math.max(0, -Math.sin(T * 9)), 0, -0.1], head: [-0.1 * bite, 0, 0] }));
    S.shStick.visible = true; S.shStick2.visible = true;
    const fz = FRIDGE[1] - 3.4;
    if (k > 0.5 && !look) S.word('CHOMP!', [FRIDGE[0] + 1.6, 8.0, FRIDGE[1] - 1.0], T, tOpen + 0.35, { size: 0.8, dur: 0.6 });
    if (look) S.word('GULP!', [FRIDGE[0] - 1.2, 8.2, FRIDGE[1] - 1.0], T, tLook, { size: 0.8, dur: 0.6 });
    if (T > tLook + 0.7) S.word('NOM NOM', [FRIDGE[0] + 1.4, 8.0, FRIDGE[1] - 1.0], T, tLook + 0.75, { size: 0.8, dur: 0.8 });
    cam(C, T, u, [FRIDGE[0] + 2.0, 7.6, FRIDGE[1] + 9.0], [FRIDGE[0] + 1.3, 7.3, FRIDGE[1] + 6.0], [FRIDGE[0] + 0.1, 6.5, fz], null, 44, 0.008);
  }, { chip: 'HIS SHADOW = LIVES IN THE FRIDGE 🍗' });

  // ======================= THE MAILMAN =======================
  const MX = GATE + 3.6, DGX = GATE + 0.8;
  const mailman = (S, T) => {
    S.put(S.mailman, MX, WALKZ + 0.3, W, { lean: 0.42, armR: [-1.05 + 0.25 * Math.sin(T * 8), 0, 0.15], armL: [0.1, 0, 0.15], head: [0.15, 0, 0] }, 'hugeGrin', WALKY);
    S.bag.visible = true; S.mail.visible = true;
    S.putPet(S.dog, DGX, WALKZ + 0.6, E, { wag: T * 16, beg: 0.6 + 0.4 * Math.abs(Math.sin(T * 5)), head: [0.2, 0, 0] }, 'happy', WALKY + 0.4 * Math.abs(Math.sin(T * 5)));
  };
  // 9. "And the mailman says he loves dogs.": he stops at the gate to love on a puppy
  add(ls('l05') - 0.2, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(GATE, -10);
    mailman(S, T);
    S.onWall(S.shMail, MX + 1.7, 1.05, { face: W }).pose({ lean: 0.42, armR: [-1.05 + 0.25 * Math.sin(T * 8), 0, 0.15], armL: [0.1, 0, 0.15] }); S.shBag.visible = true;
    if (T > w('l05', 6)) S.word('YIP!', [DGX - 0.6, 3.8, WALKZ + 1.2], T, w('l05', 6), { size: 0.9, dur: 0.6 });
    cam(C, T, u, [MX - 0.6, 4.6, 5.2], [MX - 0.3, 4.7, 4.2], [MX - 0.5, 3.4, WALKZ], null, 48, 0.012);
  }, { chip: 'THE MAILMAN = LOVES DOGS 🐶', hud: pin('MY STREET', ls('l05')) });
  // 10. "His shadow? Not so much.": wide; he's still petting it, but his shadow is scrambling up the wall to get away
  add(w('l05', 7) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(GATE, -10);
    mailman(S, T);
    const k = easeOut(smooth(w('l05', 7), w('l05', 9) + 0.2, T));
    S.onWall(S.shMail, MX + 3.0, 1.05, { lift: 2.1 * k + 0.12 * Math.abs(Math.sin(T * 11)) }).pose(CLIMB(T)); S.shBag.visible = true;
    if (T > w('l05', 9)) S.word('AAAH!', [MX + 4.6, 9.4, WALLZ + 1], T, w('l05', 9), { size: 1.3, dur: 1.0 });
    cam(C, T, u, [MX + 1.2, 5.6, 7.5], [MX + 1.4, 5.8, 6.4], [MX + 1.3, 4.6, WALLZ], null, 48, 0.015);
  }, { chip: 'HIS SHADOW = NOT SO MUCH 😱' });

  // ======================= ME =======================
  // 11. "Me? I'm the quiet kid.": the back corner of the class; head down; my shadow (for now) sits as still as me
  add(ls('l06') - 0.5, 'school', SCHOOL, (T, t, u, S, C) => {
    S.reset();
    meAtDesk(S, T, { armR: [-1.1, 0, 0.25], armL: [-1.05, 0, -0.2], head: [0.35, 0, 0] }, 'shy');
    sitShade(myBack(S), { armR: [-1.1, 0, 0.25], armL: [-1.05, 0, -0.2], head: [0.35, 0, 0] });
    tylerAtDesk(S, T, {}, 'neutral'); sitShade(S.onBack(S.shTyler, TYSEAT[0] - 1.6, 1.15));
    classKids(S, T, 'look', [5, 6, 7, 8, 9]);
    const h = head(S, S.me);
    cam(C, T, u, [h[0] - 2.6, h[1] + 1.4, h[2] - 7.5], [h[0] - 2.0, h[1] + 1.0, h[2] - 6.0], [h[0], h[1] - 0.6, h[2] + 0.5], null, 46, 0.01);
  }, { chip: 'ME = THE QUIET KID 🤐', hud: pin('MY CLASS', ls('l06')) });
  // 12. "I never raise my hand.": every hand in the class goes up. Not mine.
  add(w('l06', 5) - 0.1, 'school', SCHOOL, (T, t, u, S, C) => {
    S.reset();
    classKids(S, T, 'hands');
    meAtDesk(S, T, { armR: [-1.0, 0, 0.25], armL: [-1.0, 0, -0.2], head: [0.3, 0, 0], bob: -0.15 * smooth(w('l06', 7), w('l06', 9), T) }, 'nervous');
    tylerAtDesk(S, T, HANDUP(T, 1), 'grin');
    cam(C, T, u, [8.4, 7.6, -12.5], [8.8, 7.4, -11.5], [12.8, 4.0, 12.5], null, 32, 0.008);
  }, { chip: 'NEVER RAISE MY HAND ✋❌' });
  // 13. "I never dance.": lunch: kids dance around the table to somebody's speaker; I keep eating
  const LT = [CAF[0] - 6, CAF[1] + 1];       // the first lunch table; I sit on its near bench (z - 3.2), facing it
  add(w('l06', 10) - 0.1, 'school', SCHOOL, (T, t, u, S, C) => {
    S.reset(); S.light(CAF[0], 0, 60, 10);
    S.put(S.me, LT[0] + 1.2, LT[1] - 3.2, 0, SIT({ armR: [-1.2 + 0.12 * Math.sin(T * 7), 0, 0.1], armL: [-1.0, 0, -0.1] }), 'neutral', seatY(1.75, 0.72));
    const b = beat(T) * 1.1;
    S.put(S.k2, LT[0] - 3.0, LT[1] - 7.0, 0.3, DISCO(b), 'hugeGrin'); S.put(S.k3, LT[0] + 1.0, LT[1] - 8.2, -0.1, FLOSS(b + 0.5), 'laugh');
    S.put(S.k4, LT[0] + 5.0, LT[1] - 6.5, -0.4, BOUNCE(b, { armR: [-2.6, 0, -0.4], armL: [-2.6, 0, 0.4] }), 'happy');
    S.put(S.k5, LT[0] - 6.5, LT[1] - 5.6, 0.5, CHEER(T, 1), 'laugh');
    cam(C, T, u, [LT[0] + 2.0, 8.4, LT[1] + 9.5], [LT[0] + 1.8, 8.0, LT[1] + 8.2], [LT[0] + 0.4, 4.6, LT[1] - 5.0], null, 52, 0.012);
  }, { chip: 'NEVER DANCE 🕺❌' });
  // 14. "Ever.": close; dead-pan; a slow blink
  add(w('l06', 13) - 0.08, 'school', SCHOOL, (T, t, u, S, C) => {
    S.reset(); S.light(CAF[0], 0, 60, 10);
    const bl = T > w('l06', 13) + 0.45 && T < w('l06', 13) + 0.62;
    S.put(S.me, LT[0] + 1.2, LT[1] - 3.2, 0, SIT({ armR: [-1.1, 0, 0.1], armL: [-1.0, 0, -0.1] }), bl ? 'shut' : 'neutral', seatY(1.75, 0.72));
    const b = beat(T) * 1.1;
    S.put(S.k3, LT[0] + 1.0, LT[1] - 8.2, -0.1, FLOSS(b + 0.5), 'laugh'); S.put(S.k2, LT[0] - 3.0, LT[1] - 7.0, 0.3, DISCO(b), 'hugeGrin');
    const h = head(S, S.me);
    cam(C, T, u, [h[0] + 0.4, h[1] + 0.2, h[2] + 4.0], [h[0] + 0.3, h[1] + 0.15, h[2] + 3.3], [h[0], h[1] - 0.15, h[2]], null, 40, 0.006);
  }, { chip: 'EVER. 😐' });
  // 15. "But my shadow does. All. The. Time.": walking home along the wall, quiet as ever... my shadow, not so much
  add(ls('l07') - 0.08, 'town', DAY, (T, t, u, S, C) => {
    S.reset();
    const mx = -6 + 1.7 * t; S.light(mx, -10);
    S.put(S.me, mx, WALKZ + 0.4, E, walkP(T, 7.5, 0.4, { armR: [0.05, 0, -0.06], armL: [0.05, 0, 0.06] }), 'neutral', WALKY);
    const t1 = w('l07', 4), t2 = w('l07', 5) + 0.05, sx = mx - 2.0;
    let p;
    if (T < w('l07', 2)) p = walkP(T, 7.5, 0.4);
    else if (T < t1) p = DISCO(beat(T));
    else if (T < t2) p = STAR(1 - 0.3 * smooth(t1 + 0.12, t2, T));
    else p = VUP({ bob: 0.4 * kick(T, t2, 1, 0.4) });
    S.onWall(S.shMe, sx, 1.08, { face: T < w('l07', 2) ? E : 0 }).pose(p);
    if (T > t1) S.stars([sx, 6.8, WALLZ + 0.5], T, t1, { cnt: 8, spread: 3.0, size: 0.5, dur: 0.5, seed: 4 });
    if (T > t2) S.stars([sx, 7.4, WALLZ + 0.5], T, t2, { cnt: 10, spread: 3.4, size: 0.6, dur: 0.6, seed: 6 });
    cam(C, T, u, [mx - 0.8, 4.9, 5.2], [mx - 0.2, 4.9, 4.6], [mx - 1.2, 4.1, WALLZ], null, 46, 0.015);
  }, { chip: 'MY SHADOW = DANCES ALL THE TIME 🕺' });

  // ======================= EVERYWHERE =======================
  // 16. "In class.": I write; my shadow does the robot on the back wall
  add(ls('l08') - 0.15, 'school', SCHOOL, (T, t, u, S, C) => {
    S.reset();
    meAtDesk(S, T, WRITE(T), 'neutral'); S.myPencil.visible = true;
    myBack(S).pose(ROBOT(beat(T)));
    tylerAtDesk(S, T, WRITE(T + 1), 'neutral'); sitShade(S.onBack(S.shTyler, TYSEAT[0] - 1.6, 1.15), WRITE(T + 1));
    classKids(S, T, 'write', [7, 8, 9]);
    cam(C, T, u, [9.6, 7.0, 3.6], [9.9, 7.0, 4.6], [12.6, 5.6, BACKZ], null, 48, 0.012);
  }, { chip: 'IN CLASS 🤖' });
  // 17. "In the lunch line.": me with my tray, in line; my shadow flosses on the wall behind
  add(w('l08', 2) - 0.08, 'school', SCHOOL, (T, t, u, S, C) => {
    S.reset(); S.light(CAF[0] + 4, 0, 60, 10);
    const mx = CAF[0] + 5.5;
    S.put(S.me, mx, LINEZ, E, { armR: [-1.35, 0, 0.15], armL: [-1.35, 0, -0.15] }, 'neutral'); S.myTray.visible = true;
    S.onCaf(S.shMe, mx - CAF[0] - 2.6, 1.12).pose(FLOSS(beat(T)));
    [8.5, 11.2, 13.8].forEach((dx, j) => { const c = S.kids[j]; S.put(c, CAF[0] + dx, LINEZ + 0.2 * j, E, { armR: [-1.35, 0, 0.15], armL: [-1.35, 0, -0.15] }, 'neutral'); S.kidTrays[j].visible = true; });
    S.onCaf(S.shK0, 8.5 - 2.6, 1.1, { face: E }).pose({ armR: [-1.35, 0, 0.15], armL: [-1.35, 0, -0.15] }); S.shKTrays[0].visible = true;
    S.put(S.lady, CAF[0] + 17, -13.4, 0, { armR: [-1.2, 0, 0.3] }, 'smile');
    cam(C, T, u, [mx - 0.8, 5.3, -1.2], [mx - 0.4, 5.3, -2.0], [mx - 0.9, 4.6, -14.7], null, 48, 0.012);
  }, { chip: 'IN THE LUNCH LINE 🍕' });
  // 18. "In the middle of the spelling test.": total silence... my shadow does the worm along the back wall
  add(w('l08', 6) - 0.08, 'school', SCHOOL, (T, t, u, S, C) => {
    S.reset(); S.board('test'); S.testPaper.visible = true;
    meAtDesk(S, T, WRITE(T), 'determined'); S.myPencil.visible = true;
    worm(S, S.shMe, T, 12.4 + 2.2 * (T - w('l08', 6)), 4.7, 1.35, (h, x, s, o) => S.onBack(h, x, s, o));
    tylerAtDesk(S, T, WRITE(T + 1), 'neutral'); sitShade(S.onBack(S.shTyler, TYSEAT[0] - 1.6, 1.15), WRITE(T + 1));
    classKids(S, T, 'write');
    cam(C, T, u, [11.8, 5.0, 4.6], [11.9, 5.0, 5.6], [13.0, 4.6, BACKZ], null, 52, 0.01);
  }, { chip: 'IN THE SPELLING TEST 📝' });
  // 19. "Dude, your shadow's doing the worm again!": Tyler turns round in his seat and points
  add(ls('t0') - 0.25, 'school', SCHOOL, (T, t, u, S, C) => {
    S.reset(); S.board('test'); S.testPaper.visible = true;
    tylerAtDesk(S, T, SIT({ armR: [0.35, 0, -1.45 + 0.1 * Math.sin(T * 12)], armL: [-0.8, 0, 0.2], head: [0, 0, 0.08 * Math.sin(T * 14)] }), talk(T, 't0', 'laugh', 'grin'), N + 0.56);
    worm(S, S.shMe, T, 9.4 + 1.5 * (T - ls('t0')), 4.1, 1.35, (h, x, s, o) => S.onBack(h, x, s, o));
    meAtDesk(S, T, WRITE(T), 'determined');
    cam(C, T, u, [3.4, 4.7, 7.2], [3.7, 4.6, 7.9], [7.0, 3.3, BACKZ - 1.5], null, 52, 0.01);
  }, { chip: 'TYLER 😏' });
  // 20. "Everybody could see what I wanted.": from the back wall: the whole class turned round in their seats, staring
  add(ls('l09') - 0.3, 'school', SCHOOL, (T, t, u, S, C) => {
    S.reset(); S.board('test'); S.testPaper.visible = true;
    classKids(S, T, 'turn');
    S.put(S.pratt, CLASS[0] - 6, CLASS[1] - 12.6, 0, { armR: [-2.1, 0, 0.5], armL: [-2.1, 0, -0.5] }, 'gasp');
    tylerAtDesk(S, T, SIT({ armR: [-1.4, 0, -0.6] }), 'laugh', 0.4);
    meAtDesk(S, T, WRITE(T), 'determined');
    cam(C, T, u, [12.0, 7.4, 15.6], [11.6, 7.3, 15.0], [3.0, 4.6, -6.0], null, 52, 0.01);
  }, { chip: 'EVERYBODY COULD SEE IT 👀' });
  // 21. "Everybody except me.": I'm still writing. Behind me, my shadow stops, hands on hips, and looks at me
  add(w('l09', 6) - 0.08, 'school', SCHOOL, (T, t, u, S, C) => {
    S.reset(); S.board('test'); S.testPaper.visible = true;
    const tUp = w('l09', 8) + 0.1;
    meAtDesk(S, T, T < tUp ? WRITE(T) : { armR: [-1.1, 0, 0.2], armL: [-1.1, 0, -0.15], head: [-0.05, 0, 0.12] }, T < tUp ? 'determined' : 'nervous');
    S.myPencil.visible = true;
    myBack(S, MYSEAT[0] + 1.9, 1.15, { face: -0.55 }).pose(HIPS({ head: [0.25, 0, 0.12 * Math.sin(T * 5)] }));
    if (T > tUp) S.word('?!', [MYSEAT[0] + 0.3, 6.8, MYSEAT[1] - 0.5], T, tUp, { size: 0.9, dur: 0.8 });
    const h = head(S, S.me);
    cam(C, T, u, [h[0] - 1.4, h[1] + 0.9, h[2] - 7.0], [h[0] - 1.0, h[1] + 0.7, h[2] - 5.8], [h[0] + 0.6, h[1] + 0.4, h[2] + 2.0], null, 46, 0.008);
  }, { chip: 'EXCEPT ME 🤷' });

  // ======================= THE SIGN-UP =======================
  // 22. "So when the school talent show came...": the poster in the hall; kids crowd past
  add(ls('l10') - 0.25, 'school', SCHOOL, (T, t, u, S, C) => {
    S.reset(); S.light(HALL[0], 0, 60, 10);
    S.put(S.k6, BOARD[0] - 7 + 2.6 * t, -2.4, E, walkP(T, 8, 0.5), 'happy'); S.put(S.k7, BOARD[0] + 6 - 2.2 * t, -1.2, W, walkP(T + 0.2, 8, 0.5), 'smile');
    S.put(S.penny, BOARD[0] - 3.4, -4.4, N, { armR: [-1.6, 0, -0.3] }, 'starry');
    cam(C, T, u, [BOARD[0] - 1.6, 7.0, 4.5], [BOARD[0] - 2.4, 7.4, 0.5], [BOARD[0] - 2.6, 7.5, -8.5], null, 46, 0.012);
  }, { chip: 'THE SCHOOL TALENT SHOW ⭐', hud: pin('SCHOOL HALLWAY', ls('l10')) });
  // 23. "...my shadow signed me up.": I stand with my back to the board; my shadow reaches over me and writes my name
  add(w('l10', 7) - 0.1, 'school', SCHOOL, (T, t, u, S, C) => {
    S.reset(); S.light(HALL[0], 0, 60, 10);
    const t0 = w('l10', 8), t1 = w('l10', 11) - 0.02, tTurn = w('l10', 11) + 0.08;
    S.signup(12 * clamp((T - t0) / (t1 - t0)));
    const turn = easeOut(smooth(tTurn, tTurn + 0.25, T));
    S.put(S.me, S.sheetAt[0] + 3.0, -4.6, 0, DOWN({ head: [0, -1.1 * turn, 0] }), T < tTurn ? 'neutral' : 'shock');
    const wr = T > t0 && T < t1 + 0.2;
    S.onHall(S.shMe, S.sheetAt[0] - HALL[0] + 4.6, 1.55, { face: W }).pose({ armL: [-2.25 + (wr ? 0.08 * Math.sin(T * 24) : 0), 0, 0.15 * Math.sin(T * 6)], armR: [-0.2, 0, 0], head: [-0.2, 0, 0] });
    S.shPencil.visible = true;
    if (T > t0) S.word('SCRIBBLE', [S.sheetAt[0] + 0.4, S.sheetAt[1] + 2.9, -7.6], T, t0 + 0.05, { size: 0.9, dur: 0.7 });
    if (T > tTurn) S.word('?!', [S.sheetAt[0] + 3.0, 7.0, -4.0], T, tTurn + 0.1, { size: 1.0, dur: 0.9 });
    cam(C, T, u, [S.sheetAt[0] + 2.4, 6.9, 5.4], [S.sheetAt[0] + 2.2, 6.9, 4.6], [S.sheetAt[0] + 1.6, 6.4, -8.5], null, 46, 0.01);
  }, { chip: 'MY SHADOW SIGNED ME UP ✍️' });
  // 24. "You? Dance? This I gotta see.": Tyler, leaning on the lockers... while his own shadow does a sneaky little shimmy
  add(ls('t1') - 0.2, 'school', SCHOOL, (T, t, u, S, C) => {
    S.reset(); S.light(HALL[0] + 14, 0, 60, 10);
    const tx = HALL[0] + 15.2;
    S.put(S.tyler, tx, -5.8, 0.2, CROSS({ lean: -0.08, legR: [0, 0, -0.12] }), talk(T, 't1', 'smirk', 'smug'));
    S.onLockers(S.shTyler, tx - HALL[0] + 2.0, 1.08).pose(FLOSS(beat(T) * 0.5, { bob: 0 }));
    const h = head(S, S.tyler);
    cam(C, T, u, [h[0] - 1.6, h[1] + 0.2, h[2] + 8.6], [h[0] - 1.2, h[1] + 0.2, h[2] + 7.6], [h[0] + 0.8, h[1] - 1.0, h[2] - 1.0], null, 46, 0.01);
  }, { chip: 'TYLER = TOO COOL TO DANCE 😎' });

  // ======================= THE SHOW =======================
  const REAL = ['penny', 'k0', 'k1', 'k2', 'k3', 'a0', 'a1', 'a2', 'a3', 'k4', 'a4', 'k5', 'tyler', 'k6', 'a5', 'k7'];
  // the audience: mood 'still' | 'clap' | 'cheer'; k: how much of the house joins in
  const house = (S, T, mood = 'still', k = 1, skip = []) => {
    REAL.forEach((key, j) => {
      if (skip.includes(key)) return;
      const c = S[key], on = mood !== 'still' && (j / REAL.length) < k * 1.4;
      if (on && mood === 'clap') S.seat(c, CLAP(T, j), j % 2 ? 'happy' : 'starry');
      else if (on && mood === 'cheer') S.seat(c, CHEER(T, j), j % 3 ? 'hugeGrin' : 'laugh');
      else S.seat(c, {}, j % 4 ? 'stare' : 'neutral');
    });
    S.crowd(T, mood === 'still' ? 'lean' : mood, k);
  };
  const meOnStage = (S, pose, faceName = 'scared', x = 0, ry = 0) => S.put(S.me, AUD[0] + SPOT[0] + x, AUD[1] + SPOT[1], ry, pose, faceName, STAGEY);
  const giant = (S, pose, o = {}, x = 0, s = 2.25) => S.onCurtain(S.shMe, SPOT[0] + x, s, o).pose(pose);
  const FROZE = (T, k = 1) => DOWN({ armR: [0.05, 0, -0.1], armL: [0.05, 0, 0.1], bob: 0.02 * Math.sin(T * 40) * k, head: [0, 0, 0.02 * Math.sin(T * 33) * k] });
  // 25. "The night of the show,": the auditorium from the back; full house; I walk out onto the dark stage
  add(ls('l11') - 0.25, 'show', DARK, (T, t, u, S, C) => {
    S.reset(); S.wash.intensity = 0.45; S.house.intensity = 5;
    const k = smooth(ls('l11'), w('l11', 6), T), x = lerp(-12, 0, k);
    meOnStage(S, k < 1 ? walkP(T, 7, 0.45) : DOWN(), 'nervous', x, k < 0.98 ? E : 0);
    house(S, T, 'clap', 0.6);
    cam(C, T, u, [1.5, 22, 36], [1.0, 19, 27], [0, 9, -30], null, 50, 0.012);
  }, { chip: 'THE NIGHT OF THE SHOW 🎭', hud: pin('SCHOOL AUDITORIUM', ls('l11')) });
  // 26. "...the spotlight hit me... and I froze.": THUNK. White light. My giant shadow on the curtain behind me
  const tSpot = w('l11', 7);
  add(tSpot - 0.04, 'show', SHOW, (T, t, u, S, C) => {
    S.reset(); S.wash.intensity = 0.3; S.house.intensity = 3;
    S.spotOn(smooth(tSpot, tSpot + 0.06, T));
    const fz = T > w('l11', 11);
    meOnStage(S, fz ? FROZE(T) : DOWN({ armR: [-0.3, 0, -0.3], armL: [-0.3, 0, 0.3] }), fz ? 'scared' : 'shock');
    giant(S, fz ? FROZE(T, 0) : DOWN({ armR: [-0.3, 0, -0.3], armL: [-0.3, 0, 0.3] }));
    S.word('THUNK!', [0, 16.5, -24], T, tSpot, { size: 2.6, dur: 0.8 });
    house(S, T, 'still');
    cam(C, T, u, [0, 7.6, -9.5], [0, 7.6, -11.5], [0, 9.6, -30], null, 50, 0.01 + kick(T, tSpot, 0.12, 0.4));
  }, { chip: 'THE SPOTLIGHT = ON ME 🔦' });
  // 27. "Um... whenever you're ready.": the principal at the side of the stage, mic, clipboard, awkward smile
  add(ls('pr1') - 0.3, 'show', SHOW, (T, t, u, S, C) => {
    S.reset(); S.wash.intensity = 0.55; S.house.intensity = 3; S.spotOn(1);
    S.put(S.principal, AUD[0] - 14.6, AUD[1] - 26.2, 1.1, { armR: [-2.1, 0, 0.35], armL: [-1.0, 0, -0.1] }, talk(T, 'pr1', 'nervousGrin', 'nervous'), STAGEY);
    S.mic.visible = true; S.clip.visible = true;
    meOnStage(S, FROZE(T), 'scared'); giant(S, FROZE(T, 0));
    const h = head(S, S.principal);
    cam(C, T, u, [h[0] + 3.4, h[1] + 0.2, h[2] + 10.0], [h[0] + 3.0, h[1] + 0.1, h[2] + 8.8], [h[0] + 0.9, h[1] - 1.0, h[2]], null, 46, 0.01);
  }, { chip: 'THE PRINCIPAL 🎤' });
  // 28. "Two hundred people. Not a sound.": over my shoulder at the whole silent house. A cricket.
  add(ls('l12') - 0.4, 'show', SHOW, (T, t, u, S, C) => {
    S.reset(); S.wash.intensity = 0.4; S.house.intensity = 6; S.spotOn(1, 0.07);
    meOnStage(S, FROZE(T), 'scared');
    house(S, T, 'still');
    if (T > w('l12', 4)) S.word('CHIRP...', [5, 7.5, -8], T, w('l12', 4), { size: 1.4, dur: 1.2 });
    cam(C, T, u, [2.6, 8.6, -31.8], [2.4, 8.8, -31.2], [0.2, 4.2, 6], null, 52, 0.008);
  }, { chip: '200 PEOPLE 👀' });
  // 29. "My legs wouldn't move.": my legs, shaking like jelly; up to my face
  add(w('l12', 6) - 0.08, 'show', SHOW, (T, t, u, S, C) => {
    S.reset(); S.wash.intensity = 0.4; S.house.intensity = 3; S.spotOn(1, 0.08);
    const j = Math.sin(T * 47), j2 = Math.sin(T * 53 + 1);
    meOnStage(S, DOWN({ legR: [0.04 * j, 0, -0.06 * j2], legL: [0.04 * j2, 0, 0.06 * j], bob: 0.03 * j, armR: [0.05, 0, -0.12 - 0.03 * j], armL: [0.05, 0, 0.12 + 0.03 * j2] }), T > w('l12', 9) ? 'panic' : 'scared');
    giant(S, DOWN());
    if (T > w('l12', 9)) S.word('GULP!', [0.9, 7.4, -26.4], T, w('l12', 9) + 0.15, { size: 0.7, dur: 0.7 });
    cam(C, T, u, [1.4, STAGEY + 1.4, -21.6], [1.1, STAGEY + 3.4, -22.4], [0, STAGEY + 1.0, -27.2], [0, STAGEY + 3.0, -27.2], 44, 0.006, (x) => ease(clamp((x - 0.2) * 1.4)));
  }, { chip: 'MY LEGS = JELLY 🦵' });
  // 30. "But behind me, on the giant curtain...": the whole stage from the house: me, tiny, frozen; my shadow, huge, frozen too
  add(ls('l13') - 0.35, 'show', SHOW, (T, t, u, S, C) => {
    S.reset(); S.wash.intensity = 0.35; S.house.intensity = 3; S.spotOn(1);
    meOnStage(S, FROZE(T), 'scared'); giant(S, FROZE(T, 0));
    house(S, T, 'still');
    cam(C, T, u, [0, 9.0, 4.0], [0, 10.5, -7.0], [0, 9.0, -33], [0, 13.0, -33], 50, 0.01);
  }, { chip: 'THE GIANT CURTAIN 🎭' });
  // 31. "...my shadow started to dance.": low, from the stage lip; I'm frozen; it isn't
  add(w('l13', 7) - 0.08, 'show', SHOW, (T, t, u, S, C) => {
    S.reset(); S.wash.intensity = 0.35; S.house.intensity = 3; S.spotOn(1);
    meOnStage(S, FROZE(T), 'scared');
    const b = beat(T);
    let p;
    if (T < w('l13', 8) + 0.15) p = FROZE(T, 0);
    else if (T < tD0) p = DOWN({ head: [0, 0, 0.35 * smooth(w('l13', 8) + 0.15, tD0, T)] });
    else if (T < w('l13', 11)) p = BOUNCE(b);
    else p = DISCO(b);
    giant(S, p);
    cam(C, T, u, [4.2, 5.0, -18.2], [3.6, 5.2, -19.0], [0, 12.0, -33], null, 56, 0.008);
  }, { chip: 'MY SHADOW 👤' });
  // 32. "Big. Wild. Totally ridiculous.": the shadow, going all out
  const tBig = w('l14', 0), tWild = w('l14', 1), tRid = w('l14', 3);
  add(tBig - 0.12, 'show', SHOW, (T, t, u, S, C) => {
    S.reset(); S.wash.intensity = 0.35; S.house.intensity = 4; S.spotOn(1);
    meOnStage(S, FROZE(T), T > tRid ? 'gasp' : 'scared');
    let p, o = {};
    if (T < tWild) p = STAR(1 - 0.25 * smooth(tBig + 0.1, tWild, T));
    else if (T < tRid - 0.05) { p = STAR(0.75, { bob: 0.4, legR: [0, 0, -0.2], legL: [0, 0, 0.2] }); o = { face: 2 * Math.PI * easeOut(smooth(tWild, tWild + 0.32, T)) }; }
    else p = CHICKEN(T);
    giant(S, p, o);
    S.word('BIG', [-3.0, 13.6, -28], T, tBig, { size: 2.2, dur: 1.4 });
    S.word('WILD', [3.0, 14.6, -28], T, tWild, { size: 2.2, dur: 1.3 });
    S.word('RIDICULOUS', [0, 9.8, -28], T, tRid, { size: 2.0, dur: 1.3 });
    house(S, T, 'still');
    cam(C, T, u, [0, 8.6, -10.0], [0, 8.8, -11.5], [0, 12.6, -33], null, 54, 0.01);
  }, { chip: 'BIG. WILD. RIDICULOUS. 🤪' });
  // 33. "Somebody clapped.": in the front row, a girl with pigtails starts clapping. Alone.
  add(ls('l15') - 0.1, 'show', SHOW, (T, t, u, S, C) => {
    S.reset(); S.wash.intensity = 0.4; S.house.intensity = 4; S.spotOn(1, 0.1);
    house(S, T, 'still', 0, ['penny']);
    S.seat(S.penny, T > w('l15', 1) - 0.15 ? CLAP(T) : {}, T > w('l15', 1) ? 'starry' : 'stare');
    if (T > w('l15', 1)) S.word('CLAP!', [AUD[0] + SEATX[7] + 1.4, 6.4, rowZ(0) - 0.6], T, w('l15', 1), { size: 0.8, dur: 0.6 });
    const h = head(S, S.penny);
    cam(C, T, u, [h[0] + 2.0, h[1] + 1.6, h[2] - 8.6], [h[0] + 1.6, h[1] + 1.4, h[2] - 7.4], [h[0] - 0.2, h[1] - 1.0, h[2]], null, 46, 0.008);
  }, { chip: 'SOMEBODY CLAPPED 👏' });
  // 34. "Then everybody clapped.": from the stage: the whole house, clapping, back to front
  add(w('l15', 2) - 0.08, 'show', SHOW, (T, t, u, S, C) => {
    S.reset(); S.wash.intensity = 0.5; S.house.intensity = 8; S.spotOn(1, 0.08);
    const k = smooth(w('l15', 2), w('l15', 4) + 0.3, T);
    house(S, T, 'clap', 0.15 + 0.85 * k);
    meOnStage(S, FROZE(T, 0.5), 'gasp');
    cam(C, T, u, [-5.5, 10.8, -26.5], [-5.0, 10.5, -25.5], [1.5, 3.2, 6.0], null, 56, 0.01);
  }, { chip: 'THEN EVERYBODY 👏👏👏' });
  // 35. "Then my foot moved.": my sneaker, tapping
  add(ls('l16') - 0.1, 'show', SHOW, (T, t, u, S, C) => {
    S.reset(); S.wash.intensity = 0.4; S.house.intensity = 4; S.spotOn(1, 0.08);
    const b = beat(T), tap = T > w('l16', 2) ? Math.max(0, Math.sin(Math.PI * 2 * b)) : 0;
    meOnStage(S, DOWN({ legR: [-0.25 * tap, 0, -0.05] }), 'scared');
    giant(S, DISCO(b));
    cam(C, T, u, [2.3, STAGEY + 1.5, -22.3], [2.0, STAGEY + 1.4, -22.9], [0.1, STAGEY + 0.9, -27.2], null, 42, 0.006);
  }, { chip: 'MY FOOT 🦶' });
  // 36. "Then my arm.": up it goes, slowly... and the scared face turns into a smile
  add(w('l16', 4) - 0.06, 'show', SHOW, (T, t, u, S, C) => {
    S.reset(); S.wash.intensity = 0.45; S.house.intensity = 4; S.spotOn(1, 0.1);
    const b = beat(T), k = easeOut(smooth(w('l16', 6), w('l16', 6) + 0.7, T)), tap = Math.max(0, Math.sin(Math.PI * 2 * b));
    meOnStage(S, { armR: [-0.1, 0, lerp(-0.1, -2.6, k) + 0.15 * k * Math.sin(T * 6)], armL: [0.05, 0, 0.1], legR: [-0.2 * tap, 0, -0.05] }, k > 0.55 ? 'smile' : 'nervous');
    giant(S, DISCO(b));
    const h = head(S, S.me);
    cam(C, T, u, [h[0] + 0.6, h[1] + 0.2, h[2] + 7.6], [h[0] + 0.5, h[1] + 0.3, h[2] + 6.6], [h[0], h[1] - 1.1, h[2]], null, 46, 0.008);
  }, { chip: 'MY ARM 💪' });
  // 37. "And for the first time ever... I danced.": I go for it, and the lights go for it with me
  const tDance = w('l17', 7);
  add(ls('l17') - 0.06, 'show', SHOW, (T, t, u, S, C) => {
    S.reset(); S.house.intensity = 5; S.spotOn(1, 0.1);
    const b = beat(T), on = T > tDance, pk = smooth(tDance, tDance + 0.5, T);
    S.wash.intensity = 0.4 + 0.4 * pk; S.party(pk, T);
    meOnStage(S, on ? DISCO(b) : BOUNCE(b, { armR: [0, 0, -0.5], armL: [0, 0, 0.5], bob: 0.1 * Math.abs(Math.sin(Math.PI * b)) }), on ? 'hugeGrin' : 'smile');
    giant(S, DISCO(b));
    house(S, T, on ? 'cheer' : 'clap', on ? 1 : 0.6);
    if (on) S.word('WOO!', [-6, 9, -20], T, tDance + 0.1, { size: 1.4, dur: 0.9 });
    cam(C, T, u, [0.4, 7.2, -16.0], [0.2, 7.6, -18.2], [0, 7.6, -28], null, 50, 0.01);
  }, { chip: 'FOR THE FIRST TIME EVER... 🕺' });
  // 38. "Right along with my shadow.": the hero shot: me and my giant shadow, in sync; colored lights, confetti, the house on its feet
  add(w('l17', 8) - 0.06, 'show', SHOW, (T, t, u, S, C) => {
    S.reset(); S.house.intensity = 7; S.wash.intensity = 0.85; S.spotOn(1, 0.08); S.party(1, T);
    const b = beat(T), acc = mod(Math.floor(b), 4) === 3;
    const p = acc ? STAR(0.85) : DISCO(b);
    meOnStage(S, p, 'laugh'); giant(S, p);
    house(S, T, 'cheer', 1);
    for (let j = 0; j < 4; j++) S.confetti([-8 + j * 5.5, 28, -26], T, w('l17', 8) + j * 0.35, { cnt: 18, dur: 2.6, speed: 5, up: 1, g: 4, size: 1.2, seed: 11 + j, spin: 5, drag: 1.2 });
    cam(C, T, u, [-6.0, 7.8, -6.5], [-3.6, 8.4, -9.5], [0, 10.0, -31], null, 54, 0.01);
  }, { chip: 'ME + MY SHADOW = DANCING 🕺👤' });
  // 39. "Even Tyler's shadow got up and danced.": Tyler, arms folded, unimpressed... his shadow on the wall gets up and dances
  add(ls('l18') - 0.06, 'show', SHOW, (T, t, u, S, C) => {
    S.reset(); S.house.intensity = 6; S.wash.intensity = 0.8; S.spotOn(1, 0.05); S.party(1, T);
    house(S, T, 'cheer', 1, ['tyler']);
    S.seat(S.tyler, CROSS(), 'annoyed');
    const [tx, ty, tz] = S.seatPos(S.tyler), b = beat(T), up = T > w('l18', 3), dn = T > w('l18', 6);
    if (!up) sitShade(S.onSide(S.shTyler, tz - 3.2, ty - 1.36 * 0.74 * 1.5, 1.5, { face: -Math.PI / 2, off: 0.45 }), CROSS());
    else S.onSide(S.shTyler, tz - 3.2, rowY(3), 1.5, { face: dn ? 0 : -Math.PI / 2 * (1 - smooth(w('l18', 3), w('l18', 6), T)), off: 0.45, lift: 0.6 * kick(T, w('l18', 3), 1, 0.4) }).pose(dn ? DISCO(b) : DOWN());
    cam(C, T, u, [tx - 10.0, ty + 7.0, tz - 11.0], [tx - 9.4, ty + 6.8, tz - 10.2], [tx + 0.1, ty + 2.4, tz - 4.7], null, 56, 0.01);
  }, { chip: "TYLER'S SHADOW = DANCING TOO 😂" });
  // 40. "Tyler pretended not to notice.": close: eyes away, arms folded... but his head is bopping, and his foot too
  add(w('l18', 7) - 0.08, 'show', SHOW, (T, t, u, S, C) => {
    S.reset(); S.house.intensity = 6; S.wash.intensity = 0.8; S.spotOn(1, 0.05); S.party(1, T);
    house(S, T, 'cheer', 1, ['tyler']);
    const b = beat(T);
    S.seat(S.tyler, CROSS({ head: [0, 0.5, 0.1 * Math.sin(Math.PI * b)], legR: [-0.2 * Math.max(0, Math.sin(Math.PI * 2 * b)), 0, 0] }), 'smug');
    const [tx, ty, tz] = S.seatPos(S.tyler);
    S.onSide(S.shTyler, tz - 3.2, rowY(3), 1.5, { off: 0.45 }).pose(DISCO(b));
    const h = head(S, S.tyler);
    cam(C, T, u, [h[0] - 2.0, h[1] + 1.0, h[2] - 6.8], [h[0] - 1.8, h[1] + 0.9, h[2] - 6.0], [h[0] - 0.3, h[1] - 0.05, h[2]], null, 44, 0.008);
  }, { chip: 'TYLER = TOTALLY NOT DANCING 😐' });

  // ======================= THE WINNER =======================
  // 41. "We didn't win.": me and my shadow, the same happy shrug; a blue ribbon
  add(ls('l19') - 0.1, 'show', SHOW, (T, t, u, S, C) => {
    S.reset(); S.house.intensity = 7; S.wash.intensity = 0.8; S.spotOn(1, 0.06);
    meOnStage(S, SHRUG({ armR: [-0.9, 0, -0.6] }), 'grin'); S.ribbon.visible = true;
    giant(S, SHRUG({ armR: [-0.9, 0, -0.6] }));
    house(S, T, 'clap', 1);
    const h = head(S, S.me);
    cam(C, T, u, [h[0] + 0.4, h[1] + 0.6, h[2] + 9.6], [h[0] + 0.3, h[1] + 0.6, h[2] + 8.6], [h[0], h[1] + 0.4, h[2]], null, 50, 0.008);
  }, { chip: "WE DIDN'T WIN 🎗️" });
  // 42. "A girl who juggled rubber chickens won.": Penny, center stage, five rubber chickens in the air; then the trophy
  const tWon = w('l19', 9);
  add(w('l19', 3) - 0.08, 'show', SHOW, (T, t, u, S, C) => {
    S.reset(); S.house.intensity = 8; S.wash.intensity = 0.95; S.party(0.5, T);
    const px = AUD[0], pz = AUD[1] + SPOT[1] + 1.5, won = T > tWon;
    const hand = Math.sin(T * 11);
    S.put(S.penny, px, pz, 0, won ? { armL: [-0.2, 0, 2.75], armR: [-0.3, 0, -2.4], bob: 0.3 * kick(T, tWon, 1, 0.5) } : { armR: [-1.3 - 0.35 * hand, 0, 0.15], armL: [-1.3 + 0.35 * hand, 0, -0.15] }, won ? 'laugh' : 'determined', STAGEY);
    S.trophy.visible = won;
    const top = STAGEY + 6.0 * 0.6 + 0.2;
    S.chickens.forEach((c, j) => {
      c.visible = true; c.scale.setScalar(0.42);
      if (!won) { const a = 2 * Math.PI * (T * 0.9 + j / 5); c.position.set(px + 1.1 * Math.cos(a), top + 1.2 + 1.3 * Math.sin(a), pz + 0.7); c.rotation.set(0, 0, a * 2); }
      else { const d = T - tWon, a = 2 * Math.PI * (tWon * 0.9 + j / 5); c.position.set(px + 1.1 * Math.cos(a) * (1 + 1.5 * d), Math.max(STAGEY + 0.3, top + 1.2 + 1.3 * Math.sin(a) - 14 * d * d), pz + 0.7 + 0.6 * d); c.rotation.set(0, 0, a * 2 + d * 7); }
    });
    meOnStage(S, CLAP(T), 'hugeGrin', -6.5, 0.4);
    if (!won) { S.word('SQUEAK!', [px - 2.6, top + 2.8, pz + 1], T, w('l19', 6), { size: 0.9, dur: 0.6 }); S.word('SQUEAK!', [px + 2.6, top + 3.4, pz + 1], T, w('l19', 8), { size: 0.9, dur: 0.6 }); }
    else { S.word('TA-DA!', [px, top + 3.6, pz + 1], T, tWon, { size: 1.4, dur: 1.0 }); S.stars([px, top + 2, pz + 1], T, tWon, { cnt: 14, spread: 4, size: 0.6, dur: 0.8, seed: 7 });
      for (let j = 0; j < 3; j++) S.confetti([-6 + j * 6, 22, pz + 2], T, tWon + j * 0.15, { cnt: 18, dur: 2.0, speed: 5, up: 1, g: 4, size: 1.0, seed: 21 + j, spin: 5, drag: 1.2 }); }
    house(S, T, won ? 'cheer' : 'clap', 1, ['penny']);
    cam(C, T, u, [px + 0.4, 6.8, pz + 9.0], [px + 0.3, 6.7, pz + 7.8], [px - 0.8, 5.6, pz], null, 48, 0.008);
  }, { chip: 'THE RUBBER CHICKEN GIRL = WINNER 🐔🏆' });

  // ======================= THE NEXT DAY =======================
  // 43. "But now, my shadow and I...": back in class. A question. My shadow's hand shoots up; mine starts to follow
  add(ls('l20') - 0.25, 'school', SCHOOL, (T, t, u, S, C) => {
    S.reset(); S.board('question');
    const k = easeOut(smooth(w('l20', 6), w('l20', 7) + 0.1, T));
    meAtDesk(S, T, { ...HANDUP(T, k * 0.55, {}), armL: [-1.0, 0, -0.15] }, k > 0.3 ? 'determined' : 'nervous');
    myBack(S).pose(HANDUP(T * 1.4, 1, { bob: 0.25 * Math.abs(Math.sin(T * 9)) }));
    tylerAtDesk(S, T, {}, 'smile'); sitShade(S.onBack(S.shTyler, TYSEAT[0] - 1.6, 1.15));
    classKids(S, T, 'look', [7, 8, 9]);
    cam(C, T, u, [10.8, 6.2, 3.6], [11.0, 6.0, 4.8], [11.8, 4.9, BACKZ], null, 50, 0.01);
  }, { chip: 'THE NEXT DAY 📚', hud: pin('MY CLASS', ls('l20')) });
  // 44. "...finally want the same thing.": both hands up, same time, same grin
  add(w('l20', 7) - 0.06, 'school', SCHOOL, (T, t, u, S, C) => {
    S.reset(); S.board('question');
    const p = HANDUP(T, 1, { bob: 0.12 * Math.abs(Math.sin(T * 8)) });
    meAtDesk(S, T, { ...p, armL: [-1.0, 0, -0.15] }, 'hugeGrin');
    myBack(S).pose({ ...p, sit: false });
    tylerAtDesk(S, T, {}, 'smile'); sitShade(S.onBack(S.shTyler, TYSEAT[0] - 1.6, 1.15));
    if (T > w('l20', 9)) S.stars([MYSEAT[0] - 0.6, 8.2, MYSEAT[1] - 0.6], T, w('l20', 9), { cnt: 10, spread: 2.6, size: 0.45, dur: 0.6, seed: 5 });
    const h = head(S, S.me);
    cam(C, T, u, [h[0] - 2.2, h[1] + 1.4, h[2] - 9.6], [h[0] - 1.9, h[1] + 1.3, h[2] - 8.6], [h[0] - 0.6, h[1] + 1.0, h[2] + 3.0], null, 50, 0.008);
  }, { chip: 'ME + MY SHADOW = SAME THING 🙋' });
  // 45. "And Mrs. Pratt's shadow?": she beams at me, pointing: "yes, Noah!"
  add(ls('l21') - 0.25, 'school', SCHOOL, (T, t, u, S, C) => {
    S.reset(); S.board('question');
    prattAt(S, T, { armR: [-1.55, 0.0, -0.1], armL: [-0.3, 0, 0.3] }, 'hugeGrin', 0.55);
    const h = head(S, S.pratt);
    cam(C, T, u, [h[0] + 3.0, h[1] + 0.2, h[2] + 7.0], [h[0] + 2.7, h[1] + 0.15, h[2] + 6.2], [h[0] + 0.4, h[1] - 0.4, h[2]], null, 44, 0.008);
  }, { chip: "MRS. PRATT'S SHADOW? 👀" });
  // 46. "Still screaming into that pillow.": wide; all smiles... and her shadow, screaming. The end.
  add(w('l21', 4) - 0.08, 'school', SCHOOL, (T, t, u, S, C) => {
    S.reset(); S.board('question');
    prattAt(S, T, { armR: [-1.55, 0.0, -0.1], armL: [-0.3, 0, 0.3] }, 'hugeGrin', 0.55);
    prattScream(S, T, w('l21', 4));
    S.word('MMMMRRRGH!!', [CLASS[0] + PRATTP[0] - 4.6, 10.6, FRONTZ + 0.8], T, w('l21', 5), { size: 1.6, dur: 1.2 });
    S.word('MMMRRGH!', [CLASS[0] + PRATTP[0] - 3.0, 9.6, FRONTZ + 0.8], T, w('l21', 8) + 0.3, { size: 1.4, dur: 1.0 });
    S.word('MMMMRRRGH!!', [CLASS[0] + PRATTP[0] - 5.2, 10.4, FRONTZ + 0.8], T, le('l21') + 0.6, { size: 1.6, dur: 1.4 });
    classKids(S, T, 'hands', [1, 5]);
    cam(C, T, u, [-12.6, 7.0, 3.5], [-14.2, 7.2, -2.5], [-15.0, 5.8, FRONTZ], [-16.2, 6.4, FRONTZ], 50, 0.01, (x) => ease(clamp(x * 0.9)));
  }, { chip: 'STILL SCREAMING 😤' });

  return { shots };
}
