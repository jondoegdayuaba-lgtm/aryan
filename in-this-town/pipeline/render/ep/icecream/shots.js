// Shot list for "The Midnight Ice Cream Truck".
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import * as SETS from '/src/sets.js';
import { makeTruckStreet, makeMenuHands } from './sets.js';

export { captionStyle, style } from '/src/restyle.js';
export const makers = {
  truckNight: () => makeTruckStreet(true),
  truckDay: () => makeTruckStreet(false),
  menuHands: () => makeMenuHands(),
  bedroom: () => SETS.makeBedroom(),
};

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s;
  const le = (id) => line(id).e;
  const w = (id, i) => line(id).words[i].s;
  const D = TL.duration;

  const cam = (C, T, u, a, b, la, lb, fov = 45, shake = 0.04, e = ease, roll = 0) => {
    const k = e(u);
    const p = lerpV(a, b, k), l = lerpV(la, lb ?? la, k);
    const s = shake;
    C.position.set(p[0] + noise1(T * 0.9, 1) * s, p[1] + noise1(T * 0.8, 2) * s, p[2] + noise1(T * 0.7, 3) * s);
    C.up.set(0, 1, 0);
    C.lookAt(l[0] + noise1(T * 0.6, 4) * s * 0.6, l[1] + noise1(T * 0.5, 5) * s * 0.6, l[2]);
    if (roll) C.rotateZ(roll);
    C.fov = fov; C.updateProjectionMatrix();
  };
  const kick = (T, times, amp = 0.35, len = 0.25) => {
    let v = 0;
    for (const t of times) { const d = T - t; if (d >= 0 && d < len) v += amp * (1 - d / len) * Math.sin(d * 70); }
    return v;
  };
  const show = (c) => { c.root.visible = true; return c; };

  // per-frame reset of everything the shots animate in the street sets
  const reset = (S, T) => {
    const tr = S.truck;
    tr.T.visible = true; tr.T.position.set(0, 0, -6.4);
    tr.youMat.opacity = 0; tr.scoopTool.visible = false; tr.lid.position.x = 0; tr.lid.scale.x = 1; tr.lid.visible = true;
    tr.label.visible = true; tr.tubs[5].visible = true;
    if (tr.inside) { tr.inside.intensity = 18; tr.inside.color.setHex(0xffd6a0); }
    tr.bulbs.forEach((m, i) => { if (S.night) m.emissiveIntensity = 0.7 + 1.1 * (Math.sin(T * 6 - i * 0.9) > 0 ? 1 : 0.2); });
    S.mail.g.visible = !S.night;
    S.notes.forEach((n) => { n.visible = false; });
    S.puddle.visible = false; S.drips.forEach((d) => { d.visible = false; });
    S.cone.visible = false; S.coins.forEach((c) => { c.visible = false; });
    S.mail.flag.rotation.z = 0;
    if (S.night) { S.truckGlow.intensity = 10; S.kidKey.intensity = 0; S.porchLight.intensity = 45; S.doorFill.intensity = 0; }
    S.hero.normal.pivot.rotation.y = 0;
    S.sun.target.position.set(0, 0, -10); S.sun.position.set(-60, 120, 40);
  };
  const VEND = [-2.5, 2.1, -8.0];
  const vendor = (S, o = {}) => {
    const v = show(S.chars.vendor);
    v.at(VEND[0] + (o.dx || 0), VEND[1] + (o.dy || 0), VEND[2] + (o.dz || 0), Math.PI + (o.ry || 0));
    v.pose({ lean: o.lean || 0, head: o.head || [0, 0, 0], armL: o.armL, armR: o.armR, bob: o.bob || 0 });
    v.setFace(o.face || 'grin');
    return v;
  };
  const notesFrom = (S, T, origin, dir = 1, n = 10, spread = 1) => {
    // dir 1: notes float out of the horn; dir -1: they fly back into it (the music is backwards)
    S.notes.forEach((sp, i) => {
      if (i >= n) return;
      let ph = ((T * 0.55 + i / n) % 1);
      if (dir < 0) ph = 1 - ph;
      sp.visible = true;
      sp.position.set(origin[0] + ph * 6 * spread + Math.sin(i * 2.1 + T) * 0.6, origin[1] + ph * 3.5 + Math.sin(T * 3 + i) * 0.4, origin[2] + Math.cos(i * 1.7) * 2.2 * ph);
      sp.scale.setScalar(0.6 + ph * 0.7);
      sp.material.opacity = Math.sin(ph * Math.PI);
      sp.material.rotation = Math.sin(T * 4 + i) * 0.3;
    });
  };
  const HORN = [3.6 + 0.8, 10.6, -6.4];

  const NIGHT = { exposure: 1.1, bloom: [0.45, 0.5, 0.8], vignette: 0.55, sat: 1.18 };
  const DAY = { exposure: 1.0, bloom: [0.2, 0.4, 0.92], vignette: 0.35, sat: 1.12 };
  const CLOSE = { exposure: 0.98, bloom: [0.35, 0.45, 0.9], vignette: 0.65, sat: 1.15 };

  const LEO_AT = [-3.0, 0.4, -12.2];
  // after he gets the cone Leo turns side-on to the truck (gives the camera room)
  const L2 = [-3.2, 0.4, -12.8], L2RY = 1.2;
  const F2 = [Math.sin(L2RY), Math.cos(L2RY)], R2 = [Math.cos(L2RY), -Math.sin(L2RY)];
  const off2 = (f, r, y) => [L2[0] + F2[0] * f + R2[0] * r, y, L2[2] + F2[1] * f + R2[1] * r];
  const CONE_HELD = off2(0.95, 0.35, 3.95), MOUTH_CONE = off2(1.1, 0.05, 3.98);
  const CAM24 = off2(3.3, -0.7, 4.5);
  const faceTo = (o, cpos) => Math.atan2(cpos[0] - o[0], cpos[2] - o[2]);
  const GIRL_AT = [0.2, 0.4, -12.9];

  const shots = [
    // 1. aerial: the truck rolls into town at night
    { start: 0, set: 'truckNight', fx: NIGHT, run(T, t, u, S, C) {
      reset(S, T);
      const x = lerp(-95, -55, u); S.truck.T.position.x = x;
      cam(C, T, u, [-128, 34, 24], [-110, 30, 20], [x - 4, 4, -8], [x + 2, 4, -8], 50, 0.05, (y) => y);
      S.sun.target.position.set(x, 0, -10); S.sun.position.set(x - 60, 120, 40);
    } },
    // 2. alongside the truck: sign, lights, the big cone
    { start: w('l01', 4), set: 'truckNight', fx: NIGHT, run(T, t, u, S, C) {
      reset(S, T);
      const x = lerp(-48, -34, u); S.truck.T.position.x = x;
      cam(C, T, u, [x - 13, 3.2, -20], [x - 9, 3.6, -19], [x - 1, 7.5, -6.4], [x + 1, 7.5, -6.4], 48, 0.03, (y) => y);
      S.sun.target.position.set(x, 0, -10);
    } },
    // 3. the clock strikes twelve
    { start: w('l01', 9), set: 'bedroom', fx: { ...NIGHT, bloom: [0.5, 0.5, 0.75] }, run(T, t, u, S, C) {
      S.hourHand.rotation.z = 0; S.minHand.rotation.z = -0.02 * (1 - smooth(0.2, 0.3, u));
      S.secHand.rotation.z = -Math.floor(t * 1.0 + 58) * (Math.PI / 30);
      cam(C, T, u, [S.bx + 0.3, 9.6, 6.4], [S.bx, 9.6, 5.0], [S.bx, 9.6, 0.4], null, 40, 0.02);
    } },
    // 4. every kid knows the rules (daytime)
    { start: ls('l02'), set: 'truckDay', fx: DAY, run(T, t, u, S, C) {
      reset(S, T); S.truck.T.visible = false;
      const g = show(S.chars.girl), l = show(S.chars.leo);
      const raise = smooth(0.35, 0.6, u);
      g.at(0.9, 0.4, -13.4, -0.15).pose({ armR: [-2.7 * raise, 0, -0.06 - 0.2 * raise], bob: Math.sin(t * 2.2) * 0.03 }); g.setFace(raise > 0.5 ? 'serious' : 'neutral');
      l.at(-1.6, 0.4, -13.8, 0.2).pose({ head: [0.12 * Math.max(0, Math.sin(t * 9)), 0, 0], bob: Math.sin(t * 2.0 + 1) * 0.03 }); l.setFace('serious');
      cam(C, T, u, [-0.2, 4.4, -3.5], [-0.3, 4.2, -5.5], [-0.3, 4.0, -13.6], null, 42, 0.03);
    } },
    // 5. never go alone: one small kid on a dark street, the truck waiting far away
    { start: ls('l03'), set: 'truckNight', fx: { ...NIGHT, vignette: 0.85 }, run(T, t, u, S, C) {
      reset(S, T); S.truck.T.position.x = 46;
      const l = show(S.chars.leo);
      l.at(14, 0.4, -12.6, Math.PI / 2).pose({ walk: t * 4.5, walkAmp: 0.35, head: [0, 0.3 * Math.sin(t * 1.4), 0] }); l.root.position.x = lerp(12, 16, u);
      l.setFace('worried');
      cam(C, T, u, [-6, 14, 6], [-3, 13, 5], [18, 2, -12], [20, 2.5, -12], 46, 0.03);
      S.sun.target.position.set(20, 0, -10); S.sun.position.set(-40, 120, 40);
    } },
    // 6. exact change: coins drop on the counter
    { start: ls('l04'), set: 'truckNight', fx: CLOSE, run(T, t, u, S, C) {
      reset(S, T);
      vendor(S, { dx: 0.6, face: 'grin', lean: 0.15 });
      const times = [w('l04', 1), w('l04', 2), w('l04', 3), w('l04', 4)];
      S.coins.forEach((c, i) => {
        const d = T - times[i];
        if (d < 0) return;
        c.visible = true;
        const fall = clamp(d / 0.16);
        const bounce = d > 0.16 ? Math.abs(Math.sin((d - 0.16) * 18)) * 0.25 * Math.exp(-(d - 0.16) * 8) : 0;
        c.position.set(-3.3 + i * 0.55, lerp(6.6, 4.8, easeIn(fall)) + bounce, -10.4 + (i % 2) * 0.25);
        c.rotation.set(fall < 1 ? d * 20 : 0, i, 0);
      });
      cam(C, T, u, [-0.8, 6.4, -13.6], [-1.1, 6.2, -13.0], [-2.5, 4.9, -10.4], null, 38, 0.015);
    } },
    // 7. never, ever order...: the serving window
    { start: ls('l05'), set: 'truckNight', fx: NIGHT, run(T, t, u, S, C) {
      reset(S, T); vendor(S, { face: 'grin', head: [0.1, 0, 0] });
      cam(C, T, u, [0.2, 4.4, -22], [0.1, 4.8, -18.5], [-0.4, 6.4, -10], null, 44, 0.03);
    } },
    // 8. ...the flavor that isn't on the menu
    { start: w('l05', 5), set: 'truckNight', fx: CLOSE, run(T, t, u, S, C) {
      reset(S, T);
      S.kidKey.position.set(2.25, 6.5, -14); S.kidKey.intensity = 10;
      cam(C, T, u, [2.25, 7.2, -13.6], [2.25, 5.6, -13.0], [2.25, 7.0, -9.93], [2.25, 4.9, -9.93], 40, 0.015);
    } },
    // 9. last night, Leo dared me
    { start: ls('l06'), set: 'truckNight', fx: NIGHT, run(T, t, u, S, C) {
      reset(S, T); S.truck.T.visible = false; S.truckGlow.intensity = 0;
      const g = show(S.chars.girl), l = show(S.chars.leo);
      const point = smooth(0.45, 0.65, u);
      l.at(-2.2, 0.4, -12.6, 0.9).pose({ armR: [-1.5 * point, 0, -0.1], bob: Math.abs(Math.sin(t * 3)) * 0.04, head: [0, 0, 0.1 * point] }); l.setFace('dare');
      g.at(1.0, 0.4, -12.8, -0.9).pose({ armL: [-0.3, 0, 0.2], armR: [-0.3, 0, -0.2], head: [0.1, 0, -0.06] }); g.setFace('worried');
      S.kidKey.position.set(0, 7, -4); S.kidKey.intensity = 16;
      cam(C, T, u, [-0.6, 4.2, -3.6], [-0.5, 4.3, -5.2], [-0.5, 4.0, -12.7], null, 42, 0.03);
    } },
    // 10. at exactly midnight: headlights at the end of the street
    { start: ls('l07'), set: 'truckNight', fx: { ...NIGHT, vignette: 0.7 }, run(T, t, u, S, C) {
      reset(S, T);
      S.truck.T.position.x = lerp(-80, -52, u);
      const g = show(S.chars.girl), l = show(S.chars.leo);
      const turn = smooth(0.3, 0.6, u);
      l.at(-2.2, 0.4, -12.6, lerp(0.9, -Math.PI / 2 + 0.2, turn)).pose({}); l.setFace('neutral');
      g.at(1.0, 0.4, -12.8, lerp(-0.9, -Math.PI / 2 - 0.2, turn)).pose({}); g.setFace('worried');
      cam(C, T, u, [9, 4.6, -16.5], [8, 4.4, -16], [-40, 4.5, -7], null, 42, 0.03);
      S.sun.target.position.set(-30, 0, -10);
    } },
    // 11. we heard the music: the truck rolls up, notes pour out
    { start: w('l07', 3), set: 'truckNight', fx: NIGHT, run(T, t, u, S, C) {
      reset(S, T);
      const x = lerp(-24, 0, easeOut(u)); S.truck.T.position.x = x;
      notesFrom(S, T, [HORN[0] + x, HORN[1], HORN[2]], 1, 10);
      const g = show(S.chars.girl), l = show(S.chars.leo);
      l.at(-2.2, 0.4, -12.9, -1.2).pose({}); l.setFace('shock');
      g.at(1.0, 0.4, -13.2, -1.6).pose({}); g.setFace('worried');
      cam(C, T, u, [7.5, 2.6, -17.5], [6.8, 2.8, -17], [-6, 6.5, -8], [-3, 6.5, -8], 46, 0.03);
    } },
    // 12. ...but it was playing backwards: notes fly *into* the horn
    { start: ls('l08'), set: 'truckNight', fx: { ...NIGHT, sat: 0.95 }, run(T, t, u, S, C) {
      reset(S, T);
      notesFrom(S, T, HORN, -1, 10, 1.1);
      cam(C, T, u, [10.5, 12.2, -13.5], [9.6, 11.9, -12.8], [4.2, 10.8, -6.6], null, 40, 0.02);
    } },
    // 13. the man inside: the window lights up and he rises into view
    { start: ls('l09'), set: 'truckNight', fx: NIGHT, run(T, t, u, S, C) {
      reset(S, T);
      const on = smooth(0.05, 0.12, u) * (0.75 + 0.25 * (Math.sin(T * 40) > -0.7 ? 1 : 0));
      S.truck.inside.intensity = 18 * on;
      const rise = easeOut(smooth(0.2, 0.75, u));
      vendor(S, { dy: lerp(-3.2, 0, rise), face: 'grin' });
      const g = show(S.chars.girl), l = show(S.chars.leo);
      l.at(...LEO_AT, 0).pose({ head: [-0.3, 0, 0] }); g.at(...GIRL_AT, -0.1).pose({ head: [-0.3, 0, 0] });
      cam(C, T, u, [-0.4, 5.4, -20.5], [-0.9, 5.6, -18.6], [-2.2, 6.4, -9], null, 42, 0.03);
    } },
    // 14. a huge smile
    { start: w('l09', 5), set: 'truckNight', fx: CLOSE, run(T, t, u, S, C) {
      reset(S, T); vendor(S, { face: 'grin', head: [0.12, 0, 0] });
      S.kidKey.position.set(-2.5, 6, -12); S.kidKey.intensity = 9;
      cam(C, T, u, [-2.5, 5.6, -14.2], [-2.5, 5.9, -13.2], [-2.5, 6.9, -8.0], null, 36, 0.015);
    } },
    // 15. way too huge
    { start: ls('l10'), set: 'truckNight', fx: { ...CLOSE, vignette: 0.85 }, run(T, t, u, S, C) {
      reset(S, T);
      vendor(S, { face: u > 0.35 ? 'hugeGrin' : 'grin', lean: 0.12 * u, head: [0.15, 0, 0.06 * Math.sin(t * 12) * smooth(0.35, 0.5, u)] });
      S.kidKey.position.set(-2.5, 6, -12); S.kidKey.intensity = 9;
      cam(C, T, u, [-2.5, 6.7, -12.6], [-2.5, 6.7, -11.5], [-2.5, 6.5, -8.0], null, 36, 0.02, easeOut, 0.12 * u);
    } },
    // 16. Leo looked at the menu
    { start: ls('l11'), set: 'truckNight', fx: NIGHT, run(T, t, u, S, C) {
      reset(S, T); vendor(S, { face: 'grin', ry: 0.3 });
      const l = show(S.chars.leo);
      l.at(1.4, 0.4, -12.1, 0.1).pose({ head: [-0.4, 0.1, 0] }); l.setFace('neutral');
      S.kidKey.position.set(5, 6, -15); S.kidKey.intensity = 12;
      cam(C, T, u, [4.8, 4.0, -10.9], [4.4, 4.1, -11.0], [1.4, 4.7, -12.1], null, 40, 0.02);
    } },
    // 17. ...and pointed at the very bottom
    { start: w('l11', 5), set: 'truckNight', fx: NIGHT, run(T, t, u, S, C) {
      reset(S, T);
      const l = show(S.chars.leo);
      const p = smooth(0.0, 0.3, u);
      l.at(1.4, 0.4, -12.1, 0.1).pose({ armR: [-1.8 * p + 0.25 * smooth(0.5, 0.9, u), 0, -0.05], head: [lerp(-0.4, 0.05, smooth(0.4, 0.9, u)), 0, 0] }); l.setFace('dare');
      cam(C, T, u, [0.0, 6.2, -16.6], [0.4, 5.6, -16.0], [2.25, 7.2, -9.93], [2.25, 5.0, -9.93], 42, 0.02);
    } },
    // 18. a new flavor... the letters appear
    { start: ls('l12'), set: 'truckNight', fx: CLOSE, run(T, t, u, S, C) {
      reset(S, T);
      const a = smooth(w('l12', 5), w('l13', 0), T);
      S.truck.youMat.opacity = a * (0.7 + 0.3 * (Math.sin(T * 37) > 0 ? 1 : 0.6));
      cam(C, T, u, [2.25, 5.2, -12.8], [2.25, 5.0, -12.2], [2.25, 4.85, -9.93], null, 40, 0.015);
    } },
    // 19. YOU.
    { start: ls('l13'), set: 'truckNight', fx: { ...CLOSE, bloom: [0.7, 0.5, 0.7], vignette: 0.9 }, run(T, t, u, S, C, fx) {
      reset(S, T); S.truck.youMat.opacity = 1;
      const hit = kick(T, [ls('l13')], 1, 0.4);
      fx.flash = 0.12 * (1 - smooth(0, 0.25, t));
      cam(C, T, u, [2.25, 4.75, -14.4], [2.25, 4.75, -13.6], [2.25, 4.72, -9.93], null, 36, 0.01 + Math.abs(hit) * 0.12, easeOut);
    } },
    // 20. before I could stop him
    { start: ls('l14'), set: 'truckNight', fx: NIGHT, run(T, t, u, S, C) {
      reset(S, T);
      const g = show(S.chars.girl), l = show(S.chars.leo);
      const reach = smooth(0.2, 0.6, u);
      g.at(0.6, 0.4, -13.0, -1.25).pose({ armR: [-1.4 * reach, 0, 0.1], lean: 0.1 * reach }); g.setFace('scared');
      l.at(-3.0, 0.4, -12.2, 0).pose({ head: [-0.3, 0, 0] }); l.setFace('neutral');
      S.kidKey.position.set(3, 6.5, -10.6); S.kidKey.intensity = 10;
      S.kidKey.position.set(-1.5, 6.5, -10.5);
      cam(C, T, u, [-1.7, 5.0, -11.5], [-1.5, 4.9, -11.7], [0.5, 4.3, -13.0], null, 40, 0.025);
    } },
    // 21. "I'll have that one" (over the vendor's shoulder)
    { start: w('l14', 5), set: 'truckNight', fx: NIGHT, run(T, t, u, S, C) {
      reset(S, T); vendor(S, { face: 'grin' });
      const l = show(S.chars.leo), g = show(S.chars.girl);
      const p = smooth(0.35, 0.55, u);
      l.at(...LEO_AT, 0).pose({ armR: [-1.6 * p, 0, -0.05], head: [-0.35, 0, 0.06 * p], bob: Math.abs(Math.sin(t * 4)) * 0.04 }); l.setFace(p > 0.5 ? 'happy' : 'dare');
      g.at(0.6, 0.4, -13.0, -0.6).pose({ armR: [-0.8, 0, 0.1] }); g.setFace('scared');
      S.kidKey.position.set(-2, 7, -10.5); S.kidKey.intensity = 10;
      cam(C, T, u, [-0.7, 8.4, -6.6], [-0.9, 8.2, -6.9], [-2.4, 4.5, -12.4], null, 42, 0.02);
    } },
    // 22. the man laughed
    { start: ls('l15'), set: 'truckNight', fx: CLOSE, run(T, t, u, S, C) {
      reset(S, T);
      vendor(S, { face: 'laugh', head: [-0.25 + 0.05 * Math.sin(t * 22), 0, 0.05 * Math.sin(t * 11)], bob: Math.abs(Math.sin(t * 22)) * 0.06, lean: -0.1 });
      S.kidKey.position.set(-2.5, 5, -12.5); S.kidKey.intensity = 10;
      cam(C, T, u, [-2.4, 4.4, -13.8], [-2.4, 4.6, -13.2], [-2.5, 7.0, -8.0], null, 40, 0.02);
    } },
    // 23. ...and handed him a cone
    { start: w('l15', 3), set: 'truckNight', fx: NIGHT, run(T, t, u, S, C) {
      reset(S, T);
      const reach = smooth(0.0, 0.45, u), take = smooth(0.45, 0.8, u);
      vendor(S, { face: 'grin', lean: 0.3 * reach * (1 - take * 0.7), armR: [-1.6 * reach * (1 - take), 0, 0] });
      const l = show(S.chars.leo);
      l.at(...LEO_AT, 0).pose({ armR: [-1.4 * smooth(0.25, 0.5, u), 0, -0.05], head: [-0.3, 0, 0] }); l.setFace('happy');
      S.cone.visible = true;
      const from = [-1.5, 6.0, -10.0], to = [-2.1, 3.9, -11.3];
      const p = lerpV(from, to, ease(smooth(0.35, 0.75, u)));
      S.cone.position.set(...p); S.cone.rotation.set(0, 0, 0);
      S.kidKey.position.set(5, 6, -13); S.kidKey.intensity = 10;
      cam(C, T, u, [6.6, 5.4, -13.6], [6.0, 5.3, -13.2], [-2.0, 5.0, -10.8], null, 40, 0.025);
    } },
    // 24. it had Leo's face on it
    { start: ls('l16'), set: 'truckNight', fx: CLOSE, run(T, t, u, S, C) {
      reset(S, T);
      const l = show(S.chars.leo);
      l.at(L2[0], L2[1], L2[2], L2RY).pose({ armR: [-1.3, 0, -0.05], head: [0.12, 0, 0] }); l.setFace('happy');
      S.cone.visible = true; S.cone.position.set(...CONE_HELD); S.cone.rotation.set(0, faceTo(CONE_HELD, CAM24), 0.05 * Math.sin(t * 2));
      S.kidKey.position.set(CAM24[0], 6, CAM24[2]); S.kidKey.intensity = 7;
      const near = [CAM24[0] - F2[0] * 0.5, 4.3, CAM24[2] - F2[1] * 0.5];
      cam(C, T, u, CAM24, near, [CONE_HELD[0], 4.15, CONE_HELD[2]], null, 34, 0.012);
    } },
    // 25. one lick
    { start: ls('l17'), set: 'truckNight', fx: NIGHT, run(T, t, u, S, C) {
      reset(S, T);
      const l = show(S.chars.leo);
      const lick = smooth(0.35, 0.6, u) * (1 - smooth(0.85, 1.0, u));
      l.at(L2[0], L2[1], L2[2], L2RY).pose({ armR: [-1.3 - 0.5 * lick, 0, 0.2 * lick], head: [0.18 * lick, 0, 0] }); l.setFace(lick > 0.3 ? 'lick' : 'happy');
      const cp = lerpV(CONE_HELD, MOUTH_CONE, lick);
      S.cone.visible = true; S.cone.position.set(...cp); S.cone.rotation.set(0, faceTo(cp, CAM24), 0);
      S.kidKey.position.set(CAM24[0], 6, CAM24[2]); S.kidKey.intensity = 8;
      const c0 = off2(2.9, -2.1, 4.7);
      cam(C, T, u, c0, off2(2.6, -1.9, 4.65), [L2[0] + F2[0] * 0.5, 4.1, L2[2] + F2[1] * 0.5], null, 40, 0.02);
    } },
    // 26. he started to melt
    { start: ls('l18'), set: 'truckNight', fx: { ...NIGHT, sat: 1.25 }, run(T, t, u, S, C) {
      reset(S, T);
      const l = show(S.chars.leo);
      const m = smooth(0.25, 1, u);
      l.at(L2[0], L2[1], L2[2], L2RY).pose({ armR: [-0.6, 0, -0.1], armL: [0, 0, 0.3 * m], head: [0.25 * m, 0, 0.15 * m] }); l.setFace('melt');
      l.root.scale.set(0.86 * (1 + 0.15 * m), 0.86 * (1 - 0.25 * m), 0.86 * (1 + 0.15 * m));
      S.drips.forEach((d, i) => {
        const ph = (t * 0.9 + i / 7) % 1;
        const p = off2(0.55, -0.9 + (i % 4) * 0.6, lerp(4.0, 0.5, ph));
        d.visible = m > 0.15; d.position.set(...p); d.scale.set(1, 1.4, 1);
      });
      S.puddle.visible = true; S.puddle.position.set(L2[0], 0.42, L2[2]); S.puddle.scale.set(0.6 + 0.8 * m, 0.12, 0.5 + 0.7 * m);
      S.kidKey.position.set(CAM24[0], 6, CAM24[2]); S.kidKey.intensity = 8;
      cam(C, T, u, off2(4.6, -1.0, 4.4), off2(4.2, -0.9, 4.2), [L2[0], 3.4, L2[2]], null, 42, 0.025);
    } },
    // 27. like ice cream on a hot day (wide)
    { start: ls('l19'), set: 'truckNight', fx: NIGHT, run(T, t, u, S, C) {
      reset(S, T);
      const l = show(S.chars.leo), g = show(S.chars.girl);
      const m = smooth(0, 0.85, u);
      l.at(L2[0], L2[1], L2[2], L2RY).pose({ armR: [-0.3, 0, -0.4 * m], armL: [0, 0, 0.4 * m], head: [0.3, 0, 0.2] }); l.setFace('melt');
      l.root.scale.set(0.86 * (1.15 + 0.45 * m), 0.86 * Math.max(0.06, 0.75 - 0.72 * m), 0.86 * (1.15 + 0.45 * m));
      S.puddle.visible = true; S.puddle.position.set(L2[0], 0.42, L2[2]); S.puddle.scale.set(1.4 + 1.4 * m, 0.14, 1.2 + 1.1 * m);
      const back = smooth(0.1, 0.5, u);
      g.at(lerp(0.4, 2.0, back), 0.4, lerp(-13.0, -13.6, back), -1.0).pose({ armL: [-1.2, 0, 0.5], armR: [-1.2, 0, -0.5], lean: -0.15 * back }); g.setFace('scream');
      vendor(S, { face: 'grin', lean: 0.2 });
      cam(C, T, u, [7.8, 5.2, -21], [7.0, 5.0, -20], [-1.2, 2.8, -12.2], null, 44, 0.03);
    } },
    // 28. the man scooped him up
    { start: ls('l20'), set: 'truckNight', fx: NIGHT, run(T, t, u, S, C) {
      reset(S, T);
      const reach = smooth(0, 0.35, u), lift = smooth(0.5, 0.95, u);
      vendor(S, { face: 'hugeGrin', lean: 0.55 * reach - 0.3 * lift, armR: [-2.0 * reach + 0.8 * lift, 0, 0], armL: [-1.5 * reach + 0.6 * lift, 0, 0] });
      const st = S.truck.scoopTool; st.visible = true;
      st.position.set(lerp(-2.5, -3.2, reach), lerp(5.0, -1.8, reach * (1 - lift)) + 2.4 * lift, lerp(-3.6, -6.0, reach * (1 - lift)));
      st.rotation.set(lerp(0, -0.9, reach * (1 - lift)), 0, 0);
      st.children[1].scale.setScalar(0.75 * smooth(0.3, 0.55, u)); st.children[2].visible = u > 0.45;
      S.puddle.visible = true; S.puddle.position.set(L2[0], 0.42, L2[2]);
      const left = 1 - smooth(0.3, 0.55, u); S.puddle.scale.set(2.8 * left + 0.01, 0.14, 2.3 * left + 0.01);
      cam(C, T, u, [6.4, 6.2, -16.5], [5.8, 6.4, -16], [-2.2, 4.6, -10.5], null, 44, 0.03);
    } },
    // 29. into the freezer
    { start: w('l20', 5), set: 'truckNight', fx: { ...NIGHT, bloom: [0.4, 0.5, 0.85] }, run(T, t, u, S, C) {
      reset(S, T);
      S.truck.inside.intensity = 16;
      const st = S.truck.scoopTool; st.visible = true;
      const drop = smooth(0.1, 0.45, u);
      st.position.set(-6.2 + 1.4, lerp(4.0, 1.9, drop), 1.4 + 0.6); st.rotation.set(0, 0, 0);
      st.children[1].scale.setScalar(0.75 * (1 - smooth(0.4, 0.5, u))); st.children[2].visible = u < 0.45;
      if (u > 0.55) st.visible = false;
      const cl = smooth(0.6, 0.95, u); S.truck.lid.visible = cl > 0.01; S.truck.lid.scale.x = Math.max(0.01, cl); S.truck.lid.position.x = 2.15 * (1 - cl);
      cam(C, T, u, [-3.3, 8.5, -8.3], [-3.5, 8.3, -7.9], [-4.8, 5.0, -4.6], null, 46, 0.02);
    } },
    // 30. then he looked at me
    { start: ls('l21'), set: 'truckNight', fx: CLOSE, run(T, t, u, S, C) {
      reset(S, T);
      const turn = smooth(0.15, 0.65, u);
      vendor(S, { face: 'grin', head: [0.15, lerp(-0.6, 0.25, turn), 0], lean: 0.08 });
      S.kidKey.position.set(0, 6, -12.5); S.kidKey.intensity = 8;
      cam(C, T, u, [0.4, 4.6, -13.2], [0.0, 4.8, -12.4], [-2.4, 6.9, -8.0], null, 36, 0.015);
    } },
    // 31. "and for you?"
    { start: w('l21', 7), set: 'truckNight', fx: { ...CLOSE, vignette: 0.95, sat: 1.25 }, run(T, t, u, S, C) {
      reset(S, T);
      S.truck.inside.color.setHex(0xff5a6e); S.truck.inside.intensity = 26;
      vendor(S, { face: 'hugeGrin', lean: lerp(0.15, 0.4, easeOut(u)), head: [0.2, 0.25, -0.12] });
      S.kidKey.position.set(-1.5, 6.5, -12.2); S.kidKey.intensity = 7;
      cam(C, T, u, [-1.6, 6.2, -12.9], [-1.9, 6.25, -12.0], [-2.3, 6.3, -9.0], null, 38, 0.02, easeOut, -0.16);
    } },
    // 32. I ran.
    { start: ls('l22'), set: 'truckNight', fx: { ...NIGHT, vignette: 0.75 }, run(T, t, u, S, C) {
      reset(S, T); vendor(S, { face: 'hugeGrin', lean: 0.3, armR: [-1.2, 0, 0] });
      const g = show(S.chars.girl);
      const x = lerp(0, -10, u);
      g.at(x, 0.4, -12.8, -Math.PI / 2).pose({ walk: t * 13, walkAmp: 0.95, lean: 0.25, head: [0, 0.3 * Math.sin(t * 2), 0] }); g.setFace('scream');
      S.kidKey.position.set(x - 5, 6, -13); S.kidKey.intensity = 12;
      cam(C, T, u, [x - 7.5, 4.6, -11.8], [x - 7.5, 4.5, -11.8], [x + 2, 4.2, -12.0], null, 46, 0.08, (y) => y);
    } },
    // 33. ...until I got home
    { start: w('l22', 2), set: 'truckNight', fx: NIGHT, run(T, t, u, S, C) {
      reset(S, T); S.truck.T.position.x = 0;
      const g = show(S.chars.girl);
      const p = smooth(0, 0.8, u);
      const path = [[-1.2, 0.4, -17], [-2.0, 1.0, -25.5], [-2.6, 1.3, -29.2]];
      const q = p < 0.6 ? lerpV(path[0], path[1], p / 0.6) : lerpV(path[1], path[2], (p - 0.6) / 0.4);
      g.at(q[0], q[1], q[2], Math.PI).pose({ walk: t * 13, walkAmp: 0.9, lean: 0.25 }); g.setFace('scream');
      g.root.visible = p < 0.97;
      S.hero.normal.pivot.rotation.y = -1.3 * (1 - smooth(0.85, 0.95, u));
      cam(C, T, u, [3.3, 5.8, -11.0], [2.4, 5.6, -12.2], [-2.4, 4.4, -26], null, 44, 0.03);
      S.sun.target.position.set(0, 0, -25);
    } },
    // 34. this morning: the mailbox
    { start: ls('l23'), set: 'truckDay', fx: DAY, run(T, t, u, S, C) {
      reset(S, T); S.truck.T.visible = false;
      const g = show(S.chars.girl);
      const walk = 1 - smooth(0.35, 0.55, u);
      g.at(lerp(-0.6, 2.1, 1 - walk), 0.4, lerp(-13.8, -15.5, 1 - walk), 2.3).pose({ walk: walk > 0.05 ? t * 7 : null, walkAmp: 0.45, armR: walk < 0.05 ? [-1.5, 0, 0.1] : undefined }); g.setFace('neutral');
      S.mail.flag.rotation.z = -1.4 * smooth(0.6, 0.75, u);
      cam(C, T, u, [-3.4, 5.0, -8.2], [-2.6, 4.8, -9.0], [2.6, 4.0, -16.0], null, 44, 0.03);
      S.sun.target.position.set(0, 0, -20);
    } },
    // 35. a menu in our mailbox
    { start: w('l23', 5), set: 'menuHands', fx: { ...DAY, vignette: 0.5 }, run(T, t, u, S, C) {
      menuHold(S, T, 0);
      cam(C, T, u, [0, 0.6, 6.8], [0, 0.6, 5.8], [0, 0.6, 0], null, 40, 0.02);
    } },
    // 36. a new flavor at the bottom
    { start: ls('l24'), set: 'menuHands', fx: { ...DAY, vignette: 0.55 }, run(T, t, u, S, C) {
      menuHold(S, T, 0);
      cam(C, T, u, [0, 1.2, 4.2], [0, -0.9, 3.6], [0, 1.0, 0], [0, -1.3, 0], 38, 0.02);
    } },
    // 37. it's called Leo
    { start: ls('l25'), set: 'menuHands', fx: { ...DAY, vignette: 0.7, sat: 1.0 }, run(T, t, u, S, C) {
      menuHold(S, T, 0.012);
      cam(C, T, u, [-0.7, -1.75, 4.4], [-0.7, -1.77, 3.6], [-0.7, -1.77, 0], null, 36, 0.012, easeOut);
    } },
    // 38. and tonight...
    { start: ls('l26'), set: 'bedroom', fx: { ...NIGHT, bloom: [0.6, 0.5, 0.7] }, run(T, t, u, S, C) {
      S.hourHand.rotation.z = 0; S.minHand.rotation.z = 0;
      const g = show(S.chars.girl);
      g.at(5.2, 0, 2.2, Math.PI / 2 + 0.5).pose({ head: [0, -0.7, 0], armR: [-0.6, 0, 0.1], bob: Math.sin(t * 30) * 0.01 }); g.setFace('scared');
      if (!S.flash) { S.flash = new THREE.PointLight(0xff6f91, 0, 18, 1.4); S.flash.position.set(7.5, 7.5, 1.4); S.scene.add(S.flash); }
      const cols = [0xff6f91, 0xffe066, 0x6fe3ff, 0x9ef07a];
      S.flash.color.setHex(cols[Math.floor(T * 4) % 4]); S.flash.intensity = 30;
      cam(C, T, u, [10.2, 6.0, 8.2], [9.6, 5.9, 7.4], [5.4, 5.2, 2.2], null, 40, 0.02);
    } },
    // 39. ...I can already hear the music
    { start: w('l26', 3), set: 'truckNight', fx: { ...NIGHT, vignette: 0.8 }, run(T, t, u, S, C, fx) {
      reset(S, T);
      notesFrom(S, T, HORN, 1, 12);
      vendor(S, { face: 'grin', ry: -0.2, armR: [-2.6, 0, -0.3 + 0.35 * Math.sin(t * 7)], head: [-0.35, -0.2, 0] });
      cam(C, T, u, [-7.5, 11.4, -28.2], [-7.0, 11.0, -26.8], [-1.0, 6.5, -7], null, 44, 0.02, (y) => y);
      S.sun.target.position.set(0, 0, -15);
      fx.fade = smooth(D - 1.0, D - 0.15, T);
    } },
  ];

  function menuHold(S, T, tremble) {
    S.paper.position.set(Math.sin(T * 31) * tremble, Math.sin(T * 1.3) * 0.04 + Math.sin(T * 27) * tremble, 0);
    S.paper.rotation.set(-0.08, 0.04 * Math.sin(T * 0.7), 0.02 * Math.sin(T * 0.9));
    S.hands[0].position.set(-1.55 + S.paper.position.x, -0.6 + S.paper.position.y, 0.25); S.hands[0].rotation.set(0.3, 0, -0.5);
    S.hands[1].position.set(1.55 + S.paper.position.x, -0.6 + S.paper.position.y, 0.25); S.hands[1].rotation.set(0.3, 0, 0.5);
  }

  shots.sort((a, b) => a.start - b.start);
  return { shots };
}
