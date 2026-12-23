// Shot list for "In This Town - Grandpa's Best Friend" (Part 36). Bright Roblox style, cuts every 1-2.5 s, label chips, a
// location pin. Once a year every grandparent is ten again, for one day. Grandpa never did it: he never had anybody to
// play with. I asked him. Next morning: ten, glasses still on. Fastest kid in town, a kickflip, four ice creams, the best
// pirate captain. At sunset, the old oak: a rusty lunch box he buried at ten for his best friend. A blue marble, a note.
// The sun went down. "Guess I found you." Next year, I'm the pirate captain.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, clamp, noise1 } from '/src/lib.js';
import { makeTown, GH, PORCH_Y, ROCK, ROCK_SEAT, NWALK, PK, GATE, SHIP, DECK_Y, WHEEL_Y, PLANK, SAND, RAMP, rampY, SWINGS, SLIDE, TRUCK,
  HILL, HILL_H, hillY, OAK, HOLE } from './sets.js';

export const makers = { town: () => makeTown() };
export const captionStyle = { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.35,
  emoji: { year: '📅', grandparent: '👵', ten: '🔟', old: '🧒', again: '🧒', day: '☀️', grandpa: '👴', never: '🙅', once: '🙅', point: '😔',
    play: '🎮', asked: '🥺', quiet: '🤐', long: '⏳', pirate: '🏴‍☠️', captain: '🏴‍☠️', morning: '☀️', glasses: '👓', park: '🛝', rotten: '🥚',
    egg: '🥚', fastest: '⚡', kickflip: '🛹', first: '🛹', try: '🛹', ice: '🍦', creams: '🍦', four: '🍦', brain: '🥶', freeze: '🥶', ship: '🏴‍☠️',
    best: '⭐', ever: '⭐', arr: '🏴‍☠️', plank: '🏴‍☠️', matey: '🏴‍☠️', sunset: '🌅', hill: '⛰️', oak: '🌳', tree: '🌳', dug: '⛏️', rusty: '🧰',
    lunch: '🧰', box: '🧰', buried: '⛏️', friend: '💛', found: '💛', blue: '🔵', marble: '🔵', note: '📝', whoever: '💛', sun: '🌇', down: '🌇',
    you: '💛', pocket: '🔵', next: '🏴‍☠️' } };
export const chipStyle = { y: 0.155 };
export const style = { roblox: true };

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
  const cam = (C, T, u, a, b, la, lb, fov = 45, shake = 0.02, e = ease, roll = 0) => {
    const k = e(clamp(u));
    const p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    const s = shake;
    C.position.set(p[0] + noise1(T * 0.9, 1) * s, p[1] + noise1(T * 0.8, 2) * s, p[2] + noise1(T * 0.7, 3) * s);
    C.up.set(0, 1, 0);
    C.lookAt(l[0] + noise1(T * 0.6, 4) * s * 0.6, l[1] + noise1(T * 0.5, 5) * s * 0.6, l[2]);
    if (roll) C.rotateZ(roll);
    C.fov = fov; C.near = 0.2; C.far = 6000; C.updateProjectionMatrix();
  };
  const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const walkP = (T, rate = 8, amp = 0.55, x = {}) => ({ walk: T * rate, walkAmp: amp, ...x });
  const RUN = (T, x = {}) => ({ walk: T * 17, walkAmp: 1.0, lean: 0.22, ...x });
  const pin = (text, t0 = null) => (T) => ({ icon: '📍', text, pop: t0 != null && T >= t0 && T - t0 < 1 ? T - t0 : null });
  const CHEER = (T, ph = 0, x = {}) => ({ armR: [-2.7 + Math.sin(T * 9 + ph) * 0.2, 0, 0.42], armL: [-2.7 + Math.sin(T * 9 + ph + 1) * 0.2, 0, -0.42], bob: Math.abs(Math.sin(T * 7 + ph)) * 0.3, ...x });
  const SIT = (x = {}) => ({ sit: true, armL: [-0.55, 0, 0.12], armR: [-0.55, 0, -0.12], ...x });
  const seatY = (c, top) => top - 1.36 * (c.o.scale ?? 1);
  const R = (S, T) => { S.reset(); S.tick(T); };
  // a point in front of a character's face: d ahead, dy up, side (to its left)
  const fore = (S, c, d, dy = 0, side = 0, up = 0.45) => { const h = S.headAt(c, up, 0), ry = c.root.rotation.y; return [h[0] + Math.sin(ry) * d + Math.cos(ry) * side, h[1] + dy, h[2] + Math.cos(ry) * d - Math.sin(ry) * side]; };
  const head = (S, c, up = 0.45) => S.headAt(c, up, 0);
  const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  // the sun on the line from the camera through a target point, `elev` degrees over the horizon
  const sunOn = (S, from, to, elev, op = 1) => {
    const dx = to[0] - from[0], dz = to[2] - from[2], d = Math.hypot(dx, dz), D = 2100;
    const x = from[0] + dx / d * D, z = from[2] + dz / d * D;
    S.sunD.visible = S.sunG.visible = op > 0.01;
    const y = from[1] + Math.tan(elev * Math.PI / 180) * D;
    S.sunD.position.set(x, y, z); S.sunD.scale.set(230, 230, 1); S.sunD.material.opacity = op;
    S.sunG.position.set(x, y, z); S.sunG.scale.set(900, 900, 1); S.sunG.material.opacity = 0.55 * op;
  };
  const shots = [];
  const add = (start, set, fx, run, extra = {}) => shots.push({ start, set, fx, run, ...extra });
  const DAY = { exposure: 1.02, bloom: [0.35, 0.5, 0.86], vignette: 0.2, sat: 1.2 };
  const GOLD = { exposure: 1.06, bloom: [0.6, 0.55, 0.78], vignette: 0.3, sat: 1.24 };
  const DUSK = { exposure: 1.12, bloom: [0.7, 0.6, 0.7], vignette: 0.34, sat: 1.15 };
  const RULE = 'GRANDPARENTS = 10 AGAIN 🧒';
  const [GX, GZ] = GATE, [SX, SZ] = SHIP, [HX, HZ] = HILL;
  const GSEAT = ROCK_SEAT + 0.17;          // the cushion's top
  const gpaInChair = (S, T, pose = {}, face_ = 'neutral', ry = -0.25) => {
    const c = S.put(S.gpa, ROCK[0], ROCK[1] + 0.1, ry, SIT({ armL: [-0.4, 0, -0.05], armR: [-1.25, 0, 0.1], ...pose }), face_, seatY(S.gpa, GSEAT));
    c.hipL.rotation.x = c.hipR.rotation.x = -1.2; c.root.rotation.x = S.chair.rock.rotation.x; return c;
  };
  const hY = (x, z) => hillY(x, z);
  const onHill = (S, c, x, z, ry, pose, face_) => S.put(c, x, z, ry, pose, face_, hY(x, z));
  const sitHill = (S, c, x, z, ry, pose, face_) => S.put(c, x, z, ry, SIT(pose), face_, seatY(c, hY(x, z) + 0.05));
  // under the oak: kid Grandpa and me, our backs to the trunk, facing east (+x)
  const KSPOT = [HX + 2.6, HZ - 1.0], MSPOT = [HX + 2.5, HZ + 1.3];

  // ======================= THE RULE =======================
  // 1. "In this town, once a year,": inside the park, looking back at the KID AGAIN DAY gate: grandparents with canes
  //    coming in, kids running; crane down
  add(0, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(GX, GZ + 10, 1.2);
    S.put(S.gma, GX - 1.8, 15.8 + t * 1.2, 0.1, walkP(T, 5, 0.3, { armR: [-0.35, 0, 0.1] }), 'happy'); S.cane.visible = true;
    S.put(S.gp2, GX + 2.2, 14.8 + t * 1.1, -0.1, walkP(T + 0.5, 5, 0.3, { armL: [-0.35, 0, -0.1] }), 'smile'); S.cane2.visible = true;
    [[-5, 21 + t * 5, 0.4], [4.4, 23 + t * 5.5, -0.3], [-2.6, 27 + t * 5, 0.2]].forEach(([dx, z, ry], i) => S.put(S.kids[i], GX + dx, z, ry, RUN(T + i), 'hugeGrin'));
    cam(C, T, u, [GX + 1.2, 11.5, 45], [GX + 0.8, 7.0, 41], [GX, 7.0, 13], [GX, 5.6, 14], 54, 0.015);
  }, { chip: RULE, hud: pin('SUNNY PARK', 0.2) });
  // 2. "every grandparent": the two of them just inside the gate, smiling up at the banner
  add(w('l01', 6) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(GX, GZ + 10, 1.2);
    S.put(S.gma, GX - 1.3, 17.0, 0.25, { armR: [-0.35, 0, 0.1], head: [-0.15, 0, 0] }, 'sweet'); S.cane.visible = true;
    S.put(S.gp2, GX + 1.4, 16.4, -0.3, { armL: [-0.35, 0, -0.1], head: [-0.1, 0, 0] }, 'smile'); S.cane2.visible = true;
    cam(C, T, u, [GX + 0.4, 5.0, 30.5], [GX + 0.3, 4.9, 29.5], [GX, 3.8, 16.6], null, 40, 0.01);
  }, { chip: RULE });
  // 3. "gets to be ten years old again.": POOF: she's ten (the cane goes flying); POOF: he's ten
  const tP1 = w('l01', 11), tP2 = w('l01', 13);
  add(w('l01', 8) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(GX, GZ + 10, 1.2);
    const p1 = [GX - 1.3, 2.6, 17.0], p2 = [GX + 1.4, 2.6, 16.4];
    if (T < tP1) { S.put(S.gma, p1[0], p1[2], 0.25, { armR: [-0.35, 0, 0.1] }, 'sweet'); S.cane.visible = true; }
    else {
      S.put(S.kma, p1[0], p1[2], 0.25, CHEER(T, 0), T < tP1 + 0.3 ? 'starry' : 'hugeGrin');
      const a = T - tP1; S.caneFree.visible = true; S.caneFree.position.set(p1[0] - 1.5 - a * 4, 3.0 + a * 7 - 9 * a * a, p1[2] - a * 2); S.caneFree.rotation.set(0, 0, a * 9);
    }
    if (T < tP2) { S.put(S.gp2, p2[0], p2[2], -0.3, { armL: [-0.35, 0, -0.1], head: [0, -0.4, 0] }, T > tP1 + 0.1 ? 'shock' : 'smile'); S.cane2.visible = true; }
    else { const j = Math.max(0, Math.sin(Math.min(1, (T - tP2) / 0.5) * Math.PI)) * 1.4; S.put(S.kp2, p2[0], p2[2], -0.3, CHEER(T, 2), 'laugh', j); }
    S.poof(p1, T, tP1, 1); S.poof(p2, T, tP2, 1);
    cam(C, T, u, [GX + 0.3, 5.4, 32.5], [GX + 0.2, 5.2, 31.5], [GX, 3.8, 16.6], null, 42, 0.012);
  }, { chip: RULE });
  // 4. "For one whole day.": the two of them in the playground: she's swinging high, he's racing down the slide
  add(w('l01', 15) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(SWINGS[0], SWINGS[1] + 6, 1.2);
    const sw = S.swings.swings[0], th = Math.sin(T * 2.6) * 0.75; sw.rotation.x = th;
    const sx = SWINGS[0] - 2.4, sy = 7.8 - 5.6 * Math.cos(th), sz = SWINGS[1] - 5.6 * Math.sin(th);
    const c = S.put(S.kma, sx, sz, Math.PI, SIT({ armR: [-2.6, 0, 0.12], armL: [-2.6, 0, -0.12], legL: [-1.2 - th, 0, 0] }), 'laugh', sy + 0.25 - 1.36 * 0.66 + 0.1);
    c.root.rotation.x = th;
    const k = clamp(t / 1.6), zz = lerp(42.4, 50.5, easeIn(k)), yy = lerp(6.1, 0.6, easeIn(k));
    S.put(S.kp2, SLIDE[0], zz, 0, SIT({ armR: [-2.8, 0, 0.5], armL: [-2.8, 0, -0.5] }), 'hugeGrin', yy - 1.36 * 0.68);
    [[SWINGS[0] + 5, SWINGS[1] - 6, -2.6]].forEach(([x, z, ry], i) => S.put(S.kids[3 + i], x, z, ry, CHEER(T, i), 'laugh'));
    cam(C, T, u, [SWINGS[0] - 7, 6.5, SWINGS[1] - 13], [SWINGS[0] - 6.4, 6.6, SWINGS[1] - 12.2], [SWINGS[0] - 0.5, 3.8, SWINGS[1] + 4], null, 50, 0.012);
  }, { chip: 'FOR ONE WHOLE DAY ☀️' });

  // ======================= GRANDPA =======================
  // 5. "My grandpa never did it.": his porch: rocking, a mug; two kid-grandparents race past on the sidewalk
  add(ls('l02') - 0.12, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(0, -15, 1);
    gpaInChair(S, T, { head: [0, 0.3 + t * 0.2, 0] }, 'tired'); S.mug.visible = true;
    S.put(S.kma, -9 + t * 13, NWALK + 0.5, Math.PI / 2, RUN(T), 'laugh');
    S.put(S.kp2, -12.5 + t * 13.5, NWALK - 0.6, Math.PI / 2, RUN(T + 0.4), 'hugeGrin');
    cam(C, T, u, [-2.0, 5.8, -5.0], [-1.6, 5.6, -6.0], [2.8, 4.6, -19.4], null, 44, 0.012);
  }, { chip: 'MY GRANDPA 👴', hud: pin("GRANDPA'S HOUSE", ls('l02')) });
  // 6. "Not once.": closer: he watches them go, then a slow sip
  add(w('l02', 5) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(0, -15, 1);
    const sip = clamp((t - 0.45) / 0.3);
    gpaInChair(S, T, { armR: [lerp(-1.25, -2.0, sip), 0, lerp(0.1, 0.42, sip)], head: [lerp(0, 0.15, sip), lerp(0.55, 0.1, sip), 0] }, 'tired'); S.mug.visible = true;
    const h = head(S, S.gpa);
    cam(C, T, u, [h[0] - 2.6, h[1] + 1.8, h[2] + 10.2], [h[0] - 2.4, h[1] + 1.7, h[2] + 9.4], [h[0], h[1] - 1.5, h[2]], null, 40, 0.008);
  }, { chip: 'NOT ONCE' });
  // 7. "What's the point?": me on the porch floor next to his chair; he talks to the street
  add(ls('g0') - 0.12, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(0, -15, 1);
    gpaInChair(S, T, { head: [0.1, -0.2, 0], armL: [-0.6, 0, -0.1] }, talk(T, 'g0', 'sadTalk', 'worried')); S.mug.visible = true;
    S.put(S.me, ROCK[0] - 2.3, ROCK[1] + 0.9, 0.9, { head: [-0.2, 0.6, 0], armR: [-0.2, 0, -0.1] }, 'worried', PORCH_Y);
    cam(C, T, u, [ROCK[0] - 2.2, 5.6, ROCK[1] + 13.5], [ROCK[0] - 2.0, 5.5, ROCK[1] + 12.7], [ROCK[0] - 1.1, 4.3, ROCK[1]], null, 42, 0.01);
  }, { chip: '“WHAT’S THE POINT?” 😔' });
  // 8. "I never had anybody to play with.": close on him: eyes down to the mug
  add(w('g0', 3) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(0, -15, 1);
    gpaInChair(S, T, { head: [0.35, -0.15, 0], armL: [-0.6, 0, -0.1] }, talk(T, 'g0', 'sadTalk', 'worried')); S.mug.visible = true;
    const f = fore(S, S.gpa, 6.4, -0.2, 1.4);
    cam(C, T, u, f, add3(f, [0, 0, -0.6]), head(S, S.gpa, -0.4), null, 38, 0.006);
  }, { chip: 'NOBODY TO PLAY WITH 😔' });
  // 9. "So this year, I asked him.": I get up and stand in front of him (the paper pirate hat behind my back)
  add(ls('l03') - 0.12, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(0, -15, 1);
    gpaInChair(S, T, { head: [0.1, 0.3, 0] }, 'neutral', -0.1); S.mug.visible = true;
    const k = easeOut(clamp(t / 0.5));
    S.put(S.me, ROCK[0] - 2.0, ROCK[1] + 1.8, 0.25, { armR: [0.6, 0, 0.1], armL: [lerp(0, -1.9, k), 0, lerp(-0.06, 0.3, k)], head: [0.1, 0.25, 0] }, k > 0.5 ? 'determined' : 'worried', PORCH_Y);
    S.hatHeld.visible = true;
    const f = fore(S, S.me, 5.4, 0.2, 0.6);
    cam(C, T, u, f, add3(f, [0, 0, -0.5]), head(S, S.me, -0.8), null, 42, 0.008);
  }, { chip: 'SO I ASKED HIM' });
  // 10. "Grandpa... will you play with me?": close on me, over his shoulder: I hold out the paper pirate hat
  add(ls('m0') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(0, -15, 1);
    gpaInChair(S, T, { head: [0.15, -0.3, 0], armR: [-0.4, 0, 0.05] }, 'neutral', -0.1);
    const k = easeOut(clamp((T - w('m0', 1)) / 0.4));
    S.put(S.me, ROCK[0] - 1.0, ROCK[1] + 3.4, Math.PI - 0.5, { armR: [lerp(0.5, -1.45, k), 0, lerp(0.1, -0.15, k)], head: [0.12, 0, 0] }, talk(T, 'm0', 'softTalk', 'shy'), PORCH_Y);
    S.hatHeld.visible = true;
    const h = head(S, S.me);
    cam(C, T, u, [ROCK[0] + 1.9, h[1] + 0.3, ROCK[1] + 0.7], [ROCK[0] + 1.8, h[1] + 0.28, ROCK[1] + 0.85], [h[0], h[1] - 0.5, h[2]], null, 42, 0.006);
  }, { chip: '“WILL YOU PLAY WITH ME?” 🥺' });
  // 11. "He was quiet for a really long time.": close on him, still; a slow push; his eyes go wet
  add(ls('l04') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(0, -15, 1);
    gpaInChair(S, T, { head: [0.25, 0, 0] }, T > w('l04', 6) ? 'teary' : 'stare', -0.1); S.mug.visible = true;
    S.word('CHIRP...', add3(head(S, S.gpa), [2.2, 1.6, 0.6]), T, w('l04', 5), { size: 0.5, dur: 1.0, rise: 0.2 });
    const f = fore(S, S.gpa, 7.2, 0.4, -0.6);
    cam(C, T, u, f, add3(f, [0, -0.1, -1.8]), head(S, S.gpa, -0.2), null, 34, 0.004);
  }, { chip: 'A REALLY LONG TIME... ⏳' });
  // 12. "Can I be": he looks up at me: tears and a smile
  add(ls('g1') - 0.15, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(0, -15, 1);
    gpaInChair(S, T, { head: [-0.2, 0.05, 0] }, talk(T, 'g1', 'tearyTalk', 'gladCry'), -0.1); S.mug.visible = true;
    const f = fore(S, S.gpa, 6.0, 0.9, 0.8);
    cam(C, T, u, f, add3(f, [0, 0, -0.4]), head(S, S.gpa, -0.3), null, 36, 0.005);
  }, { chip: '“CAN I BE...”' });
  // 13. "the pirate captain?": wide: the paper hat on his head; I cheer
  add(w('g1', 3) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(0, -15, 1);
    gpaInChair(S, T, { head: [-0.2, 0.1, 0], armL: [-2.4, 0, -0.3] }, talk(T, 'g1', 'happy', 'gladCry'), -0.1); S.hatG.visible = true; S.mug.visible = true;
    S.put(S.me, ROCK[0] - 2.3, ROCK[1] + 1.4, 0.5, CHEER(T, 0, { bob: Math.abs(Math.sin(T * 7)) * 0.5 }), T > w('g1', 5) + 0.2 ? 'hugeGrin' : 'gasp', PORCH_Y);
    S.emo('🏴‍☠️', add3(head(S, S.gpa), [0.4, 1.6, 0]), T, w('g1', 4), { size: 0.8, dur: 1.4, rise: 1.4 });
    cam(C, T, u, [ROCK[0] - 1.6, 5.8, ROCK[1] + 14], [ROCK[0] - 1.4, 5.7, ROCK[1] + 13.2], [ROCK[0] - 1.0, 4.4, ROCK[1] + 0.6], null, 42, 0.012);
  }, { chip: '“...THE PIRATE CAPTAIN?” 🏴‍☠️' });

  // ======================= THE NEXT MORNING =======================
  // 14. "The next morning,": I run up and knock on his door
  add(ls('l05') - 0.15, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(0, -15, 1);
    const knock = Math.sin(T * 18) > 0 && t > 0.3;
    S.put(S.me, 0.6, GH[1] + 3.2, Math.PI, { armR: [knock ? -1.9 : -1.6, 0, 0.1], lean: 0.05 }, 'happy', PORCH_Y);
    S.word('KNOCK KNOCK', [0.2, 8.2, GH[1] + 1.4], T, ls('l05') + 0.15, { size: 0.65, dur: 0.6, rise: 0.2 });
    cam(C, T, u, [2.4, 5.8, GH[1] + 17.5], [2.2, 5.6, GH[1] + 16.6], [0.4, 4.6, GH[1] + 0.5], null, 42, 0.012);
  }, { chip: 'THE NEXT MORNING ☀️', hud: pin("GRANDPA'S HOUSE", ls('l05')) });
  // 15. "he was ten years old.": the door flies open: a ten-year-old in Grandpa's cardigan, arms out. TA-DA!
  const tOpen = w('l05', 3) + 0.05;
  add(w('l05', 3) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(0, -15, 1);
    S.gh.door.rotation.y = lerp(0, 1.45, easeOut(clamp((T - tOpen) / 0.25)));
    const k = easeOut(clamp((T - tOpen - 0.1) / 0.35));
    S.put(S.kpa, 0, lerp(GH[1] + 0.2, GH[1] + 1.5, k), 0, CHEER(T, 0), 'hugeGrin', PORCH_Y);
    S.put(S.me, -2.0, GH[1] + 3.4 + k * 0.6, Math.PI - 0.3, { armR: [-1.4, 0, 0.6], armL: [-1.4, 0, -0.6], lean: -0.15 * k }, k > 0.2 ? 'shock' : 'happy', PORCH_Y);
    S.stars(add3(head(S, S.kpa), [0, 0.6, 0.6]), T, tOpen + 0.1, { cnt: 10, dur: 0.8, spread: 2.6, size: 0.6 });
    S.word('TA-DA!', add3(head(S, S.kpa), [0, 1.5, 0.5]), T, tOpen + 0.15, { size: 0.8, dur: 0.8, rise: 0.3 });
    cam(C, T, u, [4.4, 5.4, GH[1] + 13.0], [4.0, 5.3, GH[1] + 12.2], [-0.6, 4.2, GH[1] + 2.0], null, 44, 0.012);
  }, { chip: 'HE WAS 10 AGAIN 🧒' });
  // 16. "With his glasses still on.": close: he pushes his glasses up his nose; a glint
  add(w('l05', 8) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(0, -15, 1);
    S.gh.door.rotation.y = 1.45;
    const k = clamp((T - w('l05', 10)) / 0.25), back = clamp((T - w('l05', 12) - 0.25) / 0.2);
    S.put(S.kpa, 0, GH[1] + 1.5, 0.15, { armR: [-0.15, 0, -0.06], head: [-0.1 * k * (1 - back), 0, 0.12 * k * (1 - back)] }, 'smug', PORCH_Y);
    const g = S.headAt(S.kpa, 0.55, 0.75);
    if (T > w('l05', 11)) { const a = T - w('l05', 11); S.glow(add3(g, [0.35, 0.05, 0.1]), 0.9 * Math.sin(Math.min(1, a / 0.4) * Math.PI), 1, a * 3); S.stars(add3(g, [0.35, 0.1, 0.1]), T, w('l05', 11), { cnt: 4, dur: 0.5, spread: 0.5, size: 0.2 }); }
    const f = fore(S, S.kpa, 5.6, 0.2, 1.1);
    cam(C, T, u, f, add3(f, [0, 0, -0.5]), head(S, S.kpa, -0.3), null, 38, 0.005);
  }, { chip: 'GLASSES STILL ON 👓' });
  // 17. "Last one to the park is a rotten egg!": he leaps off the porch and is gone; I spin
  add(ls('j0') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(0, -12, 1);
    S.gh.door.rotation.y = 1.45;
    const k = clamp((t - 0.55) / 1.2);
    const x = lerp(-0.6, 3.5, k), z = lerp(GH[1] + 3.0, -6.5, k), j = Math.max(0, Math.sin(clamp((t - 0.55) / 0.45) * Math.PI)) * 1.4;
    S.put(S.kpa, x, z, k > 0 ? face(-0.6, GH[1] + 3.0, 3.5, -6.5) : 0.2, k > 0 ? RUN(T) : { armR: [-2.6, 0, 0.3], armL: [0.3, 0, -0.1] }, talk(T, 'j0', 'yell', 'hugeGrin'), z > -17 ? j : PORCH_Y + j);
    const spin = clamp((t - 0.8) / 0.8);
    S.put(S.me, 1.6, GH[1] + 3.9, Math.PI - 0.4 + easeOut(spin) * 9.0, { armR: [-1.4, 0, 0.8], armL: [-1.4, 0, -0.8] }, spin > 0 ? 'dizzy' : 'shock', PORCH_Y);
    for (let q = 0; q < 3; q++) if (k > 0.05) S.puff([x - 0.4, 0.3 + (z > -17 ? 0 : PORCH_Y), z - 0.8], T, ls('j0') + 0.6 + q * 0.3, { cnt: 4, dur: 0.6, size: 1.0, spread: 0.8, color: 0xf6efe0, seed: q });
    S.word('ZOOM!', [x + 1.2, 4.6, z + 0.6], T, w('j0', 7), { size: 0.75, dur: 0.6, rise: 0.3 });
    cam(C, T, u, [-2.4, 3.4, -4.0], [-2.0, 3.3, -4.4], [0.8, 3.2, GH[1] + 2.5], [1.6, 3.0, -12], 46, 0.014);
  }, { chip: '“LAST ONE THERE IS A ROTTEN EGG!” 🥚' });
  // 18. "Grandpa was the fastest kid in town.": down the sidewalk at full speed, past the other kids (they spin); me way back
  add(ls('l06') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, T);
    const x = 30 + t * 24, z = NWALK; S.light(x + 6, -4, 1);
    S.put(S.kpa, x, z, Math.PI / 2, RUN(T, { walk: T * 22 }), 'hugeGrin');
    for (let q = 0; q < 8; q++) S.puff([x - 1.0 - q * 0.1, 0.3, z], T, ls('l06') + q * 0.22, { cnt: 3, dur: 0.5, size: 0.8, spread: 0.6, color: 0xf6efe0, seed: q });
    [[52, 0], [66, 1], [78, 4]].forEach(([kx, i]) => { const pass = clamp((x - kx + 1) / 3); S.put(S.kids[i], kx, z + (i === 1 ? 1.4 : -1.2), Math.PI / 2 * (i % 2 ? 1 : -1) + pass * 7, pass > 0 ? { armR: [-1.4, 0, 0.8], armL: [-1.4, 0, -0.8] } : {}, pass > 0 ? 'dizzy' : 'happy'); });
    S.put(S.me, x - 13 - t * 2, z - 0.4, Math.PI / 2, RUN(T, { walk: T * 13 }), 'panic');
    S.word('ZOOM!', [x + 2.0, 4.2, z - 1.0], T, ls('l06') + 0.5, { size: 0.8, dur: 0.6, rise: 0.3 });
    cam(C, T, 0, [x + 0.4, 4.0, z + 12.0], null, [x + 1.2, 2.6, z], null, 50, 0.02);
  }, { chip: 'FASTEST KID IN TOWN ⚡', hud: pin('MAPLE STREET', ls('l06')) });
  // 19. "He landed a kickflip": the skate ramp: up, a kickflip in the air, down clean
  const tLip = w('l07', 3) - 0.15, AIR = 0.7, tLand = tLip + AIR;
  add(ls('l07') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(RAMP[0] + 6, RAMP[1], 1);
    const lipX = RAMP[0] + 2.6, landX = lipX + 9.1;
    let x, y, flip = 0, tilt = 0, air = false;
    if (T < tLip) { x = lipX - (tLip - T) * 23; y = rampY(x); tilt = y > 0 ? Math.atan2(rampY(x + 0.2) - y, 0.2) : 0; }
    else if (T < tLand) { const a = T - tLip; x = lipX + a * 13; y = 1.6 + 11.7 * a - 20 * a * a; flip = clamp((a - 0.08) / 0.4) * Math.PI * 2; air = true; }
    else { const a = T - tLand; x = landX + 12 * a - 4 * a * a; y = 0; }
    const z = RAMP[1];
    S.board.visible = true; S.board.position.set(x, y + 0.46 + (air ? Math.sin(flip / 2) * 0.5 : 0), z); S.board.rotation.set(flip, 0, tilt);
    S.put(S.kpa, x, z, Math.PI, air ? { armR: [-0.4, 0, 1.3], armL: [-0.4, 0, -1.3], legL: [-0.5, 0, 0], legR: [-0.5, 0, 0] } : { armR: [-0.3, 0, 0.9], armL: [-0.3, 0, -0.9], lean: 0.1 }, air ? 'hugeGrin' : 'determined', y + 0.55 + (air ? 0.35 : 0));
    S.hatK.visible = false;
    S.word('FLIP!', [x, y + 4.6, z - 0.6], T, tLip + 0.15, { size: 0.8, dur: 0.6, rise: 0.4 });
    [[-2, 3.0, 0, 'gasp'], [3, 2.4, 1, 'shock'], [7, 3.4, 2, 'gasp']].forEach(([dx, dz, i, f]) => S.put(S.kids[i], RAMP[0] + dx, RAMP[1] + 6 + dz, Math.PI, T > tLand ? CHEER(T, i) : { armR: [-1.6, 0, 0.3], armL: [-1.6, 0, -0.3] }, T > tLand ? 'laugh' : f));
    const cx = clamp(x, RAMP[0] - 6, RAMP[0] + 12);
    cam(C, T, 0, [cx + 0.5, 4.4, z - 14.5], null, [cx + 1.2, 2.2 + y * 0.7, z], null, 52, 0.012);
  }, { chip: 'A KICKFLIP 🛹', hud: pin('SUNNY PARK', ls('l07')) });
  // 20. "on his very first try.": he rolls up to the camera and points at it; the kids go wild
  add(w('l07', 6) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(RAMP[0] + 12, RAMP[1], 1);
    const x0 = RAMP[0] + 2.6 + 9.1, a = T - tLand, x = x0 + 12 * Math.min(a, 1.5) - 4 * Math.min(a, 1.5) ** 2, z = RAMP[1];
    S.board.visible = true; S.board.position.set(x, 0.46, z); S.board.rotation.set(0, 0, 0);
    S.put(S.kpa, x, z, Math.PI - 0.5, { armR: [-1.6, 0, -0.3], armL: [-0.3, 0, -0.9] }, 'winkGrin', 0.55);
    [[-6, 3.6, 0], [-2.5, 4.4, 1], [1, 3.6, 2]].forEach(([dx, dz, i]) => S.put(S.kids[i], x + dx, z + dz, Math.PI - 0.2, CHEER(T, i), 'laugh'));
    S.put(S.me, x - 4.4, z + 2.0, Math.PI - 0.3, CHEER(T, 3), 'starry');
    S.word('WOW!', [x - 2.8, 5.4, z + 3.0], T, w('l07', 6), { size: 0.75, dur: 0.8, rise: 0.3 });
    cam(C, T, u, [x + 4.0, 3.6, z - 10.5], [x + 3.6, 3.5, z - 9.8], [x - 1.2, 2.8, z + 1.5], null, 48, 0.01);
  }, { chip: 'FIRST TRY 🤯' });
  // 21. "He ate four ice creams": at the truck: two cones in each hand, licking left, right, left
  add(ls('l08') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(TRUCK[0], TRUCK[1] + 6, 1);
    const side = Math.sin(T * 7) > 0;
    S.put(S.kpa, TRUCK[0] - 0.4, 9.2, 0.9, { armR: [-2.1, 0, side ? -0.1 : 0.25], armL: [-2.1, 0, side ? -0.25 : 0.1], head: [0.1, side ? 0.3 : -0.3, 0] }, side ? 'lick' : 'chew');
    S.conesR.visible = S.conesL.visible = true;
    S.put(S.me, TRUCK[0] - 3.6, 9.8, 0.6, { armR: [-1.6, 0, 0.1] }, 'laugh');
    const hp = S.hand(S.me, 'R'); S.coneV.visible = true; S.coneV.position.set(hp[0], hp[1] + 0.6, hp[2]); S.coneV.rotation.set(0, 0, 0.1);
    S.word('YUM!', add3(head(S, S.kpa), [0.6, 1.5, 0]), T, w('l08', 2), { size: 0.6, dur: 0.7, rise: 0.3 });
    S.emo('🍦', add3(head(S, S.kpa), [-1.2, 1.2, 0]), T, w('l08', 3), { size: 0.6, dur: 1.0, rise: 1.2 });
    cam(C, T, u, [TRUCK[0] + 7.0, 4.6, 12.0], [TRUCK[0] + 6.4, 4.5, 11.8], [TRUCK[0] - 1.4, 3.4, 9.0], null, 46, 0.01);
  }, { chip: 'FOUR ICE CREAMS 🍦🍦🍦🍦', hud: pin('THE ICE CREAM TRUCK', ls('l08')) });
  // 22. "with no brain freeze.": close: big chomps, a smug face
  add(w('l08', 5) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(TRUCK[0], TRUCK[1] + 6, 1);
    const chomp = Math.sin(T * 9) > 0.2;
    S.put(S.kpa, TRUCK[0] - 0.4, 9.2, 0.7, { armR: [-2.2, 0, -0.15], armL: [-2.2, 0, 0.15], head: [chomp ? -0.1 : 0.05, 0, 0] }, chomp ? 'chew' : 'smug');
    S.conesR.visible = S.conesL.visible = true;
    S.word('CHOMP!', add3(head(S, S.kpa), [0.9, 0.6, 0.6]), T, w('l08', 6), { size: 0.6, dur: 0.6, rise: 0.3 });
    const f = fore(S, S.kpa, 6.6, -0.1, -0.6);
    cam(C, T, u, f, add3(f, [0, 0, -0.5]), head(S, S.kpa, -0.2), null, 40, 0.006);
  }, { chip: 'NO BRAIN FREEZE 😎' });
  // 23. "Brain freeze! Brain freeze!": hands on his head, shivering, snowflakes; I laugh
  add(ls('j1') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(TRUCK[0], TRUCK[1] + 6, 1);
    const sh = Math.sin(T * 60) * 0.06;
    S.put(S.kpa, TRUCK[0] - 0.4 + sh, 9.2, 0.7, { armR: [-2.95, 0, -0.55], armL: [-2.95, 0, 0.55], tilt: sh }, talk(T, 'j1', 'yell', 'dizzy'));
    S.put(S.me, TRUCK[0] - 3.8, 10.6, 0.8, { armR: [-0.8, 0, 0.6], armL: [-0.9, 0, -0.5], bob: Math.abs(Math.sin(T * 12)) * 0.1 }, 'laugh');
    const hp = S.hand(S.me, 'R'); S.coneV.visible = true; S.coneV.position.set(hp[0], hp[1] + 0.6, hp[2]);
    const h = head(S, S.kpa, 0.6);
    for (let q = 0; q < 4; q++) S.emo(q % 2 ? '🥶' : '❄️', add3(h, [Math.cos(q * 1.6) * 1.5, 0.4, Math.sin(q * 1.6) * 1.5]), T, ls('j1') + q * 0.35, { size: 0.55, dur: 1.0, rise: 0.8, seed: q });
    S.word('BRRR!', add3(h, [0, 1.8, 0.4]), T, ls('j1') + 0.1, { size: 0.75, dur: 1.4, rise: 0.3 });
    const f = fore(S, S.kpa, 7.2, 0.4, -1.6);
    cam(C, T, u, f, add3(f, [0, 0, -0.5]), add3(h, [-0.6, -1.2, 0]), null, 44, 0.01);
  }, { chip: '“BRAIN FREEZE!” 🥶' });
  // 24. "And on the pirate ship,": the playground ship: kids aboard; him at the bow, the sword up
  add(ls('l09') - 0.12, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(SX, SZ - 4, 1.2);
    S.put(S.kpa, SX + 5.0, SZ - 0.4, -0.8, { armR: [-2.9 + Math.sin(T * 6) * 0.15, 0, 0.3] }, 'hugeGrin', DECK_Y); S.hatK.visible = S.swordK.visible = true;
    [[SX + 1.6, SZ + 1.6, -0.5, 0], [SX - 1.8, SZ - 1.6, -0.3, 2], [SX - 3.6, SZ + 1.2, 0.1, 4]].forEach(([x, z, ry, i]) => S.put(S.kids[i], x, z, ry, CHEER(T, i), 'laugh', DECK_Y));
    S.put(S.kids[5], SX - 7.4, SZ - 1.6, -Math.PI / 2, { armR: [-2.8, 0, 0.2], armL: [-2.2, 0, -0.2] }, 'happy', 1.4);
    cam(C, T, u, [SX + 17, 10.5, SZ - 21], [SX + 15.5, 9.0, SZ - 19], [SX + 1.0, 6.2, SZ], null, 48, 0.014);
  }, { chip: 'THE PIRATE SHIP 🏴‍☠️', hud: pin('SUNNY PARK', ls('l09')) });
  // 25. "he was the best captain ever.": at the wheel (spinning it), the paper hat, the kids saluting
  add(w('l09', 5) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(SX, SZ - 4, 1.2);
    S.wheel.rotation.z = Math.sin(T * 3) * 1.2;
    S.put(S.kpa, SX - 5.0, SZ, Math.PI / 2, { armR: [-0.95, 0, -0.25 + Math.sin(T * 3) * 0.15], armL: [-0.95, 0, 0.25 + Math.sin(T * 3) * 0.15] }, 'proud', WHEEL_Y); S.hatK.visible = true;
    [[SX - 2.4, SZ + 2.0, -Math.PI / 2 - 0.5, 0], [SX - 0.4, SZ + 1.8, -Math.PI / 2 - 0.4, 2]].forEach(([x, z, ry, i]) => S.put(S.kids[i], x, z, ry, { armR: [-2.5, 0, -0.9] }, 'proud', DECK_Y));
    S.word('ARR!', add3(head(S, S.kpa), [0.5, 1.2, -0.7]), T, w('l09', 8), { size: 0.7, dur: 0.8, rise: 0.4 });
    cam(C, T, u, [SX - 0.6, DECK_Y + 2.0, SZ - 2.8], [SX - 1.0, DECK_Y + 2.1, SZ - 2.5], [SX - 5.0, WHEEL_Y + 2.9, SZ], null, 48, 0.01);
  }, { chip: 'CAPTAIN GRANDPA 🏴‍☠️' });
  // 26. "Arr! Walk the plank, matey!": me on the plank, arms out; him behind with the sword; I jump into the sandbox
  const tJump = ls('j2') + 1.0;
  add(ls('j2') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(SX, SZ - 6, 1.2);
    S.put(S.kpa, PLANK[0] - 0.4, PLANK[1] + 1.2, Math.PI, { armR: [-1.6, 0, 0.1], armL: [-2.6, 0, -0.4] }, talk(T, 'j2', 'yell', 'hugeGrin'), DECK_Y); S.hatK.visible = S.swordK.visible = true;
    let mx = PLANK[0], mz, my, pose, f;
    if (T < tJump) { const k = clamp((T - ls('j2') + 0.1) / 1.0); mz = lerp(PLANK[1] - 0.6, PLANK[2] + 0.5, k); my = DECK_Y + 0.13; pose = { armR: [0, 0, 1.4 + Math.sin(T * 7) * 0.25], armL: [0, 0, -1.4 + Math.sin(T * 7) * 0.25], walk: T * 6, walkAmp: 0.25, tilt: Math.sin(T * 5) * 0.12 }; f = 'nervousGrin'; }
    else { const a = Math.min(T - tJump, 0.45), k = a / 0.45; mz = lerp(PLANK[2] + 0.5, SAND[1] - 0.6, k); my = Math.max(0.5 + (k >= 1 ? -1.36 * 0.72 + 0.4 : 0), lerp(DECK_Y + 0.13, 0.5, k) + Math.sin(k * Math.PI) * 1.6); pose = k < 1 ? CHEER(T, 0) : SIT({ armR: [-2.6, 0, 0.5], armL: [-2.6, 0, -0.5] }); f = 'laugh'; }
    S.put(S.me, mx, mz, Math.PI, pose, f, my);
    S.sand([PLANK[0], 0.6, SAND[1] - 0.6], T, tJump + 0.45, { cnt: 22, dur: 0.8, speed: 3, up: 5, g: 16, size: 1, seed: 3 });
    S.word('FWUMP!', [PLANK[0] + 1.2, 3.0, SAND[1] - 1.4], T, tJump + 0.45, { size: 0.75, dur: 0.7, rise: 0.4 });
    S.word('ARR!', add3(head(S, S.kpa), [0.8, 1.6, 0]), T, ls('j2'), { size: 0.65, dur: 0.6, rise: 0.3 });
    cam(C, T, u, [PLANK[0] - 9.5, 6.4, SAND[1] - 9.0], [PLANK[0] - 9.0, 6.0, SAND[1] - 8.4], [PLANK[0] + 0.2, 3.6, PLANK[2] + 1.6], null, 48, 0.012);
  }, { chip: '“WALK THE PLANK, MATEY!” 🏴‍☠️' });

  // ======================= SUNSET =======================
  // 27. "At sunset,": the hill, the old oak against a huge low sun; two little figures at the bottom
  add(ls('l10') - 0.15, 'town', GOLD, (T, t, u, S, C) => {
    R(S, T); S.setMood(1); S.light(HX + 20, HZ, 1.3);
    const x0 = HX + 56 - t * 3;
    onHill(S, S.kpa, x0, HZ + 1.0, -Math.PI / 2, walkP(T, 8, 0.5), 'happy');
    onHill(S, S.me, x0 + 1.8, HZ + 2.4, -Math.PI / 2, walkP(T + 0.5, 8, 0.5), 'happy');
    const from = [HX + 104, 7.5, HZ + 12], to = [HX, 20, HZ];
    sunOn(S, from, [HX - 2, 0, HZ - 7], 4.0);
    cam(C, T, u, from, [HX + 100, 7.2, HZ + 11.6], to, [HX + 4, 19, HZ], 36, 0.01);
  }, { chip: 'AT SUNSET 🌅', hud: pin('THE OLD OAK', ls('l10')) });
  // 28. "he took me up the hill": side on, walking up; he's got me by the hand
  add(w('l10', 2) - 0.1, 'town', GOLD, (T, t, u, S, C) => {
    R(S, T); S.setMood(1);
    const x = HX + 30 - t * 6;
    S.light(x, HZ, 1);
    onHill(S, S.kpa, x - 1.6, HZ - 0.2, -Math.PI / 2, walkP(T, 8, 0.5, { armR: [0.5, 0, 0.2] }), 'happy');
    onHill(S, S.me, x, HZ + 0.6, -Math.PI / 2, walkP(T + 0.4, 8, 0.5, { armL: [-0.5, 0, -0.2] }), 'happy');
    const from = [x + 1.0, hY(x, HZ) + 5.0, HZ + 15.5];
    sunOn(S, from, [x - 30, 0, HZ + 6], 6.5);
    cam(C, T, 0, from, null, [x - 2.0, hY(x, HZ) + 2.8, HZ], null, 44, 0.01);
  }, { chip: 'UP THE HILL ⛰️' });
  // 29. "to the old oak tree.": from behind us at the top: the big oak and the sun through its branches
  add(w('l10', 8) - 0.1, 'town', GOLD, (T, t, u, S, C) => {
    R(S, T); S.setMood(1); S.light(HX, HZ, 1);
    const x = HX + 13 - t * 2.2;
    onHill(S, S.kpa, x, HZ - 1.2, -Math.PI / 2 - 0.1, walkP(T, 7, 0.4), 'happy');
    onHill(S, S.me, x + 0.6, HZ + 1.2, -Math.PI / 2 + 0.1, walkP(T + 0.4, 7, 0.4, { head: [-0.3, 0, 0] }), 'starry');
    const from = [HX + 31, hY(HX + 31, HZ) + 3.6, HZ + 3.5];
    sunOn(S, from, [HX, 0, HZ - 9], 3.5);
    cam(C, T, u, from, [HX + 29.5, hY(HX + 29.5, HZ) + 3.4, HZ + 3.3], [HX, HILL_H + 12, HZ], [HX, HILL_H + 13, HZ], 50, 0.01);
  }, { chip: 'THE OLD OAK 🌳' });
  // 30. "And he dug up": by the roots, digging; dirt flying; me watching
  add(le('l10') + 0.1, 'town', GOLD, (T, t, u, S, C) => {
    R(S, T); S.setMood(1.05); S.light(HOLE[0], HOLE[1], 1);
    S.hole.visible = true;
    const dig = Math.sin(T * 10);
    sitHill(S, S.kpa, HOLE[0] - 1.6, HOLE[1], Math.PI / 2, { armR: [-1.1 + dig * 0.4, 0, -0.1], armL: [-0.9, 0, 0.2], lean: 0.35 }, 'determined'); S.trowel.visible = true;
    sitHill(S, S.me, HOLE[0] + 0.6, HOLE[1] - 2.6, 0.2, { head: [0.25, 0, 0] }, 'gasp');
    for (let q = 0; q < 4; q++) S.dirt([HOLE[0], hY(...HOLE) + 0.4, HOLE[1]], T, ls('l11') + q * 0.45, { cnt: 6, dur: 0.7, speed: 3, up: 6, g: 18, size: 0.65, seed: q + 1, dir: [0.6, 0, 0.5] });
    S.word('DIG DIG', [HOLE[0] + 1.2, hY(...HOLE) + 4.2, HOLE[1] + 1.0], T, ls('l11'), { size: 0.6, dur: 1.2, rise: 0.3 });
    const from = [HOLE[0] + 7.5, hY(...HOLE) + 4.0, HOLE[1] + 5.5];
    sunOn(S, from, [HOLE[0] - 4, 0, HOLE[1] - 1], 4.2);
    cam(C, T, u, from, [HOLE[0] + 6.0, hY(...HOLE) + 3.4, HOLE[1] + 4.5], [HOLE[0] - 0.6, hY(...HOLE) + 1.4, HOLE[1] + 0.8], null, 46, 0.008);
  }, { chip: 'HE STARTED DIGGING ⛏️' });
  // 31. "a rusty old lunch box.": he pulls it up out of the hole: clunk, dirt falling off
  add(w('l11', 6) - 0.1, 'town', GOLD, (T, t, u, S, C) => {
    R(S, T); S.setMood(1.05); S.light(HOLE[0], HOLE[1], 1);
    S.hole.visible = true;
    const k = easeOut(clamp(t / 0.6));
    sitHill(S, S.kpa, HOLE[0] - 1.6, HOLE[1], Math.PI / 2, { armR: [lerp(-0.9, -1.5, k), 0, -0.2], armL: [lerp(-0.9, -1.5, k), 0, 0.2], lean: lerp(0.4, 0.05, k) }, k > 0.6 ? 'gasp' : 'determined');
    const a = S.hand(S.kpa, 'R'), b = S.hand(S.kpa, 'L');
    S.box.visible = true; S.box.position.set((a[0] + b[0]) / 2 + 0.25, (a[1] + b[1]) / 2 - 0.75, (a[2] + b[2]) / 2); S.box.rotation.set(0, Math.PI / 2, 0); S.box.scale.setScalar(0.62);
    S.dirt(add3(S.box.position.toArray(), [0, 0.2, 0]), T, ls('l11') + 1.05, { cnt: 10, dur: 0.8, speed: 1.2, up: 1, g: 14, size: 0.8, seed: 9 });
    S.word('CLUNK!', add3(S.box.position.toArray(), [0.4, 1.2, 1.2]), T, w('l11', 7), { size: 0.5, dur: 0.6, rise: 0.3 });
    S.stars(add3(S.box.position.toArray(), [0, 0.8, 0]), T, w('l11', 5), { cnt: 6, dur: 0.7, spread: 1.2, size: 0.3 });
    const B = S.box.position;
    const from = [B.x + 6.2, B.y + 2.0, B.z + 2.4];
    sunOn(S, from, [B.x - 3, 0, B.z - 1.6], 3.5);
    cam(C, T, u, from, [B.x + 5.6, B.y + 1.9, B.z + 2.1], [B.x - 0.6, B.y + 1.2, B.z], null, 42, 0.006);
  }, { chip: 'A RUSTY OLD LUNCH BOX 🧰' });
  // 32. "I buried this when I was ten.": the two of us against the trunk; the box on his lap; the sun behind us
  const lap = (S, c, s = 0.8) => { const r = c.root.rotation.y, p = c.root.position; return [p.x + Math.sin(r) * 1.0 * s, p.y + 1.36 * (c.o.scale ?? 1) + 0.2, p.z + Math.cos(r) * 1.0 * s]; };
  add(ls('j3') - 0.15, 'town', GOLD, (T, t, u, S, C) => {
    R(S, T); S.setMood(1.1); S.light(HX, HZ, 1);
    sitHill(S, S.kpa, KSPOT[0], KSPOT[1], Math.PI / 2 + 0.15, { armR: [-0.8, 0, 0.1], armL: [-0.8, 0, -0.1], head: [0.25, -0.2, 0] }, talk(T, 'j3', 'softTalk', 'smile'));
    sitHill(S, S.me, MSPOT[0], MSPOT[1], Math.PI / 2 - 0.3, { head: [0.1, -0.5, 0] }, 'neutral');
    S.box.visible = true; S.box.position.set(...lap(S, S.kpa)); S.box.rotation.set(0, Math.PI / 2 + 0.15, 0); S.box.scale.setScalar(0.62);
    const from = [HX + 10.5, HILL_H + 1.8, HZ + 1.6];
    sunOn(S, from, [HX - 4, 0, HZ - 4.5], 2.2);
    cam(C, T, u, from, [HX + 9.8, HILL_H + 1.7, HZ + 1.4], [HX + 2.4, HILL_H + 1.5, HZ + 0.2], null, 44, 0.006);
  }, { chip: '“I BURIED THIS WHEN I WAS TEN.”' });
  // 33. "For my best friend.": close on him, looking at the box
  add(w('j3', 7) - 0.1, 'town', GOLD, (T, t, u, S, C) => {
    R(S, T); S.setMood(1.12); S.light(HX, HZ, 1);
    sitHill(S, S.kpa, KSPOT[0], KSPOT[1], Math.PI / 2 + 0.15, { armR: [-0.8, 0, 0.1], armL: [-0.8, 0, -0.1], head: [0.45, -0.1, 0] }, talk(T, 'j3', 'softTalk', 'sweet'));
    S.box.visible = true; S.box.position.set(...lap(S, S.kpa)); S.box.rotation.set(0, Math.PI / 2 + 0.15, 0); S.box.scale.setScalar(0.62);
    const f = fore(S, S.kpa, 5.2, 0.5, 1.0);
    sunOn(S, f, add3(head(S, S.kpa), [0, 0, -3.0]), 2.0);
    cam(C, T, u, f, add3(f, [-0.5, 0, 0]), head(S, S.kpa, -0.6), null, 40, 0.005);
  }, { chip: '“FOR MY BEST FRIEND.” 💛' });
  // 34. "I just never found one.": closer; his eyes go wet; me beside him
  add(w('j3', 11) - 0.1, 'town', GOLD, (T, t, u, S, C) => {
    R(S, T); S.setMood(1.15); S.light(HX, HZ, 1);
    sitHill(S, S.kpa, KSPOT[0], KSPOT[1], Math.PI / 2 + 0.15, { armR: [-0.8, 0, 0.1], armL: [-0.8, 0, -0.1], head: [0.5, -0.05, 0] }, talk(T, 'j3', 'tearyTalk', 'teary'));
    sitHill(S, S.me, MSPOT[0], MSPOT[1], Math.PI / 2 - 0.3, { head: [0.05, -0.75, 0] }, 'worried');
    S.box.visible = true; S.box.position.set(...lap(S, S.kpa)); S.box.rotation.set(0, Math.PI / 2 + 0.15, 0); S.box.scale.setScalar(0.62);
    const f = fore(S, S.kpa, 6.2, 0.6, 1.7);
    sunOn(S, f, add3(head(S, S.kpa), [0, 0, -2.0]), 1.8);
    cam(C, T, u, f, add3(f, [-0.5, -0.05, 0.1]), add3(head(S, S.kpa, 0.1), [0, 0, 0.8]), null, 40, 0.005);
  }, { chip: '“I JUST NEVER FOUND ONE.”' });
  // 35. "Inside was a blue marble.": the lid opens: the marble glows
  add(ls('l12') - 0.12, 'town', GOLD, (T, t, u, S, C) => {
    R(S, T); S.setMood(1.15); S.light(HX, HZ, 1);
    const B = [HX + 4.6, hY(HX + 4.6, HZ + 0.2), HZ + 0.2];
    S.box.visible = true; S.box.position.set(...B); S.box.rotation.set(0, Math.PI / 2, 0); S.box.scale.setScalar(1);
    const k = easeOut(clamp((t - 0.15) / 0.45)); S.box.lid.rotation.x = -1.95 * k;
    const m = S.box.marble.getWorldPosition(new THREE.Vector3()).toArray();
    if (k > 0.3) S.glow(m, 1.4 + Math.sin(T * 4) * 0.2, 0.6 * clamp((k - 0.3) * 2), 0, 0x6ab4ff);
    S.stars(add3(m, [0, 0.3, 0]), T, ls('l12') + 0.5, { cnt: 6, dur: 0.8, spread: 0.9, size: 0.22, colors: [0x8fe0ff, 0xffffff] });
    cam(C, T, u, add3(B, [1.9, 4.4, 0.7]), add3(B, [1.6, 3.9, 0.6]), add3(B, [0.1, 0.35, 0.05]), null, 40, 0.004);
  }, { chip: 'A BLUE MARBLE 🔵' });
  // 36. "And a note.": he lifts out the folded note; we lean in
  add(w('l12', 5) - 0.1, 'town', GOLD, (T, t, u, S, C) => {
    R(S, T); S.setMood(1.18); S.light(HX, HZ, 1);
    sitHill(S, S.kpa, KSPOT[0], KSPOT[1], Math.PI / 2 + 0.15, { armR: [-1.5, 0, -0.15], armL: [-1.5, 0, 0.15], head: [0.35, 0, 0] }, 'sweet');
    sitHill(S, S.me, MSPOT[0] - 0.1, MSPOT[1] - 0.3, Math.PI / 2 - 0.4, { head: [0.3, -0.5, 0], lean: 0.15 }, 'gasp');
    const a = S.hand(S.kpa, 'R'), b = S.hand(S.kpa, 'L');
    S.note.visible = true; S.note.scale.setScalar(0.32); S.note.position.set((a[0] + b[0]) / 2 + 0.05, (a[1] + b[1]) / 2 + 0.35, (a[2] + b[2]) / 2);
    const from = [HX + 8.6, HILL_H + 2.6, HZ - 4.4]; S.note.lookAt(from[0], from[1], from[2]);
    sunOn(S, from, [HX - 4, 0, HZ + 2], 1.6);
    cam(C, T, u, from, [HX + 8.0, HILL_H + 2.5, HZ - 4.0], [HX + 3.0, HILL_H + 1.8, HZ + 0.1], null, 40, 0.005);
  }, { chip: 'AND A NOTE 📝' });
  // 37. "To my best friend... whoever you are.": the note, over his shoulder; a slow push
  add(ls('l13') - 0.15, 'town', GOLD, (T, t, u, S, C) => {
    R(S, T); S.setMood(1.22); S.light(HX, HZ, 1);
    const P = [HX + 6.0, HILL_H + 1.8, HZ + 0.4];
    S.note.visible = true; S.note.scale.setScalar(0.3); S.note.position.set(...P);
    const cp = [P[0] - 1.9, P[1] + 2.5, P[2] + 0.1], cp2 = [P[0] - 1.6, P[1] + 2.1, P[2] + 0.08];
    S.note.lookAt(cp[0], cp[1], cp[2]);
    S.glow(add3(P, [0.5, 0.4, -0.4]), 3.0, 0.18, 0, 0xffc890);
    cam(C, T, u, cp, cp2, P, null, 40, 0.003);
  }, { chip: '“TO MY BEST FRIEND... WHOEVER YOU ARE.” 💛' });
  // 38. "Then the sun went down.": a silhouette under the oak; the sun sinks; at "down" he's old again (softly)
  const tOld = w('l14', 4);
  add(ls('l14') - 0.2, 'town', GOLD, (T, t, u, S, C) => {
    const k = clamp(t / 1.5);
    R(S, T); S.setMood(1 + 0.75 * k); S.light(HX, HZ, 1);
    if (T < tOld) sitHill(S, S.kpa, KSPOT[0], KSPOT[1], Math.PI / 2 + 0.15, { head: [0.1, -0.4, 0] }, 'sweet');
    else sitHill(S, S.gpa, KSPOT[0] + 0.3, KSPOT[1] - 0.2, Math.PI / 2 + 0.15, { head: [0.1, -0.4, 0] }, 'sweet');
    sitHill(S, S.me, MSPOT[0], MSPOT[1], Math.PI / 2 - 0.3, { head: [0.1, -0.4, 0] }, 'neutral');
    S.poof(add3(head(S, T < tOld ? S.kpa : S.gpa, 0), [0, -0.8, 0]), T, tOld, 0.8, false);
    const from = [HX + 64, 16.0, HZ + 16];
    sunOn(S, from, [HX - 1, 0, HZ - 1.5], lerp(3.2, -1.2, k), 1 - clamp((k - 0.8) / 0.2) * 0.6);
    cam(C, T, u, from, [HX + 62, 15.8, HZ + 15.5], [HX + 1, HILL_H + 8, HZ], null, 30, 0.005);
  }, { chip: 'THEN THE SUN WENT DOWN 🌇' });
  // 39. "Guess I found you.": dusk, fireflies; Grandpa (old again) beside me; he presses the marble into my hand
  add(ls('g2') - 0.15, 'town', DUSK, (T, t, u, S, C) => {
    R(S, T); S.setMood(1.9); S.light(HX, HZ, 1);
    sitHill(S, S.gpa, HX + 2.9, HZ - 0.9, 0.75, { head: [0.2, 0.1, 0], armL: [-1.1, 0, 0.2] }, talk(T, 'g2', 'tearyTalk', 'gladCry'));
    sitHill(S, S.me, HX + 2.7, HZ + 0.7, Math.PI - 0.7, { head: [-0.15, 0, 0], armR: [-1.1, 0, -0.2], tilt: T > w('g2', 3) ? -0.12 : 0 }, T > w('g2', 2) ? 'gladCry' : 'shock');
    S.marbleMe.visible = true;
    const m = S.marbleMe.getWorldPosition(new THREE.Vector3()).toArray(); S.glow(m, 1.0, 0.5, 0, 0x6ab4ff);
    const f = [HX + 12.5, HILL_H + 3.0, HZ - 0.2];
    cam(C, T, u, f, [HX + 11.5, HILL_H + 2.9, HZ - 0.15], [HX + 2.8, HILL_H + 2.0, HZ - 0.1], null, 46, 0.004);
  }, { chip: '“GUESS I FOUND YOU.” 💛' });
  // 40. "I keep that marble in my pocket.": the marble held up to the first stars; then into my pocket
  add(ls('l15') - 0.15, 'town', DUSK, (T, t, u, S, C) => {
    R(S, T); S.setMood(2); S.light(HX, HZ, 1);
    const down = clamp((T - w('l15', 6)) / 0.3);
    const x = HX + 7.4, z = HZ + 1.6;
    onHill(S, S.me, x, z, Math.PI / 2, { armR: [lerp(-2.3, -0.25, down), 0, lerp(-0.1, -0.25, down)], head: [lerp(-0.35, 0, down), 0, 0] }, 'sweet');
    S.marbleMe.visible = down < 0.95;
    const m = S.marbleMe.getWorldPosition(new THREE.Vector3()).toArray();
    S.glow(m, 1.3 + Math.sin(T * 5) * 0.2, 0.7 * (1 - down), 0, 0x6ab4ff);
    S.stars(m, T, w('l15', 2), { cnt: 6, dur: 0.8, spread: 0.8, size: 0.2, colors: [0x8fe0ff, 0xffffff] });
    const h = head(S, S.me);
    cam(C, T, u, [h[0] + 4.6, h[1] - 1.4, h[2] - 1.4], [h[0] + 4.1, h[1] - 1.3, h[2] - 1.2], [h[0] + 0.6, h[1] + 0.2, h[2] - 0.1], null, 42, 0.004);
  }, { chip: 'IN MY POCKET 🔵' });
  // 41. "And next year...": one year later, bright day, the pirate ship: Grandpa on the deck... POOF: ten again
  const tP3 = w('l15', 9);
  add(w('l15', 7) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(SX, SZ - 4, 1.2);
    if (T < tP3) S.put(S.gpa, SX + 1.0, SZ - 1.0, Math.PI + 0.35, { armR: [-0.5, 0, 0.3] }, 'smile', DECK_Y);
    else S.put(S.kpa, SX + 1.0, SZ - 1.0, Math.PI + 0.35, CHEER(T, 1), 'hugeGrin', DECK_Y);
    S.put(S.me, SX - 1.8, SZ - 1.4, Math.PI - 0.35, { armR: [-1.5, 0, 0.1] }, T > tP3 + 0.2 ? 'laugh' : 'happy', DECK_Y); S.hatHeld.visible = true;
    S.poof(add3(head(S, T < tP3 ? S.gpa : S.kpa, 0), [0, -1.2, 0]), T, tP3, 1.1);
    cam(C, T, u, [SX - 0.6, 8.2, SZ - 12.5], [SX - 0.5, 8.0, SZ - 11.8], [SX - 0.4, 5.8, SZ - 1.2], null, 46, 0.012);
  }, { chip: 'NEXT YEAR... 🏴‍☠️', hud: pin('SUNNY PARK', w('l15', 7)) });
  // 42. "I'm the pirate captain.": me at the wheel in the paper hat, the sword up; him saluting; confetti; pull back
  add(w('l15', 10) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(SX, SZ - 4, 1.3);
    S.wheel.rotation.z = Math.sin(T * 2.5) * 0.9;
    S.put(S.me, SX - 5.0, SZ, Math.PI / 2 - 0.3, { armR: [-2.9 + Math.sin(T * 6) * 0.1, 0, 0.3], armL: [-1.4, 0, 0.2] }, 'hugeGrin', WHEEL_Y); S.hatMe.visible = S.swordMe.visible = true;
    S.put(S.kpa, SX - 2.4, SZ + 1.8, -2.2, { armR: [-2.5, 0, -0.9] }, T > w('l15', 13) ? 'laugh' : 'proud', DECK_Y);
    [[SX + 1.4, SZ + 1.4, -1.2, 0], [SX + 2.6, SZ - 1.6, -0.8, 2], [SX + 4.6, SZ + 0.2, -1.4, 4]].forEach(([x, z, ry, i]) => S.put(S.kids[i], x, z, ry, CHEER(T, i), 'laugh', DECK_Y));
    S.confetti([SX - 2, 13, SZ - 1], T, w('l15', 12), { cnt: 70, dur: 3.5, speed: 6, up: 3, g: 3, drag: 1.2, size: 1.1, seed: 5 });
    S.word('ARR!', add3(head(S, S.me), [0.6, 1.8, -1.2]), T, w('l15', 12), { size: 0.75, dur: 0.9, rise: 0.4 });
    const kq = (q) => ease(clamp((q - 0.25) / 0.75));
    cam(C, T, u, [SX + 1.6, 6.6, SZ - 5.6], [SX + 9, 15, SZ - 27], [SX - 4.6, 6.8, SZ + 0.2], [SX - 0.5, 6.0, SZ], 46, 0.008, kq);
  }, { chip: 'I’M THE PIRATE CAPTAIN 🏴‍☠️' });

  return { shots };
}
