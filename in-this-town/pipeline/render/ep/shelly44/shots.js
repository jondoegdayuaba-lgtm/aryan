// Shot list for "In This Town - Sir Shelly's One Word" (Part 44), the sequel to Part 15. Bright Roblox style, the camera
// always moving, a face held on every big beat and a reaction after every reveal.
// Signature start: the town hall bell rings three times under "In this town" (the three-note bell sting in the mix).
// Clues in plain sight from the first porch shot: the faded R on Sir Shelly's shell and the old photo on the side table.
// The last shot matches the first porch shot, so the video loops.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeTown, SQ, STAGE, BELL, BAKERY, ORTIZ_AT, HOME, ROCK, ROCK_SEAT, LIB, LIBT, WILLOW, SHELLY_UW, BOARD, BOARD_RY,
  PHOTO_T, BED, BOWL, SH_HOME, ROCKP, HELM, POND } from './sets.js';

export const makers = { town: () => makeTown() };
export const captionStyle = { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.35,
  emoji: { tortoise: '🐢', lettuce: '🥬', bunny: '🐰', pickles: '🐶', drone: '🚁', rock: '🪨', pineapple: '🍍', willow: '🌳', photo: '📷',
    secret: '🤫', birthday: '🎂', ruthie: '💚', delicious: '🍫', gone: '😱' } };
export const chipStyle = { y: 0.155 };
export const style = { roblox: true };

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s;
  const le = (id) => line(id).e;
  const w = (id, i) => line(id).words[i].s;
  const we = (id, i) => line(id).words[i].e;

  const cam = (C, T, u, a, b, la, lb, fov = 45, shake = 0.02, e = ease, roll = 0) => {
    const k = e(clamp(u));
    const p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    const s = shake;
    C.position.set(p[0] + noise1(T * 0.9, 1) * s, p[1] + noise1(T * 0.8, 2) * s, p[2] + noise1(T * 0.7, 3) * s);
    C.up.set(0, 1, 0);
    C.lookAt(l[0] + noise1(T * 0.6, 4) * s * 0.6, l[1] + noise1(T * 0.5, 5) * s * 0.6, l[2]);
    if (roll) C.rotateZ(roll);
    C.fov = fov; C.near = 0.2; C.far = 5000; C.updateProjectionMatrix();
  };
  const flashIn = (fx, t, d = 0.18, a = 0.8) => { if (t >= 0) fx.flash = Math.max(fx.flash || 0, a * (1 - clamp(t / d))); };
  const talk = (T, id, open = 'happy', closed = 'smile') => {
    const L = line(id); if (T < L.s || T > L.e) return closed;
    for (let i = 0; i < L.words.length; i++) { const s = L.words[i].s, e = we(id, i); if (T >= s && T < e) return (T - s) / Math.max(0.08, e - s) < 0.6 ? open : closed; }
    return closed;
  };
  const V = new THREE.Vector3();
  const headOf = (c) => { c.root.updateMatrixWorld(true); c.head.getWorldPosition(V); const k = c.root.scale.x; return [V.x, V.y + 0.6 * k, V.z]; };
  const faceCam = (C, T, u, c, { d0 = 6.6, d1 = 5.9, side = 0.25, dy = 0.2, ly = 0, ox = 0, fov = 40, shake = 0.005 } = {}) => {
    const h = headOf(c), a = c.root.rotation.y + side;
    const p = (d) => [h[0] + Math.sin(a) * d + ox, h[1] + dy, h[2] + Math.cos(a) * d];
    cam(C, T, u, p(d0), p(d1), [h[0] + ox, h[1] + ly, h[2]], null, fov, shake);
  };
  // the tortoise: placement, his head in the world, a close-up on his face
  const shel = (S, x, z, ry, p = {}, f = 'neutral', y = 0, t = S.shelly) => { t.root.visible = true; t.at(x, y, z, ry); t.pose(p); t.setFace(f); return t; };
  const headT = (t) => { t.root.updateMatrixWorld(true); t.head.getWorldPosition(V); return [V.x, V.y, V.z]; };
  const tCam = (C, T, u, t, { d0 = 4.6, d1 = 3.8, side = 0.3, dy = 0.35, ly = 0, fov = 40, shake = 0.004 } = {}) => {
    const h = headT(t), a = t.root.rotation.y + side;
    const p = (d) => [h[0] + Math.sin(a) * d, h[1] + dy, h[2] + Math.cos(a) * d];
    cam(C, T, u, p(d0), p(d1), [h[0], h[1] + ly, h[2]], null, fov, shake);
  };
  const F44 = Object.fromEntries(['smile', 'happy', 'grin', 'gasp', 'shock', 'worried', 'sweet', 'gladCry', 'teary', 'laugh', 'determined'].map((f, i) => [f, i]));
  const blink = (T, f, every = 3.1, ph = 0) => (((T + ph) % every) < 0.13 ? 'blink' : f);
  const shots = [];
  const add = (start, set, fx, run, extra = {}) => shots.push({ start, set, fx, run, ...extra });

  const DAY = { exposure: 1.02, bloom: [0.4, 0.5, 0.85], vignette: 0.2, sat: 1.16 };
  const WARM = { exposure: 1.02, bloom: [0.45, 0.5, 0.85], vignette: 0.28, sat: 1.12 };
  const SUNSET = { exposure: 1.0, bloom: [0.5, 0.55, 0.8], vignette: 0.3, sat: 1.18 };
  const NIGHT = { exposure: 1.08, bloom: [0.6, 0.5, 0.8], vignette: 0.36, sat: 1.1 };
  const FLASH = { exposure: 1.06, bloom: [0.45, 0.5, 0.85], vignette: 0.42, sat: 0.7, sepia: 0.42 };
  const flash = (f) => ({ ...FLASH, ...f });

  // ---------- staging helpers ----------
  const town = (S, x, z, mood = 0, k = 1, front = false) => { S.reset(); S.setMood(mood); S.light(x, z, k, front); };
  const run = (T, rate = 13, amp = 1.0, x = {}) => ({ walk: T * rate, walkAmp: amp, lean: 0.22, ...x });
  const walkP = (T, rate = 8, amp = 0.55, x = {}) => ({ walk: T * rate, walkAmp: amp, ...x });
  const D = 1.25;   // the porch deck top
  const count = (T, t0, t1, a, b) => Math.round(lerp(a, b, easeOut(clamp((T - t0) / (t1 - t0)))));
  const knitArms = (T, x = {}) => ({ armL: [-0.95 + Math.sin(T * 9) * 0.08, 0, 0.32], armR: [-0.95 - Math.sin(T * 9) * 0.08, 0, -0.32], ...x });
  const LAP = { armL: [-0.75, 0, 0.18], armR: [-0.75, 0, -0.18] };
  // Grandma in her rocking chair; knit: her needles going, else her hands in her lap
  const rocker = (S, T, fc, knit = true, x = {}) => {
    const rock = Math.sin(T * 1.7) * (knit ? 0.05 : 0.02);
    S.chair.rotation.x = rock;
    if (knit) { S.grandma.root.add(S.knit); S.knit.visible = true; S.knit.position.set(0, 2.5, 1.55); }
    S.put(S.grandma, ROCK[0], ROCK[1] + 0.15, 0.25, { sit: true, ...(knit ? knitArms(T) : LAP), ...x }, fc, ROCK_SEAT);
    S.grandma.root.rotation.x = rock;
    return S.grandma;
  };
  const home = (S, p = {}, f = 'neutral') => shel(S, SH_HOME[0], SH_HOME[1], 0, p, f, D);
  // the porch, wide from the yard (the first shot after the rule, and the last shot of the video)
  const porchWide = (C, T, u, k = 0) => cam(C, T, u, [-0.2, 8.4, 1.8], [-0.4, 7.4, -1.4], [-0.3, 4.0, -19.8], [-0.3, 3.8, -19.8], 42, 0.008);
  // the crowd in an arc on the lawn in front of the willow, facing it
  const arc = (cr, cx, cz, r0, r1, a0 = -1.1, a1 = 1.1) => cr.people.forEach((p, k) => { const n = cr.people.length, f = (k + 0.5) / n, a = lerp(a0, a1, f); const rr = k % 2 ? r1 : r0; p.x = cx + Math.sin(a) * rr; p.z = cz + Math.cos(a) * rr; });
  const sniffDog = (S, x, z, ry, T, x2 = {}) => S.putDog(S.sniff, x, z, ry, { walk: T * 9, head: [0.55 + Math.sin(T * 11) * 0.08, Math.sin(T * 3) * 0.35, 0], ears: 0.2, wag: T * 10, ...x2 });
  // under the willow: Sir Shelly faces the lawn, Grandma kneels in front of him and a little to his right (screen left from the lawn)
  const UW = SHELLY_UW, SH_RY = 0, GM_UW = [UW[0] - 3.3, UW[1] + 1.5], GP_UW = [UW[0] - 5.4, UW[1] + 3.8], ME_UW = [UW[0] + 2.7, UW[1] + 3.3];
  const toward = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
  const GM_RY = toward(GM_UW, UW), GP_RY = toward(GP_UW, UW), ME_RY = toward(ME_UW, UW);
  const OPEN = 1.75;   // the front of the willow's curtain is drawn back for the close shots under it
  const willowT = (S, T, mood, k = 1, front = false, open = OPEN) => { town(S, UW[0], UW[1], mood, k, front); S.willow.sway(T); S.willow.open(open); S.duckSwim(T); };
  const leanOver = (x = {}) => ({ lean: 0.28, head: [0.3, 0, 0], armL: [-0.55, 0, 0.25], armR: [-0.55, 0, -0.25], ...x });
  const LOOK = { yaw: -0.85, up: 0.75, out: 1 };   // Sir Shelly, head turned and raised to Grandma beside him
  const holdUp = { armL: [-1.35, 0, 0.35], armR: [-1.35, 0, -0.35] };
  const shellyHeld = (S, gx, gz, gry, f, up = 0) => {   // Sir Shelly in Grandma's arms, at her chest
    const fx = Math.sin(gry), fz = Math.cos(gry);
    const t = shel(S, gx + fx * 1.25, gz + fz * 1.25, gry + Math.PI, { out: 0.8, up }, f, 2.35); t.root.scale.setScalar(0.72); return t;
  };

  // ===== THE RULE =====
  // 1. "In this town,": the town hall bell rings three times (our signature start)
  add(0, 'town', DAY, (T, t, u, S, C, fx) => {
    town(S, SQ[0], -80, 0, 1.2);
    S.bell.rotation.z = Math.sin((T - 0.1) / 0.64 * Math.PI * 2) * 0.42 * Math.exp(-T * 0.6);
    flashIn(fx, T - 0.1, 0.14, 0.25);
    cam(C, T, u, [BELL[0] + 2.4, 43.6, BELL[2] + 21], [BELL[0] + 1.4, 44.4, BELL[2] + 16.5], [BELL[0], 45.0, BELL[2]], null, 42, 0.02);
  }, { chip: 'IN THIS TOWN...' });
  // 2. "every pet gets to say one word.": Main Street, pets out with their people
  add(w('l01', 3) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    town(S, 30, -11, 0, 1.2);
    S.crowd44.update(T, { mode: 'walk', face: 'smile', walk: (p) => [14 + p.i * 3.1 + T * 2.4, -11.3 + (p.i % 2) * 0.8, Math.PI / 2], keep: (p) => p.i < 5 });
    [...S.dogs, S.pickles].forEach((d, k) => { S.putDog(d, 15.5 + k * 3.1 + T * 2.4, -9.0 + (k % 2) * 0.7, Math.PI / 2, { walk: T * 10, wag: T * 12, head: [0.1, 0, 0] }); d.setFace('happy'); });
    S.pickChoc.visible = false;
    cam(C, T, u, [43, 3.0, -8.0], [42, 2.8, -8.4], [26, 2.2, -10], [27, 2.0, -10], 42, 0.012);
  }, { chip: 'EVERY PET', hud: (T) => (T > w('l01', 8) ? { icon: '💬', text: '1 WORD', pop: T - w('l01', 8) } : null) });
  // 3. "Just one, in its whole life.": a puppy holds its breath, eyes wide
  add(w('l01', 10) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    town(S, 28, -10, 0, 1.0);
    const d = S.dogs[2]; S.putDog(d, 28, -10, 0.25, { sit: true, wag: T * 6, head: [0.2, 0, Math.sin(T * 2) * 0.12], ears: 0.4 }); d.setFace(T > w('l01', 14) ? 'shock' : 'puppy');
    d.root.updateMatrixWorld(true); d.head.getWorldPosition(V);
    cam(C, T, u, [V.x + 1.8, V.y + 0.5, V.z + 6.0], [V.x + 1.3, V.y + 0.35, V.z + 4.7], [V.x, V.y, V.z], null, 40, 0.006);
  }, { hud: (T) => ({ icon: '💬', text: '1 WORD / LIFE', pop: T - (w('l01', 10) - 0.08) }) });
  // 4. "My grandma's tortoise is eighty years old.": the porch; Sir Shelly (the R on his shell), Grandma knitting, the old photo
  add(ls('l02') - 0.1, 'town', WARM, (T, t, u, S, C) => {
    town(S, HOME[0], HOME[1] + 6, 0, 1.0);
    rocker(S, T, 'sweet');
    home(S, { out: 0.75, yaw: Math.sin(T * 0.8) * 0.15 }, blink(T, 'neutral'));
    porchWide(C, T, u);
  }, { chip: 'SIR SHELLY', hud: (T) => { const n = count(T, w('l02', 4) - 0.1, we('l02', 6), 1, 80); return T > w('l02', 4) - 0.1 ? { icon: '🐢', text: String(n), pop: n === 80 ? T - we('l02', 6) : null } : null; } });
  // 5. "And he still hasn't said his.": his face; one slow blink, mouth shut
  add(w('l02', 7) - 0.08, 'town', WARM, (T, t, u, S, C) => {
    town(S, HOME[0], HOME[1] + 6, 0, 1.0);
    rocker(S, T, 'sweet');
    const sh = home(S, { out: 0.85, up: 0.1 }, smooth(w('l02', 10), w('l02', 10) + 0.06, T) > 0.5 && T < w('l02', 10) + 0.42 ? 'blink' : 'neutral');
    tCam(C, T, u, sh, { d0: 4.4, d1: 3.3, side: 0.35, dy: 0.25, fov: 40 });
  }, { hud: () => ({ icon: '💬', text: '0 WORDS', color: '#ff6b6b' }) });

  // ===== THE EXAMPLES =====
  const libSet = (S, T, kidF, quiet) => {
    town(S, LIB[0], LIB[1] + 8, 0, 1.2);
    S.books.visible = true; S.bunny.visible = true; S.libBook.visible = true;
    S.bunny.rotation.y = -0.45;
    S.put(S.librarian, LIB[0] - 0.4, LIB[1] + 5.0, 0.1, { armR: [-1.1, 0, -0.2], armL: [-1.0, 0, 0.3] }, quiet ? 'smug' : 'nervous');
    S.libKids.forEach((c, k) => {
      const jump = quiet ? 0 : Math.abs(Math.sin(T * 7 + k * 1.7)) * 0.9;
      S.put(c, LIB[0] - 3.0 + k * 2.2, LIB[1] + 9.0 + (k % 2) * 1.0, [0.25, -0.1, -0.3][k], quiet ? { armL: [-0.2, 0, 0.1], armR: [-0.2, 0, -0.1] } : { armL: [-2.6, 0, 0.3 + Math.sin(T * 9 + k) * 0.2], armR: [-2.6, 0, -0.3] }, kidF, jump);
    });
  };
  // 6. "The librarian's bunny used hers on the very first day.": story time, three very loud kids
  add(ls('l03') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    libSet(S, T, 'laugh', false);
    S.bunny.userData.shh(false);
    cam(C, T, u, [LIB[0] + 2.0, 7.2, LIB[1] + 29], [LIB[0] + 1.6, 6.6, LIB[1] + 25.5], [LIB[0] + 1.0, 3.2, LIB[1] + 7], null, 44, 0.012);
  }, { chip: 'THE LIBRARY' });
  // 7. "Shhh.": the bunny, paw to her mouth
  add(ls('bn0') - 0.12, 'town', DAY, (T, t, u, S, C, fx) => {
    libSet(S, T, 'laugh', false);
    S.bunny.userData.shh(T > w('bn0', 0) - 0.08);
    const b = S.bunny; b.updateMatrixWorld(true);
    const a = b.rotation.y + 0.2, hx = b.position.x, hy = b.position.y + 1.5, hz = b.position.z;
    flashIn(fx, T - w('bn0', 0), 0.14, 0.3);
    cam(C, T, u * 1.6, [hx + Math.sin(a) * 6.0, hy + 0.5, hz + Math.cos(a) * 6.0], [hx + Math.sin(a) * 3.6, hy + 0.3, hz + Math.cos(a) * 3.6], [hx, hy, hz], null, 40, 0.01, easeOut);
  });
  // 8. ...and the kids freeze
  add(w('bn0', 0) + 0.55, 'town', DAY, (T, t, u, S, C) => {
    libSet(S, T, 'shock', true);
    S.bunny.userData.shh(true);
    cam(C, T, u, [LIB[0] - 0.8, 4.6, LIB[1] + 21], [LIB[0] - 0.8, 4.4, LIB[1] + 19.5], [LIB[0] - 0.8, 3.0, LIB[1] + 9.5], null, 42, 0.006);
  });
  const bakery = (S, T, mayorF, sniffP, baker = true) => {
    town(S, BAKERY[0], BAKERY[1] + 9, 0, 1.2);
    S.mDonut.visible = true; S.mCrumbs.visible = true;
    S.put(S.mayor, BAKERY[0] - 0.5, BAKERY[1] + 8.6, 0.25, { armR: [-1.2, 0, -0.1], armL: [-0.3, 0, 0.2] }, mayorF);
    if (baker) S.put(S.baker, BAKERY[0] - 4.6, BAKERY[1] + 7.2, 0.7, { armR: [-1.55, 0.3, -0.1], armL: [-0.2, 0, 0.2] }, 'angry');
    if (sniffP) sniffDog(S, ...sniffP, T);
  };
  // 9. "Sergeant Sniffles used his on his very first case.": the bakery's donuts are gone; the mayor whistles
  add(ls('l04') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    const k = easeOut(clamp(t / 1.6));
    bakery(S, T, 'nervousGrin', [lerp(BAKERY[0] + 9, BAKERY[0] + 4.4, k), BAKERY[1] + 11.0, -2.0]);
    if (k >= 1) S.sniff.pose({ head: [0.4, 0, 0], ears: 0.2 });
    cam(C, T, u, [BAKERY[0] + 3.0, 7.6, BAKERY[1] + 31], [BAKERY[0] + 2.0, 6.8, BAKERY[1] + 27.5], [BAKERY[0] - 0.4, 3.4, BAKERY[1] + 9.5], null, 44, 0.012);
  }, { chip: 'FIRST CASE' });
  // 10. "Guilty.": Sergeant Sniffles, low and close
  add(ls('sn0') - 0.12, 'town', DAY, (T, t, u, S, C) => {
    bakery(S, T, 'nervousGrin', null);
    const dx = BAKERY[0] + 4.4, dz = BAKERY[1] + 11.0, ry = -0.85;
    S.putDog(S.sniff, dx, dz, ry, { sit: true, head: [-0.1, 0.35, 0], ears: 0.1 }); S.sniff.setFace2('determined', talk(T, 'sn0', 'talk', 'smug'));
    S.sniff.root.updateMatrixWorld(true); S.sniff.head.getWorldPosition(V);
    const a = ry + 0.75;
    cam(C, T, u, [V.x + Math.sin(a) * 7.4, V.y + 0.1, V.z + Math.cos(a) * 7.4], [V.x + Math.sin(a) * 6.2, V.y, V.z + Math.cos(a) * 6.2], [V.x, V.y - 0.2, V.z], null, 40, 0.006);
  });
  // 11. ...the mayor, caught with crumbs in his mustache
  add(w('sn0', 0) + 0.38, 'town', DAY, (T, t, u, S, C, fx) => {
    bakery(S, T, 'shock', null, false);
    flashIn(fx, t, 0.12, 0.3);
    faceCam(C, T, u, S.mayor, { d0: 7.4, d1: 6.0, side: 0.1, dy: 0.1, shake: 0.03 });
  });
  // 12. "And my dog Pickles?": Pickles in our yard
  add(ls('l05') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, 8, -13, 0, 1.0);
    S.putDog(S.pickles, 8, -13.2, 0.35, { sit: true, wag: T * 14, head: [0.1, 0, Math.sin(T * 3) * 0.15], ears: 0.3 }); S.pickles.setFace('happy'); S.pickChoc.visible = false;
    S.pickles.root.updateMatrixWorld(true); S.pickles.head.getWorldPosition(V);
    cam(C, T, u, [V.x + 2.2, V.y + 0.6, V.z + 6.4], [V.x + 1.6, V.y + 0.4, V.z + 5.0], [V.x, V.y, V.z], null, 42, 0.006);
  }, { chip: 'PICKLES' });
  // 13. "You already know what Pickles said.": Part 15, the summer fair: the giant cake, Pickles covered in chocolate
  const fair = (S, T) => {
    town(S, STAGE[0], STAGE[1] + 2, 0, 1.0);
    S.banNow.visible = false; S.banFair.visible = true; S.fairCake.g.visible = true;
    S.put(S.mayor, STAGE[0] + 1.8, STAGE[1] - 3.2, -0.5, { armL: [-0.4, 0, 0.2], armR: [-0.4, 0, -0.2] }, 'shock', 2.4);
    S.putDog(S.pickles, STAGE[0] - 0.6, STAGE[1] - 1.8, 0.4, { sit: true, wag: T * 10, head: [0.1, 0, 0] }, 2.4);
  };
  add(w('l05', 4) - 0.08, 'town', flash({}), (T, t, u, S, C) => {
    fair(S, T); S.pickles.setFace('smug');
    cam(C, T, u, [STAGE[0] + 1.5, 7.2, STAGE[1] + 14], [STAGE[0] + 0.5, 5.6, STAGE[1] + 9.5], [STAGE[0] - 1.0, 4.4, STAGE[1] - 2.5], null, 42, 0.008);
  }, { chip: 'PART 15' });
  // 14. "Delicious.": Pickles, close
  add(ls('pk0') - 0.1, 'town', flash({}), (T, t, u, S, C) => {
    fair(S, T); S.pickles.setFace2('smug', talk(T, 'pk0', 'talk', 'smug'));
    S.pickles.root.updateMatrixWorld(true); S.pickles.head.getWorldPosition(V);
    cam(C, T, u, [V.x + 1.6, V.y + 0.3, V.z + 4.6], [V.x + 1.2, V.y + 0.2, V.z + 3.5], [V.x, V.y, V.z], null, 40, 0.005);
  });

  // ===== SIR SHELLY =====
  // 15. "But Sir Shelly? Eighty years.": the neighbours lean over the porch rail, waiting
  const porchCrowd = (S, T, face, look) => {
    S.crowd44.people.forEach((p, k) => { const f = (k + 0.5) / 26; p.x = lerp(-9, 9, f) + (k % 2) * 0.6; p.z = -10.0 - (k % 3) * 1.4; });
    S.crowd44.update(T, { mode: 'idle', face, look, keep: (p) => p.i < 16 });
  };
  add(ls('l06') - 0.1, 'town', WARM, (T, t, u, S, C) => {
    town(S, HOME[0], HOME[1] + 6, 0, 1.0);
    rocker(S, T, 'sweet');
    home(S, { out: 0.8 }, blink(T, 'neutral'));
    porchCrowd(S, T, 'gasp', [SH_HOME[0], SH_HOME[1]]);
    cam(C, T, u, [0.7, 3.3, -21.6], [0.4, 3.2, -21.4], [-0.7, 3.9, -11], [-0.5, 3.8, -11], 46, 0.008);
  }, { hud: (T) => (T > w('l06', 3) ? { icon: '🐢', text: '80 YEARS', pop: T - w('l06', 3) } : null) });
  // 16. "Not one single word!": he yawns; the whole street groans
  add(w('l06', 5) - 0.08, 'town', WARM, (T, t, u, S, C) => {
    town(S, HOME[0], HOME[1] + 6, 0, 1.0);
    rocker(S, T, 'smile');
    const y = smooth(w('l06', 5), w('l06', 6) + 0.1, T) * (1 - smooth(we('l06', 8), we('l06', 8) + 0.3, T));
    const sh = home(S, { out: 0.9, up: y * 0.4 }, y > 0.4 ? 'yawn' : 'neutral');
    tCam(C, T, u, sh, { d0: 4.0, d1: 3.4, side: -0.3, dy: 0.3, fov: 40 });
  }, { hud: () => ({ icon: '💬', text: '0 WORDS', color: '#ff6b6b' }) });
  // 17. "Grandma found him when she was seven.": her hand on his shell, right on the R
  add(ls('l07') - 0.1, 'town', WARM, (T, t, u, S, C) => {
    town(S, HOME[0], HOME[1] + 6, 0, 1.0);
    S.knit.visible = false;
    S.put(S.grandma, ROCK[0], ROCK[1] + 0.15, 0.6, { sit: true, armL: [-0.75, 0, 0.18], armR: [-1.0, 0.2, -0.55], lean: 0.12, head: [0.25, 0.2, 0] }, 'sweet', ROCK_SEAT);
    shel(S, ROCK[0] + 2.9, ROCK[1] + 0.5, -0.9, { out: 0.8, up: 0.35, yaw: -0.2 }, blink(T, 'smile'), D);
    cam(C, T, u, [ROCK[0] + 4.8, 7.6, ROCK[1] + 12.5], [ROCK[0] + 4.0, 7.0, ROCK[1] + 10.8], [ROCK[0] + 1.2, 4.7, ROCK[1] - 0.2], null, 42, 0.006);
  }, { chip: 'GRANDMA & SHELLY' });
  // 18. "And in seventy-three years, they have never spent one single night apart.": night on the porch
  add(w('l07', 7) - 0.08, 'town', NIGHT, (T, t, u, S, C) => {
    town(S, HOME[0], HOME[1] + 6, 2, 1.0);
    S.lampLight.position.set(-1.5, 7.2, -17.6); S.lampLight.distance = 18; S.lampLight.intensity = 2.2; S.lampLight.position.set(-1.0, 7.6, -16.4);
    rocker(S, T, 'sleep', false, { head: [0.25, 0, 0.12] });
    home(S, { out: 0.35, up: -0.1 }, 'sleep');
    cam(C, T, u, [0.4, 6.6, -3.8], [0.0, 7.6, -5.2], [-2.0, 5.4, -19.2], [-2.0, 5.1, -19.2], 44, 0.006);
  }, { hud: (T) => (T > w('l07', 9) ? { icon: '🌙', text: '73 YEARS', pop: T - w('l07', 9) } : null) });

  // ===== THE BETS =====
  const ROW44 = (i) => 16.0 - i * 2.7;
  const bw = (lx, ly, lz) => { const c = Math.cos(BOARD_RY), s = Math.sin(BOARD_RY); return [BOARD[0] + lx * c + lz * s, ly, BOARD[1] - lx * s + lz * c]; };
  const boardCam = (C, T, u, ly, d0, d1, lx = 0, fov = 42, shake = 0.01) => cam(C, T, u, bw(lx + 0.6, ly + 0.4, d0), bw(lx + 0.3, ly + 0.2, d1), bw(lx, ly, 0), null, fov, shake);
  const lit = (S, i, T, t0) => { const r = S.betRows[i], k = smooth(t0 - 0.05, t0 + 0.12, T); r.m.emissiveIntensity = k * 0.8; r.hl.material.opacity = k * 0.5; };
  // 19. "So for his eightieth birthday, the whole town bet on his word!": the square, the banner, the board
  add(ls('l08') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, SQ[0] + 8, SQ[1] - 6, 0, 1.6);
    S.crowd.update(T, { mode: T > w('l08', 8) ? 'cheer' : 'idle', face: T > w('l08', 8) ? 'laugh' : 'happy', look: [BOARD[0], BOARD[1]] });
    cam(C, T, u, [SQ[0] + 30, 24, SQ[1] + 30], [SQ[0] + 28, 14, SQ[1] + 22], [SQ[0] + 16, 6, SQ[1] - 10], [SQ[0] + 19, 8, SQ[1] - 10], 46, 0.02);
  }, { chip: 'THE BIG BET' });
  // 20. "Lettuce? Slow? Nap?": the board, one row lights up at a time
  add(ls('l08a') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, BOARD[0], BOARD[1] + 4, 0, 1.0);
    lit(S, 0, T, w('l08a', 0)); lit(S, 1, T, w('l08b', 0)); lit(S, 2, T, w('l08c', 0));
    const ly = T < w('l08b', 0) - 0.05 ? ROW44(0) : T < w('l08c', 0) - 0.05 ? ROW44(1) : ROW44(2);
    boardCam(C, T, u, ly, 23.5, 21.5, -0.6, 42, 0.02);
  });
  // 21. "The librarian put fifty dollars on I love you.": she slaps her fifty on the board
  add(ls('l09') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, BOARD[0], BOARD[1] + 4, 0, 1.0);
    const slap = smooth(w('l09', 3) - 0.2, w('l09', 3), T);
    S.pinned.visible = T > w('l09', 3); lit(S, 3, T, w('l09', 6));
    const p = bw(3.2, 0, 2.6); S.fifty.visible = T < w('l09', 3);
    S.put(S.librarian, p[0], p[2], BOARD_RY + Math.PI, { armR: [-1.6 - slap * 0.6, 0, -0.2], armL: [-0.2, 0, 0.2] }, T > w('l09', 3) ? 'proud' : 'happy');
    cam(C, T, u, bw(10.0, 5.4, 3.4), bw(9.0, 5.8, 3.0), bw(3.0, 6.0, 1.6), bw(3.0, 6.6, 1.6), 44, 0.01);
  });
  // 22. "Again.": the librarian, very sure of herself
  add(w('l09', 7) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    town(S, BOARD[0], BOARD[1] + 4, 0, 1.0);
    S.pinned.visible = true; lit(S, 3, T, 0);
    const p = bw(3.4, 0, 4.8);
    S.put(S.librarian, p[0], p[2], BOARD_RY + 0.3, { armL: [-0.2, 0, 0.3], armR: [-0.2, 0, -0.3] }, 'smug');
    faceCam(C, T, u, S.librarian, { d0: 6.2, d1: 5.6, side: 0.2 });
  }, { hud: (T) => ({ icon: '🙄', text: 'AGAIN', pop: T - (w('l09', 7) - 0.08) }) });
  // 23. "And Grandpa put one dollar on a word he wouldn't tell anyone.": one dollar in the jar, the ticket hidden
  add(ls('l10') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, BOARD[0], BOARD[1] + 4, 0, 1.0);
    const p = bw(-8.0, 0, 3.9);
    const drop = smooth(w('l10', 3), w('l10', 4) + 0.2, T);
    S.oneBill.visible = drop < 0.95; S.ticket.visible = T > w('l10', 7);
    S.put(S.grandpa, p[0], p[2], BOARD_RY + Math.PI + (T > w('l10', 7) ? 0.6 : 0), { armR: T > w('l10', 7) ? [-0.6, 0, -0.2] : [-1.2 - drop * 0.4, 0, -0.1], armL: [-0.2, 0, 0.2] }, T > w('l10', 8) ? 'smirk' : 'happy');
    S.crowd44.people.forEach((pp, k) => { const q = bw(-16 + (k % 3) * 1.6, 0, 2.5 + Math.floor(k / 3) * 1.7); pp.x = q[0]; pp.z = q[2]; });
    S.crowd44.update(T, { mode: 'idle', face: 'gasp', look: [p[0], p[2]], keep: (pp) => pp.i < 6 });
    cam(C, T, u, bw(-4.0, 6.0, 17), bw(-5.0, 5.6, 14.5), bw(-9.0, 3.6, 3.5), null, 44, 0.01);
  }, { chip: 'GRANDPA: $1' });
  // 24. "It's a secret.": Grandpa, finger to his lips, the ticket face down
  add(ls('g0') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, BOARD[0], BOARD[1] + 4, 0, 1.0);
    const p = bw(-8.0, 0, 3.9);
    S.ticket.visible = true;
    S.put(S.grandpa, p[0], p[2], BOARD_RY + 0.3, { armL: [-2.25, 0, 0.55], armR: [-0.5, 0, -0.15] }, T < w('g0', 2) ? 'hush' : talk(T, 'g0', 'winkGrin', 'smirk'));
    faceCam(C, T, u, S.grandpa, { d0: 6.4, d1: 5.4, side: 0.2, dy: 0.15 });
  }, { hud: () => ({ icon: '🤫', text: '???' }) });

  // ===== GONE =====
  // 25. "But on the morning of his birthday...": Grandma steps out with his party hat
  add(ls('l11') - 0.1, 'town', WARM, (T, t, u, S, C) => {
    town(S, HOME[0], HOME[1] + 6, 0.08, 1.0);
    const k = smooth(ls('l11'), ls('l11') + 1.3, T);
    S.put(S.grandma, lerp(0.2, -0.9, k), lerp(-21.2, -18.6, k), 0.1, { ...walkP(T, 7, 0.4 * (1 - k)), armR: [-1.3, 0, -0.1], armL: [-1.3, 0, 0.1] }, 'happy', D);
    S.bedHat.visible = false; S.home && 0;
    cam(C, T, u, [3.6, 7.0, -6.5], [3.0, 6.6, -8.2], [-0.2, 4.4, -19.5], null, 42, 0.008);
  }, { chip: 'HIS BIRTHDAY', hud: () => ({ icon: '🎂', text: '80' }) });
  // 26. "Sir Shelly was gone.": crash zoom onto the empty basket
  add(w('l11', 7) - 0.08, 'town', WARM, (T, t, u, S, C, fx) => {
    town(S, HOME[0], HOME[1] + 6, 0.08, 1.0);
    S.bedHat.visible = true;
    flashIn(fx, T - w('l11', 10), 0.15, 0.4);
    cam(C, T, u * 2.2, [BED[0] + 0.6, 6.0, BED[1] + 8.5], [BED[0] + 0.3, 4.0, BED[1] + 4.2], [BED[0], D + 0.4, BED[1]], null, 42, 0.03, easeOut);
  }, { hud: (T) => (T > w('l11', 10) ? { icon: '😱', text: 'GONE', color: '#ff6b6b', pop: T - w('l11', 10) } : null) });
  // 27. ...Grandma's face
  add(w('l11', 10) - 0.02, 'town', WARM, (T, t, u, S, C) => {
    town(S, HOME[0], HOME[1] + 6, 0.08, 1.0);
    S.put(S.grandma, -0.9, -18.6, 0.1, { armR: [-1.5, 0, -0.1], armL: [-1.5, 0, 0.1] }, 'shock', D);
    faceCam(C, T, u, S.grandma, { d0: 6.0, d1: 5.0, side: 0.25, dy: 0.1, shake: 0.012 });
  });
  // 28. "His lettuce? Not touched.": the full bowl
  add(ls('l12') - 0.1, 'town', WARM, (T, t, u, S, C) => {
    town(S, HOME[0], HOME[1] + 6, 0.1, 1.0);
    cam(C, T, u, [BOWL[0] - 0.8, D + 2.2, BOWL[1] + 3.6], [BOWL[0] - 0.5, D + 1.6, BOWL[1] + 2.6], [BOWL[0], D + 0.6, BOWL[1]], null, 40, 0.004);
  }, { hud: () => ({ icon: '🥬', text: 'NOT TOUCHED' }) });
  // 29. "His little bed? Empty.": the basket, the party hat
  add(w('l12', 4) - 0.08, 'town', WARM, (T, t, u, S, C) => {
    town(S, HOME[0], HOME[1] + 6, 0.1, 1.0);
    S.bedHat.visible = true;
    cam(C, T, u, [BED[0] - 1.6, D + 3.4, BED[1] + 4.6], [BED[0] - 1.0, D + 2.6, BED[1] + 3.4], [BED[0], D + 0.3, BED[1]], null, 40, 0.004);
  }, { hud: (T) => (T > w('l12', 7) ? { icon: '🛏️', text: 'EMPTY', color: '#ff6b6b', pop: T - w('l12', 7) } : null) });
  // 30. "And Grandma didn't say a word. She just sat by the door.": all day, the sun crosses the sky
  add(ls('l13') - 0.1, 'town', WARM, (T, t, u, S, C) => {
    const k = clamp((T - ls('l13')) / (w('l13', 12) - ls('l13')));
    town(S, HOME[0], HOME[1] + 6, lerp(0.05, 0.75, k), 1.0);
    S.bedHat.visible = true;
    rocker(S, T, 'worried', false);
    cam(C, T, u, [1.0, 6.6, -3.0], [0.2, 6.0, -5.5], [-0.8, 3.8, -19.5], null, 42, 0.004);
  }, { hud: (T) => { const h = Math.round(lerp(8, 18, clamp((T - ls('l13')) / (w('l13', 12) - ls('l13'))))); return { icon: '🕰️', text: (h > 12 ? h - 12 : h) + (h >= 12 ? ' PM' : ' AM') }; } });
  // 31. "All day.": her face
  add(w('l13', 12) - 0.08, 'town', SUNSET, (T, t, u, S, C) => {
    town(S, HOME[0], HOME[1] + 6, 0.8, 1.0);
    rocker(S, T, 'teary', false);
    faceCam(C, T, u, S.grandma, { d0: 6.2, d1: 5.4, side: 0.15, dy: 0.15 });
  });

  // ===== THE SEARCH =====
  // 32. "So the whole town searched!": Main Street, MISSING posters on every lamp post
  add(ls('l14') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, 10, -6, 0, 1.6);
    for (const m of S.posters) m.visible = true;
    S.crowd44.update(T, { mode: (p) => (p.i % 4 === 0 ? 'point' : 'walk'), face: 'determined', walk: (p) => { const a = p.i * 2.4; const x = -20 + (p.i % 9) * 8 + Math.sin(T * 0.9 + a) * 2.5, z = -10 + (Math.floor(p.i / 9) - 1) * 7 + Math.cos(T * 0.7 + a) * 2; return [x, z, a + T * 0.4]; } });
    S.put(S.me, 14, -9.6, 0.4, { ...walkP(T, 9, 0.5) }, 'determined');
    cam(C, T, u, [30, 6.4, 5.5], [24, 5.6, 3.5], [12, 3.2, -10], [14, 3.4, -10], 46, 0.02);
  }, { chip: 'SEARCH PARTY' });
  // 33. "The mayor's drone found...": it sinks over something round on the lawn
  add(ls('l15') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, ROCKP[0], ROCKP[1], 0, 1.0);
    S.rock.visible = true; S.rock.position.set(ROCKP[0], 0, ROCKP[1]);
    const k = easeOut(clamp(t / 1.6));
    S.droneAt(ROCKP[0] + 0.4, lerp(9, 4.6, k), ROCKP[1] + 0.2, T, 0.3, 0.08);
    S.put(S.mayor, ROCKP[0] - 5.0, ROCKP[1] + 5.0, 2.4, { armL: [-1.2, 0, 0.3], armR: [-1.2, 0, -0.3] }, 'proud');
    cam(C, T, u, [ROCKP[0] + 3.5, 5.0, ROCKP[1] + 11], [ROCKP[0] + 2.5, 4.2, ROCKP[1] + 8.5], [ROCKP[0], 2.4, ROCKP[1]], null, 44, 0.012);
  });
  // 34. "...a rock.": the drone's magnifying glass on a plain grey rock; the mayor's face
  add(w('l15', 4) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, ROCKP[0], ROCKP[1], 0, 1.0);
    S.rock.visible = true; S.rock.position.set(ROCKP[0], 0, ROCKP[1]);
    S.droneAt(ROCKP[0] + 1.9, 5.6, ROCKP[1] + 0.2, T, -0.4, 0.08);
    S.put(S.mayor, ROCKP[0] - 1.4, ROCKP[1] - 2.6, 0.15, { armL: [-0.2, 0, 0.3], armR: [-1.0, 0, -0.3] }, 'annoyed');
    cam(C, T, u, [ROCKP[0] + 1.0, 2.6, ROCKP[1] + 7.6], [ROCKP[0] + 0.7, 2.6, ROCKP[1] + 6.6], [ROCKP[0] - 0.4, 3.0, ROCKP[1] - 1.0], null, 44, 0.006);
  }, { hud: (T) => ({ icon: '🪨', text: 'A ROCK', pop: T - (w('l15', 4) - 0.1) }) });
  // 35. "Sergeant Sniffles found a helmet.": sniffs it, very proud
  add(ls('l16') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, HELM[0], HELM[1], 0, 1.0);
    S.helmet.visible = true; S.helmet.position.set(HELM[0], 0, HELM[1]); S.helmet.rotation.y = 0.4;
    const k = easeOut(clamp(t / 0.9));
    sniffDog(S, HELM[0] - lerp(4.5, 2.2, k), HELM[1] + 0.8, Math.PI / 2, T, k >= 1 ? { walk: null, sit: true, head: [0.1, 0, 0] } : {}); S.sniff.setFace('smug');
    cam(C, T, u, [HELM[0] + 0.5, 3.8, HELM[1] + 10.5], [HELM[0] + 0.0, 3.4, HELM[1] + 9.0], [HELM[0] - 1.0, 1.4, HELM[1]], null, 44, 0.008);
  });
  // 36. "And a pineapple!": the pineapple next to it
  add(w('l16', 5) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    town(S, HELM[0], HELM[1], 0, 1.0);
    S.helmet.visible = true; S.helmet.position.set(HELM[0], 0, HELM[1]); S.helmet.rotation.y = 0.4;
    S.pine.visible = true; S.pine.position.set(HELM[0] + 2.2, 0, HELM[1] - 0.4);
    S.putDog(S.sniff, HELM[0] - 2.2, HELM[1] + 0.8, Math.PI / 2 - 0.3, { sit: true, head: [-0.1, 0, 0.15], wag: T * 12, ears: 0.3 }); S.sniff.setFace('happy');
    cam(C, T, u, [HELM[0] + 1.0, 3.4, HELM[1] + 9.6], [HELM[0] + 0.6, 3.1, HELM[1] + 8.4], [HELM[0] + 0.2, 1.5, HELM[1]], null, 42, 0.006);
  }, { hud: (T) => ({ icon: '🍍', text: '?!', pop: T - (w('l16', 5) - 0.08) }) });
  const lettuceMan = (S, T, x, z, ry, f, arms) => { S.letSuit.visible = true; S.letHat.visible = true; S.ortizLet.visible = true; S.put(S.ortiz, x, z, ry, arms, f); };
  // 37. "And Mr. Ortiz dressed up as a giant lettuce.": down the sidewalk, people stare
  add(ls('l17') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, ORTIZ_AT[0], ORTIZ_AT[1], 0, 1.0);
    const x = ORTIZ_AT[0] - 6 + t * 2.2;
    lettuceMan(S, T, x, -11.2, Math.PI / 2, 'determined', { ...walkP(T, 7, 0.4), armR: [-1.5, 0, -0.1] });
    S.crowd44.people.forEach((p, k) => { p.x = ORTIZ_AT[0] - 10 + k * 1.9; p.z = -15.5 - (k % 2) * 1.2; });
    S.crowd44.update(T, { mode: 'idle', faceMix: (p) => (p.i % 2 ? F44.laugh : F44.shock), look: [x, -11.2], keep: (p) => p.i < 9 });
    cam(C, T, u, [ORTIZ_AT[0] - 1, 4.4, ORTIZ_AT[1] + 13], [ORTIZ_AT[0] + 1.5, 4.2, ORTIZ_AT[1] + 11], [x + 1, 3.2, -11.5], null, 44, 0.01);
  }, { chip: 'MR. ORTIZ' });
  // 38. "Here, Shelly Shelly Shelly!": Mr. Ortiz, the lettuce held out
  add(ls('o0') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, ORTIZ_AT[0], ORTIZ_AT[1], 0, 1.0);
    lettuceMan(S, T, ORTIZ_AT[0] + 2, -11.2, 0.5, talk(T, 'o0', 'yell', 'happy'), { armR: [-1.55, 0, -0.1], armL: [-2.2, 0.3, 0.5] });
    faceCam(C, T, u, S.ortiz, { d0: 8.0, d1: 7.0, side: 0.25, dy: -0.3, ly: -0.6, shake: 0.015 });
  });
  // 39. "Nothing. The sun went down.": the town walks home, heads down
  add(ls('l18') - 0.1, 'town', SUNSET, (T, t, u, S, C) => {
    town(S, 20, -6, 1.0, 1.6);
    for (const m of S.posters) m.visible = true;
    S.crowd44.update(T, { mode: 'walk', face: 'worried', walk: (p) => { const dir = p.i % 2 ? 1 : -1; return [20 + dir * ((T * 1.6 + p.i * 4.1) % 50) - dir * 10, -10 + (p.i % 4) * 1.1 + (p.i % 2) * 18, dir * Math.PI / 2]; } });
    cam(C, T, u, [30, 6, 14], [32, 11, 20], [20, 3, -8], [20, 5, -8], 46, 0.008);
  });
  // 40. "And the whole town gave up.": Grandma alone on the porch, me on the steps
  add(w('l18', 5) - 0.08, 'town', SUNSET, (T, t, u, S, C) => {
    town(S, HOME[0], HOME[1] + 6, 1.05, 1.0);
    S.bedHat.visible = true;
    rocker(S, T, 'teary', false);
    S.put(S.me, 1.5, -15.4, 0.2, { sit: true, ...LAP }, 'worried', -0.7);
    cam(C, T, u, [1.0, 4.6, -3.0], [0.4, 6.0, -1.0], [-1.4, 2.8, -18.5], [-1.4, 3.0, -18.5], 44, 0.005);
  });

  // ===== THE PHOTO =====
  // 41. "Then I saw the old photo on Grandma's porch.": my face, seen from beside the photo
  add(ls('l19') - 0.1, 'town', SUNSET, (T, t, u, S, C) => {
    town(S, HOME[0], HOME[1] + 6, 1.05, 1.0);
    S.bedHat.visible = true;
    S.put(S.me, -0.2, -17.9, 2.5, { armL: [-0.3, 0, 0.1], armR: [-0.3, 0, -0.1], head: [0.12, 0, 0] }, T > w('l19', 2) ? 'gasp' : 'worried', D);
    const h = headOf(S.me);
    cam(C, T, u, [PHOTO_T[0] + 0.6, h[1] + 0.2, PHOTO_T[1] + 0.3], [PHOTO_T[0] + 0.2, h[1] + 0.1, PHOTO_T[1] + 0.8], [h[0], h[1] - 0.1, h[2]], null, 40, 0.005);
  });
  // 42. ...the photo on the little table
  add(w('l19', 4) - 0.08, 'town', SUNSET, (T, t, u, S, C) => {
    town(S, HOME[0], HOME[1] + 6, 1.05, 1.0);
    const f = S.photoFrame; f.updateMatrixWorld(true); f.getWorldPosition(V); const c = [V.x, V.y + 0.78, V.z], a = f.rotation.y;
    cam(C, T, u, [c[0] + Math.sin(a) * 4.0 + 0.4, c[1] + 0.5, c[2] + Math.cos(a) * 4.0], [c[0] + Math.sin(a) * 2.3, c[1] + 0.1, c[2] + Math.cos(a) * 2.3], c, null, 40, 0.004);
  }, { chip: 'THE OLD PHOTO' });
  // 43. "Grandma, seven years old. Holding a tiny tortoise.": summer 1953, under the willow
  const flashW = (S, T, open = OPEN) => { town(S, UW[0], UW[1], 0, 1.0, true); S.willow.sway(T); S.willow.open(open); S.duckSwim(T); };
  add(ls('l20') - 0.1, 'town', flash({}), (T, t, u, S, C) => {
    flashW(S, T);
    S.put(S.ruthie, UW[0], UW[1] + 2.6, Math.PI, { armL: [-1.55, 0, 0.3], armR: [-1.55, 0, -0.3], head: [-0.05, 0, 0] }, 'happy');
    const b = shel(S, UW[0], UW[1] + 1.25, Math.PI, { out: 0.9 }, 'baby', 2.25, S.baby); b.root.scale.setScalar(0.34); b.rDec.visible = false;
    const h = headOf(S.ruthie);
    cam(C, T, u, [h[0] + 2.0, h[1] + 0.2, h[2] - 6.4], [h[0] + 1.3, h[1] - 0.1, h[2] - 4.6], [h[0], h[1] - 0.9, h[2] - 0.6], null, 40, 0.005);
  }, { chip: 'SUMMER 1953' });
  // 44. "Under the big willow by the duck pond!": wide
  add(w('l20', 8) - 0.08, 'town', flash({}), (T, t, u, S, C) => {
    flashW(S, T, 0);
    S.put(S.ruthie, UW[0], UW[1] + 2.6, Math.PI, { armL: [-1.55, 0, 0.3], armR: [-1.55, 0, -0.3] }, 'happy');
    const b = shel(S, UW[0], UW[1] + 1.25, Math.PI, { out: 0.9 }, 'baby', 2.25, S.baby); b.root.scale.setScalar(0.34); b.rDec.visible = false;
    cam(C, T, u, [UW[0] + 10, 6, UW[1] + 20], [UW[0] + 18, 16, UW[1] + 34], [UW[0], 5, UW[1] - 2], [UW[0] + 2, 6, UW[1] - 4], 46, 0.008, easeOut);
  }, { chip: 'THE WILLOW' });
  // 45. "I ran!": down the street at sunset
  add(ls('l21') - 0.1, 'town', SUNSET, (T, t, u, S, C) => {
    const x = 52 + t * 14;
    town(S, x, -8, 1.05, 1.0);
    S.put(S.me, x, -10.8, Math.PI / 2, run(T, 15, 1.1), 'determined');
    cam(C, T, u, [x - 2.0, 2.6, -3.4], [x + 1.0, 2.4, -4.2], [x + 1.0, 2.8, -11], [x + 2.0, 2.8, -11], 50, 0.06);
  });

  // ===== THE WILLOW =====
  const crowdArc = (S, T, mode, face, look, faceMix) => { arc(S.crowd44, UW[0], UW[1] + 1, 12, 14.5, -1.2, 1.2); S.crowd44.update(T, { mode, face, faceMix, look }); };
  const gmHead = (S) => headOf(S.grandma);
  // 46. "And there he was. Right under the willow!": from inside the curtain, past his shell, I push through
  add(ls('l22') - 0.1, 'town', SUNSET, (T, t, u, S, C) => {
    willowT(S, T, 1.1, 1.0, true, 0.5);
    const k = easeOut(clamp(t / 1.0));
    S.put(S.me, UW[0] - 0.6, lerp(UW[1] + 10.5, UW[1] + 5.6, k), Math.PI, k < 1 ? run(T, 13, 0.9 * (1 - k)) : { armL: [-0.3, 0, 0.2], armR: [-0.3, 0, -0.2] }, T > w('l22', 1) ? (T > w('l22', 4) ? 'happy' : 'gasp') : 'worried');
    shel(S, UW[0], UW[1], 0, { out: 0.7, yaw: smooth(w('l22', 2), w('l22', 3) + 0.3, T) * 0.25 }, blink(T, 'neutral'));
    cam(C, T, u, [UW[0] + 1.3, 2.6, UW[1] - 2.8], [UW[0] + 1.0, 2.7, UW[1] - 2.4], [UW[0] - 0.5, 2.1, UW[1] + 6], null, 44, 0.008);
  }, { chip: 'THE WILLOW' });
  // 47. "Two blocks. It took him twelve hours.": his face; one slow, very pleased blink
  add(w('l22', 8) - 0.08, 'town', SUNSET, (T, t, u, S, C) => {
    willowT(S, T, 1.1, 1.0, true);
    const sh = shel(S, UW[0], UW[1], 0.15, { out: 0.8, up: 0.15 }, blink(T, 'smile', 1.4, 0.6));
    tCam(C, T, u, sh, { d0: 4.4, d1: 3.5, side: 0.2, dy: 0.3 });
  }, { hud: (T) => ({ icon: '🐢', text: T > w('l22', 13) - 0.05 ? '2 BLOCKS = 12 HOURS' : '2 BLOCKS', pop: T > w('l22', 13) - 0.05 ? T - w('l22', 13) : T - w('l22', 8) }) });
  // 48. "The whole town came running.": across the lawn to the willow, seen from the side
  add(ls('l23') - 0.1, 'town', SUNSET, (T, t, u, S, C) => {
    willowT(S, T, 1.15, 1.6, true, 0);
    S.crowd44.update(T, { mode: 'walk', face: 'gasp', walk: (p) => { const f = clamp(t / 2.2), a = (p.i / 26 - 0.5) * 2.2; const x0 = UW[0] - 10 + (p.i % 9) * 2.4, z0 = UW[1] + 27 + Math.floor(p.i / 9) * 2.2; const x1 = UW[0] + Math.sin(a) * (12 + (p.i % 2) * 2.5), z1 = UW[1] + 1 + Math.cos(a) * (12 + (p.i % 2) * 2.5); return [lerp(x0, x1, f), lerp(z0, z1, f), Math.atan2(x1 - x0, z1 - z0)]; } });
    shel(S, UW[0], UW[1], 0, { out: 0.7 }, 'neutral');
    cam(C, T, u, [UW[0] + 40, 15, UW[1] + 20], [UW[0] + 36, 12, UW[1] + 19], [UW[0] + 1, 2, UW[1] + 19], [UW[0] + 1, 2, UW[1] + 15], 46, 0.012);
  }, { chip: 'THE WHOLE TOWN' });
  // 49. "And Grandma got there last.": past Sir Shelly, she walks in through the crowd, Grandpa at her side
  add(w('l23', 5) - 0.08, 'town', SUNSET, (T, t, u, S, C) => {
    willowT(S, T, 1.15, 1.0, true);
    arc(S.crowd44, UW[0], UW[1] + 1, 12, 14.5, -1.2, 1.2);
    S.crowd44.people.forEach((p) => { if (Math.abs(p.x - (UW[0] - 4)) < 3.2) p.x += p.x < UW[0] - 4 ? -2.6 : 2.6; });
    S.crowd44.update(T, { mode: 'idle', face: 'sweet', look: [UW[0], UW[1] + 6] });
    const k = easeOut(clamp(t / 1.7));
    S.put(S.grandma, lerp(UW[0] - 4.2, GM_UW[0], k), lerp(UW[1] + 13, GM_UW[1], k), lerp(Math.PI, GM_RY, k), walkP(T, 5, 0.35 * (1 - k)), 'teary');
    S.put(S.grandpa, lerp(UW[0] - 6.0, GP_UW[0], k), lerp(UW[1] + 13.8, GP_UW[1], k), lerp(Math.PI, GP_RY, k), { ...walkP(T, 5, 0.35 * (1 - k)), armR: [-0.4, 0, 0.5] }, 'sweet');
    S.put(S.me, ME_UW[0], ME_UW[1], ME_RY, {}, 'happy');
    shel(S, UW[0], UW[1], SH_RY, { out: 0.7, up: 0.2 }, 'neutral');
    const g = headOf(S.grandma);
    cam(C, T, u, [UW[0] + 0.9, 2.7, UW[1] - 2.3], [UW[0] + 0.7, 2.8, UW[1] - 2.0], [g[0], g[1] - 0.9, g[2]], null, 44, 0.006);
  });
  // 50. "Sir Shelly looked up at her.": from the lawn, the two of them; his head turns and comes up
  // over someone's shoulder (behind them and to their left) onto a point
  const ots = (C, T, u, c, tgt, { back = 2.6, left = 1.4, y = 5.8, back1 = null, fov = 40 } = {}) => {
    const ry = c.root.rotation.y, fx = Math.sin(ry), fz = Math.cos(ry), lx = Math.cos(ry), lz = -Math.sin(ry), x = c.root.position.x, z = c.root.position.z;
    const p = (b) => [x - fx * b + lx * left, y, z - fz * b + lz * left];
    cam(C, T, u, p(back), p(back1 ?? back * 0.82), tgt, null, fov, 0.005);
  };
  const kneel = (S, f, x = {}) => S.put(S.grandma, GM_UW[0], GM_UW[1], GM_RY, leanOver(x), f);
  add(ls('l24') - 0.1, 'town', SUNSET, (T, t, u, S, C) => {
    willowT(S, T, 1.15, 1.0, true);
    crowdArc(S, T, 'idle', 'gasp', [UW[0], UW[1] + 2]);
    kneel(S, 'teary');
    S.put(S.grandpa, GP_UW[0], GP_UW[1], GP_RY, {}, 'sweet');
    S.put(S.me, ME_UW[0], ME_UW[1], ME_RY, {}, 'gasp');
    const up = smooth(w('l24', 2) - 0.2, w('l24', 3) + 0.1, T);
    const sh = shel(S, UW[0], UW[1], SH_RY, { out: 0.7 + up * 0.3, up: 0.2 + up * (LOOK.up - 0.2), yaw: up * LOOK.yaw }, up > 0.5 ? 'up' : 'neutral');
    const g = gmHead(S), h = headT(sh), fx = Math.sin(GM_RY), fz = Math.cos(GM_RY), rx = -Math.cos(GM_RY), rz = Math.sin(GM_RY);
    cam(C, T, u, [g[0] + fx * 0.1 + rx * 1.0, g[1] + 0.1, g[2] + fz * 0.1 + rz * 1.0], [g[0] + fx * 0.4 + rx * 0.95, g[1] - 0.1, g[2] + fz * 0.4 + rz * 0.95], [h[0], h[1] + 0.2, h[2]], null, 44, 0.005);
  });
  // 51. "Eighty years of silence.": past his shell, the whole town holds its breath
  add(w('l24', 6) - 0.08, 'town', SUNSET, (T, t, u, S, C) => {
    willowT(S, T, 1.15, 1.0, true);
    crowdArc(S, T, 'idle', 'gasp', [UW[0], UW[1] + 2]);
    kneel(S, 'teary');
    S.put(S.grandpa, GP_UW[0], GP_UW[1], GP_RY, {}, 'gasp');
    S.put(S.me, ME_UW[0], ME_UW[1], ME_RY, {}, 'gasp');
    shel(S, UW[0], UW[1], SH_RY, LOOK, 'up');
    cam(C, T, u, [UW[0] + 1.4, 2.3, UW[1] - 2.0], [UW[0] + 1.1, 2.5, UW[1] - 1.6], [UW[0] - 1.0, 4.0, UW[1] + 10], null, 46, 0.004);
  });
  // 52. "And he said..." ... "Ruthie.": slowly into his face
  add(w('l24', 10) - 0.08, 'town', SUNSET, (T, t, u, S, C) => {
    willowT(S, T, 1.15, 1.0, true);
    kneel(S, 'teary');
    S.put(S.grandpa, GP_UW[0], GP_UW[1], GP_RY, {}, 'gasp');
    const s0 = w('ss0', 0), e0 = we('ss0', 0), f = (T - s0) / (e0 - s0);
    const fc = T < s0 ? 'up' : f < 0.4 ? 'upTalk' : f < 0.55 ? 'upTalkSoft' : f < 0.9 ? 'upTalk' : 'upSmile';
    const sh = shel(S, UW[0], UW[1], SH_RY, LOOK, fc);
    const h = headT(sh), a = -0.3, k = (T - (w('l24', 10) - 0.08)) / (e0 + 0.15 - (w('l24', 10) - 0.08));
    cam(C, T, k, [h[0] + Math.sin(a) * 5.0, h[1] + 1.1, h[2] + Math.cos(a) * 5.0], [h[0] + Math.sin(a) * 2.3, h[1] + 0.55, h[2] + Math.cos(a) * 2.3], [h[0], h[1] + 0.1, h[2]], null, 40, 0.003, (x) => x);
  });
  // 53. "Grandma's name.": her face, from where he sits
  add(we('ss0', 0) + 0.15, 'town', SUNSET, (T, t, u, S, C) => {
    willowT(S, T, 1.15, 1.0, true);
    kneel(S, 'gladCry');
    shel(S, UW[0], UW[1], SH_RY, LOOK, 'upSmile');
    faceCam(C, T, u, S.grandma, { d0: 6.2, d1: 5.6, side: 0.5, dy: -0.7, ly: -0.8, fov: 42 });
  });
  // 54. "This is the spot where she found him.": 1953, the same spot, the same moment (the same framing as 50)
  add(w('l25', 2) - 0.08, 'town', flash({}), (T, t, u, S, C) => {
    flashW(S, T);
    const lift = smooth(w('l25', 6), w('l25', 9) + 0.3, T), rx = GM_UW[0] + 1.2, rz = GM_UW[1] - 0.4, rry = toward([rx, rz], UW);
    S.put(S.ruthie, rx, rz, rry, { lean: 0.5 * (1 - lift), armL: [lerp(-0.8, -1.55, lift), 0, 0.3], armR: [lerp(-0.8, -1.55, lift), 0, -0.3], head: [0.3 * (1 - lift), 0, 0] }, lift > 0.5 ? 'happy' : 'gasp');
    const fx = Math.sin(rry), fz = Math.cos(rry);
    const b = shel(S, lerp(UW[0] - 0.3, rx + fx * 0.75, lift), lerp(UW[1] + 0.2, rz + fz * 0.75, lift), lerp(-0.6, rry + Math.PI, lift), { out: 0.9, up: 0.5 }, 'babyWide', lerp(0, 2.25, lift), S.baby); b.root.scale.setScalar(0.34); b.rDec.visible = false;
    cam(C, T, u, [UW[0] + 3.7, 2.5, UW[1] - 0.9], [UW[0] + 3.3, 2.4, UW[1] - 0.7], [UW[0] - 1.2, 2.0, UW[1] + 0.7], null, 50, 0.005);
  }, { chip: 'SUMMER 1953' });
  // 55. "Seventy-three years ago. Today.": now; she picks him up, the town behind her
  add(w('l25', 10) - 0.08, 'town', SUNSET, (T, t, u, S, C) => {
    willowT(S, T, 1.15, 1.0, true);
    crowdArc(S, T, (p) => (p.i % 3 ? 'idle' : 'clap'), null, [UW[0] - 2, UW[1] + 2], (p) => (p.i % 2 ? F44.gladCry : F44.sweet));
    S.put(S.grandma, GM_UW[0], GM_UW[1], GM_RY, holdUp, 'gladCry');
    S.put(S.grandpa, GP_UW[0], GP_UW[1], GP_RY, {}, 'gladCry');
    S.put(S.me, ME_UW[0] - 0.4, ME_UW[1] + 2.0, ME_RY, {}, 'gladCry');
    shellyHeld(S, GM_UW[0], GM_UW[1], GM_RY, 'teary', 0.2);
    faceCam(C, T, u, S.grandma, { d0: 7.2, d1: 6.4, side: 0.2, dy: 0.1, ly: -0.8 });
  }, { hud: (T) => (T > w('l25', 14) - 0.05 ? { icon: '🎂', text: '73 YEARS', pop: T - w('l25', 14) } : null) });
  // 56. "You remembered.": cheek to cheek
  add(ls('gm0') - 0.1, 'town', SUNSET, (T, t, u, S, C) => {
    willowT(S, T, 1.15, 1.0, true);
    S.put(S.grandma, GM_UW[0], GM_UW[1], GM_RY, { armL: [-1.45, 0, 0.45], armR: [-1.45, 0, -0.45], head: [0, 0.25, 0.1] }, talk(T, 'gm0', 'tearyTalk', 'gladCry'));
    const fx = Math.sin(GM_RY), fz = Math.cos(GM_RY), lx = Math.cos(GM_RY), lz = -Math.sin(GM_RY);
    const t2 = shel(S, GM_UW[0] + fx * 0.95 + lx * 0.55, GM_UW[1] + fz * 0.95 + lz * 0.55, GM_RY + Math.PI + 0.5, { out: 0.9, up: 0.1, tilt: -0.2 }, 'teary', 3.0); t2.root.scale.setScalar(0.7);
    faceCam(C, T, u, S.grandma, { d0: 6.2, d1: 5.4, side: 0.4, dy: -0.1, ly: -0.6 });
  });

  // ===== GRANDPA'S BET =====
  // 57. "Nobody had bet on Ruthie.": the board in the square at sunset; it isn't on it
  add(ls('l26') - 0.1, 'town', SUNSET, (T, t, u, S, C) => {
    town(S, BOARD[0], BOARD[1] + 4, 1.1, 1.0);
    S.pinned.visible = true;
    cam(C, T, u, bw(-0.3, ROW44(0) + 0.4, 23), bw(-0.6, ROW44(4) + 0.4, 21), bw(-0.6, ROW44(0), 0), bw(-0.6, ROW44(4), 0), 42, 0.008);
  });
  // 58. "Nobody... except Grandpa.": his ticket turns round: RUTHIE
  add(w('l26', 5) - 0.08, 'town', SUNSET, (T, t, u, S, C, fx) => {
    willowT(S, T, 1.15, 1.0, true);
    const rv = T > w('l26', 7);
    crowdArc(S, T, rv ? 'gasp' : 'idle', rv ? 'shock' : 'gasp', [GP_UW[0], GP_UW[1]]);
    S.ticket.visible = true; S.ticketWord(rv ? 'RUTHIE' : '???');
    const up = smooth(w('l26', 6), w('l26', 7), T), gry = 0.45, gmr = toward(GM_UW, GP_UW);
    S.ticket.rotation.set(-0.2, 0, Math.PI * up);   // raised up, it turns round the right way up in his hand
    S.put(S.grandpa, GP_UW[0], GP_UW[1], gry, { armR: [lerp(-0.5, -2.3, up), 0, lerp(-0.25, -0.5, up)], armL: [-0.2, 0, 0.2] }, rv ? 'winkGrin' : 'smirk');
    S.put(S.grandma, GM_UW[0], GM_UW[1], gmr, {}, rv ? 'shock' : 'gladCry');
    shellyHeld(S, GM_UW[0], GM_UW[1], gmr, 'smile', 0.1);
    flashIn(fx, T - w('l26', 7), 0.14, 0.3);
    faceCam(C, T, u, S.grandpa, { d0: 7.6, d1: 6.6, side: 0.15, dy: -0.1, ly: -0.6 });
  }, { hud: (T) => (T > w('l26', 7) ? { icon: '🎟️', text: '$1 = RUTHIE', pop: T - w('l26', 7) } : null) });
  // 59. "If I only had one word, I'd pick the same one.": Grandpa to Grandma
  const P2 = [UW[0] - 4.4, UW[1] + 3.4];
  add(ls('g1') - 0.1, 'town', SUNSET, (T, t, u, S, C) => {
    willowT(S, T, 1.2, 1.0, true);
    crowdArc(S, T, 'idle', 'sweet', [P2[0] + 1.0, P2[1]]);
    S.ticket.visible = true; S.ticketWord('RUTHIE');
    S.put(S.grandpa, P2[0], P2[1], Math.PI / 2 - 0.65, { armR: [-0.5, 0, -0.15], head: [0.1, 0, 0] }, talk(T, 'g1', 'softTalk', 'sweet'));
    S.put(S.grandma, P2[0] + 2.1, P2[1], -Math.PI / 2 + 0.65, {}, T > w('g1', 8) ? 'gladCry' : 'shy');
    shellyHeld(S, P2[0] + 2.1, P2[1], -Math.PI / 2 + 0.65, 'smile', 0.1);
    if (T > w('g1', 9)) { const a = T - w('g1', 9); S.heart([P2[0] + 1.05, 6.0 + a * 1.2, P2[1]], 2.2 + a * 2.5, 1 - clamp(a / 1.4)); }
    const c = [P2[0] + 1.05, 4.9, P2[1]];
    cam(C, T, u, [c[0] - 0.3, c[1] + 0.1, c[2] + 8.2], [c[0] + 0.3, c[1] - 0.1, c[2] + 7.6], [c[0], c[1] - 0.6, c[2]], null, 44, 0.004);
  });
  // 60. "Grandpa won twelve hundred dollars!": the town cheers
  add(ls('l27') - 0.1, 'town', SUNSET, (T, t, u, S, C) => {
    willowT(S, T, 1.25, 1.4, true);
    crowdArc(S, T, 'cheer', 'laugh', [P2[0], P2[1]]);
    S.cash.visible = true;
    S.put(S.grandpa, P2[0], P2[1], 0.3, { armR: [-2.5, 0, -0.3], armL: [-2.5, 0, 0.3] }, 'hugeGrin');
    S.put(S.grandma, P2[0] + 2.1, P2[1], -0.3, {}, 'laugh');
    shellyHeld(S, P2[0] + 2.1, P2[1], -0.3, 'smile', 0.1);
    cam(C, T, u, [P2[0] + 1.2, 4.7, P2[1] + 8.4], [P2[0] + 1.1, 4.6, P2[1] + 7.5], [P2[0] + 1.05, 4.3, P2[1]], null, 50, 0.012);
  }, { hud: (T) => { const n = count(T, w('l27', 2) - 0.1, we('l27', 4), 1, 1200); return { icon: '💵', text: '$' + n.toLocaleString('en-US'), pop: n === 1200 ? T - we('l27', 4) : null }; } });
  // 61. "He spent all of it on lettuce.": the next day, the porch, a mountain of lettuce
  add(w('l27', 5) - 0.08, 'town', WARM, (T, t, u, S, C) => {
    town(S, HOME[0], HOME[1] + 6, 0, 1.0);
    S.pile.visible = true; S.bed.visible = false;
    rocker(S, T, 'laugh');
    S.put(S.grandpa, 5.4, -17.4, -0.4, { armL: [-0.2, 0, 0.3], armR: [-0.2, 0, -0.3] }, 'laugh', D);
    home(S, { out: 0.9, nod: Math.sin(T * 9) * 0.06 }, 'munch');
    cam(C, T, u, [1.4, 6.6, -4.2], [0.8, 5.6, -7.6], [0.8, 2.8, -19.2], null, 44, 0.008);
  }, { hud: () => ({ icon: '🥬', text: '$1,200 OF LETTUCE' }) });
  // 62. "And that R on Sir Shelly's shell?": the R, close
  add(ls('l28') - 0.1, 'town', WARM, (T, t, u, S, C) => {
    town(S, HOME[0], HOME[1] + 6, 0, 1.0);
    S.pile.visible = true; S.bed.visible = false;
    rocker(S, T, 'sweet');
    home(S, { out: 0.9, nod: Math.sin(T * 9) * 0.06 }, 'munch');
    cam(C, T, u, [SH_HOME[0] + 0.6, 5.2, SH_HOME[1] + 4.6], [SH_HOME[0] + 0.3, 4.4, SH_HOME[1] + 3.2], [SH_HOME[0], 2.4, SH_HOME[1] + 0.2], null, 40, 0.004);
  }, { chip: 'THE R' });
  // 63. "Grandma painted it when she was seven.": 1953, a brush and a pot of cream paint
  add(w('l28', 7) - 0.08, 'town', flash({}), (T, t, u, S, C) => {
    flashW(S, T);
    S.brush.visible = true; S.pot.visible = true; S.pot.position.set(UW[0] - 2.4, 0, UW[1] + 1.9);
    const stroke = clamp((T - w('l28', 8)) / 0.8), rz = [UW[0] - 1.6, UW[1] + 1.5];
    S.put(S.ruthie, rz[0], rz[1], toward(rz, [UW[0], UW[1] + 0.6]), { lean: 0.35, armR: [-1.0 + Math.sin(T * 10) * 0.12, 0, -0.1], armL: [-0.6, 0, 0.3], head: [0.35, 0, 0] }, stroke > 0.6 ? 'happy' : 'determined');
    const b = shel(S, UW[0], UW[1] + 0.6, 0, { out: 0.8, up: 0.3 }, 'baby', 0, S.baby); b.root.scale.setScalar(0.34); b.rDec.visible = stroke > 0.6;
    cam(C, T, u, [UW[0] + 5.4, 3.4, UW[1] + 4.4], [UW[0] + 4.8, 3.2, UW[1] + 4.0], [UW[0] - 0.7, 2.0, UW[1] + 0.9], null, 40, 0.005);
  }, { chip: 'SUMMER 1953' });
  // 64. "It's been there the whole time.": the porch, as at the start (the loop)
  add(w('l28', 14) - 0.08, 'town', WARM, (T, t, u, S, C) => {
    town(S, HOME[0], HOME[1] + 6, 0, 1.0);
    rocker(S, T, 'sweet');
    home(S, { out: 0.75, yaw: Math.sin(T * 0.8) * 0.15 }, blink(T, 'smile'));
    porchWide(C, T, u * 0.6);
  });
  return { shots };
}
