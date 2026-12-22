// Shot list for "The Second Plate".
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import * as SETS from '/src/sets.js';
import { makeLiving, makeOutside, TABLE, LAND_Y, TREE, GIFT, GIFT_RY, roofY, CHIM } from './sets.js';

export { captionStyle, style } from '/src/restyle.js';
export const makers = {
  living: () => makeLiving(),
  outside: () => makeOutside(),
  bedroom: () => SETS.makeBedroom(),
};

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s;
  const le = (id) => line(id).e;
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
  const show = (c) => { c.root.visible = true; return c; };

  const EVE = { exposure: 1.05, bloom: [0.4, 0.5, 0.85], vignette: 0.5, sat: 1.08 };
  const NIGHT = { exposure: 1.7, bloom: [0.55, 0.5, 0.78], vignette: 0.72, sat: 0.9 };
  const OUT = { exposure: 1.15, bloom: [0.55, 0.5, 0.8], vignette: 0.55, sat: 1.0 };
  const MORN = { exposure: 1.0, bloom: [0.25, 0.5, 0.9], vignette: 0.42, sat: 1.0 };

  const TX = TABLE[0], TY = TABLE[1], TZ = TABLE[2];
  const P2 = [TX + 1.05, TY, TZ - 0.2];                 // where the second plate sits
  const THING = [-5.2, 0, 22.0];                       // crouched by the tree
  const RY_TABLE = Math.atan2(P2[0] - THING[0], P2[2] - THING[2]);
  const GIRL_L = [12.3, LAND_Y, 21.6];                 // the girl at the rail
  const EYE = [9.2, LAND_Y + 4.3, 21.6];             // her eyes (POV camera)
  const ROOFP = [2.2, 0, -5.0];                        // where it lands
  const thingOutside = (S) => { const t = S.thing; t.root.visible = true; return t; };

  // the girl kneeling at the rail, looking down
  const girlRail = (S, face, p = {}) => {
    const g = show(S.girl); g.at(GIRL_L[0], LAND_Y - 1.35, GIRL_L[2], -Math.PI / 2);
    g.pose({ sit: true, lean: 0.25, head: [0.35, 0, 0], armL: [-1.5, 0, 0.3], armR: [-1.5, 0, -0.3], ...p }); g.setFace(face); return g;
  };
  // the thing crouched by the tree
  const thingTree = (S, ry, p = {}) => {
    const t = S.thing; t.root.visible = true; t.at(THING[0], 0, THING[2], ry);
    t.pose({ crouch: 0.85, lean: 0.55, neck: 0.1, ...p }); return t;
  };

  const shots = [
    // 1. the house on Christmas Eve, snowing
    { start: 0, set: 'outside', fx: OUT, run(T, t, u, S, C) {
      S.reset(T);
      cam(C, T, u, [-7, 7.5, 64], [-5, 8.5, 50], [0, 12.5, -6], [0, 13, -6], 46, 0.02);
    } },
    // 2. ...two plates of cookies
    { start: w('l01', 9), set: 'living', fx: EVE, run(T, t, u, S, C) {
      S.reset('eve', T); S.plate2.visible = true; S.card2.visible = true; S.doily.visible = false;
      cam(C, T, u, [TX - 0.8, 8.6, TZ - 7.6], [TX - 0.3, 8.0, TZ - 6.8], [TX, TY + 0.1, TZ - 0.3], null, 42, 0.01);
    } },
    // 3. one for Santa
    { start: ls('l02'), set: 'living', fx: EVE, run(T, t, u, S, C) {
      S.reset('eve', T); S.plate2.visible = true; S.card2.visible = true; S.doily.visible = false;
      cam(C, T, u, [TX - 1.05, 4.3, TZ - 4.6], [TX - 1.05, 4.15, TZ - 4.0], [TX - 1.05, TY + 0.3, TZ - 0.6], null, 38, 0.008);
    } },
    // 4. and one for the thing that follows him
    { start: w('l02', 3), set: 'living', fx: { ...EVE, vignette: 0.7 }, run(T, t, u, S, C) {
      S.reset('eve', T); S.plate2.visible = true; S.card2.visible = true; S.doily.visible = false;
      S.lampL.intensity = 12;
      cam(C, T, u, [TX + 1.05, 4.3, TZ - 4.8], [TX + 1.05, 4.15, TZ - 4.1], [TX + 1.05, TY + 0.3, TZ - 0.6], null, 40, 0.008);
    } },
    // 5. the sleigh crosses the moon... and something follows it
    { start: w('l02', 8), set: 'outside', fx: OUT, run(T, t, u, S, C) {
      S.reset(T);
      const cp = [10, 4, 40];
      cam(C, T, u, cp, null, [S.moonDisc.position.x, S.moonDisc.position.y, S.moonDisc.position.z], null, 16, 0.0);
      const mp = S.moonDisc.position, dir = new THREE.Vector3(mp.x - cp[0], mp.y - cp[1], mp.z - cp[2]).normalize();
      const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
      const up = new THREE.Vector3().crossVectors(right, dir);
      const base = new THREE.Vector3(...cp).addScaledVector(dir, 150);
      const s = lerp(-15, 9, (T - w('l02', 8)) / (ls('l03') - w('l02', 8)));
      S.sleigh.visible = true; S.sleigh.scale.setScalar(0.24); S.sleigh.quaternion.copy(C.quaternion);
      S.sleigh.position.copy(base).addScaledVector(right, s - 1).addScaledVector(up, 1.6 + 0.06 * s);
      const th = thingOutside(S);
      th.root.position.copy(base).addScaledVector(right, s - 9.5).addScaledVector(up, 1.2 + 0.06 * (s - 9.5) + 0.25 * Math.sin(T * 6));
      th.root.quaternion.copy(C.quaternion); th.root.rotateY(Math.PI / 2); th.root.rotateZ(-0.15);
      th.root.scale.setScalar(0.42);
      th.pose({ crouch: 0.35, lean: 1.15, neck: -0.6, armL: { t: [-0.8, 3.0, 4.2], pole: [-1, 0, -1] }, armR: { t: [0.8, 3.4, 4.0], pole: [1, 0, -1] } });
    } },
    // 6. this year, Dad said that was silly
    { start: ls('l03'), set: 'living', fx: EVE, run(T, t, u, S, C) {
      S.reset('eve', T);
      const d = show(S.dad); d.at(TX + 1.5, 0, TZ - 3.0, Math.PI - 0.45);
      const lift = smooth(ls('l03'), ls('l03') + 0.5, T);
      d.pose({ armR: [-1.2 * lift, 0, -0.1], armL: [-0.2, 0, 0.3], head: [0, 0, 0.1 * Math.sin(T * 9) * smooth(w('l03', 5), w('l03', 6), T)] });
      d.setFace(T > w('l03', 5) ? 'laugh' : 'smile');
      S.plate2.visible = true; d.shR.add(S.plate2); S.plate2.position.set(0, -2.05, 0.35); S.plate2.rotation.set(1.2 * lift, 0, 0);
      if (lift < 0.05) { S.scene.add(S.plate2); S.plate2.position.set(...P2); S.plate2.rotation.set(0, 0, 0); }
      const g = show(S.girl); g.at(TX - 1.9, 0, TZ - 4.2, Math.PI - 0.7); g.pose({ head: [-0.1, 0.25, 0] }); g.setFace('worried');
      cam(C, T, u, [TX - 0.2, 6.2, 1.2], [TX + 0.1, 6.0, 2.0], [TX - 0.2, 4.4, TZ - 3.4], null, 50, 0.01);
    } },
    // 7. so we only left one (the lamp goes off)
    { start: ls('l04'), set: 'living', fx: EVE, run(T, t, u, S, C, fx) {
      const off = T > le('l04') - 0.05;
      S.reset(off ? 'night' : 'eve', T);
      if (off) Object.assign(fx, NIGHT);
      cam(C, T, u, [TX + 0.1, 6.4, TZ - 6.6], [TX, 6.0, TZ - 6.0], [TX, TY + 0.1, TZ - 0.2], null, 40, 0.008);
    } },
    // 8. at midnight (awake in bed)
    { start: ls('l05'), set: 'bedroom', fx: { ...NIGHT, exposure: 1.3 }, run(T, t, u, S, C) {
      for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.rotation.set(0, 0, 0); }
      S.hourHand.rotation.z = 0; S.minHand.rotation.z = 0; S.secHand.rotation.z = -Math.floor(t + 58) * (Math.PI / 30);
      const g = show(S.chars.girl); g.at(S.bx, 3.3, 7.4, 0).pose({ head: [0, 0.25 * smooth(w('l05', 3), w('l05', 4), T), 0] });
      g.root.rotation.set(-Math.PI / 2, 0, 0); g.setFace(T < w('l05', 3) ? 'worried' : 'scared');
      S.blanket.position.set(S.bx, 3.5, 7.2);
      cam(C, T, u, [S.bx + 1.2, 10.2, 7.8], [S.bx + 1.0, 9.6, 7.2], [S.bx, 3.6, 3.7], [S.bx, 3.6, 3.5], 36, 0.008);
    } },
    // 9. sleigh bells on the roof
    { start: w('l05', 4), set: 'outside', fx: OUT, run(T, t, u, S, C) {
      S.reset(T);
      const k = (T - w('l05', 4)) / (ls('l06') - w('l05', 4));
      const cp = [10, 4, 40], mp = S.moonDisc.position;
      cam(C, T, u, cp, [10.4, 4.2, 39.4], [mp.x * 0.35, mp.y * 0.3, mp.z * 0.35], null, 36, 0.008);
      const dir = new THREE.Vector3(mp.x - cp[0], mp.y - cp[1], mp.z - cp[2]).normalize();
      const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
      const up = new THREE.Vector3().crossVectors(right, dir);
      const base = new THREE.Vector3(...cp).addScaledVector(dir, 150);
      S.sleigh.visible = true; S.sleigh.scale.setScalar(0.65); S.sleigh.quaternion.copy(C.quaternion);
      S.sleigh.position.copy(base).addScaledVector(right, lerp(-30, 30, k)).addScaledVector(up, -1.5 + 3 * Math.sin(k * 3));
    } },
    // 10. then the bells stopped
    { start: ls('l06'), set: 'outside', fx: OUT, run(T, t, u, S, C) {
      S.reset(T);
      cam(C, T, u, [-20, 8, 36], [-19, 8.6, 33], [2, 19, -6], null, 42, 0.008);
    } },
    // 11. and something else landed
    { start: ls('l07'), set: 'outside', fx: OUT, run(T, t, u, S, C) {
      S.reset(T);
      const tl = w('l07', 3), y0 = roofY(ROOFP[0]);
      const th = thingOutside(S); th.root.scale.setScalar(1);
      const fall = clamp((T - (tl - 0.28)) / 0.28);
      th.root.visible = T > tl - 0.3;
      th.at(ROOFP[0], y0 + (1 - fall * fall) * 26, ROOFP[2], 0.3);
      const land = T - tl;
      const c = land < 0 ? 0.2 : land < 0.25 ? 1 : lerp(1, 0.55, smooth(0.25, 1.2, land));
      th.pose({ crouch: c, lean: 0.4 + 0.4 * c, neck: -0.2, head: [-0.2, 0, 0] });
      th.setFace('blank', 1.6);
      S.burst(clamp(land / 0.9), [ROOFP[0], y0, ROOFP[2]]);
      const sh = kick(T, tl, 0.5, 0.4);
      cam(C, T, u, [-3, 31 + sh, 13], [-2.6, 30.6 + sh, 12.2], [2.2, 22.5, -5], null, 48, 0.008);
    } },
    // 12. heavy.
    { start: ls('l08'), set: 'outside', fx: OUT, run(T, t, u, S, C) {
      S.reset(T);
      const y0 = roofY(ROOFP[0]);
      const th = thingOutside(S); th.root.scale.setScalar(1);
      const step = smooth(w('l08', 0) - 0.15, w('l08', 0) + 0.12, T);
      th.at(ROOFP[0] + 1.0 * step, y0, ROOFP[2] + 0.6, 0.35);
      th.pose({ crouch: 0.25, lean: 0.35, walk: Math.PI / 2 * (1 - step), walkAmp: 0.5, neck: 0.3, head: [0.35, 0, 0] });
      th.setFace('blank', 1.7);
      const sh = kick(T, w('l08', 0) + 0.08, 0.35, 0.35);
      cam(C, T, u, [ROOFP[0] + 7.5, y0 + 10.5 + sh, ROOFP[2] + 10.5], [ROOFP[0] + 7.0, y0 + 10.0 + sh, ROOFP[2] + 9.8], [ROOFP[0] + 1.0, y0 + 4.8, ROOFP[2] + 0.6], null, 48, 0.01);
      S.burst(clamp((T - w('l08', 0) - 0.05) / 0.7), [ROOFP[0] + 1.4, y0, ROOFP[2] + 1.0]);
    } },
    // 13. slow. (down the chimney)
    { start: w('l08', 1), set: 'outside', fx: OUT, run(T, t, u, S, C) {
      S.reset(T);
      const th = thingOutside(S); th.root.scale.setScalar(1);
      const k = smooth(w('l08', 1) + 0.1, ls('l09') - 0.05, T);
      th.at(CHIM[0], S.chimTop - 0.2 - k * 11, CHIM[1], -0.4);
      const rim = S.chimTop + 0.15, a = -0.4, cx = (dx, dz) => [CHIM[0] + dx * Math.cos(a) + dz * Math.sin(a), rim, CHIM[1] - dx * Math.sin(a) + dz * Math.cos(a)];
      th.pose({ crouch: 0, lean: 0.05, neck: 0.25, head: [0.3, 0, 0], armLW: cx(-1.25, 0.6), armRW: cx(1.25, 0.6), poleL: [-1, 1, 0], poleR: [1, 1, 0], curlL: 1.0, curlR: 1.0 });
      cam(C, T, u, [16, 30, 8], [15.5, 29.6, 7.2], [CHIM[0], S.chimTop + 3, CHIM[1]], [CHIM[0], S.chimTop + 2, CHIM[1]], 40, 0.006);
    } },
    // 14. I crept to the top of the stairs
    { start: ls('l09'), set: 'living', fx: NIGHT, run(T, t, u, S, C) {
      S.reset('night', T);
      const k = clamp((T - ls('l09')) / 1.3);
      if (k < 1) {
        const g = show(S.girl);
        g.at(lerp(15.2, GIRL_L[0], k), LAND_Y, lerp(27.0, GIRL_L[2], k), Math.atan2(GIRL_L[0] - 15.2, GIRL_L[2] - 27.0));
        g.pose({ walk: T * 6, walkAmp: 0.35, lean: 0.2, armL: [-0.6, 0, 0.2], armR: [-0.6, 0, -0.2] }); g.setFace('scared');
      } else girlRail(S, 'scared', { lean: 0.25 * smooth(0, 1, (T - ls('l09') - 1.3) / 0.4) });
      cam(C, T, u, [-0.5, 8.5, 9.5], [0.5, 9.2, 10.5], [12.4, LAND_Y + 3, 23], null, 40, 0.01);
    } },
    // 15. something was crouched by the tree (her view through the rail)
    { start: ls('l10'), set: 'living', fx: NIGHT, run(T, t, u, S, C) {
      S.reset('night', T);
      thingTree(S, RY_TABLE).setFace('blank', 1.5);
      cam(C, T, u, [EYE[0] + 0.3, EYE[1], EYE[2]], [EYE[0] - 0.3, EYE[1] - 0.1, EYE[2]], [THING[0] - 0.4, 4.2, THING[2] - 0.2], null, lerp(40, 34, u), 0.012);
    } },
    // 16. ...staring at the table
    { start: w('l10', 6), set: 'living', fx: NIGHT, run(T, t, u, S, C) {
      S.reset('night', T);
      thingTree(S, RY_TABLE, { head: [0.25, 0, 0] }).setFace('blank', 1.5);
      cam(C, T, u, [P2[0] - 0.2, TY + 1.0, P2[2] + 0.2], [P2[0] - 0.4, TY + 1.1, P2[2] + 0.6], [-4.4, 5.6, 20.4], null, 44, 0.008);
    } },
    // 17. at the spot where the second plate should have been
    { start: ls('l11'), set: 'living', fx: NIGHT, run(T, t, u, S, C) {
      S.reset('night', T);
      const th = thingTree(S, RY_TABLE, { head: [0.35, 0, 0] });
      const r = smooth(w('l11', 2), w('l11', 5), T), tap = Math.max(0, Math.sin((T - w('l11', 6)) * 9)) * 0.12 * smooth(w('l11', 6), w('l11', 6) + 0.2, T);
      th.pose({ crouch: 0.85, lean: 0.75, neck: 0.1, head: [0.35, 0, 0], armRW: [lerp(THING[0] + 2.0, P2[0] - 0.1, r), lerp(4.2, TY + 0.62 + tap, r), lerp(THING[2] - 2.6, P2[2] + 0.2, r)], poleR: [1, 0.3, 0], curlR: 0.6 });
      cam(C, T, u, [P2[0] + 1.6, TY + 2.4, P2[2] - 3.4], [P2[0] + 1.3, TY + 2.2, P2[2] - 3.0], [P2[0] - 0.2, TY + 0.4, P2[2] + 0.2], null, 40, 0.006);
    } },
    // 18. then it turned...
    { start: ls('l12'), set: 'living', fx: NIGHT, run(T, t, u, S, C) {
      S.reset('night', T);
      const r = smooth(w('l12', 2) - 0.1, w('l12', 4), T);
      thingTree(S, lerp(RY_TABLE, Math.PI / 2 + 0.1, r), { head: [lerp(0.25, -0.35, r), 0, 0], twist: 0 }).setFace('blank', 1.6);
      cam(C, T, u, [4.0, 5.4, 7.6], [3.4, 5.6, 8.6], [-5.2, 4.6, 21.5], [-5.0, 5.0, 21.5], 44, 0.008);
    } },
    // 19. ...and looked right up at me
    { start: w('l12', 4), set: 'living', fx: NIGHT, run(T, t, u, S, C) {
      S.reset('night', T);
      thingTree(S, Math.PI / 2 + 0.1, { head: [-0.4, 0, 0] }).setFace('wide', 1.8);
      cam(C, T, u, [EYE[0], EYE[1], EYE[2]], [EYE[0] - 0.6, EYE[1] - 0.15, EYE[2]], [THING[0] + 0.4, 5.4, THING[2]], null, lerp(26, 18, easeIn(u)), 0.01);
    } },
    // 20. it smiled, and put one finger to its lips
    { start: ls('l13'), set: 'living', fx: NIGHT, run(T, t, u, S, C) {
      S.reset('night', T);
      const f = smooth(w('l13', 3) - 0.1, w('l13', 5), T);
      const th = thingTree(S, Math.PI / 2 + 0.1, { head: [-0.4, 0, 0], armR: { t: [lerp(1.35, 0.9, f), lerp(-0.24, 1.6, f), lerp(1.86, 2.0, f)], pole: [1, -1, 0], curl: 0.35 } });
      th.setShush(f);
      S.fill.position.set(THING[0] + 4, 7.5, THING[2]); S.fill.intensity = 7;
      th.setFace(T < w('l13', 1) ? 'wide' : 'grin', 1.8);
      cam(C, T, u, [EYE[0] - 0.6, EYE[1] - 0.15, EYE[2]], [EYE[0] - 0.8, EYE[1] - 0.2, EYE[2]], [THING[0] + 0.5, 5.25, THING[2]], null, lerp(15, 13, u), 0.008);
    } },
    // 21. (her face)
    { start: le('l13') - 0.15, set: 'living', fx: NIGHT, run(T, t, u, S, C) {
      S.reset('night', T);
      girlRail(S, 'shock', { head: [-0.15, 0, 0], lean: 0.05, armL: [-1.6, 0, 0.25], armR: [-1.6, 0, -0.25] }); S.girl.root.position.y = LAND_Y - 0.8;
      S.fill.position.set(8, LAND_Y + 5, 21.6); S.fill.intensity = 10;
      cam(C, T, u, [5.6, LAND_Y + 4.4, 21.6], [6.2, LAND_Y + 4.4, 21.6], [GIRL_L[0], LAND_Y + 3.7, GIRL_L[2]], null, 34, 0.012);
    } },
    // 22. in the morning
    { start: ls('l14'), set: 'living', fx: MORN, run(T, t, u, S, C) {
      S.reset('morning', T); S.gift.visible = true;
      S.plate1.cookies.forEach((c) => { c.visible = false; }); S.crumbs.forEach((c) => { c.visible = true; }); S.milk1.milk.scale.y = 0.15; S.milk1.milk.position.y = 0.1;
      cam(C, T, u, [4.0, 8.4, 4.0], [3.0, 8.0, 5.2], [-7.5, 3.6, 19.5], null, 50, 0.01);
    } },
    // 23. ...one extra present under the tree
    { start: w('l14', 6), set: 'living', fx: MORN, run(T, t, u, S, C) {
      S.reset('morning', T); S.gift.visible = true;
      const fwd = [Math.sin(GIFT_RY), 0, Math.cos(GIFT_RY)];
      cam(C, T, u, [GIFT[0] + fwd[0] * 9 + 1.5, 4.2, GIFT[1] + fwd[2] * 9], [GIFT[0] + fwd[0] * 7 + 1.2, 3.8, GIFT[1] + fwd[2] * 7], [GIFT[0], 1.4, GIFT[1]], null, 40, 0.008);
    } },
    // 24. it had Dad's name on it
    { start: ls('l15'), set: 'living', fx: MORN, run(T, t, u, S, C) {
      S.reset('morning', T); S.gift.visible = true;
      const tag = new THREE.Vector3(); S.giftTag.getWorldPosition(tag);
      const fwd = [Math.sin(GIFT_RY), 0, Math.cos(GIFT_RY)];
      cam(C, T, u, [tag.x + fwd[0] * 3.2, tag.y + 0.5, tag.z + fwd[2] * 3.2], [tag.x + fwd[0] * 2.6, tag.y + 0.4, tag.z + fwd[2] * 2.6], [tag.x, tag.y, tag.z], null, 30, 0.006);
    } },
    // 25. nobody has opened it
    { start: ls('l16'), set: 'living', fx: MORN, run(T, t, u, S, C) {
      S.reset('morning', T); S.gift.visible = true;
      const m = show(S.mom); m.at(-13.8, 0, 15.6, 0.74).pose({ armL: [-0.5, 0, 0.6], armR: [-0.5, 0, -0.6], head: [0.25, 0, 0] }); m.setFace('worried');
      const g = show(S.girl); g.at(-10.8, 0, 12.8, -0.02).pose({ head: [0.15, 0.7 * smooth(w('l16', 2), w('l16', 3), T), 0] }); g.setFace('scared');
      cam(C, T, u, [1.5, 7.8, 2.6], [0.8, 7.4, 3.4], [-11.0, 3.6, 16.2], null, 44, 0.01);
    } },
    // 26. but at night, it scratches
    { start: ls('l17'), set: 'living', fx: { ...NIGHT, vignette: 0.8 }, run(T, t, u, S, C, fx) {
      S.reset('night', T); S.gift.visible = true;
      const sc = smooth(w('l17', 4) - 0.1, w('l17', 4) + 0.2, T);
      S.scratches.visible = T > w('l17', 4) + 0.15;
      const j = sc * (Math.sin(T * 47) * 0.025 + Math.sin(T * 31) * 0.02) * (0.4 + 0.6 * Math.max(0, Math.sin(T * 3.1)));
      S.gift.rotation.set(j * 0.5, GIFT_RY + j, j * 0.8);
      S.gift.position.y = Math.abs(j) * 1.2;
      const fwd = [Math.sin(GIFT_RY), 0, Math.cos(GIFT_RY)];
      cam(C, T, u, [GIFT[0] + fwd[0] * 7.5 + 0.8, 2.6, GIFT[1] + fwd[2] * 7.5], [GIFT[0] + fwd[0] * 5.2 + 0.6, 2.2, GIFT[1] + fwd[2] * 5.2], [GIFT[0], 1.3, GIFT[1]], null, 40, 0.006);
      fx.fade = smooth(D - 1.1, D - 0.1, T);
    } },
  ];

  shots.sort((a, b) => a.start - b.start);
  return { shots };
}
