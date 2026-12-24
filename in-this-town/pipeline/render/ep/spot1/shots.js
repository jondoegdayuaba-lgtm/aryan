// Shot list for "Spot the Difference #1" (a new series). One split-screen shot all the way through: the family's
// breakfast kitchen twice, the same camera in both halves, the bottom picture with three differences (S.diff).
// The hook: the camera swoops in, "SPOT 3 DIFFERENCES 🔍", "12 SECONDS ⏱️". The hunt: a 12-second timer on the seam
// between the pictures (no words, music only). "Time's up!" Then the three reveals, each a red ring round the same spot
// in both pictures, a number badge and a ✓ on the seam: 1. Pepper's collar is red, 2. the clock is gone, 3. an apple
// is missing. The end: "HOW MANY DID YOU GET?", "COMMENT YOUR SCORE 👇", score pills.
import * as THREE from 'three';
import { lerp, ease, easeOut, clamp } from '/src/lib.js';
import { makeHome, TABLE, SEATS, DOGP } from './sets.js';

export const makers = { home: () => makeHome() };
export const captionStyle = { size: 80, weight: 900, stroke: 0.18, shadow: 0.5, y: 0.5, color: '#ffffff', voiceColor: '#ffe11f', voiceScale: 1.12 };
export const style = { roblox: true };

const CY = 0.5;                 // where the band sits in each half's full-height render
const PROJ = [[], []];          // the three spots, projected into each half (output fractions)
const K = { go: 0, up: 0, rv: [0, 0, 0], end: 0, D: 0 };

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s, w = (id, i) => line(id).words[i].s;
  K.go = w('h1', 9) + 0.25; K.up = K.go + 12; K.rv = [w('d1', 3), w('d2', 3), w('d3', 4)]; K.end = ls('e1'); K.D = TL.duration;
  const FX = { exposure: 1.02, bloom: [0.2, 0.5, 0.9], vignette: 0.2, sat: 1.12 };
  const REST = { armL: [-1.2, 0, 0.12], armR: [-1.2, 0, -0.12] };
  const SITY = (sc) => 2.475 - 2 * sc + 0.1;
  const half = (k) => (T, t, u, S, C) => {
    S.reset(); S.show(null); S.diff(k === 1);
    S.put(S.max, SEATS.max[0], SEATS.max[1], 0, { sit: true, ...REST, armR: [-1.2 - 0.25 * Math.max(0, Math.sin(T * 1.3)), 0, -0.12] }, 'smile', SITY(0.62) + 0.6);
    // Pepper has Lily's seat at breakfast today
    S.dog.root.visible = true; S.dog.at(SEATS.lily[0], 3.1, SEATS.lily[1] + 0.15, -0.12);
    S.dog.pose({ sit: 1, wag: Math.sin(T * 9) * 0.6, ears: 0.2 + 0.1 * Math.sin(T * 2), head: [0, 0.08 * Math.sin(T * 0.7), 0] }); S.dog.setFace('happy');
    // the camera: a swoop in for the hook, then a slow push (the same in both halves)
    const a = easeOut(clamp((T - 0.0) / 0.9));
    const z = lerp(33, 21.8, a) - 1.0 * clamp((T - 1) / (K.D - 1)), y = lerp(9.5, 7.4, a);
    C.position.set(TABLE[0], y, z); C.up.set(0, 1, 0); C.lookAt(TABLE[0], 5.9, 0);
    C.fov = 50; C.near = 0.1; C.far = 6000; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
    S.scene.updateMatrixWorld(true);
    PROJ[k] = S.marks().map((v) => { const p = v.clone().project(C); return [(p.x + 1) / 2, k * 0.5 + ((1 - p.y) / 2 - CY + 0.25)]; });
  };
  return { shots: [{ start: 0, set: 'home', fx: FX, run: half(0), split: [{ set: 'home', run: half(0), cy: CY }, { set: 'home', run: half(1), cy: CY }] }] };
}

const PI = Math.PI;
const FONT = (px) => `900 ${px}px Montserrat, 'Noto Color Emoji'`;
function pill(ctx, text, cx, cy, size, color, age, bg = 'rgba(10,18,36,0.88)') {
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
const ANS = ['🐶 RED COLLAR!', '🕗 NO CLOCK!', '🍎 AN APPLE!'];
const RR = [0.075, 0.085, 0.07];   // ring radius, as a fraction of W

// the seam, the A/B tags and the found counter go under the captions (which sit on the seam)
export function underlay(ctx, T, W, H) {
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const sy = H / 2;
  // the seam between the two pictures
  ctx.fillStyle = 'rgba(10,14,30,0.94)'; ctx.fillRect(0, sy - 36, W, 72);
  ctx.fillStyle = '#ffe11f'; ctx.fillRect(0, sy - 40, W, 6); ctx.fillRect(0, sy + 34, W, 6);
  // the A and B tags in the corners of the pictures
  for (const [t, y] of [['A', sy - 80], ['B', sy + 80]]) {
    ctx.beginPath(); ctx.arc(70, y, 40, 0, 7); ctx.fillStyle = 'rgba(10,14,30,0.85)'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    ctx.font = FONT(46); ctx.fillStyle = '#ffffff'; ctx.fillText(t, 70, y + 3);
  }
  // the found counter on the seam, right
  const found = K.rv.filter((r) => T >= r).length;
  for (let k = 0; k < 3; k++) {
    const cx = W - 66 - (2 - k) * 62;
    ctx.beginPath(); ctx.arc(cx, sy, 24, 0, 7);
    ctx.fillStyle = k < found ? '#3ad86a' : 'rgba(255,255,255,0.16)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#000'; ctx.stroke();
    if (k < found) { ctx.font = FONT(28); ctx.fillStyle = '#ffffff'; ctx.fillText('✓', cx, sy + 2); }
  }
  // the seam text, left
  ctx.textAlign = 'left';
  const seam = T < K.go ? '' : T < K.up ? '👀 LOOK!' : T < K.rv[0] ? '' : T < K.end ? `✅ ${found}/3` : '';
  ctx.font = FONT(40); ctx.lineWidth = 8; ctx.strokeStyle = '#000'; ctx.strokeText(seam, 34, sy + 3);
  ctx.fillStyle = T >= K.up && T < K.rv[0] ? '#ff6a6a' : '#ffffff'; ctx.fillText(seam, 34, sy + 3);
  ctx.textAlign = 'center';
  ctx.restore();
}

export function overlay(ctx, T, W, H) {
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const sy = H / 2;
  // the hook title on the top picture
  if (T < K.go + 1.2) {
    const s = popS(T - 0.05), fade = 1 - clamp((T - K.go - 0.6) / 0.6);
    ctx.save(); ctx.globalAlpha = fade; ctx.translate(W / 2, H * 0.1); ctx.rotate(-0.035); ctx.scale(s, s);
    bigText(ctx, 'SPOT 3', 0, -H * 0.035, 110, '#ffffff', W * 0.9);
    bigText(ctx, 'DIFFERENCES 🔍', 0, H * 0.035, 112, '#ffe11f', W * 0.94);
    ctx.restore();
    if (T > 2.9) { ctx.save(); ctx.globalAlpha = fade; pill(ctx, '⏱️ 12 SECONDS', W / 2, H * 0.205, 56, '#ffffff', T - 2.9); ctx.restore(); }
  }
  // the timer: a ring on the seam, centre
  if (T >= K.go - 0.3 && T < K.up + 0.2) {
    const left = clamp(12 - (T - K.go), 0, 12), num = Math.max(0, Math.ceil(left - 1e-6)), frac = left / 12;
    const urgent = num <= 3, cx = W / 2, cy = sy, R = 76;
    const inS = easeOut(clamp((T - K.go + 0.3) / 0.3)), outS = 1 - clamp((T - K.up) / 0.2);
    ctx.save(); ctx.translate(cx, cy); ctx.scale(inS * outS, inS * outS);
    ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fillStyle = 'rgba(10,18,36,0.95)'; ctx.fill();
    ctx.lineWidth = 16; ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, R, -PI / 2, -PI / 2 + PI * 2 * frac); ctx.strokeStyle = urgent ? '#ff4a4a' : '#ffe11f'; ctx.lineCap = 'round'; ctx.stroke();
    const ph = left % 1, s = urgent ? 1 + 0.3 * Math.max(0, ph - 0.7) / 0.3 : 1;
    ctx.scale(s, s); bigText(ctx, num ? String(num) : '0', 0, 6, 92, urgent ? '#ff6a6a' : '#ffffff', 150);
    ctx.restore();
  }
  // "TIME'S UP!" stamp
  if (T >= K.up && T < K.rv[0] + 0.2) {
    const a = T - K.up, s = popS(a) * (1 - clamp((T - K.rv[0] + 0.2) / 0.3) * 0);
    ctx.save(); ctx.translate(W / 2, H * 0.27); ctx.rotate(-0.06); ctx.scale(s, s);
    bigText(ctx, '⏰ TIME\'S UP!', 0, 0, 130, '#ff5a5a', W * 0.92); ctx.restore();
  }
  // the rings, in both pictures, with a number badge
  for (let d = 0; d < 3; d++) {
    if (T < K.rv[d] || !PROJ[0][d]) continue;
    const a = T - K.rv[d], k = easeOut(clamp(a / 0.28));
    for (const h of [0, 1]) {
      const [fx, fy] = PROJ[h][d], x = fx * W, y = fy * H, r = W * RR[d] * (1.5 - 0.5 * k) * (1 + 0.035 * Math.sin(T * 7 + d));
      ctx.save(); ctx.globalAlpha = k;
      ctx.lineWidth = 17; ctx.strokeStyle = '#000'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
      ctx.lineWidth = 10; ctx.strokeStyle = h ? '#ff3a3a' : '#ffffff'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
      const bx = x + r * 0.78, by = y - r * 0.78;
      ctx.beginPath(); ctx.arc(bx, by, 30, 0, 7); ctx.fillStyle = h ? '#ff3a3a' : '#ffffff'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#000'; ctx.stroke();
      ctx.font = FONT(36); ctx.fillStyle = h ? '#ffffff' : '#111'; ctx.fillText(String(d + 1), bx, by + 2);
      ctx.restore();
    }
    // the answer, big, while it is the newest
    const until = d < 2 ? K.rv[d + 1] - 0.1 : K.end - 0.1;
    if (T < until && a > 0.2) {
      const s = popS(a - 0.2);
      ctx.save(); ctx.translate(W / 2, H * 0.885); ctx.rotate(-0.03); ctx.scale(s, s);
      bigText(ctx, ANS[d], 0, 0, 104, '#ffe11f', W * 0.9); ctx.restore();
    }
  }
  // the end: the bottom picture dims under the call to action
  if (T >= K.end) {
    const a = T - K.end;
    ctx.fillStyle = `rgba(8,12,28,${0.62 * easeOut(clamp((a - 0.6) / 0.4))})`; ctx.fillRect(0, sy + 40, W, H / 2 - 40);
    ctx.save(); ctx.translate(W / 2, H * 0.1); const s = popS(a); ctx.scale(s, s);
    bigText(ctx, 'HOW MANY', 0, -H * 0.035, 100, '#ffffff', W * 0.9);
    bigText(ctx, 'DID YOU GET? 🤔', 0, H * 0.035, 104, '#ffe11f', W * 0.92);
    ctx.restore();
    if (a > 0.9) pill(ctx, 'COMMENT YOUR SCORE 👇', W / 2, H * 0.64, 62, '#ffffff', a - 0.9);
    if (a > 1.5) ['1/3', '2/3', '3/3 🏆'].forEach((t, k) => pill(ctx, t, W / 2 + (k - 1) * W * 0.29, H * 0.74, 58, k === 2 ? '#ffe11f' : '#ffffff', a - 1.5 - k * 0.12));
    if (a > 2.6) pill(ctx, 'FOLLOW FOR SPOT THE DIFFERENCE #2 👆', W / 2, H * 0.84, 42, '#7ad8ff', a - 2.6);
  }
  ctx.restore();
}
