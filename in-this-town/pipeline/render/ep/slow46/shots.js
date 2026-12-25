// Shot list for "In This Town - The Slowest Kid in Town" (Part 46). Action/underdog with a big heart. Bright Roblox style,
// the camera always moving: wide for places, close on the hits, a face held on every big beat, a reaction after every reveal.
// Signature start: the town hall bell rings three times under "In this town" (the three-note bell sting in the mix).
// The clue in plain sight: Brad's left lace is untied in his first shots (and big at the trip). The last line ("Because in
// this town...") ends on the bell, framed as in the first shot, so the video loops.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeTown, SQ, BELL, HALL, BAKERY, DONUT, MAILBOX, HOME, START_X, FINISH_X, LANE, BALLOON, APPLES, DSTOP, DZ, DR, TRIP_X, BUS_Z, BELL_FLOOR } from './sets.js';

export const makers = { town: () => makeTown() };
export const captionStyle = { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.35,
  emoji: { faster: '⚡', whoosh: '💨', grandma: '👵', bus: '🚌', mailman: '📬', letters: '✉️', slowest: '🐢', race: '🏁', bell: '🔔', shoes: '👟',
    sneakers: '👟', balloon: '🎈', apples: '🍎', donut: '🍩', shoelace: '👟', tie: '🤝', six: '⏱️' } };
export const chipStyle = { y: 0.155 };
export const style = { roblox: true };

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s;
  const le = (id) => line(id).e;
  const w = (id, i) => line(id).words[i].s;
  const we = (id, i) => line(id).words[i].e;
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
  const wt = (id, word, n = 0) => { const ws = line(id).words; let k = -1; for (let i = 0; i < ws.length; i++) if (norm(ws[i].w) === word && n-- === 0) { k = i; break; } if (k < 0) throw new Error(`no word ${word} in ${id}`); return ws[k].s; };

  const cam = (C, T, u, a, b, la, lb, fov = 45, shake = 0.02, e = ease, roll = 0) => {
    const k = e(clamp(u));
    const p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    const s = shake;
    C.position.set(p[0] + noise1(T * 0.9, 1) * s, p[1] + noise1(T * 0.8, 2) * s, p[2] + noise1(T * 0.7, 3) * s);
    C.up.set(0, 1, 0);
    C.lookAt(l[0] + noise1(T * 0.6, 4) * s * 0.6, l[1] + noise1(T * 0.5, 5) * s * 0.6, l[2]);
    if (roll) C.rotateZ(roll);
    C.fov = fov; C.near = 0.2; C.far = 5000; C.updateProjectionMatrix();
  };
  const flashIn = (fx, t, d = 0.18, a = 0.8) => { if (t >= 0) fx.flash = Math.max(fx.flash || 0, a * (1 - clamp(t / d))); };
  const talk = (T, id, open = 'happy', closed = 'smile') => {
    const L = line(id); if (T < L.s || T > L.e) return closed;
    for (let i = 0; i < L.words.length; i++) { const s = L.words[i].s, e = we(id, i); if (T >= s && T < e) return (T - s) / Math.max(0.08, e - s) < 0.6 ? open : closed; }
    return closed;
  };
  const V = new THREE.Vector3();
  const headOf = (c) => { c.root.updateMatrixWorld(true); c.head.getWorldPosition(V); const k = c.root.scale.x; return [V.x, V.y + 0.6 * k, V.z]; };
  const faceCam = (C, T, u, c, { d0 = 6.6, d1 = 5.9, side = 0.25, dy = 0.2, ly = 0, ox = 0, fov = 40, shake = 0.005 } = {}) => {
    const h = headOf(c), a = c.root.rotation.y + side;
    const p = (d) => [h[0] + Math.sin(a) * d + ox, h[1] + dy, h[2] + Math.cos(a) * d];
    cam(C, T, u, p(d0), p(d1), [h[0] + ox, h[1] + ly, h[2]], null, fov, shake);
  };
  const cblink = (T, f, every = 3.1, ph = 0) => (((T + ph) % every) < 0.13 ? 'sleepSmile' : f);
  const shots = [];
  const add = (start, set, fx, run, extra = {}) => shots.push({ start, set, fx, run, ...extra });

  const DAY = { exposure: 1.02, bloom: [0.4, 0.5, 0.85], vignette: 0.2, sat: 1.16 };
  const RACE = { exposure: 1.03, bloom: [0.45, 0.5, 0.85], vignette: 0.24, sat: 1.2 };
  const TENSE = { exposure: 1.0, bloom: [0.4, 0.5, 0.85], vignette: 0.42, sat: 1.05 };
  const WARM = { exposure: 1.03, bloom: [0.5, 0.5, 0.82], vignette: 0.28, sat: 1.14 };
  const NIGHT = { exposure: 1.06, bloom: [0.5, 0.5, 0.8], vignette: 0.3, sat: 1.1 };
  const SUNSET = { exposure: 1.02, bloom: [0.55, 0.55, 0.8], vignette: 0.28, sat: 1.12 };

  // ---------- staging helpers ----------
  const town = (S, x, z, mood = 0, k = 1, front = false) => { S.reset(); S.setMood(mood); S.light(x, z, k, front); };
  const W_ = -Math.PI / 2, E_ = Math.PI / 2;   // facing west (down the race) / east
  const run = (T, rate = 13, amp = 1.0, x = {}) => ({ walk: T * rate, walkAmp: amp, lean: 0.24, ...x });
  const jog = (T, rate = 9, amp = 0.7, x = {}) => ({ walk: T * rate, walkAmp: amp, lean: 0.1, ...x });
  const walkP = (T, rate = 7, amp = 0.5, x = {}) => ({ walk: T * rate, walkAmp: amp, ...x });
  const hop = (T, rate = 13) => Math.abs(Math.sin(T * rate / 2)) * 0.35;   // a runner's bounce (root height)
  const runner = (S, c, x, z, T, f = 'determined', rate = 14, amp = 1.05, ry = W_, ph = 0) => S.put(c, x, z, ry, run(T + ph, rate, amp), f, hop(T + ph, rate));
  const sprint = (T) => run(T, 17, 1.25, { lean: 0.42, armL: [-1.4 * Math.sin(T * 17), 0, 0.15], armR: [1.4 * Math.sin(T * 17), 0, -0.15] });
  const count = (T, t0, t1, a, b) => Math.round(lerp(a, b, easeOut(clamp((T - t0) / (t1 - t0)))));
  const handW = (c, side = 'R', d = 2.1) => { c.root.updateMatrixWorld(true); const sh = side === 'R' ? c.shR : c.shL; V.set(0, -d, 0.25); sh.localToWorld(V); return [V.x, V.y, V.z]; };
  const footW = (c, side = 'L') => { c.root.updateMatrixWorld(true); const h = side === 'L' ? c.hipL : c.hipR; V.set(0, -1.75, 0.3); h.localToWorld(V); return [V.x, V.y, V.z]; };
  const midOf = (c) => { const h = headOf(c); return [h[0], h[1] * 0.55, h[2]]; };
  // a camera that rides along with a runner (offsets in world units from the runner's root)
  const ride = (C, T, u, c, o0, o1, l0, l1 = null, fov = 44, shake = 0.03) => { const p = c.root.position; cam(C, T, u, [p.x + o0[0], o0[1], p.z + o0[2]], [p.x + (o1 || o0)[0], (o1 || o0)[1], p.z + (o1 || o0)[2]], [p.x + l0[0], l0[1], p.z + l0[2]], l1 ? [p.x + l1[0], l1[1], p.z + l1[2]] : null, fov, shake); };
  const meZ = LANE[1];   // my lane
  // the pack: six runners, the mailman and Grandma, spread down the street ahead of x0 (spread: how far apart)
  const pack = (S, T, x0, spread = 5, o = {}) => {
    const rs = S.runners; const out = [];
    rs.forEach((c, i) => { if (o.skip && o.skip.includes(i)) return; const x = x0 - (i % 3) * spread - Math.floor(i / 3) * spread * 0.6; out.push(runner(S, c, x, LANE[(i + 1) % 4] + (i % 2 ? 0.4 : -0.3), T, i % 2 ? 'determined' : 'grin', 14 + (i % 3), 1.05, W_, i * 0.37)); });
    if (!o.noMail) runner(S, S.mailman, x0 - spread * 1.4, LANE[3], T, 'happy', 13, 1.0, W_, 0.5);
    if (!o.noGma) runner(S, S.gmRun, x0 - spread * 2.2, LANE[0], T, 'grin', 13, 0.9, W_, 0.9);
    return out;
  };
  // Brad running
  const bradRun = (S, x, z, T, f = 'smirk', rate = 15) => S.put(S.brad, x, z, W_, run(T, rate, 1.1, { lean: 0.3 }), f, hop(T, rate));
  // the finish crowd, cheering at the road
  const finCrowd = (S, T, mode = 'cheer', face = null, lean = 0) => { S.finCrowd.visible = true; S.finCrowd.update(T, { mode, face, look: [FINISH_X + 8, 0], lean }); };
  // the street crowd at the start
  const startPack = (S, T, mode = 'idle', face = null, go = -1) => {
    S.pack.visible = true;
    if (go < 0) S.pack.update(T, { mode, face, look: [START_X - 40, 0] });
    else S.pack.update(T, { mode: 'walk', walk: (p, TT) => [p.x - go * (12 + ((p.ph || 0) % 1) * 4), p.z, W_], face: face || 'determined' });
  };
  const bell3 = (S, T, t0 = 0.1, amp = 0.42) => { S.bell.rotation.z = Math.sin((T - t0) / 0.64 * Math.PI * 2) * amp * Math.exp(-Math.max(0, T - t0) * 0.6); };
  const BELL_CAM = (C, T, u) => cam(C, T, u, [BELL[0] + 2.4, 43.6, BELL[2] + 21], [BELL[0] + 1.4, 44.4, BELL[2] + 16.5], [BELL[0], 45.0, BELL[2]], null, 42, 0.02);
  // the donut: on the roof until t0, falls into the street, bounces, then rolls east to me; rolled = how far east (x)
  const donutAt = (S, x, rollAng = 0, y = DR, z = DZ, tipX = 0) => { const d = S.donut; d.position.set(x, y, z); d.rotation.set(tipX, 0, rollAng); };
  const HUDP = (icon, text, t0) => (T) => (T > t0 ? { icon, text, pop: T - t0 } : null);
  const faster = (n, t0) => HUDP('⚡', `FASTER +${n}`, t0);

  // ===== THE RULE =====
  // 1. "In this town,": the town hall bell rings three times (our signature start)
  add(0, 'town', DAY, (T, t, u, S, C, fx) => {
    town(S, SQ[0], -80, 0.35, 1.2);
    bell3(S, T); flashIn(fx, T - 0.1, 0.14, 0.25);
    BELL_CAM(C, T, u);
  }, { chip: 'IN THIS TOWN...' });
  // 2. "every time you help someone,": a kid picks up the little boy's cap and hands it back
  const t2 = wt('l01', 'every');
  add(t2 - 0.08, 'town', DAY, (T, t, u, S, C, fx) => {
    town(S, 4, 9, 0.1, 1.0);
    const g = clamp((T - t2 - 0.25) / 0.7);
    const r = S.put(S.runners[0], 6.2, 9.2, W_, { lean: 0.55 * Math.sin(Math.PI * g), armR: [-1.0 - 0.6 * Math.sin(Math.PI * g), 0, -0.1], armL: [-0.2, 0, 0.1] }, cblink(T, 'smile'));
    const k = S.put(S.kid, 3.2, 9.4, E_, { armR: [-1.3 * clamp((T - t2 - 0.9) / 0.3), 0, -0.1] }, T > t2 + 1.0 ? 'happy' : 'worried');
    void r; void k;
    cam(C, T, u, [2.0, 3.8, -2.5], [2.6, 3.4, -1.0], [4.6, 2.3, 9.2], null, 40, 0.01);
  });
  // 3. "you get a tiny bit faster. Forever.": WHOOSH, and he's gone down the street in a streak
  const t3 = wt('l01', 'faster');
  add(t3 - 0.42, 'town', RACE, (T, t, u, S, C, fx) => {
    town(S, -6, 6, 0.1, 1.0);
    const g = clamp((T - t3 + 0.1) / 1.2), x = 6.2 - easeIn(g) * 34;
    S.whoosh(6.2, 9.2, T - t3 + 0.25, 0.9);
    const r = runner(S, S.runners[0], x, lerp(9.2, 6.5, clamp(g * 2.5)), T, 'hugeGrin', 18, 1.25); S.streaks(midOf(r), 1, clamp(g * 2), T, 8);
    S.put(S.kid, 3.2, 9.4, W_, { armR: [-2.6, 0, 0.3 + Math.sin(T * 12) * 0.2] }, 'starry');
    const rz = r.root.position.z;
    cam(C, T, u, [2, 3.0, 0.5], [-6, 3.4, 1.0], [x + 2, 2.4, rz], [x, 2.4, rz], 44, 0.02);
  }, { chip: '1 GOOD DEED = FASTER ⚡' });

  // ===== GRANDMA AND THE BUS =====
  // 4. "My grandma has helped so many people, she's eighty,": Grandma jogging, close
  add(ls('l02') - 0.05, 'town', DAY, (T, t, u, S, C) => {
    town(S, -20, 9, 0.1, 1.0);
    const gm = S.put(S.gmRun, -16 - T * 3, 9.6, W_, jog(T, 10, 0.75), cblink(T, 'happy', 2.6), hop(T, 10) * 0.6);
    faceCam(C, T, u, gm, { d0: 6.8, d1: 5.6, side: -0.5, dy: 0.1, fov: 40, shake: 0.03 });
  }, { hud: HUDP('👵', 'AGE 80', wt('l02', "eighty")) });
  // 5. "and she jogs past the bus.": wide, the bus on the road, Grandma passes it on the sidewalk
  const t5 = wt('l02', 'and');
  add(t5 - 0.08, 'town', RACE, (T, t, u, S, C) => {
    town(S, -40, 6, 0.1, 1.2);
    const bx = -30 - (T - t5) * 9;
    S.busAt(bx, T);
    const gx = bx + 6 - (T - t5) * 13;
    const gm = runner(S, S.gmRun, gx, 9.8, T, 'grin', 13, 0.9); S.streaks(midOf(gm), 1, 0.55, T, 5, 1.2);
    cam(C, T, u, [-66, 4.6, 12.0], [-64, 4.4, 11.8], [-40, 3.2, 7.0], [-44, 3.2, 7.2], 46, 0.02);
  });
  // 6. gm0 "Morning, driver!": she waves to the driver in his window; his face
  add(ls('gm0') - 0.06, 'town', RACE, (T, t, u, S, C) => {
    town(S, -60, 6, 0.1, 1.0);
    const bx = -48 - (T - ls('gm0')) * 9;
    S.busAt(bx, T);
    S.driver.setFace(T > ls('gm0') + 0.35 ? 'shock' : 'neutral');
    const gx = bx - 9 - (T - ls('gm0')) * 6;
    const gm = runner(S, S.gmRun, gx, 9.8, T, talk(T, 'gm0', 'happy', 'grin'), 12, 0.8);
    gm.pose({ ...run(T, 12, 0.8), armR: [-2.8, 0, -0.5 - Math.sin(T * 14) * 0.3] });
    faceCam(C, T, u, gm, { d0: 9.5, d1: 8.4, side: -0.85, dy: 0.4, fov: 44, shake: 0.03 });
  });
  // 7. "The mailman has helped so many people, he brings your letters": the mailman, a streak along the sidewalk
  add(ls('l03') - 0.04, 'town', RACE, (T, t, u, S, C) => {
    town(S, -48, -10, 0.1, 1.0);
    const f = clamp((T - ls('l03')) / 2.2), mx = lerp(-22, -45.6, easeOut(f));
    const m = S.put(S.mailman, mx, -10.6, W_, f < 0.98 ? run(T, 18, 1.2) : {}, cblink(T, 'happy'), f < 0.98 ? hop(T, 18) : 0);
    S.streaks(midOf(m), 1, 1 - f * f, T, 7);
    S.put(S.lee, -49.2, -10.4, 0.4, {}, cblink(T, 'smile'));
    S.letter.visible = f > 0.85;
    cam(C, T, u, [-54, 3.8, 4.0], [-53.5, 3.6, 3.4], [Math.max(-47.4, mx + 1), 2.8, -10.2], null, 44, 0.02);
  }, { chip: 'THE MAILMAN 📬' });
  // 8. "before you've even written them!": he holds out her letter; le0 "But I haven't written it yet!"
  const t8 = wt('l03', 'before');
  add(t8 - 0.06, 'town', DAY, (T, t, u, S, C) => {
    town(S, -48, -10, 0.1, 1.0, true);
    const m = S.put(S.mailman, -45.6, -10.6, W_, { armR: [-1.45, 0, -0.1] }, cblink(T, 'grin'));
    S.letter.visible = true;
    const sh = T > ls('le0');
    const l = S.put(S.lee, -49.2, -10.4, E_, { armL: sh ? [-2.2, 0, 0.4] : [-0.2, 0, 0.1], armR: [-0.5, 0, -0.1] }, sh ? talk(T, 'le0', 'shock', 'gasp') : 'smile');
    if (T < ls('le0')) cam(C, T, u, [-41.5, 4.4, -6.0], [-42.0, 4.3, -6.4], [-48.5, 3.6, -10.4], null, 42, 0.008);
    else faceCam(C, T, clamp((T - ls('le0')) / 1.4), l, { d0: 6.2, d1: 5.4, side: 0.35, fov: 40 });
    void m;
  });

  // ===== ME =====
  // 9. "And me? I'm the slowest kid in this whole town.": my face; then Sir Shelly the tortoise overtakes me
  add(ls('l04') - 0.05, 'town', DAY, (T, t, u, S, C) => {
    town(S, 2, 9, 0.1, 1.0);
    const t9 = wt('l04', 'slowest');
    if (T < t9) {
      const me = S.put(S.me, 0, 9.6, W_, { armL: [-0.2, 0, 0.1], armR: [-0.2, 0, -0.1] }, cblink(T, 'neutral'));
      faceCam(C, T, u * 3, me, { d0: 6.0, d1: 5.4, side: 0.15, fov: 40 });
    } else {
      const k = T - t9;
      const me = S.put(S.me, 2 - k * 1.2, 9.4, W_, run(T, 9, 1.15, { lean: 0.35 }), 'nervous', hop(T, 9) * 0.5);
      const sh = S.shelly; sh.root.visible = true; sh.root.position.set(2.6 - k * 2.0, 0, 7.2); sh.root.rotation.set(0, W_, 0); sh.root.scale.setScalar(0.8); sh.pose({ walk: T * 6 }); sh.setFace('neutral');
      cam(C, T, clamp(k / 2.2), [me.root.position.x - 11, 3.2, 5.0], [me.root.position.x - 10, 3.0, 5.4], [me.root.position.x - 0.5, 2.2, 8.4], null, 42, 0.012);
    }
  }, { hud: HUDP('🐢', 'SLOWEST IN TOWN', wt('l04', 'slowest')) });
  // 10. "Every time somebody needs help, I run over as fast as I can,": the baker's hat blows off; I run for it, so slowly
  const t10 = ls('l05');
  add(t10 - 0.05, 'town', DAY, (T, t, u, S, C) => {
    town(S, -90, -6, 0.1, 1.0, true);
    const k = T - t10;
    S.put(S.baker, -95, -12.4, 0, { armL: [-2.6, 0, 0.3], armR: [-2.6, 0, -0.3] }, 'shock');
    const me = S.put(S.me, -78 - k * 2.2, -2, W_, run(T, 10, 1.2, { lean: 0.38 }), 'determined', hop(T, 10) * 0.5);
    S.bag.visible = true; S.bag.position.set(-92, 0, -5); S.bag.rotation.set(0, 0, 1.4);   // the baker dropped his bag in the road
    ride(C, T, u, me, [-5, 3.0, 6.5], [-4.5, 2.8, 6.0], [0, 2.6, 0], null, 44, 0.02);
  });
  // 11. "and somebody faster always gets there first.": WHOOSH: Grandma, a blur, picks it up before me
  const t11 = wt('l05', 'and');
  add(t11 - 0.06, 'town', RACE, (T, t, u, S, C) => {
    town(S, -90, -6, 0.1, 1.0, true);
    const k = T - t11, g = clamp(k / 0.5);
    const gmx = lerp(-70, -91.2, easeOut(g));
    const gm = S.put(S.gmRun, gmx, -4.6, W_, g < 1 ? run(T, 18, 1.2) : { lean: 0.5, armR: [-1.3, 0, -0.1] }, g < 1 ? 'grin' : 'happy', g < 1 ? hop(T, 18) : 0);
    S.streaks(midOf(gm), 1, 1 - g, T, 7);
    S.bag.visible = true;
    if (k < 0.5) { S.bag.position.set(-92, 0, -5); S.bag.rotation.set(0, 0, 1.4); } else { const hb = handW(gm, 'R'); S.bag.position.set(hb[0], hb[1] - 1.5, hb[2]); S.bag.rotation.set(0, 0, 0); }
    const me = S.put(S.me, -84.5, -2.2, W_, k < 0.9 ? run(T, 10, 1.1, { lean: 0.3 }) : { armL: [-0.3, 0, 0.2], armR: [-0.3, 0, -0.2] }, k < 0.75 ? 'determined' : 'shock');
    S.put(S.baker, -95, -12.4, 0, {}, k > 0.6 ? 'happy' : 'shock');
    if (k < 1.0) cam(C, T, u, [-101, 3.6, 2.0], [-100, 3.4, 1.5], [-88, 2.4, -3.4], null, 44, 0.02);
    else faceCam(C, T, clamp((k - 1) / 1.2), me, { d0: 6.0, d1: 5.2, side: -0.35, fov: 40 });
  });
  // 12. "So I never get to help anyone. And I never get any faster.": me alone on the curb
  add(ls('l06') - 0.05, 'town', TENSE, (T, t, u, S, C) => {
    town(S, -40, 8, 0.15, 1.0);
    const me = S.put(S.me, -40, 7.6, Math.PI, { sit: true, armL: [-0.9, 0, 0.35], armR: [-0.9, 0, -0.35], head: [0.25, 0, 0] }, cblink(T, 'teary', 3.4), 0.25 - 1.18 * S.me.o.scale + 0.25);
    cam(C, T, u, [-40, 3.0, -2.0], [-40, 3.0, 0.2], [-40, 2.2, 7.6], null, 38, 0.006);
    void me;
  });

  // ===== THE TOWN DASH =====
  // 13. "Once a year, the whole town has a race. The Town Dash.": the start, flags, the whole pack
  add(ls('l07') - 0.05, 'town', RACE, (T, t, u, S, C) => {
    town(S, START_X - 10, 0, 0.1, 1.4);
    S.bibs(true);
    startPack(S, T, 'cheer');
    S.put(S.brad, START_X + 1.2, LANE[2], W_, {}, 'smirk'); S.put(S.me, START_X + 1.2, meZ, W_, {}, 'nervous');
    S.put(S.ortiz, START_X - 3, 9.6, -2.4, { armR: [-1.3, 0, -0.2] }, 'happy', 1.6); S.meggy46.visible = true;
    finCrowd(S, T);
    cam(C, T, u, [START_X - 34, 18, 12], [START_X - 26, 14, 10], [START_X, 3, 0], null, 48, 0.02);
  }, { chip: 'THE TOWN DASH 🏁' });
  // 14. "And the winner gets to ring the town bell.": the finish arch, the bell tower behind it
  const t14 = wt('l07', 'and');
  add(t14 - 0.06, 'town', DAY, (T, t, u, S, C) => {
    town(S, FINISH_X - 8, -30, 0.1, 1.4);
    finCrowd(S, T, 'idle');
    bell3(S, T, wt('l07', 'bell'), 0.2);
    cam(C, T, u, [FINISH_X + 22, 8, 4], [FINISH_X + 17, 10, 2.5], [FINISH_X - 6, 14, -40], [BELL[0], 40, BELL[2]], 46, 0.02);
  }, { hud: HUDP('🔔', 'WINNER RINGS THE BELL', wt('l07', 'ring')) });
  // 15. "Brad has won it five years in a row.": Brad, close, smug
  add(ls('l08') - 0.05, 'town', RACE, (T, t, u, S, C) => {
    town(S, START_X, 0, 0.1, 1.2, true);
    S.bibs(true); startPack(S, T, 'idle');
    const b = S.put(S.brad, START_X + 1.2, LANE[2], W_ + 0.35, { armL: [-0.3, 0, 0.5], armR: [-0.3, 0, -0.5] }, cblink(T, 'smug', 2.9));
    faceCam(C, T, u, b, { d0: 6.8, d1: 5.8, side: 0.1, fov: 40 });
  }, { hud: (T) => (T > wt('l08', 'five') ? { icon: '🏆', text: `${count(T, wt('l08', 'five'), wt('l08', 'five') + 0.8, 1, 5)} IN A ROW`, pop: T - wt('l08', 'five') } : null) });
  // 16. "He's never helped anybody.": the mailman drops his letters; Brad steps right over them
  const t16 = wt('l08', "he's");
  add(t16 - 0.06, 'town', DAY, (T, t, u, S, C) => {
    town(S, 80, 8, 0.1, 1.0);
    const k = T - t16;
    S.put(S.kid, 80, 9.8, -2.2, { sit: true, armL: [-0.5, 0, 0.4], armR: [-1.2, 0, -0.3] }, 'cry', 0.25 - 1.18 * S.kid.o.scale);
    S.put(S.brad, 86 - k * 2.6, 8.0, W_, walkP(T, 7, 0.5), 'smug');
    cam(C, T, u, [71, 3.4, 2.5], [71.5, 3.2, 3.0], [81.5, 2.0, 8.8], null, 42, 0.01);
  });
  // 17. "He just has really, really expensive shoes.": his gold sneakers, low and close (the lace is undone: the clue)
  const t17 = wt('l08', 'just');
  add(t17 - 0.06, 'town', RACE, (T, t, u, S, C) => {
    town(S, START_X, 0, 0.1, 1.0, true);
    S.bibs(true);
    const b = S.put(S.brad, START_X + 1.2, LANE[2], W_, { legL: [0, 0, 0.06], legR: [0, 0, -0.06] }, 'smug');
    S.burst2([START_X + 0.4, 0.6, LANE[2] + 0.6], 0.8, 0.45 + 0.3 * Math.sin(T * 7), T * 2);
    const f = footW(b, 'L');
    cam(C, T, u, [f[0] - 9.6, 2.4, f[2] + 6.4], [f[0] - 8.2, 2.0, f[2] + 5.4], [f[0] + 0.6, 1.3, f[2] - 0.9], null, 36, 0.006);
  }, { hud: HUDP('👟', 'GOLD SNEAKERS', wt('l08', 'expensive')) });
  // 18. b0 "Gold sneakers, slowpoke. Try to keep up.": Brad leans in at the line; me beside him
  add(ls('b0') - 0.05, 'town', RACE, (T, t, u, S, C) => {
    town(S, START_X, 0, 0.1, 1.0, true);
    S.bibs(true); startPack(S, T, 'idle');
    const b = S.put(S.brad, START_X + 1.2, LANE[2], W_ - 0.9, { lean: 0.15, armR: T < wt('b0', 'try') ? [-1.2, 0, -0.25] : [-0.2, 0, -0.1] }, talk(T, 'b0', 'smirk', 'smug'));
    const me = S.put(S.me, START_X + 1.2, meZ, W_ + 0.5, {}, T > wt('b0', 'slowpoke') + 0.2 ? 'worried' : 'neutral');
    if (T < wt('b0', 'try')) faceCam(C, T, u * 1.6, b, { d0: 7.2, d1: 6.4, side: 0.55, fov: 42 });
    else cam(C, T, clamp((T - wt('b0', 'try')) / 1.2), [START_X - 11, 3.0, LANE[2] + 4.5], [START_X - 10, 2.6, LANE[2] + 4.0], [START_X + 1, 1.8, (LANE[1] + LANE[2]) / 2], null, 42, 0.008);
    void me;
  });
  // 19. o0 "On your marks! Get set!": Mr. Ortiz on his box with the megaphone
  add(ls('o0') - 0.05, 'town', RACE, (T, t, u, S, C) => {
    town(S, START_X - 3, 9.6, 0.1, 1.0);
    S.meggy46.visible = true;
    const o = S.put(S.ortiz, START_X - 3, 9.6, -2.3, { armR: [-1.45, 0, -0.15], armL: T > wt('o0', 'get') ? [-2.9, 0, 0.3] : [-0.2, 0, 0.1] }, talk(T, 'o0', 'yell', 'serious'), 1.6);
    faceCam(C, T, u, o, { d0: 8.5, d1: 7.4, side: -0.25, dy: 0.0, fov: 42 });
  });
  // 20. "Go!": everybody bolts, low and wide; dust; me left at the line
  const tGo = wt('o0', 'go');
  add(tGo - 0.05, 'town', RACE, (T, t, u, S, C, fx) => {
    town(S, START_X - 10, 0, 0.1, 1.2);
    S.bibs(true);
    const k = Math.max(0, T - tGo);
    startPack(S, T, 'idle', 'determined', k);
    const bx = START_X + 1.2 - easeIn(clamp(k / 0.4)) * k * 18;
    const b = bradRun(S, bx, LANE[2], T, 'smirk', 17); S.streaks(midOf(b), 1, clamp(k * 2), T, 7);
    S.dustAt(START_X + 4, 0, k * 1.4, 0.5);
    const me = S.put(S.me, START_X + 1.2 - k * 3.2, meZ, W_, k > 0.15 ? run(T, 9, 1.1, { lean: 0.35 }) : {}, k > 0.2 ? 'panic' : 'shock', k > 0.15 ? hop(T, 9) * 0.5 : 0);
    flashIn(fx, T - tGo, 0.12, 0.25);
    cam(C, T, u, [START_X - 16, 2.6, -1.0], [START_X - 15, 2.4, -0.8], [START_X + 2, 2.4, 0], null, 50, 0.05);
    void me;
  });
  // 21. "...shot off like rockets.": the pack streaks away down Main Street (from behind me)
  add(wt('l09', 'off') - 0.03, 'town', RACE, (T, t, u, S, C) => {
    town(S, START_X - 30, 0, 0.1, 1.4);
    S.bibs(true);
    const k = T - ls('l09') + 0.4;
    pack(S, T, START_X - 10 - k * 15, 4.5);
    const b = bradRun(S, START_X - 16 - k * 16, LANE[2], T, 'smirk', 17); S.streaks(midOf(b), 1, 0.9, T, 7);
    const me = S.put(S.me, START_X - 3 - k * 3, meZ, W_, run(T, 9, 1.1, { lean: 0.35 }), 'panic', hop(T, 9) * 0.5);
    ride(C, T, u, me, [8, 4.6, 3.2], [7, 4.3, 2.8], [-14, 2.4, 0], null, 48, 0.03);
  });
  // 22. "And me? Last. Like always.": my face, puffing, alone in the road
  add(wt('l09', 'and') - 0.05, 'town', RACE, (T, t, u, S, C) => {
    town(S, START_X - 12, 0, 0.1, 1.0);
    S.bibs(true);
    const me = S.put(S.me, START_X - 6 - (T - ls('l09')) * 3, meZ, W_, run(T, 9, 1.1, { lean: 0.35 }), cblink(T, 'tired', 2.2), hop(T, 9) * 0.5);
    S.dustAt(START_X - 10, 0, 1.2 + (T - ls('l09')) * 0.4);
    faceCam(C, T, u, me, { d0: 6.4, d1: 5.6, side: 0.3, fov: 40, shake: 0.03 });
  }, { hud: HUDP('🐢', 'LAST PLACE', wt('l09', 'last')) });
  // 23. "But then I noticed something.": my face changes; I look round
  add(ls('l10') - 0.05, 'town', RACE, (T, t, u, S, C) => {
    town(S, 20, 4, 0.1, 1.0);
    S.bibs(true);
    const me = S.put(S.me, 22 - (T - ls('l10')) * 2, meZ, W_ + 0.5 * ease((T - ls('l10') - 0.6) / 0.6), jog(T, 8, 0.6), T > ls('l10') + 0.7 ? 'gasp' : 'tired', hop(T, 8) * 0.3);
    faceCam(C, T, u, me, { d0: 6.0, d1: 5.0, side: -0.2, fov: 40, shake: 0.02 });
  });
  // 24. "Everybody was so busy racing, nobody was helping anybody.": the pack thunders past the little kid with his balloon
  const t24 = wt('l10', 'everybody');
  add(t24 - 0.06, 'town', RACE, (T, t, u, S, C) => {
    town(S, BALLOON[0], 6, 0.1, 1.2);
    S.bibs(true);
    const k = T - t24;
    pack(S, T, BALLOON[0] + 18 - k * 14, 4.2);
    S.put(S.kid, BALLOON[0], BALLOON[1], -1.3, { armR: [-2.4, 0, -0.1] }, 'worried');
    const h = handW(S.kid, 'R'); S.balloonAt([h[0] + 0.3, h[1] + 4.1, h[2]], h);
    cam(C, T, u, [BALLOON[0] - 12, 3.0, 11.0], [BALLOON[0] - 11, 2.8, 11.0], [BALLOON[0] + 4, 2.4, 6.0], null, 46, 0.02);
  });

  // ===== GOOD DEED 1: THE BALLOON =====
  // 25. "A little kid's balloon flew away.": it slips out of his hand and floats up; he cries
  add(ls('l11') - 0.05, 'town', DAY, (T, t, u, S, C) => {
    town(S, BALLOON[0], 9, 0.1, 1.0);
    const k = Math.max(0, T - ls('l11') - 0.5);
    S.put(S.kid, BALLOON[0], BALLOON[1], -1.25, { armR: [-2.4 - k * 0.2, 0, -0.1] }, k > 0.3 ? 'cry' : 'shock');
    const h = handW(S.kid, 'R'), by = h[1] + 4.1 + easeIn(clamp(k / 1.4)) * 6;
    S.balloonAt([h[0] + 0.3 + k * 0.8, by, h[2] - k * 0.4], k > 0 ? null : h);
    cam(C, T, u, [BALLOON[0] - 7, 3.2, BALLOON[1] + 2.0], [BALLOON[0] - 6.5, 4.6, BALLOON[1] + 1.8], [BALLOON[0], 4.2, BALLOON[1]], [BALLOON[0] + 0.6, 7.5, BALLOON[1]], 42, 0.01);
  });
  // 26. "So I jumped, and I caught it.": a big jump, slow, the string in my hand
  const t26 = wt('l11', 'so');
  add(t26 - 0.06, 'town', RACE, (T, t, u, S, C, fx) => {
    town(S, BALLOON[0], 6, 0.1, 1.0);
    S.bibs(true);
    const k = T - t26, j = clamp((k - 0.15) / 1.2), y = Math.sin(Math.PI * j) * 6.5;
    const mx = BALLOON[0] + 4 - j * 3.2;
    const me = S.put(S.me, mx, 6.2, W_ - 0.6, { armR: [-3.0, 0, 0.1], armL: [-0.6, 0, 0.6], legL: [-0.6 * Math.sin(Math.PI * j), 0, 0], legR: [0.4 * Math.sin(Math.PI * j), 0, 0] }, j > 0.55 ? 'hugeGrin' : 'determined', y);
    const h = handW(me, 'R');
    const caught = j > 0.5;
    const free = [BALLOON[0] + 2.2, 11.2 + k * 0.6, BALLOON[1] - 1.6];
    if (caught) S.balloonAt([h[0] + 0.2, h[1] + 4.0, h[2]], h); else S.balloonAt(free, null);
    if (caught && k < 1.1) S.burst([h[0], h[1], h[2]], 2.6, 1 - (j - 0.5) * 2, k * 3);
    cam(C, T, u, [mx - 2, 2.2, -1.0], [mx - 3, 3.6, -1.2], [mx, 4.8, 6.4], [mx - 1, 7.0, 6.2], 46, 0.02);
    void fx;
  });
  // 27. k0 "Thank you!": the kid, his balloon back
  add(ls('k0') - 0.05, 'town', DAY, (T, t, u, S, C) => {
    town(S, BALLOON[0], 9, 0.1, 1.0, true);
    const kd = S.put(S.kid, BALLOON[0], BALLOON[1], Math.PI + 0.3, { armR: [-2.4, 0, -0.1], armL: [-2.2, 0, 0.5] }, talk(T, 'k0', 'happy', 'starry'));
    const h = handW(kd, 'R'); S.balloonAt([h[0] + 0.3, h[1] + 4.1, h[2]], h);
    S.bibs(true); S.put(S.me, BALLOON[0] - 2.4, BALLOON[1] - 1.0, 1.17, {}, 'smile');
    faceCam(C, T, u, kd, { d0: 5.2, d1: 4.4, side: 0.15, dy: 0.5, ly: -0.2, fov: 40 });
  });
  // 28. "And whoosh! I got a tiny bit faster.": the whoosh at my feet; my sneakers glow; I'm off
  const tW1 = wt('l12', 'whoosh');
  add(ls('l12') - 0.05, 'town', RACE, (T, t, u, S, C, fx) => {
    town(S, BALLOON[0] - 8, 4, 0.1, 1.0);
    S.bibs(true);
    const k = T - tW1, g = clamp(k / 1.6);
    const mx = BALLOON[0] + 0.6 - (k > 0 ? easeIn(g) * 24 : 0);
    const me = k > 0 ? runner(S, S.me, mx, 6.2, T, 'hugeGrin', 15, 1.15) : S.put(S.me, mx, 6.2, W_, { lean: -0.1 }, 'gasp');
    S.whoosh(BALLOON[0] + 0.6, 6.2, k); S.glowShoes(k > 0 ? 0.35 : 0); S.streaks(midOf(me), 1, clamp(g * 1.6) * 0.6, T, 6);
    flashIn(fx, k, 0.15, 0.3);
    cam(C, T, u, [BALLOON[0] - 6, 2.2, 0.5], [BALLOON[0] - 12, 2.6, 1.0], [BALLOON[0], 1.6, 6.2], [mx, 2.4, 6.2], 44, 0.03);
  }, { hud: faster(1, tW1) });

  // ===== GOOD DEED 2: THE APPLES =====
  // 29. "Mrs. Lee dropped all her apples.": the bag splits; apples bounce across the road; runners hop over them
  const LEE_P = [APPLES[0] + 4, APPLES[1]];
  const appleSpot = (i) => [LEE_P[0] - 3 + (i % 4) * 2.1 + ((i * 7) % 3) * 0.4, -7 + Math.floor(i / 4) * 2.6 + ((i * 5) % 3) * 0.5];
  add(ls('l13') - 0.05, 'town', RACE, (T, t, u, S, C) => {
    town(S, LEE_P[0], -4, 0.1, 1.2);
    S.bibs(true);
    const k = T - ls('l13');
    S.put(S.lee, LEE_P[0], LEE_P[1], 0.3, { armL: [-2.4, 0, 0.5], armR: [-2.4, 0, -0.5] }, k > 0.2 ? 'shock' : 'smile');
    S.apples.forEach((a, i) => { const [ax, az] = appleSpot(i), f = clamp((k - i * 0.04) / 1.1); a.visible = true;
      a.position.set(lerp(LEE_P[0], ax, f), 0.32 + Math.abs(Math.sin(f * Math.PI * 2.5)) * 2.2 * (1 - f), lerp(LEE_P[1] + 1, az, f)); a.rotation.set(f * 9, i, f * 6); });
    S.bag.visible = true; S.bag.position.set(LEE_P[0] + 0.6, 0, LEE_P[1] + 1.4); S.bag.rotation.set(0, 0, 1.5);
    cam(C, T, u, [LEE_P[0] + 9, 4.0, -5.0], [LEE_P[0] + 8, 3.8, -5.5], [LEE_P[0], 1.5, -7.5], null, 44, 0.02);
  });
  // 30. "I picked up every single one.": a blur of arms; the bag fills up
  const t30 = wt('l13', 'i');
  add(t30 - 0.06, 'town', RACE, (T, t, u, S, C) => {
    town(S, LEE_P[0], -4, 0.1, 1.0);
    S.bibs(true);
    const k = T - t30, n = Math.min(12, Math.floor(k / 0.13));
    S.apples.forEach((a, i) => { const [ax, az] = appleSpot(i); a.visible = i >= n; a.position.set(ax, 0.32, az); a.rotation.set(0, i, 0); });
    const fi = Math.min(11, k / 0.13), a0 = appleSpot(Math.min(11, Math.floor(fi))), a1 = appleSpot(Math.min(11, Math.floor(fi) + 1)), fr = fi - Math.floor(fi);
    const tgt = [lerp(a0[0], a1[0], fr), lerp(a0[1], a1[1], fr)];
    const me = S.put(S.me, tgt[0] + 0.9, tgt[1] + 0.9, W_ + 0.8, { lean: 0.75, armL: [-1.2 + Math.sin(T * 40) * 0.6, 0, 0.3], armR: [-1.2 - Math.sin(T * 40) * 0.6, 0, -0.3] }, 'determined');
    S.streaks(midOf(me), 1, 0.35, T, 2.5, 0.8);
    S.bag.visible = true; S.bag.position.set(LEE_P[0] - 0.4, 0, LEE_P[1] + 2.2); S.bag.rotation.set(0, 0, 0);
    S.put(S.lee, LEE_P[0], LEE_P[1], 0.3, { armL: [-0.6, 0, 0.3], armR: [-0.6, 0, -0.3] }, 'gasp');
    const lx = (tgt[0] + LEE_P[0]) / 2;
    cam(C, T, u, [lx + 1.5, 7.5, 6.5], [lx + 1.0, 7.0, 5.8], [lx, 1.2, -4.5], null, 46, 0.015);
  }, { hud: (T) => (T > t30 ? { icon: '🍎', text: `${Math.min(12, Math.floor((T - t30) / 0.13))} / 12`, pop: T - t30 } : null) });
  // 31. "Whoosh! Faster!": Mrs. Lee hugs her bag; the whoosh; I blast off
  const tW2 = wt('l13', 'whoosh');
  add(tW2 - 0.12, 'town', RACE, (T, t, u, S, C, fx) => {
    town(S, LEE_P[0] - 10, -2, 0.1, 1.0);
    S.bibs(true);
    const k = T - tW2, g = clamp(k / 1.3);
    S.put(S.lee, LEE_P[0], LEE_P[1], 0.3, { armL: [-1.1, 0, 0.6], armR: [-1.1, 0, -0.6] }, 'gladCry');
    S.leeBag.visible = false; S.bag.visible = true; S.bag.position.set(LEE_P[0], 2.0, LEE_P[1] + 1.1); S.bag.rotation.set(0, 0, 0);
    const mx = LEE_P[0] - 1.5 - (k > 0 ? easeIn(g) * 30 : 0);
    const me = k > 0 ? runner(S, S.me, mx, -3.2, T, 'hugeGrin', 16, 1.2) : S.put(S.me, mx, -3.2, W_, {}, 'happy');
    S.whoosh(LEE_P[0] - 1.5, -3.2, k, 1.1); S.glowShoes(k > 0 ? 0.55 : 0.35); S.streaks(midOf(me), 1, clamp(g * 1.6) * 0.8, T, 7);
    flashIn(fx, k, 0.15, 0.35);
    cam(C, T, u, [LEE_P[0] + 3, 3.0, 9], [LEE_P[0] - 6, 3.0, 8], [LEE_P[0] - 2, 2.2, -3], [mx, 2.4, -3.2], 46, 0.03);
  }, { hud: faster(2, tW2) });

  // ===== GOOD DEED 3: THE DONUT =====
  // the donut: tips off the roof at t0, lands in the street at t0+0.9, bounces, then rolls east toward me
  const tD = ls('l14') + 0.55;
  const donutPhase = (S, T) => {
    const k = T - tD;
    if (k < 0) { donutAt(S, DONUT[0], 0, DONUT[1], DONUT[2], 0); return; }
    if (k < 0.9) { const f = k / 0.9; donutAt(S, DONUT[0], -f * 0.6, lerp(DONUT[1], DR, f * f) + Math.sin(Math.PI * f) * 3, lerp(DONUT[2], DZ, f), f * 0.25); return; }
    const k2 = k - 0.9, bounce = Math.abs(Math.sin(k2 * 5)) * 2.2 * Math.exp(-k2 * 3);
    const x = DONUT[0] + Math.min(k2 * 9, DSTOP - 8.1 - DONUT[0]);
    donutAt(S, x, -(x - DONUT[0]) / DR - 0.54, DR + bounce, DZ, Math.max(0, 0.25 - k2 * 0.5));
  };
  // 32. "Then the giant donut rolled off the bakery roof!": it tips, falls, hits the street
  add(ls('l14') - 0.05, 'town', RACE, (T, t, u, S, C, fx) => {
    town(S, BAKERY[0], -8, 0.1, 1.2, true);
    donutPhase(S, T);
    S.put(S.baker, BAKERY[0] + 4, -12.0, 0.25, { armL: [-2.6, 0, 0.3], armR: [-2.6, 0, -0.3] }, T > tD + 0.3 ? 'shock' : 'happy');
    const k = T - tD - 0.9; if (k > 0) S.dustAt(S.donut.position.x, DZ + 2, k * 2.0, 0.7);
    if (k > 0 && k < 0.2) fx.flash = Math.max(fx.flash || 0, 0.2);
    cam(C, T, u, [BAKERY[0] + 30, 10, 3], [BAKERY[0] + 26, 8, 2], [BAKERY[0] + 2, 16, -20], [BAKERY[0] + 4, 7, -4], 50, 0.03);
  }, { hud: HUDP('🍩', 'GIANT DONUT', tD + 0.2) });
  // 33. bk0 "My donut!": the baker in his doorway
  add(ls('bk0') - 0.05, 'town', DAY, (T, t, u, S, C) => {
    town(S, BAKERY[0], -10, 0.1, 1.0, true);
    donutPhase(S, T);
    const b = S.put(S.baker, BAKERY[0] + 4, -12.0, 0.25, { armL: [-2.8, 0, 0.6], armR: [-2.8, 0, -0.6] }, talk(T, 'bk0', 'scream', 'panic'));
    faceCam(C, T, u, b, { d0: 6.6, d1: 5.6, side: 0.4, fov: 40, shake: 0.02 });
  });
  // 34. "I stopped it with both hands.": the donut rolling at me; I plant my feet; it stops
  add(ls('l15') - 0.05, 'town', RACE, (T, t, u, S, C, fx) => {
    town(S, DSTOP - 6, -2, 0.1, 1.2);
    S.bibs(true);
    donutPhase(S, T);
    const dx = S.donut.position.x, touching = dx >= DSTOP - 8.1 - 0.05;
    const mx = touching ? DSTOP : Math.min(DSTOP + 6 - (T - ls('l15')) * 6, DSTOP + 4);
    const me = S.put(S.me, touching ? DSTOP - 0.1 + Math.sin(T * 30) * 0.05 : mx, DZ, W_, touching ? { lean: 0.5, armL: [-1.55, 0, 0.25], armR: [-1.55, 0, -0.25], legL: [-0.5, 0, 0], legR: [0.45, 0, 0] } : run(T, 14, 1.1), touching ? 'determined' : 'gasp', touching ? 0 : hop(T, 14));
    cam(C, T, u, [DSTOP + 9, 3.5, 12], [DSTOP + 6, 3.0, 10], [DSTOP - 3, 3.6, DZ], null, 46, touching ? 0.06 : 0.03);
    void me; void fx;
  });
  // 35. "Whoosh! Way faster!": the donut sits still; a bigger whoosh; I'm gone
  const tW3 = wt('l15', 'whoosh');
  add(tW3 - 0.1, 'town', RACE, (T, t, u, S, C, fx) => {
    town(S, DSTOP - 14, -2, 0.1, 1.2);
    S.bibs(true);
    donutAt(S, DSTOP - 8.1, -(DSTOP - 8.1 - DONUT[0]) / DR - 0.54, DR, DZ, 0);
    const k = T - tW3, g = clamp(k / 1.2);
    const mx = DSTOP - 0.6 - (k > 0 ? easeIn(g) * 46 : 0);
    const me = k > 0 ? runner(S, S.me, mx, DZ + 4.5 * g, T, 'hugeGrin', 17, 1.25) : S.put(S.me, DSTOP - 0.6, DZ + 1.5, W_ + 0.9, {}, 'proud');
    S.whoosh(DSTOP - 0.6, DZ + 1.5, k, 1.35); S.glowShoes(k > 0 ? 0.8 : 0.55); S.streaks(midOf(me), 1, clamp(g * 1.6), T, 9);
    flashIn(fx, k, 0.15, 0.4);
    cam(C, T, u, [DSTOP - 4, 2.6, 13.2], [DSTOP - 16, 3.0, 13.0], [DSTOP - 2, 2.4, DZ], [mx, 2.4, DZ + 3], 48, 0.04);
  }, { hud: faster(3, tW3) });

  // ===== I PASSED EVERYONE =====
  // 36. "I passed the bus.": riding alongside me, the bus falls behind
  const tP1 = ls('l16');
  add(tP1 - 0.05, 'town', RACE, (T, t, u, S, C) => {
    town(S, -100, 2, 0.1, 1.4);
    S.bibs(true);
    const k = T - tP1, mx = -96 - k * 26;
    S.busAt(-96 - 4 - k * 14, T); S.driver.setFace('shock');
    const me = runner(S, S.me, mx, 0.4, T, 'hugeGrin', 19, 1.3); S.glowShoes(0.85); S.streaks(midOf(me), 1, 1, T, 9);
    ride(C, T, u, me, [-5, 3.4, -9], [-5.5, 3.2, -8.5], [2, 2.6, 2], null, 50, 0.05);
  });
  // 37. "I passed the mailman.": a quick pass, low on the road
  const tP2 = wt('l16', 'i', 1);
  add(tP2 - 0.05, 'town', RACE, (T, t, u, S, C) => {
    town(S, -112, 0, 0.1, 1.2);
    S.bibs(true);
    const k = T - tP2, mx = -104 - k * 26;
    runner(S, S.mailman, -110 - k * 11, LANE[2], T, 'shock', 14);
    const me = runner(S, S.me, mx, LANE[1] + 0.4, T, 'hugeGrin', 19, 1.3); S.glowShoes(0.85); S.streaks(midOf(me), 1, 1, T, 9);
    cam(C, T, u, [-118, 1.4, -6], [-118.5, 1.5, -6.5], [-108, 2.0, 0.5], [-122, 2.6, 0.5], 50, 0.05);
  });
  // 38. "I passed Grandma!": side by side, then I'm ahead
  const tP3 = wt('l16', 'i', 2);
  add(tP3 - 0.05, 'town', RACE, (T, t, u, S, C) => {
    town(S, -116, 0, 0.1, 1.2);
    S.bibs(true);
    const k = T - tP3;
    const gm = runner(S, S.gmRun, -116 - k * 12, LANE[0] + 0.4, T, 'shock', 14, 1.0);
    const me = runner(S, S.me, -115 - k * 17, LANE[1] - 0.2, T, 'laugh', 19, 1.3); S.glowShoes(0.85); S.streaks(midOf(me), 1, 0.9, T, 7);
    ride(C, T, u, gm, [-7, 3.0, -5.0], [-8, 3.0, -5.2], [0, 3.0, 1.5], null, 44, 0.04);
    void me;
  });
  // 39. gm1 "That's my boy!": Grandma cheering as she runs
  add(ls('gm1') - 0.05, 'town', RACE, (T, t, u, S, C) => {
    town(S, -120, 0, 0.1, 1.0);
    S.bibs(true);
    const k = T - ls('gm1');
    const gm = S.put(S.gmRun, -119 - k * 10, LANE[0] + 0.4, W_, { ...run(T, 13, 0.9), armL: [-2.9, 0, 0.4], armR: [-2.9, 0, -0.4] }, talk(T, 'gm1', 'yell', 'proud'), hop(T, 13));
    faceCam(C, T, u, gm, { d0: 6.2, d1: 5.6, side: 0.35, fov: 40, shake: 0.035 });
  });
  // 40. "Until there was only Brad.": behind me, Brad just ahead, the finish arch beyond
  add(ls('l17') - 0.05, 'town', RACE, (T, t, u, S, C) => {
    town(S, FINISH_X + 10, 0, 0.1, 1.4);
    S.bibs(true);
    const k = T - ls('l17');
    const b = bradRun(S, -112 - k * 6, LANE[2], T, 'smirk', 16);
    const me = runner(S, S.me, -104 - k * 7, LANE[1], T, 'determined', 18, 1.25); S.glowShoes(0.85); S.streaks(midOf(me), 1, 0.7, T, 6);
    finCrowd(S, T);
    ride(C, T, u, me, [8, 4.4, 2.5], [7, 4.2, 2.2], [-18, 4.0, 0.5], null, 44, 0.04);
    void b;
  });
  // 41. "And the finish line.": the arch, the tape, the crowd going wild (low, from the road)
  const t41 = wt('l17', 'and');
  add(t41 - 0.06, 'town', RACE, (T, t, u, S, C) => {
    town(S, FINISH_X, 0, 0.1, 1.4);
    finCrowd(S, T, 'cheer');
    cam(C, T, u, [FINISH_X + 16, 2.2, -5], [FINISH_X + 12, 2.4, -4.5], [FINISH_X, 7, 2], [FINISH_X, 9, 2], 50, 0.02);
  }, { chip: 'THE FINISH 🏁' });

  // ===== THE SHOELACE =====
  // Brad's trip: his right foot comes down on the loose lace at tT, he falls flat (face down, head to the west) by tT + 0.7
  const tT = wt('l18', 'shoelace') + 0.25;
  const bradTrip = (S, T, f = 'shock') => {
    const k = T - tT;
    if (k < 0) return bradRun(S, TRIP_X - k * 7, LANE[2], T, 'smirk', 16);
    const g = clamp(k / 0.7), b = S.brad;
    S.put(b, TRIP_X - g * 2.2, LANE[2], W_, { lean: 0.2, armL: [-2.6 * g, 0, 0.3], armR: [-2.6 * g, 0, -0.3], legL: [0.4 * (1 - g), 0, 0], legR: [-0.5 * (1 - g), 0, 0] }, f, Math.sin(Math.PI * Math.min(1, g * 1.4)) * 0.8 + g * 0.45);
    b.root.rotation.x = easeIn(g) * Math.PI / 2;
    return b;
  };
  // after the fall: Brad sitting up in the road, alone
  const bradSit = (S, T, f = 'teary', x = {}) => S.put(S.brad, TRIP_X - 2.2, LANE[2], E_ - 0.4, { sit: true, armL: [-0.4, 0, 0.5], armR: [-0.4, 0, -0.5], ...x }, f, 0.5 - 1.18 * S.brad.o.scale);
  // 42. "And then, Brad's shoelace.": big and close: the loose lace flopping by his foot, then his other foot comes down on it
  add(ls('l18') - 0.05, 'town', TENSE, (T, t, u, S, C) => {
    town(S, TRIP_X, 0, 0.1, 1.0);
    S.bibs(true);
    const b = bradRun(S, TRIP_X + 4 - (T - ls('l18')) * 3.2, LANE[2], T * 0.45, 'smirk', 16);
    const p = b.root.position;
    cam(C, T, u, [p.x - 5.6, 1.4, p.z + 3.8], [p.x - 5.0, 1.2, p.z + 3.4], [p.x - 0.2, 1.3, p.z + 0.6], null, 40, 0.01);
  }, { chip: 'THE SHOELACE 👟' });
  // 43. "He went flat on his face.": slow motion, from the side
  add(ls('l19') - 0.05, 'town', TENSE, (T, t, u, S, C, fx) => {
    town(S, TRIP_X, 0, 0.1, 1.2);
    S.bibs(true);
    const b = bradTrip(S, T);
    const k = T - tT - 0.65; if (k > 0) S.dustAt(TRIP_X - 2.6, LANE[2] - 1.5, k * 4.0, 0.3);
    if (k > 0 && k < 0.15) fx.flash = Math.max(fx.flash || 0, 0.25);
    cam(C, T, u, [TRIP_X - 3, 2.0, LANE[2] + 10], [TRIP_X - 3.5, 1.6, LANE[2] + 8.5], [TRIP_X - 1.5, 1.4, LANE[2]], null, 42, 0.015);
    void b;
  });
  // 44. "In front of the whole town.": the crowd gasps
  const t44 = wt('l19', 'in');
  add(t44 - 0.06, 'town', TENSE, (T, t, u, S, C) => {
    town(S, FINISH_X + 6, 8, 0.1, 1.0, true);
    S.finCrowd.visible = true; S.finCrowd.update(T, { mode: 'gasp', face: 'gasp', look: [TRIP_X - 2, LANE[2]], lean: 0.15 });
    cam(C, T, u, [FINISH_X + 4, 3.8, -2], [FINISH_X + 5, 3.6, -1], [FINISH_X + 6, 3.6, 11], null, 46, 0.01);
  });
  // 45. "And every single runner ran right past him.": the pack streams past Brad on the ground
  const t45 = wt('l19', 'every');
  add(wt('l19', 'and') - 0.06, 'town', TENSE, (T, t, u, S, C) => {
    town(S, TRIP_X, 0, 0.1, 1.2);
    S.bibs(true);
    bradTrip(S, T, 'teary');
    const k = T - t45;
    pack(S, T, TRIP_X + 14 - k * 13, 3.4, { noGma: true });
    cam(C, T, u, [TRIP_X - 6, 6.0, 12], [TRIP_X - 7, 6.5, 11], [TRIP_X - 2, 0.8, LANE[2]], null, 44, 0.015);
  });
  // 46. "Nobody had ever stopped for Brad. Not once.": his face on the road
  add(ls('l20') - 0.05, 'town', TENSE, (T, t, u, S, C) => {
    town(S, TRIP_X, 0, 0.12, 1.0);
    S.bibs(true);
    const b = bradSit(S, T, cblink(T, 'teary', 3.5));
    b.head.rotation.x = 0.25;
    faceCam(C, T, u, b, { d0: 5.8, d1: 5.0, side: 0.25, dy: 0.9, ly: -0.1, fov: 40 });
  });

  // ===== THE CHOICE =====
  // 47. "The finish line was right there.": over my shoulder, the arch and the tape, Brad on the ground just ahead
  add(ls('l21') - 0.05, 'town', TENSE, (T, t, u, S, C) => {
    town(S, FINISH_X, 0, 0.1, 1.2);
    S.bibs(true);
    bradSit(S, T, 'teary');
    const k = T - ls('l21');
    const me = runner(S, S.me, TRIP_X + 14 - k * 4, LANE[1], T * 0.5, 'determined', 18, 1.2); S.glowShoes(0.85);
    finCrowd(S, T, 'cheer');
    ride(C, T, u, me, [4.0, 5.2, 1.6], [3.4, 5.0, 1.4], [-20, 4.5, 0.5], null, 42, 0.01);
  });
  // 48. "I could finally win.": my face, close; heartbeat
  add(wt('l21', 'i') - 0.06, 'town', TENSE, (T, t, u, S, C) => {
    town(S, FINISH_X, 0, 0.1, 1.0, true);
    S.bibs(true);
    const me = S.put(S.me, TRIP_X + 8, LANE[1], W_, run(T * 0.4, 18, 1.2), 'determined', hop(T * 0.4, 18));
    S.glowShoes(0.85);
    faceCam(C, T, u, me, { d0: 5.4, d1: 4.6, side: 0.0, fov: 40, shake: 0.004 });
  }, { hud: HUDP('🏆', 'FIRST TIME EVER?', wt('l21', 'win')) });
  // 49. "For the first time in my whole life.": the tape, and Brad between me and it
  add(wt('l21', 'for') - 0.06, 'town', TENSE, (T, t, u, S, C) => {
    town(S, FINISH_X, 0, 0.1, 1.2);
    S.bibs(true);
    bradSit(S, T, 'teary');
    finCrowd(S, T, 'cheer');
    cam(C, T, u, [TRIP_X + 6, 2.6, LANE[1]], [TRIP_X + 4.5, 2.4, LANE[1]], [FINISH_X, 3.4, 0], null, 40, 0.004);
  });
  // 50. "But I stopped.": I skid to a stop beside him, close on my face (the finish line behind me) - the hook
  add(ls('l22') - 0.05, 'town', TENSE, (T, t, u, S, C) => {
    town(S, TRIP_X, 0, 0.1, 1.0, true);
    S.bibs(true);
    bradSit(S, T, 'teary');
    const k = T - ls('l22'), g = clamp(k / 0.35);
    const me = S.put(S.me, TRIP_X - 1.4 + (1 - easeOut(g)) * 2.6, LANE[1] - 0.2, W_ - 0.35 * g, { lean: 0.35 * (1 - g) - 0.12 * g }, g < 1 ? 'determined' : 'serious');
    S.glowShoes(0.85);
    faceCam(C, T, u, me, { d0: 5.6, d1: 4.8, side: -0.55, fov: 40, shake: 0.004 });
  }, { chip: 'BUT I STOPPED.' });
  // 51. b1 "Why'd you stop?": Brad, on the ground, looking up at me
  add(ls('b1') - 0.05, 'town', TENSE, (T, t, u, S, C) => {
    town(S, TRIP_X, 0, 0.1, 1.0, true);
    S.bibs(true);
    const b = S.put(S.brad, TRIP_X - 2.2, LANE[2], E_ - 0.4, { sit: true, armL: [-0.4, 0, 0.5], armR: [-0.4, 0, -0.5] }, talk(T, 'b1', 'teary', 'teary'), 0.3 - 1.18 * S.brad.o.scale + 0.2);
    b.head.rotation.set(-0.35, 0, 0);
    faceCam(C, T, u, b, { d0: 5.4, d1: 4.8, side: 0.3, dy: 1.4, ly: -0.1, fov: 40 });
  });
  // 52. l23 "Because you needed help.": me, kneeling down to him, warm
  add(ls('l23') - 0.05, 'town', WARM, (T, t, u, S, C) => {
    town(S, TRIP_X, 0, 0.1, 1.0, true);
    S.bibs(true);
    S.put(S.brad, TRIP_X - 2.2, LANE[2], E_ - 0.4, { sit: true, armL: [-0.4, 0, 0.5], armR: [-0.4, 0, -0.5] }, 'teary', 0.3 - 1.18 * S.brad.o.scale + 0.2);
    const me = S.put(S.me, TRIP_X - 1.0, LANE[1] - 0.1, W_ - 0.7, { sit: true, armL: [-1.0, 0, 0.3], armR: [-1.0, 0, -0.3] }, talk(T, 'l23', 'softTalk', 'sweet'), 0.3 - 1.18 * S.me.o.scale + 0.15);
    faceCam(C, T, u, me, { d0: 5.0, d1: 4.4, side: 0.15, dy: 0.5, ly: -0.2, fov: 40 });
  });
  // 53. "I tied his shoe. Double knot.": close on my hands and his lace; the bow appears
  const tKnot = wt('l24', 'double');
  add(ls('l24') - 0.05, 'town', WARM, (T, t, u, S, C) => {
    town(S, TRIP_X, 0, 0.1, 1.0, true);
    S.bibs(true);
    const b = S.put(S.brad, TRIP_X - 2.2, LANE[2], E_ - 0.4, { sit: true, armL: [-0.4, 0, 0.5], armR: [-0.4, 0, -0.5], legL: [-Math.PI / 2, 0, 0.2] }, 'teary', 0.3 - 1.18 * S.brad.o.scale + 0.2);
    const tied = T > tKnot + 0.2; S.lace.loose.visible = !tied; S.lace.bow.visible = tied;
    const f = footW(b, 'L');
    const me = S.put(S.me, f[0] + 1.6, f[2] - 2.4, toward2(f[0] + 1.6, f[2] - 2.4, f[0], f[2]), { sit: true, lean: 0.55, armL: [-1.3 + Math.sin(T * 22) * 0.2, 0, 0.2], armR: [-1.3 - Math.sin(T * 22) * 0.2, 0, -0.2] }, 'determined', 0.3 - 1.18 * S.me.o.scale + 0.15);
    if (tied && T < tKnot + 0.8) S.burst2([f[0], f[1] + 0.5, f[2]], 1.6, 1 - (T - tKnot - 0.2) / 0.6, T * 4);
    cam(C, T, u, [f[0] - 1.5, 3.8, f[2] + 8.6], [f[0] - 1.3, 3.6, f[2] + 7.8], [f[0] - 0.8, 1.9, f[2] - 0.4], null, 40, 0.006);
    void me;
  }, { hud: HUDP('🎀', 'DOUBLE KNOT', tKnot + 0.2) });
  // 54. "And I got the biggest whoosh of my whole life.": a huge whoosh; the wind, the light, the crowd blown back
  const tBig = wt('l24', 'biggest');
  add(wt('l24', 'and') - 0.06, 'town', RACE, (T, t, u, S, C, fx) => {
    town(S, TRIP_X, 0, 0.1, 1.2);
    S.bibs(true);
    const k = T - tBig + 0.2;
    S.put(S.brad, TRIP_X - 2.2, LANE[2], E_ - 0.4, { sit: true, armL: [-0.8, 0, 0.8], armR: [-0.8, 0, -0.8] }, k > 0 ? 'shock' : 'teary', 0.3 - 1.18 * S.brad.o.scale + 0.2);
    S.lace.loose.visible = false; S.lace.bow.visible = true;
    const me = S.put(S.me, TRIP_X - 1.2, LANE[1], W_ + 0.6, { armL: [-0.3 - clamp(k) * 2.4, 0, 0.6], armR: [-0.3 - clamp(k) * 2.4, 0, -0.6] }, k > 0 ? 'starry' : 'sweet', clamp(k * 2) * 0.6);
    S.whoosh(TRIP_X - 1.2, LANE[1], k, 2.6); S.whoosh(TRIP_X - 1.2, LANE[1], k - 0.4, 2.0);
    S.glowShoes(0.85 + clamp(k) * 0.6);
    if (k > 0) S.heart([TRIP_X - 1.2, 3.2, LANE[1]], 10 * clamp(k * 1.5), 0.9 * (1 - clamp((k - 0.6) / 1.2)), k);
    finCrowd(S, T, k > 0 ? 'gasp' : 'idle', k > 0 ? 'shock' : null, -0.2 * clamp(k));
    flashIn(fx, k, 0.25, 0.55);
    cam(C, T, u, [TRIP_X + 8, 2.6, 4.6], [TRIP_X + 9.5, 3.8, 5.6], [TRIP_X - 1.5, 2.6, LANE[1]], null, 46, k > 0 ? 0.08 : 0.01);
    void me;
  });
  // 55. "So big, I took Brad with me!": hand in hand, we blast through the tape
  const tGo2 = wt('l24', 'so');
  add(tGo2 - 0.06, 'town', RACE, (T, t, u, S, C, fx) => {
    town(S, FINISH_X, 0, 0.1, 1.4);
    S.bibs(true);
    const k = T - tGo2, g = clamp(k / 1.1), x = TRIP_X - 1.5 - easeIn(g) * 20;
    const me = S.put(S.me, x, LANE[1] - 0.4, W_, { ...sprint(T), armR: [-1.0, 0, -0.9] }, 'hugeGrin', 0.4 + Math.sin(T * 9) * 0.15);
    const b = S.put(S.brad, x + 0.3, LANE[1] + 1.6, W_, { lean: 0.5, armL: [-1.2, 0, 0.9], armR: [-2.2, 0, -0.3], legL: [0.7, 0, 0], legR: [-0.4, 0, 0] }, 'shock', 1.6 + Math.sin(T * 7) * 0.3);
    S.lace.loose.visible = false; S.lace.bow.visible = true;
    S.glowShoes(1); S.streaks(midOf(me), 1, 1, T, 12, 2.4);
    S.tapeBreak(clamp((x - FINISH_X) < 0.5 ? (FINISH_X + 0.5 - x) / 3 : 0));
    finCrowd(S, T, 'cheer', x < FINISH_X ? 'hugeGrin' : null);
    if (x < FINISH_X + 0.5 && x > FINISH_X - 4) flashIn(fx, 0, 0.2, 0.3);
    cam(C, T, u, [FINISH_X - 20, 4.5, -7.5], [FINISH_X - 21, 5.0, -8.2], [x, 2.8, LANE[1] + 0.6], null, 50, 0.05);
    void b;
  });
  // 56. o1 "It's a tie!": Mr. Ortiz at the line, megaphone up
  add(ls('o1') - 0.05, 'town', RACE, (T, t, u, S, C) => {
    town(S, FINISH_X - 4, 9, 0.1, 1.0);
    S.meggy46.visible = true; S.tapeBreak(1);
    const o = S.put(S.ortiz, FINISH_X - 3, 8.0, -2.6, { armR: [-1.45, 0, -0.15], armL: [-2.9, 0, 0.4 + Math.sin(T * 12) * 0.3] }, talk(T, 'o1', 'yell', 'starry'));
    finCrowd(S, T, 'cheer');
    faceCam(C, T, u, o, { d0: 8.0, d1: 7.0, side: -0.6, fov: 42, shake: 0.02 });
  }, { chip: "IT'S A TIE! 🤝" });

  // ===== BRAD HELPS BACK =====
  // 57. "And for the first time ever, Brad helped somebody back.": a runner trips at the line; Brad pulls her up; a whoosh at HIS feet
  const tHelp = wt('l25', 'helped');
  add(ls('l25') - 0.05, 'town', WARM, (T, t, u, S, C) => {
    town(S, FINISH_X - 4, 2, 0.1, 1.0, true);
    S.bibs(true); S.tapeBreak(1);
    const k = T - tHelp;
    const r = S.runners[1];
    const up2 = clamp(k / 0.6);
    S.put(r, FINISH_X - 6.0, 2.6, -2.48, up2 < 1 ? { sit: true, armR: [-1.6 * up2 - 0.6, 0, -0.2] } : { armR: [-1.6, 0, -0.2] }, up2 < 1 ? 'teary' : 'happy', up2 < 1 ? (0.25 - 1.18 * r.o.scale) * (1 - up2) : 0);
    const b = S.put(S.brad, FINISH_X - 8, 0, 0.6, { lean: 0.35 * (1 - up2), armR: [-1.5, 0, -0.1] }, k > 0.5 ? 'happy' : 'sweet');
    S.lace.loose.visible = false; S.lace.bow.visible = true;
    S.whoosh(FINISH_X - 8, 0, k - 0.55, 1.0);
    S.put(S.me, FINISH_X - 11, -2.5, E_, {}, 'sweet');
    cam(C, T, u, [FINISH_X + 1, 6.5, 5.5], [FINISH_X + 0.5, 6.0, 5.0], [FINISH_X - 7.5, 2.0, 0.8], null, 44, 0.01);
    void b;
  });
  // 58. b2 "Whoa. That feels good.": Brad's face; his gold sneakers glow too
  add(ls('b2') - 0.05, 'town', WARM, (T, t, u, S, C) => {
    town(S, FINISH_X - 6, 0, 0.1, 1.0, true);
    S.bibs(true); S.tapeBreak(1);
    S.lace.loose.visible = false; S.lace.bow.visible = true;
    const b = S.put(S.brad, FINISH_X - 8, 0, E_ + 0.4, { armL: [-0.3, 0, 0.3], armR: [-0.3, 0, -0.3] }, talk(T, 'b2', 'happy', 'starry'));
    const f = footW(b, 'L'); S.burst2([f[0], 0.8, f[2]], 3.2, 0.6 + 0.3 * Math.sin(T * 8), T * 2);
    faceCam(C, T, u, b, { d0: 5.6, d1: 4.8, side: 0.2, fov: 40 });
  });

  // ===== THE BELL =====
  // 59. "That night, Brad and I rang the town bell together.": the belfry at night, the bell swinging between us
  const BX = BELL[0], BZ = BELL[2];
  add(ls('l26') - 0.05, 'town', NIGHT, (T, t, u, S, C) => {
    town(S, BX, BZ + 20, 1.9, 1.0);
    const k = T - ls('l26') - 0.5;
    S.bell.rotation.z = k > 0 ? Math.sin(k / 0.9 * Math.PI * 2) * 0.38 : 0;
    const pullL = k > 0 ? Math.max(0, Math.sin(k / 0.9 * Math.PI * 2)) : 0, pullR = k > 0 ? Math.max(0, -Math.sin(k / 0.9 * Math.PI * 2)) : 0;
    const b = S.put(S.brad, BX - 2.5, BZ + 3.7, 0.35, { armL: [-2.6 + pullL * 0.9, 0, 0.3], armR: [-2.4 + pullL * 0.9, 0, -0.1] }, 'laugh', BELL_FLOOR);
    const me = S.put(S.me, BX + 2.5, BZ + 3.7, -0.35, { armR: [-2.6 + pullR * 0.9, 0, -0.3], armL: [-2.4 + pullR * 0.9, 0, 0.1] }, 'hugeGrin', BELL_FLOOR);
    S.bell.updateMatrixWorld(true);
    const yoke = (s) => { V.set(s * 2.9, 0.3, 0).applyMatrix4(S.bell.matrixWorld); return [V.x, V.y, V.z]; };
    S.rope(0, yoke(-1), handW(b, 'L', 2.2)); S.rope(1, yoke(1), handW(me, 'R', 2.2));
    cam(C, T, u, [BX + 1.5, BELL_FLOOR + 4.4, BZ + 19.5], [BX + 0.5, BELL_FLOOR + 4.8, BZ + 17.5], [BX, BELL_FLOOR + 4.2, BZ + 1], null, 46, 0.01);
  }, { hud: HUDP('🔔', 'DING DONG', ls('l26') + 1.0) });
  // 60. "And next year's race took six hours.": sunset, Main Street; everybody stopped to help everybody
  add(ls('l27') - 0.05, 'town', SUNSET, (T, t, u, S, C) => {
    town(S, -70, 0, 0.95, 1.0);
    S.bibs(true);
    // Grandma ties a runner's shoe; a piggyback; the mailman and the baker push the donut; Brad gives the kid his balloon; I pick up apples
    S.put(S.gmRun, -64, -2.5, E_, { sit: true, lean: 0.5, armL: [-1.2, 0, 0.2], armR: [-1.2, 0, -0.2] }, 'sweet', 0.3 - 1.18 * S.gmRun.o.scale + 0.15);
    S.put(S.runners[0], -61.5, -2.5, W_, { armL: [-0.4, 0, 0.3] }, 'happy');
    const pr = S.put(S.runners[3], -74, 2.4, W_, walkP(T, 6, 0.4, { lean: 0.3, armL: [-1.4, 0, 0.6], armR: [-1.4, 0, -0.6] }), 'grin');
    S.put(S.runners[5], -73.6, 2.4, W_, { sit: true, armL: [-1.3, 0, 0.8], armR: [-1.3, 0, -0.8] }, 'laugh', pr.root.position.y + 2.6);
    S.put(S.mailman, -88, -4.5, W_, { lean: 0.5, armL: [-1.55, 0, 0.25], armR: [-1.55, 0, -0.25] }, 'determined');
    S.put(S.baker, -88, -1.5, W_, { lean: 0.5, armL: [-1.55, 0, 0.25], armR: [-1.55, 0, -0.25] }, 'determined');
    donutAt(S, -96.5, 0.3, DR, -3.0, 0);
    S.put(S.kid, -66, 5.5, W_, { armR: [-2.4, 0, -0.1] }, 'starry');
    const bb = S.put(S.brad, -64.2, 5.5, E_, { armR: [-1.4, 0, -0.1] }, 'happy');
    const hk = handW(S.kid, 'R'); S.balloonAt([hk[0] + 0.2, hk[1] + 4.0, hk[2]], hk); void bb;
    S.apples.forEach((a, i) => { a.visible = i < 5; a.position.set(-78 + i * 1.1, 0.32, 6.5 + (i % 2) * 0.8); });
    S.put(S.me, -80.5, 6.2, E_ - 0.5, { lean: 0.6, armL: [-1.2, 0, 0.3], armR: [-1.2, 0, -0.3] }, 'happy');
    cam(C, T, u, [-50, 9, 7], [-56, 8, 6.5], [-70, 2, -1], [-72, 2, -1], 48, 0.01);
  }, { chip: 'NEXT YEAR...', hud: (T) => (T > wt('l27', 'six') ? { icon: '⏱️', text: `${count(T, wt('l27', 'six'), wt('l27', 'six') + 1.2, 0, 6)}:00:00`, pop: T - wt('l27', 'six') } : null) });
  // 61. "Everybody kept stopping to help everybody.": the ground-level view of the same: people helping people, nobody running
  add(wt('l27', 'everybody') - 0.06, 'town', SUNSET, (T, t, u, S, C) => {
    town(S, -66, 0, 0.95, 1.0);
    S.bibs(true);
    S.put(S.gmRun, -64, -2.5, E_, { sit: true, lean: 0.5, armL: [-1.2 + Math.sin(T * 9) * 0.2, 0, 0.2], armR: [-1.2 - Math.sin(T * 9) * 0.2, 0, -0.2] }, 'sweet', 0.3 - 1.18 * S.gmRun.o.scale + 0.15);
    S.put(S.runners[0], -61.0, -3.6, W_ + 0.3, { armL: [-0.4, 0, 0.3] }, 'happy');
    const pr = S.put(S.runners[3], -71 - (T - wt('l27', 'everybody')) * 1.2, 2.4, W_, walkP(T, 6, 0.4, { lean: 0.3, armL: [-1.4, 0, 0.6], armR: [-1.4, 0, -0.6] }), 'grin');
    S.put(S.runners[5], pr.root.position.x + 0.4, 2.4, W_, { sit: true, armL: [-1.3, 0, 0.8], armR: [-1.3, 0, -0.8] }, 'laugh', 2.6);
    S.put(S.kid, -66, 5.5, W_, { armR: [-2.4, 0, -0.1] }, 'starry');
    S.put(S.brad, -64.2, 5.5, E_, { armR: [-1.4, 0, -0.1] }, 'happy');
    const hk = handW(S.kid, 'R'); S.balloonAt([hk[0] + 0.2, hk[1] + 4.0, hk[2]], hk);
    S.lace.loose.visible = false; S.lace.bow.visible = true;
    cam(C, T, u, [-58, 4.4, 6.0], [-58.6, 4.2, 5.4], [-63.5, 1.6, -2.5], null, 44, 0.01);
  });
  // 62. o2 "Is anyone going to finish?": Mr. Ortiz alone at the finish line at sunset, the tape still up
  add(ls('o2') - 0.05, 'town', SUNSET, (T, t, u, S, C) => {
    town(S, FINISH_X - 2, 8, 0.98, 1.0);
    S.meggy46.visible = true;
    const o = S.put(S.ortiz, FINISH_X - 3, 4.5, E_ + 0.3, { armR: [-1.45, 0, -0.15], armL: [-0.6, 0, 0.4] }, talk(T, 'o2', 'yell', 'annoyed'));
    if (T < ls('o2') + 0.9) cam(C, T, u * 2, [FINISH_X + 16, 4.5, 2], [FINISH_X + 12, 4.0, 2.5], [FINISH_X - 3, 4.2, 4.5], null, 44, 0.01);
    else faceCam(C, T, clamp((T - ls('o2') - 0.9) / 1.2), o, { d0: 6.6, d1: 5.6, side: 0.2, fov: 40 });
  });
  // 63. "Best race ever.": Brad and me, a high five at sunset
  add(ls('l28') - 0.05, 'town', SUNSET, (T, t, u, S, C) => {
    town(S, -46, 6, 0.95, 1.0, true);
    S.bibs(true);
    const k = clamp((T - wt('l28', 'race')) / 0.3);
    S.put(S.brad, -47.6, 0, E_ - 0.25, { armR: [-2.6 + k * 0.3, 0, 0.35 - k * 0.2] }, 'laugh');
    S.put(S.me, -44.4, 0, W_ + 0.25, { armL: [-2.6 + k * 0.3, 0, -0.35 + k * 0.2] }, 'laugh');
    S.lace.loose.visible = false; S.lace.bow.visible = true;
    if (k >= 1 && T - wt('l28', 'race') < 0.9) S.burst([-46, 5.4, 0], 3.4, 1 - (T - wt('l28', 'race') - 0.3) / 0.6, T * 3);
    cam(C, T, u, [-46, 4.2, 9], [-46, 4.4, 7.5], [-46, 3.6, 0], null, 40, 0.006);
  });
  // 64. "Because in this town,": the bell, as in the first shot (the loop)
  add(wt('l28', 'because') - 0.06, 'town', DAY, (T, t, u, S, C) => {
    town(S, SQ[0], -80, 0.35, 1.2);
    const te = TL.duration;   // the bell starts to swing so the last frame matches the first (the loop)
    S.bell.rotation.z = Math.sin((T - te - 0.1) / 0.64 * Math.PI * 2) * 0.42 * ease((T - te + 1.6) / 1.6);
    cam(C, T, u, [BELL[0] + 1.4, 44.4, BELL[2] + 16.5], [BELL[0] + 2.4, 43.6, BELL[2] + 21], [BELL[0], 45.0, BELL[2]], null, 42, 0.02);
  });

  function toward2(x0, z0, x1, z1) { return Math.atan2(x1 - x0, z1 - z0); }
  return { shots };
}
