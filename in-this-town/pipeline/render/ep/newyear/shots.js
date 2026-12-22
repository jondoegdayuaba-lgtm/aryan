// Shot list for "Never Say Zero".
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeGrandma, makeStreetNY, COUCH, SEATS, TVP, CLOCKP, MAXP, MAX_RY, KIDS } from './sets.js';

export { captionStyle, style } from '/src/restyle.js';
export const makers = {
  grandma: () => makeGrandma(),
  street: () => makeStreetNY(),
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
  const kick = (T, t0, amp = 0.35, len = 0.3) => { const d = T - t0; return d >= 0 && d < len ? amp * (1 - d / len) * Math.sin(d * 60) : 0; };

  const PARTY = { exposure: 1.05, bloom: [0.45, 0.5, 0.82], vignette: 0.5, sat: 1.1 };
  const FROZEN = { exposure: 0.98, bloom: [0.35, 0.5, 0.85], vignette: 0.72, sat: 0.22 };
  const DARK = { exposure: 1.45, bloom: [0.6, 0.5, 0.7], vignette: 0.78, sat: 1.0 };
  const DAY = { exposure: 1.0, bloom: [0.2, 0.5, 0.9], vignette: 0.45, sat: 0.9 };
  const OUT = { exposure: 1.15, bloom: [0.75, 0.55, 0.72], vignette: 0.55, sat: 1.05 };
  const OUTF = { ...OUT, exposure: 1.0, sat: 0.18, vignette: 0.7 };

  const MID = w('l04', 5);                  // "midnight"
  const THROW = w('l04', 6);                // confetti thrown
  const ZERO = w('l05', 0);
  const FREEZE = ZERO + 0.5;                // the world stops
  const RESUME = ls('l12') + 0.1;           // time starts again (Max stays)
  const SF = FREEZE - THROW;                // confetti time when it froze
  // firework time for the window / sky
  const FW = (T) => (T < FREEZE ? 30 - (FREEZE - T) : T < RESUME ? 30 : 30 + (T - RESUME));
  // confetti time
  const CONF = (T) => (T < THROW ? -1 : T < FREEZE ? T - THROW : T < RESUME ? SF : SF + (T - RESUME));

  const GIRL2 = [MAXP[0] + 2.4 * Math.sin(MAX_RY), 0, MAXP[2] + 2.4 * Math.cos(MAX_RY)];
  const GIRL2_RY = MAX_RY + Math.PI;
  const RY_TV_MAX = Math.atan2(TVP[0] - MAXP[0], TVP[2] - MAXP[2]);
  const RY_TV_GIRL = Math.atan2(TVP[0] - GIRL2[0], TVP[2] - GIRL2[2]);
  const MOUTH_L = [-2.08, 0, 0.944], MOUTH_R = [-2.08, 0, -0.944];
  const FACE_F = [Math.sin(MAX_RY), Math.cos(MAX_RY)];

  // the grown-ups on the couch. mode: 'count' (arms half up), 'cheer' (waving), 'still' (sitting)
  const family = (S, T, mode = 'cheer', faces = null) => {
    const wave = (ph, amp = 0.25) => amp * Math.sin(T * 7 + ph);
    const { grandma: gm, mom, dad } = S;
    if (mode === 'cheer') {
      S.sitCouch(mom, 'mom', { armL: [-2.7 + wave(0), 0, 0.35], armR: [-2.7 + wave(1), 0, -0.35], head: [-0.1, 0, 0.05 * Math.sin(T * 5)] });
      S.sitCouch(dad, 'dad', { armL: [-1.0, 0, 0.1], armR: [-2.8 + wave(2), 0, -0.3], head: [-0.15, 0, 0] });
      S.sitCouch(gm, 'grandma', { armL: [-1.45, 0, 0.55 + 0.12 * Math.sin(T * 12)], armR: [-1.45, 0, -0.55 - 0.12 * Math.sin(T * 12)] });
      mom.setFace(faces?.mom ?? 'happy'); dad.setFace(faces?.dad ?? 'laugh'); gm.setFace(faces?.gm ?? 'sweet');
    } else if (mode === 'count') {
      const nod = 0.06 * Math.sin(T * 6.3);
      S.sitCouch(mom, 'mom', { armL: [-1.6, 0, 0.3], armR: [-1.6, 0, -0.3], head: [nod, 0, 0] });
      S.sitCouch(dad, 'dad', { armL: [-1.1, 0, 0.1], armR: [-1.9, 0, -0.2], head: [nod, 0, 0] });
      S.sitCouch(gm, 'grandma', { armL: [-1.2, 0, 0.4], armR: [-1.2, 0, -0.4], head: [nod, 0, 0] });
      mom.setFace(faces?.mom ?? 'happy'); dad.setFace(faces?.dad ?? 'happy'); gm.setFace(faces?.gm ?? 'smile');
    } else {
      S.sitCouch(mom, 'mom'); S.sitCouch(dad, 'dad'); S.sitCouch(gm, 'grandma');
      mom.setFace('smile'); dad.setFace('smile'); gm.setFace('smile');
    }
  };
  const roomBase = (S, T, mode, { frozen = false, day = false } = {}) => {
    const F = FW(T);
    S.reset(mode, frozen ? FREEZE : T, { F, day });
    S.confAt(CONF(T), Math.min(CONF(T), SF));
    S.setClock(12, 0, 0);
  };
  // Max frozen for good: hand over his mouth, horn held up at his chest
  const maxStill = (S, dusty = false, face = 'stare') => {
    const m = S.maxFrozen({ armL: [-0.25, 0, 0.15], armR: [-1.15, 0, -0.35], head: [0.04, 0, 0] });
    m.setFace(face); S.setDust(dusty); S.webs.visible = dusty;
    return m;
  };
  const GT = [2.4, 0, 18.2];
  const GB = [2.2, 0, 18.2];                // the girl beside Max
  const frontFill = (S) => { S.fill.position.set(3.3, 6.6, 13.6); S.fill.color.set(0xff6a5a); S.fill.intensity = 20; };
  const kidsTV = (S) => {
    const g = S.girl; g.root.visible = true; g.at(GT[0], 0, GT[2], Math.atan2(TVP[0] - GT[0], TVP[2] - GT[2])); g.pose({ armL: [-0.35, 0, 0.25], armR: [-0.35, 0, -0.25] }); g.setFace('scared');
    const m = S.max; m.root.visible = true; m.at(MAXP[0], 0, MAXP[2], RY_TV_MAX); m.pose({ armL: [-0.3, 0, 0.2], armR: [-0.5, 0, -0.25] }); m.setFace('scared');
  };
  const sideFill = (S) => { S.fill.position.set(10.5, 6.5, 15.2); S.fill.color.set(0xff6a5a); S.fill.intensity = 22; };
  const worldPos = (obj, off = [0, 0, 0]) => { obj.updateWorldMatrix(true, false); const v = new THREE.Vector3(...off); obj.localToWorld(v); return [v.x, v.y, v.z]; };

  const shots = [
    // 1. the street at New Year's: fireworks over Grandma's house
    { start: 0, set: 'street', fx: OUT, run(T, t, u, S, C) {
      S.resetNY(T, T + 1.8);
      cam(C, T, u, [-7, 7.5, 64], [-5, 9, 52], [0, 22, -10], [0, 27, -10], 50, 0.02);
    } },
    // 2. "you stop at one"
    { start: ls('l02'), set: 'grandma', fx: PARTY, run(T, t, u, S, C) {
      roomBase(S, T, 'party');
      S.setTV('count', T < w('l02', 3) ? 2 : 1); S.setClock(11, 59, 50);
      cam(C, T, u, [0.3, 5.75, 15.2], [0.1, 5.7, 16.6], TVP, null, 40, 0.01);
    } },
    // 3. everybody does
    { start: w('l02', 4), set: 'grandma', fx: PARTY, run(T, t, u, S, C) {
      roomBase(S, T, 'party'); S.setTV('count', 1); S.setClock(11, 59, 52);
      family(S, T, 'count', { mom: 'happy', dad: 'happy', gm: 'smile' });
      S.sitRug(S.girl, 'girl', 0, { armL: [-2.5, 0, 0.3], armR: [-0.6, 0, -0.2] }); S.girl.setFace('happy');
      S.sitRug(S.max, 'max', 0, { armL: [-1.3, 0, 0.9], armR: [-1.3, 0, -0.9], head: [0, 0.2, 0.08] }); S.max.setFace('smirk'); S.hornHand.visible = false;
      cam(C, T, u, [0.8, 7.4, 23.6], [0.6, 7.1, 22.8], [0.2, 3.6, 10.5], null, 62, 0.02);
    } },
    // 4. my cousin Max said that rule was dumb (and blows his horn)
    { start: ls('l03'), set: 'grandma', fx: PARTY, run(T, t, u, S, C) {
      roomBase(S, T, 'party'); S.setTV('count', 1);
      const blow = smooth(w('l03', 9) - 0.05, w('l03', 9) + 0.2, T) * (1 - smooth(w('l03', 9) + 0.55, w('l03', 9) + 0.8, T));
      S.sitRug(S.girl, 'girl', 0.15); S.girl.setFace('worried');
      const m = S.sitRug(S.max, 'max', -0.15, { armL: [-0.5, 0, 0.25], armR: blow > 0.01 ? [-2.25, 0, 0.5] : [-0.7, 0, -0.2], head: [-0.05, 0.15 * Math.sin(T * 1.3), 0.06] });
      S.hornHand.visible = false; S.hornMouth.visible = blow > 0.01; S.hornMouth.set(blow);
      m.setFace(blow > 0.01 ? 'sleep' : T > w('l03', 6) ? 'dare' : 'smirk');
      cam(C, T, u, [1.0, 3.75, 21.6], [1.3, 3.55, 20.4], [1.4, 3.0, 15.4], null, 36, 0.012);
    } },
    // 5. when the clock hit midnight
    { start: ls('l04'), set: 'grandma', fx: PARTY, run(T, t, u, S, C) {
      roomBase(S, T, 'party');
      if (T < MID) { const s = 60 - 2 * (MID - T); S.setClock(11, 59, Math.floor(s)); S.setTV('count', 1); }
      else { S.setClock(12, 0, Math.floor(2 * (T - MID))); S.setTV('hny'); }
      cam(C, T, u, [0.2, 9.4, 15.4], [0.1, 9.8, 16.8], [0, 9.6, 25.8], [0, 10.1, 25.8], 30, 0.01);
    } },
    // 6. ...he yelled it: Max on his feet by the TV, arms going up
    { start: w('l04', 6), set: 'grandma', fx: PARTY, run(T, t, u, S, C) {
      roomBase(S, T, 'party'); S.setTV('hny');
      const up = ease((T - THROW) / 0.5);
      const m = S.max; m.root.visible = true; m.at(MAXP[0], 0, MAXP[2], MAX_RY);
      m.pose({ armL: [lerp(-0.2, -2.9, up), 0, 0.3], armR: [lerp(-0.2, -2.9, up), 0, -0.3], lean: -0.1 * up, head: [-0.12 * up, 0, 0], bob: 0.12 * Math.max(0, Math.sin((T - THROW) * 9)) * (1 - up) });
      S.hornHand.rotation.x = Math.PI / 2; m.setFace('dare');
      cam(C, T, u, [2.2, 5.3, 12.4], [2.5, 5.1, 13.4], [4.3, 4.6, 19.4], [4.4, 4.7, 19.4], 42, 0.02);
    } },
    // 7. "Zero!" ...and everything stops
    { start: ls('l05'), set: 'grandma', fx: PARTY, run(T, t, u, S, C, fx) {
      const fr = T >= FREEZE;
      roomBase(S, T, 'party', { frozen: fr }); S.setTV('hny');
      const m = S.max; m.root.visible = true; m.at(MAXP[0], 0, MAXP[2], MAX_RY);
      const drop = fr ? ease((T - FREEZE - 0.15) / 0.5) : 0;
      m.pose({ armL: [lerp(-2.9, -0.4, drop), 0, 0.3], armR: [lerp(-2.9, -0.5, drop), 0, -0.3], lean: lerp(-0.18, 0.05, drop), head: [lerp(-0.22, 0.05, drop), 0.25 * drop * Math.sin((T - FREEZE) * 3), 0] });
      S.hornHand.rotation.x = Math.PI / 2 * (1 - drop);
      m.setFace(T < FREEZE + 0.2 ? 'yell' : 'shock');
      fx.flash = 0.55 * clamp(1 - (T - ZERO) / 0.35);
      if (fr) { const k = smooth(FREEZE, FREEZE + 0.35, T); fx.sat = lerp(PARTY.sat, FROZEN.sat, k); fx.vignette = lerp(PARTY.vignette, FROZEN.vignette, k); }
      const sh = kick(T, ZERO, 0.12, 0.6);
      cam(C, T, u, [3.0 + sh, 2.7, 15.3], [3.2, 2.9, 16.2], [4.5, 4.7, 19.4], [4.5, 4.5, 19.4], 42, 0.03);
    } },
    // 8. the fireworks stopped
    { start: ls('l06'), set: 'street', fx: OUTF, run(T, t, u, S, C) {
      S.resetNY(T, 30, { snowT: FREEZE });
      cam(C, T, u, [-4, 9, 42], [1, 10.5, 36], [0, 40, -40], [1.5, 42, -40], 50, 0.0);
    } },
    // 9. right in the sky
    { start: w('l06', 3), set: 'street', fx: OUTF, run(T, t, u, S, C) {
      S.resetNY(T, 30, { snowT: FREEZE, sizeK: 0.32 });
      cam(C, T, u, [-6, 38, -18], [0, 42, -24], [-4, 53, -62], [-1, 54, -62], 52, 0.0);
    } },
    // 10. everyone froze, mid-cheer
    { start: ls('l07'), set: 'grandma', fx: FROZEN, run(T, t, u, S, C) {
      roomBase(S, T, 'party', { frozen: true }); S.setTV('hny');
      family(S, FREEZE, 'cheer');
      cam(C, T, u, [-4.2, 5.9, 19.6], [2.4, 5.7, 19.0], [-1.8, 4.9, 9.6], [1.6, 4.9, 9.6], 50, 0.0, (v) => v);
    } },
    // 11. everyone except me and Max
    { start: w('l07', 3), set: 'grandma', fx: FROZEN, run(T, t, u, S, C) {
      roomBase(S, T, 'party', { frozen: true }); S.setTV('hny');
      family(S, FREEZE, 'cheer');
      const g = S.girl; g.root.visible = true; g.at(GB[0], 0, GB[2], -3.05 + 0.35 * Math.sin(T * 0.9));
      g.pose({ head: [0.05, 0.5 * Math.sin(T * 1.7), 0], armL: [-0.4, 0, 0.3], armR: [-0.4, 0, -0.3] }); g.setFace('scared');
      const m = S.max; m.root.visible = true; m.at(MAXP[0], 0, MAXP[2], MAX_RY + 0.2);
      const look = T > w('l07', 7) ? 0.6 : 0.5 * Math.sin(T * 1.3 + 1);
      m.pose({ head: [0.05, look, 0], armL: [-0.3, 0, 0.2], armR: [-0.6, 0, -0.25] }); m.setFace(T > w('l07', 7) ? 'scared' : 'shock');
      cam(C, T, u, [1.8, 5.6, 11.2], [1.9, 5.4, 12.0], [3.4, 4.3, 18.8], null, 56, 0.02);
    } },
    // 12. then the TV started counting again
    { start: ls('l08'), set: 'grandma', fx: { ...FROZEN, sat: 0.3 }, run(T, t, u, S, C, fx) {
      const on = T > w('l08', 4);
      const dark = on && !(Math.sin(T * 40) > 0.3 && T < w('l08', 4) + 0.35);
      roomBase(S, T, dark ? 'dark' : 'party', { frozen: true });
      if (!on) S.setTV('static', Math.floor(T * 12) % 4, 0.9); else S.setTV('red', '', 0.9);
      if (dark) { const k = smooth(w('l08', 4), w('l08', 4) + 0.6, T); fx.sat = lerp(0.3, 0.9, k); fx.exposure = lerp(FROZEN.exposure, DARK.exposure, k); fx.vignette = DARK.vignette; }
      kidsTV(S);
      cam(C, T, u, [5.0, 7.4, 12.4], [4.7, 7.2, 13.2], [1.0, 5.0, 24.4], null, 44, 0.015);
    } },
    // 13. Ten.
    { start: w('l09', 0), set: 'grandma', fx: DARK, run(T, t, u, S, C) {
      roomBase(S, T, 'dark', { frozen: true }); S.setTV('red', 10);
      cam(C, T, u, [0.0, 5.65, 15.0], [0.0, 5.65, 16.4], TVP, null, 40, 0.01);
    } },
    // 14. Nine. (their faces in the red light)
    { start: w('l09', 1), set: 'grandma', fx: DARK, run(T, t, u, S, C) {
      roomBase(S, T, 'dark', { frozen: true }); S.setTV('red', 9);
      kidsTV(S);
      cam(C, T, u, [1.6, 4.8, 22.9], [1.7, 4.7, 22.6], [2.9, 4.3, 18.6], null, 44, 0.012);
    } },
    // 15. Eight.
    { start: w('l09', 2), set: 'grandma', fx: DARK, run(T, t, u, S, C) {
      roomBase(S, T, 'dark', { frozen: true }); S.setTV('red', 8);
      cam(C, T, u, [0.4, 5.7, 17.4], [0.1, 5.65, 19.2], TVP, null, 40, 0.012, ease, 0.06);
    } },
    // 16. Max whispered, "don't say it this time"
    { start: ls('l10'), set: 'grandma', fx: DARK, run(T, t, u, S, C) {
      roomBase(S, T, 'dark', { frozen: true }); S.setTV('red', 7); frontFill(S);
      const g = S.girl; g.root.visible = true; g.at(GB[0], 0, GB[2], -3.0); g.pose({ armL: [-0.5, 0, 0.3], armR: [-0.5, 0, -0.3], head: [0.05, 0.15, 0] }); g.setFace('scared');
      const lean = ease((T - ls('l10')) / 0.6);
      const m = S.max; m.root.visible = true; m.at(MAXP[0], 0, MAXP[2], lerp(MAX_RY, -2.1, lean));
      m.pose({ lean: 0.2 * lean, head: [0.1 * lean, 0.2 * lean, 0.12 * lean], armL: [-0.4, 0, 0.2], armR: [-1.0, 0, -0.3] }); m.setFace('hush');
      cam(C, T, u, [3.3, 5.4, 10.6], [3.3, 5.3, 11.4], [3.4, 4.3, 18.8], null, 54, 0.012);
    } },
    // 17. so we stopped at... (3, 2, 1)
    { start: ls('l11'), set: 'grandma', fx: DARK, run(T, t, u, S, C) {
      roomBase(S, T, 'dark', { frozen: true });
      S.setTV('red', T < w('l11', 2) ? 3 : T < w('l11', 2) + 0.36 ? 2 : 1);
      cam(C, T, u, [0.0, 5.65, 16.2], [0.0, 5.65, 17.2], TVP, null, 40, 0.01);
    } },
    // 18. ...one. (hands over my mouth; Max holds his breath)
    { start: w('l11', 4), set: 'grandma', fx: DARK, run(T, t, u, S, C) {
      roomBase(S, T, 'dark', { frozen: true }); S.setTV('red', 1); frontFill(S);
      const g = S.girl; g.root.visible = true; g.at(GB[0], 0, GB[2], -3.0); g.pose({ armL: MOUTH_L, armR: MOUTH_R, head: [0.08, 0, 0] }); g.setFace('shut');
      maxStill(S, false, 'stare');
      cam(C, T, u, [3.3, 5.3, 11.0], [3.3, 5.2, 11.7], [3.4, 4.3, 18.8], null, 52, 0.01);
    } },
    // 19. the fireworks went off
    { start: ls('l12'), set: 'street', fx: OUT, run(T, t, u, S, C) {
      S.resetNY(T, FW(T));
      cam(C, T, u, [4, 8, 46], [2, 9.5, 40], [0, 36, -40], [0, 40, -40], 52, 0.02);
    } },
    // 20. and everyone cheered, like nothing happened
    { start: w('l12', 4), set: 'grandma', fx: PARTY, run(T, t, u, S, C) {
      roomBase(S, T, 'party'); S.setTV('hny'); S.setClock(12, 0, 5);
      family(S, T, 'cheer');
      cam(C, T, u, [0.8, 7.4, 23.6], [0.4, 7.0, 22.6], [0.2, 3.8, 10.5], null, 62, 0.02);
    } },
    // 21. except Max
    { start: ls('l13'), set: 'grandma', fx: { ...PARTY, sat: 0.85, vignette: 0.62 }, run(T, t, u, S, C) {
      roomBase(S, T, 'party'); S.setTV('hny'); S.setClock(12, 0, 8);
      maxStill(S, false, 'stare');
      cam(C, T, u, [1.4, 5.0, 11.6], [2.6, 4.6, 13.8], [4.3, 4.1, 19.4], [4.4, 4.0, 19.4], 40, 0.008);
    } },
    // 22. Max was still frozen (I wave in front of his face)
    { start: ls('l14'), set: 'grandma', fx: { ...PARTY, sat: 0.85, vignette: 0.62 }, run(T, t, u, S, C) {
      roomBase(S, T, 'party'); S.setTV('hny');
      maxStill(S, false, 'stare');
      const G3 = [6.4, 0, 18.0];
      const g = S.girl; g.root.visible = true; g.at(G3[0], 0, G3[2], Math.atan2(MAXP[0] - G3[0], MAXP[2] - G3[2]));
      g.pose({ armL: [-1.75 + 0.12 * Math.sin(T * 11), 0, 0.35 + 0.35 * Math.sin(T * 11)], armR: [-0.3, 0, -0.25], head: [0.05, -0.55, -0.06] }); g.setFace('scared');
      cam(C, T, u, [3.1, 5.4, 12.2], [3.3, 5.3, 13.0], [5.0, 4.4, 18.9], null, 50, 0.01);
    } },
    // 23. he's still standing in Grandma's living room (Grandma dusts him)
    { start: ls('l15'), set: 'grandma', fx: DAY, run(T, t, u, S, C) {
      S.reset('day', T, { day: true }); S.setTV('off'); S.setClock(3, 20, Math.floor(T) % 60);
      S.confAt(SF + 30, SF, true);
      maxStill(S, true, 'stare');
      for (const c of [S.girl, S.mom, S.dad, S.grandma]) if (c.hat) c.hat.visible = false;
      const gm = S.grandma; gm.root.visible = true; gm.at(MAXP[0] + 2.3, 0, MAXP[2] - 0.6, -1.25);
      gm.pose({ armR: [-2.1 + 0.18 * Math.sin(T * 9), 0, 0.15 + 0.15 * Math.sin(T * 4.5)], armL: [-0.3, 0, 0.15], head: [-0.1, 0, 0] }); gm.setFace('sweet');
      S.duster.visible = true;
      cam(C, T, u, [-1.6, 6.2, 11.0], [-0.9, 5.9, 12.2], [4.6, 4.3, 19.2], null, 44, 0.01);
    } },
    // 24. holding his party horn
    { start: w('l15', 7), set: 'grandma', fx: DAY, run(T, t, u, S, C) {
      S.reset('day', T, { day: true }); S.setTV('off');
      S.confAt(SF + 30, SF, true);
      maxStill(S, true, 'stare');
      const hp = worldPos(S.hornHand, [0, 0, 0.7]);
      const side = [-FACE_F[1], FACE_F[0]];
      cam(C, T, u, [hp[0] + FACE_F[0] * 4.4 + side[0] * 1.2, hp[1] + 1.0, hp[2] + FACE_F[1] * 4.4 + side[1] * 1.2],
        [hp[0] + FACE_F[0] * 3.7 + side[0] * 1.0, hp[1] + 0.9, hp[2] + FACE_F[1] * 3.7 + side[1] * 1.0], [hp[0], hp[1] + 0.55, hp[2]], null, 38, 0.008);
    } },
    // 25. every year, we count down right next to him
    { start: ls('l16'), set: 'grandma', fx: PARTY, run(T, t, u, S, C) {
      S.reset('party', T, { F: 10 + T }); S.setClock(11, 59, 50 + Math.floor(T - ls('l16')));
      S.confAt(SF + 30, SF, true);
      S.setTV('count', T < w('l16', 3) ? 7 : T < w('l16', 6) ? 6 : 5);
      family(S, T, 'count');
      S.sitRug(S.girl, 'girl', 0); S.girl.setFace('worried');
      maxStill(S, true, 'stare');
      cam(C, T, u, [0.9, 9.6, 2.6], [1.1, 9.2, 3.8], [2.3, 4.6, 21], null, 48, 0.01);
    } },
    // 26. and every year, when we get to one
    { start: ls('l17'), set: 'grandma', fx: { ...PARTY, vignette: 0.6 }, run(T, t, u, S, C) {
      S.reset('party', T, { F: 10 + T }); S.setClock(11, 59, 57);
      S.confAt(SF + 30, SF, true);
      S.setTV('count', T < w('l17', 3) ? 3 : T < w('l17', 7) - 0.06 ? 2 : 1);
      maxStill(S, true, 'stare');
      cam(C, T, u, [0.6, 5.6, 9.6], [0.8, 5.5, 10.6], [2.3, 4.7, 21], null, 50, 0.01);
    } },
    // 27. his eyes move
    { start: w('l17', 8) - 0.08, set: 'grandma', fx: { ...PARTY, vignette: 0.75, sat: 0.9 }, run(T, t, u, S, C, fx) {
      S.reset('party', T, { F: 10 + T }); S.setTV('count', 1); S.setClock(11, 59, 59);
      S.confAt(SF + 30, SF, true);
      const k = smooth(w('l17', 10) - 0.05, w('l17', 10) + 0.3, T);
      const px = Math.round(lerp(16, 0, k) / 2) * 2, py = Math.round(lerp(-6, 4, k) / 2) * 2;
      maxStill(S, true, `stare@${px},${py}`);
      const hp = worldPos(S.max.head, [0, 0.62, 0]);
      cam(C, T, u, [hp[0] + FACE_F[0] * 3.4, hp[1] + 0.25, hp[2] + FACE_F[1] * 3.4], [hp[0] + FACE_F[0] * 2.4, hp[1] + 0.2, hp[2] + FACE_F[1] * 2.4],
        [hp[0], hp[1] + 0.12, hp[2]], null, 34, 0.004, (v) => v);
      fx.fade = smooth(D - 1.3, D - 0.2, T);
    } },
  ];
  // drop confetti that would sit right in front of the lens
  const wrapped = shots.map((sh) => ({ ...sh, run(T, t, u, S, C, fx) { sh.run(T, t, u, S, C, fx); if (S.confLast) S.confAt(...S.confLast, C.position); } }));
  return { shots: wrapped };
}
