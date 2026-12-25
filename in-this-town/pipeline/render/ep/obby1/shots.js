// Shot list for "Can You Beat It? #1: The Sky Obby" (gaming series). One run through an original obby, played like a
// Short: a chase camera behind me for the gameplay, a face held on every big beat, a reaction after every reveal.
// The clue in plain sight: a shadow on the start pad with nothing above it (shot 1, and the last shot), and the shadows
// on the clouds under Level 7 (before anyone notices them). The last line ("Level one... again.") lands me back on the
// start pad, framed as in the first shot, so the video loops.
// My run is one simulation (meAt(T)): every shot puts its camera somewhere in it.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, clamp, noise1 } from '/src/lib.js';
import { makeSky, CLOUD, L1, SPIN, SPIN_R, LAVA0, LAVA1, PILLAR, PILLAR_H, CP7, INV, FAR7, ICE0, ICE1, FIN, BTN, TRAP, SECRET } from './sets.js';

export const makers = { sky: () => makeSky() };
export const captionStyle = { size: 90, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#7fe0ff', voiceScale: 1.3,
  emoji: { lava: '🔥', invisible: '👻', shadows: '👀', ice: '🧊', button: '🔴', win: '🏆', percent: '💯', fell: '😱', go: '🏁' } };
export const chipStyle = { y: 0.155 };
export const style = { roblox: true };

const PI = Math.PI, E_ = PI / 2, W_ = -PI / 2;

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
  const add = (start, fx, run, extra = {}) => shots.push({ start, set: 'sky', fx, run: (T, t, u, S, C, f) => { S.reset(); run(T, t, u, S, C, f); tags(S, C); }, ...extra });
  const tags = (S, C) => [S.me, ...S.players].forEach((c) => { const d = C.position.distanceTo(c.root.position); c.root.children.forEach((ch) => { if (ch.userData && ch.userData.tag) { ch.visible = d > 13; ch.material.opacity = clamp((d - 13) / 6); } }); });
  const HUDP = (icon, text, t0, o = {}) => (T) => (T > t0 ? { icon, text, pop: T - t0, ...o } : null);
  const count = (T, t0, t1, a, b) => Math.round(lerp(a, b, easeOut(clamp((T - t0) / (t1 - t0)))));

  const DAY = { exposure: 1.0, bloom: [0.28, 0.45, 0.95], vignette: 0.22, sat: 1.2 };
  const TENSE = { exposure: 0.98, bloom: [0.26, 0.45, 0.95], vignette: 0.4, sat: 1.1 };
  const WIN = { exposure: 1.02, bloom: [0.4, 0.5, 0.9], vignette: 0.22, sat: 1.24 };
  const HARD = { exposure: 0.96, bloom: [0.36, 0.5, 0.9], vignette: 0.45, sat: 1.12 };

  // ---------- the timings ----------
  const TGO = wt('g0', 'go');
  const TNOW = wt('l03', 'now');
  const TJ5 = wt('l04', 'jump');
  const TJ7 = wt('l07', 'jumped') - 0.02;
  const TPRESS = wt('l14', 'pressed') + 0.2;
  const TCONG = ls('g1');
  const THARD = wt('g2', 'hard');
  const TDROP = wt('l16', 'mode') + 0.12;
  const TLAND = TDROP + 0.95;
  const END = TL.duration;
  // the spinning bar passes over my spot (x 37) at TNOW + 0.23 and every 0.65 s before it
  const OM = PI / 0.65, TBAR = TNOW + 0.23;
  const barA = (T) => OM * (T - TBAR);
  // the lava: on for 0.9 s every 3 s (on as "lava" is said, and again just as I land on the pillar)
  const LAVA_T0 = TJ5 + 0.25 - 3.0;
  const lavaK = (T) => { if (T < LAVA_T0) return 0; const p = (T - LAVA_T0) % 3.0; return p < 0.12 ? p / 0.12 : p < 0.85 ? 1 : p < 1.0 ? 1 - (p - 0.85) / 0.15 : 0; };

  // ---------- my run (one track for the whole video) ----------
  const SEG = [];
  let cur = { t: 0, p: [0, 0, 0] };
  const go = (m, t1, b, o = {}) => { SEG.push({ m, t0: cur.t, t1, a: cur.p, b, ...o }); cur = { t: t1, p: b }; };
  const at = (t, p) => { if (t > cur.t) go('stand', t, cur.p); cur = { t, p }; };
  go('stand', TGO + 0.05, [0, 0, 0]);
  go('run', TGO + 0.45, [6.6, 0, 0]);
  go('jump', TGO + 0.85, [L1[0], 0, -0.8], { h: 2.0 });
  go('jump', TGO + 1.25, [L1[1], 0, 0.8], { h: 2.0 });
  go('jump', TGO + 1.65, [L1[2], 0, -0.8], { h: 2.0 });
  go('jump', TGO + 2.05, [L1[3], 0, 0.8], { h: 2.0 });
  go('jump', TGO + 2.5, [34.4, 0, 0], { h: 2.4 });
  go('run', TGO + 2.9, [37, 0, 0]);
  go('stand', TNOW, [37, 0, 0], { look: 1 });
  go('jump', TNOW + 0.5, [40.8, 0, 0], { h: 2.4 });
  go('run', TNOW + 1.1, [47.6, 0, 0]);
  go('jump', TNOW + 1.45, [51.5, 0, 0], { h: 1.8 });
  go('stand', TNOW + 1.6, [51.5, 0, 0]);
  go('run', TJ5 - 0.05, [60.0, 0, 0], { rate: 13 });
  go('jump', TJ5 + 0.38, [PILLAR[0], PILLAR_H, 0], { h: 1.6 });
  go('stand', LAVA_T0 + 3.0 + 1.02, [PILLAR[0], PILLAR_H, 0]);
  go('jump', cur.t + 0.3, [66.2, 0, 0], { h: 1.2 });
  go('run', cur.t + 0.22, [69.6, 0, 0]);
  go('jump', cur.t + 0.3, [74, 0, 0], { h: 1.6 });
  go('jump', cur.t + 0.42, [81.4, 0, 0], { h: 2.6 });
  go('run', cur.t + 0.45, [86.6, 0, 0]);
  go('stand', TJ7, [86.6, 0, 0]);
  // the first try: straight ahead (the tile is off to the side), and all the way down
  go('jump', TJ7 + 0.42, [91.4, -0.2, -0.3], { h: 2.0 });
  go('fall', ls('l08') - 0.1, [93.6, CLOUD - 9, -0.6], { spin: 1 });
  // fail number two: respawn, jump, fall; fail number five: respawn, jump left, fall
  const TF2 = wt('l08', 'fail'), TF5 = wt('l08', 'fail', 1), TF12 = wt('l08', 'fail', 2);
  at(TF2 - 0.12, [CP7[0], 0, 0]);
  go('run', TF2 + 0.12, [86.8, 0, 0.4]);
  go('jump', TF2 + 0.46, [90.6, -0.2, 1.4], { h: 1.6 });
  go('fall', TF5 - 0.08, [91.6, CLOUD - 2, 1.6], { spin: -1 });
  at(TF5 - 0.08, [CP7[0], 0, 0]);
  go('run', TF5 + 0.12, [86.9, 0, -0.6]);
  go('jump', TF5 + 0.48, [90.8, -0.2, -3.6], { h: 2.2 });
  go('fall', TF12 - 0.06, [91.4, CLOUD - 2, -4.6], { spin: 1.4 });
  at(TF12 - 0.06, [85.6, 0, 0.3]);
  go('sit', ls('l09') - 0.05, [85.6, 0, 0.3]);
  go('run', ls('l09') + 0.4, [87.3, 0, 0]);
  go('stand', wt('l11', 'followed') - 0.08, [87.3, 0, 0], { look: 2 });
  // following the shadows
  const TT = [];
  INV.forEach(([x, z], i) => { const t0 = cur.t + (i ? 0.08 : 0); TT.push(t0 + 0.42); if (i) go('stand', t0, cur.p); go('jump', t0 + 0.42, [x, 0, z], { h: 1.9 }); });
  go('stand', cur.t + 0.05, cur.p);
  go('jump', cur.t + 0.4, [FAR7 - 2.4, 0, 0], { h: 1.8 });
  const TMADE = cur.t;
  go('stand', TMADE + 0.3, [FAR7 - 2.4, 0, 0], { cheer: 1 });
  go('run', ls('l12') + 0.2, [FAR7 + 2.6, 0, 0]);
  go('jump', ls('l12') + 0.55, [ICE0 + 0.8, 0, 0], { h: 1.6 });
  const TNO = wt('l12', 'no'), TOK = wt('l12', "i'm");
  go('slide', TNO - 0.05, [ICE0 + 11, 0, 0.2]);
  go('slide', TOK - 0.1, [ICE0 + 14.2, 0, 1.45], { wind: 1 });
  go('run', TOK + 0.5, [ICE0 + 15.0, 0, 0.3], { rate: 9 });
  go('run', ls('l13') + 0.6, [ICE1 - 0.6, 0, 0]);
  go('jump', ls('l13') + 1.0, [FIN[0] - 6.4, 0, 0], { h: 1.8 });
  go('run', wt('l13', 'button') - 0.1, [TRAP[0] + 1.2, 0, 0], { rate: 9 });
  go('stand', TPRESS - 0.25, [TRAP[0] + 1.2, 0, 0]);
  go('press', TPRESS + 0.3, [TRAP[0] + 1.2, 0, 0]);
  go('cheer', THARD - 0.25, [TRAP[0] + 1.2, 0, 0]);
  go('stand', TDROP, [TRAP[0] + 1.2, 0, 0], { freeze: 1 });
  go('fall', TDROP + 0.85, [TRAP[0] + 1.2, -16, 0], { spin: 0.4 });
  at(TLAND - 0.25, [0, 14, 0]);
  go('drop', TLAND, [0, 0, 0]);
  go('stand', END + 1, [0, 0, 0], { landed: 1 });

  const segAt = (T) => { for (const s of SEG) if (T < s.t1) return s; return SEG[SEG.length - 1]; };
  const meAt = (T) => {
    const s = segAt(T); const k = clamp((T - s.t0) / Math.max(0.001, s.t1 - s.t0));
    let p = lerpV(s.a, s.b, k), ry = E_;
    const dx = s.b[0] - s.a[0], dz = s.b[2] - s.a[2];
    if (Math.hypot(dx, dz) > 0.3 && s.m !== 'fall' && s.m !== 'slide') ry = Math.atan2(dx, dz);
    if (s.m === 'jump') p = [p[0], lerp(s.a[1], s.b[1], k) + 4 * s.h * k * (1 - k), p[2]];
    if (s.m === 'fall') { const kk = k * k; p = [lerp(s.a[0], s.b[0], k), lerp(s.a[1], s.b[1], kk), lerp(s.a[2], s.b[2], k)]; }
    if (s.m === 'drop') { const kk = k * k; p = [s.b[0], lerp(s.a[1], s.b[1], kk), s.b[2]]; }
    if (s.m === 'slide') p = [lerp(s.a[0], s.b[0], easeOut(k)), 0, lerp(s.a[2], s.b[2], s.wind ? ease(k) : k) + (s.wind ? 0 : Math.sin(k * 7) * 0.25)];
    if (s.m === 'cheer') p = [p[0], Math.abs(Math.sin((T - s.t0) * 5.2)) * 1.2, p[2]];
    return { s, k, p, ry, m: s.m };
  };
  const me = (S, T, face = null, o = {}) => {
    const r = meAt(T); const { s, k, m } = r; let pose = {}, f = face || 'determined', ry = o.ry ?? r.ry;
    const tt = T - s.t0;
    if (m === 'run') pose = { walk: T * (s.rate || 14), walkAmp: 1.05, lean: 0.26, armL: [-1.3 * Math.sin(T * (s.rate || 14)), 0, 0.15], armR: [1.3 * Math.sin(T * (s.rate || 14)), 0, -0.15] };
    else if (m === 'jump') pose = { armL: [-2.5, 0, 0.35], armR: [-2.5, 0, -0.35], legL: [-0.9 + k * 0.6, 0, 0], legR: [0.5 - k * 0.4, 0, 0], lean: 0.1 };
    else if (m === 'fall' || m === 'drop') { pose = { armL: [-2.6 + Math.sin(T * 19) * 0.5, 0, 0.9], armR: [-2.6 - Math.sin(T * 19) * 0.5, 0, -0.9], legL: [Math.sin(T * 15) * 0.5, 0, 0.2], legR: [-Math.sin(T * 15) * 0.5, 0, -0.2] }; if (!face) f = 'scream'; }
    else if (m === 'slide') pose = s.wind ? { armL: [-1.2 + Math.sin(T * 16) * 1.3, 0, 1.0], armR: [-1.2 - Math.sin(T * 16) * 1.3, 0, -1.0], lean: -0.15 + Math.sin(T * 9) * 0.1, legL: [0.3, 0, 0.25], legR: [-0.3, 0, -0.25] } : { armL: [-0.6, 0, 0.9], armR: [-0.6, 0, -0.9], legL: [0.35, 0, 0.1], legR: [-0.35, 0, -0.1], lean: 0.12 };
    else if (m === 'sit') pose = { sit: 1, armL: [-0.9, 0.5, 0.9], armR: [-0.9, -0.5, -0.9], head: [0.15, 0, 0] };
    else if (m === 'press') { const g = clamp(tt / 0.25); pose = { armL: [-1.5 + 0.6 * g, 0, 0.2], armR: [-1.5 + 0.6 * g, 0, -0.2], lean: 0.35 * g }; }
    else if (m === 'cheer') pose = { armL: [-2.7, 0, -0.5 - Math.sin(T * 10) * 0.12], armR: [-2.7, 0, 0.5 + Math.sin(T * 10) * 0.12], legL: [-0.3, 0, 0], legR: [0.2, 0, 0] };
    else if (s.cheer) pose = { armL: [-2.7, 0, 0.5], armR: [-2.7, 0, -0.5] };
    else if (s.look === 2) pose = { head: [0.45, 0, 0], lean: 0.15 };
    if (o.pose) pose = { ...pose, ...o.pose };
    const y = m === 'sit' ? 0.5 - 1.18 * S.me.root.scale.x : r.p[1];
    const c = S.put(S.me, r.p[0], r.p[2], ry, pose, f, y);
    if (m === 'fall' && s.spin) { c.root.rotation.x = tt * 2.2 * s.spin; c.root.rotation.z = tt * 1.3 * s.spin; }
    return c;
  };
  // the other players: name, position, facing, pose, face
  const pl = (S, i, x, z, ry = E_, pose = {}, face = 'neutral', y = 0) => S.put(S.players[i], x, z, ry, pose, face, y);
  const runP = (T, rate = 14, ph = 0) => ({ walk: (T + ph) * rate, walkAmp: 1.05, lean: 0.26, armL: [-1.3 * Math.sin((T + ph) * rate), 0, 0.15], armR: [1.3 * Math.sin((T + ph) * rate), 0, -0.15] });
  const flail = (T) => ({ armL: [-2.6 + Math.sin(T * 19) * 0.5, 0, 0.9], armR: [-2.6 - Math.sin(T * 19) * 0.5, 0, -0.9], legL: [Math.sin(T * 15) * 0.5, 0, 0.2], legR: [-Math.sin(T * 15) * 0.5, 0, -0.2] });
  // the line-up on the start pad (me in the middle)
  const LINE = [[-1.6, -5.0], [-0.8, -2.6], [-0.8, 2.6], [-1.6, 5.0], [-3.6, -1.4], [-3.6, 1.4]];
  const lineup = (S, T, run = -1) => LINE.forEach(([x, z], i) => {
    if (run < 0) pl(S, i, x, z, E_, { head: [0, Math.sin(T * 1.3 + i) * 0.15, 0] }, i % 2 ? 'grin' : 'determined');
    else { const d = Math.max(0, run - 0.1 * (i % 3)) * (11 + i * 0.6); pl(S, i, x + d, z * (1 - clamp(d / 14) * 0.5), E_, runP(T, 14, i * 0.3), 'determined', Math.abs(Math.sin((T + i) * 7)) * 0.3); }
  });
  const spin = (S, T) => S.spinAt(barA(T));
  const lavaOn = (S, T) => S.lava(lavaK(T));
  // respawn sparkle at a checkpoint
  const respawn = (S, T, t0, p) => { const k = (T - t0) / 0.5; if (k > 0 && k < 1) { S.burst2([p[0], 2.2, p[2]], 6 + 6 * k, 1 - k, k * 2); } };
  const shimmer = (S, T) => TT.forEach((t, i) => { const a = T - t; S.shim[i].material.opacity = a > 0 && a < 0.7 ? 0.65 * (1 - a / 0.7) : 0; });
  const rings = (S, T, t0, op = 1) => S.rings.forEach((r, i) => { const [x, z] = INV[i]; const sx = x - 10 / 110 * 13, sz = z - 16 / 110 * 13;
    r.position.set(sx, CLOUD + 0.05, sz); const a = T - t0 - i * 0.15; const s = 1 + 0.12 * Math.sin(a * 8); r.scale.set(s, s, s); r.material.opacity = a > 0 ? op * Math.min(1, a / 0.2) : 0; });
  const chase = (C, T, u, S, back = 9, up = 5.2, side = 2.6, ahead = 6, fov = 50, shake = 0.04) => {
    const p = S.me.root.position; cam(C, T, 0, [p.x - back, Math.max(p.y, 0) + up, p.z + side], null, [p.x + ahead, Math.max(p.y, 0) + 1.6, p.z], null, fov, shake);
  };

  // ================= the shots =================
  // 1. Only one percent of players have ever beaten Level Ten...: my face at the start, the mystery shadow by my feet
  add(0, DAY, (T, t, u, S, C) => {
    S.light(0, 0); me(S, T, T < 0.25 ? 'determined' : talk(T, 'l01', 'determined', 'determined'), { pose: { head: [-0.12, 0, 0] } });
    lineup(S, T); faceCam(C, T, t / 2.9, S.me, { d0: 5.2, d1: 6.6, side: 0.55, dy: 0.35, ly: -0.6, fov: 42 });
  }, { chip: 'ONLY 1% BEAT IT' });
  // 2. ...of the Sky Obby. Today, I'm going to try.: up over my shoulder: the whole course, Level 10 far off
  add(wt('l01', 'of', 1), DAY, (T, t, u, S, C) => {
    S.light(40, 0, 1.6); me(S, T, 'determined'); lineup(S, T);
    cam(C, T, t / 2.2, [-3.6, 5.2, 4.0], [-4.6, 13.5, 7.5], [8, 3.2, -0.5], [60, 0, 0], 48, 0.02);
  }, { chip: 'ONLY 1% BEAT IT' });
  // 3. Welcome to the Sky Obby!: the line-up under the gate
  add(ls('g0'), DAY, (T, t, u, S, C) => {
    S.light(0, 0); me(S, T, 'determined'); lineup(S, T);
    cam(C, T, t / 1.8, [14, 2.8, -6.0], [11.5, 3.4, -4.0], [-1, 4.2, 0], [-1.5, 4.6, 0], 50, 0.02);
  }, { chip: 'SKY OBBY' });
  // 4. Three. Two. One.: close on me, the others on either side; the countdown
  add(wt('g0', 'three') - 0.1, TENSE, (T, t, u, S, C) => {
    S.light(0, 0); me(S, T, 'determined'); lineup(S, T);
    const h = headOf(S.me); cam(C, T, t / 1.6, [h[0] + 6.2, h[1] + 0.2, h[2] - 3.4], [h[0] + 4.8, h[1] + 0.1, h[2] - 2.0], [h[0], h[1] - 0.5, h[2]], null, 44, 0.01);
  }, { chip: 'SKY OBBY', hud: (T) => { const n = T < wt('g0', 'two') ? 3 : T < wt('g0', 'one') ? 2 : 1; const t0 = [wt('g0', 'three'), wt('g0', 'two'), wt('g0', 'one')][3 - n]; return { icon: '⏱️', text: String(n), pop: T - t0, size: 110 }; } });
  // 5. GO!: everybody runs out of the gate (a flash)
  add(TGO - 0.02, DAY, (T, t, u, S, C, fx) => {
    flashIn(fx, T - TGO, 0.2, 0.7); S.light(10, 0); me(S, T); lineup(S, T, T - TGO);
    cam(C, T, t / 0.6, [16, 3.4, 5.8], [16.5, 3.0, 4.6], [3, 2.4, 0], [8, 2.2, 0], 52, 0.05);
  }, { chip: 'LEVEL 1', hud: HUDP('🏁', 'GO!', TGO - 0.02, { size: 110 }) });
  // 6. Level one. Easy. Just jumping.: the chase camera, the blocks
  add(ls('l02') + 0.05, DAY, (T, t, u, S, C) => {
    S.light(20, 0); const c = me(S, T, 'grin'); const mx = c.root.position.x;
    pl(S, 0, mx + 7.5, -2.2, E_, runP(T, 14, 0.2), 'grin', Math.abs(Math.sin(T * 7)) * 0.3); pl(S, 1, mx + 11, 2.0, E_, runP(T, 14, 0.6), 'determined', Math.abs(Math.sin(T * 7 + 1)) * 0.3);
    chase(C, T, u, S, 9.5, 5.4, 2.4, 7, 52);
  }, { chip: 'LEVEL 1' });
  // 7. Level three. The spinning bar.: high and wide over the disc; Jellybean gets swept off
  const TJB = 10.9 + 0.0;
  add(ls('l03'), DAY, (T, t, u, S, C) => {
    S.light(SPIN[0], 0); spin(S, T); me(S, T, 'determined');
    const a0 = barA(TJB) % PI; const th = a0 < 0 ? a0 + PI : a0; const jb = [SPIN[0] + 4.6 * Math.cos(th), SPIN[1] - 4.6 * Math.sin(th)];
    if (T < TJB) pl(S, 0, jb[0], jb[1], E_ + 0.5, { head: [0, 0.3, 0] }, 'nervous');
    else { const k = T - TJB; const c = pl(S, 0, jb[0] - Math.sin(th) * 0 + Math.cos(th + PI / 2) * k * -6, jb[1] - Math.sin(th + PI / 2) * k * -6, E_, flail(T), 'scream', 2.6 * k - 6 * k * k); c.root.rotation.z = k * 4; }
    pl(S, 3, SPIN[0] - 5.4, 3.0, E_, { head: [0, -0.3, 0] }, 'worried');
    cam(C, T, t / 1.4, [SPIN[0] - 13, 13, 12], [SPIN[0] - 10, 11.5, 10.5], [SPIN[0] - 1, 0.5, 0], null, 48, 0.02);
  }, { chip: 'LEVEL 3' });
  // 8. You have to jump right when it passes.: low, the bar sweeping round at the camera
  add(wt('l03', 'you'), TENSE, (T, t, u, S, C) => {
    S.light(SPIN[0], 0); spin(S, T); me(S, T, 'nervous');
    cam(C, T, t / 1.5, [SPIN[0] + 2.5, 1.5, 6.5], [SPIN[0] + 1.8, 1.7, 5.6], [37, 2.4, 0], null, 50, 0.02);
  }, { chip: 'LEVEL 3' });
  // 9. Not yet... not yet...: my face, eyes on the bar going round behind me
  add(wt('l03', 'not') - 0.05, TENSE, (T, t, u, S, C) => {
    S.light(SPIN[0], 0); spin(S, T); const th = Math.sin(barA(T) * 2) * 0.35;
    me(S, T, 'serious', { pose: { head: [0, th, 0] } });
    faceCam(C, T, t / 1.3, S.me, { d0: 5.4, d1: 4.7, side: -0.75, dy: 0.5, ly: -0.5, fov: 42 });
  }, { chip: 'LEVEL 3' });
  // 10. NOW!: from the side, I jump and the bar passes right under my feet
  add(TNOW - 0.04, DAY, (T, t, u, S, C, fx) => {
    S.light(SPIN[0], 0); spin(S, T); me(S, T, T < TBAR + 0.3 ? 'yell' : 'grin');
    cam(C, T, t / 0.8, [37.6, 4.8, 15.5], [38.6, 5.0, 14.6], [38.6, 4.6, 0], [39.6, 4.2, 0], 46, 0.04);
  }, { chip: 'LEVEL 3' });
  // 11. Level five. The floor turns into lava every three seconds.: wide over the floor; it glows, then cools
  add(TNOW + 0.72, DAY, (T, t, u, S, C) => {
    S.light(62, 0); lavaOn(S, T); me(S, T, 'determined');
    pl(S, 1, Math.max(49.6, 49.6 + (T - (TJ5 - 2.3)) * 4.6), 1.6, E_, T > TJ5 - 2.0 ? runP(T, 13, 0.4) : {}, 'grin');
    cam(C, T, t / 2.4, [45.5, 9.5, 14], [49, 8.6, 12.5], [57, 1.0, 0], [59, 1.0, 0], 50, 0.02);
  }, { chip: 'LEVEL 5', hud: (T) => (lavaK(T) > 0.5 ? { icon: '🔥', text: 'LAVA!', pop: T - LAVA_T0 } : null) });
  // 12. Three, two...: my face, running
  add(wt('l04', 'three', 1) - 0.08, TENSE, (T, t, u, S, C) => {
    S.light(60, 0); lavaOn(S, T); const c = me(S, T, 'determined');
    const p = c.root.position; cam(C, T, t / 0.8, [p.x + 5.0, 4.4, p.z + 2.6], [p.x + 4.6, 4.3, p.z + 2.4], [p.x, 3.4, p.z], null, 42, 0.03);
  }, { chip: 'LEVEL 5', hud: (T) => ({ icon: '🔥', text: T < wt('l04', 'two') ? '3' : '2', pop: T - (T < wt('l04', 'two') ? wt('l04', 'three', 1) : wt('l04', 'two')), size: 110 }) });
  // 13. JUMP!: onto the pillar as the floor turns to lava; ZoomZoom behind me goes POOF
  const TZZ = LAVA_T0 + 3.0 + 0.08;
  add(TJ5 - 0.04, DAY, (T, t, u, S, C, fx) => {
    S.light(62, 0); lavaOn(S, T); me(S, T, T < TJ5 + 0.4 ? 'yell' : 'grin');
    if (T < TZZ) pl(S, 1, 57.2 + (T - TJ5) * 4.6, 1.6, E_, runP(T, 13, 0.4), 'grin');
    else { const k = T - TZZ; if (k < 0.5) { const c = pl(S, 1, 57.6 + k * 2, 1.6, E_, flail(T), 'scream', 6 * k - 6 * k * k); c.root.rotation.x = -k * 3; }
      S.puff([57.8, 0.2, 1.6], clamp(k / 0.8), 1.4); S.burst([57.8, 2.5, 1.6], 7 + 6 * k, clamp(1 - k / 0.6), k); }
    cam(C, T, t / 1.0, [58.0, 4.8, 14.5], [58.8, 5.0, 13.6], [60.4, 3.6, 0.6], [61.2, 3.8, 0.4], 48, 0.04);
  }, { chip: 'LEVEL 5' });
  // 14. Half the players are already gone.: back over the course; players drop into the clouds
  add(ls('l05'), DAY, (T, t, u, S, C) => {
    S.light(50, 0, 1.4); lavaOn(S, T); spin(S, T); me(S, T, 'grin');
    const fall = (i, x, z, t0) => { const k = Math.max(0, T - t0); const c = pl(S, i, x + k * 1.2, z, E_, flail(T), 'scream', -6 * k * k); c.root.rotation.z = k * 3; };
    fall(2, 46.5, -5.6, ls('l05') + 0.1); fall(4, 28.5, 2.4, ls('l05') + 0.35); fall(5, 16, -2.2, ls('l05') + 0.6);
    cam(C, T, t / 1.4, [70, 12, 16], [68, 13, 18], [42, -3, 0], [40, -4, 0], 52, 0.02);
  }, { chip: 'LEVEL 5', hud: (T) => ({ icon: '👥', text: `${count(T, ls('l05') + 0.1, le('l05'), 24, 12)} PLAYERS LEFT`, pop: T - ls('l05') }) });
  // 15. Level seven.: I land on the checkpoint; the flag sparkles
  add(ls('l06'), DAY, (T, t, u, S, C) => {
    S.light(80, 0); me(S, T, 'determined');
    cam(C, T, t / 0.6, [88.6, 5.0, 1.0], [88.0, 4.8, 0.9], [74, 2.6, 0], [77, 3.0, 0], 50, 0.03);
  }, { chip: 'LEVEL 7' });
  // 16. This is where ninety nine percent of people fall.: the gap from the side; Noodle jumps... and falls
  const TNOODLE = wt('l06', 'people') - 0.25;
  add(wt('l06', 'this'), DAY, (T, t, u, S, C) => {
    S.light(100, 0, 1.2); me(S, T, 'serious');
    pl(S, 3, 87.0, -2.8, E_, { head: [0.45, 0, 0] }, 'worried');
    { const k = T - TNOODLE; if (k < 0) pl(S, 5, 87.0, 2.6, E_, {}, 'determined');
      else if (k < 0.4) pl(S, 5, 87 + k * 9, 2.6 - k * 2, E_, { armL: [-2.5, 0, 0.35], armR: [-2.5, 0, -0.35] }, 'grin', 4 * 1.8 * (k / 0.4) * (1 - k / 0.4));
      else { const kk = k - 0.4; const c = pl(S, 5, 90.6 + kk * 2.5, 1.8, E_, flail(T), 'scream', -7 * kk * kk); c.root.rotation.z = kk * 2; } }
    const kk = T - (ls('l06') + 0.95); if (kk > 0) S.burst([CP7[0] + 3.9, 3.9, 2.8], 4 + 4 * kk, clamp(1 - kk / 0.5));
    cam(C, T, t / 2.4, [76, 12.5, 14], [78, 11.5, 12.5], [92, -2, 0], [94, -2.5, 0], 50, 0.02);
  }, { chip: 'LEVEL 7', hud: HUDP('😱', '99% FALL HERE', wt('l06', 'ninety')) });
  // 17. Because there's no bridge. It's invisible.: my face at the edge, looking down at nothing
  add(wt('l06', 'because'), TENSE, (T, t, u, S, C) => {
    S.light(88, 0); me(S, T, 'nervous', { pose: { head: [0.35, 0, 0] } });
    faceCam(C, T, t / 1.1, S.me, { d0: 5.0, d1: 4.4, side: 0.5, dy: 0.2, ly: -0.8, fov: 42 });
  }, { chip: 'LEVEL 7', hud: HUDP('👻', 'INVISIBLE BRIDGE', wt('l06', "it's")) });
  // 18. I jumped...: the chase camera; I jump straight out... onto nothing
  add(TJ7 - 0.06, DAY, (T, t, u, S, C) => {
    S.light(92, 0); me(S, T, T < TJ7 + 0.5 ? 'determined' : 'scream');
    const p = S.me.root.position; cam(C, T, t / 0.8, [CP7[0] - 3, 6.0, 2.4], [CP7[0] - 1, 4.0, 2.0], [p.x + 4, Math.max(p.y, -3) + 1.0, p.z], null, 52, 0.03);
  }, { chip: 'LEVEL 7' });
  // 19. ...And I fell all the way down.: from above, I drop away into the clouds
  add(wt('l07', 'and'), DAY, (T, t, u, S, C) => {
    S.light(93, 0, 1.2); const c = me(S, T, 'scream'); const p = c.root.position;
    if (p.y < CLOUD + 2) S.puff([p.x, CLOUD, p.z], clamp((CLOUD + 2 - p.y) / 9), 2.2);
    S.streak([p.x, p.y, p.z], T, clamp(1 - u * 1.4), C);
    cam(C, T, t / 1.6, [92.4, 4.4, 4.0], [93, 1.5, 4.4], [p.x, Math.max(p.y, CLOUD - 1), p.z], null, 50, 0.04);
  }, { chip: 'LEVEL 7', hud: HUDP('❌', 'FAILS: 1', wt('l07', 'down')) });
  // 20. Fail number two.: respawn, jump, fall (from the side)
  add(TF2 - 0.12, DAY, (T, t, u, S, C) => {
    S.light(88, 0); respawn(S, T, TF2 - 0.12, [CP7[0], 0, 0]); me(S, T, T < TF2 + 0.3 ? 'annoyed' : 'scream');
    cam(C, T, t / 0.9, [86, 3.0, 13.5], [87.2, 2.6, 13.0], [88.4, 0.4, 0], null, 48, 0.02);
  }, { chip: 'LEVEL 7', hud: HUDP('❌', 'FAILS: 2', TF2 - 0.1) });
  // 21. Fail number five.: the other way, spinning
  add(TF5 - 0.08, DAY, (T, t, u, S, C) => {
    S.light(88, 0); respawn(S, T, TF5 - 0.08, [CP7[0], 0, 0]); me(S, T, T < TF5 + 0.35 ? 'determined' : 'scream');
    cam(C, T, t / 0.9, [92.8, 5.6, -9.5], [92.2, 5.0, -10.2], [88.6, 0.2, -1.4], null, 50, 0.03);
  }, { chip: 'LEVEL 7', hud: HUDP('❌', 'FAILS: 5', TF5 - 0.06) });
  // 22. Fail number twelve.: I sit on the checkpoint, arms crossed
  add(TF12 - 0.06, DAY, (T, t, u, S, C) => {
    S.light(86, 0); respawn(S, T, TF12 - 0.06, [85.6, 0, 0.3]); me(S, T, 'annoyed', { ry: E_ + 0.6 });
    faceCam(C, T, t / 0.95, S.me, { d0: 5.6, d1: 5.0, side: 0.1, dy: 0.5, ly: -0.6, fov: 44 });
  }, { chip: 'LEVEL 7', hud: (T) => ({ icon: '❌', text: `FAILS: ${count(T, TF12 - 0.06, TF12 + 0.35, 5, 12)}`, pop: T - TF12 + 0.06 }) });
  // 23. And then I noticed something.: my face; I look down over the edge
  add(ls('l09'), DAY, (T, t, u, S, C) => {
    S.light(88, 0); const look = smoothLook(T, wt('l09', 'noticed'), 0.6);
    me(S, T, T < wt('l09', 'noticed') ? 'annoyed' : 'serious', { pose: { head: [0.5 * look, 0, 0], lean: 0.12 * look } });
    faceCam(C, T, t / 1.4, S.me, { d0: 5.2, d1: 4.5, side: 0.45, dy: 0.0, ly: -0.6, fov: 42 });
  }, { chip: 'LEVEL 7' });
  // 24. Look at the ground.: the camera tips over the edge, down to the clouds: dark squares in a line
  add(wt('l09', 'look'), DAY, (T, t, u, S, C) => {
    S.light(100, 0, 1.2); me(S, T, 'serious', { pose: { head: [0.5, 0, 0], lean: 0.12 } });
    cam(C, T, t / 0.95, [85.2, 6.0, 1.4], [89.5, 7.5, 0.6], [90, 1.0, 0], [99, CLOUD, -0.8], 52, 0.01);
  }, { chip: 'LEVEL 7' });
  // 25. Shadows!: straight down on the cloud deck; yellow rings round each shadow
  add(ls('l10'), DAY, (T, t, u, S, C) => {
    S.light(100, 0, 1.2); me(S, T, 'starry'); rings(S, T, ls('l10') + 0.1);
    cam(C, T, t / 1.3, [97, 22, 6], [99, 19, 4.5], [99, CLOUD, -1], [99.5, CLOUD, -1.2], 50, 0.01);
  }, { chip: 'LEVEL 7', hud: HUDP('👀', 'SHADOWS!', ls('l10') + 0.1) });
  // 26. The invisible blocks still have shadows!: my face lights up
  add(wt('l10', 'the'), DAY, (T, t, u, S, C) => {
    S.light(88, 0); me(S, T, talk(T, 'l10', 'happy', 'starry'), { pose: { head: [0.15, 0, 0] } });
    faceCam(C, T, t / 1.7, S.me, { d0: 4.6, d1: 4.0, side: 0.35, dy: 0.25, ly: -0.5, fov: 42 });
  }, { chip: 'LEVEL 7' });
  // 27. So I followed the shadows, one jump at a time...: side on: I land on thin air, a shimmer under my feet
  add(ls('l11'), DAY, (T, t, u, S, C) => {
    S.light(100, 0, 1.2); shimmer(S, T); rings(S, T, ls('l11') - 3, 0.7); const c = me(S, T, 'determined');
    const p = c.root.position; cam(C, T, t / 2.2, [p.x - 9.5, 6.8, 11.5], [p.x - 8.5, 6.4, 11.0], [p.x + 2.5, -0.2, 0], null, 54, 0.02);
    TT.forEach((tl, i) => { const a = T - tl; if (a > 0 && a < 0.45) S.burst2([INV[i][0], 0.3, INV[i][1]], 3 + 6 * a, 1 - a / 0.45, a * 3); });
  }, { chip: 'LEVEL 7' });
  // 28. ...and I made it!: I land on the far side; the flag sparkles, confetti
  add(TMADE - 0.32, WIN, (T, t, u, S, C, fx) => {
    S.light(FAR7, 0); flashIn(fx, T - TMADE, 0.2, 0.5); me(S, T, T > TMADE ? 'hugeGrin' : 'determined');
    S.confetti([FAR7, 2, 0], T - TMADE); const k = T - TMADE; if (k > 0) S.burst([FAR7 + 3.7, 3.9, -2.8], 4 + 5 * k, clamp(1 - k / 0.6));
    cam(C, T, t / 0.9, [FAR7 + 6, 3.4, 5.2], [FAR7 + 5.2, 3.6, 4.4], [FAR7 - 2.4, 2.6, 0], null, 46, 0.02);
  }, { chip: 'LEVEL 7', hud: HUDP('✅', 'LEVEL 7 BEATEN', TMADE) });
  // 29. Level nine. Ice. Everything is ice.: the chase camera, sliding
  add(ls('l12') + 0.1, DAY, (T, t, u, S, C) => {
    S.light(ICE0 + 10, 0); me(S, T, T < wt('l12', 'everything') ? 'determined' : 'nervous');
    chase(C, T, u, S, 9, 4.6, 3.2, 7, 50, 0.04);
  }, { chip: 'LEVEL 9' });
  // 30. No, no, no!: from the front, I slide to the edge, arms going round
  add(TNO - 0.1, TENSE, (T, t, u, S, C) => {
    S.light(ICE0 + 14, 0); const c = me(S, T, 'panic');
    const p = c.root.position; cam(C, T, t / 0.9, [p.x + 7.8, 4.4, p.z + 2.4], [p.x + 6.8, 4.2, p.z + 2.0], [p.x, 3.3, p.z], null, 44, 0.04);
  }, { chip: 'LEVEL 9' });
  // 31. I'm okay!: back on, a nervous grin
  add(TOK - 0.05, DAY, (T, t, u, S, C) => {
    S.light(ICE0 + 14, 0); me(S, T, 'nervousGrin', { ry: E_ - 0.5 });
    faceCam(C, T, t / 0.6, S.me, { d0: 5.2, d1: 4.8, side: -0.2, dy: 0.3, ly: -0.5, fov: 42 });
  }, { chip: 'LEVEL 9' });
  // 32. Level ten. Just one giant red button...: the camera rises over the last platform
  add(ls('l13'), WIN, (T, t, u, S, C) => {
    S.light(FIN[0], 0); me(S, T, 'starry'); S.btnAt(0, 0.35 + 0.15 * Math.sin(T * 6));
    cam(C, T, t / 1.8, [FIN[0] - 18, 2.2, 9], [FIN[0] - 15, 8.5, 11], [BTN[0], 2.6, 0], [BTN[0] - 1, 3.4, 0], 46, 0.02);
  }, { chip: 'LEVEL 10' });
  // 33. ...that says win.: behind the button, me walking up to it
  add(wt('l13', 'button') - 0.05, WIN, (T, t, u, S, C) => {
    S.light(FIN[0], 0); me(S, T, 'starry'); S.btnAt(0, 0.35 + 0.15 * Math.sin(T * 6));
    cam(C, T, t / 1.2, [BTN[0] + 4.2, 6.5, 3.0], [BTN[0] + 3.6, 6.0, 2.6], [TRAP[0] + 1.2, 2.6, 0], [TRAP[0] + 1.4, 3.0, 0], 46, 0.01);
  }, { chip: 'LEVEL 10' });
  // 34. I pressed it.: close on the button going down
  add(ls('l14') - 0.05, TENSE, (T, t, u, S, C, fx) => {
    S.light(FIN[0], 0); me(S, T, 'determined'); const k = clamp((T - TPRESS + 0.1) / 0.12); S.btnAt(k, 0.3 + 1.2 * k);
    flashIn(fx, T - TPRESS, 0.15, 0.5);
    cam(C, T, t / 0.6, [BTN[0] - 0.2, 5.8, 6.8], [BTN[0] - 0.5, 5.5, 6.3], [BTN[0] - 2.2, 2.8, 0], null, 44, 0.01);
  }, { chip: 'LEVEL 10' });
  // 35. Congratulations! You are the one percent!: confetti, round and round
  add(TCONG - 0.05, WIN, (T, t, u, S, C, fx) => {
    flashIn(fx, T - TCONG, 0.25, 0.6); S.light(FIN[0], 0); me(S, T, 'hugeGrin', { ry: 0.75 }); S.btnAt(1, 1.1);
    S.confetti([TRAP[0] + 1.2, 3, 0], T - TCONG + 0.3); const k = T - TCONG; S.burst([TRAP[0] + 1.2, 7.5, -1.5], 7 + 5 * (k % 1), 0.2 * (1 - (k % 1)));
    const a = 0.35 + t * 0.3; const p = [TRAP[0] + 1.2 + Math.sin(a) * 11, 4.2 + t * 0.35, Math.cos(a) * 11];
    cam(C, T, 0, p, null, [TRAP[0] + 1.2, 4.1, 0], null, 46, 0.02);
  }, { chip: 'YOU WON', hud: HUDP('🏆', 'YOU ARE THE 1%', wt('g1', 'you') - 0.05, { border: '#ffd34d', color: '#ffd34d' }) });
  // 36. I did it! I actually did it!: my face, jumping
  add(ls('l15'), WIN, (T, t, u, S, C) => {
    S.light(FIN[0], 0); me(S, T, talk(T, 'l15', 'hugeGrin', 'grin'), { ry: -0.4 }); S.btnAt(1, 1.0); S.confetti([TRAP[0] + 1.2, 3, 0], T - TCONG + 0.3);
    const h = S.me.root.position; cam(C, T, t / 2.6, [h.x - 3.4, 5.2, h.z + 10.2], [h.x - 3.0, 5.4, h.z + 9.2], [h.x, 4.1, h.z], null, 44, 0.02);
  }, { chip: 'YOU WON', hud: HUDP('🏆', 'YOU ARE THE 1%', ls('l15') - 2, { border: '#ffd34d', color: '#ffd34d' }) });
  // 37. Now try... Hard Mode.: the banner flips to HARD MODE, the sky goes red; I freeze
  add(ls('g2'), HARD, (T, t, u, S, C) => {
    S.light(FIN[0], 0); const k = clamp((T - THARD) / 0.4); S.hard(k); S.banner.visible = k < 0.5; S.hardSign.visible = k >= 0.5; S.btnAt(1, 0.8);
    me(S, T, T < THARD ? 'smile' : 'shock', { ry: -0.5 });
    cam(C, T, t / 1.7, [TRAP[0] - 5.5, 4.0, 7.5], [TRAP[0] - 4.8, 4.6, 6.6], [TRAP[0] + 2.5, 5.0, 0], [TRAP[0] + 2.6, 6.4, 0], 50, 0.01);
  }, { chip: 'HARD MODE', hud: HUDP('💀', 'HARD MODE', THARD + 0.1, { border: '#ff3a3a', color: '#ff5a5a' }) });
  // 38. Wait, what? Hard Mode?: my face... and the floor drops away under me
  add(ls('l16'), HARD, (T, t, u, S, C) => {
    S.light(FIN[0], 0); S.hard(1); S.banner.visible = false; S.hardSign.visible = true; S.btnAt(1, 0.8);
    S.trapAt(easeIn(clamp((T - TDROP + 0.05) / 0.3)));
    const c = me(S, T, T < TDROP ? 'panic' : 'scream', { ry: -0.5 });
    const h = [TRAP[0] + 1.2, 4.4, 0]; cam(C, T, t / 1.2, [h[0] - 2.4, 4.9, 5.0], [h[0] - 2.0, 4.6, 4.4], [h[0], Math.max(c.root.position.y + 3.6, -2), 0], null, 44, 0.02);
  }, { chip: 'HARD MODE' });
  // 39. Level one... again.: I drop out of the sky onto the start pad, back where I began (as in the first shot)
  add(TLAND - 0.3, DAY, (T, t, u, S, C, fx) => {
    S.light(0, 0); const c = me(S, T, T < TLAND ? 'scream' : 'stare', { pose: T > TLAND ? { head: [-0.12, 0, 0] } : {} });
    const k = T - TLAND; if (k > 0) { S.puff([0, 0.1, 0], clamp(k / 0.7), 1.3); fx.flash = Math.max(fx.flash || 0, 0.2 * (1 - clamp(k / 0.15))); }
    lineup(S, T);
    // ends on the first shot's opening frame
    const h = headOf(S.me), a = S.me.root.rotation.y + 0.55, p = [h[0] + Math.sin(a) * 5.2, h[1] + 0.35, h[2] + Math.cos(a) * 5.2];
    const p0 = [6.5, 7.5, 10.5], l0 = [0, 3.5, 0], m = ease(clamp((T - TLAND) / 1.1));
    cam(C, T, 0, lerpV(p0, p, m), null, lerpV(l0, [h[0], h[1] - 0.6, h[2]], m), null, 42, 0.006 + 0.04 * clamp(1 - Math.abs(k) / 0.25));
  }, { chip: 'LEVEL 1', hud: HUDP('🔁', 'LEVEL 1 (AGAIN)', wt('l17', 'level') + 0.1) });

  function smoothLook(T, t0, d) { return ease(clamp((T - t0) / d)); }
  return { shots };
}
