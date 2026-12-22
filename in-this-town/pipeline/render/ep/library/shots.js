// Shot list for "The Quiet Rule".
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeLibrary, SEATS, SEAT_Y, TABLE_Y, T1, T2, DESK, LIBP, CART } from './sets.js';

export { captionStyle, style } from '/src/restyle.js';
export const makers = { library: () => makeLibrary() };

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
  const worldPos = (obj, off = [0, 0, 0]) => { obj.updateWorldMatrix(true, false); const v = new THREE.Vector3(...off); obj.localToWorld(v); return [v.x, v.y, v.z]; };
  const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  // fluorescent flicker: 1 = on, lo = off, in two-frame slots
  const flick = (T, t0, t1, lo = 0.1, p = 0.45) => (T < t0 || T > t1 ? 1 : hash(Math.floor(T / 0.066)) < p ? lo : 1);

  const LIGHT = { exposure: 1.02, bloom: [0.35, 0.5, 0.85], vignette: 0.55, sat: 1.0 };
  const TENSE = { exposure: 1.0, bloom: [0.4, 0.5, 0.82], vignette: 0.72, sat: 0.78 };
  const DARK = { exposure: 1.6, bloom: [0.9, 0.5, 0.5], vignette: 0.85, sat: 0.9 };

  const FLICK1 = [w('l01', 7) - 0.02, w('l01', 7) + 0.55];
  const FLICK2 = [w('l04', 2) - 0.05, ls('l05') - 0.05];
  const RING = w('l06', 2) - 0.1;               // the phone starts ringing
  const TURN = w('l07', 5) - 0.75;              // heads start turning
  const OUT = w('l08', 3);                      // lights out
  const ON = w('l09', 4);                       // lights back on
  const LEO = [SEATS.leo[0], SEATS.leo[1]];
  const CART_RY = 0.35;
  const cartW = (lx, ly, lz) => [CART[0] + lx * Math.cos(CART_RY) + lz * Math.sin(CART_RY), ly, CART[2] - lx * Math.sin(CART_RY) + lz * Math.cos(CART_RY)];

  // reset the room. k: light level
  const base = (S, T, k = 1, moon = 0) => {
    S.reset(T, k); S.setLights(k, { moon });
    if (S.handBook) S.handBook.visible = false;
    S.cart.add(S.leoBook); S.leoBook.position.set(0.3, 2.69 + 0.9, 0); S.leoBook.rotation.set(0, 0, 0);
    S.backpack.rotation.set(0, Math.PI, 0);
  };
  // the readers. look: 0..1 (or per-reader fn) how far their heads have turned to Leo's seat; up: looking up from the book
  const readers = (S, T, { look = 0, up = 0, face = 'neutral', glow = 0, books = true } = {}) => {
    S.readers.forEach((c, i) => {
      const [x, z, ry] = SEATS['r' + i];
      const k = typeof look === 'function' ? look(i) : look;
      const uu = typeof up === 'function' ? up(i) : up;
      const a = Math.atan2(LEO[0] - x, LEO[1] - z) - ry; const yaw = Math.atan2(Math.sin(a), Math.cos(a));
      const idle = 0.025 * Math.sin(T * 0.9 + i * 1.7);
      S.seat(c, 'r' + i, { head: [lerp(lerp(0.32 + idle, -0.12, uu), 0.04, k), yaw * k + 0.04 * Math.sin(T * 0.5 + i), 0] });
      c.setFace(typeof face === 'function' ? face(i) : face, glow);
      S.readerBooks[i].visible = books;
    });
  };
  const kids = (S, T, { girl = {}, leo = {}, gFace = 'neutral', lFace = 'neutral', leoHere = true } = {}) => {
    S.seat(S.girl, 'girl', { head: [0.3, 0, 0], armL: [-1.2, 0, 0.25], armR: [-1.2, 0, -0.25], ...girl }); S.girl.setFace(gFace);
    if (leoHere) { S.seat(S.leo, 'leo', { head: [0.3, 0, 0], armL: [-1.2, 0, 0.25], armR: [-1.2, 0, -0.25], ...leo }); S.leo.setFace(lFace); }
  };
  const libAtDesk = (S, T, p = {}, face = 'neutral') => {
    const L = S.lib; L.root.visible = true; L.at(LIBP[0], 0, LIBP[2], 0);
    L.pose({ armL: [-0.95, 0, 0.12], armR: [-0.95, 0, -0.12], head: [0.18, 0.05 * Math.sin(T * 0.4), 0], ...p }); L.setFace(face);
    return L;
  };
  const MOUTH_R = [-1.62, 0, -0.42];

  const shots = [
    // 1. the town library: lights flicker
    { start: 0, set: 'library', fx: LIGHT, run(T, t, u, S, C) {
      base(S, T, flick(T, ...FLICK1));
      readers(S, T); kids(S, T); libAtDesk(S, T);
      cam(C, T, u, [13.5, 13.5, 3.0], [11.5, 12.2, 5.0], [-1, 4, 19], [-1.5, 4.2, 19], 56, 0.015);
    } },
    // 2. you stop making noise: a boy mid-laugh freezes
    { start: w('l01', 8) - 0.05, set: 'library', fx: LIGHT, run(T, t, u, S, C) {
      base(S, T);
      const stop = smooth(w('l01', 9) + 0.25, w('l01', 9) + 0.4, T);
      readers(S, T, { face: (i) => (i === 4 ? (stop > 0.5 ? 'hush' : 'laugh') : 'neutral'), up: (i) => (i === 4 ? 0.5 : 0) });
      const c = S.readers[4];
      const shake = (1 - stop) * 0.07 * Math.sin(T * 30);
      S.seat(c, 'r4', { head: [lerp(0.2, -0.08, stop) + shake, 0, 0], lean: (1 - stop) * 0.05 * Math.sin(T * 28) });
      const hp = worldPos(c.head, [0, 0.62, 0]);
      cam(C, T, u, [hp[0] + 0.6, hp[1] + 0.9, hp[2] - 5.4], [hp[0] + 0.45, hp[1] + 0.7, hp[2] - 4.6], [hp[0], hp[1] - 0.35, hp[2]], null, 42, 0.01);
    } },
    // 3. not a whisper. not a sound.
    { start: ls('l02'), set: 'library', fx: LIGHT, run(T, t, u, S, C) {
      base(S, T);
      readers(S, T, { face: (i) => (i === 4 ? 'hush' : 'neutral') });
      kids(S, T); libAtDesk(S, T);
      const k = smooth(w('l02', 3) - 0.3, w('l02', 3) + 0.6, T);
      cam(C, T, u, [0.6, 11.5, 13.0], [0.6, 9.5, 14.0], lerpV([0, 15.6, 33.9], [0.4, 5.0, 21.5], k), null, 44, 0.008, (v) => v);
    } },
    // 4. last week, I was there with my friend Leo
    { start: ls('l03'), set: 'library', fx: LIGHT, run(T, t, u, S, C) {
      base(S, T); readers(S, T); libAtDesk(S, T);
      const look = smooth(w('l03', 7), w('l03', 8) + 0.1, T);
      kids(S, T, { girl: { head: [0.1, 0.55 * look, 0] }, leo: { head: [0.05, -0.5 * look, 0] },
        gFace: look > 0.5 ? 'happy' : 'smile', lFace: look > 0.5 ? 'grin' : 'smile' });
      cam(C, T, u, [0, 9.6, 17.6], [0, 9.0, 16.6], [0.0, 4.7, 9.4], null, 58, 0.012);
    } },
    // 5. the lights flickered
    { start: ls('l04') - 0.05, set: 'library', fx: LIGHT, run(T, t, u, S, C) {
      base(S, T, flick(T, ...FLICK2, 0.08, 0.55)); readers(S, T); libAtDesk(S, T);
      const up = smooth(w('l04', 2), w('l04', 2) + 0.35, T);
      kids(S, T, { girl: { head: [lerp(0.3, -0.25, up), 0.1, 0] }, gFace: up > 0.5 ? 'worried' : 'neutral' });
      cam(C, T, u, [-1.0, 5.5, 13.4], [-1.1, 5.4, 12.8], [-1.8, 6.4, 9.4], [-1.8, 6.6, 9.4], 52, 0.01);
    } },
    // 6. everyone froze
    { start: ls('l05'), set: 'library', fx: TENSE, run(T, t, u, S, C) {
      base(S, T, 0.85);
      const fz = smooth(w('l05', 1) - 0.1, w('l05', 1) + 0.05, T);
      readers(S, T, { up: fz * 0.7, face: fz > 0.5 ? 'hush' : 'neutral' });
      kids(S, T, { girl: { head: [lerp(0.3, -0.1, fz), 0, 0] }, leo: { head: [lerp(0.3, -0.1, fz), 0, 0] }, gFace: fz > 0.5 ? 'worried' : 'neutral', lFace: fz > 0.5 ? 'worried' : 'neutral' });
      libAtDesk(S, T, {}, 'serious');
      cam(C, T, u, [9.4, 11.2, 5.6], [8.6, 10.6, 6.4], [-0.6, 4.4, 16.5], null, 54, 0.01);
    } },
    // 7. and the librarian put a finger to her lips
    { start: w('l05', 2) - 0.05, set: 'library', fx: TENSE, run(T, t, u, S, C) {
      base(S, T, 0.85); readers(S, T, { up: 0.7, face: 'hush' }); kids(S, T);
      const k = smooth(w('l05', 7) - 0.1, w('l05', 10) - 0.2, T);
      const L = libAtDesk(S, T, { armR: lerpV([-0.95, 0, -0.12], MOUTH_R, k), head: [lerp(0.18, 0.02, k), 0, 0] }, 'serious');
      S.setShush(k);
      const hp = worldPos(L.head, [0, 0.62, 0]);
      cam(C, T, u, [hp[0] + 0.9, hp[1] + 0.8, hp[2] + 9.0], [hp[0] + 0.45, hp[1] + 0.5, hp[2] + 6.4], [hp[0], hp[1] - 0.45, hp[2]], [hp[0], hp[1] - 0.2, hp[2]], 40, 0.008);
    } },
    // 8. then Leo's phone started ringing
    { start: ls('l06') - 0.05, set: 'library', fx: TENSE, run(T, t, u, S, C) {
      base(S, T, 0.85); readers(S, T, { up: 0.7, face: 'hush' }); libAtDesk(S, T, {}, 'serious');
      const ring = T > RING;
      S.setPhone(ring, T - RING);
      kids(S, T, { leo: { head: [ring ? 0.25 : 0.1, -0.3, 0], armL: [-0.35, 0, 0.12], armR: [-0.35, 0, -0.12] }, lFace: ring ? 'shock' : 'worried', gFace: 'worried', girl: { head: [0.2, 0.35, 0] } });
      cam(C, T, u, [-0.6, 5.5, 15.4], [-0.3, 5.0, 14.6], [0.3, 4.2, 11.8], [0.6, 4.4, 11.4], 44, 0.012);
    } },
    // 9. every head in the library turned
    { start: ls('l07'), set: 'library', fx: TENSE, run(T, t, u, S, C) {
      base(S, T, 0.85); S.setPhone(true, T - RING); libAtDesk(S, T, {}, 'serious');
      const look = (i) => { const t0 = TURN + [0.15, 0.0, 0.35, 0.25, 0.5, 0.42][i]; return easeIn(clamp((T - t0) / 0.32, 0, 1)); };
      readers(S, T, { look, up: 0.7, face: (i) => (look(i) > 0.5 ? 'stare' : 'hush') });
      kids(S, T, { leo: { head: [0.05, 0, 0] }, lFace: 'scared', gFace: 'worried', girl: { head: [0.1, 0.3, 0] } });
      cam(C, T, u, [3.0, 12.4, 4.2], [2.8, 12.0, 4.9], [0.2, 4.4, 17.5], null, 56, 0.01);
    } },
    // 10. ...to look at him (a head turned all the way round)
    { start: w('l07', 5) - 0.02, set: 'library', fx: { ...TENSE, vignette: 0.82 }, run(T, t, u, S, C) {
      base(S, T, 0.85); S.setPhone(true, T - RING); kids(S, T, { lFace: 'scared' });
      const fin = easeOut(clamp((T - w('l07', 5) + 0.02) / 0.35, 0, 1));
      readers(S, T, { look: (i) => (i === 3 ? lerp(0.55, 1, fin) : 1), face: 'stare' }); S.chairs.r3.visible = false;
      const c = S.readers[3]; const hp = worldPos(c.head, [0, 0.62, 0]);
      const d = [LEO[0] - hp[0], LEO[1] - hp[2]]; const n = Math.hypot(...d); d[0] /= n; d[1] /= n;
      cam(C, T, u, [hp[0] + d[0] * 4.4 - 2.2, hp[1] + 1.7, hp[2] + d[1] * 4.4], [hp[0] + d[0] * 3.8 - 1.9, hp[1] + 1.4, hp[2] + d[1] * 3.8], [hp[0] + 0.2, hp[1] - 0.9, hp[2] + 0.4], null, 50, 0.006, (v) => v);
    } },
    // 11. Leo
    { start: w('l07', 8) - 0.05, set: 'library', fx: TENSE, run(T, t, u, S, C) {
      base(S, T, 0.85); S.setPhone(true, T - RING); readers(S, T, { look: 1, face: 'stare' });
      kids(S, T, { leo: { head: [-0.05, 0, 0], armL: [-1.6, 0, 0.5], armR: [-1.6, 0, -0.5] }, lFace: 'hush', gFace: 'scared' });
      const hp = worldPos(S.leo.head, [0, 0.62, 0]);
      cam(C, T, u, [hp[0] - 0.3, hp[1] + 0.3, hp[2] + 3.6], [hp[0] - 0.2, hp[1] + 0.2, hp[2] + 3.0], hp, null, 40, 0.012);
    } },
    // 12. the lights went out (and their eyes are still there)
    { start: ls('l08') - 0.05, set: 'library', fx: TENSE, run(T, t, u, S, C, fx) {
      const dark = T > OUT;
      const k = dark ? 0 : 0.85 * flick(T, OUT - 0.4, OUT, 0.2, 0.5);
      base(S, T, k, dark ? 0.3 : 0); libAtDesk(S, T, {}, dark ? 'evilCalm' : 'serious');
      S.lib.setFace(dark ? 'evilCalm' : 'serious', dark ? 1.5 : 0);
      S.setPhone(!dark, T - RING);
      const eyes = dark ? smooth(OUT + 0.25, OUT + 0.5, T) : 0;
      readers(S, T, { look: 1, face: dark ? 'evilCalm' : 'stare', glow: 1.6 * eyes });
      kids(S, T, { lFace: 'scared', gFace: 'scared', girl: { head: [0.1, 0.3, 0] } });
      if (dark) Object.assign(fx, DARK);
      cam(C, T, u, [2.8, 12.0, 4.9], [2.7, 11.8, 5.3], [0.2, 4.4, 17.5], null, 56, 0.008);
    } },
    // 13. when they came back on, everyone was reading again
    { start: ls('l09') - 0.05, set: 'library', fx: LIGHT, run(T, t, u, S, C, fx) {
      const on = T > ON;
      const k = on ? flick(T, ON - 0.05, ON + 0.3, 0.15, 0.4) : 0;
      base(S, T, k, on ? 0 : 0.3);
      if (on) { readers(S, T); libAtDesk(S, T); }
      else { readers(S, T, { look: 1, face: 'evilCalm', glow: 1.6 }); libAtDesk(S, T, {}, 'evilCalm'); S.lib.setFace('evilCalm', 1.5); Object.assign(fx, DARK); }
      kids(S, T, { leoHere: false, gFace: on ? 'worried' : 'scared', girl: { head: [0.05, -0.15, 0] } });
      cam(C, T, u, [-5.2, 7.2, 6.0], [-4.8, 6.9, 6.8], [-1.2, 5.0, 18], null, 50, 0.01);
    } },
    // 14. like nothing happened
    { start: ls('l10') - 0.05, set: 'library', fx: LIGHT, run(T, t, u, S, C) {
      base(S, T); readers(S, T); kids(S, T, { leoHere: false });
      const stamp = Math.max(0, Math.sin((T - ls('l10')) * 6.5));
      libAtDesk(S, T, { armR: [-1.1 - 0.5 * stamp, 0, -0.1], head: [0.3, 0, 0] }, 'smile');
      const hp = worldPos(S.lib.head, [0, 0.62, 0]);
      cam(C, T, u, [hp[0] + 2.4, hp[1] + 2.2, hp[2] + 6.4], [hp[0] + 1.8, hp[1] + 1.8, hp[2] + 5.4], [hp[0], hp[1] - 0.6, hp[2] + 0.4], null, 42, 0.01);
    } },
    // 15. but Leo's chair was empty
    { start: ls('l11') - 0.06, set: 'library', fx: TENSE, run(T, t, u, S, C) {
      base(S, T); readers(S, T); libAtDesk(S, T);
      const turn = smooth(w('l11', 1), w('l11', 2), T);
      kids(S, T, { leoHere: false, girl: { head: [0.1, 1.15 * turn, 0] }, gFace: T > w('l11', 4) ? 'scared' : 'worried' });
      cam(C, T, u, [8.6, 7.0, 7.6], [7.0, 6.6, 8.1], [0.6, 4.2, 9.4], [1.2, 3.8, 9.3], 50, 0.01);
    } },
    // 16. his backpack was still there
    { start: ls('l12') - 0.02, set: 'library', fx: TENSE, run(T, t, u, S, C) {
      base(S, T); readers(S, T); libAtDesk(S, T);
      kids(S, T, { leoHere: false, girl: { head: [0.1, 1.15, 0] }, gFace: 'scared' });
      const b = S.backpack.position;
      cam(C, T, u, [b.x + 2.6, b.y + 3.0, b.z - 4.4], [b.x + 1.9, b.y + 2.4, b.z - 3.5], [b.x - 0.3, b.y - 0.6, b.z + 1.2], null, 50, 0.008);
    } },
    // 17. the librarian walked over
    { start: ls('l13') - 0.05, set: 'library', fx: LIGHT, run(T, t, u, S, C) {
      base(S, T); readers(S, T); kids(S, T, { leoHere: false, gFace: 'worried', girl: { head: [0.1, -0.9, 0] } });
      const A = [-10.0, 0, 11.4], B = cartW(1.5, 0, 2.3);
      const k = clamp((T - ls('l13') + 0.05) / (w('l13', 5) - ls('l13') + 0.2), 0, 1);
      const p = lerpV(A, B, k);
      const ry = Math.atan2(B[0] - A[0], B[2] - A[2]);
      const L = S.lib; L.root.visible = true; L.at(p[0], 0, p[2], ry);
      L.pose({ walk: (T - ls('l13')) * 7.5, walkAmp: 0.45, armR: [-0.5, 0, -0.15], head: [0.05, 0, 0] }); L.setFace('smile');
      if (!S.handBook) { S.handBook = S.leoBookMesh.clone(); S.lib.shR.add(S.handBook); }
      S.handBook.visible = true; S.handBook.position.set(0, -2.15, 0.35); S.handBook.rotation.set(0, Math.PI / 2, 0);
      cam(C, T, u, [-0.6, 6.2, 3.4], [-1.0, 6.0, 3.8], [p[0], 4.4, p[2]], null, 50, 0.012);
    } },
    // 18. and put a new book on the return cart
    { start: w('l13', 4) - 0.05, set: 'library', fx: LIGHT, run(T, t, u, S, C) {
      base(S, T); readers(S, T); kids(S, T, { leoHere: false });
      const P = cartW(1.5, 0, 2.3), tgt = cartW(0.3, 0, 0);
      const L = S.lib; L.root.visible = true; L.at(P[0], 0, P[2], Math.atan2(tgt[0] - P[0], tgt[2] - P[2]));
      const k = smooth(w('l13', 7), w('l13', 12) + 0.1, T);
      L.pose({ armR: [-1.15 + 0.15 * k, 0.0, -0.05], armL: [-0.2, 0, 0.1], head: [0.35, 0, 0], lean: 0.12 }); L.setFace('smile');
      S.leoBook.visible = true; S.leoBook.position.z = lerp(1.7, 0, k);
      cam(C, T, u, cartW(-0.4, 5.4, -3.6), cartW(-0.1, 5.2, -3.0), cartW(0.8, 4.3, 1.4), null, 50, 0.01);
    } },
    // 19. on the spine, it said LEO
    { start: ls('l14') - 0.05, set: 'library', fx: { ...TENSE, vignette: 0.8 }, run(T, t, u, S, C, fx) {
      base(S, T, 0.8 * flick(T, w('l14', 5) - 0.05, w('l14', 5) + 0.3, 0.3, 0.5)); readers(S, T); kids(S, T, { leoHere: false });
      S.leoBook.visible = true;
      const sp = worldPos(S.leoBook, [0, 0, 0.63]);
      const out = worldPos(S.leoBook, [0, 0, 3.2]), out2 = worldPos(S.leoBook, [0, 0, 2.2]);
      const kk = smooth(w('l14', 5) - 0.05, w('l14', 5) + 0.25, T);
      cam(C, T, u, [out[0], out[1] + 0.05, out[2]], lerpV([out2[0], out2[1], out2[2]], worldPos(S.leoBook, [0, 0, 1.6]), kk), sp, null, 40, 0.004, (v) => v);
    } },
    // 20. I didn't scream. I didn't make a sound.
    { start: ls('l15') - 0.05, set: 'library', fx: TENSE, run(T, t, u, S, C) {
      base(S, T, 0.9); readers(S, T); kids(S, T, { leoHere: false }); S.girl.root.visible = false;
      S.leoBook.visible = true;
      const G = cartW(0.6, 0, 3.4), bk = cartW(0.3, 3.6, 0);
      const g = S.girl; g.root.visible = true; g.at(G[0], 0, G[2], Math.atan2(bk[0] - G[0], bk[2] - G[2]));
      const hm = smooth(w('l15', 1) - 0.1, w('l15', 2), T);
      const tr = 0.025 * Math.sin(T * 40) * hm;
      g.pose({ armL: [-0.25 * hm, 0, 0.12], armR: [-0.25 * hm, 0, -0.12], head: [0.08 + tr, tr, 0], lean: -0.04 * hm });
      g.setFace('hush');
      const hp = worldPos(g.head, [0, 0.62, 0]);
      const fw = [bk[0] - G[0], bk[2] - G[2]]; const n = Math.hypot(...fw); fw[0] /= n; fw[1] /= n;
      cam(C, T, u, [hp[0] + fw[0] * 6.2, hp[1] + 0.8, hp[2] + fw[1] * 6.2], [hp[0] + fw[0] * 5.4, hp[1] + 0.7, hp[2] + fw[1] * 5.4], [hp[0], hp[1] - 0.1, hp[2]], null, 40, 0.012);
    } },
    // 21. I just opened it to the last page
    { start: ls('l16') - 0.05, set: 'library', fx: TENSE, run(T, t, u, S, C) {
      base(S, T, 0.9); readers(S, T); kids(S, T, { leoHere: false }); S.girl.root.visible = false;
      const E = [-5.0, 4.7, 9.6];
      const k = smooth(w('l16', 2) - 0.1, w('l16', 2) + 0.55, T);
      const B = S.lastPage; B.visible = true; S.openLast(k);
      B.position.set(E[0], E[1] - 1.35, E[2] - 1.75); B.rotation.set(0.85, 0, 0);
      B.scale.setScalar(1.0);
      const pan = smooth(w('l16', 5), w('l16', 7) + 0.3, T);
      cam(C, T, u, [E[0] - 0.3 + 0.9 * pan, E[1] + 0.55, E[2] + 0.75], null, [E[0] - 0.4 + 1.1 * pan, E[1] - 1.4, E[2] - 1.8], null, 50, 0.01, (v) => v);
    } },
    // 22. and there was a drawing of me
    { start: ls('l17') - 0.05, set: 'library', fx: { ...TENSE, vignette: 0.82 }, run(T, t, u, S, C) {
      base(S, T, 0.9); readers(S, T); kids(S, T, { leoHere: false }); S.girl.root.visible = false;
      const E = [-5.0, 4.7, 9.6];
      const B = S.lastPage; B.visible = true; S.openLast(1);
      B.position.set(E[0], E[1] - 1.35, E[2] - 1.75); B.rotation.set(0.85, 0, 0);
      const pg = worldPos(B.children[1], [0.64, 0.12, 0]);
      const nrm = new THREE.Vector3(0, 1, 0).applyEuler(B.rotation);
      const d0 = 2.6, d1 = 1.75;
      const kk = smooth(w('l17', 6) - 0.05, w('l17', 6) + 0.3, T);
      const d = lerp(lerp(d0, d1, clamp(u * 1.3, 0, 1)), d1 - 0.35, kk);
      cam(C, T, u, [pg[0] + nrm.x * d, pg[1] + nrm.y * d, pg[2] + nrm.z * d], null, pg, null, 42, 0.004, (v) => v);
    } },
    // 23. she's right there: shhh
    { start: w('l17', 6) + 0.42, set: 'library', fx: { ...TENSE, vignette: 0.85 }, run(T, t, u, S, C, fx) {
      base(S, T, 0.75 * flick(T, D - 1.6, D, 0.2, 0.5), 0.15); readers(S, T, { look: 1, face: 'stare' }); kids(S, T, { leoHere: false }); S.girl.root.visible = false;
      const P = [-5.0, 0, 6.8];
      const L = S.lib; L.root.visible = true; L.at(P[0], 0, P[2], 0);
      L.pose({ armR: MOUTH_R, head: [0.28, 0, 0], lean: 0.12 }); S.setShush(1);
      L.setFace('evilCalm', 1.3 * smooth(w('l17', 6) + 0.7, w('l17', 6) + 1.2, T));
      const hp = worldPos(L.head, [0, 0.62, 0]);
      cam(C, T, u, [hp[0] + 0.12, hp[1] - 0.3, hp[2] + 4.0], [hp[0] + 0.08, hp[1] - 0.2, hp[2] + 3.2], [hp[0], hp[1] - 0.05, hp[2]], null, 42, 0.006);
      fx.fade = smooth(D - 1.2, D - 0.15, T);
    } },
  ];
  return { shots };
}
