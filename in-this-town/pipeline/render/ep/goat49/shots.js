// Shot list for "In This Town - The Goat Who Picked Me" (Part 49). Comedy, a slapstick chase, an underdog, a warm ending.
// Bright Roblox style, the camera always moving: a wide to open each place, slow push-ins while it builds, close with a
// little shake on each hit, back out wide when the town reacts, a face held on every feeling.
// Hook first: my shocked face nose to nose with Turnip just past the FINISH line (he is chewing the corner of my
// "8 TODAY" sash), the kids who ran over the years, then his goofy face on "he picked ME". The bell under "In this town".
// THE LOOP CLUE: Dad has straw in his hair and a carrot in his coat pocket every time we see him (l11, dd0, the end); a
// small neat pile of carrot tops sits at the foot of Turnip's fence (l06-l08); at l26 it is a mountain. My sash is on me
// the whole story until Turnip eats it (l28).
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, clamp, noise1 } from '/src/lib.js';
import { makeTown49, makeHome49, WALK, PEN, PILE_AT, GAP_X, BREAK, MARSH_AT, CAKE, FOUNT, PLAZA_Y, ORTIZ_AT, GMA_BENCH, FINISH_X, START_X, BED, KIT, FIRE } from './sets.js';

export const makers = { town: () => makeTown49(), home: () => makeHome49() };
export const captionStyle = { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.35,
  emoji: { goat: '🐐', turnip: '🐐', parrot: '🦜', puppy: '🐶', marshmallow: '🐶', biscuits: '🦴', biscuit: '🦴', carrot: '🥕', cake: '🎂', drums: '🥁',
    mailboxes: '📬', trumpet: '🎺', hat: '🎩', fountain: '⛲', crash: '💥', sash: '🎗️', birthday: '🎂', straw: '🌾', six: '🕕', forever: '💖' } };
export const chipStyle = { y: 0.155 };
export const style = { roblox: true };

// ---------- text pops (drawn over the picture) ----------
const POPS = [];
export function overlay(g, T, W, H) {
  for (const p of POPS) {
    if (T < p.t0 || T > p.t1) continue;
    const age = T - p.t0, left = p.t1 - T;
    const sc = age < 0.09 ? 0.5 + 0.7 * (age / 0.09) : age < 0.18 ? 1.2 - 0.2 * ((age - 0.09) / 0.09) : 1;
    const a = Math.min(1, left / 0.12);
    const text = typeof p.text === 'function' ? p.text(T) : p.text;
    const size = p.size || 96;
    g.save(); g.globalAlpha = a; g.translate(W * p.x, H * p.y); g.rotate(p.rot || 0); g.scale(sc, sc);
    g.font = `900 ${size}px Montserrat, 'Noto Color Emoji'`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    if (p.pill) {
      const tw = g.measureText(text).width, h = size * 1.4, w = tw + size * 0.9;
      g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 20; g.shadowOffsetY = 6;
      g.fillStyle = p.bg || 'rgba(20,20,28,0.9)'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, size * 0.35); g.fill();
      g.shadowColor = 'transparent'; g.lineWidth = size * 0.08; g.strokeStyle = p.border || '#ffd23f'; g.stroke();
      g.fillStyle = p.color || '#ffffff'; g.fillText(text, 0, size * 0.05);
    } else {
      g.lineWidth = size * 0.2; g.strokeStyle = '#1c1a24'; g.strokeText(text, 0, 0);
      g.fillStyle = p.color || '#ffe14a'; g.fillText(text, 0, 0);
    }
    g.restore();
  }
}

export function buildShots(TL) {
  POPS.length = 0;
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s;
  const le = (id) => line(id).e;
  const we = (id, i) => line(id).words[i].e;
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9'-]/g, '');
  const wt = (id, word, n = 0) => { const ws = line(id).words; let k = -1; for (let i = 0; i < ws.length; i++) if (norm(ws[i].w) === word && n-- === 0) { k = i; break; } if (k < 0) throw new Error(`no word ${word} in ${id}`); return ws[k].s; };

  const cam = (C, T, u, a, b, la, lb, fov = 45, shake = 0.02, e = ease, roll = 0) => {
    const k = e(clamp(u));
    const p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    const s = shake;
    C.position.set(p[0] + noise1(T * 0.9, 1) * s, p[1] + noise1(T * 0.8, 2) * s, p[2] + noise1(T * 0.7, 3) * s);
    C.up.set(0, 1, 0);
    C.lookAt(l[0] + noise1(T * 0.6, 4) * s * 0.6, l[1] + noise1(T * 0.5, 5) * s * 0.6, l[2]);
    if (roll) C.rotateZ(roll);
    C.fov = fov; C.near = 0.1; C.far = 5000; C.updateProjectionMatrix();
  };
  const flashIn = (fx, t, d = 0.18, a = 0.8) => { if (t >= 0) fx.flash = Math.max(fx.flash || 0, a * (1 - clamp(t / d))); };
  const talk = (T, id, open = 'happy', closed = 'smile') => {
    const L = line(id); if (T < L.s || T > L.e) return closed;
    for (let i = 0; i < L.words.length; i++) { const s = L.words[i].s, e = we(id, i); if (T >= s && T < e) return (T - s) / Math.max(0.08, e - s) < 0.6 ? open : closed; }
    return closed;
  };
  const V = new THREE.Vector3();
  const headOf = (c) => { c.root.updateMatrixWorld(true); c.head.getWorldPosition(V); const k = c.root.scale.x; return [V.x, V.y + 0.6 * k, V.z]; };
  const faceCam = (C, T, u, c, { d0 = 6.6, d1 = 5.9, side = 0.25, dy = 0.2, ly = 0, ox = 0, oz = 0, fov = 40, shake = 0.005, e = ease } = {}) => {
    const h = headOf(c), a = c.root.rotation.y + side, k = c.root.scale.x / 0.86;
    const p = (d) => [h[0] + Math.sin(a) * d * k + ox, h[1] + dy * k, h[2] + Math.cos(a) * d * k + oz];
    cam(C, T, u, p(d0), p(d1), [h[0] + ox, h[1] + ly * k, h[2] + oz], null, fov, shake, e);
  };
  // a face close-up on Turnip: his face looks out along his facing; side swings round him
  const goatCam = (C, T, u, S, { d0 = 6.2, d1 = 5.2, side = 0.3, dy = 0.0, ly = -0.2, fov = 40, shake = 0.006, e = ease } = {}) => {
    const g = S.turnip; g.root.updateMatrixWorld(true); g.head.getWorldPosition(V); const h = [V.x, V.y, V.z];
    const a = g.root.rotation.y + side, k = g.root.scale.x / 0.86;
    const p = (d) => [h[0] + Math.sin(a) * d * k, h[1] + dy * k, h[2] + Math.cos(a) * d * k];
    cam(C, T, u, p(d0), p(d1), [h[0], h[1] + ly * k, h[2]], null, fov, shake, e);
  };
  const cblink = (T, f, every = 3.1, ph = 0) => (((T + ph) % every) < 0.13 ? 'sleepSmile' : f);
  const gblink = (T, f, every = 2.9, ph = 0) => (((T + ph) % every) < 0.12 ? 'sleep' : f);
  const chewM = (T) => (Math.floor(T * 7) % 2 ? 'chew' : 'chew2');
  const sm = (x) => { const t = clamp(x); return t * t * (3 - 2 * t); };
  const shots = [];
  const add = (start, set, fx, run, extra = {}) => shots.push({ start, set, fx, run, ...extra });
  const pop = (t0, t1, text, o = {}) => POPS.push({ t0, t1, text, x: 0.5, y: 0.27, ...o });
  const handW = (c, side = 'R', d = 2.1) => { c.root.updateMatrixWorld(true); const sh = side === 'R' ? c.shR : c.shL; V.set(0, -d, 0.25); sh.localToWorld(V); return [V.x, V.y, V.z]; };
  const chest = (c, fwd = 1.3, up = 3.0) => { const k = c.root.scale.x, ry = c.root.rotation.y, p = c.root.position; return [p.x + Math.sin(ry) * fwd * k, p.y + up * k, p.z + Math.cos(ry) * fwd * k]; };
  const sitY = (seat, s) => seat - 1.35 * s;
  const hit = (T, times, d = 0.3) => times.some((t0) => T >= t0 && T < t0 + d);
  const shakeAt = (T, times, amp = 0.35, d = 0.4) => { let k = 0; for (const t0 of times) { const a = T - t0; if (a >= 0 && a < d) k = Math.max(k, (1 - a / d) * amp); } return k; };

  // ---------- grades ----------
  const DAY = { exposure: 1.02, bloom: [0.4, 0.5, 0.85], vignette: 0.2, sat: 1.12 };
  const BRIGHT = { exposure: 1.05, bloom: [0.45, 0.5, 0.82], vignette: 0.22, sat: 1.15 };
  const TENSE = { exposure: 1.0, bloom: [0.45, 0.5, 0.84], vignette: 0.38, sat: 1.04 };
  const SAD = { exposure: 0.98, bloom: [0.45, 0.5, 0.84], vignette: 0.42, sat: 0.78 };
  const GOLD = { exposure: 1.05, bloom: [0.55, 0.55, 0.78], vignette: 0.3, sat: 1.12, sepia: 0.08 };
  const MEM = { exposure: 1.06, bloom: [0.55, 0.6, 0.8], vignette: 0.55, sat: 0.95, sepia: 0.32 };
  const DAWN = { exposure: 1.04, bloom: [0.55, 0.55, 0.8], vignette: 0.32, sat: 1.06, sepia: 0.06 };
  const HOME = { exposure: 1.0, bloom: [0.5, 0.5, 0.82], vignette: 0.28, sat: 1.1 };
  const HOMED = { exposure: 0.98, bloom: [0.55, 0.55, 0.8], vignette: 0.36, sat: 1.0, sepia: 0.06 };

  // ---------- staging helpers ----------
  const E_ = Math.PI / 2, W_ = -Math.PI / 2, N_ = Math.PI;
  const R = 0.04;   // the road surface
  const day = (S, x = 0, z = 0, k = 1, mood = 0) => { S.reset(); S.setMood(mood); S.light(x, z, k); for (const m of S.turnip.cream.children) m.visible = true; };
  const noDollop = (S) => { const ch = S.turnip.cream.children; ch[ch.length - 1].visible = false; ch[ch.length - 2].visible = false; };
  const runP = (T, rate = 14, amp = 1.0, x = {}) => ({ walk: T * rate, walkAmp: amp, lean: 0.26, ...x });
  const walkP = (T, rate = 7, amp = 0.5, x = {}) => ({ walk: T * rate, walkAmp: amp, ...x });
  const crowdOn = (S, T, mode = 'idle', face = null, look = [0, 0], o = {}) => { S.crowd.visible = true; S.crowd.update(T, { mode, face, look, ...o }); };
  const petsOn = (S, T, o = {}) => { S.pets.visible = true; S.pets.update(T, o); };
  const noPets = (S) => { S.pets.visible = false; };
  const goat = (S, x, z, ry, eyes = 'neutral', mouth = 'smile', p = {}, y = 0, sc = 0.86) => {
    const g = S.turnip; g.root.scale.setScalar(sc); g.at(x, y, z, ry); g.setFace(eyes, mouth); g.pose(p); return g;
  };
  const hopPh = (T, rate = 2.4) => T * Math.PI * 2 * rate;
  const goose = (S, x, z, ry, face = 'angry', p = {}, y = 0) => { S.goose.at(x, y, z, ry); S.goose.setFace(face); S.goose.pose(p); return S.goose; };
  const marsh = (S, x, z, ry, face = 'happy', p = {}, y = WALK) => { S.marsh.root.visible = true; S.marsh.at(x, y, z, ry); S.marsh.pose(p); S.marsh.setFace(face); return S.marsh; };
  const HOLD = { armL: [-1.25, 0, 0.42], armR: [-1.25, 0, -0.42] };
  const UP = { armL: [-2.9, 0, -0.35], armR: [-2.9, 0, 0.35] };
  const goatHead = (S) => { S.turnip.root.updateMatrixWorld(true); S.turnip.head.getWorldPosition(V); return [V.x, V.y, V.z]; };
  const goatMouth = (S) => { S.turnip.root.updateMatrixWorld(true); S.turnip.mouth.getWorldPosition(V); return [V.x, V.y, V.z]; };
  // the dust when he lands, the planks, etc.
  const dust = (S, i, p, t0, T, size = 2.4) => S.puff(i, p, T - t0, size);

  // ---------- the finish line staging (the hook and l19-l22): me sat on the road just past the line, Turnip over me ----------
  const FM = [67.0, 1.4];
  const FT = [64.75, 0.1];
  const sitMe = (S, face, p = {}, ry = -0.15) => S.put(S.me, FM[0], FM[1], ry, { sit: true, armL: [-0.35, 0, 0.55], armR: [-0.35, 0, -0.55], head: [-0.1, -0.45, 0], ...p }, face, sitY(R, 0.86));
  const overMe = (S, eyes, mouth, p = {}) => goat(S, FT[0], FT[1], 0.4, eyes, mouth, { neck: 0.15, head: [0.12, -0.2, 0.06], ears: 0.3, ...p });
  const finishCrowd = (S, T, mode = 'gasp', face = null) => { crowdOn(S, T, mode, face, [FM[0], FM[1]], { keep: (p) => p.x > 20 }); noPets(S); };
  // my sash ribbon running from my chest up into his mouth (he is chewing its corner)
  const ribbon = (S) => { const a = chest(S.me, 0.55, 3.15); const b = goatMouth(S); S.ribbonFrom([a[0], a[1], a[2]], [b[0], b[1] - 0.05, b[2]], 0.42); };

  const t_ = {};
  // ======================= THE HOOK =======================
  // h01 "This goat has picked one kid every year for thirty years.": my shocked face filling the frame, Turnip's
  // muzzle above me chewing the corner of my sash; a slow push in
  t_.for0 = wt('h01', 'for');
  add(0, 'town', TENSE, (T, t, u, S, C) => {
    day(S, 66, 0, 0.35);
    finishCrowd(S, T, 'gasp');
    sitMe(S, T < 1.25 ? 'omg' : cblink(T, 'shock', 2.2));
    overMe(S, 'chew', chewM(T), { chew: T * 9 });
    ribbon(S);
    cam(C, T, u, [66.15, 3.7, 9.4], [66.1, 3.65, 7.4], [66.1, 3.55, 1.4], null, 44, 0.012);
  });
  // "for thirty years": the two of us from low down, the FINISH arch above, the town around us (soft)
  t_.every0 = wt('h01', 'every', 1);
  add(t_.for0 - 0.08, 'town', TENSE, (T, t, u, S, C) => {
    day(S, 66, 0, 0.45);
    finishCrowd(S, T, 'gasp');
    sitMe(S, 'scared');
    overMe(S, gblink(T, 'goofy'), chewM(T), { chew: T * 9 });
    ribbon(S);
    cam(C, T, u, [68.6, 0.9, 8.4], [68.0, 1.0, 7.6], [65.9, 4.0, 1.0], [66.0, 3.9, 1.2], 50, 0.01);
  });
  // "Every single one of them ran.": the kids who ran, over the years (old photos come alive: a warm memory tint)
  const kidRun = (S, T, t, u, C, kid, face, x0, year) => {
    day(S, -112, 0, 0.6);
    crowdOn(S, T, 'laugh', null, [x0, 0]); petsOn(S, T, { look: [x0, 0] });
    const x = x0 + t * 9.5;
    S.put(kid, x, -1.5, E_ + 0.25, runP(T, 16, 1.1, { armL: [-2.6, 0, -0.4], armR: [-2.6, 0, 0.4], head: [-0.15, 0.6, 0] }), face, R);
    const gx = x - 6.5 + Math.sin(t * 3) * 0.2;
    goat(S, gx, -2.2, E_, 'hopeful', 'grin', { hop: hopPh(T, 2.4), hopH: 1.0, wag: T * 20, ears: 0.6 });
    cam(C, T, u, [x + 9.0, 2.6, 4.6], [x + 8.0, 2.8, 4.2], [x - 1.8, 3.0, -1.6], null, 48, 0.03);
  };
  t_.one0 = wt('h01', 'one', 1); t_.ran0 = wt('h01', 'ran');
  add(t_.every0 - 0.05, 'town', MEM, (T, t, u, S, C) => kidRun(S, T, t, u, C, S.kidA, 'scream', -128, 1998));
  add(t_.one0 - 0.02, 'town', MEM, (T, t, u, S, C) => kidRun(S, T, t, u, C, S.kidB, 'panic', -126, 2011));
  add(t_.ran0 - 0.05, 'town', MEM, (T, t, u, S, C) => kidRun(S, T, t, u, C, S.kidC, 'scream', -124, 2025));
  pop(t_.every0, t_.one0 - 0.06, '1998', { pill: true, size: 70, y: 0.24 });
  pop(t_.one0, t_.ran0 - 0.07, '2011', { pill: true, size: 70, y: 0.24 });
  pop(t_.ran0, wt('h01', 'today') - 0.08, '2025', { pill: true, size: 70, y: 0.24 });
  // "Today,": back to my face, sweating, a quick push
  t_.today0 = wt('h01', 'today'); t_.he0 = wt('h01', 'he');
  add(t_.today0 - 0.05, 'town', TENSE, (T, t, u, S, C) => {
    day(S, 66, 0, 0.35);
    finishCrowd(S, T, 'gasp');
    const c = sitMe(S, 'scared');
    overMe(S, 'chew', chewM(T), { chew: T * 9 });
    ribbon(S);
    faceCam(C, T, u, c, { d0: 4.6, d1: 3.7, side: 0.2, dy: 0.3, ly: 0.35, fov: 42, shake: 0.02, e: easeOut });
  });
  // "he picked ME": cut to Turnip's goofy face, a little shake
  add(t_.he0 - 0.06, 'town', BRIGHT, (T, t, u, S, C, fx) => {
    day(S, 66, 0, 0.35);
    finishCrowd(S, T, 'gasp');
    sitMe(S, 'scared');
    overMe(S, T < wt('h01', 'me') ? 'goofy' : 'happy', T < wt('h01', 'me') ? chewM(T) : 'grin', { chew: T < wt('h01', 'me') ? T * 9 : null, head: [0.1, -0.35, Math.sin(T * 6) * 0.1], ears: 0.8 });
    ribbon(S);
    flashIn(fx, T - wt('h01', 'me'), 0.16, 0.35);
    const sh = shakeAt(T, [wt('h01', 'me')], 0.12, 0.35);
    goatCam(C, T, u, S, { d0: 5.8, d1: 4.6, side: -0.55, dy: 0.1, ly: -0.25, fov: 40, shake: 0.01 + sh });
  });

  // ======================= THE RULE =======================
  // l01 "In this town, on your eighth birthday, you don't pick a pet.": the bell; a crane down over the START arch, the
  // whole of Main Street dressed for the Pet Parade
  add(ls('l01') - 0.03, 'town', BRIGHT, (T, t, u, S, C, fx) => {
    day(S, START_X + 40, 0, 1.6);
    flashIn(fx, t, 0.14, 0.25);
    crowdOn(S, T, 'cheer', null, [START_X + 20, 0]); petsOn(S, T, { look: [START_X + 10, 0] });
    S.put(S.me, START_X + 8 + t * 1.2, -2, E_, walkP(T, 7, 0.5), 'hugeGrin', R);
    cam(C, T, u, [START_X - 22, 34, 18], [START_X - 9, 13, 9], [START_X + 30, 2, -4], [START_X + 18, 4.5, -1], 46, 0.02, sm);
  }, { chip: 'IN THIS TOWN...' });
  // "The pets pick you.": along the row of pets, all looking straight at us
  t_.pets0 = wt('l01', 'the');
  add(t_.pets0 - 0.06, 'town', BRIGHT, (T, t, u, S, C) => {
    day(S, -150, -8, 0.5);
    crowdOn(S, T, 'idle', 'happy', [-146, 2]);
    petsOn(S, T, { look: [-146 + t * 2.2, 3] });
    cam(C, T, u, [-157, 3.2, 0.5], [-150, 3.0, 0.5], [-153, 1.6, -8.8], [-146, 1.6, -8.8], 44, 0.01);
  });
  // l02 "You walk down Main Street in the Pet Parade,": me in my sash walking the parade, pets either side
  t_.past0 = wt('l02', 'past');
  add(ls('l02'), 'town', BRIGHT, (T, t, u, S, C) => {
    day(S, -160, 0, 0.7);
    const x = -164 + t * 1.6;
    crowdOn(S, T, 'cheer', null, [x, 0]); petsOn(S, T, { look: [x, 0] });
    const c = S.put(S.me, x, -1.2, E_, walkP(T, 7, 0.5, { armL: [-0.2, 0, 0.3], armR: [-0.2, 0, -0.3] }), cblink(T, 'hugeGrin'), R);
    cam(C, T, u, [x + 7.2, 3.6, 3.2], [x + 5.0, 3.4, 2.4], [x, 3.4, -1.2], null, 44, 0.02);
  });
  // "past three hundred and twelve pets.": a crane along the rows past the board
  t_.first0 = wt('l02', 'the', 1);
  add(t_.past0 - 0.05, 'town', BRIGHT, (T, t, u, S, C) => {
    day(S, -160, -8, 1.0);
    crowdOn(S, T, 'cheer', null, [-158, 0]); petsOn(S, T, { look: [-158, 0], mode: 'cheer' });
    S.put(S.me, -160 + t * 1.6, -1.2, E_, walkP(T), 'happy', R);
    cam(C, T, u, [-178, 9, 5], [-160, 12, 6], [-170, 5, -12], [-150, 3, -9], 48, 0.015);
  });
  pop(wt('l02', 'three'), t_.first0 - 0.05, '312 PETS! 🐾', { pill: true, size: 76, y: 0.25 });
  // "The first one to follow you to the finish line is yours.": the long street to the FINISH arch, far away
  t_.forever0 = wt('l02', 'forever');
  add(t_.first0 - 0.05, 'town', BRIGHT, (T, t, u, S, C) => {
    day(S, 30, 0, 1.6);
    crowdOn(S, T, 'cheer', null, [0, 0]); petsOn(S, T, { look: [10, 0] });
    cam(C, T, u, [-26, 7, -2.5], [8, 9.5, -1.5], [FINISH_X, 9, 0], [FINISH_X, 10.5, 0], 30, 0.012, sm);
  });
  // "Forever.": my starry face
  add(t_.forever0 - 0.85, 'town', BRIGHT, (T, t, u, S, C) => {
    day(S, -150, 0, 0.4);
    crowdOn(S, T, 'cheer', null, [-150, 0]); petsOn(S, T, { look: [-150, 0] });
    const c = S.put(S.me, -150, -1.2, E_ + 0.3, { armL: [-0.4, 0, 0.5], armR: [-0.4, 0, -0.5], head: [-0.12, 0, 0] }, 'starry', R);
    S.heart([c.root.position.x + 1.5, 5.6, -0.2], 2.2, 0.0, 0);
    faceCam(C, T, u, c, { d0: 6.4, d1: 4.4, side: 0.1, dy: 0.15, ly: 0.1, fov: 40, e: easeOut });
  });

  // ---------- the three quick examples ----------
  // l03 "Mr. Ortiz got picked by a parrot that only knows one word.": Mr. Ortiz on his corner, the parrot on his shoulder
  add(ls('l03'), 'town', DAY, (T, t, u, S, C) => {
    day(S, ORTIZ_AT[0], ORTIZ_AT[1], 0.5);
    crowdOn(S, T, 'idle', null, [ORTIZ_AT[0], 0]); petsOn(S, T, { look: [ORTIZ_AT[0], 0] });
    const c = S.put(S.ortiz, ORTIZ_AT[0], ORTIZ_AT[1], N_ + 0.15, { armL: [-0.3, 0, 0.2], head: [0, -0.25, 0] }, cblink(T, 'proud'), WALK);
    const bob = Math.sin(T * 5);
    S.parrot.set({ look: [Math.sin(T * 1.3) * 0.8, 0], head: [0, Math.sin(T * 1.7) * 0.4, bob * 0.1], hop: Math.max(0, bob) * 0.15 });
    cam(C, T, u, [ORTIZ_AT[0] - 4, 5.6, -1.5], [ORTIZ_AT[0] - 2.2, 5.6, 2.8], [ORTIZ_AT[0] - 0.3, 5.2, ORTIZ_AT[1]], null, 42, 0.01);
  });
  pop(wt('l03', 'one'), le('l03') - 0.05, '1 WORD', { pill: true, size: 66, y: 0.25 });
  // pr0 "Bravo!": the parrot, wings out, beak wide
  add(ls('pr0') - 0.02, 'town', BRIGHT, (T, t, u, S, C, fx) => {
    day(S, ORTIZ_AT[0], ORTIZ_AT[1], 0.4);
    crowdOn(S, T, 'laugh', null, [ORTIZ_AT[0], 0]); petsOn(S, T, { look: [ORTIZ_AT[0], 0] });
    const c = S.put(S.ortiz, ORTIZ_AT[0], ORTIZ_AT[1], N_ + 0.15, { head: [0, -0.35, 0] }, 'proud', WALK);
    const sq = T > wt('pr0', 'bravo') && T < le('pr0') - 0.25;
    S.parrot.set({ beak: sq ? 0.6 + 0.4 * Math.abs(Math.sin(T * 14)) : 0.1, wings: sq ? 0.75 + Math.sin(T * 22) * 0.25 : 0.2, head: [-0.3, 0, 0], hop: sq ? Math.abs(Math.sin(T * 11)) * 0.25 : 0 });
    S.parrot.root.updateMatrixWorld(true); S.parrot.head.getWorldPosition(V); const h = [V.x, V.y, V.z];
    flashIn(fx, T - wt('pr0', 'bravo'), 0.15, 0.3);
    cam(C, T, u, [h[0] - 0.9, h[1] + 0.4, h[2] - 3.9], [h[0] - 0.6, h[1] + 0.3, h[2] - 3.0], [h[0], h[1] - 0.2, h[2]], null, 40, 0.01 + shakeAt(T, [wt('pr0', 'bravo')], 0.06));
  });
  // or0 "My biggest fan.": Mr. Ortiz, proud, a little bow
  add(ls('or0') - 0.02, 'town', GOLD, (T, t, u, S, C) => {
    day(S, ORTIZ_AT[0], ORTIZ_AT[1], 0.4);
    crowdOn(S, T, 'clap', null, [ORTIZ_AT[0], 0]); petsOn(S, T, { look: [ORTIZ_AT[0], 0] });
    const bow = sm((T - wt('or0', 'fan')) / 0.4) * 0.35;
    const c = S.put(S.ortiz, ORTIZ_AT[0], ORTIZ_AT[1], N_ + 0.1, { lean: bow, armR: [-0.6 * bow / 0.35, 0, -0.9 * bow / 0.35] }, talk(T, 'or0', 'softTalk', 'proud'), WALK);
    S.parrot.set({ look: [0.6, -0.3], head: [0.2, 0.5, 0.15], eyeL: 0.4, eyeR: 0.4 });
    faceCam(C, T, u, c, { d0: 7.0, d1: 5.8, side: -0.15, dy: -0.2, ly: -0.5, fov: 40 });
  });
  // l04 "The mayor got picked by a goose.": the mayor runs round the fountain, the goose right behind him
  const mayorRun = (S, T, r = 10.5, w = 0.55) => {
    const a = T * w;
    const mx = FOUNT[0] + Math.cos(a) * r, mz = FOUNT[1] + Math.sin(a) * r;
    const dir = Math.atan2(-Math.sin(a), Math.cos(a));   // facing along the circle (counter-clockwise seen from above)
    const ga = a - 0.42, gx = FOUNT[0] + Math.cos(ga) * r, gz = FOUNT[1] + Math.sin(ga) * r;
    return { mx, mz, dir, gx, gz, gdir: Math.atan2(-Math.sin(ga), Math.cos(ga)), a };
  };
  add(ls('l04'), 'town', DAY, (T, t, u, S, C) => {
    day(S, 0, 0, 0.8);
    crowdOn(S, T, 'laugh', null, [0, 0]); petsOn(S, T, { look: [0, 0] });
    const m = mayorRun(S, T);
    S.put(S.mayor, m.mx, m.mz, m.dir, runP(T, 13, 1.0, { armL: [-2.4, 0, -0.3], armR: [-2.6, 0, 0.3], head: [-0.2, 0, 0] }), 'scream', PLAZA_Y);
    goose(S, m.gx, m.gz, m.gdir, 'angry', { run: T * 16, wings: 0.8, stretch: 0.8, honk: hit(T, [25.97, 26.3, 27.4, 28.2], 0.18) ? 1 : 0.2 }, PLAZA_Y);
    cam(C, T, u, [-4, 19, 31], [0, 15, 27.5], [0, 1.5, 0], [0, 2.0, 1], 46, 0.01);
  });
  // "Forty-one years later, it still chases him.": alongside them, tracking
  t_.every4 = wt('l04', 'every');
  add(wt('l04', 'forty-one') - 0.05, 'town', BRIGHT, (T, t, u, S, C) => {
    day(S, 30, 0, 0.6);
    crowdOn(S, T, 'laugh', null, [30 + t * 9, 0]); noPets(S);
    const x = 24 + t * 9;
    S.put(S.mayor, x, -2.5, E_, runP(T, 15, 1.1, { armL: [-2.6, 0, -0.35], armR: [-2.6, 0, 0.35], head: [-0.2, -0.5, 0] }), 'panic', R);
    goose(S, x - 4.2, -2.8, E_, 'angry', { run: T * 18, wings: 0.9, stretch: 0.9, honk: Math.abs(Math.sin(T * 7)) > 0.6 ? 1 : 0.15 }, R);
    cam(C, T, u, [x + 9.5, 5.6, 6.9], [x + 8.6, 5.4, 6.7], [x - 1.6, 3.0, -2.4], null, 50, 0.03);
  });
  pop(wt('l04', 'forty-one'), t_.every4 - 0.05, '41 YEARS', { pill: true, size: 70, y: 0.25 });
  // "Every single day.": the goose, close, honking, wings out
  add(t_.every4 - 0.05, 'town', BRIGHT, (T, t, u, S, C) => {
    day(S, 40, 0, 0.5);
    crowdOn(S, T, 'laugh', null, [40, 0]); noPets(S);
    const x = 40 + t * 7;
    goose(S, x, 1.2, E_ - 0.5, 'angry', { run: T * 18, wings: 1, stretch: 0.85, honk: Math.abs(Math.sin(T * 9)) > 0.4 ? 1 : 0.1 }, R);
    S.goose.root.updateMatrixWorld(true); S.goose.headG.getWorldPosition(V);
    cam(C, T, u, [V.x + 3.8, 2.9, 3.6], [V.x + 3.2, 3.0, 3.0], [V.x, V.y - 0.6, V.z], null, 42, 0.03);
  });
  // my0 "Every! Single! Day!": the mayor's outraged face, running, looking back
  add(ls('my0') - 0.03, 'town', BRIGHT, (T, t, u, S, C) => {
    day(S, 56, 0, 0.5);
    crowdOn(S, T, 'laugh', null, [56, 0]); noPets(S);
    const x = 52 + t * 8;
    const c = S.put(S.mayor, x, 1.5, E_ - 0.6, runP(T, 15, 1.0, { armL: [-2.7, 0, -0.4], armR: [-2.2, 0, 0.6], head: [0, -0.4, 0] }), talk(T, 'my0', 'yell', 'furious'), R);
    goose(S, x - 4.0, 1.0, E_, 'angry', { run: T * 18, wings: 0.9, stretch: 0.9, honk: 0.6 }, R);
    faceCam(C, T, u, c, { d0: 7.0, d1: 6.2, side: -0.1, dy: 0.1, ly: -0.3, fov: 42, shake: 0.03 });
  });
  // l05 "Grandma got picked by Sir Shelly.": Grandma on her bench, Sir Shelly beside her, warm
  const gma = (S, face, p = {}) => S.put(S.grandma, GMA_BENCH[0] - 0.8, GMA_BENCH[1] - 0.05, N_, { sit: true, armL: [-0.2, 0, 0.12], armR: [-0.2, 0, -0.12], ...p }, face, sitY(WALK + 1.8, 0.94));
  const shelly = (S, face = 'smile', p = {}) => { S.shelly.at(GMA_BENCH[0] + 1.3, WALK, GMA_BENCH[1] - 2.1, N_ + 0.4).pose({ out: 0.8, up: 0.25, ...p }).setFace(face); return S.shelly; };
  t_.it5 = wt('l05', 'it');
  add(ls('l05'), 'town', GOLD, (T, t, u, S, C) => {
    day(S, GMA_BENCH[0], GMA_BENCH[1], 0.5);
    crowdOn(S, T, 'idle', null, [GMA_BENCH[0], 0]); petsOn(S, T, { look: [GMA_BENCH[0], 0] });
    gma(S, cblink(T, 'sweet'), { head: [0, -0.3, 0.08] });
    shelly(S, cblink(T, 'upSmile', 2.7) === 'sleepSmile' ? 'blink' : 'upSmile', { yaw: -0.4 });
    cam(C, T, u, [GMA_BENCH[0] - 0.9, 5.2, 0.6], [GMA_BENCH[0] - 0.6, 5.0, 2.2], [GMA_BENCH[0] - 0.1, 3.7, GMA_BENCH[1] - 1.0], null, 52, 0.01);
  });
  // "It took him six hours to walk to her.": a memory: little Grandma waiting at the finish line while Sir Shelly plods
  // towards her; the sun goes down; the clock spins
  add(t_.it5 - 0.05, 'town', MEM, (T, t, u, S, C) => {
    const k = clamp(t / 1.6);
    day(S, FINISH_X, 0, 0.55, k * 0.85);
    crowdOn(S, T, (p) => (p.ph > 5 ? 'sleep' : 'yawn'), null, [FINISH_X, 0], { keep: (p) => p.x > 30 }); noPets(S);
    S.put(S.youngGma, FINISH_X + 2.2, 1.0, W_ + 0.15, { sit: true, armL: [-0.5, 0, 0.3], armR: [-0.5, 0, -0.3], head: [0.05 + k * 0.12, 0, k * 0.22] }, k < 0.55 ? 'smile' : cblink(T, 'sleepy', 1.3), sitY(R, 0.72));
    S.youngShelly.at(FINISH_X - 4.6 + k * 1.6, R, 1.3, E_).pose({ walk: T * 2.2, out: 0.9, up: 0.1 }).setFace('upSmile');
    cam(C, T, u, [FINISH_X - 10.2, 3.0, 1.5], [FINISH_X - 9.4, 3.0, 1.4], [FINISH_X + 2.2, 2.4, 1.0], null, 40, 0.01);
  });
  pop(wt('l05', 'six'), le('l05') - 0.05, (T) => `🕐 ${Math.min(6, 1 + Math.floor((T - wt('l05', 'six')) * 5))} HOURS`, { pill: true, size: 70, y: 0.25 });
  // gm0 "Best six hours of my life.": Grandma's warm face, Sir Shelly beside her
  add(ls('gm0') - 0.02, 'town', GOLD, (T, t, u, S, C) => {
    day(S, GMA_BENCH[0], GMA_BENCH[1], 0.5);
    crowdOn(S, T, 'idle', null, [GMA_BENCH[0], 0]); petsOn(S, T, { look: [GMA_BENCH[0], 0] });
    const c = gma(S, talk(T, 'gm0', 'softTalk', 'sweet'), { head: [0.05, 0.25, 0.1] });
    shelly(S, 'upSmile', { yaw: -0.7, up: 0.45 });
    faceCam(C, T, u, c, { d0: 7.2, d1: 6.0, side: -0.2, dy: 0.25, ly: -0.45, fov: 42 });
  });

  // ======================= TURNIP =======================
  // l06 "And then there's Turnip.": a drum hit; a push in on the fire station and the fence beside it
  t_.turnip6 = wt('l06', 'turnip');
  add(ls('l06'), 'town', TENSE, (T, t, u, S, C, fx) => {
    day(S, -128, -20, 0.8);
    noPets(S); crowdOn(S, T, 'idle', null, [-125, -14]);
    goat(S, -124.5, -17.5, 0.2, 'grumpy', 'flat', { head: [0.1, 0, 0] });
    flashIn(fx, t, 0.15, 0.3);
    cam(C, T, u, [-112, 16, 9], [-119, 8.0, 0], [-134, 6, -24], [-127, 4.2, -17.5], 46, 0.01, easeOut);
  });
  // "Turnip" / l07 "Three legs.": Turnip hops across his yard: three legs, a big happy bounce
  t_.thirty7 = wt('l07', 'thirty'); t_.he7 = wt('l07', 'he');
  add(t_.turnip6 - 0.05, 'town', DAY, (T, t, u, S, C) => {
    day(S, -124, -22, 0.6);
    noPets(S);
    const x = -131 + t * 3.6;
    goat(S, x, -25, E_ - 0.15, t < 0.5 ? 'grumpy' : 'happy', t < 0.5 ? 'flat' : 'grin', { hop: hopPh(T, 2.0), hopH: 0.9, wag: T * 16, ears: 0.5 });
    cam(C, T, u, [x + 1.5, 3.0, -15.6], [x + 2.4, 3.0, -16.0], [x - 0.3, 2.6, -25], null, 44, 0.012);
  });
  // "Thirty years behind the fire station fence.": outside the fence: the BEWARE OF GOAT sign, the fire station, Turnip
  // peeking over the top; the little pile of carrot tops at the foot of the fence by the gap
  add(t_.thirty7 - 0.05, 'town', DAY, (T, t, u, S, C) => {
    day(S, -126, -16, 0.6);
    noPets(S); crowdOn(S, T, 'idle', null, [-124, -14], { keep: (p) => p.z > -12 || p.x > -100 });
    goat(S, -121.0, -16.3, 0.05, gblink(T, 'grumpy'), 'flat', { head: [-0.1, Math.sin(T * 0.8) * 0.15, 0], rear: 0.2 });
    cam(C, T, u, [-113.6, 2.2, -5.4], [-114.8, 2.6, -6.2], [-118.8, 2.4, -14.0], [-119.4, 2.7, -14.0], 46, 0.01, sm);
  });
  // "He has eaten four mailboxes,": along his collection: four bitten, dented mailboxes
  t_.mayors7 = wt('l07', 'the', 1); t_.and7 = wt('l07', 'and');
  add(t_.he7 - 0.05, 'town', DAY, (T, t, u, S, C) => {
    day(S, -128, -28, 0.4);
    noPets(S);
    cam(C, T, u, [-139.2, 4.6, -26.2], [-138.0, 4.4, -25.6], [-130.5, 3.4, -30.4], [-129.5, 3.4, -30.4], 44, 0.01);
  });
  pop(wt('l07', 'four'), t_.mayors7 - 0.05, '×4', { size: 110, y: 0.3, rot: -0.08 });
  // "the mayor's hat,": the top hat, a big bite out of it
  add(t_.mayors7 - 0.05, 'town', DAY, (T, t, u, S, C) => {
    day(S, -124, -28, 0.4);
    noPets(S);
    cam(C, T, u, [-122.2, 5.6, -24.6], [-122.5, 5.3, -25.6], [-123.6, 4.6, -30.4], null, 40, 0.01);
  });
  // "and one trumpet.": the bent trumpet on its stump, Turnip beside it, chewing, pleased with himself
  add(t_.and7 - 0.05, 'town', DAY, (T, t, u, S, C) => {
    day(S, -120, -28, 0.4);
    noPets(S);
    goat(S, -123.4, -28.2, 0.5, 'chew', chewM(T), { chew: T * 9, head: [0.15, 0.2, 0] });
    cam(C, T, u, [-117.0, 4.2, -21.0], [-117.6, 4.0, -21.8], [-122.0, 2.9, -28.4], null, 48, 0.01);
  });
  // l08 "Every year Turnip picks one kid.": a memory: Turnip hops up to a kid in a birthday sash, hopeful
  t_.and8 = wt('l08', 'and'); t_.runs8 = wt('l08', 'runs');
  add(ls('l08'), 'town', MEM, (T, t, u, S, C) => {
    day(S, -100, 0, 0.6);
    crowdOn(S, T, 'cheer', null, [-100, 0]); petsOn(S, T, { look: [-100, 0] });
    const k = clamp(t / 1.7);
    S.put(S.kidA, -97, -1.0, W_ + 0.6 * sm((t - 1.2) / 0.4), walkP(T, 6, 0.4), t < 1.3 ? 'hugeGrin' : 'shock', R);
    goat(S, -107 + 5.5 * easeOut(k), -2.0, E_, 'hopeful', 'grin', { hop: k < 1 ? hopPh(T, 2.2) : null, hopH: 0.8, wag: T * 20, ears: 0.8 });
    cam(C, T, u, [-110, 3.0, 7.5], [-107.5, 3.2, 6.6], [-103, 2.8, -1.5], [-101, 2.9, -1.5], 44, 0.01);
  });
  pop(ls('l08') + 0.15, t_.and8 - 0.1, '1998', { pill: true, size: 64, y: 0.24 });
  // "And every year, that kid": the kids run for it
  add(t_.and8 - 0.04, 'town', MEM, (T, t, u, S, C) => {
    day(S, -95, 0, 0.6);
    crowdOn(S, T, 'laugh', null, [-95, 0]); petsOn(S, T, { look: [-95, 0] });
    S.put(S.kidB, -96 + t * 11, -0.5, E_ + 0.35, runP(T, 17, 1.1, { armL: [-2.7, 0, -0.4], armR: [-2.7, 0, 0.4], head: [0, 0.7, 0] }), 'scream', R);
    S.put(S.kidC, -99 + t * 10.5, -3.6, E_ + 0.2, runP(T + 0.3, 17, 1.1, { armL: [-2.7, 0, -0.4], armR: [-2.7, 0, 0.4], head: [0, 0.5, 0] }), 'panic', R);
    goat(S, -102 + t * 2, -2.2, E_, 'hopeful', 'o', { hop: hopPh(T, 2.0), hopH: 0.7, ears: 0.6 });
    cam(C, T, u, [-84.0, 3.4, 6.5], [-83.0, 3.6, 6.8], [-95, 2.8, -2.0], [-92, 2.8, -2.0], 50, 0.025);
  });
  pop(t_.and8, wt('l08', 'kid', 1) - 0.02, '2012', { pill: true, size: 64, y: 0.24 });
  pop(wt('l08', 'kid', 1), t_.runs8 + 0.05, '2025', { pill: true, size: 64, y: 0.24 });
  // "runs.": Turnip, behind his fence, sad. Held.
  add(t_.runs8 - 0.3, 'town', SAD, (T, t, u, S, C) => {
    day(S, -124, -16, 0.4);
    noPets(S);
    goat(S, -124.4, -16.4, 0.12, 'sad', 'frown', { head: [0.12, 0, 0.12], ears: -0.9, rear: 0.15 });
    goatCam(C, T, u, S, { d0: 5.4, d1: 4.6, side: 0.1, dy: 0.15, ly: -0.15, fov: 40 });
  });

  // ======================= MY BIRTHDAY =======================
  // l09 "But today was my eighth birthday, and I had a plan.": my bedroom: balloons, the banner, me in my sash
  t_.plan9 = wt('l09', 'plan'); t_.wanted9 = wt('l09', 'wanted');
  add(ls('l09'), 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.lightRoom('bed');
    const jump = Math.abs(Math.sin(T * 6)) * 0.9;
    S.put(S.me, BED[0] + 1, BED[1] + 1.5, 0.1, { ...UP, legL: [-0.3 * jump, 0, 0], legR: [-0.3 * jump, 0, 0] }, 'hugeGrin', jump);
    cam(C, T, u, [BED[0] + 3, 9.5, BED[1] + 24], [BED[0] + 2, 7.2, BED[1] + 17], [BED[0], 6.4, BED[1] - 3], [BED[0] + 1, 5.4, BED[1]], 44, 0.01, sm);
  });
  // "a plan": my plan face
  add(t_.plan9 - 0.45, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.lightRoom('bed');
    const c = S.put(S.me, BED[0] + 1, BED[1] + 1.5, 0.1, { armL: [-0.6, 0, 0.3], armR: [-1.7, 0, -0.2], head: [0, 0, 0.12] }, 'smirk', 0);
    faceCam(C, T, u, c, { d0: 5.8, d1: 4.8, side: 0.2, dy: 0.1, ly: 0.0, fov: 40 });
  });
  // "I wanted Marshmallow, the fluffiest puppy in town.": the poster on the wall, the dream bubble over my head
  add(t_.wanted9 - 0.05, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.lightRoom('bed');
    const c = S.put(S.me, BED[0] - 0.6, BED[1] - 6.6, 0.25, { armL: [-0.4, 0, 0.45], armR: [-0.4, 0, -0.45], head: [-0.2, 0, 0] }, cblink(T, 'starry'), 0);
    // the dream bubble up by the poster
    S.bubble.visible = true;
    const bk = easeOut(clamp((T - wt('l09', 'marshmallow')) / 0.35));
    S.bubble.position.set(BED[0] - 3.8, 10.4, BED[1] - 7.4); S.bubble.scale.setScalar((0.2 + 0.8 * bk) * 0.55);
    S.bubble.lookAt(BED[0] + 3, 7.2, BED[1] + 14);
    S.dots.forEach((d, k) => d.position.set(1.4 + k * 0.9, -4.6 - k * 0.9, 0));
    S.dreamDog.root.scale.setScalar(0.95); S.dreamDog.root.position.set(0, -2.2, 0.6); S.dreamDog.root.rotation.set(0, 0.5 + Math.sin(T * 2) * 0.2, 0); S.dreamDog.pose({ wag: T * 18, jump: Math.abs(Math.sin(T * 5)) * 0.4 }); S.dreamDog.setFace('love');
    S.heart([BED[0] - 3.8 + Math.sin(T * 3) * 0.6, 12.2 + (T % 1), BED[1] - 7.0], 1.2, 0.8 * bk, 0);
    cam(C, T, u, [BED[0] + 3.6, 6.8, BED[1] + 9.5], [BED[0] + 2.6, 7.0, BED[1] + 7.6], [BED[0] - 1.6, 6.8, BED[1] - 7.5], null, 44, 0.01);
  });
  // l10 "So I filled my pockets with forty-seven dog biscuits.": biscuits from the box into my hoodie pocket, the count goes up
  t_.fortyseven = wt('l10', 'forty-seven');
  const biscStream = (S, T, t0, n, from, to) => {
    const pts = [];
    for (let k = 0; k < n; k++) {
      const tk = t0 + k * 0.032, a = (T - tk) / 0.38;
      if (a < 0 || a > 1) continue;
      const s = S.biscSeed ? S.biscSeed[k] : [0.5, 0.5, 0.5, 0.5, 0.5];
      pts.push([lerp(from[0], to[0], a) + (k % 3 - 1) * 0.2, lerp(from[1], to[1], a) + Math.sin(a * Math.PI) * 1.6, lerp(from[2], to[2], a), a * 8 + k, a * 5, k]);
    }
    S.biscuits(pts.length ? pts : null);
  };
  add(ls('l10'), 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.lightRoom('bed');
    const c = S.put(S.me, BED[0] - 4.2, BED[1] + 4.6, 0.3, { armR: [-2.6 + Math.sin(T * 14) * 0.3, 0, 0.3], armL: [-0.9, 0, 0.5], head: [0.1, -0.3, 0] }, T < t_.fortyseven ? 'determined' : 'hugeGrin', 0);
    const pocket = chest(c, 0.7, 1.4);
    biscStream(S, T, ls('l10') + 0.15, 47, [BED[0] - 8.0, 4.4, BED[1] + 2.6], pocket);
    cam(C, T, u, [BED[0] - 1.6, 5.6, BED[1] + 14.5], [BED[0] - 2.4, 5.2, BED[1] + 13.0], [BED[0] - 5.6, 3.9, BED[1] + 3.6], null, 44, 0.01);
  }, { hud: (T) => { const n = Math.min(47, Math.max(0, Math.floor((T - ls('l10') - 0.15) / 0.032 / 1.0 * 0.4 + 0) )); const k = Math.min(47, Math.round(47 * clamp((T - ls('l10') - 0.3) / (t_.fortyseven + 0.4 - ls('l10') - 0.3)))); return { icon: '🦴', text: k, pop: k >= 47 ? T - (t_.fortyseven + 0.4) : null }; } });
  // lt0 "You smell like a doggy biscuit!": my little sister, sniffing me, giggling
  t_.you0 = wt('lt0', 'you');
  add(ls('lt0') - 0.02, 'home', HOME, (T, t, u, S, C) => {
    S.reset(); S.lightRoom('bed');
    S.put(S.me, BED[0] + 0.2, BED[1] + 1.0, 0.55, { armL: [-0.3, 0, 0.3], armR: [-0.3, 0, -0.3], head: [0.15, -0.5, 0] }, T < t_.you0 ? 'nervousGrin' : 'laugh', 0);
    const sniff = T < t_.you0 ? Math.sin(T * 18) * 0.06 : 0;
    const c = S.put(S.sis, BED[0] + 2.4, BED[1] + 1.6, -1.15, { lean: T < t_.you0 ? 0.32 : 0.05, head: [T < t_.you0 ? -0.15 + sniff : 0.0, 0.15, T < t_.you0 ? 0 : Math.sin(T * 10) * 0.08], armL: T < t_.you0 ? [-0.4, 0, 0.3] : [-0.7, 0, 0.55], armR: T < t_.you0 ? [-0.4, 0, -0.3] : [-0.7, 0, -0.55] }, T < t_.you0 ? cblink(T, 'kiss') : talk(T, 'lt0', 'laugh', 'hugeGrin'), 0);
    faceCam(C, T, u, c, { d0: 5.6, d1: 4.8, side: 0.85, dy: 0.6, ly: -0.3, fov: 44 });
  });
  // l11 "My dad leaves for work at six every morning": the kitchen at dawn, the clock on six, Dad at the door
  t_.before11 = wt('l11', 'before'); t_.but11 = wt('l11', 'but');
  add(ls('l11') - 0.06, 'home', HOMED, (T, t, u, S, C) => {
    S.reset(); S.lightRoom('kit');
    const k = clamp((t - 0.6) / 1.6);
    S.put(S.dad, KIT[0] + 3.6 + k * 3.0, KIT[1] - 4.5 - k * 3.2, N_ + 0.6, walkP(T, 5, 0.35 * (k > 0 && k < 1 ? 1 : 0), { head: [0, -0.3, 0] }), 'smile', 0);
    cam(C, T, u, [KIT[0] + 1.6, 11.0, KIT[1] - 4.5], [KIT[0] + 2.5, 7.4, KIT[1] + 6.5], [KIT[0] + 1.5, 10.6, KIT[1] - 10.6], [KIT[0] + 5.0, 4.6, KIT[1] - 7.0], 44, 0.008, sm);
  });
  // "before I'm even awake.": me fast asleep (still in my sash: I slept in it)
  add(t_.before11 - 0.05, 'home', HOMED, (T, t, u, S, C) => {
    S.reset(); S.lightRoom('bedDawn');
    const c = S.put(S.me, BED[0] - 9.5, 3.15, BED[1] - 4.2, { armL: [0, 0, 0.1], armR: [0, 0, -0.1] }, 'sleep', 0);
    c.root.position.set(BED[0] - 9.5, 3.1, BED[1] - 3.6); c.root.rotation.set(-Math.PI / 2, 0, 0);
    S.cover.visible = true;
    cam(C, T, u, [BED[0] - 6.0, 8.6, BED[1] + 2.0], [BED[0] - 6.6, 7.8, BED[1] + 0.6], [BED[0] - 9.6, 3.2, BED[1] - 7.2], null, 42, 0.006);
  });
  pop(t_.before11 + 0.2, t_.but11 - 0.05, 'Zzz', { size: 90, x: 0.66, y: 0.34, rot: -0.1, color: '#bfe3ff' });
  // "But today he promised he'd be at the finish line.": Dad at the door, kneeling to me, a promise
  add(t_.but11 - 0.05, 'home', HOMED, (T, t, u, S, C) => {
    S.reset(); S.lightRoom('kit');
    const d = S.put(S.dad, KIT[0] + 6.4, KIT[1] - 5.2, -0.55, { sit: false, lean: 0.25, armR: [-1.4, 0, -0.25], head: [0.15, 0, 0] }, talk(T, 'l11', 'softTalk', 'smile') === 'softTalk' ? 'smile' : 'smile', 0);
    S.put(S.me, KIT[0] + 3.6, KIT[1] - 2.8, 2.2, { armL: [-1.3, 0, 0.2], head: [-0.25, 0, 0] }, cblink(T, 'starry'), 0);
    cam(C, T, u, [KIT[0] + 2.2, 5.1, KIT[1] + 3.0], [KIT[0] + 2.5, 5.0, KIT[1] + 2.0], [KIT[0] + 5.6, 4.6, KIT[1] - 5.0], null, 42, 0.008);
  });
  // dd0 "Wouldn't miss it, champ.": Dad's face (straw in his hair, the carrot in his pocket: just there)
  add(ls('dd0') - 0.03, 'home', HOMED, (T, t, u, S, C) => {
    S.reset(); S.lightRoom('kit');
    const w = T > wt('dd0', 'champ') - 0.05;
    const c = S.put(S.dad, KIT[0] + 6.4, KIT[1] - 5.2, -0.55, { lean: 0.22, armR: [-1.5, 0, -0.3], head: [0.1, 0.1, w ? 0.12 : 0] }, w ? 'wink' : talk(T, 'dd0', 'softTalk', 'smile'), 0);
    const h = headOf(c);
    cam(C, T, u, [h[0] - 3.4, h[1] - 0.6, h[2] + 4.6], [h[0] - 2.9, h[1] - 0.6, h[2] + 3.9], [h[0], h[1] - 0.9, h[2]], null, 42, 0.006);
  });

  // ======================= THE PARADE =======================
  // l12 "The drums started.": the drummers marching, sticks flying
  t_.whole12 = wt('l12', 'the', 1); t_.and12 = wt('l12', 'and'); t_.she12 = wt('l12', 'she'); t_.she12b = wt('l12', 'she', 1);
  const drumHits = (T) => Math.abs(Math.sin(T * 11));
  add(ls('l12'), 'town', BRIGHT, (T, t, u, S, C, fx) => {
    day(S, -125, 0, 0.5);
    crowdOn(S, T, 'cheer', null, [-125, 0]); petsOn(S, T, { look: [-125, 0] });
    const x = -127 + t * 1.6;
    for (const [d, dz, ph] of [[S.drum1, -1.6, 0], [S.drum2, 1.6, 0.5]]) {
      const h = drumHits(T + ph);
      S.put(d, x, dz, E_, walkP(T, 7, 0.4, { armL: [-1.2 - h * 0.5, 0, 0.35], armR: [-1.2 - (1 - h) * 0.5, 0, -0.35] }), 'happy', R);
    }
    flashIn(fx, T - wt('l12', 'drums'), 0.12, 0.3);
    cam(C, T, u, [x + 7.5, 4.4, -5.0], [x + 6.0, 4.4, -4.2], [x, 3.6, -0.6], null, 44, 0.02 + shakeAt(T, [wt('l12', 'drums')], 0.08));
  });
  // "The whole town lined Main Street.": a high crane over the parade
  add(t_.whole12 - 0.05, 'town', BRIGHT, (T, t, u, S, C) => {
    day(S, -110, 0, 1.4);
    crowdOn(S, T, 'cheer', null, [-110, 0]); petsOn(S, T, { look: [-110, 0] });
    S.put(S.me, -112 + t * 1.2, -2.6, E_, walkP(T), 'hugeGrin', R);
    for (const [d, dz] of [[S.drum1, -1.6], [S.drum2, 1.6]]) S.put(d, -122 + t * 1.2, dz, E_, walkP(T, 7, 0.4), 'happy', R);
    cam(C, T, u, [-96, 15, 7], [-99, 26, 13], [-114, 2, -4], [-112, 3, -4], 46, 0.01, sm);
  });
  // "And Marshmallow saw me.": Marshmallow on the sidewalk, ears up, eyes on me
  const meParade = (T) => -110 + (T - t_.whole12) * 1.1;
  add(t_.and12 - 0.05, 'town', BRIGHT, (T, t, u, S, C) => {
    day(S, MARSH_AT[0], MARSH_AT[1], 0.4);
    crowdOn(S, T, 'cheer', null, [meParade(T), 0]); petsOn(S, T, { look: [meParade(T), 0] });
    const saw = T > wt('l12', 'saw');
    const m = marsh(S, MARSH_AT[0], MARSH_AT[1], -0.55 + (saw ? 0 : 0.4), saw ? 'love' : 'neutral', { sit: true, ears: saw ? 1 : 0.4, head: [saw ? -0.15 : 0, 0, saw ? 0.15 : 0], tilt: saw ? 0.15 : 0, wag: T * (saw ? 18 : 4) });
    cam(C, T, u, [MARSH_AT[0] - 4.8, 2.8, MARSH_AT[1] + 6.8], [MARSH_AT[0] - 4.0, 2.6, MARSH_AT[1] + 5.8], [MARSH_AT[0] - 0.3, 2.1, MARSH_AT[1]], null, 40, 0.008);
  });
  // "She wagged her tail.": over Marshmallow's shoulder to me in the parade, the tail a blur
  add(t_.she12 - 0.03, 'town', BRIGHT, (T, t, u, S, C) => {
    day(S, -104, -4, 0.4);
    crowdOn(S, T, 'cheer', null, [-104, 0], { keep: (p) => !(p.z < 0 && Math.abs(p.x - MARSH_AT[0] - 2) < 3.5) }); petsOn(S, T, { look: [-104, 0] });
    marsh(S, MARSH_AT[0], MARSH_AT[1], -0.6, 'love', { sit: false, ears: 1, wag: T * 30, head: [-0.1, 0, 0.1] });
    const c = S.put(S.me, -105.2, -2.8, 2.45, { armL: [-0.5, 0, 0.6], armR: [-0.5, 0, -0.6] }, cblink(T, 'starry'), R);
    cam(C, T, u, [-100.5, 3.9, -11.6], [-100.7, 3.7, -11.1], [-104.8, 2.8, -3.0], null, 42, 0.008);
  });
  // "She started running.": Marshmallow running at me (at the camera), me with my arms open
  const marshRun = (T) => { const k = clamp((T - wt('l12', 'started')) / 1.6); return [lerp(MARSH_AT[0], -103.6, k), lerp(MARSH_AT[1], -4.4, k), k]; };
  add(t_.she12b - 0.03, 'town', BRIGHT, (T, t, u, S, C) => {
    day(S, -104, -4, 0.4);
    crowdOn(S, T, 'cheer', null, [-104, 0]); petsOn(S, T, { look: [-104, 0] });
    const [mx, mz, k] = marshRun(T);
    marsh(S, mx, mz, -0.65, 'love', { walk: T * 16, run: k > 0 && k < 1, ears: 1, wag: T * 26 }, k > 0.3 ? R : WALK);
    cam(C, T, u, [-106.9, 3.4, -0.4], [-106.6, 3.2, -0.9], [mx, 1.6, mz], null, 46, 0.012);
  });
  // l13 "And then the": my happiest face, arms wide (the music stops dead)
  t_.fire13 = wt('l13', 'fire'); t_.crash = wt('l13', 'crash');
  add(ls('l13') - 0.03, 'town', BRIGHT, (T, t, u, S, C) => {
    day(S, -104, -4, 0.4);
    crowdOn(S, T, 'cheer', null, [-104, 0]); petsOn(S, T, { look: [-104, 0] });
    const c = S.put(S.me, -105.2, -2.8, 2.45, { armL: [-1.6, 0, -0.9], armR: [-1.6, 0, 0.9] }, 'hugeGrin', R);
    faceCam(C, T, u, c, { d0: 6.0, d1: 4.8, side: 0.15, dy: 0.0, ly: -0.1, fov: 40 });
  });
  // "fire station fence went": a slow push on the fence, the sign wobbles, a plank jumps
  add(t_.fire13 - 0.2, 'town', TENSE, (T, t, u, S, C) => {
    day(S, -126, -14, 0.5);
    noPets(S); crowdOn(S, T, 'gasp', null, [-125.5, -14.2]);
    const thump = hit(T, [t_.fire13 + 0.3, t_.fire13 + 0.75, t_.fire13 + 1.1], 0.12);
    S.beware.rotation.z = 0.08 + (thump ? Math.sin(T * 60) * 0.12 : 0);
    S.breakPlanks.forEach((b, i) => { if (!b.rail) b.m.position.z = b.p0.z + (thump && i % 3 === 1 ? 0.35 : 0); });
    cam(C, T, u, [-121.5, 3.4, -2.0], [-122.6, 3.4, -6.4], [-125.5, 2.6, -14.2], null, 42, 0.008 + (thump ? 0.06 : 0));
  });
  // "crash": the planks fly, Turnip bursts out through the dust
  const burst = (T) => { const k = clamp((T - t_.crash) / 0.9); return [lerp(-125.5, -122.4, k), lerp(-17.0, -8.6, easeOut(k))]; };
  add(t_.crash - 0.04, 'town', TENSE, (T, t, u, S, C, fx) => {
    day(S, -126, -12, 0.5);
    noPets(S); crowdOn(S, T, 'gasp', 'shock', [-125.5, -14.2]);
    S.fence(T - t_.crash);
    const [gx, gz] = burst(T);
    goat(S, gx, gz, 0.35, 'determined', 'grin', { hop: Math.PI * 0.5 + (T - t_.crash) * 3, hopH: 1.4, ears: 0.9, wag: T * 20 });
    for (let i = 0; i < 4; i++) dust(S, i, [-125.5 + (i - 1.5) * 2.2, 1.2, -14 + i * 0.3], t_.crash + i * 0.05, T, 4.5);
    flashIn(fx, T - t_.crash, 0.16, 0.6);
    cam(C, T, u, [-120.4, 2.8, -2.0], [-120.8, 3.0, -1.4], [-125.0, 3.2, -12.0], null, 46, 0.02 + shakeAt(T, [t_.crash], 0.45, 0.5));
  });
  // l14 "Turnip!": he lands on the sidewalk, a close shot, dust
  t_.hop14 = wt('l14', 'hopping'); t_.me14 = wt('l14', 'me');
  const approach = (T) => { const k = clamp((T - 73.4) / 8.2); return [lerp(-122.4, -107.4, k), lerp(-8.6, -3.6, k)]; };
  add(ls('l14') - 0.02, 'town', TENSE, (T, t, u, S, C) => {
    day(S, -120, -8, 0.4);
    noPets(S); crowdOn(S, T, 'gasp', 'shock', [-122, -8]);
    S.fence(5);
    const [gx, gz] = approach(T);
    const g = goat(S, gx, gz, 0.95, 'determined', 'grin', { head: [0.1, -0.2, 0.15], ears: 1, wag: T * 20, hop: t > 0.45 ? hopPh(T, 1.6) : null, hopH: 0.6 });
    dust(S, 0, [gx, 0.8, gz], ls('l14') - 0.1, T, 4);
    goatCam(C, T, u, S, { d0: 5.2, d1: 4.4, side: 0.2, dy: 0.1, ly: -0.25, fov: 40, shake: 0.02 + shakeAt(T, [ls('l14')], 0.15) });
  });
  // "Hopping straight at": low, Turnip hopping at the camera
  add(t_.hop14 - 0.04, 'town', TENSE, (T, t, u, S, C) => {
    day(S, -112, -5, 0.4);
    noPets(S); crowdOn(S, T, 'gasp', 'shock', [-112, -5]);
    S.fence(5);
    const [gx, gz] = approach(T);
    goat(S, gx, gz, 1.25, 'determined', T % 0.6 < 0.3 ? 'grin' : 'tongue', { hop: hopPh(T, 1.6), hopH: 1.1, ears: 1, wag: T * 20 });
    cam(C, T, u, [gx + 6.4, 1.3, gz + 2.8], [gx + 5.4, 1.4, gz + 2.4], [gx, 2.6, gz], null, 44, 0.03);
  });
  // "me!": my terrified face
  add(t_.me14 - 0.25, 'town', TENSE, (T, t, u, S, C) => {
    day(S, -106, -3, 0.4);
    noPets(S); crowdOn(S, T, 'gasp', 'shock', [-106, -3]);
    const c = S.put(S.me, -105.2, -2.8, -2.05, { armL: [-2.5, 0, -0.95], armR: [-2.5, 0, 0.95], head: [-0.1, 0, 0] }, 'scream', R);
    faceCam(C, T, u, c, { d0: 5.2, d1: 4.2, side: 0.35, dy: 0.1, ly: 0, fov: 42, shake: 0.04, e: easeOut });
  });
  // my1 "Not again!": the mayor clutching his top hat with both hands
  add(ls('my1') - 0.03, 'town', BRIGHT, (T, t, u, S, C) => {
    day(S, -96, -10, 0.4);
    petsOn(S, T, { look: [-118, -6] }); crowdOn(S, T, 'gasp', 'shock', [-118, -6]);
    const c = S.put(S.mayor, -96, -8.6, -0.7, { armL: [-3.0, 0, -0.75], armR: [-3.0, 0, 0.75], head: [-0.05, 0, Math.sin(T * 12) * 0.05] }, talk(T, 'my1', 'scream', 'panic'), WALK);
    faceCam(C, T, u, c, { d0: 7.2, d1: 6.2, side: 0.15, dy: 0.3, ly: 0.2, fov: 42, shake: 0.02 });
  });
  // l15 "Marshmallow ran.": she skids round and bolts
  t_.every15 = wt('l15', 'every'); t_.so15 = wt('l15', 'so'); t_.for15 = wt('l15', 'for'); t_.i15 = wt('l15', 'i', 1);
  add(ls('l15') - 0.03, 'town', BRIGHT, (T, t, u, S, C) => {
    day(S, -103, -5, 0.4);
    noPets(S); crowdOn(S, T, 'gasp', 'shock', [-110, -5]);
    const k = clamp((t - 0.2) / 0.5);
    const mx = -103.6 + easeIn(k) * 6, mz = -4.4 + easeIn(k) * 1.5;
    marsh(S, mx, mz, lerp(-0.65, E_ + 0.2, sm(t / 0.25)), 'shock', { walk: T * 18, run: k > 0, ears: 0, earsBack: 1, wag: 0 }, R);
    cam(C, T, u, [-95.6, 2.2, -1.0], [-95.0, 2.0, -1.5], [mx, 1.5, mz], null, 44, 0.02);
  });
  // "Every pet ran.": up wide: every pet on the street scattering, the town ducking
  add(t_.every15 - 0.04, 'town', BRIGHT, (T, t, u, S, C) => {
    day(S, -110, -4, 1.2);
    S.fence(5);
    crowdOn(S, T, 'gasp', 'shock', [-112, -4]);
    petsOn(S, T, { mode: 'run', from: [-112, -4], t0: t_.every15 - 0.3, speed: 16 });
    const [gx, gz] = approach(T);
    goat(S, gx, gz, 1.25, 'determined', 'grin', { hop: hopPh(T, 1.6), hopH: 0.9, ears: 1 });
    S.put(S.me, -105.2, -2.8, -2.05, { armL: [-2.2, 0, 0.5], armR: [-2.2, 0, -0.5] }, 'scream', R);
    cam(C, T, u, [-98, 12, 13], [-100, 16, 16], [-110, 1, -4], null, 50, 0.01);
  });
  // "So I did what every kid in this town has done": over Turnip's horns to my face, pushing in
  add(t_.so15 - 0.04, 'town', TENSE, (T, t, u, S, C) => {
    day(S, -106, -3, 0.4);
    noPets(S); crowdOn(S, T, 'gasp', 'shock', [-106, -3]);
    S.fence(5);
    const [gx, gz] = approach(T);
    goat(S, gx, gz, 1.25, 'hopeful', 'grin', { hop: hopPh(T, 1.5), hopH: 0.6, ears: 1, wag: T * 16 });
    const c = S.put(S.me, -105.2, -2.8, -1.95, { armL: [-1.0, 0, 0.5], armR: [-1.0, 0, -0.5], head: [0, 0, 0] }, T < 79.6 ? 'worried' : 'nervous', R);
    const h = headOf(c);
    cam(C, T, u, [gx - 2.4, 6.8, gz - 1.0], [gx - 1.7, 6.5, gz - 0.7], [h[0], h[1] - 0.3, h[2]], null, 40, 0.01);
  });
  // "for thirty years.": Turnip's big hopeful eyes (he only wants to say hello)
  add(t_.for15 - 0.04, 'town', DAY, (T, t, u, S, C) => {
    day(S, -108, -4, 0.4);
    noPets(S); crowdOn(S, T, 'gasp', 'shock', [-108, -4]);
    S.fence(5);
    const [gx, gz] = approach(T);
    goat(S, gx, gz, 1.25, 'hopeful', 'smile', { ears: 0.8, wag: T * 16, head: [-0.1, 0, Math.sin(T * 2) * 0.06] });
    goatCam(C, T, u, S, { d0: 5.0, d1: 4.2, side: 0.0, dy: 0.05, ly: -0.25, fov: 40 });
  });
  // "I ran.": I spin round and run for it
  add(t_.i15 - 0.04, 'town', BRIGHT, (T, t, u, S, C, fx) => {
    day(S, -100, -3, 0.5);
    noPets(S); crowdOn(S, T, 'gasp', 'shock', [-100, -3]);
    S.fence(5);
    const k = clamp((t - 0.12) / 0.2);
    const x = -105.2 + Math.max(0, t - 0.2) * 12;
    S.put(S.me, x, -2.8, lerp(-1.95, E_, k), runP(T, 18, 1.2, { armL: [-2.6, 0, -0.4], armR: [-2.6, 0, 0.4], head: [0, -0.4, 0] }), 'scream', R);
    dust(S, 0, [-105.2, 0.8, -2.8], T - t + 0.2, T, 2.6);
    goat(S, -107.0 + t * 3, -3.5, E_, 'hopeful', 'o', { hop: hopPh(T, 1.6), hopH: 0.8, ears: 1 });
    cam(C, T, u, [-98.5, 2.8, 6.5], [-96, 3.0, 6.5], [-104, 2.8, -2.6], [-99, 2.8, -2.6], 46, 0.02);
  });

  // ======================= THE CHASE =======================
  // l16 "Through the bakery.": me running past the bakery's cake table, Turnip behind, the baker in the doorway
  t_.he16 = wt('l16', 'he'); t_.around16 = wt('l16', 'around'); t_.past16 = wt('l16', 'past');
  add(ls('l16') - 0.03, 'town', BRIGHT, (T, t, u, S, C) => {
    day(S, CAKE[0], -8, 0.6);
    noPets(S); crowdOn(S, T, 'gasp', 'shock', [CAKE[0], -6], { keep: (p) => !(p.z < 0 && Math.abs(p.x - CAKE[0]) < 6) });
    const x = CAKE[0] - 6 + t * 10;
    S.put(S.me, x, -9.2, E_ + 0.15, runP(T, 18, 1.2, { armL: [-2.6, 0, -0.4], armR: [-2.6, 0, 0.4], head: [0, -0.6, 0] }), 'scream', WALK);
    goat(S, x - 6.5, -9.0, E_ - 0.25, 'determined', 'grin', { hop: hopPh(T, 2.4), hopH: 1.0, ears: 1 });
    S.put(S.baker, BAKERY_DOOR[0], BAKERY_DOOR[1], 0.2, { armL: [-1.8, 0, 0.6], armR: [-1.8, 0, -0.6] }, 'gasp', 0);
    cam(C, T, u, [CAKE[0] + 6, 3.6, -1.0], [CAKE[0] + 9, 3.6, -1.6], [x - 3, 3.0, -10.4], null, 46, 0.025);
  });
  // "He ate a wedding cake.": SPLAT. Turnip in the cream, chewing, very happy
  t_.cake16 = wt('l16', 'cake');
  add(t_.he16 - 0.04, 'town', BRIGHT, (T, t, u, S, C, fx) => {
    day(S, CAKE[0], -12, 0.4);
    noPets(S); crowdOn(S, T, 'laugh', null, [CAKE[0], -12], { keep: (p) => !(p.z < 0 && Math.abs(p.x - CAKE[0]) < 6) });
    const spl = T > wt('l16', 'wedding');
    S.cake.cake.visible = !spl; S.cake.splat.visible = spl;
    const k = clamp((T - t_.he16) / 0.4);
    goat(S, CAKE[0] - 2.8 + k * 1.6, CAKE[1] + 3.2 - k * 1.2, 2.6, spl ? 'chew' : 'determined', spl ? chewM(T) : 'open', { hop: k < 1 ? hopPh(T, 2.4) : null, hopH: 0.6, chew: spl ? T * 9 : null, head: [spl ? -0.3 : 0.2, 0, 0.1], neck: spl ? -0.2 : 0, wag: T * 18 });
    S.turnip.cream.visible = spl;
    S.put(S.baker, BAKERY_DOOR[0], BAKERY_DOOR[1], -0.4, { armL: [-3.0, 0, -0.8], armR: [-3.0, 0, 0.8] }, spl ? 'omg' : 'gasp', 0);
    flashIn(fx, T - wt('l16', 'wedding'), 0.14, 0.5);
    for (let i = 0; i < 3; i++) dust(S, i, [CAKE[0] + (i - 1) * 1.5, 3.6, CAKE[1] + 1], wt('l16', 'wedding') + i * 0.04, T, 3.0);
    cam(C, T, u, [CAKE[0] + 6.2, 6.6, CAKE[1] - 0.6], [CAKE[0] + 5.2, 6.1, CAKE[1] - 0.1], [CAKE[0] - 0.8, 3.4, CAKE[1] + 1.2], null, 48, 0.015 + shakeAt(T, [wt('l16', 'wedding')], 0.18));
  });
  // "Around the fountain.": from above: round and round the fountain
  add(t_.around16 - 0.04, 'town', BRIGHT, (T, t, u, S, C) => {
    day(S, 0, 0, 0.8);
    noPets(S); crowdOn(S, T, 'gasp', null, [0, 0]);
    const a = -2.2 + t * 2.2;
    S.put(S.me, Math.cos(a) * 9.5, Math.sin(a) * 9.5, Math.atan2(-Math.sin(a), Math.cos(a)), runP(T, 18, 1.2, { armL: [-2.6, 0, -0.4], armR: [-2.6, 0, 0.4] }), 'scream', PLAZA_Y);
    const ga = a - 0.75;
    goat(S, Math.cos(ga) * 9.5, Math.sin(ga) * 9.5, Math.atan2(-Math.sin(ga), Math.cos(ga)), 'determined', 'grin', { hop: hopPh(T, 2.4), hopH: 1.0, ears: 1 });
    S.turnip.cream.visible = true;
    cam(C, T, u, [6, 34, 18], [3, 32, 14], [0, 0, 0], null, 50, 0.01, ease, 0);
  });
  // "Past Mr. Ortiz.": we race past Mr. Ortiz and his parrot
  add(t_.past16 - 0.04, 'town', BRIGHT, (T, t, u, S, C) => {
    day(S, ORTIZ_AT[0], 4, 0.5);
    noPets(S); crowdOn(S, T, 'cheer', null, [ORTIZ_AT[0], 2]);
    S.put(S.ortiz, ORTIZ_AT[0], ORTIZ_AT[1], N_ - 0.3, { armL: [-2.6, 0, -0.3], armR: [-2.6, 0, 0.3] }, 'hugeGrin', WALK);
    S.parrot.set({ wings: 0.6 + Math.sin(T * 20) * 0.3, beak: 0.3, look: [-0.6, 0] });
    const x = ORTIZ_AT[0] - 10 + t * 11;
    S.put(S.me, x, 4.2, E_, runP(T, 18, 1.2, { armL: [-2.6, 0, -0.4], armR: [-2.6, 0, 0.4], head: [0, -0.6, 0] }), 'scream', R);
    goat(S, x - 6, 4.0, E_, 'determined', 'grin', { hop: hopPh(T, 2.4), hopH: 1.0, ears: 1 });
    S.turnip.cream.visible = true;
    cam(C, T, u, [ORTIZ_AT[0] + 5.5, 9.5, -2.5], [ORTIZ_AT[0] + 4.8, 9.0, -2.0], [ORTIZ_AT[0] - 1.5, 3.4, 6.5], [ORTIZ_AT[0] + 0.5, 3.6, 7.0], 46, 0.02);
  });
  // pr1 "Bravo! Bravo!": the parrot loses its mind, Mr. Ortiz clapping
  add(ls('pr1') - 0.02, 'town', BRIGHT, (T, t, u, S, C) => {
    day(S, ORTIZ_AT[0], ORTIZ_AT[1], 0.4);
    noPets(S); crowdOn(S, T, 'cheer', null, [ORTIZ_AT[0], 0]);
    const cl = Math.sin(T * 16);
    S.put(S.ortiz, ORTIZ_AT[0], ORTIZ_AT[1], N_ + 0.5, { armL: [-1.3, 0, 0.7 + cl * 0.2], armR: [-1.3, 0, -0.7 - cl * 0.2], head: [-0.1, -0.3, 0] }, 'laugh', WALK);
    S.parrot.set({ beak: 0.5 + 0.5 * Math.abs(Math.sin(T * 13)), wings: 0.6 + Math.sin(T * 24) * 0.35, head: [-0.3, -0.3, Math.sin(T * 9) * 0.2], hop: Math.abs(Math.sin(T * 9)) * 0.35, look: [-0.5, 0.3] });
    S.parrot.root.updateMatrixWorld(true); S.parrot.head.getWorldPosition(V); const h = [V.x, V.y, V.z];
    cam(C, T, u, [h[0] - 2.6, h[1] + 0.2, h[2] - 3.4], [h[0] - 1.8, h[1] + 0.1, h[2] - 3.0], [h[0] + 0.2, h[1] - 0.5, h[2]], null, 42, 0.02);
  });
  // l17 "The goose chased the mayor.": side by side, tracking
  t_.mayor17 = wt('l17', 'the', 1); t_.and17 = wt('l17', 'and');
  const lane = (T, x0, v = 10) => x0 + (T - ls('l17')) * v;
  add(ls('l17') - 0.03, 'town', BRIGHT, (T, t, u, S, C) => {
    day(S, 36, 0, 0.5);
    noPets(S); crowdOn(S, T, 'laugh', null, [lane(T, 30), 0]);
    const mx = lane(T, 30);
    S.put(S.mayor, mx, -2.4, E_, runP(T, 16, 1.1, { armL: [-2.8, 0, -0.7], armR: [-2.8, 0, 0.7], head: [0, -0.5, 0] }), 'panic', R);
    goose(S, mx - 3.8, -2.4, E_, 'angry', { run: T * 18, wings: 1, stretch: 0.9, honk: Math.abs(Math.sin(T * 8)) > 0.5 ? 1 : 0.1 }, R);
    cam(C, T, u, [mx + 9.5, 5.6, 6.9], [mx + 8.6, 5.4, 6.7], [mx - 1.6, 3.0, -2.4], null, 50, 0.03);
  });
  // "The mayor chased Turnip.": the mayor, furious now, after the goat who ate his hat
  add(t_.mayor17 - 0.03, 'town', BRIGHT, (T, t, u, S, C) => {
    day(S, 40, 0, 0.5);
    noPets(S); crowdOn(S, T, 'laugh', null, [lane(T, 34), 0]);
    const gx = lane(T, 36);
    goat(S, gx, -1.0, E_, 'determined', 'grin', { hop: hopPh(T, 2.4), hopH: 1.0, ears: 1 });
    S.turnip.cream.visible = true;
    const c = S.put(S.mayor, gx - 5.0, -0.6, E_, runP(T, 16, 1.1, { armL: [-1.6, 0, -0.2], armR: [-1.6, 0, 0.2], head: [0.05, 0, 0] }), 'furious', R);
    cam(C, T, u, [gx + 6.4, 3.6, 4.8], [gx + 5.8, 3.6, 4.4], [gx - 3.0, 3.0, -0.8], null, 46, 0.03);
  });
  // "And the whole town chased all of us.": wide, pulling back: me, Turnip, the mayor, the goose, then everybody
  add(t_.and17 - 0.03, 'town', BRIGHT, (T, t, u, S, C) => {
    day(S, 46, 0, 1.2);
    noPets(S); crowdOn(S, T, 'cheer', null, [lane(T, 40), 0], { keep: (p) => p.x > 52 || Math.abs(p.z) > 12 });
    const x = lane(T, 44);
    S.put(S.me, x, -1.6, E_, runP(T, 18, 1.2, { armL: [-2.6, 0, -0.4], armR: [-2.6, 0, 0.4], head: [0, -0.6, 0] }), 'scream', R);
    goat(S, x - 5.5, -1.2, E_, 'determined', 'grin', { hop: hopPh(T, 2.4), hopH: 1.0, ears: 1 }); S.turnip.cream.visible = true;
    S.put(S.mayor, x - 11, 1.0, E_, runP(T, 16, 1.1, { armL: [-1.6, 0, -0.2], armR: [-1.6, 0, 0.2] }), 'furious', R);
    goose(S, x - 15, 1.6, E_, 'angry', { run: T * 18, wings: 1, stretch: 0.9, honk: 0.5 }, R);
    S.runners.visible = true;
    S.runners.update(T, { mode: 'walk', walk: (p) => { const i = p.i; return [x - 20 - (i % 8) * 2.6 - Math.floor(i / 8) * 0.9, -5.5 + (i % 5) * 2.6 + Math.sin(i) * 0.6, E_]; }, faceMix: null });
    cam(C, T, u, [x + 9, 5.5, 6.5], [x + 15, 16, 12], [x - 2, 2.8, -0.4], [x - 9, 2, 0], 48, 0.015, sm);
  });

  // ======================= THE FINISH LINE =======================
  // l18 "I made it to the finish line.": I burst under the FINISH arch
  t_.looked18 = wt('l18', 'looked'); t_.dad18 = wt('l18', 'dad'); t_.he18 = wt('l18', 'he');
  add(ls('l18') - 0.03, 'town', BRIGHT, (T, t, u, S, C) => {
    day(S, FINISH_X, 0, 0.6);
    finishCrowd(S, T, 'cheer');
    const x = FINISH_X - 8 + t * 9;
    S.put(S.me, x, 0.6, E_, runP(T, 17, 1.1, { armL: [-2.6, 0, -0.4], armR: [-2.6, 0, 0.4] }), 'scream', R);
    cam(C, T, u, [FINISH_X + 12, 2.2, 4.4], [FINISH_X + 10.5, 2.4, 3.8], [x, 3.4, 0.5], null, 46, 0.02);
  });
  // "I looked for Dad.": my eyes along the crowd at the finish line. No Dad.
  add(t_.looked18 - 0.03, 'town', BRIGHT, (T, t, u, S, C) => {
    day(S, FINISH_X, 8, 0.6);
    finishCrowd(S, T, 'cheer');
    cam(C, T, u, [FINISH_X + 3, 4.6, -3.0], null, [FINISH_X - 6, 4.0, 11.5], [FINISH_X + 12, 4.0, 11.5], 42, 0.01);
  });
  // "He wasn't there.": my face. Held.
  add(t_.dad18 + 0.12, 'town', SAD, (T, t, u, S, C) => {
    day(S, FINISH_X + 4, 0, 0.4);
    finishCrowd(S, T, 'idle');
    const c = S.put(S.me, FINISH_X + 4.5, 0.6, 0.6, { armL: [-0.1, 0, 0.12], armR: [-0.1, 0, -0.12], head: [0.15, 0.2, 0.05] }, 'teary', R);
    faceCam(C, T, u, c, { d0: 5.0, d1: 4.3, side: -0.1, dy: 0.1, ly: -0.05, fov: 40 });
  });
  // l19 "I tripped.": down I go
  t_.forty19 = wt('l19', 'forty-seven'); t_.and19 = wt('l19', 'and'); t_.right19 = wt('l19', 'right');
  add(ls('l19') + 0.04, 'town', TENSE, (T, t, u, S, C) => {
    day(S, FM[0], FM[1], 0.5);
    finishCrowd(S, T, 'gasp', 'shock');
    const k = clamp(t / 0.35);
    const c = S.put(S.me, FM[0] - 2 + k * 2, FM[1], E_, { armL: [-2.8, 0, -0.4], armR: [-2.8, 0, 0.4], legL: [0.6 * k, 0, 0], legR: [-0.8 * k, 0, 0], lean: k * 1.0 }, 'scream', R - k * 0.6);
    cam(C, T, u, [FM[0] + 1.2, 1.4, FM[1] + 6.2], [FM[0] + 0.8, 1.3, FM[1] + 5.6], [FM[0], 2.0, FM[1]], null, 44, 0.02 + shakeAt(T, [ls('l19') + 0.32], 0.25));
  });
  // "Forty-seven biscuits went everywhere.": slow motion, biscuits in the air
  const biscFly = (S, T, t0) => {
    const pts = [];
    for (let k = 0; k < 47; k++) {
      const s = S.biscSeed[k], a = Math.max(0, T - t0) * 0.55;   // slow motion
      const vx = 1.5 + s[0] * 7, vz = (s[1] - 0.5) * 9, vy = 4 + s[2] * 7;
      let y = 2.2 + vy * a - 9.8 * a * a; let x = FM[0] + vx * a, z = FM[1] + vz * a;
      if (y < 0.12) { const ta = (vy + Math.sqrt(vy * vy + 4 * 9.8 * 2.08)) / 19.6; x = FM[0] + vx * ta; z = FM[1] + vz * ta; y = 0.12; }
      pts.push([x, y, z, s[3] * 6 + a * 8 * (y > 0.12 ? 1 : 0), s[4] * 6, a * 5 * (y > 0.12 ? 1 : 0)]);
    }
    S.biscuits(pts);
  };
  const biscGround = (S) => { const pts = []; for (let k = 0; k < 47; k++) { const s = S.biscSeed[k]; const vx = 1.5 + s[0] * 7, vz = (s[1] - 0.5) * 9, vy = 4 + s[2] * 7; const ta = (vy + Math.sqrt(vy * vy + 4 * 9.8 * 2.08)) / 19.6; pts.push([FM[0] - 4.5 + vx * ta * 0.8, 0.12, FM[1] + vz * ta * 0.8, Math.PI / 2 * 0 + 0, s[4] * 6, 0]); } S.biscuits(pts); };
  add(t_.forty19 - 0.04, 'town', BRIGHT, (T, t, u, S, C) => {
    day(S, FM[0], FM[1], 0.5);
    finishCrowd(S, T, 'gasp', 'shock');
    S.put(S.me, FM[0] - 0.6, FM[1], E_, { armL: [-2.8, 0, -0.4], armR: [-2.8, 0, 0.4], legL: [0.6, 0, 0], legR: [-0.8, 0, 0], lean: 1.25 }, 'scream', R - 0.9);
    biscFly(S, T, t_.forty19 - 0.04);
    cam(C, T, u, [FM[0] + 9, 2.2, FM[1] + 6.5], [FM[0] + 8.2, 2.6, FM[1] + 5.6], [FM[0] + 3, 3.0, FM[1]], null, 46, 0.01);
  });
  pop(t_.forty19 + 0.1, t_.and19 - 0.1, '🦴 ×47', { size: 96, y: 0.3, rot: 0.06 });
  // "And Turnip stood": from the ground, up at Turnip standing over me (curious, goofy)
  add(t_.and19 - 0.04, 'town', TENSE, (T, t, u, S, C) => {
    day(S, FM[0], FM[1], 0.4);
    finishCrowd(S, T, 'gasp', 'shock');
    biscGround(S);
    sitMe(S, 'scared');
    overMe(S, gblink(T, 'hopeful'), 'smile', { head: [0.3, 0.25, Math.sin(T * 1.5) * 0.12], ears: 0.6, wag: T * 8 });
    S.turnip.cream.visible = true;
    const gh = goatHead(S);
    cam(C, T, u, [gh[0] - 0.9, 0.55, gh[2] + 4.2], [gh[0] - 0.7, 0.55, gh[2] + 3.6], [gh[0] + 0.2, gh[1] - 0.2, gh[2]], null, 50, 0.01);
  });
  // "right over me.": my face, looking up, Turnip's head above me (the hook, again)
  add(t_.right19 - 0.2, 'town', TENSE, (T, t, u, S, C) => {
    day(S, FM[0], FM[1], 0.35);
    finishCrowd(S, T, 'gasp', 'shock');
    biscGround(S);
    const c = sitMe(S, 'scared', { head: [-0.15, -0.5, 0] });
    overMe(S, 'hopeful', 'smile', { ears: 0.6 });
    S.turnip.cream.visible = true;
    faceCam(C, T, u, c, { d0: 4.8, d1: 4.0, side: 0.3, dy: 0.4, ly: 0.4, fov: 42 });
  });
  // l20 "The whole town went quiet.": up and away: everybody frozen round us
  add(ls('l20') - 0.02, 'town', SAD, (T, t, u, S, C) => {
    day(S, FM[0], FM[1], 1.2);
    finishCrowd(S, T, 'gasp', 'stare');
    biscGround(S);
    sitMe(S, 'scared');
    overMe(S, 'hopeful', 'smile', { ears: 0.6 });
    S.turnip.cream.visible = true;
    cam(C, T, u, [FM[0] - 2, 10, FM[1] + 8], [FM[0] + 3, 22, FM[1] + 14], [FM[0] - 1, 2, FM[1]], null, 46, 0.006, sm);
  });
  // l21 "He didn't eat the biscuits.": he sniffs one. And looks at me instead.
  t_.he21 = wt('l21', 'he', 1); t_.and21 = wt('l21', 'and');
  add(ls('l21') - 0.02, 'town', DAY, (T, t, u, S, C) => {
    day(S, FM[0], FM[1], 0.35);
    finishCrowd(S, T, 'idle', 'stare');
    biscGround(S);
    sitMe(S, 'worried');
    const look = T > ls('l21') + 0.6;
    overMe(S, look ? 'up' : 'look', 'smile', { neck: look ? 0.4 : 1.05, head: look ? [0.2, 0.45, 0.1] : [0.45, 0.0, 0], ears: 0.4 });
    S.turnip.cream.visible = true;
    goatCam(C, T, u, S, { d0: 5.8, d1: 5.0, side: -0.7, dy: 0.5, ly: -0.6, fov: 44 });
  });
  // "He just lay down": he folds down beside me
  const LG = [FM[0] - 1.65, FM[1] + 0.5];
  const lieGoat = (S, k, eyes = 'gentle', p = {}) => goat(S, LG[0], LG[1], 0.1, eyes, 'smile', { lie: k, neck: 0.15 + 0.45 * k, head: [0, 0.15 * k, -0.35 * k], ears: -0.2, ...p });
  add(t_.he21 - 0.03, 'town', GOLD, (T, t, u, S, C) => {
    day(S, FM[0], FM[1], 0.35);
    finishCrowd(S, T, 'idle', 'stare');
    biscGround(S);
    sitMe(S, 'shock', { head: [-0.1, 0.4, 0] });
    lieGoat(S, sm(t / 0.9), 'gentle');
    S.turnip.cream.visible = true;
    cam(C, T, u, [FM[0] + 0.4, 4.4, FM[1] + 9.6], [FM[0] + 0.2, 4.0, FM[1] + 8.6], [FM[0] - 0.9, 2.1, FM[1] + 1.0], null, 46, 0.006);
  });
  // "and put his head on my knee.": soft light, close: his head on my knee, my face
  add(t_.and21 - 0.03, 'town', GOLD, (T, t, u, S, C) => {
    day(S, FM[0], FM[1], 0.35);
    finishCrowd(S, T, 'idle', 'sweet');
    biscGround(S);
    const c = sitMe(S, T < wt('l21', 'knee') ? 'shock' : 'teary', { head: [0.35, -0.3, 0], armL: [-0.75, 0, 0.25] });
    lieGoat(S, 1, T < wt('l21', 'knee') + 0.2 ? 'gentle' : 'sleep');
    noDollop(S);
    S.turnip.cream.visible = true;
    cam(C, T, u, [FM[0] - 0.4, 3.5, FM[1] + 8.2], [FM[0] - 0.5, 3.4, FM[1] + 7.3], [FM[0] - 0.8, 2.15, FM[1] + 1.2], null, 44, 0.005);
  });
  // l22 "He wasn't chasing me.": my face: I get it
  t_.he22 = wt('l22', 'he', 1);
  add(ls('l22') - 0.02, 'town', GOLD, (T, t, u, S, C) => {
    day(S, FM[0], FM[1], 0.35);
    finishCrowd(S, T, 'idle', 'sweet');
    biscGround(S);
    const c = sitMe(S, T < wt('l22', 'chasing') + 0.1 ? 'gasp' : 'teary', { head: [0.15, 0.0, 0] });
    lieGoat(S, 1, 'sleep');
    faceCam(C, T, u, c, { d0: 5.0, d1: 3.9, side: 0.35, dy: 0.3, ly: -0.1, fov: 40 });
  });
  // "He was following me.": the chase again, warm and slow: his happy hopeful face, a heart
  add(t_.he22 - 0.03, 'town', { ...GOLD, sepia: 0.22, vignette: 0.45 }, (T, t, u, S, C) => {
    day(S, 20, 0, 0.6);
    noPets(S); crowdOn(S, T, 'idle', null, [20, 0]);
    const x = 18 + t * 2.4;
    S.put(S.me, x + 6, 3.6, E_, runP(T * 0.35, 18, 1.2, { armL: [-2.6, 0, -0.4], armR: [-2.6, 0, 0.4] }), 'scream', R);
    goat(S, x, 3.2, E_, 'love', 'grin', { hop: hopPh(T * 0.35, 2.4), hopH: 1.0, ears: 1, wag: T * 8 });
    S.turnip.root.updateMatrixWorld(true); S.turnip.head.getWorldPosition(V);
    S.heart([V.x + 0.4, V.y + 1.6 + (t % 0.8), V.z], 1.6, 0.9, 0);
    cam(C, T, u, [x + 6.5, 3.8, 9.4], [x + 6.8, 3.8, 8.8], [x + 2.2, 3.0, 3.4], null, 46, 0.008);
  });

  // ======================= DAD =======================
  // l23 "Then somebody came running down Main Street.": far down the street, one runner coming our way
  t_.out23 = wt('l23', 'out'); t_.with23 = wt('l23', 'with');
  const dadX = (T) => FINISH_X - 70 + (T - ls('l23')) * 15;
  add(ls('l23') - 0.02, 'town', DAY, (T, t, u, S, C) => {
    day(S, FINISH_X - 30, 0, 1.2);
    crowdOn(S, T, 'stare', null, [dadX(T), 0], { keep: (p) => p.x > 0 }); noPets(S);
    S.put(S.dad, dadX(T), -0.5, E_, runP(T, 15, 1.1), 'tired', R);
    cam(C, T, u, [FINISH_X + 6, 3.6, 2.5], [FINISH_X + 4, 3.4, 2.0], [FINISH_X - 40, 3.0, -0.5], [FINISH_X - 30, 3.0, -0.5], 26, 0.008);
  });
  // "Out of breath.": Dad, running, puffing
  add(t_.out23 - 0.03, 'town', DAY, (T, t, u, S, C) => {
    day(S, FINISH_X - 20, 0, 0.5);
    crowdOn(S, T, 'stare', null, [dadX(T), 0], { keep: (p) => p.x > 0 }); noPets(S);
    const x = FINISH_X - 24 + t * 6;
    const c = S.put(S.dad, x, -0.5, E_, runP(T, 13, 0.9, { head: [0.1, 0, 0] }), Math.floor(T * 5) % 2 ? 'tiredTalk' : 'tired', R);
    cam(C, T, u, [x + 6.0, 4.6, 1.8], [x + 5.0, 4.6, 1.2], [x, 4.4, -0.5], null, 44, 0.02);
  });
  // "With straw in his hair.": up close: the straw
  add(t_.with23 - 0.03, 'town', DAY, (T, t, u, S, C) => {
    day(S, FINISH_X - 6, 0, 0.4);
    crowdOn(S, T, 'stare', null, [FINISH_X - 6, 0], { keep: (p) => p.x > 0 }); noPets(S);
    const k = clamp(t / 0.6);
    const c = S.put(S.dad, FINISH_X - 8 + easeOut(k) * 2.4, -0.3, E_ + 0.3, { walk: T * 9 * (1 - k), walkAmp: 0.6 * (1 - k), lean: 0.3 * k, armL: [-0.4, 0, 0.3], armR: [-0.4, 0, -0.3] }, 'tiredTalk', R);
    faceCam(C, T, u, c, { d0: 5.4, d1: 4.6, side: 0.0, dy: 1.0, ly: 0.45, fov: 40 });
  });
  // l24 "Dad!": my face lights up
  t_.and24 = wt('l24', 'and'); t_.like24 = wt('l24', 'like');
  add(ls('l24') - 0.02, 'town', BRIGHT, (T, t, u, S, C) => {
    day(S, FM[0], FM[1], 0.35);
    finishCrowd(S, T, 'gasp', 'gasp');
    biscGround(S);
    const c = sitMe(S, T < wt('l24', 'dad') + 0.15 ? 'gasp' : 'starry', { head: [-0.1, -0.55, 0] }, -0.3);
    lieGoat(S, 1, 'gentle', { head: [0.2, 0.1, 0] });
    faceCam(C, T, u, c, { d0: 4.8, d1: 4.0, side: 0.25, dy: 0.25, ly: 0.1, fov: 42, e: easeOut });
  });
  // "And Turnip jumped up and ran to him": up and away he hops
  const dadStop = [FINISH_X - 4.5, -0.6];
  const DRY = N_ - 0.35;                       // Dad faces north (and a little east, towards Turnip)
  const DG = [dadStop[0] + 3.4, dadStop[1] - 0.2], DGRY = -2.0;   // Turnip at Dad's right, facing him
  const dadCam = (C, T, u, d0 = 7.6, d1 = 6.6, y = 3.4, ly = 3.0, fov = 44) => cam(C, T, u, [dadStop[0] - 0.4, y, dadStop[1] - d0], [dadStop[0] - 0.3, y - 0.1, dadStop[1] - d1], [dadStop[0] + 0.9, ly, dadStop[1] - 1.0], null, fov, 0.008);
  add(t_.and24 - 0.03, 'town', BRIGHT, (T, t, u, S, C) => {
    day(S, FINISH_X + 2, 0, 0.6);
    finishCrowd(S, T, 'gasp', 'gasp');
    biscGround(S);
    sitMe(S, 'starry', { head: [-0.1, -0.5, 0] });
    S.put(S.dad, dadStop[0], dadStop[1], E_ - 0.3, { lean: 0.3, armL: [-0.6, 0, 0.4], armR: [-0.6, 0, -0.4] }, 'gasp', R);
    const k = clamp((t - 0.2) / 1.0);
    const gx = lerp(LG[0], DG[0] + 0.6, k), gz = lerp(LG[1], DG[1] + 0.4, k);
    goat(S, gx, gz, k <= 0 ? 0.1 : W_ - 0.3, 'happy', 'grin', { hop: k > 0 && k < 1 ? hopPh(T, 2.4) : null, hopH: 1.2, ears: 1, wag: T * 24, lie: k <= 0 ? 1 - sm(t / 0.2) : 0 });
    cam(C, T, u, [FINISH_X + 3.5, 3.8, 7.4], [FINISH_X + 2.5, 4.0, 6.6], [FINISH_X + 2.5, 2.6, 0], [FINISH_X + 0.5, 2.8, 0], 50, 0.01);
  });
  // "like they were old friends.": he butts Dad's leg, Dad laughs and hugs him
  add(t_.like24 - 0.03, 'town', GOLD, (T, t, u, S, C) => {
    day(S, dadStop[0], dadStop[1], 0.4);
    finishCrowd(S, T, 'clap', 'hugeGrin');
    const bump = Math.max(0, Math.sin(T * 7)) * 0.4;
    goat(S, DG[0] + 0.5 - bump * 0.7, DG[1] - bump * 0.6, DGRY, 'love', 'grin', { ears: 1, wag: T * 26, head: [0.35 + bump, 0, 0.1] });
    S.put(S.dad, dadStop[0], dadStop[1], DRY, { sit: false, lean: 0.35, armL: [-1.2, 0, 0.5], armR: [-1.2, 0, -0.5], head: [0.2, 0, 0.1] }, 'laugh', R);
    dadCam(C, T, u, 9.4, 8.4, 3.8, 3.2, 44);
  });
  // dd1 "Hey, old buddy. I brought your carrot.": Dad down on one knee, the carrot out of his pocket
  add(ls('dd1') - 0.03, 'town', GOLD, (T, t, u, S, C) => {
    day(S, dadStop[0], dadStop[1], 0.4);
    finishCrowd(S, T, 'idle', 'sweet');
    const out = T > wt('dd1', 'brought');
    S.dadClue.carrot.visible = !out; S.dadCarrot.visible = out;
    S.put(S.dad, dadStop[0], dadStop[1], DRY, { sit: true, legL: [-1.5, 0, 0], legR: [0.2, 0, 0], armL: [-0.7, 0, 0.5], armR: out ? [-1.45, 0, 0.35] : [-0.9, 0, -0.4], head: [0.15, 0, 0.08] }, talk(T, 'dd1', 'softTalk', 'sweet'), R - 0.85);
    goat(S, DG[0], DG[1], DGRY, out ? 'love' : 'happy', out ? 'tongue' : 'grin', { ears: 0.8, wag: T * 20, neck: 0.45, head: [0.0, -0.3, 0] });
    dadCam(C, T, u, 7.8, 6.8, 3.6, 3.0, 44);
  });
  // l25 "Thirty years ago, Turnip picked his very first kid.": a memory: little Dad in his own birthday sash; young
  // Turnip hops up to him
  t_.and25 = wt('l25', 'and');
  add(ls('l25') - 0.05, 'town', MEM, (T, t, u, S, C) => {
    day(S, -112, -3, 0.6);
    crowdOn(S, T, 'cheer', null, [-112, -2]); petsOn(S, T, { look: [-112, -2] });
    S.put(S.kidDad, -110, -2.2, 0.25, { ...walkP(T, 6, 0.3 * (t < 1.2 ? 1 : 0)), head: [0, t > 1.6 ? -0.6 : 0, 0] }, t < 1.7 ? cblink(T, 'hugeGrin') : 'shock', R);
    const k = clamp((t - 0.2) / 2.0);
    goat(S, lerp(-119, -112.4, easeOut(k)), lerp(-8.4, -2.9, easeOut(k)), 0.75, 'hopeful', 'grin', { hop: k < 1 ? hopPh(T, 2.2) : null, hopH: 0.7, ears: 0.8, wag: T * 22 }, 0, 0.66);
    cam(C, T, u, [-110.0, 3.6, 7.6], [-110.6, 3.4, 6.6], [-111.4, 3.0, -2.6], null, 48, 0.01);
  });
  pop(ls('l25') + 0.2, t_.and25 - 0.1, '30 YEARS AGO', { pill: true, size: 64, y: 0.24 });
  // "And that kid ran too.": little Dad runs for it
  add(t_.and25 - 0.03, 'town', MEM, (T, t, u, S, C) => {
    day(S, -104, -2, 0.6);
    crowdOn(S, T, 'laugh', null, [-104, -2]); petsOn(S, T, { look: [-104, -2] });
    const x = -110 + t * 10;
    S.put(S.kidDad, x, -2.2, E_ + 0.25, runP(T, 17, 1.1, { armL: [-2.7, 0, -0.4], armR: [-2.7, 0, 0.4], head: [0, 0.6, 0] }), 'scream', R);
    goat(S, -114.2 + t * 0.5, -3.4, 1.2, 'sad', 'o', { ears: -0.5 }, 0, 0.66);
    cam(C, T, u, [-98, 3.0, 6.5], [-96.5, 3.2, 6.0], [x, 2.4, -2.2], null, 46, 0.02);
  });
  // dd2 "It was me.": Dad, sheepish
  add(ls('dd2') - 0.03, 'town', GOLD, (T, t, u, S, C) => {
    day(S, dadStop[0], dadStop[1], 0.4);
    finishCrowd(S, T, 'idle', 'stare');
    const c = S.put(S.dad, dadStop[0], dadStop[1], DRY, { sit: true, legL: [-1.5, 0, 0], legR: [0.2, 0, 0], armL: [-2.6, 0, -0.6], armR: [-0.7, 0, -0.5], head: [0.2, -0.2, -0.12] }, talk(T, 'dd2', 'nervousGrin', 'nervous'), R - 0.85);
    S.dadClue.carrot.visible = false;
    goat(S, DG[0], DG[1], DGRY, 'chew', chewM(T), { chew: T * 9, ears: 0.6, neck: 0.45, head: [0.0, -0.3, 0] });
    S.tCarrot.visible = true;
    faceCam(C, T, u, c, { d0: 6.4, d1: 5.6, side: 0.32, dy: -0.3, ly: -0.8, fov: 44 });
  });
  // dd3 "I was scared,": my face (I didn't know)
  t_.so3 = wt('dd3', 'so');
  add(ls('dd3') - 0.04, 'town', GOLD, (T, t, u, S, C) => {
    day(S, FM[0], FM[1], 0.35);
    finishCrowd(S, T, 'idle', 'stare');
    biscGround(S);
    const c = S.put(S.me, FM[0] - 0.4, FM[1], -1.6, { armL: [-0.2, 0, 0.2], armR: [-0.2, 0, -0.2], head: [0.05, 0, 0] }, 'shock', R);
    faceCam(C, T, u, c, { d0: 4.8, d1: 4.1, side: 0.15, dy: 0.1, ly: 0, fov: 40 });
  });
  // "so I ran. I've been sorry ever since.": Dad, sincere, his hand on Turnip's head
  add(t_.so3 - 0.06, 'town', GOLD, (T, t, u, S, C) => {
    day(S, dadStop[0], dadStop[1], 0.4);
    finishCrowd(S, T, 'idle', 'sweet');
    S.dadClue.carrot.visible = false;
    const c = S.put(S.dad, dadStop[0], dadStop[1], DRY, { sit: true, legL: [-1.5, 0, 0], legR: [0.2, 0, 0], armL: [-0.7, 0, 0.5], armR: [-1.6, 0, 0.75], head: [0.25, 0.2, 0.05] }, talk(T, 'dd3', 'tearyTalk', 'teary'), R - 0.85);
    goat(S, DG[0] - 0.4, DG[1] + 0.1, DGRY, 'gentle', 'smile', { ears: -0.2, wag: T * 6, neck: 0.45, head: [0.1, -0.3, -0.15] });
    faceCam(C, T, u, c, { d0: 6.6, d1: 5.6, side: 0.32, dy: -0.3, ly: -0.8, fov: 44 });
  });

  // ======================= EVERY MORNING =======================
  // l26 "Every morning, Dad leaves at six.": the kitchen at dawn, the clock, Dad out of the door
  t_.not26 = wt('l26', 'not'); t_.for26 = wt('l26', 'for'); t_.every26 = wt('l26', 'every', 1);
  add(ls('l26') - 0.03, 'home', HOMED, (T, t, u, S, C) => {
    S.reset(); S.lightRoom('kit');
    const k = clamp(t / 1.5);
    S.put(S.dad, KIT[0] + 5.0 + k * 2.8, KIT[1] - 3.5 - k * 5.0, N_ + 0.5, walkP(T, 5, 0.4), 'smile', 0);
    cam(C, T, u, [KIT[0] + 3.0, 6.8, KIT[1] + 5.5], [KIT[0] + 3.4, 6.4, KIT[1] + 4.2], [KIT[0] + 4.4, 7.4, KIT[1] - 10.0], [KIT[0] + 5.6, 6.0, KIT[1] - 9.5], 50, 0.008, sm);
  });
  // "Not just for work.": dawn on Main Street, empty; Dad walks towards the fire station
  add(t_.not26 - 0.03, 'town', DAWN, (T, t, u, S, C) => {
    day(S, -120, -6, 1.0, 1);
    noPets(S); S.crowd.visible = false;
    S.put(S.dad, -104 - t * 1.8, -4.0, W_ - 0.35, walkP(T, 6, 0.5), 'smile', R);
    cam(C, T, u, [-88, 6.5, 6], [-92, 6.0, 4.5], [-118, 3.0, -12], null, 46, 0.008);
  });
  // "For Turnip. A carrot through the fence,": the carrot goes through the gap; he takes it, happy
  add(t_.for26 - 0.03, 'town', DAWN, (T, t, u, S, C) => {
    day(S, GAP_X, -14, 0.4, 1);
    noPets(S); S.crowd.visible = false;
    S.pile(1.6);
    const give = clamp((T - wt('l26', 'carrot')) / 0.5);
    S.dadCarrot.visible = give < 1; S.dadClue.carrot.visible = false;
    S.put(S.dad, GAP_X + 0.4, -11.2, N_ + 0.08, { lean: 0.15, armR: [-1.5 - give * 0.2, 0, -0.1], head: [0.15, 0, 0] }, 'sweet', WALK * 0);
    goat(S, GAP_X + 0.1, -15.7, 0.0, give >= 1 ? 'chew' : 'happy', give >= 1 ? chewM(T) : 'grin', { chew: give >= 1 ? T * 9 : null, ears: 0.9, wag: T * 20, head: [-0.05, 0, 0] });
    S.tCarrot.visible = give >= 1;
    cam(C, T, u, [GAP_X + 5.6, 4.6, -9.6], [GAP_X + 4.6, 4.4, -10.4], [GAP_X - 0.2, 3.4, -14.4], null, 42, 0.008);
  });
  // "every day, for thirty years.": the pile of carrot tops. A mountain of it.
  add(t_.every26 - 0.03, 'town', DAWN, (T, t, u, S, C) => {
    day(S, PILE_AT[0], PILE_AT[1], 0.5, 1);
    noPets(S); S.crowd.visible = false;
    S.pile(1.4 + 2.2 * sm(t / 1.2));
    S.dadClue.carrot.visible = false; S.dadCarrot.visible = true;
    S.put(S.dad, GAP_X + 4.2, -11.4, N_ - 0.35, { armR: [-1.2, 0, -0.2] }, 'sweet', 0);
    goat(S, GAP_X + 1.0, -16.2, 0.25, 'chew', chewM(T), { chew: T * 9, ears: 0.7 });
    S.tCarrot.visible = true;
    cam(C, T, u, [PILE_AT[0] - 3.4, 1.4, PILE_AT[1] + 5.0], [PILE_AT[0] - 4.2, 5.4, PILE_AT[1] + 8.8], [PILE_AT[0], 1.0, PILE_AT[1]], [PILE_AT[0] + 1, 3.0, PILE_AT[1] - 1], 44, 0.008, sm);
  });
  pop(wt('l26', 'thirty') - 0.05, le('l26') - 0.05, '🥕 ×10,950', { pill: true, size: 70, y: 0.25 });
  // l27 "And today he was late, because he went to the fence,": today, the fence smashed, Dad with his carrot
  t_.and27 = wt('l27', 'and', 1); t_.turnip27 = wt('l27', 'turnip');
  add(ls('l27') - 0.03, 'town', DAY, (T, t, u, S, C) => {
    day(S, -124, -12, 0.6);
    noPets(S); S.crowd.visible = false;
    S.fence(5); S.pile(3.4);
    S.dadClue.carrot.visible = false; S.dadCarrot.visible = true;
    const k = clamp(t / 1.4);
    S.put(S.dad, lerp(-112, -121.5, k), -10.8, W_ - 0.3, walkP(T, 7, 0.5 * (1 - k)), k < 1 ? 'smile' : 'worried', R * 0);
    cam(C, T, u, [-110, 4.4, -1.5], [-113, 4.2, -2.0], [-118, 3.0, -12], [-123, 3.2, -13], 44, 0.01);
  });
  // "and for the first time ever, Turnip wasn't there.": the empty pen. Dad comes up out of the straw, straw everywhere.
  add(t_.and27 - 0.03, 'town', DAY, (T, t, u, S, C) => {
    day(S, -128, -20, 0.5);
    noPets(S); S.crowd.visible = false;
    S.fence(5); S.pile(3.4);
    S.dadClue.carrot.visible = false; S.dadCarrot.visible = true;
    const up = sm((t - 0.15) / 0.45);
    const c = S.put(S.dad, S.bale[0] - 2.0, S.bale[1] + 0.2, E_ + 0.25, { armR: [-1.6 * up, 0, 0.15], armL: [-2.5 * up, 0, -0.5 * up], head: [0, 0.35 * Math.sin(T * 3), 0] }, T < t_.turnip27 ? 'worried' : 'scared', -3.4 + up * 3.4);
    for (let i = 0; i < 3; i++) dust(S, i, [S.bale[0] - 0.4 + (i - 1) * 0.9, 2.4, S.bale[1] + 0.9], T - t + 0.15 + i * 0.05, T, 2.2);
    cam(C, T, u, [S.bale[0] + 10.0, 5.6, S.bale[1] + 4.6], [S.bale[0] + 8.6, 5.4, S.bale[1] + 4.0], [S.bale[0] - 1.8, 4.0, S.bale[1]], null, 42, 0.01);
  });
  // gm1 "Goats never forget a family.": Grandma's knowing smile at the finish line, Sir Shelly beside her
  add(ls('gm1') - 0.03, 'town', GOLD, (T, t, u, S, C) => {
    day(S, FINISH_X + 2, 8, 0.4);
    finishCrowd(S, T, 'idle', 'sweet');
    const c = S.put(S.grandma, FINISH_X + 1.5, 5.4, -2.2, { armL: [-0.5, 0, 0.2], armR: [-0.5, 0, -0.2], head: [0.05, 0, 0.1] }, T > wt('gm1', 'family') + 0.2 ? 'wink' : talk(T, 'gm1', 'softTalk', 'sweet'), R);
    S.shelly.at(FINISH_X + 3.6, R, 4.4, -2.4).pose({ up: 0.35, out: 0.8 }).setFace('upSmile');
    faceCam(C, T, u, c, { d0: 6.2, d1: 5.2, side: 0.25, dy: -0.2, ly: -0.5, fov: 40 });
  });
  // l28 "So I didn't run.": my face: I've decided
  t_.i28 = wt('l28', 'i', 1); t_.he28 = wt('l28', 'he'); t_.and28 = wt('l28', 'and'); t_.sash28 = wt('l28', 'sash');
  const meStand = [FINISH_X + 4.0, 0.2];
  add(ls('l28') - 0.03, 'town', GOLD, (T, t, u, S, C) => {
    day(S, meStand[0], meStand[1], 0.4);
    finishCrowd(S, T, 'idle', 'sweet');
    biscGround(S);
    const c = S.put(S.me, meStand[0], meStand[1], W_ - 0.25, { armL: [-0.2, 0, 0.2], armR: [-0.2, 0, -0.2] }, cblink(T, 'smile'), R);
    faceCam(C, T, u, c, { d0: 5.0, d1: 4.2, side: 0.2, dy: 0.1, ly: 0, fov: 40 });
  });
  // "I gave Turnip a biscuit.": my hand out, the biscuit; he sniffs it
  const giveScene = (S, T, eyes, mouth, p = {}) => {
    const c = S.put(S.me, meStand[0], meStand[1], -0.6, { armR: [-1.3, 0, 0.6], armL: [-0.2, 0, 0.2], head: [0.25, -0.35, 0] }, 'smile', R);
    goat(S, meStand[0] - 3.0, meStand[1] + 0.7, E_ - 0.5, eyes, mouth, { ears: 0.8, wag: T * 18, ...p });
    return c;
  };
  add(t_.i28 - 0.03, 'town', GOLD, (T, t, u, S, C) => {
    day(S, meStand[0], meStand[1], 0.4);
    finishCrowd(S, T, 'idle', 'sweet');
    biscGround(S);
    S.biscuitHand.visible = true;
    giveScene(S, T, 'up', 'o', { head: [0.25, 0, Math.sin(T * 9) * 0.05] });
    cam(C, T, u, [meStand[0] - 1.3, 4.0, meStand[1] + 7.6], [meStand[0] - 1.3, 3.8, meStand[1] + 6.8], [meStand[0] - 1.1, 3.2, meStand[1] + 0.6], null, 46, 0.008);
  });
  // "He ate it.": crunch, crunch, very happy
  add(t_.he28 - 0.03, 'town', GOLD, (T, t, u, S, C) => {
    day(S, meStand[0], meStand[1], 0.4);
    finishCrowd(S, T, 'laugh');
    biscGround(S);
    giveScene(S, T, 'happy', chewM(T), { chew: T * 9, head: [0.1, 0, 0] });
    S.put(S.me, meStand[0], meStand[1], -0.6, { armR: [-0.6, 0, 0.1], armL: [-0.2, 0, 0.2], head: [0.2, 0, 0] }, 'hugeGrin', R);
    S.tBiscuit.visible = t < 0.25;
    S.me.root.visible = false;
    const h = goatHead(S);
    cam(C, T, u, [h[0] + 3.2, h[1] + 0.4, h[2] + 2.8], [h[0] + 2.7, h[1] + 0.3, h[2] + 2.4], [h[0], h[1] - 0.3, h[2]], null, 42, 0.008);
  });
  // "And my birthday sash.": CHOMP: he has my sash; I laugh; everybody laughs
  add(t_.and28 - 0.03, 'town', BRIGHT, (T, t, u, S, C, fx) => {
    day(S, meStand[0], meStand[1], 0.5);
    finishCrowd(S, T, 'laugh', 'laugh');
    biscGround(S);
    const gone = T > t_.sash28 - 0.25;
    S.meSash.visible = !gone; S.sashChew.visible = gone;
    const tug = gone ? Math.sin(T * 9) * 0.15 : 0;
    S.put(S.me, meStand[0], meStand[1], -0.3, { armR: [-0.5, 0, -0.3], armL: [-0.5, 0, 0.3], lean: gone ? -0.1 : 0, head: [gone ? -0.2 : 0, -0.3, 0] }, gone ? 'laugh' : 'shock', R);
    goat(S, meStand[0] - 2.9, meStand[1] + 0.1, E_ - 0.6, gone ? 'happy' : 'determined', gone ? chewM(T) : 'open', { chew: gone ? T * 9 : null, head: [0.1, -0.2, tug], ears: 1, wag: T * 24 });
    flashIn(fx, T - (t_.sash28 - 0.25), 0.14, 0.3);
    cam(C, T, u, [meStand[0] - 1.2, 3.4, meStand[1] + 7.6], [meStand[0] - 1.2, 5.2, meStand[1] + 11], [meStand[0] - 1.4, 3.0, meStand[1] - 0.3], [meStand[0] - 1.4, 3.4, meStand[1] - 0.3], 44, 0.012 + shakeAt(T, [t_.sash28 - 0.25], 0.1), sm);
  });
  // l29 "Now, every morning at six, there are two of us at the fence.": dawn: Dad and me at the gap, a carrot each
  add(ls('l29') - 0.03, 'town', DAWN, (T, t, u, S, C) => {
    day(S, GAP_X, -13, 0.5, 1);
    noPets(S); S.crowd.visible = false;
    S.pile(3.4);
    S.meSash.visible = false;
    S.dadClue.carrot.visible = false; S.dadCarrot.visible = true;
    S.put(S.dad, GAP_X + 1.6, -11.0, N_ - 0.2, { armR: [-1.3, 0, -0.2], armL: [-0.6, 0, 0.6] }, 'sweet', 0);
    S.put(S.me, GAP_X - 1.0, -11.2, N_ + 0.15, { armL: [-1.5, 0, 0.1], armR: [-0.5, 0, -0.6], head: [-0.1, 0, 0] }, cblink(T, 'hugeGrin'), 0);
    goat(S, GAP_X + 0.1, -15.9, 0.0, 'happy', chewM(T), { chew: T * 9, ears: 0.9, wag: T * 20, head: [-0.12, 0, 0] });
    S.tCarrot.visible = true;
    cam(C, T, u, [GAP_X - 0.6, 7.4, -22.4], [GAP_X - 0.3, 7.0, -21.2], [GAP_X + 0.3, 4.2, -11.2], null, 50, 0.008);
  }, { hud: (T) => (T > ls('l29') + 0.3 ? { icon: '🕕', text: '6:00 AM', size: 60 } : null) });

  // ======================= THE END =======================
  // l30 "So if a three-legged goat ever chases you down Main Street,": a parade day; Turnip hopping down the street
  t_.dont30 = wt('l30', "don't"); t_.because30 = wt('l30', 'because');
  add(ls('l30') - 0.03, 'town', BRIGHT, (T, t, u, S, C) => {
    day(S, -40, 0, 0.6);
    crowdOn(S, T, 'cheer', null, [-40 + t * 3, 0]); petsOn(S, T, { look: [-40 + t * 3, 0] });
    const gx = -46 + t * 3.0;
    goat(S, gx, -1.5, E_ + 0.1, 'happy', 'grin', { hop: hopPh(T, 2.0), hopH: 0.9, ears: 1, wag: T * 20 });
    S.meSash.visible = false;
    S.put(S.kidC, gx + 10, -1.2, W_ + 0.3, walkP(T, 7, 0.5 * (T < t_.dont30 - 0.4 ? 1 : 0)), T < t_.dont30 - 0.5 ? 'hugeGrin' : 'shock', R);
    cam(C, T, u, [gx + 4.5, 1.6, 4.8], [gx + 5.5, 1.8, 4.6], [gx - 0.5, 2.8, -1.5], null, 44, 0.015);
  });
  // "don't run. He's picking you.": the kid stops, and smiles
  add(t_.dont30 - 0.05, 'town', GOLD, (T, t, u, S, C) => {
    day(S, -30, 0, 0.5);
    crowdOn(S, T, 'idle', 'sweet', [-32, -1.4]); petsOn(S, T, { look: [-34, -1.4] });
    const c = S.put(S.kidC, -30, -1.2, W_ + 0.3, { armL: [-0.3, 0, 0.3], armR: [-0.3, 0, -0.3], head: [0.05, 0, 0.1] }, T < wt('l30', 'picking') ? 'gasp' : 'sweet', R);
    goat(S, -33.6, -1.6, E_ + 0.1, 'hopeful', 'smile', { ears: 0.8, wag: T * 16 });
    cam(C, T, u, [-32.8, 3.4, 6.2], [-32.5, 3.3, 5.2], [-31.2, 2.9, -1.3], null, 44, 0.008);
  });
  // "Because in this town,": Turnip's face, pushing in, held to the end (it loops to "This goat has picked...")
  add(t_.because30 - 0.06, 'town', GOLD, (T, t, u, S, C) => {
    day(S, -32, 0, 0.4);
    crowdOn(S, T, 'idle', 'sweet', [-33, -1.5]); petsOn(S, T, { look: [-33, -1.5] });
    goat(S, -33.6, -1.6, E_ + 0.25, gblink(T, T < 145.2 ? 'love' : 'happy', 2.6), 'grin', { ears: 0.9, wag: T * 14, head: [-0.05, 0, Math.sin(T * 1.6) * 0.06] });
    goatCam(C, T, u, S, { d0: 6.0, d1: 3.5, side: -0.1, dy: 0.1, ly: -0.2, fov: 40, e: (x) => x });
  });

  shots.sort((a, b) => a.start - b.start);
  return { shots };
}
const BAKERY_DOOR = [-53.6, -18.0];
