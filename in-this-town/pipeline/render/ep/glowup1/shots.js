// Shot list for "Pepper's 30-Day Glow-Up: Day 1" (our own daily vote series).
// The hook: Pepper, a total mess (mud, burrs, a leaf, half a sandwich, a sock in her mouth, flies), stands in her bed:
// "This is Pepper. In thirty days, she's entering the Town Dog Show." The HUD pops in: DAYS LEFT 30, SHOW-READY 0%.
// Max: "Zero?! She's PERFECT!" Pepper shakes: mud everywhere, all over Max. The damage report: problem one, the fur
// (two burrs, one leaf, half a sandwich); problem two, she does NOT sit ("Pepper... SIT!": she flops on her back, legs
// in the air; Lily: "That's the opposite of sitting."); problem three, the sock collection (a heap of socks in her bed;
// Lily: "THAT'S where my socks went?!"). And then there's Duchess: the champion on the winners' podium at the Town Dog
// Show, five trophies, never lost. Max: "Okay. We have work to do." Thirty days, zero percent, so here's where YOU come
// in: the vote. BATH (Pepper in a bubble bath) or SIT (Pepper and a treat). Comment one word.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeHome, DOGP, SHOW, VOTE, PODIUM_TOP } from './sets.js';

export const makers = { home: () => makeHome() };
export const captionStyle = { size: 96, weight: 900, stroke: 0.16, shadow: 0.5, y: 0.73, color: '#ffffff', voiceColor: '#ffe11f', voiceScale: 1.2 };
export const style = { roblox: true };

// the series state for this day (the next days change these)
export const DAY = 1, DAYS_LEFT = 30, READY = 0;
export const VOTE_A = { word: 'BATH', emoji: '🛁', sub: 'her first one... EVER', color: '#7ad8ff' };
export const VOTE_B = { word: 'SIT', emoji: '🐾', sub: 'just ONE sit', color: '#ffd34d' };

const EXTRA = [];
let END = 0, HUD0 = 0, TL0 = null;
const PI = Math.PI;

export function buildShots(TL) {
  TL0 = TL;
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
  const STAGE = { exposure: 0.92, bloom: [0.35, 0.5, 0.92], vignette: 0.42, sat: 1.18 };
  const VOTEFX = { exposure: 1.0, bloom: [0.25, 0.5, 0.9], vignette: 0.22, sat: 1.12 };
  const talk = (T, id, open = 'yell', shut = 'smile') => { const l = line(id); if (T < l.s || T > l.e) return shut; return l.words.some((q) => T >= q.s && T <= q.e + 0.04) && Math.sin(T * 26) > -0.3 ? open : shut; };
  const dtalk = (T, id) => { const l = line(id); return T >= l.s && T <= l.e && Math.sin(T * 24) > 0; };
  const home = (S, where = null) => { S.reset(); S.cat.root.scale.setScalar(0.5); S.show(where); };
  const D0 = DOGP[0], D1 = DOGP[1];
  const put = (S, c, at, ry, pose, face, dy = 0) => { S.put(c, at[0], at[1], ry, pose, face, dy); return c; };
  const pep = (S, x, z, ry, pose, face = 'happy', y = 0, stink = 1, T = 0) => { S.pet(S.dog, x, z, ry, pose, face, y); S.stink(S.dog, T, stink); return S.dog; };
  const BED_Y = 0.24;
  const HANDS_HEAD = { armL: [-0.3, 0, -2.4], armR: [-0.3, 0, 2.4] };
  HUD0 = w('n01', 4) - 0.05;

  // ===== 1. THE HOOK: Pepper, a mess, in her bed =====
  add(0, HOME, (T, t, u, S, C) => {
    home(S);
    pep(S, D0, D1, -0.25, { wag: T * 14, head: [0.05, 0.1 * Math.sin(T * 2.2), 0.12 * Math.sin(T * 1.7)], ears: 0.7 }, 'happy', BED_Y, 1, T);
    const k = easeOut(clamp(T / 3.4));
    cam(C, T, k, [D0 + 0.5, 1.9, D1 + 2.9], [D0 + 1.5, 2.9, D1 + 6.6], [D0, 1.45, D1 + 0.3], [D0, 1.15, D1], 42, 0.01, (x) => x);
  }, { labels: [{ text: '🐶 PEPPER', x: 0.5, y: 0.205, t0: w('n01', 2), color: '#ffe11f', until: w('n01', 9) - 0.1 }], banner: { t0: w('n01', 9), until: le('n02') + 0.1 } });

  // ===== 2. "Right now... she's at zero percent." Max walks in: "Zero?! She's PERFECT!"; the shake =====
  const tShake = le('m1') + 0.08, MXP = [D0 + 2.6, D1 + 0.9];
  add(ls('n02') - 0.05, HOME, (T, t, u, S, C, fx) => {
    home(S);
    const shake = T > tShake && T < tShake + 0.9 ? Math.sin((T - tShake) * 48) * (1 - (T - tShake) / 0.9) : 0;
    pep(S, D0, D1, -0.1 + shake * 0.15, { wag: T * 14, head: [0, shake * 0.5, shake * 0.35], ears: 0.6 + shake * 0.4 }, shake ? 'shock' : 'happy', BED_Y, 1, T);
    S.dog.body.rotation.z = shake * 0.45; S.dog.body.rotation.y = shake * 0.25;
    S.dog.root.updateMatrixWorld(true);
    const at = new THREE.Vector3(0, 0.3, 0); S.dog.body.localToWorld(at);
    S.spray(at, T - tShake);
    const walkK = smooth(ls('n02') + 0.2, ls('m1') - 0.1, T);
    const hit = T > tShake + 0.22;
    S.maxMud(hit);
    const mxx = lerp(D0 + 6.5, MXP[0], walkK);
    const wk = walkK > 0 && walkK < 1;
    const pose = hit ? { armL: [-0.3, 0, -1.0], armR: [-0.3, 0, 1.0], head: [0.1, 0, 0] }
      : T > ls('m1') ? { armL: [0, 0, -1.1 - 0.15 * Math.sin(T * 8)], armR: [0, 0, 1.1 + 0.15 * Math.sin(T * 8)], head: [-0.1, 0, 0] }
      : { walk: wk ? T * 9 : null };
    put(S, S.max, [mxx, MXP[1]], wk ? -PI / 2 : -0.35, pose, hit ? 'shock' : talk(T, 'm1', 'yell', 'grin'));
    const sh = hit ? 0.12 * Math.exp(-(T - tShake - 0.22) * 3) : 0.008;
    cam(C, T, u, [D0 + 1.4, 3.2, D1 + 9.4], [D0 + 1.4, 3.1, D1 + 8.6], [D0 + 1.3, 1.7, D1 + 0.4], null, 42, sh);
  }, { pulse0: { t0: w('n02', 4) }, banner: { t0: -1, until: le('n02') + 0.1 }, stamps: [{ t0: tShake + 0.2, text: 'SPLAT!', color: '#c98a4a', y: 0.33, hold: 0.9 }] });

  // ===== 3. "Let's look at the damage." =====
  add(ls('n03') - 0.05, HOME, (T, t, u, S, C) => {
    home(S); S.maxMud(true);
    pep(S, D0, D1, -0.1, { wag: T * 10, head: [0.05, 0.1 * Math.sin(T * 2), 0], ears: 0.6 }, 'happy', BED_Y, 1, T);
    put(S, S.max, MXP, -0.5, { armL: [0, 0, -0.25], armR: [0, 0, 0.25] }, 'annoyed');
    cam(C, T, u, [D0 + 4.6, 3.9, D1 + 7.2], [D0 + 2.4, 2.7, D1 + 4.0], [D0 + 0.6, 1.5, D1], [D0, 1.25, D1], 42, 0.01);
  }, { labels: [{ text: '🔍 DAMAGE REPORT', x: 0.5, y: 0.205, t0: w('n03', 0), color: '#ffffff' }] });

  // ===== 4. Problem one: the fur =====
  add(ls('n04') - 0.05, HOME, (T, t, u, S, C) => {
    home(S); S.maxMud(true);
    pep(S, D0, D1, -PI / 2, { wag: T * 9, head: [0, -0.25, 0], ears: 0.5 }, 'happy', BED_Y, 1, T);
    const zin = smooth(w('n04', 9) - 0.2, w('n04', 11) + 0.3, T);
    cam(C, T, u, lerpV([D0 + 0.9, 3.5, D1 + 4.6], [D0 + 0.6, 3.0, D1 + 3.1], zin), lerpV([D0 + 0.7, 3.3, D1 + 4.2], [D0 + 0.55, 2.95, D1 + 2.95], zin),
      lerpV([D0, 1.2, D1], [D0 - 0.2, 1.4, D1 - 0.05], zin), null, 42, 0.008, (x) => x);
  }, { labels: [{ text: 'PROBLEM #1: THE FUR', x: 0.5, y: 0.205, t0: w('n04', 0), color: '#ff6a5a' },
    { text: '🌵 2 BURRS', x: 0.3, y: 0.27, t0: w('n04', 5), color: '#b8e05a' },
    { text: '🍂 1 LEAF', x: 0.7, y: 0.27, t0: w('n04', 7), color: '#ffb35a' },
    { text: '🥪 ½ A SANDWICH', x: 0.5, y: 0.34, t0: w('n04', 11), color: '#ffe11f' }] });

  // ===== 5. Problem two: she does NOT sit. "Pepper... SIT!" She flops on her back =====
  const tFlop = le('m2') + 0.12, PP = [D0 - 0.8, D1 + 3.4], MP2 = [D0 + 0.95, D1 + 3.3], LP = [D0 - 0.2, D1 + 1.6];
  const flopped = (S, T) => {
    const k = easeIn(smooth(tFlop, tFlop + 0.45, T));
    const a = k * PI;
    pep(S, PP[0], PP[1], PI / 2, k > 0.5 ? { walk: T * 14, wag: T * 22, head: [0.3, 0, 0], ears: 1 } : { wag: T * 12, ears: 0.6 }, k > 0.5 ? 'lick' : 'happy', 1.2 * (1 - Math.cos(a)) / 2, 0.8, T);
    S.dog.root.rotation.z = a; S.dog.root.position.y += 0.15 * Math.sin(a);
  };
  add(ls('n05') - 0.05, HOME, (T, t, u, S, C) => {
    home(S); S.maxMud(true);
    flopped(S, T);
    const point = T > w('m2', 1) - 0.25;
    put(S, S.max, MP2, -PI / 2, point ? { armR: [-1.55, 0, 0.0], armL: [0, 0, -0.2], lean: -0.05 } : { armL: [0, 0, -0.2], armR: [0, 0, 0.2] }, T > tFlop + 0.3 ? 'gasp' : talk(T, 'm2', 'yell', 'determined'));
    const sh = T > tFlop + 0.3 && T < tFlop + 0.6 ? 0.05 : 0.008;
    cam(C, T, u, [D0 + 0.1, 3.3, D1 + 13.2], [D0 + 0.1, 3.1, D1 + 12.0], [D0 + 0.1, 2.15, D1 + 3.2], null, 42, sh);
  }, { labels: [{ text: 'PROBLEM #2: NO SIT 🚫', x: 0.5, y: 0.205, t0: w('n05', 0), color: '#ff6a5a' }] });
  // Lily: "That's the opposite of sitting."
  add(ls('l1') - 0.1, HOME, (T, t, u, S, C) => {
    home(S); S.maxMud(true);
    flopped(S, T);
    put(S, S.max, MP2, -PI / 2, { armR: [-0.6, 0, 0.1], armL: [0, 0, -0.2] }, 'annoyed');
    put(S, S.lily, [LP[0] + 0.4, LP[1]], -0.45, { armL: [0, 0, -0.35], armR: [0, 0, 0.35], head: [0, 0.1, 0.08] }, talk(T, 'l1', 'stareYell', 'stare'));
    const h = S.headPos(S.lily, 0);
    cam(C, T, u, [h.x - 0.5, h.y + 0.6, h.z + 8.4], [h.x - 0.6, h.y + 0.5, h.z + 7.6], [h.x - 0.6, h.y - 0.15, h.z], null, 42, 0.006);
  }, { stamps: [{ t0: w('l1', 2), text: '0% 💀', color: '#ff6a5a', y: 0.2, hold: 1.2, size: 120 }] });

  // ===== 6. Problem three: the sock collection =====
  const tSocks = w('n06', 3) - 0.1, LP3 = [D0 - 1.35, D1 + 1.9];
  add(ls('n06') - 0.05, HOME, (T, t, u, S, C) => {
    home(S); S.maxMud(true);
    S.socks(smooth(tSocks, tSocks + 0.5, T), T);
    pep(S, D0 + 2.1, D1 + 0.9, -0.7, { wag: T * 16, head: [0, 0.15 * Math.sin(T * 3), 0.15], ears: 0.9 }, 'happy', 0, 0.8, T);
    const lk = smooth(ls('l2') - 0.25, ls('l2') + 0.3, T);
    if (lk > 0) put(S, S.lily, [lerp(D0 - 6, LP3[0], lk), LP3[1]], lk < 1 ? PI / 2 : 0.35, lk < 1 ? { walk: T * 11 } : { ...HANDS_HEAD, head: [0.05, 0, 0] }, talk(T, 'l2', 'scream', 'shock'));
    cam(C, T, u, [D0 + 0.2, 4.4, D1 + 7.6], [D0 - 0.5, 4.0, D1 + 9.6], [D0 + 0.2, 1.0, D1 + 0.2], [D0 - 0.5, 2.1, D1 + 0.6], 42, 0.008);
  }, { labels: [{ text: 'PROBLEM #3: THE SOCKS', x: 0.5, y: 0.205, t0: w('n06', 0), color: '#ff6a5a' }, { text: '🧦 × 23', x: 0.5, y: 0.27, t0: tSocks + 0.35, color: '#ff8ad8' }] });

  // ===== 7. And then there's Duchess. =====
  const tNever = w('n08', 6) - 0.05;
  add(ls('n07') - 0.05, STAGE, (T, t, u, S, C) => {
    home(S, 'show'); S.sunAt(SHOW[0], SHOW[1] + 6, 0.6);
    S.confetti(T, 1);
    const du = S.duchess; du.root.visible = true;
    du.at(0, PODIUM_TOP, -0.5, 0.15 * Math.sin(T * 0.8)); du.pose({ head: [-0.25, 0.2 * Math.sin(T * 0.9), 0], wag: T * 4, ears: 0.4 }); du.setFace(T > tNever && T < tNever + 0.7 ? 'wink' : 'smug');
    S.sparkles(T, [0, PODIUM_TOP + 1.2, -0.5], 1);
    S.beams.forEach((b, i) => { b.material.opacity = 0.035 + 0.015 * Math.sin(T * 2 + i); });
    const k = easeOut(clamp((T - ls('n07')) / (le('n08') - ls('n07'))));
    const A = [SHOW[0] + 0.6, 5.0, SHOW[1] + 30], B = [SHOW[0] + 0.9, 6.8, SHOW[1] + 10.5];
    cam(C, T, k, A, B, [SHOW[0], 8.2, SHOW[1] - 0.5], [SHOW[0], 6.9, SHOW[1] - 0.5], 42, 0.01, (x) => x);
  }, { labels: [{ text: '🏆 TOWN DOG SHOW', x: 0.5, y: 0.205, t0: ls('n07') + 0.05, until: w('n07', 3) - 0.04, color: '#ffd34d' }, { text: '👑 DUCHESS', x: 0.5, y: 0.205, t0: w('n07', 3), color: '#ff8ad8' }, { text: '🏆 5 YEARS · 5 TROPHIES', x: 0.5, y: 0.27, t0: w('n08', 2), color: '#ffe11f' }],
    stamps: [{ t0: tNever, text: 'NEVER LOST', color: '#ffe11f', y: 0.36, hold: 1.4, size: 140 }] });

  // ===== 8. Max: "Okay. We have work to do." =====
  const MP4 = [D0 + 1.0, D1 + 2.6], PP4 = [D0 - 0.9, D1 + 3.0];
  add(ls('m3') - 0.1, HOME, (T, t, u, S, C) => {
    home(S); S.maxMud(true);
    pep(S, PP4[0], PP4[1], 0.35, { wag: T * 14, head: [0, 0.15 * Math.sin(T * 2.6), 0.2], ears: 0.7 }, 'happy', 0, 0.8, T);
    const fist = T > w('m3', 1) - 0.2;
    put(S, S.max, MP4, -0.25, fist ? { armR: [0, 0, 2.3], armL: [0, 0, -0.2], head: [-0.05, 0, 0] } : { armL: [0, 0, -0.2], armR: [0, 0, 0.2] }, talk(T, 'm3', 'determined', 'determined'));
    put(S, S.lily, [D0 + 2.9, D1 + 0.9], -0.5, { armL: [0, 0, -0.25], armR: [0, 0, 0.25] }, 'smile');
    const h = S.headPos(S.max, 0);
    cam(C, T, u, [h.x - 0.3, h.y + 0.2, h.z + 8.2], [h.x - 0.5, h.y + 0.15, h.z + 5.8], [h.x - 0.6, h.y - 0.9, h.z], [h.x - 0.4, h.y - 0.6, h.z], 42, 0.006);
  });

  // ===== 9. "Thirty days. Zero percent. So here's where YOU come in." =====
  add(ls('n09') - 0.05, HOME, (T, t, u, S, C) => {
    home(S); S.maxMud(true);
    const you = T > w('n09', 6) - 0.2;
    pep(S, PP4[0], PP4[1], 0, { wag: T * 16, head: [0.1, 0, you ? 0.3 : 0], ears: you ? 1 : 0.6 }, you ? 'puppy' : 'happy', 0, 0.8, T);
    put(S, S.max, MP4, -0.1, you ? { armR: [-1.5, 0, 0.1], armL: [0, 0, -0.2] } : { armL: [0, 0, -0.2], armR: [0, 0, 0.2] }, you ? 'grin' : 'determined');
    put(S, S.lily, [D0 + 2.9, D1 + 0.9], -0.3, you ? { armL: [-1.45, 0, -0.1], armR: [0, 0, 0.2] } : { armL: [0, 0, -0.25], armR: [0, 0, 0.25] }, you ? 'grin' : 'smile');
    const k = smooth(w('n09', 4), le('n09'), T);
    cam(C, T, u, lerpV([D0 + 0.8, 3.4, D1 + 13.5], [D0 + 0.6, 2.7, D1 + 8.6], easeOut(k)), null, lerpV([D0 + 0.8, 2.0, D1 + 2.4], [D0 + 0.4, 1.9, D1 + 2.4], k), null, 42, 0.008);
  }, { stamps: [{ t0: w('n09', 0), text: '30 DAYS', color: '#ffffff', y: 0.3, hold: 0.55, size: 150 }, { t0: w('n09', 2), text: '0%', color: '#ff5a4a', y: 0.3, hold: 0.6, size: 190 }] });

  // ===== 10. The vote: BATH or SIT =====
  END = le('n11') + 0.25;
  add(ls('n10') - 0.1, VOTEFX, (T, t, u, S, C) => {
    home(S, 'vote'); S.sunAt(VOTE[0], VOTE[1] + 6, 0.6);
    const d1 = S.dog, d2 = S.dog2;
    d1.root.scale.setScalar(0.95); d2.root.scale.setScalar(0.95);
    S.pet(d1, S.TUB[0], S.TUB[1], 0.12, { wag: T * 6, head: [0.15, 0.25 * Math.sin(T * 1.6), 0.15], earsBack: 0.8, ears: 0.2 }, 'puppy', 0.32);
    S.pet(d2, VOTE[0] + 2.6, VOTE[1] + 2.0, -0.2, { sit: true, wag: T * 15, head: [-0.35, 0, 0.3 * Math.sin(T * 1.3)], ears: 1, tilt: 0.25 }, 'happy', 0);
    S.stink(d2, T, 0.8);
    S.bubbles.forEach(([b, y, ph]) => { b.position.y = y + 0.08 * Math.sin(T * 2.4 + ph); });
    S.duck.position.y = 2.45 + 0.06 * Math.sin(T * 3); S.duck.rotation.z = 0.12 * Math.sin(T * 2.2);
    S.bone.position.y = 0.75 + 0.06 * Math.sin(T * 2.4); S.bone.rotation.y = 0.5 + 0.2 * Math.sin(T * 1.1);
    cam(C, T, u, [VOTE[0], 3.6, VOTE[1] + 21.0], [VOTE[0], 3.5, VOTE[1] + 20.2], [VOTE[0], 2.7, VOTE[1] + 1.5], null, 42, 0.006);
  }, { vote: { tA: w('n10', 9) - 0.05, tB: w('n10', 13) - 0.05, tNow: w('n11', 0) - 0.05 } });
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
// the HUD: two boxes at the top: DAYS LEFT and SHOW-READY
function hud(ctx, T, W, H, x) {
  const a = T - HUD0; if (a < 0) return;
  const s = popS(a);
  const cy = H * 0.1, bw = 300, bh = 132, gap = 26;
  const pz = x.pulse0 ? clamp(1 - Math.abs(T - x.pulse0.t0 - 0.25) / 0.45) : 0;
  const boxes = [
    { label: '📅 DAYS LEFT', val: String(DAYS_LEFT), color: '#ffe11f', cx: W / 2 - bw / 2 - gap / 2 },
    { label: '⭐ SHOW-READY', val: READY + '%', color: READY === 0 ? '#ff5a4a' : '#5aff7a', cx: W / 2 + bw / 2 + gap / 2, pulse: pz },
  ];
  for (const b of boxes) {
    ctx.save(); ctx.translate(b.cx, cy); const k = s * (1 + 0.18 * (b.pulse || 0)); ctx.scale(k, k);
    ctx.fillStyle = 'rgba(12,16,30,0.86)'; ctx.beginPath(); ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 26); ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = b.pulse ? `rgba(255,90,74,${0.4 + 0.6 * b.pulse})` : 'rgba(255,255,255,0.25)'; ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = FONT(30); ctx.fillStyle = '#c8d2e8'; ctx.fillText(b.label, 0, -34);
    ctx.font = FONT(70); ctx.fillStyle = b.color; ctx.fillText(b.val, 0, 22);
    ctx.restore();
  }
}
export function overlay(ctx, T, W, H, i) {
  const x = EXTRA[i];
  if (!x) return;
  hud(ctx, T, W, H, x);
  if (x.banner && T >= x.banner.t0 && T <= x.banner.until) {
    const a = T - x.banner.t0, s = x.banner.t0 < 0 ? 1 : popS(a), out = clamp((x.banner.until - T) / 0.2);
    ctx.save(); ctx.globalAlpha = out; ctx.translate(W / 2, H * 0.215); ctx.rotate(-0.03); ctx.scale(s, s);
    const bw = 860, bh = 120;
    ctx.fillStyle = '#ffe11f'; ctx.beginPath(); ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 18); ctx.fill();
    ctx.lineWidth = 8; ctx.strokeStyle = '#1a1a1a'; ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = FONT(64); ctx.fillStyle = '#1a1a1a';
    let px = 64; while (ctx.measureText('30 DAYS TO THE DOG SHOW 🏆').width > bw - 50) { px -= 2; ctx.font = FONT(px); }
    ctx.fillText('30 DAYS TO THE DOG SHOW 🏆', 0, 4);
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
    ctx.save(); ctx.globalAlpha = op; ctx.translate(W / 2, H * st.y); ctx.rotate(-0.06); ctx.scale(s, s);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    bigText(ctx, st.text, 0, 0, st.size || 170, st.color, W * 0.9);
    ctx.restore();
  }
  if (x.vote) {
    const v = x.vote;
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const a0 = T - (v.tA - 1.2);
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
