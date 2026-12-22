// Shot list. Every shot starts on a word of the narration and runs until the next shot.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from './lib.js';

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s;
  const le = (id) => line(id).e;
  const w = (id, i) => line(id).words[i].s;
  const knocks = TL.events.filter((e) => e.type === 'knock');
  const SLAM = w('l19', 8) + 0.1;
  const FINAL_KNOCK = TL.duration - 1.6;
  const DOOR_OPEN = [le('k02') + 0.2, w('l14', 4) + 0.6];

  // camera helper: move from a->b while looking from la->lb, with optional handheld shake
  const cam = (C, T, u, a, b, la, lb, fov = 45, shake = 0.04, e = ease) => {
    const k = e(u);
    const p = lerpV(a, b, k), l = lerpV(la, lb ?? la, k);
    const s = shake;
    C.position.set(p[0] + noise1(T * 0.9, 1) * s, p[1] + noise1(T * 0.8, 2) * s, p[2] + noise1(T * 0.7, 3) * s);
    C.lookAt(l[0] + noise1(T * 0.6, 4) * s * 0.6, l[1] + noise1(T * 0.5, 5) * s * 0.6, l[2]);
    C.fov = fov; C.updateProjectionMatrix();
  };
  const kick = (T, times, amp = 0.35, len = 0.25) => {
    let v = 0;
    for (const t of times) { const d = T - t; if (d >= 0 && d < len) v += amp * (1 - d / len) * Math.sin(d * 70); }
    return v;
  };
  const show = (c) => { c.root.visible = true; return c; };

  const hallReset = (S) => {
    S.grey.pivot.rotation.y = 0; S.grey.slab.position.z = 0; S.grey.glow.emissiveIntensity = 0;
    S.portalSpot.intensity = 0; S.mist.material.opacity = 0; S.lamp.light.intensity = 55;
    S.fill.intensity = 0; S.under.intensity = 0; S.ceil.intensity = 22; S.amb.intensity = 0.95; S.moon.intensity = 1.15;
  };
  // the grey door's edge glow, with matching cold light spilling onto the floor
  const leak = (S, g) => { S.grey.glow.emissiveIntensity = g; S.under.intensity = 5 * g; };
  const doorOpen = (T) => smooth(DOOR_OPEN[0], DOOR_OPEN[1] + 0.5, T);
  const portalOn = (S, k, spot = 120) => {
    S.portalSpot.intensity = spot * k; S.mist.material.opacity = 0.4 * k; S.grey.glow.emissiveIntensity = 1.4 * k;
    S.under.intensity = 6 * k;
    S.portalMat.color.setScalar(k * 0.95); S.tunnelMat.color.setScalar(k * 0.9);
  };

  const DAY = { exposure: 1.0, bloom: [0.22, 0.4, 0.92], vignette: 0.35, sat: 1.12 };
  const NIGHT = { exposure: 1.25, bloom: [0.6, 0.5, 0.72], vignette: 0.55, sat: 1.15 };
  const HALL = { exposure: 1.15, bloom: [0.5, 0.5, 0.78], vignette: 0.6, sat: 1.1 };
  const PORTAL = { exposure: 1.1, bloom: [0.65, 0.55, 0.74], vignette: 0.65, sat: 1.1 };
  const CLOSE = { exposure: 1.0, bloom: [0.55, 0.45, 0.9], vignette: 0.7, sat: 1.1 };

  const shots = [
    // 1. aerial down the street
    { start: 0, set: 'streetDay', fx: DAY, run(T, t, u, S, C) {
      cam(C, T, u, [-118, 36, 0], [-86, 30, 0], [20, 4, -8], [24, 4, -6], 55, 0.05, (x) => x);
      S.sun.target.position.set(-40, 0, 0); S.sun.position.set(-110, 110, 80);
    } },
    // 2. dolly past the row of houses: every one has two doors
    { start: w('l01', 3), set: 'streetDay', fx: DAY, run(T, t, u, S, C) {
      const x = lerp(-52, -14, u);
      cam(C, T, u, [x, 7.5, -3], [x, 7.5, -3], [x + 6, 5, -30], [x + 6, 5, -30], 52, 0.05, (y) => y);
      S.sun.target.position.set(x, 0, -25); S.sun.position.set(x - 70, 110, 60);
    } },
    // 3. the normal door
    { start: ls('l02'), set: 'streetDay', fx: DAY, run(T, t, u, S, C) {
      cam(C, T, u, [-2.6, 4.8, -17.5], [-2.6, 4.6, -20.5], [-2.6, 4.4, -29.5], null, 46);
      S.sun.target.position.set(0, 0, -28); S.sun.position.set(-70, 110, 60);
    } },
    // 4. pan to the grey door
    { start: ls('l03'), set: 'streetDay', fx: DAY, run(T, t, u, S, C) {
      cam(C, T, u, [-1.2, 4.8, -20.5], [1.6, 4.7, -21], [-2.6, 4.4, -29.5], [2.6, 4.3, -29.5], 46);
      S.sun.target.position.set(0, 0, -28); S.sun.position.set(-70, 110, 60);
    } },
    // 5. where the handle should be
    { start: w('l03', 5), set: 'streetDay', fx: DAY, run(T, t, u, S, C) {
      cam(C, T, u, [4.6, 4.6, -24.6], [4.2, 4.3, -26.2], [3.9, 4.2, -29.5], null, 34, 0.02);
      S.sun.target.position.set(0, 0, -28); S.sun.position.set(-70, 110, 60);
    } },
    // 6. neighbours walk past, glance at the grey door, shrug
    { start: ls('l04'), set: 'streetDay', fx: DAY, run(T, t, u, S, C) {
      const a = show(S.chars.neighborA), b = show(S.chars.neighborB);
      const xa = lerp(-4.2, 1.6, u), xb = lerp(-7.0, -2.4, smooth(0, 0.62, u));
      a.at(xa, 0.4, -11.6, Math.PI / 2).pose({ walk: t * 6.5, head: [0, 0.9 * smooth(0.1, 0.4, u), 0] });
      a.setFace(u > 0.35 ? 'worried' : 'neutral');
      const shrug = smooth(0.6, 0.78, u);
      b.at(xb, 0.4, -14.6, Math.PI / 2 + 0.5 * shrug).pose({ walk: shrug > 0.3 ? null : t * 6.5, head: [0, 0.8 * smooth(0.2, 0.5, u) * (1 - shrug), 0],
        armL: shrug > 0 ? [-0.3 * shrug, 0, 1.1 * shrug] : undefined, armR: shrug > 0 ? [-0.3 * shrug, 0, -1.1 * shrug] : undefined });
      b.setFace(shrug > 0.3 ? 'worried' : 'neutral');
      cam(C, T, u, [-1.6, 4.2, 1.5], [-1.0, 4.3, 0.2], [-1.2, 5.2, -20], [-0.6, 5.2, -20], 52);
      S.sun.target.position.set(-2, 0, -18); S.sun.position.set(-72, 110, 62);
    } },
    // 7. the girl on the sidewalk: "only one rule"
    { start: ls('l05'), set: 'streetDay', fx: DAY, run(T, t, u, S, C) {
      const g = show(S.chars.girl);
      const raise = smooth(0.45, 0.7, u);
      g.at(0, 0.4, -13.5, 0).pose({ bob: Math.sin(t * 2.2) * 0.03, armR: [-2.7 * raise, 0, -0.06 - 0.2 * raise], head: [0, 0, 0.06 * Math.sin(t * 1.5)] });
      g.setFace(raise > 0.5 ? 'serious' : 'neutral');
      cam(C, T, u, [0.6, 5.2, -3.5], [0.3, 4.9, -6], [0, 4.4, -14], null, 42);
      S.sun.target.position.set(0, 0, -14); S.sun.position.set(-70, 110, 60);
    } },
    // 8. mom on the porch wagging her finger
    { start: ls('l06'), set: 'streetDay', fx: DAY, run(T, t, u, S, C) {
      const m = show(S.chars.mom);
      m.at(1.2, 1.0, -26.8, 0).pose({ lean: 0.18, armR: [-2.0, 0, -0.25 + Math.sin(t * 14) * 0.25], head: [0.22, 0, Math.sin(t * 7) * 0.05] });
      m.setFace('serious');
      cam(C, T, u, [0.2, 3.6, -19.6], [0.4, 3.7, -20.8], [1.1, 6.0, -27], null, 46, 0.03);
      S.sun.target.position.set(0, 0, -26); S.sun.position.set(-70, 110, 60);
    } },
    // 9. flashback: the promise at age five
    { start: ls('l07'), set: 'living', fx: { exposure: 1.05, bloom: [0.55, 0.7, 0.7], vignette: 0.9, sat: 0.75, sepia: 0.35 }, run(T, t, u, S, C) {
      const m = show(S.chars.mom), g = show(S.chars.girl), d = show(S.chars.dad);
      g.root.scale.setScalar(0.62);
      const reach = smooth(0.12, 0.42, u);
      m.at(-1.7, 0, 10, 1.07).pose({ lean: 0.34 * reach, armL: [-1.15 * reach, 0, 0.22 * reach], head: [0.26 * reach, 0, 0.08] });
      m.setFace(u > 0.55 ? 'smile' : 'serious');
      g.at(1.3, 0, 10, -1.07).pose({ armR: [-1.5 * reach, 0, -0.18 * reach], head: [-0.32, 0, 0], bob: Math.abs(Math.sin(t * 3)) * 0.04 });
      g.setFace(u > 0.55 ? 'sweet' : 'happy');
      d.at(-2.8, 1.34, 3.2, 0.15).pose({ sit: true, head: [0.05, 0.2, 0.06], armL: [-0.5, 0, 0.1], armR: [-0.5, 0, -0.1] });
      d.setFace('smile');
      cam(C, T, u, [0.6, 3.9, 21], [0.4, 3.8, 19.4], [-0.1, 3.5, 10], null, 48, 0.03);
    } },
    // 10. the house at night
    { start: ls('l08'), set: 'streetNight', fx: NIGHT, run(T, t, u, S, C) {
      cam(C, T, u, [-7, 9.5, 10], [-3.5, 7.8, 2], [0, 6.2, -30], null, 52, 0.04);
      S.sun.target.position.set(0, 0, -25); S.sun.position.set(-60, 120, 40);
      S.porchLight.intensity = 45 * (0.8 + 0.2 * Math.sin(T * 9) * Math.sin(T * 3.1));
      S.hero.grey.glow.emissiveIntensity = 0; S.hero.grey.slab.position.z = 0; S.doorFill.intensity = 0;
    } },
    // 11. clock: three o'clock
    { start: w('l08', 5), set: 'bedroom', fx: { ...NIGHT, bloom: [0.6, 0.5, 0.7] }, run(T, t, u, S, C) {
      S.secHand.rotation.z = -Math.floor(t * 1.0 + 1) * (Math.PI / 30);
      cam(C, T, u, [S.bx + 0.3, 9.6, 6.6], [S.bx, 9.6, 5.2], [S.bx, 9.6, 0.4], null, 40, 0.02);
    } },
    // 12. she sits up in bed
    { start: w('l08', 9), set: 'bedroom', fx: NIGHT, run(T, t, u, S, C) {
      const g = show(S.chars.girl);
      const up = easeOut(clamp(t / 0.35));
      g.at(S.bx, 0.55, 3.0, 0).pose({ sit: true, lean: lerp(-0.9, 0, up), head: [0, 0.5 * smooth(0.45, 0.8, u), 0], armL: [-0.4, 0, 0.1], armR: [-0.4, 0, -0.1] });
      g.setFace(u > 0.3 ? 'shock' : 'sleep');
      S.blanket.position.set(S.bx, 2.75, 7.4);
      cam(C, T, u, [S.bx + 4.5, 6.4, 14.5], [S.bx + 3.8, 6.1, 13], [S.bx, 4.6, 3.5], null, 44, 0.03);
    } },
    // 13. the normal front door from inside: quiet
    { start: ls('l09'), set: 'hall', fx: HALL, run(T, t, u, S, C) {
      hallReset(S);
      cam(C, T, u, [-4.5, 4.6, 13], [-4.5, 4.5, 11.5], [-4.5, 3.8, 0], null, 44, 0.02);
    } },
    // 14. the grey door, light leaking from its edges
    { start: ls('l10'), set: 'hall', fx: HALL, run(T, t, u, S, C) {
      hallReset(S);
      leak(S, 1.1 + 0.5 * Math.sin(T * 5));
      cam(C, T, u, [4.5, 4.6, 17], [4.5, 4.3, 9.5], [4.5, 3.7, 0], null, 44, 0.02);
    } },
    // 15. KNOCK KNOCK KNOCK
    { start: ls('k01') - 0.15, set: 'hall', fx: { ...HALL, bloom: [0.7, 0.5, 0.7] }, run(T, t, u, S, C) {
      hallReset(S);
      const ks = knocks.filter((k) => k.line === 'k01').map((k) => k.t);
      const hit = kick(T, ks, 1, 0.3);
      S.grey.slab.position.z = hit * 0.12;
      leak(S, 1.6 + Math.abs(hit) * 3.0);
      S.lamp.light.intensity = 30 * (1 - 0.6 * Math.abs(hit)); S.moon.intensity = 0.45; S.amb.intensity = 0.45; S.ceil.intensity = 6;
      cam(C, T, u, [3.4, 3.4, 11.2], [3.6, 3.5, 10.0], [4.5, 3.6, 0], null, 46, 0.02 + Math.abs(hit) * 0.25);
    } },
    // 16. creeping down the stairs
    { start: ls('l11') - 0.3, set: 'hall', fx: HALL, run(T, t, u, S, C) {
      hallReset(S);
      const g = show(S.chars.girl);
      const z = lerp(21, 13.5, u);
      const y = Math.max(0, 1.05 * ((z - 8) / 1.6 + 0.5));
      g.at(-13.2, y, z, Math.PI).pose({ walk: t * 3.6, walkAmp: 0.35, lean: 0.12, head: [0.25, 0.3 * Math.sin(t * 1.3), 0] });
      g.setFace('worried');
      cam(C, T, u, [-7.5, 4.2, 4], [-7.8, 4.6, 5], [-13, 8.5, 17], [-13, 7.2, 14], 50, 0.03);
    } },
    // 17. parents fast asleep
    { start: w('l11', 3), set: 'parents', fx: { ...NIGHT, exposure: 1.4 }, run(T, t, u, S, C) {
      const m = show(S.chars.mom), d = show(S.chars.dad);
      for (const [c, x] of [[m, S.bx - 2.6], [d, S.bx + 2.6]]) {
        c.root.position.set(x, 3.55, 6.5); c.root.rotation.set(-Math.PI / 2, 0, 0); c.pose({ head: [0, 0, 0.12 * (x < S.bx ? 1 : -1)] }); c.setFace('sleep');
      }
      S.blanket.position.set(S.bx, 3.3 + Math.sin(t * 2.4) * 0.04, 7.3);
      S.zzz.forEach((sp, i) => {
        const side = i % 2 ? 1 : -1, ph = (t * 0.45 + i / 6) % 1;
        sp.position.set(S.bx + side * 2.6 + 0.7 + ph * 1.2, 4.7 + ph * 3.2, 1.9 + ph * 0.6);
        sp.scale.setScalar(0.45 + ph * 0.7); sp.material.opacity = Math.sin(ph * Math.PI);
      });
      cam(C, T, u, [S.bx, 11.5, 12.8], [S.bx, 10.6, 11.2], [S.bx, 3.6, 2.4], null, 54, 0.02);
    } },
    // 18. she stands at the grey door and raises her fist
    { start: ls('l12'), set: 'hall', fx: HALL, run(T, t, u, S, C) {
      hallReset(S);
      leak(S, 0.9 + 0.4 * Math.sin(T * 4));
      const g = show(S.chars.girl);
      const raise = smooth(0.4, 0.95, u);
      g.at(4.5, 0, 3.4, Math.PI).pose({ armR: [-1.9 * raise, 0, -0.06], bob: Math.sin(t * 2) * 0.02, head: [0.05, 0, 0] });
      g.setFace('worried');
      cam(C, T, u, [-2, 5.8, 13], [-0.5, 5.4, 11.5], [4.5, 4.2, 1.5], null, 44, 0.03);
    } },
    // 19. she knocks back
    { start: ls('l13'), set: 'hall', fx: HALL, run(T, t, u, S, C) {
      hallReset(S);
      const ks = knocks.filter((k) => k.line === 'k02').map((k) => k.t);
      const g = show(S.chars.girl);
      let a = -1.5;
      for (const k of ks) { const d = T - k + 0.12; if (d > 0 && d < 0.3) a -= 0.25 * Math.sin((d / 0.3) * Math.PI); }
      g.at(4.5, 0, 3.0, Math.PI).pose({ armR: [a, 0, -0.06], head: [0.05, 0, 0] });
      g.setFace('worried');
      S.grey.slab.position.z = kick(T, ks, 0.5, 0.2) * 0.05;
      leak(S, 0.9 + Math.abs(kick(T, ks, 1, 0.25)) * 1.5);
      S.fill.position.set(8, 6, 7); S.fill.intensity = 30;
      cam(C, T, u, [9.6, 5.6, 6.8], [9.1, 5.4, 6.2], [4.5, 4.4, 1.4], null, 42, 0.02);
    } },
    // 20a. the grey door slowly opens
    { start: le('k02') + 0.0, set: 'hall', fx: PORTAL, run(T, t, u, S, C) {
      hallReset(S);
      const k = doorOpen(T);
      S.grey.pivot.rotation.y = -1.45 * k; portalOn(S, k, 70);
      const g = show(S.chars.girl);
      g.at(4.5, 0, 3.2, Math.PI).pose({ armR: [-0.3 * (1 - k), 0, -0.06], head: [-0.05, 0, 0] });
      g.setFace('shock');
      cam(C, T, u, [1.5, 5.0, 14], [2.2, 4.8, 12], [4.5, 3.8, 0], null, 46, 0.03);
    } },
    // 20b. her face in the cold light
    { start: w('l14', 4), set: 'hall', fx: PORTAL, run(T, t, u, S, C) {
      hallReset(S);
      const k = doorOpen(T); S.grey.pivot.rotation.y = -1.45 * k; portalOn(S, k, 14);
      const g = show(S.chars.girl);
      g.at(4.5, 0, 3.2, Math.PI).pose({ head: [0.04, 0, 0] }); g.setFace('shock');
      cam(C, T, u, [4.3, 4.9, -2.4], [4.4, 4.8, -1.4], [4.5, 4.7, 3.2], null, 40, 0.03);
    } },
    // 21a. someone standing in the light
    { start: ls('l15'), set: 'hall', fx: PORTAL, run(T, t, u, S, C) {
      hallReset(S); S.grey.pivot.rotation.y = -1.45; portalOn(S, 1, 60);
      const g = show(S.chars.girl), c = show(S.chars.copy);
      g.at(4.5, 0, 3.4, Math.PI).pose({}); g.setFace('shock');
      const z = lerp(-4.5, -1.3, easeOut(u));
      c.at(4.5, 0, z, 0).pose({ walk: u < 0.8 ? t * 4 : null, walkAmp: 0.3 }); c.setFace('copyNeutral');
      cam(C, T, u, [2.6, 5.6, 9.5], [3.0, 5.4, 8.5], [4.5, 4.4, -0.5], null, 44, 0.03);
    } },
    // 21b. ...was me
    { start: w('l15', 4), set: 'hall', fx: PORTAL, run(T, t, u, S, C) {
      hallReset(S); S.grey.pivot.rotation.y = -1.45; portalOn(S, 1); S.fill.position.set(4.5, 5.5, 7); S.fill.intensity = 45;
      const c = show(S.chars.copy);
      c.at(4.5, 0, 0.9, 0).pose({}); c.setFace('copyNeutral');
      cam(C, T, u, [4.5, 5.0, 7.5], [4.5, 4.9, 5.8], [4.5, 4.7, 0.9], null, 42, 0.02, easeOut);
    } },
    // 22. same hair
    { start: ls('l16'), set: 'hall', fx: CLOSE, run(T, t, u, S, C) {
      hallReset(S); S.grey.pivot.rotation.y = -1.45; portalOn(S, 1, 50); S.fill.position.set(6, 7, 8); S.fill.intensity = 16;
      const c = show(S.chars.copy); c.at(4.5, 0, 0.9, 0).pose({}); c.setFace('copyNeutral');
      cam(C, T, u, [6.2, 6.1, 5.8], [5.8, 6.0, 5.1], [4.5, 5.0, 0.9], null, 34, 0.02);
    } },
    // 23. same hoodie
    { start: w('l16', 2), set: 'hall', fx: CLOSE, run(T, t, u, S, C) {
      hallReset(S); S.grey.pivot.rotation.y = -1.45; portalOn(S, 1, 50); S.fill.position.set(4.5, 5, 8.5); S.fill.intensity = 16;
      const c = show(S.chars.copy); c.at(4.5, 0, 0.9, 0).pose({}); c.setFace('copyNeutral');
      cam(C, T, u, [3.6, 3.5, 5.0], [4.0, 3.5, 4.6], [4.5, 3.4, 0.9], null, 40, 0.02);
    } },
    // 24. same face
    { start: w('l16', 4), set: 'hall', fx: CLOSE, run(T, t, u, S, C) {
      hallReset(S); S.grey.pivot.rotation.y = -1.45; portalOn(S, 1, 50); S.fill.position.set(4.5, 5.6, 8.5); S.fill.intensity = 16;
      const c = show(S.chars.copy); c.at(4.5, 0, 0.9, 0).pose({}); c.setFace('copyNeutral');
      cam(C, T, u, [4.5, 4.75, 4.6], [4.5, 4.72, 4.0], [4.5, 4.66, 0.9], null, 38, 0.015);
    } },
    // 25. her eyes start glowing
    { start: ls('l17'), set: 'hall', fx: { ...CLOSE, bloom: [0.6, 0.35, 0.92] }, run(T, t, u, S, C) {
      hallReset(S); S.grey.pivot.rotation.y = -1.45; portalOn(S, 1, 50); S.fill.position.set(4.5, 5.6, 8.5); S.fill.intensity = 14;
      const c = show(S.chars.copy); c.at(4.5, 0, 0.9, 0).pose({});
      const gl = smooth(ls('l17') + 0.35, w('l17', 4) + 0.2, T);
      c.setFace(gl > 0.05 ? 'evilCalm' : 'copyNeutral', 2.6 * gl);
      cam(C, T, u, [4.5, 4.7, 3.6], [4.5, 4.7, 3.0], [4.5, 4.66, 0.9], null, 34, 0.015, easeOut);
    } },
    // 26. she smiles
    { start: ls('l18'), set: 'hall', fx: CLOSE, run(T, t, u, S, C) {
      hallReset(S); S.grey.pivot.rotation.y = -1.45; portalOn(S, 1, 50); S.fill.position.set(3.5, 5.6, 8.5); S.fill.intensity = 16;
      const c = show(S.chars.copy); c.at(4.5, 0, 0.9, 0).pose({ lean: 0.12 * u, head: [0.05, 0, 0.12 * smooth(0.3, 1, u)] });
      c.setFace(u > 0.3 ? 'evil' : 'evilCalm', 7);
      cam(C, T, u, [3.4, 5.0, 5.2], [3.7, 4.9, 4.4], [4.5, 4.6, 0.9], null, 40, 0.02);
    } },
    // 27a. "thanks"
    { start: w('l18', 4), set: 'hall', fx: CLOSE, run(T, t, u, S, C) {
      hallReset(S); S.grey.pivot.rotation.y = -1.45; portalOn(S, 1, 50); S.fill.position.set(7, 5.6, 8); S.fill.intensity = 16;
      const c = show(S.chars.copy); c.at(4.5, 0, 1.2, 0).pose({ lean: 0.12, head: [0.08, 0.38, 0.12] });
      c.setFace('smirk', 7);
      cam(C, T, u, [7.4, 5.2, 6.4], [7.0, 5.1, 5.8], [4.6, 4.8, 1.6], null, 36, 0.015);
    } },
    // 27b. her scared face
    { start: w('l18', 5), set: 'hall', fx: PORTAL, run(T, t, u, S, C) {
      hallReset(S); S.grey.pivot.rotation.y = -1.45; portalOn(S, 1, 14);
      const g = show(S.chars.girl);
      g.at(4.5, 0, 3.2, Math.PI).pose({ bob: Math.sin(t * 30) * 0.015, head: [0.03, 0, 0] }); g.setFace('scared');
      cam(C, T, u, [4.4, 4.9, -1.6], [4.45, 4.85, -1.0], [4.5, 4.7, 3.2], null, 38, 0.02);
    } },
    // 28. she pulls me inside
    { start: ls('l19'), set: 'hall', fx: PORTAL, run(T, t, u, S, C) {
      hallReset(S); S.grey.pivot.rotation.y = -1.45; portalOn(S, 1, 70); S.fill.position.set(9, 6, 6); S.fill.intensity = 35;
      const g = show(S.chars.girl), c = show(S.chars.copy);
      const grab = smooth(0.0, 0.25, u), yank = easeIn(smooth(0.3, 0.95, u));
      c.at(lerp(4.5, 6.4, yank), 0, lerp(1.0, 2.4, yank), lerp(0, -0.6, yank)).pose({ armR: [-1.4 * grab * (1 - yank * 0.6), 0, 0.2] });
      c.setFace('evil', 7);
      g.at(4.5, lerp(0, 0.6, yank), lerp(3.2, -4.0, yank), Math.PI).pose({ lean: -0.35 * yank, armL: [-2.4 * yank, 0, 0.5], armR: [-2.6 * yank, 0, -0.5] });
      g.setFace('scared');
      cam(C, T, u, [15, 5.2, 7], [14, 5.0, 6.5], [4.5, 3.6, 1.2], null, 44, 0.04);
    } },
    // 29. the door slams; she turns around with glowing eyes
    { start: w('l19', 5), set: 'hall', fx: PORTAL, run(T, t, u, S, C) {
      hallReset(S);
      const close = smooth(SLAM - 0.35, SLAM, T);
      S.grey.pivot.rotation.y = -1.45 * (1 - close * close);
      const lit = T < SLAM ? 1 : 0;
      portalOn(S, lit);
      const hit = kick(T, [SLAM], 1.0, 0.45);
      S.grey.slab.position.z = Math.abs(hit) * 0.08;
      S.lamp.light.intensity = 55 * (T < SLAM + 0.05 ? 1 : 0.55 + 0.45 * smooth(SLAM + 0.3, SLAM + 1.0, T));
      S.fill.position.set(3.5, 6.5, 9); S.fill.intensity = T < SLAM ? 20 : 34;
      const c = show(S.chars.copy);
      const turn = smooth(SLAM + 0.5, SLAM + 1.1, T);
      c.at(5.4, 0, 3.2, Math.PI + 0.3 - turn * (Math.PI + 0.3)).pose({ head: [0, 0, 0] });
      c.setFace(turn > 0.5 ? 'evil' : 'evilCalm', 7);
      cam(C, T, u, [3.0, 4.8, 12.5], [3.2, 4.7, 11.0], [4.5, 4.0, 1.0], null, 46, 0.02 + Math.abs(hit) * 0.4);
    } },
    // 30. breakfast
    { start: ls('l20') - 0.3, set: 'kitchen', fx: { exposure: 1.05, bloom: [0.3, 0.5, 0.85], vignette: 0.35, sat: 1.15 }, run(T, t, u, S, C) {
      const m = show(S.chars.mom), c = show(S.chars.copy);
      const put = smooth(0.25, 0.6, u);
      m.at(lerp(-9.5, -6.2, smooth(0, 0.3, u)), 0, 12.6, Math.PI / 2).pose({ walk: u < 0.3 ? t * 6 : null, armL: [-1.5 + 0.4 * put, 0, 0.1], armR: [-1.5 + 0.4 * put, 0, -0.1], lean: 0.15 * put });
      m.setFace('happy');
      const handX = lerp(-9.5, -6.2, smooth(0, 0.3, u)) + 2.4;
      if (put < 1) S.pancakes.position.set(lerp(handX, 0, put), lerp(5.2, 4.42, put), lerp(12.6, 13.6, put));
      else S.pancakes.position.set(0, 4.42, 13.6);
      c.at(0, 0.6, 16.2, Math.PI).pose({ sit: true, armL: [-0.9, 0, 0.1], armR: [-0.9, 0, -0.1] });
      c.setFace('sweet');
      cam(C, T, u, [-5, 8.2, 3], [-4.2, 7.8, 4.2], [0, 5.0, 14.5], null, 46, 0.03);
    } },
    // 31. mom didn't notice... the copy's eyes flash behind her
    { start: ls('l21'), set: 'kitchen', fx: { exposure: 1.05, bloom: [0.5, 0.5, 0.75], vignette: 0.4, sat: 1.15 }, run(T, t, u, S, C) {
      const m = show(S.chars.mom), c = show(S.chars.copy);
      m.at(-7.6, 0, 10.6, -2.55).pose({ head: [0, 0, 0.1 * Math.sin(t * 3)], armL: [-1.2, 0, 0.2], armR: [-1.2, 0, -0.2], bob: Math.abs(Math.sin(t * 3)) * 0.04 });
      m.setFace('happy');
      S.pancakes.position.set(0, 4.42, 13.6);
      const flash = smooth(0.6, 0.68, u) * (1 - smooth(0.93, 1.0, u));
      c.at(0, 0.6, 16.2, Math.PI).pose({ sit: true, armL: [-0.9, 0, 0.1], armR: [-0.9, 0, -0.1], head: [0, 0.6 * flash, 0] });
      c.setFace(flash > 0.1 ? 'sweetGlow' : 'sweet', 6 * flash);
      cam(C, T, u, [-12.5, 7.0, 3.0], [-12.0, 6.9, 3.8], [-3.0, 5.0, 13.5], null, 50, 0.02);
    } },
    // 32a. the real her, in the dark, knocking
    { start: ls('l22') - 0.2, set: 'void', fx: { exposure: 1.3, bloom: [0.7, 0.6, 0.6], vignette: 0.8, sat: 1.0 }, run(T, t, u, S, C) {
      const g = show(S.chars.girl);
      const kn = (Math.sin(t * Math.PI * 4) > 0.6) ? 0.25 : 0;
      g.at(0, 0, 2.6, Math.PI).pose({ armR: [-1.55 - kn, 0, -0.06], head: [0.05, 0, 0] }); g.setFace('scared');
      S.leakMat.emissiveIntensity = 1.3 + Math.sin(T * 3) * 0.25;
      S.faceFill.intensity = 0;
      cam(C, T, u, [9, 6.5, 14], [6, 5.5, 10.5], [0, 3.6, 1], null, 48, 0.03);
    } },
    // 32b. her face
    { start: w('l22', 2), set: 'void', fx: { exposure: 1.3, bloom: [0.7, 0.6, 0.6], vignette: 0.8, sat: 1.0 }, run(T, t, u, S, C) {
      const g = show(S.chars.girl);
      const kn = (Math.sin(t * Math.PI * 4) > 0.6) ? 0.25 : 0;
      const turn = smooth(0.15, 0.4, u);
      g.at(0, 0, 2.9, lerp(Math.PI, Math.PI * 2 + 0.45, turn)).pose({ armR: [lerp(-1.55 - kn, -0.2, turn), 0, -0.06], head: [0.05, 0, 0], bob: Math.sin(t * 28) * 0.012 * turn });
      g.setFace(turn > 0.5 ? 'scared' : 'worried');
      S.leakMat.emissiveIntensity = 1.3 + Math.sin(T * 3) * 0.25;
      S.faceFill.intensity = 14 * turn;
      cam(C, T, u, [2.8, 5.0, 8.6], [2.3, 4.9, 7.6], [0.2, 4.4, 2.9], null, 40, 0.02);
    } },
    // 33. back on the street at night: another grey door
    { start: ls('l23') - 0.2, set: 'streetNight', fx: NIGHT, run(T, t, u, S, C) {
      cam(C, T, u, [-9, 3.2, 1.5], [-5.5, 3.4, -4.5], [1.5, 6.5, -29], [2.2, 5.4, -29], 50, 0.03, (x) => x);
      S.sun.target.position.set(0, 0, -25); S.sun.position.set(-60, 120, 40);
      S.porchLight.intensity = 45; S.doorFill.intensity = 0;
      S.hero.grey.glow.emissiveIntensity = 0.5 + 0.3 * Math.sin(T * 4); S.hero.grey.slab.position.z = 0;
    } },
    // 34. don't answer
    { start: ls('l24'), set: 'streetNight', fx: { ...NIGHT, bloom: [0.5, 0.5, 0.8], vignette: 0.9 }, run(T, t, u, S, C, fx) {
      const hit = kick(T, [FINAL_KNOCK], 1.0, 0.35);
      S.hero.grey.slab.position.z = Math.abs(hit) * 0.1;
      const fl = T > FINAL_KNOCK ? 1 - smooth(FINAL_KNOCK, FINAL_KNOCK + 0.8, T) : 0;
      S.hero.grey.glow.emissiveIntensity = 1.0 + 0.2 * Math.sin(T * 4) + 1.4 * fl;
      S.porchLight.intensity = 14;
      S.doorFill.intensity = 10 + 8 * fl;
      cam(C, T, u, [2.6, 4.3, -18.8], [2.6, 4.2, -21.0], [2.6, 4.1, -29.5], null, 44, 0.015 + Math.abs(hit) * 0.25, (x) => x);
      fx.fade = smooth(TL.duration - 0.7, TL.duration - 0.1, T);
    } },
  ];
  shots.sort((a, b) => a.start - b.start);
  return { shots, SLAM, FINAL_KNOCK, DOOR_OPEN };
}
