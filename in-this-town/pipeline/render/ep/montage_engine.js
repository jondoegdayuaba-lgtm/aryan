// "POV" montage engine (Dec 23): an episode made of scenes from the In This Town episodes (same world, same
// characters), replayed from their own sets and timelines, full screen, cut to the new narration.
// Over them: a day chip, a clock chip that ticks on through the day, a "NEW RULE!" stamp for every rule the
// viewer learns (its emoji then flies up into a row of rules learned), and an end card that asks for a comment.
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

const RED = '#ff3b4e', BLUE = '#2f8bff', NAVY = '#16204a', GOLD = '#ffd23f', GREEN = '#22c55e';
const font = (px, w = 900) => `${w} ${px}px Montserrat, 'Noto Color Emoji', sans-serif`;
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const pill = (g, x, y, text, { px = 54, bg = RED, fg = '#fff', scale = 1, alpha = 1, padX = 34, padY = 18, stroke = NAVY, rot = 0, maxW = 1000, align = 'center' } = {}) => {
  g.save(); g.globalAlpha = alpha; g.translate(x, y); g.rotate(rot); g.scale(scale, scale);
  g.font = font(px); let w = g.measureText(text).width + padX * 2;
  if (w > maxW) { px *= (maxW - padX * 2) / (w - padX * 2); g.font = font(px); w = g.measureText(text).width + padX * 2; }
  const h = px + padY * 2, x0 = align === 'left' ? 0 : align === 'right' ? -w : -w / 2;
  g.lineJoin = 'round';
  g.fillStyle = 'rgba(0,0,0,0.3)'; rr(g, x0 - 6, -h / 2 - 6 + 8, w + 12, h + 12, (h + 12) / 2); g.fill();
  g.fillStyle = stroke; rr(g, x0 - 6, -h / 2 - 6, w + 12, h + 12, (h + 12) / 2); g.fill();
  g.fillStyle = bg; rr(g, x0, -h / 2, w, h, h / 2); g.fill();
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x0 + w / 2, 3);
  g.restore();
  return w;
};
const pop = (T, t0, d = 0.3) => (T < t0 ? 0 : T > t0 + d ? 1 : (() => { const k = (T - t0) / d; return 1 + Math.sin(k * Math.PI) * 0.25 * (1 - k) + (easeOut(k) - 1); })());

export async function makeMontage(cfg) {
  const eps = new Set(cfg.beats.map((b) => b[0][0]));
  if (cfg.end.clip) eps.add(cfg.end.clip[0]);
  for (const e of eps) await load(e);
  const makers = {};
  for (const e of eps) for (const [k, f] of Object.entries(SRC[e].mod.makers || {})) makers[`${e}:${k}`] = f;

  // a clip: [episode, shot number (1-based), from, to (fractions of the shot)]
  const resolve = (c) => {
    const [e, n, a = 0, b = 1] = c;
    const S = SRC[e], sh = S.shots[n - 1];
    const s0 = sh.start, s1 = n < S.shots.length ? S.shots[n].start : S.tl.duration;
    return { set: `${e}:${sh.set}`, fx: sh.fx, sh, shotEnd: s1, w0: s0 + (s1 - s0) * a, w1: s0 + (s1 - s0) * b };
  };
  // play a clip over [t0, t1): real speed (never faster), slowed down to at most 0.6x, then hold the last frame
  const player = (r, t0, t1) => (T, t, u, S, C, fx) => {
    const need = Math.max(0.01, t1 - t0), src = r.w1 - r.w0;
    const speed = Math.max(0.6, Math.min(1, src / need));
    const Ts = r.w0 + clamp((T - t0) * speed, 0, src - 0.001);
    const tt = Ts - r.sh.start, uu = clamp(tt / Math.max(0.01, r.shotEnd - r.sh.start));
    r.sh.run(Ts, tt, uu, S, C, fx);
  };

  let P = null;
  const buildShots = (TL) => {
    const L = (id) => TL.lines.find((l) => l.id === id);
    const at = (ref) => (Array.isArray(ref) ? L(ref[0]).words[ref[1]].s : L(ref).s);
    const tEnd = L(cfg.end.line).s - 0.12;
    const starts = cfg.beats.map(([, ref], i) => (i === 0 ? 0 : at(ref) - 0.06));
    const shots = cfg.beats.map(([c], i) => {
      const r = resolve(c), t0 = starts[i], t1 = i + 1 < starts.length ? starts[i + 1] : tEnd;
      return { start: t0, set: r.set, fx: r.fx, run: player(r, t0, t1) };
    });
    if (cfg.end.clip) { const r = resolve(cfg.end.clip); shots.push({ start: tEnd, set: r.set, fx: r.fx, run: player(r, tEnd, TL.duration) }); }
    P = {
      clock: (cfg.clock || []).map(([ref, text, color]) => ({ t: ref === 0 ? 0 : at(ref) - 0.1, text, color })),
      rules: (cfg.rules || []).map((x) => ({ ...x, t: at(x.at) - 0.05 })),
      tCard: tEnd + (cfg.end.delay ?? 0.35),
      endWords: L(cfg.end.line).words.map((w) => w.s),
    };
    return { shots };
  };

  const overlay = (g, T, W, H) => {
    if (!P) return;
    const card = T >= P.tCard;
    if (!card) {
      // the day chip (top left) and the clock (top right)
      pill(g, 48, 118, cfg.chip, { px: 44, bg: NAVY, stroke: '#ffffff', padX: 26, padY: 14, align: 'left', scale: pop(T, 0.15) || 0.001 });
      const c = [...P.clock].reverse().find((x) => T >= x.t);
      if (c) {
        const k = clamp((T - c.t) / 0.25);
        g.save(); g.translate(W - 48, 118); g.scale(1, k < 1 ? Math.abs(Math.cos(k * Math.PI)) * 0.8 + 0.2 : 1);
        pill(g, 0, 0, c.text, { px: 40, bg: c.color || '#ffffff', fg: c.color ? '#ffffff' : NAVY, padX: 26, padY: 14, align: 'right' });
        g.restore();
      }
      // the rules learned so far: a row of emoji under the chip
      const got = P.rules.filter((x) => T >= x.t + 1.9);
      got.forEach((x, i) => {
        const s = pop(T, x.t + 1.9, 0.3);
        g.save(); g.translate(78 + i * 92, 218); g.scale(s, s);
        g.fillStyle = 'rgba(255,255,255,0.92)'; g.strokeStyle = NAVY; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, 40, 0, Math.PI * 2); g.fill(); g.stroke();
        g.font = font(46, 400); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(x.emoji, 0, 3);
        g.restore();
      });
      // a new rule: stamped in the middle, then its emoji flies up into the row
      const r = [...P.rules].reverse().find((x) => T >= x.t && T < x.t + 2.2);
      if (r) {
        const a = T - r.t, i = P.rules.indexOf(r);
        const out = clamp((a - 1.75) / 0.4);
        const sc = a < 0.18 ? 1.7 - 0.7 * easeOut(a / 0.18) : 1;
        g.save(); g.globalAlpha = 1 - out;
        const ry = r.y ?? 0.31;   // a rule can sit lower when the clip's subject is up top
        g.translate(W / 2, H * ry); g.rotate(-0.04); g.scale(sc * (1 - out * 0.5), sc * (1 - out * 0.5));
        pill(g, 0, -104, cfg.stampTitle || 'NEW RULE!', { px: 52, bg: GOLD, fg: NAVY, padX: 28, padY: 14 });
        pill(g, 0, 16, `${r.text} ${r.emoji}`, { px: 80, bg: r.color || RED, padX: 40, padY: 24, maxW: W * 0.92 });
        g.restore();
        if (out > 0) {   // the emoji flies to its slot
          const k = easeOut(out), x0 = W / 2, y0 = H * ry, x1 = 78 + i * 92, y1 = 218;
          g.save(); g.font = font(70 - 24 * k, 400); g.textAlign = 'center'; g.textBaseline = 'middle';
          g.fillText(r.emoji, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * 120); g.restore();
        }
      }
    } else {
      // the end card
      const k = clamp((T - P.tCard) / 0.25);
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, cfg.end.top || '#ff8a3d'); gr.addColorStop(1, cfg.end.bottom || '#7b4dff');
      g.save(); g.globalAlpha = k; g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.translate(W / 2, H * 0.4); const s = 0.6 + 0.4 * easeOut(clamp((T - P.tCard) / 0.35)); g.scale(s, s);
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      const line = (t, y, px, fill) => { g.font = font(px); const tw = g.measureText(t).width; if (tw > W * 0.86) { px *= W * 0.86 / tw; g.font = font(px); } g.lineWidth = px * 0.2; g.strokeStyle = NAVY; g.strokeText(t, 0, y); g.fillStyle = fill; g.fillText(t, 0, y); };
      cfg.end.title.forEach((t, i) => line(t, -260 + i * 135, 118, i === cfg.end.title.length - 1 ? GOLD : '#ffffff'));
      // the rules, one by one
      P.rules.forEach((x, i) => {
        const n = P.rules.length, sx = (i - (n - 1) / 2) * 150, sp = pop(T, P.tCard + 0.3 + i * 0.12, 0.3);
        g.save(); g.translate(sx, 200); g.scale(sp, sp);
        g.fillStyle = '#ffffff'; g.strokeStyle = NAVY; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 62, 0, Math.PI * 2); g.fill(); g.stroke();
        g.font = font(70, 400); g.fillText(x.emoji, 0, 4); g.restore();
      });
      line(cfg.end.sub || 'COMMENT BELOW', 360, 72, '#ffffff');
      const b = Math.abs(Math.sin(T * 6)) * 26;
      g.fillStyle = '#ffffff'; g.strokeStyle = NAVY; g.lineWidth = 14;
      g.beginPath(); g.moveTo(-45, 440 + b); g.lineTo(45, 440 + b); g.lineTo(45, 510 + b); g.lineTo(92, 510 + b); g.lineTo(0, 600 + b); g.lineTo(-92, 510 + b); g.lineTo(-45, 510 + b); g.closePath(); g.stroke(); g.fill();
      g.restore();
    }
  };

  return {
    makers, buildShots, overlay,
    style: { roblox: true },
    captionStyle: { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.35, emoji: cfg.emoji || {} },
  };
}
