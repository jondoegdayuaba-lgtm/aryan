// Shot list for "POV #1: The Pause Remote". First person: the camera is my eyes; my blocky arms hold the remote.
// I find a remote under the couch that pauses REAL people. My big sister Chloe has been singing the same song for three
// hours. Pause: she freezes mid-jump, mid-note. I have a marker: a curly mustache. Play: "Superstaaar!" with a
// mustache; Mom: "Chloe? What is on your face?" Then the mute button. Best. Day. Ever. Until Chloe finds the other
// remote (pink, under her armchair's cushion): "Looking for this, little brother?" Uh oh. She pauses ME: the picture
// freezes, and she comes at the camera with a marker. End card: WHAT WOULD YOU PAUSE?
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, clamp, noise1 } from '/src/lib.js';
import { makeLiving, COUCH, MYSEAT, EYE_SIT, EYE_STAND, ARM, STAGE, DOOR, TABLE, TVP } from './sets.js';

export const makers = { living: () => makeLiving() };
export const captionStyle = { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.35,
  emoji: { remote: '📺', couch: '🛋️', tv: '📺', sister: '👧', chloe: '👧', singing: '🎤', song: '🎵', hours: '⏰', superstar: '⭐',
    superstaaar: '🌟', pause: '⏸️', froze: '🥶', marker: '🖊️', play: '▶️', face: '😳', mute: '🔇', best: '😎', ever: '🍿',
    other: '😈', looking: '😏', uh: '😨', oh: '😱' } };
export const style = { roblox: true };

// ---- the remote's on-screen display and the end card (drawn over the frame) ----
let OSD = [];        // [{t0, t1, kind: 'pause'|'play'|'mute', pink}]
let ENDCARD = 1e9;
const font = (px, w = 900) => `${w} ${px}px Montserrat, sans-serif`;
export function overlay(g, T, W, H) {
  const o = OSD.find((x) => T >= x.t0 && T < x.t1);
  if (o) {
    const a = T - o.t0;
    const paused = o.kind === 'pause';
    if (paused) {   // the paused look: a faint tint and scanlines
      g.fillStyle = o.pink ? 'rgba(255,90,170,0.07)' : 'rgba(80,140,255,0.06)'; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(0,0,0,0.07)'; for (let y = (Math.floor(T * 60) % 2) * 3; y < H; y += 6) g.fillRect(0, y, W, 2);
    }
    const blink = paused ? ((a % 1.0) < 0.75) : a < 1.3;
    if (blink) {
      const x = 74, y = 250, col = o.pink ? '#ff6fa8' : o.kind === 'play' ? '#7dffa8' : o.kind === 'mute' ? '#ffe066' : '#ffffff';
      g.save(); g.shadowColor = 'rgba(0,0,0,0.85)'; g.shadowBlur = 0; g.shadowOffsetX = 5; g.shadowOffsetY = 5;
      g.fillStyle = col; g.font = font(78, 800); g.textBaseline = 'middle'; g.textAlign = 'left';
      if (paused) { g.fillRect(x, y - 34, 20, 68); g.fillRect(x + 34, y - 34, 20, 68); g.fillText('PAUSE', x + 82, y + 4); }
      else if (o.kind === 'play') { g.beginPath(); g.moveTo(x, y - 36); g.lineTo(x + 58, y); g.lineTo(x, y + 36); g.fill(); g.fillText('PLAY', x + 82, y + 4); }
      else {
        g.fillRect(x, y - 16, 18, 32); g.beginPath(); g.moveTo(x + 14, y - 16); g.lineTo(x + 44, y - 38); g.lineTo(x + 44, y + 38); g.lineTo(x + 14, y + 16); g.fill();
        g.lineWidth = 9; g.strokeStyle = col; g.beginPath(); g.moveTo(x + 58, y - 18); g.lineTo(x + 90, y + 18); g.moveTo(x + 90, y - 18); g.lineTo(x + 58, y + 18); g.stroke();
        g.fillText('MUTE', x + 110, y + 4);
      }
      g.restore();
    }
  }
  if (T >= ENDCARD) {
    const k = clamp((T - ENDCARD) / 0.25);
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#ff6fa8'); gr.addColorStop(1, '#2f8bff');
    g.save(); g.globalAlpha = k; g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.translate(W / 2, H * 0.44); const s = 0.6 + 0.4 * easeOut(clamp((T - ENDCARD) / 0.35)); g.scale(s, s);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const line = (t, y, px, fill) => { g.font = font(px); g.lineWidth = px * 0.2; g.strokeStyle = '#16204a'; g.strokeText(t, 0, y); g.fillStyle = fill; g.fillText(t, 0, y); };
    line('WHAT WOULD', -150, 120, '#ffffff'); line('YOU PAUSE?', 0, 132, '#ffd23f'); line('COMMENT BELOW', 170, 72, '#ffffff');
    // a bouncing arrow
    const b = Math.abs(Math.sin(T * 6)) * 26;
    g.fillStyle = '#ffffff'; g.strokeStyle = '#16204a'; g.lineWidth = 14;
    g.beginPath(); g.moveTo(-50, 250 + b); g.lineTo(50, 250 + b); g.lineTo(50, 330 + b); g.lineTo(100, 330 + b); g.lineTo(0, 430 + b); g.lineTo(-100, 330 + b); g.lineTo(-50, 330 + b); g.closePath(); g.stroke(); g.fill();
    g.restore();
  }
}

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s;
  const le = (id) => line(id).e;
  const w = (id, i) => line(id).words[i].s;
  const we = (id, i) => { const L = line(id); return L.words[i].e ?? (i + 1 < L.words.length ? L.words[i + 1].s : L.e); };
  const talk = (T, id, open = 'happy', closed = 'smile') => {
    const L = line(id); if (T < L.s || T > L.e) return closed;
    for (let i = 0; i < L.words.length; i++) { const s = L.words[i].s, e = we(id, i); if (T >= s && T < e) return (T - s) / Math.max(0.08, e - s) < 0.6 ? open : closed; }
    return closed;
  };
  const cam = (C, T, u, a, b, la, lb, fov = 50, shake = 0.02, e = ease, roll = 0) => {
    const k = e(clamp(u));
    const p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    const s = shake;
    C.position.set(p[0] + noise1(T * 0.9, 1) * s, p[1] + noise1(T * 0.8, 2) * s, p[2] + noise1(T * 0.7, 3) * s);
    C.up.set(0, 1, 0);
    C.lookAt(l[0] + noise1(T * 0.6, 4) * s * 0.6, l[1] + noise1(T * 0.5, 5) * s * 0.6, l[2]);
    if (roll) C.rotateZ(roll);
    C.fov = fov; C.near = 0.05; C.far = 2000; C.updateProjectionMatrix();
  };
  const R = (S, T) => { S.reset(); S.light(0, 0, 30, 40); };
  const shots = [];
  const add = (start, run, extra = {}) => shots.push({ start, set: 'living', fx: INDOOR, run, ...extra });
  const INDOOR = { exposure: 1.04, bloom: [0.35, 0.5, 0.86], vignette: 0.2, sat: 1.22 };
  const [SX, SZ] = STAGE;
  const [MX, MZ] = MYSEAT;
  const sitEye = [MX, EYE_SIT, MZ];
  const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const toMe = face(SX, SZ, MX, MZ);

  // ---- timing ----
  const tPause = w('p04', 3) + 0.08;       // "pause"
  const tPlay = w('p07', 3) + 0.08;        // "play"
  const tMute = w('p08', 4) + 0.08;        // "mute"
  const tPink = ls('p11') + 0.12;          // Chloe pauses ME
  ENDCARD = le('p11') + 1.55;
  OSD = [{ t0: tPause, t1: tPlay, kind: 'pause' }, { t0: tPlay, t1: tPlay + 1.3, kind: 'play' }, { t0: tMute, t1: tMute + 1.6, kind: 'mute' },
    { t0: tPink, t1: TL.duration + 1, kind: 'pause', pink: true }];
  // Chloe's own clock: it stops while she's paused
  const cT = (T) => (T < tPause ? T : T < tPlay ? tPause : tPause + (T - tPlay));
  // her hops: |sin| hops of 0.7 s, phased so the pause catches her at the top of one
  const hopY = (Tc, amp = 1.5) => Math.abs(Math.sin(Math.PI * (Tc - (tPause - 0.35)) / 0.7)) * amp;
  const SING_ARM = (Tc, k = 1) => ({ armR: [-2.25, 0, 0.42], armL: [-1.4 + Math.sin(Tc * 5) * 0.5 * k, 0, -0.9 - Math.sin(Tc * 3) * 0.3 * k] });
  // Chloe singing at the stage: bob, sway, the brush at her mouth, notes from her mouth
  const sing = (S, T, { hop = 0, x = SX, z = SZ, ry = toMe, faceName = null, notes = true, k = 1 } = {}) => {
    const Tc = cT(T);
    const y = hop ? hopY(Tc, hop) : Math.abs(Math.sin(Tc * 4.2)) * 0.12;
    const c = S.put(S.chloe, x, z, ry + Math.sin(Tc * 2.1) * 0.15 * k, { ...SING_ARM(Tc, k), lean: -0.08, bob: 0, head: [-0.15, Math.sin(Tc * 2.3) * 0.2, Math.sin(Tc * 1.7) * 0.12],
      legL: hop ? [-0.5, 0, 0] : [0, 0, 0], legR: hop ? [0.3, 0, 0] : [0, 0, 0] }, faceName ?? (Math.sin(Tc * 9) > -0.3 ? 'yell' : 'laugh'), y);
    S.brush.visible = true;
    if (notes) for (let j = 0; j < 4; j++) { const t0 = Math.floor(Tc / 0.5) * 0.5 - j * 0.5; const h = S.headAt(c, 0.9, 0.4); S.emo(['🎵', '🎶'][j % 2], [h[0] + (j % 2 ? 1.3 : -1.3), h[1], h[2]], Tc, t0, { dur: 1.9, size: 0.55, rise: 2.2, wob: 0.4, seed: j + Math.floor(Tc / 0.5) }); }
    return c;
  };
  const dogLie = (S, T, x = -5.2, z = 3.2, ry = 0.6, f = 'sad') => S.putPet(S.dog, x, z, ry, { lie: true, earsBack: true, wag: 0 }, f);
  const sitR = [0.42, -1.0, 0.0], sitL = [-0.42, -1.0, 0.0];

  // ======================= THE REMOTE =======================
  // 1. "POV: you find a remote under the couch.": looking down at the middle cushion; my left hand lifts it; under
  //    it, a remote, glowing; my right hand reaches in
  add(0, (T, t, u, S, C) => {
    R(S, T);
    cam(C, T, u, [MX + 0.4, EYE_SIT - 0.1, MZ - 0.2], [MX + 1.0, EYE_SIT - 0.3, MZ - 0.6], [4.3, 2.0, 6.4], [4.4, 1.9, 6.3], 54, 0.015);
    S.fpSync(C);
    const lift = easeOut(clamp((t - 0.25) / 0.5));
    const cu = S.cushions[2]; cu.position.y = COUCH.seat - 0.4 + lift * 1.3; cu.rotation.x = -lift * 0.9; cu.position.z = COUCH.z - 0.4 + lift * 0.9;
    S.arm(S.armL, true, [-0.35, -1.0, 0.0], 0.05 + lift * 0.25, -0.1, 0.1, 0.85 + 0.1 * Math.sin(t * 2));
    const reach = easeOut(clamp((t - 1.1) / 0.7));
    S.couchRemote.visible = t < 1.85; S.couchRemote.position.set(4.4, 1.62, 6.6); S.couchRemote.rotation.set(0, 0.5, 0);
    if (t > 0.6) { S.glow([4.4, 1.75, 6.6], 0.9 + Math.sin(T * 9) * 0.1, 0.45 * clamp((t - 0.6) / 0.3)); S.stars([4.4, 1.8, 6.6], T, 0.75, { cnt: 10, spread: 1.0 }); }
    S.arm(S.armR, reach > 0.02, [0.45 - reach * 0.3, -1.25 + reach * 0.25, 0.1], -0.05 + reach * 0.1, 0.15 + reach * 0.1, 0, 0.6 + reach * 0.45);
    S.remote.visible = t >= 1.85;
  }, { hud: (T) => ({ icon: '📍', text: 'THE LIVING ROOM', pop: T < 1 ? T : null }) });

  // 2. "And it's not for the TV.": the remote up close in my hand: REAL LIFE on its little screen; the TV behind
  add(ls('p02') - 0.05, (T, t, u, S, C) => {
    R(S, T);
    cam(C, T, u, [MX, EYE_SIT, MZ], [MX - 0.1, EYE_SIT + 0.05, MZ - 0.2], [MX - 0.6, EYE_SIT - 1.4, MZ - 4], [MX - 0.8, EYE_SIT - 1.2, MZ - 4], 50, 0.012);
    S.fpSync(C);
    S.arm(S.armR, true, [0.3, -0.95, 0.0], 0.5, 0.18, -0.3 + Math.sin(t * 1.6) * 0.12, 0.85);
    S.remote.visible = true;
    S.remote.userData.tip.material.emissiveIntensity = 0.6 + Math.sin(T * 12) * 0.4;
    S.tv('off');
  }, { chip: 'NOT FOR THE TV 📺' });

  // ======================= CHLOE =======================
  // 3. "My big sister Chloe has been singing the same song for three hours.": from the couch: Chloe on the rug,
  //    singing into her hairbrush; the dog lying with its ears back; my hand with the remote low in the corner
  add(ls('p03') - 0.1, (T, t, u, S, C) => {
    R(S, T);
    cam(C, T, u, sitEye, [MX - 0.4, EYE_SIT, MZ - 1.4], [SX, 4.2, SZ], [SX, 4.4, SZ], 50, 0.02);
    S.fpSync(C);
    sing(S, T, { k: 1 });
    dogLie(S, T);
    S.arm(S.armR, true, sitR, -0.15, 0.1, 0, 0.75); S.remote.visible = true;
  }, { hud: (T) => ({ icon: '🎤', text: 'MY BIG SISTER CHLOE', pop: T - (ls('p03') - 0.1) < 1 ? T - (ls('p03') - 0.1) : null }) });
  // 3b. "...for three hours.": the clock; closer on her, still going
  add(w('p03', 10) - 0.08, (T, t, u, S, C) => {
    R(S, T);
    cam(C, T, u, [MX - 1.0, EYE_SIT, MZ - 2.5], [MX - 1.4, EYE_SIT + 0.1, MZ - 3.4], [SX, 4.3, SZ], [SX, 4.5, SZ], 40, 0.02);
    S.fpSync(C);
    sing(S, T, { k: 1.2 });
    dogLie(S, T);
  }, { chip: 'HOUR 3 ⏰' });

  // 4. "I'm a superstar, superstaaar!": she belts it at me, leaning in; on the long note she jumps
  add(ls('c01') - 0.1, (T, t, u, S, C) => {
    R(S, T);
    const big = clamp((T - w('c01', 3)) / 0.3);
    cam(C, T, u, [MX - 1.3, EYE_SIT, MZ - 3.5], [MX - 1.6, EYE_SIT, MZ - 4.6], [SX, 4.4, SZ], [SX, 4.8, SZ], 36, 0.02 + big * 0.06);
    S.fpSync(C);
    sing(S, T, { k: 1.4, hop: big * 0.9, faceName: talk(T, 'c01', 'yell', 'laugh') });
    dogLie(S, T, -5.2, 3.2, 0.6, 'shock');
  });

  // ======================= PAUSE =======================
  // 5. "So I pressed pause.": my arm comes up, the remote aimed at her; she's hopping; CLICK: she freezes at the top
  add(ls('p04') - 0.1, (T, t, u, S, C) => {
    R(S, T);
    cam(C, T, u, [MX - 1.0, EYE_SIT, MZ - 2.6], [MX - 1.1, EYE_SIT, MZ - 3.0], [SX, 4.6, SZ], [SX, 5.0, SZ], 44, T < tPause ? 0.03 : 0.012);
    S.fpSync(C);
    const up = easeOut(clamp(t / 0.35));
    S.arm(S.armR, true, [0.36, -1.0, 0.0], -0.2 + up * 0.55, 0.12, 0, 0.8 + up * 0.25);
    S.remote.visible = true;
    const pk = T < tPause - 0.06 ? 0 : Math.exp(-(T - tPause + 0.06) * 5);
    S.press(S.remote, 'pause', pk);
    S.remote.userData.tip.material.emissiveIntensity = 0.6 + pk * 4;
    if (T >= tPause - 0.04) S.burst?.(S.remote.userData.tip.getWorldPosition(new THREE.Vector3()).toArray(), 0.4, pk);
    sing(S, T, { hop: 1.5, k: 1.3, faceName: T < tPause ? (Math.sin(T * 9) > -0.3 ? 'yell' : 'laugh') : 'yell' });
    dogLie(S, T);
  });

  // 6. "She froze. Mid-note. Mid-jump.": I get up and walk round her; she hangs in the air, notes stuck around her;
  //    I wave my hand in front of her face; then look down: her sneakers aren't touching anything
  add(ls('p05') - 0.12, (T, t, u, S, C) => {
    R(S, T);
    const c = sing(S, T, { hop: 1.5, k: 1.3, faceName: 'yell' });
    const h = S.headAt(c, 0.6, 0);
    const tJump = w('p05', 3) - 0.1;
    if (T < tJump) {
      const k = clamp((T - (ls('p05') - 0.12)) / (tJump - ls('p05') + 0.12));
      const a = lerp(0.5, -0.6, ease(k)), r = 4.2;
      cam(C, T, 0, [SX + Math.sin(toMe + a) * r, EYE_STAND + 0.2, SZ + Math.cos(toMe + a) * r], null, [h[0], h[1] - 0.2, h[2]], null, 44, 0.02);
      S.fpSync(C);
      const wave = clamp((T - (w('p05', 2) - 0.1)) / 0.2) * (1 - clamp((T - (tJump - 0.1)) / 0.2));
      S.arm(S.armL, wave > 0.01, [-0.45, -1.1, 0.0], 0.35, -0.1 + Math.sin(T * 14) * 0.25, 0, 0.9);
    } else {
      const fy = S.chloe.root.position.y;
      cam(C, T, clamp((T - tJump) / 1.2), [SX - 3.9, 1.9, SZ + 4.9], [SX - 3.5, 1.3, SZ + 4.4], [SX, fy * 0.6 + 0.9, SZ], [SX, fy * 0.5 + 0.5, SZ], 46, 0.015);
      S.fpSync(C);
      S.arm(S.armR, true, [0.4, -1.1, 0.05], 0.1, 0.12, 0, 0.8); S.remote.visible = true;
    }
  });

  // 7. "And I had a marker.": close on her frozen face; my right hand brings up a marker; the cap pops off;
  //    then I draw: a big curly mustache, stroke by stroke
  add(ls('p06') - 0.1, (T, t, u, S, C) => {
    R(S, T);
    const c = sing(S, T, { hop: 1.5, k: 1.3, faceName: 'yell' });
    const h = S.headAt(c, 0.45, 0.4);
    const ry = S.chloe.root.rotation.y;
    const fwd = [Math.sin(ry), 0, Math.cos(ry)];
    const d = lerp(3.4, 2.9, ease(u));
    cam(C, T, 0, [h[0] + fwd[0] * d + 0.25, h[1] + 0.1, h[2] + fwd[2] * d], null, [h[0], h[1] - 0.15, h[2]], null, 40, 0.012);
    S.fpSync(C);
    S.arm(S.armL, true, [-0.5, -1.2, 0.1], -0.1, -0.1, 0, 0.75); S.remoteL.visible = true;
    const tDraw = le('p06') + 0.15, tEnd = ls('p07') - 0.2;
    const pull = easeOut(clamp((T - ls('p06') + 0.1) / 0.4));
    const capOff = T > w('p06', 4) + 0.1;
    S.markerR.visible = true; S.markerR.userData.cap.visible = !capOff;
    const dk = clamp((T - tDraw) / (tEnd - tDraw));
    S.setStache(dk);
    if (dk > 0 && dk < 1) {
      // the hand follows the stroke: left curl -> centre -> right curl, with little scribbles
      const sx = dk < 0.5 ? -(1 - dk * 2) : (dk - 0.5) * 2;
      S.arm(S.armR, true, [0.3 + sx * 0.12, -0.92 + Math.sin(dk * 40) * 0.03, 0.0], 0.38, 0.14 - sx * 0.12, -0.3, 1.0);
    } else S.arm(S.armR, true, [0.38 - pull * 0.05, -1.25 + pull * 0.2, 0.1], 0.1 + pull * 0.3, 0.15, -0.2, 0.75 + pull * 0.1);
    if (capOff && T < w('p06', 4) + 0.7) S.emo('💨', [h[0] + fwd[0] * 1.2 + 0.4, h[1] - 0.6, h[2] + fwd[2] * 1.2], T, w('p06', 4) + 0.1, { dur: 0.6, size: 0.4, rise: 0.6 });
  }, { chip: 'MARKER 🖊️' });

  // ======================= PLAY =======================
  // 8. "Then I pressed play.": I step back; remote up; PLAY; she drops out of the air and keeps going
  add(ls('p07') - 0.12, (T, t, u, S, C) => {
    R(S, T);
    cam(C, T, u, [SX + Math.sin(toMe) * 4.0 + 0.3, EYE_STAND, SZ + Math.cos(toMe) * 4.0], [SX + Math.sin(toMe) * 5.6 + 0.3, EYE_STAND, SZ + Math.cos(toMe) * 5.6], [SX, 4.8, SZ], [SX, 4.5, SZ], 44, 0.02);
    S.fpSync(C);
    S.arm(S.armR, true, [0.36, -1.0, 0.0], 0.35, 0.12, 0, 1.0); S.remote.visible = true;
    const pk = T < tPlay - 0.06 ? 0 : Math.exp(-(T - tPlay + 0.06) * 5);
    S.press(S.remote, 'play', pk);
    S.remote.userData.tip.material.emissiveIntensity = 0.6 + pk * 4;
    S.setStache(1);
    sing(S, T, { hop: T < tPlay + 0.4 ? 1.5 : 0, k: 1.3, faceName: 'yell' });
    dogLie(S, T);
  });
  // 9. "Superstaaar!": with a mustache. A push in on it
  add(ls('c02') - 0.08, (T, t, u, S, C) => {
    R(S, T);
    S.setStache(1);
    const c = sing(S, T, { k: 1.5, faceName: talk(T, 'c02', 'yell', 'laugh') });
    const h = S.headAt(c, 0.5, 0);
    cam(C, T, u, [SX + Math.sin(toMe) * 5.4, EYE_STAND - 0.2, SZ + Math.cos(toMe) * 5.4], [SX + Math.sin(toMe) * 3.0, EYE_STAND - 0.1, SZ + Math.cos(toMe) * 3.0], [h[0], h[1] - 0.4, h[2]], [h[0], h[1] - 0.1, h[2]], 42, 0.03, easeIn);
    S.fpSync(C);
  });

  // 10. "Chloe? What is on your face?": Mom in the doorway with her coffee: her mouth falls open
  add(ls('m01') - 0.15, (T, t, u, S, C) => {
    R(S, T);
    S.setStache(1);
    S.put(S.mom, -15.6, DOOR.z + 0.2, Math.PI / 2 + 0.2, { armR: [-1.2, 0, 0.1], armL: [0.1, 0, -0.1], head: [0.05, 0, 0] }, talk(T, 'm01', 'shock', 'shock'));
    S.mug.visible = true;
    const c = sing(S, T, { x: SX - 0.6, ry: -1.3, k: 0.3, faceName: 'happy', notes: false });
    S.chloe.pose({ armR: [-0.6, 0, 0.2], armL: [-0.2, 0, -0.1], head: [0, -0.5, 0] });
    const hm = S.headAt(S.mom, 0.4, 0);
    cam(C, T, u, [-1.5, EYE_STAND, 0.6], [-1.9, EYE_STAND, 0.4], [hm[0], hm[1] - 0.6, hm[2]], [hm[0], hm[1] - 0.45, hm[2]], 34, 0.02);
    S.fpSync(C);
    void c;
  });
  // 10b. "...your face?": Chloe touches her lip: confused
  add(w('m01', 3) - 0.08, (T, t, u, S, C) => {
    R(S, T);
    S.setStache(1);
    const c = S.put(S.chloe, SX - 0.6, SZ, -0.7, { armR: [-2.2, 0, 0.75], armL: [-0.2, 0, -0.15], head: [0.1, -0.3, 0.12] }, 'worried');
    S.brush.visible = true;
    const h = S.headAt(c, 0.5, 0), a = -0.7 + 0.45;
    cam(C, T, u, [h[0] + Math.sin(a) * 4.4, h[1] + 0.1, h[2] + Math.cos(a) * 4.4], [h[0] + Math.sin(a) * 3.9, h[1] + 0.1, h[2] + Math.cos(a) * 3.9], [h[0], h[1] - 0.45, h[2]], null, 44, 0.015);
    S.fpSync(C);
  });

  // ======================= MUTE =======================
  // 11. "Then I found the mute button.": she storms at me, yelling; I aim; MUTE: her mouth keeps going: nothing
  add(ls('p08') - 0.12, (T, t, u, S, C) => {
    R(S, T);
    S.setStache(1);
    const k = ease(clamp(t / 1.0));
    const x = lerp(SX - 0.6, MX - 2.8, k), z = lerp(SZ, MZ - 3.0, k);
    const c = S.put(S.chloe, x, z, face(x, z, MX, MZ), { walk: T * 9, walkAmp: 0.7 * (1 - clamp((t - 1.0) / 0.3)), armR: [-1.6 + Math.sin(T * 11) * 0.5, 0, 0.5], armL: [-1.5 - Math.sin(T * 11) * 0.5, 0, -0.5], lean: 0.12 },
      Math.sin(T * 18) > 0 ? 'stareYell' : 'yell');
    const h = S.headAt(c, 0.5, 0);
    cam(C, T, 0, [MX - 0.2, EYE_STAND, MZ - 1.2], null, [h[0], h[1] - 0.3, h[2]], null, 46, 0.025);
    S.fpSync(C);
    const up = easeOut(clamp((T - (w('p08', 3) - 0.3)) / 0.3));
    S.arm(S.armR, true, [0.42, -1.05, 0.0], -0.2 + up * 0.32, 0.08, 0, 0.8 + up * 0.15); S.remote.visible = true;
    const pk = T < tMute - 0.06 ? 0 : Math.exp(-(T - tMute + 0.06) * 5);
    S.press(S.remote, 'mute', pk);
    if (T < tMute) for (let j = 0; j < 3; j++) S.emo('💢', [h[0] + (j - 1) * 0.7, h[1] + 0.4, h[2]], T, Math.floor(T / 0.35) * 0.35 - j * 0.35, { dur: 1.0, size: 0.7, rise: 1.2, seed: j });
    else S.say('...', [h[0] + 0.8, h[1] + 1.4, h[2]], T, tMute + 0.05, { size: 1.6, dur: 9 });
  });

  // 12. "Best. Day. Ever.": feet up on the coffee table, popcorn, the cartoon on; Chloe in her armchair, arms
  //    crossed, mouthing silently, the mustache still on
  add(ls('p09') - 0.2, (T, t, u, S, C) => {
    R(S, T);
    S.setStache(1);
    cam(C, T, u, [MX, EYE_SIT - 0.2, MZ + 0.5], [MX - 0.1, EYE_SIT - 0.15, MZ + 0.3], [MX - 3.2, 2.2, MZ - 10], [MX - 3.6, 2.4, MZ - 10], 56, 0.015);
    S.fpSync(C);
    S.myLegs.visible = true; S.myLegs.position.set(MX, COUCH.seat + 0.15, MZ + 0.2); S.myLegs.rotation.set(-0.06, 0.05, 0);
    S.arm(S.armL, true, [-0.4, -1.05, 0.0], -0.1, -0.05, 0, 0.7); S.popcorn.visible = true;
    S.arm(S.armR, true, [0.42, -1.02, 0.0], -0.1, 0.12, 0, 0.75); S.remote.visible = true;
    const c = S.put(S.chloe, ARM.x - Math.sin(ARM.ry) * 0.55, ARM.z - Math.cos(ARM.ry) * 0.55, ARM.ry, { sit: true, armR: [-1.0, 0.4, 0.9], armL: [-1.0, -0.4, -0.9], head: [0, 0.25, 0] }, Math.sin(T * 14) > 0 ? 'grumpTalk' : 'annoyed', ARM.seat - 0.72);
    S.brush.visible = false;
    const h = S.headAt(c, 0.5, 0);
    S.say('...', [h[0] + 0.4, h[1] + 1.3, h[2]], T, ls('p09') - 0.2, { size: 1.4, dur: 9 });
    for (let j = 0; j < 3; j++) S.emo('😎', [MX - 1.2, EYE_SIT + 0.6, MZ - 3], T, w('p09', 2) - 0.1 + j * 0.15, { dur: 0.9, size: 0.6, rise: 1.0, seed: j });
  }, { chip: 'BEST. DAY. EVER. 🍿' });

  // ======================= THE OTHER REMOTE =======================
  // 13. "Until Chloe found the other remote.": close on her in the armchair: she shifts, feels under the cushion...
  //     and pulls out a PINK remote. Her eyes narrow
  add(ls('p10') - 0.15, (T, t, u, S, C) => {
    R(S, T);
    S.setStache(1);
    const tFind = w('p10', 4) - 0.1;
    const found = T >= tFind;
    const dig = clamp((T - w('p10', 1)) / 0.5) * (found ? 0 : 1);
    const c = S.put(S.chloe, ARM.x - Math.sin(ARM.ry) * 0.55, ARM.z - Math.cos(ARM.ry) * 0.55, ARM.ry, { sit: true, armR: found ? [-1.6, 0.2, 0.3] : [-0.3 - dig * 0.6, 0.3, 0.2 + Math.sin(T * 12) * 0.1 * dig], armL: [-1.0, -0.4, -0.9], lean: dig * 0.15, head: [0.15, found ? 0.25 : -0.2, 0] },
      found ? (T > tFind + 0.4 ? 'evil' : 'shock') : 'annoyed', ARM.seat - 0.72);
    S.pinkRemote.visible = found;
    if (found) { const p = S.hand(c, 'R'); S.glow(p, 1.4, 0.7 * Math.exp(-(T - tFind) * 2)); S.stars(p, T, tFind, { cnt: 10 }); }
    const h = S.headAt(c, 0.3, 0);
    cam(C, T, u, [MX - 4.2, EYE_SIT, MZ - 2.2], [MX - 4.6, EYE_SIT, MZ - 2.5], [h[0], h[1] - 0.9, h[2]], [h[0], h[1] - 0.6, h[2]], 34, 0.012);
    S.fpSync(C);
  });
  // 14. "Looking for this, little brother?": she stands up, steps toward me, the pink remote aimed at my face
  add(ls('c03') - 0.12, (T, t, u, S, C) => {
    R(S, T);
    S.setStache(1);
    const k = ease(clamp(t / 1.2));
    const x = lerp(ARM.x + 1.2, MX - 3.2, k), z = lerp(ARM.z + 2.2, MZ - 3.6, k);
    const c = S.put(S.chloe, x, z, face(x, z, MX, MZ), { walk: T * 7, walkAmp: 0.5 * (1 - k), armR: [-1.5, 0, -0.38], armL: [0.15, 0, -0.25], head: [0.1, 0, 0.1] }, talk(T, 'c03', 'smug', 'evilCalm'));
    S.pinkRemote.visible = true;
    const h = S.headAt(c, 0.5, 0);
    cam(C, T, 0, [MX - 0.1, EYE_SIT, MZ], null, [h[0], h[1] - 0.9, h[2]], null, 50, 0.02);
    S.fpSync(C);
    S.arm(S.armL, true, [-0.42, -1.05, 0.0], -0.2, -0.15, 0, 0.7); S.popcorn.visible = true;
    S.arm(S.armR, true, [0.42, -1.05, 0.0], -0.2, 0.12, 0, 0.7); S.remote.visible = true;
  });
  // 15. "Uh oh.": CLICK. The picture freezes (I'm paused); she isn't: she uncaps a marker and comes at the camera
  add(ls('p11') - 0.1, (T, t, u, S, C) => {
    R(S, T);
    S.setStache(1);
    const Tf = Math.min(T, tPink);     // MY clock stops
    const x0 = MX - 3.2, z0 = MZ - 3.6;
    const tCome = tPink + 0.9;
    const k = ease(clamp((T - tCome) / 1.2));
    const x = lerp(x0, MX - 0.7, k), z = lerp(z0, MZ - 2.3, k);
    const aim = T < tPink + 0.5;
    const c = S.put(S.chloe, x, z, face(x, z, MX, MZ), { walk: T * 7, walkAmp: 0.5 * (T > tCome && k < 1 ? 1 : 0), armR: aim ? [-1.5, 0, -0.38] : [-1.6 + k * 0.15, 0, -0.32], armL: [0.2, 0, -0.5], lean: k * 0.1, head: [0.05, 0, 0.1] },
      T < tPink + 0.3 ? 'smug' : 'evil');
    S.pinkRemote.visible = aim; S.markerC.visible = !aim;
    if (T >= tPink - 0.05 && T < tPink + 0.4) { const p = S.hand(c, 'R'); S.glow(p, 1.2, Math.exp(-(T - tPink) * 6)); }
    // the frozen camera: everything about my view stops at tPink
    cam(C, Tf, 0, [MX - 0.1, EYE_SIT, MZ], null, [x0 + 0.2, 3.6, z0], null, 50, 0.02);
    S.fpSync(C);
    S.arm(S.armL, true, [-0.42, -1.05, 0.0], -0.2, -0.15, 0, 0.7); S.popcorn.visible = true;
    S.arm(S.armR, true, [0.42, -1.05, 0.0], -0.2 + clamp((Tf - ls('p11')) / 0.2) * 0.25, 0.12, 0, 0.7); S.remote.visible = true;
  });
  return { shots };
}
