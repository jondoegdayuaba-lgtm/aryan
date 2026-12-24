// Shot list for "Town Legends #3: The Mailbox on the Hill": a storyteller's legend. A golden autumn afternoon on Windy
// Hill (the old red mailbox, kids posting letters, the kind answers in blue ink), a moonlit night (Maya hiding behind
// the oak, a torch bobbing up the path, Mr. Pemberton), and a pink-gold morning at his cottage and back on the hill.
// Filmic grade, film grain, name chips, the letter inserts, an end card.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1, rng } from '/src/lib.js';
import { makeTown, H, MB, OAK, BENCH, PEMH, PEMBOX } from './sets.js';

export const makers = { town: () => makeTown() };
export const captionStyle = { size: 88, weight: 900, stroke: 0.16, shadow: 0.55, y: 0.73, color: '#ffffff', voiceColor: '#ffd780', voiceScale: 1.15 };
export const style = { roblox: true };

const EXTRA = [];
let END = 0, M2 = 0, CARDS = [];

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s, le = (id) => line(id).e, w = (id, i) => line(id).words[i].s;
  const shots = [];
  let leafAt = null;
  const add = (start, fx, run, x2 = null) => { EXTRA[shots.length] = x2; shots.push({ start, set: 'town', fx, run: (T, t, u, S, C, f) => { leafAt = null; run(T, t, u, S, C, f); if (leafAt) S.leaves(leafAt, T, [26, 16, 26], true, C); else S.leaves([0, 0, 0], T, [1, 1, 1], false); } }); };
  const cam = (C, T, u, a, b, la, lb, fov = 42, shake = 0.02, e = ease) => {
    const k = e(clamp(u)); const p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    C.position.set(p[0] + noise1(T * 0.9, 1) * shake, p[1] + noise1(T * 0.8, 2) * shake, p[2] + noise1(T * 0.7, 3) * shake);
    C.up.set(0, 1, 0); C.lookAt(l[0] + noise1(T * 0.6, 4) * shake * 0.6, l[1] + noise1(T * 0.5, 5) * shake * 0.6, l[2]);
    C.fov = fov; C.near = 0.1; C.far = 5000; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
  };
  const face = (from, to) => Math.atan2(to[0] - from[0], to[1] - from[1]);
  const headOf = (c) => { c.root.updateMatrixWorld(true); const m = new THREE.Vector3(); c.head.getWorldPosition(m); m.y += 0.6 * c.root.scale.y; return m; };
  const DAY = { exposure: 1.0, bloom: [0.28, 0.5, 0.88], vignette: 0.4, sat: 1.05, sepia: 0.1 };
  const NIGHT = { exposure: 1.3, bloom: [0.5, 0.5, 0.8], vignette: 0.5, sat: 1.05, sepia: 0.0 };
  const MORN = { exposure: 1.02, bloom: [0.38, 0.5, 0.85], vignette: 0.38, sat: 1.08, sepia: 0.08 };
  const town = (S, m, c, leaves = true) => { S.reset(m); S.sunAt(c[0], c[2], 0.6); if (leaves) leafAt = c; };
  const H0 = H(0, 0);
  const KIDP = [1.2, 1.75];                     // where a kid stands to post a letter (beside the front, turned to the slot)
  const KRY = face(KIDP, [0, 0.9]);
  const HIDE = [OAK[0], OAK[1] - 2.1];          // Maya, hidden behind the oak (the trunk between her and the path)
  const OUT = [OAK[0] + 1.6, OAK[1] + 1.4];     // where she steps out to
  const PEMP = [1.45, 1.85];                    // Mr. Pemberton at the mailbox, beside its door
  const PRY = face(PEMP, [0, 0.9]);
  // over the shoulder: the camera beyond the front head, on the line from the back head; look between them (mix 1 = the back head)
  const ots = (C, T, front, back, dist, side, up, mix, fov, shake = 0.01) => {
    const f = headOf(front), b = headOf(back); const d = f.clone().sub(b); d.y = 0; d.normalize();
    const pr = new THREE.Vector3(-d.z, 0, d.x);
    const p = f.clone().addScaledVector(d, dist).addScaledVector(pr, side); p.y += up;
    C.position.set(p.x + noise1(T * 0.9, 1) * shake, p.y + noise1(T * 0.8, 2) * shake, p.z); C.up.set(0, 1, 0); C.lookAt(f.clone().lerp(b, mix));
    C.fov = fov; C.near = 0.1; C.far = 5000; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
  };
  const SLOT = new THREE.Vector3(0, H0 + 3.4, 0.95);
  const envAt = (S, i, p, rot = [0, 0, 0]) => { const e = S.env[i]; e.visible = true; e.position.copy(p); e.rotation.set(rot[0], rot[1], rot[2]); return e; };
  const inHand = (S, c, i, right = true, rot = [0, 0, 0], up = 0.25) => { const h = S.hand(c, right); h.y += up; return envAt(S, i, h, rot); };
  const pemCap = (S) => S.pem;
  // a reply sticking out of the slot (the next morning)
  const reply = (S, i, out = 1) => envAt(S, i, new THREE.Vector3(0, H0 + 3.4 + 0.32 * out, 0.98), [0.25, 0, 0]);

  // ===== THE LEGEND =====
  // 1. "In this town, there's an old red mailbox at the top of Windy Hill.": up the path to the mailbox against the sky
  add(0, DAY, (T, t, u, S, C) => {
    town(S, 'day', [0, H0, 4]);
    cam(C, T, u, [9, H(9, 34) + 2.2, 34], [3.2, H0 + 2.6, 11.5], [2, H0 + 1, 6], [0, H0 + 2.6, 0], 40, 0.03);
  }, { chip: true });
  // 2. "It isn't connected to anything. Nobody has emptied it in thirty years.": the plate, the rust, the ivy
  add(ls('n02') - 0.1, DAY, (T, t, u, S, C) => {
    town(S, 'day', [0, H0, 3]);
    const k = smooth(w('n02', 5) - 0.2, w('n02', 5) + 0.8, T);
    cam(C, T, k, [-3.4, H0 + 3.8, 7.0], [-1.0, H0 + 3.2, 3.8], [0, H0 + 2.5, 0.9], [0, H0 + 2.95, 0.9], 40, 0.012);
  });
  // 3. "But if you leave a letter inside, someone writes back.": Sam posts a letter; the slot glints
  const tPost = w('n03', 5);
  add(ls('n03') - 0.1, DAY, (T, t, u, S, C) => {
    town(S, 'day', [0, H0, 3]);
    const k = smooth(tPost - 0.4, tPost + 0.2, T);
    S.put(S.sam, KIDP[0], KIDP[1], KRY, { armR: [lerp(-1.2, -2.0, k), 0, lerp(-0.1, 0.25, k)], head: [-0.15, 0, 0] }, T < w('n03', 7) ? 'smile' : 'shock');
    if (k < 0.98) { const h = S.hand(S.sam, true); h.y += 0.2; envAt(S, 0, h.lerp(SLOT, k * k), [lerp(-0.4, 0, k), 0, 0]); }
    const g = (T - w('n03', 8)) / 0.6; S.burst([SLOT.x, SLOT.y + 0.1, SLOT.z + 0.2], 1.2, g > 0 && g < 1 ? 1 - g : 0, T);
    cam(C, T, u, [-5.6, H0 + 4.2, 7.0], [-5.0, H0 + 4.0, 6.4], [0.5, H0 + 3.0, 1.3], null, 42, 0.012);
  });
  // 4. "Always by the next morning. Always in blue ink. Never signed.": the reply sticking out of the slot; Sam pulls it out
  const tPull = w('n04', 5) - 0.1;
  add(ls('n04') - 0.1, MORN, (T, t, u, S, C) => {
    town(S, 'morning', [0, H0, 3]);
    const k = smooth(tPull - 0.3, tPull + 0.3, T);
    S.put(S.sam, KIDP[0], KIDP[1] + 0.2, KRY + 0.5 * k, { armR: [lerp(-0.2, -1.9, smooth(ls('n04'), tPull - 0.2, T)) * (1 - k) + -1.2 * k, 0, 0.25 * (1 - k)] }, k > 0.5 ? 'happy' : 'starry');
    if (k < 0.05) reply(S, 0, 1);
    else { const h = S.hand(S.sam, true); h.y += 0.15; envAt(S, 0, h, [0.2, Math.PI, 0]); }
    cam(C, T, u, [-5.8, H0 + 4.2, 7.4], [-5.2, H0 + 4.0, 6.8], [0.3, H0 + 3.1, 1.2], [0.7, H0 + 3.0, 1.6], 40, 0.012);
  }, { time: { t0: ls('n04'), text: '☀️ THE NEXT MORNING' } });
  // 5. "Kids asked it about homework. About lost dogs. About monsters under the bed.": three kids, three answers
  CARDS = [
    { t0: w('n05', 4) - 0.15, t1: w('n05', 6) - 0.1, to: 'Dear Sam,', body: ['7 × 8 = 56.', 'You can do it!'], seed: 3 },
    { t0: w('n05', 6) - 0.1, t1: w('n05', 9) - 0.1, to: 'Dear Zoe,', body: ['Look under the', 'bakery porch. Dogs', 'love warm spots.'], seed: 5 },
    { t0: w('n05', 9) - 0.1, t1: le('n05') + 0.3, to: 'Dear Ben,', body: ['Monsters are', 'scared of', 'night-lights.'], seed: 9 },
  ];
  add(ls('n05') - 0.1, DAY, (T, t, u, S, C) => {
    town(S, 'day', [BENCH[0], H0, BENCH[1] + 3]);
    S.put(S.sam, BENCH[0] - 1.6, BENCH[1] + 3.6, 0.3, { armL: [-1.2, 0, 0.3], armR: [-1.2, 0, -0.3], head: [0.25, 0, 0] }, 'smile');
    inHand(S, S.sam, 0, true, [-0.9, 0.3, 0], 0.35);
    S.put(S.zoe, BENCH[0] + 1.4, BENCH[1] + 4.4, -0.35, { armL: [-1.1, 0, 0.3], armR: [-1.1, 0, -0.3], head: [0.25, 0, 0] }, 'happy');
    inHand(S, S.zoe, 1, false, [-0.9, -0.3, 0], 0.35);
    S.put(S.ben, BENCH[0] - 0.2, BENCH[1] + 6.4, 0.05, { armL: [-1.25, 0, 0.3], armR: [-1.25, 0, -0.3], head: [0.25, 0, 0] }, 'laugh');
    inHand(S, S.ben, 2, true, [-0.9, 0, 0], 0.35);
    cam(C, T, u, [BENCH[0] - 1.8, H0 + 4.4, BENCH[1] + 15.5], [BENCH[0] - 1.4, H0 + 4.2, BENCH[1] + 14.2], [BENCH[0], H0 + 2.6, BENCH[1] + 4.4], null, 40, 0.015);
  }, { cards: true });
  // 6. "And every answer was kind.": the kids hug their letters
  add(ls('n06') - 0.1, DAY, (T, t, u, S, C) => {
    town(S, 'day', [BENCH[0], H0, BENCH[1] + 3]);
    const hug = { armL: [-1.3, 0, 0.85], armR: [-1.3, 0, -0.85] };
    S.put(S.zoe, BENCH[0] + 1.0, BENCH[1] + 4.2, -0.2, { ...hug, head: [-0.05, 0, 0.08] }, 'sweet');
    S.put(S.ben, BENCH[0] - 1.5, BENCH[1] + 4.8, 0.25, { ...hug, head: [-0.05, 0, -0.08] }, 'sweet');
    for (const [c, i] of [[S.zoe, 1], [S.ben, 2]]) { const a = S.hand(c, true), b = S.hand(c, false); envAt(S, i, a.add(b).multiplyScalar(0.5).add(new THREE.Vector3(0, 0.2, 0.15)), [0, c.root.rotation.y, 0]); }
    const g = (T - ls('n06') - 0.3) / 1.0; S.burst([BENCH[0] - 0.2, H0 + 4.6, BENCH[1] + 4.8], 3.0, g > 0 && g < 1 ? 1 - g : 0, T);
    cam(C, T, u, [BENCH[0] - 0.3, H0 + 3.8, BENCH[1] + 14.5], [BENCH[0] - 0.3, H0 + 3.6, BENCH[1] + 13.2], [BENCH[0] - 0.25, H0 + 2.8, BENCH[1] + 4.5], null, 40, 0.012);
  });

  // ===== MAYA =====
  // 7. "Maya, who was nine, wanted to know who was writing them.": at the bottom of the path, looking up at the mailbox
  const MAYA0 = (S) => S.pathAt(0.17);
  add(ls('n07') - 0.1, DAY, (T, t, u, S, C) => {
    const p = MAYA0(S); town(S, 'day', p);
    S.put(S.maya, p[0], p[2], face([p[0], p[2]], MB), { armL: [-0.2, 0, 0.1], armR: [-1.6, 0, -0.5], head: [-0.25, 0, 0] }, T < w('n07', 4) ? 'stare' : 'determined');
    const h = headOf(S.maya); const d = new THREE.Vector3(MB[0] - p[0], 0, MB[1] - p[2]).normalize(), pr = new THREE.Vector3(-d.z, 0, d.x);
    const a = h.clone().addScaledVector(d, lerp(4.0, 3.4, ease(u))).addScaledVector(pr, 2.0); a.y += 0.1;
    C.position.copy(a); C.lookAt(h.x, h.y - 0.5, h.z); C.fov = 44; C.near = 0.1; C.far = 5000; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
  }, { name: { t0: ls('n07') + 0.1, text: 'MAYA · AGE 9', y: 0.14 } });
  // 8. "So one night, she posted a letter, and hid behind the old oak tree.": post... then run and hide
  const tRun = w('n08', 7) - 0.1, tHid = w('n08', 12);
  const mayaRun = (T) => smooth(tRun, tHid, T);
  add(ls('n08') - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, 'night', [-3, H0, 0]);
    const k = mayaRun(T);
    if (k <= 0) {
      const pk = smooth(w('n08', 4) - 0.4, w('n08', 4) + 0.15, T);
      S.put(S.maya, KIDP[0], KIDP[1], KRY, { armR: [lerp(-1.0, -2.05, pk), 0, 0.25], head: [-0.2, 0, 0] }, 'determined');
      if (pk < 0.98) { const h = S.hand(S.maya, true); h.y += 0.2; envAt(S, 3, h.lerp(SLOT, pk * pk), [0, Math.PI, 0]); }
    } else {
      const a = [KIDP[0], KIDP[1]], b = HIDE, x = lerp(a[0], b[0], k), z = lerp(a[1], b[1], k) + Math.sin(k * Math.PI) * 2.2;
      S.put(S.maya, x, z, k < 0.97 ? face(a, b) : face(HIDE, [0, 14]), k < 0.97 ? { walk: T * 11, walkAmp: 0.75, lean: 0.3 } : { armL: [-0.5, 0, 0.4], armR: [-0.5, 0, -0.4] }, 'scared');
    }
    cam(C, T, u, [9.5, H0 + 5.6, 7.5], [9.0, H0 + 5.4, 6.8], [-3.6, H0 + 2.2, -2.0], null, 44, 0.015);
  }, { time: { t0: ls('n08'), text: '🌙 THAT NIGHT' } });
  // 9. "Just before midnight,": Maya peeks round the trunk
  add(ls('n09') - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, 'night', [HIDE[0], H0, HIDE[1] + 4]);
    const pk = smooth(ls('n09'), ls('n09') + 0.7, T);
    S.put(S.maya, HIDE[0] - 0.7 * pk, HIDE[1] + 0.3, face(HIDE, [6, 30]) - 0.5, { lean: 0.1, tilt: 0.3 * pk, armR: [-1.3, 0, -0.5], armL: [-0.4, 0, 0.2], head: [0, -0.5, 0] }, 'stare');
    const h = headOf(S.maya);
    cam(C, T, u, [h.x - 4.6, h.y + 0.3, h.z + 2.2], [h.x - 4.1, h.y + 0.25, h.z + 1.9], [h.x, h.y - 0.3, h.z], null, 40, 0.01);
  });
  // 10. "...a little light came bobbing up the hill.": down the path: the torch coming up, the town's windows below
  const pemU = (T) => lerp(0.42, 0.26, clamp((T - w('n09', 3)) / (ls('n10') + 0.4 - w('n09', 3))));
  add(w('n09', 3) - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, 'night', [4, H(6, 30), 30], false);
    const uu = pemU(T), p = S.pathAt(uu), q = S.pathAt(uu - 0.01);
    S.put(S.pem, p[0], p[2], face([p[0], p[2]], [q[0], q[2]]), { walk: T * 5.5, walkAmp: 0.35, lean: 0.12, armR: [-1.15 + Math.sin(T * 5.5) * 0.08, 0, -0.05] }, 'neutral');
    const h = S.hand(S.pem, true); S.torchOn(true, h, new THREE.Vector3(q[0] - p[0], -0.35, q[2] - p[2]).normalize(), 1);
    cam(C, T, u, [-4.5, H0 + 4.6, -1.6], [-4.2, H0 + 4.4, -0.8], [5.5, H(6, 32) + 1.0, 34], [5.0, H(6, 28) + 1.5, 28], 30, 0.01);
  });
  // 11. "It was Mr. Pemberton, the town's old mailman.": he opens the mailbox with a key and reads her letter by torchlight
  const tOpen = ls('n10') + 0.3;
  add(ls('n10') - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, 'night', [0, H0, 3], false);
    const k = smooth(tOpen, tOpen + 0.7, T);
    S.mbDoor.rotation.y = -1.9 * k;
    const rd = smooth(tOpen + 0.8, tOpen + 1.4, T);
    S.put(S.pem, PEMP[0], PEMP[1], PRY + 0.6 * rd, { armL: [-1.1, 0, 0.25], armR: [lerp(-0.6, -1.25, k), 0, -0.2], head: [0.3, 0, 0] }, rd > 0.5 ? 'sweet' : 'neutral');
    const hl = S.hand(S.pem, false); S.torchOn(true, hl, new THREE.Vector3(0.3, -0.6, -1).normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), S.pem.root.rotation.y - Math.PI), 0.8);
    if (k > 0.5) inHand(S, S.pem, 3, true, [-1.2, S.pem.root.rotation.y + Math.PI, 0], 0.3);
    cam(C, T, u, [-5.2, H0 + 4.4, 8.2], [-4.6, H0 + 4.2, 7.4], [0.8, H0 + 3.2, 1.6], null, 40, 0.01);
  }, { name: { t0: w('n10', 3), text: 'MR. PEMBERTON · RETIRED MAILMAN', y: 0.14 } });
  // 12. "Mr. Pemberton?": Maya steps out from behind the oak
  add(ls('m1') - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, 'night', [-4, H0, -1], false);
    // she steps out from the side of the trunk (the side away from the camera's line) to OUT
    const k = smooth(ls('m1') - 0.1, ls('m1') + 0.6, T);
    const dO = new THREE.Vector2(OAK[0] - PEMP[0], OAK[1] - PEMP[1]).normalize(), SIDE = [OAK[0] + dO.y * 1.7, OAK[1] - dO.x * 1.7];
    const x = lerp(SIDE[0], OUT[0], k), z = lerp(SIDE[1], OUT[1], k);
    S.put(S.maya, x, z, face([x, z], PEMP), { walk: k < 1 ? T * 6 : null, walkAmp: 0.3 * (1 - k), armL: [-0.3, 0, 0.2], armR: [-0.3, 0, -0.2] }, 'gasp');
    S.put(S.pem, PEMP[0], PEMP[1], face(PEMP, OUT), { armL: [-1.1, 0, 0.25], armR: [-1.25, 0, -0.2], head: [0.1, 0, 0] }, 'shock');
    S.mbDoor.rotation.y = -1.9;
    S.torchOn(true, S.hand(S.pem, false), new THREE.Vector3(0.3, -1, 0.4).normalize(), 0.8);
    inHand(S, S.pem, 3, true, [-1.2, S.pem.root.rotation.y + Math.PI, 0], 0.3);
    // the camera is set from where she ends up, so she steps out from behind the oak into the shot
    S.put(S.maya, OUT[0], OUT[1], face(OUT, PEMP), {}, 'gasp'); const hEnd = headOf(S.maya);
    ots(C, T, S.maya, S.pem, -3.8, 1.6, 0.35, 0, 36);
    S.put(S.maya, x, z, face([x, z], PEMP), { walk: k < 1 ? T * 6 : null, walkAmp: 0.3 * (1 - k), armL: [-0.3, 0, 0.2], armR: [-0.3, 0, -0.2] }, 'gasp');
    const hNow = headOf(S.maya); C.lookAt(hEnd.clone().lerp(hNow, 0.35)); C.updateMatrixWorld(true);
  });
  // 13. "He jumped so high he nearly dropped his flashlight.": the jump; the torch tumbles up and he catches it
  const tJump = w('n11', 1);
  add(ls('n11') - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, 'night', [0, H0, 3], false);
    const j = (T - tJump) / 0.55, hop = j > 0 && j < 1 ? Math.sin(j * Math.PI) * 1.8 : 0;
    const flail = j > 0 && j < 1.4;
    S.put(S.pem, PEMP[0], PEMP[1], face(PEMP, OUT) + 0.4, flail ? { armL: [-2.6, 0, 0.6], armR: [-2.6, 0, -0.6], legL: [-0.5, 0, 0], legR: [0.3, 0, 0], head: [-0.2, 0, 0] } : { armL: [-1.4, 0, 0.3], armR: [-0.4, 0, -0.1] }, j > 0 && j < 2.2 ? 'shock' : 'nervousGrin', hop);
    S.mbDoor.rotation.y = -1.9;
    // the torch: flies up spinning, comes down, is caught (two-handed) at w(n11, 8)
    const tc = w('n11', 8), f = clamp((T - tJump - 0.1) / (tc - tJump - 0.1));
    const hl = S.hand(S.pem, false);
    if (T < tJump + 0.1 || f >= 1) S.torchOn(true, hl, new THREE.Vector3(0.6, -0.5, 1).normalize(), 0.8);
    else { const p = hl.clone(); p.y += Math.sin(f * Math.PI) * 3.4; p.x += f * 0.6; S.torchOn(true, p, new THREE.Vector3(Math.cos(T * 14), Math.sin(T * 14), 0.3).normalize(), 0.8); }
    S.put(S.maya, OUT[0], OUT[1], face(OUT, PEMP), {}, T < tJump + 0.8 ? 'shock' : 'laugh');
    cam(C, T, u, [PEMP[0] - 4.8, H0 + 4.4, PEMP[1] + 9.0], [PEMP[0] - 4.4, H0 + 4.3, PEMP[1] + 8.3], [PEMP[0] - 0.3, H0 + 3.8, PEMP[1]], null, 42, 0.015);
  });
  // 14. "I delivered letters for forty years. When I retired, I missed them terribly.": his close-up, a little embarrassed
  const tKept = w('p1', 13) - 0.1;
  const pemTalk = (S, fc, pose = {}) => {
    S.put(S.pem, PEMP[0], PEMP[1], face(PEMP, OUT) + 0.35, { armL: [-0.9, 0, 0.2], armR: [-1.0, 0, -0.25], head: [0.12, 0, 0], ...pose }, fc);
    S.mbDoor.rotation.y = -1.9;
    S.torchOn(true, S.hand(S.pem, false), new THREE.Vector3(-0.2, -1, 0.4).normalize(), 0.55);
  };
  add(ls('p1') - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, 'night', [0, H0, 3], false);
    pemTalk(S, T < w('p1', 10) ? 'softTalk' : 'tearyTalk');
    S.stack.visible = true; { const h = S.hand(S.pem, true); S.stack.position.copy(h).add(new THREE.Vector3(0, 0.25, 0.1)); S.stack.rotation.set(-0.6, 0, 0); }
    const h = headOf(S.pem), d = new THREE.Vector3(Math.sin(S.pem.root.rotation.y), 0, Math.cos(S.pem.root.rotation.y));
    const p = h.clone().addScaledVector(d, lerp(5.4, 4.6, ease(u))).add(new THREE.Vector3(0.6, -0.2, 0));
    C.position.copy(p); C.lookAt(h.x, h.y - 0.45, h.z); C.fov = 40; C.near = 0.1; C.far = 5000; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
  }, { name: { t0: w('p1', 4) - 0.1, text: '📮 40 YEARS', y: 0.14 } });
  // 15. "So I kept answering yours.": Maya looking up at him, a smile breaking
  add(tKept, NIGHT, (T, t, u, S, C) => {
    town(S, 'night', [0, H0, 3], false);
    pemTalk(S, 'sweet');
    S.put(S.maya, OUT[0], OUT[1], face(OUT, PEMP), { head: [-0.25, 0, 0], armL: [-0.3, 0, 0.15], armR: [-0.3, 0, -0.15] }, T < w('p1', 16) ? 'stare' : 'sweet');
    ots(C, T, S.maya, S.pem, -4.0, -0.9, 0.35, 0.05, 36);
  });
  // 16. "Maya promised to keep his secret.": she zips her lips; he chuckles
  add(ls('n12') - 0.1, NIGHT, (T, t, u, S, C) => {
    town(S, 'night', [0, H0, 3], false);
    pemTalk(S, 'laugh');
    const mp = OUT;
    const z = smooth(w('n12', 4) - 0.3, w('n12', 5) + 0.3, T);
    S.put(S.maya, mp[0], mp[1], face(mp, PEMP) + 0.5, { armR: [-2.05, 0, lerp(0.35, -0.55, z)], armL: [-0.3, 0, 0.15], head: [-0.15, 0, 0] }, z > 0.2 ? 'shut' : 'smile');
    const h = headOf(S.maya);
    cam(C, T, u, [h.x + 3.6, h.y + 0.2, h.z + 3.0], [h.x + 3.1, h.y + 0.15, h.z + 2.6], [h.x - 0.2, h.y - 0.6, h.z], null, 40, 0.01);
  });

  // ===== THE NEXT MORNING =====
  const tOut = ls('n13') - 0.1, tAtBox = w('n13', 10) - 0.1;
  const DOOR = [PEMH[0], PEMH[1] + 1.2], BOXP = [PEMBOX[0] - 1.7, PEMBOX[1]];
  const RYR = face(BOXP, PEMBOX) + 0.9;   // reading: turned from his mailbox toward the house
  const front = (C, h, ry, dist, dy, lookDy, fov = 40) => { const d = new THREE.Vector3(Math.sin(ry), 0, Math.cos(ry)); const p = h.clone().addScaledVector(d, dist); p.y += dy; C.position.copy(p); C.lookAt(h.x, h.y + lookDy, h.z); C.fov = fov; C.near = 0.1; C.far = 5000; C.updateProjectionMatrix(); C.updateMatrixWorld(true); };
  // 17. "But the next morning, there was a letter in his mailbox.": his cottage, the flag up, he comes down the path
  add(tOut, MORN, (T, t, u, S, C) => {
    town(S, 'morning', [PEMH[0] + 3, 0, PEMH[1] + 8]);
    const k = smooth(tOut + 0.3, tAtBox, T);
    const x = lerp(DOOR[0], BOXP[0], k), z = lerp(DOOR[1], BOXP[1], k);
    S.pemBox.userData.flag.rotation.x = Math.PI / 2 * smooth(tAtBox + 0.5, tAtBox + 0.9, T);
    S.put(S.pem, x, z, k < 0.98 ? face(DOOR, BOXP) : face(BOXP, PEMBOX), k < 0.98 ? { walk: T * 5, walkAmp: 0.32, lean: 0.08 } : { armR: [-1.4, 0, -0.1] }, k < 0.98 ? 'neutral' : 'shock');
    S.pemBox.userData.door.rotation.x = 1.4 * smooth(tAtBox + 0.1, tAtBox + 0.5, T);
    cam(C, T, u, [PEMH[0] + 13, 6.5, PEMH[1] + 22], [PEMH[0] + 11.5, 6.0, PEMH[1] + 20], [PEMH[0] + 3.5, 4.0, PEMH[1] + 6], [PEMBOX[0] - 0.5, 3.6, PEMBOX[1] - 1], 40, 0.012);
  }, { time: { t0: ls('n13'), text: '☀️ THE NEXT MORNING' } });
  // 18. "The first one in years.": close: he takes out an envelope, Mr. P ♥ in crayon; his eyes go wet
  add(w('n13', 11) - 0.1, MORN, (T, t, u, S, C) => {
    town(S, 'morning', [PEMBOX[0], 0, PEMBOX[1]]);
    S.pemBox.userData.door.rotation.x = 1.4; S.pemBox.visible = false;   // (a close-up: his mailbox sits just out of shot)
    S.put(S.pem, BOXP[0], BOXP[1], RYR, { armR: [-0.95, 0, -0.3], armL: [-0.3, 0, 0.1], head: [0.15, 0, 0] }, 'gladCry');
    inHand(S, S.pem, 3, true, [-0.5, RYR + Math.PI, 0], 0.35);
    front(C, headOf(S.pem), RYR - 0.12, lerp(6.6, 5.9, ease(u)), -0.4, -1.1);
  });
  // 19. "It had just one question.": he unfolds it, slowly
  add(ls('n14') - 0.1, MORN, (T, t, u, S, C) => {
    town(S, 'morning', [PEMBOX[0], 0, PEMBOX[1]]);
    S.pemBox.userData.door.rotation.x = 1.4; S.pemBox.visible = false;   // (a close-up: his mailbox sits just out of shot)
    S.put(S.pem, BOXP[0], BOXP[1], RYR, { armR: [-1.05, 0, -0.3], armL: [-1.05, 0, 0.3], head: [0.32, 0, 0] }, 'stare');
    const a = S.hand(S.pem, true), b = S.hand(S.pem, false); const c = a.add(b).multiplyScalar(0.5); c.y += 0.4;
    envAt(S, 4, c, [-0.4, S.pem.root.rotation.y + Math.PI, 0]);
    const h = headOf(S.pem);
    front(C, h, RYR - 0.1, lerp(6.4, 5.8, ease(u)), -0.7, -1.2);
  });
  // 20. "Who writes back to you?": the letter itself (2D), in Maya's wobbly writing, signed
  M2 = ls('m2') - 0.15;
  add(M2, MORN, (T, t, u, S, C) => {
    town(S, 'morning', [PEMBOX[0], 0, PEMBOX[1]]);
    S.pemBox.userData.door.rotation.x = 1.4; S.pemBox.visible = false;   // (a close-up: his mailbox sits just out of shot)
    S.put(S.pem, BOXP[0], BOXP[1], RYR, { armR: [-1.3, 0, -0.35], armL: [-1.3, 0, 0.35], head: [0.1, 0, 0] }, 'gladCry');
    front(C, headOf(S.pem), RYR - 0.12, 6.0, -0.3, -0.8);
  }, { note: true });
  // 21. "Now, every morning, there are two letters in the red mailbox.": the open door: two letters inside
  const tWide = w('n15', 11) - 0.1;
  add(ls('n15') - 0.1, MORN, (T, t, u, S, C) => {
    town(S, 'morning', [0, H0, 3]);
    S.mbDoor.rotation.y = -1.9;
    envAt(S, 5, new THREE.Vector3(-0.08, H0 + 1.2, 0.93), [-0.06, 0, 0.05]);
    envAt(S, 3, new THREE.Vector3(0.1, H0 + 1.86, 0.95), [-0.06, 0, -0.07]);
    cam(C, T, u, [1.6, H0 + 2.6, 5.4], [1.1, H0 + 2.2, 4.0], [0, H0 + 1.6, 0.9], null, 40, 0.008);
  });
  // 22. "One for the kids, and one for him.": Maya and Mr. Pemberton at the mailbox at sunrise, each with a letter; the end card
  END = le('n15') + 0.3;
  add(tWide, MORN, (T, t, u, S, C, fx) => {
    town(S, 'morning', [1, H0, 4]);
    S.mbDoor.rotation.y = -1.9;
    const mp = [-1.6, 2.8], pp = [1.9, 2.6];
    const wv = T > w('n15', 16) ? Math.sin(T * 9) * 0.35 : 0;
    S.put(S.maya, mp[0], mp[1], face(mp, [0, 16]) + 0.45, { armL: [-1.1, 0, 0.3], armR: [-2.6 - wv * 0.4, 0, -0.35 - wv], head: [-0.1, 0, 0] }, 'hugeGrin');
    inHand(S, S.maya, 5, false, [-0.6, S.maya.root.rotation.y + Math.PI, 0], 0.3);
    S.put(S.pem, pp[0], pp[1], face(pp, [0, 16]) - 0.45, { armR: [-1.1, 0, -0.3], armL: [-2.6 + wv * 0.4, 0, 0.35 + wv], head: [-0.05, 0, 0] }, 'laugh');
    inHand(S, S.pem, 3, true, [-0.6, S.pem.root.rotation.y + Math.PI, 0], 0.3);
    const e = smooth(END - 0.1, END + 1.2, T);
    fx.fade = 0.45 * smooth(END, END + 0.6, T);
    cam(C, T, u, [0.3, H0 + 4.4, 14.0], [0.3, H0 + 5.0 + e * 2, 16 + e * 4], [0.15, H0 + 3.1, 2.0], [0.15, H0 + 3.5, 1.5], 42, 0.01);
  }, { card: true });
  return { shots };
}

// ================= 2D: grain, chips, the letters, end card =================
const FONT = (w, px, fam = 'Montserrat') => `${w} ${px}px ${fam}, 'Noto Color Emoji'`;
function fit(ctx, text, px, maxW, wgt = 900, fam = 'Montserrat') { ctx.font = FONT(wgt, px, fam); const tw = ctx.measureText(text).width; if (tw > maxW) { px = Math.floor(px * maxW / tw); ctx.font = FONT(wgt, px, fam); } return px; }
function outlined(ctx, text, x, y, px, color, maxW, fam = 'Montserrat') {
  px = fit(ctx, text, px, maxW, 900, fam);
  ctx.lineJoin = 'round'; ctx.lineWidth = px * 0.18; ctx.strokeStyle = '#000'; ctx.strokeText(text, x, y); ctx.fillStyle = color; ctx.fillText(text, x, y);
}
function grain(ctx, W, H, T) {
  const r = rng(Math.floor(T * 30) + 7);
  ctx.save();
  for (let i = 0; i < 1200; i++) { const v = r() < 0.5 ? 0 : 255; ctx.fillStyle = `rgba(${v},${v},${v},${0.04 + r() * 0.05})`; ctx.fillRect(r() * W, r() * H, 1 + r() * 2.2, 1 + r() * 2.2); }
  if (r() < 0.2) { ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(r() * W, 0, 1.5, H); }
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
// handwriting: each letter rocks and sits a little off the line (wob 1 = a child's, 0.4 = a grown-up's neat hand)
function wobbly(ctx, text, x, y, px, seed, wob = 1, wgt = 700) {
  const r = rng(seed); ctx.font = FONT(wgt, px, '"DejaVu Sans"');
  const ws = [...text].map((ch) => ctx.measureText(ch).width * 1.04), tot = ws.reduce((a, b) => a + b, 0);
  let cx = x - tot / 2;
  [...text].forEach((ch, i) => { ctx.save(); ctx.translate(cx + ws[i] / 2, y + (r() - 0.5) * px * 0.16 * wob); ctx.rotate((r() - 0.5) * 0.22 * wob); ctx.fillText(ch, 0, 0); ctx.restore(); cx += ws[i]; });
}
function paper(ctx, W, H, a, tilt, cy = 0.4, hh = 0.36) {
  ctx.fillStyle = `rgba(10,14,24,${0.5 * clamp(a / 0.2)})`; ctx.fillRect(0, 0, W, H);
  const s = lerp(0.85, 1.0, easeOut(clamp(a / 0.3)));
  ctx.translate(W / 2, H * cy); ctx.rotate(tilt); ctx.scale(s, s);
  const pw = W * 0.8, ph = H * hh, x = -pw / 2, y = -ph / 2;
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 40; ctx.fillStyle = '#fdf8e8'; ctx.fillRect(x, y, pw, ph); ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(80,120,190,0.3)'; ctx.lineWidth = 3;
  for (let ly = y + 170; ly < y + ph - 30; ly += 110) { ctx.beginPath(); ctx.moveTo(x + 30, ly + 36); ctx.lineTo(x + pw - 30, ly + 36); ctx.stroke(); }
  return { pw, ph, x, y };
}
// the kind answers, in neat blue ink, never signed
function letterCard(ctx, W, H, c, T) {
  const a = T - c.t0; if (a < 0 || T > c.t1) return;
  ctx.save();
  const { pw, y } = paper(ctx, W, H, a, (c.seed % 3 - 1) * 0.04, 0.36, 0.34);
  ctx.fillStyle = '#2a4aa8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  wobbly(ctx, c.to, -pw * 0.22, y + 90, 64, c.seed, 0.35);
  c.body.forEach((t, i) => wobbly(ctx, t, 0, y + 200 + i * 110, 74, c.seed + i * 5, 0.35));
  ctx.restore();
}
// Maya's letter: a child's wobbly crayon writing, and she signs it
function mayaNote(ctx, W, H, a) {
  if (a <= 0) return;
  ctx.save();
  const { pw, ph, y } = paper(ctx, W, H, a, -0.05, 0.4, 0.38);
  ctx.fillStyle = '#7a4ad9'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  wobbly(ctx, 'Dear Mr. P,', -pw * 0.18, y + 90, 66, 4);
  ['WHO WRITES', 'BACK TO', 'YOU?'].forEach((t, i) => wobbly(ctx, t, 0, y + 210 + i * 112, 96, 11 + i * 7));
  ctx.fillStyle = '#d9303d'; wobbly(ctx, '♥ MAYA', pw * 0.2, y + ph - 60, 70, 3);
  ctx.restore();
}

export function overlay(ctx, T, W, H, i) {
  const x = EXTRA[i];
  if (x && x.chip) chip(ctx, W, H, '📜 TOWN LEGENDS #3', clamp(T / 0.3) * (1 - clamp((T - 3.2) / 0.4)));
  if (x && x.time) chip(ctx, W, H, x.time.text, clamp((T - x.time.t0) / 0.3) * (1 - clamp((T - x.time.t0 - 2.4) / 0.4)), 0.14, '#ffffff');
  if (x && x.name) chip(ctx, W, H, x.name.text, clamp((T - x.name.t0) / 0.3) * (1 - clamp((T - x.name.t0 - 2.2) / 0.4)), x.name.y, '#ffd780');
  if (x && x.cards) for (const c of CARDS) letterCard(ctx, W, H, c, T);
  if (x && x.note) mayaNote(ctx, W, H, T - M2);
  if (x && x.card) {
    const a = clamp((T - END) / 0.4);
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    outlined(ctx, '📜 TOWN LEGENDS #3', W / 2, H * 0.33, 70, '#ffd780', W * 0.86);
    outlined(ctx, 'THE MAILBOX', W / 2, H * 0.415, 110, '#ffffff', W * 0.9, '"DejaVu Serif"');
    outlined(ctx, 'ON THE HILL', W / 2, H * 0.48, 110, '#ffffff', W * 0.9, '"DejaVu Serif"');
    outlined(ctx, 'FOLLOW FOR THE NEXT LEGEND 👆', W / 2, H * 0.56, 52, '#ffffff', W * 0.86);
    ctx.restore();
  }
  grain(ctx, W, H, T);
}
