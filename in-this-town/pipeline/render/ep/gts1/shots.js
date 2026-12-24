// Shot list for "Guess the Shadow #1" (Christmas edition), a new series. Five rounds: a black shadow on a glowing
// backdrop while a 3-second ring counts down, then the reveal: a white flash, the colours come on, the thing spins once
// and bounces, and the answer is stamped on top. Round 1 starts on the first frame (the hook: "GUESS THE SHADOW").
// The end: Pepper in colour, "HOW MANY DID YOU GET?", chips for all five, "COMMENT YOUR SCORE", score pills.
import * as THREE from 'three';
import { lerp, ease, easeOut, clamp, noise1 } from '/src/lib.js';
import { makeHome, ST, ITEMS } from './sets.js';

export const makers = { home: () => makeHome() };
export const captionStyle = { size: 92, weight: 900, stroke: 0.16, shadow: 0.5, y: 0.8, color: '#ffffff', voiceColor: '#ffe11f', voiceScale: 1.15 };
export const style = { roblox: true };

const EXTRA = [];
let END = 0;
const ANS = ['🎄 CHRISTMAS TREE!', '⛄ SNOWMAN!', '🎅 SANTA\'S HAT!', '🍬 CANDY CANE!', '🐶 IT\'S PEPPER!'];
const DIFF = [['EASY', '#3ad86a'], ['EASY', '#3ad86a'], ['MEDIUM', '#ffa12a'], ['HARD', '#ff4a4a'], ['BONUS ⭐', '#ffd21f']];

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s, le = (id) => line(id).e;
  const shots = [];
  const add = (start, fx, run, x2 = null) => { EXTRA[shots.length] = x2; shots.push({ start, set: 'home', fx, run }); };
  const FX = { exposure: 1.0, bloom: [0.12, 0.4, 0.95], vignette: 0.22, sat: 1.12 };
  const cam = (C, T, k, dk) => {
    const it = ITEMS[k], d = it.d * dk;
    C.position.set(ST[0] + noise1(T * 0.7, 1) * 0.03 * d / 20, it.cy + 0.6 + noise1(T * 0.6, 2) * 0.03 * d / 20, ST[1] + d);
    C.up.set(0, 1, 0); C.lookAt(ST[0], it.cy, ST[1]);
    C.fov = 40; C.near = 0.1; C.far = 6000; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
  };
  const RV = ['r1', 'r2', 'r3', 'r4', 'r5'].map((id) => ls(id) + 0.03);
  const Q0 = [0, ls('q2'), ls('q3'), ls('q4'), ls('q5')];
  const C0 = ['q1', 'q2', 'q3', 'q4', 'q5'].map((id, k) => Math.min(le(id) + 0.15, RV[k] - 1.0));
  END = ls('e1');
  for (let k = 0; k < 5; k++) {
    const t0 = Q0[k], rv = RV[k];
    add(t0, FX, (T, t, u, S, C) => {
      S.reset(); S.show('shadow');
      const r = T - rv, sp = easeOut(clamp(r / 0.75));
      const pop = r < 0 ? 1 + 0.012 * Math.sin(T * 3) : 1 + 0.16 * Math.sin(Math.PI * clamp(r / 0.45)) * (1 - clamp(r / 0.45));
      S.item(k, { shadow: r < 0, spin: r < 0 ? 0 : sp, pop });
      if (k === 4 && r >= 0) { S.pep.setFace(r < 1.2 ? 'happy' : 'wink'); S.pep.pose({ sit: 1, ears: 0.3, wag: Math.sin(T * 11) * 0.8 }); }
      const a = clamp((T - t0) / Math.max(0.1, rv - t0));
      cam(C, T, k, r < 0 ? lerp(1.08, 0.98, ease(a)) : lerp(0.98, 0.93, easeOut(clamp(r / 3))));
    }, { k, t0, c0: C0[k], rv });
  }
  add(END, FX, (T, t, u, S, C) => {
    S.reset(); S.show('shadow'); S.item(4, { shadow: false, ry: ITEMS[4].ry + Math.sin(T * 0.8) * 0.15 });
    S.pep.setFace('happy'); S.pep.pose({ sit: 1, ears: 0.3, wag: Math.sin(T * 11) * 0.8 });
    cam(C, T, 4, 1.25 + 0.05 * clamp((T - END) / 4));
  }, { end: true });
  return { shots };
}

// ================= 2D =================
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
  ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(-pw / 2, -ph / 2, pw, ph, ph / 2); ctx.fill();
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

// falling snow, under the captions
export function underlay(ctx, T, W, H) {
  ctx.save(); ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 46; i++) {
    const q = ((i * 7919) % 1000) / 1000, q2 = ((i * 104729) % 1000) / 1000;
    const sp = 60 + q * 110, x = (q2 * W + Math.sin(T * (0.6 + q) + i) * 30 + W) % W, y = ((q * H * 3 + T * sp) % (H + 40)) - 20, r = 3 + q2 * 7;
    ctx.globalAlpha = 0.35 + 0.5 * q; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  ctx.restore();
}

export function overlay(ctx, T, W, H, i) {
  const x = EXTRA[i];
  if (!x) return;
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (x.k !== undefined) {
    const k = x.k;
    if (k === 0 && T < 3.0) {
      const s = popS(T - 0.05);
      ctx.save(); ctx.translate(W / 2, H * 0.085); ctx.rotate(-0.03); ctx.scale(s, s);
      bigText(ctx, 'GUESS THE SHADOW 👀', 0, 0, 96, '#ffffff', W * 0.94);
      ctx.restore();
      pill(ctx, '🎄 CHRISTMAS EDITION', W / 2, H * 0.15, 48, '#ffe11f', T - 0.85);
    } else {
      const a = T - Math.max(x.t0, k === 0 ? 3.0 : x.t0);
      ctx.save(); ctx.translate(W / 2 - W * 0.14, H * 0.08); ctx.scale(popS(a), popS(a));
      bigText(ctx, `#${k + 1}`, 0, 0, 120, '#ffffff', W * 0.4);
      ctx.restore();
      pill(ctx, DIFF[k][0], W / 2 + W * 0.15, H * 0.08, 56, DIFF[k][1], a - 0.15);
      for (let j = 0; j < 5; j++) {
        const cx = W / 2 + (j - 2) * 58, cy = H * 0.15;
        ctx.beginPath(); ctx.arc(cx, cy, 19, 0, 7);
        ctx.fillStyle = j < k || (j === k && T > x.rv) ? '#3ad86a' : j === k ? 'rgba(255,255,255,0.95)' : 'rgba(0,0,0,0.3)'; ctx.fill();
        ctx.lineWidth = 5; ctx.strokeStyle = '#000'; ctx.stroke();
      }
    }
    // the countdown
    if (T >= x.c0 && T < x.rv) {
      const n = 3, left = x.rv - T, num = Math.max(1, Math.ceil(left * n / (x.rv - x.c0) - 1e-6)), frac = clamp(left / (x.rv - x.c0));
      const cx = W / 2, cy = H * 0.905, R = 80, urgent = num <= 1;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fillStyle = 'rgba(10,18,36,0.9)'; ctx.fill();
      ctx.lineWidth = 16; ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, R, -PI / 2, -PI / 2 + PI * 2 * frac); ctx.strokeStyle = urgent ? '#ff4a4a' : '#ffe11f'; ctx.lineCap = 'round'; ctx.stroke();
      bigText(ctx, String(num), cx, cy + 6, 104, urgent ? '#ff6a6a' : '#ffffff', 180);
    }
    // the flash and the answer
    if (T >= x.rv) {
      const a = T - x.rv;
      if (a < 0.3) { ctx.fillStyle = `rgba(255,255,255,${0.85 * (1 - a / 0.3)})`; ctx.fillRect(0, 0, W, H); }
      if (a > 0.15) {
        const s = popS(a - 0.15);
        ctx.save(); ctx.translate(W / 2, H * 0.235); ctx.rotate(-0.04); ctx.scale(s, s);
        bigText(ctx, ANS[k], 0, 0, 112, '#ffe11f', W * 0.92);
        ctx.restore();
      }
      if (a > 0.7) pill(ctx, 'GOT IT? +1 ⭐', W / 2, H * 0.9, 50, '#3ad86a', a - 0.7);
    }
  }
  if (x.end) {
    const a = T - END;
    ctx.save(); ctx.translate(W / 2, H * 0.1); const s = popS(a); ctx.scale(s, s);
    bigText(ctx, 'HOW MANY', 0, -H * 0.035, 100, '#ffffff', W * 0.9);
    bigText(ctx, 'DID YOU GET? 🤔', 0, H * 0.035, 104, '#ffe11f', W * 0.92);
    ctx.restore();
    ['🎄', '⛄', '🎅', '🍬', '🐶'].forEach((e, j) => { if (a > 0.3 + j * 0.12) pill(ctx, e, W / 2 + (j - 2) * W * 0.18, H * 0.2, 56, '#ffffff', a - 0.3 - j * 0.12); });
    if (a > 0.9) pill(ctx, 'COMMENT YOUR SCORE 👇', W / 2, H * 0.68, 60, '#ffffff', a - 0.9);
    if (a > 1.5) ['1-2', '3-4', '5/5 🏆'].forEach((t, j) => pill(ctx, t, W / 2 + (j - 1) * W * 0.29, H * 0.9, 58, j === 2 ? '#ffe11f' : '#ffffff', a - 1.5 - j * 0.12));
    if (a > 1.8) pill(ctx, 'MERRY CHRISTMAS 🎄', W / 2, H * 0.275, 50, '#3ad86a', a - 1.8);
  }
  ctx.restore();
}
