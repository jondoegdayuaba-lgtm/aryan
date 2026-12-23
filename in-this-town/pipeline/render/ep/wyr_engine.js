// "Would You Rather...?" series engine (Dec 23). An episode is a config: three questions, each with an A (top) and
// B (bottom) half on a split screen, a spoken 3-2-1, then "if you picked A..." / "if you picked B..." scenes.
// The pictures are shots from the In This Town episodes (same world, same characters), replayed from their own
// episode's sets and timelines; the graphics (labels, OR badge, countdown, banners) are drawn over the frame.
import { clamp, easeOut } from '/src/lib.js';

const SRC = {};
async function load(e) {
  if (!SRC[e]) {
    const mod = await import(`/ep/${e}/shots.js`);
    const tl = await (await fetch(`/ep/${e}/build/timeline.json`)).json();
    SRC[e] = { mod, tl, shots: mod.buildShots(tl).shots };
  }
  return SRC[e];
}

const RED = '#ff3b4e', BLUE = '#2f8bff', NAVY = '#16204a', GOLD = '#ffd23f';

export async function makeWYR(cfg) {
  const eps = new Set();
  const clips = [];
  for (const q of cfg.questions) {
    const hl = (h) => (typeof h[0] === 'string' ? [h] : h.map((x) => x[0]));
    clips.push(...hl(q.splitA), ...hl(q.splitB), ...q.twistA.map((s) => s[0]), ...q.twistB.map((s) => s[0]));
  }
  clips.push(cfg.end.a, cfg.end.b);
  for (const c of clips) eps.add(c[0]);
  for (const e of eps) await load(e);

  const makers = {};
  for (const e of eps) for (const [k, f] of Object.entries(SRC[e].mod.makers || {})) makers[`${e}:${k}`] = f;

  // a clip: [episode, shot number (1-based, as in that episode's comments), from, to (fractions of the shot)]
  const resolve = (c) => {
    const [e, n, a = 0, b = 1, o = {}] = c;   // o.cy: centre of the band a split half shows (0.25 top .. 0.75 bottom)
    const S = SRC[e], sh = S.shots[n - 1];
    const s0 = sh.start, s1 = n < S.shots.length ? S.shots[n].start : S.tl.duration;
    return { set: `${e}:${sh.set}`, fx: sh.fx, cy: o.cy, sh, shotEnd: s1, w0: s0 + (s1 - s0) * a, w1: s0 + (s1 - s0) * b };
  };
  // play a clip over [t0, t1): real speed (never faster), slowed down to at most 0.6x, then hold the last frame
  const player = (r, t0, t1) => (T, t, u, S, C, fx) => {
    const need = Math.max(0.01, t1 - t0), src = r.w1 - r.w0;
    const speed = Math.max(0.6, Math.min(1, src / need));
    const Ts = r.w0 + clamp((T - t0) * speed, 0, src - 0.001);
    const tt = Ts - r.sh.start, uu = clamp(tt / Math.max(0.01, r.shotEnd - r.sh.start));
    r.sh.run(Ts, tt, uu, S, C, fx);
  };

  let PLAN = [];   // overlay timeline: {kind, t0, t1, q, ...}
  const buildShots = (TL) => {
    const L = (id) => TL.lines.find((l) => l.id === id);
    const ls = (id) => L(id).s, le = (id) => L(id).e;
    const at = (ref) => (Array.isArray(ref) ? L(ref[0]).words[ref[1]].s : ls(ref));
    const shots = [];
    const full = (c, t0, t1) => { const r = resolve(c); shots.push({ start: t0, set: r.set, fx: r.fx, run: player(r, t0, t1) }); };
    // a split: each half is a list of [clip, start time]; a new split shot starts wherever either half changes clip
    const split = (A, B, t0, t1) => {
      const halves = [A, B].map((list) => list.map(([c, ts], i) => {
        const te = i + 1 < list.length ? list[i + 1][1] : t1;
        return { r: resolve(c), ts, te };
      }));
      const cuts = [...new Set([t0, ...halves.flatMap((h) => h.map((x) => x.ts))])].filter((x) => x >= t0 && x < t1).sort((a, b) => a - b);
      cuts.forEach((c0, j) => {
        const c1 = j + 1 < cuts.length ? cuts[j + 1] : t1;
        const parts = halves.map((h) => {
          const seg = [...h].reverse().find((x) => x.ts <= c0 + 1e-6) || h[0];
          return { set: seg.r.set, fx: seg.r.fx, cy: seg.r.cy, zoom: [seg.ts, seg.te, 1.0, 1.1], run: player(seg.r, seg.ts, seg.te) };
        });
        shots.push({ start: c0, set: parts[0].set, fx: parts[0].fx, run: () => {}, split: parts });
      });
    };
    PLAN = [];
    cfg.questions.forEach((q, k) => {
      const t0 = k === 0 ? 0 : ls(q.ask[0]) - 0.12;
      const tAs = at(q.twistA[0][1]) - 0.08, tBs = at(q.twistB[0][1]) - 0.08;
      const next = k + 1 < cfg.questions.length ? ls(cfg.questions[k + 1].ask[0]) - 0.12 : ls(cfg.end.line) - 0.12;
      const when = (ref) => (ref === 0 ? t0 : ref === 'count' ? ls(q.count) - 0.05 : at(ref) - 0.1);
      const halfList = (h) => (typeof h[0] === 'string' ? [[h, 0]] : h).map(([c, ref]) => [c, when(ref)]);
      split(halfList(q.splitA), halfList(q.splitB), t0, tAs);
      PLAN.push({ kind: 'split', q: k, t0, t1: tAs, ask: q.ask.map((id) => [ls(id), le(id)]), count: L(q.count).words.map((w) => w.s), countEnd: le(q.count) });
      q.twistA.forEach(([c, ref], i) => full(c, i ? at(ref) - 0.05 : tAs, i + 1 < q.twistA.length ? at(q.twistA[i + 1][1]) - 0.05 : tBs));
      PLAN.push({ kind: 'twist', side: 'A', q: k, t0: tAs, t1: tBs });
      q.twistB.forEach(([c, ref], i) => full(c, i ? at(ref) - 0.05 : tBs, i + 1 < q.twistB.length ? at(q.twistB[i + 1][1]) - 0.05 : next));
      PLAN.push({ kind: 'twist', side: 'B', q: k, t0: tBs, t1: next });
    });
    const tE = ls(cfg.end.line) - 0.12;
    split([[cfg.end.a, tE]], [[cfg.end.b, tE]], tE, TL.duration);
    PLAN.push({ kind: 'end', t0: tE, t1: TL.duration, words: L(cfg.end.line).words.map((w) => w.s) });
    return { shots };
  };

  // ---------- graphics ----------
  const font = (px, w = 900) => `${w} ${px}px Montserrat, sans-serif`;
  const pill = (g, x, y, text, { px = 54, bg = RED, fg = '#fff', scale = 1, alpha = 1, padX = 34, padY = 18, stroke = NAVY, rot = 0, maxW = 1000 } = {}) => {
    g.save(); g.globalAlpha = alpha; g.translate(x, y); g.rotate(rot); g.scale(scale, scale);
    g.font = font(px); let w = g.measureText(text).width + padX * 2;
    if (w > maxW) { px *= (maxW - padX * 2) / (w - padX * 2); g.font = font(px); w = g.measureText(text).width + padX * 2; }
    const h = px + padY * 2;
    g.lineJoin = 'round';
    g.fillStyle = stroke; rr(g, -w / 2 - 7, -h / 2 - 7 + 8, w + 14, h + 14, (h + 14) / 2); g.fill();   // drop
    g.fillStyle = stroke; rr(g, -w / 2 - 7, -h / 2 - 7, w + 14, h + 14, (h + 14) / 2); g.fill();
    g.fillStyle = bg; rr(g, -w / 2, -h / 2, w, h, h / 2); g.fill();
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 3);
    g.restore();
  };
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const badge = (g, x, y, r, text, { bg = '#fff', fg = NAVY, ring = NAVY, px = r * 0.9, scale = 1 } = {}) => {
    g.save(); g.translate(x, y); g.scale(scale, scale);
    g.fillStyle = 'rgba(0,0,0,0.28)'; g.beginPath(); g.arc(0, 9, r + 10, 0, Math.PI * 2); g.fill();
    g.fillStyle = ring; g.beginPath(); g.arc(0, 0, r + 10, 0, Math.PI * 2); g.fill();
    g.fillStyle = bg; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
    g.fillStyle = fg; g.font = font(px); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, px * 0.05);
    g.restore();
  };
  const pop = (T, t0, d = 0.28) => { const k = clamp((T - t0) / d); return k <= 0 ? 0 : easeOut(k) * (1 + 0.18 * Math.sin(Math.PI * k)); };

  const overlay = (g, T, W, H) => {
    const p = PLAN.find((x) => T >= x.t0 && T < x.t1) || PLAN[PLAN.length - 1];
    if (!p) return;
    if (p.kind === 'split' || p.kind === 'end') {
      // the seam
      g.fillStyle = NAVY; g.fillRect(0, H / 2 - 9, W, 18); g.fillStyle = '#fff'; g.fillRect(0, H / 2 - 4, W, 8);
      const q = p.kind === 'split' ? cfg.questions[p.q] : null;
      // header
      const head = p.kind === 'split' ? `WOULD YOU RATHER?  ${p.q + 1}/${cfg.questions.length}` : 'WHICH ONES DID YOU PICK?';
      pill(g, W / 2, H * 0.075, head, { px: 58, bg: GOLD, fg: NAVY, scale: pop(T, p.t0, 0.35) || 0.001, rot: -0.02 });
      // the two labels: the one being read is big and bright
      const lab = (side, text, y, bg) => {
        let s;
        if (q) {
          const [as, ae] = p.ask[side === 'A' ? 0 : 1];
          if (T < as - 0.15) return;
          s = pop(T, as - 0.15) * (T >= as - 0.1 && T < ae + 0.15 ? 1.08 : 1);
        } else s = pop(T, p.t0 + (side === 'A' ? 0.1 : 0.3));
        if (s > 0) pill(g, W / 2, y, q ? `${side}: ${text}` : text, { px: q ? 54 : 64, bg, scale: s, rot: side === 'A' ? -0.025 : 0.025 });
      };
      if (q) { lab('A', q.a, H * 0.43, RED); lab('B', q.b, H * 0.57, BLUE); }
      else { lab('A', 'COMMENT A', H * 0.43, RED); lab('B', 'OR B!', H * 0.57, BLUE); }
      // OR badge, or the countdown
      if (q && T >= p.count[0] - 0.05) {
        const k = p.count.findLastIndex((s) => T >= s - 0.05);
        const n = ['3', '2', '1'][Math.min(2, k)];
        const go = T >= p.countEnd + 0.05;
        badge(g, W / 2, H / 2, 112, go ? 'GO!' : n, { bg: go ? GOLD : '#fff', px: go ? 92 : 150, scale: pop(T, go ? p.countEnd + 0.05 : p.count[k] - 0.05, 0.22) });
      } else badge(g, W / 2, H / 2, 78, 'OR', { bg: '#fff', px: 70, scale: Math.max(0.001, pop(T, p.t0 + 0.05)) });
    } else if (p.kind === 'twist') {
      const q = cfg.questions[p.q], A = p.side === 'A';
      const bg = A ? RED : BLUE;
      pill(g, W / 2, H * 0.085, `IF YOU PICKED ${p.side}...`, { px: 58, bg, scale: pop(T, p.t0, 0.3) || 0.001, rot: A ? -0.03 : 0.03 });
      pill(g, W / 2, H * 0.155, A ? q.a : q.b, { px: 40, bg: '#ffffff', fg: NAVY, scale: pop(T, p.t0 + 0.12, 0.3) || 0.001, padY: 12 });
    }
  };

  return {
    makers,
    buildShots,
    overlay,
    style: { roblox: true },
    captionStyle: { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.35 },
  };
}
