// Shot list for "In This Town - The Night-Light" (Part 14): bright Roblox-style look.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeTown, SPOT, CAR } from './sets.js';

export const makers = { town: () => makeTown() };
// plain white one-word captions, a bit smaller, thinner outline (like the reference)
export const captionStyle = { size: 96, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.7, color: '#ffffff' };

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s;
  const w = (id, i) => line(id).words[i].s;
  const D = TL.duration;

  const cam = (C, T, u, a, b, la, lb, fov = 45, shake = 0.03, e = ease, roll = 0) => {
    const k = e(u);
    const p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    const s = shake;
    C.position.set(p[0] + noise1(T * 0.9, 1) * s, p[1] + noise1(T * 0.8, 2) * s, p[2] + noise1(T * 0.7, 3) * s);
    C.up.set(0, 1, 0);
    C.lookAt(l[0] + noise1(T * 0.6, 4) * s * 0.6, l[1] + noise1(T * 0.5, 5) * s * 0.6, l[2]);
    if (roll) C.rotateZ(roll);
    C.fov = fov; C.updateProjectionMatrix();
  };
  const worldPos = (obj, off = [0, 0, 0]) => { obj.updateWorldMatrix(true, false); const v = new THREE.Vector3(...off); obj.localToWorld(v); return [v.x, v.y, v.z]; };
  const hand = (c, side = 'R') => worldPos(side === 'R' ? c.shR : c.shL, [0, -2.0, 0]);
  const pulse = (T, f = 2.2) => 0.5 + 0.5 * Math.sin(T * f * Math.PI * 2);

  const DAY = { exposure: 1.0, bloom: [0.35, 0.45, 0.88], vignette: 0.22, sat: 1.15 };
  const NIGHT = { exposure: 1.2, bloom: [0.75, 0.5, 0.5], vignette: 0.6, sat: 0.95 };
  const MORNING = { exposure: 1.0, bloom: [0.42, 0.5, 0.84], vignette: 0.22, sat: 1.12 };
  const SKYF = { exposure: 1.15, bloom: [0.6, 0.5, 0.55], vignette: 0.55, sat: 1.0 };

  // the crowd at the ceremony, standing round the square facing the fountain
  const SPOTS = { me: [-3.2, 18.2], max: [3.0, 17.6], lily: [-0.2, 19.8], brock: [7.0, 19.6],
    c0: [-7.0, 17.6], c1: [-5.0, 20.8], c2: [4.6, 21.4], c3: [9.6, 16.8], c4: [-10.0, 20.2] };
  const crowd = (S, T, { except = [], face = 'neutral', faces = {}, look = [0, 6, 0], cheer = 0, laugh = 0 } = {}) => {
    for (const [k, [x, z]] of Object.entries(SPOTS)) {
      if (except.includes(k)) continue;
      const c = S.chars[k];
      const ry = Math.atan2(look[0] - x, look[2] - z);
      const i = k.length + x;
      const bob = laugh * Math.abs(Math.sin(T * 9 + i)) * 0.25 + cheer * Math.abs(Math.sin(T * 6 + i)) * 0.4;
      const arms = cheer ? { armL: [-2.8 + 0.3 * Math.sin(T * 6 + i), 0, -0.3], armR: [-2.8 + 0.3 * Math.sin(T * 6 + i + 1), 0, 0.3] }
        : laugh ? { armL: [-0.4, 0, 0.5], armR: [-0.4, 0, -0.5] } : {};
      S.put(c, x, z, ry, { head: [0.05 * Math.sin(T * 0.7 + i), 0.12 * Math.sin(T * 0.5 + i), 0], bob, lean: laugh * 0.12 * Math.sin(T * 9 + i), ...arms },
        faces[k] || face);
    }
  };
  const bday = (S, T) => { S.reset('day', T); S.fountainGlow(0.3 + 0.1 * pulse(T, 0.6), T); };

  const shots = [
    // 1. "In this town, on your twelfth birthday": the sunny town square from above
    { start: 0, set: 'town', fx: DAY, run(T, t, u, S, C) {
      bday(S, T);
      crowd(S, T);
      // a couple of kids walking across the square
      const k = S.chars.c3; S.put(k, -16 + t * 3.2, -12, Math.PI / 2, { walk: T * 7 }, 'happy');
      cam(C, T, u, [42, 46, 78], [30, 30, 58], [0, 2, 0], [0, 4, 4], 50, 0.05);
    } },
    // 2. "the golden fountain gives you one power": low hero shot of the fountain
    { start: w('l01', 7), set: 'town', fx: { ...DAY, bloom: [0.45, 0.5, 0.82] }, run(T, t, u, S, C) {
      S.reset('day', T);
      const g = 0.45 + 0.5 * smooth(w('l01', 13) - 0.2, w('l01', 13) + 0.3, T);
      S.fountainGlow(g, T);
      const bt = T - w('l01', 13);
      if (bt > 0) S.burst(0, [0, 10.5, 0.5], 4 + bt * 14, Math.max(0, 1 - bt * 1.3), bt * 0.3);
      cam(C, T, u, [7, 2.0, 22], [4, 2.6, 17.5], [0, 7.8, 0], [0, 8.2, 0], 46, 0.03);
    } },
    // 3. "Just one. And you keep it forever.": a birthday kid gets theirs, the crowd watches
    { start: ls('l02'), set: 'town', fx: DAY, run(T, t, u, S, C) {
      bday(S, T);
      crowd(S, T, { except: ['c1'], faces: { max: 'happy', lily: 'happy', c0: 'shock' } });
      const kid = S.put(S.chars.c1, SPOT[0], SPOT[1], Math.PI, { armL: [-2.6, 0, -0.4], armR: [-2.6, 0, 0.4] }, 'happy');
      void kid;
      const bt = T - w('l02', 1);
      if (bt > 0) {
        S.burst(0, [0, 7.4, SPOT[1]], 3 + bt * 10, Math.max(0, 1 - bt * 1.4));
        S.setAura([0, 3.4, SPOT[1]], 0.9 * Math.max(0.35, 1 - bt * 0.7), 0.6);
      }
      cam(C, T, u, [5.5, 9.5, 40], [4.2, 8.6, 36], [0, 4.2, 9], [0, 4.6, 8], 40, 0.04);
    } },
    // 4. "My best friend Max got super speed."
    { start: ls('l03'), set: 'town', fx: DAY, run(T, t, u, S, C) {
      bday(S, T);
      crowd(S, T, { except: ['max', 'me', 'lily', 'c0', 'c1', 'c4'], look: [0, 4, SPOT[1]] });
      const GO = w('l03', 5), bt = T - w('l03', 3);
      if (T < GO) {
        S.put(S.max, SPOT[0], SPOT[1], Math.PI + 0.25, { armR: [-0.3, 0, 0.1], head: [0.1, 0.1, 0] }, bt > 0 ? 'happy' : 'smile');
        if (bt > 0) { S.burst(0, [0, 7.2, SPOT[1]], 3 + bt * 9, Math.max(0, 1 - bt * 1.6)); S.setAura([0, 3.4, SPOT[1]], 0.7 * Math.max(0, 1 - bt), 0.5); }
        cam(C, T, u, [6.5, 4.4, 2.6], [6.2, 4.4, 3.0], [0, 4.2, SPOT[1]], [0, 4.2, SPOT[1]], 42, 0.03);
      } else {
        const rt = T - GO;
        const px = -rt * 60; // zooms off to screen right
        const path = (dt) => [Math.max(px + dt * 60, -60), 0, SPOT[1] + 0.3 * Math.sin((rt - dt) * 20)];
        S.put(S.max, Math.max(px, -200), SPOT[1], -Math.PI / 2, { walk: T * 26, walkAmp: 1.1, lean: 0.45 }, 'grin');
        S.setTrail([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => path(i * 0.035)), { color: 0xff7a6a, op: 0.32, w: 0.55, h: 3.8 });
        S.burst(1, [px * 0.15 + 1, 1.2, SPOT[1]], 6, Math.max(0, 0.8 - rt * 2), rt);
        const lk = Math.min(1, rt * 3);
        cam(C, T, 0, [6.2, 4.4, 3.0], null, [lerp(0, -16, easeOut(lk)), 3.8, lerp(SPOT[1], SPOT[1] + 2, lk)], null, 42, 0.12 * (1 - lk) + 0.04);
      }
    } },
    // 5. "Lily got wings."
    { start: ls('l04'), set: 'town', fx: { ...DAY, bloom: [0.5, 0.5, 0.8] }, run(T, t, u, S, C) {
      bday(S, T);
      crowd(S, T, { except: ['lily', 'me', 'max', 'c0', 'c1', 'c4'], look: [0, 4, SPOT[1]], face: 'shock' });
      const WT = w('l04', 2), bt = T - WT;
      const open = smooth(WT - 0.05, WT + 0.35, T), up = 3.2 * smooth(WT + 0.1, WT + 1.1, T);
      S.put(S.lily, SPOT[0], SPOT[1], Math.PI - 0.35, { armL: [-0.2, 0, -0.5 * open], armR: [-0.2, 0, 0.5 * open], legL: [0.2 * open, 0, 0], legR: [0.35 * open, 0, 0] },
        open > 0.5 ? 'happy' : 'shock', up + 0.15 * Math.sin(T * 5) * open);
      S.setWings(open, T * 9, 0.6 * open);
      if (bt > -0.05) S.burst(0, [0, 4.4 + up, SPOT[1] - 0.9], 3 + Math.max(0, bt) * 9, Math.max(0, 1 - Math.max(0, bt) * 2.6), bt * 0.4);
      cam(C, T, u, [-5.8, 4.2, 2.8], [-5.6, 4.8, 3.2], [0, 4.6, SPOT[1]], [0, 6.2, SPOT[1]], 46, 0.03);
    } },
    // 6. "And Brock, the biggest kid in school, got super strength."
    { start: ls('l05'), set: 'town', fx: DAY, run(T, t, u, S, C) {
      bday(S, T);
      const B = [-10.6, 29.0];
      const GRAB = w('l05', 7), LIFT = w('l05', 9);
      const lift = easeOut(clamp((T - LIFT) / 0.35));
      const reach = smooth(GRAB - 0.2, GRAB + 0.2, T);
      const armUp = lerp(-0.9 * reach, -3.05, lift);
      S.put(S.brock, B[0], B[1], 2.55 - 0.15 * lift, { armL: [armUp, 0, -0.18], armR: [armUp, 0, 0.18], legL: [-0.15 * lift, 0, -0.12 * lift], legR: [-0.15 * lift, 0, 0.12 * lift], bob: -0.2 * lift },
        T < LIFT ? 'smirk' : 'yell');
      // the car rises from the road to over his head
      if (lift > 0) {
        const hp = [B[0] - 0.4, 0, B[1] + 0.6];
        S.car.position.set(lerp(CAR[0], hp[0], lift), lerp(0, 7.7, lift), lerp(CAR[1], hp[2], lift));
        S.car.rotation.set(0, lerp(CAR[2], 2.55 + Math.PI / 2, lift), 0.05 * Math.sin(T * 7) * lift);
        const bt = T - LIFT;
        S.burst(0, [B[0], 3.0, B[1] + 1.0], 5 + bt * 16, Math.max(0, 1 - bt * 1.5), bt);
      }
      S.put(S.chars.c0, -1.0, 27.5, -1.9, {}, T < LIFT ? 'neutral' : 'shock');
      S.put(S.chars.c2, -17.5, 24.5, 2.2, {}, T < LIFT ? 'smile' : 'shock');
      cam(C, T, u, [2.4, 2.4, 11.0], [1.6, 2.2, 12.6], [-9.0, 6.4, 29], [-9.6, 7.0, 29.5], 54, 0.04 + 0.12 * Math.max(0, 1 - Math.abs(T - LIFT - 0.1) * 4));
    } },
    // 7. "Then it was my turn."
    { start: ls('l06'), set: 'town', fx: DAY, run(T, t, u, S, C) {
      bday(S, T);
      crowd(S, T, { except: ['me'], look: [0, 4, 12], faces: { brock: 'smirk', max: 'happy', lily: 'smile' } });
      const z = lerp(18.5, 13.2, easeOut(Math.min(1, u * 1.15)));
      S.put(S.me, lerp(-2.4, -0.4, u), z, Math.PI, { walk: u < 0.85 ? T * 6.5 : null }, 'worried');
      cam(C, T, u, [2.6, 2.6, 5.0], [2.4, 2.8, 5.4], [-1.6, 4.8, 16.5], [-0.4, 4.6, 13.5], 52, 0.03);
    } },
    // 8. "I threw my coin in,"
    { start: ls('l07'), set: 'town', fx: DAY, run(T, t, u, S, C) {
      bday(S, T);
      crowd(S, T, { except: ['me'] });
      const TH = w('l07', 1), LAND = w('l07', 4);
      const throwK = smooth(TH - 0.25, TH + 0.05, T) - smooth(TH + 0.35, TH + 0.8, T) * 0.7;
      S.put(S.me, SPOT[0], SPOT[1], Math.PI, { armR: [-1.0 - 1.1 * throwK, 0, 0.1], head: [0.25, 0, 0] }, 'smile');
      const h0 = hand(S.me);
      const target = [0.9, 1.6, 4.4];
      if (T < TH) { S.coin.visible = true; S.coin.position.set(...h0); }
      else if (T < LAND) {
        const k = (T - TH) / (LAND - TH);
        S.coin.visible = true;
        S.coin.position.set(lerp(h0[0], target[0], k), lerp(h0[1], target[1], k) + 3.4 * Math.sin(Math.PI * k), lerp(h0[2], target[2], k));
        S.coin.rotation.set(T * 14, 0, T * 6);
      } else { S.splash(target, (T - LAND) * 1.1); S.burst(1, [target[0], 2.0, target[2]], 2 + (T - LAND) * 6, Math.max(0, 0.7 - (T - LAND))); }
      cam(C, T, u, [2.4, 6.6, 16.5], [2.0, 6.0, 15.2], [0.3, 2.6, 5.5], [0.5, 2.2, 4.8], 44, 0.03);
    } },
    // 9. "and the water turned gold."
    { start: w('l07', 5), set: 'town', fx: { ...DAY, bloom: [0.45, 0.5, 0.82] }, run(T, t, u, S, C) {
      S.reset('day', T);
      const g = smooth(w('l07', 6), w('l07', 9) + 0.2, T);
      S.fountainGlow(0.3 + 0.9 * g, T);
      S.fountainLight.position.set(0, 3.5, 6.5); S.fountainLight.intensity = 6 + 22 * g;
      crowd(S, T, { except: ['me'], face: 'shock' });
      S.put(S.me, SPOT[0], SPOT[1], Math.PI, { head: [0.18, 0, 0] }, g > 0.4 ? 'shock' : 'neutral');
      cam(C, T, u, [1.6, 3.4, 4.8], [1.2, 3.6, 5.6], [0, 4.6, SPOT[1]], [0, 4.7, SPOT[1]], 40, 0.02);
    } },
    // 10. "My power was... glowing."
    { start: ls('l08'), set: 'town', fx: { ...DAY, bloom: [0.45, 0.5, 0.82] }, run(T, t, u, S, C) {
      S.reset('day', T); S.fountainGlow(1.0, T);
      crowd(S, T, { except: ['me'], face: 'stare' });
      const GT = w('l08', 3), bt = T - GT;
      S.put(S.me, SPOT[0], SPOT[1], Math.PI - 0.15 * smooth(GT, GT + 0.5, T), { head: [0.1, 0, 0], armL: [-0.3, 0, -0.35], armR: [-0.3, 0, 0.35] }, bt > 0.45 ? 'worried' : 'happy');
      if (bt > 0) {
        S.burst(0, [0, 7.6, SPOT[1]], 3 + bt * 10, Math.max(0, 1 - bt * 1.6), bt * 0.5);
        // ...and then only a small, sad glow is left
        S.setAura([0, 3.2, SPOT[1]], lerp(1, 0.32, smooth(0.1, 0.7, bt)), lerp(0.8, 0.35, smooth(0.1, 0.7, bt)));
      }
      cam(C, T, u, [-3.2, 4.4, 3.6], [-2.4, 4.6, 5.2], [0, 4.6, SPOT[1]], [0, 4.7, SPOT[1]], 44, 0.02);
    } },
    // 11. "That's it. I can make things glow."
    { start: ls('l09'), set: 'town', fx: DAY, run(T, t, u, S, C) {
      S.reset('day', T); S.fountainGlow(0.4, T);
      crowd(S, T, { except: ['me'] });
      S.put(S.me, SPOT[0], SPOT[1], 0.2, { armR: [-2.15, 0.5, 0.35], head: [0.2, -0.2, 0] }, 'worried');
      const hp = hand(S.me);
      const g = 0.25 + 0.4 * smooth(w('l09', 6) - 0.1, w('l09', 6) + 0.25, T) * (0.85 + 0.15 * Math.sin(T * 20));
      S.setAura([hp[0], hp[1] + 0.25, hp[2]], g, 0.12);
      cam(C, T, u, [-2.6, 5.6, 19.2], [-2.0, 5.4, 18.0], [(hp[0]) / 2, (hp[1] + 4.6) / 2, SPOT[1] + 0.5], null, 40, 0.02);
    } },
    // 12. "Everyone laughed. Brock called me the night light."
    { start: ls('l10'), set: 'town', fx: DAY, run(T, t, u, S, C) {
      bday(S, T);
      crowd(S, T, { except: ['me', 'brock'], look: [0, 4, SPOT[1]], laugh: 1, face: 'laugh', faces: { lily: 'worried', max: 'worried' } });
      const BT = w('l10', 2);
      const pt = smooth(BT - 0.2, BT + 0.1, T);
      S.put(S.brock, 1.8, 18.0, Math.PI + 0.1, { armR: [-1.5 * pt, 0, 0.05], armL: [-0.4, 0, 0.6 * (1 - pt)], bob: Math.abs(Math.sin(T * 8)) * 0.3 * (1 - pt) },
        T > BT + 0.4 ? 'smirk' : 'laugh');
      S.put(S.me, SPOT[0], SPOT[1], -0.1, { head: [0.15, 0, 0] }, 'worried');
      S.setAura([0, 3.2, SPOT[1]], 0.25 + 0.05 * Math.sin(T * 9), 0.3);
      cam(C, T, u, [1.9, 5.6, 5.8], [2.2, 5.4, 6.8], [0.6, 5.0, 18], [0.8, 5.2, 18], 46, 0.03);
    } },
    // 13. "Then one night, a storm knocked out the power."
    { start: ls('l11'), set: 'town', fx: NIGHT, run(T, t, u, S, C, fx) {
      S.reset('night', T);
      S.setRain(T, true, [-3, 0, 26], 60);
      const ST = w('l11', 4), OUT = w('l11', 5);
      const fl = Math.max(0, 1 - Math.abs(T - ST - 0.05) * 5) + 0.6 * Math.max(0, 1 - Math.abs(T - ST - 0.35) * 7);
      S.bolt.intensity = 6 * fl; fx.flash = 0.25 * fl;
      // the houses' own lights, flickering out
      const on = T < OUT ? 1 : (T < OUT + 0.55 ? (noise1(T * 25, 3) > 0.1 ? 0.8 : 0) : 0);
      S.setGlow({ win: on, lamp: on, level: 0.55, c: [0, 0] });
      for (const h of S.houses) h.roofMat.emissiveIntensity = 0;
      cam(C, T, u, [-4, 6.0, 36], [-3.5, 6.8, 33], [0, 7, -10], [0, 7, -10], 50, 0.04);
    } },
    // 14. "The whole town went black."
    { start: w('l11', 9), set: 'town', fx: NIGHT, run(T, t, u, S, C, fx) {
      S.reset('night', T);
      S.setRain(T, true, [0, 40, 10], 120);
      // the last few lights go out one by one
      S.houses.forEach((h, i) => { const off = w('l11', 9) + 0.08 * ((i * 7) % 12); h.winMat.emissiveIntensity = T < off ? 1.3 : 0; h.lampMat.emissiveIntensity = T < off ? 1.2 : 0; });
      const fl = 0.5 * Math.max(0, 1 - Math.abs(T - w('l11', 13) - 0.4) * 4);
      S.bolt.intensity = 4 * fl; fx.flash = 0.12 * fl;
      cam(C, T, u, [20, 105, 88], [16, 92, 74], [0, 0, 0], [0, 0, 2], 50, 0.02);
    } },
    // 15. "And Lily was still up in the sky."
    { start: ls('l12'), set: 'town', fx: SKYF, run(T, t, u, S, C, fx) {
      S.reset('night', T); S.cloudLayer.visible = true; S.hemi.intensity = 0.65; S.sun.intensity = 0.8;
      const P = [0, 76 + 0.6 * Math.sin(T * 2.4), 20];
      S.put(S.lily, P[0], P[2], -0.6, { armL: [-0.3, 0, -0.9], armR: [-0.3, 0, 0.9], legL: [0.35, 0, 0], legR: [0.15, 0, 0], lean: 0.15, head: [-0.3, 0.35, 0] }, 'scared', P[1]);
      S.setWings(1, T * 7, 0.7);
      const fl = Math.max(0, 1 - Math.abs(T - ls('l12') - 1.2) * 4);
      S.bolt.intensity = 5 * fl; fx.flash = 0.18 * fl;
      cam(C, T, u, [-7.5, 84, 35], [-6.5, 83, 32], [0, 77, 20], [0, 77, 20], 46, 0.06);
    } },
    // 16. "She couldn't find the way down."  (looking down past her: only black below)
    { start: w('l12', 8), set: 'town', fx: SKYF, run(T, t, u, S, C) {
      S.reset('night', T); S.cloudLayer.visible = true; S.hemi.intensity = 0.65; S.sun.intensity = 0.8;
      const P = [0, 76 + 0.6 * Math.sin(T * 2.4), 20];
      S.put(S.lily, P[0], P[2], 0.3, { armL: [-0.3, 0, -0.9], armR: [-0.3, 0, 0.9], lean: 0.5, head: [0.6, 0, 0] }, 'scared', P[1]);
      S.setWings(1, T * 7, 0.7);
      cam(C, T, u, [-3.5, 88, 8], [-3.0, 87, 9.5], [0, 74, 20], [0.5, 60, 25], 50, 0.04);
    } },
    // 17. "Max just ran in circles."
    { start: ls('l13'), set: 'town', fx: NIGHT, run(T, t, u, S, C, fx) {
      S.reset('night', T); S.setRain(T, true, [0, 0, 10], 60);
      const R = 15, sp = 7.0;
      const pos = (tt) => { const a = tt * sp; return [Math.sin(a) * R, 0, Math.cos(a) * R + 2]; };
      const p0 = pos(T);
      const a = T * sp;
      S.put(S.max, p0[0], p0[2], a + Math.PI / 2, { walk: T * 26, walkAmp: 1.1, lean: 0.4, tilt: -0.25 }, 'scared');
      S.setTrail([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => pos(T - i * 0.045)), { color: 0xff6a5a, op: 0.75 });
      cam(C, T, u, [0, 27, 40], [0, 25, 37], [0, 0, 3], [0, 0, 3], 50, 0.04);
    } },
    // 18. "Brock couldn't punch the dark."
    { start: w('l13', 5), set: 'town', fx: NIGHT, run(T, t, u, S, C, fx) {
      S.reset('night', T); S.setRain(T, true, [-6, 0, 24], 40);
      const ph = T * 9;
      const pL = Math.max(0, Math.sin(ph)), pR = Math.max(0, -Math.sin(ph));
      S.put(S.brock, -6.5, 22.5, 0.5, { armL: [-1.6 * pL - 0.3, 0, -0.1], armR: [-1.6 * pR - 0.3, 0, 0.1], twist: 0.35 * Math.sin(ph), lean: 0.1 }, 'yell');
      const fl = Math.max(0, 1 - Math.abs(T - w('l13', 7) - 0.05) * 6);
      S.bolt.intensity = 4 * fl; fx.flash = 0.15 * fl;
      cam(C, T, u, [-1.8, 5.6, 33], [-2.6, 5.4, 31], [-6.5, 5.4, 22.5], [-6.5, 5.6, 22.5], 42, 0.05);
    } },
    // 19. "So I closed my eyes, and made everything glow."
    { start: ls('l14'), set: 'town', fx: NIGHT, run(T, t, u, S, C, fx) {
      S.reset('night', T); S.setRain(T, true, [0, 0, 16], 40);
      const MADE = w('l14', 6), GLOW = w('l14', 8);
      const g = smooth(MADE - 0.3, GLOW + 0.2, T);
      const arms = smooth(MADE - 0.2, GLOW, T);
      S.put(S.me, SPOT[0], SPOT[1], 0, { armL: [-0.3 * arms, 0, -1.2 * arms - 0.05], armR: [-0.3 * arms, 0, 1.2 * arms + 0.05], head: [-0.1 * arms, 0, 0] },
        T < w('l14', 2) ? 'worried' : 'sleep');
      S.setAura([0, 3.3, SPOT[1] + 0.3], 0.12 + 0.62 * g, 0.4 + 0.6 * g);
      const bt = T - GLOW;
      if (bt > 0) { S.burst(0, [0, 3.6, SPOT[1] + 0.6], 6 + bt * 30, Math.max(0, 1 - bt * 1.2), bt * 0.5); fx.flash = 0.25 * Math.max(0, 1 - bt * 3); }
      S.setGlow({ street: smooth(GLOW, GLOW + 1.2, T) * 0.25, c: [0, SPOT[1]] });
      cam(C, T, u, [3.6, 4.9, 23], [2.8, 4.7, 17.5], [0, 4.4, SPOT[1]], [0, 4.6, SPOT[1]], 42, 0.03);
    } },
    // 20. "Every roof. Every window. Every street."  the glow spreads over the town
    { start: ls('l15'), set: 'town', fx: { ...NIGHT, bloom: [0.8, 0.55, 0.45] }, run(T, t, u, S, C) {
      S.reset('night', T); S.setRain(T, true, [0, 40, 10], 120);
      const c = [0, SPOT[1]];
      const R1 = w('l15', 1) - 0.15, W1 = w('l15', 3) - 0.15, S1 = w('l15', 5) - 0.15;
      S.setGlow({ roof: smooth(R1, R1 + 1.0, T), win: smooth(W1, W1 + 0.9, T), street: smooth(S1, S1 + 0.6, T), lamp: smooth(S1, S1 + 0.7, T), c });
      S.fountainGlow(0.6 * smooth(S1, S1 + 0.8, T), T);
      S.put(S.me, SPOT[0], SPOT[1], 0, { armL: [-0.3, 0, -1.25], armR: [-0.3, 0, 1.25] }, 'sleep');
      S.setAura([0, 3.3, SPOT[1] + 0.3], 0.9, 1.0);
      cam(C, T, u, [34, 74, 84], [24, 62, 66], [0, 0, 6], [0, 0, 8], 50, 0.02);
    } },
    // 21. "Lily followed the light,"  she flies down towards the glowing town
    { start: ls('l16'), set: 'town', fx: { ...NIGHT, bloom: [0.8, 0.55, 0.45] }, run(T, t, u, S, C) {
      S.reset('night', T); S.setRain(T, true, [0, 30, 10], 120);
      S.setGlow({ roof: 1, win: 1, street: 1, lamp: 1, c: [0, SPOT[1]] }); S.fountainGlow(0.6, T);
      S.put(S.me, SPOT[0], SPOT[1], 0, { armL: [-0.3, 0, -1.25], armR: [-0.3, 0, 1.25] }, 'sleep');
      S.setAura([0, 3.3, SPOT[1] + 0.3], 0.7, 1.0);
      const k = easeIn(u * 0.9 + 0.1);
      const P = [lerp(-10, 3, k), lerp(64, 22, k), lerp(46, 16, k)];
      S.put(S.lily, P[0], P[2], Math.PI * 0.95, { armL: [0.2, 0, -0.8], armR: [0.2, 0, 0.8], legL: [0.4, 0, 0], legR: [0.25, 0, 0], lean: 0.55 }, 'happy', P[1]);
      S.setWings(1, T * 6, 0.9);
      cam(C, T, u, [P[0] - 4, P[1] + 7, P[2] + 13], [P[0] - 3.5, P[1] + 6.5, P[2] + 12], [P[0] + 0.5, P[1] - 4, P[2] - 6], [P[0] + 0.3, P[1] - 4.5, P[2] - 6], 52, 0.04);
    } },
    // 22. "...all the way home."  she lands next to me
    { start: w('l16', 5), set: 'town', fx: { ...NIGHT, bloom: [0.75, 0.55, 0.48] }, run(T, t, u, S, C) {
      S.reset('night', T); S.setRain(T, true, [0, 0, 14], 40);
      S.setGlow({ roof: 1, win: 1, street: 1, lamp: 1, c: [0, SPOT[1]] }); S.fountainGlow(0.6, T);
      S.put(S.me, SPOT[0], SPOT[1], 0.25, { head: [0, 0.3, 0] }, T > w('l16', 7) ? 'happy' : 'sleep');
      S.setAura([0, 3.3, SPOT[1] + 0.3], 0.4, 0.8);
      const land = easeOut(clamp(u * 1.6));
      S.put(S.lily, 3.6, SPOT[1] + 1.2, -0.5, { armL: [-0.2, 0, -0.6 * (1 - land)], armR: [-0.2, 0, 0.6 * (1 - land)] }, 'happy', 7 * (1 - land));
      S.setWings(lerp(1, 0.75, land), T * 6 * (1 - land), 0.8);
      cam(C, T, u, [6.2, 4.4, 25], [5.6, 4.6, 23], [1.6, 4.6, SPOT[1]], [1.6, 4.4, SPOT[1]], 46, 0.03);
    } },
    // 23. "Nobody calls me the night light anymore."  morning, everyone cheering
    { start: ls('l17'), set: 'town', fx: MORNING, run(T, t, u, S, C) {
      S.reset('morning', T); S.fountainGlow(0.35, T);
      S.put(S.me, SPOT[0], SPOT[1] + 1, 0, { armR: [-2.6, 0, 0.3] }, 'happy');
      S.setAura([0, 3.3, SPOT[1] + 1.3], 0.25, 0.6);
      S.put(S.lily, -3.4, SPOT[1] + 1.8, 0.35, { armL: [-2.7, 0, -0.35], armR: [-2.7, 0, 0.35], bob: Math.abs(Math.sin(T * 6)) * 0.4 }, 'laugh');
      S.setWings(0.75, T * 3, 0.3);
      S.put(S.max, 3.4, SPOT[1] + 1.6, -0.3, { armL: [-2.8, 0, -0.3], armR: [-2.8, 0, 0.3], bob: Math.abs(Math.sin(T * 6 + 1)) * 0.4 }, 'laugh');
      S.put(S.brock, 7.4, SPOT[1] - 1.2, -0.55, { armR: [-1.5, 0, -0.1] }, 'smile');
      for (const [i, [x, z]] of [[-7.5, 9.5], [-5.6, 7.0], [5.6, 6.6], [9.2, 6.0], [-9.6, 6.4]].entries()) {
        const c = S.chars['c' + i];
        S.put(c, x, z, Math.atan2(-x, SPOT[1] - z) * 0 + Math.atan2(0 - x, SPOT[1] + 1 - z), { armL: [-2.8, 0, -0.3], armR: [-2.8, 0, 0.3], bob: Math.abs(Math.sin(T * 6 + i)) * 0.35 }, 'happy');
      }
      cam(C, T, u, [3.6, 2.3, 24], [3.0, 2.8, 21], [0.6, 5.4, SPOT[1]], [0.5, 5.2, SPOT[1]], 46, 0.03);
    } },
    // 24. "But the next morning, the fountain was glowing too."
    { start: ls('l18'), set: 'town', fx: MORNING, run(T, t, u, S, C) {
      S.reset('morning', T);
      const g = smooth(w('l18', 7) - 0.3, w('l18', 8) + 0.3, T);
      S.fountainGlow(0.3 + 0.9 * g, T);
      S.put(S.me, -3.6, 16.5, Math.PI - 0.3, { walk: u < 0.4 ? T * 6 : null }, 'neutral');
      cam(C, T, u, [-1.5, 5.0, 31], [-1.0, 5.4, 27], [-1.5, 6.0, 0], [-1.0, 5.8, 0], 46, 0.03);
    } },
    // 25. "And it was saying my name."  golden letters rise out of the water
    { start: w('l18', 9), set: 'town', fx: { ...MORNING, bloom: [0.5, 0.5, 0.8] }, run(T, t, u, S, C) {
      S.reset('morning', T); S.fountainGlow(0.6, T);
      const nk = smooth(w('l18', 12) - 0.2, w('l18', 14), T);
      S.nameSprite.visible = nk > 0; S.nameSprite.material.opacity = nk * (0.85 + 0.15 * Math.sin(T * 8));
      S.nameSprite.position.set(0, 2.2 + 2.4 * nk, 6.2);
      cam(C, T, u, [0, 6.8, 19], [0, 6.0, 16], [0, 3.8, 3], [0, 4.1, 3], 42, 0.02);
    } },
    // 26. my face, lit gold. Fade out.
    { start: w('l18', 14) + 0.55, set: 'town', fx: { ...MORNING, bloom: [0.45, 0.5, 0.82] }, run(T, t, u, S, C, fx) {
      S.reset('morning', T); S.fountainGlow(1.2, T);
      S.fountainLight.position.set(0, 3.5, 7); S.fountainLight.intensity = 22 * (0.85 + 0.15 * Math.sin(T * 8));
      S.put(S.me, SPOT[0], SPOT[1], Math.PI, { head: [0.05, 0, 0] }, 'shock');
      cam(C, T, u, [0.9, 4.9, 5.4], [0.5, 4.75, 6.6], [0, 4.65, SPOT[1]], [0, 4.65, SPOT[1]], 38, 0.015);
      fx.fade = smooth(D - 0.9, D - 0.05, T);
    } },
  ];
  return { shots };
}
