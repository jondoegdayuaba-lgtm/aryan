// Shot list for "Don't Wave Back".
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeStreet5, makeKids, makeHall5, makeKitchen5 } from './sets.js';

export { captionStyle, style } from '/src/restyle.js';
export const makers = {
  street5n: () => makeStreet5(true),
  street5d: () => makeStreet5(false),
  kids: () => makeKids(),
  hall5: () => makeHall5(),
  kitchen5: () => makeKitchen5(),
};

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
  const show = (c) => { c.root.visible = true; return c; };
  const waveArm = (T, sp = 6.5, amp = 0.32, base = 2.55) => [0, 0, base + amp * Math.sin(T * sp)];

  const NIGHT = { exposure: 1.2, bloom: [0.55, 0.5, 0.8], vignette: 0.62, sat: 1.1 };
  const ROOM = { exposure: 1.3, bloom: [0.5, 0.5, 0.8], vignette: 0.66, sat: 1.08 };
  const DARK = { exposure: 1.35, bloom: [0.6, 0.5, 0.72], vignette: 0.76, sat: 1.05 };
  const DAY = { exposure: 1.0, bloom: [0.3, 0.5, 0.9], vignette: 0.4, sat: 1.05 };
  const TELE = { exposure: 1.25, bloom: [0.6, 0.6, 0.72], vignette: 0.7, sat: 1.12 };

  // ---------- street ----------
  const POV = [-8, 11.3, -34];
  const BAYW = [0, 11.5, 28.3];   // world point at her head in the bay
  const streetReset = (S) => {
    for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.rotation.set(0, 0, 0); }
    S.setBay(0); S.setBayCurtains(0); S.her.normal.pivot.rotation.y = 0;
    S.doorGlowMat.emissiveIntensity = 0; S.doorLight.intensity = 0;
    S.sign.visible = false; S.setInside(false); S.fill.intensity = 0; S.setBayDark(0);
  };
  const ladyInBay = (S, T, { face = 'smile', wave = true, x = 0, z = 1.7, ry = 0, glow = 0, tilt = 0 } = {}) => {
    const c = show(S.chars.ladyBay); c.at(x, -4.2, z, ry);
    c.pose({ armR: wave ? waveArm(T) : [0, 0, -0.06], head: [0, 0, tilt] }); c.setFace(face, glow);
    return c;
  };
  const maxInBay = (S, T, face = 'grin', glow = 0) => {
    const c = show(S.chars.maxBay); c.at(0, -3.6, 1.7, 0);
    c.pose({ armR: waveArm(T, 4.5, 0.38) }); c.setFace(face, glow);
    return c;
  };
  // her walk across the street: from her path to our side
  const ladyPath = (T) => {
    const k = clamp((T - ls('l11')) / (ls('l12') - ls('l11')), 0, 1);
    const z = lerp(15.5, 2.0, k), x = lerp(2.2, 0.4, k);
    const az = Math.abs(z);
    const y = az >= 10 && az <= 16 ? 0.4 : (z > 16 ? 0.15 : 0.03);
    return [x, y, z];
  };
  const ladyWalk = (S, T, face = 'hugeGrin') => {
    const c = show(S.chars.lady); const [x, y, z] = ladyPath(T);
    c.at(x, y, z, Math.PI - 0.08).pose({ walk: T * 2.4, walkAmp: 0.42, head: [-0.32, 0, 0.06] }); c.setFace(face);
    return [x, y, z];
  };

  // ---------- kids' room ----------
  const kidsReset = (S) => {
    for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.rotation.set(0, 0, 0); }
    S.setCurtains(0); S.setView('lady0'); S.lump.visible = false; S.lump.scale.set(1, 1, 1);
    S.maxBlanket.visible = true; S.maxBlanket.position.set(7.3, 2.15, 12.5);
    S.fill.intensity = 0; S.fill.color.setHex(0xc8d4ff); S.winLight.intensity = 7; S.winLight.color.setHex(0xffc890);
    S.hourHand.rotation.z = Math.PI / 2; S.minHand.rotation.z = 0; S.secHand.rotation.z = 0;
    S.blanket.position.y = 2.6; S.blanket.visible = true;
  };
  const viewWave = (S, T, who = 'lady', k = 0.95) => S.setView(`${who}${Math.sin(T * 6.5) > 0 ? 1 : 0}`, k);
  const lyingGirl = (S, face = 'neutral') => {
    const g = show(S.chars.girl); g.at(-4, 3.3, 7.4, 0).pose({}); g.root.rotation.set(-Math.PI / 2, 0, 0); g.setFace(face);
    S.blanket.position.y = 3.5; return g;
  };
  const sitGirl = (S, x, face, head = [0.1, 0, 0]) => {
    const g = show(S.chars.girl); g.at(x, 0.9, 4.6, 0).pose({ sit: true, armL: [-0.35, 0, 0.12], armR: [-0.35, 0, -0.12], head }); g.setFace(face);
    S.blanket.position.y = 3.3; return g;
  };
  const sitMax = (S, x, face, head = [0.1, 0, 0]) => {
    const m = show(S.chars.max); m.at(x, 1.15, 4.9, 0).pose({ sit: true, armL: [-0.35, 0, 0.12], armR: [-0.35, 0, -0.12], head }); m.setFace(face);
    return m;
  };
  const clock = (S, T, tickAt) => {
    S.hourHand.rotation.z = Math.PI / 2;
    S.minHand.rotation.z = T < tickAt ? 0.105 : 0.105 * Math.max(0, 1 - (T - tickAt) / 0.06);
    S.secHand.rotation.z = -Math.floor(T) * Math.PI / 30;
  };

  // ---------- hall ----------
  const hallReset = (S) => {
    for (const c of Object.values(S.chars)) c.root.visible = false;
    S.bolt.rotation.z = 0; S.red.pivot.rotation.y = 0; S.setDoorWin(false, 0.35);
    S.gapMat.emissiveIntensity = 0; S.gapLight.intensity = 0; S.feet.forEach((f) => { f.visible = false; });
    S.doorFill.intensity = 0; S.fill.intensity = 0;
  };

  const shots = [
    // 1. the street at night, her bay window glowing
    { start: 0, set: 'street5n', fx: NIGHT, run(T, t, u, S, C) {
      streetReset(S); S.setBay(1); ladyInBay(S, T);
      cam(C, T, u, [13, 3.4, 1.5], [10, 6.2, 0], [0, 9.0, 26], [0, 10.0, 26], 46, 0.02);
    } },
    // 2. nine o'clock
    { start: w('l01', 3), set: 'kids', fx: ROOM, run(T, t, u, S, C) {
      kidsReset(S); clock(S, T, w('l01', 5));
      S.fill.position.set(-2.6, 10.4, 3.4); S.fill.intensity = 4;
      cam(C, T, u, [-3.6, 9.4, 5.0], [-3.9, 9.55, 4.1], [-4, 9.6, 0.35], null, 40, 0.01);
    } },
    // 3. the lady across the street waves from her window
    { start: w('l01', 8), set: 'street5n', fx: TELE, run(T, t, u, S, C) {
      streetReset(S); S.setInside(true); S.setBay(1); ladyInBay(S, T);
      cam(C, T, u, POV, [-8, 11.3, -33.6], [0, 11.2, 27.5], null, lerp(11, 9, u), 0.01);
    } },
    // 4. there's only one rule
    { start: ls('l02'), set: 'kids', fx: ROOM, run(T, t, u, S, C) {
      kidsReset(S); viewWave(S, T);
      const g = show(S.chars.girl); g.at(6.2, 3.0, 2.1, Math.PI).pose({ head: [-0.05, 0, 0] }); g.setFace('worried');
      cam(C, T, u, [11.0, 8.0, 8.6], [10.5, 7.8, 7.8], [7.6, 7.6, 0.4], null, 42, 0.012);
    } },
    // 5. Mom's note: NEVER WAVE BACK
    { start: w('l02', 4), set: 'kids', fx: ROOM, run(T, t, u, S, C) {
      kidsReset(S); viewWave(S, T);
      S.fill.position.set(3.6, 8.6, 3.0); S.fill.intensity = 6;
      cam(C, T, u, [3.0, 7.45, 5.4], [2.85, 7.55, 4.5], [2.75, 7.6, 0], null, 40, 0.008);
    } },
    // 6. Mom says...
    { start: ls('l03'), set: 'kids', fx: ROOM, run(T, t, u, S, C) {
      kidsReset(S); viewWave(S, T);
      const m = show(S.chars.mom); m.at(2.0, 0, 7.0, 0)
        .pose({ armR: [-1.65, 0, 0.18 + 0.14 * Math.sin(T * 9)], head: [0.06, 0, 0.05 * Math.sin(T * 4)] }); m.setFace('serious');
      S.fill.position.set(3.4, 7.5, 11.0); S.fill.intensity = 6;
      cam(C, T, u, [2.5, 5.4, 12.8], [2.4, 5.3, 11.9], [2.0, 4.7, 7.0], null, 38, 0.012);
    } },
    // 7. ...she thinks you're inviting her in
    { start: w('l03', 6), set: 'street5n', fx: TELE, run(T, t, u, S, C) {
      streetReset(S); S.setInside(true); S.setBay(1);
      ladyInBay(S, T, { face: T > w('l03', 9) ? 'grin' : 'smile', tilt: 0.12 * smooth(w('l03', 9), w('l03', 11), T) });
      cam(C, T, u, POV, [-8, 11.3, -33.7], BAYW, null, lerp(6.2, 4.8, u), 0.006);
    } },
    // 8. so every night, I closed my curtains
    { start: ls('l04'), set: 'kids', fx: ROOM, run(T, t, u, S, C) {
      kidsReset(S); viewWave(S, T);
      const k = smooth(w('l04', 5) - 0.15, w('l04', 7) + 0.35, T);
      S.setCurtains(k);
      const g = show(S.chars.girl); const o = 0.75 * (1 - k) + 0.15;
      g.at(7.5, 3.0, 1.9, Math.PI).pose({ armL: [-1.35, 0, o], armR: [-1.35, 0, -o] }); g.setFace('worried');
      S.winLight.intensity = 7 * (1 - 0.7 * k);
      cam(C, T, u, [7.7, 7.7, 10.0], [7.6, 7.5, 8.8], [7.5, 7.3, 0.4], null, 44, 0.01);
    } },
    // 9. but tonight, Max got to the window first
    { start: ls('l05'), set: 'kids', fx: ROOM, run(T, t, u, S, C) {
      kidsReset(S); viewWave(S, T);
      lyingGirl(S, 'neutral');
      const k = clamp(u * 1.05, 0, 1);
      const m = show(S.chars.max); m.at(lerp(0.5, 6.9, k), 0, lerp(12.0, 3.4, k), 2.48).pose({ walk: T * 9, walkAmp: 0.75 }); m.setFace('happy');
      cam(C, T, u, [-9, 10.5, 20], [-8, 10, 19], [3.5, 3.5, 5], [4.5, 3.6, 4], 46, 0.015);
    } },
    // 10. Max at the window
    { start: w('l05', 5), set: 'kids', fx: ROOM, run(T, t, u, S, C) {
      kidsReset(S); viewWave(S, T);
      const m = show(S.chars.max); m.at(7.5, 3.0, 2.4, Math.PI).pose({ head: [-0.08, 0, 0] }); m.setFace('happy');
      S.fill.position.set(7.0, 7.4, 0.8); S.fill.intensity = 2.5; S.fill.color.setHex(0xffc890);
      cam(C, T, u, [6.95, 6.45, 0.55], [7.05, 6.5, 0.6], [7.5, 6.6, 2.4], null, 55, 0.008);
    } },
    // 11. she waved at him
    { start: ls('l06'), set: 'street5n', fx: TELE, run(T, t, u, S, C) {
      streetReset(S); S.setInside(true); S.setBay(1); ladyInBay(S, T, { face: 'smile' });
      cam(C, T, u, [-7.4, 10.9, -33.6], [-7.4, 10.9, -33.4], BAYW, null, lerp(5.4, 4.6, u), 0.006);
    } },
    // 12. and before I could stop him
    { start: ls('l07'), set: 'kids', fx: ROOM, run(T, t, u, S, C) {
      kidsReset(S); viewWave(S, T);
      const g = show(S.chars.girl); g.at(lerp(0.6, 3.0, u), 0, lerp(8.2, 5.8, u), 2.36)
        .pose({ walk: T * 9, walkAmp: 0.7, armR: [-1.55, 0, -0.1] }); g.setFace('scared');
      const m = show(S.chars.max); m.at(7.5, 3.0, 2.4, Math.PI).pose({ armR: waveArm(T) });
      cam(C, T, u, [6.2, 5.9, 2.6], [5.9, 5.7, 3.0], [1.6, 4.4, 7.4], [2.2, 4.4, 6.8], 46, 0.015);
    } },
    // 13. he waved back
    { start: w('l07', 6), set: 'street5n', fx: TELE, run(T, t, u, S, C) {
      streetReset(S); S.setInside(true); S.setBay(1); ladyInBay(S, T, { face: 'smile' });
      const m = show(S.chars.maxWin); m.at(-8.6, 7.2, -31.5, 0).pose({ armR: waveArm(T, 6.5, 0.35) });
      cam(C, T, u, [-8.3, 11.6, -35.4], [-8.25, 11.55, -35.0], [2.0, 11.2, 26.6], null, 34, 0.01);
    } },
    // 14. she stopped. she smiled.
    { start: ls('l08'), set: 'street5n', fx: { ...TELE, vignette: 0.8 }, run(T, t, u, S, C) {
      streetReset(S); S.setInside(true); S.setBay(1);
      const stopped = T > w('l08', 1);
      ladyInBay(S, T, { face: T > w('l08', 3) ? 'hugeGrin' : (stopped ? 'copyNeutral' : 'smile'), wave: !stopped, tilt: 0.14 * smooth(w('l08', 3), w('l08', 3) + 0.6, T) });
      cam(C, T, u, POV, [-8, 11.3, -33.7], BAYW, null, lerp(5.2, 3.6, ease(u)), 0.005);
    } },
    // 15. then she stepped away from the window
    { start: ls('l09'), set: 'street5n', fx: TELE, run(T, t, u, S, C) {
      streetReset(S); S.setInside(true); S.setBay(1);
      const k = smooth(w('l09', 2), w('l09', 6) + 0.25, T);
      ladyInBay(S, T, { face: 'hugeGrin', wave: false, x: lerp(0, 2.9, k), z: lerp(1.7, 1.0, k), ry: 0.9 * k, tilt: 0.14 });
      cam(C, T, u, POV, null, [0, 11.2, 27.6], null, 8.5, 0.006);
    } },
    // 16. a second later, her front door opened
    { start: ls('l10'), set: 'street5n', fx: TELE, run(T, t, u, S, C) {
      streetReset(S); S.setInside(true); S.setBay(1);
      const t0 = w('l10', 6) - 0.2;
      const k = smooth(t0, t0 + 0.7, T);
      S.her.normal.pivot.rotation.y = -1.3 * k;
      S.doorGlowMat.emissiveIntensity = 0.7 * k; S.doorLight.intensity = 7 * k;
      if (T > t0 + 0.3) { const c = show(S.chars.lady); c.at(2.6, 1.0, 29.2, Math.PI).pose({ head: [-0.3, 0, 0] }); c.setFace('hugeGrin'); }
      cam(C, T, u, POV, [-8, 11.3, -33.8], [2.6, 4.8, 29.5], null, lerp(11, 9.5, u), 0.006);
    } },
    // 17. she crossed the street
    { start: ls('l11'), set: 'street5n', fx: NIGHT, run(T, t, u, S, C) {
      streetReset(S); S.setInside(true); S.setBay(1);
      S.her.normal.pivot.rotation.y = -1.3; S.doorGlowMat.emissiveIntensity = 0.7; S.doorLight.intensity = 7;
      const [x, y, z] = ladyWalk(S, T);
      S.fill.position.set(x - 1, 9, z - 6); S.fill.intensity = 14;
      cam(C, T, u, [-8, 11.6, -34], [-8, 11.5, -33.8], [x, 3.6, z], null, 22, 0.008);
    } },
    // 18. slowly
    { start: w('l11', 4), set: 'street5n', fx: NIGHT, run(T, t, u, S, C) {
      streetReset(S); S.setBay(1);
      const [x, y, z] = ladyWalk(S, T);
      S.fill.position.set(x + 3.0, 4.5, z - 2.5); S.fill.intensity = 22;
      cam(C, T, u, [x + 11.0, 2.2, z + 1.2], [x + 11.0, 2.3, z + 0.4], [x, 3.0, z], null, 40, 0.008);
    } },
    // 19. still smiling
    { start: w('l11', 5), set: 'street5n', fx: { ...NIGHT, vignette: 0.75 }, run(T, t, u, S, C) {
      streetReset(S); S.setBay(1);
      const [x, y, z] = ladyWalk(S, T);
      S.fill.position.set(x + 1.5, 4.0, z - 3.5); S.fill.intensity = 10;
      cam(C, T, u, [x + 0.5, 3.4, z - 3.4], [x + 0.4, 3.5, z - 3.0], [x, 5.0, z], null, 40, 0.008);
    } },
    // 20. I locked the front door
    { start: ls('l12'), set: 'hall5', fx: DARK, run(T, t, u, S, C) {
      hallReset(S);
      const g = show(S.chars.copy); g.at(-1.5, 0, 2.6, Math.PI).pose({ armR: [-1.5, 0, 0.05], head: [0.1, 0, 0] }); g.setFace('scared');
      S.bolt.rotation.z = -Math.PI / 2 * smooth(w('l12', 1) + 0.05, w('l12', 1) + 0.3, T);
      S.doorFill.position.set(-2.0, 5.5, 3.6); S.doorFill.intensity = 5;
      cam(C, T, u, [-4.5, 5.7, 2.6], [-4.35, 5.5, 2.4], [-3.2, 4.0, 0.65], null, 40, 0.01);
    } },
    // 21. and we hid in our room
    { start: w('l12', 5), set: 'kids', fx: DARK, run(T, t, u, S, C) {
      kidsReset(S); S.setCurtains(1); S.winLight.intensity = 2;
      sitGirl(S, -5.2, 'scared'); sitMax(S, -2.8, 'scared', [0.1, 0.25, 0]);
      S.fill.position.set(-2, 8, 9); S.fill.intensity = 4;
      cam(C, T, u, [-4.0, 6.2, 14.6], [-4.0, 6.0, 13.4], [-4.0, 4.7, 4.6], null, 36, 0.012);
    } },
    // 22. knock. knock. knock.
    { start: ls('l13'), set: 'hall5', fx: DARK, run(T, t, u, S, C, fx) {
      hallReset(S);
      const K = [w('l13', 0), w('l13', 1), w('l13', 2)];
      let stage = 0, jolt = 0;
      K.forEach((tk) => { if (T >= tk) { stage++; const d = T - tk; if (d < 0.18) jolt = Math.sin(d * 90) * (1 - d / 0.18); } });
      S.red.pivot.rotation.y = 0.012 * jolt;
      S.setDoorWin(true, 0.7);
      S.gapMat.emissiveIntensity = 0.9; S.gapLight.intensity = 1.5; S.feet.forEach((f) => { f.visible = true; });
      fx.flash = Math.max(0, jolt) * 0.04;
      const P = [[-4.5, 4.5, 11.0], [-4.5, 4.4, 8.6], [-4.5, 4.3, 6.6], [-4.5, 4.4, 5.0]];
      const p = P[stage];
      cam(C, T, u, p, null, [-4.5, 3.7, 0.4], null, 44, 0.02 + 0.06 * Math.abs(jolt));
    } },
    // 23. then the knocking stopped
    { start: ls('l14'), set: 'kids', fx: DARK, run(T, t, u, S, C) {
      kidsReset(S); S.setCurtains(1); S.winLight.intensity = 2;
      sitGirl(S, -5.2, 'scared', [0.05, 0.12, 0]);
      sitMax(S, -2.8, 'scared', [0.05, T > w('l14', 3) ? 0.6 : 0.2, 0]);
      S.fill.position.set(-2, 8, 9); S.fill.intensity = 4;
      cam(C, T, u, [-4.0, 5.8, 12.4], [-4.0, 5.6, 11.0], [-4.0, 4.9, 4.6], null, 36, 0.008);
    } },
    // 24. in the morning, Mom said the lady had moved away
    { start: ls('l15'), set: 'kitchen5', fx: DAY, run(T, t, u, S, C) {
      for (const c of Object.values(S.chars)) c.root.visible = false;
      const m = show(S.chars.mom); m.at(-2.6, 0, 7.4, 0.25).pose({ armR: [-1.2, 0, -0.1], head: [0.04 * Math.sin(T * 5), 0, 0] }); m.setFace(T > w('l15', 5) ? 'smile' : 'neutral');
      S.mug.position.set(-1.15, 3.1, 8.6); S.mug.visible = true;
      const g = show(S.chars.copy); g.at(0, 0.95, 16.0, Math.PI).pose({ sit: true, armL: [-1.0, 0, 0.2], armR: [-1.0, 0, -0.2] }); g.setFace('worried');
      const x = show(S.chars.max); x.at(4.6, 0, 14.2, Math.PI + 0.6).pose({ head: [0.1, 0, 0] }); x.setFace('neutral');
      cam(C, T, u, [5.6, 8.6, 19.2], [5.0, 8.3, 18.0], [-2.4, 4.8, 7.6], null, 40, 0.012);
    } },
    // 25. her house was empty
    { start: ls('l16'), set: 'street5d', fx: DAY, run(T, t, u, S, C) {
      streetReset(S); S.setBayCurtains(0.3); S.setBayDark(1); S.sign.visible = true;
      cam(C, T, u, [-6, 5.5, 1.5], [-5, 6.2, 3.5], [3.6, 7.2, 26], null, 50, 0.015);
    } },
    // 26. her window was dark
    { start: w('l16', 4), set: 'street5d', fx: DAY, run(T, t, u, S, C) {
      streetReset(S); S.setInside(true); S.setBayCurtains(0.3); S.setBayDark(1); S.sign.visible = true;
      cam(C, T, u, POV, [-8, 11.3, -33.8], [0, 11.2, 27.5], null, lerp(7.5, 6.2, u), 0.006);
    } },
    // 27. I thought it was over
    { start: ls('l17'), set: 'kids', fx: ROOM, run(T, t, u, S, C) {
      kidsReset(S); S.setCurtains(1); S.winLight.intensity = 3;
      lyingGirl(S, 'neutral');
      const m = show(S.chars.max); m.at(7.7, 2.45, 12.5, 0).pose({}); m.root.rotation.set(-Math.PI / 2, 0, -Math.PI / 2); m.setFace('sleep');
      S.maxBlanket.position.set(8.1, 2.64, 12.5);
      S.fill.position.set(9, 8, 9); S.fill.intensity = 5;
      cam(C, T, u, [7.6, 8.0, 6.4], [8.1, 7.6, 7.2], [10.4, 2.9, 12.5], null, 42, 0.012);
    } },
    // 28. that night, at nine o'clock
    { start: ls('l18'), set: 'kids', fx: ROOM, run(T, t, u, S, C) {
      kidsReset(S); clock(S, T, w('l18', 4));
      S.fill.position.set(-5.2, 10.4, 3.4); S.fill.intensity = 4;
      cam(C, T, u, [-4.6, 9.9, 4.6], [-4.3, 9.7, 3.9], [-4, 9.6, 0.35], null, 38, 0.01, ease, -0.05);
    } },
    // 29. a light turned on across the street
    { start: w('l18', 5), set: 'street5n', fx: TELE, run(T, t, u, S, C) {
      streetReset(S); S.setInside(true);
      const t0 = w('l18', 7) - 0.05, d = T - t0;
      const on = d < 0 ? 0 : d < 0.08 ? 1 : d < 0.16 ? 0.15 : d < 0.24 ? 1 : d < 0.3 ? 0.3 : 1;
      S.setBay(on);
      cam(C, T, u, POV, [-8, 11.3, -33.8], [0, 10.0, 27], null, lerp(15, 13, u), 0.006);
    } },
    // 30. and someone waved at me...
    { start: ls('l19'), set: 'street5n', fx: TELE, run(T, t, u, S, C) {
      streetReset(S); S.setInside(true); S.setBay(1); maxInBay(S, T);
      const g = show(S.chars.girlWin); g.at(-8.7, 7.0, -31.6, 0).pose({}); g.setFace('scared');
      cam(C, T, u, [-8.3, 11.9, -35.6], [-8.25, 11.85, -35.2], [2.0, 11.2, 26.6], null, 34, 0.01);
    } },
    // 31. ...from her window
    { start: w('l19', 2), set: 'street5n', fx: TELE, run(T, t, u, S, C) {
      streetReset(S); S.setInside(true); S.setBay(1); maxInBay(S, T);
      cam(C, T, u, POV, [-8, 11.3, -33.7], [0, 11.1, 27.8], null, lerp(11, 8.5, u), 0.006);
    } },
    // 32. it was Max
    { start: ls('l20'), set: 'street5n', fx: { ...TELE, vignette: 0.82 }, run(T, t, u, S, C) {
      streetReset(S); S.setInside(true); S.setBay(1); maxInBay(S, T, 'grin');
      cam(C, T, u, POV, [-8, 11.3, -33.8], [0, 11.3, 28.3], null, lerp(3.4, 2.7, u), 0.004);
    } },
    // 33. I spun around to Max's bed
    { start: ls('l21'), set: 'kids', fx: DARK, run(T, t, u, S, C) {
      kidsReset(S); viewWave(S, T, 'max'); S.lump.visible = true; S.maxBlanket.visible = false;
      S.lump.scale.y = 1 + 0.04 * Math.sin(T * 3);
      const s0 = w('l21', 1);
      const k = smooth(s0 + 0.05, s0 + 0.42, T);
      const g = show(S.chars.girl); g.at(7.3, 3.0, 1.9, lerp(Math.PI, 0.15, k)).pose({}); g.setFace('scared');
      const look = lerpV([7.5, 7.4, 0.4], [8.2, 3.0, 12.5], k);
      const pos = lerpV([6.4, 7.9, 6.2], [6.6, 7.4, 6.8], smooth(s0, ls('l22'), T));
      cam(C, T, u, pos, null, look, null, 50, 0.015 + 0.05 * Math.sin(Math.PI * k));
    } },
    // 34. it wasn't empty
    { start: ls('l22'), set: 'kids', fx: DARK, run(T, t, u, S, C) {
      kidsReset(S); viewWave(S, T, 'max'); S.lump.visible = true; S.maxBlanket.visible = false;
      S.lump.scale.y = 1 + 0.05 * Math.sin(T * 3);
      S.fill.position.set(8, 6.5, 8); S.fill.intensity = 3;
      cam(C, T, u, [7.2, 7.4, 3.2], [7.6, 6.8, 5.6], [8.4, 2.8, 12.5], null, 40, 0.008);
    } },
    // 35. she was in it. waving.
    { start: ls('l23'), set: 'kids', fx: { ...DARK, vignette: 0.85, sat: 1.12 }, run(T, t, u, S, C, fx) {
      kidsReset(S); viewWave(S, T, 'max');
      S.maxBlanket.position.set(8.0, 2.45, 12.5);
      const wv = smooth(w('l23', 4) - 0.1, w('l23', 4) + 0.3, T);
      const c = show(S.chars.lady); c.at(10.6, 0.25, 12.5, -2.3)
        .pose({ sit: true, armL: [-0.5, 0, 0.1], armR: wv > 0 ? [0, 0, lerp(-0.06, 2.55, wv) + 0.3 * wv * Math.sin(T * 5)] : [-0.5, 0, -0.1], head: [0.05, 0, 0.12] });
      c.setFace('evil', 2.2);
      S.fill.position.set(9.0, 6.5, 9.0); S.fill.intensity = 4; S.fill.color.setHex(0x9fd8ff);
      cam(C, T, u, [7.6, 6.4, 4.5], [8.6, 5.9, 7.0], [10.4, 4.8, 12.3], null, 40, 0.008);
      fx.fade = smooth(D - 1.1, D - 0.1, T);
    } },
  ];

  shots.sort((a, b) => a.start - b.start);
  return { shots };
}
