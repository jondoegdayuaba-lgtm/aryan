// Shot list for "In This Town - The House That Wouldn't Let Go" (Part 48). Mystery, then heartfelt.
// Bright Roblox style, the camera always moving: a wide to open each place, slow push-ins while the mystery builds,
// close with a little shake on each shock, back out wide when the town reacts, a face held on every emotional beat.
// Hook first: Finn's face pressed to his bedroom window (his tin can beside it, its string hanging cut), then my guilty
// face. The bell rings under "In this town". THE LOOP CLUE: every street shot before l22 shows the string between our
// two bedroom windows cut, each half hanging limp from its can (never pointed at); l08's flashback has it whole and
// taut; l22 is the reveal (the two cut ends, then a quick flash of me cutting it); from l24 on it is whole with a knot.
// The last line ends on the warm street pulling back, the knotted string running off over the hills; it loops to the hook.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, clamp, noise1 } from '/src/lib.js';
import { makeStreet48, makeMarble, makeKitchen48, MYH, FH, SIDE_Z, MYWIN, FWIN, DECK, PORCH_Z, STEP_Z, WALK, MYCAN, FCAN, NEIGH, ORTIZ_H, KNOT_X } from './sets.js';

export const makers = { street: () => makeStreet48(), marble: () => makeMarble(), kitchen: () => makeKitchen48() };
export const captionStyle = { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.35,
  emoji: { house: '🏠', marble: '🔮', tree: '🌳', bathtub: '🛁', bone: '🦴', grandpa: '👴', grandma: '👵', 'tin-can': '🥫', phone: '☎️', eight: '🕗',
    truck: '🚚', keys: '🔑', key: '🔑', ladder: '🪜', door: '🚪', string: '🧵', cookie: '🍪', friends: '🤝', rings: '🔔', miles: '🗺️', click: '🔓' } };
export const chipStyle = { y: 0.155 };
export const style = { roblox: true };

// ---------- text pops (drawn over the picture) ----------
const POPS = [];
export function overlay(g, T, W, H) {
  for (const p of POPS) {
    if (T < p.t0 || T > p.t1) continue;
    const age = T - p.t0, left = p.t1 - T;
    let sc = age < 0.09 ? 0.5 + 0.7 * (age / 0.09) : age < 0.18 ? 1.2 - 0.2 * ((age - 0.09) / 0.09) : 1;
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
  const faceCam = (C, T, u, c, { d0 = 6.6, d1 = 5.9, side = 0.25, dy = 0.2, ly = 0, ox = 0, fov = 40, shake = 0.005, e = ease } = {}) => {
    const h = headOf(c), a = c.root.rotation.y + side, k = c.root.scale.x / 0.86;
    const p = (d) => [h[0] + Math.sin(a) * d * k + ox, h[1] + dy * k, h[2] + Math.cos(a) * d * k];
    cam(C, T, u, p(d0), p(d1), [h[0] + ox, h[1] + ly * k, h[2]], null, fov, shake, e);
  };
  const cblink = (T, f, every = 3.1, ph = 0) => (((T + ph) % every) < 0.13 ? 'sleepSmile' : f);
  const sm = (x) => { const t = clamp(x); return t * t * (3 - 2 * t); };
  const shots = [];
  const DBG = typeof location !== 'undefined' && location.search.includes('dbgprint');
  const dbgNear = (S, C) => {
    S.scene.updateMatrixWorld(true); C.updateMatrixWorld(true); const P = C.position, B = new THREE.Box3(), out = [];
    S.scene.traverseVisible((o) => { if (!o.isMesh && !o.isSprite) return; B.setFromObject(o); const d = B.distanceToPoint(P); if (d < 2.5 && B.max.x - B.min.x < 200) out.push(`${o.type} d=${d.toFixed(2)} col=${o.material && o.material.color && o.material.color.getHexString()} ${B.min.toArray().map((v) => v.toFixed(1))} ${B.max.toArray().map((v) => v.toFixed(1))}`); });
    const rc = new THREE.Raycaster(); const hits = [];
    for (const [sx, sy] of [[0, 0], [0, 0.5], [0, -0.5]]) { rc.setFromCamera(new THREE.Vector2(sx, sy), C); const hs = rc.intersectObjects(S.scene.children, true).filter((h) => h.object.visible).slice(0, 3); hits.push(`[${sx},${sy}] ` + hs.map((h) => `${h.distance.toFixed(1)}:${h.object.type}:${h.object.material && h.object.material.color && h.object.material.color.getHexString()}@${h.point.toArray().map((v) => v.toFixed(1))}`).join(' | ')); }
    const dir = new THREE.Vector3(); C.getWorldDirection(dir);
    console.warn('DBG cam', P.toArray().map((v) => v.toFixed(2)).join(','), 'dir', dir.toArray().map((v) => v.toFixed(2)).join(','), 'fov', C.fov, '\n' + out.join('\n') + '\n' + hits.join('\n'));
  };
  const add = (start, set, fx, run, extra = {}) => shots.push({ start, set, fx, run: DBG ? (T, t, u, S, C, f) => { run(T, t, u, S, C, f); dbgNear(S, C); } : run, ...extra });
  const pop = (t0, t1, text, o = {}) => POPS.push({ t0, t1, text, x: 0.5, y: 0.27, ...o });
  const handW = (c, side = 'R', d = 2.1) => { c.root.updateMatrixWorld(true); const sh = side === 'R' ? c.shR : c.shL; V.set(0, -d, 0.25); sh.localToWorld(V); return [V.x, V.y, V.z]; };
  // a point in front of a character's chest (both hands there): fwd and up in body units
  const chest = (c, fwd = 1.3, up = 3.0) => { const k = c.root.scale.x, ry = c.root.rotation.y, p = c.root.position; return [p.x + Math.sin(ry) * fwd * k, p.y + up * k, p.z + Math.cos(ry) * fwd * k]; };
  const HOLD = { armL: [-1.25, 0, 0.42], armR: [-1.25, 0, -0.42] };
  const sitY = (seat, s) => seat - 1.35 * s;   // root height for a character sitting on a seat at height `seat`

  // ---------- grades ----------
  const DAY = { exposure: 1.02, bloom: [0.4, 0.5, 0.85], vignette: 0.2, sat: 1.12 };
  const BRIGHT = { exposure: 1.05, bloom: [0.45, 0.5, 0.82], vignette: 0.22, sat: 1.15 };
  const TENSE = { exposure: 1.0, bloom: [0.45, 0.5, 0.84], vignette: 0.38, sat: 1.04 };
  const SAD = { exposure: 0.98, bloom: [0.45, 0.5, 0.84], vignette: 0.4, sat: 0.8 };
  const GOLD = { exposure: 1.05, bloom: [0.55, 0.55, 0.78], vignette: 0.28, sat: 1.15 };
  const NIGHTW = { exposure: 1.08, bloom: [0.5, 0.5, 0.8], vignette: 0.34, sat: 1.05, sepia: 0.12 };
  const NIGHT = { exposure: 1.08, bloom: [0.5, 0.5, 0.8], vignette: 0.34, sat: 1.0 };
  const SNIP = { exposure: 1.1, bloom: [0.5, 0.5, 0.78], vignette: 0.5, sat: 0.55 };
  const MARB = { exposure: 1.0, bloom: [0.45, 0.5, 0.86], vignette: 0.45, sat: 1.12 };
  const MEM = { exposure: 1.06, bloom: [0.55, 0.6, 0.8], vignette: 0.55, sat: 0.95, sepia: 0.3 };
  const KIT = { exposure: 1.0, bloom: [0.5, 0.5, 0.8], vignette: 0.28, sat: 1.1 };

  // ---------- staging helpers ----------
  const E_ = Math.PI / 2, W_ = -Math.PI / 2, N_ = Math.PI;
  const day = (S, x = 0, z = -20, k = 1, mood = 0) => { S.reset(); S.setMood(mood); S.light(x, z, k); };
  const sunFromLeft = (S, x, z) => { S.sun.position.set(x - 70, 80, z + 50); S.sun.target.position.set(x, 0, z); };
  const run = (T, rate = 14, amp = 1.0, x = {}) => ({ walk: T * rate, walkAmp: amp, lean: 0.26, ...x });
  const walkP = (T, rate = 7, amp = 0.5, x = {}) => ({ walk: T * rate, walkAmp: amp, ...x });
  // me at my bedroom window (inside, facing Finn's house); lean: how far I lean out
  const meWin = (S, pose = {}, face = 'neutral', lean = 0) => S.put(S.me, -6.95 + lean, SIDE_Z + 0.1, E_, pose, face, MYWIN.floor + 0.42);
  const finnWin = (S, pose = {}, face = 'neutral', lean = 0) => S.put(S.finn, 7.05 - lean, SIDE_Z - 0.1, W_, pose, face, FWIN.floor + 0.25);
  const GLASS = { armL: [-2.3, 0, -0.55], armR: [-2.3, 0, 0.55] };   // hands up on the glass
  // a window close-up from outside (the camera in the gap between the houses); side > 0 swings to my left / Finn's right
  const winCam = (C, T, u, c, o = {}) => faceCam(C, T, u, c, { d0: 7.2, d1: 6.2, side: 0.4, dy: -0.25, ly: -0.35, fov: 40, ...o });
  const nightGlow = (S, k = 0.08) => { S.glowMat.opacity = Math.min(S.glowMat.opacity, k); };
  const truckAt = (S, x = 18, z = 2.8) => { S.truck.visible = true; S.truck.position.set(x, 0.04, z); S.truck.rotation.set(0, 0, 0); };
  const BOXES_LAWN = [[5.5, 0.04, 1.4, 0.2], [5.2, 1.9, 1.5, -0.1], [3.6, 0.04, 4.3, 0.5], [20.5, 0, -12.2, 0.3], [11.0, DECK, -18.6, 0.1], [17.1, DECK, -18.4, -0.2], [7.2, 0.04, 4.6, -0.4], [24, 0, -13.4, 0.6]];
  const movers = (S, T, f1 = 'happy', f2 = 'smile') => {
    S.heldBox.visible = true; S.heldBox2.visible = true;
    S.put(S.mum, 9.5 + Math.sin(T * 0.7) * 0.3, -9.2, N_ + 0.4, walkP(T, 6, 0.4, { armL: [-1.3, 0, 0.3], armR: [-1.3, 0, -0.3] }), f1, WALK);
    S.put(S.dad, 6.2, -3.2 + T * 0.2 % 2, 0.6, walkP(T, 6, 0.4, { armL: [-1.3, 0, 0.3], armR: [-1.3, 0, -0.3] }), f2, 0.04);
  };
  const lockedUp = (S, upShut = false, k3 = 0) => {   // after l14: every shutter shut on the ground floor, the sashes down, the door shut
    S.fh.wins[0].shut(1); S.fh.wins[1].shut(1);
    if (upShut) { S.fh.wins[2].shut(1); S.fh.wins[3].shut(1); S.fh.wins[4].shut(1); }
    S.fh.wins[4].shut(Math.max(k3, upShut ? 1 : 0));
  };
  const crowdOn = (S, T, mode = 'idle', face = null, look = [FH[0], FH[1]]) => { S.crowd.visible = true; S.crowd.update(T, { mode, face, look }); };
  const slamK = (T, t0, d = 0.12) => (T < t0 ? 0 : T < t0 + d ? easeIn((T - t0) / d) : 1);
  const squashAt = (T, times) => { let k = 0; for (const t0 of times) { const a = T - t0; if (a >= 0 && a < 0.35) k = Math.max(k, Math.sin(a / 0.35 * Math.PI) * Math.exp(-a * 4)); } return k; };
  const hit = (T, times, d = 0.3) => times.some((t0) => T >= t0 && T < t0 + d);
  const glowFace = (c, k) => { c.faceMat.emissive.setHex(0xffc060); c.faceMat.emissiveIntensity = k; };
  const unglow = (S) => { for (const c of Object.values(S.chars)) { if (c.faceMat) { c.faceMat.emissive.setHex(0x9ff3ff); } } };

  const t_ = {};
  // ======================= THE HOOK =======================
  // h01 "This is my best friend, Finn. His own house won't let him leave.": Finn's face pressed to his bedroom window,
  // hands on the glass, scared; his can on the sill beside him, its string hanging cut
  t_.and0 = wt('h01', 'and');
  add(0, 'street', TENSE, (T, t, u, S, C, fx) => {
    day(S, 4, -24, 0.4); sunFromLeft(S, 4, -24);
    S.phone('cut', T);
    const c = finnWin(S, { ...GLASS, head: [0.05, 0, Math.sin(T * 9) * 0.03] }, T < 0.9 ? 'panic' : T < 1.5 ? 'scream' : 'scared', 0.1);
    winCam(C, T, u, c, { d0: 7.8, d1: 6.3, side: 0.18, dy: -0.4, ly: -0.5, shake: 0.025 });
  });
  // "And it's all my fault.": my guilty face at my own window, my can beside me
  add(t_.and0 - 0.05, 'street', SAD, (T, t, u, S, C) => {
    day(S, -4, -24, 0.4);
    S.phone('cut', T);
    const c = meWin(S, { head: [0.22, 0, 0] }, T < wt('h01', 'fault') ? 'worried' : 'sob', 0.2);
    winCam(C, T, u, c, { d0: 6.2, d1: 5.4, side: -0.35, shake: 0.008 });
  });

  // ======================= THE RULE =======================
  // l01 "In this town, every house remembers everyone who has ever lived in it.": the bell; a wide crane down over our
  // street to the two houses (the cut string hangs in the gap)
  add(ls('l01') - 0.04, 'street', BRIGHT, (T, t, u, S, C, fx) => {
    day(S, 0, -20, 1.4);
    S.phone('cut', T);
    flashIn(fx, t, 0.14, 0.25);
    cam(C, T, u, [-22, 46, 62], [-4, 15, 16], [10, 4, -40], [1, 10.5, -24], 44, 0.02, sm);
  }, { chip: 'IN THIS TOWN...' });
  // l02 "And on moving day, it gives you one memory back. In a little glowing marble.": a neighbour's door opens and a
  // golden marble floats out to the street
  t_.glow = wt('l02', 'glowing');
  add(ls('l02'), 'street', BRIGHT, (T, t, u, S, C) => {
    day(S, NEIGH[0], -14, 0.6);
    const dr = S.cottages[0].door; dr.rotation.y = -1.35 * easeOut(clamp((t - 0.1) / 0.5));
    const k = clamp((t - 0.55) / 2.3);
    const p = [NEIGH[0] + Math.sin(k * 3) * 0.4, 4.3 + easeOut(k) * 2.4 + Math.sin(T * 2.4) * 0.12, -19.3 + easeOut(k) * 7.5];
    S.marbles[0].set(p, clamp((t - 0.45) / 0.4), 1, T);
    S.burst([p[0], p[1], p[2] + 0.3], 3.4 * easeOut(clamp((T - t_.glow) / 0.3)), T > t_.glow ? clamp(1 - (T - t_.glow - 0.25) / 0.5) : 0, T);
    // a family with boxes waiting on the lawn
    S.put(S.dad, NEIGH[0] + 4.4, -12.6, -0.6, { armL: [-0.3, 0, 0.2] }, T > 7.6 ? 'gasp' : 'smile', 0);
    S.put(S.mum, NEIGH[0] - 4.2, -12.2, 0.6, {}, T > 7.6 ? 'starry' : 'smile', 0);
    cam(C, T, u, [NEIGH[0] + 4.0, 5.0, 2.0], [NEIGH[0] + 2.4, 6.0, -2.5], [NEIGH[0], 4.6, -19], [p[0], p[1] - 0.4, p[2]], 44, 0.01, sm);
  });

  // ---------- the four quick examples ----------
  // a giant memory marble (the 'marble' set), a little scene inside; the camera pushes into it
  const marbleCam = (C, T, u, d0 = 30, d1 = 17, y0 = 9, y1 = 7.2, side = 0.25, look = [0, 5.4, 0]) => {
    const a0 = side, a1 = -side * 0.4;
    cam(C, T, u, [Math.sin(a0) * d0, y0, Math.cos(a0) * d0], [Math.sin(a1) * d1, y1, Math.cos(a1) * d1], [look[0], look[1] + 1.2, look[2]], look, 38, 0.01, sm);
  };
  // l03 "Mr. Ortiz's house gave him the day he played a tree in the school play.": young Ortiz, a proud tree, on the stage
  add(ls('l03'), 'marble', MARB, (T, t, u, S, C) => {
    S.dio('ortiz');
    S.swirl.rotation.set(T * 0.3, T * 0.5, 0);
    const sway = Math.sin(T * 2.2) * 0.12;
    S.put(S.yOrtiz, 0.6, -0.2, 0.15, { armL: [0, 0, -1.25 + sway], armR: [0, 0, 1.25 + sway], tilt: sway * 0.4 }, cblink(T, 'proud'), 2.15);
    S.put(S.flower1, -3.6, 0.8, 0.5, { armL: [0, 0, -0.5], armR: [-2.9, 0, 0.2] }, 'happy', 2.15);
    marbleCam(C, T, u, 30, 15.5, 9, 7.0, 0.3, [0.3, 5.0, 0]);
  });
  // or0 "My finest role.": Mr. Ortiz today, his marble glowing in his hands, proud
  add(ls('or0') - 0.02, 'street', GOLD, (T, t, u, S, C) => {
    day(S, ORTIZ_H[0], -12, 0.5);
    const c = S.put(S.ortiz, ORTIZ_H[0] + 1.0, -11.0, 0.25, { ...HOLD, head: [-0.12, 0, 0.08] }, talk(T, 'or0', 'softTalk', 'proud'), WALK);
    S.marbles[0].set(chest(c, 1.45, 3.15), 0.85, 0.8, T);
    faceCam(C, T, u, c, { d0: 7.4, d1: 6.4, side: 0.2, dy: -0.4, ly: -0.7, fov: 40 });
  });
  // l04 "The mayor's house gave him the day he got stuck in the bathtub.": the mayor, wedged in the tub, bubbles
  add(le('or0') + 0.05, 'marble', MARB, (T, t, u, S, C) => {
    S.dio('mayor');
    S.swirl.rotation.set(T * 0.3, T * 0.5, 0);
    const fl = Math.sin(T * 11);
    S.put(S.mBath, 0.2, 0.1, 0.0, { sit: true, armL: [-2.6 + fl * 0.4, 0, 0.5], armR: [-2.6 - fl * 0.4, 0, -0.5], legL: [-2.3, 0, 0], legR: [-2.3, 0, 0], lean: -0.35 }, 'panic', 3.3);
    S.duckToy.position.set(-2.3, 4.85 + Math.sin(T * 3) * 0.08, 0.6); S.duckToy.rotation.set(0, 0.6 + Math.sin(T * 2) * 0.2, Math.sin(T * 3) * 0.1);
    marbleCam(C, T, u, 28, 12, 9.0, 6.9, -0.3, [0, 5.0, 0]);
  });
  // my0 "I would like a DIFFERENT one!": the mayor today, outraged, holding his marble out at arm's length
  t_.diff = wt('my0', 'different');
  add(ls('my0') - 0.03, 'street', GOLD, (T, t, u, S, C, fx) => {
    day(S, 82, -12, 0.5);
    const c = S.put(S.mayor, 82.5, -10.6, -0.25, { armR: [-1.55, 0, -0.1], armL: [-0.4, 0, 0.5], head: [0, 0.15, 0] }, talk(T, 'my0', 'stareYell', 'furious'), WALK);
    S.keys.visible = false;
    S.marbles[0].set(handW(c, 'R', 2.55), 1, 1, T);
    faceCam(C, T, u, c, { d0: 7.6, d1: 6.2, side: -0.35, dy: -0.2, ly: -0.3, ox: 0.6, fov: 42, shake: hit(T, [t_.diff]) ? 0.07 : 0.01 });
    flashIn(fx, T - t_.diff, 0.12, 0.12);
  });
  // l05 "Sergeant Sniffles got his very first bone.": puppy Sniffles, a bone in his mouth, wagging
  t_.he5 = wt('l05', 'he');
  add(le('my0') + 0.05, 'marble', MARB, (T, t, u, S, C) => {
    S.dio('sniff');
    S.swirl.rotation.set(T * 0.3, T * 0.5, 0);
    S.puppy.root.visible = true; S.puppy.at(0.2, 1.7, 0.6, 0.35 + Math.sin(T * 1.5) * 0.15); S.puppy.pose({ sit: true, wag: T * 18, ears: 1, head: [0.1, 0, Math.sin(T * 3) * 0.12] }); S.puppy.setFace('happy');
    S.pMound.visible = false;
    marbleCam(C, T, u, 26, 10.5, 8.5, 5.2, 0.25, [0.2, 3.6, 0.5]);
  });
  // "He buried it again.": Sergeant Sniffles today, digging in a front yard, the marble going in the hole
  add(t_.he5 - 0.05, 'street', DAY, (T, t, u, S, C) => {
    day(S, -30, -14, 0.5);
    const d = S.putDog(S.sniff, -36, -13.0, E_ + 0.25, { head: [0.55, 0, 0], legs: true }, 0);
    d.body.rotation.x = 0.25; d.legs[0].rotation.x = Math.sin(T * 22) * 0.9; d.legs[1].rotation.x = -Math.sin(T * 22) * 0.9; d.tail.rotation.y = Math.sin(T * 16) * 0.5;
    d.setFace('determined');
    S.dig(-34.3, -13.5, T, true, 0.7 + t * 0.3);
    S.marbles[0].set([-34.3, 0.55 - clamp(t / 0.7) * 0.4, -13.4], 0.9, 1, T);
    cam(C, T, u, [-34.8, 4.8, -1.2], [-34.9, 4.5, -2.2], [-35.0, 1.8, -13.3], null, 42, 0.02);
  });
  // "Immediately.": his deadpan face, the mound patted down
  t_.imm = wt('l05', 'immediately');
  add(t_.imm - 0.4, 'street', DAY, (T, t, u, S, C) => {
    day(S, -30, -14, 0.5);
    const d = S.putDog(S.sniff, -36, -13.0, 0.15, { sit: true, ears: 0.2, head: [0, Math.sin(T * 1.2) * 0.05, 0] }, 0);
    d.setFace('bored');
    S.dig(-35.6, -15.4, 0, true, 0.75); for (const c of S.clods) c.visible = false;
    cam(C, T, u, [-34.9, 4.1, -4.9], [-35.1, 4.0, -5.7], [-35.95, 3.3, -12.8], null, 38, 0.004);
  });
  // l06 "And Grandma's old house gave her the day she met Grandpa.": young Grandma and young Grandpa, a flower, hearts
  t_.she6 = wt('l06', 'she', 1);
  add(ls('l06') + 0.14, 'marble', MARB, (T, t, u, S, C) => {
    S.dio('gma');
    S.swirl.rotation.set(T * 0.3, T * 0.5, 0);
    S.put(S.gmY, 1.25, 0.7, -0.85, { armL: [-0.3, 0, 0.2], armR: [-0.5, 0, -0.1], head: [0.1, 0, 0.12] }, T > 23.8 ? 'shy' : 'gasp', 1.7);
    S.put(S.gpY, -1.25, 0.9, 0.85, { armR: [-1.45, 0, -0.1], head: [0.1, 0, -0.1] }, 'sweet', 1.7);
    const hk = clamp((T - 23.9) / 0.4);
    S.hearts([0, 6.6 + (T % 1) * 0.6, 1.2], 2.6 * hk, hk * (0.6 + Math.sin(T * 6) * 0.25), T);
    marbleCam(C, T, u, 26, 11.5, 8.0, 6.2, 0.2, [0, 4.6, 0.6]);
  });
  // "She keeps it on the kitchen windowsill.": her marble on the sill (the same two inside it), Grandma smiling at it
  add(t_.she6 - 0.1, 'kitchen', KIT, (T, t, u, S, C) => {
    S.reset();
    const mp = S.MP;
    S.marble.set(mp, 1.15, 0.3, T * 0.3); S.marble.core.visible = false; S.marble.swirl.visible = false;
    S.put(S.tinyG, mp[0] + 0.12, mp[2] + 0.05, -0.5, { head: [0, 0, 0.1] }, 'shy', mp[1] - 0.32);
    S.put(S.tinyP, mp[0] - 0.16, mp[2] + 0.05, 0.6, { armR: [-1.4, 0, 0] }, 'sweet', mp[1] - 0.32);
    const g = S.put(S.gma, 1.4, -2.2, -0.55 - 0.2 * (1 - u), { armL: [-0.9, 0, 0.2], head: [0.12, 0, 0] }, cblink(T, 'sweet', 2.4), 0);
    const h = headOf(g), k = sm(clamp((t - 0.5) / 0.6));
    cam(C, T, u, lerpV([mp[0] + 0.5, mp[1] + 0.5, mp[2] + 4.6], [h[0] - 3.0, h[1] + 0.1, h[2] + 5.2], k), null, lerpV(mp, [h[0] - 0.4, h[1] - 0.3, h[2]], k), null, 40, 0.006, (x) => 1);
  });

  // ======================= FINN =======================
  // l07 "Finn has lived next door my whole life.": the street, our two houses; push toward the fence between them
  t_.six = wt('l07', 'six'); t_.two7 = wt('l07', 'two');
  add(ls('l07'), 'street', BRIGHT, (T, t, u, S, C) => {
    day(S, 0, -20, 1.0);
    S.phone('cut', T);
    S.put(S.me, -2.2, -14.4, E_ - 0.3, { armL: [-0.2, 0, 0.1] }, 'smile', 0);
    S.put(S.finn, 2.3, -14.6, W_ + 0.3, { armR: [-0.2, 0, -0.1] }, 'happy', 0);
    cam(C, T, u, [1.5, 9.5, 18], [0.6, 6.5, 2.0], [0, 8.5, -24], [0, 6.0, -20], 44, 0.012, sm);
  });
  // "Six years. 2,190 days.": the two of us at the fence, laughing, a high five; the counter
  add(t_.six - 0.04, 'street', BRIGHT, (T, t, u, S, C) => {
    day(S, 0, -16, 0.5);
    S.phone('cut', T);
    const hf = T > 28.6 && T < 29.3;
    S.put(S.me, -1.45, -16.2, E_ - 0.55, hf ? { armR: [-2.8, 0, -0.3] } : { armL: [-0.4, 0, 0.3], armR: [-0.6, 0, -0.2] }, T > 28.3 ? 'laugh' : 'hugeGrin', 0);
    S.put(S.finn, 1.5, -16.0, W_ + 0.55, hf ? { armL: [-2.8, 0, 0.3] } : { armL: [-0.4, 0, 0.3], armR: [-0.3, 0, -0.2] }, T > 28.2 ? 'laugh' : 'happy', 0);
    S.burst([0, 6.2, -16.1], 2.2 * easeOut(clamp((T - 28.75) / 0.25)), T > 28.75 ? clamp(1 - (T - 28.95) / 0.4) : 0, T);
    cam(C, T, u, [1.0, 5.0, -2.6], [0.3, 4.7, -5.2], [0, 4.0, -16], null, 44, 0.008);
  });
  pop(wt('l07', 'two'), le('l07') + 0.3, (T) => `${Math.round(lerp(0, 2190, easeOut(clamp((T - t_.two7) / 1.7)))).toLocaleString('en-US')} DAYS`, { pill: true, size: 76, y: 0.25 });
  // l08 "We have a tin-can phone between our bedroom windows.": a night six years of nights: both of us at our windows,
  // talking through the cans, the string whole and taut (warm flashback)
  t_.every8 = wt('l08', 'every'); t_.rings8 = wt('l08', 'rings'); t_.eight8 = wt('l08', 'eight');
  add(ls('l08'), 'street', { ...NIGHTW, exposure: 1.3 }, (T, t, u, S, C) => {
    day(S, 0, -24, 0.5, 2);
    S.mh.open(1); S.fh.sideOpen(1);
    const me8 = meWin(S, { armR: [-2.2, 0, -0.55], head: [0, 0, 0.1] }, talk(T, 'l08', 'happy', 'hugeGrin'), 0.25);
    const fi8 = finnWin(S, { armL: [-1.3, 0, 0.35], head: [0, 0, -0.15] }, T > 31.2 ? 'laugh' : 'happy', 0.4);
    glowFace(fi8, 0.3); glowFace(me8, 0.2);
    S.canAtFace(S.myCan, S.me, 0.8, -0.8, 0.45); S.canAtFace(S.fCan, S.finn, 0.75, -1.35, -0.45);
    S.phone('taut', T, { myHeld: true, fHeld: true, sag: 0.18 });
    nightGlow(S, 0.05); S.mh.roomLight.intensity = 18; S.fh.roomLight.intensity = 18; glowFace(fi8, 0.4); glowFace(me8, 0.4);
    cam(C, T, clamp((t - 0.15) / 1.3), [-0.6, 14.0, -17.0], [0.6, 14.0, -17.0], [-5.6, 12.6, -24], [6.2, 12.9, -24.2], 40, 0.006, sm);
  });
  // "Every night at eight o'clock, it rings!": my can on the sill wiggles and rings; the clock behind me says 8:00
  add(t_.every8 - 0.05, 'street', NIGHTW, (T, t, u, S, C) => {
    day(S, -4, -24, 0.4, 2);
    S.phone('taut', T);
    const r = T > t_.rings8 - 0.05;
    if (r) { S.myCan.rotation.set(Math.sin(T * 60) * 0.12, Math.sin(T * 47) * 0.1, Math.sin(T * 53) * 0.08); S.ring(0, [MYCAN[0] + 1.3, MYCAN[1] + 0.5, MYCAN[2]], 1.5, T); S.phone('taut', T, { myHeld: true }); }
    const c8 = meWin(S, { armR: r ? [-1.6, 0, -0.2] : [-0.2, 0, -0.1], head: [r ? 0.25 : 0, 0, 0] }, r ? 'starry' : 'smile', 0);
    nightGlow(S, 0.04); S.mh.roomLight.intensity = 9; glowFace(c8, 0.3);
    cam(C, T, u, [-0.6, 12.9, -21.0], [-1.4, 12.7, -21.6], [-6.4, 12.2, -24.0], null, 42, r ? 0.02 : 0.006);
  });
  pop(t_.eight8, le('l08') + 0.2, '🕗 8:00 PM', { pill: true, size: 70, y: 0.25 });

  // ======================= THE MOVE =======================
  // l09 "Then Finn's dad got a new job.": his dad on the porch, a letter, thrilled; Finn on the steps, not thrilled
  t_.three9 = wt('l09', 'three');
  add(ls('l09'), 'street', DAY, (T, t, u, S, C) => {
    day(S, 14, -16, 0.6);
    S.phone('cut', T);
    S.letter.visible = true;
    S.put(S.dad, 16.0, -17.4, 0.3, { armR: [-2.5 + Math.sin(T * 8) * 0.15, 0, -0.35], armL: [-0.5, 0, 0.4] }, 'hugeGrin', DECK);
    S.put(S.mum, 12.0, -17.6, 0.2, { armL: [-1.4, 0, 0.6], armR: [-1.4, 0, -0.6] }, 'gasp', DECK);
    S.put(S.finn, 13.6, -14.1, 0.1, { sit: true, armL: [-0.7, 0, 0.1], armR: [-0.7, 0, -0.1], head: [0.25, 0, 0] }, 'worried', sitY(1.8, 0.88));
    cam(C, T, u, [16.5, 7.0, 2.0], [15.4, 6.0, -1.0], [14, 6.0, -17], [13.8, 5.0, -15.5], 44, 0.008);
  });
  // "Three hundred miles away.": Finn's sad face
  add(t_.three9 - 0.08, 'street', SAD, (T, t, u, S, C) => {
    day(S, 14, -16, 0.6);
    S.phone('cut', T);
    const c = S.put(S.finn, 13.6, -14.1, 0.1, { sit: true, armL: [-0.7, 0, 0.1], armR: [-0.7, 0, -0.1], head: [0.18, 0, 0] }, 'sob', sitY(1.8, 0.88));
    faceCam(C, T, u, c, { d0: 5.4, d1: 4.6, side: 0.15, dy: -0.1, ly: -0.15, fov: 40 });
  });
  pop(t_.three9, le('l09') + 0.25, '300 MILES', { pill: true, size: 80, y: 0.25 });
  // l10 "And I said the worst thing I've ever said.": at the fence, Finn telling me; then my face, closing up
  t_.thing = wt('l10', 'thing');
  add(ls('l10'), 'street', TENSE, (T, t, u, S, C) => {
    day(S, 0, -16, 0.5);
    S.phone('cut', T);
    S.put(S.me, -1.45, -16.2, E_ - 0.1, {}, 'shock', 0);
    S.put(S.finn, 1.5, -16.0, W_ + 0.1, { armR: [-0.9, 0, -0.2] }, 'sadTalk', 0);
    cam(C, T, u, [-4.6, 5.4, -6.0], [-4.0, 5.2, -7.4], [0.2, 4.2, -16], null, 44, 0.006);
  });
  add(t_.thing - 0.1, 'street', TENSE, (T, t, u, S, C) => {
    day(S, 0, -16, 0.5);
    S.phone('cut', T);
    const c = S.put(S.me, -1.45, -16.2, E_ - 0.1, { head: [0.1, 0, 0] }, T < 38.3 ? 'worried' : 'annoyed', 0);
    faceCam(C, T, u, c, { d0: 5.8, d1: 4.3, side: -0.55, dy: 0.0, ly: -0.1, fov: 40, shake: 0.008 });
  });
  // l11 "Fine. Go! I don't even CARE!": me shouting over the fence (a shake on every word), then Finn's hurt face
  t_.fine = wt('l11', 'fine'); t_.go = wt('l11', 'go'); t_.care11 = wt('l11', 'care');
  add(t_.fine - 0.18, 'street', TENSE, (T, t, u, S, C, fx) => {
    day(S, 0, -16, 0.5);
    S.phone('cut', T);
    const c = S.put(S.me, -1.45, -16.2, E_ - 0.1, { armL: [-0.3, 0, 0.5], armR: [-0.3, 0, -0.5], lean: 0.12 }, talk(T, 'l11', 'furious', 'angry'), 0);
    const hh = hit(T, [t_.fine, t_.go, t_.care11], 0.22);
    faceCam(C, T, u, c, { d0: 4.6, d1: 3.9, side: -0.35, dy: 0.0, fov: 40, shake: hh ? 0.09 : 0.02 });
    flashIn(fx, T - t_.fine, 0.1, 0.12);
  });
  add(wt('l11', 'even') - 0.05, 'street', SAD, (T, t, u, S, C) => {
    day(S, 0, -16, 0.5);
    S.phone('cut', T);
    const c = S.put(S.finn, 1.5, -16.0, W_ + 0.1, { head: [0.08, 0, 0] }, T < 40.2 ? 'shock' : 'sob', 0);
    faceCam(C, T, u, c, { d0: 4.6, d1: 4.1, side: 0.4, dy: 0.0, fov: 40, shake: 0.006 });
  });
  // l12 "We didn't talk for three days.": dusk; both at our windows, turned away from each other (the cut halves hang)
  add(le('l11') + 0.05, 'street', SAD, (T, t, u, S, C) => {
    day(S, 0, -22, 0.6, 1.25);
    S.phone('cut', T);
    meWin(S, { head: [0.25, 0, 0] }, 'sob', -0.1); S.me.root.rotation.y = E_ - 1.15;
    finnWin(S, { head: [0.25, 0, 0] }, 'sob', -0.1); S.finn.root.rotation.y = W_ + 1.15;
    nightGlow(S, 0.08);
    cam(C, T, clamp((t - 0.1) / 0.85), [0, 13.6, -11.5], [0, 13.6, -11.0], [-6.6, 12.6, -24], [6.6, 13.4, -24], 44, 0.006, sm);
  });

  // ======================= MOVING DAY =======================
  // l13 "On Saturday, the moving truck came.": the truck, boxes, Finn's mum and dad
  t_.finn13 = wt('l13', 'finn'); t_.say13 = wt('l13', 'say');
  add(ls('l13'), 'street', BRIGHT, (T, t, u, S, C) => {
    day(S, 12, -6, 1.0);
    S.phone('cut', T);
    truckAt(S); S.boxesAt(BOXES_LAWN);
    S.fh.door.rotation.y = 1.3; S.fh.sashes(1);
    movers(S, T);
    S.put(S.finn, 12.0, -10.2, 0.5, { armL: [-0.2, 0, 0.1] }, 'worried', WALK);
    cam(C, T, u, [32, 9.0, 24], [27, 7.5, 18], [14, 5, -8], [13, 6.0, -12], 44, 0.01, sm);
  }, { chip: 'SATURDAY' });
  // "Finn ran back inside, to say goodbye to his room.": up the steps, through the open door
  add(t_.finn13 - 0.03, 'street', BRIGHT, (T, t, u, S, C) => {
    day(S, 14, -12, 0.6);
    S.phone('cut', T);
    truckAt(S); S.boxesAt(BOXES_LAWN);
    S.fh.door.rotation.y = 1.3; S.fh.sashes(1);
    const k = clamp(t / 1.05), z = lerp(-6.5, -21.5, k);
    const y = z > STEP_Z ? (z > -7 ? WALK : 0) : z > PORCH_Z ? (STEP_Z - z) / (STEP_Z - PORCH_Z) * DECK : DECK;
    const f = S.put(S.finn, 14 - 1.2 * (1 - k), z, N_ + 0.05, run(T, 15, 1.0), 'determined', y);
    S.put(S.mum, 18.2, -10.2, -0.6, { armL: [-1.6, 0, 0.4] }, 'gasp', WALK);
    const fp = f.root.position;
    cam(C, T, u, [fp.x + 0.6, fp.y + 4.0, fp.z + 7.5], [fp.x + 0.5, fp.y + 3.9, fp.z + 7.3], [fp.x, fp.y + 2.6, fp.z - 2], null, 44, 0.02, (x) => x);
  });
  add(t_.say13 - 0.1, 'street', DAY, (T, t, u, S, C) => {
    day(S, 6, -24, 0.4); sunFromLeft(S, 6, -24);
    S.phone('cut', T);
    S.fh.sashes(1);
    const c = finnWin(S, { armL: [-1.4, 0, 0.3], head: [0.05, -0.25 + Math.sin(T * 1.2) * 0.2, 0] }, 'teary', 0);
    winCam(C, T, u, c, { d0: 7.4, d1: 6.6, side: 0.45 });
  });
  // l14 "And the house SLAMMED every door.": the big red door slams shut (a squash, a puff, a shake)
  t_.slam = wt('l14', 'slammed'); t_.every14 = wt('l14', 'every'); t_.locked = wt('l14', 'locked'); t_.window14 = wt('l14', 'window'); t_.with14 = wt('l14', 'with');
  const SL = [t_.slam - 0.05];
  const SH = [t_.every14 + 0.05, t_.every14 + 0.3, t_.every14 + 0.55];          // ground-floor shutters, the side door
  const SA = [t_.locked - 0.02, t_.locked + 0.22, t_.locked + 0.46];            // the upstairs sashes drop
  const AT = t_.window14 + 0.12;                                               // the attic window spins shut... a final shutter
  add(ls('l14') - 0.05, 'street', TENSE, (T, t, u, S, C, fx) => {
    day(S, 14, -16, 0.5);
    S.phone('cut', T);
    truckAt(S); S.boxesAt(BOXES_LAWN); S.fh.sashes(1);
    S.fh.door.rotation.y = 1.3 * (1 - slamK(T, SL[0], 0.1)) + (T > SL[0] + 0.1 ? Math.sin((T - SL[0]) * 40) * 0.03 * Math.exp(-(T - SL[0]) * 8) : 0);
    S.fh.squash(squashAt(T, SL));
    S.puff(0, [12.4, DECK + 0.6, -18.6], T - SL[0] - 0.1, 2.6); S.puff(1, [15.6, DECK + 0.6, -18.6], T - SL[0] - 0.1, 2.6);
    const hh = hit(T, [SL[0] + 0.08], 0.3);
    cam(C, T, u, [15.6, 6.2, -10.2], [15.0, 6.0, -11.4], [14, 5.6, -20], null, 42, hh ? 0.12 : 0.01);
    flashIn(fx, T - SL[0] - 0.08, 0.12, 0.2);
  });
  pop(SL[0] + 0.08, SL[0] + 0.62, 'SLAM!', { x: 0.5, y: 0.34, size: 130, rot: -0.12, color: '#ff4a3d' });
  // "...every door. Locked every window.": the whole front: shutters slam, sashes drop, one after another
  add(t_.every14 - 0.08, 'street', TENSE, (T, t, u, S, C, fx) => {
    day(S, 14, -16, 0.7);
    S.phone('cut', T);
    truckAt(S); S.boxesAt(BOXES_LAWN);
    S.fh.wins[0].shut(slamK(T, SH[0])); S.fh.wins[1].shut(slamK(T, SH[1]));
    for (let i = 0; i < 3; i++) { const w = S.fh.wins[2 + i]; w.sash.position.y = w.sashY + w.sashH * 0.85 * (1 - slamK(T, SA[i], 0.08)); }
    S.fh.wins[4].shut(slamK(T, AT));
    S.fh.squash(squashAt(T, [...SH, ...SA, AT]));
    S.put(S.mum, 10.5, -9.0, N_ - 0.2, { armL: [-1.7, 0, 0.5], armR: [-1.7, 0, -0.5] }, T > SH[0] ? 'scream' : 'gasp', WALK);
    S.put(S.dad, 17.5, -9.4, N_ + 0.2, { armL: [-2.6, 0, 0.3], armR: [-2.6, 0, -0.3] }, 'shock', WALK);
    const hh = hit(T, [...SH, ...SA, AT], 0.12);
    cam(C, T, u, [14.2, 9.4, -0.6], [14.0, 9.7, -2.6], [14, 9.8, -20], null, 46, hh ? 0.07 : 0.01);
  });
  pop(SH[0], SH[0] + 0.45, 'SLAM!', { x: 0.28, y: 0.44, size: 100, rot: -0.15, color: '#ff4a3d' });
  pop(SH[1], SH[1] + 0.45, 'SLAM!', { x: 0.72, y: 0.4, size: 100, rot: 0.12, color: '#ff4a3d' });
  pop(SA[0], SA[0] + 0.4, 'CLICK!', { x: 0.3, y: 0.3, size: 88, rot: 0.1 });
  pop(SA[1], SA[1] + 0.4, 'CLICK!', { x: 0.52, y: 0.24, size: 88, rot: -0.08 });
  pop(SA[2], SA[2] + 0.4, 'CLICK!', { x: 0.73, y: 0.31, size: 88, rot: 0.12 });
  pop(AT, AT + 0.45, 'SLAM!', { x: 0.7, y: 0.42, size: 100, rot: 0.15, color: '#ff4a3d' });
  // "With Finn still inside!": his mum below, looking up; Finn at his bedroom window, hands on the glass
  add(t_.with14 - 0.06, 'street', TENSE, (T, t, u, S, C) => {
    day(S, 4, -22, 0.5); sunFromLeft(S, 4, -22);
    S.phone('cut', T);
    lockedUp(S, false, 1);
    const c = finnWin(S, { ...GLASS }, 'panic', 0.1);
    winCam(C, T, u, c, { d0: 9.6, d1: 8.2, side: 0.45, dy: -1.6, ly: -0.6, fov: 44, shake: 0.02 });
  });
  // fn0 "Mom! The door won't open!": Finn up close, shouting through the glass
  add(ls('fn0') - 0.04, 'street', TENSE, (T, t, u, S, C) => {
    day(S, 4, -24, 0.4); sunFromLeft(S, 4, -24);
    S.phone('cut', T);
    lockedUp(S, false, 1);
    const bang = Math.abs(Math.sin(T * 9)) * 0.18;
    const c = finnWin(S, { armL: [-2.2 + bang, 0, 0.3], armR: [-2.2 + 0.18 - bang, 0, -0.3] }, talk(T, 'fn0', 'scream', 'panic'), 0.35);
    winCam(C, T, u, c, { d0: 6.0, d1: 5.0, side: -0.3, shake: hit(T, [wt('fn0', 'mom'), wt('fn0', 'open')], 0.25) ? 0.06 : 0.02 });
  });

  // ======================= THE WHOLE TOWN =======================
  // l15 "The whole town came to help.": the crowd fills the street in front of the shut-up house
  t_.mayor15 = wt('l15', 'the', 1); t_.two15 = wt('l15', 'two'); t_.not15 = wt('l15', 'not');
  add(ls('l15') - 0.05, 'street', BRIGHT, (T, t, u, S, C) => {
    day(S, 14, -10, 1.0);
    S.phone('cut', T); lockedUp(S, false, 1);
    S.boxesAt(BOXES_LAWN.slice(3, 6));
    crowdOn(S, T, 'idle');
    S.put(S.mum, 12.6, -13.0, N_, { armL: [-1.3, 0, 0.3] }, 'worried', 0);
    cam(C, T, u, [16, 8, 16], [15, 13, 24], [13, 5.5, -10], [13, 8, -14], 46, 0.012, sm);
  });
  // "The mayor brought every key in town. Two hundred keys.": on the porch, a giant jangling ring of keys
  add(t_.mayor15 - 0.05, 'street', DAY, (T, t, u, S, C) => {
    day(S, 14, -17, 0.5);
    S.phone('cut', T); lockedUp(S, false, 1);
    crowdOn(S, T, 'idle');
    const jig = Math.sin(T * 14) * 0.08;
    const c = S.put(S.mayor, 14.4, -16.6, 0.35, { armR: [-2.5 + jig, 0, -0.25], armL: [-0.3, 0, 0.5], head: [-0.1, 0, 0] }, T > t_.two15 ? 'proud' : 'smug', DECK);
    S.keys.rotation.z = Math.sin(T * 9) * 0.25; S.keys.scale.setScalar(1.35);
    faceCam(C, T, u, c, { d0: 10.5, d1: 9.0, side: -0.15, dy: -0.6, ly: 0.2, fov: 42, shake: 0.008 });
  });
  pop(t_.two15, t_.not15 + 0.2, '🔑 200 KEYS', { pill: true, size: 76, y: 0.25 });
  // "Not one worked.": the mayor, deadpan; the keys droop
  add(t_.not15 - 0.06, 'street', DAY, (T, t, u, S, C) => {
    day(S, 14, -17, 0.5);
    S.phone('cut', T); lockedUp(S, false, 1);
    const c = S.put(S.mayor, 14.4, -16.6, 0.35, { armR: [-0.4, 0, -0.1], head: [0.15, 0, 0] }, 'annoyed', DECK);
    S.keys.rotation.z = 0.1; S.keys.scale.setScalar(1.25);
    faceCam(C, T, u, c, { d0: 7.2, d1: 6.4, side: 0.05, dy: -0.2, ly: -0.2, fov: 40, shake: 0.004 });
  });
  // l16 "The fire brigade tried the ladder.": the fire truck, the ladder up to the top window, a firefighter climbing
  t_.the16 = wt('l16', 'the', 2); t_.slam16 = wt('l16', 'slammed');
  const LAD0 = [21.4, 0.1, -9.6], LAD1 = [19.4, 12.2, -19.55];
  const ladder = (S) => { const L = S.ladder; L.visible = true; L.position.set(...LAD0); L.lookAt(new THREE.Vector3(...LAD1)); L.scale.set(1, 1, Math.hypot(LAD1[0] - LAD0[0], LAD1[1] - LAD0[1], LAD1[2] - LAD0[2]) / 22); };
  const onLadder = (k) => lerpV(LAD0, LAD1, k);
  add(ls('l16'), 'street', BRIGHT, (T, t, u, S, C) => {
    day(S, 16, -12, 0.8);
    S.phone('cut', T); lockedUp(S, false, 0);
    S.ftruck.visible = true; S.ftruck.position.set(18, 0.04, 2.6); S.ftruck.rotation.set(0, E_, 0);
    ladder(S);
    crowdOn(S, T, 'idle');
    const k = lerp(0.3, 0.68, clamp(t / 1.6)), p = onLadder(k);
    S.put(S.fire1, p[0] + 0.2, p[2] + 0.75, N_ - 0.1, { walk: T * 8, walkAmp: 0.5, armL: [-2.4 + Math.sin(T * 8) * 0.3, 0, 0.2], armR: [-2.4 - Math.sin(T * 8) * 0.3, 0, -0.2], lean: -0.3 }, 'determined', p[1] - 0.1);
    S.put(S.fire2, 22.4, -9.0, N_ + 0.4, { armL: [-1.6, 0, 0.1], armR: [-1.6, 0, -0.1] }, 'determined', 0);
    cam(C, T, u, [33, 6, 2], [31, 9, -1], [20, 7.5, -15], [19.6, 10, -17], 44, 0.01);
  });
  // "The window slammed in their faces!": at the top of the ladder, the shutters slam right in his face
  add(t_.the16 - 0.03, 'street', DAY, (T, t, u, S, C, fx) => {
    day(S, 18, -18, 0.5);
    S.phone('cut', T); lockedUp(S, false, 0);
    ladder(S);
    S.fh.wins[4].shut(slamK(T, t_.slam16 - 0.02, 0.1));
    S.fh.squash(squashAt(T, [t_.slam16]));
    const p = onLadder(0.76), aft = T > t_.slam16 + 0.05;
    const wob = aft ? Math.sin((T - t_.slam16) * 18) * 0.12 * Math.exp(-(T - t_.slam16) * 2.5) : 0;
    const spin = aft ? easeOut(clamp((T - t_.slam16 - 0.05) / 0.2)) : 0;
    S.put(S.fire1, p[0] + 0.15, p[2] + 0.75, N_ - 0.08 - 1.25 * spin, { armL: aft ? [-0.6, 0, -0.5] : [-2.5, 0, 0.25], armR: aft ? [-0.8, 0, 0.6] : [-2.3, 0, -0.2], lean: aft ? -0.3 + wob : -0.18, head: [aft ? -0.2 : 0, 0, wob] }, aft ? 'dizzy' : 'smile', p[1] - 0.2);
    const h = headOf(S.fire1);
    cam(C, T, u, [h[0] + 5.6, h[1] + 0.8, h[2] + 2.8], [h[0] + 5.0, h[1] + 0.7, h[2] + 2.4], [h[0] - 0.7, h[1] - 0.2, h[2] - 0.9], null, 44, hit(T, [t_.slam16], 0.3) ? 0.1 : 0.01);
    flashIn(fx, T - t_.slam16, 0.12, 0.25);
  });
  pop(t_.slam16, t_.slam16 + 0.55, 'SLAM!', { x: 0.5, y: 0.3, size: 130, rot: 0.1, color: '#ff4a3d' });
  // l17 "Mr. Ortiz tried talking to it.": on the porch, his hand flat on the door
  t_.tree17 = wt('l17', 'tree');
  const ortizDoor = (S, T, face, x = {}) => S.put(S.ortiz, 14.9, -16.65, 1.94, { armR: [0, 0, 1.45], head: [0.05, -0.15, 0], ...x }, face, DECK);
  add(ls('l17'), 'street', DAY, (T, t, u, S, C) => {
    day(S, 14, -17, 0.6);
    S.phone('cut', T); lockedUp(S, true);
    crowdOn(S, T, 'idle', null);
    ortizDoor(S, T, 'serious');
    cam(C, T, u, [21.6, 7.4, -18.8], [20.6, 7.1, -18.2], [14.8, 6.2, -16.9], null, 46, 0.008);
  });
  // "Tree to wood.": closer, cheek to the door
  add(t_.tree17 - 0.06, 'street', DAY, (T, t, u, S, C) => {
    day(S, 14, -17, 0.5);
    S.phone('cut', T); lockedUp(S, true);
    const c = ortizDoor(S, T, 'sweet', { head: [0.05, -0.45, 0.15] });
    faceCam(C, T, u, c, { d0: 6.4, d1: 5.6, side: -0.55, dy: -0.2, ly: -0.5, ox: -0.4, fov: 40 });
  });
  // or1 "Friend... let the boy go.": his face, very serious, very gentle
  add(ls('or1') - 0.02, 'street', TENSE, (T, t, u, S, C) => {
    day(S, 14, -17, 0.5);
    S.phone('cut', T); lockedUp(S, true);
    const c = ortizDoor(S, T, talk(T, 'or1', 'softTalk', 'serious'), { head: [0.05, -0.3, 0.05] });
    faceCam(C, T, u, c, { d0: 5.2, d1: 4.5, side: -0.35, dy: -0.1, ly: -0.2, fov: 40 });
  });
  // l18 "The house did not care what Mr. Ortiz thought.": a shutter swings open, whacks him, swings shut again
  t_.care18 = wt('l18', 'care');
  add(ls('l18') - 0.03, 'street', DAY, (T, t, u, S, C, fx) => {
    day(S, 12, -17, 0.6);
    S.phone('cut', T); lockedUp(S, true);
    crowdOn(S, T, T > t_.care18 + 0.2 ? 'laugh' : 'idle');
    const t0 = t_.care18 - 0.1, open = T < t0 ? 0 : T < t0 + 0.14 ? easeOut((T - t0) / 0.14) : T < t0 + 0.7 ? 1 : 1 - easeIn(clamp((T - t0 - 0.7) / 0.12));
    S.fh.wins[0].shR.rotation.y = Math.PI * open * 0.62;
    const hitT = T > t0 + 0.1;
    const kb = hitT ? easeOut(clamp((T - t0 - 0.1) / 0.3)) : 0;
    S.put(S.ortiz, 11.2 + kb * 1.2, -17.8 + kb * 0.9, 0.35 + kb * 0.3, hitT ? { armL: [-2.95, 0, 0.45], armR: [-2.9, 0, -0.45], lean: 0.2 * kb, head: [-0.2, 0, 0.2] } : { armL: [-0.9, 0, 0.5], armR: [-0.9, 0, -0.5], head: [0, 0, 0.1] }, hitT ? 'dizzy' : 'smile', DECK);
    cam(C, T, u, [16.8, 6.4, -8.8], [16.0, 6.2, -9.8], [10.8, 5.2, -18.2], null, 42, hit(T, [t0 + 0.1], 0.3) ? 0.09 : 0.008);
    flashIn(fx, T - t0 - 0.1, 0.1, 0.15);
  });
  pop(t_.care18 + 0.0, t_.care18 + 0.5, 'BONK!', { x: 0.36, y: 0.36, size: 110, rot: -0.14, color: '#ff8a1f' });
  // l19 "In a hundred and twelve years...": the plaque by the door: EST. 1914
  t_.no19 = wt('l19', 'no');
  add(ls('l19'), 'street', TENSE, (T, t, u, S, C) => {
    day(S, 16, -19, 0.4);
    S.phone('cut', T); lockedUp(S, true);
    cam(C, T, u, [18.4, 7.4, -13.2], [17.8, 7.2, -14.6], [17.3, 7.0, -19.7], null, 40, 0.004);
  });
  pop(wt('l19', 'hundred'), t_.no19 + 0.1, '112 YEARS', { pill: true, size: 80, y: 0.25 });
  // "...no house had ever done this.": the whole crowd, puzzled; pull back wide
  add(t_.no19 - 0.1, 'street', DAY, (T, t, u, S, C) => {
    day(S, 14, -8, 1.0);
    S.phone('cut', T); lockedUp(S, true);
    S.ftruck.visible = true; S.ftruck.position.set(32, 0.04, 2.6); S.ftruck.rotation.set(0, E_, 0);
    crowdOn(S, T, 'idle', null);
    S.crowd.update(T, { mode: (p) => (p.i % 3 === 0 ? 'gasp' : 'idle'), faceMix: (p) => [2, 3, 7, 0][p.i % 4] });
    S.put(S.mayor, 9.5, -11.0, N_ - 0.3, { armL: [-0.2, 0, 0.6], armR: [-0.2, 0, -0.6], head: [-0.2, 0, 0.15] }, 'worried', WALK);
    S.put(S.ortiz, 18.4, -11.4, N_ + 0.4, { armR: [-1.6, 0, 0.6], head: [0, 0, -0.2] }, 'stare', WALK);
    S.put(S.fire2, 22, -10.6, N_ + 0.2, {}, 'worried', WALK);
    S.putDog(S.sniff, 6.0, -10.6, N_ - 0.3, { sit: true, tilt: Math.sin(T * 2) * 0.3, ears: 0.2 }, WALK).setFace('side');
    cam(C, T, u, [14, 6.5, 4], [10, 17, 26], [14, 5.6, -12], [14, 8, -16], 46, 0.01, sm);
  });

  // ======================= GRANDMA =======================
  // gm0 "Houses remember everything, sweetheart.": Grandma beside me in my front yard, gentle
  t_.even = wt('gm0', 'even');
  add(ls('gm0') - 0.04, 'street', GOLD, (T, t, u, S, C) => {
    day(S, -4, -14, 0.5);
    S.phone('cut', T); lockedUp(S, true);
    S.put(S.gma, -8.4, -13.4, 0.55, { armL: [-0.4, 0, 0.2], head: [0.15, -0.35, 0] }, talk(T, 'gm0', 'softTalk', 'sweet'), 0);
    S.put(S.me, -6.0, -12.6, -0.45, { head: [-0.25, 0.25, 0] }, 'worried', 0);
    cam(C, T, u, [-4.4, 4.6, -2.6], [-5.0, 4.6, -4.4], [-7.2, 4.3, -13.0], null, 42, 0.006);
  });
  add(t_.even - 0.06, 'street', GOLD, (T, t, u, S, C) => {
    day(S, -4, -14, 0.5);
    S.phone('cut', T);
    const g = S.put(S.gma, -8.4, -13.4, 0.55, { armL: [-0.4, 0, 0.2], head: [0.15, -0.3, 0] }, talk(T, 'gm0', 'softTalk', 'sweet'), 0);
    faceCam(C, T, u, g, { d0: 5.6, d1: 5.0, side: 0.1, dy: 0.0, ly: -0.1, fov: 40 });
  });
  add(wt('gm0', 'hadn\'t') - 0.25, 'street', SAD, (T, t, u, S, C) => {
    day(S, -4, -14, 0.5);
    S.phone('cut', T);
    const c = S.put(S.me, -6.0, -12.6, -0.45, { head: [0.2, 0.25, 0] }, 'teary', 0);
    faceCam(C, T, u, c, { d0: 5.0, d1: 4.4, side: -0.1, dy: 0.0, fov: 40 });
  });
  // l21 "And she pointed up...": her finger up at the gap between the houses
  t_.at21 = wt('l21', 'at');
  add(ls('l21') - 0.03, 'street', GOLD, (T, t, u, S, C) => {
    day(S, -2, -16, 0.5);
    S.phone('cut', T);
    const k = easeOut(clamp((T - wt('l21', 'pointed')) / 0.3));
    S.put(S.gma, -8.4, -13.4, 0.5, { armR: [-1.0 - 1.95 * k, 0, 0.1 + 0.35 * k], head: [-0.4 * k, 0.2 * k, 0] }, 'sweet', 0);
    S.put(S.me, -6.0, -12.6, -0.45 + k * 0.3, { head: [-0.45 * k, 0, 0] }, 'stare', 0);
    cam(C, T, u, [-9.6, 2.8, -3.8], [-9.4, 2.6, -4.8], [-7.4, 4.6, -13], [-7.4, 6.0, -13.5], 44, 0.006);
  });
  // "...at our tin-can phone.": tilt up the gap to the two cans and their hanging string (the reveal starts)
  add(t_.at21 - 0.05, 'street', TENSE, (T, t, u, S, C) => {
    day(S, 0, -24, 0.6);
    S.phone('cut', T);
    S.put(S.gma, -8.4, -13.4, 0.5, { armR: [-2.95, 0, 0.45], head: [-0.4, 0.2, 0] }, 'sweet', 0);
    S.put(S.me, -6.0, -12.6, -0.15, { head: [-0.45, 0, 0] }, 'stare', 0);
    cam(C, T, u, [-1.4, 3.8, -13.2], [-1.8, 4.6, -14.2], [-5.6, 6.0, -20.5], [-5.3, 10.6, -24], 44, 0.006, sm);
  });

  // ======================= THE REVEAL =======================
  // l22 "The string was cut.": the two cut ends, close: mine in front, Finn's across the gap
  t_.i22 = wt('l22', 'i'); t_.cut22b = wt('l22', 'cut', 1);
  add(ls('l22') - 0.04, 'street', TENSE, (T, t, u, S, C, fx) => {
    day(S, 0, -24, 0.5);
    S.phone('cut', T * 0.3);
    cam(C, T, clamp((t - 0.25) / 0.6), [-2.2, 7.0, -19.6], [-1.8, 7.0, -19.8], [-4.85, 6.2, -24], [4.85, 6.2, -24], 38, 0.003, sm);
    flashIn(fx, t, 0.1, 0.3);
  });
  // "I cut it. The night Finn told me.": a quick flash back: me at my window at night, the scissors, snip; the halves fall
  add(t_.i22 - 0.06, 'street', SNIP, (T, t, u, S, C, fx) => {
    day(S, -4, -24, 0.4, 2);
    S.mh.open(1);
    S.scis.visible = true;
    const snip = t_.cut22b + 0.05, sk = T < snip - 0.12 ? 0 : clamp((T - snip + 0.12) / 0.12);
    S.scis.userData.snip(sk);
    const c = meWin(S, { armR: [-1.2, 0, -0.1], armL: [-0.3, 0, 0.1], head: [0.3, 0.15, 0] }, T > snip ? 'sob' : 'teary', 0.8);
    S.phone('snip', T, { fall: clamp((T - snip) / 0.45), cutX: -4.45 });
    nightGlow(S, 0.05); S.mh.roomLight.intensity = 10; glowFace(c, 0.25);
    winCam(C, T, u, c, { d0: 6.4, d1: 5.8, side: 0.45, dy: -0.6, ly: -0.9, shake: hit(T, [snip], 0.2) ? 0.05 : 0.008 });
    flashIn(fx, t, 0.15, 0.7);
  });
  pop(t_.cut22b + 0.05, t_.cut22b + 0.5, 'SNIP', { x: 0.62, y: 0.42, size: 84, rot: 0.1, color: '#ffffff' });
  // l23 "The house wasn't keeping Finn.": my face as I realise, back in the yard
  t_.it23 = wt('l23', 'it');
  add(ls('l23') - 0.03, 'street', GOLD, (T, t, u, S, C, fx) => {
    day(S, -2, -14, 0.5);
    S.phone('cut', T); lockedUp(S, true);
    flashIn(fx, t, 0.15, 0.5);
    const c = S.put(S.me, -6.0, -12.6, 0.2, { head: [-0.15, 0, 0] }, T < 78.6 ? 'stare' : 'shock', 0);
    faceCam(C, T, u, c, { d0: 5.4, d1: 4.0, side: 0.0, dy: 0.0, fov: 40, shake: 0.006 });
  });
  // "It was waiting... for us.": me below, looking up at Finn in his window, looking down at me
  add(t_.it23 - 0.06, 'street', GOLD, (T, t, u, S, C) => {
    day(S, 0, -22, 0.6);
    S.phone('cut', T); lockedUp(S, true);
    const c = finnWin(S, { armL: [-2.2, 0, 0.3], head: [0.3, 0, 0] }, T > wt('l23', 'for') - 0.1 ? 'gladCry' : 'teary', 0.3);
    winCam(C, T, u, c, { d0: 7.0, d1: 6.0, side: 0.35 });
  });

  // ======================= FIXING IT =======================
  // l24 "I ran up to my room,": across the yard and in at my door
  t_.tied = wt('l24', 'tied'); t_.and24 = wt('l24', 'and'); t_.can24 = wt('l24', 'can');
  add(ls('l24') - 0.03, 'street', BRIGHT, (T, t, u, S, C) => {
    day(S, -10, -14, 0.6);
    S.phone('cut', T); lockedUp(S, true);
    const k = clamp(t / 1.0);
    const m = S.put(S.me, lerp(-5.5, -13.6, k), lerp(-12.8, -18.4, k), -2.15, run(T, 16, 1.1), 'determined', k > 0.85 ? 1.0 : 0);
    const mp = m.root.position;
    cam(C, T, u, [-4.0, 4.6, -18.6], [-4.2, 4.5, -18.3], [mp.x, mp.y + 2.7, mp.z], null, 46, 0.025, (x) => x);
  });
  // "tied the string back together,": at my window, leaning out with my end; Finn's end drifts over to my hand (the house
  // is helping); a knot, a sparkle, the string pulls tight and Finn's window pops open
  t_.knot = t_.and24 - 0.15;
  add(t_.tied - 0.08, 'street', GOLD, (T, t, u, S, C) => {
    day(S, -2, -24, 0.4);
    S.mh.open(1); lockedUp(S, true);
    const c = meWin(S, { armL: [-1.85, 0, 0.18], armR: [-1.85, 0, -0.18], head: [0.3, 0.1, 0] }, T < t_.knot ? 'determined' : 'gladCry', 0.6);
    const my = handW(c, 'R', 2.15); my[2] -= 0.15;
    if (T < t_.knot) {
      const e = S.phone('float', T, { my, k: easeOut(clamp((T - t_.tied + 0.02) / 0.55)), tied: false });
      S.burst(e, 1.4, 0.8, T * 3);
    } else {
      S.phone('knot', T);
      S.burst2([KNOT_X, MYCAN[1] + 0.2, SIDE_Z], 3.0 * easeOut(clamp((T - t_.knot) / 0.25)), clamp(1 - (T - t_.knot - 0.15) / 0.5), T);
      S.fh.sideOpen(easeOut(clamp((T - t_.knot - 0.15) / 0.25)));
    }
    winCam(C, T, u, c, { d0: 7.6, d1: 6.8, side: 0.5, dy: -0.9, ly: -1.1, ox: 0.6, fov: 42, shake: 0.01 });
  });
  pop(t_.knot + 0.05, t_.knot + 0.6, '✨ TIED!', { x: 0.5, y: 0.33, size: 80, rot: -0.06, color: '#ffe14a' });
  // "and picked up the can!": I lift my can off the sill, to my mouth
  add(t_.and24 - 0.03, 'street', GOLD, (T, t, u, S, C) => {
    day(S, -2, -24, 0.4);
    S.mh.open(1); lockedUp(S, true); S.fh.sideOpen(1);
    const k = easeOut(clamp(t / 0.45));
    const c = meWin(S, { armR: [-0.9 - 1.0 * k, 0, -0.3 - 0.2 * k], head: [0.1, 0, 0] }, 'determined', 0.3);
    const v = S.canAtFace(S.myCan, c, 0.85, -0.62, 0.32);
    const p0 = MYCAN; S.myCan.position.set(lerp(p0[0], v.x, k), lerp(p0[1], v.y, k), lerp(p0[2], v.z, k));
    S.phone('knot', T, { myHeld: true, sag: 0.2 });
    winCam(C, T, u, c, { d0: 6.2, d1: 5.4, side: -0.6, dy: 0.15, ly: -0.25, shake: 0.008 });
  });
  // l25 "Finn? I lied. I do care. I care a lot.": into the can, sincere and teary
  t_.care25 = wt('l25', 'i', 1);
  const meTalkCan = (S, T, face) => {
    S.mh.open(1); lockedUp(S, true); S.fh.sideOpen(1);
    const c = meWin(S, { armR: [-1.9, 0, -0.5], head: [0.05, 0, 0.05] }, face, 0.3);
    S.canAtFace(S.myCan, c, 0.75, -0.75, 0.4);
    S.phone('knot', T, { myHeld: true, sag: 0.2 });
    return c;
  };
  add(ls('l25') - 0.03, 'street', WARMish(GOLD), (T, t, u, S, C) => {
    day(S, 0, -24, 0.6, 0.3);
    meTalkCan(S, T, talk(T, 'l25', 'tearyTalk', 'teary'));
    finnWin(S, { head: [0.1, 0, 0] }, 'stare', 0.2);
    nightGlow(S, 0); cam(C, T, u, [0.8, 13.6, -15.6], [0.0, 13.3, -17.0], [-4.6, 12.4, -24], [-5.0, 12.6, -24], 44, 0.006);
  });
  add(t_.care25 - 0.08, 'street', WARMish(GOLD), (T, t, u, S, C) => {
    day(S, -2, -24, 0.4, 0.3);
    const c = meTalkCan(S, T, talk(T, 'l25', 'tearyTalk', 'teary'));
    winCam(C, T, u, c, { d0: 5.6, d1: 4.7, side: -0.8, dy: 0.35, ly: -0.15 });
  });
  // fn1 "Me too.": Finn at his open window, his can at his ear, then at his mouth; a teary smile
  add(le('l25') + 0.05, 'street', WARMish(GOLD), (T, t, u, S, C) => {
    day(S, 2, -24, 0.4, 0.3); sunFromLeft(S, 2, -24);
    S.mh.open(1); lockedUp(S, true); S.fh.sideOpen(1);
    const spk = T > wt('fn1', 'me') - 0.3;
    const c = finnWin(S, { armL: [-2.0, 0, 0.5], head: [0.05, 0, spk ? 0 : -0.2] }, spk ? talk(T, 'fn1', 'tearyTalk', 'gladCry') : 'teary', 0.3);
    S.canAtFace(S.fCan, c, 0.3, -0.1, -0.8, 0.9);
    S.phone('knot', T, { fHeld: true, sag: 0.2 });
    winCam(C, T, u, c, { d0: 6.0, d1: 5.0, side: 0.45, dy: -0.1, ly: -0.25 });
  });

  // ======================= THE DOOR =======================
  // l26 "Click. The front door swung open.": the lock clicks; the big red door swings open; warm gold light pours out
  t_.click = wt('l26', 'click'); t_.swung = wt('l26', 'swung');
  add(ls('l26') - 0.04, 'street', GOLD, (T, t, u, S, C, fx) => {
    day(S, 14, -16, 0.5, 0.35);
    S.phone('knot', T); lockedUp(S, true);
    const k = easeOut(clamp((T - t_.swung + 0.2) / 0.9));
    S.fh.door.rotation.y = 1.25 * k - (T > t_.click && T < t_.click + 0.1 ? 0.02 : 0);
    S.fh.hallMat.emissiveIntensity = 2.2 * k;
    S.burst([14, DECK + 4.2, -19.8], 5 * k, 0.5 * k, T);
    cam(C, T, u, [14.6, 6.4, -10.6], [14.3, 5.8, -13.0], [14, 5.6, -20], null, 42, hit(T, [t_.click], 0.15) ? 0.03 : 0.006);
    flashIn(fx, T - t_.click, 0.1, 0.12);
  });
  pop(t_.click, t_.click + 0.5, 'CLICK!', { x: 0.5, y: 0.32, size: 100, rot: -0.08, color: '#ffe14a' });
  // l27 "And the house gave a memory back.": Finn steps out; a marble floats out of the glowing door
  t_.not27 = wt('l27', 'not'); t_.two27 = wt('l27', 'two'); t_.one27 = wt('l27', 'one', 1); t_.and27 = wt('l27', 'and', 1);
  const doorGlow = (S) => { S.fh.door.rotation.y = 1.25; S.fh.hallMat.emissiveIntensity = 2.2; };
  const m1 = (T) => { const k = clamp((T - (ls('l27') + 0.3)) / 2.0); return [14 - 0.5 * easeOut(k) + Math.sin(T * 2) * 0.1, DECK + 3.6 + easeOut(k) * 1.6 + Math.sin(T * 2.6) * 0.1, -20.2 + easeOut(k) * 3.4]; };
  const m2 = (T) => { const k = clamp((T - (t_.two27 - 0.2)) / 0.8); return [14 + 1.2 * easeOut(k) + Math.sin(T * 2.2) * 0.1, DECK + 3.6 + easeOut(k) * 1.8 + Math.sin(T * 2.3 + 1) * 0.1, -20.2 + easeOut(k) * 3.0]; };
  add(ls('l27'), 'street', GOLD, (T, t, u, S, C) => {
    day(S, 14, -16, 0.5, 0.35);
    S.phone('knot', T); lockedUp(S, true); doorGlow(S);
    const fk = clamp(t / 0.8);
    const c = S.put(S.finn, 13.0, lerp(-20.5, -16.6, fk), 0.2, fk < 1 ? walkP(T, 7, 0.5) : { head: [-0.2, 0.3, 0] }, 'gasp', DECK);
    S.marbles[0].set(m1(T), clamp((T - ls('l27') - 0.25) / 0.4), 1, T);
    cam(C, T, u, [16.6, 5.6, -8.6], [15.6, 5.8, -10.4], [14, 6.0, -18.6], null, 42, 0.006);
  });
  // "Not one marble... two!": the second pops out; I'm at the steps now
  add(t_.not27 - 0.04, 'street', GOLD, (T, t, u, S, C) => {
    day(S, 14, -16, 0.5, 0.35);
    S.phone('knot', T); lockedUp(S, true); doorGlow(S);
    S.put(S.finn, 12.6, -16.4, 0.4, { head: [-0.25, 0.2, 0] }, T > t_.two27 ? 'starry' : 'gasp', DECK);
    S.put(S.me, 15.4, -16.2, -0.4, { head: [-0.35, 0, 0] }, T > t_.two27 ? 'starry' : 'gasp', DECK);
    S.marbles[0].set(m1(T), 1, 1, T);
    S.marbles[1].set(m2(T), clamp((T - t_.two27 + 0.25) / 0.3), 1, T);
    S.burst(m2(T), 3.0 * easeOut(clamp((T - t_.two27) / 0.25)), T > t_.two27 ? clamp(1 - (T - t_.two27 - 0.2) / 0.4) : 0, T);
    cam(C, T, u, [14.2, 5.6, -6.0], [14.1, 5.8, -7.6], [14, 6.6, -17], null, 46, 0.006);
  });
  pop(t_.two27, Math.min(t_.two27 + 0.7, t_.one27 - 0.1), '2', { x: 0.5, y: 0.2, size: 150, rot: 0.08, color: '#ffe14a' });
  // "One for Finn...": it settles in his hands; his face lit gold
  add(t_.one27 - 0.08, 'street', GOLD, (T, t, u, S, C) => {
    day(S, 13, -16, 0.4, 0.35);
    S.phone('knot', T); lockedUp(S, true); doorGlow(S);
    const c = S.put(S.finn, 12.6, -16.4, 0.4, { ...HOLD, head: [0.15, 0, 0] }, 'sweet', DECK);
    const k = easeOut(clamp(t / 0.4));
    S.marbles[0].set(lerpV([13.5, DECK + 5.2, -17.2], chest(c, 1.45, 3.15), k), 0.7, 0.6, T);
    faceCam(C, T, u, c, { d0: 5.4, d1: 4.8, side: 0.15, dy: -0.4, ly: -0.6, fov: 40 });
  });
  // "...and one for me.": mine
  add(t_.and27 - 0.06, 'street', GOLD, (T, t, u, S, C) => {
    day(S, 15, -14, 0.4, 0.35);
    S.phone('knot', T); lockedUp(S, true); doorGlow(S);
    const c = S.put(S.me, 15.4, -16.2, -0.4, { ...HOLD, head: [0.15, 0, 0] }, 'sweet', DECK);
    const k = easeOut(clamp(t / 0.35));
    S.marbles[1].set(lerpV([15.0, DECK + 5.0, -16.8], chest(c, 1.45, 3.15), k), 0.7, 0.6, T);
    faceCam(C, T, u, c, { d0: 5.0, d1: 4.4, side: -0.2, dy: -0.4, ly: -0.6, fov: 40 });
  });

  // ======================= THE MEMORY =======================
  // l28 "It was the same memory.": the two of us, side by side, looking into our marbles; push into mine
  t_.finns28 = wt('l28', "finn's"); t_.a28 = wt('l28', 'a'); t_.crying = wt('l28', 'crying');
  add(ls('l28') + 0.03, 'street', GOLD, (T, t, u, S, C, fx) => {
    day(S, 14, -15, 0.4, 0.35);
    S.phone('knot', T); lockedUp(S, true); doorGlow(S);
    const f = S.put(S.finn, 13.0, -16.6, 0.35, { ...HOLD, head: [0.35, 0, 0] }, 'sweet', DECK);
    const m = S.put(S.me, 15.0, -16.4, -0.35, { ...HOLD, head: [0.35, 0, 0] }, 'sweet', DECK);
    S.marbles[0].set(chest(f, 1.45, 3.15), 0.8, 0.7, T); S.marbles[1].set(chest(m, 1.45, 3.15), 0.8, 0.7, T); glowFace(m, 0.15);
    const mp = chest(m, 1.45, 3.15);
    cam(C, T, u, [14.0, 7.4, -9.2], [mp[0] + 0.2, mp[1] + 0.3, mp[2] + 2.0], [14, 5.6, -16.4], mp, 44, 0.004, (x) => easeIn(x));
    fx.flash = Math.max(fx.flash || 0, 0.9 * clamp((t - 0.75) / 0.25));
  });
  // "Finn's moving-in day, six years ago.": inside the marble: the front steps, boxes, little Finn
  add(t_.finns28 - 0.04, 'marble', MARB, (T, t, u, S, C, fx) => {
    S.dio('finn');
    S.swirl.rotation.set(T * 0.3, T * 0.5, 0);
    S.put(S.lFinn, 0.0, -2.6, 0.1, { sit: true, armL: [-1.0, 0, 0.25], armR: [-1.0, 0, -0.25], head: [0.3, 0, 0] }, 'cry', sitY(2.9, 0.5));
    flashIn(fx, t, 0.2, 0.8);
    marbleCam(C, T, u, 26, 13.5, 9, 6.4, 0.2, [0, 4.2, -0.5]);
    fx.flash = Math.max(fx.flash || 0, 0.9 * clamp((t - (t_.a28 - t_.finns28) + 0.25) / 0.25));
  }, { chip: '6 YEARS AGO' });
  // "A little kid crying on the front steps, because he didn't know anybody.": full screen, warm and old: little Finn
  // on the steps of his new house among the boxes, his mum and dad carrying more in from the truck
  const memSet = (S, T) => {
    S.phone('cut', T); S.strA.visible = S.strB.visible = false; for (const f of S.frays) f.visible = false; S.myCan.visible = S.fCan.visible = false;
    truckAt(S, 19); S.boxesAt([[11.0, DECK, -18.6, 0.1], [17.1, DECK, -18.4, -0.2], [11.6, 0, -11.8, 0.3], [16.8, 0, -11.6, -0.3], [18.6, 0, -10.0, 0.5], [5.4, 0.04, 1.6, 0.2], [5.2, 1.9, 1.7, -0.1]]);
    S.fh.door.rotation.y = 1.3;
  };
  add(t_.a28 - 0.04, 'street', MEM, (T, t, u, S, C, fx) => {
    day(S, 14, -13, 0.5);
    memSet(S, T);
    flashIn(fx, t, 0.25, 0.9);
    const c = S.put(S.lilFinn, 14.0, -13.5, 0.0, { sit: true, armL: [-1.1, 0, 0.3], armR: [-1.1, 0, -0.3], head: [0.25 + Math.sin(T * 5) * 0.04, 0, 0] }, T > t_.crying - 0.2 ? 'cry' : 'sob', sitY(1.2, 0.5));
    S.put(S.lilDad, 9.0, -7.5, 0.9, walkP(T, 6, 0.4, { armL: [-1.3, 0, 0.3], armR: [-1.3, 0, -0.3] }), 'smile', WALK);
    S.heldBox2.visible = false;
    const h = headOf(c);
    cam(C, T, u, [h[0] + 0.8, h[1] + 3.0, h[2] + 11.5], [h[0] + 0.3, h[1] + 0.2, h[2] + 4.2], [h[0], h[1] - 0.6, h[2] - 2], [h[0], h[1] - 0.2, h[2]], 42, 0.004);
  }, { chip: '6 YEARS AGO' });
  // l29 "And another little kid, climbing over the fence with half a cookie.": little me, up and over
  add(ls('l29') + 0.08, 'street', MEM, (T, t, u, S, C) => {
    day(S, 2, -15, 0.5);
    memSet(S, T);
    const k = clamp((t - 0.4) / 1.7);
    const x = lerp(-1.4, 1.5, k), y = Math.sin(k * Math.PI) * 2.4;
    S.put(S.lilMe, x, -15.6, E_ - 0.1, { armR: [-1.4, 0, -0.2], armL: [-2.6 + Math.sin(T * 9) * 0.3, 0, 0.3], legL: [-0.9 * Math.sin(k * Math.PI), 0, 0], legR: [0.4 * Math.sin(k * Math.PI), 0, 0] }, k > 0.3 && k < 0.8 ? 'determined' : 'smile', y);
    S.put(S.lilFinn, 14.0, -13.5, -0.3, { sit: true, armL: [-1.1, 0, 0.3], armR: [-1.1, 0, -0.3], head: [0.15, -0.3, 0] }, 'sob', sitY(1.2, 0.5));
    cam(C, T, u, [6.6, 4.2, -8.0], [5.8, 4.0, -8.8], [0.4, 3.6, -15.6], [0.9, 3.4, -15.6], 44, 0.006);
  }, { chip: '6 YEARS AGO' });
  // lt0 "Want to be best friends?": little me, shy, holding out half a cookie
  add(ls('lt0') - 0.03, 'street', MEM, (T, t, u, S, C) => {
    day(S, 6, -15, 0.5);
    memSet(S, T);
    const c = S.put(S.lilMe, 15.8, -11.3, -2.48, { armR: [-1.45, 0, 0.1], head: [-0.15, 0, 0.12] }, talk(T, 'lt0', 'softTalk', 'shy'), WALK);
    S.put(S.lilFinn, 14.0, -13.5, 0.4, { sit: true, armL: [-1.1, 0, 0.3], armR: [-1.1, 0, -0.3], head: [-0.1, 0.2, 0] }, T > 104.7 ? 'teary' : 'sob', sitY(1.2, 0.5));
    const h = headOf(c);
    cam(C, T, u, [13.3, 5.0, -15.0], [13.6, 4.8, -14.6], [h[0] - 0.2, h[1] - 0.6, h[2] - 0.2], null, 42, 0.004);
  }, { chip: '6 YEARS AGO' });
  // fn2 "I was the new kid once. And you fixed it in one minute.": Finn today, laughing and teary, the marble glowing
  t_.and2 = wt('fn2', 'and');
  add(ls('fn2') - 0.03, 'street', GOLD, (T, t, u, S, C, fx) => {
    day(S, 13, -16, 0.4, 0.35);
    S.phone('knot', T); lockedUp(S, true); doorGlow(S);
    flashIn(fx, t, 0.2, 0.7);
    const c = S.put(S.finn, 13.0, -16.6, 0.35, { ...HOLD, head: [0.05, 0, Math.sin(T * 6) * 0.04] }, talk(T, 'fn2', 'tearyTalk', 'gladCry'), DECK);
    S.marbles[0].set(chest(c, 1.45, 3.15), 0.8, 0.7, T); glowFace(c, 0.15);
    faceCam(C, T, u, c, { d0: 5.4, d1: 4.6, side: 0.25, dy: -0.3, ly: -0.4, fov: 40 });
  });
  add(t_.and2 - 0.06, 'street', GOLD, (T, t, u, S, C) => {
    day(S, 14, -16, 0.4, 0.35);
    S.phone('knot', T); lockedUp(S, true); doorGlow(S);
    const f = S.put(S.finn, 13.2, -16.6, 0.45, { armL: [-0.6, 0, 0.2], armR: [-1.25, 0, -0.42], head: [0, 0.25, 0.08] }, talk(T, 'fn2', 'laugh', 'gladCry'), DECK);
    const m = S.put(S.me, 14.9, -16.4, -0.5, { armL: [-1.25, 0, 0.42], armR: [-0.6, 0, -0.2], head: [0, -0.25, -0.08] }, T > 108.4 ? 'laugh' : 'gladCry', DECK);
    S.marbles[0].set(handW(f, 'R', 2.2), 0.85, 1, T); S.marbles[1].set(handW(m, 'L', 2.2), 0.85, 1, T); glowFace(m, 0.12);
    cam(C, T, u, [12.4, 6.9, -9.6], [15.6, 6.7, -10.2], [14.0, 6.0, -16.4], null, 40, 0.005);
  });

  // ======================= GOODBYE =======================
  // l30 "So Finn moved, three hundred miles away.": the truck drives off down the street, Finn waving from the cab
  t_.three30 = wt('l30', 'three'); t_.grandma30 = wt('l30', 'grandma');
  add(ls('l30') - 0.1, 'street', GOLD, (T, t, u, S, C) => {
    day(S, 30, 0, 1.0, 0.45);
    S.phone('knot', T);
    const tx = 18 + easeIn(clamp(t / 2.2)) * 30;
    truckAt(S, tx);
    S.put(S.finn, tx + 7.6, 2.9, 0.0, { sit: true, armR: [-2.6 + Math.sin(T * 9) * 0.35, 0, -0.3], head: [0, 0.4, 0] }, 'gladCry', 1.15);
    S.put(S.me, 8.6, 9.2, N_ + 0.5, { armR: [-2.7 + Math.sin(T * 9 + 1) * 0.35, 0, 0.35] }, 'teary', WALK);
    S.put(S.gma, 5.8, 9.8, N_ + 0.3, { armL: [-0.4, 0, 0.2] }, 'sweet', WALK);
    cam(C, T, u, [21, 5.2, 15.5], [23, 5.6, 16.5], [24, 4.6, 2.8], [tx + 7, 4.8, 2.8], 44, 0.006);
  });
  pop(t_.three30, t_.grandma30 - 0.1, '🗺️ 300 MILES', { pill: true, size: 74, y: 0.25 });
  // "Grandma says no string is that long.": Grandma's hand on my shoulder, a gentle smile; my teary smile
  add(t_.grandma30 - 0.06, 'street', GOLD, (T, t, u, S, C) => {
    day(S, 6, 9, 0.5, 0.5);
    S.phone('knot', T);
    S.put(S.gma, 5.4, 9.6, 0.25 + Math.PI * 0.0, { armR: [-0.9, 0, 0.6], head: [0.2, 0.3, 0] }, cblink(T, 'sweet', 2.2), WALK);
    const m = S.put(S.me, 7.4, 9.0, -0.25, { head: [-0.2, -0.25, 0] }, 'teary', WALK);
    S.me.root.rotation.y = N_ - 0.25; S.gma.root.rotation.y = N_ + 0.25;
    const h = headOf(m);
    cam(C, T, u, [h[0] - 1.0, h[1] + 0.4, h[2] - 9.6], [h[0] - 1.0, h[1] + 0.3, h[2] - 8.6], [h[0] - 1.0, h[1] - 0.1, h[2]], null, 44, 0.005);
  });
  // l31 "But every night at eight o'clock...": night, my room: the clock ticks over to 8:00
  t_.eight31 = wt('l31', 'eight'); t_.my31 = wt('l31', 'my'); t_.rings31 = wt('l31', 'rings');
  add(ls('l31') - 0.03, 'street', NIGHT, (T, t, u, S, C) => {
    day(S, -10, -24, 0.4, 2);
    S.phone('long', T);
    const c = S.mh.clock; c.material.map = T < t_.eight31 + 0.1 ? CLOCK759() : CLOCK8();
    nightGlow(S, 0); S.mh.roomLight.intensity = 14;
    const p = [-12.75 + 0.05, MYWIN.floor + 4.9, -23.4];
    cam(C, T, u, [p[0] + 3.0, p[1] + 0.2, p[2] + 0.9], [p[0] + 2.2, p[1] + 0.1, p[2] + 0.6], p, null, 42, hit(T, [t_.eight31 + 0.1], 0.2) ? 0.02 : 0.004);
  });
  pop(t_.eight31 + 0.1, t_.my31 - 0.05, '🕗 8:00 PM', { pill: true, size: 72, y: 0.25 });
  // "...my can still rings.": my can on the sill wiggles and rings; its knotted string runs off over the hills
  add(t_.my31 - 0.08, 'street', NIGHT, (T, t, u, S, C) => {
    day(S, -4, -24, 0.4, 1.6);
    S.mh.open(1); S.fh.winMat.emissiveIntensity = 0; S.fh.roomLight.intensity = 0;
    const r = T > t_.rings31 - 0.25;
    S.phone('long', T);
    if (r) { S.myCan.rotation.set(Math.sin(T * 60) * 0.12, Math.sin(T * 47) * 0.1, Math.sin(T * 53) * 0.08); S.ring(0, [MYCAN[0] + 1.2, MYCAN[1] + 0.6, MYCAN[2] + 0.3], 1.5, T); S.ring(1, [MYCAN[0] - 0.5, MYCAN[1] + 0.9, MYCAN[2] + 0.6], 1.2, T + 0.3); S.phone('long', T, { myHeld: true }); }
    const c = meWin(S, { armR: [r ? -1.4 : -0.3, 0, -0.2], head: [0.2, 0, 0] }, r ? 'hugeGrin' : 'smile', 0.15);
    nightGlow(S, 0.04); S.mh.roomLight.intensity = 9; glowFace(c, 0.3);
    winCam(C, T, u, c, { d0: 7.0, d1: 6.2, side: -0.4, dy: -0.6, ly: -0.9, shake: r ? 0.02 : 0.006 });
  });
  // l32 "So if your best friend is moving away, don't pretend you don't care.": the warm evening, me at my window, my
  // can to my ear, happy; the knotted string running off over the hills
  t_.houses32 = wt('l32', 'houses'); t_.because = wt('l32', 'because');
  add(ls('l32') + 0.04, 'street', GOLD, (T, t, u, S, C) => {
    day(S, -4, -24, 0.6, 1.0);
    S.mh.open(1); S.fh.roomLight.intensity = 0;
    const c = meWin(S, { armR: [-2.65, 0, -0.3], head: [0.05, 0, 0.15] }, cblink(T, 'sweet', 2.6), 0.2);
    S.canAtFace(S.myCan, c, 0.2, -0.05, 0.95, -0.9);
    S.phone('long', T, { myHeld: true });
    winCam(C, T, u, c, { d0: 5.4, d1: 7.2, side: -0.45, dy: -0.2, ly: -0.4 });
  });
  // "Houses remember everything. Because in this town...": pull back high and wide over the warm street; the bell
  add(t_.houses32 - 0.06, 'street', GOLD, (T, t, u, S, C, fx) => {
    day(S, 0, -20, 1.6, 1.0);
    S.mh.open(1); S.fh.roomLight.intensity = 0;
    meWin(S, { armR: [-2.4, 0, -0.75] }, 'sweet', 0.2);
    S.canAtFace(S.myCan, S.me, 0.35, -0.05, 0.85, -0.9);
    S.phone('long', T, { myHeld: true });
    const k = clamp((T - t_.houses32) / (122.6 - t_.houses32));
    cam(C, T, 0, lerpV([2.0, 13.0, -10.0], [36, 52, 64], sm(k)), null, lerpV([-4.0, 11.8, -24.0], [0, 16, -70], sm(k)), null, 44, 0.006);
  });

  shots.sort((a, b) => a.start - b.start);
  return { shots };
}

// a slightly warmer copy of a grade
function WARMish(g) { return { ...g, sepia: 0.06, exposure: (g.exposure || 1) + 0.02 }; }
// the wall clock textures (made on first use)
let _c759 = null, _c8 = null;
function clockTexture(hh, mm) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#fffdf6'; g.beginPath(); g.arc(128, 128, 120, 0, 6.3); g.fill(); g.lineWidth = 14; g.strokeStyle = '#e0453a'; g.stroke();
  g.fillStyle = '#1c1a24'; g.font = '800 34px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let k = 1; k <= 12; k++) { const a = k / 12 * 6.283; g.fillText(String(k), 128 + Math.sin(a) * 88, 128 - Math.cos(a) * 88); }
  g.lineCap = 'round'; const ha = ((hh % 12) + mm / 60) / 12 * 6.283, ma = mm / 60 * 6.283;
  g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(ha) * 52, 128 - Math.cos(ha) * 52); g.stroke();
  g.lineWidth = 8; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(ma) * 80, 128 - Math.cos(ma) * 80); g.stroke();
  g.fillStyle = '#e0453a'; g.beginPath(); g.arc(128, 128, 10, 0, 6.3); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function CLOCK759() { return _c759 || (_c759 = clockTexture(7, 59)); }
function CLOCK8() { return _c8 || (_c8 = clockTexture(8, 0)); }
