// Shot list for "Pick a Present #2" (Christmas Day edition), copied from #1 with new presents.
// The hook: three wrapped presents under the tree, the snow falling, "PICK A PRESENT 🎁" and the numbers popping up;
// "No changing your mind!" (a quick push in and a lock 🔒). Then each present in turn: a close push in, the lid pops off
// on "is...", the light inside, and the thing rises out: 1. a lump of coal (the picture goes grey, a sad trombone,
// "NAUGHTY LIST?!"); 2. a kitten (hearts and confetti); 3. a giant chocolate cake ("YUM! 😋"). The end: the
// wide shot with all three open and "COMMENT YOUR NUMBER 👇", "MERRY CHRISTMAS 🎄".
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, clamp, noise1 } from '/src/lib.js';
import { makeHome, XM, GX, GZ, BOX } from './sets.js';

export const makers = { home: () => makeHome() };
export const captionStyle = { size: 92, weight: 900, stroke: 0.16, shadow: 0.5, y: 0.8, color: '#ffffff', voiceColor: '#ffe11f', voiceScale: 1.15 };
export const style = { roblox: true };

const EXTRA = [];
let END = 0;
const LBL = ['⚫ ...A LUMP OF COAL', '🐱 A KITTEN!!', '🎂 A GIANT CAKE!'];
const LCOL = ['#c8ccd8', '#ffe11f', '#7aff8a'];

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s, le = (id) => line(id).e, w = (id, i) => line(id).words[i].s;
  const shots = [];
  const add = (start, fx, run, x2 = null) => { EXTRA[shots.length] = x2; shots.push({ start, set: 'home', fx, run }); };
  const P = (x, y, z) => [XM[0] + x, y, XM[1] + z];
  const cam = (C, T, p, l, fov = 40, shake = 0.02) => {
    C.position.set(p[0] + noise1(T * 0.9, 1) * shake, p[1] + noise1(T * 0.8, 2) * shake, p[2] + noise1(T * 0.7, 3) * shake);
    C.up.set(0, 1, 0); C.lookAt(l[0], l[1], l[2]);
    C.fov = fov; C.near = 0.1; C.far = 6000; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
  };
  const FX = { exposure: 0.92, bloom: [0.3, 0.45, 0.9], vignette: 0.35, sat: 1.15 };
  const stage = (S, T) => { S.reset(); S.show('gift'); S.snow(T); S.bulbs.forEach((b, i) => { b.material.emissiveIntensity = 0.5 + 0.8 * Math.max(0, Math.sin(T * 3 + i * 1.7)); }); S.star.rotation.y = T * 0.8; };
  // when each present opens (on "is...") and its thing rises out (on the answer)
  const OP = [w('o1', 3) + 0.3, w('o2', 3) + 0.3, w('o3', 4) + 0.3];
  const RS = [ls('r1') - 0.05, ls('r2') - 0.05, ls('r3') - 0.05];
  const state = (S, T, upto) => { for (let k = 0; k < 3; k++) if (k <= upto) S.gift(k, { open: clamp((T - OP[k]) / 0.7), rise: clamp((T - RS[k]) / 0.8), T }); };

  // ===== 1. THE HOOK: the three presents, the numbers =====
  add(0, FX, (T, t, u, S, C) => {
    stage(S, T); state(S, T, -1);
    const k = ease(clamp(T / 4.2));
    cam(C, T, P(lerp(-1.5, 0, k), lerp(5.2, 4.6, k), lerp(23, 20, k)), P(0, 3.4, 0), 40, 0.02);
  }, { hook: true, nums: [w('h1', 3), w('h1', 4), w('h1', 6)] });
  // "No changing your mind!": a quick push in, the lock
  add(ls('h2'), FX, (T, t, u, S, C) => {
    stage(S, T); state(S, T, -1);
    const k = easeOut(clamp((T - ls('h2')) / 0.5));
    cam(C, T, P(0, lerp(4.6, 4.2, k), lerp(20, 17, k)), P(0, 3.2, 0), 40, 0.03 + 0.05 * (1 - k));
  }, { lock: ls('h2') + 0.15, nums: [0, 0, 0] });

  // ===== 2-4. EACH PRESENT =====
  for (let k = 0; k < 3; k++) {
    const t0 = ls(['o1', 'o2', 'o3'][k]), t1 = [ls('o2'), ls('o3'), ls('e1')][k];
    const sad = k === 0;
    add(t0, FX, (T, t, u, S, C) => {
      stage(S, T); state(S, T, k);
      const a = ease(clamp((T - t0) / (OP[k] - t0 + 0.4)));
      const b = easeOut(clamp((T - RS[k]) / 0.9));
      const x = GX[k], z = GZ[k];
      const p = lerpV([x * 0.4, 4.2, 15 + z * 0.5], [x, 3.6, 9.5 + z], a), l = lerpV([x * 0.4, 2.4, z * 0.5], [x, 2.6, z], a);
      // as the thing rises, tilt up and back a little to see it
      const p2 = lerpV(p, [x, 4.6 + (k === 1 ? 0.3 : 0), z + (sad ? 8.2 + 1.5 * clamp((T - RS[k] - 1) / 2) : 10.5)], b), l2 = lerpV(l, [x, BOX + 1.6, z], b);
      const pop = T > OP[k] && T < OP[k] + 0.25 ? 0.12 : 0;
      cam(C, T, P(...p2), P(...l2), 40, 0.015 + pop);
    }, { k, t0, op: OP[k], rs: RS[k], sad });
  }

  // ===== 5. THE END: all three open, comment your number =====
  END = ls('e1');
  add(END, FX, (T, t, u, S, C) => {
    stage(S, T); for (let k = 0; k < 3; k++) S.gift(k, { open: 1, rise: 1, T });
    const k = ease(clamp((T - END) / 3));
    cam(C, T, P(0, lerp(5.6, 5.2, k), lerp(22.5, 21, k)), P(0, 4.0, -1), 40, 0.015);
  }, { end: true });

  // the sock: grey and slow; everything else normal
  const SADK = (T) => clamp((T - RS[0] - 0.3) / 0.6) * (1 - clamp((T - ls('o2') + 0.2) / 0.3));
  for (const s of shots) { const r0 = s.run; s.run = (T, t, u, S, C, fx) => { r0(T, t, u, S, C, fx); const g = SADK(T); if (g > 0) { fx.sat = lerp(1.15, 0.15, g); fx.exposure = lerp(0.92, 0.82, g); fx.vignette = lerp(0.35, 0.8, g); } }; }
  return { shots };
}

// ================= 2D: title, numbers, the lock, labels, hearts, confetti, end card =================
const PI = Math.PI;
const FONT = (px) => `900 ${px}px Montserrat, 'Noto Color Emoji'`;
function pill(ctx, text, cx, cy, size, color, age, bg = 'rgba(10,18,36,0.85)') {
  if (age < 0) return;
  const s = age < 0.08 ? 0.6 + 0.6 * (age / 0.08) : age < 0.18 ? 1.2 - 0.2 * ((age - 0.08) / 0.1) : 1;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.font = FONT(size); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let tw = ctx.measureText(text).width;
  const maxW = 960; if (tw + size * 1.2 > maxW) { size = Math.floor(size * (maxW - size * 1.2) / tw); ctx.font = FONT(size); tw = ctx.measureText(text).width; }
  const ph = size * 1.5, pw = tw + size * 1.2;
  ctx.fillStyle = bg;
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
const popS = (a) => (a < 0 ? 0 : a < 0.1 ? 2.0 - 1.0 * (a / 0.1) : 1);
function stamp(ctx, text, W, H, y, a, color, px = 120, rot = -0.05) {
  if (a < 0) return;
  ctx.save(); ctx.translate(W / 2, H * y); ctx.rotate(rot); const s = popS(a); ctx.scale(s, s);
  bigText(ctx, text, 0, 0, px, color, W * 0.92); ctx.restore();
}
function confetti(ctx, W, H, a, seed = 1) {
  if (a < 0 || a > 3) return;
  const C = ['#ff4a4a', '#ffd21f', '#4ac8ff', '#7aff8a', '#ff8ad0', '#ffffff'];
  for (let i = 0; i < 90; i++) {
    const q = ((i * 0.618 + seed * 0.37) % 1), x0 = W * q, vx = (((i * 0.37) % 1) - 0.5) * 500, vy = -900 - ((i * 0.53) % 1) * 700;
    const x = x0 + vx * a, y = H * 0.55 + vy * a + 1300 * a * a;
    if (y > H + 40) continue;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a * (6 + (i % 5)) + i); ctx.fillStyle = C[i % C.length];
    ctx.fillRect(-10, -5, 20, 10); ctx.restore();
  }
}
function hearts(ctx, W, H, a) {
  if (a < 0 || a > 3.2) return;
  for (let i = 0; i < 14; i++) {
    const q = (i * 0.618) % 1, x = W * (0.15 + 0.7 * q) + Math.sin(a * 3 + i) * 30, y = H * (0.62 - 0.4 * ((a * 0.5 + (i * 0.37) % 1) % 1));
    ctx.globalAlpha = Math.min(1, a * 3) * (1 - clamp((a - 2.6) / 0.6));
    ctx.font = FONT(54 + (i % 3) * 16); ctx.fillText('💖', x, y);
  }
  ctx.globalAlpha = 1;
}

export function overlay(ctx, T, W, H, i) {
  const x = EXTRA[i];
  if (!x) return;
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (x.hook || x.lock) {
    ctx.save(); ctx.translate(W / 2, H * 0.1); ctx.rotate(-0.03); const s = popS(T - 0.1); ctx.scale(s, s);
    bigText(ctx, 'PICK A PRESENT 🎁', 0, 0, 108, '#ffe11f', W * 0.94); ctx.restore();
    pill(ctx, '🎄 CHRISTMAS DAY EDITION', W / 2, H * 0.17, 46, '#7aff8a', T - 0.6);
  }
  if (x.hook) ['1', '2', '3'].forEach((n, k) => pill(ctx, n, W / 2 + (k - 1) * W * 0.3, H * 0.33, 96, ['#ff6a6a', '#7aff8a', '#7ab8ff'][k], T - x.nums[k]));
  if (x.lock) {
    const a = T - x.lock;
    stamp(ctx, '🔒 LOCKED IN!', W, H, 0.3, a, '#ff6a6a', 104);
  }
  if (x.k !== undefined) {
    const k = x.k;
    pill(ctx, `PRESENT #${k + 1}`, W / 2, H * 0.08, 64, ['#ff6a6a', '#7aff8a', '#7ab8ff'][k], T - x.t0);
    if (T > x.op - 0.05 && T < x.op + 0.3) { ctx.globalAlpha = 1 - clamp((T - x.op - 0.1) / 0.2); stamp(ctx, 'POP!', W, H, 0.3, T - x.op + 0.05, '#ffffff', 130); ctx.globalAlpha = 1; }
    const a = T - x.rs - 0.35;
    if (a >= 0) stamp(ctx, LBL[k], W, H, 0.2, a, LCOL[k], 104);
    if (k === 0 && a > 0.6) pill(ctx, '😬 NAUGHTY LIST?!', W / 2, H * 0.29, 48, '#c8ccd8', a - 0.6);
    if (k === 1) { hearts(ctx, W, H, a); confetti(ctx, W, H, a, 2); if (a > 1.2) stamp(ctx, 'BEST. PRESENT. EVER. 🏆', W, H, 0.3, a - 1.2, '#ffffff', 80, 0.03); }
    if (k === 2 && a > 1.6) stamp(ctx, 'YUM! 😋', W, H, 0.3, a - 1.6, '#ffffff', 110, 0.04);
  }
  if (x.end) {
    const a = T - END;
    stamp(ctx, 'WHICH ONE', W, H, 0.075, a, '#ffffff', 100, -0.03);
    stamp(ctx, 'DID YOU PICK? 🤔', W, H, 0.14, a - 0.08, '#ffe11f', 100, -0.03);
    ['1 ⚫', '2 🐱', '3 🎂'].forEach((t, k) => pill(ctx, t, W / 2 + (k - 1) * W * 0.3, H * 0.63, 58, ['#ff6a6a', '#7aff8a', '#7ab8ff'][k], a - 0.4 - k * 0.15));
    if (a > 1.0) pill(ctx, 'COMMENT YOUR NUMBER 👇', W / 2, H * 0.7, 60, '#ffffff', a - 1.0);
    if (a > 2.3) stamp(ctx, 'MERRY CHRISTMAS 🎄', W, H, 0.9, a - 2.3, '#7aff8a', 84, -0.02);
    confetti(ctx, W, H, a - 2.3, 5);
  }
  ctx.restore();
}
