// Shot list for "Explained #4: Why do your fingers get wrinkly in the bath?". Story in the bathroom (Lily in a bubble
// bath; her little brother Max at the end), the science in the dioramas (the giant hand, the fingertip cut open, the
// tire on the wet road, the marble lab), labels, stamps and marble counters drawn over the picture, and an end card.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeHome, TUB, WY, HAND, CUT, ROAD, LABR } from './sets.js';

export const makers = { home: () => makeHome() };
export const captionStyle = { size: 96, weight: 900, stroke: 0.16, shadow: 0.5, y: 0.73, color: '#ffffff', voiceColor: '#ffe11f', voiceScale: 1.2 };
export const style = { roblox: true };

const EXTRA = [];   // per-shot 2D extras
const SCR = {};     // screen positions written by the shots each frame
const COUNT = { w: 0, s: 0 };
let END = 0;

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
  const DIO = { exposure: 1.0, bloom: [0.4, 0.5, 0.82], vignette: 0.42, sat: 1.12 };
  const XRAY = { exposure: 1.0, bloom: [0.6, 0.5, 0.75], vignette: 0.5, sat: 1.15 };
  const headOf = (c) => { c.root.updateMatrixWorld(true); const m = new THREE.Vector3(); c.head.getWorldPosition(m); m.y += 0.6 * c.root.scale.y; return m; };
  const aim = (C, T, u, c, a, b, lo = [0, -0.3, 0], fov = 40, shake = 0.012) => {
    const h = headOf(c); const k = ease(clamp(u)); const o = lerpV(a, b ?? a, k);
    camV(C, T, new THREE.Vector3(h.x + o[0], h.y + o[1], h.z + o[2]), new THREE.Vector3(h.x + lo[0], h.y + lo[1], h.z + lo[2]), fov, shake);
  };
  const toScr = (C, v) => { const p = v.clone().project(C); return [(p.x + 1) / 2, (1 - p.y) / 2]; };
  const Hd = (x, y, z) => [HAND[0] + x, y, HAND[1] + z];
  const Ct = (x, y, z) => [CUT[0] + x, y, CUT[1] + z];
  const Rd = (x, y, z) => [ROAD[0] + x, y, ROAD[1] + z];
  const Lb = (x, y, z) => [LABR[0] + x, y, LABR[1] + z];
  const home = (S) => { S.reset(); };
  // Lily in the bath: sitting low, facing +z; her hands (pose) and her face
  const LX = TUB[0] - 2.4, LZ = TUB[1] - 0.7;
  const HANDS_UP = { armL: [-2.45, 0, 0.32], armR: [-2.45, 0, -0.32] };
  const lily = (S, T, pose = {}, fc = 'neutral', foamK = 0.3) => { S.put(S.lily, LX, LZ, 0, { sit: true, ...pose }, fc, 0.5); S.foam(foamK, T, LX); };
  const max = (S, T, pose = {}, fc = 'neutral', foamK = 1.2) => { S.put(S.max, LX, LZ, 0, { sit: true, ...pose }, fc, 0.8); S.foam(foamK, T, LX); };
  const MAT = [TUB[0] + 3.2, TUB[1] + 5.6];

  // 1. "This girl has been in the bath for twenty minutes.": in through the door to the bubble bath; she plays with the duck
  add(0, HOME, (T, t, u, S, C) => {
    home(S);
    const push = Math.sin(T * 2.4);
    lily(S, T, { armR: [-1.3 - 0.25 * push, 0, -0.15], armL: [-0.4, 0, 0.2], head: [0.25, -0.25, 0] }, 'happy');
    S.duck.position.set(LX + 1.7 + push * 0.35, WY + 0.05 + Math.abs(Math.sin(T * 4.8)) * 0.08, LZ + 1.7); S.duck.rotation.y = -0.6 + push * 0.2;
    S.clockAt(10 / 12 + T * 0.01);
    cam(C, T, u, [4.5, 9.5, 14.5], [1.2, 6.4, 6.4], [-1.0, 3.6, TUB[1]], [LX + 0.4, 3.4, LZ], 44, 0.012);
  }, { labels: [{ text: '🛁 EXPLAINED #4', x: 0.5, y: 0.12, t0: 0.15, color: '#9fe3ff' }, { text: '⏱ 20 MINUTES', x: 0.5, y: 0.21, t0: w('n01', 8) - 0.05, color: '#ffe11f' }] });
  // 2. "And now her fingers look like...": she lifts her hands out of the bubbles and stares
  add(ls('n02') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    const up = smooth(ls('n02'), ls('n02') + 0.5, T);
    lily(S, T, { armL: [lerp(-0.3, -2.45, up), 0, 0.32], armR: [lerp(-0.3, -2.45, up), 0, -0.32], head: [0.32 * up, 0, 0] }, up > 0.6 ? 'stare' : 'neutral');
    aim(C, T, u, S.lily, [0.9, -0.2, 5.6], [0.7, -0.3, 4.6], [0, -0.7, 0], 40);
  });
  // 3. "...tiny raisins.": the giant hand, wrinkly, and a raisin pops in beside it
  add(w('n02', 5) - 0.1, DIO, (T, t, u, S, C) => {
    home(S);
    const rk = easeOut(smooth(w('n02', 7) - 0.15, w('n02', 7) + 0.25, T));
    S.giant.set(T, { wrinkle: 1, raisin: rk });
    cam(C, T, u, Hd(2.0, 14.4, 13.5), Hd(1.8, 14.6, 11.8), Hd(1.4, 14.2, 0), Hd(1.9, 14.6, 0), 40, 0.01);
  }, { labels: [{ text: '🍇 RAISIN FINGERS', x: 0.5, y: 0.14, t0: w('n02', 7) - 0.05, color: '#d9a0ff' }] });
  // 4. "Mom! My fingers are broken!": she yells at the door, hands up
  add(ls('l1') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    const wv = Math.sin(T * 13);
    lily(S, T, { armL: [-2.7 + wv * 0.15, 0, 0.5], armR: [-2.7 - wv * 0.15, 0, -0.5], head: [-0.1, 0.25, 0], lean: -0.05 }, T < w('l1', 1) ? 'yell' : 'scream');
    aim(C, T, u, S.lily, [-2.4, 0.3, 6.6], [-2.0, 0.2, 5.6], [0.3, -0.5, 0], 42, 0.03);
  }, { labels: [{ text: '😱 BROKEN?!', x: 0.5, y: 0.15, t0: w('l1', 4) - 0.05, color: '#ff8a8a' }] });
  // 5. "They're not broken. Most people think the skin is just...": the hand again, slowly turning
  add(ls('n03') - 0.1, DIO, (T, t, u, S, C) => {
    home(S);
    S.giant.set(T, { wrinkle: 1, turn: lerp(-0.25, 0.15, u) });
    cam(C, T, u, Hd(-3.5, 11, 21), Hd(-2.4, 11.5, 19), Hd(0, 11.5, 0), Hd(0, 12.2, 0), 42, 0.01);
  }, { labels: [{ text: '✅ NOT BROKEN', x: 0.5, y: 0.14, t0: w('n03', 1) - 0.05, color: '#7dffb0' }] });
  // 6. "...soaking up water like a sponge.": a sponge swells in its dish; MYTH?
  add(w('n03', 10) - 0.1, DIO, (T, t, u, S, C) => {
    home(S);
    const sw = smooth(w('n03', 10), w('n03', 12) + 0.4, T);
    S.giant.set(T, { wrinkle: 1, sponge: 1, swell: sw, turn: 0.15 });
    cam(C, T, u, Hd(-4.0, 5.2, 13.5), Hd(-4.8, 4.6, 11.8), Hd(-7.0, 2.2, 3.2), null, 40, 0.01);
  }, { labels: [{ text: '🧽 MYTH?', x: 0.5, y: 0.14, t0: w('n03', 15) - 0.05, color: '#ffe11f' }] });
  // 7. "But the real reason is way cooler.": a fast push in to the fingertip, then a flash
  add(ls('n04') - 0.1, DIO, (T, t, u, S, C, fx) => {
    home(S);
    S.giant.set(T, { wrinkle: 1 });
    const tip = S.giant.tipWorld(1);
    const k = easeIn(u);
    camV(C, T, new THREE.Vector3(lerp(tip.x + 1.5, tip.x + 0.1, k), lerp(tip.y - 1.0, tip.y - 0.2, k), lerp(tip.z + 12, tip.z + 1.6, k)), tip, 40, 0.01);
    fx.flash = smooth(le('n04') - 0.05, le('n04') + 0.3, T);
  }, { stamp: { text: 'WAY COOLER 😎', t0: w('n04', 5), y: 0.2, color: '#9fe3ff' } });
  // 8. "After about five minutes in warm water, your nerves send a signal to your fingertips.": x-ray; pulses run down
  add(ls('n05') - 0.1, XRAY, (T, t, u, S, C, fx) => {
    home(S);
    const xr = smooth(w('n05', 6), w('n05', 8), T), sg = smooth(w('n05', 9) - 0.1, w('n05', 9) + 0.3, T);
    S.giant.set(T, { wrinkle: 0.15, xray: xr, signal: sg, drops: 0 });
    fx.flash = 1 - smooth(ls('n05') - 0.1, ls('n05') + 0.25, T);
    cam(C, T, u, Hd(0.5, 9.5, 23), Hd(0.2, 11.5, 19.5), Hd(0, 9.5, 0), Hd(0, 11.5, 0), 42, 0.008);
  }, { labels: [{ text: '⏱ 5 MINUTES', x: 0.5, y: 0.13, t0: w('n05', 2) - 0.05, until: w('n05', 7), color: '#ffe11f' }, { text: '⚡ NERVES', x: 0.5, y: 0.13, t0: w('n05', 8) - 0.05, color: '#ffe680' }] });
  // 9. "The tiny blood vessels inside squeeze narrower,": the fingertip cut open; the vessel narrows
  add(ls('n06') - 0.1, DIO, (T, t, u, S, C) => {
    home(S);
    const sq = smooth(w('n06', 5) - 0.1, w('n06', 6) + 0.5, T);
    S.cut.set(T, { squeeze: sq, shrink: 0, crinkle: 0, signal: 1 });
    cam(C, T, u, Ct(-4.0, 5.0, 18.5), Ct(-3.2, 4.6, 15.5), Ct(-3.0, 3.8, 5), Ct(-2.6, 3.7, 5), 44, 0.008);
  }, { labels: [{ text: '🩸 BLOOD VESSELS', x: 0.5, y: 0.13, t0: w('n06', 2) - 0.05, color: '#ff8a8a' }, { text: '⬇️ SQUEEZE', x: 0.5, y: 0.22, t0: w('n06', 5) - 0.05, color: '#ffffff' }] });
  // 10. "...the fingertip shrinks a little, and the skin on top crinkles up.": higher, to see the top crinkle
  add(w('n06', 7) - 0.1, DIO, (T, t, u, S, C) => {
    home(S);
    const sh = smooth(w('n06', 9) - 0.2, w('n06', 11) + 0.2, T), cr = smooth(w('n06', 16), w('n06', 18) + 0.4, T);
    S.cut.set(T, { squeeze: 1, shrink: sh, crinkle: Math.max(cr, sh * 0.25), signal: 0.6 });
    cam(C, T, u, Ct(7.5, 13.5, 18.5), Ct(6.0, 12.0, 16.0), Ct(0, 5.4, 2), Ct(0, 5.8, 1), 44, 0.008);
  }, { labels: [{ text: 'SHRINKS ⬇️', x: 0.5, y: 0.13, t0: w('n06', 9) - 0.05, until: w('n06', 14), color: '#ffe11f' }, { text: '〰️ CRINKLES UP', x: 0.5, y: 0.13, t0: w('n06', 17) - 0.05, color: '#9fe3ff' }] });
  // 11. "That means your body is doing it on purpose.": Lily turns her hands over, amazed
  add(ls('n07') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    const fl = Math.sin(T * 3) * 0.3;
    lily(S, T, { armL: [-2.4, fl, 0.32], armR: [-2.4, -fl, -0.32], head: [0.3, 0, 0] }, T < w('n07', 7) ? 'stare' : 'starry');
    aim(C, T, u, S.lily, [1.6, 0.4, 5.4], [1.3, 0.3, 4.6], [0, -0.75, 0], 40);
  }, { stamp: { text: 'ON PURPOSE!', t0: w('n07', 7), y: 0.2, color: '#ffe11f' } });
  // 12. "Doctors even use it as a test. If the nerve to a finger is damaged, that finger stays smooth.": x-ray, the cut nerve
  add(ls('n08') - 0.1, XRAY, (T, t, u, S, C) => {
    home(S);
    const xr = smooth(w('n08', 8), w('n08', 9) + 0.2, T);
    S.giant.set(T, { wrinkle: 1, xray: xr * 0.85, signal: 1, cut: true, drops: 0 });
    const tip = S.giant.tipWorld(1); SCR.tip = toScr(C, tip);
    cam(C, T, u, Hd(1.0, 12.5, 22), Hd(-0.6, 14.0, 16.5), Hd(0, 11.5, 0), Hd(-0.8, 14.0, 0), 42, 0.008);
  }, { labels: [{ text: '🩺 THE DOCTOR TEST', x: 0.5, y: 0.13, t0: ls('n08') + 0.05, color: '#9fe3ff' }, { text: '❌ NERVE DAMAGED', x: 0.5, y: 0.22, t0: w('n08', 14) - 0.05, color: '#ff8a8a' }, { text: 'STAYS SMOOTH', at: 'tip', dy: -0.08, t0: w('n08', 17) - 0.05, color: '#ffffff' }] });
  // 13. "So why would your body want wrinkly fingers?": Lily, head tilted, puzzling
  add(ls('n09') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    lily(S, T, { armL: [-0.5, 0, 0.2], armR: [-2.75, 0, -0.35], head: [0.05, 0.2, 0.2] }, 'annoyed');
    aim(C, T, u, S.lily, [-0.9, 0.3, 5.6], [-0.7, 0.2, 4.8], [0, -0.4, 0], 40);
  }, { labels: [{ text: '🤔 WHY?', x: 0.5, y: 0.15, t0: w('n09', 1) - 0.05, color: '#ffe11f' }] });
  // 14. "Scientists think they work like the grooves on a tire.": a tire on a wet road, squirting water out of its grooves
  add(ls('n10') - 0.1, DIO, (T, t, u, S, C) => {
    home(S);
    const z = lerp(-14, 2, u);
    S.road.set(T, { z, amount: 1 });
    camV(C, T, new THREE.Vector3(...Rd(10.5, 4.2, z + 11.5)), new THREE.Vector3(...Rd(0, 2.2, z - 0.5)), 40, 0.02);
  }, { labels: [{ text: '🛞 GROOVES', x: 0.5, y: 0.13, t0: w('n10', 6) - 0.05, color: '#ffffff' }, { text: '💦 WATER OUT', x: 0.5, y: 0.22, t0: w('n10', 11) - 0.05, color: '#9fe3ff' }] });
  // 15. "...so you can grip wet things.": Lily grabs the soap in one go and holds it up
  add(w('n10', 18) - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    const gr = smooth(w('n10', 20), w('n10', 21) + 0.1, T), up = smooth(w('n10', 21) + 0.1, w('n10', 23), T);
    lily(S, T, { armR: [lerp(-1.3, -2.1, up), 0, lerp(-0.6, -0.1, up)], armL: [-0.4, 0, 0.2], head: [lerp(0.3, -0.05, up), -0.25 * (1 - up), 0], twist: -0.3 * (1 - up) }, up > 0.4 ? 'proud' : 'determined');
    if (gr > 0.5) { const h = S.hand(S.lily, true, 2.2); S.soap.position.set(h.x, h.y - 0.1, h.z); S.soap.rotation.set(0, 0.3, 0); }
    aim(C, T, u, S.lily, [2.6, 0.2, 5.6], [2.2, 0.3, 4.8], [0.6, -0.5, 0.3], 42);
  }, { labels: [{ text: '💪 GRIP!', x: 0.5, y: 0.15, t0: w('n10', 21) - 0.05, color: '#7dffb0' }] });
  // 16. "In one experiment, people with wrinkly fingers moved wet marbles...": the lab; two kids racing
  const marbleRun = (S, T, t0) => {
    const kids = [[S.zoe, 'w', -2.6, 0.95, -1], [S.sam, 's', 2.6, 1.3, 1]];
    for (const [c, side, x, P] of kids) {
      const tt = Math.max(0, T - t0), cyc = Math.floor(tt / P), ph = (tt / P) % 1;
      const slip = side === 's' && cyc % 3 === 1;
      const tw = ph < 0.3 ? lerp(0.35, 0.42, ph / 0.3) : ph < 0.65 ? lerp(0.42, -0.42, easeInOut2((ph - 0.3) / 0.35)) : lerp(-0.42, 0.35, (ph - 0.65) / 0.35);
      const dip = ph < 0.3 ? Math.sin(Math.PI * ph / 0.3) : 0;
      S.put(c, LABR[0] + x, LABR[1] - 3.95, 0, { lean: 0.32 + 0.1 * dip, twist: tw * (side === 'w' ? 1 : 1), armR: [-0.95 + 0.25 * dip, 0, -0.1], armL: [-0.35, 0, 0.15] }, side === 'w' ? 'determined' : (slip && ph > 0.4 ? 'shock' : 'determined'));
      const moved = Math.min(10, cyc - (side === 's' ? Math.floor((cyc + 1) / 3) : 0));
      const inHand = ph > 0.28 && ph < 0.66;
      const h = S.hand(c, true);
      S.lab.place(side, moved + (inHand ? 0.5 : 0), h, slip && ph > 0.45 ? clamp((ph - 0.45) / 0.2) : 0);
      COUNT[side] = moved;
    }
    S.put(S.doc, LABR[0], LABR[1] - 6.8, 0, { armL: [-1.2, 0, 0.3], armR: [-0.3, 0, -0.1], head: [0.2, Math.sin(T * 1.3) * 0.5, 0] }, 'smile');
    S.clip.visible = true; const hl = S.hand(S.doc, false); S.clip.position.copy(hl); S.clip.rotation.set(-0.5, 0, 0);
  };
  const tLab = ls('n11') - 0.1;
  add(tLab, HOME, (T, t, u, S, C) => {
    home(S); S.sunAt(LABR[0], LABR[1]);
    marbleRun(S, T, tLab);
    cam(C, T, u, Lb(0, 6.0, 12.5), Lb(0, 5.5, 10.8), Lb(0, 3.4, -3.2), Lb(0, 3.3, -3.2), 46, 0.01);
  }, { labels: [{ text: '🧪 EXPERIMENT', x: 0.5, y: 0.12, t0: w('n11', 2) - 0.05, color: '#9fe3ff' }], counts: true });
  // 17. "...faster than people with smooth ones.": closer on the wrinkly side winning; the smooth side drops one
  add(w('n11', 10) - 0.1, HOME, (T, t, u, S, C) => {
    home(S); S.sunAt(LABR[0], LABR[1]);
    marbleRun(S, T, tLab);
    cam(C, T, u, Lb(-0.6, 5.4, 6.8), Lb(-1.2, 5.0, 5.6), Lb(-2.0, 3.3, -3.0), Lb(-2.4, 3.3, -3.0), 44, 0.01);
  }, { stamp: { text: 'FASTER! 🏁', t0: w('n11', 10), y: 0.33, color: '#7dffb0' }, counts: true });
  // 18. "And once you dry off, they go right back to normal.": the hand; the wrinkles fade away
  add(ls('n12') - 0.1, DIO, (T, t, u, S, C) => {
    home(S);
    const dry = smooth(w('n12', 3), w('n12', 10), T);
    S.giant.set(T, { wrinkle: 1 - dry, drops: dry < 0.5 ? 1 : 0 });
    cam(C, T, u, Hd(-1.0, 13.0, 18.5), Hd(-0.5, 13.5, 16.5), Hd(0, 12.8, 0), Hd(0, 13.2, 0), 42, 0.008);
  }, { labels: [{ text: '✨ BACK TO NORMAL', x: 0.5, y: 0.14, t0: w('n12', 7) - 0.05, color: '#ffffff' }] });
  // 19. "So her fingers aren't broken. They just put on their rain tires.": Lily on the bath mat in her towel, hands up
  add(ls('n13') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    S.towel.visible = true;
    const up = smooth(w('n13', 5), w('n13', 7), T), wg = Math.sin(T * 9) * 0.12 * up;
    S.put(S.lily, MAT[0], MAT[1], -0.25, { armL: [lerp(-0.2, -2.7, up), 0, lerp(0.1, -0.35, up) + wg], armR: [lerp(-0.2, -2.7, up), 0, lerp(-0.1, 0.35, up) - wg], head: [-0.05, 0, 0] }, up > 0.5 ? 'hugeGrin' : 'smile');
    aim(C, T, u, S.lily, [-0.8, -0.6, 7.6], [-0.6, -0.8, 6.4], [0, -1.2, 0], 42);
  }, { labels: [{ text: '🛞 RAIN TIRES: ON', x: 0.5, y: 0.14, t0: w('n13', 10) - 0.05, color: '#7dffb0' }] });
  // 20. "As for her little brother?": Max in a mountain of bubbles, goggles on
  add(ls('n14') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    max(S, T, { armL: [-0.3, 0, 0.2], armR: [-0.3, 0, -0.2], head: [0.05, Math.sin(T * 2) * 0.15, 0] }, 'smug', 0.5);
    aim(C, T, u, S.max, [2.0, 1.4, 8.0], [1.2, 0.9, 5.6], [0, -0.4, 0], 42);
  }, { labels: [{ text: 'MAX · AGE 6', x: 0.5, y: 0.14, t0: w('n14', 3) - 0.05, color: '#ffe11f' }] });
  // 21. "I'm not getting out! I'm getting my rain tires!": arms crossed, then fists up
  add(ls('m1') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    const fists = smooth(w('m1', 4) - 0.2, w('m1', 4) + 0.1, T), bnc = Math.abs(Math.sin(T * 8)) * fists;
    max(S, T, fists < 0.5 ? { armL: [-1.4, 0, -0.9], armR: [-1.4, 0, 0.9], head: [-0.05, 0, 0.1] } : { armL: [-2.9 - 0.2 * bnc, 0, 0.3], armR: [-2.9 - 0.2 * bnc, 0, -0.3], head: [-0.15, 0, 0] }, fists < 0.5 ? 'determined' : 'yell', 0.5);
    aim(C, T, u, S.max, [-0.7, 0.9, 5.0], [-0.5, 0.8, 4.3], [0, -0.45, 0], 40, 0.02);
  });
  // 22. "He's been in there for three hours.": wide; the clock spins; Lily in her towel at the door, hands on hips
  add(ls('n15') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    max(S, T, { armL: [-2.8, 0, 0.3], armR: [-2.8, 0, -0.3], head: [0.1, 0, 0] }, 'hugeGrin', 1.0);
    S.towel.visible = true;
    S.put(S.lily, 2.5, -0.9, 0.15, { armL: [0.2, 0, 1.0], armR: [0.2, 0, -1.0], head: [0, 0, 0.12] }, 'annoyed');
    S.clockAt(10 / 12 + smooth(ls('n15'), le('n15'), T) * 3);
    cam(C, T, u, [5.2, 6.8, 13.5], [4.8, 6.6, 12.6], [0.6, 3.7, -4.0], [0.8, 4.1, -4.5], 46, 0.01);
  }, { labels: [{ text: '⏱ 3 HOURS', x: 0.5, y: 0.13, t0: w('n15', 5) - 0.05, color: '#ffe11f' }] });
  // 23. end card
  END = le('n15') + 0.25;
  add(END, HOME, (T, t, u, S, C, fx) => {
    home(S);
    max(S, T, { armL: [-2.8, 0, 0.3], armR: [-2.8, 0, -0.3] }, 'laugh', 1.0);
    S.clockAt(10 / 12 + 3);
    fx.fade = 0.5 * smooth(0, 0.4, t);
    cam(C, T, u, [7.5, 8.0, 12.0], [9.5, 9.5, 15.0], [LX, 3.4, LZ], null, 44, 0.008);
  }, { card: true });
  return { shots };
}
const easeInOut2 = (x) => { x = clamp(x); return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; };

// ================= 2D: labels, stamps, marble counters, the end card =================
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
  if (x.counts) {
    pill(ctx, `🖐️ WRINKLY: ${COUNT.w}`, W * 0.29, H * 0.22, 46, '#7dffb0', 1);
    pill(ctx, `✋ SMOOTH: ${COUNT.s}`, W * 0.71, H * 0.22, 46, '#ff8a8a', 1);
  }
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
  if (x.card) {
    const a = clamp((T - END) / 0.35);
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    bigText(ctx, '🛁 EXPLAINED #4', W / 2, H * 0.34, 84, '#9fe3ff', W * 0.86);
    bigText(ctx, 'WHY DO FINGERS GET', W / 2, H * 0.43, 84, '#ffffff', W * 0.88);
    bigText(ctx, 'WRINKLY?', W / 2, H * 0.5, 120, '#ffe11f', W * 0.88);
    pill(ctx, 'FOLLOW FOR #5 👆', W / 2, H * 0.61, 60, '#ffffff', 1);
    ctx.restore();
  }
}
