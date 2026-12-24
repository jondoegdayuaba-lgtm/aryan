// Shot list for "Pick Your Racer #1: Sky Obby": pick a racer in the first seconds, then watch the elimination race.
// The hook: the six racers lined up at the start with their name tags; the whole course floating in the sky; the golden
// crown. The countdown; GO (Sunny is still tying her shoe); Blaze shows off running backwards and gets BONKED by the
// spinning bar; the tiles fall and Pickle drops with one; the giant hammer launches Grape into space; Tango bounces way too
// high and lands in the slime; Sunny comes flying up the course; Splash and Sunny neck and neck; the final jump in slow
// motion; the photo finish; Sunny wins by a nose and gets the crown; the final ranking; "comment your colour".
// The race is one simulation (race(S, T)): every shot just puts its camera somewhere in it.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1, rng } from '/src/lib.js';
import { makeObby, LANES, START, SPIN, SPIN_R, TILE0, TILE1, HAM, PADS, RAMP0, RAMP1, RAMP_H, FIN0, FINISH, POD, SLIME, floorY, COLORS, NAMES, ORDER } from './sets.js';

export const makers = { obby: () => makeObby() };
export const captionStyle = { size: 84, weight: 900, stroke: 0.17, shadow: 0.55, y: 0.74, color: '#ffffff', voiceColor: '#ffd780', voiceScale: 1.15 };
export const style = { roblox: true };

const EXTRA = [];
const N = { tags: [], line: null };
const HEX = (c) => '#' + c.toString(16).padStart(6, '0');
const keys = (K, T) => { if (T <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (T <= K[i][0]) { const [t0, a] = K[i - 1], [t1, b] = K[i]; return lerp(a, b, (T - t0) / (t1 - t0)); } return K[K.length - 1][1]; };
const PI2 = Math.PI / 2;

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s, le = (id) => line(id).e, w = (id, i) => line(id).words[i].s;
  const shots = [];
  const add = (start, fx, run, x2 = null) => { EXTRA[shots.length] = x2; shots.push({ start, set: 'obby', fx, run: (T, t, u, S, C, f) => { S.reset(); run(T, t, u, S, C, f); } }); };
  const cam = (C, T, u, a, b, la, lb, fov = 42, shake = 0.02, e = ease) => {
    const k = e(clamp(u)); const p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    C.position.set(p[0] + noise1(T * 0.9, 1) * shake, p[1] + noise1(T * 0.8, 2) * shake, p[2] + noise1(T * 0.7, 3) * shake);
    C.up.set(0, 1, 0); C.lookAt(l[0] + noise1(T * 0.6, 4) * shake * 0.6, l[1] + noise1(T * 0.5, 5) * shake * 0.6, l[2]);
    C.fov = fov; C.near = 0.1; C.far = 5000; C.updateProjectionMatrix();
  };
  const DAY = { exposure: 1.0, bloom: [0.3, 0.5, 0.88], vignette: 0.32, sat: 1.12, sepia: 0.0 };

  // ===== the timings (from the narration) =====
  const TG = w('c1', 3);              // GO
  const TB = w('c4', 0);              // BONK
  const TP = w('c5', 6);              // "Oh (no)": Pickle's tile drops
  const TPJ = w('c5', 5);             // "jump!"
  const TH = w('c6', 2);              // the hammer hits Grape
  const TSP = w('c6', 6);             // "space": the twinkle
  const TT = w('c7', 2) - 0.05;       // Tango hits the first pad... and goes way too high
  const TSL = w('c7', 9);             // ...and lands in the slime
  const TS8 = w('c8', 0);             // Sunny reaches the pads
  const TJ = w('c9', 7) + 0.05;       // the final jump
  const TF = w('c10', 3) + 0.4;       // the photo (the frame freezes)
  const TW = w('c11', 4);             // "SUNNY!"
  const TPOD = TW + 0.75;             // the podium
  const END = le('c12') + 0.3;
  const SLOW = 0.42;                  // slow motion from the jump to the photo
  const simT = (T) => (T <= TJ ? T : TJ + (Math.min(T, TF) - TJ) * SLOW);
  const ROW = (TILE1 - TILE0) / 6, rowC = (i) => TILE0 + ROW * (i + 0.5);

  // the spinning bar's angle: at TB its arm points at Blaze
  const BZ = LANES[0], BX = 50.2, aB = Math.atan2(BZ - SPIN[1], BX - SPIN[0]), OMEGA = 2.6;
  const rodA = (T) => aB + OMEGA * (T - TB);
  // the hammer: at TH its head passes Grape's lane going +z
  const HA = 1.0, HW = 2.1, H0 = Math.asin(LANES[4] / 12 / HA);
  const hamTh = (T) => HA * Math.sin(HW * (T - TH) + H0);

  // ===== the racers' paths: x by time (on the ground), and arcs through the air =====
  const pack = [[0, 6], [TG, 6], [TG + 0.7, 9.6], [TB, 46.8], [TB + 2.6, 67], [TB + 3.1, 68.6]];
  const P = {
    blaze: { z: LANES[0], x: [[0, 6], [TG, 6], [TG + 0.6, 10.0], [12.9, 34], [TB, BX]] },
    pickle: { z: LANES[1], x: [...pack, [TB + 3.6, rowC(1)], [TB + 4.1, rowC(2)]] },
    splash: { z: LANES[2], x: [...pack, [21.6, 84.5], [22.5, 88], [24.1, 90.2], [24.75, 98.5], [25.3, 103.6]],
      arcs: [[25.3, 25.85, 103.6, PADS[0], 2.2], [25.85, 26.5, PADS[0], PADS[1], 3.6], [26.5, 27.15, PADS[1], PADS[2], 3.6], [27.15, 27.75, PADS[2], 129, 2.4]],
      x2: [[27.75, 129], [34.9, 163.4], [TJ, 173.6]] },
    sunny: { z: LANES[3], x: [[0, 6], [11.45, 6], [11.75, 6.6], [TS8 - 0.1, 103.6]],
      arcs: [[TS8 - 0.1, TS8 + 0.45, 103.6, PADS[0], 2.6], [TS8 + 0.45, TS8 + 1.15, PADS[0], PADS[1], 6.5], [TS8 + 1.15, TS8 + 1.75, PADS[1], PADS[2], 4.2], [TS8 + 1.75, TS8 + 2.3, PADS[2], 129, 2.6]],
      x2: [[TS8 + 2.3, 129], [34.9, 163.0], [TJ, 173.6]] },
    grape: { z: LANES[4], x: [...pack, [21.6, 84.5], [22.5, 88], [23.2, 91.4], [TH, 93.0]] },
    tango: { z: LANES[5], x: [...pack, [21.6, 84.5], [22.5, 88], [25.2, 91], [26.1, 99.5], [26.6, 103.6]], arcs: [[26.6, TT, 103.6, PADS[0], 2.0]] },
  };
  const OUT = { blaze: TB, pickle: TP, grape: TH, tango: TT };
  const RANK = ['sunny', 'splash', 'tango', 'grape', 'pickle', 'blaze'];

  const runPose = (x, amp = 1.0, extra = {}) => ({ walk: x * 1.25, walkAmp: amp, lean: 0.2, ...extra });
  // the ground hop over the spinning bar, and the hops from tile to tile
  const hopY = (n, x, z, T) => {
    if (x > 46 && x < 66 && n !== 'blaze') {
      const ph = Math.atan2(z - SPIN[1], x - SPIN[0]), r = Math.hypot(x - SPIN[0], z - SPIN[1]);
      if (r < SPIN_R) { let d = ((ph - rodA(T)) % Math.PI + Math.PI * 1.5) % Math.PI - Math.PI / 2; const k = clamp(1 - Math.abs(d) / 0.55); return 1.9 * Math.sin(k * PI2); }
    }
    if (x > TILE0 - 0.6 && x < TILE1 + 0.6) return 0.95 * Math.abs(Math.sin(Math.PI * (x - TILE0 - ROW / 2) / ROW));
    return 0;
  };
  // where a racer is at (sim) time T: {x, y, z, ry, pose, face, air}
  const at = (n, T) => {
    const p = P[n];
    let x = keys(p.x, T), y = 0, z = p.z, ry = PI2, face = 'determined', pose, air = false;
    const arc = (p.arcs || []).find((a) => T >= a[0] && T < a[1]);
    if (p.x2 && T >= p.x2[0][0]) x = keys(p.x2, T);
    if (arc) {
      const k = (T - arc[0]) / (arc[1] - arc[0]); x = lerp(arc[2], arc[3], k);
      const y0 = floorY(arc[2]) ?? 0, y1 = floorY(arc[3]) ?? 0; y = lerp(y0, y1, k) + 4 * arc[4] * k * (1 - k); air = true;
      pose = { armL: [-2.6 + k, 0, -0.5], armR: [-2.6 + k, 0, 0.5], legL: [-0.6, 0, 0], legR: [0.3, 0, 0], lean: 0.1 }; face = 'hugeGrin';
    } else {
      // the centre lanes swing around the spinner's post
      if (x > 50 && x < 62 && Math.abs(z) < 2) z += Math.sign(z) * 1.1 * Math.sin(Math.PI * (x - 50) / 12);
      y = (floorY(x, z) ?? 0) + hopY(n, x, z, T);
      const v = (keys(p.x2 && T >= p.x2[0][0] ? p.x2 : p.x, T + 0.05) - keys(p.x2 && T >= p.x2[0][0] ? p.x2 : p.x, T - 0.05)) / 0.1;
      pose = v > 0.6 ? runPose(x, clamp(v / 5, 0.5, 1.15)) : { bob: Math.abs(Math.sin(T * 5)) * 0.06 };
      if (y > 0.2 && floorY(x, z) === 0) pose = { ...pose, armL: [-2.2, 0, -0.4], armR: [-2.2, 0, 0.4], legL: [-0.7, 0, 0], legR: [0.2, 0, 0] };
    }
    // the final jump (in slow motion): off the ramp, across the gap
    if ((n === 'splash' || n === 'sunny') && T > TJ) {
      const tt = T - TJ;
      const ttF = simT(TF) - TJ, xT = n === 'sunny' ? FINISH - 0.15 : FINISH - 1.15;
      x = RAMP1 - 0.3 + (xT - RAMP1 + 0.3) * tt / ttF; y = RAMP_H + 8 * tt - 9.8 * tt * tt * 0.9; air = true; face = n === 'sunny' ? 'determined' : 'stareYell';
      pose = { armL: [-1.75, 0, -0.12], armR: [-1.75, 0, 0.12], legL: [0.7, 0, 0], legR: [0.25, 0, 0], lean: 0.5, head: [-0.35, 0, 0] };
      if (n === 'sunny') pose = { ...pose, armL: [-1.6, 0, -0.08], armR: [-1.6, 0, 0.08], lean: 0.68, head: [-0.5, 0, 0] };
    }
    return { x, y, z, ry, pose, face, air };
  };

  // the whole race at time T
  const race = (S, T0, opt = {}) => {
    const T = simT(T0);
    S.rodAngle(rodA(T));
    S.hamAngle(hamTh(T));
    // the start gate: three red lights then green, the barrier lifts at GO
    S.gateLights.forEach((m, k) => { const on = k < 3 ? (T >= w('c1', k) - 0.05 && T < TG + 1.2) : T >= TG - 0.02 && T < TG + 2.5; m.emissiveIntensity = on ? 2.6 : 0; });
    { const k = easeOut(clamp((T - TG) / 0.35)); S.barrier.position.y = 1.2 + k * 7.5; }
    // the tiles
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) {
      let tf = null;
      if (j === 0) tf = w('c5', 1) + 0.15 + i * 0.16;                       // Blaze's lane falls first ("the tiles are falling!")
      else if (j === 1 && i === 2) tf = TP;                                  // Pickle's
      else if (j === 1) tf = i < 2 ? TP + 0.4 + i * 0.2 : TP + 0.8 + i * 0.15;
      else if (j === 3) tf = null;                                           // Sunny's lane stays
      else { const pass = TB + 2.6 + (rowC(i) - 67) / (84.5 - 67) * (21.6 - TB - 2.6); tf = pass + 0.9 + ((i * 7 + j * 3) % 5) * 0.12; }
      const shake = tf === null ? 0 : smooth(tf - (i === 2 && j === 1 ? 1.0 : 0.55), tf, T) * (T < tf ? 1 : 0);
      S.tileAt(i, j, shake, tf === null ? 0 : Math.max(0, T - tf), T);
    }
    // the bounce pads dip when someone lands
    const padHit = [0, 0, 0];
    for (const n of ['splash', 'sunny', 'tango']) for (const a of P[n].arcs || []) PADS.forEach((px, k) => { if (a[3] === px) { const d = T - a[1]; if (d > -0.08 && d < 0.35) padHit[k] = Math.max(padHit[k], d < 0 ? 1 + d / 0.08 : Math.exp(-d * 9) * Math.cos(d * 30)); } });
    padHit.forEach((h, k) => S.padPress(k, h));
    S.bubbles.forEach((b) => { b.position.y = 1.2 + 0.25 * Math.abs(Math.sin(T * 1.6 + b.userData.ph)); });

    const pos = {};
    for (const n of ORDER) {
      if (opt.only && !opt.only.includes(n)) continue;
      const c = S.chars[n];
      let s = at(n, Math.min(T, OUT[n] ?? 1e9));
      let { x, y, z, ry, pose, face } = s;
      let tumble = null;
      // --- before GO: the lineup ---
      if (T < TG) {
        x = 6; y = 0; ry = PI2;
        const rd = T > ls('c1') - 0.2;   // ready stances for the countdown
        const b = Math.abs(Math.sin(T * 4 + ORDER.indexOf(n))) * 0.08;
        if (n === 'blaze') { pose = rd ? { lean: 0.4, armL: [0.6, 0, 0.1], armR: [-0.9, 0, -0.1], legL: [-0.5, 0, 0], legR: [0.4, 0, 0] } : { armL: [-2.6, 0, -0.9 + Math.sin(T * 5) * 0.2], armR: [-2.6, 0, 0.9 - Math.sin(T * 5) * 0.2], bob: b }; face = rd ? 'determined' : 'grin'; }
        else if (n === 'sunny') { pose = rd ? null : { armR: [-2.6, 0, 0.5 + Math.sin(T * 10) * 0.35], bob: b }; face = rd ? 'nervousGrin' : 'happy'; }
        else if (n === 'pickle') { pose = rd ? { lean: 0.4, armL: [0.6, 0, 0.1], armR: [-0.9, 0, -0.1], legL: [-0.5, 0, 0], legR: [0.4, 0, 0] } : { armL: [-0.6, 0, -0.5], armR: [-0.6, 0, 0.5], bob: b * 0.4, head: [0, Math.sin(T * 3) * 0.3, 0] }; face = 'worried'; }
        else if (n === 'grape') { pose = rd ? { lean: 0.4, armL: [0.6, 0, 0.1], armR: [-0.9, 0, -0.1], legL: [-0.5, 0, 0], legR: [0.4, 0, 0] } : { armR: [-2.9, 0, -0.2], armL: [0, 0, 0.06], bob: b }; face = rd ? 'determined' : 'smile'; }
        else if (n === 'tango') { pose = rd ? { lean: 0.4, armL: [0.6, 0, 0.1], armR: [-0.9, 0, -0.1], legL: [-0.5, 0, 0], legR: [0.4, 0, 0] } : { bob: Math.abs(Math.sin(T * 6)) * 0.5, armL: [-2.4, 0, -0.4], armR: [-2.4, 0, 0.4] }; face = rd ? 'determined' : 'laugh'; }
        else { pose = rd ? { lean: 0.4, armL: [0.6, 0, 0.1], armR: [-0.9, 0, -0.1], legL: [-0.5, 0, 0], legR: [0.4, 0, 0] } : { armL: [-1.2, 0, 0.3], armR: [-1.2, 0, -0.3], lean: 0.1, bob: b }; face = rd ? 'determined' : 'smile'; }
      }
      // --- Sunny: still tying her shoe at GO ---
      if (n === 'sunny' && T >= ls('c1') - 0.2 && T < 11.45) {
        const tie = Math.sin(T * 14);
        pose = { lean: 0.75, head: [0.35, 0, 0], legL: [-1.7, 0, 0], legR: [0.25, 0, 0], armL: [-1.0 + tie * 0.12, 0, 0.2], armR: [-1.0 - tie * 0.12, 0, -0.2] };
        y = -0.62; face = T > TG + 0.4 ? 'nervousGrin' : 'determined';
        if (T > 11.0) { const k = smooth(11.0, 11.45, T); y = -0.62 * (1 - k); pose = { lean: 0.75 * (1 - k) + 0.3 * k, head: [0.35 * (1 - k), 0, 0], legL: [-1.7 * (1 - k), 0, 0], legR: [0.25 * (1 - k), 0, 0], armL: [-1.0, 0, 0.2], armR: [-1.0, 0, -0.2] }; face = 'determined'; }
      }
      // --- Blaze shows off: runs backwards, waving ---
      if (n === 'blaze' && T > w('c3', 4) - 0.2 && T < TB) {
        const k = smooth(w('c3', 4) - 0.2, w('c3', 4) + 0.3, T); ry = PI2 + Math.PI * k;
        pose = { walk: -x * 1.25, walkAmp: 0.8, lean: -0.1, armR: [-2.8, 0, 0.6 + Math.sin(T * 12) * 0.3], armL: k > 0.5 ? [-2.8, 0, -0.6 - Math.sin(T * 12 + 1) * 0.3] : undefined };
        face = 'hugeGrin';
      }
      // --- the eliminations ---
      if (n === 'blaze' && T >= TB) {
        const t = T - TB, dir = [-Math.sin(rodA(TB)), Math.cos(rodA(TB))];
        x = BX + dir[0] * 13 * t; z = BZ + dir[1] * 13 * t; y = 9 * t - 6.5 * t * t; ry = PI2 + Math.PI;
        tumble = [t * 7, t * 2, t * 5]; face = 'shock'; pose = { armL: [-2.6, 0, -1.0], armR: [-2.6, 0, 1.0], legL: [-0.8, 0, -0.3], legR: [0.6, 0, 0.3] };
      }
      if (n === 'pickle') {
        if (T > TB + 4.1 && T < TP) { pose = { armL: [-0.4, 0, -0.6 - 0.2 * Math.sin(T * 20)], armR: [-0.4, 0, 0.6 + 0.2 * Math.sin(T * 20)], bob: Math.sin(T * 40) * 0.03 }; face = T > TPJ - 0.1 ? 'shock' : 'worried';
          y += Math.sin(T * 61 + 2) * 0.05; }
        if (T >= TP) { const t = T - TP; y = -4.9 * t * t; x = rowC(2); pose = { armL: [-2.9, 0, -0.5 - 0.4 * Math.sin(T * 18)], armR: [-2.9, 0, 0.5 + 0.4 * Math.sin(T * 18 + 1)], legL: [-0.5 * Math.sin(T * 16), 0, 0], legR: [0.5 * Math.sin(T * 16), 0, 0] }; face = 'yell'; tumble = [0, t * 1.5, t * 0.4]; }
      }
      if (n === 'grape' && T >= TH) {
        const t = T - TH; x = 93.0 + 2.2 * t; y = 1.2 + 21 * t - 1.4 * t * t; z = LANES[4] + 13 * t; tumble = [t * 6, t * 3, -t * 4]; face = 'shock';
        pose = { armL: [-2.8, 0, -0.9], armR: [-2.8, 0, 0.9], legL: [-0.6, 0, -0.3], legR: [0.5, 0, 0.3] };
        if (t > 2.2) c.root.visible = false;
      }
      if (n === 'tango' && T >= TT) {
        const t = T - TT, d = TSL - TT, k = clamp(t / d);
        x = lerp(PADS[0], SLIME[0] + 0.5, k); z = lerp(LANES[5], SLIME[1], k); y = lerp(0.5, 0.6, k) + 4 * 25 * k * (1 - k);
        face = k < 0.45 ? 'hugeGrin' : 'shock'; pose = { armL: [-2.8, 0, -0.6], armR: [-2.8, 0, 0.6], legL: [-0.5, 0, 0], legR: [0.3, 0, 0], lean: -0.2 };
        if (k > 0.5) tumble = [0, 0, Math.sin((k - 0.5) * 12) * 0.3];
        if (t >= d) { const s2 = t - d; y = lerp(0.6, -1.2, smooth(0, 0.25, s2)) + 0.25 * Math.exp(-s2 * 3) * Math.sin(s2 * 14); tumble = null; face = s2 > 1.4 ? 'laugh' : 'shock';
          pose = { armL: [-2.9, 0, -0.4], armR: [-2.9, 0, 0.4] }; ry = -0.3; }
      }
      // fast Sunny (on the pads and the last runway): bigger strides
      if (n === 'sunny' && T > TS8 + 2.3 && T < TJ) { pose = runPose(x, 1.3, { lean: 0.35 }); face = 'determined'; }
      if (n === 'splash' && T > 33.0 && T < TJ) face = 'worried';
      if (n === 'sunny' && T > 33.0 && T < TJ) face = 'determined';
      S.put(c, x, y, z, ry, pose || {}, face);
      if (tumble) { c.root.rotation.x += tumble[0]; c.root.rotation.y += tumble[1]; c.root.rotation.z += tumble[2]; }
      pos[n] = [x, y, z];
    }
    return pos;
  };
  // the screen spots of the racers' heads (for the name tags)
  const tagsFor = (S, C, list) => {
    N.tags = []; C.updateMatrixWorld(true);
    for (const n of list) { const c = S.chars[n]; if (!c.root.visible) continue; c.head.updateWorldMatrix(true, false); const v = c.head.localToWorld(new THREE.Vector3(0, 1.9, 0)).project(C);
      if (v.z < 1) N.tags.push({ n, x: (v.x + 1) / 2, y: (1 - v.y) / 2 }); }
  };
  const headOf = (S, n) => { const c = S.chars[n]; c.head.updateWorldMatrix(true, false); const v = c.head.localToWorld(new THREE.Vector3(0, 0.6, 0.2)); return [v.x, v.y, v.z]; };

  // ===== THE HOOK =====
  // 1. 0: the lineup at the start, all six with their name tags: "Pick your racer!"
  add(0, DAY, (T, t, u, S, C) => {
    S.sunAt(14, 0, 0.8); race(S, T);
    cam(C, T, u, [15.0, 4.6, -21.5], [14.4, 4.3, -20.0], [5.4, 1.7, -1.4], [5.4, 1.7, -1.8], 34, 0.02);
    tagsFor(S, C, ORDER);
  }, { title: true, tags: true });
  // 2. "One sky obby.": the whole course floating over the clouds
  add(w('h2', 2) - 0.12, DAY, (T, t, u, S, C) => {
    S.sunAt(100, 0, 2.2); race(S, T);
    cam(C, T, u, [-22, 24, 26], [-10, 27, 30], [70, -6, -6], [88, -6, -8], 52, 0.0);
  }, { title: true });
  // 3. "...the golden crown.": the crown, spinning on its cushion
  add(w('h2', 9) - 0.12, DAY, (T, t, u, S, C) => {
    S.sunAt(POD, 0, 0.6); race(S, T);
    S.crown.rotation.y = T * 1.8; S.crown.position.y = 4.35 + Math.sin(T * 3) * 0.12;
    S.burst([POD - 0.6, 4.9, 0.5], 1.6 + 0.4 * Math.sin(T * 9), 0.7 + 0.3 * Math.sin(T * 7), T);
    cam(C, T, u, [POD - 9.0, 6.2, 2.6], [POD - 6.8, 5.6, 1.6], [POD, 4.3, 0], [POD, 4.4, 0], 36, 0.01);
  }, { title: true });

  // ===== THE RACE =====
  // 4. "Three, two, one, GO!": the start gate and its lights; at GO they sprint
  add(ls('c1') - 0.15, DAY, (T, t, u, S, C) => {
    S.sunAt(18, 0, 0.8); race(S, T);
    const k = smooth(TG, TG + 0.5, T);
    cam(C, T, u, [25, 3.4, -12.5], [27, 3.6, -11.5], [8, 3.4, 1.0], [12, 2.6, 0.5], 44, 0.02 + 0.08 * k * (1 - smooth(TG + 0.4, TG + 1, T)));
    if (T < TG + 0.3) tagsFor(S, C, ORDER);
  }, { count: true, hud: true });
  // 5. "Wait, Sunny is still tying her shoe!": Sunny alone at the line, the others far ahead
  add(w('c2', 0) - 0.15, DAY, (T, t, u, S, C) => {
    S.sunAt(14, 0, 1.0); race(S, T);
    const up = smooth(10.95, 11.6, T);
    cam(C, T, u, [lerp(12.8, 15.0, up), lerp(1.5, 2.6, up), lerp(-1.6, -2.8, up)], null, [6.0, lerp(1.2, 1.9, up), 1.3], null, 38, 0.015);
    N.tags = []; tagsFor(S, C, ['sunny']);
  }, { hud: true, tags: true });
  // 6. "Blaze takes the lead, showing off!": beside Blaze; he turns round and runs backwards, waving
  add(ls('c3'), DAY, (T, t, u, S, C) => {
    const p = race(S, T).blaze; S.sunAt(p[0], 0, 0.8);
    cam(C, T, u, [p[0] + 2.5, 3.6, p[2] - 13.5], [p[0] + 2.0, 3.4, p[2] - 12.5], [p[0] - 2.0, 1.8, p[2] + 2.5], [p[0] - 1.5, 1.8, p[2] + 2.5], 42, 0.03);
  }, { hud: true });
  // 7. "Here comes the spinning bar!": low on the disc, the bar sweeping past, Blaze coming backwards
  add(w('c3', 7) - 0.12, DAY, (T, t, u, S, C) => {
    S.sunAt(SPIN[0], 0, 0.8); race(S, T);
    cam(C, T, u, [62.5, 3.0, -15.0], [61.5, 3.2, -15.5], [48, 1.4, -4.0], [49, 1.4, -4.5], 46, 0.02);
  }, { hud: true });
  // 8. BONK!: the bar hits Blaze, a star, he flies off the course
  add(TB - 0.05, DAY, (T, t, u, S, C) => {
    S.sunAt(SPIN[0], 0, 0.8); const p = race(S, T).blaze;
    const k = clamp((T - TB) / 0.35); S.burst([BX - 0.4, 2.0, BZ], 4 + 3 * k, (1 - k) * 1.2, T * 3);
    const look = lerpV([BX, 2.0, BZ], [p[0], p[1] + 1.2, p[2]], ease(clamp((T - TB) / 0.9)));
    cam(C, T, u, [42.5, 4.2, -15.5], [41.5, 5.0, -17.0], look, null, 44, 0.02 + 0.25 * (1 - k) * (T > TB ? 1 : 0));
  }, { hud: true });
  // 9. "Blaze is OUT!": from the edge, he tumbles away down into the clouds
  add(w('c4', 1) - 0.12, DAY, (T, t, u, S, C) => {
    S.sunAt(SPIN[0], -10, 1.2); const p = race(S, T).blaze;
    cam(C, T, u, [60, 4.5, -11], [61, 4.2, -11.5], [p[0], p[1] + 1, p[2]], null, 44, 0.02);
  }, { hud: true, out: ['blaze', () => w('c4', 1)] });
  // 10. "The tiles are falling!": high over the tiles: Blaze's empty lane drops away, the pack hops tile to tile
  add(ls('c5'), DAY, (T, t, u, S, C) => {
    S.sunAt(76, 0, 0.9); race(S, T);
    cam(C, T, u, [62.5, 12.5, -15.5], [64.5, 12.0, -15.0], [76, 0, -1.5], [78, 0, -1.0], 48, 0.02);
  }, { hud: true });
  // 11. "Pickle, jump!": Pickle frozen on a shaking tile
  add(w('c5', 4) - 0.12, DAY, (T, t, u, S, C) => {
    S.sunAt(76, 0, 0.8); race(S, T); const h = headOf(S, 'pickle');
    cam(C, T, u, [h[0] + 4.6, h[1] + 0.3, h[2] - 3.0], [h[0] + 3.8, h[1] + 0.2, h[2] - 2.6], [h[0], h[1] - 0.4, h[2]], null, 42, 0.02);
  }, { hud: true });
  // 12. "Oh no, Pickle is out!": the tile drops; looking down the hole as he falls into the clouds
  add(TP - 0.05, DAY, (T, t, u, S, C) => {
    S.sunAt(76, 0, 0.8); const p = race(S, T).pickle;
    cam(C, T, u, [rowC(2) + 3.5, 6.5, LANES[1] - 4.5], [rowC(2) + 3.0, 7.5, LANES[1] - 4.0], [p[0], p[1] + 1, p[2]], null, 46, 0.03);
  }, { hud: true, out: ['pickle', () => w('c5', 9)] });
  // 13. "Giant hammer!": low, looking up at the hammer swinging over the course
  add(ls('c6'), DAY, (T, t, u, S, C) => {
    S.sunAt(HAM, 0, 0.9); race(S, T);
    cam(C, T, u, [81.5, 2.4, -12.5], [82.5, 2.2, -13.0], [93, 4.8, 0.5], [93, 4.4, 0.5], 56, 0.02);
  }, { hud: true });
  // 14. "Grape gets launched into space!": the hammer hits Grape; he flies up and away... twinkle
  add(w('c6', 2) - 0.35, DAY, (T, t, u, S, C) => {
    S.sunAt(HAM, 0, 1.0); const p = race(S, T).grape;
    const k = clamp((T - TH) / 0.3); if (T > TH) S.burst([HAM - 0.4, 2.6, LANES[4] - 0.6], 4 + 3 * k, (1 - k) * 1.1, T * 3);
    if (T > TSP - 0.1) { const a = clamp((T - TSP + 0.1) / 0.2) * (1 - clamp((T - TSP - 0.5) / 0.5)); S.starAt([p[0], p[1] + 1.2, p[2]], 9 * a, a, T * 4); }
    const look = T < TH ? [92, 2.2, 3] : lerpV([93, 2.2, 3.9], [p[0], p[1] + 1, p[2]], ease(clamp((T - TH) / 0.8)));
    cam(C, T, u, [84.0, 5.0, -11.5], [83.5, 4.6, -12.0], look, null, 46, 0.02 + (T > TH ? 0.2 * (1 - k) : 0));
  }, { hud: true, out: ['grape', () => w('c6', 6)] });
  // 15. "Bounce pads!": from the side: Splash boings across the pads, Tango coming
  add(TSP + 0.55, DAY, (T, t, u, S, C) => {
    S.sunAt(PADS[1], 0, 1.0); const p = race(S, T).splash;
    cam(C, T, u, [p[0] - 3, 5.5, -17], [p[0] - 2, 5.2, -16.5], [p[0] - 1, p[1] * 0.5 + 1.5, 1], null, 48, 0.02);
  }, { hud: true });
  // 16. "Tango bounces way too high...": low, looking up as Tango goes up and up
  add(w('c7', 2) - 0.12, DAY, (T, t, u, S, C) => {
    S.sunAt(PADS[0], 6, 1.2); const p = race(S, T).tango;
    cam(C, T, u, [99, 3.2, -9.0], [98.5, 2.6, -10.0], [p[0], p[1] * 0.75 + 1.2, p[2]], null, 44, 0.02);
  }, { hud: true });
  // 17. "...and lands in the slime!": SPLAT
  add(w('c7', 6) - 0.12, DAY, (T, t, u, S, C) => {
    S.sunAt(SLIME[0], SLIME[1], 0.9); const p = race(S, T).tango;
    if (T > TSL) S.splash([SLIME[0] + 0.5, 1.2, SLIME[1]], clamp((T - TSL) / 1.1) * 1.3);
    const look = lerpV([p[0], p[1] + 1, p[2]], [SLIME[0] + 0.5, 1.6, SLIME[1]], ease(clamp((T - w('c7', 6) + 0.1) / 0.55)));
    cam(C, T, u, [SLIME[0] - 9, 6.2, SLIME[1] - 10.5], [SLIME[0] - 8.2, 5.4, SLIME[1] - 9.5], look, null, 44, 0.02 + (T > TSL ? 0.15 * Math.exp(-(T - TSL) * 4) : 0));
  }, { hud: true, out: ['tango', () => TSL + 0.05] });
  // 18. "But look who's flying up the course...": Sunny boings across the pads, tracking alongside
  add(ls('c8'), DAY, (T, t, u, S, C) => {
    const p = race(S, T).sunny; S.sunAt(p[0], 0, 1.0);
    cam(C, T, u, [p[0] - 3, p[1] * 0.6 + 3.5, -12], [p[0] - 2, p[1] * 0.6 + 3.2, -11.5], [p[0] + 1, p[1] + 1.4, 1.3], null, 46, 0.03);
  }, { hud: true, speed: true });
  // 19. "It's Sunny!": in front of her, low, as she charges up the runway
  add(w('c8', 7) - 0.15, DAY, (T, t, u, S, C) => {
    const p = race(S, T).sunny; S.sunAt(p[0], 0, 1.0);
    cam(C, T, u, [p[0] + 6.5, 1.6, 4.6], [p[0] + 5.6, 1.7, 4.2], [p[0], 2.0, 1.3], null, 42, 0.04);
  }, { hud: true, speed: true });
  // 20. "Splash and Sunny, neck and neck!": both, side by side, from the front
  add(ls('c9'), DAY, (T, t, u, S, C) => {
    const p = race(S, T); const x = (p.sunny[0] + p.splash[0]) / 2; S.sunAt(x, 0, 1.0);
    cam(C, T, u, [x + 10.5, 5.2, -3.6], [x + 9.5, 5.0, -3.2], [x, 2.0, 0], null, 44, 0.04);
  }, { hud: true, speed: true });
  // 21. "Final jump!": from the side at the gap: off the ramp... into slow motion
  add(w('c9', 6) - 0.12, DAY, (T, t, u, S, C, fx) => {
    const p = race(S, T); const x = (p.sunny[0] + p.splash[0]) / 2; S.sunAt(180, 0, 1.2);
    cam(C, T, u, [164.5, 6.8, -8.8], [171, 6.4, -7.6], [lerp(176, 186, smooth(TJ - 0.4, TF, T)), 2.4, 0], null, 50, 0.02);
    fx.sat = 1.12;
  }, { hud: true, slow: true });
  // 22. the photo finish: the frame freezes, seen from straight above the line, black and white, a slow push in
  const above = (C, T, ly, fov) => { C.position.set(FINISH, 6.2, 13); C.up.set(0, 1, 0); C.lookAt(FINISH, ly, 0); C.fov = fov; C.near = 0.1; C.far = 5000; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
    const v = new THREE.Vector3(FINISH, 2, 0).project(C); N.line = (v.x + 1) / 2; };
  add(TF, DAY, (T, t, u, S, C, fx) => {
    race(S, T); S.sunAt(FINISH, 0, 0.6); S.arch.visible = false;
    above(C, T, 5.0, lerp(40, 32, ease(clamp((T - TF) / (TW - TF)))));
    fx.sat = 0.0; fx.sepia = 0.25; fx.flash = Math.max(0, 1 - (T - TF) / 0.35); fx.vignette = 0.6;
  }, { photo: true });
  // 23. "SUNNY!": colour comes back on the frozen frame; Sunny's nose is over the line
  add(TW - 0.08, DAY, (T, t, u, S, C, fx) => {
    race(S, T); S.sunAt(FINISH, 0, 0.6); S.arch.visible = false;
    above(C, T, 5.3, lerp(32, 24, ease(clamp((T - TW) / 0.8))));
    fx.sat = 1.15 * smooth(TW - 0.08, TW + 0.25, T); fx.flash = 0.5 * Math.max(0, 1 - (T - TW) / 0.3);
  }, { photo: true, win: true });
  // 24. the podium: Sunny gets the crown, confetti; Splash second, Tango third (still slimy)
  add(TPOD, DAY, (T, t, u, S, C, fx) => {
    S.sunAt(POD, 0, 0.8);
    const k = smooth(TPOD + 0.2, TPOD + 1.1, T), hop = Math.abs(Math.sin(T * 5)) * 0.25;
    const top = S.podTop;
    S.put(S.chars.sunny, top[1][0], top[1][1] + hop, top[1][2], -PI2, { armL: [-2.8, 0, -0.6], armR: [-2.8, 0, 0.6] }, 'hugeGrin');
    S.put(S.chars.splash, top[2][0], top[2][1], top[2][2], -PI2 + 0.25, { armR: [-1.8, 0, 0.4] }, 'smile');
    S.put(S.chars.tango, top[3][0], top[3][1], top[3][2], -PI2 - 0.25, { armL: [-2.6, 0, -0.5], armR: [-2.6, 0, 0.5] }, 'laugh');
    S.cushion.visible = true;
    const hs = headOf(S, 'sunny');
    S.crown.position.set(lerp(POD, hs[0], k), lerp(4.35, hs[1] + 0.8, k) + 1.2 * Math.sin(Math.PI * k), lerp(0, hs[2] - 0.15, k)); S.crown.rotation.y = T * (1 - k) * 2;
    S.confetti([POD, 9, 0], T - TPOD - 0.9);
    // the losers watching from the side: Pickle and Blaze back from the clouds, Grape not yet
    S.put(S.chars.pickle, POD - 6.5, 0, 4.8, PI2 + 0.4, { armL: [-2.6, 0, -0.4 - 0.2 * Math.sin(T * 9)], armR: [-2.6, 0, 0.4 + 0.2 * Math.sin(T * 9)], head: [-0.3, 0, 0] }, 'happy');
    S.put(S.chars.blaze, POD - 6.5, 0, -4.8, PI2 - 0.4, { armL: [-0.4, 0, -0.3], armR: [-0.4, 0, 0.3], head: [-0.15, 0, 0] }, 'worried');
    // Grape comes back down from space with a twinkle and lands next to them
    const tg = T - (w('c12', 9) - 0.2);
    if (tg > 0) { const kk = clamp(tg / 0.8); S.put(S.chars.grape, POD - 7.5, lerp(26, 0, easeIn(kk)), -(1 - kk) * 3, -PI2, kk < 1 ? { armL: [-2.9, 0, -0.5], armR: [-2.9, 0, 0.5] } : { armR: [-2.9, 0, 0.3] }, kk < 1 ? 'shock' : 'hugeGrin');
      if (kk >= 1) S.puff([POD - 7.5, 0, 0], clamp((tg - 0.8) / 0.6), 0.8); }
    const ly = lerp(3.8, 7.6, smooth(N.c12 - 0.3, N.c12 + 0.5, T));
    cam(C, T, u, [POD - 19, 6.0, 1.2], [POD - 23, 6.8, 0.6], [POD, ly, 0], null, 44, 0.01);
    fx.fade = 0.4 * smooth(END - 0.2, END + 0.6, T);
  }, { podium: true, card: true });

  Object.assign(N, { TG, TB, TP, TH, TSL, TF, TW, TPOD, END, OUT: { blaze: w('c4', 1), pickle: w('c5', 8), grape: w('c6', 6), tango: TSL + 0.05 }, RANK,
    count: [[w('c1', 0), '3'], [w('c1', 1), '2'], [w('c1', 2), '1'], [TG, 'GO!']], c12: ls('c12') });
  return { shots };
}

// ================= 2D: the title, name tags, the racer bar, OUT stamps, the countdown, speed lines, the photo, the board =================
const FONT = (w, px, fam = 'Montserrat') => `${w} ${px}px ${fam}, 'Noto Color Emoji'`;
function fit(ctx, text, px, maxW, wgt = 900, fam = 'Montserrat') { ctx.font = FONT(wgt, px, fam); const tw = ctx.measureText(text).width; if (tw > maxW) { px = Math.floor(px * maxW / tw); ctx.font = FONT(wgt, px, fam); } return px; }
function outlined(ctx, text, x, y, px, color, maxW, fam = 'Montserrat', sw = 0.18) {
  px = fit(ctx, text, px, maxW, 900, fam);
  ctx.lineJoin = 'round'; ctx.lineWidth = px * sw; ctx.strokeStyle = '#000'; ctx.strokeText(text, x, y); ctx.fillStyle = color; ctx.fillText(text, x, y);
}
function pill(ctx, x, y, text, bg, fg, px = 40, a = 1) {
  ctx.save(); ctx.globalAlpha = a; ctx.font = FONT(900, px); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const tw = ctx.measureText(text).width, h = px * 1.55;
  ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(x - tw / 2 - px * 0.6, y - h / 2, tw + px * 1.2, h, h / 2); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  ctx.fillStyle = fg; ctx.fillText(text, x, y + px * 0.04); ctx.restore();
}
const isOut = (n, T) => N.OUT && N.OUT[n] !== undefined && T >= N.OUT[n];
function hud(ctx, W, H, T) {
  if (!N.TG || T < N.TG - 1.6 || T >= N.TF) return;
  const a = clamp((T - N.TG + 1.6) / 0.3);
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const y = H * 0.085, gap = W / 6.6;
  ORDER.forEach((n, i) => {
    const x = W / 2 + (i - 2.5) * gap, out = isOut(n, T), r = 52;
    ctx.save(); ctx.globalAlpha = a * (out ? 0.55 : 1);
    ctx.fillStyle = out ? '#5a5a66' : HEX(COLORS[n]); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 7; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    outlined(ctx, NAMES[n][0], x, y + 3, 56, '#ffffff', 90, 'Montserrat', 0.14);
    outlined(ctx, NAMES[n], x, y + r + 30, 28, '#ffffff', gap * 0.95, 'Montserrat', 0.2);
    ctx.restore();
    if (out) { const k = clamp((T - N.OUT[n]) / 0.25), s = 1 + 0.8 * (1 - easeOut(k)); ctx.save(); ctx.globalAlpha = a * k; ctx.translate(x, y); ctx.scale(s, s); outlined(ctx, '❌', 0, 4, 76, '#ff3a3a', 120); ctx.restore(); }
  });
  ctx.restore();
}
function stamp(ctx, W, H, T, n, t0) {
  const age = T - t0; if (age < 0 || age > 1.9) return;
  const k = clamp(age / 0.2), s = 1 + 1.2 * (1 - easeOut(k)), a = clamp(age / 0.12) * (1 - clamp((age - 1.5) / 0.4));
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.translate(W / 2, H * 0.32); ctx.rotate(-0.08); ctx.scale(s, s);
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 30;
  outlined(ctx, `${NAMES[n]}`, 0, -70, 150, HEX(COLORS[n]), W * 0.86);
  outlined(ctx, 'IS OUT! ❌', 0, 80, 120, '#ffffff', W * 0.86);
  ctx.restore();
}
function countdown(ctx, W, H, T) {
  const C = N.count; if (!C) return;
  for (let i = C.length - 1; i >= 0; i--) {
    if (T < C[i][0]) continue;
    const age = T - C[i][0]; if (age > (i === 3 ? 1.0 : 0.9)) return;
    const k = clamp(age / 0.18), s = 1 + 0.7 * (1 - easeOut(k)), a = clamp(age / 0.08) * (1 - clamp((age - 0.6) / 0.3));
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.translate(W / 2, H * 0.36); ctx.scale(s, s);
    const col = i === 3 ? '#4aff6a' : '#ffffff'; ctx.shadowColor = col; ctx.shadowBlur = 40; outlined(ctx, C[i][1], 0, 0, i === 3 ? 260 : 300, col, W * 0.9);
    ctx.restore(); return;
  }
}
function speedLines(ctx, W, H, T) {
  const r = rng(Math.floor(T * 30) * 3 + 1);
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) { const y = r() * H, x = r() * W * 0.5 + (r() < 0.5 ? 0 : W * 0.5), L = 120 + r() * 260; ctx.lineWidth = 3 + r() * 6;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - L, y); ctx.stroke(); }
  ctx.restore();
}
function grain(ctx, W, H, T) {
  const r = rng(Math.floor(T * 30) + 7);
  ctx.save();
  for (let i = 0; i < 900; i++) { const v = r() < 0.5 ? 0 : 255; ctx.fillStyle = `rgba(${v},${v},${v},${0.03 + r() * 0.04})`; ctx.fillRect(r() * W, r() * H, 1 + r() * 2.2, 1 + r() * 2.2); }
  ctx.restore();
}
function board(ctx, W, H, T) {
  const t0 = N.c12 - 0.1; if (T < t0) return;
  const a = clamp((T - t0) / 0.35);
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(14,18,40,0.78)'; ctx.beginPath(); ctx.roundRect(W * 0.08, H * 0.05, W * 0.84, H * 0.47, 40); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#ffd34d'; ctx.stroke();
  outlined(ctx, '🏁 FINAL RESULTS', W / 2, H * 0.09, 70, '#ffd34d', W * 0.76);
  N.RANK.forEach((n, i) => {
    const k = clamp((T - t0 - 0.15 - i * 0.12) / 0.25); if (k <= 0) return;
    const y = H * (0.145 + i * 0.058), x0 = W * 0.14, x1 = W * 0.86;
    ctx.save(); ctx.globalAlpha = a * k; ctx.translate((1 - easeOut(k)) * W * 0.3, 0);
    ctx.fillStyle = HEX(COLORS[n]); ctx.beginPath(); ctx.roundRect(x0, y - 44, x1 - x0, 88, 44); ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.stroke();
    ctx.textAlign = 'left'; outlined(ctx, `${i + 1}`, x0 + 34, y + 4, 62, '#ffffff', 80);
    outlined(ctx, NAMES[n] + (i === 0 ? ' 👑' : ''), x0 + 120, y + 4, 60, '#ffffff', W * 0.5);
    ctx.textAlign = 'right'; const why = ['WINNER', 'SO CLOSE', 'SLIMED', 'TO SPACE', 'FELL', 'BONKED'][i];
    outlined(ctx, why, x1 - 30, y + 4, 36, '#ffffff', W * 0.25);
    ctx.restore();
  });
  const k2 = clamp((T - t0 - 1.2) / 0.3);
  if (k2 > 0) { ctx.globalAlpha = a * k2; const s = 1 + 0.06 * Math.sin(T * 6); ctx.translate(W / 2, H * 0.575); ctx.scale(s, s); pill(ctx, 0, 0, 'COMMENT YOUR COLOUR 👇', '#ff3a6a', '#ffffff', 52); }
  ctx.restore();
}

export function overlay(ctx, T, W, H, i) {
  const x = EXTRA[i] || {};
  if (x.title) {
    const a = clamp(T / 0.2), s = 1 + 0.04 * Math.sin(T * 7);
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.translate(W / 2, H * 0.1); ctx.scale(s, s);
    ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 24;
    outlined(ctx, 'PICK YOUR', 0, -50, 96, '#ffffff', W * 0.86); outlined(ctx, 'RACER! 🏁', 0, 56, 120, '#ffd34d', W * 0.9);
    ctx.restore();
    if (T > 2.1) pill(ctx, W / 2, H * 0.22, '💬 COMMENT WHO YOU PICKED', 'rgba(14,18,40,0.8)', '#ffffff', 36, clamp((T - 2.1) / 0.3));
  }
  if (x.tags) N.tags.forEach((g) => pill(ctx, g.x * W, g.y * H, NAMES[g.n], HEX(COLORS[g.n]), '#ffffff', 34));
  if (x.hud) hud(ctx, W, H, T);
  if (x.count) countdown(ctx, W, H, T);
  if (x.out) stamp(ctx, W, H, T, x.out[0], x.out[1]());
  if (x.speed) speedLines(ctx, W, H, T);
  if (x.slow && T > N.TF - 1.7) { const a = clamp((T - N.TF + 1.7) / 0.2); pill(ctx, W / 2, H * 0.12, '⏱ SLOW MOTION', 'rgba(14,18,40,0.8)', '#ffffff', 40, a); }
  if (x.photo) {
    ctx.save();
    // the finish line drawn on the frozen frame
    if (N.line !== null) { ctx.strokeStyle = '#ff2a2a'; ctx.lineWidth = 8; ctx.setLineDash([26, 14]); ctx.beginPath(); ctx.moveTo(N.line * W, H * 0.2); ctx.lineTo(N.line * W, H * 0.68); ctx.stroke(); ctx.setLineDash([]); }
    // the camera frame corners
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 10; const m = 60, L = 110;
    for (const [cx, cy, sx, sy] of [[m, m + 140, 1, 1], [W - m, m + 140, -1, 1], [m, H * 0.7, 1, -1], [W - m, H * 0.7, -1, -1]]) { ctx.beginPath(); ctx.moveTo(cx, cy + sy * L); ctx.lineTo(cx, cy); ctx.lineTo(cx + sx * L, cy); ctx.stroke(); }
    ctx.restore();
    if (!x.win) { const a = clamp((T - N.TF - 0.1) / 0.2); pill(ctx, W / 2, H * 0.1, '📸 PHOTO FINISH', '#ffffff', '#111111', 52, a);
      // a drumroll timer feel: dots
      const n = Math.floor((T - N.TF) * 6) % 4; outlined(ctx, '.'.repeat(n), W / 2, H * 0.17, 80, '#ffffff', W); }
    else {
      const k = clamp((T - N.TW) / 0.22), s = 1 + 0.9 * (1 - easeOut(k));
      ctx.save(); ctx.globalAlpha = k; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.translate(W / 2, H * 0.14); ctx.scale(s, s);
      ctx.shadowColor = '#ffd34d'; ctx.shadowBlur = 40; outlined(ctx, '👑 SUNNY WINS!', 0, 0, 110, '#ffd34d', W * 0.9); ctx.restore();
      if (T > N.TW + 0.25) pill(ctx, W / 2, H * 0.22, 'BY A NOSE! 👃', 'rgba(14,18,40,0.8)', '#ffffff', 40, clamp((T - N.TW - 0.25) / 0.2));
    }
  }
  if (x.podium && T < N.c12 - 0.1) { const a = clamp((T - N.TPOD) / 0.3); pill(ctx, W / 2, H * 0.1, '👑 SUNNY WINS THE CROWN!', HEX(COLORS.sunny), '#1e1e2a', 44, a); }
  if (x.card) board(ctx, W, H, T);
  grain(ctx, W, H, T);
}
