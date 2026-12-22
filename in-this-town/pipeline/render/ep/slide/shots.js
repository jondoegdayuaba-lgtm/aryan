// Shot list for "The Tube Slide".
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makePark, TOWER, PLAT_Y } from './sets.js';

export { captionStyle, style } from '/src/restyle.js';
export const makers = {
  park: () => makePark(),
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
  const show = (c) => { c.root.visible = true; return c; };

  const DUSK = { exposure: 1.05, bloom: [0.35, 0.5, 0.88], vignette: 0.5, sat: 1.05 };
  const LAMPS = { exposure: 1.05, bloom: [0.55, 0.5, 0.82], vignette: 0.55, sat: 1.05 };
  const TUBE = { exposure: 1.1, bloom: [0.3, 0.5, 0.9], vignette: 0.85, sat: 1.0 };
  const OTHER = { exposure: 1.6, bloom: [0.45, 0.5, 0.82], vignette: 0.72, sat: 0.78 };

  // a lamp that flickers on at t0
  const flick = (T, t0) => (T < t0 ? 0 : T > t0 + 0.4 ? 1 : (Math.sin((T - t0) * 60) > 0 ? 0.9 : 0.1));
  const swing = (S, T, face = 'happy') => {
    const g = show(S.girl), piv = S.swings[1];
    piv.rotation.x = 0.5 * Math.sin(2.3 * T);
    piv.add(g.root); g.root.position.set(0, -8.35, 0); g.root.rotation.set(0, 0, 0);
    g.pose({ sit: true, armL: [-2.95, 0, 0.3], armR: [-2.95, 0, -0.3], legL: [-1.2, 0, 0], legR: [-1.2, 0, 0] });
    g.setFace(face);
  };
  const leavers = (S, T) => {
    const k = clamp((T - ls('l03')) / (ls('l04') - ls('l03')));
    const z = lerp(14, 33, k);
    for (const [c, dx, dz, sp] of [[S.dadB, 0.4, 0, 7], [S.kidA, -1.6, -1.2, 9], [S.kidB, 1.8, -1.6, 9.4]]) {
      show(c).at(dx, 0, z + dz, 0).pose({ walk: T * sp, walkAmp: 0.6 }); c.setFace('happy');
    }
  };
  const momGate = (S, T, wave = true) => {
    const m = show(S.mom); m.at(0, 0, 29.6, Math.PI);
    m.pose(wave ? { armR: [-2.8, 0, -0.35 + 0.3 * Math.sin(T * 9)] } : {}); m.setFace('smile');
  };
  const fakeGate = (S, z = 29.6, p = {}) => { const f = show(S.fake); f.at(0, 0, z, Math.PI).pose(p); S.gateFill.intensity = 22; return f; };
  const girlAt = (S, x, z, ry, face, p = {}) => { const g = show(S.girl); g.at(x, 0, z, ry).pose(p); g.setFace(face); return g; };
  const MOUTH = [7.0, 9.25, -5.4];
  const EXIT = [9, 0, 0.6];

  const shots = [
    // 1. the park at dusk, the tube slide
    { start: 0, set: 'park', fx: DUSK, run(T, t, u, S, C) {
      S.reset('dusk', T); swing(S, T);
      cam(C, T, u, [-7.0, 5.2, 21.0], [-5.2, 5.6, 15.5], [6.5, 6.5, -4.5], null, 48, 0.02);
    } },
    // 2. ...after the streetlights come on
    { start: w('l01', 10), set: 'park', fx: LAMPS, run(T, t, u, S, C) {
      S.reset('dusk', T); S.lamps[1].set(flick(T, w('l01', 13)));
      cam(C, T, u, [3.8, 3.6, 19.6], [3.9, 3.9, 19.9], [6.5, 10.4, 24.5], null, 46, 0.01);
    } },
    // 3. not even once (the sign)
    { start: ls('l02'), set: 'park', fx: DUSK, run(T, t, u, S, C) {
      S.reset('dusk', T);
      cam(C, T, u, [3.7, 5.0, 7.6], [3.7, 4.95, 6.6], [3.7, 4.8, -2.4], null, 44, 0.008);
    } },
    // 4. last summer, the last kid at the park (swinging)
    { start: ls('l03'), set: 'park', fx: DUSK, run(T, t, u, S, C) {
      S.reset('dusk', T); swing(S, T); leavers(S, T);
      cam(C, T, u, [-8.6, 5.0, 9.5], [-8.9, 5.1, 9.0], [-11, 4.6, -2], null, 42, 0.01);
    } },
    // 5. ...the others leave through the gate
    { start: w('l03', 4), set: 'park', fx: DUSK, run(T, t, u, S, C) {
      S.reset('dusk', T); swing(S, T); leavers(S, T);
      cam(C, T, u, [-16.5, 8.5, -15.0], [-16.0, 8.4, -14.0], [-3, 2.5, 24], null, 46, 0.01);
    } },
    // 6. the streetlights flicker on, one by one
    { start: ls('l04'), set: 'park', fx: LAMPS, run(T, t, u, S, C) {
      S.reset('dusk', T); swing(S, T); momGate(S, T, false);
      S.setLamps((T - (w('l04', 2) - 0.05)) / 1.9, T, true);
      cam(C, T, u, [-24, 17, 30], [-22.5, 16, 28], [2, 1.5, -2], null, 54, 0.02);
    } },
    // 7. Mom was waiting for me at the gate
    { start: ls('l05'), set: 'park', fx: LAMPS, run(T, t, u, S, C) {
      S.reset('dusk', T); S.setLamps(1, T, false); momGate(S, T);
      cam(C, T, u, [-6.0, 5.6, 6.0], [-5.6, 5.6, 7.0], [0, 5.0, 29.6], null, 24, 0.01);
    } },
    // 8. one more turn (her grin, Mom behind)
    { start: ls('l06'), set: 'park', fx: LAMPS, run(T, t, u, S, C) {
      S.reset('dusk', T); S.setLamps(1, T, false); momGate(S, T);
      girlAt(S, 5.0, 6.5, Math.PI, T < w('l06', 3) ? 'smile' : 'grin', { head: [0, -0.25, 0] });
      cam(C, T, u, [5.6, 5.7, 1.6], [5.5, 5.65, 2.0], [4.8, 4.5, 6.5], [4.6, 4.5, 8.0], 40, 0.008);
    } },
    // 9. ...looking up at the slide
    { start: w('l06', 4), set: 'park', fx: LAMPS, run(T, t, u, S, C) {
      S.reset('dusk', T); S.setLamps(1, T, false); momGate(S, T, false);
      girlAt(S, 5.0, 6.5, Math.PI, 'grin', { head: [-0.4, 0, 0] });
      cam(C, T, u, [1.6, 2.2, 14.0], [1.9, 2.5, 13.2], [6.5, 8.0, -4], null, 54, 0.01);
    } },
    // 10. so I climbed to the top
    { start: ls('l07'), set: 'park', fx: LAMPS, run(T, t, u, S, C) {
      S.reset('dusk', T); S.setLamps(1, T, false);
      const k = clamp((T - (w('l07', 0) + 0.12)) / 1.2), y = lerp(0, PLAT_Y, k), ph = T * 9;
      const g = girlAt(S, 6.0, -0.35 - 0.224 * y + 0.85, Math.PI, 'happy',
        { armL: [-2.6 + 0.4 * Math.sin(ph), 0, 0.15], armR: [-2.6 - 0.4 * Math.sin(ph), 0, -0.15],
          legL: [-0.5 - 0.4 * Math.sin(ph), 0, 0], legR: [-0.5 + 0.4 * Math.sin(ph), 0, 0], lean: -0.15 });
      g.root.position.y = y;
      cam(C, T, u, [9.4, 2.0, 10.0], [8.6, 4.6, 8.6], [6, 4.5, -1.5], [6, 9.6, -2.5], 50, 0.01);
    } },
    // 11. ...and I slid down (POV into the mouth of the tube)
    { start: w('l07', 6), set: 'park', fx: LAMPS, run(T, t, u, S, C) {
      S.reset('dusk', T); S.setLamps(1, T, false);
      const k = easeIn(clamp((T - w('l07', 8) + 0.1) / 1.0));
      const p = [lerp(4.4, 7.9, k), lerp(11.0, 9.3, k), lerp(-5.6, -5.4, k)];
      C.position.set(p[0] + noise1(T * 3, 1) * 0.03, p[1] + noise1(T * 3, 2) * 0.03, p[2]);
      C.up.set(0, 1, 0); C.lookAt(lerp(8.6, 9.6, k), lerp(8.9, 9.0, k), -5.2); C.fov = lerp(52, 64, k); C.updateProjectionMatrix();
    } },
    // 12. the slide was longer than it should have been (inside)
    { start: ls('l08') - 0.05, set: 'park', fx: TUBE, run(T, t, u, S, C) {
      S.reset('dusk', T); S.sun.intensity = 0; S.hemi.intensity = 0.25;
      const s = lerp(0.0, 0.14, u);
      const p = S.tunnel.getPointAt(s), q = S.tunnel.getPointAt(Math.min(1, s + 0.012));
      C.position.set(p.x, p.y - 0.25, p.z); C.up.set(0, 1, 0); C.lookAt(q.x, q.y - 0.3, q.z); C.rotateZ(Math.sin(T * 1.3) * 0.25);
      C.fov = 72; C.updateProjectionMatrix();
      S.camLight.position.set(p.x, p.y + 0.3, p.z); S.camLight.intensity = 26;
    } },
    // 13. way longer (darker, faster)
    { start: ls('l09') - 0.05, set: 'park', fx: TUBE, run(T, t, u, S, C, fx) {
      S.reset('dusk', T); S.sun.intensity = 0; S.hemi.intensity = lerp(0.25, 0.05, u);
      const s = lerp(0.14, 0.36, easeIn(u) * 0.6 + u * 0.4);
      const p = S.tunnel.getPointAt(s), q = S.tunnel.getPointAt(Math.min(1, s + 0.012));
      C.position.set(p.x, p.y - 0.25, p.z); C.up.set(0, 1, 0); C.lookAt(q.x, q.y - 0.3, q.z); C.rotateZ(Math.sin(T * 1.3) * 0.25 + u * 1.2);
      C.fov = lerp(72, 84, u); C.updateProjectionMatrix();
      S.camLight.position.set(p.x, p.y + 0.3, p.z); S.camLight.intensity = lerp(26, 6, u);
      S.tunnelMat.color.setScalar(lerp(1, 0.45, u));
      fx.fade = smooth(ls('l10') - 0.05, ls('l10') + 0.5, T);
    } },
    // 14. when I finally came out
    { start: ls('l10') + 0.55, set: 'park', fx: OTHER, run(T, t, u, S, C, fx) {
      S.reset('other', T);
      const t0 = w('l10', 3), k = easeOut(clamp((T - t0) / 0.55));
      const g = girlAt(S, EXIT[0], lerp(-0.8, 3.6, k), 0, 'shock', { sit: true, armL: [-1.4, 0, 0.5], armR: [-1.4, 0, -0.5] });
      g.root.position.y = -1.75; g.root.visible = T > t0 - 0.05;
      fx.fade = 1 - smooth(ls('l10') + 0.55, ls('l10') + 0.85, T);
      cam(C, T, u, [14.6, 4.0, 12.6], [14.3, 3.9, 12.1], [9, 1.2, 2.0], null, 44, 0.01);
    } },
    // 15. the park was empty
    { start: w('l10', 5), set: 'park', fx: OTHER, run(T, t, u, S, C) {
      S.reset('other', T);
      girlAt(S, EXIT[0], 4.0, 0, 'scared', { head: [0, Math.sin(T * 1.2) * 0.4, 0] });
      S.swings[0].rotation.x = 0.3 * Math.sin(T * 2.2);
      cam(C, T, u, [-3.0, 9.5, 23.5], [-2.5, 9.2, 22.5], [5, 2.5, -4], null, 54, 0.01);
    } },
    // 16. the streetlights were off
    { start: ls('l11'), set: 'park', fx: OTHER, run(T, t, u, S, C) {
      S.reset('other', T);
      cam(C, T, u, [3.8, 3.6, 19.6], [3.9, 3.9, 19.9], [6.5, 10.4, 24.5], null, 46, 0.01);
    } },
    // 17. every house was dark
    { start: w('l11', 4), set: 'park', fx: OTHER, run(T, t, u, S, C) {
      S.reset('other', T);
      cam(C, T, u, [2.0, 5.0, -12.0], [1.6, 5.2, -13.5], [0, 8.0, -52], null, 42, 0.01);
    } },
    // 18. but Mom was still at the gate, smiling
    { start: ls('l12'), set: 'park', fx: OTHER, run(T, t, u, S, C) {
      S.reset('other', T); fakeGate(S).setFace('smile');
      cam(C, T, u, [9.6, 5.4, 6.4], [9.3, 5.4, 7.6], [0, 5.0, 29.6], null, lerp(24, 20, ease(u)), 0.008);
    } },
    // 19. come home, sweetie
    { start: ls('l13'), set: 'park', fx: OTHER, run(T, t, u, S, C) {
      S.reset('other', T);
      const f = fakeGate(S, 29.6, { armR: [-1.5 + 0.22 * Math.sin(T * 7), 0, -0.1] });
      f.setFace(T < w('l13', 3) ? 'smile' : 'grin');
      cam(C, T, u, [0.5, 5.9, 21.5], [0.4, 5.8, 22.6], [0, 4.4, 29.6], null, 34, 0.006);
    } },
    // 20. Mom never calls me sweetie
    { start: ls('l14'), set: 'park', fx: OTHER, run(T, t, u, S, C) {
      S.reset('other', T); girlAt(S, EXIT[0], 4.2, 0, 'scared'); S.gateFill.position.set(9.8, 7.2, 9.5); S.gateFill.intensity = 16;
      cam(C, T, u, [9.5, 5.6, 10.2], [9.4, 5.55, 9.6], [9, 4.7, 4.2], null, 38, 0.006);
    } },
    // 21. then, from the top of the slide, I heard my name
    { start: ls('l15'), set: 'park', fx: OTHER, run(T, t, u, S, C) {
      S.reset('other', T);
      const r = smooth(w('l15', 1), w('l15', 3), T);
      girlAt(S, EXIT[0], 4.2, lerp(0, Math.PI + 0.25, r), r > 0.5 ? 'worried' : 'scared', { head: [-0.45 * r, 0, 0] });
      const gk = smooth(w('l15', 10) - 0.1, w('l15', 10) + 0.5, T) * (0.85 + 0.15 * Math.sin(T * 13));
      S.topGlow.material.opacity = 0.9 * gk; S.topLight.intensity = 40 * gk;
      S.gateFill.position.set(12.5, 6.5, 10.5); S.gateFill.intensity = 12;
      cam(C, T, u, [13.6, 3.2, 13.4], [13.2, 3.4, 12.7], [7.8, 7.2, -4.6], null, 48, 0.01);
    } },
    // 22. it was Mom's voice (the warm light inside the tube)
    { start: ls('l16'), set: 'park', fx: OTHER, run(T, t, u, S, C) {
      S.reset('other', T);
      const gk = 0.85 + 0.15 * Math.sin(T * 13);
      S.topGlow.material.opacity = 0.22 * gk; S.topGlow.scale.set(1.4, 1.4, 1); S.topGlow.position.copy(S.curve.getPointAt(0.08)); S.topLight.intensity = 4.5 * gk;
      cam(C, T, u, [3.9, 10.1, -4.4], [4.6, 9.9, -4.7], [8.2, 9.1, -5.3], null, 54, 0.008);
    } },
    // 23. the real one (the thing at the gate)
    { start: ls('l17'), set: 'park', fx: { ...OTHER, vignette: 0.78 }, run(T, t, u, S, C, fx) {
      S.reset('other', T);
      const st = clamp((T - (w('l17', 2) + 0.4)) / 2.6);
      const f = fakeGate(S, lerp(29.6, 27.2, st), st > 0 ? { walk: T * 4, walkAmp: 0.35 } : {});
      if (T < w('l17', 1)) f.setFace('smile');
      else if (T < w('l17', 2)) f.setFace('evilCalm', 1.6 * smooth(w('l17', 1), w('l17', 1) + 0.25, T));
      else f.setFace('evil', 1.7);
      cam(C, T, u, [1.6, 5.8, 17.0], [0.5, 5.6, 22.6], [0, 5.1, 29.0], null, lerp(34, 30, ease(u)), 0.006);
      fx.fade = smooth(D - 1.1, D - 0.1, T);
    } },
  ];

  shots.sort((a, b) => a.start - b.start);
  return { shots };
}
