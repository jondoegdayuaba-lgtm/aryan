// Shot list for "Explained #1: Why you should never lick a frozen pole". Story in the snowy park, science in the
// diorama, labels and stamps drawn over the picture, an end card at the close.
// Staging: the pole stands at the origin; the kid stands just behind it (z < 0) facing +z, so cameras on the +z side
// see his face and the tongue on the pole. Characters are ~4.6 units tall (head ~1.1 wide).
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makePark, POLE, POLE_R, BENCH, LAB } from './sets.js';

export const makers = { park: () => makePark() };
export const captionStyle = { size: 96, weight: 900, stroke: 0.16, shadow: 0.5, y: 0.73, color: '#ffffff', voiceColor: '#ffe11f', voiceScale: 1.2 };
export const style = { roblox: true };

const EXTRA = [];   // per-shot 2D extras: labels [{text, x, y, t0, color}], stamp {text, t0, color, y}, card
let END = 0;

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s, le = (id) => line(id).e, w = (id, i) => line(id).words[i].s;
  const D = TL.duration;
  const shots = [];
  const add = (start, set, fx, run, extra = {}) => { EXTRA[shots.length] = extra.x2 || null; shots.push({ start, set, fx, run }); };
  const cam = (C, T, u, a, b, la, lb, fov = 42, shake = 0.02, e = ease) => {
    const k = e(clamp(u)); const p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    C.position.set(p[0] + noise1(T * 0.9, 1) * shake, p[1] + noise1(T * 0.8, 2) * shake, p[2] + noise1(T * 0.7, 3) * shake);
    C.up.set(0, 1, 0); C.lookAt(l[0] + noise1(T * 0.6, 4) * shake * 0.6, l[1] + noise1(T * 0.5, 5) * shake * 0.6, l[2]);
    C.fov = fov; C.near = 0.1; C.far = 6000; C.updateProjectionMatrix();
  };
  const shakeAt = (T, t0, amp = 0.25, d = 0.35) => { const t = T - t0; return t > 0 && t < d ? amp * (1 - t / d) : 0; };
  const WIN = { exposure: 1.0, bloom: [0.32, 0.5, 0.86], vignette: 0.3, sat: 1.12 };
  const LABFX = { exposure: 1.0, bloom: [0.45, 0.5, 0.78], vignette: 0.5, sat: 1.15 };
  const PX = POLE[0], PZ = POLE[1];
  const KX = PX - 2.3;   // where the kid stands to lick (left of the pole, facing +x, side-on to the cameras)
  const face = (from, to) => Math.atan2(to[0] - from[0], to[1] - from[1]);   // ry that turns a character at from toward to

  const park = (S, T, x = PX, z = PZ) => { S.reset(); S.light(x, z, 0.7); S.snowfall([x, 0, z + 6], T); };
  const headOf = (c) => { c.root.updateMatrixWorld(true); const m = new THREE.Vector3(); c.head.getWorldPosition(m); m.y += 0.55; return m; };
  // the kid stuck to the pole: pull 0..1 leans him back (tongue stretched)
  const kidAtPole = (S, { pull = 0, face: fc = 'panic', arms = null, stuck = true } = {}) => {
    const k = S.kid;
    S.put(k, KX - pull * 0.7, PZ, Math.PI / 2, { lean: 0.38 - pull * 0.3, head: [0.1 - pull * 0.12, 0, 0],
      ...(arms || { armL: [-0.4 - pull * 0.6, 0, 0.35 + pull * 0.3], armR: [-0.4 - pull * 0.6, 0, -0.35 - pull * 0.3] }) }, fc);
    k.root.updateMatrixWorld(true);
    const m = new THREE.Vector3(); S.tongue.getWorldPosition(m);
    if (stuck) {
      S.tongue.visible = true;
      const len = Math.max(0.12, (PX - POLE_R + 0.04) - m.x);
      S.tongue.scale.set(1, 1, len / k.root.scale.z);
      S.frostRing.visible = true; S.frostRing.position.set(PX - POLE_R - 0.02, m.y, PZ);
    }
    return m;
  };

  // ===== THE DARE =====
  // 1. "This kid is about to make the worst mistake...": wide snowy park; he strolls up to the pole, his friend behind
  add(0, 'park', WIN, (T, t, u, S, C) => {
    park(S, T);
    const x = lerp(-13, KX - 0.6, easeOut(clamp(t / 1.7)));
    S.put(S.kid, x, PZ, Math.PI / 2, { walk: T * 8, walkAmp: 0.55 * (1 - smooth(1.4, 1.7, t)) }, 'smile');
    S.put(S.friend, x - 4.2, PZ + 1.6, Math.PI / 2 - 0.2, { walk: T * 8 + 1, walkAmp: 0.55 }, 'smirk');
    cam(C, T, u, [4, 6.5, 22], [3, 5.6, 17], [-4, 3.0, 0], [-2.5, 3.2, 0], 42, 0.02);
  });
  // 2. close: he leans toward the frosty pole, tongue out, breath puffing
  add(w('n01', 7) - 0.1, 'park', WIN, (T, t, u, S, C) => {
    park(S, T);
    const k = smooth(0, 1.4, t);
    S.put(S.kid, KX - 0.35, PZ, Math.PI / 2, { lean: k * 0.25, head: [0.06 * k, 0, 0] }, 'lick');
    S.tongue.visible = true; S.tongue.scale.set(1, 1, 0.35);
    const m = headOf(S.kid);
    S.breathAt([m.x + 0.8, m.y - 0.25, m.z], [1, 0, 0], T);
    cam(C, T, u, [2.0, 4.4, 6.4], [1.5, 4.3, 5.3], [-1.3, 3.8, 0], null, 40, 0.012);
  });
  // 3. "His best friend just dared him...": the friend, arms crossed and smug; the kid unsure
  const FR = [-4.4, 2.8];
  add(ls('n02') - 0.1, 'park', WIN, (T, t, u, S, C) => {
    park(S, T);
    S.put(S.kid, KX + 0.3, PZ - 0.2, face([KX, PZ], FR) - 0.3, {}, 'nervous');
    S.put(S.friend, FR[0], FR[1], 0.9, { armL: [-1.25, 0, 0.95], armR: [-1.25, 0, -0.95] }, 'smug');
    cam(C, T, u, [-1.4, 4.5, 11.0], [-1.8, 4.4, 10.0], [-3.2, 3.6, 2.2], null, 40, 0.015);
  });
  // 4. "...lick a frozen metal pole": low angle up the frosty pole, glints
  add(w('n02', 8) - 0.05, 'park', WIN, (T, t, u, S, C) => {
    park(S, T);
    S.burst([PX + 0.15, lerp(2.5, 8, (t * 0.5) % 1), PZ + POLE_R + 0.1], 1.1, Math.sin(Math.PI * ((t * 1.7) % 1)) * 0.9, T * 2);
    S.burst2([PX - 0.2, lerp(6, 3, (t * 0.6) % 1), PZ + POLE_R + 0.1], 0.7, Math.sin(Math.PI * ((t * 1.3 + 0.4) % 1)) * 0.8, -T * 2);
    cam(C, T, u, [1.3, 0.8, 4.0], [1.1, 0.9, 3.4], [0, 3.5, 0], [0, 9.5, 0], 46, 0.01);
  });
  // 5. "I double dare you!": the friend leans in and points at the pole
  add(ls('f1') - 0.1, 'park', WIN, (T, t, u, S, C) => {
    park(S, T);
    const p = smooth(0.1, 0.4, t);
    S.put(S.friend, FR[0], FR[1], 0.9, { lean: 0.12 * p, armR: [-0.5 * p, 0, -1.25 * p - 0.06], armL: [0, 0, 0.1] }, t < 0.25 ? 'smirk' : 'dare');
    S.put(S.kid, KX + 0.3, PZ - 0.2, face([KX, PZ], FR) - 0.3, {}, 'nervous');
    const m = headOf(S.friend);
    cam(C, T, u, [-1.6, 4.3, 9.0], [-2.0, 4.2, 8.0], [m.x + 0.6, m.y - 0.4, m.z], null, 40, 0.015);
  });
  // 6. "So he did.": side view, he leans in... TINK: the tongue touches and the frost bursts
  const tTouch = w('n03', 2) + 0.05;
  add(ls('n03') - 0.1, 'park', WIN, (T, t, u, S, C) => {
    park(S, T);
    let m;
    if (T < tTouch) {
      const k = easeIn(smooth(ls('n03') - 0.1, tTouch, T));
      S.put(S.kid, KX - 0.5 * (1 - k), PZ, Math.PI / 2, { lean: 0.38 * k, head: [0.1 * k, 0, 0] }, 'lick');
      S.kid.root.updateMatrixWorld(true);
      m = new THREE.Vector3(); S.tongue.getWorldPosition(m);
      S.tongue.visible = true; S.tongue.scale.set(1, 1, Math.max(0.35, k * ((PX - POLE_R + 0.04) - m.x) / 0.86));
    } else {
      m = kidAtPole(S, { face: 'shock' });
      S.burst([PX - POLE_R - 0.1, m.y, PZ + 0.2], 2.4 * easeOut(clamp((T - tTouch) / 0.25)), 1 - clamp((T - tTouch) / 0.5), T);
    }
    const sh = shakeAt(T, tTouch, 0.15);
    cam(C, T, u, [-1.0, 3.9 + sh, 8.6], [-1.0, 3.85, 8.0], [-1.0, 3.5, 0], null, 36, 0.01);
  }, { x2: { stamp: { text: 'TINK!', t0: tTouch, color: '#9fe3ff', y: 0.33 } } });
  // 7. "And now... he's stuck.": from behind the pole, he tries to step back; the tongue stays
  add(ls('n04') - 0.1, 'park', WIN, (T, t, u, S, C) => {
    park(S, T);
    const p = 0.4 * Math.abs(Math.sin(t * 5)) * smooth(0.3, 0.6, t);
    kidAtPole(S, { pull: p, face: 'panic' });
    cam(C, T, u, [2.8, 4.3, -5.4], [2.4, 4.2, -4.8], [-1.5, 3.5, 0.2], null, 40, 0.015);
  });
  // 8. "Hewp! Hewp me!": arms flailing; his friend laughing
  add(ls('k1') - 0.05, 'park', WIN, (T, t, u, S, C) => {
    park(S, T);
    const f = Math.sin(T * 14);
    kidAtPole(S, { face: 'scream', arms: { armL: [-2.3 + f * 0.5, 0, 0.6], armR: [-2.3 - f * 0.5, 0, -0.6] } });
    S.put(S.friend, -5.4, 2.6, 1.2, { lean: -0.12 + Math.sin(T * 12) * 0.05, armL: [-0.4, 0, 0.6], armR: [-0.4, 0, -0.6] }, 'laugh');
    cam(C, T, u, [2.6, 4.5, 8.4], [2.2, 4.4, 7.6], [-2.2, 3.4, 0.4], null, 40, 0.02);
  });

  // ===== THE SCIENCE =====
  // 9. "Here's what just happened.": rush in on the stuck tongue
  add(ls('n05') - 0.1, 'park', WIN, (T, t, u, S, C) => {
    park(S, T);
    const m = kidAtPole(S, { face: 'panic' });
    cam(C, T, u, [1.0, 4.3, 5.6], [-0.45, m.y + 0.05, PZ + 1.35], [-0.5, m.y, PZ], null, 40, 0.008, easeIn);
  });
  const LX = LAB[0], LZ = LAB[1];
  const lab = (S, T, opts) => { S.reset(); S.lab.set(T, opts); };
  // 10. "Your tongue is always wet with spit.": a slice of tongue, the shiny film of spit on top
  add(w('n05', 4) - 0.08, 'park', LABFX, (T, t, u, S, C) => {
    lab(S, T, { drop: 30 });
    cam(C, T, u, [LX - 8, 9, LZ + 30], [LX - 5, 6, LZ + 25], [LX, -2.5, LZ], [LX, -1.5, LZ], 42, 0.02);
  }, { x2: { labels: [{ text: 'TONGUE 👅', x: 0.5, y: 0.6, t0: w('n05', 5) }, { text: 'SPIT 💧', x: 0.5, y: 0.45, t0: w('n05', 9) - 0.1, color: '#9fe3ff' }] } });
  // 11. "And metal is incredibly good at stealing heat.": the metal block comes down; heat starts to leave
  add(ls('n06') - 0.1, 'park', LABFX, (T, t, u, S, C) => {
    const d = 12 * (1 - easeOut(smooth(ls('n06'), w('n06', 2) + 0.2, T)));
    const fl = smooth(w('n06', 5) - 0.2, le('n06'), T);
    lab(S, T, { drop: d, flow: fl * 0.7, speed: 1.2 });
    cam(C, T, u, [LX + 6, 6, LZ + 38], [LX + 4, 5, LZ + 34], [LX, 2.0, LZ], [LX, 1.0, LZ], 42, 0.02);
  }, { x2: { labels: [{ text: 'METAL 🔩', x: 0.5, y: 0.3, t0: w('n06', 2) }, { text: 'HEAT 🔥', x: 0.5, y: 0.6, t0: w('n06', 5), color: '#ffb066' }] } });
  // 12. "...the metal pulled the warmth out so fast...": heat rushes up into the metal
  add(ls('n07') - 0.1, 'park', LABFX, (T, t, u, S, C) => {
    lab(S, T, { drop: 0, flow: 1, speed: 2.4 });
    cam(C, T, u, [LX - 6, 4.5, LZ + 31], [LX - 4, 4.0, LZ + 27], [LX, 2.6, LZ], null, 42, 0.025);
  }, { x2: { labels: [{ text: 'HEAT ⬆ ⬆ ⬆', x: 0.5, y: 0.52, t0: w('n07', 9), color: '#ffb066' }] } });
  // 13. "...that the spit froze solid.": the spit goes white and ice crystals shoot up
  const tFreeze = w('n07', 17);
  add(w('n07', 15) - 0.1, 'park', LABFX, (T, t, u, S, C) => {
    const fz = smooth(tFreeze - 0.2, le('n07') + 0.3, T);
    lab(S, T, { drop: 0, flow: 1 - fz * 0.7, speed: 2, freeze: fz });
    cam(C, T, u, [LX + 4, 2.8, LZ + 17], [LX + 2.5, 2.4, LZ + 14], [LX, 1.2, LZ], null, 40, 0.02);
  }, { x2: { labels: [{ text: 'ICE ❄️', x: 0.5, y: 0.42, t0: w('n07', 18), color: '#bfe9ff' }] } });
  // 14. "Now that ice is glued to the pole... and to his tongue...": the ice grips both
  add(ls('n08') - 0.1, 'park', LABFX, (T, t, u, S, C) => {
    lab(S, T, { drop: 0, flow: 0.2, speed: 1, freeze: 1 });
    cam(C, T, u, [LX - 3, 2.6, LZ + 19], [LX - 1.5, 2.4, LZ + 17], [LX, 1.3, LZ], null, 44, 0.015);
  }, { x2: { labels: [{ text: '⬆ STUCK TO THE POLE', x: 0.5, y: 0.3, t0: w('n08', 5) }, { text: '⬇ STUCK TO THE TONGUE', x: 0.5, y: 0.64, t0: w('n08', 9) }] } });
  // 15. "...at the same time.": back outside, the frosty join; his eyes dart
  add(w('n08', 12) - 0.1, 'park', WIN, (T, t, u, S, C) => {
    park(S, T);
    const m = kidAtPole(S, { face: Math.sin(T * 3) > 0 ? 'nervous' : 'worried' });
    cam(C, T, u, [0.2, m.y + 0.35, 3.6], [0.05, m.y + 0.3, 3.1], [-0.9, m.y, 0], null, 38, 0.01);
  });
  // 16. "If he yanks it off...": he leans back, pulling; the tongue stretches; his friend covers his eyes
  add(ls('n09') - 0.1, 'park', WIN, (T, t, u, S, C) => {
    park(S, T);
    const p = smooth(0.2, 1.6, t) * (0.85 + Math.sin(T * 18) * 0.08);
    kidAtPole(S, { pull: p, face: 'scream' });
    S.put(S.friend, -5.6, 2.4, 1.1, { armL: [-2.7, 0, 0.45], armR: [-2.7, 0, -0.45], lean: -0.1 }, 'scared');
    cam(C, T, u, [1.4, 4.3, 9.6], [1.0, 4.2, 8.8], [-2.4, 3.1, 0.4], null, 40, 0.02);
  });

  // ===== THE FIX =====
  // 17. "So don't pull.": he freezes; DON'T PULL
  add(ls('n10') - 0.1, 'park', WIN, (T, t, u, S, C) => {
    park(S, T);
    kidAtPole(S, { pull: 0.5 * (1 - smooth(0, 0.4, t)), face: 'shock' });
    cam(C, T, u, [1.4, 4.3, 7.0], [1.2, 4.25, 6.4], [-1.4, 3.5, 0], null, 40, 0.012);
  }, { x2: { stamp: { text: "✋ DON'T PULL", t0: w('n10', 1), color: '#ff4b4b', y: 0.3 } } });
  // 18. "Pour warm water over it. Warm, not hot.": the friend, behind the pole, pours from a steaming mug onto the join
  const FP = [1.0, -2.4];
  add(w('n10', 3) - 0.1, 'park', WIN, (T, t, u, S, C) => {
    park(S, T);
    const m = kidAtPole(S, { face: 'worried' });
    const tilt = smooth(0.2, 0.7, t);
    S.put(S.friend, FP[0], FP[1], face(FP, [PX - 0.5, PZ]), { armR: [-1.35, 0, 0.25], armL: [0, 0, 0.08] }, 'determined');
    S.mug.visible = true; S.mug.rotation.set(1.35 + 0.95 * tilt, 0, 0);
    S.friend.root.updateMatrixWorld(true);
    const lip = new THREE.Vector3(0, 0.45, 0); S.mug.localToWorld(lip);
    const hit = new THREE.Vector3(PX - POLE_R - 0.1, m.y + 0.05, PZ);
    S.steamAt([lip.x, lip.y + 0.2, lip.z], T);
    if (tilt > 0.6) {
      S.stream.visible = true;
      const mid = lip.clone().add(hit).multiplyScalar(0.5), dir = hit.clone().sub(lip);
      S.stream.position.copy(mid); S.stream.scale.set(1, dir.length(), 1);
      S.stream.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    }
    cam(C, T, u, [3.4, 4.8, 8.6], [3.0, 4.7, 7.8], [0.0, 3.6, -1.0], null, 42, 0.012);
  }, { x2: { labels: [{ text: 'WARM ✅', x: 0.3, y: 0.34, t0: w('n10', 8), color: '#7dff9a' }, { text: 'HOT ❌', x: 0.72, y: 0.34, t0: w('n10', 10), color: '#ff6b6b' }] } });
  // 19. "The ice melts...": warm water washes through the diorama; the crystals shrink away
  add(ls('n11') - 0.1, 'park', LABFX, (T, t, u, S, C) => {
    const ml = smooth(ls('n11'), w('n11', 3) + 0.3, T);
    lab(S, T, { drop: 0, freeze: 1, melt: ml, flow: 0.1 });
    cam(C, T, u, [LX + 2, 2.6, LZ + 17], [LX + 1, 2.4, LZ + 14.5], [LX, 1.2, LZ], null, 42, 0.015);
  }, { x2: { labels: [{ text: 'MELTING 💧', x: 0.5, y: 0.4, t0: w('n11', 2), color: '#9fe3ff' }] } });
  // 20. "...and the tongue slides right off.": POP! he tumbles back into the snow, relieved; his friend cheers
  const tFree = w('n11', 6);
  add(w('n11', 4) - 0.08, 'park', WIN, (T, t, u, S, C) => {
    park(S, T);
    if (T < tFree) kidAtPole(S, { pull: 0.15, face: 'worried' });
    else {
      const f = easeOut(clamp((T - tFree) / 0.45));
      S.put(S.kid, KX - 0.4 - f * 1.4, PZ, Math.PI / 2, f > 0.6 ? { sit: true, lean: -0.25, armL: [-0.5, 0, 0.5], armR: [-0.5, 0, -0.5] } : { lean: -0.5 * f, armL: [-1.2, 0, 0.5], armR: [-1.2, 0, -0.5] },
        'gladCry', -0.55 * smooth(0.25, 0.45, T - tFree));
      S.burst2([PX - POLE_R - 0.2, 3.7, PZ + 0.2], 1.5, 1 - clamp((T - tFree) / 0.35), 0);
    }
    S.put(S.friend, FP[0], FP[1], face(FP, [KX, PZ]), { armR: [-2.7, 0, -0.2], armL: [T < tFree ? 0 : -2.7, 0, 0.2] }, T < tFree ? 'nervous' : 'hugeGrin');
    cam(C, T, u, [-0.8, 4.1, 11.4], [-1.0, 3.9, 10.4], [-2.9, 2.5, 0], null, 40, 0.015);
  }, { x2: { stamp: { text: 'POP!', t0: tFree, color: '#ffe11f', y: 0.3 } } });

  // ===== THE BONUS FACT =====
  // 21. "...a frozen wooden bench won't grab you.": he sits on the snowy bench and pats it, happy
  add(ls('n12') - 0.1, 'park', WIN, (T, t, u, S, C) => {
    S.reset(); S.light(BENCH[0], BENCH[1], 0.7); S.snowfall([BENCH[0], 0, BENCH[1] + 6], T);
    const pat = Math.max(0, Math.sin(T * 9)) * 0.35;
    S.put(S.kid, BENCH[0] - 0.8, BENCH[1] + 0.2, 0, { sit: true, armL: [-0.55, 0, 0.3 + pat], armR: [-0.4, 0, -0.2] }, 'happy', 0.25);
    cam(C, T, u, [BENCH[0] + 7.6, 3.8, BENCH[1] + 4.4], [BENCH[0] + 6.8, 3.7, BENCH[1] + 3.8], [BENCH[0] - 0.8, 2.6, BENCH[1] + 0.3], null, 40, 0.012);
  });
  // 22. "Wood is terrible at stealing heat.": the diorama with wood; the heat barely moves
  add(w('n12', 10) - 0.08, 'park', LABFX, (T, t, u, S, C) => {
    const d = 6 * (1 - easeOut(smooth(w('n12', 10), w('n12', 11) + 0.2, T)));
    lab(S, T, { drop: d, block: 'wood', flow: 0.22, speed: 0.25 });
    cam(C, T, u, [LX - 6, 6, LZ + 38], [LX - 4, 5, LZ + 34], [LX, 1.5, LZ], [LX, 1.0, LZ], 42, 0.015);
  }, { x2: { labels: [{ text: 'WOOD 🪵', x: 0.5, y: 0.3, t0: w('n12', 10) }, { text: 'HEAT STAYS PUT 🐢', x: 0.5, y: 0.6, t0: w('n12', 13), color: '#ffb066' }] } });

  // ===== THE ENDING =====
  const KE = [1.3, 3.3], FE = [-1.4, 3.5];
  // 23. "So if anyone ever dares you to lick a frozen pole,": he grins and points at the pole
  add(ls('n13') - 0.1, 'park', WIN, (T, t, u, S, C) => {
    park(S, T);
    const p = smooth(0.4, 0.8, t);
    S.put(S.kid, KE[0], KE[1], -0.35, { armL: [-0.3 * p, 0, 1.25 * p + 0.06], armR: [0, 0, -0.06] }, 'smug');
    S.put(S.friend, FE[0], FE[1], 0.45, {}, 'neutral');
    cam(C, T, u, [-0.4, 4.4, 14.6], [-0.3, 4.3, 13.4], [-0.1, 3.0, 2.6], null, 40, 0.012);
  });
  // 24. "...dare them first.": the friend gulps; the kid winks
  add(ls('n14') - 0.05, 'park', WIN, (T, t, u, S, C) => {
    park(S, T);
    S.put(S.friend, FE[0], FE[1], 0.45, { head: [0.05, -0.25 * smooth(0.3, 0.6, t), 0] }, t < 0.45 ? 'shock' : 'nervous');
    S.put(S.kid, KE[0], KE[1], -0.35, { armL: [-0.3, 0, 1.31] }, t < 0.7 ? 'smug' : 'winkGrin');
    const m = headOf(S.friend);
    cam(C, T, u, [m.x + 2.2, m.y + 0.6, m.z + 7.2], [m.x + 1.4, m.y + 0.4, m.z + 5.2], [m.x + 0.4, m.y - 0.2, m.z], null, 38, 0.012);
  });
  END = D - 1.7;
  add(END, 'park', WIN, (T, t, u, S, C, fx) => {
    park(S, T);
    S.put(S.kid, KE[0], KE[1], -0.4, {}, 'winkGrin'); S.put(S.friend, FE[0], FE[1], 0.4, {}, 'nervous');
    fx.fade = 0.55 * smooth(0, 0.35, t);
    cam(C, T, u, [0, 6, 17], [0, 7, 20], [0, 4, 0], null, 40, 0.01);
  }, { x2: { card: true } });
  return { shots };
}

// ---------- 2D extras over the picture ----------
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
export function overlay(ctx, T, W, H, i) {
  const x = EXTRA[i];
  if (!x) return;
  if (x.labels) for (const l of x.labels) if (T >= l.t0) pill(ctx, l.text, W * l.x, H * l.y, 58, l.color || '#ffffff', T - l.t0);
  if (x.stamp && T >= x.stamp.t0) {
    const a = T - x.stamp.t0, s = a < 0.1 ? 2.2 - 1.2 * (a / 0.1) : 1, op = 1 - clamp((a - 1.0) / 0.3);
    if (op > 0) {
      ctx.save(); ctx.globalAlpha = op; ctx.translate(W / 2, H * x.stamp.y); ctx.rotate(-0.08); ctx.scale(s, s);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      bigText(ctx, x.stamp.text, 0, 0, 150, x.stamp.color, W * 0.86);
      ctx.restore();
    }
  }
  if (x.card) {
    const a = clamp((T - END) / 0.35);
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    bigText(ctx, '❄️ EXPLAINED #1', W / 2, H * 0.34, 84, '#9fe3ff', W * 0.86);
    bigText(ctx, 'WHY YOU SHOULD NEVER', W / 2, H * 0.43, 84, '#ffffff', W * 0.88);
    bigText(ctx, 'LICK A FROZEN POLE', W / 2, H * 0.49, 84, '#ffe11f', W * 0.88);
    pill(ctx, 'FOLLOW FOR #2 👆', W / 2, H * 0.6, 60, '#ffffff', 1);
    ctx.restore();
  }
}
