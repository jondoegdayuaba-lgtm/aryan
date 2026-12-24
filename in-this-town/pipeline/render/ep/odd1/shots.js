// Shot list for "Odd One Out #1" (a new series: three levels of spot-the-different-one, in the family's 3D Roblox style).
// The hook: the level-3 duck grid flies past with the title. Level 1 (easy, yellow): twelve Peppers, one is winking;
// a 5-second countdown; the reveal (the odd one pops forward, a red ring, the rest shrink back). Level 2 (medium, pink):
// twenty donuts, one has no hole. Level 3 (hard, blue): thirty rubber ducks, one has no beak, and only 4 seconds.
// The end: the three odd ones in a row, "COMMENT YOUR SCORE", score buttons 1/3 2/3 3/3.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, clamp, noise1 } from '/src/lib.js';
import { makeHome, QUIZ, GRIDS, cellPos } from './sets.js';

export const makers = { home: () => makeHome() };
export const captionStyle = { size: 92, weight: 900, stroke: 0.16, shadow: 0.5, y: 0.8, color: '#ffffff', voiceColor: '#ffe11f', voiceScale: 1.15 };
export const style = { roblox: true };

const EXTRA = [];
const RING = { on: false, x: 0, y: 0, r: 0, k: 0 };
let END = 0;
const LV = {
  1: { name: 'LEVEL 1', diff: 'EASY', col: '#3ad86a', ans: '😉 WINKING!' },
  2: { name: 'LEVEL 2', diff: 'MEDIUM', col: '#ffa12a', ans: '🍩 NO HOLE!' },
  3: { name: 'LEVEL 3', diff: 'HARD', col: '#ff4a4a', ans: '🦆 NO BEAK!' },
};

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s, le = (id) => line(id).e, w = (id, i) => line(id).words[i].s;
  const shots = [];
  const add = (start, fx, run, x2 = null) => { EXTRA[shots.length] = x2; shots.push({ start, set: 'home', fx, run }); };
  const Q = (x, y, z) => [QUIZ[0] + x, y, QUIZ[1] + z];
  const cam = (C, T, a, la, fov = 40, shake = 0.015) => {
    C.position.set(a[0] + noise1(T * 0.9, 1) * shake, a[1] + noise1(T * 0.8, 2) * shake, a[2]);
    C.up.set(0, 1, 0); C.lookAt(la[0], la[1], la[2]);
    C.fov = fov; C.near = 0.1; C.far = 6000; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
  };
  const FX = { exposure: 1.04, bloom: [0.28, 0.5, 0.88], vignette: 0.28, sat: 1.15 };
  const LOOKY = 9.2, DIST = 31;
  const stage = (S) => { S.reset(); S.show('quiz'); };
  // one level: grid in at t0, countdown from c0 for n seconds, reveal at rv
  const level = (lv, t0, c0, n, rv, tEnd) => {
    const g = GRIDS[lv], op = cellPos(lv, g.odd);
    add(t0, FX, (T, t, u, S, C) => {
      stage(S);
      const enter = clamp((T - t0) / 0.9);
      const pop = clamp((T - rv) / 0.35);
      S.quiz(lv, T, { enter, pop: easeOut(pop) });
      // the camera: a fast swoop in, a slow push during the countdown, then a push toward the odd one at the reveal
      const sw = easeOut(clamp((T - t0) / 0.7));
      const push = clamp((T - c0) / n) * 1.6;
      const z = lerp(DIST + 14, DIST, sw) - push - 7 * easeOut(pop);
      const ox = op[0] * 0.55 * easeOut(pop), oy = (op[1] - LOOKY) * 0.5 * easeOut(pop);
      cam(C, T, Q(ox, LOOKY + oy, z), Q(ox, LOOKY + oy, 0), 40, T > c0 && T < rv ? 0.01 : 0.02);
      RING.on = pop > 0; RING.k = pop;
      if (RING.on) { const [x, y, r] = S.oddScreen(lv, C); RING.x = x; RING.y = y; RING.r = r; }
    }, { lv, t0, c0, n, rv, banner: true });
  };

  // ===== 1. THE HOOK: the hard grid rushes past, the title =====
  add(0, FX, (T, t, u, S, C) => {
    stage(S); S.quiz(3, T, { enter: clamp(T / 0.6) });
    const k = easeOut(clamp(T / 3.4));
    cam(C, T, Q(lerp(-2.5, 0.5, k), lerp(LOOKY - 2, LOOKY + 0.5, k), lerp(16, 34, k)), Q(lerp(-1, 0, k), LOOKY, 0), 40, 0.02);
    RING.on = false;
  }, { hook: true });

  level(1, ls('a1'), w('a1', 10) + 0.55, 5, w('r1', 4), ls('a2'));
  level(2, ls('a2'), w('a2', 7) + 0.25, 5, w('r2', 0), ls('a3'));
  level(3, ls('a3'), w('a3', 11) + 0.45, 4, w('r3', 2), ls('e1'));

  // ===== THE END: the three odd ones in a row; comment your score =====
  END = ls('e1');
  add(END, FX, (T, t, u, S, C) => {
    stage(S); S.quiz(3, T, { recap: clamp((T - END) / 0.9) });
    cam(C, T, Q(0, 9.0, lerp(24, 22.5, clamp((T - END) / 4))), Q(0, 9.0, 0), 40, 0.015);
    RING.on = false;
  }, { end: true });

  return { shots };
}

// ================= 2D: the title, level banners, the countdown, the reveal ring, the end card =================
const PI = Math.PI;
const FONT = (px) => `900 ${px}px Montserrat, 'Noto Color Emoji'`;
function pill(ctx, text, cx, cy, size, color, age, bg = 'rgba(10,18,36,0.85)') {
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

export function overlay(ctx, T, W, H, i) {
  const x = EXTRA[i];
  if (!x) return;
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (x.hook) {
    const s = popS(T - 0.1);
    ctx.save(); ctx.translate(W / 2, H * 0.12); ctx.rotate(-0.04); ctx.scale(s, s);
    bigText(ctx, 'FIND THE', 0, -H * 0.035, 92, '#ffffff', W * 0.9);
    bigText(ctx, 'ODD ONE OUT 🔍', 0, H * 0.035, 118, '#ffe11f', W * 0.94);
    ctx.restore();
    if (T > 1.1) pill(ctx, '3 LEVELS: EASY → HARD', W / 2, H * 0.215, 52, '#ffffff', T - 1.1);
  }
  if (x.banner) {
    const L = LV[x.lv], a = T - x.t0;
    ctx.save(); ctx.translate(W / 2, H * 0.085); const s = popS(a); ctx.scale(s, s);
    bigText(ctx, L.name, -W * 0.13, 0, 104, '#ffffff', W * 0.5);
    ctx.restore();
    pill(ctx, L.diff, W / 2 + W * 0.25, H * 0.085, 56, L.col, a - 0.15, L.col === '#ffa12a' ? 'rgba(60,30,0,0.88)' : 'rgba(10,18,36,0.88)');
    // score dots: levels done so far
    for (let k = 1; k <= 3; k++) {
      const cx = W / 2 + (k - 2) * 64, cy = H * 0.155;
      ctx.beginPath(); ctx.arc(cx, cy, 22, 0, 7);
      ctx.fillStyle = k < x.lv ? '#3ad86a' : k === x.lv ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.35)'; ctx.fill();
      ctx.lineWidth = 5; ctx.strokeStyle = '#000'; ctx.stroke();
    }
    // the countdown: a ring that drains and a big number, above the captions' place (no words are spoken then)
    if (T >= x.c0 && T < x.rv) {
      const left = x.n - (T - x.c0), num = Math.max(1, Math.ceil(left - 1e-6)), frac = clamp(left / x.n);
      const cx = W / 2, cy = H * 0.81, R = 92;
      const urgent = num <= 2;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fillStyle = 'rgba(10,18,36,0.88)'; ctx.fill();
      ctx.lineWidth = 18; ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, R, -PI / 2, -PI / 2 + PI * 2 * frac); ctx.strokeStyle = urgent ? '#ff4a4a' : '#ffe11f'; ctx.lineCap = 'round'; ctx.stroke();
      const ph = (left % 1), s = 1 + 0.35 * Math.max(0, ph - 0.75) * 4;
      ctx.save(); ctx.translate(cx, cy + 6); ctx.scale(s, s);
      bigText(ctx, String(num), 0, 0, 120, urgent ? '#ff6a6a' : '#ffffff', 200);
      ctx.restore();
      if (T - x.c0 < 0.9) { ctx.globalAlpha = 1 - clamp((T - x.c0 - 0.6) / 0.3); pill(ctx, '⏱️ GO!', W / 2, H * 0.925, 60, '#ffe11f', T - x.c0); ctx.globalAlpha = 1; }
    }
    // the reveal: a red ring round the odd one and the answer
    if (T >= x.rv && RING.on) {
      const a = T - x.rv, k = easeOut(clamp(a / 0.3));
      const r = W * RING.r * (1.4 - 0.4 * k) * (1 + 0.03 * Math.sin(T * 8));
      ctx.save(); ctx.globalAlpha = k;
      ctx.lineWidth = 16; ctx.strokeStyle = '#000'; ctx.beginPath(); ctx.arc(RING.x * W, RING.y * H, r, 0, 7); ctx.stroke();
      ctx.lineWidth = 10; ctx.strokeStyle = '#ff3a3a'; ctx.beginPath(); ctx.arc(RING.x * W, RING.y * H, r, 0, 7); ctx.stroke();
      ctx.restore();
      if (a > 0.25) {
        const s = popS(a - 0.25);
        ctx.save(); ctx.translate(W / 2, H * 0.225); ctx.rotate(-0.04); ctx.scale(s, s);
        bigText(ctx, LV[x.lv].ans, 0, 0, 112, '#ffe11f', W * 0.9);
        ctx.restore();
      }
      if (a > 0.9) pill(ctx, 'GOT IT? +1 ⭐', W / 2, H * 0.925, 50, '#3ad86a', a - 0.9);
    }
  }
  if (x.end) {
    const a = T - END;
    ctx.save(); ctx.translate(W / 2, H * 0.12); const s = popS(a); ctx.scale(s, s);
    bigText(ctx, 'HOW MANY', 0, -H * 0.035, 100, '#ffffff', W * 0.9);
    bigText(ctx, 'DID YOU GET? 🤔', 0, H * 0.035, 104, '#ffe11f', W * 0.92);
    ctx.restore();
    ['😉', '🍩', '🦆'].forEach((e, k) => { if (a > 0.3 + k * 0.15) pill(ctx, e + ' ✅', W / 2 + (k - 1) * W * 0.3, H * 0.6, 48, '#3ad86a', a - 0.3 - k * 0.15); });
    if (a > 0.9) {
      pill(ctx, 'COMMENT YOUR SCORE 👇', W / 2, H * 0.68, 60, '#ffffff', a - 0.9);
    }
    if (a > 1.6) ['1/3', '2/3', '3/3 🏆'].forEach((t, k) => pill(ctx, t, W / 2 + (k - 1) * W * 0.29, H * 0.915, 58, k === 2 ? '#ffe11f' : '#ffffff', a - 1.6 - k * 0.12));
    if (a > 3.9) pill(ctx, 'FOLLOW FOR LEVEL 4 NEXT TIME 👆', W / 2, H * 0.215, 46, '#7ad8ff', a - 3.9);
  }
  ctx.restore();
}
