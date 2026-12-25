// Shot list for "Can You Beat It? #2: Rising Water" (gaming series, survival). A tower in the sea; the water rises one
// floor at a time and turns anyone it touches into a rubber duck. A chase camera for the climbing, a face held on every
// beat, a reaction after every reveal. The clue in plain sight: lil_bean's name tag has a little gold gear (shots 3 and
// 7), and the water reaches his feet in the lobby and nothing happens (shots 6 and 8). At "The water can't touch me" the
// video flashes back to shot 8 with a ring round his feet. The last shot lands me back in the lobby, framed as in the
// first shot, so "Remember..." runs into "The water rises every ten seconds."
// Floor n's frame is floor 0's turned n quarter turns (sets.js F, RY): most cameras are written in a floor's frame.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, clamp, noise1 } from '/src/lib.js';
import { makeTower, F, RY, FH, PH, WATER0, TOP, stepLocal, stepW, BTN_X, rotN } from './sets.js';

export const makers = { tower: () => makeTower() };
export const captionStyle = { size: 90, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#7fe0ff', voiceScale: 1.3,
  emoji: { water: '🌊', duck: '🦆', ducked: '🦆', top: '🔝', door: '🚪', game: '🎮', buttons: '🔴', two: '✌️' } };
export const chipStyle = { y: 0.155 };
export const style = { roblox: true };

const PI = Math.PI;

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s, le = (id) => line(id).e;
  const we = (id, i) => line(id).words[i].e;
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
  const wt = (id, word, n = 0) => { const ws = line(id).words; let k = -1; for (let i = 0; i < ws.length; i++) if (norm(ws[i].w) === word && n-- === 0) { k = i; break; } if (k < 0) throw new Error(`no word ${word} in ${id}`); return ws[k].s; };
  const cam = (C, T, u, a, b, la, lb, fov = 45, shake = 0.02, e = ease, roll = 0) => {
    const k = e(clamp(u)); const p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    C.position.set(p[0] + noise1(T * 0.9, 1) * shake, p[1] + noise1(T * 0.8, 2) * shake, p[2] + noise1(T * 0.7, 3) * shake);
    C.up.set(0, 1, 0); C.lookAt(l[0] + noise1(T * 0.6, 4) * shake * 0.6, l[1] + noise1(T * 0.5, 5) * shake * 0.6, l[2]);
    if (roll) C.rotateZ(roll);
    C.fov = fov; C.near = 0.2; C.far = 5000; C.updateProjectionMatrix();
  };
  const W = (n, p) => F(n, p[0], p[2], p[1]);          // floor n's [x, y, z] to the world
  const camF = (C, T, u, n, a, b, la, lb, fov, shake, e) => cam(C, T, u, W(n, a), b && W(n, b), W(n, la), lb && W(n, lb), fov, shake, e);
  const offF = (n, h, dx, dy, dz) => { const [x, z] = rotN(n, dx, dz); return [h[0] + x, h[1] + dy, h[2] + z]; };   // h + an offset in floor n's frame
  const flashIn = (fx, t, d = 0.18, a = 0.8) => { if (t >= 0) fx.flash = Math.max(fx.flash || 0, a * (1 - clamp(t / d))); };
  const V = new THREE.Vector3();
  const headOf = (c) => { c.root.updateMatrixWorld(true); c.head.getWorldPosition(V); const k = c.root.scale.x; return [V.x, V.y + 0.6 * k, V.z]; };
  const faceCam = (C, T, u, c, { d0 = 6.4, d1 = 5.6, side = 0.3, dy = 0.3, ly = 0, fov = 40, shake = 0.006 } = {}) => {
    const h = headOf(c), a = c.root.rotation.y + side;
    const p = (d) => [h[0] + Math.sin(a) * d, h[1] + dy, h[2] + Math.cos(a) * d];
    cam(C, T, u, p(d0), p(d1), [h[0], h[1] + ly, h[2]], null, fov, shake);
  };
  const talk = (T, id, open = 'happy', closed = 'smile') => {
    const L = line(id); if (T < L.s || T > L.e) return closed;
    for (let i = 0; i < L.words.length; i++) { const s = L.words[i].s, e = we(id, i); if (T >= s && T < e) return (T - s) / Math.max(0.08, e - s) < 0.6 ? open : closed; }
    return closed;
  };
  const shots = [];
  const add = (start, fx, run, extra = {}) => shots.push({ start, set: 'tower', fx, run: (T, t, u, S, C, f) => { S.reset(); S.beanForce = null; S.water(WL(T), T); run(T, t, u, S, C, f); tags(S, C); }, ...extra });
  const tags = (S, C) => {
    [S.me, ...S.players].forEach((c) => { const d = C.position.distanceTo(c.root.position); c.root.children.forEach((ch) => { if (ch.userData && ch.userData.tag) { ch.visible = d > 13; ch.material.opacity = clamp((d - 13) / 6); } }); });
    const d = C.position.distanceTo(S.bean.root.position);
    if (S.beanForce == null) { S.beanTag.visible = d > 7; S.beanTag.material.opacity = clamp((d - 7) / 3); } else { S.beanTag.visible = S.beanForce; S.beanTag.material.opacity = 1; }
  };
  const HUDP = (icon, text, t0, o = {}) => (T) => (T > t0 ? { icon, text, pop: T - t0, ...o } : null);

  const DAY = { exposure: 1.0, bloom: [0.26, 0.45, 0.95], vignette: 0.22, sat: 1.2 };
  const TENSE = { exposure: 0.97, bloom: [0.24, 0.45, 0.95], vignette: 0.42, sat: 1.1 };
  const WIN = { exposure: 1.02, bloom: [0.4, 0.5, 0.9], vignette: 0.22, sat: 1.24 };
  const SOFT = { exposure: 1.0, bloom: [0.3, 0.5, 0.9], vignette: 0.3, sat: 1.12 };
  const MEM = { exposure: 1.02, bloom: [0.34, 0.5, 0.9], vignette: 0.55, sat: 0.55 };

  // ---------- the water level over the whole video (piecewise linear; it jumps where time is cut) ----------
  const WK = [[0, WATER0], [6.3, WATER0], [7.4, -0.25], [8.7, -0.2], [9.25, 0.5], [16.1, 1.0],
    [16.12, 12.3], [18.6, 13.4], [18.62, 16], [21.6, 28], [21.62, 30.4], [24.45, 31.0], [24.47, 31.8], [26.94, 32.6], [26.96, 33.4],
    [29.98, 34.4], [31.14, 34.6], [32.15, 34.7], [34.55, 34.8], [34.95, 36.0], [34.99, 37.2], [37.17, 38.6], [38.4, 39.0], [51.9, 39.0], [51.95, WATER0], [99, WATER0]];
  const WL = (T) => { for (let i = 1; i < WK.length; i++) if (T <= WK[i][0]) { const [t0, a] = WK[i - 1], [t1, b] = WK[i]; return lerp(a, b, clamp((T - t0) / (t1 - t0))); } return WATER0; };

  // ---------- poses and paths ----------
  const runP = (T, rate = 14, ph = 0) => ({ walk: (T + ph) * rate, walkAmp: 1.05, lean: 0.26, armL: [-1.3 * Math.sin((T + ph) * rate), 0, 0.15], armR: [1.3 * Math.sin((T + ph) * rate), 0, -0.15] });
  const jumpP = { armL: [-2.3, 0, 0.45], armR: [-2.3, 0, -0.45], legL: [-0.9, 0, 0], legR: [0.35, 0, 0], lean: 0.1 };
  const flail = (T) => ({ armL: [-2.6 + Math.sin(T * 19) * 0.5, 0, 0.9], armR: [-2.6 - Math.sin(T * 19) * 0.5, 0, -0.9], legL: [Math.sin(T * 15) * 0.5, 0, 0.2], legR: [-Math.sin(T * 15) * 0.5, 0, -0.2] });
  const cheerP = (T) => ({ armL: [-2.7, 0, -0.5 - Math.sin(T * 10) * 0.12], armR: [-2.7, 0, 0.5 + Math.sin(T * 10) * 0.12], legL: [-0.3, 0, 0], legR: [0.2, 0, 0] });
  const facing = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
  // a path of points (world) with the time of each: hops between them (h > 0) or runs (h 0); { p, ry, f (0..1 within the leg), moving }
  const path = (pts, ts, T, h = 1.0) => {
    if (T <= ts[0]) return { p: pts[0], ry: facing(pts[0], pts[1]), f: 0, moving: false, i: -1 };
    for (let i = 0; i < ts.length - 1; i++) if (T < ts[i + 1]) {
      const f = (T - ts[i]) / (ts[i + 1] - ts[i]); const a = pts[i], b = pts[i + 1];
      const p = [lerp(a[0], b[0], f), lerp(a[1], b[1], f) + (h > 0 ? h * Math.sin(PI * f) : 0), lerp(a[2], b[2], f)];
      return { p, ry: facing(a, b), f, moving: true, i };
    }
    const n = pts.length; return { p: pts[n - 1], ry: facing(pts[n - 2], pts[n - 1]), f: 1, moving: false, i: n - 1 };
  };
  const put = (S, c, p, ry, pose = {}, face = null) => S.put(c, p[0], p[1], p[2], ry, pose, face);
  const putF = (S, c, n, x, z, y, ry, pose = {}, face = null) => { const p = F(n, x, z, y); return S.put(c, p[0], p[1], p[2], RY(n, ry), pose, face); };
  // the steps from floor n to n+1 as world points, from (lx on floor n) to (lx2 on floor n+1)
  const climb = (n, lx0 = 3.0, lx1 = -3.0) => { const a = F(n, lx0, 8.5, 0); const b = F(n + 1, lx1, 8.5, 0); return [a, ...[0, 1, 2, 3, 4, 5].map((k) => stepW(n, k)), b]; };
  const climbT = (t0, run0 = 0.35, hop = 0.3, run1 = 0.4) => { const ts = [t0, t0 + run0]; for (let k = 1; k <= 5; k++) ts.push(t0 + run0 + k * hop); ts.push(ts[ts.length - 1] + run1); return ts; };
  // a climber: hops on the steps (legs 1..5 of the path), runs on the floors
  const climber = (pts, ts, T) => { const r = path(pts, ts, T, 0); const hopping = r.i >= 1 && r.i <= 5; if (hopping) { const q = path(pts, ts, T, 0.9); return { ...q, pose: jumpP }; }
    return { ...r, pose: r.moving ? runP(T) : {} }; };

  // the lobby line-up (+z side), me at LME, the bean beside me
  const LME = [-2, 0, 8.8];
  const LINE = [[-6, 7.0], [-5, 10.6], [-8.6, 8.6], [1.2, 10.8], [1.8, 7.0], [-10.6, 10.6], [3.9, 9.2], [-9.8, 6.2], [3.6, 11.4]];
  const LBEAN = [0.6, 0, 7.2];
  const lineup = (S, T, look = true) => LINE.forEach(([x, z], i) => S.put(S.players[i], x, 0, z, 0.15 * Math.sin(i * 1.7), { head: [0, Math.sin(T * 1.3 + i) * 0.15, 0], armR: i % 3 === 0 ? [-2.4 + Math.sin(T * 6 + i) * 0.3, 0, -0.3] : [0, 0, 0] }, i % 2 ? 'grin' : 'happy'));
  // everyone's run after GO: to the corner and up the lobby's steps (the players leave the shot on floor 1)
  const TGO = wt('g0', 'go');
  const TTRIP = TGO + 0.75;   // Noodle trips
  const TDUCK0 = wt('l02', 'you', 1);  // ...and the water gets him
  const runner = (S, T, i, delay = 0) => {
    const [x, z] = LINE[i]; const t0 = TGO + 0.1 + delay; const z1 = 8.5 + ((i % 3) - 1) * 0.5;
    const d = Math.abs(5.4 - x); const pts = [[x, 0, z], [5.4, 0, z1], ...[1, 2, 3, 4, 5].map((k) => stepW(0, k)), F(1, 1.5, 8.5 + ((i % 3) - 1) * 0.9, 0)];
    const ts = [t0, t0 + d / 8.5]; for (let k = 1; k <= 5; k++) ts.push(ts[1] + k * 0.32); ts.push(ts[6] + 0.7);
    const r = climber(pts, ts, T); if (T > ts[7] + 0.6) { S.players[i].root.visible = false; return null; }
    return put(S, S.players[i], r.p, r.ry, r.pose, 'determined');
  };
  const RUN_ORDER = [0.0, 0.15, 0.35, 0.05, 0.0, 0, 0.1, 0.45, 0.2];
  // my run from the lobby to floor 1
  const myLobby = (T) => { const t0 = TGO + 0.05; const pts = [LME, [5.4, 0, 8.6], ...[1, 2, 3, 4, 5].map((k) => stepW(0, k)), F(1, 1.0, 8.5, 0)];
    const ts = [t0, t0 + 0.85, ...[1, 2, 3, 4, 5].map((k) => t0 + 0.85 + k * 0.3)]; ts.push(ts[6] + 0.6); return climber(pts, ts, T); };
  // the bean's run (slow, in the water): along the lobby, then up the steps after me
  const beanLobby = (T) => { const t0 = TGO + 0.3; const pts = [LBEAN, [2.0, 0, 7.6], [3.7, 0, 8.3], [5.4, 0, 8.6], ...[1, 2, 3, 4, 5].map((k) => stepW(0, k)), F(1, -1.0, 8.5, 0)];
    const ts = [t0, 9.6, 12.9, 14.6, ...[1, 2, 3, 4, 5].map((k) => 14.6 + k * 0.42)]; ts.push(ts[8] + 0.7);
    const r = path(pts, ts, T, 0); const hopping = r.i >= 3 && r.i <= 7;
    if (hopping) return { ...path(pts, ts, T, 0.7), pose: jumpP };
    return { ...r, pose: r.moving ? { ...runP(T, 11), walkAmp: 0.85 } : {} };
  };
  // the duck field round the tower (world x, z); who each duck was (-1 nobody we know); when it popped up
  const DF = [...Array(14)].map((_, i) => { const a = i * 2.39996 + 0.5; const r = 15 + ((i * 7.3) % 17); return [Math.cos(a) * r, Math.sin(a) * r]; });
  const NOOD = [LINE[5][0] + (TTRIP - TGO - 0.1) * 6.0 + 0.6, LINE[5][1] - 0.6];
  DF[0] = NOOD;  // Noodle, in the lobby, where the water got him
  const DNAME = [5, -1, -1, 0, -1, -1, 3, -1, -1, 4, -1, 6, 7, 8];
  const TW = wt('l06', 'twelve'), TSEV = wt('l06', 'seven'), TFOUR = wt('l06', 'four'), TJUST = wt('l06', 'just');
  const DPOP = [TDUCK0, 13.4, 14.8, 16.6, 17.4, TW, TW + 0.12, TW + 0.25, TSEV, TSEV + 0.1, TSEV + 0.2, TSEV + 0.3, TSEV + 0.38, TFOUR + 0.1];
  const drift = (i, T) => { const [x, z] = DF[i]; if (i === 0) { const k = clamp((T - 20) / 30); return [lerp(x, -24, k), lerp(z, 20, k)]; } const a = Math.atan2(z, x) + T * 0.006; const r = Math.hypot(x, z) + Math.max(0, T - DPOP[i]) * 0.12; return [Math.cos(a) * r, Math.sin(a) * r]; };
  const ducks = (S, T, upto = 99, C = null) => DF.forEach((_, i) => { if (i >= upto) return; const [x, z] = drift(i, T);
    if (C && Math.hypot(C.position.x - x, C.position.z - z) < 14 && Math.abs(C.position.y - S.waterY) < 8) return; S.duck(i, x, z, T, T - DPOP[i], DNAME[i], 1.5, i * 1.3); });

  // ================= the shots =================
  // 1. The water rises every ten seconds.: my face in the lobby; the bean right beside me (the start of the loop)
  add(0, DAY, (T, t, u, S, C) => {
    S.light(0, 0, 8); put(S, S.me, LME, 0, { head: [-0.08, 0, 0] }, T < 0.2 ? 'determined' : talk(T, 'l01', 'determined', 'determined'));
    put(S, S.bean, LBEAN, -0.7, { head: [-0.45, 0, 0] }, 'happy'); lineup(S, T);
    faceCam(C, T, t / 1.9, S.me, { d0: 5.0, d1: 6.2, side: 0.42, dy: 0.3, ly: -0.5, fov: 42 });
  }, { chip: 'RISING WATER' });
  // 2. Twenty players. Only one way out... the top.: from the sea, up the whole tower to the flag
  add(wt('l01', 'twenty'), DAY, (T, t, u, S, C) => {
    S.light(0, 24, 0, 0.45, 0.75, 1.8); put(S, S.me, LME, 0, {}, 'determined'); put(S, S.bean, LBEAN, -0.7, { head: [-0.45, 0, 0] }, 'happy'); lineup(S, T);
    const k = ease(clamp((T - wt('l01', 'only')) / (wt('l01', 'top') - wt('l01', 'only') + 0.25)));
    cam(C, T, 0, lerpV([7, 2.0, 34], [16, 6, 52], k), null, lerpV([-1, 3.5, 8], [0, TOP - 6, 0], k), null, lerp(46, 52, k), 0.03);
  }, { chip: 'RISING WATER', hud: HUDP('👥', '20 PLAYERS', wt('l01', 'twenty') + 0.05) });
  // 3. Welcome to Rising Water!: the line-up from the front, the bean's tag (with its gear) over his head
  add(ls('g0'), DAY, (T, t, u, S, C) => {
    S.light(0, 0, 8); put(S, S.me, LME, 0, {}, 'grin'); put(S, S.bean, LBEAN, -0.25, { armR: [-2.5 + Math.sin(T * 9) * 0.3, 0, -0.3] }, 'hugeGrin'); lineup(S, T);
    cam(C, T, t / 1.6, [-1.5, 6.4, 25], [-1.0, 5.6, 21.5], [-1.5, 2.6, 8.5], [-1.2, 2.6, 8.5], 50, 0.02);
  }, { chip: 'RISING WATER' });
  // 4. Climb... or get DUCKED!: the sea comes up to the lobby's edge; everyone looks down
  add(wt('g0', 'climb') - 0.05, TENSE, (T, t, u, S, C) => {
    S.light(0, 0, 8); put(S, S.me, LME, 0.3, { head: [0.35, 0.4, 0] }, 'shock'); put(S, S.bean, LBEAN, 0.4, { head: [0.3, 0, 0] }, 'happy');
    LINE.forEach(([x, z], i) => S.put(S.players[i], x, 0, z, 0.3, { head: [0.35, 0.3, 0] }, i % 2 ? 'shock' : 'scared'));
    cam(C, T, t / 1.8, [-2.5, 2.2, 23.5], [-2.2, 2.9, 21.0], [-2.5, 2.6, 8.5], [-2.2, 3.0, 8.5], 50, 0.02);
  }, { chip: 'RISING WATER', hud: HUDP('🌊', 'THE WATER IS RISING!', wt('g0', 'or') - 0.05, { border: '#4aa0ff', color: '#7fe0ff' }) });
  // 5. GO!: everybody runs for the steps (a flash)
  add(TGO - 0.02, DAY, (T, t, u, S, C, fx) => {
    flashIn(fx, T - TGO, 0.2, 0.7); S.light(0, 0, 8); const m = myLobby(T); put(S, S.me, m.p, m.ry, m.pose, 'determined');
    LINE.forEach((_, i) => runner(S, T, i, RUN_ORDER[i])); const b = beanLobby(T); put(S, S.bean, b.p, b.ry, b.pose, 'determined');
    cam(C, T, t / 0.5, [-9, 4.0, 21], [-8, 3.6, 20], [2, 2.0, 8.5], [3, 2.0, 8.5], 52, 0.05);
  }, { chip: 'FLOOR 0', hud: HUDP('🏁', 'GO!', TGO - 0.02, { size: 110 }) });
  // 6. If the water touches you... you turn into a rubber duck.: Noodle trips; the water comes over the lobby; POOF, a duck.
  //    (The bean is in the same water, and nothing happens to him: the clue.)
  add(ls('l02') + 0.03, DAY, (T, t, u, S, C) => {
    S.light(-2, 0, 8); const m = myLobby(T); put(S, S.me, m.p, m.ry, m.pose, 'determined');
    LINE.forEach((_, i) => { if (i !== 5) runner(S, T, i, RUN_ORDER[i]); });
    const b = beanLobby(T); put(S, S.bean, b.p, b.ry, b.pose, 'determined');
    const nd = [LINE[5][0] + Math.min(T - TGO - 0.1, TTRIP - TGO - 0.1) * 6.0, 0, LINE[5][1] - 0.6];
    if (T < TTRIP) put(S, S.players[5], nd, PI / 2, runP(T), 'determined');
    else if (T < TDUCK0) { const c = put(S, S.players[5], [nd[0] + 0.8, 0.55, nd[2]], PI / 2, flail(T), 'scream'); c.root.rotation.x = 1.25; }
    S.puff([nd[0] + 0.6, Math.max(0, S.waterY), nd[2]], (T - TDUCK0) / 0.6, 1.4);
    if (T > TDUCK0) S.duck(0, NOOD[0], NOOD[1], T, T - TDUCK0, 5, 1.5, -0.6);
    S.quack([NOOD[0] + 1.2, Math.max(0, S.waterY) + 3.0, NOOD[1] + 0.8], (T - TDUCK0 - 0.1) / 1.2, 0.8);
    const sk = ((T - 9.0) % 0.4) / 0.4; if (T > 9.2) S.splash(0, [b.p[0], S.waterY, b.p[2]], sk * 0.6, 0.45);
    cam(C, T, t / 2.6, [-17, 9.5, 21], [-15.5, 8.6, 19.5], [-4.5, 0.2, 8.5], [-3.5, 0.2, 8.5], 48, 0.02);
  }, { chip: 'FLOOR 0', hud: HUDP('🦆', 'DUCKED!', TDUCK0 + 0.05, { border: '#ffd34d', color: '#ffd34d' }) });
  // 7. And this tiny kid would NOT stop following me.: me up the steps; the bean, down in the water, still coming
  const TC7 = ls('l03') + 0.1;
  const my7 = (T) => { const pts = [stepW(0, 0), ...[1, 2, 3, 4, 5].map((k) => stepW(0, k))]; const ts = [TC7, TC7 + 0.3, TC7 + 0.6, TC7 + 0.9, TC7 + 1.2, TC7 + 1.5]; const r = path(pts, ts, T, 0.9); return { ...r, pose: r.moving ? jumpP : {} }; };
  add(ls('l03'), DAY, (T, t, u, S, C) => {
    S.light(6, 2, 8); const m = my7(T); const look = T > wt('l03', 'stop') - 0.2;
    put(S, S.me, m.p, look ? m.ry + 2.4 : m.ry, look ? { head: [0.3, 0, 0] } : m.pose, look ? 'annoyed' : 'determined');
    const b = beanLobby(T); put(S, S.bean, b.p, b.ry, b.pose, 'determined');
    S.splash(1, [b.p[0], S.waterY, b.p[2]], ((T - 10) % 0.35) / 0.35 * 0.55, 0.4);
    ducks(S, T, 3);
    cam(C, T, t / 2.2, [19, 5.5, 23], [17.5, 7.0, 21.5], [5.5, 2.4, 8.0], [6.5, 3.6, 7.5], 46, 0.02);
  }, { chip: 'FLOOR 0' });
  // 8. Wait for meee!: the bean, running through the water, splashing (and still not a duck)
  add(ls('b1'), DAY, (T, t, u, S, C) => {
    S.light(2, 0, 8); const b = beanLobby(T); const c = put(S, S.bean, b.p, b.ry, { ...b.pose, armR: [-2.6 + Math.sin(T * 11) * 0.4, 0, -0.4] }, talk(T, 'b1', 'yell', 'determined'));
    S.splash(0, [b.p[0], S.waterY, b.p[2]], ((T - 12) % 0.32) / 0.32 * 0.5, 0.4); S.splash(1, [b.p[0] + 0.3, S.waterY, b.p[2] - 0.2], ((T - 12.16) % 0.32) / 0.32 * 0.5, 0.35);
    ducks(S, T, 3); put(S, S.me, stepW(0, 5), PI, {}, 'annoyed');
    const h = headOf(c); cam(C, T, t / 1.3, [h[0] + 4.6, h[1] + 0.3, h[2] + 3.2], [h[0] + 3.6, h[1] + 0.2, h[2] + 2.6], [h[0], h[1] - 0.25, h[2]], null, 44, 0.02);
  }, { chip: 'FLOOR 0' });
  // 9. Sorry, lil bean! I'm not getting ducked!: me running along floor 1, shouting back
  const TR9 = ls('l04');
  add(TR9, DAY, (T, t, u, S, C) => {
    S.light(...F(1, 0, 8.5, 0)); const lx = lerp(-3.5, 4.5, clamp((T - TR9) / 1.9));
    const back = T < wt('l04', 'i\'m');
    putF(S, S.me, 1, lx, 8.5, 0, PI / 2 - (back ? 0.55 : 0.2), back ? { ...runP(T), head: [0, -1.1, 0] } : runP(T), talk(T, 'l04', 'grin', 'smirk'));
    const b = beanLobby(T); put(S, S.bean, b.p, b.ry, b.pose, 'determined');
    camF(C, T, t / 2.0, 1, [lx + 6.5, 3.6, 13.5], [lx + 5.0, 3.8, 13.0], [lx - 0.5, 2.8, 8.5], null, 46, 0.03);
  }, { chip: 'FLOOR 1' });
  // 10. Floor three. The stairs are falling! Jump, jump, JUMP!: the steps drop into the sea behind me
  const J10 = [16.85, wt('l05', 'jump'), wt('l05', 'jump', 1), wt('l05', 'jump', 2), wt('l05', 'jump', 2) + 0.28];
  // legs: run to the corner, hop to step 1, wait, then a hop on every "jump" (and one more onto floor 4)
  const my10 = (T) => { const s = (k) => stepW(3, k);
    const pts = [F(3, 1.0, 8.5, 0), s(0), s(1), s(1), s(2), s(3), s(4), s(5)];
    const ts = [16.2, 16.85, 17.2, J10[1], J10[1] + 0.26, J10[2] + 0.26, J10[3] + 0.26, J10[4] + 0.28];
    const r = path(pts, ts, T, 0); const hop = r.i === 1 || r.i >= 3;
    if (hop && r.moving) return { ...path(pts, ts, T, 0.9), pose: jumpP }; return { ...r, ry: r.i === 2 ? facing(s(1), s(2)) : r.ry, pose: r.moving ? runP(T) : {} }; };
  add(ls('l05'), TENSE, (T, t, u, S, C) => {
    S.light(...F(3, 7, 7, 2)); const m = my10(T); put(S, S.me, m.p, m.ry, m.pose, T > J10[1] - 0.2 ? 'panic' : 'worried');
    for (let k = 1; k <= 4; k++) { const tl = J10[k] + 0.2; S.stepAt(3, k, T - tl); const sp = stepW(3, k); S.splash(k - 1, [sp[0], S.waterY, sp[2]], (T - tl - 0.75) / 1.1, 0.9); }
    camF(C, T, t / 2.4, 3, [17.5, 1.0, 17.5], [16.0, 2.4, 16.5], [6.0, 2.4, 8.0], [8.0, 3.8, 6.5], 50, 0.03); ducks(S, T, 5, C);
  }, { chip: 'FLOOR 3' });
  // 11. Floor six. Twelve players left. Seven. Four. Then just me.: high and wide; the sea climbs; ducks pop up all round
  add(ls('l06'), TENSE, (T, t, u, S, C) => {
    S.light(0, 24, 0, 0.45, 0.75, 1.6); for (let k = 1; k <= 4; k++) S.stepAt(3, k, 99);
    const lx = lerp(-4.5, 4.0, clamp((T - ls('l06')) / 3.0)); putF(S, S.me, 6, lx, 8.5, 0, PI / 2, runP(T), 'determined');
    // two players on floor 5, caught when the sea reaches it
    [[1, -1.5], [2, 1.5]].forEach(([i, x], j) => { const tk = TFOUR + 0.05 * j; if (T < tk) putF(S, S.players[i], 5, x + (T - 18.6) * 1.6, 8.5 + j, 0, PI / 2, runP(T, 14, j), 'scream');
      else { const p = F(5, x + (tk - 18.6) * 1.6, 8.5 + j, 0); S.puff([p[0], S.waterY, p[2]], (T - tk) / 0.6, 1.2); S.duck(14 + j, p[0], p[2], T, T - tk, i, 1.5, 0.4); } });
    ducks(S, T);
    cam(C, T, t / 3.0, [36, 50, 44], [31, 52, 47], [0, 22, 2], [0, 25, 2], 46, 0.03);
  }, { chip: 'FLOOR 6', hud: (T) => { const n = T < TW ? 15 : T < TSEV ? 12 : T < TFOUR ? 7 : T < TJUST ? 4 : 1; const t0 = [0, TW, TSEV, TFOUR, TJUST][[15, 12, 7, 4, 1].indexOf(n)];
    return { icon: '👥', text: n === 1 ? '1 PLAYER LEFT' : `${n} PLAYERS LEFT`, pop: T - t0, border: n === 1 ? '#ff5a5a' : '#ffffff' }; } });
  // 12. Floor nine. The last door.: up the last steps, to the door
  const T12 = ls('l07');
  const my12 = (T) => { const pts = [stepW(8, 3), stepW(8, 4), stepW(8, 5), F(9, -4.7, 7.6, 0)]; const ts = [T12, T12 + 0.3, T12 + 0.6, T12 + 1.15]; const r = path(pts, ts, T, 0); const hop = r.i <= 1;
    if (hop) return { ...path(pts, ts, T, 0.9), pose: jumpP }; return { ...r, pose: r.moving ? runP(T) : {} }; };
  add(T12, DAY, (T, t, u, S, C) => {
    S.light(...F(9, 0, 7, 0)); const m = my12(T); put(S, S.me, m.p, m.moving ? m.ry : RY(9, PI), m.pose, 'determined');
    camF(C, T, t / 1.4, 9, [-11, 5.5, 21], [-8, 5.0, 19], [-3.5, 3.4, 6.5], [-1.5, 4.0, 5.5], 48, 0.02);
  }, { chip: 'FLOOR 9' });
  // 13. And it needs... two players.: I press my button (1 of 2); push in on the sign
  const TPR = wt('l07', 'needs');
  add(wt('l07', 'and') - 0.02, TENSE, (T, t, u, S, C) => {
    S.light(...F(9, 0, 7, 0)); const k = clamp((T - TPR) / 0.12); S.btnAt(0, k); S.count(T > TPR ? 1 : 0);
    putF(S, S.me, 9, -BTN_X, 7.6, 0, PI, { armR: [lerp(-1.2, -1.6, k), 0, -0.2], head: [T > TPR + 0.3 ? -0.15 : 0.15, T > TPR + 0.3 ? -0.9 : 0, 0] }, T > TPR + 0.3 ? 'worried' : 'determined');
    camF(C, T, t / 1.45, 9, [-2.4, 4.5, 16.5], [-0.4, 8.6, 14.2], [-2.0, 4.2, 6], [0, 9.2, 5], 46, 0.02);
  }, { chip: 'FLOOR 9' });
  // 14. Everyone else was a duck. Everyone except...: over my shoulder, down at the sea: ducks everywhere
  add(ls('l08'), SOFT, (T, t, u, S, C) => {
    S.light(...F(9, 2, 26, -12), 0.45, 0.75, 1.6); S.count(1); S.btnAt(0, 1);
    for (let i = 0; i < 16; i++) { const a = i * 2.39996, r = Math.sqrt((i + 0.5) / 16); const lx = Math.cos(a) * r * 15 + 2, lz = 25 + Math.sin(a) * r * 10;
      const p = F(9, lx, lz, 0); S.duck(i, p[0], p[2], T, 9, [5, -1, 1, -1, 0, -1, 2, 3, -1, 4, -1, 6, 7, -1, 8, -1][i], 1.5, i * 1.1); }
    putF(S, S.me, 9, 1.8, 11.2, 0, 0, { head: [0.7, 0, 0] }, 'sadTalk');
    camF(C, T, t / 2.5, 9, [-0.6, 14.5, 6.2], [0.6, 13.8, 6.6], [2.5, -12, 23], [5.5, -13, 22], 52, 0.02);
  }, { chip: 'FLOOR 9' });
  // 15. Lil bean. Two floors down. And the water was right under him.: the bean on floor 7 where the steps were
  add(ls('l09'), TENSE, (T, t, u, S, C) => {
    S.light(...F(7, 6, 8, 0)); for (let k = 1; k <= 4; k++) S.stepAt(7, k, 99);
    putF(S, S.bean, 7, 5.6, 9.2, 0, 1.5, { head: [-0.5, 0, 0], armL: [-0.6, 0, 0.3], armR: [-0.6, 0, -0.3] }, T < wt('l09', 'and') ? 'scared' : 'teary');
    const k = ease(clamp((T - wt('l09', 'water')) / 1.0));
    cam(C, T, 0, lerpV(W(7, [15.5, 2.6, 18.5]), W(7, [13.5, 1.6, 15.5]), clamp((T - ls('l09')) / 3)), null, lerpV(W(7, [6.0, 3.6, 8.2]), W(7, [6.0, -0.4, 10.5]), k), null, 46, 0.02); ducks(S, T, 99, C);
  }, { chip: 'FLOOR 7', hud: HUDP('⏱️', '6 SECONDS', wt('l09', 'water') + 0.1, { border: '#ff5a5a', color: '#ff7a7a' }) });
  // 16. So I jumped back down.: off the edge of floor 8, down to him
  const TJD = wt('l10', 'jumped');
  add(ls('l10'), TENSE, (T, t, u, S, C) => {
    S.light(...F(7, 7, 7, 2)); for (let k = 1; k <= 4; k++) S.stepAt(7, k, 99);
    const r = path([[9.4, 5, 6.2], [9.4, 5, 6.2], [6.8, 0, 7.6]], [ls('l10'), TJD, TJD + 0.5], T, 1.2);
    putF(S, S.me, 7, r.p[0], r.p[2], r.p[1], r.moving || T < TJD ? -1.08 : -0.64, r.moving ? jumpP : T > TJD + 0.5 ? { legL: [-0.6, 0, 0], legR: [-0.6, 0, 0], lean: 0.3 } : {}, 'determined');
    putF(S, S.bean, 7, 5.6, 9.2, 0, T > TJD + 0.3 ? 2.2 : 1.5, { head: [-0.5, 0, 0] }, T > TJD ? 'gasp' : 'teary');
    S.streak(W(7, [r.p[0], r.p[1] + 2, r.p[2]]), T, r.moving ? 0.3 : 0, C, -1);
    camF(C, T, t / 1.1, 7, [17, 4.0, 17.5], [15.5, 3.2, 16.5], [8.0, 5.0, 7.0], [7.2, 2.8, 7.8], 48, 0.03); ducks(S, T, 99, C);
  }, { chip: 'FLOOR 7' });
  // 17. You came back?: the bean's face
  add(ls('b2'), SOFT, (T, t, u, S, C) => {
    S.light(...F(7, 6, 8, 0)); for (let k = 1; k <= 4; k++) S.stepAt(7, k, 99);
    const c = putF(S, S.bean, 7, 5.6, 9.2, 0, 1.0, { head: [-0.4, 0.4, 0] }, talk(T, 'b2', 'teary', 'teary'));
    putF(S, S.me, 7, 6.8, 7.6, 0, -0.64, {}, 'softTalk');
    const h = headOf(c); cam(C, T, t / 1.0, offF(7, h, 2.4, 0.5, 3.9), offF(7, h, 2.0, 0.35, 3.2), [h[0], h[1] - 0.1, h[2]], null, 40, 0.006);
  }, { chip: 'FLOOR 7' });
  // 18. Grab on! Three, two, one... UP!: the bean on my back; the sea comes over floor 7 as I jump
  const TUP = wt('l11', 'up');
  add(ls('l11'), TENSE, (T, t, u, S, C) => {
    S.light(...F(7, 7, 7, 2)); for (let k = 1; k <= 4; k++) S.stepAt(7, k, 99);
    const r = path([[6.8, 0, 7.6], [6.8, 0, 7.6], [9.6, 5, 5.6]], [ls('l11'), TUP, TUP + 0.5], T, 2.0); const ry = 2.1;
    const crouch = T > wt('l11', 'one') && T < TUP;
    putF(S, S.me, 7, r.p[0], r.p[2], r.p[1] + (crouch ? -0.35 : 0), ry, r.moving ? jumpP : crouch ? { legL: [-0.7, 0, 0], legR: [-0.7, 0, 0], lean: 0.35 } : { armL: [-0.6, 0, 0.2], armR: [-0.6, 0, -0.2] }, talk(T, 'l11', T > TUP - 0.1 ? 'yell' : 'determined', 'determined'));
    const on = clamp((T - ls('l11') - 0.25) / 0.35);
    const bk = [r.p[0] - Math.sin(ry) * 0.85, r.p[1] + lerp(0, 2.55, on) + (crouch ? -0.35 : 0), r.p[2] - Math.cos(ry) * 0.85];
    const b0 = [5.6, 0, 9.2];
    putF(S, S.bean, 7, lerp(b0[0], bk[0], on), lerp(b0[2], bk[2], on), bk[1], ry, on > 0.5 ? { sit: true, armL: [-1.6, 0, -0.3], armR: [-1.6, 0, 0.3] } : jumpP, T > TUP ? 'scream' : 'determined');
    const fl = W(7, [6.8, 0, 7.6]); S.splash(0, [fl[0], S.waterY, fl[2]], (T - TUP + 0.05) / 1.2, 1.3); S.splash(1, [fl[0] - 3, S.waterY, fl[2] + 1.5], (T - TUP - 0.1) / 1.2, 1.1);
    S.streak(W(7, [r.p[0], r.p[1] + 2, r.p[2]]), T, r.moving ? 0.35 : 0, C, 1);
    camF(C, T, t / 2.8, 7, [15.5, 1.8, 16.5], [14.5, 4.5, 15.0], [7.2, 3.2, 7.2], [8.6, 6.0, 6.2], 50, T > TUP ? 0.06 : 0.02); ducks(S, T, 99, C);
  }, { chip: 'FLOOR 7', hud: (T) => { const ks = [[wt('l11', 'three'), '3'], [wt('l11', 'two'), '2'], [wt('l11', 'one'), '1'], [TUP, 'UP!']]; let o = null; ks.forEach(([t0, s]) => { if (T >= t0) o = { icon: s === 'UP!' ? '🚀' : '⏱️', text: s, pop: T - t0, size: 110 }; }); return o; } });
  // 19. We hit both buttons... at the same time.: floor 9, one of us at each button
  const TSAME = wt('l12', 'same');
  add(ls('l12'), DAY, (T, t, u, S, C) => {
    S.light(...F(9, 0, 7, 0)); const k = clamp((T - TSAME) / 0.12); S.btnAt(0, k); S.btnAt(1, k); S.count(T > TSAME ? 2 : 0);
    const raise = clamp((T - (TSAME - 0.7)) / 0.3);
    putF(S, S.me, 9, -BTN_X, 7.4, 0, PI, { armR: [lerp(-0.2, -2.6, raise) + k * 1.2, 0, -0.2] }, T > TSAME ? 'grin' : 'determined');
    putF(S, S.bean, 9, BTN_X, 7.2, 0, PI, { armL: [lerp(-0.2, -2.6, raise) + k * 1.2, 0, 0.2] }, T > TSAME ? 'hugeGrin' : 'determined');
    camF(C, T, t / 2.2, 9, [0, 7.5, 30.5], [0, 6.6, 28.0], [0, 4.0, 6.5], [0, 3.8, 6.5], 58, 0.02);
  }, { chip: 'FLOOR 9' });
  // 20. Door open! Survivors... TWO!: the doors slide apart, light and confetti
  const TOPEN = wt('g1', 'door');
  add(ls('g1'), WIN, (T, t, u, S, C, fx) => {
    S.light(...F(9, 0, 7, 0)); S.btnAt(0, 1); S.btnAt(1, 1); S.count(2); S.doorAt(ease(clamp((T - TOPEN) / 0.8)));
    flashIn(fx, T - TOPEN - 0.5, 0.3, 0.45); S.confetti(F(9, 0, 8, 5), T - TOPEN - 0.4);
    const jb = Math.abs(Math.sin((T - TOPEN) * 5.2)) * (T > TOPEN + 0.6 ? 1.0 : 0);
    putF(S, S.me, 9, -1.8, 9.0, jb, 0.5, T > TOPEN + 0.6 ? cheerP(T) : {}, T > TOPEN + 0.6 ? 'hugeGrin' : 'gasp');
    putF(S, S.bean, 9, 1.6, 9.2, jb * 0.7, -0.4, T > TOPEN + 0.6 ? cheerP(T + 0.3) : {}, T > TOPEN + 0.6 ? 'laugh' : 'gasp');
    camF(C, T, t / 2.6, 9, [-5.5, 4.0, 19.5], [-3.0, 4.6, 17.0], [0, 3.6, 7.0], [0, 4.2, 7.0], 50, 0.02);
  }, { chip: 'FLOOR 9', hud: HUDP('🏆', 'SURVIVORS: 2', wt('g1', 'two') - 0.02, { border: '#ffd34d', color: '#ffd34d' }) });
  // 21. And then... his name changed.: his tag glitches and turns gold: GAME DEV
  const TNAME = wt('l13', 'name'), TCH = wt('l13', 'changed');
  const devTag = (S, T) => { if (T < TNAME) { S.beanForce = true; return; } if (T < TCH + 0.1) { const g = Math.floor(T * 22) % 2 === 0; S.beanForce = g; S.devTag.visible = !g; return; } S.beanForce = false; S.devTag.visible = true; };
  add(ls('l13'), SOFT, (T, t, u, S, C) => {
    S.light(...F(9, 0, 7, 0)); S.btnAt(0, 1); S.btnAt(1, 1); S.count(2); S.doorAt(1, 0.35);
    const c = putF(S, S.bean, 9, 1.6, 9.2, 0, -0.3, { head: [-0.12, 0, 0] }, T < TCH ? 'smile' : 'shy'); devTag(S, T);
    putF(S, S.me, 9, -1.4, 9.4, 0, 0.8, { head: [-0.1, 0.4, 0] }, T > TCH ? 'shock' : 'smile');
    const h = headOf(c); cam(C, T, t / 1.6, offF(9, h, 1.2, 0.2, 9.2), offF(9, h, 0.9, 0.35, 7.8), [h[0], h[1] + 0.35, h[2]], [h[0], h[1] + 0.45, h[2]], 42, 0.01);
  }, { chip: 'FLOOR 9' });
  // 22. I made this game.: the bean, shy, under his new tag
  add(ls('b3'), SOFT, (T, t, u, S, C) => {
    S.light(...F(9, 0, 7, 0)); S.doorAt(1, 0.35); S.btnAt(0, 1); S.btnAt(1, 1); S.count(2); S.beanForce = false; S.devTag.visible = true;
    const c = putF(S, S.bean, 9, 1.6, 9.2, 0, -0.3, { head: [-0.15, 0, 0] }, talk(T, 'b3', 'softTalk', 'shy'));
    putF(S, S.me, 9, -1.4, 9.4, 0, 0.8, {}, 'shock');
    faceCam(C, T, t / 1.2, c, { d0: 7.6, d1: 6.8, side: -0.25, dy: 0.3, ly: 0.3, fov: 40 });
  }, { chip: 'GAME DEV' });
  // 23. The water can't touch me.: a flash back to the lobby: the bean in the water, a ring round his feet. No duck.
  const TFB = wt('b3', 'the') - 0.04;
  add(TFB, MEM, (T, t, u, S, C, fx) => {
    flashIn(fx, T - TFB, 0.25, 0.7); const T8 = 13.05 + (T - TFB) * 0.45; S.water(0.75, T8); S.tint(1);
    const b = beanLobby(T8); const c = put(S, S.bean, b.p, b.ry, b.pose, 'yell');
    S.splash(0, [b.p[0], 0.75, b.p[2]], ((T8 - 12) % 0.32) / 0.32 * 0.5, 0.4); S.duck(0, -7.6, 9.2, T8, 9, 5, 1.5, -0.6);
    S.clue.position.set(b.p[0], 0.8, b.p[2]); S.clue.material.opacity = clamp((T - TFB - 0.3) / 0.25) * (0.85 + 0.15 * Math.sin(T * 12)); S.clue.scale.setScalar(1 + 0.08 * Math.sin(T * 9));
    put(S, S.me, stepW(0, 5), PI, {}, 'annoyed'); S.beanForce = true;
    cam(C, T, t / 1.7, [b.p[0] + 6.4, 3.4, b.p[2] + 6.2], [b.p[0] + 5.4, 3.0, b.p[2] + 5.4], [b.p[0], 1.1, b.p[2]], null, 44, 0.01);
  }, { chip: 'FLOOR 0', hud: HUDP('👀', 'NO DUCK?!', TFB + 0.45, { border: '#ffd34d', color: '#ffd34d' }) });
  // 24. I just wanted to see if anyone would come back for me.: back on floor 9; the bean looks down, then up at me
  add(wt('b3', 'i', 1) - 0.05, SOFT, (T, t, u, S, C) => {
    S.light(...F(9, 0, 7, 0)); S.doorAt(1, 0.35); S.btnAt(0, 1); S.btnAt(1, 1); S.count(2); S.beanForce = false; S.devTag.visible = true;
    const up = T > wt('b3', 'come') - 0.1;
    const c = putF(S, S.bean, 9, 1.6, 9.2, 0, -0.5, { head: [up ? -0.4 : 0.35, 0, 0] }, up ? 'teary' : talk(T, 'b3', 'sadTalk', 'shy'));
    putF(S, S.me, 9, -1.4, 9.4, 0, 0.9, {}, 'worried');
    const h = headOf(c); cam(C, T, t / 3.0, offF(9, h, -3.0, 0.4, 4.4), offF(9, h, -2.2, 0.2, 3.6), [h[0], h[1] - 0.1, h[2]], null, 40, 0.006);
  }, { chip: 'GAME DEV' });
  // 25. Wait... nobody ever came back?: my face
  add(ls('l14'), SOFT, (T, t, u, S, C) => {
    S.light(...F(9, 0, 7, 0)); S.doorAt(1, 0.35); S.count(2); S.btnAt(0, 1); S.btnAt(1, 1); S.devTag.visible = true; S.beanForce = false;
    const c = putF(S, S.me, 9, -1.4, 9.4, 0, 0.9, { head: [0.35, 0, 0] }, talk(T, 'l14', 'softTalk', 'worried'));
    putF(S, S.bean, 9, 1.6, 9.2, 0, -0.6, {}, 'teary');
    faceCam(C, T, t / 1.6, c, { d0: 5.6, d1: 4.9, side: 0.35, dy: 0.0, ly: -0.3, fov: 40 });
  }, { chip: 'GAME DEV' });
  // 26. Nobody. Until you.: the bean's face: sad, then a happy cry
  const TUNTIL = wt('b4', 'until');
  add(ls('b4'), SOFT, (T, t, u, S, C) => {
    S.light(...F(9, 0, 7, 0)); S.doorAt(1, 0.35); S.count(2); S.btnAt(0, 1); S.btnAt(1, 1); S.devTag.visible = true; S.beanForce = false;
    const c = putF(S, S.bean, 9, 1.6, 9.2, 0, -0.6, { head: [-0.4, 0, 0] }, T < TUNTIL - 0.1 ? 'cry' : 'gladCry');
    putF(S, S.me, 9, -1.4, 9.4, 0, 0.9, {}, 'smile');
    faceCam(C, T, t / 2.2, c, { d0: 4.6, d1: 3.6, side: -0.5, dy: 0.6, ly: -0.1, fov: 40 });
  }, { chip: 'GAME DEV' });
  // 27. Ready for round two? Remember...: he grins, snaps; a flash, and we're back in the lobby, the water down again
  const TREADY = wt('b4', 'ready'), TRESET = wt('b4', 'two') - 0.05;
  add(TREADY - 0.08, WIN, (T, t, u, S, C, fx) => {
    S.light(...F(9, 0, 7, 0)); S.doorAt(1, 0.35); S.count(2); S.btnAt(0, 1); S.btnAt(1, 1); S.devTag.visible = true; S.beanForce = false;
    const c = putF(S, S.bean, 9, 1.6, 9.2, 0, -0.6, { armR: [lerp(-0.4, -2.8, clamp((T - TREADY - 0.2) / 0.25)), 0, -0.3], head: [-0.25, 0, 0] }, 'winkGrin');
    putF(S, S.me, 9, -1.4, 9.4, 0, 0.9, {}, 'smile');
    flashIn(fx, T - TRESET, 0.45, 1.0);
    const h = headOf(c); cam(C, T, t / 0.6, offF(9, h, -1.8, 0.9, 5.0), offF(9, h, -1.2, 0.8, 4.4), [h[0], h[1] + 0.2, h[2]], null, 42, 0.01);
  }, { chip: 'GAME DEV' });
  add(TRESET, DAY, (T, t, u, S, C, fx) => {
    flashIn(fx, T - TRESET, 0.45, 1.0); S.light(0, 0, 8); S.devTag.visible = true; S.beanForce = false;
    put(S, S.me, LME, 0, { head: [-0.08, 0, 0] }, T < wt('b4', 'remember') ? 'shock' : 'determined');
    put(S, S.bean, LBEAN, -0.7, { head: [-0.45, 0, 0] }, 'happy'); lineup(S, T);
    // the end: framed as the first shot's first frame (d 5.0), so it loops
    const D = TL.duration; faceCam(C, T, (T - TRESET) / (D - TRESET), S.me, { d0: 6.6, d1: 5.0, side: 0.42, dy: 0.3, ly: -0.5, fov: 42 });
  }, { chip: 'RISING WATER', hud: (T) => (T > TRESET + 0.2 && T < TL.duration - 0.6 ? { icon: '🔄', text: 'ROUND 2', pop: T - TRESET - 0.2 } : null) });

  return { shots };
}
