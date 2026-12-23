// Shot list for "In This Town - The Blank Map" (Part 33). Bright Roblox style, cuts every 1–2.5 s, label chips and a
// location pin (📍). In this town, on your tenth birthday a treasure map falls out of the sky. My sister's led to a golden
// yo-yo, Tyler's to a pirate chest full of candy. Mine was blank. Grandpa smiled: "Some maps need a little walking." So I
// walked, and a line drew itself behind me, on the map and on the ground. I met Zoe, whose map was blank too. After a month
// all our lines crossed at the oldest tree in town, and under it was Grandpa's own map from when he was ten.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeTown, HOME, TABLE, TABLE_H, PORCH, PORCH_RY, TY_H, CHEST, BAKERY, DONUT, LIB, SCHOOL, FALLS, FALLS_H, PLAY, PLAT_Y, POND, CREEKZ,
  BRIDGE, WILD, FROG_ROCK, BENCH, OAK, DIG, PATHZ, KAT } from './sets.js';

export const makers = { town: () => makeTown() };
export const captionStyle = { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.35,
  emoji: { map: '🗺️', maps: '🗺️', treasure: '🗺️', sky: '☁️', birthday: '🎂', tenth: '🔟', golden: '✨', yoyo: '🪀', slide: '🛝', buried: '⛏️',
    pirate: '🏴‍☠️', chest: '🧰', candy: '🍬', best: '🤩', ever: '🤩', opened: '📜', blank: '😶', broken: '💔', grandpa: '👴', smiled: '😊',
    walking: '🚶', walked: '🚶', step: '👣', line: '✏️', drew: '✏️', bakery: '🍩', library: '📚', creek: '🌿', nobody: '🤫', frog: '🐸',
    football: '🏈', waterfall: '🌊', school: '🏫', zoe: '👧', only: '☝️', together: '🤝', month: '📅', crossed: '❌', spot: '❌', tree: '🌳',
    oldest: '🌳', dug: '⛏️', rusty: '📦', box: '📦', ten: '🔟', lines: '✏️', note: '📝', "grandpa's": '👴', week: '📅', drawing: '✏️',
    "mia's": '👧', "tyler's": '😋' } };
export const chipStyle = { y: 0.155 };
export const style = { roblox: true };

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s;
  const le = (id) => line(id).e;
  const w = (id, i) => line(id).words[i].s;
  const we = (id, i) => { const L = line(id); return L.words[i].e ?? (i + 1 < L.words.length ? L.words[i + 1].s : L.e); };

  const cam = (C, T, u, a, b, la, lb, fov = 45, shake = 0.02, e = ease, roll = 0) => {
    const k = e(clamp(u));
    const p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    const s = shake;
    C.position.set(p[0] + noise1(T * 0.9, 1) * s, p[1] + noise1(T * 0.8, 2) * s, p[2] + noise1(T * 0.7, 3) * s);
    C.up.set(0, 1, 0);
    C.lookAt(l[0] + noise1(T * 0.6, 4) * s * 0.6, l[1] + noise1(T * 0.5, 5) * s * 0.6, l[2]);
    if (roll) C.rotateZ(roll);
    C.fov = fov; C.near = 0.3; C.far = 6000; C.updateProjectionMatrix();
  };
  const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const kick = (T, t0, amp, dur = 0.5) => { const a = T - t0; return a < 0 || a > dur ? 0 : amp * (1 - a / dur) ** 2; };
  const shots = [];
  const add = (start, set, fx, run, extra = {}) => shots.push({ start, set, fx, run, ...extra });
  const DAY = { exposure: 1.02, bloom: [0.35, 0.5, 0.86], vignette: 0.2, sat: 1.2 };
  const MAPFX = { exposure: 1.0, bloom: [0.45, 0.5, 0.84], vignette: 0.3, sat: 1.15 };
  const GOLD = { exposure: 1.04, bloom: [0.5, 0.55, 0.8], vignette: 0.3, sat: 1.22 };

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
  const pin = (text, t0 = null) => (T) => ({ icon: '📍', text, pop: t0 != null && T >= t0 && T - t0 < 1 ? T - t0 : null });
  const CHEER = (T, ph = 0, x = {}) => ({ armR: [-2.7 + Math.sin(T * 9 + ph) * 0.2, 0, -0.35], armL: [-2.7 + Math.sin(T * 9 + ph + 1) * 0.2, 0, 0.35], bob: Math.abs(Math.sin(T * 7 + ph)) * 0.3, ...x });
  const CLAP = (T, ph = 0, x = {}) => { const c = Math.abs(Math.sin(T * 9 + ph)); return { armR: [-1.4, 0, 0.1 + 0.45 * c], armL: [-1.4, 0, -0.1 - 0.45 * c], ...x }; };
  const HOLD = (x = {}) => ({ armR: [-1.2, 0, 0.2], armL: [-1.2, 0, -0.2], ...x });           // both hands out in front (a map)
  const HIGH = (x = {}) => ({ armR: [-2.2, 0, 0.18], armL: [-2.2, 0, -0.18], ...x });          // holding something up high
  const head = (S, c, dy = 0) => { const h = S.headAt(c); return [h[0], h[1] + dy, h[2]]; };
  const V = new THREE.Vector3(), Q = new THREE.Quaternion();
  const wpos = (o) => { o.updateMatrixWorld(true); o.getWorldPosition(V); return [V.x, V.y, V.z]; };
  // a point d in front of an object's face (its local +z), and its centre
  const front = (o, d) => { o.updateMatrixWorld(true); o.getWorldQuaternion(Q); const n = new THREE.Vector3(0, 0, 1).applyQuaternion(Q); const p = wpos(o); return [p[0] + n.x * d, p[1] + n.y * d, p[2] + n.z * d]; };
  const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const R = (S, T, mood = 0) => { S.reset(); S.setMood(mood); S.tick(T); };
  const paper = (o) => o.userData.paper;
  // the map line: where my line has got to by each place
  const K_BAKERY = KAT('bakery'), K_LIB = KAT('library'), K_CREEK = KAT('creek'), K_FROG = KAT('frog'), K_FALLS = KAT('falls'), K_BRIDGE = KAT('bridge');
  const K_ZBRIDGE = KAT('bridge', 'zoe');
  // a map held open in front of someone (reading it, or showing it to the camera)
  const reading = (S, m, k, o = {}) => { m.visible = true; m.position.set(0, 3.3, 2.15); m.rotation.set(0.45, Math.PI, 0); paper(m).draw({ k, ...o }); };
  const showing = (S, m, k, o = {}, y = 3.55) => { m.visible = true; m.position.set(0, y, 2.3); m.rotation.set(-0.08, 0, 0); paper(m).draw({ k, ...o }); };
  // walking: the deck of the red bridge (y of its planks at world z)
  const deckY = (z) => { const t = clamp((z - (BRIDGE[1] - 6)) / 12); return 0.6 + Math.sin(Math.PI * t) * 2.2 + 0.15; };

  // ---------- the party on our front lawn ----------
  const [TX, TZ] = TABLE;
  const ME_AT = [TX - 0.6, TZ - 5.0];
  const KIDP = [[-4.2, TZ - 3.8, 0.15], [4.6, TZ - 3.0, -0.2], [-6.0, TZ - 1.2, 0.9], [6.0, TZ - 1.0, -0.9], [-4.6, TZ + 3.0, 2.6]];
  const KFACE = ['happy', 'smile', 'happy', 'grin', 'smile'];
  const TY_AT = [6.4, TZ + 2.6];
  const partyKids = (S, T, mood = 'happy', look = null) => S.kids.forEach((c, j) => {
    const [x, z, ry] = KIDP[j];
    const r = look ? face(x, z, look[0], look[1]) : ry;
    if (mood === 'cheer') S.put(c, x, z, r, CHEER(T, j * 1.3), j % 2 ? 'laugh' : 'hugeGrin');
    else if (mood === 'clap') S.put(c, x, z, r, CLAP(T, j), j % 2 ? 'happy' : 'grin');
    else if (mood === 'up') S.put(c, x, z, r, { head: [-0.45, 0, 0], armR: [-0.4, 0, -0.2] }, 'gasp');
    else if (mood === 'gasp') S.put(c, x, z, r, { armR: [-1.6, 0, 0.6], armL: [-1.6, 0, -0.6], head: [0.15, 0, 0] }, ['gasp', 'shock', 'gasp', 'nervous', 'shock'][j]);
    else if (mood === 'laugh') S.put(c, x, z, r, { armR: [-0.6, 0, 0.5], armL: [-0.6, 0, -0.5], lean: 0.15 + 0.05 * Math.sin(T * 18 + j), bob: 0.05 * Math.abs(Math.sin(T * 14 + j)) }, j % 2 ? 'laugh' : 'grin');
    else S.put(c, x, z, r, { armR: [0.1 * Math.sin(T * 2 + j), 0, -0.1] }, KFACE[j]);
  });
  const grandpaRock = (S, T, pose = {}, faceName = 'smile') => {
    const a = 0.06 * Math.sin(T * 2.2);
    S.rocker.rotation.set(a, PORCH_RY, 0, 'YXZ');
    const c = S.put(S.grandpa, PORCH[0], PORCH[1] + 0.2, PORCH_RY, SIT({ armR: [-0.7, 0, -0.35], armL: [-0.7, 0, 0.35], ...pose }), faceName, seatY(2.05, 0.97) + 0.04);
    c.root.rotation.set(a, PORCH_RY, 0, 'YXZ');
    return c;
  };
  // a scroll falling from the sky to a point, arriving at t1, spinning; a glow and sparkles trail it
  const fallScroll = (S, T, t0, t1, to, from = null) => {
    const k = clamp((T - t0) / (t1 - t0));
    const f = from ?? [to[0] + 6, to[1] + 34, to[2] - 4];
    const q = 1 - (1 - k) ** 1.6;
    const p = [lerp(f[0], to[0], q) + Math.sin(T * 3) * 0.8 * (1 - k), lerp(f[1], to[1], q), lerp(f[2], to[2], q)];
    S.scroll.visible = true; S.scroll.position.set(...p); S.scroll.rotation.set(T * 1.7 * (1 - k), 0.3, T * 3.1 * (1 - k));
    S.glow(p, 4.5 + 1.2 * Math.sin(T * 9), 0.75, 0, 0xffe7a0);
    for (let i = 0; i < 6; i++) { const tt = t0 + i * (t1 - t0) / 6; if (T > tt && T < tt + 0.8) S.stars(p.map((v, j) => v + [0.3, 1.2, -0.2][j] * (1 + i * 0.1)), T, tt, { cnt: 3, dur: 0.8, spread: 1.6, size: 0.6, seed: 11 + i }); }
    return p;
  };

  // ======================= THE RULE =======================
  // 1. "In this town, on your tenth birthday,": over the rooftops; a glowing scroll comes tumbling out of the blue sky
  add(0, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(-20, -10);
    const p = [-29 + Math.sin(T * 2.4) * 1.2, 62 - 22 * T, -12 + 2 * T];
    S.scroll.visible = true; S.scroll.position.set(...p); S.scroll.rotation.set(T * 1.6, 0.4, T * 2.9);
    S.glow(p, 7 + Math.sin(T * 9), 0.85, 0, 0xffe7a0);
    for (let i = 0; i < 5; i++) S.stars([p[0], p[1] + 3 + i * 2.5, p[2]], T, i * 0.4, { cnt: 4, dur: 1.0, spread: 2.4, size: 1.1, seed: 3 + i });
    cam(C, T, u, [-17, 2.6, 5], [-18, 3.4, 4], [-28, 26, -13], [-29, 30, -13], 54, 0.03);
  }, { chip: '10TH BIRTHDAY = TREASURE MAP 🗺️' });
  // 2. "a treasure map falls out of the sky.": a birthday kid in a party hat catches it, hugs it, jumps
  const tCatch = w('l01', 11);
  add(w('l01', 7) - 0.12, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(-30, -10);
    const KX = -30, KZ = -9.8, up = T < tCatch, KY = 0.5;
    const hop = T > tCatch + 0.25 ? Math.abs(Math.sin((T - tCatch - 0.25) * 7)) * 0.9 : 0;
    S.put(S.bday, KX, KZ, 0.25, up ? { armR: [-2.75, 0, -0.25], armL: [-2.75, 0, 0.25], head: [-0.5, 0, 0], bob: 0.15 } : HOLD({ armR: [-1.0, 0, 0.55], armL: [-1.0, 0, -0.55], bob: hop }),
      up ? 'starry' : 'hugeGrin', KY);
    S.bdayBalloon.visible = true;
    const h = S.headAt(S.bday);
    if (up) fallScroll(S, T, w('l01', 7) - 0.6, tCatch, [KX + 0.1, h[1] + 1.6, KZ + 0.4]);
    else { S.scroll.visible = true; const hh = S.hand(S.bday, 'R'), hl = S.hand(S.bday, 'L'); S.scroll.position.set((hh[0] + hl[0]) / 2, (hh[1] + hl[1]) / 2 + 0.1, (hh[2] + hl[2]) / 2 + 0.2); S.scroll.rotation.set(0, 0.25, 0); }
    S.burst([KX, h[1] + 1.0, KZ + 0.6], 7, T > tCatch && T < tCatch + 0.5 ? 1 - (T - tCatch) / 0.5 : 0, T);
    S.stars([KX, h[1] + 0.6, KZ + 0.4], T, tCatch, { cnt: 12, dur: 0.9, spread: 3, size: 0.6, seed: 4 });
    cam(C, T, u, [KX + 3.4, 1.7, KZ + 9.6], [KX + 2.9, 1.9, KZ + 8.6], [KX, 4.4, KZ], [KX, 3.6, KZ], 50, 0.015);
  }, { chip: '10TH BIRTHDAY = TREASURE MAP 🗺️' });

  // ======================= MIA =======================
  // 3. "My sister Mia's map": Mia runs through the park reading her map
  const MIA_Z = PATHZ - 0.4;
  add(ls('l02') - 0.08, 'town', DAY, (T, t, u, S, C) => {
    R(S, T);
    const x = 82 + 6.5 * t; S.light(x, -30);
    S.put(S.mia, x, MIA_Z, E, walkP(T, 13, 0.85, HOLD({ lean: 0.12 })), 'determined');
    reading(S, S.miaMap, 1);
    cam(C, T, u, [x + 10.5, 3.4, MIA_Z + 3.4], [x + 10.0, 3.2, MIA_Z + 3.2], [x + 0.8, 2.8, MIA_Z], [x + 1.0, 2.7, MIA_Z], 46, 0.03);
  }, { chip: "MIA'S MAP 🗺️", hud: pin('THE PARK', ls('l02')) });
  // 4. "led to a golden yo-yo,": she digs like a dog in the sandbox, right under the slide
  const DIGM = [PLAY[0] + 7.0, PLAY[1] + 2.6];
  add(w('l02', 4) - 0.05, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(DIGM[0], DIGM[1]);
    const s = Math.sin(T * 19);
    S.put(S.mia, DIGM[0], DIGM[1] + 1.6, N, { armR: [-1.1 + 0.7 * s, 0, 0.1], armL: [-1.1 - 0.7 * s, 0, -0.1], lean: 0.55, legL: [-0.5, 0, 0], legR: [0.3, 0, 0], bob: -0.5, head: [0.1, 0, 0] }, 'determined');
    S.sandHole.visible = true; S.sandHole.position.set(DIGM[0], 0.32, DIGM[1]); S.sandHole.scale.setScalar(0.5 + 0.6 * u);
    for (let i = 0; i < 5; i++) S.sandFx([DIGM[0], 0.5, DIGM[1] + 0.4], T, t0s + i * 0.25, { cnt: 6, dur: 0.6, speed: 3, up: 6, g: 20, size: 1.2, seed: 7 + i, dir: [0, 0, 1] });
    S.miaMap.visible = false;
    cam(C, T, u, [DIGM[0] + 10.5, 4.6, DIGM[1] + 6.5], [DIGM[0] + 9.4, 4.3, DIGM[1] + 5.8], [DIGM[0] - 2.0, 2.4, DIGM[1] - 0.6], null, 48, 0.02);
  }, { chip: "MIA'S MAP = GOLDEN YO-YO 🪀" });
  const t0s = w('l02', 4) - 0.05;
  // 5. "buried under the slide.": she holds it up: it shines; it spins down its string and back up
  add(w('l02', 9) - 0.05, 'town', GOLD, (T, t, u, S, C) => {
    R(S, T); S.light(DIGM[0], DIGM[1]);
    const mx = DIGM[0] - 0.6, mz = DIGM[1] + 2.4;
    S.put(S.mia, mx, mz, -1.0, { armR: [-1.45 + 0.12 * Math.sin(T * 8.4), 0, 0.05], armL: [-0.3, 0, 0.55], bob: 0.06 * Math.abs(Math.sin(T * 6)) }, 'starry');
    const hnd = S.hand(S.mia, 'R');
    const yy = 0.35 + 0.65 * Math.abs(Math.sin(T * 4.2)) ** 0.7;
    S.yoyo.visible = true; S.yoyo.position.set(hnd[0], hnd[1] - 2.2 * yy - 0.15, hnd[2]); const str = S.yoyo.children[2]; str.scale.y = yy; str.position.y = 1.1 * yy; S.yoyo.children.forEach((c, i) => { if (i < 2) c.rotation.z = T * 14; });
    S.yoyo.rotation.set(0, 0.3, 0);
    const yp = wpos(S.yoyo);
    S.glow(yp, 2.0 + 0.3 * Math.sin(T * 8), 0.55, 0, 0xffd34d);
    S.stars(yp, T, ls('l02') + 2.5, { cnt: 10, dur: 0.9, spread: 2.2, size: 0.5, seed: 9 });
    S.stars(yp, T, ls('l02') + 3.2, { cnt: 8, dur: 0.9, spread: 2.0, size: 0.45, seed: 10 });
    const h = head(S, S.mia), mid = [(h[0] + yp[0]) / 2, (h[1] + yp[1]) / 2, (h[2] + yp[2]) / 2];
    cam(C, T, u, [mid[0] + 1.4, mid[1] + 1.0, mid[2] + 10.0], [mid[0] + 1.1, mid[1] + 0.9, mid[2] + 9.0], add3(mid, [0, 0.45, 0]), null, 46, 0.015);
  }, { chip: "MIA'S MAP = GOLDEN YO-YO 🪀" });

  // ======================= TYLER =======================
  const [CX, CZ] = CHEST;
  const TYC = [CX - 2.7, CZ + 0.9];
  const tLid = w('l03', 5), tPop = w('l03', 8) - 0.15;
  const lidOpen = (T) => -1.95 * easeOut(clamp((T - tLid) / 0.4)) + 0.12 * Math.sin((T - tLid) * 18) * Math.exp(-(T - tLid) * 5) * (T > tLid ? 1 : 0);
  const fountain = (S, T, from) => { for (let i = 0; i < 6; i++) S.candies([CX, 2.0, CZ], T, from + i * 0.22, { cnt: 9, dur: 1.4, speed: 3.6, up: 15, g: 20, size: 1.4, seed: 21 + i, spin: 9 }); };
  // 6. "Tyler's led to a pirate chest": Tyler, map in hand, in front of an old chest in his yard; the lid creaks open
  add(ls('l03') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(CX, CZ);
    S.chest.lid.rotation.x = lidOpen(T);
    const open = T > tLid;
    S.put(S.tyler, TYC[0], TYC[1], face(TYC[0], TYC[1], CX, CZ), open ? { armR: [-1.3, 0, 0.3], armL: [-1.3, 0, -0.3], lean: 0.1 } : { armL: [-1.2, 0, -0.1], armR: [-0.2, 0, -0.1] }, open ? 'gasp' : 'determined');
    if (open) S.glow([CX, 2.6, CZ], 7, 0.6 * clamp((T - tLid) / 0.3), 0, 0xffd27a);
    cam(C, T, u, [CX + 0.4, 4.0, CZ + 13.5], [CX + 0.1, 3.6, CZ + 12.2], [CX - 1.3, 2.4, CZ + 0.4], null, 48, 0.02);
  }, { chip: "TYLER'S MAP = PIRATE CHEST 🏴‍☠️", hud: pin("TYLER'S HOUSE", ls('l03')) });
  // 7. "full of candy.": a fountain of candy shoots out of the chest; Tyler throws his arms up
  add(w('l03', 6) - 0.05, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(CX, CZ);
    S.chest.lid.rotation.x = lidOpen(T);
    S.put(S.tyler, TYC[0], TYC[1], face(TYC[0], TYC[1], CX, CZ) * 0.4, CHEER(T), 'starry');
    fountain(S, T, tPop);
    S.glow([CX, 2.6, CZ], 8, 0.55, 0, 0xffd27a);
    S.word('YUM!', [CX + 0.2, 6.6, CZ + 1.0], T, tPop + 0.3, { size: 1.1, dur: 0.9 });
    cam(C, T, u, [CX - 0.6, 2.6, CZ + 12.0], [CX - 0.6, 2.9, CZ + 11.0], [CX - 0.8, 3.6, CZ], [CX - 0.8, 4.0, CZ], 54, 0.03);
  }, { chip: "TYLER'S MAP = PIRATE CHEST 🏴‍☠️" });
  // 8. "Best. Birthday. Ever!": candy raining down on him; he stuffs his face
  add(ls('t0') - 0.12, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(CX, CZ);
    S.chest.lid.rotation.x = -1.95;
    const wds = [w('t0', 0), w('t0', 1), w('t0', 2)];
    const hit = wds.reduce((a, s) => a + kick(T, s, 1, 0.3), 0);
    S.put(S.tyler, TYC[0], TYC[1], 0.25, CHEER(T, 0, { bob: 0.4 * hit, head: [-0.1, 0, 0.1 * Math.sin(T * 6)] }), talk(T, 't0', 'laugh', 'hugeGrin'));
    S.candy.visible = true;
    for (let i = 0; i < 5; i++) S.candies([TYC[0] + (i - 2) * 0.8, 9, TYC[1]], T, ls('t0') - 0.4 + i * 0.3, { cnt: 8, dur: 1.4, speed: 2.4, up: 1, g: 12, size: 1.3, seed: 40 + i, spin: 8, floor: 0.2 });
    const h = head(S, S.tyler);
    cam(C, T, u, [h[0] + 1.8, h[1] + 0.3, h[2] + 8.6], [h[0] + 1.5, h[1] + 0.3, h[2] + 7.6], [h[0], h[1] + 0.3, h[2]], null, 46, 0.02);
  }, { chip: "TYLER'S MAP = PIRATE CHEST 🏴‍☠️" });

  // ======================= MY BIRTHDAY =======================
  const tMyCatch = w('l04', 5) - 0.1;
  const myScrollHands = (S) => { const a = S.hand(S.me, 'R'), b = S.hand(S.me, 'L'); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.1, (a[2] + b[2]) / 2 + 0.15]; };
  // 9. "So on my tenth birthday": our front lawn; the cake, the kids, Grandpa rocking; my scroll comes down
  add(ls('l04') - 0.12, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(0, -16);
    const up = T < tMyCatch;
    S.put(S.me, ME_AT[0], ME_AT[1], 0, up ? { armR: [-2.7, 0, -0.2], armL: [-2.7, 0, 0.2], head: [-0.5, 0, 0], bob: 0.1 } : HOLD({ armR: [-1.0, 0, 0.5], armL: [-1.0, 0, -0.5] }), up ? 'starry' : 'hugeGrin');
    partyKids(S, T, T > ls('l04') + 0.5 ? 'up' : 'happy');
    S.put(S.tyler, TY_AT[0], TY_AT[1], face(TY_AT[0], TY_AT[1], ME_AT[0], ME_AT[1]), { armR: [-1.9, 0, 0.5], head: [-0.4, 0, 0] }, 'smirk'); S.candy.visible = true;
    grandpaRock(S, T, {}, 'smile');
    S.put(S.mia, -8.6, TZ + 4.0, 2.4, { head: [-0.3, 0, 0], armR: [0.1, 0, -0.1] }, 'smile');
    const hh = S.headAt(S.me);
    if (up) fallScroll(S, T, ls('l04') + 0.2, tMyCatch, [ME_AT[0], hh[1] + 1.5, ME_AT[1] + 0.3], [ME_AT[0] + 4, 30, ME_AT[1] - 8]);
    else { S.scroll.visible = true; S.scroll.position.set(...myScrollHands(S)); S.scroll.rotation.set(0, 0, 0); }
    S.burst([ME_AT[0], hh[1] + 0.8, ME_AT[1] + 0.4], 7, T > tMyCatch && T < tMyCatch + 0.45 ? 1 - (T - tMyCatch) / 0.45 : 0, T);
    cam(C, T, u, [-0.6, 5.6, 1.2], [-0.6, 5.4, -0.6], [-0.6, 7.6, TZ - 5], [-0.6, 6.2, TZ - 5], 50, 0.02);
  }, { chip: 'MY 10TH BIRTHDAY 🎂', hud: pin('MY HOUSE', ls('l04')) });
  // 10. "I opened mine...": the ribbon pops, the map rolls open; my face lights up
  const tOpen = w('l04', 6);
  add(w('l04', 5) - 0.05, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(0, -16);
    const k = easeOut(clamp((T - tOpen) / 0.4));
    S.put(S.me, ME_AT[0], ME_AT[1], 0, HOLD({ armR: [-1.2, 0, lerp(0.6, 0.18, k)], armL: [-1.2, 0, lerp(-0.6, -0.18, k)] }), k > 0.5 ? 'starry' : 'hugeGrin');
    partyKids(S, T, 'happy', ME_AT);
    if (k < 0.05) { S.scroll.visible = true; S.scroll.position.set(...myScrollHands(S)); }
    else { reading(S, S.myMap, 0, { blank: true }); S.myMap.scale.set(lerp(0.12, 1, k), 1, 1); }
    S.stars(front(S.myMap, -0.2), T, tOpen, { cnt: 12, dur: 0.8, spread: 2.6, size: 0.5, seed: 14 });
    const h = head(S, S.me);
    cam(C, T, u, [-2.2, 4.6, TZ + 2.2], [-1.9, 4.4, TZ + 1.4], [h[0] + 0.1, h[1] - 0.5, h[2] + 0.6], null, 44, 0.015);
  }, { chip: 'MY 10TH BIRTHDAY 🎂' });
  // 11. "It was blank.": the map, close: nothing. Not a line. (A quick push in.)
  add(ls('l05') - 0.05, 'town', MAPFX, (T, t, u, S, C) => {
    R(S, T); S.light(0, -16);
    S.put(S.me, ME_AT[0], ME_AT[1], 0, HOLD(), 'shock'); S.me.body.visible = false;
    reading(S, S.myMap, 0, { blank: true });
    const c = wpos(S.myMap), f1 = front(S.myMap, 3.0), f2 = front(S.myMap, 2.25);
    cam(C, T, u, f1, f2, c, null, 46, 0.006, (x) => easeOut(clamp(x * 2.2)));
  }, { chip: 'MY MAP = BLANK?! 😶' });
  // 12. "Dude. Your map is broken.": Tyler leans in over my shoulder, chewing
  const TYME = [ME_AT[0] - 2.0, ME_AT[1] + 0.6];
  add(ls('t1') - 0.08, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(0, -16);
    S.put(S.me, ME_AT[0], ME_AT[1], 0.1, HOLD(), 'worried');
    reading(S, S.myMap, 0, { blank: true });
    S.put(S.tyler, TYME[0], TYME[1], 0.6, { lean: 0.28, armR: [-2.4 + 0.25 * Math.abs(Math.sin(T * 9)), 0, 0.9], armL: [-0.9, 0, 0.6], head: [0.15, 0, -0.15] }, talk(T, 't1', 'laugh', 'smirk'));
    S.candy.visible = true;
    partyKids(S, T, T > w('t1', 4) ? 'laugh' : 'happy', ME_AT);
    const h = head(S, S.tyler), m = head(S, S.me);
    cam(C, T, u, [-3.2, 4.8, TZ + 4.4], [-3.0, 4.6, TZ + 3.4], [(h[0] + m[0]) / 2, m[1] - 0.5, m[2] + 0.3], null, 46, 0.015);
  }, { chip: 'MY MAP = BLANK?! 😶' });
  // 13. "But Grandpa just smiled.": Grandpa in his rocking chair; a slow warm smile
  add(ls('l06') - 0.12, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(-8, -16);
    grandpaRock(S, T, { armR: [-0.7, 0, -0.35], armL: [-0.7, 0, 0.35] }, T > w('l06', 3) ? 'sweet' : 'smile');
    partyKids(S, T, 'happy');
    const h = head(S, S.grandpa);
    cam(C, T, u, [h[0] + 5.6, h[1] + 0.5, h[2] + 9.6], [h[0] + 4.6, h[1] + 0.4, h[2] + 8.0], [h[0], h[1] - 0.9, h[2]], null, 42, 0.012);
  }, { chip: 'GRANDPA 👴' });
  // 14. "Some maps need a little walking.": he leans forward and taps my blank map; a wink on "walking"
  const tTap = w('g1', 4), tWink = w('g1', 5);
  add(ls('g1') - 0.12, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(-8, -16);
    const tap = T > tTap - 0.2 ? Math.sin(clamp((T - tTap + 0.2) / 0.5) * Math.PI) : 0;
    const g = grandpaRock(S, T, { armR: [-0.7 - 0.8 * tap, 0, -0.2], lean: 0.12 + 0.1 * tap }, T > tWink + 0.05 && T < tWink + 0.6 ? 'wink' : talk(T, 'g1', 'happy', 'sweet'));
    const gx = PORCH[0] + Math.sin(PORCH_RY) * 3.6, gz = PORCH[1] + Math.cos(PORCH_RY) * 3.6;
    S.put(S.me, gx, gz, face(gx, gz, PORCH[0], PORCH[1]), HOLD(), 'worried');
    reading(S, S.myMap, 0, { blank: true });
    const h = head(S, g), m = head(S, S.me);
    const back = [m[0] + (m[0] - h[0]) * 0.9 + 1.6, m[1] + 1.2, m[2] + (m[2] - h[2]) * 0.9 + 0.8];
    cam(C, T, u, back, add3(back, [-0.4, -0.15, -0.5]), [(h[0] * 2 + m[0]) / 3, h[1] - 0.6, (h[2] * 2 + m[2]) / 3], null, 44, 0.012);
  }, { chip: 'GRANDPA 👴' });

  // ======================= WALKING =======================
  const WALKZ = -9.6, SWY = 0.5;
  const myX = (T) => 3.0 - 3.4 * (T - ls('l07') + 0.25);
  const walkTrail = (S, x, z, start) => S.trail([start, [x + 0.9, z]], 1, { gap: 1.5, y: SWY + 0.06 });
  // 15. "So I walked. And with every step,": out of the yard and down the sidewalk; a golden dotted line appears behind me
  add(ls('l07') - 0.25, 'town', DAY, (T, t, u, S, C) => {
    R(S, T);
    const x = myX(T); S.light(x, -10);
    S.put(S.me, x, WALKZ, W, walkP(T, 9, 0.6, HOLD({ armR: [-1.05, 0, 0.2], armL: [-1.05, 0, -0.2] })), T > w('l07', 3) ? 'starry' : 'determined', SWY);
    reading(S, S.myMap, clamp((T - w('l07', 3)) / 6) * 0.04);
    walkTrail(S, x, WALKZ, [4.5, -15.5]);
    const tip = [x + 1.0, SWY + 0.25, WALKZ];
    S.glow2(tip, 2.6 + 0.4 * Math.sin(T * 12), 0.8, 0, 0xffd34d);
    for (let i = 0; i < 6; i++) S.stars(tip, T, w('l07', 3) + i * 0.24, { cnt: 3, dur: 0.5, spread: 1.0, size: 0.35, seed: 30 + i });
    cam(C, T, u, [x - 4.6, 3.6, WALKZ + 10.0], [x - 4.2, 3.4, WALKZ + 9.2], [x + 1.6, 1.6, WALKZ - 0.6], null, 48, 0.02);
  }, { chip: 'EVERY STEP = A NEW LINE ✏️' });
  // 16. "a line drew itself on my map.": over my shoulder: a red dotted line crawls across the paper behind a glowing tip
  const tDraw0 = w('l07', 7) - 0.15, tDraw1 = le('l07') + 0.2;
  add(w('l07', 7) - 0.28, 'town', MAPFX, (T, t, u, S, C) => {
    R(S, T);
    const x = myX(T) * 0.4 - 8; S.light(x, -10);
    S.put(S.me, x, WALKZ, W, walkP(T, 6, 0.3, HOLD()), 'starry', SWY);
    const k = lerp(0.008, K_BAKERY + 0.004, sm((T - tDraw0) / (tDraw1 - tDraw0)));
    reading(S, S.myMap, k);
    S.me.body.visible = false;
    const c = wpos(S.myMap), f1 = front(S.myMap, 2.9), f2 = front(S.myMap, 2.4);
    cam(C, T, u, f1, f2, c, null, 48, 0.01);
  }, { chip: 'EVERY STEP = A NEW LINE ✏️' });
  // 17. "The bakery.": me, gaping up at the bakery's giant donut; the line on the sidewalk behind me
  add(ls('l08') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(BAKERY[0], -10);
    const x = BAKERY[0] + 2.0 - 1.2 * t;
    S.put(S.me, x, WALKZ - 0.4, -2.4, walkP(T, 5, 0.3, HOLD({ head: [-0.55, 0, 0] })), 'starry', SWY);
    reading(S, S.myMap, K_BAKERY);
    walkTrail(S, x - 0.9, WALKZ - 0.4, [BAKERY[0] + 30, WALKZ]);
    cam(C, T, u, [BAKERY[0] + 7.0, 2.4, 1.5], [BAKERY[0] + 6.6, 2.6, 0.8], [BAKERY[0] - 0.6, 11, -18], [BAKERY[0] - 0.6, 12, -18], 58, 0.015);
  }, { hud: pin('THE BAKERY', ls('l08') - 0.1) });
  // 18. "The library.": up the library steps, map out
  add(w('l08', 2) - 0.05, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(LIB[0], -14);
    const z = lerp(-17.6, -19.6, t / 0.7), y = clamp((-17.6 - z) / 2) * 1.0 + 0.2;
    S.put(S.me, LIB[0] + 1.2, z, N, walkP(T, 9, 0.5, HOLD()), 'happy', y);
    reading(S, S.myMap, K_LIB);
    S.trail([[LIB[0] + 30, WALKZ], [LIB[0] + 12, WALKZ], [LIB[0] + 1.2, -12], [LIB[0] + 1.2, z + 0.9]], 1, { gap: 1.5, y: SWY + 0.06 });
    cam(C, T, u, [LIB[0] + 7.5, 3.0, -3.0], [LIB[0] + 7.0, 3.4, -3.8], [LIB[0] + 0.4, 7.6, -22], null, 50, 0.015);
  }, { hud: pin('THE LIBRARY', w('l08', 2) - 0.05) });
  // 19. "The creek nobody goes to.": pushing through reeds taller than me; nobody's been here in years
  const CRZ = CREEKZ + 5.8;
  add(w('l08', 4) - 0.06, 'town', { ...DAY, sat: 1.25 }, (T, t, u, S, C) => {
    R(S, T); S.light(WILD[0], CREEKZ);
    const x = WILD[0] - 18 + 2.6 * t;
    S.put(S.me, x, CRZ, E + 0.15, walkP(T, 8, 0.5, { armR: [-1.3, 0, -0.6 + 0.2 * Math.sin(T * 4)], armL: [-1.4, 0, 0.5] }), T > w('l08', 6) ? 'starry' : 'nervous');
    S.trail([[WILD[0] - 40, CRZ + 12], [WILD[0] - 30, CRZ + 2], [x - 0.9, CRZ]], 1, { gap: 1.5 });
    cam(C, T, u, [x + 6.4, 2.2, CRZ + 6.0], [x + 6.6, 2.4, CRZ + 5.2], [x + 0.4, 2.8, CRZ - 0.6], [x + 0.8, 2.8, CRZ - 0.8], 50, 0.03);
  }, { hud: pin('THE CREEK', w('l08', 4) - 0.06) });
  // 20. "I found a frog the size of a football.": I hold it up; its throat puffs; RIBBIT!
  const FME = [FROG_ROCK[0], CRZ + 0.2];
  const tRib = w('l09', 8) + 0.05;
  add(ls('l09') - 0.1, 'town', { ...DAY, sat: 1.25 }, (T, t, u, S, C) => {
    R(S, T); S.light(FME[0], CRZ);
    S.put(S.me, FME[0], FME[1], 0.15, HOLD({ armR: [-1.15, 0, 0.42], armL: [-1.15, 0, -0.42], bob: 0.05 * Math.sin(T * 5) }), T > tRib ? 'laugh' : 'starry');
    const a = S.hand(S.me, 'R'), b = S.hand(S.me, 'L');
    S.frog.visible = true; S.frog.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.35, (a[2] + b[2]) / 2 + 0.2); S.frog.rotation.set(0, 0.15, 0);
    const puff = kick(T, tRib, 1, 0.55) + kick(T, tRib + 0.7, 0.8, 0.5);
    S.frog.userData.throat.scale.setScalar(0.4 + 1.3 * puff);
    S.word('RIBBIT!', [FME[0] + 1.2, 5.2, FME[1] + 1.0], T, tRib, { size: 1.0, dur: 1.0 });
    S.trail([[WILD[0] - 40, CRZ + 12], [WILD[0] - 30, CRZ + 2], [FME[0] - 1.2, FME[1]]], 1, { gap: 1.5 });
    const fp = wpos(S.frog);
    cam(C, T, u, [fp[0] + 1.4, fp[1] + 1.3, fp[2] + 7.6], [fp[0] + 1.1, fp[1] + 1.2, fp[2] + 6.4], [fp[0] - 0.1, fp[1] + 0.95, fp[2]], null, 44, 0.012);
  }, { chip: 'FROG = SIZE OF A FOOTBALL 🐸', hud: pin('THE CREEK') });
  // 21. "A waterfall behind the school.": me, tiny, in front of a waterfall nobody told me about; a rainbow in the spray
  add(w('l09', 9) - 0.08, 'town', GOLD, (T, t, u, S, C) => {
    R(S, T); S.light(FALLS[0], FALLS[1] + 20, 1.2);
    const mx = FALLS[0] + 5.5, mz = FALLS[1] + 20.5;
    S.put(S.me, mx, mz, N + 0.3, { head: [-0.45, 0, 0], armR: [-0.3, 0, -0.6], armL: [-0.3, 0, 0.6] }, 'starry');
    S.trail([[SCHOOL[0] + 26, -12], [SCHOOL[0] + 24, -40], [mx + 0.5, mz + 1.2]], 1, { gap: 1.5 });
    for (let i = 0; i < 6; i++) S.puff([FALLS[0] + (i - 2.5) * 2.2, 1.2, FALLS[1] + 2.8], T, T - ((T * 0.9 + i * 0.37) % 1.4), { cnt: 3, dur: 1.4, rise: 2.5, size: 3.5, spread: 2.5, color: 0xffffff, op: 0.35, seed: 50 + i });
    cam(C, T, u, [mx + 11, 2.2, mz + 14], [mx + 12, 6.5, mz + 17], [FALLS[0] - 1, 12, FALLS[1]], [FALLS[0] - 1, 15, FALLS[1]], 54, 0.02);
  }, { chip: 'WATERFALL BEHIND THE SCHOOL 🌊', hud: pin('BEHIND THE SCHOOL', w('l09', 9) - 0.08) });

  // ======================= ZOE =======================
  const [BX, BZ] = BRIDGE;
  const ME_B = (T) => clamp(BZ + 6.2 - 2.2 * (T - ls('l10') + 0.1), BZ + 2.3, 99);
  const ZO_B = (T) => Math.min(BZ - 6.2 + 2.2 * (T - ls('l10') + 0.1), BZ - 2.3);
  // 22. "And a girl named Zoe,": the little red bridge; me from this side, a girl with a map from the other
  add(ls('l10') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(BX, BZ);
    const mz = ME_B(T), zz = ZO_B(T), mw = mz > BZ + 2.31, zw = zz < BZ - 2.31;
    S.put(S.me, BX + 0.4, mz, N, mw ? walkP(T, 8, 0.5, HOLD()) : HOLD(), T > w('l10', 4) ? 'gasp' : 'happy', deckY(mz));
    reading(S, S.myMap, K_BRIDGE - 0.003);
    S.put(S.zoe, BX - 0.4, zz, 0, zw ? walkP(T, 8, 0.5, HOLD()) : HOLD(), T > w('l10', 4) ? 'gasp' : 'happy', deckY(zz));
    reading(S, S.zoeMap, K_ZBRIDGE - 0.003);
    S.trail([[BX + 10, BZ + 22], [BX + 2, BZ + 12], [BX + 0.4, mz + 0.9]], 1, { gap: 1.5 });
    S.trail2([[BX - 14, BZ - 30], [BX - 3, BZ - 14], [BX - 0.4, zz - 0.9]], 1, { gap: 1.5 });
    cam(C, T, u, [BX + 3.8, 7.0, BZ + 21.0], [BX + 3.2, 6.6, BZ + 19.0], [BX - 0.2, 3.4, BZ - 1.5], null, 46, 0.015);
  }, { chip: 'ZOE 👧', hud: pin('THE BRIDGE', ls('l10') - 0.1) });
  // 23. "whose map was blank too.": she holds hers up to me. It isn't blank any more: it's full of blue lines, just like mine
  add(w('l10', 5) - 0.06, 'town', MAPFX, (T, t, u, S, C) => {
    R(S, T); S.light(BX, BZ);
    const mz = BZ + 2.3, zz = BZ - 2.3;
    S.put(S.me, BX + 0.4, mz, N, HOLD(), 'gasp', deckY(mz)); reading(S, S.myMap, K_BRIDGE - 0.003); S.me.body.visible = false; S.myMap.visible = false;
    S.put(S.zoe, BX - 0.4, zz, 0, { armR: [-1.25, 0, 0.25], armL: [-1.25, 0, -0.25] }, 'shy', deckY(zz));
    showing(S, S.zoeMap, K_ZBRIDGE - 0.003, {}, 4.0); S.zoeMap.position.z = 2.5; S.zoeMap.rotation.set(-0.15, 0, 0);
    const c = wpos(S.zoeMap), hz = head(S, S.zoe);
    cam(C, T, u, [c[0] + 1.2, c[1] + 0.6, c[2] + 4.6], [c[0] + 0.9, c[1] + 0.5, c[2] + 3.9], [c[0], (c[1] * 2 + hz[1]) / 3, c[2]], null, 48, 0.01);
  }, { chip: 'ZOE = BLANK MAP TOO 🗺️' });
  // 24. "Yours too? I thought I was the only one!": Zoe, beaming, pointing at my map
  add(ls('z1') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(BX, BZ);
    const mz = BZ + 2.3, zz = BZ - 2.3;
    S.put(S.me, BX + 0.4, mz, N, HOLD(), 'happy', deckY(mz)); reading(S, S.myMap, K_BRIDGE - 0.003);
    const pt = T > w('z1', 0) && T < w('z1', 2);
    S.put(S.zoe, BX - 0.4, zz, 0.12, pt ? { armR: [-1.6, 0, 0.1], armL: [-0.9, 0, -0.3], bob: 0.2 * Math.abs(Math.sin(T * 8)) } : HOLD({ bob: 0.1 * Math.abs(Math.sin(T * 6)) }), talk(T, 'z1', 'hugeGrin', 'starry'), deckY(zz));
    if (!pt) reading(S, S.zoeMap, K_ZBRIDGE - 0.003);
    const h = head(S, S.zoe);
    cam(C, T, u, [h[0] + 4.6, h[1] + 0.4, h[2] + 6.0], [h[0] + 3.9, h[1] + 0.3, h[2] + 5.1], [h[0], h[1] - 0.7, h[2]], null, 44, 0.012);
  }, { chip: 'ZOE = BLANK MAP TOO 🗺️' });
  // 25. "So we walked together.": side by side down the park path; a gold line behind me, a blue one behind her
  add(ls('l11') - 0.2, 'town', DAY, (T, t, u, S, C) => {
    R(S, T);
    const x = 132 - 3.2 * t; S.light(x, PATHZ);
    S.put(S.me, x, PATHZ + 0.9, W, walkP(T, 9, 0.55), 'happy');
    S.put(S.zoe, x + 0.2, PATHZ - 0.9, W, walkP(T + 0.4, 9, 0.55), talk(T, 'l11', 'happy', 'smile') === 'happy' ? 'laugh' : 'happy');
    S.trail([[BX + 2, BZ + 12], [x + 12, PATHZ + 0.9], [x + 0.9, PATHZ + 0.9]], 1, { gap: 1.5 });
    S.trail2([[BX - 2, BZ + 12], [x + 12, PATHZ - 0.9], [x + 1.1, PATHZ - 0.9]], 1, { gap: 1.5 });
    cam(C, T, u, [x - 12.5, 2.8, PATHZ + 4.6], [x - 11.0, 3.0, PATHZ + 4.2], [x + 0.6, 2.4, PATHZ], null, 46, 0.03);
  }, { chip: 'WALKING TOGETHER 🤝' });

  // ======================= A MONTH LATER =======================
  const [BNX, BNZ] = BENCH;
  const MA = [BNX - 1.1, 0.16, BNZ + 3.4], MB = [BNX + 1.1, 0.16, BNZ + 3.4];
  const lay = (S, m, p, k, o = {}) => { m.visible = true; m.position.set(...p); m.rotation.set(-Math.PI / 2, 0, 0); paper(m).draw({ k, ...o }); };
  // 26. "After a month,": the bench by the pond, both maps full of lines
  add(ls('l12') - 0.15, 'town', DAY, (T, t, u, S, C) => {
    R(S, T, 0.25); S.light(BNX, BNZ);
    const y = seatY(1.8, 0.72);
    const LAP = (m) => { m.position.set(0, 2.5, 2.0); m.rotation.set(1.05, Math.PI, 0); };
    S.put(S.me, BNX - 1.5, BNZ + 0.1, 0.3, SIT({ armR: [-0.9, 0, 0.25], armL: [-0.9, 0, -0.25], head: [0.35, 0, 0] }), 'happy', y); reading(S, S.myMap, 1); LAP(S.myMap);
    S.put(S.zoe, BNX + 1.5, BNZ + 0.1, -0.3, SIT({ armR: [-0.9, 0, 0.25], armL: [-0.9, 0, -0.25], head: [0.35, 0, 0] }), 'smile', seatY(1.8, 0.7)); reading(S, S.zoeMap, 1); LAP(S.zoeMap);
    cam(C, T, u, [BNX + 0.6, 3.8, BNZ + 13.0], [BNX + 0.4, 3.6, BNZ + 11.6], [BNX, 2.0, BNZ], null, 46, 0.015);
  }, { chip: '1 MONTH LATER 📅' });
  // 27. "we put our maps side by side,": on the ground, from above
  add(w('l12', 3) - 0.08, 'town', MAPFX, (T, t, u, S, C) => {
    R(S, T, 0.25); S.light(BNX, BNZ);
    const k = easeOut(clamp((T - w('l12', 7)) / 0.55));
    lay(S, S.mapA, [BNX, MA[1], MA[2]], 1); lay(S, S.mapB, [lerp(BNX + 2.3, BNX, k), MB[1] + 0.03, MA[2]], 1);
    S.mapB.children[0].material.opacity = 1 - 0.55 * clamp((T - w('l12', 9)) / 0.4);
    cam(C, T, u, [BNX + 0.3, 6.0, MA[2] + 2.2], [BNX + 0.2, 5.6, MA[2] + 2.0], [BNX + 0.15, 0, MA[2] - 0.05], null, 46, 0.008);
  }, { chip: '1 MONTH LATER 📅' });
  // 28. "and all our lines crossed at one spot.": push in; the spot where every line meets begins to glow; a big red X
  const tX = w('l12', 17);
  add(w('l12', 10) - 0.12, 'town', MAPFX, (T, t, u, S, C) => {
    R(S, T, 0.25); S.light(BNX, BNZ);
    const g = clamp((T - w('l12', 13)) / 0.8), x = clamp((T - tX) / 0.3);
    const MC = [BNX, MA[1], MA[2]];
    lay(S, S.mapAB, MC, 1, { glow: g, x });
    const ta = [MC[0] + 0.04, MC[1], MC[2] - 0.83];
    S.glow(add3(ta, [0, 0.1, 0]), 1.4 * g, 0.45 * g, 0, 0xffd34d);
    S.stars(add3(ta, [0, 0.3, 0]), T, tX, { cnt: 10, dur: 0.8, spread: 0.9, size: 0.22, seed: 60 });
    cam(C, T, u, [BNX + 0.2, 5.6, MC[2] + 2.0], [ta[0] + 0.05, 2.3, ta[2] + 0.9], [BNX + 0.15, 0, MC[2] - 0.05], [ta[0], 0, ta[2]], 46, 0.008, (q) => ease(clamp(q * 1.1)));
  }, { chip: 'ALL OUR LINES = ONE SPOT ❌' });

  // ======================= THE OLDEST TREE =======================
  const [OX, OZ] = OAK;
  const [DX, DZ] = DIG;
  // 29. "The oldest tree in town.": golden hour; the biggest tree I've ever seen; us running to it
  add(ls('l13') - 0.2, 'town', GOLD, (T, t, u, S, C) => {
    R(S, T, 0.65); S.light(OX, OZ + 10, 1.4);
    const z = DZ + 22 - 6.0 * t;
    S.put(S.me, DX - 1.6, z, N, walkP(T, 13, 0.85, { armR: [-1.3, 0, 0.1], armL: [-1.3, 0, -0.1] }), 'determined'); reading(S, S.myMap, 1);
    S.put(S.zoe, DX + 1.6, z - 0.4, N, walkP(T + 0.3, 13, 0.85, { armR: [-1.3, 0, 0.1], armL: [-1.3, 0, -0.1] }), 'starry'); reading(S, S.zoeMap, 1);
    S.trail([[DX - 20, DZ + 50], [DX - 4, DZ + 30], [DX - 1.6, z + 0.9]], 1, { gap: 1.5 });
    S.trail2([[DX + 18, DZ + 52], [DX + 4, DZ + 30], [DX + 1.6, z + 0.5]], 1, { gap: 1.5 });
    cam(C, T, u, [OX - 8, 1.4, OZ + 50], [OX - 7, 1.7, OZ + 46], [OX, 19, OZ], [OX, 21, OZ], 60, 0.02);
  }, { chip: 'THE OLDEST TREE IN TOWN 🌳', hud: pin('THE OLDEST TREE', ls('l13') - 0.2) });
  // 30. "We dug,": two shovels, dirt flying
  const MEDIG = [DX - 2.7, DZ + 0.7], ZODIG = [DX + 2.7, DZ + 0.7];
  const DIGP = (T, ph) => { const s = Math.sin(T * 10 + ph); return { armR: [-0.7 - 0.5 * s, 0, 0.35], armL: [-0.9 - 0.5 * s, 0, -0.35], lean: 0.35 + 0.15 * s }; };
  add(ls('l14') - 0.35, 'town', GOLD, (T, t, u, S, C) => {
    R(S, T, 0.7); S.light(DX, DZ, 1);
    S.put(S.me, MEDIG[0], MEDIG[1], face(MEDIG[0], MEDIG[1], DX, DZ), DIGP(T, 0), 'determined'); S.shovelMe.visible = true;
    S.put(S.zoe, ZODIG[0], ZODIG[1], face(ZODIG[0], ZODIG[1], DX, DZ), DIGP(T, 2.4), 'determined'); S.shovelZoe.visible = true;
    S.dig(0.4 + 0.5 * u);
    for (let i = 0; i < 6; i++) S.dirt([DX + (i % 2 ? 0.6 : -0.6), 0.4, DZ + 0.4], T, ls('l14') - 0.4 + i * 0.22, { cnt: 6, dur: 0.8, speed: 3.5, up: 7, g: 20, size: 1.1, seed: 70 + i });
    S.word('DIG!', [DX + 0.4, 4.6, DZ + 2.0], T, w('l14', 1), { size: 1.0, dur: 0.8 });
    cam(C, T, u, [DX + 1.8, 4.8, DZ + 13.0], [DX + 1.5, 4.5, DZ + 11.8], [DX, 1.6, DZ + 0.4], null, 48, 0.02);
  }, { chip: 'THE OLDEST TREE IN TOWN 🌳' });
  // 31. "and found a rusty tin box.": CLINK. A shovel hits metal; a rusty tin box in the dirt
  const tClink = w('l14', 3);
  add(w('l14', 2) - 0.06, 'town', GOLD, (T, t, u, S, C) => {
    R(S, T, 0.72); S.light(DX, DZ, 1);
    S.dig(1);
    const lift = easeOut(clamp((T - w('l14', 7)) / 0.6));
    S.tin.g.visible = true; S.tin.g.position.set(DX, -0.3 + 0.45 * lift, DZ); S.tin.g.rotation.set(0.1 * (1 - lift), 0.4, 0.06);
    S.put(S.me, MEDIG[0], MEDIG[1], face(MEDIG[0], MEDIG[1], DX, DZ), { armR: [-1.1, 0, 0.3], armL: [-1.2, 0, -0.3], lean: 0.45, head: [0.3, 0, 0] }, T > tClink ? 'gasp' : 'determined');
    S.put(S.zoe, ZODIG[0], ZODIG[1], face(ZODIG[0], ZODIG[1], DX, DZ), { armR: [-1.6, 0, 0.6], armL: [-1.6, 0, -0.6], lean: 0.4, head: [0.3, 0, 0] }, T > tClink ? 'shock' : 'determined');
    S.word('CLINK!', [DX + 0.2, 1.9, DZ + 0.8], T, tClink, { size: 0.7, dur: 0.8 });
    S.stars([DX, 0.6, DZ + 0.3], T, tClink, { cnt: 8, dur: 0.5, spread: 1.0, size: 0.3, seed: 80 });
    cam(C, T, u, [DX + 0.6, 4.4, DZ + 5.4], [DX + 0.5, 3.9, DZ + 4.6], [DX, 0.2, DZ], null, 46, 0.012);
  }, { chip: 'A RUSTY TIN BOX 📦' });
  // 32. "Inside was": we open the lid; gold light on our faces
  const BOXP = [DX, 0, DZ + 3.0];
  const tLid2 = ls('l15') + 0.15;
  add(ls('l15') - 0.06, 'town', GOLD, (T, t, u, S, C) => {
    R(S, T, 0.75); S.light(DX, DZ, 1); S.dig(1);
    S.tin.g.visible = true; S.tin.g.position.set(...BOXP); S.tin.g.rotation.set(0, Math.PI, 0);
    S.tin.lid.rotation.x = -1.9 * easeOut(clamp((T - tLid2) / 0.45));
    const mz = BOXP[2] + 2.0;
    S.put(S.me, BOXP[0] - 1.2, mz, 0.0 + N, { armR: [-1.4, 0, 0.3], armL: [-1.3, 0, -0.3], lean: 0.4, head: [0.35, 0, 0] }, T > tLid2 + 0.2 ? 'starry' : 'gasp');
    S.put(S.zoe, BOXP[0] + 1.2, mz, N, { armR: [-1.5, 0, 0.6], armL: [-1.5, 0, -0.6], lean: 0.35, head: [0.35, 0, 0] }, T > tLid2 + 0.2 ? 'starry' : 'gasp');
    S.glow([BOXP[0], 0.75, BOXP[2]], 2.6, 0.45 * clamp((T - tLid2) / 0.3), 0, 0xffd27a);
    cam(C, T, u, [BOXP[0] + 0.5, 2.4, BOXP[2] - 4.6], [BOXP[0] + 0.4, 2.5, BOXP[2] - 4.0], [BOXP[0], 2.0, mz - 0.6], null, 50, 0.012);
  }, { chip: 'A RUSTY TIN BOX 📦' });
  // 33. "Grandpa's map, from when he was ten.": an old, worn map unfolds: "Walter, age 10"
  const GM = [DX, 2.7, BOXP[2] - 0.2];
  add(w('l15', 2) - 0.08, 'town', MAPFX, (T, t, u, S, C) => {
    R(S, T, 0.75); S.light(DX, DZ, 1); S.dig(1);
    const k = easeOut(clamp((T - w('l15', 2)) / 0.5));
    S.gMap.visible = true; S.gMap.position.set(...GM); S.gMap.rotation.set(-0.1, N, 0); S.gMap.scale.set(lerp(0.15, 1, k), 1, 1); paper(S.gMap).draw({});
    cam(C, T, u, [GM[0] + 0.1, GM[1] + 0.1, GM[2] - 3.9], [GM[0] + 0.05, GM[1] + 0.25, GM[2] - 2.9], [GM[0], GM[1] + 0.05, GM[2]], [GM[0] - 0.25, GM[1] + 0.55, GM[2]], 46, 0.006);
  }, { chip: "GRANDPA'S MAP, AGE 10 📜" });
  // 34. "Covered in lines.": pull back: Grandpa's map is a tangle of a thousand walks
  add(w('l15', 9) - 0.08, 'town', MAPFX, (T, t, u, S, C) => {
    R(S, T, 0.78); S.light(DX, DZ, 1); S.dig(1);
    S.gMap.visible = true; S.gMap.position.set(...GM); S.gMap.rotation.set(-0.1, N, 0); paper(S.gMap).draw({});
    S.put(S.me, GM[0] - 1.25, GM[2] + 1.8, N - 0.2, { armL: [-1.4, 0, 0.1], armR: [-0.3, 0, -0.1] }, 'starry');
    S.put(S.zoe, GM[0] + 1.25, GM[2] + 1.8, N + 0.2, { armR: [-1.4, 0, -0.1], armL: [-0.3, 0, 0.1] }, 'starry');
    cam(C, T, u, [GM[0] + 0.1, GM[1] + 0.2, GM[2] - 1.9], [GM[0] + 0.3, GM[1] + 1.2, GM[2] - 4.8], [GM[0], GM[1] + 0.1, GM[2]], [GM[0], GM[1] + 0.2, GM[2] + 1.0], 46, 0.008);
  }, { chip: "GRANDPA'S MAP, AGE 10 📜" });
  // 35. "And a note.": a folded note floats up out of the box
  add(ls('l16') - 0.06, 'town', GOLD, (T, t, u, S, C) => {
    R(S, T, 0.8); S.light(DX, DZ, 1); S.dig(1);
    S.tin.g.visible = true; S.tin.g.position.set(...BOXP); S.tin.g.rotation.set(0, Math.PI, 0); S.tin.lid.rotation.x = -1.9;
    const k = easeOut(clamp((T - ls('l16') + 0.1) / 0.8));
    S.note.visible = true; S.note.position.set(BOXP[0], 0.85 + 1.4 * k, BOXP[2] + 0.1 * k); S.note.rotation.set(-Math.PI / 2 * (1 - k) - 0.15 * k, 0, 0.1 * Math.sin(T * 3)); S.note.scale.setScalar(lerp(0.5, 0.75, k));
    S.glow([BOXP[0], 1.0, BOXP[2]], 4.5, 0.6, 0, 0xffd27a);
    S.stars(wpos(S.note), T, ls('l16') + 0.2, { cnt: 8, dur: 0.7, spread: 1.4, size: 0.18, seed: 90 });
    cam(C, T, u, [BOXP[0] + 0.6, 2.0, BOXP[2] + 3.6], [BOXP[0] + 0.5, 2.1, BOXP[2] + 3.1], [BOXP[0], 1.5, BOXP[2]], null, 44, 0.01);
  }, { chip: 'AND A NOTE 📝' });
  // 36. "Mine was blank too.": the note, in Grandpa's handwriting
  add(ls('g2') - 0.08, 'town', MAPFX, (T, t, u, S, C) => {
    R(S, T, 0.8); S.light(DX, DZ, 1);
    S.note.visible = true; S.note.position.set(BOXP[0], 2.6, BOXP[2] + 0.4); S.note.rotation.set(-0.12, 0, 0.03 * Math.sin(T * 2)); S.note.scale.setScalar(1);
    const c = wpos(S.note);
    cam(C, T, u, [c[0], c[1] + 0.1, c[2] + 2.5], [c[0], c[1] + 0.05, c[2] + 2.2], c, null, 44, 0.006);
  }, { chip: 'AND A NOTE 📝' });
  // 37. "Keep walking.": back home, Grandpa rocking on the porch in the evening sun; he smiles and nods
  add(w('g2', 4) - 0.1, 'town', GOLD, (T, t, u, S, C) => {
    R(S, T, 0.9); S.light(-8, -16, 1);
    const nod = kick(T, w('g2', 5), 1, 0.6);
    grandpaRock(S, T, { head: [0.25 * nod, 0, 0] }, T > w('g2', 5) + 0.3 ? 'sweet' : 'smile');
    const h = head(S, S.grandpa);
    cam(C, T, u, [h[0] + 4.2, h[1] + 0.6, h[2] + 6.4], [h[0] + 3.2, h[1] + 0.4, h[2] + 5.0], [h[0], h[1] - 0.6, h[2]], null, 42, 0.01);
  }, { chip: 'KEEP WALKING 🚶' });

  // ======================= THE END =======================
  // 38. "Tyler's candy ran out in a week.": Tyler sitting next to his empty chest, one last wrapper
  add(ls('l17') - 0.15, 'town', DAY, (T, t, u, S, C) => {
    R(S, T, 0.4); S.light(CX, CZ);
    S.chest.lid.rotation.x = -1.95; S.chest.candy.visible = false;
    const sx = CX - 2.6, sz = CZ + 2.2;
    S.put(S.tyler, sx, sz, 0.5, SIT({ armR: [-1.7 + 0.2 * Math.sin(T * 7), 0, 0.2], armL: [-0.3, 0, 0.3], head: [0.2, 0, 0.1] }), 'tired', seatY(0.05, 0.74));
    S.wrapper.visible = true;
    S.emo('💨', [sx + 1.2, 4.2, sz], T, w('l17', 2), { dur: 1.2, size: 0.9, rise: 1.2 });
    cam(C, T, u, [sx + 3.4, 2.3, sz + 6.2], [sx + 2.8, 2.2, sz + 5.4], [sx + 0.8, 1.8, sz - 0.5], null, 46, 0.012);
  }, { chip: "TYLER'S CANDY = GONE IN A WEEK 🍬" });
  // 39. "Our maps?": me and Zoe, holding our maps up to you: full of lines
  const END = [OX - 1, OZ + 22];
  add(ls('l18') - 0.1, 'town', GOLD, (T, t, u, S, C) => {
    R(S, T, 1); S.light(END[0], END[1], 1);
    S.put(S.me, END[0] - 1.5, END[1], 0.1, HIGH({ armR: [-1.6, 0, 0.2], armL: [-1.6, 0, -0.2] }), 'proud'); showing(S, S.myMap, 1, { glow: 0.5 }, 4.0);
    S.put(S.zoe, END[0] + 1.5, END[1], -0.1, HIGH({ armR: [-1.6, 0, 0.2], armL: [-1.6, 0, -0.2] }), 'hugeGrin'); showing(S, S.zoeMap, 1, { glow: 0.5 }, 4.0);
    cam(C, T, u, [END[0], 3.4, END[1] + 7.6], [END[0], 3.2, END[1] + 6.6], [END[0], 2.9, END[1]], null, 46, 0.012);
  }, { chip: 'STILL DRAWING THEM ✏️' });
  // 40. "We're still drawing them.": we run off; the camera rises over the town at sunset, glowing lines everywhere
  add(w('l18', 4) - 0.1, 'town', GOLD, (T, t, u, S, C) => {
    R(S, T, 1); S.light(60, -40, 2.4);
    const z = END[1] + 6 * t;
    S.put(S.me, END[0] - 1.2, z, 0, walkP(T, 13, 0.85, CHEER(T, 0, { bob: 0 })), 'laugh');
    S.put(S.zoe, END[0] + 1.2, z - 0.3, 0, walkP(T + 0.3, 13, 0.85, CHEER(T, 1, { bob: 0 })), 'hugeGrin');
    S.trail([[END[0] - 1.2, END[1] - 30], [END[0] - 1.2, z - 0.9]], 1, { gap: 1.5 });
    S.trail2([[END[0] + 1.2, END[1] - 30], [END[0] + 1.2, z - 1.2]], 1, { gap: 1.5 });
    S.webAll(sm(t / 2.0));
    cam(C, T, u, [END[0] + 2, 4.5, z + 11], [190, 120, -10], [END[0], 2.5, z], [20, 0, -45], 50, 0.02, (q) => ease(clamp(q * 1.05)) ** 2.2);
  }, { chip: 'STILL DRAWING THEM ✏️' });

  return { shots };
}
