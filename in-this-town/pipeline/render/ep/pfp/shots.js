// Profile-picture stills (no captions): one option per second.
import * as THREE from 'three';
import { lerp, lerpV, ease } from '/src/lib.js';
import { makeLibrary, SEATS } from '../library/sets.js';

export const makers = { library: () => makeLibrary() };

export function buildShots() {
  const worldPos = (obj, off = [0, 0, 0]) => { obj.updateWorldMatrix(true, false); const v = new THREE.Vector3(...off); obj.localToWorld(v); return [v.x, v.y, v.z]; };
  const look = (C, p, l, fov) => { C.position.set(...p); C.up.set(0, 1, 0); C.lookAt(...l); C.fov = fov; C.updateProjectionMatrix(); };
  // readers in the dark, all looking at point P, eyes glowing
  const watchers = (S, P, glow = 1.8) => {
    S.readers.forEach((c, i) => {
      const [x, z, ry] = SEATS['r' + i];
      const a = Math.atan2(P[0] - x, P[2] - z) - ry; const yaw = Math.atan2(Math.sin(a), Math.cos(a));
      S.seat(c, 'r' + i, { head: [-0.05, yaw, 0] }); c.setFace('evilCalm', glow); S.readerBooks[i].visible = true;
    });
  };
  const DARK = { exposure: 1.5, bloom: [0.95, 0.5, 0.5], vignette: 0.75, sat: 1.05 };
  const shots = [
    // A: the narrator, scared, lit by her phone; the librarian right behind her
    { start: 0, set: 'library', fx: DARK, run(T, t, u, S, C) {
      S.reset(T, 0); S.setLights(0, { moon: 0.35 });
      Object.values(S.chairs).forEach((c) => { c.visible = false; }); S.backpack.visible = false;
      const g = S.girl; g.root.visible = true; g.at(-0.7, 0, 7.6, Math.PI);
      g.pose({ armL: [-0.15, 0, 0.12], armR: [-0.15, 0, -0.12], head: [-0.05, -0.18, 0.05] }); g.setFace('hush');
      const L = S.lib; L.root.visible = true; L.at(1.15, 0, 9.4, Math.PI + 0.12);
      L.pose({ head: [0.22, 0.1, -0.06], lean: 0.08 }); L.setFace('evilCalm', 1.6);
      watchers(S, [0, 4.6, 1.0], 1.6);
      const hp = worldPos(g.head, [0, 0.62, 0]), lp = worldPos(L.head, [0, 0.62, 0]);
      S.fill.color.set(0xa8c8ff); S.fill.intensity = 3.0; S.fill.distance = 7; S.fill.position.set(hp[0] + 0.5, hp[1] - 0.8, hp[2] - 2.6);
      const mid = [(hp[0] + lp[0]) / 2, (hp[1] + lp[1]) / 2, (hp[2] + lp[2]) / 2];
      look(C, [mid[0] - 0.1, mid[1] + 0.1, mid[2] - 7.8], [mid[0] - 0.12, mid[1] - 0.35, mid[2]], 58);
    } },
    // B: the librarian: glowing eyes, finger to her lips
    { start: 1, set: 'library', fx: { exposure: 1.1, bloom: [0.7, 0.5, 0.6], vignette: 0.7, sat: 1.0 }, run(T, t, u, S, C) {
      S.reset(T, 0.3); S.setLights(0.3, { moon: 0.2 });
      const L = S.lib; L.root.visible = true; L.at(-5.0, 0, 6.8, 0);
      L.pose({ armR: [-1.62, 0, -0.42], head: [0.2, 0, 0], lean: 0.08 }); S.setShush(1); L.setFace('evilCalm', 1.4);
      const hp = worldPos(L.head, [0, 0.62, 0]);
      look(C, [hp[0] + 0.1, hp[1] - 0.1, hp[2] + 6.6], [hp[0], hp[1] - 0.2, hp[2]], 42);
    } },
    // C: Leo in the dark, red cap, glowing eyes
    { start: 2, set: 'library', fx: { ...DARK, bloom: [0.6, 0.4, 0.6], exposure: 1.7 }, run(T, t, u, S, C) {
      S.reset(T, 0); S.setLights(0, { moon: 0.45 });
      const c = S.leo; c.root.visible = true; c.at(0, 0, 6.0, Math.PI); c.pose({ head: [0.12, -0.1, 0] }); c.setFace('evilCalm', 1.1);
      const hp = worldPos(c.head, [0, 0.62, 0]);
      S.fill.color.set(0xff5a3a); S.fill.intensity = 6; S.fill.distance = 8; S.fill.position.set(hp[0] - 2.2, hp[1] + 1.8, hp[2] + 1.2);
      look(C, [hp[0] - 0.5, hp[1] + 0.2, hp[2] - 6.4], [hp[0] - 0.05, hp[1] + 0.05, hp[2]], 46);
    } },
    // B2: arm wider: glowing eyes, finger to her lips
    { start: 3, set: 'library', fx: { exposure: 1.1, bloom: [0.7, 0.5, 0.6], vignette: 0.7, sat: 1.0 }, run(T, t, u, S, C) {
      S.reset(T, 0.3); S.setLights(0.3, { moon: 0.2 });
      const L = S.lib; L.root.visible = true; L.at(-5.0, 0, 6.8, 0);
      L.pose({ armR: [-1.4, 0, -0.78], head: [0.2, 0, 0], lean: 0.08 }); S.setShush(1); L.setFace('evilCalm', 1.4);
      const hp = worldPos(L.head, [0, 0.62, 0]);
      look(C, [hp[0] + 0.1, hp[1] - 0.1, hp[2] + 6.6], [hp[0], hp[1] - 0.2, hp[2]], 42);
    } },
  ];
  return { shots };
}
