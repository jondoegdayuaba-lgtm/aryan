// Shot list for "The 3 AM Call".
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeBedroom4, makeHall4 } from './sets.js';

export { captionStyle, style } from '/src/restyle.js';
export const makers = {
  room4: () => makeBedroom4(),
  hall4: () => makeHall4(),
};

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s;
  const w = (id, i) => line(id).words[i].s;
  const D = TL.duration;

  const cam = (C, T, u, a, b, la, lb, fov = 45, shake = 0.03, e = ease, roll = 0) => {
    const k = e(u);
    const p = lerpV(a, b, k), l = lerpV(la, lb ?? la, k);
    const s = shake;
    C.position.set(p[0] + noise1(T * 0.9, 1) * s, p[1] + noise1(T * 0.8, 2) * s, p[2] + noise1(T * 0.7, 3) * s);
    C.up.set(0, 1, 0);
    C.lookAt(l[0] + noise1(T * 0.6, 4) * s * 0.6, l[1] + noise1(T * 0.5, 5) * s * 0.6, l[2]);
    if (roll) C.rotateZ(roll);
    C.fov = fov; C.updateProjectionMatrix();
  };
  const show = (c) => { c.root.visible = true; return c; };
  const buzz = (T, on = 1) => on * (Math.sin(T * 9) > 0.1 ? 1 : 0);   // ring bursts

  const NIGHT = { exposure: 1.2, bloom: [0.5, 0.5, 0.78], vignette: 0.62, sat: 1.1 };
  const DARK = { exposure: 1.3, bloom: [0.6, 0.5, 0.72], vignette: 0.75, sat: 1.05 };

  const BX = -4;
  // --- bedroom helpers ---
  const roomReset = (S) => {
    for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.rotation.set(0, 0, 0); }
    S.tent.visible = false; S.feet.forEach((f) => { f.visible = false; });
    S.knob.rotation.set(0, 0, 0); S.fill.intensity = 0;
    S.blanket.position.y = 2.6; S.blanket.visible = true;
    S.hourHand.rotation.z = -Math.PI / 2; S.minHand.rotation.z = 0;
    S.phone.userData.glow.intensity = 0;
  };
  const phoneOnStand = (S, T, kind, ring) => {
    S.scene.add(S.phone);
    const b = buzz(T, ring);
    S.phone.position.set(2.9 + 0.02 * b * Math.sin(T * 90), 3.09, 2.6);
    S.phone.rotation.set(-Math.PI / 2, 0, 0.35 + 0.03 * b * Math.sin(T * 70));
    S.phone.setScreen(kind, ring ? 0.75 + 0.25 * b : 1);
    S.phone.userData.glow.intensity = 5;
  };
  const lying = (S, face = 'sleep') => {
    const g = show(S.chars.girl);
    g.at(BX, 3.3, 7.4, 0).pose({}); g.root.rotation.set(-Math.PI / 2, 0, 0); g.setFace(face);
    S.blanket.position.y = 3.5;
    return g;
  };
  const sitting = (S, face, phonePose = 'front', T = 0, ring = 0) => {
    const g = show(S.chars.girl);
    g.at(BX, 0.9, 4.6, 0);
    if (phonePose === 'front') g.pose({ sit: true, armL: [-1.25, 0, 0.32], armR: [-1.25, 0, -0.32], head: [0.25, 0, 0] });
    else if (phonePose === 'ear') g.pose({ sit: true, armR: [-2.6, 0, -0.5], head: [0.05, -0.15, 0] });
    else if (phonePose === 'chest') g.pose({ sit: true, armL: [-1.0, 0, 0.3], armR: [-1.0, 0, -0.3], head: [0.18, 0, 0] });
    else g.pose({ sit: true, armL: [-0.7, 0, 0.3], armR: [-0.7, 0, -0.3], head: [0.45, 0, 0] });
    g.setFace(face);
    S.blanket.position.y = 3.2;
    const ph = S.phone;
    if (phonePose === 'front') { g.torso.add(ph); const b = buzz(T, ring); ph.position.set(0.02 * b * Math.sin(T * 90), 2.0, 1.45); ph.rotation.set(0.55, Math.PI, 0); }
    else if (phonePose === 'chest') { g.torso.add(ph); const b = buzz(T, ring); ph.position.set(0.02 * b * Math.sin(T * 90), 1.2, 1.55); ph.rotation.set(0.85, Math.PI, 0); }
    else if (phonePose === 'ear') { g.head.add(ph); ph.position.set(0.78, 0.62, 0.05); ph.rotation.set(0, Math.PI / 2, 0.1); }
    else { g.torso.add(ph); ph.position.set(0, 1.4, 1.5); ph.rotation.set(1.1, Math.PI, 0); }
    ph.userData.glow.intensity = phonePose === 'ear' ? 2 : 3;
    return g;
  };
  // --- hall helpers ---
  const hallReset = (S) => {
    for (const c of Object.values(S.chars)) c.root.visible = false;
    const hs = S.land.userData.hs; hs.position.set(0, 0.86, -0.1); hs.rotation.set(0, 0, 0);
    S.fill.intensity = 0; S.fill.color.setHex(0xa9c0ff); S.landGlow.intensity = 1.5; S.land.userData.disp.material.emissiveIntensity = 0.6;
  };
  const ringLand = (S, T) => {
    const b = buzz(T);
    const hs = S.land.userData.hs;
    hs.position.set(0, 0.86 + 0.06 * b * Math.abs(Math.sin(T * 80)), -0.1); hs.rotation.set(0.04 * b * Math.sin(T * 70), 0, 0.05 * b * Math.sin(T * 60));
    S.land.userData.disp.material.emissiveIntensity = 0.4 + 0.8 * b; S.landGlow.intensity = 1 + 2.5 * b;
  };
  const stairY = (z) => Math.max(0, 1.05 * ((z - 7.2) / 1.6) + 0.55);   // ramp along the stair nosings
  const climb = (S, z, T, dir = 1, face = 'evilCalm', glow = 1.6) => {
    const c = show(S.chars.copy);
    c.at(-13.2, stairY(z), z, dir > 0 ? 0 : Math.PI).pose({ walk: T * 3.2, walkAmp: 0.5, lean: 0.12 * dir, head: [dir > 0 ? -0.25 : 0.2, 0, 0] });
    c.setFace(face, glow);
    return c;
  };
  const HS_EAR = [-0.85, 2.1, 2.4];
  const POV = (C, T, u, d = 0.15) => cam(C, T, u, [BX, 5.45, 4.95], [BX, 5.42, 4.95 + d], [BX, 5.0, 6.05], null, 46, 0.012);

  const shots = [
    // 1. the town at night
    { start: 0, set: 'streetNight', fx: NIGHT, run(T, t, u, S, C) {
      cam(C, T, u, [-118, 36, 0], [-92, 31, 0], [20, 4, -8], [24, 4, -6], 55, 0.05, (x) => x);
    } },
    // 2. ...nobody answers the phone at 3 AM (the landline rings in the dark hall)
    { start: w('l01', 3), set: 'hall4', fx: DARK, run(T, t, u, S, C) {
      hallReset(S); ringLand(S, T);
      cam(C, T, u, [-4.6, 5.2, 8.4], [-5.4, 4.8, 7.0], [-7.6, 3.4, 2.2], null, 42, 0.02);
    } },
    // 3. not the house phone
    { start: ls('l02'), set: 'hall4', fx: DARK, run(T, t, u, S, C) {
      hallReset(S); ringLand(S, T);
      cam(C, T, u, [-6.4, 4.6, 5.0], [-6.7, 4.4, 4.4], [-7.6, 3.4, 2.2], null, 36, 0.015);
    } },
    // 4. not your cell
    { start: w('l02', 4), set: 'room4', fx: NIGHT, run(T, t, u, S, C) {
      roomReset(S); phoneOnStand(S, T, 'ring', 1);
      cam(C, T, u, [3.4, 5.0, 5.2], [3.2, 4.6, 4.6], [2.9, 3.1, 2.6], null, 36, 0.015);
    } },
    // 5. nobody: the dark street
    { start: w('l02', 7), set: 'streetNight', fx: NIGHT, run(T, t, u, S, C) {
      const x = lerp(-40, -22, u);
      cam(C, T, u, [x, 7.5, -3], [x, 7.5, -3], [x + 6, 5, -30], [x + 6, 5, -30], 52, 0.03, (y) => y);
    } },
    // 6. because at 3 AM... (the clock)
    { start: ls('l03'), set: 'room4', fx: NIGHT, run(T, t, u, S, C) {
      roomReset(S);
      S.secHand.rotation.z = -Math.floor(t + 1) * (Math.PI / 30);
      cam(C, T, u, [BX + 0.3, 9.6, 6.4], [BX, 9.6, 5.0], [BX, 9.6, 0.4], null, 40, 0.02);
    } },
    // 6b. ...it's never a wrong number (she sleeps, the phone glows)
    { start: w('l03', 5), set: 'room4', fx: NIGHT, run(T, t, u, S, C) {
      roomReset(S); lying(S, 'sleep'); phoneOnStand(S, T, 'ring', 1);
      cam(C, T, u, [4.6, 9.8, 7.4], [4.0, 9.4, 6.8], [-3.2, 3.4, 3.4], null, 44, 0.02);
    } },
    // 7. last night, my phone woke me up
    { start: ls('l04'), set: 'room4', fx: NIGHT, run(T, t, u, S, C) {
      roomReset(S);
      const g = lying(S, T > w('l04', 5) ? 'worried' : 'sleep');
      g.pose({ head: [0, 0.35 * smooth(w('l04', 5), w('l04', 6) + 0.3, T), 0] });
      phoneOnStand(S, T, 'ring', 1);
      S.fill.position.set(0.5, 4.5, 3.5); S.fill.intensity = 4 + 3 * buzz(T);
      cam(C, T, u, [-0.6, 6.8, 5.8], [-1.2, 6.4, 5.2], [-3.8, 3.4, 2.8], null, 40, 0.02);
    } },
    // 8. it was exactly 3 AM (over her shoulder: the lock screen)
    { start: ls('l05'), set: 'room4', fx: NIGHT, run(T, t, u, S, C) {
      roomReset(S); sitting(S, 'worried', 'front', T, 1); S.phone.setScreen('lock', 0.85);
      POV(C, T, u);
    } },
    // 9. the caller ID just said: home
    { start: ls('l06'), set: 'room4', fx: NIGHT, run(T, t, u, S, C) {
      roomReset(S); sitting(S, 'worried', 'front', T, 1); S.phone.setScreen('ring', 0.7 + 0.15 * buzz(T));
      POV(C, T, u, 0.3);
    } },
    // 10. but I was home
    { start: ls('l07'), set: 'room4', fx: { ...NIGHT, vignette: 0.7 }, run(T, t, u, S, C) {
      roomReset(S); sitting(S, 'scared', 'chest', T, 1); S.phone.setScreen('ring');
      S.fill.position.set(-3.6, 6.4, 8.4); S.fill.intensity = 3;
      cam(C, T, u, [-4.6, 6.4, 10.6], [-4.4, 6.3, 9.6], [-4.0, 5.0, 4.6], null, 36, 0.015);
    } },
    // 11. it kept ringing, and ringing
    { start: ls('l08'), set: 'room4', fx: NIGHT, run(T, t, u, S, C) {
      roomReset(S); sitting(S, 'worried', 'chest', T, 1); S.phone.setScreen('ring', 0.8 + 0.2 * buzz(T));
      S.fill.position.set(-2.2, 6.4, 8.0); S.fill.intensity = 3;
      cam(C, T, u, [-1.4, 6.3, 9.2], [-1.8, 6.2, 8.5], [-4.0, 4.9, 4.8], null, 38, 0.015);
    } },
    // 12. so I answered
    { start: ls('l09'), set: 'room4', fx: NIGHT, run(T, t, u, S, C) {
      roomReset(S); sitting(S, 'worried', 'front', T, T < w('l09', 2) ? 1 : 0);
      S.phone.setScreen(T < w('l09', 2) ? 'ring' : 'call', 0.8);
      POV(C, T, u, 0.2);
    } },
    // 13. and I heard my own voice
    { start: ls('l10'), set: 'room4', fx: { ...NIGHT, vignette: 0.7 }, run(T, t, u, S, C) {
      roomReset(S); sitting(S, 'shock', 'ear'); S.phone.setScreen('call');
      S.fill.position.set(-3.0, 6.0, 7.0); S.fill.intensity = 5;
      cam(C, T, u, [-4.6, 5.7, 9.6], [-4.5, 5.65, 8.6], [-4.0, 5.3, 4.6], null, 36, 0.015);
    } },
    // 14. it whispered: don't let it in
    { start: ls('l11'), set: 'room4', fx: { ...NIGHT, vignette: 0.82 }, run(T, t, u, S, C) {
      roomReset(S); const g = sitting(S, 'scared', 'ear'); S.phone.setScreen('call');
      g.pose({ sit: true, armR: [-2.6, 0, -0.5], head: [0.05, -0.15, 0], bob: Math.sin(T * 40) * 0.008 });
      S.fill.position.set(-2.8, 6.0, 6.6); S.fill.intensity = 5;
      S.fill.position.set(-5.4, 6.0, 7.4);
      cam(C, T, u, [-6.1, 5.6, 8.6], [-5.8, 5.55, 7.9], [-4.0, 5.3, 4.6], null, 32, 0.012);
    } },
    // 15. then the line went dead
    { start: ls('l12'), set: 'room4', fx: NIGHT, run(T, t, u, S, C) {
      roomReset(S); sitting(S, 'worried', 'front'); S.phone.setScreen('ended', 0.85);
      POV(C, T, u, 0.2);
    } },
    // 16. that's when the stairs started to creak
    { start: ls('l13'), set: 'hall4', fx: DARK, run(T, t, u, S, C) {
      hallReset(S);
      climb(S, lerp(8.4, 11.6, u), T);
      S.fill.position.set(-12.6, 5.0, 5.0); S.fill.intensity = 5;
      cam(C, T, u, [-12.4, 1.2, 0.7], [-12.6, 1.4, 1.3], [-13.2, 3.2, 10.0], [-13.2, 4.0, 11.5], 40, 0.012);
    } },
    // 17. someone was coming up. slowly.
    { start: ls('l14'), set: 'hall4', fx: DARK, run(T, t, u, S, C) {
      hallReset(S);
      climb(S, lerp(12.0, 15.6, u), T, 1, 'evilCalm', 2.0);
      S.fill.position.set(-12.6, 12, 18); S.fill.intensity = 6;
      cam(C, T, u, [-12.4, 14.2, 25.0], [-12.5, 14.0, 24.4], [-13.2, 7.4, 13.5], null, 40, 0.015);
    } },
    // 18. the footsteps stopped right outside my door
    { start: ls('l15'), set: 'room4', fx: DARK, run(T, t, u, S, C) {
      roomReset(S);
      const st = T > w('l15', 2) + 0.2;
      S.feet.forEach((f, i) => { f.visible = st; f.position.z = (i ? 16.55 : 15.45) + (st ? 0 : 0); });
      S.gapLight.intensity = 1.2;
      cam(C, T, u, [6.4, 3.4, 12.0], [7.2, 3.0, 12.6], [12.8, 1.8, 16.0], null, 40, 0.012);
    } },
    // 19. and the doorknob started to turn
    { start: ls('l16'), set: 'room4', fx: DARK, run(T, t, u, S, C) {
      roomReset(S); S.feet.forEach((f) => { f.visible = true; });
      const k = smooth(w('l16', 3) - 0.2, ls('l17') - 0.2, T);
      S.knob.rotation.x = -0.9 * k + 0.03 * Math.sin(T * 50) * k;
      S.fill.position.set(10.6, 4.4, 13.6); S.fill.intensity = 3;
      cam(C, T, u, [10.0, 3.9, 13.4], [10.5, 3.7, 13.8], [12.55, 3.3, 14.65], null, 32, 0.01);
    } },
    // 20a. I hid under my blanket...
    { start: ls('l17'), set: 'room4', fx: DARK, run(T, t, u, S, C) {
      roomReset(S); lying(S, 'scared');
      S.blanket.visible = false; S.tent.visible = true;
      S.tent.position.x = BX + 0.03 * Math.sin(T * 30); S.tent.scale.set(1, 1, 1 + 0.01 * Math.sin(T * 3));
      cam(C, T, u, [2.2, 7.4, 11.0], [1.6, 7.0, 10.0], [-4.0, 3.2, 4.6], null, 44, 0.015);
    } },
    // 20b. ...and held my breath (inside the blanket)
    { start: w('l17', 5), set: 'room4', fx: { ...DARK, vignette: 0.85 }, run(T, t, u, S, C) {
      roomReset(S); const g = lying(S, 'scared');
      g.pose({ bob: Math.sin(T * 40) * 0.006 });
      S.blanket.visible = false; S.tent.visible = true; S.tent.position.x = BX;
      S.scene.add(S.phone); S.phone.position.set(BX + 0.6, 4.25, 4.6); S.phone.rotation.set(-1.0, 0, 0); S.phone.setScreen('ended', 0.6);
      S.phone.userData.glow.intensity = 3;
      S.fill.position.set(BX + 0.5, 4.6, 3.8); S.fill.intensity = 2;
      cam(C, T, u, [BX + 0.1, 5.0, 4.0], [BX + 0.05, 4.95, 3.7], [BX, 3.7, 2.8], null, 44, 0.01);
    } },
    // 21. then, the house phone rang downstairs
    { start: ls('l18'), set: 'hall4', fx: DARK, run(T, t, u, S, C) {
      hallReset(S); ringLand(S, T);
      cam(C, T, u, [-2.6, 4.2, 9.6], [-3.4, 4.0, 8.6], [-7.6, 3.2, 2.2], null, 42, 0.02);
    } },
    // 22. the footsteps went back down to answer it
    { start: ls('l19'), set: 'hall4', fx: DARK, run(T, t, u, S, C) {
      hallReset(S); ringLand(S, T);
      climb(S, lerp(17.5, 11.5, u), T, -1, 'evilCalm', 2.0);
      S.fill.position.set(-11, 9, 10); S.fill.intensity = 5;
      cam(C, T, u, [-8.6, 4.4, 4.2], [-8.9, 4.6, 4.6], [-13.2, 8.4, 13.5], null, 42, 0.015);
    } },
    // 23. I heard it pick up
    { start: ls('l20'), set: 'hall4', fx: DARK, run(T, t, u, S, C) {
      hallReset(S);
      const k = smooth(0.15, 0.75, u);
      const c = show(S.chars.copy); c.at(-7.6, 0, 4.7, Math.PI).pose({ armR: [-0.4 - 2.5 * k, 0, -0.25 * k], head: [0.35 * (1 - k), 0, 0] }); c.setFace('evilCalm', 1.8);
      const hs = S.land.userData.hs; hs.position.set(...lerpV([0, 0.86, -0.1], HS_EAR, k)); hs.rotation.set(0, 0, (Math.PI / 2) * k);
      S.landGlow.intensity = 2.5;
      S.fill.position.set(-4.0, 5.5, 3.0); S.fill.intensity = 3;
      cam(C, T, u, [-1.2, 4.7, 2.3], [-1.5, 4.8, 2.6], [-7.4, 3.9, 3.4], [-7.4, 4.4, 3.7], 46, 0.012);
    } },
    // 24. and in my voice, it said...
    { start: ls('l21'), set: 'hall4', fx: { ...DARK, vignette: 0.85 }, run(T, t, u, S, C) {
      hallReset(S);
      const c = show(S.chars.copy); c.at(-7.6, 0, 4.7, Math.PI).pose({ armR: [-2.9, 0, -0.25], head: [0.08, 0, 0] }); c.setFace('evilCalm', 2.0);
      const hs = S.land.userData.hs; hs.position.set(...HS_EAR); hs.rotation.set(0, 0, Math.PI / 2);
      S.landGlow.intensity = 2.5;
      S.fill.position.set(-6.6, 4.2, 2.4); S.fill.intensity = 2.5; S.fill.color.setHex(0x8dff9e);
      cam(C, T, u, [-6.9, 5.0, 0.7], [-7.0, 4.95, 1.1], [-7.55, 4.75, 4.7], null, 38, 0.012);
    } },
    // 25. "Hello?"
    { start: ls('l22'), set: 'hall4', fx: { ...DARK, vignette: 0.9, sat: 1.15 }, run(T, t, u, S, C, fx) {
      hallReset(S);
      const c = show(S.chars.copy); c.at(-7.6, 0, 4.7, Math.PI).pose({ armR: [-2.9, 0, -0.25], head: [0.08, 0, 0.08 * smooth(0.3, 0.8, u)] });
      c.setFace(u > 0.25 ? 'evil' : 'evilCalm', 2.4);
      const hs = S.land.userData.hs; hs.position.set(...HS_EAR); hs.rotation.set(0, 0, Math.PI / 2);
      S.landGlow.intensity = 2.5;
      S.fill.position.set(-6.8, 4.2, 2.6); S.fill.intensity = 3; S.fill.color.setHex(0x8dff9e);
      cam(C, T, u, [-7.3, 4.9, 1.6], [-7.4, 4.85, 2.0], [-7.6, 4.75, 4.7], null, 34, 0.01);
      fx.fade = smooth(D - 1.1, D - 0.1, T);
    } },
  ];

  shots.sort((a, b) => a.start - b.start);
  return { shots };
}
