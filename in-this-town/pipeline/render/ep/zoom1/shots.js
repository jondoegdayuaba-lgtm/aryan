// Shot list for "Zoom Quiz #1" (a new series: guess what it is from a super zoomed-in picture).
// Five rounds, easy to hard. Each round starts on a tiny detail seen through a magnifying glass, the picture slowly
// zooms out while a 3-second ring counts down, then it snaps out to the whole thing with the answer stamped on it.
// Round 1 begins at the very first frame (the hook: "Guess what it is!"), so viewers are guessing at once.
// The end: all five things in a row of chips and "COMMENT YOUR SCORE /5".
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, clamp, noise1 } from '/src/lib.js';
import { makeHome, ITEMS } from './sets.js';

export const makers = { home: () => makeHome() };
export const captionStyle = { size: 92, weight: 900, stroke: 0.16, shadow: 0.5, y: 0.8, color: '#ffffff', voiceColor: '#ffe11f', voiceScale: 1.15 };
export const style = { roblox: true };

const EXTRA = [];
const MAG = { k: 0 };
let END = 0;
const ANS = ['🍩 DONUT!', '🐶 PEPPER!', '🍕 PIZZA!', '🎮 CONTROLLER!', '🦆 RUBBER DUCK!'];
const DIFF = [['EASY', '#3ad86a'], ['EASY', '#3ad86a'], ['MEDIUM', '#ffa12a'], ['HARD', '#ff4a4a'], ['GENIUS', '#c86aff']];

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s, le = (id) => line(id).e, w = (id, i) => line(id).words[i].s;
  const shots = [];
  const add = (start, fx, run, x2 = null) => { EXTRA[shots.length] = x2; shots.push({ start, set: 'home', fx, run }); };
  const FX = { exposure: 1.04, bloom: [0.28, 0.5, 0.88], vignette: 0.26, sat: 1.15 };
  // the round: zoomed in from t0; the slow zoom-out until rv; the snap out to the whole thing
  // d0: the start distance from the detail, fov0: the start field of view
  const ZS = [[2.6, 9], [2.4, 9], [2.2, 9], [4.5, 8], [1.4, 8]];
  const RV = [w('r1', 2), w('r2', 0), w('r3', 0), w('r4', 2), w('r5', 0)];
  const Q0 = [0, ls('q2'), ls('q3'), ls('q4'), ls('q5')];
  const C0 = ['q1', 'q2', 'q3', 'q4', 'q5'].map((id) => le(id) + 0.15);
  for (let k = 0; k < 5; k++) {
    const t0 = Q0[k], rv = RV[k], c0 = Math.min(C0[k], rv - 1.0);
    add(t0, FX, (T, t, u, S, C) => {
      S.reset(); S.show('zoom'); const it = ITEMS[k];
      const a = clamp((T - t0) / (rv - t0));          // the slow zoom out
      const b = easeOut(clamp((T - rv) / 0.55));      // the snap out
      const [d0, f0] = ZS[k];
      const z1 = d0 * 2.4, f1 = f0 * 1.9;              // how far the slow zoom gets: still hard to tell
      const dz = lerp(d0, z1, Math.pow(a, 1.4)), fov0 = lerp(f0, f1, Math.pow(a, 1.4));
      const pIn = [it.d.x, it.d.y, it.d.z + dz], lIn = [it.d.x, it.d.y, it.d.z];
      const pOut = [it.c.x, it.c.y, it.c.z + it.view * (1 + 0.04 * clamp((T - rv - 0.55) / 2))], lOut = [it.c.x, it.c.y, it.c.z];
      const p = lerpV(pIn, pOut, b), l = lerpV(lIn, lOut, b);
      const sh = 0.004 + 0.02 * b;
      C.position.set(p[0] + noise1(T * 0.9, 1) * sh, p[1] + noise1(T * 0.8, 2) * sh, p[2]);
      C.up.set(0, 1, 0); C.lookAt(l[0], l[1], l[2]);
      C.fov = lerp(fov0, 40, b); C.near = 0.05; C.far = 6000; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
      MAG.k = 1 - b;
    }, { k, t0, c0, rv, n: 3 });
  }
  END = ls('e1');
  add(END, FX, (T, t, u, S, C) => {
    S.reset(); S.show('zoom'); MAG.k = 0;
    const it = ITEMS[4], a = clamp((T - END) / 4);
    C.position.set(it.c.x, it.c.y + 1.5, it.c.z + 24 + 3 * a); C.up.set(0, 1, 0); C.lookAt(it.c.x, it.c.y + 1.5, it.c.z);
    C.fov = 40; C.near = 0.05; C.far = 6000; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
  }, { end: true });
  return { shots };
}

// ================= 2D: the magnifying glass, the round number, the countdown, the answer, the end card =================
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
// the magnifying glass: dark outside a lens, a thick rim and a handle; k 1 = the lens, 0 = gone (grown off the frame)
function magnifier(ctx, W, H, k, T) {
  if (k <= 0.001) return;
  const cx = W / 2 + Math.sin(T * 0.9) * 6, cy = H * 0.5 + Math.cos(T * 0.7) * 6;
  const R = lerp(W * 1.4, W * 0.43, k);
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(cx, cy, R, 0, PI * 2, true);
  ctx.fillStyle = `rgba(14,16,30,${0.96 * Math.min(1, k * 1.4)})`; ctx.fill('evenodd');
  ctx.lineWidth = 44; ctx.strokeStyle = '#1c1c24'; ctx.beginPath(); ctx.arc(cx, cy, R + 20, 0, 7); ctx.stroke();
  ctx.lineWidth = 12; ctx.strokeStyle = '#c8ccd8'; ctx.beginPath(); ctx.arc(cx, cy, R + 4, 0, 7); ctx.stroke();
  // the handle, down to the right
  const a = PI * 0.3, hx = cx + Math.cos(a) * (R + 40), hy = cy + Math.sin(a) * (R + 40);
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(a);
  ctx.fillStyle = '#8a4a2a'; ctx.beginPath(); ctx.roundRect(0, -36, 260, 72, 30); ctx.fill();
  ctx.lineWidth = 8; ctx.strokeStyle = '#000'; ctx.stroke();
  ctx.restore();
  // a soft glare on the lens
  ctx.globalAlpha = 0.18 * k; ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.ellipse(cx - R * 0.45, cy - R * 0.5, R * 0.22, R * 0.09, -0.7, 0, 7); ctx.fill();
  ctx.restore();
}

// the magnifying glass goes under the captions, so the spoken words stay bright
export function underlay(ctx, T, W, H, i) {
  const x = EXTRA[i];
  if (x && x.k !== undefined) magnifier(ctx, W, H, MAG.k, T);
}

export function overlay(ctx, T, W, H, i) {
  const x = EXTRA[i];
  if (!x) return;
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (x.k !== undefined) {
    const k = x.k;
    if (k === 0 && T < 3.9) {
      // the hook: the title over round 1
      const s = popS(T - 0.1);
      ctx.save(); ctx.translate(W / 2, H * 0.085); ctx.rotate(-0.03); ctx.scale(s, s);
      bigText(ctx, 'GUESS WHAT IT IS 🔍', 0, 0, 96, '#ffe11f', W * 0.94);
      ctx.restore();
    } else {
      const a = T - Math.max(x.t0, k === 0 ? 3.9 : x.t0);
      ctx.save(); ctx.translate(W / 2 - W * 0.12, H * 0.08); ctx.scale(popS(a), popS(a));
      bigText(ctx, `#${k + 1}`, 0, 0, 120, '#ffffff', W * 0.4);
      ctx.restore();
      pill(ctx, DIFF[k][0], W / 2 + W * 0.17, H * 0.08, 56, DIFF[k][1], a - 0.15);
    }
    // score dots: rounds done so far
    for (let j = 0; j < 5; j++) {
      const cx = W / 2 + (j - 2) * 58, cy = H * 0.15;
      ctx.beginPath(); ctx.arc(cx, cy, 19, 0, 7);
      ctx.fillStyle = j < k || (j === k && T > x.rv) ? '#3ad86a' : j === k ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.25)'; ctx.fill();
      ctx.lineWidth = 5; ctx.strokeStyle = '#000'; ctx.stroke();
    }
    // the countdown
    if (T >= x.c0 && T < x.rv) {
      const n = Math.max(1, Math.round(x.rv - x.c0)), left = x.rv - T, num = Math.max(1, Math.ceil(left * n / (x.rv - x.c0) - 1e-6)), frac = clamp(left / (x.rv - x.c0));
      const cx = W / 2, cy = H * 0.905, R = 80, urgent = num <= 1;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fillStyle = 'rgba(10,18,36,0.9)'; ctx.fill();
      ctx.lineWidth = 16; ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, R, -PI / 2, -PI / 2 + PI * 2 * frac); ctx.strokeStyle = urgent ? '#ff4a4a' : '#ffe11f'; ctx.lineCap = 'round'; ctx.stroke();
      bigText(ctx, String(num), cx, cy + 6, 104, urgent ? '#ff6a6a' : '#ffffff', 180);
    }
    // the answer
    if (T >= x.rv + 0.25) {
      const a = T - x.rv - 0.25, s = popS(a);
      ctx.save(); ctx.translate(W / 2, H * 0.24); ctx.rotate(-0.04); ctx.scale(s, s);
      bigText(ctx, ANS[k], 0, 0, 116, '#ffe11f', W * 0.92);
      ctx.restore();
      if (a > 0.6) pill(ctx, 'GOT IT? +1 ⭐', W / 2, H * 0.9, 50, '#3ad86a', a - 0.6);
    }
  }
  if (x.end) {
    const a = T - END;
    ctx.save(); ctx.translate(W / 2, H * 0.12); const s = popS(a); ctx.scale(s, s);
    bigText(ctx, 'HOW MANY', 0, -H * 0.035, 100, '#ffffff', W * 0.9);
    bigText(ctx, 'DID YOU GET? 🤔', 0, H * 0.035, 104, '#ffe11f', W * 0.92);
    ctx.restore();
    ['🍩', '🐶', '🍕', '🎮', '🦆'].forEach((e, j) => { if (a > 0.3 + j * 0.12) pill(ctx, e, W / 2 + (j - 2) * W * 0.18, H * 0.24, 56, '#ffffff', a - 0.3 - j * 0.12); });
    if (a > 1.0) pill(ctx, 'COMMENT YOUR SCORE 👇', W / 2, H * 0.68, 60, '#ffffff', a - 1.0);
    if (a > 1.8) ['1-2', '3-4', '5/5 🏆'].forEach((t, j) => pill(ctx, t, W / 2 + (j - 1) * W * 0.29, H * 0.915, 58, j === 2 ? '#ffe11f' : '#ffffff', a - 1.8 - j * 0.12));
    if (a > 3.4) pill(ctx, 'FOLLOW FOR ZOOM QUIZ #2 👆', W / 2, H * 0.32, 46, '#7ad8ff', a - 3.4);
  }
  ctx.restore();
}
