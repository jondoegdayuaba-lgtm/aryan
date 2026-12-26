// Shot list for "You Pick What Happens #2: A bee lands on Kai's arm" (the cartoon version, in our bright blocky style).
// The hook: Kai's face, mid-bite of his jam sandwich (jam on his cheek); a honeybee buzzes past and lands on his forearm;
// his eyes go huge. Time freezes (a soft blue tint, the camera orbits): "Don't panic." Fact 1, in cutaways: the stinger,
// zoomed in, has tiny HOOKS; a diagram of it stuck in skin; the bee dies (a gentle x-x and a halo); her very last move
// (she looks up at us). Fact 2: a giant hand swats in, she feels attacked; a banana-yellow smell cloud; the hive's bees
// all turn round: "come help!" (a funny dramatic zoom). Most of the time she's after flowers... or Kai's jam (heart
// eyes). Now she's walking up his arm (ticks); Kai's nervous face. THE CHOICE: a split, left Kai about to swat (red card
// A), right Kai calm (blue card B). THE VOTE: COMMENT A or B; Kai and the bee look at us; the bee buzzes once.
// Nothing shows which answer is right (Part 2).
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makePark, KAI, SIT_Y, TREE, HIVE, FLOW, LY, LAB, SKIN } from './sets.js';

export const makers = { park: () => makePark() };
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
  const add = (start, fx, run, x2 = null) => { EXTRA[shots.length] = x2; shots.push({ start, set: 'park', fx, run }); };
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

  const SUN = { exposure: 1.04, bloom: [0.35, 0.5, 0.86], vignette: 0.18, sat: 1.16 };
  const FREEZE = { exposure: 1.06, bloom: [0.45, 0.5, 0.82], vignette: 0.45, sat: 0.62 };
  const LABFX = { exposure: 1.02, bloom: [0.4, 0.5, 0.84], vignette: 0.25, sat: 1.12 };
  const TENSE = { exposure: 1.0, bloom: [0.3, 0.5, 0.86], vignette: 0.42, sat: 1.05 };

  // ---------- staging ----------
  const ARM_L = [-1.05, 0, 0.12];                      // the left arm resting forward (the bee's arm)
  const ARM_UP = [-1.38, 0, 0.1];                      // ...held up stiffly, frozen (the split)
  const ARM_SHOW = [-1.45, 0, 0.4];                  // ...held up and in, the bee near the middle (the choice and the vote)
  const EAT_R = [-1.76, 0, -0.78];                     // the right hand, sandwich at the mouth
  const HOLD_R = [-1.32, 0, -0.55];                    // the right hand, sandwich held out in front (frozen)
  const kai = (S, pose = {}, face = 'neutral', c = null, x = KAI[0], z = KAI[1], ry = 0) =>
    S.put(c || S.kai, x, z, ry, { sit: true, armL: ARM_L, armR: HOLD_R, ...pose }, face, SIT_Y);
  const sand = (S, c = S.kai, rx = -0.15, ry = -0.35, rz = 0.1) => S.holdSandwich(c, rx, ry, rz);
  const chewFace = (T) => (Math.sin(T * 2 * PI * 2.6) > 0 ? 'chew' : 'sweet');
  const face = (S, c = S.kai) => S.headPos(c);   // the middle of a face (world)
  const faceCam = (S, C, T, u, { c = S.kai, dx = -0.7, dy = 0.15, d0 = 6.8, d1 = 6.0, lx = 0, ly = -0.2, fov = 38, shake = 0.005, e = ease } = {}) => {
    const f = face(S, c);
    cam(C, T, u, [f.x + dx, f.y + dy, f.z + d0], [f.x + dx * 0.85, f.y + dy * 0.9, f.z + d1], [f.x + lx, f.y + ly, f.z], null, fov, shake, e);
  };
  const beeArm = (S, T, o = {}, c = S.kai, b = S.bee) => {
    S.beeOnArm(b, c, 'L', o.along ?? 0.32, o.yaw ?? 0, o.lift ?? 0);
    b.pose(T, o); if (o.face) b.setFace(o.face); return b;
  };
  const lookAt = (S, b, p, k = 1) => { const [x, y] = S.beeLook(b, p, k); b.head.rotation.set(x, y, 0); };
  const flower = (S, i) => arr(S.flowers[i].userData.top());
  const flyTo = (b, T, p, ry = 0, rx = 0) => { b.at(p, ry, rx); return b; };
  // a wobbly flight between two points
  const flight = (T, t0, t1, a, b, wob = 0.25, lift = 0.6) => {
    const k = clamp((T - t0) / (t1 - t0)), e = ease(k);
    const p = lerpV(a, b, e); p[1] += Math.sin(PI * k) * lift + Math.sin(T * 9) * 0.06 * wob * 4; p[0] += Math.sin(T * 6.3) * 0.05 * wob * 4;
    return p;
  };
  const yawTo = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
  const camPos = (C) => [C.position.x, C.position.y, C.position.z];
  const beeP = (b) => { b.root.updateMatrixWorld(true); return arr(b.root.position); };

  // ---------- key times ----------
  const tBee = wt('h01', 'bee'), tLand = wt('h01', 'landed') + 0.06, tOn = wt('h01', 'on');
  const tPanic = ls('l01');
  const tHoney = ls('l02'), tNo = wt('l02', "doesn't"), tHer = wt('l02', 'her'), tStinger = wt('l02', 'stinger'), tHooks = wt('l02', 'hooks');
  const tSo = wt('l02', 'so'), tStuck = wt('l02', 'stuck'), tAnd = wt('l02', 'and'), tSad = wt('l02', 'bee'), tDies = wt('l02', 'dies'), tLast = wt('l02', "it's");
  const tShe = ls('l03'), tAtt = wt('l03', 'attacked'), tWhen = wt('l03', 'and'), tOut = wt('l03', 'out'), tLike = wt('l03', 'like'), tBan = wt('l03', 'bananas');
  const tThat = wt('l03', 'that'), tBees = wt('l03', 'bees'), tCome = wt('l03', 'come');
  const tMost = ls('l04'), tFlw = wt('l04', 'flowers'), tOr = wt('l04', 'or'), tSmelled = wt('l04', 'smelled'), tJam = wt('l04', 'jam');
  const tBut = ls('l05'), tWalk = wt('l05', 'walking');
  const tSo6 = ls('l06'), tA = wt('l06', 'a'), tB = wt('l06', 'b'), tFreeze = wt('l06', 'freeze');
  const tVote = ls('l07');
  END = le('l07') + 0.25;
  const tBuzz = END + 0.9;

  // the option words (A: and B:, and A, B in the vote line) are drawn by the overlay, uppercase, in red and blue
  const optW = [[line('l06').words.find((x) => x.w === 'A:'), 'A:', '#ff3b4e'], [line('l06').words.find((x) => x.w === 'B:'), 'B:', '#2f8bff'],
    [line('l07').words.find((x) => x.w === 'A'), 'A', '#ff3b4e'], [line('l07').words.find((x) => x.w === 'B'), 'B', '#2f8bff']];
  TLW = TL.lines.flatMap((l) => l.words).sort((a, b) => a.s - b.s);
  OPT = optW.map(([wd, text, color]) => { const o = { s: wd.s, e: wd.e, text, color, ref: wd }; wd.w = ''; return o; });

  // ===== 1. THE HOOK =====
  // Kai's face, mid-bite of his jam sandwich; a bee buzzes past right in front of him
  add(0, SUN, (T, t, u, S, C) => {
    S.reset();
    const bite = T < 0.95, k = smooth(0.95, 1.35, T);
    kai(S, { armR: lerpV(EAT_R, [-1.5, 0, -0.68], k), head: [lerp(-0.04, 0.06, k), 0.05, 0] }, bite ? 'chew' : chewFace(T));
    sand(S, S.kai, -0.1, -0.5, 0.15);
    const f = face(S);
    // the bee crosses in front of his face and dips down toward his arm
    if (T > 1.15) {
      const A = [f.x - 1.9, f.y + 0.75, f.z + 2.2], B = [f.x - 0.55, f.y + 0.05, f.z + 2.7], D = [f.x - 1.6, f.y - 1.2, f.z + 1.8];
      const p = T < 1.65 ? flight(T, 1.15, 1.65, A, B, 1, 0.12) : flight(T, 1.65, 2.05, B, D, 1, 0.1);
      const q = T < 1.65 ? flight(T + 0.04, 1.15, 1.65, A, B, 1, 0.12) : flight(T + 0.04, 1.65, 2.05, B, D, 1, 0.1);
      S.bee.pose(T, { flap: 1 }); S.bee.setFace('happy'); flyTo(S.bee, T, p, yawTo(p, q), 0.15);
    }
    faceCam(S, C, T, u * 0.9, { dx: -1.1, dy: 0.1, d0: 6.6, d1: 5.7, lx: -0.1, ly: -0.3 });
  }, { chip: true });
  // on "bee": close on his forearm; the bee lands, bounces, folds her wings and looks round
  add(tBee - 0.05, SUN, (T, t, u, S, C) => {
    S.reset();
    kai(S, { armR: [-1.5, 0, -0.68], head: [0.06, 0.05, 0] }, chewFace(T)); sand(S, S.kai, -0.1, -0.5, 0.15);
    const land = clamp((T - (tBee - 0.05)) / (tLand - tBee + 0.05));
    const spot = S.armSpot(S.kai, 'L', 0.32);
    if (land < 1) {
      const p = lerpV([spot.x - 1.4, spot.y + 1.2, spot.z + 1.0], [spot.x, spot.y, spot.z], easeOut(land));
      p[1] += Math.sin(T * 11) * 0.05 * (1 - land);
      S.bee.pose(T, { flap: 1 }); S.bee.setFace('happy'); flyTo(S.bee, T, p, -0.2, 0.15);
    } else {
      const k = T - tLand;
      beeArm(S, T, { along: 0.32, yaw: 2.6, flap: k < 0.35 ? 1 - k / 0.35 : 0, bob: k < 0.3 ? -0.08 * Math.sin(k / 0.3 * PI) : 0, face: k < 0.5 ? 'grin' : 'happy',
        head: [-0.2, 0.5 * Math.sin(Math.max(0, k - 0.3) * 4)] });
    }
    cam(C, T, u, [spot.x - 1.1, spot.y + 1.2, spot.z + 2.2], [spot.x - 0.9, spot.y + 1.0, spot.z + 1.85], [spot.x + 0.05, spot.y + 0.12, spot.z], null, 40, 0.006);
  }, { chip: true });
  // his eyes go huge
  add(tOn - 0.05, SUN, (T, t, u, S, C) => {
    S.reset();
    kai(S, { armR: [-1.5, 0, -0.68], head: [0.1, 0.05, 0] }, T < tOn + 0.3 ? 'shock@-14,16' : 'shock'); sand(S, S.kai, -0.1, -0.5, 0.15);
    beeArm(S, T, { along: 0.32, yaw: 2.6, face: 'happy', head: [-0.2, 0.3] });
    const z = easeOut(clamp((T - tOn) / 0.16));
    faceCam(S, C, T, u, { dx: -0.4, dy: 0.05, d0: 6.4, d1: 6.1, lx: 0, ly: -0.25, fov: lerp(40, 30, z), shake: 0.005 + hit(T, tOn + 0.02, 0.45, 0.06) });
  }, { chip: true, stamps: [{ t0: tOn + 0.05, text: '😱', y: 0.29, x: 0.8, size: 150, hold: 0.9, rot: 0.1 }] });

  // ===== 2. TIME FREEZES =====
  add(tPanic - 0.04, FREEZE, (T, t, u, S, C) => {
    S.reset();
    kai(S, { armR: [-1.5, 0, -0.68], head: [0.1, 0.05, 0] }, 'scared'); sand(S, S.kai, -0.1, -0.5, 0.15);
    const b = beeArm(S, T, { along: 0.32, yaw: 2.6, face: 'happy', head: [-0.2, 0.3], flap: 0.6 });
    b.wings.forEach((p, i) => { p.rotation.z = (i ? 1 : -1) * 0.9; });
    const f = face(S), c = [f.x - 0.45, f.y - 0.55, f.z + 0.6];
    const a = lerp(-0.7, 0.2, ease(u)), r = 7.4;
    cam(C, T, 0, [c[0] + Math.sin(a) * r, c[1] + 0.7, c[2] + Math.cos(a) * r], null, c, null, 40, 0.004);
  }, { freeze: { t0: tPanic - 0.04 }, labels: [{ text: '🧊 DON\'T PANIC', x: 0.5, y: 0.145, t0: tPanic, color: '#9fe0ff' }] });

  // ===== 3. FACT 1: THE STINGER =====
  // "A honeybee doesn't want to sting you.": close on her, she shakes her head
  add(tHoney - 0.02, SUN, (T, t, u, S, C) => {
    S.reset();
    kai(S, { armR: HOLD_R, head: [0.1, 0, 0] }, 'scared'); sand(S);
    const no = T > tNo && T < tHer - 0.05 ? Math.sin((T - tNo) * 15) * 0.55 * Math.sin(PI * clamp((T - tNo) / (tHer - tNo - 0.05))) : 0;
    const b = beeArm(S, T, { along: 0.32, yaw: 2.7, face: T > tNo ? 'grin' : 'happy' });
    const p = S.armSpot(S.kai, 'L', 0.32);
    const a = lerp(-0.55, -0.2, ease(u));
    cam(C, T, 0, [p.x + Math.sin(a) * 2.2, p.y + 0.8, p.z + Math.cos(a) * 2.2], null, [p.x, p.y + 0.18, p.z], null, 38, 0.004);
    lookAt(S, b, camPos(C), 0.8); b.head.rotation.y += no;
  }, { labels: [{ text: '🐝 HONEYBEE', x: 0.5, y: 0.145, t0: tHoney + 0.05, color: '#ffd23f' }] });
  // "Her stinger": a fast push down her back to her tail
  add(tHer - 0.04, SUN, (T, t, u, S, C) => {
    S.reset();
    kai(S, { armR: HOLD_R }, 'scared'); sand(S);
    const b = beeArm(S, T, { along: 0.32, yaw: 2.7, face: 'happy' });
    b.root.updateMatrixWorld(true);
    const tail = arr(b.sting.getWorldPosition(new THREE.Vector3()));
    const p = S.armSpot(S.kai, 'L', 0.32);
    const a = -0.2;
    cam(C, T, u, [p.x + Math.sin(a) * 2.2, p.y + 0.8, p.z + Math.cos(a) * 2.2], [tail[0] - 0.05, tail[1] + 0.12, tail[2] - 0.3], [p.x, p.y + 0.18, p.z], tail, lerp(38, 24, easeIn(u)), 0.004, easeIn);
  }, { zoomLines: true });
  // the cutaway: the giant stinger, with tiny HOOKS
  const tLab = tStinger + 0.02;
  add(tLab, LABFX, (T, t, u, S, C) => {
    S.reset(); S.labLight(LAB[0], LAB[1]);
    const st = S.stinger; st.rotation.set(0, 0.25 + 0.15 * u, -0.95);
    S.barbM.emissiveIntensity = T > tHooks - 0.05 ? 0.6 + 0.5 * Math.sin((T - tHooks) * 9) : 0;
    const c = [LAB[0] + 1.6, LY + 4.2, LAB[1]];
    cam(C, T, u, [c[0] - 1.5, c[1] + 1.5, c[2] + 18], [c[0] - 0.5, c[1] + 0.8, c[2] + 14.5], c, null, 40, 0.006);
    st.updateMatrixWorld(true);
    PROJ.barbs = [1, 3, 6, 8].map((i) => proj(C, arr(S.barbs[i].localToWorld(new THREE.Vector3(0, 0.55, 0)))));
  }, { iris: { t0: tLab }, labels: [{ text: '🔍 ZOOM IN', x: 0.5, y: 0.145, t0: tLab + 0.1, color: '#ffffff' }],
    hooks: { t0: tHooks - 0.05 } });
  // "so it gets stuck in your skin": the diagram, seen from the front: the skin's layers, the stinger hooked in
  add(tSo - 0.06, LABFX, (T, t, u, S, C) => {
    S.reset(); S.labLight(SKIN[0], SKIN[1]);
    const tug = T > tStuck ? Math.max(0, Math.sin((T - tStuck) * 10)) * Math.exp(-(T - tStuck) * 2.2) : 0;
    S.stuck.position.set(0 + tug * 0.12, 5.9 + tug * 0.45, 3.6); S.stuckEnd.position.set(-1.6 + tug * 0.12, 10.6 + tug * 0.45, 3.2);
    S.barbM.emissiveIntensity = T > tStuck ? 0.5 + 0.4 * Math.sin((T - tStuck) * 9) : 0;
    const c = [SKIN[0] - 0.6, LY + 6.2, 3.5];
    cam(C, T, u, [c[0] - 1.6, c[1] + 1.0, 21], [c[0] - 0.8, c[1] + 0.6, 18.5], c, null, 40, 0.006 + hit(T, tStuck + 0.05, 0.3, 0.05));
    PROJ.skin = proj(C, [SKIN[0] + 3.2, LY + 4.6, 3.6]);
  }, { labels: [{ text: '👇 YOUR SKIN', x: 0.5, y: 0.145, t0: tSo, color: '#ffb7a4' }],
    stamps: [{ t0: tStuck + 0.04, text: 'STUCK!', y: 0.25, size: 150, hold: 0.8, color: '#ff6a5a' }] });
  // "and the bee dies": gently, on a flower: she goes sad, then x x and a little halo
  add(tAnd - 0.04, SUN, (T, t, u, S, C) => {
    S.reset(FLOW[0], FLOW[1]);
    const top = flower(S, 0), b = S.bee;
    const k = smooth(tDies, tDies + 0.5, T);
    flyTo(b, T, [top[0], top[1] + 0.05 + 0.2 * k, top[2]], 0.5, 0);
    b.pose(T, { roll: 1.25 * k, bob: 0.04 * Math.sin(T * 3) });
    b.setFace(T < tSad ? 'worried' : T < tDies ? 'sad' : 'xx');
    b.halo.visible = T > tDies; b.halo.position.y = 0.62 + 0.04 * Math.sin(T * 4); b.halo.rotation.z = T;
    cam(C, T, u, [top[0] + 0.7, top[1] + 0.9, top[2] + 2.6], [top[0] + 0.5, top[1] + 0.75, top[2] + 2.1], [top[0], top[1] + 0.2, top[2]], null, 38, 0.004);
  }, { labels: [{ text: '😇 BYE BYE, BEE', x: 0.5, y: 0.145, t0: tDies + 0.05, color: '#ffe066' }] });
  // "It's her very last move.": back on Kai's arm, she looks up at us
  add(tLast - 0.06, SUN, (T, t, u, S, C) => {
    S.reset();
    kai(S, { armR: HOLD_R, head: [0.1, 0, 0] }, 'scared'); sand(S);
    const b = beeArm(S, T, { along: 0.4, yaw: PI, face: 'look' });
    const p = S.armSpot(S.kai, 'L', 0.4);
    cam(C, T, u, [p.x + 0.25, p.y + 1.6, p.z + 1.7], [p.x + 0.2, p.y + 1.25, p.z + 1.3], [p.x, p.y + 0.15, p.z], null, 38, 0.003);
    lookAt(S, b, camPos(C), 1);
  }, { labels: [{ text: '💛 HER VERY LAST MOVE', x: 0.5, y: 0.145, t0: tLast + 0.1, color: '#ffd23f' }] });

  // ===== 4. FACT 2: THE ALARM SMELL =====
  // "She only stings if she thinks she's being attacked.": a giant hand swats in from the side
  const tHand = tAtt - 0.35;
  add(tShe - 0.05, SUN, (T, t, u, S, C) => {
    S.reset(FLOW[0], FLOW[1]);
    const top = flower(S, 1), b = S.bee;
    const sh = T > tAtt - 0.05;
    flyTo(b, T, [top[0], top[1] + 0.04 + (sh ? 0.15 * smooth(tAtt - 0.05, tAtt + 0.15, T) : 0), top[2]], -0.6);
    b.pose(T, { flap: sh ? 1 : 0, head: [0.25, 0], bob: 0.03 * Math.sin(T * 2.4) });
    b.setFace(T < tHand ? (Math.sin(T * 5) > 0 ? 'sniff' : 'calm') : T < tAtt + 0.18 ? 'shock' : 'angry');
    // the hand
    const k = smooth(tHand, tAtt, T), back = smooth(tAtt + 0.15, tAtt + 0.5, T);
    if (T > tHand - 0.3) { S.hand.visible = true; S.hand.position.set(top[0] - lerp(2.6, 0.72, k) - back * 0.35, top[1] + lerp(1.5, 0.62, k) + back * 0.25, top[2] - 0.25); S.hand.rotation.set(0, 0.1, lerp(-1.3, -1.95, k)); S.hand.scale.setScalar(0.21); }
    const c = [top[0] - 0.25, top[1] + 0.3, top[2]];
    cam(C, T, u, [c[0] + 0.5, c[1] + 0.7, c[2] + 3.8], [c[0] + 0.35, c[1] + 0.55, c[2] + 3.2], c, null, 40, 0.004 + hit(T, tAtt, 0.4, 0.07));
    if (sh) lookAt(S, b, [top[0] - 3, top[1] + 0.5, top[2] + 0.4], 0.3);
  }, { speed: { t0: tHand + 0.1, t1: tAtt + 0.1 }, labels: [{ text: '⚠️ ATTACKED?!', x: 0.5, y: 0.145, t0: tAtt, color: '#ff6a5a' }] });
  // "she lets out a smell, like bananas": a banana-yellow cloud puffs out of her tail
  add(tWhen - 0.05, SUN, (T, t, u, S, C) => {
    S.reset(FLOW[0], FLOW[1]);
    const top = flower(S, 1), b = S.bee;
    const hp = [top[0], top[1] + 0.5 + 0.06 * Math.sin(T * 7), top[2]];
    flyTo(b, T, hp, -0.5, 0.05);
    b.pose(T, { flap: 1 }); b.setFace(T < tOut ? 'angry' : 'alert');
    b.root.updateMatrixWorld(true);
    const tail = arr(b.sting.getWorldPosition(new THREE.Vector3()));
    const k = smooth(tOut - 0.05, tLike + 0.3, T) * 0.7 + smooth(tLike, tThat, T) * 0.3;
    S.smell(tail, [0.45, 0.45, -0.5], k, T, 0.42);
    if (T > tLike - 0.05) { S.banana.visible = true; const g = easeOut(clamp((T - tLike + 0.05) / 0.35));
      S.banana.position.set(hp[0] + 0.75, hp[1] + 0.55 + 0.05 * Math.sin(T * 3), hp[2] + 0.35); S.banana.scale.setScalar(0.3 * g * (1 + 0.15 * Math.exp(-(T - tLike) * 5) * Math.sin((T - tLike) * 30)));
      S.banana.rotation.set(0.2, 0.3 * Math.sin(T * 1.4), 0.2 * Math.sin(T * 2)); }
    const c = [hp[0] + 0.35, hp[1] + 0.25, hp[2]];
    cam(C, T, u, [c[0] - 0.3, c[1] + 0.3, c[2] + 3.2], [c[0] - 0.5, c[1] + 0.45, c[2] + 4.0], c, null, 40, 0.004);
  }, { labels: [{ text: '🍌 SMELLS LIKE BANANAS!', x: 0.5, y: 0.145, t0: tBan, color: '#ffe066' }] });
  // "that tells the other bees:": the hive; the smell drifts in and every bee turns round
  const swarm = (S, T, mode, look = null) => {
    S.swarm.forEach((b, i) => {
      const h = b.home; const turn = smooth(tBees - 0.05 + (i % 5) * 0.04, tBees + 0.25 + (i % 5) * 0.04, T);
      const fly = mode === 'go' && i % 3 === 0 ? smooth(tCome + 0.05 + i * 0.01, tCome + 0.5, T) : 0;
      flyTo(b, T, [h[0] + fly * (look[0] - h[0]) * 0.25, h[1] + fly * 0.6 + Math.sin(T * 8 + i) * 0.03 * fly, h[2] + fly * (look[2] - h[2]) * 0.25], b.ry0, 0);
      b.pose(T, { flap: fly > 0 ? 1 : 0, head: [0, Math.sin(T * 0.7 + b.ph) * 0.4 * (1 - turn)] });
      if (turn > 0.01 && look) { const [x, y] = S.beeLook(b, look, 1); b.head.rotation.set(x * turn, lerp(b.head.rotation.y, y, turn), 0); }
      b.setFace(T < tBees ? (((T + b.ph) % 2.3) < 0.15 ? 'calm' : 'happy') : T < tCome ? 'shock' : 'alert');
      const bg = S.bangs[i];
      if (T > tCome - 0.02 && i % 2 === 0) { bg.visible = true; const a = T - tCome; b.root.updateMatrixWorld(true); const hw = b.head.localToWorld(new THREE.Vector3(0, 0.9, 0.2));
        bg.position.copy(hw); bg.scale.setScalar(0.42 * easeOut(clamp(a / 0.12)) * (1 + 0.1 * Math.sin(T * 20 + i))); }
    });
  };
  add(tThat - 0.05, SUN, (T, t, u, S, C) => {
    S.reset(HIVE[0], HIVE[2]);
    const c = [HIVE[0], HIVE[1] + 0.1, HIVE[2]];
    cam(C, T, u, [c[0] + 3.0, c[1] - 0.6, c[2] + 9.5], [c[0] + 2.2, c[1] - 0.4, c[2] + 8.0], c, null, 40, 0.004);
    swarm(S, T, 'turn', camPos(C));
    S.smell([c[0] + 3.6, c[1] - 0.4, c[2] + 2.5], [-0.6, 0.15, -0.1], 0.3 + 0.35 * clamp((T - tThat) / 1.0), T, 0.7);
  });
  // "come help!": a funny, dramatic zoom on the crowd of bees
  add(tCome - 0.06, SUN, (T, t, u, S, C) => {
    S.reset(HIVE[0], HIVE[2]);
    const c = [HIVE[0] + 0.2, HIVE[1] + 0.3, HIVE[2]];
    const z = easeOut(clamp((T - tCome + 0.04) / 0.14));
    const p = [c[0] + 2.2 - 0.3 * u, c[1] - 0.4 + 0.15 * u, c[2] + 8.0 - 0.8 * u];
    cam(C, T, 0, p, null, c, null, lerp(40, 21, z), 0.004 + hit(T, tCome, 0.45, 0.06));
    swarm(S, T, 'go', camPos(C));
  });

  // ===== 5. MOST OF THE TIME =====
  // "she's just looking for flowers.": she hops happily from flower to flower; the camera follows her
  let cf = null;
  add(tMost - 0.06, SUN, (T, t, u, S, C) => {
    S.reset(FLOW[0], FLOW[1]);
    const f0 = flower(S, 4), f1 = flower(S, 0), f2 = flower(S, 1), b = S.bee;
    const t1 = tMost + 0.35, t2 = t1 + 0.3, t3 = t2 + 0.55, t4 = t3 + 0.45;
    let p, flying = true, fc = 'happy', ry = 0.4;
    if (T < t1) { p = flight(T, tMost - 0.06, t1, [f0[0] - 1.0, f0[1] + 0.8, f0[2] + 0.4], [f0[0], f0[1] + 0.06, f0[2]], 1, 0.3); ry = 1.4; flying = T < t1 - 0.05; }
    else if (T < t2) { p = [f0[0], f0[1] + 0.06, f0[2]]; flying = false; fc = 'sniff'; ry = 0.9; }
    else if (T < t3) { p = flight(T, t2, t3, [f0[0], f0[1] + 0.06, f0[2]], [f1[0], f1[1] + 0.06, f1[2]], 1, 0.35); ry = yawTo(f0, f1); }
    else if (T < t4) { p = [f1[0], f1[1] + 0.06, f1[2]]; flying = false; fc = 'sniff'; ry = 0.6; }
    else { p = flight(T, t4, tOr + 0.1, [f1[0], f1[1] + 0.06, f1[2]], [f2[0], f2[1] + 0.06, f2[2]], 1, 0.3); ry = yawTo(f1, f2); }
    flyTo(b, T, p, ry, flying ? 0.1 : 0);
    b.pose(T, { flap: flying ? 1 : 0, bob: flying ? 0 : 0.02 * Math.sin(T * 6) }); b.setFace(fc);
    // the camera keeps her in frame: it looks at a point that follows her smoothly (a pure function of time)
    const lag = (dt) => { const tt = Math.max(tMost - 0.06, T - dt); if (tt < t1) return flight(tt, tMost - 0.06, t1, [f0[0] - 1.0, f0[1] + 0.8, f0[2] + 0.4], [f0[0], f0[1] + 0.06, f0[2]], 0, 0.3);
      if (tt < t2) return [f0[0], f0[1], f0[2]]; if (tt < t3) return lerpV(f0, f1, ease((tt - t2) / (t3 - t2))); if (tt < t4) return f1; return lerpV(f1, f2, ease((tt - t4) / (tOr + 0.1 - t4))); };
    const lp = lerpV(p, lag(0.3), 0.45);
    cam(C, T, 0, [lp[0] + 0.6, lp[1] + 0.65, lp[2] + 3.9], null, [lp[0] + 0.05, lp[1] - 0.12, lp[2]], null, 40, 0.006);
  }, { labels: [{ text: '🌸 FLOWERS!', x: 0.5, y: 0.145, t0: tFlw, color: '#ff9ad5' }] });
  // "Or she smelled Kai's jam sandwich.": she hovers over his sandwich, sniffing... heart eyes
  add(tOr - 0.05, SUN, (T, t, u, S, C) => {
    S.reset();
    kai(S, { armR: HOLD_R, head: [0.22, -0.15, 0] }, T < tJam + 0.2 ? 'nervous@10,10' : 'nervousGrin'); sand(S);
    S.kai.root.updateMatrixWorld(true);
    const sw = arr(S.kai.sandwich.localToWorld(new THREE.Vector3(0, 0.05, 0.1)));
    const c = [sw[0] + 0.1, sw[1] + 0.45, sw[2]];
    cam(C, T, u, [c[0] + 1.7, c[1] + 0.5, c[2] + 4.0], [c[0] + 1.45, c[1] + 0.42, c[2] + 3.4], [c[0], c[1] + 0.25, c[2]], null, 40, 0.004);
    const b = S.bee, H0 = [sw[0] + 0.5, sw[1] + 0.42, sw[2] + 0.3];
    const p = T < tSmelled ? flight(T, tOr - 0.05, tSmelled, [sw[0] + 1.6, sw[1] + 1.1, sw[2] + 0.6], H0, 1, 0.2)
      : [H0[0] + Math.sin(T * 3) * 0.04, H0[1] + Math.sin(T * 7) * 0.035, H0[2]];
    flyTo(b, T, p, yawTo(p, camPos(C)) - 0.75, 0.25);
    b.pose(T, { flap: 1, head: [0.3, T < tJam - 0.05 ? -0.35 : 0.3] });
    b.setFace(T < tJam - 0.05 ? ((T * 4) % 1 < 0.5 ? 'sniff' : 'calm') : 'hearts');
    if (T > tJam - 0.05) S.heartsAt([p[0], p[1] + 0.3, p[2]], T, smooth(tJam - 0.05, tJam + 0.2, T), 0.24);
  }, { labels: [{ text: '🍓 JAM = YUM', x: 0.5, y: 0.145, t0: tJam + 0.05, color: '#ff6f91' }] });

  // ===== 6. TENSION =====
  // "But right now, she's walking up his arm.": a slow push in; her little steps
  const tFace = tWalk + 0.0;
  add(tBut - 0.04, TENSE, (T, t, u, S, C) => {
    S.reset();
    kai(S, { armR: HOLD_R, head: [0.15, 0, 0] }, 'hush'); sand(S);
    const al = lerp(0.05, 0.62, smooth(tBut + 0.1, tFace + 0.15, T));
    beeArm(S, T, { along: al, yaw: 0, face: 'happy', walk: T * 14, bob: Math.abs(Math.sin(T * 7)) * 0.03 });
    const p = S.armSpot(S.kai, 'L', 0.35);
    cam(C, T, u, [p.x - 2.7, p.y + 0.9, p.z + 2.1], [p.x - 1.9, p.y + 0.7, p.z + 1.5], [p.x + 0.05, p.y + 0.15, p.z - 0.2], null, 38, 0.003);
  });
  // Kai's nervous, sweaty face, held
  add(tFace + 0.05, TENSE, (T, t, u, S, C) => {
    S.reset();
    kai(S, { armR: HOLD_R, head: [0.2, 0.12, 0] }, T % 1.1 < 0.55 ? 'nervous@-14,10' : 'hush'); sand(S);
    beeArm(S, T, { along: 0.62, yaw: 0, face: 'happy', walk: T * 14 });
    faceCam(S, C, T, u, { dx: -0.5, dy: 0.1, d0: 6.2, d1: 5.4, ly: -0.15, fov: 36 });
  }, { sweat: true });

  // ===== 7. THE CHOICE =====
  // "So what should Kai do?": Kai, frozen, the bee on his arm
  add(tSo6 - 0.06, SUN, (T, t, u, S, C) => {
    S.reset();
    kai(S, { armL: ARM_SHOW, armR: HOLD_R, head: [0.05, 0, 0] }, 'hush'); sand(S);
    const b = beeArm(S, T, { along: 0.3, yaw: PI + 0.3, face: 'happy' });
    faceCam(S, C, T, u, { dx: -0.55, dy: -0.2, d0: 8.4, d1: 7.4, lx: -0.55, ly: -0.6, fov: 40 });
    lookAt(S, b, camPos(C), 0.7);
  });
  // the split: left, Kai about to swat (card A); right, Kai calm (card B)
  add(tA - 0.06, SUN, (T, t, u, S, C) => {
    S.reset();
    S.split(0);
    const raise = smooth(tA + 0.25, tA + 0.6, T), wob = Math.sin(T * 9) * 0.05 * raise;
    // Kai A is Kai B's mirror image (so his swatting hand is on the outside of the frame and the bee near the middle):
    // posed at B's spot, then reflected across the seam (the bee too)
    const kA = kai(S, { armL: ARM_UP, armR: lerpV(HOLD_R, [-3.05, 0, -0.25 + wob], raise), head: [0.08, 0.2, 0] }, T < tA + 0.3 ? "hush" : "determined", S.kai, 1.05, 0.2, 0.5);
    const calm = smooth(tB + 0.1, tFreeze + 0.2, T);
    const kB = kai(S, { armL: ARM_UP, armR: HOLD_R, head: [0.1 * (1 - calm) + 0.04, 0.2, 0] }, T < tB + 0.15 ? 'nervous' : 'sleepSmile', S.kaiB, 1.25, 0.2, 0.5);
    if (raise < 0.5) sand(S, kA); else kA.sandwich.visible = false;
    sand(S, kB);
    const bA = beeArm(S, T, { along: 0.3, yaw: PI + 0.4, face: T < tA + 0.4 ? 'happy' : 'worried@0,-8' }, kA, S.bee);
    const bB = beeArm(S, T, { along: 0.3, yaw: PI + 0.4, face: T < tFreeze ? 'happy' : 'calm' }, kB, S.beeB);
    kA.root.position.x *= -1; kA.root.rotation.y *= -1; kA.root.scale.x *= -1;
    { const q = bA.root.quaternion; bA.root.position.x *= -1; q.set(q.x, -q.y, -q.z, q.w); }
    if (calm > 0) { const h = S.headPos(kB); S.calmGlow.visible = true; S.calmGlow.position.set(h.x, h.y - 0.6, h.z - 1.2); S.calmGlow.scale.setScalar(5.5 * calm); S.calmGlow.material.opacity = 0.55 * calm; }
    cam(C, T, u, [0, 2.6, 12.4], [0, 2.55, 11.4], [0, 2.75, 0], null, 37, 0.0);
    lookAt(S, bA, [-1.6, 5.2, 1.0], 0.8);
    lookAt(S, bB, camPos(C), 0.6);
  }, { split: { tA, tB, tFreeze }, cards: { mode: 'split', tA, tB }, drum: true });

  // ===== 8. THE VOTE =====
  add(tVote - 0.06, SUN, (T, t, u, S, C) => {
    S.reset();
    kai(S, { armL: ARM_SHOW, armR: HOLD_R, head: [0.02, 0, 0] }, T < tBuzz ? 'hush' : T < tBuzz + 0.5 ? 'scared' : 'hush'); sand(S);
    const bz = T > tBuzz && T < tBuzz + 0.55 ? Math.sin(PI * (T - tBuzz) / 0.55) : 0;
    const b = beeArm(S, T, { along: 0.3, yaw: PI + 0.3, face: bz > 0 ? 'grin' : 'happy', flap: bz > 0 ? 1 : 0, lift: bz * 0.25 });
    const k = clamp((T - tVote) / (END + 1.2 - tVote));
    faceCam(S, C, T, k, { dx: -0.5, dy: -0.3, d0: 8.6, d1: 7.6, lx: -0.5, ly: -0.5, fov: 40 });
    lookAt(S, b, camPos(C), 0.9);
  }, { cards: { mode: 'vote', tV: wt('l07', 'comment') }, vote: { t0: wt('l07', 'comment') - 0.05 } });
  return { shots };
}

// ================= 2D: chip, labels, stamps, freeze, iris, cards, the vote =================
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
// the series chip, like our "IN THIS TOWN..." chip: it pops in, stays two seconds and pops out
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
  const px = h * 0.165;
  lines.forEach((ln, i) => { ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; bigText(ctx, ln, 0, h * 0.06 + i * px * 1.12 + px * 0.2, px, '#ffffff', w - 40, NAVY); ctx.restore(); });
  ctx.restore();
}
const CARD_A = { letter: 'A', lines: ['SWAT IT', 'AWAY FAST'], icon: '✋', color: RED };
const CARD_B = { letter: 'B', lines: ['FREEZE &', 'STAY CALM'], icon: '🧘', color: BLUE };
function orBadge(ctx, x, y, r, s) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = NAVY; ctx.beginPath(); ctx.arc(0, 0, r + 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = NAVY; ctx.font = FONT(r * 0.85); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('OR', 0, r * 0.06);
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
  if (x.freeze) {   // time freeze: a soft blue tint, frosty corners, a pause sign
    const k = clamp((T - x.freeze.t0) / 0.25);
    ctx.save();
    ctx.fillStyle = `rgba(120,195,255,${0.2 * k})`; ctx.fillRect(0, 0, W, H);
    for (const [cx, cy] of [[0, 0], [W, 0], [0, H], [W, H]]) { const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, W * 0.55); g.addColorStop(0, `rgba(235,248,255,${0.75 * k})`); g.addColorStop(1, 'rgba(235,248,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    ctx.globalAlpha = k; ctx.fillStyle = '#ffffff'; ctx.strokeStyle = NAVY; ctx.lineWidth = 6;
    for (const dx of [-26, 14]) { rr(ctx, W - 130 + dx, 70, 30, 92, 8); ctx.fill(); ctx.stroke(); }
    ctx.font = FONT(40); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffffff';
    for (let j = 0; j < 14; j++) { const a = j * 2.399, rr2 = 0.75 + 0.25 * ((j * 0.37) % 1); const px = W / 2 + Math.cos(a) * W * 0.55 * rr2, py = H * 0.48 + Math.sin(a) * H * 0.48 * rr2 + Math.sin(T * 1.3 + j) * 6;
      ctx.globalAlpha = k * 0.85; ctx.font = FONT(30 + (j % 3) * 12); ctx.fillText('❄', px, py); }
    ctx.restore();
  }
  if (x.zoomLines) {   // speed lines rushing to the middle
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineCap = 'round';
    for (let j = 0; j < 26; j++) { const a = j * 2.399 + T * 3, r0 = W * (0.42 + ((j * 0.61 + T * 2.3) % 1) * 0.5); ctx.lineWidth = 5 + (j % 3) * 3;
      ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(a) * r0, H * 0.48 + Math.sin(a) * r0 * 1.6); ctx.lineTo(W / 2 + Math.cos(a) * (r0 + 160), H * 0.48 + Math.sin(a) * (r0 + 160) * 1.6); ctx.stroke(); }
    ctx.restore();
  }
  if (x.iris) {   // the magnifier opening on the cutaway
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
  if (x.speed && T > x.speed.t0 && T < x.speed.t1 + 0.25) {   // the swat's motion lines
    const k = clamp((T - x.speed.t0) / 0.15) * (1 - clamp((T - x.speed.t1) / 0.25));
    ctx.save(); ctx.strokeStyle = `rgba(255,255,255,${0.85 * k})`; ctx.lineCap = 'round';
    for (let j = 0; j < 9; j++) { const y = H * (0.32 + j * 0.035), x0 = -60 + ((j * 137 + T * 2400) % 500); ctx.lineWidth = 7 + (j % 3) * 3;
      ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + 220 + (j % 2) * 90, y); ctx.stroke(); }
    ctx.restore();
  }
  if (x.sweat) {   // extra sweat drops round his head
    ctx.save();
    for (let j = 0; j < 3; j++) { const f = ((T * 0.9 + j * 0.37) % 1); const px = [W * 0.27, W * 0.74, W * 0.68][j], py = H * (0.3 + 0.05 * j) + f * 90;
      ctx.globalAlpha = Math.sin(Math.PI * f); ctx.fillStyle = '#8fd6ff'; ctx.strokeStyle = NAVY; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(px, py - 34); ctx.quadraticCurveTo(px + 24, py, px, py + 14); ctx.quadraticCurveTo(px - 24, py, px, py - 34); ctx.fill(); ctx.stroke(); }
    ctx.restore();
  }
  if (x.split) {   // the seam, and a red and a blue wash on the two halves
    ctx.save();
    const g1 = ctx.createLinearGradient(0, 0, W / 2, 0); g1.addColorStop(0, 'rgba(255,59,78,0.26)'); g1.addColorStop(1, 'rgba(255,59,78,0.04)'); ctx.fillStyle = g1; ctx.fillRect(0, 0, W / 2, H);
    const g2 = ctx.createLinearGradient(W, 0, W / 2, 0); g2.addColorStop(0, 'rgba(47,139,255,0.28)'); g2.addColorStop(1, 'rgba(47,139,255,0.04)'); ctx.fillStyle = g2; ctx.fillRect(W / 2, 0, W / 2, H);
    ctx.fillStyle = NAVY; ctx.fillRect(W / 2 - 9, 0, 18, H); ctx.fillStyle = '#ffffff'; ctx.fillRect(W / 2 - 4, 0, 8, H);
    ctx.restore();
    const sp = x.split;
    if (T > sp.tA + 0.3) {   // A: the raised hand, wobbling, ready to swat
      const a = T - sp.tA - 0.3, s = popS(a), r = 0.18 * Math.sin(T * 11);
      ctx.save(); ctx.translate(W * 0.13, H * 0.33); ctx.rotate(-0.25 + r); ctx.scale(s, s);
      ctx.strokeStyle = '#ffffff'; ctx.lineCap = 'round'; ctx.lineWidth = 9;
      for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.arc(10, 30, 105 + j * 22, -0.2 - j * 0.05, 0.55 + j * 0.05); ctx.stroke(); }
      ctx.font = FONT(140); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('✋', 0, 0);
      ctx.restore();
    }
    if (T > sp.tFreeze - 0.1) {   // B: calm sparkles
      const a = T - sp.tFreeze + 0.1;
      ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      [[0.62, 0.31], [0.93, 0.36], [0.6, 0.47], [0.95, 0.5]].forEach(([px, py], j) => {
        const tw = 0.6 + 0.4 * Math.sin(T * 5 + j * 1.7); ctx.globalAlpha = clamp(a / 0.3) * tw;
        ctx.font = FONT(56 + (j % 2) * 18); ctx.fillText('✨', W * px, H * py);
      });
      ctx.restore();
    }
  }
  if (x.hooks && T > x.hooks.t0 && PROJ.barbs) {   // HOOKS: the label and arrows to the barbs
    const a = T - x.hooks.t0, s = popS(a);
    const lx = W * 0.5, ly = H * 0.255;
    PROJ.barbs.slice(0, 3).forEach((b, j) => { if (a > 0.08 + j * 0.06) arrow(ctx, [lx + (j - 1) * 120, ly + 40], [b[0], b[1]], '#ffe066'); });
    ctx.save(); ctx.translate(lx, ly); ctx.scale(s, s); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = NAVY; rr(ctx, -250, -78, 500, 156, 40); ctx.fill(); ctx.fillStyle = '#ffe066'; rr(ctx, -240, -68, 480, 136, 32); ctx.fill();
    ctx.font = FONT(100); ctx.fillStyle = NAVY; ctx.fillText('HOOKS', 0, 6);
    ctx.restore();
  }
  if (x.skinTag && T > x.skinTag.t0 && PROJ.skin) {
    const a = T - x.skinTag.t0; const p = PROJ.skin;
    if (a > 0.1) arrow(ctx, [W * 0.74, H * 0.62], [p[0] + 20, p[1] + 10], '#ffb7a4');
    pill(ctx, 'SKIN', W * 0.74, H * 0.62, 60, '#ffb7a4', a);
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
    bigText(ctx, st.text, 0, 0, st.size || 170, st.color || '#ffffff', W * 0.9);
    ctx.restore();
  }
  if (x.cards) {
    const c = x.cards;
    if (c.mode === 'split') {
      const slide = (t0, dir) => { const k = clamp((T - t0) / 0.34); return k <= 0 ? null : dir * (1 - easeOut(k)) * 620; };
      const cw = 488, ch = 320, cy = H * 0.155;
      const dA = slide(c.tA - 0.04, -1), dB = slide(c.tB - 0.04, 1);
      const hiA = T > c.tA && T < c.tB - 0.3 ? 1 : 0, hiB = T > c.tB ? 1 : 0;
      const bump = (t0) => 1 + 0.08 * Math.exp(-Math.max(0, T - t0 - 0.34) * 6) * (T > t0 + 0.3 ? 1 : 0);
      if (dA !== null) card(ctx, W * 0.25 + dA, cy, cw, ch, CARD_A.letter, CARD_A.lines, CARD_A.icon, CARD_A.color, bump(c.tA) * (1 + 0.03 * hiA * Math.sin(T * 6)), -0.03, hiA);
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
  if (x.vote && T > x.vote.t0) {   // COMMENT A or B: the banner, a pointing finger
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
      bigText(ctx, '🐝 YOU PICK WHAT HAPPENS #2', W / 2, H * 0.845, 42, '#ffffff', W * 0.9);
      ctx.restore();
    }
  }
  if (x.chip) chip(ctx, T, W, H);
  optionWord(ctx, T, W, H);
}
