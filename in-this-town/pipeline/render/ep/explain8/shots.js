// Shot list for "Explained #8: Why you should never hold in a sneeze". Story in the living room (hide-and-seek: Max
// hides behind the couch in a sunbeam full of dust; a dust bunny floats into his nose; ahh...; he pinches his nose and
// holds it in; FREEZE: stop!), the science in the dioramas (a tunnel inside the nose where a pollen grain lands and
// tickles; the signal up to the brain; the brain's big red SNEEZE button; the x-ray Max: the big breath in, the eyes
// squeezing shut, the chest and belly squeezing, ACHOO out of the nose and mouth; a slow-motion droplet cloud flying
// across the living room; the blast that carries the grain out of the nose; then the nose and mouth blocked: the air
// bouncing in the throat, the pressure gauge in the red, the air shoving up to the eardrums), a hospital room (a real
// case: a man who tore the back of his throat), the heart monitor that keeps beating (the myth), and the ending: he
// lets it out into his elbow, ACHOO! the cushions fly, Lily finds him, Dad calls "Bless you!" from the kitchen.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeHome, COUCH, HIDE, DOOR, SEAT, XR, NZ, BTN, HOSP, NOSE, MOUTH, THROAT, GAUGE, ECG } from './sets.js';

export const makers = { home: () => makeHome() };
export const captionStyle = { size: 96, weight: 900, stroke: 0.16, shadow: 0.5, y: 0.73, color: '#ffffff', voiceColor: '#ffe11f', voiceScale: 1.2 };
export const style = { roblox: true };

const EXTRA = [];
let END = 0;

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s, le = (id) => line(id).e, w = (id, i) => line(id).words[i].s;
  const shots = [];
  const add = (start, fx, run, x2 = null) => { EXTRA[shots.length] = x2; shots.push({ start, set: 'home', fx, run }); };
  const cam = (C, T, u, a, b, la, lb, fov = 42, shake = 0.02, e = ease) => {
    const k = e(clamp(u)); const p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    C.position.set(p[0] + noise1(T * 0.9, 1) * shake, p[1] + noise1(T * 0.8, 2) * shake, p[2] + noise1(T * 0.7, 3) * shake);
    C.up.set(0, 1, 0); C.lookAt(l[0] + noise1(T * 0.6, 4) * shake * 0.6, l[1] + noise1(T * 0.5, 5) * shake * 0.6, l[2]);
    C.fov = fov; C.near = 0.1; C.far = 6000; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
  };
  const HOME = { exposure: 1.02, bloom: [0.3, 0.5, 0.86], vignette: 0.3, sat: 1.12 };
  const FREEZE = { exposure: 0.96, bloom: [0.2, 0.5, 0.9], vignette: 0.68, sat: 0.12 };
  const DIO = { exposure: 1.0, bloom: [0.55, 0.5, 0.78], vignette: 0.42, sat: 1.15 };
  const NOSEFX = { exposure: 1.0, bloom: [0.45, 0.55, 0.8], vignette: 0.55, sat: 1.12 };
  const HOSPFX = { exposure: 1.03, bloom: [0.25, 0.5, 0.9], vignette: 0.3, sat: 1.05 };
  const X = (x, y, z) => [XR[0] + x, y, XR[1] + z];
  const NP = (x, y, z) => X(NZ + x, y, z);
  const BP = (x, y, z) => X(BTN + x, y, z);
  const H = (x, y, z) => [HOSP[0] + x, y, HOSP[1] + z];
  const talk = (T, id, open = 'yell', shut = 'smile') => { const l = line(id); if (T < l.s || T > l.e) return shut; return l.words.some((q) => T >= q.s && T <= q.e + 0.04) && Math.sin(T * 26) > -0.3 ? open : shut; };
  const jit = (T, a = 0.05) => Math.sin(T * 27) * a + Math.sin(T * 41) * a * 0.5;
  const room = (S, T) => { S.reset(); S.xr.on(false); S.motes(T, 1); };
  const xray = (S, T, where = 'body') => { S.reset(); S.inside(true); S.xr.on(true, where); S.xr.beat(T); };
  const hosp = (S, T) => { S.reset(); S.xr.on(false); S.hospEcg(T); S.wrap.visible = true; };

  // ----- Max behind the couch, on the floor, his back to it -----
  const [MX, MZ] = HIDE, MRY = Math.PI / 2, FLOORY = -0.94;
  const maxAt = (S, pose, face) => S.put(S.max, MX, MZ, MRY, { sit: true, armL: [-0.55, 0, 0.1], armR: [-0.55, 0, -0.1], ...pose }, face, FLOORY);
  const SHH = [-1.95, 0, -0.78], PINCH = [-1.98, 0, -0.74], ELBOW = [-1.75, 0, -1.15];
  const headOf = (S, up = 0.55, fwd = 0.5) => { const h = S.headPos(S.max, up); h.x += fwd; return h; };
  // the close-up camera in front of Max's face (he faces +x)
  const faceCam = (C, T, u, d0, d1, fov = 40, up0 = 2.35, up1 = 2.35, shake = 0.01) => cam(C, T, u, [MX + d0, up0, MZ + 0.75 * d0 * 0.2], [MX + d1, up1, MZ + 0.75 * d1 * 0.2], [MX, 1.9, MZ], null, fov, shake);

  // the ahh: head tips back between t0 and t1
  const ahh = (T, t0, t1) => smooth(t0, t1, T);
  const tAh0 = w('m1', 0) - 0.15, tAh1 = w('m1', 1) + 0.35;
  const tPinch = w('n03', 2) - 0.05, tShut = w('n03', 5), tHeld = w('n03', 9);
  const holdPose = (T) => {
    const pk = easeOut(clamp((T - tPinch) / 0.28)), back = ahh(T, tAh0, tAh1) * (1 - 0.6 * smooth(tShut, tShut + 0.4, T));
    const tr = smooth(tHeld - 0.3, tHeld + 0.6, T) * 0.06;
    return { pose: { armR: [lerp(-0.55, PINCH[0], pk), 0, lerp(-0.1, PINCH[2], pk)], head: [-0.5 * back + jit(T, tr), jit(T * 1.3, tr), jit(T * 0.9, tr * 0.6)], lean: -0.12 * back, bob: jit(T * 1.1, tr * 0.6) },
      face: T < tShut ? 'yawn' : 'holdIn' };
  };

  // 1. "Max was about to win hide-and-seek.": high and wide: Lily searching the room; Max on the floor behind the couch
  add(0, HOME, (T, t, u, S, C) => {
    room(S, T);
    const lw = T * 1.1; S.put(S.lily, lerp(-3.8, -0.8, clamp(T / 2.4)), lerp(-6.4, -5.8, clamp(T / 2.4)), 1.9 + Math.sin(T * 1.8) * 0.5, { walk: lw * 3.2, walkAmp: 0.35, head: [0, Math.sin(T * 2.6) * 0.5, 0] }, 'serious');
    S.say(0, '?', S.headPos(S.lily, 1.9), clamp((T - 0.5) / 0.25), 1.4);
    maxAt(S, { armR: SHH, head: [0.05, 0, 0] }, 'smug');
    cam(C, T, u, [15.3, 11.5, 1.3], [14.8, 10.8, 1.0], [-2.32, -3.48, -7.38], [-1.7, -3.0, -7.0], 50, 0.012);
  }, { chip: 'EXPLAINED #8', labels: [{ text: '🙈 HIDE-AND-SEEK', x: 0.5, y: 0.14, t0: w('n01', 5) - 0.05, color: '#ffe11f' }] });
  // 2. "...hide-and-seek.": close on Max, finger on his lips, so pleased with himself
  add(w('n01', 5) - 0.1, HOME, (T, t, u, S, C) => {
    room(S, T);
    maxAt(S, { armR: SHH, head: [0.05, Math.sin(T * 2) * 0.08, 0] }, 'smug');
    S.say(0, 'SHH!', headOf(S, 1.7, 0.2), clamp((T - (w('n01', 5) + 0.15)) / 0.25), 1.2);
    faceCam(C, T, u, 4.4, 3.8, 40, 2.6, 2.5);
  });

  // 3. "Then his nose started to tickle.": a dust bunny drifts down the sunbeam, right into his nose
  const tTk = w('n02', 5);
  add(ls('n02') - 0.1, HOME, (T, t, u, S, C) => {
    room(S, T);
    const k = smooth(tTk - 0.25, tTk + 0.1, T);
    maxAt(S, { armR: [lerp(-1.2, -0.55, smooth(ls('n02'), ls('n02') + 0.5, T)), 0, -0.1], head: [-0.05 * k + jit(T, 0.02 * k), 0, 0] }, T < w('n02', 2) ? 'smug' : T < tTk ? 'worried' : 'shock');
    const nose = headOf(S, 0.5, 0.48);
    const f = clamp((T - ls('n02') + 0.1) / (tTk - ls('n02') + 0.1));
    const p0 = new THREE.Vector3(MX + 1.6, 4.6, MZ + 1.3);
    const p = p0.clone().lerp(nose, ease(f)); p.z += Math.sin(f * 7) * 0.35 * (1 - f); p.y += Math.sin(f * 5) * 0.2 * (1 - f);
    S.dust(p, T < tTk + 0.06 ? 1 : 0, 0.34 - 0.1 * f, T * 1.5);
    faceCam(C, T, u, 4.2, 3.4, 38, 2.9, 2.45);
  }, { labels: [{ text: '👃 TICKLE...', x: 0.5, y: 0.14, t0: tTk - 0.05, color: '#ffe11f' }] });
  // 4. "Ah... ahh...": his head tips back, eyes shut, mouth wide
  add(ls('m1') - 0.1, HOME, (T, t, u, S, C) => {
    room(S, T); const b = ahh(T, tAh0, tAh1);
    maxAt(S, { head: [-0.5 * b, 0, 0.04 * b], lean: -0.12 * b, armR: [-0.7, 0, -0.2], armL: [-0.7, 0, 0.2] }, 'yawn');
    faceCam(C, T, u, 3.4, 2.6, 38, 2.3, 2.15, 0.012);
  });
  // 5. "So he pinched his nose, shut his mouth, and held it in.": the pinch, the puffed-up face, the shaking
  const tHoldEnd = ls('n04') - 0.12;
  add(ls('n03') - 0.1, HOME, (T, t, u, S, C) => {
    room(S, T); const h = holdPose(T);
    maxAt(S, h.pose, h.face);
    faceCam(C, T, u, 3.6, 2.7, 38, 2.4, 2.3, 0.01 + 0.03 * smooth(tHeld, tHeld + 0.6, T));
  }, { labels: [{ text: '🤏 PINCH', x: 0.5, y: 0.14, t0: w('n03', 2) - 0.05, until: w('n03', 5) - 0.1, color: '#ffffff' }, { text: '🤐 SHUT', x: 0.5, y: 0.14, t0: w('n03', 5) - 0.05, until: w('n03', 9) - 0.1, color: '#ffffff' },
    { text: '😣 HOLD IT IN', x: 0.5, y: 0.14, t0: w('n03', 9) - 0.05, color: '#ff8a8a' }] });
  // 6. "Stop. Never do that. Here's why.": FREEZE. Grey, a red STOP; then a fast push into his nose
  const tWhy = w('n04', 4);
  add(tHoldEnd, FREEZE, (T, t, u, S, C, fx) => {
    const Tf = tHoldEnd; room(S, Tf); S.motes(Tf, 1); const h = holdPose(Tf);
    maxAt(S, h.pose, h.face);
    const z = easeIn(smooth(tWhy, ls('n05') - 0.15, T));
    const n = headOf(S, 0.5, 0.45);
    C.position.set(lerp(MX + 2.7, n.x + 0.25, z), lerp(2.3, n.y, z), lerp(MZ + 0.75 * 2.7 * 0.2, n.z, z));
    C.up.set(0, 1, 0); C.lookAt(lerp(MX, n.x - 1, z), lerp(1.9, n.y, z), lerp(MZ, n.z, z)); C.fov = lerp(38, 24, z); C.near = 0.05; C.far = 6000; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
    fx.flash = 0.9 * smooth(ls('n05') - 0.35, ls('n05') - 0.15, T);
  }, { stamp: { text: 'STOP! ✋', t0: w('n04', 0) - 0.02, y: 0.2, color: '#ff4a4a', hold: 1.6 }, labels: [{ text: '🚫 NEVER DO THAT', x: 0.5, y: 0.32, t0: w('n04', 1) - 0.05, color: '#ffffff' },
    { text: '🔍 HERE\'S WHY', x: 0.5, y: 0.4, t0: tWhy - 0.05, color: '#ffe11f' }] });

  // ======== inside the nose ========
  const TY = 20; // the tunnel's axis height
  const tPol = w('n05', 6) - 0.3, tLand = w('n05', 7) + 0.05;
  const polPos = (S, T) => {
    const R = S.xr.POL_REST, f = easeOut(clamp((T - tPol) / (tLand - tPol)));
    return [lerp(-1.5, R[0], f) + Math.sin(T * 3) * 0.3 * (1 - f), lerp(TY + 3.5, R[1], f), lerp(22, R[2], f)];
  };
  // 7. "A sneeze starts when dust or pollen tickles the inside of your nose.": in through the hairs; the grain lands; tickle
  add(ls('n05') - 0.15, NOSEFX, (T, t, u, S, C, fx) => {
    xray(S, T, 'nose'); fx.flash = 0.9 * (1 - smooth(ls('n05') - 0.15, ls('n05') + 0.15, T));
    S.xr.flecks(1, T);
    if (T > tPol) S.xr.pollen(polPos(S, T), T * (T < tLand ? 1.6 : 0.1) + 1.2, true);
    const tk = smooth(tLand - 0.05, tLand + 0.2, T); S.xr.tickle(tk * (0.75 + 0.25 * Math.sin(T * 9)), T, tLand);
    cam(C, T, u, NP(-0.8, TY + 2.0, 30), NP(-0.5, TY + 1.2, 12), NP(1.5, TY - 0.5, -10), NP(3.6, TY - 2.2, -14), 54, 0.02);
  }, { labels: [{ text: '🌼 DUST OR POLLEN', x: 0.5, y: 0.14, t0: w('n05', 4) - 0.05, color: '#ffe11f' }, { text: '⚡ TICKLE!', x: 0.5, y: 0.22, t0: tLand - 0.05, color: '#ffd84d' }] });

  // ======== the signal, the button ========
  const tSig = w('n06', 2) - 0.1, tBrain = w('n06', 7);
  // 8. "Your nose sends a signal to your brain,": the x-ray head: a spark runs up the nerve; the brain lights up
  add(ls('n06') - 0.1, DIO, (T, t, u, S, C) => {
    xray(S, T); S.xr.face('sniff'); S.xr.breathe(0.2);
    S.xr.signal(1, T, tSig); S.xr.brain(smooth(tBrain - 0.15, tBrain + 0.15, T) * (0.8 + 0.2 * Math.sin(T * 10)), T);
    cam(C, T, u, X(22, 47, 28), X(19.5, 46.5, 24.5), X(0, 44.6, 2.0), X(0, 45.0, 1.6), 42, 0.01);
  }, { labels: [{ text: '⚡ SIGNAL', x: 0.5, y: 0.14, t0: w('n06', 4) - 0.05, color: '#ffd84d' }, { text: '🧠 TO YOUR BRAIN', x: 0.5, y: 0.22, t0: tBrain - 0.05, color: '#ffb0d0' }] });
  // 9. "and your brain hits the sneeze button.": the glove slams the big red button; alarms
  const tHit = w('n06', 11) + 0.04;
  add(w('n06', 8) - 0.1, DIO, (T, t, u, S, C) => {
    xray(S, T, 'button');
    const gk = easeIn(smooth(tHit - 0.4, tHit, T)), pr = T < tHit ? 0 : Math.max(0.35, Math.exp(-(T - tHit) * 3));
    S.xr.button(pr, T, { glove: T < tHit + 0.35 ? gk : 1 - 0.3 * smooth(tHit + 0.35, tHit + 1.0, T), signal: T < tHit ? 1 : 0, t0: w('n06', 8) - 0.5, alarm: smooth(tHit, tHit + 0.1, T) });
    cam(C, T, u, BP(1.8, 20, 38), BP(1.4, 18.5, 32), BP(0, 13.5, 0), BP(0, 13, 0.5), 44, 0.01 + 0.25 * Math.exp(-Math.max(0, T - tHit) * 6) * (T > tHit ? 1 : 0));
  }, { labels: [{ text: '🔴 THE SNEEZE BUTTON', x: 0.5, y: 0.14, t0: w('n06', 13) - 0.05, color: '#ff8a8a' }] });

  // ======== the sneeze, in x-ray ========
  const tIn = w('n07', 1) - 0.1;
  const fullIn = (T) => easeOut(clamp((T - tIn) / 1.0));
  // 10. "You suck in a big breath.": air rushes in through the nose; the lungs swell; the diaphragm pulls down
  add(ls('n07') - 0.1, DIO, (T, t, u, S, C) => {
    xray(S, T); S.xr.face('ahh');
    const b = fullIn(T); S.xr.breathe(1.5 * b); S.xr.setDia(1.8 * b); S.xr.diaGlow(0.3 * b);
    S.xr.air('in', T, { n: 18, speed: 0.75, t0: tIn, size: 1.5 });
    cam(C, T, u, X(-3, 37, 56), X(-2, 36, 47), X(0, 36.5, 0), X(0, 36, 0), 44, 0.01);
  }, { labels: [{ text: '💨 BIG BREATH IN', x: 0.5, y: 0.14, t0: w('n07', 4) - 0.05, color: '#9fe8ff' }] });
  // 11. "Your eyes squeeze shut.": the face, close
  add(w('n07', 6) - 0.1, DIO, (T, t, u, S, C) => {
    xray(S, T); S.xr.face(T < w('n07', 8) ? 'ahh' : 'squeeze'); S.xr.breathe(1.5); S.xr.setDia(1.8);
    cam(C, T, u, X(1.5, 44.2, 36), X(1, 43.8, 30), X(0, 43.4, 3), null, 42, 0.012);
  }, { labels: [{ text: '😣 EYES SHUT', x: 0.5, y: 0.14, t0: w('n07', 8) - 0.05, color: '#ffffff' }] });
  // 12. "Then your chest and belly squeeze, hard.": the chest glows, arrows push in, the diaphragm shoves up
  const tSq = w('n07', 12) - 0.1, tHard = w('n07', 16);
  add(w('n07', 10) - 0.1, DIO, (T, t, u, S, C) => {
    xray(S, T); S.xr.face('squeeze');
    const q = smooth(tSq, w('n07', 15) + 0.2, T), hd = smooth(tHard - 0.1, tHard + 0.2, T);
    S.xr.squeeze(Math.min(1, q * 0.8 + 0.3 * hd), T); S.xr.breathe(1.5 - 0.35 * q - 0.15 * hd); S.xr.setDia(1.8 - 2.6 * q - 0.6 * hd); S.xr.diaGlow(q);
    cam(C, T, u, X(-6, 32, 76), X(-5, 31, 68), X(0, 31, 0), X(0, 30.5, 0), 44, 0.01 + 0.06 * hd);
  }, { labels: [{ text: '💪 CHEST + BELLY SQUEEZE', x: 0.5, y: 0.14, t0: tSq + 0.05, color: '#ff8a8a' }, { text: '💥 HARD!', x: 0.5, y: 0.22, t0: tHard - 0.05, color: '#ffe11f' }] });
  // 13. "Achoo!": the blast out of the nose and mouth, and a spray of droplets
  const tCh = w('n08', 0) + 0.05;
  add(ls('n08') - 0.05, DIO, (T, t, u, S, C) => {
    xray(S, T); S.xr.face(T < tCh ? 'squeeze' : 'achoo');
    const a = clamp((T - tCh) / 0.25);
    S.xr.squeeze(1 - a * 0.8, T); S.xr.breathe(lerp(1.0, -0.4, easeOut(a))); S.xr.setDia(lerp(-1.4, 0.2, a)); S.xr.diaGlow(1 - a);
    S.xr.air('out', T, { n: 36, speed: 1.6, t0: tCh - 0.12, size: 1.6, color: 0xd8f2ff });
    S.xr.spray([0, 40.8, 7.2], [0, -0.06, 1], T, tCh + 0.05, { speed: 34, spread: 0.32, size: 0.2, grav: 2.0 });
    const sh = T > tCh ? 0.35 * Math.exp(-(T - tCh) * 4) : 0;
    cam(C, T, u, X(34, 47, 46), X(37, 47, 50), X(-1, 41, 15), X(-1, 40.5, 19), 46, 0.01 + sh);
  }, { stamp: { text: 'ACHOO!', t0: tCh, y: 0.16, color: '#ffffff' } });
  // 14. "The air shoots out so fast, tiny droplets can fly all the way across a room.": slow motion, across the living room
  const tSp = w('n08', 1) + 0.55;
  add(tSp, HOME, (T, t, u, S, C) => {
    room(S, T);
    const o = [12.8, 4.0, 2.2];
    S.spray(o, [-1, 0.06, -0.12], T, tSp - 0.35, { speed: 8.0, spread: 0.2, size: 0.055, grav: 0.07, n: 320, range: 27.5, op: 0.7 });
    S.puff.clear(); S.puff([o[0] - 2.5, o[1], o[2] - 0.3], T, tSp - 0.5, { cnt: 10, dur: 2.6, size: 2.6, spread: 1.4, rise: 0.3, op: 0.55, seed: 4, dir: [-1, 0.02, -0.1], push: 7 });
    const f = clamp((T - tSp) / (ls('n09') - tSp)), fx = lerp(9.0, -10.5, ease(f));
    cam(C, T, u, [fx + 3.0, 4.6, 11.5], [fx + 1.4, 4.4, 10.5], [fx - 1.8, 3.8, 0.6], [fx - 3.0, 3.5, 0.4], 46, 0.008);
  }, { labels: [{ text: '🐌 SLOW MOTION', x: 0.5, y: 0.14, t0: tSp, until: w('n08', 8) - 0.1, color: '#9fe8ff' }, { text: '💦 TINY DROPLETS', x: 0.5, y: 0.14, t0: w('n08', 8) - 0.05, color: '#9fe8ff' },
    { text: '🏠 ALL THE WAY ACROSS A ROOM', x: 0.5, y: 0.22, t0: w('n08', 14) - 0.05, color: '#ffffff' }] });
  // 15. "That's how your body blasts the tickle out.": back in the nose: the wind rips the grain off the wall and out
  const tBl = w('n09', 4) - 0.05;
  add(ls('n09') - 0.1, NOSEFX, (T, t, u, S, C) => {
    xray(S, T, 'nose'); S.xr.flecks(1 - smooth(tBl, tBl + 0.4, T), T);
    S.xr.wind(smooth(ls('n09'), tBl, T), T, ls('n09') - 0.6);
    const R = S.xr.POL_REST, f = easeIn(clamp((T - tBl) / 0.8));
    if (f < 1) S.xr.pollen([lerp(R[0], -0.5, f), lerp(R[1], TY + 1.5, f), lerp(R[2], 26, f)], T * (f > 0 ? 9 : 0.1), true, 1 + f * 1.2);
    S.xr.tickle(0.8 * (1 - smooth(tBl, tBl + 0.3, T)), T, ls('n09') - 1);
    cam(C, T, u, NP(-0.6, TY + 1.4, 14), NP(-0.8, TY + 1.6, 16), NP(2.6, TY - 1.6, -14), NP(1, TY, -10), 52, 0.02 + 0.1 * smooth(tBl - 0.3, tBl, T) * (1 - smooth(tBl + 0.6, tBl + 1.2, T)));
  }, { labels: [{ text: '👋 BYE-BYE, TICKLE', x: 0.5, y: 0.14, t0: w('n09', 6) - 0.05, color: '#ffe11f' }] });

  // ======== holding it in ========
  const tBlk = w('n10', 3) - 0.1, tTrap = w('n10', 8) - 0.2, tNow = w('n10', 12);
  const holdX = (S, T, face = 'hold') => {
    S.xr.face(face); S.xr.pinch(easeOut(clamp((T - tBlk) / 0.35))); S.xr.cheeks(easeOut(clamp((T - w('n10', 7)) / 0.3)) * (1 + 0.06 * Math.sin(T * 17)));
    S.xr.block(clamp((T - w('n10', 5) + 0.05) / 0.25) * (T < w('n10', 7) - 0.05 ? 0.999 : 1));
    S.xr.breathe(1.2 - 0.25 * smooth(tTrap, tTrap + 0.8, T)); S.xr.squeeze(0.55 * smooth(tTrap, tTrap + 0.5, T), T);
  };
  // 16. "But if you block your nose and mouth, all that push has nowhere to go.": the arm pinches; no-entry signs; the air
  //     rushes up and bounces round the throat; the pressure gauge climbs into the red
  add(ls('n10') - 0.1, DIO, (T, t, u, S, C) => {
    xray(S, T); holdX(S, T);
    S.xr.air('trap', T, { n: 26, speed: 1.4, t0: tTrap, size: 1.25, color: 0xffd0c0 });
    S.xr.gauge(true, lerp(0.12, 0.97, easeIn(smooth(tTrap, tNow + 0.4, T))), T);
    S.xr.throat(0.35 * smooth(tNow - 0.2, tNow + 0.3, T), T);
    cam(C, T, u, X(7, 40, 64), X(6.5, 40.5, 57), X(6.5, 40, 0), X(6.5, 41, 0), 44, 0.01 + 0.04 * smooth(tNow, tNow + 0.4, T));
  }, { labels: [{ text: '🚫 BLOCKED!', x: 0.5, y: 0.14, t0: w('n10', 5) - 0.05, color: '#ff8a8a' }, { text: '💥 NOWHERE TO GO', x: 0.5, y: 0.22, t0: tNow - 0.05, color: '#ffe11f' }] });
  // 17. "So it shoves back into your throat and your ears.": close on the head: the throat glows red; puffs shove up the
  //     tubes; the eardrums bulge
  const tThr = w('n11', 6) - 0.05, tEar = w('n11', 9) - 0.1;
  add(ls('n11') - 0.1, DIO, (T, t, u, S, C) => {
    xray(S, T); holdX(S, T, T < tThr ? 'hold' : 'ouch');
    const ek = smooth(tEar - 0.4, tEar + 0.25, T);
    S.xr.air('trap', T, { n: 26, speed: 1.4, t0: tTrap, size: 1.1, color: 0xffd0c0, ears: ek });
    S.xr.throat(Math.max(0.35, smooth(tThr - 0.1, tThr + 0.2, T)), T); S.xr.ears(ek, T);
    S.xr.gauge(true, 0.97, T); S.xr.block(1, 0.45);
    cam(C, T, u, X(-22, 46, 40), X(-19.5, 45.5, 35.5), X(0, 42.4, 1.5), X(0, 42.6, 1), 42, 0.015);
  }, { labels: [{ text: '😖 YOUR THROAT', x: 0.5, y: 0.14, t0: tThr, color: '#ff8a8a' }, { text: '👂 YOUR EARS', x: 0.5, y: 0.22, t0: tEar + 0.05, color: '#ffb070' }] });

  // ======== a real case ========
  const BED = (S) => S.bed;
  const manAt = (S, pose, face) => { const b = BED(S); return S.put(S.man, b.x, b.z, 0, { sit: true, lean: -0.22, ...pose }, face, 2.85 - 2 * 0.98 + 0.12); };
  const THROAT_HOLD = { armR: [-0.75, 0, -0.3], armL: [-0.55, 0, 0.25], head: [-0.05, 0.1, 0] };
  // 18. "Doctors once treated a man who held in a sneeze so hard,": the hospital room: the man in bed holding his throat;
  //     the doctor beside him with a clipboard
  add(ls('n12') - 0.1, HOSPFX, (T, t, u, S, C) => {
    hosp(S, T);
    manAt(S, THROAT_HOLD, 'sob');
    S.put(S.doc, H(1.4, 0, 0)[0], HOSP[1] - 4.4, -0.95, { armL: [-1.1, 0, 0.25], armR: [-0.4 + 0.15 * Math.sin(T * 3), 0, -0.1], head: [0.1, 0.25, 0] }, talk(T, 'n12', 'softTalk', 'serious'));
    S.clip.rotation.set(-S.doc.shL.rotation.x - 0.6, 0, -S.doc.shL.rotation.z);
    cam(C, T, u, H(-1.0, 6.2, 13.0), H(-1.2, 6.0, 11.0), H(-1.6, 4.4, -5.0), H(-1.8, 4.4, -5.2), 46, 0.008);
  }, { labels: [{ text: '📰 A REAL CASE', x: 0.5, y: 0.14, t0: w('n12', 0) - 0.05, color: '#ffffff' }, { text: '🏥 HELD IN A SNEEZE', x: 0.5, y: 0.22, t0: w('n12', 6) - 0.05, color: '#9fe8ff' }] });
  // 19. "he tore the back of his throat.": the neck x-ray on the light box; the doctor points; a red circle round the tear
  const tTore = w('n12', 13);
  add(w('n12', 11) - 0.1, HOSPFX, (T, t, u, S, C) => {
    hosp(S, T);
    const lb = S.lb; const pt = easeOut(clamp((T - (w('n12', 11) + 0.1)) / 0.4));
    S.put(S.doc, lb.x - 3.6, lb.z + 3.2, 2.35, { armR: [lerp(-0.4, -2.35, pt), 0, lerp(-0.1, -0.2, pt)], armL: [-1.1, 0, 0.25], head: [-0.1, -0.15, 0] }, 'serious');
    S.clip.rotation.set(-S.doc.shL.rotation.x - 0.6, 0, -S.doc.shL.rotation.z);
    const k = easeOut(clamp((T - tTore) / 0.25)); S.lightbox(k, k < 1 ? 0.6 + 0.4 * (k < 0.7 ? k / 0.7 * 1.25 : 1.25 - (k - 0.7) / 0.3 * 0.25) : 1);
    cam(C, T, u, [lb.x - 2.6, lb.y + 0.2, lb.z + 16], [lb.x - 1.8, lb.y + 0.5, lb.z + 13.5], [lb.x - 0.8, lb.y, lb.z], [lb.x - 0.4, lb.y + 0.4, lb.z], 42, 0.006);
  }, { labels: [{ text: '😬 A TEAR IN HIS THROAT', x: 0.5, y: 0.14, t0: tTore - 0.05, color: '#ff8a8a' }] });
  // 20. "That's super rare. But it's not worth it.": the man gives a sorry little thumbs up; the doctor wags a finger
  add(ls('n13') - 0.1, HOSPFX, (T, t, u, S, C) => {
    hosp(S, T); const wag = smooth(w('n13', 3) - 0.1, w('n13', 3) + 0.15, T);
    manAt(S, { armL: [-1.55, 0, 0.1], armR: [-0.4, 0, -0.2], head: [0, -0.1, 0] }, T < w('n13', 3) ? 'nervousGrin' : 'teary');
    S.put(S.doc, H(1.0, 0, 0)[0], HOSP[1] - 4.6, -0.75, { armR: [lerp(-0.4, -2.5, wag), 0, lerp(-0.1, -0.15 + 0.25 * Math.sin(T * 14), wag)], armL: [-1.1, 0, 0.25], head: [0, 0.2, 0.08 * Math.sin(T * 7) * wag] }, talk(T, 'n13', 'grumpTalk', 'serious'));
    S.clip.rotation.set(-S.doc.shL.rotation.x - 0.6, 0, -S.doc.shL.rotation.z);
    cam(C, T, u, H(-1.4, 5.6, 13.0), H(-1.5, 5.4, 11.8), H(-1.5, 4.4, -5), null, 44, 0.008);
  }, { labels: [{ text: '🍀 SUPER RARE', x: 0.5, y: 0.14, t0: w('n13', 1) - 0.05, color: '#3ecf8e' }, { text: '⚠️ BUT NOT WORTH IT', x: 0.5, y: 0.22, t0: w('n13', 3) - 0.05, color: '#ffe11f' }] });

  // ======== the myth ========
  const tSz = w('n14', 8) - 0.05, tMyth = w('n14', 11);
  // 21. "Oh, and your heart doesn't stop when you sneeze. That's a myth.": the heart monitor beeps on; the x-ray Max
  //     sneezes; the heart keeps beating; MYTH
  add(ls('n14') - 0.1, DIO, (T, t, u, S, C) => {
    xray(S, T); S.xr.ecg(true, T); S.xr.beat(T, 1.25);
    const sneezing = T > tSz - 0.4 && T < tSz + 0.6;
    S.xr.face(T < tSz - 0.4 ? 'happy' : T < tSz ? 'ahh' : T < tSz + 0.6 ? 'achoo' : 'happy');
    if (T > tSz) { S.xr.air('out', T, { n: 22, speed: 1.6, t0: tSz - 0.12, size: 1.3, color: 0xd8f2ff }); S.xr.spray([0, 40.8, 7.2], [0, -0.06, 1], T, tSz + 0.05, { speed: 30, spread: 0.3, size: 0.18, grav: 2, n: 120 }); }
    S.xr.breathe(sneezing ? lerp(1.0, -0.3, smooth(tSz, tSz + 0.2, T)) : 0.3 + 0.2 * Math.sin(T * 1.6));
    cam(C, T, u, X(-10, 34, 56), X(-9, 33, 50), X(-7.5, 32.5, 4), X(-7, 32, 3), 44, 0.01 + (T > tSz ? 0.15 * Math.exp(-(T - tSz) * 4) : 0));
  }, { labels: [{ text: '❤️ STILL BEATING', x: 0.5, y: 0.14, t0: w('n14', 5) - 0.05, color: '#ff8a9a' }], stamp: { text: 'MYTH! ❌', t0: tMyth - 0.02, y: 0.24, color: '#ff4a4a', hold: 1.0 } });

  // ======== the ending ========
  const tLet = w('n15', 1) - 0.05, tElb = w('n15', 6) - 0.25;
  const letGo = (T) => easeOut(clamp((T - tLet) / 0.35)), elb = (T) => easeOut(clamp((T - tElb) / 0.35));
  // 22. "So let it out. Into your elbow.": back behind the couch: he lets go of his nose, and up goes his elbow
  add(ls('n15') - 0.1, HOME, (T, t, u, S, C) => {
    room(S, T); const lg = letGo(T), e = elb(T);
    const ar = [lerp(lerp(PINCH[0], -0.55, lg), ELBOW[0], e), 0, lerp(lerp(PINCH[2], -0.1, lg), ELBOW[2], e)];
    maxAt(S, { armR: ar, head: [-0.25 * (1 - e) + 0.18 * e, -0.25 * e, 0], lean: 0.05 * e }, T < tLet ? 'holdIn' : e > 0.5 ? 'yawn' : 'gasp');
    faceCam(C, T, u, 3.8, 3.2, 40, 2.5, 2.4);
  }, { labels: [{ text: '💪 INTO YOUR ELBOW', x: 0.5, y: 0.14, t0: w('n15', 4) - 0.05, color: '#3ecf8e' }] });
  // 23. "Ah... CHOO!": the sneeze into the elbow; the couch jumps, the cushions fly, the dust swirls
  const tC = w('m2', 1) + 0.03;
  add(ls('m2') - 0.05, HOME, (T, t, u, S, C) => {
    room(S, T);
    const b = smooth(w('m2', 0) - 0.2, tC, T), aft = T > tC ? Math.exp(-(T - tC) * 6) : 0;
    maxAt(S, { armR: ELBOW, head: T < tC ? [-0.45 * b, -0.15, 0] : [0.45 * aft + 0.15, -0.3, 0], lean: T < tC ? -0.12 * b : 0.25 * aft, bob: 0.25 * aft }, T < tC ? 'yawn' : 'shut');
    const fly = T > tC ? Math.sin(clamp((T - tC) / 0.7) * Math.PI) : 0; S.cushion(fly, T > tC ? (T - tC) * 6 : 0);
    S.puff.clear(); const e = S.hand(S.max, true, 1.2); S.puff([e.x + 0.3, e.y + 0.2, e.z], T, tC, { cnt: 12, dur: 0.9, size: 1.6, spread: 1.6, rise: 0.4, op: 0.9, seed: 7, dir: [1, 0.2, 0], push: 1.2 });
    S.motes(T * (1 + 4 * aft), 1);
    cam(C, T, u, [MX + 3.6, 2.7, MZ + 3.8], [MX + 3.4, 2.65, MZ + 3.5], [MX - 0.3, 2.0, MZ - 0.3], null, 44, 0.01 + 0.3 * aft);
  }, { stamp: { text: 'ACHOO!', t0: tC, y: 0.16, color: '#ffffff' } });
  // 24. "Found you!": Lily pops up over the back of the couch, pointing right at him
  const tUp = ls('l1') - 0.12;
  const lilyUp = (S, T, pose = {}, face = 'hugeGrin') => { const k = easeOut(clamp((T - tUp) / 0.3));
    S.put(S.lily, COUCH[0] + 0.6, MZ - 0.3, Math.PI / 2, { lean: 0.42 * k, armR: [-1.6, 0, -0.1], armL: [-0.6, 0, 0.3], ...pose }, face, SEAT - 0.1 - 2.2 * (1 - k)); return k; };
  add(ls('l1') - 0.1, HOME, (T, t, u, S, C) => {
    room(S, T); S.cushion(0);
    lilyUp(S, T, {}, talk(T, 'l1', 'hugeGrin', 'grin'));
    maxAt(S, { armR: [-0.9, 0, -0.3], armL: [-0.6, 0, 0.2], head: [-0.35, 0, 0] }, 'shock');
    const lh = S.headPos(S.lily, 1.6); lh.x += 1.6; S.say(0, 'FOUND YOU!', lh, clamp((T - w('l1', 0)) / 0.2), 1.8);
    cam(C, T, u, [MX + 0.85, 3.4, MZ + 9.8], [MX + 0.8, 3.5, MZ + 9.0], [COUCH[0] + 1.5, 4.3, MZ], null, 50, 0.012);
  });
  // 25. "Max lost hide-and-seek." "Bless you!": wide; Lily cheers on the couch; Max grins sheepishly; Dad leans in the
  //     kitchen doorway with his mug: BLESS YOU!
  END = le('d1') + 0.25;
  add(ls('n16') - 0.1, HOME, (T, t, u, S, C, fx) => {
    room(S, T);
    const yay = Math.abs(Math.sin((T - ls('n16')) * 5));
    lilyUp(S, T + 10, { lean: 0.1, armR: [-2.8, 0, -0.5 - 0.2 * yay], armL: [-2.8, 0, 0.5 + 0.2 * yay], bob: 0.2 * yay }, 'laugh');
    maxAt(S, { armR: [-0.7, 0, -0.2], armL: [-0.7, 0, 0.2], head: [0.05, 0.1, 0.1] }, 'nervousGrin');
    const dk = easeOut(clamp((T - (ls('d1') - 0.35)) / 0.35));
    if (T > ls('d1') - 0.4) { S.put(S.dad, DOOR[0] + 0.4, DOOR[1] - 1.2 + 1.6 * dk, 0.1, { armR: [-1.3, 0, -0.2], armL: [-0.3, 0, 0.1], lean: 0.12 }, talk(T, 'd1', 'softTalk', 'smile')); S.grip(S.dad, S.mug);
      S.say(1, 'BLESS YOU!', S.headPos(S.dad, 1.8), clamp((T - w('d1', 0)) / 0.2), 2.2); }
    fx.fade = 0.45 * smooth(END, END + 0.6, T);
    cam(C, T, u, [14.2, 7.4, 10.8], [14.0, 7.6, 11.6], [7.4, 3.8, -4.6], [7.6, 4.2, -5.0], 50, 0.008);
  }, { labels: [{ text: '🏆 LILY WINS', x: 0.5, y: 0.14, t0: w('n16', 1) - 0.05, until: END - 0.1, color: '#ffe11f' }], card: true });
  return { shots };
}

// ================= 2D: labels, stamps, the end card =================
const FONT = (px) => `900 ${px}px Montserrat, 'Noto Color Emoji'`;
function pill(ctx, text, cx, cy, size, color, age) {
  const s = age < 0.08 ? 0.6 + 0.6 * (age / 0.08) : age < 0.18 ? 1.2 - 0.2 * ((age - 0.08) / 0.1) : 1;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.font = FONT(size); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let tw = ctx.measureText(text).width;
  const maxW = 920; if (tw + size * 1.2 > maxW) { size = Math.floor(size * (maxW - size * 1.2) / tw); ctx.font = FONT(size); tw = ctx.measureText(text).width; }
  const ph = size * 1.5, pw = tw + size * 1.2;
  ctx.fillStyle = 'rgba(10,18,36,0.8)';
  ctx.beginPath(); ctx.roundRect(-pw / 2, -ph / 2, pw, ph, ph / 2); ctx.fill();
  ctx.lineWidth = size * 0.08; ctx.strokeStyle = color; ctx.stroke();
  ctx.fillStyle = color; ctx.fillText(text, 0, size * 0.05);
  ctx.restore();
}
function bigText(ctx, text, x, y, px, color, maxW) {
  ctx.font = FONT(px);
  const tw = ctx.measureText(text).width;
  if (tw > maxW) { px = Math.floor(px * maxW / tw); ctx.font = FONT(px); }
  ctx.lineJoin = 'round'; ctx.lineWidth = px * 0.2; ctx.strokeStyle = '#000'; ctx.strokeText(text, x, y);
  ctx.fillStyle = color; ctx.fillText(text, x, y);
}
export function overlay(ctx, T, W, H, i) {
  const x = EXTRA[i];
  if (!x) return;
  if (x.chip) pill(ctx, '🤧 ' + x.chip, W / 2, H * 0.06, 50, '#ffe11f', T);
  if (x.labels) for (const l of x.labels) {
    if (T < l.t0 || (l.until && T > l.until)) continue;
    pill(ctx, l.text, W * l.x, H * l.y, 58, l.color || '#ffffff', T - l.t0);
  }
  if (x.stamp && T >= x.stamp.t0) {
    const a = T - x.stamp.t0, hold = x.stamp.hold ?? 1.2, s = a < 0.1 ? 2.2 - 1.2 * (a / 0.1) : 1, op = 1 - clamp((a - hold) / 0.3);
    if (op > 0) {
      ctx.save(); ctx.globalAlpha = op; ctx.translate(W / 2, H * x.stamp.y); ctx.rotate(-0.08); ctx.scale(s, s);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      bigText(ctx, x.stamp.text, 0, 0, 150, x.stamp.color, W * 0.86);
      ctx.restore();
    }
  }
  if (x.card) {
    const a = clamp((T - END) / 0.35);
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    bigText(ctx, '🤧 EXPLAINED #8', W / 2, H * 0.33, 84, '#9fe8ff', W * 0.86);
    bigText(ctx, 'WHY YOU SHOULD NEVER', W / 2, H * 0.42, 84, '#ffffff', W * 0.88);
    bigText(ctx, 'HOLD IN A SNEEZE', W / 2, H * 0.5, 120, '#ffe11f', W * 0.88);
    pill(ctx, 'FOLLOW FOR #9 👆', W / 2, H * 0.61, 60, '#ffffff', 1);
    ctx.restore();
  }
}
