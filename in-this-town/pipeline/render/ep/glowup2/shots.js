// Shot list for "Pepper's 30-Day Glow-Up: Day 2" (the bath; our own daily vote series).
// The signature start: Pepper's face in her bed (still a mess; the yellow rubber duck tucked beside her: the loop
// clue) reacts to "YOU VOTED: BATH" (the real count on screen). Max: "How hard can it be?" Step one: zoomies round the
// kitchen; she ends up under the table (Lily: "Again."). Step two: stiff as a plank over the tub, legs out, Max holding
// on. Step three: the water: she shakes and Max gets the bath (Lily: "Who's getting the bath here?"). Then Lily
// remembers what Pepper keeps in her bed: the duck, big. One squeak and Pepper jumps in by herself; bubbles, shampoo,
// scrub scrub scrub; the mess comes off; for the first time ever, she's clean: a fluffy cloud, SHOW-READY 0% -> 10%.
// Max: "She looks like a CLOUD!", and she shakes on him again. 29 days to go. The vote: HAIRCUT or SIT.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeHome, DOGP, TABLE, SHOW, VOTE, BATH, TUBP, TUB_RIM } from './sets.js';

export const makers = { home: () => makeHome() };
export const captionStyle = { size: 96, weight: 900, stroke: 0.16, shadow: 0.5, y: 0.73, color: '#ffffff', voiceColor: '#ffe11f', voiceScale: 1.2 };
export const style = { roblox: true };

// the series state for this day
export const DAY = 2, DAYS_LEFT = 29, READY0 = 0, READY1 = 10;
export const VOTED = { word: 'BATH', emoji: '🛁', counts: '🛁 BATH 4  ·  🐾 SIT 1' };   // real comments, one per person per platform
export const VOTE_A = { word: 'HAIRCUT', emoji: '✂️', sub: 'her first trim', color: '#7ad8ff' };
export const VOTE_B = { word: 'SIT', emoji: '🐾', sub: 'just ONE sit', color: '#ffd34d' };

const EXTRA = [];
let END = 0, HUD0 = 0, T_CLEAN = 1e9;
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
  const BATHFX = { exposure: 0.94, bloom: [0.22, 0.45, 0.95], vignette: 0.3, sat: 1.2 };
  const VOTEFX = { exposure: 1.0, bloom: [0.25, 0.5, 0.9], vignette: 0.22, sat: 1.12 };
  const talk = (T, id, open = 'yell', shut = 'smile') => { const l = line(id); if (T < l.s || T > l.e) return shut; return l.words.some((q) => T >= q.s && T <= q.e + 0.04) && Math.sin(T * 26) > -0.3 ? open : shut; };
  const home = (S, where = null) => { S.reset(); S.cat.root.scale.setScalar(0.5); S.show(where); };
  const D0 = DOGP[0], D1 = DOGP[1];
  const put = (S, c, at, ry, pose, face, dy = 0) => { S.put(c, at[0], at[1], ry, pose, face, dy); return c; };
  const pep = (S, x, z, ry, pose, face = 'happy', y = 0, stink = 1, T = 0) => { S.pet(S.dog, x, z, ry, pose, face, y); S.stink(S.dog, T, stink); return S.dog; };
  const BED_Y = 0.24;
  const BX = BATH[0], BZ = BATH[1];
  const MAT = [BX + 0.5, BZ + 3.4];               // the bath mat
  const shakeAmt = (T, t0, d = 0.9) => (T > t0 && T < t0 + d ? Math.sin((T - t0) * 48) * (1 - (T - t0) / d) : 0);
  const doShake = (S, sh) => { S.dog.body.rotation.z = sh * 0.45; S.dog.body.rotation.y = sh * 0.25; };
  const bodyAt = (S) => { S.dog.root.updateMatrixWorld(true); const v = new THREE.Vector3(0, 0.3, 0); S.dog.body.localToWorld(v); return v; };
  const bath = (S, T) => { home(S, 'bath'); S.sunAt(BX, BZ + 4, 0.5); S.bedDuck.visible = false; };
  HUD0 = 0.0;
  T_CLEAN = w('n09', 8) + 0.05;

  // ===== 1. THE HOOK: Pepper's face reacts to YOU VOTED: BATH (the duck in her bed beside her) =====
  const tBath = w('n01', 2);
  add(0, HOME, (T, t, u, S, C) => {
    home(S);
    const sh = T > tBath ? 1 : 0;
    pep(S, D0, D1, -0.25, { wag: sh ? 0 : T * 14, head: [sh ? 0.15 : 0.05, sh ? 0 : 0.1 * Math.sin(T * 2.2), sh ? 0 : 0.12 * Math.sin(T * 1.7)], ears: sh ? 0.0 : 0.7, earsBack: sh ? 1 : 0 },
      T > tBath + 0.9 ? 'teary' : sh ? 'shock' : 'happy', BED_Y, 1, T);
    const k = easeOut(clamp(T / 3.2));
    const punch = sh ? easeOut(clamp((T - tBath) / 0.25)) : 0;
    cam(C, T, k, [D0 + 0.4 - punch * 0.2, 1.9 - punch * 0.2, D1 + 3.6 - punch * 0.9], [D0 + 0.9, 2.3, D1 + 4.6], [D0 - 0.3, 1.35, D1 + 0.25], [D0 - 0.4, 1.2, D1], 42, sh && T < tBath + 0.35 ? 0.05 : 0.01, (x) => x);
  }, { stamps: [{ t0: 0.12, text: 'YOU VOTED: BATH 🛁', color: '#7ad8ff', y: 0.3, hold: 1.6, size: 112 }],
    labels: [{ text: VOTED.counts, x: 0.5, y: 0.375, t0: w('n01', 2) + 0.1, color: '#ffffff', until: ls('m1') - 0.05 }],
    banner: { t0: w('n02', 0), until: ls('m1') - 0.05 } });

  // a close shot on a character's face: from d0 to d1 in front of them, side = sideways offset, dy = camera height, ly = look height
  const face = (S, C, T, u, c, d0, d1, side = 0, dy = 0.2, ly = -0.15, fov = 42, shake = 0.006) => {
    const h = S.headPos(c, 0), ry = c.root.rotation.y, fx = Math.sin(ry), fz = Math.cos(ry), sx = Math.cos(ry), sz = -Math.sin(ry);
    cam(C, T, u, [h.x + fx * d0 + sx * side, h.y + dy, h.z + fz * d0 + sz * side], [h.x + fx * d1 + sx * side, h.y + dy, h.z + fz * d1 + sz * side], [h.x, h.y + ly, h.z], null, fov, shake);
  };

  // ===== 2. Max: "How hard can it be?" (the duck still in her bed) =====
  add(ls('m1') - 0.12, HOME, (T, t, u, S, C) => {
    home(S);
    pep(S, D0, D1, 0.4, { wag: 0, head: [0.05, 0.35, 0.1], ears: 0.2, earsBack: 0.8 }, 'side', BED_Y, 1, T);
    put(S, S.max, [D0 + 1.9, D1 + 1.6], -0.3, { armL: [0, 0, -0.2], armR: [0, 0, 0.2], lean: -0.06, head: [-0.08, 0, 0.05] }, talk(T, 'm1', 'grin', 'smirk'));
    cam(C, T, u, [D0 + 1.0, 4.2, D1 + 12.0], [D0 + 1.0, 4.0, D1 + 11.0], [D0 + 1.0, 2.6, D1 + 1.0], null, 42, 0.008);
  });

  // ===== 3. Step one: get Pepper to the bathroom. Zoomies! =====
  const ZC = [D0, D1 + 3.4], ZR = [2.4, 1.6];
  const zoom = (a) => [ZC[0] + Math.cos(a) * ZR[0], ZC[1] + Math.sin(a) * ZR[1]];
  add(ls('n03') - 0.05, HOME, (T, t, u, S, C) => {
    home(S);
    const t0 = ls('n03') + 0.35, a = T < t0 ? -PI / 2 : -PI / 2 + (T - t0) * 3.6;
    const pz = T < t0 ? [D0, D1] : zoom(a), pd = [-Math.sin(a) * ZR[0], Math.cos(a) * ZR[1]];
    pep(S, pz[0], pz[1], T < t0 ? 0.3 : Math.atan2(pd[0], pd[1]), T < t0 ? { wag: T * 14, head: [0, 0.3, 0] } : { walk: T * 26, run: true, wag: T * 20, ears: 1 }, T < t0 ? 'side' : 'lick', T < t0 ? BED_Y : 0, 0.6, T);
    const am = a - 1.3, mz = zoom(am), md = [-Math.sin(am) * ZR[0], Math.cos(am) * ZR[1]];
    put(S, S.max, T < t0 ? [D0 + 1.9, D1 + 1.6] : mz, T < t0 ? -0.3 : Math.atan2(md[0], md[1]), T < t0 ? { armL: [-1.4, 0, -0.2], armR: [-1.4, 0, 0.2] } : { walk: T * 16, armL: [-1.3, 0, -0.3], armR: [-1.3, 0, 0.3], lean: 0.15 }, T < t0 ? 'determined' : 'gasp');
    cam(C, T, u, [D0 + 0.4, 6.0, D1 + 17.0], [D0 + 0.4, 6.4, D1 + 16.0], [D0 + 0.2, 1.5, D1 + 3.0], null, 44, 0.012);
  }, { labels: [{ text: 'STEP 1: CATCH HER 🏃', x: 0.5, y: 0.205, t0: w('n03', 0), color: '#ffe11f' }],
    stamps: [{ t0: ls('n03') + 0.9, text: 'ZOOMIES!', color: '#ff8ad8', y: 0.33, hold: 1.4, size: 150 }] });

  // ===== 4. Lily: "She's under the table." (Pepper, smug, under it) ... "Again." (Lily's deadpan face) =====
  const UT = [TABLE[0] + 0.8, TABLE[1] + 0.3];
  const lilyK = [D0 - 3.2, D1 + 2.4];
  add(ls('l1') - 0.15, HOME, (T, t, u, S, C) => {
    home(S);
    pep(S, UT[0], UT[1], -0.85, { lie: true, wag: T * 8, head: [0.1, 0.2 * Math.sin(T * 1.4), 0.1], ears: 0.4 }, 'smug', 0, 0.5, T);
    cam(C, T, u, [3.0, 1.55, 8.2], [3.4, 1.45, 7.8], [UT[0], 0.8, UT[1]], null, 44, 0.006);
  }, { labels: [{ text: '📍 UNDER THE TABLE', x: 0.5, y: 0.205, t0: w('l1', 1), color: '#ffffff' }] });
  add(w('l1', 4) - 0.2, HOME, (T, t, u, S, C) => {
    home(S);
    put(S, S.lily, lilyK, 0.3, { armL: [0, 0, -0.35], armR: [0, 0, 0.35], head: [0.08, 0, 0.06] }, talk(T, 'l1', 'stareYell', 'stare'));
    face(S, C, T, u, S.lily, 5.6, 5.2, 0.3, 0.3, 0.35, 42);
  }, { stamps: [{ t0: w('l1', 4), text: 'AGAIN. 🙄', color: '#ffffff', y: 0.2, hold: 1.0, size: 120 }] });

  // ===== 5. Step two: into the tub. The reverse angle, from behind the tub: Max holds her over it, she's stiff as a plank =====
  const MAXT = [BX + 0.5, BZ - 4.8];   // Max behind the tub (between it and the wall), facing the camera
  const plank = (S, T, face) => {
    put(S, S.max, MAXT, -0.8, { armL: [-1.45, 0, 0.3], armR: [-1.45, 0, -0.3], lean: 0.14 }, face);
    const wob = Math.sin(T * 11) * 0.05;
    pep(S, MAXT[0] - 1.9, MAXT[1] + 1.7, 0.3 + wob, { wag: 0, head: [-0.15, 0.1 * Math.sin(T * 2), 0], ears: 0.2, earsBack: 0.6 }, 'determined', 2.0 + 0.06 * Math.sin(T * 9), 0.6, T);
    S.dog.legs.forEach((l, i) => { l.rotation.x = (i < 2 ? -1.35 : 1.35); l.rotation.z = (i % 2 ? 1 : -1) * 0.3; });
  };
  add(ls('n04') - 0.05, BATHFX, (T, t, u, S, C) => {
    bath(S, T); S.tubFill(0.55, 0, T);
    plank(S, T, 'determined');
    cam(C, T, u, [BX - 0.4, 4.4, BZ + 6.0], [BX - 0.5, 4.3, BZ + 5.0], [BX - 0.5, 3.3, BZ - 3.4], null, 42, 0.01);
  }, { labels: [{ text: 'STEP 2: THE TUB 🛁', x: 0.5, y: 0.205, t0: w('n04', 0), color: '#7ad8ff' }],
    stamps: [{ t0: w('n04', 6) + 0.35, text: 'NOPE.', color: '#ff6a5a', y: 0.33, hold: 1.0, size: 160 }] });
  // m2: "Pepper! It's just WATER!": close on the two of them
  add(ls('m2') - 0.15, BATHFX, (T, t, u, S, C) => {
    bath(S, T); S.tubFill(0.55, 0, T);
    plank(S, T, talk(T, 'm2', 'yell', 'determined'));
    S.dog.setFace('side');
    const h = S.headPos(S.max, 0), d = S.dog.head.getWorldPosition(new THREE.Vector3());
    const mid = [(h.x + d.x) / 2, (h.y + d.y) / 2 + 0.1, (h.z + d.z) / 2];
    cam(C, T, u, [mid[0] + 0.3, mid[1] + 0.3, BZ + 2.4], [mid[0] + 0.25, mid[1] + 0.25, BZ + 1.6], mid, null, 44, 0.02);
  });

  // ===== 6. Step three: the water (the reverse angle). She shakes; Max gets the bath; she jumps out =====
  const tSplash = w('n05', 3) + 0.35;
  const PT = [BX - 0.2, BZ - 1.9];
  add(ls('n05') - 0.1, BATHFX, (T, t, u, S, C) => {
    bath(S, T); S.tubFill(0.6, 0.25, T);
    S.stream.visible = T > ls('n05') + 0.2;
    const sh = shakeAmt(T, tSplash, 1.0), out = smooth(tSplash + 0.9, tSplash + 1.5, T);
    const pz = lerpV([PT[0], PT[1]], [BX + 1.6, BZ + 3.8], easeOut(out));
    pep(S, pz[0], pz[1], out > 0.1 ? 0.3 : 0.1, { wag: out > 0 ? T * 14 : 0, head: [0, sh * 0.5, sh * 0.35], ears: 0.5 + sh * 0.4 }, out > 0.5 ? 'smug' : sh ? 'shock' : 'side', lerp(1.0, 0, out) + Math.sin(out * PI) * 2.6, 0.5, T);
    doShake(S, sh);
    S.wspray(bodyAt(S), T - tSplash, [0.15, -1.0]);
    const wet = T > tSplash + 0.2;
    S.maxWet(wet); S.drips(S.max, T, wet);
    put(S, S.max, [BX + 0.9, BZ - 4.8], -0.1, wet ? { armL: [-0.4, 0, -0.9], armR: [-0.4, 0, 0.9], head: [0.15, 0, 0] } : { armL: [-1.0, 0, 0.3], armR: [-1.0, 0, -0.3], lean: 0.12 }, wet ? 'shock' : 'determined');
    const shk = wet ? 0.1 * Math.exp(-(T - tSplash - 0.2) * 3) : 0.01;
    cam(C, T, u, [BX + 0.4, 4.3, BZ + 6.4], [BX + 0.4, 4.2, BZ + 5.6], [BX + 0.4, 3.2, BZ - 3.0], null, 42, shk);
  }, { labels: [{ text: 'STEP 3: THE WATER 💧', x: 0.5, y: 0.205, t0: w('n05', 0), color: '#7ad8ff' }],
    stamps: [{ t0: tSplash + 0.15, text: 'SPLASH!', color: '#7ad8ff', y: 0.33, hold: 1.0, size: 170 }] });

  // ===== 7. Lily laughs: "Who's getting the bath here?" (Max soaked, Pepper still dirty) =====
  const LILYB = [BX + 2.7, BZ + 2.4];
  add(ls('l2') - 0.15, BATHFX, (T, t, u, S, C) => {
    bath(S, T); S.tubFill(0.6, 0.25, T); S.stream.visible = true;
    S.maxWet(true); S.drips(S.max, T, true);
    put(S, S.max, [BX - 0.9, BZ + 1.9], 0.15, { armL: [-0.1, 0, -0.45], armR: [-0.1, 0, 0.45], head: [0.05, 0, 0] }, 'annoyed');
    pep(S, BX + 0.9, BZ + 4.6, 0.1, { sit: true, wag: T * 12, head: [0, 0.2, 0.15], ears: 0.8 }, 'smug', 0, 0.6, T);
    put(S, S.lily, LILYB, -0.3, { armL: [-0.3, 0, -0.6], armR: [-2.2, 0, 0.3], head: [-0.1, 0, 0.1] }, talk(T, 'l2', 'laugh', 'grin'));
    cam(C, T, u, [BX + 0.9, 4.8, BZ + 15.0], [BX + 0.9, 4.6, BZ + 14.4], [BX + 0.9, 2.9, BZ + 1.2], null, 42, 0.008);
  }, { labels: [{ text: '💦 MAX: SOAKED', x: 0.5, y: 0.205, t0: ls('l2'), color: '#7ad8ff' }, { text: '🐶 PEPPER: STILL DIRTY', x: 0.5, y: 0.27, t0: w('l2', 3), color: '#ffe11f' }] });

  // ===== 8. "Then Lily remembered..." (her face: the idea) "...what Pepper keeps in her bed." (the duck, big) =====
  add(ls('n06') - 0.05, BATHFX, (T, t, u, S, C) => {
    bath(S, T); S.tubFill(0.6, 0.25, T); S.stream.visible = true;
    const k = T > w('n06', 2);
    put(S, S.lily, LILYB, -0.3, k ? { armR: [-2.9, 0, 0.15], armL: [0, 0, -0.25], head: [-0.12, 0, 0] } : { armL: [0, 0, -0.3], armR: [-1.2, 0, 0.6], head: [0, 0.15, 0.1] }, k ? 'gasp' : 'smile');
    face(S, C, T, u, S.lily, 5.8, 5.2, 0.2, 0.3, 0.2, 42);
  }, { stamps: [{ t0: w('n06', 2), text: '💡', color: '#ffe11f', y: 0.24, x: 0.8, hold: 1.4, size: 180 }] });
  add(w('n06', 4) - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    S.bedDuck.rotation.y = 0.3 + Math.sin(T * 1.5) * 0.08;
    const bd = S.bedDuck.position;
    cam(C, T, u, [bd.x + 0.7, bd.y + 1.3, bd.z + 4.4], [bd.x + 0.4, bd.y + 0.8, bd.z + 2.8], [bd.x, bd.y + 0.2, bd.z], null, 40, 0.004);
  }, { stamps: [{ t0: w('n06', 8) + 0.1, text: '🦆 THE SECRET WEAPON', color: '#ffe11f', y: 0.3, hold: 1.6, size: 90 }] });

  // ===== 9. "One squeak, and Pepper jumped right in." =====
  const tSq = w('n07', 1) + 0.05, tJump = w('n07', 4) - 0.1;
  add(ls('n07') - 0.1, BATHFX, (T, t, u, S, C) => {
    bath(S, T); S.tubFill(0.7, 0.4, T);
    S.maxWet(true);
    put(S, S.lily, [BX - 0.6, BZ + 3.9], 0.2, { armR: [-2.2, 0, 0.35], armL: [0, 0, -0.25] }, T > tSq ? 'grin' : 'smile');
    S.duckIn(S.lily, T < tJump - 0.15);
    S.handDuck.scale.setScalar(T > tSq && T < tSq + 0.22 ? 0.6 : 0.75); if (T > tSq && T < tSq + 0.22) S.handDuck.scale.y = 0.45;
    S.tubDuck.visible = T >= tJump - 0.15; S.tubDuck.position.x = -1.8;
    put(S, S.max, [BX + 1.7, BZ - 4.8], -0.15, { armL: [-0.3, 0, -0.4], armR: [-0.3, 0, 0.4] }, T > tJump + 0.4 ? 'gasp' : 'annoyed');
    const jk = smooth(tJump, tJump + 0.6, T);
    const pz = lerpV([BX + 1.4, BZ + 4.8], [PT[0], PT[1]], jk);
    const y = lerp(0, 1.0, jk) + Math.sin(jk * PI) * 3.4;
    const look = Math.atan2((BX - 0.6) - pz[0], (BZ + 3.9) - pz[1]);
    pep(S, pz[0], pz[1], jk > 0 ? PI - 0.2 : look, { wag: T * 18, head: [jk > 0 ? -0.3 : -0.25, 0, 0.15], ears: T > tSq ? 1 : 0.4 }, T > tSq ? 'love' : 'side', y, 0.4, T);
    S.wspray(jk >= 1 ? new THREE.Vector3(PT[0], 2.4, PT[1]) : null, T - (tJump + 0.6));
    cam(C, T, u, [BX + 0.8, 4.6, BZ + 13.4], [BX + 0.8, 4.4, BZ + 12.6], [BX + 0.8, 2.6, BZ + 2.0], null, 44, jk >= 1 && T < tJump + 0.9 ? 0.06 : 0.01);
  }, { stamps: [{ t0: tSq, text: 'SQUEAK! 🦆', color: '#ffe11f', y: 0.215, hold: 0.9, size: 130 }, { t0: tJump + 0.55, text: 'SPLOOSH!', color: '#7ad8ff', y: 0.36, hold: 0.8, size: 150 }] });

  // ===== 10. "Bubbles. Shampoo. Scrub, scrub, scrub!" (the reverse angle: all three faces) =====
  add(ls('n08') - 0.05, BATHFX, (T, t, u, S, C) => {
    bath(S, T);
    const fk = smooth(ls('n08'), w('n08', 4) + 0.4, T);
    S.tubFill(0.7, 0.4 + 0.6 * fk, T); S.tubDuck.visible = true; S.tubDuck.position.x = -1.8 + Math.sin(T) * 0.2;
    S.maxWet(true);
    pep(S, BX + 0.2, BZ - 1.7, 0, { wag: T * 10, head: [-0.35, 0.15 * Math.sin(T * 3), 0.1], ears: 0.6 }, fk > 0.5 ? 'happy' : 'love', 1.0, 0, T);
    S.mess(S.dog, T < w('n08', 3));
    S.foam(smooth(w('n08', 1), w('n08', 4) + 0.3, T));
    const sc = (k) => Math.sin(T * 14 + k) * 0.25;
    put(S, S.lily, [BX - 1.4, BZ - 4.8], 0.15, { armR: [-1.2 + sc(0), 0, -0.1], armL: [-1.2 - sc(0), 0, 0.1], lean: 0.22 }, 'grin');
    put(S, S.max, [BX + 1.8, BZ - 4.8], -0.15, { armR: [-1.2 + sc(1), 0, -0.1], armL: [-1.2 - sc(1), 0, 0.1], lean: 0.22 }, 'grin');
    cam(C, T, u, [BX + 0.2, 4.4, BZ + 6.2], [BX + 0.2, 4.2, BZ + 5.2], [BX + 0.2, 3.3, BZ - 2.8], null, 42, 0.012);
  }, { labels: [{ text: '🫧 BUBBLES', x: 0.29, y: 0.205, t0: w('n08', 0), color: '#ffffff', until: w('n08', 2) - 0.05 }, { text: '🧴 SHAMPOO', x: 0.71, y: 0.205, t0: w('n08', 1), color: '#ff8ad8', until: w('n08', 2) - 0.05 }, { text: '🧽 SCRUB × 3', x: 0.5, y: 0.205, t0: w('n08', 2), color: '#ffe11f' }] });

  // ===== 11. "And for the first time ever... Pepper was clean." The fluffy cloud; SHOW-READY 0 -> 10 =====
  add(ls('n09') - 0.1, BATHFX, (T, t, u, S, C) => {
    bath(S, T); S.tubFill(0.5, 0.3, T); S.tubDuck.visible = true; S.tubDuck.position.x = -2.4;
    S.maxWet(true);
    S.mess(S.dog, false);
    const rv = smooth(ls('n09'), w('n09', 8) + 0.2, T);
    pep(S, MAT[0], MAT[1] + 0.5, 0.1, { sit: true, wag: T * 12, head: [-0.1, 0.12 * Math.sin(T * 1.4), 0.12], ears: 0.9 }, T > T_CLEAN ? 'happy' : 'puppy', 0, 0, T);
    S.fluffy(rv, T);
    put(S, S.lily, [MAT[0] - 2.3, MAT[1] - 0.6], 0.3, { ...(T > T_CLEAN ? { armL: [-2.6, 0, -0.4], armR: [-2.6, 0, 0.4] } : { armL: [0, 0, -0.3], armR: [0, 0, 0.3] }) }, T > T_CLEAN ? 'grin' : 'gasp');
    put(S, S.max, [MAT[0] + 2.4, MAT[1] - 0.6], -0.3, { armL: [0, 0, -0.3], armR: [0, 0, 0.3] }, 'gasp');
    const k = easeOut(clamp((T - ls('n09')) / (le('n09') - ls('n09') + 0.3)));
    cam(C, T, k, [MAT[0] + 0.1, 4.6, MAT[1] + 13.0], [MAT[0] + 0.1, 2.8, MAT[1] + 6.4], [MAT[0], 2.8, MAT[1] + 0.2], [MAT[0], 1.9, MAT[1] + 0.5], 42, 0.006, (x) => x);
  }, { pulse0: { t0: T_CLEAN }, stamps: [{ t0: T_CLEAN + 0.05, text: '+10% ⭐', color: '#5aff7a', y: 0.3, hold: 1.4, size: 160 }] });

  // ===== 12. Max: "She looks like a CLOUD!", and she shakes on him again =====
  const tShake2 = le('m3') + 0.1;
  add(ls('m3') - 0.12, BATHFX, (T, t, u, S, C) => {
    bath(S, T); S.tubFill(0.5, 0.3, T); S.tubDuck.visible = true; S.tubDuck.position.x = -2.4;
    S.mess(S.dog, false);
    pep(S, MAT[0] - 0.3, MAT[1] + 1.0, 0.25, { sit: T < tShake2, wag: T * 12, head: [0, shakeAmt(T, tShake2) * 0.5, 0.1], ears: 0.8 }, T > tShake2 + 0.6 ? 'smug' : 'happy', 0, 0, T);
    S.fluffy(1, T);
    doShake(S, shakeAmt(T, tShake2));
    S.wspray(bodyAt(S), T - tShake2, [0.25, -1.0]);
    const again = T > tShake2 + 0.2;
    S.maxWet(true); S.drips(S.max, T, again);
    put(S, S.max, [MAT[0] + 0.9, MAT[1] - 0.9], -0.1, again ? { armL: [-0.4, 0, -0.9], armR: [-0.4, 0, 0.9], head: [0.15, 0, 0] } : { armL: [-2.5, 0, -0.5], armR: [-2.5, 0, 0.5] }, again ? 'shock' : talk(T, 'm3', 'yell', 'grin'));
    cam(C, T, u, [MAT[0] + 0.4, 4.2, MAT[1] + 9.0], [MAT[0] + 0.4, 4.0, MAT[1] + 8.3], [MAT[0] + 0.4, 2.8, MAT[1]], null, 42, again ? 0.08 * Math.exp(-(T - tShake2 - 0.2) * 3) : 0.008);
  }, { stamps: [{ t0: tShake2 + 0.2, text: 'SPLASH! (AGAIN)', color: '#7ad8ff', y: 0.3, hold: 1.1, size: 120 }] });

  // ===== 13. "Ten percent! Twenty-nine days to go." Pepper, fluffy, happy =====
  add(ls('n10') - 0.1, BATHFX, (T, t, u, S, C) => {
    bath(S, T); S.tubFill(0.5, 0.3, T); S.tubDuck.visible = true; S.tubDuck.position.x = -2.4;
    S.mess(S.dog, false);
    pep(S, MAT[0], MAT[1] + 0.6, 0.15, { sit: true, wag: T * 14, head: [-0.15, 0, 0.25 * Math.sin(T * 1.2)], ears: 1, tilt: 0.2 }, 'puppy', 0, 0, T);
    S.fluffy(1, T);
    const d = S.dog.head.getWorldPosition(new THREE.Vector3());
    cam(C, T, u, [d.x + 0.4, d.y + 1.1, d.z + 5.8], [d.x + 0.3, d.y + 0.9, d.z + 4.6], [d.x, d.y + 0.55, d.z], null, 42, 0.005);
  }, { pulse0: { t0: w('n10', 0) }, stamps: [{ t0: w('n10', 2), text: '29 DAYS TO GO', color: '#ffffff', y: 0.27, hold: 1.4, size: 120 }] });

  // ===== 14. The vote: HAIRCUT or SIT =====
  END = le('n12') + 0.25;
  add(ls('n11') - 0.1, VOTEFX, (T, t, u, S, C) => {
    home(S, 'vote'); S.sunAt(VOTE[0], VOTE[1] + 6, 0.6);
    const d1 = S.dog, d2 = S.dog2;
    S.mess(d1, false); S.mess(d2, false); S.fluffy(1, T);
    d1.root.scale.setScalar(0.95); d2.root.scale.setScalar(0.95);
    S.pet(d1, VOTE[0] - 2.2, VOTE[1] + 2.2, 0.2, { sit: true, wag: T * 8, head: [0.1, 0.3 * Math.sin(T * 1.6), 0.15], earsBack: 0.5, ears: 0.3 }, 'shock', 0);
    S.pet(d2, VOTE[0] + 2.6, VOTE[1] + 2.0, -0.2, { sit: true, wag: T * 15, head: [-0.35, 0, 0.3 * Math.sin(T * 1.3)], ears: 1, tilt: 0.25 }, 'happy', 0);
    S.snip(T); S.scissors.position.y = 1.9 + 0.1 * Math.sin(T * 2.2);
    S.bone.position.y = 0.75 + 0.06 * Math.sin(T * 2.4); S.bone.rotation.y = 0.5 + 0.2 * Math.sin(T * 1.1);
    cam(C, T, u, [VOTE[0], 3.6, VOTE[1] + 21.0], [VOTE[0], 3.5, VOTE[1] + 20.2], [VOTE[0], 2.7, VOTE[1] + 1.5], null, 42, 0.006);
  }, { vote: { tA: w('n11', 11) - 0.05, tB: w('n11', 6) - 0.05, tNow: w('n12', 0) - 0.05 } });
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
// the HUD: DAY, DAYS LEFT and SHOW-READY (it counts up from 0 to 10 when she comes out clean)
function hud(ctx, T, W, H, x) {
  const a = T - HUD0; if (a < 0) return;
  const s = popS(a);
  const cy = H * 0.1, bw = 286, bh = 132, gap = 22;
  const pz = x.pulse0 ? clamp(1 - Math.abs(T - x.pulse0.t0 - 0.25) / 0.45) : 0;
  const rk = clamp((T - T_CLEAN) / 0.6), ready = Math.round(READY0 + (READY1 - READY0) * rk);
  const boxes = [
    { label: '📅 DAYS LEFT', val: String(DAYS_LEFT), color: '#ffe11f', cx: W / 2 - bw / 2 - gap / 2 },
    { label: '⭐ SHOW-READY', val: ready + '%', color: ready === 0 ? '#ff5a4a' : '#5aff7a', cx: W / 2 + bw / 2 + gap / 2, pulse: pz },
  ];
  for (const b of boxes) {
    ctx.save(); ctx.translate(b.cx, cy); const k = s * (1 + 0.18 * (b.pulse || 0)); ctx.scale(k, k);
    ctx.fillStyle = 'rgba(12,16,30,0.86)'; ctx.beginPath(); ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 26); ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = b.pulse ? `rgba(90,255,122,${0.4 + 0.6 * b.pulse})` : 'rgba(255,255,255,0.25)'; ctx.stroke();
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
    const bw = 860, bh = 120, txt = `DAY ${DAY}: THE BATH 🛁`;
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
    bigText(ctx, st.text, 0, 0, st.size || 170, st.color, W * 0.9);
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
