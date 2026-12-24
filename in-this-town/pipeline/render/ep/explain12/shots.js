// Shot list for "Explained #12: Why do cats always land on their feet?".
// The hook: in the slow-motion lab, big Ginger falls upside down, twists and lands on her feet ("HOW?!").
// The story: Ginger naps on top of the fridge; Pepper barks; she rolls off, upside down; Lily: "Ginger, NO!".
// The science, in slow motion: the balance sensor in her ear finds "down"; her head turns first; then her front half
// twists, then her back half; her backbone is super bendy (x-ray replay); legs out, back arched; she lands, legs bending
// like springs. Back in the kitchen she lands on her feet, smug. Kittens learn it at a few weeks old (a kitten hops off a
// cushion). Never drop a cat to test it! In the yard Max tries the "cat twist" off the back step, spins... and lands face
// first in the snow pile, legs in the air; Lily laughs; Ginger licks her paw; "I'm okay!".
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeHome, TABLE, SEATS, DOGP, YARD, FRIDGE, SLOW, LEDGE, PILE, KIT } from './sets.js';

export const makers = { home: () => makeHome() };
export const captionStyle = { size: 96, weight: 900, stroke: 0.16, shadow: 0.5, y: 0.73, color: '#ffffff', voiceColor: '#ffe11f', voiceScale: 1.2 };
export const style = { roblox: true };

const EXTRA = [];
let END = 0;
const PI = Math.PI;

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s, le = (id) => line(id).e, w = (id, i) => line(id).words[i].s;
  const shots = [];
  const add = (start, fx, run, x2 = null) => { EXTRA[shots.length] = x2; shots.push({ start, set: 'home', fx, run }); };
  const cam = (C, T, u, a, b, la, lb, fov = 42, shake = 0.02, e = ease) => {
    const k = e(clamp(u)); const p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    C.position.set(p[0] + noise1(T * 0.9, 1) * shake, p[1] + noise1(T * 0.8, 2) * shake, p[2] + noise1(T * 0.7, 3) * shake);
    C.up.set(0, 1, 0); C.lookAt(l[0] + noise1(T * 0.6, 4) * shake * 0.6, l[1] + noise1(T * 0.5, 5) * shake * 0.6, l[2]);
    C.fov = fov; C.near = 0.1; C.far = 6000; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
  };
  const keys = (K, T) => { if (T <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (T <= K[i][0]) { const [t0, a] = K[i - 1], [t1, b] = K[i]; return lerp(a, b, ease(clamp((T - t0) / (t1 - t0)))); } return K[K.length - 1][1]; };
  const HOME = { exposure: 1.02, bloom: [0.3, 0.5, 0.86], vignette: 0.3, sat: 1.12 };
  const SNOW = { exposure: 1.0, bloom: [0.3, 0.5, 0.88], vignette: 0.32, sat: 1.08 };
  const DIO = { exposure: 1.0, bloom: [0.55, 0.5, 0.78], vignette: 0.42, sat: 1.15 };
  const Xd = (x, y, z) => [SLOW[0] + x, y, SLOW[1] + z];            // in the slow-motion lab
  const Yd = (x, y, z) => [YARD[0] + x, y, YARD[1] + z];            // in the yard
  const talk = (T, id, open = 'yell', shut = 'smile') => { const l = line(id); if (T < l.s || T > l.e) return shut; return l.words.some((q) => T >= q.s && T <= q.e + 0.04) && Math.sin(T * 26) > -0.3 ? open : shut; };
  const home = (S, where = null) => { S.reset(); S.cat.root.scale.setScalar(0.5); S.show(where); };
  const lab = (S) => { home(S, 'slow'); S.light('dio'); S.big.root.visible = true; };
  const yard = (S) => { home(S, 'yard'); S.sunAt(YARD[0], YARD[1] + 8, 0.6); };

  // ===== the twist, as a timeline: TW = { t: { head:[a,b], front:[a,b], back:[a,b], legs:[a,b], arch:[a,b], land, smug }, y: keys } =====
  const STAND = 1.98;   // her centre height when she's standing on the floor
  const twist = (P, T) => {
    const k = (r) => smooth(r[0], r[1], T);
    const hk = k(P.head), fk = k(P.front), bk = k(P.back), lk = k(P.legs), ak = k(P.arch);
    const f = PI * (1 - fk), b = PI * (1 - bk), h = -PI * hk * (1 - fk);
    let fl = 0, bl = 0;
    if (T < P.front[0]) fl = -0.4; else if (T < P.front[1]) fl = -1; else fl = 0.3;
    if (T < P.back[0]) bl = -0.3; else if (T < P.back[1]) bl = -1; else bl = 0.2;
    fl = lerp(fl, 1, lk); bl = lerp(bl, 1, lk);
    const ld = T - P.land, landed = ld >= 0;
    let squash = 0, arch = ak;
    if (landed) { squash = ld < 0.12 ? ld / 0.12 : Math.max(0, 1 - (ld - 0.12) / 0.9) * (1 + 0.15 * Math.sin(ld * 14)); arch = ak * (1 - clamp(ld / 0.3)); fl = lerp(fl, 0, clamp(ld / 0.2)); bl = lerp(bl, 0, clamp(ld / 0.2)); }
    let face = 'shock'; if (T > P.head[0]) face = 'focus'; if (T > P.smug) face = 'smug';
    if (P.xray) { const xr = smooth(P.xray[0], P.xray[0] + 0.3, T) * (1 - smooth(P.xray[1] - 0.3, P.xray[1], T)); return { f, b, h, fl, bl, arch, squash: clamp(squash), face, xray: xr }; }
    return { f, b, h, fl, bl, arch, squash: clamp(squash), face, xray: 0 };
  };
  const placeBig = (S, P, T, ry = 0) => {
    const st = twist(P, T); S.big.set({ ...st, T });
    const y = keys(P.y, T), x = keys(P.x, T);
    S.bigAt(SLOW[0] + x, y, SLOW[1], ry);
    return [SLOW[0] + x, y, SLOW[1]];
  };

  // ===== 1. THE HOOK: the whole twist, fast =====
  const H0 = 0.45;
  const HOOK = { head: [H0 + 0.35, H0 + 0.75], front: [H0 + 0.8, H0 + 1.2], back: [H0 + 1.25, H0 + 1.65], legs: [H0 + 1.65, H0 + 2.05], arch: [H0 + 1.9, H0 + 2.3],
    land: w('n01', 8) + 0.02, smug: w('n01', 10),
    y: [[0, LEDGE + 1.0], [H0, LEDGE + 0.6], [w('n01', 8) + 0.02, STAND]], x: [[0, -2.6], [w('n01', 8), 0]] };
  add(0, DIO, (T, t, u, S, C) => {
    lab(S); const p = placeBig(S, HOOK, T, 0);
    S.streak(p, T > H0 && T < HOOK.land ? 1 : 0, T);
    const fol = Math.max(p[1], 4.2);
    cam(C, T, u, Xd(6.5, fol + 1.6, 15), Xd(7.0, 4.2, 13), [p[0] + 0.4, fol, p[2]], Xd(0, 2.4, 0), 42, 0.012, (k) => k);
  }, { chip: 'EXPLAINED #12', labels: [{ text: '🙃 UPSIDE DOWN...', x: 0.5, y: 0.14, t0: w('n01', 4), until: w('n01', 8) - 0.05, color: '#ffffff' },
    { text: '🐱 ...ON HER FEET?! HOW?!', x: 0.5, y: 0.14, t0: w('n01', 8), color: '#ffe11f' }] });

  // ===== THE STORY =====
  const FR = [FRIDGE[0], 9.4, FRIDGE[1]];
  const catTop = (S, T, face = 'sleep', pose = {}) => S.pet(S.cat, FR[0] + 0.3, FR[2] + 0.2, PI / 2, { lie: true, ...pose }, face, FR[1]);
  // 2. "Ginger was napping on top of the fridge."
  add(ls('n02') - 0.25, HOME, (T, t, u, S, C) => {
    home(S); catTop(S, T, 'sleep', { tail: 0, wag: Math.sin(T * 1.5) * 0.3 });
    const hp = new THREE.Vector3(FR[0] + 1.2, FR[1] + 1.6, FR[2] + 0.4);
    S.say3(0, 'Z z z', hp, clamp((T - ls('n02')) / 0.3), 1.2, 0.9);
    cam(C, T, u, [FR[0] + 7.5, 6.0, FR[2] + 11.5], [FR[0] + 5.5, 7.6, FR[2] + 8.2], [FR[0] + 0.4, 9.4, FR[2]], [FR[0] + 0.4, 9.8, FR[2]], 42, 0.01);
  });
  // 3. "Until Pepper barked.": Pepper at the bottom of the fridge, looking up: WOOF! Ginger's eyes snap open
  const tBark = w('n03', 2) - 0.02, DG = [FR[0] + 3.2, FR[2] + 4.8];
  add(ls('n03') - 0.1, HOME, (T, t, u, S, C) => {
    home(S); const woke = T > tBark + 0.25;
    catTop(S, T, woke ? 'shock' : 'sleep', woke ? { head: [0.3, 0, 0], ears: 1 } : {});
    const bk = T > tBark && T < tBark + 0.6;
    S.pet(S.dog, DG[0], DG[1], -2.6, { head: [-0.6, 0, 0], ears: 0.9, wag: T * 14 }, bk ? 'talk' : 'happy', 0);
    S.say3(0, 'WOOF!', new THREE.Vector3(DG[0] + 0.2, 3.6, DG[1] - 0.2), clamp((T - tBark) / 0.15), 1.7, 1 - clamp((T - tBark - 0.9) / 0.3));
    S.say3(1, '!', new THREE.Vector3(FR[0] + 1.0, FR[1] + 2.0, FR[2] + 0.4), clamp((T - tBark - 0.25) / 0.15), 1.0);
    cam(C, T, u, [DG[0] + 5.0, 2.0, DG[1] + 9.5], [DG[0] + 4.4, 2.0, DG[1] + 8.6], [FR[0] + 1.6, 5.0, FR[2] + 2.0], null, 50, 0.01 + (bk ? 0.05 : 0));
  });
  // 4. "She rolled right off. Upside down!": she jumps up, rolls off the front edge, flips over, falls... slowing down
  const tR0 = w('n04', 1) - 0.05, tOff = w('n04', 3), tUp = w('n04', 4);
  add(ls('n04') - 0.25, HOME, (T, t, u, S, C) => {
    home(S);
    S.pet(S.dog, DG[0], DG[1], -2.6, { head: [-0.6, 0, 0], ears: 0.9, wag: T * 10 }, 'shock', 0);
    const hc = 0.375, roll = PI * smooth(tR0, tUp + 0.1, T);
    const cz = FR[2] + 0.2 + 2.6 * smooth(tR0, tOff + 0.25, T);
    const fallT = Math.max(0, T - tOff), slow = 1 / (1 + fallT * 1.5);
    const cy = FR[1] + hc + 0.3 * Math.sin(clamp((T - tR0) / 0.4) * PI) - 2.6 * Math.min(fallT, 2.5) ** 1.3 * slow;
    S.pet(S.cat, 0, 0, PI / 2, T < tOff ? { lie: true } : { lie: true, ears: 1 }, T > tR0 - 0.1 ? 'shock' : 'sleep', 0);
    S.cat.root.rotation.set(0, PI / 2, roll);
    S.cat.root.position.set(FR[0] + 0.3, cy - hc * Math.cos(roll), cz - hc * Math.sin(roll));
    const look = [FR[0] + 0.3, lerp(FR[1] + 0.4, cy, 0.7), cz];
    cam(C, T, u, [FR[0] + 9.5, 7.4, FR[2] + 9.0], [FR[0] + 8.5, 7.0, FR[2] + 8.4], look, null, 44, 0.012);
  }, { labels: [{ text: '🙃 UPSIDE DOWN!', x: 0.5, y: 0.14, t0: tUp, color: '#ff8ab0' }] });
  // 5. "Ginger, NO!": Lily jumps up from the table
  add(ls('l1') - 0.12, HOME, (T, t, u, S, C) => {
    home(S); const ly = [SEATS.lily[0] - 0.6, SEATS.lily[1] - 1.6];
    S.put(S.lily, ly[0], ly[1], -2.4, { armL: [-2.6, 0, 0.5], armR: [-2.6, 0, -0.5], lean: -0.05 }, talk(T, 'l1', 'scream', 'scared'));
    S.say3(0, 'NO!', S.headPos(S.lily, 1.6).add(new THREE.Vector3(-0.9, 0.5, 0)), clamp((T - w('l1', 1)) / 0.15), 1.4);
    const h = S.headPos(S.lily, 0);
    cam(C, T, u, [h.x - 5.6, h.y + 0.2, h.z - 7.4], [h.x - 5.0, h.y + 0.1, h.z - 6.6], [h.x, h.y - 0.4, h.z], null, 42, 0.02);
  });

  // ===== THE SLOW-MOTION LAB =====
  const L0 = ls('n05');
  const SL = { head: [w('n07', 5) - 0.05, w('n07', 9)], front: [w('n08', 2), w('n08', 5) + 0.2], back: [w('n08', 8) - 0.05, w('n08', 10) + 0.2],
    legs: [w('n10', 2), w('n10', 5) + 0.1], arch: [w('n10', 7), w('n10', 9) + 0.2], land: w('n11', 3), smug: w('n11', 8),
    y: [[L0, LEDGE + 0.4], [ls('n06'), LEDGE - 0.3], [le('n06'), LEDGE - 1.6], [le('n07'), LEDGE - 3.4], [le('n08'), LEDGE - 6.2], [le('n09'), LEDGE - 6.6], [le('n10'), 5.0], [w('n11', 3), STAND]],
    x: [[L0, -2.4], [le('n09'), -1.2], [w('n11', 3), 0]] };
  // the x-ray replay: the twist again, with her bones glowing
  const RP = { head: [0, 0.01], front: [w('n09', 4), w('n09', 6)], back: [w('n09', 6) + 0.15, w('n09', 8)], legs: [999, 1000], arch: [999, 1000], land: 999, smug: 999,
    y: [[0, LEDGE - 6.2]], x: [[0, -1.2]], xray: [ls('n09') + 0.05, le('n09') + 0.25] };
  const slowFx = (T) => ({ ...DIO });
  // 6. "Let's slow it down.": a rewind whoosh into the lab; she hangs just off the edge, upside down
  add(L0 - 0.12, DIO, (T, t, u, S, C) => {
    lab(S); const p = placeBig(S, SL, T, 0);
    cam(C, T, u, Xd(6, 22, 34), Xd(3, 17.5, 15), [p[0], p[1] - 0.5, p[2]], [p[0], p[1], p[2]], 42, 0.01, easeOut);
  }, { slowmo: true, flash: L0 - 0.12 });
  // 7. "First, a tiny balance sensor deep inside her ear tells her which way is down.": close on her upside-down head; the inset
  add(ls('n06') - 0.1, DIO, (T, t, u, S, C) => {
    lab(S); const p = placeBig(S, SL, T, 0);
    S.big.root.updateMatrixWorld(true); const hp = new THREE.Vector3(0.2, 0, 0); S.big.head.localToWorld(hp);
    cam(C, T, u, [hp.x + 4.4, hp.y + 1.0, hp.z + 6.4], [hp.x + 3.6, hp.y + 0.6, hp.z + 5.2], [hp.x - 0.6, hp.y + 1.7, hp.z], [hp.x - 0.4, hp.y + 1.5, hp.z], 40, 0.01);
  }, { slowmo: true, ear: { t0: w('n06', 3) - 0.1, down: w('n06', 14) } });
  // 8. "In a split second, her head spins round to face the floor."
  add(ls('n07') - 0.1, DIO, (T, t, u, S, C) => {
    lab(S); const p = placeBig(S, SL, T, 0);
    cam(C, T, u, [p[0] + 7.0, p[1] + 1.2, p[2] + 8.0], [p[0] + 6.0, p[1] + 0.7, p[2] + 6.8], [p[0] + 1.4, p[1], p[2]], null, 40, 0.01);
  }, { slowmo: true, labels: [{ text: '1️⃣ HEAD FIRST', x: 0.5, y: 0.14, t0: w('n07', 5), color: '#ffe11f' }] });
  // 9. "Then she twists her front half, and her back half follows.": from the front-side
  add(ls('n08') - 0.1, DIO, (T, t, u, S, C) => {
    lab(S); const p = placeBig(S, SL, T, 0);
    cam(C, T, u, [p[0] + 6.5, p[1] + 2.2, p[2] + 9.5], [p[0] + 5.0, p[1] + 1.4, p[2] + 9.6], [p[0] + 0.3, p[1], p[2]], null, 42, 0.01);
  }, { slowmo: true, labels: [{ text: '2️⃣ FRONT HALF ↻', x: 0.5, y: 0.14, t0: w('n08', 4), until: w('n08', 8) - 0.05, color: '#ffe11f' },
    { text: '3️⃣ BACK HALF ↻', x: 0.5, y: 0.14, t0: w('n08', 8) - 0.05, color: '#7ad8ff' }] });
  // 10. "She can do that because her backbone is super bendy.": x-ray replay, from the side
  add(ls('n09') - 0.1, DIO, (T, t, u, S, C) => {
    lab(S); const p = placeBig(S, RP, T, 0);
    cam(C, T, u, [p[0] + 0.8, p[1] + 1.6, p[2] + 10.0], [p[0] + 0.5, p[1] + 1.2, p[2] + 8.8], [p[0] + 0.1, p[1], p[2]], null, 40, 0.008);
  }, { slowmo: true, replay: true, labels: [{ text: '🦴 SUPER BENDY BACKBONE', x: 0.5, y: 0.14, t0: w('n09', 6), color: '#7ad8ff' }] });
  // 11. "Then she stretches her legs out, and arches her back.": from below-side
  add(ls('n10') - 0.1, DIO, (T, t, u, S, C) => {
    lab(S); const p = placeBig(S, SL, T, 0);
    cam(C, T, u, [p[0] + 6.0, p[1] - 1.8, p[2] + 11.0], [p[0] + 4.5, p[1] - 2.4, p[2] + 10.5], [p[0] + 0.3, p[1] - 0.2, p[2]], null, 44, 0.01);
  }, { slowmo: true, labels: [{ text: '4️⃣ LEGS OUT, BACK ARCHED', x: 0.5, y: 0.14, t0: w('n10', 2), color: '#ffe11f' }] });
  // 12. "And when she lands, her legs bend like springs to soften the bump.": low, the landing
  add(ls('n11') - 0.1, DIO, (T, t, u, S, C) => {
    lab(S); const p = placeBig(S, SL, T, 0);
    const ld = T - SL.land, sh = ld > 0 && ld < 0.3 ? 0.06 * (1 - ld / 0.3) : 0.008;
    cam(C, T, u, Xd(8.0, 3.4, 13.0), Xd(6.4, 2.6, 11.0), [p[0] + 0.4, Math.max(p[1] - 0.2, 1.6), p[2]], Xd(0.4, 1.7, 0), 42, sh);
  }, { slowmo: true, labels: [{ text: '5️⃣ LAND! LEGS = SPRINGS', x: 0.5, y: 0.14, t0: w('n11', 3), color: '#7aff8a' }] });
  // 13. back in the kitchen, real time: she lands on her feet, sits, smug; Pepper's ears go back
  const tLand = w('n11', 10) - 0.35, LP = [FR[0] + 0.3, FR[2] + 3.4];
  add(w('n11', 10) - 0.6, HOME, (T, t, u, S, C) => {
    home(S);
    const ld = T - tLand;
    if (ld < 0) { const k = clamp((T - (tLand - 0.25)) / 0.25); S.pet(S.cat, LP[0], LP[1] - 0.2, PI / 2, { jump: 0 }, 'determined', lerp(2.6, 0, k * k)); }
    else S.pet(S.cat, LP[0], LP[1], PI / 2 - 0.9 * smooth(0.3, 0.8, ld), ld > 0.4 ? { sit: true, tail: 0, wag: Math.sin(T * 2) * 0.5 } : { jump: -0.25 * Math.exp(-ld * 8) }, ld > 0.4 ? 'smug' : 'determined', 0);
    S.pet(S.dog, LP[0] + 4.6, LP[1] - 2.6, -1.9, { lie: true, earsBack: 0.8, head: [0.2, 0, 0] }, 'sad', 0);
    cam(C, T, u, [LP[0] + 5.4, 2.6, LP[1] + 6.8], [LP[0] + 4.6, 2.2, LP[1] + 5.8], [LP[0] + 0.6, 1.0, LP[1]], null, 40, 0.01);
  });
  // 14. "Kittens learn this trick when they're only a few weeks old.": a kitten hops off a cushion, lands, wobbles
  const tK0 = w('n12', 2), tK1 = tK0 + 0.55;
  add(ls('n12') - 0.15, HOME, (T, t, u, S, C) => {
    home(S); S.cushion.visible = true; S.kitten.root.visible = true;
    const k = clamp((T - tK0) / (tK1 - tK0)), x = KIT[0] + 0.9 * k, y = T < tK0 ? 0.62 : lerp(0.62, 0, k) + 1.2 * k * (1 - k);
    const wob = T > tK1 ? Math.sin((T - tK1) * 14) * Math.exp(-(T - tK1) * 3) : 0;
    S.pet(S.kitten, x, KIT[1] + 1.5 * k, 0.9 - 0.3 * k, T < tK0 ? { sit: true } : T < tK1 ? { jump: 0 } : { tilt: wob * 0.4 }, T < tK0 ? 'happy' : T < tK1 ? 'shock' : 'happy', y);
    S.kitten.root.scale.setScalar(0.24); S.kitten.root.rotation.x = T > tK0 && T < tK1 ? Math.sin(k * PI) * 0.4 : wob * 0.12;
    S.pet(S.cat, KIT[0] - 1.6, KIT[1] - 2.4, 0.7, { sit: true, wag: Math.sin(T * 2) * 0.5 }, 'love', 0);
    cam(C, T, u, [KIT[0] + 2.9, 2.0, KIT[1] + 6.6], [KIT[0] + 2.5, 1.8, KIT[1] + 5.9], [KIT[0] + 0.4, 0.55, KIT[1] + 0.9], null, 40, 0.008);
  }, { labels: [{ text: '🍼 A FEW WEEKS OLD!', x: 0.5, y: 0.14, t0: w('n12', 8), color: '#ffb0d0' }] });
  // 15. "But it still takes time to twist. So never, ever drop a cat to test it.": Ginger, unimpressed
  add(ls('n13') - 0.15, HOME, (T, t, u, S, C) => {
    home(S);
    S.pet(S.cat, LP[0] + 1.0, LP[1] + 0.6, 0.6, { sit: true, tail: 0, wag: Math.sin(T * 2.5) * 0.7, head: [0.05, -0.15, 0] }, T > w('n13', 8) ? 'bored' : 'smug', 0);
    cam(C, T, u, [LP[0] + 4.4, 2.0, LP[1] + 8.2], [LP[0] + 3.8, 1.8, LP[1] + 7.0], [LP[0] + 1.0, 1.75, LP[1] + 0.6], null, 40, 0.006);
  }, { stamp: { t0: w('n13', 8) - 0.05, text: '🚫 NEVER', sub: 'DROP A CAT TO TEST IT!', color: '#ff4a4a', y: 0.24, hold: 9 } });

  // ===== THE YARD: Max tries the cat twist =====
  const MS = Yd(1.0, 0.6, 1.9), LY = Yd(-1.0, 0.6, 1.2), JE = Yd(1.0, 4.0, 7.4);
  const tJ0 = le('n14') + 0.12, tJ1 = tJ0 + 0.85;
  const lily = (S, T, face = 'worried', pose = {}) => S.put(S.lily, LY[0], LY[2], 0.35, { armL: [-0.4, 0, 0.2], armR: [-0.4, 0, -0.2], ...pose }, face, LY[1]);
  const ginger = (S, T, face = 'smug', pose = {}) => S.pet(S.cat, S.CRATE[0], S.CRATE[2], PI / 2 - 0.25, { sit: true, tail: 0, wag: Math.sin(T * 2) * 0.6, ...pose }, face, S.CRATE[1]);
  const maxJump = (S, T) => {
    const k = clamp((T - tJ0) / (tJ1 - tJ0));
    if (T < tJ0) { const cr = smooth(w('n14', 0), w('n14', 1) + 0.3, T); S.put(S.max, MS[0], MS[2], 0, { armL: [-1.2 - 0.6 * cr, 0, 0.8], armR: [-1.2 - 0.6 * cr, 0, -0.8], lean: 0.25 * cr, bob: -0.25 * cr }, T > w('n14', 0) ? 'determined' : talk(T, 'm1', 'grin', 'nervousGrin'), MS[1]); return; }
    const HC = 2.0, q = new THREE.Vector3(lerp(MS[0], JE[0], k), lerp(MS[1] + HC, JE[1] - HC, k) + 3.6 * 4 * k * (1 - k), lerp(MS[2], JE[2], k));
    S.put(S.max, 0, 0, 0, { armL: [-2.8, 0, 0.3], armR: [-2.8, 0, -0.3], legL: [0.3, 0, 0], legR: [-0.2, 0, 0] }, k < 0.7 ? 'stareYell' : 'scream', 0);
    const e = new THREE.Euler(0.92 * PI * smooth(0.1, 1, k), 2 * PI * ease(clamp(k / 0.85)), 0);
    S.max.root.rotation.copy(e); S.max.root.position.copy(q.sub(new THREE.Vector3(0, HC, 0).applyEuler(e)));
  };
  const maxStuck = (S, T) => {   // in the pile, upside down, legs wiggling
    const e = JE;
    S.put(S.max, e[0], e[2], 0, { armL: [-2.8, 0, 0.3], armR: [-2.8, 0, -0.3], legL: [0.5 * Math.sin(T * 11), 0, 0.15], legR: [-0.5 * Math.sin(T * 11), 0, -0.15] }, 'dizzy', e[1]);
    S.max.root.rotation.set(0.92 * PI, 0, 0);
  };
  // 16. "So if I twist like a cat...": Max on the back step, grinning; the snow pile; Lily in the doorway
  add(ls('m1') - 0.2, SNOW, (T, t, u, S, C) => {
    yard(S); S.snow(1, T, Yd(0, 6, 6), 10, 12, 0.26);
    S.put(S.max, MS[0], MS[2], 0.2, { armL: [-1.5, 0, 0.6], armR: [-1.5, 0, -0.6], head: [0.05, 0.15 * Math.sin(T * 2), 0] }, talk(T, 'm1', 'grin', 'nervousGrin'), MS[1]);
    lily(S, T, 'worried'); ginger(S, T, 'neutral');
    cam(C, T, u, Yd(5.0, 3.4, 12.6), Yd(4.2, 3.3, 11.2), Yd(0.2, 2.8, 2.0), Yd(0.3, 2.9, 2.0), 40, 0.01);
  });
  // 17. "Max. No.": he crouches to jump
  add(ls('n14') - 0.15, SNOW, (T, t, u, S, C) => {
    yard(S); S.snow(1, T, Yd(0, 6, 6), 10, 12, 0.26);
    maxJump(S, T); lily(S, T, 'scared', { armL: [-1.6, 0, 0.3], armR: [-1.6, 0, -0.3] });
    const h = S.headPos(S.max, 0);
    cam(C, T, u, [h.x + 3.0, h.y + 0.4, h.z + 7.4], [h.x + 2.6, h.y + 0.3, h.z + 6.6], [h.x - 1.0, h.y - 0.9, h.z], null, 42, 0.01);
  });
  // 18. the jump: he leaps, spins... and dives face first into the snow pile (POOF)
  add(tJ0 - 0.1, SNOW, (T, t, u, S, C) => {
    yard(S); S.snow(1, T, Yd(0, 6, 6), 10, 12, 0.26);
    if (T < tJ1) maxJump(S, T); else maxStuck(S, T);
    lily(S, T, T > tJ1 + 0.1 ? 'shock' : 'scared');
    S.puff(Yd(PILE[0], 1.6, PILE[1] - 0.6), (T - tJ1) / 0.8, 1.2);
    const sh = T > tJ1 && T < tJ1 + 0.35 ? 0.09 : 0.01;
    cam(C, T, u, Yd(8.5, 3.0, 19.0), Yd(8.8, 2.8, 19.6), Yd(1.0, 3.8, 5.0), Yd(1.0, 3.2, 6.0), 42, sh);
  }, { stamp: { t0: tJ1, text: 'POOF!', color: '#ffffff', y: 0.24, hold: 0.7 } });
  // 19. "He landed on his face!": legs in the air; Lily laughing in the doorway
  add(ls('l2') - 0.05, SNOW, (T, t, u, S, C) => {
    yard(S); S.snow(1, T, Yd(0, 6, 6), 10, 12, 0.26);
    maxStuck(S, T);
    lily(S, T, talk(T, 'l2', 'laugh', 'laugh'), { armL: [-0.6, 0, 0.6], armR: [-1.8, 0, -0.2], lean: -0.1 * Math.abs(Math.sin(T * 9)), head: [-0.15, 0, 0.06 * Math.sin(T * 18)] });
    S.say3(0, 'HA HA!', S.headPos(S.lily, 1.6).add(new THREE.Vector3(0.6, 0.6, 0.4)), clamp((T - w('l2', 0)) / 0.15), 1.5);
    ginger(S, T, 'smug');
    cam(C, T, u, Yd(7.4, 4.6, 16.5), Yd(6.6, 4.4, 15.6), Yd(-0.2, 2.8, 4.6), null, 44, 0.01);
  });
  // 20. "Turns out the cat twist only works if you're a cat.": Ginger on the crate, licking her paw; Max's legs behind
  add(ls('n15') - 0.15, SNOW, (T, t, u, S, C) => {
    yard(S); S.snow(1, T, Yd(3, 4, 9), 8, 10, 0.24);
    maxStuck(S, T);
    const lick = T > w('n15', 6);
    S.pet(S.cat, S.CRATE[0], S.CRATE[2], -1.74, { sit: true, tail: 0, wag: Math.sin(T * 2) * 0.6, ...(lick ? { head: [0.35, 0.2, 0] } : {}) }, lick ? 'lick' : 'smug', S.CRATE[1]);
    const c = S.CRATE;
    cam(C, T, u, [c[0] - 6.4, c[1] + 1.3, c[2] - 1.2], [c[0] - 5.6, c[1] + 1.1, c[2] - 0.9], [c[0] + 0.6, c[1] + 1.0, c[2] + 0.5], null, 40, 0.008);
  }, { labels: [{ text: '😼 CATS ONLY', x: 0.5, y: 0.14, t0: w('n15', 9), color: '#ffb050' }] });
  // 21. "I'm okay!": Max pops up out of the snow with a snow cap, thumbs up; the end card
  END = le('m2') + 0.25;
  add(ls('m2') - 0.15, SNOW, (T, t, u, S, C, fx) => {
    yard(S); S.snow(1, T, Yd(0, 6, 8), 10, 12, 0.26);
    const up = easeOut(clamp((T - ls('m2') + 0.05) / 0.3)), P = Yd(PILE[0], 0, PILE[1] - 0.6);
    S.put(S.max, P[0], P[2], 0.15, { armR: [lerp(-0.3, -2.6, up), 0, -0.3], armL: [-0.4, 0, 0.3], head: [0, 0.1 * Math.sin(T * 3), 0] }, T > le('m2') ? 'hugeGrin' : talk(T, 'm2', 'grin', 'hugeGrin'), lerp(-1.6, 0.25, up));
    S.snowCap.visible = true;
    S.puff(Yd(P[0], 1.6, P[2]), (T - ls('m2') + 0.05) / 0.7, 0.8);
    lily(S, T, 'laugh', { armL: [-0.6, 0, 0.6], armR: [-0.6, 0, -0.6] }); ginger(S, T, 'smug');
    fx.fade = 0.45 * smooth(END, END + 0.6, T);
    const h = S.headPos(S.max, 0);
    cam(C, T, u, [h.x + 1.0, h.y + 0.9, h.z + 6.8], [h.x + 1.3, h.y + 1.6, h.z + 8.6], [h.x, h.y - 0.6, h.z], [h.x, h.y - 0.2, h.z], 42, 0.008);
  }, { card: true });
  return { shots };
}

// ================= 2D: labels, stamps, the slow-mo badge, the ear inset, the end card =================
const FONT = (px) => `900 ${px}px Montserrat, 'Noto Color Emoji'`;
function pill(ctx, text, cx, cy, size, color, age) {
  const s = age < 0.08 ? 0.6 + 0.6 * (age / 0.08) : age < 0.18 ? 1.2 - 0.2 * ((age - 0.08) / 0.1) : 1;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.font = FONT(size); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let tw = ctx.measureText(text).width;
  const maxW = 920; if (tw + size * 1.2 > maxW) { size = Math.floor(size * (maxW - size * 1.2) / tw); ctx.font = FONT(size); tw = ctx.measureText(text).width; }
  const ph = size * 1.5, pw = tw + size * 1.2;
  ctx.fillStyle = 'rgba(10,18,36,0.8)';
  ctx.beginPath(); ctx.roundRect(-pw / 2, -ph / 2, pw, ph, ph / 2); ctx.fill();
  ctx.lineWidth = size * 0.08; ctx.strokeStyle = color; ctx.stroke();
  ctx.fillStyle = color; ctx.fillText(text, 0, size * 0.05);
  ctx.restore();
}
function bigText(ctx, text, x, y, px, color, maxW) {
  ctx.font = FONT(px);
  const tw = ctx.measureText(text).width;
  if (tw > maxW) { px = Math.floor(px * maxW / tw); ctx.font = FONT(px); }
  ctx.lineJoin = 'round'; ctx.lineWidth = px * 0.2; ctx.strokeStyle = '#000'; ctx.strokeText(text, x, y);
  ctx.fillStyle = color; ctx.fillText(text, x, y);
}
// the balance sensor inset: three fluid-filled loops; the fluid settles to show which way is down
function earInset(ctx, W, H, T, e) {
  const a = clamp((T - e.t0) / 0.3); if (a <= 0) return;
  const cx = W * 0.5, cy = H * 0.3, R = W * 0.2, s = a < 1 ? 0.7 + 0.3 * easeOut(a) : 1;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(12,18,40,0.88)'; ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 10; ctx.strokeStyle = '#ffe11f'; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R - 6, 0, Math.PI * 2); ctx.clip();
  // three loops (semicircular canals), each half full of blue fluid that sloshes, then settles "down"
  const settle = smooth(e.t0 + 0.4, e.down, T), slosh = (1 - settle) * Math.sin(T * 7) * 0.5;
  const loops = [[-R * 0.32, -R * 0.12, R * 0.3, 0], [R * 0.3, -R * 0.2, R * 0.26, 0.9], [0, R * 0.3, R * 0.28, -0.6]];
  for (const [x, y, r, rot] of loops) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.lineWidth = r * 0.36; ctx.strokeStyle = 'rgba(255,220,200,0.95)'; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = r * 0.24; ctx.strokeStyle = '#3aa8ff'; ctx.beginPath(); const mid = Math.PI / 2 - rot + slosh; ctx.arc(0, 0, r, mid - 1.4, mid + 1.4); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  bigText(ctx, '👂 BALANCE SENSOR', 0, -R - 50, 54, '#ffe11f', W * 0.8);
  const d = clamp((T - e.down) / 0.25);
  if (d > 0) { ctx.globalAlpha = a * d; bigText(ctx, '⬇ DOWN!', 0, R + 64, 72, '#7aff8a', W * 0.7); }
  ctx.restore();
}
export function overlay(ctx, T, W, H, i) {
  const x = EXTRA[i];
  if (!x) return;
  if (x.flash !== undefined) { const a = 1 - clamp((T - x.flash) / 0.35); if (a > 0) { ctx.save(); ctx.globalAlpha = a * 0.85; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H); ctx.restore(); } }
  if (x.chip) pill(ctx, '🐱 ' + x.chip, W / 2, H * 0.06, 50, '#ffb050', T);
  if (x.slowmo) {
    const blink = Math.sin(T * 6) > -0.2;
    ctx.save(); ctx.globalAlpha = 0.95; pill(ctx, x.replay ? '⏪ REPLAY · X-RAY' : (blink ? '🔴' : '⚫') + ' SLOW MOTION ×0.05', W / 2, H * 0.06, 44, x.replay ? '#7ad8ff' : '#ff6a6a', 1); ctx.restore();
  }
  if (x.ear) earInset(ctx, W, H, T, x.ear);
  if (x.labels) for (const l of x.labels) {
    if (T < l.t0 || (l.until && T > l.until)) continue;
    pill(ctx, l.text, W * l.x, H * l.y, 58, l.color || '#ffffff', T - l.t0);
  }
  if (x.stamp && T >= x.stamp.t0) {
    const a = T - x.stamp.t0, hold = x.stamp.hold ?? 1.2, s = a < 0.1 ? 2.2 - 1.2 * (a / 0.1) : 1, op = 1 - clamp((a - hold) / 0.3);
    if (op > 0) {
      ctx.save(); ctx.globalAlpha = op; ctx.translate(W / 2, H * x.stamp.y); ctx.rotate(-0.06); ctx.scale(s, s);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      bigText(ctx, x.stamp.text, 0, 0, 140, x.stamp.color, W * 0.9);
      if (x.stamp.sub) bigText(ctx, x.stamp.sub, 0, 120, 64, '#ffffff', W * 0.86);
      ctx.restore();
    }
  }
  if (x.card) {
    const a = clamp((T - END) / 0.35);
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    bigText(ctx, '🐱 EXPLAINED #12', W / 2, H * 0.3, 84, '#ffb050', W * 0.86);
    bigText(ctx, 'WHY DO CATS ALWAYS', W / 2, H * 0.39, 84, '#ffffff', W * 0.88);
    bigText(ctx, 'LAND ON THEIR FEET?', W / 2, H * 0.47, 104, '#ffe11f', W * 0.9);
    pill(ctx, 'FOLLOW FOR #13 👆', W / 2, H * 0.58, 60, '#ffffff', 1);
    ctx.restore();
  }
}
