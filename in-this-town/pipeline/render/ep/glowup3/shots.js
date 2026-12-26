// Shot list for "Pepper's 30-Day Glow-Up: Day 3" (the haircut; our own daily vote series).
// The signature start: Pepper's face (a giant fluffy cloud since the bath, a fringe over her eyes) asleep on top of the
// humming washing machine (the loop clue: it's under her from the first frame, never pointed at) reacts to "YOU VOTED:
// HAIRCUT" (the real count on screen). She hops down, can't see, BONKS into a chair and wags at it (Max: "That's a
// CHAIR!"). Dad gets out the dog clippers ("Don't worry, girl"); one BZZZ and she does zoomies, then hides under the table
// (Lily: "Again."). One swipe: a clump of fluff flies and lands on Max's head like a wig ("Why is my head warm?"). Then
// Lily hears it: the clippers hum just like the washing machine (a flashback to the first shot: THIS MORNING). On goes her
// blanket, on goes the machine, she falls asleep, Dad trims her gently while she snores. She wakes up neat and tidy and
// can finally see: SHOW-READY 10% -> 20%. Max in the wig: "I look like YOU!" 28 days to go. The vote: TEETH or SIT.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeHome, DOGP, TABLE, VOTE, WASH, WASH_TOP, CHAIR } from './sets.js';

export const makers = { home: () => makeHome() };
export const captionStyle = { size: 96, weight: 900, stroke: 0.16, shadow: 0.5, y: 0.73, color: '#ffffff', voiceColor: '#ffe11f', voiceScale: 1.2 };
export const style = { roblox: true };

// the series state for this day
export const DAY = 3, DAYS0 = 29, DAYS1 = 28, READY0 = 10, READY1 = 20;
export const VOTED = { word: 'HAIRCUT', emoji: '✂️', counts: '✂️ HAIRCUT 2  ·  🐾 SIT 0' };   // real comments, one per person per platform
export const VOTE_A = { word: 'TEETH', emoji: '🦷', sub: 'her first brush', color: '#7ad8ff' };
export const VOTE_B = { word: 'SIT', emoji: '🐾', sub: 'third time lucky?', color: '#ffd34d' };

const EXTRA = [];
let END = 0, HUD0 = 0, T_CLEAN = 1e9, T_DAYS = 1e9;
const PI = Math.PI;

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s, le = (id) => line(id).e, w = (id, i) => line(id).words[i].s;
  const shots = [];
  const add = (start, fx, run, x2 = {}) => { EXTRA[shots.length] = x2; shots.push({ start, set: 'home', fx, run }); };
  const cam = (C, T, u, a, b, la, lb, fov = 42, shake = 0.02, e = ease) => {
    const k = e(clamp(u)); const p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    C.position.set(p[0] + noise1(T * 0.9, 1) * shake, p[1] + noise1(T * 0.8, 2) * shake, p[2] + noise1(T * 0.7, 3) * shake);
    C.up.set(0, 1, 0); C.lookAt(l[0] + noise1(T * 0.6, 4) * shake * 0.6, l[1] + noise1(T * 0.5, 5) * shake * 0.6, l[2]);
    C.fov = fov; C.near = 0.1; C.far = 6000; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
  };
  const HOME = { exposure: 1.02, bloom: [0.3, 0.5, 0.86], vignette: 0.3, sat: 1.14 };
  const FLASH = { exposure: 1.0, bloom: [0.35, 0.6, 0.8], vignette: 0.55, sat: 0.75, sepia: 0.45 };
  const VOTEFX = { exposure: 1.0, bloom: [0.25, 0.5, 0.9], vignette: 0.22, sat: 1.12 };
  const talk = (T, id, open = 'yell', shut = 'smile') => { const l = line(id); if (T < l.s || T > l.e) return shut; return l.words.some((q) => T >= q.s && T <= q.e + 0.04) && Math.sin(T * 26) > -0.3 ? open : shut; };
  const home = (S, chair = false) => { S.reset(); S.cat.root.scale.setScalar(0.5); S.show(null); S.chair.visible = chair; };
  const put = (S, c, at, ry, pose, face, dy = 0) => { S.put(c, at[0], at[1], ry, pose, face, dy); return c; };
  const pep = (S, x, z, ry, pose, face = 'happy', y = 0) => S.pet(S.dog, x, z, ry, pose, face, y);
  const WX = WASH[0], WZ = WASH[1];
  const headW = (S) => { S.dog.root.updateMatrixWorld(true); return S.dog.head.getWorldPosition(new THREE.Vector3()); };
  // Pepper's coat: 'cloud' (the giant fluffy cloud), 'neat' (trimmed and tidy); lift: the fringe flies up
  const coat = (S, kind, lift = 0, puff = 1) => {
    if (kind === 'cloud') { S.fluffy(puff, 0.8); S.cloud(1, lift); } else { S.fluffy(0.8, 0.8); S.cloud(0); }
  };
  // asleep on top of the (running) washing machine
  const onWasher = (S, T, run, face = 'sleep', pose = {}) => {
    const [dx, dy] = S.washer(T, run);
    pep(S, WX + dx, WZ - 0.15, 0, { lie: true, wag: 0, head: [0.32, 0.06 * Math.sin(T * 0.9), 0.12], ears: 0.15, ...pose }, face, WASH_TOP + dy);
    return [dx, dy];
  };
  const shakeAmt = (T, t0, d = 0.9) => (T > t0 && T < t0 + d ? Math.sin((T - t0) * 48) * (1 - (T - t0) / d) : 0);
  HUD0 = 0.0;
  T_CLEAN = w('n09', 8) + 0.05;
  T_DAYS = w('n10', 3);

  // ===== 1. THE HOOK: Pepper's face, asleep on the humming washing machine, wakes to YOU VOTED: HAIRCUT =====
  const tCut = w('n01', 2);
  add(0, HOME, (T, t, u, S, C) => {
    home(S);
    const sh = T > tCut;
    onWasher(S, T, 1, sh ? (T > tCut + 1.0 ? 'puppy' : 'shock') : 'sleep',
      sh ? { head: [-0.12 + 0.05 * Math.sin(T * 2), 0.08 * Math.sin(T * 1.6), 0], ears: 1, earsBack: 0 } : {});
    const lift = sh ? Math.max(0, 1 - (T - tCut) / 1.1) : 0;
    coat(S, 'cloud', lift, sh ? 1 + 0.12 * Math.exp(-(T - tCut) * 5) : 1);
    S.zzz(sh ? null : headW(S), T, 1, 0.5);
    const h = headW(S);
    const punch = sh ? easeOut(clamp((T - tCut) / 0.25)) : 0;
    const k = clamp(T / 2.6);
    cam(C, T, 0, [h.x - 0.3 + 0.15 * k, h.y + 0.75 - punch * 0.1, h.z + 6.6 - 0.6 * k - punch * 0.9], null, [h.x, h.y - 0.05, h.z - 0.4], null, 42, sh && T < tCut + 0.35 ? 0.06 : 0.008);
  }, { stamps: [{ t0: 0.12, text: 'YOU VOTED: HAIRCUT ✂️', color: '#7ad8ff', y: 0.3, hold: 1.6, size: 108 }],
    labels: [{ text: VOTED.counts, x: 0.5, y: 0.375, t0: tCut + 0.1, color: '#ffffff' }],
    banner: { t0: w('n02', 0), until: w('n02', 8) - 0.05 } });

  // ===== 2. "...a giant fluffy cloud. She can't see a THING!": she hops down and BONKS into the chair =====
  const tUp = w('n02', 5) - 0.05, tHop = tUp + 0.3, tLand = tHop + 0.5, tBonk = w('n02', 12);
  const FLOOR = [WX - 0.3, WZ + 2.9], BONKP = [CHAIR[0] + 1.65, CHAIR[1] - 0.25];
  const bonkRy = Math.atan2(BONKP[0] - FLOOR[0], BONKP[1] - FLOOR[1]);
  const pepBonk = (S, T) => {
    if (T < tHop) { const [dx, dy] = S.washer(T, 1); pep(S, WX + dx, WZ - 0.15, 0, T < tUp ? { lie: true, head: [0.1, 0, 0.1], ears: 0.6 } : { wag: T * 12, head: [-0.1, 0, 0], ears: 0.8 }, 'puppy', WASH_TOP + dy); return; }
    S.washer(T, 1);
    if (T < tLand) { const k = (T - tHop) / (tLand - tHop); const p = lerpV([WX, WASH_TOP, WZ - 0.15], [FLOOR[0], 0, FLOOR[1]], k);
      pep(S, p[0], p[2], 0, { walk: 0, head: [0.25, 0, 0], ears: 1 }, 'shock', p[1] + Math.sin(k * PI) * 1.3); return; }
    const k = clamp((T - tLand - 0.08) / (tBonk - tLand - 0.08));
    const back = T > tBonk ? easeOut(clamp((T - tBonk) / 0.25)) * 0.45 : 0;
    const p = lerpV([FLOOR[0], 0, FLOOR[1]], [BONKP[0], 0, BONKP[1]], k);
    const ry = lerp(0, bonkRy, clamp(k * 3));
    pep(S, p[0] - Math.sin(bonkRy) * back, p[2] - Math.cos(bonkRy) * back, ry, T > tBonk ? { head: [0.2, 0.3 * Math.sin(T * 7), 0.25 * Math.sin(T * 5)], ears: 0.3, earsBack: 0.6 } : { walk: T * 15, wag: T * 14, head: [0.05, 0.2 * Math.sin(T * 3), 0], ears: 0.7 },
      T > tBonk ? 'shock' : 'happy', 0);
  };
  add(tUp - 0.1, HOME, (T, t, u, S, C) => {
    home(S, true);
    pepBonk(S, T); coat(S, 'cloud');
    S.stars(S.dog, T, T > tBonk + 0.05 ? clamp((T - tBonk) / 0.2) : 0, 1.6, 0.75);
    const shk = T > tBonk && T < tBonk + 0.4 ? 0.07 : 0.01;
    cam(C, T, u, [WX + 0.6, 4.9, WZ + 8.6], [BONKP[0] + 0.9, 2.9, BONKP[1] + 6.4], [WX - 0.1, 3.4, WZ + 0.3], [BONKP[0] - 0.2, 1.5, BONKP[1] - 0.4], 44, shk);
  }, { stamps: [{ t0: tBonk + 0.02, text: 'BONK!', color: '#ffe11f', y: 0.33, hold: 1.0, size: 170 }],
    banner: { t0: w('n02', 0), until: w('n02', 8) - 0.05 } });

  // ===== 3. Max: "Pepper! That's a CHAIR!" (she wags at it, hearts) =====
  const PCH = [BONKP[0] + 0.25, BONKP[1] + 0.2];
  const MAXC = [CHAIR[0] + 3.3, CHAIR[1] - 1.3];
  add(ls('m1') - 0.1, HOME, (T, t, u, S, C) => {
    home(S, true); S.washer(T, 0);
    pep(S, PCH[0], PCH[1], -0.6, { sit: true, wag: T * 16, head: [-0.05, 0.12 * Math.sin(T * 2.4), 0.2], ears: 1, tilt: 0.15 }, 'love', 0);
    coat(S, 'cloud');
    const hp = headW(S); S.hearts(1, T, hp.clone().add(new THREE.Vector3(-0.6, 0.6, 0)), hp.clone().add(new THREE.Vector3(-1.4, 1.0, 0)));
    S.stars(t < 0.6 ? S.dog : null, T, clamp(1 - t / 0.6), 1.6, 0.75);
    put(S, S.max, MAXC, -0.45, { armR: [-1.65, 0, 0.15], armL: [-0.5, 0, -0.35], lean: -0.08, head: [-0.06, 0.2, 0.06] }, talk(T, 'm1', 'stareYell', 'laugh'));
    cam(C, T, u, [8.0, 2.8, 19.4], [8.2, 2.7, 18.6], [PCH[0] - 0.1, 2.0, PCH[1] - 0.3], null, 42, 0.008);
  });

  // ===== 4. "So Dad got out... the dog clippers." =====
  const DADC = [CHAIR[0] + 2.5, CHAIR[1] + 1.1];
  add(ls('n03') - 0.1, HOME, (T, t, u, S, C) => {
    home(S); S.washer(T, 0);
    const up = smooth(w('n03', 3), w('n03', 5), T);
    put(S, S.dad, DADC, -0.2, { armR: [lerp(-0.4, -1.85, up), 0, lerp(-0.1, -0.45, up)], armL: [0, 0, 0.45], head: [-0.05 - 0.1 * up, 0.05, 0] }, up > 0.5 ? 'grin' : 'smile');
    S.clip(true, 0, T, -1.5 * up);
    const h = S.headPos(S.dad, 0);
    cam(C, T, u, [h.x - 0.5, h.y - 0.4, h.z + 10.6], [h.x - 0.4, h.y - 0.3, h.z + 9.2], [h.x + 0.2, h.y - 1.0, h.z], [h.x + 0.25, h.y - 0.8, h.z], 42, 0.008);
  }, { labels: [{ text: '🪒 DOG CLIPPERS', x: 0.5, y: 0.58, t0: w('n03', 5), color: '#7ad8ff' }] });

  // ===== 5. Dad: "Don't worry, girl. It's just a little buzz." (Pepper, nervous: the real fear) =====
  const PN = [10.0, 13.1];
  const DADN = [12.4, 12.2], DRY = -0.55;
  const nervous = (S, T, face = 'puppy', extra = {}) => {
    pep(S, PN[0], PN[1], 0.5, { sit: true, wag: 0, head: [0.05, -0.15 + 0.04 * Math.sin(T * 30), 0.03 * Math.sin(T * 26)], ears: 0.2, earsBack: 0.9, ...extra }, face, 0);
  };
  add(ls('d1') - 0.1, HOME, (T, t, u, S, C) => {
    home(S); S.washer(T, 0);
    nervous(S, T); coat(S, 'cloud');
    put(S, S.dad, DADN, DRY, { sit: true, lean: 0.22, armR: [-1.15, -0.35, 0.1], armL: [-0.3, 0, 0.25], head: [0.2, -0.55, 0.05] }, talk(T, 'd1', 'softTalk', 'smile'), -1.5);
    S.clip(true, 0, T);
    cam(C, T, u, [11.3, 3.2, 21.4], [11.3, 3.1, 20.4], [11.3, 2.3, 12.6], null, 42, 0.008);
  });

  // ===== 6. BZZZZZ! The clippers switch on: Pepper's face (shock, the fringe flies up) =====
  const tBz = le('d1') + 0.08;
  add(le('d1') + 0.02, HOME, (T, t, u, S, C) => {
    home(S); S.washer(T, 0);
    const on = T > tBz;
    nervous(S, T, on ? 'shock' : 'puppy', on ? { ears: 1, earsBack: 0, head: [-0.15, 0.25 * Math.sin(T * 9) * Math.exp(-(T - tBz) * 1.5), 0] } : {});
    coat(S, 'cloud', on ? clamp((T - tBz) / 0.12) * (0.75 + 0.25 * Math.sin(T * 40)) : 0, on ? 1.16 : 1);
    put(S, S.dad, DADN, DRY, { sit: true, lean: 0.25, armR: [-1.3, -0.5, 0.1], armL: [-0.3, 0, 0.25], head: [0.2, -0.55, 0.05] }, on ? 'gasp' : 'smile', -1.5);
    S.clip(true, on ? 1 : 0, T);
    const h = headW(S);
    cam(C, T, u, [h.x - 0.9, h.y + 0.35, h.z + 3.6], [h.x - 0.8, h.y + 0.3, h.z + 3.1], [h.x + 0.35, h.y - 0.1, h.z], null, 42, on && T < tBz + 0.5 ? 0.05 : 0.012);
  }, { stamps: [{ t0: tBz + 0.04, text: 'BZZZZZ!', color: '#ff6a5a', y: 0.3, hold: 1.1, size: 170 }] });

  // ===== 7. "...and Pepper was GONE!" ZOOMIES round Dad =====
  const ZC = [DADN[0] - 1.1, DADN[1] + 0.7], ZR = [2.4, 1.4];
  const tZ = w('n04', 2) - 0.08;
  add(tZ, HOME, (T, t, u, S, C) => {
    home(S); S.washer(T, 0);
    const a = -PI / 2 + (T - tZ) * 4.0;
    const pz = [ZC[0] + Math.cos(a) * ZR[0], ZC[1] + Math.sin(a) * ZR[1]], pd = [-Math.sin(a) * ZR[0], Math.cos(a) * ZR[1]];
    pep(S, pz[0], pz[1], Math.atan2(pd[0], pd[1]), { walk: T * 26, run: true, wag: T * 20, ears: 1, earsBack: 0.4 }, 'shock', 0);
    coat(S, 'cloud', 0.5 + 0.5 * Math.sin(T * 13));
    const look = Math.atan2(pz[0] - ZC[0], pz[1] - ZC[1]);
    put(S, S.dad, DADN, DRY, { sit: true, armR: [-2.5, 0, 0.1], armL: [-2.3, 0, -0.3], lean: -0.1, head: [-0.1, clamp(look - DRY, -0.9, 0.9), 0] }, 'shock', -1.5);
    S.clip(true, 1, T);
    cam(C, T, u, [ZC[0] + 0.2, 5.0, ZC[1] + 11.0], [ZC[0] + 0.2, 5.2, ZC[1] + 10.2], [ZC[0] + 0.1, 1.6, ZC[1] - 0.3], null, 44, 0.014);
  }, { stamps: [{ t0: tZ + 0.25, text: 'ZOOMIES!', color: '#ff8ad8', y: 0.24, hold: 1.3, size: 150 }] });

  // ===== 8. Lily: "She's under the table." (Pepper hiding, scared) ... "Again." (Lily's deadpan face) =====
  const UT = [TABLE[0] + 2.4, TABLE[1] + 0.3];
  const LILYK = [CHAIR[0] + 1.0, CHAIR[1] - 1.2];
  const UTRY = Math.atan2(5.35 - UT[0], 8.5 - UT[1]);
  add(ls('l1') - 0.1, HOME, (T, t, u, S, C) => {
    home(S); S.washer(T, 0);
    pep(S, UT[0], UT[1], UTRY, { lie: true, wag: 0, head: [0.1, 0.15 * Math.sin(T * 1.4), 0.1], ears: 0.2, earsBack: 0.9 }, 'puppy', 0);
    coat(S, 'cloud');
    cam(C, T, u, [5.2, 1.5, 8.7], [5.5, 1.45, 8.3], [UT[0], 0.95, UT[1]], null, 44, 0.006);
  }, { labels: [{ text: '📍 UNDER THE TABLE', x: 0.5, y: 0.205, t0: w('l1', 1), color: '#ffffff' }] });
  add(w('l1', 4) - 0.2, HOME, (T, t, u, S, C) => {
    home(S); S.washer(T, 0);
    put(S, S.lily, LILYK, 0.35, { armL: [0, 0, -0.35], armR: [0, 0, 0.35], head: [0.08, 0, 0.06] }, talk(T, 'l1', 'stareYell', 'stare'));
    const h = S.headPos(S.lily, 0), ry = 0.35;
    cam(C, T, u, [h.x + Math.sin(ry) * 5.4 + 0.3, h.y + 0.3, h.z + Math.cos(ry) * 5.4], [h.x + Math.sin(ry) * 5.0 + 0.3, h.y + 0.3, h.z + Math.cos(ry) * 5.0], [h.x, h.y + 0.35, h.z], null, 42, 0.006);
  }, { stamps: [{ t0: w('l1', 4), text: 'AGAIN. 🙄', color: '#ffffff', y: 0.2, hold: 1.0, size: 120 }] });

  // ===== 9. "One SWIPE..." (Dad, sitting on the floor, reaches under the table; a clump comes off; she bolts) =====
  const tSw = w('n05', 1) + 0.05, tFly = w('n05', 2) - 0.02, tWig = ls('m2') - 0.1;
  const DADT = [12.9, 3.7];
  const BOLT_RY = Math.atan2(TABLE[0] - 6.5 - UT[0], TABLE[1] + 2.5 - UT[1]);
  const MAXW = [TABLE[0] - 2.2, TABLE[1] + 6.6];
  const dadSit = (S, T, buzz = 1, face = 'determined') => {
    put(S, S.dad, DADT, -PI / 2, { sit: true, lean: 0.38, armR: [-1.45 + 0.08 * Math.sin(T * 6), 0.1, 0.1], armL: [-0.8, 0, 0.3], head: [0.2, 0, 0] }, face, -1.5);
    S.clip(true, buzz, T);
  };
  const bolt = (S, T) => { const k = clamp((T - tSw - 0.15) / 0.9); const p = lerpV([UT[0], 0, UT[1]], [TABLE[0] - 6.5, 0, TABLE[1] + 2.5], easeIn(k));
    pep(S, p[0], p[2], k > 0 ? BOLT_RY : UTRY, k > 0 ? { walk: T * 28, run: true, ears: 1, earsBack: 0.5 } : { lie: true, head: [0.1, 0, 0], ears: 0.2, earsBack: 0.9 }, k > 0 ? 'shock' : 'puppy', 0); };
  add(w('n05', 1) - 0.1, HOME, (T, t, u, S, C) => {
    home(S); S.washer(T, 0);
    dadSit(S, T, 1, 'determined');
    bolt(S, T); coat(S, 'cloud');
    const tip = S.clipTip();
    S.tufts(T > tSw ? tip : null, T - tSw, 8);
    if (T > tSw) S.clump(new THREE.Vector3(tip.x, tip.y + easeOut(clamp((T - tSw) / 0.3)) * 0.4, tip.z), 0.9, T * 3);
    cam(C, T, u, [5.4, 1.4, 8.8], [5.7, 1.35, 8.4], [UT[0] + 0.3, 1.0, UT[1] + 0.3], null, 44, T > tSw && T < tSw + 0.3 ? 0.05 : 0.008);
  }, { stamps: [{ t0: tSw, text: 'BZZT!', color: '#ff6a5a', y: 0.3, hold: 0.8, size: 150 }] });
  // "...and the fluff went FLYING!" (the clump sails across the kitchen and lands on Max's head)
  const clumpAt = (S, T) => {
    const k = clamp((T - tFly) / (tWig - tFly));
    const a = new THREE.Vector3(UT[0] - 0.8, 1.2, UT[1] + 2.6), b = S.headPos(S.max, 1.35);
    const p = new THREE.Vector3().lerpVectors(a, b, k); p.y += Math.sin(k * PI) * 4.2;
    return [p, k];
  };
  add(tFly, HOME, (T, t, u, S, C) => {
    home(S); S.washer(T, 0);
    dadSit(S, T, 1, T > tWig - 0.3 ? 'gasp' : 'shock');
    put(S, S.max, MAXW, 0.6, { armL: [-0.3, 0, -0.5], armR: [-0.3, 0, 0.5], head: [-0.25 * smooth(tFly, tFly + 0.5, T), 0.3, 0] }, T > tWig ? 'shock' : 'gasp');
    const [p, k] = clumpAt(S, T);
    if (k < 1) S.clump(p, 1.0, T * 6); S.wig(k >= 1, 1 + 0.25 * Math.exp(-(T - tWig) * 8));
    const fp = k < 1 ? p : S.headPos(S.max, 1.35); const fk = smooth(0, 1, k);
    cam(C, T, 0, [lerp(8.6, MAXW[0] + 0.6, fk), lerp(4.6, 3.6, fk), lerp(17.0, MAXW[1] + 6.4, fk)], null, [fp.x, lerp(fp.y, fp.y - 0.4, fk), fp.z], null, 46, T > tWig && T < tWig + 0.3 ? 0.05 : 0.01);
  }, { stamps: [{ t0: tWig + 0.02, text: 'FLOOF!', color: '#ffe11f', y: 0.3, hold: 1.0, size: 160 }] });

  // ===== 10. Max (in the fluff wig): "Why is my head... warm?" =====
  add(tWig + 0.25, HOME, (T, t, u, S, C) => {
    home(S); S.washer(T, 0);
    put(S, S.max, MAXW, 0.25, { armL: [-0.2, 0, -0.3], armR: [-0.2, 0, 0.3], head: [-0.22, 0.1 * Math.sin(T * 1.3), 0.08] }, talk(T, 'm2', 'sadTalk', 'stare'));
    S.wig(true);
    const h = S.headPos(S.max, 0), ry = 0.25;
    cam(C, T, u, [h.x + Math.sin(ry) * 4.4, h.y + 0.55, h.z + Math.cos(ry) * 4.4], [h.x + Math.sin(ry) * 3.8, h.y + 0.5, h.z + Math.cos(ry) * 3.8], [h.x, h.y + 0.6, h.z], null, 42, 0.006);
  });
  // "...warm?" Lily cracks up; the FLUFF WIG
  const LILYW = [MAXW[0] - 2.2, MAXW[1] + 0.2];
  add(w('m2', 4) - 0.1, HOME, (T, t, u, S, C) => {
    home(S); S.washer(T, 0);
    put(S, S.max, MAXW, 0.35, { armL: [-0.2, 0, -0.3], armR: [-0.2, 0, 0.3], head: [-0.25, 0.1, 0.05] }, talk(T, 'm2', 'sadTalk', 'worried'));
    S.wig(true);
    put(S, S.lily, LILYW, 0.45, { armR: [-1.6, 0, -0.35], armL: [-0.5, 0, -0.5], lean: 0.08 * Math.sin(T * 14), head: [-0.1, 0, 0.1] }, 'laugh');
    cam(C, T, u, [MAXW[0] - 1.1, 3.2, MAXW[1] + 9.4], [MAXW[0] - 1.1, 3.1, MAXW[1] + 8.8], [MAXW[0] - 1.1, 2.6, MAXW[1]], null, 42, 0.008);
  }, { stamps: [{ t0: w('m2', 4) + 0.05, text: 'FLUFF WIG! 🐶', color: '#ffe11f', y: 0.56, hold: 1.2, size: 120 }] });

  const LRY = -0.7, DADL = [LILYW[0] - Math.sin(LRY) * 3.8, LILYW[1] - Math.cos(LRY) * 3.8];
  // ===== 11. "Then Lily heard it." (her face: listening; the clippers still buzzing behind) / "[gasps] Dad!" =====
  add(ls('n06') - 0.1, HOME, (T, t, u, S, C) => {
    home(S); S.washer(T, 0);
    const turn = smooth(ls('n06') + 0.1, le('n06'), T), g = T > ls('l2');
    put(S, S.lily, LILYW, LRY, { armL: [0, 0, -0.3], armR: [g ? -1.4 : 0, 0, 0.3], head: [0.05, g ? 0 : 0.55 * turn, g ? 0 : 0.18 * turn] }, g ? talk(T, 'l2', 'gasp', 'gasp') : 'stare');
    put(S, S.dad, DADL, LRY, { armR: [-1.6, 0, 0.2], armL: [0, 0, 0.3], head: [0.2, 0, 0] }, 'smile');
    S.clip(true, 1, T);
    const h = S.headPos(S.lily, 0), ry = LRY;
    cam(C, T, u, [h.x + Math.sin(ry) * 4.6 - 0.2, h.y + 0.3, h.z + Math.cos(ry) * 4.6], [h.x + Math.sin(ry) * 3.7 - 0.2, h.y + 0.3, h.z + Math.cos(ry) * 3.7], [h.x + 0.2, h.y + 0.35, h.z], null, 42, g && T < ls('l2') + 0.3 ? 0.03 : 0.005);
  }, { stamps: [{ t0: ls('l2') + 0.05, text: '💡', color: '#ffe11f', y: 0.24, x: 0.78, hold: 1.0, size: 170 }] });

  // ===== 12. "The clippers hum..." (close on them, buzzing; Dad's face above) =====
  add(w('l2', 1) - 0.1, HOME, (T, t, u, S, C) => {
    home(S); S.washer(T, 0);
    put(S, S.dad, DADL, LRY + 0.3, { armR: [-1.55, 0, -0.55], armL: [0, 0, 0.3], head: [0.12, -0.3, 0.05] }, 'gasp');
    S.clip(true, 1, T, -1.5);
    const h = S.headPos(S.dad, 0), ry = LRY + 0.3;
    cam(C, T, u, [h.x + Math.sin(ry) * 8.2, h.y - 0.5, h.z + Math.cos(ry) * 8.2], [h.x + Math.sin(ry) * 7.2, h.y - 0.45, h.z + Math.cos(ry) * 7.2], [h.x, h.y - 1.05, h.z], null, 42, 0.01);
  }, { labels: [{ text: '🪒 BZZZZ...', x: 0.5, y: 0.58, t0: w('l2', 1), color: '#7ad8ff' }] });

  // ===== 13. "...just like the washing machine!" THE FLASHBACK: this morning, asleep on it =====
  add(w('l2', 6) - 0.05, FLASH, (T, t, u, S, C) => {
    home(S);
    onWasher(S, T, 1, 'sleep'); coat(S, 'cloud');
    S.zzz(headW(S), T, 1, 0.5);
    cam(C, T, u, [WX - 1.2, 3.9, WZ + 8.6], [WX - 0.9, 3.9, WZ + 7.0], [WX, 2.9, WZ], [WX, 3.1, WZ], 42, 0.006);
  }, { labels: [{ text: '⏪ THIS MORNING...', x: 0.5, y: 0.205, t0: w('l2', 6), color: '#ffe11f' }] });

  // ===== 14. "On went her blanket... on went the machine... and Pepper fell fast asleep." =====
  const tBl = w('n07', 3) - 0.05, tOn = w('n07', 7), tJ = w('n07', 9) - 0.05, tSl = w('n07', 12);
  const LB = [WX - 2.2, WZ + 2.3], PB = [WX + 0.1, WZ + 3.5];
  add(ls('n07') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    const run = T > tOn ? 1 : 0;
    const [dx, dy] = S.washer(T, run);
    const dk = smooth(tBl, tBl + 0.35, T);
    const press = smooth(tOn - 0.35, tOn - 0.05, T) * (1 - smooth(tOn + 0.25, tOn + 0.55, T));
    put(S, S.lily, LB, 1.15, T < tBl + 0.2 ? { armL: [-2.2, 0, -0.2], armR: [-2.2, 0, 0.2], head: [-0.1, 0, 0] } : { armL: [-0.3, 0, -0.3], armR: [-0.4 - 1.0 * press, 0, 0.1], head: [0.05, -0.6, 0] }, T < tBl ? 'smile' : 'grin');
    if (T < tBl) S.blanket('hand', 0, [0, 0], S.lily); else S.blanket('washer', dk, [dx, dy]);
    // Pepper: waits on the floor, hops up, curls up, falls asleep
    const jk = smooth(tJ, tJ + 0.55, T);
    if (jk <= 0) pep(S, PB[0], PB[1], 0.25, { sit: true, wag: T * 8, head: [-0.2, 0.2 * Math.sin(T * 1.5), 0.1], ears: 0.6, earsBack: 0.3 }, 'puppy', 0);
    else if (jk < 1) { const p = lerpV([PB[0], 0, PB[1]], [WX + dx, WASH_TOP + 0.14 + dy, WZ - 0.15], jk); pep(S, p[0], p[2], lerp(PI - 0.3, 0, jk), { walk: 0, head: [0.2, 0, 0], ears: 1 }, 'happy', p[1] + Math.sin(jk * PI) * 1.4); }
    else { const sk = smooth(tSl - 0.6, tSl, T); pep(S, WX + dx, WZ - 0.15, 0, { lie: true, wag: (1 - sk) * T * 8, head: [0.32 * sk, 0.06 * Math.sin(T * 0.9), 0.12 * sk], ears: lerp(0.6, 0.15, sk) }, sk > 0.6 ? 'sleep' : 'happy', WASH_TOP + 0.14 + dy); }
    coat(S, 'cloud');
    S.zzz(T > tSl ? headW(S) : null, T, clamp((T - tSl) / 0.3), 0.5);
    cam(C, T, u, [WX - 0.7, 4.7, WZ + 12.2], [WX - 0.5, 4.5, WZ + 10.4], [WX - 0.6, 2.6, WZ + 1.0], [WX - 0.3, 3.1, WZ + 0.4], 44, 0.008);
  }, { labels: [{ text: '🧺 HER BLANKET', x: 0.29, y: 0.205, t0: w('n07', 3), color: '#c9a8ff', until: tOn - 0.05 }, { text: '🫧 HMMMM...', x: 0.5, y: 0.205, t0: tOn, color: '#7ad8ff' }] });

  // ===== 15. "Trim... trim... trim. She just snored." (Dad trims her gently while she sleeps) =====
  const trims = [w('n08', 0), w('n08', 1), w('n08', 2)];
  const DTR = [9.1, 7.15];
  add(ls('n08') - 0.05, HOME, (T, t, u, S, C) => {
    home(S);
    const [dx, dy] = S.washer(T, 1);
    S.blanket('washer', 1, [dx, dy]);
    const n = trims.filter((x) => T > x + 0.1).length, p = n / 3;
    pep(S, WX + dx, WZ - 0.15, 0, { lie: true, wag: 0, head: [0.32, 0.06 * Math.sin(T * 0.9), 0.12], ears: 0.15 }, 'sleep', WASH_TOP + 0.14 + dy);
    S.fluffy(lerp(1, 0.8, p), 0.8); S.cloud(1 - p);
    const sweep = Math.sin(T * 3.1);
    put(S, S.dad, DTR, Math.atan2(WX - DTR[0], WZ - 0.1 - DTR[1]), { armR: [-1.3, 0.25 * sweep, 0.15], armL: [-0.2, 0, 0.3], head: [0.32, 0, 0], lean: 0.12 }, 'smile');
    S.clip(true, 0.6, T);
    const last = trims.filter((x) => T > x).pop();
    S.tufts(last != null ? S.clipTip() : null, last != null ? T - last : 0, 10);
    const snore = T > w('n08', 5) - 0.1;
    S.zzz(headW(S), T, 1, snore ? 0.75 : 0.5);
    const h = headW(S), dh = S.headPos(S.dad, 0);
    const mid = [(h.x + dh.x) / 2, (h.y + dh.y) / 2 - 0.1, (h.z + dh.z) / 2];
    cam(C, T, u, [mid[0] + 1.9, mid[1] + 0.8, mid[2] + 6.2], [mid[0] + 1.7, mid[1] + 0.6, mid[2] + 5.3], mid, null, 42, 0.006);
  }, { labels: [{ text: '🤫 SHHH...', x: 0.5, y: 0.205, t0: trims[0], color: '#ffffff' }],
    stamps: trims.map((x, i) => ({ t0: x + 0.02, text: 'TRIM!', color: '#7ad8ff', y: 0.3 + i * 0.03, x: [0.3, 0.7, 0.5][i], hold: 0.35, size: 110 })) });

  // ===== 16. "And when she woke up... Pepper could finally SEE!" The neat, tidy Pepper; SHOW-READY 10 -> 20 =====
  const tWk = w('n09', 3);
  add(ls('n09') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    const [dx, dy] = S.washer(T, 1);
    S.blanket('washer', 1, [dx, dy]);
    const up = smooth(tWk, tWk + 0.4, T);
    if (up < 0.5) pep(S, WX + dx, WZ - 0.15, 0, { lie: true, head: [0.32 * (1 - up * 2), 0, 0.12], ears: 0.15 + up }, T > tWk ? 'yawn' : 'sleep', WASH_TOP + 0.14 + dy);
    else pep(S, WX + dx, WZ + 0.1, 0, { sit: true, wag: T * 12, head: [-0.12, 0.1 * Math.sin(T * 1.4), 0.1], ears: 1, tilt: 0.1 }, T > T_CLEAN ? 'happy' : 'puppy', WASH_TOP + 0.14 + dy);
    coat(S, 'neat');
    S.sparkle(clamp((T - T_CLEAN + 0.3) / 0.4), T);
    S.zzz(T < tWk ? headW(S) : null, T, 1, 0.5);
    const h = headW(S);
    const k = easeOut(clamp((T - ls('n09')) / (le('n09') - ls('n09') + 0.4)));
    cam(C, T, k, [h.x + 0.1, h.y + 0.9, h.z + 8.4], [h.x + 0.05, h.y + 0.25, h.z + 3.9], [h.x, h.y - 0.6, h.z], [h.x, h.y - 0.2, h.z], 42, 0.006, (x) => x);
  }, { pulse0: { t0: T_CLEAN }, stamps: [{ t0: T_CLEAN + 0.05, text: '+10% ⭐', color: '#5aff7a', y: 0.3, hold: 1.4, size: 160 }] });

  // ===== 17. Max, still in the fluff wig: "Look, Pepper! I look like YOU!" (Pepper, neat, on top: a head tilt) =====
  const MXL = [WX - 0.5, WZ + 2.8];
  add(ls('m3') - 0.12, HOME, (T, t, u, S, C) => {
    home(S);
    const [dx, dy] = S.washer(T, 1);
    S.blanket('washer', 1, [dx, dy]);
    pep(S, WX + dx, WZ + 0.1, 0.15, { sit: true, wag: T * 10, head: [-0.1, -0.15, 0.35 * smooth(w('m3', 3), w('m3', 5), T)], ears: 0.9 }, T > w('m3', 3) ? 'side' : 'happy', WASH_TOP + 0.14 + dy);
    coat(S, 'neat'); S.sparkle(0.5, T);
    put(S, S.max, MXL, 0.1, { armL: [-2.6, 0, -0.5], armR: [-2.6, 0, 0.5], head: [-0.15, 0, 0.1] }, talk(T, 'm3', 'hugeGrin', 'grin'));
    S.wig(true);
    cam(C, T, u, [WX - 0.3, 4.0, WZ + 10.6], [WX - 0.3, 4.0, WZ + 9.9], [WX - 0.3, 3.75, WZ + 1.6], null, 42, 0.008);
  });

  // ===== 18. "Twenty percent! Twenty eight days to go!" (her face, happy; DAYS LEFT 29 -> 28) =====
  add(ls('n10') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    const [dx, dy] = S.washer(T, 1);
    S.blanket('washer', 1, [dx, dy]);
    pep(S, WX + dx, WZ + 0.1, 0.1, { sit: true, wag: T * 14, head: [-0.15, 0, 0.25 * Math.sin(T * 1.2)], ears: 1, tilt: 0.2 }, 'puppy', WASH_TOP + 0.14 + dy);
    coat(S, 'neat'); S.sparkle(0.6, T);
    const d = headW(S);
    cam(C, T, u, [d.x + 0.4, d.y + 0.55, d.z + 5.4], [d.x + 0.3, d.y + 0.45, d.z + 4.4], [d.x, d.y - 0.35, d.z], null, 42, 0.005);
  }, { pulse0: { t0: w('n10', 0) }, pulseD: { t0: T_DAYS }, stamps: [{ t0: T_DAYS + 0.05, text: '28 DAYS TO GO', color: '#ffffff', y: 0.27, hold: 1.4, size: 120 }] });

  // ===== 19. The vote: TEETH or SIT =====
  END = le('n12') + 0.25;
  add(ls('n11') - 0.1, VOTEFX, (T, t, u, S, C) => {
    home(S); S.show('vote'); S.sunAt(VOTE[0], VOTE[1] + 6, 0.6); S.chair.visible = false;
    const d1 = S.dog, d2 = S.dog2;
    S.fluffy(0.8, 0.8); S.cloud(0);
    d1.root.scale.setScalar(0.95); d2.root.scale.setScalar(0.95);
    S.pet(d1, VOTE[0] - 2.2, VOTE[1] + 2.2, 0.2, { sit: true, wag: T * 8, head: [0.1, 0.3 * Math.sin(T * 1.6), 0.15], earsBack: 0.5, ears: 0.3 }, 'shock', 0);
    S.pet(d2, VOTE[0] + 2.6, VOTE[1] + 2.0, -0.2, { sit: true, wag: T * 15, head: [-0.35, 0, 0.3 * Math.sin(T * 1.3)], ears: 1, tilt: 0.25 }, 'happy', 0);
    S.brush.rotation.z = -0.55 + 0.12 * Math.sin(T * 7); S.brush.position.y = 2.2 + 0.1 * Math.sin(T * 2.2);
    S.bone.position.y = 0.75 + 0.06 * Math.sin(T * 2.4); S.bone.rotation.y = 0.5 + 0.2 * Math.sin(T * 1.1);
    cam(C, T, u, [VOTE[0], 3.6, VOTE[1] + 21.0], [VOTE[0], 3.5, VOTE[1] + 20.2], [VOTE[0], 2.7, VOTE[1] + 1.5], null, 42, 0.006);
  }, { vote: { tA: w('n11', 11) - 0.05, tB: w('n11', 3) - 0.05, tNow: w('n12', 0) - 0.05 } });
  return { shots };
}

// ================= 2D: the HUD, labels, stamps, the vote screen, the end card =================
const FONT = (px) => `900 ${px}px Montserrat, 'Noto Color Emoji'`;
function pill(ctx, text, cx, cy, size, color, age) {
  const s = age < 0.08 ? 0.6 + 0.6 * (age / 0.08) : age < 0.18 ? 1.2 - 0.2 * ((age - 0.08) / 0.1) : 1;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.font = FONT(size); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let tw = ctx.measureText(text).width;
  const maxW = 920; if (tw + size * 1.2 > maxW) { size = Math.floor(size * (maxW - size * 1.2) / tw); ctx.font = FONT(size); tw = ctx.measureText(text).width; }
  const ph = size * 1.5, pw = tw + size * 1.2;
  ctx.fillStyle = 'rgba(10,18,36,0.82)';
  ctx.beginPath(); ctx.roundRect(-pw / 2, -ph / 2, pw, ph, ph / 2); ctx.fill();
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
const popS = (a) => (a < 0 ? 0 : a < 0.1 ? 0.5 + 0.7 * (a / 0.1) : a < 0.2 ? 1.2 - 0.2 * ((a - 0.1) / 0.1) : 1);
// the HUD: DAY, DAYS LEFT (29 -> 28 on "twenty eight") and SHOW-READY (10 -> 20 when she can finally see)
function hud(ctx, T, W, H, x) {
  const a = T - HUD0; if (a < 0) return;
  const s = popS(a);
  const cy = H * 0.1, bw = 286, bh = 132, gap = 22;
  const pz = x.pulse0 ? clamp(1 - Math.abs(T - x.pulse0.t0 - 0.25) / 0.45) : 0;
  const pd = x.pulseD ? clamp(1 - Math.abs(T - x.pulseD.t0 - 0.25) / 0.45) : 0;
  const rk = clamp((T - T_CLEAN) / 0.6), ready = Math.round(READY0 + (READY1 - READY0) * rk);
  const days = T >= T_DAYS ? DAYS1 : DAYS0;
  const boxes = [
    { label: '📅 DAYS LEFT', val: String(days), color: '#ffe11f', cx: W / 2 - bw / 2 - gap / 2, pulse: pd, pc: '255,225,31' },
    { label: '⭐ SHOW-READY', val: ready + '%', color: ready === 0 ? '#ff5a4a' : '#5aff7a', cx: W / 2 + bw / 2 + gap / 2, pulse: pz, pc: '90,255,122' },
  ];
  for (const b of boxes) {
    ctx.save(); ctx.translate(b.cx, cy); const k = s * (1 + 0.18 * (b.pulse || 0)); ctx.scale(k, k);
    ctx.fillStyle = 'rgba(12,16,30,0.86)'; ctx.beginPath(); ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 26); ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = b.pulse ? `rgba(${b.pc},${0.4 + 0.6 * b.pulse})` : 'rgba(255,255,255,0.25)'; ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = FONT(30); ctx.fillStyle = '#c8d2e8'; ctx.fillText(b.label, 0, -34);
    ctx.font = FONT(70); ctx.fillStyle = b.color; ctx.fillText(b.val, 0, 22);
    ctx.restore();
  }
  // the day tag above the boxes
  ctx.save(); ctx.translate(W / 2, cy - bh / 2 - 26); ctx.scale(s, s); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = FONT(30); const tw = ctx.measureText(`DAY ${DAY}`).width;
  ctx.fillStyle = '#ffe11f'; ctx.beginPath(); ctx.roundRect(-tw / 2 - 20, -22, tw + 40, 44, 22); ctx.fill();
  ctx.fillStyle = '#14141e'; ctx.fillText(`DAY ${DAY}`, 0, 2); ctx.restore();
}
export function overlay(ctx, T, W, H, i) {
  const x = EXTRA[i];
  if (!x) return;
  hud(ctx, T, W, H, x);
  if (x.banner && T >= x.banner.t0 && T <= x.banner.until) {
    const a = T - x.banner.t0, s = popS(a), out = clamp((x.banner.until - T) / 0.2);
    ctx.save(); ctx.globalAlpha = out; ctx.translate(W / 2, H * 0.215); ctx.rotate(-0.03); ctx.scale(s, s);
    const bw = 860, bh = 120, txt = `DAY ${DAY}: THE HAIRCUT ✂️`;
    ctx.fillStyle = '#7ad8ff'; ctx.beginPath(); ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 18); ctx.fill();
    ctx.lineWidth = 8; ctx.strokeStyle = '#1a1a1a'; ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; let px = 64; ctx.font = FONT(px); ctx.fillStyle = '#1a1a1a';
    while (ctx.measureText(txt).width > bw - 50) { px -= 2; ctx.font = FONT(px); }
    ctx.fillText(txt, 0, 4);
    ctx.restore();
  }
  if (x.labels) for (const l of x.labels) {
    if (T < l.t0 || (l.until && T > l.until)) continue;
    pill(ctx, l.text, W * l.x, H * l.y, 54, l.color || '#ffffff', T - l.t0);
  }
  if (x.stamps) for (const st of x.stamps) {
    if (T < st.t0) continue;
    const a = T - st.t0, hold = st.hold ?? 1.2, s = a < 0.1 ? 2.2 - 1.2 * (a / 0.1) : 1, op = 1 - clamp((a - hold) / 0.25);
    if (op <= 0) continue;
    ctx.save(); ctx.globalAlpha = op; ctx.translate(W * (st.x ?? 0.5), H * st.y); ctx.rotate(-0.06); ctx.scale(s, s);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    bigText(ctx, st.text, 0, 0, st.size || 170, st.color, W * 0.86);
    ctx.restore();
  }
  if (x.vote) {
    const v = x.vote;
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const a0 = T - (Math.min(v.tA, v.tB) - 1.2);
    if (a0 > 0) { ctx.save(); ctx.translate(W / 2, H * 0.2); const s = popS(a0); ctx.scale(s, s); bigText(ctx, 'COMMENT ONE WORD 👇', 0, 0, 66, '#ffffff', W * 0.9); ctx.restore(); }
    for (const [o, cx, t0] of [[VOTE_A, W * 0.27, v.tA], [VOTE_B, W * 0.73, v.tB]]) {
      const a = T - t0; if (a < 0) continue;
      const hi = clamp(1 - Math.abs(a - 0.3) / 0.5);
      ctx.save(); ctx.translate(cx, H * 0.285); const s = popS(a) * (1 + 0.12 * hi); ctx.scale(s, s);
      bigText(ctx, o.word, 0, 0, 150, '#ffffff', W * 0.44, '#14141e');
      ctx.restore();
      ctx.save(); ctx.translate(cx, H * 0.352); ctx.globalAlpha = clamp(a / 0.2);
      bigText(ctx, o.emoji + ' ' + o.sub, 0, 0, 40, o.color, W * 0.44, '#14141e');
      ctx.restore();
    }
    if (T > v.tNow) { const a = T - v.tNow; const k = 1 + 0.06 * Math.sin(a * 9); ctx.save(); ctx.translate(W / 2, H * 0.425); ctx.scale(popS(a) * k, popS(a) * k);
      ctx.fillStyle = '#ffe11f'; ctx.beginPath(); ctx.roundRect(-230, -52, 460, 104, 52); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#14141e'; ctx.stroke();
      ctx.font = FONT(58); ctx.fillStyle = '#14141e'; ctx.fillText('VOTE NOW 🗳️', 0, 4); ctx.restore(); }
    const e = clamp((T - END) / 0.35);
    if (e > 0) {
      ctx.globalAlpha = e;
      bigText(ctx, `DAY ${DAY + 1} STARTS WITH YOUR CHOICE ➜`, W / 2, H * 0.75, 52, '#ffe11f', W * 0.9);
      bigText(ctx, `🐶 PEPPER'S 30-DAY GLOW-UP · DAY ${DAY}`, W / 2, H * 0.81, 40, '#ffffff', W * 0.9);
    }
    ctx.restore();
  }
}
