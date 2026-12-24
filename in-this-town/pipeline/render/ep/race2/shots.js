// Shot list for "Pick Your Racer #2: Candy Obby": pick a racer in the first seconds, then watch the elimination race.
// The hook: the six racers at the start (Sunny wearing last race's crown), the candy course over the chocolate river.
// The countdown; GO; Pickle is so nervous he runs with his eyes shut; the lollipop spinners sweep Splash into the
// chocolate; on the wobbly jelly Tango bounces, and bounces... way too high, SPLASH; giant donuts roll down the course and
// Blaze gets stuck in one and rolls away off the edge; the gumball cannon BOOMs last winner Sunny off the course (her crown
// flies); Pickle, eyes still shut, sleepwalks between the gumballs untouched; Grape and Pickle on the candy-cane bridge,
// it cracks; Pickle opens his eyes and leaps (right over Grape) as the bridge breaks; Pickle wins; the podium and the crown;
// the final ranking; "comment your colour".
// The race is one simulation (race(S, T)): every shot just puts its camera somewhere in it.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1, rng } from '/src/lib.js';
import { makeCandy, LANES, START, SPIN1, SPIN2, SPIN_R, JX, JTOP, DON0, DON1, CAN, BR0, BRM, BR1, FIN0, FINISH, POD, RIVER, floorY, COLORS, NAMES, ORDER } from './sets.js';

export const makers = { candy: () => makeCandy() };
export const captionStyle = { size: 84, weight: 900, stroke: 0.17, shadow: 0.55, y: 0.74, color: '#ffffff', voiceColor: '#ffd780', voiceScale: 1.15 };
export const style = { roblox: true };

const EXTRA = [];
const N = { tags: [] };
const HEX = (c) => '#' + c.toString(16).padStart(6, '0');
const keys = (K, T) => { if (T <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (T <= K[i][0]) { const [t0, a] = K[i - 1], [t1, b] = K[i]; return lerp(a, b, (T - t0) / (t1 - t0)); } return K[K.length - 1][1]; };
const PI2 = Math.PI / 2;

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s, le = (id) => line(id).e, w = (id, i) => line(id).words[i].s;
  const shots = [];
  const add = (start, fx, run, x2 = null) => { EXTRA[shots.length] = x2; shots.push({ start, set: 'candy', fx, run: (T, t, u, S, C, f) => { S.reset(); run(T, t, u, S, C, f); } }); };
  const cam = (C, T, u, a, b, la, lb, fov = 42, shake = 0.02, e = ease) => {
    const k = e(clamp(u)); const p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    C.position.set(p[0] + noise1(T * 0.9, 1) * shake, p[1] + noise1(T * 0.8, 2) * shake, p[2] + noise1(T * 0.7, 3) * shake);
    C.up.set(0, 1, 0); C.lookAt(l[0] + noise1(T * 0.6, 4) * shake * 0.6, l[1] + noise1(T * 0.5, 5) * shake * 0.6, l[2]);
    C.fov = fov; C.near = 0.1; C.far = 5000; C.updateProjectionMatrix();
  };
  const DAY = { exposure: 1.0, bloom: [0.3, 0.5, 0.88], vignette: 0.3, sat: 1.15, sepia: 0.0 };

  // ===== the timings (from the narration) =====
  const TG = w('c1', 3);                 // GO
  const TS = w('c3', 5), TSS = TS + 0.85; // Splash is swept; into the chocolate
  const TT1 = w('c4', 3), TT2 = w('c4', 5), TTS = w('c4', 7);   // Tango's bounces and his splash
  const TD0 = 25.6, DV = 8, DR = 4.65;   // the donuts start rolling; their speed; their radius
  const TBZ = 29.457, TBE = 30.75, TBS = TBE + 0.816;   // Blaze is caught; the donut goes over the edge; the splash
  const F = [32.62, 34.07, 36.35, 37.95];   // the cannon fires (the second one hits Sunny)
  const TSU = w('c6', 6), TSUS = TSU + 1.05; // BOOM; Sunny's splash
  const TCR = w('c8', 9);                // "cracking"
  const TOP = w('c9', 1);                // Pickle opens his eyes
  const TJ = w('c9', 5), TL_ = TJ + 0.9; // the jump; the landing
  const TBK = TJ - 0.07;                 // the bridge breaks
  const TGS = TBK + 1.01;                // Grape's splash
  const TW = w('c10', 0);                // PICKLE WINS
  const TPOD = w('c10', 2) - 0.1;        // the podium
  const END = le('c11') + 0.3;
  const BALL_V = 40, MOUTH = [CAN[0], 2.4, CAN[1] - 6.6];

  // the spinners: spinner 2's arm sweeps through Splash at TS
  const OM = [2.2, 2.6];
  const aS = Math.atan2(LANES[2] - 0, 62 - SPIN2);
  const spinA = (k, T) => (k === 0 ? 0.6 + OM[0] * T : aS + OM[1] * (T - TS));
  // the donuts: x by time (rolling toward -x), the lanes, Blaze's donut veers off the edge
  const DON = [{ x0: 154, z: LANES[2], t0: TD0 }, { x0: 160, z: LANES[5], t0: TD0 + 0.4 }, { x0: 154, z: LANES[0], t0: TD0 }];
  const donutX = (i, T) => DON[i].x0 - DV * (T - DON[i].t0);
  const donut = (i, T) => {   // {x, y (bottom), z, a, tilt}
    const d = DON[i]; let x = donutX(i, T), y = 0, z = d.z, tilt = 0;
    if (i === 2 && T > TBZ) { z = d.z - 2.4 * (T - TBZ) ** 2 * 1.6; if (T > TBE) { const tt = T - TBE; y = -12 * tt * tt; tilt = -1.2 * clamp(tt / 0.6); } }
    if (i !== 2 && x < DON0) { const tt = (DON0 - x) / DV; y = -9.8 * tt * tt; }
    return { x, y, z, a: (d.x0 - x) / DR, tilt };
  };
  // the gumballs: fired at F[k], flying -z
  const gum = (k, T) => { const t = T - F[k]; if (t < 0 || t > 1.4) return null; return [MOUTH[0], MOUTH[1] - 0.6 * t * t, MOUTH[2] - BALL_V * t]; };

  // ===== the racers' paths =====
  const common = [[0, 6], [TG, 6], [TG + 0.6, 9.5], [14.85, 46], [TS, 62]];
  const jelly = (dl) => [[19.6 + dl, 20.35 + dl, 79.5, JX[0], 2.0], [20.35 + dl, 21.15 + dl, JX[0], JX[1], 3.0], [21.15 + dl, 21.95 + dl, JX[1], JX[2], 3.0], [21.95 + dl, 22.75 + dl, JX[2], JX[3], 3.0], [22.75 + dl, 23.45 + dl, JX[3], 111, 2.2]];
  const P = {
    blaze: { z: LANES[0], x: [...common, [19.6, 79.5]], arcs: jelly(0), x2: [[23.45, 111], [26.5, 113.5], [28.6, 118], [TBZ, 123.1]] },
    pickle: { z: LANES[1], x: [...common, [19.9, 79.5]], arcs: jelly(0.3), x2: [[23.75, 111], [26.4, 115], [27.8, 117], [31.5, 133], [34.3, 144], [F[2] + 0.1, 146.8], [F[3] + 0.1, 149.8], [40.5, 157.5], [43.2, 163], [TJ, 165.8]] },
    splash: { z: LANES[2], x: common },
    sunny: { z: LANES[3], x: [...common, [19.75, 79.5]], arcs: jelly(0.15), x2: [[23.6, 111], [26.3, 114.5], [27.7, 116], [31.5, 134], [TSU, 148]] },
    grape: { z: LANES[4], x: [...common, [19.5, 79.5]], arcs: jelly(-0.1), x2: [[23.35, 111], [26.1, 115], [27.5, 117.5], [31.5, 137], [TSU, 152], [37.0, 156], [40.5, 160.5], [42.5, 165], [44.4, 168.6]] },
    tango: { z: LANES[5], x: [...common, [19.75, 79.5]], arcs: [[19.75, TT1, 79.5, JX[0], 2.4], [TT1, TT2, JX[0], JX[1], 4.0]] },
  };
  const OUTT = { splash: w('c3', 9), tango: w('c4', 8), blaze: TBS - 0.1, sunny: w('c6', 7), grape: TGS - 0.4 };
  const RANK = ['pickle', 'grape', 'sunny', 'blaze', 'tango', 'splash'];
  // where each racer lands in the chocolate: [time, x, z, which way they face when they pop back up]
  const aSw = spinA(1, TS), LAND = {
    splash: [TSS, 62 - Math.sin(aSw) * 18 * 0.85, LANES[2] + Math.cos(aSw) * 18 * 0.85, Math.PI],
    tango: [TTS, 97, 15.5, 0],
    blaze: [TBS, DON[2].x0 - DV * (TBS - DON[2].t0), 0, Math.PI],
    sunny: [TSUS, 148 + 2 * 1.05, LANES[3] - 22 * 1.05, 0],
    grape: [TGS, 168.6 + 0.6 * 1.01, 0.2, Math.PI],
  };
  const shut = (T) => T > TG && T < TOP;   // Pickle's eyes are shut

  const runPose = (x, amp = 1.0, extra = {}) => ({ walk: x * 1.25, walkAmp: amp, lean: 0.2, ...extra });
  const AIR = (k) => ({ armL: [-2.6 + k, 0, -0.5], armR: [-2.6 + k, 0, 0.5], legL: [-0.6, 0, 0], legR: [0.3, 0, 0], lean: 0.1 });
  // a hop over a spinner's arm as it passes
  const hopY = (n, x, z, T) => {
    for (const [k, sx] of [[0, SPIN1], [1, SPIN2]]) {
      if (k === 1 && n === 'splash') continue;
      const r = Math.hypot(x - sx, z); if (r > SPIN_R - 0.2) continue;
      const ph = Math.atan2(z, x - sx); const d = ((ph - spinA(k, T)) % Math.PI + Math.PI * 1.5) % Math.PI - Math.PI / 2; const kk = clamp(1 - Math.abs(d) / 0.55);
      if (kk > 0) return 1.9 * Math.sin(kk * PI2);
    }
    return 0;
  };
  // the lanes merge onto the narrow bridge
  const laneZ = (n, x) => (n === 'grape' || n === 'pickle') && x > 153 ? lerp(P[n].z, n === 'grape' ? 0.2 : -0.2, clamp((x - 153) / 6)) : P[n].z;
  const at = (n, T) => {
    const p = P[n];
    let x = keys(p.x, T), y = 0, z = p.z, ry = PI2, face = 'determined', pose, air = false;
    const arc = (p.arcs || []).find((a) => T >= a[0] && T < a[1]);
    if (p.x2 && T >= p.x2[0][0]) x = keys(p.x2, T);
    z = laneZ(n, x);
    if (arc) {
      const k = (T - arc[0]) / (arc[1] - arc[0]); x = lerp(arc[2], arc[3], k);
      const y0 = floorY(arc[2]) ?? 0, y1 = floorY(arc[3]) ?? 0; y = lerp(y0, y1, k) + 4 * arc[4] * k * (1 - k); air = true;
      pose = AIR(k); face = 'hugeGrin';
    } else {
      y = (floorY(x, z) ?? 0) + hopY(n, x, z, T);
      const src = p.x2 && T >= p.x2[0][0] ? p.x2 : p.x;
      const v = (keys(src, T + 0.05) - keys(src, T - 0.05)) / 0.1;
      pose = v > 0.6 ? runPose(x, clamp(v / 5, 0.5, 1.15)) : { bob: Math.abs(Math.sin(T * 5)) * 0.06 };
      if (y > 0.2 && (floorY(x, z) ?? 0) < 0.1) pose = { ...pose, armL: [-2.2, 0, -0.4], armR: [-2.2, 0, 0.4], legL: [-0.7, 0, 0], legR: [0.2, 0, 0] };
    }
    if (n === 'pickle' && shut(T)) face = 'shut';
    return { x, y, z, ry, pose, face, air };
  };
  // the jelly blocks wobble when someone lands
  const landings = [];
  for (const n of ORDER) for (const a of P[n].arcs || []) { const i = JX.indexOf(a[3]); if (i >= 0) landings.push([i, a[1]]); }
  landings.push([1, TT2]);

  const race = (S, T, opt = {}) => {
    S.riverFlow(T);
    S.spinAngle(0, spinA(0, T)); S.spinAngle(1, spinA(1, T));
    S.gateLights.forEach((m, k) => { const on = k < 3 ? (T >= w('c1', k) - 0.05 && T < TG + 1.2) : T >= TG - 0.02 && T < TG + 2.5; m.emissiveIntensity = on ? 2.6 : 0; });
    S.barrier.position.y = 1.2 + easeOut(clamp((T - TG) / 0.35)) * 7.5;
    // jelly
    const sq = [0, 0, 0, 0]; for (const [i, tl] of landings) { const d = T - tl; if (d > -0.06 && d < 1.2) sq[i] += d < 0 ? (1 + d / 0.06) * 0.6 : Math.exp(-d * 4) * Math.cos(d * 22); }
    sq.forEach((k, i) => S.jellyAt(i, clamp(k, -0.6, 1.2), T));
    // donuts
    if (T > TD0 - 0.2 && T < 34) DON.forEach((d, i) => { const o = donut(i, T); if (o.y > -16 && o.x > 96) S.donutAt(i, o.x, o.y, o.z, o.a, o.tilt); });
    // gumballs and the recoil
    let rec = 0; F.forEach((f, k) => { const p = gum(k, T); S.gumAt(k, p); if (T > f) rec = Math.max(rec, Math.exp(-(T - f) * 7)); }); S.recoil(rec);
    // the bridge
    S.bridge(smooth(TCR - 0.1, TCR + 0.3, T), 1.5 * easeIn(clamp((T - TBK) / 0.55)), 1.2 * easeIn(clamp((T - TBK - 0.05) / 0.6)));

    const pos = {};
    for (const n of ORDER) {
      if (opt.only && !opt.only.includes(n)) continue;
      const c = S.chars[n];
      let { x, y, z, ry, pose, face } = at(n, T);
      let tumble = null, hide = false;
      // --- before GO: the lineup ---
      if (T < TG) {
        x = 6; y = 0; ry = PI2; z = P[n].z;
        const rd = T > ls('c1') - 0.2;
        const b = Math.abs(Math.sin(T * 4 + ORDER.indexOf(n))) * 0.08;
        const READY = { lean: 0.4, armL: [0.6, 0, 0.1], armR: [-0.9, 0, -0.1], legL: [-0.5, 0, 0], legR: [0.4, 0, 0] };
        if (n === 'blaze') { pose = rd ? READY : { armL: [-2.6, 0, -0.9 + Math.sin(T * 5) * 0.2], armR: [-2.6, 0, 0.9 - Math.sin(T * 5) * 0.2], bob: b }; face = rd ? 'determined' : 'grin'; }
        else if (n === 'sunny') { pose = rd ? READY : { armR: [-2.7, 0, 0.4 + Math.sin(T * 8) * 0.3], armL: [-0.3, 0, -0.2], bob: b }; face = rd ? 'smirk' : 'hugeGrin'; }
        else if (n === 'pickle') { pose = rd ? { ...READY, head: [0.1, 0, 0] } : { armL: [-0.6, 0, -0.5], armR: [-0.6, 0, 0.5], bob: b * 0.4, head: [0, Math.sin(T * 3) * 0.3, 0] }; face = rd ? 'shut' : 'worried'; y = Math.sin(T * 61) * 0.03; }
        else if (n === 'grape') { pose = rd ? READY : { armR: [-2.9, 0, -0.2], armL: [0, 0, 0.06], bob: b }; face = rd ? 'determined' : 'smile'; }
        else if (n === 'tango') { pose = rd ? READY : { bob: Math.abs(Math.sin(T * 6)) * 0.5, armL: [-2.4, 0, -0.4], armR: [-2.4, 0, 0.4] }; face = rd ? 'determined' : 'laugh'; }
        else { pose = rd ? READY : { armL: [-1.2, 0, 0.3], armR: [-1.2, 0, -0.3], lean: 0.1, bob: b }; face = rd ? 'determined' : 'smile'; }
      }
      // --- Pickle: runs with his eyes shut, arms out in front ---
      if (n === 'pickle' && shut(T) && T > TG + 0.6 && !pose.armL) pose = { ...pose, armL: [-1.45, 0, 0.12], armR: [-1.45, 0, -0.12] };
      if (n === 'pickle' && T > 34.3 && T < TJ) { pose = { walk: x * 1.6, walkAmp: 0.55, armL: [-1.5, 0, 0.1], armR: [-1.5, 0, -0.1], lean: 0.05, head: [0.1, 0.15 * Math.sin(T * 2), 0] }; }
      if (n === 'pickle' && T >= TOP && T < TJ) { face = T < TOP + 0.35 ? 'shock' : 'stareYell'; pose = { ...pose, armL: [-0.4, 0, -0.6], armR: [-0.4, 0, 0.6] }; }
      // --- the eliminations ---
      if (n === 'splash' && T >= TS) {
        const t = T - TS, a = spinA(1, TS), dir = [-Math.sin(a), Math.cos(a)];
        x = 62 + dir[0] * 18 * t; z = LANES[2] + dir[1] * 18 * t; y = 1.2 + 5 * t - 18.5 * t * t; tumble = [t * 7, t * 2, t * 5]; face = 'shock';
        pose = { armL: [-2.6, 0, -1.0], armR: [-2.6, 0, 1.0], legL: [-0.8, 0, -0.3], legR: [0.6, 0, 0.3] }; hide = T > TSS + 0.08;
      }
      if (n === 'tango' && T >= TT2) {
        const t = T - TT2, d = TTS - TT2, k = clamp(t / d);
        x = lerp(JX[1], 97, k); z = lerp(LANES[5], 15.5, k); y = lerp(JTOP, RIVER, k) + 4 * 15 * k * (1 - k);
        face = k < 0.45 ? 'hugeGrin' : 'panic'; pose = { armL: [-2.8, 0, -0.6], armR: [-2.8, 0, 0.6], legL: [-0.5, 0, 0], legR: [0.3, 0, 0], lean: -0.2 };
        if (k > 0.5) tumble = [0, 0, Math.sin((k - 0.5) * 12) * 0.4]; hide = T > TTS + 0.08;
      }
      if (n === 'blaze' && T >= TBZ) {
        const o = donut(2, T), a = o.a - donut(2, TBZ).a, hh = 1.55;
        x = o.x + hh * Math.sin(a); y = o.y + DR - hh * Math.cos(a); z = o.z; ry = Math.PI; face = T < TBZ + 0.3 ? 'shock' : 'dizzy';
        pose = { armL: [-2.9, 0, -1.1], armR: [-2.9, 0, 1.1], legL: [-0.4, 0, -0.5], legR: [0.4, 0, 0.5] }; tumble = [o.tilt, 0, -a]; hide = o.y < RIVER - 1.5;
      }
      if (n === 'sunny' && T >= TSU) {
        const t = T - TSU; x = 148 + 2 * t; z = LANES[3] - 22 * t; y = 1.2 + 6 * t - 14 * t * t; tumble = [-t * 6, t * 2, t * 4]; face = 'stareYell';
        pose = { armL: [-2.8, 0, -0.9], armR: [-2.8, 0, 0.9], legL: [-0.6, 0, -0.3], legR: [0.5, 0, 0.3] }; hide = T > TSUS + 0.08;
      }
      if (n === 'grape' && T >= 44.4 && T < TBK) { face = 'worried'; pose = { armL: [-0.6, 0, -0.9], armR: [-0.6, 0, 0.9], bob: 0 }; ry = PI2 + 0.3; }
      if (n === 'grape' && T >= TBK) {
        const t = T - TBK; x = 168.6 + 0.6 * t; z = 0.2; y = -7.84 * t * t; tumble = [0, 0, -t * 1.4]; face = 'panic';
        pose = { armL: [-2.9, 0, -0.6 - 0.3 * Math.sin(T * 18)], armR: [-2.9, 0, 0.6 + 0.3 * Math.sin(T * 18)], legL: [-0.5 * Math.sin(T * 16), 0, 0], legR: [0.5 * Math.sin(T * 16), 0, 0] }; hide = T > TGS + 0.08;
      }
      if (n === 'pickle' && T >= TJ) {
        const t = T - TJ, k = clamp(t / (TL_ - TJ));
        x = lerp(165.8, FINISH + 2.6, k); z = lerp(-0.2, 0, k); y = 6.5 * 4 * k * (1 - k); face = 'stareYell';
        pose = { armL: [-2.7, 0, -0.5], armR: [-2.7, 0, 0.5], legL: [-1.0 + 0.6 * k, 0, 0], legR: [0.5, 0, 0], lean: 0.35 };
        if (T >= TL_) { const s2 = T - TL_; y = 0; x = FINISH + 2.6 + 1.2 * easeOut(clamp(s2 / 0.4)); face = 'hugeGrin'; pose = { armL: [-2.9, 0, -0.7], armR: [-2.9, 0, 0.7], bob: Math.abs(Math.sin(s2 * 7)) * 0.4 * Math.exp(-s2 * 0.6) }; }
      }
      if (hide) { c.root.visible = false; pos[n] = [x, y, z]; continue; }
      S.put(c, x, y, z, ry, pose || {}, face);
      if (tumble) { c.root.rotation.x += tumble[0]; c.root.rotation.y += tumble[1]; c.root.rotation.z += tumble[2]; }
      pos[n] = [x, y, z];
    }
    // Sunny's crown from last race: on her head; at BOOM it flies off and drops into the chocolate
    if (T < TSU) { if (S.chars.sunny.root.visible) { const h = headOf(S, 'sunny'); S.crownS.visible = true; S.crownS.position.set(h[0], h[1] + 0.85, h[2]); S.crownS.rotation.set(0, 0, 0); } }
    else { const t = T - TSU, yy = 4.2 + 9 * t - 9.8 * t * t; if (yy > RIVER - 0.5) { S.crownS.visible = true; S.crownS.position.set(149 + 1.5 * t, yy, LANES[3] - 9 * t); S.crownS.rotation.set(t * 5, t * 7, t * 3); } }
    // chocolate splashes
    let slot = 0; for (const n in LAND) { const [ts, lx, lz] = LAND[n]; if (T < ts || T > ts + 2.2 || slot > 1) continue; S.choc(slot++, [lx, RIVER, lz], (T - ts) / 1.0, 1.1); }
    // ...and a moment later the racer pops back up, head and shoulders out of the chocolate, dizzy, waving
    for (const n in LAND) {
      const [ts, lx, lz, ry] = LAND[n], t = T - ts - 0.6; if (t < 0 || t > 9 || (opt.only && !opt.only.includes(n))) continue;
      const c = S.chars[n], k = easeOut(clamp(t / 0.45));
      S.put(c, lx, RIVER - 4.2 + 2.2 * k + 0.08 * Math.sin(T * 3 + ts), lz, ry, { armL: [-2.9, 0, -0.4 - 0.3 * Math.sin(T * 7)], armR: [-2.9, 0, 0.4 + 0.3 * Math.sin(T * 7 + 1)] }, 'dizzy');
    }
    return pos;
  };
  const tagsFor = (S, C, list) => {
    N.tags = []; C.updateMatrixWorld(true);
    for (const n of list) { const c = S.chars[n]; if (!c.root.visible) continue; c.head.updateWorldMatrix(true, false); const v = c.head.localToWorld(new THREE.Vector3(0, 2.3, 0)).project(C);
      if (v.z < 1) N.tags.push({ n, x: (v.x + 1) / 2, y: (1 - v.y) / 2 }); }
  };
  const headOf = (S, n) => { const c = S.chars[n]; c.head.updateWorldMatrix(true, false); const v = c.head.localToWorld(new THREE.Vector3(0, 0.6, 0.2)); return [v.x, v.y, v.z]; };

  // ===== THE HOOK =====
  // 1. the lineup, all six with their name tags (Sunny in last race's crown): "Pick your racer!"
  add(0, DAY, (T, t, u, S, C) => {
    S.sunAt(14, 0, 0.8); race(S, T);
    cam(C, T, u, [15.6, 9.6, -15.6], [15.0, 9.2, -14.8], [5.0, 1.3, -0.2], [5.0, 1.3, -0.4], 46, 0.02);
    tagsFor(S, C, ORDER);
  }, { title: true, tags: true });
  // 2. "One candy obby.": the whole course over the chocolate river
  add(w('h2', 2) - 0.12, DAY, (T, t, u, S, C) => {
    S.sunAt(100, 0, 2.2); race(S, T);
    cam(C, T, u, [-16, 30, 34], [-4, 33, 38], [70, -4, -4], [90, -4, -6], 52, 0.0);
  }, { title: true });
  // 3. "Fall in the chocolate river and you're out!": low over the chocolate; a gumball plops in
  const TPL = w('h2', 12) - 0.05;
  add(w('h2', 5) - 0.12, DAY, (T, t, u, S, C) => {
    S.sunAt(60, -14, 1.4); race(S, T);
    const tb = T - (TPL - 0.75); if (tb > 0 && tb < 0.76) { const k = tb / 0.75; S.gumAt(3, [lerp(70, 64, k), lerp(14, RIVER, k * k), lerp(-4, -16, k)]); }
    if (T > TPL) S.choc(0, [64, RIVER, -16], (T - TPL) / 0.9, 1.0);
    cam(C, T, u, [46, RIVER + 2.2, -34], [50, RIVER + 2.6, -31], [62, RIVER + 4, -10], [64, RIVER + 3.5, -14], 50, 0.02);
  }, { title: true });

  // ===== THE RACE =====
  // 4. "Three, two, one, GO!"
  add(ls('c1') - 0.15, DAY, (T, t, u, S, C) => {
    S.sunAt(18, 0, 0.8); race(S, T);
    const k = smooth(TG, TG + 0.5, T);
    cam(C, T, u, [25, 3.4, -12.5], [27, 3.6, -11.5], [8, 3.4, 1.0], [12, 2.6, 0.5], 44, 0.02 + 0.08 * k * (1 - smooth(TG + 0.4, TG + 1, T)));
    if (T < TG + 0.3) tagsFor(S, C, ORDER);
  }, { count: true, hud: true });
  // 5. "Pickle is so nervous, he's running with his eyes closed!": in front of Pickle, tracking back
  add(w('c2', 0) - 0.15, DAY, (T, t, u, S, C) => {
    const p = race(S, T).pickle; S.sunAt(p[0], 0, 0.8);
    cam(C, T, u, [p[0] + 7.6, 3.0, p[2] - 3.8], [p[0] + 6.6, 2.8, p[2] - 3.2], [p[0], 2.1, p[2]], null, 40, 0.03);
  }, { hud: true, label: ['😣 EYES CLOSED!', () => w('c2', 8), '#3ccf4e'] });
  // 6. "Lollipop spinners!": the spinners sweeping, the pack hopping
  add(ls('c3') - 0.1, DAY, (T, t, u, S, C) => {
    S.sunAt(56, 0, 1.0); race(S, T);
    cam(C, T, u, [40, 9.5, -18], [42, 9.0, -17], [56, 1.0, 0], [58, 1.0, 0], 46, 0.02);
  }, { hud: true });
  // 7. "Splash, watch out!": Splash, with spinner 2's arm coming round
  add(w('c3', 2) - 0.15, DAY, (T, t, u, S, C) => {
    const p = race(S, T).splash; S.sunAt(p[0], 0, 0.8);
    cam(C, T, u, [p[0] - 5.5, 4.0, p[2] - 9.5], [p[0] - 4.0, 3.6, p[2] - 9.0], [p[0] + 2, 1.6, p[2]], [p[0] + 2.5, 1.4, p[2]], 44, 0.02);
  }, { hud: true });
  // 8. "Swept right into the chocolate!": the arm hits; Splash flies off into the river
  add(TS - 0.05, DAY, (T, t, u, S, C) => {
    S.sunAt(64, -8, 1.0); const p = race(S, T).splash;
    const k = clamp((T - TS) / 0.35); S.burst([62.2, 2.0, LANES[2] + 0.2], 4 + 3 * k, (1 - k) * 1.2, T * 3);
    const look = lerpV([62, 2.0, LANES[2]], [65, RIVER + 1.5, -15], ease(clamp((T - TS) / 0.8)));
    cam(C, T, u, [54, 7.0, -17], [55, 5.5, -20], look, null, 46, 0.02 + 0.22 * (1 - k) * (T > TS ? 1 : 0));
  }, { hud: true, out: ['splash', () => OUTT.splash] });
  // 9. "Wobbly jelly!": side view of the jelly, everyone bouncing
  add(ls('c4') - 0.1, DAY, (T, t, u, S, C) => {
    S.sunAt(94, 0, 1.0); race(S, T);
    cam(C, T, u, [84, 6.0, -24], [90, 6.5, -24], [88, 2.0, 0], [94, 2.4, 0], 46, 0.02);
  }, { hud: true });
  // 10. "...and bounces...": low, looking up as Tango goes up and up
  add(w('c4', 4) - 0.15, DAY, (T, t, u, S, C) => {
    S.sunAt(JX[1], 6, 1.2); const p = race(S, T).tango;
    cam(C, T, u, [JX[1] + 8, 2.4, 17], [JX[1] + 9, 2.0, 18], [p[0], p[1] * 0.85 + 1.0, p[2]], null, 56, 0.02);
  }, { hud: true });
  // 11. "...and SPLASH!": Tango drops into the chocolate
  add(w('c4', 7) - 0.45, DAY, (T, t, u, S, C) => {
    S.sunAt(96, 12, 1.2); const p = race(S, T).tango;
    const look = T < TTS ? [p[0], p[1] + 1, p[2]] : [97, RIVER + 1, 15.5];
    cam(C, T, u, [86, 6, 30], [87, 4.5, 29], look, null, 46, 0.02 + (T > TTS ? 0.15 * Math.exp(-(T - TTS) * 4) : 0));
  }, { hud: true, out: ['tango', () => OUTT.tango] });
  // 12. "Giant donuts rolling down!": low at the start of the donut run, the donuts rolling at us, the pack in front
  add(ls('c5') - 0.1, DAY, (T, t, u, S, C) => {
    S.sunAt(124, 0, 1.0); race(S, T);
    cam(C, T, u, [103, 7.0, -4.5], [105, 7.2, -4.0], [132, 2.5, 0], [132, 2.2, 0], 46, 0.02);
  }, { hud: true });
  // 13. "Blaze gets stuck in one!": from the side, Blaze runs right into the donut's hole
  add(w('c5', 4) - 0.15, DAY, (T, t, u, S, C) => {
    S.sunAt(120, -6, 1.0); const p = race(S, T).blaze;
    cam(C, T, u, [118, 4.0, -24], [119, 4.2, -23], [122, 3.4, LANES[0]], [121, 3.6, LANES[0]], 40, 0.02);
  }, { hud: true });
  // 14. "He's rolling away!": the donut veers off the edge with Blaze inside and drops into the chocolate
  add(w('c5', 9) - 0.12, DAY, (T, t, u, S, C) => {
    S.sunAt(116, -10, 1.2); const p = race(S, T).blaze; const o = donut(2, T);
    cam(C, T, u, [126, 6.5, -31], [125, 5.5, -32], [o.x, Math.max(o.y + 3, RIVER + 2), o.z], null, 44, 0.02 + (T > TBS ? 0.15 * Math.exp(-(T - TBS) * 4) : 0));
  }, { hud: true, out: ['blaze', () => OUTT.blaze] });
  // 15. "The gumball cannon!": the giant gumball machine, it fires across the course
  add(ls('c6') - 0.1, DAY, (T, t, u, S, C) => {
    S.sunAt(CAN[0], 8, 1.0); race(S, T);
    cam(C, T, u, [CAN[0] + 7, 6.5, -7], [CAN[0] + 6, 6.0, -6], [CAN[0], 5.0, CAN[1]], [CAN[0], 4.4, CAN[1]], 46, 0.02 + (T > F[0] ? 0.14 * Math.exp(-(T - F[0]) * 5) : 0));
  }, { hud: true });
  // 16. "Last winner Sunny...": Sunny running in her crown; the cannon behind her
  add(w('c6', 3) - 0.1, DAY, (T, t, u, S, C) => {
    const p = race(S, T).sunny; S.sunAt(p[0], 0, 0.9);
    cam(C, T, u, [p[0] + 6.5, 2.8, p[2] - 8.5], [p[0] + 5.5, 2.6, p[2] - 8.0], [p[0], 2.2, p[2] + 2], null, 42, 0.03);
  }, { hud: true });
  // 17. "BOOM!": the gumball hits Sunny; she flies off, her crown flies, splash
  add(TSU - 0.25, DAY, (T, t, u, S, C) => {
    S.sunAt(148, -8, 1.2); const p = race(S, T).sunny;
    const k = clamp((T - TSU) / 0.35); if (T > TSU) S.burst([148, 2.2, LANES[3] + 0.6], 4 + 3 * k, (1 - k) * 1.2, T * 3);
    const look = T < TSU ? [148, 2.2, 3] : lerpV([148, 2.2, 1], [p[0], Math.max(p[1] + 1, RIVER + 1), p[2]], ease(clamp((T - TSU) / 0.9)));
    cam(C, T, u, [145.5, 7.5, 17.5], [145.5, 7.8, 18.5], look, null, 46, 0.02 + (T > TSU ? 0.25 * (1 - k) : 0));
  }, { hud: true, out: ['sunny', () => OUTT.sunny] });
  // 18. "And Pickle still has his eyes closed...": sleepwalking between the gumballs, untouched
  add(ls('c7') - 0.1, DAY, (T, t, u, S, C) => {
    const p = race(S, T).pickle; S.sunAt(p[0], 0, 0.9);
    cam(C, T, u, [p[0] + 8.5, 3.0, p[2] - 5.5], [p[0] + 7.5, 2.8, p[2] - 5.0], [p[0], 2.0, p[2] + 0.5], null, 44, 0.02);
  }, { hud: true, label: ['😴 STILL EYES CLOSED', () => w('c7', 5), '#3ccf4e'], label2: ['🤯 NOT ONE HIT!', () => w('c7', 9), '#ffd34d'] });
  // 19. "Grape and Pickle on the candy cane bridge! It's cracking!"
  add(ls('c8') - 0.1, DAY, (T, t, u, S, C) => {
    S.sunAt(BRM, 0, 0.9); race(S, T);
    const sh = 0.02 + 0.1 * smooth(TCR - 0.05, TCR + 0.1, T);
    cam(C, T, u, [153.5, 9, -12], [155, 8.5, -11.5], [163, 0.6, 0], [165.5, 0.4, 0], 46, sh);
  }, { hud: true });
  // 20. "Pickle opens his eyes...": close on his face
  add(w('c9', 0) - 0.15, DAY, (T, t, u, S, C) => {
    const p = race(S, T).pickle; S.sunAt(p[0], 0, 0.6); const h = headOf(S, 'pickle');
    cam(C, T, u, [h[0] + 4.0, h[1] + 0.2, h[2] - 1.2], [h[0] + 3.0, h[1] + 0.1, h[2] - 0.9], [h[0], h[1] - 0.2, h[2]], null, 38, 0.02 + 0.04 * smooth(TOP, TOP + 0.2, T));
  }, { hud: true });
  // 21. "...and JUMPS!": the bridge breaks, Grape drops, Pickle leaps over him to the finish
  add(TJ - 0.25, DAY, (T, t, u, S, C) => {
    S.sunAt(172, 0, 1.2); race(S, T);
    cam(C, T, u, [170, 6.5, -27], [174, 6.0, -27], [168.5, 1.5, 0], [178, 2.5, 0], 54, 0.03);
  }, { hud: true, label: ['😱 EYES OPEN!', () => TJ - 0.25, '#ffffff'] });
  // 22. "PICKLE WINS!": he lands past the line, arms up, confetti
  add(TW - 0.2, DAY, (T, t, u, S, C) => {
    S.sunAt(FINISH, 0, 0.8); race(S, T); const h = headOf(S, 'pickle');
    S.confetti([FINISH + 4, 9, 0], T - TW + 0.1);
    cam(C, T, u, [FINISH + 11, 2.8, -4.5], [FINISH + 13, 3.4, -5.5], [FINISH + 3.8, 2.3, 0], null, 42, 0.02);
  }, { win: true });
  // 23. the podium: the crown lands on Pickle; Grape second, Sunny third; the others cheering; the board
  add(TPOD, DAY, (T, t, u, S, C, fx) => {
    S.sunAt(POD, 0, 0.8); S.riverFlow(T);
    const k = smooth(TPOD + 0.2, w('c10', 7) + 0.1, T), hop = Math.abs(Math.sin(T * 5)) * 0.25;
    const top = S.podTop;
    S.put(S.chars.pickle, top[1][0], top[1][1] + hop, top[1][2], -PI2, { armL: [-2.8, 0, -0.6], armR: [-2.8, 0, 0.6] }, 'hugeGrin');
    S.put(S.chars.grape, top[2][0], top[2][1], top[2][2], -PI2 + 0.25, { armR: [-1.8, 0, 0.4] }, 'smile');
    S.put(S.chars.sunny, top[3][0], top[3][1], top[3][2], -PI2 - 0.25, { armL: [-2.6, 0, -0.5], armR: [-0.3, 0, 0.3] }, 'smirk');
    S.cushion.visible = true;
    const hs = headOf(S, 'pickle');
    S.crown.position.set(lerp(POD, hs[0], k), lerp(4.35, hs[1] + 0.8, k) + 1.2 * Math.sin(Math.PI * k), lerp(0, hs[2] - 0.15, k)); S.crown.rotation.y = T * (1 - k) * 2;
    S.confetti([POD, 9, 0], T - w('c10', 7));
    S.put(S.chars.blaze, POD - 6.5, 0, -3.4, PI2 - 0.4, { armL: [-2.6, 0, -0.4 - 0.2 * Math.sin(T * 9)], armR: [-2.6, 0, 0.4 + 0.2 * Math.sin(T * 9)] }, 'dizzy');
    S.put(S.chars.tango, POD - 6.5, 0, 3.4, PI2 + 0.4, { armL: [-2.6, 0, -0.5], armR: [-2.6, 0, 0.5], bob: Math.abs(Math.sin(T * 6)) * 0.3 }, 'laugh');
    S.put(S.chars.splash, POD - 5.5, 0, -5.6, PI2 - 0.3, { armR: [-2.8, 0, 0.3 + 0.3 * Math.sin(T * 8)] }, 'happy');
    const ly = lerp(3.8, 7.6, smooth(N.c11 - 0.3, N.c11 + 0.5, T));
    cam(C, T, u, [POD - 19, 6.0, 1.2], [POD - 23, 6.8, 0.6], [POD, ly, 0], null, 44, 0.01);
    fx.fade = 0.4 * smooth(END - 0.2, END + 0.6, T);
  }, { podium: true, card: true });

  Object.assign(N, { TG, TW, TPOD, END, OUT: OUTT, RANK, count: [[w('c1', 0), '3'], [w('c1', 1), '2'], [w('c1', 2), '1'], [TG, 'GO!']], c11: ls('c11') });
  return { shots };
}

// ================= 2D: the title, name tags, the racer bar, OUT stamps, the countdown, labels, the win, the board =================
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
  if (!N.TG || T < N.TG - 1.6 || T >= N.TW - 0.2) return;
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
function grain(ctx, W, H, T) {
  const r = rng(Math.floor(T * 30) + 7);
  ctx.save();
  for (let i = 0; i < 900; i++) { const v = r() < 0.5 ? 0 : 255; ctx.fillStyle = `rgba(${v},${v},${v},${0.03 + r() * 0.04})`; ctx.fillRect(r() * W, r() * H, 1 + r() * 2.2, 1 + r() * 2.2); }
  ctx.restore();
}
function board(ctx, W, H, T) {
  const t0 = N.c11 - 0.1; if (T < t0) return;
  const a = clamp((T - t0) / 0.35);
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(40,14,30,0.8)'; ctx.beginPath(); ctx.roundRect(W * 0.08, H * 0.05, W * 0.84, H * 0.47, 40); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#ff8ac8'; ctx.stroke();
  outlined(ctx, '🍭 FINAL RESULTS', W / 2, H * 0.09, 70, '#ffd34d', W * 0.76);
  N.RANK.forEach((n, i) => {
    const k = clamp((T - t0 - 0.15 - i * 0.12) / 0.25); if (k <= 0) return;
    const y = H * (0.145 + i * 0.058), x0 = W * 0.14, x1 = W * 0.86;
    ctx.save(); ctx.globalAlpha = a * k; ctx.translate((1 - easeOut(k)) * W * 0.3, 0);
    ctx.fillStyle = HEX(COLORS[n]); ctx.beginPath(); ctx.roundRect(x0, y - 44, x1 - x0, 88, 44); ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.stroke();
    ctx.textAlign = 'left'; outlined(ctx, `${i + 1}`, x0 + 34, y + 4, 62, '#ffffff', 80);
    outlined(ctx, NAMES[n] + (i === 0 ? ' 👑' : ''), x0 + 120, y + 4, 60, '#ffffff', W * 0.42);
    ctx.textAlign = 'right'; const why = ['WINNER', 'SO CLOSE', 'GUMBALLED', "DONUT'D", 'JELLY FAIL', 'SWEPT'][i];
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
    outlined(ctx, 'PICK YOUR', 0, -50, 96, '#ffffff', W * 0.86); outlined(ctx, 'RACER! 🍭', 0, 56, 120, '#ff8ac8', W * 0.9);
    ctx.restore();
    if (T > 2.1) pill(ctx, W / 2, H * 0.22, '💬 COMMENT WHO YOU PICKED', 'rgba(40,14,30,0.8)', '#ffffff', 36, clamp((T - 2.1) / 0.3));
  }
  if (x.tags) N.tags.forEach((g) => pill(ctx, g.x * W, g.y * H, NAMES[g.n] + (g.n === 'sunny' ? ' 👑' : ''), HEX(COLORS[g.n]), '#ffffff', 34));
  if (x.hud) hud(ctx, W, H, T);
  if (x.count) countdown(ctx, W, H, T);
  if (x.out) stamp(ctx, W, H, T, x.out[0], x.out[1]());
  for (const L of [x.label, x.label2]) if (L && T >= L[1]() && !(x.label2 && L === x.label && T >= x.label2[1]())) pill(ctx, W / 2, H * 0.22, L[0], 'rgba(40,14,30,0.82)', L[2], 46, clamp((T - L[1]()) / 0.15));
  if (x.win) {
    const k = clamp((T - N.TW) / 0.22), s = 1 + 0.9 * (1 - easeOut(k));
    ctx.save(); ctx.globalAlpha = k; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.translate(W / 2, H * 0.14); ctx.scale(s, s);
    ctx.shadowColor = '#3ccf4e'; ctx.shadowBlur = 40; outlined(ctx, '👑 PICKLE WINS!', 0, 0, 110, '#7aff6a', W * 0.9); ctx.restore();
    if (T > N.TW + 0.3) pill(ctx, W / 2, H * 0.22, 'WITH HIS EYES CLOSED! 😂', 'rgba(40,14,30,0.8)', '#ffffff', 40, clamp((T - N.TW - 0.3) / 0.2));
  }
  if (x.podium && T < N.c11 - 0.1) { const a = clamp((T - N.TPOD) / 0.3); pill(ctx, W / 2, H * 0.1, '👑 PICKLE WINS THE CROWN!', HEX(COLORS.pickle), '#1e1e2a', 44, a); }
  if (x.card) board(ctx, W, H, T);
  grain(ctx, W, H, T);
}
