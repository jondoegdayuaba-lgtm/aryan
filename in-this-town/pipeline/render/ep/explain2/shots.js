// Shot list for "Explained #2: Why ice cream gives you brain freeze". Story in the summer park, science in the
// diorama (the roof of the mouth seen from below), labels, stamps and a stopwatch drawn over the picture, an end card.
// Staging: the boy stands at KP and his sister at SP, both turned 3/4 toward the +z cameras; Mom sits on the picnic bench.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makePark, TRUCK, BENCH, LAB } from './sets.js';

export const makers = { park: () => makePark() };
export const captionStyle = { size: 96, weight: 900, stroke: 0.16, shadow: 0.5, y: 0.73, color: '#ffffff', voiceColor: '#ffe11f', voiceScale: 1.2 };
export const style = { roblox: true };

const EXTRA = [];   // per-shot 2D extras: labels [{text, x, y, t0, color, at}], stamp {text, t0, color, y}, timer, card
const SCR = {};     // screen positions of things the labels point at, written by the shots each frame
let END = 0, T_GO = 0, T_DONE = 0, T_TIMER_OUT = 0;

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s, le = (id) => line(id).e, w = (id, i) => line(id).words[i].s;
  const D = TL.duration;
  const shots = [];
  const add = (start, set, fx, run, x2 = null) => { EXTRA[shots.length] = x2; shots.push({ start, set, fx, run }); };
  const cam = (C, T, u, a, b, la, lb, fov = 42, shake = 0.02, e = ease) => {
    const k = e(clamp(u)); const p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    C.position.set(p[0] + noise1(T * 0.9, 1) * shake, p[1] + noise1(T * 0.8, 2) * shake, p[2] + noise1(T * 0.7, 3) * shake);
    C.up.set(0, 1, 0); C.lookAt(l[0] + noise1(T * 0.6, 4) * shake * 0.6, l[1] + noise1(T * 0.5, 5) * shake * 0.6, l[2]);
    C.fov = fov; C.near = 0.1; C.far = 6000; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
  };
  const SUN = { exposure: 1.0, bloom: [0.3, 0.5, 0.86], vignette: 0.28, sat: 1.12 };
  const LABFX = { exposure: 1.0, bloom: [0.5, 0.5, 0.75], vignette: 0.5, sat: 1.12 };
  const face = (from, to) => Math.atan2(to[0] - from[0], to[1] - from[1]);
  const KP = [-1.7, 1.4], SP = [1.9, 2.0];
  const KRY = 0.75, SRY = -0.75;
  const LX = LAB[0], LZ = LAB[1];
  const park = (S, T, x = 0, z = 0) => { S.reset(); S.sunAt(x, z, 0.7); };
  const lab = (S, T, o) => { S.reset(); S.lab.set(T, o); };
  const L = (x, y, z) => [LX + x, y, LZ + z];
  const headOf = (c) => { c.root.updateMatrixWorld(true); const m = new THREE.Vector3(); c.head.getWorldPosition(m); m.y += 0.6 * c.root.scale.y; return m; };
  const mouthOf = (c) => { c.root.updateMatrixWorld(true); return c.head.localToWorld(new THREE.Vector3(0, 0.36, 0.62)); };
  const foreOf = (c) => { c.root.updateMatrixWorld(true); return c.head.localToWorld(new THREE.Vector3(0, 1.0, 0.62)); };
  const toScr = (C, v) => { const p = v.clone().project(C); return [(p.x + 1) / 2, (1 - p.y) / 2]; };
  const facingCam = (o, C) => { o.quaternion.copy(C.quaternion); };
  // the cone held in the right hand (scoops up); or at his mouth while he gobbles
  const coneInHand = (S, c, k = 0, s = 0.95) => { const h = S.hand(c); S.cone.visible = true; S.cone.scale.setScalar(s); S.cone.position.set(h.x, h.y + 1.45 * s, h.z); S.cone.rotation.set(0, 0, 0); S.eat(k); };
  const coneAtMouth = (S, c, k, T) => {
    const m = mouthOf(c), f = new THREE.Vector3(Math.sin(c.root.rotation.y), 0, Math.cos(c.root.rotation.y));
    S.cone.visible = true; S.cone.scale.setScalar(0.95); S.eat(k);
    const top = [1.95, 1.3, 0.75, 0.2][Math.min(3, Math.floor(k * 3.2))];
    S.cone.position.copy(m).addScaledVector(f, 0.55 + 0.12 * Math.sin(T * 30)).add(new THREE.Vector3(0, -top * 0.95 + 0.05, 0));
    S.cone.rotation.set(0.25 * Math.sin(T * 23), 0, 0.2 * Math.sin(T * 17));
  };
  const billAt = (b, v, C) => { b.visible = true; b.position.copy(v); facingCam(b, C); };
  const MOMP = [BENCH[0], BENCH[1] + 0.45];
  const mom = (S, pose = {}, fc = 'neutral') => S.put(S.mom, MOMP[0], MOMP[1], 0, { sit: true, ...pose }, fc, 0.3);

  T_GO = w('g1', 2); T_DONE = w('n04', 2); T_TIMER_OUT = ls('n05') + 0.4;
  const eatK = (T) => clamp((T - T_GO) / (T_DONE - T_GO));

  // ===== THE BET =====
  // 1. "This kid thinks he can eat a whole ice cream...": he walks from the truck with a giant cone, his sister behind
  add(0, 'park', SUN, (T, t, u, S, C) => {
    park(S, T, -4, 0);
    const k = easeOut(clamp(t / 2.6));
    const kx = lerp(TRUCK[0] + 2, KP[0], k), kz = lerp(TRUCK[1] + 5, KP[1], k);
    S.put(S.kid, kx, kz, lerp(0.9, KRY, k), k < 1 ? { walk: T * 8, walkAmp: 0.5 * (1 - k) + 0.05, armR: [-1.0, 0, -0.5] } : { armR: [-1.0, 0, -0.5] }, 'hugeGrin');
    coneInHand(S, S.kid);
    const sk = easeOut(clamp((t - 0.4) / 2.6));
    S.put(S.sis, lerp(TRUCK[0] + 1, SP[0], sk), lerp(TRUCK[1] + 3.5, SP[1], sk), lerp(1.2, SRY, sk), sk < 1 ? { walk: T * 10, walkAmp: 0.6 } : {}, 'smug', Math.abs(Math.sin(T * 10)) * 0.25 * (1 - sk));
    cam(C, T, u, [6, 7.5, 21], [2.5, 5.6, 15.5], [-5, 3.6, -2], [-0.6, 3.3, 0.5], 42, 0.02);
  });
  // 2. "...a whole ice cream in ten seconds.": close on him and the giant cone; he licks his lips
  add(w('n01', 8) - 0.1, 'park', SUN, (T, t, u, S, C) => {
    park(S, T, KP[0], KP[1]);
    S.put(S.kid, KP[0], KP[1], KRY, { armR: [-1.25, 0, -0.55] }, t > 0.6 ? 'lick' : 'hugeGrin');
    coneInHand(S, S.kid);
    const m = headOf(S.kid);
    cam(C, T, u, [m.x + 2.2, m.y - 0.1, m.z + 7.4], [m.x + 1.9, m.y - 0.1, m.z + 6.6], [m.x + 0.8, m.y - 0.35, m.z + 0.4], null, 40, 0.012);
  });
  // 3. "His little sister just bet him a dollar that he can't.": she holds up a dollar, smug
  add(ls('n02') - 0.1, 'park', SUN, (T, t, u, S, C) => {
    park(S, T, SP[0], SP[1]);
    const up = smooth(w('n02', 4) - 0.2, w('n02', 4) + 0.2, T);
    S.put(S.sis, SP[0], SP[1], SRY, { armR: [lerp(-0.2, -2.7, up), 0, -0.15] }, 'smug');
    const m = headOf(S.sis);
    cam(C, T, u, [m.x - 1.0, m.y + 0.4, m.z + 7.6], [m.x - 0.8, m.y + 0.4, m.z + 6.8], [m.x + 0.3, m.y + 0.1, m.z], null, 40, 0.012);
    if (up > 0.05) { const h = S.hand(S.sis); h.y += 0.45; billAt(S.bill1, h, C); S.bill1.scale.setScalar(0.85 + 0.25 * Math.sin(Math.PI * smooth(w('n02', 7) - 0.1, w('n02', 7) + 0.3, T))); }
  }, { labels: [{ text: 'THE BET: $1 💵', x: 0.5, y: 0.2, t0: w('n02', 7), color: '#9fe08a' }] });
  // 4. "Ten seconds. Go!": she points; the stopwatch starts
  add(ls('g1') - 0.1, 'park', SUN, (T, t, u, S, C) => {
    park(S, T, 0, 1);
    S.put(S.sis, SP[0], SP[1], SRY, { armR: [-1.55, 0, 0.15] }, T > T_GO ? 'gasp' : 'happy');
    S.put(S.kid, KP[0], KP[1], KRY, { armR: [-1.0, 0, -0.5] }, 'determined');
    coneInHand(S, S.kid);
    cam(C, T, u, [3.8, 4.6, 11.5], [3.4, 4.5, 10.6], [-0.4, 3.2, 1.4], null, 42, 0.015);
  }, { timer: true });
  // 5. the gobbling: chomp chomp chomp, the cone shrinking scoop by scoop
  add(T_GO - 0.02, 'park', SUN, (T, t, u, S, C) => {
    park(S, T, KP[0], KP[1]);
    S.put(S.kid, KP[0], KP[1], KRY, { armR: [-2.0, 0, -0.35], head: [0.15 + 0.12 * Math.sin(T * 26), 0, 0], lean: 0.12 }, 'chew');
    coneAtMouth(S, S.kid, eatK(T), T);
    S.burst2([S.cone.position.x, S.cone.position.y + 1.2, S.cone.position.z], 1.2, 0.5 * Math.abs(Math.sin(T * 13)));
    const m = headOf(S.kid);
    cam(C, T, u, [m.x + 2.6, m.y - 0.2, m.z + 6.2], [m.x + 2.2, m.y - 0.2, m.z + 5.6], [m.x + 0.5, m.y - 0.6, m.z], null, 42, 0.09);
  }, { timer: true });
  // 6. "...he's winning.": his sister can't believe it; he gobbles behind her
  add(w('n03', 3) - 0.1, 'park', SUN, (T, t, u, S, C) => {
    park(S, T, 0, 1);
    S.put(S.kid, KP[0], KP[1], KRY, { armR: [-2.0, 0, -0.35], head: [0.15 + 0.12 * Math.sin(T * 26), 0, 0], lean: 0.12 }, 'chew');
    coneAtMouth(S, S.kid, eatK(T), T);
    S.put(S.sis, SP[0], SP[1], SRY - 0.2, { armL: [-0.7, 0, -1.1], armR: [-0.7, 0, 1.1] }, 'shock');
    cam(C, T, u, [SP[0] + 1.0, 4.0, SP[1] + 7.6], [SP[0] + 0.8, 3.9, SP[1] + 7.0], [SP[0] - 1.4, 3.3, SP[1] - 0.4], null, 42, 0.03);
  }, { timer: true });
  // 7. "Nine seconds. Done.": the last bite; arms up
  add(ls('n04') - 0.1, 'park', SUN, (T, t, u, S, C, fx) => {
    park(S, T, KP[0], KP[1]);
    const done = T > T_DONE;
    S.put(S.kid, KP[0], KP[1], KRY, done ? { armL: [-2.9, 0, 0.35], armR: [-2.9, 0, -0.35] } : { armR: [-2.0, 0, -0.35], head: [0.15 + 0.12 * Math.sin(T * 26), 0, 0], lean: 0.12 }, done ? 'hugeGrin' : 'chew', done ? Math.abs(Math.sin((T - T_DONE) * 7)) * 0.4 * (1 - clamp((T - T_DONE) / 0.9)) : 0);
    if (!done) coneAtMouth(S, S.kid, eatK(T), T);
    S.burst([KP[0], 5.5, KP[1]], 4, done ? 1 - clamp((T - T_DONE) / 0.8) : 0);
    const m = headOf(S.kid);
    cam(C, T, u, [m.x + 2.4, m.y - 0.6, m.z + 7.6], [m.x + 2.2, m.y - 0.6, m.z + 7.0], [m.x + 0.3, m.y - 1.1, m.z], null, 42, 0.03);
  }, { timer: true, stamp: { text: 'DONE! ✅', t0: T_DONE + 0.02, color: '#7dffb0', y: 0.3 } });
  // 8. "Ha! Pay up!": he holds out his hand to her
  add(ls('k1') - 0.1, 'park', SUN, (T, t, u, S, C) => {
    park(S, T, 0, 1);
    S.put(S.kid, KP[0], KP[1], face(KP, SP) - 0.4, { armR: [-1.45, 0, 0.1] }, 'hugeGrin');
    S.put(S.sis, SP[0], SP[1], face(SP, KP) + 0.5, { armL: [-1.25, 0, 0.95], armR: [-1.25, 0, -0.95] }, 'annoyed');
    cam(C, T, u, [SP[0] + 2.6, 5.0, SP[1] + 5.2], [SP[0] + 2.2, 4.9, SP[1] + 4.6], [KP[0] + 0.3, 3.6, KP[1]], null, 40, 0.012);
  }, { timer: true });

  // ===== BRAIN FREEZE =====
  const tHit = w('n05', 3);
  // 9. "And then... it hit him.": a slow push-in on his grin... then the cold flash
  add(ls('n05') - 0.1, 'park', SUN, (T, t, u, S, C, fx) => {
    park(S, T, KP[0], KP[1]);
    const hit = T > tHit;
    S.put(S.kid, KP[0], KP[1], KRY, hit ? { armL: [-0.4, 0, 0.5], armR: [-0.4, 0, -0.5] } : { armR: [-0.3, 0, -0.1] }, hit ? 'shock' : 'hugeGrin');
    S.frost.material.opacity = 0.55 * smooth(tHit, tHit + 0.25, T);
    S.burst([KP[0], 5.2, KP[1]], 2.2, hit ? 1 - clamp((T - tHit) / 0.6) : 0);
    if (hit) fx.flash = 0.6 * (1 - clamp((T - tHit) / 0.25));
    const m = headOf(S.kid), sh = hit ? 0.25 * (1 - clamp((T - tHit) / 0.4)) : 0;
    cam(C, T, u, [m.x + 1.4, m.y + 0.1, m.z + 7.4], [m.x + 1.0, m.y + 0.05, m.z + 4.8], [m.x + 0.2, m.y - 0.4, m.z], null, 40, 0.01 + sh);
  });
  // 10. "Aaah! My brain! My brain is freezing!": clutching his head, hopping around
  add(ls('k2') - 0.1, 'park', SUN, (T, t, u, S, C) => {
    park(S, T, KP[0], KP[1]);
    const hop = Math.abs(Math.sin(T * 8.5)) * 0.55;
    S.put(S.kid, KP[0] + Math.sin(T * 3) * 0.6, KP[1], KRY + Math.sin(T * 4) * 0.5, { armL: [-2.85, 0, -0.42], armR: [-2.85, 0, 0.42], legL: [0.5 * Math.sin(T * 8.5), 0, 0], legR: [-0.5 * Math.sin(T * 8.5), 0, 0] }, 'scream', hop);
    S.frost.material.opacity = 0.55;
    S.burst([KP[0], 5.4, KP[1]], 2.6, 0.6);
    S.put(S.sis, SP[0] + 1.2, SP[1] + 0.5, SRY, { armL: [-1.25, 0, 0.95], armR: [-1.25, 0, -0.95] }, 'laugh');
    cam(C, T, u, [KP[0] + 2.0, 4.6, 11.6], [KP[0] + 1.8, 4.4, 10.4], [KP[0] + 0.8, 3.6, 1.4], null, 42, 0.05);
  }, { stamp: { text: 'BRAIN FREEZE! 🥶', t0: w('k2', 0) + 0.15, color: '#9fe3ff', y: 0.22 } });
  // 11. "Relax. Your brain isn't actually freezing.": time stops mid-hop; then the zoom into his mouth
  const tFreeze = ls('n06') - 0.1, tZoom = w('n06', 6) - 0.05, tLab1 = w('n06', 9) + 0.05;
  add(tFreeze, 'park', SUN, (T, t, u, S, C) => {
    park(S, T, KP[0], KP[1]);
    const Tf = tFreeze;   // frozen in time
    S.put(S.kid, KP[0] + Math.sin(Tf * 3) * 0.6, KP[1], KRY + Math.sin(Tf * 4) * 0.5, { armL: [-2.85, 0, -0.42], armR: [-2.85, 0, 0.42], legL: [0.5 * Math.sin(Tf * 8.5), 0, 0], legR: [-0.5 * Math.sin(Tf * 8.5), 0, 0] }, 'scream', Math.abs(Math.sin(Tf * 8.5)) * 0.55);
    S.frost.material.opacity = 0.55;
    const mo = mouthOf(S.kid), m = headOf(S.kid);
    const z = easeIn(smooth(tZoom, tLab1, T));
    const a = [m.x + 1.6, m.y + 0.2, m.z + 8.2], b = [m.x + 1.2, m.y + 0.1, m.z + 6.4];
    const p = lerpV(lerpV(a, b, ease(clamp(t / (tZoom - tFreeze)))), [mo.x + Math.sin(KRY) * 0.6, mo.y, mo.z + Math.cos(KRY) * 0.6], z);
    cam(C, T, 0, p, null, lerpV([m.x, m.y - 0.3, m.z], [mo.x, mo.y, mo.z], z), null, lerp(40, 60, z), 0.004);
    SCR.head = toScr(C, foreOf(S.kid));
  }, { labels: [{ text: 'BRAIN: NOT FROZEN ✅', x: 0.5, y: 0.2, t0: w('n06', 1), color: '#7dffb0', until: tZoom }], pause: true });

  // ===== THE SCIENCE (inside the mouth) =====
  const tScoop = ls('n08'), tTouch = w('n08', 4), tSqueeze = w('n08', 7);
  const tSwell = w('n09', 5), tNerve = w('n09', 13), tUp = w('n09', 15) - 0.1;
  // 12. "The roof of your mouth is packed with tiny blood vessels.": looking up at it
  add(tLab1, 'park', LABFX, (T, t, u, S, C) => {
    lab(S, T, { vsize: 1 + 0.25 * smooth(w('n07', 8), w('n07', 8) + 0.3, T) * (1 - smooth(w('n07', 10) + 0.4, w('n07', 10) + 0.8, T)), flow: 1 });
    cam(C, T, u, L(13, 2.0, 14), L(11, 2.6, 11.5), L(-1, 7.0, -1), L(-0.5, 7.0, -0.5), 46, 0.02);
  }, { labels: [{ text: 'ROOF OF YOUR MOUTH 👄', x: 0.5, y: 0.2, t0: ls('n07') + 0.1 }, { text: 'BLOOD VESSELS 🩸', x: 0.5, y: 0.55, t0: w('n07', 8), color: '#ff8a9a' }] });
  // 13. "When something super cold touches it, they squeeze shut...": the scoop comes up; frost; the vessels pinch
  add(ls('n08') - 0.1, 'park', LABFX, (T, t, u, S, C) => {
    const sc = easeOut(smooth(tScoop, tTouch, T)), sq = smooth(tSqueeze - 0.1, tSqueeze + 0.4, T);
    lab(S, T, { scoop: sc, cold: smooth(w('n08', 3), tTouch + 0.3, T), frost: smooth(tTouch, tTouch + 1.2, T), vsize: lerp(1, 0.32, sq), flow: lerp(1, 0.08, sq) });
    cam(C, T, u, L(13, 3.0, 15), L(11, 3.4, 13), L(-0.5, 6.2, -1), L(-0.5, 6.6, -0.5), 46, 0.02 + (T > tTouch ? 0.1 * (1 - clamp((T - tTouch) / 0.3)) : 0));
  }, { labels: [{ text: 'SUPER COLD ❄️', x: 0.5, y: 0.6, t0: w('n08', 2), color: '#9fe3ff' }, { text: 'SQUEEZE! 🤏', x: 0.5, y: 0.2, t0: tSqueeze, color: '#ff8a9a' }] });
  // 14. "Then a second later they swell back open, and that rush of blood sets off a big nerve...": balloon + rush
  add(ls('n09') - 0.1, 'park', LABFX, (T, t, u, S, C) => {
    const sw = smooth(tSwell - 0.1, tSwell + 0.25, T), ov = Math.sin(Math.PI * smooth(tSwell, tSwell + 0.5, T)) * 0.35;
    lab(S, T, { scoop: 1, cold: 0.5, frost: 1, vsize: lerp(0.32, 1.55, sw) + ov, flow: lerp(0.08, 3.2, sw), nerve: smooth(tNerve - 0.1, tNerve + 0.4, T) });
    cam(C, T, u, L(11, 3.4, 13), L(9, 3.8, 11), L(-0.5, 6.6, -0.5), L(0.5, 7.0, -0.5), 46, 0.02 + (T > tSwell ? 0.12 * (1 - clamp((T - tSwell) / 0.4)) : 0));
  }, { labels: [{ text: 'WHOOSH! 💥', x: 0.5, y: 0.2, t0: tSwell, color: '#ff8a9a', until: tNerve - 0.05 }, { text: 'BIG NERVE ⚡', x: 0.5, y: 0.2, t0: tNerve, color: '#ffe11f' }] });
  // 15. "...that runs right up into your face.": above the palate, racing along the glowing nerve
  add(tUp, 'park', { ...LABFX, bloom: [0.25, 0.4, 0.9] }, (T, t, u, S, C) => {
    lab(S, T, { scoop: 1, cold: 0.4, frost: 1, vsize: 1.55, flow: 3, nerve: 1 });
    const k = ease(clamp(t / (le('n09') + 0.3 - tUp)));
    const cv = S.lab.curve, p = cv.getPointAt(lerp(0.05, 0.75, k)), q = cv.getPointAt(lerp(0.2, 0.95, k));
    cam(C, T, 0, [LX + p.x + 10, p.y + 3.5, LZ + p.z + 13], null, [LX + q.x, q.y, LZ + q.z], null, 50, 0.03);
  }, { labels: [{ text: 'TO YOUR FACE ➡️', x: 0.5, y: 0.2, t0: w('n09', 19), color: '#ffe11f' }] });

  // ===== THE TRICK YOUR BRAIN PLAYS =====
  // 16. "Your brain gets confused, and thinks the pain is coming from your forehead.": he holds his forehead
  const tFore = w('n10', 5);
  add(ls('n10') - 0.1, 'park', SUN, (T, t, u, S, C) => {
    park(S, T, KP[0], KP[1]);
    S.put(S.kid, KP[0], KP[1], KRY, { armR: [-2.85, 0, 0.42], armL: [-0.3, 0, -0.2], head: [0.1, 0.2 * Math.sin(T * 2), 0.15 * Math.sin(T * 2.5)] }, T < tFore ? 'dizzy' : 'panic');
    S.frost.material.opacity = 0.4;
    S.ouch.material.opacity = T > tFore ? 0.55 + 0.35 * Math.sin(T * 12) : 0;
    const m = headOf(S.kid);
    cam(C, T, u, [m.x + 1.4, m.y + 0.3, m.z + 6.6], [m.x + 1.1, m.y + 0.2, m.z + 5.6], [m.x + 0.2, m.y - 0.4, m.z], null, 40, 0.015);
    SCR.fore = toScr(C, foreOf(S.kid)); SCR.mouth = toScr(C, mouthOf(S.kid));
  }, { labels: [{ text: 'FEELS LIKE HERE 🤕', at: 'fore', dy: -0.09, t0: w('n10', 7), color: '#ff8a9a' }, { text: 'REALLY FROM HERE 👄', at: 'mouth', dy: 0.1, t0: w('n10', 10), color: '#9fe3ff' }], qmarks: [ls('n10'), tFore] });

  // ===== THE FIX =====
  const tPress = w('n11', 4), tFlat = w('n11', 13);
  // 17. "So here's the fix.": he's still hurting
  add(ls('n11') - 0.1, 'park', SUN, (T, t, u, S, C) => {
    park(S, T, KP[0], KP[1]);
    S.put(S.kid, KP[0], KP[1], KRY, { armR: [-2.85, 0, 0.42], armL: [-2.85, 0, -0.42] }, 'scream');
    S.frost.material.opacity = 0.45; S.ouch.material.opacity = 0.5 + 0.3 * Math.sin(T * 12);
    const m = headOf(S.kid);
    cam(C, T, u, [m.x + 1.0, m.y + 0.2, m.z + 7.2], [m.x + 0.8, m.y + 0.1, m.z + 6.2], [m.x, m.y - 0.6, m.z], null, 42, 0.02);
  });
  // 18. "Press your tongue flat against the roof of your mouth.": the tongue rises and presses flat
  add(tPress - 0.1, 'park', LABFX, (T, t, u, S, C) => {
    const tg = ease(smooth(tPress, tFlat, T));
    lab(S, T, { scoop: 1 - smooth(tPress - 0.1, tPress + 0.4, T), cold: 0.3, frost: 1, vsize: 1.5, flow: 2.5, nerve: 1, tongue: tg, warm: smooth(tFlat - 0.3, tFlat + 0.3, T) * 0.4 });
    cam(C, T, u, L(13, 2.0, 15), L(12, 2.6, 13.5), L(-0.5, 5.4, -0.5), L(-0.5, 6.2, -0.5), 46, 0.02 + (T > tFlat ? 0.08 * (1 - clamp((T - tFlat) / 0.3)) : 0));
  }, { labels: [{ text: 'TONGUE 👅', x: 0.5, y: 0.62, t0: w('n11', 6), color: '#ff8a9a' }, { text: 'PRESS! ⬆️', x: 0.5, y: 0.2, t0: tFlat - 0.1 }] });
  // 19. "Your warm tongue heats it back up...": warmth flows in, the frost melts, everything calms down
  const tGone = w('n12', 9) - 0.1;
  add(ls('n12') - 0.1, 'park', LABFX, (T, t, u, S, C) => {
    const k = smooth(w('n12', 2), tGone, T);
    lab(S, T, { frost: 1 - k, vsize: lerp(1.5, 1, k), flow: lerp(2.5, 1, k), nerve: 1 - smooth(w('n12', 5), tGone, T), tongue: 1, warm: 0.4 + 0.6 * smooth(ls('n12'), w('n12', 2), T) });
    cam(C, T, u, L(12, 2.6, 13.5), L(11, 3.0, 12.5), L(-0.5, 6.2, -0.5), L(-0.5, 6.6, -0.5), 46, 0.02);
  }, { labels: [{ text: 'WARM 🔥', x: 0.5, y: 0.2, t0: w('n12', 1), color: '#ffb060' }] });
  // 20. "...and the freeze is gone in seconds.": back in the park; the frost melts off his head; relief
  add(tGone, 'park', SUN, (T, t, u, S, C) => {
    park(S, T, KP[0], KP[1]);
    const k = smooth(0, 0.6, t);
    S.put(S.kid, KP[0], KP[1], KRY, { armL: [-0.3 * (1 - k), 0, 0.2], armR: [-0.3 * (1 - k), 0, -0.2], lean: -0.08 * k }, k > 0.4 ? 'proud' : 'shut');
    S.frost.material.opacity = 0.45 * (1 - k);
    S.burst2([KP[0], 5.6, KP[1]], 2.4, 0.9 * Math.sin(Math.PI * clamp(t / 1.2)));
    const m = headOf(S.kid);
    cam(C, T, u, [m.x + 1.6, m.y + 0.1, m.z + 7.0], [m.x + 1.4, m.y + 0.1, m.z + 6.2], [m.x + 0.2, m.y - 0.5, m.z], null, 40, 0.012);
  }, { labels: [{ text: 'FREEZE GONE ✅', x: 0.5, y: 0.2, t0: tGone + 0.15, color: '#7dffb0' }] });
  // 21. "A sip of warm water works too.": a steaming mug
  add(ls('n13') - 0.1, 'park', SUN, (T, t, u, S, C) => {
    park(S, T, KP[0], KP[1]);
    const sip = smooth(w('n13', 1) - 0.1, w('n13', 1) + 0.3, T) * (1 - smooth(w('n13', 5), w('n13', 5) + 0.4, T));
    S.put(S.kid, KP[0], KP[1], KRY, { armR: [lerp(-1.1, -1.75, sip), 0, lerp(-0.55, -0.62, sip)], head: [-0.15 * sip, 0, 0] }, sip > 0.5 ? 'sweet' : 'smile');
    const h = S.hand(S.kid); S.mug.visible = true; S.mug.position.set(h.x, h.y + 0.25, h.z); S.mug.rotation.set(0, 0, 0);
    S.steamAt([h.x, h.y + 0.7, h.z], T);
    const m = headOf(S.kid);
    cam(C, T, u, [m.x + 1.8, m.y - 0.2, m.z + 6.4], [m.x + 1.5, m.y - 0.2, m.z + 5.6], [m.x + 0.3, m.y - 0.7, m.z], null, 40, 0.012);
  }, { labels: [{ text: 'WARM WATER 👍', x: 0.5, y: 0.2, t0: w('n13', 3), color: '#ffb060' }] });

  // ===== THE TWIST =====
  const tGive = w('n14', 3), tGot = w('n14', 6);
  // 22. "As for the dollar, his sister didn't mind losing.": she hands it over with a smile
  add(ls('n14') - 0.1, 'park', SUN, (T, t, u, S, C) => {
    park(S, T, 0, 1);
    const g = ease(smooth(tGive, tGot, T));
    S.put(S.kid, KP[0], KP[1], face(KP, SP) - 0.6, { armR: [-1.45, 0, 0.1] }, g > 0.8 ? 'happy' : 'smile');
    S.put(S.sis, SP[0], SP[1], face(SP, KP) + 0.9, { armR: [-1.45, 0, -0.1] }, 'smug');
    const a = S.hand(S.sis), b = S.hand(S.kid); a.y += 0.2; b.y += 0.2;
    billAt(S.bill1, a.lerp(b, g).add(new THREE.Vector3(0, Math.sin(Math.PI * g) * 0.5, 0)), C);
    cam(C, T, u, [0.4, 5.2, 13.2], [0.3, 5.0, 12.2], [0.1, 3.4, 1.6], null, 42, 0.012);
  });
  // 23. "She'd bet Mom five dollars he'd get brain freeze.": whip over to Mom on the bench, $5 in hand, sighing
  const SIS2 = [BENCH[0] - 2.6, BENCH[1] + 1.4];
  add(ls('n15') - 0.1, 'park', SUN, (T, t, u, S, C) => {
    park(S, T, BENCH[0], BENCH[1]);
    const up = smooth(w('n15', 2), w('n15', 3), T);
    mom(S, { armR: [lerp(-0.4, -1.8, up), 0, -0.1] }, 'annoyed');
    if (up > 0.05) { const h = S.hand(S.mom); h.y += 0.3; billAt(S.bill5, h, C); }
    const k = easeOut(smooth(ls('n15'), ls('n15') + 1.6, T));
    S.put(S.sis, lerp(BENCH[0] - 9, SIS2[0], k), lerp(BENCH[1] + 4, SIS2[1], k), lerp(Math.PI / 2, Math.PI / 2 - 0.5, k), k < 1 ? { walk: T * 11, walkAmp: 0.6 } : {}, 'hugeGrin', Math.abs(Math.sin(T * 11)) * 0.3 * (1 - k));
    S.put(S.kid, KP[0] + 2, KP[1] - 1, 1.2, { armR: [-0.9, 0, -0.1] }, 'gasp');
    const whip = 1 - easeOut(clamp(t / 0.35));
    cam(C, T, u, [BENCH[0] - 0.8 - whip * 8, 4.8, BENCH[1] + 15.5], [BENCH[0] - 0.9, 4.6, BENCH[1] + 14.4], [BENCH[0] - 0.9 - whip * 9, 3.0, BENCH[1] + 0.2], null, 42, 0.012);
  }, { labels: [{ text: 'THE REAL BET: $5 💸', x: 0.5, y: 0.2, t0: w('n15', 3), color: '#9fe08a' }] });
  // 24. "Pay up, Mom!": hand out; Mom pays; she cheers; her brother's jaw drops in the background
  const tPay = w('g2', 2) + 0.15;
  add(ls('g2') - 0.1, 'park', SUN, (T, t, u, S, C) => {
    park(S, T, BENCH[0], BENCH[1]);
    const g = ease(smooth(tPay, tPay + 0.5, T));
    mom(S, { armR: [-1.8 + g * 0.2, 0, lerp(-0.1, 0.3, g)] }, g > 0.5 ? 'smile' : 'annoyed');
    S.put(S.sis, SIS2[0], SIS2[1], Math.PI / 2 - 0.5, g < 1 ? { armR: [-1.5, 0, -0.1] } : { armR: [-2.8, 0, -0.3], armL: [-2.8, 0, 0.3] }, g < 1 ? 'hugeGrin' : 'laugh', g >= 1 ? Math.abs(Math.sin((T - tPay) * 8)) * 0.4 : 0);
    const a = S.hand(S.mom), b = S.hand(S.sis); a.y += 0.3; b.y += 0.3;
    billAt(S.bill5, a.lerp(b, g), C);
    S.put(S.kid, KP[0] + 3, KP[1] - 1.5, 1.0, { armR: [-0.9, 0, -0.1] }, 'shock');
    S.burst2([SIS2[0], 5.0, SIS2[1]], 3, g >= 1 ? 0.8 : 0);
    cam(C, T, u, [BENCH[0] - 0.6, 4.7, BENCH[1] + 13.6], [BENCH[0] - 0.7, 4.5, BENCH[1] + 12.6], [BENCH[0] - 1.2, 3.0, BENCH[1] + 0.4], null, 42, 0.012);
  }, { stamp: { text: '+$5 💸', t0: tPay + 0.5, color: '#9fe08a', y: 0.24 } });
  END = Math.max(le('g2') + 0.25, D - 1.9);
  // the end card
  add(END, 'park', SUN, (T, t, u, S, C, fx) => {
    park(S, T, 0, 0);
    S.put(S.kid, KP[0], KP[1], KRY, {}, 'smile'); S.put(S.sis, SP[0], SP[1], SRY, {}, 'laugh');
    fx.fade = 0.55 * smooth(0, 0.35, t);
    cam(C, T, u, [1, 5.5, 14], [1, 6.0, 16], [0, 4.2, 0], null, 42, 0.01);
  }, { card: true });
  return { shots };
}

// ================= 2D: labels, stamps, the stopwatch, the end card =================
const FONT = (px) => `900 ${px}px Montserrat, 'Noto Color Emoji'`;
function pill(ctx, text, cx, cy, size, color, age) {
  const s = age < 0.08 ? 0.6 + 0.6 * (age / 0.08) : age < 0.18 ? 1.2 - 0.2 * ((age - 0.08) / 0.1) : 1;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.font = FONT(size); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const tw = ctx.measureText(text).width, ph = size * 1.5, pw = tw + size * 1.2;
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
function stopwatch(ctx, T, W, H) {
  if (T < T_GO - 0.05 || T > T_TIMER_OUT) return;
  const a = clamp((T - T_GO + 0.05) / 0.12) * (1 - clamp((T - T_TIMER_OUT + 0.3) / 0.3));
  const left = T < T_DONE ? Math.max(1, Math.ceil(10 - 9 * (T - T_GO) / (T_DONE - T_GO))) : 1;
  const done = T >= T_DONE;
  const tick = T < T_DONE ? ((10 - 9 * (T - T_GO) / (T_DONE - T_GO)) % 1) : 0;
  const s = 1 + 0.12 * Math.max(0, tick - 0.8) / 0.2;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, H * 0.14); ctx.scale(s, s);
  const r = 108;
  ctx.fillStyle = 'rgba(10,18,36,0.85)'; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
  ctx.lineWidth = 12; ctx.strokeStyle = done ? '#7dffb0' : left <= 3 ? '#ff5a5a' : '#ffe11f';
  ctx.beginPath(); ctx.arc(0, 0, r - 10, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (left / 10)); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.fillRect(-16, -r - 30, 32, 26); ctx.fillRect(-30, -r - 40, 60, 14);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = FONT(110); ctx.fillStyle = done ? '#7dffb0' : '#ffffff';
  ctx.fillText(String(left), 0, 8);
  ctx.restore();
}
export function overlay(ctx, T, W, H, i) {
  const x = EXTRA[i];
  if (!x) return;
  if (x.timer) stopwatch(ctx, T, W, H);
  if (x.qmarks && T >= x.qmarks[0] && T < x.qmarks[1] + 0.6 && SCR.fore) {
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let k = 0; k < 3; k++) { const a = T * 2 + k * 2.1; bigText(ctx, '?', W * (SCR.fore[0] + Math.cos(a) * 0.17), H * (SCR.fore[1] - 0.06 + Math.sin(a * 1.3) * 0.03), 120, '#ffe11f', W); }
    ctx.restore();
  }
  if (x.labels) for (const l of x.labels) {
    if (T < l.t0 || (l.until && T > l.until)) continue;
    let px = l.x, py = l.y;
    if (l.at && SCR[l.at]) { px = clamp(SCR[l.at][0], 0.3, 0.7); py = SCR[l.at][1] + (l.dy || 0); }
    pill(ctx, l.text, W * px, H * py, 58, l.color || '#ffffff', T - l.t0);
  }
  if (x.stamp && T >= x.stamp.t0) {
    const a = T - x.stamp.t0, s = a < 0.1 ? 2.2 - 1.2 * (a / 0.1) : 1, op = 1 - clamp((a - 1.0) / 0.3);
    if (op > 0) {
      ctx.save(); ctx.globalAlpha = op; ctx.translate(W / 2, H * x.stamp.y); ctx.rotate(-0.08); ctx.scale(s, s);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      bigText(ctx, x.stamp.text, 0, 0, 150, x.stamp.color, W * 0.86);
      ctx.restore();
    }
  }
  if (x.pause) {   // a little "paused" badge while time stands still
    ctx.save(); ctx.globalAlpha = 0.85; ctx.fillStyle = '#ffffff';
    ctx.fillRect(W - 120, 120, 22, 70); ctx.fillRect(W - 86, 120, 22, 70); ctx.restore();
  }
  if (x.card) {
    const a = clamp((T - END) / 0.35);
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    bigText(ctx, '🍦 EXPLAINED #2', W / 2, H * 0.34, 84, '#ffb3d1', W * 0.86);
    bigText(ctx, 'WHY ICE CREAM GIVES YOU', W / 2, H * 0.43, 84, '#ffffff', W * 0.88);
    bigText(ctx, 'BRAIN FREEZE', W / 2, H * 0.5, 100, '#9fe3ff', W * 0.88);
    pill(ctx, 'FOLLOW FOR #3 👆', W / 2, H * 0.61, 60, '#ffffff', 1);
    ctx.restore();
  }
}
