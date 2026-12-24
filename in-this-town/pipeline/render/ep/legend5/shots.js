// Shot list for "Town Legends #5: The Lost and Found": a storyteller's snowy winter legend. The little station's
// Lost & Found chest (a white winter day), the frozen pond and Mia's red mitten, a snowy night behind the ticket booth,
// the bobbing flashlight and old Mr. Pip with his sack, his night walk through town, a sepia flashback (the boy, his dad,
// the steam train, the silver watch slipping through the crack), the whole town waiting in the dark with flashlights,
// the search, the watch under the last board, and Mia walking with him now. Filmic grade, grain, name chips, end card.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1, rng } from '/src/lib.js';
import { makeTown, PLAT, PL, PD, PY, BOARD_W, BOOTH, BOX, POND, STREET } from './sets.js';

export const makers = { town: () => makeTown() };
export const captionStyle = { size: 88, weight: 900, stroke: 0.16, shadow: 0.55, y: 0.73, color: '#ffffff', voiceColor: '#ffd780', voiceScale: 1.15 };
export const style = { roblox: true };

const EXTRA = [];
let END = 0;

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s, le = (id) => line(id).e, w = (id, i) => line(id).words[i].s;
  // a talking mouth: open on the words of a line, closed between them
  const talk = (T, id, open, shut) => { const L = line(id); if (!L || T < L.s || T > L.e + 0.05) return shut; const on = L.words.some((x) => T >= x.s && T <= x.e + 0.03); return on && Math.sin(T * 26) > -0.35 ? open : shut; };
  const shots = [];
  const add = (start, fx, run, x2 = null) => { EXTRA[shots.length] = x2; shots.push({ start, set: 'town', fx, run: (T, t, u, S, C, f) => { run(T, t, u, S, C, f); S.snowLayout(C); } }); };
  const cam = (C, T, u, a, b, la, lb, fov = 42, shake = 0.02, e = ease) => {
    const k = e(clamp(u)); const p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    C.position.set(p[0] + noise1(T * 0.9, 1) * shake, p[1] + noise1(T * 0.8, 2) * shake, p[2] + noise1(T * 0.7, 3) * shake);
    C.up.set(0, 1, 0); C.lookAt(l[0] + noise1(T * 0.6, 4) * shake * 0.6, l[1] + noise1(T * 0.5, 5) * shake * 0.6, l[2]);
    C.fov = fov; C.near = 0.1; C.far = 5000; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
  };
  const face = (from, to) => Math.atan2(to[0] - from[0], to[1] - from[1]);
  const headOf = (c) => { c.root.updateMatrixWorld(true); const m = new THREE.Vector3(); c.head.getWorldPosition(m); m.y += 0.6 * c.root.scale.y; return m; };
  const AIMK = 1.6;
  const aim = (C, T, c, off, lo = [0, -0.2, 0], fov = 40, shake = 0.012) => {
    const h = headOf(c); off = off.map((v) => v * AIMK);
    C.position.set(h.x + off[0] + noise1(T * 0.9, 1) * shake, h.y + off[1] + noise1(T * 0.8, 2) * shake, h.z + off[2]); C.up.set(0, 1, 0);
    C.lookAt(h.x + lo[0], h.y + lo[1], h.z + lo[2]); C.fov = fov; C.near = 0.1; C.far = 5000; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
  };
  // in front of a character (at its facing), dist away, side to its left (+) or right (-), up from the head
  const front = (c, ry, dist, side = 0, up = 0) => [Math.sin(ry) * dist + Math.cos(ry) * side, up, Math.cos(ry) * dist - Math.sin(ry) * side];
  const ots = (C, T, fr, bk, dist, side, up, mix, fov, shake = 0.01) => {
    const f = headOf(fr), b = headOf(bk); const d = f.clone().sub(b); d.y = 0; d.normalize();
    const pr = new THREE.Vector3(-d.z, 0, d.x);
    const p = f.clone().addScaledVector(d, dist).addScaledVector(pr, side); p.y += up;
    C.position.set(p.x + noise1(T * 0.9, 1) * shake, p.y + noise1(T * 0.8, 2) * shake, p.z); C.up.set(0, 1, 0); C.lookAt(f.clone().lerp(b, mix));
    C.fov = fov; C.near = 0.1; C.far = 5000; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
  };
  const DAY = { exposure: 1.0, bloom: [0.28, 0.5, 0.88], vignette: 0.4, sat: 1.06, sepia: 0.05 };
  const NIGHT = { exposure: 1.3, bloom: [0.55, 0.5, 0.78], vignette: 0.5, sat: 1.08, sepia: 0.0 };
  const DARK = { exposure: 1.45, bloom: [0.6, 0.5, 0.75], vignette: 0.55, sat: 1.05, sepia: 0.0 };
  const PAST = { exposure: 1.12, bloom: [0.38, 0.5, 0.85], vignette: 0.7, sat: 0.55, sepia: 0.85 };
  const town = (S, T, m, c, snow = true, size = [44, 26, 44]) => { S.reset(m); S.sunAt(c[0], c[2], 0.6); S.snowfall(c, T, size, snow); };
  const P = (S, c, x, z, ry, pose = {}, f = 'neutral') => S.put(c, x, z, ry, pose, f, PY);     // on the platform
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const ST = (x, z) => [STREET[0] + x, STREET[1] + z];   // a point on the night street
  const PO = (x, z) => [POND[0] + x, POND[1] + z];       // a point on the pond
  // walk from a to b between t0 and t1 (x, z, ry and the walk phase)
  const walk = (T, a, b, t0, t1, rate = 6) => { const k = clamp((T - t0) / (t1 - t0)); const x = lerp(a[0], b[0], k), z = lerp(a[1], b[1], k); return { x, z, ry: face(a, b), go: k > 0 && k < 1, ph: T * rate }; };
  // Pip with his sack; his flashlight in the right hand (k: on)
  const pip = (S, T, x, z, ry, pose, f, at = null, k = 1, y = PY) => {
    S.put(S.pip, x, z, ry, { armR: [-1.15, 0, -0.05], ...pose }, f, y); S.sack.visible = true;
    if (at) S.aimLight(S.pipLight, S.pip, at, true, k);
  };
  const mia = (S, x, z, ry, pose, f, y = PY) => S.put(S.mia, x, z, ry, pose, f, y);
  const kneel = (c) => ({ legL: [Math.PI / 2, 0, 0], legR: [Math.PI / 2, 0, 0] });
  const KY = (c) => PY - 1.9 * c.o.scale;   // kneeling height
  // the crowd, waiting on the platform in the dark, facing +x (where Mr. Pip comes from)
  const CPOS = [[11.6, -2.8], [9.8, -2.2], [7.8, -2.8], [9.6, -0.6], [11.8, -1.3], [9.8, 0.9], [7.8, -1.0], [11.8, 1.4], [9.7, 2.5], [7.8, 0.8], [11.9, 2.9], [7.9, 2.6]];
  const crowd = (S, T, lit = 0, at = [18, PY + 3.2, 0.3], cheer = 0, skip = []) => {
    S.crowd.forEach((c, i) => {
      if (skip.includes(i)) return;
      const [x, z] = CPOS[i]; const ry = face([x, z], [at[0], at[2]]) + Math.sin(T * 0.5 + i) * 0.06;
      const k = lit > 0 ? clamp((lit - i * 0.05) / 0.12) : 0;
      const up = cheer * (0.75 + 0.25 * Math.sin(T * 7 + i * 1.7));
      P(S, c, x, z, ry, { armR: k > 0 ? [lerp(-1.2, -2.7, up), 0, -0.05] : [-0.1, 0, -0.06], armL: [lerp(-0.1, -2.8, up), 0, lerp(0.06, -0.35, up)], bob: cheer * Math.abs(Math.sin(T * 6 + i)) * 0.25 },
        cheer > 0.5 ? (i % 3 ? 'hugeGrin' : 'laugh') : k > 0 ? (i % 2 ? 'smile' : 'happy') : (i % 2 ? 'smile' : 'sweet'));
      if (k > 0) S.aimLight(S.crowdLights[i], c, V(at[0] + Math.sin(i * 2.1) * 1.2, at[1] - 0.4 + Math.cos(i * 1.3) * 0.6, at[2] + Math.sin(i * 1.7) * 1.4), true, k);
    });
  };
  // night with the platform lamps out (only the moon, the windows and the flashlights)
  const dark = (S) => { S.lampLights.forEach((l) => { l.intensity = 0; }); S.lampHeads.forEach((h) => { h.emissiveIntensity = 0; }); S.hemi.intensity = 1.35; S.sun.intensity = 0.95; };

  // ===== THE LEGEND =====
  // 1. "In this town, the Lost and Found at the train station...": the little snowy station from across the tracks
  add(0, DAY, (T, t, u, S, C) => {
    town(S, T, 'day', [-4, 8, 8]);
    S.setClock(10, 10);
    P(S, S.crowd[5], 0.8, 1.6, -0.5, { armL: [-1.0, 0, 0.3], armR: [-1.0, 0, -0.3], head: [0.25, 0, 0] }, 'smile');
    P(S, S.crowd[6], -10.5, 1.2, 0.6, { armL: [-0.2, 0, 0.1] }, 'happy');
    { const k = walk(T, [-22, 2.2], [-15, 2.2], 0, 4); P(S, S.crowd[10], k.x, k.z, k.ry, { walk: k.ph, walkAmp: 0.5 }, 'smile'); }
    cam(C, T, u, [-3.0, 4.6, 44], [-4.4, 4.2, 31], [-4.5, 5.6, -2], [-4.6, 5.0, -2], 46, 0.02);
  }, { chip: true });
  // 2. "...always has the thing you lost.": the chest under its sign; the lid opens on a heap of lost things
  const tLid1 = w('n01', 12);
  add(w('n01', 4) - 0.1, DAY, (T, t, u, S, C) => {
    town(S, T, 'day', [-5, 6, 0], true, [24, 16, 24]);
    S.lid.rotation.x = -1.85 * easeOut(clamp((T - tLid1) / 0.45));
    S.glint([BOX[0] + 0.6, PY + 2.6, BOX[1] + 0.2], 1.6, Math.sin(clamp((T - tLid1 - 0.3) / 0.5) * Math.PI) * 0.8, T);
    cam(C, T, u, [BOX[0] + 3.0, PY + 5.2, 11.5], [BOX[0] + 1.6, PY + 4.4, 8.4], [BOX[0], PY + 4.0, BOX[1]], [BOX[0], PY + 2.9, BOX[1]], 44, 0.012);
  }, { time: { text: '📦 ALWAYS HAS YOUR THING', t0: w('n01', 11) } });
  // 3. "Even if you lost it on the other side of town.": a man on a far street drops his keys and walks on
  const tDrop = w('n02', 3);
  add(ls('n02') - 0.1, DAY, (T, t, u, S, C) => {
    const m = S.crowd[9];
    town(S, T, 'day', [STREET[0], 8, 0]);
    const z = -8 + (T - ls('n02')) * 2.4, x = 2.2;
    S.put(m, ST(x, 0)[0], ST(0, z)[1], 0, { walk: T * 6, walkAmp: 0.55, armL: [-0.3, 0, 0.06] }, 'happy');
    S.streetKeys.visible = true;
    { const h = S.hand(m, true); const zf = -8 + (tDrop - ls('n02')) * 2.4; const f = clamp((T - tDrop) / 0.35);
      if (T < tDrop) S.streetKeys.position.set(h.x - STREET[0], h.y - 0.5, h.z - STREET[1]);
      else S.streetKeys.position.set(x + 1.5, lerp(2.1, 0.08, f * f), zf - 0.4); S.streetKeys.rotation.set(0, T < tDrop ? 0 : 0.7, 0); }
    const back = smooth(w('n02', 7), w('n02', 10) + 0.3, T);
    cam(C, T, u, [STREET[0] + 7.5, 4.0, STREET[1] + z + 11.5], null, [STREET[0] + 2.6, 2.8, STREET[1] + z - 1], null, 44, 0.015);
    if (back > 0) cam(C, T, back, [STREET[0] + 7.5, 4.0, STREET[1] + z + 11.5], [STREET[0] + 9, 16, STREET[1] + z + 30], [STREET[0] + 2.6, 2.8, STREET[1] + z - 1], [STREET[0], 2, STREET[1] + z - 20], 44, 0.015);
  }, { time: { text: '🗺️ THE OTHER SIDE OF TOWN', t0: w('n02', 7) } });
  // 4. "Even if you only lost it last night.": the next morning, he opens the chest and there they are
  add(w('n02', 11) - 0.1, DAY, (T, t, u, S, C) => {
    const m = S.crowd[9];
    town(S, T, 'day', [-5, 6, 0], true, [24, 16, 24]);
    S.lid.rotation.x = -1.85;
    const t0 = w('n02', 14), lift = easeOut(clamp((T - t0) / 0.5));
    P(S, m, BOX[0] + 2.3, BOX[1] + 1.0, -Math.PI / 2 + 0.35, { armR: [lerp(-1.0, -2.3, lift), 0, -0.1], armL: [-0.9, 0, 0.3], head: [lerp(0.35, -0.15, lift), 0, 0] }, lift > 0.3 ? 'shock' : 'stare');
    S.streetKeys.visible = true;
    { const h = S.hand(m, true); if (lift > 0) S.streetKeys.position.set(h.x - STREET[0], h.y - 0.35, h.z - STREET[1]); else S.streetKeys.position.set(BOX[0] + 0.6 - STREET[0], PY + 1.95, BOX[1] + 0.3 - STREET[1]); S.streetKeys.rotation.set(lift > 0 ? 1.2 : 0, 0.3, 0); }
    if (lift > 0) { const h = S.hand(m, true); S.glint([h.x, h.y - 0.4, h.z + 0.3], 1.4, Math.sin(clamp((T - t0 - 0.3) / 0.5) * Math.PI) * 0.9, T * 2); }
    cam(C, T, u, [BOX[0] - 3.6, PY + 5.4, BOX[1] + 14.0], [BOX[0] - 3.0, PY + 5.1, BOX[1] + 12.6], [BOX[0] + 1.0, PY + 3.4, BOX[1] + 0.6], null, 44, 0.012);
  }, { time: { text: '☀️ THE NEXT MORNING', t0: w('n02', 11) } });
  // 5. "When Mia lost her lucky red mitten at the frozen pond,": skating; a mitten flies off and lands on the ice
  const tFly = w('n03', 6) - 0.05;
  add(ls('n03') - 0.1, { ...DAY, exposure: 1.02 }, (T, t, u, S, C) => {
    town(S, T, 'day', [POND[0], 8, POND[1]]);
    const t0 = ls('n03') - 0.1, x = lerp(-10, 9, clamp((T - t0) / 3.3)), z = 1.6 + Math.sin((T - t0) * 0.9) * 1.2;
    const [px, pz] = PO(x, z);
    const flail = smooth(tFly - 0.25, tFly, T) * (1 - smooth(tFly + 0.3, tFly + 0.7, T));
    S.put(S.mia, px, pz, 0.75, { walk: T * 3.0, walkAmp: 0.3, lean: 0.22, armL: [-0.2, 0, -1.1], armR: [lerp(-0.1, -2.6, flail), 0, lerp(1.1, 0.4, flail)] }, T > tFly + 0.4 ? 'laugh' : 'hugeGrin');
    S.mittens[1].visible = T < tFly;
    if (T >= tFly) { const f = clamp((T - tFly) / 0.8); const x0 = lerp(-10, 9, clamp((tFly - t0) / 3.3)); const [ax, az] = PO(x0, 1.6);
      S.flyMitten.visible = true; S.flyMitten.position.set(ax + lerp(0.5, -3.5, f), 3.4 + f * 2.4 - f * f * 5.5, az + lerp(0.6, -1.4, f)); S.flyMitten.rotation.set(f * 8, f * 5, 0);
      if (f >= 1) { S.flyMitten.position.y = 0.32; S.flyMitten.rotation.set(Math.PI / 2, 0, 0.6); } }
    { const k = walk(T, PO(8, -8), PO(-6, -7), t0, t0 + 4, 3); S.put(S.crowd[3], k.x, k.z, k.ry, { walk: k.ph, walkAmp: 0.3, lean: 0.2, armL: [-0.2, 0, -0.9], armR: [-0.2, 0, 0.9] }, 'happy'); }
    { const k = walk(T, PO(-14, -8), PO(-2, -9), t0, t0 + 4, 3); S.put(S.crowd[7], k.x, k.z, k.ry, { walk: k.ph, walkAmp: 0.3, lean: 0.2 }, 'smile'); }
    cam(C, T, u, [px + 4.0, 3.8, pz + 10.0], null, [px - 0.5, 2.6, pz], null, 44, 0.02);
  }, { name: { text: 'MIA', t0: w('n03', 1), y: 0.14 } });
  // 6. "it was in the box by morning.": Mia opens the chest; her mitten is lying right on top
  const tLid2 = w('n03', 13);
  add(w('n03', 11) - 0.1, DAY, (T, t, u, S, C) => {
    town(S, T, 'day', [-5, 6, 0], true, [24, 16, 24]);
    const op = easeOut(clamp((T - tLid2) / 0.45)); S.lid.rotation.x = -1.85 * op; S.boxMitten.visible = true; S.mittens[1].visible = false;
    mia(S, BOX[0] + 0.3, BOX[1] + 1.9, Math.PI, { armL: [lerp(-1.2, -2.5, op), 0, 0.15], armR: [lerp(-1.2, -2.4, op), 0, -0.15], head: [0.45, 0, 0] }, op > 0.6 ? 'gasp' : 'stare');
    cam(C, T, u, [BOX[0] + 4.2, PY + 6.6, BOX[1] + 8.6], [BOX[0] + 3.6, PY + 6.2, BOX[1] + 7.6], [BOX[0], PY + 2.2, BOX[1] + 0.4], null, 44, 0.01);
  }, { time: { text: '☀️ BY MORNING', t0: w('n03', 16) } });
  // 7. "Folded. And still warm.": close on the folded mitten; a little steam rises off it
  add(w('n03', 18) - 0.15, { ...DAY, bloom: [0.35, 0.5, 0.85] }, (T, t, u, S, C) => {
    town(S, T, 'day', [-5, 6, 0], true, [24, 16, 24]);
    S.lid.rotation.x = -1.85; S.boxMitten.visible = true;
    const mp = V(BOX[0] - 0.2, PY + 1.9, BOX[1] + 0.25); S.steamAt(mp, T, smooth(w('n03', 20) - 0.2, w('n03', 21), T));
    cam(C, T, u, [mp.x + 0.8, mp.y + 3.6, mp.z + 2.6], [mp.x + 0.6, mp.y + 3.1, mp.z + 2.1], [mp.x, mp.y + 0.1, mp.z], [mp.x, mp.y + 0.2, mp.z], 40, 0.006);
  }, { time: { text: '♨️ STILL WARM', t0: w('n03', 20) } });
  // 8. "Mia, who was nine, decided to find out who was putting it there.": Mia with the mitten, narrowing her eyes
  add(ls('n04') - 0.1, DAY, (T, t, u, S, C) => {
    town(S, T, 'day', [-5, 6, 0], true, [24, 16, 24]);
    S.lid.rotation.x = -1.85; S.mittens[1].visible = false;
    const look = T > w('n04', 8) ? Math.sin((T - w('n04', 8)) * 5) * 0.6 : 0;
    mia(S, BOX[0] + 0.6, BOX[1] + 2.6, 0.15, { armR: [-1.9, 0, 0.15], armL: [-0.3, 0, 0.1], head: [0, look, 0] }, T < w('n04', 4) ? 'stare' : T < w('n04', 8) ? 'determined' : 'serious');
    { const h = S.hand(S.mia, true); S.flyMitten.visible = true; S.flyMitten.position.set(h.x, h.y + 0.45, h.z + 0.1); S.flyMitten.rotation.set(0, 0, 0); }
    aim(C, T, S.mia, lerpV([1.0, -0.4, 6.2], [0.8, -0.45, 5.2], ease(u)), [0, -0.8, 0], 40);
  }, { name: { text: 'MIA · AGE 9', t0: w('n04', 0), y: 0.14 } });
  // 9. "So one snowy night, she hid behind the ticket booth,": tiptoeing along the dark platform to the booth
  const tHid = w('n05', 5);
  add(ls('n05') - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [-12, 8, 2], true, [30, 20, 30]); S.setClock(11, 58);
    const k = walk(T, [-8.0, 0.8], [BOOTH[0] - 2.1, BOOTH[1] + 0.3], ls('n05'), tHid + 0.1, 5);
    const at = T > tHid + 0.15;
    mia(S, k.x, k.z, at ? Math.PI / 2 : k.ry, at ? { armL: [-0.4, 0, 0.3], armR: [-1.4, 0, -0.2], tilt: 0.2, head: [0, 0, 0.1] } : { walk: k.ph, walkAmp: 0.4, armL: [-0.8, 0, 0.2], armR: [-0.8, 0, -0.2], bob: 0.15 }, at ? 'nervous' : 'determined');
    cam(C, T, u, [-13.0, PY + 4.6, 17.0], [-14.0, PY + 4.2, 14.5], [-14.0, PY + 2.6, -0.6], [-15.0, PY + 2.4, -0.6], 44, 0.012);
  }, { time: { text: '🌙 ONE SNOWY NIGHT', t0: w('n05', 1) } });
  // 10. "...and waited.": close on Mia, pressed to the booth, her breath puffing in the cold
  add(w('n05', 10) - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [-14, 6, 0], true, [20, 14, 20]); S.setClock(11, 59);
    const ry = 0.35;
    mia(S, BOOTH[0] - 2.1, BOOTH[1] + 0.3, ry, { armL: [-0.4, 0, 0.3], armR: [-1.4, 0, -0.2], head: [0, 0.25 + Math.sin(T * 1.6) * 0.15, 0] }, Math.sin(T * 2.3) > 0.85 ? 'shut' : 'nervous');
    const hd = headOf(S.mia); S.steamAt(V(hd.x + 0.55, hd.y - 0.85, hd.z + 0.25), T * 1.4, 0.6);
    aim(C, T, S.mia, lerpV(front(S.mia, ry, 5.4, -0.8, -0.3), front(S.mia, ry, 4.6, -0.7, -0.35), ease(u)), [0, -0.7, 0], 40);
  });
  // 11. "At midnight,": the canopy clock ticks to twelve
  const tTwelve = w('n06', 1);
  add(ls('n06') - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [0, 8, 4], true, [20, 16, 20]);
    const j = smooth(tTwelve, tTwelve + 0.1, T); S.setClock(11, 59 + j);
    cam(C, T, u, [0.9, PY + 4.6, 10.5], [0.6, PY + 5.0, 8.6], [0, PY + 5.7, 2.8], [0, PY + 5.7, 2.8], 40, 0.01);
  }, { time: { text: '🕛 MIDNIGHT', t0: tTwelve } });
  // 12. "a little flashlight came bobbing down the empty platform.": a long look down the platform; a light bobs closer
  add(w('n06', 4) - 0.12, DARK, (T, t, u, S, C) => {
    town(S, T, 'night', [8, 8, 0], true, [40, 18, 20]); S.setClock(12, 0);
    const k = walk(T, [31, 0.6], [20.5, 0.4], w('n06', 4) - 0.12, ls('n07') + 0.1, 5.5);
    const bob = Math.sin(k.ph) * 0.18;
    pip(S, T, k.x, k.z, k.ry, { walk: k.ph, walkAmp: 0.45, armR: [-1.05 + bob, 0, -0.05] }, 'neutral', V(k.x - 6, PY, k.z + Math.sin(T * 2.2) * 1.2));
    cam(C, T, u, [-11.6, PY + 3.3, 1.8], [-10.4, PY + 3.25, 1.7], [22, PY + 2.4, 0.3], null, 22, 0.008);
  });
  // 13. "It was old Mr. Pip, the station master,": under a lamp, the old station master with his sack
  add(ls('n07') - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [8, 8, 0], true, [24, 16, 24]); S.setClock(12, 0);
    const k = walk(T, [11.5, 0.5], [7.0, 0.3], ls('n07') - 0.1, w('n07', 8) + 0.1, 5.5);
    pip(S, T, k.x, k.z, k.ry, { walk: k.ph, walkAmp: 0.45 }, 'sweet', V(k.x - 5, PY, k.z));
    aim(C, T, S.pip, lerpV([-5.6, -0.7, 4.6], [-4.8, -0.8, 3.8], ease(u)), [0, -1.2, 0], 42);
  }, { name: { text: 'MR. PIP · STATION MASTER', t0: w('n07', 3), y: 0.14 } });
  // 14. "with a sack full of lost mittens, keys and teddy bears.": at the chest, he fills it from his sack
  const ITEMS = [[w('n07', 13) - 0.3, 'mitten'], [w('n07', 15) - 0.25, 'keys'], [w('n07', 17) - 0.25, 'ted']];
  add(w('n07', 8) - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [-4, 6, 0], true, [24, 16, 24]); S.setClock(12, 1);
    S.lid.rotation.x = -1.85; S.boxLight.intensity = 5;
    let cur = null, ph = 0; for (const [t0, it] of ITEMS) if (T >= t0) { cur = it; ph = clamp((T - t0) / 0.5); }
    const reach = cur ? Math.sin(ph * Math.PI * 0.999) : 0;
    pip(S, T, BOX[0] + 2.4, BOX[1] + 0.6, -Math.PI / 2 + 0.1, { armR: [lerp(-2.7, -1.1, ph), 0, lerp(0.5, 0.05, ph)], armL: [-0.6, 0, 0.2], head: [0.35, 0, 0] }, ph > 0.8 ? 'smile' : 'sweet');
    S.pipLight.g.visible = false;
    const h = S.hand(S.pip, true);
    S.flyMitten.visible = cur === 'mitten'; S.streetKeys.visible = cur === 'keys'; S.handTed.visible = cur === 'ted';
    if (cur === 'mitten') { S.flyMitten.position.set(h.x, h.y - 0.3, h.z); S.flyMitten.rotation.set(0, 0, 0.3); }
    if (cur === 'keys') { S.streetKeys.position.set(h.x - STREET[0], h.y - 0.25, h.z - STREET[1]); S.streetKeys.rotation.set(1.3, 0, 0); }
    if (cur === 'ted') { S.handTed.position.set(h.x, h.y - 1.0, h.z); S.handTed.rotation.set(0, -Math.PI / 2 + 0.9, 0); }
    // the big lantern-lit view: Pip, his sack and the chest
    cam(C, T, u, [BOX[0] - 4.4, PY + 5.4, BOX[1] + 12.4], [BOX[0] - 3.8, PY + 5.0, BOX[1] + 11.0], [BOX[0] + 1.2, PY + 2.8, BOX[1] + 0.3], null, 44, 0.01);
    void reach;
  }, { time: { text: '🧤🔑🧸 A SACK OF LOST THINGS', t0: w('n07', 10) } });
  // 15. "Mr. Pip?!": Mia jumps out from behind the booth; his flashlight swings round onto her
  const MIAQ = [BOOTH[0] + 5.2, BOOTH[1] + 1.2], PIPQ = [BOX[0] + 2.4, BOX[1] + 0.6];
  add(ls('m1') - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [-8, 6, 0], true, [24, 16, 24]); S.setClock(12, 2);
    S.lid.rotation.x = -1.85; S.boxLight.intensity = 5;
    const k = walk(T, [BOOTH[0] - 1.6, BOOTH[1] + 1.8], MIAQ, ls('m1') - 0.1, w('m1', 1), 8);
    mia(S, k.x, k.z, face([k.x, k.z], PIPQ), k.go ? { walk: k.ph, walkAmp: 0.6 } : { armL: [-2.6, 0, -0.3], armR: [-1.4, 0, 0.1], bob: Math.abs(Math.sin(T * 9)) * 0.15 }, talk(T, 'm1', 'yell', 'gasp'));
    const turn = smooth(ls('m1') + 0.1, ls('m1') + 0.5, T);
    pip(S, T, PIPQ[0], PIPQ[1], lerp(-Math.PI / 2 + 0.1, face(PIPQ, MIAQ), turn), { armL: [lerp(-0.6, -1.6, turn), 0, 0.4] }, turn > 0.3 ? 'shock' : 'sweet', V(k.x, PY + 2.2, k.z));
    ots(C, T, S.pip, S.mia, 4.2, -2.8, 1.2, 0.9, 40);
  });
  // 16. "You find all of them?": Mia, amazed, in his flashlight beam
  add(w('m1', 2) - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [-8, 6, 0], true, [24, 16, 24]); S.setClock(12, 2);
    const ry = face(MIAQ, PIPQ);
    mia(S, MIAQ[0], MIAQ[1], ry, { armL: [-1.3, 0, 0.5], armR: [-1.3, 0, -0.5] }, talk(T, 'm1', 'yell', 'starry'));
    pip(S, T, PIPQ[0], PIPQ[1], face(PIPQ, MIAQ), {}, 'smile', V(MIAQ[0], PY + 0.4, MIAQ[1]), 0.4);
    aim(C, T, S.mia, lerpV(front(S.mia, ry, 3.6, -3.2, -0.4), front(S.mia, ry, 3.1, -2.8, -0.45), ease(u)), [0, -0.7, 0], 40);
  });
  // 17. "Every single night.": Mr. Pip, warm and a little shy about it
  add(ls('p1') - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [-4, 6, 0], true, [24, 16, 24]); S.setClock(12, 3);
    S.lid.rotation.x = -1.85; S.boxLight.intensity = 5;
    const ry = face(PIPQ, MIAQ);
    pip(S, T, PIPQ[0], PIPQ[1], ry, { armR: [-0.6, 0, -0.1], head: [0.1, 0, 0.05] }, talk(T, 'p1', 'softTalk', 'sweet'), V(MIAQ[0], PY, MIAQ[1]), 0.6);
    aim(C, T, S.pip, lerpV(front(S.pip, ry, 6.6, -1.0, -0.6), front(S.pip, ry, 5.8, -0.8, -0.65), ease(u)), [0, -1.0, 0], 40);
  });
  // 18. "I walk the whole town,": his flashlight sweeping a snowy night street of glowing windows
  add(w('p1', 3) - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [STREET[0], 8, 0], true, [30, 18, 40]);
    const t0 = w('p1', 3) - 0.1, z = -14 + (T - t0) * 2.6;
    const [x, zz] = ST(1.6, z);
    pip(S, T, x, zz, 0, { walk: T * 5.5, walkAmp: 0.45 }, 'sweet', V(x + Math.sin(T * 1.8) * 5, 0, zz + 6), 1, 0);
    cam(C, T, u, [x - 1.4, 4.2, zz + 9.5], [x - 0.8, 4.4, zz + 8.4], [x, 3.2, zz], null, 44, 0.015);
  });
  // 19. "end to end.": he finds a teddy on a bench and tucks it under his arm
  const tTed = w('p1', 10) - 0.15;
  add(w('p1', 8) - 0.12, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [STREET[0], 8, 8], true, [24, 16, 24]);
    const [x, z] = ST(-3.4, 8.2); const bend = smooth(tTed - 0.4, tTed, T) * (1 - smooth(tTed + 0.25, tTed + 0.6, T));
    pip(S, T, x, z, -Math.PI / 2 + 0.3, { armL: [lerp(-0.2, -1.2, bend), 0, 0.1], lean: bend * 0.2, head: [0.2 * bend, 0, 0] }, T > tTed + 0.3 ? 'smile' : 'sweet', V(x - 3, 1.6, z), 1, 0);
    S.streetTed.visible = T < tTed;
    if (T >= tTed) { const h = S.hand(S.pip, false); S.handTed.visible = true; S.handTed.position.set(h.x, h.y - 0.85, h.z); S.handTed.rotation.set(0, Math.PI / 2, 0); }
    cam(C, T, u, [x - 5.6, 4.4, z + 11.0], [x - 5.2, 4.3, z + 10.2], [x - 1.2, 3.4, z], null, 42, 0.012);
  });
  // 20. "When I was your age,": back on the platform; his smile goes far away
  add(ls('p2') - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [-4, 6, 0], true, [24, 16, 24]); S.setClock(12, 4);
    S.lid.rotation.x = -1.85; S.boxLight.intensity = 5;
    const ry = face(PIPQ, MIAQ);
    pip(S, T, PIPQ[0], PIPQ[1], ry, { armR: [-0.4, 0, -0.1], head: [0.3, 0.2, 0] }, talk(T, 'p2', 'sadTalk', 'teary'), V(PIPQ[0] - 2.4, PY, PIPQ[1] + 1.4), 0.5);
    aim(C, T, S.pip, lerpV(front(S.pip, ry, 6.2, -0.8, -0.6), front(S.pip, ry, 5.4, -0.7, -0.65), ease(u)), [0, -1.0, 0], 40);
  });
  // ===== FLASHBACK (sepia) =====
  const FB = [27.5, 1.8], BOYQ = [28.9, 2.0], tGive = w('p2', 7), tDropW = w('p2', 11) - 0.1;
  const flash = (S, T) => { town(S, T, 'dusk', [26, 6, 2], true, [24, 16, 24]); S.hemi.intensity = 1.6; S.sun.intensity = 1.2; S.train.visible = true; S.train.position.set(36, 0, 0); S.tickTrain(T); };
  // 21. "I lost my dad's watch...": young Pip, his dad and the steam train; the shiny silver watch
  add(w('p2', 5) - 0.1, PAST, (T, t, u, S, C) => {
    flash(S, T);
    const give = smooth(tGive - 0.3, tGive + 0.1, T);
    S.put(S.pdad, FB[0], FB[1], Math.PI / 2 + 0.55, { armR: [lerp(-0.2, -1.3, give), 0, -0.1], head: [0.3, 0, 0] }, 'smile', PY);
    S.put(S.boy, BOYQ[0], BOYQ[1], -Math.PI / 2 - 0.55, { armL: [-1.5, 0, 0.3], armR: [lerp(-0.4, -1.9, give), 0, -0.2], head: [0.35, 0, 0] }, give > 0.5 ? 'starry' : 'happy', PY);
    const h = give > 0.6 ? S.hand(S.boy, true) : S.hand(S.pdad, true);
    S.watch.visible = true; S.watch.position.set(h.x, h.y - 1.5, h.z); S.watch.rotation.set(0, Math.sin(T * 1.3) * 0.6 - 1.2, 0);
    cam(C, T, u, [28.3, PY + 6.0, -3.5], [28.2, PY + 5.7, -3.3], [28.2, PY + 3.0, 2.0], null, 58, 0.01);
  }, { time: { text: '🕰️ 60 YEARS AGO', t0: w('p2', 5) } });
  // 22. "...on this platform.": it slips, bounces on the boards and drops through the crack by the last board
  const CRACK = PL - BOARD_W - 0.02;   // the wide crack on the west side of the last board
  add(tDropW, PAST, (T, t, u, S, C) => {
    flash(S, T);
    S.put(S.boy, CRACK - 1.6, 1.0, Math.PI / 2, { armR: [-1.8, 0, -0.2], armL: [-1.4, 0, 0.3], head: [0.5, 0, 0] }, T > tDropW + 0.5 ? 'scream' : 'shock', PY);
    S.watch.visible = true;
    const t1 = tDropW, f1 = clamp((T - t1) / 0.35), f2 = clamp((T - t1 - 0.35) / 0.28), f3 = clamp((T - t1 - 0.63) / 0.3);
    let x = lerp(CRACK - 0.7, CRACK - 0.3, f1), y = lerp(PY + 2.4, PY + 0.45, f1 * f1), rx = f1 * 6, ry = 0;
    if (f2 > 0) { x = lerp(CRACK - 0.3, CRACK + 0.2, f2); y = PY + 0.45 + Math.sin(f2 * Math.PI) * 0.6; rx = 6 + f2 * 4; ry = f2 * 1.57; }
    if (f3 > 0) { x = lerp(CRACK + 0.2, CRACK + 0.18, f3); y = lerp(PY + 0.45, PY - 0.7, f3 * f3); rx = 0; ry = Math.PI / 2; }
    S.watch.position.set(x, y, 1.0); S.watch.rotation.set(0, ry, rx);
    if (f3 >= 1) S.watch.visible = false;
    cam(C, T, u, [CRACK - 2.6, PY + 1.6, 3.6], [CRACK - 2.3, PY + 1.3, 3.1], [CRACK + 0.1, PY + 0.5, 1.0], null, 40, 0.006);
  });
  // 23. "Never found it.": the boy on his knees at the crack, his dad's hand on his shoulder
  add(w('p2', 13) - 0.1, PAST, (T, t, u, S, C) => {
    flash(S, T);
    S.put(S.boy, CRACK - 0.9, 0.4, Math.PI / 2, { ...kneel(), lean: 0.6, armL: [-1.2, 0, 0.2], armR: [-1.2, 0, -0.2], head: [0.5, 0, 0] }, 'sob', KY(S.boy));
    S.put(S.pdad, CRACK - 2.1, 1.7, Math.PI / 2 - 0.3, { ...kneel(), lean: 0.25, armR: [-1.25, 0, 0.35], head: [0.45, 0, 0] }, 'worried', KY(S.pdad));
    cam(C, T, u, [36.6, PY + 3.8, -0.6], [36.0, PY + 3.6, -0.4], [CRACK - 1.3, PY + 1.5, 0.9], null, 44, 0.008);
  });
  // ===== PRESENT =====
  // 24. "So nobody in this town should ever...": Pip, quietly sure of it
  add(w('p2', 16) - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [-4, 6, 0], true, [24, 16, 24]); S.setClock(12, 5);
    S.lid.rotation.x = -1.85; S.boxLight.intensity = 5;
    const ry = face(PIPQ, MIAQ);
    pip(S, T, PIPQ[0], PIPQ[1], ry, { armR: [-0.4, 0, -0.1], armL: [-0.8, 0, 0.5], head: [0, -0.1, 0] }, talk(T, 'p2', 'softTalk', 'sweet'), V(PIPQ[0] - 2.4, PY, PIPQ[1] + 1.4), 0.5);
    aim(C, T, S.pip, lerpV(front(S.pip, ry, 6.2, 0.9, -0.6), front(S.pip, ry, 5.4, 0.8, -0.65), ease(u)), [0, -1.0, 0], 40);
  });
  // 25. "...lose anything again.": Mia listening, her eyes shining
  add(w('p2', 21) - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [-8, 6, 0], true, [24, 16, 24]); S.setClock(12, 5);
    const ry = face(MIAQ, PIPQ);
    mia(S, MIAQ[0], MIAQ[1], ry, { armL: [-0.7, 0, 0.6], armR: [-0.7, 0, -0.6], head: [-0.1, 0, 0] }, T > w('p2', 24) ? 'gladCry' : 'teary');
    aim(C, T, S.mia, lerpV(front(S.mia, ry, 5.4, -0.7, -0.4), front(S.mia, ry, 4.6, -0.6, -0.45), ease(u)), [0, -0.7, 0], 40);
  });
  // 26. "Mia thought about that the whole way home.": walking home alone through the snow, thinking
  add(ls('n08') - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [STREET[0], 8, 0], true, [30, 18, 40]);
    const t0 = ls('n08') - 0.1, z = -10 + (T - t0) * 2.3; const [x, zz] = ST(-1.5, z);
    const idea = T > w('n08', 7);
    S.put(S.mia, x, zz, 0, { walk: T * 5, walkAmp: 0.4, armL: [-0.3, 0, 0.1], armR: [-0.3, 0, -0.1], head: [idea ? -0.25 : 0.2, 0, 0] }, idea ? 'determined' : 'worried');
    S.mittens[1].visible = true;
    cam(C, T, u, [x + 1.2, 3.6, zz + 8.4], [x + 0.9, 3.4, zz + 7.2], [x, 2.8, zz], null, 42, 0.012);
  });
  // 27. "The next night, when Mr. Pip came back to the station,": the platform is dark; he walks on, unknowing
  const STOP = [18.4, 0.3];
  add(ls('n09') - 0.1, DARK, (T, t, u, S, C) => {
    town(S, T, 'night', [14, 8, 0], true, [36, 18, 24]); dark(S); S.setClock(11, 58);
    const k = walk(T, [31, 0.6], STOP, ls('n09') - 0.1, w('n09', 11) + 0.2, 5.5);
    pip(S, T, k.x, k.z, k.ry, k.go ? { walk: k.ph, walkAmp: 0.45 } : {}, 'sweet', V(k.x - 4, PY, k.z));
    cam(C, T, u, [k.x - 9.6, PY + 4.8, k.z - 3.3], [k.x - 9.0, PY + 4.6, k.z - 3.1], [k.x, PY + 3.0, k.z], null, 42, 0.012);
  }, { time: { text: '🌙 THE NEXT NIGHT', t0: w('n09', 0) } });
  // 28. "the whole town was waiting on the platform.": his beam comes up; faces, everywhere, in the dark
  const tLift = w('n09', 12);
  add(w('n09', 11) - 0.1, DARK, (T, t, u, S, C) => {
    town(S, T, 'night', [14, 8, 0], true, [36, 18, 24]); dark(S); S.setClock(11, 59);
    const up = smooth(tLift, tLift + 0.6, T), sweep = Math.sin((T - tLift) * 1.4) * 1.6 * up;
    pip(S, T, STOP[0], STOP[1], -Math.PI / 2, { armR: [lerp(-1.1, -1.5, up), 0, -0.05] }, up > 0.4 ? 'gasp' : 'sweet', V(lerp(14, 11, up), lerp(PY, PY + 3.4, up), sweep));
    crowd(S, T, 0);
    S.put(S.mia, 13.6, 0.2, Math.PI / 2, { armR: [-0.4, 0, -0.1] }, 'smile', PY); S.put(S.bro, 13.1, 1.7, Math.PI / 2 - 0.2, {}, 'smile', PY);
    cam(C, T, u, [STOP[0] + 3.4, PY + 3.8, STOP[1] - 2.6], [STOP[0] + 3.0, PY + 3.9, STOP[1] - 2.2], [10.5, PY + 3.0, 0.2], null, 42, 0.01);
  });
  // 29. "With flashlights.": click-click-click: every flashlight on the platform comes on at once
  const tLit = w('n09', 20) - 0.05;
  add(w('n09', 19) - 0.15, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [12, 8, 0], true, [30, 18, 24]); dark(S); S.setClock(12, 0);
    const lit = clamp((T - tLit) / 0.6) * 1.6;
    crowd(S, T, lit, [STOP[0] + 1.2, PY + 3.4, STOP[1]]);
    S.crowdGlow.position.set(14, PY + 4.5, 0.4); S.crowdGlow.intensity = 14 * clamp(lit);
    mia(S, 13.6, 0.2, Math.PI / 2, { armR: [-1.3, 0, -0.05] }, lit > 0 ? 'hugeGrin' : 'smile'); S.put(S.bro, 13.1, 1.7, Math.PI / 2 - 0.2, { armR: [-1.3, 0, -0.05] }, lit > 0 ? 'grin' : 'smile', PY);
    if (lit > 0) { S.aimLight(S.miaLight, S.mia, V(STOP[0] + 1, PY + 3.2, STOP[1]), true, 1); S.aimLight(S.crowdLights[0], S.bro, V(STOP[0] + 1, PY + 3.4, STOP[1] - 1), true, 1); }
    cam(C, T, u, [STOP[0] + 1.6, PY + 4.6, STOP[1] + 4.4], [STOP[0] + 0.8, PY + 4.4, STOP[1] + 4.0], [10.8, PY + 3.0, 0.0], null, 44, 0.01);
  }, { time: { text: '🔦 WITH FLASHLIGHTS', t0: tLit + 0.1 } });
  // 30. "Your turn to find something!": Mia, front of the crowd, grinning, her beam on him
  add(ls('m2') - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [12, 8, 0], true, [30, 18, 24]); dark(S); S.setClock(12, 0);
    crowd(S, T, 2, [STOP[0] + 1.2, PY + 3.4, STOP[1]], 0, [0]);
    S.crowdGlow.position.set(14, PY + 4.5, 0.4); S.crowdGlow.intensity = 14;
    const ry = Math.PI / 2 - 0.1;
    mia(S, 13.6, 0.2, ry, { armR: [-1.3, 0, -0.05], armL: [-1.6, 0, -0.2], bob: Math.abs(Math.sin(T * 6)) * 0.1 }, talk(T, 'm2', 'laugh', 'hugeGrin'));
    S.aimLight(S.miaLight, S.mia, V(STOP[0] + 1, PY + 3.0, STOP[1]), true, 1);
    S.put(S.bro, 13.1, 1.7, Math.PI / 2 - 0.2, { armR: [-1.3, 0, -0.05] }, 'grin', PY); S.aimLight(S.crowdLights[0], S.bro, V(STOP[0] + 1, PY + 3.4, STOP[1] - 1), true, 1);
    aim(C, T, S.mia, lerpV(front(S.mia, ry, 3.4, -3.6, -0.3), front(S.mia, ry, 3.0, -3.1, -0.35), ease(u)), [0, -0.8, 0], 42);
  });
  // 31. "They searched every bench,": on their knees at a bench, beams under it
  const BENCH = [8.5, -2.7];
  add(ls('n10') - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [8, 8, 0], true, [24, 16, 24]); dark(S);
    S.crowdGlow.position.set(8.5, PY + 4, 1.2); S.crowdGlow.intensity = 10;
    for (const [i, x, z, ry] of [[1, 7.0, -0.5, Math.PI - 0.6], [9, 10.2, -0.6, Math.PI - 0.6]]) {
      const c = S.crowd[i]; S.put(c, x, z, ry, { ...kneel(), lean: 0.35, armR: [-1.3, 0, -0.05], head: [0.3, 0, 0] }, 'determined', KY(c));
      S.aimLight(S.crowdLights[i], c, V(BENCH[0] + (x - BENCH[0]) * 0.2, PY + 0.6, BENCH[1] - 0.2), true, 1);
    }
    cam(C, T, u, [17.6, PY + 4.6, 5.2], [16.8, PY + 4.3, 4.6], [8.4, PY + 1.2, -1.6], null, 46, 0.012);
  });
  // 32. "every corner,": beams poking behind the ticket booth
  add(w('n10', 4) - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [-12, 8, 0], true, [24, 16, 24]); dark(S);
    S.crowdGlow.position.set(-12, PY + 4, 1.5); S.crowdGlow.intensity = 10;
    for (const [i, x, z, at] of [[3, BOOTH[0] + 2.4, BOOTH[1] + 0.8, [BOOTH[0] + 1.2, PY + 1.0, BOOTH[1] - 2.0]], [8, BOOTH[0] - 2.3, BOOTH[1] + 2.2, [BOOTH[0] - 1.8, PY + 0.8, BOOTH[1] - 1.8]]]) {
      const c = S.crowd[i]; P(S, c, x, z, face([x, z], [at[0], at[2]]), { armR: [-1.3, 0, -0.05], lean: 0.35, head: [0.3, 0, 0] }, 'stare');
      S.aimLight(S.crowdLights[i], c, V(...at), true, 1);
    }
    cam(C, T, u, [BOOTH[0] + 5.2, PY + 4.4, 9.0], [BOOTH[0] + 4.4, PY + 4.0, 7.8], [BOOTH[0], PY + 2.0, BOOTH[1]], null, 44, 0.012);
  });
  // 33. "every crack.": from above, kids on their knees down the boards, beams in the cracks
  add(w('n10', 6) - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [22, 8, 0], true, [24, 16, 24]); dark(S);
    S.crowdGlow.position.set(26, PY + 5, 0); S.crowdGlow.intensity = 10;
    for (const [i, x, z] of [[4, 23.6, -1.8], [7, 26.0, 0.8], [10, 28.2, -1.2]]) {
      const c = S.crowd[i]; S.put(c, x, z, Math.PI / 2 + (i - 7) * 0.2, { ...kneel(), lean: 0.8, armR: [-1.0, 0, -0.05], head: [0.4, 0, 0] }, 'determined', KY(c));
      S.aimLight(S.crowdLights[i], c, V(x + 1.6, PY, z + 0.2), true, 1);
    }
    cam(C, T, u, [26.2, PY + 15, 6.4], [26.0, PY + 14, 5.4], [25.8, PY, -0.3], null, 46, 0.01);
  });
  // 34. "And under the very last board,": Mia heaves up the last plank; her brother shines his light in
  const tHeave = w('n10', 11);
  add(w('n10', 8) - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [28, 8, 0], true, [24, 16, 24]); dark(S);
    S.crowdGlow.position.set(27, PY + 5, 1.5); S.crowdGlow.intensity = 9;
    const lift = easeOut(clamp((T - tHeave) / 0.7)); S.lastBoard.rotation.z = -1.35 * lift;
    S.put(S.mia, PL - 2.3, 2.2, Math.PI / 2 - 0.2, { ...kneel(), lean: lerp(0.8, 0.2, lift), armL: [lerp(-1.0, -2.4, lift), 0, 0.2], armR: [lerp(-1.0, -2.4, lift), 0, -0.2] }, lift > 0.2 ? 'determined' : 'stare', KY(S.mia));
    S.put(S.bro, PL - 2.8, -0.6, Math.PI / 2 - 0.3, { ...kneel(), lean: 0.5, armR: [-1.1, 0, -0.05] }, 'stare', KY(S.bro));
    S.aimLight(S.crowdLights[0], S.bro, V(PL - 1.1, PY - 0.6, 1.0), true, lift);
    cam(C, T, u, [PL + 4.4, PY + 4.6, 8.0], [PL + 3.8, PY + 4.3, 7.0], [PL - 1.6, PY + 1.2, 1.0], null, 44, 0.01);
  });
  // 35. "something glinted.": down in the dark gap, a beam finds something silver
  const WATCH_AT = V(PL - 1.15, 0.5, 1.0), tGlint = w('n10', 15);
  add(w('n10', 14) - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [28, 8, 0], true, [24, 16, 24]); dark(S);
    S.lastBoard.rotation.z = -1.35;
    S.put(S.bro, PL - 2.8, -0.6, Math.PI / 2 - 0.3, { ...kneel(), lean: 0.5, armR: [-1.1, 0, -0.05] }, 'shock', KY(S.bro));
    const sw = smooth(tGlint - 0.4, tGlint, T);
    S.aimLight(S.crowdLights[0], S.bro, V(WATCH_AT.x + lerp(0.7, 0, sw), WATCH_AT.y, WATCH_AT.z + lerp(-1.4, 0, sw)), true, 1);
    S.watch.visible = true; S.watch.position.copy(WATCH_AT).add(V(0, 0.07, 0)); S.watch.rotation.set(-Math.PI / 2, 0, 0.4);
    S.glint([WATCH_AT.x - 0.1, WATCH_AT.y + 0.25, WATCH_AT.z + 0.15], 1.1, 0.8 * Math.sin(clamp((T - tGlint) / 0.6) * Math.PI), T * 2);
    S.crowdGlow.position.set(WATCH_AT.x - 1, 2.5, WATCH_AT.z + 1); S.crowdGlow.intensity = 2 + 3 * sw;
    cam(C, T, u, [WATCH_AT.x - 1.4, PY + 2.8, WATCH_AT.z + 2.6], [WATCH_AT.x - 0.9, PY + 2.0, WATCH_AT.z + 1.8], [WATCH_AT.x, WATCH_AT.y, WATCH_AT.z], null, 40, 0.006);
  });
  // 36. "A little silver watch. Lost for sixty years.": Mia lifts it by its chain into the beams
  add(ls('n11') - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [28, 8, 0], true, [24, 16, 24]); dark(S);
    S.lastBoard.rotation.z = -1.35;
    S.crowdGlow.position.set(27, PY + 4.5, 2.0); S.crowdGlow.intensity = 9;
    const ry = -Math.PI / 2 + 0.25;
    S.put(S.mia, PL - 2.6, 1.4, ry, { armR: [-2.25, 0, -0.1], armL: [-0.6, 0, 0.3], head: [-0.2, 0, 0] }, 'starry', PY);
    const h = S.hand(S.mia, true); S.watch.visible = true; S.watch.position.set(h.x, h.y - 1.5, h.z); S.watch.rotation.set(0, Math.sin(T * 1.2) * 0.7 - Math.PI / 2 + 0.25, Math.sin(T * 2.1) * 0.05);
    S.glint([h.x - 0.2, h.y - 1.2, h.z + 0.3], 0.9, 0.4 + 0.3 * Math.sin(T * 5), T);
    S.aimLight(S.crowdLights[0], S.bro, V(h.x, h.y - 1.5, h.z), true, 1); S.put(S.bro, PL - 3.8, -1.2, face([PL - 3.8, -1.2], [h.x, h.z]), { armR: [-1.6, 0, -0.05] }, 'shock', PY);
    S.aimLight(S.crowdLights[4], S.crowd[4], V(h.x, h.y - 1.5, h.z), true, 1); P(S, S.crowd[4], PL - 4.4, -0.6, face([PL - 4.4, -0.6], [h.x, h.z]), { armR: [-1.5, 0, -0.05] }, 'gasp');
    const wp = V(h.x, h.y - 1.5, h.z);
    cam(C, T, u, [wp.x - 5.6, wp.y + 1.2, wp.z + 2.6], [wp.x - 4.8, wp.y + 1.1, wp.z + 2.2], [wp.x, wp.y + 1.1, wp.z], [wp.x, wp.y + 1.2, wp.z], 42, 0.008);
  }, { time: { text: '⌚ LOST FOR 60 YEARS', t0: w('n11', 4) } });
  // 37. "And somebody had finally...": she puts it into his hands
  const PIPW = [PL - 5.0, 1.0], MIAW = [PL - 3.2, 1.2], tGiveW = w('n11', 10);
  add(w('n11', 8) - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [26, 8, 0], true, [24, 16, 24]); dark(S);
    S.crowdGlow.position.set(25, PY + 6.5, 4.5); S.crowdGlow.intensity = 6;
    const g = smooth(tGiveW - 0.3, tGiveW + 0.15, T);
    mia(S, MIAW[0], MIAW[1], face(MIAW, PIPW) + 0.5, { armR: [lerp(-2.0, -1.4, g), 0, -0.1] }, 'hugeGrin');
    pip(S, T, PIPW[0], PIPW[1], face(PIPW, MIAW) - 0.5, { armR: [lerp(-0.3, -1.25, g), 0, 0.25], armL: [lerp(-0.3, -1.25, g), 0, -0.25], head: [0.3, 0, 0] }, g > 0.6 ? 'gladCry' : 'teary');
    S.pipLight.g.visible = false;
    const hm = S.hand(S.mia, true), hp = S.hand(S.pip, true).lerp(S.hand(S.pip, false), 0.5);
    const p = g < 1 ? hm.clone().add(V(0, -1.5 * (1 - g) - 0.1 * g, 0)).lerp(hp.clone().add(V(0, 0.1, 0)), g) : hp.clone().add(V(0, 0.1, 0));
    S.watch.visible = true; S.watch.position.copy(p); S.watch.rotation.set(-0.4 * g, -Math.PI / 2 + lerp(0.6, 1.57, g), 0);
    for (const [i, x, z] of [[2, PL - 8.4, -1.2], [5, PL - 9.0, 1.6], [6, PL - 7.2, 3.0], [11, PL - 7.8, -2.6]]) { P(S, S.crowd[i], x, z, face([x, z], PIPW), { armR: [-1.2, 0, -0.05] }, 'sweet'); S.aimLight(S.crowdLights[i], S.crowd[i], V(PIPW[0] + 0.6, PY + 0.3, PIPW[1] + 0.6), true, 0.7); }
    cam(C, T, u, [(PIPW[0] + MIAW[0]) / 2 + 0.6, PY + 4.8, 15.0], [(PIPW[0] + MIAW[0]) / 2 + 0.4, PY + 4.6, 13.4], [(PIPW[0] + MIAW[0]) / 2, PY + 3.0, 1.0], null, 42, 0.01);
  });
  // 38. "...found his thing.": the watch in his hands, tears, and the whole platform cheering
  add(w('n11', 12) - 0.12, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [26, 8, 0], true, [24, 16, 24]); dark(S);
    S.crowdGlow.position.set(25, PY + 6.5, 4.5); S.crowdGlow.intensity = 6;
    const ry = face(PIPW, MIAW);
    pip(S, T, PIPW[0], PIPW[1], ry, { armR: [-1.3, 0, 0.3], armL: [-1.3, 0, -0.3], head: [-0.05, 0, Math.sin(T * 2) * 0.05] }, 'gladCry');
    S.pipLight.g.visible = false;
    const hp = S.hand(S.pip, true).lerp(S.hand(S.pip, false), 0.5);
    S.watch.visible = true; S.watch.position.copy(hp).add(V(0, 0.15, 0)); S.watch.rotation.set(-0.3, ry, 0);
    S.glint([hp.x + 0.2, hp.y + 0.4, hp.z + 0.2], 0.8, 0.3 + 0.25 * Math.sin(T * 4), T);
    const cheer = smooth(w('n11', 12), w('n11', 12) + 0.4, T);
    for (const [i, x, z] of [[2, PL - 8.4, -1.2], [5, PL - 9.0, 1.6], [6, PL - 7.2, 3.0], [11, PL - 7.8, -2.6], [3, PL - 9.6, -0.2], [9, PL - 10.2, 2.6]]) {
      const up = cheer * (0.75 + 0.25 * Math.sin(T * 7 + i));
      P(S, S.crowd[i], x, z, face([x, z], PIPW), { armR: [lerp(-1.2, -2.8, up), 0, -0.05], armL: [lerp(-0.1, -2.8, up), 0, -0.35 * up], bob: cheer * Math.abs(Math.sin(T * 6 + i)) * 0.25 }, cheer > 0.5 ? (i % 2 ? 'hugeGrin' : 'laugh') : 'sweet');
      S.aimLight(S.crowdLights[i], S.crowd[i], V(PIPW[0] + Math.sin(T * 2 + i) * 2, PY + 6 + up * 4, PIPW[1] + Math.cos(T * 1.7 + i) * 2), true, 0.8);
    }
    aim(C, T, S.pip, lerpV(front(S.pip, ry, 6.6, 0.5, -0.9), front(S.pip, ry, 5.8, 0.4, -0.95), ease(u)), [0, -1.4, 0], 42);
  });
  // 39. "Now Mia helps him on his walk every night.": the two of them, flashlights on, down the snowy street
  add(ls('n12') - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, T, 'night', [STREET[0], 8, 0], true, [30, 18, 40]);
    const t0 = ls('n12') - 0.1, z = -14 + (T - t0) * 2.4;
    const [px, pz] = ST(1.6, z), [mx, mz] = ST(-0.6, z + 0.2);
    pip(S, T, px, pz, 0, { walk: T * 5.5, walkAmp: 0.45, head: [0, -0.35, 0] }, T % 2.6 < 1.3 ? 'laugh' : 'hugeGrin', V(px + 1.5 + Math.sin(T * 1.6) * 3, 0, pz + 7), 1, 0);
    S.put(S.mia, mx, mz, 0, { walk: T * 6.5 + 1, walkAmp: 0.5, head: [-0.15, 0.4, 0], armR: [-1.15, 0, -0.05] }, 'hugeGrin', 0);
    S.aimLight(S.miaLight, S.mia, V(mx - 1 + Math.sin(T * 1.9 + 1) * 3, 0, mz + 7), true, 1);
    S.handTed.visible = false;
    cam(C, T, u, [px - 1.0, 4.6, pz + 12.5], [px - 1.0, 4.4, pz + 11.0], [px - 1.1, 3.0, pz], null, 44, 0.015);
  });
  // 40. "Which is why the Lost and Found also has things nobody lost.": the chest by day; Mia slips something in
  const tSlip = w('n12', 19) - 0.2;
  add(w('n12', 9) - 0.1, DAY, (T, t, u, S, C) => {
    town(S, T, 'day', [-5, 6, 0], true, [24, 16, 24]);
    const op = easeOut(clamp((T - (tSlip - 0.9)) / 0.45)); S.lid.rotation.x = -1.85 * op;
    const k = walk(T, [BOX[0] + 5.0, BOX[1] + 3.4], [BOX[0] + 2.1, BOX[1] + 0.9], tSlip - 2.2, tSlip - 0.9, 7);
    const drop = smooth(tSlip, tSlip + 0.3, T);
    mia(S, k.x, k.z, k.go ? k.ry : -Math.PI / 2 + 0.6, k.go ? { walk: k.ph, walkAmp: 0.5, armR: [-1.0, 0, -0.1] } : { armR: [lerp(-1.4, -1.0, drop), 0, -0.1], armL: [lerp(-0.4, -2.2, op * (1 - drop)), 0, 0.2] }, T > tSlip + 0.2 ? 'smug' : 'nervousGrin');
    const h = S.hand(S.mia, true);
    S.homework.visible = true;
    if (T < tSlip) { S.homework.position.set(h.x - BOX[0], h.y - PY - 0.3, h.z - BOX[1]); S.homework.rotation.set(0, 0, 0); }
    else { const f = clamp((T - tSlip) / 0.35); S.homework.position.set(lerp(h.x - BOX[0], 0.1, f), lerp(h.y - PY - 0.3, 1.98, f), lerp(h.z - BOX[1], 0.1, f)); S.homework.rotation.set(lerp(0, -Math.PI / 2 + 0.25, f), 0, lerp(0, 0.3, f)); }
    cam(C, T, u, [BOX[0] + 0.6, PY + 5.0, BOX[1] + 12.5], [BOX[0] + 0.8, PY + 4.4, BOX[1] + 9.8], [BOX[0] + 0.8, PY + 3.4, BOX[1]], [BOX[0] + 0.8, PY + 2.6, BOX[1]], 44, 0.012);
  }, { time: { text: '🤫 THINGS NOBODY LOST', t0: w('n12', 18) } });
  // 41. "Like her brother's homework.": he finds it in the chest; she cracks up behind him; the end card
  END = le('n12') + 0.25;
  const tFind = w('n12', 22);
  add(w('n12', 21) - 0.1, DAY, (T, t, u, S, C, fx) => {
    town(S, T, 'day', [-5, 6, 0], true, [24, 16, 24]);
    S.lid.rotation.x = -1.85;
    const lift = easeOut(clamp((T - tFind) / 0.45));
    P(S, S.bro, BOX[0] + 1.9, BOX[1] + 1.0, -Math.PI / 2 + 0.55, { armR: [lerp(-1.2, -2.0, lift), 0, -0.1], armL: [lerp(-1.2, -2.0, lift), 0, 0.1], head: [lerp(0.4, -0.05, lift), 0, 0] }, lift > 0.4 ? (T > tFind + 1.2 ? 'annoyed' : 'shock') : 'stare');
    P(S, S.mia, BOX[0] + 3.9, BOX[1] + 2.6, -Math.PI / 2 + 0.9, { armL: [-1.4, 0, 0.9], armR: [-1.4, 0, -0.9], bob: Math.abs(Math.sin(T * 8)) * 0.12, head: [-0.15, 0, Math.sin(T * 7) * 0.1] }, 'laugh');
    S.homework.visible = true;
    if (lift > 0) { const h = S.hand(S.bro, true).lerp(S.hand(S.bro, false), 0.5); S.homework.position.set(h.x - BOX[0], h.y - PY + 0.25, h.z - BOX[1] + 0.1); S.homework.rotation.set(-0.15, -Math.PI / 2 + 0.55 + Math.PI, 0); }
    fx.fade = 0.45 * smooth(END, END + 0.6, T);
    cam(C, T, u, [BOX[0] - 4.2, PY + 5.0, BOX[1] + 13.0], [BOX[0] - 3.6, PY + 4.7, BOX[1] + 11.6], [BOX[0] + 2.0, PY + 2.8, BOX[1] + 1.2], null, 44, 0.012);
  }, { card: true });
  return { shots };
}

// ================= 2D: grain, chips, end card =================
const FONT = (w, px, fam = 'Montserrat') => `${w} ${px}px ${fam}, 'Noto Color Emoji'`;
function fit(ctx, text, px, maxW, wgt = 900, fam = 'Montserrat') { ctx.font = FONT(wgt, px, fam); const tw = ctx.measureText(text).width; if (tw > maxW) { px = Math.floor(px * maxW / tw); ctx.font = FONT(wgt, px, fam); } return px; }
function outlined(ctx, text, x, y, px, color, maxW, fam = 'Montserrat') {
  px = fit(ctx, text, px, maxW, 900, fam);
  ctx.lineJoin = 'round'; ctx.lineWidth = px * 0.18; ctx.strokeStyle = '#000'; ctx.strokeText(text, x, y); ctx.fillStyle = color; ctx.fillText(text, x, y);
}
function grain(ctx, W, H, T, k = 1) {
  const r = rng(Math.floor(T * 30) + 7);
  ctx.save();
  for (let i = 0; i < 1200 * k; i++) { const v = r() < 0.5 ? 0 : 255; ctx.fillStyle = `rgba(${v},${v},${v},${0.04 + r() * 0.05})`; ctx.fillRect(r() * W, r() * H, 1 + r() * 2.2, 1 + r() * 2.2); }
  if (r() < 0.2 * k) { ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(r() * W, 0, 1.5, H); }
  ctx.restore();
}
function chip(ctx, W, H, text, a, y = 0.14, fg = '#ffd780') {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let px = 46; ctx.font = FONT(900, px); let tw = ctx.measureText(text).width;
  if (tw > W * 0.82) { px = Math.floor(px * W * 0.82 / tw); ctx.font = FONT(900, px); tw = ctx.measureText(text).width; }
  ctx.fillStyle = 'rgba(14,18,32,0.74)'; ctx.beginPath(); ctx.roundRect(W / 2 - tw / 2 - 34, H * y - 42, tw + 68, 84, 42); ctx.fill();
  ctx.strokeStyle = fg; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = fg; ctx.fillText(text, W / 2, H * y + 2); ctx.restore();
}
export function overlay(ctx, T, W, H, i) {
  const x = EXTRA[i];
  if (x && x.chip) chip(ctx, W, H, '📜 TOWN LEGENDS #5', clamp(T / 0.3) * (1 - clamp((T - 3.0) / 0.4)));
  if (x && x.time) chip(ctx, W, H, x.time.text, clamp((T - x.time.t0) / 0.3) * (1 - clamp((T - x.time.t0 - 2.4) / 0.4)), 0.14, '#ffffff');
  if (x && x.name) chip(ctx, W, H, x.name.text, clamp((T - x.name.t0) / 0.3) * (1 - clamp((T - x.name.t0 - 2.2) / 0.4)), x.name.y, '#ffd780');
  if (x && x.card) {
    const a = clamp((T - END) / 0.4);
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    outlined(ctx, '📜 TOWN LEGENDS #5', W / 2, H * 0.33, 70, '#ffd780', W * 0.86);
    outlined(ctx, 'THE LOST', W / 2, H * 0.415, 112, '#ffffff', W * 0.9, '"DejaVu Serif"');
    outlined(ctx, 'AND FOUND', W / 2, H * 0.48, 112, '#ffffff', W * 0.9, '"DejaVu Serif"');
    outlined(ctx, 'FOLLOW FOR THE NEXT LEGEND 👆', W / 2, H * 0.56, 52, '#ffffff', W * 0.86);
    ctx.restore();
  }
  grain(ctx, W, H, T);
}
