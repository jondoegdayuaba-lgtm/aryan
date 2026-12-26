// Shot list for "In This Town - The Snow Ghost" (Part 47). Heist comedy with a big heart, on the first snowy night.
// Bright Roblox style, the camera always moving: a wide for each new place, slow push-ins as the heist builds, close on
// the hits with a little shake, a face held on every big beat and a reaction after every reveal.
// Signature start: my face first (the hook), then the town hall bell rings three times under "In this town".
// The clue in plain sight: Grandma's black beanie, her big old wooden sled on the porch rail and the notepad in her
// apron pocket, all in the dusk porch shots; at midnight the porch is empty (no Grandma, no sled, boot prints and sled
// tracks leading away); at the reveal she's back with all three, the sled under fresh snow, the notepad shown big.
// The last line ("Because in this town...") ends on the snowy town at dusk with the first flakes, as at the start.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, clamp, noise1 } from '/src/lib.js';
import { makeTown, makeVault, VAULT, SQ, BELL, HALL, HOME, HUMPH, TOY, DECK, SLED_AT, PICK, ROCK47, ROCK_SEAT, ORTIZ_LP, ORTIZ_SM, WALK_Y, PLAZA_Y,
  CARROT, PILE, STATION, ST_SM, SNIFF_AT, BRADH, FORT, TEAMS } from './sets.js';

export const makers = { town: () => makeTown(), vault: () => makeVault() };
export const captionStyle = { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.35,
  emoji: { snowman: '⛄', snowmen: '⛄', snowy: '❄️', snow: '❄️', carrot: '🥕', ghost: '👻', ghosts: '👻', vault: '🏦', dog: '🐶', midnight: '🌙',
    squeaky: '🦆', sled: '🛷', sunrise: '🌅', hat: '🎩', notepad: '📝', team: '🧢', snoring: '💤', asleep: '💤', lamppost: '🔒' } };
export const chipStyle = { y: 0.155 };
export const style = { roblox: true };

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s;
  const le = (id) => line(id).e;
  const we = (id, i) => line(id).words[i].e;
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9'-]/g, '');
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
  const V = new THREE.Vector3(), V2 = new THREE.Vector3(), Q = new THREE.Quaternion();
  const headOf = (c) => { c.root.updateMatrixWorld(true); c.head.getWorldPosition(V); const k = c.root.scale.x; return [V.x, V.y + 0.6 * k, V.z]; };
  const faceCam = (C, T, u, c, { d0 = 6.6, d1 = 5.9, side = 0.25, dy = 0.2, ly = 0, ox = 0, fov = 40, shake = 0.005, e = ease } = {}) => {
    const h = headOf(c), a = c.root.rotation.y + side;
    const p = (d) => [h[0] + Math.sin(a) * d + ox, h[1] + dy, h[2] + Math.cos(a) * d];
    cam(C, T, u, p(d0), p(d1), [h[0] + ox, h[1] + ly, h[2]], null, fov, shake, e);
  };
  const cblink = (T, f, every = 3.1, ph = 0) => (((T + ph) % every) < 0.13 ? 'sleepSmile' : f);
  const sm = (x) => { const t = clamp(x); return t * t * (3 - 2 * t); };
  const shots = [];
  const add = (start, set, fx, run, extra = {}) => shots.push({ start, set, fx, run, ...extra });
  const HUDP = (icon, text, t0) => (T) => (T > t0 ? { icon, text, pop: T - t0 } : null);
  const count = (T, t0, t1, a, b) => Math.round(lerp(a, b, easeOut(clamp((T - t0) / (t1 - t0)))));
  const handW = (c, side = 'R', d = 2.1) => { c.root.updateMatrixWorld(true); const sh = side === 'R' ? c.shR : c.shL; V.set(0, -d, 0.25); sh.localToWorld(V); return [V.x, V.y, V.z]; };

  // ---------- grades ----------
  const DAY = { exposure: 1.02, bloom: [0.4, 0.5, 0.85], vignette: 0.2, sat: 1.12 };
  const GOLD = { exposure: 1.03, bloom: [0.48, 0.5, 0.82], vignette: 0.24, sat: 1.14 };
  const DUSK = { exposure: 1.05, bloom: [0.55, 0.55, 0.78], vignette: 0.28, sat: 1.12 };
  const NIGHT = { exposure: 1.14, bloom: [0.6, 0.55, 0.76], vignette: 0.32, sat: 1.08 };
  const TENSE = { exposure: 1.1, bloom: [0.55, 0.5, 0.78], vignette: 0.42, sat: 1.02 };
  const SAD = { exposure: 1.06, bloom: [0.5, 0.5, 0.8], vignette: 0.4, sat: 0.82 };
  const WARM = { exposure: 1.04, bloom: [0.45, 0.5, 0.84], vignette: 0.28, sat: 1.1 };
  const SUNRISE = { exposure: 1.04, bloom: [0.5, 0.55, 0.8], vignette: 0.22, sat: 1.14 };
  const VAULTFX = { exposure: 0.98, bloom: [0.4, 0.5, 0.88], vignette: 0.3, sat: 1.12 };
  const PAST = { exposure: 1.06, bloom: [0.45, 0.5, 0.85], vignette: 0.42, sat: 0.7, sepia: 0.42, fade: 0.08 };

  // ---------- staging helpers ----------
  const E_ = Math.PI / 2, W_ = -Math.PI / 2, N_ = Math.PI;
  const town = (S, mood, x, z, k = 1, b = null, f = 0) => { S.reset(); S.sky47(mood, b, f); S.at(x, z, k); const g = S.gc.g; g.userData.home ??= g.position.clone(); g.position.copy(g.userData.home); };
  const gcAside = (S) => { const g = S.gc.g; g.position.set(g.userData.home.x + 8.5, g.userData.home.y, g.userData.home.z - 2.5); };
  const snow = (S, C, T, density = 0.5, o = {}) => S.snowfall(C, T, { density, ...o });
  const walkP = (T, rate = 7, amp = 0.5, x = {}) => ({ walk: T * rate, walkAmp: amp, ...x });
  const run = (T, rate = 14, amp = 1.0, x = {}) => ({ walk: T * rate, walkAmp: amp, lean: 0.26, ...x });
  // sneaking: slow high steps, elbows up, a little crouch
  const sneak = (T, rate = 5, x = {}) => ({ walk: T * rate, walkAmp: 0.42, lean: 0.16, armL: [-1.05 + Math.sin(T * rate) * 0.15, 0, 0.42], armR: [-1.05 - Math.sin(T * rate) * 0.15, 0, -0.42], ...x });
  const pull = (T, rate = 7, x = {}) => ({ walk: T * rate, walkAmp: 0.55, lean: 0.22, armR: [0.55, 0, -0.12], armL: [0.5, 0, 0.12], ...x });
  const LAP = { armL: [-0.75, 0, 0.18], armR: [-0.75, 0, -0.18] };
  const fwd = (ry) => [Math.sin(ry), Math.cos(ry)];
  const sledAt = (sl, x, z, ry, y = 0.02) => { sl.visible = true; sl.position.set(x, y, z); sl.rotation.set(0, ry - Math.PI / 2, 0); };
  // a snowman riding a sled (sl's local frame: +x front, top at y ~0.3)
  const ride = (sm, sl, off = -0.2, y = 0.3, s = null) => { sm.visible = true; sl.updateMatrixWorld(true); V.set(off, y, 0).applyMatrix4(sl.matrixWorld); sm.position.copy(V); sm.rotation.set(0, sl.rotation.y + Math.PI / 2, 0); if (s) sm.scale.setScalar(s); };
  // Grandma in her rocking chair (S.gm: the black beanie, the apron, the notepad)
  const rocker = (S, T, fc, amp = 0.03, x = {}) => {
    const rock = Math.sin(T * 1.7) * amp;
    S.chair.rotation.x = rock;
    const c = S.put(S.gm, ROCK47[0], ROCK47[1] + 0.15, 0.2, { sit: true, ...LAP, ...x }, fc, ROCK_SEAT);
    c.root.rotation.x = rock; return c;
  };
  const pickSleep = (S, T, z = true, size = 1, at = PICK) => { const d = S.putDog(S.pickles, at[0], at[1], -0.4, { lie: true, head: [0.25 + Math.sin(T * 1.3) * 0.04, 0, 0] }, DECK); d.setFace('sleep'); if (z) S.zzz(0, [at[0] + 0.6, DECK + 2.2, at[1] + 1.6], T, size); return d; };
  const humphBrad = (S) => { S.humph.visible = true; S.humph.position.set(BRADH[0] - 0.5, 0, 14.6); S.humph.rotation.set(0, N_ + 0.15, 0); };
  const gmHome = (S, T, lamp = true) => { S.home.lampMat.emissiveIntensity = lamp ? 2.2 : 0; };
  const darkHouse = (S) => { S.home.winMat.emissiveIntensity = 0; S.home.lampMat.emissiveIntensity = 0; };
  const bell3 = (S, T, t0 = 0.1, amp = 0.42) => { S.bell.rotation.z = Math.sin((T - t0) / 0.64 * Math.PI * 2) * amp * Math.exp(-Math.max(0, T - t0) * 0.6); };
  const padW = (S) => { const pad = S.gm.apron.userData.pad; pad.updateMatrixWorld(true); pad.getWorldPosition(V2); pad.getWorldQuaternion(Q); const n = new THREE.Vector3(0, 0, 1).applyQuaternion(Q); return { p: [V2.x, V2.y, V2.z], n: [n.x, n.y, n.z] }; };
  const armyLeft = (S, spots, n) => S.army.layout(spots.slice(0, n));
  const bandits = (S, T, xs, f = ['smirk', 'grin', 'grin'], pose = null) => S.bandits.map((c, i) => S.put(c, xs[i][0], xs[i][1], xs[i][2], pose ? pose(i) : {}, f[i], xs[i][3] ?? WALK_Y));

  const t_ = {};   // word times used below
  // ======================= THE HOOK =======================
  // h01 "This is me, stealing my own grandma's snowman.": midnight, my guilty face up close, pushing Humphrey on the
  // Snow Bandits' sled down the street, Brad's flashlight behind me, snow falling
  add(0, 'town', TENSE, (T, t, u, S, C, fx) => {
    town(S, 'night', 34, 2, 0.6);
    S.poolsOn(['street', 'brad']); S.pools.street.position.set(40, 11, 8.8);
    const mx = 30 + T * 2.0, mz = 2.6;
    const look = -0.55 + sm((T - 1.35) / 0.3) * 0.45;
    const me = S.put(S.me47, mx, mz, E_, walkP(T, 7, 0.45, { lean: 0.3, armL: [-1.45, 0, 0.12], armR: [-1.45, 0, -0.12], head: [0, look, 0] }), T < 0.62 ? 'hush' : T < 1.4 ? 'nervousGrin' : 'scared@0.3,0', 0.05);
    sledAt(S.sleds[0], mx + 3.2, mz, E_); ride(S.humph, S.sleds[0], -0.25); S.humph.rotation.y += 0.25;
    const br = S.put(S.brad, mx - 3.6, mz + 1.4, E_ - 0.15, walkP(T, 7, 0.5, { armR: [-1.3, 0, -0.1] }), 'smirk', WALK_Y - 0.5);
    S.torch(0, br, 0.18, -0.05, 26);
    S.puff(0, [mx + 3.2 - 2.2, 0.2, mz + 1.2], (T % 0.7), 0.5); S.puff(1, [mx + 3.2 - 2.2, 0.2, mz - 1.2], ((T + 0.35) % 0.7), 0.5);
    void me;
    const h = headOf(S.me47);
    cam(C, T, u, [h[0] + 3.0, h[1] + 0.4, h[2] + 4.1], [h[0] + 2.6, h[1] + 0.3, h[2] + 3.6], [h[0] + 0.6, h[1] - 0.2, h[2]], null, 40, 0.05);
    snow(S, C, T, 0.75, { size: 0.16, depth: 30, wind: 0.6 });
  });

  // ======================= THE RULE =======================
  // l01 "In this town," the bell rings three times; crane down from the bell tower over the snowy town at dusk
  add(ls('l01') - 0.04, 'town', DUSK, (T, t, u, S, C, fx) => {
    town(S, 'dusk', -150, -60, 1.3);
    bell3(S, t, 0.0, 0.4); flashIn(fx, t, 0.14, 0.22);
    cam(C, T, u, [BELL[0] + 3, 44.2, BELL[2] + 18], [BELL[0] + 34, 34, BELL[2] + 112], [BELL[0], 44.6, BELL[2]], [BELL[0] - 4, 16, BELL[2] + 40], 44, 0.02, sm);
    snow(S, C, T, 0.3, { size: 0.3, depth: 60, speed: 1.2 });
  }, { chip: 'IN THIS TOWN...' });
  // "you're allowed to steal snowmen": kids sneaking snowmen down Main Street on sleds
  t_.steal = wt('l01', 'steal');
  add(t_.steal - 0.25, 'town', DUSK, (T, t, u, S, C) => {
    town(S, 'dusk', 10, 2, 0.8);
    S.poolsOn(['street']); S.pools.street.position.set(14, 11, -6);
    const xs = [[22 - t * 2.4, -2.2, 0], [27.5 - t * 2.4, 2.4, 1], [33 - t * 2.4, -0.6, 2]];
    const kid = [S.kids[0], S.kids[2], S.kids[4]], fc = ['hush', 'grin', 'smirk@-0.3,0'];
    xs.forEach(([x, z, k], i) => {
      const c = S.put(kid[i], x, z, W_ + (i === 1 ? 0.12 : -0.08), sneak(T + i * 0.4, 5, { armR: [0.6, 0, -0.12], armL: [-1.0, 0, 0.4] }), fc[i], 0);
      void c;
      sledAt(S.sleds[i + 1], x + 3.4, z, W_); ride(S.sms[i], S.sleds[i + 1], -0.1);
      S.sms[i].rotation.y += (i - 1) * 0.3;
    });
    cam(C, T, u, [2.0, 4.8, 7.5], [1.0, 4.6, 8.5], [20, 3.4, 0.2], [18, 3.2, 0], 42, 0.02);
    snow(S, C, T, 0.4, { size: 0.16, depth: 40 });
  });
  // l02 "...wins the Golden Carrot.": the Golden Carrot glowing on its pedestal in the square
  t_.gold = wt('l02', 'golden');
  add(t_.gold - 0.45, 'town', DUSK, (T, t, u, S, C, fx) => {
    town(S, 'dusk', CARROT[0], CARROT[1], 0.6);
    S.gc.light.intensity = 30; S.gc.carrot.rotation.y = T * 0.5; S.gc.glow.material.opacity = 0.55 + Math.sin(T * 3) * 0.1;
    S.burst([CARROT[0] + 0.5, PLAZA_Y + 6.3, CARROT[1] + 1.2], 2.4 * easeOut(clamp((T - t_.gold) / 0.4)), clamp(1 - (T - t_.gold - 0.25) / 0.7) * (T > t_.gold ? 1 : 0), T);
    cam(C, T, u, [CARROT[0] + 5, PLAZA_Y + 7.6, CARROT[1] + 14], [CARROT[0] + 2.2, PLAZA_Y + 6.8, CARROT[1] + 8.4], [CARROT[0], PLAZA_Y + 5.6, CARROT[1]], null, 40, 0.01);
    snow(S, C, T, 0.3, { size: 0.12, depth: 25 });
  }, { chip: 'THE GOLDEN CARROT 🥕' });
  // l03 "Mr. Ortiz chains his to a lamppost.": the chain pulled tight, the huge padlock snaps shut
  t_.chains = wt('l03', 'chains');
  add(ls('l03') - 0.05, 'town', DUSK, (T, t, u, S, C, fx) => {
    town(S, 'dusk', ORTIZ_LP[0], ORTIZ_LP[1], 0.6);
    S.poolsOn(['street']); S.pools.street.position.set(ORTIZ_LP[0] + 4, 10, -3);
    const snap = t_.chains + 0.32, k = clamp((T - snap) / 0.12);
    const pullA = T < snap ? Math.sin(T * 9) * 0.12 : 0;
    S.put(S.ortiz, ORTIZ_SM[0] + 2.1, -9.6, -1.15, { armL: [-1.25 + pullA, 0, 0.12], armR: [-1.35 - pullA, 0, -0.18], lean: 0.12 }, T < snap ? 'determined' : 'smug', WALK_Y);
    S.lock.rotation.z = T > snap ? Math.sin((T - snap) * 30) * 0.25 * Math.exp(-(T - snap) * 6) : 0.3;
    S.burst([ORTIZ_SM[0] - 0.55, WALK_Y + 2.4, ORTIZ_SM[1] + 1.4], 2.2 * k, T > snap ? clamp(1 - (T - snap) / 0.4) : 0, 0.4);
    flashIn(fx, T - snap, 0.12, 0.2);
    cam(C, T, u, [ORTIZ_SM[0] + 0.9, 4.6, 1.5], [ORTIZ_SM[0] + 0.6, 4.0, -0.5], [ORTIZ_SM[0] + 0.4, 3.2, -9.4], [ORTIZ_SM[0] + 0.4, 2.9, -9.4], 48, T > snap && T < snap + 0.3 ? 0.06 : 0.015);
    snow(S, C, T, 0.3, { size: 0.12, depth: 25 });
  });
  // "The mayor keeps hers in the bank vault.": push in through the huge round door to Lady Snowington
  t_.mayor = wt('l03', 'the', 0);
  add(t_.mayor - 0.08, 'vault', VAULTFX, (T, t, u, S, C) => {
    S.reset(); S.door.rotation.y = 1.9; S.wheel.rotation.z = T * 0.3;
    S.mayor.root.visible = false;
    S.lady.rotation.y = Math.sin(T * 0.8) * 0.05;
    S.burst([0.6, 8.0, VAULT.plinth[2] + 1.0], 1.8, 0.5 + Math.sin(T * 7) * 0.3, T);
    cam(C, T, u, [0.8, 6.6, 27], [0.2, 5.6, 9.5], [0, 4.6, VAULT.plinth[2]], null, 44, 0.01);
  });
  // my0 "Nobody touches Lady Snowington!": the mayor at the vault door, outraged; he swings it shut
  t_.touch = wt('my0', 'touches');
  add(ls('my0') - 0.02, 'vault', VAULTFX, (T, t, u, S, C, fx) => {
    S.reset();
    const shut = clamp((T - (le('my0') - 0.55)) / 0.45);
    S.door.rotation.y = 1.9 * (1 - easeIn(shut));
    const m = S.put(S.mayor, -3.4, 18.0, 0.18, { armR: [-1.6 + Math.sin(T * 8) * 0.2, 0, -0.35], armL: [-0.4, 0, 0.2], lean: -0.08 }, talk(T, 'my0', 'yell', 'furious'));
    void m;
    faceCam(C, T, u, S.mayor, { d0: 7.2, d1: 5.6, side: 0.12, dy: 0.1, ly: -0.2, fov: 40, shake: T > t_.touch && T < t_.touch + 0.35 ? 0.06 : 0.012 });
    flashIn(fx, T - t_.touch, 0.12, 0.15);
  });
  // l04 "And the one at the police station...": the police station at dusk, its snowman in a police cap
  add(ls('l04') - 0.05, 'town', DUSK, (T, t, u, S, C) => {
    town(S, 'dusk', STATION[0], STATION[1], 0.7, 'night', 0.25);
    S.poolsOn(['station']);
    S.copLamps.forEach((m, i) => { m.material.emissiveIntensity = 1.0 + Math.max(0, Math.sin(T * 6 + i * Math.PI)) * 1.6; });
    S.putDog(S.sniff, SNIFF_AT[0], SNIFF_AT[1], -0.12, { sit: true, head: [0, 0, 0], ears: 0.9 }, WALK_Y).setFace('determined');
    cam(C, T, u, [STATION[0] + 6, 6.2, 14], [STATION[0] + 2, 5.0, 4.5], [STATION[0] - 1, 5.6, -10], [STATION[0] - 2.5, 3.4, -10], 44, 0.012);
    snow(S, C, T, 0.35, { size: 0.14, depth: 40 });
  });
  // "...guarded by Sergeant Sniffles. He's a dog.": Sniffles sitting stiffly beside it; on "dog" he turns his head to us
  t_.sarge = wt('l04', 'sergeant'); t_.dog = wt('l04', 'dog');
  add(t_.sarge - 0.05, 'town', DUSK, (T, t, u, S, C) => {
    town(S, 'dusk', STATION[0], STATION[1], 0.5, 'night', 0.25);
    S.poolsOn(['station']);
    S.copLamps.forEach((m, i) => { m.material.emissiveIntensity = 1.0 + Math.max(0, Math.sin(T * 6 + i * Math.PI)) * 1.6; });
    const turn = sm(clamp((T - t_.dog + 0.1) / 0.3));
    const d = S.putDog(S.sniff, SNIFF_AT[0], SNIFF_AT[1], -0.12, { sit: true, head: [0, 0.55 * turn, 0], ears: 0.9 }, WALK_Y);
    d.setFace(T > t_.dog + 0.5 && T < t_.dog + 0.62 ? 'sleep' : 'determined');
    cam(C, T, u, [SNIFF_AT[0] + 5.8, 4.2, SNIFF_AT[1] + 9.6], [SNIFF_AT[0] + 4.8, 3.8, SNIFF_AT[1] + 8.0], [SNIFF_AT[0] - 1.5, 2.9, SNIFF_AT[1]], null, 40, 0.008);
    snow(S, C, T, 0.3, { size: 0.1, depth: 20 });
  });
  // "He takes it very seriously.": his narrowed eyes, very close, then one sharp bark
  t_.very = wt('l04', 'very'); t_.bark = le('l04') - 0.24;
  add(t_.very - 0.1, 'town', TENSE, (T, t, u, S, C, fx) => {
    town(S, 'dusk', STATION[0], STATION[1], 0.4, 'night', 0.3);
    S.poolsOn(['station']);
    const b = T > t_.bark && T < t_.bark + 0.3;
    const d = S.putDog(S.sniff, SNIFF_AT[0], SNIFF_AT[1], -0.12, { sit: true, head: [b ? -0.15 : 0, 0.55, 0], ears: b ? 1 : 0.9 }, WALK_Y);
    d.setFace(b ? 'bark' : 'determined');
    d.root.updateMatrixWorld(true); d.head.getWorldPosition(V); const sk = d.root.scale.x;
    const hx = V.x, hy = V.y + 0.2 * sk, hz = V.z;
    cam(C, T, u, [hx + 2.0 * sk, hy + 0.15, hz + 3.6 * sk], [hx + 1.6 * sk, hy + 0.1, hz + 2.9 * sk], [hx + 0.25, hy, hz + 0.3], null, 36, b ? 0.08 : 0.006);
    snow(S, C, T, 0.25, { size: 0.08, depth: 12 });
  });
  // l05 "But for forty years, the Golden Carrot has gone to the same thief.": the dark square, slow push on the carrot
  add(ls('l05') - 0.02, 'town', TENSE, (T, t, u, S, C) => {
    town(S, 'night', CARROT[0], CARROT[1], 0.6);
    S.gc.light.intensity = 45; S.gc.carrot.rotation.y = T * 0.3; S.gc.glow.material.opacity = 0.8;
    cam(C, T, u, [CARROT[0] - 7, PLAZA_Y + 10, CARROT[1] + 24], [CARROT[0] - 2.5, PLAZA_Y + 7.6, CARROT[1] + 10.5], [CARROT[0], PLAZA_Y + 6.4, CARROT[1]], [CARROT[0], PLAZA_Y + 5.6, CARROT[1]], 42, 0.008);
    snow(S, C, T, 0.4, { size: 0.12, depth: 35, speed: 1.0 });
  });
  // "The Snow Ghost.": the plaque, forty little ghost marks
  t_.ghost = wt('l05', 'the', 1);
  add(t_.ghost - 0.55, 'town', TENSE, (T, t, u, S, C, fx) => {
    town(S, 'night', CARROT[0], CARROT[1], 0.5);
    S.gc.light.intensity = 45; S.gc.glow.material.opacity = 0.8;
    const pz = CARROT[1] + 1.31, py = PLAZA_Y + 2.55;
    cam(C, T, u, [CARROT[0] + 0.9, py + 0.9, pz + 7.0], [CARROT[0] + 0.25, py + 0.35, pz + 5.0], [CARROT[0], py + 0.55, pz], [CARROT[0], py + 0.15, pz], 40, 0.006);
    snow(S, C, T, 0.3, { size: 0.08, depth: 14, speed: 0.9 });
  }, { chip: 'THE SNOW GHOST 👻' });
  // l06 "Nobody has ever seen her.": sunrise, Mr. Ortiz and the baker scratch their heads at something huge
  add(ls('l06') - 0.02, 'town', SUNRISE, (T, t, u, S, C) => {
    town(S, 'sunrise', PILE[0], PILE[1] + 10, 0.8); gcAside(S);
    armyLeft(S, S.pileSpots, 45); S.note.visible = true; S.note.position.set(PILE[0] + 0.4, PLAZA_Y + 17.0, PILE[1] + 0.8); S.note.rotation.set(-0.08, 0.1, 0.06);
    const scO = { armL: [0, 0, 0.12], armR: [0, 0, -0.12], head: [-0.2, 0.1, 0.2 + Math.sin(T * 2) * 0.05] };   // puzzled head tilts
    const scB = { armL: [0, 0, 0.12], armR: [0, 0, -0.12], head: [-0.2, -0.1, -0.2 + Math.sin(T * 2 + 1.5) * 0.05] };
    S.put(S.ortiz, PILE[0] - 0.9, PILE[1] + 20.0, N_ + 0.2, scO, 'worried@0,0.5', PLAZA_Y);
    S.put(S.baker, PILE[0] + 1.2, PILE[1] + 20.6, N_ - 0.2, scB, 'stare@0,0.5', PLAZA_Y);
    cam(C, T, u, [PILE[0] + 0.3, PLAZA_Y + 3.9, PILE[1] + 9.6], [PILE[0] + 0.2, PLAZA_Y + 4.0, PILE[1] + 10.4], [PILE[0] + 0.15, PLAZA_Y + 4.7, PILE[1] + 20.3], null, 44, 0.008);
  });
  // "Every sunrise, a giant pile of snowmen just appears in the town square": crane up to the giant pile
  t_.every = wt('l06', 'every');
  add(t_.every - 0.05, 'town', SUNRISE, (T, t, u, S, C) => {
    town(S, 'sunrise', PILE[0], PILE[1], 1.2); gcAside(S);
    armyLeft(S, S.pileSpots, 45); S.note.visible = true; S.note.position.set(PILE[0] + 0.4, PLAZA_Y + 17.0, PILE[1] + 0.8); S.note.rotation.set(-0.08, 0.1, 0.06);
    S.townies.visible = true; S.townies.update(T, { mode: (p) => (p.i % 3 ? 'coffee' : 'idle'), look: PILE });
    S.put(S.ortiz, PILE[0] - 0.9, PILE[1] + 20.0, N_ + 0.2, { head: [-0.4, 0, 0.15] }, 'worried@0,0.5', PLAZA_Y);
    S.put(S.baker, PILE[0] + 1.2, PILE[1] + 20.6, N_ - 0.2, { head: [-0.4, 0, -0.15] }, 'stare@0,0.5', PLAZA_Y);
    cam(C, T, u, [PILE[0] + 5, PLAZA_Y + 4.0, PILE[1] + 30], [PILE[0] + 9, PLAZA_Y + 21, PILE[1] + 46], [PILE[0], PLAZA_Y + 6.5, PILE[1]], [PILE[0], PLAZA_Y + 7.5, PILE[1]], 44, 0.012, sm);
  });
  // "with a note. Better luck next year.": the note on the very top
  t_.note = wt('l06', 'note');
  add(t_.note - 0.3, 'town', SUNRISE, (T, t, u, S, C) => {
    town(S, 'sunrise', PILE[0], PILE[1], 0.6); gcAside(S);
    armyLeft(S, S.pileSpots, 45); S.note.visible = true; S.note.position.set(PILE[0] + 0.4, PLAZA_Y + 17.0, PILE[1] + 0.8); S.note.rotation.set(-0.08, 0.1, 0.06);
    const n = [PILE[0] + 0.4, PLAZA_Y + 17.0, PILE[1] + 0.8];
    cam(C, T, u, [n[0] + 1.6, n[1] + 0.9, n[2] + 11.5], [n[0] + 0.6, n[1] + 0.3, n[2] + 9.2], n, null, 38, 0.006);
  });
  // l07 "And one snowman has never been stolen.": Grandma's house at dusk from across the street, Humphrey in the yard
  // (the clue: her black beanie, her big old sled up against the porch rail, the notepad in her apron pocket)
  add(ls('l07') - 0.02, 'town', DUSK, (T, t, u, S, C) => {
    town(S, 'dusk', 0, -14, 0.8);
    S.poolsOn(['porch', 'grandmaLamp']); gmHome(S, T);
    rocker(S, T, cblink(T, 'smile', 2.7), 0.035); pickSleep(S, T, true, 0.8);
    cam(C, T, u, [7, 6.8, 21], [3.2, 5.4, 4.5], [0.6, 4.6, -16.5], [-0.2, 4.4, -17], 42, 0.01);
    snow(S, C, T, 0.3, { size: 0.12, depth: 35 });
  });
  // "Not once, in forty years. My grandma's.": Humphrey, close
  t_.once = wt('l07', 'not');
  add(t_.once - 0.1, 'town', DUSK, (T, t, u, S, C) => {
    town(S, 'dusk', 4, -15, 0.5);
    S.poolsOn(['porch', 'grandmaLamp']); gmHome(S, T);
    rocker(S, T, cblink(T, 'smile', 2.7), 0.035); pickSleep(S, T, true, 0.8);
    cam(C, T, u, [HUMPH[0] - 3.2, 4.2, HUMPH[1] + 9.2], [HUMPH[0] - 2.2, 4.4, HUMPH[1] + 7.0], [HUMPH[0] - 0.3, 4.3, HUMPH[1]], [HUMPH[0] - 1.0, 4.4, HUMPH[1] - 1.0], 42, 0.008);
    snow(S, C, T, 0.3, { size: 0.1, depth: 25 });
  });
  // gm0 "Goodnight, Humphrey.": Grandma on the porch waves to him (beanie, sled on the rail, notepad, Pickles asleep)
  add(ls('gm0') - 0.03, 'town', WARM, (T, t, u, S, C) => {
    town(S, 'dusk', -1.5, -18, 0.4);
    S.poolsOn(['porch', 'grandmaLamp']); gmHome(S, T);
    const wave = Math.sin(T * 9) * 0.25;
    rocker(S, T, talk(T, 'gm0', 'softTalk', 'sweet'), 0.025, { armR: [-2.5 + wave, 0, -0.35], head: [0, 0.35, 0] });
    pickSleep(S, T, true, 0.7);
    cam(C, T, u, [-1.9, 6.0, -6.6], [-2.1, 5.8, -7.8], [-2.3, 4.2, -18.4], null, 48, 0.006);
    snow(S, C, T, 0.25, { size: 0.08, depth: 14 });
  });

  // ======================= ME =======================
  // l08 "Me? I'm the smallest kid in town. I always get picked last.": picking teams in the snowy park
  const PK = [TEAMS[0], TEAMS[1]];
  const linePos = (i) => [PK[0] - 5.2 + i * 2.6, PK[1] - 4];   // the line of kids (faces the captains, +z)
  const capA = [PK[0] - 6.5, PK[1] + 5], capB = [PK[0] + 6.5, PK[1] + 5];
  t_.last = wt('l08', 'last');
  const picks = [ls('l08') + 0.4, ls('l08') + 1.1, ls('l08') + 1.8, ls('l08') + 2.4];   // when each kid in the line gets picked
  const teamPos = (i) => { const A = i % 2 === 0 ? capA : capB; const k = Math.floor(i / 2); return [A[0] + (i % 2 ? 1 : -1) * (2.2 + k * 2.2), A[1] - 0.6]; };
  const teams = (S, T, faceMe = 'worried') => {
    S.put(S.kids[0], capA[0], capA[1], N_ + 0.25, T > picks[0] && T < picks[0] + 0.4 ? { armR: [-1.6, 0.3, -0.1] } : {}, 'smirk', 0);
    S.put(S.kids[1], capB[0], capB[1], N_ - 0.25, T > picks[1] && T < picks[1] + 0.4 ? { armR: [-1.6, -0.3, -0.1] } : {}, 'grin', 0);
    [2, 3, 4, 5].forEach((k, i) => {
      const [lx, lz] = linePos(i), [tx, tz] = teamPos(i);
      const g = sm(clamp((T - picks[i]) / 0.8));
      const x = lerp(lx, tx, g), z = lerp(lz, tz, g);
      const moving = g > 0 && g < 1;
      S.put(S.kids[k], x, z, moving ? Math.atan2(tx - lx, tz - lz) : g >= 1 ? N_ : 0, moving ? run(T, 13, 0.8) : {}, g > 0 ? 'happy' : 'smile', 0);
    });
    const [mx, mz] = linePos(4);
    return S.put(S.me47, mx, mz, -0.1, { armL: [0, 0, 0.1], armR: [0, 0, -0.1], head: [0.15, 0, 0] }, faceMe, 0);
  };
  add(ls('l08') - 0.04, 'town', GOLD, (T, t, u, S, C) => {
    town(S, 'day', PK[0], PK[1], 0.8, 'dusk', 0.35);
    teams(S, T, T < t_.last ? 'worried@-0.3,0' : 'worried@0,-0.35');
    cam(C, T, u, [PK[0] + 0.5, 7.5, PK[1] + 17.5], [PK[0] + 4.6, 5.0, PK[1] + 7.8], [PK[0] + 0.5, 3.0, PK[1] - 4], [PK[0] + 5.0, 3.5, PK[1] - 4], 44, 0.01);
    snow(S, C, T, 0.2, { size: 0.1, depth: 35 });
  });
  // "Usually, I don't get picked at all.": my face, alone, held
  add(t_.last + 0.1, 'town', SAD, (T, t, u, S, C) => {
    town(S, 'day', PK[0] + 5, PK[1] - 4, 0.4, 'dusk', 0.35);
    teams(S, 99, 'teary@0,-0.3');
    faceCam(C, T, u, S.me47, { d0: 5.6, d1: 4.8, side: 0.15, dy: 0.15, fov: 38, shake: 0.004 });
    snow(S, C, T, 0.3, { size: 0.07, depth: 12 });
  });
  // l09 "But this year, Brad's team, the Snow Bandits, picked me first.": the Snow Bandits stride up; Brad points at me
  t_.bpick = wt('l09', 'picked');
  const meSpot = linePos(4);
  const bandWalk = (S, T, t0, f = ['smirk', 'grin', 'smirk'], arrive = 1.6) => {
    const g = clamp((T - t0) / arrive);
    return S.bandits.map((c, i) => {
      const x = lerp(meSpot[0] - 16 + i * 1.5, meSpot[0] - 4.8 - i * 1.4, easeOut(g)), z = meSpot[1] + 2.4 + (i - 1) * 2.4;
      const ry = Math.atan2(meSpot[0] - x, meSpot[1] - z);
      return S.put(c, x, z, ry, g < 1 ? walkP(T + i * 0.3, 8, 0.6) : (i === 0 && T > t_.bpick - 0.2 ? { armR: [-1.65, 0, -0.1] } : { armL: [0, 0, 0.12], armR: [0, 0, -0.12] }), f[i], 0);
    });
  };
  add(ls('l09') - 0.02, 'town', GOLD, (T, t, u, S, C) => {
    town(S, 'day', meSpot[0] - 6, meSpot[1], 0.7, 'dusk', 0.35);
    teams(S, 99, T < t_.bpick ? 'worried@-0.35,0' : 'shock@-0.3,0');
    bandWalk(S, T, ls('l09') - 0.1);
    cam(C, T, u, [meSpot[0] + 3.2, 4.4, meSpot[1] + 8.5], [meSpot[0] + 1.5, 4.2, meSpot[1] + 6.2], [meSpot[0] - 5.5, 3.8, meSpot[1] + 2.4], [meSpot[0] - 4.2, 3.9, meSpot[1] + 1.6], 42, 0.01);
    snow(S, C, T, 0.2, { size: 0.1, depth: 30 });
  }, { chip: 'THE SNOW BANDITS' });
  // "For the first time ever!": my face lights up, stars in my eyes, a jump
  t_.first = wt('l09', 'first', 0);
  add(t_.first + 0.16, 'town', GOLD, (T, t, u, S, C, fx) => {
    town(S, 'day', meSpot[0], meSpot[1], 0.5, 'dusk', 0.35);
    bandWalk(S, 99, 0);
    teams(S, 99);
    const j = Math.max(0, Math.sin((T - t_.first - 0.5) * 7)) * (T > t_.first + 0.5 ? 0.6 : 0);
    S.put(S.me47, meSpot[0], meSpot[1], -0.6, T > t_.first + 0.45 ? { armL: [-2.7, 0, -0.35], armR: [-2.7, 0, 0.35] } : {}, T < t_.first + 0.45 ? 'shock' : 'starry', j);
    flashIn(fx, T - t_.first - 0.45, 0.16, 0.25);
    faceCam(C, T, u, S.me47, { d0: 6.4, d1: 5.0, side: -0.15, dy: 0.1, ly: -0.1, fov: 40, shake: T > t_.first + 0.45 ? 0.03 : 0.006 });
    snow(S, C, T, 0.25, { size: 0.08, depth: 14 });
  });
  // b0 "You're her grandson, shrimp.": Brad, close, smug
  t_.shrimp = wt('b0', 'shrimp');
  add(ls('b0') - 0.03, 'town', GOLD, (T, t, u, S, C) => {
    town(S, 'day', meSpot[0], meSpot[1], 0.5, 'dusk', 0.35);
    const bs = bandWalk(S, 99, 0, ['smug', 'grin', 'smirk']);
    const jab = T > t_.shrimp - 0.1 && T < t_.shrimp + 0.5;
    S.put(S.brad, bs[0].root.position.x + 1.2, bs[0].root.position.z, bs[0].root.rotation.y, jab ? { armR: [-1.6, 0, -0.1] } : { armL: [-0.2, 0, 0.2], armR: [0.2, 0, -0.5] }, talk(T, 'b0', 'grumpTalk', 'smug'), 0);
    teams(S, 99);
    faceCam(C, T, u, S.brad, { d0: 6.0, d1: 5.0, side: 0.25, dy: 0.05, fov: 40, shake: 0.006 });
    snow(S, C, T, 0.2, { size: 0.08, depth: 14 });
  });
  // "Get us Grandma's snowman, and you're in.": over Brad's shoulder, his finger on Grandma's house and Humphrey
  t_.getus = wt('b0', 'get');
  add(t_.getus + 0.2, 'town', GOLD, (T, t, u, S, C) => {
    town(S, 'day', 0, -6, 0.9, 'dusk', 0.45);
    S.poolsOn([]);
    S.put(S.brad, -3.6, 9.4, N_ + 0.15, { armR: [-1.75, 0.1, -0.05] }, talk(T, 'b0', 'grumpTalk', 'smug'), WALK_Y);
    S.put(S.me47, -8.4, 10.2, N_ - 0.15, {}, 'worried', WALK_Y);
    S.put(S.b1, -0.8, 10.6, N_ - 0.3, {}, 'grin', WALK_Y);
    cam(C, T, u, [-5.6, 6.6, 14.6], [-5.2, 6.2, 13.2], [1.2, 4.8, -15], [2.6, 4.4, -15], 40, 0.006);
    snow(S, C, T, 0.15, { size: 0.08, depth: 25 });
  });
  // l10 "I knew it was wrong. But I really, really wanted to be on a team.": me, close, torn; I glance back at her house
  t_.but10 = wt('l10', 'but');
  add(ls('l10') - 0.02, 'town', GOLD, (T, t, u, S, C) => {
    town(S, 'day', 0, -2, 0.9, 'dusk', 0.45);
    const look = T < t_.but10 - 0.25 ? sm(clamp((T - ls('l10') + 0.1) / 0.35)) : 1 - sm(clamp((T - t_.but10 + 0.25) / 0.35));
    const f = T < t_.but10 - 0.25 ? 'nervous@0.45,0.1' : T < t_.but10 + 0.6 ? 'worried@0,-0.35' : 'teary@0.35,0.05';
    S.put(S.me47, -2.4, 9.8, 0.2, { head: [0, 1.1 * look, 0], twist: 0.3 * look, armL: [0, 0, 0.1], armR: [-0.3, 0, -0.1] }, f, WALK_Y);
    S.put(S.brad, 3.0, 11.2, -0.9, { armL: [-0.4, 0, 0.3], armR: [-1.0, 0, -0.5] }, 'smirk', WALK_Y);
    faceCam(C, T, u, S.me47, { d0: 6.2, d1: 4.8, side: 0.4, dy: 0.5, ly: -0.25, fov: 40, shake: 0.004 });
    snow(S, C, T, 0.15, { size: 0.06, depth: 12 });
  });

  // ======================= THE HEIST =======================
  // l11 "Midnight. We crept into Grandma's yard.": the empty porch (no Grandma, no sled), boot prints leading away
  const creep = (S, T, t0, f = ['determined', 'hush', 'hush', 'nervous']) => {
    const route = [[-0.6, -8.2], [-0.2, -11.6], [1.4, -13.2], [3.4, -13.8]];
    const g = clamp((T - t0) / 3.6);
    const pos = (k) => { const q = clamp(k) * (route.length - 1), i = Math.min(route.length - 2, Math.floor(q)), f2 = q - i; return [lerp(route[i][0], route[i + 1][0], f2), lerp(route[i][1], route[i + 1][1], f2)]; };
    const cs = [S.brad, S.b1, S.b2, S.me47];
    return cs.map((c, i) => {
      const k = g - i * 0.12, [x, z] = pos(k), [x2, z2] = pos(k + 0.02);
      const ry = Math.atan2(x2 - x, z2 - z);
      return S.put(c, x + (i % 2 ? 0.7 : -0.5), z, isFinite(ry) && (x2 !== x || z2 !== z) ? ry : N_, sneak(T + i * 0.5, 5), f[i], z < -12.1 ? 0.13 : WALK_Y);
    });
  };
  add(ls('l11') - 0.02, 'town', NIGHT, (T, t, u, S, C) => {
    town(S, 'night', 0, -12, 0.9);
    darkHouse(S); S.poolsOn(['grandmaLamp', 'street']); S.pools.street.position.set(-20, 11, -6);
    S.prints.forEach((m) => { m.visible = true; });
    S.gSled.visible = false; S.chair.rotation.x = 0;
    pickSleep(S, T, true, 0.8);
    const cs = creep(S, T, ls('l11') - 0.6);
    S.torch(0, cs[0], 0.35, 0.0, 22); S.torch(1, cs[3], 0.4, -0.2, 14);
    cam(C, T, u, [4.5, 8.6, 15.5], [2.6, 6.6, 9.0], [0.4, 3.6, -14.5], [0.2, 3.6, -15.5], 44, 0.01);
    snow(S, C, T, 0.45, { size: 0.12, depth: 40 });
  }, { chip: 'MIDNIGHT 🌙' });
  // "Pickles was snoring on the porch.": Pickles asleep beside the empty rocking chair; the sled is gone from the rail
  t_.pick = wt('l11', 'pickles');
  add(t_.pick - 0.05, 'town', NIGHT, (T, t, u, S, C) => {
    town(S, 'night', 0, -17, 0.5);
    darkHouse(S); S.poolsOn(['grandmaLamp']);
    S.prints.forEach((m) => { m.visible = true; });
    S.gSled.visible = false; S.chair.rotation.x = 0;
    pickSleep(S, T, true, 1.0);
    cam(C, T, u, [3.2, 4.9, -7.6], [2.8, 4.5, -9.0], [0.3, 2.8, -18.6], [0.5, 2.6, -18.6], 42, 0.006);
    snow(S, C, T, 0.4, { size: 0.08, depth: 16 });
  });
  // "Then Brad stepped on a squeaky toy.": his boot comes down on the rubber duck
  t_.squeak = wt('l11', 'squeaky') - 0.05;
  add(wt('l11', 'then') - 0.1, 'town', TENSE, (T, t, u, S, C, fx) => {
    town(S, 'night', TOY[0], TOY[1], 0.4);
    darkHouse(S); S.poolsOn(['grandmaLamp']);
    S.prints.forEach((m) => { m.visible = true; });
    const g = clamp((T - (t_.squeak - 0.55)) / 0.55);
    const x = lerp(TOY[0] + 1.5, TOY[0] + 0.25, g), z = lerp(TOY[1] + 0.5, TOY[1] + 0.1, g);
    const step = T < t_.squeak ? sneak(T, 5) : { lean: 0.1, legL: [-0.15, 0, 0], legR: [0.1, 0, 0], armL: [-1.4, 0, 0.6], armR: [-1.4, 0, -0.6] };
    S.put(S.brad, x, z, W_ + 0.35, step, T < t_.squeak ? 'determined' : 'shock', 0.13);
    S.duck.userData.squash(T > t_.squeak ? clamp(1 - (T - t_.squeak - 0.15) / 0.3) * 0.9 + 0.1 : 0);
    S.put(S.me47, TOY[0] + 3.4, TOY[1] + 1.3, W_ + 0.2, T < t_.squeak ? sneak(T + 0.5, 5) : { armL: [-1.4, 0, 0.6], armR: [-1.4, 0, -0.6] }, T < t_.squeak ? 'hush' : 'shock', 0.13);
    cam(C, T, u, [TOY[0] - 5.6, 4.3, TOY[1] + 9.6], [TOY[0] - 4.9, 4.0, TOY[1] + 8.7], [TOY[0] + 0.8, 2.5, TOY[1]], null, 46, T > t_.squeak && T < t_.squeak + 0.35 ? 0.07 : 0.008);
    flashIn(fx, T - t_.squeak, 0.12, 0.15);
    snow(S, C, T, 0.35, { size: 0.06, depth: 10 });
  });
  // l12 "Nobody breathed.": everyone frozen mid-step
  add(ls('l12') - 0.05, 'town', TENSE, (T, t, u, S, C) => {
    town(S, 'night', TOY[0], TOY[1], 0.4);
    darkHouse(S); S.poolsOn(['grandmaLamp']);
    S.duck.userData.squash(0.15);
    const fr = { armL: [-0.5, 0, 1.25], armR: [-0.5, 0, -1.25], lean: 0.05, head: [-0.12, 0, 0] };
    S.put(S.brad, TOY[0] - 0.2, TOY[1] + 0.1, N_ - 0.35, { ...fr, legR: [0.1, 0, 0] }, 'holdIn', 0.13);
    S.put(S.me47, TOY[0] - 2.6, TOY[1] + 0.6, N_ + 0.25, fr, 'holdIn', 0.13);
    S.put(S.b1, TOY[0] - 1.4, TOY[1] + 2.0, N_ + 0.05, { ...fr, legL: [-0.5, 0, 0] }, 'scared', 0.13);
    S.put(S.b2, TOY[0] + 2.0, TOY[1] + 1.6, N_ - 0.2, fr, 'hush', 0.13);
    cam(C, T, u, [TOY[0] - 0.9, 5.5, -21.4], [TOY[0] - 0.8, 5.4, -21.0], [TOY[0] - 0.4, 4.0, TOY[1] + 0.9], null, 52, 0.004);
    snow(S, C, T, 0.35, { size: 0.06, depth: 12 });
  });
  // "But no alarm went off. No lights came on.": Grandma's dark windows
  t_.alarm = wt('l12', 'but');
  add(t_.alarm - 0.05, 'town', NIGHT, (T, t, u, S, C) => {
    town(S, 'night', 0, -20, 0.6);
    darkHouse(S); S.poolsOn(['grandmaLamp']);
    S.gSled.visible = false;
    pickSleep(S, T, true, 0.9);
    cam(C, T, u, [3.0, 3.0, -8.0], [2.0, 5.0, -10.2], [0.0, 10.6, -22], [0.0, 11.2, -22], 42, 0.006);
    snow(S, C, T, 0.35, { size: 0.08, depth: 20 });
  });
  // "It was easy. Way too easy.": my suspicious side-eye
  t_.easy = wt('l12', 'it');
  add(t_.easy - 0.1, 'town', TENSE, (T, t, u, S, C) => {
    town(S, 'night', TOY[0], TOY[1], 0.4);
    darkHouse(S); S.poolsOn(['grandmaLamp']);
    S.put(S.me47, TOY[0] - 3.2, TOY[1] + 1.4, E_ - 0.6, { armL: [0, 0, 0.1], armR: [0, 0, -0.1] }, T < wt('l12', 'way') ? 'annoyed@0.4,0' : 'annoyed@-0.45,0.05', 0.13);
    faceCam(C, T, u, S.me47, { d0: 5.4, d1: 4.6, side: 0.2, dy: 0.15, fov: 38, shake: 0.004 });
    snow(S, C, T, 0.35, { size: 0.06, depth: 10 });
  });
  // l13 "We put Humphrey on the sled,": four kids tip him onto the Bandits' sled
  add(ls('l13') - 0.05, 'town', NIGHT, (T, t, u, S, C, fx) => {
    town(S, 'night', HUMPH[0], HUMPH[1], 0.5);
    darkHouse(S); S.poolsOn(['grandmaLamp']);
    const g = sm(clamp((T - ls('l13') - 0.1) / 0.6));
    const sx = HUMPH[0] - 3.0;
    sledAt(S.sleds[0], sx, HUMPH[1] + 0.3, E_, 0.02);
    S.humph.visible = true; S.humph.rotation.set(0, -0.2, Math.sin(Math.PI * g) * 0.4);
    S.humph.position.set(lerp(HUMPH[0], sx - 0.2, g), lerp(0, 0.3, g) + Math.sin(Math.PI * g) * 0.6, HUMPH[1] + 0.3 * g);
    const lift = { armL: [-2.0, 0, 0.3], armR: [-2.0, 0, -0.3], lean: 0.25 };
    const dx = -3.0 * g;
    S.put(S.brad, HUMPH[0] + dx, HUMPH[1] + 1.9, N_, lift, 'determined', 0);
    S.put(S.b1, HUMPH[0] + 1.9 + dx, HUMPH[1] + 0.2, W_, lift, 'grin', 0);
    S.put(S.b2, HUMPH[0] + dx, HUMPH[1] - 1.9, 0, lift, 'determined', 0);
    S.put(S.me47, HUMPH[0] - 2.2 + dx * 0.6, HUMPH[1] + 2.6, N_ + 0.5, lift, 'nervous', 0);
    cam(C, T, u, [-6.8, 6.2, -12.9], [-5.8, 5.8, -13.3], [4.8, 2.7, -14.4], [4.0, 2.6, -14.4], 46, 0.03);
    snow(S, C, T, 0.4, { size: 0.08, depth: 20 });
  });
  // "and we ran!": down the street with Humphrey on the sled, snow spraying
  t_.ran = wt('l13', 'and');
  add(t_.ran - 0.05, 'town', NIGHT, (T, t, u, S, C, fx) => {
    const k = T - t_.ran, x0 = 8 + k * 13;
    town(S, 'night', x0 + 6, 2, 0.6);
    S.poolsOn(['street']); S.pools.street.position.set(x0 + 10, 11, 8.8);
    const z0 = 2.2;
    sledAt(S.sleds[0], x0 - 3.6, z0, E_); ride(S.humph, S.sleds[0], -0.2); S.humph.rotation.x = Math.sin(T * 14) * 0.03;
    S.put(S.brad, x0 + 1.0, z0 - 0.9, E_, run(T, 15, 1.1, { armR: [0.6, 0, -0.1] }), 'laugh', Math.abs(Math.sin(T * 7.5)) * 0.3);
    S.put(S.b1, x0 - 0.6, z0 - 2.7, E_, run(T + 0.3, 15, 1.1, { armL: [0.6, 0, 0.1] }), 'grin', Math.abs(Math.sin(T * 7.5 + 1)) * 0.3);
    S.put(S.b2, x0 - 6.2, z0 + 1.4, E_, run(T + 0.5, 15, 1.1, { armL: [-1.4, 0, 0.1], armR: [-1.4, 0, -0.1] }), 'hugeGrin', Math.abs(Math.sin(T * 7.5 + 2)) * 0.3);
    S.put(S.me47, x0 - 6.6, z0 - 1.2, E_, run(T + 0.7, 15, 1.1, { armL: [-1.4, 0, 0.1], armR: [-1.4, 0, -0.1] }), 'scared', Math.abs(Math.sin(T * 7.5 + 3)) * 0.3);
    for (let i = 0; i < 6; i++) S.puff(i, [x0 - 6 - i * 0.4 + ((k * 13) % 1), 0.2, z0 + (i % 2 ? 1.2 : -1.2)], ((T * 1.6 + i / 6) % 1) * 0.7, 0.7);
    cam(C, T, u, [x0 + 14.5, 8.6, z0 + 6.2], [x0 + 11.5, 8.0, z0 + 6.3], [x0 - 2.2, 2.6, z0], [x0 - 3.0, 2.6, z0], 44, 0.05);
    snow(S, C, T, 0.55, { size: 0.12, depth: 25, wind: -3 });
  });
  // l14 "Back in Brad's yard, we had forty-six snowmen.": his yard full of snowmen, the counter at 46
  t_.f46 = wt('l14', 'forty-six');
  add(ls('l14') - 0.03, 'town', NIGHT, (T, t, u, S, C) => {
    town(S, 'night', BRADH[0], 22, 1.0);
    S.poolsOn(['brad', 'bradPorch']);
    armyLeft(S, S.yardSpots, 45);
    S.humph.visible = true; S.humph.position.set(BRADH[0] - 0.5, 0, 14.6); S.humph.rotation.set(0, N_ + 0.15, 0);
    bandits(S, T, [[BRADH[0] + 3.4, 14.6, N_ + 0.2, 0], [BRADH[0] + 5.6, 15.2, N_ - 0.2, 0], [BRADH[0] - 3.8, 15.0, N_ + 0.3, 0]], ['proud', 'grin', 'hugeGrin'], () => ({ armL: [-0.3, 0, 0.5], armR: [-0.3, 0, -0.5] }));
    S.put(S.me47, BRADH[0] - 6.0, 14.4, N_ - 0.2, {}, 'happy', 0);
    cam(C, T, u, [BRADH[0] - 6, 15, -3], [BRADH[0] - 2, 10.5, 4.5], [BRADH[0] + 1, 2.6, 26], [BRADH[0], 2.8, 22], 46, 0.01, sm);
    snow(S, C, T, 0.35, { size: 0.12, depth: 40 });
  }, { hud: (T) => (T > t_.f46 ? { icon: '⛄', text: `${count(T, t_.f46, t_.f46 + 0.8, 1, 46)} SNOWMEN`, pop: T - t_.f46 } : null) });
  // "The most ever. We were finally going to beat the Snow Ghost!": we cheer
  t_.most = wt('l14', 'the');
  add(t_.most - 0.06, 'town', NIGHT, (T, t, u, S, C, fx) => {
    town(S, 'night', BRADH[0], 16, 0.6);
    S.poolsOn(['brad', 'bradPorch']);
    armyLeft(S, S.yardSpots, 45); humphBrad(S);
    const ch = (i) => ({ armL: [-2.75 + Math.sin(T * 9 + i) * 0.2, 0, -0.35], armR: [-2.75 + Math.sin(T * 9 + i + 1) * 0.2, 0, 0.35], head: [-0.1, 0, 0] });
    const hop = (i) => Math.abs(Math.sin(T * 6 + i)) * 0.5;
    const shout = T > wt('l14', 'we');
    const gx = BRADH[0] - 5;
    S.put(S.brad, gx + 1.6, 11.0, N_ - 0.1, ch(0), shout ? 'stareYell' : 'laugh', WALK_Y + hop(0));
    S.put(S.b1, gx + 3.9, 10.6, N_ + 0.2, ch(1), shout ? 'hugeGrin' : 'laugh', WALK_Y + hop(1));
    S.put(S.b2, gx - 1.4, 10.4, N_ - 0.25, ch(2), 'hugeGrin', WALK_Y + hop(2));
    S.put(S.me47, gx - 3.7, 10.0, N_ - 0.3, ch(3), shout ? 'starry' : 'laugh', WALK_Y + hop(3));
    cam(C, T, u, [gx - 0.2, 4.6, 1.5], [gx - 0.4, 8.0, -8.5], [gx, 4.2, 10.5], [gx, 5.0, 14], 44, 0.02);
    snow(S, C, T, 0.35, { size: 0.1, depth: 30 });
  });
  // b1 "Thanks, shrimp. You can go home now.": Brad pats my head, and turns his back
  add(ls('b1') - 0.06, 'town', NIGHT, (T, t, u, S, C) => {
    town(S, 'night', BRADH[0] - 4, 10, 0.5);
    S.poolsOn(['brad', 'bradPorch']);
    armyLeft(S, S.yardSpots, 45); humphBrad(S);
    const pat = T < wt('b1', 'you') + 0.1;
    const turn = sm(clamp((T - wt('b1', 'home')) / 0.5));
    S.put(S.brad, BRADH[0] - 2.5, 10.6, lerp(-2.3, 0.7, turn), pat ? { armR: [-2.3 + Math.abs(Math.sin(T * 10)) * 0.25, 0.6, -0.75] } : { armL: [0, 0, 0.12], armR: [0.3, 0, -0.4] }, talk(T, 'b1', 'grumpTalk', 'smug'), WALK_Y);
    S.put(S.me47, BRADH[0] - 4.4, 10.2, 2.3, { head: [-0.3, 0, 0] }, pat ? 'smile@0.2,0.3' : 'worried@0.2,0.2', WALK_Y);
    cam(C, T, u, [BRADH[0] - 3.4, 4.9, 2.2], [BRADH[0] - 3.5, 4.7, 3.0], [BRADH[0] - 3.45, 4.3, 10.4], null, 44, 0.006);
    snow(S, C, T, 0.3, { size: 0.08, depth: 14 });
  });

  // ======================= DROPPED =======================
  // l15 "And just like that, I wasn't on the team anymore.": me alone at the fence, close, hurt
  add(ls('l15') - 0.04, 'town', SAD, (T, t, u, S, C) => {
    town(S, 'night', BRADH[0] - 8, 10, 0.5);
    S.poolsOn(['brad', 'bradPorch']);
    armyLeft(S, S.yardSpots, 45); humphBrad(S);
    S.put(S.brad, BRADH[0] + 1.0, 15.2, N_ + 0.3, { armL: [-2.6, 0, -0.3], armR: [-2.6, 0, 0.3] }, 'laugh', 0);
    S.put(S.b1, BRADH[0] + 3.0, 16.0, N_ - 0.4, { armL: [-2.4, 0, -0.3] }, 'laugh', 0);
    S.put(S.me47, BRADH[0] - 8.6, 11.0, N_ + 0.35, { armL: [0, 0, 0.1], armR: [0, 0, -0.1], head: [0.2, 0, 0] }, T < wt('l15', 'wasn\'t') ? 'worried@-0.25,-0.2' : 'teary@0,-0.3', WALK_Y);
    faceCam(C, T, u, S.me47, { d0: 5.4, d1: 4.5, side: -0.2, dy: 0.25, ly: -0.1, fov: 38, shake: 0.003 });
    snow(S, C, T, 0.45, { size: 0.07, depth: 12, speed: 1.1 });
  });
  // l16 "I walked home through the snow.": wide, me alone on the empty street, the snow coming down
  add(ls('l16') - 0.02, 'town', SAD, (T, t, u, S, C) => {
    const k = T - ls('l16'), x = 64 - k * 2.3;
    town(S, 'night', x - 6, 6, 1.0);
    S.poolsOn(['street']); S.pools.street.position.set(60, 11, 4);
    S.put(S.me47, x, 1.8, W_, walkP(T, 5.5, 0.35, { lean: 0.08, head: [0.25, 0, 0] }), 'teary@0,-0.3', 0);
    cam(C, T, u, [x - 22, 14, 4.5], [x - 19, 12.5, 4.0], [x - 1, 1.8, 1.8], [x - 1.5, 1.8, 1.8], 44, 0.008);
    snow(S, C, T, 1.0, { size: 0.16, depth: 45, speed: 1.3 });
  });
  // "I'd stolen Grandma's snowman, for a team that didn't even want me.": my face as I walk, tears
  t_.stolen = wt('l16', "i'd");
  add(t_.stolen - 0.05, 'town', SAD, (T, t, u, S, C) => {
    const k = T - ls('l16'), x = 64 - k * 2.3;
    town(S, 'night', x - 4, 8, 0.5);
    S.poolsOn(['street']); S.pools.street.position.set(x - 6, 11, 8.8);
    S.put(S.me47, x, 1.8, W_, walkP(T, 5.5, 0.35, { lean: 0.08, head: [0.22, 0, 0] }), T < wt('l16', 'didn\'t') ? 'teary@0,-0.35' : 'tiredCry', 0);
    faceCam(C, T, u, S.me47, { d0: 6.0, d1: 4.8, side: -0.25, dy: 0.2, ly: -0.05, fov: 38, shake: 0.004 });
    snow(S, C, T, 0.8, { size: 0.08, depth: 14, speed: 1.2 });
  });

  // ======================= THE REVEAL =======================
  // l17 "But Grandma was sitting on the porch.": I reach the gate; she's there, rocking, the porch light on
  const gmReveal = (S, T, fc, amp = 0.03, x = {}) => {
    S.poolsOn(['porch', 'grandmaLamp']); gmHome(S, T);
    S.sledLean(); S.gSled.userData.cover.visible = true;
    S.humph.visible = false; S.prints.forEach((m) => { m.visible = true; });
    pickSleep(S, T, false);
    return rocker(S, T, fc, amp, x);
  };
  add(ls('l17') - 0.03, 'town', WARM, (T, t, u, S, C) => {
    town(S, 'night', 0, -16, 0.6);
    gmReveal(S, T, 'smile');
    S.put(S.me47, -0.6, -10.6, N_ + 0.05, { head: [-0.15, 0, 0] }, 'shock', WALK_Y);
    cam(C, T, u, [2.4, 6.0, -3.0], [1.7, 6.0, -5.2], [-1.6, 4.4, -18.5], [-1.9, 4.8, -18.8], 42, 0.006);
    snow(S, C, T, 0.3, { size: 0.08, depth: 20 });
  });
  // "In her black hat. With her big old sled.": push in on her beanie, then over to the sled, covered in fresh snow
  t_.hat = wt('l17', 'in'); t_.sled = wt('l17', 'with');
  add(t_.hat - 0.08, 'town', WARM, (T, t, u, S, C) => {
    town(S, 'night', -2, -18, 0.4);
    gmReveal(S, T, cblink(T, 'smile', 2.5));
    const g = sm(clamp((T - t_.sled + 0.1) / 0.5));
    const hd = headOf(S.gm);
    const la = lerpV([hd[0], hd[1] + 0.4, hd[2]], [SLED_AT[0] + 0.2, 3.1, SLED_AT[1]], g);
    const a0 = [hd[0] + 1.0, hd[1] + 0.5, hd[2] + 6.6], a1 = [SLED_AT[0] + 2.6, 4.6, SLED_AT[1] + 9.0];
    cam(C, T, 0, lerpV(a0, a1, g), null, la, null, 40, 0.006);
    snow(S, C, T, 0.25, { size: 0.06, depth: 12 });
  });
  // gm1 "Rough night, sweetheart?": Grandma, close, warm and amused
  add(ls('gm1') - 0.03, 'town', WARM, (T, t, u, S, C) => {
    town(S, 'night', -1, -18, 0.4);
    gmReveal(S, T, talk(T, 'gm1', 'softTalk', 'sweet'), 0.02, { head: [0.05, 0.1, 0.06] });
    faceCam(C, T, u, S.gm, { d0: 5.4, d1: 4.8, side: 0.18, dy: -0.1, ly: -0.3, fov: 40, shake: 0.004 });
    snow(S, C, T, 0.2, { size: 0.05, depth: 9 });
  });
  // l18 "Then I saw the notepad in her pocket. Better luck next year.": the notepad, big
  add(ls('l18') - 0.03, 'town', WARM, (T, t, u, S, C) => {
    town(S, 'night', -1, -18, 0.3);
    gmReveal(S, T, 'sweet', 0.012);
    const { p, n } = padW(S);
    const d = lerp(3.6, 1.15, ease(clamp(u * 1.15)));
    cam(C, T, 0, [p[0] + n[0] * d + 0.15 * d, p[1] + n[1] * d + 0.2 * d, p[2] + n[2] * d], null, [p[0], p[1] - 0.02, p[2]], null, 40, 0.003);
  });
  // l19 "My grandma is the Snow Ghost.": my shock face (push and shake), then she winks
  t_.is = wt('l19', 'is');
  add(ls('l19') - 0.02, 'town', WARM, (T, t, u, S, C, fx) => {
    town(S, 'night', -1, -15, 0.4);
    gmReveal(S, T, 'sweet');
    S.put(S.me47, -0.8, -14.6, N_ + 0.1, { head: [-0.32, 0, 0], armL: [-0.5, 0, 0.5], armR: [-0.5, 0, -0.5] }, T < t_.is ? 'shock@0,0.4' : 'omg@0,0.4', 0.13);
    flashIn(fx, T - t_.is, 0.12, 0.2);
    const h = headOf(S.me47);
    cam(C, T, u, [h[0] + 1.5, h[1] + 1.9, h[2] - 4.0], [h[0] + 0.9, h[1] + 1.15, h[2] - 2.6], h, null, 40, T > t_.is ? 0.045 : 0.01, easeIn);
    snow(S, C, T, 0.25, { size: 0.06, depth: 10 });
  });
  t_.sg = wt('l19', 'snow');
  add(t_.sg - 0.1, 'town', WARM, (T, t, u, S, C) => {
    town(S, 'night', -1, -18, 0.4);
    gmReveal(S, T, T > t_.sg + 0.12 ? 'wink' : 'sweet', 0.02, { head: [0.1, 0.1, 0.1] });
    faceCam(C, T, u, S.gm, { d0: 5.0, d1: 4.4, side: 0.15, dy: -0.25, ly: -0.25, fov: 40, shake: 0.004 });
    snow(S, C, T, 0.2, { size: 0.05, depth: 9 });
  }, { chip: 'THE SNOW GHOST 👻' });
  // gm2 "Forty years ago, I was the smallest kid in town too.": Grandma tells it
  add(ls('gm2') - 0.05, 'town', WARM, (T, t, u, S, C) => {
    town(S, 'night', -1, -18, 0.4);
    gmReveal(S, T, talk(T, 'gm2', 'softTalk', 'sweet'), 0.025, { head: [0.08, 0.15, 0] });
    faceCam(C, T, u, S.gm, { d0: 5.8, d1: 5.0, side: 0.3, dy: -0.1, ly: -0.3, fov: 40, shake: 0.004 });
    snow(S, C, T, 0.2, { size: 0.05, depth: 9 });
  });
  // "...too. Always picked last.": forty years ago: a little girl in a black beanie, alone in the snowy park
  t_.too = wt('gm2', 'smallest');
  add(t_.too - 0.1, 'town', PAST, (T, t, u, S, C) => {
    town(S, 'day', PK[0], PK[1], 0.6, 'dusk', 0.5);
    S.put(S.kids[0], capA[0], capA[1], N_ + 0.3, {}, 'smirk', 0);
    S.put(S.kids[1], capB[0], capB[1], N_ - 0.3, {}, 'grin', 0);
    [2, 3, 4, 5].forEach((k, i) => { const [tx, tz] = teamPos(i); S.put(S.kids[k], tx, tz, N_ + (i % 2 ? -0.2 : 0.2), {}, 'happy', 0); });
    const yg = S.put(S.young, linePos(4)[0], linePos(4)[1], -0.15, { armL: [0, 0, 0.1], armR: [0, 0, -0.1], head: [0.2, 0, 0] }, T < wt('gm2', 'always') ? 'worried@0,-0.25' : 'teary@0,-0.3', 0);
    void yg;
    const h = headOf(S.young);
    cam(C, T, u, [h[0] + 3.5, h[1] + 3.0, h[2] + 16], [h[0] + 1.0, h[1] + 0.4, h[2] + 5.2], [h[0] - 0.6, h[1] - 1.5, h[2]], [h[0], h[1] - 0.2, h[2]], 40, 0.006);
    snow(S, C, T, 0.4, { size: 0.08, depth: 20 });
  }, { chip: '40 YEARS AGO' });
  // "So I made my own team.": Grandma, mischievous
  t_.so = wt('gm2', 'so');
  add(t_.so - 0.1, 'town', WARM, (T, t, u, S, C) => {
    town(S, 'night', -1, -18, 0.4);
    gmReveal(S, T, talk(T, 'gm2', 'grumpTalk', 'dare'), 0.02, { head: [0.05, -0.1, -0.08], armR: [-1.05, 0, 0.45] });
    faceCam(C, T, u, S.gm, { d0: 5.0, d1: 4.3, side: -0.1, dy: -0.1, ly: -0.2, fov: 40, shake: 0.004 });
    snow(S, C, T, 0.2, { size: 0.05, depth: 9 });
  });
  // l20 "A team of one?": me, hopeful
  add(ls('l20') - 0.04, 'town', WARM, (T, t, u, S, C) => {
    town(S, 'night', -1, -15, 0.4);
    gmReveal(S, T, 'sweet');
    S.put(S.me47, -0.8, -14.6, N_ + 0.1, { head: [-0.3, 0, 0.08], armL: [0, 0, 0.1], armR: [0, 0, -0.1] }, talk(T, 'l20', 'softTalk', 'shy@0,0.3'), 0.13);
    const h = headOf(S.me47);
    cam(C, T, u, [h[0] + 1.3, h[1] + 1.5, h[2] - 3.4], [h[0] + 1.1, h[1] + 1.3, h[2] - 3.0], h, null, 40, 0.004);
    snow(S, C, T, 0.2, { size: 0.05, depth: 9 });
  });
  // gm3 "Two. If you want.": she holds out a second black beanie
  add(ls('gm3') - 0.04, 'town', WARM, (T, t, u, S, C) => {
    town(S, 'night', -1, -18, 0.4);
    const reach = sm(clamp((T - ls('gm3') + 0.05) / 0.35));
    const g = gmReveal(S, T, talk(T, 'gm3', 'softTalk', 'sweet'), 0.015, { armR: [-0.6 - reach * 0.45, 0, -0.12 - reach * 0.35], head: [0.12, 0.05, 0] });
    void g;
    const hp = handW(S.gm, 'R', 2.05); S.tinyHat.visible = true; S.tinyHat.position.set(hp[0], hp[1] + 0.3, hp[2]); S.tinyHat.rotation.set(0.35, 0.2, -0.2);
    faceCam(C, T, u, S.gm, { d0: 9.4, d1: 8.4, side: 0.45, dy: 0.1, ly: -1.1, ox: -0.3, fov: 40, shake: 0.004 });
    snow(S, C, T, 0.2, { size: 0.05, depth: 9 });
  });

  // ======================= THE SNOW GHOSTS =======================
  // l21 "So at four in the morning,": two small figures in black beanies pull the big sled down the dark street
  const duo = (S, T, x, z, ry, fg = 'smirk', fm = 'hush', bobK = 1) => {
    const [dx, dz] = fwd(ry);
    const g = S.put(S.gm, x, z, ry, sneak(T, 5, { armR: [0.55, 0, -0.12] }), fg, WALK_Y - 0.5 + Math.abs(Math.sin(T * 2.5)) * 0.05 * bobK);
    const m = S.put(S.meHat, x - dz * 2.2, z + dx * 2.2, ry, sneak(T + 0.6, 5, { armL: [0.55, 0, 0.12] }), fm, WALK_Y - 0.5);
    S.sledAt(x - dx * 4.6 - dz * 1.1, z - dz * 4.6 + dx * 1.1, ry - Math.PI / 2, 0.02);
    return [g, m];
  };
  add(ls('l21') - 0.03, 'town', NIGHT, (T, t, u, S, C) => {
    const x = 40 + (T - ls('l21')) * 2.0;
    town(S, 'late', x, 3, 1.0);
    S.poolsOn(['street']); S.pools.street.position.set(x + 8, 11, 8.8);
    duo(S, T, x, 3.2, E_);
    cam(C, T, u, [x - 24, 17, -4], [x - 16, 11, -2], [x + 2, 1.5, 3], [x + 1, 2.0, 3], 42, 0.008);
    snow(S, C, T, 0.4, { size: 0.12, depth: 40 });
  }, { chip: '4:00 AM' });
  // "the two smallest people in town went to work.": low and close, sneaky
  t_.two = wt('l21', 'two');
  add(t_.two - 0.08, 'town', NIGHT, (T, t, u, S, C) => {
    const x = 40 + (T - ls('l21')) * 2.0;
    town(S, 'late', x, 3, 0.6);
    S.poolsOn(['street']); S.pools.street.position.set(x + 8, 11, 8.8);
    duo(S, T, x, 3.2, E_, T < wt('l21', 'went') ? 'smirk' : 'dare', T < wt('l21', 'went') ? 'hush' : 'dare');
    cam(C, T, u, [x + 7.5, 3.4, 9.0], [x + 6.2, 3.8, 7.8], [x - 0.8, 3.8, 3.2], [x - 0.6, 3.9, 3.4], 40, 0.008);
    snow(S, C, T, 0.45, { size: 0.08, depth: 18 });
  });
  // l22 "The Snow Bandits were fast asleep.": the three of them in their snow fort, zzz
  const sleepers = (S, T) => {
    S.fort.updateMatrixWorld(true);
    S.bandits.forEach((c, i) => {
      const x = FORT[0] - 2.2 + i * 2.2, z = FORT[1] - 3.2;
      S.put(c, x, z, N_, { armL: [0, 0, 0.1], armR: [0, 0, -0.1], head: [Math.sin(T * 1.2 + i) * 0.04, (i - 1) * 0.25, 0] }, i === 1 ? 'sleepBags' : 'sleep', 0.5);
      c.root.rotation.x = -Math.PI / 2; S.zzz(i, [x + 0.4, 1.9, z + 4.6], T + i * 0.3, 0.8);
    });
  };
  add(ls('l22') - 0.03, 'town', NIGHT, (T, t, u, S, C) => {
    town(S, 'late', FORT[0], FORT[1], 0.5);
    S.poolsOn(['bradPorch']);
    armyLeft(S, S.yardSpots, 45);
    sleepers(S, T);
    cam(C, T, u, [FORT[0] + 2.6, 6.6, FORT[1] - 8.6], [FORT[0] + 1.6, 6.0, FORT[1] - 6.8], [FORT[0] - 0.2, 1.2, FORT[1] - 0.6], null, 42, 0.006);
    snow(S, C, T, 0.35, { size: 0.08, depth: 18 });
  });
  // "Twenty minutes. Forty-six snowmen. Not one sound.": a quick montage, the counter climbing to 46
  t_.twenty = wt('l22', 'twenty'); t_.n46 = wt('l22', 'forty-six'); t_.notone = wt('l22', 'not');
  const cnt = (T) => count(T, t_.twenty - 0.05, t_.notone - 0.1, 0, 46);
  const HUD46 = (T) => (T > t_.twenty - 0.05 ? { icon: '⛄', text: `${cnt(T)} / 46`, pop: T - t_.twenty + 0.05 } : null);
  const yardSet = (S, T) => {
    town(S, 'late', BRADH[0], 20, 0.8); S.poolsOn(['bradPorch']);
    const gone = Math.max(0, cnt(T) - 1);   // Humphrey goes first, then the ones nearest the gate
    S.yardRank ??= S.yardSpots.map((sp, i) => [Math.hypot(sp.x - 98, sp.z - 12.6), i]).sort((a, b) => a[0] - b[0]).map((r, k) => [r[1], k]).sort((a, b) => a[0] - b[0]).map((r) => r[1]);
    S.army.layout(S.yardSpots.map((sp, i) => (S.yardRank[i] < gone ? { ...sp, y: -500 } : sp)));
    sleepers(S, T); S.humph.visible = false;
  };
  const m0 = t_.twenty - 0.05, mL = (t_.notone - 0.12 - m0) / 3;
  // 1: a snowman from the front row tipped onto Grandma's big sled
  add(m0, 'town', NIGHT, (T, t, u, S, C) => {
    yardSet(S, T);
    const g = sm(t / (mL * 0.85)), hx = BRADH[0] - 0.5, sx = hx - 2.8;
    S.sledAt(sx, 14.4, 0, 0.02);
    const h = S.humph; h.visible = true;
    h.position.set(lerp(hx, sx - 0.3, g), lerp(0, 1.2, g) + Math.sin(Math.PI * g) * 0.5, 14.6 - 0.2 * g); h.rotation.set(0, N_ + 0.15, Math.sin(Math.PI * g) * 0.45);
    const lift = { armL: [-1.7, 0, 0.3], armR: [-1.7, 0, -0.3], lean: 0.25 };
    S.put(S.gm, lerp(hx - 2.4, sx - 2.4, g), 16.4, E_ + 0.5, lift, 'hush', 0);
    S.put(S.meHat, lerp(hx + 2.1, sx + 2.3, g), 15.8, W_ - 0.4, lift, 'determined', 0);
    cam(C, T, u, [98.2, 7.6, 2.6], [97.9, 7.2, 3.8], [95.6, 3.0, 15.0], null, 42, 0.02);
    snow(S, C, T, 0.35, { size: 0.1, depth: 25 });
  }, { hud: HUD46 });
  // 2: the big sled, stacked high, pulled out through the gate
  add(m0 + mL, 'town', NIGHT, (T, t, u, S, C) => {
    yardSet(S, T);
    const x = BRADH[0], z = 15.2 - t * 3.4;
    S.put(S.gm, x - 0.2, z, N_, pull(T, 7), 'smirk', z < 12.4 ? WALK_Y : 0);
    S.sledAt(x - 0.2, z + 3.6, Math.PI / 2, 0.02);
    S.put(S.meHat, x + 0.4, z + 7.2, N_, { armL: [-1.4, 0, 0.3], armR: [-1.4, 0, -0.3], lean: 0.3, walk: T * 7, walkAmp: 0.5 }, 'determined', 0);
    for (let k = 0; k < 3; k++) { const s = S.sms[k]; s.visible = true; s.scale.setScalar(0.42); s.position.set(x - 0.2 + (k - 1) * 0.15, 1.12, z + 3.6 + (k - 1) * 1.7); s.rotation.set(Math.sin(T * 8 + k) * 0.04, N_ + k * 0.4, 0); }
    cam(C, T, u, [90.2, 5.4, 1.6], [90.8, 5.2, 2.6], [97.8, 3.0, z + 3], null, 44, 0.012);
    snow(S, C, T, 0.35, { size: 0.1, depth: 25 });
  }, { hud: HUD46 });
  // 3: wide and high: the yard emptying, the three of them still asleep
  add(m0 + 2 * mL, 'town', NIGHT, (T, t, u, S, C) => {
    yardSet(S, T);
    S.put(S.gm, BRADH[0] + 2.0, 21.5 - t * 3, N_ + 0.4, sneak(T, 6, { armL: [-1.6, 0, 0.3], armR: [-1.6, 0, -0.3] }), 'hush', 0);
    S.put(S.meHat, BRADH[0] + 5.0, 23.5 - t * 3, N_ - 0.3, sneak(T + 0.4, 6, { armL: [-1.6, 0, 0.3], armR: [-1.6, 0, -0.3] }), 'hush', 0);
    cam(C, T, u, [124, 17, 12], [123, 16.5, 13.5], [FORT[0] - 4, 1.5, FORT[1] - 6], null, 44, 0.01);
    snow(S, C, T, 0.35, { size: 0.12, depth: 35 });
  }, { hud: HUD46 });
  // 4: "Not one sound.": the empty yard; Grandma, finger to her lips, beside the sleeping Bandits
  add(t_.notone - 0.12, 'town', NIGHT, (T, t, u, S, C) => {
    yardSet(S, 999); S.poolsOn(['bradPorch', 'brad']); S.pools.brad.position.set(101, 8, 16);
    S.put(S.gm, FORT[0] - 4.6, FORT[1] - 7.6, N_ + 0.3, { armR: [-2.55, 0.25, -0.55], head: [0, 0, 0.05] }, 'hush', 0);
    S.put(S.meHat, FORT[0] - 7.2, FORT[1] - 8.2, N_ - 0.15, { armR: [-2.55, 0.25, -0.55] }, 'dare', 0);
    cam(C, T, u, [FORT[0] - 7.4, 5.4, FORT[1] - 19.5], [FORT[0] - 7.0, 5.2, FORT[1] - 18.2], [FORT[0] - 4.2, 3.4, FORT[1] - 5.0], null, 42, 0.006);
    snow(S, C, T, 0.35, { size: 0.08, depth: 18 });
  }, { hud: (T) => ({ icon: '⛄', text: '46 / 46', pop: 9 }) });
  // l23 "And at sunrise, the whole town found them in the square.": crane out over the pile and the whole town
  const sunrisePile = (S, T, plural = true) => {
    gcAside(S); armyLeft(S, S.pileSpots, 45); S.notePlural(plural);
    S.note.visible = true; S.note.position.set(PILE[0] + 0.4, PLAZA_Y + 17.0, PILE[1] + 0.8); S.note.rotation.set(-0.08, 0.1, 0.06);
  };
  add(ls('l23') - 0.04, 'town', SUNRISE, (T, t, u, S, C) => {
    town(S, 'sunrise', PILE[0], PILE[1] + 6, 1.4);
    sunrisePile(S, T, true);
    S.townies.visible = true; S.townies.update(T, { mode: (p) => (p.i % 4 === 0 ? 'point' : 'gasp'), look: PILE });
    S.put(S.mayor, PILE[0] - 1.0, PILE[1] + 14.6, N_, { armL: [-1.6, 0, 0.5], armR: [-1.6, 0, -0.5] }, 'shock', PLAZA_Y);
    S.put(S.ortiz, PILE[0] + 3.4, PILE[1] + 15.4, N_ - 0.2, { armR: [-2.55, 0, 0.55] }, 'stare', PLAZA_Y);
    S.put(S.brad, PILE[0] - 5.2, PILE[1] + 16.4, N_ + 0.3, {}, 'shock', PLAZA_Y);
    S.put(S.meHat, PILE[0] - 7.6, PILE[1] + 17.4, N_ + 0.25, {}, 'smile', PLAZA_Y);
    S.put(S.gm, PILE[0] - 9.8, PILE[1] + 17.8, N_ + 0.3, {}, 'smile', PLAZA_Y);
    S.putDog(S.sniff, PILE[0] + 6.0, PILE[1] + 14.2, N_ - 0.3, { sit: true, ears: 1 }, PLAZA_Y).setFace('shock');
    cam(C, T, u, [PILE[0] + 2, PLAZA_Y + 6, PILE[1] + 30], [PILE[0] + 14, PLAZA_Y + 30, PILE[1] + 58], [PILE[0], PLAZA_Y + 7, PILE[1]], [PILE[0], PLAZA_Y + 4, PILE[1] + 4], 44, 0.01, sm);
  });
  // "Better luck next year. Signed, the Snow Ghosts.": the note, with its new S
  t_.ghosts = wt('l23', 'ghosts');
  add(wt('l23', 'better') - 0.2, 'town', SUNRISE, (T, t, u, S, C, fx) => {
    town(S, 'sunrise', PILE[0], PILE[1], 0.6);
    sunrisePile(S, T, true);
    const n = [PILE[0] + 0.4, PLAZA_Y + 17.0, PILE[1] + 0.8];
    S.note.updateMatrixWorld(true); V.set(0.62, -0.95, 0.05).applyMatrix4(S.note.matrixWorld);
    S.burst([V.x, V.y, V.z], 1.4 * easeOut(clamp((T - t_.ghosts) / 0.3)), T > t_.ghosts ? clamp(1 - (T - t_.ghosts - 0.2) / 0.5) : 0, T);
    cam(C, T, u, [n[0] + 1.4, n[1] + 0.7, n[2] + 11.2], [n[0] + 0.5, n[1] + 0.1, n[2] + 8.8], n, [n[0] + 0.05, n[1] - 0.1, n[2]], 38, 0.006);
  });
  // my1 "Ghosts? There are two of them now?": the mayor, shocked
  add(ls('my1') - 0.03, 'town', SUNRISE, (T, t, u, S, C, fx) => {
    town(S, 'sunrise', PILE[0], PILE[1] + 14, 0.6);
    sunrisePile(S, T, true);
    S.townies.visible = true; S.townies.update(T, { mode: 'gasp', look: PILE });
    S.put(S.mayor, PILE[0] - 1.0, PILE[1] + 14.6, N_ + Math.PI - 0.15, { armL: [-2.6, 0, -0.4], armR: [-2.6, 0, 0.4] }, talk(T, 'my1', 'stareYell', 'omg'), PLAZA_Y);
    const hit = (T > ls('my1') && T < ls('my1') + 0.35) || (T > wt('my1', 'two') && T < wt('my1', 'two') + 0.3);
    faceCam(C, T, u, S.mayor, { d0: 6.6, d1: 5.4, side: 0.1, dy: 0.1, ly: -0.15, fov: 40, shake: hit ? 0.06 : 0.01 });
    flashIn(fx, T - ls('my1'), 0.12, 0.15);
  });
  // l24 "Brad looked at me.": Brad, suspicious
  add(ls('l24') - 0.03, 'town', SUNRISE, (T, t, u, S, C) => {
    town(S, 'sunrise', PILE[0] - 6, PILE[1] + 16, 0.5);
    sunrisePile(S, T, true);
    S.put(S.brad, PILE[0] - 5.2, PILE[1] + 16.4, -0.5, { head: [0, -0.5 + 0.5 * sm(clamp((T - ls('l24')) / 0.3)), 0] }, 'annoyed', PLAZA_Y);
    faceCam(C, T, u, S.brad, { d0: 5.2, d1: 4.6, side: -0.1, dy: 0.1, fov: 38, shake: 0.004 });
  });
  // "I just looked at the sky.": me (and Grandma), two black beanies, whistling innocently at the sky
  t_.sky = wt('l24', 'i');
  add(t_.sky - 0.08, 'town', SUNRISE, (T, t, u, S, C) => {
    town(S, 'sunrise', PILE[0] - 8, PILE[1] + 17, 0.5);
    sunrisePile(S, T, true);
    const sw = Math.sin(T * 3) * 0.05;
    S.put(S.meHat, PILE[0] - 7.6, PILE[1] + 17.4, 0.15, { head: [-0.5, 0.1 + sw, 0.1], armL: [0.35, 0, 0.12], armR: [0.35, 0, -0.12] }, 'kiss', PLAZA_Y);
    S.put(S.gm, PILE[0] - 9.8, PILE[1] + 17.8, 0.25, { head: [-0.45, -0.15 - sw, -0.08], armL: [0.35, 0, 0.12], armR: [0.35, 0, -0.12] }, 'kiss', PLAZA_Y);
    const h = headOf(S.meHat);
    cam(C, T, u, [h[0] - 0.7, h[1] - 1.0, h[2] + 9.2], [h[0] - 0.9, h[1] - 1.2, h[2] + 8.4], [h[0] - 1.4, h[1] + 0.9, h[2]], null, 42, 0.004);
  });
  // l25 "And Humphrey was back in Grandma's yard, in a tiny black hat.": Humphrey home, in his little beanie
  t_.tiny = wt('l25', 'tiny');
  add(ls('l25') - 0.02, 'town', SUNRISE, (T, t, u, S, C, fx) => {
    town(S, 'sunrise', HUMPH[0], HUMPH[1], 0.6, 'day', 0.4);
    S.humph.userData.beanie.visible = true;
    S.sledLean(); S.gSled.userData.cover.visible = false;
    const hb = S.humph.userData.head; S.humph.updateMatrixWorld(true); hb.getWorldPosition(V);
    S.burst([V.x + 0.3, V.y + 1.0, V.z + 0.5], 2.0 * easeOut(clamp((T - t_.tiny) / 0.3)), T > t_.tiny ? clamp(1 - (T - t_.tiny - 0.3) / 0.6) : 0, T);
    cam(C, T, u, [HUMPH[0] - 2.4, 4.6, HUMPH[1] + 12], [HUMPH[0] - 0.8, 5.0, HUMPH[1] + 6.6], [HUMPH[0] - 0.2, 4.4, HUMPH[1]], [HUMPH[0], 4.8, HUMPH[1]], 40, 0.006);
  });
  // "Just like mine.": me in my black beanie next to him and Grandma, tapping my hat
  t_.just = wt('l25', 'just');
  add(t_.just - 0.12, 'town', SUNRISE, (T, t, u, S, C) => {
    town(S, 'sunrise', HUMPH[0], HUMPH[1], 0.6, 'day', 0.4);
    S.humph.userData.beanie.visible = true;
    S.sledLean();
    S.put(S.meHat, HUMPH[0] + 1.3, HUMPH[1] + 2.4, -0.15, { armR: [-2.9, 0, 0.35] }, 'hugeGrin', 0.0);
    S.put(S.gm, HUMPH[0] - 2.3, HUMPH[1] + 0.9, 0.35, { armL: [-0.5, 0, 0.3] }, 'sweet', 0.0);
    cam(C, T, u, [HUMPH[0] + 1.4, 4.8, HUMPH[1] + 10.4], [HUMPH[0] + 1.3, 4.6, HUMPH[1] + 9.6], [HUMPH[0] + 0.5, 3.9, HUMPH[1] + 1.0], null, 46, 0.006);
  });
  // l26 "So if you're the smallest kid in town, good.": the two of us on the porch at dusk; she winks, I wink
  t_.good = wt('l26', 'good');
  const porchDuo = (S, T, fg, fm) => {
    S.poolsOn(['porch', 'grandmaLamp']); gmHome(S, T);
    S.humph.userData.beanie.visible = true;
    S.sledLean();
    pickSleep(S, T, false, 1, [3.9, -19.4]);
    rocker(S, T, fg, 0.03);
    return S.put(S.meHat, ROCK47[0] + 2.2, ROCK47[1] + 1.0, -0.4, { sit: true, ...LAP }, fm, DECK - 1.17);
  };
  add(ls('l26') - 0.03, 'town', WARM, (T, t, u, S, C) => {
    town(S, 'dusk', 0, -16, 0.6);
    porchDuo(S, T, T > t_.good && T < t_.good + 0.8 ? 'wink' : cblink(T, 'sweet', 2.6), T > t_.good + 0.3 ? 'winkGrin' : 'smile');
    cam(C, T, u, [1.6, 5.4, -8.2], [1.3, 5.2, -9.4], [0.0, 4.4, -18.4], null, 44, 0.006);
    snow(S, C, T, 0.0);
  });
  // "Nobody ever sees you coming. Because in this town...": pull back high and wide over the snowy town at dusk;
  // the first snowflakes start to fall, as at the start
  t_.because = wt('l26', 'because');
  add(wt('l26', 'nobody') - 0.1, 'town', DUSK, (T, t, u, S, C, fx) => {
    town(S, 'dusk', -20, -20, 1.6);
    porchDuo(S, T, 'sweet', 'smile');
    S.humph.visible = true;
    cam(C, T, u, [1.0, 5.4, -8.0], [70, 46, 70], [-0.6, 4.6, -18.5], [-70, 18, -40], 44, 0.008, (k) => sm(clamp(k * 1.25)));
    snow(S, C, T, clamp((T - t_.because + 0.1) / 1.4) * 0.5, { size: 0.35, depth: 70, speed: 1.2 });
  });
  shots.sort((a, b) => a.start - b.start);
  return { shots };
}
