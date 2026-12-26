// Shot list for "You Pick What Happens #3: A jellyfish stings Kai" (the cartoon version, in our bright blocky style).
// The hook: Kai splashing knee-deep in a sunny sea, laughing; a cute jellyfish drifts by his leg and ZAP (in the first
// second); a close-up of the zap on his shin ("zapped his leg!"); OW: he hops, holding his leg. The reveal: the
// jellyfish, which didn't even mean to (an "oops" face). Fact 1: NO BRAIN (a brain with a cross); down its tentacles
// into a cutaway: a giant tentacle covered in tiny harpoon capsules, one capsule with its coiled spring, a slice of
// skin touches its trigger and it FIRES; a chain of them firing, "< 1/1,000,000 SECOND". Fact 2: on the towel, a
// magnifier on his shin: tiny capsules still stuck there, LOADED, ready to fire again. Good news: MOST ARE MILD (happy
// jellies bobbing); stings, goes red, fades (on his shin). But right now it really hurts (teary Kai). THE CHOICE: A, Kai
// lifts his water bottle (red card A); B, Kai kneels at the water's edge cupping sea water (blue card B). THE VOTE:
// COMMENT A or B; Kai shrugs at us between his towel and the sea, the jellyfish bobbing by. Nothing shows which answer
// is right (Part 2).
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeBeach, sandH, seaY, SEA_KAI, TOWEL, SIT, SIT_Y, BOTTLE, KNEEL, SHORE_KAI, LY, LAB, BIG } from './sets.js';

export const makers = { beach: () => makeBeach() };
export const captionStyle = { size: 96, weight: 900, stroke: 0.16, shadow: 0.5, y: 0.72, color: '#ffffff' };
export const style = { roblox: true };

const EXTRA = [];
const PROJ = {};
let OPT = [], END = 0, TLW = [];
const PI = Math.PI;

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s, le = (id) => line(id).e;
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
  const wt = (id, word, n = 0) => { const ws = line(id).words; for (const x of ws) if (norm(x.w) === word && n-- === 0) return x.s; throw new Error(`no word ${word} in ${id}`); };
  const shots = [];
  const add = (start, fx, run, x2 = null) => { EXTRA[shots.length] = x2; shots.push({ start, set: 'beach', fx, run }); };
  const cam = (C, T, u, a, b, la, lb, fov = 40, shake = 0.01, e = ease) => {
    const k = e(clamp(u)); const p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    C.position.set(p[0] + noise1(T * 0.9, 1) * shake, p[1] + noise1(T * 0.8, 2) * shake, p[2] + noise1(T * 0.7, 3) * shake);
    C.up.set(0, 1, 0); C.lookAt(l[0] + noise1(T * 0.6, 4) * shake * 0.6, l[1] + noise1(T * 0.5, 5) * shake * 0.6, l[2]);
    C.fov = fov; C.near = 0.05; C.far = 6000; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
  };
  const hit = (T, t0, d = 0.35, a = 0.06) => (T > t0 && T < t0 + d ? a * (1 - (T - t0) / d) : 0);
  const V = new THREE.Vector3();
  const proj = (C, p) => { V.set(p[0], p[1], p[2]).project(C); return [(V.x * 0.5 + 0.5) * 1080, (-V.y * 0.5 + 0.5) * 1920]; };
  const arr = (v) => [v.x, v.y, v.z];
  const camPos = (C) => [C.position.x, C.position.y, C.position.z];

  const SUN = { exposure: 1.04, bloom: [0.32, 0.5, 0.88], vignette: 0.16, sat: 1.15 };
  const LABFX = { exposure: 1.02, bloom: [0.4, 0.5, 0.84], vignette: 0.25, sat: 1.12 };
  const TENSE = { exposure: 1.0, bloom: [0.3, 0.5, 0.86], vignette: 0.42, sat: 1.04 };
  const flash = (fx, T, t0, a = 0.35, d = 0.22) => { if (T > t0 && T < t0 + d) fx.flash = Math.max(fx.flash || 0, a * (1 - (T - t0) / d)); };

  // ---------- staging ----------
  const kx = SEA_KAI[0], kz = SEA_KAI[1], ky = sandH(kz);
  const JB = -0.15;                                    // the jellyfish's bell sits on the water (its face just above it)
  const seaKai = (S, pose = {}, face = 'laugh', y = 0, ry = 0) => S.put(S.kai, kx, kz, ry, pose, face, ky + y);
  const sitY = sandH(SIT[1]) + 0.03 + SIT_Y;
  // sitting on the towel facing +x; HOLD: both hands down by his stung right shin
  const HOLD_L = [-0.95, 0, -0.32], HOLD_R = [-1.05, 0, 0.1];
  const sitKai = (S, pose = {}, face = 'worried') => S.put(S.kai, SIT[0], SIT[1], PI / 2, { sit: true, armL: HOLD_L, armR: HOLD_R, lean: 0.22, head: [0.3, 0, 0], ...pose }, face, sitY);
  // the jellyfish; trail is given in the world ([x, z]) and turned into its own frame; ry 'cam' turns it to the camera
  const JHOME = [kx + 1.9, JB, kz + 3.0];
  const jellyAt = (S, T, p = JHOME, o = {}, face = 'happy', ry = 0, j = S.jelly) => {
    const q = [p[0] + Math.sin(T * 0.8) * 0.05, p[1] + seaY(p[0], p[2], T) * 0.8 + Math.sin(T * 2.6) * 0.035, p[2]];
    j.at(q, ry); j.root.scale.setScalar(o.scale ?? j.s);
    const tw = o.trail || [-0.75, 0.25], c = Math.cos(ry), s = Math.sin(ry);
    j.pose(T, { droop: 0.18, len: 2.4, ...o, trail: [tw[0] * c - tw[1] * s, tw[0] * s + tw[1] * c] }); j.setFace(face); return j;
  };
  const toward = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
  const rings = (S, T) => {
    S.kai.root.updateMatrixWorld(true);
    [S.kai.hipL, S.kai.hipR].forEach((h, i) => { const p = h.getWorldPosition(new THREE.Vector3()); const r = S.rings[i]; r.visible = true;
      r.position.set(p.x, seaY(p.x, p.z, T) + 0.03, p.z + 0.02); const k = 1 + 0.08 * Math.sin(T * 4 + i * 2); r.scale.set(k, k, k); r.material.opacity = 0.6 + 0.2 * Math.sin(T * 3 + i); });
  };
  const weltLv = (S, k) => { S.kai.weltMat.opacity = clamp(k); };
  const bits = (S, on) => S.kai.bits.forEach((b) => { b.visible = on; });

  // ---------- key times ----------
  const ZAP0 = 0.55;
  const tWhen = wt('h01', 'when'), tZapped = wt('h01', 'zapped'), tOw = wt('h01', 'ow');
  const tThat = ls('l01'), tJelly = wt('l01', 'jellyfish'), tAnd1 = wt('l01', 'and'), tMean = wt('l01', 'mean');
  const tJ2 = ls('l02'), tBrains = wt('l02', 'brains'), tTheir = wt('l02', 'their'), tTent = wt('l02', 'tentacles'), tThousands = wt('l02', 'thousands');
  const tHarp = wt('l02', 'harpoons'), tCoiled = wt('l02', 'coiled'), tSprings = wt('l02', 'springs'), tTouch = wt('l02', 'touch'), tOne = wt('l02', 'one');
  const tFire = wt('l02', 'fire'), tIn2 = wt('l02', 'in', 1), tLess = wt('l02', 'less');
  const tAndS = ls('l03'), tSneaky = wt('l03', 'sneaky'), tLots = wt('l03', 'lots'), tStill = wt('l03', 'still'), tStuck = wt('l03', 'stuck');
  const tLoaded = wt('l03', 'loaded'), tReady = wt('l03', 'ready');
  const tGood = ls('l04'), tMost = wt('l04', 'most'), tMild = wt('l04', 'mild'), tIt = wt('l04', 'it'), tStings = wt('l04', 'stings'), tRed = wt('l04', 'red'), tFades = wt('l04', 'fades');
  const tBut = ls('l05'), tR1 = wt('l05', 'really'), tR2 = wt('l05', 'really', 1);
  const tSo = ls('l06'), tA = wt('l06', 'a'), tB = wt('l06', 'b');
  const tVote = ls('l07'), tComment = wt('l07', 'comment');
  END = le('l07') + 0.25;

  // the option words (A: and B:, and A, B in the vote line) are drawn by the overlay, uppercase, in red and blue
  const optW = [[line('l06').words.find((x) => x.w === 'A:'), 'A:', '#ff3b4e'], [line('l06').words.find((x) => x.w === 'B:'), 'B:', '#2f8bff'],
    [line('l07').words.find((x) => x.w === 'A'), 'A', '#ff3b4e'], [line('l07').words.find((x) => x.w === 'B'), 'B', '#2f8bff']];
  TLW = TL.lines.flatMap((l) => l.words).sort((a, b) => a.s - b.s);
  OPT = optW.map(([wd, text, color]) => { const o = { s: wd.s, e: wd.e, text, color, ref: wd }; wd.w = ''; return o; });

  // ===== 1. THE HOOK =====
  // Kai splashing in the sea, laughing; the jellyfish drifts to his leg and ZAP
  add(0, SUN, (T, t, u, S, C, fx) => {
    S.reset(kx, kz);
    const z = T > ZAP0;
    const ph = T * 2 * PI * 1.9, sL = 0.5 + 0.5 * Math.sin(ph), sR = 0.5 + 0.5 * Math.sin(ph + PI);
    const jolt = z ? easeOut(clamp((T - ZAP0) / 0.12)) : 0;
    seaKai(S, z ? { armL: [-2.5 * jolt - 0.3, 0, 0.5], armR: [-2.5 * jolt - 0.3, 0, -0.5], head: [-0.1, 0, 0], legR: [-0.25 * jolt, 0, 0] }
      : { armL: [lerp(-0.25, -1.25, sL), 0, 0.3], armR: [lerp(-0.25, -1.25, sR), 0, -0.3], head: [0.08 * Math.sin(ph), 0.1 * Math.sin(ph * 0.5), 0] },
    z ? 'shock' : 'laugh', z ? 0.12 * Math.sin(PI * clamp((T - ZAP0) / 0.35)) : 0);
    rings(S, T);
    S.kai.root.updateMatrixWorld(true);
    const hL = arr(S.handPos(S.kai, 'L')), hR = arr(S.handPos(S.kai, 'R'));
    S.sprayA([hL[0], 0.05, hL[2] + 0.4], T + 0.32, { up: 1.1, spread: 0.8, size: 1.3, dir: [0, 0.35] });
    S.sprayB([hR[0], 0.05, hR[2] + 0.4], T - 0.18, { up: 1.0, spread: 0.8, size: 1.3, dir: [0, 0.35] });
    const c = [kx + 0.9, 2.0, kz + 1.0], cp = [c[0] + 2.2, c[1] + 1.7, c[2] + 12.6];
    jellyAt(S, T, [JHOME[0] + 0.5 * (1 - smooth(-0.2, ZAP0, T)), JB, JHOME[2]], { trail: [-0.75, -0.75], droop: 0.1, scale: 1.45 }, z ? 'shock' : 'happy', toward(JHOME, cp) * 0.7);
    const sp = arr(S.shin(S.kai, 0.3, 0.2, 0.05));
    if (z) { weltLv(S, smooth(ZAP0, ZAP0 + 0.4, T) * 0.8); flash(fx, T, ZAP0, 0.2, 0.22);
      S.zapGlow.visible = T < ZAP0 + 0.6; S.zapGlow.position.set(...sp); S.zapGlow.scale.setScalar(1.5 * (1 - clamp((T - ZAP0) / 0.6))); S.zapGlow.material.opacity = 0.65 * (1 - clamp((T - ZAP0) / 0.6)); }
    cam(C, T, u, cp, [c[0] + 1.8, c[1] + 1.5, c[2] + 11.4], c, null, 40, 0.008 + hit(T, ZAP0, 0.45, 0.09));
    PROJ.zap = proj(C, sp);
  }, { chip: true, zap: [{ t0: ZAP0, d: 0.6, size: 0.8, up: true }], stamps: [{ t0: ZAP0 + 0.02, text: 'ZAP!', y: 0.3, x: 0.7, size: 150, hold: 0.7, color: '#ffe23f', rot: 0.12 }] });
  // "when something zapped his leg!": low, close on his shin in the water, the jellyfish's tentacles on it; ZAP
  add(tWhen - 0.04, SUN, (T, t, u, S, C, fx) => {
    S.reset(kx, kz);
    seaKai(S, { armL: [-2.2, 0, 0.5], armR: [-2.2, 0, -0.5], legR: [-0.12, 0, 0] }, 'shock');
    rings(S, T); weltLv(S, 0.85);
    const sp = arr(S.shin(S.kai, 0.3, 0.05, 0.05));
    const c = [sp[0] + 0.8, 0.15, sp[2] + 0.9], cp = [c[0] + 2.0, c[1] + 1.55, c[2] + 4.4];
    const jp = [sp[0] + 1.25, JB, sp[2] + 1.05];
    jellyAt(S, T, jp, { trail: [-0.9, -0.35], droop: 0.05, len: 1.9 }, T < tZapped + 0.4 ? 'shock' : 'oops', toward(jp, cp));
    cam(C, T, u, cp, [c[0] + 1.8, c[1] + 1.4, c[2] + 3.9], c, null, 40, 0.004 + hit(T, tZapped, 0.5, 0.08));
    flash(fx, T, tZapped, 0.2, 0.22);
    S.zapGlow.visible = true; S.zapGlow.position.set(...sp); const zz = T > tZapped ? 1 - clamp((T - tZapped) / 0.7) : 0.35 + 0.15 * Math.sin(T * 40);
    S.zapGlow.scale.setScalar(1.0 * zz + 0.3); S.zapGlow.material.opacity = 0.6 * zz;
    PROJ.zap = proj(C, sp);
  }, { zap: [{ t0: tWhen + 0.05, d: tZapped - tWhen - 0.05, size: 0.55 }, { t0: tZapped, d: 0.8, size: 1.3 }],
    stamps: [{ t0: tZapped + 0.02, text: 'ZAP!', y: 0.26, size: 190, hold: 0.8, color: '#ffe23f' }] });
  // "Ow!": he hops, holding his leg up
  add(tOw - 0.06, SUN, (T, t, u, S, C) => {
    S.reset(kx, kz);
    const hop = Math.abs(Math.sin((T - tOw) * 9)) * 0.45;
    seaKai(S, { armL: [-0.6, 0, 1.2 + 0.3 * Math.sin(T * 18)], armR: [-1.2, 0, -0.2], legR: [-1.15, 0, 0], head: [-0.15, 0.25, 0], lean: 0.12 }, 'scream', 0.25 + hop, -0.55);
    weltLv(S, 0.9);
    const lp = S.kai.hipR.getWorldPosition(new THREE.Vector3());
    S.sprayC([lp.x, 0.05, lp.z + 0.6], T - tOw + 0.15, { up: 1.2, spread: 1.0, size: 1.4 });
    const c = [kx + 0.2, 2.3, kz];
    cam(C, T, u, [c[0] + 1.6, c[1] + 1.4, c[2] + 13.4], [c[0] + 1.4, c[1] + 1.2, c[2] + 12.4], c, null, 40, 0.01 + hit(T, tOw, 0.4, 0.08));
  }, { stamps: [{ t0: tOw + 0.02, text: 'OW!', y: 0.27, x: 0.72, size: 190, hold: 0.9, color: '#ff5a6a', rot: 0.1 }] });

  // ===== 2. THE JELLYFISH =====
  const JR = [kx + 3.0, JB, kz + 1.8];              // the reveal spot, in front of Kai
  // "That was a jellyfish.": the reveal, Kai hopping away behind it
  add(tThat - 0.04, SUN, (T, t, u, S, C) => {
    S.reset(kx, kz);
    seaKai(S, { armL: [-0.5, 0, 0.6], armR: [-0.4, 0, -0.6], legR: [-0.9, 0, 0] }, 'scream', 0.3 + Math.abs(Math.sin(T * 8)) * 0.3, -0.4);
    const cp = [JR[0] - 0.9, JR[1] + 1.75, JR[2] + 6.6];
    jellyAt(S, T, JR, { trail: [-0.35, -0.7] }, T < tJelly + 0.1 ? 'happy' : 'wave', toward(JR, cp));
    cam(C, T, u, cp, [JR[0] - 0.7, JR[1] + 1.55, JR[2] + 5.6], [JR[0] - 0.3, JR[1] + 0.2, JR[2]], [JR[0] - 0.2, JR[1] + 0.15, JR[2]], 40, 0.004);
  }, { labels: [{ text: '🪼 JELLYFISH', x: 0.5, y: 0.145, t0: tJelly - 0.05, color: '#e3b8ff' }] });
  // "And it didn't even mean to.": an oops face, a little shrug
  add(tAnd1 - 0.05, SUN, (T, t, u, S, C) => {
    S.reset(kx, kz);
    const sh = Math.sin(PI * clamp((T - tMean + 0.1) / 0.6));
    const cp = [JR[0] + 0.6, JR[1] + 1.4, JR[2] + 5.2];
    jellyAt(S, T, JR, { trail: [-0.35, -0.7], shrug: sh, tilt: [0, 0.12 * Math.sin(T * 2)] }, 'oops', toward(JR, cp));
    cam(C, T, u, cp, [JR[0] + 0.5, JR[1] + 1.3, JR[2] + 4.6], [JR[0], JR[1] + 0.2, JR[2]], null, 40, 0.003);
  }, { labels: [{ text: '😅 IT DIDN\'T MEAN TO', x: 0.5, y: 0.145, t0: tAnd1 + 0.05, color: '#ffe066' }], qmarks: { t0: tMean - 0.1 } });

  // ===== 3. FACT 1: NO BRAIN, TINY HARPOONS =====
  // "Jellyfish don't have brains.": front close-up, a dopey happy face; the NO BRAIN chip
  add(tJ2 - 0.04, SUN, (T, t, u, S, C) => {
    S.reset(kx, kz);
    const cp = [JR[0] - 0.1, JR[1] + 1.0, JR[2] + 4.6];
    jellyAt(S, T, JR, { trail: [-0.3, -0.7] }, T < tBrains - 0.1 ? 'happy' : 'derp', toward(JR, cp));
    cam(C, T, u, cp, [JR[0] - 0.1, JR[1] + 0.95, JR[2] + 4.0], [JR[0], JR[1] + 0.3, JR[2]], [JR[0], JR[1] + 0.25, JR[2]], 40, 0.003);
  }, { nobrain: { t0: tBrains - 0.18 } });
  // "Their tentacles are covered in": over the jellyfish, along its tentacles streaming toward us, pushing in
  add(tTheir - 0.05, SUN, (T, t, u, S, C) => {
    S.reset(kx, kz);
    jellyAt(S, T, JR, { trail: [0.12, 1.0], droop: 0.04, len: 3.0, wave: 1.3 }, 'happy', 0.2);
    const a = [JR[0] + 1.0, JR[1] + 3.6, JR[2] + 5.6], b = [JR[0] + 0.6, JR[1] + 2.0, JR[2] + 4.7];
    cam(C, T, u, a, b, [JR[0] + 0.1, JR[1] - 0.1, JR[2] + 0.9], [JR[0] + 0.3, JR[1] - 0.25, JR[2] + 2.4], lerp(40, 35, easeIn(u)), 0.004, ease);
  }, { zoomLines: { t0: tThousands - 0.4 }, labels: [{ text: '🪼 TENTACLES', x: 0.5, y: 0.145, t0: tTent, color: '#e3b8ff' }] });
  // "thousands of tiny harpoons": the cutaway: a giant tentacle covered in capsules
  const tLab = tThousands - 0.1;
  add(tLab, LABFX, (T, t, u, S, C) => {
    S.reset(); S.labLight(LAB[0], LAB[1]);
    const c = [LAB[0] + 0.3, LY + 6.6, LAB[1]];
    cam(C, T, u, [c[0] - 2.0, c[1] + 3.2, c[2] + 20], [c[0] - 0.8, c[1] + 2.4, c[2] + 15.5], c, null, 40, 0.005);
    S.caps.forEach((cp, i) => cp.fire(0, Math.sin(T * 6 + i) * 0.12));
    S.bigTent.updateMatrixWorld(true);
    PROJ.caps = [13, 15, 17].map((i) => proj(C, arr(S.caps[i].g.localToWorld(new THREE.Vector3(0, 1.0, 0)))));
  }, { iris: { t0: tLab }, labels: [{ text: '🔍 ZOOM IN', x: 0.5, y: 0.145, t0: tLab + 0.1, until: tHarp - 0.08, color: '#ffffff' }],
    tag: { t0: tHarp - 0.05, text: 'TINY HARPOONS', key: 'caps', color: '#ffe066' } });
  // "coiled up like springs.": one capsule, big: the coiled spring inside boings
  add(tCoiled - 0.05, LABFX, (T, t, u, S, C) => {
    S.reset(); S.labLight(BIG[0], BIG[1]);
    const cp = S.bigCap, sq = T > tSprings - 0.05 ? Math.exp(-(T - tSprings + 0.05) * 5) * Math.sin((T - tSprings + 0.05) * 26) : 0;
    cp.fire(0, Math.sin(T * 5) * 0.08); cp.coil.scale.set(1 + 0.08 * sq, 1 - 0.18 * sq, 1 + 0.08 * sq);
    S.skinSlab.position.set(BIG[0], LY + 30, BIG[1]);
    const c = [BIG[0], LY + 5.0, BIG[1]];
    cam(C, T, u, [c[0] + 2.4, c[1] + 0.8, c[2] + 18.0], [c[0] + 1.4, c[1] + 0.5, c[2] + 15.6], c, null, 40, 0.004);
  }, { labels: [{ text: '🌀 COILED LIKE SPRINGS', x: 0.5, y: 0.145, t0: tCoiled + 0.05, color: '#c9a0ff' }] });
  // "Touch one... and they fire,": the skin comes down, touches the trigger hair, FIRE
  add(tTouch - 0.05, LABFX, (T, t, u, S, C, fx) => {
    S.reset(); S.labLight(BIG[0], BIG[1]);
    const cp = S.bigCap;
    const down = smooth(tTouch - 0.05, tOne + 0.1, T);
    S.skinSlab.position.set(BIG[0], LY + lerp(16, 9.9, down), BIG[1]);
    const f = clamp((T - tFire + 0.02) / 0.09);
    cp.fire(f, T > tOne && T < tFire ? 0.25 * Math.sin((T - tOne) * 40) : 0);
    flash(fx, T, tFire - 0.02, 0.2, 0.18);
    const c = [BIG[0], LY + 7.6, BIG[1]];
    cam(C, T, u, [c[0] + 1.0, c[1] + 0.6, c[2] + 23.5], [c[0] + 0.6, c[1] + 0.5, c[2] + 22.5], c, null, 40, 0.004 + hit(T, tFire, 0.4, 0.09));
  }, { labels: [{ text: '👆 TOUCH ONE...', x: 0.5, y: 0.145, t0: tTouch + 0.05, until: tFire - 0.05, color: '#ffffff' }, { text: 'SKIN', x: 0.82, y: 0.29, t0: tTouch + 0.2, color: '#ffb7a4' }],
    stamps: [{ t0: tFire, text: 'FIRE!', y: 0.42, x: 0.3, size: 170, hold: 0.7, color: '#ff6a5a', rot: -0.1 }] });
  // "in less than a millionth of a second!": a chain of capsules firing along the tentacle, and the speed label
  add(tIn2 - 0.05, LABFX, (T, t, u, S, C, fx) => {
    S.reset(); S.labLight(LAB[0], LAB[1]);
    S.caps.forEach((cp) => { const t0 = tIn2 + 0.08 + (cp.x + 15) * 0.025; cp.fire(clamp((T - t0) / 0.06)); });
    flash(fx, T, tIn2 + 0.08, 0.14, 0.22);
    const c = [LAB[0] + 0.5, LY + 8.6, LAB[1]];
    cam(C, T, u, [c[0] + 1.0, c[1] + 2.4, c[2] + 24], [c[0] + 0.2, c[1] + 2.4, c[2] + 22.5], c, null, 40, 0.004 + hit(T, tIn2 + 0.08, 0.6, 0.05));
  }, { speed: { t0: tLess - 0.1 }, zoomLines: { t0: tIn2 } });

  // ===== 4. FACT 2: STILL ON HIS SKIN, LOADED =====
  // "And here's the sneaky part:": on his towel, holding his leg, looking down at it
  add(tAndS - 0.04, SUN, (T, t, u, S, C) => {
    S.reset(TOWEL[0], TOWEL[1]);
    sitKai(S, {}, 'worried'); weltLv(S, 0.85);
    const h = S.headPos(S.kai);
    cam(C, T, u, [h.x + 9.2, h.y + 1.0, h.z - 3.4], [h.x + 8.4, h.y + 0.9, h.z - 3.1], [h.x + 0.6, h.y - 0.9, h.z], null, 40, 0.004);
  }, { labels: [{ text: '🤫 THE SNEAKY PART', x: 0.5, y: 0.145, t0: tSneaky - 0.05, color: '#ffe066' }] });
  // "lots of those harpoons are still stuck on Kai's skin": a magnifier on his shin, tiny capsules on it
  add(tLots - 0.05, SUN, (T, t, u, S, C) => {
    S.reset(TOWEL[0], TOWEL[1]);
    sitKai(S, {}, 'worried'); weltLv(S, 0.85); bits(S, true);
    const sp = arr(S.shin(S.kai, 0, 0.45, 0));
    cam(C, T, u, [sp[0] + 0.5, sp[1] + 2.2, sp[2] + 0.8], [sp[0] + 0.35, sp[1] + 1.75, sp[2] + 0.6], sp, null, 40, 0.003);
    S.kai.bits.forEach((b, i) => { if (i < 5) { const bp = arr(S.bitPos(S.kai, i)); const tw = 0.5 + 0.5 * Math.sin(T * 7 + i * 1.9); S.glints[i](bp, 0.16 * tw * smooth(tStill, tStill + 0.3, T), 0.9 * tw, T + i); } });
  }, { iris: { t0: tLots - 0.05 }, labels: [{ text: '🔍 STILL STUCK ON HIS SKIN', x: 0.5, y: 0.145, t0: tStuck - 0.05, color: '#ffb7a4' }] });
  // "loaded, and ready to fire again.": closer; LOADED, glints, the capsules twitch
  add(tLoaded - 0.05, SUN, (T, t, u, S, C) => {
    S.reset(TOWEL[0], TOWEL[1]);
    sitKai(S, {}, 'scared'); weltLv(S, 0.85); bits(S, true);
    const sp = arr(S.shin(S.kai, 0.05, 0.4, 0));
    cam(C, T, u, [sp[0] + 0.35, sp[1] + 1.6, sp[2] + 0.55], [sp[0] + 0.3, sp[1] + 1.35, sp[2] + 0.45], sp, null, 40, 0.003);
    S.kai.bits.forEach((b, i) => { b.rotation.z = Math.sin(i * 7) + (T > tReady ? 0.15 * Math.sin(T * 30 + i) : 0); if (i < 6) { const bp = arr(S.bitPos(S.kai, i)); const tw = 0.5 + 0.5 * Math.sin(T * 8 + i * 1.7); S.glints[i](bp, 0.14 * tw + 0.04, 0.95 * tw, T * 2 + i); } });
    PROJ.bits = [0, 2, 4].map((i) => proj(C, arr(S.bitPos(S.kai, i))));
  }, { tag: { t0: tLoaded - 0.02, text: 'LOADED', key: 'bits', color: '#ffe066' }, labels: [{ text: '⚠️ READY TO FIRE AGAIN', x: 0.5, y: 0.145, t0: tReady - 0.05, color: '#ff8a5a' }] });

  // ===== 5. GOOD NEWS =====
  // "Good news?": Kai looks up, hopeful
  add(tGood - 0.04, SUN, (T, t, u, S, C) => {
    S.reset(TOWEL[0], TOWEL[1]);
    sitKai(S, { head: [-0.05, 0, 0], lean: 0.08, armL: [-0.7, 0, -0.2], armR: [-0.8, 0, 0.1] }, T < tGood + 0.2 ? 'gasp' : 'happy'); weltLv(S, 0.85);
    const h = S.headPos(S.kai);
    cam(C, T, u, [h.x + 8.6, h.y + 0.6, h.z - 1.3], [h.x + 7.8, h.y + 0.5, h.z - 1.2], [h.x, h.y - 0.55, h.z], null, 40, 0.004);
  }, { labels: [{ text: '😃 GOOD NEWS', x: 0.5, y: 0.145, t0: tGood + 0.05, color: '#7dff9a' }] });
  // "Most beach jellyfish are mild.": happy jellies bobbing in the sea; MOST ARE MILD
  add(tMost - 0.05, SUN, (T, t, u, S, C) => {
    S.reset(0, -6);
    const ps = [[-1.1, JB, -5.2], [1.1, JB, -5.6], [-0.5, JB, -7.8], [1.5, JB, -8.8]];
    const cp = [0.2, 4.4, 5.5];
    [S.jelly, ...S.jellies].forEach((j, i) => { jellyAt(S, T + i * 0.7, ps[i], { trail: [Math.sin(i) * 0.3, -0.7], ph: i * 0.7, tilt: [0, 0.1 * Math.sin(T * 2 + i)] }, i === 1 ? 'joy' : i === 2 ? 'wave' : 'happy', toward(ps[i], cp), j, ); j.root.scale.setScalar(1.25); });
    cam(C, T, u, cp, [0.2, 4.2, 4.7], [0.1, 0.5, -6.4], null, 40, 0.004);
  }, { mild: { t0: tMild - 0.22 } });
  // "It stings, it goes red... and then it fades.": his shin; the mark comes up red, then fades away
  add(tIt - 0.05, SUN, (T, t, u, S, C, fx) => {
    S.reset(TOWEL[0], TOWEL[1]);
    sitKai(S, { lean: 0.0, head: [-0.1, 0, 0] }, T < tFades ? 'worried' : 'smile');
    const k = T < tRed ? lerp(0.25, 0.6, smooth(tStings, tRed, T)) : T < tFades - 0.05 ? lerp(0.6, 1.0, smooth(tRed - 0.05, tRed + 0.2, T)) : lerp(1.0, 0.12, smooth(tFades - 0.05, tFades + 0.45, T));
    weltLv(S, k);
    const sp = arr(S.shin(S.kai, 0, 0.45, 0));
    cam(C, T, u, [sp[0] + 3.0, sp[1] + 3.2, sp[2] + 1.0], [sp[0] + 2.75, sp[1] + 2.95, sp[2] + 0.9], [sp[0] - 0.4, sp[1] - 0.1, sp[2]], null, 40, 0.003);
    if (T > tStings && T < tStings + 0.4) { flash(fx, T, tStings, 0.2, 0.2); S.zapGlow.visible = true; S.zapGlow.position.set(...sp); const q = 1 - (T - tStings) / 0.4; S.zapGlow.scale.setScalar(1.2 * q); S.zapGlow.material.opacity = 0.7 * q; }
    if (T > tFades) S.glints.slice(0, 3).forEach((g, i) => { const tw = 0.5 + 0.5 * Math.sin(T * 6 + i * 2); g([sp[0] + (i - 1) * 0.3, sp[1] + 0.05, sp[2] + (i % 2 ? 0.15 : -0.1)], 0.2 * tw * smooth(tFades, tFades + 0.3, T), 0.9 * tw, T + i); });
    PROJ.zap = proj(C, sp);
  }, { steps: { t: [tStings - 0.02, tRed - 0.02, tFades - 0.02] }, zap: [{ t0: tStings, d: 0.35, size: 0.5 }] });

  // ===== 6. BUT RIGHT NOW =====
  add(tBut - 0.04, TENSE, (T, t, u, S, C) => {
    S.reset(TOWEL[0], TOWEL[1]);
    const r1 = smooth(tR1, tR1 + 0.1, T) * (1 - smooth(tR1 + 0.35, tR1 + 0.6, T)), r2 = smooth(tR2, tR2 + 0.1, T);
    sitKai(S, { head: [0.12 + 0.08 * (r1 + r2), 0.1 * Math.sin(T * 9) * (r1 + r2), 0], lean: 0.22 + 0.05 * Math.sin(T * 12) * (r1 + r2) }, T < tR1 ? 'teary' : 'cry');
    weltLv(S, 0.85 + 0.15 * Math.sin(T * 8));
    const h = S.headPos(S.kai);
    cam(C, T, u, [h.x + 7.0, h.y + 0.4, h.z - 1.8], [h.x + 5.6, h.y + 0.3, h.z - 1.4], [h.x + 0.4, h.y - 1.25, h.z], null, 40, 0.004 + 0.01 * (r1 + r2));
  }, { sweat: true, stamps: [{ t0: tR1 + 0.02, text: 'OUCH!', y: 0.27, x: 0.27, size: 110, hold: 0.5, color: '#ff6a6a', rot: -0.15 }, { t0: tR2 + 0.02, text: 'OUCH!', y: 0.31, x: 0.73, size: 130, hold: 0.7, color: '#ff6a6a', rot: 0.12 }] });

  // ===== 7. THE CHOICE =====
  // a three-quarter view from his left: the bottle on the towel (frame left), the sea behind him (frame right)
  const choiceCam = (S, C, T, u, d0 = 11.4, d1 = 10.6, ly = -0.2) => {
    const h = S.headPos(S.kai);
    const a = 0.42, dir = [Math.cos(a), Math.sin(a)];
    cam(C, T, u, [h.x + dir[0] * d0, h.y + 0.9, h.z + dir[1] * d0], [h.x + dir[0] * d1, h.y + 0.8, h.z + dir[1] * d1], [h.x + 0.5, h.y + ly, h.z + 0.1], null, 40, 0.004);
  };
  // "So what should Kai do?": he looks from the bottle to the sea
  add(tSo - 0.06, SUN, (T, t, u, S, C) => {
    S.reset(TOWEL[0], TOWEL[1]);
    const look = smooth(tSo + 0.05, tSo + 0.3, T) - 2 * smooth(tSo + 0.5, tSo + 0.75, T);
    sitKai(S, { head: [0.05, 0.6 * look, 0], lean: 0.05, armL: [-0.5, 0, -0.1], armR: [-0.6, 0, 0.1] }, 'worried'); weltLv(S, 0.85);
    choiceCam(S, C, T, u);
  }, { qmarks: { t0: tSo + 0.05 } });
  // A: he lifts his water bottle up by his stung leg (red card A)
  add(tA - 0.06, SUN, (T, t, u, S, C) => {
    S.reset(TOWEL[0], TOWEL[1]);
    const lift = smooth(tA + 0.05, tA + 0.5, T), tip = smooth(tA + 0.5, tA + 0.9, T);
    sitKai(S, { armL: lerpV([-0.6, 0, -0.15], [-1.5, 0, -0.42], lift), armR: [-0.9, 0, 0.12], head: [0.3 - 0.25 * lift, -0.2 * lift, 0], lean: 0.1 }, lift < 0.5 ? 'worried' : 'stare');
    S.bottleStand.visible = false; S.holdBottle(S.kai, 0, -0.5 * tip);
    S.kai.bottle.userData.cap.visible = tip < 0.5; weltLv(S, 0.85);
    choiceCam(S, C, T, u, 11.0, 10.4, -0.35);
  }, { cards: { mode: 'split', tA, tB }, wash: 'A' });
  // B: he kneels at the water's edge, cupping sea water in his hands (blue card B)
  add(tB - 0.06, SUN, (T, t, u, S, C) => {
    S.reset(KNEEL[0], KNEEL[1]);
    const g = sandH(KNEEL[1]);
    const scoop = smooth(tB + 0.0, tB + 0.35, T), rise = smooth(tB + 0.35, tB + 0.8, T);
    S.put(S.kai, KNEEL[0], KNEEL[1], PI / 2, { legL: [PI / 2, 0, 0], legR: [PI / 2, 0, 0], armL: [lerp(-0.55, -0.95, rise), 0, 0.62], armR: [lerp(-0.55, -0.95, rise), 0, -0.62],
      lean: lerp(0.62, 0.35, rise) - 0.1 * (1 - scoop), head: [0.35, 0, 0] }, 'stare', g - 1.5);
    weltLv(S, 0.85);
    const hl = S.handPos(S.kai, 'L', 2.0), hr = S.handPos(S.kai, 'R', 2.0);
    const mid = [(hl.x + hr.x) / 2, (hl.y + hr.y) / 2 + 0.42, (hl.z + hr.z) / 2];
    S.cupWater.visible = scoop > 0.3; S.cupWater.position.set(...mid); S.cupWater.scale.set(1.25 * scoop, 0.42 * scoop + 0.03 * Math.sin(T * 9), 1.0 * scoop);
    S.sprayA([mid[0], mid[1] - 0.2, mid[2]], (T - tB - 0.5) % 0.9, { up: 0.15, spread: 0.12, size: 0.8, floor: 0 });
    choiceCam(S, C, T, u, 11.6, 11.0, -0.5);
  }, { cards: { mode: 'split', tA, tB }, wash: 'B' });

  // ===== 8. THE VOTE =====
  // Kai on the wet sand, shrugging at us: his towel and bottle on one side, the sea (and the jellyfish) on the other
  add(tVote - 0.06, SUN, (T, t, u, S, C) => {
    S.reset(SHORE_KAI[0], SHORE_KAI[1]);
    const g = sandH(SHORE_KAI[1]);
    const shrug = 0.5 + 0.5 * Math.sin(T * 3.2);
    const k = clamp((T - tVote) / (END + 1.2 - tVote));
    const a = 0.5, c = [SHORE_KAI[0], g + 4.0, SHORE_KAI[1] - 0.6];
    const cp = [c[0] + Math.cos(a) * 18, c[1] + 1.2, c[2] + Math.sin(a) * 18], cp1 = [c[0] + Math.cos(a) * 16.8, c[1] + 1.1, c[2] + Math.sin(a) * 16.8];
    S.put(S.kai, SHORE_KAI[0], SHORE_KAI[1], toward(SHORE_KAI.length === 2 ? [SHORE_KAI[0], 0, SHORE_KAI[1]] : SHORE_KAI, cp), { armL: [-0.35, 0, 0.55 + 0.2 * shrug], armR: [-0.35, 0, -0.55 - 0.2 * shrug], head: [0.02, 0, 0.06 * Math.sin(T * 1.6)] },
      T > END + 0.4 ? 'smile' : 'worried', g);
    weltLv(S, 0.85);
    const jp = [SHORE_KAI[0] + 0.48 * 3.3 - 0.88 * 10, JB, SHORE_KAI[1] - 0.88 * 3.3 - 0.48 * 10];
    jellyAt(S, T, jp, { trail: [-0.6, -0.5], scale: 2.1 }, 'wave', toward(jp, cp));
    cam(C, T, k, cp, cp1, c, null, 40, 0.004);
  }, { cards: { mode: 'vote' }, vote: { t0: tComment - 0.05 } });
  return { shots };
}

// ================= 2D: chip, labels, stamps, zaps, the facts' chips, cards, the vote =================
const FONT = (px, w = 900) => `${w} ${px}px Montserrat, 'Noto Color Emoji'`;
const NAVY = '#16204a', RED = '#ff3b4e', BLUE = '#2f8bff', GOLD = '#ffd23f';
const popS = (a) => (a < 0 ? 0 : a < 0.1 ? 0.5 + 0.7 * (a / 0.1) : a < 0.2 ? 1.2 - 0.2 * ((a - 0.1) / 0.1) : 1);
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function pill(ctx, text, cx, cy, size, color, age) {
  const s = popS(age); if (s <= 0) return;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.font = FONT(size); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let tw = ctx.measureText(text).width;
  const maxW = 940; if (tw + size * 1.2 > maxW) { size = Math.floor(size * (maxW - size * 1.2) / tw); ctx.font = FONT(size); tw = ctx.measureText(text).width; }
  const ph = size * 1.5, pw = tw + size * 1.2;
  ctx.fillStyle = 'rgba(10,18,36,0.82)'; rr(ctx, -pw / 2, -ph / 2, pw, ph, ph / 2); ctx.fill();
  ctx.lineWidth = size * 0.08; ctx.strokeStyle = color; ctx.stroke();
  ctx.fillStyle = color; ctx.fillText(text, 0, size * 0.05);
  ctx.restore();
}
function bigText(ctx, text, x, y, px, color, maxW, stroke = '#000') {
  ctx.font = FONT(px);
  const tw = ctx.measureText(text).width;
  if (tw > maxW) { px = Math.floor(px * maxW / tw); ctx.font = FONT(px); }
  ctx.lineJoin = 'round'; ctx.lineWidth = px * 0.2; ctx.strokeStyle = stroke; ctx.strokeText(text, x, y);
  ctx.fillStyle = color; ctx.fillText(text, x, y);
}
// the series chip: it pops in, stays two seconds and pops out
function chip(ctx, T, W, H) {
  const t0 = 0.3, t1 = 2.45; if (T < t0 || T > t1 + 0.18) return;
  const a = T - t0, out = clamp((T - t1) / 0.18);
  const sc = popS(a) * (1 - easeIn(out)); if (sc <= 0.01) return;
  const size = 38, text = 'YOU PICK WHAT HAPPENS';
  ctx.save(); ctx.font = `800 ${size}px Montserrat`;
  const tw = ctx.measureText(text).width, dot = size * 0.55, padX = size * 0.62, h = size * 1.75, w = tw + padX * 2 + dot + size * 0.4;
  ctx.translate(W / 2, H * 0.155); ctx.scale(sc, sc); ctx.globalAlpha = Math.min(1, a / 0.08);
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 4;
  ctx.fillStyle = 'rgba(24,24,34,0.84)'; rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fill();
  ctx.shadowColor = 'transparent';
  let x = -w / 2 + padX;
  ctx.fillStyle = '#ff5fa2'; ctx.beginPath(); ctx.arc(x + dot / 2, 0, dot / 2, 0, Math.PI * 2); ctx.fill(); x += dot + size * 0.4;
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(text, x, size * 0.04);
  ctx.restore();
}
function arrow(ctx, a, b, color) {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  ctx.save(); ctx.translate(a[0], a[1]); ctx.rotate(ang); ctx.lineCap = 'round';
  for (const [lw, c] of [[22, NAVY], [12, color]]) {
    ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L - 34, 0); ctx.stroke();
    const e = lw === 22 ? 8 : 0;
    ctx.beginPath(); ctx.moveTo(L + e * 0.6, 0); ctx.lineTo(L - 44 - e, -28 - e); ctx.lineTo(L - 44 - e, 28 + e); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
// a cartoon lightning bolt from c outward at angle a, length L
function bolt(ctx, c, a, L, seed, w = 1) {
  const pts = [[0, 0]]; let x = 0;
  for (let k = 1; k <= 5; k++) { x = L * k / 5; pts.push([x, (k % 2 ? 1 : -1) * L * 0.13 * (0.6 + 0.4 * Math.sin(seed * 7 + k * 3))]); }
  ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(a); ctx.lineJoin = 'miter'; ctx.lineCap = 'round';
  for (const [lw, col] of [[26 * w, NAVY], [13 * w, '#ffe23f'], [4 * w, '#ffffff']]) {
    ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.stroke();
  }
  ctx.restore();
}
// an option card: the letter badge, an icon, two lines of text
function card(ctx, cx, cy, w, h, letter, lines, icon, color, s, rot, glow = 0) {
  if (s <= 0.001) return;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s);
  if (glow > 0) { ctx.shadowColor = color; ctx.shadowBlur = 50 * glow; }
  ctx.fillStyle = 'rgba(0,0,0,0.28)'; rr(ctx, -w / 2 - 8, -h / 2 + 6, w + 16, h + 16, 40); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = NAVY; rr(ctx, -w / 2 - 9, -h / 2 - 9, w + 18, h + 18, 42); ctx.fill();
  ctx.fillStyle = color; rr(ctx, -w / 2, -h / 2, w, h, 34); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; rr(ctx, -w / 2 + 10, -h / 2 + 10, w - 20, h * 0.38, 26); ctx.fill();
  const r = h * 0.17, bx = -w / 2 + r + 22, by = -h / 2 + r + 20;
  ctx.fillStyle = NAVY; ctx.beginPath(); ctx.arc(bx, by, r + 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = color; ctx.font = FONT(r * 1.45); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(letter, 0 + bx, by + r * 0.08);
  ctx.font = FONT(h * 0.27); ctx.fillText(icon, w / 2 - h * 0.22 - 14, by + 4);
  const px = h * 0.15;
  lines.forEach((ln, i) => { ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; bigText(ctx, ln, 0, h * 0.06 + i * px * 1.14 + px * 0.2, px, '#ffffff', w - 40, NAVY); ctx.restore(); });
  ctx.restore();
}
const CARD_A = { letter: 'A', lines: ['FRESH WATER', 'FROM HIS BOTTLE'], icon: '💧', color: RED };
const CARD_B = { letter: 'B', lines: ['RINSE WITH', 'SEA WATER'], icon: '🌊', color: BLUE };
function orBadge(ctx, x, y, r, s) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = NAVY; ctx.beginPath(); ctx.arc(0, 0, r + 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = NAVY; ctx.font = FONT(r * 0.85); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('OR', 0, r * 0.06);
  ctx.restore();
}
// a chip card in the middle of the frame (NO BRAIN, MOST ARE MILD, the speed label)
function bigChip(ctx, W, y, age, draw, w = 760, h = 300, bg = '#ffffff', border = NAVY, rot = -0.03) {
  const s = popS(age); if (s <= 0) return;
  ctx.save(); ctx.translate(W / 2, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; rr(ctx, -w / 2, -h / 2 + 12, w, h, 46); ctx.fill();
  ctx.fillStyle = border; rr(ctx, -w / 2 - 10, -h / 2 - 10, w + 20, h + 20, 52); ctx.fill();
  ctx.fillStyle = bg; rr(ctx, -w / 2, -h / 2, w, h, 44); ctx.fill();
  draw(ctx, w, h);
  ctx.restore();
}
// the option words in the caption: drawn here (the pipeline's caption leaves them blank), uppercase, in their colours
function optionWord(ctx, T, W, H) {
  for (const o of OPT) {
    const i = TLW.indexOf(o.ref), next = TLW[i + 1];
    const until = Math.min(next ? next.s : Infinity, o.e + 0.35);
    if (T < o.s || T >= until) continue;
    const age = T - o.s; let sc = 1;
    if (age < 0.07) sc = 0.72 + (1.12 - 0.72) * (age / 0.07); else if (age < 0.16) sc = 1.12 - 0.12 * ((age - 0.07) / 0.09);
    const size = 118;
    ctx.save(); ctx.translate(W / 2, H * captionStyle.y); ctx.scale(sc, sc);
    ctx.font = `900 ${size}px Montserrat`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.miterLimit = 2;
    const tw = ctx.measureText(o.text).width;
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; rr(ctx, -tw / 2 - 40, -size * 0.62 + 8, tw + 80, size * 1.24, 30); ctx.fill();
    ctx.fillStyle = '#ffffff'; rr(ctx, -tw / 2 - 40, -size * 0.62, tw + 80, size * 1.24, 30); ctx.fill();
    ctx.lineWidth = 10; ctx.strokeStyle = NAVY; ctx.stroke();
    ctx.lineWidth = size * 0.16; ctx.strokeStyle = NAVY; ctx.strokeText(o.text, 0, size * 0.04);
    ctx.fillStyle = o.color; ctx.fillText(o.text, 0, size * 0.04);
    ctx.restore();
  }
}
export function overlay(ctx, T, W, H, i) {
  const x = EXTRA[i] || {};
  if (x.wash) {   // a soft red (A) or blue (B) wash from the side of its card
    ctx.save();
    const A = x.wash === 'A', g = A ? ctx.createLinearGradient(0, 0, W, 0) : ctx.createLinearGradient(W, 0, 0, 0);
    const c = A ? '255,59,78' : '47,139,255'; g.addColorStop(0, `rgba(${c},0.24)`); g.addColorStop(0.6, `rgba(${c},0.05)`); g.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  }
  if (x.zap && PROJ.zap) for (const z of x.zap) {   // lightning bolts round the sting
    const a = T - z.t0; if (a < 0 || a > z.d) continue;
    const k = Math.sin(Math.PI * clamp(a / Math.min(z.d, 0.6))) * (a > z.d - 0.15 ? (z.d - a) / 0.15 : 1);
    const fl = Math.floor(T * 24);
    for (let j = 0; j < 6; j++) { const ang = z.up ? -Math.PI * (0.08 + 0.84 * j / 5) + 0.25 * Math.sin(fl * 1.7 + j) : j * 1.047 + fl * 0.9 + j * 0.4; bolt(ctx, PROJ.zap, ang, (90 + 70 * ((fl + j) % 3)) * z.size * (0.5 + 0.5 * k), fl + j, z.size); }
  }
  if (x.zoomLines && T > (x.zoomLines.t0 ?? -1)) {   // speed lines rushing to the middle
    const k = clamp((T - x.zoomLines.t0) / 0.2);
    ctx.save(); ctx.strokeStyle = `rgba(255,255,255,${0.75 * k})`; ctx.lineCap = 'round';
    for (let j = 0; j < 26; j++) { const a = j * 2.399 + T * 3, r0 = W * (0.42 + ((j * 0.61 + T * 2.3) % 1) * 0.5); ctx.lineWidth = 5 + (j % 3) * 3;
      ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(a) * r0, H * 0.48 + Math.sin(a) * r0 * 1.6); ctx.lineTo(W / 2 + Math.cos(a) * (r0 + 160), H * 0.48 + Math.sin(a) * (r0 + 160) * 1.6); ctx.stroke(); }
    ctx.restore();
  }
  if (x.iris) {   // the magnifier opening
    const a = (T - x.iris.t0) / 0.32;
    if (a < 1.25) {
      const r = easeOut(clamp(a)) * Math.hypot(W, H) * 0.56 + 40;
      ctx.save();
      if (a < 1) { ctx.fillStyle = '#eaf7ff'; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(W / 2, H * 0.47, r, 0, Math.PI * 2, true); ctx.fill('evenodd'); }
      ctx.globalAlpha = 1 - clamp((a - 0.8) / 0.45);
      ctx.lineWidth = 34; ctx.strokeStyle = NAVY; ctx.beginPath(); ctx.arc(W / 2, H * 0.47, r, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 12; ctx.strokeStyle = '#ffffff'; ctx.beginPath(); ctx.arc(W / 2, H * 0.47, r - 20, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }
  if (x.sweat) {   // sweat drops round his head
    ctx.save();
    for (let j = 0; j < 3; j++) { const f = ((T * 0.9 + j * 0.37) % 1); const px = [W * 0.3, W * 0.72, W * 0.64][j], py = H * (0.3 + 0.05 * j) + f * 90;
      ctx.globalAlpha = Math.sin(Math.PI * f); ctx.fillStyle = '#8fd6ff'; ctx.strokeStyle = NAVY; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(px, py - 34); ctx.quadraticCurveTo(px + 24, py, px, py + 14); ctx.quadraticCurveTo(px - 24, py, px, py - 34); ctx.fill(); ctx.stroke(); }
    ctx.restore();
  }
  if (x.qmarks && T > x.qmarks.t0) {   // little question marks popping
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    [[0.24, 0.3, -0.25, 0], [0.78, 0.27, 0.2, 0.25], [0.68, 0.38, 0.1, 0.45]].forEach(([px, py, rot, d], j) => {
      const a = T - x.qmarks.t0 - d, s = popS(a); if (s <= 0) return;
      ctx.save(); ctx.translate(W * px, H * py + Math.sin(T * 3 + j) * 8); ctx.rotate(rot + 0.1 * Math.sin(T * 4 + j)); ctx.scale(s, s);
      bigText(ctx, '?', 0, 0, 120 - j * 14, '#ffe066', 300, NAVY); ctx.restore(); });
    ctx.restore();
  }
  if (x.nobrain && T > x.nobrain.t0) {   // NO BRAIN: a brain with a big red cross
    bigChip(ctx, W, H * 0.24, T - x.nobrain.t0, (c, w, h) => {
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = `${Math.round(h * 0.62)}px 'Noto Color Emoji'`; c.fillText('🧠', -w * 0.27, 6);
      c.strokeStyle = '#ff2f45'; c.lineCap = 'round'; c.lineWidth = 26;
      c.beginPath(); c.arc(-w * 0.27, 0, h * 0.36, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.moveTo(-w * 0.27 - h * 0.25, -h * 0.25); c.lineTo(-w * 0.27 + h * 0.25, h * 0.25); c.stroke();
      bigText(c, 'NO', w * 0.17, -h * 0.17, 104, '#ff2f45', w * 0.5, NAVY);
      bigText(c, 'BRAIN!', w * 0.17, h * 0.2, 104, '#ff2f45', w * 0.5, NAVY);
    }, 720, 280);
  }
  if (x.mild && T > x.mild.t0) {   // MOST ARE MILD: a green reassurance card
    bigChip(ctx, W, H * 0.24, T - x.mild.t0, (c, w, h) => {
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = `${Math.round(h * 0.5)}px 'Noto Color Emoji'`; c.fillText('✅', -w * 0.33, 4);
      bigText(c, 'MOST ARE', w * 0.12, -h * 0.17, 92, '#ffffff', w * 0.62, NAVY);
      bigText(c, 'MILD', w * 0.12, h * 0.2, 116, '#fff36a', w * 0.62, NAVY);
    }, 760, 290, '#2ecc71', NAVY, 0.03);
  }
  if (x.speed && T > x.speed.t0) {   // < 1/1,000,000 SECOND: the speed label with a stopwatch
    bigChip(ctx, W, H * 0.23, T - x.speed.t0, (c, w, h) => {
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.save(); c.translate(-w * 0.36, 2); c.rotate(0.12 * Math.sin(T * 30)); c.font = `${Math.round(h * 0.5)}px 'Noto Color Emoji'`; c.fillText('⏱️', 0, 0); c.restore();
      bigText(c, '< 1/1,000,000', w * 0.1, -h * 0.16, 84, '#ffe23f', w * 0.7, NAVY);
      bigText(c, 'SECOND', w * 0.1, h * 0.22, 84, '#ffffff', w * 0.7, NAVY);
    }, 860, 280, '#ff4f5e', NAVY, -0.03);
  }
  if (x.steps) {   // STINGS → RED → FADES, one step at a time
    const names = [['⚡', 'STINGS', '#ffe23f'], ['🔴', 'RED', '#ff6a6a'], ['✨', 'FADES', '#9fffb8']];
    const y = H * 0.2, gap = W * 0.31;
    names.forEach(([ic, tx2, col], j) => {
      const a = T - x.steps.t[j]; if (a < 0) return;
      const s = popS(a), cx = W / 2 + (j - 1) * gap;
      ctx.save(); ctx.translate(cx, y); ctx.scale(s, s); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(10,18,36,0.85)'; rr(ctx, -150, -95, 300, 190, 36); ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = col; ctx.stroke();
      ctx.font = "72px 'Noto Color Emoji'"; ctx.fillText(ic, 0, -34);
      bigText(ctx, tx2, 0, 50, 54, col, 270, NAVY);
      ctx.restore();
      if (j > 0 && a > 0) { ctx.save(); ctx.globalAlpha = clamp(a / 0.15); bigText(ctx, '➜', W / 2 + (j - 1.5) * gap, y, 60, '#ffffff', 80, NAVY); ctx.restore(); }
    });
  }
  if (x.tag && T > x.tag.t0 && PROJ[x.tag.key]) {   // a yellow tag with arrows to the capsules
    const a = T - x.tag.t0, s = popS(a);
    const lx = W * 0.5, ly = H * 0.255;
    PROJ[x.tag.key].slice(0, 3).forEach((b, j) => { if (a > 0.08 + j * 0.06) arrow(ctx, [lx + (j - 1) * 150, ly + 50], [b[0], b[1]], x.tag.color); });
    ctx.save(); ctx.translate(lx, ly); ctx.scale(s, s); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = FONT(92); const tw = Math.min(860, ctx.measureText(x.tag.text).width + 80);
    ctx.fillStyle = NAVY; rr(ctx, -tw / 2 - 10, -80, tw + 20, 160, 40); ctx.fill(); ctx.fillStyle = x.tag.color; rr(ctx, -tw / 2, -70, tw, 140, 32); ctx.fill();
    bigText(ctx, x.tag.text, 0, 6, 92, NAVY, tw - 50, x.tag.color);
    ctx.restore();
  }
  if (x.labels) for (const l of x.labels) {
    if (T < l.t0 || (l.until && T > l.until)) continue;
    pill(ctx, l.text, W * l.x, H * l.y, 56, l.color || '#ffffff', T - l.t0);
  }
  if (x.stamps) for (const st of x.stamps) {
    if (T < st.t0) continue;
    const a = T - st.t0, hold = st.hold ?? 1.2, s = a < 0.1 ? 2.2 - 1.2 * (a / 0.1) : 1, op = 1 - clamp((a - hold) / 0.25);
    if (op <= 0) continue;
    ctx.save(); ctx.globalAlpha = op; ctx.translate(W * (st.x ?? 0.5), H * st.y); ctx.rotate(st.rot ?? -0.06); ctx.scale(s, s);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    bigText(ctx, st.text, 0, 0, st.size || 170, st.color || '#ffffff', W * 0.9, NAVY);
    ctx.restore();
  }
  if (x.cards) {
    const c = x.cards;
    if (c.mode === 'split') {
      const slide = (t0, dir) => { const k = clamp((T - t0) / 0.34); return k <= 0 ? null : dir * (1 - easeOut(k)) * 620; };
      const cw = 488, ch = 320, cy = H * 0.155;
      const dA = slide(c.tA - 0.04, -1), dB = slide(c.tB - 0.04, 1);
      const hiA = T > c.tA && T < c.tB - 0.1 ? 1 : 0, hiB = T > c.tB ? 1 : 0;
      const bump = (t0) => 1 + 0.08 * Math.exp(-Math.max(0, T - t0 - 0.34) * 6) * (T > t0 + 0.3 ? 1 : 0);
      if (dA !== null) card(ctx, W * 0.25 + dA, cy, cw, ch, CARD_A.letter, CARD_A.lines, CARD_A.icon, CARD_A.color, bump(c.tA) * (1 + 0.03 * hiA * Math.sin(T * 6)) * (hiB ? 0.94 : 1), -0.03, hiA);
      if (dB !== null) card(ctx, W * 0.75 + dB, cy, cw, ch, CARD_B.letter, CARD_B.lines, CARD_B.icon, CARD_B.color, bump(c.tB) * (1 + 0.03 * hiB * Math.sin(T * 6)), 0.03, hiB);
      orBadge(ctx, W / 2, cy + 6, 52, T > c.tB + 0.2 ? popS(T - c.tB - 0.2) : 0);
    } else {
      const cw = 420, ch = 270, cy = H * 0.205;
      const pA = 1 + 0.06 * Math.max(0, Math.sin(T * 5.2)), pB = 1 + 0.06 * Math.max(0, Math.sin(T * 5.2 + Math.PI));
      card(ctx, W * 0.265, cy, cw, ch, CARD_A.letter, CARD_A.lines, CARD_A.icon, CARD_A.color, pA, -0.03, 0.5 + 0.5 * Math.sin(T * 5.2));
      card(ctx, W * 0.735, cy, cw, ch, CARD_B.letter, CARD_B.lines, CARD_B.icon, CARD_B.color, pB, 0.03, 0.5 + 0.5 * Math.sin(T * 5.2 + Math.PI));
      orBadge(ctx, W / 2, cy + 4, 44, 1);
    }
  }
  if (x.vote && T > x.vote.t0) {   // COMMENT A or B: the banner
    const a = T - x.vote.t0, s = popS(a) * (1 + 0.035 * Math.sin(a * 7));
    ctx.save(); ctx.translate(W / 2, H * 0.075); ctx.rotate(-0.025); ctx.scale(s, s);
    const bw = 940, bh = 150;
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; rr(ctx, -bw / 2, -bh / 2 + 10, bw, bh, 44); ctx.fill();
    ctx.fillStyle = NAVY; rr(ctx, -bw / 2 - 9, -bh / 2 - 9, bw + 18, bh + 18, 50); ctx.fill();
    ctx.fillStyle = GOLD; rr(ctx, -bw / 2, -bh / 2, bw, bh, 42); ctx.fill();
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    const parts = [['COMMENT ', NAVY], ['A', RED], [' OR ', NAVY], ['B', BLUE], [' 👇', NAVY]];
    let px = 88; ctx.font = FONT(px);
    let tw = parts.reduce((q, [t]) => q + ctx.measureText(t).width, 0);
    if (tw > bw - 60) { px = Math.floor(px * (bw - 60) / tw); ctx.font = FONT(px); tw = parts.reduce((q, [t]) => q + ctx.measureText(t).width, 0); }
    let xx = -tw / 2;
    for (const [t, col] of parts) { if (col !== NAVY) { ctx.lineWidth = px * 0.16; ctx.strokeStyle = NAVY; ctx.lineJoin = 'round'; ctx.strokeText(t, xx, 6); } ctx.fillStyle = col; ctx.fillText(t, xx, 6); xx += ctx.measureText(t).width; }
    ctx.restore();
    const e = clamp((T - END) / 0.35);
    if (e > 0) {
      ctx.save(); ctx.globalAlpha = e; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      bigText(ctx, 'PART 2 STARTS WITH YOUR COMMENT ➜', W / 2, H * 0.79, 50, GOLD, W * 0.9);
      bigText(ctx, '🪼 YOU PICK WHAT HAPPENS #3', W / 2, H * 0.845, 42, '#ffffff', W * 0.9);
      ctx.restore();
    }
  }
  if (x.chip) chip(ctx, T, W, H);
  optionWord(ctx, T, W, H);
}
