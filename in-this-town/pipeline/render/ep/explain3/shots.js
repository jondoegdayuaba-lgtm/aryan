// Shot list for "Explained #3: What happens if you swallow gum?". Story in the living room, science in the dioramas
// (the stomach, then the intestine tunnel), labels, stamps, a calendar and a myth-vs-fact card drawn over the picture,
// and an end card. Staging: the little brother stands at KP by the coffee table; the big brother sits on the sofa at BP.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeHome, SOFA, TABLE, LAB, GUT } from './sets.js';

export const makers = { home: () => makeHome() };
export const captionStyle = { size: 96, weight: 900, stroke: 0.16, shadow: 0.5, y: 0.73, color: '#ffffff', voiceColor: '#ffe11f', voiceScale: 1.2 };
export const style = { roblox: true };

const EXTRA = [];   // per-shot 2D extras
const SCR = {};     // screen positions written by the shots each frame
let END = 0, CAL = null, CMP = null;

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s, le = (id) => line(id).e, w = (id, i) => line(id).words[i].s;
  const D = TL.duration;
  const shots = [];
  const add = (start, fx, run, x2 = null) => { EXTRA[shots.length] = x2; shots.push({ start, set: 'home', fx, run }); };
  const cam = (C, T, u, a, b, la, lb, fov = 42, shake = 0.02, e = ease) => {
    const k = e(clamp(u)); const p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    C.position.set(p[0] + noise1(T * 0.9, 1) * shake, p[1] + noise1(T * 0.8, 2) * shake, p[2] + noise1(T * 0.7, 3) * shake);
    C.up.set(0, 1, 0); C.lookAt(l[0] + noise1(T * 0.6, 4) * shake * 0.6, l[1] + noise1(T * 0.5, 5) * shake * 0.6, l[2]);
    C.fov = fov; C.near = 0.1; C.far = 6000; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
  };
  const camV = (C, T, p, l, fov = 50, shake = 0.02) => {
    C.position.set(p.x + noise1(T * 0.9, 1) * shake, p.y + noise1(T * 0.8, 2) * shake, p.z + noise1(T * 0.7, 3) * shake);
    C.up.set(0, 1, 0); C.lookAt(l); C.fov = fov; C.near = 0.05; C.far = 6000; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
  };
  const HOME = { exposure: 1.02, bloom: [0.28, 0.5, 0.88], vignette: 0.3, sat: 1.12 };
  const LABFX = { exposure: 1.0, bloom: [0.45, 0.5, 0.8], vignette: 0.5, sat: 1.15 };
  const face = (from, to) => Math.atan2(to[0] - from[0], to[1] - from[1]);
  const KP = [-4.6, -1.8], BP = [SOFA[0] + 2.6, SOFA[1] + 0.35], KS = [SOFA[0] - 1.7, SOFA[1] + 0.35];
  const headOf = (c) => { c.root.updateMatrixWorld(true); const m = new THREE.Vector3(); c.head.getWorldPosition(m); m.y += 0.6 * c.root.scale.y; return m; };
  // a camera at a head: offset [dx, dy, dz] from it (a -> b over the shot), looking at the head + lo
  const aim = (C, T, u, c, a, b, lo = [0, -0.3, 0], fov = 40, shake = 0.012) => {
    const h = headOf(c); const k = ease(clamp(u)); const o = lerpV(a, b ?? a, k);
    camV(C, T, new THREE.Vector3(h.x + o[0], h.y + o[1], h.z + o[2]), new THREE.Vector3(h.x + lo[0], h.y + lo[1], h.z + lo[2]), fov, shake);
  };
  // over the shoulder: the camera beyond the front head, on the line from the back head; look between them (mix 1 = the back head)
  const ots = (C, T, front, back, dist, side, up, mix, fov, shake = 0.012) => {
    const f = headOf(front), b = headOf(back); const d = f.clone().sub(b); d.y = 0; d.normalize();
    const pr = new THREE.Vector3(-d.z, 0, d.x);
    const p = f.clone().addScaledVector(d, dist).addScaledVector(pr, side); p.y += up;
    camV(C, T, p, f.clone().lerp(b, mix), fov, shake);
    return p;
  };
  const L = (x, y, z) => [LAB[0] + x, y, LAB[1] + z];
  const toScr = (C, v) => { const p = v.clone().project(C); return [(p.x + 1) / 2, (1 - p.y) / 2]; };
  const home = (S) => { S.reset(); };
  const kidRY = 0.3;
  const kid = (S, pose = {}, fc = 'neutral', ry = kidRY) => S.put(S.kid, KP[0], KP[1], ry, pose, fc);
  const bro = (S, pose = {}, fc = 'neutral', pad = true) => {
    S.put(S.bro, BP[0], BP[1], -0.18, { sit: true, armL: [-0.9, 0, 0.3], armR: [-0.9, 0, -0.3], ...pose }, fc, 0.72);
    if (pad) { const a = S.hand(S.bro, true), b = S.hand(S.bro, false); S.pad.visible = true; S.pad.position.copy(a).add(b).multiplyScalar(0.5); S.pad.rotation.set(-0.5, -0.18, 0); }
  };
  const HANDS_HEAD = { armL: [-2.85, 0, -0.42], armR: [-2.85, 0, 0.42] };

  // ===== THE GULP =====
  // 1. "This kid just swallowed his gum.": a big pink bubble... pop... gulp
  const tPop = 0.75, tGulp = w('n01', 3);
  add(0, HOME, (T, t, u, S, C) => {
    home(S);
    const pre = T < tPop;
    kid(S, { head: [-0.05, 0, 0] }, pre ? 'kiss' : T < tGulp - 0.05 ? 'shock' : 'gasp');
    if (pre) { S.bubble.visible = true; S.bubble.scale.setScalar(lerp(0.25, 1.15, easeOut(clamp(T / tPop)))); }
    const pk = (T - tPop) / 0.3; S.burst([0, 0, 0], 1, 0);
    if (pk > 0 && pk < 1) { S.kid.root.updateMatrixWorld(true); const m = S.kid.head.localToWorld(new THREE.Vector3(0, 0.36, 1.2)); S.burst([m.x, m.y, m.z], 2.4, 1 - pk, T); }
    cam(C, T, u, [KP[0] + 1.2, 3.8, KP[1] + 6.4], [KP[0] + 1.0, 3.75, KP[1] + 5.2], [KP[0] + 0.1, 3.55, KP[1]], null, 38, pk > 0 && pk < 0.4 ? 0.06 : 0.012);
  }, { stamp: { text: 'GULP! 😳', t0: tGulp + 0.05, color: '#ff8ac0', y: 0.2 } });
  // 2. "And his big brother says it'll stay in his stomach for seven years.": the brother, on the sofa with his game
  add(ls('n02') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    kid(S, {}, 'worried', face(KP, BP));
    const turn = smooth(w('n02', 3) - 0.1, w('n02', 3) + 0.3, T);
    bro(S, { head: [0.1, lerp(0, -0.55, turn), 0] }, turn > 0.5 ? 'smirk' : 'neutral');
    ots(C, T, S.kid, S.bro, lerp(4.8, 4.2, ease(u)), -0.5, 0.9, 0.92, 29);
  }, { labels: [{ text: '7 YEARS?! 📅', x: 0.5, y: 0.16, t0: w('n02', 11), color: '#ffe11f' }] });
  // 3. "Seven years, dude! It'll still be in there when you're fifteen!": the brother, pointing, loving it
  add(ls('b1') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    bro(S, { armR: [-1.55, 0, -0.35], head: [0.05, -0.45, 0] }, T < w('b1', 3) ? 'laugh' : 'grin', false);
    S.pad.visible = true; { const b = S.hand(S.bro, false); S.pad.position.copy(b); S.pad.rotation.set(-0.5, 0, 0.3); }
    aim(C, T, u, S.bro, [-2.2, 0.1, 6.8], [-1.9, 0.0, 6.0], [0.15, -0.55, 0], 40);
  }, { stamp: { text: 'AGE 15?! 😱', t0: w('b1', 10), color: '#ffe11f', y: 0.18 } });
  // 4. "Nooo!": the little brother screams; a crash zoom; an x-ray glow on his tummy
  add(ls('k1') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    kid(S, { ...HANDS_HEAD, head: [-0.2, 0, 0], bob: Math.abs(Math.sin(T * 14)) * 0.08 }, 'scream');
    S.belly.material.opacity = 0.65 * (0.6 + 0.4 * Math.sin(T * 10)) * smooth(ls('k1') + 0.3, ls('k1') + 0.8, T);
    cam(C, T, u, [KP[0] + 1.6, 4.0, KP[1] + 10.5], [KP[0] + 0.7, 3.5, KP[1] + 5.4], [KP[0] + 0.1, 3.0, KP[1]], null, 40, 0.05, easeOut);
  });
  // 5. "Relax. That's a myth.": time stops on his scream
  const tFreeze = ls('n03') - 0.1;
  add(tFreeze, HOME, (T, t, u, S, C, fx) => {
    home(S);
    kid(S, { ...HANDS_HEAD, head: [-0.2, 0, 0] }, 'scream');
    S.belly.material.opacity = 0.5;
    fx.sat = 0.5;
    cam(C, T, 0, [KP[0] + 0.7, 3.5, KP[1] + 5.4], null, [KP[0] + 0.1, 3.0, KP[1]], null, 40, 0);
  }, { pause: true, stamp: { text: 'MYTH ❌', t0: w('n03', 3), color: '#ff5a5a', y: 0.2 } });
  // 6. "Here's what really happens.": dive into his tummy
  const tDive = w('n03', 4) - 0.05, tLab = le('n03') + 0.12;
  add(tDive, HOME, (T, t, u, S, C, fx) => {
    home(S);
    kid(S, { ...HANDS_HEAD, head: [-0.2, 0, 0] }, 'scream');
    const k = clamp((T - tDive) / (tLab - tDive));
    S.belly.material.opacity = 0.5 + 0.5 * k; S.belly.scale.setScalar(1.5 + 2 * k);
    fx.flash = 0.8 * smooth(0.75, 1, k);
    cam(C, T, k, [KP[0] + 0.7, 3.3, KP[1] + 5.4], [KP[0] + 0.15, 2.4, KP[1] + 1.0], [KP[0] + 0.1, 2.6, KP[1]], [KP[0], 2.3, KP[1]], 40, 0.01, easeIn);
  });

  // ===== THE STOMACH =====
  const dropK = (T) => clamp((T - tLab) / (le('n04') + 0.5 - tLab));
  const tMelt0 = w('n05', 7) - 0.2, tMelt1 = ls('n06') + 1.2;
  const meltK = (T) => clamp((T - tMelt0) / (tMelt1 - tMelt0));
  const tGo0 = w('n08', 2), tGo1 = le('n08') + 0.25;
  const goK = (T) => clamp((T - tGo0) / (tGo1 - tGo0));
  const stom = (S, T, o = {}) => { S.reset(); S.stomach.set(T, { drop: dropK(T), melt: meltK(T), gumGo: goK(T), squeeze: o.squeeze ?? 0 }); };
  const gumScr = (S, C) => { SCR.gum = toScr(C, S.stomach.gum.getWorldPosition(new THREE.Vector3())); };
  // 7. "First, the gum slides down into your stomach, just like food.": the way in, food tumbling down, the gum last
  add(tLab, LABFX, (T, t, u, S, C, fx) => {
    stom(S, T);
    fx.flash = 0.8 * (1 - clamp(t / 0.25));
    cam(C, T, u, L(11, 3, 12.5), L(9.5, 2, 11.5), L(-5, 5, -1.5), L(-3, -2, 0), 52, 0.02);
    gumScr(S, C);
  }, { labels: [{ text: 'STOMACH', x: 0.5, y: 0.14, t0: w('n04', 7), color: '#ffb3c6' }, { text: 'GUM 🫧', at: 'gum', dy: -0.08, t0: w('n04', 2) + 0.6, color: '#ff8ac0' }] });
  // 8. "Your stomach is full of acid that melts food into mush.": low over the bubbling acid; the food melts
  add(ls('n05') - 0.1, LABFX, (T, t, u, S, C) => {
    stom(S, T);
    cam(C, T, u, L(8, -2.8, 11), L(6.5, -3.4, 9.5), L(-1.5, -6.2, 0), null, 50, 0.015);
    gumScr(S, C);
  }, { labels: [{ text: 'ACID 🧪', x: 0.5, y: 0.16, t0: w('n05', 5), color: '#c8ff4a' }, { text: 'MUSH 🤢', x: 0.5, y: 0.25, t0: w('n05', 10), color: '#e8c88a' }] });
  // 9. "But gum is made of a rubbery base that the acid can't break down.": the gum, close, bobbing, unharmed
  add(ls('n06') - 0.1, LABFX, (T, t, u, S, C) => {
    stom(S, T);
    const gp = S.stomach.gum.getWorldPosition(new THREE.Vector3());
    camV(C, T, new THREE.Vector3(gp.x + 4.2, gp.y + 2.0, gp.z + 6.2 - u * 1.2), new THREE.Vector3(gp.x, gp.y + 0.2, gp.z), 44, 0.012);
    gumScr(S, C);
  }, { labels: [{ text: 'RUBBERY GUM BASE 💪', x: 0.5, y: 0.15, t0: w('n06', 6), color: '#ff8ac0' }, { text: "ACID CAN'T BREAK IT ❌", x: 0.5, y: 0.24, t0: w('n06', 11), color: '#c8ff4a' }] });
  // 10. "So does it just stay there? Nope.": wide; the gum alone on the acid
  add(ls('n07') - 0.1, LABFX, (T, t, u, S, C) => {
    stom(S, T);
    cam(C, T, u, L(13, 7, 13), L(12, 6.4, 12.5), L(0, -4.5, 0), null, 54, 0.012);
  }, { labels: [{ text: 'STAYS 7 YEARS? 🤔', x: 0.5, y: 0.16, t0: ls('n07'), until: w('n07', 6) - 0.05, color: '#ffffff' }], stamp: { text: 'NOPE ✋', t0: w('n07', 6), color: '#ffe11f', y: 0.2 } });
  // 11. "Your stomach squeezes everything along, gum included.": the walls squeeze; everything slides to the way out
  add(ls('n08') - 0.1, LABFX, (T, t, u, S, C) => {
    stom(S, T, { squeeze: smooth(ls('n08'), w('n08', 2), T) });
    const gp = S.stomach.gum.getWorldPosition(new THREE.Vector3());
    camV(C, T, new THREE.Vector3(gp.x - 7, gp.y + 4.5, gp.z + 10), new THREE.Vector3(gp.x + 2, gp.y - 0.5, gp.z), 50, 0.03);
    gumScr(S, C);
  }, { labels: [{ text: 'SQUEEZE! 🤏', x: 0.5, y: 0.15, t0: w('n08', 2), color: '#ffe11f' }, { text: 'GUM 🫧', at: 'gum', dy: -0.08, t0: w('n08', 5), color: '#ff8ac0' }] });

  // ===== THE INTESTINES =====
  const tGut0 = ls('n09') - 0.15, tOut = w('n10', 7), tEnd = le('n10') + 0.15;
  const gutPos = (T) => T < ls('n10') ? lerp(0.03, 0.62, clamp((T - tGut0) / (ls('n10') - tGut0))) : lerp(0.62, 0.995, easeIn(clamp((T - ls('n10')) / (tOut + 0.3 - ls('n10')))));
  const gutCam = (S, C, T, pos, back = 0.022, fov = 62) => {
    const g = S.gut; const a = g.at(clamp(pos - back)), b = g.at(clamp(pos + 0.004));
    a.y += 0.6; b.y -= g.RT * 0.3;
    camV(C, T, a, b, fov, 0.03);
    SCR.gum = toScr(C, g.gum.getWorldPosition(new THREE.Vector3()));
  };
  // 12. "It rides through your intestines with everything else.": the water slide
  add(tGut0, LABFX, (T, t, u, S, C, fx) => {
    S.reset(); const p = gutPos(T); S.gut.set(T, { pos: p });
    fx.flash = 0.7 * (1 - clamp(t / 0.25));
    gutCam(S, C, T, p);
  }, { labels: [{ text: 'INTESTINES 🌀', x: 0.5, y: 0.15, t0: w('n09', 4), color: '#ffb3c6' }] });
  // 13. "And a day or two later, it comes out the other end.": the calendar flips; the light at the end; bye, gum
  CAL = { t0: ls('n10') - 0.1, flip: w('n10', 4), t1: w('n10', 7) - 0.05 };
  add(ls('n10') - 0.1, LABFX, (T, t, u, S, C, fx) => {
    S.reset(); const p = gutPos(T); S.gut.set(T, { pos: p });
    fx.flash = 0.9 * smooth(tOut + 0.1, tEnd, T);
    gutCam(S, C, T, Math.min(p, 0.975), 0.03, 62);
  }, { cal: true, labels: [{ text: '👋 BYE, GUM!', x: 0.5, y: 0.18, t0: w('n10', 8), color: '#ffffff' }] });

  // ===== BACK HOME =====
  // 14. "Ewww!": the little brother, grossed out and laughing; his brother cracking up behind
  add(ls('k2') - 0.1, HOME, (T, t, u, S, C, fx) => {
    home(S);
    fx.flash = 0.9 * (1 - clamp(t / 0.3));
    bro(S, { lean: 0.15, head: [0.1, -0.5, 0] }, 'laugh', false);
    const toBro = face(KP, BP) + Math.PI;
    kid(S, { armL: [-1.2, 0, -0.5], armR: [-1.2, 0, 0.5], lean: -0.12, head: [-0.15, 0, 0] }, T < ls('k2') + 0.8 ? 'yell' : 'laugh', toBro - 0.35);
    ots(C, T, S.kid, S.bro, lerp(5.6, 5.0, ease(u)), 1.3, 0.3, 0.45, 46, 0.015);
  });
  // 15. "A day or two. Not seven years.": the myth-vs-fact card over a relieved little brother
  CMP = { t0: ls('n11') - 0.05, fact: w('n11', 0), myth: w('n11', 4) };
  add(ls('n11') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    kid(S, { armL: [-2.9, 0, -0.6], armR: [-2.9, 0, 0.6] }, 'happy');
    cam(C, T, u, [KP[0] + 1.2, 4.2, KP[1] + 8.0], [KP[0] + 1.0, 4.1, KP[1] + 7.2], [KP[0] + 0.1, 3.2, KP[1]], null, 42, 0.01);
  }, { cmp: true });
  // 16. "Just don't swallow a whole pack at once.": he picks up the whole pack, eyes gleaming
  const tGrab = w('n12', 2);
  add(ls('n12') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    const k = smooth(tGrab - 0.3, tGrab + 0.3, T);
    kid(S, { armR: [lerp(-0.25, -1.25, k), 0, lerp(0.75, 0.2, k)], lean: lerp(0.12, 0, k) }, k > 0.5 ? 'smirk' : 'starry', kidRY);
    { const h = S.hand(S.kid, true); const P = new THREE.Vector3(...S.PACK).lerp(new THREE.Vector3(h.x, h.y + 0.2, h.z), easeOut(k)); S.pack.position.copy(P); S.pack.rotation.set(0.25 * k, -0.3 - 0.5 * k, 0.2 * k); }
    aim(C, T, u, S.kid, [2.0, 0.1, 6.4], [1.7, 0.0, 5.7], [0.45, -0.6, 0], 42);
  }, { labels: [{ text: '⚠️ NOT THE WHOLE PACK!', x: 0.5, y: 0.16, t0: w('n12', 4), color: '#ffe11f' }] });
  // 17. "A giant ball of gum can get stuck,": the tunnel, blocked, a red warning light
  add(w('n12', 8) - 0.1, LABFX, (T, t, u, S, C, fx) => {
    S.reset(); S.gut.set(T, { ball: true, bpos: 0.5 });
    fx.flash = 0.6 * (1 - clamp(t / 0.25));
    const a = S.gut.at(0.5 - 0.1 + u * 0.012), b = S.gut.at(0.5); a.y += 0.5;
    camV(C, T, a, b, 60, 0.04);
  }, { stamp: { text: 'STUCK! 🚫', t0: w('n12', 15), color: '#ff5a5a', y: 0.2 } });
  // 18. "...and that means a trip to the doctor.": he puts the pack down, very carefully
  add(w('n12', 16) - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    const k = smooth(w('n12', 18), le('n12') - 0.1, T);
    kid(S, { armR: [lerp(-1.25, -0.25, k), 0, lerp(0.2, 0.75, k)], lean: lerp(0, 0.12, k) }, 'nervous', kidRY);
    { const h = S.hand(S.kid, true); const P = new THREE.Vector3(h.x, h.y + 0.2, h.z).lerp(new THREE.Vector3(...S.PACK), ease(k)); S.pack.position.copy(P); S.pack.rotation.set(0.25 * (1 - k), -0.8 + 0.5 * k, 0.2 * (1 - k)); }
    aim(C, T, u, S.kid, [1.8, 0.1, 6.0], [1.5, 0.0, 5.4], [0.4, -0.6, 0], 42);
  }, { labels: [{ text: '🩺 DOCTOR', x: 0.5, y: 0.16, t0: w('n12', 23) - 0.1, color: '#9fe3ff' }] });
  // 19. "As for his brother?": whip to the sofa
  add(ls('n13') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    bro(S, {}, 'stare');
    const wp = 1 - easeOut(clamp(t / 0.35)); const h = headOf(S.bro);
    camV(C, T, new THREE.Vector3(h.x - 2.0 - wp * 6, h.y + 0.1, h.z + 7.4 - u * 0.8), new THREE.Vector3(h.x + 0.2 - wp * 9, h.y - 0.9, h.z), 40, 0.01);
  });
  // 20. "Wait. So the gum I swallowed in first grade... is gone?": he looks down at his tummy; it dawns on him
  add(ls('b2') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    const look = smooth(w('b2', 3) - 0.2, w('b2', 3) + 0.2, T) * (1 - smooth(w('b2', 9) - 0.2, w('b2', 9) + 0.1, T));
    bro(S, { head: [look * 0.55, 0, 0], armL: [-0.6, 0, 0.2], armR: [lerp(-0.6, -0.9, look), 0, -0.4] }, T < w('b2', 9) ? (look > 0.5 ? 'worried' : 'stare') : 'gasp', false);
    S.bellyB.material.opacity = 0.5 * look * (0.6 + 0.4 * Math.sin(T * 8));
    aim(C, T, u, S.bro, [-1.3, -0.4, 5.6], [-1.1, -0.5, 4.6], [0.15, -0.7, 0], 40);
  }, { labels: [{ text: 'FIRST GRADE 🎒', x: 0.5, y: 0.16, t0: w('b2', 7) - 0.1, color: '#9fe3ff' }] });
  // 21. "He'd been worried about it for seven years.": he hugs his tummy, happy tears; the little brother facepalms
  add(ls('n14') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    bro(S, { armL: [-0.75, 0, 0.75], armR: [-0.75, 0, -0.75], head: [-0.1, 0, Math.sin(T * 3) * 0.06] }, 'gladCry', false);
    S.put(S.kid, KS[0], KS[1], 0.25, { sit: true, armL: [-0.9, 0, 0.3], armR: [-2.5, 0, -0.55], head: [0.15, 0.3, 0] }, 'annoyed', 1.0);
    cam(C, T, u, [SOFA[0] - 6.4, 5.2, SOFA[1] + 8.2], [SOFA[0] - 5.8, 5.0, SOFA[1] + 7.4], [SOFA[0] + 0.6, 4.1, SOFA[1]], null, 42, 0.01);
  }, { labels: [{ text: '7 YEARS OF WORRYING 😅', x: 0.5, y: 0.16, t0: w('n14', 6) - 0.1, color: '#ffe11f' }] });
  // 22. end card
  END = le('n14') + 0.25;
  add(END, HOME, (T, t, u, S, C, fx) => {
    home(S);
    bro(S, { armL: [-0.75, 0, 0.75], armR: [-0.75, 0, -0.75] }, 'happy', false);
    S.put(S.kid, KS[0], KS[1], 0.25, { sit: true, armL: [-0.9, 0, 0.3], armR: [-0.9, 0, -0.3], head: [0, 0.4, 0] }, 'laugh', 1.0);
    fx.fade = 0.5 * smooth(0, 0.4, t);
    cam(C, T, u, [SOFA[0] - 6.8, 5.2, SOFA[1] + 8.6], [SOFA[0] - 7.8, 5.8, SOFA[1] + 10.5], [SOFA[0] + 1.3, 4.0, SOFA[1]], null, 44, 0.008);
  }, { card: true });
  return { shots };
}

// ================= 2D: labels, stamps, the calendar, the myth/fact card, the end card =================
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
function calendar(ctx, W, H, T) {
  if (!CAL || T < CAL.t0 || T > CAL.t1 + 0.3) return;
  const a = clamp((T - CAL.t0) / 0.15) * (1 - clamp((T - CAL.t1) / 0.3));
  const day = T < CAL.flip ? 1 : 2, fk = clamp((T - CAL.flip) / 0.18);
  ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, H * 0.3);
  const w = 380, h = 400;
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 36); ctx.fill();
  ctx.fillStyle = '#e0453a'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, 110, [36, 36, 0, 0]); ctx.fill();
  ctx.fillStyle = '#2a2a2e'; for (const sx of [-110, 110]) { ctx.beginPath(); ctx.roundRect(sx - 14, -h / 2 - 30, 28, 70, 14); ctx.fill(); }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff'; ctx.font = FONT(64); ctx.fillText('DAY', 0, -h / 2 + 58);
  const s = T >= CAL.flip ? 1 + 0.25 * (1 - fk) : 1;
  ctx.save(); ctx.translate(0, 50); ctx.scale(s, s); ctx.fillStyle = '#2a2a2e'; ctx.font = FONT(230); ctx.fillText(String(day), 0, 10); ctx.restore();
  ctx.restore();
}
function mythCard(ctx, W, H, T) {
  if (!CMP || T < CMP.t0) return;
  const a = clamp((T - CMP.t0) / 0.2);
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const rowY = [H * 0.14, H * 0.25];
  // fact first (said first), then the myth crossed out
  const fk = clamp((T - CMP.fact) / 0.15), mk = clamp((T - CMP.myth) / 0.15);
  if (fk > 0) pill(ctx, '✅  1–2 DAYS', W / 2, rowY[0], 74, '#7dffb0', T - CMP.fact);
  if (mk > 0) {
    pill(ctx, '❌  7 YEARS', W / 2, rowY[1], 74, '#ff5a5a', T - CMP.myth);
    const sk = clamp((T - CMP.myth - 0.2) / 0.25);
    ctx.strokeStyle = '#ff5a5a'; ctx.lineWidth = 14; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(W / 2 - 230, rowY[1]); ctx.lineTo(W / 2 - 230 + 460 * sk, rowY[1]); ctx.stroke();
  }
  ctx.restore();
}
export function overlay(ctx, T, W, H, i) {
  const x = EXTRA[i];
  if (!x) return;
  if (x.cal) calendar(ctx, W, H, T);
  if (x.cmp) mythCard(ctx, W, H, T);
  if (x.labels) for (const l of x.labels) {
    if (T < l.t0 || (l.until && T > l.until)) continue;
    let px = l.x, py = l.y;
    if (l.at && SCR[l.at]) { px = clamp(SCR[l.at][0], 0.3, 0.7); py = clamp(SCR[l.at][1] + (l.dy || 0), 0.1, 0.6); }
    pill(ctx, l.text, W * px, H * py, 58, l.color || '#ffffff', T - l.t0);
  }
  if (x.stamp && T >= x.stamp.t0) {
    const a = T - x.stamp.t0, s = a < 0.1 ? 2.2 - 1.2 * (a / 0.1) : 1, op = 1 - clamp((a - 1.2) / 0.3);
    if (op > 0) {
      ctx.save(); ctx.globalAlpha = op; ctx.translate(W / 2, H * x.stamp.y); ctx.rotate(-0.08); ctx.scale(s, s);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      bigText(ctx, x.stamp.text, 0, 0, 150, x.stamp.color, W * 0.86);
      ctx.restore();
    }
  }
  if (x.pause) {
    ctx.save(); ctx.globalAlpha = 0.85; ctx.fillStyle = '#ffffff';
    ctx.fillRect(W - 120, 120, 22, 70); ctx.fillRect(W - 86, 120, 22, 70); ctx.restore();
  }
  if (x.card) {
    const a = clamp((T - END) / 0.35);
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    bigText(ctx, '🫧 EXPLAINED #3', W / 2, H * 0.34, 84, '#ff8ac0', W * 0.86);
    bigText(ctx, 'WHAT HAPPENS IF YOU', W / 2, H * 0.43, 84, '#ffffff', W * 0.88);
    bigText(ctx, 'SWALLOW GUM?', W / 2, H * 0.5, 110, '#ffe11f', W * 0.88);
    pill(ctx, 'FOLLOW FOR #4 👆', W / 2, H * 0.61, 60, '#ffffff', 1);
    ctx.restore();
  }
}
