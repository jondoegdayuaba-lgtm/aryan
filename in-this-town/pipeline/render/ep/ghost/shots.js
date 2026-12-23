// Shot list for "In This Town - Ghost Boy" (Part 28). Bright Roblox style, cuts every 1–3 s, label chips and a location
// pin (📍) in the "EVERY X = Y" rule format. Getting scared: a shocked face, a POOF, and the body fades away; what you
// wear on your head, your glasses, your shoes and whatever you hold stay, floating. Being brave brings you back.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeTown, makeRooms, makeStorm, NWALK, SWALK, BENCHP, BAKERY, OURS, SLIDE, DECK_Y, PUP, SCHOOL, FAIR,
  THEATER, BARB, HALLR, BED, GYM, SHALL, HOUSE, WOODS0, CREEK, BRIDGE_Y, trailX } from './sets.js';

export const makers = { town: () => makeTown(), rooms: () => makeRooms(), storm: () => makeStorm() };
export const captionStyle = { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.35,
  emoji: { scared: '😱', invisible: '👻', spider: '🕷️', bakery: '🥐', hats: '🎩', haunted: '🏚️', shoes: '👟', movie: '🎬', think: '🤔', theo: '👦',
    everything: '😰', dogs: '🐶', dark: '🌑', haircuts: '💇', slide: '🛝', backpack: '🎒', school: '🏫', picture: '📸', photo: '📸', chair: '🪑',
    ghost: '👻', boo: '👻', biscuit: '🐶', dog: '🐶', friend: '❤️', storm: '⛈️', thunder: '⚡', woods: '🌲', flashlights: '🔦', dad: '👨',
    weird: '😮', hands: '🙌', face: '🙂', brave: '💪', bridge: '🌉', shaking: '🥶', buddy: '🐶', smile: '😁', yearbook: '📒', now: '😏' } };
export const chipStyle = { y: 0.155 };
export const style = { roblox: true };

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s;
  const le = (id) => line(id).e;
  const w = (id, i) => line(id).words[i].s;
  const we = (id, i) => { const L = line(id); return L.words[i].e ?? (i + 1 < L.words.length ? L.words[i + 1].s : L.e); };
  const D = TL.duration;

  const cam = (C, T, u, a, b, la, lb, fov = 45, shake = 0.02, e = ease, roll = 0) => {
    const k = e(clamp(u));
    const p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    const s = shake;
    C.position.set(p[0] + noise1(T * 0.9, 1) * s, p[1] + noise1(T * 0.8, 2) * s, p[2] + noise1(T * 0.7, 3) * s);
    C.up.set(0, 1, 0);
    C.lookAt(l[0] + noise1(T * 0.6, 4) * s * 0.6, l[1] + noise1(T * 0.5, 5) * s * 0.6, l[2]);
    if (roll) C.rotateZ(roll);
    C.fov = fov; C.near = 0.05; C.far = 5000; C.updateProjectionMatrix();
  };
  const shots = [];
  const add = (start, set, fx, run, extra = {}) => shots.push({ start, set, fx, run, ...extra });
  const DAY = { exposure: 1.02, bloom: [0.4, 0.5, 0.85], vignette: 0.2, sat: 1.18 };
  const HOME = { exposure: 1.0, bloom: [0.4, 0.5, 0.85], vignette: 0.28, sat: 1.15 };
  const DARK = { exposure: 1.0, bloom: [0.7, 0.55, 0.72], vignette: 0.45, sat: 1.15 };
  const PHOTO = { exposure: 1.0, bloom: [0.08, 0.3, 0.98], vignette: 0.0, sat: 1.15 };
  const STORM = { exposure: 1.15, bloom: [0.55, 0.5, 0.78], vignette: 0.42, sat: 1.05 };

  // ---------- helpers ----------
  const E = Math.PI / 2, W = -Math.PI / 2, N = Math.PI;    // facing east (+x) / west (-x) / north (-z); 0 = south (+z)
  const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const walkP = (T, rate = 8, amp = 0.55, x = {}) => ({ walk: T * rate, walkAmp: amp, ...x });
  const SIT = (x = {}) => ({ sit: true, armL: [-0.55, 0, 0.12], armR: [-0.55, 0, -0.12], ...x });
  const seatY = (top, s) => top - 1.36 * s;
  const talk = (T, id, open = 'happy', closed = 'smile') => {
    const L = line(id); if (T < L.s || T > L.e) return closed;
    for (let i = 0; i < L.words.length; i++) { const s = L.words[i].s, e = we(id, i); if (T >= s && T < e) return (T - s) / Math.max(0.08, e - s) < 0.6 ? open : closed; }
    return closed;
  };
  const jit = (T, a = 0.05) => Math.sin(T * 27) * a + Math.sin(T * 41) * a * 0.5;
  const pin = (text, t0 = null) => (T) => ({ icon: '📍', text, pop: t0 != null && T >= t0 && T - t0 < 1 ? T - t0 : null });
  const tip = (c, fwd = 0, side = 0) => { c.root.rotation.order = 'YXZ'; c.root.rotation.x = fwd; c.root.rotation.z = side; };
  // ----- getting scared -----
  // how gone someone is: 0 until t0, then fading out over d
  const gone = (T, t0, d = 0.3) => (T < t0 ? 0 : easeOut(clamp((T - t0) / d)));
  const back = (T, t0, d = 0.4) => 1 - gone(T, t0, d);
  // the jump of fright: arms up, a little hop back
  const FRIGHT = (k, x = {}) => ({ armR: [-2.4 * k, 0, 0.5 * k], armL: [-2.4 * k, 0, -0.5 * k], lean: -0.18 * k, head: [-0.15 * k, 0, 0], ...x });
  const TREMBLE = (T, a = 0.04, x = {}) => ({ armR: [-0.5 + jit(T, a), 0, 0.3], armL: [-0.5 + jit(T + 1, a), 0, -0.3], tilt: jit(T + 2, a * 0.4), head: [0.05, jit(T + 3, a), 0], ...x });
  // a scared person vanishing at tv: the fright (from tv - 0.25), the poof, the fade (head/body/arms/legs; hats, glasses, shoes stay)
  const scare = (S, c, T, tv, { poofAt = null, size = 1.4, seed = 1, word = false } = {}) => {
    const g = gone(T, tv, 0.28);
    c.ghost(g);
    if (poofAt || g > 0) { const p = poofAt ?? S.headAt(c); S.poof([p[0], p[1] - 0.6, p[2]], T, tv, { size, seed, word }); }
    return g;
  };
  const DOWN = (x = {}) => ({ armR: [0.05, 0, -0.06], armL: [0.05, 0, 0.06], ...x });
  // the rain and the lightning (storm set): flashes at the times given
  const storm = (S, C, T, { rain = 1, bolts = [], at = [-40, 110, -120], size = 70, clear = 0 } = {}) => {
    S.rain(C, T, rain);
    let k = 0;
    for (const t0 of bolts) { const a = T - t0; if (a >= 0 && a < 0.5) k = Math.max(k, a < 0.06 ? 1 : a < 0.12 ? 0.3 : a < 0.18 ? 0.85 : Math.max(0, 0.85 * (1 - (a - 0.18) / 0.32))); }
    S.flash(k, at, size); S.clear(clear);
    return k;
  };
  const RAIN_T = (k) => ({ exposure: 1.15 + 0.5 * k });

  // ======================= THE RULE =======================
  // 1. "In this town, every time you get scared, you turn invisible.": a man on a park bench reading the paper; a spider comes down on a thread
  const [BX, BZ] = BENCHP;
  const tSp = w('l01', 7) - 0.04, tV1 = w('l01', 9) - 0.02;
  const benchMan = (S, T, f) => S.put(S.bench, BX, BZ - 0.2, N, SIT({ armR: [-1.2, 0, 0.32], armL: [-1.2, 0, -0.32], head: [0.22, 0, 0] }), f, seatY(1.8, 1.0));
  // the paper, held open in front of him (it stays put when he vanishes, then drifts)
  const paperAt = (S, T, fr = 0, drift = 0) => { S.paper.visible = true; S.paper.position.set(BX + 0.05, 3.7 + 1.2 * fr + drift * 0.2 * Math.sin(T * 2), BZ - 1.9 - 0.4 * fr); S.paper.rotation.set(0.32 - 0.5 * fr, Math.PI, 0.1 * fr + drift * 0.05 * Math.sin(T * 1.6)); };
  add(0, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.sunAt(BX, BZ, 0.8);
    benchMan(S, T, 'smile'); paperAt(S, T);
    const hd = S.headAt(S.bench);
    const y = lerp(hd[1] + 9, hd[1] + 0.2, easeOut(clamp((T - 0.3) / 1.3)));
    S.spiderAt(hd[0] - 1.5, y, hd[2] - 1.4, hd[1] + 14, T);
    cam(C, T, u, [BX + 5.5, 6.6, BZ - 17.5], [BX + 3.8, 6.0, BZ - 14.5], [BX - 0.4, 4.6, BZ], [BX - 0.4, 5.0, BZ], 44, 0.012);
  }, { chip: 'EVERY TIME YOU GET SCARED = YOU TURN INVISIBLE' });
  // 2. close: the spider right in his face; EEK; POOF: a top hat, glasses and a newspaper, still reading
  add(1.55, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.sunAt(BX, BZ, 0.8);
    const fr = clamp((T - tSp) / 0.2);
    const f = T < tSp ? 'stare' : 'scream';
    S.put(S.bench, BX, BZ - 0.2, N, SIT({ armR: [-1.25 - 0.6 * fr, 0, 0.32 + 0.2 * fr], armL: [-1.25 - 0.6 * fr, 0, -0.32 - 0.2 * fr], head: [0.22 - 0.4 * fr, 0, 0], lean: -0.12 * fr }), f, seatY(1.8, 1.0) + 0.3 * fr);
    paperAt(S, T, smooth(tV1 - 0.05, tV1 + 0.4, T), T > tV1 ? 1 : 0);
    const hd = S.headAt(S.bench);
    S.spiderAt(BX - 1.5, hd[1] + 0.1 + Math.sin(T * 3) * 0.15, BZ - 1.6, hd[1] + 12, T);
    if (T > tSp && T < tV1) S.word('EEK!', [BX - 1.8, hd[1] + 1.8, BZ - 1], T, tSp, { size: 1.0, dur: 0.7 });
    scare(S, S.bench, T, tV1, { size: 1.6, seed: 2, word: true });
    cam(C, T, u, [BX + 2.2, 6.4, BZ - 11.5], [BX + 1.6, 6.2, BZ - 10.2], [BX - 0.5, 5.2, BZ], null, 42, 0.014);
  }, { chip: 'YOU TURN INVISIBLE 👻' });

  // 3. "One spider at the bakery...": the line out the door; the spider drops from the awning in front of the first lady
  const LX = (i) => BAKERY[0] + 8.4 + i * 2.7, LZ = NWALK - 0.4;
  const tB0 = w('l02', 1) - 0.05, tBv = w('l02', 5);
  const lineUp = (S, T, scared = -1) => S.line.forEach((c, i) => {
    const tv = tBv + i * 0.16;
    const fr = clamp((T - (tv - 0.3)) / 0.2);
    S.put(c, LX(i), LZ + (i % 2) * 0.3, W, scared >= 0 && fr > 0 ? FRIGHT(fr) : { head: [0, 0.15 * Math.sin(T + i), 0], armR: [0.1, 0, -0.08], armL: [0.1, 0, 0.08] },
      scared >= 0 && fr > 0 ? 'scream' : ['smile', 'happy', 'smile', 'neutral', 'smile'][i]);
    if (scared >= 0) scare(S, c, T, tv, { size: 1.2, seed: 10 + i });
    if (scared >= 0 && T > tv + 0.3) c.root.position.y += 0.15 * Math.sin(T * 3 + i);
  });
  add(ls('l02') - 0.08, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.sunAt(BAKERY[0] + 14, BAKERY[1] + 6, 0.8);
    lineUp(S, T, -1);
    const y = lerp(8.2, 5.4, easeOut(clamp((T - tB0) / 0.9)));
    S.spiderAt(LX(0) - 1.6, y, LZ + 0.1, 8.6, T, E);
    cam(C, T, u, [LX(2) + 2, 7.0, LZ + 21], [LX(0) + 1.5, 5.8, LZ + 12.5], [LX(1) + 0.5, 5.4, LZ - 1], [LX(0) - 0.8, 5.6, LZ], 44, 0.012);
  }, { chip: 'ONE SPIDER AT THE BAKERY...', hud: pin('THE BAKERY', ls('l02')) });
  // 4. the whole line: POOF POOF POOF; just floating hats
  add(w('l02', 5) - 0.12, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.sunAt(BAKERY[0] + 14, BAKERY[1] + 6, 0.8);
    lineUp(S, T, 1);
    S.spiderAt(LX(0) - 1.6, 5.4 + Math.sin(T * 2) * 0.1, LZ + 0.1, 8.6, T, E);
    for (let i = 0; i < 5; i++) { const tv = tBv + i * 0.16; if (T > tv - 0.25 && T < tv + 0.35) S.word('AAAH!', [LX(i), 9.2 + (i % 2), LZ], T, tv - 0.25, { size: 0.7, dur: 0.5 }); }
    cam(C, T, u, [LX(1) - 1, 4.4, LZ + 17], [LX(3) - 1, 4.6, LZ + 16], [LX(1), 6.0, LZ - 1], [LX(3), 6.2, LZ - 1], 46, 0.012);
  }, { chip: 'THE WHOLE LINE... JUST FLOATING HATS 🎩' });

  // 5. "Haunted houses here are just shoes running out the door.": the fair; the door flies open; shoes run out screaming
  const [HX, HZ] = FAIR;
  const tDoor = w('l03', 5) - 0.12;
  add(ls('l03') - 0.12, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.sunAt(HX, HZ + 10, 1.2);
    S.hdoor.rotation.y = -1.9 * easeOut(clamp((T - tDoor) / 0.25));
    S.bats.forEach((b, i) => { b.position.x = -10 + i * 5 + Math.sin(T * 1.3 + i) * 2; b.position.y = 26 + (i % 2) * 4 + Math.sin(T * 2 + i) * 0.8; for (const wg of b.userData.wings) wg.rotation.z = wg.userData.s * Math.sin(T * 16 + i) * 0.7; });
    S.runners.forEach((c, i) => {
      const a = T - tDoor - 0.12 - i * 0.14; if (a < 0) return;
      const z = HZ - 1.5 + a * 11, x = HX + [-1.2, 1.3, -0.2, 0.8][i] + a * [-2.6, 2.4, -0.8, 1.2][i];
      S.put(c, x, z, face(0, 0, [-2.6, 2.4, -0.8, 1.2][i], 11), walkP(T + i * 0.3, 16, 0.95, { lean: 0.25, armR: [-2.6, 0, 0.5], armL: [-2.6, 0, -0.5] }), 'scream');
      c.ghost(1);
    });
    if (T > tDoor + 0.1) S.word('AAAH!', [HX + 1, 11, HZ + 3], T, tDoor + 0.1, { size: 1.4, dur: 1.0 });
    cam(C, T, u, [HX + 4, 10, HZ + 44], [HX + 2.5, 3.6, HZ + 21], [HX, 13, HZ - 4], [HX, 2.8, HZ + 5], 48, 0.012);
  }, { chip: 'HAUNTED HOUSES = JUST SHOES 👟', hud: pin('THE FAIR', ls('l03')) });

  // 6. "And nobody has ever watched a scary movie.": the movie theater, dark; floating popcorn and 3D glasses; the monster ROARS; popcorn everywhere
  const tRoar = w('l04', 6) - 0.04;
  add(ls('l04') - 0.08, 'rooms', DARK, (T, t, u, S, C, fx) => {
    S.reset(); S.light(THEATER[0], THEATER[1], 0.08); S.scene.background.setHex(0x05030a);
    const roar = T > tRoar;
    S.screen(roar); S.screenLight.intensity = roar ? 90 : 40;
    S.buckets.forEach((b, i) => {
      const a = T - tRoar - (i % 5) * 0.02, p = b.userData.p;
      if (a > 0) { const h = Math.max(0, 2.2 * a * 6 - 0.5 * 30 * a * a); b.position.set(p[0], p[1] + h, p[2]); b.rotation.set(a * 2 * (i % 2 ? 1 : -1), 0, a * 3); if (i % 3 === 0) S.pop([p[0], p[1] + 0.6, p[2]], T, tRoar, { cnt: 5, dur: 1.2, speed: 3, up: 9, g: 16, size: 1.1, seed: i }); }
      else b.position.set(p[0], p[1] + Math.sin(T * 2 + i) * 0.05, p[2]);
    });
    S.specs.forEach((s, i) => { const a = T - tRoar - (i % 4) * 0.03, p = s.userData.p; if (a > 0) { const h = Math.max(0, 1.6 * a * 6 - 0.5 * 30 * a * a); s.position.set(p[0], p[1] + h, p[2]); s.rotation.set(0, Math.PI, a * 4 * (i % 2 ? 1 : -1)); } });
    if (roar) { S.word('ROAR!', [0, 17, -18], T, tRoar, { size: 3.2, dur: 1.0 }); fx.flash = 0.35 * Math.max(0, 1 - (T - tRoar) / 0.3); }
    cam(C, T, u, [1.5, 11.5, 20.6], [0.8, 10.6, 17.5], [0, 7.2, -10], [0, 7.6, -12], 56, 0.012);
  }, { chip: 'NOBODY HAS EVER WATCHED A SCARY MOVIE', hud: pin('THE MOVIES', ls('l04')) });
  // 7. "We think.": one pair of 3D glasses and a popcorn bucket turn slowly to look at us
  add(w('l04', 8) - 0.1, 'rooms', DARK, (T, t, u, S, C) => {
    S.reset(); S.light(THEATER[0], THEATER[1], 0.1); S.scene.background.setHex(0x05030a);
    S.screen(false); S.screenLight.intensity = 50;
    const hs = S.heroS, hb = S.heroB, p = hs.userData.p, q = hb.userData.p;
    const k = smooth(T0w() + 0.1, T0w() + 0.55, T);
    hs.rotation.set(0, Math.PI * (1 - k), 0.12 * Math.sin(T * 2) * k);
    hs.position.set(p[0], p[1] + 0.1 * k, p[2]);
    hb.position.set(q[0], q[1] + Math.abs(Math.sin(T * 9)) * 0.12 * k, q[2]);
    cam(C, T, u, [p[0] + 1.6, p[1] + 0.2, p[2] + 7.6], [p[0] + 1.2, p[1] + 0.0, p[2] + 6.6], [p[0] + 0.45, p[1] - 1.35, p[2] - 0.3], null, 42, 0.01);
  }, { chip: 'WE THINK. 🤔' });
  function T0w() { return w('l04', 8); }

  // ======================= THEO =======================
  // 8. "But my little brother Theo was scared of everything.": at our gate, hugging his backpack straps; a leaf falls past: he flickers
  const [OX, OZ] = OURS;
  const tLeaf = w('l05', 6) - 0.2;
  add(ls('l05') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.sunAt(OX, OZ + 10, 0.8);
    const fl = T > tLeaf && T < tLeaf + 0.7 ? 0.55 + 0.4 * Math.sin((T - tLeaf) * 40) : 0;
    S.put(S.theo, OX, NWALK - 0.6, 0.1, { armR: [-0.55, 0, -0.18], armL: [-0.55, 0, 0.18], head: [0.06, jit(T, 0.03), 0], tilt: jit(T + 1, 0.015) }, T > tLeaf ? 'scared' : 'nervous');
    S.bag.visible = true; S.theo.ghost(fl);
    // the leaf, fluttering down past his nose
    const la = T - ls('l05');
    S.leaf.visible = true; S.leaf.position.set(OX + 1.6 - la * 0.45 + Math.sin(la * 3.2) * 0.7, Math.max(0.1, 8.0 - la * 1.45), NWALK + 0.9);
    S.leaf.rotation.set(Math.sin(la * 4) * 0.8, la * 1.3, Math.cos(la * 3.2) * 0.9);
    if (T > tLeaf && T < tLeaf + 0.6) S.word('EEK!', [OX - 1.5, 6.6, NWALK - 0.4], T, tLeaf, { size: 0.8, dur: 0.6 });
    cam(C, T, u, [OX + 2.8, 4.4, NWALK + 11.5], [OX + 1.8, 4.0, NWALK + 9.0], [OX, 3.6, NWALK - 0.6], null, 42, 0.012);
  }, { chip: 'MY LITTLE BROTHER THEO 👦', hud: pin('OUR HOUSE', ls('l05')) });

  // 9. "Dogs.": a puppy says yip! POOF
  const tDog = w('l06', 0);
  add(tDog - 0.06, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.sunAt(PUP[0], PUP[1], 0.6);
    S.put(S.theo, PUP[0] - 3.6, SWALK + 0.2, E, FRIGHT(clamp((T - tDog - 0.05) / 0.1)), T > tDog + 0.05 ? 'scream' : 'nervous'); S.bag.visible = true;
    S.puppy.root.visible = true; S.puppy.at(PUP[0], 0.5, PUP[1], W).pose({ wag: T * 18, jump: Math.abs(Math.sin(T * 10)) * 0.4, ears: 0.9 }).setFace('happy');
    if (T > tDog) S.word('yip!', [PUP[0] + 0.4, 4.2, PUP[1]], T, tDog, { size: 0.7, dur: 0.5 });
    scare(S, S.theo, T, tDog + 0.17, { size: 1.1, seed: 21 });
    cam(C, T, 0, [PUP[0] - 1.6, 3.6, PUP[1] + 10.5], null, [PUP[0] - 1.8, 2.6, PUP[1]], null, 42, 0.01);
  }, { chip: 'DOGS 🐶' });
  // 10. "The dark.": our hallway; click: dark; the light comes back: just glasses and slippers
  const tDark = w('l06', 1) + 0.02, tOn = w('l06', 3) - 0.16;
  add(w('l06', 1) - 0.04, 'rooms', HOME, (T, t, u, S, C, fx) => {
    S.reset(); S.light(HALLR[0], HALLR[1], 1);
    const dark = T > tDark && T < tOn;
    if (dark) { S.light(HALLR[0], HALLR[1], 0.04); S.hallLight.intensity = 0; S.hallBulb.material.emissiveIntensity = 0; }
    S.put(S.theoPJ, HALLR[0] - 1, HALLR[1] - 1.5, 0.1, T > tDark ? FRIGHT(1) : TREMBLE(T, 0.04), T > tDark ? 'scream' : 'nervous');
    S.theoPJ.ghost(T >= tOn ? 1 : 0);
    if (T < tDark) S.word('CLICK', [HALLR[0] - 6, 7.4, HALLR[1] - 4], T, tDark - 0.12, { size: 0.6, dur: 0.3 });
    cam(C, T, 0, [HALLR[0] + 0.2, 4.4, HALLR[1] + 5.4], null, [HALLR[0] - 1, 3.2, HALLR[1] - 1.5], null, 44, 0.01);
  }, { chip: 'THE DARK 🌑' });
  // 11. "Haircuts.": SNIP! POOF: the cape and the glasses, in the barber chair
  const tCut = w('l06', 3) + 0.26;
  add(w('l06', 3) + 0.12, 'rooms', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(BARB[0], BARB[1], 1);
    S.put(S.theo, BARB[0], BARB[1] - 4.1, 0, SIT({ armR: [-1.0, 0, 0.1], armL: [-1.0, 0, -0.1] }), T > tCut ? 'scream' : 'scared', seatY(2.8, 0.66));
    S.cape.visible = true;
    S.put(S.barber, BARB[0] + 1.9, BARB[1] - 5.8, -0.6, { armR: [-2.0, 0, 0.3 + 0.2 * Math.sin(T * 30)], armL: [-0.3, 0, -0.1] }, T > tCut + 0.15 ? 'shock' : 'smile');
    S.snips.visible = true;
    if (T > tCut - 0.05) S.word('SNIP!', [BARB[0] + 2.5, 8.6, BARB[1] - 4], T, tCut - 0.05, { size: 0.7, dur: 0.4 });
    scare(S, S.theo, T, tCut + 0.06, { size: 1.0, seed: 22 });
    cam(C, T, 0, [BARB[0] + 2.2, 6.0, BARB[1] + 5.6], null, [BARB[0] + 0.9, 4.2, BARB[1] - 4.4], null, 44, 0.01);
  }, { chip: 'HAIRCUTS 💇' });
  // 12. "Even the slide.": at the top of the slide, looking down; POOF; the backpack, the glasses and the sneakers go down the slide
  const [SX, SZ] = SLIDE;
  const tSl = w('l06', 6) + 0.08, tGo = tSl + 0.28;
  const slideAng = Math.atan2(DECK_Y - 0.6, 13 - 1.5), slideLen = Math.hypot(13 - 1.5, DECK_Y - 0.6);
  add(w('l06', 4) + 0.1, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.sunAt(SX, SZ, 0.7);
    const a = clamp((T - tGo) / 0.85), d = slideLen * easeIn(a);
    let x = SX + 0.6, y = DECK_Y;
    if (T > tGo) { x = SX + 2.0 + d * Math.cos(slideAng); y = DECK_Y - 0.3 - d * Math.sin(slideAng) + 0.25; }
    if (T < tGo) S.put(S.theo, x, SZ, E, T > tSl - 0.2 ? FRIGHT(clamp((T - tSl + 0.2) / 0.12)) : TREMBLE(T, 0.05, { head: [0.45, 0, 0] }), T > tSl - 0.2 ? 'scream' : 'scared', y);
    else { S.put(S.theo, x, SZ, E, SIT({ armR: [-2.4, 0, 0.6], armL: [-2.4, 0, -0.6] }), 'scream', y - 1.36 * 0.66 + 0.1); tip(S.theo, slideAng * 0.9); }
    S.bag.visible = true;
    scare(S, S.theo, T, tSl, { size: 1.2, seed: 23, word: true });
    const lx = lerp(SX + 1.5, SX + 9, smooth(tGo, tGo + 0.9, T)), ly = lerp(DECK_Y + 0.5, 2.0, smooth(tGo, tGo + 0.9, T));
    cam(C, T, 1, [lx + 1.0, ly + 2.4, SZ + 15], null, [lx, ly + 0.2, SZ], null, 46, 0.012);
  }, { chip: 'EVEN THE SLIDE 🛝' });

  // 13. "So most days, Theo was just a backpack walking to school.": the backpack walks down the sidewalk; a granny waves at it
  const theoX = (T) => 84 + (T - ls('l07')) * 5.2;
  const walkToSchool = (S, T) => {
    const x = theoX(T);
    S.put(S.theo, x, SWALK, E, walkP(T, 9, 0.55), 'neutral'); S.bag.visible = true; S.theo.ghost(1);
    const g = S.line[3], gx = 98;
    S.put(g, gx, SWALK + 2.6, face(gx, SWALK + 2.6, x, SWALK), { armR: x > gx - 9 && x < gx + 4 ? [-2.8, 0, 0.3 + 0.35 * Math.sin(T * 12)] : [0.05, 0, -0.06], armL: [0.05, 0, 0.06] }, x > gx - 9 ? 'happy' : 'smile');
  };
  add(ls('l07') - 0.08, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.sunAt(theoX(T), SWALK, 0.7);
    walkToSchool(S, T);
    const x = theoX(T);
    cam(C, T, 1, [x + 1.8, 3.4, SWALK - 7.4], null, [x + 1.2, 2.9, SWALK], null, 44, 0.012);
  }, { chip: 'JUST A BACKPACK 🎒', hud: pin('THE WAY TO SCHOOL', ls('l07')) });
  // 14. "walking to school": low, behind: the backpack walks off toward the school
  add(w('l07', 8) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    S.reset(); S.sunAt(theoX(T) + 10, SWALK, 0.9);
    walkToSchool(S, T);
    const x = theoX(T);
    cam(C, T, u, [x - 4.8, 2.1, SWALK - 2.2], [x - 4.2, 2.3, SWALK - 2.0], [x + 6, 3.4, SWALK + 1.5], null, 46, 0.012);
  }, { chip: 'WALKING TO SCHOOL 🏫' });

  // 15. "On picture day...": the gym, the stool, the photographer; say cheese... FLASH! POOF
  const [GX, GZ] = GYM, STZ = GZ - 16 + 5.5;
  const tFl = w('l08', 3) - 0.02;
  add(ls('l08') - 0.08, 'rooms', HOME, (T, t, u, S, C, fx) => {
    S.reset(); S.light(GX, GZ, 1);
    S.put(S.theo, GX, STZ, 0, SIT({ armR: [-0.5, 0, 0.15], armL: [-0.5, 0, -0.15], head: [0, jit(T, 0.03), 0] }), T > tFl ? 'scream' : 'nervousGrin', seatY(2.4, 0.66));
    S.put(S.photog, GX + 0.3, GZ + 6.4, N, { armR: [-1.5, 0, 0.2], armL: [-1.5, 0, -0.2], lean: 0.25 }, 'happy');
    const fk = T > tFl ? Math.max(0, 1 - (T - tFl) / 0.25) : 0;
    S.tcam.fm.emissiveIntensity = 5 * fk; S.flashL.intensity = 260 * fk; fx.flash = 0.55 * fk;
    if (T > tFl) S.word('FLASH!', [GX + 0.6, 9.4, GZ + 3], T, tFl, { size: 0.9, dur: 0.5 });
    else S.word('CHEESE!', [GX + 0.8, 9.2, GZ + 5], T, ls('l08') + 0.2, { size: 0.8, dur: 0.9 });
    scare(S, S.theo, T, tFl + 0.06, { size: 1.0, seed: 24 }); if (T > tFl + 0.06) S.theo.ghost(gone(T, tFl + 0.06, 0.28), { shoes: gone(T, tFl + 0.06, 0.28) });
    cam(C, T, u, [GX + 8.5, 6.6, GZ + 1.5], [GX + 7.6, 6.2, GZ + 0.2], [GX + 0.4, 3.8, STZ + 2.2], null, 46, 0.012);
  }, { chip: 'PICTURE DAY 📸', hud: pin('SCHOOL', ls('l08')) });
  // 16. "his photo was just an empty chair.": the photo: an empty stool and a pair of glasses
  add(w('l08', 4) + 0.3, 'rooms', PHOTO, (T, t, u, S, C) => {
    S.reset(); S.light(GX, GZ, 1.1);
    S.put(S.theo, GX, STZ, 0, SIT({ armR: [-0.5, 0, 0.15], armL: [-0.5, 0, -0.15] }), 'scream', seatY(2.4, 0.66)); S.theo.ghost(1, { shoes: 1 });
    cam(C, T, u, [GX, 5.0, GZ + 1.6], [GX, 4.9, GZ + 1.0], [GX, 3.6, STZ], null, 38, 0.004, ease, -0.04);
    S.photo(C, 'THEO  ·  PICTURE DAY', smooth(0, 0.25, T - (w('l08', 4) + 0.3)), -0.04);
  }, { chip: 'JUST AN EMPTY CHAIR 🪑' });

  // ======================= GHOST BOY =======================
  const [HLX, HLZ] = SHALL, LKZ = HLZ - 9 + 2.0, LDX = HLX - 22 + 8 * 2.6;
  // 17. "Boo!": the hallway; the big kid jumps out from behind a locker door
  const tBoo = w('k1', 0) - 0.02;
  add(ls('k1') - 0.2, 'rooms', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(HLX, HLZ, 1);
    S.lockerDoor.rotation.y = -1.45;
    const tx = Math.min(LDX - 3.0, LDX - 5.2 + (T - ls('k1') + 0.2) * 4);
    S.put(S.theo, tx, LKZ + 1.6, E, T < tBoo ? walkP(T, 9, 0.5) : FRIGHT(clamp((T - tBoo) / 0.1)), T < tBoo ? 'neutral' : 'scream');
    S.bag.visible = true;
    const j = easeOut(clamp((T - tBoo + 0.1) / 0.2));
    S.put(S.bully, LDX + 1.6 - 1.6 * j, LKZ + 2.4, W, { armR: [-2.6 * j, 0, 0.6 * j], armL: [-2.6 * j, 0, -0.6 * j], lean: 0.15 * j }, j > 0.3 ? 'yell' : 'evil', 0.5 * Math.sin(Math.PI * j));
    if (T > tBoo) S.word('BOO!', [LDX + 0.4, 8.6, LKZ + 2.4], T, tBoo, { size: 1.4, dur: 0.6 });
    scare(S, S.theo, T, tBoo + 0.08, { size: 1.0, seed: 25 });
    cam(C, T, 0, [LDX - 1.6, 5.0, HLZ + 7.4], null, [LDX - 1.2, 3.8, LKZ + 2.0], null, 46, 0.012);
  }, { chip: 'BOO! 👻', hud: pin('SCHOOL', ls('k1')) });
  // 18. "Ha ha! Ghost Boy!": the big kid and his friends laugh at the floating backpack
  add(w('k1', 1) + 0.02, 'rooms', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(HLX, HLZ, 1);
    S.lockerDoor.rotation.y = -1.45;
    S.put(S.theo, LDX - 3.0, LKZ + 1.6, E, TREMBLE(T, 0.06), 'scared'); S.bag.visible = true; S.theo.ghost(1);
    S.put(S.bully, LDX + 0.4, LKZ + 2.6, -0.75, { armR: [-1.6, -0.3, 0.2], armL: [-0.3 + jit(T, 0.2), 0, -0.4], lean: -0.15 + 0.06 * Math.sin(T * 14), bob: 0.1 * Math.abs(Math.sin(T * 10)) }, talk(T, 'k1', 'laugh', 'evil'));
    S.kids.slice(0, 3).forEach((c, i) => S.put(c, LDX + 2.2 + i * 1.7, LKZ + 1.4 + (i % 2) * 0.5, -0.9, { armR: [-1.4, 0, 0.3], armL: [-0.2, 0, -0.2], lean: -0.12, bob: 0.1 * Math.abs(Math.sin(T * 11 + i)) }, 'laugh'));
    if (T > w('k1', 3)) S.word('GHOST BOY!', [LDX + 1.5, 9.6, LKZ + 2.6], T, w('k1', 3), { size: 0.9, dur: 0.9 });
    cam(C, T, u, [LDX - 2.6, 5.0, HLZ + 8.3], [LDX - 2.8, 4.8, HLZ + 7.6], [LDX - 1.3, 4.2, LKZ + 2.2], null, 50, 0.012);
  }, { chip: 'HA HA! GHOST BOY!' });

  // 19. "After that, Theo didn't want to go anywhere.": his room; on the bed, hugging his knees
  const [RX, RZ] = BED;
  const theoBed = (S, T, f = 'worried') => S.put(S.theo, RX - 13.9, RZ - 4.6, E, SIT({ armR: [-1.6, 0, 0.7], armL: [-1.6, 0, -0.7], head: [0.38, 0, 0], legL: [-1.0, 0, 0], legR: [-1.0, 0, 0], lean: 0.2 }), f, seatY(2.9, 0.66));
  add(ls('l09') - 0.1, 'rooms', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(RX, RZ, 0.75);
    theoBed(S, T); S.theo.ghost(0.3 + 0.08 * Math.sin(T * 2));
    cam(C, T, u, [RX - 4.6, 4.8, RZ - 1.6], [RX - 5.6, 4.5, RZ - 2.4], [RX - 13.9, 3.6, RZ - 4.6], null, 44, 0.01);
  }, { chip: "HE DIDN'T WANT TO GO ANYWHERE", hud: pin('HIS ROOM', ls('l09')) });
  // 20. "The only one he wasn't scared of was our old dog, Biscuit.": Biscuit pads over, tail going
  add(ls('l10') - 0.1, 'rooms', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(RX, RZ, 0.9);
    theoBed(S, T, T > w('l10', 11) ? 'smile' : 'worried');
    const a = clamp((T - ls('l10')) / 2.2), bx = lerp(RX + 4, RX - 8.6, easeOut(a));
    S.biscuit.root.visible = true;
    S.biscuit.at(bx, 0, RZ - 3.2, W).pose(a < 1 ? { walk: T * 7, wag: T * 12, ears: 0.6 } : { sit: true, wag: T * 14, head: [0.1, -0.3, 0.1], ears: 0.7 }).setFace(T > w('l10', 11) ? 'love' : 'happy');
    cam(C, T, u, [RX - 5.0, 4.6, RZ + 9.0], [RX - 7.0, 4.4, RZ + 8.2], [bx - 1.0, 2.8, RZ - 3.6], [RX - 10.8, 3.2, RZ - 3.8], 46, 0.01);
  }, { chip: 'OUR OLD DOG, BISCUIT 🐶' });
  // 21. "You're my best friend, Biscuit.": on the floor, a big hug
  add(ls('th1') - 0.12, 'rooms', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(RX, RZ, 1);
    S.put(S.theo, RX - 5.4, RZ + 0.8, 0.25, SIT({ armR: [-1.1, 0, -0.55], armL: [-1.3, 0, -0.75], head: [0.05, -0.25, -0.18] }), talk(T, 'th1', 'happy', 'smile'), seatY(0.2, 0.66));
    S.biscuit.root.visible = true;
    S.biscuit.at(RX - 3.2, 0, RZ + 0.9, -0.35).pose({ sit: true, wag: T * 14, head: [0.1, -0.3, 0.25], ears: 0.6 }).setFace('love');
    if (T > w('th1', 4)) S.heart([RX - 4.3, 6.4 + (T - w('th1', 4)) * 0.6, RZ + 1.2], 1.3, Math.min(1, (T - w('th1', 4)) * 3));
    cam(C, T, u, [RX - 4.0, 4.2, RZ + 11.4], [RX - 4.1, 3.9, RZ + 10.2], [RX - 4.3, 3.0, RZ + 1.0], null, 44, 0.01);
  }, { chip: 'HIS BEST FRIEND ❤️' });

  // ======================= THE STORM =======================
  const [HSX, HSZ] = HOUSE;
  // 22. "Then one night, a giant storm hit.": our house in the rain; lightning
  const tB1 = w('l11', 5), tB2 = w('l11', 6) + 0.15;
  add(ls('l11') - 0.15, 'storm', STORM, (T, t, u, S, C, fx) => {
    S.reset(); S.light(HSX, HSZ);
    const k = storm(S, C, T, { bolts: [tB1, tB2], at: [HSX - 40, 100, HSZ - 160], size: 120 });
    fx.flash = 0.1 * k; fx.exposure = 1.15 + 0.12 * k;
    if (T > tB1) S.word('BOOM!', [HSX + 4, 27, HSZ - 6], T, tB1, { size: 3.4, dur: 0.8 });
    cam(C, T, u, [HSX + 10, 4.6, HSZ + 50], [HSX + 8, 4.8, HSZ + 43], [HSX, 13, HSZ - 4], [HSX, 12, HSZ - 4], 50, 0.02);
  }, { chip: 'A GIANT STORM ⛈️', hud: pin('THAT NIGHT', ls('l11')) });
  // 23. "Thunder cracked...": Theo's room at night; lightning in the window; Biscuit jumps up
  const tCr = w('l12', 0) + 0.02;
  add(w('l12', 0) - 0.08, 'rooms', DARK, (T, t, u, S, C, fx) => {
    S.reset(); S.light(RX, RZ, 0.14); S.scene.background.setHex(0x0a0e1c);
    const a = T - tCr, k = a > 0 && a < 0.45 ? (a < 0.07 ? 1 : a < 0.14 ? 0.3 : Math.max(0, 0.9 * (1 - (a - 0.14) / 0.3))) : 0;
    S.bedNight(1, k); fx.flash = 0.18 * k; S.hemi.intensity += 1.2 * k;
    const j = clamp((T - tCr) / 0.15);
    S.biscuit.root.visible = true;
    S.biscuit.at(RX + 6, 0, RZ + 4, -0.45).pose(j > 0 ? { jump: Math.sin(Math.PI * clamp((T - tCr) / 0.4)) * 1.4, ears: 1.0, head: [-0.3, 0, 0] } : { lie: true, ears: 0.2 }).setFace(j > 0 ? 'shock' : 'sleep');
    if (T > tCr) S.word('CRACK!', [RX + 4.5, 10.2, RZ - 6], T, tCr, { size: 1.4, dur: 0.7 });
    cam(C, T, 0, [RX + 2.8, 4.2, RZ + 12.2], null, [RX + 4.8, 5.4, RZ - 2], null, 48, 0.012);
  }, { chip: 'THUNDER ⚡' });
  // 24. "...and Biscuit ran into the woods.": the front door bangs open; Biscuit runs across the yard into the dark woods
  const tOut = w('l12', 2) - 0.06;
  add(w('l12', 2) - 0.2, 'storm', STORM, (T, t, u, S, C, fx) => {
    S.reset(); S.light(HSX, HSZ + 20);
    const k = storm(S, C, T, { bolts: [w('l12', 6)], at: [HSX + 30, 90, HSZ + 220], size: 90 }); fx.flash = 0.08 * k;
    S.ours.door.rotation.y = -1.7 * easeOut(clamp((T - tOut) / 0.2)); S.doorGlow.intensity = 30 * clamp((T - tOut) / 0.2);
    const a = Math.max(0, T - w('l12', 2) + 0.2), bz = HSZ + 7.2 + a * 11;
    S.biscuit.root.visible = true;
    S.biscuit.at(HSX + trailX(bz) * 0.3, bz < 5 ? 1.25 : 0, bz, 0).pose({ walk: T * 14, run: true, ears: 0.9 }).setFace('shock');
    const cz = Math.min(bz, HSZ + 13) - 6.6;
    cam(C, T, 1, [HSX + 1.8, 4.2, cz], null, [HSX - 0.2, 1.4, cz + 16], null, 50, 0.03);
  }, { chip: 'BISCUIT RAN INTO THE WOODS 🌲' });
  // 25. "Biscuit! Biscuit, come back!": Dad on the porch with a flashlight; Theo in the doorway (so scared, he's just glasses)
  add(ls('da1') - 0.1, 'storm', STORM, (T, t, u, S, C, fx) => {
    S.reset(); S.light(HSX, HSZ + 10);
    const k = storm(S, C, T, { bolts: [w('da1', 2)], at: [HSX - 30, 80, HSZ - 160] }); fx.flash = 0.08 * k;
    S.ours.door.rotation.y = -1.7; S.doorGlow.intensity = 30;
    S.put(S.dad, HSX + 0.6, HSZ + 3.4, 0.05, { armR: [-1.45, 0, 0.1], armL: [-0.6 - 0.4 * Math.sin(T * 6), 0, -0.6], lean: 0.12 }, talk(T, 'da1', 'yell', 'worried'), 1.25);
    S.dadTorch.visible = true;
    S.put(S.theoPJ, HSX - 1.2, HSZ + 0.9, 0.2, TREMBLE(T, 0.05), 'scared', 1.25); S.theoPJ.ghost(1);
    cam(C, T, u, [HSX + 9.5, 5.4, HSZ + 11.5], [HSX + 8.4, 5.2, HSZ + 10.2], [HSX - 0.2, 5.0, HSZ + 2.0], null, 46, 0.02);
  }, { chip: 'BISCUIT! COME BACK!' });

  // 26. "Everybody went looking.": the neighbors with flashlights, into the woods
  const party = (S, T, z0, gone_ = 0, spread = 1) => S.party.forEach((c, i) => {
    const z = z0 + [0, 3.2, 1.4, 4.6][i] * spread, x = trailX(z) + [-3.2, 2.8, 1.0, -1.4][i] * spread;
    S.put(c, x, z, face(0, 0, Math.sin(T * 0.7 + i) * 0.6, 1), walkP(T + i, 6, 0.4, { armR: [-1.45 + 0.1 * Math.sin(T * 2 + i), 0.15 * Math.sin(T * 1.3 + i), 0.1], armL: [0.1, 0, 0.06] }), gone_ ? 'scream' : 'worried');
    S.torches[i].visible = true; c.ghost(gone_);
  });
  add(ls('l13') - 0.05, 'storm', STORM, (T, t, u, S, C) => {
    S.reset(); S.light(0, 46);
    storm(S, C, T, {});
    const z0 = 34 + (T - ls('l13')) * 3.2;
    party(S, T, z0);
    S.put(S.dad, trailX(z0 + 7) + 0.4, z0 + 7, 0, walkP(T, 6, 0.4, { armR: [-1.45, 0, 0.1] }), 'worried'); S.dadTorch.visible = true;
    cam(C, T, u, [4.5, 8.5, 12], [3.5, 7.5, 17], [0, 4.6, 44], [0, 4.4, 48], 48, 0.02);
  }, { chip: 'EVERYBODY WENT LOOKING 🔦', hud: pin('THE WOODS', ls('l13')) });
  // 27. "But the woods were so scary...": an owl's eyes, a HOOT; POOF, POOF, POOF
  const tHoot = w('l13', 5) - 0.05, tPf = w('l13', 8) - 0.05;
  add(w('l13', 3) - 0.05, 'storm', STORM, (T, t, u, S, C) => {
    S.reset(); S.light(0, 50);
    storm(S, C, T, {});
    const z0 = 44;
    S.party.forEach((c, i) => {
      const z = z0 + [0, 3.2, 1.4, 4.6][i], x = trailX(z) + [-3.2, 2.8, 1.0, -1.4][i];
      const tv = tPf + i * 0.12, fr = clamp((T - tHoot) / 0.2);
      S.put(c, x, z, face(x, z, trailX(57) + 3.2, 57) * fr, { armR: [-1.45, 0, 0.1], armL: [-0.4 * fr, 0, -0.3 * fr], lean: -0.1 * fr }, T > tHoot ? 'scared' : 'worried');
      S.torches[i].visible = true; c.root.rotation.y += jit(T + i, 0.02);
      scare(S, c, T, tv, { size: 1.2, seed: 30 + i });
    });
    S.owl.visible = T > tHoot - 0.3; S.owl.position.set(trailX(57) + 3.2, 10.2, 57); S.owl.material.opacity = clamp((T - tHoot + 0.3) / 0.2);
    if (T > tHoot) S.word('HOOT', [trailX(57) + 3.2, 12.6, 57], T, tHoot, { size: 0.9, dur: 0.7 });
    cam(C, T, u, [trailX(30) - 2.5, 6.6, 28], [trailX(31) - 2.0, 6.4, 30.5], [trailX(50) + 1.2, 6.2, 52], null, 50, 0.02);
  }, { chip: 'THE WOODS WERE SO SCARY 🦉' });
  // 28. "...the search party was just floating flashlights.": from above: flashlights and hats bobbing among the trees
  add(w('l13', 9) - 0.1, 'storm', STORM, (T, t, u, S, C) => {
    S.reset(); S.light(0, 56);
    storm(S, C, T, {});
    S.party.forEach((c, i) => {
      const a = T * 0.5 + i * 1.6, z = 50 + i * 4 + Math.sin(a) * 2, x = trailX(z) + [-5, 4, 1, -2][i] + Math.cos(a * 0.8) * 2;
      S.put(c, x, z, Math.sin(T * 0.9 + i) * 1.4, walkP(T + i, 5, 0.3, { armR: [-1.4, 0.3 * Math.sin(T * 1.4 + i), 0.1] }), 'scared');
      S.torches[i].visible = true; c.ghost(1);
    });
    cam(C, T, u, [trailX(44) - 9, 14, 40], [trailX(44) - 7.5, 13, 42.5], [trailX(55), 3.0, 56], null, 48, 0.02);
  }, { chip: 'JUST FLOATING FLASHLIGHTS 🔦' });
  // 29. "Even Dad.": Dad, alone; a twig SNAPs; POOF: just his rain hat and a shaking flashlight
  const tSnap = w('l14', 1) - 0.1;
  add(ls('l14') - 0.1, 'storm', STORM, (T, t, u, S, C) => {
    S.reset(); S.light(0, 60);
    storm(S, C, T, {});
    const z = 60, x = trailX(z);
    S.put(S.dad, x, z, W + 0.35 * Math.sin(T * 1.6), T > tSnap ? FRIGHT(clamp((T - tSnap) / 0.12), { armR: [-1.6, 0, 0.2] }) : TREMBLE(T, 0.05, { armR: [-1.45, 0, 0.1] }), T > tSnap ? 'scream' : 'nervous');
    S.dadTorch.visible = true; S.dad.root.rotation.y += jit(T, 0.05);
    if (T > tSnap - 0.08) S.word('SNAP!', [x + 2.5, 2.6, z + 2.5], T, tSnap - 0.08, { size: 0.8, dur: 0.5 });
    scare(S, S.dad, T, tSnap + 0.08, { size: 1.5, seed: 40, word: true });
    cam(C, T, u, [x - 6.2, 6.0, z - 6.8], [x - 5.4, 5.8, z - 5.8], [x + 0.2, 5.0, z + 0.6], null, 46, 0.02);
  }, { chip: 'EVEN DAD 😱' });

  // ======================= BRAVE =======================
  // Theo, in his yellow raincoat; at night his whole outfit goes (only the hat, the glasses and the flashlight stay)
  const theoR = (S, T, x, z, ry, pose, f, gk = 1, parts = null) => {
    S.put(S.theoR, x, z, ry, pose, f); S.torch.visible = true;
    S.theoR.ghost(gk, parts ?? { shoes: gk, legs: gk, arms: gk, body: gk, head: gk });
    const h = S.headAt(S.theoR); S.bounce.position.set(h[0] + Math.sin(ry) * 2.6, h[1] - 0.4, h[2] + Math.cos(ry) * 2.6); S.bounce.intensity = 3.5;
    return S.theoR;
  };
  // 30. "Theo was more scared than he'd ever been.": at the edge of the woods, flickering
  add(ls('l15') - 0.1, 'storm', STORM, (T, t, u, S, C) => {
    S.reset(); S.light(0, 30);
    storm(S, C, T, {});
    const fl = 0.5 + 0.3 * Math.sin(T * 23) * Math.sin(T * 7);
    theoR(S, T, 0, WOODS0 - 3, 0, TREMBLE(T, 0.06, { armR: [-0.85, 0, 0.1] }), 'scared', fl);
    cam(C, T, u, [4.2, 4.4, WOODS0 + 9], [3.4, 4.2, WOODS0 + 7], [0, 3.6, WOODS0 - 3], null, 44, 0.02);
  }, { chip: 'MORE SCARED THAN EVER 😰' });
  // 31. "Biscuit needs me.": close; his face starts to show
  add(ls('th2') - 0.1, 'storm', STORM, (T, t, u, S, C) => {
    S.reset(); S.light(0, 30);
    storm(S, C, T, {});
    const gk = Math.max(0, lerp(0.55, 0.0, smooth(w('th2', 0), w('th2', 2) + 0.15, T)) + 0.06 * Math.sin(T * 19));
    theoR(S, T, 0, WOODS0 - 3, 0, TREMBLE(T, 0.04, { armR: [-0.85, 0, 0.1], head: [0.1, 0, 0] }), talk(T, 'th2', 'scared', T > w('th2', 1) ? 'determined' : 'scared'), gk);
    cam(C, T, u, [1.6, 3.9, WOODS0 + 4.4], [1.1, 3.8, WOODS0 + 3.4], [0, 3.4, WOODS0 - 3], null, 40, 0.015);
  }, { chip: 'BISCUIT NEEDS ME' });
  // 32. "So he walked in anyway.": from behind: into the woods, past the floating flashlights
  add(ls('l16') - 0.1, 'storm', STORM, (T, t, u, S, C) => {
    S.reset(); S.light(0, 40);
    storm(S, C, T, {});
    const z = WOODS0 - 1 + (T - ls('l16')) * 3.6, x = trailX(z);
    theoR(S, T, x, z, 0, walkP(T, 7, 0.45, { armR: [-1.35, 0, 0.1] }), 'determined', smooth(ls('l16'), le('l16') + 0.2, T));
    S.party.forEach((c, i) => { const pz = 48 + i * 3, px = trailX(pz) + [-6, 5.5, -4, 6.5][i]; S.put(c, px, pz, face(px, pz, x, z), TREMBLE(T + i, 0.05, { armR: [-1.4, 0, 0.1] }), 'scared'); S.torches[i].visible = true; c.ghost(1); });
    cam(C, T, u, [x - 1.6, 4.2, z - 10.5], [x - 1.2, 4.0, z - 9.5], [x + 0.2, 3.4, z + 8], null, 48, 0.02);
  }, { chip: 'HE WALKED IN ANYWAY 🔦' });
  // 33. "And then something weird happened.": deep in the woods, just a hat, glasses and a flashlight, walking
  const WZ = 120;
  const tSh = w('l17', 7), tLg = w('l17', 8) + 0.1, tHn = w('l17', 12) - 0.02, tBd = w('l17', 13), tFc = w('l17', 15) - 0.05;
  const brave = (T) => ({ shoes: 1 - smooth(tSh, tSh + 0.35, T), legs: 1 - smooth(tLg, tLg + 0.35, T), arms: 1 - smooth(tHn, tHn + 0.35, T), body: 1 - smooth(tBd, tBd + 0.4, T), head: 1 - smooth(tFc, tFc + 0.45, T) });
  const wz = (T) => WZ + (T - ls('l17')) * 2.6;
  add(ls('l17') - 0.1, 'storm', STORM, (T, t, u, S, C) => {
    S.reset(); S.light(0, WZ);
    storm(S, C, T, {});
    const z = wz(T), x = trailX(z);
    theoR(S, T, x, z, 0, walkP(T, 6, 0.4, { armR: [-1.35, 0, 0.1] }), 'determined', 1, brave(T));
    cam(C, T, 1, [x + 7.5, 5.0, z + 3.5], null, [x, 3.4, z + 1.2], null, 46, 0.02);
  }, { chip: 'SOMETHING WEIRD HAPPENED' });
  // 34. "First his shoes came back.": low, at his feet
  add(w('l17', 5) - 0.08, 'storm', STORM, (T, t, u, S, C) => {
    S.reset(); S.light(0, WZ);
    storm(S, C, T, {});
    const z = wz(T), x = trailX(z);
    theoR(S, T, x, z, 0, walkP(T, 6, 0.4, { armR: [-1.35, 0, 0.1] }), 'determined', 1, brave(T));
    cam(C, T, 1, [x + 2.4, 1.0, z + 3.4], null, [x, 0.9, z + 0.2], null, 42, 0.015);
  }, { chip: 'FIRST HIS SHOES 👟' });
  // 35. "Then his hands.": his hands on the flashlight
  add(w('l17', 10) - 0.06, 'storm', STORM, (T, t, u, S, C) => {
    S.reset(); S.light(0, WZ);
    storm(S, C, T, {});
    const z = wz(T), x = trailX(z);
    theoR(S, T, x, z, 0, walkP(T, 6, 0.3, { armR: [-1.35, 0, 0.1], armL: [-1.1, 0, -0.5] }), 'determined', 1, brave(T));
    cam(C, T, 1, [x + 4.2, 3.8, z + 4.8], null, [x + 0.2, 2.9, z + 0.4], null, 42, 0.015);
  }, { chip: 'THEN HIS HANDS 🙌' });
  // 36. "Then his face.": close: his face fades in, determined
  add(w('l17', 13) - 0.06, 'storm', STORM, (T, t, u, S, C) => {
    S.reset(); S.light(0, WZ);
    storm(S, C, T, {});
    const z = wz(T), x = trailX(z);
    theoR(S, T, x, z, 0, walkP(T, 6, 0.25, { armR: [-1.35, 0, 0.1] }), 'determined', 1, brave(T));
    S.burst([x, 3.9, z - 0.6], 6 * smooth(tFc, tFc + 0.3, T), 0.35 * Math.sin(Math.PI * clamp((T - tFc) / 0.6)), T);
    cam(C, T, 1, [x + 0.8, 4.0, z + 4.4], null, [x, 3.5, z], null, 38, 0.012);
  }, { chip: 'THEN HIS FACE 🙂' });
  // 37. "Being brave doesn't mean you're not scared.": low, heroic: Theo marching through the rain, lightning
  const MZ = 150;
  const mz = (T) => MZ + (T - ls('l18')) * 3.2;
  add(ls('l18') - 0.1, 'storm', STORM, (T, t, u, S, C, fx) => {
    S.reset(); S.light(0, MZ);
    const k = storm(S, C, T, { bolts: [w('l18', 1) + 0.1], at: [trailX(mz(T)) - 30, 90, mz(T) + 140], size: 90 }); fx.flash = 0.08 * k;
    const z = mz(T), x = trailX(z);
    theoR(S, T, x, z, 0, walkP(T, 7, 0.5, { armR: [-1.35, 0, 0.1] }), 'determined', 0);
    cam(C, T, 1, [x + 1.8, 1.4, z + 7.2], null, [x, 4.2, z], null, 46, 0.02);
  }, { chip: "BRAVE ≠ NOT SCARED 💪" });
  // 38. "It means you're scared...": close: scared, trembling, still going
  add(w('l18', 7) - 0.08, 'storm', STORM, (T, t, u, S, C) => {
    S.reset(); S.light(0, MZ);
    storm(S, C, T, {});
    const z = mz(T), x = trailX(z);
    theoR(S, T, x, z, 0, walkP(T, 6, 0.35, { armR: [-1.35 + jit(T, 0.04), 0, 0.1], tilt: jit(T, 0.02) }), 'scared', 0);
    cam(C, T, 1, [x + 0.7, 4.0, z + 4.2], null, [x, 3.6, z], null, 40, 0.02);
  }, { chip: "IT MEANS YOU'RE SCARED..." });
  // 39. "...and you go anyway.": wide: he strides on, the beam sweeping the trees
  add(w('l18', 11) - 0.08, 'storm', STORM, (T, t, u, S, C, fx) => {
    S.reset(); S.light(0, MZ + 20);
    const k = storm(S, C, T, { bolts: [w('l18', 13) + 0.05], at: [trailX(mz(T)) + 40, 90, mz(T) + 160], size: 90 }); fx.flash = 0.08 * k;
    const z = mz(T) + 6, x = trailX(z);
    theoR(S, T, x, z, 0.3 * Math.sin(T * 1.5), walkP(T, 7, 0.5, { armR: [-1.35, 0.3 * Math.sin(T * 1.5), 0.1] }), 'determined', 0);
    cam(C, T, u, [x - 8.5, 6, z - 3], [x - 7.5, 5.5, z - 1], [x + 0.6, 3.4, z + 0.8], null, 50, 0.02);
  }, { chip: '...AND YOU GO ANYWAY 💪' });

  // ======================= BISCUIT =======================
  const BRX = trailX(CREEK), BKZ = CREEK - 6.4;
  // 40. "He found Biscuit under the old bridge...": the creek and the old bridge; the beam sweeps under it
  add(ls('l19') - 0.1, 'storm', STORM, (T, t, u, S, C) => {
    S.reset(); S.light(BRX, CREEK);
    storm(S, C, T, {});
    const z = Math.min(BKZ - 6, CREEK - 22 + (T - ls('l19')) * 4.5);
    theoR(S, T, BRX + 0.6, z, 0.15 * Math.sin(T * 2), walkP(T, 6, 0.4, { armR: [-1.2, 0.2 * Math.sin(T * 2), 0.1] }), 'determined', 0);
    S.biscuit.root.visible = true; S.biscuit.at(BRX - 0.4, 0, BKZ + 0.6, N + 0.3).pose({ lie: true, ears: 0.1, head: [0.2, 0, 0] }).setFace('sad');
    S.biscuit.root.position.x += jit(T, 0.04);
    cam(C, T, 1, [BRX + 3.2, 5.6, z - 7.5], null, [BRX - 0.2, 2.2, BKZ + 0.6], null, 48, 0.02);
  }, { chip: 'UNDER THE OLD BRIDGE 🌉', hud: pin('THE CREEK', ls('l19')) });
  // 41. "...shaking.": in the beam: Biscuit, soaked and shaking
  const tBz = le('l19') + 0.12;
  add(w('l19', 7) - 0.12, 'storm', STORM, (T, t, u, S, C, fx) => {
    S.reset(); S.light(BRX, CREEK);
    const k = storm(S, C, T, { bolts: [tBz], at: [BRX + 30, 70, CREEK + 120], size: 80 }); fx.flash = 0.1 * k;
    theoR(S, T, BRX + 0.6, BKZ - 6, 0, { armR: [-1.15, 0, 0.1] }, 'worried', 0);
    S.biscuit.root.visible = true; S.biscuit.at(BRX - 0.4, 0, BKZ + 0.6, N + 0.3).pose({ lie: true, ears: T > tBz ? 0.9 : 0.1, head: [0.2, 0, 0] }).setFace(T > tBz ? 'shock' : 'sad');
    S.biscuit.root.position.x += jit(T, 0.06); S.biscuit.root.rotation.z = jit(T + 1, 0.03);
    S.biscuit.ghost(gone(T, tBz + 0.08, 0.3));
    if (T > tBz + 0.08) S.poof([BRX - 0.4, 2.0, BKZ + 0.8], T, tBz + 0.08, { size: 1.3, seed: 50 });
    if (T > tBz) S.word('BOOM!', [BRX - 2, 7, BKZ + 2], T, tBz, { size: 1.2, dur: 0.6 });
    cam(C, T, u, [BRX - 2.6, 3.3, BKZ - 7.6], [BRX - 2.2, 3.1, BKZ - 6.6], [BRX - 0.4, 1.8, BKZ + 0.6], null, 44, 0.015);
  }, { chip: 'SHAKING 🥶' });
  // 42. "It's okay, buddy. I'm scared too.": Theo kneels and hugs the collar; Biscuit comes back in his arms
  const tBk = w('th3', 4);
  add(ls('th3') - 0.1, 'storm', STORM, (T, t, u, S, C) => {
    S.reset(); S.light(BRX, CREEK);
    storm(S, C, T, { rain: 0.8 });
    theoR(S, T, BRX - 0.2, BKZ - 1.7, 0, SIT({ armR: [-1.5, 0, -0.35], armL: [-1.5, 0, 0.35], head: [0.15, 0, 0.1], legL: [-1.2, 0, 0], legR: [-1.2, 0, 0] }), talk(T, 'th3', 'worried', 'sweet'), 0, null);
    S.theoR.root.position.y = -0.55;
    S.torch.visible = false;
    S.biscuit.root.visible = true; S.biscuit.at(BRX - 0.3, 0, BKZ + 0.4, N).pose({ lie: true, ears: 0.4, head: [0.1, 0, 0.2] }).setFace(T > tBk + 0.4 ? 'love' : 'sad');
    S.biscuit.ghost(1 - smooth(tBk, tBk + 0.7, T));
    if (T > tBk + 0.5) S.heart([BRX - 0.2, 4.8 + (T - tBk - 0.5) * 0.5, BKZ - 0.4], 1.1, Math.min(1, (T - tBk - 0.5) * 3));
    cam(C, T, u, [BRX + 1.9, 3.5, BKZ + 4.4], [BRX + 1.5, 3.3, BKZ + 3.8], [BRX - 0.3, 2.4, BKZ - 1.0], null, 44, 0.012);
  }, { chip: "I'M SCARED TOO ❤️" });

  // 43. "When they walked out of the woods...": the rain stops; the moon; Theo and Biscuit come out of the trees
  const OUTZ = (T) => WOODS0 + 6 - (T - ls('l20')) * 3.4;
  add(ls('l20') - 0.1, 'storm', { ...STORM, exposure: 1.2 }, (T, t, u, S, C) => {
    S.reset(); S.light(0, 30);
    const cl = smooth(ls('l20'), ls('l20') + 1.2, T);
    storm(S, C, T, { rain: 1 - cl, clear: cl });
    const z = OUTZ(T), x = trailX(z);
    theoR(S, T, x, z, N, walkP(T, 7, 0.5, { armR: [-0.9, 0, 0.1] }), 'smile', 0);
    S.biscuit.root.visible = true; S.biscuit.at(x + 2.0, 0, z - 0.6, N).pose({ walk: T * 7, wag: T * 12, ears: 0.6 }).setFace('happy');
    cam(C, T, u, [x + 3.6, 3.6, 21], [x + 3.0, 3.8, 22.5], [x + 0.6, 3.6, z], null, 46, 0.015);
  }, { chip: 'OUT OF THE WOODS 🌙' });
  // 44. "...everybody could see him.": the floating flashlights at the edge turn back into people; Dad runs to him
  const tSee = w('l20', 7);
  add(w('l20', 7) - 0.15, 'storm', { ...STORM, exposure: 1.2 }, (T, t, u, S, C) => {
    S.reset(); S.light(0, 26);
    storm(S, C, T, { rain: 0, clear: 1 });
    S.party.forEach((c, i) => {
      const x = [-3.6, -1.9, 2.0, 3.8][i], z = 23.6 + [0, 1.2, 1.0, -0.3][i];
      S.put(c, x, z, face(x, z, 0, 34), { armR: [-1.0, 0, 0.1], armL: [-0.2, 0, -0.2] }, T > tSee + i * 0.12 + 0.3 ? 'happy' : 'shock'); S.torches[i].visible = true;
      c.ghost(1 - smooth(tSee + i * 0.12, tSee + i * 0.12 + 0.45, T));
      S.torches[i].visible = false;
      if (T > tSee + i * 0.12) S.stars([x, 4.4, z], T, tSee + i * 0.12, { cnt: 6, spread: 1.8, size: 0.5, dur: 0.7, seed: 60 + i });
    });
    S.put(S.dad, -0.9, 25.4, 0.15, { armR: [-1.0, 0, 0.1], armL: [-0.2, 0, -0.2] }, T > tSee + 0.5 ? 'happy' : 'shock'); S.dadTorch.visible = true;
    S.dad.ghost(1 - smooth(tSee + 0.2, tSee + 0.65, T)); S.dadTorch.visible = false;
    theoR(S, T, 0.8, 31.5, N, { armR: [-0.2, 0, 0.1] }, 'smile', 0); S.torch.visible = false;
    S.biscuit.root.visible = true; S.biscuit.at(2.6, 0, 31.2, N - 0.3).pose({ sit: true, wag: T * 12, ears: 0.6 }).setFace('happy');
    cam(C, T, u, [-0.6, 4.8, 13.5], [-0.4, 4.6, 15.0], [0.5, 3.8, 28.5], null, 50, 0.012);
  }, { chip: 'EVERYBODY COULD SEE HIM' });
  // 45. "...see him.": Dad hugs him tight
  add(w('l20', 9) - 0.05, 'storm', { ...STORM, exposure: 1.2 }, (T, t, u, S, C) => {
    S.reset(); S.light(0, 28);
    storm(S, C, T, { rain: 0, clear: 1 });
    theoR(S, T, 0.3, 29.4, N, { armR: [-1.4, 0, -0.5], armL: [-1.4, 0, 0.5], head: [-0.1, 0, 0] }, 'happy', 0); S.torch.visible = false;
    S.put(S.dad, 0.3, 27.6, 0, SIT({ armR: [-1.5, 0, -0.55], armL: [-1.5, 0, 0.55], legL: [-1.4, 0, 0], legR: [-0.2, 0, 0], head: [0.1, 0, 0] }), 'sweet', -0.9);
    S.biscuit.root.visible = true; S.biscuit.at(-2.4, 0, 29.2, E - 0.3).pose({ sit: true, wag: T * 14, ears: 0.6 }).setFace('happy');
    if (T > w('l20', 9) + 0.3) S.heart([0.3, 7.2 + (T - w('l20', 9)) * 0.4, 28.4], 1.3, Math.min(1, (T - w('l20', 9) - 0.3) * 3));
    cam(C, T, u, [1.6, 3.6, 35.6], [1.4, 3.7, 34.6], [0.2, 4.4, 27.6], null, 44, 0.012);
  }, { chip: 'DAD ❤️' });

  // ======================= PICTURE DAY, AGAIN =======================
  // 46. "On the next picture day, Theo had the biggest smile in the whole yearbook.": Theo and Biscuit; FLASH; still there
  const tFl2 = w('l21', 9) - 0.04;
  add(ls('l21') - 0.1, 'rooms', HOME, (T, t, u, S, C, fx) => {
    S.reset(); S.light(GX, GZ, 1.05);
    S.put(S.theo, GX - 0.8, STZ, 0, SIT({ armR: [-0.4, 0, -0.1], armL: [-0.9, 0, -0.5] }), T > ls('l21') + 0.6 ? 'hugeGrin' : 'grin', seatY(2.4, 0.66));
    S.biscuit.root.visible = true; S.biscuit.at(GX + 2.2, 0, STZ + 0.4, -0.2).pose({ sit: true, wag: T * 12, ears: 0.6, head: [0, -0.2, 0] }).setFace('happy');
    S.put(S.photog, GX + 0.3, GZ + 6.4, N, { armR: [-1.5, 0, 0.2], armL: [-1.5, 0, -0.2], lean: 0.25 }, 'happy');
    const fk = T > tFl2 ? Math.max(0, 1 - (T - tFl2) / 0.25) : 0;
    S.tcam.fm.emissiveIntensity = 5 * fk; S.flashL.intensity = 260 * fk; fx.flash = 0.55 * fk;
    if (T > tFl2) S.word('FLASH!', [GX + 0.6, 9.4, GZ + 3], T, tFl2, { size: 0.9, dur: 0.5 });
    else S.word('CHEESE!', [GX + 0.8, 9.2, GZ + 5], T, ls('l21') + 0.8, { size: 0.8, dur: 0.9 });
    cam(C, T, u, [GX + 7.5, 6.0, GZ + 1.0], [GX + 6.4, 5.6, GZ - 0.4], [GX + 0.4, 3.6, STZ + 1.6], null, 44, 0.012);
  }, { chip: 'THE NEXT PICTURE DAY 📸' });
  // 47. the photo: the biggest smile in the yearbook
  add(tFl2 + 0.06, 'rooms', PHOTO, (T, t, u, S, C) => {
    S.reset(); S.light(GX, GZ, 1.15);
    S.put(S.theo, GX - 0.8, STZ, 0, SIT({ armR: [-0.4, 0, -0.1], armL: [-0.9, 0, -0.5] }), 'hugeGrin', seatY(2.4, 0.66));
    S.biscuit.root.visible = true; S.biscuit.at(GX + 2.2, 0, STZ + 0.4, -0.2).pose({ sit: true, ears: 0.6, head: [0, -0.2, 0] }).setFace('happy');
    cam(C, T, 0, [GX + 0.4, 4.9, GZ + 1.4], null, [GX + 0.4, 3.5, STZ], null, 36, 0.0, ease, 0.03);
    S.photo(C, 'THEO & BISCUIT  ⭐', smooth(0, 0.25, T - tFl2 - 0.06), 0.03);
    S.stars([GX - 0.8, 5.2, STZ + 1], T, tFl2 + 0.2, { cnt: 8, spread: 3, size: 0.6, dur: 1.0, seed: 70 });
  }, { chip: 'THE BIGGEST SMILE 😁' });

  // ======================= BOO =======================
  // 48. "And when the big kid tried to scare him again...": Theo at his locker, smiling; the big kid tiptoes up behind him
  const tB2o = w('k2', 0) - 0.02;
  const bullyX = (T) => lerp(LDX + 4.5, LDX - 0.4, smooth(ls('l22'), le('l22') - 0.2, T));
  add(ls('l22') - 0.1, 'rooms', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(HLX, HLZ, 1);
    S.put(S.theo, LDX - 3.0, LKZ + 1.2, N + 0.2, { armR: [-1.6, 0, 0.1], armL: [-0.2, 0, -0.1] }, 'smile'); S.bag.visible = true;
    const bx = bullyX(T);
    S.put(S.bully, bx, LKZ + 3.4, W - 0.2, { walk: T * 5, walkAmp: 0.35, armR: [-1.6, 0, 0.4], armL: [-1.6, 0, -0.4], lean: 0.25 }, 'evil');
    cam(C, T, u, [LDX - 8.5, 5.0, HLZ + 6.2], [LDX - 7.6, 4.8, HLZ + 5.6], [LDX - 0.8, 3.8, LKZ + 2.2], null, 48, 0.012);
  }, { chip: 'THE BIG KID TRIED AGAIN...', hud: pin('SCHOOL', ls('l22')) });
  // 49. "Boo!": he jumps; Theo... just turns around
  add(tB2o - 0.08, 'rooms', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(HLX, HLZ, 1);
    const tr = smooth(tB2o + 0.15, tB2o + 0.45, T);
    S.put(S.theo, LDX - 3.0, LKZ + 1.2, lerp(N + 0.2, face(LDX - 3.0, LKZ + 1.2, LDX - 0.6, LKZ + 3.2), tr), { armR: [-0.2, 0, 0.1], armL: [-0.2, 0, -0.1] }, T > tB2o + 0.3 ? 'smirk' : 'smile'); S.bag.visible = true;
    const j = easeOut(clamp((T - tB2o + 0.05) / 0.18));
    S.put(S.bully, LDX - 0.6, LKZ + 3.2, W - 0.2, { armR: [-2.6 * j, 0, 0.6 * j], armL: [-2.6 * j, 0, -0.6 * j], lean: 0.15 * j }, 'yell', 0.4 * Math.sin(Math.PI * j));
    if (T > tB2o) S.word('BOO!', [LDX - 0.4, 8.2, LKZ + 3.4], T, tB2o, { size: 1.2, dur: 0.6 });
    cam(C, T, 0, [LDX - 0.6, 5.0, HLZ + 8.2], null, [LDX - 1.8, 4.0, LKZ + 2.2], null, 48, 0.012);
  }, { chip: 'BOO!' });
  // 50. "BOO!": Theo leans in: BOO! The big kid goes POOF: a cap and two sneakers run away
  const tB3 = w('th4', 0) - 0.02, tBv2 = tB3 + 0.2;
  add(tB3 - 0.12, 'rooms', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(HLX, HLZ, 1);
    const ln = easeOut(clamp((T - tB3 + 0.1) / 0.15));
    S.put(S.theo, LDX - 2.6, LKZ + 1.6, E - 0.4, { armR: [-1.6 * ln, 0, 0.7 * ln], armL: [-1.6 * ln, 0, -0.7 * ln], lean: 0.3 * ln }, ln > 0.3 ? 'yell' : 'smirk'); S.bag.visible = true;
    const run = Math.max(0, T - tBv2 - 0.35);
    S.put(S.bully, LDX - 0.4 + run * 9, LKZ + 3.2 + run * 1.2, run > 0 ? E : W - 0.4, run > 0 ? walkP(T, 15, 0.9, { lean: 0.25 }) : FRIGHT(clamp((T - tB3) / 0.12)), 'scream');
    scare(S, S.bully, T, tBv2, { size: 1.5, seed: 80, word: true });
    S.kids.slice(0, 3).forEach((c, i) => S.put(c, LDX + 5.6 + i * 1.8, LKZ + 4.6 + (i % 2) * 1.2, W - 0.3, { armR: [-1.4, 0, 0.3], armL: [-0.2, 0, -0.2], lean: -0.12, bob: 0.1 * Math.abs(Math.sin(T * 11 + i)) }, T > tBv2 + 0.2 ? 'laugh' : 'shock'));
    if (T > tB3) S.word('BOO!', [LDX - 2.2, 8.0, LKZ + 2.4], T, tB3, { size: 1.6, dur: 0.7 });
    cam(C, T, u, [LDX - 3.2, 5.0, HLZ + 8.2], [LDX - 2.8, 4.9, HLZ + 7.6], [LDX - 0.9, 4.0, LKZ + 2.4], null, 50, 0.014);
  }, { chip: 'BOO! 👻' });
  // 51. "Who's Ghost Boy now?": Theo turns to us: a grin and a wink; behind him a cap and two sneakers run off; everybody laughs
  add(ls('l23') - 0.1, 'rooms', HOME, (T, t, u, S, C) => {
    S.reset(); S.light(HLX, HLZ, 1);
    S.put(S.theo, LDX - 1.6, LKZ + 3.8, 0.05, { armR: [-0.2, 0, 0.1], armL: [-0.2, 0, -0.1], head: [0, -0.05, 0.06] }, T > w('l23', 3) ? 'winkGrin' : 'smirk'); S.bag.visible = true;
    const run = T - tBv2 - 0.35;
    S.put(S.bully, LDX - 0.4 + run * 9, LKZ + 3.2 + run * 1.2, E, walkP(T, 15, 0.9, { lean: 0.25 }), 'scream'); S.bully.ghost(1);
    S.kids.slice(0, 3).forEach((c, i) => { const kx = [LDX - 4.2, LDX + 0.9, LDX + 2.6][i]; S.put(c, kx, LKZ + 1.5, E - 0.5, { armR: [-1.5, 0, 0.3], armL: [-0.2, 0, -0.2], lean: -0.12, bob: 0.1 * Math.abs(Math.sin(T * 11 + i)) }, 'laugh'); });
    cam(C, T, u, [LDX - 1.2, 4.6, LKZ + 11.2], [LDX - 1.3, 4.4, LKZ + 10.2], [LDX - 1.3, 4.0, LKZ + 2.2], null, 50, 0.01);
  }, { chip: "WHO'S GHOST BOY NOW? 😏" });

  return { shots };
}
