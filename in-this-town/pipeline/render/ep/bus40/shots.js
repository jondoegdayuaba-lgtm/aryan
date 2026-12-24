// Shot list for "In This Town - The Flying School Bus" (Part 40). (Work in progress: set test shots.)
import * as THREE from 'three';
import { lerp, ease, clamp, noise1 } from '/src/lib.js';
import { makeTown, LAKE, CLOUD } from './sets.js';

export const makers = { town: () => makeTown() };
export const captionStyle = { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.35 };
export const style = { roblox: true };

export function buildShots(TL) {
  const shots = [];
  const look = (C, p, l, fov = 50) => { C.position.set(...p); C.up.set(0, 1, 0); C.lookAt(...l); C.fov = fov; C.near = 0.1; C.far = 6000; C.updateProjectionMatrix(); };
  const FX = { exposure: 1.02, bloom: [0.35, 0.5, 0.86], vignette: 0.2, sat: 1.2 };
  // 0: the bus flying over our street
  shots.push({ start: 0, set: 'town', fx: FX, run: (T, t, u, S, C) => { S.reset(); S.light(0, 0); S.fly(0, 34, 0, 0.3, 0, 0.05); look(C, [-26, 30, 24], [0, 34, 0], 46); } });
  // 1: inside-ish: close on the side windows, kids waving
  shots.push({ start: 4, set: 'town', fx: FX, run: (T, t, u, S, C) => { S.reset(); S.light(0, 0); S.fly(0, 34, 0, 0, 0, 0); S.bus.seatKids(1); look(C, [-3, 36.5, 14], [-3, 38.5, 0], 50); } });
  // 2: over the lake, from below and behind
  shots.push({ start: 8, set: 'town', fx: FX, run: (T, t, u, S, C) => { S.reset(); S.light(0, LAKE.z); S.fly(0, 22, LAKE.z - 20, -Math.PI / 2, 0.15, -0.25); look(C, [10, 18, LAKE.z - 60], [0, 18, LAKE.z - 10], 52); } });
  // 3: Nugget close-up
  shots.push({ start: 12, set: 'town', fx: FX, run: (T, t, u, S, C) => { S.reset(); S.light(0, 0); S.nugget.visible = true; S.nugget.position.set(0, 0.3, 0); S.nugget.rotation.y = 0.3; look(C, [0.6, 1.4, 3.2], [0, 0.9, 0], 40); } });
  // 4: the cloud
  shots.push({ start: 16, set: 'town', fx: FX, run: (T, t, u, S, C) => { S.reset(); S.light(CLOUD[0], CLOUD[2]); S.fly(CLOUD[0] - 30, CLOUD[1] - 6, CLOUD[2] + 4, 0, 0, 0.35); look(C, [CLOUD[0] - 20, CLOUD[1] - 14, CLOUD[2] + 60], [CLOUD[0] - 14, CLOUD[1], CLOUD[2]], 50); } });
  return { shots };
}
